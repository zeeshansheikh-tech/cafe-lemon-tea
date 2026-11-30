# M05 Revised Website Completion handoff · 30 November 2026

**Revised M05 complete for owner verification on `feature/m05-website-completion`.** Emergency handoff recovered from Codex after its usage limit (working tree at handoff was clean on `feature/m03-m04-beverage-experience` `832b79c`). `main` was verified clean, fast-forwarded from `94659f0` to approved M03/M04 baseline `832b79c` and pushed to `origin/main` before branching `feature/m05-website-completion` (`main` remains untouched at `832b79c`). [Private repository](https://github.com/maheenexe/cafe-lemon-tea)

## Baseline, recovery and M05 implementation

- **Recovery verification:** Confirmed `94659f0` (M02) -> `d313c16` (M03) -> `a21dab1` (M04) -> `832b79c` (M03/M04 handoff) history, zero uncommitted Codex edits at handoff, and clean M01/M02/M03/M04 regression on `http://localhost:3000/`.
- **7-Tea Carousel & Data Separation (`src/components/showcase/collection.ts`, `BeverageShowcase.tsx`, `showcase.module.css`):** Separated `teaCollection` (7 teas: `classic`, `green`, `masala`, `ginger`, `honey`, `ice`, `special`, indexed `01 / 07` .. `07 / 07`) from `coconutDrink` (`coconut`). Preserved `menuCategories` (`Lemon Tea Collection` + `Coconut Water`) and `fullCatalog` (all 8 preparations).
- **Reference-Inspired Directional Wipe Choreography (`BeverageShowcase.tsx`):** Replaced crossfades with a GSAP timeline (~780 ms) driving a directional `clipPath` curtain (`inset(0% 0% 0% 100%) -> inset(0% 0% 0% 0%)` forward right-to-left; `inset(0% 100% 0% 0%) -> inset(0% 0% 0% 0%)` reverse left-to-right), coordinated with directional outgoing/incoming vessel slides, floating botanical/ingredient cutouts, oversized background serif typography, and readable ink color transitions (`6000 ms` dwell excludes the `780 ms` wipe duration). Fixed an initial reverse `clip-path` unit mismatch (`0` vs `0%`), rapid multi-click state resets, and mobile header wrapping (`<= 850px`).
- **Independent Fresh Coconut Water + Reversible Scroll Transformation (`CoconutStage.tsx`, `BeverageShowcase.tsx`):** Added `#beverage-menu` pinned `ScrollTrigger` (`end: "+=1400"`, `scrub: true`) seamlessly transforming whichever of the 7 teas is active via `.slides` exit -> expanding radial sage backdrop (`#d7e4ce` -> `#8fae73`) and sunlit tropical canopy (`/hero/branch.webp`, `/hero/sprig.webp`) -> `#coconut-experience` (`Fresh Coconut Water`, `Fresh from nature.`, **Know your coconut**). Carousel autoplay pauses during active transformation without overwriting explicit user `paused` state and resumes on reverse scroll back to the exact preserved tea. Direct `#coconut-experience` links jump past the pin end anchor (`top: 1400px`); `prefers-reduced-motion` renders the tea showcase and coconut section statically in document flow.
- **Remaining Website Sections & Navigation (`src/components/sections/`, `OpeningHero.tsx`, `Journey.tsx`):**
  - Activated hero nav links: `Home` (`#home`), `Menu` (`#digital-menu`), `Our Story` (`#our-story`), `Visit Us` (`#visit-us`).
  - `DigitalMenu.tsx` (`#digital-menu`): Editorial typography list of all 8 drinks across two categories, specs, and `Showcase →` cross-links (`cafe:select-tea` custom event to focus the chosen tea or scroll to `#coconut-experience`). No invented pricing or e-commerce/cart UI.
  - `OurStory.tsx` (`#our-story`): Editorial narrative (“Good moments begin with a fresh squeeze.”) layered with existing daytime studio assets (`/hero/cup.webp`, `/hero/citrus.webp`, `/hero/stone-small.webp`).
  - `CafeExperience.tsx` (`#cafe-experience`): Deep forest-green (`#243D20`) section featuring generated sunlit travertine/timber café art direction (`public/cafe/experience.webp`, `public/cafe/experience-mobile.webp`, generated via Imagen/image-generator and converted cleanly with `sharp`) explicitly captioned as *“Conceptual café interior — art-direction study pending finalised venue photography.”*
  - `VisitContact.tsx` (`#visit-us`): Four-column pending-confirmation layout for location, hours, direct contact and directions/socials (zero fabricated address/phone/hours/links/forms/franchise copy).
  - `SiteFooter.tsx`: Matte black (`#0C0C0C`) footer with brand mark (`/hero/brand.webp`), “Health is wealth.” tagline, 7 section links and `Back to top ↑`.

## Checks, measurements and verification evidence

All final checks below ran **after** the final source edits:

- **Static checks:** `npm run lint` (`eslint . --max-warnings=0`), `npm run typecheck` (`next typegen && tsc --noEmit`), and `npm run build` (`next build`, static `/` prerendered) all exited `0`.
- **Automated Playwright + Chrome verification (fresh production build on `http://localhost:3107`):**
  - Zero `pageerror` or `console.error` events across desktop and mobile runs. (One transient Chromium range abort `ERR_ABORTED /journey/preparation.mp4` logged during instantaneous test scroll jumps while `video.videoWidth = 1280` remained decoded.)
  - Zero horizontal overflow (`scrollWidth <= clientWidth`) verified at `1920x1080`, `1440x900`, `1366x768`, `390x844`, and `360x780`.
  - M01 & M02 forward/reverse regression verified (`Health is wealth.` -> `Juice extraction` -> `Signature reveal` -> `Health is wealth.`, `videoWidth: 1280`).
  - Hero nav links (`#digital-menu`, `#our-story`, `#visit-us`), offscreen carousel suspension, 7-tea slide count (`01 / 07` .. `07 / 07`), forward & reverse wraparound (`midReverseWipeStyles: "inset(0% 54.4581% 0% 0%)"`), keyboard arrows, rapid multi-click stability, explicit pause persistence across manual clicks, 6s dwell auto-advance (`masala` -> `ginger` verified over 7.1 s), Digital Menu `Showcase →` focus (`green`), direct `#coconut-experience` anchor (`opacity: "1"`), reversible Tea-to-Coconut transform from non-Classic teas (`honey` and `special` preserved on reverse, zero lingering tea slices), `Back to top ↑` (`scrollY: 0`), emulated `prefers-reduced-motion`, and emulated mobile swipe (`classic` -> `green`) all verified.
  - **Frame timing observations (Intel Core i5-11260H Windows Chromium, production build):**
    - 1440x900 directional tea transition (`65` rAF samples): `p95Ms: 7.2`, `maxMs: 8.4`.
    - 390x844 emulated mobile Tea-to-Coconut scroll (`35` samples): `p95Ms: 8.1`, `maxMs: 8.1`.
    - 1440x900 reverse Coconut-to-Tea 40-step scroll (`40` samples): `p95Ms: 39.8`, `maxMs: 76.3` (CPU software rasterization cost of full-viewport `clip-path: circle(...)` + multiply texture blend during synthetic jumps in headless Chrome — target for M06 GPU compositing optimization).
- **M05 review artifacts in `review/m05/` (visually verified):**
  - **Five MP4 recordings (`1280x720`, H.264 `yuv420p`, `30 fps`, captured from Chromium CDP screencast + `ffmpeg`):**
    1. `01-directional-beverage-switching.mp4` (`12.37s`)
    2. `02-auto-and-manual-switching.mp4` (`19.27s`)
    3. `03-forward-tea-to-coconut.mp4` (`9.47s`)
    4. `04-reverse-coconut-to-tea.mp4` (`8.83s`)
    5. `05-complete-website-walkthrough.mp4` (`20.97s`)
  - Desktop & mobile stills including `all-seven-teas.jpg`, `transition-fwd-classic-to-green.jpg`, `transition-rev-classic-to-special.jpg`, `coconut-transform-1440-p20..p100.jpg`, `coconut-from-special-50.jpg`, `coconut-experience-1440.jpg`, `coconut-experience-390.jpg`, `tea-showcase-390-classic.jpg`, `digital-menu-*.jpg`, `our-story-1440.jpg`, `cafe-experience-*.jpg`, `visit-us-1440.jpg`, `footer-*.jpg`, `hero-1440.jpg`.

## Remaining pending items & M06 notes

- **Client confirmation required later (not invented):** verified café address, opening hours, telephone, email, social handles, map link, finalized beverage prices, confirmed recipe/ingredient quantities, real venue interior photography, and whether franchise information should ever be publicized.
- **Deferred to M06 / M07:** optimize desktop fullscreen radial reveal (`clip-path: circle` -> lighter GPU mask/transform/opacity compositing to eliminate the `39.8 ms` p95 / `76.3 ms` max reverse scroll spike on 1440p), refine preparation background texture / camera pacing deferred from M04, tighten transition overlap breathing room between Scene B -> C if desired, and test on physical iOS/Android devices and Safari (untested locally on Windows).

## Preview & next action

- **Local development preview URL:** `http://localhost:3000/` (dev server active on port `3000`).
- **Next action:** Review M05 build, desktop/mobile stills and the 5 MP4 clips under `review/m05/` on `feature/m05-website-completion` with the owner; keep `main` at `832b79c` until owner explicitly authorizes merge and starting M06.
