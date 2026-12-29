import {
  type CharacterLook,
  CRATES,
  type Crate,
  type Earn,
  LOOK_EFFECT_PARTS,
  LOOKS,
  type LookCatalogue,
  type LookColourPart,
  type LookPart,
  type LookStyle,
  type LookStylePart,
  lookId,
} from '@fishly/content';
import { LOOK_PICTURE } from '../character/LookPortraits';
import { randomLook } from '../character/look';
import { crateState, EFFECT_WORDS, lookOfThing, oddsWords } from './crateWords';
import { GameWindow, type Kept } from './GameWindow';
import { earnWords } from './gear';
import { modelPicture, pictureScale } from './ListPanel';
import { ThingGrid } from './ThingGrid';
import type { TabPicture } from './tabPictures';

/** Making a character at sign-up, or changing clothes at a wardrobe. */
export type LookMode = 'create' | 'wardrobe';

/** What someone at a wardrobe may do beyond changing what is worn. */
export interface Standing {
  /** They may choose their build, skin and face again, once. */
  remake: boolean;
  /** At home: only what is theirs is offered, and nothing is sold. */
  home?: true;
  /** How near something to earn is. */
  progress: (earn: Earn) => { have: number; need: number };
}

interface Tab {
  id: TabPicture;
  title: string;
  parts: readonly LookPart[];
}

/** A glider is taken at a board, where it is wanted. */
const TRAILS = LOOK_EFFECT_PARTS.filter((part) => part !== 'glider');
const TABS: readonly Tab[] = [
  { id: 'body', title: 'Body', parts: ['build', 'skin'] },
  { id: 'face', title: 'Face', parts: ['face', 'eyes'] },
  { id: 'hair', title: 'Hair', parts: ['hairStyle', 'beard', 'hair'] },
  { id: 'hat', title: 'Hat', parts: ['hat', 'hatColor', 'hatTrim'] },
  { id: 'top', title: 'Top', parts: ['topStyle', 'top', 'topTrim'] },
  { id: 'bottom', title: 'Bottom', parts: ['bottomStyle', 'bottom', 'bottomTrim'] },
  { id: 'shoes', title: 'Shoes', parts: ['shoeStyle', 'shoes'] },
  { id: 'extras', title: 'Extras', parts: ['glasses', 'glassesColor', 'ears', 'earsColor'] },
  { id: 'neck', title: 'Neck', parts: ['neck', 'neckColor', 'hands', 'handsColor'] },
  { id: 'back', title: 'Back', parts: ['back', 'backColor'] },
  { id: 'costume', title: 'Costume', parts: ['costume', 'costumeColor'] },
  { id: 'lamp', title: 'Lamp', parts: ['lamp', 'lampColor'] },
  { id: 'over', title: 'Overhead', parts: ['over', 'overColor'] },
  { id: 'trails', title: 'Trails', parts: TRAILS },
];
/** What is in crates is tried on here too: every part that may come out of one. */
const CRATE_TAB: Tab = { id: 'crates', title: 'Crates', parts: TRAILS };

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
  costume: 'Costume',
  costumeColor: 'Colour',
  lamp: 'At your belt',
  lampColor: 'Colour',
  over: 'Over your head',
  overColor: 'Colour',
  trail: 'Behind you',
  rodGlow: 'About your rod',
  wake: 'Water behind your boat',
  glider: 'What you glide with',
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
  /** A small picture of a look, as far as a part of it can be seen, and what tells two of them apart. */
  picture?: {
    key: (part: LookStylePart, look: CharacterLook) => string;
    draw: (part: LookStylePart, look: CharacterLook) => Promise<ImageData>;
  };
  /** Turns the character a step, to see it from another side. */
  turn: () => void;
  /**
   * Keeps the look. Gives a problem to show if it was not kept, and the
   * panel stays open.
   */
  submit: (look: CharacterLook) => Promise<string | undefined>;
  /** Buys something the wardrobe sells. Gives a problem to show if it was not sold. */
  buy?: (thing: string) => Promise<string | undefined>;
  /** Whose wardrobe it is (`Wardrobe.of`), if anybody's. */
  at?: () => string | undefined;
  /** The crates opened so far, by kind, or nothing where they are not to be had. */
  crates?: () => Readonly<Record<string, number>> | undefined;
  /** Opens one. Gives what was in it, or a problem to show. `opened`: how many the page showed the odds by. */
  open?: (crate: string, opened: number) => Promise<{ thing: string } | { problem: string }>;
  /** What the player has to spend. */
  coins?: () => number;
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
export class LookMaker extends GameWindow {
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
  /** The cells of each part, kept as the window is drawn again. */
  private readonly grids = new Map<LookStylePart, ThingGrid>();
  /** The style last pressed, which the line over the foot tells of. */
  private told: LookStylePart | undefined;
  private readonly crateGrids = new Map<string, ThingGrid>();

  constructor(private readonly options: LookMakerOptions) {
    super('looks', 'half');
    this.looks = options.looks ?? LOOKS;
    this.look = { ...this.looks.starting };
    this.started = this.look;
  }

  protected override get kept(): Kept {
    return { tabs: true, news: 2 };
  }

  /** Escape does nothing here: a look that was not kept would be lost by it. The X says so. */
  protected override key(): void {}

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

  /** Draws it again, as when the room has said what crates there are. */
  refresh(): void {
    if (this.isOpen && !this.busy) this.render();
  }

  /** Leaves everything as it was. */
  protected override shut(): void {
    this.options.preview(this.started);
    this.close();
    this.options.cancel?.();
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
    if (this.mode === 'create') return styles.filter((style) => !style.earn);
    return this.standing.home ? styles.filter((style) => !this.wanting(style)) : styles;
  }

  /** The parts in a style that is still to be earned. */
  private get borrowed(): LookStylePart[] {
    return (Object.keys(this.looks.styles) as LookStylePart[]).filter((part) =>
      this.wanting(this.looks.styles[part].find((style) => style.id === this.look[part])),
    );
  }

  private get offers(): Tab[] {
    const isChoice = (part: LookPart): boolean =>
      this.choosable.includes(part) &&
      !(isStyle(part, this.looks) && this.offered(part).length < 2);
    const tabs = TABS.map((tab) => ({ ...tab, parts: tab.parts.filter(isChoice) })).filter(
      (tab) => tab.parts.length > 0,
    );
    const hasCrates =
      this.mode === 'wardrobe' && !this.standing.home && this.options.crates?.() !== undefined;
    return hasCrates ? [...tabs, CRATE_TAB] : tabs;
  }

  private set(part: LookPart, value: string | number): void {
    this.look = { ...this.look, [part]: value };
    this.told = isStyle(part, this.looks) ? part : undefined;
    this.problem = '';
    this.options.preview(this.look);
    this.render();
  }

  /** Draws the panel again, with the list and the keyboard where they were. */
  private render(): void {
    const buttons = [...this.panel.querySelectorAll('button')];
    const focused = buttons.indexOf(document.activeElement as HTMLButtonElement);
    const scrolled = this.scroller.scrollTop;
    this.draw();
    this.scroller.scrollTop = scrolled;
    if (focused >= 0) {
      this.panel.querySelectorAll('button')[focused]?.focus({ preventScroll: true });
    }
  }

  private draw(): void {
    const tabs = this.offers;
    this.tab = Math.min(this.tab, tabs.length - 1);
    const here = tabs[this.tab];
    const row = super.tabs(
      tabs.map(({ id, title }) => ({ id, name: title, picture: id })),
      here?.id,
      (id) => {
        this.tab = tabs.findIndex((tab) => tab.id === id);
        this.confirming = false;
        this.render();
        this.scroller.scrollTop = 0;
      },
    );
    if (this.confirming) {
      this.drawConfirm(row);
      return;
    }
    const body: HTMLElement[] = [];
    if (this.mode === 'wardrobe' && this.standing.remake && this.tab === 0) {
      body.push(
        this.text(
          'There is much more to choose now: you may change your build, skin and face once.',
        ),
      );
    }
    const isCrates = here?.id === CRATE_TAB.id;
    if (isCrates) body.push(...CRATES.flatMap((crate) => this.crate(crate)));
    for (const part of isCrates ? [] : (here?.parts ?? [])) {
      if (this.options.matters?.(part, this.look) ?? true) body.push(this.row(part));
    }

    const borrowed = this.borrowed;
    // The open tab says what its own styles need; this points at one that is out of sight.
    const elsewhere = tabs.find(
      (tab, index) => index !== this.tab && borrowed.some((part) => tab.parts.includes(part)),
    );
    const foot = [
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
    ];
    const done = this.goButton(this.mode === 'create' ? 'Done' : 'Save', () => {
      if (this.mode === 'create' || this.bodyChanged) {
        this.confirming = true;
        this.render();
      } else {
        void this.keep();
      }
    });
    done.disabled = borrowed.length > 0;
    const ware = this.forSale(here?.parts ?? []);
    this.put({
      title: here?.title ?? '',
      of:
        this.mode === 'create'
          ? 'Your character'
          : this.standing.home
            ? 'Your wardrobe'
            : (this.looks.wardrobes.find(({ of }) => of && of === this.options.at?.())?.name ??
              'The Last Peg'),
      tabs: row,
      cross: this.mode === 'create' ? false : { name: 'Leave everything as it was' },
      body,
      news:
        this.problem ||
        this.toEarn(here?.parts ?? []) ||
        (elsewhere && `Under ${elsewhere.title} is something you have not earned yet.`),
      // What is not theirs cannot be saved: buying it comes first, in the same place. The line says the price.
      foot: [...foot, ware ? this.buyButton(ware) : done],
    });
  }

  /** What is on and not theirs, and is sold right here: the part last pressed, or any on the page. */
  private forSale(parts: readonly LookPart[]): { thing: string; price: number } | undefined {
    const earn = this.wantedOn(parts);
    return earn && this.isSoldHere(earn) && this.options.buy ? earn : undefined;
  }

  /** Some things only one wardrobe sells: at any other they are only to be tried on. */
  private isSoldHere(earn: Earn): earn is Extract<Earn, { by: 'wardrobe' | 'crate' }> {
    if (earn.by === 'crate') return true;
    return earn.by === 'wardrobe' && (earn.at === undefined || earn.at === this.options.at?.());
  }

  private buyButton({ thing, price }: { thing: string; price: number }): HTMLButtonElement {
    const button = this.goButton('Buy', () => {
      if (this.busy) return;
      this.busy = true;
      button.disabled = true;
      void this.options.buy?.(thing).then((problem) => {
        this.busy = false;
        this.problem = problem ?? '';
        if (!this.element.hidden) this.render();
      });
    });
    button.disabled = this.busy || (this.options.coins?.() ?? price) < price;
    return button;
  }

  /** What a style that is on and not earned asks for: that of the part last pressed, or of any on the page. */
  private toEarn(parts: readonly LookPart[]): string | undefined {
    const earn = this.wantedOn(parts);
    if (!earn) return undefined;
    if (this.isSoldHere(earn)) {
      const short = earn.price - (this.options.coins?.() ?? earn.price);
      const price = `It is sold here for ${earn.price.toLocaleString('en-GB')} coins`;
      return short > 0
        ? `${price}: ${short.toLocaleString('en-GB')} more than you have.`
        : `${price}, for good.`;
    }
    const { have, need } = this.standing.progress(earn);
    const far = need > 1 ? ` (${have.toLocaleString('en-GB')} so far)` : '';
    return `To earn it: ${lowerFirst(earnWords(earn))}${far}.`;
  }

  private wantedOn(parts: readonly LookPart[]): Earn | undefined {
    const on = this.borrowed.filter((part) => parts.includes(part));
    const part = on.find((one) => one === this.told) ?? on[0];
    return this.wanting(part && this.looks.styles[part].find(({ id }) => id === this.look[part]));
  }

  // ------------------------------------------------------------ crates

  private has(thing: string): boolean {
    const look = lookOfThing(thing);
    const style = look && this.looks.styles[look.part].find(({ id }) => id === look.id);
    return style !== undefined && this.wanting(style) === undefined;
  }

  /** One kind of crate: all that is in it with how likely each is now, and the button that opens one. */
  private crate(crate: Crate): HTMLElement[] {
    const opened = this.options.crates?.()?.[crate.id] ?? 0;
    const { holds, left, sure } = crateState(crate, (thing) => this.has(thing), opened);
    const row = document.createElement('div');
    row.className = 'row';
    const label = document.createElement('div');
    label.className = 'label';
    label.textContent = `${crate.name}: ${crate.tells}`;
    const price = crate.price.toLocaleString('en-GB');
    const open = this.goButton(
      left === 0 ? 'You have all that was in it' : `Open one for ${price} coins`,
      () => void this.openOne(crate, opened),
    );
    open.disabled = this.busy || left === 0 || (this.options.coins?.() ?? 0) < crate.price;
    let grid = this.crateGrids.get(crate.id);
    if (!grid) {
      grid = new ThingGrid(
        (thing) => {
          const look = lookOfThing(thing);
          if (look) this.set(look.part, look.id);
        },
        () => undefined,
        this.scroller,
      );
      grid.element.classList.add('odds');
      this.crateGrids.set(crate.id, grid);
    }
    const { picture } = this.options;
    grid.show(
      holds.flatMap(({ thing, share }) => {
        const look = lookOfThing(thing);
        if (!look) return [];
        const worn = { ...this.look, [look.part]: look.id };
        return {
          key: thing,
          name: `${look.name}, ${EFFECT_WORDS[look.part] ?? ''}`,
          thing: { kind: 'look' as const, id: lookId(look.part, look.id) },
          cell: {
            art: picture?.key(look.part, worn) ?? thing,
            foot: share === undefined ? 'Yours' : oddsWords(share),
            own: share === undefined,
            draw: () =>
              picture && modelPicture(picture.draw(look.part, worn), LOOK_PICTURE, pictureScale()),
          },
        };
      }),
      holds.find(({ thing }) => {
        const look = lookOfThing(thing);
        return look && this.told === look.part && this.look[look.part] === look.id;
      })?.thing,
      crate.name,
    );
    row.append(
      label,
      ...(left > 0
        ? [this.text('Under each is how likely it is. What is yours never comes again.')]
        : []),
      grid.element,
      ...(sure ? [this.text(sure)] : []),
      open,
    );
    return [row];
  }

  private async openOne(crate: Crate, opened: number): Promise<void> {
    if (this.busy || !this.options.open) return;
    this.busy = true;
    this.render();
    const answer = await this.options.open(crate.id, opened);
    this.busy = false;
    if (!this.isOpen) return;
    if ('problem' in answer) {
      this.problem = answer.problem;
      this.render();
      return;
    }
    const look = lookOfThing(answer.thing);
    if (!look) return;
    // It is on them at once, to be looked at. Only Save keeps it on.
    this.set(look.part, look.id);
    this.problem = `In it: ${look.name}, ${EFFECT_WORDS[look.part] ?? ''}. It is yours. Save to keep it on.`;
    this.render();
  }

  private drawConfirm(tabs: HTMLElement[]): void {
    const back = this.button('Back', () => {
      this.confirming = false;
      this.render();
    });
    const keep = this.goButton('Keep', () => void this.keep());
    this.put({
      title: 'Keep this character?',
      cross: false,
      tabs,
      body: [
        this.text('Your build, skin, face and eyes stay as they are from now on.'),
        this.text(
          'Hair, hats, clothes and the rest can be changed at the Last Peg, the clothes shop in town.',
        ),
      ],
      news: this.problem,
      foot: [back, keep],
    });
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
      const style = this.looks.styles[part].find(({ id }) => id === this.look[part]);
      label.textContent = `${LABELS[part]}: ${style?.name ?? ''}`;
      row.append(this.styles(part));
    } else {
      row.append(this.swatches(part as LookColourPart));
    }
    return row;
  }

  /** Every style of a part as a picture of the player in it. */
  private styles(part: LookStylePart): HTMLElement {
    let grid = this.grids.get(part);
    if (!grid) {
      grid = new ThingGrid(
        (id) => this.set(part, id),
        () => undefined,
        this.scroller,
      );
      this.grids.set(part, grid);
    }
    const { picture } = this.options;
    const rows = this.offered(part).map(({ id, name, earn }) => {
      const look = { ...this.look, [part]: id };
      // Hair is seen without the hat that would hide it.
      if (part === 'hairStyle') look.hat = 'none';
      // Nor are clothes seen under a costume, or a face under a mask.
      if (part !== 'costume' && part !== 'over' && part !== 'lamp') look.costume = 'none';
      if (part === 'face' || part === 'beard' || part === 'glasses' || part === 'ears') {
        look.hat = 'none';
      }
      const far = earn && this.standing.progress(earn);
      const isLocked = far !== undefined && far.have < far.need;
      return {
        key: id,
        name,
        ...(id !== 'none' && { thing: { kind: 'look' as const, id: lookId(part, id) } }),
        locked: isLocked,
        cell: {
          art: picture?.key(part, look) ?? id,
          draw: () =>
            picture && modelPicture(picture.draw(part, look), LOOK_PICTURE, pictureScale()),
        },
      };
    });
    grid.show(rows, this.look[part], LABELS[part]);
    return grid.element;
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
}
