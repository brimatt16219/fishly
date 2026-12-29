import * as THREE from 'three/webgpu';

/**
 * The mirrored picture's depth runs from the water up to this many metres
 * above it. Anything higher is not reflected.
 */
export const MIRROR_HEIGHT = 64;

/** The layer of what is in the picture and never in the mirrored one. The game camera sees it, and the mirror does not. */
export const UNMIRRORED = 1;

const right = new THREE.Vector3();
const up = new THREE.Vector3();
const back = new THREE.Vector3();
const place = new THREE.Vector3();
const basis = new THREE.Matrix4();

/**
 * Places `mirror` where the game camera would be if it were reflected in a
 * flat sea at height `level`: below the surface, looking up.
 *
 * What the mirror camera sees at a spot on its picture is what the sea
 * reflects at the same spot on the game camera's picture, flipped left to
 * right. Without perspective that holds exactly, so the two pictures line up
 * pixel for pixel.
 *
 * Only things above the surface belong in a reflection, and the sea floor
 * would otherwise be in the way. So depth in the mirrored picture is measured
 * as height above the water instead of distance from the camera: the nearest
 * thing the picture can hold is the surface itself, and whatever lies under
 * it is cut away. `below` lowers that cut a little, in metres.
 */
export function placeMirrorCamera(
  camera: THREE.OrthographicCamera,
  mirror: THREE.OrthographicCamera,
  level: number,
  below: number,
  coordinateSystem: THREE.CoordinateSystem,
): void {
  // The game camera's up and backward directions, turned upside down. The
  // sideways one is worked out from those, which keeps the camera a normal
  // right-handed one and is why the picture comes out flipped left to right.
  const world = camera.matrixWorld.elements;
  up.set(world[4], -world[5], world[6]);
  back.set(world[8], -world[9], world[10]);
  right.crossVectors(up, back);
  place.set(world[12], 2 * level - world[13], world[14]);
  basis.makeBasis(right, up, back).setPosition(place);
  basis.decompose(mirror.position, mirror.quaternion, mirror.scale);
  mirror.updateMatrixWorld(true);

  mirror.left = -camera.right;
  mirror.right = -camera.left;
  mirror.top = camera.top;
  mirror.bottom = camera.bottom;
  mirror.near = camera.near;
  mirror.far = camera.far;
  mirror.coordinateSystem = coordinateSystem;
  mirror.updateProjectionMatrix();

  // Replace the depth row: depth becomes height above the cut. WebGPU counts
  // depth from 0 to 1 and WebGL from -1 to 1.
  const zeroToOne = coordinateSystem === THREE.WebGPUCoordinateSystem;
  const scale = (zeroToOne ? 1 : 2) / MIRROR_HEIGHT;
  const mirrorWorld = mirror.matrixWorld.elements;
  const projection = mirror.projectionMatrix.elements;
  projection[2] = mirrorWorld[1] * scale;
  projection[6] = mirrorWorld[5] * scale;
  projection[10] = mirrorWorld[9] * scale;
  projection[14] = (mirrorWorld[13] - level + below) * scale - (zeroToOne ? 0 : 1);
  mirror.projectionMatrixInverse.copy(mirror.projectionMatrix).invert();
}
