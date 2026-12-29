import { MARK_PICTURES, type MarkPicture } from '@fishly/content';
import { placeAt } from '@fishly/shared';
import { bindings } from '../input/bindings';
import { MARK_KINDS, type MarkChoice } from '../map/choice';
import { MAP_COLORS, paintAll } from '../map/colours';
import { type Following, farAway } from '../map/Following';
import { GroundSheet, type Grounds } from '../map/ground';
import type { MapMark, MapMarks } from '../map/MapMarks';
import { ARROW_WAYS, kindSprite, putArrow, putMark } from '../map/signs';
import { type MapStep, mapSteps, nearestPlace, stepFor } from '../map/steps';
import { facingOn, type MapView, onMap, type Pixel, type Spot, spotAt, viewOn } from '../map/view';
import { type ButtonIcon, iconButton } from './buttonIcons';
import { GameWindow, type Kept, spriteCanvas } from './GameWindow';
import { blank, type Sprite } from './pixelArt';
import {
  CHART_COLORS,
  ChartSheet,
  type LandAt,
  onChart,
  putPlayer,
  putRose,
  seaBounds,
  signSprite,
  viewAt,
} from './seaChart';

export interface ChartPanelOptions {
  landAt: LandAt;
  marks: MapMarks;
  grounds: Grounds;
  choice: MarkChoice;
  following: Following;
}

type Standing = Spot & { facing: number };
/** A mark, and the pixel of the view it is on. */
type Shown = MapMark & { at: Pixel };

/** Traps nearer than this many pixels to one another are one mark. */
const TOGETHER = 9;
/** How far from a mark a press still means it, in CSS pixels: about half a thumb. */
const REACH = 26;
/** A finger that moves less than this, in CSS pixels, presses. */
const STILL = 7;
/** Two fingers so much farther apart, or nearer, are one step. */
const SPREAD = 1.35;
/** How far a wheel rolls for one step, and how soon it may take the next, in milliseconds. */
const ROLLED = 40;
const ROLL_REST = 110;
/** The compass stands so far in from the right, in CSS pixels, beside the buttons. */
const BESIDE = 58;
/** The ground of an island is drawn so many pixels beyond the window, to be dragged about. */
const MARGIN = 80;
/** The player themselves, among the marks. */
const YOU = 'you';

/**
 * The large map: the island the player is on, drawn from what it is built from, and wider out the
 * sea chart, with the places the player has landed on as they are and the rest as dark shapes.
 * It is dragged about, and nearer or wider by the wheel, two fingers or its buttons. A press says
 * the name of a mark and how far off it is, and a second one follows it.
 */
export class ChartPanel extends GameWindow {
  private readonly map = document.createElement('div');
  private readonly canvas = document.createElement('canvas');
  private readonly label = document.createElement('div');
  private readonly spoken = document.createElement('ul');
  /** The pictures to choose a mark from, over the chart while marks are being put. */
  private readonly strip = document.createElement('div');
  private readonly kinds = document.createElement('div');
  private readonly buttons: Readonly<Record<Exclude<ButtonIcon, 'shut'>, HTMLButtonElement>>;
  private marking: MarkPicture | undefined;
  private player: Standing | undefined;
  private step = 0;
  /** The middle of what is shown, in the sea, and the steps there are for a window of this size. */
  private middle: Spot = { x: 0, z: 0 };
  private steps: MapStep[] = [{ scale: 1 / 8, isNear: false }];
  private measured = '';
  private view: MapView = { left: 0, top: 0, width: 1, height: 1, scale: 1 / 8, turn: 0 };
  private readonly sheets = new Map<number, ChartSheet>();
  private readonly near: GroundSheet;
  /** The water and land of the view last shown, and all that was painted, to paint only what is new. */
  private ground: { key: string; sprite: Sprite } | undefined;
  private shown = '';
  private version = -1;
  private image: ImageData | undefined;
  private marks: Shown[] = [];
  /** The mark whose name is shown, by its id. */
  private named: string | undefined;
  private readonly fingers = new Map<number, Pixel>();
  private drag: { id: number; x: number; y: number; from: Spot; moved: boolean } | undefined;
  /** How far apart two fingers were at the last step. */
  private spread: number | undefined;
  private rolled = { by: 0, at: 0 };
  private pixel = 2;
  private devicePixelRatio = 1;

  constructor(private readonly options: ChartPanelOptions) {
    super('chart', 'whole');
    this.near = new GroundSheet(options.grounds, MARGIN);
    const { map, canvas, label, spoken, strip, kinds } = this;
    map.className = 'map';
    canvas.setAttribute('aria-hidden', 'true');
    label.className = 'at-place';
    label.setAttribute('role', 'status');
    label.hidden = true;
    label.addEventListener('click', () => this.follow());
    spoken.className = 'unseen';
    const button = (icon: ButtonIcon, name: string, press: () => void): HTMLButtonElement =>
      iconButton(icon, name, press);
    this.buttons = {
      plus: button('plus', 'Look closer', () => this.zoom(1)),
      minus: button('minus', 'Show more of the sea', () => this.zoom(-1)),
      me: button('me', 'Go to where I am', () => this.lookAt(this.player)),
      layers: button('layers', 'Choose what is shown', () => {
        kinds.hidden = !kinds.hidden;
        this.marking = undefined;
        this.drawStrip();
        this.drawKinds();
      }),
      pin: button('pin', 'Put marks of my own', () => {
        this.marking = this.marking ? undefined : MARK_PICTURES[0];
        kinds.hidden = true;
        this.drawStrip();
        this.drawKinds();
      }),
      isle: button('isle', 'The island', () => this.showIsle()),
      sea: button('sea', 'The whole sea', () => this.showSea()),
    };
    const { plus, minus, me, layers, pin, isle, sea } = this.buttons;
    pin.hidden = !options.marks.sources.own;
    const column = (className: string, ...of: HTMLElement[]): HTMLElement => {
      const box = document.createElement('div');
      box.className = className;
      box.append(...of);
      return box;
    };
    strip.className = 'own-marks';
    strip.hidden = true;
    kinds.className = 'kinds';
    kinds.hidden = true;
    const over = [
      column('nearness', plus, minus, me),
      column('shows', layers, pin),
      column('ways', isle, sea),
      strip,
      kinds,
      label,
    ];
    for (const one of over) {
      // A press on it is no press on the map under it.
      one.addEventListener('pointerdown', (event) => event.stopPropagation());
    }
    map.append(canvas, ...over, spoken);
    this.put({ title: 'Map', body: [map] });
    this.takePointer();
  }

  protected override get kept(): Kept {
    return { news: 0 };
  }

  /** M shuts it as it opened it, the arrows move it, plus and minus look closer or wider, Enter follows. */
  protected override key(event: KeyboardEvent): void {
    const { key } = event;
    const { width, height, scale } = this.view;
    const by = {
      ArrowLeft: [-width / 4, 0],
      ArrowRight: [width / 4, 0],
      ArrowUp: [0, -height / 4],
      ArrowDown: [0, height / 4],
    }[key];
    if (by) this.lookAt(this.moved((by[0] ?? 0) / scale, (by[1] ?? 0) / scale));
    else if (key === '+' || key === '=') this.zoom(1);
    else if (key === '-') this.zoom(-1);
    else if (key === 'Enter' && event.target === this.panel) this.follow();
    else if (key === 'Escape' || bindings.meant(event.code) === 'KeyM') this.close();
    else return;
    event.preventDefault();
  }

  setPixel(pixel: number, devicePixelRatio: number): void {
    this.pixel = pixel;
    this.devicePixelRatio = devicePixelRatio;
    this.measured = '';
  }

  /** The player's own marks have changed, or how many there may be. */
  ownChanged(): void {
    if (this.isOpen) this.drawStrip();
    this.again();
  }

  open(at: Standing): void {
    this.element.hidden = false;
    this.marking = undefined;
    this.kinds.hidden = true;
    this.drawStrip();
    this.drawKinds();
    this.player = at;
    this.named = undefined;
    this.measure();
    const place = placeAt(this.sea, at.x, at.z);
    if (place && this.options.marks.known(place) === 'landed') this.showPlace(place);
    else {
      this.step = Math.min(1, this.steps.length - 1);
      this.middle = { x: at.x, z: at.z };
      this.again();
    }
    this.speak();
    this.panel.focus({ preventScroll: true });
  }

  close(): void {
    this.element.hidden = true;
    this.drag = undefined;
    this.fingers.clear();
    this.spread = undefined;
  }

  /** Paints the map again when something on it has moved far enough to show. */
  update(at: Standing): void {
    if (!this.isOpen) return;
    this.player = at;
    this.measure();
    const { marks: all, following } = this.options;
    if (this.version !== all.version) {
      this.version = all.version;
      this.sheets.clear();
      this.near.clear();
      this.ground = undefined;
    }
    const { width, height } = this.view;
    const { scale, isNear } = this.now;
    this.view = isNear
      ? viewOn(this.middle, { width, height, scale, turn: 0 })
      : { ...viewAt(this.sea, this.middle, { width, height, metres: 1 / scale }), scale, turn: 0 };
    const listed = all.list(at, { near: isNear, apart: TOGETHER / scale });
    const you: MapMark = { id: YOU, x: at.x, z: at.z, name: 'You are here', away: 0, rank: 8 };
    this.marks = [...listed, you].map((mark) => ({ ...mark, at: this.pixelOf(mark) }));
    const { left, top } = this.view;
    const where = `${scale} ${left} ${top}`;
    const way = facingOn(at.facing, 0, ARROW_WAYS);
    const signs = this.marks.map(({ id, at: { x, y } }) => `${id} ${x} ${y}`);
    const isFollowed = this.named !== undefined && following.is(this.named);
    const key = `${where} ${way} ${signs.join(' ')} ${this.named} ${isFollowed}`;
    if (key === this.shown) return;
    this.shown = key;
    if (this.ground?.key !== where) this.ground = { key: where, sprite: this.drawGround() };
    const picture: Sprite = { ...this.ground.sprite, cells: this.ground.sprite.cells.slice() };
    putRose(picture, Math.ceil((BESIDE * this.devicePixelRatio) / this.pixel));
    for (const mark of [...this.marks].sort((a, b) => a.rank - b.rank)) {
      if (!mark.sign) continue;
      putMark(picture, mark.sign, mark.at, {
        ...(mark.left && { left: true }),
        isNamed: mark.id === this.named,
      });
    }
    if (isNear) putArrow(picture, this.pixelOf(at), way);
    else putPlayer(picture, this.pixelOf(at), at.facing);
    this.paint(picture);
    this.writeLabel();
    this.writeTitle();
    const { minus, plus, isle, sea } = this.buttons;
    minus.disabled = this.step === 0;
    plus.disabled = this.step >= this.steps.length - 1;
    isle.setAttribute('aria-pressed', String(isNear));
    sea.setAttribute('aria-pressed', String(!isNear));
  }

  // ------------------------------------------------------------------ what is on it

  private get sea() {
    return this.options.marks.sources.sea;
  }

  private get now(): MapStep {
    return this.steps[this.step] ?? { scale: 1 / 8, isNear: false };
  }

  /** The pixel of the view that a spot is on. On the sea chart small places are drawn larger than they are. */
  private pixelOf(spot: Spot): Pixel {
    const { left, top, scale } = this.view;
    if (this.now.isNear) return onMap(this.view, spot);
    const { x, y } = onChart(this.sea, 1 / scale, spot);
    return { x: x - left, y: y - top };
  }

  private drawGround(): Sprite {
    const { width, height, left, top, scale } = this.view;
    if (this.now.isNear) {
      const picture = blank(width, height);
      this.near.into(picture, this.view);
      return picture;
    }
    const { landAt, marks, grounds } = this.options;
    const metres = 1 / scale;
    const sheet =
      this.sheets.get(scale) ??
      new ChartSheet(this.sea, landAt, marks.known, metres, grounds.ownColour);
    this.sheets.set(scale, sheet);
    return sheet.draw({ left, top, width, height, metres });
  }

  /** The island in the middle, or the sea and how much of it has been found. */
  private writeTitle(): void {
    const { marks } = this.options;
    const { x, z } = this.moved(0, 0);
    const place = this.now.isNear ? placeAt(this.sea, x, z) : undefined;
    const known = place && marks.known(place);
    if (!place || known === 'unheard') {
      const { landed, heard } = marks.found;
      this.titled('The sea', `${landed} of ${heard} places found`);
    } else this.titled(place.name, known === 'landed' ? '' : 'Not landed on yet');
  }

  // -------------------------------------------------------------------- the picture

  /** Counts the pixels there is room for, once the window has a size or another one. */
  private measure(): void {
    const { clientWidth, clientHeight } = this.map;
    const size = `${clientWidth} ${clientHeight}`;
    if (size === this.measured || clientWidth === 0) return;
    this.measured = size;
    const cells = (length: number): number =>
      Math.max(16, Math.ceil((length * this.devicePixelRatio) / this.pixel));
    const [width, height] = [cells(clientWidth), cells(clientHeight)];
    this.steps = mapSteps(this.sea, width, height);
    this.step = Math.min(this.step, this.steps.length - 1);
    this.view = { ...this.view, width, height };
    this.sheets.clear();
    this.near.clear();
    this.ground = undefined;
    this.shown = '';
  }

  private paint({ width, height, cells }: Sprite): void {
    const { canvas } = this;
    if (this.image?.width !== width || this.image.height !== height) {
      canvas.width = width;
      canvas.height = height;
      this.image = new ImageData(width, height);
    }
    const css = this.pixel / this.devicePixelRatio;
    canvas.style.width = `${width * css}px`;
    canvas.style.height = `${height * css}px`;
    const context = canvas.getContext('2d');
    if (context) paintAll(context, this.image, cells);
  }

  /** The name of what was pressed, at the thing itself and kept inside the map. */
  private writeLabel(): void {
    const { label, view } = this;
    const mark = this.marks.find(({ id }) => id === this.named);
    const { x = -1, y = -1 } = mark?.at ?? {};
    const isIn = mark !== undefined && x >= 0 && y >= 0 && x < view.width && y < view.height;
    label.hidden = !isIn;
    if (!isIn) return;
    const line = (words: string, className: string): HTMLElement => {
      const element = document.createElement('p');
      element.className = className;
      element.textContent = words;
      return element;
    };
    const isYou = mark.id === YOU;
    const isFollowed = this.options.following.is(mark.id);
    label.replaceChildren(
      line(mark.name, 'name'),
      ...(isYou || mark.away < 1 ? [] : [line(`${farAway(mark.away)} away`, 'away')]),
      ...(isYou ? [] : [line(isFollowed ? 'Press to stop' : 'Press to follow', 'follow')]),
    );
    const css = this.pixel / this.devicePixelRatio;
    const { offsetWidth, offsetHeight } = label;
    const most = this.map.clientWidth - offsetWidth - 4;
    // Over it, or under it where there is no room above.
    const over = y * css - offsetHeight - 20;
    label.style.left = `${Math.round(Math.max(4, Math.min(most, x * css - offsetWidth / 2)))}px`;
    label.style.top = `${Math.round(over >= 4 ? over : y * css + 20)}px`;
  }

  /** What is on it in words, for whoever has the page read out to them. */
  private speak(): void {
    const { marks } = this.options;
    this.spoken.replaceChildren(
      ...this.marks.map(({ name, away, place, id }) => {
        const line = document.createElement('li');
        const been = place && marks.known(place) === 'seen' ? ', not landed on yet' : '';
        line.textContent = `${name}${id === YOU ? '' : `, ${farAway(away)}`}${been}`;
        return line;
      }),
    );
  }

  // ------------------------------------------------------------- what is chosen on it

  /** The list of what is shown, each kind with a box to tick. */
  private drawKinds(): void {
    const { kinds, buttons } = this;
    const { choice } = this.options;
    buttons.layers.setAttribute('aria-pressed', String(!kinds.hidden));
    if (kinds.hidden) return;
    const held = [...kinds.querySelectorAll('button')].indexOf(
      document.activeElement as HTMLButtonElement,
    );
    const title = document.createElement('p');
    title.textContent = 'Show on the map';
    const rows = MARK_KINDS.map(({ id, name, picture }) => {
      const row = this.button('', () => {
        choice.turn(id);
        this.drawKinds();
        this.again();
      });
      const isOn = choice.shows(id);
      row.setAttribute('role', 'checkbox');
      row.setAttribute('aria-checked', String(isOn));
      const sign = document.createElement('span');
      sign.append(spriteCanvas(kindSprite(picture), MAP_COLORS, 2));
      const words = document.createElement('span');
      words.textContent = name;
      row.append(spriteCanvas(tick(isOn), MAP_COLORS, 2), sign, words);
      return row;
    });
    kinds.replaceChildren(title, ...rows);
    rows[held]?.focus();
  }

  private drawStrip(): void {
    const { strip, marking } = this;
    const { own } = this.options.marks.sources;
    const { open = 0, next } = own?.open() ?? {};
    this.buttons.pin.setAttribute('aria-pressed', String(marking !== undefined));
    strip.hidden = marking === undefined;
    if (!own || !marking) return;
    const used = own.all().filter((one) => one !== null).length;
    const more =
      next === undefined ? '' : ` ${open === 0 ? 'The first' : 'One more'} at level ${next}.`;
    const words = document.createElement('p');
    words.setAttribute('role', 'status');
    words.textContent =
      open === 0
        ? `No mark yet.${more}`
        : used >= open
          ? `All ${open} used. Press one to take it up.${more}`
          : `Press the map to put it. ${open - used} left.`;
    const pictures = MARK_PICTURES.map((picture) => {
      const button = this.button('', () => {
        this.marking = picture;
        this.drawStrip();
      });
      button.append(spriteCanvas(signSprite(`mark-${picture}`), CHART_COLORS, 2));
      button.setAttribute('aria-label', `A ${picture}`);
      button.setAttribute('aria-pressed', String(picture === marking));
      button.disabled = open === 0;
      return button;
    });
    const row = document.createElement('div');
    row.append(...pictures);
    strip.replaceChildren(words, row);
  }

  /** While marks are being put, a press takes up the one it is on, or puts one there. */
  private pressMark({ x, z }: Spot, on: MapMark | undefined): void {
    const { own } = this.options.marks.sources;
    if (!own || !this.marking) return;
    if (on?.own !== undefined) {
      own.take(on.own);
      return;
    }
    const all = own.all();
    const free = Array.from({ length: own.open().open }, (_, at) => at).find((at) => !all[at]);
    if (free === undefined) return;
    own.put(free, { picture: this.marking, x: Math.round(x), z: Math.round(z) });
  }

  /** Follows the mark whose name is shown, or lets go of it. */
  private follow(): void {
    const mark = this.marks.find(({ id }) => id === this.named);
    if (!mark || mark.id === YOU) return;
    this.options.following.turn(mark);
    this.again();
  }

  // ----------------------------------------------------------------------- the hand

  private showPlace(place: Parameters<Grounds['boxOf']>[0]): void {
    const box = this.options.grounds.boxOf(place);
    this.middle = { x: box.x, z: box.z };
    this.step = stepFor(this.steps, box, this.view);
    this.again();
  }

  /** The island pressed last, the one the player is on, or the one nearest to the middle. */
  private showIsle(): void {
    const { player, sea } = this;
    const named = this.marks.find(({ id }) => id === this.named)?.place;
    const on = player && placeAt(sea, player.x, player.z);
    const { x, z } = this.moved(0, 0);
    const place = named ?? on ?? nearestPlace(sea, x, z);
    if (place) this.showPlace(place);
    this.speak();
  }

  private showSea(): void {
    this.step = 0;
    this.again();
    this.speak();
  }

  /** One step nearer or wider, about a spot under the hand, the mark last pressed, or the middle. */
  private zoom(by: 1 | -1, about?: Pixel): void {
    const next = Math.max(0, Math.min(this.steps.length - 1, this.step + by));
    if (next === this.step) return;
    const { width, height } = this.view;
    const middle = { x: width / 2, y: height / 2 };
    const isInView = ({ x, y }: Pixel): boolean => x >= 0 && y >= 0 && x < width && y < height;
    const named = this.marks.find(({ id, at }) => id === this.named && isInView(at));
    const wasNear = this.now.isNear;
    this.step = next;
    const { scale } = this.now;
    if (about) {
      const spot = this.spotUnder(about);
      this.middle = {
        x: spot.x + (middle.x - about.x) / scale,
        z: spot.z + (middle.y - about.y) / scale,
      };
    } else if (named && by > 0) this.middle = { x: named.x, z: named.z };
    // From the whole sea one goes to oneself.
    else if (next === 1 && by > 0 && this.player) this.middle = this.player;
    else this.middle = this.moved(0, 0);
    this.again();
    if (wasNear !== this.now.isNear) this.speak();
  }

  private lookAt(spot: Spot | undefined): void {
    if (!spot) return;
    const { x, z, wide, high } = seaBounds(this.sea);
    this.middle = {
      x: Math.max(x, Math.min(x + wide, spot.x)),
      z: Math.max(z, Math.min(z + high, spot.z)),
    };
    this.again();
  }

  private spotUnder({ x, y }: Pixel): Spot {
    return spotAt(this.view, { x: x - 0.5, y: y - 0.5 });
  }

  /** The middle as shown, which may not be the one asked for, moved by so many metres. */
  private moved(x: number, z: number): Spot {
    const { width, height } = this.view;
    const middle = this.spotUnder({ x: width / 2, y: height / 2 });
    return { x: middle.x + x, z: middle.z + z };
  }

  private again(): void {
    this.shown = '';
    if (this.player) this.update(this.player);
  }

  /** Where on the picture something on the screen is, in its pixels and parts of them. */
  private under({ clientX, clientY }: { clientX: number; clientY: number }): Pixel {
    const box = this.canvas.getBoundingClientRect();
    const css = this.pixel / this.devicePixelRatio;
    return { x: (clientX - box.left) / css, y: (clientY - box.top) / css };
  }

  private takePointer(): void {
    const { map, fingers } = this;
    map.addEventListener('pointerdown', (event) => {
      const { clientX, clientY, pointerId } = event;
      map.setPointerCapture(pointerId);
      fingers.set(pointerId, { x: clientX, y: clientY });
      if (this.drag) {
        // A second finger: from now on they spread, and neither presses.
        this.drag.moved = true;
        this.spread = this.apart();
        return;
      }
      const from = this.moved(0, 0);
      this.drag = { id: pointerId, x: clientX, y: clientY, from, moved: false };
    });
    map.addEventListener('pointermove', ({ pointerId, clientX, clientY }) => {
      if (!fingers.has(pointerId)) return;
      fingers.set(pointerId, { x: clientX, y: clientY });
      if (fingers.size > 1) {
        this.pinch();
        return;
      }
      const { drag } = this;
      if (drag?.id !== pointerId) return;
      const [x, y] = [clientX - drag.x, clientY - drag.y];
      if (!drag.moved && Math.hypot(x, y) < STILL) return;
      drag.moved = true;
      const metres = this.devicePixelRatio / this.pixel / this.view.scale;
      this.lookAt({ x: drag.from.x - x * metres, z: drag.from.z - y * metres });
    });
    const ends = (event: PointerEvent): void => {
      const { drag } = this;
      fingers.delete(event.pointerId);
      this.spread = undefined;
      const [left] = fingers;
      if (left) {
        // The finger that stays goes on dragging from where it is.
        const [id, { x, y }] = left;
        this.drag = { id, x, y, from: this.moved(0, 0), moved: true };
        return;
      }
      this.drag = undefined;
      if (drag && !drag.moved && event.type === 'pointerup') this.press(event);
    };
    map.addEventListener('pointerup', ends);
    map.addEventListener('pointercancel', ends);
    map.addEventListener(
      'wheel',
      (event) => {
        event.preventDefault();
        this.roll(event);
      },
      { passive: false },
    );
  }

  /** A wheel goes a step at each notch, and what rolls smoothly no faster than one can follow. */
  private roll(event: WheelEvent): void {
    const { rolled } = this;
    if (Math.sign(event.deltaY) !== Math.sign(rolled.by)) rolled.by = 0;
    rolled.by += event.deltaMode === 0 ? event.deltaY : event.deltaY * ROLLED;
    if (Math.abs(rolled.by) < ROLLED || event.timeStamp - rolled.at < ROLL_REST) return;
    this.zoom(rolled.by < 0 ? 1 : -1, this.under(event));
    this.rolled = { by: 0, at: event.timeStamp };
  }

  private apart(): number {
    const [a, b] = [...this.fingers.values()];
    return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0;
  }

  private pinch(): void {
    const apart = this.apart();
    const was = this.spread ?? apart;
    const by = apart > was * SPREAD ? 1 : apart < was / SPREAD ? -1 : undefined;
    if (!by) return;
    const [a, b] = [...this.fingers.values()];
    if (!a || !b) return;
    this.zoom(by, this.under({ clientX: (a.x + b.x) / 2, clientY: (a.y + b.y) / 2 }));
    this.spread = apart;
  }

  /** Says the name of the mark nearest to where the map was pressed, and follows it the second time. */
  private press(event: PointerEvent): void {
    const pressed = this.under(event);
    const css = this.pixel / this.devicePixelRatio;
    const far = ({ at, rank }: Shown): number =>
      Math.hypot(pressed.x - at.x, pressed.y - at.y) * css - rank;
    if (this.marking) {
      const [near] = this.marks
        .filter((mark) => mark.own !== undefined && far(mark) <= REACH / 2)
        .sort((a, b) => far(a) - far(b));
      this.pressMark(this.spotUnder(pressed), near);
      return;
    }
    const { isNear, scale } = this.now;
    const { marks } = this.options;
    // A place that is large on the chart is pressed anywhere on it. Of an island from near by the
    // title says the name, unless nobody has landed there.
    const reach = ({ place }: Shown): number => {
      if (!place) return REACH;
      if (isNear && marks.known(place) === 'landed') return 0;
      return Math.max(REACH, place.radius * scale * css);
    };
    const [mark] = this.marks
      .filter((one) => far(one) <= reach(one))
      .sort((a, b) => far(a) - far(b));
    if (mark && mark.id === this.named) {
      this.follow();
      return;
    }
    this.named = mark?.id;
    this.again();
  }
}

/** A box to tick, and the tick in it. */
const TICK = ['.......g', '......gg', '.....gg.', 'g...gg..', 'gg.gg...', '.ggg....', '..g.....'];
function tick(isOn: boolean): Sprite {
  const box = blank(12, 12);
  for (let i = 0; i < 12 * 12; i++) {
    const [x, y] = [i % 12, Math.floor(i / 12)];
    const isRim = x === 0 || y === 0 || x === 11 || y === 11;
    const isTicked = isOn && TICK[y - 2]?.[x - 2] === 'g';
    box.cells[i] = isRim ? (isOn ? 9 : 10) : isTicked ? 11 : 1;
  }
  return box;
}
