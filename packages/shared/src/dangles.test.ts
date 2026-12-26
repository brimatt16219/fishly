import { DANGLES, INSIDES } from '@fishly/content';
import { ISLETS, SEA_MAP } from '@fishly/content/lanternquay';
import { describe, expect, it } from 'vitest';
import { openWays } from './bell.ts';
import {
  bridgesHeld,
  DangleLines,
  fallsInto,
  fallsThrough,
  hungAt,
  isleAt,
  isTimely,
  mixedWater,
  postAt,
  readDanglesRequest,
} from './dangles.ts';
import { WalkMap } from './walk.ts';

const { swings, tugs, warns, rises, hangs } = DANGLES;
const NOBODY = { isFighting: () => false, isCrossed: () => false };
const bridge = (id: string) => {
  const found = DANGLES.bridges.find((one) => one.id === id);
  if (!found) throw new Error(id);
  return found;
};

/** Tugs an isle up by as many good ones as it takes, from the start of a swing. Gives the time after. */
function bite(lines: DangleLines, isle: 'askew' | 'drippings' | 'sunny', from: number): number {
  let now = Math.ceil(from / swings) * swings;
  for (let i = 0; i < tugs; i++) {
    expect(lines.tug(isle, 'a', now, now)).toBe(true);
    if (i < tugs - 1) now += swings;
  }
  return now;
}

describe('a tug at a line', () => {
  it('is one of the few things that a page can ask for', () => {
    expect(readDanglesRequest({ type: 'pull', more: 1 })).toEqual({ type: 'pull' });
    expect(readDanglesRequest({ type: 'bait' })).toEqual({ type: 'bait' });
    expect(readDanglesRequest({ type: 'letDown' })).toBeUndefined();
    expect(readDanglesRequest({ type: 'tug', at: 'now' })).toBeUndefined();
  });

  it('counts only at the end of a swing', () => {
    expect(isTimely(DANGLES, swings * 3)).toBe(true);
    expect(isTimely(DANGLES, swings * 3 - DANGLES.window * 0.9)).toBe(true);
    expect(isTimely(DANGLES, swings * 3.5)).toBe(false);
  });

  it('lifts the isle one height after enough of them, once it was told', () => {
    const lines = new DangleLines(DANGLES);
    const now = bite(lines, 'askew', 10);
    expect(lines.hangs.askew).toMatchObject({ from: 0, to: 1, at: now + warns.up });
    expect(hungAt(DANGLES, lines.hangs, 'askew', now + warns.up - 0.1)).toEqual({
      height: 0,
      isStill: true,
    });
    expect(hungAt(DANGLES, lines.hangs, 'askew', now + warns.up + rises / 2).isStill).toBe(false);
    expect(hungAt(DANGLES, lines.hangs, 'askew', now + warns.up + rises).height).toBe(1);
  });

  it('goes twice as fast for two, and not for one who tugs twice in a swing', () => {
    const lines = new DangleLines(DANGLES);
    const now = swings * 4;
    expect(lines.tug('askew', 'a', now, now)).toBe(true);
    expect(lines.tug('askew', 'b', now, now)).toBe(true);
    expect(lines.tugged.askew).toEqual({ count: 2, hands: 2 });
    expect(lines.tug('askew', 'a', now + 0.1, now + 0.1)).toBe(false);
    expect(lines.tugged.askew?.count).toBe(1);
  });

  it('believes a page no more than a moment back, and nothing ahead', () => {
    const lines = new DangleLines(DANGLES);
    // It says that it tugged in time a whole half swing ago.
    expect(lines.tug('askew', 'a', swings * 4, swings * 4.5)).toBe(false);
    expect(lines.tug('askew', 'b', swings * 5, swings * 4.5)).toBe(false);
  });

  it('is nothing at an isle that has no post, that moves, or that hangs as high as it can', () => {
    const lines = new DangleLines(DANGLES);
    expect(lines.tug('first', 'a', 0, 0)).toBeUndefined();
    const now = bite(lines, 'sunny', 10);
    expect(lines.tug('sunny', 'a', now + swings, now + swings)).toBeUndefined();
    expect(lines.canRise('sunny', now + warns.up + rises + 1)).toBe(false);
  });

  it('is forgotten after a while', () => {
    const lines = new DangleLines(DANGLES);
    lines.tug('askew', 'a', swings, swings);
    lines.tick(swings + DANGLES.forgets + 0.1, NOBODY);
    expect(lines.tugged.askew).toBeUndefined();
  });
});

describe('an isle that hangs high', () => {
  it('comes down again by itself, and says so before', () => {
    const lines = new DangleLines(DANGLES);
    const up = bite(lines, 'askew', 10) + warns.up;
    const over = up + rises + hangs;
    lines.tick(over - 1, NOBODY);
    expect(lines.hangs.askew?.to).toBe(1);
    lines.tick(over, NOBODY);
    expect(lines.hangs.askew).toEqual({ from: 1, to: 0, at: over + warns.down });
    lines.tick(over + warns.down + rises, NOBODY);
    expect(lines.hangs.askew).toBeUndefined();
  });

  it('never sets out while a fish is on a line there', () => {
    const lines = new DangleLines(DANGLES);
    const at = bite(lines, 'askew', 10) + warns.up;
    const fights = { isFighting: () => true, isCrossed: () => false };
    let now = at - 0.4;
    for (; now < at + 60; now += 0.25) lines.tick(now, fights);
    expect(hungAt(DANGLES, lines.hangs, 'askew', now).height).toBe(0);
    for (const end = now + 3 + rises; now < end; now += 0.25) lines.tick(now, NOBODY);
    expect(hungAt(DANGLES, lines.hangs, 'askew', now).height).toBe(1);
  });

  it('waits for somebody on its bridge, but not for ever', () => {
    const lines = new DangleLines(DANGLES);
    const at = bite(lines, 'askew', 10) + warns.up;
    const crossed = { isFighting: () => false, isCrossed: () => true };
    for (let now = at - 0.4; now < at + 3; now += 0.25) lines.tick(now, crossed);
    expect(hungAt(DANGLES, lines.hangs, 'askew', at + 3).height).toBe(0);
    for (let now = at + 3; now < at + 20; now += 0.25) lines.tick(now, crossed);
    expect(hungAt(DANGLES, lines.hangs, 'askew', at + 20).height).toBe(1);
  });
});

describe('the bridges', () => {
  it('hold between two that hang level, and between no others', () => {
    const rest = bridgesHeld(DANGLES, {}, 0);
    expect(rest.sort()).toEqual([
      'askew-drippings',
      'drippings-loose',
      'first-loose',
      'first-sunny',
    ]);
    const lines = new DangleLines(DANGLES);
    lines.force('askew', 1, 100);
    const now = bridgesHeld(DANGLES, lines.hangs, 100);
    expect(now).toContain('askew-sunny');
    expect(now).not.toContain('askew-drippings');
  });

  it('do not hold while one of the two is on its way', () => {
    const lines = new DangleLines(DANGLES);
    const at = bite(lines, 'askew', 10) + warns.up;
    expect(bridgesHeld(DANGLES, lines.hangs, at - 0.1)).toContain('askew-drippings');
    const under = bridgesHeld(DANGLES, lines.hangs, at + 1);
    expect(under).not.toContain('askew-drippings');
    expect(under).not.toContain('askew-sunny');
  });

  it('are walked over as they hold, and stop whoever comes to one that does not', () => {
    const walk = new WalkMap(SEA_MAP);
    for (const { id, x, z, turn } of DANGLES.bridges.filter(({ stair }) => !stair)) {
      const cross = (level: string[]) => {
        const map = walk.with(
          openWays(SEA_MAP.ways, { bell: false, quests: [], puzzles: [], level }),
        );
        const angle = (turn * Math.PI) / 180;
        const [dx, dz] = [Math.sin(angle), Math.cos(angle)];
        let at = { x: x - dx * 5.4, z: z - dz * 5.4 };
        for (let i = 0; i < 120; i++) at = map.step(at.x, at.z, at.x + dx * 0.1, at.z + dz * 0.1);
        return (at.x - x) * dx + (at.z - z) * dz;
      };
      expect(cross([id]), id).toBeGreaterThan(4);
      expect(cross([]), id).toBeLessThan(-3);
    }
  });
});

describe('the ponds', () => {
  it('have the water of whatever hangs higher beside them', () => {
    // As they hang at rest, the Sunny Side is over Askew already.
    expect(fallsInto(DANGLES, {}, 'askew', 0)).toEqual(['sunny']);
    expect(fallsInto(DANGLES, {}, 'first', 0)).toEqual([]);
    const lines = new DangleLines(DANGLES);
    lines.force('askew', 2, 100);
    expect(fallsInto(DANGLES, lines.hangs, 'askew', 100)).toEqual([]);
    expect(fallsInto(DANGLES, lines.hangs, 'sunny', 100)).toEqual(['askew']);
    expect(fallsInto(DANGLES, lines.hangs, 'drippings', 100)).toEqual(['askew']);
  });

  it('mix their fish, and some come only there', () => {
    expect(mixedWater(DANGLES, {}, 'askew', 0, 0.1, 0)).toBe(DANGLES.met.habitat);
    expect(mixedWater(DANGLES, {}, 'askew', 0, 0.9, 0.1)).toBe('askew-pond');
    expect(mixedWater(DANGLES, {}, 'askew', 0, 0.9, 0.9)).toBe('sunny-pond');
    expect(mixedWater(DANGLES, {}, 'first', 0, 0.1, 0)).toBe('first-pond');
  });

  it('let one fall run through three isles, for somebody alone as well', () => {
    const { through } = DANGLES;
    expect(fallsThrough(DANGLES, {}, 'drippings', 0)).toBe(false);
    // The Sunny Side up once and then Askew, with the way between them and down to the wet pond.
    const lines = new DangleLines(DANGLES);
    const sunny = bite(lines, 'sunny', 10);
    const askew = bite(lines, 'askew', sunny + 40);
    const there = askew + warns.up + rises + 1;
    lines.tick(there, NOBODY);
    expect(fallsThrough(DANGLES, lines.hangs, 'drippings', there)).toBe(true);
    // A minute and more to get there and to fish in.
    const later = there + 80;
    expect(later).toBeLessThan(sunny + hangs);
    expect(fallsThrough(DANGLES, lines.hangs, 'drippings', later)).toBe(true);
    const water = (chance: number) =>
      mixedWater(DANGLES, lines.hangs, 'drippings', there, chance, 0);
    expect(water(1 - through.share + 0.01)).toBe(through.habitat);
    expect(water(0.01)).toBe(DANGLES.met.habitat);
  });
});

describe('the ground of it', () => {
  const walk = new WalkMap(SEA_MAP);

  it('has room at every post, every landing and every rope', () => {
    for (const { post } of DANGLES.isles) {
      if (!post) continue;
      const near = Array.from({ length: 16 }, (_, i) => ({
        x: post.x + Math.sin(i) * 1.6,
        z: post.z + Math.cos(i) * 1.6,
      })).filter(({ x, z }) => walk.fits(x, z));
      expect(near.length).toBeGreaterThan(8);
      expect(postAt(DANGLES, near[0]?.x ?? 0, near[0]?.z ?? 0)?.post).toBe(post);
    }
    for (const { x, z } of DANGLES.ride.lands) expect(walk.fits(x, z)).toBe(true);
    const home = INSIDES.find(({ id }) => id === 'above-the-dangles');
    for (const isle of ['drippings', 'askew', 'sunny']) {
      expect(home?.doors.some(({ id }) => id === `dangles-rope-${isle}`)).toBe(true);
    }
  });

  it('takes every gutter up with its isle', () => {
    const islet = ISLETS.find(({ id }) => id === DANGLES.room);
    const gutters = islet?.things.filter(({ model }) => model === 'dangles-gutter') ?? [];
    expect(gutters.length).toBe(DANGLES.falls.length);
    for (const { x, z } of gutters) expect(isleAt(DANGLES, x, z)).toBeDefined();
  });

  it('lets nobody walk off an edge', () => {
    const map = walk.with(
      openWays(SEA_MAP.ways, {
        bell: false,
        quests: [],
        puzzles: [],
        level: [bridge('first-sunny').id],
      }),
    );
    for (const { x, z, radius } of DANGLES.isles) {
      for (let i = 0; i < 24; i++) {
        const angle = (i / 24) * Math.PI * 2;
        let at = { x: x + Math.sin(angle) * radius * 0.86, z: z + Math.cos(angle) * radius * 0.86 };
        if (!map.fits(at.x, at.z)) continue;
        for (let k = 0; k < 60; k++) {
          at = map.step(at.x, at.z, at.x + Math.sin(angle) * 0.1, at.z + Math.cos(angle) * 0.1);
        }
        expect(map.fits(at.x, at.z)).toBe(true);
      }
    }
  });
});

it('reads only what a page may say', () => {
  expect(readDanglesRequest({ type: 'tug', at: 4 })).toEqual({ type: 'tug', at: 4 });
  expect(readDanglesRequest({ type: 'tug', at: Number.NaN })).toBeUndefined();
  expect(readDanglesRequest({ type: 'rise', at: 4 })).toBeUndefined();
  expect(readDanglesRequest(null)).toBeUndefined();
});
