import { HALF_MADE, LONG_BENCH } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { HALF_RECORD, type MidwayMessage, type QuestRecord, RIBBON_RECORD } from '@fishly/shared';
import { eq } from 'drizzle-orm';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { type OpenDatabase, openDatabase } from '../db/database.ts';
import { woodStages } from '../db/schema.ts';
import type { Around } from './around.ts';
import { HalfMade } from './HalfMade.ts';
import type { Seat } from './IslandRoom.ts';

const { stations, works, work, aDay, thanks, bowl, ribbon } = HALF_MADE;
const HOUR = 3_600_000;
const [plank, rope, pot] = stations;

interface Fish {
  id: string;
  fishId: string;
  favourite: boolean;
}
interface Options {
  given?: string[];
  stock?: Record<string, number>;
  pay?: { coins: number; xp: number };
}

/** As much of a player as the island asks for. */
function player(id: string, bag: Fish[] = [], parts: Record<string, number> = {}) {
  const got = { coins: 0, xp: 0 };
  const seat = {
    id,
    placed: { x: 0, z: 0, facing: 0 },
    host: {
      gainXp: (xp: number) => {
        got.xp += xp;
      },
    },
    bag: {
      get list() {
        return [...bag];
      },
      pouch: {
        count: (part: string) => parts[part] ?? 0,
        take: (stock: Record<string, number>) => {
          for (const [part, count] of Object.entries(stock)) {
            parts[part] = (parts[part] ?? 0) - count;
          }
        },
      },
      handOver: (ids: string[]) => {
        for (const gone of ids) {
          const at = bag.findIndex((one) => one.id === gone);
          bag.splice(at, 1);
        }
      },
      refund: (coins: number) => {
        got.coins += coins;
      },
      keep: ({ bait }: { bait: object }) => ({ coins: 0, bait }),
    },
  } as unknown as Seat;
  const stand = (at: { x: number; z: number } | undefined) =>
    Object.assign(seat.placed, { x: at?.x ?? 0, z: at?.z ?? 0 });
  return { seat, bag, parts, got, stand };
}

const now = { ms: Date.UTC(2026, 11, 27, 9), hour: 12 };

function room(players: readonly { seat: Seat }[], db?: object) {
  const said: { to: string; message: MidwayMessage }[] = [];
  const writes: { record: QuestRecord; options: Options }[] = [];
  const built: number[] = [];
  const store = {
    setQuest: (_: string, record: QuestRecord, options: Options) =>
      writes.push({ record, options }),
    caughtBait: () => undefined,
  };
  const around = {
    content: CONTENT,
    store: db && { db },
    seats: () => players.map(({ seat }) => seat),
    isTrading: () => false,
    bagChanged: () => undefined,
    send: (to: Seat, _: string, message: MidwayMessage) => said.push({ to: to.id, message }),
    write: (_: Seat, run: (to: typeof store, who: string) => void) => run(store, 'who'),
  } as unknown as Around;
  const half = new HalfMade(around, HALF_MADE, {
    now: () => now.ms,
    hour: () => now.hour,
    radius: 34,
    isOut: () => true,
    built: (_, strokes) => built.push(strokes),
  });
  for (const { seat } of players) half.arrived(seat);
  return { half, said, writes, built };
}

const dace = (id: string): Fish => ({ id, fishId: 'rough-draft', favourite: false });

beforeEach(() => {
  now.ms = Date.UTC(2026, 11, 27, 9);
  now.hour = 12;
});

describe('laying something down on the Half-Made Island', () => {
  it('takes one part or one fish at its own place, and counts it for everybody', () => {
    const a = player('a', [dace('f1'), dace('f2')], { 'sea-oak': 2 });
    const { half, said, writes, built } = room([a]);
    a.stand(plank);
    expect(half.build(a.seat, 'pot', 'f1')).toBe('away');
    expect(half.build(a.seat, 'plank')).toBeUndefined();
    expect(a.parts['sea-oak']).toBe(1);
    a.stand(rope);
    expect(half.build(a.seat, 'rope')).toBe('spare');
    a.stand(pot);
    expect(half.build(a.seat, 'pot', 'f1')).toBeUndefined();
    expect(half.build(a.seat, 'pot', 'f1')).toBe('spare');
    expect(a.bag.map(({ id }) => id)).toEqual(['f2']);
    expect(half.state.stage.given).toBe(HALF_MADE.worth.part + 1);
    expect(built).toEqual([HALF_MADE.worth.part, 1]);
    expect(writes.map(({ options }) => [options.stock, options.given])).toEqual([
      [{ 'sea-oak': 1 }, undefined],
      [undefined, ['f1']],
    ]);
    expect(said.at(-1)?.message).toMatchObject({ type: 'half', stage: { given: 3 } });
  });

  it('takes no favourite and nothing rare, whatever the page asks', () => {
    const bag = [
      { ...dace('loved'), favourite: true },
      { id: 'gold', fishId: 'finishing-touch', favourite: false },
    ];
    const a = player('a', bag);
    const { half } = room([a]);
    a.stand(pot);
    expect(half.build(a.seat, 'pot', 'loved')).toBe('spare');
    expect(half.build(a.seat, 'pot', 'gold')).toBe('spare');
    expect(half.build(a.seat, 'pot', 'nobody')).toBe('spare');
    expect(half.build(a.seat, 'pot')).toBe('spare');
    expect(a.bag).toHaveLength(2);
  });

  it('asks for a dozen strokes a day, pays the bowl once, and begins again tomorrow', () => {
    const a = player(
      'a',
      Array.from({ length: 40 }, (_, i) => dace(`f${i}`)),
    );
    const { half, writes } = room([a]);
    a.stand(pot);
    for (let i = 0; i < aDay; i++) expect(half.build(a.seat, 'pot', a.bag[0]?.id)).toBeUndefined();
    expect(a.got.coins).toBe(bowl.coins);
    expect(half.build(a.seat, 'pot', a.bag[0]?.id)).toBe('enough');
    expect(a.bag).toHaveLength(40 - aDay);
    // Coming back, by another room, does not begin the day anew.
    const saved = writes.at(-1)?.record;
    expect(saved?.quest).toBe(HALF_RECORD);
    half.left(a.seat);
    half.arrived(a.seat, saved ? [saved] : []);
    expect(half.build(a.seat, 'pot', a.bag[0]?.id)).toBe('enough');
    now.ms += 24 * HOUR;
    for (let i = 0; i < aDay; i++) expect(half.build(a.seat, 'pot', a.bag[0]?.id)).toBeUndefined();
    expect(a.got.coins).toBe(bowl.coins * 2 + (thanks[0]?.coins ?? 0));
    // Every write has a count above the one before, so that none is ever paid twice.
    const counts = writes.map(({ record }) => record.count);
    expect(counts).toEqual([...new Set(counts)].sort((x, y) => x - y));
    expect(writes.reduce((sum, { options }) => sum + (options.pay?.coins ?? 0), 0)).toBe(
      a.got.coins,
    );
  });
});

describe('a finished work', () => {
  it('has a ribbon for each who comes, once, and is not there before it is done', () => {
    const [a, b] = [player('a'), player('b')];
    const { half, said, writes } = room([a, b]);
    a.stand(works[0]?.goes);
    half.tick();
    expect(writes).toEqual([]);
    half.force(1);
    half.tick();
    half.tick();
    expect(writes).toHaveLength(1);
    expect(writes[0]?.record).toMatchObject({ quest: RIBBON_RECORD, found: ['far-light'] });
    expect(a.got.coins).toBe(ribbon.coins);
    expect(b.got.coins).toBe(0);
    expect(said.filter(({ message }) => message.type === 'ribbon').map(({ to }) => to)).toEqual([
      'a',
    ]);
    // The bench has a ribbon wherever one walks up to it.
    half.force(2);
    b.stand(LONG_BENCH[3]);
    half.tick();
    expect(writes.at(-1)?.record.found).toEqual(['long-bench']);
    expect(half.isFinished('long-bench')).toBe(true);
  });

  it('helps where it stands: the light by night, and the bench at any hour', () => {
    const { half } = room([]);
    const light = works[0]?.goes ?? { x: 0, z: 0 };
    half.force(0);
    now.hour = 23;
    expect(half.wait(light)).toBeUndefined();
    half.force(2);
    expect(half.wait(light)).toBe(works[0]?.helps.wait);
    now.hour = 12;
    expect(half.wait(light)).toBeUndefined();
    expect(half.wait(LONG_BENCH[20] ?? light)).toBe(works[1]?.helps.wait);
  });

  it('lets the building go on when there is no plan: gifts are never refused for that', () => {
    const a = player('a', [dace('f1')]);
    const { half } = room([a]);
    half.force(works.length);
    a.stand(pot);
    expect(half.build(a.seat, 'pot', 'f1')).toBeUndefined();
    expect(half.state.finished).toBe(works.length);
  });
});

describe('several rooms on several servers', () => {
  let one: OpenDatabase;
  beforeAll(async () => {
    one = await openDatabase();
  }, 30_000);
  beforeEach(() => one.db.delete(woodStages));
  afterAll(() => one.close());

  it('give to one number, and each tells its own players when a work is finished', async () => {
    // Two servers have a connection each, and so a count of their own.
    const other = new Proxy(one.db, {});
    const [a, b] = [player('a', [], { 'sea-oak': 50 }), player('b', [], { 'sea-oak': 50 })];
    const here = room([a], one.db);
    const there = room([b], other);
    const turn = async () => {
      here.half.tick();
      there.half.tick();
      await new Promise((done) => setTimeout(done, 150));
      now.ms += 16_000;
    };
    now.ms = Date.now();
    // Before the number has been read, nobody is told anything.
    here.half.greet(a.seat);
    expect(here.said).toEqual([]);
    await turn();
    await turn();
    expect(here.said[0]?.message).toMatchObject({ type: 'half', finished: 0, mine: 0 });
    a.stand(plank);
    b.stand(plank);
    for (let i = 0; i < 3; i++) {
      here.half.build(a.seat, 'plank');
      there.half.build(b.seat, 'plank');
    }
    await turn();
    await turn();
    await turn();
    expect(here.half.state.stage.given).toBe(6 * HALF_MADE.worth.part);
    expect(there.half.state.stage.given).toBe(6 * HALF_MADE.worth.part);
    await one.db
      .update(woodStages)
      .set({ beganAt: new Date(Date.now() - work.lasts.most * HOUR) })
      .where(eq(woodStages.of, 'half-works'));
    await turn();
    await turn();
    await turn();
    expect(here.half.state.finished).toBe(1);
    expect(there.half.state).toMatchObject({ finished: 1, stage: { given: 0 } });
    expect(there.said.at(-1)?.message).toMatchObject({ type: 'half', finished: 1 });
  }, 20_000);
});
