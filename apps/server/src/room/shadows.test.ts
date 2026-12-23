import { CONTENT } from '@fishly/content/secret';
import { aheadOf, createRandom, shadowKind } from '@fishly/shared';
import { describe, expect, it } from 'vitest';
import { Shadows, type Walker } from './Shadows.ts';

const { shadows: rules, shadowOdds: odds, world } = CONTENT;
const place = { x: 0, z: 0, radius: 40 };
const FLIGHT = 0.6;
const TICK = 0.2;

/** The flats with a clock of its own, and players who walk as they are told. */
function flats(seed = 1) {
  const shadows = new Shadows(rules, odds, place, createRandom(seed));
  let now = 100;
  const walkers = new Map<string, Walker & { vx: number; vz: number }>();
  const run = (seconds: number, each?: () => void): void => {
    for (let s = 0; s < seconds - 1e-9; s += TICK) {
      now += TICK;
      for (const one of walkers.values()) {
        one.x += one.vx * TICK;
        one.z += one.vz * TICK;
      }
      shadows.tick(now, [...walkers.values()]);
      each?.();
    }
  };
  return {
    shadows,
    walkers,
    run,
    now: () => now,
    stand: (id: string, x: number, z: number) => walkers.set(id, { id, x, z, vx: 0, vz: 0 }),
    find: (id: number) => shadows.seen(now).find((one) => one.id === id),
    cast: (seat: string, x: number, z: number, bites = 4.6) => {
      const kind = shadows.tempt(seat, x, z, now, FLIGHT);
      shadows.thrown(seat, x, z, now, FLIGHT, bites);
      return kind?.id;
    },
  };
}

describe('the shadows of the flats', () => {
  it('are there while somebody is, more of them for more players, and never too many', () => {
    const { shadows, run, stand, walkers, now } = flats();
    run(1);
    expect(shadows.seen(now())).toHaveLength(0);
    stand('one', 0, 14);
    run(1);
    expect(shadows.seen(now())).toHaveLength(odds.count.least);
    for (let i = 0; i < 19; i++) stand(`more-${i}`, Math.sin(i) * 3, 14 + Math.cos(i) * 2);
    run(30);
    expect(shadows.seen(now())).toHaveLength(odds.count.most);
    walkers.clear();
    run(1);
    expect(shadows.seen(now())).toHaveLength(0);
    // Whoever still hears is told that they have gone.
    expect(shadows.news(now())?.gone.length).toBeGreaterThan(0);
  });

  it('keep to the water, go round what stands in it, and never jump', () => {
    const { shadows, run, stand, now } = flats(7);
    stand('one', 0, 14);
    run(1);
    const before = new Map<number, { x: number; z: number }>();
    run(240, () => {
      for (const { id, x, z, does } of shadows.seen(now())) {
        expect(Math.hypot(x, z)).toBeLessThan(rules.within + rules.flees.far * 1.4);
        if (does === 'swims') {
          for (const round of rules.avoid) {
            expect(Math.hypot(x - round.x, z - round.z)).toBeGreaterThan(round.radius - 0.05);
          }
        }
        const last = before.get(id);
        if (last) {
          expect(Math.hypot(x - last.x, z - last.z)).toBeLessThan(rules.flees.speed * TICK + 0.05);
        }
        before.set(id, { x, z });
      }
    });
  });

  it('flee from somebody running, keep off somebody walking, and forget who stands still', () => {
    for (const { id: kind, bolts, wary } of rules.kinds) {
      const { shadows, run, stand, walkers, find, now } = flats(3);
      const one = stand('one', 0, 0).get('one');
      if (!one) throw new Error('Nobody');
      run(1);
      const still = shadows.put(kind, 0, wary * 0.8, 1, now(), 60);
      run(2);
      expect(find(still), kind).toMatchObject({ does: 'swims', x: 0, z: wary * 0.8 });
      // Softly past, on the spot as it were: it moves off, and not in fright.
      one.vx = world.walkSpeed / 2;
      run(0.8);
      const shied = find(still);
      expect(shied?.does, kind).toBe('swims');
      expect(Math.hypot(shied?.x ?? 0, (shied?.z ?? 0) - wary * 0.8), kind).toBeGreaterThan(0.1);
      one.vx = 0;
      walkers.set('two', { id: 'two', x: 10, z: 0, vx: 0, vz: world.walkSpeed });
      run(1);
      const calm = shadows.put(kind, 10, (walkers.get('two')?.z ?? 0) + bolts * 0.9, 1, now(), 60);
      run(0.4);
      expect(find(calm)?.does, kind).toBe('flees');
    }
  });

  it('give one to a cast that lands ahead of it, which comes to the bobber and is gone at the bite', () => {
    const { shadows, run, stand, find, cast, now } = flats(5);
    stand('one', 0, 14);
    run(1);
    const kind = shadowKind(rules, 'leaf');
    const id = shadows.put('leaf', 20, -4, 0.6, now(), 60);
    const spot = aheadOf(kind, { x: 20, z: -4, heading: 0.6 });
    expect(cast('one', spot.x, spot.z)).toBe('leaf');
    run(FLIGHT + 3);
    const there = find(id);
    expect(there?.does).toBe('comes');
    expect(Math.hypot((there?.x ?? 0) - spot.x, (there?.z ?? 0) - spot.z)).toBeLessThan(
      kind.length,
    );
    shadows.bitten('one');
    expect(find(id)).toBeUndefined();
    expect(shadows.news(now())?.gone).toContain(id);
  });

  it('give one shadow to one player, whoever was first', () => {
    const { shadows, run, stand, cast, now } = flats(5);
    stand('one', 0, 14);
    run(1);
    // Alone, so that no other takes the second cast.
    for (const { id } of shadows.seen(now())) {
      (shadows as unknown as { shadows: Map<number, unknown> }).shadows.delete(id);
    }
    shadows.put('kite', 5, 0, 0, now(), 60);
    const spot = aheadOf(shadowKind(rules, 'kite'), { x: 5, z: 0, heading: 0 });
    expect(cast('one', spot.x, spot.z)).toBe('kite');
    expect(cast('two', spot.x, spot.z)).toBeUndefined();
    run(2);
    expect(cast('two', spot.x, spot.z)).toBeUndefined();
    // Let go by the first, it takes fright and is nobody's until it has calmed down.
    shadows.left('one', now());
    expect(shadows.seen(now()).find(({ kind }) => kind === 'kite')?.does).toBe('flees');
    expect(cast('two', spot.x, spot.z)).toBeUndefined();
  });

  it('take fright at a bobber on their heads, once it has landed', () => {
    const { shadows, run, stand, find, cast, now } = flats(5);
    stand('one', 0, 14);
    run(1);
    const id = shadows.put('leaf', 20, -4, 0, now(), 60);
    cast('one', 20, -3.6);
    expect(find(id)?.does).toBe('swims');
    run(FLIGHT + TICK);
    expect(find(id)?.does).toBe('flees');
  });

  it('say nothing of any fish: an outline, a place and a way are all that is ever sent', () => {
    const { shadows, run, stand, cast, now } = flats(9);
    stand('one', 0, 14);
    run(1);
    const at = shadows.seen(now())[0];
    if (!at) throw new Error('No shadow');
    const spot = aheadOf(shadowKind(rules, at.kind), at);
    const said = [shadows.all(now())];
    cast('one', spot.x, spot.z);
    run(20, () => {
      const news = shadows.news(now());
      if (news) said.push(news);
    });
    expect(said.length).toBeGreaterThan(5);
    const text = JSON.stringify(said);
    for (const { id, name, rarity } of CONTENT.fish) {
      for (const word of [id, name, `"${rarity}"`]) expect(text).not.toContain(word);
    }
    const known = ['does', 'id', 'kind', 'takes', 'toX', 'toZ', 'x', 'z'];
    for (const { moves } of said) {
      for (const move of moves) expect(Object.keys(move).sort()).toEqual(known);
    }
  });

  it('cost little to tell of: twenty players hear a few hundred bytes a second each', () => {
    const { shadows, run, stand, now } = flats(11);
    for (let i = 0; i < 20; i++) stand(`p${i}`, Math.sin(i) * 9, Math.cos(i) * 9);
    run(5);
    shadows.news(now());
    let bytes = 0;
    run(60, () => {
      const news = shadows.news(now());
      if (news) bytes += JSON.stringify(news).length;
    });
    expect(bytes / 60).toBeLessThan(900);
  });
});
