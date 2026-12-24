import { PLACE_TESTS } from '@fishly/content';
import {
  createRandom,
  type Drifting,
  oneTurn,
  type PaneView,
  type PlaceNews,
  paneFish,
  paneStep,
  type Someone,
  type StandsAt,
} from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { HudView } from '../playtest/PlaytestHud';
import { plain } from '../playtest/shapes';
import { Boxes, box, callMark, flat, free, paintOf, span } from './boxes';
import { Porthole } from './Porthole';
import { onTwos, type PlaceFrame, type PlaceShow, type PlaceStage } from './show';

const RULES = PLACE_TESTS.pane;
const AT = PLACE_TESTS.at.pane;
const BED = 0.3;
/** Up the screen, a metre of ground is this much shorter than across: the sine of the camera's slant. */
const SQUEEZED = 0.53;
const SAYS_EVERY = 0.1;
/** Pixels between the window and the sides of the picture. */
const LEAST = 4;
const LOOKS = {
  small: { paint: 'coralOrange', size: [0.45, 0.4, 1.1] },
  long: { paint: 'fishSilver', size: [0.5, 0.5, 2.4] },
  great: { paint: 'coralMagenta', size: [1.3, 0.9, 3.4] },
} as const;

/** The deep as it is seen through one round window. */
export class PaneShow implements PlaceShow<PaneView> {
  /** Whether the window fills the width of the picture, or shows everything at one scale. Kept from test to test. */
  static fills = true;

  readonly root = new THREE.Group();
  readonly wide = true;
  readonly hides = true;
  private readonly stage: PlaceStage;
  private readonly porthole = new Porthole();
  private view: PaneView | undefined;
  private at: Drifting = { x: 0, z: 0, vx: 0, vz: 0 };
  /** What the room last said of her, for whoever does not steer. */
  private heard: { at: Drifting; t: number } | undefined;
  private light = { x: 0, z: 0 };
  private lightTo = { x: 0, z: 0 };
  private owes = 0;
  private saidAt = 0;
  private readonly fish: { root: THREE.Group; dark: THREE.Mesh; bright: THREE.Mesh }[];
  private readonly rope = box('paintWhite', [0.06, 0.06, 1], false);
  private readonly hook = box('coralRed', [0.35, 0.35, 0.35]);
  private readonly mark = callMark();
  private bit = false;
  private word = '';
  private wordUntil = 0;
  private readonly a = new THREE.Vector3();
  private readonly b = new THREE.Vector3();

  constructor(stage: PlaceStage) {
    this.stage = stage;
    this.root.position.set(AT.x, 0, AT.z);
    this.root.add(this.bed(), ...this.flats(), this.rope, this.hook, this.mark);
    this.fish = RULES.fish.map(({ kind }) => {
      const { paint, size } = LOOKS[kind];
      const [wide, high, long] = size;
      const shape = (colour: string): THREE.Mesh =>
        new Boxes()
          .box(colour, [wide, high, long], [0, 0, 0])
          .box(colour, [wide * 1.8, high * 0.5, long * 0.22], [0, 0, -long * 0.58])
          .box(colour, [wide * 1.7, high * 0.3, long * 0.2], [0, 0, long * 0.12])
          .mesh();
      const [dark, bright] = [shape('serpentDeep'), shape(paint)];
      const root = new THREE.Group();
      root.add(dark, bright);
      this.root.add(root);
      return { root, dark, bright };
    });
    stage.canvas.after(this.porthole.element);
  }

  private flats(): THREE.Mesh[] {
    const bed = flat(new THREE.PlaneGeometry(170, 170), plain(paintOf('glassDeep')), BED);
    bed.renderOrder = 0;
    const random = createRandom(7);
    const sand = Array.from({ length: 26 }, () => {
      const patch = flat(
        new THREE.CircleGeometry(2 + random() * 4, 9),
        plain(paintOf('bronzeDark')),
        BED + 0.02,
      );
      patch.position.x = (random() - 0.5) * 100;
      patch.position.z = (random() - 0.5) * 100;
      patch.renderOrder = 0;
      return patch;
    });
    return [bed, ...sand];
  }

  /** Weed, stones, and what there is to find, with a chain along the bed from one to the next. */
  private bed(): THREE.Mesh {
    const random = createRandom(42);
    const all = new Boxes();
    const { finds, half } = RULES;
    const isClear = (x: number, z: number): boolean =>
      finds.every((find) => Math.hypot(find.x - x, find.z - z) > 5) && Math.hypot(x, z) > 2.5;
    for (let i = 0; i < 230; i++) {
      const [x, z] = [(random() - 0.5) * half * 2.4, (random() - 0.5) * half * 2.4];
      const [high, turn, pick] = [1.2 + random() * 2.6, random() * 3, random()];
      if (!isClear(x, z)) continue;
      if (pick < 0.7) {
        all.box('pineDark', [0.35, high, 0.35], [x, BED, z], turn);
        all.box('leaves', [0.9, 0.25, 0.5], [x, BED + high * 0.6, z], turn);
        all.box('leavesLight', [0.7, 0.25, 0.4], [x, BED + high, z], turn + 1);
      } else all.box('fenStoneWet', [0.8 + random(), 0.7, 0.9], [x, BED, z], turn);
    }
    const stops = [{ x: 0, z: 0 }, ...finds];
    stops.slice(1).forEach((to, i) => {
      const from = stops[i] ?? to;
      const far = Math.hypot(to.x - from.x, to.z - from.z);
      const way = Math.atan2(to.x - from.x, to.z - from.z);
      for (let gone = 1; gone < far - 3; gone += 1.5) {
        const share = gone / far;
        const spot = [
          from.x + (to.x - from.x) * share,
          BED,
          from.z + (to.z - from.z) * share,
        ] as const;
        all.box('ivoryDark', [0.3, 0.2, 0.9], spot, way);
      }
    });
    for (const { id, x, z } of finds) {
      if (id === 'table') {
        all
          .box('plankDark', [7, 0.5, 4], [x, BED, z], 0.5)
          .box('plank', [6.2, 0.2, 3.2], [x, BED + 0.5, z], 0.5);
        all.box('paintWhite', [2.4, 0.9, 1.3], [x, BED + 0.7, z], 0.5);
        all.box('windowLit', [0.2, 0.6, 0.2], [x, BED + 1.6, z]);
      } else if (id === 'arch') {
        const [ax, az] = [Math.SQRT1_2 * 2.2, -Math.SQRT1_2 * 2.2];
        all.box('ivoryLight', [1, 3.4, 1], [x - ax, BED, z - az], Math.PI / 4);
        all.box('ivoryLight', [1, 3.4, 1], [x + ax, BED, z + az], Math.PI / 4);
        all.box('ivory', [6, 0.9, 1.3], [x, BED + 3.4, z], Math.PI / 4);
      } else {
        all
          .drum('coralRed', 1.3, 1.6, [x, BED, z], 0.8, 10)
          .drum('paintWhite', 0.7, 1, [x, BED + 1.6, z], 0.7, 8);
        all.box('windowLit', [0.8, 0.8, 0.8], [x, BED + 2.6, z]);
      }
    }
    return all.mesh();
  }

  /** The largest whole number of times that the window still fits the picture. */
  get zoom(): number {
    const { width, height } = this.stage.rig.span;
    const wide = this.view?.wide ?? 16;
    if (!PaneShow.fills) return 1;
    return Math.max(1, Math.floor((Math.min(width, height) * 16 - LEAST * 2) / (wide * 16)));
  }

  private get hasHelm(): boolean {
    return this.view?.helm === this.stage.ownId();
  }
  private get hasLamp(): boolean {
    return this.view?.lamp === this.stage.ownId();
  }

  tell(view: PaneView): void {
    this.view = view;
  }

  people(people: readonly Someone[], t: number): void {
    for (const { id, on, x, z } of people) {
      if (id === 'lamp') this.lightTo = { x, z };
      else {
        const [vx = 0, vz = 0] = on.split(' ').map(Number);
        this.heard = { at: { x, z, vx, vz }, t };
      }
    }
  }

  put(at: StandsAt): void {
    this.at = { x: at.x, z: at.z, vx: 0, vz: 0 };
  }

  news(news: PlaceNews): void {
    const { stage } = this;
    if (news.type === 'caught') this.says('Caught! It is let go again', 'landed');
    else if (news.type === 'lost') this.says('It got away', 'escape');
    else if (news.type === 'nothing') this.says('Nothing on the line', 'click-slow');
    else if (news.type === 'found') {
      this.says(`You have found ${news.what}`, 'questStep');
      stage.shake(1, 0.1);
    }
  }

  private says(words: string, sound: Parameters<PlaceStage['play']>[0]): void {
    this.word = words;
    this.wordUntil = performance.now() / 1000 + 2.4;
    this.stage.play(sound);
  }

  walk({ t, delta, push, pressed }: PlaceFrame): { moved: number; facing: number } {
    const { stage, view } = this;
    if (this.hasHelm) {
      this.owes += delta * RULES.steps;
      for (; this.owes >= 1; this.owes -= 1) this.at = paneStep(RULES, this.at, push);
      if (t - this.saidAt >= SAYS_EVERY) {
        this.saidAt = t;
        stage.ask({ type: 'helm', ...this.at });
      }
    } else if (this.heard) {
      const { at, t: when } = this.heard;
      const since = Math.min(0.4, t - when);
      const ease = Math.min(1, delta * 6);
      const next = (now: number, to: number, v: number): number =>
        now + (to + v * since - now) * ease;
      this.at = { ...at, x: next(this.at.x, at.x, at.vx), z: next(this.at.z, at.z, at.vz) };
    }
    if (this.hasLamp && view) {
      const most = (view.wide / 2) * RULES.lamp.turns;
      const { speed } = RULES.lamp;
      const [x, z] = [this.light.x + push.x * speed * delta, this.light.z + push.z * speed * delta];
      const far = Math.max(1, Math.hypot(x, z) / most);
      this.light = { x: x / far, z: z / far };
      if (t - this.saidAt >= SAYS_EVERY) {
        this.saidAt = t;
        stage.ask({ type: 'lamp', ...this.light });
      }
    } else {
      this.light.x += (this.lightTo.x - this.light.x) * Math.min(1, delta * 8);
      this.light.z += (this.lightTo.z - this.light.z) * Math.min(1, delta * 8);
    }
    if (pressed) stage.ask(view?.line ? { type: 'hook' } : { type: 'cast', x: 0, z: 0 });
    stage.player.set(AT.x + this.at.x, BED, AT.z + this.at.z);
    return { moved: 0, facing: 0 };
  }

  focus(out: THREE.Vector3): void {
    out.set(AT.x + this.at.x, BED + 0.5, AT.z + this.at.z);
  }

  update({ t }: PlaceFrame): HudView {
    const { view } = this;
    if (!view) return { title: 'The round window', cue: ' ', alarm: false, bars: [] };
    this.drawWindow(view);
    const near = this.drawFish(view, t);
    this.drawLine(view, t);
    return this.words(view, near, t);
  }

  private drawWindow({ wide }: PaneView): void {
    const { rig, canvas } = this.stage;
    const { width, height } = rig.span;
    const [pixelsWide, pixelsHigh] = [Math.round(width * 16), Math.round(height * 16)];
    const perMetre = rig.pixelsPerMetre;
    const most = Math.floor(Math.min(pixelsWide, pixelsHigh) / 2) - LEAST;
    const radius = Math.min(most, Math.round((wide / 2) * perMetre));
    const { x, z } = this.light;
    const [sin, cos] = [Math.sin(rig.yawAngle), Math.cos(rig.yawAngle)];
    // The lamp's circle on the ground, drawn as a circle: it moves on whole pixels.
    const lamp = {
      x: Math.round((x * cos - z * sin) * perMetre),
      y: Math.round((x * sin + z * cos) * SQUEEZED * perMetre),
      radius: Math.round(RULES.lamp.radius * perMetre * 0.85),
    };
    this.porthole.draw(pixelsWide, pixelsHigh, radius, lamp);
    // The picture is a pixel wider on every side than the screen, and larger than it by what is left over.
    const { element } = this.porthole;
    const scale = Math.max(
      1,
      Math.round((canvas.clientWidth * devicePixelRatio) / (pixelsWide - 2)),
    );
    const size = `${(pixelsWide * scale) / devicePixelRatio}px`;
    if (element.style.width === size) return;
    element.style.width = size;
    element.style.height = `${(pixelsHigh * scale) / devicePixelRatio}px`;
    element.style.left = `${-scale / devicePixelRatio}px`;
    element.style.top = `${-scale / devicePixelRatio}px`;
  }

  /** Dark until the light falls on them. Gives how far the nearest is, and whether it has stopped. */
  private drawFish(view: PaneView, t: number): { away: number; isHeld: boolean } {
    let nearest = { away: Number.POSITIVE_INFINITY, isHeld: false };
    this.fish.forEach((drawn, i) => {
      const charmed = view.charmed[i];
      const at = paneFish(RULES, i, charmed, t);
      drawn.root.visible = at !== undefined;
      if (!at) return;
      const [x, z] = [at.x - this.at.x, at.z - this.at.z];
      const isLit = Math.hypot(x - this.light.x, z - this.light.z) < RULES.lamp.radius;
      const isHeld = charmed?.since !== undefined && t < (charmed.until ?? 0);
      drawn.root.position.set(at.x, BED + 0.9, at.z);
      const wag = isHeld ? 0 : Math.round(Math.sin(onTwos(t) * 7 + i)) * 0.12;
      // Held by the light, it turns to it.
      const way = isHeld ? Math.atan2(-x, -z) : at.facing;
      drawn.root.rotation.y += oneTurn(way + wag - drawn.root.rotation.y) * 0.2;
      drawn.bright.visible = isLit || isHeld;
      drawn.dark.visible = !drawn.bright.visible;
      const away = Math.hypot(x, z);
      if (away < nearest.away) nearest = { away, isHeld };
    });
    return nearest;
  }

  private drawLine({ line }: PaneView, t: number): void {
    const isOut = line !== undefined;
    this.rope.visible = isOut;
    this.hook.visible = isOut;
    this.mark.visible = false;
    if (!line) {
      this.bit = false;
      return;
    }
    const down = Math.min(1, (t - line.at) / 0.6);
    const isBite = line.bites !== undefined && t >= line.bites;
    const y = BED + 7 * (1 - down) + (isBite ? 0 : 0.5);
    const { x, z } = this.at;
    this.hook.position.set(x, y, z);
    const { position } = this.root;
    span(this.rope, this.a.set(x, y, z).add(position), this.b.set(x, y + 14, z).add(position));
    this.rope.position.sub(position);
    this.mark.position.set(x, y + 0.9, z);
    this.mark.visible = isBite;
    if (isBite && !this.bit) {
      this.bit = true;
      this.stage.play('bite');
    }
  }

  private words(view: PaneView, near: { away: number; isHeld: boolean }, t: number): HudView {
    const { found, caught, wide, line, alone } = view;
    const title = `Window ${wide} m. Found ${found.length} of ${RULES.finds.length}, fish ${caught}`;
    const pace = Math.hypot(this.at.vx, this.at.vz);
    const role = this.hasLamp
      ? 'You have the lamp: the stick turns it'
      : alone
        ? 'You steer. The lamp shines straight down'
        : 'You steer. The other has the lamp';
    const says = (cue: string, alarm = false): HudView => ({
      title,
      cue,
      next: role,
      alarm,
      bars: [],
    });
    if (line?.bites !== undefined && t >= line.bites) return says('PRESS! A fish', true);
    if (line) return says('The line is down. Lie still...');
    if (performance.now() / 1000 < this.wordUntil) return says(this.word);
    if (near.away < RULES.takes) {
      return says(pace > RULES.still ? 'A fish! Lie still' : 'A fish! Press to let the line down');
    }
    if (near.away < wide / 2) {
      return says(this.hasLamp ? 'A fish! Hold the light on it' : 'A fish! Go over it');
    }
    return says(
      found.length === RULES.finds.length
        ? 'All found. Fish as you like'
        : 'Follow the pale chain on the bed',
    );
  }

  close(): void {
    this.porthole.element.remove();
    free(this.root);
  }
}
