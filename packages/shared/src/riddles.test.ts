import { CARD_COLOURS } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import type { BookRecord } from './book.ts';
import { createRandom, type Random } from './random.ts';
import {
  type Card,
  type CardFish,
  type CardsKept,
  callsIt,
  cardFish,
  cardLines,
  drawCard,
  lineAgainst,
  linesOn,
  readCards,
  writeCards,
} from './riddles.ts';

const { cards: rules } = CONTENT;

/** A book of so many fish drawn from the whole sea, or from the pages of one area. */
function someBook(random: Random, count: number, area?: string): CardFish[] {
  const from = CONTENT.fish.filter((one) => area === undefined || one.area === area);
  const picked = new Set<(typeof from)[number]>();
  while (picked.size < Math.min(count, from.length)) {
    const one = from[Math.floor(random() * from.length)];
    if (one) picked.add(one);
  }
  const book = [...picked].map(
    ({ id, weight }) =>
      ({
        fishId: id,
        catches: 1 + Math.floor(random() * 5),
        heaviestGrams: 1000 * (weight.min + random() * (weight.max - weight.min)),
        giant: random() < 0.1,
        coats: random() < 0.15 ? ['frozen'] : [],
      }) as unknown as BookRecord,
  );
  return cardFish(CONTENT, book);
}
const answerOf = (card: Card, fish: readonly CardFish[]): CardFish => {
  const found = fish.find(({ species }) => species.id === card.fish);
  if (!found) throw new Error(`${card.fish} is not in the book`);
  return found;
};

describe('a card that lost its heading', () => {
  it('fits one fish of the book and no other, in books of every size', () => {
    const random = createRandom(5105);
    const sizes = [12, 13, 15, 20, 30, 50, 100, 200, 400, CONTENT.fish.length];
    let drawn = 0;
    let lines = 0;
    let named = 0;
    for (const size of sizes) {
      for (let round = 0; round < (size > 100 ? 6 : 40); round++) {
        const fish = someBook(random, size);
        const seed = Math.floor(random() * 2 ** 31);
        for (let draw = 0; draw < 3; draw++) {
          const card = drawCard(rules, fish, { seed, draw, not: [] });
          expect(card, `a book of ${size}`).toBeDefined();
          if (!card) continue;
          const answer = answerOf(card, fish);
          // Every line is surely true of it.
          expect(linesOn(rules, card, answer, answer)).toEqual(card.facts.map(() => 'yes'));
          // Whoever holds each line against each fish of the book is left with this one alone.
          const left = fish.filter((other) => !linesOn(rules, card, answer, other).includes('no'));
          expect(left.map(({ species }) => species.id)).toEqual([card.fish]);
          expect(
            fish.filter((other) => lineAgainst(rules, card, answer, other) === undefined),
          ).toEqual([answer]);
          expect(card.facts.length).toBeLessThanOrEqual(rules.lines.most);
          expect(card.facts.length).toBeGreaterThanOrEqual(2);
          expect(new Set(card.facts).size).toBe(card.facts.length);
          drawn++;
          lines += card.facts.length;
          if (card.facts.includes('letter') || card.facts.includes('words')) named++;
        }
      }
    }
    expect(drawn).toBeGreaterThan(800);
    expect(lines / drawn).toBeLessThan(5);
    // The name is the last resort.
    expect(named / drawn).toBeLessThan(0.35);
  });

  it('can be drawn twelve times from one area alone, as a new player has it', () => {
    const random = createRandom(12);
    for (let round = 0; round < 60; round++) {
      const fish = someBook(random, 12 + Math.floor(random() * 8), 'lanternquay');
      const not: string[] = [];
      for (let draw = 0; draw < rules.cards; draw++) {
        const card = drawCard(rules, fish, { seed: round, draw, not });
        expect(card, `card ${draw + 1} of a book of ${fish.length}`).toBeDefined();
        if (card) not.push(card.fish);
      }
      expect(new Set(not).size).toBe(rules.cards);
    }
  });

  it('is not drawn out of a thin book, and is another for each player and each draw', () => {
    const fish = someBook(createRandom(3), 40);
    const draw = (seed: number, nth: number) =>
      drawCard(rules, fish, { seed, draw: nth, not: [] })?.fish;
    const thin = fish.slice(0, rules.cards - 1);
    expect(drawCard(rules, thin, { seed: 1, draw: 0, not: [] })).toBeUndefined();
    const ten = Array.from({ length: 10 }, (_, i) => i);
    expect(new Set(ten.map((nth) => draw(1, nth))).size).toBeGreaterThan(5);
    expect(new Set(ten.map((seed) => draw(seed, 0))).size).toBeGreaterThan(5);
    expect(draw(1, 0)).toBe(draw(1, 0));
  });

  it('never says its name, and tells of its likings by the riddle that the book shows', () => {
    const random = createRandom(77);
    for (let round = 0; round < 150; round++) {
      const fish = someBook(random, 60);
      const card = drawCard(rules, fish, { seed: round, draw: 0, not: [] });
      if (!card) throw new Error('No card');
      const answer = answerOf(card, fish);
      const lines = cardLines(CONTENT, card, answer);
      expect(lines).toHaveLength(card.facts.length);
      for (const [i, line] of lines.entries()) {
        expect(line).not.toMatch(/\{it\}|undefined/);
        expect(line).not.toContain(answer.species.name);
        expect(line.length, line).toBeLessThan(170);
        const fact = card.facts[i];
        if (fact !== 'time' && fact !== 'weather' && fact !== 'season') continue;
        const riddles: string[] = Object.values(CONTENT.riddles[fact]);
        expect(
          riddles.some((one) => line.includes(one)),
          line,
        ).toBe(true);
      }
    }
  });

  it('takes whatever else fits every line, once that has come into the book', () => {
    const random = createRandom(9);
    const fish = someBook(random, 20);
    const card = drawCard(rules, fish, { seed: 4, draw: 0, not: [] });
    if (!card) throw new Error('No card');
    const answer = answerOf(card, fish);
    for (const other of someBook(random, 300)) {
      if (other.species.id === card.fish) continue;
      const at = linesOn(rules, card, answer, other).indexOf('no');
      expect(lineAgainst(rules, card, answer, other)).toBe(at < 0 ? undefined : at);
    }
  });

  it('is kept whole through a break', () => {
    const kept: CardsKept = {
      read: ['dock-sprat', 'harbour-eel'],
      day: '2026-12-27',
      drawn: 2,
      all: 5,
      card: { fish: 'cod', facts: ['weight', 'area', 'letter'], weight: 0.5, wrong: 1 },
    };
    expect(readCards({ found: writeCards(kept) })).toEqual(kept);
    expect(readCards(undefined)).toEqual({ read: [], day: '', drawn: 0, all: 0 });
  });
});

describe('the colours of a card', () => {
  it('are sure of a plain colour, and argue about one between two', () => {
    expect(callsIt(0xd03020, 'red')).toBe('yes');
    expect(callsIt(0xd03020, 'blue')).toBe('no');
    expect(callsIt(0xe0a030, 'yellow')).toBe('doubtful');
    expect(callsIt(0xe0a030, 'orange')).toBe('doubtful');
    expect(callsIt(0x3060d0, 'blue')).toBe('yes');
    expect(callsIt(0xf4f4f0, 'pale')).toBe('yes');
    expect(callsIt(0x101014, 'dark')).toBe('yes');
  });

  it('are never surely two at once', () => {
    const twice: string[] = [];
    for (let color = 0; color < 0x1000000; color += 0x030507) {
      if (CARD_COLOURS.filter((name) => callsIt(color, name) === 'yes').length > 1) {
        twice.push(color.toString(16));
      }
    }
    expect(twice).toEqual([]);
  });
});
