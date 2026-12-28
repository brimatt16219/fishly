import { ROOT_WINDOW, type RootDrop } from '@fishly/content';
import type { AskMessage, AskProblem, AskRequest, WindowView } from '@fishly/shared';
import { type Kept, spriteCanvas } from '../ui/GameWindow';
import { type ListPage, ListPanel } from '../ui/ListPanel';
import { ASK_PROBLEMS, dropSprite } from './words';

const { drops, words } = ROOT_WINDOW;
const PICTURE_SCALE = 3;
/** The panes as one says them, from the top and on with the clock. */
const PANES = ['Top', 'Upper right', 'Lower right', 'Bottom', 'Lower left', 'Upper left'] as const;
/** In which order they are laid out in two columns, so that left is left. */
const LAID = [5, 0, 4, 1, 3, 2] as const;

/**
 * The window of the root on top of the lighthouse: which drops the player has, its six panes to
 * change about and shut, and once it is right the skies to pick from. The room alone knows where
 * each drop belongs.
 */
export class WindowPanel extends ListPanel {
  private view: WindowView | undefined;
  /** The panes as the player has them before they shut it. */
  private panes: number[] = [];
  private chosen: number | undefined;

  constructor(private readonly tell: (request: AskRequest) => void) {
    super('root-window', 'tall');
  }

  protected override get page(): string {
    return this.view?.solved ? 'skies' : 'panes';
  }

  protected override get purse(): number {
    return 0;
  }

  protected override get kept(): Kept {
    return { line: true };
  }

  open(): void {
    this.chosen = undefined;
    if (this.view) this.panes = [...this.view.panes];
    this.show();
    this.tell({ type: 'window' });
  }

  /** Where each drop is now, for the window itself. */
  get shown(): { drops: readonly string[]; panes: readonly number[]; solved: boolean } {
    const { view } = this;
    return {
      drops: view?.drops ?? [],
      panes: this.isOpen && this.panes.length > 0 ? this.panes : (view?.panes ?? []),
      solved: view?.solved ?? false,
    };
  }

  hear(message: Extract<AskMessage, { type: 'window' }>): void {
    const { shuts = -1, solved = false } = this.view ?? {};
    const isNew =
      message.shuts !== shuts ||
      message.solved !== solved ||
      message.panes.join() !== this.view?.panes.join();
    const isFirst = this.view === undefined;
    this.view = message;
    if (isNew || isFirst || this.panes.length === 0) {
      this.panes = [...message.panes];
      this.chosen = undefined;
    }
    this.refresh();
  }

  refused(problem: AskProblem): void {
    this.say(ASK_PROBLEMS[problem]);
  }

  protected override draw(): ListPage {
    const { view } = this;
    const title = 'The window of the root';
    if (view?.solved) return this.drawSkies(view, title);
    if (!view || view.drops.length < drops.length) return this.drawMissing(view, title);
    const { set, right, shuts } = view;
    const buttons = LAID.map((pane) => {
      const drop = drops[this.panes[pane] ?? 0];
      const isSet = set.includes(pane);
      const button = this.button('', () => this.press(pane));
      const name = `${PANES[pane]}: ${drop?.name ?? ''}${isSet ? ', set' : ''}`;
      button.append(...this.pictureAnd(drop, isSet ? 'Set' : (PANES[pane] ?? '')));
      button.setAttribute('aria-label', name);
      button.setAttribute('aria-pressed', `${this.chosen === pane}`);
      button.disabled = isSet;
      return button;
    });
    const rows = [0, 2, 4].map((i) => {
      const row = this.packs(...buttons.slice(i, i + 2));
      row.style.setProperty('--packs', '2');
      return row;
    });
    const shut = this.goButton('Shut the window', () =>
      this.tell({ type: 'shut', panes: this.panes }),
    );
    const said =
      right === undefined
        ? 'You have not shut it yet.'
        : `Shut ${shuts} time${shuts === 1 ? '' : 's'}. ${right} sit${right === 1 ? 's' : ''} right.`;
    return {
      title,
      line: said,
      body: [this.text(words.asks), ...rows],
      hint: 'Press two panes to change their drops about.',
      foot: [this.closing(), shut],
    };
  }

  private drawMissing(view: WindowView | undefined, title: string): ListPage {
    const has = view?.drops ?? [];
    return {
      title,
      line: `${has.length} of ${drops.length} drops of glass`,
      body: [
        this.text(words.bare),
        ...drops.map((drop) => {
          const line = this.text('', has.includes(drop.id) ? undefined : 'locked');
          const words = has.includes(drop.id) ? `${drop.name}. You have it.` : drop.missing;
          line.append(...this.pictureAnd(drop, ` ${words}`));
          return line;
        }),
      ],
      hint: 'The root lets go of one wherever it is followed, in each of six caves.',
    };
  }

  private drawSkies({ by, problem }: WindowView, title: string): ListPage {
    const why =
      problem === 'day'
        ? words.day
        : problem === 'taken'
          ? words.taken.replace('{who}', by ?? 'Somebody')
          : problem === 'yours'
            ? words.yours
            : words.done;
    const buttons = drops.map((drop) => {
      const button = this.button('', () => this.tell({ type: 'pick', drop: drop.id }));
      button.append(...this.pictureAnd(drop, drop.skyName));
      button.setAttribute('aria-label', drop.skyName);
      button.disabled = problem !== undefined;
      return button;
    });
    return {
      title,
      line: 'All six sit right',
      body: [this.text(why), ...buttons],
      hint: 'It is the sky of everybody in this sea, and nobody pays for it.',
    };
  }

  private pictureAnd(drop: RootDrop | undefined, words: string): (HTMLElement | string)[] {
    if (!drop) return [words];
    const { sprite, colors } = dropSprite(drop.id, drop.color);
    const picture = spriteCanvas(sprite, colors, PICTURE_SCALE);
    picture.style.flex = 'none';
    const both = document.createElement('span');
    both.style.cssText = 'display: flex; align-items: center; gap: 8px; text-align: left';
    const said = document.createElement('span');
    said.textContent = words.trim();
    both.append(picture, said);
    return [both];
  }

  private press(pane: number): void {
    const { chosen, panes } = this;
    this.note = '';
    if (chosen === undefined) this.chosen = pane;
    else {
      const [a, b] = [panes[chosen], panes[pane]];
      if (a !== undefined && b !== undefined) {
        panes[pane] = a;
        panes[chosen] = b;
      }
      this.chosen = undefined;
    }
    this.render();
  }
}
