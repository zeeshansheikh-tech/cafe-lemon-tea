"use client";

import { Environment, Lightformer } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { gsap } from "gsap";
import Image from "next/image";
import { Component, memo, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import * as THREE from "three";
import { productArt, type Beverage } from "./collection";
import { ClassicGlbModel } from "./ClassicGlbModel";
import { ClassicTeaModel, GreenTeaModel, type TeaVariantProps } from "./teaModels";
import { ClassicPhotograph } from "./ClassicPhotograph";
import { photographicHandoff } from "./photographicHandoff";
import {
  GingerTeaModel,
  HoneyTeaModel,
  IceTeaModel,
  MasalaTeaModel,
  SpecialTeaModel,
} from "./teaModelsExtra";
import { acquireTeaTextures, getDetailTexture, preloadDetailTextures, releaseTeaTextures, type TeaTextureSet } from "./teaTextures";
import styles from "./showcase.module.css";

export type ClassicRendererMode = "glb" | "procedural" | "photo";

type StageProps = {
  items: readonly Beverage[];
  activeIndex: number;
  previousIndex: number | null;
  dir: 1 | -1;
  transitionToken: number;
  reduced: boolean;
  running: boolean;
  canvasActive: boolean;
  onWebglFallback?: (fallback: boolean) => void;
};

type ErrorBoundaryProps = {
  onError: () => void;
  children: ReactNode;
};

class WebglErrorBoundary extends Component<ErrorBoundaryProps, { hasError: boolean }> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    return this.state.hasError ? null : this.props.children;
  }
}

function canCreateWebGL(): boolean {
  if (typeof document === "undefined") return true;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl2") || canvas.getContext("webgl") || canvas.getContext("experimental-webgl"))
    );
  } catch {
    return false;
  }
}

function renderTeaModel(id: string, props: TeaVariantProps) {
  switch (id) {
    case "green":
      return <GreenTeaModel {...props} />;
    case "masala":
      return <MasalaTeaModel {...props} />;
    case "ginger":
      return <GingerTeaModel {...props} />;
    case "honey":
      return <HoneyTeaModel {...props} />;
    case "ice":
      return <IceTeaModel {...props} />;
    case "special":
      return <SpecialTeaModel {...props} />;
    default:
      return null;
  }
}

type SatelliteCardProps = {
  imageSrc: string;
  position: [number, number, number];
  scale: number;
  rotation: [number, number, number];
  phase: number;
  running: boolean;
};

function SatelliteIngredient({
  imageSrc,
  position,
  scale,
  rotation,
  phase,
  running,
}: SatelliteCardProps) {
  const groupRef = useRef<THREE.Group>(null);
  const floatElapsed = useRef(0);
  const texture = useMemo(() => getDetailTexture(imageSrc), [imageSrc]);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    if (running) floatElapsed.current += Math.min(delta, 0.05);
    const t = floatElapsed.current + phase;
    groupRef.current.position.y = Math.sin(t * 1.15) * 0.06;
    groupRef.current.rotation.z = Math.cos(t * 0.85) * 0.04;
  });

  return (
    <group position={position} rotation={rotation}>
      <group ref={groupRef}>
        <mesh renderOrder={6}>
          <planeGeometry args={[scale, scale]} />
          <meshBasicMaterial
            map={texture}
            transparent
            alphaTest={0.08}
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>
    </group>
  );
}

// The one-frame environment captures six cube faces whenever its children change.
// Keep those children stable through carousel selections and scroll visibility updates.
const StudioLighting = memo(function StudioLighting() {
  return (
    <>
      <ambientLight intensity={0.25} color="#fff9ee" />
      <directionalLight position={[3.6, 5.2, 4.4]} intensity={1.75} color="#fff5e0" />
      <directionalLight position={[-4.2, 2.1, 3.0]} intensity={0.54} color="#f5f8ff" />
      <spotLight position={[0.2, 1.4, -4.8]} angle={0.62} penumbra={0.85} intensity={2.4} color="#ffd482" />

      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={3.4} color="#fff7e2" position={[-6, 1.6, 3.8]} scale={[2.6, 8.5, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={4.0} color="#ffffff" position={[6, 1.8, 3.4]} scale={[1.15, 8.5, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={1.8} color="#fffaf0" position={[3.2, 5.8, -3.2]} scale={[3.2, 2.2, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={3.6} color="#ffe39f" position={[0, 1.8, -6]} scale={[6.5, 5.5, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={0.04} color="#1e150b" position={[-4.5, -1.5, 3.8]} scale={[3, 7, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={0.04} color="#1e150b" position={[4.5, -1.5, 3.8]} scale={[3, 7, 1]} target={[0, 0, 0]} />
      </Environment>
    </>
  );
});

function TeaSceneRig({
  items,
  activeIndex,
  previousIndex,
  dir,
  transitionToken,
  reduced,
  running,
  textures,
  classicRenderer,
  classicPhoto,
  isMobile,
}: {
  items: readonly Beverage[];
  activeIndex: number;
  previousIndex: number | null;
  dir: 1 | -1;
  transitionToken: number;
  reduced: boolean;
  running: boolean;
  textures: TeaTextureSet;
  classicRenderer: ClassicRendererMode;
  classicPhoto: THREE.Texture | null;
  isMobile: boolean;
}) {
  const { gl, scene, camera, invalidate, viewport } = useThree();
  const poolRootRef = useRef<THREE.Group>(null);
  const citrusRef = useRef<THREE.Sprite>(null);
  const prewarmedRef = useRef(false);
  const transitionTlRef = useRef<gsap.core.Timeline | null>(null);

  const currentDrink = items[activeIndex];
  const previousDrink = previousIndex !== null ? items[previousIndex] : null;
  // Reserve room for the radius of each cutout and its drift at the nearest orbit depth.
  const heroScale = Math.min(1.38, viewport.width / 2.94);
  const horizontal = Math.min(1.29, viewport.width / (2 * heroScale) * .88 - .35);
  const vertical = Math.min(.82, viewport.height / (2 * heroScale) - .42);
  const satOnePos: [number, number, number] = [-horizontal, vertical, -.18];
  const satTwoPos: [number, number, number] = [horizontal, -vertical*.83, .12];

  useEffect(() => {
    const root = poolRootRef.current;
    if (!root) return;

    const getTriple = (id: string) => ({
      m: root.getObjectByName(`vessel-${id}`) ?? null,
      s1: root.getObjectByName(`sat1-${id}`) ?? null,
      s2: root.getObjectByName(`sat2-${id}`) ?? null,
    });

    // Pre-compile every GLSL shader & GPU buffer once on mount so transitions never stall mid-rotation
    if (!prewarmedRef.current) {
      items.forEach((item) => {
        const { m, s1, s2 } = getTriple(item.id);
        if (m) m.visible = true;
        if (s1) s1.visible = true;
        if (s2) s2.visible = true;
      });
      gl.compile(scene, camera);
      prewarmedRef.current = true;
    }

    transitionTlRef.current?.kill();
    transitionTlRef.current = null;

    const resetAllExceptActive = () => {
      items.forEach((item) => {
        const isTarget = item.id === currentDrink.id;
        const { m, s1, s2 } = getTriple(item.id);
        if (m) {
          m.visible = isTarget;
          m.rotation.set(0, 0, 0);
          m.scale.setScalar(1);
        }
        if (s1) {
          s1.visible = isTarget;
          s1.position.set(0, 0, 0);
          s1.rotation.set(0, 0, 0);
          s1.scale.setScalar(1);
        }
        if (s2) {
          s2.visible = isTarget;
          s2.position.set(0, 0, 0);
          s2.rotation.set(0, 0, 0);
          s2.scale.setScalar(1);
        }
      });
      invalidate();
    };

    const outNodes = previousDrink ? getTriple(previousDrink.id) : { m: null, s1: null, s2: null };
    const inNodes = getTriple(currentDrink.id);
    const { m: outGrp, s1: outD1, s2: outD2 } = outNodes;
    const { m: inGrp, s1: inD1, s2: inD2 } = inNodes;

    if (reduced || !previousDrink || previousDrink.id === currentDrink.id || !outGrp || !inGrp) {
      resetAllExceptActive();
      return;
    }

    items.forEach((item) => {
      if (item.id === currentDrink.id || item.id === previousDrink.id) return;
      const { m, s1, s2 } = getTriple(item.id);
      if (m) m.visible = false;
      if (s1) s1.visible = false;
      if (s2) s2.visible = false;
    });

    gsap.set(outGrp, { visible: true });
    outGrp.rotation.set(0, 0, 0);
    outGrp.scale.setScalar(1);

    const photoSwitch =
      classicRenderer === "photo" &&
      (previousDrink.id === "classic" || currentDrink.id === "classic");
    const handoff =
      photoSwitch && citrusRef.current
        ? photographicHandoff(outGrp, inGrp, dir, citrusRef.current, camera)
        : null;
    const photoArc = THREE.MathUtils.degToRad(18);
    gsap.set(inGrp, { visible: photoSwitch });
    const entryAngle =
      photoSwitch && currentDrink.id === "classic"
        ? photoArc
        : Math.PI * (photoSwitch ? 0.4 : 0.92);
    inGrp.rotation.set(photoSwitch ? 0 : 0.08, dir * entryAngle, 0);
    inGrp.scale.setScalar(0.92);

    if (outD1 && outD2) {
      gsap.set([outD1, outD2], { visible: true });
      outD1.position.set(0, 0, 0);
      outD2.position.set(0, 0, 0);
      outD1.scale.setScalar(1);
      outD2.scale.setScalar(1);
    }
    if (inD1 && inD2) {
      gsap.set([inD1, inD2], { visible: false });
    }

    const tl = gsap.timeline({
      onUpdate: () => invalidate(),
      onComplete: () => {
        handoff?.dispose();
        resetAllExceptActive();
        transitionTlRef.current = null;
      },
    });

    // Phase B -> Phase C: Continuous readable Y-rotation so side/3-4 perspective & handle orbit smoothly
    tl.to(
      outGrp.rotation,
      {
        x: photoSwitch ? 0 : .08,
        y: -dir * (previousDrink.id === "classic" ? photoArc : Math.PI * (photoSwitch ? .40 : .96)),
        duration: 0.56,
        ease: "sine.in",
      },
      0
    ).to(
      outGrp.scale,
      {
        x: 0.92,
        y: 0.92,
        z: 0.92,
        duration: 0.16,
        ease: "power2.in",
      },
      0.4
    );

    if (outD1 && outD2) {
      tl.to(
        [outD1.position, outD2.position],
        {
          x: (i: number) => (i === 0 ? 0.38 * dir : -0.34 * dir),
          y: (i: number) => (i === 0 ? -0.14 : 0.15),
          z: (i: number) => (i === 0 ? -0.38 : 0.28),
          duration: 0.48,
          ease: "power2.in",
        },
        0
      ).to(
        [outD1.scale, outD2.scale],
        { x: 0.01, y: 0.01, z: 0.01, duration: 0.36, ease: "power2.in" },
        0.14
      );
    }

    // Coordinated midpoint handoff at peak angular velocity (0.55s)
    tl.call(
      () => {
        if (!handoff) outGrp.visible = false;
        inGrp.visible = true;
        if (outD1) outD1.visible = false;
        if (outD2) outD2.visible = false;
        if (inD1) inD1.visible = true;
        if (inD2) inD2.visible = true;
      },
      undefined,
      0.55
    );

    if (handoff) {
      tl.to(handoff.wipe, { progress: 1.28, duration: .65, ease: "sine.inOut", onUpdate: handoff.update }, .23);
    }

    // Phase C -> Phase D: Incoming flavour rotates seamlessly in SAME Y direction and settles front-center
    tl.to(
      inGrp.rotation,
      {
        x: 0,
        y: 0,
        duration: 0.6,
        ease: "power2.out",
      },
      0.55
    ).to(
      inGrp.scale,
      {
        x: 1,
        y: 1,
        z: 1,
        duration: 0.45,
        ease: "power2.out",
      },
      0.55
    );

    if (inD1 && inD2) {
      tl.fromTo(
        inD1.position,
        { x: .32 * dir, y: -.1, z: .25 },
        { x: 0, y: 0, z: 0, duration: 0.64, ease: "power3.out" },
        0.55
      )
        .fromTo(
          inD2.position,
          { x: -.32 * dir, y: .12, z: -.28 },
          { x: 0, y: 0, z: 0, duration: 0.64, ease: "power3.out" },
          0.55
        )
        .fromTo(
          [inD1.scale, inD2.scale],
          { x: 0.08, y: 0.08, z: 0.08 },
          { x: 1, y: 1, z: 1, duration: 0.5, ease: "back.out(1.2)" },
          0.55
        );
    }

    tl.duration(.8);
    transitionTlRef.current = tl;
    return () => {
      tl.kill();
      handoff?.dispose();
    };
  }, [gl, scene, camera, activeIndex, previousIndex, dir, transitionToken, reduced, items, currentDrink.id, previousDrink, classicRenderer, invalidate]);

  const animateAmbient = running && !reduced;
  useEffect(() => { invalidate(); }, [animateAmbient, invalidate]);
  useFrame(() => { if (animateAmbient) invalidate(); });

  return (
    <>
      <StudioLighting />
      <sprite ref={citrusRef} visible={false} renderOrder={20}>
        <spriteMaterial map={getDetailTexture("/beverages/classic-detail.webp")} toneMapped={false}
          transparent depthTest={false} depthWrite={false} />
      </sprite>

      {/* Studio Ground Contact Shadow */}
      <mesh position={[0, -0.80 * heroScale, 0]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={0}>
        <planeGeometry args={[2.3 * heroScale, 2.3 * heroScale]} />
        <meshBasicMaterial map={textures.contactShadow} transparent depthWrite={false} opacity={0.82} />
      </mesh>

      {/* Pre-mounted Persistent 3D Vessel Pool & Orbital Botanical Satellites */}
      <group ref={poolRootRef} scale={heroScale} position={[0, 0.08, 0]}>
        {items.map((item) => (
          <group
            key={item.id}
            name={`vessel-${item.id}`}
            visible={item.id === currentDrink.id}
          >
            <group scale={item.id === "ice" ? 1.21 : item.id === "masala" ? 1.09 : 1}>
              {item.id === "classic" ? (
                classicRenderer === "photo" && classicPhoto ? (
                  <ClassicPhotograph photo={classicPhoto} stageScale={heroScale} />
                ) : classicRenderer === "procedural" ? (
                  <ClassicTeaModel textures={textures} animateAmbient={animateAmbient} />
                ) : (
                  <ClassicGlbModel
                    textures={textures}
                    animateAmbient={animateAmbient}
                    isMobile={isMobile}
                  />
                )
              ) : (
                renderTeaModel(item.id, { textures, animateAmbient })
              )}
            </group>
          </group>
        ))}

        {items.map((item) => (
          <group key={`${item.id}-sats`}>
            <group
              name={`sat1-${item.id}`}
              visible={item.id === currentDrink.id}
            >
              <SatelliteIngredient
                imageSrc={`/beverages/${item.id}-detail.webp`}
                position={item.id === "special" ? [horizontal, vertical, -.2] : satOnePos}
                scale={item.id === "special" ? .46 : .53}
                rotation={[0, 0, -0.3]}
                phase={0.5}
                running={animateAmbient}
              />
            </group>
            <group
              name={`sat2-${item.id}`}
              visible={item.id === currentDrink.id}
            >
              <SatelliteIngredient
                imageSrc={`/beverages/${item.second}-detail.webp`}
                position={
                  item.id === "special"
                    ? [-horizontal, -vertical * 0.83, 0.12]
                    : item.id === "classic" && classicRenderer === "glb"
                      ? [-horizontal * 0.88, -vertical * 0.85, 0.12]
                      : satTwoPos
                }
                scale={0.43}
                rotation={[0, 0, item.id === "classic" && classicRenderer === "glb" ? -0.32 : 0.38]}
                phase={2.8}
                running={animateAmbient}
              />
            </group>
          </group>
        ))}
      </group>
    </>
  );
}

export function TeaStageCanvas({
  items,
  activeIndex,
  previousIndex,
  dir,
  transitionToken,
  reduced,
  running,
  canvasActive,
  onWebglFallback,
}: StageProps) {
  const [webglUnavailable, setWebglUnavailable] = useState(false);
  const [assets, setAssets] = useState<{
    textures: TeaTextureSet;
    classicPhoto: THREE.Texture | null;
    classicRenderer: ClassicRendererMode;
  } | null>(null);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const mobileQuery = matchMedia("(max-width: 700px)");
    const requested = new URLSearchParams(window.location.search).get("classicRenderer");
    const mode: ClassicRendererMode =
      requested === "photo" || requested === "procedural" || requested === "glb"
        ? requested
        : "glb";

    let generation = 0;
    let supported = false;
    let textures: TeaTextureSet | undefined;
    let photo: THREE.Texture | undefined;

    const syncMobile = () => {
      setIsMobile(mobileQuery.matches);
      if (!supported) return;
      if (!textures) {
        textures = acquireTeaTextures();
        preloadDetailTextures(items.map((item) => `/beverages/${item.id}-detail.webp`));
      }
      if (mode !== "photo") {
        setAssets({ textures, classicPhoto: null, classicRenderer: mode });
        onWebglFallback?.(false);
        return;
      }
      const request = ++generation;
      new THREE.TextureLoader().load(
        productArt("classic", mobileQuery.matches),
        (loaded) => {
          if (request !== generation) {
            loaded.dispose();
            return;
          }
          loaded.colorSpace = THREE.SRGBColorSpace;
          photo?.dispose();
          photo = loaded;
          setAssets({ textures: textures!, classicPhoto: loaded, classicRenderer: mode });
          onWebglFallback?.(false);
        },
        undefined,
        () => {
          if (request !== generation || photo) return;
          setWebglUnavailable(true);
          onWebglFallback?.(true);
        }
      );
    };
    const frameId = requestAnimationFrame(() => {
      supported = canCreateWebGL();
      if (!supported) {
        setWebglUnavailable(true);
        onWebglFallback?.(true);
      }
      syncMobile();
    });
    mobileQuery.addEventListener("change", syncMobile);

    return () => {
      cancelAnimationFrame(frameId);
      generation++;
      photo?.dispose();
      mobileQuery.removeEventListener("change", syncMobile);
      if (textures) releaseTeaTextures();
    };
  }, [items, onWebglFallback]);

  const activeDrink = items[activeIndex];

  if (webglUnavailable || !assets) {
    return (
      <div className={styles.stageFallback} data-render-mode="fallback-2d">
        <Image
          className={styles.fallbackDetailOne}
          src={`/beverages/${activeDrink.id}-detail.webp`}
          width={150}
          height={150}
          alt=""
          unoptimized
        />
        <Image
          className={styles.fallbackDetailTwo}
          src={`/beverages/${activeDrink.second}-detail.webp`}
          width={120}
          height={120}
          alt=""
          unoptimized
        />
        <div className={styles.vessel}>
          <Image
            src={productArt(activeDrink.id, isMobile)}
            alt={activeDrink.name}
            width={640}
            height={640}
            unoptimized
          />
        </div>
      </div>
    );
  }

  const activeRenderer = assets.classicRenderer;

  return (
    <div
      className={styles.canvasShell}
      data-render-mode="webgl-3d"
      data-product-renderer={
        activeDrink.id === "classic"
          ? activeRenderer === "photo"
            ? "photographic-relief"
            : activeRenderer === "procedural"
              ? "vessel-mesh"
              : "classic-glb"
          : "vessel-mesh"
      }
    >
      <WebglErrorBoundary
        onError={() => {
          setWebglUnavailable(true);
          onWebglFallback?.(true);
        }}
      >
        <Canvas
          className={styles.r3fCanvas}
          // The coconut transition scales the composition in CSS. Resize the drawing
          // buffer for layout changes only, using its untransformed dimensions.
          resize={{ scroll: false, offsetSize: true }}
          dpr={isMobile ? [1, 1.5] : [1, 2]}
          frameloop="demand"
          camera={{ position: [0, 1.13, 5.0], fov: 31, near: 0.1, far: 30 }}
          gl={{
            alpha: true,
            antialias: true,
            powerPreference: "high-performance",
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.0,
          }}
          onCreated={({ camera, gl }) => {
            camera.lookAt(0, -0.05, 0);
            const canvas = gl.domElement;
            const handleLost = (e: Event) => {
              e.preventDefault();
              setWebglUnavailable(true);
              onWebglFallback?.(true);
            };
            canvas.addEventListener("webglcontextlost", handleLost, false);
          }}
        >
          <TeaSceneRig
            items={items}
            activeIndex={activeIndex}
            previousIndex={previousIndex}
            dir={dir}
            transitionToken={transitionToken}
            reduced={reduced}
            running={running && canvasActive}
            textures={assets.textures}
            classicRenderer={activeRenderer}
            classicPhoto={assets.classicPhoto}
            isMobile={isMobile}
          />
        </Canvas>
      </WebglErrorBoundary>
    </div>
  );
}
