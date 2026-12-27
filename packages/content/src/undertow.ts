import { inRoom } from './insides/index.ts';
import { PLUG_CHAIN, PLUG_DRAIN } from './insides/plugholeInsides.ts';
import { REHEARSAL_PIPES } from './insides/rehearsalInside.ts';
import { FLEET_LINES, FLEET_POOLS, FLEET_SHIPS } from './insides/uprightFleet.ts';
import type { Corner } from './types.ts';
import type { UndertowRules } from './undertowTypes.ts';

const bowl = (x: number, z: number) => inRoom('plughole-bowl', x, z);
const fleet = (x: number, z: number) => inRoom('upright-fleet', x, z);

/** The Plughole, the Rehearsal and the Upright Fleet, as `undertowTypes.ts` explains them. */
export const UNDERTOW: UndertowRules = {
  area: 'undertow',
  plug: {
    place: 'plughole',
    bowl: 'plughole-bowl',
    bed: 'plughole-bed',
    falls: ['falls-top', 'falls-middle', 'falls-low'],
    bedWater: 'plug-bed',
    links: 6,
    lasts: 240,
    warns: 25,
    wait: { falls: 0.85, bed: 0.6 },
    chain: { ...bowl(PLUG_CHAIN.x, PLUG_CHAIN.z), reach: 2 },
    lifts: [bowl(12, 4), bowl(10, 5.6), bowl(13.6, 5.6), bowl(12, 1.6)],
    drain: { ...inRoom('plughole-bed', PLUG_DRAIN.x, PLUG_DRAIN.z), reach: 2.2 },
    drops: fleet(-20, 3),
    words: {
      link: 'A link of the chain comes up over the edge. Clank.',
      ready: 'That is the last link. There is a ring on it, and it wants pulling.',
      out: 'The plug is out! The water has gone from the last stair. It will be back.',
      warns: 'Something down there has begun to gurgle. The water is coming back.',
      back: 'The plug has found its hole again, and the water has set you down on the landing.',
      short: 'It hangs down too far to pull. Each fish out of the wall brings up a link.',
      suit: 'A long way down, and no air in it. It would take a suit from the drowned city.',
      through: 'Round, and round, and out. So this is where the ships went.',
    },
  },
  tune: {
    room: 'choir-rehearsal',
    water: 'rehearsal',
    pipes: REHEARSAL_PIPES.map(({ note, x, z }) => ({
      note,
      habitat: `rehearsal-${note}`,
      ...inRoom('choir-rehearsal', x, z),
      reach: 1.6,
    })),
    chord: 'rehearsal-chord',
    more: 3,
    lasts: 200,
    forgets: 45,
    wait: 0.75,
    words: {
      asks: 'The pool plays four notes, and stops. It is waiting for you to play them back.',
      wrong: 'Not quite. It plays them again, rather slowly.',
      low: 'The low voice has it. Whatever lives under it comes up.',
      middle: 'The middle voice has it, and for once everybody can hear it.',
      high: 'The high voice has it. Something small and proud comes up.',
      chord: 'All three at once. The whole room rings, and something very large has heard it.',
      over: 'The voice stops for breath. The pool goes back to humming.',
    },
  },
  fleet: {
    room: 'upright-fleet',
    water: 'fleet-dark',
    decks: [
      { habitat: 'galley-window', name: 'the galley' },
      { habitat: 'cabin-window', name: 'the cabin' },
      { habitat: 'hold-window', name: 'the hold' },
    ],
    ships: FLEET_SHIPS.map(({ id, name, x, deck }) => ({
      id,
      name,
      ...fleet(x, FLEET_LINES.hulls),
      capstan: { ...fleet(x, FLEET_LINES.capstans), reach: 1.8 },
      outline: FLEET_POOLS[id].map(([px, pz]): Corner => {
        const at = fleet(px, pz);
        return [at.x, at.z];
      }),
      deck,
    })),
    dressed: 'dressed-fleet',
    lasts: 180,
    rests: 20,
    wait: 0.75,
    words: {
      dressed: 'One line of windows, from ship to ship. All of their flags go up by themselves.',
      over: 'The ships swing on their anchors, and their windows are every which way again.',
      others: 'Somebody is fishing at that ship. Give them a moment.',
      hauled: 'The ship slides past you, and stops at {deck}.',
    },
  },
};
