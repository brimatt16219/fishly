/*
 * The shapes a spark can take, drawn here pixel by pixel: one frame each, all
 * the same size, in one strip. A spark steps through frames as it ages, like
 * a sprite sheet. They are masks only: the colour comes from the spark's
 * palette ramp, so one shape serves every effect.
 */

/** Each frame is this many game pixels across and down. Odd, so a shape has a middle pixel. */
export const SHAPE_SIZE = 5;

/** `#` is drawn, `.` is not. Top row first. */
const DRAWN: Record<string, readonly string[]> = {
  dot: ['.....', '.....', '..#..', '.....', '.....'],
  pair: ['.....', '.....', '..##.', '..##.', '.....'],
  plus: ['.....', '..#..', '.###.', '..#..', '.....'],
  star: ['..#..', '..#..', '#####', '..#..', '..#..'],
  burst: ['#.#.#', '.###.', '#####', '.###.', '#.#.#'],
  ring: ['.###.', '#...#', '#...#', '#...#', '.###.'],
  // What boats throw up (`boats/acts.ts`).
  flake: ['..#..', '#.#.#', '.###.', '#.#.#', '..#..'],
  bubble: ['.##..', '#..#.', '#..#.', '.##..', '.....'],
  drip: ['.....', '..#..', '..#..', '.###.', '..#..'],
  feather: ['...#.', '..##.', '.##..', '.#...', '#....'],
  note: ['..##.', '..#.#', '..#..', '.##..', '.##..'],
  notes: ['.####', '.#..#', '.#..#', '##.##', '##.##'],
};

export type ShapeName = keyof typeof DRAWN;

/** The order of frames in the strip. */
export const SHAPES = Object.keys(DRAWN) as ShapeName[];

/** Where a shape sits in the strip. */
export function shapeIndex(name: ShapeName): number {
  return SHAPES.indexOf(name);
}

/**
 * The strip as an image the graphics card can read: white where a shape is
 * drawn, clear elsewhere. Rows are stored bottom first, as textures are.
 */
export function shapeStrip(): { data: Uint8Array; width: number; height: number } {
  const width = SHAPE_SIZE * SHAPES.length;
  const height = SHAPE_SIZE;
  const data = new Uint8Array(width * height * 4);
  SHAPES.forEach((name, frame) => {
    const rows = DRAWN[name] ?? [];
    rows.forEach((row, fromTop) => {
      if (row.length !== SHAPE_SIZE || rows.length !== SHAPE_SIZE) {
        throw new Error(`Spark shape "${name}" must be ${SHAPE_SIZE} by ${SHAPE_SIZE}`);
      }
      const y = height - 1 - fromTop;
      for (let x = 0; x < SHAPE_SIZE; x++) {
        if (row[x] !== '#') continue;
        const at = (y * width + frame * SHAPE_SIZE + x) * 4;
        data.set([255, 255, 255, 255], at);
      }
    });
  });
  return { data, width, height };
}
