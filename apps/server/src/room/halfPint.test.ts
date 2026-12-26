import '../../../../packages/shared/src/proving.ts';

import { HALF_PINT } from '@fishly/content';
import {
  HALF_PINT_RECORD,
  newQuest,
  type PintMessage,
  pintFishAt,
  pintFoundOf,
  pintWhalesAt,
  ROOM,
} from '@fishly/shared';
import { eq } from 'drizzle-orm';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { players } from '../db/schema.ts';
import { readWhereabouts } from '../db/whereabouts.ts';
import type { Fleet } from './Fleet.ts';
import type { HalfPint } from './HalfPint.ts';
import type { Insides } from './Insides.ts';
import type { Seat } from './IslandRoom.ts';
import { type Page, TestPages, until } from './testPages.ts';

/** The Half-Pint in a real room: who gets in, who steers, what is found, and what comes up again. */
const pages = new TestPages();
afterAll(() => pages.close());

const [YARD, BUOY] = HALF_PINT.entries;
const [GREEN, SNOW] = HALF_PINT.layers;
if (!YARD || !BUOY || !GREEN || !SNOW) throw new Error('no layers');
type Said<K extends PintMessage['type']> = Extract<PintMessage, { type: K }>;

const inner = (page: Page) =>
  page.server as unknown as {
    fleet: Fleet;
    insides: Insides;
    halfPint: HalfPint;
    handleBoat(seat: Seat, request: object): string | undefined;
  };
const pint = (page: Page) => inner(page).halfPint;
const roomOf = (page: Page) => inner(page).insides.roomOf(page.seat);
const ask = (page: Page, request: object): void => pint(page).receive(page.seat, request);
const heard = async <K extends PintMessage['type']>(page: Page, type: K, after = 0) => {
  await until(() => page.count(ROOM.halfPint, type) > after, `${page.key} to hear ${type}`);
  return page.last(ROOM.halfPint, type) as unknown as Said<K>;
};
const refusal = async (page: Page, request: object) => {
  const before = page.count(ROOM.halfPint, 'refused');
  ask(page, request);
  return (await heard(page, 'refused', before)).problem;
};
const hullOf = (page: Page) => page.seat.aboard?.ownerId;
const aboard = (page: Page) => hullOf(page)?.startsWith(HALF_PINT.id) === true;
const spot = (page: Page) => {
  const { x, z } = page.seat.placed;
  return [Math.floor(x), Math.floor(z)];
};

let here: Page[] = [];
let count = 0;
async function join(key = `half-pint-${count++}`): Promise<Page> {
  await pages.player(key);
  const page = await pages.join(key);
  here.push(page);
  return page;
}
/** Somebody who has done the errand, on the slip. */
async function owner(found: string[] = []): Promise<Page> {
  const page = await join();
  pint(page).choose(page.seat, { found, go: 'yard' });
  page.stand(YARD?.x ?? 0, YARD?.z ?? 0);
  return page;
}
async function under(found: string[] = [], layer = 'green', at: [number, number] = [0, 0]) {
  const page = await join();
  pint(page).choose(page.seat, { found, go: layer, at });
  expect(aboard(page)).toBe(true);
  return page;
}

beforeAll(async () => {
  await pages.open();
}, 30_000);
afterEach(async () => {
  for (const page of here) await page.leave();
  here = [];
});

describe('into her and under', () => {
  it('is lent only to whoever has done the errand, and only where she lies', async () => {
    const page = await join();
    page.stand(YARD.x, YARD.z);
    expect(await refusal(page, { type: 'in' })).toBe('errand');
    pint(page).choose(page.seat, { go: 'yard' });
    page.stand(YARD.x + 30, YARD.z);
    expect(await refusal(page, { type: 'in' })).toBe('away');
    page.stand(YARD.x, YARD.z);
    ask(page, { type: 'in' });
    expect(aboard(page)).toBe(true);
    // Nobody jumps off her, and nobody fishes out of her at the surface.
    expect(inner(page).handleBoat(page.seat, { type: 'ashore' })).toBe('away');
    expect(pint(page).holdsLine(page.seat)).toBeDefined();
    ask(page, { type: 'out' });
    expect(page.seat.aboard).toBeUndefined();
    expect(page.seat.placed).toMatchObject({ x: HALF_PINT.yard.x, z: HALF_PINT.yard.z });
    expect(pint(page).pose(0)).toMatchObject({ x: HALF_PINT.yard.x });
  });

  it('goes down where her parts let her, and up again to where she was', async () => {
    const page = await owner();
    ask(page, { type: 'in' });
    expect(await refusal(page, { type: 'dive', layer: 'snow' })).toBe('shut');
    ask(page, { type: 'dive', layer: 'green' });
    expect(spot(page)).toEqual([GREEN.x, GREEN.z]);
    expect((await heard(page, 'charms')).charms).toHaveLength(GREEN.swims.length);
    expect(await refusal(page, { type: 'out' })).toBe('shut');
    expect(await refusal(page, { type: 'dive', layer: 'green' })).toBe('away');
    // Where on the sea they are is the yard, and so are they on a chart.
    expect(pint(page).outside(page.seat)).toEqual({ x: YARD.x, z: YARD.z });
    ask(page, { type: 'up' });
    expect(
      Math.hypot(page.seat.placed.x - YARD.lies.x, page.seat.placed.z - YARD.lies.z),
    ).toBeLessThan(1);
    ask(page, { type: 'out' });
    expect(page.seat.aboard).toBeUndefined();
  });

  it('is got into from a boat at a buoy, which waits', async () => {
    const key = `half-pint-${count++}`;
    await pages.store.give(await pages.player(key), [{ kind: 'boat', id: 'rowboat' }]);
    const page = await join(key);
    pint(page).choose(page.seat, { go: 'yard' });
    page.stand(21, 7.6);
    expect(inner(page).handleBoat(page.seat, { type: 'call', boatId: 'rowboat' })).toBeUndefined();
    const afloat = inner(page).fleet.of(page.id);
    if (!afloat) throw new Error('No boat');
    page.seat.aboard = {
      ownerId: page.id,
      on: { ...afloat.boat.helm, facing: 0, at: performance.now() },
    };
    afloat.at = { x: BUOY.x - 4, z: BUOY.z, facing: 0 };
    page.stand(BUOY.x - 4, BUOY.z);
    ask(page, { type: 'in' });
    expect(aboard(page)).toBe(true);
    ask(page, { type: 'dive', layer: 'green' });
    ask(page, { type: 'up' });
    ask(page, { type: 'out' });
    expect(hullOf(page)).toBe(page.id);
  });

  it('takes a friend along, who has a hand on the lamp and later on the helm', async () => {
    const page = await owner(['lamp']);
    const friend = await join();
    const third = await join();
    for (const one of [friend, third]) one.stand(YARD.x, YARD.z);
    expect(await refusal(friend, { type: 'in', owner: page.id })).toBe('gone');
    ask(page, { type: 'in' });
    ask(friend, { type: 'in', owner: page.id });
    expect(hullOf(friend)).toBe(hullOf(page));
    expect(await refusal(friend, { type: 'dive', layer: 'green' })).toBe('helm');
    ask(page, { type: 'dive', layer: 'green' });
    await until(() => {
      const [hull] = page.last<Said<'hulls'>>(ROOM.halfPint, 'hulls')?.hulls ?? [];
      return hull?.helm === page.id && hull.lamp === friend.id && hull.layer === 'green';
    }, 'both hands');
    // She is down there now, and nobody gets in at the yard.
    expect(await refusal(third, { type: 'in', owner: page.id })).toBe('gone');
    await page.leave();
    await until(() => {
      const [hull] = friend.last<Said<'hulls'>>(ROOM.halfPint, 'hulls')?.hulls ?? [];
      return hull?.helm === friend.id && hull.owner === friend.id;
    }, 'the helm to pass on');
    ask(friend, { type: 'up' });
    ask(friend, { type: 'out' });
    expect(friend.seat.aboard).toBeUndefined();
  });

  it('has a guest who loses the connection back beside the friend who steers', async () => {
    const page = await owner(['lamp']);
    const key = `half-pint-${count++}`;
    const guest = await join(key);
    guest.stand(YARD.x, YARD.z);
    ask(page, { type: 'in' });
    ask(guest, { type: 'in', owner: page.id });
    ask(page, { type: 'dive', layer: 'green' });
    await until(() => page.seat.placed.z > GREEN.z - GREEN.radius, 'both to be under');
    await guest.leave();
    const back = await join(key);
    expect(hullOf(back)).toBe(hullOf(page));
    expect(aboard(back)).toBe(true);
    await back.leave();
    // She is gone from under the water before they are back again: they stand on firm ground.
    ask(page, { type: 'up' });
    ask(page, { type: 'out' });
    await page.leave();
    const late = await join(key);
    expect(aboard(late)).toBe(false);
    expect(late.seat.placed.z).toBeLessThan(1000);
  });

  it('tells two who are down there where the other is', async () => {
    const a = await under();
    const b = await under([], 'green', [5, 5]);
    expect(hullOf(a)).not.toBe(hullOf(b));
    await until(
      () => a.last<Said<'moves'>>(ROOM.halfPint, 'moves')?.at.length === 2,
      'both of them',
    );
  });
});

describe('at the helm', () => {
  it('lets nobody go faster than she goes, or out of the layer', async () => {
    const page = await under();
    ask(page, { type: 'helm', x: 30, z: 0, vx: 0, vz: 0 });
    expect(await heard(page, 'put')).toMatchObject({ x: 0, z: 0 });
    ask(page, { type: 'helm', x: 0.4, z: 0, vx: 2, vz: 0 });
    expect(spot(page)[0]).toBe(GREEN.x);
    await until(() => page.seat.placed.x > GREEN.x + 0.3, 'her to move');
    expect(pint(page).holdsLine(page.seat)).toBeDefined();
  });

  it('has a fish stop for the lamp, and none without one', async () => {
    const page = await under(['lamp']);
    const { now } = await heard(page, 'charms');
    const at = pintFishAt(GREEN, 0, 0, undefined, now + 1);
    if (!at) throw new Error('no fish');
    pint(page).choose(page.seat, { go: 'green', at: [at.x, at.z] });
    await until(
      () =>
        page
          .last<Said<'charms'>>(ROOM.halfPint, 'charms')
          ?.charms.some((one) => one?.since !== undefined) === true,
      'a fish to stop',
    );
  });

  it('lets a line down beside a fish, which is what it is then', async () => {
    const page = await under();
    const { now } = await heard(page, 'charms');
    const at = pintFishAt(GREEN, 0, 0, undefined, now + 0.05);
    if (!at) throw new Error('no fish');
    pint(page).choose(page.seat, { go: 'green', at: [at.x, at.z] });
    expect(pint(page).holdsLine(page.seat)).toBeUndefined();
    expect(pint(page).lands(page.seat)).toMatchObject({ x: GREEN.x + at.x });
    const water = pint(page).water(page.seat);
    expect(water).toMatchObject({
      area: 'half-pint',
      habitat: 'the-green',
      seen: GREEN.swims[0]?.kind,
      wait: HALF_PINT.wait,
    });
    expect((await heard(page, 'charms', 1)).charms[0]?.until).toBeGreaterThan(now + 60);
    // In open water it is a line like any other.
    pint(page).choose(page.seat, { go: 'green', at: [0, 79] });
    expect(pint(page).water(page.seat)).toEqual({ area: 'half-pint', habitat: 'the-green' });
    expect(pint(await join()).water((await join()).seat)).toBeUndefined();
  });

  it('casts for real, straight down', async () => {
    const page = await under([], 'green', [0, 79]);
    page.room.send(ROOM.fishing, {
      ...{ type: 'cast', x: page.seat.placed.x, z: page.seat.placed.z, facing: 0, power: 0.5 },
    });
    await until(() => page.count(ROOM.fishing, 'fishing') > 0, 'the line to go down');
  });
});

describe('what is found', () => {
  it('is had once, by everybody aboard, and kept', async () => {
    const lamp = GREEN.finds.find(({ id }) => id === 'lamp');
    const page = await under([], 'green', [lamp?.x ?? 0, lamp?.z ?? 0]);
    expect(await refusal(page, { type: 'take', id: 'stove' })).toBe('away');
    ask(page, { type: 'take', id: 'lamp' });
    expect(await heard(page, 'got')).toMatchObject({ id: 'lamp', xp: lamp?.xp });
    expect(await refusal(page, { type: 'take', id: 'lamp' })).toBe('had');
    const id = page.playerId;
    await page.leave();
    const saved = await pages.store.load(id);
    expect(pintFoundOf(saved.quests)).toEqual(['lamp']);
    expect(saved.quests.find(({ quest }) => quest === HALF_PINT_RECORD)?.count).toBe(1);
    // And she has it when they are back.
    const again = await join(page.key);
    expect((await heard(again, 'found')).found).toEqual(['lamp']);
  });

  it('asks for the hand where it is rusted shut', async () => {
    const tin = GREEN.finds.find(({ id }) => id === 'tea-tin');
    const at: [number, number] = [tin?.x ?? 0, tin?.z ?? 0];
    const page = await under([], 'green', at);
    expect(await refusal(page, { type: 'take', id: 'tea-tin' })).toBe('shut');
    const other = await under(['hand'], 'green', at);
    ask(other, { type: 'take', id: 'tea-tin' });
    expect((await heard(other, 'got')).id).toBe('tea-tin');
  });

  it('goes over the edge with a stove, into the snow', async () => {
    const way = GREEN.ways.find(({ id }) => id === 'over-the-edge');
    const at: [number, number] = [way?.x ?? 0, way?.z ?? 0];
    const cold = await under(['lamp'], 'green', at);
    expect(await refusal(cold, { type: 'way', id: 'over-the-edge' })).toBe('shut');
    const page = await under(['stove'], 'green', at);
    ask(page, { type: 'way', id: 'over-the-edge' });
    expect(spot(page)).toEqual([SNOW.x, SNOW.z]);
  });

  it('is the sight of the whales, for whoever lies in their road', async () => {
    const page = await under(['stove'], 'snow', [0, -24]);
    pint(page).choose(page.seat, { whales: 0 });
    const { now } = await heard(page, 'charms', 1);
    expect(pintWhalesAt(SNOW, now + 40).length).toBeGreaterThan(0);
    pint(page).choose(page.seat, { whales: (SNOW.whales?.every ?? 0) - 31 });
    expect((await heard(page, 'got')).id).toBe('whales-road');
  });
});

describe('the hall and the pipe', () => {
  const by = (id: string): [number, number] => {
    const way = [...GREEN.ways, ...SNOW.ways].find((one) => one.id === id);
    return [way?.x ?? 0, way?.z ?? 0];
  };

  it('goes into the hall with everybody, finds the pane and comes back to her', async () => {
    const page = await under(['stove', 'hand'], 'snow', by('the-grate'));
    const hull = hullOf(page);
    ask(page, { type: 'way', id: 'the-grate' });
    expect(roomOf(page)).toBe(HALF_PINT.hall.room);
    await heard(page, 'went');
    const { find } = HALF_PINT.hall;
    expect(await refusal(page, { type: 'take', id: find.id })).toBe('away');
    page.stand(find.x, find.z);
    ask(page, { type: 'take', id: find.id });
    expect((await heard(page, 'got')).id).toBe('third-pane');
    expect(await refusal(page, { type: 'back' })).toBe('away');
    page.stand(HALF_PINT.hall.x, HALF_PINT.hall.z);
    ask(page, { type: 'back' });
    expect(hullOf(page)).toBe(hull);
    expect(spot(page)[0]).toBe(SNOW.x + by('the-grate')[0]);
    await until(
      () =>
        page
          .last<Said<'hulls'>>(ROOM.halfPint, 'hulls')
          ?.hulls.some(({ has }) => has.includes('third-pane')) === true,
      'the pane on her',
    );
  });

  it('comes up the pipe into the Scullery, and she goes home', async () => {
    const page = await under([], 'green', by('the-wrong-pipe'));
    ask(page, { type: 'way', id: 'the-wrong-pipe' });
    expect(roomOf(page)).toBe('scullery');
    expect(page.seat.aboard).toBeUndefined();
    expect(pint(page).outside(page.seat)).toBeUndefined();
  });
});

describe('a lost connection under water', () => {
  it('ends where they sat, and later than that at a landing', async () => {
    const key = `half-pint-${count++}`;
    const id = await pages.player(key);
    await pages.store.setQuest(id, { ...newQuest(HALF_PINT.errand), done: true });
    const page = await join(key);
    page.stand(YARD.x, YARD.z);
    ask(page, { type: 'in' });
    ask(page, { type: 'dive', layer: 'green' });
    const now = performance.now();
    await until(() => performance.now() > now + 1100);
    ask(page, { type: 'helm', x: 5, z: -3, vx: 0, vz: 0 });
    await page.leave();
    const back = await join(key);
    expect(aboard(back)).toBe(true);
    expect(spot(back)[0]).toBe(GREEN.x + 5);
    expect(spot(back)[1]).toBe(GREEN.z - 3);
    await back.leave();
    const saved = async () => readWhereabouts((await pages.store.load(id)).whereabouts);
    await until(async () => (await saved())?.dived !== undefined, 'it to be saved');
    const was = await saved();
    expect(Math.hypot((was?.x ?? 0) - YARD.x, (was?.z ?? 0) - YARD.z)).toBeLessThan(1);
    await pages.database.db
      .update(players)
      .set({ whereabouts: { ...was, at: Date.now() - (HALF_PINT.keeps + 5) * 1000 } })
      .where(eq(players.id, id));
    expect(aboard(await join(key))).toBe(false);
  });
});
