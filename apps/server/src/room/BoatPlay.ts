import { type ArchesRules, BOAT_ACT_RULES, type Boat, RACES } from '@fishly/content';
import {
  actOf,
  doesHelp,
  homeInOrder,
  isRaceOver,
  type PlayMessage,
  type PlayProblem,
  type Pose,
  type QuestRecord,
  type RaceView,
  type Racing,
  ROOM,
  racedOn,
  racesRecord,
  readPlayRequest,
  readRaces,
  readSails,
  type Sails,
  sailsRecord,
  startsOf,
} from '@fishly/shared';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';

export const PLAY_TICK_MS = 250;

export interface PlayRoom {
  /** Seconds on a clock that only goes forward. */
  now(): number;
  /** The colours of their sails changed, or their boat has done its act: everybody sees it. */
  showSails(seat: Seat): void;
  acted(seat: Seat): void;
}

interface Sailor extends Sails {
  /** When the act may be done again. */
  restedAt: number;
  /** When an act of theirs last helped. */
  helpedAt?: number;
  sailed: number;
  won: number;
  gust?: number;
}

interface Help {
  x: number;
  z: number;
  radius: number;
  wait: number;
  until: number;
}

type Race =
  | { state: 'gathers'; ready: string[]; since: number }
  | { state: 'runs'; call: number; racers: Racing[] };

/**
 * Boats with character: the act of each, the colours of a sail, and races side by side
 * through the Whistling Arches. The room times a race from where it has the boats, as it
 * times a run (`Arches.ts`); a race pays nothing, costs nothing and changes no best time,
 * since a gust has part in it.
 */
export class BoatPlay {
  private readonly room: Around;
  private readonly host: PlayRoom;
  private readonly sailors = new Map<string, Sailor>();
  private helps: Help[] = [];
  private race: Race | undefined;

  constructor(room: Around, host: PlayRoom) {
    this.room = room;
    this.host = host;
  }

  private get rules(): ArchesRules {
    return this.room.content.arches;
  }

  arrived(seat: Seat, quests: readonly QuestRecord[] = []): void {
    this.sailors.set(seat.id, { ...readSails(quests), ...readRaces(quests), restedAt: 0 });
    this.greet(seat);
  }

  greet(seat: Seat): void {
    const sailor = this.sailors.get(seat.id);
    if (!sailor) return;
    this.tellSails(seat, sailor);
    this.tell(seat, { type: 'races', sailed: sailor.sailed, won: sailor.won });
    if (this.isIn(seat.id)) this.tell(seat, { type: 'race', race: this.view() });
  }

  left(seat: Seat): void {
    this.stop(seat);
    this.sailors.delete(seat.id);
  }

  /** The coat that a player's sails wear, or empty. */
  sailOf(seatId: string): string {
    return this.sailors.get(seatId)?.worn ?? '';
  }

  // ---------------------------------------------------------------- what is asked

  receive(seat: Seat, raw: unknown): void {
    const request = readPlayRequest(raw);
    const sailor = this.sailors.get(seat.id);
    if (!request || !sailor) return;
    let problem: PlayProblem | undefined;
    if (request.type === 'act') problem = this.act(seat, sailor);
    else if (request.type === 'coat') problem = this.dye(seat, sailor, request.coat);
    else if (request.type === 'gust') problem = this.blow(seat, sailor);
    else if (request.ready) problem = this.ready(seat);
    else this.stop(seat);
    if (problem) this.tell(seat, { type: 'refused', problem });
  }

  private helmsBoat(seat: Seat): Boat | undefined {
    return this.room.isAtHelm(seat) ? this.room.fleet.of(seat.id)?.boat : undefined;
  }

  private act(seat: Seat, sailor: Sailor): PlayProblem | undefined {
    const boat = this.helmsBoat(seat);
    const act = boat && actOf(boat.id);
    if (!act) return 'helm';
    const now = this.host.now();
    if (now < sailor.restedAt) return 'rests';
    if (this.room.inFight(seat)) return 'fight';
    const { rests } = BOAT_ACT_RULES;
    sailor.restedAt = now + rests;
    this.host.acted(seat);
    const helps = doesHelp(act, now, sailor.helpedAt);
    if (act.helps && helps) {
      sailor.helpedAt = now;
      const { x, z } = seat.placed;
      const { radius, wait, seconds } = act.helps;
      this.helps = this.helps.filter(({ until }) => until > now);
      this.helps.push({ x, z, radius, wait, until: now + seconds });
    }
    this.tell(seat, { type: 'did', rests, ...(helps && { helps }) });
    return undefined;
  }

  /** What the wait for a bite is multiplied by where somebody's boat has done something that fish come to look at. Two are as one. */
  waitAt(x: number, z: number): number {
    const now = this.host.now();
    const near = this.helps.filter(
      (one) => one.until > now && Math.hypot(one.x - x, one.z - z) <= one.radius,
    );
    return Math.min(1, ...near.map(({ wait }) => wait));
  }

  private dye(seat: Seat, sailor: Sailor, coat: string | null): PlayProblem | undefined {
    if (coat !== null && !sailor.known.includes(coat)) {
      // Held out to it: the fish is only shown, and stays where it is.
      if (!seat.bag.hasCoat(coat)) return 'coat';
      sailor.known.push(coat);
    }
    sailor.worn = coat ?? '';
    const record = sailsRecord(sailor);
    this.room.write(seat, (store, who) => store.setQuest(who, record));
    this.tellSails(seat, sailor);
    this.host.showSails(seat);
    return undefined;
  }

  // ---------------------------------------------------------------- races

  private get place(): { x: number; z: number } {
    const { arches } = this.rules;
    const middle = arches[1];
    return { x: middle ? (middle.left + middle.right) / 2 : 0, z: middle?.z ?? 0 };
  }

  private isIn(id: string): boolean {
    const { race } = this;
    if (race?.state === 'gathers') return race.ready.includes(id);
    return race?.racers.some((one) => one.id === id && !one.out) === true;
  }

  /** Whether a boat is in a race that has been called: nothing it does then counts for a best time. */
  isRacing(id: string): boolean {
    return this.race?.state === 'runs' && this.isIn(id);
  }

  private ready(seat: Seat): PlayProblem | undefined {
    if (!this.helmsBoat(seat)) return 'helm';
    if (this.race?.state === 'runs') return 'racing';
    const { x, z } = this.place;
    if (Math.hypot(seat.placed.x - x, seat.placed.z - z) > RACES.reach) return 'away';
    if (this.isIn(seat.id)) return undefined;
    const race = this.race ?? { state: 'gathers', ready: [], since: 0 };
    if (race.ready.length >= RACES.most) return 'full';
    race.ready.push(seat.id);
    race.since = this.host.now();
    this.race = race;
    this.tellRace();
    return undefined;
  }

  /** They left the helm, their boat was put away, or they would rather not. */
  stop(seat: Seat): void {
    const { race } = this;
    if (!race || !this.isIn(seat.id)) return;
    if (race.state === 'gathers') {
      race.ready = race.ready.filter((id) => id !== seat.id);
      if (race.ready.length === 0) this.race = undefined;
    } else
      race.racers = race.racers.map((one) => (one.id === seat.id ? { ...one, out: true } : one));
    this.tell(seat, { type: 'race', race: null });
    this.tellRace();
    this.finish();
  }

  private blow(seat: Seat, sailor: Sailor): PlayProblem | undefined {
    const { race } = this;
    const now = this.host.now();
    const racer = race?.state === 'runs' && race.racers.find(({ id }) => id === seat.id);
    if (!racer || !racer.run || racer.gusted !== undefined) return 'gust';
    racer.gusted = now;
    sailor.gust = now + RACES.gust.seconds;
    this.tell(seat, { type: 'gust', seconds: RACES.gust.seconds });
    return undefined;
  }

  /** Metres a second that a boat may make over its own speed now, if it is in its gust. */
  gustOf(id: string): number {
    const until = this.sailors.get(id)?.gust ?? 0;
    // The page began it a moment later than the room, and so ends it later.
    return this.isRacing(id) && this.host.now() < until + 0.5 ? RACES.gust.more : 0;
  }

  /** A player's own boat has gone from one place to another between two moments, in seconds. */
  moved(seat: Seat, boat: Boat, from: Pose, to: Pose, before: number, now: number): void {
    const { race } = this;
    if (race?.state !== 'runs') return;
    const at = race.racers.findIndex(({ id }) => id === seat.id);
    const racer = race.racers[at];
    if (!racer || racer.out) return;
    if (racer.boat !== boat.id) {
      this.stop(seat);
      return;
    }
    const step = racedOn(
      this.rules,
      racer,
      { x: from.x, z: from.z, at: Math.max(before, now - PLAY_TICK_MS / 1000) - race.call },
      { x: to.x, z: to.z, at: now - race.call },
    );
    race.racers[at] = step.racer;
    if (step.early) this.tell(seat, { type: 'early', left: racer.after - (now - race.call) });
    if (step.gate !== undefined) this.tellRace();
    if (step.racer.home !== undefined) this.finish();
  }

  /** A few times a second: calls a race once enough are ready, and ends one that is over. */
  tick(): void {
    const { race } = this;
    if (!race) return;
    const now = this.host.now();
    if (race.state === 'runs') {
      this.finish();
      return;
    }
    for (const id of race.ready) {
      const seat = this.room.seat(id);
      const { x, z } = this.place;
      const isHere =
        seat &&
        this.helmsBoat(seat) &&
        Math.hypot(seat.placed.x - x, seat.placed.z - z) <= RACES.reach + 10;
      if (isHere) continue;
      if (seat) this.stop(seat);
      else race.ready = race.ready.filter((one) => one !== id);
      return;
    }
    if (race.ready.length < RACES.least || now < race.since + RACES.waits) return;
    this.call(race.ready, now);
  }

  private call(ready: readonly string[], now: number): void {
    const crews = ready.flatMap((id) => {
      const seat = this.room.seat(id);
      const boat = seat && this.helmsBoat(seat);
      return seat && boat ? [{ id, boat: boat.id, name: this.room.player(id)?.name ?? '' }] : [];
    });
    const starts = startsOf(
      this.rules,
      crews.map(({ boat }) => boat),
    );
    const racers = crews.map((one, i): Racing => ({ ...one, after: starts[i] ?? 0 }));
    this.race = { state: 'runs', call: now + RACES.counts, racers };
    this.tellRace();
  }

  private finish(): void {
    const { race } = this;
    if (race?.state !== 'runs' || !isRaceOver(race.racers, this.host.now() - race.call)) return;
    this.race = undefined;
    const order = homeInOrder(race.racers);
    const home = order.map(({ id, name, boat, home: at = 0 }) => ({ id, name, boat, seconds: at }));
    for (const { id, out } of race.racers) {
      const seat = this.room.seat(id);
      const sailor = this.sailors.get(id);
      if (!seat || !sailor || out) continue;
      const place = order.findIndex((one) => one.id === id);
      // Alone at the end nobody has won anything of anybody.
      if (place >= 0 && order.length > 1) {
        sailor.sailed++;
        if (place === 0) sailor.won++;
        const record = racesRecord(sailor);
        this.room.write(seat, (store, who) => store.setQuest(who, record));
      }
      delete sailor.gust;
      const { sailed, won } = sailor;
      this.tell(seat, { type: 'raced', home, place: place < 0 ? null : place + 1, sailed, won });
    }
  }

  // ---------------------------------------------------------------- telling

  private view(): RaceView | null {
    const { race } = this;
    if (!race) return null;
    const now = this.host.now();
    if (race.state === 'gathers') {
      const racers = race.ready.map((id) => ({
        id,
        name: this.room.player(id)?.name ?? '',
        boat: this.room.fleet.of(id)?.boat.id ?? '',
        after: 0,
        gate: 0,
      }));
      const call = race.since + RACES.waits - now;
      return {
        state: 'gathers',
        racers,
        ...(racers.length >= RACES.least && { call: Math.round(call * 1000) }),
      };
    }
    return {
      state: 'runs',
      racers: race.racers.flatMap(({ id, name, boat, after, run, home, out }) =>
        out
          ? []
          : [{ id, name, boat, after, gate: run?.next ?? 0, ...(home !== undefined && { home }) }],
      ),
      call: Math.round((race.call - now) * 1000),
    };
  }

  private tellRace(): void {
    const { race } = this;
    if (!race) return;
    const ids = race.state === 'gathers' ? race.ready : race.racers.map(({ id }) => id);
    const view = this.view();
    for (const id of ids) {
      const seat = this.room.seat(id);
      if (seat && this.isIn(id)) this.tell(seat, { type: 'race', race: view });
    }
  }

  private tellSails(seat: Seat, { known, worn }: Sails): void {
    this.tell(seat, { type: 'sails', known: [...known], worn });
  }

  private tell(seat: Seat, message: PlayMessage): void {
    this.room.send(seat, ROOM.play, message);
  }
}
