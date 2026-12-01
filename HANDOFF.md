## Unified implementation checkpoint

Recovered the owner reference priorities and the previous twelve M05 captures in `389c3cf`. Removed the preparation rail and duplicated mastheads, added the transparent navigation and moved playback controls into it. The carousel uses shared responsive grid tracks, side arrows, unified pointer gestures, 3500 ms dwell and 800 ms turns. Added eight scrubbable section boundaries alongside the existing two. Refined glass, liquid, condensation, annual-offer artwork and franchise layout. Production browser verification and final evidence are in progress.

# Unified final creative refinement ? recovery

Fetched and verified local and remote M06 at `8447852`, with twelve modified M05 browser captures left by the interrupted recording run. Preserved those captures as a separate recovery checkpoint. The approved reference pack is local only and excluded from Git and Vercel uploads. The unified brief authorizes further M05/M06 work on this branch.

# M06 Expansion & Optimization Handoff · 01 December 2026

**M06 Special Yearly Offer (`#offers`), Franchise Opportunity (`#franchise`, Option 06), navigation integration, and Coconut transformation optimization complete for owner review on `feature/m06-expansion-optimization`.** Branched cleanly from the verified M05 checkpoint `9a69cb9fe6e60e80834248f60d9ecc99a1cf2482` while preserving `feature/m05-website-completion` (`9a69cb9`) and `main` (`832b79cd30b38e18a37f3f6893712f3437ae1fd6`). Do not merge into `main` without owner authorization. [Private repository](https://github.com/maheenexe/cafe-lemon-tea)

## Verified M06 deliverables implemented

- **11-Section Page Sequence (`src/components/journey/Journey.tsx`, `journey.module.css`):**
  1. Opening Hero (`#home`, `y = 0`)
  2. Continuous 12-Scene Preparation Journey (pinned scroll timeline)
  3. 7-Tea 3D Showcase (`#beverage-menu`, `y = 7400` at 1440×900)
  4. Fresh Coconut Water Transformation & Stage (`#coconut-experience`, `y = 8800`)
  5. Complete Digital Menu (`#digital-menu`, `y = 9700`)
  6. **Special Yearly Offer (`#offers`, `y = 11458`)**
  7. **Franchise Opportunity — Option 06 (`#franchise`, `y = 12247`)**
  8. Our Story & Philosophy (`#our-story`, `y = 13067`)
  9. Café Experience (`#cafe-experience`, `y = 13934`)
  10. Visit Us & Contact (`#visit-us`, `y = 14806`)
  11. Matte Black Footer (`y = 15303`)
  - Hardened `.skip` link positioning (`clip-path: inset(50%); transform: translateY(-300%); pointer-events: none`) so direct hash navigation to `/#offers` or `/#franchise` never visually exposes the skip link over top content.

- **Special Yearly Offer (`src/components/sections/OfferSection.tsx`, `offer.module.css`):**
  - Sculpted forest-green and gold `"Just ₹10"` badge with crisp lowercase `"approx."` placed **at the lower-right of the `0` in `₹10`, immediately above the crimson `per day` ribbon** inside the dark green backdrop (no white box or obscured text).
  - `"Special Yearly Offer"` gold header ribbon, `"1 Year Lemon Tea Pass"` gold-and-green circular crest seal (rendered on both desktop and mobile), `"365 Days of Lemon Tea"` pill banner, factual tagline `"A small price for your daily refreshment."` (medical/immunity/detox/FREE claims omitted per compliance rules), and `"Yearly Plan ₹3,500 | One Cup of Lemon Tea Daily for 365 Days"` lockup.
  - Deep forest-green footer strip featuring 4 non-medical value pillars (`Tasty & Refreshing`, `One Cup Every Day`, `365 Days of Enjoyment`, `Your Daily Refreshment Ritual`), `Get Your Lemon Tea Pass →` primary CTA, and transparent ₹3,500 annual pass footnote (`~₹9.59/day equivalent across 365 days; demo preview`).
  - IntersectionObserver pauses CSS steam motion offscreen; `ScrollTrigger` registers before creation and animates subtle `y: 14 -> 0` motion without `opacity: 0` traps on direct `#offers` anchor loads.

- **Franchise Opportunity — Option 06 (`src/components/sections/FranchiseSection.tsx`, `franchise.module.css`):**
  - Warm cream editorial left composition (`PARTNER WITH US`, `"Your City. Your Cafe. Your Future."` with yellow underline brushstroke, `"A Growing Cafe Business Opportunity"` gold banner) paired with photorealistic sunlit `"CAFE Lemon Tea"` storefront visualization on desktop right and mobile hero.
  - 6 non-fabricated positioning cards (`Low Investment`, `High Growth Potential`, `Compact Setup`, `Training & Guidance`, `Marketing Support`, `Ongoing Business Support`) arranged horizontally 6-across on desktop and in a balanced 2×3 grid on narrow mobile viewports, followed by `Partner With Cafe Lemon Tea →` CTA and explicit conceptual/demo disclosure (`Financial terms, investment figures and locations await client confirmation.`).

- **Accessible Offer & Franchise Demo Enquiry Dialog (`src/components/sections/EnquiryDialog.tsx`, `enquiry.module.css`):**
  - Supports both `offer` (Yearly ₹3,500 Pass enquiry with honest `"no payment or single-cup checkout in demo preview"` notice) and `franchise` (Full name, Phone number, Email, Preferred city, Message inputs with required validation, Escape key close, focus management, and honest local demo summary state `"Client Demo Enquiry Preview Ready"` — no fake backend confirmation or emails sent).

- **Navigation Integration (`OpeningHero.tsx`, `hero.module.css`, `BeverageShowcase.tsx`, `SiteFooter.tsx`):**
  - Added `#offers` and `#franchise` to the primary hero navigation bar (clean wrapping on narrow screens, zero overflow), showcase utility masthead (`OFFERS`, `FRANCHISE`, `COCONUT`, `MENU`), and matte black footer navigation (`Offers`, `Franchise`).

## Coconut transformation optimization & benchmark

- **Optimization (`src/components/showcase/BeverageShowcase.tsx`, `CoconutStage.tsx`, `showcase.module.css`):**
  - Replaced full-viewport expanding `clip-path: circle(...)` + `mix-blend-mode: multiply` layer rasterization (`165vmax`) with a bounded `560x560` GPU compositor scale portal (`.coconutPortal` animating `scale: 0.42 -> 3.6` and opacity), pre-decoded `/beverages/coconut.webp` and canopy layer images during `near` observer warm-up, and overlapped tea exit (`0.06..0.48`) with coconut reveal (`0.18..0.68`) to eliminate the blank intermediate gap.
- **Measured before vs. after (Production `next start`, Chromium `1440×900`, D3D11 ANGLE, RTX 3050 Laptop GPU):**
  - **Reverse (Coconut → Tea):** Before `6.90 ms avg / 7.1 ms p95 / 7.1 ms max` (with full-viewport clip-mask raster path) → After `7.12 ms avg / 7.1 ms p95 / 13.9 ms max` (`183` samples, `0` frames over `16.7 ms`), clean gap-free restoration to active tea (`Masala`).
  - **Intermediate gap (`0.18..0.48`):** Eliminated (`tea exit 0.06..0.48` overlaps `coconut rise 0.18..0.68`).
  - **Forward (Tea → Coconut):** Before `9.22 ms avg / 180.4 ms max` (`141` samples, `4` > `16.7 ms`) → After `11.46 ms avg / 208.1 ms max` (`114` samples, `4` > `16.7 ms`) due to a single initial `~200 ms` WebGL-to-demand suspension React toggle when crossing `1.5%` scroll, after which composited motion proceeds smoothly.

## Asset provenance & client-pending items

- **New M06 WebP assets (generated text-free via workspace `image-generator` and encoded via `sharp`, zero stock watermarks):**
  - `public/offers/tea-tabletop.webp` (`1600×900`, `84.8 KB`) & `public/offers/tea-tabletop-mobile.webp` (`840×620`, `45.3 KB`)
  - `public/franchise/storefront-concept.webp` (`1600×900`, `204.8 KB`) & `public/franchise/storefront-mobile.webp` (`900×650`, `139.6 KB`)
- **Client-pending items preserved honestly:**
  - Formal ₹3,500 pass redemption rules, T&Cs, and payment onboarding; franchise capital figures, unit economics, store formats, addresses, phone/email contacts, social links, opening hours, and finalized venue photography (conceptual interior & storefront imagery labeled explicitly).

## Verification & checks run (all after final code edit)

- **Static suite:** `npm run lint` (`eslint . --max-warnings=0`), `npm run typecheck` (`next typegen && tsc --noEmit`), and `npm run build` (`next build`) all exited `0`.
- **Browser QA (Chrome D3D11 ANGLE against `next start -p 3109`):**
  - `0` failed assets (`>= 400`), `0` console errors, `0` page errors across desktop, mobile, automatic loop, reduced-motion, and WebGL-blocked scenarios.
  - **Responsive widths (`1920×1080`, `1440×900`, `1366×768`, `768×1024`, `390×844`, `360×780`):** `overflowX: false` across all viewports; clean direct-hash top landing (`offerTop: 0`, `franchiseTop: 0`) verified.
  - **Navigation & Modals:** Hero (`#offers`) and footer (`#franchise`) navigation verified; Offer and Franchise CTAs open accessible forms, validate inputs, render honest demo summaries, and dismiss cleanly on `Escape`.
  - **Reduced Motion & WebGL Fallback:** `#offers` renders cleanly under `prefers-reduced-motion: reduce`; blocking `webgl`/`webgl2` context creation produces `0` page errors with visible headings/fallbacks.
  - **Unaccelerated 7-Tea Automatic Loop (`review/m06/automatic-all-seven-full-loop.mp4`, `49.33 s` video duration):** Verified real-time progression across all seven varieties back to Classic: `classic (0.01s) -> green (4.29s) -> masala (11.46s) -> ginger (18.58s) -> honey (25.75s) -> ice (32.86s) -> special (39.97s) -> classic (47.12s)`.
- **M06 review artifacts (`review/m06/`):** `offer-desktop.jpg`, `offer-approx-placement.jpg`, `offer-mobile.jpg`, `franchise-desktop.jpg`, `franchise-mobile.jpg`, `responsive-{1920,1440,1366,768,390,360}-{offers,franchise}.jpg`, `performance-before-after.jpg`, `offer-animation.mp4`, `offer-cta-verification.mp4`, `franchise-animation.mp4`, `franchise-cta-verification.mp4`, `menu-offer-franchise-transition.mp4`, `coconut-forward-optimized.mp4`, `coconut-reverse-optimized.mp4`, `automatic-all-seven-full-loop.mp4`, `complete-desktop-walkthrough.mp4`, `complete-mobile-walkthrough.mp4`.
- **Untested / hardware caveats:** Real physical iOS/Android hardware and Safari/WebKit were not run locally (mobile tested via Chromium `hasTouch: true` emulation).

## Remaining Codex 3D work, M07 readiness & local preview

- **Remaining optional Codex 3D polish:** Ultra-close photographic micro-detail in the 7 procedural WebGL beverages (dense cold condensation droplets on `Ice`/`Honey`, faceted honeycomb wax texture, high-order refractive caustics inside `Special` cut crystal, and razor-thin white citrus pith rings) remains deferred to Codex per owner boundary; Antigravity did not modify any of the seven procedural 3D tea models during M06.
- **M07 deployment checklist (awaiting authorization):** Confirm client copy/legal pass (address, hours, contact channels, pass terms, franchise terms), run final preview on target Vercel domain, merge approved feature branch(es) into `main`, and verify Lighthouse / real mobile Safari & Android passes.
- **Local preview URL:** `http://localhost:3000/` (`HTTP 200`).
- **Next action:** Owner review of live preview (`http://localhost:3000/`) and `review/m06/` visual/video evidence on `feature/m06-expansion-optimization` before authorizing merge or M07 deployment.
