import type { HazardKind, HazardRules, HazardZone } from '@fishly/content';
import {
  ailing,
  ailStep,
  asksMore,
  bestGear,
  endured,
  HazardMap,
  type HazardMessage,
  type HazardProblem,
  inBloom,
  pickedAt,
  readHazardRequest,
} from '@fishly/shared';
import type { SeatKey } from '../db/moving.ts';
import type { PlayerStore } from '../db/PlayerStore.ts';
import { onSeaMap } from './Halls.ts';
import type { Seat } from './IslandRoom.ts';

/** The room, as far as this needs it. */
export interface HazardRoom {
  /** Asked for each time, as tests change it. */
  rules(): HazardRules;
  seats(): Iterable<Seat>;
  /** A look at what others see of a player, to change it. */
  player(seat: Seat): { ails: number; suit: string } | undefined;
  /** Where they are in the sea, wherever a deck has taken them since they last moved. */
  where(seat: Seat): { x: number; z: number };
  /** Whether they stand by a spot, on their own feet and out of doors. */
  stands(seat: Seat, spot: { x: number; z: number }, reach: number): boolean;
  isTrading(seat: Seat): boolean;
  /** Whether the great boss has them: its own flames count there, and nothing else. */
  inFight(seat: Seat): boolean;
  /** Whether a zone is none for now, whoever is in it. */
  eased(zone: Pick<HazardZone, 'kind' | 'grade'>): boolean;
  send(seat: Seat, message: HazardMessage): void;
  write(seat: Seat, run: (store: PlayerStore, who: SeatKey) => Promise<void>): void;
  sendBag(seat: Seat): void;
  /** The hour of the day, by which what is picked opens and wilts. */
  hour(): number;
  /** Whether their connection has dropped, and their place is held. */
  isAway(seat: Seat): boolean;
  /** Stands a player somewhere, off any deck, with their line in. */
  putAshore(seat: Seat, spot: { x: number; z: number }): void;
}

/** What the room keeps of a player out in something. Nothing is kept of one who is not. */
interface Out {
  kind: HazardKind;
  /** Seconds endured, less what has passed since. */
  seconds: number;
}

/** Seconds before somebody going in and out over a line is told of it again. */
const TELLS_AGAIN = 12;
/** How much farther from a shop than its page thinks a player may stand, in metres. */
const SLACK = 0.5;
/** Two who wake at once do not stand in one another, in metres. */
const APART = 0.8;

/**
 * Cold, storm and depth in one room (`packages/shared/src/hazard.ts`): who is
 * out in one without the gear, for how long, and what everybody sees of it.
 *
 * It goes by where the room has each player on every tick, and so by nothing
 * their page says. Whoever was carried in on a deck, put there by the room or
 * dropped out while standing there is treated as one who walked in: they have
 * the same seconds, and wake at the shrine. Dropping out does not start them
 * afresh, or nobody would need a coat.
 */
export class Hazards {
  private readonly room: HazardRoom;
  private map: HazardMap;
  private readonly out = new Map<string, Out>();
  private readonly told = new Map<string, number>();
  /** What knocked somebody out while their connection was gone: they hear of it when they are back. */
  private readonly missed = new Map<string, HazardKind>();
  /** Gear that a player has on wherever they are. */
  private readonly worn = new Map<string, string>();
  /** What they have picked, until it wilts. */
  private readonly picked = new Map<string, string>();

  constructor(room: HazardRoom) {
    this.room = room;
    this.map = new HazardMap(room.rules().zones);
  }

  /** Takes the zones afresh, once the room has its data. */
  start(): void {
    this.map = new HazardMap(this.room.rules().zones);
  }

  /** Some seconds pass for everybody. */
  tick(seconds: number, now: number): void {
    const rules = this.room.rules();
    if (rules.zones.length === 0) return;
    this.wilt(rules);
    for (const seat of this.room.seats()) this.pass(seat, rules, seconds, now);
  }

  /** Whether a player is out in the cold, whatever they have on against it. */
  isCold(seat: Seat): boolean {
    if (seat.inside && !onSeaMap(seat.inside)) return false;
    const { x, z } = this.room.where(seat);
    return this.map.at(x, z, seat.aboard !== undefined)?.kind === 'cold';
  }

  /** Why nobody may cast from where a player stands, if they are out in something. */
  noCast(seat: Seat): string | undefined {
    const rules = this.room.rules();
    const zone = this.zoneOf(seat, rules);
    return zone && rules.kinds[zone.kind].noCast;
  }

  /**
   * Where somebody would wake who had stayed at a spot without the gear for it, or
   * nothing if they may be there. For whoever comes back after a break: to begin the
   * seconds afresh by going away for a moment would be as good as a coat.
   */
  wakesFrom(seat: Seat, { x, z }: { x: number; z: number }, afloat: boolean) {
    const rules = this.room.rules();
    const zone = this.map.at(x, z, afloat);
    if (!zone || !asksMore(rules, (id) => this.has(seat, id), zone)) return undefined;
    const from = zone.under ?? { x, z };
    const away = (spot: { x: number; z: number }): number =>
      Math.hypot(spot.x - from.x, spot.z - from.z);
    return [...rules.wakes].sort((a, b) => away(a) - away(b))[0];
  }

  /** Something warm in their hands: their seconds begin again. */
  warm(seat: Seat): void {
    this.out.delete(seat.id);
  }

  left(id: string): void {
    this.out.delete(id);
    this.told.delete(id);
    this.worn.delete(id);
    this.missed.delete(id);
    this.picked.delete(id);
  }

  /** Back after a drop: whoever was knocked out meanwhile is told where they are, and why. */
  returned(seat: Seat): void {
    const kind = this.missed.get(seat.id);
    this.missed.delete(seat.id);
    if (!kind) return;
    this.room.putAshore(seat, { ...seat.placed });
    this.room.send(seat, { type: 'out', kind });
  }

  receive(seat: Seat, raw: unknown): void {
    const request = readHazardRequest(raw);
    if (!request) return;
    const problem =
      request.type === 'buy'
        ? this.buy(seat, request.gear)
        : request.type === 'pick'
          ? this.pick(seat, request.gear)
          : this.wear(seat, request.gear);
    if (problem) this.room.send(seat, { type: 'refused', problem });
  }

  /** The zone a player is in that asks more than they have. */
  private zoneOf(seat: Seat, rules: HazardRules) {
    // Halls and the grotto are not on the sea's map, and what lies there is something else.
    if (seat.inside && !onSeaMap(seat.inside)) return undefined;
    const { x, z } = this.room.where(seat);
    const zone = this.map.at(x, z, seat.aboard !== undefined);
    if (!zone || this.room.eased(zone) || this.room.inFight(seat)) return undefined;
    return asksMore(rules, (id) => this.has(seat, id), zone) ? zone : undefined;
  }

  private pass(seat: Seat, rules: HazardRules, seconds: number, now: number): void {
    const zone = this.zoneOf(seat, rules);
    const before = this.out.get(seat.id);
    if (zone && !before) this.tellOfLine(seat, zone, now);
    const kind = zone?.kind ?? before?.kind;
    if (kind) {
      const endures = endured(rules, before?.seconds ?? 0, seconds, zone !== undefined);
      if (zone && endures >= rules.holdsOut) {
        this.knockOut(seat, zone, rules);
        return;
      }
      if (zone || endures > 0) this.out.set(seat.id, { kind, seconds: endures });
      else this.out.delete(seat.id);
      this.show(seat, ailing(kind, ailStep(rules, endures, zone !== undefined)));
    } else this.show(seat, 0);
    this.dress(seat, rules);
  }

  private tellOfLine(
    seat: Seat,
    { kind, grade }: { kind: HazardKind; grade: number },
    now: number,
  ): void {
    const last = this.told.get(seat.id);
    if (last !== undefined && now - last < TELLS_AGAIN) return;
    this.told.set(seat.id, now);
    this.room.send(seat, { type: 'line', kind, grade });
  }

  /** They wake at the nearest shrine, with everything but the line that was out. */
  private knockOut(seat: Seat, { kind, under }: HazardZone, { wakes }: HazardRules): void {
    this.out.delete(seat.id);
    this.told.delete(seat.id);
    this.show(seat, 0);
    // A room lies far off the chart: what counts is the place it is under.
    const { x, z } = under ?? this.room.where(seat);
    const from = (spot: { x: number; z: number }): number => Math.hypot(spot.x - x, spot.z - z);
    const nearest = [...wakes].sort((a, b) => from(a) - from(b))[0];
    if (!nearest) return;
    // The spots by one shrine lie close together: the emptiest of them.
    const crowd = (spot: { x: number; z: number }): number =>
      [...this.room.seats()].filter(
        (one) =>
          one !== seat &&
          !one.aboard &&
          Math.hypot(one.placed.x - spot.x, one.placed.z - spot.z) < APART,
      ).length;
    const [free = nearest] = wakes
      .filter((spot) => Math.hypot(spot.x - nearest.x, spot.z - nearest.z) < 12)
      .sort((a, b) => crowd(a) - crowd(b));
    this.room.putAshore(seat, free);
    if (this.room.isAway(seat)) this.missed.set(seat.id, kind);
    else this.room.send(seat, { type: 'out', kind });
  }

  private show(seat: Seat, ails: number): void {
    const player = this.room.player(seat);
    if (player && player.ails !== ails) player.ails = ails;
  }

  /** What a player has on over their clothes: whatever they own against where they are, or what they chose to wear. */
  private dress(seat: Seat, rules: HazardRules): void {
    const { x, z } = this.room.where(seat);
    const zone = seat.inside && !onSeaMap(seat.inside) ? undefined : this.map.at(x, z);
    const needed = zone && bestGear(rules, (id) => this.has(seat, id), zone.kind)?.id;
    // A sprig stays behind the ear until it wilts, unless something is put on over it.
    const suit = needed ?? this.worn.get(seat.id) ?? this.picked.get(seat.id) ?? '';
    const player = this.room.player(seat);
    if (player && player.suit !== suit) player.suit = suit;
  }

  /** Whether a player has some gear: for good, or picked and not yet wilted. */
  private has(seat: Seat, id: string): boolean {
    return seat.bag.ownsMade('key', id) || this.picked.get(seat.id) === id;
  }

  /** What was picked is gone with its last hour, wherever its player stands. They have their seconds, like anybody. */
  private wilt(rules: HazardRules): void {
    if (this.picked.size === 0) return;
    const hour = this.room.hour();
    for (const seat of this.room.seats()) {
      const id = this.picked.get(seat.id);
      const times = rules.gear.find((one) => one.id === id)?.picked;
      if (!id || (times && inBloom(times, hour))) continue;
      this.picked.delete(seat.id);
      this.room.send(seat, { type: 'wilted', gear: id });
    }
  }

  private pick(seat: Seat, id: string): HazardProblem | undefined {
    const rules = this.room.rules();
    const { x, z } = this.room.where(seat);
    const gear = pickedAt(rules, x, z, SLACK);
    if (!gear?.picked || gear.id !== id) return 'away';
    const { spots, reach } = gear.picked;
    // On their own feet, and out of doors.
    if (!spots.some((spot) => this.room.stands(seat, spot, reach + SLACK))) return 'away';
    if (this.has(seat, id)) return 'owned';
    if (!inBloom(gear.picked, this.room.hour())) return 'shut';
    this.give(seat, id);
    return undefined;
  }

  /** Something that grows is behind their ear from now on. */
  give(seat: Seat, id: string): void {
    this.picked.set(seat.id, id);
    this.room.send(seat, { type: 'picked', gear: id });
    this.dress(seat, this.room.rules());
  }

  private buy(seat: Seat, id: string): HazardProblem | undefined {
    const { gear, shops } = this.room.rules();
    const ware = gear.find((one) => one.id === id);
    const shop = shops.find(
      (one) => one.sells.includes(id) && this.room.stands(seat, one, one.reach + SLACK),
    );
    if (!ware) return 'unknown';
    if (this.room.isTrading(seat)) return 'trading';
    if (!shop) return 'away';
    if (seat.bag.ownsMade('key', id)) return 'owned';
    if (!seat.bag.buyKey(id, ware.price)) return 'coins';
    this.room.write(seat, async (store, who) => {
      await store.buyItem(who, 'key', id, ware.price);
    });
    this.room.send(seat, { type: 'bought', gear: id });
    this.room.sendBag(seat);
    return undefined;
  }

  private wear(seat: Seat, id: string | null): HazardProblem | undefined {
    if (id === null) this.worn.delete(seat.id);
    else if (!seat.bag.ownsMade('key', id)) return 'unknown';
    else this.worn.set(seat.id, id);
    this.dress(seat, this.room.rules());
    return undefined;
  }
}
