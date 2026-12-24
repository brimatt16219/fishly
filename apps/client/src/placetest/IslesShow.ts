import { PLACE_TESTS } from '@fishly/content';
import {
  type Bridge,
  bridgesOf,
  fromView,
  type Heights,
  heightsOf,
  type IslesView,
  isBridgeOpen,
  isInTime,
  isleOf,
  islesStep,
  oneTurn,
  type PlaceNews,
  postOf,
  type Someone,
  type StandsAt,
  standsUp,
  swingAt,
} from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { HudView } from '../playtest/PlaytestHud';
import { dotted, plain } from '../playtest/shapes';
import { Boxes, box, flat, free, paintOf, span } from './boxes';
import { GOOD, onTwos, PALE, type PlaceFrame, type PlaceShow, type PlaceStage, WARN } from './show';

const RULES = PLACE_TESTS.isles;
const AT = PLACE_TESTS.at.isles;
/** How high the lowest isles hang over the cloud. */
const LOWEST = 3.4;
const CLOUD = 0.3;
const WALKS = 4;
const SAYS_EVERY = 0.1;
const DROPS = 12;
const RIMS = RULES.isles.filter(({ fixed }) => fixed !== undefined).map(({ colour }) => colour);

interface Isle {
  id: string;
  root: THREE.Group;
  rims: THREE.Mesh[];
  shade: THREE.Mesh;
  line: THREE.Mesh;
  top: THREE.Vector3;
  /** What swings at its post, and the plate it comes to at the end of its swing. */
  handle: THREE.Group | undefined;
  plate: THREE.Mesh | undefined;
}

/** Discs on lines, which go up with whoever stands on them. */
export class IslesShow implements PlaceShow<IslesView> {
  readonly root = new THREE.Group();
  readonly wide = true;
  readonly zoom = 1;
  readonly hides = false;
  private readonly stage: PlaceStage;
  private view: IslesView | undefined;
  private at: StandsAt = { on: 'near', ...fromView(-5, -8), facing: 0 };
  private others: readonly Someone[] = [];
  private readonly shown = new Map<string, StandsAt>();
  private readonly bridges: readonly Bridge[] = bridgesOf(RULES);
  private readonly planks = new Map<string, { whole: THREE.Mesh; stubs: THREE.Mesh[] }>();
  private readonly isles: Isle[];
  private readonly drops: THREE.Mesh[] = [];
  private readonly glow = plain(paintOf('windowLit'));
  private readonly blue = plain(paintOf('window'));
  private readonly pond: THREE.Mesh;
  private saidAt = 0;
  private said = '';
  private beat = 0;
  private wasHeld = false;
  private wasDone = 0;
  private missedAt = -10;
  private readonly a = new THREE.Vector3();
  private readonly b = new THREE.Vector3();

  constructor(stage: PlaceStage) {
    this.stage = stage;
    this.root.position.set(AT.x, 0, AT.z);
    const cloud = flat(new THREE.PlaneGeometry(110, 110), plain(paintOf('cloudBlue')), CLOUD);
    cloud.renderOrder = 0;
    this.root.add(cloud);
    this.isles = RULES.isles.map((isle) => this.makeIsle(isle.id));
    for (const bridge of this.bridges) this.makeBridge(bridge);
    const { pond, to } = RULES.fall;
    this.pond = flat(new THREE.CircleGeometry(1.5, 14), this.blue, 0.03);
    const spot = fromView(pond.right, pond.away);
    this.pond.position.set(spot.x, 0.03, spot.z);
    this.isles.find(({ id }) => id === to)?.root.add(this.pond);
    for (let i = 0; i < DROPS; i++) {
      // Every sixth is a fish.
      const isFish = i % 6 === 0;
      const drop = box(
        isFish ? 'coralOrange' : 'poolFilm',
        isFish ? [0.35, 0.3, 0.7] : [0.5, 0.5, 0.5],
        false,
      );
      this.drops.push(drop);
      this.root.add(drop);
    }
  }

  private makeIsle(id: string): Isle {
    const isle = isleOf(RULES, id);
    if (!isle) throw new Error(`There is no isle ${id}`);
    const { radius, colour, fixed } = isle;
    const root = new THREE.Group();
    const { x, z } = fromView(isle.right, isle.away);
    root.position.set(x, LOWEST, z);
    const top = fixed === undefined ? colour : 'rockLight';
    root.add(
      new Boxes()
        .drum(top, radius, 0.12, [0, -0.12, 0], radius, 20)
        .drum('rockDark', radius * 0.86, 1.6, [0, -2.4, 0], radius * 0.3, 10)
        .mesh(),
    );
    // Its rim is painted as that of the step that hangs as high, so that level can be told by it.
    const rims = RIMS.map((paint) => {
      const rim = new Boxes().drum(paint, radius, 0.7, [0, -0.82, 0], radius * 0.94, 20).mesh();
      root.add(rim);
      return rim;
    });
    const shade = flat(new THREE.CircleGeometry(radius, 20), dotted(0x2f4a6e, 0.45), 0);
    shade.position.set(x, CLOUD + 0.04, z);
    const line = box('rope', [0.3, 0.3, 1], false);
    this.root.add(root, shade, line);
    const made: Isle = {
      id,
      root,
      rims,
      shade,
      line,
      top: new THREE.Vector3(),
      handle: undefined,
      plate: undefined,
    };
    if (fixed !== undefined) return made;
    // The post, an arm on it, and from the arm what the hand takes hold of.
    const { right, away } = RULES.post;
    const foot = fromView(right, away);
    const post = new THREE.Group();
    post.position.set(foot.x, 0, foot.z);
    post.rotation.y = Math.PI / 4;
    post.add(
      new Boxes()
        .box('post', [0.35, 3, 0.35], [-1.1, 0, 0])
        .box('post', [2.2, 0.3, 0.35], [-0.1, 2.8, 0])
        .mesh(),
    );
    const plate = box('iron', [0.25, 0.9, 0.7]);
    plate.position.set(1.35, 0.7, 0);
    const lit = box('windowLit', [0.35, 1.1, 0.9]);
    lit.position.set(1.4, 0.6, 0);
    lit.visible = false;
    const handle = new THREE.Group();
    handle.position.set(0, 2.8, 0);
    handle.add(
      new Boxes()
        .box('rope', [0.14, 1.6, 0.14], [0, -1.6, 0])
        .box('coralRed', [0.55, 0.6, 0.55], [0, -2.1, 0])
        .mesh(),
    );
    post.add(plate, lit, handle);
    root.add(post);
    return { ...made, handle, plate: lit };
  }

  private makeBridge(bridge: Bridge): void {
    const paint = bridge.isStair ? 'rockLight' : 'plank';
    const whole = box(paint, [RULES.bridge, 0.16, 1], false);
    this.root.add(whole);
    // What is left of it while it is drawn in: a stub at each end.
    const stubs = bridge.isStair
      ? []
      : [
          box('plankDark', [RULES.bridge, 0.16, 0.7], false),
          box('plankDark', [RULES.bridge, 0.16, 0.7], false),
        ];
    this.root.add(...stubs);
    this.planks.set(bridge.id, { whole, stubs });
  }

  tell(view: IslesView): void {
    this.view = view;
  }

  people(people: readonly Someone[]): void {
    this.others = people.filter(({ id }) => id !== this.stage.ownId());
  }

  put(at: StandsAt): void {
    this.at = { ...at };
    this.said = '';
  }

  news(news: PlaceNews): void {
    const { stage } = this;
    if (news.type === 'tugged') stage.play('tug');
    else if (news.type === 'missed') {
      stage.play('click-slow');
      if (news.id === stage.ownId()) this.missedAt = performance.now() / 1000;
    } else if (news.type === 'goes') {
      stage.play('whisper');
      if (!stage.isCalm()) stage.shake(1, 0.5);
    }
  }

  private heights(t: number): Heights {
    return heightsOf(RULES, this.view?.hangs ?? {}, t);
  }

  private standing(at: StandsAt, heights: Heights): number {
    return LOWEST + standsUp(this.bridges, heights, at) * RULES.height;
  }

  /** The isle whose post is in reach. */
  private get post(): string | undefined {
    const isle = isleOf(RULES, this.at.on);
    if (!isle || isle.fixed !== undefined) return undefined;
    const { x, z } = postOf(RULES, isle);
    return Math.hypot(this.at.x - x, this.at.z - z) <= RULES.post.reach ? isle.id : undefined;
  }

  walk({ t, delta, push, held, pressed }: PlaceFrame): { moved: number; facing: number } {
    const { at, stage } = this;
    const heights = this.heights(t);
    const strength = Math.hypot(push.x, push.z);
    let moved = 0;
    const holds = held && this.post !== undefined && this.view?.way === 'pull';
    if (strength > 0.05 && !holds) {
      const far = (Math.min(1, strength) * WALKS * delta) / strength;
      const to = { x: at.x + push.x * far, z: at.z + push.z * far };
      const next = islesStep(RULES, this.bridges, heights, at, to);
      moved = Math.hypot(next.x - at.x, next.z - at.z);
      const way = Math.atan2(push.x, push.z);
      const facing = at.facing + oneTurn(way - at.facing) * Math.min(1, delta * 12);
      this.at = { ...next, facing };
    }
    if (pressed && this.view?.way === 'tug' && this.post) stage.ask({ type: 'tug', t });
    if (holds !== this.wasHeld) {
      this.wasHeld = holds;
      stage.ask({ type: 'hold', held: holds });
    }
    stage.player.set(AT.x + this.at.x, this.standing(this.at, heights), AT.z + this.at.z);
    const { on, x, z, facing } = this.at;
    const text = `${on} ${x.toFixed(2)} ${z.toFixed(2)} ${facing.toFixed(1)}`;
    if (text !== this.said && t - this.saidAt >= SAYS_EVERY) {
      this.saidAt = t;
      this.said = text;
      stage.ask({ type: 'at', ...this.at });
    }
    return { moved, facing };
  }

  focus(out: THREE.Vector3): void {
    const { player, rig } = this.stage;
    // A little towards the middle of them all, and more of what is above than below.
    const upright = rig.span.height > rig.span.width;
    const share = upright ? 0.45 : 0.6;
    const middle = fromView(1, 3);
    out.set(
      player.x + (AT.x + middle.x - player.x) * share,
      player.y,
      player.z + (AT.z + middle.z - player.z) * share,
    );
  }

  update({ t }: PlaceFrame): HudView {
    const { view } = this;
    if (!view) return { title: 'Isles on lines', cue: ' ', alarm: false, bars: [] };
    const heights = this.heights(t);
    for (const isle of this.isles) this.drawIsle(isle, view, heights, t);
    this.drawBridges(heights);
    this.drawFall(heights, t);
    for (const one of this.others) this.drawOther(one, heights);
    this.beats(view, t);
    const done = Object.values(view.done).filter(Boolean).length;
    if (done > this.wasDone) this.stage.play(done === 3 ? 'questDone' : 'questStep');
    this.wasDone = done;
    return this.words(view, heights, t);
  }

  private drawIsle(isle: Isle, view: IslesView, heights: Heights, t: number): void {
    const { height } = heights(isle.id);
    isle.root.position.y = LOWEST + height * RULES.height;
    const level = Math.round(height);
    isle.rims.forEach((rim, i) => {
      rim.visible = i === level;
    });
    const swing = swingAt(RULES, view.swung, onTwos(t));
    // At its end at every whole swing, and at the other in the middle of it.
    const lean = Math.cos(swing * Math.PI * 2);
    const { x, y, z } = isle.root.position;
    const behind = fromView(0, isle.handle ? 3 : 1.6);
    const sway = fromView(lean * (isle.handle ? 1 : 0.3), 0);
    this.a.set(x + behind.x, y, z + behind.z);
    isle.top.set(this.a.x + sway.x * 2, y + 30, this.a.z + sway.z * 2);
    this.span(isle.line, this.a, isle.top);
    if (!isle.handle || !isle.plate) return;
    // By whole steps, so that its end goes from pixel to pixel.
    isle.handle.rotation.z = Math.round(lean * 8) * 0.075;
    const canGo = (view.hangs[isle.id]?.to ?? 0) < RULES.heights && heights(isle.id).isStill;
    isle.plate.visible = view.way === 'tug' && canGo && isInTime(RULES, view.swung, t);
    isle.handle.visible = canGo;
  }

  private span(mesh: THREE.Object3D, from: THREE.Vector3, to: THREE.Vector3): void {
    const { root } = this;
    span(mesh, from.clone().add(root.position), to.clone().add(root.position));
    mesh.position.sub(root.position);
  }

  private drawBridges(heights: Heights): void {
    for (const bridge of this.bridges) {
      const planks = this.planks.get(bridge.id);
      if (!planks) continue;
      const open = isBridgeOpen(bridge, heights);
      const up = (id: string): number => LOWEST + heights(id).height * RULES.height - 0.06;
      this.a.set(bridge.from.x, up(bridge.a.id), bridge.from.z);
      this.b.set(bridge.to.x, up(bridge.b.id), bridge.to.z);
      planks.whole.visible = open;
      if (open) this.span(planks.whole, this.a, this.b);
      const [first, last] = planks.stubs;
      if (!first || !last) continue;
      const way = Math.atan2(this.b.x - this.a.x, this.b.z - this.a.z);
      for (const [stub, end] of [
        [first, this.a],
        [last, this.b],
      ] as const) {
        stub.visible = !open;
        stub.position.copy(end);
        stub.rotation.y = way;
      }
    }
  }

  private drawFall(heights: Heights, t: number): void {
    const { from, to, right, pond } = RULES.fall;
    const [upper, lower] = [isleOf(RULES, from), isleOf(RULES, to)];
    if (!upper || !lower) return;
    const [high, low] = [heights(from).height, heights(to).height];
    const isIn = high > low + 0.3;
    this.pond.material = isIn ? this.glow : this.blue;
    const start = fromView(
      upper.right + right,
      upper.away - Math.sqrt(upper.radius ** 2 - right ** 2),
    );
    const over = LOWEST + high * RULES.height;
    // Into the pond from above. From anywhere else it only drips off the rim, into the cloud.
    const end = isIn
      ? fromView(lower.right + pond.right, lower.away + pond.away)
      : { x: start.x + (start.x - fromView(upper.right, upper.away).x) * 0.12, z: start.z + 0.4 };
    const under = isIn ? LOWEST + low * RULES.height : CLOUD;
    const rate = isIn ? 0.75 : 0.5;
    this.drops.forEach((drop, i) => {
      const share = (onTwos(t) * rate + i / DROPS) % 1;
      drop.visible = isIn || i % 3 === 1;
      drop.position.set(
        start.x + (end.x - start.x) * share,
        over + (under - over) * share * share + (isIn ? share * (1 - share) * 2 : 0),
        start.z + (end.z - start.z) * share,
      );
    });
  }

  private drawOther(one: Someone, heights: Heights): void {
    let shown = this.shown.get(one.id);
    if (!shown || Math.hypot(shown.x - one.x, shown.z - one.z) > 4) shown = { ...one };
    shown.x += (one.x - shown.x) * 0.2;
    shown.z += (one.z - shown.z) * 0.2;
    shown.facing += oneTurn(one.facing - shown.facing) * 0.2;
    shown.on = one.on;
    this.shown.set(one.id, shown);
    const figure = this.stage.figure(one.id);
    figure.position.set(AT.x + shown.x, this.standing(shown, heights), AT.z + shown.z);
    figure.rotation.y = shown.facing;
  }

  /** A click at the end of every swing, for whoever is at a post. */
  private beats(view: IslesView, t: number): void {
    const beat = Math.floor((t - view.swung) / RULES.swings);
    if (beat === this.beat) return;
    this.beat = beat;
    if (view.way === 'tug' && this.post) this.stage.play('click-fast');
  }

  private words(view: IslesView, heights: Heights, t: number): HudView {
    const { rose, crossed, fell } = view.done;
    const step = !rose ? 1 : !crossed ? 2 : 3;
    const goal = fell
      ? 'Done! All three. Play on as you like'
      : !rose
        ? '1. Make your isle go up'
        : !crossed
          ? '2. Get to the blue isle. Bridges join what is level'
          : '3. Hang the blue isle higher than the red';
    const title = fell ? 'Isles on lines' : `Isles on lines: ${step} of 3`;
    const { post } = this;
    const bars: HudView['bars'][number][] = [];
    const at = isleOf(RULES, this.at.on);
    const hang = at ? view.hangs[at.id] : undefined;
    if (hang && t < hang.at) {
      const up = hang.to > hang.from;
      const cue = up ? 'A bite! Up it goes' : 'It loses interest. Down it goes';
      return { title, cue: `${cue} in ${Math.ceil(hang.at - t)}`, next: goal, alarm: true, bars };
    }
    if (hang && !heights(this.at.on).isStill) {
      return { title, cue: hang.to > hang.from ? 'Up!' : 'Down', next: goal, alarm: false, bars };
    }
    if (hang?.until && hang.until > t) {
      bars.push({ name: 'Hangs', share: (hang.until - t) / RULES.hangs, colour: PALE });
    }
    if (post) {
      const isTop = (hang?.to ?? 0) >= RULES.heights;
      if (isTop)
        return { title, cue: 'It hangs as high as it goes', next: goal, alarm: false, bars };
      const tugged = view.tugged[post];
      bars.push({
        name: 'Line',
        share: tugged?.share ?? 0,
        colour: (tugged?.hands ?? 0) > 1 ? GOOD : WARN,
      });
      const isLate = performance.now() / 1000 - this.missedAt < 0.9;
      const cue =
        view.way === 'pull'
          ? 'Hold on to the line'
          : isLate
            ? 'Not yet! Wait for the yellow plate'
            : 'Tug as it touches the plate';
      const isNow = view.way === 'tug' && isInTime(RULES, view.swung, t);
      return { title, cue: isNow ? 'TUG!' : cue, next: goal, alarm: isNow, bars };
    }
    const cue = fell ? goal : !rose ? 'Go to the post with the red weight' : goal;
    return { title, cue, next: fell || rose ? ' ' : goal, alarm: false, bars };
  }

  close(): void {
    free(this.root);
  }
}
