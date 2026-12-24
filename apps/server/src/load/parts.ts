import { SEA, type SeaPlace } from '@fishly/content';
import { Boss } from '../room/Boss.ts';
import { Guilds } from '../room/Guilds.ts';
import { IslandRoom } from '../room/IslandRoom.ts';
import { People } from '../room/People.ts';
import { Words } from '../room/Words.ts';

/**
 * What each thing that a room does by its clock costs (task 4.17), for `pnpm load parts`.
 * It puts a stopwatch round the room's own methods, from outside, so that nothing of
 * the game knows of it. What they ask of the database is in the server's cost and not here.
 */

/** The room's own parts, by the name of the method, with what a reader knows it as. */
const PARTS: Readonly<Record<string, string>> = {
  turnClock: 'the clock, the weather and the season',
  showShoals: 'shoals',
  showLight: 'the drifting light of the Fen',
  stirMoths: 'moths',
  showSleeper: 'the giant of Emberjaw',
  clearDocks: 'boats left at docks',
  endPast: 'the bell of the Fen',
  shutCracks: 'the crust of Slagwater Cut',
  breatheOut: 'the breath in the Bellows',
  passAtSea: 'crates and bottles',
  seeToTraps: 'traps',
  towOn: 'the Dawdler and Raftmarket, whom they tow',
  dealWeek: 'the Tide Table',
  questsAt: 'quests, by where a player stands',
  carryAll: 'the Dawdler and Raftmarket, moving on',
  tellCarriers: 'the Dawdler and Raftmarket, telling the pages',
  moveShadows: 'the shadows of Skyglass Flats',
  movePassers: 'the fish one can see',
  lookUpWords: 'the switches',
  showStatues: 'the statues',
};

interface Watch {
  calls: number;
  ms: number;
  most: number;
}
const watches = new Map<string, Watch>();
const rooms = new Set<object>();
/** A part that another part calls is counted in the inner one alone. */
let inner = 0;

type Method = (this: object, ...args: unknown[]) => unknown;

function time(on: object, method: string, name: string): void {
  const methods = on as Record<string, Method>;
  const plain = methods[method];
  if (!plain) throw new Error(`The room has no ${method}`);
  const watch: Watch = { calls: 0, ms: 0, most: 0 };
  watches.set(name, watch);
  methods[method] = function timed(...args) {
    if (this instanceof IslandRoom) rooms.add(this);
    const outer = inner;
    inner = 0;
    const from = performance.now();
    try {
      return plain.apply(this, args);
    } finally {
      const whole = performance.now() - from;
      watch.calls++;
      watch.ms += whole - inner;
      watch.most = Math.max(watch.most, whole - inner);
      inner = outer + whole;
    }
  };
}

export function timeParts(): void {
  const room = IslandRoom.prototype;
  for (const [method, name] of Object.entries(PARTS)) time(room, method, name);
  time(Boss.prototype, 'tick', 'the boss and what stirs it');
  time(People.prototype, 'tick', 'friends and emotes');
  time(Guilds.prototype, 'tick', 'guilds');
  time(Words.prototype, 'look', "the owner's words");
}

interface Placed {
  seats: Map<string, { placed: { x: number; z: number } }>;
}

/** Stands a few players at each of the places where something goes on only while somebody is near. */
export function scatter(): void {
  const spots = ['skyglass-flats', 'mothwick-wood', 'slagwater-cut', 'emberjaw-caldera']
    .map((id) => SEA.places.find((place) => place.id === id))
    .filter((place): place is SeaPlace => place !== undefined);
  for (const room of rooms) {
    [...(room as unknown as Placed).seats.values()].forEach((seat, i) => {
      const spot = spots[Math.floor(i / 4)];
      if (spot) seat.placed = { ...seat.placed, x: spot.x + (i % 4), z: spot.z + 2 };
    });
  }
}

/** Since the last time it was asked: milliseconds a second and calls a second of each part. */
export function readParts(
  seconds: number,
): { part: string; ms: number; calls: number; most: number }[] {
  const all = [...watches].map(([part, { calls, ms, most }]) => ({
    part,
    ms: ms / seconds,
    calls: calls / seconds,
    most,
  }));
  for (const watch of watches.values()) Object.assign(watch, { calls: 0, ms: 0, most: 0 });
  return all;
}
