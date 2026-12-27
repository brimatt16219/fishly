import {
  BOAT_DOCKS,
  DAWDLER,
  FLIGHT_ROOMS,
  type Flight,
  flightOver,
  INSIDE_ROOMS,
  LANTERN_DRIFT,
  OFF_CHART,
  RAFTMARKET,
  SEA,
  SWALLOW,
} from '@fishly/content';
import { type Pose, toBoat, toSea } from '@fishly/shared';
import type * as THREE from 'three/webgpu';
import type { Settings } from '../ui/settings';
import { FirstLanding, type FirstView, type FlightGround } from './FirstLanding';
import { type HelmFacts, HelmView } from './helm';
import type { WideView } from './WideView';

/** The places the page itself remembers having shown: home, which is on every chart, and rooms on none. */
export const FLIGHTS_STORE = 'fishly.flights';
/** What the camera flies over once per player, not per browser, is the room's to say. */
const HOME = SEA.places[0]?.id ?? '';
/** A place is still being landed on this far past its edge, in metres. */
const ROUND = 12;

const PLACES = [...SEA.places, ...OFF_CHART, ...INSIDE_ROOMS.map(({ sea }) => sea)];
const placeOf = (id: string) => PLACES.find((place) => place.id === id);
const nameOf = (id: string): string =>
  [...PLACES, DAWDLER, RAFTMARKET, SWALLOW, LANTERN_DRIFT].find((place) => place.id === id)?.name ??
  '';

const MOVING = [DAWDLER, RAFTMARKET, SWALLOW, LANTERN_DRIFT];

/** A place that moves, with where it is now. */
interface Mover {
  id: string;
  at: Pose;
}

export interface ViewsWorld {
  wide: WideView;
  settings: () => Settings;
  /** The Dawdler and Raftmarket, while there are any. */
  movers: () => readonly Mover[];
  player: THREE.Vector3;
  /** What fog and lying mist keep clear of. */
  clearOfFog: THREE.Vector2;
  /** Shows the name of a place, as a finding is shown. */
  announce: (flight: Flight, name: string) => void;
  say: (words: string) => void;
  read: (key: string) => string | null;
  write: (key: string, value: string) => void;
}

export interface ViewsFrame {
  seconds: number;
  /** Seconds since the last frame, a tenth at most. */
  delta: number;
  helm: Omit<HelmFacts, 'landing'>;
  /** Whose deck the player is on. */
  aboard: string | undefined;
  /** The room off the chart they are in. */
  room: string | undefined;
  /** Nothing goes on that the camera may not leave them in. */
  isFree: boolean;
  /** They look through a spyglass. */
  atGlass: boolean;
  /** They stand before something too large for the usual picture. */
  isGrand: boolean;
  /** Something is framed by the usual view: a room, a fight, a close-up. */
  isFramed: boolean;
}

/** Metres from a spot to the nearest landing: a dock's bell, one of its moorings, or the edge of a place that moves. */
export function toLanding(x: number, z: number, movers: readonly Mover[]): number {
  const near = (spot: { x: number; z: number }): number => Math.hypot(spot.x - x, spot.z - z);
  return Math.min(
    ...BOAT_DOCKS.flatMap((dock) => [near(dock), ...dock.moorings.map(near)]),
    ...movers.map(({ id, at }) => near(at) - (MOVING.find((one) => one.id === id)?.radius ?? 0)),
  );
}

/**
 * How much of the world is shown and what the camera looks at, where that is
 * not simply the player: the wide view at the helm (`WideView`), and the
 * flight over a place at the first landing on it (`FirstLanding`).
 */
export class Views {
  readonly landing: FirstLanding;
  private readonly helm = new HelmView();
  private readonly lessMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  private place: string | undefined;
  /** Something that has just opened, looked at once, which is no place of its own. */
  private opening: Flight | undefined;
  private room: string | undefined;
  /** Seconds of frames, a long one counting for little: a stall must not swallow a flight. */
  private clock = 0;
  /** Development: the wide view held open, or shut at the helm. */
  held: boolean | undefined;

  constructor(private readonly world: ViewsWorld) {
    this.landing = new FirstLanding({
      begins: (flight) => {
        document.body.classList.toggle('in-flight', this.view !== 'name');
        if (flight === this.opening) return;
        if (this.isOwn(flight.place)) {
          world.write(FLIGHTS_STORE, [...new Set([...this.shown, flight.place])].join(' '));
        }
        world.announce(flight, nameOf(flight.place));
      },
      ends: (flight) => {
        const { place } = flight;
        document.body.classList.remove('in-flight');
        if (flight === this.opening) {
          this.opening = undefined;
          world.say(flight.line);
          return;
        }
        if (!this.isOwn(place)) world.say(`${nameOf(place)} is on your chart now.`);
      },
    });
    // Any press skips it and does nothing else, wherever it lands.
    const skips = (event: KeyboardEvent | PointerEvent): void => {
      if (!this.landing.going) return;
      event.stopImmediatePropagation();
      if (event instanceof KeyboardEvent && event.repeat) return;
      this.landing.skip(this.clock);
    };
    window.addEventListener('keydown', skips, true);
    window.addEventListener('pointerdown', skips, true);
  }

  /** The room says the player has set foot on a place for the first time. Says whether it will be shown. */
  found(place: string): boolean {
    const flight = flightOver(place);
    if (!flight) return false;
    this.place = place;
    this.opening = undefined;
    this.landing.landed(flight, this.groundOf(place));
    return true;
  }

  /** Something near has just opened: the camera goes there and back, once the player is free. */
  opened(line: string, { x, y, z }: { x: number; y: number; z: number }): void {
    this.goes(line, 3.4, [[x, y, z]]);
  }

  /** The camera goes once by several spots in the world and back, once the player is free. */
  goes(line: string, seconds: number, stops: Flight['stops']): void {
    if (this.landing.going || this.landing.waits) return;
    const flight: Flight = { place: '', line, seconds, stops };
    this.opening = flight;
    this.landing.landed(flight, { toWorld: (spot) => spot, toPlace: (spot) => spot });
  }

  /** A new player comes in: they are shown their harbour, once. */
  arrived(): void {
    if (!this.shown.includes(HOME)) this.found(HOME);
  }

  update({
    seconds,
    delta,
    helm,
    aboard,
    room,
    isFree,
    atGlass,
    isGrand,
    isFramed,
  }: ViewsFrame): void {
    const { landing, world } = this;
    if (room !== this.room) {
      this.room = room;
      if (room !== undefined && !this.shown.includes(room)) this.found(room);
    }
    this.clock += delta;
    landing.update({
      seconds: this.clock,
      isFree,
      isThere: this.opening !== undefined || this.isAt(aboard, room),
      view: this.view,
    });
    const { x, z } = world.player;
    const settings = world.settings();
    const wide = this.helm.update(seconds, {
      ...helm,
      landing: aboard === undefined ? 0 : toLanding(x, z, world.movers()),
    });
    world.wide.calm = this.lessMotion.matches;
    const isShown = this.held ?? (atGlass || (settings.wideHelm && (landing.going || isGrand)));
    const isSailing = this.held === undefined && settings.wideHelm && wide;
    world.wide.update(delta, isShown ? 'shown' : isSailing ? 'helm' : undefined, isFramed);
  }

  /** Moves what the camera looks at, given where it looks for the player. Call after `update`. */
  lead(focus: THREE.Vector3): void {
    if (!this.landing.going) return;
    this.landing.lead(focus, this.clock);
    this.world.clearOfFog.set(focus.x, focus.z);
  }

  /** How the first landing is shown, by what the player asks for. */
  private get view(): FirstView {
    const { firstLanding } = this.world.settings();
    return firstLanding === 'glide' && this.lessMotion.matches ? 'still' : firstLanding;
  }

  private get shown(): string[] {
    return (this.world.read(FLIGHTS_STORE) ?? '').split(' ').filter((id) => id !== '');
  }

  private isOwn(place: string): boolean {
    return place === HOME || FLIGHT_ROOMS.some((id) => id === place);
  }

  private isAt(aboard: string | undefined, room: string | undefined): boolean {
    const { place, world } = this;
    if (place === undefined) return false;
    if (world.movers().some(({ id }) => id === place)) return aboard === place;
    if (FLIGHT_ROOMS.some((id) => id === place)) return room === place;
    const at = placeOf(place);
    const { x, z } = world.player;
    return (
      at !== undefined && aboard === undefined && Math.hypot(x - at.x, z - at.z) < at.radius + ROUND
    );
  }

  private groundOf(place: string): FlightGround {
    const { movers } = this.world;
    const still = placeOf(place) ?? { x: 0, z: 0 };
    // One that moves is asked where it is each time, and turns its stops with it.
    const pose = (): Pose =>
      movers().find(({ id }) => id === place)?.at ?? { x: still.x, z: still.z, facing: 0 };
    return {
      toWorld: ({ x, y, z }) => ({ ...toSea(pose(), x, z), y }),
      toPlace: ({ x, y, z }) => ({ ...toBoat(pose(), x, z), y }),
    };
  }
}
