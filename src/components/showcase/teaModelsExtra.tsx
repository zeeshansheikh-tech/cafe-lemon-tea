"use client";

import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { createCrystalGlassMaterial, makeTeaLiquidMaterials } from "./teaOptics";
import {
  buildGlassVesselGeometry,
  buildLiquidGeometry,
  buildTexturedVesselGeometry,
  GlassLip,
  LemonCrescentMesh,
  LemonWheelMesh,
  type TeaVariantProps,
} from "./teaModels";

/**
 * Builds a fluted chai tumbler outer+inner geometry with radial scallops up to the smooth collar band.
 */
function buildFlutedTumblerGeometry(): THREE.BufferGeometry {
  const outerProfile: [number, number][] = [
    [0.44, -0.72],
    [0.48, -0.64],
    [0.54, -0.34],
    [0.62, 0.04],
    [0.68, 0.26],
    [0.72, 0.49],
    [0.74, 0.56],
  ];
  const radialSegs = 84;
  const geom = buildTexturedVesselGeometry(outerProfile, 0.048, 0.12, radialSegs);
  const pos = geom.attributes.position;
  const profileVertices = pos.count / (radialSegs + 1);
  const totalOuterPts = outerProfile.length + 1;

  // Displace outer fluted region (below collar y = 0.26) around radial segments
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const r = Math.hypot(x, z);
    const uIdx = i % profileVertices;
    if (r > 0.35 && uIdx < totalOuterPts - 2 && y > -0.68 && y < 0.24) {
      const theta = Math.atan2(z, x);
      const bandWeight = Math.min(1, (0.24 - y) / 0.14) * Math.min(1, (y + 0.68) / 0.14);
      const flute = Math.pow(Math.abs(Math.sin(14 * theta)), 0.7) * 0.032 * bandWeight;
      const scale = (r + flute) / r;
      pos.setX(i, x * scale);
      pos.setZ(i, z * scale);
    }
  }
  pos.needsUpdate = true;
  geom.computeVertexNormals();
  return geom;
}

/**
 * Builds a smooth beveled rounded-box crystal ice cube geometry.
 */
function buildIceCubeGeometry(size: number, radius: number) {
  const geom = new RoundedBoxGeometry(size * 1.12, size, size * .91, 3, radius);
  const pos = geom.getAttribute("position");
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    pos.setXYZ(i, x + .021*Math.sin(12*y + 7*z), y + .012*Math.cos(14*x - 8*z), z);
  }
  geom.computeVertexNormals();
  return geom;
}

/**
 * 03 — Masala Lemon Tea: 14-flute vintage chai tumbler, deep spiced amber tea, lemon crescent,
 * rolled cinnamon quill across the rim and sculpted 8-point star anise pod at the base.
 */
export function MasalaTeaModel({ textures }: TeaVariantProps) {
  const assets = useMemo(() => {
    const glassGeom = buildFlutedTumblerGeometry();
    const liquidGlazeGeom = buildLiquidGeometry(
      [
        [0.44, -0.59],
        [0.5, -0.32],
        [0.58, 0.04],
        [0.64, 0.26],
        [0.66, 0.4],
      ],
      0.014,
      0.016,
      52
    );

    const glassMat = createCrystalGlassMaterial(textures.glassLight, { roughness: 0.045 });
    const glassInnerMat = new THREE.MeshPhysicalMaterial({
      color: "#ebd2ba",
      roughness: 0.1,
      transparent: true,
      opacity: 0.08,
      depthWrite: false,
      side: THREE.BackSide,
    });
    const liquid = makeTeaLiquidMaterials({
      lightMap: textures.transmittedLight, swatch: 2,
      deepColor: "#9c3906",
      glazeColor: "#c8520a",
      meniscusColor: "#f7c27c",
    });

    const cinnamonMat = new THREE.MeshStandardMaterial({
      map: textures.cinnamonBark,
      bumpMap: textures.barkBump,
      bumpScale: 0.036,
      roughness: 0.68,
      metalness: 0.02,
      side: THREE.DoubleSide,
    });
    const cinnamonCapMat = new THREE.MeshStandardMaterial({
      color: "#8b4b1e",
      bumpMap: textures.barkBump,
      bumpScale: 0.02,
      roughness: 0.72,
      side: THREE.DoubleSide,
    });

    return {
      glassGeom,
      liquidGlazeGeom,
      glassMat,
      glassInnerMat,
      ...liquid,
      cinnamonMat,
      cinnamonCapMat,
    };
  }, [textures.glassLight, textures.transmittedLight, textures.cinnamonBark, textures.barkBump]);

  useEffect(() => {
    return () => {
      assets.glassGeom.dispose();
      assets.liquidGlazeGeom.dispose();
      assets.glassMat.dispose();
      assets.glassInnerMat.dispose();
      assets.deepTeaMat.dispose();
      assets.glazeTeaMat.dispose();
      assets.meniscusMat.dispose();
      assets.cinnamonMat.dispose();
      assets.cinnamonCapMat.dispose();
    };
  }, [assets]);

  return (
    <group>
      <GlassLip light={textures.glassLight} radius={0.73} height={0.56} />
      <mesh geometry={assets.glassGeom} material={assets.glassInnerMat} renderOrder={0} />
      <mesh geometry={assets.liquidGlazeGeom} material={assets.deepTeaMat} renderOrder={0} />

      {/* Submerged Half-Moon Lemon Slice */}
      <group position={[0.16, 0.02, 0.28]} rotation={[0.25, 0.22, -0.45]}>
        <LemonCrescentMesh textures={textures} radius={0.34} thickness={0.048} />
      </group>

      <mesh geometry={assets.liquidGlazeGeom} material={assets.glazeTeaMat} renderOrder={2} />
      <mesh position={[0, 0.41, 0]} rotation={[-Math.PI / 2, 0, 0]} material={assets.meniscusMat} renderOrder={3}>
        <ringGeometry args={[0.656, 0.662, 48]} />
      </mesh>

      {/* Rolled Ceylon Cinnamon Quill Resting Across Rim */}
      <group position={[0.02, 0.61, 0.08]} rotation={[0.18, 0.16, -1.42]} renderOrder={4}>
        <mesh material={assets.cinnamonMat}>
          <cylinderGeometry args={[0.085, 0.092, 1.08, 28, 1, true]} />
        </mesh>
        <mesh material={assets.cinnamonMat} position={[0.018, 0, -0.014]}>
          <cylinderGeometry args={[0.054, 0.058, 1.05, 20, 1, true]} />
        </mesh>
        {[-0.535, 0.535].map((yEnd, i) => (
          <mesh key={i} position={[0, yEnd, 0]} rotation={[Math.PI / 2, 0, 0]} material={assets.cinnamonCapMat}>
            <ringGeometry args={[0.052, 0.088, 24]} />
          </mesh>
        ))}
      </group>

      <mesh geometry={assets.glassGeom} material={assets.glassMat} renderOrder={5} />
    </group>
  );
}

/**
 * 04 — Ginger Lemon Tea: True insulated double-wall borosilicate mug with crystal handle,
 * suspended inner cavity, warm amber tea, layered ginger slices & whole ginger rhizome.
 */
export function GingerTeaModel({ textures }: TeaVariantProps) {
  const assets = useMemo(() => {
    const outerMug: [number, number][] = [
      [0.44, -0.7],
      [0.64, -0.62],
      [0.77, -0.32],
      [0.82, 0.06],
      [0.8, 0.42],
      [0.78, 0.58],
    ];
    const innerChamber: [number, number][] = [
      [0.32, -0.49],
      [0.52, -0.43],
      [0.64, -0.18],
      [0.69, 0.14],
      [0.7, 0.46],
      [0.72, 0.58],
    ];
    const outerGeom = buildGlassVesselGeometry(outerMug, 0.036, 0.07, 56);
    const innerWallGeom = buildGlassVesselGeometry(innerChamber, 0.03, 0.04, 52);

    const handleCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.77, 0.32, 0),
      new THREE.Vector3(1.1, 0.34, 0),
      new THREE.Vector3(1.22, 0.04, 0),
      new THREE.Vector3(1.12, -0.28, 0),
      new THREE.Vector3(0.74, -0.38, 0),
    ]);
    const handleGeom = new THREE.TubeGeometry(handleCurve, 38, 0.056, 20, false);

    const liquidGlazeGeom = buildLiquidGeometry(
      [
        [0.31, -0.45],
        [0.5, -0.39],
        [0.62, -0.14],
        [0.66, 0.16],
        [0.68, 0.36],
      ],
      0.014,
      0.014,
      50
    );

    const glassMat = createCrystalGlassMaterial(textures.glassLight, { roughness: 0.035, tint: "#fffdf8" });
    const handleMat = createCrystalGlassMaterial(textures.glassLight, { solidity: 0.56, tint: "#fffdf6" });
    const innerGlassMat = createCrystalGlassMaterial(textures.glassLight, { roughness: 0.05 });
    const liquid = makeTeaLiquidMaterials({
      lightMap: textures.transmittedLight, swatch: 3,
      deepColor: "#c87a09",
      glazeColor: "#e89a16",
      meniscusColor: "#ffdf8c",
    });

    const gingerSideMat = new THREE.MeshStandardMaterial({
      color: "#d9a74c",
      map: textures.gingerSkin,
      roughness: 0.62,
      emissive: new THREE.Color("#b47616"),
      emissiveIntensity: 0.22,
    });
    const gingerFaceMat = new THREE.MeshPhysicalMaterial({
      color: "#ffebaf",
      map: textures.gingerFlesh,
      roughness: 0.25,
      clearcoat: 0.45,
      emissive: new THREE.Color("#f0bc2e"),
      emissiveIntensity: 0.44,
    });
    const gingerMats = [gingerSideMat, gingerFaceMat, gingerFaceMat];

    return {
      outerGeom,
      handleMat,
      innerWallGeom,
      handleGeom,
      liquidGlazeGeom,
      glassMat,
      innerGlassMat,
      ...liquid,
      gingerMats,
      gingerSideMat,
      gingerFaceMat,
    };
  }, [textures.glassLight, textures.transmittedLight, textures.gingerFlesh, textures.gingerSkin]);

  useEffect(() => {
    return () => {
      assets.outerGeom.dispose();
      assets.handleMat.dispose();
      assets.innerWallGeom.dispose();
      assets.handleGeom.dispose();
      assets.liquidGlazeGeom.dispose();
      assets.glassMat.dispose();
      assets.innerGlassMat.dispose();
      assets.deepTeaMat.dispose();
      assets.glazeTeaMat.dispose();
      assets.meniscusMat.dispose();
      assets.gingerSideMat.dispose();
      assets.gingerFaceMat.dispose();
    };
  }, [assets]);

  return (
    <group>
      <GlassLip light={textures.glassLight} radius={0.77} height={0.58} />
      <mesh geometry={assets.liquidGlazeGeom} material={assets.deepTeaMat} renderOrder={0} />

      {/* Half-Moon Lemon Slice + 3 Layered Submerged Ginger Coins */}
      <group position={[0.1, 0.16, 0.28]} rotation={[0.3, 0.12, -0.35]}>
        <LemonCrescentMesh textures={textures} radius={0.34} thickness={0.048} />
      </group>
      {[
        [-0.08, -0.2, 0.26, -0.45, 0.25],
        [-0.04, -0.28, 0.24, -0.62, -0.1],
        [0.02, -0.36, 0.2, -0.78, 0.3],
      ].map(([x, y, z, rx, rz], idx) => (
        <mesh
          key={idx}
          position={[x, y, z]}
          rotation={[rx, 0.18, rz]}
          scale={[1.18, 1, 0.85]}
          material={assets.gingerMats}
          renderOrder={1}
        >
          <cylinderGeometry args={[0.24, 0.24, 0.042, 24]} />
        </mesh>
      ))}

      <mesh geometry={assets.liquidGlazeGeom} material={assets.glazeTeaMat} renderOrder={2} />
      <mesh position={[0, 0.368, 0]} rotation={[-Math.PI / 2, 0, 0]} material={assets.meniscusMat} renderOrder={3}>
        <ringGeometry args={[0.676, 0.682, 48]} />
      </mesh>

      {/* Suspended Inner Glass Wall + Outer Insulated Borosilicate Wall + Handle */}
      <mesh geometry={assets.innerWallGeom} material={assets.innerGlassMat} renderOrder={4} />
      <mesh geometry={assets.outerGeom} material={assets.glassMat} renderOrder={5} />
      <mesh geometry={assets.handleGeom} material={assets.handleMat} renderOrder={5} />
    </group>
  );
}

/**
 * 05 — Honey Lemon Tea: Squat bulbous glass honey cup with condensation droplets, golden lemon wheel,
 * grooved lathed beechwood honey dipper glazed in amber honey across rim + hexagonal honeycomb accent.
 */
export function HoneyTeaModel({ textures }: TeaVariantProps) {
  const assets = useMemo(() => {
    const jarOuter: [number, number][] = [
      [0.52, -0.66],
      [0.74, -0.58],
      [0.88, -0.3],
      [0.88, -0.02],
      [0.78, 0.26],
      [0.68, 0.45],
      [0.67, 0.51],
    ];
    const jarGeom = buildTexturedVesselGeometry(jarOuter, 0.044, 0.09, 56);

    const dipperProfile: THREE.Vector2[] = [
      new THREE.Vector2(0, -0.04),
      new THREE.Vector2(0.11, -0.02),
      new THREE.Vector2(0.15, 0.03),
      new THREE.Vector2(0.08, 0.06),
      new THREE.Vector2(0.16, 0.09),
      new THREE.Vector2(0.08, 0.12),
      new THREE.Vector2(0.16, 0.15),
      new THREE.Vector2(0.08, 0.18),
      new THREE.Vector2(0.15, 0.21),
      new THREE.Vector2(0.09, 0.24),
      new THREE.Vector2(0.032, 0.28),
      new THREE.Vector2(0.028, 1.05),
      new THREE.Vector2(0.056, 1.12),
      new THREE.Vector2(0, 1.16),
    ];
    const dipperGeom = new THREE.LatheGeometry(dipperProfile, 28);
    dipperGeom.computeVertexNormals();

    const liquidGlazeGeom = buildLiquidGeometry(
      [
        [0.47, -0.54],
        [0.7, -0.46],
        [0.82, -0.21],
        [0.82, 0.04],
        [0.74, 0.27],
      ],
      0.014,
      0.014,
      50
    );

    const glassMat = createCrystalGlassMaterial(textures.glassLight, {
      bumpMap: textures.condensationBump,
      bumpScale: 0.01,
      roughness: 0.055,
    });
    const glassInnerMat = new THREE.MeshPhysicalMaterial({
      color: "#efddc4",
      roughness: 0.12,
      transparent: true,
      opacity: 0.07,
      depthWrite: false,
      side: THREE.BackSide,
    });
    const liquid = makeTeaLiquidMaterials({
      lightMap: textures.transmittedLight, swatch: 4,
      deepColor: "#b85c04",
      glazeColor: "#df860c",
      meniscusColor: "#ffdb7c",
    });

    const dipperMat = new THREE.MeshPhysicalMaterial({
      map: textures.beechWood,
      bumpMap: textures.barkBump,
      bumpScale: 0.01,
      roughness: 0.22,
      clearcoat: 0.94,
      clearcoatRoughness: 0.07,
    });
    const honeyDripMat = new THREE.MeshPhysicalMaterial({
      color: "#f2ae1c",
      emissive: new THREE.Color("#ba6204"),
      emissiveIntensity: 0.42,
      roughness: 0.06,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.9,
    });

    return {
      jarGeom,
      dipperGeom,
      liquidGlazeGeom,
      glassMat,
      glassInnerMat,
      ...liquid,
      dipperMat,
      honeyDripMat,
    };
  }, [textures.glassLight, textures.transmittedLight, textures.beechWood, textures.barkBump, textures.condensationBump]);

  useEffect(() => {
    return () => {
      assets.jarGeom.dispose();
      assets.dipperGeom.dispose();
      assets.liquidGlazeGeom.dispose();
      assets.glassMat.dispose();
      assets.glassInnerMat.dispose();
      assets.deepTeaMat.dispose();
      assets.glazeTeaMat.dispose();
      assets.meniscusMat.dispose();
      assets.dipperMat.dispose();
      assets.honeyDripMat.dispose();
    };
  }, [assets]);

  return (
    <group>
      <GlassLip light={textures.glassLight} radius={0.66} height={0.51} />
      <mesh geometry={assets.jarGeom} material={assets.glassInnerMat} renderOrder={0} />
      <mesh geometry={assets.liquidGlazeGeom} material={assets.deepTeaMat} renderOrder={0} />

      <group position={[0.2, -0.09, 0.36]} rotation={[0.25, 0.32, -0.18]}>
        <LemonWheelMesh textures={textures} radius={0.34} thickness={0.05} />
      </group>

      <mesh geometry={assets.liquidGlazeGeom} material={assets.glazeTeaMat} renderOrder={2} />
      <mesh position={[0, 0.28, 0]} rotation={[-Math.PI / 2, 0, 0]} material={assets.meniscusMat} renderOrder={3}>
        <ringGeometry args={[0.736, 0.742, 48]} />
      </mesh>

      {/* Grooved Wooden Honey Dipper Across Rim + Viscous Amber Drip */}
      <group position={[-0.45, 0.56, 0.08]} rotation={[0.1, 0.14, -1.42]} renderOrder={4}>
        <mesh geometry={assets.dipperGeom} material={assets.dipperMat} />
        <mesh position={[-0.18, 0.06, 0.02]} rotation={[0, 0, 1.42]} material={assets.honeyDripMat} scale={[0.72, 1.65, 0.72]}>
          <sphereGeometry args={[0.048, 14, 14]} />
        </mesh>
      </group>

      <mesh geometry={assets.jarGeom} material={assets.glassMat} renderOrder={5} />
    </group>
  );
}

/**
 * 06 — Ice Lemon Tea: Tall highball Collins crystal glass, chilled condensation mist,
 * stacked beveled crystal ice cubes, crisp caramel tea & notched wheel perched on rim.
 */
export function IceTeaModel({ textures }: TeaVariantProps) {
  const assets = useMemo(() => {
    const highball: [number, number][] = [
      [0.42, -0.78],
      [0.44, -0.58],
      [0.47, -0.06],
      [0.49, 0.46],
      [0.51, 0.8],
    ];
    const glassGeom = buildTexturedVesselGeometry(highball, 0.042, 0.18, 52);

    const liquidGlazeGeom = buildLiquidGeometry(
      [
        [0.41, -0.59],
        [0.44, -0.06],
        [0.46, 0.44],
        [0.47, 0.66],
      ],
      0.014,
      0.014,
      48
    );

    const glassMat = createCrystalGlassMaterial(textures.glassLight, {
      bumpMap: textures.condensationBump,
      bumpScale: 0.013,
      roughness: 0.05,
    });
    const glassInnerMat = new THREE.MeshPhysicalMaterial({
      color: "#d9ecee",
      roughness: 0.1,
      transparent: true,
      opacity: 0.07,
      depthWrite: false,
      side: THREE.BackSide,
    });
    const liquid = makeTeaLiquidMaterials({
      lightMap: textures.transmittedLight, swatch: 5,
      deepColor: "#b85506",
      glazeColor: "#df7e10",
      meniscusColor: "#f7d494",
    });

    const iceGeom = buildIceCubeGeometry(0.3, 0.048);
    const iceMat = createCrystalGlassMaterial(textures.glassLight, {
      ior: 1.31,
      roughness: 0.045,
      bumpMap: textures.condensationBump,
      bumpScale: 0.016,
      solidity: 0.24,
      tint: "#fffdf6",
      innerWarmth: 0.24,
    });

    return {
      glassGeom,
      liquidGlazeGeom,
      glassMat,
      glassInnerMat,
      ...liquid,
      iceGeom,
      iceMat,
    };
  }, [textures.glassLight, textures.transmittedLight, textures.condensationBump]);

  useEffect(() => {
    return () => {
      assets.glassGeom.dispose();
      assets.liquidGlazeGeom.dispose();
      assets.iceGeom.dispose();
      assets.glassMat.dispose();
      assets.glassInnerMat.dispose();
      assets.deepTeaMat.dispose();
      assets.glazeTeaMat.dispose();
      assets.meniscusMat.dispose();
      assets.iceMat.dispose();
    };
  }, [assets]);

  return (
    <group>
      <GlassLip light={textures.glassLight} radius={0.5} height={0.8} />
      <mesh geometry={assets.glassGeom} material={assets.glassInnerMat} renderOrder={0} />
      <mesh geometry={assets.liquidGlazeGeom} material={assets.deepTeaMat} renderOrder={0} />

      {/* Stacked Beveled Ice Cubes Rotating Inside Tall Glass */}
      {[
        [-0.12, -0.30, 0.12, 0.25, 0.4, 0.18],
        [0.13, -0.02, 0.18, -0.35, 0.85, -0.28],
        [-0.10, 0.32, 0.18, 0.42, -0.45, 0.32],
        [0.085, 0.66, 0.1, 0.22, 0.55, -0.35],
      ].map(([x, y, z, rx, ry, rz], idx) => (
        <mesh
          key={idx}
          geometry={assets.iceGeom}
          material={assets.iceMat}
          position={[x, y, z]}
          rotation={[rx, ry, rz]}
          renderOrder={1}
        />
      ))}

      <mesh geometry={assets.liquidGlazeGeom} material={assets.glazeTeaMat} renderOrder={2} />
      <mesh position={[0, 0.665, 0]} rotation={[-Math.PI / 2, 0, 0]} material={assets.meniscusMat} renderOrder={3}>
        <ringGeometry args={[0.466, 0.472, 48]} />
      </mesh>

      {/* Whole Fresh Lemon Wheel Perched Prominently on Top-Right Glass Rim */}
      <group position={[0.42, 0.78, 0.06]} rotation={[0.14, -0.25, -0.26]} renderOrder={4}>
        <LemonWheelMesh textures={textures} radius={0.34} thickness={0.048} steeped={false} />
      </group>

      <mesh geometry={assets.glassGeom} material={assets.glassMat} renderOrder={5} />
    </group>
  );
}

// Two families of diagonal wheel cuts intersect below the smooth collar. Each groove has
// real sloping sides, so the studio strips travel through the cuts as the coupe turns.
function cutCrystalBowl(profile: [number, number][]) {
  const segments = 144;
  const rows = 54;
  const curve = new THREE.SplineCurve(profile.map(([r, y]) => new THREE.Vector2(r, y)));
  const dense: [number, number][] = curve.getPoints(rows).map(p => [p.x, p.y]);
  const shell = buildTexturedVesselGeometry(dense, .032, .045, segments);
  const pos = shell.getAttribute("position");
  const stride = pos.count / (segments + 1);
  for (let column = 0; column <= segments; column++) {
    const angle = column * Math.PI * 2 / segments;
    for (let row = 1; row < rows; row++) {
      const i = column * stride + row + 1;
      const [radius, y] = dense[row];
      const lower = THREE.MathUtils.smoothstep(y, .022, .075);
      const collar = 1 - THREE.MathUtils.smoothstep(y, .38, .49);
      const left = Math.abs(Math.sin(angle * 10 + y * 11));
      const right = Math.abs(Math.sin(angle * 10 - y * 11));
      const groove = Math.max(0, 1 - 3.1 * Math.min(left, right));
      const factor = 1 - .029 * lower * collar * groove / radius;
      pos.setXYZ(i, pos.getX(i) * factor, y, pos.getZ(i) * factor);
    }
  }
  shell.computeVertexNormals();
  return shell;
}

function zestRibbon(curve: THREE.CatmullRomCurve3) {
  const steps = 48;
  const ribbon = new THREE.PlaneGeometry(1, 1, 1, steps);
  const pos = ribbon.getAttribute("position");
  const frames = curve.computeFrenetFrames(steps, false);
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const center = curve.getPointAt(t);
    const width = .014 + .043 * Math.pow(Math.sin(Math.PI*t), .6);
    const edge = frames.normals[i].clone().applyAxisAngle(frames.tangents[i], 4.1*t).multiplyScalar(width);
    pos.setXYZ(i*2, center.x-edge.x, center.y-edge.y, center.z-edge.z);
    pos.setXYZ(i*2+1, center.x+edge.x, center.y+edge.y, center.z+edge.z);
  }
  ribbon.computeVertexNormals();
  return ribbon;
}

/**
 * 07 — Special Lemon Tea: Faceted cut-crystal champagne coupe with baluster stem, brushed gold rim,
 * ruby-amber reserve tea & sculptural 3D helical lemon twist over the gold edge.
 */
export function SpecialTeaModel({ textures }: TeaVariantProps) {
  const assets = useMemo(() => {
    const bowlOuter: [number, number][] = [
      [.14,.02], [.34,.045], [.52,.08], [.70,.15], [.82,.24],
      [.89,.33], [.93,.42], [.947,.50], [.95,.58],
    ];
    const stemProfile: [number, number][] = [
      [.48,-.91], [.54,-.885], [.51,-.856], [.29,-.82],
      [.13,-.75], [.079,-.66], [.062,-.36], [.069,-.27], [.115,-.20],
      [.134,-.14], [.105,-.08], [.074,-.045], [.14,.021],
    ];
    const bowlGeom = cutCrystalBowl(bowlOuter);
    const stemCurve = new THREE.SplineCurve(stemProfile.map(([r, y]) => new THREE.Vector2(r, y)));
    const stemPoints = [
      new THREE.Vector2(0, -0.91),
      ...stemCurve.getPoints(54),
      new THREE.Vector2(0, 0.021),
    ];
    const stemGeom = new THREE.LatheGeometry(stemPoints, 96);
    // Subtle radial crystal fluting on flared base foot and baluster knop
    const stemPos = stemGeom.getAttribute("position");
    for (let i = 0; i < stemPos.count; i++) {
      const x = stemPos.getX(i), y = stemPos.getY(i), z = stemPos.getZ(i);
      const r = Math.hypot(x, z);
      if (r > 0.03) {
        const theta = Math.atan2(z, x);
        const footWeight = y < -0.74 ? THREE.MathUtils.smoothstep(y, -0.905, -0.84) * (1 - THREE.MathUtils.smoothstep(y, -0.81, -0.73)) : 0;
        const knopWeight = y > -0.25 && y < -0.07 ? Math.sin(((y + 0.25) / 0.18) * Math.PI) : 0;
        const rib = (footWeight * 0.012 + knopWeight * 0.008) * Math.cos(theta * 14);
        const s = (r + rib) / r;
        stemPos.setX(i, x * s);
        stemPos.setZ(i, z * s);
      }
    }
    stemGeom.computeVertexNormals();
    const goldRimGeom = new THREE.TorusGeometry(.942, .014, 14, 96);

    const liquidGlazeGeom = buildLiquidGeometry(
      [
        [0.12, 0.08],
        [0.49, 0.13],
        [0.79, 0.28],
        [0.89, 0.44],
      ],
      0.014,
      0.014,
      52
    );

    const glassMat = createCrystalGlassMaterial(textures.glassLight, {
      bumpMap: textures.crystalBump,
      bumpScale: .016,
      solidity: .14,
      roughness: 0.03,
      tint: "#fff3d6",
      innerWarmth: 0.24,
    });
    const stemGlassMat = createCrystalGlassMaterial(textures.glassLight, {
      bumpMap: textures.crystalBump,
      bumpScale: 0.012,
      roughness: 0.025,
      solidity: 0.25,
      tint: "#ffecc4",
      innerWarmth: 0.48,
    });
    const glassInnerMat = new THREE.MeshPhysicalMaterial({
      color: "#d49a4c",
      roughness: 0.08,
      transparent: true,
      opacity: 0.08,
      depthWrite: false,
      side: THREE.BackSide,
    });
    const liquid = makeTeaLiquidMaterials({
      lightMap: textures.transmittedLight, swatch: 6,
      deepColor: "#8a2303",
      glazeColor: "#bd3e07",
      meniscusColor: "#ffd074",
    });

    const goldRimMat = new THREE.MeshStandardMaterial({
      color: "#f2cb65",
      emissive: new THREE.Color("#6e4906"),
      emissiveIntensity: 0.26,
      metalness: 0.9,
      roughness: 0.14,
    });

    const peelCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.32, 0.44, -0.02),
      new THREE.Vector3(-0.62, 0.72, 0.14),
      new THREE.Vector3(-0.84, 0.78, 0.06),
      new THREE.Vector3(-0.98, 0.62, -0.08),
      new THREE.Vector3(-0.88, 0.42, 0.12),
      new THREE.Vector3(-1.02, 0.24, 0.24),
      new THREE.Vector3(-0.86, 0.14, 0.2),
    ]);
    const peelGeom = zestRibbon(peelCurve);
    const peelMat = new THREE.MeshPhysicalMaterial({
      map: textures.lemonRind,
      side: THREE.DoubleSide,
      roughness: 0.36,
      clearcoat: 0.45,
      emissive: new THREE.Color("#e8ab10"),
      emissiveIntensity: 0.22,
    });

    return {
      bowlGeom,
      stemGeom,
      goldRimGeom,
      liquidGlazeGeom,
      peelGeom,
      glassMat,
      stemGlassMat,
      glassInnerMat,
      ...liquid,
      goldRimMat,
      peelMat,
    };
  }, [textures.glassLight, textures.transmittedLight, textures.crystalBump, textures.lemonRind]);

  useEffect(() => {
    return () => {
      assets.bowlGeom.dispose();
      assets.stemGeom.dispose();
      assets.goldRimGeom.dispose();
      assets.liquidGlazeGeom.dispose();
      assets.peelGeom.dispose();
      assets.glassMat.dispose();
      assets.stemGlassMat.dispose();
      assets.glassInnerMat.dispose();
      assets.deepTeaMat.dispose();
      assets.glazeTeaMat.dispose();
      assets.meniscusMat.dispose();
      assets.goldRimMat.dispose();
      assets.peelMat.dispose();
    };
  }, [assets]);

  return (
    <group scale={[.92, 1.13, .92]} position={[0,.08,0]}>
      <mesh geometry={assets.bowlGeom} material={assets.glassInnerMat} renderOrder={0} />
      <mesh geometry={assets.liquidGlazeGeom} material={assets.deepTeaMat} renderOrder={0} />

      <mesh geometry={assets.liquidGlazeGeom} material={assets.glazeTeaMat} renderOrder={2} />
      <mesh position={[0, 0.448, 0]} rotation={[-Math.PI / 2, 0, 0]} material={assets.meniscusMat} renderOrder={3}>
        <ringGeometry args={[0.886, 0.892, 52]} />
      </mesh>

      {/* Helical Citrus Peel Twist Draped Over Gold Coupe Rim */}
      <mesh geometry={assets.peelGeom} material={assets.peelMat} renderOrder={4} />

      {/* Faceted Crystal Bowl, Brushed Gold Rim & Baluster Stem + Foot */}
      <mesh geometry={assets.stemGeom} material={assets.stemGlassMat} renderOrder={5} />
      <mesh geometry={assets.bowlGeom} material={assets.glassMat} renderOrder={5} />
      <mesh geometry={assets.goldRimGeom} material={assets.goldRimMat} position={[0, 0.578, 0]} rotation={[Math.PI / 2, 0, 0]} renderOrder={5} />
    </group>
  );
}
