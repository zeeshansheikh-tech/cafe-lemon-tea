"use client";

import Image from "next/image";
import { useId, useState, type FormEvent } from "react";
import { EnquiryDialog } from "./EnquiryDialog";
import { FOOTER_SOCIAL_CHANNELS, type SocialChannelId } from "./locations";
import styles from "./visitFooter.module.css";

const quickLinks = [
  { href: "#home", label: "Home" },
  { href: "#beverage-menu", label: "Lemon Teas" },
  { href: "#coconut-experience", label: "Coconut Water" },
  { href: "#digital-menu", label: "Digital Menu" },
] as const;

function FooterLeaf() {
  return (
    <svg className={styles.colLeaf} viewBox="0 0 18 16" fill="none" aria-hidden="true">
      <path
        d="M2.5 13C3.4 7.4 8 3.2 15.2 2.8C14.7 9 10.1 13.2 4.5 13"
        fill="currentColor"
        fillOpacity="0.28"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
      />
      <path d="M1.8 14.2C5.6 10.6 9.5 7.4 13.8 4.8" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg className={styles.mailIcon} viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <rect x="2.6" y="4.5" width="14.8" height="11" rx="2" stroke="currentColor" strokeWidth="1.4" />
      <path d="M3.2 5.4L10 10.8L16.8 5.4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function SendPlaneIcon() {
  return (
    <svg className={styles.sendIcon} viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path
        d="M17.2 3.2L2.8 9.4L8.2 11.7L10.6 17.2L17.2 3.2Z"
        fill="currentColor"
      />
      <path d="M8.2 11.7L13.5 6.8" stroke="#f5ca2e" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

function SocialGlyph({ id }: { id: SocialChannelId }) {
  switch (id) {
    case "instagram":
      return (
        <svg className={styles.socialIcon} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <rect x="4" y="4" width="16" height="16" rx="4.5" stroke="currentColor" strokeWidth="1.65" />
          <circle cx="12" cy="12" r="3.6" stroke="currentColor" strokeWidth="1.65" />
          <circle cx="16.8" cy="7.2" r="1" fill="currentColor" />
        </svg>
      );
    case "youtube":
      return (
        <svg className={styles.socialIcon} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <rect x="3" y="5.5" width="18" height="13" rx="4" stroke="currentColor" strokeWidth="1.65" />
          <path d="M10.2 9.4L15.4 12L10.2 14.6V9.4Z" fill="currentColor" />
        </svg>
      );
    case "facebook":
      return (
        <svg className={styles.socialIcon} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M14.8 4.8H12.7C10.9 4.8 9.8 5.9 9.8 7.8V10H7.5V13.2H9.8V19.6H13V13.2H15.5L16 10H13V8.1C13 7.5 13.4 7.1 14 7.1H15.8V4.8H14.8Z"
            stroke="currentColor"
            strokeWidth="1.55"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "linkedin":
      return (
        <svg className={styles.socialIcon} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M6.5 9.8V18M6.5 6.4V6.6M10.6 18V9.8M10.6 12.6C10.6 10.9 12 9.8 13.8 9.8C15.6 9.8 17 11 17 13V18"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "whatsapp":
      return (
        <svg className={styles.socialIcon} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M12 4.2C7.7 4.2 4.2 7.6 4.2 11.8C4.2 13.3 4.6 14.7 5.4 15.9L4.4 19.6L8.2 18.6C9.3 19.2 10.6 19.5 12 19.5C16.3 19.5 19.8 16.1 19.8 11.8C19.8 7.6 16.3 4.2 12 4.2Z"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path
            d="M9.6 9.1C9.9 9.1 10.1 9.2 10.3 9.6L10.9 10.9C11 11.2 10.9 11.5 10.7 11.7L10.3 12.1C10.8 13 11.5 13.7 12.4 14.2L12.8 13.8C13 13.6 13.3 13.5 13.6 13.6L14.9 14.2C15.3 14.4 15.4 14.6 15.4 14.9C15.4 15.6 14.7 16.2 13.9 16.2C11.4 16.2 8.4 13.2 8.4 10.6C8.4 9.8 8.9 9.1 9.6 9.1Z"
            fill="currentColor"
          />
        </svg>
      );
  }
}

export function SiteFooter() {
  const waveGoldTopId = useId();
  const waveGoldBottomId = useId();
  const subscribeInputId = useId();

  const [email, setEmail] = useState("");
  const [subFeedback, setSubFeedback] = useState<{ kind: "error" | "notice"; text: string } | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogKey, setDialogKey] = useState(0);

  const currentYear = new Date().getFullYear();

  function openFranchiseConsultation() {
    setDialogKey((k) => k + 1);
    setDialogOpen(true);
  }

  function handleSubscribe(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const cleaned = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) {
      setSubFeedback({ kind: "error", text: "Please enter a valid email address." });
      return;
    }
    setSubFeedback({
      kind: "notice",
      text: "Newsletter signups are not connected yet. Please check back soon.",
    });
    setEmail("");
  }

  return (
    <footer id="site-footer" className={styles.footer} aria-label="Site footer">
      {/* Seamless static cream-to-forest curved boundary with gold curves & fresh lemon cutout */}
      <div className={styles.footerSeamBox} aria-hidden="true">
        <svg
          className={styles.footerWaveSvg}
          viewBox="0 0 1440 116"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id={waveGoldTopId} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#d4aa42" stopOpacity="0.65" />
              <stop offset="28%" stopColor="#f0ca59" stopOpacity="0.98" />
              <stop offset="68%" stopColor="#e2b94e" stopOpacity="0.92" />
              <stop offset="100%" stopColor="#caa13e" stopOpacity="0.7" />
            </linearGradient>
          </defs>
          {/* Forest-green earth sweep rising gracefully under bottom-left citrus & right curve */}
          <path
            d="M0 58C155 18 335 32 545 64C795 102 1085 96 1440 20V116H0Z"
            fill="#163817"
          />
          {/* Subtle upper luminous warm-gold wave trim */}
          <path
            d="M0 58C155 18 335 32 545 64C795 102 1085 96 1440 20"
            stroke={`url(#${waveGoldTopId})`}
            strokeWidth="2.8"
            fill="none"
          />
          {/* Secondary delicate gold filament curve echoing the reference contour */}
          <path
            d="M0 78C190 26 390 42 620 74C860 108 1130 98 1440 36"
            stroke="#e8c35f"
            strokeOpacity="0.46"
            strokeWidth="1.2"
            fill="none"
          />
        </svg>

        <Image
          src="/visit/citrus-bl.webp"
          alt=""
          width={720}
          height={561}
          className={styles.citrusCornerAccent}
          unoptimized
        />
      </div>

      <div className={styles.footerBody} data-dark-surface="true">
        <span className={styles.footerLeafBottomLeft} data-film-layer="footer-leaf-left" aria-hidden="true" />
        <span className={styles.footerLeafBottomRight} data-film-layer="footer-leaf" aria-hidden="true" />

        {/* Subtle golden bottom wave filigree framing the lower corners */}
        <svg
          className={styles.bottomGoldArcSvg}
          viewBox="0 0 1440 88"
          preserveAspectRatio="none"
          fill="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={waveGoldBottomId} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#f0ca59" stopOpacity="0.55" />
              <stop offset="50%" stopColor="#d9b36a" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#f0ca59" stopOpacity="0.55" />
            </linearGradient>
          </defs>
          <path
            d="M0 24C340 82 1100 84 1440 22"
            stroke={`url(#${waveGoldBottomId})`}
            strokeWidth="1.4"
          />
        </svg>

        <div className={styles.sectionWrap}>
          <div className={styles.footerGrid} data-film-layer="footer-type">
            {/* Column 01 — Brand Identity (original brand logo preserved) */}
            <div className={`${styles.footerCol} ${styles.brandCol}`}>
              <a href="#home" className={styles.brandAnchor} aria-label="Cafe Lemon Tea home">
                <Image
                  src="/hero/brand.webp"
                  width={56}
                  height={56}
                  alt="Cafe Lemon Tea original brand emblem"
                  className={styles.brandMedal}
                  unoptimized
                />
                <span className={styles.brandTitle}>Café Lemon Tea</span>
              </a>
              <p className={styles.brandTagline}>Health is wealth.</p>
              <svg className={styles.brandFlourish} viewBox="0 0 72 16" fill="none" aria-hidden="true">
                <path d="M4 8H25M47 8H68" stroke="currentColor" strokeOpacity="0.55" strokeWidth="1" />
                <path d="M36 9C32.5 5.5 29 5 27.5 7C29 10 32.5 11.5 36 9Z" fill="currentColor" />
                <path d="M36 9C39.5 5.5 43 5 44.5 7C43 10 39.5 11.5 36 9Z" fill="currentColor" />
              </svg>
            </div>

            {/* Column 02 — Quick Links */}
            <nav className={styles.footerCol} aria-label="Quick links">
              <h2 className={styles.colHeading}>
                <span>Quick Links</span>
                <FooterLeaf />
              </h2>
              <ul className={styles.linkList}>
                {quickLinks.map((item) => (
                  <li key={item.href}>
                    <a href={item.href} className={styles.footerLink}>
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>

            {/* Column 03 — Franchise */}
            <div className={styles.footerCol}>
              <h2 className={styles.colHeading}>
                <span>Franchise</span>
                <FooterLeaf />
              </h2>
              <ul className={styles.linkList}>
                <li>
                  <a href="#franchise" className={styles.footerLink}>
                    Why Franchise
                  </a>
                </li>
                <li>
                  <button
                    type="button"
                    className={styles.footerActionBtn}
                    onClick={openFranchiseConsultation}
                    title="Full investment and process details are shared during consultation"
                  >
                    Investment &amp; Returns
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    className={styles.footerActionBtn}
                    onClick={openFranchiseConsultation}
                    title="Onboarding milestones are confirmed upon consultation"
                  >
                    Franchise Process
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    className={styles.footerActionBtn}
                    onClick={openFranchiseConsultation}
                  >
                    Request a Callback
                  </button>
                </li>
              </ul>
              <p className={styles.consultHint}>
                Investment &amp; process details available on consultation.
              </p>
            </div>

            {/* Column 04 — Stay in the Loop */}
            <div className={`${styles.footerCol} ${styles.subscribeCol}`}>
              <h2 className={styles.colHeading}>
                <span>Stay in the Loop</span>
                <FooterLeaf />
              </h2>
              <p className={styles.subscribeCopy}>
                Get café updates, seasonal specials and new locations in your inbox.
              </p>
              <form onSubmit={handleSubscribe} noValidate>
                <label htmlFor={subscribeInputId} className="sr-only">
                  Email address
                </label>
                <div className={styles.subscribePill}>
                  <MailIcon />
                  <input
                    id={subscribeInputId}
                    type="email"
                    value={email}
                    onChange={(ev) => {
                      setEmail(ev.target.value);
                      if (subFeedback?.kind === "error") setSubFeedback(null);
                    }}
                    placeholder="Enter your email address"
                    className={styles.subscribeInput}
                    autoComplete="email"
                  />
                  <button
                    type="submit"
                    className={styles.subscribeBtn}
                    aria-label="Subscribe for café updates"
                  >
                    <SendPlaneIcon />
                  </button>
                </div>
                {subFeedback ? (
                  <p
                    className={`${styles.subscribeFeedback} ${
                      subFeedback.kind === "error" ? styles.subscribeFeedbackError : ""
                    }`}
                    aria-live="polite"
                  >
                    {subFeedback.text}
                  </p>
                ) : null}
              </form>
            </div>

            {/* Column 05 — Connect With Us */}
            <div className={`${styles.footerCol} ${styles.socialCol}`}>
              <h2 className={styles.colHeading}>
                <span>Connect With Us</span>
                <FooterLeaf />
              </h2>
              <div className={styles.socialRow} role="group" aria-label="Social media channels">
                {FOOTER_SOCIAL_CHANNELS.map((ch) => (
                  <button
                    key={ch.id}
                    type="button"
                    disabled
                    aria-disabled="true"
                    className={styles.socialBtn}
                    aria-label={`${ch.label} — coming soon`}
                    title={`${ch.label} — coming soon`}
                  >
                    <SocialGlyph id={ch.id} />
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className={styles.footerBottomBar}>
            <p>© {currentYear} Café Lemon Tea. All rights reserved.</p>
            <a href="#home" className={styles.backToTop}>
              Back to top <span aria-hidden="true">↑</span>
            </a>
          </div>
        </div>
      </div>

      <EnquiryDialog
        key={`footer-franchise-${dialogKey}`}
        open={dialogOpen}
        mode="franchise"
        onClose={() => setDialogOpen(false)}
      />
    </footer>
  );
}
