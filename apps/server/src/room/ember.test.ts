import { BEDS, KILN, KITE, placeNamed, SEA } from '@fishly/content';
import { KITEHOOK_AT } from '@fishly/content/lanternquay';
import { CONTENT } from '@fishly/content/secret';
import { type EmberMessage, ROOM, type ServerMessage, xpToReach } from '@fishly/shared';
import { and, eq } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { beds, items, ledger, players } from '../db/schema.ts';
import { type Page, SPRAT, TestPages, until } from './testPages.ts';

/** Glasswrack's kiln, Cinderbloom's beds and Kitehook's kite, through real room connections into a database in memory. */
const pages = new TestPages();
beforeAll(() => pages.open(), 60_000);
afterAll(() => pages.close());

type Refused = Extract<EmberMessage, { type: 'refused' }>;
type Told = Extract<EmberMessage, { type: 'bed' }>;
type Blown = Extract<EmberMessage, { type: 'blown' }>;

const refused = async (page: Page, request: object): Promise<string> =>
  (await page.ask<Refused>(ROOM.ember, request, 'refused')).problem;

/** Puts a page at a step of a quest, for this visit. */
const finish = async (page: Page, quest: string): Promise<void> => {
  page.room.send(ROOM.clock, { quest });
  await until(() => page.seat.quests.done.includes(quest), `${quest} to be done`);
};

/** Casts, and gives the water the room says the line is in, or why it is in none. */
const cast = async (page: Page, facing: number, power: number): Promise<string> => {
  const { x, z } = page.seat.placed;
  type Heard = Extract<ServerMessage, { type: 'fishing' | 'refused' }>;
  const heard = await page.ask<Heard>(
    ROOM.fishing,
    { type: 'cast', x, z, facing, power },
    'fishing',
    'refused',
  );
  return heard.type === 'fishing' ? heard.habitat : heard.reason;
};
const pullIn = async (page: Page): Promise<void> => {
  page.room.send(ROOM.fishing, { type: 'cancel' });
  await until(() => page.seat.host.idle, 'the line to be in');
};

describe('the kiln of Glasswrack', () => {
  const load = { type: 'blow', partId: 'star-iron', baitId: 'glow-grub' } as const;

  it('makes of a fish, a part and a bait what they are for, once, and takes all of them', async () => {
    const page = await pages.join('kiln-ann');
    const { playerId } = page;
    await pages.store.pay(
      playerId,
      { coins: 10_000, xp: 0, bait: { id: 'glow-grub', count: 2 }, stock: { 'star-iron': 3 } },
      'test',
    );
    await page.leave();
    await until(() => page.closed !== undefined, 'the page to go');
    const again = await pages.join('kiln-ann');
    const fish = again.land({ fishId: 'pollen-dory' });
    const kept = again.land({ fishId: 'pollen-dory' });

    expect(await refused(again, { ...load, fish })).toBe('away');
    again.stand(KILN.spot.x, KILN.spot.z);
    expect(await refused(again, { ...load, fish: 'no-such' })).toBe('fish');
    expect(await refused(again, { ...load, fish, partId: 'copper-nail' })).toBe('stuff');
    again.seat.bag.favourite(kept, true);
    expect(await refused(again, { ...load, fish: kept })).toBe('kept');

    const made = await again.ask<Blown>(ROOM.ember, { ...load, fish }, 'blown');
    expect(made.bobberId).toBe('blown-honey-spark-star');
    expect(again.server.state.players.get(again.id)?.bobber).toBe(made.bobberId);
    const bag = again.seat.bag;
    expect(bag.fishOf(fish)).toBeUndefined();
    expect(bag.fishOf(kept)).toBeDefined();
    expect(bag.coins).toBe(10_000 - KILN.price);
    expect(bag.baitCount('glow-grub')).toBe(1);
    expect(bag.pouch.count('star-iron')).toBe(2);

    // One just like it is not made twice, and nothing is taken for the asking.
    const third = again.land({ fishId: 'pollen-dory' });
    expect(await refused(again, { ...load, fish: third })).toBe('owned');
    expect(bag.coins).toBe(10_000 - KILN.price);

    // With a coal of their own in it, the fire costs less.
    await finish(again, KILN.coal.quest);
    const other = again.land({ fishId: 'ashpan-loach' });
    await again.ask<Blown>(ROOM.ember, { ...load, fish: other }, 'blown');
    expect(bag.coins).toBe(10_000 - KILN.price - KILN.coal.price);

    // All of it is saved, and there again on the next visit.
    await again.seat.saving;
    const { db } = pages.database;
    const owned = await db
      .select()
      .from(items)
      .where(and(eq(items.playerId, playerId), eq(items.kind, 'bobber')));
    expect(owned).toHaveLength(2);
    const [player] = await db.select().from(players).where(eq(players.id, playerId));
    expect(player).toMatchObject({ coins: bag.coins });
    const lines = await db.select().from(ledger).where(eq(ledger.playerId, playerId));
    expect(lines.reduce((sum, { change }) => sum + change, 0)).toBe(bag.coins);
    await again.leave();
    await until(() => again.closed !== undefined, 'the page to go');
    const later = await pages.join('kiln-ann');
    expect(later.seat.bag.ownsMade('bobber', made.bobberId)).toBe(true);
    expect(later.seat.bag.pouch.count('star-iron')).toBe(1);
  }, 20_000);
});

describe('the beds of Cinderbloom', () => {
  const stand = (page: Page) => page.stand(BEDS.spot.x - 1.2, BEDS.spot.z + 1.4);

  it('grow a scale by the clock into a flower whose one visitor comes, once', async () => {
    const page = await pages.join('beds-ann');
    const fish = page.land({ fishId: 'cinder-petticoat' });
    expect(await refused(page, { type: 'plant', fish })).toBe('away');
    stand(page);
    expect(await refused(page, { type: 'plant', fish })).toBe('shut');
    await finish(page, BEDS.quest);
    expect(await refused(page, { type: 'dig' })).toBe('empty');
    expect(await refused(page, { type: 'plant', fish: 'no-such' })).toBe('fish');

    const planted = await page.ask<Told>(ROOM.ember, { type: 'plant', fish }, 'bed');
    expect(planted.bed).toMatchObject({ fishId: 'cinder-petticoat', flower: 'wickbell' });
    expect(planted.bed?.left).toBeGreaterThan(3.99 * 3_600_000);
    // The scale was loose: the fish is still in the bag.
    expect(page.seat.bag.fishOf(fish)).toBeDefined();
    expect(await refused(page, { type: 'plant', fish })).toBe('full');
    const { x: bedX = 0, z: bedZ = 0 } = placeNamed(SEA, 'cinderbloom-beds') ?? {};
    page.stand(bedX, bedZ + 2.95);
    const north = Math.PI;
    expect(await cast(page, north, 0)).toBe(BEDS.habitat);
    await pullIn(page);

    // It grows while its player is away, and waits for them.
    const { playerId } = page;
    await page.seat.saving;
    await page.leave();
    await until(() => page.closed !== undefined, 'the page to go');
    const again = await pages.join('beds-ann');
    again.room.send(ROOM.clock, { hall: 400 });
    await until(() => again.last<Told>(ROOM.ember, 'bed')?.bed?.left === 0, 'the flower to be out');
    await finish(again, BEDS.quest);
    again.stand(bedX, bedZ + 2.95);
    // Whatever the luck of the cast, it is the one who comes to a Wickbell.
    for (let i = 0; i < 6; i++) {
      expect(await cast(again, north, 0)).toBe('wickbell-pool');
      const { hooked } = again.seat.host as unknown as { hooked?: { fish: { fishId: string } } };
      expect(hooked?.fish.fishId).toBe('cinder-petticoat');
      await pullIn(again);
    }
    // For anybody else it is only the pool.
    const bob = await pages.join('beds-bob');
    bob.stand(bedX, bedZ + 2.95);
    expect(await cast(bob, north, 0)).toBe(BEDS.habitat);

    // Landed, the flower is over, in the room and in the database at once.
    const { save } = again.server as unknown as { save: (id: string, change: object) => void };
    const water = { area: BEDS.area, habitat: 'wickbell-pool', time: 'day', weather: 'clear' };
    save.call(again.server, again.id, {
      type: 'catch',
      fish: { ...SPRAT, fishId: 'cinder-petticoat' },
      water,
    });
    expect(again.seat.bed.in).toBeNull();
    await again.seat.saving;
    const { db } = pages.database;
    expect(await db.select().from(beds).where(eq(beds.playerId, playerId))).toEqual([]);
    expect(await cast(again, north, 0)).toBe(BEDS.habitat);
    await pullIn(again);
    // And no flower brings two.
    await expect(
      pages.store.recordCatch(playerId, { ...SPRAT }, crypto.randomUUID(), {
        visitor: { fishId: 'cinder-petticoat', at: 0 },
      }),
    ).rejects.toThrow('no such flower');
  }, 30_000);

  it('can be dug up, and planted again', async () => {
    const page = await pages.join('beds-dig');
    await finish(page, BEDS.quest);
    stand(page);
    const fish = page.land();
    await page.ask(ROOM.ember, { type: 'plant', fish }, 'bed');
    const { bed } = await page.ask<Told>(ROOM.ember, { type: 'dig' }, 'bed');
    expect(bed).toBeNull();
    const told = await page.ask<Told>(ROOM.ember, { type: 'plant', fish }, 'bed');
    expect(told.bed?.flower).toBe('sootpoppy');
    await page.seat.saving;
    const { bed: saved } = await pages.store.load(page.playerId);
    expect(saved?.fishId).toBe('dock-sprat');
  });
});

describe('a bait on a kite at Kitehook Bluff', () => {
  /** At the brink, the cloud to the east. */
  const brink = { x: KITEHOOK_AT.x + 5.8, z: KITEHOOK_AT.z + 0.5 };
  const east = Math.PI / 2;

  it('hangs in the layer that the string it was given reaches', async () => {
    await pages.player('kite-ann', 'Kit', { xp: xpToReach(30, CONTENT.levels) });
    const page = await pages.join('kite-ann');
    page.stand(brink.x, brink.z);
    const shown = (): number | undefined => page.server.state.players.get(page.id)?.kite;
    for (const [power, habitat, kite] of [
      [0, 'low-cloud', 1],
      [0.5, 'open-air', 51],
      [1, 'high-air', 101],
    ] as const) {
      expect(await cast(page, east, power)).toBe(habitat);
      expect(shown()).toBe(kite);
      await pullIn(page);
    }
    // Whoever has flown it at three heights has one of their own.
    await finish(page, KITE.own);
    expect(await cast(page, east, 0.5)).toBe('open-air');
    expect(shown()).toBe(51 + 101);
    await pullIn(page);
    // No trap lies on a cloud, however it is let down.
    page.seat.bag.made('trap', 'wicker-pot', 1);
    const no = await page.ask<{ problem: string }>(
      ROOM.trap,
      { type: 'set', kindId: 'wicker-pot' },
      'refused',
    );
    expect(no.problem).toBe('water');
    // Inland there is nothing under it.
    expect(await cast(page, -east, 0.5)).toBe('The bobber did not land in water.');
  });

  it('cannot be done from the shore below, and a bobber elsewhere has no kite', async () => {
    const page = await pages.join('kite-bob');
    page.stand(KITEHOOK_AT.x - 1.6, KITEHOOK_AT.z + 15.6);
    expect(await cast(page, Math.PI / 2, 0.6)).toBe('The bobber did not land in water.');
    page.stand(0.6, 44);
    expect(await cast(page, Math.PI / 2, 0.4)).toBe('harbour');
    expect(page.server.state.players.get(page.id)?.kite).toBe(0);
  });
});
