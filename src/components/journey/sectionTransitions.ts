import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

type Move = [selector: string, edge: gsap.TweenVars, outgoing?: boolean];
const layer = (name: string) => `[data-film-layer="${name}"]`;

// Eight natural-scroll boundaries below #beverage-menu: directional depth, botanical sweeps,
// golden-ribbon reveal, architectural pullback, and organic leaf closing (reversible forward/back).
const boundaries: [string, Move[]][] = [
  [
    "#digital-menu",
    [
      [layer("coconut-exit"), { yPercent: 5, scale: 0.955, opacity: 0.55 }, true],
      [layer("menu-leaf-left"), { xPercent: -26, yPercent: -12, rotation: -14, opacity: 0.1 }],
      [layer("menu-leaf-right"), { xPercent: 26, yPercent: -12, rotation: 14, opacity: 0.1 }],
      [layer("menu-heading"), { y: 34, opacity: 0.25 }],
      [layer("menu-rule"), { scaleX: 0.18 }],
    ],
  ],
  [
    "#offers",
    [
      [layer("menu-list"), { y: -22, scale: 0.98, opacity: 0.72 }, true],
      [layer("offer-sheen"), { scaleX: 0.2, opacity: 0 }],
      [layer("offer-light"), { scale: 1.06, y: 20 }],
      [layer("offer-ribbon"), { scaleX: 0.42, rotation: -7, y: -14, opacity: 0.15, transformOrigin: "left center" }],
      [layer("offer-emblem"), { scale: 0.84, y: 30, opacity: 0.2 }],
      [layer("offer-seal"), { rotation: 22, scale: 0.86, y: 20, opacity: 0.15 }],
      [layer("offer-plan"), { y: 22, opacity: 0.2 }],
    ],
  ],
  [
    "#franchise",
    [
      [layer("offer-out"), { y: -16, scale: 0.985, opacity: 0.72 }, true],
      [layer("fran-wash"), { opacity: 0 }],
      [layer("fran-botanical-l"), { xPercent: -24, rotation: -12, opacity: 0.15 }],
      [layer("fran-botanical-r"), { xPercent: 24, rotation: 12, opacity: 0.15 }],
      [layer("storefront"), { scale: 1.09, y: 18, transformOrigin: "68% 42%" }],
      [layer("franchise-title"), { x: -26, opacity: 0.25 }],
      [layer("franchise-benefits"), { y: 28, opacity: 0.35 }],
    ],
  ],
  [
    "#our-story",
    [
      [layer("storefront"), { xPercent: -5, scale: 1.02 }, true],
      [layer("franchise-foreground"), { xPercent: -20, rotation: -6 }, true],
      [layer("story-type"), { y: 28, opacity: 0.3 }],
      [layer("story-out"), { scale: 1.06 }],
      [layer("story-stone"), { y: 18 }],
      [layer("story-cup"), { xPercent: 10, y: 12, scale: 0.93 }],
      [layer("story-citrus"), { xPercent: -16, rotation: -6 }],
    ],
  ],
  [
    "#cafe-experience",
    [
      [layer("story-out"), { scale: 1.06, opacity: 0.72 }, true],
      [layer("cafe-leaf-bridge"), { xPercent: 22, yPercent: -14, rotation: 14, opacity: 0 }],
      [layer("cafe-photo"), { scale: 1.08, y: 18, transformOrigin: "62% 50%" }],
      [layer("cafe-intro"), { x: 26, opacity: 0.25 }],
    ],
  ],
  [
    "#visit-us",
    [
      [layer("cafe-room"), { scale: 0.94, y: -16, opacity: 0.76 }, true],
      [layer("visit-map-lines"), { scale: 1.12, opacity: 0 }],
      [layer("visit-heading"), { y: 26, opacity: 0.25 }],
      [layer("visit-grid"), { y: 22, x: 18, opacity: 0.35 }],
    ],
  ],
  [
    "#site-footer",
    [
      [layer("visit-grid"), { y: -12, opacity: 0.8 }, true],
      [layer("footer-type"), { y: 24, opacity: 0.25 }],
      [layer("footer-leaf"), { rotation: -18, xPercent: 18, opacity: 0 }],
      [layer("footer-leaf-left"), { rotation: 14, xPercent: -18, opacity: 0 }],
    ],
  ],
];

// Owner-approved static faded section layout: keep animated boundary code preserved for future activation.
const ENABLE_ANIMATED_SECTION_BOUNDARIES = false;

export function mountSectionTransitions() {
  if (!ENABLE_ANIMATED_SECTION_BOUNDARIES) {
    return () => {};
  }

  gsap.registerPlugin(ScrollTrigger);
  const media = gsap.matchMedia();

  media.add("(prefers-reduced-motion: no-preference)", () => {
    // 1. Coordinated in-place morph: Preparation Scene 12 ("Health is wealth." studio cup) -> Tea Showcase
    const wrapEl = document.getElementById("beverage-menu");
    const prepHold = document.querySelector<HTMLElement>(layer("prep-hold"));
    const teaStage = document.querySelector<HTMLElement>(layer("tea-arrival-stage"));
    const teaBg = document.querySelector<HTMLElement>(layer("tea-arrival-bg"));
    const teaVessel = document.querySelector<HTMLElement>(layer("tea-arrival-vessel"));
    const prepCam = document.querySelector<HTMLElement>(layer("prep-camera"));
    const prepSig = document.querySelector<HTMLElement>(layer("prep-signature"));
    const stageEl = document.querySelector<HTMLElement>("[data-stage]");

    if (wrapEl && prepHold && teaStage && teaBg && teaVessel && prepCam && prepSig) {
      const vpHeight = () => prepHold.offsetHeight || window.innerHeight;
      const portrait = () => matchMedia("(max-aspect-ratio: 1/1)").matches;

      const morphTl = gsap.timeline({
        paused: true,
        defaults: { ease: "none" },
      });

      morphTl
        .fromTo(prepHold, { y: 0 }, { y: () => vpHeight(), duration: 1 }, 0)
        .fromTo(teaStage, { y: () => -vpHeight() }, { y: 0, duration: 1 }, 0)
        .fromTo(
          prepSig,
          { opacity: 1, y: 0 },
          { opacity: 0, y: 10, duration: 0.32, ease: "power2.in" },
          0.02
        )
        .fromTo(
          prepCam,
          { x: 0, y: 0, scale: 1 },
          {
            x: () => (portrait() ? 0 : -(stageEl?.clientWidth || 1440) * 0.142),
            y: () => (portrait() ? -(stageEl?.clientHeight || 844) * 0.145 : -(stageEl?.clientHeight || 900) * 0.088),
            scale: () => (portrait() ? 0.92 : 0.89),
            duration: 0.48,
            ease: "power2.inOut",
          },
          0
        )
        .fromTo(teaVessel, { opacity: 0, scale: 0.96 }, { opacity: 1, scale: 1, duration: 0.36, ease: "power2.out" }, 0.2)
        .fromTo(teaBg, { opacity: 0 }, { opacity: 1, duration: 0.5, ease: "power2.inOut" }, 0.22)
        .fromTo(
          `#beverage-menu ${layer("tea-arrival-copy")}`,
          { opacity: 0, y: 14 },
          { opacity: 1, y: 0, duration: 0.32, ease: "power2.out" },
          0.58
        )
        .to(prepHold, { opacity: 0, pointerEvents: "none", duration: 0.14 }, 0.86);

      const syncArrivalState = (progress: number) => {
        const settled = progress >= 0.96 || progress <= 0.001;
        wrapEl.dataset.arrival = progress < 0.96 && progress > 0.001 ? "morphing" : settled && progress >= 0.96 ? "settled" : "idle";
        teaStage.style.pointerEvents = progress >= 0.85 ? "auto" : "none";
      };

      ScrollTrigger.create({
        trigger: wrapEl,
        start: "top bottom",
        end: "top top",
        scrub: true,
        invalidateOnRefresh: true,
        animation: morphTl,
        onUpdate: (self) => syncArrivalState(self.progress),
        onRefresh: (self) => syncArrivalState(self.progress),
      });
    }

    // 2. Remaining natural-scroll cinematic boundaries
    for (const [trigger, moves] of boundaries) {
      const timeline = gsap.timeline({
        defaults: { ease: "none", duration: 1 },
        scrollTrigger: {
          trigger,
          start: "top bottom",
          end: "clamp(top 14%)",
          scrub: true,
          invalidateOnRefresh: true,
        },
      });
      for (const [selector, vars, outgoing] of moves) {
        if (outgoing) timeline.to(selector, vars, 0);
        else timeline.from(selector, vars, 0);
      }
    }
  });

  return () => media.revert();
}
