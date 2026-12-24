import { type IceMark, ORROWEN } from '@fishly/content';
import { type Mark, plateOutline } from '@fishly/shared';
import { abs, float, floor, fract, max, mod, step, uv, vertexColor } from 'three/tsl';
import * as THREE from 'three/webgpu';
import {
  EDGE,
  type Float,
  filled,
  flat,
  lanePaint,
  lineAt,
  lungePaint,
  MarkList,
  paint,
  roundOf,
  roundPaint,
  strip,
  wide,
} from './Marks';

const { arena } = ORROWEN;
/** Over the ice, and over the water that is painted on it. */
const OVER = 0.07;

/**
 * The places that Orrowen strikes, in the same coral and by the same rule as
 * every boss's marks: a shape and a pattern of its own for each kind, and a
 * fill that reaches the edge as it lands. A plate that will go is striped all
 * over; a round that leaves a tree has a branch in it.
 */
export class IceMarks extends MarkList {
  private readonly paints: Record<IceMark, THREE.Material>;
  private readonly grows: THREE.Material;

  constructor(landed: (mark: Mark) => void) {
    super(landed);
    this.group.position.set(arena.x, arena.y + OVER, arena.z);
    const now = this.seconds as unknown as Float;
    const at = uv();
    const round = roundPaint(now);
    // A great round: rings that run in to where it will come up.
    const far = at.length();
    const rings = step(fract(far.mul(0.62).add(now.mul(0.9))), 0.24);
    const burst = paint(
      lineAt(
        wide
          .sub(far)
          .abs()
          .sub(EDGE * 0.4),
      ),
      rings.mul(step(0.3, far)),
      step(far, wide.mul(filled)),
    );
    // A tree: a stem and two boughs to a side, drawn as steps.
    const across = abs(at.x);
    const stem = step(across, 0.1).mul(step(abs(at.y), 1.2));
    const bough = (from: number): Float =>
      step(abs(at.y.sub(from).sub(across.mul(0.9))), 0.12).mul(
        step(across, 0.85),
      ) as unknown as Float;
    this.grows = paint(
      lineAt(
        wide
          .sub(far)
          .abs()
          .sub(EDGE * 0.4),
      ),
      max(stem, max(bough(-0.7), bough(0.05))) as unknown as Float,
      step(far, wide.mul(filled)),
    );
    // A plate: bars across all of it that close up. How far each spot is from its edge is in its colour.
    const edge = vertexColor().x as unknown as Float;
    const bars = step(mod(floor(at.x.add(at.y).mul(1.4)), 3), 0.5);
    const plate = paint(
      step(edge, float(0.5)) as unknown as Float,
      bars as unknown as Float,
      step(fract(at.x.sub(at.y).mul(0.42)), filled) as unknown as Float,
    );
    this.paints = {
      circle: round,
      burst,
      lane: lanePaint(now),
      lunge: lungePaint(now),
      plate,
    };
  }

  protected paintsOf(): THREE.Material[] {
    return [...Object.values(this.paints), this.grows];
  }

  protected shape(mark: Mark): { mesh: THREE.Mesh } {
    const kind = mark.kind as IceMark;
    const material = mark.grows ? this.grows : this.paints[kind];
    const mesh = new THREE.Mesh(shapeOf(mark), material);
    mesh.renderOrder = 3;
    mesh.frustumCulled = false;
    Object.assign(mesh.userData, {
      fill: 0,
      lands: 0,
      wide: mark.size,
      deep: mark.long ?? mark.size,
      first: 0,
    });
    if (kind !== 'plate') mesh.position.set(mark.x - arena.x, 0, mark.z - arena.z);
    if (kind === 'lane' || kind === 'lunge') mesh.rotation.y = mark.angle;
    return { mesh };
  }
}

function shapeOf(mark: Mark): THREE.BufferGeometry {
  switch (mark.kind) {
    case 'lane':
    case 'lunge':
      return strip(mark.size / 2, 0, mark.long ?? 1);
    case 'plate':
      return plateShape(mark.plate ?? 0);
    default:
      return roundOf(mark.size);
  }
}

/** A plate with a rim of its own, two pixels wide: red in its colours says rim (0) or field (1). */
function plateShape(plate: number): THREE.BufferGeometry {
  const corners = (inset: number): [number, number][] =>
    plateOutline(ORROWEN, plate, inset).map(({ x, z }) => [x, z]);
  const field = flat(corners(0.16));
  const whole = flat(corners(0.03));
  const joined = new THREE.BufferGeometry();
  // The rim is the whole plate, and the field lies a hair above it.
  const spots = [
    ...(whole.getAttribute('position').array as Float32Array),
    ...(field.getAttribute('position').array as Float32Array).map((value, i) =>
      i % 3 === 1 ? 0.004 : value,
    ),
  ];
  const uvs = [
    ...(whole.getAttribute('uv').array as Float32Array),
    ...(field.getAttribute('uv').array as Float32Array),
  ];
  const rim = whole.getAttribute('position').count;
  const colours = spots.map((_, i) => (Math.floor(i / 3) < rim ? 0 : 1));
  joined.setAttribute('position', new THREE.Float32BufferAttribute(spots, 3));
  joined.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  joined.setAttribute('color', new THREE.Float32BufferAttribute(colours, 3));
  joined.setAttribute(
    'normal',
    new THREE.Float32BufferAttribute(
      spots.map((_, i) => (i % 3 === 1 ? 1 : 0)),
      3,
    ),
  );
  return joined;
}
