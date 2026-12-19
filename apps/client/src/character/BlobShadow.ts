import * as THREE from 'three/webgpu';

/** How far above the ground the patch sits, so it does not flicker against it. */
const LIFT = 0.03;
/** How much of the ground's light the patch takes away. The picture is blended before its brightness is curved, so this looks milder than the number. */
const DARKNESS = 0.5;

/**
 * A round dark patch under a character's feet. It stands in for a cast
 * shadow on low quality, where no shadows are drawn.
 */
export function buildBlobShadow(radius = 0.5): THREE.Mesh {
  const geometry = new THREE.CircleGeometry(radius, 14);
  geometry.rotateX(-Math.PI / 2);
  const material = new THREE.MeshBasicNodeMaterial({
    color: 0x000000,
    transparent: true,
    opacity: DARKNESS,
  });
  // Left out of the depth picture, so the outline pass does not ring it.
  material.depthWrite = false;
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.y = LIFT;
  mesh.renderOrder = 1;
  mesh.visible = false;
  return mesh;
}
