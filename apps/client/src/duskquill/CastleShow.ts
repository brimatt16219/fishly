import type { DuskquillRules } from '@fishly/content';
import {
  type DuskquillMessage,
  platformAt,
  platformId,
  platformIn,
  type SchoolMessage,
  type SchoolRequest,
  type SwingNow,
  swingWays,
  swungBy,
} from '@fishly/shared';
import * as THREE from 'three/webgpu';
import { MovingBack } from '../burnishaw/HarbourShow';
import type { LineUse } from '../lines/LineShow';
import type { ModelLibrary } from '../models/ModelLibrary';

const WITHIN = 'inside-duskquill';
/** So near the middle of the Stairwell one is in it. */
const IN_ROOM = 30;
const RADIANS = Math.PI / 180;
const BOOK_PROBLEMS = {
  away: 'You have to stand beside it.',
  fishing: 'Bring your line in first.',
  gone: 'It is on its way already. Hold on to the page.',
  full: 'There is no room on the page.',
} as const;

export interface CastleShowOptions {
  rules: DuskquillRules;
  /** The middles of the Stairwell and of the Library, on the map of the sea. */
  middle: { x: number; z: number };
  library: { x: number; z: number };
  models: ModelLibrary;
  play: (effect: 'greatLever' | 'worksPlate', x: number, z: number) => void;
  ask: (request: SchoolRequest) => void;
  say: (words: string, lasts?: number) => void;
  stopFishing: () => void;
}

/**
 * What moves within the castle school of Duskquill, as the page has it: the two flights of its
 * Stairwell. The room says which way each goes and when it set out (`packages/shared/src/duskquill.ts`).
 */
export class CastleShow {
  readonly group = new THREE.Group();
  private readonly stairs = new THREE.Group();
  /** Each turns about the end that hangs on the pillar. */
  private readonly flights: THREE.Group[] = [];
  private readonly hasArrived: boolean[] = [];
  /** The great book of the Library, that one rides. */
  readonly book: MovingBack;
  private offset: number | undefined;
  private now: readonly SwingNow[] = [];

  constructor(private readonly options: CastleShowOptions) {
    this.group.name = 'duskquill-castle';
    this.stairs.visible = false;
    const { book } = options.rules;
    this.book = new MovingBack(platformId(book.platforms[0]?.id ?? ''), book.body);
    this.group.add(this.stairs, this.book.root);
  }

  carries(ownerId: string | undefined): boolean {
    return ownerId !== undefined && ownerId === this.book.id;
  }

  /** On the book: off it again, while it has not left. */
  use(): LineUse | undefined {
    const { rules, ask } = this.options;
    const [one] = rules.book.platforms;
    const { at } = one ? platformAt(rules.book, one, this.clock) : {};
    return at && { label: 'Climb off', use: () => ask({ type: 'step off' }) };
  }

  /** Beside the book, or where it will come down. */
  boardUse(x: number, z: number): (LineUse & { away: number }) | undefined {
    if (this.offset === undefined) return undefined;
    const { rules, library, ask, say, stopFishing } = this.options;
    for (const one of rules.book.platforms) {
      for (const end of ['low', 'high'] as const) {
        const at = end === 'low' ? one.from : one.to;
        const away = Math.hypot(library.x + at.x - x, library.z + at.z - z);
        if (away > rules.book.reach) continue;
        const wait = Math.ceil(platformIn(rules.book, one, this.clock, end));
        return {
          label: wait > 0 ? `The book in ${wait} s` : end === 'low' ? 'Ride up' : 'Ride down',
          away,
          use: () => {
            if (wait > 0) return say('It comes by itself. One does not whistle for a book.', 3);
            stopFishing();
            ask({ type: 'ride' });
          },
        };
      }
    }
    return undefined;
  }

  /** What the room says of the book. */
  told(message: Extract<SchoolMessage, { type: 'aboard' | 'ashore' | 'waits' }>): void {
    if (message.type === 'waits') this.options.say(BOOK_PROBLEMS[message.problem], 3);
  }

  /** Before anybody moves, for whoever is on it goes along. */
  walk(): void {
    const { rules, library, models } = this.options;
    const [one] = rules.book.platforms;
    if (!one) return;
    const { x, y, z, facing } = platformAt(rules.book, one, this.clock);
    // It rises and sinks a little by itself, as anything does that only thinks it can fly.
    const floats = Math.sin(((this.clock % 60) / 60) * Math.PI * 24) * 0.05;
    this.book.put({ x: library.x + x, z: library.z + z, facing }, y + floats);
    if (this.book.root.children.length === 0 && models.holds(WITHIN)) {
      this.book.root.add(models.spawn('library-riding-book'));
    }
  }

  private get clock(): number {
    return performance.now() / 1000 + (this.offset ?? 0);
  }

  hear({ clock, flights }: DuskquillMessage): void {
    const offset = clock - performance.now() / 1000;
    // The word that came quickest tells the time.
    this.offset =
      this.offset === undefined || Math.abs(offset - this.offset) > 5
        ? offset
        : Math.max(offset, this.offset);
    this.now = flights;
  }

  clear(): void {
    this.offset = undefined;
    this.now = [];
  }

  /** The ways of the map that lie open now. */
  get ways(): string[] {
    return swingWays(this.options.rules.stairs, this.now, this.clock);
  }

  /** What is walked on, to feel for the ground: only a flight that lies still. */
  get deck(): readonly THREE.Object3D[] {
    if (!this.stairs.visible) return [];
    const open = this.ways;
    return this.flights.filter((_, i) => {
      const flight = this.options.rules.stairs.flights[i];
      return flight?.lies.some(({ way }) => open.includes(way));
    });
  }

  private build(): void {
    const { models, rules, middle } = this.options;
    rules.stairs.flights.forEach((flight, i) => {
      const pin = new THREE.Group();
      const stair = models.spawn('castle-swing', i);
      if (flight.hangs === 'foot') stair.position.z = -flight.long;
      pin.add(stair);
      const { head } = flight.lies[0];
      const out = flight.hangs === 'foot' ? flight.long : 0;
      const turn = head.turn * RADIANS;
      pin.position.set(
        middle.x + head.x + Math.sin(turn) * out,
        head.y,
        middle.z + head.z + Math.cos(turn) * out,
      );
      this.flights.push(pin);
      this.stairs.add(pin);
    });
  }

  update(player: { x: number; z: number }): void {
    const { rules, middle, models, play } = this.options;
    const isIn = Math.hypot(player.x - middle.x, player.z - middle.z) < IN_ROOM;
    const { library } = this.options;
    const isBeside = Math.hypot(player.x - library.x, player.z - library.z) < IN_ROOM;
    this.book.root.visible = isBeside;
    this.stairs.visible = isIn && models.holds(WITHIN);
    if (!this.stairs.visible) return;
    if (this.flights.length === 0) this.build();
    rules.stairs.flights.forEach((flight, i) => {
      const pin = this.flights[i];
      if (!pin) return;
      const now = this.now[i] ?? { lie: 0 as const, at: 0 };
      const share = swungBy(rules.stairs, now, this.clock);
      const to = flight.lies[now.lie];
      const from = flight.lies[now.lie === 0 ? 1 : 0];
      // It leans into it, and comes to rest.
      const eased = share * share * (3 - 2 * share);
      // Each end of the arc has a spot of its own on the pillar, so the pin goes along as it turns.
      const spot = ({ head }: typeof to) => {
        const out = flight.hangs === 'foot' ? flight.long : 0;
        const turn = head.turn * RADIANS;
        return { x: head.x + Math.sin(turn) * out, z: head.z + Math.cos(turn) * out, turn };
      };
      const [a, b] = [spot(from), spot(to)];
      const mix = (u: number, v: number) => u + (v - u) * eased;
      pin.position.set(middle.x + mix(a.x, b.x), to.head.y, middle.z + mix(a.z, b.z));
      pin.rotation.y = mix(a.turn, b.turn);
      const hasArrived = share >= 1;
      if (this.hasArrived[i] !== undefined && this.hasArrived[i] !== hasArrived) {
        play(hasArrived ? 'worksPlate' : 'greatLever', pin.position.x, pin.position.z);
      }
      this.hasArrived[i] = hasArrived;
    });
  }
}
