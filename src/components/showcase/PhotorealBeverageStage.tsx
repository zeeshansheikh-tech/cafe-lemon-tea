"use client";

import Image from "next/image";
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import styles from "./showcase.module.css";

export type PhotorealBeverageId =
  | "classic"
  | "green"
  | "masala"
  | "ginger"
  | "honey"
  | "ice"
  | "special";

export type PhotorealStageHandle = {
  /**
   * Smoothly accelerates the current beverage rotation to completion (~320-640 ms)
   * while preloading the target beverage so switching emits zero blank frames.
   */
  requestAcceleratedSwitch: (
    targetId: PhotorealBeverageId,
    onComplete: () => void
  ) => boolean;
  /** Returns true while an accelerated wrap transition is active. */
  isAccelerating: () => boolean;
};

type Props = {
  activeId: PhotorealBeverageId;
  nextId: PhotorealBeverageId;
  prevId: PhotorealBeverageId;
  running: boolean;
  reduced: boolean;
  onAutoCycleComplete: () => void;
};

type BeverageAtlasSpec = {
  url: string;
  cols: number;
  frameWidth: number;
  frameHeight: number;
  frameCount: number;
  durationMs: number;
  opticalCenterX: number;
  baselineRatio: number;
  shadowFactor: number;
  /** Viewport-fit bounds per glass silhouette for balanced visual prominence */
  desktopWidthRatio: number;
  desktopHeightRatio: number;
  mobileWidthRatio: number;
  mobileHeightRatio: number;
};

type LoadedAtlas = {
  spec: BeverageAtlasSpec;
  bitmap: ImageBitmap | HTMLImageElement;
};

type AccelState = {
  targetId: PhotorealBeverageId;
  startProgress: number;
  elapsedMs: number;
  durationMs: number;
  onComplete: () => void;
};

type CrossfadeState = {
  outgoingId: PhotorealBeverageId;
  elapsedMs: number;
  durationMs: number;
};

/**
 * Exact sheet descriptors derived from owner-supplied public/beverages/animations/*.webp.
 * Updated with regenerated glass-transparent sheets (classic, green, ginger) and
 * the newly supplied rotation-corrected Special animation (?v=2 busting prior caches).
 */
const ATLAS_SPECS: Record<PhotorealBeverageId, BeverageAtlasSpec> = {
  classic: {
    url: "/beverages/animations/sheets/classic.webp?v=2",
    cols: 8,
    frameWidth: 493,
    frameHeight: 336,
    frameCount: 60,
    durationMs: 4980,
    opticalCenterX: 0.5,
    baselineRatio: 0.97,
    shadowFactor: 0.4,
    desktopWidthRatio: 0.96,
    desktopHeightRatio: 0.74,
    mobileWidthRatio: 0.82,
    mobileHeightRatio: 0.86,
  },
  green: {
    url: "/beverages/animations/sheets/green.webp?v=2",
    cols: 8,
    frameWidth: 497,
    frameHeight: 332,
    frameCount: 60,
    durationMs: 4980,
    opticalCenterX: 0.5,
    baselineRatio: 0.975,
    shadowFactor: 0.4,
    desktopWidthRatio: 0.96,
    desktopHeightRatio: 0.74,
    mobileWidthRatio: 0.82,
    mobileHeightRatio: 0.86,
  },
  masala: {
    url: "/beverages/animations/sheets/masala.webp",
    cols: 10,
    frameWidth: 386,
    frameHeight: 378,
    frameCount: 80,
    durationMs: 4960,
    opticalCenterX: 0.51,
    baselineRatio: 0.975,
    shadowFactor: 0.3,
    desktopWidthRatio: 0.88,
    desktopHeightRatio: 0.8,
    mobileWidthRatio: 0.78,
    mobileHeightRatio: 0.88,
  },
  ginger: {
    url: "/beverages/animations/sheets/ginger.webp?v=2",
    cols: 8,
    frameWidth: 485,
    frameHeight: 352,
    frameCount: 60,
    durationMs: 4980,
    opticalCenterX: 0.5,
    baselineRatio: 0.97,
    shadowFactor: 0.4,
    desktopWidthRatio: 0.95,
    desktopHeightRatio: 0.75,
    mobileWidthRatio: 0.81,
    mobileHeightRatio: 0.86,
  },
  honey: {
    url: "/beverages/animations/sheets/honey.webp",
    cols: 8,
    frameWidth: 471,
    frameHeight: 312,
    frameCount: 60,
    durationMs: 4980,
    opticalCenterX: 0.5,
    baselineRatio: 0.97,
    shadowFactor: 0.35,
    desktopWidthRatio: 0.96,
    desktopHeightRatio: 0.75,
    mobileWidthRatio: 0.82,
    mobileHeightRatio: 0.86,
  },
  ice: {
    url: "/beverages/animations/sheets/ice.webp",
    cols: 11,
    frameWidth: 331,
    frameHeight: 498,
    frameCount: 60,
    durationMs: 4980,
    opticalCenterX: 0.51,
    baselineRatio: 0.985,
    shadowFactor: 0.26,
    desktopWidthRatio: 0.84,
    desktopHeightRatio: 0.88,
    mobileWidthRatio: 0.74,
    mobileHeightRatio: 0.92,
  },
  special: {
    url: "/beverages/animations/sheets/special.webp?v=2",
    cols: 10,
    frameWidth: 381,
    frameHeight: 446,
    frameCount: 60,
    durationMs: 4980,
    opticalCenterX: 0.5,
    baselineRatio: 0.97,
    shadowFactor: 0.31,
    desktopWidthRatio: 0.89,
    desktopHeightRatio: 0.86,
    mobileWidthRatio: 0.78,
    mobileHeightRatio: 0.9,
  },
};

/**
 * Synchronized 1:1 with BeverageShowcase GSAP transition duration (240 ms).
 * Outgoing exits during 0..85 ms while background begins shifting;
 * incoming product, background, typography, and accents enter together cleanly over 75..240 ms.
 */
export const SHOWCASE_SWITCH_MS = 240;

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

function hermiteAccel(u: number, m0: number, m1: number): number {
  const t = clamp(u, 0, 1);
  const t2 = t * t;
  const t3 = t2 * t;
  return (t3 - 2 * t2 + t) * m0 + (-2 * t3 + 3 * t2) + (t3 - t2) * m1;
}

function computeAccelDuration(progress: number): number {
  const remaining = Math.max(0, 1 - progress);
  if (remaining <= 0.035) return 140;
  return clamp(remaining * 820, 320, 640);
}

async function decodeAtlasImage(url: string): Promise<ImageBitmap | HTMLImageElement> {
  const img = new window.Image();
  img.decoding = "async";
  img.src = url;
  await img.decode();
  if (typeof createImageBitmap === "function") {
    try {
      return await createImageBitmap(img);
    } catch {
      return img;
    }
  }
  return img;
}

function releaseBitmap(bmp: ImageBitmap | HTMLImageElement | undefined) {
  if (bmp && typeof ImageBitmap !== "undefined" && bmp instanceof ImageBitmap) {
    bmp.close?.();
  }
}

function getPlacement(
  spec: BeverageAtlasSpec,
  viewW: number,
  viewH: number
): { dx: number; dy: number; dw: number; dh: number; shadowY: number; shadowRx: number } {
  const aspect = spec.frameWidth / spec.frameHeight;
  const isCompactWidth = viewW <= 460;

  const maxDw = viewW * (isCompactWidth ? spec.mobileWidthRatio : spec.desktopWidthRatio);
  const maxDh = viewH * (isCompactWidth ? spec.mobileHeightRatio : spec.desktopHeightRatio);

  // Maximize undistorted size inside each product's safe silhouette envelope
  let dw = maxDw;
  let dh = dw / aspect;
  if (dh > maxDh) {
    dh = maxDh;
    dw = dh * aspect;
  }

  const dx = viewW * 0.5 - dw * spec.opticalCenterX;
  const minMarginTop = isCompactWidth ? 4 : 8;
  const minMarginBot = isCompactWidth ? 10 : 16;
  const dy = clamp(viewH * 0.5 - dh * 0.49, minMarginTop, Math.max(minMarginTop, viewH - dh - minMarginBot));
  const shadowY = dy + dh * spec.baselineRatio - dh * 0.022;
  const shadowRx = dw * spec.shadowFactor;

  return { dx, dy, dw, dh, shadowY, shadowRx };
}

function drawAtlasFrame(
  ctx: CanvasRenderingContext2D,
  loaded: LoadedAtlas,
  frameIdx: number,
  viewW: number,
  viewH: number,
  alpha: number
) {
  if (alpha <= 0.005) return;
  const { spec, bitmap } = loaded;
  const clampedIdx = clamp(Math.floor(frameIdx), 0, spec.frameCount - 1);
  const sx = (clampedIdx % spec.cols) * spec.frameWidth;
  const sy = Math.floor(clampedIdx / spec.cols) * spec.frameHeight;

  const { dx, dy, dw, dh, shadowY, shadowRx } = getPlacement(spec, viewW, viewH);
  const cx = viewW * 0.5;
  const shadowRy = Math.max(5, dh * 0.04);

  ctx.save();
  ctx.globalAlpha = alpha;

  // Restrained tabletop ground shadow ellipse proportioned cleanly to each base
  ctx.save();
  ctx.translate(cx, shadowY);
  ctx.scale(1, shadowRy / shadowRx);
  const grad = ctx.createRadialGradient(0, 0, shadowRx * 0.16, 0, 0, shadowRx);
  grad.addColorStop(0, "rgba(42, 26, 12, 0.2)");
  grad.addColorStop(0.55, "rgba(42, 26, 12, 0.09)");
  grad.addColorStop(1, "rgba(42, 26, 12, 0)");
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, shadowRx, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.drawImage(
    bitmap,
    sx,
    sy,
    spec.frameWidth,
    spec.frameHeight,
    dx,
    dy,
    dw,
    dh
  );
  ctx.restore();
}

export const PhotorealBeverageStage = forwardRef<PhotorealStageHandle, Props>(
  function PhotorealBeverageStage(
    { activeId, nextId, prevId, running, reduced, onAutoCycleComplete },
    ref
  ) {
    const containerRef = useRef<HTMLDivElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [activeReady, setActiveReady] = useState(false);
    const [loadFailed, setLoadFailed] = useState(false);

    const activeIdRef = useRef<PhotorealBeverageId>(activeId);
    const nextIdRef = useRef<PhotorealBeverageId>(nextId);
    const prevIdRef = useRef<PhotorealBeverageId>(prevId);
    const runningRef = useRef(running);
    const reducedRef = useRef(reduced);
    const onAutoCycleCompleteRef = useRef(onAutoCycleComplete);

    const progressRef = useRef(0);
    const waitingNextSwitchRef = useRef(false);
    const accelRef = useRef<AccelState | null>(null);
    const crossfadeRef = useRef<CrossfadeState | null>(null);
    const atlasCacheRef = useRef<Map<PhotorealBeverageId, LoadedAtlas>>(new Map());
    const pendingRef = useRef<Map<PhotorealBeverageId, Promise<LoadedAtlas | null>>>(new Map());
    const disposedRef = useRef(false);
    const dirtyDrawRef = useRef(true);
    const drawCurrentRef = useRef<(() => void) | null>(null);
    const scheduleLoopRef = useRef<(() => void) | null>(null);

    onAutoCycleCompleteRef.current = onAutoCycleComplete;
    runningRef.current = running;
    reducedRef.current = reduced;
    nextIdRef.current = nextId;
    prevIdRef.current = prevId;

    const ensureLoaded = (id: PhotorealBeverageId): Promise<LoadedAtlas | null> => {
      const existing = atlasCacheRef.current.get(id);
      if (existing) return Promise.resolve(existing);

      const inflight = pendingRef.current.get(id);
      if (inflight) return inflight;

      const spec = ATLAS_SPECS[id];
      const promise = decodeAtlasImage(spec.url)
        .then((bitmap) => {
          pendingRef.current.delete(id);
          if (disposedRef.current) {
            releaseBitmap(bitmap);
            return null;
          }
          const loaded: LoadedAtlas = { spec, bitmap };
          atlasCacheRef.current.set(id, loaded);
          return loaded;
        })
        .catch(() => {
          pendingRef.current.delete(id);
          return null;
        });

      pendingRef.current.set(id, promise);
      return promise;
    };

    const pruneCacheOutsideWindow = (keepIds: Set<PhotorealBeverageId>) => {
      for (const [id, entry] of atlasCacheRef.current.entries()) {
        if (!keepIds.has(id)) {
          releaseBitmap(entry.bitmap);
          atlasCacheRef.current.delete(id);
        }
      }
    };

    useEffect(() => {
      disposedRef.current = false;
      const cache = atlasCacheRef.current;
      const pending = pendingRef.current;
      return () => {
        disposedRef.current = true;
        for (const entry of cache.values()) {
          releaseBitmap(entry.bitmap);
        }
        cache.clear();
        pending.clear();
      };
    }, []);

    useEffect(() => {
      let cancelled = false;
      const previousId = activeIdRef.current;
      const switched = activeId !== previousId;

      if (switched) {
        activeIdRef.current = activeId;
        progressRef.current = 0;
        waitingNextSwitchRef.current = false;
        crossfadeRef.current = reducedRef.current
          ? null
          : {
              outgoingId: previousId,
              elapsedMs: 0,
              durationMs: SHOWCASE_SWITCH_MS,
            };
        dirtyDrawRef.current = true;
        scheduleLoopRef.current?.();
      }

      const cachedActive = atlasCacheRef.current.has(activeId);
      setActiveReady(cachedActive);

      void ensureLoaded(activeId).then((loaded) => {
        if (cancelled) return;
        if (!loaded) {
          setLoadFailed(true);
          return;
        }
        setLoadFailed(false);
        setActiveReady(true);
        dirtyDrawRef.current = true;
        scheduleLoopRef.current?.();

        void ensureLoaded(nextId);
        void ensureLoaded(prevId);

        const keep = new Set<PhotorealBeverageId>([activeId, nextId, prevId]);
        if (crossfadeRef.current) keep.add(crossfadeRef.current.outgoingId);
        pruneCacheOutsideWindow(keep);
      });

      return () => {
        cancelled = true;
      };
    }, [activeId, nextId, prevId]);

    useImperativeHandle(
      ref,
      () => ({
        isAccelerating: () => accelRef.current !== null || waitingNextSwitchRef.current,
        requestAcceleratedSwitch: (targetId: PhotorealBeverageId, onComplete: () => void) => {
          if (accelRef.current || waitingNextSwitchRef.current) return false;
          if (!atlasCacheRef.current.has(activeIdRef.current) || reducedRef.current) {
            return false;
          }

          void ensureLoaded(targetId);

          const startProgress = clamp(progressRef.current, 0, 0.995);
          accelRef.current = {
            targetId,
            startProgress,
            elapsedMs: 0,
            durationMs: computeAccelDuration(startProgress),
            onComplete,
          };
          dirtyDrawRef.current = true;
          scheduleLoopRef.current?.();
          return true;
        },
      }),
      []
    );

    useEffect(() => {
      const container = containerRef.current;
      const canvas = canvasRef.current;
      if (!container || !canvas) return;

      const syncSize = () => {
        const rect = container.getBoundingClientRect();
        const dpr = clamp(window.devicePixelRatio || 1, 1, 2);
        const w = Math.max(1, Math.round(rect.width * dpr));
        const h = Math.max(1, Math.round(rect.height * dpr));
        if (canvas.width !== w || canvas.height !== h) {
          canvas.width = w;
          canvas.height = h;
          dirtyDrawRef.current = true;
          drawCurrentRef.current?.();
        }
      };

      syncSize();
      const observer = new ResizeObserver(syncSize);
      observer.observe(container);
      return () => observer.disconnect();
    }, []);

    useEffect(() => {
      let raf = 0;
      let lastNow = performance.now();

      const drawCurrent = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        const id = activeIdRef.current;
        const loaded = atlasCacheRef.current.get(id);
        if (!loaded) return;

        const dpr = clamp(window.devicePixelRatio || 1, 1, 2);
        const viewW = canvas.width / dpr;
        const viewH = canvas.height / dpr;

        ctx.save();
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, viewW, viewH);
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";

        const xfade = crossfadeRef.current;
        const outLoaded = xfade ? atlasCacheRef.current.get(xfade.outgoingId) : undefined;

        if (xfade && outLoaded) {
          // Lock-step with DOM transition: outgoing exits first (0..85ms); incoming product
          // stays invisible while old text/bg exits, then enters cleanly with new text/bg (75..240ms).
          const t = clamp(xfade.elapsedMs / xfade.durationMs, 0, 1);
          const outAlpha = t < 0.36 ? Math.max(0, 1 - t / 0.36) : 0;
          const inAlpha = t >= 0.32 ? clamp((t - 0.32) / 0.68, 0, 1) : 0;

          if (outAlpha > 0.01) {
            drawAtlasFrame(
              ctx,
              outLoaded,
              outLoaded.spec.frameCount - 1,
              viewW,
              viewH,
              outAlpha
            );
          }
          if (inAlpha > 0.01) {
            const idx = Math.floor(progressRef.current * loaded.spec.frameCount) % loaded.spec.frameCount;
            drawAtlasFrame(ctx, loaded, idx, viewW, viewH, inAlpha);
          }
        } else {
          const idx = reducedRef.current
            ? 0
            : clamp(Math.floor(progressRef.current * loaded.spec.frameCount), 0, loaded.spec.frameCount - 1);
          drawAtlasFrame(ctx, loaded, idx, viewW, viewH, 1);
        }

        ctx.restore();
      };

      drawCurrentRef.current = drawCurrent;

      const commitTargetAfterLoad = (targetId: PhotorealBeverageId, cb: () => void) => {
        if (atlasCacheRef.current.has(targetId)) {
          waitingNextSwitchRef.current = false;
          progressRef.current = 0;
          cb();
          return;
        }
        waitingNextSwitchRef.current = true;
        progressRef.current = 0.999;
        dirtyDrawRef.current = true;
        void ensureLoaded(targetId).then(() => {
          if (disposedRef.current || activeIdRef.current === targetId) {
            waitingNextSwitchRef.current = false;
            return;
          }
          waitingNextSwitchRef.current = false;
          progressRef.current = 0;
          cb();
        });
      };

      const stepFrame = (now: number) => {
        raf = 0;
        const dt = Math.min(64, Math.max(0, now - lastNow));
        lastNow = now;

        const id = activeIdRef.current;
        const loaded = atlasCacheRef.current.get(id);
        const accel = accelRef.current;
        const xfade = crossfadeRef.current;

        if (loaded) {
          if (xfade) {
            xfade.elapsedMs += dt;
            if (xfade.elapsedMs >= xfade.durationMs) {
              crossfadeRef.current = null;
              const keep = new Set<PhotorealBeverageId>([
                activeIdRef.current,
                nextIdRef.current,
                prevIdRef.current,
              ]);
              pruneCacheOutsideWindow(keep);
            }
            dirtyDrawRef.current = true;
          }

          if (accel) {
            accel.elapsedMs += dt;
            const u = clamp(accel.elapsedMs / accel.durationMs, 0, 1);
            const m0 = clamp(accel.durationMs / loaded.spec.durationMs, 0.08, 0.9);
            const curve = hermiteAccel(u, m0, 0.25);
            progressRef.current = accel.startProgress + (1 - accel.startProgress) * curve;
            dirtyDrawRef.current = true;

            if (u >= 1) {
              const { targetId, onComplete } = accel;
              accelRef.current = null;
              commitTargetAfterLoad(targetId, onComplete);
            }
          } else if (runningRef.current && !reducedRef.current && !waitingNextSwitchRef.current) {
            progressRef.current += dt / loaded.spec.durationMs;
            dirtyDrawRef.current = true;

            if (progressRef.current >= 1) {
              const target = nextIdRef.current;
              commitTargetAfterLoad(target, () => {
                onAutoCycleCompleteRef.current();
              });
            }
          }

          if (dirtyDrawRef.current) {
            drawCurrent();
            dirtyDrawRef.current = false;
          }
        }

        const shouldContinue =
          !atlasCacheRef.current.has(activeIdRef.current) ||
          runningRef.current ||
          accelRef.current !== null ||
          crossfadeRef.current !== null ||
          waitingNextSwitchRef.current ||
          dirtyDrawRef.current;

        if (shouldContinue) {
          raf = requestAnimationFrame(stepFrame);
        }
      };

      const scheduleLoop = () => {
        if (raf) return;
        lastNow = performance.now();
        raf = requestAnimationFrame(stepFrame);
      };

      scheduleLoopRef.current = scheduleLoop;

      if (dirtyDrawRef.current) {
        drawCurrent();
        dirtyDrawRef.current = false;
      }

      scheduleLoop();
      return () => {
        drawCurrentRef.current = null;
        scheduleLoopRef.current = null;
        if (raf) cancelAnimationFrame(raf);
      };
    }, [running, reduced, activeId, activeReady]);

    useEffect(() => {
      dirtyDrawRef.current = true;
      scheduleLoopRef.current?.();
    }, [running, reduced, activeId, activeReady]);

    return (
      <div
        ref={containerRef}
        className={styles.canvasShell}
        data-product-renderer="photoreal-sprite"
        data-prototype-ready={activeReady}
      >
        {(loadFailed || !activeReady) && (
          <Image
            src={`/beverages/${activeId}.webp`}
            alt=""
            width={640}
            height={540}
            unoptimized
            className={styles.photorealFallback}
          />
        )}
        <canvas
          ref={canvasRef}
          className={styles.photorealCanvas}
          style={{ opacity: activeReady && !loadFailed ? 1 : 0 }}
        />
      </div>
    );
  }
);
