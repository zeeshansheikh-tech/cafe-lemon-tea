import Image from "next/image";
import styles from "./sections.module.css";

export function OurStory() {
  return (
    <section id="our-story" className={styles.storySection} aria-labelledby="our-story-title">
      <div className={styles.sectionWrap}>
        <div className={styles.storyGrid}>
          <div className={styles.storyText} data-film-layer="story-type">
            <span className={styles.eyebrow}>Our Story & Philosophy</span>
            <h2 id="our-story-title">Good moments begin with a fresh squeeze.</h2>
            <p className={styles.storyLead}>
              Simple rituals, clear glass and bright citrus pressed to order.
            </p>
            <p>
              Cafe Lemon Tea began with an appreciation for an uncomplicated cup: freshly brewed
              tea poured warm over bright lemon juice, finished with whole spice, ginger, floral
              honey or crisp garden mint.
            </p>
            <p>
              Every pour is designed to slow the day down for a few unhurried minutes — sunlit
              warmth, clean flavour and natural refreshment guided by one quiet belief:
              <em> Health is wealth.</em>
            </p>
            <div className={styles.storyPillars}>
              <div>
                <h3>Pressed fresh</h3>
                <p>Bright citrus squeezed just before the tea meets the glass.</p>
              </div>
              <div>
                <h3>Measured calm</h3>
                <p>Comfortable café pauses built around clarity, aroma and light.</p>
              </div>
            </div>
          </div>

          <div className={styles.storyVisual} aria-hidden="true">
            <div className={styles.storyWall} data-film-layer="story-out">
              <div className={styles.storyCup} data-film-layer="story-cup">
                <Image src="/hero/cup.webp" width={616} height={327} alt="" unoptimized />
              </div>
              <div className={styles.storyCitrus} data-film-layer="story-citrus">
                <Image src="/hero/citrus.webp" width={499} height={337} alt="" unoptimized />
              </div>
              <div className={styles.storyStone} data-film-layer="story-stone">
                <Image src="/hero/stone-small.webp" width={800} height={176} alt="" unoptimized />
              </div>
            </div>
            <p className={styles.storyCaption}>
              Natural daylight, warm amber tea and freshly cut lemon — the signature ritual.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
