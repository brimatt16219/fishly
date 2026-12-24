import { CAST_RULES, SEA, SEA_MAP } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import { bookEntry } from './book.ts';
import { castLanding } from './cast.ts';
import { type CatchConditions, catchTable, rollCatch } from './catch.ts';
import { nextLight } from './light.ts';
import { mistKnows } from './mist.ts';
import { type QuestRecord, questAfter } from './quests.ts';
import { WalkMap } from './walk.ts';

/** The fishing of Mistmere Fen: the fish of the past, the drifting light and the lantern's tale. */
const PAST = ['lingerling', 'staybehind', 'wedding-guest'];
const REEFHEART = CONTENT.rods.find(({ id }) => id === 'reefheart-rod')?.stats;
if (!REEFHEART) throw new Error('No Reefheart Rod');
const cast = (more: Partial<CatchConditions>): CatchConditions => ({
  area: 'mistmere-fen',
  habitat: 'drowned-lanes',
  time: 'day',
  weather: 'clear',
  season: 'spring',
  rod: REEFHEART,
  ...more,
});
const WATERS = ['drowned-lanes', 'candlereeds', 'sunken-green'];

describe('the three fish of the past', () => {
  it('never bite while the bell is silent, whatever the hour, weather or bait', () => {
    for (const habitat of WATERS) {
      for (const time of ['dawn', 'day', 'dusk', 'night'] as const) {
        for (const past of [undefined, false]) {
          const table = catchTable(
            CONTENT,
            cast({ habitat, time, bait: 'eel-strip', ...(past !== undefined && { past }) }),
          );
          expect(table.some(({ fish }) => PAST.includes(fish.id))).toBe(false);
          expect(table.reduce((sum, { chance }) => sum + chance, 0)).toBeCloseTo(1, 9);
        }
      }
    }
  });

  it('bite while it rings, one in each water, often enough for a few rings', () => {
    const chances = WATERS.map((habitat, at) => {
      const table = catchTable(CONTENT, cast({ habitat, past: true }));
      expect(table.filter(({ fish }) => PAST.includes(fish.id))).toHaveLength(1);
      return table.find(({ fish }) => fish.id === PAST[at])?.chance ?? 0;
    });
    const [lanes = 0, reeds = 0, green = 0] = chances;
    expect(lanes).toBeGreaterThan(0.3);
    expect(reeds).toBeGreaterThan(0.14);
    expect(green).toBeGreaterThan(0.05);
  });

  it('change nothing in any other area', () => {
    const lagoon = { area: 'coral-steps', habitat: 'lagoon' } as const;
    for (let seed = 0; seed < 50; seed++) {
      expect(rollCatch(CONTENT, cast({ ...lagoon, past: true }), seed)).toEqual(
        rollCatch(CONTENT, cast(lagoon), seed),
      );
    }
  });

  it('are shown in the book with their odds while it rings, and with its condition', () => {
    const record = {
      fishId: 'staybehind',
      catches: 750,
      heaviestGrams: 1000,
      giant: false,
      tiny: false,
      shiny: false,
      blessed: false,
      coats: [],
      sinceShiny: 1,
    };
    const { time, weather, season, rod } = cast({});
    const entry = bookEntry(CONTENT, record, { time, weather, season, rod });
    expect(entry.prefers?.only).toBe('bell');
    expect(entry.odds?.[0]?.chance).toBeGreaterThan(0.1);
    // The bell is told at once: whoever has caught one heard it ring.
    expect(
      bookEntry(CONTENT, { ...record, catches: 1 }, { time, weather, season, rod }).prefers,
    ).toEqual({ bait: ['glow-grub'], only: 'bell' });
    const plain = bookEntry(
      CONTENT,
      { ...record, fishId: 'potlid' },
      { time, weather, season, rod },
    );
    expect(plain.prefers).toBeDefined();
    expect(plain.prefers?.only).toBeUndefined();
  });
});

describe('the drifting light', () => {
  const walk = new WalkMap(SEA_MAP);
  const { spots, radius } = CONTENT.lights;

  it('always goes on to another water, and in the end to every place', () => {
    const seen = new Set<string>();
    let last: string | undefined;
    for (let seed = 0; seed < 400; seed++) {
      const next = nextLight(CONTENT, last, seed);
      const water = (id?: string) => spots.find((spot) => spot.id === id)?.habitat;
      expect(water(next)).not.toBe(water(last));
      seen.add(next);
      last = next;
    }
    expect(seen.size).toBe(9);
  });

  it('lies where somebody can stand and cast into it, on the water it is said to', () => {
    for (const { id, habitat, x, z, stand } of spots) {
      expect(walk.fits(stand.x, stand.z), id).toBe(true);
      expect(walk.waterAt(x, z), id).toEqual({ area: 'mistmere-fen', habitat });
      const facing = (stand.turn * Math.PI) / 180;
      const lands = [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6].filter((power) => {
        const at = castLanding(stand.x, stand.z, facing, power, CAST_RULES);
        return (
          Math.hypot(at.x - x, at.z - z) <= radius &&
          walk.waterAt(at.x, at.z)?.habitat === habitat &&
          walk.castReaches(stand.x, stand.z, at.x, at.z)
        );
      });
      // Not only one lucky strength of throw.
      expect(lands.length, id).toBeGreaterThanOrEqual(4);
    }
  });

  it('lies clear of the ropes of the bell', () => {
    for (const { id, x, z } of spots) {
      for (const rope of CONTENT.bell.ropes) {
        expect(Math.hypot(rope.x - x, rope.z - z), id).toBeGreaterThan(3);
      }
    }
  });
});

describe('the tale of the lantern', () => {
  const mist = SEA.mists[0];
  const quest = CONTENT.quests.find(({ id }) => id === mist?.quest);
  if (!mist || !quest) throw new Error('No mist, or no quest for it');

  it('opens the mist as the lantern is lit, before the step that ends inside it', () => {
    let record: QuestRecord = { quest: quest.id, step: 0, count: 0, found: [], done: false };
    expect(mistKnows(mist, [])).toBe(false);
    expect(mistKnows(mist, [record])).toBe(false);
    const moves = [
      [{ type: 'told', person: 'ilo' }, false],
      [{ type: 'used', spot: 'lamp' }, true],
      [{ type: 'told', person: 'wick' }, true],
    ] as const;
    for (const [event, opens] of moves) {
      const after = questAfter(quest, record, event, CONTENT);
      if (!after) throw new Error(`Nothing came of ${event.type}`);
      record = after;
      expect(mistKnows(mist, [record]), event.type).toBe(opens);
    }
    expect(record.done).toBe(true);
    expect(mistKnows(mist, [{ ...record, quest: 'another' }])).toBe(false);
  });
});

describe('a borrowed sky', () => {
  it('brings what wishes for it more than any other sky does, and less than the real one', () => {
    const wants = CONTENT.fish.find(({ id }) => {
      const { prefers, only } = CONTENT.secrets[id] ?? {};
      return prefers?.weather?.includes('rain') && !prefers.time && !prefers.season && !only;
    });
    const habitat = wants && CONTENT.secrets[wants.id]?.habitats[0];
    if (!wants || !habitat) throw new Error('No fish of the rain');
    const rod = { lure: 0, luck: 0, control: 0, calm: 0, strength: 100_000 };
    const chance = (weather: 'clear' | 'rain', borrowed?: { weather: 'rain' }): number =>
      catchTable(CONTENT, {
        area: wants.area,
        habitat,
        time: 'day',
        season: 'summer',
        weather,
        rod,
        ...(borrowed && { borrowed }),
      }).find(({ fish }) => fish.id === wants.id)?.chance ?? 0;
    const [real, lent, none] = [
      chance('rain'),
      chance('clear', { weather: 'rain' }),
      chance('clear'),
    ];
    expect(lent).toBeGreaterThan(none * 1.2);
    expect(real).toBeGreaterThan(lent);
  });
});
