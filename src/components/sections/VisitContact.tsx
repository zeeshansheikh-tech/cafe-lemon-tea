"use client";

import Image from "next/image";
import { useId, useState } from "react";
import { EnquiryDialog } from "./EnquiryDialog";
import { SAMPLE_CAFE_LOCATIONS, VISIT_SAMPLE_LABEL } from "./locations";
import styles from "./visitFooter.module.css";

function PinHeroIcon() {
  return (
    <svg className={styles.pinHeroIcon} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 21.2C12 21.2 18.5 15.2 18.5 9.8C18.5 6.2 15.6 3.3 12 3.3C8.4 3.3 5.5 6.2 5.5 9.8C5.5 15.2 12 21.2 12 21.2Z"
        fill="#fff8dc"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="9.7" r="2.7" fill="#f7cf39" stroke="currentColor" strokeWidth="1.35" />
    </svg>
  );
}

function PinSmallIcon() {
  return (
    <svg className={styles.pinSmallIcon} viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path
        d="M10 17.5C10 17.5 15 12.6 15 8.4C15 5.6 12.8 3.4 10 3.4C7.2 3.4 5 5.6 5 8.4C5 12.6 10 17.5 10 17.5Z"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinejoin="round"
      />
      <circle cx="10" cy="8.3" r="1.9" fill="#f4cb38" stroke="currentColor" strokeWidth="1.15" />
    </svg>
  );
}

function StoreBadgeIcon() {
  return (
    <svg className={styles.badgeIcon} viewBox="0 0 18 18" fill="none" aria-hidden="true">
      <path
        d="M3 7.4L4.3 4H13.7L15 7.4"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinejoin="round"
      />
      <path
        d="M3 7.4C3 8.6 4 9.5 5 9.5C6 9.5 6.9 8.6 7 7.4C7.2 8.6 8 9.5 9 9.5C10 9.5 10.8 8.6 11 7.4C11.1 8.6 12 9.5 13 9.5C14 9.5 15 8.6 15 7.4"
        stroke="currentColor"
        strokeWidth="1.25"
      />
      <path d="M4.2 9.5V14.5H13.8V9.5" stroke="currentColor" strokeWidth="1.3" />
      <rect x="7.5" y="11" width="3" height="3.5" stroke="currentColor" strokeWidth="1.15" />
    </svg>
  );
}

function ClockHoursIcon() {
  return (
    <svg className={styles.clockIcon} viewBox="0 0 22 22" fill="none" aria-hidden="true">
      <circle cx="11" cy="11" r="8.2" fill="#f7de5e" fillOpacity="0.45" stroke="currentColor" strokeWidth="1.5" />
      <path d="M11 6.7V11.2L14 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function LeafGlyphIcon() {
  return (
    <svg className={styles.leafGlyph} viewBox="0 0 20 18" fill="none" aria-hidden="true">
      <path
        d="M3.2 14.4C4.2 8.2 9.4 3.6 16.8 3.2C16.2 10.1 11.4 14.6 5.2 14.4"
        fill="#7ea63c"
        fillOpacity="0.32"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M2.2 15.6C6.4 11.8 10.5 8.4 15.2 5.4" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}

function StorefrontIllustration() {
  return (
    <svg className={styles.storefrontSvg} viewBox="0 0 74 62" fill="none" aria-hidden="true">
      {/* Subtle citrus sunburst accents above roof */}
      <path d="M17 11L13 6M22 8L21 2M27 11L31 7" stroke="#e9bd27" strokeWidth="1.6" strokeLinecap="round" />
      {/* Storefront roof and scalloped lemon-yellow canopy */}
      <path d="M16 20H56L60 28H12L16 20Z" fill="#f7d33b" stroke="#1b3717" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M24 20V28M32 20V28M40 20V28M48 20V28" stroke="#1b3717" strokeWidth="1.3" />
      <path
        d="M12 28C12 31 14.7 33 17.5 33C20.3 33 22.8 31 23 28C23.2 31 25.8 33 28.8 33C31.8 33 34.4 31 34.6 28C34.8 31 37.3 33 40.3 33C43.3 33 45.8 31 46 28C46.2 31 48.7 33 51.5 33C54.3 33 57 31 57 28"
        stroke="#1b3717"
        strokeWidth="1.5"
      />
      {/* Walls, window and door */}
      <path d="M16 33V52H56V33" fill="#fffdf6" stroke="#1b3717" strokeWidth="1.6" strokeLinejoin="round" />
      <rect x="21" y="37" width="12" height="9" rx="1" fill="#f8e8a6" stroke="#1b3717" strokeWidth="1.35" />
      <rect x="38" y="37" width="11" height="15" rx="1" fill="#fff9ef" stroke="#1b3717" strokeWidth="1.4" />
      <circle cx="46.2" cy="44.5" r="1" fill="#1b3717" />
      {/* Botanical base foliage & step */}
      <path d="M9 52H63" stroke="#1b3717" strokeWidth="1.7" strokeLinecap="round" />
      <path d="M9 52C7.5 47.5 11 45 14 48C14.5 44.5 18 45.5 17 52Z" fill="#6b9433" stroke="#1b3717" strokeWidth="1.2" />
      <path d="M56 52C56 46 60 45 61 48.5C63.5 46 66 48 63 52Z" fill="#6b9433" stroke="#1b3717" strokeWidth="1.2" />
    </svg>
  );
}

export function VisitContact() {
  const brushGradId = useId();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogKey, setDialogKey] = useState(0);

  function openFranchiseEnquiry() {
    setDialogKey((k) => k + 1);
    setDialogOpen(true);
  }

  return (
    <section id="visit-us" className={styles.visitSection} aria-labelledby="visit-us-title">
      <div className={styles.visitPaperWash} aria-hidden="true" />

      <Image
        src="/visit/branch-tl.webp"
        alt=""
        width={720}
        height={679}
        className={styles.branchTopLeft}
        aria-hidden="true"
        unoptimized
      />
      <Image
        src="/visit/branch-tr.webp"
        alt=""
        width={720}
        height={785}
        className={styles.branchTopRight}
        aria-hidden="true"
        unoptimized
      />

      <div className={styles.sectionWrap}>
        <header className={styles.visitHeader} data-film-layer="visit-heading">
          <div className={styles.eyebrowRow}>
            <span className={styles.eyebrowLine} aria-hidden="true" />
            <span className={styles.eyebrowText}>
              <span>Visit Us</span>
              <LeafGlyphIcon />
            </span>
            <span className={styles.eyebrowLineRight} aria-hidden="true" />
          </div>

          <h2 id="visit-us-title" className={styles.visitTitle}>
            Find a Café Near You.
          </h2>

          <svg
            className={styles.titleUnderlineSvg}
            viewBox="0 0 360 18"
            fill="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id={brushGradId} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#e8ba30" stopOpacity="0.2" />
                <stop offset="22%" stopColor="#f8ce35" stopOpacity="0.96" />
                <stop offset="55%" stopColor="#ffd94a" stopOpacity="1" />
                <stop offset="82%" stopColor="#e6b127" stopOpacity="0.9" />
                <stop offset="100%" stopColor="#d99b1e" stopOpacity="0.18" />
              </linearGradient>
            </defs>
            <path
              d="M8 12.5C96 4.5 224 3.5 352 10.5"
              stroke={`url(#${brushGradId})`}
              strokeWidth="4.2"
              strokeLinecap="round"
            />
          </svg>

          <p className={styles.visitSubtitle}>Our Café Locations &amp; Franchise Outlets</p>

          <span className={styles.sampleLabel}>{VISIT_SAMPLE_LABEL}</span>
        </header>

        <div className={styles.locationGrid} data-film-layer="visit-grid">
          {SAMPLE_CAFE_LOCATIONS.map((loc) => (
            <article key={loc.id} className={styles.locationCard} aria-label={`${loc.city} outlet`}>
              <div>
                <div className={styles.cardHead}>
                  <div className={styles.cityCluster}>
                    <PinHeroIcon />
                    <h3 className={styles.cityName}>{loc.city}</h3>
                  </div>
                  <span className={styles.outletBadge}>
                    <StoreBadgeIcon />
                    <span>{loc.badge}</span>
                  </span>
                </div>

                <div className={styles.addressRow}>
                  <PinSmallIcon />
                  <address className={styles.addressText}>
                    {loc.addressLine1}
                    <br />
                    {loc.addressLine2}
                  </address>
                </div>
              </div>

              <div>
                <div className={styles.cardDivider} aria-hidden="true" />
                <div className={styles.hoursBlock}>
                  <div className={styles.hoursTitleRow}>
                    <ClockHoursIcon />
                    <h4 className={styles.hoursLabel}>Opening Hours</h4>
                  </div>
                  <p className={styles.hoursValue}>
                    <span>{loc.days}</span>
                    <span className={styles.hoursDivider} aria-hidden="true">|</span>
                    <span>{loc.hours}</span>
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>

        <div className={styles.promoStripWrap}>
          <div className={styles.promoStrip}>
            <span className={styles.promoRuleLeft} aria-hidden="true" />
            <div className={styles.promoContent}>
              <div className={styles.promoLockup}>
                <StorefrontIllustration />
                <div className={styles.promoTextGroup}>
                  <h3 className={styles.promoHeading}>
                    <span>Own a Café Lemon Tea Franchise</span>
                    <LeafGlyphIcon />
                  </h3>
                  <p className={styles.promoSubtitle}>
                    Bring Our Refreshing Tea Experience to Your City
                  </p>
                </div>
              </div>

              <button
                type="button"
                className={styles.partnerCta}
                onClick={openFranchiseEnquiry}
              >
                <span>Become a Franchise Partner</span>
                <span aria-hidden="true">→</span>
              </button>
            </div>
            <span className={styles.promoRuleRight} aria-hidden="true" />
          </div>
        </div>
      </div>

      <EnquiryDialog
        key={`visit-franchise-${dialogKey}`}
        open={dialogOpen}
        mode="franchise"
        onClose={() => setDialogOpen(false)}
      />
    </section>
  );
}
