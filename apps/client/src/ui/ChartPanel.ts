import type { SeaRules } from '@fishly/content';
import { paint, type Sprite } from './pixelArt';
import {
  CHART_COLORS,
  type ChartFrame,
  chartFrame,
  chartNumbers,
  drawChart,
  leavesOut,
  nearFrame,
  withBuoys,
  withCross,
  withPlayer,
  withRafts,
  withVisitors,
  withWalker,
} from './seaChart';

export interface ChartPanelOptions {
  sea: SeaRules;
  /** The names of the land at a spot, or none on water. */
  landAt: (x: number, z: number) => readonly string[];
  /** A place that is never where it was, and where it is now. The chart has it once the player has been on it. */
  walker?: Walker;
  /** The rafts that tie up somewhere else every day, and where they are now, which everybody may know. */
  rafts?: Omit<Walker, 'rumour'>;
  /** Great fish that are about, where they are now. */
  visitors?: () => readonly { x: number; z: number }[];
}

export interface Walker {
  id: string;
  name: string;
  note: string;
  /** What is said of it before that. */
  rumour: string;
  at: () => { x: number; z: number; facing: number } | undefined;
}

interface Spot {
  x: number;
  z: number;
  facing: number;
}

/**
 * The sea chart: the places the player has landed on, drawn as they are, and
 * a ring for each still to find. The room says which have been landed on.
 */
export class ChartPanel {
  readonly element = document.createElement('div');
  private readonly panel = document.createElement('div');
  private readonly canvas = document.createElement('canvas');
  private readonly count = document.createElement('p');
  private readonly list = document.createElement('ul');
  private readonly done = document.createElement('button');
  /** Goes from the whole sea to the part round the player, and back. */
  private readonly turn = document.createElement('button');
  private isNear = false;
  private frame: ChartFrame | undefined;
  private readonly map = document.createElement('p');
  private visited: readonly string[] = [];
  private hidden: readonly string[] = [];
  private spot: { x: number; z: number } | undefined;
  private at: Spot | undefined;
  private chart: Sprite | undefined;
  private shown = '';
  private pixel = 2;
  private devicePixelRatio = 1;

  constructor(private readonly options: ChartPanelOptions) {
    this.element.id = 'chart';
    this.element.className = 'screen';
    this.element.hidden = true;
    const { panel } = this;
    panel.className = 'panel';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', 'Sea chart');
    const heading = document.createElement('h1');
    heading.textContent = 'Sea chart';
    this.canvas.setAttribute('aria-hidden', 'true');
    this.count.className = 'label';
    this.map.className = 'map';
    this.map.hidden = true;
    this.done.type = 'button';
    this.done.className = 'go';
    this.done.textContent = 'Close';
    this.done.addEventListener('click', () => this.close());
    const actions = document.createElement('div');
    actions.className = 'actions';
    this.turn.type = 'button';
    this.turn.addEventListener('click', () => this.look(!this.isNear));
    this.turn.textContent = 'Near you';
    actions.append(this.turn, this.done);
    panel.append(heading, this.canvas, this.map, this.count, this.list, actions);
    this.element.append(panel);
    // Keys pressed here are for the panel, not for walking or fishing.
    for (const type of ['keydown', 'keyup'] as const) {
      this.element.addEventListener(type, (event) => {
        event.stopPropagation();
        if (type === 'keydown' && ['Escape', 'm', 'M'].includes(event.key)) {
          event.preventDefault();
          this.close();
        }
      });
    }
  }

  private traps: readonly { x: number; z: number; fish: number; holds: number }[] = [];

  get isOpen(): boolean {
    return !this.element.hidden;
  }

  setPixel(pixel: number, devicePixelRatio: number): void {
    this.pixel = pixel;
    this.devicePixelRatio = devicePixelRatio;
    this.shown = '';
  }

  /** The places landed on, as the room has them, and those the player has not heard of. */
  setVisited(visited: readonly string[], hidden: readonly string[] = []): void {
    this.visited = visited;
    this.hidden = hidden;
    this.chart = undefined;
    this.shown = '';
    this.write();
  }

  /** Shows the whole sea, or the part of it round the player, where every name has room. */
  private look(near: boolean): void {
    this.isNear = near;
    this.turn.textContent = near ? 'Whole sea' : 'Near you';
    this.frame = undefined;
    this.chart = undefined;
    this.shown = '';
    if (this.at) this.update(this.at);
    this.write();
  }

  /** The places in words, with the numbers that some have on the chart. */
  private write(): void {
    const { visited, hidden } = this;
    const { places } = this.options.sea;
    const { walker, rafts } = this.options;
    const all = [...places, ...(walker ? [walker] : []), ...(rafts ? [rafts] : [])];
    this.count.textContent = `${visited.length} of ${all.length} places landed on. The dark water far out is the Deep.${
      this.frame && leavesOut(this.frame) ? ' Near you has the names of the small ones.' : ''
    }`;
    // The places with a number on the chart come first, in the order of the numbers.
    const numbers = chartNumbers(this.options.sea, hidden, this.frame);
    const order = ({ id }: { id: string }) => Number(numbers.get(id) ?? 1000);
    all.sort((a, b) => order(a) - order(b));
    this.list.replaceChildren(
      ...all.map((place) => {
        const been = visited.includes(place.id);
        const item = document.createElement('li');
        item.classList.toggle('been', been);
        const name = document.createElement('b');
        const unheard = hidden.includes(place.id);
        const rumour = place === walker && !been ? walker.rumour : undefined;
        name.textContent = rumour ? 'Something out there' : unheard ? 'A bank of mist' : place.name;
        const number = numbers.get(place.id);
        if (number) {
          const chip = document.createElement('i');
          chip.textContent = number;
          name.prepend(chip);
        }
        const note = document.createElement('span');
        note.textContent = been
          ? place.note
          : unheard
            ? 'It turns every boat round. Somebody must know why.'
            : (rumour ?? 'Not landed on yet.');
        item.append(name, note);
        return item;
      }),
    );
  }

  /** Where the player's map says to dig, or nowhere without one. */
  setMap(map: { place: string; x: number; z: number } | null): void {
    this.spot = map ?? undefined;
    this.shown = '';
    this.map.hidden = !map;
    const place = this.options.sea.places.find((entry) => entry.id === map?.place);
    this.map.textContent = `Your map: a chest is buried at the cross, on ${place?.name ?? 'an islet'}.`;
  }

  /** The player's traps in the water, with the fish in each. */
  setTraps(traps: readonly { x: number; z: number; fish: number; holds: number }[]): void {
    this.traps = traps;
    this.shown = '';
  }

  open(at: Spot): void {
    this.element.hidden = false;
    this.panel.scrollTop = 0;
    this.shown = '';
    this.update(at);
    this.done.focus({ preventScroll: true });
  }

  close(): void {
    this.element.hidden = true;
  }

  /** Paints the chart again when the player has moved far enough to show. */
  update(at: Spot): void {
    if (!this.isOpen) return;
    this.at = at;
    const { sea, landAt } = this.options;
    const frame = this.isNear ? nearFrame(at, this.frame) : (this.frame ?? chartFrame(sea));
    if (frame !== this.frame) {
      this.frame = frame;
      this.chart = undefined;
      this.write();
    }
    this.chart ??= drawChart(sea, this.visited, landAt, this.hidden, frame);
    const eighth = Math.round(at.facing / (Math.PI / 4));
    const { walker, rafts } = this.options;
    // Everybody may know where the rafts are: the notice board says so.
    const lies = rafts?.at();
    const walks = walker && this.visited.includes(walker.id) ? walker.at() : undefined;
    const spot = walks ? ` ${Math.round(walks.x / 3)} ${Math.round(walks.z / 3)}` : '';
    const berth = lies ? ` ${lies.x} ${lies.z}` : '';
    const visitors = this.options.visitors?.() ?? [];
    const seen = visitors.map(({ x, z }) => ` ${Math.round(x / 4)} ${Math.round(z / 4)}`).join('');
    const key = `${Math.round(at.x / 2)} ${Math.round(at.z / 2)} ${eighth}${spot}${berth}${seen}`;
    if (key === this.shown) return;
    this.shown = key;
    const buoyed = withBuoys(frame, this.chart, this.traps);
    const tied = lies ? withRafts(frame, buoyed, lies) : buoyed;
    const walked = walks && walker ? withWalker(frame, tied, walks) : tied;
    const visited = withVisitors(frame, walked, visitors);
    const chart = this.spot ? withCross(frame, visited, this.spot) : visited;
    paint(
      this.canvas,
      withPlayer(frame, chart, at),
      CHART_COLORS,
      this.pixel,
      this.devicePixelRatio,
    );
  }
}
