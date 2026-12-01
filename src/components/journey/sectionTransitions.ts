import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

type Move = [selector: string, edge: gsap.TweenVars, outgoing?: boolean];
const layer = (name: string) => `[data-film-layer="${name}"]`;

// Hero/preparation and tea/coconut already own their scrubbed timelines. These eight
// boundaries use native document travel and animate different layers from those timelines.
const boundaries: [string, Move[]][] = [
  ["#beverage-menu", [
    ['[data-shot="signature"] h2, [data-shot="signature"] a', {yPercent:-18,opacity:.12}, true],
    [layer("tea-arrival"), {yPercent:-9,scale:.87}],
  ]],
  ["#digital-menu", [[layer("coconut-exit"), {yPercent:-6,scale:.95},true], [layer("menu-heading"), {xPercent:-5,y:28}]]],
  ["#offers", [[layer("menu-list"), {y:-24},true], [layer("offer-ribbon"), {rotation:-7,scaleX:.65,transformOrigin:"left center"}], [layer("offer-emblem"), {scale:.84,y:28}], [layer("offer-seal"),{rotation:16,y:18}]]],
  ["#franchise", [[layer("offer-out"), {y:-20},true], [layer("storefront"), {scale:1.09,transformOrigin:"70% 44%"}], [layer("franchise-title"),{x:-28}], [layer("franchise-benefits"),{y:24}]]],
  ["#our-story", [[layer("franchise-foreground"),{xPercent:-18,rotation:-6},true], [layer("story-type"),{y:24}], [layer("story-cup"),{xPercent:9,scale:.93}], [layer("story-citrus"),{xPercent:-18,rotation:-6}]]],
  ["#cafe-experience", [[layer("story-out"),{scale:1.055},true], [layer("cafe-photo"),{scale:1.06,transformOrigin:"65% 50%"}], [layer("cafe-intro"),{x:24}]]],
  ["#visit-us", [[layer("cafe-room"),{scale:.96},true], [layer("visit-heading"),{y:29}], [layer("visit-grid"),{x:20}]]],
  ["#site-footer", [[layer("footer-type"),{y:26}], [layer("footer-leaf"),{rotation:-17,xPercent:-18}]]],
];

export function mountSectionTransitions() {
  gsap.registerPlugin(ScrollTrigger);
  const media = gsap.matchMedia();
  media.add("(prefers-reduced-motion: no-preference)", () => {
    for (const [trigger, moves] of boundaries) {
      const timeline = gsap.timeline({defaults:{ease:"none",duration:1},scrollTrigger:{
        trigger,start:"top bottom",end:"clamp(top 12%)",scrub:true,invalidateOnRefresh:true,
      }});
      for (const [selector, vars, outgoing] of moves) {
        if (outgoing) timeline.to(selector,vars,0);
        else timeline.from(selector,vars,0);
      }
    }
  });
  return () => media.revert();
}
