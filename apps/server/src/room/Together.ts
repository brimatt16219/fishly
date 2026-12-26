import type { CompanyRules } from '@fishly/content';
import {
  type BallState,
  ballAtRest,
  ballFell,
  ballProblem,
  benchHour,
  inCompany,
  knockBall,
  newQuest,
  planCastle,
  type QuestRecord,
  ROOM,
  readTogetherRequest,
  rightTowers,
  type SeatSpot,
  seatsOf,
  TOGETHER_DEEDS,
  TOGETHER_RECORD,
  type TogetherDeed,
  type TogetherMessage,
  togetherCount,
  togetherOf,
} from '@fishly/shared';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';

/** How much farther than its page thinks somebody may be, in metres. */
const SLACK = 0.6;
/** Seats this near the middle of the late bench are on it. */
const ON_BENCH = 1;
/** The seconds sat in company are saved each time so many have come together. */
const SAVED_EVERY = 15;

export interface TogetherRoom {
  /** Seconds on a clock that only goes forward. */
  now(): number;
  hour(): number;
  draw(): number;
  /** Something was done with somebody, or they have sat for a while: saved, with what it earns. */
  kept(seat: Seat, record: QuestRecord): void;
}

interface Kept {
  seconds: number;
  done: TogetherDeed[];
  /** The castle they were shown and have not built yet. */
  plan?: number[] | undefined;
}

/**
 * What two or more do together (`packages/content/src/together.ts`): the late bench, sitting
 * in company, the two errands, the ball and the castle of sand. Each deed is done once by
 * each player, and brings only a look, a title or a slow raft.
 */
export class Together {
  private readonly room: Around;
  private readonly rules: CompanyRules;
  private readonly host: TogetherRoom;
  private readonly bench: readonly SeatSpot[];
  private readonly people = new Map<string, Kept>();
  /** Seconds that two have sat on the bench, and who; and that two friends have held the rope. */
  private onBench = { who: '', seconds: 0 };
  private onRope = { who: '', seconds: 0 };
  /** Who waved last at each end, and when. */
  private readonly waves: ({ id: string; at: number } | undefined)[] = [undefined, undefined];
  private ball: BallState;
  private best = 0;
  private castle: { towers: number[]; by: string; until: number } | undefined;

  constructor(room: Around, rules: CompanyRules, host: TogetherRoom) {
    this.room = room;
    this.rules = rules;
    this.host = host;
    const { x, z } = rules.bench;
    this.bench = seatsOf(
      room.content.maps.flatMap(({ obstacles }) => obstacles),
      room.content.social.seats,
    ).filter((seat) => Math.hypot(seat.x - x, seat.z - z) < ON_BENCH);
    this.ball = ballAtRest(rules.ball);
  }

  done(seat: Seat): readonly TogetherDeed[] {
    return this.people.get(seat.id)?.done ?? [];
  }

  arrived(seat: Seat, quests: readonly QuestRecord[] = []): void {
    const { seconds, done } = togetherOf(quests);
    this.people.set(seat.id, { seconds, done: [...done] });
    this.greet(seat);
  }

  greet(seat: Seat): void {
    this.sayDone(seat);
    this.send(seat, this.ballNow());
    this.send(seat, this.castleNow());
  }

  left(seat: Seat): void {
    this.people.delete(seat.id);
  }

  // ------------------------------------------------------------ sitting

  /** Once a second. */
  tick(seconds: number): void {
    this.sit(seconds);
    this.hold(seconds);
    if (this.castle && this.host.now() > this.castle.until) {
      this.castle = undefined;
      this.sendAll(this.castleNow());
    }
  }

  private sit(seconds: number): void {
    const resting = new Set(
      this.room.content.social.emotes.filter(({ rests }) => rests).map(({ id }) => id),
    );
    const sitting: { seat: Seat; pose: string; x: number; z: number }[] = [];
    for (const seat of this.room.seats()) {
      const pose = this.room.player(seat.id)?.pose ?? '';
      if (!pose.startsWith('sit') && !resting.has(pose)) continue;
      // Rooms of different players may lie at one spot of the sea's map.
      if (!seat.inside) sitting.push({ seat, pose, x: seat.placed.x, z: seat.placed.z });
    }

    const pair = benchHour(this.rules, this.host.hour())
      ? this.bench.flatMap(({ id }) => sitting.filter(({ pose }) => pose === `sit:${id}`))
      : [];
    const [a, b] = pair;
    const who = a && b ? `${a.seat.id}+${b.seat.id}` : '';
    this.onBench = { who, seconds: who === this.onBench.who ? this.onBench.seconds + seconds : 0 };
    if (a && b && this.onBench.seconds >= this.rules.bench.seconds) {
      this.both(a.seat, b.seat, 'bench');
    }

    const { raft } = this.rules;
    for (const { seat } of inCompany(sitting, raft)) {
      const own = this.people.get(seat.id);
      if (!own || own.done.includes('raft')) continue;
      const before = Math.floor(own.seconds / SAVED_EVERY);
      own.seconds = Math.min(raft.seconds, own.seconds + seconds);
      if (own.seconds >= raft.seconds) this.did(seat, 'raft');
      else if (Math.floor(own.seconds / SAVED_EVERY) > before) {
        this.save(seat, own);
        this.sayDone(seat);
      }
    }
  }

  // ------------------------------------------------------------ errands for two friends

  private at(spot: { x: number; z: number }, reach: number): Seat[] {
    return [...this.room.seats()].filter((seat) => this.room.stands(seat, spot, reach + SLACK));
  }

  /** Two friends of whom one stands at each end. */
  private friendsAt(ends: readonly [Seat[], Seat[]]): [Seat, Seat] | undefined {
    for (const a of ends[0]) {
      const b = ends[1].find((one) => one !== a && this.room.areFriends(a, one));
      if (b) return [a, b];
    }
    return undefined;
  }

  private hold(seconds: number): void {
    const { ends, reach, seconds: needs } = this.rules.errands.rope;
    const pair = this.friendsAt([this.at(ends[0], reach), this.at(ends[1], reach)]);
    const isStill = pair?.every(
      ({ stillSince = 0 }) => performance.now() - stillSince >= seconds * 1000,
    );
    const who = pair && isStill ? `${pair[0].id}+${pair[1].id}` : '';
    this.onRope = { who, seconds: who === this.onRope.who ? this.onRope.seconds + seconds : 0 };
    if (pair && who && this.onRope.seconds >= needs) this.both(pair[0], pair[1], 'rope');
  }

  /** Somebody waved, wherever they are. */
  waved(seat: Seat): void {
    const { ends, reach, seconds } = this.rules.errands.wave;
    const now = this.host.now();
    ends.forEach((end, i) => {
      if (!this.room.stands(seat, end, reach + SLACK)) return;
      this.waves[i] = { id: seat.id, at: now };
      const answer = this.waves[1 - i];
      const other = answer && this.room.seat(answer.id);
      if (!answer || !other || other === seat || now - answer.at > seconds) return;
      if (!this.room.areFriends(seat, other)) return;
      this.both(seat, other, 'wave');
    });
  }

  private both(a: Seat, b: Seat, deed: TogetherDeed): void {
    this.did(a, deed, b);
    this.did(b, deed, a);
  }

  /** Done, once and for good. */
  private did(seat: Seat, deed: TogetherDeed, other?: Seat): void {
    const own = this.people.get(seat.id);
    if (!own || own.done.includes(deed)) return;
    own.done.push(deed);
    this.sayDone(seat, deed, other);
    this.save(seat, own);
  }

  private save(seat: Seat, { seconds, done }: Kept): void {
    this.host.kept(seat, {
      ...newQuest(TOGETHER_RECORD),
      count: togetherCount(seconds, done.length),
      found: [...done],
    });
  }

  private sayDone(seat: Seat, now?: TogetherDeed, other?: Seat): void {
    const { done = [], seconds = 0 } = this.people.get(seat.id) ?? {};
    const name = other && this.room.player(other.id)?.name;
    this.send(seat, {
      type: 'done',
      done: [...done],
      seconds: Math.floor(seconds),
      ...(now && { now }),
      ...(name && { with: name }),
    });
  }

  // ------------------------------------------------------------ the beach

  receive(seat: Seat, raw: unknown): void {
    const request = readTogetherRequest(raw, this.rules);
    if (!request || seat.host.busy || this.room.isHeld(seat)) return;
    if (request.type === 'ball') this.knock(seat);
    else if (this.room.stands(seat, this.rules.castle, this.rules.castle.reach + SLACK)) {
      if (request.type === 'look') this.look(seat);
      else this.build(seat, request.towers);
    }
  }

  private knock(seat: Seat): void {
    if (seat.aboard || seat.inside) return;
    const { x, z } = seat.placed;
    const now = this.host.now();
    const problem = ballProblem(this.rules, this.ball, { id: seat.id, x, z }, now, SLACK);
    if (problem) {
      this.send(seat, { type: 'missed', problem });
      return;
    }
    const { ball } = this.rules;
    const others = this.at(ball, ball.radius + ball.reach)
      .filter((one) => one !== seat)
      .map(({ placed }) => placed);
    this.ball = knockBall(this.rules, this.ball, seat.id, others, now, () => this.host.draw());
    this.sendAll(this.ballNow());
  }

  /** A few times a second: whether nobody was there for the ball. */
  watchBall(): void {
    if (!ballFell(this.rules, this.ball, this.host.now())) return;
    const { touches, to } = this.ball;
    this.best = Math.max(this.best, touches);
    this.ball = ballAtRest(to);
    this.sendAll({ ...this.ballNow(), fell: touches });
  }

  private ballNow(): Extract<TogetherMessage, { type: 'ball' }> {
    const passed = this.ball.flight > 0 ? this.host.now() - this.ball.at : 0;
    return { type: 'ball', ball: this.ball, passed, best: this.best };
  }

  private look(seat: Seat): void {
    const own = this.people.get(seat.id);
    if (!own) return;
    own.plan = planCastle(this.rules, () => this.host.draw());
    this.send(seat, { type: 'plan', towers: own.plan, seconds: this.rules.castle.seconds });
  }

  /** Whether right or not, a castle is looked at once and built once. */
  private build(seat: Seat, towers: number[]): void {
    const own = this.people.get(seat.id);
    const plan = own?.plan;
    if (!own || !plan) return;
    own.plan = undefined;
    const right = rightTowers(plan, towers);
    this.send(seat, { type: 'built', right, plan });
    if (right < plan.length) return;
    const by = this.room.player(seat.id)?.name ?? '';
    this.castle = { towers: plan, by, until: this.host.now() + this.rules.castle.stands };
    this.sendAll(this.castleNow());
  }

  private castleNow(): TogetherMessage {
    const { towers = [], by = '' } = this.castle ?? {};
    return { type: 'castle', towers, by };
  }

  // ------------------------------------------------------------ development

  /** Development tools: has them have done these things, and no others. Fewer than before are not saved. */
  choose(seat: Seat, deeds: readonly unknown[]): void {
    const own = this.people.get(seat.id);
    if (!own) return;
    const before = own.done.length;
    own.done = TOGETHER_DEEDS.filter((deed) => deeds.includes(deed));
    this.sayDone(seat);
    if (own.done.length > before) this.save(seat, own);
  }

  private send(seat: Seat, message: TogetherMessage): void {
    this.room.send(seat, ROOM.together, message);
  }

  private sendAll(message: TogetherMessage): void {
    for (const seat of this.room.seats()) this.send(seat, message);
  }
}
