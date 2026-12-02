"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { GLTFLoader, type GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import type { TeaTextureSet } from "./teaTextures";

const DESKTOP_GLB_URL = "/models/beverages/classic/classic-lemon-tea-v2-optimized.glb";
const MOBILE_GLB_URL = "/models/beverages/classic/classic-lemon-tea-mobile-v2-optimized.glb";
const DESKTOP_RAW_GLB_URL = "/models/beverages/classic/classic-lemon-tea-v2.glb";
const MOBILE_RAW_GLB_URL = "/models/beverages/classic/classic-lemon-tea-mobile-v2.glb";

// Calibrated scale from metric glTF meters (~0.102m tall cup) to stage coordinates.
const GLB_STAGE_SCALE = 14.2;
const GLB_STAGE_Y = -0.79;

export type ClassicGlbPerfStats = {
  variant: "desktop" | "mobile";
  url: string;
  loadMs: number;
  meshCount: number;
  vertexCount: number;
  triangleCount: number;
  hasSeamlessNormals: boolean;
  ready: boolean;
  error?: string;
};

declare global {
  interface Window {
    __classicGlbStats?: ClassicGlbPerfStats;
  }
}

const studioHdrCache = new WeakMap<THREE.WebGLRenderer, THREE.Texture>();

/**
 * Builds a single cached HDR studio softbox environment with balanced bright window
 * highlights and rich dark negative-fill zones for high-contrast crystal glass reflections.
 */
function getStudioGlassHdrEnv(gl: THREE.WebGLRenderer): THREE.Texture {
  const existing = studioHdrCache.get(gl);
  if (existing) return existing;

  const width = 128;
  const height = 64;
  const data = new Float32Array(width * height * 4);

  const keyDir = new THREE.Vector3(-0.68, 0.42, 0.60).normalize();
  const rimRightDir = new THREE.Vector3(0.84, 0.24, -0.49).normalize();
  const rimLeftDir = new THREE.Vector3(-0.88, 0.22, -0.42).normalize();
  const backGoldDir = new THREE.Vector3(0.04, 0.16, -0.98).normalize();
  const topLipDir = new THREE.Vector3(0.08, 0.96, 0.26).normalize();
  const dir = new THREE.Vector3();

  for (let y = 0; y < height; y++) {
    const v = (y + 0.5) / height;
    const theta = (1 - v) * Math.PI;
    const sinTheta = Math.sin(theta);
    const cosTheta = Math.cos(theta);

    for (let x = 0; x < width; x++) {
      const u = (x + 0.5) / width;
      const phi = (u - 0.5) * Math.PI * 2;

      dir.set(sinTheta * Math.cos(phi), cosTheta, sinTheta * Math.sin(phi)).normalize();

      // Studio base with dark horizon contrast so glass edges read sharp rather than milky
      const horizonDark = 1.0 - THREE.MathUtils.smoothstep(Math.abs(dir.y), 0.0, 0.45);
      const skyMix = THREE.MathUtils.smoothstep(dir.y, -0.45, 0.55);
      let r = THREE.MathUtils.lerp(0.24, 0.62, skyMix) * (1.0 - 0.48 * horizonDark);
      let g = THREE.MathUtils.lerp(0.16, 0.56, skyMix) * (1.0 - 0.52 * horizonDark);
      let b = THREE.MathUtils.lerp(0.08, 0.44, skyMix) * (1.0 - 0.58 * horizonDark);

      // Soft studio window key (upper front-left) — refined crisp highlight without hard box strip
      const keyDot = Math.max(0, dir.dot(keyDir));
      const keyGlow = Math.pow(keyDot, 14) * 2.2 + Math.pow(keyDot, 72) * 3.8;
      r += keyGlow * 1.04;
      g += keyGlow * 0.98;
      b += keyGlow * 0.88;

      // Crisp crystal specular along curved right wall & glass handle
      const rimRDot = Math.max(0, dir.dot(rimRightDir));
      const rimRGlow = Math.pow(rimRDot, 16) * 2.1 + Math.pow(rimRDot, 84) * 4.4;
      r += rimRGlow * 1.04;
      g += rimRGlow * 0.98;
      b += rimRGlow * 0.90;

      // Crisp left rim accent for symmetrical silhouette definition
      const rimLDot = Math.max(0, dir.dot(rimLeftDir));
      const rimLGlow = Math.pow(rimLDot, 18) * 1.65 + Math.pow(rimLDot, 76) * 3.2;
      r += rimLGlow * 0.96;
      g += rimLGlow * 0.98;
      b += rimLGlow * 1.02;

      // Warm golden caustic backlight through curved cup heel
      const backDot = Math.max(0, dir.dot(backGoldDir));
      const backGlow = Math.pow(backDot, 6) * 1.5;
      r += backGlow * 1.1;
      g += backGlow * 0.72;
      b += backGlow * 0.24;

      // Clean subtle top sheen catching cup & liquid meniscus lip
      const topDot = Math.max(0, dir.dot(topLipDir));
      const topGlow = Math.pow(topDot, 10) * 1.1;
      r += topGlow * 1.0;
      g += topGlow * 0.96;
      b += topGlow * 0.88;

      const idx = (y * width + x) * 4;
      data[idx] = r;
      data[idx + 1] = g;
      data[idx + 2] = b;
      data[idx + 3] = 1.0;
    }
  }

  const equirect = new THREE.DataTexture(data, width, height, THREE.RGBAFormat, THREE.FloatType);
  equirect.mapping = THREE.EquirectangularReflectionMapping;
  equirect.colorSpace = THREE.LinearSRGBColorSpace;
  equirect.magFilter = THREE.LinearFilter;
  equirect.minFilter = THREE.LinearFilter;
  equirect.needsUpdate = true;

  const pmrem = new THREE.PMREMGenerator(gl);
  pmrem.compileEquirectangularShader();
  const envTarget = pmrem.fromEquirectangular(equirect);
  equirect.dispose();
  pmrem.dispose();

  studioHdrCache.set(gl, envTarget.texture);
  return envTarget.texture;
}

/**
 * Computes smooth vertex normals without seam creases on lathe geometries whose UV seam
 * duplicates boundary vertices (e.g. Glass_Cup, Tea_Liquid, Glass_Saucer).
 */
function applySeamlessSmoothNormals(geometry: THREE.BufferGeometry, computeTangents: boolean) {
  geometry.computeVertexNormals();

  const posAttr = geometry.getAttribute("position");
  const normAttr = geometry.getAttribute("normal");
  if (!posAttr || !normAttr) return;

  const buckets = new Map<string, number[]>();
  const sums = new Map<string, [number, number, number]>();

  for (let i = 0; i < posAttr.count; i++) {
    const key = `${Math.round(posAttr.getX(i) * 1e5)},${Math.round(posAttr.getY(i) * 1e5)},${Math.round(posAttr.getZ(i) * 1e5)}`;
    let indices = buckets.get(key);
    let sum = sums.get(key);
    if (!indices || !sum) {
      indices = [];
      sum = [0, 0, 0];
      buckets.set(key, indices);
      sums.set(key, sum);
    }
    indices.push(i);
    sum[0] += normAttr.getX(i);
    sum[1] += normAttr.getY(i);
    sum[2] += normAttr.getZ(i);
  }

  for (const [key, indices] of buckets) {
    if (indices.length < 2) continue;
    const sum = sums.get(key)!;
    const len = Math.hypot(sum[0], sum[1], sum[2]);
    if (len < 1e-6) continue;
    const nx = sum[0] / len;
    const ny = sum[1] / len;
    const nz = sum[2] / len;
    for (const idx of indices) {
      normAttr.setXYZ(idx, nx, ny, nz);
    }
  }
  normAttr.needsUpdate = true;

  if (computeTangents && geometry.index && geometry.getAttribute("uv")) {
    geometry.computeTangents();
  }
}

/**
 * Pure optical crystal glass shader: eliminates opaque diffuse plaster shading, keeps flat
 * horizontal saucer planes genuinely clear (masking edge Fresnel by vertical profile curvature),
 * and traces crisp studio specular rims plus warm amber cup-heel refraction without vertical bands.
 */
function buildCrystalShellMaterial(
  envMap: THREE.Texture,
  {
    rimBoost = 1,
    baseAlpha = 0.008,
    roughness = 0.018,
    amberFootStrength = 0,
    isSaucer = false,
    isHandle = false,
    side = THREE.FrontSide,
  }: {
    rimBoost?: number;
    baseAlpha?: number;
    roughness?: number;
    amberFootStrength?: number;
    isSaucer?: boolean;
    isHandle?: boolean;
    side?: THREE.Side;
  } = {}
) {
  const mat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color("#ffffff"),
    roughness,
    metalness: 0,
    ior: 1.52,
    reflectivity: 0.98,
    specularIntensity: 1.3,
    specularColor: new THREE.Color("#fffcf5"),
    clearcoat: 1,
    clearcoatRoughness: 0.02,
    transparent: true,
    opacity: 1,
    depthWrite: false,
    side,
    envMap,
    envMapIntensity: 1.25,
  });

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uBaseAlpha = { value: baseAlpha };
    shader.uniforms.uRimBoost = { value: rimBoost };
    shader.uniforms.uAmberFoot = { value: amberFootStrength };
    shader.uniforms.uIsSaucer = { value: isSaucer ? 1.0 : 0.0 };
    shader.uniforms.uIsHandle = { value: isHandle ? 1.0 : 0.0 };
    shader.vertexShader =
      "varying vec3 vObjPos;\nvarying vec3 vObjNormal;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\n vObjPos = position;\n vObjNormal = normal;"
      );
    shader.fragmentShader =
      "uniform float uBaseAlpha;\nuniform float uRimBoost;\nuniform float uAmberFoot;\nuniform float uIsSaucer;\nuniform float uIsHandle;\nvarying vec3 vObjPos;\nvarying vec3 vObjNormal;\n" +
      shader.fragmentShader.replace(
        "#include <opaque_fragment>",
        `
        vec3 n = normalize(normal);
        vec3 v = normalize(vViewPosition);
        float ndv = clamp(abs(dot(n, v)), 0.0, 1.0);
        float radialXZ = length(vObjPos.xz);

        // Separate true grazing silhouette curvature from flat horizontal saucer/base planes
        float horizNormWeight = mix(1.0, 0.14, smoothstep(0.45, 0.90, abs(vObjNormal.y)));
        float profileGrazing = pow(1.0 - ndv, 3.6) * horizNormWeight;
        float sharpRim = smoothstep(0.62, 0.96, 1.0 - ndv) * horizNormWeight;

        // Specific crystal lip & rim features
        float cupRimLip = (1.0 - uIsSaucer) * (1.0 - uIsHandle) * smoothstep(0.096, 0.102, vObjPos.y);
        float saucerEdgeLip = uIsSaucer * smoothstep(0.069, 0.079, radialXZ);
        float saucerWellRing = uIsSaucer * exp(-22000.0 * pow(radialXZ - 0.036, 2.0));
        float featureEdge = clamp(cupRimLip * 0.95 + saucerEdgeLip * 0.78 + saucerWellRing * 0.42, 0.0, 1.0);

        float specLum = clamp(max(reflectedLight.directSpecular.r, reflectedLight.indirectSpecular.r), 0.0, 4.0);
        float specMask = smoothstep(0.18, 1.65, specLum);

        // Soft optical glass gradient in linear color space (deep warm bronze edge + bright studio sparkle)
        vec3 darkOptical = vec3(0.032, 0.012, 0.002);
        vec3 brightOptical = vec3(1.05, 0.92, 0.74) + reflectedLight.indirectSpecular * 0.60 + reflectedLight.directSpecular * 0.95;
        vec3 crystalCol = mix(darkOptical, brightOptical, clamp(specMask * 0.90 + 0.12 * (1.0 - profileGrazing), 0.0, 1.0));

        // Suppress white diffuse glare on thick cup base; replace with clear glass center & crisp golden rim caustic
        float heelBand = (1.0 - smoothstep(0.011, 0.025, vObjPos.y)) * (1.0 - uIsSaucer) * (1.0 - uIsHandle);
        vec3 heelAmber = vec3(0.92, 0.28, 0.004) * (heelBand * uAmberFoot * (0.28 + 0.72 * sharpRim + 0.55 * specMask));
        crystalCol = mix(crystalCol, heelAmber + vec3(0.04, 0.012, 0.002) * (1.0 - specMask), heelBand * 0.90);

        // Keep saucer dish ultra-transparent (showing warm contact shadow cleanly beneath), highlighting only rim & subtle gleam
        float saucerCenterMask = uIsSaucer * (1.0 - saucerEdgeLip);
        crystalCol = mix(crystalCol, vec3(0.14, 0.08, 0.025) + brightOptical * specMask * 0.45, saucerCenterMask * 0.65);

        // Crisp optical dark-gold contrast & bright center spine along curved C-handle tube
        float handleEdge = uIsHandle * smoothstep(0.20, 0.84, 1.0 - ndv);
        float handleSpine = uIsHandle * smoothstep(0.28, 1.35, specLum);
        crystalCol = mix(crystalCol, mix(vec3(0.045, 0.018, 0.004), vec3(1.28, 1.12, 0.88), clamp(handleSpine * 1.15, 0.0, 1.0)), handleEdge * 0.92 + handleSpine * 0.45);

        outgoingLight = crystalCol;
        float glassAlpha = uBaseAlpha
          + profileGrazing * (0.44 * uRimBoost)
          + sharpRim * (0.34 * uRimBoost)
          + featureEdge * 0.52
          + handleEdge * 0.66
          + handleSpine * 0.35
          + heelBand * (0.04 + 0.38 * sharpRim)
          + specMask * (uIsSaucer > 0.5 ? 0.24 : 0.42);
        glassAlpha *= mix(1.0, 0.32, saucerCenterMask * (1.0 - specMask));
        diffuseColor.a = clamp(glassAlpha, 0.008, 0.90);
        #include <opaque_fragment>
        `
      );
  };
  return mat;
}

/**
 * Dual-pass optical amber tea material calibrated for glowing honey-amber black tea:
 * BackSide renders saturated sunlit amber liquid volume with bottom heel caustic (toneMapped: false
 * prevents ACES bleaching into beige); FrontSide preserves lemon sharpness in center with dark
 * Beer-Lambert side absorption and glossy meniscus highlights.
 */
function buildAmberTeaMaterials(envMap: THREE.Texture) {
  const interiorMat = new THREE.MeshPhysicalMaterial({
    toneMapped: false,
    color: new THREE.Color("#b84b02"),
    roughness: 0.05,
    metalness: 0,
    ior: 1.333,
    transparent: true,
    depthWrite: false,
    side: THREE.BackSide,
    envMap,
    envMapIntensity: 0.22,
  });

  interiorMat.onBeforeCompile = (shader) => {
    shader.vertexShader =
      "varying vec3 vTeaLocal;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\n vTeaLocal = position;"
      );

    shader.fragmentShader =
      "varying vec3 vTeaLocal;\n" +
      shader.fragmentShader.replace(
        "#include <opaque_fragment>",
        `
        vec3 eye = normalize(vViewPosition);
        vec3 n = normalize(normal);
        float chord = clamp(abs(dot(n, eye)), 0.04, 1.0);
        float level = clamp((vTeaLocal.y - 0.0195) / 0.0645, 0.0, 1.0);
        float radial = clamp(length(vTeaLocal.xz) / 0.046, 0.0, 1.0);
        vec3 refRay = inverseTransformDirection(reflect(-eye, n), viewMatrix);

        // True linear-space RGB values so gamma encoding yields deep amber & golden honey
        vec3 deepCopper = vec3(0.16, 0.016, 0.0004);
        vec3 richAmber = vec3(0.58, 0.118, 0.0012);
        vec3 radiantHoney = vec3(0.92, 0.34, 0.008);

        float centerLight = smoothstep(0.05, 0.85, chord);
        float heelCaustic = exp(-28.0 * pow(level - 0.14 - 0.03 * refRay.x, 2.0)) * (0.55 + 0.45 * (1.0 - radial * 0.4));
        float backGlow = smoothstep(-0.5, 0.5, refRay.x - refRay.y * 0.35);

        vec3 body = mix(deepCopper, richAmber, clamp(0.18 + centerLight * 0.82, 0.0, 1.0));
        body = mix(body, radiantHoney, clamp(centerLight * (0.22 + 0.28 * level) + backGlow * 0.20, 0.0, 0.65));
        body += vec3(0.95, 0.42, 0.014) * heelCaustic * 0.68;

        // Top pool richer burnt-tea tone when viewed downward
        float topBowl = smoothstep(0.55, 0.92, -n.y);
        body = mix(body, vec3(0.46, 0.088, 0.001), topBowl * 0.36);

        outgoingLight = body;
        diffuseColor.a = 0.98;
        #include <opaque_fragment>
        `
      );
  };

  const surfaceMat = new THREE.MeshPhysicalMaterial({
    toneMapped: false,
    color: new THREE.Color("#c85804"),
    roughness: 0.028,
    metalness: 0,
    ior: 1.333,
    clearcoat: 1.0,
    clearcoatRoughness: 0.024,
    specularIntensity: 1.15,
    transparent: true,
    depthWrite: false,
    side: THREE.FrontSide,
    envMap,
    envMapIntensity: 0.9,
  });

  surfaceMat.onBeforeCompile = (shader) => {
    shader.vertexShader =
      "varying vec3 vTeaLocal;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\n vTeaLocal = position;"
      );

    shader.fragmentShader =
      "varying vec3 vTeaLocal;\n" +
      shader.fragmentShader.replace(
        "#include <opaque_fragment>",
        `
        vec3 eye = normalize(vViewPosition);
        vec3 n = normalize(normal);
        float ndv = clamp(abs(dot(n, eye)), 0.0, 1.0);
        float level = clamp((vTeaLocal.y - 0.0195) / 0.0645, 0.0, 1.0);
        float isTopMeniscus = smoothstep(0.55, 0.92, n.y) * smoothstep(0.92, 0.995, level);
        float fresnel = 0.022 + 0.978 * pow(1.0 - ndv, 4.4);
        float specPeak = clamp(max(reflectedLight.directSpecular.r, reflectedLight.indirectSpecular.r), 0.0, 3.0);

        // Keep center front transparent (~0.10) so submerged lemon sparkles crisply; darken side edges like thick fluid
        vec3 edgeAmber = mix(vec3(0.22, 0.024, 0.0004), vec3(0.72, 0.18, 0.002), smoothstep(0.16, 0.90, ndv));
        float rimRing = smoothstep(0.042, 0.046, length(vTeaLocal.xz)) * smoothstep(0.95, 1.0, level);
        float topBackShimmer = isTopMeniscus * smoothstep(-0.005, -0.042, vTeaLocal.z) * 0.24;
        vec3 topSpec = vec3(1.22, 0.84, 0.26) * clamp(smoothstep(0.50, 2.0, specPeak) + topBackShimmer, 0.0, 1.0);

        outgoingLight = mix(edgeAmber, vec3(0.56, 0.13, 0.0018) + topSpec, isTopMeniscus) + vec3(1.32, 0.84, 0.22) * (rimRing * 0.85 + specPeak * 0.18);
        float wallAlpha = mix(0.76, 0.10, smoothstep(0.14, 0.85, ndv));
        float topAlpha = mix(0.18, 0.56, fresnel) + clamp(specPeak * 0.20 + topBackShimmer * 0.35, 0.0, 0.34);
        diffuseColor.a = clamp(mix(wallAlpha, topAlpha, isTopMeniscus), 0.09, 0.92);
        #include <opaque_fragment>
        `
      );
  };

  return { interiorMat, surfaceMat };
}

type PreparedGlbAsset = {
  root: THREE.Group;
  steamAnchorLocal: THREE.Vector3;
  previewYawRad: number;
  disposables: Array<{ dispose: () => void }>;
  stats: Omit<ClassicGlbPerfStats, "variant" | "url" | "loadMs">;
};

function toMutablePhysicalMaterial(orig: THREE.Material): THREE.MeshPhysicalMaterial {
  if (orig instanceof THREE.MeshPhysicalMaterial) {
    return orig.clone();
  }
  const std = orig as THREE.MeshStandardMaterial;
  return new THREE.MeshPhysicalMaterial({
    color: std.color?.clone() ?? new THREE.Color(0xffffff),
    map: std.map ?? null,
    normalMap: std.normalMap ?? null,
    normalScale: std.normalScale?.clone() ?? new THREE.Vector2(1, 1),
    roughnessMap: std.roughnessMap ?? null,
    metalnessMap: std.metalnessMap ?? null,
    roughness: std.roughness ?? 0.5,
    metalness: std.metalness ?? 0,
    side: std.side,
  });
}

function prepareClassicGlbAsset(gltf: GLTF, envMap: THREE.Texture): PreparedGlbAsset {
  const root = gltf.scene;
  const disposables: Array<{ dispose: () => void }> = [];
  const seenMaterials = new Set<THREE.Material>();

  let meshCount = 0;
  let vertexCount = 0;
  let triangleCount = 0;

  const handleFrontMaterial = buildCrystalShellMaterial(envMap, {
    baseAlpha: 0.006,
    rimBoost: 1.18,
    roughness: 0.018,
    amberFootStrength: 0.25,
    isHandle: true,
    side: THREE.FrontSide,
  });

  const handleBackMaterial = buildCrystalShellMaterial(envMap, {
    baseAlpha: 0.004,
    rimBoost: 0.72,
    roughness: 0.026,
    amberFootStrength: 0.16,
    isHandle: true,
    side: THREE.BackSide,
  });

  const cupGlassMaterial = buildCrystalShellMaterial(envMap, {
    baseAlpha: 0.006,
    rimBoost: 1.05,
    roughness: 0.018,
    amberFootStrength: 1.05,
    side: THREE.FrontSide,
  });

  const saucerGlassMaterial = buildCrystalShellMaterial(envMap, {
    baseAlpha: 0.008,
    rimBoost: 0.95,
    roughness: 0.02,
    amberFootStrength: 0.22,
    isSaucer: true,
    side: THREE.FrontSide,
  });

  const { interiorMat: teaInteriorMaterial, surfaceMat: teaSurfaceMaterial } = buildAmberTeaMaterials(envMap);

  disposables.push(
    handleFrontMaterial,
    handleBackMaterial,
    cupGlassMaterial,
    saucerGlassMaterial,
    teaInteriorMaterial,
    teaSurfaceMaterial
  );

  const extraChildrenToAdd: Array<{ parent: THREE.Object3D; child: THREE.Object3D }> = [];

  root.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh)) return;
    meshCount++;

    const geom = obj.geometry as THREE.BufferGeometry;
    vertexCount += geom.getAttribute("position")?.count ?? 0;
    triangleCount += geom.index ? geom.index.count / 3 : (geom.getAttribute("position")?.count ?? 0) / 3;
    disposables.push(geom);

    const origMat = obj.material as THREE.MeshStandardMaterial | THREE.MeshPhysicalMaterial;
    if (origMat && !seenMaterials.has(origMat)) {
      seenMaterials.add(origMat);
      for (const val of Object.values(origMat)) {
        if (val && typeof val === "object" && "isTexture" in val && val.isTexture) {
          (val as THREE.Texture).anisotropy = 4;
          disposables.push(val as THREE.Texture);
        }
      }
      disposables.push(origMat);
    }

    const needsTangents = Boolean(origMat?.normalMap);
    applySeamlessSmoothNormals(geom, needsTangents);

    const name = obj.name;
    const matName = origMat?.name ?? "";

    if (name === "Glass_Handle") {
      obj.material = handleFrontMaterial;
      obj.renderOrder = 7;
      if (obj.parent) {
        const innerHandle = new THREE.Mesh(geom, handleBackMaterial);
        innerHandle.name = "Glass_Handle_Inner";
        innerHandle.position.copy(obj.position);
        innerHandle.rotation.copy(obj.rotation);
        innerHandle.scale.copy(obj.scale);
        innerHandle.renderOrder = 6;
        extraChildrenToAdd.push({ parent: obj.parent, child: innerHandle });
      }
    } else if (name === "Glass_Saucer") {
      obj.material = saucerGlassMaterial;
      obj.renderOrder = 5;
    } else if (name === "Glass_Cup" || matName === "Optical glass") {
      obj.material = cupGlassMaterial;
      obj.renderOrder = 7;
    } else if (name === "Tea_Liquid" || matName === "Amber tea") {
      obj.material = teaInteriorMaterial;
      obj.renderOrder = 1;
      if (obj.parent) {
        const teaSurface = new THREE.Mesh(geom, teaSurfaceMaterial);
        teaSurface.name = "Tea_Liquid_Surface";
        teaSurface.position.copy(obj.position);
        teaSurface.rotation.copy(obj.rotation);
        teaSurface.scale.copy(obj.scale);
        teaSurface.renderOrder = 3;
        extraChildrenToAdd.push({ parent: obj.parent, child: teaSurface });
      }
    } else if (name === "Lemon_Wheel" || matName === "Citrus cut surface") {
      const mat = toMutablePhysicalMaterial(origMat);
      mat.transmission = 0;
      mat.transparent = false;
      mat.roughness = 0.26;
      mat.metalness = 0;
      mat.clearcoat = 0.72;
      mat.clearcoatRoughness = 0.16;
      mat.color = new THREE.Color("#ffe54f");
      mat.normalScale.set(0.24, 0.24);
      mat.emissive = new THREE.Color("#f0a206");
      mat.emissiveMap = mat.map;
      mat.emissiveIntensity = 0.42;
      mat.envMap = envMap;
      mat.envMapIntensity = 0.55;
      obj.material = mat;
      obj.renderOrder = 2;
      disposables.push(mat);
    } else if (name === "Lemon_Wheel_Rind" || matName === "Lemon peel") {
      const mat = toMutablePhysicalMaterial(origMat);
      mat.transmission = 0;
      mat.transparent = false;
      mat.color = new THREE.Color("#ffea5c");
      mat.roughness = 0.4;
      mat.normalScale.set(0.3, 0.3);
      mat.emissive = new THREE.Color("#e8a208");
      mat.emissiveIntensity = 0.24;
      mat.envMap = envMap;
      mat.envMapIntensity = 0.48;
      obj.material = mat;
      obj.renderOrder = 2;
      disposables.push(mat);
    } else if (name === "Lemon_Pulp" || matName === "Lemon pulp") {
      const mat = toMutablePhysicalMaterial(origMat);
      mat.transmission = 0;
      mat.transparent = false;
      mat.color = new THREE.Color("#ffdd44");
      mat.roughness = 0.28;
      mat.emissive = new THREE.Color("#f09804");
      mat.emissiveIntensity = 0.32;
      mat.envMap = envMap;
      mat.envMapIntensity = 0.52;
      obj.material = mat;
      obj.renderOrder = 2;
      disposables.push(mat);
    } else if (matName === "Mint leaf" || name.includes("Leaf")) {
      const mat = toMutablePhysicalMaterial(origMat);
      mat.transmission = 0;
      mat.transparent = false;
      mat.color = new THREE.Color("#dfecaf");
      mat.roughness = 0.56;
      mat.metalness = 0;
      mat.specularIntensity = 0.2;
      mat.normalScale.set(0.12, 0.12);
      mat.emissive = new THREE.Color("#2b5610");
      mat.emissiveIntensity = 0.22;
      mat.sheen = 0.14;
      mat.sheenRoughness = 0.72;
      mat.sheenColor = new THREE.Color("#8ebc4e");
      mat.envMap = envMap;
      mat.envMapIntensity = 0.26;
      obj.material = mat;
      obj.renderOrder = 4;
      disposables.push(mat);
    } else if (matName === "Mint veins" || name.includes("Vein")) {
      const mat = toMutablePhysicalMaterial(origMat);
      mat.transmission = 0;
      mat.transparent = false;
      mat.color = new THREE.Color("#63942c");
      mat.roughness = 0.85;
      mat.specularIntensity = 0.03;
      mat.emissive = new THREE.Color("#264a0d");
      mat.emissiveIntensity = 0.2;
      mat.envMap = envMap;
      mat.envMapIntensity = 0.12;
      obj.material = mat;
      obj.renderOrder = 4;
      disposables.push(mat);
    } else {
      origMat.envMap = envMap;
    }
  });

  const floatingMintGroup = root.getObjectByName("Floating_Mint");
  if (floatingMintGroup) {
    floatingMintGroup.position.y += 0.0022;
    floatingMintGroup.scale.setScalar(1.08);
  }

  for (const { parent, child } of extraChildrenToAdd) {
    parent.add(child);
  }

  const anchor = root.getObjectByName("Steam_Anchor");
  const steamAnchorLocal = anchor
    ? anchor.position.clone()
    : new THREE.Vector3(0, 0.086, 0);

  const rawYaw = typeof window !== "undefined" ? new URLSearchParams(window.location.search).get("classicYaw") : null;
  const parsedDeg = rawYaw ? Number(rawYaw) : 0;
  const previewYawRad = Number.isFinite(parsedDeg) ? THREE.MathUtils.degToRad(parsedDeg) : 0;

  return {
    root,
    steamAnchorLocal,
    previewYawRad,
    disposables,
    stats: {
      meshCount,
      vertexCount,
      triangleCount,
      hasSeamlessNormals: true,
      ready: true,
    },
  };
}

/**
 * 01 — Classic Lemon Tea GLB Trial Model:
 * Renders desktop or mobile GLB with seamless computed normals, tailored HDR studio
 * softbox lighting, Beer-Lambert amber tea optics, and gentle steam anchored at Steam_Anchor.
 */
export function ClassicGlbModel({
  textures,
  animateAmbient,
  isMobile,
}: {
  textures: TeaTextureSet;
  animateAmbient: boolean;
  isMobile: boolean;
}) {
  const { gl, scene, camera, invalidate } = useThree();
  const [prepared, setPrepared] = useState<PreparedGlbAsset | null>(null);
  const steamGroupRef = useRef<THREE.Group>(null);
  const steamElapsed = useRef(0);

  const steamMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        map: textures.steamWisp,
        transparent: true,
        opacity: 0.24,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    [textures.steamWisp]
  );

  useEffect(() => () => steamMat.dispose(), [steamMat]);

  useEffect(() => {
    let cancelled = false;
    const loader = new GLTFLoader();
    const envMap = getStudioGlassHdrEnv(gl);
    const primaryUrl = isMobile ? MOBILE_GLB_URL : DESKTOP_GLB_URL;
    const fallbackUrl = isMobile ? MOBILE_RAW_GLB_URL : DESKTOP_RAW_GLB_URL;
    const variant = isMobile ? "mobile" : "desktop";
    const startMs = performance.now();

    const handleLoaded = (url: string, gltf: GLTF) => {
      if (cancelled) return;
      const asset = prepareClassicGlbAsset(gltf, envMap);
      const loadMs = Math.round((performance.now() - startMs) * 10) / 10;
      if (typeof window !== "undefined") {
        window.__classicGlbStats = {
          variant,
          url,
          loadMs,
          ...asset.stats,
        };
      }
      setPrepared((prev) => {
        prev?.disposables.forEach((d) => d.dispose());
        return asset;
      });
    };

    loader.load(
      primaryUrl,
      (gltf) => handleLoaded(primaryUrl, gltf),
      undefined,
      () => {
        if (cancelled) return;
        loader.load(
          fallbackUrl,
          (gltf) => handleLoaded(fallbackUrl, gltf),
          undefined,
          (err) => {
            if (cancelled) return;
            if (typeof window !== "undefined") {
              window.__classicGlbStats = {
                variant,
                url: fallbackUrl,
                loadMs: Math.round((performance.now() - startMs) * 10) / 10,
                meshCount: 0,
                vertexCount: 0,
                triangleCount: 0,
                hasSeamlessNormals: false,
                ready: false,
                error: err instanceof Error ? err.message : String(err),
              };
            }
          }
        );
      }
    );

    return () => {
      cancelled = true;
    };
  }, [gl, isMobile]);

  useEffect(() => {
    if (!prepared) return;
    gl.compile(scene, camera);
    invalidate();
    return () => {
      prepared.disposables.forEach((d) => d.dispose());
    };
  }, [prepared, gl, scene, camera, invalidate]);

  useFrame((_, delta) => {
    if (!animateAmbient || !steamGroupRef.current) return;
    steamElapsed.current += Math.min(delta, 0.05);
    const t = steamElapsed.current;
    steamGroupRef.current.children.forEach((child, idx) => {
      const phase = t * 0.58 + idx * 1.65;
      const cycle = phase % 0.042;
      child.position.y = 0.008 + cycle;
      child.position.x = (idx === 0 ? -0.007 : 0.006) + Math.sin(phase * 18) * 0.0028;
      const mat = (child as THREE.Mesh).material as THREE.MeshBasicMaterial;
      mat.opacity = Math.sin(Math.min(1, cycle / 0.042) * Math.PI) * 0.22;
    });
  });

  if (!prepared) return null;

  return (
    <group
      position={[0, GLB_STAGE_Y, 0]}
      rotation={[0, prepared.previewYawRad, 0]}
      scale={GLB_STAGE_SCALE}
      name="classic-glb-stage-root"
    >
      <primitive object={prepared.root} />
      <group ref={steamGroupRef} position={prepared.steamAnchorLocal} name="classic-glb-steam">
        <mesh position={[-0.007, 0.022, 0]} material={steamMat} renderOrder={7}>
          <planeGeometry args={[0.028, 0.048]} />
        </mesh>
        <mesh position={[0.006, 0.032, -0.004]} material={steamMat} renderOrder={7}>
          <planeGeometry args={[0.024, 0.042]} />
        </mesh>
      </group>
    </group>
  );
}
