import { BIRD, type BirdLook } from '@fishly/content';
import type { BirdRequest, BirdView } from '@fishly/shared';
import { restWords } from '../bird/birdWords';
import { keyName } from '../input/bindings';
import { type ListPage, ListPanel, type Row } from './ListPanel';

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

  protected override draw(): ListPage {
    const bird = this.options.bird();
    if (!bird) return { title: 'The plummet', body: [] };
    const how = this.options.isTouch() ? 'Hold its button' : `Hold ${keyName('KeyB')}`;
    const body: (Row | HTMLElement)[] = [
      this.text(restWords(bird, BIRD.dives, this.options.minutes())),
      this.text(`Fish brought up: ${bird.brought.toLocaleString('en-GB')}`, 'label'),
    ];
    if (bird.has === 'own') {
      body.push(
        this.group(bird.name ? 'It answers to' : 'Pick a name it will answer to'),
        this.nameStepper(bird),
        this.group('Plumage'),
        ...BIRD.looks.map((look) => this.lookRow(look, bird)),
      );
    }
    const along = this.button(bird.out ? 'Leave it at home' : 'Take it along', () =>
      this.options.ask({ type: 'along', out: !bird.out }),
    );
    const done = this.goButton('Done', () => this.close());
    return {
      title: bird.name || 'The plummet',
      sides: 1,
      body,
      hint: `${how}, let go over a fish, and call as the water shines.`,
      foot: [...(bird.has === 'own' ? [along] : []), done],
    };
  }

  private nameStepper(bird: BirdView): HTMLElement {
    const { names } = BIRD;
    return this.stepper(
      bird.name || '...',
      { before: 'The name before', after: 'The next name' },
      (by) => {
        const at = names.indexOf(bird.name);
        const next = at < 0 ? (by > 0 ? 0 : names.length - 1) : at + by;
        const name = names[(next + names.length) % names.length];
        if (name) this.options.ask({ type: 'name', name });
      },
    );
  }

  private lookRow(look: BirdLook, bird: BirdView): Row {
    const picture = this.modelPicture(this.options.picture(look), BIRD_PICTURE);
    const { id, name } = look;
    if (!bird.looks.includes(id)) {
      const details = [lookWaits(look, bird.brought, this.options.page())];
      return { key: id, picture, name, details, locked: true };
    }
    const use = this.useButton(name, bird.look === id, () =>
      this.options.ask({ type: 'look', look: id }),
    );
    return { key: id, picture, name, buttons: [use] };
  }
}
