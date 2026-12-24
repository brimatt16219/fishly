import type { Rain, RainId, TempleRules, TempleSpot } from '@fishly/content';
import {
  allBack,
  dialsRight,
  markAt,
  newQuest,
  newTemple,
  platesRead,
  type QuestRecord,
  type Rains,
  ROOM,
  readRains,
  readTempleRequest,
  strike,
  TEMPLE_RECORD,
  type TempleAnswers,
  type TempleMessage,
  type TempleProblem,
  type TempleRequest,
  type TempleState,
  templeAnswers,
  threadsRight,
  tiltThread,
  tread,
  wheelWater,
  writeRains,
} from '@fishly/shared';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';

/** How much farther than its page thinks a player may be from a thing, in metres. */
const REACH_SLACK = 0.6;

export interface TempleWorld {
  /** The room of an inside that somebody is in, by its id. */
  roomOf(seat: Seat): string | undefined;
  /** Sets somebody down in the same room. */
  put(seat: Seat, spot: TempleSpot & { facing: number }): void;
  /** For how many seconds they have kept still. */
  still(seat: Seat): number;
  /** Saves the record with what lay in a room, and hands that over. Gives the coins they got. */
  pay(seat: Seat, record: QuestRecord, prize: Rain['prize']): number;
}

/**
 * The temple of Swelter from inside, as the room keeps it (`packages/shared/src/temple.ts`).
 * How its rooms stand is each player's own: two in one room see each other, and each hears
 * other stones ring. Only the rains that are back are saved. A trick half done begins again
 * with the next visit, which costs a minute.
 */
export class Temple {
  private readonly room: Around;
  private readonly world: TempleWorld;
  private readonly rains = new Map<string, Rains>();
  private readonly drawn = new Map<string, TempleAnswers>();
  private readonly states = new Map<string, TempleState>();
  /** The room each player was last seen in. */
  private readonly within = new Map<string, string | undefined>();

  constructor(room: Around, world: TempleWorld) {
    this.room = room;
    this.world = world;
  }

  private get rules(): TempleRules {
    return this.room.content.temple;
  }

  arrived(seat: Seat, quests: readonly QuestRecord[] = []): void {
    const kept = quests.find(({ quest }) => quest === TEMPLE_RECORD);
    this.rains.set(seat.id, readRains(kept?.found ?? []));
    this.greet(seat);
  }

  /** Tells a page how things stand, on joining and after a dropped connection. */
  greet(seat: Seat): void {
    this.tell(seat, { type: 'rains', ...this.of(seat) });
    this.show(seat);
  }

  gone(seat: Seat): void {
    for (const map of [this.rains, this.drawn, this.states, this.within]) map.delete(seat.id);
  }

  private of({ id }: Pick<Seat, 'id'>): Rains {
    return this.rains.get(id) ?? { back: [], wheel: null };
  }

  /** The rains a player has let back in. */
  back(seat: Pick<Seat, 'id'>): readonly RainId[] {
    return this.of(seat).back;
  }

  /** What water the cistern is for a player: what their wheel stands at. */
  water<W extends { area: string; habitat: string }>(id: string, water: W): W {
    return wheelWater(this.rules, water, this.rains.get(id)?.wheel);
  }

  private answers(seat: Seat): TempleAnswers {
    const drawn = this.drawn.get(seat.id) ?? templeAnswers(this.rules, seat.quests.owner);
    this.drawn.set(seat.id, drawn);
    return drawn;
  }

  private state(seat: Seat): TempleState {
    const state = this.states.get(seat.id) ?? newTemple(this.rules, this.answers(seat));
    this.states.set(seat.id, state);
    return state;
  }

  /** The rain that is still shut up in the room somebody is in. */
  private shutIn(seat: Seat): Rain | undefined {
    const room = this.world.roomOf(seat);
    const rain = this.rules.rains.find((one) => one.room === room);
    return rain && !this.of(seat).back.includes(rain.id) ? rain : undefined;
  }

  /** Whenever somebody has moved, and once a second for those who do not. */
  moved(seat: Seat): void {
    const room = this.world.roomOf(seat);
    if (this.within.get(seat.id) !== room) {
      const left = this.rules.rains.find((one) => one.room === this.within.get(seat.id));
      this.within.set(seat.id, room);
      // Whoever goes out leaves it as it was at first.
      if (left) this.states.delete(seat.id);
      this.show(seat);
    }
    const rain = this.shutIn(seat);
    if (!rain || this.room.isTrading(seat)) return;
    if (rain.id === 'drizzle') this.step(seat, rain);
    if (rain.id === 'dry') this.wait(seat, rain);
  }

  private step(seat: Seat, rain: Rain): void {
    const { x, z } = seat.placed;
    const came = tread(this.rules, this.answers(seat), this.state(seat), x, z);
    if (came === 'over') this.open(seat, rain);
    else if (came === 'on') this.show(seat);
    else if (came === 'rang') {
      this.show(seat, true);
      this.world.put(seat, this.rules.drizzle.back);
    }
  }

  private wait(seat: Seat, rain: Rain): void {
    const { dry } = this.rules;
    if (!this.room.stands(seat, dry, dry.reach)) return;
    if (this.world.still(seat) >= dry.seconds) this.open(seat, rain);
  }

  receive(seat: Seat, raw: unknown): void {
    const request = readTempleRequest(raw);
    if (!request) return;
    const problem = this.touch(seat, request);
    if (problem) this.tell(seat, { type: 'refused', problem });
  }

  private touch(seat: Seat, request: TempleRequest): TempleProblem | undefined {
    if (this.room.isTrading(seat)) return 'trading';
    if (seat.host.busy || this.room.isHeld(seat)) return 'busy';
    if (request.type === 'wheel') return this.turn(seat, request.rain);
    const { downpour, steam, dew } = this.rules;
    const spot = {
      chain: () => downpour.chain,
      stone: (at: number) => downpour.stones[at],
      vent: (at: number) => steam.vents[at],
      dial: (at: number) => steam.dials[at],
      thread: (at: number) => dew.pegs[at],
    }[request.type](request.type === 'chain' ? 0 : request.at);
    if (!spot || !this.room.stands(seat, spot, this.rules.reach + REACH_SLACK)) return 'away';
    const rain = this.shutIn(seat);
    // It stays as it was left once it is done.
    if (!rain) return undefined;
    const [state, answers] = [this.state(seat), this.answers(seat)];
    switch (request.type) {
      case 'chain':
        state.level = Math.max(0, Math.min(downpour.marks, state.level + (request.up ? 1 : -1)));
        break;
      case 'stone': {
        const came = strike(answers, state, request.at);
        this.show(seat, came === 'wrong');
        if (came === 'done') this.open(seat, rain);
        return undefined;
      }
      case 'vent':
        state.open[request.at] = !state.open[request.at];
        break;
      case 'dial':
        state.dials[request.at] = ((state.dials[request.at] ?? 0) + 1) % this.rules.figures.length;
        break;
      case 'thread':
        tiltThread(state, request.at);
        break;
    }
    this.show(seat);
    const isDone =
      request.type === 'dial'
        ? dialsRight(answers, state)
        : request.type === 'thread' && threadsRight(answers, state);
    if (isDone) this.open(seat, rain);
    return undefined;
  }

  private turn(seat: Seat, to: RainId): TempleProblem | undefined {
    const { wheel } = this.rules;
    if (!this.room.stands(seat, wheel, wheel.reach + REACH_SLACK)) return 'away';
    const rains = this.of(seat);
    if (!allBack(rains)) return 'shut';
    if (rains.wheel === to) return undefined;
    this.keep(seat, { ...rains, wheel: to });
    // Written later, when they may have left already.
    const record = this.record(seat);
    this.room.write(seat, (store, who) => store.setQuest(who, record));
    return undefined;
  }

  private keep(seat: Seat, rains: Rains): void {
    this.rains.set(seat.id, rains);
    this.tell(seat, { type: 'rains', back: [...rains.back], wheel: rains.wheel });
  }

  private record(seat: Seat): QuestRecord {
    const rains = this.of(seat);
    return { ...newQuest(TEMPLE_RECORD), count: rains.back.length, found: writeRains(rains) };
  }

  /** A rain is back, for good. */
  private open(seat: Seat, { id, prize }: Rain): void {
    const { back } = this.of(seat);
    if (back.includes(id)) return;
    const now = readRains([...back, id]);
    this.keep(seat, now);
    const coins = this.world.pay(seat, this.record(seat), prize);
    this.tell(seat, { type: 'back', rain: id, coins, xp: prize.xp });
  }

  /** Development tools: lets so many of them back in, from the left, or shuts them all up again. */
  force(seat: Seat, count: number): void {
    this.keep(seat, readRains(this.rules.rains.slice(0, count).map(({ id }) => id)));
    this.states.delete(seat.id);
    this.show(seat);
  }

  /** What there is to see and hear in the room somebody is in, as far as they have come. */
  private show(seat: Seat, wrong = false): void {
    const rain = this.shutIn(seat);
    if (!rain) return;
    const [state, answers] = [this.state(seat), this.answers(seat)];
    switch (rain.id) {
      case 'drizzle':
        this.tell(seat, {
          type: 'drizzle',
          rings: [...answers.rings],
          rows: state.rows,
          ...(wrong && { rang: true }),
        });
        break;
      case 'downpour':
        this.tell(seat, {
          type: 'downpour',
          level: state.level,
          mark: markAt(answers, state),
          struck: [...state.struck],
          ...(wrong && { wrong: true }),
        });
        break;
      case 'steam':
        this.tell(seat, {
          type: 'steam',
          open: [...state.open],
          reads: platesRead(answers, state),
          dials: [...state.dials],
        });
        break;
      case 'dew':
        this.tell(seat, { type: 'dew', hangs: [...answers.hangs], tilts: [...state.tilts] });
        break;
      case 'dry':
        break;
    }
  }

  private tell(seat: Seat, message: TempleMessage): void {
    this.room.send(seat, ROOM.temple, message);
  }
}
