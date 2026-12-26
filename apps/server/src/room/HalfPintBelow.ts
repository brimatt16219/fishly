import type { PintFind, PintLayer } from '@fishly/content';
import {
  isPintFlame,
  isPintLit,
  type PintMessage,
  pintBuoyAt,
  pintMileAt,
  pintPeekAt,
} from '@fishly/shared';
import type { Hull } from './HalfPint.ts';
import type { Seat } from './IslandRoom.ts';

/** What this asks of the boats that it belongs to. */
interface Boats {
  now(): number;
  aboard(hull: Hull): Seat[];
  hullsIn(layer: PintLayer): Hull[];
  /** Everybody who stands in a room, by its id. */
  within(room: string): Seat[];
  foundBy(seat: Seat): readonly string[];
  give(seat: Seat, find: Pick<PintFind, 'id' | 'xp'>, hull: Hull): void;
  tell(seat: Seat, message: PintMessage): void;
}

/** What one of them is in the middle of down there. It is over when she goes anywhere else. */
interface Doing {
  /** When the flame in her lamp goes out, and what her crew was last told of it. */
  flame?: number;
  told?: number;
  /** Milestones passed in their order, and what she is beside now, so that it is said once. */
  miles: number;
  beside?: string;
  /** She lies at a window. */
  peeks?: string;
}

/** Seconds that the end of a flame moves before its crew is told again. */
const TOLD_APART = 0.8;

/**
 * What there is to do in the lower two layers under the Half-Pint
 * (`packages/content/src/halfPintLower.ts`): which light-buoys burn, which boat carries
 * a flame, how far each has come along the Road, and who looks in at a window.
 */
export class PintBelow {
  private readonly doings = new WeakMap<Hull, Doing>();
  /** What burns in a layer, for as long as anybody is in it. */
  private readonly lit = new Map<PintLayer, Set<string>>();

  private readonly boats: Boats;

  constructor(boats: Boats) {
    this.boats = boats;
  }

  /** She has come into a layer, with so many milestones behind her if she was there before. */
  lowered(hull: Hull, layer: PintLayer, miles = 0): void {
    const most = layer.miles?.stones.length ?? 0;
    this.doings.set(hull, { miles: Math.max(0, Math.min(most, Math.floor(miles))) });
  }

  /** What to give back of it to somebody who loses the connection. */
  kept(hull: Hull): { miles?: number } {
    const { miles } = this.of(hull);
    return miles > 0 ? { miles } : {};
  }

  /** Nobody is there any more: what burned there burns again for whoever has lit it. */
  settle(): void {
    for (const layer of this.lit.keys())
      if (this.boats.hullsIn(layer).length === 0) this.lit.delete(layer);
  }

  greet(seat: Seat, hull: Hull, layer: PintLayer): void {
    const { tell, now } = this.boats;
    if (layer.lights) {
      tell(seat, { type: 'lights', layer: layer.id, burning: [...this.burning(layer)] });
      tell(seat, { type: 'flame', left: Math.max(0, (this.of(hull).flame ?? 0) - now()) });
    }
    if (layer.miles) tell(seat, { type: 'mile', passed: this.passed(hull, layer) });
  }

  /** The wait for a bite where a light burns, as a share of what it was. */
  wait(layer: PintLayer, at: { x: number; z: number }): number {
    return layer.lights && isPintLit(layer, this.burning(layer), at) ? layer.lights.wait : 1;
  }

  /** Whether a way that hangs on the milestones is there for her. */
  isOpen(hull: Hull, { miles }: PintLayer, way: string): boolean {
    if (miles?.way !== way) return true;
    return this.boats.aboard(hull).some((seat) => this.boats.foundBy(seat).includes(miles.find));
  }

  tick(hull: Hull, layer: PintLayer): void {
    if (layer.lights) this.carry(hull, layer, layer.lights);
    if (layer.miles) this.count(hull, layer, layer.miles);
    if (layer.peeks) this.look(hull, layer);
  }

  private of(hull: Hull): Doing {
    const known = this.doings.get(hull);
    if (known) return known;
    const fresh = { miles: 0 };
    this.doings.set(hull, fresh);
    return fresh;
  }

  private crewOf(layer: PintLayer): { seat: Seat; hull: Hull }[] {
    return this.boats
      .hullsIn(layer)
      .flatMap((hull) => this.boats.aboard(hull).map((seat) => ({ seat, hull })));
  }

  // ------------------------------------------------------------ five lights

  /** Whatever anybody who is there has lit, and has been since somebody is. */
  private burning(layer: PintLayer): Set<string> {
    let burning = this.lit.get(layer);
    if (!burning) {
      burning = new Set();
      this.lit.set(layer, burning);
    }
    const before = burning.size;
    const crew = this.crewOf(layer);
    for (const { seat } of crew) {
      const found = this.boats.foundBy(seat);
      for (const { id } of layer.lights?.buoys ?? []) if (found.includes(id)) burning.add(id);
    }
    // Somebody has come down who has lit more of them: the others see those too.
    if (burning.size > before) this.tellLights(layer, burning);
    return burning;
  }

  private tellLights(layer: PintLayer, burning: ReadonlySet<string>, lit?: string): void {
    for (const { seat } of this.crewOf(layer))
      this.boats.tell(seat, {
        ...{ type: 'lights', layer: layer.id, burning: [...burning] },
        ...(lit !== undefined && { lit }),
      });
  }

  private carry(hull: Hull, layer: PintLayer, lights: NonNullable<PintLayer['lights']>): void {
    const { now, aboard, foundBy, give } = this.boats;
    const doing = this.of(hull);
    const burning = this.burning(layer);
    if (doing.flame !== undefined && now() >= doing.flame) {
      delete doing.flame;
      delete doing.told;
      this.tellFlame(hull, 0);
    }
    const buoy = pintBuoyAt(layer, hull.at);
    if (buoy && doing.flame !== undefined) {
      if (!burning.has(buoy.id)) {
        burning.add(buoy.id);
        this.tellLights(layer, burning, buoy.id);
        // Everybody in the water has seen it come on.
        for (const one of this.crewOf(layer))
          give(one.seat, { id: buoy.id, xp: lights.xp }, one.hull);
      } else {
        // It burns for others already: whoever brings a flame of their own has lit it too.
        for (const seat of aboard(hull))
          if (!foundBy(seat).includes(buoy.id)) give(seat, { id: buoy.id, xp: lights.xp }, hull);
      }
    }
    if (!hull.has.has('lamp') || !isPintFlame(layer, burning, hull.at)) return;
    doing.flame = now() + lights.burns;
    if (doing.told !== undefined && doing.flame - doing.told < TOLD_APART) return;
    doing.told = doing.flame;
    this.tellFlame(hull, lights.burns);
  }

  private tellFlame(hull: Hull, left: number): void {
    for (const seat of this.boats.aboard(hull)) this.boats.tell(seat, { type: 'flame', left });
  }

  // ------------------------------------------------------------ the Road

  /** All of them, for a boat with somebody in it who has been to the end. */
  private passed(hull: Hull, { miles }: PintLayer): number {
    if (!miles) return 0;
    const { aboard, foundBy } = this.boats;
    const isKnown = aboard(hull).some((seat) => foundBy(seat).includes(miles.find));
    return isKnown ? miles.stones.length : this.of(hull).miles;
  }

  private count(hull: Hull, layer: PintLayer, miles: NonNullable<PintLayer['miles']>): void {
    const { aboard, foundBy, give, tell } = this.boats;
    const doing = this.of(hull);
    const stone = pintMileAt(layer, hull.at);
    const way = layer.ways.find(({ id }) => id === miles.way);
    const isAtEnd = way && Math.hypot(way.x - hull.at.x, way.z - hull.at.z) <= way.reach;
    const beside = isAtEnd ? 'end' : stone === undefined ? undefined : `${stone}`;
    if (beside === doing.beside) return;
    if (beside === undefined) delete doing.beside;
    else doing.beside = beside;
    if (beside === undefined) return;
    const passed = this.passed(hull, layer);
    const all = miles.stones.length;
    const say = (message: Omit<Extract<PintMessage, { type: 'mile' }>, 'type'>): void => {
      for (const seat of aboard(hull)) tell(seat, { type: 'mile', ...message });
    };
    if (isAtEnd) {
      if (passed < all) {
        say({ passed, wrong: 'end' });
        return;
      }
      const find = layer.finds.find(({ id }) => id === miles.find);
      for (const seat of aboard(hull))
        if (find && !foundBy(seat).includes(find.id)) give(seat, find, hull);
      return;
    }
    if (stone === undefined || stone < passed) return;
    if (stone > passed) {
      say({ passed, wrong: 'order' });
      return;
    }
    doing.miles = passed + 1;
    say({ passed: doing.miles });
  }

  // ------------------------------------------------------------ the window of the city

  private look(hull: Hull, layer: PintLayer): void {
    const doing = this.of(hull);
    const peek = pintPeekAt(layer, hull.at);
    if (peek?.id === doing.peeks) return;
    if (!peek) {
      delete doing.peeks;
      return;
    }
    doing.peeks = peek.id;
    const inside = this.boats.within(peek.room);
    for (const seat of inside) this.boats.tell(seat, { type: 'seen', words: peek.within });
    for (const seat of this.boats.aboard(hull))
      this.boats.tell(seat, { type: 'peek', people: inside.length });
  }
}
