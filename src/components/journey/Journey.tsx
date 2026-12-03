"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { mountSectionTransitions } from "./sectionTransitions";
import { SiteNavigation } from "./SiteNavigation";
import { mountJourney } from "./timeline";
import { ingredients } from "./story";
import { BeverageShowcase } from "../showcase/BeverageShowcase";
import { DigitalMenu } from "../sections/DigitalMenu";
import { OfferSection } from "../sections/OfferSection";
import { FranchiseSection } from "../sections/FranchiseSection";
import { OurStory } from "../sections/OurStory";
import { CafeExperience } from "../sections/CafeExperience";
import { VisitContact } from "../sections/VisitContact";
import { SiteFooter } from "../sections/SiteFooter";
import styles from "./journey.module.css";

export function Journey({ children }: { children: ReactNode }) {
  const [paused, setPaused] = useState(false);
  const [ambient, setAmbient] = useState(false);
  const root = useRef<HTMLElement>(null);

  useEffect(() => mountSectionTransitions(), []);

  useEffect(() => {
    if (!root.current) return;
    const track = root.current;
    const video = track.querySelector<HTMLVideoElement>("[data-film]")!;
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    let dispose: (() => void) | undefined;

    function stop() {
      dispose?.();
      dispose = undefined;
      delete track.dataset.enhanced;
    }
    function activate() {
      if (preference.matches || dispose || video.readyState < 2) return;
      track.dataset.enhanced = "true";
      dispose = mountJourney(track, video);
      const hash = window.location.hash.slice(1);
      if (hash && hash !== "home") {
        const target = document.getElementById(hash);
        if (target) {
          requestAnimationFrame(() => {
            window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY, behavior: "instant" });
          });
        }
      }
    }
    function configure() {
      stop();
      if (preference.matches || !video.canPlayType("video/mp4")) return;
      const small = matchMedia("(max-width: 700px)").matches;
      const file = small ? "/journey/preparation-small.mp4?take=94659f0" : "/journey/preparation.mp4?take=94659f0";
      if (video.getAttribute("src") !== file) {
        video.preload = "auto";
        video.src = file;
      }
      activate();
    }
    video.addEventListener("loadeddata", activate);
    video.addEventListener("canplay", activate);
    video.addEventListener("error", stop);
    preference.addEventListener("change", configure);
    configure();
    return () => {
      video.removeEventListener("loadeddata", activate);
      video.removeEventListener("canplay", activate);
      video.removeEventListener("error", stop);
      preference.removeEventListener("change", configure);
      stop();
      video.removeAttribute("src");
      video.load();
    };
  }, []);

  return (
    <main id="home" data-ambient-paused={ambient}>
      <SiteNavigation paused={paused} togglePause={() => setPaused(v => !v)} ambient={ambient} toggleAmbient={() => setAmbient(v => !v)} />
      <a className={styles.skip} href="#beverage-menu">Skip to beverage menu</a>
      <section ref={root} className={styles.track} aria-label="The preparation journey">
        {children}
      </section>
      <section id="preparation-story" className={styles.reading} aria-labelledby="story-title">
        <h2 id="story-title">Preparing lemon tea</h2>
        <p>A ripe lemon falls from its branch and opens to reveal its bright pulp.</p>
        <ol>{ingredients.map((item) => <li key={item.start}><strong>{item.title}</strong> {item.copy}</li>)}</ol>
        <p>The liquid settles. Steam rises as the glass catches the gold light. <em>Health is wealth.</em></p>
        <a href="#beverage-menu">Explore the beverage menu ↓</a>
      </section>
      <BeverageShowcase paused={paused} />
      <DigitalMenu />
      <OfferSection />
      <FranchiseSection />
      <OurStory />
      <CafeExperience />
      <VisitContact />
      <SiteFooter />
    </main>
  );
}
