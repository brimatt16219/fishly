import { ISLES, type SeaPlace } from '@fishly/content';
import { KETTLE } from '@fishly/content/lanternquay';
import { type KettleState, kettleAt } from '@fishly/shared';
import { floor, mx_noise_float, positionWorld, uniform, vec3 } from 'three/tsl';
import * as THREE from 'three/webgpu';
import type { ModelLibrary } from '../models/ModelLibrary';
import { PALETTE } from '../models/palette';
import { ToonMaterial } from '../render/toon';
import type { IsleEvents, IsleShow, IslesFrame } from './IslesShow';
import { Steam } from './Steam';
import { Veil } from './veil';

/** Where the steam leaves the spout, from the middle of the place, and which way it blows. */
const SPOUT = {
  x: KETTLE.x + KETTLE.spout.x,
  y: KETTLE.spout.y,
  z: KETTLE.z + KETTLE.spout.z,
  out: { x: -0.594, z: 0.804 },
} as const;
/** The foot of the handle, which goes over the pool from one side of the first picture to the other. */
const HANDLE = { y: KETTLE.handle, turn: Math.PI / 4 } as const;
/** How far out from its middle the pool is seen to boil. */
const WITHIN = 7.3;
/** Nearer than this to its middle a player is told that it whistles or boils. */
const TOLD_WITHIN = 24;
/** Puffs a second from the pool and from the spout, by what the kettle does. */
const PUFFS = {
  calm: { pool: 7, spout: 2 },
  whistles: { pool: 14, spout: 14 },
  boils: { pool: 34, spout: 17 },
} as const;
/** Steam rises from so many places in the pool at once, each for so many seconds. */
const COLUMNS = 6;
const COLUMN_SECONDS = 1.5;
/** Seconds the pool takes to come to the boil and to go off it. */
const TURNS = 1.8;
/** Seconds between one splash of the boil and the next. */
const SPLASH_EVERY = 0.09;
/** Seconds one whistle lasts: it is blown again until the pool boils. */
const WHISTLE_SECONDS = 4;

/** Steam, whistle and boil of the kettle on top of Simmerdown, by the hour as the room reckons it. */
export class Kettle implements IsleShow {
  readonly group = new THREE.Group();
  readonly place: string;
  /** Thins the handle out in front of whoever walks behind it. */
  private readonly veil = new Veil(1.3);
  private readonly steam = new Steam(170, 0xf4f7f4);
  private readonly boil = uniform(0);
  private readonly seconds = uniform(0);
  private readonly foam: THREE.Mesh;
  private readonly middle: { x: number; z: number };
  private was: KettleState['state'] | undefined;
  private due = { pool: 0, spout: 0 };
  /** Where steam rises from the pool now, and until when. */
  private readonly columns: { x: number; z: number; until: number }[] = [];
  private nextSplash = 0;
  private nextWhistle = 0;

  constructor(
    models: ModelLibrary,
    private readonly at: SeaPlace,
    private readonly events: IsleEvents,
  ) {
    this.place = at.id;
    this.group.name = 'kettle';
    this.middle = { x: at.x + KETTLE.x, z: at.z + KETTLE.z };
    // White water in cells that burst and form again, more of them the harder it boils.
    const material = new ToonMaterial({ color: PALETTE.sparkWhite });
    const xz = positionWorld.xz.mul(1.5);
    const beat = floor(this.seconds.mul(9)).mul(0.23);
    const cells = mx_noise_float(vec3(xz.x, xz.y, beat)).add(
      mx_noise_float(vec3(xz.x.mul(2.7), xz.y.mul(2.7), beat.mul(1.6))).mul(0.6),
    );
    material.maskNode = cells.greaterThan(this.boil.oneMinus().mul(1.6).add(0.12));
    const disc = new THREE.CircleGeometry(WITHIN, 28);
    disc.rotateX(-Math.PI / 2);
    this.foam = new THREE.Mesh(disc, material);
    this.foam.position.set(this.middle.x, KETTLE.water + 0.035, this.middle.z);
    this.foam.raycast = () => {};
    const handle = models.spawn('kettle-handle');
    this.veil.cover(handle);
    handle.position.set(this.middle.x, HANDLE.y, this.middle.z);
    handle.rotation.y = HANDLE.turn;
    this.group.add(handle, this.foam, this.steam.mesh);
  }

  update({ delta, seconds, hour, player, camera }: IslesFrame): void {
    this.veil.round(player, camera);
    const now = kettleAt(ISLES, hour);
    const aim = now.state === 'boils' ? 1 : 0;
    const step = delta / TURNS;
    this.boil.value += Math.max(-step, Math.min(step, aim - this.boil.value));
    this.foam.visible = this.boil.value > 0;
    this.seconds.value = seconds % 3600;
    if (now.state !== this.was) {
      const near =
        Math.hypot(player.x - this.middle.x, player.z - this.middle.z) < TOLD_WITHIN &&
        this.was !== undefined;
      this.was = now.state;
      if (near && now.state === 'whistles') this.events.say('The kettle whistles. Get ready.');
      if (near && now.state === 'boils') this.events.say('It boils! Cast into it now.');
      this.nextWhistle = 0;
    }
    if (now.state === 'whistles' && seconds >= this.nextWhistle) {
      this.nextWhistle = seconds + WHISTLE_SECONDS;
      this.events.playAt('whistle', this.at.x + SPOUT.x, this.at.z + SPOUT.z);
    }
    this.blow(delta, seconds, now);
    if (now.state === 'boils' && seconds >= this.nextSplash) {
      this.nextSplash = seconds + SPLASH_EVERY * (0.6 + Math.random() * 0.8);
      const { x, z } = this.inPool(WITHIN - 0.3);
      this.events.splash(x, z, 2, 0.35 + Math.random() * 0.4);
      this.events.ripple(x, z);
      if (Math.random() < 0.3) this.events.playAt('plunk', x, z);
    }
    this.steam.update(delta);
  }

  private inPool(reach: number): { x: number; z: number } {
    const angle = Math.random() * Math.PI * 2;
    const out = Math.sqrt(Math.random()) * reach;
    return { x: this.middle.x + Math.cos(angle) * out, z: this.middle.z + Math.sin(angle) * out };
  }

  /** One of the places that steam rises from now. */
  private column(seconds: number): { x: number; z: number } {
    const at = Math.floor(Math.random() * COLUMNS);
    let column = this.columns[at];
    if (!column || seconds > column.until) {
      column = {
        ...this.inPool(WITHIN - 0.6),
        until: seconds + COLUMN_SECONDS * (0.6 + Math.random()),
      };
      this.columns[at] = column;
    }
    return column;
  }

  private blow(delta: number, seconds: number, { state }: KettleState): void {
    const puffs = PUFFS[state];
    const hot = state === 'calm' ? 0 : 1;
    for (this.due.pool += puffs.pool * delta; this.due.pool >= 1; this.due.pool--) {
      const { x, z } = this.column(seconds);
      const size = 0.16 + Math.random() * 0.14 + (state === 'boils' ? 0.2 : 0);
      this.steam.add({
        x: x + (Math.random() - 0.5) * 0.5,
        y: KETTLE.water,
        z: z + (Math.random() - 0.5) * 0.5,
        vx: 0.15 + (Math.random() - 0.5) * 0.2,
        vy: 0.8 + Math.random() * 0.3 + (state === 'boils' ? 0.9 : 0),
        vz: -0.15 + (Math.random() - 0.5) * 0.2,
        life: 1.5 + Math.random() * 0.7,
        from: size,
        to: size * 3,
      });
    }
    for (this.due.spout += puffs.spout * delta; this.due.spout >= 1; this.due.spout--) {
      const push = hot ? 2.6 + Math.random() : 0.4;
      this.steam.add({
        x: this.at.x + SPOUT.x,
        y: SPOUT.y,
        z: this.at.z + SPOUT.z,
        vx: SPOUT.out.x * push + (Math.random() - 0.5) * 0.5,
        vy: hot ? 1.9 + Math.random() * 0.6 : 0.7,
        vz: SPOUT.out.z * push + (Math.random() - 0.5) * 0.5,
        life: hot ? 1.5 + Math.random() * 0.8 : 1.8,
        from: hot ? 0.4 : 0.26,
        to: hot ? 1.7 : 0.8,
      });
    }
  }
}
