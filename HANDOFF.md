# M05 Revised Website Completion + Genuine 3D Rotation Correction handoff · 01 December 2026

**M05 Genuine 3D Rotational Correction complete for owner review on `feature/m05-website-completion`.** Prior M05 work (`089d092`) was preserved; this follow-up replaces the central 2D cutaway/directional background wipe in the 7-tea showcase with a genuine Three.js / React Three Fiber Y-axis rotational flavour transformation modeled closely after the reference motion (`Screen Recording 2026-11-30 113919(1).mp4` and `reference_rotation_frames.jpg`). `main` remains untouched at `832b79cd30b38e18a37f3f6893712f3437ae1fd6`. [Private repository](https://github.com/maheenexe/cafe-lemon-tea)

## Reference analysis & prototype-first execution

- Inspected `media_1796063218167_3d85061c.mp4` at 30 fps (`fwd` and `rev`): the reference rotates the central 3D beverage vessel in place around its vertical Y-axis (front face sweeping leftward on forward navigation, opposite direction on reverse), swapping flavors at peak mid-turn velocity while floating ingredients arc around in 3D space and the background & giant serif text follow in a secondary supporting role.
- Built and verified the **Classic Lemon Tea <-> Green Lemon Tea** prototype first (`review/m05/rotation-correction/proto-*`): resolved first-switch GLSL compilation hitch via a persistently pre-warmed 3D vessel pool (`gl.compile(scene, camera)` on mount), welded `LatheGeometry` vertical seams (`mergeVertices`), tuned Fresnel crystal glass shaders to avoid washed-out white liquid top reflections, and verified real 3D handle/crescent perspective changes across forward and reverse video grids before extending to the other five teas.

## 3D architecture, glassware & materials

- **Shared WebGL stage (`src/components/showcase/TeaStageCanvas.tsx`):** Single shared `<Canvas>` using Three.js `0.187.0`, `@react-three/fiber` `9.8.2`, `@react-three/drei` `10.7.9`, and GSAP (`1150 ms` timeline: `-dir * 0.96*PI` outgoing -> `0.55s` peak angular-velocity handoff -> `dir * 0.92*PI -> 0` incoming in identical spin direction; subtle `0.08 rad` X-pitch; orbiting 3D botanical detail cutouts from `/beverages/*-detail.webp` preloaded via `getDetailTexture`). `frameloop` switches cleanly to `"demand"` offscreen, when hidden, or during Fresh Coconut Water scroll transformations.
- **Procedural 3D models & PBR materials (`src/components/showcase/teaModels.tsx`, `teaModelsExtra.tsx`, `teaTextures.ts`):**
  - `01 — Classic Lemon Tea`: welded double-walled rounded crystal teacup, `TubeGeometry` C-handle, crystal saucer, flush amber liquid + concave meniscus, submerged 3D lemon wheel (`lemonPulp`/`lemonRind` procedural textures), 5-leaf curved mint rosette, soft animated steam wisps.
  - `02 — Green Lemon Tea`: hammered conical crystal glass bowl (`hammeredBump` normal/bump map), luminous green tea infusion, submerged lemon crescent & steeped leaves, arched 3-leaf green tea shoot over rim.
  - `03 — Masala Lemon Tea`: 14-flute scalloped vintage chai glass tumbler, spiced amber tea, lemon crescent, rolled Ceylon cinnamon quill (`cinnamonBark`) across rim.
  - `04 — Ginger Lemon Tea`: insulated double-wall borosilicate mug (distinct suspended inner glass cavity + air gap + outer glass wall + handle), warm golden tea, lemon crescent & 3 layered ginger coins (`gingerFlesh`/`gingerSkin`).
  - `05 — Honey Lemon Tea`: squat bulbous honey cup with `condensationBump`, golden amber tea, lemon wheel, grooved lathed beechwood honey dipper (`beechWood` + viscous honey drip clearcoat) across rim.
  - `06 — Ice Lemon Tea`: tall Collins highball crystal glass with thick refractive base & condensation bump, caramel iced tea, 4 stacked beveled clear ice cubes (`ExtrudeGeometry`), rim-notched fresh lemon wheel.
  - `07 — Special Lemon Tea`: diamond-faceted champagne coupe (`crystalBump`), brushed metallic gold rim (`TorusGeometry`), baluster crystal stem & flared foot, ruby-cognac reserve tea, helical 3D lemon peel twist (`CatmullRomCurve3` + `TubeGeometry`).
- **WebGL fallback:** Explicit `canCreateWebGL()` + React error boundary + `webglcontextlost` fallback renders the approved photographic WebP assets (`data-render-mode="fallback-2d"`) when WebGL is unavailable rather than misrepresenting 2D images as 3D.
- **Preserved M00–M05 sections:** M01 hero, M02 12-scene preparation journey, M03 captions, independent `Fresh Coconut Water` stage + scrubbed Tea-to-Coconut transformation, `DigitalMenu`, `OurStory`, `CafeExperience` (labeled conceptual interior), `VisitContact` (pending confirmation), and matte-black `SiteFooter` remain intact and compatible.

## Verification & measurements

- **Static checks (after final CSS responsive tweak):** `npm run lint` (`eslint . --max-warnings=0`), `npm run typecheck`, and `npm run build` exited `0`.
- **Browser QA (`http://localhost:3108` production build on Intel Core i5-11260H + NVIDIA GeForce RTX 3050 Laptop GPU D3D11):**
  - Verified all 7 teas render in `data-render-mode="webgl-3d"` (`653x540` desktop canvas), `wraparound` (`Classic <-> Special`), keyboard arrows, rapid multi-click cancellation, explicit pause persistence across manual clicks, 6 s dwell auto-advance (`classic` -> `green`), Tea-to-Coconut preservation (`masala` restored cleanly on reverse), site nav anchors (`#digital-menu`, `#our-story`, `#visit-us`), M02 initial scene state, `prefers-reduced-motion`, zero runtime/console errors, and `overflowX: false` across desktop (`1920x1080`, `1440x900`, `1366x768`) and mobile (`390x844`, plus `@media (max-width: 400px)` + `overflow-x: clip` fix verified at `360x780`).
  - Verified WebGL-blocked fallback context cleanly switches to `data-render-mode="fallback-2d"` with photographic product art rendered (`hasFallbackImg: true`).
  - **Measured frame pacing (Chromium RTX 3050 Laptop GPU):**
    - `1440x900` 3D rotational transition (`82` rAF samples): `p95Ms: 7.5`, `maxMs: 8.3`.
    - `390x844` emulated mobile 3D transition (`82` rAF samples): `p95Ms: 9.0`, `maxMs: 27.3`.
  - **Review evidence in `review/m05/rotation-correction/`:** `proto-classic-to-green.mp4`, `proto-green-to-classic.mp4`, `proto-fwd-video-grid.jpg`, `proto-rev-video-grid.jpg`, `all-seven-3d-teas.jpg`, `01`–`07` individual 3D stills, `intermediate-3d-rotation-sheet.jpg`, `manual-switching-all-seven.mp4` (`23.40s`), `automatic-switching-3d.mp4` (`23.03s`), `tea-to-coconut-compatibility.mp4` (`15.13s`), `mobile-rotational-showcase.mp4` (`6.20s`), desktop/mobile stills, and `fallback-2d-check.jpg`.

## Known limitations & next action

- Mobile checks used Chromium viewport & touch emulation on Windows (`physical iOS/Android hardware` and `Safari/WebKit` remain untested locally).
- **Local development preview URL:** `http://localhost:3000/` (check dev server on port 3000 before opening).
- **Next action:** Owner review of `review/m05/rotation-correction/` recordings and live preview on `feature/m05-website-completion` before authorizing merge to `main` and beginning M06.
