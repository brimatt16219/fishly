import type { Corner } from '../types.ts';

/**
 * Turns the outline of raised ground into walls with openings, so the same
 * outline that Blender builds from also stops players at its edge, except
 * where there are stairs or a bridge.
 */

/** A box, square to the map, where a wall is left out: its middle and its whole width and depth. */
export interface Opening {
  x: number;
  z: number;
  width: number;
  depth: number;
}

/** How finely an edge is tried for openings, in metres. */
const PIECE = 0.05;

const opens = (gaps: readonly Opening[], x: number, z: number): boolean =>
  gaps.some((gap) => Math.abs(x - gap.x) < gap.width / 2 && Math.abs(z - gap.z) < gap.depth / 2);

/** The edge all round an outline, as lines, with nothing where it passes through an opening. */
export function edgeWalls(outline: readonly Corner[], gaps: readonly Opening[]): Corner[][] {
  const walls: Corner[][] = [];
  let line: Corner[] = [];
  const end = () => {
    if (line.length > 1) walls.push(line);
    line = [];
  };
  outline.forEach((from, index) => {
    const to = outline[(index + 1) % outline.length] ?? from;
    const count = Math.max(1, Math.ceil(Math.hypot(to[0] - from[0], to[1] - from[1]) / PIECE));
    const at = (k: number): Corner => [
      from[0] + ((to[0] - from[0]) * k) / count,
      from[1] + ((to[1] - from[1]) * k) / count,
    ];
    let open = true;
    for (let k = 0; k < count; k++) {
      const [x, z] = at(k + 0.5);
      if (opens(gaps, x, z)) {
        if (!open) line.push(at(k));
        open = true;
        end();
        continue;
      }
      if (open && line.length === 0) line.push(at(k));
      open = false;
    }
    if (!open) line.push(to);
  });
  end();
  return walls;
}

/** Walls that stand already, with openings broken through them where a way was laid later. */
export const broken = (walls: readonly Corner[][], gaps: readonly Opening[]): Corner[][] =>
  walls.flatMap((wall) => {
    const pieces: Corner[][] = [];
    let line: Corner[] = [];
    const end = () => {
      if (line.length > 1) pieces.push(line);
      line = [];
    };
    wall.slice(1).forEach((to, index) => {
      const from = wall[index] ?? to;
      const count = Math.max(1, Math.ceil(Math.hypot(to[0] - from[0], to[1] - from[1]) / PIECE));
      const at = (k: number): Corner => [
        from[0] + ((to[0] - from[0]) * k) / count,
        from[1] + ((to[1] - from[1]) * k) / count,
      ];
      let isOpen = false;
      for (let k = 0; k < count; k++) {
        const [x, z] = at(k + 0.5);
        const opensHere = opens(gaps, x, z);
        if (opensHere && line.length > 0) {
          if (k > 0) line.push(at(k));
          end();
        } else if (!opensHere && line.length === 0) line.push(at(k));
        isOpen = opensHere;
      }
      if (!isOpen) line.push(to);
    });
    end();
    return pieces;
  });

/** The two sides of a flight of stairs or a bridge, which nobody steps off or onto. */
export function sideWalls(way: Opening, along: 'x' | 'z'): Corner[][] {
  const { x, z, width, depth } = way;
  return [-1, 1].map((side) =>
    along === 'z'
      ? [
          [x + (side * width) / 2, z - depth / 2],
          [x + (side * width) / 2, z + depth / 2],
        ]
      : [
          [x - width / 2, z + (side * depth) / 2],
          [x + width / 2, z + (side * depth) / 2],
        ],
  );
}

/** A square post nobody walks through, for the legs of something people walk under. */
export function postWall(x: number, z: number, half: number): Corner[] {
  return [
    [x - half, z - half],
    [x + half, z - half],
    [x + half, z + half],
    [x - half, z + half],
    [x - half, z - half],
  ];
}
