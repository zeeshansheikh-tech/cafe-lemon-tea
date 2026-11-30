# M01 handoff · 30 November 2026

**Opening hero complete and awaiting owner review.** Work is on `feature/m01-premium-hero`, based on `main` at `8fb2dc1`. The checkpoint is titled `Build layered cinematic opening hero`. [Private repository](https://github.com/maheenexe/cafe-lemon-tea)

## Implementation

- `src/app/page.tsx` renders the server component in `src/components/hero/OpeningHero.tsx`. Its CSS module controls layout, independently positioned objects and ambient animation. The existing global palette supplies the campaign colours.
- The headline and navigation are live HTML. Playfair Display headlines and Instrument Serif supporting text are self-hosted with their licences in `public/fonts/`. Home navigates to the hero. Future links have disabled semantics. The scroll cue becomes actionable with the M02 journey.
- `public/hero/` contains the supplied logo cropped for navigation and original generated WebP imagery. Generation prompts requested sunlit transparent glass and citrus cutouts, an isolated chipped travertine slab, and a cream wall with dappled leaf shadows. Mobile receives a smaller stone asset.
- Steam, leaf movement, fruit sway and drifting light use CSS. A keyboard-operable checkbox pauses or resumes motion. The reduced-motion preference removes ambient animation.
- For M02, address the outer `data-layer` elements. Ambient motion runs on inner fruit and branch images, so a scroll timeline can independently move the fruit away from its attachment. The cup, citrus group, stone, light, near leaves and type can all exit while the branch and lemon remain. Fade the light to reveal the underlying warm cream.
- These are fixed-view photographic layers. The cup, saucer and its contents share one image. The foreground citrus and mint share another. The later split, changing liquid and new camera angles require additional assets.

## Verification

- ESLint, strict TypeScript and the Next.js production build passed. The homepage is statically prerendered.
- Inspected production Chrome renders at 1920 × 1080, 1440 × 900, 1366 × 768 and 390 × 844. No horizontal overflow, clipped words, overlapping navigation or failed asset requests were observed. The tagline and scroll cue stayed visible. Owner screenshots are in `review/m01/desktop.png` and `review/m01/mobile.png`.
- Checked pause and resume for all five animated elements and zero running animations under reduced motion at each size. With JavaScript and WebGL disabled, the hero rendered, Home navigated correctly and Space toggled pause.
- Chrome recorded approximately 499 KB of hero imagery on desktop and 311 KB on mobile. Testing used a local desktop browser with viewport emulation. Physical-device performance remains unmeasured.
- Development preview runs at `http://localhost:3000/`. Restart with `npm run dev` when needed. The production verification used port 3101.

## Continuity

M00 created the foundation at `b622791`. M00.1 verified the private GitHub backup at `8fb2dc1`. ESLint 9 remains pinned for the existing Next.js lint plugin’s peer range. No M01 blockers.

**Next action** — review the two screenshots and the feature branch with the owner. Wait for authorization before merging or starting M02.
