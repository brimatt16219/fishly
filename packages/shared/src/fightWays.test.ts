import {
  BEHAVIOURS,
  type Behaviour,
  OWN_MOVES,
  type OwnMoveId,
  PLAIN_BEHAVIOURS,
} from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import { startFight } from './fight.ts';
import { SIGNS, signed, signOf, unsigned } from './fightSigns.ts';
import { startReel, stepReel } from './reel.ts';
import { playReel, playWithoutSteering } from './reelBot.ts';

const STATS = { lure: 0, luck: 0, control: 15, calm: 15, strength: 5 };
const LATER = BEHAVIOURS.filter((one) => !(PLAIN_BEHAVIOURS as readonly string[]).includes(one));
const FIGHTS = 12;

const fightOf = (behaviours: Behaviour[], own: OwnMoveId | undefined, seed: number) => {
  const fight = { behaviours, tempo: 0.55, stamina: 0.9, ...(own && { own }) };
  const secrets = { ...CONTENT.secrets, x: { ...CONTENT.secrets['dock-sprat'], fight } };
  return startFight({ ...CONTENT, secrets } as typeof CONTENT, 'x', STATS, seed);
};

/** Every step of a fight as somebody plays it who follows the marker. */
function steps(behaviours: Behaviour[], own: OwnMoveId | undefined, seed: number): number[] {
  const { setup, path } = fightOf(behaviours, own, seed);
  const out: number[] = [];
  const state = startReel(setup);
  while (out.length < 1_800 && state.outcome === 'fighting') {
    const step = path.next();
    out.push(step);
    stepReel(state, setup, step, state.bar < unsigned(step) % 2);
  }
  return out;
}

const landed = (count: (seed: number) => { outcome: string }): number =>
  Array.from({ length: FIGHTS }, (_, seed) => count(seed)).filter(
    ({ outcome }) => outcome === 'landed',
  ).length;

describe('the signs of a step', () => {
  it('come back as they were written, with the place as it was', () => {
    for (const id of SIGNS) {
      for (const share of [0, 0.25, 0.5, 1]) {
        const step = signed(id, share) + 0.625;
        expect(unsigned(step)).toBe(0.625);
        expect(signOf(step)).toMatchObject({ id, share });
      }
    }
  });
});

describe('the later ways to fight', () => {
  it.each(LATER)('%s shows itself, and is landed by a hand that is slow to answer', (way) => {
    const seen = new Set(
      [1, 2, 3].flatMap((seed) => steps([way], undefined, seed).map((one) => signOf(one).id)),
    );
    seen.delete('none');
    expect(seen.size).toBeGreaterThan(0);
    // Four tenths of a second to see and to move.
    const won = landed((seed) => {
      const { setup, path } = fightOf([way], undefined, seed);
      return playReel(setup, path, 24);
    });
    expect(won).toBeGreaterThanOrEqual(FIGHTS - 1);
  });

  it.each(LATER)('%s is not landed by somebody who does nothing', (way) => {
    const won = landed((seed) => {
      const { setup, path } = fightOf([way], undefined, seed);
      return playWithoutSteering(setup, path, false);
    });
    expect(won).toBeLessThanOrEqual(1);
  });

  it.each(LATER)('%s goes the same way twice for one seed', (way) => {
    expect(steps([way], undefined, 5)).toEqual(steps([way], undefined, 5));
  });
});

describe('the moves of the Mythics', () => {
  it.each(OWN_MOVES)('%s is announced for its whole warning before it begins', (move) => {
    const all = steps(['drifter'], move, 3).map(signOf);
    const first = all.findIndex(({ id }) => id === move);
    const under = all.findIndex(({ id, share }) => id === move && share > 0);
    expect(first).toBeGreaterThan(0);
    const { warns } = CONTENT.fight.own[move];
    expect(under - first).toBeGreaterThanOrEqual(Math.floor(warns * 60) - 1);
  });

  it('are given to the Mythics alone, one to each', () => {
    const own = CONTENT.fish.flatMap(({ id, rarity }) => {
      const move = CONTENT.secrets[id]?.fight.own;
      return move ? [{ rarity, move }] : [];
    });
    expect(own.every(({ rarity }) => rarity === 'mythic')).toBe(true);
    expect(new Set(own.map(({ move }) => move)).size).toBe(own.length);
    expect(own).toHaveLength(CONTENT.fish.filter(({ rarity }) => rarity === 'mythic').length);
  });
});

it('leaves the fish of the first area as they were', () => {
  const changed = CONTENT.fish.filter(
    ({ id, area }) =>
      area === 'lanternquay' &&
      CONTENT.secrets[id]?.fight.behaviours.some((one) => LATER.includes(one)),
  );
  expect(changed.map(({ id }) => id)).toEqual([]);
});
