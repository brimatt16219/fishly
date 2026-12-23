import { BAITS, BOATS, DAWDLER, FISH, RAFTMARKET, SEA } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import { DawdlerRound, gapBeside, hitchedAt } from './dawdler.ts';
import {
  berthOf,
  hitchCode,
  raftAt,
  raftWater,
  readHitch,
  readSwapRequest,
  stayAt,
  wantOf,
  whyNoSwap,
} from './raftmarket.ts';
import { saleValue } from './reward.ts';
import { deckHeight, fitsDeck, nearestDeck, SeaMap, toSea, walkDeck } from './sail.ts';
import { WalkMap } from './walk.ts';
import { averageGrams } from './weight.ts';

const { berths, staySeconds, body, people, swaps } = RAFTMARKET;
const DAY = 86_400;

describe('where Raftmarket is', () => {
  it('follows from the time alone, a stay at a time, and the next is known', () => {
    const noon = 1_800_000_000_000;
    const { number, left } = stayAt(RAFTMARKET, noon);
    expect(left).toBeGreaterThan(0);
    expect(left).toBeLessThanOrEqual(staySeconds);
    expect(stayAt(RAFTMARKET, noon + left * 1000 - 10).number).toBe(number);
    expect(stayAt(RAFTMARKET, noon + left * 1000 + 10).number).toBe(number + 1);
    expect(berthOf(RAFTMARKET, number + 1)).toBe(
      berths[(berths.indexOf(berthOf(RAFTMARKET, number)) + 1) % berths.length],
    );
  });

  it('is not always the same for somebody who comes at the same hour every day', () => {
    const met = new Set(
      Array.from({ length: berths.length }, (_, day) =>
        berthOf(RAFTMARKET, stayAt(RAFTMARKET, (day * DAY + 68_400) * 1000).number),
      ),
    );
    expect(met.size).toBe(berths.length);
  });

  it('keeps every berth clear of the land, the docks, the mist and the round of the Dawdler', () => {
    const round = new DawdlerRound(DAWDLER);
    const steps = Array.from({ length: 1440 }, (_, i) => round.at((i * round.seconds) / 1440));
    for (const berth of berths) {
      const away = ({ x, z }: { x: number; z: number }) => Math.hypot(x - berth.x, z - berth.z);
      for (const place of SEA.places) {
        // Its own reach, and a boat between it and the shore.
        expect(away(place) - place.radius, `${berth.id} ${place.id}`).toBeGreaterThan(
          RAFTMARKET.radius + 10,
        );
      }
      for (const dock of CONTENT.boatDocks) {
        for (const mooring of dock.moorings) {
          expect(away(mooring), `${berth.id} ${dock.name}`).toBeGreaterThan(RAFTMARKET.radius + 20);
        }
      }
      // Both with boats tied up to them.
      expect(Math.min(...steps.map(away)), berth.id).toBeGreaterThan(48);
      for (const mist of SEA.mists) {
        const place = SEA.places.find(({ id }) => id === mist.place);
        if (place) expect(away(place), berth.id).toBeGreaterThan(mist.edge + 30);
      }
      expect(Math.hypot(berth.x, berth.z)).toBeLessThan(SEA.reach - 60);
    }
  });

  it('has room for every boat at every spot, clear of its side and of the land', () => {
    const [map] = CONTENT.maps;
    if (!map) throw new Error('No map');
    const sea = new SeaMap(map, new WalkMap(map));
    berths.forEach((_, stay) => {
      const at = raftAt(RAFTMARKET, stay);
      for (const boat of BOATS) {
        for (const spot of [0, 1]) {
          const lies = hitchedAt(RAFTMARKET, at, boat, spot);
          const gap = gapBeside(RAFTMARKET, at, boat, lies);
          expect(gap).toBeGreaterThan(-0.01);
          expect(gap).toBeLessThan(RAFTMARKET.climb);
          expect(sea.clearance(boat, lies), `${boat.id} ${stay}`).toBeGreaterThan(0);
        }
      }
    });
  });
});

describe('on the rafts', () => {
  /** Every spot that can be walked to from the front stage. */
  const reached = (() => {
    const grid = 0.2;
    const start = nearestDeck(body, { x: 0.4, z: 5.4 });
    const seen = new Map<string, { x: number; z: number }>();
    const open = [{ i: 0, j: 0 }];
    const at = ({ i, j }: { i: number; j: number }) => ({
      x: start.x + i * grid,
      z: start.z + j * grid,
    });
    seen.set('0 0', at({ i: 0, j: 0 }));
    for (let next = open.pop(); next; next = open.pop()) {
      for (const [di, dj] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ] as const) {
        const there = { i: next.i + di, j: next.j + dj };
        const key = `${there.i} ${there.j}`;
        if (seen.has(key)) continue;
        const [from, to] = [at(next), at(there)];
        const got = walkDeck(body, from, to);
        if (Math.hypot(got.x - to.x, got.z - to.z) > 0.01) continue;
        seen.set(key, to);
        open.push(there);
      }
    }
    return [...seen.values()];
  })();
  const near = (x: number, z: number, reach: number) =>
    reached.some((spot) => Math.hypot(spot.x - x, spot.z - z) <= reach);

  it('can be walked all over: to every raft, every person, the bell and all three stages', () => {
    for (const [x0, z0, x1, z1] of body.deck) {
      expect(near((x0 + x1) / 2, (z0 + z1) / 2, 2), `${x0} ${z0}`).toBe(true);
    }
    for (const { id, x, z, reach } of people) expect(near(x, z, reach - 0.3), id).toBe(true);
    const { bell } = RAFTMARKET;
    expect(near(bell.x, bell.z, bell.reach - 0.3)).toBe(true);
    const stages = body.deck.filter((piece) => piece[4] <= RAFTMARKET.ledge);
    expect(stages).toHaveLength(3);
    expect(fitsDeck(body, body.helm.x, body.helm.z)).toBe(true);
  });

  it('is crossed from raft to raft anywhere along their sides, not by the planks alone', () => {
    for (const [from, to] of [
      [
        { x: 2.6, z: 3 },
        { x: 3.8, z: 3 },
      ],
      [
        { x: -1.9, z: 2.3 },
        { x: -3, z: 0.4 },
      ],
      [
        { x: 0, z: -1.6 },
        { x: 0, z: -2.6 },
      ],
      [
        { x: 6.8, z: -1.4 },
        { x: 6.8, z: -0.4 },
      ],
      [
        { x: -4.4, z: -1.8 },
        { x: -4.4, z: -0.8 },
      ],
    ] as const) {
      let at: { x: number; z: number } = from;
      for (let i = 1; i <= 20; i++) {
        const step = {
          x: from.x + ((to.x - from.x) * i) / 20,
          z: from.z + ((to.z - from.z) * i) / 20,
        };
        at = walkDeck(body, at, step);
      }
      expect(Math.hypot(at.x - to.x, at.z - to.z), `${from.x} ${from.z}`).toBeLessThan(0.05);
    }
  });

  it('has its own water round it and in the well, and none under its boards', () => {
    const at = raftAt(RAFTMARKET, 3);
    const water = (x: number, z: number) => raftWater(RAFTMARKET, at, toSea(at, x, z));
    expect(water(0.4, 1.7)).toBe('shade');
    expect(water(0, 8)).toBe('shade');
    expect(water(-5, -4)).toBe('boards');
    expect(water(0, RAFTMARKET.shade + 1)).toBeUndefined();
    expect(deckHeight(body, 0.4, 1.7)).toBeUndefined();
  });
});

describe('the stalls', () => {
  const worth = (fishId: string): number => {
    const fish = FISH.find(({ id }) => id === fishId);
    if (!fish) throw new Error(`No ${fishId}`);
    return saleValue(fish.pricePerKg, averageGrams(fish, CONTENT.rules), CONTENT.rules);
  };

  it('ask about as much for bait as it costs, so that nothing is made by going round', () => {
    for (const swap of swaps) {
      const bait = BAITS.find(({ id }) => id === swap.gives.id);
      if (!bait) continue;
      const price = bait.price * (swap.gives.count ?? 1);
      for (const want of swap.wants) {
        const paid = worth(want.fish) * want.count;
        expect(paid / price, `${swap.id} ${want.fish}`).toBeGreaterThan(0.95);
        expect(paid / price, `${swap.id} ${want.fish}`).toBeLessThan(1.35);
      }
    }
  });

  it('give nothing that anybody pays coins for', () => {
    // Bait is never bought back, and a bobber or a decoration has no price at all.
    for (const { gives } of swaps) expect(['bait', 'bobber', 'decor']).toContain(gives.kind);
  });

  it('want something else at the next berth, and in the end each of their list', () => {
    for (const swap of swaps) {
      expect(wantOf(swap, 5)).not.toBe(wantOf(swap, 6));
      const met = new Set(Array.from({ length: swap.wants.length }, (_, i) => wantOf(swap, i)));
      expect(met.size).toBe(swap.wants.length);
    }
  });

  it('say why not: too few fish, one already, or a full box', () => {
    const swapOf = (id: string) => {
      const swap = swaps.find((one) => one.id === id);
      if (!swap) throw new Error(`No ${id}`);
      return swap;
    };
    const player = { carries: () => 12, owns: () => false, roomFor: () => 99 };
    expect(whyNoSwap(swapOf('minnows'), 0, player)).toBeUndefined();
    expect(whyNoSwap(swapOf('minnows'), 0, { ...player, carries: () => 3 })).toBe('fish');
    expect(whyNoSwap(swapOf('minnows'), 0, { ...player, roomFor: () => 8 })).toBe('full');
    expect(whyNoSwap(swapOf('teapot'), 0, { ...player, owns: () => true })).toBe('owned');
    // A decoration can be had again and again.
    expect(whyNoSwap(swapOf('knot'), 0, { ...player, owns: () => true })).toBeUndefined();
  });

  it('are asked in a plain way', () => {
    expect(readSwapRequest({ swap: 'knot', stay: 9 })).toEqual({ swap: 'knot', stay: 9 });
    for (const bad of [
      null,
      {},
      { swap: 'knot' },
      { swap: 4, stay: 9 },
      { swap: 'a b', stay: 9 },
    ]) {
      expect(readSwapRequest(bad)).toBeUndefined();
    }
  });
});

it('says in one number what a boat is tied up to, and where', () => {
  for (const carrier of [0, 1]) {
    for (const spot of [0, 5]) {
      expect(readHitch(hitchCode(carrier, spot))).toEqual({ carrier, spot });
    }
  }
  expect(readHitch(0)).toBeUndefined();
});
