import type { ChainId, GloweringRules, LightChain } from '@fishly/content';
import {
  type ChainLit,
  chainNow,
  crystalBecomes,
  crystalDay,
  crystalView,
  GLOWERING_RECORD,
  type GloweringDeeds,
  type GloweringMessage,
  type GloweringProblem,
  type GloweringRequest,
  newQuest,
  type QuestRecord,
  ROOM,
  readGlowering,
  readGloweringRequest,
  stoneBy,
  writeGlowering,
} from '@fishly/shared';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';

/** How much farther than its page thinks a player may be from what they touch, in metres. */
const SLACK = 0.9;
/** Seconds between two touches of one player: no faster than a hand goes. */
const APART = 0.25;
/** The rooms of its caverns: only which of these somebody has been in is kept. */
const CAVES = 'glow-';

export interface GloweringHost {
  /** The clock that pages have too, in seconds, and the real one in milliseconds. */
  clock(): number;
  wall(): number;
  /** Something somebody did there, for quests. */
  did(seat: Seat, act: 'chain' | 'colour' | 'crystal'): void;
  /** A piece of furniture for whoever grew it, and its record with it. False if they own as many as one may. */
  grew(seat: Seat, piece: string, paint: number, record: QuestRecord): boolean;
}

interface Lit {
  lit: Record<number, number>;
  open: number;
}

/**
 * The caverns of Glowering, as the room has them (`packages/shared/src/glowering.ts`): which
 * crystals shine and which door their light has opened, for everybody together and never saved; and
 * what each player grows in the Garden and where they have been, which is.
 */
export class Glowering {
  private readonly room: Around;
  private readonly rules: GloweringRules;
  private readonly host: GloweringHost;
  private readonly chains = new Map<ChainId, Lit>();
  private readonly deeds = new Map<string, GloweringDeeds>();
  private readonly touched = new Map<string, number>();
  /** Development tools: how far ahead of the real clock the bed is, in milliseconds. */
  private ahead = 0;

  constructor(room: Around, rules: GloweringRules, host: GloweringHost) {
    this.room = room;
    this.rules = rules;
    this.host = host;
  }

  // ------------------------------------------------------------ what others ask of it

  /** The chains whose light stands at their door. */
  get open(): ChainId[] {
    const now = this.host.clock();
    return [...this.chains].flatMap(([id, { open }]) => (open > now ? [id] : []));
  }

  arrived(seat: Seat, quests: readonly QuestRecord[] = []): void {
    const record = quests.find(({ quest }) => quest === GLOWERING_RECORD);
    this.deeds.set(seat.id, readGlowering(this.rules.crystal, record?.found));
    this.greet(seat);
  }

  /** Tells a page how things stand, on joining and after a dropped connection. */
  greet(seat: Seat): void {
    const now = this.host.clock();
    for (const [id, { lit, open }] of this.chains) {
      if (open > now || Object.values(lit).some((until) => until > now)) this.tellChain(id, seat);
    }
    this.tellOwn(seat);
  }

  left(seat: Seat): void {
    this.deeds.delete(seat.id);
    this.touched.delete(seat.id);
  }

  /** They have come into a room: the chart of the caverns fills in as one goes. */
  entered(seat: Seat, room: string | undefined): void {
    const deeds = this.deeds.get(seat.id);
    if (!room?.startsWith(CAVES) || !deeds || deeds.seen.includes(room)) return;
    this.keep(seat, { ...deeds, seen: [...deeds.seen, room] });
  }

  // ------------------------------------------------------------ what a page asks

  receive(seat: Seat, raw: unknown): void {
    const request = readGloweringRequest(raw);
    const problem = request && this.handle(seat, request);
    if (problem) this.tell(seat, { type: 'refused', problem });
  }

  private handle(seat: Seat, request: GloweringRequest): GloweringProblem | undefined {
    if (seat.aboard || seat.inside || this.room.isTrading(seat)) return 'away';
    if (seat.host.busy) return 'fishing';
    if (request.type === 'touch') return this.touch(seat);
    const { bed } = this.rules.crystal;
    if (!this.room.stands(seat, bed, bed.reach + SLACK)) return 'away';
    if (request.type === 'plant') return this.plant(seat);
    if (request.type === 'feed') return this.feed(seat, request.colour);
    return this.take(seat);
  }

  private touch(seat: Seat): GloweringProblem | undefined {
    for (const chain of this.rules.chains) {
      const stone = stoneBy(chain, seat.placed, SLACK);
      if (stone === undefined) continue;
      const now = this.host.clock();
      if (now - (this.touched.get(seat.id) ?? Number.NEGATIVE_INFINITY) < APART) return undefined;
      this.touched.set(seat.id, now);
      this.light(chain, stone, now, seat);
      return undefined;
    }
    return 'away';
  }

  private light(chain: LightChain, stone: number, now: number, seat: Seat): void {
    const own = this.chains.get(chain.id) ?? { lit: {}, open: Number.NEGATIVE_INFINITY };
    this.chains.set(chain.id, own);
    own.lit[stone] = now + (chain.stones[stone]?.holds ?? 0);
    const wasOpen = own.open > now;
    if (chainNow(chain, own.lit satisfies ChainLit, now).door !== undefined) {
      own.open = now + chain.opens;
      if (!wasOpen) this.host.did(seat, 'chain');
    }
    this.tellChain(chain.id, undefined, stone);
  }

  // ------------------------------------------------------------ a crystal of one's own

  private get now(): number {
    return this.host.wall() + this.ahead;
  }

  private plant(seat: Seat): GloweringProblem | undefined {
    const deeds = this.deeds.get(seat.id);
    if (!deeds) return 'away';
    if (deeds.crystal) return 'had';
    this.keep(seat, { ...deeds, crystal: { at: this.now, fed: [] } });
    return undefined;
  }

  /** One colour a day. A day that is missed harms nothing: the crystal stays clear there. */
  private feed(seat: Seat, colour: string): GloweringProblem | undefined {
    const deeds = this.deeds.get(seat.id);
    const { crystal } = deeds ?? {};
    if (!deeds || !crystal) return 'empty';
    const { crystal: rules } = this.rules;
    if (!rules.colours.some(({ id }) => id === colour)) return 'empty';
    const day = crystalDay(rules, crystal, this.now);
    if (day >= rules.days || crystal.fed[day] !== undefined) return 'fed';
    const fed = Array.from({ length: rules.days }, (_, i) => (i === day ? colour : crystal.fed[i]));
    this.keep(seat, { ...deeds, crystal: { ...crystal, fed } });
    this.host.did(seat, 'colour');
    return undefined;
  }

  private take(seat: Seat): GloweringProblem | undefined {
    const deeds = this.deeds.get(seat.id);
    const { crystal } = deeds ?? {};
    if (!deeds || !crystal) return 'empty';
    const { crystal: rules } = this.rules;
    if (crystalDay(rules, crystal, this.now) < rules.days) return 'young';
    const became = crystalBecomes(rules, crystal);
    if (!became) return 'empty';
    const after: GloweringDeeds = { seen: deeds.seen, grown: deeds.grown + 1 };
    if (!this.host.grew(seat, became.piece, became.paint, this.recordOf(after))) return 'plenty';
    this.deeds.set(seat.id, after);
    this.tellOwn(seat);
    this.tell(seat, { type: 'took', piece: became.piece });
    this.host.did(seat, 'crystal');
    return undefined;
  }

  private keep(seat: Seat, deeds: GloweringDeeds): void {
    this.deeds.set(seat.id, deeds);
    const record = this.recordOf(deeds);
    this.room.write(seat, (store, who) => store.setQuest(who, record));
    this.tellOwn(seat);
  }

  private recordOf(deeds: GloweringDeeds): QuestRecord {
    // It only ever grows, and by one with everything that is handed over: nothing is given twice.
    return { ...newQuest(GLOWERING_RECORD), count: deeds.grown, found: writeGlowering(deeds) };
  }

  // ------------------------------------------------------------ for looking at it

  /** Development tools: so many days go by in every bed, or all the doors of light stand open. */
  force(what: { days?: number; open?: boolean }): void {
    this.ahead += (what.days ?? 0) * 24 * 3_600_000;
    if (what.open !== undefined) {
      const now = this.host.clock();
      for (const { id, opens } of this.rules.chains) {
        const { lit } = this.chains.get(id) ?? { lit: {} };
        this.chains.set(id, { lit, open: what.open ? now + opens : Number.NEGATIVE_INFINITY });
        this.tellChain(id);
      }
    }
    for (const seat of this.room.seats()) this.tellOwn(seat);
  }

  // ------------------------------------------------------------ messages

  private tellChain(id: ChainId, only?: Seat, touched?: number): void {
    const clock = this.host.clock();
    const { lit, open } = this.chains.get(id) ?? { lit: {}, open: Number.NEGATIVE_INFINITY };
    const message: GloweringMessage = {
      type: 'chain',
      chain: id,
      clock,
      lit: Object.fromEntries(Object.entries(lit).filter(([, until]) => until > clock)),
      ...(open > clock && { open }),
      ...(touched !== undefined && { touched }),
    };
    for (const seat of only ? [only] : this.room.seats()) this.tell(seat, message);
  }

  private tellOwn(seat: Seat): void {
    const { seen = [], grown = 0, crystal } = this.deeds.get(seat.id) ?? {};
    this.tell(seat, {
      type: 'own',
      crystal: crystalView(this.rules.crystal, crystal, this.now),
      seen: [...seen],
      grown,
    });
  }

  private tell(seat: Seat, message: GloweringMessage): void {
    this.room.send(seat, ROOM.glowering, message);
  }
}
