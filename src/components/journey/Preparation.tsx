import Image from "next/image";
import { ingredients } from "./story";
import styles from "./journey.module.css";

export function Preparation() {
  return (
    <div className={styles.preparation} data-preparation>
      <div className={styles.night} data-shot="night" />
      <div className={styles.frame} data-shot="frame" aria-hidden="true">
        <div className={styles.camera} data-shot="camera">
          <div className={styles.surround} data-shot="surround">
            <div className={styles.tabletop} data-shot="tabletop" />
          </div>
          <div className={styles.plate} data-shot="plate">
            <video muted playsInline preload="none" poster="/journey/lemon-study.webp" data-film />
          </div>
          <div className={styles.curtain} data-shot="curtain" />
          <div className={styles.studioGlow} data-shot="glow" />
          <Image className={styles.grade} src="/journey/signature.webp" alt="" width={1440} height={810} unoptimized data-shot="grade" />
          <div className={styles.pot} data-shot="pot">
            <Image src="/journey/pouring-pot.webp" width={510} height={340} alt="" unoptimized />
          </div>
        </div>
      </div>
      {ingredients.map(({ start, side, title, heading, copy }) => (
        <div key={start} className={styles.caption} data-caption={start} data-side={side} aria-hidden="true">
          <span className={styles.identifier}>{title}</span>
          <h2>{heading}</h2>
          <p>{copy}</p>
        </div>
      ))}
      <div className={styles.signature} data-shot="signature" aria-hidden="true">
        <h2>Health is <em>wealth.</em></h2>
        <a href="#beverage-menu">Explore the beverage menu <span aria-hidden="true">↓</span></a>
      </div>
    </div>
  );
}
