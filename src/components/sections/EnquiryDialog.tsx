"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import styles from "./enquiry.module.css";

export type EnquiryMode = "offer" | "franchise";

type EnquiryDialogProps = {
  open: boolean;
  mode: EnquiryMode;
  onClose: () => void;
};

type FormValues = {
  fullName: string;
  phone: string;
  email: string;
  city: string;
  message: string;
};

const EMPTY_FORM: FormValues = {
  fullName: "",
  phone: "",
  email: "",
  city: "",
  message: "",
};

const MODE_COPY = {
  offer: {
    eyebrow: "One Year Lemon Tea Pass · Client Demo",
    title: "Enquire About the ₹3,500 Yearly Pass",
    lead: "Annual membership of ₹3,500 provides one cup of lemon tea daily for 365 days (approx. ₹10/day equivalent). Single cups are not sold separately at ₹10.",
    notice: "No online payment or registration is processed in this demo preview. Submitted enquiries generate a summary you can review or carry to Visit Us.",
    messagePlaceholder: "Optional notes or preferred neighbourhood cafe area",
    submitLabel: "Preview Pass Enquiry →",
  },
  franchise: {
    eyebrow: "Franchise Opportunity · Enquiry Preview",
    title: "Partner With Cafe Lemon Tea",
    lead: "Share your preferred city and background to express interest in bringing a compact Cafe Lemon Tea format to your neighbourhood.",
    notice: "Commercial terms, investment figures, store formats and timelines are finalised directly after consultation. This demonstration form previews your enquiry locally without sending external data.",
    messagePlaceholder: "Tell us briefly about your proposed location, retail experience or questions",
    submitLabel: "Prepare Franchise Enquiry →",
  },
} as const;

function validateForm(mode: EnquiryMode, values: FormValues): Partial<Record<keyof FormValues, string>> {
  const errors: Partial<Record<keyof FormValues, string>> = {};
  if (values.fullName.trim().length < 2) {
    errors.fullName = "Please enter your full name.";
  }
  const digits = values.phone.replace(/\D/g, "");
  if (digits.length < 7 || digits.length > 15) {
    errors.phone = "Please enter a valid 7 to 15 digit phone number.";
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
    errors.email = "Please enter a valid email address.";
  }
  if (mode === "franchise" && values.city.trim().length < 2) {
    errors.city = "Please enter your preferred city.";
  }
  return errors;
}

export function EnquiryDialog({ open, mode, onClose }: EnquiryDialogProps) {
  const headingId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const firstFieldRef = useRef<HTMLInputElement>(null);

  const [values, setValues] = useState<FormValues>(EMPTY_FORM);
  const [errors, setErrors] = useState<Partial<Record<keyof FormValues, string>>>({});
  const [previewPrepared, setPreviewPrepared] = useState(false);

  const copy = MODE_COPY[mode];

  useEffect(() => {
    if (!open) return;
    const prevFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const rafId = requestAnimationFrame(() => {
      firstFieldRef.current?.focus();
    });
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("keydown", onKeyDown);
      prevFocus?.focus();
    };
  }, [open, onClose]);

  if (!open) return null;

  function updateField<K extends keyof FormValues>(key: K, val: string) {
    setValues((prev) => ({ ...prev, [key]: val }));
    setErrors((prev) => (prev[key] ? { ...prev, [key]: undefined } : prev));
    if (previewPrepared) setPreviewPrepared(false);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validateForm(mode, values);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setPreviewPrepared(false);
      return;
    }
    setErrors({});
    setPreviewPrepared(true);
  }

  return (
    <div
      className={styles.backdrop}
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        className={styles.dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby={headingId}
      >
        <div className={styles.head}>
          <div>
            <span className={styles.eyebrow}>{copy.eyebrow}</span>
            <h3 id={headingId} className={styles.title}>{copy.title}</h3>
          </div>
          <button
            type="button"
            className={styles.closeBtn}
            onClick={onClose}
            aria-label="Close enquiry panel"
          >
            ✕
          </button>
        </div>

        <p className={styles.lead}>{copy.lead}</p>
        <p className={styles.disclosure}>{copy.notice}</p>

        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          <div className={styles.fieldRow}>
            <div className={styles.field}>
              <label htmlFor={`${headingId}-name`}>Full name *</label>
              <input
                ref={firstFieldRef}
                id={`${headingId}-name`}
                name="fullName"
                type="text"
                autoComplete="name"
                value={values.fullName}
                onChange={(e) => updateField("fullName", e.target.value)}
                aria-invalid={Boolean(errors.fullName)}
                required
              />
              {errors.fullName ? <span className={styles.error} role="alert">{errors.fullName}</span> : null}
            </div>

            <div className={styles.field}>
              <label htmlFor={`${headingId}-phone`}>Phone number *</label>
              <input
                id={`${headingId}-phone`}
                name="phone"
                type="tel"
                autoComplete="tel"
                value={values.phone}
                onChange={(e) => updateField("phone", e.target.value)}
                aria-invalid={Boolean(errors.phone)}
                required
              />
              {errors.phone ? <span className={styles.error} role="alert">{errors.phone}</span> : null}
            </div>
          </div>

          <div className={styles.fieldRow}>
            <div className={styles.field}>
              <label htmlFor={`${headingId}-email`}>Email *</label>
              <input
                id={`${headingId}-email`}
                name="email"
                type="email"
                autoComplete="email"
                value={values.email}
                onChange={(e) => updateField("email", e.target.value)}
                aria-invalid={Boolean(errors.email)}
                required
              />
              {errors.email ? <span className={styles.error} role="alert">{errors.email}</span> : null}
            </div>

            <div className={styles.field}>
              <label htmlFor={`${headingId}-city`}>
                Preferred city {mode === "franchise" ? "*" : "(optional)"}
              </label>
              <input
                id={`${headingId}-city`}
                name="city"
                type="text"
                autoComplete="address-level2"
                value={values.city}
                onChange={(e) => updateField("city", e.target.value)}
                aria-invalid={Boolean(errors.city)}
                required={mode === "franchise"}
              />
              {errors.city ? <span className={styles.error} role="alert">{errors.city}</span> : null}
            </div>
          </div>

          <div className={styles.field}>
            <label htmlFor={`${headingId}-message`}>Message</label>
            <textarea
              id={`${headingId}-message`}
              name="message"
              rows={3}
              placeholder={copy.messagePlaceholder}
              value={values.message}
              onChange={(e) => updateField("message", e.target.value)}
            />
          </div>

          {previewPrepared ? (
            <div className={styles.previewBox} role="status" aria-live="polite">
              <strong>Client Demo Enquiry Preview Ready</strong>
              <p>
                Details validated locally for <b>{values.fullName.trim()}</b>
                {values.city.trim() ? ` (${values.city.trim()})` : ""}. No automated backend request was transmitted because official Cafe Lemon Tea channels are awaiting confirmation.
              </p>
            </div>
          ) : null}

          <div className={styles.actions}>
            <button type="submit" className={styles.submitBtn}>
              {copy.submitLabel}
            </button>
            <a href="#visit-us" className={styles.visitLink} onClick={onClose}>
              Visit Us & Contact Details ↓
            </a>
          </div>
        </form>
      </div>
    </div>
  );
}
