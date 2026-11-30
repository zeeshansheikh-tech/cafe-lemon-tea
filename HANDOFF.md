# M02 handoff · 30 November 2026

**Continuous 12-scene scroll-controlled preparation journey complete and awaiting owner review.** Work is on `feature/m02-cinematic-scroll`, branched from `main` (`5a32b92`). Codex’s interrupted work-in-progress was recovered at local commit `e7d35b8` (`Recover Codex M02 work in progress`), then refined, cleaned, verified, and checkpointed locally.

## Implementation

- **Journey & scroll architecture (`src/components/journey/`):**
  - [Journey.tsx](src/components/journey/Journey.tsx) wraps the approved M01 [OpeningHero.tsx](src/components/hero/OpeningHero.tsx) inside a sticky `100svh` viewport over a `calc(100svh + 6500px)` scroll track (`data-enhanced="true"`), serves `preparation.mp4` (`1280×720`) on desktop and `preparation-small.mp4` (`768×432`) at `max-width: 700px`, provides an accessible `#preparation-story` reading fallback under `prefers-reduced-motion: reduce`, and connects cleanly into `#beverage-menu`.
  - [Preparation.tsx](src/components/journey/Preparation.tsx) and [journey.module.css](src/components/journey/journey.module.css) compose the scroll-scrubbed preparation plate, seamless wall/travertine surround, aligned glass pouring teapot (`pouring-pot.webp`), unified black-out curtain + golden studio backlight (`curtain` + `studioGlow`), `signature.webp` black-and-gold reveal, synchronized alternating editorial ingredient captions (`story.ts`), and `"Health is wealth."` signature reveal (ending at Scene 12 with no Scene 13 or replay).
  - [timeline.ts](src/components/journey/timeline.ts) drives all 12 scenes (`0–100`) on a single deterministic GSAP ScrollTrigger timeline (`scrub: true`, `invalidateOnRefresh: true`) with in-flight seek coalescing (`seeked` listener), `document.fonts.ready` refresh, `Scroll to discover` / `Next scene` / `Beverage menu` advance button, `Skip journey ↓` while travelling, and `Back to top ↑` (`data-final="true"`) on Scene 12.
- **M01 continuity preserved ([OpeningHero.tsx](src/components/hero/OpeningHero.tsx), [hero.module.css](src/components/hero/hero.module.css), [page.tsx](src/app/page.tsx)):**
  - Scene 01 layout, palette, typography, ambient CSS motion, and pause/resume controls remain intact. `Menu` anchors to `#beverage-menu`; `Our Story` and `Visit Us` remain disabled until M05.
- **Media & compositing polish (`public/journey/`):**
  - Cleaned Gemini corner watermarks across all 302 video frames (`preparation.mp4`, `preparation-small.mp4`, `H.264`, `24 fps`, `-g 4`, `+faststart`) and `lemon-study.webp`, removed the cup-rim patch sliver and premature slice tip at the end of the tea pour, and aligned the pouring stream continuously with the glass teapot spout.
  - Rebuilt `daylight.webp` and `tabletop.webp` with smooth wall falloff and an extended alpha-composited travertine slab face (`hero/stone.webp`) to remove vertical stretch artifacts on portrait/mobile viewports.

## Verification

- `npm run lint` (`eslint . --max-warnings=0`), `npm run typecheck` (`next typegen && tsc --noEmit`), and `npm run build` (`next build`, static `/` prerender) passed after all edits.
- Inspected production Chrome renders (`next start -p 3103`, headless Chrome) across `1440×900` (all 12 scenes + transitions + reverse scroll `100% → 44% → 0%`) and `390×844` mobile emulation with zero console errors, zero failed network requests, and zero horizontal overflow.
- Verified `Discover` / `Next scene` click scrolling, `prefers-reduced-motion: reduce` fallback (`#preparation-story` visible, `data-enhanced` unset), and a 60-step forward/reverse scroll scrub benchmark on desktop headless Chrome (`avgFrameMs: 7.04`, `maxFrameMs: 12.6`, `blankFrames: 0`).
- **Scope/device notes:** Headless desktop Chrome on Windows was used for verification (with `390×844` viewport emulation); physical mobile hardware performance, Safari/WebKit video seek behavior, and M03–M07 sections remain untested/unimplemented per milestone scope. A `next dev` process on port `3000` from the earlier session was left running untouched.

## Continuity

- `main` sits at M01 (`5a32b92`). Recovery checkpoint on `feature/m02-cinematic-scroll` is `e7d35b8`; final M02 checkpoint follows on `feature/m02-cinematic-scroll`. No blockers for M02 review.

**Next action** — review the live 12-scene preparation journey on `feature/m02-cinematic-scroll` with the owner and await authorization before merging or starting M03/M04.
