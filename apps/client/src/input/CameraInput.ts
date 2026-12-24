import type { CameraRig } from '../render/CameraRig';

/** Radians the view turns for each screen point of a drag: half a turn in some 520 points. */
const TURN_PER_POINT = 0.006;
/** A finger that has moved less than this, in points, is only resting. */
const STARTS_AT = 8;
/** What a wheel gives for one notch, in points, and the pinch of a touchpad, which gives less. */
const NOTCH = 100;
const PINCH_NOTCH = 14;
/** Points in a line, for browsers that count a wheel in lines. */
const LINE = 34;
/** A wheel that has rested this long, in milliseconds, begins a new notch. */
const RESTS = 250;
/** Two fingers move apart or together by this much for a step nearer or farther. */
const PINCH_STEP = 1.22;

interface Wheel {
  deltaY: number;
  /** 0 points, 1 lines, 2 pages, as the browser counts. */
  deltaMode: number;
  /** A touchpad's pinch comes as a wheel with this set. */
  ctrlKey: boolean;
  timeStamp: number;
}

/** Turns a wheel or a touchpad, which gives many small pushes, into whole steps: up is nearer. */
export class WheelSteps {
  private gathered = 0;
  private last = Number.NEGATIVE_INFINITY;

  add({ deltaY, deltaMode, ctrlKey, timeStamp }: Wheel): number {
    const points = deltaMode === 1 ? deltaY * LINE : deltaMode === 2 ? deltaY * NOTCH : deltaY;
    if (timeStamp - this.last > RESTS || points * this.gathered < 0) this.gathered = 0;
    this.last = timeStamp;
    this.gathered += points;
    // One hard spin is one step at a time, so nobody flies past what they look for.
    if (Math.abs(this.gathered) < (ctrlKey ? PINCH_NOTCH : NOTCH)) return 0;
    const step = this.gathered < 0 ? 1 : -1;
    this.gathered = 0;
    return step;
  }
}

/** Steps that a pinch has made, from how far apart two fingers began and are now. */
export function pinchSteps(began: number, now: number): number {
  if (began <= 0 || now <= 0) return 0;
  const steps = Math.trunc(Math.log(now / began) / Math.log(PINCH_STEP));
  return steps === 0 ? 0 : steps;
}

interface CameraInputOptions {
  /** The picture of the world: what lies over it keeps its own presses. */
  canvas: HTMLElement;
  rig: Pick<CameraRig, 'swing' | 'straighten'>;
  /** A step nearer (1) or farther (-1). */
  zoom: (step: number) => void;
  /** Whether the view is the player's to move now. */
  isFree: () => boolean;
  /** Whether a finger on the picture is for the reel. */
  isReeling: () => boolean;
}

/**
 * The player's hand on the camera. A mouse turns it with the right button held
 * and brings it nearer or farther with the wheel; a press of the wheel sets it
 * straight. On a phone one finger on the picture turns it and two bring it
 * nearer or farther. The right button never opens the browser's menu.
 */
export class CameraInput {
  private readonly steps = new WheelSteps();
  private mouse: { id: number; x: number } | undefined;
  /** Fingers on the picture, by where each was last. */
  private readonly fingers = new Map<number, { x: number; y: number; turns: boolean }>();
  private apart = 0;
  private stepped = 0;

  constructor(private readonly options: CameraInputOptions) {
    const { canvas, rig } = options;
    window.addEventListener('contextmenu', (event) => event.preventDefault());
    canvas.addEventListener('pointerdown', (event) => this.down(event));
    window.addEventListener('pointermove', (event) => this.move(event));
    for (const type of ['pointerup', 'pointercancel'] as const) {
      window.addEventListener(type, (event) => this.up(event));
    }
    window.addEventListener('blur', () => this.letGo());
    canvas.addEventListener('mousedown', (event) => {
      // Not the browser's own scrolling with the wheel held.
      if (event.button === 1) event.preventDefault();
    });
    canvas.addEventListener('auxclick', (event) => {
      if (event.button === 1 && options.isFree()) rig.straighten();
    });
    canvas.addEventListener(
      'wheel',
      (event) => {
        // A touchpad's pinch would make the whole page larger.
        event.preventDefault();
        const step = this.steps.add(event);
        if (step !== 0 && options.isFree()) options.zoom(step);
      },
      { passive: false },
    );
  }

  private down({ pointerType, pointerId, button, clientX, clientY }: PointerEvent): void {
    const { canvas, isFree, isReeling } = this.options;
    if (!isFree()) return;
    if (pointerType === 'mouse') {
      if (button !== 2) return;
      this.mouse = { id: pointerId, x: clientX };
      // The drag goes on over a button or past the window's edge.
      try {
        canvas.setPointerCapture(pointerId);
      } catch {
        // It then turns while the mouse is over the page.
      }
      return;
    }
    if (isReeling()) return;
    this.fingers.set(pointerId, { x: clientX, y: clientY, turns: false });
    this.apart = this.gap();
    this.stepped = 0;
  }

  private move({ pointerId, buttons, clientX, clientY }: PointerEvent): void {
    const { rig, isFree, isReeling, zoom } = this.options;
    if (pointerId === this.mouse?.id) {
      if ((buttons & 2) === 0) {
        this.mouse = undefined;
        return;
      }
      if (isFree()) rig.swing((this.mouse.x - clientX) * TURN_PER_POINT);
      this.mouse.x = clientX;
      return;
    }
    const finger = this.fingers.get(pointerId);
    if (!finger) return;
    if (!isFree() || isReeling()) {
      this.letGo();
      return;
    }
    if (this.fingers.size === 1) {
      const across = clientX - finger.x;
      if (!finger.turns && Math.abs(across) < STARTS_AT) return;
      if (finger.turns) rig.swing(-across * TURN_PER_POINT);
      finger.turns = true;
    }
    finger.x = clientX;
    finger.y = clientY;
    if (this.fingers.size !== 2) return;
    const steps = pinchSteps(this.apart, this.gap());
    for (; this.stepped < steps; this.stepped++) zoom(1);
    for (; this.stepped > steps; this.stepped--) zoom(-1);
  }

  private up({ pointerId, button }: PointerEvent): void {
    if (pointerId === this.mouse?.id && button === 2) this.mouse = undefined;
    // The finger that is left after a pinch does not begin to turn the view.
    if (this.fingers.delete(pointerId)) this.fingers.clear();
  }

  private letGo(): void {
    this.mouse = undefined;
    this.fingers.clear();
  }

  private gap(): number {
    const [one, other] = [...this.fingers.values()];
    return one && other ? Math.hypot(one.x - other.x, one.y - other.y) : 0;
  }
}
