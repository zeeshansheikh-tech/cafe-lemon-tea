import Image from "next/image";
import type { RefObject } from "react";
import { coconutDrink, productArt } from "./collection";
import styles from "./showcase.module.css";

type CoconutStageProps = {
  layerRef: RefObject<HTMLDivElement | null>;
  bgRef: RefObject<HTMLDivElement | null>;
  canopyLeftRef: RefObject<HTMLDivElement | null>;
  canopyRightRef: RefObject<HTMLDivElement | null>;
  ghostRef: RefObject<HTMLDivElement | null>;
  vesselRef: RefObject<HTMLDivElement | null>;
  detailOneRef: RefObject<HTMLImageElement | null>;
  detailTwoRef: RefObject<HTMLImageElement | null>;
  storyRef: RefObject<HTMLDivElement | null>;
  notesRef: RefObject<HTMLElement | null>;
};

/**
 * Independent Fresh Coconut Water presentation revealed through the
 * scroll-controlled tea-to-coconut transformation (or statically under reduced motion).
 */
export function CoconutStage({
  layerRef,
  bgRef,
  canopyLeftRef,
  canopyRightRef,
  ghostRef,
  vesselRef,
  detailOneRef,
  detailTwoRef,
  storyRef,
  notesRef,
}: CoconutStageProps) {
  return (
    <div
      ref={layerRef}
      className={styles.coconutLayer}
      aria-label="Fresh Coconut Water showcase"
    >
      <div className={styles.coconutBg} aria-hidden="true">
        <div ref={bgRef} className={styles.coconutPortal} />
        <div className={styles.coconutSun} />
        <div ref={canopyLeftRef} className={styles.canopyLeft}>
          <Image src="/hero/sprig.webp" width={523} height={295} alt="" unoptimized />
        </div>
        <div ref={canopyRightRef} className={styles.canopyRight}>
          <Image src="/hero/branch.webp" width={706} height={303} alt="" unoptimized />
        </div>
      </div>

      <div className={styles.coconutInner}>
        <header className={styles.coconutMast}>
          <a href="#home" aria-label="Cafe Lemon Tea home">
            <Image src="/hero/brand.webp" width={33} height={33} alt="" unoptimized />
            Cafe Lemon Tea
          </a>
          <div className={styles.coconutMastLinks}>
            <a href="#beverage-menu" aria-label="Return to Lemon tea collection">← Tea collection</a>
            <a href="#offers">Offers ↓</a>
            <a href="#digital-menu">Full menu ↓</a>
          </div>
        </header>

        <div className={styles.coconutStage}>
          <div ref={ghostRef} className={styles.coconutGhost} aria-hidden="true">
            {coconutDrink.word}
          </div>

          <div ref={storyRef} className={styles.coconutStory}>
            <span className={styles.index}>TROPICAL <i>/</i> SIGNATURE</span>
            <h3>{coconutDrink.name}</h3>
            <p className={styles.lead}>{coconutDrink.lead}</p>
            <p className={styles.copy}>{coconutDrink.copy}</p>
            <div className={styles.coconutActions}>
              <a href="#digital-menu" className={styles.editorialLink}>
                Explore full menu <span aria-hidden="true">↓</span>
              </a>
            </div>
          </div>

          <div className={styles.coconutStill}>
            <Image
              ref={detailOneRef}
              className={styles.coconutDetailOne}
              src="/beverages/coconut-detail.webp"
              width={150}
              height={150}
              alt=""
              unoptimized
            />
            <Image
              ref={detailTwoRef}
              className={styles.coconutDetailTwo}
              src="/beverages/coconut-detail.webp"
              width={120}
              height={120}
              alt=""
              unoptimized
            />
            <div ref={vesselRef} className={styles.coconutVessel}>
              <picture>
                <source media="(max-width: 700px)" srcSet={productArt("coconut", true)} />
                <Image
                  src={productArt("coconut", false)}
                  alt={coconutDrink.name}
                  width={640}
                  height={640}
                  unoptimized
                />
              </picture>
              <span className={styles.dropletGlint} aria-hidden="true" />
            </div>
          </div>

          <aside ref={notesRef} className={styles.coconutNotes}>
            <h4>Know your coconut</h4>
            <dl>
              <div>
                <dt>Proposed ingredients</dt>
                <dd>{coconutDrink.ingredients}</dd>
              </div>
              <div>
                <dt>Flavour profile</dt>
                <dd>{coconutDrink.flavour}</dd>
              </div>
              <div>
                <dt>Serving style</dt>
                <dd>{coconutDrink.serving}</dd>
              </div>
            </dl>
          </aside>
        </div>

        <footer className={styles.coconutFooterRail}>
          <span>Fresh from the shell · Served chilled</span>
          <a href="#digital-menu">Continue to digital menu ↓</a>
        </footer>
      </div>
    </div>
  );
}
