import type { Season, Weather } from '@fishly/content';
import { BLUE, CREAM, GOLD, GREEN, MUTED, ORANGE, PINK, SHADE, VIOLET } from './palette';
import { blank, type Sprite } from './pixelArt';

/*
 * The small pictures for each weather and season, nine interface pixels a
 * side, drawn as rows of letters. Each letter is a colour of the
 * interface's palette (`palette.ts`), and a dot is empty.
 */

const COLOURS: Readonly<Record<string, number>> = {
  c: CREAM,
  g: GOLD,
  s: SHADE,
  m: MUTED,
  l: GREEN,
  b: BLUE,
  p: PINK,
  o: ORANGE,
  v: VIOLET,
};

const WEATHER_PICTURES: Readonly<Record<Weather, readonly string[]>> = {
  clear: [
    '....g....',
    '.g.....g.',
    '...ggg...',
    '..ggggg..',
    'g.ggggg.g',
    '..ggggg..',
    '...ggg...',
    '.g.....g.',
    '....g....',
  ],
  rain: [
    '...ccc...',
    '..ccccc..',
    '.ccccccc.',
    'ccccccccc',
    '.sssssss.',
    '.........',
    '.b..b..b.',
    'b..b..b..',
    '.........',
  ],
  fog: [
    '.........',
    '..ccccc..',
    '.........',
    'mmmmmmm..',
    '.........',
    '..ccccccc',
    '.........',
    '.mmmmmm..',
    '.........',
  ],
  wind: [
    '.....cc..',
    '.......c.',
    'cccccccc.',
    '.........',
    'mmmmmmm..',
    '.......m.',
    '.....mm..',
    'cccc.....',
    '.........',
  ],
  storm: [
    '...mmm...',
    '..mmmmm..',
    '.mmmmmmm.',
    'mmmmmmmmm',
    '....gg...',
    '...gg....',
    '..gggg...',
    '....g....',
    '...g.....',
  ],
  rainbow: [
    '.........',
    '..ooooo..',
    '.ogggggo.',
    'ogglllggo',
    'oglbbblgo',
    'oglb.blgo',
    'oglb.blgo',
    'cccc.cccc',
    '.........',
  ],
  eclipse: [
    '....g....',
    '.g.....g.',
    '...ggg...',
    '..gg.....',
    'g.gg....g',
    '..gg.....',
    '...ggg...',
    '.g.....g.',
    '....g....',
  ],
  stars: [
    '......c..',
    '.....ccc.',
    '......c..',
    '.....g...',
    '..g.g....',
    '.gggo....',
    'ggggg....',
    '.ggg.....',
    '.g.g.....',
  ],
  aurora: [
    '.........',
    'v..v...v.',
    'v.vv..vv.',
    'vvb.vvbb.',
    'bbb.bbll.',
    'll..bll..',
    'l...ll...',
    '....l....',
    '.........',
  ],
};

const SEASON_PICTURES: Readonly<Record<Season, readonly string[]>> = {
  spring: [
    '...ppp...',
    '...ppp...',
    '.pp.p.pp.',
    '.pppgppp.',
    '.pp.p.pp.',
    '...ppp...',
    '...plp...',
    '....l....',
    '....l....',
  ],
  summer: [
    '.........',
    '....g....',
    '.g.ggg.g.',
    '..ggggg..',
    '..ggggg..',
    '.........',
    'bb.bbb.bb',
    '.bbb.bbb.',
    '.........',
  ],
  autumn: [
    '......oo.',
    '...ooooo.',
    '..ooogoo.',
    '.ooogooo.',
    '.oogoooo.',
    '.ogoooo..',
    '.goooo...',
    'g........',
    '.........',
  ],
  winter: [
    '....c....',
    '.c..c..c.',
    '..c.c.c..',
    '...ccc...',
    'ccccccccc',
    '...ccc...',
    '..c.c.c..',
    '.c..c..c.',
    '....c....',
  ],
};

function drawn(rows: readonly string[]): Sprite {
  const sprite = blank(rows[0]?.length ?? 0, rows.length);
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      sprite.cells[y * sprite.width + x] = COLOURS[row[x] ?? '.'] ?? 0;
    }
  });
  return sprite;
}

export const weatherIcon = (weather: Weather): Sprite => drawn(WEATHER_PICTURES[weather]);
export const seasonIcon = (season: Season): Sprite => drawn(SEASON_PICTURES[season]);
