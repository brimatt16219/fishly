import { type AreaId, type GearGives, type RodStats, TIMES_OF_DAY } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import { rollCatch } from './catch.ts';
import { startFight } from './fight.ts';
import { isHeld, isStruck, markOf } from './fishPath.ts';
import { type Gear, gearOf, MOST_GEAR, type Moment, streakAfter, type Worn } from './gear.ts';
import { baitKept, coatBoost, loadoutStats } from './loadout.ts';
import { replayReel } from './reel.ts';
import { playReel, playWithoutSteering } from './reelBot.ts';
import { coatChances, rollVariant } from './variants.ts';
import { weatherKind } from './weather.ts';
import { canHook, rollWeight } from './weight.ts';

const skyOf = (id: Parameters<typeof weatherKind>[1]) => weatherKind(CONTENT.weather, id);
const NOON: Moment = { area: 'lanternquay', time: 'day', sky: skyOf('clear'), streak: 0 };
const ROD: RodStats = { lure: 10, luck: 10, control: 10, calm: 10, strength: 600 };
const wearing = (...gives: GearGives[]): Worn => ({
  rod: { stats: ROD },
  enchants: gives.map((one) => ({ gives: one })),
  charms: [],
});
const gear = (gives: GearGives, at: Partial<Moment> = {}): Gear =>
  gearOf(wearing(gives), { ...NOON, ...at });

describe('gear put together', () => {
  it('changes nothing for a loadout with nothing new in it', () => {
    const plain = CONTENT.charms.filter(({ gives }) => !gives);
    const areas: AreaId[] = ['lanternquay', 'coral-steps', 'open-sea'];
    const baits = CONTENT.baits.filter(({ gives }) => !gives?.reel && !gives?.bait);
    for (const rod of CONTENT.rods.filter(({ gives }) => !gives)) {
      for (const [i, bait] of [undefined, ...baits].entries()) {
        const charms = [0, 1, 2].flatMap((step) => plain[(i + step) % plain.length] ?? []);
        const loadout = { charms, ...(bait && { bait }) };
        for (const time of TIMES_OF_DAY) {
          for (const { id } of CONTENT.weather.kinds) {
            const area = areas[(i + rod.price) % areas.length] ?? 'lanternquay';
            const sky = skyOf(id);
            const all = gearOf({ rod, enchants: [], ...loadout }, { area, time, sky, streak: 9 });
            expect(all.stats).toEqual(loadoutStats(rod.stats, loadout, time, sky, area));
            expect(all.coatBoost).toBeCloseTo(coatBoost(loadout), 12);
            expect(all.baitKept).toBeCloseTo(baitKept(loadout), 12);
            expect(all.reel).toEqual({ fill: 1, start: 0, drain: 1, slack: 1, strike: 0 });
            expect(all.path).toEqual({});
          }
        }
      }
    }
  });

  it('counts what works only at some hour, in some weather or in some water', () => {
    const night = { when: { time: ['night'], stats: { lure: 12 } } } as const;
    expect(gear(night).stats.lure).toBe(10);
    expect(gear(night, { time: 'night' }).stats.lure).toBe(22);
    const rain = { when: { weather: ['rain'], stats: { calm: 5 } } } as const;
    expect(gear(rain).stats.calm).toBe(gear({}).stats.calm);
    const wet = skyOf('rain');
    expect(gear(rain, { sky: wet }).stats.calm).toBe(15 + (wet.effects.calm ?? 0));
    const sea = { when: { area: 'open-sea', stats: { luck: 3 } } } as const;
    expect(gear(sea).stats.luck).toBe(10);
    expect(gear(sea, { area: 'open-sea' }).stats.luck).toBe(13);
  });

  it('lives by a run of clean catches, and keeps some of it when one is not clean', () => {
    const roll = { streak: { lure: 1.5, most: 10, back: 2 } };
    expect(gear(roll, { streak: 4 }).stats.lure).toBe(16);
    expect(gear(roll, { streak: 40 }).stats.lure).toBe(25);
    expect(streakAfter(7, true, wearing(roll))).toBe(8);
    expect(streakAfter(30, false, wearing(roll))).toBe(8);
    expect(streakAfter(1, false, wearing(roll))).toBe(0);
    expect(streakAfter(7, false, wearing())).toBe(0);
  });

  it('holds everything together under its most', () => {
    const lots: GearGives = {
      coats: 3,
      heavier: 3,
      giants: 4,
      second: 0.2,
      parts: 2,
      stir: 2,
      nap: 3,
      reel: { start: 0.3 },
      hold: { chance: 0.6, seconds: 2 },
      strike: { chance: 1, seconds: 1 },
    };
    const all = gearOf(wearing(lots, lots, lots), NOON);
    for (const key of ['coatBoost', 'heavier', 'giants', 'second', 'parts', 'stir'] as const) {
      expect(all[key], key).toBe(MOST_GEAR[key]);
    }
    expect(all.reel.start).toBe(MOST_GEAR.start);
    expect(all.path.nap).toBe(MOST_GEAR.nap);
    expect(all.path.hold?.chance).toBe(MOST_GEAR.hold);
    // Two chances held to one win as much together as both would have.
    expect(all.path.strike?.chance).toBe(1);
    expect(all.reel.strike).toBe(3);
  });

  it('makes bait stronger in what is good about it, and keeps more of it', () => {
    const bait = CONTENT.baits.find(({ id }) => id === 'eel-strip');
    if (!bait) throw new Error('No eel strip');
    const worn = { ...wearing({ bait: { kept: 0.5, stronger: 1.25 } }), bait };
    const all = gearOf(worn, NOON);
    expect(all.stats.calm).toBe(gear({}).stats.calm + (bait.stats?.calm ?? 0));
    expect(all.baitKept).toBe(0.5);
    expect(all.baitStronger).toBe(1.25);
  });
});

describe('what gear does to a catch', () => {
  const AT = {
    area: 'lanternquay',
    habitat: 'harbour',
    time: 'day',
    weather: 'clear',
    season: 'summer',
    rod: ROD,
  } as const;

  it('leaves the same seed the same fish when it does nothing', () => {
    const none = { heavier: 1, giants: 1, outOfHours: 1, baitStronger: 1, xp: 1 };
    for (let seed = 0; seed < 500; seed++) {
      expect(rollCatch(CONTENT, { ...AT, gear: none }, seed)).toEqual(rollCatch(CONTENT, AT, seed));
    }
  });

  it('makes fish heavier without making another size of them, and XP more', () => {
    const [species] = CONTENT.fish;
    if (!species) throw new Error('No fish');
    for (let i = 0; i < 2000; i++) {
      const [size, weight] = [(i * 0.618) % 1, (i * 0.414) % 1];
      const plain = rollWeight(species, CONTENT.rules, size, weight);
      const heavy = rollWeight(species, CONTENT.rules, size, weight, 1, 1.5);
      expect(heavy.size).toBe(plain.size);
      expect(heavy.grams).toBeGreaterThanOrEqual(plain.grams);
    }
    const plain = rollCatch(CONTENT, AT, 5);
    const paid = rollCatch(CONTENT, { ...AT, gear: { xp: 1.5 } }, 5);
    expect((paid?.xp ?? 0) / (plain?.xp ?? 1)).toBeCloseTo(1.5, 0);
  });

  it('never puts an ordinary coat on more than a third of fish, nor a Shiny on more than one in ten', () => {
    for (const time of TIMES_OF_DAY) {
      for (const { id: weather } of CONTENT.weather.kinds) {
        for (const season of ['spring', 'winter'] as const) {
          for (const coatBoost of [1, 2.4, 4]) {
            const at = { time, weather, season, clean: true, coatBoost };
            const sum = coatChances(CONTENT, at).reduce((all, { chance }) => all + chance, 0);
            expect(sum).toBeLessThanOrEqual(0.3301);
          }
        }
      }
    }
    let shiny = 0;
    const at = { ...AT, clean: true, sinceShiny: 0, shiny: 100 };
    for (let seed = 0; seed < 4000; seed++) if (rollVariant(CONTENT, at, seed).shiny) shiny++;
    expect(shiny / 4000).toBeLessThan(0.12);
  });

  it('tries its own coats in turn, and only on a fish with none', () => {
    const own = [
      { from: 'bait', id: 'peppered', chance: 1 },
      { from: 'enchant', id: 'reefgrown', chance: 1 },
    ] as const;
    const at = { ...AT, clean: false, sinceShiny: 0 };
    for (let seed = 0; seed < 300; seed++) {
      const { coat } = rollVariant(CONTENT, at, seed);
      expect(rollVariant(CONTENT, { ...at, own }, seed).coat).toBe(coat ?? 'peppered');
    }
  });
});

describe('help at the reel', () => {
  const HELP: [string, GearGives][] = [
    ['a faster fill', { reel: { fill: 1.6 } }],
    ['a start', { reel: { start: 0.15 } }],
    ['a slower drain', { reel: { drain: 0.7 } }],
    ['strikes', { strike: { chance: 1, seconds: 0.8 } }],
    ['holds', { hold: { chance: 0.4, seconds: 1.5 } }],
    ['a nap', { nap: 3 }],
  ];
  const rare = CONTENT.fish.filter(({ rarity }) => rarity !== 'common' && rarity !== 'uncommon');
  /** The steadiest rod there is, where help and rod together could play by themselves. */
  const steadiest = [...CONTENT.rods].sort(
    (a, b) => b.stats.control + b.stats.calm - a.stats.control - a.stats.calm,
  )[0];
  if (!steadiest) throw new Error('No rods');
  const helped = (gives: GearGives): Gear => {
    const reelCharms = CONTENT.charms.filter((charm) => charm.gives?.reel || charm.gives?.nap);
    const worn = { ...wearing(gives, { reel: { drain: 0.7 } }), rod: steadiest };
    return gearOf({ ...worn, charms: reelCharms }, NOON);
  };

  it.each(HELP)('plays and replays the same with %s', (_name, gives) => {
    const all = gear(gives);
    for (const [seed, { id }] of CONTENT.fish.entries()) {
      const fight = () => startFight(CONTENT, id, all.stats, seed, all);
      const { setup, path } = fight();
      const { toggles, ...played } = playReel(setup, path, 15);
      expect(replayReel(setup, fight().path, toggles)).toEqual(played);
    }
  });

  // The steadiest rod has a moment of its own to play on every step, which takes minutes on a busy computer.
  it.each(HELP)('lands nothing rare by itself with %s', { timeout: 400_000 }, (_name, gives) => {
    const FIGHTS = 25;
    const all = helped(gives);
    const shares = rare
      .filter((species) => canHook(species, all.stats.strength))
      .flatMap(({ id }) =>
        [false, true].map((holding) => {
          let landed = 0;
          for (let seed = 0; seed < FIGHTS; seed++) {
            const { setup, path } = startFight(CONTENT, id, all.stats, seed, all);
            if (playWithoutSteering(setup, path, holding).outcome === 'landed') landed++;
          }
          return landed / FIGHTS;
        }),
      );
    // A little more than at first, since the reel fills a fifth faster (2026-12-29).
    expect(shares.reduce((sum, share) => sum + share, 0) / shares.length).toBeLessThan(0.11);
    // 32 in 100 over many fights; over so few, chance adds a little.
    expect(Math.max(...shares)).toBeLessThanOrEqual(0.5);
  });

  it('shortens the fight of somebody who plays it', () => {
    const seconds = (gives: GearGives): number => {
      const all = gear(gives);
      let steps = 0;
      for (const [seed, { id }] of rare.entries()) {
        const { setup, path } = startFight(CONTENT, id, all.stats, seed, all);
        steps += playReel(setup, path, 15).steps;
      }
      return steps / rare.length / CONTENT.reel.stepsPerSecond;
    };
    const plain = seconds({});
    expect(seconds({ reel: { fill: 1.25 } })).toBeLessThan(plain * 0.9);
    expect(seconds({ reel: { start: 0.15 } })).toBeLessThan(plain * 0.95);
    expect(seconds({ strike: { chance: 1, seconds: 0.8 } })).toBeLessThan(plain * 0.85);
  });

  it('marks its steps on the path, and leaves the fish where it is', () => {
    const [species] = rare;
    if (!species) throw new Error('No rare fish');
    const all = gear({
      strike: { chance: 1, seconds: 0.8 },
      hold: { chance: 1, seconds: 1 },
      nap: 2,
    });
    const { path } = startFight(CONTENT, species.id, all.stats, 3, all);
    const steps = Array.from({ length: 1200 }, () => path.next());
    expect(steps.some(isStruck)).toBe(true);
    expect(steps.some(isHeld)).toBe(true);
    for (const step of steps) {
      expect(markOf(step)).toBeGreaterThanOrEqual(0);
      expect(markOf(step)).toBeLessThanOrEqual(1);
    }
    // It lies still for its nap.
    expect(new Set(steps.slice(0, 118).map(markOf)).size).toBe(1);
  });
});
