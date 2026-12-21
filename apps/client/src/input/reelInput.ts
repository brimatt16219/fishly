import type { Reeling } from '../ui/settings';

/**
 * Turns the cast-and-reel button into what the fishing loop is told. Holding
 * reels, as before; with toggle reeling, once a fish is on, each press starts
 * or stops reeling, so the player need not keep a finger down. Casting and the
 * press at the bite work the same either way.
 */
export class ReelInput {
  private wasDown = false;
  private reeling = false;
  private pulling = false;

  /**
   * `down` is whether the button is down now, and `tapped` whether it went
   * down and up again since the last frame. `reeling` is whether a fish is
   * being hooked or fought. Returns whether the loop should count the
   * button as held.
   */
  update(down: boolean, tapped: boolean, reeling: boolean, way: Reeling): boolean {
    const pressed = (down && !this.wasDown) || (tapped && !down);
    this.wasDown = down;
    if (way === 'hold' || !reeling) {
      this.reeling = false;
      this.pulling = false;
      return down;
    }
    if (!this.reeling) {
      // The press that hooked the fish is still down: it does not start reeling.
      this.reeling = true;
      this.pulling = false;
      return false;
    }
    if (pressed) this.pulling = !this.pulling;
    return this.pulling;
  }
}
