import type { Way } from '@fishly/shared';
import { BLUE, CREAM, DARK, GOLD, GREEN, NAVY, ORANGE, PALETTE } from '../ui/palette';
import { blank, fill, overlay, paint, type Sprite, stamp } from '../ui/pixelArt';

const WIDEST = 150;
const TALL = 17;
const MARGIN = 4;
const BUTTON = 46;

/** The old pike from the side, nose to the right, and a raft with somebody on it. */
const PIKE = [
  '.......##.........',
  '#.....####........',
  '##.##########.....',
  '################..',
  '##.#############.#',
  '#....###########..',
  '......#...##......',
];
const RAFT = ['...##...', '...##...', '..####..', '..####..', '########', '########', '.#.##.#.'];

/** A drawing for each way, as every arrow has. */
const LEFT = [
  '.......##...',
  '.....####...',
  '...######...',
  '.###########',
  '############',
  '############',
  '.###########',
  '...######...',
  '.....####...',
  '.......##...',
];
const RIGHT = [
  '...##.......',
  '...####.....',
  '...######...',
  '###########.',
  '############',
  '############',
  '###########.',
  '...######...',
  '...####.....',
  '...##.......',
];

export interface ChaseSight {
  /** How far behind he is, of the farthest that he is ever, from 0 to 1. */
  lead: number;
  /** How much of the river is behind them, from 0 to 1. */
  along: number;
  /** What it is, as it begins, and what there is to do. */
  name: string;
  words: string;
}

/** The gap between him and the raft, and under it how far it is to the sea. */
export function drawGap(
  width: number,
  { lead, along }: Pick<ChaseSight, 'lead' | 'along'>,
): Sprite {
  const sprite = blank(width, TALL);
  fill(sprite, 0, 0, width, TALL, DARK);
  fill(sprite, 1, 1, width - 2, 11, NAVY);
  const [raftWide = 8, pikeWide = 18] = [RAFT[0]?.length, PIKE[0]?.length];
  const raftAt = width - raftWide - 4;
  const room = raftAt - pikeWide - 3;
  const isNear = lead < 0.3;
  const pikeAt = 2 + Math.round((1 - Math.min(1, Math.max(0, lead))) * room);
  // The water between them, which is all there is of it.
  const from = pikeAt + pikeWide + 1;
  fill(sprite, from, 8, Math.max(0, raftAt - from - 1), 2, isNear ? ORANGE : BLUE);
  overlay(sprite, stamp(blank(pikeWide, 7), PIKE, isNear ? ORANGE : GREEN), pikeAt, 3);
  overlay(sprite, stamp(blank(raftWide, 7), RAFT, CREAM), raftAt, 3);
  fill(sprite, 1, 13, width - 2, 3, NAVY);
  fill(sprite, 1, 13, Math.round(Math.min(1, Math.max(0, along)) * (width - 2)), 3, GOLD);
  return sprite;
}

/** A button as large as a thumb, with the arrow that points its way. */
export function drawLean(way: -1 | 1, isOn: boolean): Sprite {
  const sprite = blank(BUTTON, BUTTON);
  fill(sprite, 2, 0, BUTTON - 4, BUTTON, DARK);
  fill(sprite, 0, 2, BUTTON, BUTTON - 4, DARK);
  fill(sprite, 2, 2, BUTTON - 4, BUTTON - 4, isOn ? GOLD : CREAM);
  fill(sprite, 4, 4, BUTTON - 8, BUTTON - 8, NAVY);
  const arrow = way < 0 ? LEFT : RIGHT;
  // Twice as large: every dot of it is four.
  const twice = arrow.flatMap((row) => {
    const wide = [...row].map((dot) => dot + dot).join('');
    return [wide, wide];
  });
  return stamp(sprite, twice, isOn ? GOLD : CREAM);
}

/** What lies over the picture while the old pike is behind: how near he is, and two buttons for thumbs. */
export class ChaseHud {
  readonly top = document.createElement('div');
  readonly buttons = document.createElement('div');
  private readonly gap = document.createElement('canvas');
  private readonly name = document.createElement('b');
  private readonly words = document.createElement('span');
  private readonly ways = new Map<-1 | 1, HTMLCanvasElement>();
  private readonly drawn = new Map<HTMLCanvasElement, string>();
  private pixel = 3;
  private ratio = 1;
  private width = 0;

  constructor(lean: (way: -1 | 1) => void) {
    this.top.id = 'chase-top';
    this.top.className = 'fight-top hunt-top';
    this.top.hidden = true;
    this.top.setAttribute('role', 'status');
    this.words.className = 'says';
    this.top.append(this.gap, this.name, this.words);
    this.buttons.id = 'chase-lean';
    this.buttons.hidden = true;
    this.buttons.addEventListener('contextmenu', (event) => event.preventDefault());
    for (const way of [-1, 1] as const) {
      const canvas = document.createElement('canvas');
      canvas.setAttribute('role', 'button');
      canvas.setAttribute('aria-label', way < 0 ? 'Lean left' : 'Lean right');
      canvas.addEventListener('pointerdown', (event) => {
        event.preventDefault();
        lean(way);
      });
      this.ways.set(way, canvas);
      this.buttons.append(canvas);
    }
  }

  setScreen(width: number, pixel: number, ratio: number): void {
    this.width = width;
    this.pixel = pixel;
    this.ratio = ratio;
    this.drawn.clear();
  }

  private show(canvas: HTMLCanvasElement, key: string, draw: () => Sprite): void {
    if (this.drawn.get(canvas) === key) return;
    this.drawn.set(canvas, key);
    paint(canvas, draw(), PALETTE, this.pixel, this.ratio);
  }

  update(sight: ChaseSight | undefined, way: Way, top: number): void {
    const isOff = sight === undefined;
    if (this.top.hidden !== isOff) {
      this.top.hidden = isOff;
      this.buttons.hidden = isOff;
      document.body.classList.toggle('leaning', !isOff);
    }
    if (!sight) return;
    const place = `${Math.round(top)}px`;
    if (this.top.style.top !== place) this.top.style.top = place;
    const all = Math.floor((this.width * this.ratio) / this.pixel);
    const width = Math.max(80, Math.min(WIDEST, all - MARGIN * 2));
    const [lead, along] = [Math.round(sight.lead * width), Math.round(sight.along * width)];
    this.show(this.gap, `${width} ${lead} ${along}`, () => drawGap(width, sight));
    for (const [element, said] of [
      [this.name, sight.name],
      [this.words, sight.words],
    ] as const) {
      if (element.textContent !== said) element.textContent = said;
      element.hidden = said === '';
    }
    for (const [side, canvas] of this.ways) {
      const isOn = side === way;
      this.show(canvas, String(isOn), () => drawLean(side, isOn));
    }
  }
}
