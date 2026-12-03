/* Coordinates use the original 1280 × 720 film plate and its 24 fps clock. */
import rim from "./glass-rim.json";

export function glassHeight(n: number) {
  for (let i = 1; i < rim.length; i++) {
    const [end, height] = rim[i];
    if (n <= end) {
      const [start, from] = rim[i - 1];
      return 720 * (from + (height - from) * Math.max(0, (n - start) / (end - start)));
    }
  }
  return 720 * rim[rim.length - 1][1];
}

const ramp = (n: number, start: number, end: number) => {
  const t = Math.min(1, Math.max(0, (n - start) / (end - start)));
  return t * t * (3 - 2 * t);
};

export function pressureAt(n: number) {
  return ramp(n, 55, 63) - .45 * ramp(n, 63, 68)
    + .31 * ramp(n, 68, 73) - .66 * ramp(n, 73, 80);
}

export const squeezeShift = (n: number) => 24 * ramp(n, 65, 79);
const unit = 1280 * .296 / 362;

function lipAt(n: number) {
  // Material point just inside the low pith edge of the tip half. These are the
  // same lateral strain, depth expansion and 0.62 rad turn used in the turntable.
  const p = pressureAt(n), lateral = -.981, radius = 114.75;
  const x = radius * lateral * (1 - p * (.035 + .087 * Math.abs(lateral) ** 1.6));
  const z = -radius * Math.sqrt(1 - lateral * lateral) * (1 + .043 * p);
  const y = 3.8 * p * (1 - lateral * lateral);
  return { x: 661 + squeezeShift(n) + unit * (Math.cos(.62) * y + Math.sin(.62) * z), y: 176 - unit * x };
}

function parcel(emission: number, now: number) {
  const age = now - emission;
  const origin = lipAt(emission);
  const speed = 1.8 + 1.7 * pressureAt(emission);
  return {
    x: origin.x + age * (.25 + .16 * Math.sin(emission * .81)),
    y: origin.y + speed * age + 2.65 * age * age,
    radius: (1.25 + 2.15 * pressureAt(emission)) * Math.sqrt(speed / (speed + 5.3 * age))
      * (.94 + .12 * Math.sin(emission * 1.2)) * ramp(emission, 58, 59.5) * (1 - ramp(emission, 73.7, 76)),
  };
}

export function extractionStream(svg: SVGSVGElement) {
  const thread = svg.querySelector("path")!;
  const drops = Array.from(svg.querySelectorAll("ellipse"));
  const releases = [57.6, 76.4, 78.2];
  return (n: number) => {
    const active = n >= 57 && n < 85;
    svg.style.display = active ? "block" : "none";
    if (!active) return;
    svg.style.visibility = "visible";
    const waterline = glassHeight(n) + 3;
    const left: string[] = [], right: string[] = [];
    let previous: ReturnType<typeof parcel> | undefined;
    const youngest = Math.min(n, 76);
    for (let i = 0; i <= 24 && youngest >= 58; i++) {
      const emission = Math.max(58, youngest - i * .45);
      const point = parcel(emission, n);
      if (point.y > waterline) {
        if (!previous) break;
        const t = (waterline - previous.y) / (point.y - previous.y);
        point.x = previous.x + (point.x - previous.x) * t;
        point.radius = previous.radius + (point.radius - previous.radius) * t;
        point.y = waterline;
      }
      left.push(`${point.x - point.radius},${point.y}`);
      right.push(`${point.x + point.radius},${point.y}`);
      previous = point;
      if (point.y >= waterline || emission === 58) break;
    }
    thread.setAttribute("d", left.length > 1 ? `M${left.join("L")}L${right.reverse().join("L")}Z` : "");
    drops.forEach((drop, i) => {
      const release = releases[i], age = Math.max(0, n - release);
      const {x, y} = parcel(Math.min(n, release), n);
      const size = (i === 1 ? 2.65 : 1.95) * ramp(n, release - 1.2, release);
      const visible = size > .08 && y < waterline;
      drop.style.visibility = visible ? "visible" : "hidden";
      if (!visible) return;
      drop.setAttribute("cx", String(x));
      drop.setAttribute("cy", String(y));
      drop.setAttribute("rx", String(size / (1 + .028 * age)));
      drop.setAttribute("ry", String(size * (1 + .055 * age)));
    });
  };
}
