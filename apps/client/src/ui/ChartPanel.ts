import { MARK_PICTURES, type MarkPicture, type SeaPlace, type SeaRules } from '@fishly/content';
import type { ChartMark } from '@fishly/shared';
import { bindings } from '../input/bindings';
import { GameWindow, type Kept, spriteCanvas } from './GameWindow';
import type { Sprite } from './pixelArt';
import { metresAway } from './SeaMarks';
import {
  CHART_COLORS,
  ChartSheet,
  type ChartView,
  chartSteps,
  type Known,
  type LandAt,
  onChart,
  putPlayer,
  putRose,
  putSign,
  type Sign,
  type Spot,
  signSprite,
  viewAt,
} from './seaChart';

export interface ChartPanelOptions {
  sea: SeaRules;
  landAt: LandAt;
  /** A place that is never where it was, and where it is now. The chart has it once the player has been on it. */
  walker?: Walker;
  /** The rafts that tie up somewhere else every day, and where they are now, which everybody may know. */
  rafts?: Walker;
  /** The Swallow, and where she breathes next: for whoever has been in her. */
  whale?: Walker;
  /** Great fish that are about, where they are now. */
  visitors?: () => readonly Spot[];
  /** The four small weathers that wander over the sea. */
  strays?: () => readonly (Spot & { name: string; sign: Sign })[];
  /** The player's own boat out on the water, and where the followed quest leads, with what it asks for. */
  boat?: () => Spot | undefined;
  quest?: () => (Spot & { words: string }) | undefined;
  /** Marks of the player's own, chosen from pictures. */
  own?: OwnMarks;
}

export interface OwnMarks {
  all: () => readonly (ChartMark | null)[];
  /** How many there may be now, and the level at which there may be one more. */
  open: () => { open: number; next: number | undefined };
  put: (at: number, mark: ChartMark) => void;
  take: (at: number) => void;
}

export interface Walker {
  id: string;
  name: string;
  at: () => (Spot & { facing: number }) | undefined;
}

type Standing = Spot & { facing: number };
type Trap = Spot & { fish: number; holds: number };

/** Where everybody sets out from. */
const HOME = 'lanternquay';
/** Traps nearer than this many pixels to one another are one mark. */
const TOGETHER = 9;
/** Nearer than this to their boat a player is on it or beside it, and one mark does for both, in metres. */
const ABOARD = 14;
/** How far from a mark a press still means it, in CSS pixels: about half a thumb. */
const REACH = 26;
/** A finger that moves less than this, in CSS pixels, presses. */
const STILL = 7;

/** Something on the chart that can be pressed, and what is said of it. */
interface Mark {
  x: number;
  y: number;
  name: string;
  /** Metres from the player, or nothing where that says nothing. */
  away?: number;
  sign?: Sign;
  left?: boolean;
  /** Of two at one spot the higher is meant. */
  rank: number;
  /** The place of a mark of the player's own among them. */
  own?: number;
}

/**
 * The sea chart, and nothing besides: the places the player has landed on,
 * drawn as they are, the rest as dark shapes, and signs for the player, their
 * boat, home, and where the quest and a map lead. It is dragged about and has
 * three steps of nearness; a press says the name of what is there, and how
 * far off it is. The room says which places have been landed on.
 */
export class ChartPanel extends GameWindow {
  private readonly map = document.createElement('div');
  private readonly canvas = document.createElement('canvas');
  private readonly label = document.createElement('p');
  private readonly spoken = document.createElement('ul');
  /** The pictures to choose a mark from, over the chart while marks are being put. */
  private readonly strip = document.createElement('div');
  private readonly marker: HTMLButtonElement;
  private marking: MarkPicture | undefined;
  private readonly nearer: HTMLButtonElement;
  private readonly wider: HTMLButtonElement;
  private visited: readonly string[] = [];
  private hidden: readonly string[] = [];
  private traps: readonly Trap[] = [];
  private dig: Spot | undefined;
  private chest: { x: number; z: number } | undefined;
  private player: Standing | undefined;
  private step = 0;
  /** The middle of what is shown, in the sea, and the steps there are for a window of this size. */
  private middle: Spot = { x: 0, z: 0 };
  private steps: number[] = [8];
  private measured = '';
  private view: ChartView = { left: 0, top: 0, width: 1, height: 1, metres: 8 };
  private readonly sheets = new Map<number, ChartSheet>();
  /** The water and land of the view last shown, and all that was painted, to paint only what is new. */
  private ground: { key: string; sprite: Sprite } | undefined;
  private shown = '';
  private marks: Mark[] = [];
  /** The mark whose name is shown, by the name. */
  private named: string | undefined;
  private drag: { id: number; x: number; y: number; from: Spot; moved: boolean } | undefined;
  private pixel = 2;
  private devicePixelRatio = 1;

  constructor(private readonly options: ChartPanelOptions) {
    super('chart', 'wide');
    const { map, canvas, label, spoken } = this;
    map.className = 'map';
    canvas.setAttribute('aria-hidden', 'true');
    label.className = 'at-place';
    label.setAttribute('role', 'status');
    label.hidden = true;
    spoken.className = 'unseen';
    map.append(canvas, label, spoken);
    this.wider = this.button('-', () => this.zoom(-1));
    this.wider.setAttribute('aria-label', 'Show more of the sea');
    this.nearer = this.button('+', () => this.zoom(1));
    this.nearer.setAttribute('aria-label', 'Look closer');
    const own = this.button('Me', () => this.lookAt(this.player));
    own.setAttribute('aria-label', 'Go to where I am');
    this.marker = this.button('Mark', () => {
      this.marking = this.marking ? undefined : MARK_PICTURES[0];
      this.drawStrip();
    });
    this.marker.setAttribute('aria-label', 'Put marks of my own');
    this.strip.className = 'own-marks';
    this.strip.hidden = true;
    // A press on it is no press on the chart under it.
    this.strip.addEventListener('pointerdown', (event) => event.stopPropagation());
    map.append(this.strip);
    this.put({
      title: 'Sea chart',
      body: [map],
      foot: [
        this.wider,
        this.nearer,
        own,
        ...(this.options.own ? [this.marker] : []),
        this.closing(),
      ],
    });
    this.takePointer();
  }

  protected override get kept(): Kept {
    return { news: 0 };
  }

  /** M shuts it as it opened it, the arrows move it, and plus and minus look closer or wider. */
  protected override key(event: KeyboardEvent): void {
    const { key } = event;
    const { width, height, metres } = this.view;
    const by = {
      ArrowLeft: [-width / 4, 0],
      ArrowRight: [width / 4, 0],
      ArrowUp: [0, -height / 4],
      ArrowDown: [0, height / 4],
    }[key];
    if (by) this.lookAt(this.moved((by[0] ?? 0) * metres, (by[1] ?? 0) * metres));
    else if (key === '+' || key === '=') this.zoom(1);
    else if (key === '-') this.zoom(-1);
    else if (key === 'Escape' || bindings.meant(event.code) === 'KeyM') this.close();
    else return;
    event.preventDefault();
  }

  setPixel(pixel: number, devicePixelRatio: number): void {
    this.pixel = pixel;
    this.devicePixelRatio = devicePixelRatio;
    this.measured = '';
  }

  /** The places landed on, as the room has them, and those the player has not heard of. */
  setVisited(visited: readonly string[], hidden: readonly string[] = []): void {
    this.visited = visited;
    this.hidden = hidden;
    this.sheets.clear();
    this.ground = undefined;
    this.shown = '';
  }

  /** Where the player's map says to dig, or nowhere without one. */
  setMap(map: { place: string; x: number; z: number } | null): void {
    this.dig = map ?? undefined;
    this.shown = '';
  }

  /** Where the cross of a map out of the Dregs is. */
  setChest(spot: { x: number; z: number } | undefined): void {
    this.chest = spot;
    this.shown = '';
  }

  /** The player's traps in the water, with the fish in each. */
  setTraps(traps: readonly Trap[]): void {
    this.traps = traps;
    this.shown = '';
  }

  /** The player's own marks have changed, or how many there may be. */
  ownChanged(): void {
    this.shown = '';
    if (this.isOpen) this.drawStrip();
    this.again();
  }

  open(at: Standing): void {
    this.element.hidden = false;
    this.marking = undefined;
    this.drawStrip();
    this.player = at;
    this.named = undefined;
    this.shown = '';
    if (this.step > 0) this.middle = { x: at.x, z: at.z };
    this.update(at);
    this.speak();
    this.panel.focus({ preventScroll: true });
  }

  close(): void {
    this.element.hidden = true;
    this.drag = undefined;
  }

  /** Paints the chart again when something on it has moved far enough to show. */
  update(at: Standing): void {
    if (!this.isOpen) return;
    this.player = at;
    this.measure();
    const { sea } = this.options;
    const metres = this.steps[this.step] ?? 8;
    const { width, height } = this.view;
    this.view = viewAt(sea, this.middle, { width, height, metres });
    this.marks = this.marksNow(at);
    const { left, top } = this.view;
    const where = `${metres} ${left} ${top}`;
    const eighth = Math.round(at.facing / (Math.PI / 4));
    const signs = this.marks.map(({ x, y, sign = '', name }) => `${x} ${y} ${sign} ${name}`);
    const key = `${where} ${eighth} ${signs.join(' ')} ${this.named}`;
    if (key === this.shown) return;
    this.shown = key;
    if (this.ground?.key !== where) {
      this.ground = { key: where, sprite: this.sheet(metres).draw(this.view) };
    }
    const picture: Sprite = { ...this.ground.sprite, cells: this.ground.sprite.cells.slice() };
    putRose(picture);
    for (const mark of [...this.marks].sort((a, b) => a.rank - b.rank)) {
      if (mark.sign) putSign(picture, mark.sign, mark, mark.left);
    }
    const own = onChart(sea, metres, at);
    putPlayer(picture, { x: own.x - left, y: own.y - top }, at.facing);
    this.paint(picture);
    this.writeLabel();
    this.wider.disabled = this.step === 0;
    this.nearer.disabled = this.step >= this.steps.length - 1;
  }

  // ------------------------------------------------------------------ what is on it

  private known({ id }: SeaPlace): Known {
    if (this.hidden.includes(id)) return 'unheard';
    return this.visited.includes(id) ? 'landed' : 'seen';
  }

  private sheet(metres: number): ChartSheet {
    const { sea, landAt } = this.options;
    const sheet =
      this.sheets.get(metres) ?? new ChartSheet(sea, landAt, (place) => this.known(place), metres);
    this.sheets.set(metres, sheet);
    return sheet;
  }

  /** Everything that can be pressed, in pixels of the view. */
  private marksNow(at: Standing): Mark[] {
    const { sea, walker, rafts, whale, visitors, strays, boat, quest, own } = this.options;
    const { left, top, metres } = this.view;
    const mark = (spot: Spot, name: string, rank: number, more: Partial<Mark> = {}): Mark => {
      const on = onChart(sea, metres, spot);
      return {
        x: on.x - left,
        y: on.y - top,
        name,
        rank,
        away: Math.hypot(spot.x - at.x, spot.z - at.z),
        ...more,
      };
    };
    const marks = sea.places.map((place) => {
      const name = this.known(place) === 'unheard' ? 'A bank of mist' : place.name;
      const away = Math.max(0, Math.hypot(place.x - at.x, place.z - at.z) - place.radius);
      const isHome = place.id === HOME;
      return mark(place, name, 0, { away, ...(isHome && { sign: 'home', rank: 1 }) });
    });
    const lies = rafts?.at();
    if (rafts && lies) marks.push(mark(lies, rafts.name, 2, { sign: 'rafts' }));
    const blows = whale && this.visited.includes(whale.id) ? whale.at() : undefined;
    if (whale && blows) marks.push(mark(blows, whale.name, 2, { sign: 'whale' }));
    const walks = walker && this.visited.includes(walker.id) ? walker.at() : undefined;
    if (walker && walks) {
      const isLeft = Math.sin(walks.facing) < 0;
      marks.push(mark(walks, walker.name, 2, { sign: 'walker', left: isLeft }));
    }
    marks.push(...this.trapMarks(mark));
    for (const { name, sign, ...spot } of strays?.() ?? []) {
      marks.push(mark(spot, name, 2, { sign }));
    }
    (own?.all() ?? []).forEach((one, i) => {
      if (!one) return;
      const name = `Your mark ${i + 1}: ${one.picture}`;
      marks.push(mark(one, name, 3, { sign: `mark-${one.picture}`, own: i }));
    });
    for (const spot of visitors?.() ?? []) {
      marks.push(mark(spot, 'Something great', 4, { sign: 'visitor' }));
    }
    const lying = boat?.();
    if (lying && Math.hypot(lying.x - at.x, lying.z - at.z) > ABOARD) {
      marks.push(mark(lying, 'Your boat', 5, { sign: 'boat' }));
    }
    if (this.chest) marks.push(mark(this.chest, 'Your map of four corners', 6, { sign: 'cross' }));
    if (this.dig) marks.push(mark(this.dig, 'Your map: dig here', 6, { sign: 'cross' }));
    const leads = quest?.();
    if (leads) marks.push(mark(leads, leads.words, 7, { sign: 'quest' }));
    const here = mark(at, 'You are here', 8);
    delete here.away;
    return [...marks, here];
  }

  /** The player's traps. Those along one dock are one mark: the chart is far smaller than the ways between them. */
  private trapMarks(mark: (spot: Spot, name: string, rank: number) => Mark): Mark[] {
    const heaps: { mark: Mark; fish: number; holds: number }[] = [];
    for (const trap of this.traps) {
      const one = mark(trap, '', 3);
      const near = heaps.find(
        (heap) => Math.hypot(heap.mark.x - one.x, heap.mark.y - one.y) < TOGETHER,
      );
      if (near) {
        near.fish += trap.fish;
        near.holds += trap.holds;
      } else heaps.push({ mark: one, fish: trap.fish, holds: trap.holds });
    }
    return heaps.map(({ mark: one, fish, holds }) => ({
      ...one,
      name: `Your traps: ${fish} of ${holds} fish`,
      sign: fish > 0 ? 'full-trap' : 'trap',
    }));
  }

  // -------------------------------------------------------------------- the picture

  /** Counts the pixels there is room for, once the window has a size or another one. */
  private measure(): void {
    const { clientWidth, clientHeight } = this.map;
    const size = `${clientWidth} ${clientHeight}`;
    if (size === this.measured || clientWidth === 0) return;
    this.measured = size;
    const cells = (length: number): number =>
      Math.max(16, Math.floor((length * this.devicePixelRatio) / this.pixel));
    const [width, height] = [cells(clientWidth), cells(clientHeight)];
    this.steps = chartSteps(this.options.sea, width, height);
    this.step = Math.min(this.step, this.steps.length - 1);
    this.view = { ...this.view, width, height };
    this.sheets.clear();
    this.ground = undefined;
    this.shown = '';
  }

  private paint({ width, height, cells }: Sprite): void {
    const { canvas } = this;
    canvas.width = width;
    canvas.height = height;
    const css = this.pixel / this.devicePixelRatio;
    canvas.style.width = `${width * css}px`;
    canvas.style.height = `${height * css}px`;
    const image = new ImageData(width, height);
    const pixels = new Uint32Array(image.data.buffer);
    for (let i = 0; i < cells.length; i++) pixels[i] = INKS[cells[i] ?? 0] ?? 0;
    canvas.getContext('2d')?.putImageData(image, 0, 0);
  }

  /** The name of what was pressed, at the thing itself and kept inside the chart. */
  private writeLabel(): void {
    const { label, view } = this;
    const mark = this.marks.find(({ name }) => name === this.named);
    const isIn = mark && mark.x >= 0 && mark.y >= 0 && mark.x < view.width && mark.y < view.height;
    label.hidden = !isIn;
    if (!mark || !isIn) return;
    const away = mark.away === undefined ? '' : `, ${metresAway(mark.away)}`;
    label.textContent = `${mark.name}${away}`;
    const css = this.pixel / this.devicePixelRatio;
    const [x, y] = [mark.x * css, mark.y * css];
    const { offsetWidth, offsetHeight } = label;
    const most = this.map.clientWidth - offsetWidth;
    // Over it, or under it where there is no room above.
    const over = y - offsetHeight - 16;
    label.style.left = `${Math.round(Math.max(0, Math.min(most, x - offsetWidth / 2)))}px`;
    label.style.top = `${Math.round(over >= 0 ? over : y + 16)}px`;
  }

  /** The places in words, for whoever has the page read out to them. */
  private speak(): void {
    this.spoken.replaceChildren(
      ...this.marks.map(({ name, away }) => {
        const line = document.createElement('li');
        const place = this.options.sea.places.find((one) => one.name === name);
        const been = place && !this.visited.includes(place.id) ? ', not landed on yet' : '';
        line.textContent = `${name}${away === undefined ? '' : `, ${metresAway(away)}`}${been}`;
        return line;
      }),
    );
  }

  // ------------------------------------------------------------- marks of the player's own

  private drawStrip(): void {
    const { strip, marking } = this;
    const { own } = this.options;
    const { open = 0, next } = own?.open() ?? {};
    this.marker.setAttribute('aria-pressed', String(marking !== undefined));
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
          : `Press the chart to put it. ${open - used} left.`;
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
  private pressMark(x: number, z: number, on: Mark | undefined): void {
    const { own } = this.options;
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

  // ----------------------------------------------------------------------- the hand

  private zoom(by: 1 | -1): void {
    const next = Math.max(0, Math.min(this.steps.length - 1, this.step + by));
    if (next === this.step) return;
    // From the whole sea one goes to what was pressed last, or to oneself.
    if (this.step === 0) {
      const { left, top, metres } = this.view;
      const mark = this.marks.find(({ name }) => name === this.named);
      if (mark) this.middle = { x: (mark.x + left) * metres, z: (mark.y + top) * metres };
      else if (this.player) this.middle = { x: this.player.x, z: this.player.z };
    }
    this.step = next;
    this.again();
  }

  private lookAt(spot: Spot | undefined): void {
    if (!spot) return;
    this.middle = { x: spot.x, z: spot.z };
    this.again();
  }

  /** The middle as shown, which may not be the one asked for, moved by so many metres. */
  private moved(x: number, z: number): Spot {
    const { left, top, width, height, metres } = this.view;
    return { x: (left + width / 2) * metres + x, z: (top + height / 2) * metres + z };
  }

  private again(): void {
    if (this.player) this.update(this.player);
  }

  private takePointer(): void {
    const { map } = this;
    map.addEventListener('pointerdown', (event) => {
      if (this.drag) return;
      map.setPointerCapture(event.pointerId);
      const { clientX, clientY, pointerId } = event;
      const from = this.moved(0, 0);
      this.drag = { id: pointerId, x: clientX, y: clientY, from, moved: false };
    });
    map.addEventListener('pointermove', ({ pointerId, clientX, clientY }) => {
      const { drag } = this;
      if (drag?.id !== pointerId) return;
      const [x, y] = [clientX - drag.x, clientY - drag.y];
      if (!drag.moved && Math.hypot(x, y) < STILL) return;
      drag.moved = true;
      const metres = (this.view.metres * this.devicePixelRatio) / this.pixel;
      this.lookAt({ x: drag.from.x - x * metres, z: drag.from.z - y * metres });
    });
    const ends = (event: PointerEvent): void => {
      const { drag } = this;
      if (drag?.id !== event.pointerId) return;
      this.drag = undefined;
      if (!drag.moved && event.type === 'pointerup') this.press(event);
    };
    map.addEventListener('pointerup', ends);
    map.addEventListener('pointercancel', ends);
    map.addEventListener(
      'wheel',
      (event) => {
        event.preventDefault();
        if (event.deltaY !== 0) this.zoom(event.deltaY < 0 ? 1 : -1);
      },
      { passive: false },
    );
  }

  /** Says the name of the mark nearest to where the chart was pressed, or puts the last one away. */
  private press({ clientX, clientY }: PointerEvent): void {
    const box = this.canvas.getBoundingClientRect();
    const css = this.pixel / this.devicePixelRatio;
    const far = ({ x, y, rank }: Mark): number =>
      Math.hypot(clientX - box.left - x * css, clientY - box.top - y * css) - rank;
    if (this.marking) {
      const { left, top, metres } = this.view;
      const [near] = this.marks
        .filter((mark) => mark.own !== undefined && far(mark) <= REACH / 2)
        .sort((a, b) => far(a) - far(b));
      const x = ((clientX - box.left) / css + left) * metres;
      this.pressMark(x, ((clientY - box.top) / css + top) * metres, near);
      return;
    }
    const [mark] = [...this.marks].sort((a, b) => far(a) - far(b));
    const place = this.options.sea.places.find(({ name }) => name === mark?.name);
    // A place that is large on the chart is pressed anywhere on it.
    const own = place ? (place.radius / this.view.metres) * css : 0;
    this.named = mark && far(mark) <= Math.max(REACH, own) ? mark.name : undefined;
    this.again();
  }
}

/** The colours as they lie in a picture's memory, the lowest byte first. */
const INKS = CHART_COLORS.map((colour) => {
  if (!colour) return 0;
  const value = Number.parseInt(colour.slice(1), 16);
  const [red, green, blue] = [value >> 16, (value >> 8) & 255, value & 255];
  return ((255 << 24) | (blue << 16) | (green << 8) | red) >>> 0;
});
