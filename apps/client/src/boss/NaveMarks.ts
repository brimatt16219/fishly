import { CLAMORNE, type NaveMark } from '@fishly/content';
import { inHall, type Mark, type NaveSide } from '@fishly/shared';
import { abs, float, fract, length, max, step, userData, uv, vec3 } from 'three/tsl';
import * as THREE from 'three/webgpu';
import { lay, overlay } from '../render/light';
import {
  EDGE,
  type Float,
  filled,
  lineAt,
  MarkList,
  paint,
  roundOf,
  roundPaint,
  strip,
  wide,
} from './Marks';

const { arena, toll } = CLAMORNE;
const OVER = 0.07;
const DANGER = new THREE.Color(0xff6a5a);
const SAFE = new THREE.Color(0xeaf4ff);
/** Over the floor of the hall, up to the feet of the steps. */
const FLOOR = { from: arena.aisle + 0.1, to: arena.bank - 0.1, deep: arena.deep - 0.1 };

/** A ring on its way over the floor, and the places behind the piers where it is not heard. */
interface Run {
  mark: Mark;
  at: number;
  ring: THREE.Mesh;
  quiet: THREE.Mesh[];
}

/**
 * The places that Clamorne strikes. A round is a stone that comes loose from the vault, as
 * with every boss. A toll is the whole floor: as the bell gathers itself the floor is
 * tinted with rings that run in to it, and behind every pier a pale strip stays free;
 * then one ring goes out over the floor, and it is over as soon as that has gone by.
 */
export class NaveMarks extends MarkList {
  private readonly round: THREE.Material;
  private readonly gathers: THREE.Material;
  private readonly runs: THREE.Material;
  private readonly calmLight: THREE.Material;
  private rings: Run[] = [];
  side: NaveSide = 1;

  constructor(landed: (mark: Mark) => void) {
    super(landed);
    this.group.position.set(arena.x, arena.y + OVER, arena.z);
    const now = this.seconds as unknown as Float;
    this.round = roundPaint(now);
    const at = uv();
    const far = length(at);
    // As it gathers itself: thin rings that run in to the bell, and a fill that comes out of it.
    this.gathers = paint(
      step(fract(far.mul(0.22).add(now.mul(0.8))), 0.09) as unknown as Float,
      float(0) as unknown as Float,
      step(far, wide.mul(filled)) as unknown as Float,
    );
    // And as it goes out: one broad ring with two thin ones behind it, and nothing else.
    const behind = (userData('first', 'float') as unknown as Float).sub(far);
    const band = max(
      step(0, behind).mul(step(behind, 0.7)),
      max(step(abs(behind.sub(1.3)), 0.1), step(abs(behind.sub(1.9)), 0.07)),
    );
    const goes = overlay({ side: THREE.DoubleSide });
    goes.fog = false;
    lay(goes, vec3(DANGER.r, DANGER.g, DANGER.b), band.mul(0.92), band.mul(0.4));
    this.runs = goes;
    // Quiet: a pale strip with a line round it and slow bars across, that do not move.
    const calm = overlay({ side: THREE.DoubleSide });
    calm.fog = false;
    const across = lineAt(wide.mul(0.5).sub(abs(at.x)));
    const long = userData('deep', 'float') as unknown as Float;
    const ends = lineAt(at.y).add(lineAt(long.sub(at.y)));
    const bars = step(fract(at.y.mul(0.8)), 0.14);
    const strong = max(max(across, ends), bars).clamp(0, 1);
    lay(
      calm,
      vec3(SAFE.r, SAFE.g, SAFE.b),
      max(strong.mul(0.95), float(0.5)),
      strong.mul(0.3).add(0.2),
    );
    this.calmLight = calm;
  }

  protected paintsOf(): THREE.Material[] {
    return [this.round, this.gathers, this.runs, this.calmLight];
  }

  /** How high the floor lies, or the water over it. */
  lies(y: number): void {
    this.group.position.y = y + OVER;
  }

  private mesh(
    geometry: THREE.BufferGeometry,
    material: THREE.Material,
    data: Partial<Record<'wide' | 'deep' | 'first', number>>,
    order = 3,
  ): THREE.Mesh {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.renderOrder = order;
    mesh.frustumCulled = false;
    Object.assign(mesh.userData, { fill: 0, lands: 0, wide: 1, deep: 1, first: 0, ...data });
    return mesh;
  }

  protected shape(mark: Mark): { mesh: THREE.Mesh } {
    const kind = mark.kind as NaveMark;
    if (kind === 'toll') {
      return { mesh: this.mesh(this.floorFrom(mark), this.gathers, { wide: mark.size }) };
    }
    const mesh = this.mesh(roundOf(mark.size), this.round, { wide: mark.size, deep: mark.size });
    const out = Math.abs(mark.x - arena.x);
    // On the aisle and the landings it lies that much higher.
    const isUp = out < arena.aisle || out > arena.bank;
    const y = isUp ? arena.aisleY - (this.group.position.y - OVER) : 0;
    mesh.position.set(mark.x - arena.x, y, mark.z - arena.z);
    return { mesh };
  }

  override add(marks: readonly Mark[], now: number): void {
    super.add(marks, now);
    for (const mark of marks) {
      if (mark.kind !== 'toll') continue;
      const ring = this.mesh(this.floorFrom(mark), this.runs, {});
      ring.visible = false;
      const quiet = arena.piers.map((spot) => {
        const pier = inHall(CLAMORNE, this.side, spot);
        const { wide: half, long } = toll.quiet;
        const mesh = this.mesh(
          strip(half, 0, long),
          this.calmLight,
          { wide: half * 2, deep: long },
          4,
        );
        mesh.position.set(pier.x - arena.x, 0.01, pier.z - arena.z);
        mesh.rotation.y = Math.atan2(pier.x - mark.x, pier.z - mark.z);
        return mesh;
      });
      this.group.add(ring, ...quiet);
      this.rings.push({ mark, at: now + mark.lands, ring, quiet });
    }
  }

  /** Seconds until the ring that comes next gets to a spot, if one is on its way. */
  arrives(now: number, x: number, z: number): number | undefined {
    let least: number | undefined;
    for (const { mark, at } of this.rings) {
      const left = at + Math.hypot(mark.x - x, mark.z - z) / toll.speed - now;
      if (left > 0 && (least === undefined || left < least)) least = left;
    }
    return least;
  }

  override update(now: number, seconds: number, calm: boolean): void {
    super.update(now, seconds, calm);
    this.rings = this.rings.filter((one) => {
      const gone = (now - one.at) * toll.speed;
      one.ring.visible = gone > 0;
      one.ring.userData.first = gone;
      if (gone < one.mark.size + 2) return true;
      this.take(one);
      return false;
    });
  }

  override clear(): void {
    super.clear();
    for (const one of this.rings) this.take(one);
    this.rings = [];
  }

  private take({ ring, quiet }: Run): void {
    for (const one of [ring, ...quiet]) {
      this.group.remove(one);
      one.geometry.dispose();
    }
  }

  /** The floor of its hall, each spot of it told by how far it is from where the bell is. */
  private floorFrom({ x, z }: Mark): THREE.BufferGeometry {
    const { from, to, deep } = FLOOR;
    const [near, far] = [from * this.side, to * this.side];
    const [left, right] = [Math.min(near, far), Math.max(near, far)];
    const plane = new THREE.PlaneGeometry(right - left, deep * 2);
    plane.rotateX(-Math.PI / 2);
    plane.translate((left + right) / 2, 0, 0);
    const spots = plane.getAttribute('position');
    const uvs = plane.getAttribute('uv');
    for (let i = 0; i < spots.count; i++) {
      uvs.setXY(i, spots.getX(i) + arena.x - x, spots.getZ(i) + arena.z - z);
    }
    return plane;
  }
}

/** Two game pixels, for whatever else is drawn beside these. */
export const LINE = EDGE;
