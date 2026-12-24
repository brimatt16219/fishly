import { CONTENT } from '@fishly/content/secret';
import { createRandom, markOf, type Random, replayReel, startFight } from '@fishly/shared';
import { describe, expect, it } from 'vitest';
import { playReel } from '../../../../packages/shared/src/reelBot.ts';
import {
  type FightTrace,
  isFlagged,
  nothingYet,
  type Sign,
  type Standing,
  sawBite,
  sawCast,
  sawFight,
  sawStrike,
  signsOf,
  standingAfter,
  WATCH,
} from './signs.ts';

const HOUR = 60 * 60_000;
const DAY = 24 * HOUR;

/** A bell curve out of two even draws. */
const bell = (random: Random, middle: number, spread: number): number =>
  middle + spread * Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random());

/** Somebody made up: how they strike, rest, charge and reel. Times in milliseconds, `delay` in steps. */
interface StandIn {
  strike: (random: Random) => number;
  pause: (random: Random) => number;
  power: (random: Random) => number;
  delay: (random: Random) => number;
}

const person = (reaction: number, spread: number, delay: number): StandIn => ({
  // The way there and back is on top of the reaction.
  strike: (random) => Math.max(90, bell(random, reaction + 40, spread)),
  pause: (random) => 1800 + 4000 * random(),
  power: (random) => Math.min(1, 0.4 + 0.7 * random()),
  delay: (random) => Math.max(6, Math.round(bell(random, delay, 3))),
});

const SCRIPT: StandIn = {
  strike: (random) => 22 + 5 * random(),
  pause: () => 1000,
  power: () => 0.8,
  delay: () => 0,
};
const NOISY: StandIn = {
  strike: (random) => 70 + 25 * random(),
  pause: (random) => 1000 + 6 * random(),
  power: (random) => 0.6 + 0.3 * random(),
  delay: () => 3,
};
const COPYCAT: StandIn = { ...person(250, 45, 15), delay: () => 0 };
const QUICK = person(190, 40, 10);
const USUAL = person(250, 45, 15);
const SLOW = person(420, 90, 24);
const FULL: StandIn = { ...USUAL, power: () => 1 };

/** The signs of sixty catches by somebody. */
function signsFor(who: StandIn, seed: number): Sign[] {
  const random = createRandom(seed);
  const fish = CONTENT.fish.filter(({ rarity }) => rarity === 'uncommon' || rarity === 'rare');
  const rod = CONTENT.rods[1];
  if (!rod) throw new Error('No second rod');
  let now = 0;
  let numbers = nothingYet(now);
  for (let i = 0; i < 60; i++) {
    now += 20_000;
    numbers = sawCast(numbers, now, who.power(random), who.pause(random));
    numbers = sawStrike(numbers, now, who.strike(random));
    // Two dozen fights are enough to see a delay, and quicker to play.
    if (i >= 24) continue;
    const species = fish[Math.floor(random() * fish.length)];
    if (!species) throw new Error('No fish');
    const fight = Math.floor(random() * 2 ** 31);
    const { setup, path } = startFight(CONTENT, species.id, rod.stats, fight);
    const { toggles } = playReel(setup, path, who.delay(random));
    const trace = {
      setup,
      fish: [] as number[],
      bar: [] as number[],
      speed: [] as number[],
      held: [] as boolean[],
    } satisfies FightTrace;
    const fresh = startFight(CONTENT, species.id, rod.stats, fight).path;
    replayReel(setup, fresh, toggles, setup.mostSteps, (state, at, held) => {
      trace.fish.push(markOf(at));
      trace.bar.push(state.bar);
      trace.speed.push(state.barSpeed);
      trace.held.push(held);
    });
    numbers = sawFight(numbers, now, trace);
  }
  return signsOf(numbers, now);
}

const GROUPS = 40;
const flaggedOf = (who: StandIn): number =>
  Array.from({ length: GROUPS }, (_, i) => isFlagged(signsFor(who, 1000 + i))).filter(Boolean)
    .length;

describe('the signs of a script', () => {
  it('flags scripts and never people, forty of each', () => {
    expect({
      script: flaggedOf(SCRIPT),
      noisy: flaggedOf(NOISY),
      quick: flaggedOf(QUICK),
      usual: flaggedOf(USUAL),
      slow: flaggedOf(SLOW),
      full: flaggedOf(FULL),
    }).toEqual({ script: GROUPS, noisy: GROUPS, quick: 0, usual: 0, slow: 0, full: 0 });
  }, 60_000);

  it('sees one strong sign in a script that copies a person, which is not enough', () => {
    const signs = signsFor(COPYCAT, 7);
    expect(signs).toEqual(['soon']);
    expect(isFlagged(signs)).toBe(false);
  });

  it('is not given by playing long, nor by two weak signs', () => {
    expect(isFlagged(['long'])).toBe(false);
    expect(isFlagged(['fast', 'long'])).toBe(false);
    expect(isFlagged(['power', 'pause', 'long'])).toBe(false);
    expect(isFlagged(['fast', 'power'])).toBe(true);
  });

  it('notices who takes the bites with a mark and leaves the plain ones, and thinks little of it', () => {
    const random = createRandom(5);
    /** Bites of an evening: one in eight has a mark. */
    const bites = (plain: number, rare: number) => {
      let numbers = nothingYet(0);
      for (let i = 0; i < 300; i++) {
        const isRare = random() < 0.125;
        numbers = sawBite(numbers, isRare, random() < (isRare ? rare : plain));
      }
      expect(numbers.bites).toHaveLength(WATCH.bites);
      return signsOf(numbers, 0);
    };
    expect(bites(0.05, 1)).toEqual(['choosy']);
    // Somebody slow, somebody quick, and somebody who lets a few go.
    expect(bites(0.7, 0.75)).toEqual([]);
    expect(bites(0.98, 1)).toEqual([]);
    expect(bites(0.6, 1)).toEqual([]);
    // Anybody may do it. It counts only beside a sign that no person gives.
    expect(isFlagged(['choosy', 'power', 'long'])).toBe(false);
    expect(isFlagged(['choosy', 'fast'])).toBe(true);
    // Numbers saved before there was a mark have none of it, and that is no sign.
    const { bites: _, ...old } = nothingYet(0);
    expect(signsOf(old, 0)).toEqual([]);
  });

  it('counts long hours from the last quiet five minutes', () => {
    let numbers = nothingYet(0);
    for (let now = 0; now <= 9 * HOUR; now += 60_000) numbers = sawCast(numbers, now, 1);
    expect(signsOf(numbers, 9 * HOUR)).toContain('long');
    numbers = sawCast(numbers, 9 * HOUR + WATCH.quietMs + 60_000, 1);
    expect(signsOf(numbers, 9 * HOUR + WATCH.quietMs + 60_000)).toEqual([]);
  });
});

describe('where a player stands', () => {
  const none: Standing = { state: 'none', since: 0 };

  it('needs a second flag on another day before it limits', () => {
    const watched = standingAfter(none, true, 1000);
    expect(watched).toEqual({ state: 'watched', since: 1000 });
    // The same evening: nothing more.
    expect(standingAfter(watched, true, 1000 + 5 * HOUR)).toBe(watched);
    const limited = standingAfter(watched, true, 1000 + 20 * HOUR);
    expect(limited).toEqual({
      state: 'limited',
      since: 1000 + 20 * HOUR,
      until: 1000 + 20 * HOUR + 14 * DAY,
    });
    // It ends by itself.
    expect(standingAfter(limited, false, 1000 + 21 * HOUR)).toBe(limited);
    expect(standingAfter(limited, false, 1000 + 20 * HOUR + 14 * DAY).state).toBe('none');
  });

  it('forgets a flag that nothing followed in two weeks', () => {
    const watched = standingAfter(none, true, 0);
    expect(standingAfter(watched, false, 13 * DAY)).toBe(watched);
    expect(standingAfter(watched, false, 15 * DAY).state).toBe('none');
    expect(standingAfter(watched, true, 15 * DAY)).toEqual({ state: 'watched', since: 15 * DAY });
  });

  it('is silent after a person’s word until it runs out', () => {
    const cleared: Standing = { state: 'cleared', since: 0, until: 90 * DAY };
    expect(standingAfter(cleared, true, 89 * DAY)).toBe(cleared);
    expect(standingAfter(cleared, true, 91 * DAY).state).toBe('watched');
  });
});

describe('looking on at a fight', () => {
  it('changes nothing about it', () => {
    const rod = CONTENT.rods[0];
    if (!rod) throw new Error('No rods');
    for (let seed = 1; seed <= 20; seed++) {
      const fight = () => startFight(CONTENT, 'kelp-wrasse', rod.stats, seed);
      const { setup, path } = fight();
      const { toggles } = playReel(setup, path, 12);
      let steps = 0;
      const seen = replayReel(setup, fight().path, toggles, setup.mostSteps, () => {
        steps++;
      });
      expect(seen).toEqual(replayReel(setup, fight().path, toggles));
      expect(steps).toBe(seen.steps);
    }
  });
});
