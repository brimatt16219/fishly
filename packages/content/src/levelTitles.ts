import type { Title } from './types.ts';

/** A title every few levels at first, and later every ten, up to the last level there is. */
const BY_LEVEL: readonly (readonly [level: number, name: string])[] = [
  [3, 'Slightly Damp'],
  [6, 'Bait on Both Hands'],
  [10, 'Knows a Knot'],
  [14, 'Has a Good Bucket'],
  [18, 'Salt in the Boots'],
  [22, 'Up Early, for Once'],
  [26, 'Says Ahoy Sparingly'],
  [30, 'On Terms with Weather'],
  [35, 'Trusted by Gulls'],
  [40, 'Never Says How Big'],
  [45, 'Keeps a Spare Hook'],
  [50, 'Halfway to Somewhere'],
  [60, 'Nods to the Sea'],
  [70, 'Reads the Ripples'],
  [80, 'Has the Kettle On'],
  [90, 'Asked by Others'],
  [100, 'A Hundred Tides In'],
  [110, 'Rows Without Looking'],
  [120, 'Known on Every Quay'],
  [130, 'Remembers the Bait'],
  [140, 'Older Than the Rumour'],
  [150, 'Old Friend of Fog'],
  [160, 'Let It Go, Once'],
  [170, 'Patient, Mostly'],
  [180, 'In No Hurry at All'],
  [190, 'Knows the Long Way'],
  [200, 'Two Hundred Suppers'],
  [210, 'Lent the Sea a Hat'],
  [220, 'The Boat Knows the Way'],
  [230, 'Sleeps Best Afloat'],
  [240, 'Has Met the Deep'],
  [250, 'Greeted by the Tide'],
  [260, 'Would Do It Again'],
  [270, 'Seldom Dry'],
  [280, 'Nearly Out of Stories'],
  [290, 'Just One More Cast'],
  [300, 'And Then Home for Tea'],
];

/** Kept with the player by its level, so a name may be bettered and a level never moved. */
export const LEVEL_TITLES: readonly Title[] = BY_LEVEL.map(([level, name]) => ({
  id: `level-${level}`,
  name,
  earn: { by: 'level', level },
}));
