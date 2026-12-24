import { type Boat, PLAYTEST, type PoolStrength } from '@fishly/content';
import {
  Course,
  easedApart,
  goesDown,
  oneTurn,
  type PlaytestMessage,
  type PlaytestRequest,
  type PoolStretch,
  type Pose,
  RoomClock,
  ringAt,
  type Sailing,
  type Steer,
  sail,
  swirled,
  TowPage,
  type Waters,
  wayOut,
} from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { Boats } from '../boats/Boats';
import type { CameraRig } from '../render/CameraRig';
import type { SeaMark } from '../ui/SeaMarks';
import { type HudView, PlaytestHud } from './PlaytestHud';
import {
  dotted,
  OVER,
  Plate,
  PoolRings,
  plain,
  rope,
  StrikeMark,
  standIn,
  stretch,
} from './shapes';

/**
 * The page's side of the rough tests of the tow and of a whirlpool, for
 * development only: `main.ts` loads this file on a development server and
 * never otherwise. Plain shapes and words; what is worth keeping is in
 * `packages/shared/src/playtest`.
 */
export interface PlaytestWorld {
  boats: Boats;
  ownId(): string | undefined;
  ask(request: PlaytestRequest): void;
  /** Seconds on the clock that boats are drawn by. */
  page(): number;
  say(words: string, lasts?: number): void;
  play(effect: 'tug' | 'plunk' | 'escape' | 'bowl' | 'whisper' | 'level' | 'nibble'): void;
  splash(x: number, z: number, droplets: number, power: number): void;
  shake(pixels: number, seconds: number): void;
  /** Where a player on a deck stands in the world. */
  player: THREE.Vector3;
}

/** One frame, as the page has it. */
export interface PlaytestFrame {
  now: number;
  delta: number;
  /** Whether the thumb, the mouse button or the space bar is down. */
  held: boolean;
}

const GOOD = '#8fd694';
const WARN = '#ffd84a';
const BAD = '#ff6a5a';
const TINTS = {
  looks: 0x59687a,
  swims: 0x59687a,
  runs: 0x8a4a4a,
  dives: 0x24344a,
  rests: 0x93a59a,
};
const SAYS_EVERY = 0.1;
/** The sea is drawn this much shorter up the screen than it is: the sine of the camera's slant. */
const SQUEEZED = 0.53;
/** The camera turns once the thing has swum so far off the way up the screen, in radians, for so long. */
const ASIDE = 0.6;
const ASIDE_SECONDS = 0.5;
/** A rope is drawn in three colours by how much it bears. */
const ROPES = [0xf4ead0, 0xffd84a, 0xff6a5a] as const;
const COATS = [0x3f7fae, 0xa8553f] as const;

interface Pool {
  strength: PoolStrength;
  boat: string;
  suit: boolean;
  course: Course<PoolStretch['kind']>;
  rings: PoolRings;
  free: ReadonlySet<string>;
  down: Map<string, { at: number; from: Pose }>;
  hums: number;
}

interface Tow {
  page: TowPage;
  plate: Plate;
  marks: Map<number, StrikeMark>;
  ropes: Map<string, THREE.Mesh>;
  ended: number | undefined;
  mood: string;
  wave: number;
}

export class PlaytestShow {
  readonly group = new THREE.Group();
  readonly hud: PlaytestHud;
  /** Leaning by where the boat should go on the screen, rather than by the boat's own left and right. */
  byScreen = true;
  /** Whether the camera turns after the tow on an upright phone. */
  turnsCamera = true;
  /** Where the stick or the keys push, over the sea, up to 1 long. */
  readonly push = { x: 0, z: 0 };

  private readonly world: PlaytestWorld;
  private readonly clock = new RoomClock();
  private tow: Tow | undefined;
  private pool: Pool | undefined;
  private isGuest = false;
  private held = false;
  private wasHeld = false;
  private saidAt = 0;
  private saidHeld = false;
  private touchedAt = 0;
  private backs = 0;
  private readonly crews = new Map<string, THREE.Group>();
  private readonly paints = {
    edge: plain(0xff6a5a),
    fill: dotted(0xff6a5a, 0.55),
    ropes: ROPES.map((hex) => plain(hex)),
  };
  private readonly from = new THREE.Vector3();
  private readonly to = new THREE.Vector3();

  constructor(world: PlaytestWorld) {
    this.world = world;
    this.hud = new PlaytestHud(() => this.press());
    this.group.name = 'playtest';
  }

  get isOn(): boolean {
    return this.tow !== undefined || this.pool !== undefined;
  }

  // ------------------------------------------------------------ what the room says

  hear(message: PlaytestMessage): void {
    const page = this.world.page();
    this.clock.hear(message.now, page);
    this.tow?.page.hear(message, page);
    switch (message.type) {
      case 'tow': {
        this.clear();
        const { way, boat } = message;
        const own = new TowPage(PLAYTEST.tow, way, boat, this.world.ownId() ?? '');
        own.hear(message, page);
        const plate = new Plate();
        this.group.add(plate.root);
        this.tow = {
          page: own,
          plate,
          marks: new Map(),
          ropes: new Map(),
          ended: undefined,
          mood: '',
          wave: 0,
        };
        this.begins(boat, page);
        break;
      }
      case 'told': {
        if (message.boat !== this.tow?.page.boatId) break;
        const { what } = message;
        if (what === 'struck') {
          this.world.shake(3, 0.4);
          this.world.play('plunk');
        } else if (what === 'parted') this.world.play('escape');
        else if (what === 'hooked') this.world.play('tug');
        break;
      }
      case 'ended':
        if (this.tow) this.tow.ended = page;
        this.world.play(message.how === 'won' ? 'level' : 'escape');
        break;
      case 'pool': {
        this.clear();
        const { strength, boat, suit, stretches } = message;
        const course = new Course<PoolStretch['kind']>();
        course.add(...stretches);
        const rings = new PoolRings(PLAYTEST.whirl.strengths[strength]);
        this.group.add(rings.mesh);
        const free = new Set<string>();
        this.pool = { strength, boat, suit, course, rings, free, down: new Map(), hums: 0 };
        this.begins(boat, page);
        break;
      }
      case 'drifts':
        this.pool?.course.add(...message.stretches);
        break;
      case 'free':
        if (this.pool) this.pool.free = new Set(message.boats);
        break;
      case 'taken':
        this.pool?.down.set(message.boat, { at: message.at, from: message.from });
        if (message.boat === this.pool?.boat) {
          this.world.play('whisper');
          this.world.shake(2, 0.6);
        }
        break;
      case 'out':
        this.pool?.down.clear();
        for (const id of this.world.boats.list) this.world.boats.sink(id.split(' ')[0] ?? '', 0);
        break;
      case 'over':
        this.clear();
        break;
    }
  }

  private begins(boat: string, page: number): void {
    this.isGuest = boat !== this.world.ownId();
    this.touchedAt = page;
    document.body.classList.add('in-playtest');
  }

  clear(): void {
    document.body.classList.remove('in-playtest');
    for (const child of [...this.group.children]) this.group.remove(child);
    this.crews.clear();
    this.tow = undefined;
    this.pool = undefined;
    this.backs = 0;
    this.hud.show(undefined);
  }

  // ------------------------------------------------------------ what the player does

  /** The thumb's button, or the line where there is none on. */
  private press(): void {
    if (this.pool) {
      if (this.isGuest) this.world.ask({ type: 'jump' });
      return;
    }
    if (!this.tow) return;
    this.world.ask({ type: this.tow.page.hand?.on ? 'letGo' : 'throw' });
  }

  /** Sails the player's own boat where a line or the water has a part in it. */
  sails(boat: Boat, at: Sailing, steer: Steer, seconds: number, sea: Waters): Sailing | undefined {
    const now = this.world.page();
    if (this.pool) return this.swirls(this.pool, boat, at, steer, seconds, sea, now);
    if (!this.tow) return undefined;
    const { page } = this.tow;
    const asked = page.way === 'swing' && page.line?.on ? this.leans(at, steer, now) : steer;
    this.backs = Math.max(0, -asked.ahead);
    const next =
      page.sails(boat, at, asked, now, seconds, sea) ?? sail(boat, at, asked, seconds, sea);
    const others = page.lines
      .filter(({ id }) => id !== page.boatId)
      .flatMap(({ id }) => this.world.boats.of(id) ?? []);
    return easedApart(boat, next, others, seconds, sea);
  }

  /** The push over the sea, as leaning to one side of the line and holding back against it. */
  private leans(at: Pose, steer: Steer, now: number): Steer {
    if (!this.byScreen) return steer;
    const { page } = this.tow ?? {};
    const hook = page?.line && page.hook(page.line.slot, now);
    const strength = Math.hypot(this.push.x, this.push.z);
    if (!hook || strength < 0.05) return { ahead: 0, turn: 0 };
    const far = Math.max(0.1, Math.hypot(hook.x - at.x, hook.z - at.z));
    const [ux, uz] = [(hook.x - at.x) / far, (hook.z - at.z) / far];
    const along = this.push.x * ux + this.push.z * uz;
    // To the right of a heading (x, z) is (-z, x).
    const aside = -this.push.x * uz + this.push.z * ux;
    return { ahead: along, turn: Math.max(-1, Math.min(1, aside * 1.3)) };
  }

  private swirls(
    pool: Pool,
    boat: Boat,
    at: Sailing,
    steer: Steer,
    seconds: number,
    sea: Waters,
    now: number,
  ): Sailing | undefined {
    const t = this.clock.at(now);
    const mid = pool.course.at(t);
    if (!mid) return undefined;
    const down = pool.down.get(pool.boat);
    if (down) {
      const { x, z, facing } = goesDown(PLAYTEST.whirl, down.from, mid, t - down.at);
      return { x, z, facing, vx: 0, vz: 0, spin: 0 };
    }
    if (pool.free.has(pool.boat)) return undefined;
    const rules = PLAYTEST.whirl.strengths[pool.strength];
    return swirled(PLAYTEST.whirl, rules, mid, boat, at, steer, seconds, sea, this.held);
  }

  // ------------------------------------------------------------ one frame

  update(frame: PlaytestFrame): void {
    if (!this.isOn) return;
    const { now, delta, held } = frame;
    this.wasHeld = this.held;
    this.held = held;
    if (held || Math.hypot(this.push.x, this.push.z) > 0.05) this.touchedAt = now;
    this.speak(now);
    this.drawCrews();
    if (this.tow) this.drawTow(this.tow, frame);
    if (this.pool) this.drawPool(this.pool, now, delta);
    this.hud.show(this.tow ? this.towWords(this.tow, now) : this.poolWords(now));
  }

  private speak(now: number): void {
    if (now - this.saidAt < SAYS_EVERY && this.held === this.saidHeld) return;
    this.saidAt = now;
    this.saidHeld = this.held;
    const { held, backs } = this;
    const idle = now - this.touchedAt;
    this.world.ask({ type: 'hand', t: this.clock.at(now), held, backs, idle });
  }

  private drawTow(tow: Tow, { now, delta }: PlaytestFrame): void {
    const { page, plate } = tow;
    const { boats } = this.world;
    const own = boats.of(page.boatId)?.at;
    // One press throws a line, and from then on it holds.
    if (this.held && !this.wasHeld && !page.hand?.on && !tow.ended) {
      this.world.ask({ type: 'throw' });
    }
    page.work(own, this.held, now, delta);
    const mood = page.now(now)?.way.kind ?? 'looks';
    const beast = page.beast(now);
    if (!beast) return;
    if (mood !== tow.mood) {
      if (mood === 'dives' || tow.mood === 'dives') {
        this.world.splash(beast.x, beast.z, 30, 2.4);
        this.world.play('plunk');
      }
      tow.mood = mood;
    }
    plate.root.position.set(beast.x, 0, beast.z);
    plate.root.rotation.y = beast.facing;
    plate.show(TINTS[mood], mood === 'dives' ? 0.4 : 1);
    if (now - tow.wave > 0.25 && mood !== 'dives') {
      tow.wave = now;
      for (const hook of [1, 2]) {
        const spot = page.hook(hook, now);
        if (spot) boats.wake.add(spot.x, spot.z, 0, 0, 1, 2.6, 2);
      }
    }
    this.drawMarks(tow, now);
    for (const line of page.lines) this.drawRope(tow, line, now);
  }

  private drawMarks({ page, marks }: Tow, now: number): void {
    const t = page.clock.at(now);
    const { warning } = page.rules.swing.marks;
    for (const { id, x, z, radius, lands } of page.marks) {
      let mark = marks.get(id);
      if (!mark && lands > t) {
        mark = new StrikeMark(radius, this.paints);
        mark.root.position.set(x, 0, z);
        this.group.add(mark.root);
        marks.set(id, mark);
      }
      if (!mark) continue;
      mark.show(1 - Math.max(0, lands - t) / warning);
      if (lands > t) continue;
      mark.drop();
      marks.delete(id);
      this.world.splash(x, z, 26, 2.6);
      this.world.play('nibble');
    }
  }

  private drawRope(tow: Tow, line: TowPage['lines'][number], now: number): void {
    const { page, ropes } = tow;
    let mesh = ropes.get(line.id);
    const boat = this.world.boats.of(line.id);
    const hook = page.hook(line.slot, now);
    if (!line.on || !boat || !hook) {
      if (mesh) mesh.visible = false;
      return;
    }
    if (!mesh) {
      mesh = rope(this.paints.ropes[0] ?? this.paints.edge);
      ropes.set(line.id, mesh);
      this.group.add(mesh);
    }
    mesh.visible = true;
    const strain = line.id === page.boatId ? page.strain.value : line.strain;
    const paint = this.paints.ropes[strain > 0.66 ? 2 : strain > 0.33 ? 1 : 0];
    if (paint) mesh.material = paint;
    // From the bow where it is towed, from the stern where it pulls.
    const end = (page.way === 'swing' ? 0.42 : -0.4) * boat.boat.length;
    const { boats } = this.world;
    if (boats.deckAt(line.id, 0, end, 0, this.from) === undefined) return;
    this.from.y += 0.5;
    stretch(mesh, this.from, this.to.set(hook.x, OVER + 0.2, hook.z));
  }

  private drawCrews(): void {
    const { boats } = this.world;
    for (const entry of boats.list) {
      const id = entry.split(' ')[0] ?? '';
      const boat = boats.of(id)?.boat;
      if (!id.startsWith('stand-in') || !boat) continue;
      let crew = this.crews.get(id);
      if (!crew) {
        crew = standIn(COATS[this.crews.size % COATS.length] ?? COATS[0]);
        this.crews.set(id, crew);
        this.group.add(crew);
      }
      const way = boats.deckAt(id, boat.helm.x, boat.helm.z, 0, crew.position);
      crew.visible = way !== undefined;
      crew.rotation.y = way ?? 0;
    }
    for (const [id, crew] of this.crews) if (!boats.of(id)) crew.visible = false;
  }

  private drawPool(pool: Pool, now: number, delta: number): void {
    const t = this.clock.at(now);
    const mid = pool.course.at(t);
    if (!mid) return;
    const { rings } = pool;
    rings.mesh.position.set(mid.x, OVER, mid.z);
    rings.update(now);
    rings.mesh.visible = pool.course.on(t)?.kind !== 'closes';
    for (const [id, { at, from }] of pool.down) {
      this.world.boats.sink(id, goesDown(PLAYTEST.whirl, from, mid, t - at).depth);
    }
    // It hums, and beats quicker the nearer one is.
    const far = Math.hypot(this.world.player.x - mid.x, this.world.player.z - mid.z);
    const { heard } = PLAYTEST.whirl;
    pool.hums -= delta;
    if (far > heard || pool.hums > 0 || pool.down.size > 0) return;
    pool.hums = 0.35 + (far / heard) * 2.6;
    this.world.play('bowl');
  }

  // ------------------------------------------------------------ words

  private towWords(tow: Tow, now: number): HudView {
    const { page } = tow;
    const { hand, line } = page;
    const strength = { name: 'It', share: page.strength, colour: '#cfe4ff' };
    if (page.end) {
      const { how, seconds } = page.end;
      const cue = how === 'won' ? `Tired out in ${seconds} seconds` : 'It has gone';
      return { title: 'Over', cue, alarm: false, bars: [strength] };
    }
    const at = this.world.boats.of(page.boatId)?.at;
    const mood = page.now(now);
    const kind = mood?.way.kind ?? 'looks';
    const title = page.way === 'swing' ? 'It tows you' : 'You pull against it';
    if (!hand?.on) {
      const near = at && page.inReach(at, now);
      const cue = line?.wet
        ? 'Struck! Your crew gets up...'
        : near
          ? 'Throw a line!'
          : kind === 'dives'
            ? 'It is under. Wait'
            : 'Sail nearer, it comes round';
      return {
        ...{ title, cue, alarm: near === true, bars: [strength] },
        ...(near && { button: 'Throw a line' }),
      };
    }
    const wet = line?.wet === true;
    const left = mood?.left ?? 0;
    const strain = page.strain.value;
    const colour = strain > 0.66 ? BAD : strain > 0.33 ? WARN : GOOD;
    const bars: HudView['bars'][number][] = [strength, { name: 'Strain', share: strain, colour }];
    if (page.way === 'haul') {
      const { taut } = page;
      const good = taut >= page.rules.haul.taut && taut <= 1;
      bars.push({
        ...{ name: 'Taut', share: taut / 1.6, from: page.rules.haul.taut / 1.6, until: 1 / 1.6 },
        colour: good ? GOOD : taut > 1 ? BAD : '#cfe4ff',
      });
      const cue =
        taut > 1
          ? 'Too taut! Let run, ease off'
          : taut < page.rules.haul.taut
            ? 'Slack: sail away, or hold to reel'
            : 'Good. Keep it so';
      return { title, cue, alarm: taut > 1, bars, button: 'Let go' };
    }
    const cues = {
      looks: 'Hold!',
      swims: 'Hold!',
      runs: 'LET IT RUN',
      dives: 'It dives. LET IT RUN',
      rests: 'Hold, and back away from it!',
    } as const;
    const comes = mood?.way.comes;
    const next =
      comes && left < 1.6
        ? comes === 'runs' || comes === 'dives'
          ? 'Get ready to let go...'
          : 'Get ready to hold...'
        : ' ';
    const isWrong = this.held === (kind === 'runs' || kind === 'dives');
    const cue = wet ? 'Struck! Your crew gets up...' : cues[kind];
    return { title, cue, next, alarm: isWrong && !wet, bars, button: 'Let go' };
  }

  private poolWords(now: number): HudView | undefined {
    const { pool } = this;
    if (!pool) return undefined;
    const t = this.clock.at(now);
    const mid = pool.course.at(t);
    const at = this.world.boats.of(pool.boat)?.at;
    if (!mid || !at) return undefined;
    const { whirl } = PLAYTEST;
    const rules = whirl.strengths[pool.strength];
    const far = Math.hypot(at.x - mid.x, at.z - mid.z);
    const title = `Whirlpool, ${pool.strength}: ${Math.max(0, Math.round(far - rules.black))} m`;
    const fate = pool.suit ? 'You have a diving suit' : 'No suit: it knocks you out';
    const down = pool.down.get(pool.boat);
    if (down) {
      const since = t - down.at;
      const cue =
        since < whirl.sinks
          ? 'Down you go!'
          : pool.suit
            ? 'Your hat closes with a click. The drowned city would begin here.'
            : 'A light, a window, a stone face... You would wake at the shrine.';
      return { title: 'The black ring', cue, alarm: false, bars: [] };
    }
    const bars = [
      {
        name: 'Near',
        share: 1 - (far - rules.black) / (rules.curl + 30 - rules.black),
        colour: far < rules.pull ? BAD : far < rules.curl ? WARN : GOOD,
      },
    ];
    const jump = this.isGuest ? { button: 'Jump off' } : {};
    if (pool.free.has(pool.boat)) {
      return { title, cue: 'It lets you be', alarm: false, next: fate, bars, ...jump };
    }
    const ring = ringAt(whirl, rules, far);
    const words: Record<typeof ring, string> = {
      none: 'Calm sea',
      heard: 'Something hums',
      near: 'A whirlpool is near',
      curl: this.isGuest ? 'The water turns the boat' : 'It turns you. Steer out, or ride it',
      pull: this.isGuest ? 'It draws you in!' : 'It draws you in! STEER OUT',
      black: 'No way back',
    };
    const next = ring === 'pull' && !this.isGuest ? 'Or hold on, and go down with it' : fate;
    return { title, cue: words[ring], alarm: ring === 'pull', next, bars, ...jump };
  }

  // ------------------------------------------------------------ for the page

  /**
   * Moves the camera between the player and what matters, as far as both stay
   * in the picture: less to the sides of an upright phone than up and down it.
   */
  lead(focus: THREE.Vector3, rig: Pick<CameraRig, 'span' | 'yawAngle'>): void {
    const now = this.world.page();
    const there = this.tow?.page.beast(now) ?? this.pool?.course.at(this.clock.at(now));
    if (!there) {
      this.led.set(0, 0);
      return;
    }
    const { x, z } = this.world.player;
    const [dx, dz] = [there.x - x, there.z - z];
    const far = Math.hypot(dx, dz);
    const share = this.tow ? 0.5 : far < PLAYTEST.whirl.strengths.fair.curl ? 0.3 : 0;
    const { span, yawAngle } = rig;
    const [sin, cos] = [Math.sin(yawAngle), Math.cos(yawAngle)];
    const within = (value: number, most: number): number =>
      Math.max(-most, Math.min(most, value * share));
    const right = within(dx * cos - dz * sin, span.width * 0.24);
    const up = within(-dx * sin - dz * cos, (span.height / SQUEEZED) * 0.12);
    this.led.x += (right - this.led.x) * 0.06;
    this.led.y += (up - this.led.y) * 0.06;
    focus.x += this.led.x * cos - this.led.y * sin;
    focus.z += -this.led.x * sin - this.led.y * cos;
  }

  private readonly led = new THREE.Vector2();

  /**
   * On an upright phone, steps of an eighth to turn the camera by so that the
   * thing swims up the picture, where there is room for it, and not out of its side.
   */
  turns(yaw: number, delta: number): number {
    const beast = this.turnsCamera && this.tow?.page.beast(this.world.page());
    if (!beast || !this.tow?.page.line?.on) return 0;
    // Up the screen is away from the camera, which stands at `yaw`.
    const off = oneTurn(beast.facing + Math.PI - yaw);
    this.asideFor = Math.abs(off) > ASIDE ? this.asideFor + delta : 0;
    if (this.asideFor < ASIDE_SECONDS) return 0;
    this.asideFor = 0;
    return Math.round(off / (Math.PI / 4));
  }

  private asideFor = 0;

  /** The way out, a little ahead of the boat, for the marker in the world. */
  wayOut(out: THREE.Vector3): THREE.Vector3 | undefined {
    const { pool } = this;
    if (!pool || pool.free.has(pool.boat) || pool.down.has(pool.boat) || this.isGuest) {
      return undefined;
    }
    const mid = pool.course.at(this.clock.at(this.world.page()));
    const at = this.world.boats.of(pool.boat)?.at;
    if (!mid || !at) return undefined;
    const rules = PLAYTEST.whirl.strengths[pool.strength];
    if (Math.hypot(at.x - mid.x, at.z - mid.z) > rules.curl) return undefined;
    const way = oneTurn(wayOut(at, mid));
    return out.set(at.x + Math.sin(way) * 9, 0.6, at.z + Math.cos(way) * 9);
  }

  /** The arrow at the edge of the screen for whoever is aboard. */
  ahead(): SeaMark[] {
    const { x, z } = this.world.player;
    const now = this.world.page();
    if (this.tow) {
      const beast = this.tow.page.beast(now);
      const isSeen = beast && Math.hypot(beast.x - x, beast.z - z) < 24;
      if (!beast || isSeen) return [];
      return [{ name: 'It', ...beast, away: Math.hypot(beast.x - x, beast.z - z) }];
    }
    const mid = this.pool?.course.at(this.clock.at(now));
    if (!mid) return [];
    const away = Math.hypot(mid.x - x, mid.z - z);
    // Within so many metres its name blinks.
    const isOut = away < PLAYTEST.whirl.blinks && Math.floor(now * 2.5) % 2 === 1;
    return [{ name: isOut ? '!!!!' : 'Whirlpool', x: mid.x, z: mid.z, away }];
  }

  /** How dark it is around the picture on the way down, from 0 to 1. */
  get closing(): number {
    const { pool } = this;
    const down = pool?.down.get(pool.boat);
    if (!pool || !down) return 0;
    const since = this.clock.at(this.world.page()) - down.at;
    return Math.max(0, Math.min(1, since / PLAYTEST.whirl.sinks));
  }

  /** Whether the way down is over, and only words are left. */
  get isBelow(): boolean {
    return this.closing >= 1;
  }
}
