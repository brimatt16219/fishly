import type { Say, When } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import { mayHaveGift } from './gifts.ts';
import {
  inWords,
  isSuchFish,
  isTime,
  type Known,
  type Noticed,
  particular,
  whatToSay,
} from './says.ts';

const plain: Noticed = {
  time: 'day',
  weather: 'clear',
  season: 'spring',
  bag: [],
  owns: [],
  caught: [],
  done: new Map(),
  doing: [],
  been: [],
  numbers: { landed: 0, lost: 0, kinds: 0, places: 0, quests: 0, level: 1, rods: 1, coins: 60 },
  huntsHere: [],
  huntsOver: [],
  letterWaits: false,
  friend: false,
};
const met: Known = { days: 1 };
const holds = (when: When, now: Partial<Noticed> = {}, known: Known = met): boolean =>
  isTime(when, { ...plain, ...now }, known, CONTENT);

describe('when a line is said', () => {
  it('asks for all that it names', () => {
    const when: When = { time: ['night'], weather: ['rain'] };
    expect(holds(when)).toBe(false);
    expect(holds(when, { time: 'night' })).toBe(false);
    expect(holds(when, { time: 'night', weather: 'rain' })).toBe(true);
  });

  it('goes by what the player holds, carries and owns', () => {
    const sprat = { fishId: 'dock-sprat' };
    const mossy = { fishId: 'dock-sprat', coat: 'mossback' };
    expect(holds({ holding: { special: 'any' } }, { holding: sprat })).toBe(false);
    expect(holds({ holding: { special: 'any' } }, { holding: mossy })).toBe(true);
    // One in the bag is not one held up.
    expect(holds({ holding: { special: 'any' } }, { bag: [mossy] })).toBe(false);
    expect(holds({ carrying: { coat: 'mossback' } }, { bag: [sprat, mossy] })).toBe(true);
    expect(holds({ rod: 'quayside-rod' }, { rod: 'quayside-rod' })).toBe(true);
    expect(holds({ owns: 'bathtub' }, { owns: ['rowboat'] })).toBe(false);
  });

  it('goes by quests, and how long ago the last of them was', () => {
    const done = new Map([
      ['a', 9],
      ['b', 1.5],
    ]);
    expect(holds({ done: 'a' }, { done })).toBe(true);
    expect(holds({ done: ['a', 'c'] }, { done })).toBe(false);
    expect(holds({ done: ['a', 'b'], days: 2 }, { done })).toBe(false);
    expect(holds({ done: 'a', days: 2 }, { done })).toBe(true);
    expect(holds({ doing: 'c' }, { doing: ['c'] })).toBe(true);
  });

  it('goes by numbers and by a share of a page', () => {
    const page = CONTENT.fish.filter(({ area }) => area === 'lanternquay').map(({ id }) => id);
    expect(holds({ page: { area: 'lanternquay', share: 1 } }, { caught: page.slice(1) })).toBe(
      false,
    );
    expect(holds({ page: { area: 'lanternquay', share: 1 } }, { caught: page })).toBe(true);
    const numbers = { ...plain.numbers, lost: 12 };
    expect(holds({ number: { of: 'lost', least: 10 } }, { numbers })).toBe(true);
    expect(holds({ number: { of: 'lost', least: 10, most: 11 } }, { numbers })).toBe(false);
  });

  it('knows a stranger, and somebody who has been away for long', () => {
    expect(holds({ met: 'first' }, {}, {})).toBe(true);
    expect(holds({ met: 'first' }, {}, { days: 0 })).toBe(false);
    expect(holds({ met: 'long' }, {}, { days: 6 })).toBe(false);
    expect(holds({ met: 'long' }, {}, { days: 7 })).toBe(true);
    expect(holds({ met: 'long' }, {}, {})).toBe(false);
  });

  it('means a fish of that rarity or a rarer one', () => {
    const rare = { rarity: 'rare', area: 'lanternquay' } as const;
    const of = (rarity: string, area = 'lanternquay') => ({
      fishId: CONTENT.fish.find((one) => one.rarity === rarity && one.area === area)?.id ?? '',
    });
    expect(isSuchFish(rare, of('common'), CONTENT)).toBe(false);
    expect(isSuchFish(rare, of('rare'), CONTENT)).toBe(true);
    expect(isSuchFish(rare, of('mythic'), CONTENT)).toBe(true);
    expect(isSuchFish(rare, of('rare', 'coral-steps'), CONTENT)).toBe(false);
  });
});

describe('which line is said', () => {
  const day: Say = { when: { time: ['day'] }, line: 'day' };
  const quest: Say = { when: { done: 'a' }, line: 'quest', greet: 'Hello' };
  const held: Say = { when: { holding: { special: 'shiny' } }, line: 'held' };
  const says = [day, quest, held];
  const now = { ...plain, done: new Map([['a', 0]]) };
  const pick = (said: Say[] = [], at: Noticed = now) =>
    whatToSay(says, 'line', at, met, CONTENT, said)?.line;

  it('is the most particular of those that hold', () => {
    expect(pick()).toBe('quest');
    expect(pick([], { ...now, holding: { fishId: 'dock-sprat', shiny: true } })).toBe('held');
    expect(particular({ weather: ['aurora'] })).toBeGreaterThan(particular({ weather: ['rain'] }));
    expect(particular({ done: 'a', days: 2 })).toBeGreaterThan(particular({ done: 'a' }));
  });

  it('is one that was not said yet, and never the same twice running', () => {
    expect(pick([quest])).toBe('day');
    // All of them have been said: from the top again.
    expect(pick([quest, day])).toBe('quest');
    // The only one there is, said a moment ago.
    expect(whatToSay([day], 'line', now, met, CONTENT, [day])).toBeUndefined();
    expect(whatToSay(says, 'greet', now, met, CONTENT)?.greet).toBe('Hello');
  });

  it("has the player's own number in it", () => {
    const numbers = { ...plain.numbers, lost: 1234 };
    expect(inWords('{n} got away', { number: { of: 'lost', least: 1 } }, { numbers })).toBe(
      '1,234 got away',
    );
  });

  it('has the name they go by, whatever is in it', () => {
    const when = { name: { least: 1 } } as const;
    const { numbers } = plain;
    expect(inWords('{name}. {name}!', when, { numbers, name: '$& {n}' })).toBe('$& {n}. $& {n}!');
  });
});

describe('a name, a title, a purse and a boat', () => {
  const holds = (when: When, now: Partial<Noticed>) =>
    isTime(when, { ...plain, ...now }, met, CONTENT);

  it('are noticed when they are there', () => {
    expect(holds({ name: { least: 1 } }, {})).toBe(false);
    expect(holds({ name: { least: 1 } }, { name: '' })).toBe(false);
    expect(holds({ name: { least: 1, most: 3 } }, { name: 'Ann' })).toBe(true);
    expect(holds({ name: { least: 1, most: 3 } }, { name: 'Anna' })).toBe(false);
    expect(holds({ title: 'any' }, {})).toBe(false);
    expect(holds({ title: 'any' }, { title: 'level-3' })).toBe(true);
    expect(holds({ title: 'level-6' }, { title: 'level-3' })).toBe(false);
    expect(holds({ boat: 'rowboat' }, { owns: ['rowboat'] })).toBe(false);
    expect(holds({ boat: 'rowboat' }, { boat: 'rowboat' })).toBe(true);
    const purse = (coins: number) => ({ numbers: { ...plain.numbers, coins } });
    expect(holds({ number: { of: 'coins', least: 0, most: 40 } }, purse(41))).toBe(false);
    expect(holds({ number: { of: 'coins', least: 200_000 } }, purse(200_000))).toBe(true);
  });

  it('come after what is held up, and one title by its name before any title', () => {
    const held = particular({ holding: { rarity: 'common' } });
    expect(held).toBeGreaterThan(particular({ title: 'old-stick' }));
    expect(particular({ title: 'old-stick' })).toBeGreaterThan(particular({ title: 'any' }));
  });
});

describe('what is given once', () => {
  const gift = { id: 'a', person: 'pip', ask: 'Please?', lines: ['Here.'], gives: { coins: 1 } };
  const nobody = { level: 1, visited: [], records: [] };
  const done = (quest: string, isDone: boolean) => [
    { quest, step: 1, count: 0, found: [], done: isDone },
  ];

  it('is for whoever has what it needs, and for nobody who has had it', () => {
    expect(mayHaveGift({ ...gift, needs: { level: 3 } }, nobody, [])).toBe(false);
    expect(mayHaveGift({ ...gift, needs: { level: 3 } }, { ...nobody, level: 3 }, [])).toBe(true);
    expect(mayHaveGift({ ...gift, needs: { level: 3 } }, { ...nobody, level: 3 }, ['a'])).toBe(
      false,
    );
    const far = { ...gift, needs: { visited: 'swelter' } };
    expect(mayHaveGift(far, nobody, [])).toBe(false);
    expect(mayHaveGift(far, { ...nobody, visited: ['swelter'] }, ['b'])).toBe(true);
    const after = { ...gift, needs: { quest: 'q' } };
    expect(mayHaveGift(after, { ...nobody, records: done('q', false) }, [])).toBe(false);
    expect(mayHaveGift(after, { ...nobody, records: done('q', true) }, [])).toBe(true);
  });
});
