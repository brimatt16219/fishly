import '../../../../packages/shared/src/proving.ts';

import { HALF_PINT, inRoom, onQuay } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import {
  HALF_PINT_RECORD,
  newQuest,
  type PintMessage,
  pintFishAt,
  pintFoundOf,
  pintWhalesAt,
  ROOM,
  xpToNext,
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

/** Beside the shipwright, where boats are called. */
const YARD_DOCK = onQuay('boatDock', 0, -0.8);

/** The Half-Pint in a real room: who gets in, who steers, what is found, and what comes up again. */
const pages = new TestPages();
afterAll(() => pages.close());

const [YARD, BUOY] = HALF_PINT.entries;
const [GREEN, CORKS, SNOW, LAMPS, ROAD] = HALF_PINT.layers;
const [HALL, BEACH, SHORE, STOP] = HALF_PINT.halls;
if (!YARD || !BUOY || !GREEN || !CORKS || !SNOW || !LAMPS || !ROAD) throw new Error('no layers');
if (!HALL || !BEACH || !SHORE || !STOP) throw new Error('no halls');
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
    page.stand(YARD_DOCK.x, YARD_DOCK.z);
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
    // Other word of the shoals may come before the one of this fish.
    await until(
      () => (page.last<Said<'charms'>>(ROOM.halfPint, 'charms')?.charms[0]?.until ?? 0) > now + 60,
      'the fish to stay by the line',
    );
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
    // Worth more than a beginner's whole level, so it brings them the one level and no more.
    const level = xpToNext(1, CONTENT.levels);
    expect(lamp?.xp).toBeGreaterThan(level);
    expect(await heard(page, 'got')).toMatchObject({ id: 'lamp', xp: level });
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

  it('goes over the edge with a stove, among the Corks, and through the net into the snow', async () => {
    const way = GREEN.ways.find(({ id }) => id === 'over-the-edge');
    const at: [number, number] = [way?.x ?? 0, way?.z ?? 0];
    const cold = await under(['lamp'], 'green', at);
    expect(await refusal(cold, { type: 'way', id: 'over-the-edge' })).toBe('shut');
    const page = await under(['stove'], 'green', at);
    ask(page, { type: 'way', id: 'over-the-edge' });
    expect(spot(page)).toEqual([CORKS.x, CORKS.z]);
    const hole = CORKS.ways[0];
    const next = await under(['stove'], 'corks', [hole?.x ?? 0, hole?.z ?? 0]);
    ask(next, { type: 'way', id: 'through-the-net' });
    expect(spot(next)).toEqual([SNOW.x, SNOW.z]);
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
    expect(roomOf(page)).toBe(HALL.room);
    await heard(page, 'went');
    const { find } = HALL;
    expect(await refusal(page, { type: 'take', id: find.id })).toBe('away');
    page.stand(find.x, find.z);
    ask(page, { type: 'take', id: find.id });
    expect((await heard(page, 'got')).id).toBe('third-pane');
    expect(await refusal(page, { type: 'back' })).toBe('away');
    page.stand(HALL.x, HALL.z);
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

describe('the Corks', () => {
  const [cx = 0, cz = 0] = CORKS.corks?.spots[30] ?? [];
  const nudge = (page: Page) => ask(page, { type: 'helm', x: cx, z: cz, vx: 2, vz: 0 });

  it('have one bump at a time go through them, for everybody who is there', async () => {
    const page = await under(['stove'], 'corks', [cx, cz]);
    const other = await under(['stove'], 'corks', [0, 0]);
    // Whoever lies still among them nudges none.
    await new Promise((done) => setTimeout(done, 300));
    expect(page.count(ROOM.halfPint, 'bump')).toBe(0);
    nudge(page);
    const bump = await heard(other, 'bump');
    expect(bump.layer).toBe('corks');
    expect(Math.hypot(bump.x - cx, bump.z - cz)).toBeLessThan(2);
    nudge(page);
    await new Promise((done) => setTimeout(done, 400));
    expect(page.count(ROOM.halfPint, 'bump')).toBe(1);
    // It moves nobody of itself: the other lies where they lay.
    expect(spot(other)).toEqual([CORKS.x, CORKS.z]);
    // Who comes later hears of it too.
    const late = await under(['stove'], 'corks', [0, 0]);
    expect((await heard(late, 'bump')).at).toBe(bump.at);
  });

  it('carry whoever is under way as fast as the ring goes, and nobody without it', async () => {
    const { corks } = CORKS;
    if (!corks) throw new Error('no corks');
    const calm = await under(['stove'], 'corks', [-50, 0]);
    await new Promise((done) => setTimeout(done, 100));
    ask(calm, { type: 'helm', x: -46, z: 0, vx: 2, vz: 0 });
    expect(await heard(calm, 'put')).toMatchObject({ x: -50, z: 0 });
    const page = await under(['stove'], 'corks', [cx, cz]);
    // Towards the middle, where there is the most room.
    const long = Math.hypot(cx - 20, cz);
    const [ux, uz] = [(20 - cx) / long, -cz / long];
    ask(page, { type: 'helm', x: cx, z: cz, vx: ux * 2, vz: uz * 2 });
    const bump = await heard(page, 'bump');
    const began = performance.now() - (bump.now - bump.at) * 1000;
    for (let went = 0; went < corks.ride + 3; ) {
      await new Promise((done) => setTimeout(done, 100));
      went = Math.max(0, ((performance.now() - began) / 1000) * corks.runs - 2.4);
      const [x, z] = [cx + ux * went, cz + uz * went];
      ask(page, { type: 'helm', x, z, vx: ux * 2, vz: uz * 2 });
    }
    expect((await heard(page, 'got')).id).toBe('carried-along');
    expect(page.count(ROOM.halfPint, 'put')).toBe(0);
  });
});

describe('the wrong turn', () => {
  const way = SNOW.ways.find((one) => one.id === 'not-this-way');
  const at: [number, number] = [way?.x ?? 0, way?.z ?? 0];

  it('comes up on the beach that is shut, which has a ticket and a way back', async () => {
    const page = await under(['stove'], 'snow', at);
    const hull = hullOf(page);
    ask(page, { type: 'way', id: 'not-this-way' });
    expect(roomOf(page)).toBe(BEACH.room);
    // It is found by coming up on it.
    await until(() => page.seat.quests.places.includes('not-this-way'), 'the wrong turn found');
    page.stand(BEACH.find.x, BEACH.find.z);
    ask(page, { type: 'take', id: BEACH.find.id });
    expect((await heard(page, 'got')).id).toBe(BEACH.find.id);
    page.stand(BEACH.x, BEACH.z);
    ask(page, { type: 'back' });
    expect(hullOf(page)).toBe(hull);
    expect(spot(page)[0]).toBe(Math.floor(SNOW.x + at[0]));
  });
});

describe('what is hidden under water', () => {
  it('is found from within her', async () => {
    const laid = CONTENT.hidden.find(({ id }) => id === 'laid-for-eight');
    if (!laid) throw new Error('nothing laid');
    const page = await under(['stove'], 'green', [laid.x - GREEN.x, laid.z - GREEN.z]);
    await until(() => page.seat.quests.places.includes('laid-for-eight'), 'the table found');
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

/** Puts her somewhere else in her layer, as if she had gone there. */
function drift(page: Page, at: { x: number; z: number }): void {
  const index = Number(hullOf(page)?.split('-').at(-1));
  const { hulls } = pint(page) as unknown as {
    hulls: ({ at: { x: number; z: number; vx: number; vz: number } } | undefined)[];
  };
  const hull = hulls[index];
  if (!hull) throw new Error('She is in none of them');
  hull.at = { x: at.x, z: at.z, vx: 0, vz: 0 };
}
const foundIn = async (page: Page, id: string) => {
  await until(() => found(page).includes(id), `${page.key} to find ${id}`);
};
const found = (page: Page): readonly string[] =>
  (pint(page) as unknown as { foundBy(seat: Seat): readonly string[] }).foundBy(page.seat);

describe('the Lamps', () => {
  const [first, second] = LAMPS.lights?.buoys ?? [];
  if (!first || !second) throw new Error('no lights');

  it('have one flame, which lasts so long, and lights a buoy for everybody in the water', async () => {
    const page = await under(['lamp', 'third-pane'], 'lamps');
    const other = await under(['third-pane'], 'lamps', [60, 60]);
    const away = await under(['lamp'], 'green');
    await until(() => page.count(ROOM.halfPint, 'flame') > 1, 'a flame');
    expect(page.last(ROOM.halfPint, 'flame')).toMatchObject({ left: LAMPS.lights?.burns });
    drift(page, first);
    await foundIn(page, first.id);
    await foundIn(other, first.id);
    expect(found(away)).not.toContain(first.id);
    const told = () => page.last(ROOM.halfPint, 'lights') as unknown as Said<'lights'>;
    await until(() => told().lit === first.id, 'the light to come on');
    expect(told().burning).toEqual([first.id]);
    await until(() => page.count(ROOM.halfPint, 'got') > 0, 'the reward');
    // Paid once, however often one comes by.
    expect(page.count(ROOM.halfPint, 'got')).toBe(1);
    drift(page, { x: 0, z: 0 });
    drift(page, first);
    await new Promise((resolve) => setTimeout(resolve, 200));
    expect(page.count(ROOM.halfPint, 'got')).toBe(1);
  });

  it('stay dark for whoever has no lamp, or no flame left', async () => {
    const page = await under(['third-pane'], 'lamps');
    drift(page, first);
    await new Promise((resolve) => setTimeout(resolve, 200));
    expect(found(page)).not.toContain(first.id);
    const late = await under(['lamp', 'third-pane'], 'lamps', [40, 60]);
    drift(late, second);
    await new Promise((resolve) => setTimeout(resolve, 200));
    expect(found(late)).not.toContain(second.id);
  });

  it('burn where a friend has lit them, and are theirs who bring a flame', async () => {
    const page = await under(['lamp', 'third-pane', first.id], 'lamps', [60, 60]);
    const fresh = await under(['lamp', 'third-pane'], 'lamps');
    const { burning } = await heard(fresh, 'lights');
    expect(burning).toContain(first.id);
    expect(found(fresh)).not.toContain(first.id);
    drift(fresh, first);
    await foundIn(fresh, first.id);
    expect(aboard(page)).toBe(true);
  });

  it('give up the bell on the shore only when all five burn, and it opens the Road', async () => {
    const five = (LAMPS.lights?.buoys ?? []).map(({ id }) => id);
    const way = LAMPS.ways.find(({ id }) => id === 'the-shore');
    const page = await under(['lamp', 'third-pane', ...five.slice(1)], 'lamps', [
      way?.x ?? 0,
      way?.z ?? 0,
    ]);
    ask(page, { type: 'way', id: 'the-shore' });
    expect(roomOf(page)).toBe(SHORE.room);
    page.stand(SHORE.find.x, SHORE.find.z);
    expect(await refusal(page, { type: 'take', id: 'bell' })).toBe('shut');
    pint(page).choose(page.seat, { found: ['lamp', 'third-pane', ...five] });
    ask(page, { type: 'take', id: 'bell' });
    expect(found(page)).toContain('bell');
    expect(await refusal(page, { type: 'take', id: 'bell' })).toBe('had');
    page.stand(SHORE.x, SHORE.z);
    ask(page, { type: 'back' });
    expect(aboard(page)).toBe(true);
    const barrier = LAMPS.ways.find(({ id }) => id === 'the-barrier');
    drift(page, { x: barrier?.x ?? 0, z: barrier?.z ?? 0 });
    ask(page, { type: 'way', id: 'the-barrier' });
    expect(spot(page)).toEqual([ROAD.x, ROAD.z]);
  });

  it('lead by small lights to an arch, and through it into the Streets in a suit for it', async () => {
    const way = LAMPS.ways.find(({ id }) => id === 'the-back-streets');
    const page = await under(['lamp', 'third-pane'], 'lamps', [way?.x ?? 0, way?.z ?? 0]);
    expect(await refusal(page, { type: 'way', id: 'the-back-streets' })).toBe('suit');
    (page.seat.bag as unknown as { ownsMade: (kind: string, id: string) => boolean }).ownsMade = (
      _kind,
      id,
    ) => id === 'brass-suit';
    ask(page, { type: 'way', id: 'the-back-streets' });
    expect(roomOf(page)).toBe('choir-streets');
    expect(page.seat.aboard).toBeUndefined();
  });

  it('have a jelly that is gone through, not only seen', async () => {
    const page = await under(['lamp', 'third-pane'], 'lamps', [0, 26]);
    pint(page).choose(page.seat, { whales: 0 });
    const clock = pint(page) as unknown as { skew: number };
    clock.skew += 5;
    await new Promise((resolve) => setTimeout(resolve, 200));
    expect(found(page)).not.toContain('through-the-jelly');
    // By now it is over the lake.
    clock.skew += 40;
    await foundIn(page, 'through-the-jelly');
  });

  it('show the light of a boat to whoever is in the city', async () => {
    const peek = LAMPS.peeks?.[0];
    if (!peek) throw new Error('no window');
    const inside = await join();
    const at = inRoom(peek.room, 0, 8);
    inside.stand(at.x, at.z);
    const page = await under(['lamp', 'third-pane'], 'lamps', [peek.x, peek.z]);
    const { people } = await heard(page, 'peek');
    expect(people).toBe(roomOf(inside) === peek.room ? 1 : 0);
    expect(people).toBe(1);
    expect((await heard(inside, 'seen')).words).toBe(peek.within);
  });
});

describe('the Road', () => {
  const { miles } = ROAD;
  if (!miles) throw new Error('no milestones');
  const way = ROAD.ways.find(({ id }) => id === miles.way);
  if (!way) throw new Error('no stop');
  const passed = async (page: Page, many: number) => {
    await until(
      () =>
        (page.last(ROOM.halfPint, 'mile') as unknown as Said<'mile'> | undefined)?.passed === many,
      `${many} milestones`,
    );
  };

  it('counts milestones in their order, and has nothing at the end for a short cut', async () => {
    const page = await under(['third-pane', 'bell'], 'road');
    const [nine, eight, seven] = miles.stones;
    if (!nine || !eight || !seven) throw new Error('no stones');
    drift(page, nine);
    await passed(page, 1);
    drift(page, seven);
    await until(
      () => (page.last(ROOM.halfPint, 'mile') as { wrong?: string }).wrong === 'order',
      'a stone out of its turn',
    );
    drift(page, way);
    await until(
      () => (page.last(ROOM.halfPint, 'mile') as { wrong?: string }).wrong === 'end',
      'nothing at the end',
    );
    expect(await refusal(page, { type: 'way', id: way.id })).toBe('shut');
    expect(found(page)).not.toContain(miles.find);
  });

  it('leads whoever passes them all to the stop, and lets them out there', async () => {
    const page = await under(['third-pane', 'bell'], 'road');
    for (const [i, stone] of miles.stones.entries()) {
      drift(page, stone);
      await passed(page, i + 1);
    }
    drift(page, way);
    await foundIn(page, miles.find);
    ask(page, { type: 'way', id: way.id });
    expect(roomOf(page)).toBe(STOP.room);
    page.stand(STOP.find.x, STOP.find.z);
    ask(page, { type: 'take', id: 'nose' });
    expect(found(page)).toContain('nose');
    page.stand(STOP.x, STOP.z);
    ask(page, { type: 'back' });
    expect(aboard(page)).toBe(true);
    // From now on it is there at once.
    ask(page, { type: 'up' });
    ask(page, { type: 'dive', layer: 'road' });
    await passed(page, miles.stones.length);
    drift(page, way);
    ask(page, { type: 'way', id: way.id });
    expect(roomOf(page)).toBe(STOP.room);
  }, 20_000);

  it('knows how far somebody had come who loses the connection', async () => {
    const page = await under(['third-pane', 'bell'], 'road');
    pint(page).choose(page.seat, { miles: 4 });
    expect(pint(page).dived(page.seat)).toMatchObject({ layer: 'road', miles: 4 });
    const was = readWhereabouts({
      ...{ at: 1, x: 0, z: 0, facing: 0, on: 'none' },
      dived: { layer: 'road', x: 3, z: 4, entry: 'yard', miles: 4 },
    });
    expect(was?.dived).toEqual({ layer: 'road', x: 3, z: 4, entry: 'yard', miles: 4 });
    const again = await join();
    pint(again).choose(again.seat, { found: ['third-pane', 'bell'], go: 'yard' });
    if (was?.dived) expect(pint(again).back(again.seat, was.dived)).toBe(true);
    await passed(again, 4);
  });
});
