import type { GearGives } from '@fishly/content';
import type { Content } from '@fishly/content/secret';
import {
  burialAt,
  countFind,
  type Find,
  type FindCount,
  type Findings,
  type FindKind,
  type FindsMessage,
  type Pose,
  rollBurial,
  rollFindings,
  rollFindKind,
  rollFindSpot,
  rollFindWait,
  rollHaul,
  rollPrize,
  type WalkMap,
} from '@fishly/shared';
import type { SavedFinds } from '../db/PlayerStore.ts';

/** How much farther than the page the room lets a player dig from, in metres. */
const DIG_SLACK = 0.5;
/** A find goes down only where there is open sea: tried in this many spots before waiting a while. */
const TRIES = 6;

/** The hour now, counted from 1970: what finds are limited by. */
export const hourNow = (): number => Math.floor(Date.now() / 3_600_000);

/** A parcel is a crate with the rod's own coins in it, and never a map or a chest: one that nobody fetches goes back. */
export const inParcel = ({
  coins,
}: NonNullable<GearGives['parcels']>): Omit<NonNullable<GearGives['finds']>, 'every'> => ({
  bottle: 0,
  chest: 0,
  coins: { crate: coins, chest: coins },
});

/** Something taken: what it was, where, and what was in it. */
export interface Taken {
  from: FindKind | 'chest';
  x: number;
  z: number;
  held?: Findings;
  /** A chest held the prize bobber. */
  prize?: boolean;
  /** It came by post, onto the shore. */
  post?: true;
}

/**
 * What one player finds at sea: the crates and bottles afloat near their
 * boat, their map, and the chests they have dug up. Nobody else sees any of
 * it. This decides; the room says where the player is, and saves.
 */
export class Finds {
  private readonly content: Content;
  private readonly walk: WalkMap;
  private readonly seed: () => number;
  private count: FindCount;
  private burial: string | null;
  private dug: number;
  private afloat: (Find & { left: number })[] = [];
  /** Seconds of sailing until the next. */
  private wait: number;
  private made = 0;

  constructor(content: Content, walk: WalkMap, seed: () => number, saved?: SavedFinds) {
    this.content = content;
    this.walk = walk;
    this.seed = seed;
    this.count = saved?.count ?? { hour: 0, finds: 0 };
    // A map to somewhere no longer in the game leaves the player free to find another.
    this.burial = saved?.burial && burialAt(content, saved.burial) ? saved.burial : null;
    this.dug = saved?.chests ?? 0;
    this.wait = rollFindWait(content, seed());
  }

  /** For the development tools: so many were dug up before. */
  putChests(count: number): void {
    this.dug = count;
  }

  get chests(): number {
    return this.dug;
  }

  /** For the database. */
  get saved(): SavedFinds {
    return { count: this.count, burial: this.burial, chests: this.dug };
  }

  /** For the player's page. */
  view(): FindsMessage {
    return {
      type: 'finds',
      afloat: this.afloat.map(({ id, kind, x, z }) => ({ id, kind, x, z })),
      map: (this.burial !== null && burialAt(this.content, this.burial)) || null,
      chests: this.dug,
    };
  }

  /**
   * Some seconds pass. `boat` is where the player's boat is while it is under
   * way: only then does the next find come nearer. Says whether anything
   * afloat came or sank. `dropped`: where an airship lets a crate down for them, if one is near:
   * it is one of the same finds, and counts among those of the hour (`Harbour.ts`).
   */
  pass(
    seconds: number,
    boat: Pose | undefined,
    hour: number,
    dropped?: () => { x: number; z: number } | undefined,
  ): boolean {
    const before = this.afloat.length;
    this.afloat = this.afloat.filter((find) => {
      find.left -= seconds;
      return find.left > 0;
    });
    const sank = this.afloat.length < before;
    if (!boat) return sank;
    this.wait -= seconds;
    if (this.wait > 0) return sank;
    this.wait = rollFindWait(this.content, this.seed());
    // Those already afloat count, so that nobody is shown more than they may take.
    const taken = this.count.hour === hour ? this.count.finds : 0;
    if (taken + this.afloat.length >= this.content.flotsam.hourly) return sank;
    const bottled = this.burial !== null || this.afloat.some(({ kind }) => kind === 'bottle');
    const spot = dropped?.();
    if (spot && this.walk.waterAt(spot.x, spot.z)) {
      this.put('crate', spot);
      return true;
    }
    return this.float(boat, rollFindKind(this.content, bottled, this.seed())) || sank;
  }

  private put(kind: FindKind, { x, z }: { x: number; z: number }): void {
    this.made++;
    this.afloat.push({ id: this.made, kind, x, z, left: this.content.flotsamOdds.lasts });
  }

  /** Puts a find ahead of a boat, if there is open sea there. */
  float(boat: Pose, kind: FindKind): boolean {
    for (let i = 0; i < TRIES; i++) {
      const spot = rollFindSpot(this.content, boat, this.seed());
      const out = Math.hypot(spot.x, spot.z) > this.content.sea.reach - 10;
      if (out || this.walk.waterAt(spot.x, spot.z)?.area !== 'open-sea') continue;
      this.put(kind, spot);
      return true;
    }
    return false;
  }

  /** Takes whatever is near enough, by how far each is from the boat's side. */
  take(away: (x: number, z: number) => number, level: number, hour: number): Taken[] {
    const { flotsam } = this.content;
    const near = this.afloat.filter(({ x, z }) => away(x, z) <= flotsam.reach);
    const taken: Taken[] = [];
    for (const find of near) {
      this.afloat.splice(this.afloat.indexOf(find), 1);
      const count = countFind(this.count, hour, flotsam);
      if (!count) continue;
      this.count = count;
      const { kind: from, x, z } = find;
      if (from === 'bottle') this.burial = rollBurial(this.content, this.seed());
      taken.push({
        from,
        x,
        z,
        ...(from === 'crate' && { held: rollFindings(this.content, from, level, this.seed()) }),
      });
    }
    return taken;
  }

  /**
   * Something came up on a rod that finds things. It counts towards the most of an hour like
   * whatever floats by, so nothing comes once that is full. The coins in it are the rod's.
   */
  haul(
    finds: Omit<NonNullable<GearGives['finds']>, 'every'>,
    { x, z }: { x: number; z: number },
    level: number,
    hour: number,
  ): Taken | undefined {
    const { flotsam } = this.content;
    const count = countFind(this.count, hour, flotsam);
    if (!count) return undefined;
    this.count = count;
    const seed = this.seed();
    const from = rollHaul(finds, this.burial !== null, seed);
    if (from === 'bottle') {
      this.burial = rollBurial(this.content, seed);
      return { from, x, z };
    }
    const { least, most } = finds.coins[from];
    const { bait } = rollFindings(this.content, from, level, seed);
    const held = {
      coins: least + Math.floor((this.seed() % 1000) * ((most - least + 1) / 1000)),
      bait,
    };
    if (from === 'crate') return { from, x, z, held };
    const prize = rollPrize(flotsam, this.dug, seed);
    this.dug++;
    return { from, x, z, held, prize };
  }

  /** Digs where the player stands, if that is where their map says. */
  dig(x: number, z: number, level: number): Taken | undefined {
    const spot = this.burial === null ? undefined : burialAt(this.content, this.burial);
    const { flotsam } = this.content;
    if (!spot || Math.hypot(spot.x - x, spot.z - z) > flotsam.digReach + DIG_SLACK) {
      return undefined;
    }
    const seed = this.seed();
    const prize = rollPrize(flotsam, this.dug, seed);
    this.burial = null;
    this.dug++;
    const held = rollFindings(this.content, 'chest', level, seed);
    return { from: 'chest', x: spot.x, z: spot.z, held, prize };
  }
}
