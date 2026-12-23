import { chooseInterfacePixel } from '../render/resolution';
import { TEXT_POINTS } from './interfaceFont';
import { blank, paint, type Sprite } from './pixelArt';

/**
 * The edges of panels, buttons and fields, and the mouse pointer, drawn pixel
 * by pixel like everything else in the interface. Style sheets can only draw
 * straight lines and smooth curves, so each edge is a small picture here,
 * handed to the page as a style variable: the style sheet cuts it into nine
 * and lays it round a box of any size (`border-image`), corners as they are
 * and the sides drawn out. The middle is left clear for the box's own colour.
 *
 * They are in the pixels of ordinary text, `--px`, whole on every screen.
 */

/** The letters of the drawings below. `.` is clear. */
const INKS = {
  /** The dark line round everything, which shows on grass, sand and water alike. */
  k: '#10202b',
  /** The light line inside it. */
  c: '#f4ead0',
  /** That line in shade: the foot of a button. */
  s: '#b8a67c',
  /** The same two in gold, for what is finished or new. */
  g: '#ffd84a',
  /** A quiet line. */
  q: '#4a6a86',
  w: '#fff8e2',
} as const;

const LETTERS = Object.keys(INKS);
const COLOURS = ['', ...Object.values(INKS)];

/** A line round a box, with its corners cut. Two pixels thick, and a third where a corner turns in. */
const line = (ink: 'c' | 'g' | 'q'): string[] =>
  ['..kkk..', '.kLLLk.', 'kLL.LLk', 'kL...Lk', 'kLL.LLk', '.kLLLk.', '..kkk..'].map((row) =>
    row.replaceAll('L', ink),
  );

/** How many pixels of a drawing belong to each edge: top, right, bottom and left. */
type Cut = readonly [number, number, number, number];

interface Frame {
  rows: readonly string[];
  cut: Cut;
}

const EVEN: Cut = [3, 3, 3, 3];

/** The drawings, by the name the style sheet knows them by. */
export const FRAMES = {
  /** Panels, fields and whatever else just lies there. */
  line: { rows: line('c'), cut: EVEN },
  /** The same in gold. */
  gold: { rows: line('g'), cut: EVEN },
  quiet: { rows: line('q'), cut: EVEN },
  /** A button: it stands up from its panel, on a foot. */
  key: {
    rows: ['..kkk..', '.kccck.', 'kcc.cck', 'kc...ck', 'kcc.cck', 'kscccsk', '.ksssk.', '..kkk..'],
    cut: [3, 3, 4, 3],
  },
  /** A button held down: its foot is gone, and it lies a pixel lower. */
  down: {
    rows: ['.......', '..kkk..', '.kccck.', 'kcc.cck', 'kc...ck', 'kcc.cck', '.kccck.', '..kkk..'],
    cut: [4, 3, 3, 3],
  },
  /** One dark line, for colours to choose from and for what people say. */
  chip: { rows: ['.kkk.', 'kk.kk', 'k...k', 'kk.kk', '.kkk.'], cut: [2, 2, 2, 2] },
} as const satisfies Record<string, Frame>;

interface Pointer {
  rows: readonly string[];
  /** The pixel that points. */
  at: readonly [number, number];
}

const POINTERS = {
  pointer: {
    at: [0, 0],
    rows: [
      'k.........',
      'kk........',
      'kwk.......',
      'kwwk......',
      'kwwwk.....',
      'kwwwwk....',
      'kwwwwwk...',
      'kwwwwwwk..',
      'kwwwwwwwk.',
      'kwwwwwkkkk',
      'kwwkwwk...',
      'kwk.kwwk..',
      'kk..kwwk..',
      '.....kk...',
    ],
  },
  /** Over whatever can be pressed. */
  hand: {
    at: [4, 0],
    rows: [
      '....kk......',
      '...kwwk.....',
      '...kwwk.....',
      '...kwwkkk...',
      '...kwwkwwkk.',
      '.kkkwwkwwkwk',
      'kwwkwwwwwwwk',
      'kwwwwwwwwwwk',
      '.kwwwwwwwwwk',
      '.kwwwwwwwwwk',
      '..kwwwwwwwk.',
      '..kwwwwwwwk.',
      '...kwwwwwk..',
      '...kkkkkkk..',
    ],
  },
  /** Over a field to type in. */
  caret: {
    at: [2, 5],
    rows: [
      'kk.kk',
      'kwkwk',
      '.kwk.',
      '.kwk.',
      '.kwk.',
      '.kwk.',
      '.kwk.',
      '.kwk.',
      '.kwk.',
      'kwkwk',
      'kk.kk',
    ],
  },
} as const satisfies Record<string, Pointer>;

/** A drawing as a sprite in `COLOURS`. */
export function drawn(rows: readonly string[]): Sprite {
  const width = rows[0]?.length ?? 0;
  const sprite = blank(width, rows.length);
  rows.forEach((row, y) => {
    for (let x = 0; x < width; x++) {
      sprite.cells[y * width + x] = LETTERS.indexOf(row[x] ?? '.') + 1;
    }
  });
  return sprite;
}

let shownFor: number | undefined;

/**
 * Hands the page its frames and pointers, drawn for this screen: `--frame-key`
 * and so on are the pictures, and `--cut-key` where to cut each, in its own
 * pixels. Does nothing if they are as they were.
 */
export function setFrames(root: HTMLElement, devicePixelRatio: number): void {
  if (shownFor === devicePixelRatio) return;
  shownFor = devicePixelRatio;
  const pixel = chooseInterfacePixel(devicePixelRatio, TEXT_POINTS);
  const canvas = document.createElement('canvas');
  const picture = (rows: readonly string[]): string => {
    paint(canvas, drawn(rows), COLOURS, pixel, devicePixelRatio);
    return `url("${canvas.toDataURL()}")`;
  };
  for (const [name, { rows, cut }] of Object.entries(FRAMES)) {
    root.style.setProperty(`--frame-${name}`, picture(rows));
    root.style.setProperty(`--cut-${name}`, cut.map((pixels) => pixels * pixel).join(' '));
  }
  for (const [name, { rows, at }] of Object.entries(POINTERS)) {
    const [x, y] = at.map((pixels) => Math.round((pixels * pixel) / devicePixelRatio));
    // The picture is in the screen's own pixels, however many of those a CSS pixel has.
    const image = `image-set(${picture(rows)} ${devicePixelRatio}x)`;
    const instead = name === 'hand' ? 'pointer' : name === 'caret' ? 'text' : 'default';
    root.style.setProperty(`--${name}`, `${image} ${x} ${y}, ${instead}`);
  }
}
