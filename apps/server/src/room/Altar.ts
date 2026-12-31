import type { Enchant, GearGives } from '@fishly/content';
import type { Content } from '@fishly/content/secret';
import {
  type AltarProblem,
  altarSlot,
  drawEnchant,
  drawnAfter,
  lostFor,
  type RodEnchants,
  stillIn,
  wornAfter,
} from '@fishly/shared';
import type { Draw } from '../db/PlayerStore.ts';

/** What a player brings from the database, or nothing for a new stand-in. */
export interface SavedAltar {
  enchants: Readonly<Record<string, RodEnchants>>;
  drawn: readonly string[];
  beenBelow: boolean;
}

/** A draw the database has still to agree to. */
export interface Drawn {
  draw: Draw;
  /** What counts as drawn once it has. */
  after: ReadonlySet<string>;
}

/**
 * What the altar has put on one player's rods, and what of its pools they have had. It
 * knows nothing of where they stand or what they carry, which is the room's to check.
 */
export class Altar {
  private readonly content: Content;
  private readonly rods = new Map<string, RodEnchants>();
  private drawnIds: ReadonlySet<string>;
  /** Whether they have been down, and have the keeper's gift. */
  beenBelow: boolean;

  constructor(content: Content, saved?: SavedAltar) {
    this.content = content;
    const known = new Set(content.enchants.map(({ id }) => id));
    this.drawnIds = new Set(saved?.drawn.filter((id) => known.has(id)));
    this.beenBelow = saved?.beenBelow ?? false;
    for (const [rodId, worn] of Object.entries(saved?.enchants ?? {})) this.rods.set(rodId, worn);
  }

  get drawn(): string[] {
    return [...this.drawnIds];
  }

  /** What a rod wears, the first slot first, for the rules of a cast. */
  on(rodId: string): { gives: GearGives }[] {
    const { first, second } = this.rods.get(rodId) ?? {};
    return [first, second].flatMap((id) => this.find(id) ?? []);
  }

  /** The enchant whose sparks others see on a rod, or an empty string. */
  shownOn(rodId: string): string {
    const { first, second } = this.rods.get(rodId) ?? {};
    return [first, second].find((id) => this.find(id)?.effect) ?? '';
  }

  /** What every rod wears, by rod id. */
  view(): Record<string, RodEnchants> {
    return Object.fromEntries([...this.rods].map(([id, worn]) => [id, { ...worn }]));
  }

  /**
   * What a relic brings for a rod, from a seed made for this one draw. `shown` is what
   * the player was told would go. Nothing changes until `wear`.
   */
  draw(
    relicId: string,
    rodId: string,
    shown: { instead: string | null; also?: string },
    seed: number,
  ): { ok: true; drawn: Drawn } | { ok: false; problem: AltarProblem } {
    const { relics, enchants } = this.content;
    const relic = relics.find(({ id }) => id === relicId);
    if (!relic) return { ok: false, problem: 'unknown' };
    const slot = altarSlot(relic.pool);
    const wears = this.rods.get(rodId);
    const worn = wears?.[slot];
    const { instead, also } = lostFor(enchants, relic.pool, wears);
    if (instead !== shown.instead || also !== (shown.also ?? null)) {
      return { ok: false, problem: 'changed' };
    }
    const enchant = drawEnchant(stillIn(enchants, relic.pool, this.drawnIds, worn), seed);
    const { drawn, fresh } = drawnAfter(enchants, enchant, this.drawnIds, worn);
    const pool = enchants.filter((one) => one.pool === relic.pool).map(({ id }) => id);
    const again = fresh ? pool : [];
    const draw = { relicId, rodId, slot, enchantId: enchant.id, instead, also, again };
    return { ok: true, drawn: { draw, after: drawn } };
  }

  /** The rod wears it, and what it wore is gone. */
  wear({ draw: { rodId, slot, enchantId, also }, after }: Drawn): void {
    this.rods.set(rodId, wornAfter(this.rods.get(rodId), slot, enchantId, also));
    this.drawnIds = after;
  }

  private find(id: string | undefined): Enchant | undefined {
    return id === undefined ? undefined : this.content.enchants.find((one) => one.id === id);
  }
}
