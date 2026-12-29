import type { ModelEntry } from '../models/ModelLibrary';
import { isGrowth } from '../models/Thicket';
import { colour, roofColour } from './colours';
import roofs from './roofs.json' with { type: 'json' };

/**
 * What a map shows of the models that stand on an island, told by their names and by how large
 * they are, so that a new island needs no map of its own: houses by their roofs, trees as crowns,
 * large rocks and the like, and paving. All else is too small to matter, and is left out.
 */
export interface OnMap {
  kind: 'box' | 'round' | 'path';
  colour: number;
  rim: number;
  /** The box it fits in from above, before it is turned: lowest x and z, highest x and z, in metres. */
  box: readonly [number, number, number, number];
}

/** What nobody has a map of: ways in, which are to be found by looking. */
const WAYS_IN = /door|gap\b|hole|hatch|stairhead|hidden/;
const PLANTS =
  /^(tree|birch|palm|orchard-trunk)|(tree|pine|palm|birch|cherry|maple|bamboo|willow|cycad|hedge|thicket|thorn)\b/;
const HOUSES =
  /house|hut\b|shop|hall\b|shed\b|cottage|shack|harbour|kiosk|tent\b|cabin|booth|stall|kiln|home\b|pub\b|office|lodge|loft|tower|belfry|shrine|roof|forge/;
const PAVING = /^flagstone|duckboard|paving|-path\b|guild-square/;
/** Halves of a ship as large as a hill: a landmark, however much ground it covers. Its rigging would hide it. */
const HULLS = /-(stern|bow)$/;
const RIGGING = /-(foremast|mizzen)$/;
const ROUND_ROCKS = /^(boulder|rock)$|sea-stack/;

/** From how high a thing counts, in metres. A bush is no tree, and a bench no house. */
const TALL = 1.9;
/** The ground a thing must cover that is neither house nor tree, in square metres, and the most of anything. */
const LEAST = 5;
const MOST = 160;
/** What covers more than that and is on the map all the same, since everybody finds their way by it. */
const LANDMARKS = /^gable-tall-story$/;
/** The rim of a pool, whose water the ground has already, and what hangs over a way. */
const OPEN = /^gable-(cistern|line|bridge)$/;
/** The widest a crown is drawn, from its middle, in metres: larger ones hide the paths under them. */
const CROWN = 2.6;
/** Paving is drawn so much larger on each side, in metres, so that single stones make a path. */
const JOINS = 0.45;

const ROOFS: Readonly<Record<string, string>> = roofs;
const INK_EDGE = 1;

/** What a map shows of one version of a model, or nothing. */
export function onMapOf(
  { name, group }: Pick<ModelEntry, 'name' | 'group'>,
  { min, max }: { min: readonly number[]; max: readonly number[] },
): OnMap | undefined {
  const [lowX = 0, lowY = 0, lowZ = 0] = min;
  const [highX = 0, highY = 0, highZ = 0] = max;
  const [tall, wide, long] = [highY - lowY, highX - lowX, highZ - lowZ];
  if (PAVING.test(name)) {
    const box = [lowX - JOINS, lowZ - JOINS, highX + JOINS, highZ + JOINS] as const;
    return { kind: 'path', colour: colour('path'), rim: colour('path'), box };
  }
  const covers = wide * long;
  if (
    tall < TALL ||
    (covers > MOST && !HULLS.test(name) && !LANDMARKS.test(name)) ||
    OPEN.test(name) ||
    WAYS_IN.test(name) ||
    RIGGING.test(name)
  )
    return undefined;
  if (PLANTS.test(name) || isGrowth(name)) {
    const crown = Math.min(CROWN, (wide + long) / 4);
    const box = [-crown, -crown, crown, crown] as const;
    return { kind: 'round', colour: colour('crown'), rim: colour('crownEdge'), box };
  }
  const box = [lowX, lowZ, highX, highZ] as const;
  if (ROUND_ROCKS.test(name))
    return { kind: 'round', colour: colour('boulder'), rim: INK_EDGE, box };
  if (HULLS.test(name) && covers > MOST) {
    return { kind: 'box', colour: colour('wood'), rim: INK_EDGE, box };
  }
  const isHouse = group === 'buildings' || HOUSES.test(name);
  if (!isHouse && covers < LEAST) return undefined;
  const hex = ROOFS[name];
  return { kind: 'box', colour: hex ? roofColour(hex) : colour('boulder'), rim: INK_EDGE, box };
}
