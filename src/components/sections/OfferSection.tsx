"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { EnquiryDialog } from "./EnquiryDialog";
import styles from "./offer.module.css";

const offerBenefits = [
  { id: "taste", label: "Tasty &", sub: "Refreshing" },
  { id: "daily", label: "One Cup", sub: "Every Day" },
  { id: "days", label: "365 Days", sub: "of Enjoyment" },
  { id: "ritual", label: "Your Daily", sub: "Refreshment Ritual" },
] as const;

function BenefitIcon({ id }: { id: (typeof offerBenefits)[number]["id"] }) {
  switch (id) {
    case "taste":
      return (
        <svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <path d="M8 26C10 14 19 8 29 7C28 19 22 27 10 27" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M8 28L18 18" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
          <path d="M16 14L20 15" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );
    case "daily":
      return (
        <svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <path d="M8 15H24V22C24 25.8 20.4 28.5 16 28.5C11.6 28.5 8 25.8 8 22V15Z" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" />
          <path d="M24 16.5H26.8C28.4 16.5 29.5 17.7 29.5 19.3C29.5 20.9 28.4 22.1 26.8 22.1H24" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
          <path d="M13 11C13 9.2 14.5 9 14.5 7.2M18 11C18 9.2 19.5 9 19.5 7.2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M7 30.5H25" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      );
    case "days":
      return (
        <svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <circle cx="18" cy="18" r="6.5" stroke="currentColor" strokeWidth="1.9" />
          <path d="M18 5.5V8.5M18 27.5V30.5M5.5 18H8.5M27.5 18H30.5M9.2 9.2L11.4 11.4M24.6 24.6L26.8 26.8M26.8 9.2L24.6 11.4M11.4 24.6L9.2 26.8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case "ritual":
      return (
        <svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <circle cx="18" cy="18" r="10.5" stroke="currentColor" strokeWidth="1.8" />
          <circle cx="18" cy="18" r="7.2" stroke="currentColor" strokeWidth="1.2" strokeDasharray="2 2.5" />
          <path d="M18 10.8V25.2M10.8 18H25.2M13 13L23 23M23 13L13 23" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" />
        </svg>
      );
  }
}

export function OfferSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);
  const [entered, setEntered] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogKey, setDialogKey] = useState(0);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        setVisible(entry.isIntersecting);
        if (entry.isIntersecting) setEntered(true);
      },
      { threshold: 0.02, rootMargin: "120px 0px" }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const animTargets = el.querySelectorAll<HTMLElement>("[data-offer-anim]");
    const st = ScrollTrigger.create({
      trigger: el,
      start: "top 88%",
      once: true,
      onEnter: () => {
        setEntered(true);
        gsap.fromTo(
          animTargets,
          { y: 14 },
          { y: 0, duration: 0.55, stagger: 0.06, ease: "power3.out", clearProps: "transform" }
        );
      },
    });
    gsap.registerPlugin(ScrollTrigger);
    return () => st.kill();
  }, []);

  function openEnquiry() {
    setDialogKey((k) => k + 1);
    setDialogOpen(true);
  }

  return (
    <section
      id="offers"
      ref={sectionRef}
      className={styles.offerSection}
      data-visible={visible}
      data-entered={entered}
      aria-labelledby="offer-heading"
    >
      {/* Desktop full-bleed photorealistic studio backdrop with text-free right teacup composition */}
      <div className={styles.desktopBackdrop} aria-hidden="true">
        <Image
          src="/offers/tea-tabletop.webp"
          alt=""
          fill
          sizes="100vw"
          loading="lazy"
          unoptimized
          className={styles.desktopBgImg}
        />
        <div className={styles.leftSoftScrim} />
        <div className={styles.desktopSteam} />
      </div>

      <div className={styles.offerInner}>
        <div className={styles.stageGrid}>
          {/* Left Promotional Tower (Ribbon -> ₹10 Emblem + Approx + Per Day -> 365 Headline -> Annual Plan Pill) */}
          <div className={styles.promoColumn}>
            <div className={styles.ribbonWrap} data-offer-anim>
              <svg className={styles.burstRays} viewBox="0 0 380 80" fill="none" aria-hidden="true">
                <path d="M24 38L8 25M20 55L4 56M356 38L372 25M360 55L376 56" stroke="#EE8E1C" strokeWidth="3.2" strokeLinecap="round" />
              </svg>
              <div className={styles.goldRibbon}>
                <span>Special Yearly Offer</span>
              </div>
            </div>

            {/* Mobile-ordered seal sits cleanly below Special Yearly Offer & above ₹10 emblem */}
            <div className={styles.sealMobileSlot} data-offer-anim aria-label="1 Year Lemon Tea Pass seal">
              <PassSealSvg />
            </div>

            <div className={styles.emblemAssembly} data-offer-anim>
              <div className={styles.greenShield}>
                <svg className={styles.shieldBgSvg} viewBox="0 0 420 260" fill="none" aria-hidden="true">
                  <path
                    d="M116 32C146 6 274 6 304 32C368 38 408 82 396 138C384 194 334 228 210 238C86 228 36 194 24 138C12 82 52 38 116 32Z"
                    fill="#113815"
                    stroke="#E7BA3A"
                    strokeWidth="6"
                  />
                  <path
                    d="M122 42C150 18 270 18 298 42C356 48 392 86 382 136C372 186 324 216 210 226C96 216 48 186 38 136C28 86 64 48 122 42Z"
                    stroke="#F4D76B"
                    strokeOpacity="0.45"
                    strokeWidth="2"
                  />
                </svg>

                <span className={styles.justLabel}>Just</span>

                <div className={styles.priceCluster}>
                  <span className={styles.mainPrice} aria-label="10 rupees approximately per day">
                    ₹10
                    <span className={styles.approxText}>approx.</span>
                  </span>
                </div>

                <div className={styles.redRibbon} aria-hidden="false">
                  <span>per day</span>
                </div>
              </div>
            </div>

            <div className={styles.copyCluster} data-offer-anim>
              <div className={styles.headingBrush}>
                <h2 id="offer-heading">365 Days of Lemon Tea</h2>
              </div>

              <p className={styles.offerLead}>
                A small price for your daily refreshment.
              </p>

              {/* Mobile responsive photorealistic cup panel between copy & Yearly Plan pill */}
              <figure className={styles.mobileCupCard}>
                <Image
                  src="/offers/tea-tabletop-mobile.webp"
                  alt="Steaming clear glass cup of golden lemon tea with fresh mint and sliced lemon on a sunlit wooden table"
                  width={840}
                  height={620}
                  loading="lazy"
                  unoptimized
                />
                <div className={styles.mobileSteam} aria-hidden="true" />
              </figure>

              <div className={styles.planPill}>
                <div className={styles.planCost}>
                  <span>Yearly Plan</span>
                  <strong>₹3,500</strong>
                </div>
                <span className={styles.planDivider} aria-hidden="true" />
                <div className={styles.planDetail}>
                  <svg className={styles.planCupIcon} viewBox="0 0 36 36" fill="none" aria-hidden="true">
                    <path d="M8 15H24V22C24 25.5 20.4 28 16 28C11.6 28 8 25.5 8 22V15Z" fill="#FFD500" stroke="#183A18" strokeWidth="1.8" />
                    <path d="M24 16.5H27C28.4 16.5 29.5 17.6 29.5 19C29.5 20.4 28.4 21.5 27 21.5H24" stroke="#183A18" strokeWidth="1.8" />
                    <path d="M13 11C13 9 14.5 8.5 14.5 6.5M18.5 11C18.5 9 20 8.5 20 6.5" stroke="#183A18" strokeWidth="1.6" strokeLinecap="round" />
                  </svg>
                  <p>
                    <strong>One Cup of Lemon Tea Daily</strong>
                    <span>for 365 Days</span>
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Desktop upper-right 1 Year Lemon Tea Pass Seal */}
          <div className={styles.desktopRightColumn}>
            <div className={styles.sealDesktopSlot} data-offer-anim aria-label="1 Year Lemon Tea Pass seal">
              <PassSealSvg />
            </div>
          </div>
        </div>
      </div>

      {/* Sweeping Forest-Green Wave Footer Strip */}
      <div className={styles.benefitBand}>
        <svg className={styles.waveDivider} viewBox="0 0 1440 72" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 32C280 58 620 44 960 20C1190 4 1340 2 1440 8V72H0V32Z" fill="#113615" />
          <path d="M0 32C280 58 620 44 960 20C1190 4 1340 2 1440 8" stroke="#E5B83B" strokeOpacity="0.45" strokeWidth="2.5" fill="none" />
        </svg>

        <div className={styles.benefitWrap}>
          <ul className={styles.benefitGrid} aria-label="Yearly Lemon Tea Pass highlights">
            {offerBenefits.map((item) => (
              <li key={item.id} className={styles.benefitItem} data-offer-anim>
                <span className={styles.benefitIcon}>
                  <BenefitIcon id={item.id} />
                </span>
                <span className={styles.benefitCopy}>
                  <strong>{item.label}</strong>
                  <span>{item.sub}</span>
                </span>
              </li>
            ))}
          </ul>

          <div className={styles.ctaWrap}>
            <button type="button" className={styles.ctaBtn} onClick={openEnquiry}>
              <span>Get Your Lemon Tea Pass</span>
              <span className={styles.ctaArrowCircle} aria-hidden="true">→</span>
            </button>
            <p className={styles.annualNote}>
              ₹3,500 billed as a yearly membership (~₹9.59/day equivalent across 365 days; demo preview).
            </p>
          </div>
        </div>
      </div>

      <EnquiryDialog
        key={`offer-${dialogKey}`}
        open={dialogOpen}
        mode="offer"
        onClose={() => setDialogOpen(false)}
      />
    </section>
  );
}

function PassSealSvg() {
  return (
    <div className={styles.passSealBox}>
      <svg className={styles.passSealSvg} viewBox="0 0 210 210" fill="none" aria-hidden="true">
        <circle cx="105" cy="105" r="96" fill="#123A16" stroke="#E7BA3A" strokeWidth="5.5" />
        <circle cx="105" cy="105" r="85" stroke="#F4D96E" strokeOpacity="0.55" strokeWidth="1.8" strokeDasharray="4 4" />
        {/* Laurel wheat accent left & right */}
        <path d="M40 132C30 105 34 74 52 54M44 126L33 116M40 108L29 98M42 88L33 78" stroke="#E7BA3A" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M170 132C180 105 176 74 158 54M166 126L177 116M170 108L181 98M168 88L177 78" stroke="#E7BA3A" strokeWidth="2.2" strokeLinecap="round" />
        {/* Steaming tea cup crest */}
        <path d="M88 54H120V66C120 73 113 78 104 78C95 78 88 73 88 66V54Z" fill="#FFD500" />
        <path d="M120 57H126C129 57 131 59.2 131 62C131 64.8 129 67 126 67H120" stroke="#FFD500" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M98 47C98 43 102 42 102 38M108 47C108 43 112 42 112 38" stroke="#FFE770" strokeWidth="2.2" strokeLinecap="round" />
        {/* Three stars bottom */}
        <polygon points="105,163 107.2,169 113.5,169 108.4,172.8 110.2,178.8 105,175.2 99.8,178.8 101.6,172.8 96.5,169 102.8,169" fill="#FFD500" />
        <circle cx="84" cy="171" r="2.8" fill="#FFD500" />
        <circle cx="126" cy="171" r="2.8" fill="#FFD500" />
      </svg>
      <div className={styles.passSealText}>
        <strong className={styles.sealYear}>1 Year</strong>
        <span>Lemon Tea</span>
        <strong className={styles.sealPass}>Pass</strong>
      </div>
    </div>
  );
}
