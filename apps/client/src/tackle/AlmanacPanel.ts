import { TACKLE, WEATHER } from '@fishly/content';
import { forecastLines, type SkyNews } from '../ui/forecast';
import type { Kept } from '../ui/GameWindow';
import { type ListPage, ListPanel } from '../ui/ListPanel';
import { PALETTE } from '../ui/palette';
import { BELLS, type Bell, bellWords } from './bell';

export interface AlmanacOptions {
  level: () => number;
  /** What the room has said about the sky, or nothing while there is no word from it. */
  sky: () => SkyNews | undefined;
  bell: () => Bell;
  setBell: (bell: Bell) => void;
}

/**
 * The pocket almanac (task 5.32): what the notice board says of the sky, wherever one stands,
 * and one bell that rings as an hour, a weather or a season begins.
 */
export class AlmanacPanel extends ListPanel {
  private due: number | undefined;

  constructor(private readonly options: AlmanacOptions) {
    super('almanac');
  }

  protected override get page(): string {
    return 'almanac';
  }

  protected override get purse(): number {
    return 0;
  }

  protected override get kept(): Kept {
    return { pinned: 'max(48px, 2.5em)' };
  }

  open(): void {
    this.show();
    // The minutes run down while it is open.
    window.clearInterval(this.due);
    this.due = window.setInterval(() => this.refresh(), 5_000);
  }

  override close(): void {
    window.clearInterval(this.due);
    super.close();
  }

  protected override draw(): ListPage {
    const title = 'Pocket almanac';
    if (this.options.level() < TACKLE.almanac) {
      return { title, body: [this.text(`It opens at level ${TACKLE.almanac}.`)] };
    }
    const news = this.options.sky();
    if (!news) return { title, body: [this.text('Not connected to the game server.')] };
    return {
      title,
      pinned: this.stepper(
        bellWords(this.options.bell()),
        { before: 'Set the bell to the one before', after: 'Set the bell to the next' },
        (by) => {
          const at = BELLS.indexOf(this.options.bell()) + by;
          this.options.setBell(BELLS[(at + BELLS.length) % BELLS.length] ?? 'none');
          this.render();
        },
      ),
      sides: 0,
      body: forecastLines(news, WEATHER).map((line, i) => ({
        key: String(i),
        name: line.title,
        picture: this.iconPicture(line.icon, PALETTE),
        details: [line.note],
      })),
      hint: 'The bell rings each time it comes, wherever you are.',
    };
  }
}
