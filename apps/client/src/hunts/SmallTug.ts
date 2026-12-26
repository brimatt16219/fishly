import * as THREE from 'three/webgpu';
import { PALETTE } from '../models/palette';
import { Beast, type BeastWorld, rampOf, type Sighted, towards } from './beast';
import { levelOf, ON_WATER, Rings } from './glow';

/** Seconds that a twitch is seen, and how far a line dips at one, at the bite and while it is held. */
const TWITCH = 0.5;
const DIPS = 0.45;
const BITES = 1.7;
const HELD = 1.2;
/** How high the end of a line hangs over the cloud, in metres. */
const HANGS = 0.9;
/** It goes round the line it is on this far out, and so fast: it is very small and very strong. */
const ROUND = 1.1;
const FAST = 5;
const PUFFS = rampOf('sparkWhite', 'paintWhite', 'moonWhite');

/**
 * The Small Tug: four lines of the clouds, and something at one of them that is far too small
 * for what it does to it. It is seen only while it is held, and as it is landed.
 */
export class SmallTug extends Beast {
  private readonly lines: THREE.Group[] = [];
  private readonly downs: number[] = [];
  private fish = new THREE.Group();
  private readonly glow = levelOf(0);
  private round: THREE.Mesh | undefined;
  private rings: Rings | undefined;
  /** How often it had twitched when it was last looked at, and when it did. */
  private seen = 0;
  private twitchedAt = Number.NEGATIVE_INFINITY;
  private nextPuff = 0;
  private up = 0;

  constructor(world: BeastWorld) {
    super(world, 0.3);
  }

  protected build(): void {
    this.fish = this.dressed('tug-fish');
    this.group.add(this.fish);
    this.round = this.pool(PALETTE.moonWhite, 1.8, this.glow);
    this.rings = new Rings(PALETTE.clothNavy, { every: 0.8, speed: 2.4, reach: 3, thick: 0.1 });
    this.light.add(this.rings.mesh);
  }

  protected draw(sees: Sighted, seconds: number, delta: number): void {
    const { hunt, mood, since, at, count, taken, strength } = sees;
    const { corners } = hunt.way;
    this.there.value = 1;
    this.group.visible = true;
    const water = hunt.lies ?? 0;
    const isOver = mood === 'lands' || mood === 'leaves';
    const here = isOver ? -1 : (taken[0] ?? 0);
    if (count !== this.seen) {
      if (count > this.seen && mood === 'nibbles') {
        this.twitchedAt = seconds;
        this.world.playAt('huntStep', at.x, at.z);
        this.splashes(at, 0.4, 3);
      }
      this.seen = count;
    }
    const pull = (sees.pull ?? 0.5) - 0.5;
    const twitch = Math.max(0, 1 - (seconds - this.twitchedAt) / TWITCH);
    corners.forEach(([x, z], i) => {
      let line = this.lines[i];
      if (!line) {
        line = this.dressed('tug-line');
        this.lines[i] = line;
        this.downs[i] = 0;
        this.group.add(line);
      }
      let down = 0;
      if (i === here && mood === 'nibbles') down = twitch * DIPS;
      else if (i === here && mood === 'bites') down = BITES;
      else if (i === here && mood === 'hauls') down = HELD + Math.sin(seconds * 9) * 0.25;
      // Down at once, and up again more slowly. When it is over they are all drawn in.
      const was = this.downs[i] ?? 0;
      const goal = isOver ? -Math.min(12, since * 2) : down;
      const now = towards(was, goal, goal > was ? 12 : 4, delta);
      this.downs[i] = now;
      const sway = Math.sin(seconds * 0.9 + i * 1.7) * 0.05;
      line.position.set(x + sway, water + HANGS - now, z);
      line.rotation.set(0, i, i === here && mood === 'hauls' ? pull * 0.16 : sway * 0.3);
    });

    const isHeld = mood === 'hauls';
    const isUp = mood === 'lands' && since < 7;
    this.up = towards(this.up, isUp ? 1.5 : isHeld ? 0.2 + (1 - strength) * 0.3 : -1.2, 5, delta);
    const { up } = this;
    this.fish.visible = up > -0.9;
    const turn = seconds * (isUp ? 1 : FAST);
    const out = isUp ? 0.2 : ROUND;
    this.fish.position.set(at.x + Math.sin(turn) * out, water + up, at.z + Math.cos(turn) * out);
    this.fish.rotation.set(0, turn + Math.PI / 2, Math.sin(seconds * 14) * 0.2);

    const shows = isHeld || mood === 'bites' ? 1 : 0;
    this.glow.value = towards(this.glow.value, shows * 0.7, 4, delta);
    this.round?.position.set(at.x, water + ON_WATER, at.z);
    if (this.rings) {
      this.rings.mesh.position.set(at.x, water + ON_WATER + 0.03, at.z);
      this.rings.since.value = seconds % 160;
      this.rings.level.value = towards(this.rings.level.value, shows, 6, delta);
    }
    if (shows === 0 || seconds < this.nextPuff) return;
    this.nextPuff = seconds + 0.12;
    this.sparks(PUFFS, this.fish.position.x, water + 0.15, this.fish.position.z, 1);
  }

  protected override turned({ mood, at }: Sighted): void {
    const { playAt } = this.world;
    if (mood === 'bites') {
      playAt('huntHaul', at.x, at.z);
      this.splashes(at, 1, 6);
    } else if (mood === 'hauls') {
      playAt('huntAnchor', at.x, at.z);
      for (const out of [0.8, 1.8]) this.splashes(at, out, 6);
    } else if (mood === 'slips') playAt('huntPuff', at.x, at.z);
    else if (mood === 'lands') {
      playAt('huntHiccup', at.x, at.z);
      for (const out of [0.6, 1.6, 2.6]) this.splashes(at, out, 7);
    } else if (mood === 'leaves') playAt('huntSlide', at.x, at.z);
  }

  hook({ at, hunt }: Sighted, _from: THREE.Vector3, out: THREE.Vector3): THREE.Vector3 {
    const water = hunt.lies ?? 0;
    if (!this.fish.visible) return out.set(at.x, water, at.z);
    const { x, y, z } = this.fish.position;
    return out.set(x, Math.max(water, y), z);
  }
}
