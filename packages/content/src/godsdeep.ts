import type { DeepRules, Lip } from './godsdeepTypes.ts';
import { INSIDE_ROOMS, inRoom } from './insides/index.ts';
import { SOUNDINGS_AT } from './places/godsdeep/at.ts';
import { HOLE } from './places/godsdeep/index.ts';

/** The pool of a room on the sea's map. */
function poolOf(id: string, pool: string): Lip['outline'] {
  const place = INSIDE_ROOMS.find(({ room }) => room.id === id);
  const outline = place?.room.shape.pools?.[pool]?.outline;
  if (!place || !outline) throw new Error(`${id} has no ${pool}`);
  return outline.map(([x, z]) => [x + place.sea.x, z + place.sea.z] as const);
}

/**
 * The Godsdeep's own rules (task 5.27). There are five depths, with five sets of fish. From
 * an edge the line is let down past marks and stops where one lets go; each edge reaches a
 * few of them, and a mark is quickest from the ledge that lies beside it. Metres are for
 * the gauge alone.
 */
export const GODSDEEP: DeepRules = {
  area: 'godsdeep',
  place: 'godsdeep',
  line: {
    marks: [
      { habitat: 'first-rope', name: 'Day', metres: 40 },
      { habitat: 'last-daylight', name: 'Dusk', metres: 100 },
      { habitat: 'table-water', name: 'Table', metres: 300 },
      { habitat: 'the-ink', name: 'Ink', metres: 900 },
      { habitat: 'his-water', name: 'His', metres: 2_000 },
    ],
    lips: [
      {
        id: 'hole',
        outline: HOLE.map(([x, z]) => [x + SOUNDINGS_AT.x, z + SOUNDINGS_AT.z] as const),
        first: 0,
        last: 1,
      },
      { id: 'lip', outline: poolOf('deep-ledge', 'lip'), first: 1, last: 3 },
      { id: 'brink', outline: poolOf('deep-ink', 'brink'), first: 3, last: 4 },
    ],
    reach: 4,
    over: 1.8,
    runs: 1,
    slower: 0.12,
    longer: 0.04,
  },
  answer: {
    room: 'deep-ink',
    habitat: 'the-ink',
    spots: [
      [-21, -1],
      [-13, -4.6],
      [-4, -3],
      [-1, 4],
      [-9, 7.4],
      [-18, 6],
    ].map(([x = 0, z = 0]) => inRoom('deep-ink', x, z)),
    stays: 0.75,
    within: 3.6,
    wait: 0.7,
  },
};
