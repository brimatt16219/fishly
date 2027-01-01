import { placeAt } from '@fishly/shared';
import { blank, type Sprite } from '../ui/pixelArt';
import type { MinimapChoice } from '../ui/settings';
import { paintAll } from './colours';
import { GroundSheet, type Grounds } from './ground';
import type { MapMark, MapMarks } from './MapMarks';
import { ARROW_WAYS, putArrow, putMark, putNorth } from './signs';
import { facingOn, type MapView, northOn, onMap, type Spot, toRim, turnStep, viewOn } from './view';

/** How many pixels it has each way, and to a metre ashore and aboard, where one looks farther. On a phone a pixel is smaller, and so is the map. */
const SIZES = {
  desktop: { across: 105, ashore: 3, aboard: 1.2 },
  phone: { across: 77, ashore: 2.2, aboard: 0.9 },
} as const;
/** The ground is drawn so many pixels beyond its rim, so that a few steps draw nothing anew. */
const MARGIN = 24;
/** What leads the way stands so far in from the rim, and the N. */
const RIM = 7;
const NORTH_RIM = 6;
/** As high as the highest of those signs. */
const TALL = 12;
/** Marks are asked for so often, in seconds. The ground and the arrow go with every step. */
const MARKS_EVERY = 0.25;
/** A turned ground is a new drawing: no more than one in so many seconds. */
const TURN_EVERY = 0.04;
/** Traps nearer than this many pixels to one another are one mark. */
const TOGETHER = 8;

export interface MiniMapNow extends Spot {
  facing: number;
  /** How far the camera has gone round, in radians. */
  yaw: number;
  isAboard: boolean;
}

/** What the small map shows of a place under the ground, where the sea chart would show open sea. */
export interface UnderMap {
  covers(x: number, z: number): boolean;
  nameAt(x: number, z: number): string;
  /** The picture changes when this does. */
  keyAt(x: number, z: number, across: number): string;
  paint(image: ImageData, x: number, z: number): void;
}

/**
 * The small map under the buttons at the top right. It is painted only when something on it has
 * moved by a whole pixel or the view has turned by a step, and its ground is drawn afresh only at
 * the edge of what is there. A turned map is drawn turned: no picture is ever turned.
 */
export class MiniMap {
  readonly element = document.createElement('div');
  way: MinimapChoice = 'turns';
  /** Set once: the caves that have a chart of their own. */
  under: UnderMap | undefined;
  /** Where it is on the screen, in CSS pixels, while it is shown. */
  box: { left: number; right: number; top: number; bottom: number } | undefined;
  /** How often it was painted, for measuring. */
  paints = 0;
  private readonly button = document.createElement('button');
  private readonly canvas = document.createElement('canvas');
  private readonly name = document.createElement('p');
  private readonly ground: GroundSheet;
  private image: ImageData | undefined;
  private picture: Sprite = blank(1, 1);
  private marks: readonly MapMark[] = [];
  private marksAt = Number.NEGATIVE_INFINITY;
  private turn = 0;
  private turnedAt = Number.NEGATIVE_INFINITY;
  private shown = '';
  private version = -1;
  private size: (typeof SIZES)[keyof typeof SIZES] = SIZES.desktop;

  constructor(
    grounds: Grounds,
    private readonly all: MapMarks,
    open: () => void,
  ) {
    this.ground = new GroundSheet(grounds, MARGIN);
    this.element.id = 'minimap';
    this.element.hidden = true;
    this.button.type = 'button';
    this.button.setAttribute('aria-label', 'Open the map');
    this.button.title = 'Map (M)';
    this.canvas.setAttribute('aria-hidden', 'true');
    this.button.append(this.canvas);
    this.button.addEventListener('click', () => {
      // The keys go back to walking.
      this.button.blur();
      open();
    });
    this.element.append(this.button, this.name);
  }

  /** Every pixel is `pixel` screen pixels. */
  setPixel(isPhone: boolean, pixel: number, devicePixelRatio: number): void {
    this.size = isPhone ? SIZES.phone : SIZES.desktop;
    const { across } = this.size;
    const { canvas } = this;
    canvas.width = across;
    canvas.height = across;
    canvas.style.width = `${(across * pixel) / devicePixelRatio}px`;
    canvas.style.height = canvas.style.width;
    this.image = new ImageData(across, across);
    this.picture = blank(across, across);
    this.name.hidden = isPhone;
    this.shown = '';
  }

  /** Call every frame, with nothing while it must be out of the way. `seconds` is the page's clock. */
  update(now: MiniMapNow | undefined, seconds: number): void {
    const isHidden = now === undefined || this.way === 'none';
    if (this.element.hidden !== isHidden) this.element.hidden = isHidden;
    if (!now || isHidden || !this.image) {
      this.box = undefined;
      return;
    }
    if (this.under?.covers(now.x, now.z)) {
      this.showUnder(this.under, now, this.image, seconds);
      return;
    }
    const { all } = this;
    if (this.version !== all.version) {
      this.version = all.version;
      this.ground.clear();
      this.shown = '';
    }
    const { across } = this.size;
    const scale = this.size[now.isAboard ? 'aboard' : 'ashore'];
    if (seconds - this.marksAt >= MARKS_EVERY || seconds < this.marksAt) {
      this.marksAt = seconds;
      this.marks = all
        .list(now, { near: true, apart: TOGETHER / scale })
        .filter(({ sign, leads }) => sign || leads)
        .sort((a, b) => a.rank - b.rank);
      this.writeName(now);
      // Asked for here and not every frame, as the browser may have to lay the page out for it.
      const { left, right, top, bottom } = this.element.getBoundingClientRect();
      this.box = { left, right, top, bottom };
    }
    const turn = this.turnFor(now.yaw, seconds);
    const view = viewOn(now, { width: across, height: across, scale, turn });
    const way = facingOn(now.facing, turn, ARROW_WAYS);
    const placed = this.placed(view);
    let key = `${view.left} ${view.top} ${turn} ${way}`;
    for (const { mark, x, y } of placed) key += ` ${mark.id} ${x} ${y}`;
    if (key === this.shown) return;
    this.shown = key;
    this.paint(view, placed, way);
  }

  private showUnder(under: UnderMap, { x, z }: Spot, image: ImageData, seconds: number): void {
    if (seconds - this.marksAt >= MARKS_EVERY || seconds < this.marksAt) {
      this.marksAt = seconds;
      const { left, right, top, bottom } = this.element.getBoundingClientRect();
      this.box = { left, right, top, bottom };
      const words = under.nameAt(x, z);
      if (this.name.textContent !== words) this.name.textContent = words;
    }
    const key = under.keyAt(x, z, this.size.across);
    if (key === this.shown) return;
    this.shown = key;
    under.paint(image, x, z);
    this.canvas.getContext('2d')?.putImageData(image, 0, 0);
    this.paints++;
  }

  /** The step of the turn. While the view goes round, the ground is drawn anew only so often. */
  private turnFor(yaw: number, seconds: number): number {
    const turn = this.way === 'north' ? 0 : turnStep(yaw);
    const since = seconds - this.turnedAt;
    if (turn !== this.turn && (since >= TURN_EVERY || since < 0)) {
      this.turn = turn;
      this.turnedAt = seconds;
    }
    return this.turn;
  }

  /** The marks in sight, and at the rim those that lead somewhere out of it. */
  private placed(view: MapView): { mark: MapMark; x: number; y: number }[] {
    const reach = RIM;
    return this.marks.flatMap((mark) => {
      const at = onMap(view, mark);
      if (mark.leads) {
        const { x, y } = toRim(view, at, reach);
        // Its sign stands on its foot: at the top it would be cut.
        return [{ mark, x, y: Math.max(TALL, y) }];
      }
      const isIn =
        at.x > -reach && at.y > -reach && at.x < view.width + reach && at.y < view.height + reach;
      return isIn ? [{ mark, ...at }] : [];
    });
  }

  private paint(view: MapView, placed: ReturnType<MiniMap['placed']>, way: number): void {
    const { picture, image } = this;
    this.ground.into(picture, view);
    for (const { mark, ...at } of placed) {
      if (mark.sign) putMark(picture, mark.sign, at, { ...(mark.left && { left: true }) });
      // What is followed and has no sign, such as an island, has that of a quest's end.
      else putMark(picture, { of: 'small', sign: 'goal' }, at);
    }
    putNorth(picture, northOn(view, NORTH_RIM));
    putArrow(picture, { x: view.width >> 1, y: view.height >> 1 }, way);
    const context = this.canvas.getContext('2d');
    if (context && image) paintAll(context, image, picture.cells);
    this.paints++;
  }

  private writeName({ x, z }: Spot): void {
    const place = placeAt(this.all.sources.sea, x, z);
    const words = place && this.all.known(place) !== 'unheard' ? place.name : '';
    if (this.name.textContent !== words) this.name.textContent = words;
  }
}
