import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const read = path => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

test("Contact Us retains all published contact details and opening hours", () => {
  const page = read("app/contact/page.tsx");
  for (const value of ["supervisor@therivercafekarura.com", "tel:+254725969891", "Inside Karura Forest", "off Limuru Road", "Nairobi, Kenya", "P.O. Box 9415", "GPO Nairobi", "00100", "Monday – Sunday", "7:30 am – 6:30 pm"]) {
    assert.ok(page.includes(value), value);
  }
  assert.match(page, /<ContactForm \/>/);
  assert.match(page, /google\.com\/maps\/search\/\?api=1/);
  assert.doesNotMatch(page, /ComingSoon|therivercafekenya\.com/);
});

test("Netlify static form declaration matches client form fields, name, and honeypot", () => {
  const page = read("app/contact/contact-form.tsx");
  const blueprint = read("public/__forms.html").match(/<form name="contact"[\s\S]*?<\/form>/)[0];
  assert.match(blueprint, /<form name="contact" method="POST" data-netlify="true" netlify-honeypot="bot-field" hidden>/);
  assert.match(page, /name="contact"/);
  const names = html => [...html.matchAll(/<(?:input|textarea)\b[^>]*?\bname="([^"]+)"/g)].map(m=>m[1]).sort();
  assert.deepEqual(names(page), names(blueprint));
  assert.deepEqual(names(blueprint), ["bot-field", "email", "form-name", "message", "name", "phone"]);
  assert.match(page, /fetch\("\/__forms\.html"/);
  assert.match(page, /application\/x-www-form-urlencoded/);
  assert.match(page, /body: payload\.toString\(\)/);
  assert.match(page, /if \(!response\.ok/);
});

test("contact form validates required fields, prevents repeated submission and preserves values on failure", () => {
  const form = read("app/contact/contact-form.tsx");
  for (const field of ["name", "email", "message"]) {
    assert.match(form, new RegExp(`<(?:input|textarea) id="contact-${field}"[^>]* required`));
  }
  assert.match(form, /if \(sending\.current\) return/);
  assert.match(form, /form\.reset\(\);\s*setStatus\("success"\)/);
  assert.match(form, /catch \{\s*setStatus\("error"\)/);
  assert.match(form, /aria-live="polite"/);
});
