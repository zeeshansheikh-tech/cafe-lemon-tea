# Cafe Lemon Tea

Build a premium interactive beverage brand demo for client presentation. The approved tagline is “Health is wealth.” The five-hour budget covers the full demo. Development uses VS Code, local Git, Codex and Antigravity. Vercel is the eventual deployment target.

## Art direction and structure

Combine cinematic beverage photography with oversized editorial serif typography. Use natural light, realistic glass, liquid and citrus, controlled negative space and continuous transitions. Open on warm cream, reveal the signature tea in black and gold, then vary the showcase colours by beverage. Use approved references when provided. Create original compositions and use assets with clear usage rights.

Approved palette: Warm Cream `#F5E8D2`, Forest Green `#243D20`, Lemon Yellow `#FFD500`, Matte Black `#0C0C0C`, Golden Amber `#D99120`, Ivory White `#FFF9EF`.

Page order:

1. Opening Hero
2. Continuous 12-Scene Tea Preparation Journey (the opening hero is scene 01)
3. Interactive 3D Beverage Showcase
4. Complete Digital Menu
5. Our Story and Philosophy
6. Café Experience
7. Visit Us and Contact
8. Footer

The hero uses forest-green and golden-yellow brand lettering, a transparent cup of golden tea on natural stone, fresh lemons and mint, an upper-right branch with a hanging lemon, botanical shadows, subtle steam and environmental movement. Navigation has Home, Menu, Our Story and Visit Us. Include a scroll-to-discover cue.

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
11. **Cinematic Transformation.** Carry the same cup and environment from cream daylight into matte black with golden studio lighting.
12. **Signature Reveal.** Present the finished tea in black and gold with “Health is wealth.” Flow directly into the showcase. End the journey here without a thirteenth scene or replay of the opening composition.

Drive all twelve scenes from one authoritative, deterministic scroll timeline. Scrolling down advances and scrolling up reverses. At rest the timeline settles. Slow input allows precise control. Fast input must preserve continuity without blank frames, noticeable freezes, cuts or page jumps. Keep the journey under user control throughout.

Synchronize editorial ingredient text to the moment each ingredient enters. Fade text in and out reversibly, alternating sides as specified. On mobile place text above or below the cup and keep the product visible. Write accurate sensory descriptions. Confirm recipes and quantities with the client and avoid unsupported medical claims.

## Beverage showcase

After the signature reveal, create a separate full-screen presentation for Classic Lemon Tea, Green Lemon Tea, Masala Lemon Tea, Ginger Lemon Tea, Honey Lemon Tea, Ice Lemon Tea, Special Lemon Tea and Fresh Coconut Water.

Each beverage gets a central product visual, coordinated background colour and lighting, floating ingredients, oversized background typography, a name, description and ingredient information. Display prices once confirmed. Provide a **Know Your Tea** information panel.

Loop indefinitely, initially advancing about every six seconds. Provide a progress indicator, pause/play, previous/next arrows, clickable thumbnails, keyboard navigation and mobile swipe. Pause during interaction and outside the viewport. Respect reduced-motion preferences and allow natural vertical scrolling. Transition product, ingredients, lighting, type and background together.

## Engineering and delivery

Use Next.js App Router, TypeScript, Tailwind CSS, Three.js, React Three Fiber, Drei and GSAP with its bundled ScrollTrigger plugin. Choose procedural rendering, shaders, textures, optimized image sequences or baked assets according to measured visual quality and cost. Blender, generated visuals and FFmpeg are available approaches for later milestones. Target stable 60 FPS on capable desktops and adapt to mobile hardware. Performance claims require measurement.

The demo excludes backend, database, ordering, authentication and administration. Allow for future expansion without publishing an unconfirmed franchise offering.

## Milestone budgets

- **M00 · 15 min** — Initialize the app, styling foundation, local Git and shared continuity.
- **M01 · 35 min** — Premium opening hero and visual design.
- **M02 · 85 min** — Continuous scroll-controlled 12-scene preparation.
- **M03 · 25 min** — Ingredient storytelling and cinematic transitions.
- **M04 · 60 min** — Automatic and manual beverage showcase.
- **M05 · 30 min** — Remaining website sections.
- **M06 · 30 min** — Performance and responsive refinements.
- **M07 · 20 min** — Final demo testing and deployment, subject to publication authorization.

These are planning budgets. Prioritize a presentable working experience before final refinement.
