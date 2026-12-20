/**
 * The development stand-in for signing in, until task 1.8: a random key kept
 * in this browser, which the game server saves the player's progress under.
 * It says nothing about the person. `?player=` picks another saved player, so
 * two tabs of one browser can be two players.
 */
export function devKey(slot: string | null, storage: Storage, makeKey: () => string): string {
  const name = slot && /^[a-z0-9]{1,16}$/i.test(slot) ? `fishly.devKey.${slot}` : 'fishly.devKey';
  const kept = storage.getItem(name);
  if (kept) return kept;
  const made = makeKey();
  storage.setItem(name, made);
  return made;
}
