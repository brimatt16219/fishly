import { BOSSES, HUNTS, INSIDE_ROOMS, NIGHT } from '@fishly/content';
import { type NightMessage, ROOM, watchName, watchPay } from '@fishly/shared';
import { eq } from 'drizzle-orm';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { huntRecords } from '../db/schema.ts';
import { type Page, TestPages, until } from './testPages.ts';

/** The Unquiet Night through real room connections: who sleeps, what they lose, and what a watch pays. */
const pages = new TestPages();
beforeAll(() => pages.open(), 30_000);
afterAll(() => pages.close());

const now = (): number => performance.now() / 1000;
interface Party {
  phase: string;
  until: number;
  watch: number;
  fish: number;
  week: number;
  sleepers: Map<string, number>;
}
const inside = (page: Page) =>
  page.server as unknown as {
    night: { parties: Party[] };
    hunts: {
      visits: {
        dream: object | undefined;
        run: {
          finish(won: boolean, now: number): void;
          isOver: boolean;
          credit(id: string, good: boolean): void;
          strength: number;
          pull?: { turn: number };
        };
        hunt: { id: string };
      }[];
    };
  };
const partyOf = (page: Page): Party | undefined =>
  inside(page).night.parties.find(({ sleepers }) => sleepers.has(page.id));
const last = <T extends NightMessage['type']>(page: Page, type: T) =>
  page.last<NightMessage>(ROOM.night, type) as Extract<NightMessage, { type: T }> | undefined;
const { pillow } = NIGHT;

/** Somebody who may lie down, before the pillow. */
async function dreamer(page: Page, xp = 900_000): Promise<void> {
  page.seat.host.gainXp(xp);
  for (const { id } of HUNTS.hunts.slice(0, 4)) {
    page.seat.hunts.push({
      hunt: id,
      met: 1,
      landings: 1,
      firstLanded: 1,
      company: 1,
      lastVisit: 'long ago',
      scoredWeek: 0,
    });
  }
  const [boss] = BOSSES;
  page.seat.bosses.push({ boss: boss?.id, wins: 1 } as (typeof page.seat.bosses)[number]);
  page.stand(pillow.x, pillow.z + 2.6);
}
const lie = async (page: Page): Promise<void> => {
  page.room.send(ROOM.night, { type: 'lie' });
  await until(() => partyOf(page) !== undefined, 'them to fall asleep');
};
/** The clock says that it is time for what comes next. */
const soon = (page: Page): void => {
  const party = partyOf(page);
  if (party) party.until = 0;
};
/** The next great fish comes, and ends as told. `helps`: who had a part in it. */
async function meet(page: Page, won: boolean, helps: Page[] = [page]): Promise<string> {
  const dreams = () => inside(page).hunts.visits.filter(({ dream }) => dream);
  soon(page);
  await until(() => partyOf(page)?.phase === 'fights', 'one to come');
  const mine = () => dreams().find(({ run }) => run && !run.isOver);
  await until(() => mine() !== undefined, 'it to be there');
  const one = mine();
  // A look at who is there, so that the run knows of them.
  await new Promise((resolve) => setTimeout(resolve, 120));
  for (const { seat } of helps) one?.run.credit(seat.playerId ?? seat.id, true);
  one?.run.finish(won, now());
  await until(() => partyOf(page)?.phase !== 'fights', 'it to be over');
  return one?.hunt.id ?? '';
}

let count = 0;
let a: Page;
let b: Page;
beforeEach(async () => {
  a = await pages.join(`night-${++count}-aaaa`);
  b = await pages.join(`night-${count}-bbbb`);
});
afterEach(async () => {
  await a.leave();
  await b.leave();
});

describe('lying down', () => {
  it('is for whoever has enough to dream of, before the pillow', async () => {
    const refused = async () => {
      const before = a.count(ROOM.night, 'refused');
      a.room.send(ROOM.night, { type: 'lie' });
      await until(() => a.count(ROOM.night, 'refused') > before, 'the refusal');
      return last(a, 'refused')?.problem;
    };
    expect(await refused()).toBe('away');
    a.stand(pillow.x, pillow.z + 2.6);
    expect(await refused()).toBe('level');
    a.seat.host.gainXp(900_000);
    expect(await refused()).toBe('few');
    await dreamer(a, 0);
    await lie(a);
    const { x, z } = a.seat.placed;
    const place = INSIDE_ROOMS.find(({ room }) => room.id === NIGHT.rooms[0])?.sea;
    expect(Math.hypot(x - (place?.x ?? 0), z - (place?.z ?? 0))).toBeCloseTo(14.6, 0);
    // Nothing else bites in there.
    const { options } = a.seat.host as unknown as {
      options: { waterAt: (x: number, z: number, from: object, power: number) => object };
    };
    expect(options.waterAt(place?.x ?? 0, place?.z ?? 0, { x, z }, 0.5)).toBeUndefined();
  });

  it('has two sleep in one dream while the first falls asleep, and later in another', async () => {
    await dreamer(a);
    await dreamer(b);
    await lie(a);
    await lie(b);
    expect(partyOf(b)).toBe(partyOf(a));
    await until(() => last(a, 'state')?.sleepers.length === 2, 'both to see each other');
    const c = await pages.join(`night-${count}-cccc`);
    await dreamer(c);
    soon(a);
    await until(() => partyOf(a)?.phase === 'between', 'the first watch');
    await lie(c);
    expect(partyOf(c)).not.toBe(partyOf(a));
    await c.leave();
    await until(() => inside(a).night.parties.length === 1, 'the empty dream to end');
  });
});

describe('a night', () => {
  it('goes on through both watches, pays each once a week, and leaves what it says', async () => {
    await dreamer(a);
    await lie(a);
    soon(a);
    await until(() => partyOf(a)?.phase === 'between', 'the first watch');
    const met: string[] = [];
    const { coins, xp } = watchPay(NIGHT, a.seat.host.level);
    const had = a.seat.bag.view().coins;
    for (let i = 0; i < NIGHT.watch; i++) met.push(await meet(a, true));
    await until(() => last(a, 'watch') !== undefined, 'the pay');
    expect(last(a, 'watch')).toMatchObject({ watch: 0, xp });
    expect(last(a, 'watch')?.coins).toBeGreaterThanOrEqual(coins);
    expect(a.seat.bag.view().coins).toBe(had + (last(a, 'watch')?.coins ?? 0));
    expect(partyOf(a)?.phase).toBe('rests');
    soon(a);
    await until(() => partyOf(a)?.watch === 1, 'the second watch');
    for (let i = 0; i < NIGHT.watch; i++) met.push(await meet(a, true));
    await until(() => last(a, 'watch')?.watch === 1, 'the second pay');
    expect(new Set(met).size).toBe(10);
    // The great fish themselves gave nothing: neither a fish nor a landing.
    expect(a.seat.bag.view().fish).toHaveLength(0);
    expect(a.seat.hunts.filter(({ landings }) => landings !== 1)).toHaveLength(0);
    soon(a);
    await until(() => last(a, 'woke')?.why === 'over', 'the morning');
    expect(a.seat.placed.x).toBeCloseTo(pillow.wakes.x);

    // The same week again, all of it, and nothing paid.
    const rich = a.seat.bag.view().coins;
    const paid = a.count(ROOM.night, 'watch');
    a.stand(pillow.x, pillow.z + 2.6);
    await lie(a);
    soon(a);
    await until(() => partyOf(a)?.phase === 'between', 'the first watch again');
    expect(partyOf(a)?.watch).toBe(0);
    for (let i = 0; i < NIGHT.watch; i++) await meet(a, true);
    await until(() => a.count(ROOM.night, 'watch') > paid, 'the watch');
    expect(last(a, 'watch')).toMatchObject({ coins: 0, xp: 0 });
    expect(a.seat.bag.view().coins).toBe(rich);

    const { playerId } = a;
    await a.leave();
    const rows = await pages.database.db
      .select()
      .from(huntRecords)
      .where(eq(huntRecords.playerId, playerId));
    const watches = rows.filter(({ huntId }) => NIGHT.watches.includes(huntId));
    expect(watches.map(({ landings }) => landings)).toEqual([1, 1]);
  }, 60_000);

  it('begins with the second watch for whoever slept through the first this week', async () => {
    await dreamer(a);
    await lie(a);
    const week = partyOf(a)?.week ?? 0;
    a.seat.hunts.push({
      hunt: 'night-watch-1',
      met: 1,
      landings: 1,
      firstLanded: 1,
      company: 1,
      lastVisit: watchName(week),
      scoredWeek: 0,
    });
    soon(a);
    await until(() => partyOf(a)?.phase === 'between', 'the watch');
    expect(partyOf(a)?.watch).toBe(1);
  });

  it('takes a flame from each for one that gets away, which comes again, and wakes them with the last', async () => {
    await dreamer(a);
    await lie(a);
    soon(a);
    await until(() => partyOf(a)?.phase === 'between', 'the first watch');
    const pulls = new Set<number | undefined>();
    const noted = () => {
      for (const { dream, run } of inside(a).hunts.visits) {
        if (dream && run) pulls.add(run.pull?.turn);
      }
    };
    const noting = setInterval(noted, 10);
    const first = await meet(a, false);
    const before = new Set(pulls);
    expect(partyOf(a)?.sleepers.get(a.id)).toBe(2);
    pulls.clear();
    expect(await meet(a, false)).toBe(first);
    clearInterval(noting);
    // The page would take a turn of the same number for the one it knows, minutes on.
    expect([...pulls].some((turn) => turn !== undefined && !before.has(turn))).toBe(true);
    soon(a);
    await until(() => partyOf(a)?.phase === 'fights', 'it again');
    await new Promise((resolve) => setTimeout(resolve, 120));
    inside(a)
      .hunts.visits.find(({ run }) => run && !run.isOver)
      ?.run.finish(false, now());
    await until(() => last(a, 'woke')?.why === 'flames', 'them to wake');
    expect(partyOf(a)).toBeUndefined();
    expect(a.seat.placed.x).toBeCloseTo(pillow.wakes.x);
    expect(last(a, 'watch')).toBeUndefined();
  }, 20_000);

  it('takes a flame from whoever slept while the other landed it', async () => {
    await dreamer(a);
    await dreamer(b);
    await lie(a);
    await lie(b);
    soon(a);
    await until(() => partyOf(a)?.phase === 'between', 'the first watch');
    await meet(a, true, [a]);
    expect(partyOf(a)?.sleepers.get(a.id)).toBe(3);
    expect(partyOf(a)?.sleepers.get(b.id)).toBe(2);
    await until(() => last(b, 'fish') !== undefined, 'word of it');
    expect(last(b, 'fish')).toMatchObject({ won: true, slept: true });
  }, 20_000);

  it('goes on without whoever goes out by the window, and stops nobody else’s hunts', async () => {
    await dreamer(a);
    await dreamer(b);
    await lie(a);
    await lie(b);
    soon(a);
    await until(() => partyOf(a)?.phase === 'between', 'the first watch');
    soon(a);
    await until(() => partyOf(a)?.phase === 'fights', 'one to come');
    const door = NIGHT.rooms[0]?.replace('unquiet-night', 'wake-up') ?? '';
    const sea = INSIDE_ROOMS.find(({ room }) => room.id === NIGHT.rooms[0])?.sea ?? { x: 0, z: 0 };
    b.stand(sea.x + 3, sea.z - 15.4);
    b.room.send(ROOM.door, { type: 'through', door, side: 'a' });
    await until(() => last(b, 'woke')?.why === 'left', 'them to wake');
    expect(b.seat.placed.x).toBeCloseTo(pillow.wakes.x);
    expect(partyOf(a)?.sleepers.size).toBe(1);
    // One of the world comes meanwhile.
    a.room.send(ROOM.clock, { hunt: 'yawnshell' });
    await until(
      () => inside(a).hunts.visits.some(({ dream, hunt }) => !dream && hunt.id === 'yawnshell'),
      'the great fish out in the world',
    );
    await a.leave();
    await until(() => inside(b).hunts.visits.every(({ dream }) => !dream), 'the dream to end');
  }, 20_000);
});
