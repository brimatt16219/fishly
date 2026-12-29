import { CUPS, INSIDE_ROOMS, inRoom } from '@fishly/content';
import { type Done, type DoorRequest, legSeconds } from '@fishly/shared';
import { describe, expect, it } from 'vitest';
import type { Spark, Sparks } from '../effects/Sparks';
import type { ModelLibrary } from '../models/ModelLibrary';
import { CupShow } from './CupShow';
import { InsideShow } from './InsideShow';

const setUp = () => {
  const asked: DoorRequest[] = [];
  const said: string[] = [];
  const sparks: Spark[] = [];
  const done: Done = { records: [], places: [] };
  const show = new InsideShow({
    sparks: { share: 1, add: (spark: Spark) => sparks.push(spark) } as unknown as Sparks,
    play: () => {},
    playAt: () => {},
    done: () => done,
    ask: (request) => asked.push(request),
    say: (words) => said.push(words),
    darken: () => {},
  });
  return { show, asked, said, sparks, done };
};
const quest = (step: number) => [{ quest: 'cups-that-went-under', step, done: false }];

describe('the insides, as the page has them', () => {
  it('go through an open door by walking into it, once, and never through a shut one', () => {
    const { show, asked, said, done } = setUp();
    const out = inRoom('cup-house', 1.4, 3);
    expect(show.walk(out, 1)).toBe(true);
    // Not again before the room has answered.
    expect(show.walk(out, 1.2)).toBe(false);
    expect(asked).toEqual([{ type: 'through', door: 'cup-house-door', side: 'b' }]);
    show.arrived();
    const back = inRoom('cup-house', 2.9, -2.8);
    expect(show.walk(back, 2)).toBe(false);
    const shut = show.doors.find(({ door, side }) => door.id === 'cup-house-back' && side === 'a');
    if (!shut) throw new Error('No back door');
    expect(show.hasButton(shut)).toBe(true);
    show.go(shut, 2);
    expect(said).toHaveLength(1);
    expect(asked).toHaveLength(1);
    done.records = quest(2);
    expect(show.hasButton(shut)).toBe(false);
    expect(show.walk(back, 3)).toBe(true);
    // An answer that never comes does not keep it dark for ever.
    expect(show.isWaiting(3.5)).toBe(true);
    expect(show.isWaiting(6)).toBe(false);
  });

  it('look otherwise once something has been done there, for whoever did it', () => {
    const { show, done } = setUp();
    const room = INSIDE_ROOMS.find((one) => one.room.id === 'scullery');
    if (!room) throw new Error('No scullery');
    const before = show.lightOf(room);
    done.records = quest(3);
    const after = show.lightOf(room);
    expect(after.strength).toBeGreaterThan(before.strength);
    expect(after.ambient).toBeGreaterThan(before.ambient);
  });

  it('have what lies behind a door ready before it is reached, and little else', () => {
    const { show } = setUp();
    expect(show.wanted({ x: -18, z: -8 })).toEqual({ packs: [], rooms: { near: [] } });
    const step = show.wanted({ x: 111.8, z: 386 });
    expect(step.packs).toEqual(['inside-coral']);
    expect(step.rooms.near).toContain('cup-house');
    const within = show.wanted(inRoom('scullery', 7.7, -4.4));
    expect(within.rooms.here).toBe('scullery');
    expect(within.rooms.near).toContain('high-shelf');
  });

  it('let small things drift where they say, and nothing out of doors', () => {
    const { show, sparks } = setUp();
    const at = { ...inRoom('scullery', 0, 5), y: 1 };
    for (let i = 0; i < 1200; i++) show.update(1 / 60, i / 60, at);
    expect(sparks.length).toBeGreaterThan(30);
    expect(sparks.length).toBeLessThan(130);
    sparks.length = 0;
    for (let i = 0; i < 600; i++) show.update(1 / 60, i / 60, { x: 2, y: 1, z: 12 });
    expect(sparks).toEqual([]);
  });
});

describe('a cup on the page', () => {
  it('says where it has got to, when it leaves, and what came of it', () => {
    const cups = new CupShow({
      models: { holds: () => false } as unknown as ModelLibrary,
      sparks: { add: () => {} } as unknown as Sparks,
      ownId: () => 'me',
      ripple: () => {},
      splash: () => {},
      playAt: () => {},
      play: () => {},
      say: () => {},
      announce: () => {},
      ask: () => {},
    });
    const player = { x: 128, z: 356 };
    cups.update(100, player);
    expect(cups.goal).toBeUndefined();
    cups.hear({ type: 'cup', by: 'somebody', course: 'stair', ago: 3 });
    cups.update(101, player);
    expect(cups.goal).toBeUndefined();
    cups.hear({ type: 'cup', by: 'me', course: 'stair', ago: 0 });
    cups.update(102, player);
    expect(cups.goal).toContain('the top pool');
    expect(cups.at).toBeDefined();
    const [first] = CUPS.courses[0]?.legs ?? [];
    if (!first) throw new Error('No way');
    const stays = legSeconds(CUPS, first);
    cups.update(101 + stays - 3, player);
    expect(cups.goal).toContain('leaves the top pool in 3');
    cups.hear({ type: 'beside', waters: 1, of: 5 });
    cups.update(101 + stays + 2, player);
    expect(cups.goal).toContain('the third step. Cast beside it 1/5');
    cups.update(101 + 400, player);
    cups.hear({ type: 'over', waters: 1, of: 5 });
    expect(cups.goal).toContain('1 of 5');
  });
});
