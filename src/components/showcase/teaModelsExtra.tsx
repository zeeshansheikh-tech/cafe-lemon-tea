"use client";

import { useEffect, useMemo } from "react";
import * as THREE from "three";
import {
  buildGlassVesselGeometry,
  buildLiquidGeometry,
  buildTexturedVesselGeometry,
  createCrystalGlassMaterial,
  LemonCrescentMesh,
  LemonWheelMesh,
  makeTeaLiquidMaterials,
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
  const ringVertices = radialSegs + 1;
  const totalOuterPts = outerProfile.length + 1;

  // Displace outer fluted region (below collar y = 0.26) around radial segments
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const r = Math.hypot(x, z);
    const uIdx = Math.floor(i / ringVertices);
    if (r > 0.35 && uIdx < totalOuterPts - 2 && y > -0.68 && y < 0.24) {
      const theta = Math.atan2(z, x);
      const bandWeight = Math.min(1, (0.24 - y) / 0.14) * Math.min(1, (y + 0.68) / 0.14);
      const flute = Math.pow(Math.abs(Math.sin(7 * theta)), 0.7) * 0.032 * bandWeight;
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
function buildIceCubeGeometry(size = 0.27, radius = 0.045): THREE.ExtrudeGeometry {
  const half = size * 0.5 - radius;
  const shape = new THREE.Shape();
  shape.moveTo(-half, -size * 0.5);
  shape.lineTo(half, -size * 0.5);
  shape.quadraticCurveTo(size * 0.5, -size * 0.5, size * 0.5, -half);
  shape.lineTo(size * 0.5, half);
  shape.quadraticCurveTo(size * 0.5, size * 0.5, half, size * 0.5);
  shape.lineTo(-half, size * 0.5);
  shape.quadraticCurveTo(-size * 0.5, size * 0.5, -size * 0.5, half);
  shape.lineTo(-size * 0.5, -half);
  shape.quadraticCurveTo(-size * 0.5, -size * 0.5, -half, -size * 0.5);

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: size - radius * 2,
    bevelEnabled: true,
    bevelSegments: 3,
    steps: 1,
    bevelSize: radius,
    bevelThickness: radius,
  });
  geom.center();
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
    const liquidDeepGeom = buildLiquidGeometry(
      [
        [0.42, -0.58],
        [0.48, -0.32],
        [0.56, 0.04],
        [0.61, 0.26],
        [0.64, 0.39],
      ],
      0.012,
      0.014,
      48
    );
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

    const glassMat = createCrystalGlassMaterial({ baseAlpha: 0.045, roughness: 0.045, darkEdgeColor: "#42210e" });
    const glassInnerMat = new THREE.MeshPhysicalMaterial({
      color: "#ebd2ba",
      roughness: 0.1,
      transparent: true,
      opacity: 0.08,
      depthWrite: false,
      side: THREE.BackSide,
    });
    const liquid = makeTeaLiquidMaterials({
      deepColor: "#9c3906",
      deepEmissive: "#691d00",
      glazeColor: "#c8520a",
      glazeEmissive: "#852a00",
      meniscusColor: "#f7c27c",
      specularColor: "#f8bf77",
    });

    const cinnamonMat = new THREE.MeshStandardMaterial({
      map: textures.cinnamonBark,
      roughness: 0.78,
      metalness: 0.02,
    });

    return {
      glassGeom,
      liquidDeepGeom,
      liquidGlazeGeom,
      glassMat,
      glassInnerMat,
      ...liquid,
      cinnamonMat,
    };
  }, [textures.cinnamonBark]);

  useEffect(() => {
    return () => {
      assets.glassGeom.dispose();
      assets.liquidDeepGeom.dispose();
      assets.liquidGlazeGeom.dispose();
      assets.glassMat.dispose();
      assets.glassInnerMat.dispose();
      assets.deepTeaMat.dispose();
      assets.glazeTeaMat.dispose();
      assets.meniscusMat.dispose();
      assets.cinnamonMat.dispose();
    };
  }, [assets]);

  return (
    <group>
      <mesh geometry={assets.glassGeom} material={assets.glassInnerMat} renderOrder={0} />
      <mesh geometry={assets.liquidDeepGeom} material={assets.deepTeaMat} scale={[0.98, 0.99, 0.98]} renderOrder={0} />

      {/* Submerged Half-Moon Lemon Slice */}
      <group position={[0.16, 0.02, 0.28]} rotation={[0.25, 0.22, -0.45]}>
        <LemonCrescentMesh textures={textures} radius={0.34} thickness={0.048} />
      </group>

      <mesh geometry={assets.liquidGlazeGeom} material={assets.glazeTeaMat} renderOrder={2} />
      <mesh position={[0, 0.41, 0]} rotation={[-Math.PI / 2, 0, 0]} material={assets.meniscusMat} renderOrder={3}>
        <ringGeometry args={[0.61, 0.662, 48]} />
      </mesh>

      {/* Rolled Ceylon Cinnamon Quill Resting Across Rim */}
      <group position={[0.02, 0.61, 0.08]} rotation={[0.18, 0.16, -1.42]} renderOrder={4}>
        <mesh material={assets.cinnamonMat}>
          <cylinderGeometry args={[0.085, 0.092, 1.08, 22, 1, true]} />
        </mesh>
        <mesh material={assets.cinnamonMat} position={[0.02, 0, -0.015]}>
          <cylinderGeometry args={[0.056, 0.06, 1.04, 16, 1, true]} />
        </mesh>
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

    const liquidDeepGeom = buildLiquidGeometry(
      [
        [0.29, -0.44],
        [0.48, -0.37],
        [0.6, -0.13],
        [0.64, 0.16],
        [0.66, 0.35],
      ],
      0.012,
      0.012,
      46
    );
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

    const glassMat = createCrystalGlassMaterial({ baseAlpha: 0.035, roughness: 0.035, darkEdgeColor: "#463117" });
    const innerGlassMat = createCrystalGlassMaterial({ baseAlpha: 0.025, roughness: 0.05, darkEdgeColor: "#5c421e" });
    const liquid = makeTeaLiquidMaterials({
      deepColor: "#c87a09",
      deepEmissive: "#8a4800",
      glazeColor: "#e89a16",
      glazeEmissive: "#a65902",
      meniscusColor: "#ffdf8c",
    });

    const gingerSideMat = new THREE.MeshStandardMaterial({ map: textures.gingerSkin, roughness: 0.72 });
    const gingerFaceMat = new THREE.MeshPhysicalMaterial({
      map: textures.gingerFlesh,
      roughness: 0.35,
      clearcoat: 0.35,
      emissive: new THREE.Color("#e8b820"),
      emissiveIntensity: 0.14,
    });
    const gingerMats = [gingerSideMat, gingerFaceMat, gingerFaceMat];

    return {
      outerGeom,
      innerWallGeom,
      handleGeom,
      liquidDeepGeom,
      liquidGlazeGeom,
      glassMat,
      innerGlassMat,
      ...liquid,
      gingerMats,
      gingerSideMat,
      gingerFaceMat,
    };
  }, [textures.gingerFlesh, textures.gingerSkin]);

  useEffect(() => {
    return () => {
      assets.outerGeom.dispose();
      assets.innerWallGeom.dispose();
      assets.handleGeom.dispose();
      assets.liquidDeepGeom.dispose();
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
      <mesh geometry={assets.liquidDeepGeom} material={assets.deepTeaMat} scale={[0.98, 0.99, 0.98]} renderOrder={0} />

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
        <ringGeometry args={[0.64, 0.682, 48]} />
      </mesh>

      {/* Suspended Inner Glass Wall + Outer Insulated Borosilicate Wall + Handle */}
      <mesh geometry={assets.innerWallGeom} material={assets.innerGlassMat} renderOrder={4} />
      <mesh geometry={assets.outerGeom} material={assets.glassMat} renderOrder={5} />
      <mesh geometry={assets.handleGeom} material={assets.glassMat} renderOrder={5} />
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

    const liquidDeepGeom = buildLiquidGeometry(
      [
        [0.45, -0.53],
        [0.67, -0.45],
        [0.79, -0.2],
        [0.79, 0.04],
        [0.71, 0.26],
      ],
      0.012,
      0.012,
      46
    );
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

    const glassMat = createCrystalGlassMaterial({
      bumpMap: textures.condensationBump,
      bumpScale: 0.01,
      baseAlpha: 0.036,
      roughness: 0.055,
      darkEdgeColor: "#482c0e",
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
      deepColor: "#b85c04",
      deepEmissive: "#823200",
      glazeColor: "#df860c",
      glazeEmissive: "#9f4a00",
      meniscusColor: "#ffdb7c",
    });

    const dipperMat = new THREE.MeshPhysicalMaterial({
      map: textures.beechWood,
      roughness: 0.24,
      clearcoat: 0.9,
      clearcoatRoughness: 0.08,
    });
    const honeyDripMat = new THREE.MeshPhysicalMaterial({
      color: "#eba014",
      emissive: new THREE.Color("#9e4e02"),
      emissiveIntensity: 0.35,
      roughness: 0.08,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.88,
    });

    return {
      jarGeom,
      dipperGeom,
      liquidDeepGeom,
      liquidGlazeGeom,
      glassMat,
      glassInnerMat,
      ...liquid,
      dipperMat,
      honeyDripMat,
    };
  }, [textures.beechWood, textures.condensationBump]);

  useEffect(() => {
    return () => {
      assets.jarGeom.dispose();
      assets.dipperGeom.dispose();
      assets.liquidDeepGeom.dispose();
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
      <mesh geometry={assets.jarGeom} material={assets.glassInnerMat} renderOrder={0} />
      <mesh geometry={assets.liquidDeepGeom} material={assets.deepTeaMat} scale={[0.98, 0.99, 0.98]} renderOrder={0} />

      <group position={[0.2, -0.09, 0.36]} rotation={[0.25, 0.32, -0.18]}>
        <LemonWheelMesh textures={textures} radius={0.34} thickness={0.05} />
      </group>

      <mesh geometry={assets.liquidGlazeGeom} material={assets.glazeTeaMat} renderOrder={2} />
      <mesh position={[0, 0.28, 0]} rotation={[-Math.PI / 2, 0, 0]} material={assets.meniscusMat} renderOrder={3}>
        <ringGeometry args={[0.7, 0.742, 48]} />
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

    const liquidDeepGeom = buildLiquidGeometry(
      [
        [0.39, -0.58],
        [0.42, -0.06],
        [0.44, 0.44],
        [0.45, 0.65],
      ],
      0.012,
      0.012,
      46
    );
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

    const glassMat = createCrystalGlassMaterial({
      bumpMap: textures.condensationBump,
      bumpScale: 0.013,
      baseAlpha: 0.038,
      roughness: 0.05,
      darkEdgeColor: "#354b4d",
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
      deepColor: "#b85506",
      deepEmissive: "#7c2e00",
      glazeColor: "#df7e10",
      glazeEmissive: "#a04300",
      meniscusColor: "#f7d494",
    });

    const iceGeom = buildIceCubeGeometry(0.3, 0.048);
    const iceMat = new THREE.MeshPhysicalMaterial({
      color: "#ffffff",
      emissive: new THREE.Color("#d9f1ff"),
      emissiveIntensity: 0.22,
      roughness: 0.04,
      metalness: 0.02,
      ior: 1.31,
      clearcoat: 1.0,
      clearcoatRoughness: 0.03,
      bumpMap: textures.condensationBump,
      bumpScale: 0.009,
      envMapIntensity: 2.6,
      transparent: true,
      opacity: 0.54,
      depthWrite: false,
    });

    return {
      glassGeom,
      liquidDeepGeom,
      liquidGlazeGeom,
      glassMat,
      glassInnerMat,
      ...liquid,
      iceGeom,
      iceMat,
    };
  }, [textures.condensationBump]);

  useEffect(() => {
    return () => {
      assets.glassGeom.dispose();
      assets.liquidDeepGeom.dispose();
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
      <mesh geometry={assets.glassGeom} material={assets.glassInnerMat} renderOrder={0} />
      <mesh geometry={assets.liquidDeepGeom} material={assets.deepTeaMat} scale={[0.98, 0.99, 0.98]} renderOrder={0} />

      {/* Stacked Beveled Ice Cubes Rotating Inside Tall Glass */}
      {[
        [0.04, -0.34, 0.08, 0.25, 0.4, 0.18],
        [-0.08, 0.02, 0.12, -0.35, 0.85, -0.28],
        [0.08, 0.34, 0.1, 0.42, -0.45, 0.32],
        [-0.08, 0.68, 0.02, 0.22, 0.55, -0.35],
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
        <ringGeometry args={[0.43, 0.472, 48]} />
      </mesh>

      {/* Whole Fresh Lemon Wheel Perched Prominently on Top-Right Glass Rim */}
      <group position={[0.42, 0.78, 0.06]} rotation={[0.14, -0.25, -0.26]} renderOrder={4}>
        <LemonWheelMesh textures={textures} radius={0.34} thickness={0.048} />
      </group>

      <mesh geometry={assets.glassGeom} material={assets.glassMat} renderOrder={5} />
    </group>
  );
}

/**
 * 07 — Special Lemon Tea: Faceted cut-crystal champagne coupe with baluster stem, brushed gold rim,
 * ruby-amber reserve tea & sculptural 3D helical lemon twist over the gold edge.
 */
export function SpecialTeaModel({ textures }: TeaVariantProps) {
  const assets = useMemo(() => {
    const bowlOuter: [number, number][] = [
      [0.14, 0.02],
      [0.52, 0.08],
      [0.82, 0.24],
      [0.93, 0.42],
      [0.95, 0.58],
    ];
    const stemFoot: [number, number][] = [
      [0.56, -0.78],
      [0.54, -0.72],
      [0.18, -0.62],
      [0.09, -0.44],
      [0.13, -0.24],
      [0.09, -0.06],
      [0.14, 0.02],
    ];

    const bowlGeom = buildTexturedVesselGeometry(bowlOuter, 0.042, 0.06, 56);
    const stemGeom = buildGlassVesselGeometry(stemFoot, 0.03, 0.04, 40);
    const goldRimGeom = new THREE.TorusGeometry(0.93, 0.022, 14, 64);

    const liquidDeepGeom = buildLiquidGeometry(
      [
        [0.11, 0.09],
        [0.46, 0.14],
        [0.76, 0.29],
        [0.86, 0.43],
      ],
      0.012,
      0.012,
      48
    );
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

    const glassMat = createCrystalGlassMaterial({
      bumpMap: textures.crystalBump,
      bumpScale: 0.024,
      baseAlpha: 0.06,
      roughness: 0.035,
      tint: "#fff6e5",
      fresnelBright: "#ffe6ad",
      darkEdgeColor: "#b87924",
    });
    const stemGlassMat = createCrystalGlassMaterial({
      baseAlpha: 0.09,
      roughness: 0.03,
      tint: "#fff6e5",
      fresnelBright: "#ffe7b5",
      darkEdgeColor: "#b37322",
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
      deepColor: "#7c1f03",
      deepEmissive: "#5e1500",
      glazeColor: "#a83307",
      glazeEmissive: "#781d00",
      meniscusColor: "#f8c068",
      specularColor: "#ffd482",
      deepOpacity: 0.9,
      glazeOpacity: 0.28,
    });

    const goldRimMat = new THREE.MeshStandardMaterial({
      color: "#dfb04c",
      metalness: 0.92,
      roughness: 0.18,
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
    const peelGeom = new THREE.TubeGeometry(peelCurve, 44, 0.038, 12, false);
    const peelMat = new THREE.MeshPhysicalMaterial({
      map: textures.lemonRind,
      roughness: 0.36,
      clearcoat: 0.45,
      emissive: new THREE.Color("#e8ab10"),
      emissiveIntensity: 0.22,
    });

    return {
      bowlGeom,
      stemGeom,
      goldRimGeom,
      liquidDeepGeom,
      liquidGlazeGeom,
      peelGeom,
      glassMat,
      stemGlassMat,
      glassInnerMat,
      ...liquid,
      goldRimMat,
      peelMat,
    };
  }, [textures.crystalBump, textures.lemonRind]);

  useEffect(() => {
    return () => {
      assets.bowlGeom.dispose();
      assets.stemGeom.dispose();
      assets.goldRimGeom.dispose();
      assets.liquidDeepGeom.dispose();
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
    <group>
      <mesh geometry={assets.bowlGeom} material={assets.glassInnerMat} renderOrder={0} />
      <mesh geometry={assets.liquidDeepGeom} material={assets.deepTeaMat} scale={[0.88, 0.94, 0.88]} position={[0, 0.01, 0]} renderOrder={0} />

      <mesh geometry={assets.liquidGlazeGeom} material={assets.glazeTeaMat} renderOrder={2} />
      <mesh position={[0, 0.448, 0]} rotation={[-Math.PI / 2, 0, 0]} material={assets.meniscusMat} renderOrder={3}>
        <ringGeometry args={[0.85, 0.892, 52]} />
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
