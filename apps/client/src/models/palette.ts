import colours from './palette.json';

/**
 * The scenery palette. Every model and every piece of ground is painted from
 * these colours and no others. The same file is read by the Blender scripts
 * in `tools/models`, so the two cannot drift apart.
 */
export type Paint = keyof typeof colours;

export const PALETTE = Object.fromEntries(
  Object.entries(colours).map(([name, hex]) => [name, Number.parseInt(hex.slice(1), 16)]),
) as Record<Paint, number>;
