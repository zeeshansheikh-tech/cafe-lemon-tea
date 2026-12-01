import Image from "next/image";
import styles from "./hero.module.css";
import { Preparation } from "../journey/Preparation";

const assets = {
  branch: [706, 303],
  lemon: [247, 362],
  cup: [616, 327],
  stone: [1600, 351],
  citrus: [499, 337],
  sprig: [523, 295],
} as const;

function Cutout({ asset }: { asset: keyof typeof assets }) {
  const [width, height] = assets[asset];
  return (
    <Image
      src={`/hero/${asset}.webp`}
      width={width}
      height={height}
      alt=""
      draggable={false}
      loading="eager"
      fetchPriority={asset === "cup" ? "high" : "auto"}
      unoptimized
    />
  );
}

function Steam() {
  return (
    <svg className={styles.steam} viewBox="0 0 120 180" aria-hidden="true">
      <defs>
        <filter id="diffuse-steam" x="-60%" y="-30%" width="220%" height="170%">
          <feGaussianBlur stdDeviation="3.4" />
        </filter>
        <linearGradient id="steam-density" x1="0" y1="1" x2="0.12" y2="0" gradientUnits="objectBoundingBox">
          <stop stopColor="white" stopOpacity="0" />
          <stop offset=".25" stopColor="white" stopOpacity=".72" />
          <stop offset=".63" stopColor="white" stopOpacity=".55" />
          <stop offset="1" stopColor="white" stopOpacity="0" />
        </linearGradient>
      </defs>
      <g fill="url(#steam-density)" filter="url(#diffuse-steam)">
        <path d="M45 180C77 141 17 127 56 88S101 49 64 0C116 48 98 61 66 94S78 151 45 180Z" />
        <path d="M61 180C22 143 98 111 68 78S25 42 48 13C31 49 68 54 80 83S36 143 61 180Z" />
      </g>
    </svg>
  );
}

export function OpeningHero() {
  return (
    <div className={styles.hero} data-viewport>
      <header className={styles.header} data-chrome>
        <a href="#home" className={styles.brand} aria-label="Cafe Lemon Tea home">
          <Image src="/hero/brand.webp" width={44} height={44} alt="" unoptimized />
          <span>Cafe Lemon Tea</span>
        </a>
        <nav aria-label="Primary navigation">
          <a href="#home" aria-current="page">Home</a>
          <a href="#digital-menu">Menu</a>
          <a href="#offers">Offers</a>
          <a href="#franchise">Franchise</a>
          <a href="#our-story">Our Story</a>
          <a href="#visit-us">Visit Us</a>
        </nav>
      </header>

      <section className={styles.stage} aria-label="Cafe Lemon Tea preparation" data-stage>
        <div className={styles.light} data-layer="daylight" aria-hidden="true" />
        <div className={styles.composition}>
          <div className={styles.arc} data-layer="halo" aria-hidden="true" />
          <h1 id="hero-title" className={styles.title} data-layer="headline">
            <span className={styles.cafe}>Cafe</span>{" "}
            <span className={styles.name}>Lemon</span>{" "}
            <span className={styles.tea}>Tea</span>
          </h1>
          <div className={styles.bough} aria-hidden="true">
            <div className={styles.branch} data-layer="branch"><Cutout asset="branch" /></div>
            <div className={styles.fruit} data-fruit-anchor><div data-layer="hanging-lemon"><Cutout asset="lemon" /></div></div>
          </div>
          <picture className={styles.stone} data-layer="stone">
            <source media="(max-width: 660px)" srcSet="/hero/stone-small.webp" />
            <Cutout asset="stone" />
          </picture>
          <div className={styles.cup} data-layer="finished-cup" role="img" aria-label="Golden lemon tea and fresh mint in a clear glass cup on sunlit stone">
            <Steam />
            <Cutout asset="cup" />
          </div>
          <div className={styles.citrus} data-layer="foreground-citrus" aria-hidden="true"><Cutout asset="citrus" /></div>
          <div className={styles.sprig} data-layer="near-leaves" aria-hidden="true"><Cutout asset="sprig" /></div>
        </div>
        <Preparation />
      </section>

      <div className={styles.rail} data-chrome>
        <p className={styles.tagline} data-scene-title>Health is wealth.</p>
        <a className={styles.discover} href="#preparation-story" data-discover>
          <span aria-hidden="true" className={styles.arrow}>↓</span>
          <span data-discover-label>Scroll to discover</span>
        </a>
        <a className={styles.skipFilm} href="#beverage-menu">Skip journey ↓</a>
        <a className={styles.backTop} href="#home">Back to top ↑</a>
        <label className={styles.motion}>
          <input type="checkbox" aria-label="Pause ambient motion" />
          <span className={styles.motionIcon} aria-hidden="true" />
          <span className={styles.pause}>Pause motion</span>
          <span className={styles.resume}>Resume motion</span>
        </label>
      </div>
    </div>
  );
}
