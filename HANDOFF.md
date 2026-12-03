# Cafe Lemon Tea · M06 Checkpoint Handoff · 3 December 2026

**Status — M06 IN PROGRESS (NOT COMPLETE / NOT PRODUCTION-READY) on `feature/m06-expansion-optimization`.** Checkpoints the combined Antigravity and Codex M06 work (refined 7-beverage photorealistic rotating showcase, approved light `#cafe-experience`, redesigned cream `#visit-us` & curved forest-green `#site-footer`, customer-ready copy cleanup, plus Codex's sunlit hero, filmed preparation restoration, and `#offers` layout). Preserves `?showcase=legacy`, `?classicRenderer=glb|procedural|photo`, and existing `classic`/`green` source assets intact. Do **not** mark M06 complete, merge into `main` (`832b79c`), or run M07 deployment without owner authorization.

## Current Checkpoint — 3 December 2026

- **Showcase (`PhotorealBeverageStage.tsx`, `BeverageShowcase.tsx`, `showcase.module.css`, `public/beverages/animations/`):** All seven teas (`classic`, `green`, `masala`, `ginger`, `honey`, `ice`, `special`) render from background-removed transparent WebP sprite sheets under `public/beverages/animations/sheets/*.webp` (~`4960–4980 ms` loop per drink), featuring glass-transparent sheets (`classic?v=2`, `green?v=2`, `ginger?v=2`), rotation-corrected `special.webp?v=2`, synchronized `240 ms` crossfade/typography transitions (`SHOWCASE_SWITCH_MS`), accelerated completion on manual navigation, curated surrounding accents, and preserved `classic*` / `green*` source files + legacy 3D/GLB/photo overrides (`?showcase=legacy`, `?classicRenderer=glb|procedural|photo`).
- **Light Café Experience (`CafeExperience.tsx`, `sections.module.css`):** Replaced the dark-green section surface with a warm ivory/travertine editorial theme and forest-green accents matching the site palette.
- **Visit Us, Curved Footer & Copy Cleanup (`VisitContact.tsx`, `SiteFooter.tsx`, `locations.ts`, `visitFooter.module.css`, `public/visit/*.webp`):** Redesigned `#visit-us` in warm cream with four sample MP outlet cards clearly badged `Sample locations` and a franchise inquiry strip, flowing into a curved deep forest-green `#site-footer` with golden wave filigree, citrus/botanical accents, quick/franchise links, newsletter preview, and social links; cleaned presentation copy across dialogs and sections.
- **Pending work & open blockers (M06 incomplete):**
  - **Mobile optimization:** Pending dedicated mobile refinement pass.
  - **Performance optimization:** Pending (dev-mode Lighthouse baseline recorded at **Desktop 31/100**, **Mobile 46/100**; production optimization not yet executed).
  - **Final technical QA:** Pending full lint/typecheck/production build/browser/accessibility verification (intentionally skipped during this Git checkpoint).
  - **M07 deployment & `main` merge:** Pending separate owner authorization.
  - **Secondary remote security gate:** `zeeshansheikh-tech/cafe-lemon-tea` is currently **public** on GitHub; per safety rules, push to `secondary` is blocked until visibility is made private or public publication is explicitly authorized.
- **Checks & local server:** Pre-commit hygiene/secret scan confirmed `0` secrets/keys/`.env*` and `Cafe_Lemon_Tea_All_Codex_References/` + `Local_Recovery/` excluded by `.gitignore` and `.vercelignore`; `npm run dev` remains running on `http://localhost:3000/` (`task-2352`).
- **Exact next action:** Complete M06 mobile optimization and performance optimization (addressing the Desktop `31/100` / Mobile `46/100` dev baselines), then run full technical QA before seeking M07 authorization.

---

**3 December 2026 · Yearly Offer owner review.** The preparation sequence has final owner visual approval. The revised Offer uses a text-free sunlit tabletop photograph, a live ₹10 ribbon and crest, open annual plan details, and a floating ivory benefit panel with the existing enquiry dialog. The local dev preview returned HTTP 200. Visual review, automated checks, captures and builds were skipped per brief. Local, uncommitted on `feature/m06-expansion-optimization` at `0b54948`. Next action: owner reviews http://localhost:3000/#offers on desktop and mobile.

**3 December 2026 · Owner-approved filmed preparation restored.** Both live MP4s match the original M02 blobs at `94659f0`. The hanging fruit is cut from exposure 103 of each rendition and rotates back onto its recorded position. The cut and extraction now play from the recovered footage. The superseded composite and its clean films are archived at `Cafe_Lemon_Tea_All_Codex_References/Local_Recovery/preparation-manual-1796286338563.zip`. Local dev preview returned HTTP 200 with the matched hero image. Owner-requested manual review is pending; no browser testing, captures or build. Changes are uncommitted on `feature/m06-expansion-optimization` at `0b54948`. Next action: owner reviews the fall-to-cut join in both directions at http://localhost:3000/.

**3 December 2026 · Final cut and extraction refinement.** Curved peel and pulp now share a cut plane. Compression drives the free-falling stream and droplets. A frame-matched foreground matte keeps the hero wall visible behind the filmed preparation until the golden-hour reveal. Local dev preview returned HTTP 200. Manual review is pending; automated checks, captures and builds were skipped by request. Uncommitted on `feature/m06-expansion-optimization` at `0b54948`. Next action: owner reviews the cut and squeeze in both scroll directions at http://localhost:3000/.

**3 December 2026 · Lemon preparation continuity.** The hanging lemon now supplies both peel halves. Both preparation MP4s have a clean opening plate with the original filmed glass and an unchanged decoded tail from relative frame 88 onward. The cut and extraction use the existing scroll clock. The dev preview returned HTTP 200. Browser review, captures, automated checks and builds were skipped as requested. Changes are local and uncommitted on `feature/m06-expansion-optimization` at `0b54948`. Next action: owner scrolls from detachment through extraction and back at http://localhost:3000/.

**3 December 2026 · Hero and Offer manual review.** Hero-only responsive cup and citrus photographs and a higher-resolution travertine export are in place. The Offer now pairs the ₹10 emblem with a full tabletop photograph and crest, followed by the four benefits, pass enquiry and annual disclosure. The local dev preview at http://localhost:3000/ returned HTTP 200 with the new hero and offer markup. Automated and visual testing were skipped at the owner's request. Work is uncommitted on `feature/m06-expansion-optimization` at `0b54948`, alongside the existing pending edits. Next action: owner reviews the hero and `#offers` on desktop and mobile.

**Status — PROTOTYPE IMPLEMENTED (pending live owner visual verification) on `feature/m06-expansion-optimization`.** Replaced active showcase rendering for **Classic** and **Green** Lemon Tea with controllable, background-removed photorealistic rotating animations derived from `public/beverages/animations/classic.gif` and `green.gif` (`PhotorealBeverageStage.tsx`, `BeverageShowcase.tsx`, `showcase.module.css`), while preserving all existing GLB (`ClassicGlbModel.tsx`), procedural (`TeaStageCanvas.tsx`, `teaModels.tsx`), and photographic (`ClassicPhotograph.tsx`) implementations cleanly behind `?showcase=legacy` or `?classicRenderer=glb|procedural|photo`, alongside all uncommitted UI corrections (desktop navbar restore, static section boundaries, Coconut sage backer/z-order, Offer benefit strip on emerald gradient). Do not commit, push, merge into `main` (`832b79c`), deploy, or expand to the other five beverages until owner review. [Private repository](https://github.com/maheenexe/cafe-lemon-tea)

## Current handoff - Photorealistic Rotating Beverage Prototype (Classic + Green)

1. **Asset preparation & background removal (`public/beverages/animations/`):**
   - Original GIFs preserved byte-identical (`classic.gif` `4,646,350` B, `480×270`, `75` frames, `5.00 s` @ `15 fps`; `green.gif` `7,586,469` B, `540×447`, `75` frames, `5.00 s` @ `15 fps`).
   - Packed into pre-decoded GPU-safe transparent WebP sprite sheets (`<= 4096px`): `classic-sheet.webp` (`3840×2700`, `1,621,820` B), `green-sheet-0.webp` (`3780×2682`, `1,464,828` B, frames 0–41), `green-sheet-1.webp` (`3780×2235`, `1,187,104` B, frames 42–74).
   - Matting pipeline removed exterior studio black (`~#0e0f10` / `#0e0d0e`), enclosed handle openings, Classic's disconnected bottom-right 4-point sparkle (`x=426..443, y=216..233`), faint noisy top steam haze above rim, and Green's dark matte table rectangle under the glass foot via connected BFS floodfill, distance-tapered clear-glass transmission smoothing, and clamped studio un-premultiplication without punching holes in saturated tea/mint/tea leaves.

2. **Controllable playback & showcase integration (`PhotorealBeverageStage.tsx`, `BeverageShowcase.tsx`, `showcase.module.css`):**
   - Upfront preloading decodes both sets before advancing auto-rotation cleanly; `requestAnimationFrame` draws centered HiDPI frames on a matched ground contact shadow ellipse (`#3e250c`-toned soft radial falloff).
   - **Automatic switching:** `Classic → Green → Classic` directly upon completing each ~`5.0 s` 75-frame rotation with zero extra stationary dwell, synchronized with `#f4dfa1` / `#c6d6aa` backdrop crossfade (`460 ms`) and crisp `95 ms` handoff dissolve.
   - **Accelerated manual completion:** Next/Previous buttons, Left/Right arrows, touch/pointer swipes, and Digital Menu selections detect current rotation progress, ignore rapid overlapping inputs while accelerating, smoothly accelerate the remaining turn (`~340–640 ms` continuous-velocity Hermite easing, `150 ms` near cycle end) without restarting or snapping, and immediately launch the target beverage at normal `~5.0 s` speed.

3. **Checks, live preview & blockers:**
   - `npx tsc --noEmit` and `npx eslint src/components/showcase/PhotorealBeverageStage.tsx src/components/showcase/BeverageShowcase.tsx --max-warnings=0` exited `0` after final code edits (`CoconutStage.tsx:106` retains its pre-existing `jsx-a11y/aria-unsupported-elements` warning).
   - `npm run dev` remains live on `http://localhost:3000/` (`task-2179`).
   - Live automated browser runtime checks via `chrome_devtools` MCP were blocked because Google Chrome remote debugging (`DevToolsActivePort`) was not active on the host; visual quality of extracted & composited frames was verified statically over `#f4dfa1` and `#c6d6aa`, and live interactive runtime timing requires owner verification at `http://localhost:3000/`.
   - **Next action:** Owner previews `http://localhost:3000/` directly and indicates `ACCEPT ALL` (to keep/commit) or `REJECT ALL` (before extending or merging).

---

## Previous handoff - M06 Classic Lemon Tea GLB Integration Trial (preserved under ?classicRenderer=glb)

1. **Asset audit & non-destructive optimization derivatives (`public/models/beverages/classic/`):**
   - Original owner-supplied GLBs preserved byte-identical and untouched: `classic-lemon-tea-v2.glb` (`5,482,668` B; `14,644` verts / `26,440` tris desktop) and `classic-lemon-tea-mobile-v2.glb` (`2,872,312` B; `6,580` verts / `11,784` tris mobile).
   - Binary glTF inspection proved both original GLBs contain **no vertex `NORMAL` / `TANGENT` attributes** on all 23 meshes, **382 duplicate UV-seam vertices** on `Glass_Cup` (`3,840` vs `3,458` unique), `Tea_Liquid` (`2,112` vs `1,730`), and `Glass_Saucer` (`3,456` vs `3,074`), and an **unreferenced embedded 1,858,320-byte PNG (`images[0]` / `bufferView[14]`)** unused by all 7 materials.
   - Created non-destructive stripped derivatives preserving identical geometry, UVs, hierarchy, `Steam_Anchor`, and materials: `classic-lemon-tea-v2-optimized.glb` (`3,624,024` B / `3,175,461` B network transfer, `-33.9%`) and `classic-lemon-tea-mobile-v2-optimized.glb` (`1,013,652` B / `816,833` B network transfer, `-64.7%`), with automatic runtime fallback to original paths.

2. **Isolated GLB renderer & PBR optical tuning (`ClassicGlbModel.tsx`, `TeaStageCanvas.tsx`):**
   - Runtime loader selects `classic-lemon-tea-v2-optimized.glb` (`> 700 px`) or `classic-lemon-tea-mobile-v2-optimized.glb` (`<= 700 px`), computes seamless position-welded smooth vertex normals + tangents (`applySeamlessSmoothNormals`), preserves full glTF node hierarchy including `Steam_Anchor` (hosting ambient-aware rising steam plumes), and uses a dedicated cached HDR studio softbox map (`PMREMGenerator`) so the remaining six procedural teas and `<StudioLighting />` remain untouched.
   - Resolved WebGL `transmissionRenderTarget` transparent-canvas whiteout & nested-glass erasure issues via dual-pass linear-space amber tea absorption (`BackSide` interior glow + `FrontSide` meniscus sheen), profile-weighted crystal optical glass (`Glass_Cup`, `Glass_Handle`, clear `Glass_Saucer` over ground shadow), calibrated `Lemon_Wheel` / `Mint` PBR reflectance, and balanced `sat2` bottom-left placement on desktop & mobile so floating accents do not overlap `External_Mint_Sprig`.
   - Restored **genuine Y-axis 3D rotation** (`800 ms` turn, `0` oversized citrus cutout wipe) on `Classic <-> Green` and `Special <-> Classic` (`?classicRenderer=photo` still isolates Codex's `photographicHandoff` prototype cleanly for side-by-side comparison).

3. **Verification, measurements & visual evidence (`review/m06/classic-glb-trial/`):**
   - `npm run lint`, `npm run typecheck`, and `npm run build` exited `0` after final code edits.
   - Headless Chrome (D3D11 ANGLE, NVIDIA GeForce RTX 3050 Laptop GPU): desktop `588.9–725 ms` load, mobile `183.6–203.6 ms` load, `0` console/page errors; verified arrows, keyboard, infinite wrap (`special -> classic`), 3.5 s autoplay advance, mobile touch swipe, `6.9–7.4 ms` mean / `7.1–34.6 ms` max transition frame deltas, Coconut warm repeat `7.4 ms` max / `6.9 ms` mean (no regression), mobile header `overlap: false` (`56 px` header vs `138.3 px` title), WebGL-disabled `classic.webp` fallback (`renderMode: "fallback-2d"`, `imgComplete: true`), and all 13 stills/comparisons/videos + `performance-report.json`.

**Current next action:** Owner inspects [review/m06/classic-glb-trial/](review/m06/classic-glb-trial/) (`three-way-comparison.jpg`, `rotation-angle-comparison.jpg`, `complete-360-rotation.mp4`, `classic-to-green.mp4`, `green-to-classic.mp4`, `performance-report.json`) alongside live `http://localhost:3000/` preview and confirms whether to lock in Classic GLB permanently or adjust materials/scale further before touching any remaining beverages or merging into `main`.

## Branch continuity & checkpoints

| Checkpoint | Author | Summary |
| --- | --- | --- |
| `832b79c` | Codex / Owner | Verified `main` baseline (untouched). |
| `8447852` | Antigravity | Original M06 Offer (`#offers`), Franchise (`#franchise`), Coconut portal baseline. |
| `ee9157a` / `27e9640` | Codex | Unified M05/M06 showcase, `4,700 px` prep span, buffer-stable 3D canvas, verification captures. |
| **Current HEAD** | Antigravity | Cinematic section transitions, Prep-to-Tea central cup morph, sticky navbar overlap/contrast fix, and Coconut cold-page GPU pre-warm optimization + `review/m06/cinematic-corrections/` evidence. |

`Cafe_Lemon_Tea_All_Codex_References/` remains untracked, outside `public/`, and ignored by both `.gitignore` and `.vercelignore`.

## Cinematic & performance corrections delivered

1. **Preparation → Tea Showcase Central-Cup Morph (`OpeningHero.tsx`, `Preparation.tsx`, `timeline.ts`, `BeverageShowcase.tsx`, `sectionTransitions.ts`, `showcase.module.css`):**
   - Preserved the `4,700 px` deterministic 12-scene preparation travel and added `ScrollTrigger.refresh()` + initial URL hash re-alignment inside `Journey.tsx` (`activate`) so direct `#beverage-menu`, `#offers`, etc. loads land accurately even after async `/journey/preparation.mp4` expansion.
   - Held Scene 12 (`[data-film-layer="prep-hold"]`) and overlaid transparent-background `.showcase` (`[data-film-layer="tea-arrival-stage"]`) across the `4,700..5,600 px` seam (`scrub: true`). Centered Scene 12's finished golden teacup (`prep-camera`: desktop `x: -0.142w, y: -0.088h, scale: 0.89`; mobile `y: -0.145h, scale: 0.92`) directly under the emerging Classic 3D teacup (`tea-arrival-vessel` `0.20..0.56`) before `.teaBg` (`tea-arrival-bg` `0.22..0.72`) and Classic copy/arrows (`0.58..0.90`, zero stagger overflow) settle, dissolving `"Health is wealth."` softly in-place (`prep-signature`) without touching the top navbar.
   - Replaced `autoAlpha: 0` on `controlsRef` with `opacity: 0` + `inert` gating so Showcase circular arrows can never lock at `visibility: hidden` during direct hash loads or rapid reversals.

2. **Reversible Cinematic Transitions 03–10 (`sectionTransitions.ts`, `DigitalMenu.tsx`, `OfferSection.tsx`, `FranchiseSection.tsx`, `OurStory.tsx`, `CafeExperience.tsx`, `VisitContact.tsx`, `SiteFooter.tsx`, `sections.module.css`):**
   - **Tea → Coconut:** Preserved `resize={{ scroll: false, offsetSize: true }}` buffer stability and enriched `.coconutWaterSheen` luminosity with continuous exit/entry overlap.
   - **Coconut → Digital Menu:** Sweeping botanical sprigs (`menu-leaf-left`, `menu-leaf-right`) and expanding hairline rule (`menu-rule`) easing down from Coconut foliage into the ivory menu.
   - **Digital Menu → Offer:** Golden studio light sheen sweep (`offer-sheen`), ribbon unwrap (`offer-ribbon`), emblem bloom (`offer-emblem`), crest rotation (`offer-seal`), and desktop/mobile teacup depth (`offer-light`).
   - **Offer → Franchise:** Coordinated doorway foliage (`fran-botanical-l`, `fran-botanical-r`) and daylight wash (`fran-wash`) opening cleanly onto the Option 06 storefront (`storefront`), headline, and 6-pillar grid.
   - **Franchise → Our Story:** Multi-plane horizontal dolly pan (`storefront`, `franchise-foreground`) flowing into `story-out`, `story-stone`, `story-cup`, `story-citrus`.
   - **Our Story → Café Experience:** Replaced flat dark-green cut with an organic curved cream-to-forest top horizon SVG + corner leaf bridge (`cafe-leaf-bridge`) and aperture zoom.
   - **Café Experience → Visit Us:** Camera pullback (`cafe-room`) across a curved transition wave into subtle geometric architectural contour grid lines (`visit-map-lines`).
   - **Visit Us → Footer:** Organic cream-to-black top wave (`footerWave`) with symmetrical botanical sprigs (`footer-leaf-left`, `footer-leaf`).

3. **Mobile & Sticky Header Contrast / Safe-Area Clearance (`SiteNavigation.tsx`, `navigation.module.css`, `journey.module.css`, `showcase.module.css`, `offer.module.css`, `franchise.module.css`, `sections.module.css`):**
   - Preserved a transparent full-width fixed navbar (`background: transparent`) while giving `.brand` and `.toggle` compact parchment pill contrast (`rgba(255, 249, 239, 0.88)`) once scrolled and automatically switching to light ivory-on-forest (`#fff9ef` on `rgba(18, 34, 17, 0.88)`) whenever overlapping `[data-dark-surface="true"]` zones (`OfferSection` `.benefitBand`, `#cafe-experience`, `#site-footer`).
   - Raised mobile header safe-area spacing and section top paddings (`82–96 px` mobile, `88–136 px` desktop) resulting in **0 overlapping headings/CTAs/body blocks** on anchored desktop (`1440×900`) and mobile (`390×844`) views; `Escape` from `#site-menu` cleanly restores focus to the Menu toggle button.

4. **Coconut First-Forward GPU Spike Eliminated:**
   - Chrome DevTools Tracing (`task-1572` on Chromium D3D11 ANGLE RTX 3050) proved the prior `242.9 ms` / Codex `145.9–173.3 ms` hitch had zero JS script attribution and occurred inside Chromium's `RasterDecoderImpl::DoEndRasterCHROMIUM::Flush` (`242.28 ms`) + `GpuImageDecodeCache::DecodeImage` when `.coconutLayer` flipped `visibility: hidden` -> `visible` and lazy-decoded images / rasterized the 535px `"Coconut"` glyph layer while React triggered `setTransforming(true)`.
   - Removing `visibility: hidden` (keeping `opacity: 0` + `inert`), setting Coconut `<Image>` elements to `loading="eager" decoding="sync"`, running a 2-rAF invisible GPU pre-warm (`data-prewarm="true"`, `0.001` opacity while pulsing timeline to `0.45` then `0` during `near` idle), and deferring React state sync (`transformingTimerRef`) reduced **fresh cold-page first-forward frame pacing** from `145.9–242.9 ms` down to **`6.94 ms` mean / `34.7 ms` (Run 1) and `6.94 ms` mean / `7.1 ms` max (Run 2)**, matching warm (`6.94–6.97 ms`) and reverse (`6.94 ms`) sweeps.

## Verification, preserved features & honest caveats

- **Static checks (after final code edit):** `npm run lint` (`eslint . --max-warnings=0`), `npm run typecheck` (`next typegen && tsc --noEmit`), and `npm run build` (`next build`) exited `0`.
- **Browser QA (Chrome D3D11 ANGLE, RTX 3050 Laptop GPU):** `0` console errors, `0` page errors, `0` failed assets, `overflowX: false` on desktop (`1440×900`) and mobile (`390×844`), `prefers-reduced-motion: reduce` verified on `#offers` and `#beverage-menu`. Preserved autoplay (~3.5 s dwell + ~800 ms 3D turn), arrows, keyboard, desktop drag, mobile swipe, pause/resume toggle, WebGL `webgl-3d` mode, and native `<dialog>` Offer/Franchise forms.
- **Focused evidence saved in `review/m06/cinematic-corrections/`:** `prep-to-tea-forward.mp4`, `prep-to-tea-reverse.mp4`, `tea-to-coconut-forward.mp4`, `coconut-to-tea-reverse.mp4`, `coconut-to-menu-fwd-rev.mp4`, `menu-to-offer-forward.mp4`, `menu-to-offer-reverse.mp4`, `offer-to-franchise-forward.mp4`, `offer-to-franchise-reverse.mp4`, `franchise-to-story-fwd-rev.mp4`, `story-to-cafe-fwd-rev.mp4`, `cafe-to-visit-fwd-rev.mp4`, `visit-to-footer-fwd-rev.mp4`, `desktop-forward.mp4`, `desktop-reverse.mp4`, `mobile-forward.mp4`, `mobile-reverse.mp4`, `mobile-navbar-overlap-verification.jpg`, `coconut-fresh-vs-warm.jpg`, `coconut-fresh-vs-warm.json`.
- **Remaining scope & caveats:** 3D vessel micro-detail polish (condensation droplets, deep crystal caustics, pith geometry) remains untouched per Codex/M07 boundary; client copy/venue/commercial confirmations remain pending; physical iOS/Android hardware and Safari/WebKit were not run locally (mobile tested via Chromium touch emulation).

## Next action & preview

- **Local production preview:** `http://localhost:3000/` (`HTTP 200`).
- **Next action:** Owner reviews `review/m06/classic-glb-trial/` (`three-way-comparison.jpg`, `desktop-classic.jpg`, `mobile-classic.jpg`, `rotation-angle-comparison.jpg`, `complete-360-rotation.mp4`, `classic-to-green.mp4`, `green-to-classic.mp4`, `performance-report.json`) and live `http://localhost:3000/` preview on `feature/m06-expansion-optimization` before authorizing GLB adoption, further refinements, `main` merge, or M07 deployment.
