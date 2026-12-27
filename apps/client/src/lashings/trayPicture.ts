import type { GrabRules } from '@fishly/content';
import type { Tray } from '@fishly/shared';
import { drawnWith, GEAR_COLORS } from '../ui/gearIcons';
import { blank, fill, overlay, type Sprite } from '../ui/pixelArt';

/** What lies on the tray, each about 13 pixels to the metre. */
export const THINGS: Readonly<Record<string, readonly string[]>> = {
  tin: ['sssssssss', 'siiiiiiis', 'rrrrrrrrr', 'rwwwwwwwr', 'rrwwwwwrr', 'rrrrrrrrr', 'sssssssss'],
  boot: [
    '..nnnnn....',
    '..nnnnn....',
    '..tnnnn....',
    '..nnnnn....',
    '..tnnnnn...',
    '..nnnnnnnn.',
    '.nnnnnnnnnn',
    '.iiiiiiiiii',
    '.ii...iiiii',
  ],
  leg: [
    'eee.............',
    'eeennn..........',
    'eeettttttnn.....',
    'eeettttttttttttn',
    'eeettttttnn...ii',
    'eeennn..........',
    'eee.............',
  ],
  clock: [
    '....nnnn...',
    '..nnyyyynn.',
    '.nywwkwwyn.',
    '.nwwwkwwwn.',
    '.nwwwkwwwn.',
    '.nwwwkkkwn.',
    '.nywwwwwyn.',
    '..nnyyyynn.',
    '.nnnnnnnnnn',
  ],
  bell: [
    '......yy.....',
    '.....yyyy....',
    '....oyyyyo...',
    '....oywyyo...',
    '...ooywyyoo..',
    '...oyywyyyo..',
    '...oyywyyyo..',
    '..ooyyyyyyoo.',
    '.ooooooooooo.',
    '.nnnnniinnnn.',
    '......ii.....',
  ],
  barrel: [
    '..nttttttttn.',
    '.nttttttttttn',
    '.iiiiiiiiiiii',
    'nttttnttttttn',
    'nttttnttntttn',
    'ntttttttntttn',
    '.iiiiiiiiiiii',
    '.nttttttttttn',
    '..nttttttttn.',
  ],
  box: [
    '.tttttttttt.',
    'nttttttttttn',
    'nnnnnnnnnnnn',
    'ntttttttttsn',
    'ntttwwwttttn',
    'nttttttttttn',
    'nnnnnnnnnnnn',
  ],
  teapot: [
    '.....bb......',
    '...wwwwww....',
    '.bbwwbbwww.bb',
    '.b.wbwwbwwbb.',
    '.b.wwbbwwwb..',
    '.bbwwwwwwwb..',
    '...wwwwwww...',
    '....bbbbb....',
  ],
  corner: [
    'tttttttt.',
    'tttrttt..',
    'ttrtttttt',
    'ttttttt..',
    'tnnttttt.',
    'tttttt...',
    'ttt.tt...',
  ],
  chest: [
    '..nnnnnnnnnnnnnnnn..',
    '.nntnnnnnnnnnnnntnn.',
    'nnntnnnnnnnnnnnntnnn',
    'nnntnnnnnnnnnnnntnnn',
    'yyyyyyyyyyyyyyyyyyyy',
    'nnntnnnnyykynnnntnnn',
    'nnntnnnnykkynnnntnnn',
    'nnntnnnnyyyynnnntnnn',
    'nnntnnnnnnnnnnnntnnn',
    'yyyyyyyyyyyyyyyyyyyy',
  ],
};

/** The interface pixels of the picture, and how many there are to a metre. */
export const WIDE = 160;
export const HIGH = 118;
const METRE = 13;
const MIDDLE = 74;
const BOARD = 16;
const HOOK = 20;
const HULL = 18;
/** Pixels it goes by on its way up, and how many of them are above the water. */
const WAY = 300;
const DRY = 66;
/** How a thing falls: so many pixels, times the steps it has fallen, twice. */
const FALLS = 0.014;

const DEEP = ['#0d2430', '#12303d', '#173d4b', '#1d4b59', '#255a67'];
export const TRAY_COLORS: readonly string[] = [
  ...GEAR_COLORS,
  ...DEEP,
  ...['#10202b', '#8a5f3a', '#5f3f28', '#d6b684', '#7fa9b4', '#fff8e2'],
];
const DEPTH = GEAR_COLORS.length;
const FIRST = DEPTH + DEEP.length;
const [LINE, WOOD, SEAM, ROPE, SKY, FOAM] = [
  FIRST,
  FIRST + 1,
  FIRST + 2,
  FIRST + 3,
  FIRST + 4,
  FIRST + 5,
] as const;

const drawn = new Map<string, Sprite>();
function thing(id: string): Sprite {
  const known = drawn.get(id);
  if (known) return known;
  const made = drawnWith(THINGS[id] ?? THINGS.tin ?? [], 'k');
  drawn.set(id, made);
  return made;
}

/** From one point to another in whole pixels, a step at a time. */
function stroke(
  on: Sprite,
  [x0, y0]: readonly [number, number],
  [x1, y1]: readonly [number, number],
  colour: number,
): void {
  const many = Math.max(1, Math.abs(Math.round(x1 - x0)), Math.abs(Math.round(y1 - y0)));
  for (let i = 0; i <= many; i++) {
    const x = Math.round(x0 + ((x1 - x0) * i) / many);
    fill(on, x, Math.round(y0 + ((y1 - y0) * i) / many), 1, 1, colour);
  }
}

/** The tray as it hangs beside the hull: nothing on it is turned, and its boards go up in steps. */
export function trayPicture(tray: Tray, rules: Pick<GrabRules, 'tray'>): Sprite {
  const picture = blank(WIDE, HIGH);
  // How far below the rail the top of the picture is.
  const top = Math.round((1 - tray.up) * WAY) - 8;
  for (let y = 0; y < HIGH; y++) {
    const at = top + y;
    const under = at - DRY;
    const deep = Math.max(0, DEEP.length - 1 - Math.floor(under / 60));
    fill(picture, 0, y, WIDE, 1, under < 0 ? SKY : under < 2 ? FOAM : DEPTH + deep);
    if (at < 0) continue;
    fill(picture, 0, y, HULL, 1, at % 9 === 0 ? SEAM : WOOD);
    fill(picture, HULL, y, 1, 1, LINE);
  }
  const middle = Math.round((WIDE + HULL) / 2) - 3;
  const { half } = rules.tray;
  const boardAt = (x: number): number => MIDDLE - Math.round(tray.tilt * x * METRE);
  // The rope, its hook, and two lines to the ends of the boards.
  stroke(picture, [middle, 0], [middle, HOOK], ROPE);
  fill(picture, middle - 2, HOOK - 1, 5, 3, LINE);
  for (const side of [-1, 1]) {
    stroke(picture, [middle, HOOK + 1], [middle + side * half * METRE, boardAt(side * half)], ROPE);
  }
  for (let i = -half * METRE; i <= half * METRE; i++) {
    const y = boardAt(i / METRE);
    fill(picture, middle + i, y, 1, 4, LINE);
    fill(picture, middle + i, y + 1, 1, 2, i % BOARD === 0 ? SEAM : WOOD);
  }
  for (const { kind, x, fell } of tray.load) {
    const sprite = thing(kind);
    const gone = fell === undefined ? 0 : tray.step - fell;
    const low = boardAt(x) + 1 + Math.round(gone * gone * FALLS);
    if (low - sprite.height > HIGH) continue;
    const left = Math.round(middle + x * METRE - sprite.width / 2);
    overlay(picture, sprite, left, low - sprite.height);
  }
  // How far up it is.
  const all = HIGH - 18;
  const done = Math.round(all * Math.min(1, tray.up));
  fill(picture, WIDE - 9, 8, 6, HIGH - 16, LINE);
  fill(picture, WIDE - 8, 9 + all - done, 4, done, ROPE);
  return picture;
}

/** The colours of a map on paper, from 1. */
export const PAPER = ['', '#e8d6a8', '#cdb27e', '#5f3f28', '#a9c4c0', '#b9a05c', '#d8483a'];

/** Puts a picture on a canvas of its own size, which the page then shows larger by whole numbers. */
export function showInks(
  canvas: HTMLCanvasElement,
  { width, height, cells }: Sprite,
  colors: readonly string[],
  scale: number,
): void {
  const ratio = window.devicePixelRatio;
  const pixel = Math.max(1, Math.round(scale * ratio)) / ratio;
  if (canvas.width !== width) canvas.width = width;
  if (canvas.height !== height) canvas.height = height;
  canvas.style.width = `${width * pixel}px`;
  canvas.style.height = `${height * pixel}px`;
  const context = canvas.getContext('2d');
  if (!context) return;
  const image = context.createImageData(width, height);
  const inks = colors.map((one) => Number.parseInt(one.slice(1), 16));
  for (let i = 0; i < cells.length; i++) {
    const cell = cells[i] ?? 0;
    const ink = inks[cell];
    if (cell === 0 || ink === undefined) continue;
    image.data[i * 4] = ink >> 16;
    image.data[i * 4 + 1] = (ink >> 8) & 255;
    image.data[i * 4 + 2] = ink & 255;
    image.data[i * 4 + 3] = 255;
  }
  context.putImageData(image, 0, 0);
}
