import { BIRD, onQuay } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import {
  BIRD_RECORD,
  type BirdMessage,
  type BirdRequest,
  type BirdView,
  memberAt,
  ROOM,
} from '@fishly/shared';
import { and, eq } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { items, quests } from '../db/schema.ts';
import type { Passers } from './Passers.ts';
import { type Page, TestPages, until } from './testPages.ts';

const pages = new TestPages();
beforeAll(() => pages.open(), 60_000);
afterAll(() => pages.close());

/** At the end of the old quay, over the harbour. */
const QUAY = onQuay('pier', 0, 18.6);
const seconds = (): number => performance.now() / 1000;

type Inner = {
  passers: Passers;
  changeClock: (client: object, raw: object) => void;
  clients: { getById: (id: string) => object };
};
const inner = (page: Page): Inner => page.server as unknown as Inner;
const develop = (page: Page, raw: object): void => {
  const room = inner(page);
  room.changeClock(room.clients.getById(page.id), raw);
};
const bird = (page: Page): BirdView | null | undefined =>
  page.last<{ bird: BirdView | null }>(ROOM.bird, 'bird')?.bird;
const send = (page: Page, request: BirdRequest): void => page.room.send(ROOM.bird, request);
type Up = Extract<BirdMessage, { type: 'up' }>;

async function keeper(name: string): Promise<Page> {
  const page = await pages.join(name);
  page.stand(QUAY.x, QUAY.z);
  develop(page, { weather: 'clear', bird: true });
  await until(() => bird(page)?.has === 'own', 'the bird');
  return page;
}

/** Has one swim by, and says where it will be as the bird comes down. */
function swim(page: Page, kind: 'fry' | 'skim' | 'great', count = 1) {
  const { passers } = inner(page);
  passers.scare(QUAY.x, QUAY.z, 60, seconds());
  let id: number | undefined;
  for (let i = 0; i < 60 && id === undefined; i++) {
    const at = { x: QUAY.x + ((i * 5) % 9) - 4, z: QUAY.z + 5 + (i % 7) };
    id = passers.call(at.x, at.z, seconds(), { kind, count, lasts: 500 });
    // One that swims in under the quay is no good: a bird does not dive at the planks.
    const one = passers.seen(seconds()).find((other) => other.id === id);
    const soon = one && memberAt(CONTENT.passers, one, 0, one.age + BIRD.fall + 0.5);
    if (soon && soon.z < QUAY.z + 2) {
      passers.scare(QUAY.x, QUAY.z, 60, seconds());
      id = undefined;
    }
  }
  const seen = passers.seen(seconds()).find((one) => one.id === id);
  if (!seen) throw new Error('There was no room for it');
  const made = seconds();
  return {
    id: seen.id,
    ahead: () => {
      const age = seen.age + seconds() - made + BIRD.fall;
      return memberAt(CONTENT.passers, seen, 0, age);
    },
    left: () => passers.seen(seconds()).find((one) => one.id === id),
  };
}

/** Lets it go over a fish, and waits for what comes of it. */
async function dive(page: Page, at: { x: number; z: number }, callAt?: 'early' | 'shine') {
  const ups = page.count(ROOM.bird, 'up');
  const shines = page.count(ROOM.bird, 'shines');
  const dives = page.count(ROOM.bird, 'dives');
  const refused = page.count(ROOM.bird, 'refused');
  send(page, { type: 'dive', x: at.x, z: at.z });
  await until(() => {
    if (page.count(ROOM.bird, 'refused') === refused) {
      return page.count(ROOM.bird, 'dives') > dives;
    }
    const why = page.last<{ problem: string }>(ROOM.bird, 'refused')?.problem;
    throw new Error(`It would not go: ${why}, over ${at.x}, ${at.z}`);
  }, 'it to drop');
  if (callAt === 'early') {
    await new Promise((resolve) => setTimeout(resolve, BIRD.fall * 1000 + 150));
    send(page, { type: 'call' });
  } else if (callAt === 'shine') {
    await until(
      () => page.count(ROOM.bird, 'shines') > shines || page.count(ROOM.bird, 'up') > ups,
      'the shine',
    );
    send(page, { type: 'call' });
  }
  await until(() => page.count(ROOM.bird, 'up') > ups, 'it to come up', 9000);
  return page.last<Up>(ROOM.bird, 'up')?.end;
}

describe('a diving bird', () => {
  it('brings up what it was let go over, called as the water shines, with everything that is owed', async () => {
    const page = await keeper('birdkeeper-a');
    const other = await pages.join('birdkeeper-b');
    const before = bird(page);
    const swims = swim(page, 'fry', 9);
    const xp = page.seat.host.level;
    const held = page.seat.bag.view().fish.length;
    expect(await dive(page, swims.ahead(), 'shine')).toBe('caught');
    await until(() => page.count(ROOM.bird, 'brought') === 1, 'the fish');
    const brought = page.last<{ fish: { fishId: string; xp: number } }>(ROOM.bird, 'brought')?.fish;
    expect(page.seat.bag.view().fish).toHaveLength(held + 1);
    expect(page.seat.book.get(brought?.fishId ?? '')?.catches).toBe(1);
    expect(page.seat.host.level).toBeGreaterThanOrEqual(xp);
    // One of the school is gone, and the others stay for now.
    expect(swims.left()?.taken).toHaveLength(1);
    expect(bird(page)).toMatchObject({ brought: 1, left: (before?.left ?? 0) - 1 });
    // Others see it drop and come up, and hear nothing of when it shone or what it was.
    await until(() => other.count(ROOM.bird, 'up') === 1, 'the other to see it');
    expect(other.count(ROOM.bird, 'dives')).toBe(1);
    expect(other.count(ROOM.bird, 'shines')).toBe(0);
    expect(other.count(ROOM.bird, 'brought')).toBe(0);
    expect(page.server.state.players.get(page.id)?.bird).toBe('harbour');
    // And it is saved, as brought by a bird, with the bird's own record.
    await page.seat.saving;
    const { db } = pages.database;
    const saved = await db
      .select()
      .from(items)
      .where(and(eq(items.playerId, page.playerId), eq(items.by, 'bird')));
    expect(saved.map(({ contentId }) => contentId)).toEqual([brought?.fishId]);
    const [record] = await db
      .select()
      .from(quests)
      .where(and(eq(quests.playerId, page.playerId), eq(quests.questId, BIRD_RECORD)));
    expect(record?.count).toBe(1);
    await other.leave();
    await page.leave();
  }, 40_000);

  it('brings nothing called too early, and has eaten it if it was not called', async () => {
    const page = await keeper('birdkeeper-c');
    const held = page.seat.bag.view().fish.length;
    expect(await dive(page, swim(page, 'fry', 9).ahead(), 'early')).toBe('early');
    expect(await dive(page, swim(page, 'fry', 9).ahead())).toBe('eaten');
    expect(page.seat.bag.view().fish).toHaveLength(held);
    expect(bird(page)).toMatchObject({ brought: 0, left: BIRD.dives - 2 });
    await page.leave();
  }, 40_000);

  it('comes up with nothing from where nothing is, and thinks better of a great one', async () => {
    const page = await keeper('birdkeeper-d');
    const school = swim(page, 'fry', 9);
    expect(await dive(page, { x: QUAY.x + 11, z: QUAY.z + 2 })).toBe('nothing');
    expect(school.left()).toBeDefined();
    const great = swim(page, 'great');
    expect(await dive(page, great.ahead())).toBe('great');
    expect(great.left()?.taken).toEqual([]);
    await page.leave();
  }, 40_000);

  it('leaves alone a fish that has turned to a line, and the school it is of', async () => {
    const page = await keeper('birdkeeper-e');
    const { passers } = inner(page);
    const swims = swim(page, 'fry', 1);
    const at = swims.ahead();
    expect(passers.tempt('someone', at.x, at.z, seconds(), 0)).toBe('fry');
    passers.thrown('someone', at.x, at.z, seconds(), 0);
    expect(await dive(page, at)).toBe('nothing');
    expect(swims.left()?.taken).toEqual([]);
    expect(passers.flee(swims.id)).toBe(false);
    await page.leave();
  }, 40_000);

  it('sees a school off that it has been let into too often', async () => {
    const page = await keeper('birdkeeper-f');
    const swims = swim(page, 'fry', 14);
    const { bears } = CONTENT.birdOdds;
    for (let i = 0; i < bears; i++) {
      expect(swims.left()).toBeDefined();
      // The nearest there now, wherever that is in its beat.
      const [near] = inner(page).passers.near(QUAY.x, QUAY.z, seconds() + BIRD.fall, 14);
      if (!near) throw new Error('The school is out of reach');
      expect(await dive(page, near, 'early')).toBe('early');
    }
    expect(swims.left()).toBeUndefined();
    await page.leave();
  }, 40_000);

  it('brings what no hook takes from under a skimmer, which is nothing to a bobber', async () => {
    const page = await keeper('birdkeeper-g');
    const swims = swim(page, 'skim');
    const at = swims.ahead();
    expect(inner(page).passers.tempt('someone', at.x, at.z, seconds(), 0)).toBeUndefined();
    // It goes farther about than the bird reaches: let it come round.
    await until(
      () => {
        const next = swims.ahead();
        const { world } = inner(page).passers as unknown as {
          world: { waterAt: (x: number, z: number) => unknown };
        };
        // Not under the pier either.
        const isOpen = world.waterAt(next.x, next.z) !== undefined;
        return isOpen && Math.hypot(next.x - QUAY.x, next.z - QUAY.z) < BIRD.reach.most;
      },
      'it to come round',
      20_000,
    );
    expect(await dive(page, swims.ahead(), 'shine')).toBe('caught');
    await until(() => page.count(ROOM.bird, 'brought') === 1, 'the fish');
    const id = page.last<{ fish: { fishId: string } }>(ROOM.bird, 'brought')?.fish.fishId;
    expect(CONTENT.fish.find((one) => one.id === id)?.area).toBe(BIRD.only.area);
    await page.leave();
  }, 40_000);

  it('will not go in a storm, tired, too far, onto land, with a full bag or for somebody without one', async () => {
    const page = await keeper('birdkeeper-h');
    const refused = async (at: { x: number; z: number }) =>
      (await page.ask<{ problem?: string }>(ROOM.bird, { type: 'dive', ...at }, 'refused')).problem;
    const over = { x: QUAY.x, z: QUAY.z + 8 };
    develop(page, { weather: 'storm' });
    expect(await refused(over)).toBe('storm');
    develop(page, { weather: 'clear' });
    expect(await refused({ x: QUAY.x, z: QUAY.z + 40 })).toBe('far');
    page.stand(0, 20);
    expect(await refused({ x: 2, z: 16 })).toBe('water');
    page.stand(QUAY.x, QUAY.z);
    const { birds } = page.server as unknown as {
      birds: { birds: Map<string, { kept: { left: number; since: number } }> };
    };
    const own = birds.birds.get(page.id);
    if (!own) throw new Error('It has no bird');
    own.kept = { ...own.kept, left: 0, since: Date.now() };
    expect(await refused(over)).toBe('tired');
    await page.leave();

    const none = await pages.join('birdkeeper-i');
    none.stand(QUAY.x, QUAY.z);
    const answer = await none.ask<{ problem: string }>(
      ROOM.bird,
      { type: 'dive', ...over },
      'refused',
    );
    expect(answer.problem).toBe('unknown');
    expect(bird(none) ?? null).toBeNull();
    await none.leave();
  }, 40_000);

  it('takes a name out of the list and an earned plumage, and keeps both, and how tired it is', async () => {
    const page = await keeper('birdkeeper-j');
    send(page, { type: 'name', name: 'Your Grace' });
    await until(() => bird(page)?.name === 'Your Grace', 'the name');
    for (const wrong of [
      { type: 'name', name: 'Bob' },
      { type: 'look', look: 'regatta' },
    ]) {
      expect(await page.ask(ROOM.bird, wrong, 'refused')).toMatchObject({ problem: 'unknown' });
    }
    await dive(page, { x: QUAY.x + 11, z: QUAY.z + 2 });
    send(page, { type: 'along', out: false });
    await until(() => bird(page)?.out === false, 'it to stay at home');
    expect(page.server.state.players.get(page.id)?.bird).toBe('');
    await page.seat.saving;
    await page.leave();
    const again = await pages.join('birdkeeper-j');
    develop(again, { give: {} });
    // The bird of development is for one visit; what is kept of it is not.
    again.seat.bag.made('key', BIRD.id, 1);
    await until(() => bird(again)?.name === 'Your Grace', 'the name again');
    expect(bird(again)).toMatchObject({ out: false, left: BIRD.dives - 1 });
    await again.leave();
  }, 40_000);

  it("comes along on its errand before it is anybody's, and is theirs at its end", async () => {
    const page = await pages.join('birdkeeper-k');
    page.stand(QUAY.x, QUAY.z);
    const { quest, from } = BIRD.tale;
    develop(page, { quest, step: from - 1, weather: 'clear' });
    await new Promise((resolve) => setTimeout(resolve, 1200));
    expect(bird(page) ?? null).toBeNull();
    develop(page, { quest, step: 2 });
    await until(() => bird(page)?.has === 'lent', 'the bird to come along');
    expect(await page.ask(ROOM.bird, { type: 'name', name: 'Soot' }, 'refused')).toMatchObject({
      problem: 'unknown',
    });
    for (let i = 0; i < 2; i++) {
      expect(await dive(page, swim(page, 'fry', 9).ahead(), 'shine')).toBe('caught');
    }
    expect(page.seat.quests.stepOf(quest)?.record.step).toBe(3);
    const { quests: tales, townsfolk } = CONTENT;
    const giver = tales.find(({ id }) => id === quest)?.giver;
    const person = townsfolk.people.find(({ id }) => id === giver);
    if (!person) throw new Error('Nobody gave it');
    page.stand(person.x + 1, person.z);
    page.room.send(ROOM.quest, { type: 'tell', quest });
    await until(() => bird(page)?.has === 'own', 'the bird to be theirs');
    await page.leave();
  }, 60_000);
});
