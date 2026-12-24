import { BREATH, SEA_MAP } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { insideOf, ROOM, type ServerMessage, WalkMap } from '@fishly/shared';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Water } from '../fishing/FishingHost.ts';
import { type Page, TestPages, until } from './testPages.ts';

/** The Bellows through a real room: who gets in, how one gets out, and what a breath does. */
const pages = new TestPages();
beforeAll(() => pages.open(), 30_000);
afterAll(() => pages.close());

const walk = new WalkMap(SEA_MAP);
const hatch = CONTENT.hidden.find(({ id }) => id === BREATH.hidden) ?? { x: 0, z: 0 };
const [ledge] = SEA_MAP.ways?.find(({ id }) => id === BREATH.way)?.walkways.slice(1) ?? [];
if (!ledge) throw new Error('No ledge');
const spots = (CONTENT.quests.find(({ id }) => id === 'say-ninety-nine')?.steps ?? []).flatMap(
  ({ task }) => (task.by === 'find' ? task.spots : []),
);
const [LOW, HIGH] = [BREATH.first + 0.6, BREATH.first + 2.2];

const hourIs = async (page: Page, hour: number): Promise<void> => {
  page.room.send(ROOM.clock, { hour, paused: true });
  const { state } = page.server;
  await until(() => Math.abs(state.hour - hour) < 0.01, `${hour} o'clock`);
};
/** Half of the Caldera's page, as if it had been fished. */
const learn = (page: Page): void => {
  const local = CONTENT.fish.filter(({ area }) => area === 'emberjaw-caldera');
  const { book } = page.seat;
  for (const { id } of local.slice(0, Math.ceil(local.length / 2))) {
    book.set(id, { ...[...book.values()][0], fishId: id, catches: 1, coats: [] } as never);
  }
};
const ask = (page: Page) =>
  page.ask(ROOM.quest, { type: 'place', place: BREATH.hidden }, 'refused', 'place');
const goDown = async (page: Page): Promise<void> => {
  learn(page);
  page.stand(BREATH.out.x, BREATH.out.z);
  page.room.send(ROOM.quest, { type: 'place', place: BREATH.hidden });
  await until(() => page.seat.inside === 'bellows', 'the Bellows');
};
const water = (page: Page, spot: { x: number; z: number }): Water | undefined => {
  const { host } = page.seat as unknown as {
    host: {
      options: {
        waterAt: (x: number, z: number, from: { x: number; z: number }) => Water | undefined;
      };
    };
  };
  return host.options.waterAt(spot.x, spot.z, spot);
};
const rest = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

describe('the way into the Bellows', () => {
  it('is shut without half of the page, and opens to whoever has it, who is paid once', async () => {
    const page = await pages.join('chest-one');
    page.stand(BREATH.out.x, BREATH.out.z);
    expect(await ask(page)).toMatchObject({ type: 'refused', problem: 'page' });
    expect(page.seat.inside).toBeUndefined();
    learn(page);
    page.stand(BREATH.out.x + 4, BREATH.out.z + 6);
    expect(await ask(page)).toMatchObject({ problem: 'away' });

    page.stand(BREATH.out.x, BREATH.out.z);
    const { coins } = page.seat.bag;
    expect(await ask(page)).toMatchObject({ found: true });
    await until(() => page.seat.inside === 'bellows', 'the Bellows');
    const paid = page.seat.bag.coins;
    expect(paid).toBeGreaterThan(coins);
    expect(page.server.state.players.get(page.id)?.inside).toBe('bellows');
    expect(page.seat.placed).toMatchObject({ x: BREATH.entrance.x, z: BREATH.entrance.z });

    page.room.send(ROOM.isle, { type: 'climb' });
    await until(() => page.seat.inside === undefined, 'the forge');
    expect(page.seat.placed).toMatchObject({ x: BREATH.out.x, z: BREATH.out.z });
    // Nobody is told of a hall they were never in.
    expect(page.count(ROOM.hall, 'left')).toBe(0);
    // Once in, the page is not asked about again.
    page.seat.book.clear();
    page.stand(BREATH.out.x, BREATH.out.z);
    page.room.send(ROOM.quest, { type: 'place', place: BREATH.hidden });
    await until(() => page.seat.inside === 'bellows', 'the Bellows again');
    expect(page.seat.bag.coins).toBe(paid);
  });

  it('lets nobody in from a boat, from a hall, with a trade open, a fish on or knocked out', async () => {
    const page = await pages.join('chest-two');
    learn(page);
    page.stand(hatch.x, hatch.z);
    const { seat, server } = page;
    const refused = async (problem: string) => {
      expect(await ask(page)).toMatchObject({ type: 'refused', problem });
      expect(seat.inside === 'bellows').toBe(false);
    };
    seat.aboard = { ownerId: page.id, on: { x: 0, z: 0, facing: 0, at: 0 } };
    await refused('away');
    delete seat.aboard;
    seat.inside = 'grotto';
    await refused('away');
    delete seat.inside;
    const { host } = seat as unknown as { host: { stage: string } };
    host.stage = 'fighting';
    await refused('away');
    host.stage = 'idle';
    const { trades, boss } = server as unknown as {
      trades: { isTrading: () => boolean };
      boss: { isHeld: () => boolean };
    };
    const [isTrading, isHeld] = [trades.isTrading, boss.isHeld];
    trades.isTrading = () => true;
    await refused('trading');
    trades.isTrading = isTrading;
    boss.isHeld = () => true;
    await refused('away');
    boss.isHeld = isHeld;
    // Asking to climb out of it from anywhere else does nothing.
    page.stand(0, 20);
    page.room.send(ROOM.isle, { type: 'climb' });
    await rest(150);
    expect(seat.placed).toMatchObject({ x: 0, z: 20 });
  });

  it('can be left after the connection dropped, and nobody wakes up in it', async () => {
    const page = await pages.join('chest-three');
    await goDown(page);
    const { server, id } = page;
    const heard = page.heard[ROOM.move]?.length ?? 0;
    const back = server.clients.getById(id);
    if (!back) throw new Error('No client');
    server.onReconnect(back);
    await until(() => (page.heard[ROOM.move]?.length ?? 0) > heard, 'word of where they are');
    expect(page.heard[ROOM.move]?.at(-1)).toMatchObject({ x: BREATH.entrance.x });
    page.room.send(ROOM.isle, { type: 'climb' });
    await until(() => page.seat.inside === undefined, 'the forge');

    // Gone for good and back again, as after a restart: at the quay, like everybody.
    await goDown(page);
    await page.leave();
    const again = await pages.join('chest-three');
    expect(again.seat.inside).toBeUndefined();
    expect(insideOf(again.seat.placed.x, again.seat.placed.z)).toBeUndefined();
  }, 20_000);
});

describe('a breath', () => {
  it('sets whoever is on a ledge back at the door, and leaves those on the breastbone where they are', async () => {
    const [one, two] = [await pages.join('chest-four'), await pages.join('chest-five')];
    await hourIs(one, LOW);
    await goDown(one);
    await goDown(two);
    const bone = spots[0] ?? { x: 0, z: 0 };
    one.stand(ledge.x, ledge.z);
    two.stand(bone.x, bone.z);
    // It holds while the lava is low.
    await rest(1200);
    expect(one.seat.placed).toMatchObject({ x: ledge.x, z: ledge.z });
    await hourIs(one, HIGH);
    await until(() => one.seat.placed.x === BREATH.entrance.x, 'the door', 4000);
    expect(one.seat.inside).toBe('bellows');
    expect(one.heard[ROOM.move]?.at(-1)).toMatchObject({ x: BREATH.entrance.x });
    expect(two.seat.placed).toMatchObject({ x: bone.x, z: bone.z });
    // Nobody walks out over the risen lava, whatever their page says.
    one.room.send(ROOM.move, { x: ledge.x, z: ledge.z, facing: 0 });
    await rest(150);
    expect(walk.inLava(one.seat.placed.x, one.seat.placed.z)).toBe(false);
  }, 20_000);

  it('holds a ledge under a player with a fish on until it is over', async () => {
    const page = await pages.join('chest-six');
    await hourIs(page, LOW);
    await goDown(page);
    page.stand(ledge.x, ledge.z);
    const { host } = page.seat as unknown as { host: { stage: string } };
    host.stage = 'fighting';
    await hourIs(page, HIGH);
    await rest(1300);
    expect(page.seat.placed).toMatchObject({ x: ledge.x, z: ledge.z });
    host.stage = 'idle';
    await until(() => page.seat.placed.x === BREATH.entrance.x, 'the door', 4000);
  }, 20_000);

  it('brings up other fish as the lava rises, and no cast lands on a dry ledge', async () => {
    const page = await pages.join('chest-seven');
    const lake = SEA_MAP.pools?.find(({ habitat }) => habitat === 'banked-fire');
    const [x = 0, z = 0] = lake?.outline[13] ?? [];
    const spot = { x: x * 0.9, z: BREATH.entrance.z + (z - BREATH.entrance.z) * 0.8 };
    await hourIs(page, LOW);
    expect(water(page, spot)).toMatchObject({ habitat: 'banked-fire', liquid: 'lava' });
    expect(water(page, ledge)).toBeUndefined();
    await hourIs(page, HIGH);
    expect(water(page, spot)).toMatchObject({ habitat: 'risen-fire', liquid: 'lava' });
    expect(water(page, ledge)).toMatchObject({ habitat: 'risen-fire' });
  });

  it('is fished down there, talked in and listened to, as out of doors', async () => {
    // The doctor asks nobody below the level of the rod she gives.
    await pages.player('chest-eight', undefined, { xp: 300_000 });
    const page = await pages.join('chest-eight');
    await goDown(page);
    const who = CONTENT.townsfolk.people.find(({ id }) => id === 'phyllida') ?? { x: 0, z: 0 };
    page.stand(who.x + 1, who.z);
    page.room.send(ROOM.quest, { type: 'take', quest: 'say-ninety-nine' });
    await until(
      () => [...page.seat.quests.taken].some(({ quest }) => quest === 'say-ninety-nine'),
      'the errand',
    );
    const [bone] = spots;
    if (!bone) throw new Error('Nothing to listen at');
    page.stand(bone.x, bone.z);
    page.room.send(ROOM.quest, { type: 'use', quest: 'say-ninety-nine', spot: bone.id });
    await until(
      () =>
        [...page.seat.quests.taken].some(
          ({ quest, step }) => quest === 'say-ninety-nine' && step === 1,
        ),
      'the next step',
    );
    // With any rod, in the dew by the door.
    const dew = SEA_MAP.pools?.find(({ habitat }) => habitat === 'breath-dew');
    const middle = (dew?.outline ?? []).reduce(
      (sum, [x, z], _, all) => ({ x: sum.x + x / all.length, z: sum.z + z / all.length }),
      { x: 0, z: 0 },
    );
    const from = Array.from({ length: 48 }, (_, i) => ({
      x: middle.x + 4.4 * Math.sin((i * Math.PI) / 24),
      z: middle.z + 4.4 * Math.cos((i * Math.PI) / 24),
    })).find((spot) => walk.fits(spot.x, spot.z));
    if (!from) throw new Error('Nowhere to stand');
    page.stand(from.x, from.z);
    const facing = Math.atan2(middle.x - from.x, middle.z - from.z);
    const { least, most } = CONTENT.cast.distance;
    const power = (4.4 - least) / (most - least);
    const request = { type: 'cast', ...from, facing, power };
    expect(
      await page.ask<ServerMessage>(ROOM.fishing, request, 'fishing', 'refused'),
    ).toMatchObject({ habitat: 'breath-dew' });
  });
});
