import { ARCHES, inRoom, LEDGE_RULES, ROPE_ROUND, SEA } from '@fishly/content';
import {
  type CourseMessage,
  gateAt,
  type LedgeMessage,
  newQuest,
  ROOM,
  ROPE_RECORD,
} from '@fishly/shared';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Water } from '../fishing/FishingHost.ts';
import { type Page, TestPages, until } from './testPages.ts';

/** The later rooms below the Godsdeep and the round of its town, through real connections. */
const pages = new TestPages();
beforeAll(() => pages.open(), 60_000);
afterAll(() => pages.close());

const { row, draught } = LEDGE_RULES;
interface Inside {
  state: { hour: number; paused: boolean; speed: number };
  ledges: {
    moved(seat: object): void;
    world: { hour(): number | undefined };
  };
  fleet: {
    boats: Map<
      string,
      { at: { x: number; z: number; facing: number }; saved: number; heardAt: number }
    >;
  };
}
const inside = (page: Page): Inside => page.server as unknown as Inside;
const HUSH = (row.snores + row.grace + 0.4) / 60;
const SNORE = 1 / 60;

/** Holds the hour, for the one who asks. */
function at(page: Page, hour: number | undefined): void {
  inside(page).ledges.world.hour = () => hour;
}

describe('the Dormitory', () => {
  it('blows back whoever moves in the hush, and lets by whoever stands or walks under the snoring', async () => {
    const page = await pages.join('row-ann');
    const { ledges } = inside(page);
    const stands = (x: number) => {
      const spot = inRoom(row.room, x, 0);
      page.stand(spot.x, spot.z);
      ledges.moved(page.seat);
      return spot;
    };
    at(page, SNORE);
    stands(-10);
    stands(-4);
    expect(page.count(ROOM.ledges, 'heard')).toBe(0);
    // Whoever stands is not heard, nor is a foot put down.
    at(page, HUSH);
    stands(-4);
    stands(-4 + row.slack / 2);
    const there = stands(-4 + row.slack / 2);
    expect(page.seat.placed.x).toBeCloseTo(there.x);
    stands(-2);
    await until(() => page.count(ROOM.ledges, 'heard') === 1, 'to be heard');
    expect(page.seat.placed).toMatchObject({ x: row.back.x, z: row.back.z });
    // By the doors nobody listens, and while the clock runs fast nobody can be asked to keep time.
    stands(-29);
    stands(-27);
    at(page, undefined);
    stands(0);
    stands(3);
    expect(page.count(ROOM.ledges, 'heard')).toBe(1);
  }, 20_000);
});

describe('the Draught', () => {
  it('blows until it is tucked in, and again for whoever lifts the corner, for them alone', async () => {
    const page = await pages.join('draught-ann');
    const { host, quests } = page.seat as unknown as {
      host: {
        options: { waterAt: (x: number, z: number, from: object, power: number) => Water };
      };
      quests: { records: Map<string, object> };
    };
    const spot = inRoom(draught.room, 0, 6);
    const from = inRoom(draught.room, 0, -2.4);
    const water = () => {
      page.stand(from.x, from.z);
      return host.options.waterAt(spot.x, spot.z, from, 0.5);
    };
    expect(water()).toMatchObject({
      habitat: draught.habitat,
      wait: draught.wait,
      temporaryLuck: draught.luck,
      depth: { longer: draught.longer },
    });
    const lift = async (): Promise<LedgeMessage> => {
      page.stand(draught.corner.x, draught.corner.z);
      return page.ask<LedgeMessage>(ROOM.ledges, { type: 'corner' }, 'corner', 'refused');
    };
    expect(await lift()).toEqual({ type: 'refused', problem: 'blows' });
    const { quest, step } = draught.calm;
    quests.records.set(quest, { ...newQuest(quest), step });
    expect(water().depth).toBeUndefined();
    expect(water().temporaryLuck).toBeUndefined();
    expect(await lift()).toEqual({ type: 'corner', isUp: true });
    expect(water().temporaryLuck).toBe(draught.luck);
    expect(await lift()).toEqual({ type: 'corner', isUp: false });
    expect(water().temporaryLuck).toBeUndefined();
    page.stand(from.x, from.z);
    expect(await page.ask(ROOM.ledges, { type: 'corner' }, 'corner', 'refused')).toEqual({
      type: 'refused',
      problem: 'away',
    });
  }, 20_000);
});

describe('the round of Soundings', () => {
  it('moves on the quest for it once, and keeps its best under a name of its own', async () => {
    const id = await pages.player('rope-sailor');
    await pages.store.give(id, [{ kind: 'boat', id: 'rowboat' }]);
    const page = await pages.join('rope-sailor');
    const place = SEA.places.find((one) => one.id === ARCHES.place);
    page.stand((place?.x ?? 0) - 5.8, (place?.z ?? 0) + 11.4);
    await page.ask(ROOM.boat, { type: 'call', boatId: 'rowboat' }, 'called');
    page.room.send(ROOM.boat, { type: 'board', ownerId: page.id });
    await until(() => page.seat.aboard?.ownerId === page.id, 'to board');
    const { quests } = page.seat as unknown as {
      quests: { take: (id: string, s: object) => unknown };
    };
    expect(
      quests.take('once-round-soundings', { level: 240, visited: ['godsdeep'] }),
    ).toBeDefined();
    const round = async () => {
      for (let gate = 0; gate <= ROPE_ROUND.gates.length; gate++) {
        const { x, z, ux, uz } = gateAt(ROPE_ROUND, gate);
        const afloat = inside(page).fleet.boats.get(page.id);
        if (!afloat) throw new Error('No boat');
        const [from, to] = [
          { x: x + uz, z: z - ux },
          { x: x - uz, z: z + ux },
        ];
        const facing = Math.atan2(to.x - from.x, to.z - from.z);
        Object.assign(afloat, { at: { ...from, facing }, saved: 6, heardAt: performance.now() });
        page.room.send(ROOM.boat, { type: 'sail', ...to, facing });
        await until(() => Math.hypot(afloat.at.x - to.x, afloat.at.z - to.z) < 0.2, `gate ${gate}`);
      }
    };
    await round();
    await until(() => page.count(ROOM.rope, 'finished') === 1, 'a time');
    type Finished = Extract<CourseMessage, { type: 'finished' }>;
    expect(page.last<Finished>(ROOM.rope, 'finished')).toMatchObject({ mark: 'swift' });
    await until(() => page.count(ROOM.quest, 'step') === 1, 'the quest to go on');
    await round();
    await until(() => page.count(ROOM.rope, 'finished') === 2, 'another');
    expect(page.count(ROOM.quest, 'step')).toBe(1);
    expect(page.count(ROOM.bells, 'finished') + page.count(ROOM.ring, 'finished')).toBe(0);
    await (page.server as unknown as { saved(): Promise<void> }).saved();
    const saved = await pages.store.load(page.playerId);
    expect(saved.quests.some(({ quest }) => quest === ROPE_RECORD)).toBe(true);
  }, 40_000);
});
