"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { EnquiryDialog } from "./EnquiryDialog";
import styles from "./franchise.module.css";

const franchisePillars = [
  {
    id: "investment",
    title: "Low Investment",
    copy: "An accessible entry into the cafe concept",
  },
  {
    id: "growth",
    title: "High Growth Potential",
    copy: "Positioned for everyday neighborhood demand",
  },
  {
    id: "compact",
    title: "Compact Setup",
    copy: "Suitable for various space sizes",
  },
  {
    id: "training",
    title: "Training & Guidance",
    copy: "End-to-end support to run with confidence",
  },
  {
    id: "marketing",
    title: "Marketing Support",
    copy: "Build local visibility with brand assets",
  },
  {
    id: "ongoing",
    title: "Ongoing Business Support",
    copy: "Continued operational guidance after launch",
  },
] as const;

function PillarIcon({ id }: { id: (typeof franchisePillars)[number]["id"] }) {
  switch (id) {
    case "investment":
      return (
        <svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <rect x="6" y="10" width="22" height="16" rx="3" stroke="currentColor" strokeWidth="1.9" />
          <path d="M21 16H29V21H21C19.6 21 18.5 19.9 18.5 18.5C18.5 17.1 19.6 16 21 16Z" fill="#f7f1e2" stroke="currentColor" strokeWidth="1.8" />
          <circle cx="21.5" cy="18.5" r="1" fill="currentColor" />
        </svg>
      );
    case "growth":
      return (
        <svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <path d="M7 28H29" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <rect x="9" y="21" width="3.8" height="7" rx="1" stroke="currentColor" strokeWidth="1.7" />
          <rect x="16" y="17" width="3.8" height="11" rx="1" stroke="currentColor" strokeWidth="1.7" />
          <rect x="23" y="12" width="3.8" height="16" rx="1" stroke="currentColor" strokeWidth="1.7" />
          <path d="M8 15L16.5 10.5L21 12.5L28 7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "compact":
      return (
        <svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <path d="M7 14L9.5 8.5H26.5L29 14" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" />
          <path d="M7 14C7 16 8.6 17.3 10.4 17.3C12.2 17.3 13.7 16 14 14C14.3 16 15.8 17.3 18 17.3C20.2 17.3 21.7 16 22 14C22.3 16 23.8 17.3 25.6 17.3C27.4 17.3 29 16 29 14" stroke="currentColor" strokeWidth="1.8" />
          <path d="M9.5 17.5V27.5H26.5V17.5" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" />
          <rect x="14.5" y="21" width="7" height="6.5" stroke="currentColor" strokeWidth="1.6" />
        </svg>
      );
    case "training":
      return (
        <svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <path d="M6 14.5L18 9L30 14.5L18 20L6 14.5Z" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" />
          <path d="M11 17V23.2C11 25 14.1 26.8 18 26.8C21.9 26.8 25 25 25 23.2V17" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M28.5 15.5V23" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      );
    case "marketing":
      return (
        <svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <path d="M8 16V20.5C8 21.3 8.7 22 9.5 22H13L22.5 26.5V10L13 14.5H9.5C8.7 14.5 8 15.2 8 16Z" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" />
          <path d="M13 22L14.8 27.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M26 14.5C27.5 16 27.5 20.5 26 22M28.5 12C31 15 31 21.5 28.5 24.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case "ongoing":
      return (
        <svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <circle cx="18" cy="12" r="3.4" stroke="currentColor" strokeWidth="1.8" />
          <circle cx="10.5" cy="14.5" r="2.6" stroke="currentColor" strokeWidth="1.6" />
          <circle cx="25.5" cy="14.5" r="2.6" stroke="currentColor" strokeWidth="1.6" />
          <path d="M12.5 26.5V23.2C12.5 20.8 14.9 19 18 19C21.1 19 23.5 20.8 23.5 23.2V26.5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
          <path d="M6.8 25.5V23.5C6.8 21.7 8.4 20.4 10.6 20.4M29.2 25.5V23.5C29.2 21.7 27.6 20.4 25.4 20.4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
  }
}

export function FranchiseSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogKey, setDialogKey] = useState(0);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    gsap.registerPlugin(ScrollTrigger);
    const animTargets = el.querySelectorAll<HTMLElement>("[data-fran-anim]");
    const st = ScrollTrigger.create({
      trigger: el,
      start: "top 88%",
      once: true,
      onEnter: () => {
        gsap.fromTo(
          animTargets,
          { y: 14 },
          { y: 0, duration: 0.55, stagger: 0.055, ease: "power3.out", clearProps: "transform" }
        );
      },
    });
    return () => st.kill();
  }, []);

  function openEnquiry() {
    setDialogKey((k) => k + 1);
    setDialogOpen(true);
  }

  return (
    <section
      id="franchise"
      ref={sectionRef}
      className={styles.franchiseSection}
      aria-labelledby="franchise-heading"
    >
      {/* Desktop full-bleed architectural sunlit courtyard visualization */}
      <div className={styles.desktopBackdrop} aria-hidden="true">
        <Image
          src="/franchise/storefront-concept.webp"
          alt=""
          fill
          sizes="100vw"
          loading="lazy"
          unoptimized
          className={styles.desktopBgImg}
        />
        <div className={styles.leftCreamFade} />
        <div className={styles.bottomPatioWash} />
      </div>

      {/* Subtle foreground culinary lemon tea accent matching Option 06 bottom-left composition */}
      <div className={styles.foregroundCupAccent} aria-hidden="true">
        <Image src="/hero/cup.webp" alt="" width={616} height={327} loading="lazy" unoptimized />
      </div>

      <div className={styles.franchiseInner}>
        <div className={styles.heroBand} data-fran-anim>
          <div className={styles.textColumn}>
            <span className={styles.partnerKicker}>
              <span aria-hidden="true" />
              Partner With Us
              <span aria-hidden="true" />
            </span>

            <h2 id="franchise-heading" className={styles.headline}>
              Your City. Your Cafe.{" "}
              <em className={styles.futureHighlight}>
                Your Future.
                <svg className={styles.yellowStroke} viewBox="0 0 320 22" preserveAspectRatio="none" aria-hidden="true">
                  <path d="M4 15C86 7 210 6 316 13" stroke="#FFD500" strokeWidth="9" strokeLinecap="round" />
                </svg>
              </em>
            </h2>

            <p className={styles.lead}>
              Bring a refreshing business concept to your neighbourhood with Cafe Lemon Tea.
            </p>

            <div className={styles.opportunityBanner}>
              <svg className={styles.growthIcon} viewBox="0 0 28 28" fill="none" aria-hidden="true">
                <path d="M4 23H24" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                <path d="M6.5 23V17M11.5 23V14M16.5 23V11M21.5 23V8" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" />
                <path d="M5.5 14L11.5 10.5L16.5 11.5L22.5 5.5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span>A Growing Cafe Business Opportunity</span>
            </div>
          </div>

          <div className={styles.desktopStorefrontNoteColumn} />
        </div>

        {/* Mobile responsive architectural facade card */}
        <figure className={styles.mobileStorefrontCard}>
          <Image
            src="/franchise/storefront-mobile.webp"
            alt="Architectural concept of a sunny boutique Cafe Lemon Tea storefront with striped green awning and outdoor bistro tables"
            width={900}
            height={650}
            loading="lazy"
            unoptimized
          />
          <figcaption>
            Conceptual storefront design — formal franchise terms & formats shared on consultation.
          </figcaption>
        </figure>

        {/* Six Proposed Positioning Pillars (Desktop 6-across row / Mobile 2x3 grid) */}
        <ul className={styles.pillarGrid} aria-label="Franchise partnership support pillars">
          {franchisePillars.map((pillar) => (
            <li key={pillar.id} className={styles.pillarCard} data-fran-anim>
              <span className={styles.pillarIcon}>
                <PillarIcon id={pillar.id} />
              </span>
              <h3>{pillar.title}</h3>
              <p>{pillar.copy}</p>
            </li>
          ))}
        </ul>

        <div className={styles.ctaArea} data-fran-anim>
          <button type="button" className={styles.partnerCta} onClick={openEnquiry}>
            <span>Partner With Cafe Lemon Tea</span>
            <span aria-hidden="true">→</span>
          </button>
          <p className={styles.franchiseDisclosure}>
            Conceptual storefront visualization &amp; proposed partnership pillars shown for demo preview. Financial terms, investment figures and locations await client confirmation.
          </p>
        </div>
      </div>

      <EnquiryDialog
        key={`franchise-${dialogKey}`}
        open={dialogOpen}
        mode="franchise"
        onClose={() => setDialogOpen(false)}
      />
    </section>
  );
}
