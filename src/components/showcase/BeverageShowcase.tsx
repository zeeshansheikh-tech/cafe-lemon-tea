"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";
import { useCallback, useEffect, useLayoutEffect, useReducer, useRef, useState, type CSSProperties } from "react";
import { teaCollection } from "./collection";
import { CoconutStage } from "./CoconutStage";
import { TeaStageCanvas } from "./TeaStageCanvas";
import styles from "./showcase.module.css";

const count = teaCollection.length;
const dwell = 6000;
const transitionMs = 1150;
const wrap = (index: number) => (index + count) % count;
const pad = (index: number) => String(index + 1).padStart(2, "0");

type Selection = {
  active: number;
  previous: number | null;
  dir: 1 | -1;
  token: number;
};

type Action =
  | { type: "step"; delta: number }
  | { type: "select"; index: number };

function changeTea(state: Selection, action: Action): Selection {
  const next =
    action.type === "step"
      ? wrap(state.active + action.delta)
      : wrap(action.index);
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

export function BeverageShowcase() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const teaSectionRef = useRef<HTMLElement>(null);
  const wipeBgRef = useRef<HTMLDivElement>(null);
  const slidesWrapRef = useRef<HTMLDivElement>(null);
  const mastRef = useRef<HTMLElement>(null);
  const controlsRef = useRef<HTMLDivElement>(null);
  const meterRef = useRef<HTMLSpanElement>(null);
  const slideRefs = useRef<(HTMLElement | null)[]>([]);
  const transitionTl = useRef<gsap.core.Timeline | null>(null);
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

  const [near, setNear] = useState(false);
  const [visible, setVisible] = useState(false);
  const [tabVisible, setTabVisible] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [paused, setPaused] = useState(false);
  const [holding, setHolding] = useState(false);
  const [transforming, setTransforming] = useState(false);
  const [webglFallback, setWebglFallback] = useState(false);

  const handleWebglFallback = useCallback((isFallback: boolean) => {
    setWebglFallback(isFallback);
  }, []);

  const current = teaCollection[active];
  const baseDrink = previous !== null ? teaCollection[previous] : current;
  const activeTransform = !reduced && transforming;
  const running =
    visible && tabVisible && !reduced && !paused && !holding && !activeTransform;
  const canvasActive = visible && tabVisible && !activeTransform;

  function resetClock() {
    elapsed.current = -transitionMs;
    if (meterRef.current) meterRef.current.style.transform = "scaleX(0)";
  }

  function select(index: number) {
    if (wrap(index) === active) return;
    resetClock();
    dispatch({ type: "select", index });
  }

  function step(delta: number) {
    resetClock();
    dispatch({ type: "step", delta });
  }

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
        elapsed.current = -transitionMs;
        if (meterRef.current) meterRef.current.style.transform = "scaleX(0)";
        dispatch({ type: "select", index: idx });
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
  }, []);

  // Prime floating ingredient detail, fallback textures, and Coconut Water transition plates cleanly
  useEffect(() => {
    if (!near) return;
    const isMobile = matchMedia("(max-width: 700px)").matches;
    const timers: number[] = [];
    const decodeImg = (src: string) => {
      const img = new window.Image();
      img.src = src;
      img.decode?.().catch(() => {});
    };
    teaCollection.forEach((drink, idx) => {
      const id = window.setTimeout(() => {
        decodeImg(`/beverages/${drink.id}-detail.webp`);
        decodeImg(`/beverages/${drink.id}${isMobile ? "-mobile" : ""}.webp`);
      }, idx * 80);
      timers.push(id);
    });
    const cocoTimer = window.setTimeout(() => {
      decodeImg(`/beverages/coconut${isMobile ? "-mobile" : ""}.webp`);
      decodeImg("/beverages/coconut-detail.webp");
      decodeImg("/hero/sprig.webp");
      decodeImg("/hero/branch.webp");
    }, 160);
    timers.push(cocoTimer);
    return () => timers.forEach(clearTimeout);
  }, [near]);

  // Automatic 6-second dwell timer (excludes transition time, preserves explicit pause)
  useEffect(() => {
    if (!running) return;
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      if (!document.hidden) elapsed.current += now - last;
      last = now;
      if (elapsed.current >= dwell) {
        elapsed.current = -transitionMs;
        dispatch({ type: "step", delta: 1 });
      }
      if (meterRef.current) {
        meterRef.current.style.transform = `scaleX(${Math.max(0, Math.min(1, elapsed.current / dwell))})`;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [running]);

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
      const parts = inSlide.querySelectorAll("[data-part='story'],[data-part='notes'],[data-part='ghost']");
      gsap.set(parts, { clearProps: "transform,opacity" });
      return;
    }

    const qIn = (part: string) => inSlide.querySelector(`[data-part="${part}"]`);
    const qOut = (part: string) => outSlide?.querySelector(`[data-part="${part}"]`) ?? null;
    const pick = (...list: (Element | null | undefined)[]) =>
      list.filter((el): el is Element => Boolean(el));

    if (outSlide) {
      gsap.set(outSlide, { opacity: 1, zIndex: 1 });
      const outAll = outSlide.querySelectorAll("[data-part='story'],[data-part='notes'],[data-part='ghost']");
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

    // Restrained studio backdrop transition + legible chrome color blend supporting the 3D turn
    tl.fromTo(wipeBg, { opacity: 0 }, { opacity: 1, duration: 0.62, ease: "power2.inOut" }, 0.3)
      .to([mastRef.current, controlsRef.current], { color: current.ink, duration: 0.48, ease: "power2.inOut" }, 0.38);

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

    transitionTl.current = tl;
    return () => {
      tl.kill();
    };
  }, [active, previous, dir, token, reduced, current.ink]);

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
      tl.to([mastRef.current, controlsRef.current], { y: 18, autoAlpha: 0, duration: 0.28 }, 0)
        .to(slidesWrapRef.current, { y: -22, scale: 0.94, autoAlpha: 0, duration: 0.42 }, 0.06);

      // Stage B -> Stage C: GPU compositor-only circular bloom (replaces expensive fullscreen clip-path)
      tl.fromTo(cocoLayer, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.14 }, 0.04)
        .fromTo(
          cocoBgRef.current,
          { opacity: 0, scale: 0.42, force3D: true },
          { opacity: 1, scale: 3.6, duration: 0.56, ease: "power2.inOut", force3D: true },
          0.04
        )
        .fromTo(cocoLeftCanopyRef.current, { xPercent: -16, yPercent: 10, rotation: -6, opacity: 0 }, { xPercent: 0, yPercent: 0, rotation: 0, opacity: 0.88, duration: 0.52 }, 0.18)
        .fromTo(cocoRightCanopyRef.current, { xPercent: 16, yPercent: -14, rotation: 6, opacity: 0 }, { xPercent: 0, yPercent: 0, rotation: 0, opacity: 0.92, duration: 0.52 }, 0.2);

      // Stage C -> Stage D: Coconut arrives early (0.18) so tea & coconut overlap seamlessly with zero empty frame
      tl.fromTo(cocoGhostRef.current, { yPercent: 12, opacity: 0 }, { yPercent: 0, opacity: 0.095, duration: 0.48 }, 0.22)
        .fromTo(cocoVesselRef.current, { yPercent: 16, scale: 0.88, opacity: 0 }, { yPercent: 0, scale: 1, opacity: 1, duration: 0.5, ease: "power3.out" }, 0.18)
        .fromTo([cocoD1Ref.current, cocoD2Ref.current], { y: 30, rotation: (i: number) => (i === 0 ? -22 : 24), scale: 0.76, opacity: 0 }, { y: 0, rotation: 0, scale: 1, opacity: 1, duration: 0.46, stagger: 0.05, ease: "power3.out" }, 0.26)
        .fromTo([cocoStoryRef.current, cocoNotesRef.current], { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.38, ease: "power2.out" }, 0.36);

      // Final short settle buffer (0.98..1.0) so resting at #coconut-experience feels rock-steady
      tl.to({}, { duration: 0.04 }, 0.98);

      let wasTransforming = false;

      ScrollTrigger.create({
        trigger: wrapEl,
        pin: pinEl,
        start: "top top",
        end: "+=1400",
        scrub: true,
        pinSpacing: true,
        invalidateOnRefresh: true,
        animation: tl,
        onUpdate: (self) => {
          coconutProgress.current = self.progress;
          const nowTransforming = self.progress > 0.015;
          if (nowTransforming !== wasTransforming) {
            wasTransforming = nowTransforming;
            setTransforming(nowTransforming);
          }
          if (nowTransforming && transitionTl.current?.isActive()) {
            transitionTl.current.progress(1);
          }
          if (cocoLayer) {
            cocoLayer.style.pointerEvents = self.progress >= 0.7 ? "auto" : "none";
            cocoLayer.setAttribute("aria-hidden", String(self.progress < 0.7));
          }
        },
      });
    }, wrapRef);

    return () => {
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
          data-active={current.id}
          data-running={running}
          data-visible={visible && tabVisible}
          data-render-mode={webglFallback ? "fallback-2d" : "webgl-3d"}
          onKeyDown={(event) => {
            if (activeTransform || event.altKey || event.ctrlKey || event.metaKey) return;
            if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
              event.preventDefault();
              setHolding(true);
              step(event.key === "ArrowRight" ? 1 : -1);
            }
          }}
          onPointerDown={() => {
            if (!activeTransform) setHolding(true);
          }}
          onTouchStart={(event) => {
            if (activeTransform) return;
            const point = event.touches[0];
            touch.current =
              event.touches.length === 1
                ? { x: point.clientX, y: point.clientY }
                : null;
          }}
          onTouchCancel={() => {
            touch.current = null;
          }}
          onTouchEnd={(event) => {
            if (!touch.current || activeTransform) return;
            const dx = event.changedTouches[0].clientX - touch.current.x;
            const dy = event.changedTouches[0].clientY - touch.current.y;
            touch.current = null;
            if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.5) {
              step(dx < 0 ? 1 : -1);
            }
          }}
        >
          <div className={styles.teaBgBase} aria-hidden="true" />
          <div
            ref={wipeBgRef}
            className={styles.teaBgWipe}
            style={{ background: current.background }}
            aria-hidden="true"
          />

          <header ref={mastRef} className={styles.mast} style={chromeStyle}>
            <a href="#home" aria-label="Cafe Lemon Tea home">
              <Image src="/hero/brand.webp" width={33} height={33} alt="" unoptimized />
              Cafe Lemon Tea
            </a>
            <div className={styles.mastMeta}>
              <h2>The lemon tea collection</h2>
              <a href="#offers" className={styles.mastLink}>
                Offers ↓
              </a>
              <a href="#franchise" className={styles.mastLink}>
                Franchise ↓
              </a>
              <a href="#coconut-experience" className={styles.mastLink}>
                Coconut ↓
              </a>
              <a href="#digital-menu" className={styles.mastLink}>
                Menu ↓
              </a>
            </div>
          </header>

          <div ref={slidesWrapRef} className={styles.slides} aria-live="off">
            {teaCollection.map((drink, index) => {
              const isSelected = index === active;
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
                  <div className={styles.ghost} data-part="ghost" aria-hidden="true">
                    {drink.word}
                  </div>

                  <div className={styles.story} data-part="story">
                    <span className={styles.index}>
                      {pad(index)} <i>/</i> {pad(count - 1)}
                    </span>
                    <h3>{drink.name}</h3>
                    <p className={styles.lead}>{drink.lead}</p>
                    <p className={styles.copy}>{drink.copy}</p>
                  </div>

                  <div className={styles.still} aria-hidden="true" />

                  <aside className={styles.notes} data-part="notes">
                    <h4>Know your tea</h4>
                    <dl>
                      <div>
                        <dt>Proposed ingredients</dt>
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
                  </aside>
                </article>
              );
            })}

            <div className={styles.slideStageOverlay} aria-hidden="true">
              <div className={styles.stageCenterSlot}>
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
              </div>
            </div>
          </div>

          <div ref={controlsRef} className={styles.controls} style={chromeStyle}>
            <div className={styles.arrows}>
              <button
                type="button"
                aria-label="Previous beverage"
                onClick={() => step(-1)}
              >
                ←
              </button>
              <button
                type="button"
                aria-label="Next beverage"
                onClick={() => step(1)}
              >
                →
              </button>
            </div>
            <div className={styles.thumbnails} role="group" aria-label="Choose a tea">
              {teaCollection.map((item, index) => (
                <button
                  key={item.id}
                  type="button"
                  aria-label={item.name}
                  aria-pressed={active === index}
                  onClick={() => select(index)}
                >
                  <Image
                    src={`/beverages/${item.id}-thumb.webp`}
                    width={54}
                    height={54}
                    alt=""
                    unoptimized
                  />
                  <span>{item.word}</span>
                </button>
              ))}
            </div>
            <div className={styles.playback}>
              <div className={styles.progress} aria-hidden="true">
                <span ref={meterRef} />
              </div>
              <button
                type="button"
                aria-pressed={paused || reduced}
                disabled={reduced}
                aria-label={
                  reduced
                    ? "Reduced motion enabled"
                    : paused
                      ? "Play automatic switching"
                      : "Pause automatic switching"
                }
                onClick={() => setPaused((value) => !value)}
              >
                {reduced ? "Manual" : paused ? "Play" : "Pause"}
              </button>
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
