import * as THREE from "three";

export type TeaTextureSet = {
  lemonPulp: THREE.CanvasTexture;
  lemonRind: THREE.CanvasTexture;
  mintLeaf: THREE.CanvasTexture;
  greenLeaf: THREE.CanvasTexture;
  hammeredBump: THREE.CanvasTexture;
  crystalBump: THREE.CanvasTexture;
  condensationBump: THREE.CanvasTexture;
  cinnamonBark: THREE.CanvasTexture;
  gingerSkin: THREE.CanvasTexture;
  gingerFlesh: THREE.CanvasTexture;
  beechWood: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  steamWisp: THREE.CanvasTexture;
};

let cachedTextures: TeaTextureSet | null = null;
const detailTextureCache = new Map<string, THREE.Texture>();
let refCount = 0;

export function getDetailTexture(src: string): THREE.Texture {
  const existing = detailTextureCache.get(src);
  if (existing) return existing;

  const loader = new THREE.TextureLoader();
  const tex = loader.load(src);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  detailTextureCache.set(src, tex);
  return tex;
}

export function preloadDetailTextures(sources: readonly string[]) {
  sources.forEach((src) => {
    getDetailTexture(src);
  });
}

function makeCanvas(w: number, h: number) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  return { canvas, ctx: canvas.getContext("2d")! };
}

function makeLemonPulpTexture(): THREE.CanvasTexture {
  const size = 512;
  const cx = size / 2;
  const cy = size / 2;
  const { canvas, ctx } = makeCanvas(size, size);

  ctx.clearRect(0, 0, size, size);

  // Outer yellow zest border
  ctx.beginPath();
  ctx.arc(cx, cy, cx - 2, 0, Math.PI * 2);
  ctx.fillStyle = "#e8ad0e";
  ctx.fill();

  // Soft fibrous white pith ring
  ctx.beginPath();
  ctx.arc(cx, cy, cx * 0.91, 0, Math.PI * 2);
  ctx.fillStyle = "#faefcc";
  ctx.fill();

  // Inner juicy yellow disc base
  const disc = ctx.createRadialGradient(cx, cy, 8, cx, cy, cx * 0.82);
  disc.addColorStop(0, "#fff5c8");
  disc.addColorStop(0.18, "#f7ca28");
  disc.addColorStop(0.85, "#ebb011");
  disc.addColorStop(1, "#faefcc");
  ctx.beginPath();
  ctx.arc(cx, cy, cx * 0.82, 0, Math.PI * 2);
  ctx.fillStyle = disc;
  ctx.fill();

  // 10 translucent citrus carpels + pulp vesicles
  const segments = 10;
  for (let i = 0; i < segments; i++) {
    const a0 = (i * Math.PI * 2) / segments + 0.045;
    const a1 = ((i + 1) * Math.PI * 2) / segments - 0.045;
    const aMid = (a0 + a1) * 0.5;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(aMid) * 26, cy + Math.sin(aMid) * 26);
    ctx.arc(cx, cy, cx * 0.78, a0, a1);
    ctx.closePath();

    const segGrad = ctx.createRadialGradient(cx, cy, 24, cx, cy, cx * 0.78);
    segGrad.addColorStop(0, "#ffd84d");
    segGrad.addColorStop(0.55, "#f4b912");
    segGrad.addColorStop(1, "#d98d06");
    ctx.fillStyle = segGrad;
    ctx.fill();

    // Subtle crisp radial juice sacs inside each wedge
    ctx.clip();
    for (let j = 0; j < 26; j++) {
      const r = 42 + ((j * 73 + i * 29) % 145);
      const ang = a0 + ((j % 7) / 6) * (a1 - a0);
      const vx = cx + Math.cos(ang) * r;
      const vy = cy + Math.sin(ang) * r;
      ctx.beginPath();
      ctx.ellipse(vx, vy, 9, 3.2, ang, 0, Math.PI * 2);
      ctx.fillStyle = j % 2 === 0 ? "rgba(255,244,184,0.34)" : "rgba(210,124,4,0.22)";
      ctx.fill();
    }
    ctx.restore();
  }

  // Central pith core
  ctx.beginPath();
  ctx.arc(cx, cy, 18, 0, Math.PI * 2);
  ctx.fillStyle = "#faf0d0";
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function makeLemonRindTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(512, 128);
  const grad = ctx.createLinearGradient(0, 0, 0, 128);
  grad.addColorStop(0, "#f2be1a");
  grad.addColorStop(0.5, "#f8cb2b");
  grad.addColorStop(1, "#df9c0a");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 128);

  for (let i = 0; i < 650; i++) {
    const x = (i * 97) % 512;
    const y = (i * 53) % 128;
    ctx.fillStyle = i % 3 === 0 ? "rgba(255,248,195,0.26)" : "rgba(176,108,4,0.2)";
    ctx.beginPath();
    ctx.arc(x, y, 1.8 + (i % 3) * 0.7, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  return tex;
}

function makeLeafTexture(lightHex: string, midHex: string, edgeHex: string): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(256, 512);
  ctx.clearRect(0, 0, 256, 512);

  // Tapered botanical leaf silhouette with soft serrated contour
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(128, 12);
  const steps = 28;
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const y = 12 + t * 476;
    const widthProfile = Math.sin(Math.pow(t, 0.78) * Math.PI) * 102;
    const serration = t > 0.08 && t < 0.92 ? (i % 2 === 0 ? 4.5 : -2.5) : 0;
    ctx.lineTo(128 + widthProfile + serration, y);
  }
  for (let i = steps; i >= 1; i--) {
    const t = i / steps;
    const y = 12 + t * 476;
    const widthProfile = Math.sin(Math.pow(t, 0.78) * Math.PI) * 102;
    const serration = t > 0.08 && t < 0.92 ? (i % 2 === 0 ? 4.5 : -2.5) : 0;
    ctx.lineTo(128 - widthProfile - serration, y);
  }
  ctx.closePath();

  const leafGrad = ctx.createLinearGradient(0, 20, 256, 480);
  leafGrad.addColorStop(0, lightHex);
  leafGrad.addColorStop(0.5, midHex);
  leafGrad.addColorStop(1, edgeHex);
  ctx.fillStyle = leafGrad;
  ctx.fill();

  ctx.clip();

  // Central midrib & feathered lateral veins
  ctx.strokeStyle = "rgba(220, 245, 175, 0.45)";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(128, 490);
  ctx.quadraticCurveTo(126, 250, 128, 22);
  ctx.stroke();

  ctx.lineWidth = 1.8;
  ctx.strokeStyle = "rgba(225, 248, 182, 0.3)";
  for (let v = 0; v < 8; v++) {
    const yBase = 420 - v * 46;
    const spread = 88 * Math.sin(((v + 1) / 9.2) * Math.PI);
    ctx.beginPath();
    ctx.moveTo(128, yBase);
    ctx.quadraticCurveTo(128 + spread * 0.55, yBase - 18, 128 + spread, yBase - 46);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(128, yBase - 6);
    ctx.quadraticCurveTo(128 - spread * 0.55, yBase - 24, 128 - spread, yBase - 52);
    ctx.stroke();
  }
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function makeHammeredBumpTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(512, 256);
  ctx.fillStyle = "#808080";
  ctx.fillRect(0, 0, 512, 256);

  for (let row = 0; row < 10; row++) {
    const y = (row / 10) * 256 + 12;
    for (let col = 0; col < 18; col++) {
      const x = ((col + (row % 2) * 0.5) / 18) * 512;
      const r = 17 + ((row * 7 + col * 11) % 6);
      const g = ctx.createRadialGradient(x, y, 2, x, y, r);
      g.addColorStop(0, "rgba(230,230,230,0.85)");
      g.addColorStop(0.65, "rgba(130,130,130,0.45)");
      g.addColorStop(1, "rgba(80,80,80,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(2, 1);
  return tex;
}

function makeCrystalBumpTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(512, 256);
  ctx.fillStyle = "#505050";
  ctx.fillRect(0, 0, 512, 256);

  const cols = 16;
  const rows = 5;
  const cw = 512 / cols;
  const rh = 256 / rows;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = c * cw + (r % 2 === 0 ? 0 : cw * 0.5);
      const y = r * rh;
      const g = ctx.createLinearGradient(x, y, x + cw, y + rh);
      g.addColorStop(0, "#ffffff");
      g.addColorStop(0.5, "#606060");
      g.addColorStop(1, "#ececec");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(x + cw * 0.5, y);
      ctx.lineTo(x + cw, y + rh * 0.5);
      ctx.lineTo(x + cw * 0.5, y + rh);
      ctx.lineTo(x, y + rh * 0.5);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#202020";
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

function makeCondensationBumpTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = "#808080";
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 420; i++) {
    const x = (i * 173 + 29) % 512;
    const y = (i * 227 + 11) % 512;
    const r = 1.6 + (i % 5) * 1.15;
    const g = ctx.createRadialGradient(x - r * 0.25, y - r * 0.25, 0.4, x, y, r);
    g.addColorStop(0, "#ffffff");
    g.addColorStop(0.7, "#b5b5b5");
    g.addColorStop(1, "#808080");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function makeGrainTexture(base: string, streak: string, bands: number): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(256, 256);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = streak;

  for (let i = 0; i < bands; i++) {
    const x = (i * 19) % 256;
    ctx.lineWidth = 1 + (i % 3);
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.bezierCurveTo(x + 8, 85, x - 8, 170, x, 256);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function makeContactShadowTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(256, 256);
  const g = ctx.createRadialGradient(128, 128, 14, 128, 128, 124);
  g.addColorStop(0, "rgba(42, 28, 12, 0.34)");
  g.addColorStop(0.45, "rgba(42, 28, 12, 0.16)");
  g.addColorStop(1, "rgba(42, 28, 12, 0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(canvas);
}

function makeSteamWispTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(128, 256);
  ctx.clearRect(0, 0, 128, 256);
  const g = ctx.createRadialGradient(64, 128, 4, 64, 128, 56);
  g.addColorStop(0, "rgba(255, 251, 240, 0.42)");
  g.addColorStop(0.5, "rgba(255, 249, 234, 0.14)");
  g.addColorStop(1, "rgba(255, 249, 234, 0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 256);
  return new THREE.CanvasTexture(canvas);
}

export function acquireTeaTextures(): TeaTextureSet {
  refCount += 1;
  if (cachedTextures) return cachedTextures;

  cachedTextures = {
    lemonPulp: makeLemonPulpTexture(),
    lemonRind: makeLemonRindTexture(),
    mintLeaf: makeLeafTexture("#6cc242", "#2f7823", "#1b4a16"),
    greenLeaf: makeLeafTexture("#90cf47", "#4f9a29", "#2c681c"),
    hammeredBump: makeHammeredBumpTexture(),
    crystalBump: makeCrystalBumpTexture(),
    condensationBump: makeCondensationBumpTexture(),
    cinnamonBark: makeGrainTexture("#7d401d", "rgba(52, 22, 9, 0.42)", 34),
    gingerSkin: makeGrainTexture("#b78a4e", "rgba(130, 88, 42, 0.35)", 26),
    gingerFlesh: makeGrainTexture("#ecd261", "rgba(255, 244, 178, 0.32)", 18),
    beechWood: makeGrainTexture("#c7873f", "rgba(132, 74, 24, 0.32)", 28),
    contactShadow: makeContactShadowTexture(),
    steamWisp: makeSteamWispTexture(),
  };
  return cachedTextures;
}

export function releaseTeaTextures() {
  refCount = Math.max(0, refCount - 1);
  if (refCount === 0 && cachedTextures) {
    Object.values(cachedTextures).forEach((tex) => tex.dispose());
    cachedTextures = null;
    detailTextureCache.forEach((tex) => tex.dispose());
    detailTextureCache.clear();
  }
}
