import { JOBS, SEA, TOWNS, type TownId } from '@fishly/content';
import type { HungJob, Job, JobId, JobMessage, JobRequest } from '@fishly/shared';
import { coinCount, type Kept, type TabLook } from '../ui/GameWindow';
import { KEPT_SPACE, type ListPage, ListPanel, type Row } from '../ui/ListPanel';
import {
  isHandedOver,
  JOB_PROBLEMS,
  jobWords,
  lackWords,
  noteWords,
  payWords,
  standWords,
} from './words';

type Tab = 'board' | 'hand' | 'favours';

const lead = (words: string) => ({ words, as: 'todo' as const });

/** The XP of a job, after its coins at the right end. */
const xpWords = ({ xp }: Pick<Job, 'xp'>): string => `${xp.toLocaleString('en-GB')}${KEPT_SPACE}XP`;

/** Where a tag stands on the page: to take, in hand, out of reach, paid. */
const rankOf = ({ state, lacks }: HungJob): number =>
  state === 'paid' ? 3 : state === 'taken' ? 1 : lacks ? 2 : 0;

/** Asks before something is given back, by whoever draws the row. */
export interface DropJob {
  button: (words: string, press: () => void) => HTMLButtonElement;
  ask: (question: string, yes: () => void) => void;
  drop: (job: JobId) => void;
}

/** A job in hand or a favour as a row: for the board, and for the quest book, which can be read anywhere. */
export function rowOfJob(job: Job, { button, ask, drop }: DropJob, at?: string): Row {
  const words = jobWords(job, at);
  const isFavour = job.town === 'favour';
  const back = button(isFavour ? 'Say no' : 'Give back', () => {
    const lost = job.count > 0 ? ' What you have done of it is lost.' : '';
    ask(`${isFavour ? 'Say no to' : 'Give back'} "${words}"?${lost}`, () => drop(job));
  });
  return {
    key: `${job.town} ${job.day} ${job.slot}`,
    name: words,
    count: coinCount(job.coins),
    details: [lead(`${standWords(job)}, ${xpWords(job)}`), noteWords(job)],
    more: [back],
  };
}

export interface JobsPanelOptions {
  ask: (request: JobRequest) => void;
  level: () => number;
  coins: () => number;
}

/**
 * A town's board of jobs: the eight tags that hang there today, what is in hand,
 * and the favours that wait. The room says all of it; nothing here counts down.
 */
export class JobsPanel extends ListPanel {
  private readonly options: JobsPanelOptions;
  private tab: Tab = 'board';
  private at: TownId = 'lanternquay';
  private hung: { at: TownId; jobs: HungJob[] } | undefined;
  /** What is in hand, and the favours that wait, as the room last told them. */
  jobs: readonly Job[] = [];
  favours: readonly Job[] = [];

  constructor(options: JobsPanelOptions) {
    super('jobs');
    this.options = options;
  }

  protected override get page(): string {
    return `${this.at} ${this.tab}`;
  }

  protected override get purse(): number {
    return this.options.coins();
  }

  protected override get kept(): Kept {
    return { tabs: true, line: true };
  }

  open(at: TownId): void {
    this.at = at;
    // With something to hand in, that is what one has come for.
    this.tab = this.jobs.some((job) => this.mayHand(job)) ? 'hand' : 'board';
    this.show();
    this.options.ask({ type: 'look', at });
  }

  /** What the room says. Gives nothing back: whoever asks also says it aloud. */
  hear(message: JobMessage): void {
    if (message.type === 'mine') {
      this.jobs = message.jobs;
      this.favours = message.favours;
      this.refresh();
    } else if (message.type === 'board') {
      this.hung = message;
      this.refresh();
    } else if (message.type === 'refused') this.say(JOB_PROBLEMS[message.problem]);
    else if (message.type === 'done') this.say(`Paid: ${payWords(message.job)}.`);
  }

  /** Whether this board might take it now. Of fish for it in the bag the room has the last word. */
  private mayHand(job: Job): boolean {
    if (!isHandedOver(job)) return job.count >= job.goal;
    return !TOWNS.some(({ id }) => id === job.about) || job.about === this.at;
  }

  private get tabsNow(): readonly TabLook<Tab>[] {
    const ready = this.jobs.filter((job) => !isHandedOver(job) && job.count >= job.goal).length;
    return [
      { id: 'board', name: 'Odd jobs', picture: 'jobs' },
      { id: 'hand', name: 'In hand', picture: 'hand', waiting: ready },
      { id: 'favours', name: 'Favours', picture: 'favours' },
    ];
  }

  protected override draw(): ListPage {
    const { tab, at } = this;
    const tabs = this.tabsNow;
    const place = SEA.places.find(({ id }) => id === at)?.name;
    return {
      title: tabs.find(({ id }) => id === tab)?.name ?? '',
      of: place,
      tabs: this.turns(tabs, tab, (id) => {
        this.tab = id;
      }),
      line: this.lineOf(),
      purse: this.purse,
      body: this.rows(),
      hint: this.hint(),
      sides: 1,
    };
  }

  private lineOf(): string {
    if (this.tab === 'favours') return `${this.favours.length} of ${JOBS.favours.wait} waiting`;
    return `${this.jobs.length} of ${JOBS.hands} in hand`;
  }

  private hint(): string {
    if (this.tab === 'board') return TOWNS.find(({ id }) => id === this.at)?.says ?? '';
    if (this.tab === 'hand') return 'Take as long as you like. Any board pays, in any town.';
    return 'Three a day, and they wait for you. Whoever asked pays at once.';
  }

  private rows(): (Row | HTMLElement)[] {
    if (this.options.level() < JOBS.level) {
      return [this.text(JOB_PROBLEMS.level)];
    }
    switch (this.tab) {
      case 'board':
        if (this.hung?.at !== this.at) return [this.text('Reading the tags...')];
        // What one can take now stands first, and what is done with last.
        return [...this.hung.jobs]
          .sort((a, b) => rankOf(a) - rankOf(b))
          .map((job) => this.hungRow(job));
      case 'hand':
        if (this.jobs.length === 0) {
          return [this.text('Nothing in hand. Take a tag off the board, or up to five.')];
        }
        return this.jobs.map((job) => this.handRow(job));
      case 'favours':
        if (this.favours.length === 0) {
          return [
            this.text('Nobody wants anything just now.'),
            this.text('Talk to people. Those who know you ask for small things.'),
          ];
        }
        return this.favours.map((job) => rowOfJob(job, this.dropping, this.at));
    }
  }

  private get dropping(): DropJob {
    return {
      button: (words, press) => this.button(words, press),
      ask: (question, yes) => this.ask(question, yes),
      drop: ({ town, day, slot }) => this.options.ask({ type: 'drop', town, day, slot }),
    };
  }

  private hungRow(job: HungJob): Row {
    const { day, slot, lacks, state } = job;
    const words = jobWords(job, this.at);
    const base = {
      key: `${job.town} ${day} ${slot}`,
      name: words,
      count: coinCount(job.coins),
    };
    const note = noteWords(job);
    if (state) {
      const line = state === 'paid' ? 'Done and paid' : 'In your hand';
      return { ...base, details: [line, note], locked: true };
    }
    if (lacks) return { ...base, details: [lackWords(lacks), note], locked: true };
    const take = this.goButton('Take', () =>
      this.options.ask({ type: 'take', at: this.at, day, slot }),
    );
    take.setAttribute('aria-label', `Take: ${words}`);
    return { ...base, details: [note, lead(xpWords(job))], buttons: [take] };
  }

  private handRow(job: Job): Row {
    const row = rowOfJob(job, this.dropping, this.at);
    if (!this.mayHand(job)) return row;
    const { town, day, slot } = job;
    const hand = this.goButton('Hand in', () =>
      this.options.ask({ type: 'hand', at: this.at, town, day, slot }),
    );
    hand.setAttribute('aria-label', `Hand in: ${row.name}`);
    return { ...row, buttons: [hand] };
  }
}
