import { ITHMERE, type RingMark } from '@fishly/content';
import { EIGHTH, HALF_SIDE, type Mark } from '@fishly/shared';
import {
  abs,
  atan,
  float,
  floor,
  fract,
  length,
  max,
  min,
  mix,
  mod,
  step,
  uniform,
  userData,
  uv,
  vec2,
  vec3,
} from 'three/tsl';
import * as THREE from 'three/webgpu';
import { bayerThreshold } from '../effects/dither';
import { glows } from '../render/glow';

/**
 * The places it strikes, drawn on the stone. Each kind is told by its shape
 * and a pattern of its own, has an edge two pixels wide, and fills in steps
 * until the fill reaches the edge just as it lands. Coral is danger and moon
 * white is safety, and neither is ever told by colour alone.
 *
 * They are flat shapes over the stone, after all light and mist, the same on
 * every quality level.
 */

/** Coral, and nothing else where a boss is fought is. */
const DANGER = 0xff6a5a;
const DARK = 0x4a1420;
const SAFE = 0xeaf4ff;
/** Over the kerbs of the ring. */
const OVER = 0.1;
/** Two game pixels, in metres. */
export const EDGE = 0.13;
/** Steps in which a mark fills. */
const FILLS = 8;
/** Seconds a landed mark is still to be seen. */
export const AFTER = 0.45;

export type Float = THREE.Node<'float'>;

export interface ShownMark {
  mark: Mark;
  mesh: THREE.Mesh;
  safe: THREE.Mesh[];
  /** Page seconds at which it lands. */
  at: number;
  landed: boolean;
}

/** The fill as it stands, in steps, from 0 to 1. */
export const filled = floor((userData('fill', 'float') as unknown as Float).mul(FILLS)).div(FILLS);
/** 1 for the moment in which it lands. */
const lands = userData('lands', 'float') as unknown as Float;
export const wide = userData('wide', 'float') as unknown as Float;
export const deep = userData('deep', 'float') as unknown as Float;

/**
 * A mark's own paint: solid at the edge and in the pattern, a scatter of
 * pixels where it has filled, and whole as it lands.
 */
export function paint(edge: Float, pattern: Float, fill: Float): THREE.Material {
  const material = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false });
  material.fog = false;
  material.side = THREE.DoubleSide;
  const danger = new THREE.Color(DANGER);
  const dark = new THREE.Color(DARK);
  const hot = vec3(1, 0.86, 0.72);
  const strong = max(edge, pattern);
  const own = mix(vec3(dark.r, dark.g, dark.b), vec3(danger.r, danger.g, danger.b), strong);
  const seen = mix(own, vec3(danger.r, danger.g, danger.b), fill);
  const colour = mix(seen, hot, lands.mul(0.85));
  material.colorNode = colour;
  // Under the pattern the stone is darkened, so that it shows by day as well.
  const cover = max(max(strong, fill.mul(0.62)), float(0.34));
  material.maskNode = max(cover, lands.mul(0.78)).greaterThan(bayerThreshold());
  glows(material, colour.mul(max(strong.mul(0.35), lands.mul(0.3))));
  return material;
}

/** The step of a line two pixels wide, so far off. */
export const lineAt = (off: Float): Float => step(off, EDGE);

/** A round: a whirl of two arms that turns, and fills from the middle. `uv` is metres from the middle. */
export function roundPaint(seconds: Float): THREE.Material {
  const at = uv();
  const far = length(at);
  const turn = atan(at.y, at.x).div(Math.PI * 2);
  const arms = fract(turn.mul(2).add(far.mul(0.55)).sub(seconds.mul(0.7)));
  return paint(
    lineAt(
      wide
        .sub(far)
        .abs()
        .sub(EDGE * 0.4),
    ),
    step(arms, 0.2).mul(step(0.3, far)),
    step(far, wide.mul(filled)),
  );
}

/** Straight out: dashes that run along it. `uv` is across from the middle line, and out from its near end. */
export function lanePaint(seconds: Float): THREE.Material {
  const at = uv();
  const dash = step(fract(at.y.mul(0.42).sub(seconds.mul(1.5))), 0.5);
  return paint(
    lineAt(wide.mul(0.5).sub(abs(at.x))),
    dash.mul(step(abs(at.x).sub(0.42).abs(), 0.09)),
    step(at.y, deep.mul(filled)),
  );
}

/** The same, wider: great arrowheads. */
export function lungePaint(seconds: Float): THREE.Material {
  const at = uv();
  const inside = min(wide.mul(0.5).sub(abs(at.x)), min(at.y, deep.sub(at.y)));
  const heads = step(fract(at.y.sub(abs(at.x)).mul(0.36).sub(seconds.mul(0.9))), 0.3);
  return paint(lineAt(inside), heads, step(at.y, deep.mul(filled)));
}

/**
 * The marks that show now, whatever they lie on: when each begins to be seen,
 * how full it is, when it has come down and when it is gone.
 */
export abstract class MarkList {
  readonly group = new THREE.Group();
  protected readonly seconds = uniform(0);
  private shown: ShownMark[] = [];
  private warm = 4;

  constructor(private readonly landed: (mark: Mark) => void) {
    this.group.name = 'marks';
  }

  /** What is drawn for a mark, with what its paint reads, and any rounds of light in it. */
  protected abstract shape(mark: Mark): { mesh: THREE.Mesh; safe?: THREE.Mesh[] };
  /** Every paint there is, so that none is first built in a fight. */
  protected abstract paintsOf(): THREE.Material[];

  /** Shows marks that have just come. `now` is in page seconds. */
  add(marks: readonly Mark[], now: number): void {
    for (const mark of marks) {
      const { mesh, safe = [] } = this.shape(mark);
      this.group.add(mesh, ...safe);
      this.shown.push({ mark, mesh, safe, at: now + mark.lands, landed: false });
    }
  }

  /** The strike that lands next, and in how long, for its pose. */
  next(now: number): { mark: Mark; left: number } | undefined {
    let best: ShownMark | undefined;
    for (const one of this.shown) {
      if (one.at - now < -0.6) continue;
      if (!best || one.at < best.at) best = one;
    }
    return best && { mark: best.mark, left: best.at - now };
  }

  /** Whether a spot is in a mark that has shown and not landed, or that lingers. */
  over(test: (mark: Mark) => boolean): boolean {
    return this.shown.some(({ mark }) => test(mark));
  }

  get count(): number {
    return this.shown.length;
  }

  clear(): void {
    for (const one of this.shown) this.drop(one);
    this.shown = [];
  }

  update(now: number, seconds: number, calm: boolean): void {
    this.seconds.value = seconds;
    this.warmUp();
    this.shown = this.shown.filter((one) => {
      const { mark, mesh, at } = one;
      const { userData: data } = mesh;
      const left = at - now;
      mesh.visible = left <= mark.warning;
      data.fill = Math.min(1, Math.max(0, 1 - left / mark.warning));
      const lingers = mark.lasts ?? 0;
      if (left <= 0 && !one.landed) {
        one.landed = true;
        this.landed(mark);
      }
      data.lands = left <= 0 && left > -0.14 && !calm ? 1 : 0;
      for (const round of one.safe) round.visible = mesh.visible;
      if (left > -Math.max(lingers, AFTER)) return true;
      this.drop(one);
      return false;
    });
  }

  private drop({ mesh, safe }: ShownMark): void {
    for (const one of [mesh, ...safe]) {
      this.group.remove(one);
      one.geometry.dispose();
    }
  }

  /** One of each, drawn far below the sea for the first few frames, so that no first strike stops the picture. */
  private warmUp(): void {
    if (this.warm < 0) return;
    if (this.warm === 4) {
      for (const material of this.paintsOf()) {
        const mesh = new THREE.Mesh(roundOf(1), material);
        mesh.name = 'warm';
        mesh.position.y = -60;
        mesh.frustumCulled = false;
        Object.assign(mesh.userData, { fill: 0, lands: 0, wide: 1, deep: 1, first: 0 });
        this.group.add(mesh);
      }
    }
    this.warm--;
    if (this.warm >= 0) return;
    for (const mesh of this.group.children.filter(({ name }) => name === 'warm')) {
      this.group.remove(mesh);
    }
  }
}

/** Everything the page shows of the places that Ithmere strikes. */
export class Marks extends MarkList {
  private readonly paints: Record<RingMark, THREE.Material>;
  private readonly calmLight: THREE.Material;

  constructor(landed: (mark: Mark) => void) {
    super(landed);
    this.group.position.set(ITHMERE.arena.x, ITHMERE.arena.y + OVER, ITHMERE.arena.z);
    const now = this.seconds as unknown as Float;
    // `uv` is metres from the middle of a circle; elsewhere across from the
    // middle line, and out from the near edge.
    const at = uv();
    const far = length(at);
    const line = lineAt;
    const round = roundPaint(now);
    const lane = lanePaint(now);
    const lunge = lungePaint(now);
    // Hands: fingers that reach in from the water.
    const finger = abs(fract(at.x.mul(1.1)).sub(0.5));
    const tips = step(finger, float(0.26)).mul(
      step(at.y, deep.mul(filled.mul(0.7).add(0.22)).add(mod(floor(at.x.mul(1.1)), 2).mul(0.35))),
    );
    const slant = wide.mul(0.5).add(at.y.mul(HALF_SIDE)).sub(abs(at.x));
    const band = paint(
      line(min(slant, min(at.y, deep.sub(at.y)))),
      tips,
      step(at.y, deep.mul(filled)),
    );
    // The whole ring in their reach, but for four rounds of light, a quarter turn apart.
    const first = userData('first', 'float') as unknown as Float;
    const quarter = Math.PI / 2;
    const bearing = atan(at.x, at.y).sub(first);
    const folded = mod(bearing.add(quarter / 2), quarter).sub(quarter / 2);
    const spot = vec2(folded.sin().mul(far), folded.cos().mul(far));
    const { lamps } = ITHMERE.arena;
    const away = length(spot.sub(vec2(0, lamps)));
    const spared = ITHMERE.marks.grasp.size;
    const rays = step(abs(fract(bearing.mul(9)).sub(0.5)), 0.24);
    const reach = step(far, mix(float(10), float(15.6), filled)).mul(rays);
    const grasp = paint(
      line(
        away
          .sub(spared)
          .abs()
          .sub(EDGE * 0.4),
      ).mul(step(spared, away)),
      reach,
      filled.mul(0.9),
    );
    const { maskNode } = grasp as THREE.MeshBasicNodeMaterial;
    (grasp as THREE.MeshBasicNodeMaterial).maskNode = (
      maskNode as unknown as THREE.Node<'bool'>
    ).and(away.greaterThan(spared));
    this.paints = { circle: round, lane, lunge, tail: lunge, band, grasp };

    // A round of light: two calm rings that do not turn.
    const calm = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false });
    calm.fog = false;
    calm.side = THREE.DoubleSide;
    const white = new THREE.Color(SAFE);
    const rings = max(
      line(
        wide
          .sub(far)
          .abs()
          .sub(EDGE * 0.6),
      ),
      line(wide.mul(0.62).sub(far).abs()),
    );
    calm.colorNode = vec3(white.r, white.g, white.b);
    calm.maskNode = max(rings, float(0.3)).greaterThan(bayerThreshold());
    glows(calm, vec3(white.r, white.g, white.b).mul(rings.mul(0.5).add(0.12)));
    this.calmLight = calm;
  }

  protected paintsOf(): THREE.Material[] {
    return [...Object.values(this.paints), this.calmLight];
  }

  protected shape(mark: Mark): { mesh: THREE.Mesh; safe: THREE.Mesh[] } {
    const mesh = new THREE.Mesh(shapeOf(mark), this.paints[mark.kind as RingMark]);
    mesh.renderOrder = 3;
    mesh.frustumCulled = false;
    const { inner, outer } = ITHMERE.arena;
    Object.assign(mesh.userData, {
      fill: 0,
      lands: 0,
      wide: mark.kind === 'band' ? 2 * bandFrom(mark) * HALF_SIDE : mark.size,
      deep: mark.kind === 'band' ? mark.size : outer - inner,
      first: 0,
    });
    const safe: THREE.Mesh[] = [];
    if (mark.kind === 'circle') {
      mesh.position.set(mark.x - ITHMERE.arena.x, 0, mark.z - ITHMERE.arena.z);
    } else if (mark.kind === 'grasp') {
      for (const { x, z } of mark.safe ?? []) {
        const round = new THREE.Mesh(roundOf(mark.size), this.calmLight);
        round.position.set(x - ITHMERE.arena.x, 0.02, z - ITHMERE.arena.z);
        round.renderOrder = 4;
        round.userData.wide = mark.size;
        safe.push(round);
        mesh.userData.first = Math.atan2(round.position.x, round.position.z);
      }
    } else {
      mesh.rotation.y = mark.angle;
      if (mark.kind === 'tail') mesh.userData.deep = ITHMERE.arena.way.until - outer;
    }
    return { mesh, safe };
  }
}

const half = (ITHMERE.arena.inner + ITHMERE.arena.outer) / 2;
/** How far from the middle of the basin a band begins. */
const bandFrom = (mark: Mark): number => (mark.outer ? half : ITHMERE.arena.inner);

/** Flat corners as [across, out] in metres, and what `uv` says there. */
export function flat(
  corners: readonly (readonly [number, number])[],
  from = 0,
): THREE.BufferGeometry {
  const geometry = new THREE.BufferGeometry();
  const positions: number[] = [];
  const uvs: number[] = [];
  for (let i = 1; i < corners.length - 1; i++) {
    for (const corner of [corners[0], corners[i], corners[i + 1]]) {
      const [x, z] = corner ?? [0, 0];
      positions.push(x, 0, z);
      uvs.push(x, z - from);
    }
  }
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  const up = positions.map((_, i) => (i % 3 === 1 ? 1 : 0));
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(up, 3));
  return geometry;
}

export const roundOf = (radius: number): THREE.BufferGeometry =>
  flat(
    Array.from({ length: 24 }, (_, i) => {
      const angle = (i / 24) * Math.PI * 2;
      const far = radius + EDGE;
      return [Math.sin(angle) * far, Math.cos(angle) * far] as const;
    }),
  );

function shapeOf(mark: Mark): THREE.BufferGeometry {
  const { inner, outer, way } = ITHMERE.arena;
  const across = mark.size / 2;
  switch (mark.kind) {
    case 'circle':
      return roundOf(mark.size);
    case 'lane':
    case 'lunge':
      return strip(across, inner, outer);
    case 'tail':
      return strip(across, outer, way.until);
    case 'band': {
      const from = bandFrom(mark);
      const to = from + mark.size;
      const [near, far] = [from * HALF_SIDE, to * HALF_SIDE];
      const corners = [
        [-near, from],
        [-far, to],
        [far, to],
        [near, from],
      ] as const;
      return flat(corners, from);
    }
    default:
      return ringShape(inner, outer);
  }
}

export const strip = (across: number, from: number, to: number): THREE.BufferGeometry =>
  flat(
    [
      [-across, from],
      [-across, to],
      [across, to],
      [across, from],
    ],
    from,
  );

/** The whole ring, of eight straight sides, `uv` in metres from the middle of the basin. */
function ringShape(inner: number, outer: number): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const corner = (index: number, out: number): readonly [number, number] => {
    const angle = (index + 0.5) * EIGHTH;
    const far = out / Math.cos(Math.PI / 8);
    return [Math.sin(angle) * far, Math.cos(angle) * far];
  };
  for (let i = 0; i < 8; i++) {
    const [a, b, c, d] = [
      corner(i, inner),
      corner(i, outer),
      corner(i + 1, outer),
      corner(i + 1, inner),
    ];
    for (const [x, z] of [a, b, c, a, c, d]) {
      positions.push(x, 0, z);
      uvs.push(x, z);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  const up = positions.map((_, i) => (i % 3 === 1 ? 1 : 0));
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(up, 3));
  return geometry;
}
