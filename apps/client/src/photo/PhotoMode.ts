import * as THREE from 'three/webgpu';
import { bindings } from '../input/bindings';
import { pinchSteps, WheelSteps } from '../input/CameraInput';
import type { CameraRig } from '../render/CameraRig';
import { chooseInterfacePixel, type InternalSize } from '../render/resolution';
import { EMOTE_PICTURES, SMILE } from '../ui/emotePictures';
import { CREAM, PALETTE } from '../ui/palette';
import { blank, paint, stamp } from '../ui/pixelArt';
import { windowKey } from '../ui/windowKeys';
import { calledBack, GROUND_UP, type Moment, type Pan, panned, STILL_MOST, whyNot } from './frame';
import { PicturePanel, take } from './PicturePanel';
import './photo.css';

/** A quarter of a circle with an arrowhead: the view turns. Mirrored for the other way. */
const TURN = [
  '...####....',
  '..##..##...',
  '.##....##..',
  '.#......#..',
  '.#......#..',
  '.#....#####',
  '.##....###.',
  '..##....#..',
  '...##......',
] as const;
const NEARER = [
  '....#....',
  '....#....',
  '....#....',
  '....#....',
  '#########',
  '....#....',
  '....#....',
  '....#....',
  '....#....',
] as const;
const FARTHER = ['#########'] as const;
/** Somebody with an arrow to whoever looks. */
const FACE = [
  '...###...',
  '..#####..',
  '..#####..',
  '...###...',
  '.........',
  '..#####..',
  '...###...',
  '....#....',
] as const;

const DRAG_HINT = 'Drag to move the frame.';
/** Metres a second that a held key moves the frame. */
const PAN_SPEED = 9;
/** Degrees do not come into it: a mouse turns the view as it does in the game. */
const TURN_PER_POINT = 0.006;

const PAN_KEYS: Readonly<Record<string, readonly [number, number]>> = {
  KeyW: [0, 1],
  ArrowUp: [0, 1],
  KeyS: [0, -1],
  ArrowDown: [0, -1],
  KeyA: [-1, 0],
  ArrowLeft: [-1, 0],
  KeyD: [1, 0],
  ArrowRight: [1, 0],
};

const NO_OFFSET = new THREE.Vector2();

export interface PhotoWorld {
  rig: CameraRig;
  canvas: HTMLCanvasElement;
  size: () => InternalSize;
  moment: () => Moment;
  /** A step nearer (1) or farther (-1), within what the player's own view may do. */
  zoom: (step: number) => void;
  /** Remembers how near the view is, and gives what puts it back. */
  keepZoom: () => () => void;
  /** Draws the world once more, as it last stood, from where the camera is now. */
  redraw: (offset: THREE.Vector2) => void;
  poses: () => readonly { id: string; name: string }[];
  pose: (id: string) => void;
  /** Turns the player to the camera. */
  face: () => void;
  /** Before it opens: other windows are shut, and a card is put away. */
  makeWay: () => void;
  say: (words: string) => void;
  shutter: () => void;
}

/**
 * Framing a picture. The interface and every name are gone, the frame is
 * moved, turned and brought nearer, and a press takes it. The picture can be
 * made to hold still: then nothing on this page moves, and to the room and to
 * everybody else it is as if the page were in the background for a while. The
 * sea does not wait, so whatever comes up for the player ends it at once
 * (`calledBack` in `frame.ts`).
 */
export class PhotoMode {
  readonly element = document.createElement('div');
  readonly panel = new PicturePanel(() => this.bar.querySelector<HTMLElement>('.go')?.focus());
  private readonly bar = document.createElement('div');
  private readonly told = document.createElement('p');
  private readonly poses = document.createElement('div');
  private readonly still = this.words('Hold still', () => this.hold(!this.isStill));
  private readonly poseButton: HTMLButtonElement;
  private isStill = false;
  private stillFor = 0;
  private isWanted = false;
  private pan: Pan = { x: 0, y: 0 };
  private began: Moment | undefined;
  private putBack: (() => void) | undefined;
  private readonly keys = new Set<string>();
  private readonly fingers = new Map<number, { x: number; y: number; turns: boolean }>();
  private apart = 0;
  private stepped = 0;
  private readonly wheel = new WheelSteps();
  /** Where the camera looks by itself, before the frame is moved. */
  private readonly middle = new THREE.Vector3();
  private readonly along = new THREE.Vector3();

  constructor(private readonly world: PhotoWorld) {
    const { element, bar, poses, told } = this;
    element.id = 'photo';
    element.hidden = true;
    bar.className = 'panel';
    bar.setAttribute('role', 'dialog');
    bar.setAttribute('aria-label', 'Take a picture');
    told.setAttribute('role', 'status');
    poses.className = 'poses';
    poses.hidden = true;
    poses.setAttribute('role', 'group');
    poses.setAttribute('aria-label', 'Poses');
    const { rig } = world;
    this.poseButton = this.picture(SMILE, 'Poses', () => this.showPoses(poses.hidden === true));
    const tools = document.createElement('div');
    tools.className = 'tools';
    tools.append(
      this.picture(TURN, 'Turn the view to the left', () => this.turn(-1), true),
      this.picture(TURN, 'Turn the view to the right', () => this.turn(1)),
      this.picture(NEARER, 'Nearer', () => this.zoom(1)),
      this.picture(FARTHER, 'Farther', () => this.zoom(-1)),
      this.picture(FACE, 'Face the camera', () => {
        this.hold(false);
        world.face();
      }),
      this.poseButton,
    );
    const go = this.words('Take it', () => {
      this.isWanted = true;
    });
    go.className = 'go';
    const doing = document.createElement('div');
    doing.className = 'doing';
    doing.append(
      this.words('Leave', () => this.close()),
      this.still,
      go,
    );
    bar.append(told, poses, tools, doing);
    element.append(bar);

    element.addEventListener('pointerdown', (event) => this.down(event));
    element.addEventListener('pointermove', (event) => this.move(event));
    for (const type of ['pointerup', 'pointercancel'] as const) {
      element.addEventListener(type, ({ pointerId }) => {
        // The finger left after a pinch does not begin to drag.
        if (this.fingers.delete(pointerId)) this.fingers.clear();
      });
    }
    element.addEventListener(
      'wheel',
      (event) => {
        event.preventDefault();
        const step = this.wheel.add(event);
        if (step !== 0) this.zoom(step);
      },
      { passive: false },
    );
    // Keys here are for the picture, not for walking or fishing.
    element.addEventListener('keydown', (event) => {
      event.stopPropagation();
      if (windowKey(event, bar, bar)) return;
      const code = bindings.meant(event.code) ?? '';
      if (event.key === 'Escape') {
        if (poses.hidden) this.close();
        else this.showPoses(false);
      } else if (code in PAN_KEYS) {
        event.preventDefault();
        this.keys.add(code);
      } else if (event.repeat) return;
      else if (code === 'KeyQ') rig.straighten();
      else if (event.key === '+' || event.key === '=') this.zoom(1);
      else if (event.key === '-') this.zoom(-1);
    });
    window.addEventListener(
      'keyup',
      ({ code }) => this.keys.delete(bindings.meant(code) ?? code),
      true,
    );
    window.addEventListener('blur', () => this.keys.clear());
  }

  get isOpen(): boolean {
    return !this.element.hidden;
  }

  /** Whether nothing in the picture moves. */
  get holds(): boolean {
    return this.isOpen && this.isStill;
  }

  toggle(): void {
    if (this.isOpen) this.close();
    else this.open();
  }

  open(): void {
    const { world } = this;
    const why = whyNot(world.moment());
    if (why !== undefined) {
      world.say(why);
      return;
    }
    world.makeWay();
    this.began = world.moment();
    this.pan = { x: 0, y: 0 };
    this.putBack = world.keepZoom();
    this.hold(false);
    this.fillPoses();
    this.showPoses(false);
    this.told.textContent = DRAG_HINT;
    this.element.hidden = false;
    document.body.classList.add('in-photo');
    this.bar.querySelector<HTMLElement>('.go')?.focus({ preventScroll: true });
  }

  /** `words`: what called the player back, if anything did. */
  close(words = ''): void {
    if (!this.isOpen) return;
    // Hidden first, as the window with the picture gives the keys back to the bar.
    this.element.hidden = true;
    this.panel.close();
    this.isStill = false;
    this.isWanted = false;
    this.keys.clear();
    this.fingers.clear();
    this.putBack?.();
    document.body.classList.remove('in-photo');
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
    if (words !== '') this.world.say(words);
  }

  /** At the head of a frame. Says whether it was drawn here, with everything in it as it stood. */
  frame(delta: number): boolean {
    if (!this.isOpen || !this.began) return false;
    const called = calledBack(this.began, this.world.moment());
    if (called !== undefined) {
      this.close(called);
      return false;
    }
    this.drive(delta);
    if (!this.isStill) return false;
    this.stillFor += delta;
    if (this.stillFor > STILL_MOST) {
      this.hold(false);
      this.told.textContent = 'The sea moves on.';
      return false;
    }
    const { rig } = this.world;
    rig.focus.copy(this.middle);
    this.shift(rig.focus);
    rig.update(delta);
    this.world.redraw(this.offset);
    this.drawn();
    return true;
  }

  /** Moves what the camera looks at, given where it looks by itself. */
  lead(focus: THREE.Vector3): void {
    if (!this.isOpen) return;
    this.middle.copy(focus);
    this.shift(focus);
  }

  /** What the picture is slid by as it is drawn: nothing for one that is taken, so that its pixels are whole. */
  get offset(): THREE.Vector2 {
    return this.isWanted ? NO_OFFSET : this.world.rig.offset;
  }

  /** Right after the frame was drawn, while it is on the canvas. */
  drawn(): void {
    if (!this.isWanted) return;
    this.isWanted = false;
    const { canvas, size, shutter } = this.world;
    const taken = take(canvas, size().scale);
    shutter();
    this.panel.open(taken);
  }

  private shift(focus: THREE.Vector3): void {
    const { rig } = this.world;
    focus.addScaledVector(rig.rightward(this.along), this.pan.x);
    focus.addScaledVector(rig.forward(this.along), this.pan.y * GROUND_UP);
  }

  private drive(delta: number): void {
    const by = { x: 0, y: 0 };
    for (const code of this.keys) {
      const [x, y] = PAN_KEYS[code] ?? [0, 0];
      by.x += x * PAN_SPEED * delta;
      by.y += y * PAN_SPEED * delta;
    }
    // Also with none held: the view may have come nearer.
    this.slide(by);
  }

  private slide(by: Pan): void {
    const { rig } = this.world;
    const { camera } = rig;
    this.pan = panned(this.pan, by, { width: camera.right * 2, height: camera.top * 2 });
  }

  private turn(steps: number): void {
    const { rig } = this.world;
    if (rig.isStraight) rig.turn(steps);
    else rig.straighten();
  }

  private zoom(step: number): void {
    this.world.zoom(step);
  }

  private hold(on: boolean): void {
    this.isStill = on;
    this.stillFor = 0;
    this.still.setAttribute('aria-pressed', String(on));
    this.told.textContent = on ? 'It holds still. The sea does not.' : DRAG_HINT;
  }

  // --------------------------------------------------------------- the poses

  private fillPoses(): void {
    const { poses, world } = this;
    const pixel = chooseInterfacePixel(window.devicePixelRatio);
    poses.replaceChildren(
      ...world.poses().map(({ id, name }) => {
        const button = this.picture(EMOTE_PICTURES[id] ?? [], name, () => {
          this.hold(false);
          world.pose(id);
        });
        button.style.minHeight = `${(19 * pixel) / window.devicePixelRatio}px`;
        return button;
      }),
    );
  }

  private showPoses(on: boolean): void {
    this.poses.hidden = !on;
    this.poseButton.setAttribute('aria-pressed', String(on));
  }

  // -------------------------------------------------------- fingers and mouse

  private down(event: PointerEvent): void {
    if (event.target !== this.element) return;
    event.preventDefault();
    const { pointerId, clientX, clientY, button } = event;
    this.fingers.set(pointerId, { x: clientX, y: clientY, turns: button === 2 });
    try {
      this.element.setPointerCapture(pointerId);
    } catch {
      // It then follows only while it is over the page.
    }
    this.apart = this.gap();
    this.stepped = 0;
  }

  private move({ pointerId, clientX, clientY }: PointerEvent): void {
    const finger = this.fingers.get(pointerId);
    if (!finger) return;
    const dx = clientX - finger.x;
    const dy = clientY - finger.y;
    finger.x = clientX;
    finger.y = clientY;
    const { rig, size } = this.world;
    if (this.fingers.size > 1) {
      const steps = pinchSteps(this.apart, this.gap());
      for (; this.stepped < steps; this.stepped++) this.zoom(1);
      for (; this.stepped > steps; this.stepped--) this.zoom(-1);
    } else if (finger.turns) rig.swing(-dx * TURN_PER_POINT);
    else {
      const perMetre = (rig.pixelsPerMetre * size().scale) / window.devicePixelRatio;
      this.slide({ x: -dx / perMetre, y: dy / perMetre });
    }
  }

  private gap(): number {
    const [one, other] = [...this.fingers.values()];
    return one && other ? Math.hypot(one.x - other.x, one.y - other.y) : 0;
  }

  // ----------------------------------------------------------------- buttons

  private words(label: string, press: () => void): HTMLButtonElement {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    button.addEventListener('click', press);
    return button;
  }

  private picture(
    rows: readonly string[],
    name: string,
    press: () => void,
    flip = false,
  ): HTMLButtonElement {
    const button = this.words('', press);
    button.setAttribute('aria-label', name);
    button.title = name;
    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    const wide = Math.max(9, ...rows.map((row) => row.length));
    const ratio = window.devicePixelRatio;
    const sprite = stamp(blank(wide, Math.max(9, rows.length)), rows, CREAM, flip);
    paint(canvas, sprite, PALETTE, chooseInterfacePixel(ratio), ratio);
    button.append(canvas);
    return button;
  }
}
