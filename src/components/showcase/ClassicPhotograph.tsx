"use client";

import { useThree } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import * as THREE from "three";

// Coordinates are measured in the original square Classic cutout. The relief
// describes the visible front surfaces only. It cannot reconstruct a rear view.
function frontDepth(u: number, v: number) {
  function dome(x: number, y: number, rx: number, ry: number) {
    const radius = ((u - x) / rx) ** 2 + ((v - y) / ry) ** 2;
    return Math.max(0, 1 - radius) ** 1.35;
  }
  const bowl = .27 * dome(.455, .55, .37, .39);
  const saucer = .12 * dome(.46, .27, .48, .12);
  const handle = .035 * dome(.82, .54, .20, .21);
  return Math.max(bowl, saucer, handle);
}

export function ClassicPhotograph({ photo, stageScale }: { photo: THREE.Texture; stageScale: number }) {
  const { camera, size } = useThree();
  const geometry = useMemo(() => {
    const mesh = new THREE.PlaneGeometry(1, 1, 80, 64);
    const positions = mesh.attributes.position;
    const uvs = mesh.attributes.uv;
    const centre = new THREE.Vector3(0, .08, 0); // Shared vessel pool origin.
    const distance = -centre.clone().applyMatrix4(camera.matrixWorldInverse).z;
    const sidePx = Math.min(size.width * .82, size.height * .80);
    const side = sidePx * 2 * distance / (size.height * camera.projectionMatrix.elements[5]);
    const point = new THREE.Vector3();
    for (let i = 0; i < positions.count; i++) {
      const u = uvs.getX(i), v = uvs.getY(i);
      point.set((u - .5) * side, (v - .5) * side, 0).applyQuaternion(camera.quaternion).add(centre);
      // Offset along the viewing ray so the head-on silhouette and photographed
      // highlights stay registered, even where the bowl is closest to the lens.
      point.lerp(camera.position, frontDepth(u, v) * side / distance);
      point.sub(centre).divideScalar(stageScale);
      positions.setXYZ(i, point.x, point.y, point.z);
    }
    mesh.computeBoundingSphere();
    return mesh;
  }, [camera, size.width, size.height, stageScale]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return <mesh name="classic-photographic-relief" geometry={geometry} renderOrder={4}>
    <meshBasicMaterial map={photo} toneMapped={false} transparent depthWrite={false} />
  </mesh>;
}
