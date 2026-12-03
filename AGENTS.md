# Working on Cafe Lemon Tea

These instructions apply equally to OpenAI Codex (primary) and Google Antigravity (secondary) in this shared VS Code workspace.

## Session protocol

1. Read this file, PROJECT_CONTEXT.md and HANDOFF.md. Inspect the actual source, `git status --short --branch`, the latest commit and any pending diffs before editing.
2. Confirm which milestone the owner has authorized. Resume at the verified handoff point and preserve completed work. Consult HANDOFF.md for the current checkpoint and incoming agent’s next action. Feature merges and subsequent milestones require owner approval.
3. Only one agent may edit a given file at a time. Coordinate ownership before switching agents. Preserve another agent’s uncommitted changes and obtain authorization before overwriting them.
4. Before leaving, update HANDOFF.md with completed work, checks actually run, blockers, Git state and one exact next action. Update PROJECT_CONTEXT.md when the owner changes an approved decision. Keep project continuity in these three files.

## Craft and scope

- Apply senior art direction, UI/UX, full-stack architecture, frontend, WebGL, 3D material, GSAP motion, accessibility, performance and QA judgment. Aim for a bespoke, commercially presentable client demo.
- Follow the editorial hierarchy, palette, photoreal lighting and scene continuity in PROJECT_CONTEXT.md. Give every element a purpose. Avoid template layouts, excessive cards or pills, glassmorphism, gratuitous gradients, icons, generic copy and unrelated motion.
- Keep source modular, typed and lean. Add components and dependencies when a concrete feature needs them. Keep the static shell light and load interactive rendering where used. Use original or appropriately licensed assets.
- Work within the five-hour total budget. Preserve the hero, preparation sequence and showcase first. Simplify secondary features if necessary. Ordering, accounts, admin and backend work are outside demo scope.
- Confirm client-specific recipes, prices and public claims. Keep franchise expansion possible internally. Public franchise promotion requires a confirmed offering.
- Git checkpoints are local. Creating a remote, pushing, deploying or modifying external accounts requires separate owner authorization.

## Verification

Use `npm ci` on a fresh checkout, `npm run dev` for local preview, then run `npm run lint`, `npm run typecheck` and `npm run build`. Inspect the rendered result at desktop and narrow widths when possible. For motion milestones, test forward, reverse, stopped and fast scrolling, keyboard, touch, reduced motion and off-screen pausing as applicable, and verify sticky header contrast/clearance, direct-anchor hash resolution after async timeline mount, and both fresh cold-page and warm repeat GPU transition benchmarks across section boundaries. Keep `Cafe_Lemon_Tea_All_Codex_References/` excluded from Git and deployment. Measure frame timing on named hardware before making performance claims. Record skipped checks explicitly.

## Classic GLB trial continuity

- Preserve `public/models/beverages/classic/classic-lemon-tea-v2.glb` and `classic-lemon-tea-mobile-v2.glb` unmodified alongside stripped derivatives (`*-optimized.glb`) used cleanly by `ClassicGlbModel.tsx`.
- Keep `ClassicTeaModel` (`teaModels.tsx`) and Codex's `ClassicPhotograph.tsx` / `photographicHandoff.ts` intact (`?classicRenderer=glb|procedural|photo`) until owner sign-off; do not convert the remaining six beverages or merge/deploy without separate authorization.

## M06 checkpoint status & open items

- Active showcase renders all seven teas via refined photorealistic rotating WebP sprite atlases (`PhotorealBeverageStage.tsx`, `public/beverages/animations/sheets/*.webp`) while keeping `?showcase=legacy`, `?classicRenderer=glb|procedural|photo`, and preserved `classic`/`green` source files intact.
- Approved light `#cafe-experience`, redesigned cream `#visit-us` + curved forest-green `#site-footer`, and customer-ready copy cleanup are included alongside Codex's hero, filmed preparation, and yearly offer updates.
- **M06 is NOT complete or production-ready:** mobile optimization, performance optimization (dev-mode Lighthouse baseline: Desktop `31/100`, Mobile `46/100`), final technical QA, and M07 deployment remain pending and require separate owner authorization.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
