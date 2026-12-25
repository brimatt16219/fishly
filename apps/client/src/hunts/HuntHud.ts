import type { LinePicture } from '../boss/BossLine';
import { drawDressedLine } from '../boss/drawLine';
import { BLUE, CREAM, DARK, GOLD, MUTED, NAVY, ORANGE, PALETTE } from '../ui/palette';
import { blank, fill, overlay, paint, type Sprite, stamp } from '../ui/pixelArt';
import { type BarDress, REEL_PALETTE } from '../ui/reelDress';

/** Widths in interface pixels, as the boss fights have them. */
const LINE_WIDEST = 128;
const STRENGTH_WIDEST = 150;
const MARGIN = 4;

/** What everybody pulls at, on the bar and beside its strength: by the kind of its one thing. */
const MARKS: Readonly<Record<string, readonly string[]>> = {
  lanterns: [
    '..###..',
    '.#####.',
    '###.###',
    '##...##',
    '###.###',
    '.#####.',
    '..###..',
    '...#...',
  ],
  yawn: ['..###..', '.#####.', '#######', '#.#.#.#', '.......', '#.#.#.#', '#######', '.#####.'],
  meetings: [
    '#..#..#',
    '##.#.##',
    '.#####.',
    '...#...',
    '..###..',
    '.#####.',
    '.#####.',
    '..###..',
  ],
  windows: ['...#...', '..###..', '.#####.', '#######', '.#.#.#.', '.#####.', '.##.##.', '#.....#'],
  crust: ['.#..#..', '..#..#.', '.#..#..', '#######', '.#####.', '..###..', '..###..', '.#####.'],
  candle: ['...#...', '..##...', '..###..', '...#...', '..###..', '..###..', '..###..', '.#####.'],
  gulps: ['.####..', '##..##.', '.....##', '...###.', '.####..', '##.....', '.#####.', '...####'],
  strikes: ['...#...', '..###..', '..###..', '.#####.', '.#####.', '#######', '#.###.#', '.#...#.'],
  lamps: ['...#...', '.#####.', '#######', '#..#..#', '#######', '.#####.', '..#.#..', '...#...'],
  climbs: ['.....##', '.....##', '...####', '...####', '.######', '.######', '#######', '#######'],
  guest: ['..###..', '..###..', '..###..', '#######', '.#####.', '##.#.##', '#######', '.#####.'],
  lure: ['...#...', '..##...', '..####.', '..#####', '...#...', '#######', '.#####.', '..###..'],
  depths: ['...#...', '..#.#..', '...#...', '..###..', '.#####.', '#######', '#######', '.#####.'],
  robes: ['..###..', '.#####.', '.#...#.', '.#...#.', '.#####.', '..###..', '.#####.', '#######'],
  flight: ['...#...', '..###..', '.#####.', '#######', '#.###.#', '...#...', '...#...', '....#..'],
  quarrel: ['##...##', '###.###', '##...##', '.#...#.', '.##.##.', '..###..', '.##.##.', '##...##'],
  sides: ['...#...', '..###..', '..####.', '.#####.', '#######', '.......', '#######', '.#####.'],
  ropes: ['.#####.', '#######', '#.#.#.#', '#######', '##.#.##', '###.###', '#######', '.#...#.'],
};
const markOf = (kind: string): readonly string[] => MARKS[kind] ?? MARKS.yawn ?? [];

/** A bell, for each that is still on it, and its outline for those that are off. */
const BELL = ['..#..', '.###.', '.###.', '#####', '..#..'] as const;

/** What is left of it, with a sign of what it is at the front and one for each part of it. */
export function drawHuntStrength(
  width: number,
  picture: {
    kind: string;
    strength: number;
    tired: number;
    won: number;
    of: number;
    open: boolean;
    both?: readonly number[] | undefined;
  },
): Sprite {
  const { kind, strength, tired, won, of, open, both } = picture;
  const tall = 12;
  const sprite = blank(width, tall + (of > 1 ? 7 : 0));
  const mark = markOf(kind);
  fill(sprite, 0, 0, tall, tall, DARK);
  overlay(sprite, stamp(blank(7, 8), mark, open ? GOLD : MUTED), 2, 2);
  const left = tall + 1;
  const bar = width - left;
  fill(sprite, left, 0, bar, tall, DARK);
  fill(sprite, left + 1, 1, bar - 2, tall - 2, CREAM);
  fill(sprite, left + 2, 2, bar - 4, tall - 4, NAVY);
  const room = bar - 4;
  const share = (value: number): number => Math.round(Math.min(1, Math.max(0, value)) * room);
  if (both) {
    // One over the other: which of them is behind is seen at a glance.
    both.slice(0, 2).forEach((hundredths, i) => {
      const long = share(hundredths / 100);
      const colour = i === 0 ? ORANGE : BLUE;
      fill(sprite, left + 2, 2 + i * 5, long, 3, open ? colour : MUTED);
      fill(sprite, left + 2, 2 + i * 5, long, 1, CREAM);
    });
    fill(sprite, left + 1, 5, bar - 2, 2, CREAM);
  } else {
    fill(sprite, left + 2, 2, share(tired), tall - 4, ORANGE);
    fill(sprite, left + 2, 2, share(strength), tall - 4, open ? BLUE : MUTED);
    fill(sprite, left + 2, 2, share(strength), 1, CREAM);
  }
  for (let i = 0; of > 1 && i < of; i++) {
    const colour = i < won ? GOLD : MUTED;
    overlay(sprite, stamp(blank(5, 5), BELL, colour), left + 2 + i * 8, tall + 2);
  }
  return sprite;
}

export interface HuntSight {
  name: string;
  kind: string;
  /** What is left of it, if it is one that all pull at. */
  strength: number | undefined;
  tired: number;
  /** What is left of each of two that have a strength of their own, in hundredths. */
  both?: readonly number[] | undefined;
  won: number;
  of: number;
  /** Lines hold now. */
  open: boolean;
  words: string;
}

/** What lies over the picture near a great fish that all pull at: its name and strength, and the player's bar. */
export class HuntHud {
  readonly top = document.createElement('div');
  readonly line = document.createElement('canvas');
  private readonly name = document.createElement('b');
  private readonly strength = document.createElement('canvas');
  private readonly words = document.createElement('span');
  private readonly drawn = new Map<HTMLCanvasElement, string>();
  /** What the rod in hand puts round the bar. */
  dress: BarDress | undefined;
  private pixel = 3;
  private ratio = 1;
  private screenWidth = 0;

  constructor() {
    this.top.id = 'hunt-top';
    this.top.className = 'fight-top hunt-top';
    this.top.hidden = true;
    this.top.setAttribute('role', 'status');
    this.words.className = 'says';
    this.top.append(this.name, this.strength, this.words);
    this.line.id = 'hunt-line';
    this.line.className = 'fight-line';
    this.line.hidden = true;
  }

  setScreen(width: number, pixel: number, devicePixelRatio: number): void {
    this.screenWidth = width;
    this.pixel = pixel;
    this.ratio = devicePixelRatio;
    this.drawn.clear();
  }

  private wide(most: number): number {
    const all = Math.floor((this.screenWidth * this.ratio) / this.pixel);
    return Math.max(60, Math.min(most, all - MARGIN * 2));
  }

  private show(
    canvas: HTMLCanvasElement,
    key: string,
    draw: () => Sprite,
    palette = PALETTE,
  ): void {
    if (this.drawn.get(canvas) === key) return;
    this.drawn.set(canvas, key);
    paint(canvas, draw(), palette, this.pixel, this.ratio);
  }

  /** The bar the player pulls on, or nothing without a line out. */
  showLine(picture: LinePicture | undefined, kind: string, seconds = 0): void {
    this.line.hidden = !picture;
    if (!picture) {
      this.drawn.delete(this.line);
      return;
    }
    const width = this.wide(LINE_WIDEST);
    const { bar, mark, grip, inside, held, attacks, step } = picture;
    const moving = attacks.length > 0 ? Math.floor(step / 2) : 0;
    const key = [bar, picture.width, mark, grip].map((share) => Math.round(share * width));
    const { dress } = this;
    this.show(
      this.line,
      [width, ...key, inside, held, moving, kind, dress?.key(seconds)].join(' '),
      () => drawDressedLine(dress, seconds, width, picture, false, markOf(kind)),
      REEL_PALETTE,
    );
    dress?.hang(this.line, this.pixel, this.ratio);
  }

  showTop(sight: HuntSight | undefined, top: number): void {
    if (this.top.hidden !== !sight) this.top.hidden = !sight;
    if (!sight) return;
    const place = `${Math.round(top)}px`;
    if (this.top.style.top !== place) this.top.style.top = place;
    const width = this.wide(STRENGTH_WIDEST);
    const { name, words, strength, tired, kind, won, of, open } = sight;
    const key = [
      width,
      Math.round((strength ?? 0) * width),
      Math.round(tired * width),
      kind,
      won,
      of,
      open,
      ...(sight.both ?? []),
    ];
    this.strength.hidden = strength === undefined;
    if (strength !== undefined) {
      this.show(this.strength, key.join(' '), () =>
        drawHuntStrength(width, { ...sight, strength }),
      );
    }
    if (this.name.textContent !== name) this.name.textContent = name;
    if (this.words.textContent !== words) this.words.textContent = words;
    this.words.hidden = words === '';
  }
}
