# Cafe Lemon Tea

Build a premium interactive beverage brand demo for client presentation. The approved tagline is “Health is wealth.” The five-hour budget covers the full demo. Development uses VS Code, local Git, Codex and Antigravity. Vercel is the eventual deployment target.

## Art direction and structure

Combine cinematic beverage photography with oversized editorial serif typography. Use natural light, realistic glass, liquid and citrus, controlled negative space and continuous transitions. Open on warm cream, reveal the signature tea in warm golden-hour sunlight and cream/ivory with “Health is wealth.”, then vary the showcase colours by beverage with a light Champagne Gold palette (`#F1E2C4`, `#FFF9EF`, `#D9B36A`, `#243D20`, `#D99120`) for Special Lemon Tea. Use the priorities in the local Cafe_Lemon_Tea_All_Codex_References/00_READ_ME_FIRST.md. The marked arrow correction takes precedence for desktop placement. Keep the owner reference pack out of Git and deployment. Create original compositions and use assets with clear usage rights.

Approved palette: Warm Cream `#F5E8D2`, Champagne Gold `#F1E2C4`, Forest Green `#243D20`, Lemon Yellow `#FFD500`, Matte Black `#0C0C0C`, Golden Amber `#D99120`, Burnished Gold Accent `#D9B36A`, Ivory White `#FFF9EF`.

Page order:

1. Opening Hero (`#home`)
2. Continuous 12-Scene Tea Preparation Journey (the opening hero is scene 01)
3. Interactive 7-Tea Beverage Showcase (`#beverage-menu`)
4. Seamless Scroll-Controlled Tea-to-Coconut Transformation & Dedicated Fresh Coconut Water Experience (`#coconut-experience`)
5. Complete Digital Menu (`#digital-menu`)
6. Special Yearly Offer — ₹3,500 Annual Lemon Tea Pass / Just ₹10 approx. per day (`#offers`)
7. Franchise Opportunity — Option 06 Storefront & Partnership Showcase (`#franchise`)
8. Our Story and Philosophy (`#our-story`)
9. Café Experience (`#cafe-experience`, warm ivory/travertine daylight editorial palette with forest-green accents and sunlit interior imagery until confirmed venue photographs are supplied)
10. Visit Us and Contact (`#visit-us`, warm cream layout with four sample outlet cards explicitly badged `Sample locations` and a franchise inquiry strip until venue addresses, hours, phone, email and map details are confirmed)
11. Deep Forest-Green Curved Footer (`#site-footer`, `#243D20` with golden wave filigree, bottom-left citrus frame, navigation/franchise links, newsletter preview and Back to top)

The hero uses forest-green and golden-yellow brand lettering, a transparent cup of golden tea on natural stone, fresh lemons and mint, an upper-right branch with a hanging lemon, botanical shadows, subtle steam and environmental movement. A single transparent fixed brand header follows the page, applying compact localized parchment pill contrast over bright photography and automatically switching to dark forest-green ivory-ink chrome when scrolling over dark surfaces (`#offers` benefit strip, `#site-footer`). Its keyboard-accessible popover menu includes section links, journey skipping, focus return on dismissal, ambient motion control and tea autoplay. The preparation viewport has no bottom rail.

## Preparation storyboard

01. **Opening Hero.** Establish the full daylight composition described above.
02. **Clear the Stage.** Move type, finished cup, stone and loose ingredients out smoothly. Leave the hanging lemon and branch against cream.
03. **Lemon Falls.** Hang the whole lemon extracted from the first preparation exposure on the branch. Return it to its filmed position, scale and orientation as it falls.
04. **Lemon Splits.** Continue into the original M02 footage for the cut, pulp and separation.
05. **Juice Extraction.** Retain the original filmed squeeze, stream and droplets as the glass rises and lemon information appears on the left.
06. **Golden Tea Pour.** Pour freshly brewed golden tea, raise the liquid level and reveal tea information on the right.
07. **Perfect Blend.** Show the juice and tea mixing through realistic liquid movement.
08. **Lemon Slices.** Drop slices into the cup, with subtle splashes, ripples and information on the left.
09. **Fresh Mint.** Rotate mint leaves as they descend into the cup. Show information on the right.
10. **Finishing Touch.** Settle the liquid, raise steam and smoothly pull the camera back.
11. **Cinematic Transformation.** Carry the same cup seamlessly from preparation daylight into a warm cream & golden-hour sunlight studio setting, shifting the surround smoothly into ivory (`#FFF9EF`), forest green (`#243D20`) and gold (`#D9B36A`).
12. **Signature Reveal.** Present the finished tea bathed in warm golden-hour sunlight on travertine stone with crisp forest-green & amber-gold “Health is wealth.” typography. Flow directly into the showcase via an in-place central-cup morph across the seam that centers the finished teacup onto the Classic Lemon Tea 3D vessel while transforming golden-hour studio lighting into Classic’s palette. End the journey cleanly without a thirteenth scene or replay of the opening composition.

Allow 4700 px of native scroll travel. Drive all twelve scenes from one authoritative, deterministic scroll timeline. Scrolling down advances and scrolling up reverses. At rest the timeline settles. Slow input allows precise control. Fast input must preserve continuity without blank frames, noticeable freezes, cuts or page jumps. Keep the journey under user control throughout.

Synchronize editorial ingredient text to the moment each ingredient enters. Fade text in and out reversibly, alternating sides as specified. On mobile place text above or below the cup and keep the product visible. Write accurate sensory descriptions. Confirm recipes and quantities with the client and avoid unsupported medical claims.

## Beverage showcase and Fresh Coconut Water

After the signature reveal, present the **seven lemon tea varieties** in a dedicated responsive carousel: Classic Lemon Tea, Green Lemon Tea, Masala Lemon Tea, Ginger Lemon Tea, Honey Lemon Tea, Ice Lemon Tea and Special Lemon Tea. Exclude Fresh Coconut Water from the tea carousel.

Each tea pairs a central photorealistic rotating transparent WebP sprite-atlas presentation (`PhotorealBeverageStage.tsx`, derived from owner-supplied animations under `public/beverages/animations/sheets/*.webp`), beverage-specific background palette and sunlit texture, curated botanical/ingredient cutouts, editorial story copy and a **Know Your Tea** specification panel. Legacy Three.js / R3F procedural, Classic GLB (`classic-lemon-tea-v2-optimized.glb` / `classic-lemon-tea-mobile-v2-optimized.glb`), and photographic prototype renderers remain recoverable behind `?showcase=legacy` and `?classicRenderer=glb|procedural|photo`.

Run each photorealistic beverage through its ~5 s continuous rotation (`~4960–4980 ms` per cycle) with synchronized `240 ms` crossfade and typography transitions (`SHOWCASE_SWITCH_MS`). Use circular outer-edge arrows on desktop and arrows beside the vessel on mobile. Support pointer drag, touch swipe and arrow keys. Pause/resume is in the navigation menu. Omit the counter, thumbnail rail and bottom playback UI. On manual advance, accelerate completion smoothly along the current rotation without snapping or resetting before starting the selected beverage. Pause offscreen, when the tab is hidden, during pointer holds, during ScrollTrigger pinning and under `prefers-reduced-motion`; preserve explicit pause states across manual selection and reverse scroll recovery, and fall back to static photographic frames when needed.

Connect the tea showcase seamlessly downward into an independent tropical **Fresh Coconut Water** section (`#coconut-experience`, tagline “Fresh from nature.”, specs under **Know your coconut**) through a pinned, scrubbed vertical scroll transformation driven by a pre-warmed GPU sage wash, foreground botanical movement and overlapping exit/entry curves (avoiding `visibility: hidden` raster stalls) starting from whichever of the seven teas is active, suspending carousel auto-advance during the scroll without overwriting user pause state and restoring the exact active tea on reverse scroll. Direct `#coconut-experience` links and reduced motion reveal the Fresh Coconut Water section without trap or dead states.

Follow the showcase with **Complete Digital Menu** (all eight beverages grouped into Lemon Tea Collection and Coconut Water, arriving from Coconut through a restrained leaf sweep and hairline rule expansion with no invented pricing or ordering UI), **Special Yearly Offer** (`#offers`, with short static background fades, a green-and-gold price emblem and a full tabletop photograph beside the promotion on desktop and above the plan details on mobile, ₹3,500 yearly pass / “Just ₹10 approx. per day” with crisp lowercase `approx.` inside the lower-right green emblem above the crimson `per day` ribbon, “1 Year Lemon Tea Pass” crest visible on both desktop and mobile, a floating ivory panel with four benefits, and `Get Your Lemon Tea Pass` native `<dialog>` demo enquiry modal with explicit ₹3,500 annual pass disclosure), **Franchise Opportunity** (`#franchise`, revealed via botanical doorway foliage over cream daylight editorial layout + generated conceptual `"CAFE Lemon Tea"` storefront + six non-fabricated partnership cards + `Partner With Cafe Lemon Tea` native `<dialog>` demo enquiry modal explicitly labeled as a conceptual preview awaiting confirmed investment/franchise terms), **Our Story & Philosophy** (“Good moments begin with a fresh squeeze.”, connected by multi-plane camera dolly depth), **Café Experience** (`#cafe-experience`, approved warm ivory/travertine theme with forest-green accents and sunlit interior artwork until real photographs are supplied), **Visit Us & Contact** (`#visit-us`, warm cream layout showing four sample MP locations clearly badged `Sample locations` plus a franchise promo strip until client outlet addresses and hours are finalized) and the curved deep forest-green footer (`#site-footer`, `#243D20` with golden wave filigree, bottom-left citrus composition, brand identity with “Health is wealth.” tagline, quick/franchise links, newsletter signup preview, social channels and Back to top link). Customer-facing copy is cleaned for presentation while awaiting confirmed commercial prices and venue assets.

## Engineering and delivery

Use Next.js App Router, TypeScript, Tailwind CSS, Three.js, React Three Fiber, Drei and GSAP with its bundled ScrollTrigger plugin. Choose procedural rendering, shaders, textures, optimized image sequences or baked assets according to measured visual quality and cost. Blender, generated visuals and FFmpeg are available approaches for later milestones. Target stable 60 FPS on capable desktops and adapt to mobile hardware. Performance claims require measurement. On `feature/m06-expansion-optimization`, the default showcase renders all seven teas via `PhotorealBeverageStage.tsx` while keeping legacy procedural (`TeaStageCanvas.tsx`), Classic GLB (`ClassicGlbModel.tsx` using `*-optimized.glb` alongside preserved unmodified GLBs), Codex `ClassicPhotograph.tsx`, and preserved `classic`/`green` source files intact until owner sign-off. M06 remains **in progress (not production-ready)**: mobile optimization, performance optimization (dev-mode Lighthouse baseline: Desktop `31/100`, Mobile `46/100`), final technical QA, and M07 deployment remain pending.

The demo excludes backend, database, ordering, authentication, payment processing and administration. Public offer, sample outlet, and franchise showcases remain scoped cleanly with explicit demo/sample disclosures until client terms, store details and real photography are finalized.

## Milestone budgets

- **M00 · 15 min** — Initialize the app, styling foundation, local Git and shared continuity.
- **M01 · 35 min** — Premium opening hero and visual design.
- **M02 · 85 min** — Continuous scroll-controlled 12-scene preparation.
- **M03 · 25 min** — Ingredient storytelling and cinematic transitions.
- **M04 · 60 min** — Automatic and manual beverage showcase.
- **M05 · 30 min** — Remaining website sections.
- **M06 · 30 min** — Performance and responsive refinements.
- **M07 · 20 min** — Final demo testing and deployment, subject to publication authorization.

The unified M05/M06 refinement brief extends the earlier demo deadline and prioritizes quality and stability. M07 and publication require separate owner approval.
