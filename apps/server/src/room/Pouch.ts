import type { Content } from '@fishly/content/secret';
import type { DropRoll, PouchView } from '@fishly/shared';

/** How many of one part or relic a player has, the fish landed since the last that came up, and whether they ever had one. */
export interface SavedStock {
  count: number;
  since: number;
  known: boolean;
}

/** Parts and relics by id, such as what a recipe asks for or a chest holds. */
export type Stock = Readonly<Record<string, number>>;

/**
 * One player's parts and relics, as the room keeps them while they play. Like the
 * bag it changes itself at once, and the room writes the same change in order.
 */
export class Pouch {
  private readonly content: Content;
  private readonly counts = new Map<string, number>();
  private readonly sinces = new Map<string, number>();

  constructor(content: Content, saved: Readonly<Record<string, SavedStock>> = {}) {
    this.content = content;
    for (const [id, { count, since, known }] of Object.entries(saved)) {
      // Until the first is found there is only the way to it.
      if (known) this.counts.set(id, count);
      this.sinces.set(id, since);
    }
  }

  /** Fish since the last of each, for the roll. */
  get since(): ReadonlyMap<string, number> {
    return this.sinces;
  }

  /** What is in it, by id. */
  get held(): ReadonlyMap<string, number> {
    return this.counts;
  }

  count(id: string): number {
    return this.counts.get(id) ?? 0;
  }

  /** Whether one was ever had. */
  knows(id: string): boolean {
    return this.counts.has(id);
  }

  /** What came up beside a landed fish, and how far the rest have come. */
  landed(drops: readonly DropRoll[]): void {
    for (const { id, now, found } of drops) {
      this.sinces.set(id, now);
      if (found) this.add({ [id]: 1 });
    }
  }

  /** Puts in as many as there is room for, and says how many of each went in. */
  add(things: Stock): Record<string, number> {
    const kept: Record<string, number> = {};
    for (const [id, count] of Object.entries(things)) {
      const held = this.count(id);
      const taken = Math.max(0, Math.min(count, this.content.stock.most - held));
      this.counts.set(id, held + taken);
      if (taken > 0) kept[id] = taken;
    }
    return kept;
  }

  /** Takes out what a deed costs. Whoever asks has checked that it is there. */
  take(things: Stock): void {
    for (const [id, count] of Object.entries(things)) this.counts.set(id, this.count(id) - count);
  }

  view(): Pick<PouchView, 'pouch' | 'since'> {
    const known = [...this.content.parts, ...this.content.relics].map(({ id }) => id);
    const only = (from: ReadonlyMap<string, number>): Record<string, number> =>
      Object.fromEntries(known.flatMap((id) => (from.has(id) ? [[id, from.get(id) ?? 0]] : [])));
    return { pouch: only(this.counts), since: only(this.sinces) };
  }
}
