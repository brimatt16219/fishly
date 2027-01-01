import type { Enchant } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import { startFight } from './fight.ts';
import { type Gear, gearOf, MOST_GEAR, type Worn } from './gear.ts';
import { replayReel } from './reel.ts';
import { playReel, playWithoutSteering } from './reelBot.ts';
import { weatherKind } from './weather.ts';
import { canHook } from './weight.ts';

const { enchants, rods, charms, fish } = CONTENT;
const NOON = {
  area: 'lanternquay',
  time: 'day',
  sky: weatherKind(CONTENT.weather, 'clear'),
  streak: 0,
} as const;
const first = enchants.filter(({ pool }) => pool !== 'second');
const second = enchants.filter(({ pool }) => pool === 'second');
const atTheReel = ({ gives }: Enchant): boolean =>
  Boolean(gives.reel || gives.strike || gives.hold || gives.nap);

/** The steadiest rod there is, where help and rod together could play by themselves. */
const [steadiest] = [...rods].sort(
  (a, b) => b.stats.control + b.stats.calm - a.stats.control - a.stats.calm,
);
if (!steadiest) throw new Error('No rods');
const reelCharms = charms.filter(({ gives }) => gives?.reel || gives?.nap);
const wearing = (rod: Worn['rod'], ...worn: Enchant[]): Gear =>
  gearOf({ rod, enchants: worn, charms: reelCharms }, NOON);

describe('every enchant on every rod', () => {
  it('stays within what all gear may come to, two at a time', () => {
    for (const rod of rods) {
      for (const one of first) {
        // One that fills both slots is worn alone.
        for (const other of one.pool === 'unwritten' ? [undefined] : second) {
          const all = wearing(rod, one, ...(other ? [other] : []));
          expect(all.stats.lure).toBeLessThanOrEqual(90);
          expect(all.stats.calm).toBeLessThanOrEqual(90);
          expect(all.stats.control).toBeGreaterThanOrEqual(-50);
          expect(all.stats.calm).toBeGreaterThanOrEqual(-50);
          expect(all.stats.luck).toBeGreaterThan(-100);
          expect(all.coatBoost).toBeLessThanOrEqual(MOST_GEAR.coatBoost);
          expect(all.heavier).toBeLessThanOrEqual(MOST_GEAR.heavier);
          expect(all.second).toBeLessThanOrEqual(MOST_GEAR.second);
          expect(all.xp).toBeLessThanOrEqual(2);
        }
      }
    }
  });

  it('does something, alone', () => {
    const bare = JSON.stringify(gearOf({ rod: steadiest, enchants: [], charms: [] }, NOON));
    for (const one of enchants) {
      const worn = gearOf({ rod: steadiest, enchants: [one], charms: [] }, { ...NOON, streak: 5 });
      expect(JSON.stringify(worn), one.id).not.toBe(bare);
    }
  });
});

describe('enchants at the reel', () => {
  const limpet = enchants.find(({ id }) => id === 'limpet');
  if (!limpet) throw new Error('No Limpet');
  const rare = fish.filter(({ rarity }) => rarity !== 'common' && rarity !== 'uncommon');

  it.each(first.filter(atTheReel).map((one) => [one.name, one] as const))(
    'plays and replays the same with %s',
    (_name, one) => {
      const all = wearing(steadiest, one, limpet);
      for (const [seed, { id }] of fish.entries()) {
        const fight = () => startFight(CONTENT, id, all.stats, seed, all);
        const { setup, path } = fight();
        const { toggles, ...played } = playReel(setup, path, 15);
        expect(replayReel(setup, fight().path, toggles)).toEqual(played);
      }
    },
  );

  // The Sleeping Sea works by the rod's own steadiness, so it is here too.
  const steady = first.filter((one) => atTheReel(one) || (one.gives.stats?.control ?? 0) > 10);
  it.each(steady.map((one) => [one.name, one] as const))(
    'lands nothing rare by itself with %s',
    { timeout: 400_000 },
    (_name, one) => {
      const FIGHTS = 20;
      const all = wearing(steadiest, one, ...(one.pool === 'unwritten' ? [] : [limpet]));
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
      expect(Math.max(...shares)).toBeLessThanOrEqual(0.55);
    },
  );
});
