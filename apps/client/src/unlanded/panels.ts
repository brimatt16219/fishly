import { UNLANDED } from '@fishly/content';
import type { LostView, UnlandedProblem } from '@fishly/shared';
import { formatWeight } from '../fishing/format';
import type { Kept } from '../ui/GameWindow';
import { type ListPage, ListPanel, type Row } from '../ui/ListPanel';
import { CREAM, DARK, GOLD, ORANGE, PALETTE, SHADE } from '../ui/palette';
import { blank, fill, type Sprite, stamp } from '../ui/pixelArt';
import {
  howLost,
  nameOf,
  OUTLINE_SMALL,
  OUTLINE_WIDE,
  outlinePicture,
  outlineSize,
  UNLANDED_PROBLEMS,
  whenLost,
  whereLost,
} from './words';

/** Pixels of the screen for one of the picture, where it has the page to itself. A phone holds it. */
const LARGE = 5;

const HAND = [
  '..#.#.#....',
  '..#.#.#.#..',
  '..#.#.#.#..',
  '..#.#.#.#..',
  '..#######..',
  '..#######.#',
  '..########.',
  '..#######..',
  '..######...',
  '...#####...',
  '...#####...',
];

/** The face of the card: two hands held apart, and all that is between them. */
export function cardPicture(): Sprite {
  const out = blank(61, 27);
  fill(out, 0, 0, 61, 27, DARK);
  fill(out, 1, 1, 59, 25, GOLD);
  fill(out, 2, 2, 57, 23, CREAM);
  for (const isLeft of [true, false]) {
    const half = blank(15, 23);
    stamp(half, HAND, DARK, !isLeft);
    fill(half, isLeft ? 5 : 5, 18, 5, 4, ORANGE);
    const left = isLeft ? 4 : 42;
    for (let y = 0; y < half.height; y++) {
      for (let x = 0; x < half.width; x++) {
        const colour = half.cells[y * half.width + x] ?? 0;
        if (colour !== 0) fill(out, left + x, 2 + y, 1, 1, colour);
      }
    }
  }
  for (let x = 21; x < 40; x += 4) fill(out, x, 13, 2, 1, SHADE);
  return out;
}

/** The card that lay at one's feet. It says where, and it says it with its hands. */
export class CardPanel extends ListPanel {
  constructor() {
    super('unlanded-card', 'half');
  }

  protected override get page(): string {
    return 'card';
  }

  protected override get purse(): number {
    return 0;
  }

  open(): void {
    this.show();
  }

  protected override draw(): ListPage {
    const words = (text: string): HTMLElement => {
      const line = document.createElement('p');
      line.textContent = text;
      return line;
    };
    const picture = this.iconPicture(cardPicture(), PALETTE, LARGE);
    return {
      title: 'Was it THIS big?',
      sides: 0,
      body: [
        ...(picture ? [picture] : []),
        words('So was ours. Come and tell it.'),
        words(
          'Beside the figure of the Weighhouse a stone leans. Hold your hands apart before it.',
        ),
        words('You have learned a greeting: This big. It is among the others.'),
      ],
      foot: [this.closing()],
    };
  }
}

export interface TellingOptions {
  tell: (fish: string, said: string[]) => void;
  /** Milliseconds since 1970. */
  now: () => number;
}

/** From the chair: which of them, and what it did. */
export class TellingPanel extends ListPanel {
  private fish: readonly LostView[] = [];
  private chosen: string | undefined;
  private said: string[] = [];

  constructor(private readonly options: TellingOptions) {
    super('telling');
  }

  protected override get page(): string {
    return this.telling ? 'tell' : 'lost';
  }

  protected override get purse(): number {
    return 0;
  }

  protected override get kept(): Kept {
    return { line: true };
  }

  private get telling(): LostView | undefined {
    return this.fish.find(({ id, said }) => id === this.chosen && said.length === 0);
  }

  open(): void {
    this.chosen = undefined;
    this.said = [];
    this.show();
  }

  setFish(fish: readonly LostView[]): void {
    this.fish = fish;
    this.refresh();
  }

  refused(problem: UnlandedProblem): void {
    this.say(UNLANDED_PROBLEMS[problem]);
  }

  /** Begins to tell one of them. */
  choose(id: string, said: readonly string[] = []): void {
    this.chosen = id;
    this.said = [...said];
    this.note = '';
    this.render();
  }

  protected override draw(): ListPage {
    const { telling } = this;
    return telling ? this.tale(telling) : this.list();
  }

  private pictureOf(
    fish: Pick<LostView, 'splash' | 'said'>,
    scale?: number,
  ): HTMLElement | undefined {
    const wide = scale === undefined ? OUTLINE_SMALL : OUTLINE_WIDE;
    const picture = outlinePicture(outlineSize(fish), fish.said.length > 0, wide);
    return this.iconPicture(picture, PALETTE, scale);
  }

  private list(): ListPage {
    const now = this.options.now();
    // What waits to be told first, then what is in the water, then what was landed; the newest first.
    const rank = ({ said, landed }: LostView): number => (landed ? 2 : said.length > 0 ? 1 : 0);
    const sorted = [...this.fish].sort((a, b) => rank(a) - rank(b) || b.at - a.at);
    const waiting = sorted.filter((fish) => rank(fish) === 0).length;
    return {
      title: 'The Telling',
      line:
        waiting > 0
          ? `${waiting} to tell. It is quiet, and they lean in.`
          : 'Nothing to tell just now. They can wait.',
      sides: 1,
      lines: 4,
      body: sorted.map((fish): Row => {
        const { id, landed, said, rarity } = fish;
        const tell = this.button('Tell', () => this.choose(id));
        tell.setAttribute('aria-label', `Tell of the ${rarity} fish: ${whenLost(fish, now)}`);
        const state = landed
          ? { words: 'Landed after all', as: 'taken' as const }
          : said.length > 0
            ? { words: 'In the water below', as: 'taken' as const }
            : howLost(fish);
        return {
          key: id,
          name: nameOf(fish),
          picture: this.pictureOf(fish),
          details: [state, whereLost(fish, now)],
          ...(landed && { count: formatWeight(landed.grams) }),
          ...(rank(fish) === 0 && { buttons: [tell] }),
        };
      }),
      hint: 'What you tell waits for you alone in the pale water, at the weight it had.',
    };
  }

  private tale(fish: LostView): ListPage {
    const { said } = this;
    const { phrases, most } = UNLANDED;
    const pick = (id: string, words: string): HTMLButtonElement => {
      const isSaid = said.includes(id);
      const button = this.button(words, () => {
        this.said = isSaid ? said.filter((one) => one !== id) : [...said, id];
        this.note = '';
        this.render();
      });
      button.setAttribute('aria-pressed', `${isSaid}`);
      button.disabled = !isSaid && said.length >= most;
      return button;
    };
    const back = this.button('Back', () => {
      this.chosen = undefined;
      this.said = [];
      this.render();
    });
    const tell = this.goButton('Tell it', () => this.options.tell(fish.id, [...said]));
    tell.disabled = said.length === 0;
    const picture = this.pictureOf({ splash: fish.splash, said }, LARGE);
    return {
      title: nameOf(fish),
      line:
        said.length === 0
          ? 'And what did it do?'
          : said.length < most
            ? 'And what else did it do?'
            : 'They believe every word.',
      sides: 0,
      body: [
        ...(picture ? [picture] : []),
        ...phrases.map(({ id, words }) => {
          const line = this.packs(pick(id, words));
          line.style.setProperty('--packs', '1');
          return line;
        }),
      ],
      hint: `Each makes the outline a tenth larger, ${most} at most. It is told once.`,
      foot: [back, tell],
    };
  }
}
