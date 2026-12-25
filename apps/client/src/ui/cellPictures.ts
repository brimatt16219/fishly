import { drawnWith, GEAR_COLORS } from './gearIcons';
import { paint, type Sprite } from './pixelArt';

/**
 * The small marks on a cell of the bag or a shop, on its filters, and the
 * bags themselves, in the letters of `gearIcons.ts`. Each says by its outline
 * what a colour says as well: a full coin can be paid, a hollow one cannot.
 */
export const CELL_PICTURES = {
  // ------------------------------------------------------------- in the corner of a cell
  star: [
    '....y....',
    '...yyy...',
    '...yyy...',
    'yyyyyyyyy',
    '.yyyyyyy.',
    '..yyyyy..',
    '..yyyyy..',
    '.yyy.yyy.',
    '.y.....y.',
  ],
  'star-off': [
    '....s....',
    '...s.s...',
    '...s.s...',
    'ssss.ssss',
    '.s.....s.',
    '..s...s..',
    '..s.s.s..',
    '.s.s.s.s.',
    '.s.....s.',
  ],
  tick: [
    'yyyyyyyyy',
    'yyyyyyyyy',
    'yyyyyyyky',
    'yyyyyykky',
    'ykyyykkyy',
    'ykkykkyyy',
    'yykkkyyyy',
    'yyykyyyyy',
    'yyyyyyyyy',
  ],
  'tick-off': [
    'sssssssss',
    's.......s',
    's.......s',
    's.......s',
    's.......s',
    's.......s',
    's.......s',
    's.......s',
    'sssssssss',
  ],
  lock: [
    '..sssss..',
    '.ss...ss.',
    '.ss...ss.',
    'ttttttttt',
    'ttttktttt',
    'tttkkkttt',
    'ttttktttt',
    'ttttttttt',
  ],
  /** Ten of it at once. */
  ten: ['......y.yyy', '..y..yy.y.y', '..y...y.y.y', 'yyyyy.y.y.y', '..y...y.y.y', '..y...y.yyy'],
  /** Followed, as a flag on a pole. */
  flag: [
    'nrrrr....',
    'nrrrrrrr.',
    'nrrrrrrrr',
    'nrrrrrrr.',
    'nrrrr....',
    'n........',
    'n........',
    'n........',
  ],
  'flag-off': [
    'sssss....',
    's....sss.',
    's.......s',
    's....sss.',
    'sssss....',
    's........',
    's........',
    's........',
  ],
  // ------------------------------------------------------------- on the picture and in the foot
  special: ['...a...', '...a...', '..www..', 'aawwwaa', '..www..', '...a...', '...a...'],
  fresh: ['.ll.', 'llll', 'llll', '.ll.'],
  coin: ['.yyy.', 'ywyyy', 'ywyyy', 'yyyyo', '.yoo.'],
  'coin-short': ['.sss.', 's...s', 's...s', 's...s', '.sss.'],
  xp: ['l.l.lll', 'l.l.l.l', '.l..lll', 'l.l.l..', 'l.l.l..'],
  /** Something that is no picture by itself: clothes, or a title. */
  gift: ['..rr.rr..', '...rrr...', 'ppppypppp', 'ppppypppp', '.pppyppp.', '.pppyppp.', '.pppyppp.'],
  // ------------------------------------------------------------- the filters of the bag
  sparkle: [
    '.....a......',
    '.....a......',
    '....awa.....',
    '....awa...a.',
    '.aaawwwaaaaa',
    'aawwwwwwwaa.',
    '.aaawwwaaa..',
    '....awa.....',
    '....awa..a..',
    '.....a..awa.',
    '.....a...a..',
  ],
  'new-one': [
    '....ll....',
    '...llll...',
    '...llll...',
    '...llll...',
    '...llll...',
    '....ll....',
    '....ll....',
    '..........',
    '....ll....',
    '...llll...',
    '....ll....',
  ],
  gem: [
    '..bbbbbbbb..',
    '.baabaabaab.',
    'baaabaabaaab',
    'bbbbbbbbbbbb',
    '.baabaabaab.',
    '..babaabab..',
    '...bbaabb...',
    '....baab....',
    '.....bb.....',
  ],
  isle: [
    '...gg.gg....',
    '..ggggggg...',
    '.gg.ggn.gg..',
    '.g..gn..gg..',
    '....nn...g..',
    '....nn......',
    '....nn......',
    '..tttttttt..',
    '.tttttttttt.',
    'bbbbbbbbbbbb',
    '.bb.bbb.bbb.',
  ],
  order: [
    'wwwwwwwwwwww',
    'wwwwwwwwwwww',
    '............',
    'wwwwwwwww...',
    'wwwwwwwww...',
    '............',
    'wwwwww......',
    'wwwwww......',
    '............',
    'www.........',
    'www.........',
  ],
  // ------------------------------------------------------------- the bags, by their ids
  /** A drawer for tackle that has nothing in it, and the almanac that lies on top. */
  drawer: [
    'nnnnnnnnnnnn',
    'nttttttttttn',
    'ntnnnnnnnntn',
    'ntnkkkkkkntn',
    'ntnnnnnnnntn',
    'nttttyyttttn',
    'ntttyyyytttn',
    'nttttttttttn',
    'nnnnnnnnnnnn',
    'nn........nn',
  ],
  almanac: [
    '.eeeeeeeee..',
    'eerrrrrrree.',
    'errryyrrrre.',
    'erryyrrrrre.',
    'erryrrrryre.',
    'erryyrrrrre.',
    'errryyrrrre.',
    'errrrrrrrre.',
    'ewwwwwwwwwe.',
    'eeeeeeeeeee.',
    '...yy.......',
    '...y........',
  ],
  'no-bait': [
    '...ssss...',
    '...s..s...',
    '...ssss...',
    '....ss....',
    '....ss....',
    '....ss....',
    '....ss..s.',
    's...ss.ss.',
    'ss..ss..s.',
    '.ss.ss.ss.',
    '..ssssss..',
    '...ssss...',
  ],
  'old-satchel': [
    '....nnnn....',
    '..nn....nn..',
    '.n........n.',
    '.nnnnnnnnnn.',
    'nttttttttttn',
    'nttttttttttn',
    'nnttttttttnn',
    '.nnnnyynnnn.',
    '.nttttttttn.',
    '.nttttttttn.',
    '..nnnnnnnn..',
  ],
  'wicker-creel': [
    '..nnnnnnnn..',
    '.nttttttttn.',
    'nnnnnnnnnnnn',
    'tnttnttnttnt',
    'nttnttnttntt',
    'ttnttnttnttn',
    'tnttnttnttnt',
    'nttnttnttntt',
    '.tnttnttntt.',
    '.nnnnnnnnnn.',
  ],
  'oilskin-pack': [
    '....yyyy....',
    '...yo..oy...',
    '..yyyyyyyy..',
    '.yyyyyyyyyy.',
    '.yooooooooy.',
    '.yyyyyyyyyy.',
    'oyyyyyyyyyyo',
    'oyyokkkkoyyo',
    'oyyokyykoyyo',
    '.yyokkkkoyy.',
    '.yyyyyyyyyy.',
    '..oooooooo..',
  ],
  'netmenders-sack': [
    '....t..t....',
    '....tttt....',
    '....rrrr....',
    '...tttttt...',
    '..ttwttwtt..',
    '.ttwttwttwt.',
    '.twttwttwtt.',
    'ttttwttwttwt',
    'ttwttwttwttt',
    'twttwttwttwt',
    '.ttwttwttwt.',
    '..tttttttt..',
  ],
  'dockhands-trunk': [
    '.eeeeeeeeeeee.',
    'errrryrryrrrre',
    'errrryrryrrrre',
    'eeeeeeyyeeeeee',
    'errrreyyerrrre',
    'errrryrryrrrre',
    'errrryrryrrrre',
    'eeeeeeeeeeeeee',
    '.kk........kk.',
  ],
  'barrel-pack': [
    '...ssssss...',
    '..nttnnttn..',
    '.nttnttnttn.',
    '.iiiiiiiiii.',
    'nttnttttnttn',
    'nttnttttnttn',
    'nttnttttnttn',
    '.iiiiiiiiii.',
    '.nttnttnttn.',
    '..nttnnttn..',
    '...ssssss...',
  ],
  'harbourmasters-chest': [
    '..bbbbbbbbbb..',
    '.byyyyyyyyyyb.',
    'bbybbbbbbbbybb',
    'byybbbbbbbbyyb',
    'yyyyyyyyyyyyyy',
    'bbybbywwybbybb',
    'bbybbywwybbybb',
    'bbybbbyybbbybb',
    'bbybbbbbbbbybb',
    'yyyyyyyyyyyyyy',
  ],
} as const satisfies Record<string, readonly string[]>;

export type CellPicture = keyof typeof CELL_PICTURES;

export const isCellPicture = (id: string): id is CellPicture => id in CELL_PICTURES;

/** A mark's drawing, with its dark line. */
export const cellSprite = (picture: CellPicture): Sprite => drawnWith(CELL_PICTURES[picture], 'k');

/** Pictures painted once and for all, as rules of a style sheet of their own. */
const once = new Map<string, string>();
let sheet: HTMLStyleElement | undefined;

/**
 * A picture that stands many times on one page: it is painted once and is the
 * background of each, as hundreds of canvases take a while to make. `name`
 * tells it from others.
 */
export function pixelMark(name: string, make: () => HTMLCanvasElement | undefined): HTMLElement {
  const mark = document.createElement('i');
  mark.setAttribute('aria-hidden', 'true');
  const key = `${name}@${window.devicePixelRatio}`;
  let className = once.get(key);
  if (className === undefined) {
    className = `pixel-mark-${once.size}`;
    once.set(key, className);
    const canvas = make();
    if (canvas) {
      if (!sheet) {
        sheet = document.createElement('style');
        document.head.append(sheet);
      }
      const { width, height } = canvas.style;
      sheet.append(
        `.${className}{display:block;flex:none;width:${width};height:${height};image-rendering:pixelated;background:url("${canvas.toDataURL()}") 0 0/100% 100% no-repeat}`,
      );
    }
  }
  mark.className = className;
  return mark;
}

/** One of these pictures, `scale` CSS pixels to each of its own. */
export function cellMark(picture: CellPicture, scale = 2): HTMLElement {
  return pixelMark(`${picture} ${scale}`, () => {
    const canvas = document.createElement('canvas');
    const ratio = window.devicePixelRatio;
    paint(canvas, cellSprite(picture), GEAR_COLORS, Math.max(1, Math.round(scale * ratio)), ratio);
    return canvas;
  });
}
