/**
 * Smooths another player's walk. The room sends where they are several times
 * a second; drawing them a little in the past, between two places already
 * known, makes the walk even instead of jumping at each report.
 */

/** How far in the past others are drawn, in seconds. Longer than the gap between two reports. */
export const GLIDE_DELAY = 0.2;
/** Reports kept: enough for a second of walking. */
const KEPT = 16;

export interface Spot {
  x: number;
  z: number;
  facing: number;
}

interface Report extends Spot {
  /** Seconds, on the page's clock, when it arrived. */
  at: number;
}

export class Glide {
  private readonly reports: Report[] = [];

  /** Adds a report that has just arrived. */
  push(at: number, spot: Spot): void {
    const last = this.reports[this.reports.length - 1];
    // Two in one moment: the later one wins.
    if (last && at <= last.at) this.reports.pop();
    this.reports.push({ ...spot, at });
    if (this.reports.length > KEPT) this.reports.shift();
  }

  /**
   * Where to draw the player at `now`: `GLIDE_DELAY` seconds back, between the
   * two reports either side of that moment. Before the first report it gives
   * the first; after the last, the last, since guessing ahead would draw a
   * player walking past where they stopped.
   */
  at(now: number, out: Spot): Spot | undefined {
    const first = this.reports[0];
    if (!first) return undefined;
    const time = now - GLIDE_DELAY;
    let before = first;
    if (time <= first.at) return copy(first, out);
    for (const after of this.reports) {
      if (after.at >= time) {
        const t = (time - before.at) / Math.max(1e-6, after.at - before.at);
        out.x = before.x + (after.x - before.x) * t;
        out.z = before.z + (after.z - before.z) * t;
        out.facing = before.facing + turnBetween(before.facing, after.facing) * t;
        return out;
      }
      before = after;
    }
    return copy(before, out);
  }
}

/** The shorter way round from one heading to another, in radians. */
export function turnBetween(from: number, to: number): number {
  const full = Math.PI * 2;
  let turn = (to - from) % full;
  if (turn > Math.PI) turn -= full;
  if (turn < -Math.PI) turn += full;
  return turn;
}

function copy(from: Spot, out: Spot): Spot {
  out.x = from.x;
  out.z = from.z;
  out.facing = from.facing;
  return out;
}
