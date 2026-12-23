import { type Boat, TRAPS } from '@fishly/content';
import { type Pose, type TrapView, toBoat } from '@fishly/shared';

/** What the player last let down, so that the next is one press. */
export interface LastSet {
  kindId: string;
  baitId: string | null;
}

export interface TrapBookOptions {
  /** Milliseconds on this computer's clock. */
  now: () => number;
  kept: { read: () => string | null; write: (value: string) => void };
}

/**
 * A player's traps as the page knows them: what the room last said, how long until the
 * next fish, and which are near. It asks nothing and draws nothing, so it can be tested.
 */
export class TrapBook {
  private views: readonly TrapView[] = [];
  private heardAt = 0;
  private lastSet: LastSet | undefined;

  constructor(private readonly options: TrapBookOptions) {
    this.lastSet = readLast(options.kept.read());
  }

  hear(views: readonly TrapView[]): void {
    this.views = views;
    this.heardAt = this.options.now();
  }

  get all(): readonly TrapView[] {
    return this.views;
  }

  /** Fish waiting in all of them. */
  get waiting(): number {
    return this.views.reduce((sum, { fish }) => sum + fish, 0);
  }

  /** Whole minutes until a trap takes its next fish, at least one, or nothing for a full one. */
  minutesLeft({ nextIn }: TrapView): number | undefined {
    if (nextIn === null) return undefined;
    const left = nextIn - (this.options.now() - this.heardAt);
    return Math.max(1, Math.ceil(left / 60_000));
  }

  /** Those near enough to see to, by how far each is from the player. */
  inReach(away: (trap: TrapView) => number): TrapView[] {
    return this.views.filter((trap) => !trap.lost && away(trap) <= TRAPS.reach);
  }

  /** How many places this level opens, and the level the next one waits for. */
  places(level: number): { open: number; next?: number } {
    const open = TRAPS.places.filter((from) => level >= from).length;
    const next = TRAPS.places[open];
    return { open, ...(next !== undefined && { next }) };
  }

  hasFreePlace(level: number): boolean {
    return this.views.length < this.places(level).open;
  }

  get last(): LastSet | undefined {
    return this.lastSet;
  }

  remember(last: LastSet): void {
    this.lastSet = last;
    this.options.kept.write(JSON.stringify(last));
  }
}

/** How far a spot is from the side of a boat, in metres: 0 on its deck. The room measures the same. */
export function hullAway(boat: Boat, at: Pose, x: number, z: number): number {
  const spot = toBoat(at, x, z);
  return Math.hypot(
    Math.max(0, Math.abs(spot.x) - boat.beam / 2),
    Math.max(0, Math.abs(spot.z) - boat.length / 2),
  );
}

/** What this browser kept, or nothing if it is not that. */
function readLast(kept: string | null): LastSet | undefined {
  if (!kept) return undefined;
  try {
    const { kindId, baitId } = JSON.parse(kept) as Partial<LastSet>;
    if (typeof kindId !== 'string') return undefined;
    return { kindId, baitId: typeof baitId === 'string' ? baitId : null };
  } catch {
    return undefined;
  }
}
