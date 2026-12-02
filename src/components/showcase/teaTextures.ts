import * as THREE from "three";

export type TeaTextureSet = {
  lemonPulp: THREE.Texture;
  transmittedLight: THREE.Texture;
  glassLight: THREE.Texture;
  lemonRind: THREE.CanvasTexture;
  mintLeaf: THREE.Texture;
  steepedLemon: THREE.Texture;
  greenLeaf: THREE.Texture;
  iceInclusions: THREE.Texture;
  hammeredBump: THREE.CanvasTexture;
  crystalBump: THREE.CanvasTexture;
  condensationBump: THREE.CanvasTexture;
  barkBump: THREE.CanvasTexture;
  cinnamonBark: THREE.Texture;
  gingerSkin: THREE.CanvasTexture;
  gingerFlesh: THREE.Texture;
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

function makeBarkBumpTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(256, 256);
  ctx.fillStyle = "#808080";
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 64; i++) {
    const x = (i * 23) % 256;
    ctx.strokeStyle = i % 2 === 0 ? "rgba(235,235,235,0.45)" : "rgba(40,40,40,0.45)";
    ctx.lineWidth = 2 + (i % 3);
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.bezierCurveTo(x + 9, 85, x - 7, 175, x + 2, 256);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function makeContactShadowTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(256, 256);
  const g = ctx.createRadialGradient(128, 128, 8, 128, 128, 88);
  g.addColorStop(0, "rgba(42, 26, 10, 0.30)");
  g.addColorStop(0.36, "rgba(42, 26, 10, 0.16)");
  g.addColorStop(0.7, "rgba(42, 26, 10, 0.045)");
  g.addColorStop(1, "rgba(42, 26, 10, 0)");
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

  const loader = new THREE.TextureLoader();
  function loadColor(name: string) {
    const texture = loader.load(`/beverages/${name}.webp`);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
    return texture;
  }
  cachedTextures = {
    lemonPulp: loadColor("citrus-face"),
    transmittedLight: loadColor("transmitted-light"),
    glassLight: loadColor("glass-light"),
    lemonRind: makeLemonRindTexture(),
    steepedLemon: loadColor("steeped-lemon"),
    mintLeaf: loadColor("mint-leaf"),
    greenLeaf: loadColor("tea-leaf"),
    iceInclusions: loadColor("ice-inclusions"),
    hammeredBump: makeHammeredBumpTexture(),
    crystalBump: makeCrystalBumpTexture(),
    condensationBump: makeCondensationBumpTexture(),
    barkBump: makeBarkBumpTexture(),
    cinnamonBark: loadColor("cinnamon-bark"),
    gingerSkin: makeGrainTexture("#b78a4e", "rgba(130, 88, 42, 0.35)", 26),
    gingerFlesh: loadColor("ginger-fibre"),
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
