"use client";

import { useState } from "react";
import { Button } from "./Button";

/**
 * T-048, layout and validation only. Sending is T-080.
 *
 * Validation is deliberately done on submit rather than on every keystroke, so a visitor is not
 * told they are wrong while still typing their first character. Each field points at its own
 * error with aria-describedby, and the first invalid field takes focus.
 */
type Errors = Partial<Record<"name" | "email" | "message", string>>;

export function ContactForm() {
  const [errors, setErrors] = useState<Errors>({});
  const [submitted, setSubmitted] = useState(false);

  function validate(form: HTMLFormElement): Errors {
    const data = new FormData(form);
    const name = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();
    const next: Errors = {};

    if (!name) next.name = "Please tell me your name.";
    if (!email) next.email = "Please add an email address so I can reply.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      next.email = "That email does not look right.";
    if (message.length < 10) next.message = "A line or two more would help.";

    return next;
  }

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const next = validate(form);
    setErrors(next);

    const firstInvalid = Object.keys(next)[0];
    if (firstInvalid) {
      form.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)?.focus();
      setSubmitted(false);
      return;
    }
    // TODO(T-080): post to /api/contact and show the real result.
    setSubmitted(true);
  }

  const field =
    "mt-1 w-full rounded-xl border border-line bg-surface px-3 py-2.5 text-body text-ink " +
    "placeholder:text-muted focus-visible:border-gold";

  return (
    <form noValidate onSubmit={onSubmit} className="space-y-4">
      <div>
        <label htmlFor="contact-name" className="text-ui font-semibold">
          Name
        </label>
        <input
          id="contact-name"
          name="name"
          type="text"
          autoComplete="name"
          aria-invalid={errors.name ? true : undefined}
          aria-describedby={errors.name ? "contact-name-error" : undefined}
          className={field}
          placeholder="Your name"
        />
        {errors.name ? (
          <p id="contact-name-error" className="mt-1 text-ui text-danger">
            {errors.name}
          </p>
        ) : null}
      </div>

      <div>
        <label htmlFor="contact-email" className="text-ui font-semibold">
          Email
        </label>
        <input
          id="contact-email"
          name="email"
          type="email"
          autoComplete="email"
          aria-invalid={errors.email ? true : undefined}
          aria-describedby={errors.email ? "contact-email-error" : undefined}
          className={field}
          placeholder="you@example.com"
        />
        {errors.email ? (
          <p id="contact-email-error" className="mt-1 text-ui text-danger">
            {errors.email}
          </p>
        ) : null}
      </div>

      <div>
        <label htmlFor="contact-message" className="text-ui font-semibold">
          Message
        </label>
        <textarea
          id="contact-message"
          name="message"
          rows={5}
          aria-invalid={errors.message ? true : undefined}
          aria-describedby={errors.message ? "contact-message-error" : undefined}
          className={field}
          placeholder="What would you like to build?"
        />
        {errors.message ? (
          <p id="contact-message-error" className="mt-1 text-ui text-danger">
            {errors.message}
          </p>
        ) : null}
      </div>

      <Button type="submit">Send message</Button>

      <p role="status" aria-live="polite" className="text-ui text-muted">
        {submitted ? "Looks good. Sending is wired up in T-080, so nothing has been sent yet." : ""}
      </p>
    </form>
  );
}
