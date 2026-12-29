import { blank, paint, type Sprite } from './pixelArt';

/**
 * The icons on buttons that have no words: the X that shuts a window, and those on the map.
 * Each is drawn with its own dark line round it, so that it shows on the button at rest and on
 * the gold of one that is pressed in.
 */
const INKS: Readonly<Record<string, string>> = {
  k: '#10202b',
  w: '#f4ead0',
  y: '#ffd84a',
  r: '#e8604c',
  g: '#5fae4e',
  b: '#4f84a8',
  t: '#8a5f3a',
};

const ICONS = {
  shut: [
    'kk....kk',
    'kwk..kwk',
    'kwwkkwwk',
    '.kwwwwk.',
    '..kwwk..',
    '.kwwwwk.',
    'kwwkkwwk',
    'kwk..kwk',
    'kk....kk',
  ],
  plus: [
    '..kkkk..',
    '..kwwk..',
    'kkkwwkkk',
    'kwwwwwwk',
    'kwwwwwwk',
    'kkkwwkkk',
    '..kwwk..',
    '..kkkk..',
  ],
  minus: ['kkkkkkkk', 'kwwwwwwk', 'kwwwwwwk', 'kkkkkkkk'],
  /** To oneself: four strokes round a spot. */
  me: [
    '....kk....',
    '...kwwk...',
    '...kwwk...',
    '.kkkwwkkk.',
    'kwwk..kwwk',
    'kwwk..kwwk',
    '.kkkwwkkk.',
    '...kwwk...',
    '...kwwk...',
    '....kk....',
  ],
  /** A mark of one's own. */
  pin: [
    '..kkkkk..',
    '.krrrrrk.',
    'krrwwrrrk',
    'krrwwrrrk',
    'krrrrrrrk',
    '.krrrrrk.',
    '..krrrk..',
    '...krk...',
    '....k....',
  ],
  /** What is shown: three sheets, one over another. */
  layers: [
    '....kk....',
    '..kkyykk..',
    'kkyyyyyykk',
    'k.kkyykk.k',
    'kwwkkkkwwk',
    'kkwwwwwwkk',
    'k.kkwwkk.k',
    'kbbkkkkbbk',
    '.kkbbbbkk.',
    '...kkkk...',
  ],
  sea: [
    '..kkkkkk..',
    '.kbbbbbbk.',
    'kbbggbbbbk',
    'kbggggbgbk',
    'kbbgggbbbk',
    'kbbbgbbbbk',
    'kbgbbbbggk',
    'kbbbbbbgbk',
    '.kbbbbbbk.',
    '..kkkkkk..',
  ],
  isle: [
    '....kkk...',
    '...kgggk..',
    '..kgggggk.',
    '..kkgtgkk.',
    '....ktk...',
    '.kkkktkkk.',
    'kyyyyyyyyk',
    'kbyyyyyybk',
    '.kbbbbbbk.',
    '..kkkkkk..',
  ],
} as const satisfies Record<string, readonly string[]>;

export type ButtonIcon = keyof typeof ICONS;

const LETTERS = Object.keys(INKS);
export const ICON_COLORS: readonly string[] = ['', ...Object.values(INKS)];

/** Rows of letters as a sprite in `ICON_COLORS`. */
export function iconSprite(rows: readonly string[]): Sprite {
  const wide = rows[0]?.length ?? 0;
  const sprite = blank(wide, rows.length);
  rows.forEach((row, y) => {
    for (let x = 0; x < wide; x++) sprite.cells[y * wide + x] = LETTERS.indexOf(row[x] ?? '.') + 1;
  });
  return sprite;
}

/** Makes a button of an icon, with its name for whoever has the page read out to them. */
export function iconButton(icon: ButtonIcon, name: string, onPress: () => void): HTMLButtonElement {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'icon-button';
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  const ratio = window.devicePixelRatio;
  paint(canvas, iconSprite(ICONS[icon]), ICON_COLORS, Math.max(1, Math.round(2 * ratio)), ratio);
  button.append(canvas);
  button.setAttribute('aria-label', name);
  button.title = name;
  button.addEventListener('click', onPress);
  return button;
}
