/** Tracks which keys are held, and which were pressed since the last frame. */
export class Keys {
  private readonly held = new Set<string>();
  private readonly pressed = new Set<string>();

  constructor(target: Window = window) {
    target.addEventListener('keydown', (event) => {
      if (event.repeat) return;
      this.held.add(event.code);
      this.pressed.add(event.code);
    });
    target.addEventListener('keyup', (event) => this.held.delete(event.code));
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

  /** Call at the end of every frame. */
  endFrame(): void {
    this.pressed.clear();
  }
}
