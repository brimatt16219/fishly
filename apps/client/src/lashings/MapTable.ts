import { ENOUGH } from '@fishly/content';
import type { GrabRequest, GrabStanding } from '@fishly/shared';
import type { GoldStanding } from '../smallPlaces/EnoughShow';
import { missingCorners } from '../smallPlaces/enough';
import type { Kept } from '../ui/GameWindow';
import { type ListPage, ListPanel } from '../ui/ListPanel';
import { blank } from '../ui/pixelArt';
import { cornerPicture, GOLD_SHEET, type MapSheet, PLAIN_SHEET, wholeMap } from './mapPaper';
import { showInks } from './trayPicture';

export interface Lying {
  corner: number;
  /** Quarters to the right. */
  turns: number;
}

/** Whether every corner lies in its own place and the right way up. */
export const liesRight = (table: readonly (Lying | undefined)[]): boolean =>
  table.every((one, i) => one?.corner === i && one.turns === 0);

/** With the corner of one place a quarter further round. */
export const turned = (
  table: readonly (Lying | undefined)[],
  place: number,
): (Lying | undefined)[] =>
  table.map((one, i) => (one && i === place ? { ...one, turns: (one.turns + 1) % 4 } : one));

/** With what lies in two places changed over. */
export const swapped = (
  table: readonly (Lying | undefined)[],
  from: number,
  to: number,
): (Lying | undefined)[] =>
  table.map((one, i) => (i === from ? table[to] : i === to ? table[from] : one));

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
  /** All five corners of the map to Enough lie right. */
  layGold: () => void;
  play: (effect: 'page' | 'stoneTurn' | 'stoneRight') => void;
}

/**
 * Captain Maybury's table, on which the corners of a map are laid together. A touch takes a
 * corner up and a second turns it; a touch on another place lays it there. Once all lie right,
 * the room says where the map leads. Whoever has a corner of the gold map, which has five,
 * finds that on the other half of the table.
 */
export class MapTable extends ListPanel {
  private readonly maps = { plain: wholeMap(PLAIN_SHEET), gold: wholeMap(GOLD_SHEET) };
  private standing: GrabStanding = { hauls: 0, corners: [], chests: 0 };
  private gold: GoldStanding = { corners: [], laid: false };
  private isGold = false;
  private table: (Lying | undefined)[] = [];
  private inHand: number | undefined;
  private isLaid = false;
  /** Which of the clues to the missing corners is read now. */
  private clue = 0;

  constructor(private readonly options: MapTableOptions) {
    super('map-table', 'half');
  }

  protected override get page(): string {
    return this.isGold ? 'gold' : 'table';
  }

  protected override get purse(): number {
    return 0;
  }

  protected override get kept(): Kept {
    return { line: true };
  }

  private get sheet(): MapSheet {
    return this.isGold ? GOLD_SHEET : PLAIN_SHEET;
  }

  /** The corners in hand of the map on the table, by their places on it. */
  private get corners(): readonly number[] {
    if (!this.isGold) return this.standing.corners;
    return ENOUGH.corners.flatMap(({ id }, i) => (this.gold.corners.includes(id) ? [i] : []));
  }

  /** The map on the table is whole for good, and nothing on it can be moved. */
  private get isWhole(): boolean {
    return this.isGold ? this.gold.laid : this.standing.map !== undefined;
  }

  set(standing: GrabStanding): void {
    this.standing = standing;
    if (standing.map && !this.isGold) this.isLaid = false;
    this.refresh();
  }

  setGold(gold: GoldStanding): void {
    const isNew = gold.corners.length !== this.gold.corners.length;
    this.gold = gold;
    if (this.isGold && gold.laid) this.isLaid = false;
    if (this.isGold && isNew) this.spread();
    this.refresh();
  }

  /** The room would not have it laid: it may be tried again. */
  refused(): void {
    this.isLaid = false;
  }

  /** Opens it, on the gold map if that is whole and has not been laid. */
  open(): void {
    const isDue = !this.gold.laid && this.gold.corners.length === ENOUGH.corners.length;
    this.turnTo(isDue);
    this.show();
  }

  private turnTo(isGold: boolean): void {
    this.isGold = isGold;
    this.spread();
  }

  private spread(): void {
    this.inHand = undefined;
    this.isLaid = false;
    this.table = scatter(this.corners, this.sheet.places.length, Math.random);
  }

  private touch(place: number): void {
    if (this.isLaid || this.isWhole) return;
    const { inHand } = this;
    if (inHand === undefined) {
      if (!this.table[place]) {
        // A gap in the gold map has something to say about what belongs there.
        this.clue += 1;
        this.render();
        return;
      }
      this.inHand = place;
      this.options.play('page');
    } else if (inHand === place) {
      this.table = turned(this.table, place);
      this.options.play('stoneTurn');
    } else {
      // Laid there, it is out of the hand, so that another can be taken up and turned.
      this.table = swapped(this.table, inHand, place);
      this.inHand = undefined;
      this.options.play('page');
    }
    if (liesRight(this.table)) {
      this.isLaid = true;
      this.inHand = undefined;
      this.options.play('stoneRight');
      if (this.isGold) this.options.layGold();
      else this.options.request({ type: 'lay' });
    }
    this.render();
  }

  protected override draw(): ListPage {
    const { places } = this.sheet;
    const table = this.isWhole ? places.map((_, i) => ({ corner: i, turns: 0 })) : this.table;
    const board = document.createElement('div');
    board.className = 'map-board';
    board.classList.toggle('five', this.isGold);
    board.append(...places.map((_, place) => this.placeOf(table[place], place)));
    const turn = (): void => {
      this.turnTo(!this.isGold);
      this.fromTop();
      this.render();
    };
    // The other half of the table is there only for whoever has something to lay on it.
    const other = this.button(this.isGold ? 'The other maps' : 'The gold map', turn);
    const hasGold = this.gold.corners.length > 0 || this.gold.laid;
    return {
      title: 'The map table',
      ...(this.isGold ? this.goldWords(board) : { body: [board], ...this.plainWords() }),
      foot: [...(hasGold ? [other] : []), this.closing()],
    };
  }

  private plainWords(): Pick<ListPage, 'line' | 'hint'> {
    const { map, corners, rest } = this.standing;
    const count = PLAIN_SHEET.places.length;
    const lacking = count - corners.length;
    const hours = Math.ceil((rest ?? 0) / 60);
    const line = map
      ? `To ${map.name}`
      : lacking === count
        ? 'Not one corner of a map yet'
        : lacking > 0
          ? `${corners.length} of ${count} corners`
          : 'All four corners';
    const hint = map
      ? map.atSea
        ? 'The cross is on your chart. Sail there, and let the grab down.'
        : 'The cross is on your chart. Go there, and dig.'
      : rest !== undefined
        ? `No corner comes up for ${hours === 1 ? 'another hour' : `another ${hours} hours`}. Even the Dregs run out of maps.`
        : lacking > 0
          ? 'The grabs of Lashings bring them up, among other things.'
          : 'Touch a corner to take it up, and again to turn it. Touch another place to lay it there.';
    return { line, hint };
  }

  /** One clue at a time: a touch on a gap reads the next. */
  private goldWords(board: HTMLElement): Pick<ListPage, 'line' | 'hint' | 'body'> {
    const body = [board];
    const { corners, laid } = this.gold;
    const count = ENOUGH.corners.length;
    const missing = missingCorners(corners);
    const next = missing[this.clue % Math.max(1, missing.length)];
    if (laid)
      return { body, line: 'To Enough', hint: 'The haze is on your chart. Show it the map.' };
    if (!next) {
      const hint =
        'Touch a corner to take it up, and again to turn it. Touch another place to lay it there.';
      return { body, line: 'All five corners', hint };
    }
    return {
      body: [this.clueText(next.clue), board],
      line: `${corners.length} of ${count} corners, in gold`,
      hint: missing.length > 1 ? 'Touch a gap for another clue.' : '',
    };
  }

  /** Above the board, where a phone shows it whole, and as tall for a short clue as for a long one. */
  private clueText(clue: string): HTMLElement {
    const text = this.text(clue);
    text.classList.add('map-clue');
    return text;
  }

  private placeOf(lying: Lying | undefined, place: number): HTMLButtonElement {
    const { sheet } = this;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'map-place';
    const isUp = this.inHand === place;
    button.classList.toggle('taken', isUp);
    button.setAttribute('aria-pressed', `${isUp}`);
    const what = lying ? `a corner, turned by ${lying.turns} quarters` : 'nothing';
    button.setAttribute('aria-label', `The ${sheet.places[place]} place: ${what}`);
    button.addEventListener('click', () => this.touch(place));
    const canvas = document.createElement('canvas');
    const map = this.isGold ? this.maps.gold : this.maps.plain;
    const picture = lying
      ? cornerPicture(map, sheet, lying.corner, lying.turns)
      : blank(sheet.side, sheet.side);
    showInks(canvas, picture, sheet.colors, 3);
    button.append(canvas);
    return button;
  }
}
