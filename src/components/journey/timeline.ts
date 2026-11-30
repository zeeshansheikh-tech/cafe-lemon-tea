import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ingredients, scenes } from "./story";

// Source frames 103–404 at 24 fps. Each marker maps scroll distance to a photographic event.
const filmMarkers = [
  [22, 103], [23, 107], [26.5, 123], [31, 135], [34, 151], [39.5, 183],
  [41, 187], [44, 198], [50, 251], [53, 277], [60, 287], [68, 333],
  [76, 379], [83, 403],
] as const;

export function mountJourney(track: HTMLElement, film: HTMLVideoElement) {
  gsap.registerPlugin(ScrollTrigger);
  const find = <T extends HTMLElement = HTMLElement>(selector: string) => track.querySelector<T>(selector)!;
  const layer = (name: string) => find(`[data-layer="${name}"]`);
  const shot = (name: string) => find(`[data-shot="${name}"]`);
  const stage = find("[data-stage]");
  const frame = shot("frame");
  const fruitAnchor = find("[data-fruit-anchor]");
  const caption = (start: number) => find(`[data-caption="${start}"]`);
  const title = find("[data-scene-title]");
  const discover = find<HTMLAnchorElement>("[data-discover]");
  const discoverLabel = find("[data-discover-label]");
  const clock = { frame: 103 };
  let wantedTime = 0;
  let sceneIndex = -1;
  let trigger: ScrollTrigger;

  // Keep one native seek in flight. A fast reversal supersedes the queued destination.
  const seek = () => {
    if (film.readyState >= 1 && !film.seeking && Math.abs(film.currentTime - wantedTime) > .015) {
      film.currentTime = wantedTime;
    }
  };
  film.addEventListener("seeked", seek);

  function landing(axis: "x" | "y") {
    const plane = frame.getBoundingClientRect();
    const fruit = fruitAnchor.getBoundingClientRect();
    return axis === "x"
      ? plane.left + plane.width * .5 - fruit.left - fruit.width / 2
      : plane.top + plane.height * .561 - fruit.top - fruit.height / 2;
  }
  const portrait = () => matchMedia("(max-aspect-ratio: 1/1)").matches;
  const shift = (fraction: number) => () => portrait() ? 0 : stage.clientWidth * fraction;
  const ctx = gsap.context(() => {
    const tl = gsap.timeline({ paused: true, defaults: { ease: "sine.inOut" } });
    for (const scene of scenes) tl.addLabel(scene.title, scene.start);
    // A final hold makes the timeline's coordinate system exactly 0–100.
    tl.to({}, { duration: 100 }, 0);

    tl.to(layer("headline"), { opacity: 0, yPercent: -12, duration: 5 }, 8)
      .to(layer("halo"), { opacity: 0, scale: 1.07, duration: 4.6 }, 8.4)
      .to(layer("finished-cup"), { opacity: 0, yPercent: 30, duration: 5.8 }, 8.6)
      .to(layer("foreground-citrus"), { opacity: 0, xPercent: -18, yPercent: 18, duration: 5 }, 9)
      .to(layer("near-leaves"), { opacity: 0, xPercent: 15, duration: 4.8 }, 9.2)
      .to(layer("stone"), { opacity: 0, yPercent: 32, duration: 5 }, 10)
      .to(layer("daylight"), { opacity: 0, duration: 6 }, 9)
      .to(layer("branch"), { opacity: 0, yPercent: -32, duration: 5.5 }, 16.3);

    tl.to(layer("hanging-lemon"), {
      x: () => landing("x"), y: () => landing("y"), rotation: -89,
      scale: () => frame.clientWidth * .274 / fruitAnchor.offsetHeight,
      duration: 7.2, ease: "power1.inOut",
    }, 15)
      .to(shot("plate"), { opacity: 1, duration: 1.8 }, 21.4)
      .to(shot("surround"), { opacity: 1, duration: 1.8 }, 21.4)
      .to(shot("tabletop"), { opacity: 1, duration: 6 }, 31)
      .to(layer("hanging-lemon"), { opacity: 0, duration: 1.6 }, 21.6);

    for (let i = 1; i < filmMarkers.length; i++) {
      const [at, frameNumber] = filmMarkers[i];
      const previous = filmMarkers[i - 1][0];
      tl.to(clock, { frame: frameNumber, duration: at - previous, ease: "none" }, previous);
    }

    const camera = shot("camera");
    tl.to(camera, { x: shift(.115), duration: 5 }, 29)
      .to(camera, { x: shift(-.135), y: () => stage.clientHeight * .045, scale: .78, duration: 5 }, 39)
      .to(camera, { x: shift(-.02), y: 0, scale: 1.025, duration: 6 }, 53)
      .to(camera, { x: shift(.12), duration: 4 }, 58)
      .to(camera, { x: shift(-.13), duration: 4 }, 66.3)
      .to(camera, { x: 0, scale: .94, duration: 7 }, 75)
      .to(camera, { x: shift(.16), scale: .91, duration: 9 }, 83);
    tl.fromTo(shot("pot"), { autoAlpha: 0, xPercent: 18, yPercent: -30, rotation: 8 },
      { autoAlpha: 1, xPercent: 0, yPercent: 0, rotation: 0, duration: 2.3 }, 40.6)
      .to(shot("pot"), { autoAlpha: 0, xPercent: 22, yPercent: -32, rotation: 10, duration: 1.7 }, 53.3);

    for (const item of ingredients) {
      tl.fromTo(caption(item.start), { autoAlpha: 0, y: 12 },
        { autoAlpha: 1, y: 0, duration: 1.45 }, item.start)
        .to(caption(item.start), { autoAlpha: 0, y: -8, duration: 1.25 }, item.end - 1.25);
    }
    tl.to(shot("night"), { opacity: 1, duration: 2 }, 81)
      .to(shot("surround"), { opacity: 0, duration: 9 }, 83)
      .to(track.querySelectorAll("[data-chrome]"), {
        backgroundColor: "#151511", color: "#fff9ef", borderColor: "#504632", duration: 9,
      }, 83)
      .to(shot("grade"), { opacity: 1, duration: 9 }, 83)
      .fromTo(shot("signature"), { autoAlpha: 0, y: 12 },
        { autoAlpha: 1, y: 0, duration: 3.5 }, 92);

    function render() {
      const progress = tl.time();
      wantedTime = (Math.round(clock.frame) - 103) / 24;
      seek();
      track.style.setProperty("--journey-progress", String(progress / 100));
      let current = scenes.length - 1;
      while (current > 0 && progress < scenes[current].start) current--;
      if (current === sceneIndex) return;
      sceneIndex = current;
      if (current > 0) track.dataset.travelling = "true";
      else delete track.dataset.travelling;
      const final = current === scenes.length - 1;
      title.textContent = current === 0 ? "Health is wealth." : scenes[current].title;
      discoverLabel.textContent = current === 0 ? "Scroll to discover" : final ? "Beverage menu" : "Next scene";
      for (const item of ingredients) caption(item.start).setAttribute("aria-hidden", String(scenes[current].start !== item.start));
      shot("signature").setAttribute("aria-hidden", String(!final));
    }
    tl.eventCallback("onUpdate", render);
    trigger = ScrollTrigger.create({
      trigger: track, start: "top top",
      end: () => "+=" + (track.offsetHeight - find("[data-viewport]").offsetHeight),
      animation: tl, scrub: true, invalidateOnRefresh: true,
    });
    render();
  }, track);

  function advance(event: MouseEvent) {
    event.preventDefault();
    if (sceneIndex === scenes.length - 1) {
      document.getElementById("beverage-menu")?.scrollIntoView();
      return;
    }
    const next = scenes[Math.max(0, sceneIndex + 1)].start + 1.8;
    window.scrollTo({ top: trigger.start + (trigger.end - trigger.start) * next / 100, behavior: "smooth" });
  }
  discover.addEventListener("click", advance);
  return () => {
    discover.removeEventListener("click", advance);
    film.removeEventListener("seeked", seek);
    ctx.revert();
    delete track.dataset.travelling;
    track.style.removeProperty("--journey-progress");
    title.textContent = "Health is wealth.";
    discoverLabel.textContent = "Scroll to discover";
  };
}
