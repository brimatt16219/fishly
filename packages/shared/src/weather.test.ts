import { ORDINARY_WEATHERS, RARE_WEATHERS, SEASONS, WEATHERS, type Weather } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import { type CatchConditions, catchTable, rollCatch } from './catch.ts';
import { loadoutStats } from './loadout.ts';
import { coatChances, rollVariant } from './variants.ts';
import {
  type HalfDay,
  halfDay,
  seasonAt,
  startWeather,
  turnWeather,
  type WeatherNow,
  weatherKind,
} from './weather.ts';

const ROD = { lure: 0, luck: 0, control: 0, calm: 0, strength: 40 };
const RULES = CONTENT.weather;

/** Plays the weather through many changes, day and night by turns. */
function play(turns: number): { before: WeatherNow; after: WeatherNow; half: HalfDay }[] {
  const seen = [];
  let now = startWeather(CONTENT, 1);
  for (let i = 0; i < turns; i++) {
    const half: HalfDay = i % 2 === 0 ? 'night' : 'day';
    const after = turnWeather(CONTENT, now, half, i * 7919 + 13);
    seen.push({ before: now, after, half });
    now = after;
  }
  return seen;
}
const TURNS = play(20_000);
const isRare = (weather: Weather): boolean => RARE_WEATHERS.some((id) => id === weather);

describe('the weather', () => {
  it('changes at dawn and at dusk', () => {
    expect(halfDay(4.9)).toBe('night');
    expect(halfDay(5)).toBe('day');
    expect(halfDay(17.9)).toBe('day');
    expect(halfDay(18)).toBe('night');
    expect(halfDay(29)).toBe('day');
  });

  it('comes as it was forecast, unless a rare one takes its place', () => {
    for (const { before, after } of TURNS) {
      expect(before.forecast).toHaveLength(RULES.forecast);
      if (!isRare(after.weather)) expect(after.weather).toBe(before.forecast[0]);
      expect(after.forecast.slice(0, -1)).toEqual(before.forecast.slice(1));
    }
  }, 30_000);

  it('never opens with a rare weather, nor forecasts one', () => {
    for (let seed = 0; seed < 2000; seed++) {
      expect(isRare(startWeather(CONTENT, seed).weather)).toBe(false);
    }
    for (const { after } of TURNS) expect(after.forecast.some(isRare)).toBe(false);
  });

  it('brings every weather, and a rare one about once in twelve changes', () => {
    const seen = new Set(TURNS.map(({ after }) => after.weather));
    expect([...seen].sort()).toEqual([...WEATHERS].sort());
    const rare = TURNS.filter(({ after }) => isRare(after.weather)).length / TURNS.length;
    expect(rare).toBeGreaterThan(1 / 15);
    expect(rare).toBeLessThan(1 / 10);
  });

  it('forecasts nothing but clear weather twice running', () => {
    for (const { after } of TURNS) {
      after.forecast.forEach((weather, i) => {
        if (weather !== 'clear') expect(after.forecast[i + 1]).not.toBe(weather);
      });
    }
  });

  it('brings each rare weather only in its half of the day, and a rainbow only after rain', () => {
    for (const { before, after, half } of TURNS) {
      if (after.weather === 'rainbow') expect(['rain', 'storm']).toContain(before.weather);
      if (after.weather === 'rainbow' || after.weather === 'eclipse') expect(half).toBe('day');
      if (after.weather === 'stars' || after.weather === 'aurora') expect(half).toBe('night');
    }
  });

  it('gives the same weather for the same seed', () => {
    expect(startWeather(CONTENT, 5)).toEqual(startWeather(CONTENT, 5));
  });
});

describe('the seasons', () => {
  const length = RULES.seasonSeconds * 1000;

  it('follow each other round and say how long is left', () => {
    SEASONS.forEach((season, i) => {
      const now = seasonAt(length * (i + 0.25), RULES);
      expect(now.season).toBe(season);
      expect(now.next).toBe(SEASONS[(i + 1) % 4]);
      expect(now.secondsLeft).toBeCloseTo(RULES.seasonSeconds * 0.75, 3);
    });
    expect(seasonAt(length * 4, RULES).season).toBe('spring');
  });

  it('show all four within 5 days to a player who comes at the same hour every day', () => {
    const day = 24 * 60 * 60 * 1000;
    const missed: string[] = [];
    for (let hour = 0; hour < 24; hour++) {
      for (let start = 0; start < 60; start++) {
        const met = new Set<string>();
        for (let i = 0; i < 5; i++) {
          met.add(seasonAt((start + i) * day + (hour * day) / 24, RULES).season);
        }
        if (met.size < 4) missed.push(`day ${start}, ${hour}:00`);
      }
    }
    expect(missed).toEqual([]);
  });
});

describe('what the weather does to a catch', () => {
  const at = (change: Partial<CatchConditions>): CatchConditions => ({
    area: 'lanternquay',
    habitat: 'harbour',
    time: 'night',
    weather: 'clear',
    season: 'summer',
    rod: ROD,
    ...change,
  });
  const chance = (fishId: string, change: Partial<CatchConditions>): number =>
    catchTable(CONTENT, at(change)).find((row) => row.fish.id === fishId)?.chance ?? 0;

  it('raises luck in a storm and more in a rare weather, inside the limit', () => {
    const plain = chance('wickfish', {});
    expect(chance('wickfish', { weather: 'storm' })).toBeGreaterThan(plain * 1.1);
    for (const weather of RARE_WEATHERS) {
      expect(chance('wickfish', { weather })).toBeGreaterThan(plain * 1.35);
      // An offering on top of it stops at the limit of 2 times.
      expect(chance('wickfish', { weather, temporaryLuck: 2 })).toBeCloseTo(
        chance('wickfish', { temporaryLuck: 2 }),
        12,
      );
    }
  });

  it('brings bites sooner in rain, and changes the fight in clear weather and storms', () => {
    const stats = (weather: Weather) =>
      loadoutStats(ROD, { charms: [] }, 'day', weatherKind(RULES, weather));
    expect(stats('rain').lure).toBe(10);
    expect(stats('clear').calm).toBe(8);
    expect(stats('storm').calm).toBe(-16);
    expect(stats('fog')).toEqual(ROD);
  });

  it('makes Giants about twice as likely in wind', () => {
    const giants = (weather: Weather): number => {
      let count = 0;
      for (let seed = 0; seed < 20_000; seed++) {
        if (rollCatch(CONTENT, at({ weather }), seed)?.size === 'giant') count++;
      }
      return count;
    };
    expect(giants('wind') / giants('fog')).toBeGreaterThan(1.7);
    expect(giants('wind') / giants('fog')).toBeLessThan(2.3);
  });

  it('makes a fish out of its season a little rarer, never gone', () => {
    const winter = chance('moonscale-gar', { season: 'winter' });
    const summer = chance('moonscale-gar', { season: 'summer' });
    expect(summer / winter).toBeGreaterThan(0.55);
    expect(summer / winter).toBeLessThan(0.75);
  });

  it('gives every season one fish of its own on the island, and one at sea', () => {
    for (const season of SEASONS) {
      for (const area of ['lanternquay', 'open-sea']) {
        const own = CONTENT.fish.filter(
          (fish) =>
            fish.area === area && CONTENT.secrets[fish.id]?.prefers.season?.includes(season),
        );
        expect(own, `${season} ${area}`).toHaveLength(1);
      }
    }
  });

  const coats = (weather: Weather, change = {}) =>
    new Map(
      coatChances(CONTENT, {
        time: 'night',
        weather,
        season: 'summer',
        clean: false,
        ...change,
      }).map(({ id, chance: share }) => [id, share]),
    );

  it('brings the coats of a weather and a season only in them', () => {
    expect(coats('clear').has('rainglazed')).toBe(false);
    expect(coats('rain').has('rainglazed')).toBe(true);
    expect(coats('stars').has('stardust')).toBe(true);
    expect(coats('clear').has('highsummer')).toBe(true);
    expect(coats('clear', { season: 'winter' }).has('highsummer')).toBe(false);
    expect(coats('clear', { season: 'winter' }).has('snowdusted')).toBe(true);
  });

  it('makes coats likelier in fog, and Electric and Aurora far likelier in their weathers', () => {
    const plain = coats('clear');
    expect(coats('fog').get('glass')).toBeCloseTo((plain.get('glass') ?? 0) * 1.25, 12);
    expect(coats('storm').get('electric')).toBeCloseTo((plain.get('electric') ?? 0) * 8, 12);
    expect(coats('aurora').get('aurora')).toBeCloseTo((plain.get('aurora') ?? 0) * 10, 12);
  });

  it('doubles Shiny fish under a rainbow', () => {
    const shiny = (weather: Weather): number => {
      let count = 0;
      for (let seed = 0; seed < 20_000; seed++) {
        const fish = rollVariant(
          CONTENT,
          {
            time: 'day',
            weather,
            season: 'summer',
            clean: false,
            sinceShiny: 0,
          },
          seed,
        );
        if (fish.shiny) count++;
      }
      return count;
    };
    expect(shiny('rainbow') / shiny('clear')).toBeGreaterThan(1.7);
    expect(shiny('rainbow') / shiny('clear')).toBeLessThan(2.3);
  });

  it('keeps every ordinary weather a plain one', () => {
    for (const id of ORDINARY_WEATHERS) expect(weatherKind(RULES, id).rare).toBeUndefined();
    for (const id of RARE_WEATHERS) expect(weatherKind(RULES, id).rare).toBeTruthy();
  });
});
