import { SEA_MARKS_RULES } from '@fishly/content';
import { type Plenty, SEA_MARK_ODDS } from '@fishly/content/secret';

/** What a sea mark does to a line that comes down about it, where fish wait for so much of the usual time as it is. */
export function markWater(x: number, z: number, wait = 1): { plenty?: Plenty; wait?: number } {
  const { marks, reach } = SEA_MARKS_RULES;
  const mark = marks.find((one) => Math.hypot(one.x - x, one.z - z) <= reach);
  const fish = mark && SEA_MARK_ODDS.fish[mark.id];
  if (!fish) return {};
  const { times, lift } = SEA_MARK_ODDS;
  return { plenty: { fish, times, lift }, wait: Math.min(wait, SEA_MARK_ODDS.wait) };
}
