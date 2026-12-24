import { type AreaId, CAPS, type CapRules } from '@fishly/content';
import { type CapMove, capAt, capWater, type OnCap, pressedCaps, stepsDown } from '@fishly/shared';

/** Somebody ashore, by the id of their seat. */
export interface Stander {
  id: string;
  x: number;
  z: number;
}

/**
 * The caps of Toadstools in one room, the same for everyone in it: which of
 * them go down, by who keeps still on them as the room has them, and how far
 * they are. Times are in seconds.
 */
export class Caps {
  private readonly rules: CapRules;
  /** The caps that are not at rest at the top: from how far down each set out, which way, and when. */
  private readonly moves = new Map<string, { steps: number; sinks: boolean; at: number }>();
  /** Where whoever is on a cap stopped, and when. */
  private readonly stopped = new Map<string, { x: number; z: number; since: number }>();

  constructor(rules: CapRules = CAPS) {
    this.rules = rules;
  }

  /** Looks at who stands where, and gives the caps that have turned round since. */
  tick(now: number, standing: Iterable<Stander>): CapMove[] {
    const here = new Set<string>();
    const people: OnCap[] = [];
    for (const { id, x, z } of standing) {
      if (!capAt(this.rules, x, z)) continue;
      here.add(id);
      const before = this.stopped.get(id);
      const stays = before && Math.hypot(before.x - x, before.z - z) <= this.rules.slack;
      if (!stays) this.stopped.set(id, { x, z, since: now });
      people.push({ x, z, still: stays ? now - before.since : 0 });
    }
    for (const id of this.stopped.keys()) if (!here.has(id)) this.stopped.delete(id);
    const pressed = pressedCaps(this.rules, people);
    const turned: CapMove[] = [];
    for (const { id } of this.rules.caps) {
      const move = this.moves.get(id);
      const sinks = pressed.has(id);
      const steps = this.steps(id, now);
      if (move ? move.sinks === sinks : !sinks) {
        // Back at the top there is nothing more to say of it.
        if (move && !sinks && steps === 0) this.moves.delete(id);
        continue;
      }
      this.moves.set(id, { steps, sinks, at: now });
      turned.push({ cap: id, steps, sinks, ago: 0 });
    }
    return turned;
  }

  /** How many steps down a cap lies. */
  steps(id: string, now: number): number {
    const move = this.moves.get(id);
    return move ? stepsDown(this.rules, { ...move, ago: now - move.at }) : 0;
  }

  /** Every cap that is not at rest, for a page that has just come. */
  all(now: number): CapMove[] {
    return [...this.moves].map(([cap, { steps, sinks, at }]) => ({
      cap,
      steps,
      sinks,
      ago: now - at,
    }));
  }

  /** What the bog is to a line thrown from a spot. */
  water<W extends { area: AreaId; habitat: string }>(
    water: W,
    from: { x: number; z: number },
    now: number,
  ): W {
    const cap = capAt(this.rules, from.x, from.z);
    return capWater(this.rules, water, cap ? this.steps(cap.id, now) : 0);
  }
}
