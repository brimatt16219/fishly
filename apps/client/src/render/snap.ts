/**
 * Snapping a position to a grid, keeping what was rounded away.
 *
 * The camera sits on a grid of game pixels so the picture never creeps.
 * The remainder is used to slide the scaled-up picture, which keeps motion smooth.
 */
export interface Snapped {
  /** The position moved onto the nearest grid line. */
  snapped: number;
  /** How far the true position is from the grid line, in cells, from -0.5 to 0.5. */
  remainder: number;
}

export function snapToGrid(value: number, cellsPerUnit: number): Snapped {
  const cells = value * cellsPerUnit;
  const rounded = Math.round(cells);
  return { snapped: rounded / cellsPerUnit, remainder: cells - rounded };
}
