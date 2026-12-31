import { userData } from 'three/tsl';
import * as THREE from 'three/webgpu';
import { OUTLINE, outlined } from '../render/outline';

/*
 * What a house is drawn with while it is seen through, and how whoever stands behind it is kept
 * clear of it. All of it is drawn after the rest of the world, in this order: the player is marked
 * wherever nothing solid is before them, the house says how near it is, and then its nearest side
 * is laid over the picture once. Neither is drawn where the mark is, so the player keeps their own
 * colours, their own depth and with it their outline.
 */

/** Drawn after every light and shade that lies on the ground behind it, or its depth would hide them. */
const ORDER = 20;
/** What is written where the player is. */
const MARK = 1;

type Surface = THREE.NodeMaterial;

/** Not drawn where the player is marked. */
function spares<M extends THREE.Material>(material: M): M {
  material.stencilWrite = true;
  material.stencilRef = MARK;
  material.stencilFunc = THREE.NotEqualStencilFunc;
  return material;
}

/** Something without a colour that is shaped, cut and swayed as `of` is. */
function shapeOf(of: Surface, material: Surface): Surface {
  material.transparent = true;
  material.colorWrite = false;
  material.side = of.side;
  material.positionNode = of.positionNode;
  material.maskNode = of.maskNode;
  return material;
}

interface Glass {
  /** How near it is, and nothing else. */
  near: Surface;
  /** Its colours, by as much as its mesh says (`userData.cover`). */
  surface: Surface;
}

const glasses = new WeakMap<THREE.Material, Glass>();
const marks = new WeakMap<THREE.Material, THREE.Material>();

function glassOf(material: THREE.Material): Glass {
  const known = glasses.get(material);
  if (known) return known;
  const of = material as Surface;
  const surface = of.clone() as Surface;
  const cover = userData('cover', 'float') as unknown as THREE.Node<'float'>;
  surface.transparent = true;
  surface.depthWrite = false;
  const own = of.opacityNode as THREE.Node<'float'> | null;
  surface.opacityNode = own ? own.mul(cover) : cover;
  // The dark line round it that it has when solid.
  outlined(surface, OUTLINE.dark);
  const glass = {
    near: spares(shapeOf(of, new THREE.MeshBasicNodeMaterial())),
    surface: spares(surface),
  };
  glasses.set(material, glass);
  return glass;
}

/** What is drawn in the place of a mesh while it is seen through. It shares its shape unless another is given. */
export function glassFor(mesh: THREE.Mesh, geometry = mesh.geometry): THREE.Mesh[] {
  const { near, surface } = glassOf(mesh.material as THREE.Material);
  return [near, surface].map((material, order) => {
    const part =
      mesh instanceof THREE.InstancedMesh
        ? new THREE.InstancedMesh(geometry, material, 1)
        : new THREE.Mesh(geometry, material);
    part.name = mesh.name;
    part.renderOrder = ORDER + 1 + order;
    part.layers.mask = mesh.layers.mask;
    part.frustumCulled = mesh.frustumCulled;
    // Its shadow stays as it was: whoever stands behind it stands in its shade.
    part.castShadow = order === 1 && mesh.castShadow;
    part.receiveShadow = mesh.receiveShadow;
    part.raycast = () => {};
    return part;
  });
}

type Drawn = THREE.Mesh | THREE.Line;
/** Only what is solid hides what is behind it, and is marked. */
function isSolid(part: THREE.Object3D): part is Drawn {
  if (!(part instanceof THREE.Mesh || part instanceof THREE.Line)) return false;
  if (part instanceof THREE.InstancedMesh || Array.isArray(part.material)) return false;
  return part.material.depthWrite && part.material.colorWrite;
}

/** What marks somebody. Pulled a little to the front, so that it lies on themselves for certain. */
function markOf(drawn: Drawn): THREE.Material {
  const material = drawn.material as Surface;
  const known = marks.get(material);
  if (known) return known;
  const isLine = drawn instanceof THREE.Line;
  const mark = shapeOf(
    material,
    isLine ? new THREE.LineBasicNodeMaterial() : new THREE.MeshBasicNodeMaterial(),
  );
  mark.depthWrite = false;
  if (!isLine) {
    mark.polygonOffset = true;
    mark.polygonOffsetFactor = -1;
    mark.polygonOffsetUnits = -8;
  }
  mark.stencilWrite = true;
  mark.stencilRef = MARK;
  mark.stencilZPass = THREE.ReplaceStencilOp;
  marks.set(material, mark);
  return mark;
}

/** Keeps somebody, with all they hold and wear, clear of what is seen through before them. */
export class Mark {
  private readonly shades = new Map<Drawn, Drawn>();

  constructor(private readonly of: THREE.Object3D) {}

  /** Whether they are marked. Call often: what they hold or wear may change meanwhile. */
  show(isShown: boolean): void {
    if (!isShown) {
      for (const [part, shade] of this.shades) part.remove(shade);
      this.shades.clear();
      return;
    }
    const fresh: Drawn[] = [];
    this.of.traverse((part) => {
      if (!isSolid(part)) return;
      const shade = this.shades.get(part);
      if (shade) shade.geometry = part.geometry;
      else fresh.push(part);
    });
    for (const part of fresh) {
      const shade = shadeOf(part);
      part.add(shade);
      this.shades.set(part, shade);
    }
  }

  /** The same for having its shaders made ahead. */
  sample(): THREE.Object3D {
    const group = new THREE.Group();
    this.of.traverse((part) => {
      if (isSolid(part)) group.add(shadeOf(part));
    });
    return group;
  }
}

function shadeOf(part: Drawn): Drawn {
  const material = markOf(part);
  const shade =
    part instanceof THREE.Line
      ? new THREE.Line(part.geometry, material)
      : new THREE.Mesh(part.geometry, material);
  shade.renderOrder = ORDER;
  shade.layers.mask = part.layers.mask;
  shade.frustumCulled = part.frustumCulled;
  shade.raycast = () => {};
  return shade;
}
