"use client";

import { useRef, useState } from "react";
import type { FormEvent } from "react";

type Status = "idle" | "sending" | "success" | "error";

export default function ContactForm() {
  const [status, setStatus] = useState<Status>("idle");
  const sending = useRef(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending.current) return;

    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const values = new FormData(form);
    const payload = new URLSearchParams();
    for (const [name, value] of values) {
      if (typeof value === "string") payload.set(name, value.trim());
    }

    // Native required validation accepts whitespace; check meaningful content.
    for (const name of ["name", "message"]) {
      if (!payload.get(name)) {
        const field = form.elements.namedItem(name) as HTMLInputElement | HTMLTextAreaElement;
        field.setCustomValidity("Please enter " + (name === "name" ? "your name." : "a message."));
        field.reportValidity();
        return;
      }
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
      setStatus("success");
    } catch {
      setStatus("error");
    } finally {
      sending.current = false;
    }
  }

  return (
    <form
      className="contact-form"
      name="contact"
      method="POST"
      action="/__forms.html"
      aria-labelledby="contact-form-heading"
      onSubmit={submit}
    >
      <input type="hidden" name="form-name" value="contact" />
      <div hidden>
        <label htmlFor="contact-bot-field">Leave this field empty</label>
        <input id="contact-bot-field" name="bot-field" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <fieldset disabled={status === "sending"}>
        <div className="contact-fields">
          <div className="contact-field">
            <label htmlFor="contact-name">Name <span aria-hidden="true">*</span></label>
            <input id="contact-name" name="name" type="text" autoComplete="name" maxLength={150} required onInput={event => event.currentTarget.setCustomValidity("")} />
          </div>
          <div className="contact-field">
            <label htmlFor="contact-phone">Phone <span className="contact-optional">(optional)</span></label>
            <input id="contact-phone" name="phone" type="tel" autoComplete="tel" maxLength={50} />
          </div>
          <div className="contact-field contact-field-wide">
            <label htmlFor="contact-email">Email <span aria-hidden="true">*</span></label>
            <input id="contact-email" name="email" type="email" autoComplete="email" maxLength={254} required />
          </div>
          <div className="contact-field contact-field-wide">
            <label htmlFor="contact-message">Message <span aria-hidden="true">*</span></label>
            <textarea id="contact-message" name="message" rows={6} maxLength={5000} required onInput={event => event.currentTarget.setCustomValidity("")} />
          </div>
        </div>
        <p className="contact-required">* Required fields</p>
        <button type="submit" className="contact-submit">
          {status === "sending" ? "Sending…" : "Send message"}
        </button>
      </fieldset>

      <div className="contact-feedback" role="status" aria-live="polite" aria-atomic="true">
        {status === "success" && (
          <p className="contact-success">Thank you for contacting us. We will get back to you as soon as possible.</p>
        )}
        {status === "error" && (
          <p className="contact-error">We couldn’t confirm that your message was sent. Your details are still here. Please try again or <a href="mailto:supervisor@therivercafekarura.com">email us directly</a>.</p>
        )}
      </div>
    </form>
  );
}
