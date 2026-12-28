import { type DaftTask, NUISANCE, ROOT_WINDOW } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import { readAskRequest } from './asks.ts';
import {
  type DaftCaller,
  daftLook,
  daftTasks,
  daftTurn,
  newWatch,
  readDaft,
  writeDaft,
} from './daft.ts';
import { ownOrder, ownPlaces, readOwn, writeOwn } from './own.ts';
import { newQuest } from './quests.ts';
import {
  type Panes,
  readWindow,
  setPanes,
  shutWindow,
  type WindowKept,
  windowAnswer,
  writeWindow,
} from './rootWindow.ts';

const SEEDS = Array.from({ length: 300 }, (_, i) => i * 7919 + 13);

describe('an answer of a player’s own', () => {
  it('is the same for a number, and another for others', () => {
    const list = ['a', 'b', 'c', 'd', 'e', 'f'];
    expect(ownOrder(5, 'x', list)).toEqual(ownOrder(5, 'x', list));
    for (const seed of SEEDS) expect([...ownOrder(seed, 'x', list)].sort()).toEqual(list);
    const orders = new Set(SEEDS.map((seed) => ownOrder(seed, 'x', list).join('')));
    // Of 720 there are.
    expect(orders.size).toBeGreaterThan(200);
    expect(ownOrder(5, 'x', list)).not.toEqual(ownOrder(5, 'y', list));
  });

  it('is never how things stand already', () => {
    for (const seed of SEEDS) {
      const places = ownPlaces(seed, 'x', 6);
      expect([...places].sort()).toEqual([0, 1, 2, 3, 4, 5]);
      expect(places.some((one, i) => one === i)).toBe(false);
    }
  });

  it('is kept by puzzle, and whatever else is written there is left out', () => {
    const draws = new Map([
      ['cards', 12],
      ['root-window', 4_294_967_295],
    ]);
    expect(readOwn({ found: writeOwn(draws) })).toEqual(draws);
    expect(readOwn({ found: ['cards:x', 'nothing', 'daft:7'] })).toEqual(new Map([['daft', 7]]));
    expect(readOwn(undefined).size).toBe(0);
  });
});

describe('the window of the root', () => {
  const start = readWindow(ROOT_WINDOW);

  it('begins as nobody wants it, and is right for one order only', () => {
    for (const seed of SEEDS) {
      const answer = windowAnswer(ROOT_WINDOW, seed);
      expect(shutWindow(ROOT_WINDOW, seed, start, start.panes)).toMatchObject({
        right: 0,
        solved: false,
        shuts: 1,
      });
      const wrong = [...answer];
      [wrong[0], wrong[1]] = [answer[1] ?? 0, answer[0] ?? 0];
      expect(shutWindow(ROOT_WINDOW, seed, start, wrong)).toMatchObject({
        right: 4,
        solved: false,
      });
      expect(shutWindow(ROOT_WINDOW, seed, start, answer)).toMatchObject({ solved: true });
    }
  });

  it('comes right for whoever goes by its numbers, and for whoever does not', () => {
    const all = ordersOf([0, 1, 2, 3, 4, 5]);
    let most = 0;
    let sum = 0;
    for (const seed of SEEDS) {
      // Shuts it with any order that fits all it has been told.
      let kept: WindowKept = start;
      const told: { panes: Panes; right: number }[] = [];
      const order = ownOrder(seed, 'player', all);
      while (!kept.solved) {
        const set = setPanes(ROOT_WINDOW, seed, kept.shuts);
        const next = order.find(
          (one) =>
            set.every((pane) => one[pane] === kept.panes[pane]) &&
            told.every(({ panes, right }) => panes.filter((d, i) => d === one[i]).length === right),
        );
        if (!next) throw new Error('Nothing fits what the window said');
        kept = shutWindow(ROOT_WINDOW, seed, kept, next);
        told.push({ panes: kept.panes, right: kept.right ?? 0 });
      }
      most = Math.max(most, kept.shuts);
      sum += kept.shuts;
      // And whoever only ever shuts it again has all but two of the panes in the end.
      let idle = start;
      for (let i = 0; i < 40; i++) idle = shutWindow(ROOT_WINDOW, seed, idle, idle.panes);
      expect(idle.solved || idle.right === 4).toBe(true);
    }
    expect(sum / SEEDS.length).toBeGreaterThan(3);
    expect(sum / SEEDS.length).toBeLessThan(8);
    expect(most).toBeLessThan(14);
  });

  it('never takes back a pane that has set itself, whatever is sent', () => {
    const seed = 99;
    const answer = windowAnswer(ROOT_WINDOW, seed);
    let kept = start;
    for (let i = 0; i < 12; i++) {
      kept = shutWindow(ROOT_WINDOW, seed, kept, start.panes);
      for (const pane of setPanes(ROOT_WINDOW, seed, kept.shuts)) {
        expect(kept.panes[pane]).toBe(answer[pane]);
      }
      expect([...kept.panes].sort()).toEqual([0, 1, 2, 3, 4, 5]);
      // And the number is that of the panes one sees, also when one has just set itself.
      expect(kept.right).toBe(kept.panes.filter((drop, pane) => drop === answer[pane]).length);
    }
  });

  it('is kept through a break', () => {
    const kept = shutWindow(ROOT_WINDOW, 8, start, [1, 0, 2, 3, 5, 4]);
    const record = { ...newQuest('root-window'), count: kept.shuts, found: writeWindow(kept) };
    expect(readWindow(ROOT_WINDOW, record)).toEqual(kept);
    expect(readWindow(ROOT_WINDOW, { ...record, found: ['panes:000000'] }).panes).toEqual(
      start.panes,
    );
  });
});

function ordersOf(list: readonly number[]): number[][] {
  if (list.length === 0) return [[]];
  return list.flatMap((one) =>
    ordersOf(list.filter((other) => other !== one)).map((rest) => [one, ...rest]),
  );
}

describe('Nuisance', () => {
  const { every, stays, spots } = NUISANCE;

  it('is in one place at a time, goes, and comes round to all of them', () => {
    const start = every * 1000 * spots.length * 1000;
    for (const i of spots.keys()) {
      const at = start + i * every * 1000;
      expect(daftTurn(NUISANCE, at)).toMatchObject({ spot: i, left: stays });
      expect(daftTurn(NUISANCE, at + (stays - 1) * 1000)).toMatchObject({ spot: i, left: 1 });
      const away = daftTurn(NUISANCE, at + stays * 1000);
      expect(away.spot).toBeUndefined();
      expect(away.left).toBe(every - stays);
    }
  });

  it('wants no thing twice, and other things of each player and on each turn', () => {
    for (const seed of SEEDS) {
      const tasks = daftTasks(NUISANCE, seed, 4, 'daft');
      expect(tasks).toHaveLength(NUISANCE.asks.daft.tasks);
      expect(new Set(tasks).size).toBe(tasks.length);
    }
    const ids = (seed: number, turn: number) =>
      daftTasks(NUISANCE, seed, turn, 'daft')
        .map(({ id }) => id)
        .join();
    expect(new Set(SEEDS.map((seed) => ids(seed, 4))).size).toBeGreaterThan(250);
    expect(new Set(SEEDS.map((turn) => ids(1, turn))).size).toBeGreaterThan(250);
  });

  const SPOT = { x: 100, z: -50 };
  const caller = (x: number, z: number, more: Partial<DaftCaller> = {}): DaftCaller => ({
    x: SPOT.x + x,
    z: SPOT.z + z,
    facing: Math.PI,
    still: 0,
    ...more,
  });
  /** Whether a task is done after these looks, a fifth of a second apart. */
  function plays(task: DaftTask, looks: DaftCaller[], did?: string): boolean {
    const watch = { ...newWatch(), ...(did && { did }) };
    return looks.some((who) => daftLook(NUISANCE, task, watch, SPOT, who, 0.2));
  }
  const taskBy = (id: string): DaftTask => {
    const found = NUISANCE.tasks.find((one) => one.id === id);
    if (!found) throw new Error(id);
    return found;
  };
  const round = (turns: number, far = 2): DaftCaller[] =>
    Array.from({ length: 41 }, (_, i) => {
      const angle = (i / 40) * turns * 2 * Math.PI;
      return caller(Math.sin(angle) * far, Math.cos(angle) * far);
    });
  const times = (count: number, who: DaftCaller) => Array.from({ length: count }, () => who);

  it('knows the emote it asked for, near it', () => {
    expect(plays(taskBy('bow'), [caller(0, 2)], 'bow')).toBe(true);
    expect(plays(taskBy('bow'), [caller(0, 2)], 'wave')).toBe(false);
    expect(plays(taskBy('bow'), [caller(0, 9)], 'bow')).toBe(false);
    expect(plays(taskBy('bow'), [caller(0, 2)])).toBe(false);
  });

  it('counts standing still from when it asked, and not from before', () => {
    const post = caller(0, 2, { still: 600 });
    expect(plays(taskBy('still'), times(25, post))).toBe(false);
    expect(plays(taskBy('still'), times(31, post))).toBe(true);
    expect(plays(taskBy('still'), times(99, caller(0, 2, { still: 1 })))).toBe(false);
  });

  it('wants a back that is turned to it', () => {
    const facing = caller(0, 2, { still: 600 });
    expect(plays(taskBy('back'), times(60, facing))).toBe(false);
    expect(plays(taskBy('back'), times(60, { ...facing, facing: 0 }))).toBe(true);
  });

  it('counts how far round it one has gone, either way and not to and fro', () => {
    expect(plays(taskBy('once'), round(1))).toBe(true);
    expect(plays(taskBy('once'), round(-1))).toBe(true);
    expect(plays(taskBy('once'), round(0.8))).toBe(false);
    const half = round(0.45);
    expect(plays(taskBy('once'), [...half, ...[...half].reverse(), ...half])).toBe(false);
    expect(plays(taskBy('twice'), round(1))).toBe(false);
    expect(plays(taskBy('twice'), round(2))).toBe(true);
  });

  it('wants one to run off, and to come back', () => {
    expect(plays(taskBy('off'), [caller(0, 2), caller(0, 10)])).toBe(false);
    expect(plays(taskBy('off'), [caller(0, 2), caller(0, 10), caller(0, 3)])).toBe(true);
    expect(plays(taskBy('off'), [caller(0, 2), caller(0, 6), caller(0, 3)])).toBe(false);
  });

  it('remembers its last turn and the day', () => {
    const kept = { laughs: 3, turn: 1234, day: '2026-12-27', today: 2 };
    expect(readDaft({ count: 3, found: writeDaft(kept) })).toEqual(kept);
    expect(readDaft()).toEqual({ laughs: 0, turn: -1, day: '', today: 0 });
  });
});

describe('a request about them', () => {
  it('is read only if it is whole', () => {
    expect(readAskRequest({ type: 'cards', more: 1 })).toEqual({ type: 'cards' });
    expect(readAskRequest({ type: 'name', fish: 'dock-sprat' })).toBeDefined();
    expect(readAskRequest({ type: 'daft', size: 'daft' })).toBeDefined();
    expect(readAskRequest({ type: 'shut', panes: [5, 4, 3, 2, 1, 0] })).toBeDefined();
    for (const wrong of [
      null,
      'cards',
      { type: 'name', fish: 7 },
      { type: 'name', fish: '<b>' },
      { type: 'daft', size: 'huge' },
      { type: 'shut', panes: [0, 1, 2, 3, 4, 4] },
      { type: 'shut', panes: [0, 1, 2, 3, 4] },
      { type: 'shut', panes: ['0', '1', '2', '3', '4', '5'] },
      { type: 'pick' },
      { type: 'other' },
    ]) {
      expect(readAskRequest(wrong)).toBeUndefined();
    }
  });
});
