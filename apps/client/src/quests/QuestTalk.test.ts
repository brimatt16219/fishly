import {
  DAWDLER,
  DISTRICTS,
  FISH,
  LANTERN_DRIFT,
  PAST_FOLK,
  PUZZLES,
  QUESTS,
  type Quest,
  RAFTMARKET,
  REQUESTS,
  RODS,
  SEA,
  TOWNSFOLK,
  type Townsperson,
} from '@fishly/content';
import {
  type BagFish,
  type Noticed,
  newQuest,
  newRequest,
  type QuestMessage,
  type QuestProblem,
  type QuestRecord,
  type QuestRequest,
  type RequestView,
} from '@fishly/shared';
import { describe, expect, it } from 'vitest';
import type { Choice, NoticePanel } from '../ui/NoticePanel';
import { Noticing } from './Noticing';
import { QuestLog } from './QuestLog';
import { offerLines, plural, QuestTalk, questPays, questThing, someFish } from './QuestTalk';

const never = (what: string): never => {
  throw new Error(`No ${what}`);
};
const plain = (words: string): string => words.replaceAll('\u00a0', ' ');
const questOf = (id: string): Quest => QUESTS.find((quest) => quest.id === id) ?? never(id);
const personOf = (id: string): Townsperson =>
  [
    ...TOWNSFOLK.people,
    ...DAWDLER.people,
    ...RAFTMARKET.people,
    ...LANTERN_DRIFT.people,
    ...PAST_FOLK,
  ].find((person) => person.id === id) ?? never(id);
const stepAt = (id: string, step: number) => questOf(id).steps[step] ?? never(`step ${step}`);
/** What somebody says at the end of a step. */
const linesAt = (id: string, step: number): readonly string[] => {
  const { task } = stepAt(id, step);
  return 'lines' in task ? task.lines : never(`lines at step ${step} of ${id}`);
};

const at = (quest: string, step = 0, change: Partial<QuestRecord> = {}): QuestRecord => ({
  ...newQuest(quest),
  step,
  ...change,
});
const finished = (quest: string): QuestRecord =>
  at(quest, questOf(quest).steps.length, { done: true });
const fish = (fishId: string, change: Partial<BagFish> = {}): BagFish => ({
  id: `${fishId}-${change.grams ?? 100}`,
  fishId,
  grams: 100,
  size: 'normal',
  value: 5,
  favourite: false,
  ...change,
});
const fishes = (fishId: string, count: number): BagFish[] =>
  Array.from({ length: count }, (_, i) => fish(fishId, { grams: 100 + i }));

/** Nothing to remark on: a plain day, and somebody who has done nothing yet. */
const noticed: Noticed = {
  time: 'day',
  weather: 'clear',
  season: 'spring',
  bag: [],
  owns: [],
  caught: [],
  done: new Map(),
  doing: [],
  been: [],
  numbers: { landed: 0, lost: 0, kinds: 0, places: 0, quests: 0, level: 1, rods: 1, coins: 60 },
  huntsHere: [],
  huntsOver: [],
  letterWaits: false,
  friend: false,
};

const MINUTE = 60_000;
const NOON = Date.UTC(2026, 11, 22, 12);

/** What the talk sees of the notice panel, without a page to draw it on. */
class Panel {
  isOpen = false;
  openings = 0;
  title = '';
  role: string | undefined;
  above: HTMLElement | undefined;
  lines: string[] = [];
  choices: readonly Choice[] = [];
  closeLabel = '';

  open(
    title: string,
    lines: readonly string[],
    role?: string,
    above?: HTMLElement,
    choices: readonly Choice[] = [],
    closeLabel = 'Close',
  ): void {
    this.isOpen = true;
    this.openings += 1;
    Object.assign(this, { title, role, above, choices, closeLabel, lines: lines.map(plain) });
  }

  /** The buttons, the main one starred, with the one that shuts the panel last. */
  get buttons(): string[] {
    return [
      ...this.choices.map(({ label, main }) => plain(label) + (main ? '*' : '')),
      this.closeLabel,
    ];
  }

  press(label: string): void {
    (this.choices.find((choice) => plain(choice.label) === label) ?? never(label)).use();
  }
}

/**
 * Talk with the page's own log over the real game data, and a room that says
 * only what a test has it say.
 */
function island(quests: readonly Quest[] = QUESTS, knowsBag = true) {
  const bag: BagFish[] = [];
  const player = { level: 1, visited: ['lanternquay'] };
  const clock = { now: NOON };
  const panel = new Panel();
  const asked: QuestRequest[] = [];
  /** What is noticed besides the quests and the bag. */
  const sees: Partial<Noticed> = {};
  const called: [string, string][] = [];
  const held: string[] = [];
  /** Hidden places found. */
  const places: string[] = [];
  const log = new QuestLog({
    quests,
    puzzles: PUZZLES,
    requests: REQUESTS,
    people: [
      ...TOWNSFOLK.people,
      ...DAWDLER.people,
      ...RAFTMARKET.people,
      ...LANTERN_DRIFT.people,
      ...PAST_FOLK,
    ],
    carried: () => bag,
    standing: () => player,
    kept: { read: () => null, write: () => undefined },
    now: () => clock.now,
  });
  const talk = new QuestTalk({
    log,
    panel: panel as unknown as NoticePanel,
    // That they said hello is told to the room as well, and nothing comes of it.
    ask: (request) => request.type !== 'greet' && asked.push(request),
    picture: (fishId) =>
      ({ fishId, classList: { add: () => undefined } }) as unknown as HTMLElement,
    ...(knowsBag && { carried: () => bag }),
    noticing: new Noticing({
      now: () => ({ ...noticed, bag, ...log.days, ...sees }),
      known: (person) => log.known(person),
    }),
    callAfter: (person, words) => called.push([person, words]),
    held: (item) => held.push(item),
    done: () => ({ records: log.records, places }),
  });
  const says = (message: QuestMessage): void => {
    if (message.type === 'quests') log.set(message);
    talk.heard(message);
  };
  return {
    panel,
    bag,
    sees,
    called,
    held,
    places,
    log,
    /** The player shuts the panel, by its button or by Escape. */
    leaves: (): void => {
      panel.isOpen = false;
      talk.shut();
    },
    player,
    clock,
    asked,
    says,
    /** The room's list, with everybody who asks for fish on it, as it always is. */
    lists: (records: QuestRecord[], wants: Partial<RequestView>[] = []): void =>
      says({
        type: 'quests',
        quests: records,
        requests: REQUESTS.people.map(({ person }) => ({
          person,
          done: 0,
          wants: [],
          ...wants.find((want) => want.person === person),
        })),
        places: [],
        now: clock.now,
      }),
    refuses: (problem: QuestProblem): void => says({ type: 'refused', problem }),
    meet: (id: string): void => talk.open(personOf(id)),
  };
}

describe('the words of a quest', () => {
  it('names more than one of a fish, whatever its name ends with', () => {
    expect(plural('Dock Sprat')).toBe('Dock Sprats');
    expect(plural('Pebble Perch')).toBe('Pebble Perches');
    expect(plural('Lampshade Jelly')).toBe('Lampshade Jellies');
    expect(plural('Noonshadow Ray')).toBe('Noonshadow Rays');
    expect(plural('Wickfish')).toBe('Wickfish');
    expect(someFish(6, 'Dock Sprat')).toBe('6 Dock Sprats');
    expect(someFish(1, 'Dock Sprat')).toBe('a Dock Sprat');
    expect(someFish(1, 'Anchor Grouper')).toBe('an Anchor Grouper');
  });
});

describe('talking to somebody', () => {
  it('is their usual lines when there is nothing between them', () => {
    const { panel, asked, meet, lists } = island();
    // Before the room has said anything, everybody is like that.
    meet('nell');
    expect(panel).toMatchObject({ title: 'Nell Tidewell', role: 'Beachcomber' });
    expect(panel.lines).toEqual(personOf('nell').lines);
    expect(panel.buttons).toEqual(['Close']);
    lists([finished('what-the-tide-took')]);
    meet('nell');
    expect(panel.lines).toEqual(personOf('nell').lines);
    expect(panel.buttons).toEqual(['Close']);
    expect(asked).toEqual([]);
  });

  it('ends with what they mean to ask later, until they can ask it', () => {
    const { panel, meet, lists } = island();
    const { soon } = questOf('a-light-that-answers');
    if (!soon) throw new Error('She says nothing of it');
    lists([]);
    meet('morwen');
    const { lines } = personOf('morwen');
    expect(panel.lines.slice(0, -1)).toEqual([...lines, soon]);
    // And the level of the one that waits for nothing else.
    expect(panel.lines.at(-1)).toMatch(/level \d/i);
    lists([at('a-light-that-answers')]);
    meet('morwen');
    expect(panel.lines).not.toContain(soon);
  });

  it('offers a quest by its name, and asks the room only for a yes', () => {
    const { panel, asked, meet, lists } = island();
    lists([]);
    meet('nell');
    expect(panel.lines).toEqual(personOf('nell').lines);
    expect(panel.buttons).toEqual(['Quest: What the Tide Took*', 'Goodbye']);
    panel.press('Quest: What the Tide Took');
    const { ask, prize } = questOf('what-the-tide-took');
    expect(panel.lines).toEqual([
      ...ask,
      `Pays ${prize.coins} coins, ${prize.xp} XP, 15 Shore Shrimp.`,
      'One of two things for a tank: choose at the aquarium, from Ambrose.',
    ]);
    const answers = questOf('what-the-tide-took').replies?.map(({ say }) => say) ?? [];
    const buttons = ['I will help*', ...answers, 'Not now', 'Walk off'];
    expect(answers).toHaveLength(2);
    expect(panel.buttons).toEqual(buttons);
    expect(asked).toEqual([]);

    panel.press('I will help');
    panel.press('I will help');
    expect(asked).toEqual([{ type: 'take', quest: 'what-the-tide-took' }]);
    // Some other word from the room is not the answer.
    lists([]);
    expect(panel.buttons).toEqual(buttons);
    lists([at('what-the-tide-took')]);
    expect(panel.lines.at(-1)).toBe('To do: Pick up glass floats on the long beach 0/5');
    expect(panel.buttons).toEqual(['Close']);
  });

  it('says what they wait for before their usual lines', () => {
    const { panel, asked, meet, lists } = island();
    lists([at('what-the-tide-took')]);
    meet('nell');
    expect(panel.lines).toEqual([
      stepAt('what-the-tide-took', 0).waiting,
      ...personOf('nell').lines,
    ]);
    expect(panel.buttons).toEqual(['Close']);
    expect(asked).toEqual([]);
  });

  it('tells them the news at once, and then hears what they have to ask', () => {
    const next: Quest = {
      ...questOf('supper-for-six'),
      id: 'next',
      name: 'And Another',
      giver: 'nell',
      needs: { quests: ['what-the-tide-took'] },
    };
    const { panel, asked, meet, lists, says } = island([...QUESTS, next]);
    lists([at('what-the-tide-took', 1)]);
    meet('nell');
    const lines = linesAt('what-the-tide-took', 1);
    expect(panel.lines).toEqual(lines);
    expect(panel.buttons).toEqual(['Close']);
    expect(asked).toEqual([{ type: 'tell', quest: 'what-the-tide-took' }]);
    const bait = { id: 'shore-shrimp', count: 15 };
    says({ type: 'done', quest: 'what-the-tide-took', coins: 120, xp: 150, bait });
    expect(panel.lines).toEqual([...lines, 'You got 120 coins, 150 XP, 15 Shore Shrimp.']);
    expect(panel.buttons).toEqual(['Close']);
    lists([finished('what-the-tide-took')]);
    expect(panel.lines).toHaveLength(lines.length + 1);
    expect(panel.buttons).toEqual(['Quest: And Another*', 'Goodbye']);

    // With nothing else new to talk about, it is not drawn again.
    const { openings } = panel;
    lists([finished('what-the-tide-took')]);
    expect(panel.openings).toBe(openings);
  });

  it('counts the fish they wait for, and says why some do not count', () => {
    const { panel, bag, asked, meet, lists } = island();
    const petra = personOf('petra');
    const { waiting } = stepAt('supper-for-six', 0);
    lists([at('supper-for-six')]);
    bag.push(...fishes('dock-sprat', 2), ...fishes('pier-darter', 9));
    meet('petra');
    expect(panel.lines).toEqual([waiting, 'Dock Sprats: 2 of 6', ...petra.lines]);
    expect(panel.buttons).toEqual(['Do you need a fish?', 'Goodbye']);
    bag.push(...fishes('dock-sprat', 9).map((one) => ({ ...one, favourite: true })));
    meet('petra');
    expect(panel.lines).toEqual([
      waiting,
      'Dock Sprats: 2 of 6',
      'Favourites and special fish are never taken.',
    ]);
    expect(asked).toEqual([]);
  });

  it('gives the rule about favourites whenever it cannot see the bag', () => {
    const { panel, meet, lists } = island(QUESTS, false);
    lists([at('supper-for-six')]);
    meet('petra');
    expect(panel.lines[2]).toBe('Favourites and special fish are never taken.');
  });

  it('hands over fish once there are enough, and thanks only for what the room took', () => {
    const { panel, bag, asked, meet, lists, says } = island();
    lists([at('supper-for-six')]);
    bag.push(...fishes('dock-sprat', 6));
    meet('petra');
    expect(panel.lines).toEqual([stepAt('supper-for-six', 0).waiting]);
    expect(panel.buttons).toEqual(['Hand over 6 Dock Sprats*', 'Do you need a fish?', 'Goodbye']);
    expect(asked).toEqual([]);
    panel.press('Hand over 6 Dock Sprats');
    panel.press('Hand over 6 Dock Sprats');
    panel.press('Do you need a fish?');
    expect(asked).toEqual([{ type: 'tell', quest: 'supper-for-six' }]);
    expect(panel.lines).toHaveLength(1);
    says({ type: 'done', quest: 'supper-for-six', coins: 150, xp: 160 });
    bag.length = 0;
    lists([finished('supper-for-six')]);
    expect(panel.lines).toEqual([...linesAt('supper-for-six', 0), 'You got 150 coins, 160 XP.']);
    expect(panel.buttons).toEqual(['Do you need a fish?', 'Goodbye']);
  });

  it("speaks for itself when the quest is somebody else's", () => {
    const errand: Quest = { ...questOf('supper-for-six'), id: 'errand', giver: 'nell' };
    const { panel, bag, meet, lists, says } = island([errand]);
    lists([at('errand')]);
    meet('petra');
    expect(panel.lines.slice(0, 2)).toEqual([
      'I was promised 6 Dock Sprats.',
      'Dock Sprats: 0 of 6',
    ]);
    bag.push(...fishes('dock-sprat', 6));
    meet('petra');
    expect(panel.lines).toEqual(['I was promised 6 Dock Sprats.']);
    panel.press('Hand over 6 Dock Sprats');
    // A step done with more to come pays nothing yet.
    says({ type: 'step', quest: 'errand' });
    expect(panel.lines).toEqual(linesAt('supper-for-six', 0));
  });

  it('never has more to choose from than three things, the most pressing first', () => {
    const supper = questOf('supper-for-six');
    const suppers = ['One', 'Two', 'Three', 'Four'].map((name) => ({ ...supper, id: name, name }));
    const { panel, bag, meet, lists } = island(suppers);
    lists([at('Four')]);
    bag.push(...fishes('dock-sprat', 6));
    meet('petra');
    expect(panel.buttons).toEqual([
      'Hand over 6 Dock Sprats*',
      'Quest: One',
      'Quest: Two',
      'Goodbye',
    ]);
  });
});

describe('the fish people ask for', () => {
  const wish = (fishId: string) => ({ fish: fishId, coins: 45, xp: 12 });
  const wants = {
    person: 'petra',
    wants: [wish('dock-sprat'), wish('pebble-perch'), wish('kelp-wrasse')],
  };
  const { ask = [], thanks = [] } = REQUESTS.people.find(({ person }) => person === 'petra') ?? {};
  /** Petra, with nothing else to talk about. */
  const market = () => {
    const page = island();
    const list = (...changes: Partial<RequestView>[]): void =>
      page.lists([finished('supper-for-six')], changes);
    list();
    return { ...page, list };
  };

  it('are chosen by the room, three at a time, and shown with what they pay', () => {
    const { panel, asked, meet, list } = market();
    meet('petra');
    // Nothing presses, so Enter still says goodbye.
    expect(panel.buttons).toEqual(['Do you need a fish?', 'Goodbye']);
    panel.press('Do you need a fish?');
    panel.press('Do you need a fish?');
    expect(asked).toEqual([{ type: 'request', person: 'petra' }]);
    list(wants);
    expect(panel.lines.slice(0, ask.length)).toEqual(ask);
    expect(panel.buttons).toEqual([
      'Dock Sprat: 45 coins*',
      'Pebble Perch: 45 coins',
      'Kelp Wrasse: 45 coins',
      'Goodbye',
    ]);
    // One looked at more closely, and back to the others.
    panel.press('Pebble Perch: 45 coins');
    expect(panel.above).toMatchObject({ fishId: 'pebble-perch' });
    expect(panel.lines).toEqual([
      'Pebble Perch. One will do.',
      'Pays 45 coins, 12 XP.',
      'You have none yet.',
    ]);
    panel.press('The others');
    expect(panel.lines.slice(0, ask.length)).toEqual(ask);
    expect(asked).toHaveLength(1);
  });

  it('may be any of the three, fresh, and the lightest of those goes', () => {
    const { panel, bag, asked, says, meet, list } = market();
    list({ ...wants, done: 4 });
    bag.push(
      fish('pebble-perch', { grams: 100 }),
      fish('pebble-perch', { grams: 1240, fresh: true }),
      fish('pebble-perch', { grams: 240, fresh: true }),
    );
    meet('petra');
    expect(panel.buttons).toEqual(['The Pebble Perch you wanted*', 'Goodbye']);
    panel.press('The Pebble Perch you wanted');
    expect(panel.buttons[1]).toBe('Give Pebble Perch, 240 g*');
    panel.press('Give Pebble Perch, 240 g');
    expect(asked).toEqual([{ type: 'deliver', person: 'petra', fish: 'pebble-perch' }]);
    says({ type: 'paid', person: 'petra', fish: 'pebble-perch', coins: 45, xp: 12 });
    expect(panel.lines).toEqual([...thanks, 'You got 45 coins, 12 XP.']);
    // They have thought of something else already, for whoever asks.
    list({ person: 'petra', done: 5 });
    expect(panel.buttons).toEqual(['Do you need a fish?', 'Goodbye']);
  });

  it("are never one of the player's favourites, nor one from before", () => {
    const { panel, bag, meet, list } = market();
    list(wants);
    bag.push(fish('dock-sprat', { shiny: true }), fish('kelp-wrasse'));
    meet('petra');
    expect(panel.buttons).toEqual(['Which fish were they?', 'Goodbye']);
    panel.press('Which fish were they?');
    panel.press('Dock Sprat: 45 coins');
    expect(panel.lines.at(-1)).toBe(
      'You have none to give. Favourites and special fish are never taken.',
    );
    panel.press('The others');
    panel.press('Kelp Wrasse: 45 coins');
    expect(panel.lines.at(-1)).toContain('landed before they asked');
  });
});

describe('a talk that waits for the room', () => {
  it('says plainly why the room did nothing', () => {
    const said = (['away', 'fish', 'rest', 'unknown'] as const).map((problem) => {
      const { panel, meet, lists, refuses } = island();
      lists([]);
      meet('petra');
      // Nothing was asked yet, so this is about something else.
      refuses(problem);
      expect(panel.lines).toEqual(personOf('petra').lines);
      panel.press('Do you need a fish?');
      refuses(problem);
      lists([]);
      expect(panel.lines).toHaveLength(1);
      expect(panel.buttons).toEqual(['Close']);
      return panel.lines[0];
    });
    expect(new Set(said).size).toBe(4);
  });

  it('opens nothing once the panel is shut, or shows something else', () => {
    const { panel, meet, lists } = island();
    lists([]);
    for (const leave of ['shut', 'read'] as const) {
      meet('nell');
      panel.press('Quest: What the Tide Took');
      panel.press('I will help');
      panel.isOpen = false;
      if (leave === 'read') panel.open('Notice board', ['Mind the gulls.']);
      const { openings } = panel;
      lists([at('what-the-tide-took')]);
      expect(panel.openings).toBe(openings);
      lists([]);
      expect(panel.openings).toBe(openings);
    }
  });

  it('is forgotten when the player talks to somebody again', () => {
    const { panel, asked, meet, lists } = island();
    lists([]);
    meet('petra');
    panel.press('Do you need a fish?');
    meet('petra');
    lists([], [{ person: 'petra', wants: [{ fish: 'dock-sprat', coins: 45, xp: 12 }] }]);
    // The answer to the talk before only changes what there is to ask about.
    expect(panel.lines).toEqual(personOf('petra').lines);
    expect(panel.buttons.at(-2)).toBe('Which fish were they?');
    expect(asked).toHaveLength(1);
  });
});

describe('everything anybody can say', () => {
  it('is in letters the pixel font has', () => {
    const seen = new Set<string>();
    const look = ({ panel }: { panel: Panel }): void => {
      for (const words of [panel.title, panel.role ?? '', ...panel.lines, ...panel.buttons]) {
        seen.add(words);
      }
    };
    for (const quest of QUESTS) {
      const page = island();
      // Whoever has been everywhere may be asked anything.
      const been = [...SEA.places, ...DISTRICTS].map(({ id }) => id);
      Object.assign(page.player, { level: 300, visited: been });
      if (quest.exams) Object.assign(page.player, { rods: [quest.exams] });
      // Nobody has more than a few things to ask at a time.
      const before = QUESTS.filter(
        ({ id, giver }) =>
          id !== quest.id && (giver === quest.giver || quest.needs?.quests?.includes(id)),
      ).map(({ id }) => ({ ...at(id), done: true }));
      page.lists(before);
      page.meet(quest.giver);
      look(page);
      // One that begins by itself is only read, never offered.
      if (quest.starts) for (const words of [quest.name, ...quest.ask]) seen.add(words);
      else {
        page.panel.press(`Quest: ${quest.name}`);
        look(page);
        page.panel.press('I will help');
      }
      page.lists([at(quest.id)]);
      look(page);
      quest.steps.forEach(({ task }, step) => {
        page.lists([at(quest.id, step)]);
        page.meet(quest.giver);
        look(page);
        if ('person' in task) page.meet(task.person);
        look(page);
        if ('reads' in task) for (const words of task.reads ?? []) seen.add(words);
      });
    }
    expect(seen.size).toBeGreaterThan(QUESTS.length * 4);
    for (const words of seen) expect(words).toMatch(/^[\x20-\x7e]+$/);
  });
});

describe('people who notice', () => {
  const says = (person: string, ...words: string[]) =>
    personOf(person).says?.find(({ line }) => words.every((word) => line?.includes(word))) ??
    never(`line of ${person} with ${words.join(' ')}`);

  it('tells a stranger everything, and somebody they know only what is new', () => {
    const { panel, sees, lists, meet, leaves } = island();
    // Nothing that she would ask later, either.
    lists(QUESTS.filter(({ giver }) => giver === 'hattie').map(({ id }) => finished(id)));
    sees.weather = 'storm';
    const { line } = says('hattie', 'knocking');
    meet('hattie');
    expect(panel.lines).toEqual(personOf('hattie').lines);
    leaves();
    meet('hattie');
    expect(panel.lines).toEqual([line]);
    leaves();
    // The same weather, and it has been said: the usual lines are all there is.
    meet('hattie');
    expect(panel.lines).toEqual(personOf('hattie').lines);
    leaves();
    sees.owns = ['bathtub'];
    meet('hattie');
    expect(panel.lines).toEqual([says('hattie', 'bathtub').line]);
    expect(panel.buttons).toContain('Tell me again');
    panel.press('Tell me again');
    expect(panel.lines).toEqual(personOf('hattie').lines);
  });

  it('puts a question, answers the answer, and calls after whoever walks off', () => {
    const { panel, player, called, lists, meet, leaves, asked } = island();
    player.level = 40;
    // Nothing more pressing between them.
    lists([finished('the-shy-pond')]);
    const say = says('pip', 'club');
    const [reply] = say.replies ?? [];
    if (!reply) throw never('answer');
    meet('pip');
    expect(panel.lines).toEqual(personOf('pip').lines);
    leaves();
    meet('pip');
    expect(panel.lines).toEqual([say.line]);
    expect(panel.closeLabel).toBe('Walk off');
    panel.press(reply.say);
    expect(panel.lines).toEqual([reply.answer]);
    leaves();
    expect(called).toEqual([]);
    expect(asked).toEqual([]);
  });

  it('is called after for leaving a question in the air', () => {
    const { panel, called, lists, meet, leaves } = island([]);
    lists([]);
    meet('midge');
    leaves();
    meet('midge');
    expect(panel.closeLabel).toBe('Walk off');
    leaves();
    expect(called).toEqual([['midge', 'It was only a QUESTION!']]);
  });

  it('keeps a question back while a quest waits between them', () => {
    const { panel, lists, meet } = island();
    lists([]);
    meet('pip');
    meet('pip');
    expect(panel.lines).toEqual(personOf('pip').lines);
    expect(panel.closeLabel).toBe('Goodbye');
    expect(panel.buttons[0]).toBe('Quest: The Shy Pond*');
  });
});

describe('answers, and the new kinds of step', () => {
  const step = (quest: string, change: Partial<QuestRecord> = {}) => at(quest, 0, change);
  const coral = { level: 20, visited: ['lanternquay', 'coral-steps'] };

  it('hears a no and a rude word, and the offer stands', () => {
    const { panel, player, called, lists, meet, leaves } = island();
    Object.assign(player, coral);
    lists([]);
    const quest = questOf('still-wet');
    meet('corin');
    panel.press('Quest: Still Wet');
    expect(panel.buttons).toEqual([
      'I will help*',
      ...(quest.replies ?? []).map(({ say }) => say),
      'Not now',
      'Walk off',
    ]);
    panel.press('Is it not just brown?');
    expect(panel.lines).toEqual([quest.replies?.[0]?.answer]);
    expect(panel.buttons).not.toContain('Is it not just brown?');
    panel.press('Not now');
    expect(panel.lines).toEqual([quest.no]);
    leaves();
    expect(called).toEqual([]);
    meet('corin');
    panel.press('Quest: Still Wet');
    leaves();
    expect(called).toEqual([['corin', quest.off]]);
  });

  it('shows a fish out of the bag, those that fit first, and hears which was wrong', () => {
    const { panel, player, bag, asked, held, lists, refuses, says, meet } = island();
    Object.assign(player, coral);
    bag.push(
      fish('kelp-wrasse', { value: 90 }),
      fish('dock-sprat', { coat: 'mossback', favourite: true }),
      fish('dock-sprat', { id: 'traded', coat: 'mossback', catcher: 'Somebody' }),
    );
    lists([step('still-wet')]);
    meet('corin');
    panel.press('Show a fish');
    expect(panel.buttons).toEqual([
      'Mossback Dock Sprat, 100 g*',
      'Kelp Wrasse, 100 g',
      'Never mind',
    ]);
    panel.press('Kelp Wrasse, 100 g');
    refuses('other');
    const { task } = stepAt('still-wet', 0);
    if (task.by !== 'show') throw never('fish to show');
    expect(panel.lines).toEqual([task.wrong]);
    panel.press('Show a fish');
    panel.press('Mossback Dock Sprat, 100 g');
    expect(asked.at(-1)).toEqual({ type: 'show', quest: 'still-wet', item: bag[1]?.id });
    says({ type: 'step', quest: 'still-wet' });
    expect(panel.lines).toEqual(task.lines);
    expect(held).toEqual([bag[1]?.id]);
  });

  it('ends one part of a step with each of several people', () => {
    const { panel, player, asked, log, lists, says, meet } = island();
    player.level = 20;
    lists([step('nobody-in-particular', { found: ['enid'] })]);
    expect(log.mark('gideon')).toBe('tell');
    expect(log.mark('enid')).not.toBe('tell');
    const [quest] = log.underWay();
    expect(quest?.goal).toMatch(/1\/4$/);
    expect(quest?.parts.map(({ ticked }) => ticked)).toEqual([false, true, false, false]);
    meet('gideon');
    expect(asked).toEqual([{ type: 'tell', quest: 'nobody-in-particular', part: 'gideon' }]);
    expect(panel.lines[0]).toContain('biscuits');
    says({ type: 'step', quest: 'nobody-in-particular', part: 'gideon' });
    panel.press('There are biscuits?');
    expect(panel.lines[0]).toContain('how they get you');
  });

  it('says how long there is to wait, here or away', () => {
    const { clock, log, lists } = island();
    const day = 24 * MINUTE;
    lists([at('still-wet', 1, { found: [String(clock.now - day)] })]);
    expect(log.underWay()[0]?.note).toBe('About 24 minutes more, here or away');
  });
});

describe('somebody who has to be talked round', () => {
  it('goes through the rounds, and shuts what one has nothing to say it by', () => {
    const { panel, places, lists, says, meet, asked } = island();
    const [KEY, CROSS] = [2, 'I think that it was you.'];
    lists([at('owing', KEY)]);
    meet('trewe');
    panel.press('Quest: Owing');
    expect(panel.lines[0]).toContain('The key? I have it.');
    panel.press('Please.');
    expect(asked.at(-1)).toEqual({ type: 'persuade', quest: 'owing', answer: 'please' });
    says({ type: 'persuaded', quest: 'owing', answer: 'please', as: 'no' });
    expect(panel.lines[0]).toContain('How very civil');
    panel.press('Go on');
    panel.press(CROSS);
    says({ type: 'persuaded', quest: 'owing', answer: 'it-was-you', as: 'on' });
    expect(panel.lines[0]).toContain('Go on. What was it that I did?');
    const before = asked.length;
    panel.press('(You read the book. Every night.)');
    expect(asked).toHaveLength(before);
    expect(panel.lines[0]).toContain('Look about the hold');
    places.push('trewes-glasses');
    lists([at('owing', KEY, { found: ['it-was-you'] })]);
    meet('trewe');
    panel.press('Quest: Owing');
    panel.press('You read the book. Every night.');
    says({ type: 'persuaded', quest: 'owing', answer: 'read-it', as: 'won' });
    expect(panel.lines[0]).toBe('Oh.');
    expect(panel.lines[1]).toContain('I did.');
    says({ type: 'step', quest: 'owing' });
    expect(panel.lines.at(-1)).toContain('Here: the key.');
  });

  it('hears out an accusation, and thanks one for the wrong name', () => {
    const { panel, lists, says, meet } = island();
    const quest = 'thirteen-plates';
    lists([finished('three-corks'), at(quest, 3)]);
    meet('nettie');
    panel.press('Quest: Thirteen Plates');
    expect(panel.buttons).toHaveLength(7);
    panel.press('Tully Splice');
    says({ type: 'persuaded', quest, answer: 'tully', as: 'on' });
    panel.press('The bucket was full');
    says({ type: 'persuaded', quest, answer: 'chart-room', as: 'no' });
    expect(panel.lines[0]).toContain('not where they said that they were');
    panel.press('Go on');
    panel.press('Tully Splice');
    says({ type: 'persuaded', quest, answer: 'tully', as: 'on' });
    panel.press('No rope was creaking');
    says({ type: 'persuaded', quest, answer: 'rope-locker', as: 'no' });
    expect(panel.lines[0]).toContain('He has a NAIL');
    panel.press('Go on');
    panel.press('Mercy Windlass');
    says({ type: 'persuaded', quest, answer: 'mercy', as: 'on' });
    panel.press('The clock had stopped');
    says({ type: 'persuaded', quest, answer: 'clock-cabin', as: 'won' });
    expect(panel.lines[0]).toContain('Mercy.');
    says({ type: 'done', quest, coins: 800, xp: 850 });
    expect(panel.lines.at(-1)).toContain('800 coins');
  });
});

describe('hints, questions and what is given once', () => {
  it('gives three hints, each plainer, and asks the room for nothing', () => {
    const { panel, asked, meet, lists } = island();
    lists([at('a-good-axe')]);
    const hints = stepAt('a-good-axe', 0).hints ?? never('hints');
    meet('gideon');
    panel.press('A hint, please');
    expect(panel.lines).toEqual([hints[0]]);
    panel.press('Plainer, please');
    expect(panel.lines).toEqual(hints.slice(0, 2));
    // Whoever comes back for another has it from where it was.
    meet('gideon');
    panel.press('A hint, please');
    expect(panel.lines).toEqual(hints.slice(0, 2));
    panel.press('Plainer, please');
    expect(panel.lines).toEqual([...hints]);
    expect(panel.buttons).toEqual(['Goodbye']);
    expect(asked).toEqual([]);
    // The step is over, and so are its hints.
    lists([at('a-good-axe', 2)]);
    meet('gideon');
    expect(panel.buttons).not.toContain('A hint, please');
  });

  it('has people asked about things, one after another, and only what makes sense', () => {
    const { panel, sees, asked, meet, lists } = island();
    lists([]);
    meet('hattie');
    panel.press('Ask something');
    expect(panel.buttons).toEqual([
      'Which boat should I buy first?*',
      'How do I get my boat back?',
      'Can friends come along?',
      'Goodbye',
    ]);
    panel.press('Can friends come along?');
    expect(panel.lines[0]).toContain('As many as she has room for');
    expect(panel.buttons).not.toContain('Can friends come along?');
    sees.owns = ['old-galleon'];
    meet('hattie');
    panel.press('Ask something');
    panel.press('What do you think of my galleon?');
    expect(asked).toEqual([]);
  });

  it('asks the room for what is given once, and never again after it', () => {
    const { panel, player, asked, says, meet, lists } = island();
    const ask = 'Could you spare me anything?';
    lists([]);
    meet('cuthbert');
    expect(panel.buttons).not.toContain(ask);
    player.level = 3;
    meet('cuthbert');
    panel.press(ask);
    panel.press(ask);
    expect(asked).toEqual([{ type: 'gift', gift: 'cuthberts-lunch' }]);
    says({
      type: 'gift',
      gift: 'cuthberts-lunch',
      coins: 25,
      bait: { id: 'bread-crust', count: 15 },
    });
    expect(panel.lines.at(-1)).toContain('25 coins');
    panel.press('Thank you, Cuthbert.');
    expect(panel.buttons).not.toContain(ask);
  });

  it('names the rod that a quest gives with the coins, wherever the quest ends', () => {
    const paid = { coins: 1800, xp: 3600 };
    expect(questPays('up-and-down', paid)).toEqual(['1,800 coins', '3,600 XP', 'Elbow Grease']);
    for (const { id, prize } of QUESTS.filter((quest) => quest.prize.rod)) {
      const rod = RODS.find((one) => one.id === prize.rod)?.name;
      expect(questPays(id, prize), id).toContain(rod);
    }
  });
});
