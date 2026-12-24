import { BIRD, type BirdLook } from '@fishly/content';
import type { BirdRequest, BirdView } from '@fishly/shared';
import { restWords } from '../bird/birdWords';
import { ListPanel } from './ListPanel';

/** The size of its small picture, in pixels. */
export const BIRD_PICTURE = { width: 28, height: 28 } as const;

export interface BirdPanelOptions {
  bird: () => BirdView | null;
  /** Minutes until it feels like one more dive. */
  minutes: () => number | undefined;
  /** How many species of its own page the player has. */
  page: () => number;
  picture: (look: BirdLook) => Promise<ImageData>;
  ask: (request: BirdRequest) => void;
  isTouch: () => boolean;
}

/** What a plumage still asks for, with how far it has come. */
export function lookWaits({ earn }: BirdLook, brought: number, page: number): string {
  if (!earn) return '';
  if ('fish' in earn) return `For ${earn.fish} fish brought up: ${Math.min(brought, earn.fish)}`;
  return `For ${earn.page} kinds from Off the Top: ${Math.min(page, earn.page)}`;
}

/** The player's own diving bird: what it is called, what it wears, and whether it comes along. */
export class BirdPanel extends ListPanel {
  constructor(private readonly options: BirdPanelOptions) {
    super('bird-panel');
  }

  protected override get page(): string {
    return 'bird';
  }
  protected override get purse(): number {
    return 0;
  }

  open(): void {
    this.show();
  }

  protected override draw(): void {
    const bird = this.options.bird();
    this.panel.append(this.heading(bird?.name || 'The plummet'));
    if (!bird) return;
    const list = this.listBox();
    const how = this.options.isTouch() ? 'Hold its button' : 'Hold B';
    list.append(
      this.text(restWords(bird, BIRD.dives, this.options.minutes())),
      this.text(`${how}, let go over a fish, and call as the water shines.`, 'detail'),
      this.text(`Fish brought up: ${bird.brought.toLocaleString('en-GB')}`, 'detail'),
    );
    if (bird.has === 'own') {
      list.append(
        this.text(bird.name ? 'It answers to' : 'Pick a name it will answer to', 'group'),
        this.nameStepper(bird),
        this.text('Plumage', 'group'),
        ...BIRD.looks.map((look) => this.lookRow(look, bird)),
      );
    }
    this.panel.append(list);
    if (this.note) this.panel.append(this.text(this.note));
    const along = this.button(bird.out ? 'Leave it at home' : 'Take it along', () =>
      this.options.ask({ type: 'along', out: !bird.out }),
    );
    const done = this.button('Done', () => this.close());
    done.classList.add('go');
    this.panel.append(this.actions(...(bird.has === 'own' ? [along] : []), done));
  }

  private nameStepper(bird: BirdView): HTMLElement {
    const { names } = BIRD;
    const step = (by: 1 | -1, words: string): HTMLButtonElement => {
      const button = this.button(by < 0 ? '<' : '>', () => {
        const at = names.indexOf(bird.name);
        const next = at < 0 ? (by > 0 ? 0 : names.length - 1) : at + by;
        const name = names[(next + names.length) % names.length];
        if (name) this.options.ask({ type: 'name', name });
      });
      button.setAttribute('aria-label', words);
      return button;
    };
    const words = this.text(bird.name || '...');
    words.setAttribute('aria-live', 'polite');
    const box = document.createElement('div');
    box.className = 'stepper';
    box.append(step(-1, 'The name before'), words, step(1, 'The next name'));
    return box;
  }

  private lookRow(look: BirdLook, bird: BirdView): HTMLElement {
    const picture = this.modelPicture(this.options.picture(look), BIRD_PICTURE);
    if (!bird.looks.includes(look.id)) {
      return this.lockedRow(picture, look.name, [
        lookWaits(look, bird.brought, this.options.page()),
      ]);
    }
    const use = this.useButton(look.name, bird.look === look.id, () =>
      this.options.ask({ type: 'look', look: look.id }),
    );
    return this.row(picture, look.name, [], use);
  }
}
