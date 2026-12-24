import { CASES, QUESTS, UNPAID_BILL } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import { type BillRun, beginServing, drawCalls, pour, readBillRequest } from './bill.ts';
import { clueWord, culpritOf, judge, maySay, type PersuadeTask, saidSoFar } from './persuade.ts';
import { createRandom } from './random.ts';

/** The round of the Unpaid Bill, the case of the thirteen plates, and talking somebody round. */

const rules = UNPAID_BILL;
const begun = (serving = 0, slips = 0): BillRun =>
  beginServing(rules, serving, slips, 100, createRandom(7));

describe('a round in the Unpaid Bill', () => {
  it('has nobody call twice, and more of them in every serving', () => {
    rules.servings.forEach((count, serving) => {
      for (let seed = 0; seed < 50; seed++) {
        const calls = drawCalls(rules, serving, createRandom(seed));
        expect(calls).toHaveLength(count);
        expect(new Set(calls).size).toBe(count);
      }
    });
  });

  it('is served in the order they called', () => {
    let run = begun();
    for (const [nth, guest] of run.order.entries()) {
      const came = pour(rules, run, guest, 101);
      if (nth === run.order.length - 1) expect(came.as).toBe('next');
      else {
        expect(came).toMatchObject({ as: 'served', run: { served: nth + 1 } });
        if (came.as === 'served') run = came.run;
      }
    }
    const last = begun(rules.servings.length - 1);
    const nearly = { ...last, served: last.order.length - 1 };
    expect(pour(rules, nearly, last.order.at(-1) ?? '', 101).as).toBe('whole');
  });

  it('forgives some slips, and none for a second glass', () => {
    const run = begun();
    const wrong = run.order[1] ?? '';
    expect(pour(rules, run, wrong, 101)).toMatchObject({
      as: 'slip',
      run: { slips: 1, served: 0 },
    });
    const tired = { ...run, slips: rules.slips - 1 };
    expect(pour(rules, tired, wrong, 101)).toEqual({ as: 'over', why: 'slips' });
    const one = { ...run, served: 1 };
    expect(pour(rules, one, run.order[0] ?? '', 101)).toEqual({ as: 'served', run: one });
    expect(pour(rules, run, run.order[0] ?? '', run.until + 1)).toEqual({
      as: 'over',
      why: 'late',
    });
  });

  it('reads only what a page may ask', () => {
    expect(readBillRequest({ type: 'serve', guest: 'hob' })).toEqual({
      type: 'serve',
      guest: 'hob',
    });
    for (const bad of [
      null,
      'tray',
      { type: 'serve' },
      { type: 'pay' },
      { type: 'serve', guest: 'x'.repeat(41) },
    ])
      expect(readBillRequest(bad)).toBeUndefined();
  });
});

const taskOf = (id: string): PersuadeTask => {
  const task = QUESTS.find((quest) => quest.id === id)?.steps.find(
    (step) => step.task.by === 'persuade',
  )?.task;
  if (task?.by !== 'persuade') throw new Error(`Nobody to talk round in ${id}`);
  return task;
};
const wayOf = (id: string) => {
  const way = CONTENT.persuasions[id];
  if (!way) throw new Error(`No way with ${id}`);
  return way;
};

describe('talking Captain Trewe round', () => {
  const task = taskOf('owing');
  const way = wayOf('owing');

  it('takes the right word in each round, and a wrong one costs nothing', () => {
    expect(judge(task, way, [], 'please')).toEqual({ as: 'no', said: [] });
    expect(judge(task, way, [], 'it-was-you')).toEqual({ as: 'on', said: ['it-was-you'] });
    expect(judge(task, way, ['it-was-you'], 'gold')).toEqual({ as: 'no', said: ['it-was-you'] });
    expect(judge(task, way, ['it-was-you'], 'read-it')).toEqual({ as: 'won' });
  });

  it('needs something to accuse him of', () => {
    const answer = task.rounds[1]?.answers.find(({ id }) => id === 'read-it');
    if (!answer) throw new Error('No such answer');
    expect(maySay(answer, { records: [], places: [] })).toBe(false);
    expect(maySay(answer, { records: [], places: ['trewes-glasses'] })).toBe(true);
  });

  it('forgets words that no longer fit the talk', () => {
    expect(saidSoFar(task, ['nonsense'])).toEqual([]);
    expect(saidSoFar(task, ['it-was-you', 'gold'])).toEqual(['it-was-you']);
  });
});

describe('the case of the thirteen plates', () => {
  const [rulesOf] = CASES;
  if (!rulesOf) throw new Error('No case');
  const task = taskOf(rulesOf.id);
  const way = wayOf(rulesOf.id);
  const owners = Array.from({ length: 400 }, (_, i) => `player-${i}`);

  it('is another one for each player, and always the same for one', () => {
    const count = new Map<string, number>();
    for (const owner of owners) {
      const who = culpritOf(rulesOf, owner)?.person ?? '';
      expect(culpritOf(rulesOf, owner)?.person).toBe(who);
      count.set(who, (count.get(who) ?? 0) + 1);
    }
    expect(count.size).toBe(rulesOf.suspects.length);
    for (const times of count.values()) expect(times).toBeGreaterThan(50);
  });

  it('can be solved by what one sees, and again by what one hears', () => {
    for (const culprit of rulesOf.suspects) {
      const seen = rulesOf.clues.map((clue) => [clue.spot, clueWord(clue, culprit)] as const);
      const fits = rulesOf.suspects.filter(({ marks }) =>
        seen.every(([spot, word]) => marks[spot] === undefined || marks[spot] === word),
      );
      expect(fits).toEqual([culprit]);
      const lied = rulesOf.suspects.filter(({ alibi }) =>
        seen.some(([spot, word]) => spot === alibi && word === 'fails'),
      );
      expect(lied).toEqual([culprit]);
      // Neither kind of trace is enough by itself.
      for (const spot of ['plate-prints', 'plate-spoon']) {
        const alike = rulesOf.suspects.filter(({ marks }) => marks[spot] === culprit.marks[spot]);
        expect(alike).toHaveLength(2);
      }
    }
  });

  it('tells nobody anything before the whole accusation is made', () => {
    for (const culprit of rulesOf.suspects) {
      for (const { id: who } of task.rounds[0]?.answers ?? []) {
        expect(judge(task, way, [], who, culprit)).toEqual({ as: 'on', said: [who] });
        for (const { id: how } of task.rounds[1]?.answers ?? []) {
          const isRight = who === culprit.person && how === culprit.alibi;
          const came = judge(task, way, [who], how, culprit);
          expect(came).toEqual(isRight ? { as: 'won' } : { as: 'no', said: [] });
        }
      }
    }
  });
});
