import {
  AQUARIUM,
  BOATS,
  BOBBERS,
  CASES,
  CHARMS,
  type Earn,
  FISH,
  HAZARDS,
  type Hints,
  LOOKS,
  type OnceGift,
  type PersuadeAnswer,
  QUESTS,
  type Quest,
  type QuestPrize,
  type QuestStep,
  type QuestTask,
  REQUESTS,
  type Reply,
  type RequestRules,
  RODS,
  TITLES,
  type Topics,
  type Townsperson,
  type TrialTask,
  VARIANTS,
} from '@fishly/content';
import {
  type BagFish,
  type Done,
  type FishVariant,
  fishName,
  maySay,
  type QuestMatter,
  type QuestMessage,
  type QuestProblem,
  type QuestRequest,
  type RequestView,
  requestGift,
  roundOf,
  saidSoFar,
  type Thing,
  type TrialEnd,
  variantOf,
  type Wish,
  type WithPerson,
} from '@fishly/shared';
import { formatWeight } from '../fishing/format';
import { deedWords, prizeWords, thingWords } from '../ui/gear';
import { KEPT_SPACE } from '../ui/ListPanel';
import type { Choice, NoticePanel } from '../ui/NoticePanel';
import { nextGift } from './gifts';
import type { Noticing } from './Noticing';
import type { QuestLog } from './QuestLog';

/** Something else to bring up with somebody, such as a bed for the night. What they say to it needs no word from the room. */
export interface TalkExtra {
  label: string;
  icon?: HTMLElement;
  say: () => TalkPage;
}

/** What they say then, and what there is to choose from under it. Without choices the talk goes on as before. */
export interface TalkPage {
  lines: readonly string[];
  choices?: readonly TalkExtra[];
  closeLabel?: string;
}

export interface QuestTalkOptions {
  log: QuestLog;
  panel: NoticePanel;
  /** Sends a request to the room, which decides it. */
  ask: (request: QuestRequest) => void;
  /** A picture of a fish for the panel, such as the bag shows, or undefined. */
  picture: (fishId: string, variant?: FishVariant) => HTMLElement | undefined;
  /** The same as small as a line of words, for several at once. */
  small?: (fishId: string) => HTMLElement | undefined;
  /** Picks what people say of what they notice. */
  noticing: Noticing;
  /** Has somebody call a few words after the player, over their head. */
  callAfter?: (person: string, words: string) => void;
  /** A fish has been shown to somebody: the player holds it up for all to see. */
  held?: (itemId: string) => void;
  /**
   * Every fish in the bag, to tell a player who is short of some whether it is
   * because theirs are favourites or special. Left out, anybody short is told
   * that those are never taken.
   */
  carried?: () => readonly BagFish[];
  /** What the player has done and found, for what can be said only by whoever has. */
  done?: () => Done;
  /** What else there is to bring up with somebody, besides quests and fish. */
  extras?: (person: Townsperson) => readonly TalkExtra[];
}

// ---------------------------------------------------------------- words

/** The most to talk about at once: a button for each, besides the one that shuts the panel. */
const MOST_TOPICS = 3;
/** The most fish to pick from in showing one: those that fit are first, and a thumb has to get past them. */
const MOST_SHOWN = 12;
/** Said of one who may have done it, when what is brought against them is about somebody else. */
const NO_PROOF = 'But that is not where they said that they were. You had better go over it again.';
const NEVER_TAKEN = 'Favourites and special fish are never taken.';

const DATA = { fish: FISH, variants: VARIANTS };

/** Why the room did nothing. Plain notes, in nobody's own words. */
const PROBLEMS: Record<QuestProblem, string> = {
  away: 'You are too far away. Step closer and talk again.',
  fish: 'You do not have the fish to give any more.',
  rest: 'There is nothing your rods could bring them yet.',
  bell: 'That is only there while the bell rings.',
  coins: 'You do not have the coins.',
  now: 'There is nothing to be done there just now.',
  snow: 'It does not budge. Perhaps while the snow comes down.',
  other: 'That is not the one.',
  kept: 'This one cannot be given up.',
  light: 'It wants a flame that somebody else has kept.',
  unknown: 'That cannot be done just now.',
  locked: 'It is locked.',
  page: 'That door is shut to you.',
  trading: 'Finish your trade first.',
  rod: 'That is done with the rod itself in your hand.',
  busy: 'Bring your line in first.',
  boat: 'Your boat does not lie at this landing.',
  taken: 'Somebody is sitting in your boat already.',
};

/** Everything that finishing a quest could earn. */
const EARNED: readonly {
  kind: Thing['kind'];
  list: readonly { id: string; earn?: Earn | undefined }[];
}[] = [
  { kind: 'charm', list: CHARMS },
  { kind: 'bobber', list: BOBBERS },
  { kind: 'boat', list: BOATS },
  { kind: 'decor', list: AQUARIUM.decor },
];

const nameOf = (fishId: string): string => FISH.find(({ id }) => id === fishId)?.name ?? 'fish';
/** What "a" lacks before a name that begins with a vowel. */
const nBefore = (name: string): string => (/^[aeiou]/i.test(name) ? 'n' : '');

/** A fish's name for more than one of it, such as "Dock Sprats". */
export function plural(name: string): string {
  if (/fish$/i.test(name)) return name;
  if (/(?:s|x|ch|sh)$/.test(name)) return `${name}es`;
  return /[^aeiou]y$/.test(name) ? `${name.slice(0, -1)}ies` : `${name}s`;
}

/** So many of a fish, such as "6 Dock Sprats" or "a Tessera Dragonet". */
export function someFish(count: number, name: string): string {
  // A name with an article of its own has no need of another: the Small One.
  if (count === 1 && name.startsWith('The ')) return name.replace(/^The/, 'the');
  return count === 1 ? `a${nBefore(name)} ${name}` : `${count} ${plural(name)}`;
}

/**
 * Such as "Pays 120 coins, 150 XP.", in which a line breaks only between two
 * of the things. No line at all when there are none.
 */
function listLine(start: string, things: readonly string[]): string[] {
  const list = things.map((words) => words.replaceAll(' ', KEPT_SPACE)).join(', ');
  return list ? [`${start} ${list}.`] : [];
}

/** Something to wear that finishing a quest earns. */
function questStyle(questId: string): string | undefined {
  return Object.values(LOOKS.styles)
    .flat()
    .find(({ earn }) => earn?.by === 'quest' && earn.quest === questId)?.name;
}

/** What kind of thing a quest gives beside coins, for a picture of it. Clothes and titles have none. */
export interface PrizeThing {
  kind: Thing['kind'] | 'rod' | 'gear' | 'other';
  id: string;
}

/** The thing that finishing a quest earns, or for a deed the rod that it opens. */
export function questPicture(questId: string): PrizeThing | undefined {
  for (const { kind, list } of EARNED) {
    const its = list.find(({ earn }) => earn?.by === 'quest' && earn.quest === questId);
    if (its) return { kind, id: its.id };
  }
  const { opens, prize: { rod = opens, gear } = {} } =
    QUESTS.find(({ id }) => id === questId) ?? {};
  if (rod) return { kind: 'rod', id: rod };
  // The bird is given with a quest as well, and nothing says so beforehand.
  if (HAZARDS.gear.some(({ id }) => id === gear)) return { kind: 'gear', id: gear ?? '' };
  return questThing(questId) === undefined ? undefined : { kind: 'other', id: questId };
}

/** The thing that finishing a quest earns, such as "Folded Fish bobber", or undefined. */
export function questThing(questId: string): string | undefined {
  for (const { kind, list } of EARNED) {
    const its = list.find(({ earn }) => earn?.by === 'quest' && earn.quest === questId);
    if (its) return thingWords({ kind, id: its.id });
  }
  const { rod, gear } = QUESTS.find(({ id }) => id === questId)?.prize ?? {};
  if (rod) return RODS.find(({ id }) => id === rod)?.name;
  if (gear) return HAZARDS.gear.find(({ id }) => id === gear)?.name;
  const style = questStyle(questId);
  if (style) return `${style} to wear`;
  const title = TITLES.find(({ earn }) => earn.by === 'quest' && earn.quest === questId)?.name;
  return title && `the title ${title}`;
}

/** All that a quest pays, in words: coins, XP and bait, and the things it earns. */
export function questPays(questId: string, prize: QuestPrize): string[] {
  const { rod } = QUESTS.find(({ id }) => id === questId)?.prize ?? {};
  // One that earns something besides its rod says both.
  const things = new Set([questThing(questId), RODS.find(({ id }) => id === rod)?.name]);
  return [...prizeWords(prize), ...[...things].filter((thing) => thing !== undefined)];
}

/** A quest as its giver puts it, and what it pays. */
export function offerLines({ id, ask, prize }: Quest): string[] {
  const opens = deedWords(id).map((words) => `${words}.`);
  return [...ask, ...listLine('Pays', questPays(id, prize)), ...opens];
}

// ---------------------------------------------------------------- what to say

/** What the player has of a fish that somebody wants. */
interface Held {
  /** How many may be handed over. */
  give: number;
  /** There are others, or there may be, that are favourites or special. */
  kept: boolean;
}
type Holding = (fishId: string) => Held;

/** A step that ends with the person talked to. */
type Tell = Extract<QuestMatter, { about: 'tell' }>;

type PersuadeTell = Extract<QuestTask, { by: 'persuade' }>;

/** Said of a trial that a slow connection ended, which is nobody's fault. */
const TOO_LATE = 'The line to the game fell too far behind. That one does not count.';
/** Said to whoever passes one again. */
const FOR_NOTHING = 'And that one was for nothing at all.';

/** Whether it is something to tell somebody, with nothing to hand over. */
const isNews = (matter: QuestMatter): matter is Tell =>
  matter.about === 'tell' && matter.task.by === 'talk' && !matter.task.coins;

/** Whether it is a step the player can end here and now: news, or fish once there are enough. */
function isReady(matter: QuestMatter, held: Holding): matter is Tell {
  if (matter.about !== 'tell') return false;
  const { task } = matter;
  return task.by !== 'bring' || held(task.fish).give >= task.count;
}

/** What somebody says of a quest they wait on, and how near the player is to the fish for it. */
function waitingLines(person: Townsperson, matter: QuestMatter, held: Holding): string[] {
  if (matter.about === 'offer') return [];
  const { quest, step } = matter;
  const { waiting } = step;
  // The words a step has for meanwhile are its giver's, who may be somebody else.
  const lines = quest.giver === person.id && waiting !== undefined ? [waiting] : [];
  if (matter.about === 'tell' && matter.task.by === 'persuade') {
    return [...(roundOf(matter.task, matter.record.found)?.says ?? [])];
  }
  if (matter.about === 'tell' && matter.task.by === 'trial') return [...matter.task.says];
  if (matter.about === 'waiting' || matter.task.by !== 'bring') return lines;
  const { task } = matter;
  const { count } = task;
  const name = nameOf(task.fish);
  const { give, kept } = held(task.fish);
  if (lines.length === 0) lines.push(`I was promised ${someFish(count, name)}.`);
  if (give < count) {
    lines.push(`${count === 1 ? name : plural(name)}: ${give} of ${count}`);
    if (kept) lines.push(NEVER_TAKEN);
  }
  return lines;
}

/** What is handed over at the end of a step, if anything is, such as "Hand over 1 coin". */
function handOver(task: WithPerson): string | undefined {
  if (task.by === 'show') return 'Show a fish';
  if (task.by === 'trial') return 'Try it at the reel';
  if (task.by === 'bring') return `Hand over ${someFish(task.count, nameOf(task.fish))}`;
  if (task.by !== 'talk' || !task.coins) return undefined;
  return `Hand over ${task.coins.toLocaleString('en-GB')} ${task.coins === 1 ? 'coin' : 'coins'}`;
}

/** Something to bring up with somebody: a button under what they say. */
type Topic = {
  label: string;
  /** What a sign over their head is for, so a keyboard may as well start on it. */
  pressing: boolean;
} & ({ about: 'tell'; tell: Tell } | { about: 'offer'; quest: Quest } | { about: 'fish' });

/**
 * What there is to bring up with somebody, in the order of the signs over
 * heads: what they wait for, what they offer, and the fish they ask for.
 */
function topicsWith(
  matters: readonly QuestMatter[],
  request: RequestView | undefined,
  held: Holding,
  fresh: (fishId: string) => boolean,
): Topic[] {
  const topics: Topic[] = [];
  for (const matter of matters) {
    const { quest } = matter;
    const label = `Quest: ${quest.name}`;
    if (matter.about === 'offer') topics.push({ about: 'offer', quest, label, pressing: true });
    else if (isReady(matter, held)) {
      const { task } = matter;
      topics.push({
        about: 'tell',
        tell: matter,
        label: handOver(task) ?? label,
        pressing: true,
      });
    }
  }
  if (request) {
    const has = request.wants.find(({ fish }) => fresh(fish));
    topics.push({
      about: 'fish',
      label: has
        ? `The ${nameOf(has.fish)} you wanted`
        : request.wants.length > 0
          ? 'Which fish were they?'
          : 'Do you need a fish?',
      pressing: has !== undefined,
    });
  }
  return topics.slice(0, MOST_TOPICS);
}

// ---------------------------------------------------------------- the talk

/** What the panel shows: what somebody says, and what there is to answer. */
interface Page {
  lines: readonly string[];
  above?: HTMLElement | undefined;
  /** The answers. Left out, whatever else there is to talk about stands there. */
  choices?: readonly Choice[];
  closeLabel?: string;
  /** Called after whoever walks off with this unanswered. */
  off?: string | undefined;
  /** Their usual lines were left out, and may be asked for. */
  hasMore?: true;
}

/** Somebody a fish is to be shown to, and for what. */
interface ShowTo {
  quest: Quest;
  task: Extract<QuestTask, { by: 'show' }>;
  part: Tell['part'];
}

/** A step in hand that its giver has hints for. */
interface Hinted {
  quest: Quest;
  step: QuestStep;
  hints: Hints;
}

/** The page that the room's word leads to, or undefined if it is not the answer waited for. */
type Answer = (message: QuestMessage) => Page | undefined;

const labelsOf = (choices: readonly Choice[]): string =>
  choices.map(({ label }) => label).join('\n');

/** One talk with somebody, from their first words until the panel shuts or shows something else. */
class Talk {
  private page: Page = { lines: [] };
  /** The other things to talk about, as the page has them. */
  private offered = '';
  /** Which opening of the panel shows this talk. */
  private opening: number | undefined;
  /** Set until the room has answered. No choice does anything meanwhile, so nothing is given twice. */
  private answer: Answer | undefined;
  /** What they say to a no from the room, where they have words of their own for it. */
  private refused: ((problem: QuestProblem) => Page | undefined) | undefined;
  /** The quest just told of. The log has it as it was until the room's next list. */
  private told: string | undefined;

  constructor(
    private readonly person: Townsperson,
    private readonly options: QuestTalkOptions,
    /** How many hints of a step the player has heard on this visit, by quest and step. */
    private readonly hinted: Map<string, number>,
  ) {}

  begin(): void {
    const { log, noticing } = this.options;
    const { id } = this.person;
    const isKnown = noticing.isKnown(this.person);
    const news = this.matters.find(isNews);
    this.show(
      news ? { lines: news.task.by === 'talk' ? news.task.lines : [] } : this.firstWords(isKnown),
    );
    // Said once what it was, for the first word is another than the second.
    if (log.ready) {
      log.greeted(id);
      this.options.ask({ type: 'greet', person: id });
    }
    if (news) this.tell(news);
  }

  /**
   * What somebody says first. Once the player has the fish they asked for, only
   * that. Otherwise whatever they wait on, then what they notice; their usual
   * lines are for a stranger, for whoever asks again, and for when there is
   * nothing to notice; and last what they mean to ask later.
   */
  private firstWords(isKnown: boolean): Page {
    const { matters, person } = this;
    const ready = matters.find((matter) => isReady(matter, this.held));
    if (ready) {
      const lines = waitingLines(person, ready, this.held);
      // Somebody who has no words for it says who they are, which is where they say what they want.
      return { lines: lines.length > 0 ? lines : person.lines };
    }
    if (person.daily !== undefined) {
      const waiting = matters.flatMap((matter) => waitingLines(person, matter, this.held));
      return { lines: [...waiting, this.options.noticing.today(person)] };
    }
    const isPressed = this.topics({ lines: [] }).some(({ main }) => main);
    const remark = this.options.noticing.line(person, !isPressed);
    const lines = [
      ...matters.flatMap((matter) => waitingLines(person, matter, this.held)),
      ...(remark ? [remark.words] : []),
    ];
    const isShort = isKnown && lines.length > 0;
    const soon = this.options.log.soon(person.id);
    const page: Page = {
      lines: [...lines, ...(isShort ? [] : person.lines), ...soon],
      ...(isShort && { hasMore: true }),
    };
    const { replies, off } = remark?.say ?? {};
    if (!replies) return page;
    return { lines, choices: this.answers(replies, page), closeLabel: 'Walk off', off };
  }

  /** The player's answers to something, each with what is said to it, after which the talk goes on. */
  private answers(replies: readonly Reply[], { hasMore }: Page = { lines: [] }): Choice[] {
    return replies.map(({ say, answer }, index) => ({
      label: say,
      main: index === 0,
      use: () => this.show({ lines: [answer], ...(hasMore && { hasMore }) }),
    }));
  }

  /** The panel has shut. Whoever left a question in the air has something called after them. */
  left(): void {
    if (this.page.off && !this.answer) this.options.callAfter?.(this.person.id, this.page.off);
    this.page = { lines: [] };
  }

  heard(message: QuestMessage): void {
    const { panel } = this.options;
    // Shut, or showing something else by now: an answer that comes late opens nothing.
    if (!panel.isOpen || panel.openings !== this.opening) return;
    if (this.answer) {
      const page =
        message.type === 'refused'
          ? (this.refused?.(message.problem) ?? {
              lines: [PROBLEMS[message.problem]],
              choices: [],
            })
          : this.answer(message);
      if (!page) return;
      this.answer = undefined;
      this.refused = undefined;
      this.show(page);
    } else if (message.type === 'quests') {
      this.told = undefined;
      // The same words again, but only when there is something else to talk about than before.
      if (this.page.choices || labelsOf(this.topics(this.page)) === this.offered) return;
      this.show(this.page);
    }
  }

  // ------------------------------------------------------------- quests

  /** Tells them what they were waiting to hear, or hands over the fish they asked for. */
  private tell({ quest, task, part, record }: Tell): void {
    if (task.by === 'persuade') {
      this.show(this.persuadePage(quest, task, saidSoFar(task, record.found)));
      return;
    }
    if (task.by === 'trial') {
      this.show(this.trialPage(quest, task));
      return;
    }
    if (task.by === 'show') {
      this.pickFish({ quest, task, part });
      return;
    }
    this.told = quest.id;
    // News is heard at once. For fish, their thanks wait until the room has taken them.
    if (task.by === 'talk') this.show({ lines: task.lines });
    this.ask({ type: 'tell', quest: quest.id, ...(part && { part: part.id }) }, (message) =>
      this.thanks(quest, task, message),
    );
  }

  /** What they say once a step is over, or a part of one, and what it brought. */
  private thanks(quest: Quest, task: WithPerson, message: QuestMessage): Page | undefined {
    if (message.type !== 'step' && message.type !== 'done') return undefined;
    if (message.quest !== quest.id) return undefined;
    const got = message.type === 'done' ? questPays(quest.id, message) : [];
    const page = { lines: [...task.lines, ...listLine('You got', got)] };
    const replies = task.by === 'talk' ? task.replies : undefined;
    return replies ? { ...page, choices: this.answers(replies) } : page;
  }

  /**
   * Somebody who has to be talked round, or who asks who it was. What can be said only by
   * whoever has found something out stands there shut until then.
   */
  private persuadePage(
    quest: Quest,
    task: PersuadeTell,
    said: readonly string[],
    says?: readonly string[],
  ): Page {
    const round = task.rounds[said.length];
    if (!round) return { lines: [] };
    const again = (lines?: readonly string[]): void =>
      this.show(this.persuadePage(quest, task, said, lines));
    const notes = this.options.log.notes(quest.id);
    const done = this.options.done?.() ?? { records: [], places: [] };
    return {
      lines: says ?? round.says,
      choices: [
        ...round.answers.map((answer) => {
          const isOpen = maySay(answer, done);
          return {
            label: isOpen ? answer.say : `(${answer.say})`,
            use: () => {
              if (isOpen) this.say(quest, task, said, answer);
              else again([answer.hint ?? PROBLEMS.now]);
            },
          };
        }),
        ...(notes.length > 0
          ? [
              {
                label: 'Go over it again',
                use: () =>
                  this.show({
                    lines: notes.map(({ name, words }) => `${name}: ${words}`),
                    choices: [{ label: 'Back', main: true, use: () => again() }],
                  }),
              },
            ]
          : []),
      ],
      closeLabel: 'Not now',
    };
  }

  /** The rule of a trial, and the way into it. The panel shuts as the reel comes up. */
  private trialPage(quest: Quest, task: TrialTask, says: readonly string[] = task.says): Page {
    return {
      lines: says,
      choices: [
        {
          label: 'Begin',
          main: true,
          use: () => this.ask({ type: 'try', quest: quest.id }, () => undefined),
        },
      ],
      closeLabel: 'Not now',
    };
  }

  /** A trial with them is over. What passing it brought is in the room's next word. */
  afterTrial(quest: Quest, task: TrialTask, as: TrialEnd, isDone: boolean): void {
    if (as !== 'passed') {
      this.show(this.trialPage(quest, task, [as === 'late' ? TOO_LATE : task.lost, ...task.says]));
      return;
    }
    if (isDone) {
      this.show({ lines: [...task.lines, FOR_NOTHING] });
      return;
    }
    this.told = quest.id;
    this.show({ lines: task.lines });
    this.answer = (message) => this.thanks(quest, task, message);
  }

  /** Trials passed with them before, which may be tried again for nothing. */
  private get again(): Choice[] {
    const { log } = this.options;
    return log.passedWith(this.person.id).map(({ quest, task }) => ({
      label: `Again: ${quest.name}`,
      use: () => this.show(this.trialPage(quest, task)),
    }));
  }

  /** Says it, and waits for what the room makes of it. */
  private say(
    quest: Quest,
    task: PersuadeTell,
    said: readonly string[],
    { id, answer }: PersuadeAnswer,
  ): void {
    const rules = CASES.find((one) => one.id === quest.id);
    this.ask({ type: 'persuade', quest: quest.id, answer: id }, (message) => {
      if (message.type !== 'persuaded' || message.quest !== quest.id) return undefined;
      const goesOn = (now: readonly string[], lines: readonly string[]): Page => ({
        lines,
        choices: [
          { label: 'Go on', main: true, use: () => this.show(this.persuadePage(quest, task, now)) },
        ],
        closeLabel: 'Not now',
      });
      if (message.as === 'on') {
        return this.persuadePage(quest, task, [...said, id], [answer]);
      }
      if (message.as === 'no') {
        if (!rules) return goesOn(said, [answer]);
        // A case begins again: whoever was named has owned up to something else.
        const [who = ''] = said;
        const suspect = rules.suspects.find(({ person }) => person === who);
        const isTheirs = suspect?.alibi === id;
        const words = suspect ? (isTheirs ? suspect.thanks : NO_PROOF) : (rules.others[who] ?? '');
        return goesOn([], [words]);
      }
      const suspect = rules?.suspects.find(({ person }) => person === said[0]);
      this.told = quest.id;
      const lines = [...(suspect?.truth ?? [answer]), ...task.lines];
      // What it brought is in the word that follows, or that there is more to do.
      this.answer = (next) => {
        if ((next.type !== 'step' && next.type !== 'done') || next.quest !== quest.id) return;
        const got = next.type === 'done' ? questPays(quest.id, next) : [];
        return { lines: [...lines, ...listLine('You got', got)] };
      };
      this.show({ lines });
      return undefined;
    });
  }

  /** The player's own fish, to pick one that somebody may look at. It stays in the bag. */
  private pickFish({ quest, task, part }: ShowTo): void {
    const { log } = this.options;
    const fish = log.toShow(task).slice(0, MOST_SHOWN);
    if (fish.length === 0) {
      this.show({ lines: ['You have caught nothing that is still in your bag.'], choices: [] });
      return;
    }
    this.show({
      lines: ['Which one? They only look at it: you keep it.'],
      choices: fish.map((one, index) => {
        const icon = this.options.picture(one.fishId, variantOf(one));
        return {
          label: `${fishName(one, DATA)}, ${formatWeight(one.grams).replace(' ', KEPT_SPACE)}`,
          main: index === 0,
          ...(icon && { icon }),
          use: () => this.showFish({ quest, task, part }, one.id),
        };
      }),
      closeLabel: 'Never mind',
    });
  }

  private showFish({ quest, task, part }: ShowTo, item: string): void {
    this.told = quest.id;
    const request = {
      type: 'show',
      quest: quest.id,
      item,
      ...(part && { part: part.id }),
    } as const;
    this.ask(request, (message) => {
      const page = this.thanks(quest, task, message);
      if (page) this.options.held?.(item);
      return page;
    });
    this.refused = (problem) => {
      this.told = undefined;
      return problem === 'other' ? { lines: [task.wrong] } : undefined;
    };
  }

  private offer(quest: Quest, said?: string, used: readonly Reply[] = []): void {
    const { replies = [], no, off } = quest;
    this.show({
      lines: said === undefined ? offerLines(quest) : [said],
      choices: [
        { label: 'I will help', main: true, use: () => this.take(quest) },
        ...replies
          .filter((reply) => !used.includes(reply))
          .map((reply) => ({
            label: reply.say,
            use: () => this.offer(quest, reply.answer, [...used, reply]),
          })),
        ...(no === undefined
          ? []
          : [{ label: 'Not now', use: () => this.show({ lines: [no], choices: [] }) }]),
      ],
      closeLabel: no === undefined ? 'Not now' : 'Walk off',
      off,
    });
  }

  private take({ id }: Quest): void {
    this.ask({ type: 'take', quest: id }, () => {
      const taken = this.options.log.underWay().find(({ quest }) => quest.id === id);
      return taken && { lines: ['Thank you. I will be here.', `To do: ${taken.goal}`] };
    });
  }

  // ------------------------------------------- hints, questions and gifts

  /** The steps in hand that they gave the player and have hints for. */
  private get hintable(): Hinted[] {
    return this.matters.flatMap((matter) => {
      if (matter.about !== 'waiting') return [];
      const { quest, step } = matter;
      return step.hints ? [{ quest, step, hints: step.hints }] : [];
    });
  }

  /** What they have said to help so far, and a way to have it said more plainly. It costs nothing. */
  private hint(hinted: Hinted, more = 0): void {
    const { quest, step, hints } = hinted;
    const key = `${quest.id}/${quest.steps.indexOf(step)}`;
    const heard = Math.min(hints.length, Math.max(1, (this.hinted.get(key) ?? 0) + more));
    this.hinted.set(key, heard);
    this.show({
      lines: hints.slice(0, heard),
      // Whoever has heard the last of them has no more to press for.
      choices:
        heard < hints.length
          ? [{ label: 'Plainer, please', main: true, use: () => this.hint(hinted, 1) }]
          : [],
      closeLabel: 'Goodbye',
    });
  }

  /** What they may be asked about. What was asked last is not on the list again at once. */
  private questions({ line, topics }: Topics, asked?: Topics['topics'][number]): Page {
    return {
      lines: asked ? asked.answer : [line],
      choices: topics
        .filter((topic) => topic !== asked)
        .map((topic, index) => ({
          label: topic.ask,
          main: index === 0,
          use: () => this.show(this.questions({ person: this.person.id, line, topics }, topic)),
        })),
      closeLabel: 'Goodbye',
    };
  }

  /** They have something for the player, for the only time. The room says whether. */
  private takeGift({ id, lines, replies }: OnceGift): void {
    this.ask({ type: 'gift', gift: id }, (message) => {
      if (message.type !== 'gift' || message.gift !== id) return undefined;
      this.options.log.gave(id);
      const { coins, bait } = message;
      const got = prizeWords({ coins, xp: 0, bait });
      const page = { lines: [...lines, ...listLine('You got', got)] };
      return replies ? { ...page, choices: this.answers(replies) } : page;
    });
  }

  // -------------------------------------------------- the fish they ask for

  private askForFish(): void {
    const wanted = this.wantedFish();
    if (wanted) this.show(wanted);
    else this.ask({ type: 'request', person: this.person.id }, () => this.wantedFish());
  }

  /** The fish they would like, to choose one of, or undefined while they have not said. */
  private wantedFish(): Page | undefined {
    const { log, picture, small = picture } = this.options;
    const { person } = this;
    const request = log.request(person.id);
    if (!request || request.wants.length === 0) return undefined;
    const next = nextGift(person.id, request.done);
    const first = request.wants.findIndex(({ fish }) => log.toBring(fish) !== undefined);
    return {
      lines: [...(this.requester?.ask ?? []), ...(next ? [next] : [])],
      choices: request.wants.map((wish, index) => {
        const given = log.toBring(wish.fish);
        const icon = small(wish.fish);
        const name = nameOf(wish.fish);
        return {
          label: given
            ? `Give ${name}, ${formatWeight(given.grams).replace(' ', KEPT_SPACE)}`
            : `${name}: ${prizeWords({ coins: wish.coins, xp: 0 }).join('')}`,
          main: index === Math.max(0, first),
          ...(icon && { icon }),
          use: () =>
            given ? this.deliver(wish.fish) : this.show(this.oneWish(wish, request.done)),
        };
      }),
      closeLabel: 'Goodbye',
    };
  }

  /** One of the fish they would like, looked at more closely by whoever has none to give. */
  private oneWish({ fish, coins, xp }: Wish, done: number): Page {
    const { log, picture } = this.options;
    const above = picture(fish);
    above?.classList.add('wanted');
    const pays = prizeWords({ coins, xp, bait: requestGift(REQUESTS, done + 1) });
    const why = !this.held(fish).kept
      ? log.toGive(fish).length > 0
        ? 'Yours was landed before they asked, and they want it fresh.'
        : 'You have none yet.'
      : `You have none to give. ${NEVER_TAKEN}`;
    return {
      lines: [`${nameOf(fish)}. One will do.`, ...listLine('Pays', pays), why],
      above,
      choices: [
        {
          label: 'The others',
          main: true,
          use: () => this.show(this.wantedFish() ?? { lines: [] }),
        },
      ],
      closeLabel: 'Goodbye',
    };
  }

  private deliver(fish: string): void {
    const { id } = this.person;
    this.ask({ type: 'deliver', person: id, fish }, (message) => {
      if (message.type !== 'paid' || message.person !== id) return undefined;
      const thanks = this.requester?.thanks ?? [];
      return { lines: [...thanks, ...listLine('You got', prizeWords(message))] };
    });
  }

  private get requester(): RequestRules['people'][number] | undefined {
    return REQUESTS.people.find(({ person }) => person === this.person.id);
  }

  // ----------------------------------------------------------- the panel

  /** What there is between them and the player, without the quest just told of. */
  private get matters(): QuestMatter[] {
    const { log } = this.options;
    return log.matters(this.person.id).filter(({ quest }) => quest.id !== this.told);
  }

  private readonly held: Holding = (fishId) => {
    const { log, carried } = this.options;
    const give = log.toGive(fishId).length;
    const all = carried?.().filter((fish) => fish.fishId === fishId).length;
    return { give, kept: all === undefined || all > give };
  };

  /** Whatever else there is to talk about, the most pressing first. */
  private topics({ hasMore }: Page): Choice[] {
    const request = this.options.log.request(this.person.id);
    const topics: Choice[] = topicsWith(
      this.matters,
      request,
      this.held,
      (fish) => this.options.log.toBring(fish) !== undefined,
    ).map((topic, index) => ({
      label: topic.label,
      main: index === 0 && topic.pressing,
      use: () => this.bringUp(topic),
    }));
    const gift = this.options.log.giftFrom(this.person.id);
    if (gift) topics.push({ label: gift.ask, use: () => this.takeGift(gift) });
    const { hintable } = this;
    topics.push(
      ...hintable.map((hinted) => ({
        label: hintable.length > 1 ? `Hint: ${hinted.quest.name}` : 'A hint, please',
        use: () => this.hint(hinted),
      })),
    );
    topics.push(...(this.options.extras?.(this.person) ?? []).map((extra) => this.choiceOf(extra)));
    topics.push(...this.again);
    const questions = this.options.noticing.topics(this.person);
    if (questions) {
      topics.push({ label: 'Ask something', use: () => this.show(this.questions(questions)) });
    }
    if (hasMore) {
      const { lines } = this.person;
      topics.push({ label: 'Tell me again', use: () => this.show({ lines }) });
    }
    return topics;
  }

  private choiceOf({ label, icon, say }: TalkExtra): Choice {
    return {
      label,
      ...(icon && { icon }),
      use: () => {
        const { lines, choices, closeLabel } = say();
        this.show({
          lines,
          ...(choices && { choices: choices.map((one) => this.choiceOf(one)) }),
          ...(closeLabel && { closeLabel }),
        });
      },
    };
  }

  private bringUp(topic: Topic): void {
    switch (topic.about) {
      case 'tell':
        this.tell(topic.tell);
        break;
      case 'offer':
        this.offer(topic.quest);
        break;
      case 'fish':
        this.askForFish();
        break;
    }
  }

  /** Asks the room, whose answer turns the page. */
  private ask(request: QuestRequest, answer: Answer): void {
    this.answer = answer;
    this.options.ask(request);
  }

  private show(page: Page): void {
    const { name, role } = this.person;
    const { panel } = this.options;
    const choices = page.choices ?? this.topics(page);
    this.page = page;
    this.offered = labelsOf(choices);
    panel.open(
      name,
      page.lines,
      role,
      page.above,
      choices.map((choice) => ({
        ...choice,
        use: () => {
          if (!this.answer) choice.use();
        },
      })),
      page.closeLabel ?? (page.choices || choices.length === 0 ? 'Close' : 'Goodbye'),
    );
    this.opening = panel.openings;
  }
}

/**
 * What a townsperson says about quests, shown in the notice panel: the step
 * they were waiting for, a quest they offer, and the fish they ask for. What
 * a player answers is a request to the room, and the talk goes on once the
 * room has answered. Somebody with none of these says their usual lines.
 */
export class QuestTalk {
  private talk: Talk | undefined;
  private readonly hinted = new Map<string, number>();

  constructor(private readonly options: QuestTalkOptions) {}

  /** The panel it is shown in has shut. */
  shut(): void {
    this.talk?.left();
    this.talk = undefined;
  }

  /** A trial is over: whoever held it says so. */
  tried(person: Townsperson, quest: Quest, as: TrialEnd): void {
    const task = quest.steps.find((step) => step.task.by === 'trial')?.task;
    if (task?.by !== 'trial') return;
    const isDone = this.options.log.passedWith(person.id).some((one) => one.quest.id === quest.id);
    this.talk = new Talk(person, this.options, this.hinted);
    this.talk.afterTrial(quest, task, as, isDone);
  }

  /** Opens the panel with what somebody has to say. */
  open(person: Townsperson): void {
    this.talk = new Talk(person, this.options, this.hinted);
    this.talk.begin();
  }

  /**
   * What the room said about quests: a talk that waits for an answer goes on.
   * Call it once the log has taken the same word, as the talk reads the log.
   */
  heard(message: QuestMessage): void {
    this.talk?.heard(message);
  }
}
