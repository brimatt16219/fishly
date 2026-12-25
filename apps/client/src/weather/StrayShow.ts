import { STRAYS, type StrayKind, type StrayWeather } from '@fishly/content';
import { createRandom, strayAt } from '@fishly/shared';
import { length, step, uniform, uv } from 'three/tsl';
import * as THREE from 'three/webgpu';
import { DawdlerClock } from '../dawdler/Clock';
import { lay, overlay, toneOf } from '../render/light';
import type { Sign } from '../ui/seaChart';
import { Falling, type FallingFrame } from './Falling';

/** Metres from its middle at which one is drawn: farther off it is out of every picture. */
const SEEN = 75;
/** Out from under one by so much, it may greet again. */
const LEFT = 6;
/** The clock is the real time, which goes round nowhere. */
const NEVER = 2 ** 32;

interface Falls {
  colors: readonly [number, number, number];
  size: readonly [number, number];
  density: number;
  opacity: number;
  streaks: boolean;
  sway: number;
  /** Metres a second it falls, and is carried along. */
  down: number;
  along: number;
}

interface Look {
  /** What comes down in it, if anything does. */
  falls?: Falls;
  /** What it lays on the sea under it. */
  lies: { color: number; cover: number };
  sign: Sign;
}

const LOOKS: Readonly<Record<StrayKind, Look>> = {
  rain: {
    falls: {
      colors: [0xd8ecf8, 0xb4d4e8, 0xf4fbff],
      size: [1, 9],
      density: 330,
      opacity: 0.6,
      streaks: true,
      sway: 0,
      down: 17,
      along: 2,
    },
    lies: { color: 0x14283f, cover: 0.3 },
    sign: 'stray-rain',
  },
  snow: {
    falls: {
      colors: [0xffffff, 0xe6f0fa, 0xc8dcf0],
      size: [2, 2],
      density: 420,
      opacity: 1,
      streaks: false,
      sway: 0.35,
      down: 1.7,
      along: 0.5,
    },
    lies: { color: 0x9db8cc, cover: 0.24 },
    sign: 'stray-snow',
  },
  gust: {
    falls: {
      colors: [0xffffff, 0xeaf3fb, 0xd3e4f4],
      size: [1, 4],
      density: 190,
      opacity: 0.6,
      streaks: true,
      sway: 0,
      down: 1.2,
      along: 15,
    },
    lies: { color: 0xc4e2ea, cover: 0.07 },
    sign: 'stray-gust',
  },
  fog: { lies: { color: 0xc9d4da, cover: 0.42 }, sign: 'stray-fog' },
};

/** The puffs that lie on the sea under one: a cloud's shadow, or the fog itself, in a few flat rounds. */
const PUFFS = 13;
/** Metres over the sea that a shadow lies, and between which the puffs of a fog hang. */
const ON_SEA = 0.15;
const HANGS = { least: 0.4, most: 2.4 };

type Air = Omit<FallingFrame, 'velocity' | 'density'>;

/** One of the four, drawn while a player is near. */
class StrayPicture {
  private readonly group = new THREE.Group();
  private readonly middle = uniform(new THREE.Vector2());
  private readonly puffs: THREE.InstancedMesh;
  private readonly places: { turn: number; out: number; size: number; sways: number; y: number }[] =
    [];
  private readonly at = new THREE.Matrix4();
  private readonly look: Look;
  private readonly falling: Falling | undefined;
  private readonly velocity = new THREE.Vector3();

  constructor(readonly stray: StrayWeather) {
    this.look = LOOKS[stray.kind];
    const { falls, lies } = this.look;
    const { radius } = STRAYS;
    const material = overlay();
    const away = length(uv().sub(0.5)).mul(2);
    const thick = step(away, 0.96).mul(0.6).add(step(away, 0.66).mul(0.4));
    lay(material, toneOf(lies.color), thick.mul(lies.cover));
    const plane = new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2);
    this.puffs = new THREE.InstancedMesh(plane, material, PUFFS);
    this.puffs.frustumCulled = false;
    this.puffs.renderOrder = 2;
    this.group.add(this.puffs);
    const random = createRandom(stray.from + 7);
    for (let i = 0; i < PUFFS; i++) {
      const size = radius * (0.3 + 0.16 * random());
      // The first ones round the edge, and the rest within.
      const out = (radius - size) * (i < 8 ? 1 : Math.sqrt(random()) * 0.7);
      this.places.push({
        turn: (i < 8 ? i / 8 : random()) * Math.PI * 2,
        ...{ out, size, sways: random() * 6 },
        y:
          stray.kind === 'fog'
            ? HANGS.least + (HANGS.most - HANGS.least) * random()
            : ON_SEA + i * 0.004,
      });
    }
    if (!falls) return;
    this.falling = new Falling({
      most: 1600,
      opacity: falls.opacity,
      streaks: falls.streaks,
      within: (xz) => step(length(xz.sub(this.middle)), radius * 0.92),
    });
    this.falling.setColors(falls.colors);
    this.falling.size.value.set(...falls.size);
    this.falling.sway.value = falls.sway;
  }

  /** What falls is placed by the camera and not by the spot, so it is no part of the group. */
  get meshes(): THREE.Object3D[] {
    return this.falling ? [this.group, this.falling.mesh] : [this.group];
  }

  hide(): void {
    this.group.visible = false;
    if (this.falling) this.falling.mesh.visible = false;
  }

  update(at: ReturnType<typeof strayAt>, { delta, seconds, share, ...air }: StrayFrame): void {
    this.group.visible = true;
    this.group.position.set(at.x, 0, at.z);
    this.middle.value.set(at.x, at.z);
    this.places.forEach(({ turn, out, size, sways, y }, i) => {
      // They go about a little, each in its own time, so that it is a weather and not a drawing.
      const angle = turn + Math.sin(seconds * 0.11 + sways) * 0.16;
      const wide = size * (1 + 0.08 * Math.sin(seconds * 0.23 + sways * 2));
      this.at.makeScale(wide, 1, wide).setPosition(Math.sin(angle) * out, y, Math.cos(angle) * out);
      this.puffs.setMatrixAt(i, this.at);
    });
    this.puffs.instanceMatrix.needsUpdate = true;
    const { falls } = this.look;
    if (!falls) return;
    const { along, down } = falls;
    this.velocity.set(Math.sin(at.heading) * along, -down, Math.cos(at.heading) * along);
    this.falling?.update(delta, seconds, {
      ...air,
      velocity: this.velocity,
      density: falls.density * share,
    });
  }
}

export interface StrayFrame extends Air {
  delta: number;
  seconds: number;
  now: number;
  player: { x: number; z: number };
  /** Under the open sky of the sea's own map. */
  isOut: boolean;
  /** The share of drops drawn, as the other weather has it. */
  share: number;
}

/** The four stray weathers as the page shows them, from the one number the room says. */
export class StrayShow {
  readonly group = new THREE.Group();
  private readonly clock = new DawdlerClock(NEVER);
  private readonly pictures = STRAYS.weathers.map((stray) => new StrayPicture(stray));
  private under: string | undefined;
  /** The real time, as far as the page knows it. */
  private time: number | undefined;

  constructor(private readonly say: (words: string, seconds: number) => void) {
    for (const picture of this.pictures) {
      picture.hide();
      this.group.add(...picture.meshes);
    }
  }

  /** The room's latest word of the time. */
  hear(seconds: number, now: number): void {
    if (seconds > 0) this.clock.hear(seconds, now);
  }

  /** Where each is now, for the chart. */
  get spots(): { x: number; z: number; name: string; sign: Sign }[] {
    const { time } = this;
    if (time === undefined) return [];
    return STRAYS.weathers.map((stray) => {
      const { x, z } = strayAt(STRAYS, stray, time);
      return { x, z, name: stray.name, sign: LOOKS[stray.kind].sign };
    });
  }

  update(frame: StrayFrame): void {
    const { player, isOut } = frame;
    const time = this.clock.at(frame.now);
    this.time = time;
    if (time === undefined) return;
    for (const picture of this.pictures) {
      const { stray } = picture;
      const at = strayAt(STRAYS, stray, time);
      const away = isOut ? Math.hypot(at.x - player.x, at.z - player.z) : Number.POSITIVE_INFINITY;
      if (away > SEEN) picture.hide();
      else picture.update(at, frame);
      if (away < STRAYS.radius && this.under !== stray.id) {
        this.under = stray.id;
        this.say(stray.words, 7);
      } else if (this.under === stray.id && away > STRAYS.radius + LEFT) this.under = undefined;
    }
  }
}
