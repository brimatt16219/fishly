import { MARKET } from '@fishly/content';
import { type MarketProblem, type MarketWord, sayWord } from '@fishly/shared';
import type { Kept } from '../ui/GameWindow';
import { type ListPage, ListPanel } from '../ui/ListPanel';
import { MARKET_PROBLEMS } from './words';

/**
 * At the old boat, for whoever has not read tonight's word but may have been
 * told it: two halves of a word to choose, and a button to say them. The words
 * are picked and not typed, so that a phone needs no keyboard for it.
 */
export class PasswordPanel extends ListPanel {
  private first: number | undefined;
  private second: number | undefined;

  constructor(private readonly speak: (word: MarketWord) => void) {
    super('password', 'half');
  }

  protected override get page(): string {
    return 'word';
  }

  protected override get purse(): number {
    return 0;
  }

  protected override get kept(): Kept {
    return { line: true };
  }

  open(): void {
    this.first = undefined;
    this.second = undefined;
    this.show();
  }

  refused(problem: MarketProblem, seconds?: number): void {
    const wait = seconds === undefined ? '' : ` Try again in ${seconds} seconds.`;
    this.say(`${MARKET_PROBLEMS[problem]}${wait}`);
  }

  protected override draw(): ListPage {
    const { first, second } = this;
    const { words } = MARKET;
    const half = (list: readonly string[], at: number, chosen: number | undefined) => {
      const button = this.button(list[at] ?? '', () => {
        if (list === words.first) this.first = at;
        else this.second = at;
        this.note = '';
        this.render();
      });
      button.setAttribute('aria-pressed', `${chosen === at}`);
      return button;
    };
    const say = this.goButton('Say it', () => {
      if (first !== undefined && second !== undefined) this.speak([first, second]);
    });
    say.disabled = first === undefined || second === undefined;
    const so = [first, second].map((at, i) =>
      at === undefined ? '...' : (i === 0 ? words.first : words.second)[at],
    );
    return {
      title: 'A voice under the boat',
      line:
        first !== undefined && second !== undefined
          ? `"${sayWord(MARKET, [first, second])}"`
          : `"${so.join(' ')}"`,
      // The first halves on the left and the second on the right, a pair to a line.
      body: words.first.map((_, at) => {
        const pair = this.packs(half(words.first, at, first), half(words.second, at, second));
        pair.style.setProperty('--packs', '2');
        return pair;
      }),
      hint: 'It is chalked on a wall in town, and is the same for everybody here tonight.',
      foot: [this.closing(), say],
    };
  }
}
