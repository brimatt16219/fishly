import { ARCHES, CHOIR, CHOIR_ROUND, inRoom, SEA } from '@fishly/content';
import { BELLS_RECORD, type CourseMessage, gateAt, newQuest, ROOM } from '@fishly/shared';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Water } from '../fishing/FishingHost.ts';
import { type Page, TestPages, until } from './testPages.ts';

/** The round of the bells of the Sunken Choir, and the lamps of its Streets, through real connections. */
const pages = new TestPages();
beforeAll(() => pages.open(), 30_000);
afterAll(() => pages.close());

type Finished = Extract<CourseMessage, { type: 'finished' }>;
interface Afloat {
  at: { x: number; z: number; facing: number };
  saved: number;
  heardAt: number;
}
interface Inside {
  fleet: { boats: Map<string, Afloat> };
  bells: { sailors: Map<string, { run?: { next: number; from: number } }> };
  choir: { whirls: { water: { course: { at: (t: number) => { x: number; z: number } } } }[] };
}
const inside = (page: Page): Inside => page.server as unknown as Inside;

/** Sails from one spot to another two metres off in one report. */
async function sails(page: Page, from: { x: number; z: number }, to: { x: number; z: number }) {
  const afloat = inside(page).fleet.boats.get(page.id);
  if (!afloat) throw new Error('No boat');
  const facing = Math.atan2(to.x - from.x, to.z - from.z);
  Object.assign(afloat, { at: { ...from, facing }, saved: 6 });
  afloat.heardAt = performance.now();
  page.room.send(ROOM.boat, { type: 'sail', ...to, facing });
  return afloat;
}
async function through(page: Page, gate: number): Promise<void> {
  const { x, z, ux, uz } = gateAt(CHOIR_ROUND, gate);
  const to = { x: x - uz, z: z + ux };
  const afloat = await sails(page, { x: x + uz, z: z - ux }, to);
  await until(() => Math.hypot(afloat.at.x - to.x, afloat.at.z - to.z) < 0.2, `gate ${gate}`);
}
const spot = ({ x, z }: { x: number; z: number }): [number, number] => [x, z];
const run = (page: Page) => inside(page).bells.sailors.get(page.id)?.run;

describe('the round of the bells', () => {
  it('moves on the quest for it, pays that once, and is over when a whirlpool has the boat', async () => {
    const id = await pages.player('bell-sailor');
    await pages.store.give(id, [{ kind: 'boat', id: 'rowboat' }]);
    const page = await pages.join('bell-sailor');
    const place = SEA.places.find((one) => one.id === ARCHES.place);
    page.stand((place?.x ?? 0) - 5.8, (place?.z ?? 0) + 11.4);
    await page.ask(ROOM.boat, { type: 'call', boatId: 'rowboat' }, 'called');
    page.room.send(ROOM.boat, { type: 'board', ownerId: page.id });
    await until(() => page.seat.aboard?.ownerId === page.id, 'to board');
    const { quests } = page.seat as unknown as {
      quests: { take: (id: string, s: object) => unknown };
    };
    quests.take('on-one-breath', { level: 200, visited: ['sunken-choir'] });
    // The round of the crown is another one: it does not hear of these gates.
    for (let gate = 0; gate <= CHOIR_ROUND.gates.length; gate++) await through(page, gate);
    await until(() => page.count(ROOM.bells, 'finished') === 1, 'a time');
    expect(page.count(ROOM.ring, 'finished')).toBe(0);
    expect(page.last<Finished>(ROOM.bells, 'finished')).toMatchObject({ mark: 'swift' });
    await until(() => page.count(ROOM.quest, 'step') === 1, 'the quest to go on');
    // Round again: a better time is a better time, and nothing more.
    for (let gate = 0; gate <= CHOIR_ROUND.gates.length; gate++) await through(page, gate);
    await until(() => page.count(ROOM.bells, 'finished') === 2, 'another');
    expect(page.count(ROOM.quest, 'step')).toBe(1);
    await (page.server as unknown as { saved(): Promise<void> }).saved();
    const saved = await pages.store.load(page.playerId);
    expect(saved.quests.some(({ quest }) => quest === BELLS_RECORD)).toBe(true);

    // A page that says how things stand by the whirlpools has its boat drawn by them.
    await through(page, 0);
    expect(run(page)).toBeDefined();
    const [west] = inside(page).choir.whirls;
    const mid = west?.water.course.at(performance.now() / 1000);
    if (!mid) throw new Error('No whirlpool');
    const edge = CHOIR.whirl.pool.curl - 6;
    await sails(page, { x: mid.x, z: mid.z + edge }, { x: mid.x + 1, z: mid.z + edge });
    await until(() => run(page) === undefined, 'the run to be over');
    for (let gate = 1; gate <= CHOIR_ROUND.gates.length; gate++) await through(page, gate);
    expect(page.count(ROOM.bells, 'finished')).toBe(2);
  }, 40_000);
});

describe('the lamps of the Streets', () => {
  it('make fish bite sooner there for whoever has lit them all, and for nobody else', async () => {
    const waits: number[] = [];
    for (const [who, isDone] of [
      ['lit-them', true],
      ['has-not', false],
    ] as const) {
      const page = await pages.join(who);
      const { host, quests } = page.seat as unknown as {
        host: { options: { waterAt: (x: number, z: number, from: object) => Water | undefined } };
        quests: { records: Map<string, object> };
      };
      const { quest } = CHOIR.quarters;
      if (isDone) quests.records.set(quest, { ...newQuest(quest), done: true });
      const water = host.options.waterAt(
        ...spot(inRoom('choir-streets', 0, -22)),
        inRoom('choir-streets', 0, -17),
      );
      expect(water?.habitat).toBe('drowned-streets');
      waits.push(water?.wait ?? 1);
    }
    expect(waits).toEqual([CHOIR.quarters.wait, 1]);
  }, 20_000);
});
