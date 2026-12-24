import { GEAR_AURA_SHAPES, type GearAuraShape } from '@fishly/content';

/*
 * The little pictures that auras are made of (`packages/content/src/gearAuras.ts`),
 * drawn here pixel by pixel. Each has two colours, given by whoever uses it: `#` is
 * the main one and `o` the second. They stand side by side in one strip.
 */

/** Pixels across and down. Odd, so that each has a middle pixel. */
export const AURA_PICTURE = 7;

/** Rows from the top, on one line. */
const DRAWN: Record<GearAuraShape, string> = {
  dot: '......./......./......./...#.../......./......./.......',
  pair: '......./......./...#.../..#o#../...#.../......./.......',
  plus: '......./......./...#.../..#o#../...#.../......./.......',
  star: '......./...#.../...#.../.##o##./...#.../...#.../.......',
  bigStar: '...#.../...#.../..#o#../##ooo##/..#o#../...#.../...#...',
  streak: '......./......./....oo./..###../.##..../#....../.......',
  bubble: '......./..###../.#o..#./.#...#./.#...#./..###../.......',
  smallBubble: '......./......./..##.../.#o.#../.#..#../..##.../.......',
  bud: '......./......./...#.../..#o#../..###../......./.......',
  polyp: '......./.#.#.#./..#o#../.#ooo#./..#o#../.#.#.#./.......',
  ripple: '......./......./..###../.#...#./..ooo../......./.......',
  wideRipple: '......./......./.#####./#.....#/.ooooo./......./.......',
  drop: '......./...#.../...#.../..###../..#o#../..###../.......',
  crescent: '......./..###../...##../....##./...##../..###../.......',
  moon: '..###../.##o##./##ooo##/#ooooo#/##ooo##/.##o##./..###..',
  note: '...#.../...##../...#.#./...#.../.###.../.##..../.......',
  notes: '......./..#####/..o...#/..#...#/.##..##/.##..##/.......',
  sleep: '......./.#####./....#../...#.../..#..../.#####./.......',
  flame: '...#.../...##../..###../.##o##./.#ooo#./..#o#../.......',
  flameLeft: '...#.../..##.../..###../.##o##./.#ooo#./..#o#../.......',
  ember: '......./......./..##.../..#o#../...#.../......./.......',
  steam: '......./..##.../.#oo#../.#ooo#./..#oo#./...##../.......',
  flake: '......./...#.../.#.#.#./..#o#../.#.#.#./...#.../.......',
  bigFlake: '..#.#../#..#..#/.##o##./..ooo../.##o##./#..#..#/..#.#..',
  crystal: '......./...o.../..#o#../..#o#../..#.#../...#.../.......',
  lamp: '...#.../..###../.#ooo#./.#ooo#./.#ooo#./..###../.......',
  moth: '......./##...##/#o#.#o#/.#o#o#./..###../.#...#./.......',
  mothShut: '......./..#.#../..#.#../..#o#../..#o#../...#.../.......',
  eye: '......./..###../.#ooo#./#oo#oo#/.#ooo#./..###../.......',
  eyeNarrow: '......./......./.#####./#oo#oo#/.#####./......./.......',
  eyeShut: '......./......./......./#.....#/.#####./......./.......',
  mask: '.#####./#######/#oo#oo#/#o###o#/.#####./..#o#../...#...',
  footLeft: '......./.##..../.##..../......./.#...../......./.......',
  footRight: '......./....##./....##./......./....#../......./.......',
  pane: '......./.#####./.#o#.#./.#####./.#.#o#./.#####./.......',
  paneTurned: '......./..###../..#o#../..###../..#o#../..###../.......',
  bone: '......./.#...../##.#.../..##.../...##../....#.#/.....#.',
  petal: '......./......./..##.../..#o#../...##../......./.......',
  letter: '......./######./#o##o#./#.oo.#./#....#./######./.......',
  coin: '......./..###../.##o##./.#oo##./.##o##./..###../.......',
  wisp: '....#../...#.../..##.../.####../.#oo##./.#oo#../..##...',
};

/** Where a picture stands in the strip. */
export const auraShapeIndex = (shape: GearAuraShape): number => GEAR_AURA_SHAPES.indexOf(shape);

/** The two colours of a pixel, or nothing: 0, 1 for the main one and 2 for the second. */
export const AURA_PIXELS: Readonly<Record<GearAuraShape, Uint8Array>> = Object.fromEntries(
  GEAR_AURA_SHAPES.map((shape) => {
    const rows = DRAWN[shape].split('/');
    if (rows.length !== AURA_PICTURE || rows.some((row) => row.length !== AURA_PICTURE)) {
      throw new Error(`The aura's picture "${shape}" is not ${AURA_PICTURE} by ${AURA_PICTURE}`);
    }
    return [shape, Uint8Array.from(rows.join(''), (at) => (at === '#' ? 1 : at === 'o' ? 2 : 0))];
  }),
) as unknown as Record<GearAuraShape, Uint8Array>;

/** The strip as a graphics card reads it: how much is there in the last channel, and the main colour's share in the first. */
export function auraStrip(): { data: Uint8Array; width: number; height: number } {
  const width = AURA_PICTURE * GEAR_AURA_SHAPES.length;
  const height = AURA_PICTURE;
  const data = new Uint8Array(width * height * 4);
  GEAR_AURA_SHAPES.forEach((shape, frame) => {
    AURA_PIXELS[shape].forEach((ink, i) => {
      if (ink === 0) return;
      const x = frame * AURA_PICTURE + (i % AURA_PICTURE);
      const y = height - 1 - Math.floor(i / AURA_PICTURE);
      const main = ink === 1 ? 255 : 0;
      data.set([main, main, main, 255], (y * width + x) * 4);
    });
  });
  return { data, width, height };
}
