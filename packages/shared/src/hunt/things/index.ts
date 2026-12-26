import type { HuntRun } from '../run.ts';
import { Candle } from './candle.ts';
import { Climbs } from './climbs.ts';
import { Crust } from './crust.ts';
import { Depths } from './depths.ts';
import { Flight } from './flight.ts';
import { Guest } from './guest.ts';
import { Gulps } from './gulps.ts';
import { Lamps } from './lamps.ts';
import { Lanterns } from './lanterns.ts';
import { Leads } from './leads.ts';
import { Lure } from './lure.ts';
import { Meetings } from './meetings.ts';
import { Nibble } from './nibble.ts';
import { Quarrel } from './quarrel.ts';
import { Robes } from './robes.ts';
import { Ropes } from './ropes.ts';
import { Sides } from './sides.ts';
import { Strikes } from './strikes.ts';
import type { Thing } from './thing.ts';
import { Windows } from './windows.ts';
import { Yawn } from './yawn.ts';

/** The rule of a visit's one thing. A new kind of thing gets a line here. */
export function makeThing(run: HuntRun, players: number): Thing {
  const { thing } = run.hunt;
  switch (thing.kind) {
    case 'lanterns':
      return new Lanterns(run, thing, players);
    case 'yawn':
      return new Yawn(run, thing);
    case 'meetings':
      return new Meetings(run, thing);
    case 'windows':
      return new Windows(run, thing);
    case 'crust':
      return new Crust(run, thing);
    case 'candle':
      return new Candle(run, thing);
    case 'gulps':
      return new Gulps(run, thing);
    case 'ropes':
      return new Ropes(run, thing);
    case 'strikes':
      return new Strikes(run, thing);
    case 'lamps':
      return new Lamps(run, thing);
    case 'climbs':
      return new Climbs(run, thing);
    case 'guest':
      return new Guest(run, thing);
    case 'robes':
      return new Robes(run, thing, players);
    case 'depths':
      return new Depths(run, thing);
    case 'flight':
      return new Flight(run, thing, players);
    case 'quarrel':
      return new Quarrel(run, thing);
    case 'sides':
      return new Sides(run, thing);
    case 'leads':
      return new Leads(run, thing);
    case 'nibbles':
      return new Nibble(run, thing);
    case 'lure':
      return new Lure(run, thing);
  }
}
