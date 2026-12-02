"use client";

import Image from "next/image";
import { useRef } from "react";
import styles from "./sections.module.css";

export function CafeExperience() {
  const sectionRef = useRef<HTMLElement>(null);

  return (
    <section
      id="cafe-experience"
      ref={sectionRef}
      className={styles.cafeSection}
      data-dark-surface="true"
      aria-labelledby="cafe-experience-title"
    >
      <svg className={styles.sectionCurveTop} viewBox="0 0 1440 80" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 0H1440V28C1120 74 480 68 0 18V0Z" fill="#f5e8d2" />
      </svg>
      <span className={styles.cafeLeafBridge} data-film-layer="cafe-leaf-bridge" aria-hidden="true" />
      <div className={styles.sectionWrap}>
        <div className={styles.cafeLayout} data-film-layer="cafe-room">
          <div className={styles.cafeIntro} data-film-layer="cafe-intro">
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

          <figure className={styles.cafeFrame} data-film-layer="cafe-photo">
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
