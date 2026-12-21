import {
  type CharacterLook,
  LOOKS,
  type LookCatalogue,
  type LookColourPart,
  type LookPart,
  type LookStylePart,
} from '@fishly/content';
import { randomLook } from '../character/look';

/** Making a character at sign-up, or changing clothes at a wardrobe. */
export type LookMode = 'create' | 'wardrobe';

interface Tab {
  title: string;
  parts: readonly LookPart[];
}

const TABS: readonly Tab[] = [
  { title: 'Body', parts: ['build', 'skin'] },
  { title: 'Face', parts: ['face'] },
  { title: 'Hair', parts: ['hairStyle', 'hair'] },
  { title: 'Hat', parts: ['hat', 'hatColor'] },
  { title: 'Clothes', parts: ['top', 'bottom', 'shoes'] },
  { title: 'Carry', parts: ['back', 'backColor'] },
];

const LABELS: Record<LookPart, string> = {
  build: 'Build',
  skin: 'Skin',
  face: 'Face',
  hairStyle: 'Style',
  hair: 'Colour',
  hat: 'Hat',
  hatColor: 'Colour',
  top: 'Top',
  bottom: 'Trousers',
  shoes: 'Shoes',
  back: 'On your back',
  backColor: 'Colour',
};

function isStyle(part: LookPart, looks: LookCatalogue): part is LookStylePart {
  return part in looks.styles;
}

function hex(colour: number): string {
  return `#${colour.toString(16).padStart(6, '0')}`;
}

export interface LookMakerOptions {
  looks?: LookCatalogue;
  /** Shows a look on the character while it is being chosen. */
  preview: (look: CharacterLook) => void;
  /** Turns the character a step, to see it from another side. */
  turn: () => void;
  /**
   * Keeps the look. Gives a problem to show if it was not kept, and the
   * panel stays open.
   */
  submit: (look: CharacterLook) => Promise<string | undefined>;
  /** The wardrobe was left without changing anything. */
  cancel?: () => void;
}

/**
 * The character creator. At sign-up it offers every part and asks the
 * player to confirm, because the body cannot change later. At a wardrobe it
 * offers only what is worn.
 */
export class LookMaker {
  readonly element = document.createElement('div');
  private readonly panel = document.createElement('div');
  private readonly looks: LookCatalogue;
  private mode: LookMode = 'create';
  private look: CharacterLook;
  private started: CharacterLook;
  private tab = 0;
  private confirming = false;
  private problem = '';
  private busy = false;
  private random = Math.random;

  constructor(private readonly options: LookMakerOptions) {
    this.looks = options.looks ?? LOOKS;
    this.look = { ...this.looks.starting };
    this.started = this.look;
    this.element.id = 'looks';
    this.element.hidden = true;
    this.panel.className = 'panel';
    this.element.append(this.panel);
    // Keys pressed here are for the panel, not for walking or fishing.
    for (const type of ['keydown', 'keyup'] as const) {
      this.element.addEventListener(type, (event) => event.stopPropagation());
    }
  }

  get isOpen(): boolean {
    return !this.element.hidden;
  }

  get current(): CharacterLook {
    return this.look;
  }

  open(mode: LookMode, look: CharacterLook): void {
    this.mode = mode;
    this.look = { ...look };
    this.started = { ...look };
    this.tab = 0;
    this.confirming = false;
    this.problem = '';
    this.busy = false;
    this.element.hidden = false;
    this.element.dataset.mode = mode;
    this.render();
    this.options.preview(this.look);
    this.panel.querySelector('button')?.focus();
  }

  close(): void {
    this.element.hidden = true;
  }

  private get tabs(): Tab[] {
    if (this.mode === 'create') return [...TABS];
    return TABS.map((tab) => ({
      ...tab,
      parts: tab.parts.filter((part) => this.looks.worn.includes(part)),
    })).filter((tab) => tab.parts.length > 0);
  }

  private set(part: LookPart, value: string | number): void {
    this.look = { ...this.look, [part]: value };
    this.problem = '';
    this.options.preview(this.look);
    this.render();
  }

  private render(): void {
    this.panel.replaceChildren();
    if (this.confirming) {
      this.renderConfirm();
      return;
    }
    const title = document.createElement('h1');
    title.textContent = this.mode === 'create' ? 'Make your character' : 'Wardrobe';
    this.panel.append(title);

    const tabs = this.tabs;
    this.tab = Math.min(this.tab, tabs.length - 1);
    const bar = document.createElement('div');
    bar.className = 'tabs';
    bar.setAttribute('role', 'tablist');
    tabs.forEach((tab, index) => {
      const button = this.button(tab.title, () => {
        this.tab = index;
        this.render();
      });
      button.setAttribute('role', 'tab');
      button.setAttribute('aria-selected', String(index === this.tab));
      bar.append(button);
    });
    this.panel.append(bar);

    const rows = document.createElement('div');
    rows.className = 'rows';
    for (const part of tabs[this.tab]?.parts ?? []) rows.append(this.row(part));
    this.panel.append(rows);

    if (this.problem) this.panel.append(this.text(this.problem, 'warning'));

    const actions = document.createElement('div');
    actions.className = 'actions';
    actions.append(
      this.button('Turn', () => this.options.turn()),
      this.button('Random', () => {
        const random = randomLook(this.random, this.looks);
        const next = { ...this.look };
        const parts = this.mode === 'create' ? Object.keys(next) : this.looks.worn;
        for (const part of parts as LookPart[]) Object.assign(next, { [part]: random[part] });
        this.look = next;
        this.options.preview(this.look);
        this.render();
      }),
    );
    if (this.mode === 'wardrobe') {
      actions.append(
        this.button('Leave', () => {
          this.options.preview(this.started);
          this.close();
          this.options.cancel?.();
        }),
      );
    }
    const done = this.button(this.mode === 'create' ? 'Done' : 'Save', () => {
      if (this.mode === 'create') {
        this.confirming = true;
        this.render();
      } else {
        void this.keep();
      }
    });
    done.className = 'go';
    actions.append(done);
    this.panel.append(actions);
  }

  private renderConfirm(): void {
    const title = document.createElement('h1');
    title.textContent = 'Keep this character?';
    this.panel.append(
      title,
      this.text('Your build, skin, face and hair stay as they are from now on.'),
      this.text('Hats, clothes and what you carry can be changed at the wardrobe in town.'),
    );
    if (this.problem) this.panel.append(this.text(this.problem, 'warning'));
    const actions = document.createElement('div');
    actions.className = 'actions';
    const keep = this.button('Keep', () => void this.keep());
    keep.className = 'go';
    actions.append(
      this.button('Back', () => {
        this.confirming = false;
        this.render();
      }),
      keep,
    );
    this.panel.append(actions);
    keep.focus();
  }

  private async keep(): Promise<void> {
    if (this.busy) return;
    this.busy = true;
    for (const button of this.panel.querySelectorAll('button')) button.disabled = true;
    const problem = await this.options.submit(this.look);
    this.busy = false;
    if (problem === undefined) {
      this.close();
      return;
    }
    this.problem = problem;
    this.render();
  }

  private row(part: LookPart): HTMLElement {
    const row = document.createElement('div');
    row.className = 'row';
    const label = document.createElement('div');
    label.className = 'label';
    label.textContent = LABELS[part];
    row.append(label);
    if (isStyle(part, this.looks)) {
      row.append(this.stepper(part));
    } else {
      row.append(this.swatches(part as LookColourPart));
    }
    return row;
  }

  private stepper(part: LookStylePart): HTMLElement {
    const styles = this.looks.styles[part];
    const at = Math.max(
      0,
      styles.findIndex((style) => style.id === this.look[part]),
    );
    const step = (by: number) => {
      const next = styles[(at + by + styles.length) % styles.length];
      if (next) this.set(part, next.id);
    };
    const box = document.createElement('div');
    box.className = 'stepper';
    const name = document.createElement('span');
    name.textContent = styles[at]?.name ?? '';
    name.setAttribute('aria-live', 'polite');
    const back = this.button('<', () => step(-1));
    back.setAttribute('aria-label', `Previous ${LABELS[part].toLowerCase()}`);
    const forward = this.button('>', () => step(1));
    forward.setAttribute('aria-label', `Next ${LABELS[part].toLowerCase()}`);
    box.append(back, name, forward);
    return box;
  }

  private swatches(part: LookColourPart): HTMLElement {
    const box = document.createElement('div');
    box.className = 'swatches';
    box.setAttribute('role', 'radiogroup');
    box.setAttribute('aria-label', LABELS[part]);
    this.looks.swatches[part].forEach((colour, index, all) => {
      const swatch = this.button('', () => this.set(part, colour));
      swatch.className = 'swatch';
      swatch.style.background = hex(colour);
      swatch.setAttribute('role', 'radio');
      swatch.setAttribute('aria-checked', String(this.look[part] === colour));
      swatch.setAttribute('aria-label', `Colour ${index + 1} of ${all.length}`);
      box.append(swatch);
    });
    return box;
  }

  private button(text: string, onPress: () => void): HTMLButtonElement {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = text;
    button.addEventListener('click', onPress);
    return button;
  }

  private text(words: string, className?: string): HTMLParagraphElement {
    const line = document.createElement('p');
    line.textContent = words;
    if (className) line.className = className;
    return line;
  }
}
