"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { createCrystalGlassMaterial, makeTeaLiquidMaterials } from "./teaOptics";
import { type TeaTextureSet } from "./teaTextures";

export type TeaVariantProps = {
  textures: TeaTextureSet;
  animateAmbient: boolean;
};

/**
 * Builds a closed double-walled LatheGeometry from an outer radial profile [radius, y] list
 * plus inner cavity thickness so glass rims and bases have authentic refractive walls.
 */
export function buildGlassVesselGeometry(
  outerPoints: readonly [number, number][],
  wall = 0.048,
  baseThickness = 0.09,
  segments = 56
): THREE.BufferGeometry {
  const pts: THREE.Vector2[] = [];

  // Bottom center outward along outer curve up to the top lip
  pts.push(new THREE.Vector2(0, outerPoints[0][1]));
  for (const [r, y] of outerPoints) {
    pts.push(new THREE.Vector2(r, y));
  }

  // Rounded top lip
  const [topR, topY] = outerPoints[outerPoints.length - 1];
  const innerTopR = Math.max(0.06, topR - wall);
  pts.push(new THREE.Vector2((topR + innerTopR) * 0.5, topY + wall * 0.36));
  pts.push(new THREE.Vector2(innerTopR, topY));

  // Inner cavity descending back to thickened base center
  const innerFloorY = outerPoints[0][1] + baseThickness;
  for (let i = outerPoints.length - 2; i >= 0; i--) {
    const [r, y] = outerPoints[i];
    const progress = i / Math.max(1, outerPoints.length - 1);
    const localY = Math.max(innerFloorY, y + baseThickness * (1 - progress * 0.85));
    const localR = Math.max(0.02, r - wall);
    pts.push(new THREE.Vector2(localR, localY));
  }
  pts.push(new THREE.Vector2(0, innerFloorY));

  const rawGeom = new THREE.LatheGeometry(pts, segments);
  // Weld vertical Lathe seam so glass & liquid specular highlights wrap 360deg without a visible seam line
  rawGeom.deleteAttribute("uv");
  const welded = mergeVertices(rawGeom, 1e-4);
  rawGeom.dispose();
  welded.computeVertexNormals();
  return welded;
}

/**
 * Builds a liquid volume BufferGeometry with a subtly concave top meniscus rim.
 */
export function buildLiquidGeometry(
  profile: readonly [number, number][],
  meniscusDip = 0.018,
  meniscusRise = 0.016,
  segments = 52
): THREE.BufferGeometry {
  const pts: THREE.Vector2[] = [];
  pts.push(new THREE.Vector2(0, profile[0][1]));
  for (const [r, y] of profile) {
    pts.push(new THREE.Vector2(r, y));
  }
  const [topR, topY] = profile[profile.length - 1];
  pts.push(new THREE.Vector2(topR, topY + meniscusRise));
  pts.push(new THREE.Vector2(topR * 0.9, topY - meniscusDip * 0.2));
  pts.push(new THREE.Vector2(topR * 0.45, topY - meniscusDip * 0.85));
  pts.push(new THREE.Vector2(0, topY - meniscusDip));

  const rawGeom = new THREE.LatheGeometry(pts, segments);
  rawGeom.deleteAttribute("uv");
  const welded = mergeVertices(rawGeom, 1e-4);
  rawGeom.dispose();
  welded.computeVertexNormals();
  const position = welded.getAttribute("position");
  const height = topY - profile[0][1];
  const levels = new Float32Array(position.count);
  for (let i = 0; i < levels.length; i++) {
    levels[i] = (position.getY(i) - profile[0][1]) / height;
  }
  welded.setAttribute("fillHeight", new THREE.BufferAttribute(levels, 1));
  return welded;
}

/**
 * Builds a textured closed LatheGeometry (preserving UVs for hammered/crystal bump maps).
 */
export function buildTexturedVesselGeometry(
  outerPoints: readonly [number, number][],
  wall = 0.048,
  baseThickness = 0.09,
  segments = 56
): THREE.BufferGeometry {
  const pts: THREE.Vector2[] = [];
  pts.push(new THREE.Vector2(0, outerPoints[0][1]));
  for (const [r, y] of outerPoints) pts.push(new THREE.Vector2(r, y));
  const [topR, topY] = outerPoints[outerPoints.length - 1];
  const innerTopR = Math.max(0.06, topR - wall);
  pts.push(new THREE.Vector2((topR + innerTopR) * 0.5, topY + wall * 0.36));
  pts.push(new THREE.Vector2(innerTopR, topY));
  const innerFloorY = outerPoints[0][1] + baseThickness;
  for (let i = outerPoints.length - 2; i >= 0; i--) {
    const [r, y] = outerPoints[i];
    const progress = i / Math.max(1, outerPoints.length - 1);
    const localY = Math.max(innerFloorY, y + baseThickness * (1 - progress * 0.85));
    const localR = Math.max(0.02, r - wall);
    pts.push(new THREE.Vector2(localR, localY));
  }
  pts.push(new THREE.Vector2(0, innerFloorY));
  // Start seam at -Z rear so front-three-quarter views remain smooth
  const geom = new THREE.LatheGeometry(pts, segments, Math.PI, Math.PI * 2);
  geom.computeVertexNormals();
  return geom;
}

/**
 * Builds a gracefully arched, V-cupped 3D botanical leaf mesh (pivots near petiole base).
 */
export function buildCurvedLeafGeometry(
  width: number,
  length: number,
  arch = 0.09,
  cup = 0.035
): THREE.PlaneGeometry {
  const geom = new THREE.PlaneGeometry(width, length, 6, 12);
  geom.translate(0, length * 0.48, 0);
  const pos = geom.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const t = THREE.MathUtils.clamp(y / length, 0, 1);
    const u = Math.abs(x / (width * 0.5));
    const zBend = Math.sin(t * Math.PI) * arch - t * t * (arch * 1.15);
    const zCup = u * cup * (1 - t * 0.35);
    pos.setZ(i, zBend + zCup);
  }
  pos.needsUpdate = true;
  geom.computeVertexNormals();
  return geom;
}

export function GlassLip({radius, height, light}: {radius: number; height: number; light: THREE.Texture}) {
  const material = useMemo(() => createCrystalGlassMaterial(light, {solidity: .96}), [light]);
  useEffect(() => () => material.dispose(), [material]);
  return (
    <mesh position={[0, height, 0]} rotation={[Math.PI / 2, 0, 0]} material={material} renderOrder={5}>
      <torusGeometry args={[radius, .011, 10, 96]} />
    </mesh>
  );
}

export function LemonWheelMesh({
  textures,
  radius = 0.36,
  thickness = 0.052,
  steeped = true,
}: {
  textures: TeaTextureSet;
  radius?: number;
  thickness?: number;
  steeped?: boolean;
}) {
  const pulp = steeped ? textures.steepedLemon : textures.lemonPulp;
  const materials = useMemo(() => {
    const rindMat = new THREE.MeshStandardMaterial({
      map: textures.lemonRind,
      roughness: 0.38,
      metalness: 0.02,
      emissive: new THREE.Color("#e8a60c"),
      emissiveIntensity: 0.16,
    });
    const faceMat = new THREE.MeshPhysicalMaterial({
      map: pulp,
      emissiveMap: pulp,
      roughness: 0.22,
      clearcoat: 0.6,
      clearcoatRoughness: 0.14,
      emissive: new THREE.Color("#f5b812"),
      emissiveIntensity: 0.48,
    });
    return [rindMat, faceMat, faceMat];
  }, [pulp, textures.lemonRind]);

  useEffect(() => {
    return () => {
      materials[0].dispose();
      materials[1].dispose();
    };
  }, [materials]);

  return (
    <mesh rotation={[Math.PI / 2, 0, 0]} material={materials} renderOrder={1}>
      <cylinderGeometry args={[radius, radius, thickness, 36]} />
    </mesh>
  );
}

export function LemonCrescentMesh({
  textures,
  radius = 0.38,
  thickness = 0.055,
}: {
  textures: TeaTextureSet;
  radius?: number;
  thickness?: number;
}) {
  const { geom, mats } = useMemo(() => {
    const half = new THREE.CylinderGeometry(radius, radius, thickness, 28, 1, false, 0, Math.PI);
    const rindMat = new THREE.MeshStandardMaterial({
      map: textures.lemonRind,
      roughness: 0.42,
    });
    const faceMat = new THREE.MeshPhysicalMaterial({
      map: textures.lemonPulp,
      emissiveMap: textures.lemonPulp,
      roughness: 0.25,
      clearcoat: 0.65,
      emissive: new THREE.Color("#e8a80c"),
      emissiveIntensity: 0.44,
      side: THREE.DoubleSide,
    });
    return { geom: half, mats: [rindMat, faceMat, faceMat] };
  }, [radius, thickness, textures.lemonPulp, textures.lemonRind]);

  useEffect(() => {
    return () => {
      geom.dispose();
      mats[0].dispose();
      mats[1].dispose();
    };
  }, [geom, mats]);

  return <mesh geometry={geom} material={mats} rotation={[Math.PI / 2, 0, 0]} renderOrder={1} />;
}

/**
 * 01 — Classic Lemon Tea: Glass teacup with 3D curved handle, saucer, amber tea, submerged lemon slice & fresh mint.
 */
export function ClassicTeaModel({ textures, animateAmbient }: TeaVariantProps) {
  const steamGroupRef = useRef<THREE.Group>(null);
  const steamElapsed = useRef(0);

  const assets = useMemo(() => {
    const cupOuter: [number, number][] = [
      [0.34, -0.58],
      [0.54, -0.54],
      [0.65, -0.47],
      [0.72, -0.4],
      [0.79, -0.27],
      [0.83, -0.14],
      [0.846, 0.00],
      [0.84, 0.12],
      [0.79, 0.36],
      [0.76, 0.48],
    ];
    const cupGeom = buildGlassVesselGeometry(cupOuter, 0.031, 0.055, 80);

    const saucerOuter: [number, number][] = [
      [0.44, -0.74],
      [0.84, -0.69],
      [1.08, -0.6],
      [1.15, -0.53],
    ];
    const saucerGeom = buildGlassVesselGeometry(saucerOuter, 0.023, 0.024, 80);

    const handleCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.75, 0.25, 0),
      new THREE.Vector3(1.06, 0.29, 0),
      new THREE.Vector3(1.22, 0.05, 0),
      new THREE.Vector3(1.13, -0.25, 0),
      new THREE.Vector3(0.72, -0.37, 0),
    ]);
    const handleGeom = new THREE.TubeGeometry(handleCurve, 38, 0.067, 20, false);

    const liquidGlazeGeom = buildLiquidGeometry(
      [
        [0.31, -0.5],
        [0.5, -0.45],
        [0.67, -0.32],
        [0.77, -0.09],
        [0.78, 0.14],
        [0.74, 0.3],
      ],
      0.014,
      0.014,
      52
    );

    const glassMat = createCrystalGlassMaterial(textures.glassLight, { tint: "#fffdf8" });
    const pressedGlass = createCrystalGlassMaterial(textures.glassLight, { solidity: 0.56, tint: "#fffdf6" });
    const saucerGlass = createCrystalGlassMaterial(textures.glassLight, { solidity: 0.34, tint: "#fffaf0", roughness: 0.03 });
    const glassInnerMat = new THREE.MeshPhysicalMaterial({
      color: "#ede0c8",
      roughness: 0.08,
      transparent: true,
      opacity: 0.07,
      depthWrite: false,
      side: THREE.BackSide,
      envMapIntensity: 1.2,
    });

    const { deepTeaMat, glazeTeaMat, meniscusMat } = makeTeaLiquidMaterials({
      lightMap: textures.transmittedLight, swatch: 0, deepColor: "#d96c04", glazeColor: "#ee980b", meniscusColor: "#ffc664",
    });
    const leafGeom = buildCurvedLeafGeometry(0.195, 0.34, 0.055, 0.032);
    const mintMat = new THREE.MeshPhysicalMaterial({
      map: textures.mintLeaf,
      transparent: true,
      alphaTest: 0.06,
      roughness: 0.38,
      clearcoat: 0.42,
      clearcoatRoughness: 0.16,
      side: THREE.DoubleSide,
    });
    const stemMat = new THREE.MeshStandardMaterial({ color: "#3d6e22", roughness: 0.55 });
    const steamMat = new THREE.MeshBasicMaterial({
      map: textures.steamWisp,
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
      side: THREE.DoubleSide,
    });

    return {
      cupGeom,
      pressedGlass,
      saucerGlass,
      saucerGeom,
      handleGeom,
      liquidGlazeGeom,
      glassMat,
      glassInnerMat,
      deepTeaMat,
      glazeTeaMat,
      meniscusMat,
      leafGeom,
      mintMat,
      stemMat,
      steamMat,
    };
  }, [textures.glassLight, textures.mintLeaf, textures.steamWisp, textures.transmittedLight]);

  useEffect(() => {
    return () => {
      assets.cupGeom.dispose();
      assets.pressedGlass.dispose();
      assets.saucerGeom.dispose();
      assets.handleGeom.dispose();
      assets.liquidGlazeGeom.dispose();
      assets.leafGeom.dispose();
      assets.glassMat.dispose();
      assets.glassInnerMat.dispose();
      assets.saucerGlass.dispose();
      assets.deepTeaMat.dispose();
      assets.glazeTeaMat.dispose();
      assets.meniscusMat.dispose();
      assets.mintMat.dispose();
      assets.stemMat.dispose();
      assets.steamMat.dispose();
    };
  }, [assets]);

  useFrame((_, delta) => {
    if (!animateAmbient || !steamGroupRef.current) return;
    steamElapsed.current += Math.min(delta, 0.05);
    const t = steamElapsed.current;
    steamGroupRef.current.children.forEach((child, idx) => {
      const phase = t * 0.62 + idx * 1.6;
      child.position.y = 0.52 + (phase % 0.52);
      child.position.x = (idx === 0 ? -0.1 : 0.08) + Math.sin(phase * 2.1) * 0.035;
      const mat = (child as THREE.Mesh).material as THREE.MeshBasicMaterial;
      mat.opacity = Math.sin(Math.min(1, (phase % 0.52) / 0.52) * Math.PI) * 0.24;
    });
  });

  return (
    <group>
      {/* Glass Cup Back Wall */}
      <mesh geometry={assets.cupGeom} material={assets.glassInnerMat} renderOrder={0} />
      {/* Golden Amber Tea Volume Filling Wall-to-Wall Inside Cup */}
      <mesh geometry={assets.liquidGlazeGeom} material={assets.deepTeaMat} renderOrder={0} />

      {/* Prominent Submerged Fresh Lemon Wheel Inside Front-Three-Quarter Wall */}
      <group position={[-0.04, -0.07, 0.39]} rotation={[0.24, 0.08, -0.14]}>
        <LemonWheelMesh textures={textures} radius={0.37} thickness={0.052} />
      </group>

      {/* Secondary Horizontal Top Lemon Slice Just Beneath Meniscus */}
      <group position={[-0.14, 0.255, -0.06]} rotation={[Math.PI / 2 - 0.14, 0.06, 0.1]}>
        <LemonWheelMesh textures={textures} radius={0.27} thickness={0.034} />
      </group>

      {/* Front Amber Tea Glaze & Crisp Rim Meniscus */}
      <mesh geometry={assets.liquidGlazeGeom} material={assets.glazeTeaMat} renderOrder={2} />
      <mesh position={[0, 0.305, 0]} rotation={[-Math.PI / 2, 0, 0]} material={assets.meniscusMat} renderOrder={3}>
        <ringGeometry args={[0.736, 0.742, 48]} />
      </mesh>

      {/* Compact Fresh 5-Leaf Mint Rosette Resting Gently Across the Tea Surface */}
      <group position={[0.14, 0.258, 0.02]} rotation={[0.24, -0.18, 0.14]} renderOrder={4}>
        <mesh material={assets.stemMat} position={[0, 0.02, 0]}>
          <cylinderGeometry args={[0.011, 0.014, 0.06, 8]} />
        </mesh>
        <mesh geometry={assets.leafGeom} material={assets.mintMat} position={[0, 0.036, 0]} rotation={[-1.24, 0.32, -1.42]} scale={0.88} />
        <mesh geometry={assets.leafGeom} material={assets.mintMat} position={[0, 0.042, 0]} rotation={[-1.08, -0.34, 1.28]} scale={0.90} />
        <mesh geometry={assets.leafGeom} material={assets.mintMat} position={[0, 0.048, 0.01]} rotation={[-0.92, 0.36, -0.42]} scale={0.84} />
        <mesh geometry={assets.leafGeom} material={assets.mintMat} position={[0, 0.052, -0.01]} rotation={[-0.78, -0.22, 0.32]} scale={0.80} />
        <mesh geometry={assets.leafGeom} material={assets.mintMat} position={[0, 0.056, 0.02]} rotation={[-1.12, 0.04, 0.06]} scale={0.74} />
      </group>

      <GlassLip light={textures.glassLight} radius={0.75} height={0.48} />
      {/* Outer Crystal Teacup, 3D Curved C-Handle & Glass Saucer */}
      <mesh geometry={assets.cupGeom} material={assets.glassMat} renderOrder={5} />
      <mesh geometry={assets.handleGeom} material={assets.pressedGlass} renderOrder={5} />
      <mesh geometry={assets.saucerGeom} material={assets.saucerGlass} renderOrder={-1} />

      {/* Gentle Steam Plumes */}
      <group ref={steamGroupRef}>
        <mesh position={[-0.1, 0.62, 0]} material={assets.steamMat} renderOrder={6}>
          <planeGeometry args={[0.36, 0.6]} />
        </mesh>
        <mesh position={[0.08, 0.76, -0.05]} material={assets.steamMat} renderOrder={6}>
          <planeGeometry args={[0.3, 0.54]} />
        </mesh>
      </group>
    </group>
  );
}

/**
 * 02 — Green Lemon Tea: Wide conical hammered glass tea bowl, chartreuse-green infusion, crescent wedge & fresh tea leaves.
 */
export function GreenTeaModel({ textures }: TeaVariantProps) {
  const assets = useMemo(() => {
    const bowlOuter: [number, number][] = [
      [0.42, -0.68],
      [0.43, -0.57],
      [0.49, -0.51],
      [0.71, -0.24],
      [0.92, 0.08],
      [1.06, 0.37],
      [1.09, 0.43],
    ];
    const bowlGeom = buildTexturedVesselGeometry(bowlOuter, 0.046, 0.095, 56);

    const liquidGlazeGeom = buildLiquidGeometry(
      [
        [0.39, -0.54],
        [0.56, -0.34],
        [0.78, -0.06],
        [0.93, 0.15],
        [0.96, 0.26],
      ],
      0.015,
      0.015,
      52
    );

    const glassMat = createCrystalGlassMaterial(textures.glassLight, { bumpMap: textures.hammeredBump, bumpScale: 0.038 });
    const glassInnerMat = new THREE.MeshPhysicalMaterial({
      color: "#e6f2d8",
      roughness: 0.12,
      bumpMap: textures.hammeredBump,
      bumpScale: 0.012,
      transparent: true,
      opacity: 0.06,
      depthWrite: false,
      side: THREE.BackSide,
    });

    const { deepTeaMat, glazeTeaMat, meniscusMat } = makeTeaLiquidMaterials({
      lightMap: textures.transmittedLight, swatch: 1, deepColor: "#96a523", glazeColor: "#b9c43b", meniscusColor: "#f7e89c",
    });
    const leafGeom = buildCurvedLeafGeometry(0.18, 0.44, 0.095, 0.028);
    const leafMat = new THREE.MeshPhysicalMaterial({
      map: textures.greenLeaf,
      transparent: true,
      alphaTest: 0.06,
      roughness: 0.34,
      clearcoat: 0.48,
      clearcoatRoughness: 0.14,
      side: THREE.DoubleSide,
    });
    const stemMat = new THREE.MeshStandardMaterial({ color: "#4d8225", roughness: 0.5 });

    return {
      bowlGeom,
      liquidGlazeGeom,
      glassMat,
      glassInnerMat,
      deepTeaMat,
      glazeTeaMat,
      meniscusMat,
      leafGeom,
      leafMat,
      stemMat,
    };
  }, [textures.glassLight, textures.greenLeaf, textures.hammeredBump, textures.transmittedLight]);

  useEffect(() => {
    return () => {
      assets.bowlGeom.dispose();
      assets.liquidGlazeGeom.dispose();
      assets.leafGeom.dispose();
      assets.glassMat.dispose();
      assets.glassInnerMat.dispose();
      assets.deepTeaMat.dispose();
      assets.glazeTeaMat.dispose();
      assets.meniscusMat.dispose();
      assets.leafMat.dispose();
      assets.stemMat.dispose();
    };
  }, [assets]);

  return (
    <group>
      <mesh geometry={assets.bowlGeom} material={assets.glassInnerMat} renderOrder={0} />
      <mesh geometry={assets.liquidGlazeGeom} material={assets.deepTeaMat} renderOrder={0} />

      {/* Prominent Submerged Crescent Lemon Slice Facing Front-Left & Submerged Steeped Tea Leaves */}
      <group position={[-0.22, -0.04, 0.34]} rotation={[0.28, -0.25, -0.52]}>
        <LemonCrescentMesh textures={textures} radius={0.39} thickness={0.056} />
      </group>
      <group position={[0.04, -0.34, 0.28]} renderOrder={1}>
        <mesh geometry={assets.leafGeom} material={assets.leafMat} rotation={[-0.42, 0.15, 0.85]} scale={0.84} />
        <mesh geometry={assets.leafGeom} material={assets.leafMat} rotation={[-0.38, -0.2, 0.35]} scale={0.78} />
        <mesh geometry={assets.leafGeom} material={assets.leafMat} rotation={[-0.48, 0.2, -0.45]} scale={0.86} />
      </group>

      {/* Luminous Green Tea Front Glaze & Crisp Rim Meniscus */}
      <mesh geometry={assets.liquidGlazeGeom} material={assets.glazeTeaMat} renderOrder={2} />
      <mesh position={[0, 0.265, 0]} rotation={[-Math.PI / 2, 0, 0]} material={assets.meniscusMat} renderOrder={3}>
        <ringGeometry args={[0.951, 0.956, 52]} />
      </mesh>

      {/* Signature Fresh Green Tea Shoot Rising Over the Right Rim */}
      <group position={[0.42, 0.2, -0.02]} rotation={[0.08, -0.18, -0.68]} renderOrder={4}>
        <mesh material={assets.stemMat} position={[0, 0.26, 0]}>
          <cylinderGeometry args={[0.012, 0.016, 0.55, 8]} />
        </mesh>
        <mesh geometry={assets.leafGeom} material={assets.leafMat} position={[0, 0.22, 0.01]} rotation={[-0.3, 0.3, 0.72]} scale={[0.95, 0.95, 1]} />
        <mesh geometry={assets.leafGeom} material={assets.leafMat} position={[0, 0.35, 0]} rotation={[-0.2, -0.25, -0.52]} scale={[0.9, 1, 1]} />
        <mesh geometry={assets.leafGeom} material={assets.leafMat} position={[0, 0.44, 0.01]} rotation={[-0.15, 0.1, 0.08]} scale={[0.8, 0.85, 1]} />
      </group>

      <GlassLip light={textures.glassLight} radius={1.075} height={0.43} />
      {/* Outer Hammered Glass Bowl */}
      <mesh geometry={assets.bowlGeom} material={assets.glassMat} renderOrder={5} />
    </group>
  );
}
