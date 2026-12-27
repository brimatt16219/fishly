import type { Hunt, HuntRules, Weather } from '@fishly/content';
import type { Sighting } from './messages.ts';
import { ROTAS, type Rota, turnAt } from './rota.ts';

/**
 * What brings the great fish of one sea: the rota of the clock, a meter that
 * catches fill, a weather, something done so often, or a call. Every way is
 * certain and can be read on the notice board. One that is due while there is
 * no room for it waits. A room that empties forgets all but the clock.
 */

/** One that is due. */
export interface Due {
  hunt: Hunt;
  /** This visit, and no other: it is paid for once. */
  visit: string;
  /** Seconds until it comes up. Below 0 it has been there for so long: a room has opened in the middle. */
  comes: number;
  /** Which of its visits this is. */
  turn: number;
}

interface Waiting {
  hunt: Hunt;
  visit: string;
  /** Milliseconds since 1970 at which it comes, and after which there is no point any more. */
  comes: number;
  until: number;
  turn: number;
  /** Asked for by a developer: it waits for no quiet moment. */
  isForced?: true;
}

/** A player who landed nothing in its waters for so many seconds no longer counts for a meter. */
const COUNTED = 300;
/** Of a meter, one player's catches fill at most so many a minute. */
const A_MINUTE = 2;
/** The clock's own news is at least so many seconds before and after that of any other that the whole sea hears of. */
const APART = 100;

export class HuntCalls {
  private readonly rules: HuntRules;
  private readonly name: () => string;
  /** The turn of each rota that was last given. */
  private readonly given = new Map<Rota, string>();
  private waiting: Waiting[] = [];
  /** How full each meter is, and how often each deed was done. */
  private readonly turns = new Map<string, number>();
  private readonly full = new Map<string, number>();
  private readonly done = new Map<string, number>();
  /** Milliseconds until which one rests after it was here. */
  private readonly rests = new Map<string, number>();
  private readonly fished = new Map<string, Map<string, number[]>>();
  private weather: Weather | undefined;

  private readonly keepsTime: boolean;

  /** `name` gives a name that no other visit has. With `keepsTime` false the clock brings none. */
  constructor(rules: HuntRules, name: () => string, keepsTime = true) {
    this.rules = rules;
    this.name = name;
    this.keepsTime = keepsTime;
  }

  /** Counts the visits of one that no clock brings. */
  private turnOf({ id }: Hunt): number {
    const turn = this.turns.get(id) ?? 0;
    this.turns.set(id, turn + 1);
    return turn;
  }

  private queue(hunt: Hunt, now: number): void {
    if (this.waiting.some((one) => one.hunt === hunt)) return;
    const comes = now + this.rules.clock.notice * 1000;
    const until = Number.POSITIVE_INFINITY;
    this.waiting.push({ hunt, visit: this.name(), comes, until, turn: this.turnOf(hunt) });
  }

  private isResting(hunt: Hunt, now: number): boolean {
    return now < (this.rests.get(hunt.id) ?? 0);
  }

  /** Somebody landed a fish in some area's waters. */
  caught(player: string, area: string, now: number, counts = 1): void {
    for (const hunt of this.rules.hunts) {
      const { begins } = hunt;
      if (begins.by !== 'meter' || hunt.area !== area || this.isHere(hunt)) continue;
      if (this.isResting(hunt, now)) continue;
      const all = this.fished.get(hunt.id) ?? new Map<string, number[]>();
      this.fished.set(hunt.id, all);
      const own = (all.get(player) ?? []).filter((at) => now - at < COUNTED * 1000);
      all.set(player, own);
      const lately = own.filter((at) => now - at < 60_000).length;
      own.push(now);
      if (lately >= A_MINUTE) continue;
      let others = 0;
      for (const [id, times] of all) {
        if (id !== player && now - (times.at(-1) ?? 0) < COUNTED * 1000) others++;
      }
      const share =
        (this.full.get(hunt.id) ?? 0) + counts / (begins.catches + begins.eachMore * others);
      this.full.set(hunt.id, share);
      if (share < 1 - 1e-6) continue;
      this.full.set(hunt.id, 0);
      this.queue(hunt, now);
    }
  }

  /** The weather over the sea now. */
  sky(weather: Weather, now: number): void {
    if (weather === this.weather) return;
    this.weather = weather;
    for (const hunt of this.rules.hunts) {
      const { begins } = hunt;
      if (begins.by !== 'weather' || begins.weather !== weather) continue;
      if (!this.isResting(hunt, now) && !this.isHere(hunt)) this.queue(hunt, now);
    }
  }

  /** Somebody did something that may bring one. */
  deed(deed: string, now: number): void {
    for (const hunt of this.rules.hunts) {
      const { begins } = hunt;
      if (begins.by !== 'deed' || begins.deed !== deed || this.isHere(hunt)) continue;
      const done = (this.done.get(hunt.id) ?? 0) + 1;
      this.done.set(hunt.id, done % begins.times);
      if (done >= begins.times) this.queue(hunt, now);
    }
  }

  /** Whether one may be called now, and then it is. The room takes the price. */
  mayCall(id: string, now: number): boolean {
    const hunt = this.rules.hunts.find((one) => one.id === id);
    return hunt?.begins.by === 'call' && !this.isResting(hunt, now) && !this.isHere(hunt);
  }

  call(id: string, now: number): boolean {
    const hunt = this.rules.hunts.find((one) => one.id === id);
    if (!hunt || !this.mayCall(id, now)) return false;
    this.queue(hunt, now);
    return true;
  }

  /** Development: one comes at once, whatever brings it. `odd-guest 2` is its visit of that number. */
  force(what: string, now: number, within = 0): boolean {
    const [id, turn] = what.split(' ');
    const hunt = this.rules.hunts.find((one) => one.id === id);
    if (!hunt) return false;
    this.waiting = this.waiting.filter((one) => one.hunt !== hunt);
    const comes = now + within * 1000;
    this.waiting.push({
      hunt,
      visit: this.name(),
      comes,
      until: Number.POSITIVE_INFINITY,
      turn: turn === undefined ? this.turnOf(hunt) : Math.max(0, Math.floor(Number(turn)) || 0),
      isForced: true,
    });
    return true;
  }

  private readonly here = new Set<Hunt>();
  private isHere(hunt: Hunt): boolean {
    return this.here.has(hunt) || this.waiting.some((one) => one.hunt === hunt);
  }

  /** One of those that were due has gone. It got away, or not: a meter starts part full after that. */
  gone(hunt: Hunt, won: boolean, now: number): void {
    this.here.delete(hunt);
    const { begins } = hunt;
    if (begins.by === 'meter' && !won) this.full.set(hunt.id, 1 / 3);
    if (begins.by === 'meter' && begins.rest) {
      this.rests.set(hunt.id, now + begins.rest * 60_000);
    }
    if (begins.by === 'weather' || begins.by === 'call') {
      this.rests.set(hunt.id, now + begins.rest * 60_000);
    }
  }

  /**
   * Those to be told of now. `free` says whether there is room for one: it is asked
   * again the next time if there is not. Each is given once.
   */
  due(now: number, free: (hunt: Hunt) => boolean): Due[] {
    for (const rota of this.keepsTime ? ROTAS : []) {
      const turn = turnAt(this.rules, now, 0, rota);
      if (!turn || turn.visit === this.given.get(rota)) continue;
      this.given.set(rota, turn.visit);
      const hunt = this.rules.hunts.find(({ id }) => id === turn.hunt);
      if (hunt) {
        // With less than half of it left there is nothing in it for anybody.
        const until = turn.comes + hunt.stays * 500;
        const { visit, comes, round } = turn;
        if (now < until) this.waiting.push({ hunt, visit, comes, until, turn: round });
      }
    }
    this.waiting = this.waiting.filter(({ until }) => now < until);
    const out: Due[] = [];
    for (const one of [...this.waiting]) {
      if (this.here.has(one.hunt) || !free(one.hunt)) continue;
      const isOfClock = Number.isFinite(one.until);
      if (!isOfClock && !one.isForced && !one.hunt.tells && !this.isQuiet(now)) continue;
      this.waiting.splice(this.waiting.indexOf(one), 1);
      this.here.add(one.hunt);
      // One that had to wait still has its news before it.
      const { notice } = this.rules.clock;
      const comes = isOfClock
        ? (one.comes - now) / 1000
        : Math.max(0, Math.min(notice, (one.comes - now) / 1000));
      out.push({ hunt: one.hunt, visit: one.visit, comes, turn: one.turn });
    }
    return out;
  }

  /** No rota has just had its news, or is about to: the whole sea is not told of two at once. */
  private isQuiet(now: number): boolean {
    if (!this.keepsTime) return true;
    return ROTAS.every((rota) =>
      [0, 1].every((after) => {
        const turn = turnAt(this.rules, now, after, rota);
        return !turn || Math.abs(turn.told - now) >= APART * 1000;
      }),
    );
  }

  /** What the notice board says of those to come: the next of the clock, the meters, and the weathers. */
  sightings(now: number, where: (hunt: Hunt, turn: number) => string, count: number): Sighting[] {
    const turns = (this.keepsTime ? ROTAS : []).flatMap((rota) =>
      Array.from({ length: count + 1 }, (_, after) => turnAt(this.rules, now, after, rota)),
    );
    const list: Sighting[] = turns
      .flatMap((turn) => {
        const hunt = this.rules.hunts.find(({ id }) => id === turn?.hunt);
        if (!turn || !hunt || now > turn.comes + hunt.stays * 1000) return [];
        return [{ where: where(hunt, turn.round), within: Math.round((turn.comes - now) / 1000) }];
      })
      .sort((a, b) => a.within - b.within)
      .slice(0, count);
    for (const hunt of this.rules.hunts) {
      const { begins } = hunt;
      if (this.isHere(hunt)) continue;
      if (begins.by === 'meter') {
        if (this.isResting(hunt, now)) continue;
        const full = Math.round((this.full.get(hunt.id) ?? 0) * 100) / 100;
        list.push({ where: where(hunt, 0), full });
      } else if (begins.by === 'weather' && !this.isResting(hunt, now)) {
        list.push({ where: where(hunt, 0), weather: begins.weather });
      } else if (begins.by === 'deed') {
        const done = this.done.get(hunt.id) ?? 0;
        list.push({ where: where(hunt, 0), full: Math.round((done / begins.times) * 100) / 100 });
      }
    }
    return list;
  }
}
