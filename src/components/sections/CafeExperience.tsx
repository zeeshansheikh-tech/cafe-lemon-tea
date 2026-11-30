"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";
import { useEffect, useRef } from "react";
import styles from "./sections.module.css";

export function CafeExperience() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.fromTo(
        el.querySelectorAll("[data-reveal]"),
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.75,
          stagger: 0.1,
          ease: "power2.out",
          scrollTrigger: {
            trigger: el,
            start: "top 78%",
            once: true,
          },
        }
      );
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section
      id="cafe-experience"
      ref={sectionRef}
      className={styles.cafeSection}
      aria-labelledby="cafe-experience-title"
    >
      <div className={styles.sectionWrap}>
        <div className={styles.cafeLayout}>
          <div className={styles.cafeIntro} data-reveal>
            <span className={styles.eyebrow}>Café Experience</span>
            <h2 id="cafe-experience-title">Sunlit stone, warm timber, quiet citrus calm.</h2>
            <p>
              Designed around morning daylight, porous travertine, pale oak surfaces and botanical
              greenery — a welcoming setting where tea and fresh coconut water are prepared in plain
              sight.
            </p>
            <ul className={styles.cafeDetails}>
              <li>
                <strong>Daylit warmth</strong>
                <span>Limewash walls and dappled citrus foliage shadows.</span>
              </li>
              <li>
                <strong>Natural materials</strong>
                <span>Raw travertine counters, warm oak tables and clear glassware.</span>
              </li>
              <li>
                <strong>Open preparation</strong>
                <span>Fresh citrus squeezed and steeped to order.</span>
              </li>
            </ul>
          </div>

          <figure className={styles.cafeFrame} data-reveal>
            <picture>
              <source media="(max-width: 700px)" srcSet="/cafe/experience-mobile.webp" />
              <Image
                src="/cafe/experience.webp"
                width={1600}
                height={900}
                alt="Conceptual sunlit café corner with travertine counter, light oak table, potted lemon tree and a glass cup of golden lemon tea"
                unoptimized
              />
            </picture>
            <figcaption>
              Conceptual café interior — art-direction study pending finalised venue photography.
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
