import { DUSKQUILL_RULES, INSIDE_ROOMS, type LessonId, RELICS } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { type QuestRecord, SCHOOL_RECORD, type SchoolMessage } from '@fishly/shared';
import { describe, expect, it } from 'vitest';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';
import { School } from './School.ts';

const { school: rules } = DUSKQUILL_RULES;
const DAY = 86_400_000;
const TALE_DONE = [{ quest: 'a-place-is-kept', step: 99, count: 0, done: true, found: [] }];

function room({
  level = 130,
  quests = TALE_DONE as unknown as QuestRecord[],
  saved = [] as string[],
} = {}) {
  const said: SchoolMessage[] = [];
  const kept: QuestRecord[] = [];
  const got = { relics: [] as string[], coins: [] as number[], lessons: [] as LessonId[] };
  const time = { now: 100, wall: Date.UTC(2027, 5, 10, 12), hour: 22 };
  const at = { room: '' };
  const seat = {
    id: 'one',
    placed: { x: 0, z: 0 },
    host: { busy: false, level },
    quests: { taken: quests },
  } as unknown as Seat;
  const store = { setQuest: (_: string, record: QuestRecord) => kept.push(record) };
  const around = {
    content: {
      duskquill: DUSKQUILL_RULES,
      fish: CONTENT.fish,
      secrets: CONTENT.secrets,
      areas: CONTENT.areas,
    },
    send: (_: Seat, __: string, message: SchoolMessage) => said.push(message),
    write: (_: Seat, run: (to: typeof store, who: string) => void) => run(store, 'who'),
  };
  let seed = 1;
  const school = new School(around as unknown as Around, {
    now: () => time.now,
    wall: () => time.wall,
    hour: () => time.hour,
    seed: () => seed++,
    roomOf: () => at.room,
    wage: () => ({ coins: 6_000, xp: 12_000 }),
    pay: (_, record, { coins }) => {
      kept.push(record);
      got.coins.push(coins);
    },
    give: (_, record, relic) => {
      kept.push(record);
      got.relics.push(relic);
    },
    passed: (_, lesson) => got.lessons.push(lesson),
    random: () => 0.5,
  });
  school.arrived(seat, [
    {
      quest: SCHOOL_RECORD,
      step: 0,
      count: 0,
      done: false,
      found: saved,
    } as unknown as QuestRecord,
  ]);
  const stand = (spot: { room: string; x: number; z: number }) => {
    at.room = spot.room;
    const sea = INSIDE_ROOMS.find((one) => one.room.id === spot.room)?.sea ?? { x: 0, z: 0 };
    Object.assign(seat.placed, { x: sea.x + spot.x, z: sea.z + spot.z });
  };
  const boardOf = (id: LessonId) => {
    const found = rules.lessons.find((one) => one.id === id);
    if (!found) throw new Error(id);
    return found.at;
  };
  const last = () => said.at(-1);
  /** Answers signs until the lesson is over. */
  const answerAll = (isRight = true) => {
    for (let i = 0; i < 20; i++) {
      const task = said.filter((one) => one.type === 'task').at(-1);
      if (task?.type !== 'task' || task.task.by !== 'sign') throw new Error('no sign');
      const path = task.task.back ? [...task.task.points].reverse() : [...task.task.points];
      const before = said.length;
      school.receive(seat, { type: 'answer', path: isRight ? path : [] });
      const end = said.slice(before).find((one) => one.type === 'ended');
      if (end) return end;
    }
    throw new Error('it never ends');
  };
  return { school, seat, said, kept, got, time, stand, boardOf, last, answerAll };
}

describe('the school of Duskquill', () => {
  it('teaches at the board, from the right step, and nowhere else', () => {
    const { school, seat, stand, boardOf, last } = room({ quests: [] });
    school.receive(seat, { type: 'begin', lesson: 'signs' });
    expect(last()).toEqual({ type: 'refused', problem: 'away' });
    stand(boardOf('signs'));
    school.receive(seat, { type: 'begin', lesson: 'signs' });
    expect(last()).toEqual({ type: 'refused', problem: 'quest' });
  });

  it('keeps a lesson that was passed, tells the tale of it, and pays nothing twice', () => {
    const { school, seat, stand, boardOf, kept, got, answerAll } = room();
    stand(boardOf('signs'));
    school.receive(seat, { type: 'begin', lesson: 'signs' });
    expect(answerAll()).toMatchObject({ passed: true, first: true });
    expect(school.hasPassed(seat, 'signs')).toBe(true);
    school.receive(seat, { type: 'begin', lesson: 'signs' });
    expect(answerAll()).toEqual({ type: 'ended', lesson: 'signs', passed: true });
    expect(kept).toHaveLength(1);
    expect(got.lessons).toEqual(['signs', 'signs']);
    // One that is over takes no more answers.
    school.receive(seat, { type: 'answer', path: [0, 1] });
    expect(kept).toHaveLength(1);
  });

  it('gives one relic for the higher lesson, once, from level 120', () => {
    const low = room({ level: 119 });
    low.stand(low.boardOf('unwritten'));
    low.school.receive(low.seat, { type: 'begin', lesson: 'unwritten' });
    expect(low.last()).toEqual({ type: 'refused', problem: 'level' });
    const { school, seat, stand, boardOf, got, answerAll } = room({ saved: ['signs'] });
    stand(boardOf('unwritten'));
    for (let i = 0; i < 2; i++) {
      school.receive(seat, { type: 'begin', lesson: 'unwritten' });
      expect(answerAll()).toMatchObject({ passed: true });
    }
    expect(got.relics).toEqual(['unwritten-relic']);
  });

  it('lets nobody pass who is wrong', () => {
    const { school, seat, stand, boardOf, got, kept, answerAll } = room();
    stand(boardOf('signs'));
    school.receive(seat, { type: 'begin', lesson: 'signs' });
    expect(answerAll(false)).toMatchObject({ passed: false });
    expect(kept).toHaveLength(0);
    expect(got.lessons).toHaveLength(0);
  });

  it('has the table take the old relics after one lesson, and the new one after the other', () => {
    const relic = (id: string) => {
      const found = RELICS.find((one) => one.id === id);
      if (!found) throw new Error(id);
      return found;
    };
    const may = (saved: string[]) => {
      const { school, seat } = room({ saved });
      return ['clay-relic', 'unwritten-relic'].map((id) => school.mayEnchant(seat, relic(id)));
    };
    expect(may([])).toEqual([false, false]);
    expect(may(['signs'])).toEqual([true, false]);
    expect(may(['signs', 'unwritten'])).toEqual([true, true]);
  });

  it('does not believe a page about its seconds on the fire', () => {
    const { school, seat, stand, boardOf, said, time } = room();
    stand(boardOf('kettle'));
    school.receive(seat, { type: 'begin', lesson: 'kettle' });
    school.receive(seat, { type: 'light' });
    time.now += 30;
    // The right time by its own count, but it was half a minute.
    school.receive(seat, { type: 'off', held: 2.5 });
    expect(said).toContainEqual({ type: 'marked', right: false });
    // Without a fire there is nothing to take it off.
    const before = said.length;
    school.receive(seat, { type: 'off', held: 2.5 });
    expect(said).toHaveLength(before);
  });

  it('opens the telescope at night, to whoever knows the stars', () => {
    const { telescope } = rules;
    const novice = room();
    novice.stand(telescope);
    novice.school.receive(novice.seat, { type: 'begin', lesson: 'telescope' });
    expect(novice.last()).toEqual({ type: 'refused', problem: 'lesson' });
    const { school, seat, stand, time, last } = room({ saved: ['stars'] });
    stand(telescope);
    time.hour = 12;
    school.receive(seat, { type: 'begin', lesson: 'telescope' });
    expect(last()).toEqual({ type: 'refused', problem: 'asleep' });
    time.hour = 23;
    school.receive(seat, { type: 'begin', lesson: 'telescope' });
    expect(last()).toMatchObject({ type: 'task', lesson: 'telescope' });
  });

  it('pays for the first night of a day only', () => {
    const { school, seat, stand, time, got, said } = room({ saved: ['stars'] });
    stand(rules.telescope);
    const night = () => {
      school.receive(seat, { type: 'begin', lesson: 'telescope' });
      for (let i = 0; i < 9; i++) {
        const task = said.filter((one) => one.type === 'task').at(-1);
        if (task?.type !== 'task' || task.task.by !== 'sky') throw new Error('no sky');
        const { stars, picture } = task.task.sky;
        const before = said.length;
        for (let quarters = 0; quarters < 4; quarters++) {
          const path = picture.map(([x, y]) => {
            let spot = [x, y] as [number, number];
            for (let k = 0; k < quarters; k++) spot = [12 - spot[1], spot[0]];
            return stars.findIndex((star) => star[0] === spot[0] && star[1] === spot[1]);
          });
          if (path.includes(-1)) continue;
          school.receive(seat, { type: 'answer', path });
          break;
        }
        if (said.slice(before).some((one) => one.type === 'ended')) return;
      }
    };
    night();
    night();
    expect(got.coins).toHaveLength(1);
    time.wall += DAY;
    night();
    expect(got.coins).toHaveLength(2);
    // Six minutes' work.
    expect(got.coins[0]).toBe(Math.round((6_000 * rules.telescope.minutes) / 60));
  });
});
