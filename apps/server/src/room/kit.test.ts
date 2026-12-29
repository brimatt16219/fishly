import {
  ARCHES,
  ASIDE,
  CLOTHES,
  placeNamed,
  RACES,
  SAIL_COATS,
  SEA,
  VARIANTS,
} from '@fishly/content';
import { type KitMessage, type PlayMessage, ROOM } from '@fishly/shared';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { BoatPlay } from './BoatPlay.ts';
import type { Kit } from './Kit.ts';
import { type Page, TestPages, until } from './testPages.ts';

/** Clothes that help, what comes in by itself, and boats with character, through real connections. */
const pages = new TestPages();
beforeAll(() => pages.open(), 30_000);
afterAll(() => pages.close());

const place = placeNamed(SEA, ARCHES.place);
if (!place) throw new Error('No arches');

type Said<T extends KitMessage['type']> = Extract<KitMessage, { type: T }>;
type Told<T extends PlayMessage['type']> = Extract<PlayMessage, { type: T }>;
interface Inside {
  fleet: {
    boats: Map<
      string,
      { at: { x: number; z: number; facing: number }; saved: number; heardAt: number }
    >;
  };
  kit: Kit;
  boatPlay: BoatPlay;
  state: {
    boats: Map<string, { sail: string; acts: number }>;
    players: Map<string, { propped: string }>;
  };
  around: { isLimited: (seat: unknown) => boolean };
}
const inside = (page: Page): Inside => page.server as unknown as Inside;
const saved = async (page: Page) => {
  await (page.server as unknown as { saved(): Promise<void> }).saved();
  return pages.store.load(page.playerId);
};

async function sailor(key: string): Promise<Page> {
  const id = await pages.player(key);
  await pages.store.give(id, [{ kind: 'boat', id: 'rowboat' }]);
  return pages.join(key);
}

async function atHelm(page: Page): Promise<void> {
  page.stand((place?.x ?? 0) - 5.8, (place?.z ?? 0) + 11.4);
  await page.ask(ROOM.boat, { type: 'call', boatId: 'rowboat' }, 'called');
  const at = inside(page).fleet.boats.get(page.id)?.at;
  page.stand(at?.x ?? 0, at?.z ?? 0);
  page.room.send(ROOM.boat, { type: 'board', ownerId: page.id });
  await until(() => page.seat.aboard?.ownerId === page.id, 'to board');
  page.room.send(ROOM.boat, { type: 'helm' });
  await until(() => page.seat.aboard?.on.facing === 0, 'the helm');
}

async function through(page: Page, gate: number): Promise<void> {
  const { arch: index, way } = ARCHES.course[gate] ?? { arch: 0, way: 1 };
  const arch = ARCHES.arches[index];
  const afloat = inside(page).fleet.boats.get(page.id);
  if (!arch || !afloat) throw new Error('No arch or no boat');
  const x = (arch.left + arch.right) / 2;
  const facing = way < 0 ? Math.PI : 0;
  Object.assign(afloat, { at: { x, z: arch.z - way, facing }, saved: 6 });
  afloat.heardAt = performance.now();
  page.room.send(ROOM.boat, { type: 'sail', x, z: arch.z + way, facing });
  await until(() => (afloat.at.z - arch.z) * way > 0, `gate ${gate}`);
}

describe('clothes that help a little', () => {
  it('count only for whoever has them, two at a time, and are kept', async () => {
    await pages.player('kit-dresser');
    const page = await pages.join('kit-dresser');
    expect(page.last<Said<'clothes'>>(ROOM.kit, 'clothes')?.on).toEqual([]);

    await page.ask(ROOM.kit, { type: 'power', key: 'hat:laurel', on: true }, 'refused');
    expect(page.last<Said<'refused'>>(ROOM.kit, 'refused')?.problem).toBe('unknown');
    await page.ask(ROOM.kit, { type: 'power', key: 'hands:mittens', on: true }, 'clothes');
    await page.ask(ROOM.kit, { type: 'power', key: 'topStyle:raincoat', on: true }, 'clothes');
    const on = ['hands:mittens', 'topStyle:raincoat'];
    expect(page.last<Said<'clothes'>>(ROOM.kit, 'clothes')?.on).toEqual(on);
    expect(inside(page).kit.gives(page.id)).toHaveLength(2);

    const { quests } = await saved(page);
    expect(quests.find(({ quest }) => quest === CLOTHES.record)?.found).toEqual(on);
    await page.leave();
    const again = await pages.join('kit-dresser');
    expect(again.last<Said<'clothes'>>(ROOM.kit, 'clothes')?.on).toEqual(on);
    await again.leave();
  }, 30_000);
});

describe('what comes in by itself', () => {
  it('comes to somebody who fishes, and to nobody else', async () => {
    await pages.player('kit-propper');
    const page = await pages.join('kit-propper');
    const { kit } = inside(page);
    await page.ask(ROOM.kit, { type: 'prop', rodId: 'driftwood-rod' }, 'refused');
    // At level 1 it is too early for it.
    expect(page.last<Said<'refused'>>(ROOM.kit, 'refused')?.problem).toBe('level');

    const own = (kit as unknown as { own: Map<string, { landedAt?: number; prop?: object }> }).own;
    const mine = own.get(page.id);
    if (!mine) throw new Error('Nothing kept of them');
    page.stand(0, 43.6);
    const { x, z } = page.seat.placed;
    mine.prop = {
      rodId: 'driftwood-rod',
      x,
      z,
      facing: 0,
      water: { x: -2, z: 47.6 },
      seed: 5,
      bites: 0,
      caught: 0,
      left: 0,
    };
    kit.tick();
    // They have landed nothing by hand, so the rod only stands there.
    expect(page.count(ROOM.kit, 'brought')).toBe(0);
    const before = page.seat.bag.fishCount;
    for (let bite = 0; bite < 12 && page.seat.bag.fishCount === before; bite++) {
      kit.hurry(page.seat);
      kit.tick();
    }
    await until(() => page.count(ROOM.kit, 'brought') > 0, 'a fish');
    const { fish } = page.last(ROOM.kit, 'brought') as { fish: { clean: boolean } };
    expect(fish.clean).toBe(false);
    expect(page.seat.bag.fishCount).toBe(before + 1);
    const { quests } = await saved(page);
    expect(quests.find(({ quest }) => quest === ASIDE.record)?.count).toBe(1);

    // Whoever walks off finds it taken in.
    page.stand(x + ASIDE.rod.leave + 5, z);
    kit.tick();
    await until(() => page.last<Said<'prop'>>(ROOM.kit, 'prop')?.rodId === null, 'it to go');
    await page.leave();
  }, 30_000);
});

describe('boats with character', () => {
  it('do their act at the helm, not twice in a breath', async () => {
    const page = await sailor('kit-actor');
    await page.ask(ROOM.play, { type: 'act' }, 'refused');
    expect(page.last<Told<'refused'>>(ROOM.play, 'refused')?.problem).toBe('helm');
    await atHelm(page);
    await page.ask(ROOM.play, { type: 'act' }, 'did');
    expect(inside(page).state.boats.get(page.id)?.acts).toBe(1);
    await page.ask(ROOM.play, { type: 'act' }, 'refused');
    expect(page.last<Told<'refused'>>(ROOM.play, 'refused')?.problem).toBe('rests');
    await page.leave();
  }, 30_000);

  it('wear the coat of a fish held out to the sail, and keep it when the fish is gone', async () => {
    const page = await sailor('kit-dyer');
    const [coat = '', other = ''] = VARIANTS.coats.map(({ id }) => id);
    await atHelm(page);
    await page.ask(ROOM.play, { type: 'coat', coat }, 'refused');
    expect(page.last<Told<'refused'>>(ROOM.play, 'refused')?.problem).toBe('coat');
    page.land({ coat });
    const count = page.seat.bag.fishCount;
    await page.ask(ROOM.play, { type: 'coat', coat }, 'sails');
    expect(inside(page).state.boats.get(page.id)?.sail).toBe(coat);
    expect(page.seat.bag.fishCount).toBe(count);
    await page.ask(ROOM.play, { type: 'coat', coat: other }, 'refused');
    await page.ask(ROOM.play, { type: 'coat', coat: null }, 'sails');
    const { quests } = await saved(page);
    expect(quests.find(({ quest }) => quest === SAIL_COATS.record)?.found).toEqual([coat]);
    await page.leave();
  }, 30_000);

  it('race side by side, for nothing but the race, and leave best times alone', async () => {
    const [a, b] = [await sailor('kit-racer-a'), await sailor('kit-racer-b')];
    await atHelm(a);
    await atHelm(b);
    const { boatPlay } = inside(a);
    const coins = a.seat.bag.view().coins;
    a.room.send(ROOM.play, { type: 'race', ready: true });
    await until(() => a.count(ROOM.play, 'race') > 0, 'to be ready');
    expect(a.last<Told<'race'>>(ROOM.play, 'race')?.race).toMatchObject({ state: 'gathers' });
    b.room.send(ROOM.play, { type: 'race', ready: true });
    await until(() => b.count(ROOM.play, 'race') > 0, 'the other to be');
    const race = () => (boatPlay as unknown as { race: { since: number; call: number } }).race;
    race().since -= RACES.waits;
    await until(
      () => a.last<Told<'race'>>(ROOM.play, 'race')?.race?.state === 'runs',
      'the race to be called',
    );
    // Before the call: it does not count.
    await through(a, 0);
    await until(() => a.count(ROOM.play, 'early') === 1, 'to be told');
    race().call -= RACES.counts + 1;
    await a.ask(ROOM.play, { type: 'gust' }, 'refused');
    for (let gate = 0; gate < ARCHES.course.length; gate++) await through(a, gate);
    await through(b, 0);
    await b.ask(ROOM.play, { type: 'gust' }, 'gust');
    expect(boatPlay.gustOf(b.id)).toBeGreaterThan(0);
    await b.ask(ROOM.play, { type: 'gust' }, 'refused');
    for (let gate = 1; gate < ARCHES.course.length; gate++) await through(b, gate);
    await until(() => b.count(ROOM.play, 'raced') === 1, 'the race to end');
    expect(a.last<Told<'raced'>>(ROOM.play, 'raced')).toMatchObject({
      place: 1,
      sailed: 1,
      won: 1,
    });
    expect(b.last<Told<'raced'>>(ROOM.play, 'raced')).toMatchObject({
      place: 2,
      sailed: 1,
      won: 0,
    });
    expect(a.count(ROOM.course, 'finished')).toBe(0);
    expect(a.seat.bag.view().coins).toBe(coins);
    await a.leave();
    await b.leave();
  }, 60_000);
});
