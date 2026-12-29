import type { AreaId, HomeRules, LostHome, Stray } from '@fishly/content';
import { placeNamed } from '@fishly/content';
import {
  drawStray,
  HOMES_RECORD,
  type HomeMessage,
  type HomeProblem,
  newQuest,
  type QuestRecord,
  ROOM,
  readHomeRequest,
} from '@fishly/shared';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';

/** How much farther than its page thinks a player may be from a hand or a door, in metres. */
const REACH_SLACK = 0.6;

interface Lost {
  /** Which ring of the bell it belongs to. */
  ring: number;
  stray: Stray;
  home: LostHome;
  with: boolean;
  tried: string[];
}

/**
 * Seeing people home in Mistmere Fen: who is lost for whom while the bell
 * rings, whose hand they hold, which doors were wrong, and whose windows are
 * lit. All of it is a player's own but the sight of somebody walking beside them.
 */
export class Homes {
  private readonly room: Around;
  private readonly now: () => number;
  /** Seconds left of the ring, or nothing while the bell is still. */
  private readonly left: () => number | undefined;
  private readonly lost = new Map<string, Lost>();
  /** How many each has seen home in the ring there is or was, and whom they saw last. */
  private readonly runs = new Map<string, { ring: number; count: number }>();
  private readonly last = new Map<string, { stray: string; house: string }>();
  private readonly lit = new Map<string, { home: LostHome; until: number }>();
  private readonly known = new Map<string, { houses: string[]; best: number }>();
  private readonly changed: (seat: Seat) => void;
  private readonly brought: (seat: Seat) => void;
  private ring = 0;

  constructor(
    room: Around,
    now: () => number,
    left: () => number | undefined,
    changed: (seat: Seat) => void,
    brought: (seat: Seat) => void = () => {},
  ) {
    this.room = room;
    this.now = now;
    this.left = left;
    this.changed = changed;
    this.brought = brought;
  }

  private get rules(): HomeRules {
    return this.room.content.homes;
  }

  arrived(seat: Seat, quests: readonly QuestRecord[] = []): void {
    const kept = quests.find(({ quest }) => quest === HOMES_RECORD);
    const houses = (kept?.found ?? []).filter((id) =>
      this.rules.houses.some(({ house }) => house === id),
    );
    this.known.set(seat.id, { houses, best: kept?.count ?? 0 });
    this.greet(seat);
  }

  /** Tells a page how things stand, on joining and after a dropped connection. */
  greet(seat: Seat): void {
    const { houses, best } = this.of(seat);
    this.tell(seat, { type: 'homes', houses: [...houses], best });
    const lost = this.lost.get(seat.id);
    if (lost) this.tellLost(seat, lost);
    for (const [by, one] of this.lost) {
      if (one.with && by !== seat.id) this.tell(seat, { type: 'walks', by, as: one.stray.as });
    }
  }

  gone(seat: Seat): void {
    this.drop(seat.id);
    for (const map of [this.runs, this.last, this.lit, this.known]) map.delete(seat.id);
  }

  private of(seat: Seat): { houses: string[]; best: number } {
    return this.known.get(seat.id) ?? { houses: [], best: 0 };
  }

  /** To how many houses a player has seen somebody home. */
  count(seat: Seat): number {
    return this.of(seat).houses.length;
  }

  /** The bell has been struck. */
  rung(): void {
    this.ring += 1;
    for (const id of [...this.lost.keys()]) this.drop(id);
    this.tick();
  }

  /** Once a second: whoever is in the Fen while it rings has somebody lost to find. */
  tick(): void {
    const left = this.left();
    const now = this.now();
    for (const [id, { until }] of this.lit) if (now >= until) this.lit.delete(id);
    if (left === undefined) {
      for (const [id, { with: wasWith }] of this.lost) {
        const seat = this.room.seat(id);
        this.drop(id);
        if (seat) this.tell(seat, { type: 'gone', wasWith });
      }
      return;
    }
    if (left < this.rules.least) return;
    for (const seat of this.room.seats()) {
      if (!this.lost.has(seat.id) && this.isThere(seat)) this.call(seat);
    }
  }

  private isThere({ placed, inside }: Seat): boolean {
    const { place, within } = this.rules;
    const at = placeNamed(this.room.content.sea, place);
    return !inside && !!at && Math.hypot(at.x - placed.x, at.z - placed.z) <= within;
  }

  private call(seat: Seat): void {
    const drawn = drawStray(
      this.rules,
      this.of(seat).houses,
      this.last.get(seat.id) ?? {},
      Math.random,
    );
    if (!drawn) return;
    const lost: Lost = { ring: this.ring, ...drawn, with: false, tried: [] };
    this.lost.set(seat.id, lost);
    this.last.set(seat.id, { stray: drawn.stray.id, house: drawn.home.house });
    this.tellLost(seat, lost);
  }

  receive(seat: Seat, raw: unknown): void {
    const request = readHomeRequest(raw);
    if (!request) return;
    const problem = this.room.isTrading(seat)
      ? 'trading'
      : request.type === 'hand'
        ? this.take(seat)
        : this.knock(seat, request.house);
    if (problem) this.tell(seat, { type: 'refused', problem });
  }

  private take(seat: Seat): HomeProblem | undefined {
    const lost = this.lost.get(seat.id);
    if (!lost || this.left() === undefined) return 'gone';
    if (!this.room.stands(seat, lost.stray, this.rules.reach.hand + REACH_SLACK)) return 'away';
    if (lost.with) return undefined;
    lost.with = true;
    this.tellLost(seat, lost);
    this.show(seat.id, lost.stray.as);
    return undefined;
  }

  private knock(seat: Seat, house: string): HomeProblem | undefined {
    const lost = this.lost.get(seat.id);
    const home = this.rules.houses.find((one) => one.house === house);
    if (!lost?.with || !home || this.left() === undefined) return 'gone';
    if (!this.room.stands(seat, home, this.rules.reach.door + REACH_SLACK)) return 'away';
    if (home !== lost.home) {
      if (!lost.tried.includes(house)) lost.tried.push(house);
      this.tellLost(seat, lost);
      return undefined;
    }
    this.bring(seat, lost);
    return undefined;
  }

  private bring(seat: Seat, { home, ring }: Lost): void {
    const { seconds } = this.rules.lit;
    this.drop(seat.id);
    this.lit.set(seat.id, { home, until: this.now() + seconds });
    const run = this.runs.get(seat.id);
    const count = run?.ring === ring ? run.count + 1 : 1;
    this.runs.set(seat.id, { ring, count });
    this.tell(seat, { type: 'home', house: home.house, seconds, count });
    this.brought(seat);
    const { houses, best } = this.of(seat);
    if (houses.includes(home.house) && count <= best) return;
    const known = {
      houses: houses.includes(home.house) ? houses : [...houses, home.house],
      best: Math.max(best, count),
    };
    this.known.set(seat.id, known);
    const record = { ...newQuest(HOMES_RECORD), count: known.best, found: known.houses };
    this.room.write(seat, (store, who) => store.setQuest(who, record));
    this.tell(seat, { type: 'homes', houses: [...known.houses], best: known.best });
    this.changed(seat);
  }

  /** What a line thrown to a spot is told of its water, where the light of a player's own house falls on it. */
  light(
    id: string,
    x: number,
    z: number,
  ): { area: AreaId; habitat: string; wait: number } | undefined {
    const lit = this.lit.get(id);
    if (!lit || this.now() >= lit.until) return undefined;
    const { within, area, habitat, wait } = this.rules.lit;
    const { light } = lit.home;
    if (Math.hypot(light.x - x, light.z - z) > within) return undefined;
    return { area, habitat, wait };
  }

  private drop(id: string): void {
    const lost = this.lost.get(id);
    this.lost.delete(id);
    if (lost?.with) this.show(id, null);
  }

  /** Everybody else sees who walks beside a player. */
  private show(by: string, as: Stray['as'] | null): void {
    for (const one of this.room.seats()) {
      if (one.id !== by) this.tell(one, { type: 'walks', by, as });
    }
  }

  private tellLost(seat: Seat, { stray, home, with: isWith, tried }: Lost): void {
    if (!isWith) {
      this.tell(seat, { type: 'lost', stray: stray.id });
      return;
    }
    const says = home.hints[tried.length > 0 ? 1 : 0];
    this.tell(seat, { type: 'with', stray: stray.id, says, tried: [...tried] });
  }

  private tell(seat: Seat, message: HomeMessage): void {
    this.room.send(seat, ROOM.within, message);
  }
}
