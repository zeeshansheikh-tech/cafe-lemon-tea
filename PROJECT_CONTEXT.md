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
9. Café Experience (`#cafe-experience`, using generated conceptual art-direction imagery until finalized venue photography is supplied)
10. Visit Us and Contact (`#visit-us`, clear pending-confirmation states until venue address, hours, phone, email, map and socials are confirmed)
11. Matte Black Footer (`#0C0C0C`)

The hero uses forest-green and golden-yellow brand lettering, a transparent cup of golden tea on natural stone, fresh lemons and mint, an upper-right branch with a hanging lemon, botanical shadows, subtle steam and environmental movement. A single transparent fixed brand header follows the page, applying compact localized parchment pill contrast over bright photography and automatically switching to dark forest-green ivory-ink chrome when scrolling over dark surfaces (`#offers` benefit strip, `#cafe-experience`, `#site-footer`). Its keyboard-accessible popover menu includes section links, journey skipping, focus return on dismissal, ambient motion control and tea autoplay. The preparation viewport has no bottom rail.

## Preparation storyboard

01. **Opening Hero.** Establish the full daylight composition described above.
02. **Clear the Stage.** Move type, finished cup, stone and loose ingredients out smoothly. Leave the hanging lemon and branch against cream.
03. **Lemon Falls.** Detach the lemon and let it fall naturally toward the centre.
04. **Lemon Splits.** Rotate and separate two halves, exposing detailed citrus pulp.
05. **Juice Extraction.** Bring an empty transparent cup up from below. Squeeze one half into it as lemon information appears on the left.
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

Each tea pairs a central real-time rotating Three.js / React Three Fiber 3D glassware and garnish presentation, beverage-specific background palette and sunlit texture, 3D orbital botanical/ingredient cutouts, editorial story copy and a **Know Your Tea** specification panel.

Loop continuously with a 3.5-second dwell and an approximately 800 ms genuine turn. Use circular outer-edge arrows on desktop and arrows beside the vessel on mobile. Support pointer drag, touch swipe and arrow keys. Pause/resume is in the navigation menu. Omit the counter, thumbnail rail and bottom playback UI. Transition through genuine Y-axis 3D product rotation right in place: forward navigation spins clockwise around Y while replacing liquid color, vessel geometry and garnishes cleanly at peak angular velocity, and reverse navigation spins in the opposite Y-axis direction. A soft, restrained atmospheric background and typography transition supports the rotating product rather than competing with it. Pause offscreen, when the tab is hidden, during pointer holds, during ScrollTrigger pinning and under `prefers-reduced-motion`; preserve explicit pause states across manual selection and reverse scroll recovery, and fall back honestly to the responsive 2D photographic cutout assets if WebGL is unavailable or lost.

Connect the tea showcase seamlessly downward into an independent tropical **Fresh Coconut Water** section (`#coconut-experience`, tagline “Fresh from nature.”, specs under **Know your coconut**) through a pinned, scrubbed vertical scroll transformation driven by a pre-warmed GPU sage wash, foreground botanical movement and overlapping exit/entry curves (avoiding `visibility: hidden` raster stalls) starting from whichever of the seven teas is active, suspending carousel auto-advance during the scroll without overwriting user pause state and restoring the exact active tea on reverse scroll. Direct `#coconut-experience` links and reduced motion reveal the Fresh Coconut Water section without trap or dead states.

Follow the showcase with **Complete Digital Menu** (all eight beverages grouped into Lemon Tea Collection and Coconut Water, arriving from Coconut through a restrained leaf sweep and hairline rule expansion with no invented pricing or ordering UI), **Special Yearly Offer** (`#offers`, unfurling via a warm golden studio sheen and ribbon sweep, ₹3,500 yearly pass / “Just ₹10 approx. per day” with crisp lowercase `approx.` inside the lower-right green emblem above the crimson `per day` ribbon, “1 Year Lemon Tea Pass” crest visible on both desktop and mobile, four non-medical value pillars, and `Get Your Lemon Tea Pass` native `<dialog>` demo enquiry modal with explicit ₹3,500 annual pass disclosure), **Franchise Opportunity** (`#franchise`, revealed via botanical doorway foliage over cream daylight editorial layout + generated conceptual `"CAFE Lemon Tea"` storefront + six non-fabricated partnership cards + `Partner With Cafe Lemon Tea` native `<dialog>` demo enquiry modal explicitly labeled as a conceptual preview awaiting confirmed investment/franchise terms), **Our Story & Philosophy** (“Good moments begin with a fresh squeeze.”, connected by multi-plane camera dolly depth), **Café Experience** (explicitly labeled conceptual interior art direction until real photographs are provided, bridged from Our Story with an organic cream-to-forest curved horizon and corner foliage shadow), **Visit Us & Contact** (honest pending-confirmation layout pulling back cleanly into an understated architectural contour grid with zero fabricated details) and the matte black footer (`#0C0C0C`) with a curved leaf-framed closing transition, logo, “Health is wealth.” tagline, full section links including Offers and Franchise, and Back to top link. Display prices, opening hours, contact details and confirmed venue photographs once supplied by the client.

## Engineering and delivery

Use Next.js App Router, TypeScript, Tailwind CSS, Three.js, React Three Fiber, Drei and GSAP with its bundled ScrollTrigger plugin. Choose procedural rendering, shaders, textures, optimized image sequences or baked assets according to measured visual quality and cost. Blender, generated visuals and FFmpeg are available approaches for later milestones. Target stable 60 FPS on capable desktops and adapt to mobile hardware. Performance claims require measurement. Under the active M06 Classic Lemon Tea GLB trial (`feature/m06-expansion-optimization`), Classic renders from optimized `.glb` derivatives (`classic-lemon-tea-v2-optimized.glb` on desktop, `classic-lemon-tea-mobile-v2-optimized.glb` on mobile) while preserving the prior procedural (`ClassicTeaModel`), photographic prototype (`ClassicPhotograph`), and WebGL fallback paths (`classic.webp`) intact for comparison until owner sign-off.

The demo excludes backend, database, ordering, authentication, payment processing and administration. Public offer and franchise showcases remain scoped cleanly with explicit demo/confirmation disclosures until client terms, store details and real photography are finalized.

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
