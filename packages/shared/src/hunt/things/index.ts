import type { HuntRun } from '../run.ts';
import { Lanterns } from './lanterns.ts';
import { Meetings } from './meetings.ts';
import type { Thing } from './thing.ts';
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
  }
}
