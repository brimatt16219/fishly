import { HUNTS, type Hunt, SLEEPER, STRAYS } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import {
  BOT_SKILLS,
  HuntBot,
  type HuntMessage,
  headAt,
  ROOM,
  raySpot,
  strayAt,
  strayOver,
  stream,
  wayOf,
} from '@fishly/shared';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import type { Water } from '../fishing/FishingHost.ts';
import type { HuntState } from './HuntState.ts';
import type { Hunts } from './Hunts.ts';
import { islandSettings } from './IslandRoom.ts';
import { type Page, TestPages, until } from './testPages.ts';

/**
 * The Ash Flight, the Quarrel and Bergback through real room connections: that each comes by
 * itself, by what its design says, and what each gives. And the stray weathers.
 */
const pages = new TestPages();
const usual = islandSettings.content;
const of = (id: string): Hunt => HUNTS.hunts.find((one) => one.id === id) as Hunt;

beforeAll(async () => {
  const secrets = CONTENT.huntSecrets;
  const short = (id: string) => {
    const secret = secrets[id];
    return {
      ...secret,
      works: 1,
      pull: secret?.pull && { ...secret.pull, seconds: 8, lands: 0.5 },
    };
  };
  islandSettings.content = {
    ...CONTENT,
    // Its news a second before it, and few enough catches for a test.
    hunts: {
      ...HUNTS,
      clock: { ...HUNTS.clock, notice: 1 },
      hunts: HUNTS.hunts.map((hunt) =>
        hunt.id === 'the-quarrel' && hunt.begins.by === 'meter'
          ? { ...hunt, begins: { ...hunt.begins, catches: 2 } }
          : hunt,
      ),
    },
    huntSecrets: {
      ...secrets,
      'the-quarrel': short('the-quarrel'),
      bergback: short('bergback'),
      'one-outside': short('one-outside'),
    } as typeof secrets,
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
  a = await pages.join(`loud-${++count}-aaaa`);
  b = await pages.join(`loud-${count}-bbbb`);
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
const hostOf = (page: Page) =>
  page.seat.host as unknown as {
    options: {
      waterAt: (x: number, z: number, from: object, power: number) => Water | undefined;
    };
    hooked: object;
    cool(seconds: number): void;
    land(clean: boolean, quick: boolean): void;
  };
const strong = (page: Page): void => {
  page.seat.bag.gotGear('rod', 'hundredheat-rod');
  page.room.send(ROOM.fishing, { type: 'equip', rodId: 'hundredheat-rod' });
};

/** Lets a stand-in play until it is over. `each` moves it and does what a player would think of. */
async function play(page: Page, id: string, canHold: boolean, each: (state: HuntState) => unknown) {
  const bot = new HuntBot({
    hunt: of(id),
    rules: HUNTS,
    skill: BOT_SKILLS.sharp,
    random: stream(3, 'bot'),
    canHold,
  });
  let read = 0;
  let mood = '';
  let since = 0;
  const end = Date.now() + 80_000;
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
    // It says so if it goes over to another place, with its line in.
    if (each(state) === true) {
      for (const act of bot.letsGo(now)) page.room.send(ROOM.hunt, act);
    }
    if (state.mood !== mood) [mood, since] = [state.mood, now];
    const sees = { mood: state.mood, since: now - since, away: 7, reaches: true, turn: true };
    for (const act of bot.tick(now, sees)) page.room.send(ROOM.hunt, act);
  }
}

describe('the Ash Flight', () => {
  it('comes by itself after the third lullaby that is played to its end, and no sooner', async () => {
    const { state } = a.server;
    for (let night = 1; night <= 3; night++) {
      a.room.send(ROOM.clock, { hour: 9, paused: true });
      await until(() => state.hour > 8 && state.lullaby === 0, 'him to lie still');
      a.room.send(ROOM.clock, { hour: 4.1, paused: true });
      await until(() => Math.abs(state.hour - 4.1) < 0.01, 'him to stir');
      for (const [i, anvil] of SLEEPER.tune.entries()) {
        const spot = SLEEPER.anvils[anvil] ?? { x: 0, z: 0 };
        a.stand(spot.x, spot.z);
        a.room.send(ROOM.isle, { type: 'strike', anvil });
        await until(() => state.lullaby === i + 1, `stroke ${i + 1} of night ${night}`);
      }
      if (night < 3) {
        await new Promise((resolve) => setTimeout(resolve, 1200));
        expect(shown(a)).toBeUndefined();
      }
    }
    await until(() => shown(a) !== undefined, 'the news');
    expect(shown(a)?.says).toBe(of('ash-flight').words.news);
    await until(() => shown(a)?.mood === 'falls', 'the first of them');
  }, 30_000);

  it('gives one to a player and visit, stone if it took too long, and counts only a warm one', async () => {
    const { thing } = of('ash-flight');
    if (thing.kind !== 'flight') throw new Error('Another thing');
    a.room.send(ROOM.clock, { hunt: 'ash-flight' });
    await until(() => shown(a)?.mood === 'falls', 'it to come');
    const { run } = (hunts(a) as unknown as { visits: { run: { startedAt: number } }[] })
      .visits[0] ?? { run: { startedAt: 0 } };
    // As if they were all down.
    run.startedAt -= thing.glides + thing.follows;
    await until(() => (shown(a)?.count ?? 0) > 0, 'the rays');
    const land = async (page: Page, ray: number, seconds: number): Promise<void> => {
      const { x, z } = raySpot(thing, ray, shown(page)?.count ?? 1);
      page.stand(x, z - 5);
      page.room.send(ROOM.fishing, { type: 'cast', x, z: z - 5, facing: 0, power: 0.385 });
      await until(() => page.count(ROOM.fishing, 'bite') > 0, 'a bite', 4000);
      hostOf(page).cool(seconds);
      hostOf(page).land(false, false);
      await until(() => over(page) !== undefined, 'it to be told');
    };
    await land(a, 3, thing.cools - 1);
    await land(b, 9, thing.cools + 1);
    const fish = (page: Page) => page.seat.bag.view().fish.map(({ fishId }) => fishId);
    expect(fish(a)).toEqual(['light-sigh']);
    expect(fish(b)).toEqual([thing.stone]);
    expect(over(a)).toMatchObject({ part: 'lands', landings: 1 });
    expect(over(b)).toMatchObject({ part: 'cooled', landings: 0 });
    // Either way they have had theirs.
    const { x, z } = raySpot(thing, 6, shown(a)?.count ?? 1);
    for (const page of [a, b]) {
      expect(hunts(page).water(page.seat, x, z, performance.now() / 1000)).toBeUndefined();
    }
  }, 20_000);
});

describe('the Quarrel', () => {
  it('comes by itself once enough was landed out on the open sea', async () => {
    const { x, z } = wayOf(of('the-quarrel')).at(0);
    const water = hostOf(a).options.waterAt(x + 9, z, { x, z }, 0.5);
    expect(water?.area).toBe('open-sea');
    hunts(a).caught(a.seat, water?.area ?? '');
    expect(shown(a)).toBeUndefined();
    hunts(a).caught(a.seat, water?.area ?? '');
    await until(() => shown(a)?.mood === 'bickers', 'the two of them');
  });

  it('is landed by tiring both of them, and pays whoever only scolded', async () => {
    const { thing } = of('the-quarrel');
    if (thing.kind !== 'quarrel') throw new Error('Another thing');
    strong(a);
    const way = wayOf(of('the-quarrel'));
    const beside = (page: Page, state: HuntState, side: 0 | 1): void => {
      const at = way.at(state.along);
      const head = headAt(thing, at, side);
      page.stand(head.x + Math.sin(at.heading) * 6, head.z + Math.cos(at.heading) * 6);
    };
    const start = way.at(0);
    for (const page of [a, b]) page.stand(start.x + 6, start.z);
    a.room.send(ROOM.clock, { hunt: 'the-quarrel' });
    await until(() => shown(a)?.mood === 'bickers', 'them to come');
    let side: 0 | 1 = 0;
    let goneOver = 0;
    await Promise.all([
      play(a, 'the-quarrel', true, (state) => {
        const [left = 100, right = 100] = state.taken;
        const lags = side === 0 ? right - left : left - right;
        // Over to the other once that is well behind, or this one has nothing left.
        const goes =
          lags > ((side === 0 ? left : right) === 0 ? 0 : 14) && Date.now() - goneOver > 2500;
        if (goes) [side, goneOver] = [side === 0 ? 1 : 0, Date.now()];
        beside(a, state, side);
        return goes;
      }),
      play(b, 'the-quarrel', false, (state) => beside(b, state, 0)),
    ]);
    expect(over(a)).toMatchObject({ part: 'lands', hunt: 'the-quarrel', landings: 1 });
    expect(over(b)).toMatchObject({ part: 'helped', ...of('the-quarrel').pays.helped });
  }, 90_000);
});

describe('Bergback', () => {
  it('comes by itself as the wind gets up', async () => {
    a.room.send(ROOM.clock, { weather: 'clear' });
    await until(() => a.server.state.weather === 'clear', 'a clear sky');
    expect(shown(a)).toBeUndefined();
    a.room.send(ROOM.clock, { weather: 'wind' });
    await until(() => shown(a)?.mood === 'lumbers', 'it to come');
    expect(shown(a)?.says).toBe(of('bergback').words.news);
  });

  it('is landed by somebody alone, who throws an anchor over its back', async () => {
    strong(a);
    const { x, z } = wayOf(of('bergback')).at(0);
    a.stand(x + 8, z);
    a.room.send(ROOM.clock, { hunt: 'bergback' });
    await until(() => shown(a)?.mood === 'lumbers', 'it to come');
    a.room.send(ROOM.hunt, { type: 'cast' });
    await until(() => shown(a)?.lines === 1, 'the line to hold');
    // From one side it does not tire at all.
    await new Promise((resolve) => setTimeout(resolve, 1200));
    expect(shown(a)?.strength).toBe(1);
    await play(a, 'bergback', true, () => {});
    expect(over(a)).toMatchObject({ part: 'lands', hunt: 'bergback', landings: 1 });
  }, 90_000);
});

describe('the One Outside', () => {
  it('is led in by somebody alone, who sends the boat to its other side', async () => {
    strong(a);
    const way = wayOf(of('one-outside'));
    const beside = (along: number) => {
      const at = way.at(along);
      a.stand(at.x - Math.cos(at.heading) * 8, at.z + Math.sin(at.heading) * 8);
    };
    beside(0);
    a.room.send(ROOM.clock, { hunt: 'one-outside' });
    await until(() => shown(a)?.mood === 'follows', 'it to come');
    let last = 0;
    await play(a, 'one-outside', true, (state) => {
      // It comes along with whoever leads it.
      if (state.along - last > 4) {
        last = state.along;
        beside(last);
      }
    });
    expect(over(a)).toMatchObject({ part: 'lands', hunt: 'one-outside', landings: 1 });
  }, 90_000);
});

describe('a stray weather', () => {
  it('lends its sky to whoever casts under it, with two fish of its own and no luck', () => {
    const seconds = Date.now() / 1000;
    for (const stray of STRAYS.weathers) {
      const at = strayAt(STRAYS, stray, seconds);
      // Now and then two of them cross, and only the first of them lends its sky there.
      if (strayOver(STRAYS, at.x, at.z, seconds) !== stray) continue;
      const under = hostOf(a).options.waterAt(at.x, at.z, { x: at.x, z: at.z }, 0.5);
      expect(under?.borrowed).toMatchObject(stray.lends);
      expect(under?.visitors).toEqual(expect.arrayContaining([...stray.fish]));
      expect(under?.temporaryLuck).toBeUndefined();
      const beside = hostOf(a).options.waterAt(at.x + 24, at.z, { x: at.x, z: at.z }, 0.5);
      if (beside) expect(beside.visitors ?? []).not.toContain(stray.fish[0]);
    }
    expect(Math.abs(a.server.state.strays - seconds)).toBeLessThan(6);
  });
});
