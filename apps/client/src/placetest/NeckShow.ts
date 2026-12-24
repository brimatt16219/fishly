import { PLACE_TESTS } from '@fishly/content';
import {
  isByHead,
  landsIn,
  type NeckPose,
  type NeckView,
  neckAt,
  neckStep,
  offHead,
  oneTurn,
  type PlaceNews,
  type Someone,
  type StandsAt,
} from '@fishly/shared';
import * as THREE from 'three/webgpu';
import { AimMark } from '../fishing/AimMark';
import type { HudView } from '../playtest/PlaytestHud';
import { dotted, plain } from '../playtest/shapes';
import { Boxes, box, callMark, flat, free, paintOf, span } from './boxes';
import { onTwos, PALE, type PlaceFrame, type PlaceShow, type PlaceStage } from './show';

const RULES = PLACE_TESTS.neck;
const AT = PLACE_TESTS.at.neck;
const GROUND = 0.45;
const WATER = 0.18;
const NECK = 9;
const WALKS = 4;
const STROLLS = 2.2;
const SAYS_EVERY = 0.1;
/** Seconds a line is in the air, and that a cast takes to its farthest. */
const FLIES = 0.6;
const CHARGES = 1.1;

/** A great beast of plain boxes that lifts whoever stands still before it. */
export class NeckShow implements PlaceShow<NeckView> {
  readonly root = new THREE.Group();
  readonly wide = true;
  readonly zoom = 1;
  readonly hides = false;
  private readonly stage: PlaceStage;
  private view: NeckView | undefined;
  private at: StandsAt = { on: 'land', x: 0, z: RULES.walks, facing: 0 };
  private others: readonly Someone[] = [];
  private readonly shown = new Map<string, { on: string; x: number; z: number; facing: number }>();
  private saidAt = 0;
  private said = '';
  private readonly body = new THREE.Group();
  private readonly legs: THREE.Mesh[] = [];
  private readonly neck: THREE.Mesh[] = [];
  private readonly head = new THREE.Group();
  private readonly shade = flat(new THREE.CircleGeometry(2.6, 16), dotted(0x0a0e18, 0.5), 0);
  private readonly aim = new AimMark();
  private readonly plumb: THREE.Mesh[] = [];
  private readonly lines = new Map<
    string,
    { bobber: THREE.Mesh; line: THREE.Mesh; mark: THREE.Group; bit: boolean }
  >();
  private charge: number | undefined;
  private endsAt = 0;
  private lifted = 0;
  private readonly tip = new THREE.Vector3();
  private readonly end = new THREE.Vector3();

  constructor(stage: PlaceStage) {
    this.stage = stage;
    this.root.position.set(AT.x, 0, AT.z);
    const { land } = RULES;
    const ring = (from: number, until: number, paint: string, over: number): THREE.Mesh => {
      const mesh = flat(new THREE.RingGeometry(from, until, 48), plain(paintOf(paint)), over);
      mesh.renderOrder = 0;
      return mesh;
    };
    this.root.add(
      ring(land.from - 0.2, land.from + 0.9, 'sunGold', GROUND),
      ring(land.from + 0.9, land.until, 'fenMoss', GROUND - 0.02),
      ring(RULES.walks - 2, RULES.walks + 2, 'fenMossSun', GROUND),
    );
    const ferns = new Boxes();
    for (let i = 0; i < 26; i++) {
      const turn = (i / 26) * Math.PI * 2;
      const far = i % 2 === 0 ? 32.2 : 20.4;
      const high = i % 2 === 0 ? 3.4 : 0.9;
      const [x, z] = [Math.sin(turn) * far, Math.cos(turn) * far];
      ferns.box(i % 4 === 0 ? 'pineDark' : 'fenStone', [0.8, high, 0.8], [x, GROUND, z], turn);
    }
    this.root.add(ferns.mesh());

    const { long, wide, high } = RULES.body;
    this.body.add(
      new Boxes()
        .box('dropRock', [wide, 2.8, long], [0, high - 2.4, 0])
        .box('dropRock', [wide - 1.4, 0.8, long - 2], [0, high + 0.4, 0])
        .box('dropRock', [1.8, 1.6, 3], [0, high - 1.8, -long / 2 - 1.4])
        .box('dropRock', [0.9, 0.9, 3], [0, high - 1.6, -long / 2 - 4])
        .mesh(),
    );
    for (const [x, z] of [
      [-1.3, 3],
      [1.3, 3],
      [-1.3, -3],
      [1.3, -3],
    ] as const) {
      const leg = box('fenStoneWet', [1.2, high - 2.2, 1.4]);
      leg.position.set(x, 0, z);
      this.legs.push(leg);
      this.body.add(leg);
    }
    for (let i = 0; i < NECK; i++) {
      const thick = 1.9 - (i / NECK) * 0.7;
      const part = box('dropRock', [thick, thick, 1.15], false);
      this.neck.push(part);
      this.root.add(part);
    }
    const { x, z } = RULES.top;
    this.head.add(
      new Boxes()
        .box('dropRock', [x * 2 + 0.5, 1, z * 2 + 0.6], [0, -1.12, 0])
        .box('fenStoneTop', [x * 2, 0.12, z * 2], [0, -0.12, 0])
        .box('voidBlack', [0.2, 0.4, 0.5], [x + 0.3, -0.75, z - 1])
        .box('voidBlack', [0.2, 0.4, 0.5], [-x - 0.3, -0.75, z - 1])
        .mesh(),
    );
    this.root.add(this.body, this.head, this.shade, this.aim.mesh);
    for (let i = 0; i < 9; i++) {
      const dot = flat(
        new THREE.CircleGeometry(0.14, 6),
        plain(paintOf('paintWhite')),
        WATER + 0.05,
      );
      dot.visible = false;
      this.plumb.push(dot);
      this.root.add(dot);
    }
  }

  tell(view: NeckView, _t: number): void {
    this.view = view;
  }

  people(people: readonly Someone[]): void {
    this.others = people.filter(({ id }) => id !== this.stage.ownId());
  }

  put(at: StandsAt): void {
    this.at = { ...at };
    this.said = '';
    this.charge = undefined;
  }

  news(news: PlaceNews): void {
    const own = 'id' in news && news.id === this.stage.ownId();
    if (news.type === 'caught') this.stage.play(own ? 'landed' : 'nibble');
    else if (own && news.type === 'lost') this.stage.play('escape');
  }

  private pose(t: number): NeckPose | undefined {
    return this.view && neckAt(RULES, this.view.way, this.view.phase, t);
  }

  private get ownLine() {
    return this.view?.lines.find(({ id }) => id === this.stage.ownId());
  }

  walk({ t, delta, push, held, pressed, released }: PlaceFrame): { moved: number; facing: number } {
    const pose = this.pose(t);
    const { at, stage } = this;
    if (!pose) return { moved: 0, facing: at.facing };
    const isUp = at.on === 'head';
    const strength = Math.hypot(push.x, push.z);
    const turned = isUp ? pose.head.facing : 0;
    let moved = 0;
    // Walking off brings a line in, as everywhere.
    if (strength > 0.05 && this.ownLine) stage.ask({ type: 'hook' });
    const isFree = stage.character.action === 'free';
    if (strength > 0.05 && isFree) {
      const speed = isUp ? STROLLS : WALKS;
      const way = Math.atan2(push.x, push.z) - turned;
      const far = Math.min(1, strength) * speed * delta;
      const to = { x: at.x + Math.sin(way) * far, z: at.z + Math.cos(way) * far };
      const next = neckStep(RULES, pose, at.on, to);
      moved = Math.hypot(next.x - at.x, next.z - at.z);
      const facing = at.facing + oneTurn(way - at.facing) * Math.min(1, delta * 12);
      this.at = { on: at.on, ...next, facing };
    } else if (!isUp) {
      // It may come to where they stand.
      Object.assign(this.at, neckStep(RULES, pose, 'land', at));
    }
    if (isUp) this.casts(pose, delta, held, pressed, released, t);
    else if (pressed && this.view?.phase.mood === 'waits' && isByHead(at, pose.head)) this.press();
    const spot = isUp ? offHead(pose.head, this.at) : this.at;
    const y = isUp ? Math.max(GROUND, pose.head.y) : GROUND;
    stage.player.set(AT.x + spot.x, y, AT.z + spot.z);
    const text = `${this.at.on} ${this.at.x.toFixed(2)} ${this.at.z.toFixed(2)} ${this.at.facing.toFixed(1)}`;
    if (t - this.saidAt >= SAYS_EVERY && (text !== this.said || t - this.saidAt > 0.5)) {
      this.saidAt = t;
      this.said = text;
      stage.ask({ type: 'at', ...this.at });
    }
    return { moved, facing: this.at.facing + turned };
  }

  /** Where a cast of this strength comes down, from the head. */
  private target(): { x: number; z: number } {
    const { from, until } = RULES.cast;
    const far = from + (until - from) * Math.min(1, this.charge ?? 0);
    return {
      x: this.at.x + Math.sin(this.at.facing) * far,
      z: this.at.z + Math.cos(this.at.facing) * far,
    };
  }

  private casts(
    pose: NeckPose,
    delta: number,
    held: boolean,
    pressed: boolean,
    released: boolean,
    t: number,
  ): void {
    const { character } = this.stage;
    if (this.endsAt > 0 && t > this.endsAt) {
      this.endsAt = 0;
      character.finishFishing();
    }
    if (pressed && this.ownLine) {
      this.stage.ask({ type: 'hook' });
      return;
    }
    const isFree = this.view?.phase.mood === 'carries' && character.action === 'free';
    if (pressed && isFree && character.startCast(true)) this.charge = 0;
    if (this.charge === undefined) return;
    if (held) this.charge += delta / CHARGES;
    if (!released) return;
    const to = this.target();
    if (landsIn(RULES, offHead(pose.head, to))) {
      character.throwCast();
      this.stage.play('cast');
      this.stage.ask({ type: 'cast', ...to });
      // Should the room not have it, they stand free again.
      this.endsAt = t + 2;
    } else character.cancelCast();
    this.charge = undefined;
  }

  focus(out: THREE.Vector3, delta: number): void {
    const { player, rig } = this.stage;
    const { mood } = this.view?.phase ?? {};
    const isUp = this.at.on === 'head' && (mood === 'lifts' || mood === 'carries');
    this.lifted += ((isUp ? 1 : 0) - this.lifted) * Math.min(1, delta * 1.5);
    out.copy(player);
    // From up there one looks at the water, which lies below them on the screen.
    out.y -= player.y * 0.45 * this.lifted;
    const upright = rig.span.height > rig.span.width;
    if (!isUp && upright) out.y += 1.5;
  }

  update({ t }: PlaceFrame): HudView {
    const { view } = this;
    const pose = this.pose(t);
    const title = 'A neck to fish from';
    if (!view || !pose) return { title, cue: ' ', alarm: false, bars: [] };
    this.drawBeast(view, pose, t);
    this.drawPeople(pose);
    this.drawLines(pose, t);
    this.drawAim(pose);
    return this.words(view, pose, t);
  }

  private drawBeast({ phase }: NeckView, { body, head }: NeckPose, t: number): void {
    const steps = phase.speed > 0 ? onTwos(t) * phase.speed * 1.1 : 0;
    // Its back goes up and down by one pixel a step, or not at all.
    const bob = this.stage.isCalm() ? 0 : Math.round(Math.sin(steps * 2)) / 14;
    this.body.position.set(body.x, GROUND + bob, body.z);
    this.body.rotation.y = body.facing;
    this.legs.forEach((leg, i) => {
      const lift = Math.max(0, Math.sin(steps + (i % 3 === 0 ? 0 : Math.PI)));
      leg.position.y = Math.round(lift * 8) / 14;
    });
    this.head.position.set(head.x, Math.max(GROUND + 0.02, head.y), head.z);
    this.head.rotation.y = head.facing;
    const { long, high } = RULES.body;
    const [sin, cos] = [Math.sin(body.facing), Math.cos(body.facing)];
    const from = {
      x: body.x + sin * (long / 2 - 0.6),
      y: high + 0.2,
      z: body.z + cos * (long / 2 - 0.6),
    };
    const back = offHead(head, { x: 0, z: -RULES.top.z });
    const to = { x: back.x, y: head.y - 0.6, z: back.z };
    const bend = {
      x: from.x + sin * 3.4,
      y: Math.max(from.y, to.y) + 1.2,
      z: from.z + cos * 3.4,
    };
    const spot = (share: number, out: THREE.Vector3): THREE.Vector3 => {
      const [a, b, c] = [(1 - share) ** 2, 2 * share * (1 - share), share ** 2];
      return out.set(
        from.x * a + bend.x * b + to.x * c + AT.x,
        from.y * a + bend.y * b + to.y * c,
        from.z * a + bend.z * b + to.z * c + AT.z,
      );
    };
    this.neck.forEach((part, i) => {
      span(part, spot(i / NECK, this.tip), spot((i + 1.1) / NECK, this.end));
      part.position.sub(this.root.position);
    });
    const onLand = Math.hypot(head.x, head.z) > RULES.land.from;
    this.shade.position.set(head.x, (onLand ? GROUND : WATER) + 0.03, head.z);
  }

  private drawPeople(pose: NeckPose): void {
    for (const { id, on, x, z, facing } of this.others) {
      let shown = this.shown.get(id);
      if (!shown || shown.on !== on) {
        shown = { on, x, z, facing };
        this.shown.set(id, shown);
      }
      const ease = 0.18;
      shown.x += (x - shown.x) * ease;
      shown.z += (z - shown.z) * ease;
      shown.facing += oneTurn(facing - shown.facing) * ease;
      const isUp = on === 'head';
      const spot = isUp ? offHead(pose.head, shown) : shown;
      const figure = this.stage.figure(id);
      const y = isUp ? Math.max(GROUND, pose.head.y) : GROUND;
      figure.position.set(AT.x + spot.x, y, AT.z + spot.z);
      figure.rotation.y = shown.facing + (isUp ? pose.head.facing : 0);
    }
  }

  private drawLines(pose: NeckPose, t: number): void {
    const { view, stage } = this;
    const live = new Set<string>();
    for (const line of view?.lines ?? []) {
      live.add(line.id);
      let drawn = this.lines.get(line.id);
      if (!drawn) {
        const bobber = box('coralRed', [0.42, 0.42, 0.42]);
        const rope = box('paintWhite', [0.05, 0.05, 1], false);
        drawn = { bobber, line: rope, mark: callMark(), bit: false };
        this.lines.set(line.id, drawn);
        this.root.add(bobber, rope, drawn.mark);
      }
      const own = line.id === stage.ownId();
      if (own) {
        this.endsAt = 0;
        stage.character.rodTip(this.tip).sub(this.root.position);
      } else {
        const who = this.shown.get(line.id) ?? { x: 0, z: 0 };
        const hand = offHead(pose.head, who);
        this.tip.set(hand.x, pose.head.y + 1.6, hand.z);
      }
      const spot = offHead(pose.head, line);
      const flown = Math.max(0, Math.min(1, (t - line.at) / FLIES));
      const isBite = t >= line.bites;
      this.end.set(spot.x, WATER, spot.z);
      if (flown < 1) {
        this.end.lerpVectors(this.tip, this.end, flown);
        this.end.y += 6 * flown * (1 - flown);
      } else if (isBite) this.end.y -= 0.25;
      else this.end.y += Math.round(Math.sin(onTwos(t) * 2.4)) / 16;
      drawn.bobber.position.copy(this.end);
      const world = this.root.position;
      span(drawn.line, this.tip.clone().add(world), this.end.clone().add(world));
      drawn.line.position.sub(world);
      drawn.mark.visible = own && isBite;
      drawn.mark.position.copy(this.end).y += 0.9;
      if (isBite && !drawn.bit) {
        drawn.bit = true;
        if (own) stage.play('bite');
        stage.splash(AT.x + spot.x, AT.z + spot.z, 12, 1.3);
      }
    }
    for (const [id, drawn] of this.lines) {
      if (live.has(id)) continue;
      for (const one of [drawn.bobber, drawn.line, drawn.mark]) free(one);
      this.lines.delete(id);
      if (id !== stage.ownId()) continue;
      stage.character.startReel();
      this.endsAt = t + 0.4;
    }
  }

  /** Where a cast comes down, and dots on the water from under the head to there. */
  private drawAim(pose: NeckPose): void {
    const isAiming = this.charge !== undefined;
    if (!isAiming) this.aim.hide();
    const to = offHead(pose.head, this.target());
    if (isAiming) this.aim.show(to.x, WATER + 0.08, to.z, landsIn(RULES, to));
    const from = offHead(pose.head, this.at);
    this.plumb.forEach((dot, i) => {
      dot.visible = isAiming;
      const share = i / this.plumb.length;
      dot.position.x = from.x + (to.x - from.x) * share;
      dot.position.z = from.z + (to.z - from.z) * share;
    });
  }

  private words({ phase, caught, way }: NeckView, pose: NeckPose, t: number): HudView {
    const title = `Fish from up there: ${caught}`;
    const { mood } = phase;
    const isUp = this.at.on === 'head';
    const bars: HudView['bars'][number][] = [];
    const line = this.ownLine;
    if (isUp && line && t > line.bites) {
      return { title, cue: 'PRESS! A fish', alarm: true, bars, next: ' ' };
    }
    if (mood === 'carries') {
      const left = 1 - (t - phase.at) / RULES.carries;
      bars.push({ name: 'It stays', share: Math.max(0, left), colour: PALE });
    }
    const near = isByHead(this.at, pose.head);
    const cues: Record<typeof mood, string> = {
      walks: 'Stand on its road, and stand still',
      shies: 'It turns away. Never run at it',
      bows: 'It has seen you. Stand still...',
      looks: 'It looks at you...',
      waits: near ? 'Step up!' : 'Go to its head',
      lifts: 'Up!',
      carries: line ? 'Wait for the bite...' : 'Hold to cast, let go to throw',
      lowers: 'Down again',
    };
    const nexts: Partial<Record<typeof mood, string>> = {
      carries: way === 'walks' ? 'It walks on, and your line with it' : 'Turn with the stick',
      waits: 'The others may come along',
    };
    if (!isUp && (mood === 'carries' || mood === 'lifts')) cues[mood] = 'It is off without you';
    const button = mood === 'waits' && near && !isUp ? 'Step up' : undefined;
    return {
      ...{ title, cue: isUp && mood === 'waits' ? 'Hold on...' : cues[mood], alarm: false, bars },
      ...{ next: nexts[mood] ?? ' ', ...(button && { button }) },
    };
  }

  /** The button, or any press while its head waits. */
  press(): void {
    this.stage.ask({ type: 'up' });
  }

  close(): void {
    this.stage.character.cancelCast();
    this.stage.character.finishFishing();
    free(this.root);
  }
}
