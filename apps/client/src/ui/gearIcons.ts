import { PART_PICTURES } from './partIcons';
import { blank, type Sprite } from './pixelArt';

/**
 * Small pictures of baits and charms, by id, drawn as letters: each letter is
 * a colour in `INKS` and a dot is empty. A dark line is put round each.
 */
const INKS: Readonly<Record<string, string>> = {
  k: '#10202b',
  w: '#fff8e2',
  r: '#d8483a',
  e: '#8a1a28',
  p: '#f09ab0',
  o: '#f09030',
  y: '#ffd84a',
  l: '#d8ff3a',
  g: '#6fae4f',
  a: '#8ff0ff',
  b: '#4f84a8',
  v: '#9a5ad0',
  m: '#ff4ab8',
  n: '#8a5f3a',
  t: '#d6b684',
  s: '#a9bcc8',
  i: '#5a6270',
};

const PICTURES: Readonly<Record<string, readonly string[]>> = {
  lugworm: [
    '..........',
    '..nnn.....',
    '.npppn....',
    '.np.np....',
    '.....np...',
    '....np....',
    '...np...nn',
    '..np...npn',
    '..nppnnpn.',
    '...nnnnn..',
  ],
  'shore-shrimp': [
    '.......o..',
    '.oo...o...',
    'oooo.o....',
    'okoooo....',
    '.oowooo...',
    '...owooo..',
    '....owoo..',
    '...ooooo..',
    '..ro.oo...',
    '.rr.......',
  ],
  'peeler-crab': [
    'rr......rr',
    'r.r....r.r',
    'rr......rr',
    '.r.rrrr.r.',
    '..rrrrrr..',
    '..rkrrkr..',
    '.rrrrrrrr.',
    'r.rwwwwr.r',
    '.r.rrrr.r.',
    'r........r',
  ],
  'glow-grub': [
    '..........',
    '....yyy...',
    '...ylllyy.',
    '..yllwlly.',
    '.yllwwlly.',
    '.ylwwlly..',
    'ylllllyy..',
    'yklllyy...',
    '.yyyy.....',
    '..........',
  ],
  'eel-strip': [
    '.......bb.',
    '......bbs.',
    '.....bbsw.',
    '....bbsw..',
    '...bbsw...',
    '..bbsw....',
    '.bbsp.....',
    'bbsp......',
    'bsp.......',
    '.p........',
  ],
  'bread-crust': [
    '..........',
    '..nnnnnn..',
    '.nttttttn.',
    'nttwttttn.',
    'nttttwttn.',
    'ntwtttttn.',
    '.nttttttn.',
    '.nttwttn..',
    '..nnnnn...',
    '..........',
  ],
  'dancing-midge': [
    '.aa....aa.',
    'aaaa..aaaa',
    '.aaaiiaaa.',
    '..aaiiaa..',
    '...aiia...',
    '....ii....',
    '...iiii...',
    '..i.ii.i..',
    '....ii....',
    '....i.....',
  ],
  'lead-dough': [
    '..........',
    '...iiii...',
    '..isssii..',
    '.isswssii.',
    '.isswssii.',
    '.issssiii.',
    '.iissiiii.',
    '..iiiiii..',
    '...iiii...',
    '..........',
  ],
  'silver-minnow': [
    '..........',
    '..........',
    's...sss...',
    'ss.sswwss.',
    '.sssssswks',
    '.ssssssssw',
    'ss.wwwww..',
    's...www...',
    '..........',
    '..........',
  ],
  'peppered-prawn': [
    '.......t..',
    '.tt...t...',
    'titt.t....',
    'tkttti....',
    '.tittit...',
    '...ttitt..',
    '....titt..',
    '...tittt..',
    '..rt.ti...',
    '.rr.......',
  ],
  'sugared-fly': [
    '.ww....ww.',
    'wwpw..wpww',
    '.wpwmmwpw.',
    '..wwmmww..',
    '...pmmp...',
    '...mmmm...',
    '...pwmp...',
    '...mmmm...',
    '....pp....',
    '..........',
  ],
  'salted-roe': [
    '..........',
    '...oo.oo..',
    '..owoowoo.',
    '.oooooooo.',
    '.wo.owoow.',
    'oowoooowoo',
    '.oooowooo.',
    '..owoooow.',
    '...oo.oo..',
    '..w.....w.',
  ],
  'changeling-grub': [
    '..........',
    '....vvv...',
    '...vbbvvv.',
    '..bbggbbv.',
    '.gggyygbv.',
    '.gyyooyg..',
    'yooorroy..',
    'okorrro...',
    '.rrrr.....',
    '..........',
  ],
  glowpaste: [
    '....mm....',
    '...maam...',
    '..mallam..',
    '..mmaamm..',
    '.ssssssss.',
    '.siiiiiis.',
    '.smlamlas.',
    '.siiiiiis.',
    '.ssssssss.',
    '..........',
  ],
  'goldleaf-minnow': [
    '..........',
    '.w......w.',
    'y...yyy...',
    'yy.yywwyy.',
    '.yyyyyywky',
    '.yyyyyyyyw',
    'yy.ooooo..',
    'y...ooo...',
    '..w....w..',
    '..........',
  ],
  'bloodmoon-leech': [
    '..........',
    '...eeee...',
    '..errrre..',
    '.err..eee.',
    '.er.....e.',
    'err.......',
    '.err....y.',
    '.errr..ee.',
    '..errrrre.',
    '...eeee...',
  ],
  'harbour-knot': [
    '..tt..tt..',
    '.t..tt..t.',
    '.t..nt..t.',
    '..tt.nt...',
    '...nt.tt..',
    '..tt.nt.t.',
    '.t..tt..t.',
    '.t..tn..t.',
    '..tt..tt..',
    '..........',
  ],
  'salt-compass': [
    '...yyyy...',
    '..ywwwwy..',
    '.ywwrwwwy.',
    'ywwwrrwwwy',
    'ywwwrrwwwy',
    'ywwwbbwwwy',
    'ywwwbbwwwy',
    '.ywwwbwwy.',
    '..ywwwwy..',
    '...yyyy...',
  ],
  'keepers-pebble': [
    '..........',
    '...wwtt...',
    '..wwtttt..',
    '.wwtttttt.',
    '.wtyyyytt.',
    '.ttttttts.',
    '.ttkttkts.',
    '.tttttsss.',
    '..tttsss..',
    '..........',
  ],
  'thimble-bell': [
    '..........',
    '....yy....',
    '...ygga...',
    '...gagg...',
    '..ygggyy..',
    '..gagggg..',
    '..gggggg..',
    '.yyyyyyyy.',
    '....ww....',
    '..........',
  ],
  'worn-cork': [
    '..........',
    '...tttt...',
    '..tnttnt..',
    '..tttttt..',
    '..ntttnt..',
    '..tttttt..',
    '..ttnttt..',
    '..tttttn..',
    '...nnnn...',
    '..........',
  ],
  'moth-jar': [
    '...nnnn...',
    '..nnnnnn..',
    '..s....s..',
    '.s..yy..s.',
    '.s.wyyw.s.',
    '.s.wwww.s.',
    '.s..yy..s.',
    '.s......s.',
    '..ssssss..',
    '..........',
  ],
  'smooth-stone': [
    '..........',
    '..........',
    '...ssss...',
    '..sswwss..',
    '.sswwssss.',
    '.ssssssssi',
    '.sssssssii',
    '..sssiiii.',
    '...iiii...',
    '..........',
  ],
  'bait-tin': [
    '..........',
    '.bbbbbbbb.',
    'bwwwwwwwwb',
    '.bbbbbbbb.',
    '.bssssssb.',
    '.bsrrrrsb.',
    '.bssssssb.',
    '.bbbbbbbb.',
    '..........',
    '..........',
  ],
  'bright-scale': [
    '..........',
    '...aabb...',
    '..aaabbv..',
    '.aawabbvv.',
    '.aaaabvvv.',
    '.gaaabvvm.',
    '.ggaavvmm.',
    '..ggyvmm..',
    '...yymm...',
    '....y.....',
  ],
  'owl-feather': [
    '......wwt.',
    '....wwtnwt',
    '...wnnwtwt',
    '..wwwwnnnt',
    '..wnnwwwt.',
    '..wwtnnnt.',
    '..wnwwwt..',
    '..twnnt...',
    '.n........',
    'n.........',
  ],
};

const LETTERS = Object.keys(INKS);
/** The colours of these pictures, for `paint`. 0 is empty, as always. */
export const GEAR_COLORS: readonly string[] = ['', ...Object.values(INKS)];

/** The picture of a bait, a charm, a part or a relic, with its dark line. Nothing for one with no picture. */
export function gearIcon(id: string): Sprite | undefined {
  const rows = PICTURES[id] ?? PART_PICTURES[id];
  return rows && drawnWith(rows, 'k');
}

/** Only the shape of one, for something not found yet. */
export function darkIcon(id: string): Sprite | undefined {
  const rows = PICTURES[id] ?? PART_PICTURES[id];
  return (
    rows &&
    drawnWith(
      rows.map((row) => row.replace(/[^.]/g, 'i')),
      'k',
    )
  );
}

/** A picture drawn in these letters, with a line round it in one of them. */
export function drawnWith(rows: readonly string[], line: string): Sprite {
  const rim = LETTERS.indexOf(line) + 1;
  const width = Math.max(...rows.map((row) => row.length)) + 2;
  const height = rows.length + 2;
  const sprite = blank(width, height);
  const inked = (x: number, y: number): boolean => (rows[y - 1]?.[x - 1] ?? '.') !== '.';
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const letter = rows[y - 1]?.[x - 1] ?? '.';
      if (letter !== '.') sprite.cells[y * width + x] = LETTERS.indexOf(letter) + 1;
      else if (inked(x - 1, y) || inked(x + 1, y) || inked(x, y - 1) || inked(x, y + 1)) {
        sprite.cells[y * width + x] = rim;
      }
    }
  }
  return sprite;
}
