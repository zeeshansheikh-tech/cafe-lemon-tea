import { gsap } from "gsap";
import { extractionStream, pressureAt, squeezeShift } from "./extraction";

export function animatePreparationLemon(
  tl: gsap.core.Timeline, anchor: HTMLElement, frame: HTMLElement, camera: HTMLElement,
) {
  const carrier = anchor.querySelector<HTMLElement>("[data-layer]")!;
  const whole = carrier.querySelector<SVGImageElement>("[data-whole]")!;
  const halves = Array.from(carrier.querySelectorAll<SVGGElement>("[data-half]"), (group) => ({
    group,
    viewport: group.querySelector<SVGSVGElement>("[data-turntable]")!,
    tile: -1,
  }));
  const drawJuice = extractionStream(camera.querySelector<SVGSVGElement>("[data-juice]")!);
  // Position is the midpoint of the physical cut, in the film's coordinate system.
  const pose = { fall: 0, x: 631, y: 390, open: 0, apart: 0 };
  tl.to(pose, { fall: 1, duration: 7.3, ease: "power1.inOut" }, 15)
    .to(pose, { open: 1, apart: 212, x: 696, y: 346, duration: 7.3 }, 23)
    .to(pose, { apart: 1850, x: 661, y: 176, duration: 4.9, ease: "power1.inOut" }, 30.3)
    .to(pose, { y: -1500, duration: 1.5, ease: "power2.in" }, 39.5);

  let plane = frame.getBoundingClientRect();
  let fruit = anchor.getBoundingClientRect();
  function measure() {
    plane = frame.getBoundingClientRect();
    fruit = anchor.getBoundingClientRect();
  }

  const unit = 1280 * .296 / 362;
  function draw(time: number, filmFrame: number) {
    const n = filmFrame - 103;
    const travelling = time > 15 && time < 41;
    carrier.style.opacity = time >= 41 ? "0" : "";
    if (travelling && fruit.width) {
      const scale = Number(gsap.getProperty(camera, "scaleX"));
      const cx = Number(gsap.getProperty(camera, "x"));
      const cy = Number(gsap.getProperty(camera, "y"));
      const dx = plane.left - fruit.left + plane.width / 2 + cx
        + ((pose.x + squeezeShift(n)) / 1280 - .5) * plane.width * scale - fruit.width * 124 / 247;
      const dy = plane.top - fruit.top + plane.height / 2 + cy
        + (pose.y / 720 - .5) * plane.height * scale - fruit.height * 190 / 362;
      const zoom = unit * plane.width / 1280 * scale / (fruit.width / 247);
      carrier.style.transformOrigin = "50.20243% 52.48619%";
      carrier.style.transform = `translate(${dx * pose.fall}px,${dy * pose.fall}px) rotate(${-90 * pose.fall}deg) scale(${1 + (zoom - 1) * pose.fall})`;
      carrier.style.setProperty("--lemon-attached", String(1 - pose.fall));
    } else {
      carrier.style.removeProperty("transform");
      carrier.style.removeProperty("--lemon-attached");
    }
    const cut = travelling && pose.open > 0;
    whole.setAttribute("visibility", cut ? "hidden" : "visible");
    halves.forEach((half, i) => {
      half.group.setAttribute("visibility", cut ? "visible" : "hidden");
      if (!cut) return;
      // One exposure at a time. Opening and compression share the same cut rim.
      const tile = Math.round(pose.open * 32) + (i === 1 ? Math.round(pressureAt(n) * 12) : 0);
      if (tile !== half.tile) {
        half.viewport.setAttribute("viewBox", `${(tile % 8) * 256} ${Math.floor(tile / 8) * 288} 256 288`);
        half.tile = tile;
      }
      const hinge = Math.sin(Math.PI * pose.open);
      const clearance = pose.apart - 63 * pose.open * (1 - pose.open);
      half.group.setAttribute("transform", `translate(0 ${i === 0 ? -clearance : 0}) rotate(${(i === 0 ? -2.5 : 1.4) * hinge})`);
    });
    drawJuice(n);
  }

  return { measure, draw, reset() {
    draw(0, 103);
    carrier.style.removeProperty("transform-origin");
  } };
}
