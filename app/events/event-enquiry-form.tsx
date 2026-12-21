"use client";

import { useRef, useState } from "react";
import type { FormEvent } from "react";
import { eventTypes, finishTimes, nairobiToday, startTimes, validateEventEnquiry } from "./enquiry-config";
import type { EventEnquiryConfig } from "./enquiry-config";
import { CustomDropdown, CustomCalendar } from "../components/form-controls";

type Status = "idle" | "sending" | "success" | "error";

export default function EventEnquiryForm({ config }: { config: EventEnquiryConfig }) {
  const [status, setStatus] = useState<Status>("idle");
  const sending = useRef(false);
  const formRef = useRef<HTMLFormElement>(null);
  const [values, setValues] = useState({ "event-type": "", "event-date": "", "start-time": "", "finish-time": "" });
  const [fieldIssue, setFieldIssue] = useState<{ field: string; message: string } | null>(null);

  function clearValidation() {
    for (const field of Array.from(formRef.current?.elements ?? [])) {
      if (field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement) field.setCustomValidity("");
    }
    setFieldIssue(null);
    if (status === "success") setStatus("idle");
  }

  function changeValue(field: keyof typeof values, value: string) {
    setValues(current => ({ ...current, [field]: value }));
    clearValidation();
  }

  function issueFor(field: string) {
    return fieldIssue?.field === field ? fieldIssue.message : undefined;
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending.current) return;

    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const payload = new URLSearchParams();
    for (const [name, value] of new FormData(form)) {
      if (typeof value === "string") payload.set(name, value.trim());
    }

    const issue = validateEventEnquiry(payload, config);
    if (issue) {
      const customIds: Record<string, string> = {
        "event-type": "event-type", "event-date": "event-date", "start-time": "event-start-time", "finish-time": "event-finish-time",
      };
      if (customIds[issue.field]) {
        setFieldIssue(issue);
        document.getElementById(customIds[issue.field])?.focus();
      } else {
        const field = form.elements.namedItem(issue.field) as HTMLInputElement;
        field.setCustomValidity(issue.message);
        field.reportValidity();
      }
      return;
    }

    sending.current = true;
    setStatus("sending");
    try {
      const response = await fetch("/__forms.html", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: payload.toString(),
        signal: AbortSignal.timeout(20000),
      });
      if (!response.ok || response.redirected && new URL(response.url).origin !== window.location.origin) {
        throw new Error("Form submission failed");
      }
      form.reset();
      setValues({ "event-type": "", "event-date": "", "start-time": "", "finish-time": "" });
      setFieldIssue(null);
      setStatus("success");
    } catch {
      setStatus("error");
    } finally {
      sending.current = false;
    }
  }

  return (
    <form ref={formRef} className="contact-form event-enquiry-form" name={config.formName} method="POST" action="/__forms.html" aria-labelledby="event-enquiry-heading" onSubmit={submit} onChange={clearValidation}>
      <input type="hidden" name="form-name" value={config.formName} />
      <div hidden>
        <label htmlFor="event-bot-field">Leave this field empty</label>
        <input id="event-bot-field" name="bot-field" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      <fieldset disabled={status === "sending"}>
        <div className="contact-fields event-enquiry-fields">
          <div className="contact-field">
            <label htmlFor="event-name">Name <span aria-hidden="true">*</span></label>
            <input id="event-name" name="name" type="text" autoComplete="name" maxLength={150} required />
          </div>
          <div className="contact-field">
            <label htmlFor="event-phone">Phone <span className="contact-optional">(optional)</span></label>
            <input id="event-phone" name="phone" type="tel" autoComplete="tel" maxLength={50} />
          </div>
          <div className="contact-field contact-field-wide">
            <label htmlFor="event-email">Email <span aria-hidden="true">*</span></label>
            <input id="event-email" name="email" type="email" autoComplete="email" maxLength={254} required />
          </div>
          <div className="contact-field">
            <label id="event-type-label" htmlFor="event-type">Type of event <span aria-hidden="true">*</span></label>
            <CustomDropdown id="event-type" name="event-type" options={eventTypes} value={values["event-type"]} onChange={value => changeValue("event-type", value)}
              placeholder="Select event type" required disabled={status === "sending"} error={issueFor("event-type")} />
          </div>
          <div className="contact-field">
            <label htmlFor="event-guests">Number of guests <span aria-hidden="true">*</span></label>
            <input id="event-guests" name="guest-count" type="number" inputMode="numeric" min={config.minGuests} max={config.maxGuests} step={1} required aria-describedby="event-guest-limit" />
            <span className="event-field-hint" id="event-guest-limit">{config.capacity}</span>
          </div>
          <div className="contact-field contact-field-wide">
            <label id="event-date-label" htmlFor="event-date">Event date <span aria-hidden="true">*</span></label>
            <CustomCalendar id="event-date" name="event-date" value={values["event-date"]} onChange={value => changeValue("event-date", value)}
              placeholder="Select event date" required disabled={status === "sending"} error={issueFor("event-date")} describedBy="event-date-hint" getMinimumDate={nairobiToday} weekdays={[1, 2, 3, 4, 5]} />
            <span className="event-field-hint" id="event-date-hint">Monday to Friday only.</span>
          </div>
          <div className="contact-field">
            <label id="event-start-time-label" htmlFor="event-start-time">Starting time <span aria-hidden="true">*</span></label>
            <CustomDropdown id="event-start-time" name="start-time" options={startTimes.map(time => time.label)} value={values["start-time"]} onChange={value => changeValue("start-time", value)}
              placeholder="Select starting time" required disabled={status === "sending"} error={issueFor("start-time")} describedBy="event-timezone" />
          </div>
          <div className="contact-field">
            <label id="event-finish-time-label" htmlFor="event-finish-time">Finishing time <span aria-hidden="true">*</span></label>
            <CustomDropdown id="event-finish-time" name="finish-time" options={finishTimes.map(time => time.label)} value={values["finish-time"]} onChange={value => changeValue("finish-time", value)}
              placeholder="Select finishing time" required disabled={status === "sending"} error={issueFor("finish-time")} describedBy="event-timezone" />
          </div>
          <p className="event-field-hint event-timezone contact-field-wide" id="event-timezone">All times are local to Nairobi.</p>
          <div className="contact-field contact-field-wide">
            <label htmlFor="event-more-info">More information <span className="contact-optional">(optional)</span></label>
            <textarea id="event-more-info" name="more-info" rows={5} maxLength={5000} placeholder="Additional information about your event" />
          </div>
        </div>
        <p className="contact-required">* Required fields</p>
        <button type="submit" className="contact-submit">
          {status === "sending" ? "Sending…" : "Send enquiry"}
        </button>
      </fieldset>
      <div className="contact-feedback" role="status" aria-live="polite" aria-atomic="true">
        {status === "success" && (
          <p className="contact-success">Thank you for your enquiry. Our team will be in touch to discuss your event. Your booking is not yet confirmed.</p>
        )}
        {status === "error" && (
          <p className="contact-error">We couldn’t confirm that your enquiry was sent. Your details are still here. Please try again or <a href="mailto:supervisor@therivercafekarura.com">email us directly</a>.</p>
        )}
      </div>
    </form>
  );
}
