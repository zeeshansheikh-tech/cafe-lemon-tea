"use client";

import Image from "next/image";
import { useState } from "react";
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
          <circle cx="18" cy="18" r="8" stroke="currentColor" strokeWidth="1" />
          <path d="M18 11V16M18 20V25M11 18H16M20 18H25M13 13L16.6 16.6M19.4 19.4L23 23M23 13L19.4 16.6M16.6 19.4L13 23" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      );
  }
}

export function OfferSection() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogKey, setDialogKey] = useState(0);

  function openEnquiry() {
    setDialogKey((k) => k + 1);
    setDialogOpen(true);
  }

  return (
    <section id="offers" className={styles.offerSection} aria-labelledby="offer-heading">
      <div className={styles.campaign}>
        <figure className={styles.photo}>
          <picture>
            <source media="(max-width: 999px)"
              srcSet="/offers/yearly-daylight-product-small.webp 624w, /offers/yearly-daylight-product.webp 1038w"
              sizes="(max-width: 639px) min(100vw, 480px), 53vw" />
            <source srcSet="/offers/yearly-daylight-medium.webp 1280w, /offers/yearly-daylight.webp 1774w"
              sizes="(min-width: 1774px) 1774px, 100vw" />
            <Image src="/offers/yearly-daylight.webp" width={1774} height={887} unoptimized loading="lazy"
              alt="Steaming amber lemon tea in a clear glass cup and saucer, with fresh mint and a cut lemon on a sunlit wooden table." />
          </picture>
        </figure>

        <div className={styles.promotion}>
          <div className={styles.lockup}>
            <OfferRibbon>Special Yearly Offer</OfferRibbon>
            <div className={styles.emblem}>
              <EmblemArt />
              <span className={styles.justLabel}>Just</span>
              <div className={styles.price}>₹10 <span className={styles.approx}>approx.</span></div>
              <OfferRibbon red>per day</OfferRibbon>
            </div>
          </div>
          <h2 id="offer-heading">365 Days of Lemon Tea</h2>
          <p className={styles.offerLead}>A small price for your daily refreshment.</p>
        </div>

        <div className={styles.seal}><PassCrest /></div>

        <div className={styles.plan}>
          <p className={styles.planCost}><span>Yearly Plan</span><strong>₹3,500</strong></p>
          <div className={styles.planAllowance}>
            <span className={styles.planCup}><BenefitIcon id="daily" /></span>
            <p>One Cup of<br /> Lemon Tea Daily <em>for 365 Days</em></p>
          </div>
        </div>

        <div className={styles.benefitPanel}>
          <ul className={styles.benefitGrid} aria-label="Yearly Lemon Tea Pass highlights">
            {offerBenefits.map((item) => (
              <li key={item.id}>
                <span className={styles.benefitIcon}><BenefitIcon id={item.id} /></span>
                <span className={styles.benefitCopy}><strong>{item.label}</strong> {item.sub}</span>
              </li>
            ))}
          </ul>
          <button type="button" className={styles.ctaBtn} onClick={openEnquiry} aria-haspopup="dialog" aria-describedby="offer-billing">
            Get Your Lemon Tea Pass <span aria-hidden="true">→</span>
          </button>
        </div>
      </div>
      <p id="offer-billing" className={styles.annualNote}>
        ₹3,500 annual membership. Equivalent to approximately ₹9.59 per day with daily redemption over 365 days.
      </p>
      <EnquiryDialog key={`offer-${dialogKey}`} open={dialogOpen} mode="offer" onClose={() => setDialogOpen(false)} />
    </section>
  );
}

function OfferRibbon({ children, red = false }: { children: string; red?: boolean }) {
  const metal = red ? "offer-silk" : "offer-foil";
  return (
    <div className={red ? styles.redRibbon : styles.goldRibbon}>
      <svg viewBox="0 0 400 80" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id={metal} x1="0" y1=".3" x2="1" y2=".72">
            {(red
              ? ["#781620", "#ad2030", "#c1323c", "#a91e2c", "#791620"]
              : ["#c18b32", "#efc468", "#ffe4a0", "#edc066", "#c58e34"]
            ).map((color, i) => <stop key={i} offset={i / 4} stopColor={color} />)}
          </linearGradient>
        </defs>
        <g fill={red ? "#911a26" : "#dda53c"}>
          <path d="M0 25 52 29 62 70 0 73 13 49Z" />
          <path d="M400 25 348 29 338 70 400 73 387 49Z" />
        </g>
        <g fill={red ? "#66141e" : "#925f18"}>
          <path d="M39 59 77 55 72 68Q55 78 39 68Z" />
          <path d="M361 59 323 55 328 68Q345 78 361 68Z" />
        </g>
        <path d="M39 21C39 15 45 12 55 11Q200 -7 345 11C355 12 361 15 361 21V64Q361 71 351 67Q200 48 49 67Q39 70 39 63Z"
          fill={`url(#${metal})`} stroke={red ? "#94342a" : "#be8b37"} strokeWidth=".9" />
        <path d="M45 17Q200 -5 355 17" fill="none" stroke={red ? "#ef9d77" : "#fff1ba"} strokeWidth="1.5" />
        <path d="M43 64Q200 44 357 64" fill="none" stroke={red ? "#761623" : "#a7772d"} strokeOpacity=".55" />
      </svg>
      <span>{children}</span>
    </div>
  );
}

function EmblemArt() {
  return (
    <svg className={styles.plaque} viewBox="0 0 400 214" aria-hidden="true" fill="none">
      <defs>
        <linearGradient id="offer-metal" x1="0" y1="0" x2=".82" y2="1">
          <stop stopColor="#c4923a" /><stop offset=".23" stopColor="#ffdf92" /><stop offset=".47" stopColor="#d2a552" />
          <stop offset=".68" stopColor="#fbe1a0" /><stop offset="1" stopColor="#ba8534" />
        </linearGradient>
        <radialGradient id="offer-enamel" cx=".43" cy=".30" r=".9">
          <stop stopColor="#245d32" /><stop offset=".72" stopColor="#124426" /><stop offset="1" stopColor="#0b351f" />
        </radialGradient>
        <path id="offer-cartouche" d="M200 5C174 5 158 16 139 16Q102 13 91 34Q57 32 47 59C-2 77-3 133 45 151Q52 177 85 178Q97 199 132 195C155 194 175 209 200 209C225 209 245 194 268 195Q303 199 315 178Q348 177 355 151C403 133 402 77 353 59Q343 32 309 34Q298 13 261 16C242 16 226 5 200 5Z" />
        <g id="offer-sprig" stroke="#ecd38a" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round">
          <path d="M24 123Q44 120 61 93M36 119Q25 116 25 102Q36 106 36 119ZM43 115Q39 102 49 93Q52 105 43 115ZM49 109Q59 102 66 103Q59 113 49 109ZM37 119Q50 115 58 121Q46 126 37 119Z" />
          <path d="M22 127Q33 128 41 124" />
        </g>
      </defs>
      <use href="#offer-cartouche" fill="url(#offer-enamel)" stroke="url(#offer-metal)" strokeWidth="6" />
      <use href="#offer-cartouche" transform="translate(3 1.6) scale(.985)" stroke="#ffe6a1" strokeWidth=".9" />
      <use href="#offer-sprig" /><use href="#offer-sprig" transform="translate(400 0) scale(-1 1)" />
    </svg>
  );
}

function PassCrest() {
  return (
    <div className={styles.crest}>
      <svg viewBox="0 0 200 200" aria-hidden="true">
        <defs>
          <g id="offer-laurel" fill="#edc568">
            <path d="M53 149Q16 118 34 69" fill="none" stroke="#eac265" strokeWidth="1.4" />
            {[0, 1, 2, 3, 4, 5, 6].map((i) => (
              <g key={i} transform={`rotate(${(i - 3) * 8} 100 100)`}>
                <path d="M29 111Q19 107 20 98Q27 101 29 111ZM29 109Q30 99 38 96Q38 104 29 109Z" />
              </g>
            ))}
          </g>
          <path id="offer-star" d="m0 -7 2.1 4.7 5.2.5-4 3.4 1.3 5.2L0 4l-4.6 2.8 1.3-5.2-4-3.4 5.2-.5Z" />
        </defs>
        <circle cx="100" cy="100" r="98" fill="url(#offer-metal)" />
        <circle cx="100" cy="100" r="89" fill="#123e24" stroke="#ab7f34" strokeWidth="1.2" />
        <circle cx="100" cy="100" r="85.8" fill="none" stroke="#f7d77d" strokeWidth="1.4" strokeDasharray="1 2.4" />
        <use href="#offer-laurel" /><use href="#offer-laurel" transform="translate(200 0) scale(-1 1)" />
        <g fill="#efc266" stroke="#efc266" strokeLinecap="round">
          <path d="M83 46H113V54Q113 68 98 68Q83 67 83 54Z" />
          <path d="M113 48H119Q127 48 123 55Q120 60 112 59M81 70H115M94 41Q91 38 95 34Q98 31 96 29M103 41Q101 38 104 35"
            fill="none" strokeWidth="2.4" />
          <use href="#offer-star" transform="translate(81 163)" /><use href="#offer-star" transform="translate(100 160) scale(1.15)" /><use href="#offer-star" transform="translate(119 163)" />
        </g>
      </svg>
      <div className={styles.crestText}><strong>1 Year</strong><span>Lemon Tea</span><span>Pass</span></div>
    </div>
  );
}
