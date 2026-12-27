import { FLEETING } from '@fishly/content';
import type { MidwayRequest } from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { ModelLibrary } from '../models/ModelLibrary';
import type { TrapUse } from '../traps/TrapDesk';
import { WOOD_GROUND } from './fleeting';
import { type HatEvent, HatThief, RUNS } from './hatThief';

const { wood } = FLEETING;
const { words, thief: rules } = wood.wicked;
/** Within this, in metres, one is in the wood: it is spoken of, and hats are not safe. */
const IN_IT = 24;
/** Beside its tree, on the side that is seen, from wherever one looks. */
const BESIDE = 1.15;
/** Hops on his way from one tree to another, and how high they go. */
const HOPS = 5;
const HOP = 0.55;

export interface WickedOptions {
  models: ModelLibrary;
  say: (words: string, lasts?: number) => void;
  ask: (request: MidwayRequest) => void;
  stopFishing: () => void;
  splash: (x: number, z: number, droplets: number, power: number) => void;
  noise: (name: 'laugh' | 'pickUp', x: number, z: number) => void;
  /** Which way the camera looks. */
  yaw: () => number;
  /** Whether the player wears a hat of their own, and takes it off their head or puts it back, on this page alone. */
  hat: { worn: () => boolean; hide: (off: boolean) => void };
}

/** Where he stands: beside each mound, toward the pond, so that nobody has to go round it to him. */
export const HIDES = WOOD_GROUND.mounds.map(({ x, z }) => {
  const away = Math.hypot(wood.x + 1 - x, wood.z - 3.5 - z) || 1;
  return {
    x: x + ((wood.x + 1 - x) / away) * BESIDE,
    z: z + ((wood.z - 3.5 - z) / away) * BESIDE,
  };
});

/** The small folk of a wicked night, and the one of them who has a hat. */
export class WickedShow {
  readonly group = new THREE.Group();
  private thief: HatThief | undefined;
  private bare: THREE.Object3D | undefined;
  private hatted: THREE.Object3D | undefined;
  /** Whether the night was wicked when last looked at from within the wood. */
  private was: boolean | undefined;
  private now = 0;
  private readonly at = { x: 0, z: 0 };

  constructor(private readonly options: WickedOptions) {
    this.group.name = 'wicked-wood';
    this.group.visible = false;
  }

  get state() {
    const { thief } = this;
    return {
      isWicked: this.was === true,
      ...(thief && { has: thief.has, tree: thief.tree, at: thief.at(this.now) }),
    };
  }

  /** `isWicked` is undefined as long as nobody has said how the wood stands. */
  update(seconds: number, isWicked: boolean | undefined, player: THREE.Vector3): void {
    this.now = seconds;
    this.at.x = player.x;
    this.at.z = player.z;
    const away = Math.hypot(player.x - wood.x, player.z - wood.z);
    if (away > IN_IT || isWicked === undefined) {
      this.over();
      this.was = undefined;
      return;
    }
    if (this.was !== isWicked) {
      if (this.was !== undefined) this.options.say(isWicked ? words.comes : words.goes, 8);
      else if (isWicked) this.options.say(words.there, 8);
      this.was = isWicked;
      if (!isWicked) this.over();
    }
    if (!isWicked) return;
    this.thief ??= new HatThief(rules, HIDES, this.at);
    const wearsHat = this.options.hat.worn();
    this.tell(this.thief.update({ now: seconds, player: this.at, wearsHat }));
    this.draw(this.thief, seconds);
  }

  /** What there is to do where the player stands. */
  use(x: number, z: number): TrapUse | undefined {
    const { thief } = this;
    if (!thief?.canTake(this.now, { x, z })) return undefined;
    const at = thief.at(this.now);
    return {
      label: 'Take the hat back',
      away: Math.hypot(at.x - x, at.z - z),
      use: () => {
        if (!thief.has) return;
        this.options.stopFishing();
        this.options.ask({ type: 'hat' });
        this.tell(thief.take(this.now));
      },
    };
  }

  clear(): void {
    this.over();
    this.was = undefined;
  }

  private over(): void {
    this.tell(this.thief?.ends());
    this.thief = undefined;
    this.group.visible = false;
  }

  private tell(event: HatEvent | undefined): void {
    if (!event || !this.thief) return;
    const { say, hat, noise, splash } = this.options;
    say(words[event], 6);
    const { x, z } = this.thief.at(this.now);
    if (event === 'pinched') hat.hide(true);
    if (event === 'mine' || event === 'dropped') hat.hide(false);
    if (event === 'pinched' || event === 'fled') noise('laugh', x, z);
    else noise('pickUp', x, z);
    if (event === 'pinched') splash(this.at.x, this.at.z, 5, 0.6);
  }

  private draw(thief: HatThief, seconds: number): void {
    const { models, yaw } = this.options;
    if (!models.ready('wood-pincher')) return;
    if (!this.bare || !this.hatted) {
      this.bare = models.spawn('wood-pincher', 0);
      this.hatted = models.spawn('wood-pincher', 1);
      this.group.add(this.bare, this.hatted);
    }
    this.group.visible = true;
    this.bare.visible = thief.has === undefined;
    this.hatted.visible = thief.has !== undefined;
    const ran = thief.ran(seconds);
    const { x, z } = thief.at(seconds);
    const isRunning = ran < 1;
    // On his way he hops; behind his tree he bobs, quicker once he is out of breath.
    const hop = isRunning
      ? Math.abs(Math.sin(ran * Math.PI * HOPS)) * HOP
      : Math.round(Math.sin(seconds * (RUNS * 5))) / 16;
    this.group.position.set(x, WOOD_GROUND.y + Math.max(0, hop), z);
    // He never turns his back on whoever comes for the hat, nor on the picture.
    this.group.rotation.y = isRunning
      ? seconds * 9
      : Math.hypot(this.at.x - x, this.at.z - z) < 8
        ? Math.atan2(this.at.x - x, this.at.z - z)
        : yaw();
  }
}
