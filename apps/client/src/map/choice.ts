import type { ServiceSign } from './signs';

/**
 * Which kinds of marks the player wants on the map, large and small. It is kept in this browser.
 * The player, their boat and what they follow are always shown.
 */
export const MARK_KINDS = [
  { id: 'services', name: 'Shops and services', picture: 'fish' },
  { id: 'quests', name: 'Quests', picture: 'offer' },
  { id: 'friends', name: 'Friends and crew', picture: 'friend' },
  { id: 'shoals', name: 'Shoals and hunts', picture: 'shoal' },
  { id: 'traps', name: 'My traps', picture: 'trap' },
  { id: 'own', name: 'My marks', picture: 'heart' },
  { id: 'places', name: 'Places', picture: 'home' },
] as const satisfies readonly { id: string; name: string; picture: ServiceSign }[];

export type MarkKind = (typeof MARK_KINDS)[number]['id'];

export const CHOICE_STORE = 'fishly.map';

/** The kinds switched off, from what was stored. What is unknown or damaged switches nothing off. */
export function readOff(stored: string | null): MarkKind[] {
  try {
    const found: unknown = JSON.parse(stored ?? '[]');
    if (!Array.isArray(found)) return [];
    return MARK_KINDS.map(({ id }) => id).filter((id) => found.includes(id));
  } catch {
    return [];
  }
}

export class MarkChoice {
  private off: ReadonlySet<MarkKind>;

  constructor(
    stored: string | null,
    private readonly keep: (words: string) => void,
  ) {
    this.off = new Set(readOff(stored));
  }

  shows(kind: MarkKind): boolean {
    return !this.off.has(kind);
  }

  turn(kind: MarkKind): void {
    const off = new Set(this.off);
    if (!off.delete(kind)) off.add(kind);
    this.off = off;
    this.keep(JSON.stringify([...off]));
  }
}
