import {
  CRAB_HIDDEN,
  type Earn,
  FISH,
  HIDDEN_PLACES,
  INSIDE_ROOMS,
  JOBS,
  LANTERN_DRIFT,
  placeNamed,
  QUESTS,
  QUIET_STORY,
  type Quest,
  REQUESTS,
  RODS,
  SEA,
  THE_EIGHT,
  TITLES,
  type Townsperson,
  WEEK,
} from '@fishly/content';
import {
  insideOf,
  type JobId,
  type WeekMessage,
  type WeekRequest,
  type WeekView,
} from '@fishly/shared';
import { bindings } from '../input/bindings';
import type { DropJob } from '../post/JobsPanel';
import { nextGift } from '../quests/gifts';
import type { QuestLog, UnderWay } from '../quests/QuestLog';
import type { Kept, TabLook } from './GameWindow';
import { deedWords, earnWords, prizeWords } from './gear';
import { coins, type Detail, KEPT_SPACE, type ListPage, ListPanel, type Row } from './ListPanel';
import { payStrip } from './payStrip';
import { partMark } from './questMarks';
import {
  altarHint,
  cardWords,
  countWords,
  doneCount,
  GROUP_NAMES,
  groupOf,
  newInWords,
  prizeRule,
  taskWords,
  WEEK_PROBLEMS,
} from './weekWords';

type Tab = 'underWay' | 'jobs' | 'wanted' | 'places' | 'done' | 'week' | 'eight';

const TABS = [
  { id: 'underWay', name: 'Under way', picture: 'underWay' },
  { id: 'jobs', name: 'Odd jobs', picture: 'jobs' },
  { id: 'wanted', name: 'Wanted', picture: 'wanted' },
  { id: 'places', name: 'Places', picture: 'places' },
  { id: 'done', name: 'Done', picture: 'done' },
  { id: 'week', name: 'Tide Table', picture: 'week' },
  { id: 'eight', name: QUIET_STORY.title, picture: 'eight' },
] as const satisfies readonly TabLook<Tab>[];

/** What to do or what is wanted: the line that stands out from the ones after it. */
/** The crabs in hats have a list of their own under the hidden places. */
const isCrab = (place: string): boolean => CRAB_HIDDEN.some(({ id }) => id === place);
const lead = (words: string): Detail => ({ words, as: 'todo' });

export interface QuestPanelOptions {
  /** Opens the window that says what is nearest to being done. */
  whatNow: () => void;
  log: QuestLog;
  people: readonly Townsperson[];
  /** What a finished quest gives besides coins, such as "Folded Fish bobber", or undefined. */
  prizeThing: (questId: string) => string | undefined;
  /** A small picture of that thing, a new one each time. */
  prizePicture: (questId: string) => HTMLElement | undefined;
  /** The face of somebody, a new picture each time. */
  face: (person: Townsperson) => HTMLElement | undefined;
  /** A small picture of a fish, a new one each time, or undefined. */
  picture: (fishId: string) => HTMLElement | undefined;
  coins: () => number;
  /** Whether a new player's guide still comes first. Until then nobody has a mark. */
  guided: () => boolean;
  /** The places the player has landed on, by id. */
  landed: () => readonly string[];
  /** How near something earned is, and the title worn now, if any. */
  progress: (earn: Earn) => { have: number; need: number };
  title: () => string | undefined;
  wear: (title: string | null) => void;
  /** Called after Follow or Unfollow. */
  followed: () => void;
  /** The jobs in hand from the boards of the towns, and the favours that wait (`post/PostSide.ts`). */
  jobs: (dropping: DropJob) => { jobs: Row[]; favours: Row[] };
  dropJob: (job: JobId) => void;
  /** Gives up a quest under way. */
  giveUp: (questId: string) => void;
  level: () => number;
  /** The rods the player owns: nobody is asked to earn one of those. */
  rods: () => readonly string[];
  /** Asks for the Tide Table, or changes one of its jobs. */
  askWeek: (request: WeekRequest) => void;
}

/**
 * What somebody does and where to find them, such as "Beachcomber on
 * Lanternquay". The island comes from where they stand: the whole sea is one
 * map, so everybody's `area` is the same.
 */
/** A room's name inside a sentence: "the cup maker's house". */
const lowerThe = (name: string): string => name.replace(/^The /, 'the ');

export function roleWords({ role, x, z }: Townsperson): string {
  if (insideOf(x, z) === 'bellows') return `${role} in the Bellows, on Emberjaw Caldera`;
  const room = INSIDE_ROOMS.find(({ sea }) => Math.hypot(x - sea.x, z - sea.z) <= sea.radius);
  if (room) {
    const island = placeNamed(SEA, room.inside.of);
    return `${role} on ${island?.name ?? ''}, in ${lowerThe(room.room.name)}`;
  }
  const place = SEA.places.find((one) => Math.hypot(x - one.x, z - one.z) <= one.radius);
  return place ? `${role} on ${place.name}` : role;
}

/** Whose quest it is, such as "For Nell Tidewell, beachcomber on Lanternquay". */
export function giverWords(person: Townsperson): string {
  const words = roleWords(person);
  return `For ${person.name}, ${words.charAt(0).toLowerCase()}${words.slice(1)}`;
}

/** A step's goal, with how far it has come kept beside its last word. */
export function goalWords(goal: string): string {
  return goal.replace(/ (?=\d+\/\d+$)/, KEPT_SPACE);
}

/** Such as "Pays 120 coins, 150 XP". A line breaks between two things, never inside one. */
export function paysWords(things: readonly string[]): string {
  return `Pays ${things.map((words) => words.replaceAll(' ', KEPT_SPACE)).join(', ')}`;
}

/** What somebody who asks for fish wants, by its name, or when they want something again. */
export function wantWords(wishes: number, brings: string | undefined): string {
  if (brings !== undefined) return `Your ${brings} will do`;
  return wishes > 0 ? 'Would like one of these, fresh' : 'Wants a fish: go and ask which';
}

/** How many fish somebody has had, and at which one bait comes too. */
export function hadWords(done: number, every: number): string {
  const next = (Math.floor(done / every) + 1) * every;
  const had = done === 0 ? 'Has had none yet' : `Has had ${done.toLocaleString('en-GB')}`;
  return `${had}. Gives bait at${KEPT_SPACE}${next.toLocaleString('en-GB')}`;
}

/** What to do with no quest under way. While the guide comes first, no marks are up to look for. */
export function noneWords(isGuided: boolean, askers: number): string {
  if (isGuided) return 'Old Bascombe on the pier comes first.';
  if (askers === 0) return 'Nothing under way, and nobody needs a hand just now.';
  return 'Nothing under way. Look for people with a mark over their head.';
}

/**
 * The level at which the next quest is offered, of those not `met` yet that
 * wait for a level and nothing more: where one waits for a landing, `landed`
 * has that place. Undefined when there is none.
 */
export function nextLevel(
  quests: readonly Quest[],
  met: readonly Quest[],
  landed: readonly string[],
): number | undefined {
  const levels = quests.flatMap(({ id, needs }) => {
    if (needs?.level === undefined || needs.quests) return [];
    if (needs.visited && !landed.includes(needs.visited)) return [];
    return met.some((quest) => quest.id === id) ? [] : needs.level;
  });
  return levels.length > 0 ? Math.min(...levels) : undefined;
}

/**
 * The quest book: what is under way and who has something to ask, the fish
 * people want, and what is done. The room keeps all of it; the one thing
 * settled here is which quest is followed, with its goal line and its marker.
 * It says what each step asks for and never how a riddle is solved.
 */
export class QuestPanel extends ListPanel {
  private readonly options: QuestPanelOptions;
  private tab: Tab = 'underWay';
  private week: WeekView | undefined;

  constructor(options: QuestPanelOptions) {
    super('quests');
    this.options = options;
    // The key that opens the book shuts it too, but not while it is still held from opening it.
    this.element.addEventListener('keydown', (event) => {
      if (bindings.meant(event.code) !== 'KeyZ' || event.repeat) return;
      event.preventDefault();
      this.close();
    });
  }

  protected override get page(): string {
    return this.tab;
  }

  protected override get purse(): number {
    return this.options.coins();
  }

  open(tab: Tab = 'underWay'): void {
    this.tab = tab;
    this.show();
    if (this.options.level() >= WEEK.level) this.options.askWeek({ type: 'look' });
  }

  /** Tide Tables filled in all, for what they earn. */
  get cards(): number {
    return this.week?.cards ?? 0;
  }

  /** The Tide Table as the room last told it. */
  hearWeek(message: WeekMessage): void {
    if (message.type === 'refused') this.say(WEEK_PROBLEMS[message.problem]);
    else if (message.type === 'week') {
      this.week = message.view;
      if (this.tab === 'week') this.refresh();
    }
  }

  protected override get kept(): Kept {
    return { tabs: true, line: true };
  }

  protected override draw(): ListPage {
    const { log } = this.options;
    const { name } = TABS.find(({ id }) => id === this.tab) ?? TABS[0];
    if (!log.ready) return { title: name, body: [this.text('Not connected to the game server.')] };
    return {
      title: name,
      of: 'Quests',
      ...(this.tab === 'underWay' && {
        beside: this.button('What now?', () => this.options.whatNow()),
      }),
      tabs: this.turns(TABS, this.tab, (id) => {
        this.tab = id;
      }),
      line: this.lineOf(),
      body: this.rows(),
      hint: this.hint(),
      ...((this.tab === 'jobs' ||
        this.tab === 'underWay' ||
        this.tab === 'places' ||
        this.tab === 'week') && {
        sides: 1 as const,
      }),
    };
  }

  /** The line under the tabs: how much of a tab is done. */
  private lineOf(): string | undefined {
    const { log } = this.options;
    if (this.tab === 'done') return `${log.done().length} of ${QUESTS.length} done`;
    if (this.tab === 'week' && this.week && this.options.level() >= WEEK.level) {
      const { swapsLeft, tasks, secondsLeft } = this.week;
      const swaps = `${swapsLeft} swap${swapsLeft === 1 ? '' : 's'}`;
      return `${doneCount(this.week)} of ${tasks.length}, ${swaps}. ${newInWords(secondsLeft)}`;
    }
    if (this.tab === 'underWay') return `${log.underWay().length} under way`;
    return undefined;
  }

  /** What the tab in hand lists. */
  private rows(): (Row | HTMLElement)[] {
    switch (this.tab) {
      case 'underWay':
        return this.underWay();
      case 'jobs':
        return this.jobs();
      case 'wanted':
        return this.wanted();
      case 'places':
        return this.places();
      case 'done':
        return this.done();
      case 'week':
        return this.weekRows();
      case 'eight':
        return this.eight();
    }
  }

  /** The line under the list. */
  private hint(): string | undefined {
    const { log } = this.options;
    if (this.tab === 'jobs') return 'Any board pays, in any large town, whenever you come by.';
    if (this.tab === 'wanted') return 'Favourites and special fish are never taken.';
    if (this.tab === 'week') return this.weekPay();
    if (this.tab === 'places') return 'Nothing on the chart or the goal line leads to these.';
    if (this.tab === 'done' || this.tab === 'eight') return undefined;
    const underWay = log.underWay();
    if (underWay.length > 0 && !log.followed) return 'Follow one to keep its goal in sight.';
    const met = [...underWay.map(({ quest }) => quest), ...log.offers(), ...log.done()];
    const rods = this.options.rods();
    const open = QUESTS.filter(({ opens }) => opens === undefined || !rods.includes(opens));
    const level = nextLevel(open, met, this.options.landed());
    return level === undefined ? undefined : `Another quest opens at level ${level}.`;
  }

  private person(id: string): Townsperson | undefined {
    return this.options.people.find((person) => person.id === id);
  }

  // ------------------------------------------------------- odd jobs and favours

  /** To read anywhere. They are taken down and paid at a board. */
  private jobs(): (Row | HTMLElement)[] {
    const { jobs, favours } = this.options.jobs({
      button: (words, press) => this.button(words, press),
      ask: (question, yes) => this.ask(question, yes),
      drop: this.options.dropJob,
    });
    const none =
      this.options.level() < JOBS.level
        ? `The boards in the large towns are for anglers of level ${JOBS.level}.`
        : 'None in hand. A board with eight of them hangs in every large town.';
    return [
      ...(jobs.length > 0 ? [this.group('In hand'), ...jobs] : [this.text(none)]),
      ...(favours.length > 0 ? [this.group('Favours'), ...favours] : []),
    ];
  }

  // ---------------------------------------------------------------- under way

  /** The quests under way, then whoever has another to offer: their mark may be far out of sight. */
  private underWay(): (Row | HTMLElement)[] {
    const { log, people } = this.options;
    const isGuided = this.options.guided();
    const offers = isGuided ? [] : log.offers();
    const hasDeed = ({ id }: Townsperson): number =>
      Number(offers.some(({ giver, opens }) => giver === id && opens !== undefined));
    const askers = people
      .filter(({ id }) => offers.some(({ giver }) => giver === id))
      // A deed for a rod is what most will be looking for.
      .sort((a, b) => hasDeed(b) - hasDeed(a));
    const quests: (Row | HTMLElement)[] = log.underWay().map((one) => this.questRow(one));
    if (quests.length === 0) quests.push(this.text(noneWords(isGuided, askers.length)));
    const closed = isGuided ? [] : log.closed();
    return [
      ...quests,
      ...(askers.length > 0 ? [this.group('People asking')] : []),
      ...askers.map((person) => {
        const deed = offers.find(({ giver, opens }) => giver === person.id && opens);
        const rod = RODS.find(({ id }) => id === deed?.opens);
        const about = rod ? [`About the ${rod.name}`] : [];
        return {
          picture: this.options.face(person),
          name: person.name,
          details: [...about, roleWords(person)],
        };
      }),
      ...(closed.length > 0 ? [this.group('Not yet')] : []),
      ...closed.map(({ quest, level }): Row => {
        const giver = this.person(quest.giver);
        return {
          key: quest.id,
          picture: giver && this.options.face(giver),
          name: quest.name,
          details: [`From level ${level}`, ...(giver ? [giverWords(giver)] : [])],
          locked: true,
        };
      }),
    ];
  }

  private questRow(underWay: UnderWay): Row {
    const { quest, goal, followed, parts, note, mayGiveUp } = underWay;
    const { log, prizeThing } = this.options;
    const giver = this.person(quest.giver);
    const thing = prizeThing(quest.id);
    const follow = this.button(followed ? 'Following' : 'Follow', () => {
      log.follow(followed ? undefined : quest.id);
      // The followed one is listed first, so that is where to look.
      if (!followed) this.fromTop();
      this.options.followed();
      this.refresh();
    });
    follow.setAttribute('aria-pressed', String(followed));
    follow.setAttribute('aria-label', `Follow ${quest.name}`);
    const pays = paysWords([...prizeWords(quest.prize), ...(thing ? [thing] : [])]);
    return {
      key: quest.id,
      picture: giver && this.options.face(giver),
      tail: payStrip(quest.prize, [this.options.prizePicture(quest.id)], pays),
      name: quest.name,
      details: [
        lead(goalWords(goal)),
        // What there is to do in any order, each with a tick once it is done.
        ...parts.map((part): Detail => {
          const picture = this.iconPicture(partMark(part.ticked));
          const words = goalWords(part.goal);
          return { words, as: part.ticked ? 'taken' : 'todo', picture };
        }),
        ...(note ? [note] : []),
        // What there is to go by, for a case.
        ...log.notes(quest.id).map(({ name, words }) => `${name}: ${words}`),
        ...(giver ? [giverWords(giver)] : []),
        pays,
        ...deedWords(quest.id),
      ],
      buttons: [follow],
      more: mayGiveUp ? [this.giveUpButton(quest)] : [],
    };
  }

  /** It asks once more. */
  private giveUpButton({ id, name }: Quest): HTMLButtonElement {
    const button = this.button('Give it up', () => {
      const question = `Give up ${name}? What you have done for it is lost, and if you take it again it begins anew.`;
      this.ask(question, () => this.options.giveUp(id));
    });
    button.setAttribute('aria-label', `Give up ${name}`);
    return button;
  }

  // ------------------------------------------------------------------- wanted

  /** Everybody who asks for one fish after another, with how things stand between them. */
  private wanted(): Row[] {
    return REQUESTS.people.flatMap(({ person: id }) => {
      const person = this.person(id);
      return person ? this.wantedRow(person) : [];
    });
  }

  private wantedRow(person: Townsperson): Row {
    const { log, picture } = this.options;
    const { wants = [], done = 0 } = log.request(person.id) ?? {};
    const nameOf = (fish: string): string => FISH.find(({ id }) => id === fish)?.name ?? 'fish';
    const has = wants.find(({ fish }) => log.toBring(fish));
    const details: (string | Detail)[] = [
      lead(wantWords(wants.length, has && nameOf(has.fish))),
      ...wants.map(
        ({ fish, coins }) => `${nameOf(fish)}: ${prizeWords({ coins, xp: 0 }).join('')}`,
      ),
      roleWords(person),
      hadWords(done, REQUESTS.gift.every),
    ];
    const next = nextGift(person.id, done);
    if (next) details.push(next);
    let tail: HTMLElement | undefined;
    if (wants.length > 0) {
      tail = document.createElement('div');
      tail.className = 'pay wishes';
      tail.append(...wants.flatMap(({ fish }) => picture(fish) ?? []));
    }
    return {
      key: person.id,
      picture: this.options.face(person),
      name: person.name,
      details,
      ...(tail && { tail }),
    };
  }

  // ------------------------------------------------------------------- places

  /** The hidden places of every island landed on, by their hints until they are found, and the titles they earn. */
  private places(): (Row | HTMLElement)[] {
    const { log, landed, progress, title: worn, wear } = this.options;
    const islands = [...SEA.places, LANTERN_DRIFT].filter(({ id }) => landed().includes(id));
    const rows = islands.flatMap(({ id, name }): (Row | HTMLElement)[] => {
      const here = HIDDEN_PLACES.filter((place) => place.island === id && !isCrab(place.id));
      if (here.length === 0) return [];
      const found = here.filter((place) => log.places.includes(place.id));
      return [
        this.group(`${name}: ${found.length} of ${here.length} found`),
        ...here.map((place): Row => {
          const isFound = found.includes(place);
          return {
            key: place.id,
            name: isFound ? place.name : 'Not found yet',
            details: [place.hint],
            locked: !isFound,
          };
        }),
      ];
    });
    if (rows.length === 0) return [this.text('None on the islands you have landed on.')];
    // One in each large town: which of them one still lacks is seen at a glance.
    const nodded = CRAB_HIDDEN.filter(({ id }) => log.places.includes(id));
    rows.push(
      this.group(`Crabs in hats: ${nodded.length} of ${CRAB_HIDDEN.length} nodded to`),
      ...CRAB_HIDDEN.map(({ id, island, name, hint }): Row => {
        const isFound = log.places.includes(id);
        const town = placeNamed(SEA, island)?.name ?? '';
        const details = landed().includes(island) ? [hint] : ['Not landed there yet'];
        return {
          key: id,
          name: isFound ? name : `Not found: ${town}`,
          details: isFound ? [town] : details,
          locked: !isFound,
        };
      }),
    );
    // Of those for a level only the next is told of: there are many, and they come by themselves.
    const next = TITLES.find(
      ({ earn }) => earn.by === 'level' && earn.level > this.options.level(),
    );
    const shown = TITLES.filter(
      (title) =>
        title.earn.by !== 'level' || title === next || title.earn.level <= this.options.level(),
    );
    const titles = shown.map(({ id, name, earn }): Row => {
      const { have, need } = progress(earn);
      if (have < need) {
        return earn.by === 'level'
          ? { key: id, name: 'The next title', details: [earnWords(earn)], locked: true }
          : { key: id, name, details: [`${earnWords(earn)}: ${have} of ${need}`], locked: true };
      }
      const isWorn = worn() === id;
      const button = this.button(isWorn ? 'Take off' : 'Wear', () => wear(isWorn ? null : id));
      button.setAttribute('aria-label', `${isWorn ? 'Take off' : 'Wear'} the title ${name}`);
      return { key: id, name, details: ['A title to wear under your name'], buttons: [button] };
    });
    return [...rows, this.group('Titles'), ...titles];
  }

  /** The quiet story, as far as the player has come upon it, in any order. */
  private eight(): (Row | HTMLElement)[] {
    const { log } = this.options;
    const found = THE_EIGHT.filter(({ place }) => log.places.includes(place));
    const rows = THE_EIGHT.map((sleeper): Row => {
      const isFound = found.includes(sleeper);
      return {
        key: sleeper.place,
        name: isFound ? sleeper.name : '. . .',
        details: [isFound ? sleeper.line : QUIET_STORY.blank],
        locked: !isFound,
      };
    });
    return [
      this.text(found.length > 0 ? QUIET_STORY.some : QUIET_STORY.none),
      ...rows,
      ...(found.length === THE_EIGHT.length ? [this.text(QUIET_STORY.all)] : []),
    ];
  }

  // ----------------------------------------------------------- the Tide Table

  /** What each job pays, which is the same for all of a week. */
  private weekPay(): string | undefined {
    const [task] = this.week?.tasks ?? [];
    if (!task || this.options.level() < WEEK.level) return undefined;
    return `Each pays ${coins(task.coins)}, ${task.xp.toLocaleString('en-GB')}${KEPT_SPACE}XP at once.`;
  }

  /** The nine jobs in their groups, then what so many done bring. */
  private weekRows(): (Row | HTMLElement)[] {
    const { week } = this;
    if (this.options.level() < WEEK.level) {
      return [this.text(`Nine jobs a week, from level ${WEEK.level} on.`)];
    }
    if (!week) return [this.text('The new table is being written up...')];
    const jobs = week.tasks.map((task, slot) => ({ task, slot, group: groupOf(task.kindId) }));
    const groups = [...new Set(jobs.map(({ group }) => group))];
    const done = doneCount(week);
    return [
      ...groups.flatMap((group) => [
        this.group(GROUP_NAMES[group]),
        ...jobs
          .filter((job) => job.group === group)
          .map(({ task, slot }) => this.jobRow(task, slot, week)),
      ]),
      this.group('For so many done'),
      ...WEEK.prizes.map(({ tasks }): Row => {
        const words = prizeRule(tasks, this.options.level());
        const line = `${words.charAt(0).toUpperCase()}${words.slice(1)}`;
        const isGiven = done >= tasks;
        return {
          name: `${tasks} done`,
          details: isGiven ? ['Given', line] : [line],
          locked: isGiven,
        };
      }),
      { name: 'Cards', details: [cardWords(week.cards), 'They never run out.'] },
    ];
  }

  private jobRow(task: WeekView['tasks'][number], slot: number, week: WeekView): Row {
    const words = taskWords(task);
    const key = `${slot} ${task.kindId}`;
    if (task.count >= task.goal) {
      return { key, name: words, details: ['Done and paid'], locked: true };
    }
    const swap = this.button('Swap', () => {
      const left = week.swapsLeft - 1;
      const lost = task.count > 0 ? ' What you have done of it is lost.' : '';
      this.ask(
        `Swap "${words}" for another job?${lost} ${left} swap${left === 1 ? '' : 's'} left after it.`,
        () => this.options.askWeek({ type: 'swap', slot, kindId: task.kindId }),
      );
    });
    swap.setAttribute('aria-label', `Swap: ${words}`);
    return {
      key,
      name: words,
      details: [lead(countWords(task)), ...altarHint(task.kindId)],
      buttons: week.swapsLeft > 0 ? [swap] : [],
    };
  }

  // --------------------------------------------------------------------- done

  private done(): (Row | HTMLElement)[] {
    const quests = this.options.log.done();
    if (quests.length === 0) return [this.text('None yet.')];
    return quests.map(({ id, name, giver }) => {
      const person = this.person(giver);
      const picture = person && this.options.face(person);
      return { key: id, picture, name, details: person ? [giverWords(person)] : [] };
    });
  }
}
