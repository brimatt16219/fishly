/**
 * What the page says while the game loads: true things about it, and small ones that need
 * not be true of anything. A line that states a rule changes when the rule does.
 */
export const LOADING_LINES: readonly string[] = [
  "A full second's hold throws the line furthest.",
  'Some fish bite only at dawn or dusk. So do some people.',
  'A fish that leaps loses you nothing while it is in the air.',
  'The bell at any landing brings you home for nothing.',
  'Mark a fish as a favourite, and it is never sold by mistake.',
  'Gulls that go round and round have found something.',
  'A trap keeps its fish for as long as you like.',
  'Hop aboard with anybody who has a boat. They will not mind. Mostly.',
  'If you are caught somewhere, Settings has a button for it.',
  'Nothing is lost by a week that you miss.',
  'Drying the nets.',
  'Counting the gulls. One moment. They moved.',
  'Asking the tide whether it is ready.',
  'Untangling somebody from a deck chair.',
  'Waking Old Bascombe. Gently.',
  'Putting the sea back where it was yesterday.',
  'The kettle is on.',
  'Teaching the crabs to walk forwards. It is not going well.',
  'Sweeping the sand off the beach. There is more under it.',
  'Lighting the lamps, all but one.',
];

/** Another than the one before it, out of a number from 0 up to 1. */
export function lineAfter(before: number | undefined, chance: number): number {
  const many = LOADING_LINES.length;
  if (before === undefined) return Math.floor(chance * many);
  return (before + 1 + Math.floor(chance * (many - 1))) % many;
}
