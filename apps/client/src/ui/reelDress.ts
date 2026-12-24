import { REEL_ART, REEL_BARS, REEL_PAINTS, type ReelBar } from '@fishly/content';
import { CREAM, DARK, GOLD, GREEN, LIFT, NAVY, PALETTE } from './palette';
import { blank, overlay, type Sprite } from './pixelArt';

/*
 * How a rod dresses the bar that its player reels on (task 5.90). The bar itself
 * stays as wide as it is, where it is and as it moves: everything here is a
 * colour of it, or stands round it. The pictures are data (`reelBars.ts`).
 */

const LETTERS = Object.keys(REEL_PAINTS);
/** The interface's colours, and those of the bars after them. */
export const REEL_PALETTE: readonly string[] = [...PALETTE, ...Object.values(REEL_PAINTS)];
const inkOf = (letter: string): number => {
  const at = LETTERS.indexOf(letter);
  return at < 0 ? 0 : PALETTE.length + at;
};

/** The colours a bar is drawn in, and the shape of the fish on it. */
export interface ReelInks {
  rim: number;
  track: number;
  /** The bar without the fish in it, and with it. */
  rest: number;
  fill: number;
  /** A second shade on it, wherever `weave` has a `#`. */
  grain: number;
  weave: readonly string[];
  /** The fish while the bar misses it. Else it is dark. */
  mark: number;
  fish: readonly string[];
}

/** The bar as it is without a rod's own, or for whoever wants it plain. */
export const PLAIN_INKS: ReelInks = {
  rim: CREAM,
  track: NAVY,
  rest: LIFT,
  fill: GREEN,
  grain: GREEN,
  weave: ['.'],
  mark: GOLD,
  fish: ['#...###..', '##.#####.', '#########', '##.#####.', '#...###..'],
};

export function inksOf(bar: ReelBar | undefined): ReelInks {
  if (!bar) return PLAIN_INKS;
  const { rim, track, rest, fill, grain, weave, mark, fish } = bar;
  return {
    rim: inkOf(rim),
    track: inkOf(track),
    rest: inkOf(rest),
    fill: inkOf(fill),
    grain: inkOf(grain),
    weave,
    mark: inkOf(mark),
    fish,
  };
}

/** Lays a bar's second shade over a stretch of its fill. The pattern belongs to the bar and moves with it. */
export function weaveOver(
  sprite: Sprite,
  { grain, weave }: ReelInks,
  left: number,
  top: number,
  width: number,
  height: number,
): void {
  for (let y = 0; y < height; y++) {
    const row = weave[y % weave.length] ?? '';
    for (let x = 0; x < width; x++) {
      if (row[x % row.length] === '#') sprite.cells[(top + y) * sprite.width + left + x] = grain;
    }
  }
}

/** A picture of letters as a sprite. */
function pictureOf(rows: readonly string[], flip = false): Sprite {
  const width = rows[0]?.length ?? 0;
  const sprite = blank(width, rows.length);
  rows.forEach((row, y) => {
    for (let x = 0; x < width; x++) {
      sprite.cells[y * width + (flip ? width - 1 - x : x)] = inkOf(row[x] ?? '.');
    }
  });
  return sprite;
}

/** Room round the bar for its ends and its ornament, with a dark line round them. */
export const DRESSED = {
  side: REEL_ART.cap.wide - REEL_ART.cap.over + 1,
  head: REEL_ART.crest.tall + 1,
  foot: 2,
} as const;

/** How tall the reel's own bar is, for which the ends are drawn. That of the great fights is taller. */
const REEL_TALL = 20;

/** An end for a bar this tall: one that reaches up to the meter grows in its middle with the bar. */
function capFor({ cap }: ReelBar, tall: number): readonly string[] {
  if (cap.length < REEL_TALL - 1) return cap;
  const middle = Math.floor(cap.length / 2);
  const more = new Array<string>(Math.max(0, tall - REEL_TALL)).fill(cap[middle] ?? '');
  return [...cap.slice(0, middle), ...more, ...cap.slice(middle)];
}

/** Puts a rod's ends and ornament round a drawn bar, which lies `side` from the left and `head` down. */
export function dressed(core: Sprite, bar: ReelBar, picture = 0): Sprite {
  const { side, head, foot } = DRESSED;
  const width = core.width + side * 2;
  const height = core.height + head + foot;
  const round = blank(width, height);
  const crest = pictureOf(bar.crest[picture % bar.crest.length] ?? []);
  overlay(round, crest, Math.floor((width - crest.width) / 2), head - crest.height);
  const cap = capFor(bar, core.height);
  const capTop = head + core.height + 1 - cap.length;
  overlay(round, pictureOf(cap), 1, capTop);
  overlay(round, pictureOf(cap, true), width - 1 - REEL_ART.cap.wide, capTop);
  // A dark line round all of it, so that it shows on bright water.
  const { cells } = round;
  const lined = Uint8Array.from(cells);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const at = y * width + x;
      if (cells[at]) continue;
      const near =
        (x > 0 && cells[at - 1]) ||
        (x < width - 1 && cells[at + 1]) ||
        cells[at - width] ||
        cells[at + width];
      if (near) lined[at] = DARK;
    }
  }
  const sprite = { width, height, cells: lined };
  // The bar lies over the line, and its ends over the bar's own frame.
  overlay(sprite, core, side, head);
  overlay(sprite, pictureOf(cap), 1, capTop);
  return overlay(sprite, pictureOf(cap, true), width - 1 - REEL_ART.cap.wide, capTop);
}

/** Which rod's dress the player's bar wears now, for the reel and for the fights with great ones. */
export class BarDress {
  /** Whoever wants the plain bar has it (Settings). */
  plain = false;
  /** Ornaments that move hold still, for whoever asked for less flashing. */
  calm = false;
  private rod: ReelBar | undefined;

  wear(rodId: string): void {
    this.rod = REEL_BARS[rodId];
  }

  get bar(): ReelBar | undefined {
    return this.plain ? undefined : this.rod;
  }

  /** Which picture of the ornament it is time for. */
  picture(seconds: number): number {
    const count = this.bar?.crest.length ?? 1;
    return this.calm ? 0 : Math.floor(seconds * REEL_ART.crestSpeed) % count;
  }

  /** Changes whenever it would be drawn differently. */
  key(seconds: number): string {
    return this.bar ? `${this.bar.cap.join('')}${this.picture(seconds)}` : '';
  }

  /** Lets the foot of a dressed bar, and `more` pixels under it, hang under where the plain one ends, so that the bar stays in its place. */
  hang(canvas: HTMLCanvasElement, pixel: number, devicePixelRatio: number, more = 0): void {
    const foot = (this.bar ? DRESSED.foot : 0) + more;
    const under = foot > 0 ? `${(-foot * pixel) / devicePixelRatio}px` : '';
    if (canvas.style.marginBottom !== under) canvas.style.marginBottom = under;
    // What is said over the bar makes room for its ornament (index.html).
    canvas.classList.toggle('dressed', this.bar !== undefined);
  }
}
