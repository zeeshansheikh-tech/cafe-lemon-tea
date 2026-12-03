import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ingredients, scenes } from "./story";
import { glassHeight } from "./extraction";

// The hero is a clockwise quarter-turn of this exact crop of exposure 103.
const registration = { left: 460, top: 270, width: 355, height: 290 };
const landingTime = 22.3;

// Source frames 103–404 at 24 fps. Each marker maps scroll distance to a photographic event.
const filmMarkers = [
  [landingTime, 103], [23, 107], [26.5, 123], [31, 135], [34, 151], [39.5, 183],
  [41, 187], [44, 198], [50, 251], [53, 276], [56, 285], [57.2, 287], [60, 287],
  [61.5, 290], [68, 333], [76, 379], [83, 403],
] as const;

export function mountJourney(track: HTMLElement, film: HTMLVideoElement) {
  gsap.registerPlugin(ScrollTrigger);
  const find = <T extends HTMLElement = HTMLElement>(selector: string) => track.querySelector<T>(selector)!;
  const layer = (name: string) => find(`[data-layer="${name}"]`);
  const shot = (name: string) => find(`[data-shot="${name}"]`);
  const stage = find("[data-stage]");
  const frame = shot("frame");
  const fruitAnchor = find("[data-fruit-anchor]");
  const fruit = layer("hanging-lemon");
  const landingWall = shot("landing-wall");
  const plate = shot("plate");
  const tabletop = shot("tabletop");
  const caption = (start: number) => find(`[data-caption="${start}"]`);
  const clock = { frame: 103 };
  let wantedTime = 0;
  let sceneIndex = -1;
  let maskFrame = -1;
  let landed = false;
  let filmVisible: boolean | undefined;
  function presentLemon() {
    const requested = Math.floor(wantedTime * 24);
    // On a reversal across the join, keep the registered still until the decoder
    // has caught up. Exactly one layer owns the lemon on every exposure.
    const ready = landed && (requested > 7 || (maskFrame >= 0 && maskFrame <= requested + (requested === 0 ? 0 : 2)));
    if (ready === filmVisible) return;
    filmVisible = ready;
    plate.style.opacity = ready ? "1" : "0";
    fruit.style.visibility = ready ? "hidden" : "";
    landingWall.style.visibility = ready ? "hidden" : "";
  }
  function positionMatte(mediaTime: number) {
    const n = Math.min(301, Math.max(0, Math.floor(mediaTime * 24 + .001)));
    if (n === maskFrame) return;
    maskFrame = n;
    plate.style.maskPosition = `${(n % 16) * 100 / 15}% ${Math.floor(n / 16) * 100 / 18}%`;
    // The panorama spans three frame heights. Match its horizon to the moving filmed slab.
    tabletop.style.transform = `translateY(${(glassHeight(n) / 720 + .446 - .893) * 100 / 3}%)`;
    presentLemon();
  }
  // Update from the decoded exposure even if a fast reversal supersedes a native seek.
  let frameCallback: number | undefined;
  function onFrame(_: number, metadata: VideoFrameCallbackMetadata) {
    positionMatte(metadata.mediaTime);
    frameCallback = film.requestVideoFrameCallback(onFrame);
  }
  if (typeof film.requestVideoFrameCallback === "function") frameCallback = film.requestVideoFrameCallback(onFrame);
  const onSeeked = () => {
    positionMatte(film.currentTime);
    seek();
  };

  // Keep one native seek in flight. A fast reversal supersedes the queued destination.
  const seek = () => {
    if (film.readyState >= 1 && !film.seeking && Math.abs(film.currentTime - wantedTime) > .015) {
      film.currentTime = wantedTime;
    }
  };
  film.addEventListener("seeked", onSeeked);
  positionMatte(film.currentTime);

  const portrait = () => matchMedia("(max-aspect-ratio: 1/1)").matches;
  const shift = (fraction: number) => () => portrait() ? 0 : stage.clientWidth * fraction;

  const ctx = gsap.context(() => {
    const tl = gsap.timeline({ paused: true, defaults: { ease: "sine.inOut" } });
    for (const scene of scenes) tl.addLabel(scene.title, scene.start);
    // A final hold makes the timeline's coordinate system exactly 0–100.
    tl.to({}, { duration: 100 }, 0);

    // Scene 02: Clear the stage smoothly while preserving sunlit wall & botanical shadow continuity
    tl.to(layer("headline"), { opacity: 0, yPercent: -12, duration: 5 }, 8)
      .to(layer("halo"), { opacity: 0, scale: 1.07, duration: 4.6 }, 8.4)
      .to(layer("finished-cup"), { opacity: 0, yPercent: 30, duration: 5.8 }, 8.6)
      .to(layer("foreground-citrus"), { opacity: 0, xPercent: -18, yPercent: 18, duration: 5 }, 9)
      .to(layer("near-leaves"), { opacity: 0, xPercent: 15, duration: 4.8 }, 9.2)
      .to(layer("stone"), { opacity: 0, yPercent: 32, duration: 5 }, 10)
      .to(layer("branch"), { opacity: 0, yPercent: -32, duration: 5.5 }, 16.3);

    // Both the inpainted wall and the falling fruit are from the first film
    // exposure. Fade only the wall. Land the fruit on its recorded crop centre.
    function destination(axis: "x" | "y") {
      const box = frame.getBoundingClientRect();
      const anchor = fruitAnchor.getBoundingClientRect();
      if (axis === "x") {
        return box.left + (registration.left + registration.width / 2) * box.width / 1280
          - anchor.left - anchor.width / 2;
      }
      return box.top + (registration.top + registration.height / 2) * box.height / 720
        - anchor.top - anchor.height / 2;
    }
    tl.to(fruit, {
      x: () => destination("x"), y: () => destination("y"),
      scale: () => registration.height * frame.getBoundingClientRect().width / (1280 * fruitAnchor.getBoundingClientRect().width),
      rotation: -90, "--lemon-attached": 0, transformOrigin: "50% 50%",
      ease: "power1.inOut", duration: landingTime - 15,
    }, 15)
      .to(landingWall, { opacity: 1, duration: landingTime - 17 }, 17)
      .to(tabletop, { opacity: 1, duration: 5.5 }, 34);

    for (let i = 1; i < filmMarkers.length; i++) {
      const [at, frameNumber] = filmMarkers[i];
      const previous = filmMarkers[i - 1][0];
      tl.to(clock, { frame: frameNumber, duration: at - previous, ease: "none" }, previous);
    }

    // Camera framing across scenes
    const camera = shot("camera");
    tl.to(camera, { x: shift(.115), duration: 5 }, 29)
      .to(camera, { x: shift(-.135), y: () => stage.clientHeight * .045, scale: .78, duration: 5 }, 39)
      .to(camera, { x: shift(-.02), y: 0, scale: 1.025, duration: 5.5 }, 53.5)
      .to(camera, { x: shift(.12), duration: 4 }, 58.2)
      .to(camera, { x: shift(-.13), duration: 4 }, 66.3)
      .to(camera, { x: 0, scale: .94, duration: 7 }, 75)
      .to(camera, { x: shift(.16), scale: .91, duration: 9 }, 83);

    // Pouring teapot stays synced until the stream breaks into droplets (~56.0..57.2)
    tl.fromTo(shot("pot"), { autoAlpha: 0, xPercent: 18, yPercent: -28, rotation: 8 },
      { autoAlpha: 1, xPercent: 0, yPercent: 0, rotation: 0, duration: 2.0 }, 40.6)
      .to(shot("pot"), { autoAlpha: 0, xPercent: 20, yPercent: -30, rotation: 11, duration: 2.0, ease: "power2.in" }, 55.2);

    // Synchronized editorial ingredient captions
    for (const item of ingredients) {
      tl.fromTo(caption(item.start), { autoAlpha: 0, y: 12 },
        { autoAlpha: 1, y: 0, duration: 1.45 }, item.start)
        .to(caption(item.start), { autoAlpha: 0, y: -8, duration: 1.25 }, item.end - 1.25);
    }

    // The daylight extension contains the last film frame at exactly the same scale and origin.
    tl.to(shot("glow"), { opacity: 1, duration: 8 }, 83)
      .fromTo(shot("signature"), { autoAlpha: 0, y: 12 },
        { autoAlpha: 1, y: 0, duration: 3.5 }, 92);

    function render() {
      const progress = tl.time();
      // Seek inside the requested exposure, away from MP4 timestamp boundaries.
      wantedTime = (Math.round(clock.frame) - 103 + .25) / 24;
      landed = progress >= landingTime;
      presentLemon();
      seek();
      let current = scenes.length - 1;
      while (current > 0 && progress < scenes[current].start) current--;
      if (current === sceneIndex) return;
      sceneIndex = current;
      track.dataset.scene = String(current + 1);
      const final = current === scenes.length - 1;
      if (current > 0) track.dataset.travelling = "true";
      else delete track.dataset.travelling;
      if (final) track.dataset.final = "true";
      else delete track.dataset.final;
      for (const item of ingredients) caption(item.start).setAttribute("aria-hidden", String(scenes[current].start !== item.start));
      shot("signature").setAttribute("aria-hidden", String(!final));
    }
    tl.eventCallback("onUpdate", render);
    ScrollTrigger.create({
      trigger: track, start: "top top",
      end: () => "+=" + (track.offsetHeight - find("[data-viewport]").offsetHeight),
      animation: tl, scrub: true, invalidateOnRefresh: true, onRefresh: render,
    });
    render();
    ScrollTrigger.refresh();
  }, track);

  let cancelled = false;
  document.fonts?.ready.then(() => {
    if (!cancelled) ScrollTrigger.refresh();
  });

  return () => {
    cancelled = true;
    delete track.dataset.scene;
    film.removeEventListener("seeked", onSeeked);
    if (frameCallback !== undefined) film.cancelVideoFrameCallback(frameCallback);
    plate.style.removeProperty("mask-position");
    plate.style.removeProperty("opacity");
    fruit.style.removeProperty("visibility");
    landingWall.style.removeProperty("visibility");
    tabletop.style.removeProperty("transform");
    ctx.revert();
    delete track.dataset.travelling;
    delete track.dataset.final;
  };
}
