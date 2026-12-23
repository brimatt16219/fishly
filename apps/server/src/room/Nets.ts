import type { AreaId, NetKind, Season, TimeOfDay, Weather } from '@fishly/content';
import type { Content } from '@fishly/content/secret';
import { type HauledFish, type NetProblem, netFish } from '@fishly/shared';

/** The water a net is towed through, as it was when it went down. */
export interface TowedWater {
  area: AreaId;
  habitat: string;
  time: TimeOfDay;
  weather: Weather;
  season: Season;
}

interface Towed {
  kind: NetKind;
  shoalId: string;
  water: TowedWater;
  seed: number;
  /** Where the boat was last, and the metres sailed inside the shoal so far. */
  at: { x: number; z: number };
  metres: number;
  /** No more than the bag has room for. */
  most: number;
}

/**
 * One player's net: which hangs over their stern, the one in the water, and which
 * shoals they have hauled. The room says where the boat is and which shoal that is in.
 */
export class Nets {
  private readonly content: Content;
  private readonly seed: () => number;
  private wornId: string | null = null;
  private towed: Towed | undefined;
  private readonly hauled = new Set<string>();

  constructor(content: Content, seed: () => number, worn?: string | null) {
    this.content = content;
    this.seed = seed;
    if (worn && this.kindOf(worn)) this.wornId = worn;
  }

  private kindOf(id: string): NetKind | undefined {
    return this.content.nets.kinds.find((kind) => kind.id === id);
  }

  get worn(): string | null {
    return this.wornId;
  }

  get towing(): boolean {
    return this.towed !== undefined;
  }

  /** Hangs one over the stern, or takes it off. Whether the player owns it is the room's to ask. */
  wear(netId: string | null): NetProblem | undefined {
    if (this.towed) return 'net';
    if (netId !== null && !this.kindOf(netId)) return 'unknown';
    this.wornId = netId;
    return undefined;
  }

  /** Lets it down in a shoal, for as many fish as it holds and the bag has room for. */
  drop(
    shoalId: string | undefined,
    at: { x: number; z: number },
    water: TowedWater,
    room: number,
  ): { ok: true; holds: number } | { ok: false; problem: NetProblem } {
    const kind = this.wornId === null ? undefined : this.kindOf(this.wornId);
    if (!kind || this.towed) return { ok: false, problem: 'net' };
    if (shoalId === undefined) return { ok: false, problem: 'shoal' };
    if (this.hauled.has(shoalId)) return { ok: false, problem: 'done' };
    if (room < 1) return { ok: false, problem: 'bag' };
    const most = Math.min(kind.holds, room);
    this.towed = { kind, shoalId, water, seed: this.seed(), at, metres: 0, most };
    return { ok: true, holds: kind.holds };
  }

  /** Fish in the net now. */
  get holding(): number {
    if (!this.towed) return 0;
    const { metres, most } = this.towed;
    return Math.min(most, Math.floor(metres / this.content.nets.metres));
  }

  /**
   * The boat has sailed on. Only what it sails inside the shoal counts. Says whether the
   * net is to come in: it is full, or the shoal is behind it.
   */
  sailed(to: { x: number; z: number }, shoalId: string | undefined): boolean {
    const { towed } = this;
    if (!towed) return false;
    if (shoalId !== towed.shoalId) return true;
    towed.metres += Math.hypot(to.x - towed.at.x, to.z - towed.at.z);
    towed.at = to;
    return this.holding >= towed.most;
  }

  /** Brings it in, with what is in it. That shoal is then done, however little it gave. */
  bringIn(): HauledFish[] {
    const { towed } = this;
    if (!towed) return [];
    const count = this.holding;
    this.towed = undefined;
    this.hauled.add(towed.shoalId);
    return Array.from({ length: count }, (_, number) =>
      netFish(this.content, this.content.nets, towed.water, number, towed.seed),
    ).flatMap((fish) => fish ?? []);
  }

  /** Forgets shoals that are gone. */
  tidy(about: ReadonlySet<string>): void {
    for (const id of this.hauled) if (!about.has(id)) this.hauled.delete(id);
  }

  hasHauled(shoalId: string): boolean {
    return this.hauled.has(shoalId);
  }
}
