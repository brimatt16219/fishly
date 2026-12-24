import { CREAM, DARK, GLASS, GOLD, NAVY, PALETTE, SHADE } from '../ui/palette';
import { disc, overlay, paint, type Sprite, stamp } from '../ui/pixelArt';
import type { Keys } from './Keys';
import { knobOffset, type Push, stickPush } from './stick';

// Sizes in interface pixels. At three screen points to the pixel these come to
// 108, 48, 84 and 51 points: each big enough for a thumb.
const STICK_SIZE = 36;
const KNOB_SIZE = 16;
const CAST_SIZE = 28;
const SMALL_SIZE = 17;
const BIRD_SIZE = 20;
/** How far the knob travels, as a share of the stick's radius. */
const STICK_REACH = 0.75;

const HOOK = [
  '....##.....',
  '...#..#....',
  '...#..#....',
  '....##.....',
  '....##.....',
  '....##.....',
  '....##...#.',
  '....##..##.',
  '....##.#.##',
  '....##...##',
  '....##...##',
  '.....##.##.',
  '......###..',
] as const;

/** Two marks that close in, as they do on the reel bar at a beat. */
const BEAT = [
  '##.......##',
  '.#.......#.',
  '.#..###..#.',
  '.#.#####.#.',
  '.#.#####.#.',
  '.#.#####.#.',
  '.#..###..#.',
  '.#.......#.',
  '##.......##',
] as const;

/** The diving bird, from the side. */
const BIRD = [
  '...####....',
  '..##.##....',
  '..#########',
  '..####..##.',
  '.#####.....',
  '#######....',
  '#######....',
  '#######....',
  '.#####.....',
  '..#.#......',
  '..##.##....',
] as const;

/** The rose of a compass. */
const ROSE = [
  '....#....',
  '....#....',
  '...###...',
  '..##.##..',
  '####.####',
  '..##.##..',
  '...###...',
  '....#....',
  '....#....',
] as const;

function button(size: number, icon: readonly string[], pressed: boolean): Sprite {
  const sprite = disc(size, CREAM, DARK);
  const body = pressed ? GOLD : NAVY;
  overlay(sprite, disc(size - 4, body, body), 2, 2);
  return stamp(sprite, icon, pressed ? DARK : CREAM);
}

function stickBase(): Sprite {
  const sprite = disc(STICK_SIZE, CREAM, DARK);
  return overlay(sprite, disc(STICK_SIZE - 4, GLASS, GLASS), 2, 2);
}

function stickKnob(): Sprite {
  const sprite = disc(KNOB_SIZE, CREAM, DARK);
  return overlay(sprite, disc(KNOB_SIZE - 6, SHADE, SHADE), 3, 3);
}

/**
 * Keeps a finger's later movement coming to the element it first touched, even
 * once it slides off. Some browsers refuse for a pointer they no longer track;
 * the control then still works while the finger stays on it.
 */
function capture(element: Element, pointerId: number): void {
  try {
    element.setPointerCapture(pointerId);
  } catch {
    // Nothing to do.
  }
}

interface PressButton {
  canvas: HTMLCanvasElement;
  draw: (pressed: boolean) => Sprite;
  pressed: boolean;
}

/**
 * Controls for thumbs on a phone held upright: a stick in the lower left to
 * walk, a large button in the lower right to cast or reel, and a small one
 * above it that sets the camera straight. A finger on the picture turns it
 * (`CameraInput.ts`).
 *
 * The stick rests in its corner and jumps to wherever the left thumb lands,
 * so the player never has to look for it. The buttons press and hold the same
 * keys as the keyboard does.
 */
export class TouchControls {
  /** Where the stick is pushed: x to the right, y up the screen, length 0 to 1. */
  readonly move: Push = { x: 0, y: 0 };
  readonly element = document.createElement('div');

  private readonly zone = document.createElement('div');
  private readonly stick = document.createElement('div');
  private readonly base = document.createElement('canvas');
  private readonly knob = document.createElement('canvas');
  private readonly buttons: PressButton[] = [];
  private readonly turns = document.createElement('div');
  private readonly bird: HTMLCanvasElement;
  private readonly beat: HTMLCanvasElement;
  private pixel = 3;
  private devicePixelRatio = 1;
  private stickPointer: number | undefined;
  private readonly centre = { x: 0, y: 0 };

  constructor(private readonly keys: Keys) {
    this.element.id = 'touch';
    this.element.hidden = true;
    // A long press must not bring up the browser's own menu.
    this.element.addEventListener('contextmenu', (event) => event.preventDefault());

    this.zone.className = 'zone';
    this.stick.className = 'stick';
    this.knob.className = 'knob';
    this.stick.append(this.base, this.knob);
    this.element.append(this.zone, this.stick);

    const right = document.createElement('div');
    right.className = 'right';
    const { turns } = this;
    turns.className = 'turns';
    turns.append(
      this.addButton('KeyQ', 'Set the view straight', (pressed) =>
        button(SMALL_SIZE, ROSE, pressed),
      ),
    );
    // Beside the other, in reach of the same thumb.
    const hands = document.createElement('div');
    hands.className = 'hands';
    this.bird = this.addButton('KeyB', 'Send the bird out', (pressed) =>
      button(BIRD_SIZE, BIRD, pressed),
    );
    this.bird.hidden = true;
    hands.append(
      this.bird,
      this.addButton('Space', 'Cast or reel', (pressed) => button(CAST_SIZE, HOOK, pressed)),
    );
    right.append(turns, hands);
    this.element.append(right);
    // Where the stick is, for the thumb that has nothing to do in a fight.
    this.beat = this.addButton('KeyE', 'Pull on the beat', (pressed) =>
      button(CAST_SIZE, BEAT, pressed),
    );
    this.beat.classList.add('beat');
    this.beat.hidden = true;
    this.element.append(this.beat);

    this.zone.addEventListener('pointerdown', (event) => this.grabStick(event));
    this.zone.addEventListener('pointermove', (event) => this.moveStick(event));
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) {
      this.zone.addEventListener(type, (event) => this.releaseStick(event));
    }
    this.redraw();
  }

  /** Puts another round button beside the one for the camera. */
  addBeside(button: HTMLElement): void {
    this.turns.prepend(button);
  }

  /** Shows the button of the diving bird, for whoever has one with them. */
  setBird(there: boolean): void {
    if (this.bird.hidden === !there) return;
    this.bird.hidden = !there;
    this.keys.letGo('KeyB');
  }

  /** Shows the button for a rod's beat in place of the stick, for as long as there is a fight with one. */
  setBeat(on: boolean): void {
    if (this.beat.hidden === !on) return;
    this.beat.hidden = !on;
    this.stick.hidden = on;
    this.keys.letGo('KeyE');
  }

  get visible(): boolean {
    return !this.element.hidden;
  }

  set visible(on: boolean) {
    this.element.hidden = !on;
    if (!on) this.letGo();
  }

  /**
   * Sets how many screen pixels one interface pixel covers, and the screen's
   * pixel ratio, then redraws everything at that size.
   */
  setPixel(pixel: number, devicePixelRatio: number): void {
    if (pixel === this.pixel && devicePixelRatio === this.devicePixelRatio) return;
    this.pixel = pixel;
    this.devicePixelRatio = devicePixelRatio;
    this.letGo();
    this.redraw();
  }

  private addButton(
    code: string,
    label: string,
    draw: (pressed: boolean) => Sprite,
  ): HTMLCanvasElement {
    const canvas = document.createElement('canvas');
    canvas.className = 'button';
    canvas.setAttribute('role', 'button');
    canvas.setAttribute('aria-label', label);
    const entry: PressButton = { canvas, draw, pressed: false };
    this.buttons.push(entry);
    const set = (pressed: boolean): void => {
      if (entry.pressed === pressed) return;
      entry.pressed = pressed;
      this.paint(canvas, draw(pressed));
    };
    canvas.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      capture(canvas, event.pointerId);
      this.keys.hold(code);
      set(true);
    });
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) {
      canvas.addEventListener(type, () => {
        this.keys.letGo(code);
        set(false);
      });
    }
    return canvas;
  }

  private paint(canvas: HTMLCanvasElement, sprite: Sprite): void {
    paint(canvas, sprite, PALETTE, this.pixel, this.devicePixelRatio);
  }

  private redraw(): void {
    this.paint(this.base, stickBase());
    this.paint(this.knob, stickKnob());
    for (const entry of this.buttons) this.paint(entry.canvas, entry.draw(entry.pressed));
    // The stick's box takes the size of its base, and the knob sits in its middle.
    const points = (pixels: number): string => `${(pixels * this.pixel) / this.devicePixelRatio}px`;
    this.stick.style.width = points(STICK_SIZE);
    this.stick.style.height = points(STICK_SIZE);
    this.knob.style.left = points((STICK_SIZE - KNOB_SIZE) / 2);
    this.knob.style.top = points((STICK_SIZE - KNOB_SIZE) / 2);
  }

  /** Rounds a distance in screen points to a whole number of screen pixels. */
  private snap(points: number): number {
    return Math.round(points * this.devicePixelRatio) / this.devicePixelRatio;
  }

  private get reach(): number {
    return ((STICK_SIZE / 2) * STICK_REACH * this.pixel) / this.devicePixelRatio;
  }

  private grabStick(event: PointerEvent): void {
    if (this.stickPointer !== undefined) return;
    event.preventDefault();
    this.stickPointer = event.pointerId;
    capture(this.zone, event.pointerId);

    // Move the whole stick under the thumb, keeping it on the screen.
    this.stick.style.transform = '';
    const rest = this.stick.getBoundingClientRect();
    const half = rest.width / 2;
    const x = Math.min(Math.max(event.clientX, half), window.innerWidth - half);
    const y = Math.min(Math.max(event.clientY, half), window.innerHeight - half);
    const shiftX = this.snap(x - (rest.left + half));
    const shiftY = this.snap(y - (rest.top + half));
    this.stick.style.transform = `translate(${shiftX}px, ${shiftY}px)`;
    this.centre.x = rest.left + half + shiftX;
    this.centre.y = rest.top + half + shiftY;
    this.moveStick(event);
  }

  private moveStick(event: PointerEvent): void {
    if (event.pointerId !== this.stickPointer) return;
    const dx = event.clientX - this.centre.x;
    const dy = event.clientY - this.centre.y;
    const push = stickPush(dx, dy, this.reach);
    this.move.x = push.x;
    this.move.y = push.y;
    const offset = knobOffset(dx, dy, this.reach);
    this.knob.style.transform = `translate(${this.snap(offset.x)}px, ${this.snap(offset.y)}px)`;
  }

  private releaseStick(event: PointerEvent): void {
    if (event.pointerId !== this.stickPointer) return;
    this.letGo();
  }

  private letGo(): void {
    this.stickPointer = undefined;
    this.move.x = 0;
    this.move.y = 0;
    this.stick.style.transform = '';
    this.knob.style.transform = '';
  }
}
