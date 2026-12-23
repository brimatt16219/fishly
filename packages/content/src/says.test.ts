import { describe, expect, it } from 'vitest';
import { CONTENT, validate } from './secret.ts';
import type { Say } from './talkTypes.ts';
import type { Content, Quest, Townsperson } from './types.ts';

const everyone = [
  ...CONTENT.townsfolk.people,
  ...CONTENT.dawdler.people,
  ...CONTENT.raftmarket.people,
  ...CONTENT.pastFolk,
];
const [first, ...others] = CONTENT.townsfolk.people as [Townsperson, ...Townsperson[]];

/** What the checker says of our data when somebody says this as well. */
function problemsWith(say: Say, who: Partial<Townsperson> = {}): string[] {
  const person = { ...first, ...who, says: [...(first.says ?? []), say] };
  const content: Content = {
    ...CONTENT,
    townsfolk: { ...CONTENT.townsfolk, people: [person, ...others] },
  };
  return validate(content);
}
const withQuest = (change: Partial<Quest>): string[] => {
  const at = CONTENT.quests.findIndex(({ id }) => id === 'the-old-stick');
  const quests = CONTENT.quests.map((quest, i) => (i === at ? { ...quest, ...change } : quest));
  return validate({ ...CONTENT, quests });
};

describe('what people say of what they notice', () => {
  it('is something for every one of them, two lines at least', () => {
    for (const { id, says = [] } of everyone) {
      expect(says.filter(({ line }) => line !== undefined).length, id).toBeGreaterThanOrEqual(2);
    }
  });

  it('is never the same line from two people', () => {
    const lines = everyone.flatMap(({ says = [] }) => says.flatMap(({ line }) => line ?? []));
    expect(new Set(lines).size).toBe(lines.length);
  });

  it('stops the build when nobody could ever hear it', () => {
    const line = 'A line.';
    expect(problemsWith({ when: { time: ['night'] }, line })).toEqual([]);
    const bad: Say['when'][] = [
      {},
      { time: [] },
      { rod: 'no-such-rod' },
      { owns: 'no-such-boat' },
      { done: 'no-such-quest' },
      { been: 'no-such-place' },
      { days: 3 },
      { page: { area: 'lanternquay', share: 2 } },
      { number: { of: 'places', least: 9_000 } },
      { number: { of: 'lost', least: 5, most: 4 } },
      { done: 'supper-for-six', doing: 'supper-for-six' },
      { holding: { fish: 'no-such-fish' } },
      { holding: {} },
      // The one that yawns is a long way from the shipwright.
      { hunt: 'here', which: 'yawnshell' },
      { which: 'yawnshell' },
      // She gave the quest herself.
      { met: 'first', done: 'a-parcel-for-tamsin' },
    ];
    for (const when of bad) {
      expect(problemsWith({ when, line }).length, JSON.stringify(when)).toBeGreaterThan(0);
    }
  });

  it('fits a bubble and a panel on a phone, with two or three answers', () => {
    const when = { time: ['night'] } as const;
    expect(problemsWith({ when, greet: 'x'.repeat(33) })[0]).toContain('33 characters');
    expect(problemsWith({ when, line: 'x'.repeat(111) })[0]).toContain('111 characters');
    expect(problemsWith({ when })[0]).toContain('nothing to say');
    const reply = { say: 'Yes', answer: 'No' };
    expect(problemsWith({ when, line: 'Well?', replies: [reply] })[0]).toContain('2 or 3 answers');
    expect(problemsWith({ when, line: 'Well?', off: 'Oh!' })[0]).toContain('nothing is asked');
    expect(problemsWith({ when, line: 'You have {n}.' })[0]).toContain('no number');
  });

  it('names no fish to somebody who may never have seen one', () => {
    const line = 'Have you landed a Tidewarden yet?';
    expect(problemsWith({ when: { time: ['night'] }, line })[0]).toContain('Tidewarden');
    expect(problemsWith({ when: { carrying: { fish: 'tidewarden' } }, line })).toEqual([]);
  });
});

describe('the new kinds of step', () => {
  const task = {
    by: 'gather',
    parts: [
      { id: 'a', goal: 'Wave', task: { by: 'emote', emote: 'wave', x: 0, z: 0, reach: 2 } },
      { id: 'b', goal: 'Wait', task: { by: 'still', x: 0, z: 0, reach: 2, seconds: 10 } },
    ],
  } as const;
  const ending = {
    goal: 'Tell them',
    task: { by: 'talk', person: 'bascombe', lines: ['Good.'] },
  } as const;
  const steps = (first: Quest['steps'][number]['task']): Partial<Quest> => ({
    steps: [{ goal: 'Do it', waiting: 'Not yet.', task: first }, ending],
  });

  it('are checked like the old ones', () => {
    expect(withQuest(steps(task))).toEqual([]);
    expect(withQuest(steps({ ...task, parts: task.parts.slice(1) }))[0]).toContain('2 to 8 parts');
    const twice = [task.parts[0], { ...task.parts[1], id: 'a' }];
    expect(withQuest(steps({ ...task, parts: twice }))[0]).toContain('two parts');
    expect(withQuest(steps({ by: 'wait', days: 0 }))[0]).toContain('days');
    expect(withQuest(steps({ by: 'emote', emote: 'salute', x: 0, z: 0, reach: 2 }))[0]).toContain(
      'not an emote',
    );
    expect(withQuest(steps({ by: 'catch', count: 1, rod: 'broom' }))[0]).toContain('not a rod');
  });
});
