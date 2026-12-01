import { useLayoutEffect, useRef } from "react";
import * as THREE from "three";

// Wall profiles in vessel units. One instanced mesh supplies the entire film of condensation.
const profiles = {
  ice: [[-.56,.44],[-.06,.47],[.46,.49],[.78,.51]],
  honey: [[-.55,.74],[-.30,.88],[-.02,.88],[.26,.78],[.45,.68]],
};

export function SurfaceBeads({profile}: {profile: keyof typeof profiles}) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const count = profile === "ice" ? 220 : 85;
  useLayoutEffect(() => {
    const object = new THREE.Object3D();
    const wall = profiles[profile];
    let seed = 7611;
    const sample = () => { seed = (1664525*seed + 1013904223) >>> 0; return seed/4294967296; };
    for (let i=0; i<count; i++) {
      const y = THREE.MathUtils.lerp(wall[0][0],wall[wall.length-1][0],sample());
      const end = wall.findIndex(([height]) => height >= y);
      const [low,r0] = wall[Math.max(0,end-1)], [high,r1] = wall[end];
      const radius = THREE.MathUtils.lerp(r0,r1,(y-low)/(high-low || 1)) + .001;
      const angle = sample()*Math.PI*2;
      const bead = .0025 + .014*Math.pow(sample(),3);
      object.position.set(radius*Math.sin(angle),y,radius*Math.cos(angle));
      object.rotation.set(0,angle,0);
      object.scale.set(bead,bead*(1.1+sample()*.8),bead*.55);
      object.updateMatrix();
      mesh.current!.setMatrixAt(i,object.matrix);
    }
    mesh.current!.instanceMatrix.needsUpdate = true;
    mesh.current!.computeBoundingSphere();
  }, [profile,count]);
  return <instancedMesh ref={mesh} args={[undefined,undefined,count]} renderOrder={6}>
    <sphereGeometry args={[1,6,5]} />
    <meshPhysicalMaterial color="#eeddad" roughness={.04} ior={1.333} transparent opacity={.46} depthWrite={false} envMapIntensity={1.65} />
  </instancedMesh>;
}
