import type { RootWindowRules } from './askTypes.ts';
import { inRoom } from './insides/index.ts';

/** Where the window stands on the gallery of the lighthouse, round the middle of the room. */
export const WINDOW_AT = { x: -2.9, z: 2.9, turn: 135 } as const;

/**
 * What One Root gives (task 5.51): a drop of glass for each cave in which the root was followed,
 * and for all six a round window on top of the lighthouse. Its panes want them in an order that
 * the room draws for each player. Once it is right, one player a night picks the sky for a whole
 * sea there, for nothing. Only the ordinary skies: a rare one stays a surprise. All Proposed.
 */
export const ROOT_WINDOW: RootWindowRules = {
  ...inRoom('lamp-room', WINDOW_AT.x, WINDOW_AT.z),
  reach: 1.8,
  drops: [
    {
      id: 'candle',
      name: 'Candle drop',
      color: 0xffb63c,
      place: 'root-first-rods',
      missing: 'Yellow, like a candle: under Lanternquay.',
      sky: 'clear',
      skyName: 'A clear sky',
    },
    {
      id: 'coral',
      name: 'Coral drop',
      color: 0xff6c94,
      place: 'root-borrowed-light',
      missing: 'Pink, like coral: under Coral Steps.',
      sky: 'wind',
      skyName: 'Wind',
    },
    {
      id: 'foxfire',
      name: 'Foxfire drop',
      color: 0x38ccb4,
      place: 'root-cuttings',
      missing: 'Green, like foxfire: under Mistmere Fen.',
      sky: 'fog',
      skyName: 'Fog',
    },
    {
      id: 'rust',
      name: 'Rust drop',
      color: 0xc24a3e,
      place: 'root-springs',
      missing: 'Red, like rust: under Emberjaw Caldera.',
      sky: 'storm',
      skyName: 'A storm',
    },
    {
      id: 'ice',
      name: 'Ice drop',
      color: 0x4c78f0,
      place: 'root-ice-larder',
      missing: 'Blue, like old ice: under Frostspire Reach.',
      sky: 'rain',
      skyName: 'Rain',
    },
    {
      id: 'dusk',
      name: 'Dusk drop',
      color: 0x9c6ce4,
      place: 'root-turnturtle',
      missing: 'Violet, like no cave at all: where the root ends.',
      skyName: 'Let it choose',
    },
  ],
  helps: 4,
  pay: { coins: 3_000, xp: 3_400 },
  words: {
    bare: 'A round window without glass. The leads are a root, and it has six places to hold something.',
    asks: 'Six drops, six panes. The root wants each in one place, and for you it is another than for others.',
    solved:
      'The root closes round all six. For a moment every lamp on the island is another colour.',
    done: 'All six sit where they belong. Once a night one of those who own it may pick the sky.',
    day: 'The window only listens to the night. Come up between dusk and dawn.',
    taken: '{who} has picked the sky for tonight.',
    yours: 'You picked the last one. Tonight it is for somebody else, or for nobody.',
    held: 'Something else holds the sky just now. The window will not argue with it.',
    same: 'That is the sky there is.',
    picked: '{who} turned the window on the lighthouse: {sky} until dawn.',
    drop: 'The root has let go of a drop of glass. {n} of 6. There is a window for them on top of the lighthouse.',
  },
};
