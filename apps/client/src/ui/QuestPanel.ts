import {
  type Earn,
  FISH,
  HIDDEN_PLACES,
  INSIDE_ROOMS,
  QUESTS,
  type Quest,
  REQUESTS,
  RODS,
  SEA,
  TITLES,
  type Townsperson,
  WEEK,
} from '@fishly/content';
import {
  insideAt,
  insideOf,
  requestGift,
  type WeekMessage,
  type WeekRequest,
  type WeekView,
} from '@fishly/shared';
import type { QuestLog, UnderWay } from '../quests/QuestLog';
import { deedWords, earnWords, prizeWords } from './gear';
import { coins, KEPT_SPACE, ListPanel } from './ListPanel';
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

type Tab = 'underWay' | 'wanted' | 'places' | 'done' | 'week';

const TABS: readonly Tab[] = ['underWay', 'wanted', 'places', 'done', 'week'];
const TAB_NAMES: Record<Tab, string> = {
  // On one line, however narrow the phone.
  underWay: `Under${KEPT_SPACE}way`,
  wanted: 'Wanted',
  places: 'Places',
  done: 'Done',
  week: 'Tide Table',
};

const MINUTE = 60_000;

export interface QuestPanelOptions {
  log: QuestLog;
  people: readonly Townsperson[];
  /** What a finished quest gives besides coins, such as "Folded Fish bobber", or undefined. */
  prizeThing: (questId: string) => string | undefined;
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
    const island = SEA.places.find(({ id }) => id === room.inside.of);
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
export function wantWords(fish: string | undefined, restLeft: number): string {
  if (fish !== undefined) return `Wants ${/^[aeiou]/i.test(fish) ? 'an' : 'a'} ${fish}`;
  if (restLeft > 0) return `Asks again in ${Math.ceil(restLeft / MINUTE)}${KEPT_SPACE}min`;
  return 'Wants a fish: go and ask which';
}

/** How many fish of the kind wanted the player could hand over. */
export function giveWords(count: number): string {
  if (count === 0) return 'You have none to give';
  return `You have ${count === 1 ? 'one' : count} to give`;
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
  /** Runs out when the minutes of somebody's rest, as shown, are no longer right. */
  private minute = 0;

  constructor(options: QuestPanelOptions) {
    super('quests');
    this.options = options;
    // A click on its words leaves the keys here, so that they still shut it.
    this.panel.tabIndex = -1;
    // The key that opens the book shuts it too, but not while it is still held from opening it.
    this.element.addEventListener('keydown', (event) => {
      if (event.code !== 'KeyZ' || event.repeat) return;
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

  protected override draw(): void {
    window.clearTimeout(this.minute);
    const { log } = this.options;
    const close = this.actions(this.button('Close', () => this.close()));
    this.panel.append(this.heading('Quests'));
    if (!log.ready) {
      this.panel.append(this.text('Not connected to the game server.'), close);
      return;
    }
    this.panel.append(
      this.tabs(TABS, TAB_NAMES, this.tab, (id) => {
        this.tab = id;
      }),
    );
    if (this.tab === 'done') {
      this.panel.append(
        this.text(`${log.done().length} of ${QUESTS.length}${KEPT_SPACE}done`, 'summary'),
      );
    }
    if (this.tab === 'week' && this.week) this.panel.append(this.weekSummary(this.week));
    if (this.asking) {
      this.drawAsking(this.asking);
      return;
    }
    const list = document.createElement('div');
    list.className = 'list';
    list.append(...this.rows());
    this.panel.append(list);
    const hint = this.hint();
    if (this.note) this.panel.append(this.text(this.note, 'warning'));
    else if (hint) this.panel.append(this.text(hint, 'hint'));
    this.panel.append(close);
  }

  /** What the tab in hand lists. */
  private rows(): HTMLElement[] {
    switch (this.tab) {
      case 'underWay':
        return this.underWay();
      case 'wanted':
        return this.wanted();
      case 'places':
        return this.places();
      case 'done':
        return this.done();
      case 'week':
        return this.weekRows();
    }
  }

  /** The line under the list. */
  private hint(): string | undefined {
    const { log } = this.options;
    if (this.tab === 'wanted') return 'Favourites and special fish are never taken.';
    if (this.tab === 'week') return this.weekPay();
    if (this.tab === 'places') return 'Nothing on the chart or the goal line leads to these.';
    if (this.tab === 'done') return undefined;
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

  // ---------------------------------------------------------------- under way

  /** The quests under way, then whoever has another to offer: their mark may be far out of sight. */
  private underWay(): HTMLElement[] {
    const { log, people } = this.options;
    const isGuided = this.options.guided();
    const offers = isGuided ? [] : log.offers();
    const hasDeed = ({ id }: Townsperson): number =>
      Number(offers.some(({ giver, opens }) => giver === id && opens !== undefined));
    const askers = people
      .filter(({ id }) => offers.some(({ giver }) => giver === id))
      // A deed for a rod is what most will be looking for.
      .sort((a, b) => hasDeed(b) - hasDeed(a));
    const quests = log.underWay().map((one) => this.questRow(one));
    if (quests.length === 0) quests.push(this.text(noneWords(isGuided, askers.length)));
    if (askers.length === 0) return quests;
    return [
      ...quests,
      this.text('People asking', 'label'),
      ...askers.map((person) => {
        const deed = offers.find(({ giver, opens }) => giver === person.id && opens);
        const rod = RODS.find(({ id }) => id === deed?.opens);
        const about = rod ? [`About the ${rod.name}`] : [];
        return this.row(undefined, person.name, [roleWords(person), ...about]);
      }),
    ];
  }

  private questRow(underWay: UnderWay): HTMLElement {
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
    const row = this.leadRow(
      undefined,
      quest.name,
      goalWords(goal),
      [
        ...(note ? [note] : []),
        ...(giver ? [giverWords(giver)] : []),
        paysWords([...prizeWords(quest.prize), ...(thing ? [thing] : [])]),
        ...deedWords(quest.id),
      ],
      follow,
    );
    if (parts.length > 0) row.querySelector('.name + *')?.after(this.partList(parts));
    if (mayGiveUp) row.querySelector('.words')?.append(this.giveUpButton(quest));
    return row;
  }

  /** Small, under all the rest of a quest, and it asks once more. */
  private giveUpButton({ id, name }: Quest): HTMLButtonElement {
    const button = this.button('Give it up', () => {
      const question = `Give up ${name}? What you have done for it is lost, and if you take it again it begins anew.`;
      this.ask(question, () => this.options.giveUp(id));
    });
    button.className = 'small';
    button.setAttribute('aria-label', `Give up ${name}`);
    return button;
  }

  /** What there is to do in any order, each with a tick once it is done. */
  private partList(parts: UnderWay['parts']): HTMLElement {
    const list = document.createElement('ul');
    list.className = 'parts';
    for (const { goal, ticked } of parts) {
      const item = document.createElement('li');
      item.classList.toggle('ticked', ticked);
      const mark = this.iconPicture(partMark(ticked));
      const words = document.createElement('span');
      words.textContent = goalWords(goal);
      if (ticked) words.setAttribute('aria-label', `${goal}, done`);
      item.append(...(mark ? [mark] : []), words);
      list.append(item);
    }
    return list;
  }

  /** A row whose second line, what to do or what is wanted, stands out from the ones after it. */
  private leadRow(
    picture: HTMLElement | undefined,
    name: string,
    lead: string,
    details: readonly string[],
    ...buttons: HTMLElement[]
  ): HTMLElement {
    const row = this.row(picture, name, details, ...buttons);
    row.querySelector('.name')?.after(this.text(lead));
    return row;
  }

  // ------------------------------------------------------------------- wanted

  /** Everybody who asks for one fish after another, with how things stand between them. */
  private wanted(): HTMLElement[] {
    const { log } = this.options;
    const rests = REQUESTS.people.map(({ person }) => log.restLeft(person));
    // The minutes count down while the panel is open, though nothing is heard from the room.
    const turns = rests.flatMap((left) => (left > 0 ? left % MINUTE || MINUTE : []));
    if (turns.length > 0) {
      this.minute = window.setTimeout(() => this.refresh(), Math.min(...turns) + 50);
    }
    return REQUESTS.people.flatMap(({ person: id }) => {
      const person = this.person(id);
      return person ? this.wantedRow(person) : [];
    });
  }

  private wantedRow(person: Townsperson): HTMLElement {
    const { log, picture } = this.options;
    const request = log.request(person.id);
    const fish = FISH.find(({ id }) => id === request?.fish);
    const done = request?.done ?? 0;
    const details: string[] = [];
    // The short lines first, for they stand beside the picture.
    if (request && fish) {
      const { coins, xp } = request;
      const bait = requestGift(REQUESTS, done + 1);
      details.push(
        giveWords(log.toGive(fish.id).length),
        paysWords(prizeWords({ coins, xp, bait })),
      );
    }
    details.push(roleWords(person), hadWords(done, REQUESTS.gift.every));
    const shown = fish && picture(fish.id);
    shown?.classList.add('picture');
    return this.leadRow(
      shown,
      person.name,
      wantWords(fish?.name, log.restLeft(person.id)),
      details,
    );
  }

  // ------------------------------------------------------------------- places

  /** The hidden places of every island landed on, by their hints until they are found, and the titles they earn. */
  private places(): HTMLElement[] {
    const { log, landed, progress, title: worn, wear } = this.options;
    const islands = SEA.places.filter(({ id }) => landed().includes(id));
    const rows = islands.flatMap(({ id, name }) => {
      const here = HIDDEN_PLACES.filter(({ island }) => island === id);
      if (here.length === 0) return [];
      const found = here.filter((place) => log.places.includes(place.id));
      return [
        this.text(`${name}: ${found.length} of ${here.length} found`, 'label'),
        ...here.map((place) =>
          found.includes(place)
            ? this.row(undefined, place.name, [place.hint])
            : this.lockedRow(undefined, 'Not found yet', [place.hint]),
        ),
      ];
    });
    if (rows.length === 0) return [this.text('None on the islands you have landed on.')];
    // Of those for a level only the next is told of: there are many, and they come by themselves.
    const next = TITLES.find(
      ({ earn }) => earn.by === 'level' && earn.level > this.options.level(),
    );
    const shown = TITLES.filter(
      (title) =>
        title.earn.by !== 'level' || title === next || title.earn.level <= this.options.level(),
    );
    const titles = shown.map(({ id, name, earn }) => {
      const { have, need } = progress(earn);
      if (have < need && earn.by === 'level') {
        return this.lockedRow(undefined, 'The next title', [earnWords(earn)]);
      }
      if (have < need) {
        return this.lockedRow(undefined, name, [`${earnWords(earn)}: ${have} of ${need}`]);
      }
      const isWorn = worn() === id;
      const button = this.button(isWorn ? 'Take off' : 'Wear', () => wear(isWorn ? null : id));
      button.setAttribute('aria-label', `${isWorn ? 'Take off' : 'Wear'} the title ${name}`);
      return this.row(undefined, name, ['A title to wear under your name'], button);
    });
    return [...rows, this.text('Titles', 'label'), ...titles];
  }

  // ----------------------------------------------------------- the Tide Table

  private weekSummary(week: WeekView): HTMLElement {
    const swaps = `${week.swapsLeft}${KEPT_SPACE}swap${week.swapsLeft === 1 ? '' : 's'}`;
    const done = `${doneCount(week)} of ${week.tasks.length}${KEPT_SPACE}done`;
    return this.text(`${done}, ${swaps}. ${newInWords(week.secondsLeft)}`, 'summary');
  }

  /** What each job pays, which is the same for all of a week. */
  private weekPay(): string | undefined {
    const [task] = this.week?.tasks ?? [];
    if (!task) return undefined;
    return `Each pays ${coins(task.coins)}, ${task.xp.toLocaleString('en-GB')}${KEPT_SPACE}XP at once.`;
  }

  /** The nine jobs in their groups, then what so many done bring. */
  private weekRows(): HTMLElement[] {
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
        this.text(GROUP_NAMES[group], 'label'),
        ...jobs
          .filter((job) => job.group === group)
          .map(({ task, slot }) => this.jobRow(task, slot, week)),
      ]),
      this.text('For so many done', 'label'),
      ...WEEK.prizes.map(({ tasks }) => {
        const words = prizeRule(tasks, this.options.level());
        const line = `${words.charAt(0).toUpperCase()}${words.slice(1)}`;
        const name = `${tasks} done`;
        return done >= tasks
          ? this.lockedRow(undefined, name, [line, 'Given'])
          : this.row(undefined, name, [line]);
      }),
      this.row(undefined, 'Cards', [cardWords(week.cards), 'They never run out.']),
    ];
  }

  private jobRow(task: WeekView['tasks'][number], slot: number, week: WeekView): HTMLElement {
    const words = taskWords(task);
    if (task.count >= task.goal) return this.lockedRow(undefined, words, ['Done and paid']);
    const swap = this.button('Swap', () => {
      const left = week.swapsLeft - 1;
      const lost = task.count > 0 ? ' What you have done of it is lost.' : '';
      this.ask(
        `Swap "${words}" for another job?${lost} ${left} swap${left === 1 ? '' : 's'} left after it.`,
        () => this.options.askWeek({ type: 'swap', slot, kindId: task.kindId }),
      );
    });
    swap.setAttribute('aria-label', `Swap: ${words}`);
    return this.leadRow(
      undefined,
      words,
      countWords(task),
      altarHint(task.kindId),
      ...(week.swapsLeft > 0 ? [swap] : []),
    );
  }

  // --------------------------------------------------------------------- done

  private done(): HTMLElement[] {
    const quests = this.options.log.done();
    if (quests.length === 0) return [this.text('None yet.')];
    return quests.map(({ name, giver }) => {
      const person = this.person(giver);
      return this.row(undefined, name, person ? [giverWords(person)] : []);
    });
  }
}
