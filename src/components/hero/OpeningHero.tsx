import Image from "next/image";
import styles from "./hero.module.css";
import { Preparation } from "../journey/Preparation";

const assets = {
  branch: [706, 303],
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
      unoptimized
    />
  );
}

const heroPhotos = {
  cup: {
    src: "/hero/cup-sunlit.webp", width: 1721, height: 914,
    candidates: "/hero/cup-sunlit-small.webp 840w, /hero/cup-sunlit.webp 1721w",
    sizes: "(max-aspect-ratio: 1/1) 81vw, 39.5vw",
  },
  citrus: {
    src: "/hero/citrus-sunlit.webp", width: 1200, height: 811,
    candidates: "/hero/citrus-sunlit-small.webp 540w, /hero/citrus-sunlit.webp 1200w",
    sizes: "(max-aspect-ratio: 1/1) 45vw, 23.4vw",
  },
  stone: {
    src: "/hero/stone-sunlit.webp", width: 2151, height: 472,
    candidates: "/hero/stone-small.webp 800w, /hero/stone.webp 1600w, /hero/stone-sunlit.webp 2151w",
    sizes: "(max-aspect-ratio: 1/1) 151vw, 94vw",
  },
} as const;

function HeroPhoto({ asset }: { asset: keyof typeof heroPhotos }) {
  const { src, width, height, candidates, sizes } = heroPhotos[asset];
  return (
    <picture>
      <source type="image/webp" srcSet={candidates} sizes={sizes} />
      <Image src={src} width={width} height={height} alt="" draggable={false}
        loading="eager" fetchPriority={asset === "cup" ? "high" : "auto"} unoptimized />
    </picture>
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
    <div className={styles.hero} data-viewport data-film-layer="prep-hold">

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
            <div className={styles.fruit} data-fruit-anchor>
              <div data-layer="hanging-lemon">
                <picture>
                  <source media="(max-width: 700px)" srcSet="/hero/filmed-lemon-small.webp" />
                  <Image src="/hero/filmed-lemon.webp" width={290} height={355} alt=""
                    draggable={false} loading="eager" unoptimized data-fruit-sway="" />
                </picture>
              </div>
            </div>
          </div>
          <div className={styles.stone} data-layer="stone"><HeroPhoto asset="stone" /></div>
          <div className={styles.cup} data-layer="finished-cup" role="img" aria-label="Golden lemon tea and fresh mint in a clear glass cup on sunlit stone">
            <Steam />
            <HeroPhoto asset="cup" />
          </div>
          <div className={styles.citrus} data-layer="foreground-citrus" aria-hidden="true"><HeroPhoto asset="citrus" /></div>
          <div className={styles.sprig} data-layer="near-leaves" aria-hidden="true"><Cutout asset="sprig" /></div>
        </div>
        <Preparation />
      </section>

    </div>
  );
}
