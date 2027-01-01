import { GLOW_CART, GLOW_RAFT, GLOWERING_RULES, type LightChain, SEA_MAP } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import {
  chainNow,
  crystalBecomes,
  crystalDay,
  readGlowering,
  readGloweringRequest,
  untilNextDay,
  writeGlowering,
} from './glowering.ts';
import { WalkMap } from './walk.ts';

const { walkSpeed } = CONTENT.world;
const sea = new WalkMap(SEA_MAP);
const [garden, beams] = GLOWERING_RULES.chains as [LightChain, LightChain];
interface Spot {
  x: number;
  z: number;
}
/** Where one stands to touch a stone. */
const beside = ({ stones, reach }: LightChain, stone: number): Spot => {
  const { x, z } = stones[stone] as Spot;
  const spot = Array.from({ length: 60 }, (_, i) => ({
    x: x + Math.sin(i * 0.9) * reach * (0.4 + (0.5 * i) / 60),
    z: z + Math.cos(i * 0.9) * reach * (0.4 + (0.5 * i) / 60),
  })).find((one) => sea.fits(one.x, one.z));
  if (!spot) throw new Error(`Nobody can stand by stone ${stone}`);
  return spot;
};
/** Whether the door has heard of the light, for one player who walks from stone to stone. */
function walk(chain: LightChain, order: readonly number[]): boolean {
  const lit: Record<number, number> = {};
  let [now, at] = [0, beside(chain, order[0] ?? 0)];
  for (const stone of order) {
    const to = beside(chain, stone);
    const way = sea.route(at, to, 0.35, 200);
    if (!way) throw new Error(`No way to stone ${stone}`);
    let from = at;
    for (const next of [...way, to]) {
      now += Math.hypot(next.x - from.x, next.z - from.z) / walkSpeed;
      from = next;
    }
    // A moment to press the button.
    now += 0.6;
    lit[stone] = now + (chain.stones[stone]?.holds ?? 0);
    at = to;
    if (chainNow(chain, lit, now).door !== undefined) return true;
  }
  return false;
}

describe('a chain of light', () => {
  it('goes from stone to stone, and no farther than it jumps', () => {
    const all = Object.fromEntries(garden.stones.map((_, i) => [i, 100]));
    expect(chainNow(garden, all, 0).door).toBeDefined();
    expect(chainNow(garden, { ...all, 0: 0, 5: 0 }, 0).links).not.toContainEqual({
      stone: 4,
      from: 3,
    });
    expect(chainNow(garden, all, 100).links).toEqual([]);
  });

  it('opens the slide by either of two ways round the Garden, in any order', () => {
    for (const way of [
      [0, 1, 2, 3, 4],
      [5, 6, 7, 4],
    ]) {
      expect(walk(garden, way), way.join()).toBe(true);
      expect(walk(garden, way.reverse()), way.join()).toBe(true);
    }
  });

  it('opens the last door to whoever keeps the ice for the end, and not to whoever begins with it', () => {
    expect(walk(beams, [0, 1, 2, 3, 4, 5])).toBe(false);
    expect(walk(beams, [5, 4, 3, 2, 1, 0])).toBe(true);
  });
});

describe("a crystal of one's own", () => {
  const { crystal: rules } = GLOWERING_RULES;
  const DAY = rules.hours * 3_600_000;

  it('grows by the clock, whether one comes or not, and never back', () => {
    const at = 1_000_000;
    expect(crystalDay(rules, { at }, at - 5 * DAY)).toBe(0);
    expect(crystalDay(rules, { at }, at + DAY - 1)).toBe(0);
    expect(crystalDay(rules, { at }, at + DAY)).toBe(1);
    expect(crystalDay(rules, { at }, at + 99 * DAY)).toBe(rules.days);
    expect(untilNextDay(rules, { at }, at + DAY / 2)).toBe(DAY / 2);
    expect(untilNextDay(rules, { at }, at + rules.days * DAY)).toBe(0);
  });

  it('becomes another piece with more colours, and wears the one it had most', () => {
    expect(crystalBecomes(rules, { fed: [] })?.piece).toBe('own-crystal-spire');
    expect(crystalBecomes(rules, { fed: ['rose', 'ice', 'ice'] })).toEqual({
      piece: 'own-crystal-twins',
      paint: rules.colours.find(({ id }) => id === 'ice')?.paint,
    });
    expect(crystalBecomes(rules, { fed: ['rose', 'ice', 'lime', 'amber', 'rose'] })?.piece).toBe(
      'own-crystal-bloom',
    );
  });

  it('is saved and read again, without what makes no sense', () => {
    const deeds = {
      seen: ['glow-nave', 'glow-well'],
      grown: 2,
      crystal: { at: 1234, fed: ['rose', undefined, 'ice', undefined, undefined] },
    };
    expect(readGlowering(rules, writeGlowering(deeds))).toEqual(deeds);
    expect(readGlowering(rules, ['day:9:rose', 'day:1:mud', 'grown:-3'])).toEqual({
      seen: [],
      grown: 0,
    });
    expect(readGloweringRequest({ type: 'feed', colour: 'rose' })).toBeDefined();
    expect(readGloweringRequest({ type: 'feed' })).toBeUndefined();
    expect(readGloweringRequest({ type: 'open' })).toBeUndefined();
  });
});

describe('the cart and the raft', () => {
  it('are got into from free ground, and set everybody down on it', () => {
    for (const { id, board, off, out, arrives, legs } of [GLOW_CART, GLOW_RAFT]) {
      const spots = [
        board,
        off,
        out,
        ...(arrives ?? []),
        ...legs.flatMap((leg) => [leg.off ?? off, ...(leg.arrives ?? [])]),
      ];
      for (const spot of spots) {
        if (spot) expect(sea.fits(spot.x, spot.z), `${id} at ${spot.x}, ${spot.z}`).toBe(true);
      }
    }
  });
});
