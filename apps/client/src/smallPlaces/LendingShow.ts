import { BOOK_IDS, type BookId, INSIDE_ROOMS, inRoom, LENDING, type Note } from '@fishly/content';
import {
  bookOf,
  errataAt,
  isWhereItIs,
  type MidwayMessage,
  type MidwayRequest,
  shelfAt,
  sunAt,
} from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { RestEffect } from '../audio/restRecipes';
import type { WorksEffect } from '../audio/worksRecipes';
import type { ModelLibrary } from '../models/ModelLibrary';
import { PALETTE } from '../models/palette';
import type { TrapUse } from '../traps/TrapDesk';
import { ChargeShow } from './ChargeShow';
import { bookAt, inSeconds, lateBy, played, StrikeClock } from './lending';
import { noteAt, PITCHES } from './undertow';

const { tunes, bang, light, errata, words } = LENDING;
const PIXEL = 1 / 16;
const FLOOR = 1;
/** How high above the floor an open book lies on the pelican. */
const ON_LECTERN = 1.2;
/** Seconds that a stone shines, and that a bolt stands. */
const SHINES = 0.45;
const BOLT = 0.5;
/** A flash lies on the water for so long, and in so many flat steps. */
const FLASH = { lasts: 0.36, steps: 3, most: 0.55 } as const;
/** Seconds from one ring of *Errata* to the next. */
const RINGS = 1.1;

const roomOf = (book: BookId) => {
  const id = bookOf(LENDING, book)?.room;
  const at = INSIDE_ROOMS.find(({ room }) => room.id === id);
  if (!at) throw new Error(`The book ${book} has no room`);
  const pool = at.room.shape.pools?.pool;
  return { x: at.sea.x, z: at.sea.z, y: pool?.y ?? FLOOR, outline: pool?.outline ?? [] };
};
const ROOMS = Object.fromEntries(BOOK_IDS.map((id) => [id, roomOf(id)])) as Record<
  BookId,
  ReturnType<typeof roomOf>
>;
const READING = inRoom(LENDING.room, 0, 0);

export interface LendingOptions {
  models: ModelLibrary;
  rest: (name: RestEffect | WorksEffect, x: number, z: number, note?: number) => void;
  sound: (name: 'turnPage' | 'stamp', x: number, z: number, note?: number) => void;
  ripple: (x: number, z: number) => void;
  say: (words: string, lasts?: number) => void;
  ask: (request: MidwayRequest) => void;
  stopFishing: () => void;
  /** Nothing is to flash, and thunder from so near, from 0 to 1. */
  calm: () => boolean;
  thunder: (near: number) => void;
  bobber: () => { x: number; z: number } | undefined;
}

/**
 * The Lending Rocks as the page draws them: the book on the lectern, the stones that shine as
 * the pool plays, the strike and the lamps round its pool, the light that goes round, and rings
 * where no fish is. Where those last two are follows from the hour, as in the room.
 */
export class LendingShow {
  readonly group = new THREE.Group();
  readonly pool: ChargeShow;
  private lent: BookId | undefined;
  private isKnown = false;
  private lying: { id: BookId; model: THREE.Object3D } | undefined;

  private playing: { notes: readonly Note[]; since: number; heard: number } | undefined;
  private isAnswered = false;
  private readonly struck = new Map<Note, number>();
  private readonly shines: THREE.Mesh[] = [];

  private readonly strikes = new StrikeClock();
  private counted: number | undefined;
  private flashed = Number.NEGATIVE_INFINITY;
  private bolt: THREE.Object3D | undefined;

  private readonly washes: Readonly<Record<'tunes' | 'bang', Wash>>;
  private readonly sun = new THREE.Group();

  private rung = 0;
  /** What was last said of the bobber where it lies, so that it is said once. */
  private told: { x: number; z: number } | undefined;

  private seconds = 0;
  private hour = 0;
  private book: BookId | undefined;

  constructor(private readonly options: LendingOptions) {
    this.group.name = 'lending';
    const { x, z, y, outline } = ROOMS.bang;
    this.pool = new ChargeShow(options, {
      x,
      z: z + errata.middle.z,
      y,
      reach: 12,
      outline: outline.map(([px, pz]) => [px + x, pz + z] as const),
      full: bang.full,
      beads: bang.beads,
      words: {
        near: 'Eight lamps stand round this pool. A strike you count right lights them, and so do fish.',
        full: bang.words.full,
        worn: bang.words.worn,
      },
    });
    this.washes = {
      tunes: washOver(ROOMS.tunes, PALETTE.paneRose),
      bang: washOver(ROOMS.bang, PALETTE.sparkWhite),
    };
    this.group.add(this.pool.group, this.washes.tunes.mesh, this.washes.bang.mesh);
    this.layLight();
    const shine = new THREE.CircleGeometry(0.72, 8).rotateX(-Math.PI / 2);
    for (const { x: sx, z: sz } of tunes.stones) {
      const mesh = new THREE.Mesh(shine, flat(PALETTE.paneRose, 0.6));
      mesh.position.set(ROOMS.tunes.x + sx, FLOOR + 0.24, ROOMS.tunes.z + sz);
      mesh.renderOrder = 2;
      mesh.visible = false;
      this.shines.push(mesh);
      this.group.add(mesh);
    }
  }

  /** Four panes of light on the page, with the bars of the window dark between them. */
  private layLight(): void {
    const { half } = light;
    const bar = 0.09;
    const pane = new THREE.PlaneGeometry(half.x - bar, half.z - bar).rotateX(-Math.PI / 2);
    const material = flat(PALETTE.paneAmber, 0.5);
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const mesh = new THREE.Mesh(pane, material);
        mesh.position.set((sx * (half.x + bar)) / 2, 0, (sz * (half.z + bar)) / 2);
        mesh.renderOrder = 1;
        this.sun.add(mesh);
      }
    }
    this.sun.visible = false;
    this.group.add(this.sun);
  }

  /** The book that is out in the player's name, as the room has it. */
  get out(): BookId | undefined {
    return this.lent;
  }

  // ------------------------------------------------------------ what the room says

  /** False if it is about something else. */
  hear(message: MidwayMessage): boolean {
    const { say, rest, sound } = this.options;
    switch (message.type) {
      case 'lending': {
        const before = this.lent;
        this.lent = message.out;
        const taken =
          message.out !== before && this.isKnown ? bookOf(LENDING, message.out) : undefined;
        this.isKnown = true;
        if (!taken) return true;
        sound('turnPage', READING.x, READING.z);
        say(taken.lent, 7);
        return true;
      }
      case 'brought-back': {
        const title = bookOf(LENDING, message.book)?.title ?? '';
        const { x, z } = inRoom(LENDING.room, LENDING.box.x, LENDING.box.z);
        sound('stamp', x, z);
        const said = message.late > 0 ? words.late : words.back;
        say(said.replace('{book}', title).replace('{days}', lateBy(message.late)), 7);
        return true;
      }
      case 'pool-tune': {
        const { heard, notes } = message;
        this.playing = undefined;
        if (heard === 'asks' || heard === 'wrong') {
          // After the note that they have just struck has died away.
          this.playing = { notes, since: heard === 'wrong' ? -1.4 : -1, heard: 0 };
          say(tunes.words[heard], 5);
        }
        return true;
      }
      case 'pool-answers':
        if (message.lasts > 0) {
          rest('crystalHum', ROOMS.tunes.x, ROOMS.tunes.z);
          say(tunes.words.answers, 7);
        } else if (this.isAnswered && this.book === 'tunes') say(tunes.words.over, 5);
        this.isAnswered = message.lasts > 0;
        return true;
      case 'strike':
        this.strikes.begin(message.strike, message.gap);
        return true;
      case 'counted': {
        const said = message.right ? bang.words.right : bang.words.wrong;
        const told = said.replace('{n}', inSeconds(message.gap));
        say(told[0]?.toUpperCase() + told.slice(1), 5);
        if (message.right) rest('crystalRing', ROOMS.bang.x, ROOMS.bang.z);
        return true;
      }
      case 'strikes':
        this.pool.hear(message);
        return true;
      default:
        return false;
    }
  }

  clear(): void {
    this.lent = undefined;
    this.isKnown = false;
    this.playing = undefined;
    this.isAnswered = false;
    this.strikes.clear();
    this.counted = undefined;
    this.pool.clear();
  }

  // ------------------------------------------------------------ what the page asks

  /** What there is to do where the player stands. */
  use(x: number, z: number): TrapUse | undefined {
    const { say } = this.options;
    if (Math.hypot(READING.x - x, READING.z - z) < 14) {
      return this.useDesk({ x: x - READING.x, z: z - READING.z });
    }
    const { book } = this;
    if (!book) return undefined;
    const at = { x: x - ROOMS[book].x, z: z - ROOMS[book].z };
    const away = (to: { x: number; z: number }) => Math.hypot(to.x - at.x, to.z - at.z);
    if (away(LENDING.margin) <= LENDING.margin.reach) {
      const rules = book === 'window' ? light : book === 'errata' ? errata : LENDING[book];
      const use = () => say(rules.margin, 10);
      return { label: 'Read the margin', away: away(LENDING.margin), use };
    }
    if (book === 'tunes') return this.useNote(away);
    return book === 'bang' ? this.useCount(away) : undefined;
  }

  private useDesk(at: { x: number; z: number }): TrapUse | undefined {
    const { ask, say, stopFishing } = this.options;
    const away = (to: { x: number; z: number }) => Math.hypot(to.x - at.x, to.z - at.z);
    const { box, lectern, shelves } = LENDING;
    const lent = bookOf(LENDING, this.lent);
    if (away(box) <= box.reach) {
      if (!lent) return { label: 'Returns', away: away(box), use: () => say(words.none, 6) };
      const use = () => {
        stopFishing();
        ask({ type: 'bring-back' });
      };
      return { label: `Bring back ${lent.short}`, away: away(box), use };
    }
    const shelf = bookOf(LENDING, shelfAt(LENDING, at));
    if (shelf) {
      const one = away(shelves[shelf.id]);
      if (lent) {
        const isOut = lent.id === shelf.id;
        const refuse = isOut
          ? 'A gap, and your name on a card in it. It is on the lectern.'
          : words.one.replace('{book}', lent.title);
        return {
          label: isOut ? 'Look at the gap' : shelf.short,
          away: one,
          use: () => say(refuse, 7),
        };
      }
      const use = () => {
        stopFishing();
        ask({ type: 'borrow', book: shelf.id });
      };
      return { label: `Borrow ${shelf.short}`, away: one, use };
    }
    if (lent || away(lectern) > lectern.reach) return undefined;
    return { label: 'Look at the lectern', away: away(lectern), use: () => say(words.bare, 7) };
  }

  private useNote(away: (to: { x: number; z: number }) => number): TrapUse | undefined {
    const [stone] = [...tunes.stones].sort((a, b) => away(a) - away(b));
    if (!stone || away(stone) > tunes.reach) return undefined;
    const { note } = stone;
    return {
      label: `${note[0]?.toUpperCase()}${note.slice(1)} note`,
      away: away(stone),
      use: () => {
        this.options.stopFishing();
        this.playing = undefined;
        this.ring(note);
        this.options.ask({ type: 'step-on', note });
      },
    };
  }

  private useCount(away: (to: { x: number; z: number }) => number): TrapUse | undefined {
    const [stone] = [...bang.stones].sort((a, b) => away(a) - away(b));
    if (!stone || away(stone) > bang.reach) return undefined;
    const said = bang.stones.indexOf(stone) + 1;
    return {
      label: `Say ${said}`,
      away: away(stone),
      use: () => {
        const { heard: strike, isWaiting } = this.strikes;
        const { say, ask, stopFishing } = this.options;
        // The page plays it as it can: the number is for the bang that was heard last.
        if (isWaiting || strike === undefined) return say(bang.words.early, 4);
        if (strike === this.counted) return say(bang.words.said, 4);
        stopFishing();
        this.counted = strike;
        ask({ type: 'count', strike, said });
      },
    };
  }

  private ring(note: Note): void {
    const stone = tunes.stones.find((one) => one.note === note);
    if (!stone) return;
    this.struck.set(note, this.seconds);
    const { x, z } = ROOMS.tunes;
    this.options.rest('crystalRing', x + stone.x, z + stone.z, PITCHES[note]);
  }

  /** How it all stands, for tests and for looking at it. */
  get state() {
    const at = errataAt(errata, this.hour);
    const off = (book: BookId, spot: { x: number; z: number }) => ({
      x: ROOMS[book].x + spot.x,
      z: ROOMS[book].z + spot.z,
    });
    return {
      out: this.lent,
      book: this.book,
      asks: this.playing?.notes,
      isAnswered: this.isAnswered,
      heard: this.strikes.heard,
      isWaiting: this.strikes.isWaiting,
      ...this.pool.state,
      light: off('window', sunAt(light, this.hour)),
      rings: off('errata', at.rises),
      fish: off('errata', at.fish),
    };
  }

  // ------------------------------------------------------------ a frame

  update(seconds: number, delta: number, hour: number, player: THREE.Vector3): void {
    this.seconds = seconds;
    this.hour = hour;
    this.book = bookAt(player);
    this.drawLying(Math.hypot(READING.x - player.x, READING.z - player.z) < 14);
    this.pool.update(seconds, player);
    // Only what is in this book: the next room is near enough to be seen by its numbers.
    this.pool.group.visible &&= this.book === 'bang';
    this.drawTunes(delta);
    this.drawStrike(delta);
    this.drawLight();
    this.drawErrata(delta);
  }

  private drawLying(isHere: boolean): void {
    const { models } = this.options;
    if (this.lying && (!isHere || this.lying.id !== this.lent)) {
      this.group.remove(this.lying.model);
      this.lying = undefined;
    }
    if (!isHere || !this.lent || this.lying || !models.ready('lending-book')) return;
    const model = models.spawn('lending-book', BOOK_IDS.indexOf(this.lent));
    model.position.set(
      READING.x + LENDING.lectern.x,
      FLOOR + ON_LECTERN,
      READING.z + LENDING.lectern.z,
    );
    this.lying = { id: this.lent, model };
    this.group.add(model);
  }

  private drawTunes(delta: number): void {
    const isHere = this.book === 'tunes';
    this.washes.tunes.show(isHere && this.isAnswered ? 0.35 : 0);
    if (isHere && this.playing) {
      const { playing } = this;
      playing.since += played(delta);
      const now = noteAt(playing.since, playing.notes.length);
      const note = now === undefined ? undefined : playing.notes[now];
      if (now !== undefined && now >= playing.heard && note) {
        playing.heard = now + 1;
        this.ring(note);
      }
    }
    this.shines.forEach((mesh, i) => {
      const note = tunes.stones[i]?.note;
      const since = this.seconds - (note ? (this.struck.get(note) ?? -9) : -9);
      mesh.visible = isHere && since < SHINES;
    });
  }

  private drawStrike(delta: number): void {
    const { models, calm, thunder, say } = this.options;
    const isHere = this.book === 'bang';
    if (!isHere) {
      this.strikes.clear();
      this.washes.bang.show(0);
      if (this.bolt) this.bolt.visible = false;
      return;
    }
    const step = this.strikes.step(delta);
    if (step === 'flash') {
      this.flashed = this.seconds;
      // Nobody is to need their eyes for lightning, nor their ears for thunder.
      say(bang.words.flash, 1.2);
    } else if (step === 'bang') {
      thunder(1);
      say(bang.words.bang, 2.5);
    }
    const since = this.seconds - this.flashed;
    const left = Math.ceil((1 - since / FLASH.lasts) * FLASH.steps) / FLASH.steps;
    this.washes.bang.show(calm() ? 0 : Math.max(0, left) * FLASH.most);
    if (!this.bolt) {
      if (!models.ready('bang-bolt')) return;
      this.bolt = models.spawn('bang-bolt');
      this.bolt.position.set(ROOMS.bang.x, ROOMS.bang.y, ROOMS.bang.z + errata.middle.z);
      this.group.add(this.bolt);
    }
    this.bolt.visible = since < BOLT;
  }

  private drawLight(): void {
    this.sun.visible = this.book === 'window';
    if (!this.sun.visible) return;
    const { x, z, y } = ROOMS.window;
    const at = sunAt(light, this.hour);
    const step = (v: number) => Math.round(v / PIXEL) * PIXEL;
    this.sun.position.set(step(x + at.x), y + PIXEL, step(z + at.z));
  }

  private drawErrata(delta: number): void {
    if (this.book !== 'errata') {
      this.told = undefined;
      return;
    }
    const { x, z } = ROOMS.errata;
    const { rises } = errataAt(errata, this.hour);
    this.rung += delta;
    if (this.rung >= RINGS) {
      this.rung = 0;
      this.options.ripple(x + rises.x, z + rises.z);
    }
    const bobber = this.options.bobber();
    if (!bobber) {
      this.told = undefined;
      return;
    }
    if (this.told) return;
    this.told = { x: bobber.x, z: bobber.z };
    const at = { x: bobber.x - x, z: bobber.z - z };
    if (isWhereItIs(errata, this.hour, at)) this.options.say(errata.found, 5);
    else if (Math.hypot(rises.x - at.x, rises.z - at.z) <= errata.reach) {
      this.options.say(errata.fib, 5);
    }
  }
}

const flat = (color: number, opacity: number) =>
  new THREE.MeshBasicNodeMaterial({
    color,
    transparent: true,
    opacity,
    depthWrite: false,
    fog: false,
  });

interface Wash {
  mesh: THREE.Mesh;
  show: (opacity: number) => void;
}

/** One flat colour over a whole pool. */
function washOver({ x, y, z, outline }: ReturnType<typeof roomOf>, color: number): Wash {
  const shape = new THREE.Shape(outline.map(([px, pz]) => new THREE.Vector2(px, -pz)));
  const geometry = new THREE.ShapeGeometry(shape).rotateX(-Math.PI / 2);
  const material = flat(color, 0);
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y + PIXEL / 2, z);
  mesh.renderOrder = 1;
  mesh.visible = false;
  return {
    mesh,
    show: (opacity) => {
      mesh.visible = opacity > 0;
      material.opacity = opacity;
    },
  };
}
