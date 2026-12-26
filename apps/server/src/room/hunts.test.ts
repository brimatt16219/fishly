import { HUNTS, type Hunt } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import {
  BOT_SKILLS,
  HuntBot,
  type HuntMessage,
  type HuntMood,
  ROOM,
  stream,
  wayOf,
} from '@fishly/shared';
import { eq } from 'drizzle-orm';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { huntRecords } from '../db/schema.ts';
import type { HuntState } from './HuntState.ts';
import type { Hunts } from './Hunts.ts';
import { islandSettings } from './IslandRoom.ts';
import { type Page, TestPages, until } from './testPages.ts';

/** The hunts through real room connections, in seconds instead of minutes. */
const pages = new TestPages();
const usual = islandSettings.content;

const quick = (hunt: Hunt): Hunt =>
  hunt.thing.kind === 'yawn'
    ? {
        ...hunt,
        thing: { ...hunt.thing, sleeps: 3.5, soonest: 3, draws: 0.2, opens: 9, shuts: 0.2 },
      }
    : hunt;
const secrets = CONTENT.huntSecrets;
const shell = secrets.yawnshell;
if (!shell?.pull) throw new Error('Yawnshell does not pull');

beforeAll(async () => {
  islandSettings.content = {
    ...CONTENT,
    hunts: { ...HUNTS, hunts: HUNTS.hunts.map(quick) },
    huntSecrets: {
      ...secrets,
      ...Object.fromEntries(
        ['old-douse', 'stairgoer', 'nobodys-ship'].map((id) => {
          const secret = secrets[id];
          return [
            id,
            {
              ...secret,
              works: 1,
              pull: secret?.pull && { ...secret.pull, seconds: 5, lands: 0.5 },
            },
          ];
        }),
      ),
      yawnshell: { ...shell, works: 1, pull: { ...shell.pull, seconds: 9, lands: 0.5 } } as never,
    },
  };
  await pages.open();
}, 30_000);
afterAll(async () => {
  await pages.close();
  islandSettings.content = usual;
});

let count = 0;
let a: Page;
let b: Page;
beforeEach(async () => {
  a = await pages.join(`hunter-${++count}-aaaa`);
  b = await pages.join(`hunter-${count}-bbbb`);
});
afterEach(async () => {
  await a.leave();
  await b.leave();
});

const hunts = (page: Page): Hunts => (page.server as unknown as { hunts: Hunts }).hunts;
const shown = (page: Page): HuntState | undefined =>
  [...(page.room.state as { hunts: Map<string, HuntState> }).hunts.values()][0];
const heard = (page: Page): HuntMessage[] => (page.heard[ROOM.hunt] ?? []) as HuntMessage[];
const over = (page: Page) =>
  heard(page).find((message) => message.type === 'over') as
    | Extract<HuntMessage, { type: 'over' }>
    | undefined;
const call = async (page: Page, id: string): Promise<void> => {
  page.room.send(ROOM.clock, { hunt: id });
  await until(() => shown(page) !== undefined && shown(page)?.mood !== 'coming', `${id} to come`);
};
const strong = (page: Page): void => {
  page.seat.bag.gotGear('rod', 'lamplighter-rod');
  page.room.send(ROOM.fishing, { type: 'equip', rodId: 'lamplighter-rod' });
};
const SHELL = wayOf(HUNTS.hunts.find(({ id }) => id === 'yawnshell') as Hunt).at(0);

/** Lets a stand-in play a page's side of it until it is over for them. */
async function play(
  page: Page,
  seed: number,
  canHold = true,
  { id = 'yawnshell', each }: { id?: string; each?: (state: HuntState) => void } = {},
): Promise<void> {
  const hunt = islandSettings.content.hunts.hunts.find((one) => one.id === id) as Hunt;
  const skill = BOT_SKILLS.sharp;
  const bot = new HuntBot({ hunt, rules: HUNTS, skill, random: stream(seed, 'bot'), canHold });
  let read = 0;
  let mood: HuntMood | undefined;
  let since = 0;
  const end = Date.now() + 75_000;
  while (!over(page)) {
    if (Date.now() > end) throw new Error('It never ended');
    await new Promise((resolve) => setTimeout(resolve, 15));
    const now = performance.now() / 1000;
    const all = heard(page);
    for (; read < all.length; read++) {
      const one = all[read];
      if (one && ['path', 'line', 'fix', 'snapped'].includes(one.type)) bot.hear(one as never, now);
    }
    const state = shown(page);
    if (!state) continue;
    each?.(state);
    if (state.mood !== mood) [mood, since] = [state.mood, now];
    const sees = { mood: state.mood, since: now - since, away: 7, reaches: true };
    for (const act of bot.tick(now, sees)) page.room.send(ROOM.hunt, act);
  }
}

describe('a great fish that comes by', () => {
  it('is told of to the whole sea by where it is, and to those near by which it is', async () => {
    a.stand(SHELL.x, SHELL.z - 8);
    b.stand(0, 0);
    a.room.send(ROOM.clock, { hunt: 'yawnshell' });
    await until(() => shown(a) !== undefined && shown(b) !== undefined, 'the news');
    expect(shown(b)?.says).toContain('Coral Steps');
    await until(() => heard(a).some(({ type }) => type === 'near'), 'the near page to hear');
    expect(heard(b).some(({ type }) => type === 'near')).toBe(false);
    // Nothing that every page has says which one it is, let alone its fish.
    const all = JSON.stringify(b.room.state);
    for (const { id, name, fish } of HUNTS.hunts) {
      for (const word of [id, name, fish]) expect(all).not.toContain(`"${word}"`);
    }
  });

  it('gives everybody who pulled one of their own, and pays whoever yawned', async () => {
    for (const page of [a, b]) page.stand(SHELL.x, SHELL.z - 8);
    strong(a);
    await call(a, 'yawnshell');
    // They yawn first: whoever has done nothing by the time it is landed is told nothing at all.
    await until(() => shown(b)?.mood === 'sleeps', 'it to sleep');
    b.room.send(ROOM.hunt, { type: 'work' });
    await until(() => heard(b).some(({ type }) => type === 'worked'), 'the yawn to count');
    // Before it is held, a rod that is too weak hears so.
    await until(() => shown(b)?.mood === 'yawns', 'it to yawn');
    const no = await b.ask<{ reason: string }>(ROOM.hunt, { type: 'cast' }, 'refused');
    expect(no.reason).toContain('Yawning');
    const coins = b.seat.bag.coins;
    await Promise.all([play(a, 1), play(b, 2, false)]);
    expect(over(a)).toMatchObject({ part: 'lands', hunt: 'yawnshell', landings: 1, company: 2 });
    expect(over(b)).toMatchObject({ part: 'helped', landings: 0 });
    const { helped } = HUNTS.hunts.find(({ id }) => id === 'yawnshell')?.pays ?? {};
    expect(b.seat.bag.coins).toBe(coins + (helped?.coins ?? 0));
    const kept = a.seat.bag.view().fish.filter(({ fishId }) => fishId === 'yawnshell');
    expect(kept).toHaveLength(1);
    expect(a.count(ROOM.fishing, 'great')).toBe(1);
    // All of it is saved, with the visit.
    await a.server.saved();
    const rows = await pages.database.db
      .select()
      .from(huntRecords)
      .where(eq(huntRecords.playerId, a.playerId));
    expect(rows).toMatchObject([{ huntId: 'yawnshell', met: 1, landings: 1, company: 2 }]);
    const loaded = await pages.store.load(b.playerId);
    expect(loaded?.hunts).toMatchObject([{ hunt: 'yawnshell', met: 1, landings: 0 }]);
  }, 90_000);

  it('has a place for its fish in a bag that filled up meanwhile, and none is thrown at it with a full one', async () => {
    a.stand(SHELL.x, SHELL.z - 8);
    strong(a);
    await call(a, 'yawnshell');
    await until(() => shown(a)?.mood === 'yawns', 'it to yawn');
    a.room.send(ROOM.hunt, { type: 'cast' });
    await until(() => hunts(a).hasLine(a.id), 'the line to hold');
    // With a line on it they are as busy as with any fish on.
    expect(a.seat.host.busy).toBe(true);
    while (!a.seat.bag.full) a.land();
    const before = a.seat.bag.fishCount;
    const { visits } = hunts(a) as unknown as {
      visits: {
        run: { player(id: string): { pulled: number }; finish(won: boolean, at: number): void };
      }[];
    };
    const run = visits[0]?.run;
    if (run) {
      run.player(a.playerId).pulled = 5;
      run.finish(true, performance.now() / 1000);
    }
    await until(() => over(a) !== undefined, 'it to end');
    expect(a.seat.bag.fishCount).toBe(before + 1);
    expect(hunts(a).hasLine(a.id)).toBe(false);
    expect(a.seat.host.busy).toBe(false);
  });

  it('knows a player who left and came back while it is here', async () => {
    a.stand(SHELL.x, SHELL.z - 8);
    await call(a, 'yawnshell');
    await until(() => shown(a)?.mood === 'sleeps', 'it to sleep');
    a.room.send(ROOM.hunt, { type: 'work' });
    await until(() => a.count(ROOM.hunt, 'worked') > 0, 'the yawn to count');
    expect(a.server.state.players.get(a.id)?.pose).toBe('yawn');
    const { key } = a;
    await a.leave();
    a = await pages.join(key);
    a.stand(SHELL.x, SHELL.z - 8);
    b.room.send(ROOM.clock, { hunt: 'gone' });
    await until(() => over(a) !== undefined, 'it to go');
    expect(over(a)).toMatchObject({ part: 'gone' });
  });
});

describe('the lights that everybody lands for themselves', () => {
  /** Stands a page by the chain and throws in among it. */
  async function throwIn(page: Page): Promise<void> {
    const run = (
      hunts(page) as unknown as { visits: { run?: { at(): { x: number; z: number } } }[] }
    ).visits[0]?.run;
    // Two metres off its way, throwing across it.
    const { x, z } = run?.at() ?? { x: 0, z: 0 };
    page.stand(x, z - 2.5);
    page.room.send(ROOM.fishing, { type: 'cast', x, z: z - 2.5, facing: 0, power: 0 });
  }

  it('take the hook at once, are off the chain while they are on it, and back if they get away', async () => {
    await call(a, 'long-lantern');
    await until(async () => {
      await throwIn(a);
      await new Promise((resolve) => setTimeout(resolve, 60));
      return a.count(ROOM.fishing, 'fishing') > 0;
    }, 'a cast into the water');
    expect(a.last<{ habitat: string }>(ROOM.fishing, 'fishing')?.habitat).toBe('long-lantern');
    await until(() => a.count(ROOM.fishing, 'bite') > 0, 'a bite', 4000);
    await until(() => (shown(b)?.taken.length ?? 0) === 1, 'the light to go out for all');
    a.room.send(ROOM.fishing, { type: 'cancel' });
    await until(() => (shown(b)?.taken.length ?? 1) === 0, 'the light to be back');
  }, 20_000);

  it('are one to a player and visit, counted once, and leave the rest to the others', async () => {
    await call(a, 'long-lantern');
    const { visit } = (hunts(a) as unknown as { visits: { visit: string }[] }).visits[0] ?? {};
    const met = { id: 'long-lantern', visit: visit ?? '' };
    const save = (page: Page): void => {
      const { save: keep } = page.server as unknown as {
        save(id: string, change: object): void;
      };
      const fish = { fishId: 'long-lantern', grams: 5000, size: 'normal', value: 350, xp: 432 };
      keep.call(page.server, page.id, {
        type: 'catch',
        fish: { ...fish, clean: true, isNew: true },
        hunt: met,
      });
    };
    save(a);
    save(b);
    await a.server.saved();
    expect(a.seat.hunts).toMatchObject([{ met: 1, landings: 1 }]);
    // For them there is only the usual water now.
    const water = (page: Page) => {
      const run = (
        hunts(page) as unknown as { visits: { run: { at(): { x: number; z: number } } }[] }
      ).visits[0]?.run;
      const { x, z } = run?.at() ?? { x: 0, z: 0 };
      return hunts(page).water(page.seat, x, z, performance.now() / 1000);
    };
    expect(water(a)).toBeUndefined();
    const c = await pages.join('hunter-late-cccc');
    expect(water(c)).toMatchObject({ area: 'great-fish', habitat: 'long-lantern', lone: true });
    await c.leave();
    // And the database would not have it twice either, on whatever server.
    await expect(
      pages.store.huntHelped(
        a.playerId,
        { hunt: met.id, visit: met.visit, landed: false, company: 1 },
        { coins: 100, xp: 0 },
      ),
    ).rejects.toThrow(/already/);
  });
});

it('tells the notice board where the next ones are, and never what', async () => {
  const board = await a.ask<{ list: { where: string }[] }>(
    ROOM.hunt,
    { type: 'board' },
    'sightings',
  );
  // The clock stands still in tests: only what players and the weather bring is told of.
  const how = (one: object): string => ('full' in one ? 'full' : 'weather' in one ? 'weather' : '');
  expect(board.list.map(how)).toEqual([
    ...['full', 'full', 'weather', 'full', 'full', 'weather'],
    // Full rings of beasts, counted for the One Outside.
    'full',
  ]);
  for (const { name } of HUNTS.hunts) expect(JSON.stringify(board)).not.toContain(name);
});

describe('the hunts of the large places', () => {
  const of = (id: string): Hunt => HUNTS.hunts.find((one) => one.id === id) as Hunt;
  const sees = (page: Page, mood: HuntMood) => until(() => shown(page)?.mood === mood, mood);

  it('pay whoever knocks at the house and lands nobody, once', async () => {
    const { thing } = of('house-that-left');
    if (thing.kind !== 'windows') throw new Error('Another thing');
    a.stand(-305, -241);
    await call(a, 'house-that-left');
    expect(shown(a)?.level).toBe(35);
    await until(() => (shown(a)?.taken.length ?? 0) > 1, 'both sides to be lit');
    a.room.send(ROOM.hunt, { type: 'work' });
    await until(() => heard(a).some(({ type }) => type === 'worked'), 'the knock');
    // As if they had knocked before.
    const { visits } = hunts(a) as unknown as {
      visits: { run: { player(id: string): { worked: number } } }[];
    };
    const part = visits[0]?.run.player(a.playerId);
    if (part) part.worked = 5;
    const { coins } = a.seat.bag;
    a.room.send(ROOM.clock, { hunt: 'gone' });
    await until(() => over(a) !== undefined, 'it to go');
    expect(over(a)).toMatchObject({ part: 'gone', coins: of('house-that-left').pays.gone.coins });
    expect(a.seat.bag.coins).toBe(coins + of('house-that-left').pays.gone.coins);
  });

  it('let nobody hold Slowburn with a rod that lava does not take, and take their strokes', async () => {
    const { thing } = of('slowburn');
    if (thing.kind !== 'crust') throw new Error('Another thing');
    const [[x, z]] = thing.anvils;
    a.stand(x, z);
    strong(a);
    await call(a, 'slowburn');
    await sees(a, 'cools');
    for (let i = 0; i < 20 && shown(a)?.mood === 'cools'; i++) {
      a.room.send(ROOM.hunt, { type: 'work' });
      await new Promise((resolve) => setTimeout(resolve, 600));
    }
    await sees(a, 'glows');
    const no = await a.ask<{ reason: string }>(ROOM.hunt, { type: 'cast' }, 'refused');
    expect(no.reason).toBe(of('slowburn').words.weak);
  }, 30_000);
});

describe('the hunts of the first days', () => {
  const of = (id: string): Hunt => HUNTS.hunts.find((one) => one.id === id) as Hunt;
  const work = (page: Page) => page.room.send(ROOM.hunt, { type: 'work' });
  const both = async (id: string, each: (page: Page, state: HuntState) => void): Promise<void> => {
    const { coins } = b.seat.bag;
    await Promise.all([
      play(a, 1, true, { id, each: (state) => each(a, state) }),
      play(b, 2, false, { id, each: (state) => each(b, state) }),
    ]);
    // One landed it, and the other had a hand in it: each is paid once, in their own way.
    expect(over(a)).toMatchObject({ part: 'lands', hunt: id, landings: 1, company: 2 });
    expect(over(b)).toMatchObject({ part: 'helped', landings: 0 });
    expect(b.seat.bag.coins).toBe(coins + of(id).pays.helped.coins);
    expect(a.seat.bag.view().fish.filter(({ fishId }) => fishId === of(id).fish)).toHaveLength(1);
  };

  it('land Old Douse by the light that others keep up, and tell only those near by', async () => {
    const { thing } = of('old-douse');
    if (thing.kind !== 'lamps') throw new Error('Another thing');
    const [[x, z] = [0, 0], [otherX, otherZ] = [0, 0]] = thing.lamps;
    a.stand(x - 0.5, z);
    b.stand(otherX - 0.5, otherZ);
    await call(a, 'old-douse');
    expect(shown(a)?.tells).toBe(of('old-douse').tells);
    // In the dark there is nothing to hold.
    const no = await a.ask<{ reason: string }>(ROOM.hunt, { type: 'cast' }, 'refused');
    expect(no.reason).not.toBe('');
    let worked = 0;
    await both('old-douse', (page, { taken }) => {
      // Whoever has no rod for it lights the lamp beside them again and again.
      if (page !== b || taken.includes(1) || performance.now() - worked < 400) return;
      worked = performance.now();
      work(page);
    });
  }, 90_000);

  it('land the Stairgoer by running up beside it', async () => {
    strong(a);
    a.stand(140, 390);
    b.stand(140, 390);
    await call(a, 'stairgoer');
    const pools = new Set<number>();
    await both('stairgoer', (page, state) => {
      if (state.mood !== 'sits') return;
      pools.add(state.count);
      page.stand(state.x + 5, state.z);
    });
    expect([...pools].sort()).toEqual([0, 1, 2, 3]);
  }, 90_000);

  it("let Nobody's Ship take fright at a hook, and land it once it has been rung for", async () => {
    strong(a);
    const { x, z } = wayOf(of('nobodys-ship')).at(0);
    for (const page of [a, b]) page.stand(x + 9, z);
    await call(a, 'nobodys-ship');
    const fright = await a.ask<{ reason: string }>(ROOM.hunt, { type: 'cast' }, 'refused');
    expect(fright.reason).toContain('took fright');
    await until(() => shown(a)?.mood === 'under', 'it to dive');
    await both('nobodys-ship', (page, state) => page.stand(state.x + 9, state.z));
  }, 120_000);

  it('give each their own Odd Guest where it stands, and nothing where it is only seen', async () => {
    const { thing } = of('odd-guest');
    if (thing.kind !== 'guest') throw new Error('Another thing');
    const turn = thing.stops.findIndex(({ as }) => as === 'mirror');
    const [[seenX, seenZ] = [0, 0], [x, z] = [0, 0]] = thing.stops[turn]?.spots ?? [];
    await call(a, `odd-guest ${turn}`);
    expect(shown(a)?.says).toBe(thing.stops[turn]?.news);
    const water = (atX: number, atZ: number) =>
      hunts(a).water(a.seat, atX, atZ, performance.now() / 1000);
    expect(water(seenX, seenZ)).toBeUndefined();
    expect(water(x, z)).toMatchObject({ area: 'great-fish', habitat: 'odd-guest' });
  });
});
