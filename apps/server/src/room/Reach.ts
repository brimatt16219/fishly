import type { AreaId, FrostOdds, FrostRules, SeaPlace } from '@fishly/content';
import {
  broughtBy,
  type FrostMessage,
  type FrostProblem,
  holeFor,
  IceGrid,
  type IceHole,
  litWater,
  oilNeeded,
  ROOM,
  readFrostRequest,
  sawnAt,
  sawProblem,
  slideAt,
  whiteAt,
} from '@fishly/shared';
import type { Seat } from './IslandRoom.ts';
import { Shadows } from './Shadows.ts';

/** The room, as far as this needs it. */
export interface ReachRoom {
  rules(): FrostRules;
  odds(): FrostOdds;
  place(id: string): Pick<SeaPlace, 'x' | 'z' | 'radius' | 'half'> | undefined;
  seats(): Iterable<Seat>;
  hour(): number;
  /** Seconds in one hour of the day. */
  hourLasts(): number;
  name(seat: Seat): string;
  send(seat: Seat, channel: string, message: FrostMessage): void;
  /** What all pages see: how full the lantern is, and seconds it still burns. */
  show(oil: number, burns: number): void;
  /** What throws light on the ice, for what sleeps under it (`Boss.ts`), and whether it is up at a spot. */
  rubbed(seat: Seat, squares: number, now: number): void;
  lit(now: number): void;
  isTaken(x: number, z: number): boolean;
  stands(seat: Seat, spot: { x: number; z: number }, reach: number): boolean;
  isTrading(seat: Seat): boolean;
  /** Coins, bait and a part out of the snow, saved. Gives what was kept. */
  keep(seat: Seat, find: FrostOdds['finds'][number], coins: number): { coins: number };
  /** Sells what is sold out of the hatch, or says why not. */
  sell(seat: Seat, bobber: string, price: number): 'coins' | 'owned' | undefined;
  /** Something a page cannot fish on with: the hole its line was in has skinned over. */
  pullIn(seat: Seat, why: string): void;
}

interface Hole extends IceHole {
  /** When a line was last in it. */
  used: number;
  /** When it next draws a shadow. */
  draws: number;
}

interface Sawing {
  x: number;
  z: number;
  /** Where the player stood as they began, and when it is through. */
  fromX: number;
  fromZ: number;
  through: number;
}

/** How far one may step while sawing, in metres. */
const STAYS = 0.6;
/** How far past the ground of the Reach a player still counts as on it, and how much farther from a spot than its page thinks one may stand. */
const PAST = 6;
const SLACK = 0.6;

/**
 * Frostspire Reach in one room (`packages/shared/src/frost.ts`): which squares
 * of the lake are rubbed clear, the holes in it and what swims under it; the
 * lantern, which everybody's fish fill with oil; and what the slide brings.
 * The hours of the slide and of the blizzards follow from the clock.
 */
export class Reach {
  private readonly grid: IceGrid;
  private readonly shadows: Shadows;
  /** When each clear square was last rubbed. */
  private readonly clear = new Map<number, number>();
  private readonly holes = new Map<number, Hole>();
  private made = 0;
  private readonly rubbing = new Set<string>();
  private readonly sawing = new Map<string, Sawing>();
  /** Whose line is in which hole. */
  private readonly lines = new Map<string, number>();
  private readonly told = new Set<string>();
  private newlyClear: number[] = [];
  private newlySnow: number[] = [];
  private holesChanged = false;
  private oil = 0;
  private litUntil = 0;
  /** When each player last looked through what a slide had brought. */
  private readonly looked = new Map<string, number>();
  private readonly room: ReachRoom;
  private readonly random: () => number;

  constructor(room: ReachRoom, random: () => number = Math.random) {
    this.room = room;
    this.random = random;
    const rules = room.rules();
    this.grid = new IceGrid(rules);
    this.shadows = new Shadows(rules.shadows, room.odds().shadows, rules.lake, random);
  }

  // ------------------------------------------------------------ what a cast finds

  /** Where a line goes that is let down on the lake: into the hole before its caster, however hard they throw. */
  lands(
    seat: Seat | undefined,
    x: number,
    z: number,
    facing: number,
  ): { x: number; z: number } | undefined {
    if (!seat || seat.aboard || !this.grid.covers(x, z)) return undefined;
    const hole = holeFor(this.room.rules(), this.holes.values(), x, z, facing);
    return hole && { x: hole.x, z: hole.z };
  }

  /** The water of a cast at a spot: what has come to the hole it goes into. `shut` says why there is none. */
  water<W extends { area: AreaId; habitat: string }>(
    seat: Seat | undefined,
    water: W,
    spot: { x: number; z: number },
    flight: number,
    now: number,
  ): W & { wait?: number; shut?: string } {
    const rules = this.room.rules();
    if (water.area !== rules.area) return water;
    if (water.habitat !== rules.lake.habitat) return litWater(rules, water, this.burns(now));
    const hole = [...this.holes.values()].find(
      (one) => Math.hypot(one.x - spot.x, one.z - spot.z) < rules.hole.radius,
    );
    if (!hole || !seat) return { ...water, shut: rules.hole.none };
    const odds = this.room.odds().shadows;
    const kind = this.shadows.tempt(seat.id, spot.x, spot.z, now, flight);
    return kind
      ? { ...water, habitat: kind.habitat, wait: odds.wait }
      : { ...water, wait: odds.blind };
  }

  /** What the lantern does to the wait all over the Reach, while it burns. */
  wait(area: string, now: number): number | undefined {
    const { area: own, lantern } = this.room.rules();
    return area === own && this.burns(now) ? lantern.wait : undefined;
  }

  /** Whether a spot is a hole in the ice, into which a line is let down and not thrown. */
  isHole(x: number, z: number): boolean {
    return this.grid.covers(x, z);
  }

  /** Whether snow is coming down the Arm now. */
  slides(): boolean {
    return slideAt(this.room.rules(), this.room.hour()).state === 'goes';
  }

  burns(now: number): boolean {
    return now < this.litUntil;
  }

  thrown(id: string, x: number, z: number, now: number, flight: number, bites: number): void {
    if (!this.grid.covers(x, z)) return;
    this.shadows.thrown(id, x, z, now, flight, bites);
    const hole = [...this.holes.values()].find(
      (one) => Math.hypot(one.x - x, one.z - z) < this.room.rules().hole.radius,
    );
    if (!hole) return;
    this.lines.set(id, hole.id);
    hole.used = now;
  }

  bitten(id: string): void {
    this.shadows.bitten(id);
  }

  /** A line is in again. */
  stowed(id: string, now: number): void {
    this.shadows.left(id, now);
    const hole = this.holes.get(this.lines.get(id) ?? -1);
    this.lines.delete(id);
    if (hole) hole.used = now;
  }

  /**
   * A fish is landed, out of the Reach's water: a drop of oil for the lantern,
   * and one fewer to come out of the hole. `keeps`: the rod keeps a hole open.
   */
  landed(seat: Seat, area: string, now: number, keeps = false): void {
    const rules = this.room.rules();
    if (area !== rules.area) return;
    if (!this.burns(now)) {
      this.oil = Math.min(1, this.oil + 1 / oilNeeded(rules, this.here().length));
      this.show(now);
    }
    const hole = this.holes.get(this.lines.get(seat.id) ?? -1);
    if (!hole || keeps) return;
    hole.left--;
    this.holesChanged = true;
    if (hole.left <= 0) this.skinOver(hole);
  }

  // ------------------------------------------------------------ what is asked

  receive(seat: Seat, raw: unknown, now: number): void {
    const request = readFrostRequest(raw);
    if (!request) return;
    const problem = this.does(seat, request, now);
    if (problem) this.room.send(seat, ROOM.frost, { type: 'refused', problem });
  }

  private does(
    seat: Seat,
    request: NonNullable<ReturnType<typeof readFrostRequest>>,
    now: number,
  ): FrostProblem | undefined {
    const rules = this.room.rules();
    if (this.room.isTrading(seat)) return 'trading';
    if (seat.aboard || seat.inside) return 'away';
    const { x, z } = seat.placed;
    switch (request.type) {
      case 'rub':
        if (!request.on) this.rubbing.delete(seat.id);
        else if (this.grid.covers(x, z)) this.rubbing.add(seat.id);
        else return 'away';
        return undefined;
      case 'saw': {
        if (!this.grid.covers(x, z) || seat.host.busy) return 'away';
        const at = sawnAt(rules, x, z, request.facing);
        const problem = sawProblem(rules, this.grid, this.holes.values(), at.x, at.z);
        if (problem) return problem;
        if (this.room.isTaken(at.x, at.z)) return 'kept';
        this.sawing.set(seat.id, {
          ...at,
          fromX: x,
          fromZ: z,
          through: now + rules.hole.seconds,
        });
        for (const one of this.near()) {
          this.room.send(one, ROOM.frost, { type: 'saws', by: seat.id, ...at });
        }
        return undefined;
      }
      case 'light': {
        if (!this.room.stands(seat, rules.lantern, rules.lantern.reach + SLACK)) return 'away';
        if (this.burns(now)) return 'taken';
        if (this.oil < 1) return 'oil';
        this.light(now);
        this.room.lit(now);
        const by = this.room.name(seat);
        for (const one of this.here()) this.room.send(one, ROOM.frost, { type: 'lit', by });
        return undefined;
      }
      case 'look':
        return this.look(seat, now);
      case 'hatch': {
        const { hatch } = rules;
        if (!this.room.stands(seat, hatch, hatch.reach + SLACK)) return 'away';
        if (whiteAt(rules, this.room.hour()) <= 0) return 'shut';
        return this.room.sell(seat, hatch.bobber, hatch.price);
      }
    }
  }

  /** Looks through what the last slide brought, once for each slide and player. */
  private look(seat: Seat, now: number): FrostProblem | undefined {
    const rules = this.room.rules();
    const { foot } = rules.slide;
    if (!this.room.stands(seat, foot, foot.reach + SLACK)) return 'away';
    const hours = broughtBy(rules, this.room.hour());
    if (hours === undefined) return 'none';
    const who = seat.playerId ?? seat.id;
    const came = now - hours * this.room.hourLasts();
    if ((this.looked.get(who) ?? Number.NEGATIVE_INFINITY) >= came - 1) return 'taken';
    this.looked.set(who, now);
    const { finds } = this.room.odds();
    let roll = this.random() * finds.reduce((sum, { share }) => sum + share, 0);
    let [find] = finds;
    for (const one of finds) {
      find = one;
      roll -= one.share;
      if (roll < 0) break;
    }
    if (!find) return 'none';
    const { least, most } = find.coins;
    const coins = Math.round((least + (most - least) * this.random()) / 10) * 10;
    const kept = this.room.keep(seat, find, coins);
    this.room.send(seat, ROOM.frost, {
      type: 'found',
      words: find.words,
      coins: kept.coins,
      ...(find.bait && { bait: find.bait }),
      ...(find.part && { part: find.part }),
    });
    return undefined;
  }

  private light(now: number): void {
    this.oil = 0;
    this.litUntil = now + this.room.rules().lantern.burns;
    this.show(now);
  }

  // ------------------------------------------------------------ time

  /** Several times a second. */
  tick(now: number): void {
    const near = this.near();
    const rules = this.room.rules();
    const onIce = near.filter(
      ({ aboard, inside, placed }) => !aboard && !inside && this.grid.covers(placed.x, placed.z),
    );
    this.shadows.tick(
      now,
      onIce.map(({ id, placed: { x, z } }) => ({ id, x, z })),
    );
    this.rub(onIce, now);
    this.saw(now);
    const white = whiteAt(rules, this.room.hour()) > 0.5;
    const lasts = white ? rules.lake.whiteClear : rules.lake.clear;
    // Under the lights that the lantern sends up the snow lets everything through.
    if (!this.burns(now)) {
      for (const [square, at] of this.clear) {
        if (now - at <= lasts) continue;
        this.clear.delete(square);
        this.newlySnow.push(square);
      }
    }
    const { every, within } = this.room.odds().draws;
    const inUse = new Set(this.lines.values());
    for (const hole of [...this.holes.values()]) {
      if (inUse.has(hole.id)) hole.used = now;
      else if (now - hole.used > rules.hole.idle) this.skinOver(hole);
      if (now < hole.draws) continue;
      hole.draws = now + every;
      this.shadows.draw(hole.x, hole.z, within, now);
    }
    this.tell(near, now);
  }

  /** Once a second: how long the lantern still burns. */
  second(now: number): void {
    if (this.litUntil > 0) {
      this.show(now);
      if (!this.burns(now)) this.litUntil = 0;
    }
  }

  /** A seat is empty. */
  left(id: string, now: number): void {
    this.rubbing.delete(id);
    this.sawing.delete(id);
    this.stowed(id, now);
    this.told.delete(id);
  }

  /** The oil in the lantern, and how many seconds it still burns. */
  filled(now: number): { oil: number; lantern: number } {
    return { oil: this.oil, lantern: Math.max(0, this.litUntil - now) };
  }

  /** Adds what the sea before this one had in it, or has it burn on as it did there. */
  add({ oil, lantern }: { oil: number; lantern: number }, now: number): void {
    this.oil = Math.min(1, this.oil + oil);
    this.litUntil = Math.max(
      this.litUntil,
      now + Math.min(lantern, this.room.rules().lantern.burns),
    );
    if (!this.burns(now)) this.litUntil = 0;
    this.show(now);
  }

  /** For development: fills the lantern, or lights it. */
  fill(share: number, now: number): void {
    this.oil = Math.min(1, Math.max(0, share));
    if (share > 1) this.light(now);
    else this.show(now);
  }

  /** For tests. */
  get state() {
    return {
      clear: this.clear,
      holes: [...this.holes.values()],
      oil: this.oil,
      shadows: this.shadows,
    };
  }

  private rub(onIce: readonly Seat[], now: number): void {
    const { lake } = this.room.rules();
    for (const id of [...this.rubbing]) {
      const seat = onIce.find((one) => one.id === id);
      if (!seat) {
        this.rubbing.delete(id);
        continue;
      }
      const fresh = this.wipe(seat.placed.x, seat.placed.z, lake.rubs, now);
      if (fresh > 0) this.room.rubbed(seat, fresh, now);
    }
  }

  /** Clears the ice round a spot, and gives how many squares of it were snow. */
  private wipe(x: number, z: number, within: number, now: number): number {
    let fresh = 0;
    for (const square of this.grid.round(x, z, within)) {
      if (!this.clear.has(square)) {
        this.newlyClear.push(square);
        fresh++;
      }
      this.clear.set(square, now);
    }
    return fresh;
  }

  /** Something bright goes by under the ice from one spot to another, and the snow over it melts. */
  melts(
    from: { x: number; z: number },
    to: { x: number; z: number },
    within: number,
    now: number,
  ): void {
    const steps = Math.max(1, Math.ceil(Math.hypot(to.x - from.x, to.z - from.z) / within));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      this.wipe(from.x + (to.x - from.x) * t, from.z + (to.z - from.z) * t, within, now);
    }
  }

  /** Every hole within so far of a spot skins over, and whatever line is in it comes in. */
  clears({ x, z }: { x: number; z: number }, within: number): void {
    for (const hole of [...this.holes.values()]) {
      if (Math.hypot(hole.x - x, hole.z - z) <= within) this.skinOver(hole);
    }
  }

  private saw(now: number): void {
    const { hole } = this.room.rules();
    for (const [id, sawing] of [...this.sawing]) {
      const seat = [...this.room.seats()].find((one) => one.id === id);
      const { x = 0, z = 0 } = seat?.placed ?? {};
      if (!seat || Math.hypot(x - sawing.fromX, z - sawing.fromZ) > STAYS) {
        this.sawing.delete(id);
        continue;
      }
      if (now < sawing.through) continue;
      this.sawing.delete(id);
      const at = { x: sawing.x, z: sawing.z };
      if (sawProblem(this.room.rules(), this.grid, this.holes.values(), at.x, at.z)) continue;
      const one = { id: ++this.made, ...at, left: hole.fish, used: now, draws: now + 0.4 };
      this.holes.set(one.id, one);
      this.holesChanged = true;
    }
  }

  private skinOver({ id }: Hole): void {
    this.holes.delete(id);
    this.holesChanged = true;
    for (const [seatId, hole] of [...this.lines]) {
      if (hole !== id) continue;
      this.lines.delete(seatId);
      const seat = [...this.room.seats()].find((one) => one.id === seatId);
      // A fish that is on keeps it open until that is over.
      if (seat && !seat.host.busy) this.room.pullIn(seat, 'The hole has skinned over.');
    }
  }

  private show(now: number): void {
    this.room.show(this.oil, Math.max(0, Math.ceil(this.litUntil - now)));
  }

  /** Whoever is on the Reach, or close by it. */
  private here(past = PAST): Seat[] {
    const place = this.room.place(this.room.rules().place);
    if (!place) return [];
    const [halfX, halfZ] = place.half ?? [place.radius, place.radius];
    return [...this.room.seats()].filter(
      ({ placed: { x, z } }) =>
        Math.abs(x - place.x) < halfX + past && Math.abs(z - place.z) < halfZ + past,
    );
  }

  /** Whoever may see the lake. */
  private near(): Seat[] {
    const { lake } = this.room.rules();
    const { told } = this.room.odds().shadows;
    return [...this.room.seats()].filter(
      ({ placed: { x, z } }) => Math.hypot(x - lake.x, z - lake.z) <= told,
    );
  }

  private tell(near: readonly Seat[], now: number): void {
    const shadows = this.shadows.news(now);
    const [clear, snow] = [this.newlyClear, this.newlySnow];
    const holes = this.holesChanged ? this.holesView() : undefined;
    this.newlyClear = [];
    this.newlySnow = [];
    this.holesChanged = false;
    for (const id of [...this.told]) if (!near.some((seat) => seat.id === id)) this.told.delete(id);
    for (const seat of near) {
      if (!this.told.has(seat.id)) {
        this.told.add(seat.id);
        this.room.send(seat, ROOM.frost, {
          type: 'ice',
          all: true,
          clear: [...this.clear.keys()],
          snow: [],
        });
        this.room.send(seat, ROOM.frost, { type: 'holes', holes: this.holesView() });
        this.room.send(seat, ROOM.frost, { type: 'shadows', shadows: this.shadows.all(now) });
        continue;
      }
      if (clear.length > 0 || snow.length > 0) {
        this.room.send(seat, ROOM.frost, { type: 'ice', clear, snow });
      }
      if (holes) this.room.send(seat, ROOM.frost, { type: 'holes', holes });
      if (shadows) this.room.send(seat, ROOM.frost, { type: 'shadows', shadows });
    }
  }

  /** Where holes are now, for what goes by under them. */
  get sawn(): { id: number; x: number; z: number }[] {
    return [...this.holes.values()].map(({ id, x, z }) => ({ id, x, z }));
  }

  private holesView(): IceHole[] {
    const round = (value: number): number => Math.round(value * 100) / 100;
    return [...this.holes.values()].map(({ id, x, z, left }) => ({
      id,
      x: round(x),
      z: round(z),
      left,
    }));
  }
}
