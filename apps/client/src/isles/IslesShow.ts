import type { SeaPlace } from '@fishly/content';
import { placeNamed, SEA } from '@fishly/content';
import * as THREE from 'three/webgpu';
import type { Effect } from '../audio/recipes';
import { Sleeper } from '../caldera/Sleeper';
import { GardenEmbers } from '../cinderbloom/GardenEmbers';
import { DuskquillShow } from '../duskquill/DuskquillShow';
import type { Sparks } from '../effects/Sparks';
import { KilnSmoke } from '../glasswrack/KilnSmoke';
import { GracefallShow } from '../gracefall/GracefallShow';
import { HighlornShow } from '../highlorn/HighlornShow';
import { CloudSea } from '../kitehook/CloudSea';
import type { ModelLibrary } from '../models/ModelLibrary';
import { NodawayShow } from '../nodaway/NodawayShow';
import { Crust } from '../slagwater/Crust';
import { FlintShow } from '../thunderhearth/FlintShow';
import { SEEN_FAR } from '../view/seen';
import { ClockFace } from '../works/ClockFace';
import { Scales } from '../works/Scales';
import type { WorksState } from '../works/state';
import { Beam } from './Beam';
import { Cloud } from './Cloud';
import { Hand } from './Hand';
import { Kettle } from './Kettle';
import { Upbeat } from './Upbeat';

/** A frame, as the shows of the small places need to know it. */
export interface IslesFrame {
  /** Seconds since the last frame, and since the page began. */
  delta: number;
  seconds: number;
  /** The hour of the room's day, running smoothly between what the room says. */
  hour: number;
  player: THREE.Vector3;
  camera: THREE.Camera;
  /** Whether the lamp of the Snuffed Light burns, as the room has it. */
  lampLit: boolean;
  /** Strokes of the lullaby struck on Emberjaw, and whether the giant's warm breath hangs there. */
  lullaby: number;
  sighs: boolean;
  /** How dark the hour is, 0 to 1. */
  dark: number;
  /** Where bobbers float now, the player's own and others'. */
  lines: readonly { x: number; z: number }[];
}

/** What the shows ask of the rest of the page. */
export interface IsleEvents {
  splash(x: number, z: number, droplets: number, power: number): void;
  ripple(x: number, z: number): void;
  playAt(effect: Effect, x: number, z: number, note?: number, size?: number): void;
  /** A line for the player, at the top of the screen. */
  say(words: string): void;
  /** Lightning, and how near, 0 to 1. */
  thunder?(near: number): void;
  /** The player wants nothing to flash. */
  calm?(): boolean;
  /** The ground shakes a little. */
  tremble?(): void;
}

/** What moves or changes on one small place, besides what is built there. */
export interface IsleShow {
  readonly group: THREE.Group;
  /** The place it belongs to, by its id. */
  readonly place: string;
  /** Only called while the player is near enough to see it. */
  update(frame: IslesFrame): void;
}

/** Farther from a place's edge than this, nothing of it is in any picture. */
const SEEN_WITHIN = SEEN_FAR;

/**
 * The places that do something by themselves, as far as they move: the cloud over Drizzle
 * End, the boil of the kettle on Simmerdown, the beam of the Snuffed Light, the fingers of
 * the Open Palm, the hands of Stopclock, the scales of the Weighhouse, the giant of
 * Emberjaw in his sleep, the hum of the Upbeat, and the crust of Slagwater Cut.
 * Each is made once its place's models are here, and rests while nobody is near.
 */
export class IslesShow {
  readonly group = new THREE.Group();
  /** The sea of cloud under Kitehook Bluff, once it is made. */
  clouds: CloudSea | undefined;
  /** Nodaway, for the stars in its Bay. */
  nodaway: NodawayShow | undefined;
  /** Highlorn, for the old cloud under its brink. */
  highlorn: HighlornShow | undefined;
  private readonly waiting: { place: SeaPlace; make: () => IsleShow }[];
  private readonly shows: { place: SeaPlace; show: IsleShow }[] = [];

  constructor(
    private readonly models: ModelLibrary,
    events: IsleEvents,
    sparks: Sparks,
    works: WorksState,
  ) {
    this.group.name = 'isles';
    const at = (id: string, make: (place: SeaPlace) => IsleShow) => {
      const place = placeNamed(SEA, id);
      return place ? [{ place, make: () => make(place) }] : [];
    };
    this.waiting = [
      ...at('drizzle-end', (place) => new Cloud(models, place)),
      ...at('kettle-rock', (place) => new Kettle(models, place, events)),
      ...at('snuffed-light', (place) => new Beam(place, sparks)),
      ...at('open-palm', (place) => new Hand(models, place, events, sparks)),
      ...at('glasswrack', (place) => new KilnSmoke(place, sparks)),
      ...at('cinderbloom-beds', (place) => new GardenEmbers(place, sparks)),
      ...at('kitehook-bluff', (place) => {
        this.clouds = new CloudSea(models, place);
        return this.clouds;
      }),
      ...at('stopclock', (place) => new ClockFace(models, place, events, works)),
      ...at('weighhouse', (place) => new Scales(models, place, events, works)),
      ...at('emberjaw-caldera', (place) => new Sleeper(models, place, events, sparks)),
      ...at('the-upbeat', (place) => new Upbeat(place, events)),
      ...at('gracefall', (place) => new GracefallShow(place)),
      ...at('highlorn', (place) => {
        this.highlorn = new HighlornShow(models, place);
        return this.highlorn;
      }),
      ...at('thunderhearth', (place) => new FlintShow(place, events, sparks)),
      ...at('duskquill', (place) => new DuskquillShow(models, place)),
      ...at('nodaway', (place) => {
        this.nodaway = new NodawayShow(models, place);
        return this.nodaway;
      }),
      ...at('slagwater-cut', (place) => new Crust(models, place, events, sparks)),
    ];
  }

  update(frame: IslesFrame): void {
    for (const next of [...this.waiting]) {
      if (!this.models.holds(`islet-${next.place.id}`)) continue;
      const show = next.make();
      this.waiting.splice(this.waiting.indexOf(next), 1);
      this.shows.push({ place: next.place, show });
      this.group.add(show.group);
    }
    const { x, z } = frame.player;
    for (const { place, show } of this.shows) {
      const away = Math.hypot(place.x - x, place.z - z) - place.radius;
      show.group.visible = away < SEEN_WITHIN;
      if (show.group.visible) show.update(frame);
    }
  }
}
