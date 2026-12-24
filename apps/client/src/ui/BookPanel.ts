import {
  AREAS,
  type AreaId,
  BAITS,
  BOOK,
  BOSSES,
  type Boss,
  FISH,
  type FishSpecies,
  GREAT_PAGE,
  ORCHARD,
  PASSERS,
  RARITIES,
  TITLES,
  VARIANTS,
  WEATHER,
} from '@fishly/content';
import {
  type BookEntry,
  type BookMessage,
  type BossRecord,
  type FishVariant,
  type HuntRecord,
  masterTitle,
  titleWords,
  variantWords,
} from '@fishly/shared';
import { AuraPicture } from '../aura/AuraPicture';
import type { Aura } from '../aura/painter';
import { bossLines, bossPicture } from '../boss/bookPage';
import { PORTRAIT_HEIGHT, PORTRAIT_WIDTH } from '../fish/FishPortraits';
import { type Rgb, silhouette } from '../fish/sprite';
import { auraOf } from '../fish/variant';
import { wonderOf } from '../fish/wonder';
import { formatWeight } from '../fishing/format';
import { huntLines, huntOfFish } from '../hunts/huntWords';
import { carriedWords } from './pouchWords';
import { rate } from './rarity';

export interface BookPanelOptions {
  /** Asks the room for the book again: the odds it shows are for now. */
  refresh: () => void;
  /** A still portrait of a species. */
  portrait: (species: FishSpecies, variant?: FishVariant) => Promise<ImageData | undefined>;
  /** Asks the room to put a title under the player's name, or to take it off. */
  wear: (title: string | null) => void;
  /** Opens the board of the heaviest of a species. */
  records: (fishId: string) => void;
  /** Opens the board of the fullest books. */
  fullest: () => void;
  closed?: () => void;
  /** What the player has done against the great bosses. */
  bosses?: () => readonly BossRecord[];
  /** What they have done in the hunts. */
  hunts?: () => readonly HuntRecord[];
  /** How many of a part the player has. */
  partsHeld?: (id: string) => number;
}

/** A fish not yet caught: its shape in the interface's darkest colour, rimmed darker still. */
const SHADOW_BODY: Rgb = [16, 32, 43];
const SHADOW_RIM: Rgb = [6, 12, 18];
/** The portrait on a fish's own page is drawn this many times over, where it fits. */
const BIG_SCALE = 2;

/** Lines of an entry that say when and where a fish bites, which only its hunt says of a great one. */
const OF_WATERS =
  /^(When it bites|Its season|Exact odds|Bites best|In weather|In season|Likes|Chance )/;

/** The areas that have fish: each is a page of the book. */
/** Pages of waters that the game says nothing of until something has been caught there. */
const UNTOLD: readonly string[] = ['room-below', 'scullery', 'mistmere-within', 'emberjaw-within'];
const PAGES = AREAS.filter((area) => FISH.some((fish) => fish.area === area.id));

/** Words for a list of preferences: "dusk or night", or `any` for none. */
export function either(words: readonly string[], any: string): string {
  if (words.length === 0) return any;
  if (words.length === 1) return words[0] ?? any;
  return `${words.slice(0, -1).join(', ')} or ${words[words.length - 1]}`;
}

/** A chance as the book says it: "4.2%", "under 0.1%", or "none" with this rod. */
export function percent(chance: number): string {
  if (chance <= 0) return 'none';
  const shown = chance * 100;
  if (shown < 0.1) return 'under 0.1%';
  return `${shown < 10 ? shown.toFixed(1) : Math.round(shown)}%`;
}

/** The looks a species can be shown in: plain, and each variant the player has caught. */
export function looksCaught(entry: BookEntry): FishVariant[] {
  return [
    {},
    ...(entry.shiny ? [{ shiny: true as const }] : []),
    ...(entry.blessed ? [{ blessed: true as const }] : []),
    ...VARIANTS.coats
      .filter((coat) => entry.coats.includes(coat.id))
      .map(({ id }) => ({ coat: id })),
  ];
}

/** The Shiny odds and guarantee, the same whatever the mastery, and the coats caught. */
function variantLines(entry: BookEntry): string[] {
  const { shiny, coats } = VARIANTS;
  const left = Math.max(1, shiny.guarantee - entry.sinceShiny);
  const found = coats.filter((coat) => entry.coats.includes(coat.id)).map((coat) => coat.name);
  return [
    `Shiny: ${entry.shiny ? 'caught' : 'not yet'}   Blessed: ${entry.blessed ? 'caught' : 'not yet'}`,
    `Shiny is 1 in ${Math.round(1 / shiny.chance)}, and certain ${
      left === 1 ? 'on the next one' : `within ${left} more`
    }`,
    `Coats: ${found.length} of ${coats.length}${found.length > 0 ? `. ${found.join(', ')}` : ''}`,
  ];
}

/** The names of the listed ids, in the order of the game data. */
const namesOf = (all: readonly { id: string; name: string }[], ids: readonly string[]): string[] =>
  all.filter((entry) => ids.includes(entry.id)).map((entry) => entry.name);

const fruitNames = (ids: readonly string[]): string[] =>
  namesOf(ORCHARD.fruits, ids).map((name) => name.toLowerCase());

/**
 * What the book says of one caught species, line by line. What mastery has
 * not yet shown says how many catches will show it.
 */
export function entryLines(entry: BookEntry): string[] {
  const { reveal, mastery } = BOOK;
  const at = (tier: number) => (mastery[tier - 1] ?? 0).toLocaleString('en-GB');
  const lines = [
    `Caught ${entry.catches.toLocaleString('en-GB')}`,
    `Heaviest ${formatWeight(entry.heaviestGrams)}`,
    ...carriedWords(entry.fishId),
    `Giant: ${entry.giant ? 'caught' : 'not yet'}   Tiny: ${entry.tiny ? 'caught' : 'not yet'}`,
    ...variantLines(entry),
    entry.nextTier === undefined
      ? `Mastery ${entry.tier} of ${mastery.length}, the highest`
      : `Mastery ${entry.tier} of ${mastery.length}. Next at ${entry.nextTier.toLocaleString('en-GB')} caught`,
  ];
  const prefers = entry.prefers;
  if (prefers?.time && prefers.weather) {
    if (prefers.only) lines.push('Bites only while the Spirit Bell rings');
    if (prefers.under)
      lines.push(`Comes up only for fallen fruit: ${either(fruitNames(prefers.under), '')}`);
    lines.push(`Bites best: ${either(prefers.time, 'at any time')}`);
    lines.push(`In weather: ${either(namesOf(WEATHER.kinds, prefers.weather), 'any')}`);
  } else {
    lines.push(`When it bites best: shown at ${at(reveal.timeAndWeather)} caught`);
  }
  if (entry.outlines) {
    const names = PASSERS.outlines.filter(({ id }) => entry.outlines?.includes(id));
    const [first, ...more] = names.map(({ name }) => name);
    lines.push(`In the water it looks like ${either([first ?? '', ...more], '')}`);
  }
  if (prefers?.season && prefers.bait) {
    const liked = BAITS.filter((bait) => prefers.bait?.includes(bait.id)).map((bait) => bait.name);
    lines.push(`In season: ${either(namesOf(WEATHER.seasons, prefers.season), 'all year')}`);
    lines.push(`Likes: ${either(liked, 'no bait above another')}`);
  } else {
    lines.push(`Its season and bait: shown at ${at(reveal.seasonAndBait)} caught`);
  }
  if (entry.odds) {
    const area = AREAS.find(
      (place) => FISH.find((fish) => fish.id === entry.fishId)?.area === place.id,
    );
    const waters = entry.odds.map((row) => {
      const name =
        area?.habitats.find((habitat) => habitat.id === row.habitat)?.name ?? row.habitat;
      return `${name} ${percent(row.chance)}`;
    });
    const when = prefers?.only ? 'while it rings' : prefers?.under ? 'among its fruit' : 'now';
    lines.push(`Chance ${when}, with your gear: ${waters.join(', ')}`);
  } else {
    lines.push(`Exact odds: shown at ${at(reveal.odds)} caught`);
  }
  const { quickReel, sale, title } = BOOK;
  const rarity = FISH.find((fish) => fish.id === entry.fishId)?.rarity;
  if (rarity && quickReel.rarities.includes(rarity)) {
    lines.push(
      entry.tier >= quickReel.tier
        ? 'Quick-reel: lands at once, as a clean catch'
        : `Quick-reel: at ${at(quickReel.tier)} caught`,
    );
  }
  const more = `${Math.round((sale.multiplier - 1) * 100)}% more`;
  lines.push(
    entry.tier >= sale.tier ? `Sells for ${more}` : `Sells for ${more}: at ${at(sale.tier)} caught`,
  );
  if (entry.tier < title) lines.push(`Golden entry and a title: at ${at(title)} caught`);
  return lines;
}

/**
 * The collection book: a page for each area, with every fish of it as a
 * portrait, or as a dark silhouette until it is caught. Choosing a fish opens
 * its own page. Everything shown comes from the room: the browser is sent
 * only the species the player has caught, and only what their mastery shows.
 */
export class BookPanel {
  readonly element = document.createElement('div');
  private readonly panel = document.createElement('div');
  private readonly options: BookPanelOptions;
  private book: Map<string, BookEntry> | undefined;
  /** The title the room says the player wears. */
  private worn: string | undefined;
  /** The area whose page is open, or the boss. */
  private page: string = PAGES[0]?.id ?? 'lanternquay';

  /** The title worn now, by its id. */
  get title(): string | undefined {
    return this.worn;
  }
  private chosen: string | undefined;
  /** Which of the looks caught the chosen fish is shown in. */
  private look: FishVariant = {};
  /** Draws the aura on the page shown, as it is at a moment. */
  private moving: ((seconds: number, calm: boolean) => void) | undefined;

  constructor(options: BookPanelOptions) {
    this.options = options;
    this.element.id = 'book';
    this.element.className = 'screen';
    this.element.hidden = true;
    this.panel.className = 'panel';
    this.panel.setAttribute('role', 'dialog');
    this.panel.setAttribute('aria-label', 'Book');
    this.element.append(this.panel);
    // Keys pressed here are for the book, not for walking or fishing.
    for (const type of ['keydown', 'keyup'] as const) {
      this.element.addEventListener(type, (event) => {
        event.stopPropagation();
        if (type !== 'keydown' || event.key !== 'Escape') return;
        if (this.chosen) this.choose(undefined);
        else this.close();
      });
    }
  }

  get isOpen(): boolean {
    return !this.element.hidden;
  }

  /** The species the room has said are caught, for tests. */
  /** Whether a species is in the book. */
  has(fishId: string): boolean {
    return this.book?.has(fishId) === true;
  }

  get caught(): string[] {
    return [...(this.book?.keys() ?? [])];
  }

  /** The player's records, as the room last sent them. */
  get records(): BookEntry[] {
    return [...(this.book?.values() ?? [])];
  }

  /** Whether every fish of an area is in the book. */
  finished(area: AreaId): boolean {
    const page = FISH.filter((fish) => fish.area === area);
    return area !== GREAT_PAGE && page.length > 0 && page.every((fish) => this.book?.has(fish.id));
  }

  open(fishId?: string): void {
    this.chosen = fishId;
    this.look = {};
    const species = FISH.find((fish) => fish.id === fishId);
    if (species) this.page = species.area;
    this.element.hidden = false;
    this.options.refresh();
    this.render();
    this.panel.querySelector<HTMLButtonElement>('button')?.focus();
  }

  close(): void {
    if (this.element.hidden) return;
    this.element.hidden = true;
    this.options.closed?.();
  }

  toggle(): void {
    if (this.isOpen) this.close();
    else this.open();
  }

  /** The room's latest book. */
  update(message: BookMessage): void {
    this.book = new Map(message.entries.map((entry) => [entry.fishId, entry]));
    this.worn = message.title;
    if (!this.isOpen) return;
    // Rebuilding the page must not lose the button a keyboard was on.
    const focused = this.panel.contains(document.activeElement)
      ? document.activeElement?.textContent
      : undefined;
    this.render();
    if (!focused) return;
    const buttons = [...this.panel.querySelectorAll('button')];
    (buttons.find((button) => button.textContent === focused) ?? buttons[0])?.focus();
  }

  private choose(fishId: string | undefined): void {
    this.chosen = fishId;
    this.look = {};
    this.render();
    this.panel.querySelector<HTMLButtonElement>('button')?.focus();
  }

  /** Call every frame while the book is open: moves the aura of the fish shown, if it has one. */
  animate(seconds: number, calm: boolean): void {
    this.moving?.(seconds, calm);
  }

  private render(): void {
    this.moving = undefined;
    this.panel.replaceChildren();
    const title = document.createElement('h1');
    title.textContent = 'Book';
    this.panel.append(title);
    if (!this.book) {
      this.panel.append(this.text('Not connected to the game server.'));
      this.panel.append(this.actions(this.button('Close', () => this.close())));
      return;
    }
    const species = FISH.find((fish) => fish.id === this.chosen);
    if (species) this.renderFish(species);
    else this.renderPage();
  }

  private renderPage(): void {
    // A page that nobody is told of is there once one of its fish is in the book.
    const pages = PAGES.filter(
      ({ id }) =>
        !UNTOLD.includes(id) || FISH.some((fish) => fish.area === id && this.book?.has(fish.id)),
    );
    if (pages.length > 1) {
      const tabs = document.createElement('div');
      tabs.className = 'tabs';
      tabs.setAttribute('role', 'tablist');
      for (const area of [...pages, ...BOSSES]) {
        const tab = this.button(area.name, () => {
          this.page = area.id;
          this.render();
        });
        tab.setAttribute('role', 'tab');
        tab.setAttribute('aria-selected', String(area.id === this.page));
        tabs.append(tab);
      }
      this.panel.append(tabs);
    }
    const boss = BOSSES.find((entry) => entry.id === this.page);
    if (boss) {
      this.renderBoss(boss);
      return;
    }
    const area = PAGES.find((entry) => entry.id === this.page);
    const fish = FISH.filter((entry) => entry.area === this.page);
    const caught = fish.filter((entry) => this.book?.has(entry.id)).length;
    const heading = document.createElement('div');
    heading.className = 'page-heading';
    heading.append(
      this.text(`${area?.name ?? ''}   ${caught} of ${fish.length} caught`, 'summary'),
    );
    if (area && this.finished(area.id)) {
      // Said in words, not by colour alone.
      const stamp = document.createElement('span');
      stamp.className = 'stamp';
      stamp.textContent = 'Finished';
      heading.append(stamp);
    }
    this.panel.append(heading);

    const grid = document.createElement('div');
    grid.className = 'fish-grid';
    for (const species of fish) {
      const entry = this.book?.get(species.id);
      const cell = document.createElement('button');
      cell.type = 'button';
      const golden = entry !== undefined && entry.tier >= BOOK.title;
      cell.className = `fish${entry ? ' caught' : ''}${golden ? ' golden' : ''}`;
      const name = entry ? species.name : 'Not yet caught';
      const said = entry ? `${name}, caught ${entry.catches}` : name;
      cell.setAttribute('aria-label', golden ? `${said}, golden entry` : said);
      cell.append(this.portrait(species, Boolean(entry), 1));
      const label = document.createElement('span');
      label.textContent = entry ? species.name : '???';
      if (entry && !golden) label.dataset.rarity = species.rarity;
      cell.append(label);
      cell.addEventListener('click', () => this.choose(species.id));
      grid.append(cell);
    }
    this.panel.append(grid);
    this.panel.append(
      this.actions(
        this.button('Fullest books', () => this.options.fullest()),
        this.button('Close', () => this.close()),
      ),
    );
  }

  /** A great boss has a page to itself. */
  private renderBoss(boss: Boss): void {
    const record = this.options.bosses?.().find((one) => one.boss === boss.id);
    const met = record !== undefined && record.wins > 0;
    const picture = bossPicture(
      met,
      window.devicePixelRatio >= 2 ? 10 : 5,
      window.devicePixelRatio,
    );
    picture.classList.add('big');
    this.panel.append(picture);
    this.panel.append(this.text(met ? boss.title : 'Not yet beaten', 'fish-name'));
    this.panel.append(this.text('Primordial', 'label'));
    const lines = document.createElement('div');
    lines.className = 'fish-lines';
    for (const words of bossLines(boss, record, this.options.partsHeld?.(boss.shard.id)))
      lines.append(this.text(words));
    this.panel.append(lines, this.actions(this.button('Close', () => this.close())));
  }

  private renderFish(species: FishSpecies): void {
    const entry = this.book?.get(species.id);
    const rarity = RARITIES.find((entry) => entry.id === species.rarity)?.name ?? '';
    const scale = window.innerWidth >= PORTRAIT_WIDTH * BIG_SCALE + 80 ? BIG_SCALE : 1;
    const aura = entry && auraOf(this.look, wonderOf(species.id)?.wonder);
    const picture = aura
      ? this.surrounded(species, aura, scale)
      : this.portrait(species, Boolean(entry), scale, this.look);
    picture.classList.add('big');
    const golden = entry !== undefined && entry.tier >= BOOK.title;
    if (golden) picture.classList.add('golden');
    this.panel.append(picture);
    const heading = this.text(entry ? species.name : 'Not yet caught', 'fish-name');
    if (entry) heading.dataset.rarity = species.rarity;
    this.panel.append(heading);
    // Said in words, not by colour alone.
    this.panel.append(
      rate(this.text(golden ? `${rarity}, golden entry` : rarity, 'label'), species.rarity),
    );
    if (golden) this.panel.append(this.titleRow(species));
    if (entry) {
      const looks = looksCaught(entry);
      if (looks.length > 1) this.panel.append(this.lookRow(looks));
      const lines = document.createElement('div');
      lines.className = 'fish-lines';
      const great = this.great(species);
      const own = entryLines(entry);
      // A great fish has a page of its own to read, and nothing to say of hours, baits and odds.
      const rest = great.length > 0 ? own.filter((words) => !OF_WATERS.test(words)) : own;
      for (const words of [...great, ...rest]) lines.append(this.text(words));
      this.panel.append(lines);
    } else {
      this.panel.append(this.text(species.hint, 'hint'));
      for (const words of this.great(species)) this.panel.append(this.text(words, 'label'));
    }
    this.panel.append(
      this.actions(
        this.button('Back', () => this.choose(undefined)),
        ...(entry ? [this.button('Records', () => this.options.records(species.id))] : []),
        this.button('Close', () => this.close()),
      ),
    );
  }

  /** What there is to say of a great fish besides: when one was met, with how many, and what is still to come of it. */
  private great(species: FishSpecies): string[] {
    const hunt = huntOfFish(species.id);
    if (!hunt) return [];
    return huntLines(
      hunt,
      this.options.hunts?.().find((record) => record.hunt === hunt.id),
    );
  }

  /** A button for each look the player has caught it in, to see it so again. */
  private lookRow(looks: readonly FishVariant[]): HTMLDivElement {
    const row = document.createElement('div');
    row.className = 'look-row';
    const shown = JSON.stringify(this.look);
    for (const look of looks) {
      const words = variantWords(look, VARIANTS).join(' ') || 'Plain';
      const button = this.button(words, () => {
        this.look = look;
        this.render();
        const buttons = [...this.panel.querySelectorAll('button')];
        buttons.find((entry) => entry.textContent === words)?.focus();
      });
      button.setAttribute('aria-pressed', String(JSON.stringify(look) === shown));
      row.append(button);
    }
    return row;
  }

  /** The title a golden entry gives, and a button to wear it or take it off. */
  private titleRow(species: FishSpecies): HTMLDivElement {
    const title = masterTitle(species.id);
    const worn = this.worn === title;
    const row = document.createElement('div');
    row.className = 'title-row';
    row.append(
      this.text(titleWords(title, { fish: FISH, titles: TITLES }) ?? '', 'title-words'),
      this.button(worn ? 'Take off' : 'Wear title', () => this.options.wear(worn ? null : title)),
    );
    return row;
  }

  /** A canvas that shows the species in the look chosen, inside its aura. `animate` moves it. */
  private surrounded(species: FishSpecies, aura: Aura, scale: number): HTMLCanvasElement {
    const canvas = document.createElement('canvas');
    const picture = new AuraPicture(aura);
    canvas.width = picture.width;
    canvas.height = picture.height;
    canvas.style.width = `${picture.width * scale}px`;
    canvas.style.height = `${picture.height * scale}px`;
    canvas.setAttribute('aria-hidden', 'true');
    const context = canvas.getContext('2d');
    void this.options.portrait(species, this.look).then((image) => {
      // By the time it is drawn, another fish or look may have been chosen.
      if (!image || !context || !canvas.isConnected) return;
      this.moving = (seconds, calm) => {
        const drawn = picture.draw(image, seconds, calm);
        if (drawn) context.putImageData(drawn, 0, 0);
      };
    });
    return canvas;
  }

  /** A canvas that shows the species' portrait, or its silhouette, once it is drawn. */
  private portrait(
    species: FishSpecies,
    caught: boolean,
    scale: number,
    look: FishVariant = {},
  ): HTMLCanvasElement {
    const canvas = document.createElement('canvas');
    canvas.width = PORTRAIT_WIDTH;
    canvas.height = PORTRAIT_HEIGHT;
    canvas.style.width = `${PORTRAIT_WIDTH * scale}px`;
    canvas.style.height = `${PORTRAIT_HEIGHT * scale}px`;
    canvas.setAttribute('aria-hidden', 'true');
    void this.options.portrait(species, look).then((image) => {
      const context = canvas.getContext('2d');
      if (!image || !context) return;
      const shown = caught
        ? image
        : new ImageData(
            silhouette(image.data, image.width, image.height, SHADOW_BODY, SHADOW_RIM),
            image.width,
            image.height,
          );
      context.putImageData(shown, 0, 0);
    });
    return canvas;
  }

  private text(words: string, className?: string): HTMLParagraphElement {
    const element = document.createElement('p');
    element.textContent = words;
    if (className) element.className = className;
    return element;
  }

  private button(label: string, press: () => void): HTMLButtonElement {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    button.addEventListener('click', press);
    return button;
  }

  private actions(...buttons: HTMLButtonElement[]): HTMLDivElement {
    const row = document.createElement('div');
    row.className = 'actions';
    row.append(...buttons);
    return row;
  }
}
