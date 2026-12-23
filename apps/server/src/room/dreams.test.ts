import { DREAMS, INSIDE_ROOMS, INSIDES, inRoom } from '@fishly/content';
import { type DoorMessage, type DreamMessage, insideAt, ROOM, thresholdsOf } from '@fishly/shared';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Water } from '../fishing/FishingHost.ts';
import { type Page, TestPages, until } from './testPages.ts';

/** Whispering to the giant of Emberjaw, and the door that is open by night, through a real room. */
const pages = new TestPages();
beforeAll(() => pages.open(), 30_000);
afterAll(() => pages.close());

const doors = thresholdsOf(INSIDES, INSIDE_ROOMS);
const before = (id: string) => {
  const back = doors.find(({ door, side }) => door.id === id && side === 'b');
  if (!back) throw new Error(id);
  return back.to;
};
const inside = (page: Page) =>
  page.server as unknown as {
    dreams: {
      dreams: Map<string, { word: string; at: number }>;
      landed(seat: Page['seat'], habitat: string): void;
      tick(): void;
    };
    state: { hour: number };
  };
const roomOf = (page: Page) =>
  insideAt(INSIDE_ROOMS, page.seat.placed.x, page.seat.placed.z)?.room.id;
const waterAt = (page: Page, x: number, z: number): Water | undefined =>
  (
    page.seat as unknown as {
      host: {
        options: {
          waterAt: (x: number, z: number, from: { x: number; z: number }) => Water | undefined;
        };
      };
    }
  ).host.options.waterAt(x, z, page.seat.placed);
const told = <T extends DreamMessage['type']>(page: Page, type: T) =>
  page.last(ROOM.within, type) as Extract<DreamMessage, { type: T }> | undefined;
const whisper = (page: Page, word: string): void => {
  page.room.send(ROOM.within, { type: 'whisper', word });
};
const pool = inRoom(DREAMS.room, 0.6, 0.4);

describe('a word in his ear', () => {
  it('opens his eyelid onto a dream of it, for whoever whispered it and nobody else', async () => {
    const page = await pages.join('whisperer');
    const other = await pages.join('no-dreamer');
    const lid = before('his-lid');
    page.stand(lid.x, lid.z);
    const shut = await page.ask<DoorMessage>(
      ROOM.door,
      { type: 'through', door: 'his-lid', side: 'a' },
      'refused',
    );
    expect(shut.problem).toBe('shut');
    whisper(page, 'snow');
    await until(() => told(page, 'unheard')?.problem === 'away', 'a word on standing by the horn');

    page.stand(DREAMS.horn.x, DREAMS.horn.z);
    whisper(page, 'night');
    await until(() => told(page, 'unheard')?.problem === 'shut', 'a word on what is not known');
    whisper(page, 'snow');
    await until(() => told(page, 'dream')?.word === 'snow', 'the dream');

    page.stand(lid.x, lid.z);
    page.room.send(ROOM.door, { type: 'through', door: 'his-lid', side: 'a' });
    await until(() => roomOf(page) === DREAMS.room, 'the dream itself');
    expect(waterAt(page, pool.x, pool.z)).toMatchObject({ habitat: 'dream-snow' });
    // Somebody with no dream who stood there would have nothing to fish in.
    const { x, z } = page.seat.placed;
    other.stand(x, z);
    expect(waterAt(other, pool.x, pool.z)).toBeUndefined();

    // Near its end they bite sooner, and then he turns over.
    const dream = inside(page).dreams.dreams.get(page.seat.id);
    if (!dream) throw new Error('No dream');
    dream.at -= DREAMS.lasts - 20;
    expect(waterAt(page, pool.x, pool.z)?.wait).toBe(DREAMS.deepest.wait);
    dream.at -= 30;
    inside(page).dreams.tick();
    await until(() => told(page, 'woke') !== undefined, 'the end of it');
    expect(roomOf(page)).toBeUndefined();
    expect(Math.hypot(page.seat.placed.x - lid.x, page.seat.placed.z - lid.z)).toBeLessThan(1);
    await page.leave();
    await other.leave();
  });

  it('keeps what was fished in, for good', async () => {
    const page = await pages.join('dream-keeper');
    inside(page).dreams.landed(page.seat, 'dream-sea');
    inside(page).dreams.landed(page.seat, 'dream-sea');
    inside(page).dreams.landed(page.seat, 'ear-water');
    await until(() => told(page, 'dreamt')?.words.length === 1, 'what hangs over his eye');
    await page.leave();
    const again = await pages.join('dream-keeper');
    await until(() => told(again, 'dreamt') !== undefined, 'what was kept');
    expect(told(again, 'dreamt')?.words).toEqual(['sea']);
    await again.leave();
  });
});

describe('the very small door', () => {
  it('is on the latch by night, for whoever has knocked', async () => {
    const page = await pages.join('small-thinker');
    const at = before('very-small-way');
    page.stand(at.x, at.z);
    const ask = () =>
      page.ask<DoorMessage>(
        ROOM.door,
        { type: 'through', door: 'very-small-way', side: 'a' },
        'refused',
      );
    inside(page).state.hour = 23;
    expect((await ask()).problem).toBe('shut');
    (page.seat.quests as unknown as { found: string[] }).found.push('very-small-door');
    inside(page).state.hour = 12;
    expect((await ask()).problem).toBe('shut');
    inside(page).state.hour = 23;
    page.room.send(ROOM.door, { type: 'through', door: 'very-small-way', side: 'a' });
    await until(() => roomOf(page) === 'night-exchange', 'the exchange');
    await page.leave();
  });
});
