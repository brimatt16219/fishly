import { guestStop, waterOf, wayOf } from '@fishly/shared';
import * as THREE from 'three/webgpu';
import { PALETTE } from '../models/palette';
import { Beast, type BeastWorld, ease, type Sighted, towards } from './beast';
import { Rings } from './glow';

/** From its middle to the top of its head, to a fin, and how high it floats. */
const HEAD = 0.98;
const FIN = { x: 1.05, y: -0.05, z: 0.35 };
const FLOATS = 0.35;

/** The Odd Guest: round, polite, and wherever it is, doing as it thinks that is done there. */
export class OddGuest extends Beast {
  private readonly whole = new THREE.Group();
  private readonly hat = new THREE.Group();
  private readonly lid = new THREE.Group();
  private readonly umbrella = new THREE.Group();
  private readonly suitcase = new THREE.Group();
  private readonly fins: THREE.Group[] = [];
  private rings: Rings | undefined;
  private up = 0;
  private tips = 0;

  constructor(world: BeastWorld) {
    super(world, 0.2);
  }

  protected build(): void {
    this.hat.add(this.dressed('guest-hat'));
    this.lid.add(this.dressed('guest-lid'));
    this.umbrella.add(this.dressed('guest-umbrella'));
    this.suitcase.add(this.dressed('guest-case'));
    this.whole.add(this.dressed('guest-body'), this.hat, this.umbrella);
    for (const side of [1, -1]) {
      const fin = new THREE.Group();
      fin.add(this.dressed('guest-fin'));
      fin.position.set(FIN.x * side, FIN.y, FIN.z);
      fin.scale.x = side;
      this.fins.push(fin);
      this.whole.add(fin);
    }
    this.umbrella.position.set(1.35, 0.1, 0.3);
    this.group.add(this.whole, this.lid, this.suitcase);
    this.rings = new Rings(PALETTE.sparkWhite, { every: 1.6, speed: 1.1, reach: 2.6, thick: 0.14 });
    this.light.add(this.rings.mesh);
  }

  protected draw(sees: Sighted, seconds: number, delta: number): void {
    const { hunt, mood, since, along, at } = sees;
    const { thing } = hunt;
    if (thing.kind !== 'guest') return;
    const corner = wayOf(hunt).stopAt(along);
    const stop = guestStop(thing, corner);
    if (!stop) return;
    const { as } = stop;
    this.there.value = 1;
    const isOver = mood === 'lands' || mood === 'leaves';
    const isUp = mood === 'up';
    const water = waterOf(hunt, along);
    const comes = ease(this.age / 2);
    const goes = isOver ? ease((since - 2.5) / 2.5) : 0;
    this.up = towards(this.up, isUp ? 1 : 0, as === 'lid' ? 5 : 3.5, delta);
    const bob = Math.sin(seconds * 1.7) * 0.07;

    // Asleep it lies on its back; in the mirror it stands on its head, as pictures there do.
    const isPicture = as === 'mirror' && !isOver;
    const leans = as === 'dozes' && !isOver ? 1 - this.up : 0;
    const sinks = as === 'lid' ? 1.75 : as === 'hops' ? 3.4 : 0;
    const isDown = (as === 'lid' || as === 'hops') && !isOver ? 1 - this.up : 0;
    const y = water + FLOATS + bob - isDown * sinks - goes * 4 - (1 - comes) * 3;
    this.whole.position.set(at.x, isPicture ? y + 0.55 : y, at.z);
    this.whole.rotation.set(
      -leans * 0.95,
      0.4 + Math.sin(seconds * 0.5) * 0.35,
      isPicture ? Math.PI + Math.sin(seconds * 2.3) * 0.08 : Math.sin(seconds * 1.2) * 0.04,
      'YXZ',
    );
    // Its hat is raised to whoever has just woken it, and as it goes.
    const greets = (as === 'dozes' && isUp && since < 2.5) || (isOver && since < 2.5) ? 1 : 0;
    this.tips = towards(this.tips, greets, 6, delta);
    this.hat.visible = as !== 'lid' || isOver;
    this.hat.position.set(this.tips * 0.7, HEAD + this.tips * 0.6 - leans * 0.35, leans * 0.95);
    this.hat.rotation.set(leans * 1.25, 0, -this.tips * 0.5);
    this.umbrella.visible = as === 'hops';
    this.umbrella.rotation.z = Math.sin(seconds * 1.1) * 0.08;
    this.lid.visible = as === 'lid' && goes < 1;
    this.lid.position.set(at.x, water + 0.04 + this.up * 1.6 + (isUp ? bob : 0) - goes * 3, at.z);
    this.lid.rotation.z =
      Math.sin(seconds * 21) * (isUp ? 0.05 : since > thing.shuts - 1.2 ? 0.04 : 0);
    this.suitcase.visible = as === 'dozes' || as === 'hops';
    this.suitcase.position.set(
      at.x + 1.9,
      water - 0.1 + bob * 0.6 - isDown * 2 - goes * 3,
      at.z + 0.7,
    );
    this.suitcase.rotation.y = 0.3;
    this.fins.forEach((fin, i) => {
      const waves = greets > 0 && i === 0 ? 0.9 + Math.sin(seconds * 11) * 0.3 : 0;
      fin.rotation.z = (i === 0 ? 1 : -1) * (Math.sin(seconds * 2.4 + i) * 0.2 + waves);
    });

    // Rings go out where a hook belongs.
    if (!this.rings) return;
    const [realX, realZ] = stop.spots[as === 'mirror' ? 1 : 0] ?? [at.x, at.z];
    const { mesh, since: rung, level } = this.rings;
    if (as === 'mirror') mesh.position.set(realX, water + 0.06, realZ);
    else mesh.position.set(at.x, water + 0.06, at.z);
    rung.value = as === 'mirror' ? seconds % 1000 : since;
    level.value = isUp && !isOver ? 0.85 : 0;
  }

  protected override turned({ mood, at }: Sighted, before: string): void {
    const { playAt, splash } = this.world;
    if (mood === 'up') {
      playAt(before === 'under' ? 'huntRises' : 'huntPolite', at.x, at.z);
      if (before === 'under') this.splashes(at, 1.2, 6);
    } else if (mood === 'shuts') playAt('huntLatch', at.x, at.z);
    else if (mood === 'sleeps') playAt('huntSnore', at.x, at.z);
    else if (mood === 'under') {
      playAt('huntDives', at.x, at.z);
      splash(at.x, at.z, 9, 1.6);
    } else playAt('huntPolite', at.x, at.z);
  }

  hook({ at, hunt, along }: Sighted, _from: THREE.Vector3, out: THREE.Vector3): THREE.Vector3 {
    return out.set(at.x, waterOf(hunt, along) + 0.2, at.z);
  }
}
