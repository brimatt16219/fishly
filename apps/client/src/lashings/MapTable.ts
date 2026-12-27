import type { GrabRequest, GrabStanding } from '@fishly/shared';
import type { Kept } from '../ui/GameWindow';
import { type ListPage, ListPanel } from '../ui/ListPanel';
import { blank, fill, type Sprite } from '../ui/pixelArt';
import { PAPER, showInks } from './trayPicture';

/** Interface pixels along a corner of the map. Two of them make the map. */
const SIDE = 40;
const ALL = SIDE * 2;
const [SHEET, WORN, INK, SEA, LAND, RED] = [1, 2, 3, 4, 5, 6] as const;

/** The land on it: heaps of round islands, by their middles and how wide they are. */
const ISLES = [
  [20, 18, 13],
  [31, 26, 9],
  [61, 20, 10],
  [16, 58, 9],
  [57, 57, 15],
  [68, 48, 8],
] as const;
const WAY = [
  [24, 22],
  [38, 34],
  [30, 46],
  [40, 52],
  [54, 60],
] as const;

/** The whole map, which is the same for everybody: only its cross knows where it leads, and that is on the chart. */
function wholeMap(): Sprite {
  const map = blank(ALL, ALL);
  for (let y = 0; y < ALL; y++) {
    for (let x = 0; x < ALL; x++) {
      const on = (more: number): boolean =>
        ISLES.some(([ix, iy, wide]) => (x - ix) ** 2 + (y - iy) ** 2 < (wide + more) ** 2 / 1.4);
      const isWorn = (x * 7 + y * 13) % 41 === 0;
      fill(map, x, y, 1, 1, on(0) ? LAND : on(1.6) ? INK : on(5) ? SEA : isWorn ? WORN : SHEET);
    }
  }
  // The way there, in dashes, from one leg to the next.
  let count = 0;
  for (let i = 1; i < WAY.length; i++) {
    const [[x0, y0], [x1, y1]] = [WAY[i - 1] ?? WAY[0], WAY[i] ?? WAY[0]];
    const many = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let k = 0; k < many; k++) {
      if (count++ % 5 > 2) continue;
      const [x, y] = [x0 + ((x1 - x0) * k) / many, y0 + ((y1 - y0) * k) / many];
      fill(map, Math.round(x), Math.round(y), 2, 2, INK);
    }
  }
  for (let i = -4; i <= 4; i++) {
    fill(map, 56 + i, 62 + i, 2, 2, RED);
    fill(map, 56 + i, 62 - i, 2, 2, RED);
  }
  // Which way is up: an arrow in the corner that has room for one.
  for (let i = 0; i < 5; i++) fill(map, 70 - i, 4 + i, 1 + i * 2, 1, INK);
  fill(map, 69, 9, 3, 7, INK);
  return map;
}

/** One corner of it, turned by so many quarters: pixel by pixel, so that none falls between two. */
export function cornerPicture(map: Sprite, corner: number, turns: number): Sprite {
  const piece = blank(SIDE, SIDE);
  const [left, top] = [(corner % 2) * SIDE, Math.floor(corner / 2) * SIDE];
  for (let y = 0; y < SIDE; y++) {
    for (let x = 0; x < SIDE; x++) {
      let [fx, fy] = [x, y];
      for (let i = 0; i < turns; i++) [fx, fy] = [fy, SIDE - 1 - fx];
      piece.cells[y * SIDE + x] = map.cells[(top + fy) * ALL + left + fx] ?? 0;
    }
  }
  return piece;
}

export interface Lying {
  corner: number;
  /** Quarters to the right. */
  turns: number;
}

/** Whether every corner lies in its own place and the right way up. */
export const liesRight = (table: readonly (Lying | undefined)[]): boolean =>
  table.every((one, i) => one?.corner === i && one.turns === 0);

/** How the corners lie as they fall on the table: never right already. */
export function scatter(
  corners: readonly number[],
  count: number,
  random: () => number,
): (Lying | undefined)[] {
  const table: (Lying | undefined)[] = Array.from({ length: count }, () => undefined);
  const free = Array.from({ length: count }, (_, i) => i);
  for (const corner of corners) {
    const [place = 0] = free.splice(Math.floor(random() * free.length), 1);
    table[place] = { corner, turns: 1 + Math.floor(random() * 3) };
  }
  return table;
}

export interface MapTableOptions {
  request: (request: GrabRequest) => void;
  play: (effect: 'page' | 'stoneTurn' | 'stoneRight') => void;
}

const PLACES = ['top left', 'top right', 'bottom left', 'bottom right'];

/**
 * Captain Maybury's table, on which the corners of a map are laid together. A touch takes a
 * corner up and a second turns it; a touch on another place lays it there. Once all lie right,
 * the room says where the map leads.
 */
export class MapTable extends ListPanel {
  private readonly map = wholeMap();
  private standing: GrabStanding = { hauls: 0, corners: [], chests: 0 };
  private table: (Lying | undefined)[] = [];
  private inHand: number | undefined;
  private isLaid = false;

  constructor(private readonly options: MapTableOptions) {
    super('map-table', 'half');
  }

  protected override get page(): string {
    return 'table';
  }

  protected override get purse(): number {
    return 0;
  }

  protected override get kept(): Kept {
    return { line: true };
  }

  set(standing: GrabStanding): void {
    this.standing = standing;
    if (standing.map) this.isLaid = false;
    this.refresh();
  }

  /** The room would not have it laid: it may be tried again. */
  refused(): void {
    this.isLaid = false;
  }

  open(): void {
    this.inHand = undefined;
    this.isLaid = false;
    this.table = scatter(this.standing.corners, PLACES.length, Math.random);
    this.show();
  }

  private touch(place: number): void {
    if (this.isLaid || this.standing.map) return;
    const { inHand } = this;
    if (inHand === undefined) {
      if (!this.table[place]) return;
      this.inHand = place;
      this.options.play('page');
    } else if (inHand === place) {
      const lying = this.table[place];
      if (lying) this.table[place] = { ...lying, turns: (lying.turns + 1) % 4 };
      this.options.play('stoneTurn');
    } else {
      const moved = this.table[inHand];
      this.table[inHand] = this.table[place];
      this.table[place] = moved;
      this.inHand = place;
      this.options.play('page');
    }
    if (liesRight(this.table)) {
      this.isLaid = true;
      this.inHand = undefined;
      this.options.play('stoneRight');
      this.options.request({ type: 'lay' });
    }
    this.render();
  }

  protected override draw(): ListPage {
    const { map, corners, rest } = this.standing;
    const count = PLACES.length;
    const lacking = count - corners.length;
    const table = map ? PLACES.map((_, i) => ({ corner: i, turns: 0 })) : this.table;
    const board = document.createElement('div');
    board.className = 'map-board';
    board.append(...PLACES.map((_, place) => this.placeOf(table[place], place)));
    const hours = Math.ceil((rest ?? 0) / 60);
    const line = map
      ? `It leads to ${map.name}`
      : lacking === count
        ? 'Not one corner of a map yet'
        : lacking > 0
          ? `${corners.length} of ${count} corners`
          : 'All four corners';
    const hint = map
      ? map.atSea
        ? 'The red cross is on your chart. Take your boat over it, and let the grab down.'
        : 'The red cross is on your chart. Go there, and dig.'
      : rest !== undefined
        ? `No corner comes up for ${hours === 1 ? 'another hour' : `another ${hours} hours`}. Even the Dregs run out of maps.`
        : lacking > 0
          ? 'The grabs of Lashings bring them up, among other things.'
          : 'Touch a corner to take it up, and again to turn it. Touch another place to lay it there.';
    return { title: 'The map table', line, body: [board], hint };
  }

  private placeOf(lying: Lying | undefined, place: number): HTMLButtonElement {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'map-place';
    const isUp = this.inHand === place;
    button.classList.toggle('taken', isUp);
    button.setAttribute('aria-pressed', `${isUp}`);
    const what = lying ? `a corner, turned by ${lying.turns} quarters` : 'nothing';
    button.setAttribute('aria-label', `The ${PLACES[place]} place: ${what}`);
    button.addEventListener('click', () => this.touch(place));
    const canvas = document.createElement('canvas');
    const empty = blank(SIDE, SIDE);
    const picture = lying ? cornerPicture(this.map, lying.corner, lying.turns) : empty;
    showInks(canvas, picture, PAPER, 3);
    button.append(canvas);
    return button;
  }
}
