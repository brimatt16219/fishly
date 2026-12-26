import { type AreaId, GEMS, GEODE, type GeodeColour } from '@fishly/content';
import {
  bareSeams,
  type Chipped,
  calendarDay,
  chip,
  chippedFound,
  crystalAt,
  GEMS_RECORD,
  type GeodeRun,
  geodeStage,
  geodeWater,
  type MidwayMessage,
  type MidwayProblem,
  newQuest,
  type QuestRecord,
  ROOM,
  readChipped,
  runLight,
  seamAt,
} from '@fishly/shared';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';

/** How much farther than the page the room lets a player reach, in metres. */
const SLACK = 0.5;

export interface DullstoneClocks {
  /** Seconds on a clock that only goes forward. */
  now(): number;
  /** Milliseconds since 1970. */
  clock(): number;
}

/**
 * Dullstone in one room: the light that runs from crystal to crystal, the same for
 * everybody, and the gems that each player chips out of cave walls, one a day at each
 * seam. What was chipped is kept as a quest without an end, and paid once.
 */
export class Dullstone {
  private readonly room: Around;
  private readonly clocks: DullstoneClocks;
  private ways: readonly number[] = GEODE.crystals.map(() => 0);
  private light: (GeodeRun & { at: number; by: string }) | undefined;
  private readonly chipped = new Map<string, Chipped>();
  private day = '';

  constructor(room: Around, clocks: DullstoneClocks) {
    this.room = room;
    this.clocks = clocks;
  }

  // ------------------------------------------------------------ coming and going

  arrived(seat: Seat, quests: readonly QuestRecord[] = []): void {
    const saved = quests.find(({ quest }) => quest === GEMS_RECORD);
    this.chipped.set(seat.id, readChipped(saved?.count ?? 0, saved?.found ?? []));
    this.greet(seat);
  }

  greet(seat: Seat): void {
    this.tellLight(seat);
    this.tellSeams(seat);
  }

  left(seat: Seat): void {
    this.chipped.delete(seat.id);
    // Whoever sent it is gone, so anybody may send the next.
    if (this.light?.by === seat.id) this.light.by = '';
  }

  /** Once a second: a light that has gone out, and a new day for the seams. */
  tick(): void {
    if (this.light && this.stage() === 'gone') this.light = undefined;
    const today = calendarDay(this.clocks.clock());
    if (today === this.day) return;
    const isFirst = this.day === '';
    this.day = today;
    if (!isFirst) for (const seat of this.room.seats()) this.tellSeams(seat);
  }

  // ------------------------------------------------------------ the light

  private stage(): 'runs' | 'lies' | 'gone' {
    return this.light ? geodeStage(GEODE, this.light, this.clocks.now() - this.light.at) : 'gone';
  }

  /** The colour that lies on the pool now. */
  get colour(): GeodeColour | undefined {
    return this.stage() === 'lies' ? this.light?.end : undefined;
  }

  water<W extends { area: AreaId; habitat: string }>(water: W): W {
    return geodeWater(GEODE, water, this.colour);
  }

  tap(seat: Seat): void {
    const problem = this.taps(seat);
    if (problem) this.tell(seat, { type: 'refused', problem });
  }

  private taps(seat: Seat): MidwayProblem | undefined {
    const { x, z } = seat.placed;
    const crystal = crystalAt(GEODE, x, z, SLACK);
    if (crystal === undefined) return 'away';
    const stage = this.stage();
    if (stage === 'runs') return 'runs';
    // What somebody is fishing by is theirs to change, for as long as it lasts.
    if (stage === 'lies' && this.light?.by && this.light.by !== seat.id) return 'lies';
    const { ways, ...run } = runLight(GEODE, this.ways, crystal);
    this.ways = ways;
    this.light = { ...run, at: this.clocks.now(), by: seat.id };
    for (const one of this.room.seats()) this.tellLight(one);
    return undefined;
  }

  /** For looking at it: this colour lies on the pool, from the farthest that a light can come. */
  force(colour: string): void {
    const end = GEODE.points.find(({ id }) => id === colour)?.id;
    if (!end) return;
    const path = [0, 2, 4];
    this.light = { path, end, at: this.clocks.now() - path.length * GEODE.step, by: '' };
    for (const one of this.room.seats()) this.tellLight(one);
  }

  private tellLight(seat: Seat): void {
    const { light } = this;
    this.tell(seat, {
      type: 'geode',
      ways: [...this.ways],
      ...(light && {
        run: { path: [...light.path], end: light.end },
        ago: this.clocks.now() - light.at,
      }),
    });
  }

  // ------------------------------------------------------------ the gems

  /** The player's seams are full again, as on a new day. */
  refill(seat: Seat): void {
    const had = this.chipped.get(seat.id);
    if (had) this.chipped.set(seat.id, { ...had, day: '', seams: [] });
    this.tellSeams(seat);
  }

  chip(seat: Seat): void {
    const problem = this.chips(seat);
    if (problem) this.tell(seat, { type: 'refused', problem });
  }

  private chips(seat: Seat): MidwayProblem | undefined {
    const had = this.chipped.get(seat.id);
    const { x, z } = seat.placed;
    const seam = seamAt(GEMS, x, z, SLACK);
    if (!had || !seam) return 'away';
    if (!seat.quests.done.includes(GEMS.quest)) return 'hammer';
    if (this.room.isTrading(seat)) return 'trading';
    const now = chip(had, seam.id, calendarDay(this.clocks.clock()));
    if (!now) return 'chipped';
    this.chipped.set(seat.id, now);
    const stock = seat.bag.pouch.add({ [seam.gem]: 1 });
    const record = { ...newQuest(GEMS_RECORD), count: now.count, found: chippedFound(now) };
    this.room.write(seat, (store, who) =>
      store.setQuest(who, record, { counted: true, pay: { coins: 0, xp: 0, stock } }),
    );
    this.room.bagChanged(seat);
    this.tellSeams(seat);
    this.tell(seat, {
      type: 'gem',
      seam: seam.id,
      gem: seam.gem,
      ...(now.count === 1 && { first: true as const }),
    });
    return undefined;
  }

  private tellSeams(seat: Seat): void {
    const had = this.chipped.get(seat.id);
    if (!had) return;
    this.tell(seat, {
      type: 'seams',
      bare: [...bareSeams(had, calendarDay(this.clocks.clock()))],
    });
  }

  private tell(seat: Seat, message: MidwayMessage): void {
    this.room.send(seat, ROOM.midway, message);
  }
}
