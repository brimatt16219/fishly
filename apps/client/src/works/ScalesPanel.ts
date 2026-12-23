import { FISH, type WeighhouseRules } from '@fishly/content';
import {
  type BagFish,
  type BagView,
  type BoardsMessage,
  type BoardsRequest,
  hangsLevel,
  leanOf,
  levelBetween,
  mayLay,
  type ScalesProblem,
  stoneGrams,
} from '@fishly/shared';
import { formatWeight } from '../fishing/format';
import { ListPanel } from '../ui/ListPanel';
import { PALETTE } from '../ui/palette';
import { minutesWords } from '../ui/ShrinePanel';
import { scalesPicture } from './pictures';
import type { WorksState } from './state';

export const SCALES_PROBLEMS: Readonly<Record<ScalesProblem, string>> = {
  away: 'Stand closer to the bowl.',
  fish: 'One of those fish is not there to give.',
  uneven: 'They do not hang level.',
  open: 'The basin is full already.',
  trading: 'Finish your trade first.',
};

/** The room takes one board a second: one asked for sooner is asked for again after this, in milliseconds. */
const AGAIN_MS = 1_100;

export interface ScalesPanelOptions {
  rules: WeighhouseRules;
  state: WorksState;
  /** The heaviest of a species the player has caught, or of any, in grams. */
  best: (fishId?: string) => number;
  /** The heaviest fish that the player's stone goes by, in grams. */
  heaviest: () => number;
  lay: (fish: string[]) => void;
  askBoard: (request: BoardsRequest) => void;
  openBoard: (fishId: string) => void;
  picture: (fishId: string) => HTMLElement | undefined;
  seconds: () => number;
}

type Board = Extract<BoardsMessage, { type: 'board' }>;

const speciesOf = (fishId: string) => FISH.find(({ id }) => id === fishId);

/** What the small scales say of one fish: against its kind, against the player's own best, and against the boards. */
export function weighedLines(
  { fishId, grams }: Pick<BagFish, 'fishId' | 'grams'>,
  best: number,
  board: Board | 'shut' | undefined,
): string[] {
  const species = speciesOf(fishId);
  if (!species) return [];
  const { min, max } = species.weight;
  const [least, most] = [min * 1000, max * 1000];
  const share = Math.round(Math.max(0, Math.min(1, (grams - least) / (most - least))) * 100);
  const lines = [
    `They run from ${formatWeight(least)} to ${formatWeight(most)}.`,
    grams > most
      ? 'It is past the end of the scale: a Giant.'
      : grams < least
        ? 'It hardly moves the pan: a Tiny one.'
        : `It is ${share} parts in 100 of the way up.`,
    grams >= best ? 'It is the heaviest you have had.' : `Your heaviest was ${formatWeight(best)}.`,
  ];
  if (!board) return [...lines, 'Looking in the book...'];
  if (board === 'shut') {
    return [...lines, 'Land one yourself, and the book is open to you.'];
  }
  const [first] = board.rows;
  if (!first?.value) return [...lines, 'Nobody is in the book for it yet.'];
  const mine = board.rows.find((row) => row.mine);
  lines.push(
    first.mine
      ? `You stand first in the book, with ${formatWeight(first.value)}.`
      : `First in the book is ${first.name}, with ${formatWeight(first.value)}.`,
  );
  // Only what was landed on the line is in the book.
  if (mine && !first.mine) lines.push(`You are number ${mine.place} there.`);
  else if (!mine && board.beyond) lines.push('You are past the 10,000th there.');
  return lines;
}

/**
 * The scales of the Weighhouse. At the great ones fish are laid in the bowl
 * until it hangs level, and the beam outside leans as they are chosen; the
 * small ones weigh one fish against all others of its kind. The room takes the
 * fish and fills the basin.
 */
export class ScalesPanel extends ListPanel {
  private bag: BagView | undefined;
  private at: 'bowl' | 'counter' = 'bowl';
  private readonly laid = new Set<string>();
  private weighed: BagFish | undefined;
  private board: Board | 'shut' | undefined;
  private again: number | undefined;

  constructor(private readonly options: ScalesPanelOptions) {
    super('scales');
  }

  protected override get page(): string {
    return `${this.at} ${this.weighed?.id ?? ''}`;
  }

  protected override get purse(): number {
    return 0;
  }

  openBowl(): void {
    this.at = 'bowl';
    this.laid.clear();
    this.options.state.stone = stoneGrams(this.options.rules, this.options.heaviest());
    this.lean();
    this.show();
  }

  openCounter(): void {
    this.at = 'counter';
    this.weighed = undefined;
    this.show();
  }

  override close(): void {
    window.clearTimeout(this.again);
    this.laid.clear();
    this.lean();
    super.close();
  }

  setBag(bag: BagView): void {
    this.bag = bag;
    for (const id of this.laid) if (!bag.fish.some((fish) => fish.id === id)) this.laid.delete(id);
    this.refresh();
  }

  refused(problem: ScalesProblem): void {
    this.say(SCALES_PROBLEMS[problem]);
  }

  heardBoard(message: BoardsMessage): void {
    if (!this.isOpen || !this.weighed) return;
    const { fishId } = this.weighed;
    if (message.type === 'refused') {
      if (message.problem !== 'wait') {
        // The board of a fish that somebody else caught, and the player never has.
        this.board = 'shut';
        this.refresh();
        return;
      }
      window.clearTimeout(this.again);
      this.again = window.setTimeout(
        () => this.options.askBoard({ type: 'fish', fishId }),
        AGAIN_MS,
      );
      return;
    }
    if (message.asked.type !== 'fish' || message.asked.fishId !== fishId) return;
    this.board = message;
    this.refresh();
  }

  protected override draw(): void {
    if (this.at === 'bowl') this.drawBowl();
    else if (this.weighed) this.drawWeighed(this.weighed);
    else this.drawCounter();
  }

  private get chosen(): BagFish[] {
    return (this.bag?.fish ?? []).filter(({ id }) => this.laid.has(id));
  }

  private get weight(): number {
    return this.chosen.reduce((sum, { grams }) => sum + grams, 0);
  }

  /** Leans the beam outside by what lies in the bowl now. */
  private lean(): void {
    const { rules, state } = this.options;
    state.lean = leanOf(rules, this.weight, state.stone);
    state.hasFish = this.laid.size > 0;
  }

  private drawBowl(): void {
    const { rules, state, seconds } = this.options;
    const left = state.basinUntil - seconds();
    this.panel.append(this.heading('The great scales'));
    if (left > 0) {
      this.panel.append(
        this.text(`The basin is full for ${minutesWords(left)} more. Go and fish it.`),
        this.actions(this.button('Close', () => this.close())),
      );
      return;
    }
    const { stone } = state;
    const { weight } = this;
    const level = hangsLevel(rules, weight, stone);
    const all = (this.bag?.fish ?? []).filter(mayLay).sort((a, b) => b.grams - a.grams);
    const picture = this.iconPicture(scalesPicture(state.lean, this.laid.size > 0), PALETTE);
    picture?.classList.add('scales');
    const [least, most] = levelBetween(rules, stone);
    const words = level
      ? 'It hangs level.'
      : weight === 0
        ? `The stone weighs ${formatWeight(stone)}.`
        : weight < least
          ? `${formatWeight(least - weight)} too light.`
          : `${formatWeight(weight - most)} too heavy.`;
    this.panel.append(
      this.text(
        'Match the stone, and the basin fills for ten minutes. The fish are gone then.',
        'hint',
      ),
      ...(picture ? [picture] : []),
    );
    if (this.asking) {
      this.drawAsking(this.asking);
      return;
    }
    const list = this.listBox();
    if (all.length === 0) {
      list.append(this.text('No fish in your bag to lay in. Favourites and special ones stay.'));
    }
    for (const fish of all) list.append(this.fishRow(fish));
    this.panel.append(list);
    const count = this.laid.size;
    const held = count > 0 ? ` In the bowl: ${formatWeight(weight)}, ${count} fish.` : '';
    this.panel.append(this.text(`${words}${held}`, 'summary'));
    if (this.note) this.panel.append(this.text(this.note, 'warning'));
    const go = this.button('Fill the basin', () => {
      const ids = [...this.laid];
      const what = ids.length === 1 ? 'This fish is' : `These ${ids.length} fish are`;
      this.ask(`${what} gone for good. Fill the basin?`, () => this.options.lay(ids));
    });
    go.className = 'go';
    go.disabled = !level;
    this.panel.append(
      this.actions(
        this.button('Close', () => this.close()),
        go,
      ),
    );
  }

  private fishRow(fish: BagFish): HTMLElement {
    const { rules } = this.options;
    const on = this.laid.has(fish.id);
    const name = speciesOf(fish.fishId)?.name ?? 'A fish';
    const put = this.button(on ? 'Take out' : 'Lay in', () => {
      if (on) this.laid.delete(fish.id);
      else this.laid.add(fish.id);
      this.note = '';
      this.lean();
      this.render();
    });
    put.setAttribute('aria-label', `${on ? 'Take out' : 'Lay in'} ${name}`);
    put.setAttribute('aria-pressed', String(on));
    put.disabled = !on && this.laid.size >= rules.most;
    const worth = `${fish.value} ${fish.value === 1 ? 'coin' : 'coins'}`;
    return this.row(undefined, name, [`${formatWeight(fish.grams)}, worth ${worth}`], put);
  }

  private drawCounter(): void {
    this.panel.append(
      this.heading('The small scales'),
      this.text('Any one fish, against every other of its kind. It costs nothing.', 'hint'),
    );
    const list = this.listBox();
    const all = [...(this.bag?.fish ?? [])].sort((a, b) => b.grams - a.grams);
    if (all.length === 0) list.append(this.text('There is no fish in your bag to weigh.'));
    for (const fish of all) {
      const name = speciesOf(fish.fishId)?.name ?? 'A fish';
      const weigh = this.button('Weigh', () => {
        this.weighed = fish;
        this.board = undefined;
        this.fromTop();
        this.options.askBoard({ type: 'fish', fishId: fish.fishId });
        this.render();
      });
      weigh.setAttribute('aria-label', `Weigh ${name}`);
      list.append(this.row(undefined, name, [formatWeight(fish.grams)], weigh));
    }
    this.panel.append(list, this.actions(this.button('Close', () => this.close())));
  }

  private drawWeighed(fish: BagFish): void {
    const { best, picture, openBoard } = this.options;
    const name = speciesOf(fish.fishId)?.name ?? 'A fish';
    this.panel.append(this.heading(name));
    const list = this.listBox();
    const [first = '', ...rest] = weighedLines(fish, best(fish.fishId), this.board);
    list.append(this.row(picture(fish.fishId), formatWeight(fish.grams), [first, ...rest]));
    this.panel.append(list);
    const back = this.button('Back', () => {
      window.clearTimeout(this.again);
      this.weighed = undefined;
      this.fromTop();
      this.render();
    });
    this.panel.append(
      this.actions(
        back,
        ...(this.board === 'shut' ? [] : [this.button('The book', () => openBoard(fish.fishId))]),
      ),
    );
  }
}
