import { ROD_JOBS, RODS, type Rod, type RodJobs, TACKLE } from '@fishly/content';
import {
  allDone,
  borrowing,
  headed,
  openAt,
  type TackleMessage,
  type TackleProblem,
  type TackleRequest,
  type TackleView,
} from '@fishly/shared';
import { type Bell, readBell, rung, type SkyMoment } from './bell';
import { jobWords } from './jobWords';

const PROBLEMS: Record<TackleProblem, string> = {
  level: 'That opens at a higher level.',
  busy: 'Bring the line in first.',
  trading: 'Finish your trade first.',
  gone: 'The rod in this drawer is yours no more.',
  jobs: 'All three of its jobs come first.',
  rod: 'That one will not do.',
  flower: 'Land the fish that comes to this flower first.',
};

export interface TackleDeskOptions {
  ask: (request: TackleRequest) => void;
  level: () => number;
  /** Says something in the bag, which is open while something is asked for. */
  say: (words: string) => void;
  /** And something over the game. */
  note: (words: string) => void;
  sound: (name: 'page' | 'special') => void;
  /** Something of it is different: the bag, the chart and the rod in hand are drawn again. */
  changed: () => void;
  /** What this page remembers of the bell. */
  read: () => string | null;
  write: (bell: Bell) => void;
}

/**
 * The page's side of a player's own order (`apps/server/src/room/Tackle.ts`): the drawers, the
 * marks on the chart, the small jobs of the rods, and the bell of the almanac, which this page
 * alone keeps.
 */
export class TackleDesk {
  view: TackleView = { drawers: [], marks: [], jobs: {} };
  bell: Bell;
  private moment: SkyMoment | undefined;

  constructor(private readonly options: TackleDeskOptions) {
    this.bell = readBell(options.read());
  }

  ask(request: TackleRequest): void {
    this.options.ask(request);
  }

  hear(message: TackleMessage): void {
    const { say, note, sound, changed } = this.options;
    switch (message.type) {
      case 'all':
        this.view = message.tackle;
        break;
      case 'jobs': {
        const { rod, done, finished, gilds } = message;
        this.view = { ...this.view, jobs: { ...this.view.jobs, [rod]: done } };
        const name = RODS.find(({ id }) => id === rod)?.name ?? 'rod';
        const words = (ROD_JOBS[rod] ?? []).filter((_, at) => finished.includes(at)).map(jobWords);
        if (gilds) note(`All three jobs of the ${name} are done. Your bag can gild it now.`);
        else if (words.length > 0) note(`A job of the ${name} is done: ${words.join('. ')}.`);
        if (words.length > 0) sound(gilds ? 'special' : 'page');
        break;
      }
      case 'taken': {
        const { missing } = message;
        const short = `${missing} ${missing === 1 ? 'thing' : 'things'} you have no more of`;
        sound('page');
        say(missing === 0 ? 'All of it is in use.' : `In use, but for ${short}.`);
        break;
      }
      case 'refused':
        say(PROBLEMS[message.problem]);
        return;
    }
    changed();
  }

  // ------------------------------------------------------------------ the rods

  /** A rod's three jobs with how far each has come. */
  jobsOf(rodId: string): { jobs: RodJobs; counts: readonly number[]; done: boolean } | undefined {
    const jobs = ROD_JOBS[rodId];
    if (!jobs) return undefined;
    const held = this.view.jobs[rodId];
    return { jobs, counts: held?.counts ?? [0, 0, 0], done: allDone(jobs, held) };
  }

  isGilded(rodId: string): boolean {
    return this.view.jobs[rodId]?.gilded === true;
  }

  /** A rod as it works now: the one that borrows has the gift of another. */
  working(rodId: string | undefined): Rod | undefined {
    const find = (id: string | undefined): Rod | undefined => RODS.find((rod) => rod.id === id);
    const rod = find(rodId);
    return rod && borrowing(headed(rod, this.view.head), find(this.view.lent));
  }

  /** Whose reel bar is on the reel while this rod is in hand. */
  barFor(rodId: string): string {
    return this.view.bar ?? rodId;
  }

  // ------------------------------------------------------------------ marks on the chart

  /** How many marks there may be now, and at which level the next one opens. */
  get marksOpen(): { open: number; next: number | undefined } {
    const open = openAt(TACKLE.marks, this.options.level());
    return { open, next: TACKLE.marks[open] };
  }

  /** The first place that has no mark, or nothing if all that are open are used. */
  get freeMark(): number | undefined {
    const { open } = this.marksOpen;
    for (let at = 0; at < open; at++) if (!this.view.marks[at]) return at;
    return undefined;
  }

  // ------------------------------------------------------------------ the bell

  setBell(bell: Bell): void {
    this.bell = bell;
    this.options.write(bell);
  }

  /** Call as often as one likes with the sky as the room has it, or with nothing while there is none. */
  listen(now: SkyMoment | undefined): void {
    const before = this.moment;
    this.moment = now;
    if (!before || !now || this.options.level() < TACKLE.almanac) return;
    const words = rung(this.bell, before, now);
    if (!words) return;
    this.options.sound('special');
    this.options.note(`Your almanac rings. ${words}`);
  }
}
