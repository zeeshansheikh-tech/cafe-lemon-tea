"use client";

import Image from "next/image";
import { useEffect, useReducer, useRef, useState, type CSSProperties } from "react";
import { collection, productArt } from "./collection";
import styles from "./showcase.module.css";

const count = collection.length;
const dwell = 6000;
const transition = 600;
const wrap = (index: number) => (index + count) % count;
const number = (index: number) => String(index + 1).padStart(2, "0");

type Selection = { active: number; artwork: number[] };
type Action = { index: number } | { delta: number };

function changeProduct(state: Selection, action: Action): Selection {
  const active = wrap("index" in action ? action.index : state.active + action.delta);
  // Retain previously decoded images for reversals and prime the neighbours.
  const artwork = new Set([...state.artwork, wrap(active - 1), active, wrap(active + 1)]);
  return { active, artwork: [...artwork] };
}

export function BeverageShowcase() {
  const root = useRef<HTMLElement>(null);
  const meter = useRef<HTMLSpanElement>(null);
  const elapsed = useRef(0);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const [{ active, artwork }, dispatch] = useReducer(changeProduct, { active: 0, artwork: [count - 1, 0, 1] });
  const [near, setNear] = useState(false);
  const [visible, setVisible] = useState(false);
  const [tabVisible, setTabVisible] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [paused, setPaused] = useState(false);
  const [holding, setHolding] = useState(false);
  const current = collection[active];
  const running = visible && tabVisible && !reduced && !paused && !holding;

  function resetClock() {
    elapsed.current = -transition;
    if (meter.current) meter.current.style.transform = "scaleX(0)";
  }
  function select(index: number) {
    resetClock();
    dispatch({ index });
  }
  function step(delta: number) {
    resetClock();
    dispatch({ delta });
  }

  useEffect(() => {
    const element = root.current!;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const updateMotion = () => setReduced(motion.matches);
    const updateTab = () => setTabVisible(!document.hidden);
    const release = () => setHolding(false);
    const approach = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setNear(true); approach.disconnect(); }
    }, { rootMargin: "650px" });
    const visibility = new IntersectionObserver(([entry]) => setVisible(entry.intersectionRatio >= .25), { threshold: [0, .25] });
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
    return () => {
      approach.disconnect();
      visibility.disconnect();
      motion.removeEventListener("change", updateMotion);
      document.removeEventListener("visibilitychange", updateTab);
      window.removeEventListener("pointerup", release);
      window.removeEventListener("pointercancel", release);
      window.removeEventListener("keyup", release);
      window.removeEventListener("blur", release);
    };
  }, []);

  useEffect(() => {
    if (!running) return;
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      if (!document.hidden) elapsed.current += now - last;
      last = now;
      if (elapsed.current >= dwell) {
        elapsed.current = -transition;
        dispatch({ delta: 1 });
      }
      if (meter.current) meter.current.style.transform = `scaleX(${Math.max(0, elapsed.current / dwell)})`;
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [running]);

  const theme = { "--paper": current.background, "--ink": current.ink } as CSSProperties;
  return (
    <section id="beverage-menu" ref={root} className={styles.showcase} style={theme}
      aria-label="Beverage collection" aria-roledescription="carousel" tabIndex={0}
      data-active={current.id} data-running={running} data-visible={visible && tabVisible}
      onKeyDown={event => {
        if (event.altKey || event.ctrlKey || event.metaKey) return;
        if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
          event.preventDefault();
          setHolding(true);
          step(event.key === "ArrowRight" ? 1 : -1);
        }
      }}
      onPointerDown={() => setHolding(true)}
      onTouchStart={event => {
        const point = event.touches[0];
        touch.current = event.touches.length === 1 ? { x: point.clientX, y: point.clientY } : null;
      }}
      onTouchCancel={() => { touch.current = null; }}
      onTouchEnd={event => {
        if (!touch.current) return;
        const dx = event.changedTouches[0].clientX - touch.current.x;
        const dy = event.changedTouches[0].clientY - touch.current.y;
        touch.current = null;
        if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.5) step(dx < 0 ? 1 : -1);
      }}>
      <header className={styles.mast}>
        <a href="#home" aria-label="Cafe Lemon Tea home"><Image src="/hero/brand.webp" width={33} height={33} alt="" />Cafe Lemon Tea</a>
        <h2>The beverage collection</h2>
      </header>
      <div className={styles.slides} aria-live="off">
        {collection.map((drink, index) => (
          <article key={drink.id} className={styles.slide} data-selected={index === active} inert={index !== active}
            aria-roledescription="slide" aria-label={`${index + 1} of ${count}: ${drink.name}`}>
            <div className={styles.ghost} aria-hidden="true">{drink.word}</div>
            <div className={styles.story}>
              <span className={styles.index}>{number(index)} <i>/</i> 08</span>
              <h3>{drink.name}</h3>
              <p className={styles.lead}>{drink.lead}</p>
              <p className={styles.copy}>{drink.copy}</p>
            </div>
            <div className={styles.still}>
              {near && artwork.includes(index) && <>
                <Image className={styles.detailOne} src={`/beverages/${drink.id}-detail.webp`} width={150} height={150} alt="" unoptimized />
                <Image className={styles.detailTwo} src={`/beverages/${drink.second}-detail.webp`} width={120} height={120} alt="" unoptimized />
              </>}
              <div className={styles.vessel} data-vessel>
                <Image src={`/beverages/${drink.id}-thumb.webp`} width={92} height={92} alt="" className={styles.underlay} unoptimized />
                {near && artwork.includes(index) && <picture>
                  <source media="(max-width: 700px)" srcSet={productArt(drink.id, true)} />
                  <Image src={productArt(drink.id, false)} alt={drink.name} width={640} height={640} unoptimized
                    onLoad={event => { const vessel = event.currentTarget.closest<HTMLElement>("[data-vessel]"); if (vessel) vessel.dataset.decoded = "true"; }} />
                </picture>}
                {drink.id === "classic" && <span className={styles.steam} aria-hidden="true" />}
              </div>
            </div>
            <aside className={styles.notes}>
              <h4>{drink.id === "coconut" ? "Know your coconut" : "Know your tea"}</h4>
              <dl>
                <div><dt>Proposed ingredients</dt><dd>{drink.ingredients}</dd></div>
                <div><dt>Flavour profile</dt><dd>{drink.flavour}</dd></div>
                <div><dt>Serving style</dt><dd>{drink.serving}</dd></div>
              </dl>
            </aside>
          </article>
        ))}
      </div>
      <div className={styles.controls}>
        <div className={styles.arrows}>
          <button type="button" aria-label="Previous beverage" onClick={() => step(-1)}>←</button>
          <button type="button" aria-label="Next beverage" onClick={() => step(1)}>→</button>
        </div>
        <div className={styles.thumbnails} role="group" aria-label="Choose a beverage">
          {collection.map((item, index) => (
            <button key={item.id} type="button" aria-label={item.name} aria-pressed={active === index} onClick={() => select(index)}>
              <Image src={`/beverages/${item.id}-thumb.webp`} width={54} height={54} alt="" unoptimized />
              <span>{item.word}</span>
            </button>
          ))}
        </div>
        <div className={styles.playback}>
          <div className={styles.progress} aria-hidden="true"><span ref={meter} /></div>
          <button type="button" aria-pressed={paused || reduced} disabled={reduced}
            aria-label={reduced ? "Reduced motion enabled" : paused ? "Play automatic switching" : "Pause automatic switching"}
            onClick={() => setPaused(value => !value)}>
            {reduced ? "Manual" : paused ? "Play" : "Pause"}
          </button>
        </div>
      </div>
      <noscript><p>{collection.map(item => item.name).join(" · ")}</p></noscript>
    </section>
  );
}
