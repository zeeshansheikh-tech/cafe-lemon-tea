# M05 Photorealistic 3D Refinement + Light Theme Update Handoff · 01 December 2026

**M05 Photorealistic 3D Refinement, Champagne Gold Special Lemon Tea, and Light Golden-Hour Signature Reveal complete for owner review on `feature/m05-website-completion`.** Prior checkpoints (`main` at `832b79cd30b38e18a37f3f6893712f3437ae1fd6`, earlier M05 work at `089d092ec605582d726afd7453db59b021bd3505`, genuine 3D rotation at `871548ff181700677850d291a262590ed648310d`, and local Codex recovery checkpoint `dd0297e`) are preserved cleanly. [Private repository](https://github.com/maheenexe/cafe-lemon-tea)

## Emergency handoff recovery summary

- Audited Codex's interrupted session work on `feature/m05-website-completion`: recovered legitimate edits across `src/components/journey/*`, `src/components/showcase/*`, `public/journey/signature.webp` (`3072x1728`), new optical shader helper `src/components/showcase/teaOptics.ts`, derived beverage calibration textures (`citrus-face.webp`, `steeped-lemon.webp`, `transmitted-light.webp`, `glass-light.webp`, `cinnamon-bark.webp`, `ginger-fibre.webp`, `mint-leaf.webp`, `tea-leaf.webp`), and `review/m05/photorealistic-refinement/` captures.
- Created local recovery checkpoint `dd0297e` before applying targeted visual defect fixes and re-running full production verification.

## Visual & technical refinements completed

- **Photorealistic glass & continuous liquid transmission (`src/components/showcase/teaOptics.ts`, `TeaStageCanvas.tsx`, `showcase.module.css`):**
  - Replaced cloudy custom edge-band shader mixes with calibrated Fresnel reflection cards (`whiteCards` / `flags`), directional refraction bands (`glass-light.webp`), and depth-chord beer-lambert liquid absorption paired with non-mirrored directional transmission sampling (`transmitted-light.webp`) — removing the symmetrical center butterfly reflection seam observed in `Masala`, `Honey`, and `Classic`.
  - Added optional crystal `tint` and internal golden caustic scatter (`innerWarmth`) in `createCrystalGlassMaterial` to eliminate dull cool-silver/pewter casts on heavy pressed crystal stems, handles, and saucers.
  - Softened `makeContactShadowTexture()` radial gradient falloff (`r = 88/128`), raised `poolRootRef` (`y = 0.08`) and expanded `.stageCenterSlot` vertical headroom (`clamp(340px, 64svh, 740px)`), eliminating the horizontal bottom-canvas shadow clip across all seven vessels.
  - Tuned product scale (`heroScale = Math.min(1.13, viewport.width / 3.08)`), studio key/fill/rim lights (`ambientLight: 0.25`), camera height (`y = 1.13`), and orbital detail positions (`satOnePos`, `satTwoPos`, Special outlier spacing) so floating botanicals frame every vessel cleanly without colliding into rims or handles.
- **Classic & Green prototypes (`src/components/showcase/teaModels.tsx`, `teaTextures.ts`):**
  - Upgraded `Classic Lemon Tea` saucer to translucent clear pressed crystal (`solidity: 0.34, tint: "#fffaf0"`) matching `public/beverages/classic.webp`, kept high-clarity C-handle highlights, integrated `steeped-lemon.webp` citrus wheel translucency, generated high-resolution `512x512` serrated veined mint & tea leaf textures (eliminating blocky `96px` leaf stair-stepping), and gracefully reclined the 5-leaf mint rosette across the tea surface.
- **Remaining 5 teas (`src/components/showcase/teaModelsExtra.tsx`):**
  - `Masala`: Added longitudinal `barkBump` (`bumpScale: 0.036`) and inner concentric bark scroll rings (`RingGeometry`) to the rolled Ceylon cinnamon quill over the 14-flute tumbler.
  - `Ginger`: Brightened submerged ginger slices (`#ffebaf` / `#f0bc2e` warm translucent subsurface glow) and clarified the double-walled borosilicate mug handle (`solidity: 0.56`).
  - `Honey`: Added subtle wood-grain bump (`barkBump`) to the lathed beechwood dipper with warm high-gloss honey viscosity (`opacity: 0.9`).
  - `Ice`: Lowered cube `solidity` (`0.64 -> 0.24`) with cool crystal highlight tint (`#fffdf6`, `innerWarmth: 0.24`), producing genuinely transparent wet ice cubes inside iced tea instead of milky beige blocks.
  - `Special`: Smoothed coarse stem profile via `SplineCurve` (54 vertical subdivisions x 96 radial segments) with fluted base & knop displacement, replaced opaque `solidity: 1` grey stem with translucent champagne crystal (`solidity: 0.25, tint: "#ffecc4", innerWarmth: 0.48`), brightened the burnished gold rim (`#f2cb65`), and balanced coupe ground placement (`scale={[0.92, 1.13, 0.92]}, position={[0, 0.08, 0]}`).
- **Approved Theme B — Champagne Gold Special Lemon Tea (`collection.ts`, `showcase.module.css`):**
  - Replaced obsidian `#201f1a` background with `#F1E2C4`, `#243D20` accessible forest-green ink, `#D9B36A` rules (`[data-active="special"] .notes`), `#664d29` label kicker contrast, and updated WebGL fallback / reduced-motion presentations to display Champagne Gold cleanly.
- **Approved Theme C — Light Golden-Hour Signature Reveal (`timeline.ts`, `Preparation.tsx`, `journey.module.css`, `public/journey/signature.webp`):**
  - Removed `.night` and `.curtain` blackout elements in Scenes 11–12; crossfaded cleanly into the `3072x1728` golden-hour studio plate (`signature.webp`) with `Health is wealth.` in Forest Green (`#243D20`) & Warm Amber (`#895117`) and ivory/gold bottom chrome (`#FFF9EF`, `#243D20`, `#D9B36A`).
  - Post-processed `signature.webp` tightly around the vessel contour to remove the faint pale crop-halo box left around the steam & handle while keeping the teacup, citrus slice, steam wisps, and full travertine stone surface crisp across desktop and mobile.

## Asset provenance

- `public/beverages/citrus-face.webp`, `steeped-lemon.webp`, `transmitted-light.webp`, `glass-light.webp`, `cinnamon-bark.webp`, `ginger-fibre.webp`: derived studio material maps extracted/calibrated from approved original `public/beverages/*.webp` product plates (preserved for fallback and direct comparison).
- `public/journey/signature.webp`: golden-hour daylight studio extension derived from M02 `preparation.mp4` closing frame and cleaned with tight pixel halo harmonization.
- Procedural GPU textures generated in `teaTextures.ts`: `mintLeaf` (`512x512`), `greenLeaf` (`512x512`), `hammeredBump`, `crystalBump`, `condensationBump`, `barkBump`, `gingerSkin`, `beechWood`, `lemonRind`, `contactShadow`, `steamWisp`.

## Honest visual comparison & remaining limitations

- Refined 3D models mark a substantial jump over the prior cloudy/opaque pass and convincingly match overall silhouettes, glass transparency, backlit amber/green tea depth, ice cube clarity, and cut-crystal facet sparkle during full 360-degree Y-axis rotation.
- Honest differences remain versus the static photographic `public/beverages/*.webp` stills: macro-photographic fine details (e.g., dense micro-condensation beading/fizz carbonation on cold `Ice` & `Honey`, organic honeycomb wax texture, high-order refractive prism caustics inside `Special`'s thick cut-crystal wall, and thin white lemon-pith geometry along sliced rims) remain richer in the 2D studio photographs than real-time browser procedural shaders at ~140 Hz budget.
- Physical iOS/Android hardware and Safari/WebKit remain untested locally (mobile checks used Chromium viewport + `hasTouch: true` emulation on Windows). Reverse Coconut-to-Tea radial compositing optimization remains assigned to M06.

## Verification & measurements

- **Static checks (after final edit):** `npm run lint` (`eslint . --max-warnings=0`), `npm run typecheck` (`next typegen && tsc --noEmit`), and `npm run build` (`next build`) all exited `0`.
- **Production browser QA (`http://localhost:3109` via `next start` on Intel Core i5-11260H + NVIDIA GeForce RTX 3050 Laptop GPU D3D11, Chrome ANGLE):**
  - All 7 teas active in `data-render-mode="webgl-3d"` with `0` console errors, `0` runtime/page errors, `0` failed network assets (`>=400`), and `overflowX: false` across `1920x1080`, `1440x900`, `1366x768`, `390x844`, and `360x780`.
  - Verified wraparound (`Special <-> Classic`), keyboard arrows, rapid 3-click cancellation (`classic -> ginger`), pause persistence across manual clicks and Coconut return, 6 s auto-advance, mobile touch swipe, Tea-to-Coconut pinned scroll restoration, golden-hour Scenes 10–12 forward & reverse scroll, `prefers-reduced-motion: reduce`, and all 3 WebGL fallback paths (blocked, `webglcontextlost`, getContext init failure) rendering `fallback-2d` in Champagne Gold.
- **Unencumbered production frame pacing (RTX 3050 Laptop GPU):**
  - `1440x900` desktop 3D transition (`184` rAF samples): `avgMs: 7.1`, `p95Ms: 7.1`, `maxMs: 21.0`.
  - `390x844` mobile emulation 3D transition (`181` rAF samples): `avgMs: 7.24`, `p95Ms: 7.1`, `maxMs: 27.8`.
- **Review deliverables in `review/m05/photorealistic-refinement/`:** `before-classic.jpg`, `after-classic.jpg`, `classic-before-after.jpg`, `before-green.jpg`, `after-green.jpg`, `green-before-after.jpg`, `original-photo-vs-3d.jpg`, `all-seven-refined.jpg`, `desktop-classic.jpg`..`desktop-special.jpg`, `glass-material-closeup.jpg`, `ice-closeup.jpg`, `mobile-390-classic.jpg`, `mobile-390-special.jpg`, `golden-hour-1440.jpg`, `golden-hour-390.jpg`, `signature-reveal-fwd-rev.mp4`, `intermediate-rotation-sheet.jpg`, `classic-to-green.mp4`, `green-to-classic.mp4`, `automatic-full-loop.mp4`, `manual-full-loop.mp4`, `mobile-swipe.mp4`, `tea-to-coconut-and-back.mp4`, `fallback-blocked.jpg`, `fallback-lost.jpg`, `fallback-init.jpg`, `reduced-champagne.jpg`, `layout-1920.jpg`, `layout-1440.jpg`, `layout-1366.jpg`, `layout-390.jpg`, `layout-360.jpg`.

## Next action & local preview

- **Local preview URL:** `http://localhost:3000/`
- **Next action:** Owner review of `review/m05/photorealistic-refinement/` comparison sheets/videos and live `http://localhost:3000/` preview on `feature/m05-website-completion` before authorizing merge into `main` and starting M06 (including the Coconut-to-Tea radial compositing optimization and physical device/Safari pass).
