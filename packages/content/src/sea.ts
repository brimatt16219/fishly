import { DISTRICTS } from './districts.ts';
import fen from './maps/mistmereFen.json' with { type: 'json' };
import { BELLOWS_PLACE } from './places/bellows.ts';
import { SMALL_PLACES } from './places/index.ts';
import { LARGE_PLACES } from './places/large.ts';
import { LOW_HOLD_AT } from './places/lowHold.ts';
import type { Corner, SeaPlace, SeaRules } from './types.ts';

const FEN_AT = { x: -316, z: -236 } as const;
/** The middle of Emberjaw Caldera. */
export const EMBERJAW_AT = { x: 520, z: -470 } as const;
/** The way in through the mist round Mistmere Fen, in the sea. */
const FEN_LANE = (fen.lane as unknown as readonly Corner[]).map(
  ([x, z]): Corner => [x + FEN_AT.x, z + FEN_AT.z],
);

/**
 * The one sea every island stands in. Places are metres from the middle of
 * Lanternquay, in the same directions as on the island: its docks point to
 * +z, which is down on the sea chart.
 *
 * About 400 m lies between one big island and the next: a Rowboat takes a
 * minute and forty seconds, a Racing Cutter thirty-five. Small islets lie
 * between, each with one clear reason to stop.
 */
export const SEA: SeaRules = {
  reach: 1300,
  wanderers: ['dawdler', 'raftmarket', 'swallow', 'lantern-drift'],
  // Past the home island's water come the channels, and past those the deep.
  waters: { home: 115, deep: 380, clear: 45 },
  districts: DISTRICTS,
  // Nothing drifts in the mist round Mistmere Fen, or behind it.
  keptClear: [{ ...FEN_AT, radius: 122 }],
  mists: [
    {
      place: 'mistmere-fen',
      edge: 122,
      turns: 116,
      nearest: 95,
      narrows: 114,
      lane: FEN_LANE,
      quest: 'a-light-that-answers',
      // From the moment the lantern is lit: its last step ends inside the mist.
      from: 2,
      turned: [
        'The mist has turned you round. Ask Morwen Hale at the lighthouse about a light.',
        'The mist turns you round. It wants to see a light it knows.',
      ],
      guest: 'You came in as a guest. Morwen Hale can find you a light of your own.',
    },
  ],
  places: [
    {
      id: 'lanternquay',
      name: 'Lanternquay',
      note: 'The harbour town. Home.',
      x: 0,
      z: 0,
      radius: 62,
    },
    {
      id: 'pedlars-stack',
      name: "Pedlar's Stack",
      note: 'Tamsin Rook buys fish and sells bait here.',
      x: 96,
      z: 186,
      radius: 20,
    },
    {
      id: 'brokenback-reef',
      name: 'Brokenback Reef',
      note: 'A wreck to climb, and reef fish all round it.',
      x: -216,
      z: 142,
      radius: 22,
    },
    {
      id: 'tidelight-knoll',
      name: 'Tidelight Knoll',
      note: 'A shrine whose lamp never goes out.',
      x: 188,
      z: -166,
      radius: 22,
    },
    {
      id: 'gullwing-bar',
      name: 'Gullwing Bar',
      note: 'Bare sand. The last place to land before the deep.',
      x: -282,
      z: 398,
      radius: 34,
    },
    {
      id: 'coral-steps',
      name: 'Coral Steps',
      note: 'A giant stair with pools on every step, and a village in it.',
      x: 128,
      z: 380,
      radius: 60,
    },
    {
      id: 'mistmere-fen',
      name: 'Mistmere Fen',
      note: 'A drowned village behind a mist. Ring the bell. For levels 35 to 60.',
      ...FEN_AT,
      radius: 66,
    },
    {
      id: 'emberjaw-caldera',
      name: 'Emberjaw Caldera',
      note: 'A forge town in a sleeping giant. Its lava asks for a heat-proof rod.',
      ...EMBERJAW_AT,
      radius: 72,
    },
    ...SMALL_PLACES.map(({ sea }) => sea),
    ...LARGE_PLACES.map(({ sea }) => sea),
  ],
};

/**
 * The Room Below, which the long riddle ends in. It lies past the edge of the
 * sea, where nobody can sail and no chart shows it: the only way in is the
 * step down at the pond (`PASSAGES` in `quests.ts`).
 */
export const ROOM_BELOW: SeaPlace = {
  id: 'room-below',
  name: 'The Room Below',
  note: 'A round room of still water, a step down from the pond.',
  x: 320,
  z: 1700,
  radius: 60,
};

/** Every place that no chart shows and nobody can sail to. */
export const OFF_CHART: readonly SeaPlace[] = [ROOM_BELOW, LOW_HOLD_AT, BELLOWS_PLACE];
