/**
 * Made-up names for players until they have accounts (task 1.8). Two of
 * Fishly's own words, such as "Quiet Heron". Nothing a player types, so
 * there is nothing to filter yet.
 */
export const NAME_FIRST = [
  'Quiet',
  'Amber',
  'Misty',
  'Salty',
  'Brisk',
  'Drowsy',
  'Lucky',
  'Patient',
  'Gentle',
  'Wandering',
  'Copper',
  'Lantern',
  'Tidal',
  'Dawn',
  'Mossy',
  'Sunny',
  'Hushed',
  'Bright',
  'Rainy',
  'Steady',
] as const;

export const NAME_SECOND = [
  'Heron',
  'Gull',
  'Otter',
  'Crab',
  'Tern',
  'Puffin',
  'Seal',
  'Pebble',
  'Skiff',
  'Oar',
  'Reed',
  'Kelp',
  'Net',
  'Shell',
  'Buoy',
  'Anchor',
  'Plover',
  'Wader',
  'Limpet',
  'Mooring',
] as const;

/**
 * A name no one in the room has. `random` gives whole numbers below its
 * argument. With 400 pairs and at most 20 players a free one is always found.
 */
export function pickName(random: (below: number) => number, taken: ReadonlySet<string>): string {
  const pairs = NAME_FIRST.length * NAME_SECOND.length;
  const start = random(pairs);
  for (let i = 0; i < pairs; i++) {
    const pair = (start + i) % pairs;
    const name = `${NAME_FIRST[pair % NAME_FIRST.length]} ${NAME_SECOND[Math.floor(pair / NAME_FIRST.length)]}`;
    if (!taken.has(name)) return name;
  }
  throw new Error('Every name is taken');
}
