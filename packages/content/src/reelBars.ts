/**
 * The reel bar that comes with each rod (task 5.90): looks, and nothing else. How
 * wide the bar is, how it moves and what helps at it are the reel's own and the
 * same on every rod.
 *
 * The page draws it (`apps/client/src/ui/FishingHud.ts`) out of these small
 * pictures, one letter to a pixel, `.` for nothing. `reelBars.test.ts` holds the
 * colours apart by how light they are, so that whoever does not see them can
 * play on every one:
 *
 * - the bar is dark while it misses the fish (`rest`) and light while it has it
 *   (`fill`), with pale ends either way;
 * - the fish is light on the dark track (`mark`) and dark on the light bar.
 */

/** The colours of the pictures. */
export const REEL_PAINTS = {
  /** The line round everything, and the fish on a light bar. */
  k: '#10202b',
  K: '#0a0e18',
  w: '#f4ead0',
  W: '#ffffff',
  s: '#cdbf9c',
  i: '#e6f6ff',
  I: '#8fc4de',
  j: '#5a8fb0',
  J: '#2c4058',
  N: '#1c2a3a',
  g: '#ffd84a',
  G: '#c8a040',
  d: '#7d6124',
  o: '#f08a3c',
  O: '#b85a24',
  r: '#e0555c',
  R: '#8f3a34',
  p: '#ffb0c8',
  P: '#d65a94',
  v: '#b494f4',
  V: '#7a4f9a',
  q: '#4b3a70',
  l: '#86d67c',
  L: '#4f9a58',
  D: '#2f5a3a',
  t: '#8fe3cf',
  T: '#4cc8c2',
  u: '#2b7f92',
  U: '#1d4f5e',
  a: '#a9bcc8',
  A: '#6f7c8a',
  e: '#4a505c',
  E: '#262b36',
  b: '#d6b684',
  B: '#a87848',
  c: '#6e4b33',
  C: '#3f2d26',
  m: '#8ff0ff',
  M: '#cfdcf6',
  y: '#f6e7a0',
  Y: '#e2c878',
  h: '#ffe9c4',
  H: '#b9a585',
  F: '#c9f2e0',
  x: '#241f38',
  X: '#12303a',
  z: '#33202e',
  S: '#6a3a50',
  Z: '#2a221d',
} as const;
export type ReelPaint = keyof typeof REEL_PAINTS;

/** Pixels of the pictures. The page leaves this much room for them, on any screen. */
export const REEL_ART = {
  /** The ends: so wide, of which `over` lies on the frame and never on the track, and at most so tall. */
  cap: { wide: 6, over: 2, tall: 22 },
  /** What stands on top, in the middle. */
  crest: { wide: 15, tall: 9 },
  /** The mark of the fish: always exactly so wide, so that it says as well where the fish is. */
  fish: { wide: 9, tall: 9 },
  /** Pictures of a moving crest a second. */
  crestSpeed: 4,
} as const;

export interface ReelBar {
  /** The edge inside the dark line. */
  rim: ReelPaint;
  track: ReelPaint;
  /** The bar while the fish is out of it. */
  rest: ReelPaint;
  /** The bar while the fish is in it, and the meter as it fills. */
  fill: ReelPaint;
  /** What the bar is made of: a second shade, nearly as light, wherever `weave` has a `#`. */
  grain: ReelPaint;
  weave: readonly string[];
  /** The fish while the bar misses it, and the meter as it drains. */
  mark: ReelPaint;
  /** Its shape, nose to the right. `#` is a pixel. */
  fish: readonly string[];
  /** The left end. The right one is its mirror picture. Its foot stands a pixel under the bar. */
  cap: readonly string[];
  /** The ornament on top. More than one picture means that it moves, unless the player asked for calm. */
  crest: readonly (readonly string[])[];
}

/** Rows of a picture, written on one line. */
const art = (rows: string): readonly string[] => rows.split('/');

/** What a bar can be made of. */
const WEAVE = {
  plain: art('.'),
  planks: art('......../......../......../########/......../......../......../########'),
  brick: art('...#...../...#...../#########/........#/........#/#########'),
  slant: art('#...../.#..../..#.../...#../....#./.....#'),
  dots: art('#..../...../..#../.....'),
  ripple: art('.##...../#..#..../....#..#/.....##./......../........'),
  rungs: art('....#/....#/....#'),
  scales: art('#...#.../.#.#..../..#...../......#./#....#.#/.#..#...'),
  cloth: art('#.#./.#.#/...../.....'),
  tiles: art('....#/....#/....#/....#/#####'),
} as const;

/** Shapes for the fish that more than one bar uses. */
const FISH = {
  plain: art('#...###../##.#####./#########/##.#####./#...###..'),
  long: art('#......../##.#####./#########/##.#####./#........'),
  round: art('...####../#.######./#########/.########/#########/#.######./...####..'),
  finned: art('...##..../#...###../##.#####./#########/##.#####./#...###../....#....'),
} as const;

export const REEL_BARS: Readonly<Record<string, ReelBar>> = {
  // ------------------------------------------------ Lanternquay: hardly dressed
  'driftwood-rod': {
    rim: 'B',
    track: 'N',
    rest: 'J',
    fill: 'l',
    grain: 'l',
    weave: WEAVE.plain,
    mark: 'g',
    fish: FISH.plain,
    cap: art(
      '....bb/...bBB/..wwww/..ssss/..bBBB/...BBc/...BcB/..bBBB/..BBBB/..wwww/..ssss/...BBB/...cBB/....BB',
    ),
    crest: [art('.......cB../.B....cB.../..B.cBB..../..BBB......')],
  },
  'quayside-rod': {
    rim: 'w',
    track: 'N',
    rest: 'J',
    fill: 'l',
    grain: 'l',
    weave: WEAVE.plain,
    mark: 'g',
    fish: FISH.plain,
    cap: art(
      '..jjjj/.jIjjj/.wwwww/.jIjjj/.jIjjj/.jIjjj/.jIjjj/.jIjjj/.jIjjj/.jIjjj/.wwwww/.jIjjj/..jjjj',
    ),
    crest: [art('..www../.w...w./..www../...w.../w..w..w/ww.w.ww/.wwwww.')],
  },
  'lamplighter-rod': {
    rim: 'G',
    track: 'Z',
    rest: 'c',
    fill: 'Y',
    grain: 'y',
    weave: WEAVE.plain,
    mark: 'g',
    fish: FISH.plain,
    cap: art(
      '...GG./..GggG/.GGGGG/..cyyc/..cyyc/..cggc/..cggc/..cooc/.GGGGG/..dddd/...ccc/...ccc/...ccc/...ccc/...ccc/...GGG/..GGGG',
    ),
    crest: [
      art('....g..../...gyg.../...gyg.../..GGGGG../...G.G...'),
      art('.....g.../...gyg.../...gyg.../..GGGGG../...G.G...'),
    ],
  },

  // ------------------------------------------------ Coral Steps: stone, coral, water
  'buttress-rod': {
    rim: 'H',
    track: 'E',
    rest: 'e',
    fill: 's',
    grain: 'H',
    weave: WEAVE.brick,
    mark: 'g',
    fish: FISH.round,
    cap: art(
      '..ssss/.sswww/.HHHHH/..swwH/..swwH/..swwH/..HHHH/..swwH/..swwH/..swwH/..HHHH/..swwH/.sswwH/.HHHHH/sswwww/HHHHHH',
    ),
    crest: [art('sssssssssssss/HsswwwwwwwssH/.Hs.HsssH.sH./.HsH.....HsH./.Hs.......sH.')],
  },
  'stairwright-rod': {
    rim: 'o',
    track: 'N',
    rest: 'J',
    fill: 'h',
    grain: 'Y',
    weave: WEAVE.tiles,
    mark: 'g',
    fish: art('##......./.####..#./#########/.####..#./##.......'),
    cap: art(
      '....oo/....ww/....ww/...ooo/...www/...www/..oooo/..wwww/..wwww/.ooooo/.wwwww/.wwwww/oooooo/wwwwww/ssssss',
    ),
    crest: [
      art(
        '......oo....../......ww....../....oowwoo..../....wwwwww..../..oowwwwwwoo../..wwwwwwwwww..',
      ),
    ],
  },
  'wishribbon-rod': {
    rim: 'P',
    track: 'z',
    rest: 'S',
    fill: 'p',
    grain: 'h',
    weave: WEAVE.slant,
    mark: 'g',
    fish: art('##..##.../.######../#########/.######../##..##...'),
    cap: art(
      '..pppp/.pPPpp/..pppp/...PPP/..ggP./.gg.PP/.g..PP/.gg.pp/..g..p/.gg.PP/.g..PP/.gg.PP/..g.p./....PP/....P.',
    ),
    crest: [
      art(
        '.PP.......PP./PppP.....PppP/PpppP.g.PpppP/PppppgggppppP/PpppP.g.PpppP/.PPP.P.P.PPP./....PP.PP....',
      ),
    ],
  },
  'spillway-rod': {
    rim: 'T',
    track: 'X',
    rest: 'U',
    fill: 't',
    grain: 'F',
    weave: WEAVE.ripple,
    mark: 'h',
    fish: FISH.long,
    cap: art(
      '..ssww/.sswww/..TTtt/..uTtF/..uTTt/..uTtt/..uTtF/..uTTt/..uTtt/..uTtF/..uTTt/..uTtt/.uTtFt/.tTWtF/tWtFtW/.tt.tt',
    ),
    crest: [
      art('...tttttt.../.tTTuuuuTTt./tTu......uTt/Tt........tT/.t....W....t/............'),
      art('...tttttt.../.tTTuuuuTTt./tTu......uTt/Tt........tT/t.........t./.....W......'),
      art('...tttttt.../.tTTuuuuTTt./tTu......uTt/Tt....W...tT/.t.........t/W..........W'),
    ],
  },
  'reefheart-rod': {
    rim: 'r',
    track: 'X',
    rest: 'U',
    fill: 'o',
    grain: 'p',
    weave: WEAVE.scales,
    mark: 'y',
    fish: FISH.finned,
    cap: art(
      '.y..../.r..y./.rr.r./..r.r./y.rrr./r..rr./rr.rry/.rrrrr/...rrr/..PPPP/.PPprr/..PPPP/y.rrr./rrrrr./...rrr/..PPPP/.PpPrr/..PPPP/.rrrrr/rrPrrP',
    ),
    crest: [
      art(
        '.y...y...y.../.r.y.r...r.y./.rr..rr.r.rr./..rr.rrrr.r../...rryyyrr.../....ryyyr..../.....yyy.....',
      ),
      art(
        '.y...y...y.../.r.y.r...r.y./.rr..rr.r.rr./..rr.rrrr.r../...rroyorr.../....royor..../.....ooo.....',
      ),
    ],
  },

  // ------------------------------------------------ between the islands
  'derrick-rod': {
    rim: 'B',
    track: 'Z',
    rest: 'c',
    fill: 'b',
    grain: 'Y',
    weave: WEAVE.planks,
    mark: 'g',
    fish: FISH.plain,
    cap: art(
      '.RRRR./RrrrrR/RrGGrR/RrrrrR/.RRRR./...cb./...cb./...cb./...cb./...cb./...cb./...cb./..ccbb/..eeee/.eAAAe',
    ),
    crest: [
      art(
        '.....rr....../....rccb...../...b.cb.b..../..b..cb..bb../.b...cb....b./bbbbbbbbbbbbb/...........e./..........ee.',
      ),
    ],
  },
  'mothwing-rod': {
    rim: 'v',
    track: 'x',
    rest: 'q',
    fill: 'h',
    grain: 'y',
    weave: WEAVE.dots,
    mark: 'g',
    fish: art('.##..##../####.###./#########/####.###./.##..##..'),
    cap: art(
      '..hhhh/..hWWh/..Hhhh/..hWhh/..cccc/..hhWh/..hhhh/..HhWh/..hhhh/..cccc/..hWhh/..hhhH/..hWhh/..hhhh',
    ),
    crest: [
      art('.vv.......vv./vvgvv...vvgvv/vvvvvvhvvvvvv/.MMvvhhhvvMM./..MgMhhhMgM../..MMM.h.MMM..'),
      art('............./..vv.....vv../.vgvv.h.vvgv./.vvvvhhhvvvv./..MgMhhhMgM../...MM.h.MM...'),
    ],
  },
  'windpipe-rod': {
    rim: 'G',
    track: 'X',
    rest: 'U',
    fill: 't',
    grain: 'l',
    weave: WEAVE.rungs,
    mark: 'g',
    fish: FISH.long,
    cap: art(
      'uT..../uT..../uTuT../uTuT../uTuTuT/uTuTuT/gggggg/uTuTuT/uTuTuT/uTuTuT/gggggg/uTuTuT/uTuTuT/uTuTuT/uTuTuT/uTuTuT',
    ),
    crest: [
      art('...gg......../..grrgg....gg/.grr..grrggr./.gr....rrrr../ggg........../.g...........'),
      art('.....gg....../..ggrrgg..gg./.grrr.grggr../.gr....rrr.../ggg........../.g...........'),
    ],
  },
  'slowcoach-rod': {
    rim: 'L',
    track: 'Z',
    rest: 'c',
    fill: 'l',
    grain: 'Y',
    weave: WEAVE.dots,
    mark: 'y',
    fish: art('...###.../..#####../..#####.#/..#####.#/..#####.#/########./.######..'),
    cap: art(
      '..pp../.pggp./..pp../..L.../..LL../lL.L../llLL../.lL.lL/..LLll/..LLl./..L.../l.LL../llLL../.lLL../..LLL./.cCCCc',
    ),
    crest: [
      art(
        '...vvvv..b.b./..vhhhhv.b.b./..vhVVhv.bbb./..vhVhhv.bb../..vvhhvv.bb../.bbbbbbbbbb../bbbbbbbbbb...',
      ),
    ],
  },

  // ------------------------------------------------ made at a workbench
  'bollard-rod': {
    rim: 'B',
    track: 'E',
    rest: 'e',
    fill: 'b',
    grain: 'Y',
    weave: WEAVE.planks,
    mark: 'g',
    fish: FISH.round,
    cap: art(
      '.AAAA./AaaaAe/eAAAAe/.eeee./.cBBBc/.cBBBc/ssssss/HHHHHH/ssssss/.cBBBc/.cBBBc/.cBBBc/.cBBBc/.cBBBc/eeeeee',
    ),
    crest: [
      art('....sssss..../..ssH...Hss../.sH.......Hs./.sH.......Hs./..ssH...Hss../ssssssssssss.'),
    ],
  },
  // The rod for the clumsy: a mitten at each end, and one of them has its thumb up.
  'all-thumbs-rod': {
    rim: 'w',
    track: 'z',
    rest: 'S',
    fill: 'p',
    grain: 'h',
    weave: WEAVE.cloth,
    mark: 'g',
    fish: FISH.round,
    cap: art(
      '..rr../.rrrr./.rrrr./.rrrr./rrrrrr/rrssrr/rssssr/rrssrr/rrrrrr/rrrrrr/.rrrr./.wwww./.wssw./.wwww./.wwww.',
    ),
    crest: [
      art(
        '......rr......./......rr......./......rrrr...../....rrrrrrr..../....rrsrrrr..../....rsssrrr..../....rrsrrrr....',
      ),
      art(
        '......rr......./......rr......./......rr......./......rrrr...../....rrrrrrr..../....rrsrrrr..../....rsssrrr....',
      ),
    ],
  },
  'mosaic-rod': {
    rim: 'w',
    track: 'N',
    rest: 'J',
    fill: 'T',
    grain: 'l',
    weave: WEAVE.tiles,
    mark: 'g',
    fish: art('##..####./########./#########/########./##..####.'),
    cap: art(
      'rrwggw/rrwggw/wwwwww/TTwppw/TTwppw/wwwwww/ggwjjw/ggwjjw/wwwwww/oowTTw/oowTTw/wwwwww/ppwrrw/ppwrrw/wwwwww',
    ),
    crest: [
      art(
        '...rrggTT..../rr.ggTTppjj../TTggTTppkkrr./.rTTppjjrrgg./TTppjjrrggTT./gg.jjrrggTT../...rrggTT....',
      ),
    ],
  },
  'gullwake-rod': {
    rim: 'w',
    track: 'N',
    rest: 'J',
    fill: 'a',
    grain: 'M',
    weave: WEAVE.ripple,
    mark: 'W',
    fish: FISH.long,
    cap: art(
      '....jj/...wwj/..wwww/..wwaa/.wwwww/.wwaaa/.wwwww/wwwaaa/wwwwww/wwwaaa/NwwwwN/NNaaNN/.NNNN./..NN..',
    ),
    crest: [
      art('NN.........NN/.Nww.....wwN./..wwww.wwww../....wwWWW..../......WkWo.../.......WW....'),
      art('............./..ww.....ww../.wwwww.wwwww./NN..wwWWW..NN/......WkWo.../.......WW....'),
    ],
  },
  'fourwater-rod': {
    rim: 'G',
    track: 'N',
    rest: 'J',
    fill: 'Y',
    grain: 'y',
    weave: WEAVE.slant,
    mark: 'i',
    fish: FISH.finned,
    cap: art(
      '..oo../.oyyo./.oyoo./..oo../GGGGGG/...hh./..hWh./.hWhh./..hh../GGGGGG/..mm../.mWmm./.mmmm./..mm../GGGGGG/..ii../.iWMi./.iMMi./..ii../GGGGGG',
    ),
    crest: [
      art(
        '......g....../.....ggg...../oo...ggg...ii/oy.ggWWWgg.iM/oo..gggggg.ii/...ggg.ggg.../GGGGGGGGGGGGG',
      ),
    ],
  },

  // ------------------------------------------------ Mistmere Fen: dark wood and small lights
  'bogoak-rod': {
    rim: 'A',
    track: 'E',
    rest: 'e',
    fill: 'a',
    grain: 'I',
    weave: WEAVE.planks,
    mark: 'M',
    fish: FISH.round,
    cap: art(
      '.C..../CCC.C./.CcCCC/..CCcC/aaaaaa/.CCcCC/.CcCCC/.CCCcC/aaaaaa/.CcCCC/.CCCcC/.CCcCC/aaaaaa/.CCCcC/CCcCCC/C.CC.C',
    ),
    crest: [
      art('...C....C..../...CC..CC..C./....CCCcCCCC./CC.CCcCCcC.../.CCCCCCCCCCC./...CaaaaaC.CC'),
    ],
  },
  'reedwhistle-rod': {
    rim: 'L',
    track: 'X',
    rest: 'U',
    fill: 'l',
    grain: 't',
    weave: WEAVE.rungs,
    mark: 'F',
    fish: FISH.long,
    cap: art(
      '..cc../..Bc../..Bc../..Bc.l/..cc.l/..LL.l/..Lll./l.LL../lLLL../.lLL../..LL../GGGGGG/..lLL./..lkL./..lLL./..lkL./..lLL./GGGGGG/..lLL./..lkL./..lLL./..LLL.',
    ),
    crest: [
      art(
        '.......F...../......FFF..../..F....F...../.FFF........./..F..lll...../..lll.L.lll../ll...L.L...ll',
      ),
      art(
        '..F........../.FFF......F../..F......FFF./..........F../.....lll...../..lll.L.lll../ll...L.L...ll',
      ),
    ],
  },
  'strayfire-rod': {
    rim: 'v',
    track: 'x',
    rest: 'q',
    fill: 'm',
    grain: 'i',
    weave: WEAVE.dots,
    mark: 'F',
    fish: art('##...###./.##.#####/..#######/.##.#####/##...###.'),
    cap: art(
      '..uu../.u..u./u.mm.u/umWWmu/umWWmu/u.mm.u/.u..u./..uu../..Cc../.Cc.../.Cc.../..Cc../...Cc./...Cc./..Cc../.Cc.../.CCcc.',
    ),
    crest: [
      art('......m....../.....mm....../.....mFm...../....mFWFm..../....mWWWm..../.....mFm.....'),
      art('.......m...../......mm...../.....mFm...../....mFWFm..../....mWWWm..../.....mFm.....'),
      art('............./......m....../....mmm....../....mFWFm..../....mWWWm..../.....mFm.....'),
    ],
  },
  'ferrypole-rod': {
    rim: 's',
    track: 'X',
    rest: 'U',
    fill: 'F',
    grain: 't',
    weave: WEAVE.planks,
    mark: 'g',
    fish: FISH.finned,
    cap: art(
      '..CC../.CCCC./.CggC./.CgyC./.CggC./.CCCC./..HH../..HH../..ww../..ww../..HH../..HH../..TT../..TT../..HH../..HH../..TT../..TT../.LHH.L/LLTTLL/.LTTL.',
    ),
    crest: [
      art('...eeee....../..ee..ee...../......ee...../.HHHHHeeHHHH./HHwwHHeeTTHHa/......ee.....'),
    ],
  },
  'moonrake-rod': {
    rim: 'v',
    track: 'x',
    rest: 'q',
    fill: 'M',
    grain: 'i',
    weave: WEAVE.ripple,
    mark: 'y',
    fish: art('..###..../.####..../####...../####...../####....#/.########/..######.'),
    cap: art(
      '...MM./..Mi../.Mi.../.Mi.../.Mi.../..Mi../...MM./..vv../..vq../..vq../..vq../MMMMMM/..vq../..vq../..vq../..vq../MMMMMM/..vq../MMMMMM/M.MM.M/M.MM.M/M.MM.M',
    ),
    crest: [
      art(
        '.W.....ii..../......iiW..../.....iiM...../.....iiM...../.....iiMM..i./......iiMMi../.W.....iii...',
      ),
      art(
        '.......ii..../......iiW...W/.....iiM...../..W..iiM...../.....iiMM..i./......iiMMi../.......iii.W.',
      ),
    ],
  },
  'tenth-lamp-rod': {
    rim: 'G',
    track: 'x',
    rest: 'q',
    fill: 'h',
    grain: 'y',
    weave: WEAVE.rungs,
    mark: 'g',
    fish: FISH.plain,
    cap: art(
      '..GG../..GG../cccccc/CCCCCC/.CC.cC/.Cc.cC/.CC.cC/.Cc.cC/.CC.cC/.Cc.cC/.CC.cC/.Cc.cC/.CC.cC/.Cc.cC/.CC.cC/.Cc.cC/.CC.cC/cccccc/CCCCCC',
    ),
    crest: [
      art(
        '......G....../....GGGGG..../...GyWyyyG.../...GyWWyyG.../...GyyWyyG.../....GGGGG..../...GGGGGGG...',
      ),
      art(
        '......G....../....GGGGG..../...GyyWyyG.../...GyWWyyG.../...GyyyyyG.../....GGGGG..../...GGGGGGG...',
      ),
    ],
  },
  'ithmere-rod': {
    rim: 'G',
    track: 'K',
    rest: 'J',
    fill: 'M',
    grain: 'i',
    weave: WEAVE.scales,
    mark: 'g',
    fish: art('##....##./###.#####/.########/..#######/.########/###.#####/##....##.'),
    cap: art(
      '..WWWW/.WWWWM/WWWWWM/WKKWWK/WKmWWK/WWWWWM/WWgWWM/.WWgWr/.WWgrr/..WWgM/...WgM/gggggg/.NJjJN/.JjJNJ/.NJjJN/.JjJNJ/.NJjJN/gggggg',
    ),
    crest: [
      art(
        '.W..WWWWW..W./WWWWWWWWWWWWW/WKKWWWgWWWKKW/WKmWWgWWWWmKW/.WWWWWgWWWWW./..WWWgWWrWW../....WWgWW..../......W......',
      ),
      art(
        '.W..WWWWW..W./WWWWWWWWWWWWW/WWWWWWgWWWWWW/WKKWWgWWWWKKW/.WWWWWgWWWWW./..WWWgWWrWW../....WWgWW..../......W......',
      ),
    ],
  },
  // An antler at either end, and its light between two more.
  'orrowen-rod': {
    rim: 'H',
    track: 'E',
    rest: 'J',
    fill: 'y',
    grain: 'Y',
    weave: WEAVE.dots,
    mark: 'i',
    fish: FISH.finned,
    cap: art(
      'w....w/.w..w./.ww.w./w.www./.w.wwo/..wwo./...wo./..wwo./w..wo./.wwwo./..wwog/...wgg/..ccgy/..cCgg/..ccB./..cCB./..ccB./..cCB./..ccB./..cCB./gggggg',
    ),
    crest: [
      art(
        'w...w.....w...w/.w.ww.....ww.w./..www.....www../w..ww..g..ww..w/.wwwwwgggwwwww./...wwwgygwww.../.....wgggw...../......www....../.......w.......',
      ),
      art(
        'w...w.....w...w/.w.ww.....ww.w./..www.....www../w..ww..y..ww..w/.wwwwwoyowwwww./...wwwyyywww.../.....woyow...../......www....../.......w.......',
      ),
    ],
  },
  // A cloud at either end, with rain under the one that is awake.
  'weatherback-rod': {
    rim: 'H',
    track: 'E',
    rest: 'J',
    fill: 'i',
    grain: 'w',
    weave: WEAVE.dots,
    mark: 'y',
    fish: FISH.finned,
    cap: art(
      '..ww../.wwww./wwwwww/wwwwww/HHHHHH/.i..i./i..i../...i.i/.i..../..yy../.yy.../..yy../.yy.../..yy../.i..i./i..i../...i.i/HHHHHH/wwwwww/wwwwww',
    ),
    crest: [
      art(
        '.....wwww....../...wwwwwwww..../.wwwwwwwwwwww../wwwwwwwwwwwwwww/wwwHwwwwwwHwwww/HHHHHHHHHHHHHHH/..i...i...i..../.....i...i...i.',
      ),
      art(
        '.....wwww....../...wwwwwwww..../.wwwwwwwwwwww../wwwwwwwwwwwwwww/wwwHwwyywwHwwww/HHHHHHyyHHHHHHH/....i.y.i...i../..i..yy...i....',
      ),
    ],
  },
  // A bell at either end, one hanging and one standing on its legs.
  // His rod across the top, the line down from it, and somebody small on the end.
  'still-on-line-rod': {
    rim: 'j',
    track: 'K',
    rest: 'N',
    fill: 'F',
    grain: 't',
    weave: WEAVE.ripple,
    mark: 'i',
    fish: FISH.round,
    cap: art(
      '..JJ../.JccJ./.JccJ./JcBBcJ/JcBBcJ/JcBBcJ/JccccJ/JJJJJJ/..ii../..ii../..ii../..ii../JJJJJJ/JccccJ/JcBBcJ/JcBBcJ/JcBBcJ/.JccJ./.JccJ./..JJ..',
    ),
    crest: [
      art(
        '.BBBBBBBBBBB.../...........BB../............i../............i../......jjj...i../....jjjjjjj.i../...jjijjjjjji../....jjjjjjj..../......jjj......',
      ),
      art(
        '.BBBBBBBBB...../..........BB.../............B../............i../............i../......jjj...i../....jjjjjjj.i../...jjjjjjjjji../....jjjjjjj....',
      ),
    ],
  },
  'clamorne-rod': {
    rim: 'd',
    track: 'E',
    rest: 'c',
    fill: 'y',
    grain: 'g',
    weave: WEAVE.dots,
    mark: 'w',
    fish: FISH.finned,
    cap: art(
      '..dd../.dggd./.dggd./.dgGd./dgggGd/dgggGd/dTTTTd/dgggGd/dddddd/..pp../..pp../dddddd/dgggGd/dTTTTd/dgggGd/dgggGd/.dgGd./.dggd./.dggd./..dd..',
    ),
    crest: [
      art(
        '......ddd....../.....dgggd...../....dggggGd..../....dggggGd..../...dgggggGGd.../..dTTTTTTTTTd../..dgggggggGGd../..ddddddddddd..',
      ),
      art(
        '......ddd....../.....dgggd...../....dggggGd..../....dggggGd..../...dgggggGGd.../..dTTTTTTTTTd../..ddddddddddd../...pp.k.k.pp...',
      ),
    ],
  },
  'manyhands-rod': {
    rim: 'B',
    track: 'Z',
    rest: 'c',
    fill: 'b',
    grain: 'Y',
    weave: WEAVE.cloth,
    mark: 'g',
    fish: FISH.plain,
    cap: art(
      '..BBBB/..BbBB/rrrrrr/RRRRRR/..bbbb/..bhbb/TTTTTT/uuuuuu/..cBcc/..cccB/gggggg/GGGGGG/..BbBB/..BBBb/vvvvvv/VVVVVV/..bbhb/..bbbb',
    ),
    crest: [
      art(
        '...bb......../..bb........./.bbbbbb....../obbbbbbbbbbbb/obbbbbb....../obbbbb......./.bbbb........',
      ),
    ],
  },

  // ------------------------------------------------ the Near Isles, Stopclock, Quarterholm, the Ember Isles
  // A wooden ladle, and a drop that has been about to fall for some time.
  'long-dipper': {
    rim: 'B',
    track: 'N',
    rest: 'c',
    fill: 't',
    grain: 'T',
    weave: WEAVE.plain,
    mark: 'y',
    fish: FISH.round,
    cap: art(
      'cccccc/cbBbBc/cbbbbc/cBBBBc/cbbbbc/.cbbc./..cc../..bB../..bB../..bB../..bB../..bB../..bB../..cc../.cbbc./.cBBc./.cbbc./..cc..',
    ),
    crest: [
      art(
        '..cccccc...../.cttttttc..../cbbbbbbbccccc/cBBBBBBBbbbbb/cbbbbbbbccccc/..cBBBBc...../...cccc......',
      ),
    ],
  },
  // The mate's green above and the captain's red below, and a knot between them.
  'compromise-rod': {
    rim: 'H',
    track: 'E',
    rest: 'e',
    fill: 'l',
    grain: 'F',
    weave: WEAVE.plain,
    mark: 'g',
    fish: FISH.round,
    cap: art(
      '..DD../..LL../.DLLD./.DlLD./.DLLD./.DlLD./.DLLD./bbbbbb/HbHbHb/bbbbbb/.RrrR./.RprR./.RrrR./.RprR./.RrrR./..rr../..RR..',
    ),
    crest: [
      art(
        '.....RRDD....../...RrrbLLD...../..RrrrHLLLD..../.RrrrrbLLLLD.../RrprrrHLLlLLD../.RRRRRbDDDDD.../......H........',
      ),
    ],
  },
  // A gun and its shot: iron, brass, and a fuse that is always a little lit.
  'last-round-rod': {
    rim: 'G',
    track: 'E',
    rest: 'R',
    fill: 'h',
    grain: 'y',
    weave: WEAVE.plain,
    mark: 'g',
    fish: FISH.round,
    cap: art(
      'eeeeee/eAAAAe/eEEEEe/eEEEEe/.eAAe./.eEEe./GGGGGG/.eEEe./.eAAe./.eEEe./.eEEe./GGGGGG/eAAAAe/eEEEEe/eEEEEe/.GGGG./..GG..',
    ),
    crest: [
      art(
        '...........gW./..........ogg./eeeeeeeeeeo.../AAAAGAAAAGe.../EEEEGEEEEGe.../eeeeeeeeeee.../..cccc..cc..../..cCCc..cc....',
      ),
    ],
  },
  // Paper lanterns on a string, the middle one a little proud of it.
  'nine-lanterns-rod': {
    rim: 'O',
    track: 'N',
    rest: 'R',
    fill: 'h',
    grain: 'y',
    weave: WEAVE.plain,
    mark: 'g',
    fish: FISH.round,
    cap: art(
      '..cc../.rrrr./rgyygr/rgyygr/.rrrr./..cc../..gg../..cc../.oooo./oyWWyo/oyWWyo/.oooo./..cc../.rrrr./rgyygr/.rrrr./..gg..',
    ),
    crest: [
      art(
        'cccccccccccccc/.rr..oooo..rr./rggroyWWyorggr/rggroyWWyorggr/.rr..oooo..rr./.g....gg....g./......gg......',
      ),
    ],
  },
  // Weed, old bone and the green light of the hold.
  'old-hand-rod': {
    rim: 't',
    track: 'X',
    rest: 'D',
    fill: 'i',
    grain: 't',
    weave: WEAVE.plain,
    mark: 'm',
    fish: FISH.round,
    cap: art(
      't.tt.t/i.ii.i/i.ii.i/iiiiii/.iiii./..ii../..ss../.siis./..ss../.siis./..ss../..ii../DLllLD/.DLLD./..DL../..LD../..D...',
    ),
    crest: [
      art(
        '..t..t..t...../..i..i..i..t../..ii.i.ii..i../t..iiiiii.ii../ii.iiiiiiii.../.iiiiiiiii..../...ssssss.....',
      ),
    ],
  },
  // Black iron, a copper rim, and steam that has been waiting to get out.
  'kettle-lid-rod': {
    rim: 'O',
    track: 'E',
    rest: 'R',
    fill: 'i',
    grain: 'W',
    weave: WEAVE.plain,
    mark: 'g',
    fish: FISH.round,
    cap: art(
      '..ii../.i..i./..i.../...i../..oo../.oOOo./oooooo/eAAAAe/eEEEEe/eEEEEe/eEAEEe/eEEEEe/eEEEEe/eAAAAe/oooooo/.OOOO./..OO..',
    ),
    crest: [
      art(
        '......oo....../.....oOOo...../...eeeeeeee.../..eAAAAEEEEe../.eAAEEEEEEEEe./oooooooooooooo/OOOOOOOOOOOOOO',
      ),
    ],
  },
  // A chair leg in a quilt, and the small lamp that gives no light.
  'sit-up-late-rod': {
    rim: 'B',
    track: 'N',
    rest: 'J',
    fill: 'M',
    grain: 'I',
    weave: WEAVE.plain,
    mark: 'y',
    fish: FISH.round,
    cap: art(
      '..lL../..Ll../.cBBc./.jIjI./.jIjI./.IjIj./.IjIj./.jIjI./.jIjI./.IjIj./.IjIj./.jIjI./.jIjI./.IjIj./.cBBc./..cB../..cc..',
    ),
    crest: [
      art(
        '......cBc....../.....cGGGc...../....JxxxxxJ..../...JxxyyxxxJ.../...JxyyxxxxJ.../...JxxyyxxxJ.../....JxxxxxJ....',
      ),
    ],
  },
  // Felt, and a red lamp that burns at one end only.
  'softshoe-rod': {
    rim: 'V',
    track: 'x',
    rest: 'q',
    fill: 'v',
    grain: 'p',
    weave: WEAVE.plain,
    mark: 'g',
    fish: FISH.round,
    cap: art(
      '..rr../..gr../.qqqq./.qVVq./.qVVq./.qVvq./.qVVq./.qVVq./.qVvq./.qVVq./.qVVq./.qVvq./.qVVq./.qVVq./.qqqq./..xx../..xx..',
    ),
    crest: [
      art(
        '.....qqqqq...../....qVVVVVq..../...qVxxxxxVq.../..qVxxgxgxxVq../..qVxxxxxxxVq../.qVVVxxxxxVVVq./qqqqqqqqqqqqqqq',
      ),
    ],
  },
  // The lining of a coat, buttons down the side, and the pocket that is not on the bill.
  'second-pocket-rod': {
    rim: 'P',
    track: 'x',
    rest: 'S',
    fill: 'p',
    grain: 'h',
    weave: WEAVE.cloth,
    mark: 'g',
    fish: FISH.round,
    cap: art(
      '.qqqq./qVVVVq/qVggVq/qVVVVq/qVVVVq/qVggVq/qVVVVq/qVVVVq/qVggVq/qVVVVq/qVVVVq/qVggVq/qVVVVq/qVVVVq/qVVVVq/.qqqq.',
    ),
    crest: [
      art(
        '...qq.....qq.../..qVVq...qVVq../.qVVVVqqqVVVVq./.qVVVVVgVVVVVq./qSSSSSqqqSSSSSq/qSVVVSVVVSVVVSq/qqSSSqqqqqSSSqq',
      ),
    ],
  },
  // A cane by day, and three hooks that nobody has seen.
  'day-job-rod': {
    rim: 'G',
    track: 'K',
    rest: 'R',
    fill: 'i',
    grain: 'M',
    weave: WEAVE.tiles,
    mark: 'g',
    fish: FISH.round,
    cap: art(
      '.cccc./cBBBBc/cBccBc/ccc.Bc/...cBc/..cBc./..cBc./..GGG./..cBc./..cBc./..cBc./..cBc./..GGG./..cBc./..cBc./..cBc./..EEE.',
    ),
    crest: [
      art(
        '.......G......./.......A......./.A.....A.....A./AA.....A.....AA/.AA...AAA...AA./..AAAAA.AAAAA../.......G.......',
      ),
    ],
  },
  // A striped straw, a slice of lemon, and an umbrella nobody asked for.
  'last-straw-rod': {
    rim: 'P',
    track: 'X',
    rest: 'S',
    fill: 'p',
    grain: 'w',
    weave: WEAVE.dots,
    mark: 'F',
    fish: FISH.round,
    cap: art(
      '.rrr../.WWW../.rrr../.WWW../.rrr../.WWW../.rrr../TTTTTT/TmmmmT/TmWmmT/TmmmmT/TmmWmT/TmmmmT/.TmmT./.TTTT./..TT../.TTTT.',
    ),
    crest: [
      art(
        '.......P......./.....rrPrr...../...rrWWPWWrr.../..rWWppPppWWr../.rrrrrrPrrrrrr./.......B......./..gYg..B..gYg../..YgY..B..YgY../.......B.......',
      ),
    ],
  },
  // A copper bell on a stick, a washboard, and suds.
  'elbow-grease-rod': {
    rim: 'O',
    track: 'J',
    rest: 'c',
    fill: 'i',
    grain: 'w',
    weave: WEAVE.planks,
    mark: 'y',
    fish: FISH.round,
    cap: art(
      '..bb../..bB../..bB../..bB../..bB../..bB../..bB../..oo../.oooo./.ohoO./oohooO/oohooO/ohhooO/OOOOOO/.W..W./WiW.Wi/.W.W..',
    ),
    crest: [
      art(
        '...W......W..../..WiW....WiW.../...W..WW..W..W./.....WiiW...WiW/..bbbbbbbbb..W./..bIIIIIIIb..../..bjjjjjjjb..../..bIIIIIIIb..../..bjjjjjjjb....',
      ),
    ],
  },
  // A frame that opens and shuts, a pencil at one end, and the same fish twice.
  'likewise-rod': {
    rim: 'A',
    track: 'E',
    rest: 'e',
    fill: 'M',
    grain: 'W',
    weave: WEAVE.tiles,
    mark: 'g',
    fish: FISH.round,
    cap: art(
      'a....a/.a..a./..aa../..gg../..aa../.a..a./a....a/.a..a./..aa../..gg../.oooo./.oyyo./.oyyo./.oyyo./.hhhh./..hh../..KK..',
    ),
    crest: [
      art(
        '...WWWWWWWWW.../...WsssssssW.../a..WsAAAsAsW..a/.a.WAAAAAAsW.a./..aWsAAAsAsWa../.a.WsssssssW.a./a..WWWWWWWWW..a/...............',
      ),
    ],
  },
  // A gold pole with its rings, and dark blue cloth with stars sewn on, drawn to the side.
  'curtains-drawn-rod': {
    rim: 'G',
    track: 'N',
    rest: 'q',
    fill: 'I',
    grain: 'M',
    weave: WEAVE.cloth,
    mark: 'y',
    fish: FISH.round,
    cap: art(
      'GGGGGG/.g.g.g/JqJqJq/JqJqJq/JyJqJq/JqJqJq/JqJqyq/JqJqJq/JqJqJ./JqyqJ./JqJqJ./gggg../JqJq../JqJqJ./JqJyJq/JqJqJq/gggggg',
    ),
    crest: [
      art(
        'gGGGGGGGGGGGGGg/.JqJ...y...JqJ./.JqJq.....qJqJ./.JyJ..yy...JqJ./.JqJ.yy....JyJ./.Jq..yy.....qJ./.Jg..yyy.y..gJ./.Jq...yyy...qJ./.JqJ.......JqJ.',
      ),
    ],
  },
  // ------------------------------------------------ Gracefall
  // Bricks, each with a number, and the one that all of it stands on.
  'cornerstone-rod': {
    rim: 'R',
    track: 'z',
    rest: 'c',
    fill: 'h',
    grain: 'Y',
    weave: WEAVE.brick,
    mark: 'g',
    fish: FISH.plain,
    cap: art(
      'rrrrrr/rRrrrR/wwwwww/rrRrrr/rrrrRr/wwwwww/RrrrrR/rrRrrr/wwwwww/rrrrrR/rRrrrr/wwwwww/rrrRrr/RrrrrR/wwwwww',
    ),
    crest: [
      art(
        '...wwwwwwwww.../...wssssssshw../...ws.....sHw../...wsg.g.gsHw../...wssssssshw../.rrrwrrrwrrrwr./.wwwwwwwwwwwww./.rwrrrwrrrwrrr.',
      ),
    ],
  },
  // A gold frame, and in it one fish that is light, and one that would like to be.
  'pretender-rod': {
    rim: 'G',
    track: 'K',
    rest: 'q',
    fill: 'M',
    grain: 'a',
    weave: WEAVE.cloth,
    mark: 'y',
    fish: FISH.round,
    cap: art(
      '.GGGG./GyyyyG/Gy..yG/Gx..xG/Gxx.xG/Gx..xG/Gy..yG/GyyyyG/.GGGG./..GG../.vGGv./v.GG.v/..GG../.GGGG./GGGGGG',
    ),
    crest: [
      art(
        '.GGGGGGGGGGGGG./.G...........G./.G..ii..x..x.G./.G.iiii.xxxx.G./.G.iiiiixxxxxG./.G.iiii.xxxx.G./.G..ii..x..x.G./.G...........G./.GGGGGGGGGGGGG.',
      ),
      art(
        '.GGGGGGGGGGGGG./.G...........G./.G.ii..x..x..G./.Giiii.xxxx..G./.Giiiiixxxxx.G./.Giiii.xxxx..G./.G.ii..x..x..G./.G...........G./.GGGGGGGGGGGGG.',
      ),
    ],
  },
  // Candles, and two who go round each other.
  'shall-we-rod': {
    rim: 'G',
    track: 'z',
    rest: 'S',
    fill: 'p',
    grain: 'h',
    weave: WEAVE.dots,
    mark: 'W',
    fish: FISH.finned,
    cap: art(
      '...g../..ggg./..ghg./...g../..hh../..hh../.GhhG./.GGGG./...G../.G.G.G/.GGGGG/...G../..GGG./...G../...G../..GGG./.GGGGG',
    ),
    crest: [
      art(
        '....p.....h..../...ppp...hhh.../....p.....h..../...PPP..hhhhh../..PPPPPhhYhhhh./...PPP...YYY.../..PPPPP..YYY.../.PPPPPPP.Y.Y.../.PPPPPPP.Y.Y...',
      ),
      art(
        '....h.....p..../...hhh...ppp.../....h.....p..../..hhhhh..PPP.../.hhhhYhhPPPPP../...YYY...PPP.../...YYY..PPPPP../...Y.Y.PPPPPPP./...Y.Y.PPPPPPP.',
      ),
    ],
  },
  // A guard of gold and blue steel, and nothing on it that is not needed.
  'fine-point-rod': {
    rim: 'M',
    track: 'N',
    rest: 'J',
    fill: 'i',
    grain: 'M',
    weave: WEAVE.rungs,
    mark: 'Y',
    fish: FISH.long,
    cap: art(
      '...M../...M../...M../...W../...M../...M../...M../...W../...M../...M../..gMg./.gGMGg/gGGGGg/gG.G.g/.g.k.g/..kkg./...k../..kkk./..GGG.',
    ),
    crest: [
      art(
        '..gg........M../.g..g......M.../g.GGg.....M..../g.kGGg...W...../.gkkGGg.M....../..kk.gGMG....../.kk...gGGg...../kk.....gg......',
      ),
      art(
        '..gg........W../.g..g......M.../g.GGg.....W..../g.kGGg...M...../.gkkGGg.M....../..kk.gGMG....../.kk...gGGg...../kk.....gg......',
      ),
    ],
  },
  // ------------------------------------------------ Highlorn
  // A gold pole and cloth as yellow as an egg, drawn back, with the sun between.
  'wide-awake-rod': {
    rim: 'G',
    track: 'Z',
    rest: 'c',
    fill: 'y',
    grain: 'h',
    weave: WEAVE.cloth,
    mark: 'W',
    fish: FISH.round,
    cap: art(
      'GGGGGG/.g.g.g/yhyhyh/yhyhyh/yGyhyh/yhyhyh/yhyhGh/yhyhyh/yhyhy./yhGhy./yhyhy./gggg../yhyh../yhyhy./yhyGyh/yhyhyh/gggggg',
    ),
    crest: [
      art(
        'gGGGGGGGGGGGGGg/.yhy...g...yhy./.yhyh..g..hyhy./.yGy.g.y.g.yGy./.yhy..yyy..yhy./.yh..gyyyg..hy./.yg...yyy...gy./.yh..g.y.g..hy./.yhy...g...yhy.',
      ),
    ],
  },
  // Dry stone, a rope, and a bell under a small roof of snow.
  'far-answer-rod': {
    rim: 'A',
    track: 'N',
    rest: 'c',
    fill: 'a',
    grain: 's',
    weave: WEAVE.brick,
    mark: 'g',
    fish: FISH.long,
    cap: art(
      '..WW../.WWWW./WWAAWW/.A..A./.AggA./.AggA./.gggg./.gGGg./..GG../.A..A./aAaAaA/AaAaAa/aAaAaA/AaAaAa/AAAAAA',
    ),
    crest: [
      art(
        '....WWWWWWW..../..WWWWWWWWWWW../...A...g...A.../...A..ggg..A.../...A..ggg..A.../...A.ggggg.A.../...A.GGGGG.A.../..aaa..G..aaa../.aaaaaaaaaaaaa.',
      ),
      art(
        '....WWWWWWW..../..WWWWWWWWWWW../...A...g...A.../...A.ggg...A.../...Aggg....A.../...ggggg...A.../...AGGGG...A.../..aaaG....aaa../.aaaaaaaaaaaaa.',
      ),
    ],
  },
  // A wall without mortar, and the one stone that would not stay in it.
  'stones-throw-rod': {
    rim: 'A',
    track: 'K',
    rest: 'e',
    fill: 's',
    grain: 'a',
    weave: WEAVE.brick,
    mark: 'W',
    fish: FISH.plain,
    cap: art(
      '..ss../.sWss./.ssss./..ss../....../AAAAAA/AsAaaA/AAAAAA/AaaAsA/AAAAAA/AsAaaA/AAAAAA/AaaAsA/AAAAAA',
    ),
    crest: [
      art(
        '......sss....../.....sWsss...../.....sssss...../......sss....../.............../.aaa.sss.aa.sss/AAAAAAAAAAAAAAA/sss.aaaa.sss.aa',
      ),
      art(
        '.............../......sss....../.....sWsss...../.....sssss...../......sss....../.aaa.sss.aa.sss/AAAAAAAAAAAAAAA/sss.aaaa.sss.aa',
      ),
    ],
  },
  // A small storm that sits on it as a cat does.
  'weather-permitting-rod': {
    rim: 'A',
    track: 'K',
    rest: 'J',
    fill: 'M',
    grain: 'i',
    weave: WEAVE.slant,
    mark: 'y',
    fish: FISH.finned,
    cap: art(
      '..WW../.WWWW./WWWWWW/aWWWWa/.aaaa./.y..I./yy.I../.y..I./y..I../..I..I/.I..I./II.III/IjIjIj/jIjIjI/IjIjIj',
    ),
    crest: [
      art(
        '.....WWWW....../...WWWWWWWW..../.WWWWWWWWWWWWW./WWWWWWWWWWWWWWW/aaWWWaaaWWWWaaa/..aaaa.aaaaa.../..I..yy..I..I../.I..yy..I..I.../.....y..I..I...',
      ),
      art(
        '.....WWWW....../...WWWWWWWW..../.WWWWWWWWWWWWW./WWWWWWWWWWWWWWW/aaWWWaaaWWWWaaa/..aaaa.aaaaa.../...I..I..I..I../..I..I..I..I.../.I..I..I..I....',
      ),
    ],
  },
  // ------------------------------------------------ Burnishaw
  'on-the-dot-rod': {
    rim: 'G',
    track: 'Z',
    rest: 'c',
    fill: 'y',
    grain: 'h',
    weave: WEAVE.tiles,
    mark: 'g',
    fish: FISH.round,
    cap: art(
      '.gggg./gwkwwg/gwkwwg/gwkkwg/gwwwwg/.gggg./..GG../GGGGGG/rRrRrR/RrRrRr/GGGGGG/..GG../..GG../.GGGG.',
    ),
    crest: [
      art(
        '.....ggggg...../....gwwkwwg..../...gwwwkwwwg.../gggwwwwkwwwwggg/...gwwwkkkwg.../....gwwwwwg..../.....ggggg.....',
      ),
      art(
        '.....ggggg...../....gwwwwwg..../...gwwwwwwwg.../gggwwwwkkkkwggg/...gwwwkwwwg.../....gwwkwwg..../.....ggggg.....',
      ),
    ],
  },
  'some-assembly-rod': {
    rim: 'O',
    track: 'E',
    rest: 'e',
    fill: 'o',
    grain: 'b',
    weave: WEAVE.rungs,
    mark: 'i',
    fish: FISH.plain,
    cap: art(
      '.a..a./.aaaa./..aa../..aa../OOOOOO/oOoOoO/OOOOOO/..AA../..AA../OOOOOO/OoOoOo/OOOOOO/.a..a./.aaaa.',
    ),
    crest: [
      art(
        '..a.a.....g.g../.aaaaa...ggggg./aaA.Aaa.ggG.Ggg/.aA.AaaaagG.Gg./aaA.Aaa.ggG.Ggg/.aaaaa...ggggg./..a.a.....g.g..',
      ),
      art(
        '.a...a....g.g../..aaa....ggggg./.aA.Aa..ggG.Ggg/aaA.Aaaa.gG.Gg./.aA.Aa..ggG.Ggg/..aaa....ggggg./.a...a....g.g..',
      ),
    ],
  },
  'head-of-steam-rod': {
    rim: 'G',
    track: 'X',
    rest: 'R',
    fill: 'h',
    grain: 'y',
    weave: WEAVE.brick,
    mark: 'g',
    fish: FISH.finned,
    cap: art(
      '..WW../.WWWW./..WW../...W../..oo../..OO../gggggg/oOoOoO/oOoOoO/gggggg/RRooRR/RogyoR/RRooRR/gggggg/G....G/G....G',
    ),
    crest: [
      art(
        '..W.........W../.WWW...W...WWW./..W...WWW...W../..o..ggggg..o../.oOogwwkwwgoOo./.oOogwwkwwgoOo./.oOogwkwwwgoOo./oooooogggoooooo',
      ),
      art(
        '.WW...W.W...WW./WWW..WWWWW..WWW/.W....W.W....W./..o..ggggg..o../.oOogwwwwwgoOo./.oOogwwkkkgoOo./.oOogwwwwwgoOo./oooooogggoooooo',
      ),
    ],
  },
  'return-to-sender-rod': {
    rim: 't',
    track: 'N',
    rest: 'U',
    fill: 'F',
    grain: 'i',
    weave: WEAVE.slant,
    mark: 'p',
    fish: FISH.long,
    cap: art(
      '.tttt./tFuFut/tuFuFt/tFuFut/tuFuFt/tFuFut/.tttt./..cc../..cc../..BB../..BB../..BB../.gggg.',
    ),
    crest: [
      art(
        'wwwwwwwwwwwwwww/wswwwwwwwwwwwsw/wwswwwwwwwwwsww/wwwsswwwwwssww./wwwwwssrssw..../wwwwwwrrrw...../.sssssssss.....',
      ),
    ],
  },
  // ------------------------------------------------ Rosewater
  'one-for-each-rod': {
    rim: 'g',
    track: 'z',
    rest: 'S',
    fill: 'p',
    grain: 'h',
    weave: WEAVE.dots,
    mark: 'y',
    fish: FISH.plain,
    cap: art(
      '..pp../.pWWp./.pWPp./..pp../...l../..l.../gggggg/pppgpp/pppgpp/gggggg/pppgpp/pppgpp/pppgpp/gggggg/..l.../...l..',
    ),
    crest: [
      art(
        '.....gg.gg...../....g..g..g..../.....ggggg...../.pp..ppgpp..pp./pWPp.ppgpp.pPWp/.pp..ggggg..pp./..l..ppgpp..l../...llllllllll..',
      ),
    ],
  },
  'finders-keepers-rod': {
    rim: 'G',
    track: 'Z',
    rest: 'c',
    fill: 'b',
    grain: 's',
    weave: WEAVE.planks,
    mark: 'g',
    fish: FISH.long,
    cap: art(
      '...gg./..g..g/.....g/....g./...G../GGGGGG/cBcBcB/cBcBcB/GGGGGG/cBggcB/cBgKcB/cBcBcB/GGGGGG',
    ),
    crest: [
      art(
        '...ccccccccc.../..cBBBGGGBBBc../..cBBBGGGBBBc../..GGGGgKgGGGG../..cggygggygggc./..cBBBGGGBBBc../..cBBBGGGBBBc..',
      ),
      art(
        '..ccccccccccc../..cBBBGGGBBBc../......y...y..../..y..gWg..y..../..ggygggygggg../..cBBBGGGBBBc../..cBBBGGGBBBc..',
      ),
    ],
  },
  'slow-waltz-rod': {
    rim: 'G',
    track: 'X',
    rest: 'U',
    fill: 't',
    grain: 'F',
    weave: WEAVE.ripple,
    mark: 'p',
    fish: FISH.finned,
    cap: art(
      '..TT../.T..T./T..T.T/T.T..T/.T...T/....T./gggggg/tFtFtF/uTuTuT/tFtFtF/uTuTuT/gggggg/..T.../.T..T./T..T../.TT...',
    ),
    crest: [
      art(
        '...ggggggggg.../..g..i...h..g../.g..iii.PPP..g./.g...i.pPPPp.g./TTTTTTTTTTTTTTT/.g...j.qSSSq.g./.g..jjj.SSS..g./..g..j...S..g../...ggggggggg...',
      ),
      art(
        '...ggggggggg.../..g...h...i.g../.g..PPP.iii..g./.g.pPPPp.i...g./TTTTTTTTTTTTTTT/.g.qSSSq.j...g./.g..SSS.jjj..g./..g..S...j..g../...ggggggggg...',
      ),
    ],
  },
  'evening-gun-rod': {
    rim: 'G',
    track: 'z',
    rest: 'R',
    fill: 'y',
    grain: 'h',
    weave: WEAVE.plain,
    mark: 'i',
    fish: FISH.plain,
    cap: art(
      '....o./...oy./...s../..s.../gggggg/rrrrrr/rRRRRr/rrrrrr/gggggg/rrrrrr/rRRRRr/gggggg/..cc../.cBBc./.cBBc./..cc..',
    ),
    crest: [
      art(
        '.............../..GgggggggG..../.GgyyyyyyygGIi./.GggggggggGIIiW/.GGGGGGGGGGGIi./..rrrrrrrr...../...cBBc......../....cc.........',
      ),
    ],
  },
  // Straw, a string round it, and what was swept up.
  'crumbs-rod': {
    rim: 'O',
    track: 'C',
    rest: 'd',
    fill: 'y',
    grain: 'h',
    weave: WEAVE.dots,
    mark: 'g',
    fish: FISH.round,
    cap: art(
      '..cc../..Bc../..Bc../..Bc../..Bc../..Bc../.rrrr./.YYYY./YGYYGY/YYGYYY/YYYGYY/YGYYYG/YYYGYY/YGYYGY/G.YG.Y/Y..Y.G',
    ),
    crest: [
      art(
        '.......g......./...g...g...g.../....g.ooo.g..../.....ooyoo...../.ggg.oyyyo.ggg./.....oyWyo...../...HoyyWyyoH...',
      ),
    ],
  },
  // What hangs over a cradle: a crescent, stars on strings, and an owl who has shut both eyes.
  'lullaby-rod': {
    rim: 'I',
    track: 'N',
    rest: 'J',
    fill: 'M',
    grain: 'W',
    weave: WEAVE.plain,
    mark: 'y',
    fish: FISH.round,
    cap: art(
      '..II../..I.../..I.../.yyy../yyyyy./.yyy../..I.../..I.../..I.../.MM.../MM..../MM..../MMM.M./.MMM../..I.../..I.../.yy...',
    ),
    crest: [
      art(
        'IIIIIIIIIIIIIII/..I...b.b...I../..y..bbbbb..M../.yyy.bCbCb.MM../..y..bbobb.MM../.....bHHHb.MMM./......bbb...M..',
      ),
    ],
  },
  'pothook-rod': {
    rim: 'A',
    track: 'E',
    rest: 'e',
    fill: 'o',
    grain: 'b',
    weave: WEAVE.plain,
    mark: 'g',
    fish: FISH.round,
    cap: art(
      '.eee../ee.ee./e...ee/....ee/...eee/.eeee./...eee/....ee/.eeee./...eee/....ee/.eeee./...eee/....RR/....rr/....oo',
    ),
    crest: [
      art(
        '.....eee...../....e...e..../...e..G..e.../..dGGGGGGG.GG/.dGYGGGGGGGG./.dGYGGGGGGG../..dGGGGGGG...',
      ),
    ],
  },
  'pendulum-rod': {
    rim: 'G',
    track: 'Z',
    rest: 'c',
    fill: 'h',
    grain: 'Y',
    weave: WEAVE.rungs,
    mark: 'g',
    fish: FISH.round,
    cap: art(
      'gggggg/.cGGc./.cGGc./.cGGc./.cGGc./.cGGc./.cGGc./.cGGc./.cGGc./.cGGc./.cGGc./..gg../.gyyg./gywwyg/gywwyg/.gyyg./..gg..',
    ),
    crest: [
      art(
        '...ccccccc.../......G....../......G....../......G....../.....ggg...../....gyyyg..../.....ggg.....',
      ),
      art(
        '...ccccccc.../......G....../.......G...../........G..../........ggg../.......gyyyg./........ggg..',
      ),
      art(
        '...ccccccc.../......G....../......G....../......G....../.....ggg...../....gyyyg..../.....ggg.....',
      ),
      art(
        '...ccccccc.../......G....../.....G......./....G......../..ggg......../.gyyyg......./..ggg........',
      ),
    ],
  },
  'contrary-rod': {
    rim: 'B',
    track: 'Z',
    rest: 'c',
    fill: 'l',
    grain: 'Y',
    weave: WEAVE.dots,
    mark: 'h',
    fish: FISH.finned,
    cap: art(
      '..pp../.phpp./.pppp./..cc../..cc.l/.l.ccl/lll.cL/.Ll.cc/...cc./.o.cc./ooocc./.ro.cc/....cc/.W..cc/WWWcc./.aaccW/...ccW/..cccc',
    ),
    crest: [
      art(
        '.pp...ll....../phpp.llll..oo./.pp.cllLl.ooro/..cc..lL.crro./...cc.cc.cc..W/....cccccc..W./..ccccccccccc.',
      ),
    ],
  },
  'highflier-rod': {
    rim: 'j',
    track: 'N',
    rest: 'J',
    fill: 'Y',
    grain: 'h',
    weave: WEAVE.slant,
    mark: 'i',
    fish: art('...##..../..#####../#.######./#########/#.######./..#####../...##....'),
    cap: art(
      '..bB../..bB../r.bB.r/rrwwrr/r.bB.r/..bB../..bB../g.bB.g/ggwwgg/g.bB.g/..bB../..bB../T.bB.T/TTwwTT/T.bB.T/..bB..',
    ),
    crest: [
      art(
        '......rb...../....rrrbgg.../..rrrrrbgggg./.bbbbbbbbbbbb/...TTTTbpp.../.....TTbp..../w......b...../.ww.w......../...w.........',
      ),
      art(
        '......rb...../....rrrbgg.../..rrrrrbgggg./.bbbbbbbbbbbb/...TTTTbpp.../.....TTbp..../...w...b...../.ww.w......../w............',
      ),
    ],
  },
  'held-breath-rod': {
    rim: 'B',
    track: 'z',
    rest: 'S',
    fill: 'o',
    grain: 'b',
    weave: WEAVE.rungs,
    mark: 'g',
    fish: FISH.round,
    cap: art(
      '..BB../.BBBB./BBccBB/BRrrRB/.rRRr./.RrrR./.rRRr./.RrrR./..rR../..Rr../..GG../.GggG./..ee../..ee../..ee../..ee../..RR../..rr../..oo..',
    ),
    crest: [
      art(
        'BBBB........./.rBBBB......./.rRrRBBB...../.rRrRrRGGeeeo/.rRrRBBB...../.rBBBB......./BBBB.........',
      ),
      art(
        '............./.BBBBBB....../.rRrRBBBB..../.rRrRrRrGeeeg/.rRrRBBBB..../.BBBBBB....../.............',
      ),
    ],
  },

  // ------------------------------------------------ Emberjaw Caldera: fire, brass and one breakfast
  'toothpick-rod': {
    rim: 'B',
    track: 'Z',
    rest: 'c',
    fill: 'h',
    grain: 'Y',
    weave: WEAVE.planks,
    mark: 'l',
    fish: FISH.long,
    cap: art(
      '....hb/....hb/...hbb/...hbb/...hbb/..hbbB/..hbbB/..rrrr/..RRRR/..hbbB/..hbbB/.hbbbB/.hbbbB/.hBbBb/hb.Bb./h..b..',
    ),
    crest: [
      art(
        '....L..L...../.....LL....../...hWWWWs..../..hWWvWWWs.../bbbWWvWWWsbbb/..hWWvWWss.../...hWvWss....',
      ),
    ],
  },
  'quickmatch-rod': {
    rim: 'r',
    track: 'z',
    rest: 'S',
    fill: 'g',
    grain: 'y',
    weave: WEAVE.slant,
    mark: 'h',
    fish: FISH.long,
    cap: art(
      '...oo./..ogo./..oWo./...oo./...e../...rr./..rRrr/..rrRr/..rrrR/..Rrrr/..rRrr/..rrRr/..rrrR/..Rrrr/..rRrr/..rrRr/..gggg/..jjjj/..jrrj/..jjjj',
    ),
    crest: [
      art(
        '..........g../.........gWg./..........g../.........w.../...ww..ww..../rrrrwww....../RrrrR......../rrrrr........',
      ),
      art(
        '.........g.g./..........W../.........g.g./.........w.../...ww..ww..../rrrrwww....../RrrrR......../rrrrr........',
      ),
      art(
        '..........o../........o.g.o/..........o../.........w.../...ww..ww..../rrrrwww....../RrrrR......../rrrrr........',
      ),
    ],
  },
  'longstraw-rod': {
    rim: 'G',
    track: 'Z',
    rest: 'c',
    fill: 'Y',
    grain: 'y',
    weave: WEAVE.rungs,
    mark: 'l',
    fish: FISH.finned,
    cap: art(
      'y..y.y/Yy.Y.Y/.Y.YyY/.YyYyY/..YyYy/..YyYy/.jjjjj/.JjJjJ/..YyYy/..yYyY/..YyYy/..yYyY/.YyYyY/.YyYyY/Y.YyYY/Y.Y.YY',
    ),
    crest: [
      art(
        '...ll.ll...../..lLlllLl..../..llLyLll..../...llyll...../..llLyLll..../..lLlLlLl..../...ll.Lll....',
      ),
    ],
  },
  'cradlerail-rod': {
    rim: 'G',
    track: 'N',
    rest: 'J',
    fill: 'I',
    grain: 'M',
    weave: WEAVE.dots,
    mark: 'g',
    fish: art('.###...../####....#/#########/########./..#####..'),
    cap: art(
      '..gg../.gGGg./..GG../.GggG./GgggGG/.GggG./..GG../..GG../.GggG./GgggGG/GgggGG/GgggGG/.GggG./..GG../..GG../.GggG./GgggGG/.GggG./..GG../.GGGG./GGGGGG',
    ),
    crest: [
      art('..GGGGGGGGG../.G.w..w..w.G./G..w..w..w..G/..Wi..g...GG./.Wi..ggg..GG./..Wi.g.g.GGGG'),
      art('..GGGGGGGGG../.G.w..w..w.G./G..w..w..w..G/.Wi...g...GG./Wi...ggg..GG./.Wi..g.g.GGGG'),
    ],
  },
  'hundredheat-rod': {
    rim: 'o',
    track: 'K',
    rest: 'S',
    fill: 'g',
    grain: 'h',
    weave: WEAVE.scales,
    mark: 'W',
    fish: art('..##...../#..###.../##.#####./#########/##.#####./#..###.../..##.....'),
    cap: art(
      '...W../..Wi../..II../..jI../.jjj../.VVj../..VVV./..PVV./.PPV../.PrP../..rrP./..orr./.oor../.ooo../..goo./..ggo./.WggW./eeeeee/o.EE.o/..EE../..EE../..mm..',
    ),
    crest: [
      art(
        '......o....../..o...oo.o.../..oo.ogo.oo../.ogo.oggogo../.oggoggggggo./oggWggWWggWgo/ogWWWWWWWWWgo',
      ),
      art(
        '.........o.../...o.o..oo.../..oo.oo.ogo../..ogogo.ogo../.oggoggggggo./oggWggWWggWgo/ogWWWWWWWWWgo',
      ),
      art(
        '....o......../...oo..o...../..ogo.oo..o../.ogoo.ogo.oo./.oggoggggggo./oggWggWWggWgo/ogWWWWWWWWWgo',
      ),
    ],
  },

  // ------------------------------------------------ Frostspire Reach: bone, felt and ice
  'sledge-runner-rod': {
    rim: 'r',
    track: 'N',
    rest: 'J',
    fill: 'I',
    grain: 'M',
    weave: WEAVE.slant,
    mark: 'W',
    fish: FISH.long,
    cap: art(
      '..rrr./.rR.Rr/.r...R/.R..rR/...rR./..rR../.rR.../.rR.../.rR.../.rRrrr/.rRRRR/.rR.../.rR.../.iR.../.iIrrr/.iIRRR/..iIII/...iii',
    ),
    crest: [
      art('.........rr../........r..r./bbbbbbbbbb.r./.r..r..r..r../.R..R..R.r.../iiiiiiiiii...'),
    ],
  },
  'shinbone-rod': {
    rim: 'H',
    track: 'z',
    rest: 'S',
    fill: 'h',
    grain: 'Y',
    weave: WEAVE.cloth,
    mark: 'g',
    fish: art('##.....##/#########/#########/#########/##.....##'),
    cap: art(
      '.hh.hh/hhhhhh/hhhhhH/.hhhH./..hhH./..hhH./.rrrrr/.RRRRR/.rrrrr/..hhH./..hhH./.rrrrr/.RRRRR/.rrrrr/..hhH./..hhH./.hhhH./hhhhhh/hhhhhH/.hh.HH',
    ),
    crest: [
      art('hh.........hh/hhh.......hhh/hhhhrrhrrhhhh/HhhhrRhRrhhhH/hhhHRRHRRHhhh/hh....r....hh'),
    ],
  },
  'clearpane-rod': {
    rim: 'i',
    track: 'N',
    rest: 'J',
    fill: 'I',
    grain: 'M',
    weave: WEAVE.tiles,
    mark: 'y',
    fish: FISH.plain,
    cap: art(
      'iiiiii/iggiii/igyipi/iggipp/iiiiii/iIIivv/iIiivi/iIIivv/iiiiii/iooimm/iogimi/iooimm/iiiiii/IIIIII/.iI.iI/.iI..I/..I...',
    ),
    crest: [
      art(
        '...iiiiiii.../...iggippi.../...igyippi.../...iiiiiii.../...ivvimmi.../...ivvimmi.../..iiiiiiiii..',
      ),
      art(
        '...iiiiiii.../...ippiggi.../...ippigyi.../...iiiiiii.../...immivvi.../...immivvi.../..iiiiiiiii..',
      ),
    ],
  },
  'slowfrost-rod': {
    rim: 'I',
    track: 'x',
    rest: 'q',
    fill: 'v',
    grain: 'I',
    weave: WEAVE.dots,
    mark: 'i',
    fish: FISH.finned,
    cap: art(
      '...i../i..i../.i.i.i/..iii./i..i../.i.i.i/..iii./...i../i..I.i/.I.Ii./..II../i..I.i/.IjIj./..jj../..mm../.mWWm./.mWWm./..mm../.jjjj./jIjjIj/.I..I./....I.',
    ),
    crest: [
      art(
        '......i....../..i..iii..i../...i..i..i.../.i.ii.i.ii.i./..iiiiWiiii../.i.ii.i.ii.i./...i..i..i.../..i..iii..i../......i......',
      ),
      art(
        '......I....../..I..iii..I../...i..i..i.../.I.ii.i.ii.I./..iiiimiiii../.I.ii.i.ii.I./...i..i..i.../..I..iii..I../......I......',
      ),
    ],
  },
  // A bar of ice, with the ember of its grip still going in it.
  'long-thaw-rod': {
    rim: 'I',
    track: 'x',
    rest: 'J',
    fill: 'i',
    grain: 'M',
    weave: WEAVE.slant,
    mark: 'o',
    fish: FISH.round,
    cap: art(
      '...ii./..iiIi/.iiIIi/.iIoIi/.iogoI/.iIoIi/..iIIi/..IiI./..iIi./..Iii./..CCC./..cCC./..CcC./..CCc./..GGG./.GoroG/.GrorG/..GGG.',
    ),
    crest: [
      art('...iiiii.../..iIIIIIi../.iIIoooIIi./.iIoogooIi./.iIIoooIIi./..iIIIIIi../...iiiii...'),
      art('...iiiii.../..iIIIIIi../.iIIOOOIIi./.iIOoooOIi./.iIIOOOIIi./..iIIIIIi../...iiiii...'),
    ],
  },
  'fortieth-step-rod': {
    rim: 'H',
    track: 'Z',
    rest: 'c',
    fill: 'h',
    grain: 'Y',
    weave: WEAVE.rungs,
    mark: 'g',
    fish: FISH.plain,
    cap: art(
      'aa..../aaaaaa/.aaaai/..eeaa/..BBa./..BBa./..cB../..BB../..hh../..cB../..BB../..hh../..cB../..BB../..hh../..cB../..BB../..hh../..rr../.rrrr./..ee..',
    ),
    crest: [
      art(
        '......G....../.....GGG...../....GyWyG..../....GyyyG..../....GGGGG..../i...........i/iIi.iIi.iIi.i',
      ),
      art(
        '......G....../.....GGG...../....GyyyG..../....GyWyG..../....GGGGG..../i...........i/iIi.iIi.iIi.i',
      ),
    ],
  },
  // -------------------------------------------- What the trials of the old towns are won for
  'latelight-rod': {
    rim: 'B',
    track: 'x',
    rest: 'J',
    fill: 'h',
    grain: 'Y',
    weave: WEAVE.dots,
    mark: 'o',
    fish: FISH.plain,
    cap: art(
      '...o../..oy../..oyo./..yWo./...y../...k../..yyy./..hhH./..hhH./..hyH./..hhH./..hhH./.yhhH./..hhH./..hhH./G.hhHG/GGGGGG/.GgGGd/..dddd',
    ),
    crest: [
      art(
        '......o....../.....oy....../.....yWo...../......y....../.....hhH...../.G...hhH...G./.GGGGGGGGGGG./..dGgGGGGGd..',
      ),
      art(
        '............./......yo...../.....oWy...../......y....../.....hhH...../.G...hhH...G./.GGGGGGGGGGG./..dGgGGGGGd..',
      ),
    ],
  },
  'eighth-cup-rod': {
    rim: 'T',
    track: 'X',
    rest: 'U',
    fill: 'W',
    grain: 'i',
    weave: WEAVE.ripple,
    mark: 'p',
    fish: FISH.round,
    cap: art(
      '.WWWWW/W...../WiiiiW/.WWWWi/.TTTTT/..WWWi/...WWa/..aaaa/.WWWWW/W...../WiiiiW/.WWWWi/.TTTTT/..WWWi/...WWa/..aaaa',
    ),
    crest: [
      art(
        '..WWWWWWW..../.WTTTTTTTWWW./.WWWWWWWWW..W/.TTTTTTTTT..W/..WWWWWWiWWW./...WWWWia..../....aaaa.....',
      ),
      art(
        '..WWWWWWW..../.WTTToTTTWWW./.WWWWoWWWW..W/.TTTTTTTTT..W/..WWWWWWiWWW./...WWWWia..../....aaaa.....',
      ),
    ],
  },
  'borrowed-reed-rod': {
    rim: 'L',
    track: 'Z',
    rest: 'D',
    fill: 'F',
    grain: 'l',
    weave: WEAVE.cloth,
    mark: 'g',
    fish: FISH.long,
    cap: art(
      '....c./...cBc/...cBc/...cBc/...cBc/...cBc/....c./L...l./LL..l./.LL.l./..LLl./...Ll./....lL/....LL/....l./.L..l./.LL.l./..LLl./....l./...cLc',
    ),
    crest: [
      art(
        '...BB.......BB./...cc..L....cc./...cc...L...cc./...cc..LL...cc./....l.LL....l../.L..lLL..L..l../..LLlL....LLl../...LlL.....Ll..',
      ),
    ],
  },
  'snooze-rod': {
    rim: 'B',
    track: 'E',
    rest: 'e',
    fill: 'g',
    grain: 'y',
    weave: WEAVE.tiles,
    mark: 'm',
    fish: FISH.finned,
    cap: art(
      '...g../.gg.gg/gyg.gy/.g.oo./..oooo/.oowww/oowwkw/oowwkw/oowwkk/oowwww/.oowww/..oooo/..O..O/.OO.../...g../...G../...g../...G../..GGGG',
    ),
    crest: [
      art(
        '......BB......./..ggg.BB..ggg../.gyyg.dd.gyyyg./.gggOOOOOOOggg./...OwwwkwwwO.../...OwwwkkwwO.../...OwwwwwwwO.../....OOOOOOO..../...OO.....OO...',
      ),
      art(
        '....BB........./..ggBBd...ggg../.gyygd...gyyyg./.gggOOOOOOOggg./...OwwwkwwwO.../...OwwwkkwwO.../...OwwwwwwwO.../....OOOOOOO..../...OO.....OO...',
      ),
    ],
  },
  // -------------------------------------------------------------- Swelter: all of it wet
  'brolly-rod': {
    rim: 'r',
    track: 'z',
    rest: 'R',
    fill: 'h',
    grain: 'y',
    weave: WEAVE.slant,
    mark: 't',
    fish: FISH.plain,
    // The crook of its handle.
    cap: art(
      '..ggg./.gbbbg/gb.gbg/gb..bg/.g..bb/....bb/....BB/....bb/....bb/....BB/....bb/....bb/...gBg/...ggg/....RR/....RR',
    ),
    crest: [
      art(
        '.......g......./.....rrrww...../...rrrrrwwwJ.../..rrrrrrwwwJJ../.rrrrrrwwwwJJJ./.r..r..w..J..J./.......b......./.......b......./......bb.......',
      ),
      art(
        '.......g......./.....rrrww...../...rrrrrwwwJ.../..rrrrrrwwwJJ../.rrrrrrwwwwJJJ./.r..r..w..J..J./.t.....b.....t./.......b......./...t..bb..t....',
      ),
    ],
  },
  // -------------------------------------------------------------- Stormcrown: weather, held on to
  // An anchor, and rope for the rest of it
  'mooring-rod': {
    rim: 'G',
    track: 'N',
    rest: 'c',
    fill: 's',
    grain: 'b',
    weave: WEAVE.slant,
    mark: 'w',
    fish: FISH.plain,
    cap: art(
      '.sbs../s..bs./b...bs/s..sb./.sbs../..bs../..sb../..bs../..sb../..bs../..sb../..bs../..sb..',
    ),
    crest: [
      art(
        '......aaa....../.....a...a...../......aaa....../.......a......./..a....a....a../..aa...a...aa../...aaaaaaaaa.../.....aaaaa.....',
      ),
    ],
  },
  // Sun and rain at once
  'weatherwise-rod': {
    rim: 'a',
    track: 'N',
    rest: 'U',
    fill: 'i',
    grain: 'i',
    weave: WEAVE.slant,
    mark: 'g',
    fish: FISH.plain,
    cap: art(
      '..rr../.rrrr./rrrrrr/..aa../..AA../..aa../..aa../..AA../..aa../..aa../.raar./.rAAr./.r..r.',
    ),
    crest: [
      art(
        '.....y..y....../..y..gggg..y.../....gyyyyg...../..iiigyyyg...../.iWWWiiigg..r../iWWWWWWWi.rrr../.iiiiiiii...r../.I..I..I.......',
      ),
      art(
        '.....y..y....../..y..gggg..y.../....gyyyyg...../..iiigyyyg...../.iWWWiiigg..r../iWWWWWWWi.rrr../.iiiiiiii...r../..I..I..I......',
      ),
    ],
  },
  // The bell, which swings
  'count-of-seven-rod': {
    rim: 'u',
    track: 'X',
    rest: 'U',
    fill: 't',
    grain: 'T',
    weave: WEAVE.slant,
    mark: 'y',
    fish: FISH.plain,
    cap: art(
      '..bb../..bb../.wbbw./..bb../.wbbw./..bb../.wbbw./..bb../.wbbw./..bb../.wbbw./..gg../.gyyg.',
    ),
    crest: [
      art(
        '......ggg....../.....gyyyg...../.....gyyyg...../....gyyyyyg..../....gyyyyyg..../...ggggggggg.../.......G.......',
      ),
      art(
        '.......ggg...../......gyyyg..../.....gyyyg...../....gyyyyyg..../...gyyyyyg...../...ggggggggg.../.....G.........',
      ),
    ],
  },
  // The crown itself, with a flash in it now and then
  'crown-prong-rod': {
    rim: 'G',
    track: 'q',
    rest: 'd',
    fill: 'g',
    grain: 'y',
    weave: WEAVE.slant,
    mark: 'i',
    fish: FISH.plain,
    cap: art(
      '....g./...gg./..ggg./..gGg./.ggGg./.gGGg./.gGGg./.gGdg./.gGdg./.gdrg./.gdrg./.gGdg./gggggg',
    ),
    crest: [
      art(
        'g......g......g/gg....ggg....gg/ggg..ggggg..ggg/.gggggggggggggg/.ggGrrGGGrrGgg./.ggggggggggggg./..GGGGGGGGGGG..',
      ),
      art(
        'g...W..g......g/gg.WW.ggg....gg/gggW.ggggg..ggg/.gggggggggggggg/.ggGrrGGGrrGgg./.ggggggggggggg./..GGGGGGGGGGG..',
      ),
    ],
  },
  // -------------------------------------------------------------- Old Daylight
  // A level, with its bubble, that somebody has put down and left
  'stand-still-rod': {
    rim: 'H',
    track: 'Z',
    rest: 'c',
    fill: 'y',
    grain: 'h',
    weave: WEAVE.rungs,
    mark: 'g',
    fish: FISH.plain,
    cap: art('HHHHHH/HwwwwH/Hw..wH/Hw..wH/HwwwwH/HHHHHH/..BB../..BB../..BB../..BB../.cBBc./cc..cc'),
    crest: [art('.HHHHHHHHHHHHH./HsLLLLlllLLLLsH/HsLLLllWllLLLsH/HsLLLLlllLLLLsH/.HHHHHHHHHHHHH.')],
  },
  // Old bone, and a fern that has come up through it
  'elder-rod': {
    rim: 's',
    track: 'D',
    rest: 'd',
    fill: 'w',
    grain: 'h',
    weave: WEAVE.slant,
    mark: 'y',
    fish: FISH.long,
    cap: art(
      '.ww.../wwww../wssw../.ss.../.ssw../..sw../..sw../..ssw./...sw./...sw./..ssw./..sw../.ssww./.wwww./..ww..',
    ),
    crest: [
      art(
        '......l......../....l.l.l....../...lLlllLl...../..l.LLLLL.l..../....lLLLl....../......L......../.....sssss.....',
      ),
      art(
        '........l....../......l.l.l..../.....lLlllLl.../....l.LLLLL.l../......lLLLl..../.......L......./.....sssss.....',
      ),
    ],
  },
  // One drop beside another, and in the last of them somebody very small
  'amberline-rod': {
    rim: 'O',
    track: 'Z',
    rest: 'c',
    fill: 'g',
    grain: 'y',
    weave: WEAVE.scales,
    mark: 'h',
    fish: FISH.finned,
    cap: art(
      '..gg../.gyyg./.gyWg./.oggo./..OO../..gg../.gyyg./.gyWg./.oggo./..OO../..gg../.gyyg./.gyyg./.oggo./..oo..',
    ),
    crest: [
      art(
        '......ggg....../....ggyyygg..../...ggyyWyygg.../...gyyykyyyg.../...ogyykyygo.../....ooggkoo..../......ooo......',
      ),
      art(
        '......ggg....../....ggyyygg..../...ggWyyyygg.../...gyyykyyyg.../...ogyykyygo.../....ooggkoo..../......ooo......',
      ),
    ],
  },
  // -------------------------------------------------------------- the Dangles
  // A beam with a pan at each end, and the pointer in the middle
  'counterweight-rod': {
    rim: 'A',
    track: 'E',
    rest: 'J',
    fill: 'y',
    grain: 'h',
    weave: WEAVE.rungs,
    mark: 'g',
    fish: FISH.plain,
    cap: art(
      '..gg../..GG../..AA../.A..A./.A..A./A....A/A....A/gggggg/.GggG./..GG../..AA../..AA../.AAAA.',
    ),
    crest: [
      art(
        '.......g......./......ggg....../AAAAAAAgAAAAAAA/A......G......A/A......G......A/GGG...GGG...GGG',
      ),
      art(
        '.......g......./AAA...ggg....../A..AAAAgAAAA.../GGG....G...AAAA/.......G......A/......GGG...GGG',
      ),
    ],
  },
  // A float, red over white, that has gone under once already
  'second-bite-rod': {
    rim: 'r',
    track: 'N',
    rest: 'S',
    fill: 'i',
    grain: 'F',
    weave: WEAVE.ripple,
    mark: 'g',
    fish: FISH.round,
    cap: art('..kk../..rr../.rrrr./rrWrrr/rrrrrr/kkkkkk/wwwwww/wwwwww/.wwww./..ww../..kk../..kk..'),
    crest: [
      art(
        '.......k......./......rrr....../.....rrWrr...../.....rrrrr...../.....wwwww...../.II...www...II./I..III...III..I',
      ),
      art(
        '.............../.......k......./......rrr....../.....rrWrr...../.....rrrrr...../.II..wwwww..II./I..III...III..I',
      ),
    ],
  },
  // The great hook, small, with a cloud caught on it
  'skyhook-rod': {
    rim: 'a',
    track: 'N',
    rest: 'S',
    fill: 'W',
    grain: 'i',
    weave: WEAVE.scales,
    mark: 'g',
    fish: FISH.finned,
    cap: art('..aa../..aa../..MM../..aa../..aa../..MM../..aa../a.aa../aa.aa./.a..aa/.aaaa./..MM..'),
    crest: [
      art(
        '......a......../.....aMa......./......a......../..WWW.a.a..WW../.WWWWWa.a.WWWW./WWpWWWaaaWWpWWW/.iiiiiiiiiiiii.',
      ),
      art(
        '......a......../.....aMa......./......a......../.WWW..a.a.WW.../WWWWW.a.aWWWW../WpWWWWaaaWpWWWW/.iiiiiiiiiiiii.',
      ),
    ],
  },
  // -------------------------------------------------------------- the Godsdeep: small lights, a long way down
  // A lead on a line, and its knots
  'dead-weight-rod': {
    rim: 'G',
    track: 'N',
    rest: 'd',
    fill: 'i',
    grain: 'w',
    weave: WEAVE.rungs,
    mark: 'g',
    fish: FISH.plain,
    cap: art(
      '..ii../..ii../..gg../..ii../..ii../..gg../..ii../.iiii./.iwwi./iiwiii/iiwiii/iiiiii/.iiii.',
    ),
    crest: [
      art(
        '.......ggg...../......g...g..../.......ggg...../.......iii...../......iiiii..../.....iiwiiii.../.....iiiiiii...',
      ),
    ],
  },
  // A small flame that is never blown out
  'wick-rod': {
    rim: 'G',
    track: 'N',
    rest: 'U',
    fill: 'g',
    grain: 'y',
    weave: WEAVE.dots,
    mark: 'w',
    fish: FISH.plain,
    cap: art(
      '..gg../.gyyg./.gwyg./gywwyg/gywwyg/.gyyg./..NN../.wwww./.wiiw./.wwww./.wiiw./.wwww./GGGGGG',
    ),
    crest: [
      art(
        '.......g......./......gyg....../......gyyg...../.....gywyg...../.....gywwyg..../......gyyg...../.......NN......',
      ),
      art(
        '........g....../.......gyg...../......gyyg...../......gywyg..../.....gywwyg..../......gyyg...../.......NN......',
      ),
    ],
  },
  // Lent, and mended, and very neat
  'not-today-rod': {
    rim: 'G',
    track: 'X',
    rest: 'U',
    fill: 't',
    grain: 'T',
    weave: WEAVE.rungs,
    mark: 'w',
    fish: FISH.plain,
    cap: art(
      '.gggg./gttttg/gtwwtg/gttttg/.gggg./..gg../..gg../.gggg./gttttg/gtwwtg/gttttg/.gggg./GGGGGG',
    ),
    crest: [
      art(
        '..tt.......tt../.tTTt.....tTTt./.tTt.ttttt.tTt./..ttttwtwtttt../....ttttttt..../...t.t...t.t.../..t..t...t..t..',
      ),
      art(
        '.tt.........tt./tTTt.......tTTt/.tTt.ttttt.tTt./..ttttwtwtttt../....ttttttt..../...t.t...t.t.../..t..t...t..t..',
      ),
    ],
  },
  // A lamp by a bed, and two stars
  'night-light-rod': {
    rim: 'G',
    track: 'N',
    rest: 'U',
    fill: 'g',
    grain: 'w',
    weave: WEAVE.scales,
    mark: 'y',
    fish: FISH.round,
    cap: art(
      '..GG../.GyyG./GyywyG/GywwyG/GyywyG/.GyyG./..GG../..UU../.UyU../.UUUU./.UyUU./.UUUU./GGGGGG',
    ),
    crest: [
      art(
        '......GGG....../..y..GyyyG...../.....GywwyG..y./....GyywwyyG.../....GyyyyyyG.../.y..GGGGGGGG.../.......GG......',
      ),
      art(
        '......GGG....../.....GyyyG..y../.y...GywwyG..../....GyywwyyG.../....GyyyyyyG.y./....GGGGGGGG.../.......GG......',
      ),
    ],
  },
  // -------------------------------------------------------------- the Sunken Choir: sound that one can see
  // A round pipe with its holes
  'pitch-pipe-rod': {
    rim: 'G',
    track: 'N',
    rest: 'd',
    fill: 'g',
    grain: 'y',
    weave: WEAVE.dots,
    mark: 'w',
    fish: FISH.plain,
    cap: art(
      '..gg../.gyyg./.gGGg./.gyyg./.gGGg./.gyyg./.gGGg./.gyyg./.gGGg./.gyyg./.gGGg./.gyyg./..gg..',
    ),
    crest: [
      art(
        '.....ggggg...../....g.....g..../...g..yyy..g.../...g.yGGGy.g.../...g..yyy..g.../....g.....g..../.....ggggg.....',
      ),
    ],
  },
  // A bar of music, begun before the line
  'upbeat-rod': {
    rim: 'G',
    track: 'X',
    rest: 'U',
    fill: 't',
    grain: 'T',
    weave: WEAVE.ripple,
    mark: 'i',
    fish: FISH.plain,
    cap: art(
      '..tt../.tTTt./.tTTt./..tt../..ww../..tt../.tTTt./.tTTt./..tt../..ww../..tt../.tTTt./..tt..',
    ),
    crest: [
      art(
        '.......wwww..../.......w..w..../wwwwwwwwwwwwwww/.......w..w..../wwwwwwwwwwwwwww/.....www.www.../.....www.www...',
      ),
    ],
  },
  // A page, with three lines kept on it
  'spare-verse-rod': {
    rim: 'G',
    track: 'N',
    rest: 'U',
    fill: 'w',
    grain: 'i',
    weave: WEAVE.rungs,
    mark: 'y',
    fish: FISH.plain,
    cap: art(
      '.wwww./wwwwww/wGGGGw/wwwwww/wGGGGw/wwwwww/wGGGGw/wwwwww/wGGGGw/wwwwww/wGGGGw/wwwwww/.wwww.',
    ),
    crest: [
      art(
        '..wwwww.wwwww../.wwwwwwwwwwwww./.wGGGww.wwGGGw./.wwwwww.wwwwww./.wGGGww.wwGGGw./.wwwwwwwwwwwww./..wwwww.wwwww..',
      ),
      art(
        '..wwwww.wwwww../.wwwwwwwwwwwww./.wyyyww.wwyyyw./.wwwwww.wwwwww./.wyyyww.wwyyyw./.wwwwwwwwwwwww./..wwwww.wwwww..',
      ),
    ],
  },
  // The rose itself, and its light goes round
  'rose-window-rod': {
    rim: 'G',
    track: 'N',
    rest: 'U',
    fill: 'p',
    grain: 'Y',
    weave: WEAVE.scales,
    mark: 'w',
    fish: FISH.round,
    cap: art(
      '..GG../.GrrG./GryyrG/GrttrG/.GrrG./..GG../..GG../.GttG./GtyytG/GtrrtG/.GttG./..GG../GGGGGG',
    ),
    crest: [
      art(
        '....GGGGGGG..../...GrrGyyGtt.../..GrrrGyyyGttt./..GGGGGwwGGGGG./..GtttGrrrGyyy./...GttGrrGyy.../....GGGGGGG....',
      ),
      art(
        '....GGGGGGG..../...GyyGttGrr.../..GyyyGtttGrrr./..GGGGGwwGGGGG./..GrrrGyyyGttt./...GrrGyyGtt.../....GGGGGGG....',
      ),
    ],
  },
  'sprig-rod': {
    rim: 'l',
    track: 'C',
    rest: 'D',
    fill: 'y',
    grain: 'h',
    weave: WEAVE.scales,
    mark: 'F',
    fish: FISH.round,
    cap: art(
      '..ll../.llLl./.lLll./..lcl./...c../.l.cll/lLlcLl/.llcl./..cc../...cll/...cLl/.llcl./lLlc../.llcc./...Bc./..cBBc/..cBcc/...cc.',
    ),
    crest: [
      art(
        '.......ll....../......lLLl...../..ll...lLl...../.lLLl...c....../..lLll..c..ll../....cc..c.lLLl./......ccc.lLl../.......cccc..../......cBBc.....',
      ),
      art(
        '......ll......./.....lLLl....../...ll.lLl....../..lLLl..c....../...lLl..c...ll./....cc..c..lLLl/......ccc.lLl../.......cccc..../......cBBc.....',
      ),
    ],
  },
  // A dark stem, all buds, and the four flowers that would do
  'cutting-rod': {
    rim: 'L',
    track: 'K',
    rest: 'S',
    fill: 'o',
    grain: 'b',
    weave: WEAVE.scales,
    mark: 'y',
    fish: FISH.round,
    cap: art(
      '..rr../.rppr./.rppr./..rL../...L../..LL../.vL.../.vvL../..LL../...Lo./..Loo./..LL../.pL.../.ppL../..LL../...L../..LL..',
    ),
    crest: [
      art(
        '..r...v..p...o./.ryr.vyvpyp.oyo/..r...v..p...o./..L...L..L...L./..LL..L..L..LL./...LL.L.LL.LL../....LLLLLLLL.../......LLLL.....',
      ),
      art(
        '..r...v..p...o./.rhr.vhvphp.oho/..r...v..p...o./..L...L..L...L./..LL..L..L..LL./...LL.L.LL.LL../....LLLLLLLL.../......LLLL.....',
      ),
    ],
  },
  'rainstick-rod': {
    rim: 'T',
    track: 'X',
    rest: 'U',
    fill: 't',
    grain: 'F',
    weave: WEAVE.ripple,
    mark: 'g',
    fish: FISH.finned,
    // Reed, bound three times, and what runs through it.
    cap: art(
      '..gg../.gGGg./..TT../.HHHH./.HyyH./.HyHH./.TTTT./.uttu./.HHHH./.HHyH./.HyHH./.TTTT./.uttu./.HHHH./.HyyH./..TT../.gGGg./..gg../..tt../...t../..t...',
    ),
    crest: [
      art(
        '......iiii...../....iiiWWii..../..iiiWWWWWiii../.iWWWWWWWWWWii./.IIIIIIIIIIIII./...t...j...t.../..t...j...t..../.....t...j...../....t...j......',
      ),
      art(
        '......iiii...../....iiiWWii..../..iiiWWWWWiii../.iWWWWWWWWWWii./.IIIIIIIIIIIII./.....j...t...j./....j...t...j../...t...j...t.../..t...j...t....',
      ),
    ],
  },
  // --------------------------------------------- Undersold: a bird asleep, a knocker, a shell
  'nightjar-rod': {
    rim: 'H',
    track: 'Z',
    rest: 'c',
    fill: 'h',
    grain: 'Y',
    weave: WEAVE.scales,
    mark: 'y',
    fish: FISH.round,
    cap: art(
      '....CC/...CcC/..CccC/..CgcC/.PPccC/..PccC/..CccC/..CHcC/..CccC/..CHcC/..CccC/..CHcC/..CccC/..CccC/...CcC/...CcC/....CC/....cC/....cC/...bcC/..bbbB/..BBBB',
    ),
    crest: [
      art(
        '............cc./.........cccc../..CCCCCCCccc.../.CcccccccC...../CcgCccHccC...../PPccccccC....../.CCCCCCCC......',
      ),
      art(
        '............cc./.........cccc../..CCCCCCCccc.../.CcccccccC...../CcCCccHccC...../PPccccccC....../.CCCCCCCC......',
      ),
    ],
  },
  'second-knock-rod': {
    rim: 'G',
    track: 'X',
    rest: 'R',
    fill: 'y',
    grain: 'g',
    weave: WEAVE.tiles,
    mark: 'h',
    fish: FISH.finned,
    cap: art(
      '..RRRR/.RRRRR/.RGGGR/RGGgGG/RGkGkG/RGgggG/RGkkkG/RRGGGR/.RGRGR/.G...G/.G...G/.G...G/..G.G./..GGG./.RRRRR/.R..RR/.R..RR/.RRRRR/.R..RR/.R..RR/.RRRRR/RRRRRR',
    ),
    crest: [
      art(
        '....RRRRRRR..../...RGGGGGGGR.../...RGkGGGkGR.../...RGGkkkGGR.../....GRRRRRG..../....G.....G..../.....GGGGG.....',
      ),
      art(
        '....RRRRRRR..../...RGGGGGGGR.../...RGkGGGkGR.../...RGGGkGGGR.../....GRRRRRG..../...G.......G.../....GGgggGG....',
      ),
    ],
  },
  'say-again-rod': {
    rim: 'v',
    track: 'x',
    rest: 'V',
    fill: 'p',
    grain: 'h',
    weave: WEAVE.ripple,
    mark: 'y',
    fish: FISH.plain,
    cap: art(
      '....vv/...vpv/...vpv/..vppv/..PPPP/..vppv/..vppv/.vpppv/.PPPPP/.vpppv/.vpppv/vppppv/PPPPPP/vppppv/vpPPpv/vPkkPv/vPkWPv/vPkkPv/vpPPpv/.vpppv/..vvvv/..qqqq',
    ),
    crest: [
      art(
        '.........vvv.../.....vvvvpppv../..vvvppvpPPPpv./vvppvppvpPkkPv./..vvvppvpPPPpv./.....vvvvpppv../.........vvv...',
      ),
      art(
        '.........vvv.../.....vvvvpppv.W/..vvvppvpPPPpv./vvppvppvpPkkPvW/..vvvppvpPPPpv./.....vvvvpppv.W/.........vvv...',
      ),
    ],
  },
  // ------------------------------------------------ Between the late places
  // The oldest rod there is, with a bud on it
  'same-old-stick-rod': {
    rim: 'B',
    track: 'N',
    rest: 'J',
    fill: 'l',
    grain: 't',
    weave: WEAVE.slant,
    mark: 'w',
    fish: FISH.plain,
    cap: art(
      '...ll./..lLl./...bB./..bBB./..wwww/..ssss/..BBB./..BcB./..bBB./..wwww/..ssss/..BBB./.BBBBB',
    ),
    crest: [
      art(
        '......pp......./.....pPPp....../......pp..ll.../..l...L..lLl.../.lLl..L.LL...../..bBBBBBBBBBb../.B....B......B.',
      ),
    ],
  },
  // A knitting needle and one red bead
  'pinhook-rod': {
    rim: 'a',
    track: 'N',
    rest: 'J',
    fill: 'M',
    grain: 'i',
    weave: WEAVE.dots,
    mark: 'g',
    fish: FISH.plain,
    cap: art(
      '..rr../.rRRr./..rr../...a../...a../..aAa./...a../...a../..www./...a../...a../..aAa./.aaaaa',
    ),
    crest: [
      art(
        '............a../............aa./.............a./.rr.........a.a/rRRaaaaaaaaaa.a/.rr..........a./...............',
      ),
    ],
  },
  // Whatever shone
  'magpie-shelf-rod': {
    rim: 'G',
    track: 'N',
    rest: 'U',
    fill: 'g',
    grain: 'y',
    weave: WEAVE.tiles,
    mark: 'W',
    fish: FISH.finned,
    cap: art(
      '.jjjj./jIIIIj/jIjjIj/jIIIIj/.jjjj./..GG../.rrrr./rRwwRr/.rrrr./..GG../..ii../.iiii./GGGGGG',
    ),
    crest: [
      art(
        '.ii.......jj.../iWWi.....jIIj../iWWi.rrr.jIIj../.ii.rRwRr.jj.gg/..i..rrr.....gG/.BBBBBBBBBBBBB./..B.........B..',
      ),
    ],
  },
  // Brown paper and red string
  'errand-pole-rod': {
    rim: 'B',
    track: 'C',
    rest: 'c',
    fill: 'b',
    grain: 'Y',
    weave: WEAVE.cloth,
    mark: 'W',
    fish: FISH.plain,
    cap: art(
      '.bbbb./bBrBBb/brrrrb/bBrBBb/.bbbb./..rr../...r../..wwww/..ssss/..BBB./..wwww/..ssss/.BBBBB',
    ),
    crest: [
      art(
        '.....r...r...../......r.r....../..bbbbbrbbbbb../..bBBBBrBBBBb../..rrrrrrrrrrr../..bBBBBrBBBBb../..bbbbbrbbbbb..',
      ),
    ],
  },
  // Four ribbons on one grip, round a fire
  'good-company-rod': {
    rim: 'o',
    track: 'C',
    rest: 'c',
    fill: 'y',
    grain: 'h',
    weave: WEAVE.planks,
    mark: 'W',
    fish: FISH.round,
    cap: art(
      '..oo../.oggo./.ogWo./..oo../..tt../..tt../..pp../..pp../..gg../..gg../..vv../..vv../oooooo',
    ),
    crest: [
      art(
        '.......g......./......gog....../..t...goog...v./.ttt..goWo..vvv/.tTt.OcccccOvVv/.ttt..c...c.vvv/...............',
      ),
      art(
        '........g....../......gog....../..t...goog...v./.ttt.goWog..vvv/.tTt.OcccccOvVv/.ttt..c...c.vvv/...............',
      ),
    ],
  },
  // One line warm, one line cold
  'two-waters-rod': {
    rim: 't',
    track: 'N',
    rest: 'U',
    fill: 'I',
    grain: 't',
    weave: WEAVE.ripple,
    mark: 'W',
    fish: FISH.long,
    cap: art(
      '.t..o./tTt.o./.t.oOo/.t..o./.t..o./.tttoo/..www./..iii./.tttoo/.t..o./tTt.o./.t.oOo/tttooo',
    ),
    crest: [
      art(
        '..tt......oo.../.tTTt.t..oOOoo./tTwTTtt.oOOwOOo/.tTTt.t..oOOoo./..tt......oo.../..I..I..I..I.../.I.II.II.II.I..',
      ),
    ],
  },
  // Eight pipes, the longest at the ends
  'whole-chord-rod': {
    rim: 'G',
    track: 'q',
    rest: 'V',
    fill: 'y',
    grain: 'h',
    weave: WEAVE.rungs,
    mark: 'W',
    fish: FISH.finned,
    cap: art(
      'g....g/g....g/gg..gg/gg..gg/gggggg/gvvvvg/gvwwvg/gvvvvg/GGGGGG/.wwww./.iiii./.wwww./GGGGGG',
    ),
    crest: [
      art(
        'g.............g/g.g.........g.g/g.g.g.....g.g.g/g.g.g.g.g.g.g.g/GGGGGGGGGGGGGGG/.vwvwvwvwvwvwv./..vvvvvvvvvvv..',
      ),
    ],
  },
  // Pale wood, and a gap where a gift goes
  'any-old-rod': {
    rim: 's',
    track: 'N',
    rest: 'J',
    fill: 'w',
    grain: 'h',
    weave: WEAVE.slant,
    mark: 'g',
    fish: FISH.round,
    cap: art(
      '.wwww./wssssw/ws..sw/ws..sw/wssssw/.wwww./..ss../..ww../..ss../..ww../..ss../..ww../ssssss',
    ),
    crest: [
      art(
        '.....wwwww...../....ws...sw..../...ws..g..sw.../...ws.....sw.../....ws...sw..../.sss.wwwww.sss./s.............s',
      ),
      art(
        '.....wwwww...../....ws...sw..../...ws.....sw.../...ws..v..sw.../....ws...sw..../.sss.wwwww.sss./s.............s',
      ),
    ],
  },
  // A line, and a ring on a finger
  'bare-hook-rod': {
    rim: 'G',
    track: 'K',
    rest: 'N',
    fill: 'W',
    grain: 'i',
    weave: WEAVE.plain,
    mark: 'g',
    fish: FISH.long,
    cap: art(
      '..W.../..W.../..W.../..W.../..W.../.GggG./.G..G./.GggG./..W.../..W.../..W.../..W.../.GGGG.',
    ),
    crest: [
      art(
        '.......W......./.......W......./.......W......./...W...W......./..WWW..W......./...W...W......./....WWW........',
      ),
    ],
  },
  // A biscuit tin, and the pegs of its neck
  'tin-banjo-rod': {
    rim: 'r',
    track: 'C',
    rest: 'c',
    fill: 'h',
    grain: 'y',
    weave: WEAVE.rungs,
    mark: 'g',
    fish: FISH.plain,
    cap: art(
      '..cc../.wccw./..cc../.wccw./..cc../..BB../.rrrr./rrhhrr/rhhhhr/rhgghr/rhhhhr/rrhhrr/.rrrr.',
    ),
    crest: [art('...rrr........./..rhhhr......../.rhgghrBBBBBBw./..rhhhr......w./...rrr.........')],
  },
  // A pot, and two spoons on it
  'soup-drum-rod': {
    rim: 'O',
    track: 'N',
    rest: 'e',
    fill: 'y',
    grain: 'h',
    weave: WEAVE.dots,
    mark: 'g',
    fish: FISH.round,
    cap: art('b....b/.b..b./..bb../.b..b./GGGGGG/OooooO/.oooo./.OOOO./.oooo./.oooo./..OO..'),
    crest: [
      art(
        '..b.........b../...bb.....bb.../.....b...b...../..GGGGGGGGGGG../..OooooooooooO./...ooooooooo...',
      ),
      art(
        '.bb.........bb./...bbb...bbb.../.............../..GGGGGGGGGGG../..OooooooooooO./...ooooooooo...',
      ),
    ],
  },
  // Pleats, and a button at each end
  'squeezebox-rod': {
    rim: 'V',
    track: 'x',
    rest: 'S',
    fill: 'p',
    grain: 'w',
    weave: WEAVE.rungs,
    mark: 'W',
    fish: FISH.long,
    cap: art(
      'GqqqqG/qWqWqq/qqqqqq/GqqqqG/.PPPP./.pppp./.PPPP./.pppp./.PPPP./.pppp./GqqqqG/qWqWqq/GqqqqG',
    ),
    crest: [
      art('qq...........qq/qWpPpPpPpPpPpWq/qqpPpPpPpPpPpqq/qWpPpPpPpPpPpWq/qq...........qq'),
      art('...qq.....qq.../...qWpPpPpWq.../...qqpPpPpqq.../...qWpPpPpWq.../...qq.....qq...'),
    ],
  },
  // A pan of coals
  'bed-warmer-rod': {
    rim: 'O',
    track: 'Z',
    rest: 'c',
    fill: 'h',
    grain: 'y',
    weave: WEAVE.dots,
    mark: 'g',
    fish: FISH.round,
    cap: art(
      '.OOOO./OoooO./OoggoO/OggggO/OoggoO/.OoooO/.OOOO./..cc../..cc../..bb../..cc../..cc../..rr..',
    ),
    crest: [art('...........OOO./..........OogoO/rcccbcccbcOgggO/..........OogoO/...........OOO.')],
  },
  // A slice, with butter
  'toasting-fork-rod': {
    rim: 'A',
    track: 'K',
    rest: 'e',
    fill: 'h',
    grain: 'y',
    weave: WEAVE.cloth,
    mark: 'g',
    fish: FISH.finned,
    cap: art(
      'A.AA.A/A.AA.A/BBBBBB/BhhhhB/BhgghB/BhgghB/BhhhhB/BBBBBB/..AA../..AA../..AA../..cc../..cc..',
    ),
    crest: [art('..........BBB../.........BhhhBA/cccAAAAAABhghBA/.........BhhhBA/..........BBB..')],
  },
  // A pipe with elbows, and what comes out of it
  'stovepipe-rod': {
    rim: 'e',
    track: 'K',
    rest: 'N',
    fill: 'M',
    grain: 'i',
    weave: WEAVE.brick,
    mark: 'y',
    fish: FISH.plain,
    cap: art(
      '.eeee./eeeeee/..AA../..AA../.GGGG./..AA../..AA../.GGGG./.eeee./.eooe./.ogge./.eeee./.e..e.',
    ),
    crest: [
      art(
        '..........a..../.........a...../......eee....../.eeeeGeeeeGeeee/.eogoe........./.eeeee.........',
      ),
      art(
        '........a....../.........a...../......eee....../.eeeeGeeeeGeeee/.egoge........./.eeeee.........',
      ),
    ],
  },

  // ------------------------------------------------ Lashings: hooks, rope, and whatever was there
  'grabble-rod': {
    rim: 'A',
    track: 'X',
    rest: 'U',
    fill: 't',
    grain: 'F',
    weave: WEAVE.rungs,
    mark: 'g',
    fish: FISH.long,
    cap: art(
      '...AA./..AaaA/..A..A/...AA./...AA./..eAAe/.eAaaA/.AaaaA/.AaaaA/.eAaaA/..eAAe/...AA./.A.AA./AA.AA./A..AA./AA.AA./.AAAA.',
    ),
    crest: [
      art(
        '.......A......./......AaA....../.......A......./..A..AAAAA..A../.AA.AA.A.AA.AA./..AAA..A..AAA..',
      ),
    ],
  },
  'long-splice-rod': {
    rim: 'b',
    track: 'C',
    rest: 'c',
    fill: 'y',
    grain: 'h',
    weave: WEAVE.slant,
    mark: 'w',
    fish: FISH.round,
    cap: art(
      '..bbb./.bBBbb/.bB.Bb/.bbBBb/..bbb./...bB./..bbB./..bBb./..Bbb./..rrr./..wrw./..rrr./..bbB./..bBb./..Bbb./..bbB./...b../..b.b.',
    ),
    crest: [art('....bbb.bbb..../...bB.Bbb.Bb.../bbbb..bBb..bbbb/...bB.Bbb.Bb.../....bbb.bbb....')],
  },
  'jury-rig-rod': {
    rim: 'G',
    track: 'K',
    rest: 'S',
    fill: 'h',
    grain: 'y',
    weave: WEAVE.planks,
    mark: 'W',
    fish: art('##....##./###..####/.########/###..####/##....##.'),
    cap: art(
      '...GG./..GgG./..GGG./..bbb./..rrr./..BBB./..BcB./..BBB./..www./..AaA./.AaaaA/..AaA./..www./..ccc./..cBc./..ccc./..rrr./..eee./..e.e.',
    ),
    crest: [
      art('.g.....A....r../ggg...AaA..rrr./.g...AaaaA..r../bbbbbbbbbbbbbbb/.B.w.B.w.B.w.B.'),
      art('g......A.....r./gg...AaA...rrr./g...AaaaA....r./bbbbbbbbbbbbbbb/.w.B.w.B.w.B.w.'),
    ],
  },

  // ------------------------------------------------ Thunderhearth: copper, glass and what falls on them
  // Red, with a fuse.
  'stand-back-rod': {
    rim: 'O',
    track: 'K',
    rest: 'S',
    fill: 'o',
    grain: 'G',
    weave: WEAVE.rungs,
    mark: 'g',
    fish: FISH.round,
    cap: art(
      '...g../..gWg./...c../..c.../.kkkk./rrrrrr/rRrrRr/rrrrrr/wwwwww/wkwkww/wwwwww/rrrrrr/rRrrRr/rrrrrr/.kkkk.',
    ),
    crest: [
      art(
        '.............g./............gWg/............cg./.wwwwwwwwwcc.../rrrrrrrrrrr..../rwwkwkwwwrr..../rrrrrrrrrrr..../.kk.....kk.....',
      ),
      art(
        '.............g./............gWg/...........cog./.wwwwwwwwcc..../rrrrrrrrrrr..../rwwkwkwwwrr..../rrrrrrrrrrr..../.kk.....kk.....',
      ),
    ],
  },
  // Two ends that do not matter, and what lies between.
  'happy-medium-rod': {
    rim: 'O',
    track: 'C',
    rest: 'c',
    fill: 'b',
    grain: 'Y',
    weave: WEAVE.plain,
    mark: 'i',
    fish: FISH.plain,
    cap: art(
      '..BB../..cc../..cc../.BBBB./.cccc./.gggg./gyWWyg/gyWWyg/.gggg./.cccc./.BBBB./..cc../..cc../..BB..',
    ),
    crest: [
      art(
        '.......g......./......ggg....../bbbbbbbgbbbbbbb/c.....gWg.....c/ccc..gyWyg..ccc/ccc...ggg...ccc/.c...........c.',
      ),
      art(
        '......ggg....../.....ggWgg...../bbbbbbbgbbbbbbb/c....gyWyg....c/ccc.gyWWWyg.ccc/ccc..ggggg..ccc/.c...........c.',
      ),
    ],
  },
  // A splinter of glass, on a hair.
  'touch-and-go-rod': {
    rim: 't',
    track: 'X',
    rest: 'U',
    fill: 'F',
    grain: 'W',
    weave: WEAVE.slant,
    mark: 'p',
    fish: FISH.long,
    cap: art(
      '...W../...F../..Ft../..Ft../..Ftp./.FFtp./.FttP./.FttP./..ttP./..tP../..tP../...t../...t../...W..',
    ),
    crest: [
      art(
        '.......W......./......FF....p../..W...FtF..pP../..Ft..Ftt.pP.../...Ft.FtP.P..../....FtFtPP...../.....FttP....../kkkkkkkkkkkkkkk',
      ),
      art(
        '......W......../......FF....W../..F...FtF..pP../..Ft..Wtt.pP.../...Wt.FtP.P..../....FtFtPP...../.....FttP....../kkkkkkkkkkkkkkk',
      ),
    ],
  },
  // A copper pin under a sky of violet.
  'twice-in-one-place-rod': {
    rim: 'O',
    track: 'x',
    rest: 'q',
    fill: 'v',
    grain: 'I',
    weave: WEAVE.slant,
    mark: 'g',
    fish: FISH.finned,
    cap: art(
      '.VVV../VvvvV./VvWvvV/.VVVV./..gg../.gg.../..gg../...g../..oo../..oo../.oTTo./..oo../..oo../.OOOO./..OO..',
    ),
    crest: [
      art(
        '...VVVVVVVV..../.VVvvvvvvvVVV../VvvvWvvvvvvvvV./.VVVVVVVVVVVVV./....gg...g...../...gg.....g..../....g....o...../.OOOOOOOoOOOOO.',
      ),
      art(
        '...VVVVVVVV..../.VVvvvvvvvVVV../VvvvvvvvWvvvvV./.VVVVVVVVVVVVV./...g...gg....../..g.....gg...../.........o...../.OOOOOOOoOOOOO.',
      ),
      art(
        '...VVVVVVVV..../.VVvvvWvvvVVV../VvvvvvvvvvWvvV./.VVVVVVVVVVVVV./...g..g..gg..../....g..g..gg.../.....g...o...../.OOOOOOOoOOOOO.',
      ),
    ],
  },

  // ------------------------------------------------ Nodaway: cloth, hats, colours and a hole
  // Patches, a double thread, and somebody with one button too many.
  'loose-ends-rod': {
    rim: 'P',
    track: 'z',
    rest: 'S',
    fill: 'p',
    grain: 'h',
    weave: WEAVE.cloth,
    mark: 'y',
    fish: FISH.plain,
    cap: art(
      '.pppp./pPpPp./.pppp./.TttT./.tttt./.TttT./.yyyy./.yYyY./.yyyy./.pPpp./.pppP./.pPpp./pPpPp./.pppp.',
    ),
    crest: [
      art(
        '.....PPPPP...../....PhhhhhP..../....PhkhWhP..../.TT.PhhrhhP.TT./.ttTTyyyyyTTtt./....TyyryyT..../....TTTTTTT....',
      ),
      art(
        '.....PPPPP...../....PhhhhhP..../.TT.PhkhWhP..../.tt.PhhrhhP.TT./..tTTyyyyyTTtt./....TyyryyT..../....TTTTTTT....',
      ),
    ],
  },
  // A hat that hangs the wrong way, and a fish that stands on its head in it.
  'this-way-up-rod': {
    rim: 'L',
    track: 'X',
    rest: 'D',
    fill: 'F',
    grain: 'y',
    weave: WEAVE.slant,
    mark: 'h',
    fish: FISH.round,
    cap: art('.LLLLL/..LlL./...L../...L../.ooooo/..ooo./...o../...L../...L../..LlL./.LlllL/.LLLLL'),
    crest: [
      art('.DDDDDDDDDDDDD./....LLLLLLL..../....ooooooo..../.....LLLLL...../.....LLLLL.....'),
      art('.....LLLLL...../.....LLLLL...../....ooooooo..../....LLLLLLL..../.DDDDDDDDDDDDD.'),
    ],
  },
  // All of them, and in their order.
  'some-of-each-rod': {
    rim: 'V',
    track: 'x',
    rest: 'q',
    fill: 'y',
    grain: 'h',
    weave: WEAVE.rungs,
    mark: 'm',
    fish: FISH.finned,
    cap: art(
      '..rrr./.rrrrr/.ooooo/.ooooo/.ggggg/.ggggg/.lllll/.lllll/.TTTTT/.TTTTT/.vvvvv/.vvvvv/..VVV.',
    ),
    crest: [
      art(
        '....rrrrrrr..../..rrooooooorr../.roogggggggoor./roggglllllgggor/ogglllTTTlllggo/gllTTTvvvTTTllg/lTTvvv...vvvTTl',
      ),
    ],
  },
  // A hole with a bright edge, and everything in it goes round.
  'heavy-hint-rod': {
    rim: 'G',
    track: 'K',
    rest: 'q',
    fill: 'h',
    grain: 'y',
    weave: WEAVE.ripple,
    mark: 'p',
    fish: FISH.long,
    cap: art(
      '...g../..ghg./.gK.Kg/.hKKKh/.gKKKg/..ghg./...V../..VvV./..qVq./..VvV./..qVq./.GGGGG/..GGG.',
    ),
    crest: [
      art(
        '...v...ggg...../.....gghhhgg.../..ggghKKKKKhggg/ghhhhKKKKKKKhg./..gghhKKKKKhhgg/....gghhhhgg..v/......gggg.....',
      ),
      art(
        '......gggg...v./...gghhhhgg..../gghhKKKKKhhgg../.ghKKKKKKKhhhhg/ggghKKKKKhggg../.v.gghhhgg...../.....ggg.......',
      ),
    ],
  },
  // ------------------------------------------------ Glowering: rock, and what shines out of it
  // A gate at each end, and a hand that says so.
  'not-that-way-rod': {
    rim: 'd',
    track: 'Z',
    rest: 'c',
    fill: 'Y',
    grain: 'y',
    weave: WEAVE.rungs,
    mark: 'g',
    fish: FISH.plain,
    cap: art(
      '.g..g./.d..d./gggggg/.d..d./.d..d./.dGGd./.d..d./.d..d./.dGGd./.d..d./.d..d./gggggg/.d..d./.d..d.',
    ),
    crest: [
      art(
        '....rrrrrrr..../...rrrrrrrrr.../..rrwwwwwwwrr../..rrwwwwwwwrr../...rrrrrrrrr.../....rrrrrrr..../......ddd......',
      ),
    ],
  },
  // A thought, and then another, larger one.
  'on-second-thoughts-rod': {
    rim: 'R',
    track: 'z',
    rest: 'S',
    fill: 'p',
    grain: 'h',
    weave: WEAVE.ripple,
    mark: 'w',
    fish: FISH.round,
    cap: art(
      '...r../..rr../..rpr./.rpr../.rppr./..rr../..RR../.RrrR./.RrrR./.RRRR./..RR../..RR../.RRRR./..RR..',
    ),
    crest: [
      art(
        '....wwwwww...../..wwwwwwwwww.../..wwkwkwkwww.../...wwwwwwww..../....w..w......./...ww........../...w...........',
      ),
      art(
        '....pppppp...../..pprpprpppp.../..ppkpkpkppp.../...pppppppp..../....p..p......./...pp........../...p...........',
      ),
    ],
  },
  // One flower and one star, and nobody says which is which.
  'for-better-or-worse-rod': {
    rim: 'V',
    track: 'x',
    rest: 'q',
    fill: 't',
    grain: 'F',
    weave: WEAVE.dots,
    mark: 'p',
    fish: FISH.finned,
    cap: art(
      '..tt../.tFFt./.tFFt./..tt../..T.../..TT../...T../..VV../..V.../.vVVv./.vppv./.vppv./.vVVv./..VV..',
    ),
    crest: [
      art(
        '..t.t......p.../.tFgFt....pPp../..tgt...pppPppp/.tFgFt...pPPPp./..t.t....pPPPp./...T.....p...p./VVVVVVVVVVVVVVV',
      ),
      art(
        '..t.t....p...p./.tFgFt...pPPPp./..tgt....pPPPp./.tFgFt..pppPppp/..t.t.....pPp../...T.......p.../VVVVVVVVVVVVVVV',
      ),
    ],
  },
  // The sky, for a bar.
  'up-all-night-rod': {
    rim: 'u',
    track: 'K',
    rest: 'U',
    fill: 't',
    grain: 'm',
    weave: WEAVE.slant,
    mark: 'p',
    fish: FISH.long,
    cap: art(
      '...m../..mm../..mt../.mtt../.mtT../..tT../..tT../.vTT../.vvT../..vv../..vV../.kkkk./.ANNA./.kkkk.',
    ),
    crest: [
      art(
        '.t...t..v...v../.tt..tt.vv..vv./.tT.ttT.vV.vvV./.T..T...V..V.../..............W/..W......W...../kkkkkkkkkkkkkkk',
      ),
      art(
        '..t...t..v...v./.tt..tt.vv..vv./ttT..tT.vV..vV./T...T...V..V.../..............i/..i......i...../kkkkkkkkkkkkkkk',
      ),
      art(
        '...t...t..v...v/..tt..tt.vv..vv/.tT..tT.vV..vV./.T..T...V..V.../..............W/..W......W...../kkkkkkkkkkkkkkk',
      ),
    ],
  },

  // ------------------------------------------------ Duskquill: paper, glass and lamps that lie
  // An exercise book, and the pen that will not stop.
  'eternal-student-rod': {
    rim: 'R',
    track: 'K',
    rest: 'J',
    fill: 'w',
    grain: 'M',
    weave: WEAVE.rungs,
    mark: 'g',
    fish: FISH.plain,
    cap: art(
      '.RRRRR/.wwwwR/.wIIwR/.wwwwR/.wIIwR/.wwwwR/.wIIwR/.wwwwR/.wIIwR/.wwwwR/.wIIwR/.wwwwR/.RRRRR',
    ),
    crest: [
      art(
        '...........WW../.........WWa.../........Wa...../.wwwwwNaawww.../.wIIIIIwwIIw.../.wwwwwwwwwww.../.RRRRRRRRRRR...',
      ),
      art(
        '............WW./..........WWa../.........Wa..../.wwwwwwNaaww.../.wIIIIIIwIIw.../.wwwwwwwwwww.../.RRRRRRRRRRR...',
      ),
    ],
  },
  // Ivy, and a hook by a door.
  'as-i-recall-rod': {
    rim: 'A',
    track: 'E',
    rest: 'J',
    fill: 'M',
    grain: 'i',
    weave: WEAVE.ripple,
    mark: 'm',
    fish: FISH.long,
    cap: art(
      '..AAA./.AaaaA/.AaiaA/.AaaaA/..AAA./.LlLA./..lLA./.LLlA./..LAA./.lLlA./..LLA./..AAA./.AAAAA',
    ),
    crest: [
      art(
        '...AAAAAAAAA.../..Aa.......aA../..A..MMM.M..A../..A.MMMMMM..A../..A..MMM.M..A../.LA.........AL./lLlLAAAAAAALlLl',
      ),
      art(
        '...AAAAAAAAA.../..Aa.......aA../..A...MMM.M.A../..A..MMMMMM.A../..A...MMM.M.A../.LA.........AL./lLlLAAAAAAALlLl',
      ),
    ],
  },
  // Three lamps, and one of them means it.
  'one-of-three-rod': {
    rim: 'u',
    track: 'X',
    rest: 'D',
    fill: 'y',
    grain: 'h',
    weave: WEAVE.dots,
    mark: 'g',
    fish: FISH.round,
    cap: art(
      '...u../..uuu./.uuuuu/..ygy./.ygWgy/.ygWgy/.ygWgy/..ygy./.uuuuu/...u../...u../...u../..uuu./.uuuuu',
    ),
    crest: [
      art(
        '..u.....u.....u/.uuu...uuu...uu/.gWg...ttt...gW/.ggg...ttt...gg/..u.....u.....u/uuuuuuuuuuuuuuu',
      ),
      art(
        '..u.....u.....u/.uuu...uuu...uu/.ggg...ttt...gg/.gWg...ttt...gW/..u.....u.....u/uuuuuuuuuuuuuuu',
      ),
    ],
  },
  // A night sky that somebody has left the lid off.
  'wishful-thinking-rod': {
    rim: 'G',
    track: 'x',
    rest: 'q',
    fill: 'g',
    grain: 'y',
    weave: WEAVE.dots,
    mark: 'W',
    fish: FISH.finned,
    cap: art(
      '...g../...g../.ggWgg/..gWg./..g.g./.qqqqq/qqWqqq/qqqqWq/qWqqqq/qqqWqq/.qqqqq/..GGG./...G../..GGG.',
    ),
    crest: [
      art(
        '.W..........g../...........gWg./....W.....y.g../..qqqqqqqyqqq../.qqWqqqyqqqWqq./qqqqqqqqqqqqqqq/GGGGGGGGGGGGGGG',
      ),
      art(
        '.W............./..........g..../....W....gWg.../..qqqqqqyqgqq../.qqWqqyqqqqWqq./qqqqqqqqqqqqqqq/GGGGGGGGGGGGGGG',
      ),
      art(
        '.W............./.........g...../....W...gWg..../..qqqqqyqgqqq../.qqWqyqqqqqWqq./qqqqqqqqqqqqqqq/GGGGGGGGGGGGGGG',
      ),
    ],
  },

  // ------------------------------------------------ Longwhile: what the hours are made of
  // One twig, and all four on it: blossom, leaf, maple and frost.
  'all-year-round-rod': {
    rim: 'G',
    track: 'K',
    rest: 'D',
    fill: 'l',
    grain: 't',
    weave: WEAVE.slant,
    mark: 'g',
    fish: FISH.plain,
    cap: art(
      '..pp../.pPPp./..pp../..cc../.lcc../lLcc../.lcl../..clL./..ccl./..cc../.occ../oOcc../.oco../..coO./..cc../.icci./iWccWi/.icci.',
    ),
    crest: [
      art(
        '...p.......i.../..pWp..l..iWi../...p..lLl..i.../.o.c...c...c..o/oOoccccccccccoO/.o...c...c....o',
      ),
      art(
        '...p.......i.../..pWp.....iWi../.o.p...l...i.../oOoc..lLl..c..o/.o.cccccccccooO/.....c...c....o',
      ),
    ],
  },
  // A red box, brown paper, and string.
  'left-with-a-neighbour-rod': {
    rim: 'b',
    track: 'C',
    rest: 'R',
    fill: 'h',
    grain: 'y',
    weave: WEAVE.cloth,
    mark: 'W',
    fish: FISH.round,
    cap: art(
      '.rrrr./rRRRRr/rkkkkr/rRRRRr/rRwwRr/rRRRRr/.rrrr./..cc../..cc../.BBBB./BbwbbB/BwwwwB/BbwbbB/.BBBB./..cc..',
    ),
    crest: [
      art(
        '...g......BBB../...ggg...BbwbB./rrrrrrrr.BwwwB./rRRRRRRrrBbwbB./rkkkkkRrr.BBB../rRRRRRRrr..c...',
      ),
      art(
        '........w.BBB../rrrrrrrrwBbwbB./rRRRRRRrrBwwwB./rkkkkkRrrBbwbB./rRRRRRRrr.BBB../ggg.g......c...',
      ),
    ],
  },
  // Three lamps, to be read from the left.
  'in-that-order-rod': {
    rim: 'A',
    track: 'x',
    rest: 'V',
    fill: 'y',
    grain: 'h',
    weave: WEAVE.rungs,
    mark: 'm',
    fish: FISH.long,
    cap: art(
      '..GG../.BBBB./.gWWg./.gggg./.BBBB./..GG../.BBBB./.kkkk./.kkkk./.BBBB./..GG../.BBBB./.kkkk./.kkkk./.BBBB./..GG..',
    ),
    crest: [
      art(
        '..B....B....B../.BBB..BBB..BBB./.pWp..kkk..kkk./.ppp..kkk..kkk./.BBB..BBB..BBB./GGGGGGGGGGGGGGG/..w..w.w..www..',
      ),
      art(
        '..B....B....B../.BBB..BBB..BBB./.pWp..gWg..kkk./.ppp..ggg..kkk./.BBB..BBB..BBB./GGGGGGGGGGGGGGG/..w..w.w..www..',
      ),
      art(
        '..B....B....B../.BBB..BBB..BBB./.pWp..gWg..iWi./.ppp..ggg..iii./.BBB..BBB..BBB./GGGGGGGGGGGGGGG/..w..w.w..www..',
      ),
    ],
  },
  // The sun with something before it.
  'dark-at-noon-rod': {
    rim: 'o',
    track: 'K',
    rest: 'q',
    fill: 'F',
    grain: 't',
    weave: WEAVE.plain,
    mark: 'g',
    fish: FISH.finned,
    cap: art(
      '..t.../.ototo/.oyyo./oyKKyo/oKKKKo/oyKKyo/.oyyo./.o.t.o/..qq../.qVVq./.qVVq./..qq../..GG../.GddG./.GddG./..GG..',
    ),
    crest: [
      art(
        '......o.t.o..../...t.oyyyyo.t../....oyKKKKyo.../..ooyKKKKKKyoo./....yKKKKKKy.../..t.oyKKKKyo.../.....oyyyyo.t../...o..t.o......',
      ),
      art(
        '....t..o..t..../.....oyyyyo.o../..o.oyKKKKyo.../....yKKKKKKyt../.ttoyKKKKKKyoo./....oyKKKKyo.../..o..oyyyyo..../....t..o..o....',
      ),
    ],
  },
};
