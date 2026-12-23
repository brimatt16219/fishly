import {
  AQUARIUM,
  BOATS,
  BOBBERS,
  CHARMS,
  type Earn,
  FISH,
  HAZARDS,
  LOOKS,
  QUESTS,
  type Quest,
  type QuestPrize,
  type QuestTask,
  REQUESTS,
  type RequestRules,
  RODS,
  type Townsperson,
} from '@fishly/content';
import {
  type BagFish,
  type QuestMatter,
  type QuestMessage,
  type QuestProblem,
  type QuestRequest,
  type RequestView,
  requestGift,
  type Thing,
} from '@fishly/shared';
import { formatWeight } from '../fishing/format';
import { prizeWords, thingWords } from '../ui/gear';
import { KEPT_SPACE } from '../ui/ListPanel';
import type { Choice, NoticePanel } from '../ui/NoticePanel';
import type { QuestLog } from './QuestLog';

export interface QuestTalkOptions {
  log: QuestLog;
  panel: NoticePanel;
  /** Sends a request to the room, which decides it. */
  ask: (request: QuestRequest) => void;
  /** A picture of a fish for the panel, such as the bag shows, or undefined. */
  picture: (fishId: string) => HTMLElement | undefined;
  /**
   * Every fish in the bag, to tell a player who is short of some whether it is
   * because theirs are favourites or special. Left out, anybody short is told
   * that those are never taken.
   */
  carried?: () => readonly BagFish[];
}

// ---------------------------------------------------------------- words

const MINUTE = 60_000;
/** The most to talk about at once: a button for each, besides the one that shuts the panel. */
const MOST_TOPICS = 3;
const NEVER_TAKEN = 'Favourites and special fish are never taken.';

/** Why the room did nothing. Plain notes, in nobody's own words. */
const PROBLEMS: Record<QuestProblem, string> = {
  away: 'You are too far away. Step closer and talk again.',
  fish: 'You do not have the fish to give any more.',
  rest: 'Nothing is wanted just now. Ask again later.',
  bell: 'That is only there while the bell rings.',
  coins: 'You do not have the coins.',
  now: 'There is nothing to be done there just now.',
  snow: 'It does not budge. Perhaps while the snow comes down.',
  light: 'It wants a flame that somebody else has kept.',
  unknown: 'That cannot be done just now.',
  locked: 'It is locked.',
  page: 'That door is shut to you.',
  trading: 'Finish your trade first.',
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
  return count === 1 ? `a${nBefore(name)} ${name}` : `${count} ${plural(name)}`;
}

/** What somebody says in asking for a fish: written "a {fish}", which not every name fits. */
export function askLines(lines: readonly string[], name: string): string[] {
  return lines.map((line) =>
    line.replace(/\b(a) \{fish\}/gi, `$1${nBefore(name)} {fish}`).replaceAll('{fish}', name),
  );
}

/** A wait in whole minutes, rounded up so that nobody comes back too soon. */
export function minutesWords(milliseconds: number): string {
  const minutes = Math.max(1, Math.ceil(milliseconds / MINUTE));
  return `${minutes}${KEPT_SPACE}${minutes === 1 ? 'minute' : 'minutes'}`;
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
  return style && `${style} to wear`;
}

/** All that a quest pays, in words: coins, XP and bait, and the thing it earns. */
function questPays(questId: string, prize: QuestPrize): string[] {
  const thing = questThing(questId);
  return [...prizeWords(prize), ...(thing ? [thing] : [])];
}

/** A quest as its giver puts it, and what it pays. */
export function offerLines({ id, ask, prize }: Quest): string[] {
  return [...ask, ...listLine('Pays', questPays(id, prize))];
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

/** Whether it is something to tell somebody, with nothing to hand over. */
const isNews = (matter: QuestMatter): matter is Tell =>
  matter.about === 'tell' && matter.step.task.by === 'talk' && !matter.step.task.coins;

/** Whether it is a step the player can end here and now: news, or fish once there are enough. */
function isReady(matter: QuestMatter, held: Holding): matter is Tell {
  if (matter.about !== 'tell') return false;
  const { task } = matter.step;
  return task.by !== 'bring' || held(task.fish).give >= task.count;
}

/** What somebody says of a quest they wait on, and how near the player is to the fish for it. */
function waitingLines(person: Townsperson, matter: QuestMatter, held: Holding): string[] {
  if (matter.about === 'offer') return [];
  const { quest, step } = matter;
  const { task, waiting } = step;
  // The words a step has for meanwhile are its giver's, who may be somebody else.
  const lines = quest.giver === person.id && waiting !== undefined ? [waiting] : [];
  if (matter.about === 'waiting' || task.by !== 'bring') return lines;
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

/**
 * What somebody says first. Once the player has the fish they asked for, only
 * that; until then whatever they wait on, and after it their usual lines and
 * what they mean to ask later.
 */
function openingLines(
  person: Townsperson,
  matters: readonly QuestMatter[],
  soon: readonly string[],
  after: string | undefined,
  held: Holding,
): string[] {
  const ready = matters.find((matter) => isReady(matter, held));
  if (ready) return waitingLines(person, ready, held);
  return [
    ...matters.flatMap((matter) => waitingLines(person, matter, held)),
    ...(after ? [after] : []),
    ...person.lines,
    ...soon,
  ];
}

/** What is handed over at the end of a step, if anything is, such as "Hand over 1 coin". */
function handOver(task: QuestTask): string | undefined {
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
): Topic[] {
  const topics: Topic[] = [];
  for (const matter of matters) {
    const { quest } = matter;
    const label = `Quest: ${quest.name}`;
    if (matter.about === 'offer') topics.push({ about: 'offer', quest, label, pressing: true });
    else if (isReady(matter, held)) {
      const { task } = matter.step;
      topics.push({
        about: 'tell',
        tell: matter,
        label: handOver(task) ?? label,
        pressing: true,
      });
    }
  }
  if (request) {
    const { fish } = request;
    topics.push({
      about: 'fish',
      label: fish === null ? 'Do you need a fish?' : `The ${nameOf(fish)} you wanted`,
      pressing: fish !== null && held(fish).give > 0,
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
  /** They have just been asked about fish, so there is no use in asking again at once. */
  aboutFish?: true;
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
  /** The quest just told of. The log has it as it was until the room's next list. */
  private told: string | undefined;

  constructor(
    private readonly person: Townsperson,
    private readonly options: QuestTalkOptions,
  ) {}

  begin(): void {
    const news = this.matters.find(isNews);
    if (news) this.tell(news);
    else {
      const soon = this.options.log.soon(this.person.id);
      const { after: later } = this.person;
      const after = later && this.options.log.isDone(later.quest) ? later.line : undefined;
      this.show({ lines: openingLines(this.person, this.matters, soon, after, this.held) });
    }
  }

  heard(message: QuestMessage): void {
    const { panel } = this.options;
    // Shut, or showing something else by now: an answer that comes late opens nothing.
    if (!panel.isOpen || panel.openings !== this.opening) return;
    if (this.answer) {
      const page =
        message.type === 'refused'
          ? { lines: [PROBLEMS[message.problem]], choices: [] }
          : this.answer(message);
      if (!page) return;
      this.answer = undefined;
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
  private tell({ quest, step: { task } }: Tell): void {
    const lines = 'lines' in task ? task.lines : [];
    this.told = quest.id;
    // News is heard at once. For fish, their thanks wait until the room has taken them.
    if (task.by === 'talk') this.show({ lines });
    this.ask({ type: 'tell', quest: quest.id }, (message) => {
      if (message.type !== 'step' && message.type !== 'done') return undefined;
      if (message.quest !== quest.id) return undefined;
      const got = message.type === 'done' ? questPays(quest.id, message) : [];
      return { lines: [...lines, ...listLine('You got', got)] };
    });
  }

  private offer(quest: Quest): void {
    this.show({
      lines: offerLines(quest),
      choices: [{ label: 'I will help', main: true, use: () => this.take(quest) }],
      closeLabel: 'Not now',
    });
  }

  private take({ id }: Quest): void {
    this.ask({ type: 'take', quest: id }, () => {
      const taken = this.options.log.underWay().find(({ quest }) => quest.id === id);
      return taken && { lines: ['Thank you. I will be here.', `To do: ${taken.goal}`] };
    });
  }

  // -------------------------------------------------- the fish they ask for

  private askForFish(): void {
    const { id } = this.person;
    const wanted = this.wantedFish();
    const rest = this.options.log.restLeft(id);
    if (wanted) this.show(wanted);
    else if (rest > 0) {
      const lines = [`Nothing just now. Ask me again in ${minutesWords(rest)}.`];
      this.show({ lines, aboutFish: true });
    } else this.ask({ type: 'request', person: id }, () => this.wantedFish());
  }

  /** What they want and what it pays, or undefined while they want nothing. */
  private wantedFish(): Page | undefined {
    const { log, picture } = this.options;
    const request = log.request(this.person.id);
    if (!request?.fish) return undefined;
    const { fish, coins, xp, done } = request;
    const lines = [
      ...askLines(this.requester?.ask ?? [], nameOf(fish)),
      ...listLine('Pays', prizeWords({ coins, xp, bait: requestGift(REQUESTS, done + 1) })),
    ];
    const choices: Choice[] = [{ label: 'Not that one', use: () => this.pass() }];
    const [given] = log.toGive(fish);
    if (given) {
      const weight = formatWeight(given.grams).replace(' ', KEPT_SPACE);
      const label = `Hand it over (${weight})`;
      choices.unshift({ label, main: true, use: () => this.deliver() });
    } else {
      lines.push(`You have none to give.${this.held(fish).kept ? ` ${NEVER_TAKEN}` : ''}`);
    }
    const above = picture(fish);
    above?.classList.add('wanted');
    return { lines, above, choices };
  }

  private deliver(): void {
    const { id } = this.person;
    this.ask({ type: 'deliver', person: id }, (message) => {
      if (message.type !== 'paid' || message.person !== id) return undefined;
      const thanks = this.requester?.thanks ?? [];
      return { lines: [...thanks, ...listLine('You got', prizeWords(message))], aboutFish: true };
    });
  }

  private pass(): void {
    const { id } = this.person;
    this.ask({ type: 'pass', person: id }, () => {
      if (this.options.log.request(id)?.fish) return undefined;
      const rest = minutesWords(REQUESTS.restMinutes * MINUTE);
      return { lines: [`Never mind. I will ask again in ${rest}.`], aboutFish: true };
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
  private topics({ aboutFish }: Page): Choice[] {
    const request = aboutFish ? undefined : this.options.log.request(this.person.id);
    return topicsWith(this.matters, request, this.held).map((topic, index) => ({
      label: topic.label,
      main: index === 0 && topic.pressing,
      use: () => this.bringUp(topic),
    }));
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

  constructor(private readonly options: QuestTalkOptions) {}

  /** Opens the panel with what somebody has to say. */
  open(person: Townsperson): void {
    this.talk = new Talk(person, this.options);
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
