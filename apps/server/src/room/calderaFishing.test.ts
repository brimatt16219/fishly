import { HIDDEN_PLACES, placeNamed, QUESTS, SEA, SLEEPER, TOWNSFOLK } from '@fishly/content';
import { turned } from '@fishly/content/lanternquay';
import { CONTENT } from '@fishly/content/secret';
import { ROOM } from '@fishly/shared';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { Quests } from './Quests.ts';
import { type Page, SPRAT, TestPages, until } from './testPages.ts';

/** What there is to do at Emberjaw Caldera, through a real room. */
const pages = new TestPages();
beforeAll(() => pages.open(), 30_000);
afterAll(() => pages.close());

const place = placeNamed(SEA, 'emberjaw-caldera') ?? { x: 0, z: 0 };
const at = (x: number, z: number) => {
  const [toX, toZ] = turned(x, z);
  return { x: place.x + toX, z: place.z + toZ };
};
/** Past every level that a tale here asks for. */
const FAR = { xp: 5_000_000 };
const beside = (page: Page, person: string) => {
  const one = TOWNSFOLK.people.find(({ id }) => id === person);
  if (!one) throw new Error(`No ${person}`);
  page.stand(one.x, one.z);
};
const stepOf = (page: Page, quest: string) =>
  [...page.seat.quests.taken].find((record) => record.quest === quest);

// First, for his sigh lasts three minutes.
describe('a Threadbare', () => {
  it('makes him sigh in his sleep for everybody, once it has been shown', async () => {
    const page = await pages.join('finder');
    const { state } = page.server;
    page.room.send(ROOM.clock, { hour: 23, paused: true });
    await until(() => Math.abs(state.hour - 23) < 0.01, 'the night');
    const server = page.server as unknown as { show: (id: string, sight: object) => void };
    const landed = (fishId: string): void =>
      server.show(page.id, { type: 'landed', fish: { ...SPRAT, fishId } });
    landed('lost-wisdom');
    expect(state.sighs).toBe(false);
    landed('threadbare');
    expect(state.sighs).toBe(true);
  });
});

describe('the tale of what he held', () => {
  const tale = 'something-to-hold';

  it('goes on for everybody who is there when he is sung to sleep, and for nobody far away', async () => {
    // His tale asks for the level of the Caldera.
    const keys = ['held-singer', 'held-listener', 'held-absent'] as const;
    for (const key of keys) await pages.player(key, key, FAR);
    const singer = await pages.join(keys[0]);
    const listener = await pages.join(keys[1]);
    const absent = await pages.join(keys[2]);
    for (const page of [singer, listener, absent]) {
      beside(page, 'barnaby');
      await page.ask(ROOM.quest, { type: 'take', quest: tale }, 'quests');
    }
    listener.stand(at(1.2, 11).x, at(1.2, 11).z);
    absent.stand(2, 2);
    singer.room.send(ROOM.clock, { hour: 12.1, paused: true });
    const { state } = singer.server;
    await until(() => Math.abs(state.hour - 12.1) < 0.01, 'noon');
    for (const [i, anvil] of SLEEPER.tune.entries()) {
      expect(stepOf(listener, tale)).toMatchObject({ step: 0 });
      const spot = SLEEPER.anvils[anvil] ?? { x: 0, z: 0 };
      singer.stand(spot.x, spot.z);
      singer.room.send(ROOM.isle, { type: 'strike', anvil });
      await until(() => state.lullaby === i + 1, `stroke ${i + 1}`);
    }
    await until(() => stepOf(singer, tale)?.step === 1, 'the singer to go on');
    expect(stepOf(listener, tale)).toMatchObject({ step: 1 });
    expect(stepOf(absent, tale)).toMatchObject({ step: 0 });
  }, 20_000);

  it('has the listener come by boat, and hears of nobody swimming there', async () => {
    const page = await pages.join('ear-to-him');
    page.room.send(ROOM.clock, { quest: tale, step: 1, hour: 23, paused: true });
    await until(() => stepOf(page, tale)?.step === 1, 'the second step');
    const task = QUESTS.find(({ id }) => id === tale)?.steps[1]?.task;
    if (task?.by !== 'visit') throw new Error('No ear');
    const look = () =>
      (page.server as unknown as { questsAt: (seat: unknown) => void }).questsAt(page.seat);
    page.stand(task.x, task.z);
    look();
    expect(stepOf(page, tale)).toMatchObject({ step: 1 });
    page.seat.aboard = { ownerId: page.id, on: { x: 0, z: 0, facing: 0, at: 0 } };
    look();
    delete page.seat.aboard;
    expect(stepOf(page, tale)).toMatchObject({ step: 2 });
  });

  it('ends with the thread in a pocket, and is paid once', async () => {
    const page = await pages.join('holder');
    page.room.send(ROOM.clock, { quest: tale, step: 7 });
    await until(() => stepOf(page, tale)?.step === 7, 'the last step');
    beside(page, 'barnaby');
    const before = page.seat.bag.coins;
    await page.ask(ROOM.quest, { type: 'tell', quest: tale }, 'done');
    const prize = QUESTS.find(({ id }) => id === tale)?.prize.coins ?? 0;
    expect(page.seat.bag.coins).toBe(before + prize);
    expect(page.seat.bag.view().charms).toContain('loose-thread');
    page.room.send(ROOM.quest, { type: 'tell', quest: tale });
    await page.ask(ROOM.quest, { type: 'request', person: 'nobody' }, 'refused');
    expect(page.seat.bag.coins).toBe(before + prize);
  }, 20_000);
});

describe('what is asked for at the Caldera', () => {
  const maud = CONTENT.requests.people.find(({ person }) => person === 'maud');
  const inLavaAlone = CONTENT.fish
    .filter(
      ({ id, area }) =>
        area === 'emberjaw-caldera' && !CONTENT.secrets[id]?.habitats.includes('warm-shore'),
    )
    .map(({ id }) => id);

  it('is never a fish of the lava for somebody whose rods would burn', () => {
    if (!maud) throw new Error('No Maud');
    const asked = (heatproof: boolean) =>
      new Set(
        Array.from({ length: 100 }, (_, seed) => {
          const quests = new Quests(CONTENT, () => seed, undefined);
          return quests.ask(maud, { now: 1, strongest: 4000, heatproof })?.request.wants ?? [];
        }).flat(),
      );
    const dry = asked(false);
    expect(dry.size).toBeGreaterThan(2);
    expect(inLavaAlone.filter((id) => dry.has(id))).toEqual([]);
    expect(inLavaAlone.filter((id) => asked(true).has(id)).length).toBeGreaterThan(2);
  });
});

describe('the clear nostril', () => {
  it('sneezes whoever climbs in out onto the beach, and gives a title for it', async () => {
    const page = await pages.join('sneezed');
    const nose = HIDDEN_PLACES.find(({ id }) => id === 'left-nostril');
    if (!nose?.leads) throw new Error('No nose');
    page.stand(nose.x, nose.z);
    await page.ask(ROOM.quest, { type: 'place', place: nose.id }, 'place');
    expect(page.seat.placed).toMatchObject(nose.leads);
    page.room.send(ROOM.book, { type: 'title', title: 'bless-you' });
    const player = () => page.server.state.players.get(page.id);
    await until(() => player()?.title === 'bless-you', 'the title');
  });
});
