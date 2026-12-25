import { STRAYS, type StrayKind, type StrayWeather } from '@fishly/content';
import { strayAt } from '@fishly/shared';
import { length, sin, step, uniform, uv } from 'three/tsl';
import * as THREE from 'three/webgpu';
import { DawdlerClock } from '../dawdler/Clock';
import { inSteps, lay, overlay, rings, toneOf } from '../render/light';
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
      density: 110,
      opacity: 0.6,
      streaks: true,
      sway: 0,
      down: 17,
      along: 2,
    },
    lies: { color: 0x1d3550, cover: 0.34 },
    sign: 'stray-rain',
  },
  snow: {
    falls: {
      colors: [0xffffff, 0xe6f0fa, 0xc8dcf0],
      size: [2, 2],
      density: 90,
      opacity: 1,
      streaks: false,
      sway: 0.35,
      down: 1.7,
      along: 0.5,
    },
    lies: { color: 0xdcebf7, cover: 0.26 },
    sign: 'stray-snow',
  },
  gust: {
    falls: {
      colors: [0xffffff, 0xeaf3fb, 0xd3e4f4],
      size: [1, 5],
      density: 46,
      opacity: 0.6,
      streaks: true,
      sway: 0,
      down: 1.2,
      along: 15,
    },
    lies: { color: 0xc4e2ea, cover: 0.16 },
    sign: 'stray-gust',
  },
  fog: { lies: { color: 0xc9d4da, cover: 0.3 }, sign: 'stray-fog' },
};

/** How high the sheets of a fog lie, in metres, and how wide each is as a share of the whole. */
const SHEETS: readonly (readonly [height: number, wide: number])[] = [
  [0.5, 1],
  [1.1, 0.9],
  [1.7, 0.74],
];
const ON_SEA: typeof SHEETS = [[0.15, 1]];

type Air = Omit<FallingFrame, 'velocity' | 'density'>;

/** One of the four, drawn while a player is near. */
class StrayPicture {
  private readonly group = new THREE.Group();
  private readonly middle = uniform(new THREE.Vector2());
  private readonly seconds = uniform(0);
  private readonly look: Look;
  private readonly falling: Falling | undefined;
  private readonly velocity = new THREE.Vector3();

  constructor(readonly stray: StrayWeather) {
    this.look = LOOKS[stray.kind];
    const { falls, lies } = this.look;
    const { radius } = STRAYS;
    const plane = new THREE.PlaneGeometry(radius * 2, radius * 2).rotateX(-Math.PI / 2);
    const sheets = stray.kind === 'fog' ? SHEETS : ON_SEA;
    sheets.forEach(([height, wide], i) => {
      const material = overlay();
      const from = uv().sub(0.5).mul(2);
      // Its edge goes slowly in and out, so that it is a weather and not a coin.
      const wave = sin(
        from.x
          .mul(5)
          .add(this.seconds.mul(0.31))
          .add(i * 2),
      )
        .add(sin(from.y.mul(6).sub(this.seconds.mul(0.23)).add(i)))
        .mul(0.05);
      const away = length(from).add(wave).add(0.1);
      lay(material, toneOf(lies.color), inSteps(rings(away), 4).mul(lies.cover));
      const sheet = new THREE.Mesh(plane, material);
      sheet.scale.setScalar(wide);
      sheet.position.y = height;
      sheet.renderOrder = 2;
      this.group.add(sheet);
    });
    if (!falls) return;
    this.falling = new Falling({
      most: 900,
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
    this.seconds.value = seconds % 3600;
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
