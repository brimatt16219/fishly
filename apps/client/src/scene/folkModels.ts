import type { Townsperson } from '@fishly/content';

/**
 * Height of the neck above the feet, where the head hangs, as
 * tools/models/townsfolk.py builds them: the players' own proportions, and
 * the child's shorter body.
 */
const NECK = 1.26;
const NECKS: Readonly<Record<string, number>> = {
  pip: 0.84,
  fig: 0.84,
  wick: 0.84,
  tib: 0.84,
  midge: 0.84,
  emlyn: 1.36,
  posset: 1.16,
};

type Whose = Pick<Townsperson, 'id' | 'model' | 'neck'>;

/** The model somebody has. Their head is another, `-head`, which hangs at their neck. */
export const modelOfPerson = ({ id, model }: Whose): string => `townsfolk-${model ?? id}`;

export const neckOf = ({ id, model, neck }: Whose): number => neck ?? NECKS[model ?? id] ?? NECK;
