import { PLACE_TESTS } from '@fishly/content';
import {
  type Grip,
  Haul,
  type PlaceNews,
  type Someone,
  type Tray,
  type TrayView,
} from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { HudView } from '../playtest/PlaytestHud';
import { plain } from '../playtest/shapes';
import { Boxes, box, flat, free, paintOf } from './boxes';
import { BAD, GOOD, PALE, type PlaceFrame, type PlaceShow, type PlaceStage, WARN } from './show';

const RULES = PLACE_TESTS.tray;
/** Metres from the foot of the well to where the tray comes out of it, and to the beam over it. */
const DEEP = 10.5;
const BEAM = 12.6;
/** Pixels up the screen for each metre up. */
const UP_PIXELS = 13.6;

/** The swinging tray, seen from the side as if the water had been cut open. */
export class TrayShow implements PlaceShow<TrayView> {
  readonly root = new THREE.Group();
  readonly wide = false;
  readonly zoom = 1;
  readonly hides = false;
  private readonly stage: PlaceStage;
  private view: TrayView | undefined;
  private work: Haul | undefined;
  /** What this page's hand has done and the room has not said yet. */
  private pending: (Grip & { n: number })[] = [];
  private count = 0;
  private held = false;
  private readonly tray = new THREE.Group();
  private readonly ropes = [
    box('rope', [0.12, 0.12, 1], false),
    box('rope', [0.12, 0.12, 1], false),
  ];
  private readonly hook = box('rope', [0.14, 0.14, 1], false);
  private readonly block = box('iron', [0.7, 0.5, 0.7], false);
  private readonly caught = [
    box('coralRed', [0.9, 0.9, 0.9], false),
    box('coralRed', [0.9, 0.9, 0.9], false),
  ];
  private things: THREE.Mesh[] = [];
  private lying = 0;
  private wasOver = false;
  private readonly a = new THREE.Vector3();
  private readonly b = new THREE.Vector3();

  constructor(stage: PlaceStage) {
    this.stage = stage;
    const { x, z } = PLACE_TESTS.at.tray;
    this.root.position.set(x, 0.3, z);
    const well = new Boxes();
    // The water behind it, darker the deeper it is, in four steps.
    const waters = ['serpentDeep', 'serpentMid', 'canvasBlue', 'poolDeep'];
    waters.forEach((paint, i) => {
      well.box(paint, [11.6, BEAM / 4, 0.3], [0, (i * BEAM) / 4, -1.6]);
    });
    well
      .box('plankDark', [0.7, BEAM, 2.4], [-6.1, 0, -0.6])
      .box('plankDark', [0.7, BEAM, 2.4], [6.1, 0, -0.6])
      .box('plank', [13, 0.6, 2.4], [0, BEAM, -0.6])
      .box('iron', [0.4, 1.5, 0.4], [-4.1, BEAM + 0.6, -0.4])
      .box('iron', [0.4, 1.5, 0.4], [4.1, BEAM + 0.6, -0.4]);
    this.root.add(well.mesh());
    const ground = flat(new THREE.PlaneGeometry(90, 90), plain(paintOf('iceDeep')), 0);
    ground.renderOrder = 0;
    this.root.add(ground);
    this.tray.add(
      new Boxes()
        .box('plankDark', [RULES.half * 2 + 0.2, 0.3, 1.6], [0, -0.3, 0])
        .box('sunGold', [0.22, 0.24, 1.6], [-RULES.half, 0, 0])
        .box('sunGold', [0.22, 0.24, 1.6], [RULES.half, 0, 0])
        .mesh(),
    );
    this.root.add(this.tray, ...this.ropes, this.hook, this.block, ...this.caught, this.level);
  }

  /** What level looks like, behind the tray. */
  private readonly level = box('moonWhite', [9.4, 0.08, 0.05], false);

  private get hand(): 0 | 1 | undefined {
    const at = this.view?.hands.indexOf(this.stage.ownId() ?? '') ?? -1;
    return at === 0 || at === 1 ? at : undefined;
  }

  tell(view: TrayView): void {
    const before = this.view;
    this.view = view;
    const own = view.heard[this.stage.ownId() ?? ''] ?? 0;
    this.pending = this.pending.filter(({ n }) => n > own);
    if (before?.haul === view.haul && before.seed === view.seed && this.work) return;
    this.pending = [];
    this.held = false;
    this.work = new Haul(RULES, view.way, view.seed, view.haul);
    for (const thing of this.things) free(thing);
    this.things = (this.work.at(0).load ?? []).map(({ kind }) => this.made(kind));
    this.tray.add(...this.things);
    this.lying = this.things.length;
    this.wasOver = false;
  }

  private made(kind: string): THREE.Mesh {
    const { wide = 1, colour = 'crate' } = RULES.things[kind] ?? {};
    const shape = new Boxes();
    if (kind === 'chest') {
      shape.box(colour, [wide, 0.7, 1.1], [0, 0, 0]).box('sunGold', [wide, 0.14, 1.1], [0, 0.7, 0]);
      shape.box(colour, [wide, 0.3, 1.1], [0, 0.84, 0]);
    } else if (kind === 'bell') {
      shape
        .box(colour, [wide, 0.35, 1.1], [0, 0, 0])
        .box(colour, [wide * 0.7, 0.7, 0.8], [0, 0.35, 0]);
      shape.box('brass', [0.3, 0.25, 0.3], [0, 1.05, 0]);
    } else if (kind === 'teapot') {
      shape
        .box(colour, [wide * 0.7, 0.7, 0.8], [0, 0, 0])
        .box(colour, [0.3, 0.25, 0.3], [0.42, 0.4, 0]);
      shape.box('coralOrange', [0.3, 0.3, 0.2], [0, 0.7, 0]);
    } else if (kind === 'leg') {
      shape
        .box(colour, [wide, 0.36, 0.4], [0, 0, 0])
        .box('iron', [0.3, 0.5, 0.5], [-wide / 2 + 0.15, 0, 0]);
    } else shape.drum(colour, wide / 2, 0.95, [0, 0, 0], wide / 2, 10);
    return shape.mesh();
  }

  people(_people: readonly Someone[]): void {}
  news(_news: PlaceNews): void {}

  walk({ delta }: PlaceFrame): { moved: number; facing: number } {
    const { rig, player } = this.stage;
    this.root.rotation.y = rig.yawAngle;
    this.root.updateMatrixWorld();
    // On the beam, by the rope that is theirs.
    const side = this.hand === 1 ? 1 : -1;
    this.a.set(side * 5.2, BEAM + 0.6, -0.4).applyMatrix4(this.root.matrixWorld);
    if (player.distanceTo(this.a) > 0.01) player.lerp(this.a, Math.min(1, delta * 20));
    this.others();
    return { moved: 0, facing: rig.yawAngle };
  }

  private others(): void {
    const { view, stage } = this;
    view?.hands.forEach((id, hand) => {
      if (!id || id === stage.ownId()) return;
      const figure = stage.figure(id);
      const side = view.way === 'two' ? (hand === 1 ? 5.2 : -5.2) : -2.6;
      figure.position.set(side, BEAM + 0.6, -0.4).applyMatrix4(this.root.matrixWorld);
      figure.rotation.y = stage.rig.yawAngle;
    });
  }

  focus(out: THREE.Vector3): void {
    // On an upright phone the words lie over the top of it.
    const { width, height } = this.stage.rig.span;
    out.set(0, height > width ? 7.6 : 7, 0).applyMatrix4(this.root.matrixWorld);
  }

  update({ t, held }: PlaceFrame): HudView {
    const { view, work, hand } = this;
    const title = 'The swinging tray';
    if (!view || !work) return { title, cue: ' ', alarm: false, bars: [] };
    const step = Math.floor((t - view.from) * RULES.steps);
    if (hand !== undefined && held !== this.held && !view.end) {
      this.held = held;
      const n = ++this.count;
      this.pending.push({ hand, held, step: Math.max(0, step), n });
      this.stage.ask({ type: 'grip', haul: view.haul, step: Math.max(0, step), held, n });
    }
    work.set([...view.grips, ...this.pending]);
    const tray = work.at(Math.max(0, step));
    this.draw(tray, step);
    const kept = tray.kept.length;
    if (kept < this.lying) {
      this.stage.play('plunk');
      this.stage.shake(1, 0.12);
    }
    this.lying = kept;
    if (tray.isOver && !this.wasOver) this.stage.play(tray.up >= 1 ? 'landed' : 'escape');
    this.wasOver = tray.isOver;
    return this.words(view, tray, t);
  }

  private draw(tray: Tray, step: number): void {
    const { half, steps } = RULES;
    // Its ends move by whole pixels, so that it never crawls.
    const rise = Math.round(tray.tilt * half * UP_PIXELS) / UP_PIXELS;
    const lean = Math.atan2(rise, half);
    const y = 1.2 + tray.up * (DEEP - 1.2);
    const swing = this.view?.way === 'wind' ? Math.round(tray.tilt * 3.2 * 16) / 16 : 0;
    this.tray.position.set(swing, y, 0);
    this.tray.rotation.z = lean;
    this.level.position.set(swing, y - 0.1, -1.3);
    const [left, right] = this.ropes;
    const two = this.view?.way === 'two';
    const top = two ? BEAM : Math.min(BEAM, y + 2.6);
    [left, right].forEach((rope, i) => {
      if (!rope) return;
      const side = i === 0 ? -1 : 1;
      this.a.set(two ? side * 4.1 : swing * 0.6, top, 0);
      this.b.set(swing + side * half * Math.cos(lean), y + side * rise, 0);
      this.between(rope, this.a, this.b);
      const mark = this.caught[i];
      if (mark) {
        mark.visible = two && tray.caught?.end === i && Math.floor(step / 10) % 2 === 0;
        mark.position.copy(this.b).y += 0.7;
        if (this.stage.isCalm()) mark.visible = two && tray.caught?.end === i;
      }
    });
    this.hook.visible = !two;
    this.block.visible = !two;
    this.block.position.set(swing * 0.6, top, 0);
    this.between(this.hook, this.a.set(0, BEAM, 0), this.b.set(swing * 0.6, top, 0));
    tray.load.forEach((one, i) => {
      const mesh = this.things[i];
      if (!mesh) return;
      const since = one.fell === undefined ? 0 : (step - one.fell) / steps;
      // Off the edge it goes on as it went, and down, and turns over by quarters.
      const x = one.x + (one.fell === undefined ? 0 : one.v * since);
      mesh.position.set(x, one.fell === undefined ? 0 : -3.4 * since * since - 0.6 * since, 0);
      mesh.rotation.z = -(one.over ?? 0) * Math.floor(since * 4) * (Math.PI / 4);
      mesh.visible = mesh.position.y > -9;
    });
  }

  /** A rope from one spot of the root to another. */
  private between(rope: THREE.Object3D, from: THREE.Vector3, to: THREE.Vector3): void {
    // `lookAt` works in the world, so the ends are given there and the place in the root.
    const [fromX, fromY, fromZ] = [from.x, from.y, from.z];
    const world = to.clone().applyMatrix4(this.root.matrixWorld);
    const long = from.distanceTo(to);
    rope.position.set((fromX + to.x) / 2, (fromY + to.y) / 2, (fromZ + to.z) / 2);
    rope.updateWorldMatrix(true, false);
    rope.lookAt(world);
    rope.scale.set(1, 1, Math.max(0.01, long));
  }

  private words(view: TrayView, tray: Tray, t: number): HudView {
    const { haul, way, total, end, hands } = view;
    const of = RULES.hauls[haul % RULES.hauls.length]?.length ?? 0;
    const title = `Haul ${haul + 1}: ${tray.kept.length} of ${of} on it`;
    const up = { name: 'Up', share: tray.up, colour: PALE };
    const all = `Kept so far: ${total.kept} of ${total.of}`;
    if (end) {
      const cue = !end.up
        ? 'All of it slid off. Another!'
        : end.kept === end.of
          ? 'Level all the way! Nothing lost'
          : `${end.kept} of ${end.of} kept. The rest sinks`;
      return { title, cue, next: all, alarm: false, bars: [up] };
    }
    const wait = Math.ceil(view.from - t);
    const how = {
      level: 'Hold: its right end rises. Let go: it sinks',
      wind: 'Hold to wind it up. Let go when it swings',
      two: 'Hold to wind your end. Keep level with the other',
    }[way];
    if (this.hand === undefined) {
      const whose = hands[0]
        ? 'Theirs is the rope. Yours is the next haul'
        : 'Nobody is at the rope';
      return { title, cue: whose, next: all, alarm: false, bars: [up] };
    }
    if (wait > 0) return { title, cue: how, next: `${wait}...`, alarm: false, bars: [up] };
    const steep = Math.abs(tray.tilt);
    const isSliding = tray.kept.some((one) => one.isSliding);
    const share = 0.5 + tray.tilt / (RULES.steepest * 2);
    const safe = RULES.grips / (RULES.steepest * 2);
    const colour = isSliding ? BAD : steep > RULES.grips * 0.6 ? WARN : GOOD;
    const tilt = { name: 'Tilt', share, colour, from: 0.5 - safe, until: 0.5 + safe };
    const bars = [up, tilt];
    let cue = 'Good. Keep it so';
    if (way === 'level' && steep > RULES.grips * 0.6) {
      cue = tray.tilt < 0 ? 'HOLD: right end up' : 'LET GO: right end down';
    } else if (way === 'wind') {
      cue = isSliding || steep > RULES.grips * 0.8 ? 'LET GO, let it calm' : 'Wind!';
    } else if (way === 'two') {
      const own = this.hand;
      const ahead = (tray.ends[own] ?? 0) - (tray.ends[own === 0 ? 1 : 0] ?? 0);
      if (tray.caught?.end === own) cue = 'Your rope has caught';
      else if (ahead > 0.6) cue = tray.caught ? 'Theirs has caught. WAIT' : 'WAIT for the other';
      else cue = ahead < -0.6 ? 'HOLD! You are behind' : 'Hold';
    }
    return { title, cue, next: how, alarm: isSliding, bars };
  }

  close(): void {
    free(this.root);
  }
}
