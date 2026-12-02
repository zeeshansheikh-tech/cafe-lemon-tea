# Classic Lemon Tea · Historical rendering investigation

**The original product image at `832b79c` is the closest match to the photographic target.** Its rim catches irregular highlights, the submerged lemon has fine pulp and bubbles, and the saucer refracts the amber light. The original showcase displayed `public/beverages/classic.webp` in a picture element. The identical asset remains in the current photographic fallback. Whether the owner previously saw that path on a particular device cannot be established retrospectively. [Original and current fallback](original-and-current-fallback.png)

**Among the rotating versions, the recovered Codex implementation at `dd0297e` is the strongest candidate for glass definition.** Its handle reads clearly and the saucer has distinct reflection bands, although the broad gray band looks metallic in places. The current version has brighter transmitted amber and more convincing mint than the Antigravity version. All three still show a smoother rim and more uniform liquid than the original product image. [Four front views at native pixel scale](classic-front-comparison.png)

| Checkpoint | Observed Classic rendering | Distinguishing evidence |
| --- | --- | --- |
| `832b79c` | 2D product image, zero showcase canvases | The CSS switch blends two photographed views with translation and scaling. This was the normal renderer at that checkpoint. [Switch frame](832b79c-switch.png) |
| `871548f` | Rotating WebGL meshes | The handle orbits the bowl and the lemon turns edge-on. The juice is comparatively flat orange and the glass rim has little definition. |
| `dd0297e` | Rotating WebGL meshes with image-mapped surfaces | Adds the optical shader and photographic light strips, citrus and leaf textures. The saucer and handle have the strongest dark-to-light separation. |
| `9a69cb9` | Rotating WebGL meshes with a modified shader and procedural leaves | The saucer becomes substantially paler, the handle softer and the mint smoother. Real 3D rotation is retained. |
| `27e9640` | Rotating WebGL meshes with restored photographic leaves | Adds brighter heel lighting and stronger edge response, and removes the coincident inner glass pass. |
| `121ebf2` | Same core 3D renderer as `27e9640` | At rest the cup is visually equivalent. Across the 460 × 235 px central cup crop at (536, 330), mean absolute RGB difference was 0.033 on a 0–255 scale. Deliberately blocking WebGL separately reproduced the photographic cup. |

## What changed

- In `teaModels.tsx`, Codex used one pressed-glass material with `solidity: .95` for the Classic handle and saucer. Antigravity changed the handle to `.56` and assigned the saucer its own `.34` material. These are shader mixing weights. The corresponding parts visibly lose contrast in the matched images.
- In `teaOptics.ts`, Antigravity added tint and a warm caustic term and replaced a mirrored liquid-swatch lookup with a continuous directional sweep. In `TeaStageCanvas.tsx`, it also changed model scale, vertical placement and the size, position and opacity of the contact shadow. Multiple changes landed together. The captures establish the visual difference between commits, without isolating the contribution of each setting.
- In `teaTextures.ts`, Antigravity switched mint and tea leaves from the project image maps to procedurally drawn maps. Unified Codex later restored the photographic maps. In the unified revision, `teaModels.tsx` removed a redundant inner pass, while `teaOptics.ts` revised Fresnel weighting and liquid illumination. These effects are visible independently of whether the canvas exists.
- Git records identical blobs for the canvas, both model files, optics and texture code at `27e9640` and `121ebf2`. The entire `public/beverages/` tree is also identical between these two. Changes to `BeverageShowcase.tsx` and `showcase.module.css` affected the cinematic entrance, interface and coconut presentation. The later corrections provide no evidence of a lost Classic shader or replaced beverage image.

## Evidence and provenance

Six detached production checkouts used the same package-lock blob, Next.js webpack production builds, Chrome 158, a 1440 × 900 landscape viewport, DPR 1 and normal motion preference. Each front capture used the native pause control, fully loaded Classic, zero starting yaw where applicable, and the top of the showcase aligned to the viewport. Uncropped viewport captures preserve each historical layout. The four product crops have identical dimensions and no rescaling. The manifest records the crop coordinates, canvas bounds, observed renderer, hardware and measured angles. [Capture manifest](capture-manifest.json)

For the intermediate views, the normal Next beverage control initiated each turn. A browser-side observer read the actual Classic group yaw and copied the WebGL canvas immediately after rendering. The five rotating revisions reached approximately 35–41° and 93–95° while Classic was still visible. The orbiting handle and changing slice silhouette distinguish the vessel geometry from a rotating image plane. The comparison sheet places transparent canvas pixels over cream. [Rotation comparison](classic-rotation-comparison.png)

The local history and reflog also include `089d092`, an intervening photographic showcase before genuine vessel rotation. The stash list was empty. A read-only Git object scan found 24 unreachable trees and 68 unreachable blobs, including previous captures, with no unreachable commit or separately identifiable beverage renderer. Two recoverable Classic JPEGs are included byte-for-byte; their source revision cannot be authenticated from the loose blobs. Historical review captures and temporary Classic artwork corroborate the distinction between the original product image and the reconstructed glass. [Loose desktop capture](loose-classic-desktop.jpg) · [Loose after capture](loose-classic-after.jpg)

## Recovery decision

The original photograph, the Codex light strips, the photographic leaves and the current 3D turn are all available. The narrowest candidate for owner approval is a **Classic-only comparison of the earlier handle and saucer material response** against the current optics, using `dd0297e` as the visual target. The current camera, shared canvas, timing, layout and coconut pre-warm can remain in place. A historical shader replacement would also change the liquid and other drinks and has not been validated. This investigation ends at the comparison.
