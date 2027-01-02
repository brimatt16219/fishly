import { MOTHS, ORCHARD, placeNamed, SEA, WINCHES } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import {
  type MidwayMessage,
  type MothSeen,
  mothAt,
  ROOM,
  type TrapMessage,
  xpToReach,
} from '@fishly/shared';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Water } from '../fishing/FishingHost.ts';
import { Moths } from './Moths.ts';
import { type Page, TestPages, until } from './testPages.ts';

/** The rules of the small places through real room connections. */
const pages = new TestPages();
beforeAll(() => pages.open(), 60_000);
afterAll(() => pages.close());

type Fell = Extract<MidwayMessage, { type: 'fell' }>;
type Refused = Extract<MidwayMessage, { type: 'refused' }>;

/** What the room says of the water at a spot, as it does for a cast from beside it. */
const waterAt = (page: Page, x: number, z: number): Water | undefined => {
  const { host } = page.seat as unknown as {
    host: { options: { waterAt: (x: number, z: number, from: { x: number; z: number }) => Water } };
  };
  return host.options.waterAt(x, z, { x, z });
};

describe('Windfall Orchard', () => {
  const tree = ORCHARD.trees.find(({ bears }) => bears === 'pear');
  if (!tree) throw new Error('No pear tree');

  it('drops the fruit of a shaken tree for everybody, once, until it bears again', async () => {
    const [ann, bob] = [await pages.join('orchard-ann'), await pages.join('orchard-bob')];
    const far = await ann.ask<Refused>(ROOM.midway, { type: 'shake', tree: tree.id }, 'refused');
    expect(far.problem).toBe('away');
    expect(waterAt(ann, tree.drop.x, tree.drop.z)?.fruit).toBeUndefined();

    ann.stand(tree.x + 1.2, tree.z);
    const fell = await ann.ask<Fell>(ROOM.midway, { type: 'shake', tree: tree.id }, 'fell');
    expect(fell).toMatchObject({ tree: tree.id, fruit: 'pear', ago: 0 });
    await until(() => bob.last(ROOM.midway, 'fell') !== undefined, 'the other to see it');

    // Whoever casts there, and nowhere else, casts among pears.
    for (const page of [ann, bob]) {
      expect(waterAt(page, tree.drop.x, tree.drop.z)).toMatchObject({
        area: 'midway-isles',
        habitat: 'windfall-stream',
        fruit: 'pear',
        wait: ORCHARD.wait,
      });
    }
    const other = ORCHARD.trees.find(({ bears }) => bears === 'apple');
    expect(waterAt(ann, other?.drop.x ?? 0, other?.drop.z ?? 0)?.fruit).toBeUndefined();

    bob.stand(tree.x + 1.2, tree.z);
    const bare = await bob.ask<Refused>(ROOM.midway, { type: 'shake', tree: tree.id }, 'refused');
    expect(bare.problem).toBe('bare');

    // Somebody who comes later is told what lies there already.
    const late = await pages.join('orchard-late');
    await until(() => late.last(ROOM.midway, 'fell') !== undefined, 'the late one to be told');
    expect(late.last<Fell>(ROOM.midway, 'fell')?.tree).toBe(tree.id);
  });

  it('takes no nonsense', async () => {
    const page = await pages.join('orchard-odd');
    // Moths come and go on the same channel, whatever is asked.
    const before = page.count(ROOM.midway, 'refused');
    for (const odd of [null, 7, {}, { type: 'shake' }, { type: 'shake', tree: 'X'.repeat(99) }]) {
      page.room.send(ROOM.midway, odd);
    }
    const last = await page.ask<Refused>(
      ROOM.midway,
      { type: 'shake', tree: 'no-such' },
      'refused',
    );
    expect(last.problem).toBe('away');
    expect(page.count(ROOM.midway, 'refused') - before).toBe(1);
  });
});

describe('the winches of Long Legs', () => {
  type Traps = Extract<TrapMessage, { type: 'traps' }>;
  type Emptied = Extract<TrapMessage, { type: 'emptied' }>;
  const [winch, other] = WINCHES.winches;
  if (!winch || !other) throw new Error('No winches');
  const atLevel = { xp: xpToReach(30, CONTENT.levels) };
  const set = (hook?: number) => ({
    type: 'set',
    kindId: 'wicker-pot',
    ...(hook !== undefined && { hook }),
  });

  it('hang a trap on each hook, and haul up what lives as deep as it hung', async () => {
    await pages.player('winch-ann', 'Ann', atLevel);
    const page = await pages.join('winch-ann');
    page.seat.bag.made('trap', 'wicker-pot', 1);
    const refused = async (request: object) =>
      (await page.ask<{ problem: string }>(ROOM.trap, request, 'refused')).problem;
    // Nowhere near a winch there is no hook to hang one on.
    expect(await refused(set(2))).toBe('away');

    page.stand(winch.x, winch.z - 1.4);
    for (const hook of [0, 1, 2]) {
      const { traps } = await page.ask<Traps>(ROOM.trap, set(hook), 'traps');
      expect(traps).toHaveLength(hook + 1);
      expect(traps[hook]).toMatchObject({
        ...winch.rope,
        area: WINCHES.hooks[hook]?.area,
        habitat: WINCHES.hooks[hook]?.habitat,
      });
    }
    expect(await refused(set(1))).toBe('hook');

    // From another winch they are out of reach; from this one all come up together.
    page.room.send(ROOM.clock, { hall: 1 });
    await until(
      () => page.last<Traps>(ROOM.trap, 'traps')?.traps.every(({ fish }) => fish === 2) === true,
      'the traps to fill',
    );
    page.stand(other.x - 1.2, other.z);
    expect(await refused({ type: 'empty' })).toBe('away');
    page.stand(winch.x, winch.z - 1.4);
    const { fish } = await page.ask<Emptied>(ROOM.trap, { type: 'empty' }, 'emptied');
    expect(fish).toHaveLength(6);
    for (const { place, fish: one } of fish) {
      const water = WINCHES.hooks[place - 1]?.habitat ?? '';
      expect(CONTENT.secrets[one.fishId]?.habitats, one.fishId).toContain(water);
    }
    await page.seat.saving;

    // They hang there still, on the same hooks, when their owner comes back.
    await page.leave();
    const back = await pages.join('winch-ann');
    await until(() => back.last(ROOM.trap, 'traps') !== undefined, 'the traps to be told');
    const views = back.last<Traps>(ROOM.trap, 'traps')?.traps ?? [];
    expect(views.map(({ habitat }) => habitat)).toEqual(
      WINCHES.hooks.map(({ habitat }) => habitat),
    );
    expect(views.some(({ lost }) => lost)).toBe(false);
  });

  it('have a first trap for whoever brings Abel his Splinterbacks, once', async () => {
    const abel = CONTENT.townsfolk.people.find(({ id }) => id === 'abel');
    if (!abel) throw new Error('No Abel');
    await pages.player('winch-new', 'Bea', atLevel);
    const page = await pages.join('winch-new');
    page.stand(abel.x + 1, abel.z + 1);
    const quest = 'something-to-put-in-it';
    await page.ask(ROOM.quest, { type: 'take', quest }, 'quests');
    for (let i = 0; i < 3; i++) page.land({ fishId: 'splinterback', grams: 300 });
    expect(page.seat.bag.ownsMade('trap', 'wicker-pot')).toBe(false);
    await page.ask(ROOM.quest, { type: 'tell', quest }, 'done');
    expect(page.seat.bag.ownsMade('trap', 'wicker-pot')).toBe(true);
    await page.seat.saving;
    await page.leave();
    const back = await pages.join('winch-new');
    expect(back.seat.bag.ownsMade('trap', 'wicker-pot')).toBe(true);
  });
});

describe('the moths of Mothwick Wood', () => {
  type Caught = Extract<MidwayMessage, { type: 'caught' }>;
  type Gone = Extract<MidwayMessage, { type: 'gone' }>;
  const wood = placeNamed(SEA, MOTHS.place);
  if (!wood) throw new Error('No wood');
  /** The moths of the room a page is in, as the room has them. */
  const mothsOf = (page: Page): Moths => (page.server as unknown as { moths: Moths }).moths;
  const now = (): number => performance.now() / 1000;
  const spotOf = (moth: MothSeen) => mothAt(MOTHS, moth, moth.ago);

  it('come by the hour, and leave again', () => {
    let seed = 1;
    const moths = new Moths(() => seed++);
    let time = 0;
    for (; time < 200; time++) moths.tick(time, 'night');
    const byNight = moths.all(time).length;
    expect(byNight).toBeGreaterThan(6);
    for (; time < 260; time++) moths.tick(time, 'day');
    expect(moths.all(time).length).toBeLessThan(byNight);
    expect(moths.all(time).length).toBeGreaterThan(0);
  });

  it('are for whoever has the net, and for the first to swing it', async () => {
    // The errand that lends the net asks for a level.
    const atLevel = { xp: xpToReach(30, CONTENT.levels) };
    await pages.player('moth-ann', 'Moth Ann', atLevel);
    await pages.player('moth-bob', 'Moth Bob', atLevel);
    const [ann, bob] = [await pages.join('moth-ann'), await pages.join('moth-bob')];
    ann.room.send(ROOM.clock, { hour: 23, paused: true });
    const moths = mothsOf(ann);
    await until(() => moths.all(now()).length >= 4, 'moths to come', 15_000);

    const swing = { type: 'swing', facing: 0 };
    const refused = async (page: Page) =>
      (await page.ask<Refused>(ROOM.midway, swing, 'refused')).problem;
    expect(await refused(ann)).toBe('away');
    ann.stand(wood.x, wood.z + 12);
    expect(await refused(ann)).toBe('net');

    // Taking the errand is what lends the net.
    for (const page of [ann, bob]) {
      const eudora = CONTENT.townsfolk.people.find(({ id }) => id === 'eudora');
      page.stand((eudora?.x ?? 0) + 1, (eudora?.z ?? 0) + 1);
      await page.ask(ROOM.quest, { type: 'take', quest: MOTHS.quest }, 'quests');
    }
    // Right under one: whichever way they face, it is in the net.
    const [first] = moths.all(now());
    if (!first) throw new Error('No moths');
    const kindBefore = first.kind;
    const at = spotOf(first);
    ann.stand(at.x, at.z);
    bob.stand(at.x, at.z);
    const caught = await ann.ask<Caught>(ROOM.midway, swing, 'caught');
    expect(caught.kinds).toContain(kindBefore);
    expect(caught.kept).toBe(caught.kinds.length);
    await until(() => bob.last<Gone>(ROOM.midway, 'gone')?.by === ann.id, 'the other to see it go');
    expect(bob.last(ROOM.midway, 'swung')).toEqual({ type: 'swung', by: ann.id });
    expect(moths.all(now()).some(({ id }) => id === first.id)).toBe(false);
    const bait = MOTHS.kinds.find(({ id }) => id === kindBefore)?.bait ?? '';
    expect(ann.seat.bag.baitCount(bait)).toBeGreaterThan(0);

    // A second swing at once is no swing at all.
    const before = ann.count(ROOM.midway, 'caught');
    for (let i = 0; i < 5; i++) ann.room.send(ROOM.midway, swing);
    await new Promise((resolve) => setTimeout(resolve, 200));
    expect(ann.count(ROOM.midway, 'caught')).toBeLessThanOrEqual(before + 1);

    // What was caught is saved, and counts for the errand.
    const record = [...ann.seat.quests.taken].find(({ quest }) => quest === MOTHS.quest);
    expect(record && record.step * 3 + record.count).toBeGreaterThan(0);
    const held = ann.seat.bag.baitCount(bait);
    await ann.seat.saving;
    await ann.leave();
    const back = await pages.join('moth-ann');
    expect(back.seat.bag.baitCount(bait)).toBe(held);
  }, 40_000);

  it('are sold in no shop', async () => {
    const page = await pages.join('moth-shop');
    const bought = page.seat.bag.buyBait('paper-moth', 1, 300);
    expect(bought).toEqual({ ok: false, problem: 'unknown' });
  });
});
