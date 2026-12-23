import {
  type CharacterLook,
  type Earn,
  LOOKS,
  type LookCatalogue,
  type LookColourPart,
  type LookPart,
  type LookStyle,
  type LookStylePart,
} from '@fishly/content';
import { randomLook } from '../character/look';
import { earnWords } from './gear';

/** Making a character at sign-up, or changing clothes at a wardrobe. */
export type LookMode = 'create' | 'wardrobe';

/** What someone at a wardrobe may do beyond changing what is worn. */
export interface Standing {
  /** They may choose their build, skin and face again, once. */
  remake: boolean;
  /** How near something to earn is. */
  progress: (earn: Earn) => { have: number; need: number };
}

interface Tab {
  title: string;
  parts: readonly LookPart[];
}

const TABS: readonly Tab[] = [
  { title: 'Body', parts: ['build', 'skin'] },
  { title: 'Face', parts: ['face', 'eyes'] },
  { title: 'Hair', parts: ['hairStyle', 'beard', 'hair'] },
  { title: 'Hat', parts: ['hat', 'hatColor', 'hatTrim'] },
  { title: 'Top', parts: ['topStyle', 'top', 'topTrim'] },
  { title: 'Bottom', parts: ['bottomStyle', 'bottom', 'bottomTrim'] },
  { title: 'Shoes', parts: ['shoeStyle', 'shoes'] },
  { title: 'Extras', parts: ['glasses', 'glassesColor', 'ears', 'earsColor'] },
  { title: 'Neck', parts: ['neck', 'neckColor', 'hands', 'handsColor'] },
  { title: 'Back', parts: ['back', 'backColor'] },
];

const LABELS: Record<LookPart, string> = {
  build: 'Build',
  skin: 'Skin',
  face: 'Face',
  eyes: 'Eyes',
  hairStyle: 'Style',
  hair: 'Colour',
  beard: 'Beard',
  hat: 'Hat',
  hatColor: 'Colour',
  hatTrim: 'Second colour',
  glasses: 'Glasses',
  glassesColor: 'Colour of the glasses',
  ears: 'Earrings',
  earsColor: 'Colour of the earrings',
  neck: 'Round the neck',
  neckColor: 'Colour',
  topStyle: 'Top',
  top: 'Colour',
  topTrim: 'Second colour',
  bottomStyle: 'Trousers and skirts',
  bottom: 'Colour',
  bottomTrim: 'Second colour',
  shoeStyle: 'Shoes',
  shoes: 'Colour',
  hands: 'On your hands',
  handsColor: 'Colour of what is on them',
  back: 'On your back',
  backColor: 'Colour',
};

/** Someone with nothing earned and nothing owed. */
const STRANGER: Standing = { remake: false, progress: () => ({ have: 0, need: 1 }) };

export function lowerFirst(words: string): string {
  return words.charAt(0).toLowerCase() + words.slice(1);
}

function isStyle(part: LookPart, looks: LookCatalogue): part is LookStylePart {
  return part in looks.styles;
}

function hex(colour: number): string {
  return `#${colour.toString(16).padStart(6, '0')}`;
}

export interface LookMakerOptions {
  looks?: LookCatalogue;
  /** Whether choosing a part would change anything on this look. */
  matters?: (part: LookPart, look: CharacterLook) => boolean;
  /** Shows a look on the character while it is being chosen. */
  preview: (look: CharacterLook) => void;
  /** Turns the character a step, to see it from another side. */
  turn: () => void;
  /**
   * Keeps the look. Gives a problem to show if it was not kept, and the
   * panel stays open.
   */
  submit: (look: CharacterLook) => Promise<string | undefined>;
  /** The panel has closed, whichever way. */
  closed?: () => void;
  /** The wardrobe was left without changing anything. */
  cancel?: () => void;
}

/**
 * The character creator. At sign-up it offers every part and asks the
 * player to confirm, because the body cannot change later. At a wardrobe it
 * offers only what is worn, and the showpieces a player can earn, which can
 * be tried on but not kept until they are.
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
  private standing: Standing = STRANGER;
  private problem = '';
  private busy = false;
  private random = Math.random;

  constructor(private readonly options: LookMakerOptions) {
    this.looks = options.looks ?? LOOKS;
    this.look = { ...this.looks.starting };
    this.started = this.look;
    this.element.id = 'looks';
    this.element.className = 'screen';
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

  open(mode: LookMode, look: CharacterLook, standing: Standing = STRANGER): void {
    this.mode = mode;
    this.standing = standing;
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
    this.options.closed?.();
  }

  /** The parts that may be changed now. */
  private get choosable(): readonly LookPart[] {
    const { body, worn } = this.looks;
    return this.mode === 'create' || this.standing.remake ? [...body, ...worn] : worn;
  }

  private get bodyChanged(): boolean {
    return this.looks.body.some((part) => this.look[part] !== this.started[part]);
  }

  /** What a style still asks of the player, or nothing if it is theirs to wear. */
  private wanting(style: LookStyle | undefined): Earn | undefined {
    if (!style?.earn) return undefined;
    const { have, need } = this.standing.progress(style.earn);
    return have >= need ? undefined : style.earn;
  }

  /** The styles offered for a part. Someone still signing up is not shown what they cannot have yet. */
  private offered(part: LookStylePart): readonly LookStyle[] {
    const styles = this.looks.styles[part];
    return this.mode === 'create' ? styles.filter((style) => !style.earn) : styles;
  }

  /** The parts in a style that is still to be earned. */
  private get borrowed(): LookStylePart[] {
    return (Object.keys(this.looks.styles) as LookStylePart[]).filter((part) =>
      this.wanting(this.looks.styles[part].find((style) => style.id === this.look[part])),
    );
  }

  private get tabs(): Tab[] {
    return TABS.map((tab) => ({
      ...tab,
      parts: tab.parts.filter((part) => this.choosable.includes(part)),
    })).filter((tab) => tab.parts.length > 0);
  }

  private set(part: LookPart, value: string | number): void {
    this.look = { ...this.look, [part]: value };
    this.problem = '';
    this.options.preview(this.look);
    this.render();
  }

  /** Draws the panel again, with the list and the keyboard where they were. */
  private render(): void {
    const buttons = [...this.panel.querySelectorAll('button')];
    const focused = buttons.indexOf(document.activeElement as HTMLButtonElement);
    const scrolled = this.panel.querySelector('.rows')?.scrollTop ?? 0;
    this.draw();
    this.panel.querySelector('.rows')?.scrollTo(0, scrolled);
    if (focused >= 0) {
      this.panel.querySelectorAll('button')[focused]?.focus({ preventScroll: true });
    }
  }

  private draw(): void {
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
        this.panel.querySelector('.rows')?.scrollTo(0, 0);
      });
      button.setAttribute('role', 'tab');
      button.setAttribute('aria-selected', String(index === this.tab));
      bar.append(button);
    });
    this.panel.append(bar);

    const rows = document.createElement('div');
    rows.className = 'rows';
    if (this.mode === 'wardrobe' && this.standing.remake && this.tab === 0) {
      rows.append(
        this.text(
          'There is much more to choose now: you may change your build, skin and face once.',
        ),
      );
    }
    for (const part of tabs[this.tab]?.parts ?? []) {
      if (this.options.matters?.(part, this.look) ?? true) rows.append(this.row(part));
    }
    this.panel.append(rows);

    const borrowed = this.borrowed;
    // The open tab says what its own styles need; this points at one that is out of sight.
    const elsewhere = tabs.find(
      (tab, index) => index !== this.tab && borrowed.some((part) => tab.parts.includes(part)),
    );
    if (elsewhere) {
      this.panel.append(
        this.text(`Under ${elsewhere.title} is something you have not earned yet.`, 'warning'),
      );
    }
    if (this.problem) this.panel.append(this.text(this.problem, 'warning'));

    const actions = document.createElement('div');
    actions.className = 'actions';
    actions.append(
      this.button('Turn', () => this.options.turn()),
      this.button('Random', () => {
        const random = randomLook(this.random, this.looks);
        const next = { ...this.look };
        const parts = this.mode === 'create' ? this.choosable : this.looks.worn;
        for (const part of parts) Object.assign(next, { [part]: random[part] });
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
      if (this.mode === 'create' || this.bodyChanged) {
        this.confirming = true;
        this.render();
      } else {
        void this.keep();
      }
    });
    done.className = 'go';
    done.disabled = borrowed.length > 0;
    actions.append(done);
    this.panel.append(actions);
  }

  private renderConfirm(): void {
    const title = document.createElement('h1');
    title.textContent = 'Keep this character?';
    this.panel.append(
      title,
      this.text('Your build, skin, face and eyes stay as they are from now on.'),
      this.text('Hair, hats, clothes and the rest can be changed at the wardrobe in town.'),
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
    const styles = this.offered(part);
    const at = Math.max(
      0,
      styles.findIndex((style) => style.id === this.look[part]),
    );
    const step = (by: number) => {
      const next = styles[(at + by + styles.length) % styles.length];
      if (next) this.set(part, next.id);
    };
    const all = document.createElement('div');
    const box = document.createElement('div');
    box.className = 'stepper';
    const name = document.createElement('span');
    const count = document.createElement('small');
    count.textContent = `${at + 1} of ${styles.length}`;
    name.append(styles[at]?.name ?? '', count);
    name.setAttribute('aria-live', 'polite');
    const back = this.button('<', () => step(-1));
    back.setAttribute('aria-label', `Previous ${LABELS[part].toLowerCase()}`);
    const forward = this.button('>', () => step(1));
    forward.setAttribute('aria-label', `Next ${LABELS[part].toLowerCase()}`);
    box.append(back, name, forward);
    all.append(box);
    const earn = this.wanting(styles[at]);
    if (earn) {
      const { have, need } = this.standing.progress(earn);
      const far = need > 1 ? ` (${have.toLocaleString('en-GB')} so far)` : '';
      all.append(this.text(`To earn it: ${lowerFirst(earnWords(earn))}${far}.`, 'warning'));
    }
    return all;
  }

  private swatches(part: LookColourPart): HTMLElement {
    const box = document.createElement('div');
    box.className = 'swatches';
    box.setAttribute('role', 'radiogroup');
    box.setAttribute('aria-label', LABELS[part]);
    this.looks.swatches[part].forEach((colour, index, all) => {
      const swatch = this.button('', () => this.set(part, colour));
      swatch.className = 'swatch';
      swatch.style.backgroundColor = hex(colour);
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
