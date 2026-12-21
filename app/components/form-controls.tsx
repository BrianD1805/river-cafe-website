"use client";

import { useCallback, useLayoutEffect, useRef, useState } from "react";
import type { KeyboardEvent, RefObject } from "react";
import { createPortal } from "react-dom";
import { popupPosition } from "./popup-position";
import { addDays, addMonths, dateLabel, eligibleDate, monthDays, monthLabel, monthStart, nextEligible, weekday } from "./calendar-dates";

type ControlProps = {
  id: string;
  name: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  required?: boolean;
  disabled?: boolean;
  error?: string;
  describedBy?: string;
};

function descriptionIds(id: string, describedBy?: string, error?: string) {
  return [describedBy, error ? id + "-error" : undefined].filter(Boolean).join(" ") || undefined;
}

function useAnchoredPopup(open: boolean, kind: "dropdown" | "calendar", onDismiss: () => void) {
  const trigger = useRef<HTMLButtonElement>(null);
  const popup = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (!open || !trigger.current || !popup.current) return;
    const anchor = trigger.current, panel = popup.current;
    let scheduled = 0;

    function reposition() {
      const rect = anchor.getBoundingClientRect();
      const viewport = window.visualViewport;
      const left = viewport?.offsetLeft ?? 0;
      const top = viewport?.offsetTop ?? 0;
      const width = viewport?.width ?? document.documentElement.clientWidth;
      const height = viewport?.height ?? document.documentElement.clientHeight;
      const header = window.matchMedia("(max-width: 959px)").matches ? 75 : 0;
      const bounds = { left, top: Math.max(top, header), right: left + width, bottom: top + height, width, height };
      if (rect.bottom <= bounds.top || rect.top >= bounds.bottom || rect.right <= bounds.left || rect.left >= bounds.right) {
        onDismiss();
        return;
      }
      // Measure at the final width, then position from the live trigger rectangle.
      const requestedWidth = kind === "calendar" ? 322 : rect.width;
      panel.style.width = Math.min(requestedWidth, width - 16) + "px";
      panel.style.maxHeight = "none";
      const naturalHeight = panel.offsetHeight;
      const position = popupPosition(rect, bounds, requestedWidth, naturalHeight, kind === "calendar");
      panel.style.left = position.left + "px";
      panel.style.top = position.top + "px";
      panel.style.width = position.width + "px";
      panel.style.maxHeight = position.maxHeight + "px";
      panel.dataset.placement = position.placement;
      panel.style.visibility = "visible";
    }

    function schedule(event?: Event) {
      if (event?.target instanceof Node && panel.contains(event.target)) return;
      cancelAnimationFrame(scheduled);
      scheduled = requestAnimationFrame(reposition);
    }
    function outside(event: Event) {
      const target = event.target;
      if (target instanceof Node && !anchor.contains(target) && !panel.contains(target)) onDismiss();
    }
    reposition();
    const observer = new ResizeObserver(() => schedule());
    observer.observe(anchor);
    window.addEventListener("scroll", schedule, true);
    window.addEventListener("resize", schedule);
    window.visualViewport?.addEventListener("resize", schedule);
    window.visualViewport?.addEventListener("scroll", schedule);
    document.addEventListener("pointerdown", outside, true);
    document.addEventListener("focusin", outside, true);
    return () => {
      cancelAnimationFrame(scheduled);
      observer.disconnect();
      window.removeEventListener("scroll", schedule, true);
      window.removeEventListener("resize", schedule);
      window.visualViewport?.removeEventListener("resize", schedule);
      window.visualViewport?.removeEventListener("scroll", schedule);
      document.removeEventListener("pointerdown", outside, true);
      document.removeEventListener("focusin", outside, true);
    };
  }, [open, kind, onDismiss]);

  return { trigger, popup };
}

function revealInPanel(panel: HTMLElement | null, item: HTMLElement | null | undefined) {
  if (!panel || !item) return;
  const outer = panel.getBoundingClientRect(), inner = item.getBoundingClientRect();
  if (inner.top < outer.top) panel.scrollTop -= outer.top - inner.top;
  else if (inner.bottom > outer.bottom) panel.scrollTop += inner.bottom - outer.bottom;
}

function restoreFocus(ref: RefObject<HTMLButtonElement | null>) {
  ref.current?.focus({ preventScroll: true });
}

export function CustomDropdown({ id, name, value, onChange, placeholder, required, disabled, error, describedBy, options }: ControlProps & { options: readonly string[] }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const dismiss = useCallback(() => setOpen(false), []);
  const { trigger, popup } = useAnchoredPopup(open && !disabled, "dropdown", dismiss);
  const listId = id + "-list";
  const isOpen = open && !disabled;
  const search = useRef({ value: "", time: 0 });

  function show(direction = 1) {
    const index = options.indexOf(value);
    setActive(index >= 0 ? index : direction < 0 ? options.length - 1 : 0);
    setOpen(true);
  }
  function select(option: string) {
    onChange(option);
    dismiss();
    restoreFocus(trigger);
  }

  useLayoutEffect(() => {
    if (isOpen) revealInPanel(popup.current, popup.current?.querySelector<HTMLElement>("[data-active='true']"));
  }, [active, isOpen, popup]);

  function keyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === "Escape") {
      if (isOpen) { event.preventDefault(); event.stopPropagation(); dismiss(); }
      return;
    }
    if (event.key === "Tab") { dismiss(); return; }
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const delta = event.key === "ArrowDown" ? 1 : -1;
      if (!isOpen) show(delta);
      else setActive(current => Math.max(0, Math.min(options.length - 1, current + delta)));
    } else if (event.key === "Home" || event.key === "End") {
      event.preventDefault();
      if (!isOpen) setOpen(true);
      setActive(event.key === "Home" ? 0 : options.length - 1);
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      if (isOpen) select(options[active]);
      else show();
    } else if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
      const now = Date.now();
      const letter = event.key.toLocaleLowerCase();
      const previous = now - search.current.time < 700 ? search.current.value : "";
      const query = previous === letter ? letter : previous + letter;
      search.current = { value: query, time: now };
      const start = isOpen ? active : options.indexOf(value);
      const ordered = [...options.slice(start + 1), ...options.slice(0, start + 1)];
      const match = ordered.find(option => option.toLocaleLowerCase().startsWith(query));
      if (match) { event.preventDefault(); setActive(options.indexOf(match)); setOpen(true); }
    }
  }

  return (
    <div className="custom-form-control">
      <input type="hidden" name={name} value={value} />
      <button type="button" id={id} ref={trigger} role="combobox" className="custom-control-trigger"
        aria-labelledby={id + "-label " + id + "-value"} aria-haspopup="listbox" aria-expanded={isOpen}
        aria-controls={isOpen ? listId : undefined} aria-activedescendant={isOpen ? listId + "-" + active : undefined}
        aria-required={required} aria-invalid={!!error} aria-describedby={descriptionIds(id, describedBy, error)}
        disabled={disabled} onClick={() => isOpen ? dismiss() : show()} onKeyDown={keyDown}>
        <span id={id + "-value"} className={value ? "custom-control-value" : "custom-control-placeholder"}>{value || placeholder}</span>
        <span className="custom-control-chevron" aria-hidden="true" />
      </button>
      {error && <p className="custom-control-error" id={id + "-error"} role="alert">{error}</p>}
      {isOpen && createPortal(
        <div ref={popup} id={listId} role="listbox" aria-labelledby={id + "-label"} className="custom-control-popup custom-dropdown-popup">
          {options.map((option, i) => (
            <button type="button" role="option" tabIndex={-1} id={listId + "-" + i} key={option}
              aria-selected={value === option} data-active={i === active}
              onMouseDown={event => event.preventDefault()} onMouseEnter={() => setActive(i)} onClick={() => select(option)}>
              <span>{option}</span>{value === option && <span className="custom-control-check" aria-hidden="true" />}
            </button>
          ))}
        </div>, document.body
      )}
    </div>
  );
}

const allWeekdays = [0, 1, 2, 3, 4, 5, 6] as const;
const weekLabels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export function CustomCalendar({ id, name, value, onChange, placeholder, required, disabled, error, describedBy, getMinimumDate, weekdays = allWeekdays }: ControlProps & {
  getMinimumDate: () => string;
  weekdays?: readonly number[];
}) {
  const [open, setOpen] = useState(false);
  const [minimum, setMinimum] = useState("");
  const [month, setMonth] = useState("");
  const [focused, setFocused] = useState("");
  const focusDay = useRef(false);
  const dismiss = useCallback(() => setOpen(false), []);
  const { trigger, popup } = useAnchoredPopup(open && !disabled, "calendar", dismiss);
  const isOpen = open && !disabled;
  const panelId = id + "-calendar";

  useLayoutEffect(() => {
    if (isOpen && focusDay.current) {
      focusDay.current = false;
      const button = popup.current?.querySelector<HTMLButtonElement>(`[data-date="${focused}"]`);
      button?.focus({ preventScroll: true });
      revealInPanel(popup.current, button);
    }
  }, [isOpen, focused, month, popup]);

  function show() {
    const today = getMinimumDate();
    const initial = value && eligibleDate(value, today, weekdays) ? value : nextEligible(today, 1, today, weekdays) ?? today;
    setMinimum(today);
    setFocused(initial);
    setMonth(monthStart(initial));
    focusDay.current = true;
    setOpen(true);
  }
  function close() {
    dismiss();
    restoreFocus(trigger);
  }
  function choose(date: string) {
    if (date && !eligibleDate(date, getMinimumDate(), weekdays)) return;
    onChange(date);
    close();
  }
  function moveTo(date: string, direction: 1 | -1) {
    const next = nextEligible(date, direction, minimum, weekdays);
    if (!next) return;
    if (next === focused) {
      popup.current?.querySelector<HTMLButtonElement>(`[data-date="${next}"]`)?.focus({ preventScroll: true });
      return;
    }
    focusDay.current = true;
    setFocused(next);
    setMonth(monthStart(next));
  }
  function changeMonth(delta: number, focus = false) {
    const next = addMonths(month, delta);
    if (next < monthStart(minimum)) return;
    const available = nextEligible(next < minimum ? minimum : next, 1, minimum, weekdays);
    if (!available || monthStart(available) !== next) return;
    focusDay.current = focus || (delta < 0 && next === monthStart(minimum));
    setMonth(next);
    setFocused(available);
  }

  function calendarKeys(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") {
      event.preventDefault(); event.stopPropagation(); close(); return;
    }
    if (event.key === "Tab") {
      // Stay within the small non-modal picker while it is open. Escape or Close returns to the field.
      const items = Array.from(popup.current?.querySelectorAll<HTMLButtonElement>("button:not(:disabled):not([tabindex='-1'])") ?? []);
      const first = items[0], last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
      return;
    }
    if (!(event.target instanceof HTMLElement) || !event.target.dataset.date) return;
    const date = event.target.dataset.date;
    const direction = event.key === "ArrowLeft" || event.key === "ArrowUp" ? -1 : 1;
    const delta: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
    if (event.key in delta) {
      event.preventDefault();
      moveTo(addDays(date, delta[event.key]), direction);
    } else if (event.key === "Home" || event.key === "End") {
      event.preventDefault();
      const monday = addDays(date, -((weekday(date) + 6) % 7));
      moveTo(event.key === "Home" ? monday : addDays(monday, 6), event.key === "Home" ? 1 : -1);
    } else if (event.key === "PageUp" || event.key === "PageDown") {
      event.preventDefault();
      changeMonth(event.key === "PageUp" ? -1 : 1, true);
    }
  }

  const days = month ? monthDays(month) : [];

  return (
    <div className="custom-form-control custom-date-control">
      <input type="hidden" name={name} value={value} />
      <button type="button" id={id} ref={trigger} role="combobox" className="custom-control-trigger custom-calendar-trigger"
        aria-labelledby={id + "-label " + id + "-value"} aria-haspopup="dialog" aria-expanded={isOpen}
        aria-controls={isOpen ? panelId : undefined} aria-required={required} aria-invalid={!!error}
        aria-describedby={descriptionIds(id, describedBy, error)} disabled={disabled}
        onClick={() => isOpen ? close() : show()}
        onKeyDown={event => {
          if (event.key === "ArrowDown") { event.preventDefault(); if (!isOpen) show(); }
          if (event.key === "Escape" && isOpen) { event.preventDefault(); close(); }
        }}>
        <span id={id + "-value"} className={value ? "custom-control-value" : "custom-control-placeholder"}>{value ? dateLabel(value) : placeholder}</span>
        <span className="custom-calendar-icon" aria-hidden="true" />
        
      </button>
      {error && <p className="custom-control-error" id={id + "-error"} role="alert">{error}</p>}
      {isOpen && createPortal(
        <div ref={popup} className="custom-control-popup custom-calendar-popup" role="dialog" aria-labelledby={panelId + "-title"} id={panelId} onKeyDown={calendarKeys}>
          <div className="custom-calendar-header">
            <button className="custom-calendar-nav" type="button" aria-label="Previous month" disabled={month <= monthStart(minimum)} onClick={() => changeMonth(-1)}><span className="custom-calendar-arrow previous" aria-hidden="true" /></button>
            <h3 id={panelId + "-title"} aria-live="polite">{monthLabel(month)}</h3>
            <button className="custom-calendar-nav" type="button" aria-label="Next month" onClick={() => changeMonth(1)}><span className="custom-calendar-arrow" aria-hidden="true" /></button>
          </div>
          <div className="custom-calendar-grid" role="grid" aria-label={monthLabel(month)}>
            <div className="custom-calendar-row custom-calendar-week" role="row">
              {weekLabels.map(label => <span role="columnheader" key={label}>{label}</span>)}
            </div>
            {Array.from({ length: 6 }, (_, week) => (
              <div className="custom-calendar-row" role="row" key={week}>
                {days.slice(week * 7, week * 7 + 7).map(({ date, inMonth }) => {
                  const allowed = inMonth && eligibleDate(date, minimum, weekdays);
                  return (
                    <div role="gridcell" key={date} aria-selected={inMonth && date === value}>
                      {inMonth && <button type="button" className="custom-calendar-day" data-date={date}
                        data-selected={date === value} aria-current={date === minimum ? "date" : undefined}
                        aria-label={dateLabel(date, true)} disabled={!allowed} tabIndex={allowed && date === focused ? 0 : -1}
                        onClick={() => choose(date)}>{Number(date.slice(-2))}</button>}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
          <div className="custom-calendar-footer">
            <button type="button" disabled={!value} onClick={() => choose("")}>Clear</button>
            <button type="button" onClick={close}>Close</button>
          </div>
        </div>, document.body
      )}
    </div>
  );
}
