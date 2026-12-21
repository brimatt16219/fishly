import { AREAS, type AreaId, BOOK, FISH, type FishSpecies, RARITIES } from '@fishly/content';
import type { BookEntry, BookMessage } from '@fishly/shared';
import { PORTRAIT_HEIGHT, PORTRAIT_WIDTH } from '../fish/FishPortraits';
import { type Rgb, silhouette } from '../fish/sprite';
import { formatWeight } from '../fishing/format';

export interface BookPanelOptions {
  /** Asks the room for the book again: the odds it shows are for now. */
  refresh: () => void;
  /** A still portrait of a species. */
  portrait: (species: FishSpecies) => Promise<ImageData | undefined>;
  closed?: () => void;
}

/** A fish not yet caught: its shape in the interface's darkest colour, rimmed darker still. */
const SHADOW_BODY: Rgb = [16, 32, 43];
const SHADOW_RIM: Rgb = [6, 12, 18];
/** The portrait on a fish's own page is drawn this many times over, where it fits. */
const BIG_SCALE = 2;

/** The areas that have fish: each is a page of the book. */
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
    `Giant: ${entry.giant ? 'caught' : 'not yet'}   Tiny: ${entry.tiny ? 'caught' : 'not yet'}`,
    entry.nextTier === undefined
      ? `Mastery ${entry.tier} of ${mastery.length}, the highest`
      : `Mastery ${entry.tier} of ${mastery.length}. Next at ${entry.nextTier.toLocaleString('en-GB')} caught`,
  ];
  const prefers = entry.prefers;
  if (prefers?.time && prefers.weather) {
    lines.push(`Bites best: ${either(prefers.time, 'at any time')}`);
    lines.push(`In weather: ${either(prefers.weather, 'any')}`);
  } else {
    lines.push(`When it bites best: shown at ${at(reveal.timeAndWeather)} caught`);
  }
  if (prefers?.season) lines.push(`In season: ${either(prefers.season, 'all year')}`);
  else lines.push(`Its season: shown at ${at(reveal.season)} caught`);
  if (entry.odds) {
    const area = AREAS.find(
      (place) => FISH.find((fish) => fish.id === entry.fishId)?.area === place.id,
    );
    const waters = entry.odds.map((row) => {
      const name =
        area?.habitats.find((habitat) => habitat.id === row.habitat)?.name ?? row.habitat;
      return `${name} ${percent(row.chance)}`;
    });
    lines.push(`Chance now, with your rod: ${waters.join(', ')}`);
  } else {
    lines.push(`Exact odds: shown at ${at(reveal.odds)} caught`);
  }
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
  private page: AreaId = PAGES[0]?.id ?? 'lanternquay';
  private chosen: string | undefined;

  constructor(options: BookPanelOptions) {
    this.options = options;
    this.element.id = 'book';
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
  get caught(): string[] {
    return [...(this.book?.keys() ?? [])];
  }

  /** Whether every fish of an area is in the book. */
  finished(area: AreaId): boolean {
    const page = FISH.filter((fish) => fish.area === area);
    return page.length > 0 && page.every((fish) => this.book?.has(fish.id));
  }

  open(fishId?: string): void {
    this.chosen = fishId;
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
    if (this.isOpen) this.render();
  }

  private choose(fishId: string | undefined): void {
    this.chosen = fishId;
    this.render();
    this.panel.querySelector<HTMLButtonElement>('button')?.focus();
  }

  private render(): void {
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
    if (PAGES.length > 1) {
      const tabs = document.createElement('div');
      tabs.className = 'tabs';
      tabs.setAttribute('role', 'tablist');
      for (const area of PAGES) {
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
    const area = PAGES.find((entry) => entry.id === this.page);
    const fish = FISH.filter((entry) => entry.area === this.page);
    const caught = fish.filter((entry) => this.book?.has(entry.id)).length;
    const heading = document.createElement('div');
    heading.className = 'page-heading';
    heading.append(
      this.text(`${area?.name ?? ''}   ${caught} of ${fish.length} caught`, 'summary'),
    );
    if (this.finished(this.page)) {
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
      cell.className = entry ? 'fish caught' : 'fish';
      const name = entry ? species.name : 'Not yet caught';
      cell.setAttribute('aria-label', entry ? `${name}, caught ${entry.catches}` : name);
      cell.append(this.portrait(species, Boolean(entry), 1));
      const label = document.createElement('span');
      label.textContent = entry ? species.name : '???';
      cell.append(label);
      cell.addEventListener('click', () => this.choose(species.id));
      grid.append(cell);
    }
    this.panel.append(grid);
    this.panel.append(this.actions(this.button('Close', () => this.close())));
  }

  private renderFish(species: FishSpecies): void {
    const entry = this.book?.get(species.id);
    const rarity = RARITIES.find((entry) => entry.id === species.rarity)?.name ?? '';
    const scale = window.innerWidth >= PORTRAIT_WIDTH * BIG_SCALE + 80 ? BIG_SCALE : 1;
    const picture = this.portrait(species, Boolean(entry), scale);
    picture.classList.add('big');
    this.panel.append(picture);
    this.panel.append(this.text(entry ? species.name : 'Not yet caught', 'fish-name'));
    this.panel.append(this.text(rarity, 'label'));
    if (entry) {
      const lines = document.createElement('div');
      lines.className = 'fish-lines';
      for (const words of entryLines(entry)) lines.append(this.text(words));
      this.panel.append(lines);
    } else {
      this.panel.append(this.text(species.hint, 'hint'));
    }
    this.panel.append(
      this.actions(
        this.button('Back', () => this.choose(undefined)),
        this.button('Close', () => this.close()),
      ),
    );
  }

  /** A canvas that shows the species' portrait, or its silhouette, once it is drawn. */
  private portrait(species: FishSpecies, caught: boolean, scale: number): HTMLCanvasElement {
    const canvas = document.createElement('canvas');
    canvas.width = PORTRAIT_WIDTH;
    canvas.height = PORTRAIT_HEIGHT;
    canvas.style.width = `${PORTRAIT_WIDTH * scale}px`;
    canvas.style.height = `${PORTRAIT_HEIGHT * scale}px`;
    canvas.setAttribute('aria-hidden', 'true');
    void this.options.portrait(species).then((image) => {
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
