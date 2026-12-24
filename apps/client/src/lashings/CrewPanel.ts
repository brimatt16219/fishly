import { CREW_RULES, type Crew, type CrewId, type CrewJob, TOWNSFOLK } from '@fishly/content';
import {
  type CrewProblem,
  type CrewRequest,
  type CrewView,
  crewRank,
  type JobView,
} from '@fishly/shared';
import { crewFlag } from '../guild/crewFlag';
import { coinCount, type Kept, type TabLook } from '../ui/GameWindow';
import { type ListPage, ListPanel, type Row } from '../ui/ListPanel';
import { giftWords, trustLine } from './crewWords';

export const CREW_PROBLEMS: Readonly<Record<CrewProblem, string>> = {
  away: 'Stand closer.',
  shut: 'They have no work for you yet.',
  rank: 'You have not got that far with them.',
  swaps: 'One a day. Ask again tomorrow.',
  none: 'There is nothing else to do just now.',
  coins: 'Not enough coins.',
  covered: 'He has covered the barrow. Come back for the next one.',
  gone: 'You have that already.',
  changed: 'That was not his price any more.',
  full: 'You have no room for that many.',
  trading: 'Finish your trade first.',
  unknown: 'There is no such thing here.',
};

const TABS: readonly TabLook<'work' | 'ranks'>[] = [
  { id: 'work', name: 'Work', picture: 'tallies' },
  { id: 'ranks', name: 'Ranks', picture: 'ranks' },
];

const nameOf = (person: string): string =>
  TOWNSFOLK.people.find(({ id }) => id === person)?.name ?? '';
/** "Captain Orlo Brack" is too long beside what he says. */
const callName = (person: string): string => nameOf(person).split(' ')[0] ?? '';
const jobOf = (id: string): CrewJob | undefined =>
  CREW_RULES.jobs.find(({ quest }) => quest.id === id);

export interface CrewPanelOptions {
  request: (request: CrewRequest) => void;
  /** The quest book's goal line for a job in hand, with how far it has come. */
  goal: (job: string) => string | undefined;
  /** Whether it is the one the arrow leads to, and to have it lead there. */
  followed: (job: string) => boolean;
  follow: (job: string) => void;
}

/**
 * What one of the crews of Lashings has to do and to give: the three jobs that lie open,
 * and its five ranks. The room deals the jobs, and pays them wherever they end.
 */
export class CrewPanel extends ListPanel {
  private tab: 'work' | 'ranks' = 'work';
  private crew: Crew | undefined;
  private views: readonly CrewView[] = [];

  constructor(private readonly options: CrewPanelOptions) {
    super('crew');
  }

  protected override get page(): string {
    return `${this.crew?.id} ${this.tab}`;
  }

  protected override get purse(): number {
    return 0;
  }

  protected override get kept(): Kept {
    return { tabs: true, line: true };
  }

  open(crew: CrewId, tab: 'work' | 'ranks' = 'work'): void {
    this.crew = CREW_RULES.crews.find(({ id }) => id === crew);
    this.tab = tab;
    this.show();
    this.options.request({ type: 'look', crew });
  }

  update(views: readonly CrewView[]): void {
    this.views = views;
    this.refresh();
  }

  private get view(): CrewView | undefined {
    return this.views.find(({ crew }) => crew === this.crew?.id);
  }

  protected override draw(): ListPage {
    const { crew, view } = this;
    if (!crew || !view) return { title: 'Work', body: [this.text('Listening...')] };
    const body: (Row | HTMLElement)[] =
      this.tab === 'ranks'
        ? crew.ranks.map((_, i) => this.rankRow(crew, view, i))
        : view.isOpen
          ? view.jobs.flatMap((job) => [this.jobRow(crew, job, view.swapsLeft), this.asked(job.id)])
          : [this.text(crew.shut ?? CREW_PROBLEMS.shut)];
    const left =
      view.swapsLeft > 0
        ? 'Press a job to ask for another in its place, once a day.'
        : 'Tomorrow you may have one changed for another again.';
    return {
      title: this.tab === 'work' ? 'Work' : 'Ranks',
      of: crew.name,
      tabs: this.turns(TABS, this.tab, (tab) => {
        this.tab = tab;
        this.fromTop();
      }),
      line: trustLine(crew, view.trust),
      sides: 1,
      body,
      hint: this.tab === 'work' && view.isOpen ? left : crew.note,
    };
  }

  /** Who asks and in what words, under the job. */
  private asked(id: string): HTMLElement {
    const quest = jobOf(id)?.quest;
    return this.text(quest ? `${callName(quest.giver)}: "${quest.ask[0] ?? ''}"` : '', 'asked');
  }

  private jobRow(crew: Crew, { id, taken, coins, xp }: JobView, swaps: number): Row {
    const job = jobOf(id);
    if (!job) return { key: id, name: 'Something else' };
    const { quest, trust } = job;
    const { options } = this;
    const follows = taken && options.followed(id);
    const button = taken
      ? this.button(follows ? 'Followed' : 'Follow', () => {
          options.follow(id);
          this.render();
        })
      : this.button('Take', () => options.request({ type: 'take', crew: crew.id, job: id }));
    button.disabled = follows;
    button.setAttribute('aria-label', `${taken ? 'Follow' : 'Take'} ${quest.name}`);
    const other = this.button('Another', () => {
      const ask = (): void => options.request({ type: 'swap', crew: crew.id, job: id });
      if (taken) this.ask('Give this one up for another? What you have done of it is lost.', ask);
      else ask();
    });
    other.disabled = swaps === 0;
    if (other.disabled) other.title = CREW_PROBLEMS.swaps;
    const goal = (taken && options.goal(id)) || quest.steps[0]?.goal || '';
    return {
      key: id,
      name: quest.name,
      count: coinCount(coins),
      details: [
        taken ? { words: goal, as: 'taken' } : goal,
        `${xp.toLocaleString('en-GB')} XP, trust ${trust}`,
      ],
      buttons: [button],
      more: [other],
    };
  }

  private rankRow(crew: Crew, view: CrewView, index: number): Row {
    const step = crew.ranks[index];
    const rank = crewRank(crew, view.trust);
    if (!step) return { name: '' };
    const has = index < rank;
    const { title, trust, gift, words } = step;
    const flag = gift?.is === 'flag';
    const fly = this.button(view.flies ? 'Lower' : 'Fly', () =>
      this.options.request({ type: 'fly', crew: view.flies ? null : crew.id }),
    );
    return {
      key: title,
      picture: flag ? this.iconPicture(...crewFlag(crew)) : undefined,
      name: `${index + 1}. ${title}`,
      count: has ? 'Yours' : `Trust ${trust}`,
      details: [
        gift ? giftWords(gift) : 'The title, and their trust',
        ...(has ? [`"${words}"`] : []),
      ],
      locked: !has,
      ...(flag && has && { buttons: [fly] }),
    };
  }
}
