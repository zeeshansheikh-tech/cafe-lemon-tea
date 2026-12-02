import * as THREE from "three";

// Complementary regions keep the transparent rim and handle from showing
// through the next drink. Only vessel meshes participate in the brief reveal.
export function photographicHandoff(outgoing: THREE.Object3D, incoming: THREE.Object3D, dir: number,
  citrus: THREE.Sprite, camera: THREE.Camera) {
  const wipe = { progress: -.28 };
  // Carry the change of silhouette behind a citrus detail crossing the lens.
  // Put it outside the crop at either end before changing its visibility.
  const update = () => {
    const edge = dir > 0 ? 1 - wipe.progress : wipe.progress;
    const depth = 2.6;
    const width = 2 * depth / camera.projectionMatrix.elements[0];
    const height = 2 * depth / camera.projectionMatrix.elements[5];
    const diameter = Math.min(width, height) * .93;
    citrus.position.set((edge - .5) * width, .03 * height, -depth).applyMatrix4(camera.matrixWorld);
    citrus.scale.set(diameter * .46, diameter, 1);
    citrus.material.rotation = dir * .08;
    citrus.visible = wipe.progress > -.28 && wipe.progress < 1.28;
  };
  const size = new THREE.Vector2();
  const original = new THREE.Vector4();
  const restore: (() => void)[] = [];
  for (const group of [outgoing, incoming]) {
    const left = (group === outgoing) === (dir > 0);
    group.traverse(object => {
      if (!(object instanceof THREE.Mesh)) return;
      const before = object.onBeforeRender, after = object.onAfterRender;
      let wasEnabled = false;
      object.onBeforeRender = function(renderer, ...args) {
        before.call(this, renderer, ...args);
        renderer.getSize(size);
        renderer.getScissor(original);
        wasEnabled = renderer.getScissorTest();
        const fraction = THREE.MathUtils.clamp(wipe.progress, 0, 1);
        const edge = Math.round(size.x * (dir > 0 ? 1 - fraction : fraction));
        renderer.setScissor(left ? 0 : edge, 0, left ? edge : size.x - edge, size.y);
        renderer.setScissorTest(true);
      };
      object.onAfterRender = function(renderer, ...args) {
        renderer.setScissor(original);
        renderer.setScissorTest(wasEnabled);
        after.call(this, renderer, ...args);
      };
      restore.push(() => { object.onBeforeRender = before; object.onAfterRender = after; });
    });
  }
  return { wipe, update, dispose: () => {
    citrus.visible = false;
    restore.splice(0).forEach(fn => fn());
  } };
}
