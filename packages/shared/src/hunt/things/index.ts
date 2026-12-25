import type { HuntRun } from '../run.ts';
import { Candle } from './candle.ts';
import { Crust } from './crust.ts';
import { Gulps } from './gulps.ts';
import { Lanterns } from './lanterns.ts';
import { Meetings } from './meetings.ts';
import { Ropes } from './ropes.ts';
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
  }
}
