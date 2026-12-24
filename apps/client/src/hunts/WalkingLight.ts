import * as THREE from 'three/webgpu';
import { PALETTE } from '../models/palette';
import { Beast, type BeastWorld, ease, type Sighted, towards } from './beast';
import { levelOf, Rings } from './glow';

/** How high over the ice its light is drawn: it is under it, and lights it up. */
const OVER = { round: 0.03, fish: 0.05 };
/** Notes of what the ice sings before it, as steps up from the first. */
const SONG = [0, 7, 4, 9, 7, 12, 11, 7];

/** The Walking Light: somebody with a candle, going through the rooms under the ice. */
export class WalkingLight extends Beast {
  private readonly wide = levelOf(0);
  private readonly near = levelOf(0);
  private readonly pools: THREE.Mesh[] = [];
  private rings: Rings | undefined;
  private note = 0;
  private nextNote = 0;
  private turn: number | undefined;

  constructor(world: BeastWorld) {
    super(world, 0.8);
  }

  protected build(): void {
    this.group.add(this.dressed('walk-light'));
    this.pools.push(
      this.pool(PALETTE.lampSky, 7, this.wide),
      this.pool(PALETTE.lantern, 3.2, this.near),
    );
    this.rings = new Rings(PALETTE.lampPaper, { every: 1.75, speed: 2, reach: 6, thick: 0.14 });
    this.pools.push(this.rings.mesh);
    this.light.add(this.rings.mesh);
    this.spots.push(new THREE.Vector3(0, -100, 0));
  }

  protected draw(sees: Sighted, seconds: number, delta: number): void {
    const { hunt, mood, since, at } = sees;
    const ice = hunt.lies ?? 0;
    const isOver = mood === 'lands' || mood === 'leaves';
    const level = ease(this.age / 3) * (isOver ? 1 - ease(since / 5) : 1);
    this.there.value = level > 0.04 ? 1 : 0;
    const looks = mood === 'looks';
    // It turns slowly, as somebody does who carries a flame.
    this.turn ??= at.heading;
    const off = at.heading - this.turn;
    this.turn += Math.atan2(Math.sin(off), Math.cos(off)) * Math.min(1, delta * 1.6);
    const sway = Math.sin(seconds * 1.9);
    this.group.position.set(at.x, ice + OVER.fish, at.z);
    this.group.rotation.y = this.turn + sway * 0.09;
    // Its gown opens and shuts as it goes.
    this.group.scale.set((1 + sway * 0.1) * level, 1, (1 - sway * 0.06) * level);
    this.shine.value = towards(this.shine.value, looks ? 1.5 : 1, 4, delta);
    for (const pool of this.pools) pool.position.set(at.x, ice + OVER.round, at.z);
    this.wide.value = (0.6 + (looks ? 0.25 : 0)) * level;
    this.near.value = (0.75 + Math.sin(seconds * 11) * 0.05 + (looks ? 0.3 : 0)) * level;
    if (this.rings) {
      this.rings.since.value = looks ? since : 0;
      this.rings.level.value = looks ? 0.9 : 0;
    }
    this.spots[0]?.set(at.x, level > 0.4 ? ice + 1.4 : -100, at.z);
    if (seconds < this.nextNote || isOver) return;
    this.nextNote = seconds + (looks ? 0.5 : 1.3);
    this.world.playAt('huntChime', at.x, at.z, SONG[this.note++ % SONG.length] ?? 0);
  }

  protected override turned({ mood, at }: Sighted): void {
    if (mood === 'looks') this.world.playAt('huntLatch', at.x, at.z);
    else if (mood !== 'walks') this.world.playAt('huntAnswered', at.x, at.z);
  }

  hook({ at, hunt }: Sighted, _from: THREE.Vector3, out: THREE.Vector3): THREE.Vector3 {
    return out.set(at.x, (hunt.lies ?? 0) + 0.1, at.z);
  }
}
