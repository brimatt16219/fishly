import { type Note, UNDERTOW } from '@fishly/content';
import { WALL_TUNE } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import {
  chainAfter,
  isLevel,
  isUndertowFleeting,
  type Rehearsed,
  shipAt,
  shipHauled,
  strikePipe,
  swung,
  undertowWait,
  undertowWater,
} from './undertow.ts';

const { plug, tune, fleet, area } = UNDERTOW;
const ROLLS = [0, 0.5, 0.99];

/** Strikes one pipe after another, and says what was heard. */
function play(notes: readonly Note[]) {
  let now: Rehearsed | undefined;
  return notes.map((note) => {
    const one = strikePipe(now, note, WALL_TUNE, ROLLS);
    now = one.now;
    return one;
  });
}

describe('the chain of the Plughole', () => {
  it('comes up by a link for a fish out of the wall, and never past its last', () => {
    expect(chainAfter(plug, { up: 0, isOut: false }, 'falls-low')).toBe(1);
    expect(chainAfter(plug, { up: plug.links, isOut: false }, 'falls-top')).toBe(plug.links);
  });

  it('stays for a fish from anywhere else, and while the plug is out', () => {
    expect(chainAfter(plug, { up: 2, isOut: false }, plug.bedWater)).toBe(2);
    expect(chainAfter(plug, { up: 0, isOut: true }, 'falls-low')).toBe(0);
  });
});

describe('the tune of the Rehearsal', () => {
  it('asks for four notes, of which the first is the one that was struck', () => {
    const [first] = play(['middle']);
    expect(first?.heard).toBe('asks');
    expect(first?.now?.asks).toEqual(['middle', 'low', 'middle', 'high']);
  });

  it('makes the voice loud that it began with, once it is played back', () => {
    const last = play(['middle', 'middle', 'low', 'middle', 'high']).at(-1);
    expect(last).toMatchObject({ heard: 'voice', voice: 'middle' });
    expect(last?.now).toBeUndefined();
  });

  it('begins again at a wrong note, with the same tune', () => {
    const [, , wrong] = play(['middle', 'middle', 'high']);
    expect(wrong?.heard).toBe('wrong');
    expect(wrong?.now).toMatchObject({ played: 0, asks: ['middle', 'low', 'middle', 'high'] });
  });

  it('gives all three voices for the tune off the wall, whatever it has asked for', () => {
    expect(play(WALL_TUNE).at(-1)).toMatchObject({ heard: 'chord', voice: 'chord' });
    expect(play(['low', 'low', ...WALL_TUNE]).at(-1)?.voice).toBe('chord');
    // Whatever the pool may ask first, nobody plays it back by accident on the way there.
    for (const { heard } of play(WALL_TUNE).slice(0, -1)) expect(heard).not.toBe('voice');
  });
});

describe('the Upright Fleet', () => {
  const start = fleet.ships.map(({ deck }) => deck);

  it('is not level when it is found, and swings apart when it has been', () => {
    expect(isLevel(start)).toBe(false);
    for (const deck of [0, 1, 2]) {
      const after = swung(fleet, [deck, deck, deck]);
      expect(isLevel(after)).toBe(false);
      expect(after).not.toContain(3);
    }
  });

  it('brings one ship to its next window, and after the last to the first', () => {
    expect(shipHauled(fleet, [0, 1, 2], 2)).toEqual([0, 1, 0]);
  });

  it('knows whose water a spot is in', () => {
    fleet.ships.forEach(({ capstan }, i) => {
      expect(shipAt(fleet, { x: capstan.x, z: capstan.z - 5 })).toBe(i);
      expect(shipAt(fleet, capstan)).toBeUndefined();
    });
  });
});

describe('what a water of theirs is', () => {
  const still = { decks: [0, 1, 2], isDressed: false };
  const inFrontOf = (ship: number) => {
    const { capstan } = fleet.ships[ship] ?? { capstan: { x: 0, z: 0 } };
    return { x: capstan.x, z: capstan.z - 5 };
  };
  const cast = (habitat: string, spot = { x: 0, z: 0 }, now: object = {}) =>
    undertowWater(UNDERTOW, { area, habitat }, spot, { ...still, ...now }).habitat;

  it('is the deck that is at the water, or the flags', () => {
    expect([0, 1, 2].map((ship) => cast('galley-window', inFrontOf(ship)))).toEqual([
      'galley-window',
      'cabin-window',
      'hold-window',
    ]);
    expect(cast('galley-window', inFrontOf(1), { isDressed: true })).toBe(fleet.dressed);
    expect(cast(fleet.water, inFrontOf(1), { isDressed: true })).toBe(fleet.water);
  });

  it('is the voice that is loud for whoever casts', () => {
    expect(cast(tune.water)).toBe(tune.water);
    expect(cast(tune.water, undefined, { voice: 'high' })).toBe('rehearsal-high');
    expect(cast(tune.water, undefined, { voice: 'chord' })).toBe(tune.chord);
  });

  it('leaves the water of others alone', () => {
    const other = { area: 'sunken-choir' as const, habitat: 'galley-window' };
    expect(undertowWater(UNDERTOW, other, inFrontOf(1), { ...still, isDressed: true })).toBe(other);
  });

  it('is waited at for less where somebody has done something for it', () => {
    expect(undertowWait(UNDERTOW, 'falls-low', false)).toBeUndefined();
    expect(undertowWait(UNDERTOW, 'falls-low', true)).toBe(plug.wait.falls);
    expect(undertowWait(UNDERTOW, plug.bedWater, true)).toBe(plug.wait.bed);
    expect(undertowWait(UNDERTOW, 'rehearsal-low', false)).toBe(tune.wait);
    expect(isUndertowFleeting(UNDERTOW, 'rehearsal-low')).toBe(true);
    expect(isUndertowFleeting(UNDERTOW, 'falls-low')).toBe(false);
  });
});
