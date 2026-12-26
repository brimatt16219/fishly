import { bindings } from './bindings';

/** Whether a key presses the button of the page that Tab came to, and so means nothing to the game. */
function isForButton({ code, target }: KeyboardEvent): boolean {
  if (code !== 'Enter' && code !== 'Space') return false;
  return typeof HTMLButtonElement !== 'undefined' && target instanceof HTMLButtonElement;
}

/** Tracks which keys are held, and which were pressed since the last frame. */
export class Keys {
  private readonly held = new Set<string>();
  private readonly pressed = new Set<string>();

  /** Keys that stand for others, such as the arrows for whoever walks with them. */
  alias: Readonly<Record<string, string>> = {};

  constructor(target: Window = window) {
    target.addEventListener('keydown', (event) => {
      if (event.repeat || isForButton(event)) return;
      const code = this.alias[event.code] ?? bindings.meant(event.code);
      if (code === undefined) return;
      this.held.add(code);
      this.pressed.add(code);
    });
    // Heard on the way down: an open panel stops keys on the way up, and one
    // let go there would stay held.
    target.addEventListener(
      'keyup',
      ({ code }) => {
        this.held.delete(this.alias[code] ?? bindings.meant(code) ?? code);
      },
      true,
    );
    target.addEventListener('blur', () => this.held.clear());
  }

  isHeld(code: string): boolean {
    return this.held.has(code);
  }

  /** True once for each press. */
  wasPressed(code: string): boolean {
    return this.pressed.has(code);
  }

  /** Counts as one press of a key. On-screen buttons use this. */
  press(code: string): void {
    this.pressed.add(code);
  }

  /** Holds a key down, as a finger on an on-screen button does, until `letGo`. */
  hold(code: string): void {
    if (!this.held.has(code)) this.pressed.add(code);
    this.held.add(code);
  }

  letGo(code: string): void {
    this.held.delete(code);
  }

  /** Call at the end of every frame. */
  endFrame(): void {
    this.pressed.clear();
  }
}
