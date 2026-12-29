import type { BoatDock } from '../../types.ts';
import type { LargePlaceData } from '../types.ts';
import { HOLLOWKEEL_AT, JETTIES, offJetty } from './at.ts';
import { BAR } from './bar.ts';
import { DRIZZLE } from './drizzle.ts';
import { GRAVEYARD } from './graves.ts';
import { LIGHT } from './light.ts';
import { ROW } from './row.ts';
import { SANDS } from './sands.ts';
import { line, SHAPE } from './shape.ts';
import { SHIP } from './ship.ts';

/** A landing with a jetty of three pieces: a small boat along its side, a large one off its end. */
const landing = (name: string, jetty: (typeof JETTIES)[keyof typeof JETTIES]) =>
  ({
    ...offJetty(jetty, 0, -2.4),
    reach: 2.6,
    name,
    sells: false,
    ferry: true,
    moorings: [
      { ...offJetty(jetty, 4.5, 5.8), turn: jetty.turn, length: 6.3, beam: 2.4 },
      { ...offJetty(jetty, 0, 10.6), turn: jetty.turn - 90, length: 15, beam: 4.7 },
    ],
  }) satisfies Omit<BoatDock, 'area'>;

/**
 * Hollowkeel (task 5.133), the shipwreck coast and the first of the thirteen big islands:
 * Brokenback Reef, the Snuffed Light, Drizzle End and Gullwing Bar grown together round a
 * cove, with a galleon as large as a hill broken in two across the middle. Those four are
 * its districts (`../../districts.ts`). It is where the drowned of these waters have
 * unfinished business: Lashings has the pirates who lived.
 */
export const HOLLOWKEEL: LargePlaceData = {
  sea: {
    id: 'hollowkeel',
    name: 'Hollowkeel',
    note: 'A galleon broken in two, and a crew that has not noticed it drowned.',
    ...HOLLOWKEEL_AT,
    radius: 112,
  },
  area: 'near-isles',
  dock: {
    x: -39.4,
    z: 66,
    reach: 3,
    name: 'Flotsam Row',
    sells: false,
    ferry: true,
    moorings: [
      { x: -26.7, z: 70.5, turn: 90, length: 6.3, beam: 2.4 },
      { x: -22.2, z: 65, turn: 0, length: 15, beam: 4.7 },
    ],
  },
  // Each of the old places keeps its landing: it is most of a minute from one end to the other.
  more: [
    landing('Gullwing Bar', JETTIES.bar),
    landing('Drizzle End', JETTIES.drizzle),
    landing('The Snuffed Light', JETTIES.light),
  ],
  wakes: [
    [-45, 63],
    [-46, 68],
  ],
  roads: Object.values(SHAPE.ways).map(line),
  parts: [ROW, SHIP, BAR, DRIZZLE, SANDS, GRAVEYARD, LIGHT],
};
