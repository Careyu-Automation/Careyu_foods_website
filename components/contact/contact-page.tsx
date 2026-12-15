"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { siteConfig } from "@/lib/siteConfig";
import "./contact-page.css";

const subjects = [
  "General question",
  "Business enquiry",
  "Partnership",
  "Product availability",
  "Other",
] as const;

const address = `${siteConfig.address.street}, ${siteConfig.address.city}, ${siteConfig.address.state} – ${siteConfig.address.pincode}.`;
const telHref = `tel:+91${siteConfig.phone.replace(/\D/g, "").replace(/^0/, "")}`;
const mailHref = `mailto:${siteConfig.email}`;

const ease = [0.22, 1, 0.36, 1] as const;

function PinIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path fill="currentColor" d="M12 2.25a7.25 7.25 0 0 0-7.25 7.25c0 5.1 6.2 11.4 6.47 11.66a1.1 1.1 0 0 0 1.56 0c.27-.26 6.47-6.56 6.47-11.66A7.25 7.25 0 0 0 12 2.25zm0 9.75a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z" />
    </svg>
  );
}

function PhoneIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path fill="currentColor" d="M7.4 2.75h2.2a1.4 1.4 0 0 1 1.34 1l.7 2.45a1.4 1.4 0 0 1-.4 1.42l-1.2 1.05a12.2 12.2 0 0 0 5.29 5.29l1.05-1.2a1.4 1.4 0 0 1 1.42-.4l2.45.7a1.4 1.4 0 0 1 1 1.34v2.2a1.4 1.4 0 0 1-1.5 1.4A16.6 16.6 0 0 1 6 4.25a1.4 1.4 0 0 1 1.4-1.5z" />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path fill="currentColor" d="M3.25 6.5A2.25 2.25 0 0 1 5.5 4.25h13A2.25 2.25 0 0 1 20.75 6.5v11a2.25 2.25 0 0 1-2.25 2.25h-13A2.25 2.25 0 0 1 3.25 17.5v-11zm2.1.75 6.22 4.36a.75.75 0 0 0 .86 0L18.65 7.25H5.35z" />
    </svg>
  );
}

export function ContactPage() {
  const reduced = useReducedMotion();
  const [pending, setPending] = useState(false);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);

  const rise = (delay: number) =>
    reduced
      ? {}
      : {
          initial: { opacity: 0, y: 22 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, amount: 0.3 },
          transition: { duration: 0.7, delay, ease },
        };

  return (
    <div className="contact-page" id="contact">
      <section className="contact-intro" aria-labelledby="contact-heading">
        <div className="contact-wrap touch-grid">
          <motion.div {...rise(0)}>
            <p className="contact-kicker">Get in touch</p>
            <h1 id="contact-heading">
              Let&apos;s <span>Connect.</span>
            </h1>
            <p className="contact-lead">
              Have a question, business enquiry or partnership opportunity? We&apos;d love to hear from you.
            </p>
            <article className="touch-card">
              <h2>Careyu Foods – Chennai (Head Office)</h2>
              <ul>
                <li>
                  <span className="touch-icon"><PinIcon /></span>
                  <p>{address}</p>
                </li>
                <li>
                  <span className="touch-icon"><PhoneIcon /></span>
                  <p><a href={telHref}>{siteConfig.phone}</a></p>
                </li>
                <li>
                  <span className="touch-icon"><MailIcon /></span>
                  <p><a href={mailHref}>{siteConfig.email}</a></p>
                </li>
              </ul>
            </article>
          </motion.div>

          <motion.div {...rise(0.12)}>
            <form
              className="touch-form"
              noValidate
              onSubmit={async (event) => {
                event.preventDefault();
                const form = event.currentTarget;
                const phone = form.elements.namedItem("phone") as HTMLInputElement;
                const message = form.elements.namedItem("message") as HTMLTextAreaElement;
                const fields = new FormData(form);
                phone.setCustomValidity("");
                message.setCustomValidity("");
                if (!/^[0-9+\-\s]{8,20}$/.test(phone.value.trim())) {
                  phone.setCustomValidity("Enter a phone number with 8–20 digits.");
                }
                if (message.value.trim().length < 8) {
                  message.setCustomValidity("Tell us a little more, at least a short sentence.");
                }
                if (!form.reportValidity()) return;

                setPending(true);
                setNote(null);
                try {
                  const response = await fetch("/api/leads", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      type: "GENERAL",
                      name: String(fields.get("name") ?? ""),
                      email: String(fields.get("email") ?? ""),
                      phone: phone.value.trim(),
                      interest: String(fields.get("subject") ?? ""),
                      message: message.value.trim(),
                      website: String(fields.get("website") ?? ""),
                    }),
                  });
                  const payload = await response.json().catch(() => ({}));
                  if (!response.ok) {
                    setNote({
                      ok: false,
                      text: payload.message ?? "Could not send that yet. Start the database, then try again.",
                    });
                  } else {
                    form.reset();
                    setNote({ ok: true, text: "Thanks! Our team will be in touch." });
                  }
                } catch {
                  setNote({ ok: false, text: "Could not send that yet. Start the database, then try again." });
                } finally {
                  setPending(false);
                }
              }}
            >
              <h2>Send an Enquiry</h2>
              <input className="contact-honeypot" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
              <label>
                Full Name
                <input name="name" autoComplete="name" required minLength={2} maxLength={80} placeholder="Your name" />
              </label>
              <label>
                Email Address
                <input name="email" type="email" autoComplete="email" required maxLength={160} placeholder="you@company.com" />
              </label>
              <label>
                Phone Number
                <input
                  name="phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  required
                  placeholder="Phone / WhatsApp"
                  onInput={(event) => event.currentTarget.setCustomValidity("")}
                />
              </label>
              <label>
                Subject / Enquiry Type
                <select name="subject" required defaultValue="">
                  <option value="" disabled>Choose a subject</option>
                  {subjects.map((subject) => (
                    <option key={subject} value={subject}>{subject}</option>
                  ))}
                </select>
              </label>
              <label>
                Message
                <textarea
                  name="message"
                  rows={5}
                  required
                  maxLength={2000}
                  placeholder="How can we help?"
                  onInput={(event) => event.currentTarget.setCustomValidity("")}
                />
              </label>
              <button type="submit" disabled={pending}>
                {pending ? "Sending…" : "Submit Enquiry"}
              </button>
              {note && (
                <p className={note.ok ? "is-ok" : "is-err"} role="status">{note.text}</p>
              )}
              <small>We&apos;ll only use your details to reply to this enquiry.</small>
            </form>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
