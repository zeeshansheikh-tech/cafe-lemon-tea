"use client";

import Image from "next/image";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useCallback, useEffect, useLayoutEffect, useReducer, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { teaCollection } from "./collection";
import { CoconutStage } from "./CoconutStage";
import {
  PhotorealBeverageStage,
  SHOWCASE_SWITCH_MS,
  type PhotorealBeverageId,
  type PhotorealStageHandle,
} from "./PhotorealBeverageStage";
import { TeaStageCanvas } from "./TeaStageCanvas";
import styles from "./showcase.module.css";

const count = teaCollection.length;
const dwell = 3500;
const legacyTransitionMs = 800;
const wrapIndex = (index: number, total: number) => ((index % total) + total) % total;

type DecorPair = {
  primary?: string;
  secondary?: string;
};

/**
 * Tailored surrounding photographic ingredient accents per beverage, curated to enhance
 * composition without duplicating key ingredients already featured in the rotating source.
 */
const BEVERAGE_DECOR: Record<PhotorealBeverageId, DecorPair> = {
  classic: {
    primary: "/beverages/classic-detail.webp",
    secondary: "/hero/sprig.webp",
  },
  green: {
    primary: "/beverages/green-detail.webp",
    secondary: "/hero/sprig.webp",
  },
  masala: {
    primary: "/beverages/masala-detail.webp",
    secondary: "/hero/sprig.webp",
  },
  ginger: {
    primary: "/beverages/ginger-detail.webp",
    secondary: "/hero/sprig.webp",
  },
  honey: {
    // Honey animation already contains honeycomb & wooden dipper; frame softly with botanical sprig only
    primary: "/hero/sprig.webp",
  },
  ice: {
    primary: "/beverages/ice-detail.webp",
    secondary: "/beverages/classic-detail.webp",
  },
  special: {
    primary: "/beverages/classic-detail.webp",
    secondary: "/hero/sprig.webp",
  },
};

type Selection = {
  active: number;
  previous: number | null;
  dir: 1 | -1;
  token: number;
};

type Action =
  | { type: "step"; delta: number; total: number }
  | { type: "select"; index: number; total: number };

const noopSubscribe = () => () => {};
const getServerPhotoreal = () => true;
function getClientPhotoreal(): boolean {
  const params = new URLSearchParams(window.location.search);
  const classicMode = params.get("classicRenderer");
  const showcaseMode = params.get("showcase");
  return !(
    showcaseMode === "legacy" ||
    showcaseMode === "full" ||
    classicMode === "glb" ||
    classicMode === "procedural" ||
    classicMode === "photo"
  );
}

function changeTea(state: Selection, action: Action): Selection {
  const next =
    action.type === "step"
      ? wrapIndex(state.active + action.delta, action.total)
      : wrapIndex(action.index, action.total);
  if (next === state.active) return state;

  const dir: 1 | -1 =
    action.type === "step"
      ? action.delta >= 0
        ? 1
        : -1
      : next > state.active
        ? 1
        : -1;

  return {
    active: next,
    previous: state.active,
    dir,
    token: state.token + 1,
  };
}

export function BeverageShowcase({ paused }: { paused: boolean }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const teaSectionRef = useRef<HTMLElement>(null);
  const wipeBgRef = useRef<HTMLDivElement>(null);
  const slidesWrapRef = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<HTMLDivElement>(null);
  const slideRefs = useRef<(HTMLElement | null)[]>([]);
  const transitionTl = useRef<gsap.core.Timeline | null>(null);
  const coconutTlRef = useRef<gsap.core.Timeline | null>(null);
  const coconutProgress = useRef(0);

  // Coconut & scroll-transformation refs
  const cocoLayerRef = useRef<HTMLDivElement>(null);
  const cocoBgRef = useRef<HTMLDivElement>(null);
  const cocoLeftCanopyRef = useRef<HTMLDivElement>(null);
  const cocoRightCanopyRef = useRef<HTMLDivElement>(null);
  const cocoGhostRef = useRef<HTMLDivElement>(null);
  const cocoVesselRef = useRef<HTMLDivElement>(null);
  const cocoD1Ref = useRef<HTMLImageElement>(null);
  const cocoD2Ref = useRef<HTMLImageElement>(null);
  const cocoStoryRef = useRef<HTMLDivElement>(null);
  const cocoNotesRef = useRef<HTMLElement>(null);

  const elapsed = useRef(0);
  const touch = useRef<{ x: number; y: number } | null>(null);

  const [{ active, previous, dir, token }, dispatch] = useReducer(
    changeTea,
    { active: 0, previous: null, dir: 1, token: 0 }
  );

  const usePhotoreal = useSyncExternalStore(
    noopSubscribe,
    getClientPhotoreal,
    getServerPhotoreal
  );
  const [near, setNear] = useState(false);
  const [visible, setVisible] = useState(false);
  const [tabVisible, setTabVisible] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [holding, setHolding] = useState(false);
  const [transforming, setTransforming] = useState(false);
  const [webglFallback, setWebglFallback] = useState(false);
  const transformingTimerRef = useRef<number | null>(null);
  const isTransformingRef = useRef(false);
  const photorealStageRef = useRef<PhotorealStageHandle>(null);

  const handleWebglFallback = useCallback((isFallback: boolean) => {
    setWebglFallback(isFallback);
  }, []);

  const activeTransitionMs = usePhotoreal ? SHOWCASE_SWITCH_MS : legacyTransitionMs;
  const currentIdx = wrapIndex(active, count);
  const current = teaCollection[currentIdx];
  const nextDrink = teaCollection[wrapIndex(active + 1, count)];
  const prevDrink = teaCollection[wrapIndex(active - 1, count)];
  const baseDrink = previous !== null ? teaCollection[wrapIndex(previous, count)] : current;
  const activeTransform = !reduced && transforming;
  const running =
    visible && tabVisible && !reduced && !paused && !holding && !activeTransform;
  const canvasActive = visible && tabVisible && !activeTransform;

  const activeRef = useRef(active);
  const usePhotorealRef = useRef(usePhotoreal);
  activeRef.current = active;
  usePhotorealRef.current = usePhotoreal;

  const commitSwitch = useCallback((nextAction: Action) => {
    if (!usePhotorealRef.current) {
      elapsed.current = -legacyTransitionMs;
      dispatch(nextAction);
      return;
    }

    const stage = photorealStageRef.current;
    if (stage?.isAccelerating()) return;

    const cur = wrapIndex(activeRef.current, count);
    const targetIdx =
      nextAction.type === "step"
        ? wrapIndex(cur + nextAction.delta, count)
        : nextAction.type === "select"
          ? wrapIndex(nextAction.index, count)
          : 0;
    if (targetIdx === cur) return;

    const targetId = teaCollection[targetIdx].id as PhotorealBeverageId;
    const started = stage?.requestAcceleratedSwitch(targetId, () => {
      if (isTransformingRef.current || coconutProgress.current > 0.015) return;
      dispatch(nextAction);
    });
    if (!started) {
      dispatch(nextAction);
    }
  }, []);

  function step(delta: number) {
    commitSwitch({ type: "step", delta, total: count });
  }

  const handleAutoCycleComplete = useCallback(() => {
    if (isTransformingRef.current || coconutProgress.current > 0.015) return;
    dispatch({ type: "step", delta: 1, total: count });
  }, []);

  // Visibility, reduced motion, holding, and cross-section tea selection event
  useEffect(() => {
    const element = teaSectionRef.current!;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const updateMotion = () => {
      setReduced(motion.matches);
      if (motion.matches) {
        coconutProgress.current = 0;
        setTransforming(false);
      }
    };
    const updateTab = () => setTabVisible(!document.hidden);
    const release = () => setHolding(false);
    const onSelectTea = (ev: Event) => {
      const id = (ev as CustomEvent<string>).detail;
      const idx = teaCollection.findIndex((t) => t.id === id);
      if (idx !== -1) {
        commitSwitch({ type: "select", index: idx, total: count });
      }
    };

    const approach = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setNear(true);
          approach.disconnect();
        }
      },
      { rootMargin: "800px" }
    );
    const visibility = new IntersectionObserver(
      ([entry]) => setVisible(entry.intersectionRatio >= 0.2),
      { threshold: [0, 0.2] }
    );

    approach.observe(element);
    visibility.observe(element);
    updateMotion();
    updateTab();
    motion.addEventListener("change", updateMotion);
    document.addEventListener("visibilitychange", updateTab);
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", release);
    window.addEventListener("keyup", release);
    window.addEventListener("blur", release);
    window.addEventListener("cafe:select-tea", onSelectTea);

    return () => {
      approach.disconnect();
      visibility.disconnect();
      motion.removeEventListener("change", updateMotion);
      document.removeEventListener("visibilitychange", updateTab);
      window.removeEventListener("pointerup", release);
      window.removeEventListener("pointercancel", release);
      window.removeEventListener("keyup", release);
      window.removeEventListener("blur", release);
      window.removeEventListener("cafe:select-tea", onSelectTea);
    };
  }, [commitSwitch]);

  // Prime floating ingredient detail, fallback textures, and pre-rasterize Coconut GPU layers ahead of scroll
  useEffect(() => {
    if (!near) return;
    const isMobile = matchMedia("(max-width: 700px)").matches;
    const timers: number[] = [];
    const decodeImg = (src: string) => {
      const img = new window.Image();
      img.src = src;
      return img.decode?.().catch(() => {}) ?? Promise.resolve();
    };
    if (!usePhotoreal) {
      teaCollection.forEach((drink, idx) => {
        const id = window.setTimeout(() => {
          void decodeImg(`/beverages/${drink.id}-detail.webp`);
          void decodeImg(`/beverages/${drink.id}${isMobile ? "-mobile" : ""}.webp`);
        }, idx * 80);
        timers.push(id);
      });
    } else {
      void decodeImg("/beverages/classic-detail.webp");
      void decodeImg("/beverages/classic.webp");
    }
    let cancelled = false;
    const cocoTimer = window.setTimeout(() => {
      Promise.all([
        decodeImg(`/beverages/coconut${isMobile ? "-mobile" : ""}.webp`),
        decodeImg("/beverages/coconut-detail.webp"),
        decodeImg("/hero/sprig.webp"),
        decodeImg("/hero/branch.webp"),
      ]).then(() => {
        const coco = cocoLayerRef.current;
        const cocoTl = coconutTlRef.current;
        if (cancelled || !coco || coconutProgress.current > 0.01) return;
        // Pre-composite Coconut GPU layers, gradients, and 535px glyph atlas invisibly during idle.
        coco.dataset.prewarm = "true";
        cocoTl?.progress(0.45);
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            if (!cancelled && coconutProgress.current <= 0.01) {
              cocoTl?.progress(0);
              delete coco.dataset.prewarm;
            }
          });
        });
      });
    }, 120);
    timers.push(cocoTimer);
    return () => {
      cancelled = true;
      timers.forEach(clearTimeout);
    };
  }, [near, usePhotoreal]);

  // Legacy 3.5-second dwell timer (inactive in photoreal prototype, which advances on full rotation completion)
  useEffect(() => {
    if (!running || usePhotoreal) return;
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const wrapEl = wrapRef.current;
      const settledArrival = !wrapEl || wrapEl.dataset.arrival !== "morphing";
      if (!document.hidden && !isTransformingRef.current && settledArrival) {
        elapsed.current += now - last;
      }
      last = now;
      if (elapsed.current >= dwell) {
        elapsed.current = -legacyTransitionMs;
        dispatch({ type: "step", delta: 1, total: teaCollection.length });
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [running, usePhotoreal]);

  // Secondary background & typography synchronization paired with 3D central rotation
  useLayoutEffect(() => {
    transitionTl.current?.kill();
    transitionTl.current = null;

    const inSlide = slideRefs.current[active];
    const outSlide = previous !== null ? slideRefs.current[previous] : null;
    const wipeBg = wipeBgRef.current;

    slideRefs.current.forEach((el, idx) => {
      if (!el) return;
      if (idx !== active && idx !== previous) {
        gsap.set(el, { opacity: 0, zIndex: 0 });
      }
    });

    if (!inSlide || !wipeBg) return;

    if (reduced || previous === null || coconutProgress.current > 0.015) {
      if (outSlide && outSlide !== inSlide) {
        gsap.set(outSlide, { opacity: 0, zIndex: 0 });
      }
      gsap.set(wipeBg, { opacity: 1 });
      gsap.set(inSlide, { opacity: 1, zIndex: 2 });
      const parts = inSlide.querySelectorAll("[data-part='story'],[data-part='notes'],[data-part='decor'],[data-part='ghost']");
      gsap.set(parts, { clearProps: "transform,opacity" });
      return;
    }

    const qIn = (part: string) => inSlide.querySelector(`[data-part="${part}"]`);
    const qOut = (part: string) => outSlide?.querySelector(`[data-part="${part}"]`) ?? null;
    const pick = (...list: (Element | null | undefined)[]) =>
      list.filter((el): el is Element => Boolean(el));

    if (outSlide) {
      gsap.set(outSlide, { opacity: 1, zIndex: 1 });
      const outAll = outSlide.querySelectorAll("[data-part='story'],[data-part='notes'],[data-part='decor'],[data-part='ghost']");
      gsap.set(outAll, { clearProps: "transform,opacity" });
    }
    gsap.set(wipeBg, { zIndex: 0, opacity: 0 });
    gsap.set(inSlide, { zIndex: 2, opacity: 1 });

    const tl = gsap.timeline({
      onComplete: () => {
        if (outSlide) gsap.set(outSlide, { opacity: 0, zIndex: 0 });
        transitionTl.current = null;
      },
    });

    // Coordinate DOM backdrop, typography, and decoratives in exact 240 ms lock-step with canvas handoff
    if (usePhotoreal) {
      tl.fromTo(wipeBg, { opacity: 0 }, { opacity: 1, duration: 0.22, ease: "power2.inOut" }, 0)
        .to(controlsRef.current, { color: current.ink, duration: 0.22, ease: "power2.inOut" }, 0);

      if (outSlide) {
        const outParts = pick(qOut("story"), qOut("notes"), qOut("decor"));
        const outGhost = qOut("ghost");
        if (outParts.length) {
          tl.to(outParts, { opacity: 0, y: -6, duration: 0.085, ease: "power2.in" }, 0);
        }
        if (outGhost) {
          tl.to(outGhost, { xPercent: -5 * dir, opacity: 0, duration: 0.085, ease: "power2.in" }, 0);
        }
      }

      const inGhost = qIn("ghost");
      const inParts = pick(qIn("story"), qIn("notes"), qIn("decor"));
      if (inGhost) {
        tl.fromTo(inGhost, { xPercent: 6 * dir, opacity: 0 }, { xPercent: 0, opacity: 0.095, duration: 0.165, ease: "power2.out" }, 0.075);
      }
      if (inParts.length) {
        tl.fromTo(inParts, { y: 8, opacity: 0 }, { y: 0, opacity: 1, duration: 0.165, ease: "power2.out" }, 0.075);
      }
    } else {
      // Restrained studio backdrop transition + legible chrome color blend supporting the 3D turn
      tl.fromTo(wipeBg, { opacity: 0 }, { opacity: 1, duration: 0.62, ease: "power2.inOut" }, 0.3)
        .to(controlsRef.current, { color: current.ink, duration: 0.48, ease: "power2.inOut" }, 0.38);

      if (outSlide) {
        const outText = pick(qOut("story"), qOut("notes"));
        const outGhost = qOut("ghost");
        if (outText.length) {
          tl.to(outText, { opacity: 0, y: -10, duration: 0.32, ease: "power2.in" }, 0.12);
        }
        if (outGhost) {
          tl.to(outGhost, { xPercent: -9 * dir, opacity: 0, duration: 0.5, ease: "power2.in" }, 0.04);
        }
      }

      const inGhost = qIn("ghost");
      const inText = pick(qIn("story"), qIn("notes"));
      if (inGhost) {
        tl.fromTo(inGhost, { xPercent: 11 * dir, opacity: 0 }, { xPercent: 0, opacity: 0.095, duration: 0.58, ease: "power3.out" }, 0.55);
      }
      if (inText.length) {
        tl.fromTo(inText, { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: 0.48, ease: "power2.out" }, 0.56);
      }
    }

    tl.duration(activeTransitionMs / 1000);
    transitionTl.current = tl;
    return () => {
      tl.kill();
    };
  }, [active, previous, dir, token, reduced, current.ink, usePhotoreal, activeTransitionMs]);

  // Seamless scroll-controlled Tea-to-Coconut transformation
  useEffect(() => {
    const wrapEl = wrapRef.current;
    const pinEl = pinRef.current;
    const teaEl = teaSectionRef.current;
    const cocoLayer = cocoLayerRef.current;
    if (!wrapEl || !pinEl || !teaEl || !cocoLayer || reduced) return;

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ paused: true, defaults: { ease: "sine.inOut" } });

      // Stage A -> Stage B: Suspend carousel chrome and recede active tea smoothly with continuous overlap
      tl.to(controlsRef.current, { y: 18, opacity: 0, duration: 0.28 }, 0)
        .to(slidesWrapRef.current, { y: -20, scale: 0.95, opacity: 0, duration: 0.44 }, 0.05);

      // Stage B -> Stage C: GPU pre-warmed pure-opacity fade + dew canopy entrance (avoids visibility-hidden raster stall)
      tl.fromTo(cocoLayer, { opacity: 0 }, { opacity: 1, duration: 0.16 }, 0.02)
        .fromTo(
          cocoBgRef.current,
          { opacity: 0 },
          { opacity: 1, duration: 0.5, ease: "power2.inOut" },
          0.02
        )
        .fromTo(cocoLeftCanopyRef.current, { xPercent: -16, yPercent: 10, rotation: -6, opacity: 0 }, { xPercent: 0, yPercent: 0, rotation: 0, opacity: 0.88, duration: 0.52 }, 0.14)
        .fromTo(cocoRightCanopyRef.current, { xPercent: 16, yPercent: -14, rotation: 6, opacity: 0 }, { xPercent: 0, yPercent: 0, rotation: 0, opacity: 0.92, duration: 0.52 }, 0.16);

      // Stage C -> Stage D: Coconut arrives early (0.14) so tea & coconut overlap seamlessly with zero empty frame
      tl.fromTo(cocoGhostRef.current, { yPercent: 12, opacity: 0 }, { yPercent: 0, opacity: 0.095, duration: 0.48 }, 0.2)
        .fromTo(cocoVesselRef.current, { yPercent: 14, scale: 0.9, opacity: 0 }, { yPercent: 0, scale: 1, opacity: 1, duration: 0.5, ease: "power3.out" }, 0.14)
        .fromTo([cocoD1Ref.current, cocoD2Ref.current], { y: 28, rotation: (i: number) => (i === 0 ? -22 : 24), scale: 0.78, opacity: 0 }, { y: 0, rotation: 0, scale: 1, opacity: 1, duration: 0.46, stagger: 0.05, ease: "power3.out" }, 0.24)
        .fromTo([cocoStoryRef.current, cocoNotesRef.current], { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.38, ease: "power2.out" }, 0.34);

      // Final short settle buffer (0.98..1.0) so resting at #coconut-experience feels rock-steady
      tl.to({}, { duration: 0.04 }, 0.98);

      tl.progress(1).progress(0);
      coconutTlRef.current = tl;
      let wasTransforming = false;
      cocoLayer.inert = true;
      cocoLayer.style.pointerEvents = "none";
      cocoLayer.setAttribute("aria-hidden", "true");

      ScrollTrigger.create({
        trigger: wrapEl,
        pin: pinEl,
        start: () => "top+=" + Math.max(0,pinEl.offsetHeight - innerHeight) + " top",
        end: "+=1400",
        scrub: true,
        pinSpacing: true,
        invalidateOnRefresh: true,
        animation: tl,
        onUpdate: (self) => {
          coconutProgress.current = self.progress;
          if (cocoLayer.dataset.prewarm) delete cocoLayer.dataset.prewarm;
          const nowTransforming = self.progress > 0.015;
          if (nowTransforming !== wasTransforming) {
            wasTransforming = nowTransforming;
            isTransformingRef.current = nowTransforming;
            wrapEl.dataset.transforming = String(nowTransforming);
            if (transformingTimerRef.current !== null) clearTimeout(transformingTimerRef.current);
            // Defer React state reconciliation off the first raster flush tick.
            transformingTimerRef.current = window.setTimeout(() => {
              setTransforming(wasTransforming);
            }, 60);
          }
          if (nowTransforming && transitionTl.current?.isActive()) {
            transitionTl.current.progress(1);
          }
          if (controlsRef.current) {
            const controlsHidden = self.progress > 0.22;
            controlsRef.current.inert = controlsHidden;
            controlsRef.current.style.pointerEvents = controlsHidden ? "none" : "auto";
          }
          if (cocoLayer.getAttribute("aria-hidden") !== String(self.progress < 0.7)) {
            cocoLayer.inert = self.progress < 0.7;
            cocoLayer.style.pointerEvents = self.progress >= 0.7 ? "auto" : "none";
            cocoLayer.setAttribute("aria-hidden", String(self.progress < 0.7));
          }
        },
      });
    }, wrapRef);

    return () => {
      if (transformingTimerRef.current !== null) clearTimeout(transformingTimerRef.current);
      coconutTlRef.current = null;
      delete cocoLayer.dataset.prewarm;
      cocoLayer.inert = false;
      cocoLayer.removeAttribute("aria-hidden");
      ctx.revert();
      coconutProgress.current = 0;
    };
  }, [reduced]);

  const theme = { "--paper": baseDrink.background, "--ink": current.ink } as CSSProperties;
  const chromeStyle = { color: previous !== null && !reduced ? baseDrink.ink : current.ink } as CSSProperties;

  return (
    <div
      ref={wrapRef}
      id="beverage-menu"
      className={styles.experienceWrap}
      data-transforming={activeTransform}
    >
      <div ref={pinRef} className={styles.experiencePin}>
        <section
          ref={teaSectionRef}
          className={styles.showcase}
          style={theme}
          aria-label="Seven lemon tea showcase"
          aria-roledescription="carousel"
          tabIndex={0}
          data-film-layer="tea-arrival-stage"
          data-active={current.id}
          data-running={running}
          data-holding={holding}
          data-visible={visible && tabVisible}
          data-render-mode={
            usePhotoreal
              ? "photoreal-sprite"
              : webglFallback
                ? "fallback-2d"
                : "webgl-3d"
          }
          onKeyDown={(event) => {
            if (coconutProgress.current > 0.015 || activeTransform || event.altKey || event.ctrlKey || event.metaKey) return;
            if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
              event.preventDefault();
              step(event.key === "ArrowRight" ? 1 : -1);
            }
          }}
          onPointerDown={e => {
            if (coconutProgress.current > 0.015 || activeTransform || !e.isPrimary || e.button !== 0 || (e.target as Element).closest("button,a")) return;
            touch.current = { x: e.clientX, y: e.clientY };
            if (e.pointerType !== "touch") {
              e.currentTarget.setPointerCapture(e.pointerId);
            }
            setHolding(true);
          }}
          onPointerMove={e => {
            const start = touch.current;
            if (!start) return;
            const dx = e.clientX - start.x;
            const dy = e.clientY - start.y;
            if (Math.abs(dy) > 16 && Math.abs(dy) > Math.abs(dx) * 1.25) {
              touch.current = null;
              setHolding(false);
            }
          }}
          onPointerCancel={() => { touch.current = null; setHolding(false); }}
          onPointerUp={e => {
            const start = touch.current;
            touch.current = null;
            setHolding(false);
            if (!start || coconutProgress.current > 0.015 || activeTransform || !e.isPrimary) return;
            const dx = e.clientX - start.x, dy = e.clientY - start.y;
            if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.35) {
              step(dx < 0 ? 1 : -1);
            }
          }}
        >
          <div className={styles.teaBackdropSlot} data-film-layer="tea-arrival-bg" aria-hidden="true">
            <div className={styles.teaBgBase} />
            <div
              ref={wipeBgRef}
              className={styles.teaBgWipe}
              style={{ background: current.background }}
            />
          </div>


          <div ref={slidesWrapRef} className={styles.slides} aria-live="off">
            {teaCollection.map((drink, index) => {
              const isSelected = index === currentIdx;
              return (
                <article
                  key={drink.id}
                  ref={(el) => {
                    slideRefs.current[index] = el;
                  }}
                  className={styles.slide}
                  style={{ color: drink.ink }}
                  data-selected={isSelected}
                  inert={!isSelected}
                  aria-roledescription="slide"
                  aria-label={`${index + 1} of ${count}: ${drink.name}`}
                >

                  <div className={styles.story} data-part="story">
                    <div data-film-layer="tea-arrival-copy">
                      <h3><span>{drink.word}</span> <span>Lemon Tea</span></h3>
                      <p className={styles.lead}>{drink.lead}</p>
                      <p className={styles.copy}>{drink.copy}</p>
                    </div>
                  </div>

                  <div className={styles.still} aria-hidden="true">
                    {usePhotoreal && (
                      <div className={styles.decorGroup} data-part="decor">
                        {BEVERAGE_DECOR[drink.id as PhotorealBeverageId]?.primary && (
                          <Image
                            src={BEVERAGE_DECOR[drink.id as PhotorealBeverageId].primary!}
                            alt=""
                            width={180}
                            height={180}
                            unoptimized
                            className={styles.detailOne}
                          />
                        )}
                        {BEVERAGE_DECOR[drink.id as PhotorealBeverageId]?.secondary && (
                          <Image
                            src={BEVERAGE_DECOR[drink.id as PhotorealBeverageId].secondary!}
                            alt=""
                            width={160}
                            height={160}
                            unoptimized
                            className={styles.detailTwo}
                          />
                        )}
                      </div>
                    )}
                  </div>

                  <aside className={styles.notes} data-part="notes">
                    <div data-film-layer="tea-arrival-copy">
                      <h4>Know your tea</h4>
                      <dl>
                        <div>
                          <dt>Ingredients</dt>
                          <dd>{drink.ingredients}</dd>
                        </div>
                        <div>
                          <dt>Flavour profile</dt>
                          <dd>{drink.flavour}</dd>
                        </div>
                        <div>
                          <dt>Serving style</dt>
                          <dd>{drink.serving}</dd>
                        </div>
                      </dl>
                    </div>
                  </aside>
                </article>
              );
            })}

            <div className={styles.slideStageOverlay} aria-hidden="true">
              <div className={styles.stageCenterSlot} data-film-layer="tea-arrival-vessel">
                {usePhotoreal ? (
                  <PhotorealBeverageStage
                    ref={photorealStageRef}
                    activeId={current.id as PhotorealBeverageId}
                    nextId={nextDrink.id as PhotorealBeverageId}
                    prevId={prevDrink.id as PhotorealBeverageId}
                    running={running}
                    reduced={reduced}
                    onAutoCycleComplete={handleAutoCycleComplete}
                  />
                ) : (
                  <TeaStageCanvas
                    items={teaCollection}
                    activeIndex={active}
                    previousIndex={previous}
                    dir={dir}
                    transitionToken={token}
                    reduced={reduced}
                    running={running}
                    canvasActive={canvasActive}
                    onWebglFallback={handleWebglFallback}
                  />
                )}
              </div>
            </div>
            <div ref={controlsRef} className={styles.sideControls} style={chromeStyle} data-film-layer="tea-arrival-copy">
              <button type="button" aria-label="Previous beverage" onClick={() => step(-1)}>&larr;</button>
              <button type="button" aria-label="Next beverage" onClick={() => step(1)}>&rarr;</button>
            </div>
          </div>

          <noscript>
            <p>{teaCollection.map((item) => item.name).join(" · ")}</p>
          </noscript>
        </section>

        <CoconutStage
          layerRef={cocoLayerRef}
          bgRef={cocoBgRef}
          canopyLeftRef={cocoLeftCanopyRef}
          canopyRightRef={cocoRightCanopyRef}
          ghostRef={cocoGhostRef}
          vesselRef={cocoVesselRef}
          detailOneRef={cocoD1Ref}
          detailTwoRef={cocoD2Ref}
          storyRef={cocoStoryRef}
          notesRef={cocoNotesRef}
        />
      </div>

      {/* Anchor positioned at end of pinned scroll track so direct links to #coconut-experience land on Stage D */}
      <span id="coconut-experience" className={styles.coconutAnchor} aria-hidden="true" />
    </div>
  );
}
