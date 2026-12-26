import type { CompanyRules } from '@fishly/content';
import type { TogetherDeed, TogetherRequest } from '@fishly/shared';
import type { Kept } from '../ui/GameWindow';
import { spriteCanvas } from '../ui/GameWindow';
import { type ListPage, ListPanel, type Row } from '../ui/ListPanel';
import { PALETTE } from '../ui/palette';
import { towerSprite } from './towers';

export interface TogetherFacts {
  done: readonly TogetherDeed[];
  /** Seconds sat in company, so far. */
  seconds: number;
  best: number;
}

export interface TogetherPanelOptions {
  rules: CompanyRules;
  facts: () => TogetherFacts;
  /** What the title, the raft and the glider that come of it are called. */
  names: { title: string; boat: string; glider: string };
  ask: (request: TogetherRequest) => void;
}

type Page = 'board' | 'castle';

/**
 * The board on the south beach, which says what two or more can do and what comes of it;
 * and the place where a castle is built from memory. The room decides all of it.
 */
export class TogetherPanel extends ListPanel {
  private at: Page = 'board';
  /** The castle to remember, while it may be seen, and what has been built of it. */
  private plan: readonly number[] | undefined;
  private towers: number[] = [];
  private isOver = false;
  private hiding = 0;

  constructor(private readonly options: TogetherPanelOptions) {
    super('together');
  }

  protected override get page(): string {
    return this.at;
  }

  protected override get purse(): number {
    return 0;
  }

  protected override get kept(): Kept {
    return { line: true };
  }

  open(page: Page): void {
    this.at = page;
    this.forgetPlan();
    this.show();
  }

  override close(): void {
    this.forgetPlan();
    super.close();
  }

  private forgetPlan(): void {
    window.clearTimeout(this.hiding);
    this.plan = undefined;
    this.towers = [];
    this.isOver = false;
  }

  /** What to build, to be seen for so many seconds. */
  showPlan(plan: readonly number[], seconds: number): void {
    this.forgetPlan();
    this.plan = plan;
    this.refresh();
    this.hiding = window.setTimeout(() => {
      this.plan = undefined;
      this.towers = plan.map(() => 0);
      this.refresh();
    }, seconds * 1000);
  }

  /** How it went, beside what it should have been. */
  built(right: number, plan: readonly number[]): void {
    this.isOver = true;
    this.plan = plan;
    this.say(
      right === plan.length
        ? 'Every tower right. It stands on the beach, with your name.'
        : `${right} of ${plan.length} towers right. The sea has it.`,
    );
  }

  protected override draw(): ListPage {
    return this.at === 'board' ? this.board() : this.castle();
  }

  private board(): ListPage {
    const { rules, names, facts } = this.options;
    const { done, seconds, best } = facts();
    const { rope, wave } = rules.errands;
    const row = (deed: TogetherDeed, name: string, words: string, gives: string): Row => ({
      key: deed,
      name,
      count: done.includes(deed) ? 'Done' : '',
      details: [words, { words: gives, as: done.includes(deed) ? 'taken' : 'todo' }],
    });
    return {
      title: 'For two or more',
      line: 'Nothing on this board can be done alone.',
      lines: 4,
      sides: 0,
      body: [
        row(
          'rope',
          rope.name,
          `Two friends. ${rope.words}`,
          `With the next one: ${names.glider}, a glider`,
        ),
        row(
          'wave',
          wave.name,
          `Two friends. ${wave.words}`,
          `With the one above: ${names.glider}, a glider`,
        ),
        row(
          'bench',
          'The late bench',
          'Two people. On the headland, both seats taken, between dusk and dawn, for a while.',
          `The title ${names.title}`,
        ),
        row(
          'raft',
          'Good company',
          `Four people. Sit or lie down near each other, anywhere, for a minute in all${
            done.includes('raft') ? '' : `: ${seconds} of ${rules.raft.seconds} seconds`
          }.`,
          `${names.boat}, a very slow boat`,
        ),
        {
          key: 'ball',
          name: 'Keep it up',
          count: best > 0 ? `Best ${best}` : '',
          details: ['Two or more. The ball is behind you. Nobody hits it twice running.'],
        },
        {
          key: 'castle',
          name: 'A castle from memory',
          details: ['One looks and one builds, or do both yourself. By the wet sand.'],
        },
      ],
      foot: [this.closing()],
    };
  }

  private tower(tall: number, isWrong = false): HTMLCanvasElement {
    return spriteCanvas(towerSprite(tall, this.options.rules.castle.highest, isWrong), PALETTE, 3);
  }

  private castle(): ListPage {
    const { castle } = this.options.rules;
    const { plan, towers, isOver } = this;
    const strip = (heights: readonly number[], wrong: readonly number[] = heights) => {
      const line = document.createElement('div');
      line.className = 'towers';
      line.append(...heights.map((tall, i) => this.tower(tall, wrong[i] !== tall)));
      return line;
    };
    const look = this.goButton(isOver ? 'Again' : 'Look', () => this.options.ask({ type: 'look' }));
    const title = 'A castle from memory';
    if (isOver && plan) {
      return {
        title,
        line: 'Above, what you built. Below, what it was.',
        body: [strip(towers, plan), strip(plan)],
        foot: [this.closing(), look],
      };
    }
    if (plan) {
      return {
        title,
        line: `Look well. The next wave takes it in ${castle.seconds} seconds.`,
        body: [strip(plan)],
        foot: [this.closing()],
      };
    }
    if (towers.length === 0) {
      return {
        title,
        line: `Somebody built ${castle.towers} towers here. You see them for ${castle.seconds} seconds.`,
        body: [],
        hint: 'Tell a friend what you see, or remember it yourself.',
        foot: [this.closing(), look],
      };
    }
    const line = document.createElement('div');
    line.className = 'towers';
    towers.forEach((tall, i) => {
      const button = this.button('', () => {
        this.towers[i] = (tall + 1) % (castle.highest + 1);
        this.refresh();
      });
      button.setAttribute('aria-label', `Tower ${i + 1}, ${tall} high`);
      button.append(this.tower(tall));
      line.append(button);
    });
    return {
      title,
      line: 'Press a tower to put a bucket on it.',
      body: [line],
      foot: [
        this.closing(),
        this.goButton('Done', () => this.options.ask({ type: 'build', towers: [...this.towers] })),
      ],
    };
  }
}
