import type { AreaId } from '@fishly/content';
import type { Boss } from './Boss.ts';

/**
 * The great bosses of a room together, for whoever asks about any of them.
 * They sleep, wake and fight each by itself, in places far from one another,
 * so no player is ever in two fights at once.
 */
export class Bosses {
  private readonly all: readonly Boss[];

  constructor(all: readonly Boss[]) {
    this.all = all;
  }

  tick(now: number): void {
    for (const boss of this.all) boss.tick(now);
  }

  /** A fish was landed in some area's waters, or great fish came up that count as many. */
  caught(id: string, area: string, now: number, times?: number): void {
    for (const boss of this.all) boss.caught(id, area, now, times);
  }

  /** Why a player may not fish as usual at a spot, if they may not. */
  holds(x: number, z: number): string | undefined {
    for (const boss of this.all) {
      const words = boss.holds(x, z);
      if (words) return words;
    }
    return undefined;
  }

  fightsAt(x: number, z: number, stands: 'foot' | 'boat'): boolean {
    return this.all.some((boss) => boss.fightsAt(x, z, stands));
  }

  /** Whether a player lies knocked out by one, and does not move. */
  isHeld(id: string): boolean {
    return this.all.some((boss) => boss.isHeld(id));
  }

  /** Whether one is awake in an area. */
  isUp(area: AreaId): boolean {
    return this.all.some((boss) => boss.awake && boss.boss.area === area);
  }

  dropped(id: string): void {
    for (const boss of this.all) boss.dropped(id);
  }

  left(id: string): void {
    for (const boss of this.all) boss.left(id);
  }
}
