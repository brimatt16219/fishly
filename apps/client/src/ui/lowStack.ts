/** The guide's line stands in the top bar only where there is room beside the panel and the buttons. */
const NARROW = '(max-width: 1000px)';

export interface LowParts {
  /** The guide's line: down here on a phone and in a narrow window, else put `up` in the bar. */
  goal: HTMLElement;
  up: () => void;
  /** Sounds in words: down here on a phone, in their own corner otherwise. */
  sounds: HTMLElement;
  /** From the bottom up: the buttons for a place, the helm and the boat. */
  buttons: readonly HTMLElement[];
  note: HTMLElement;
}

/**
 * All that is told and offered low in the middle of the screen, one over another: the guide's
 * line, the buttons, sounds in words and the note. Each takes the room its words need, so with
 * large letters or a long line nothing comes to lie on what is under it.
 */
export class LowStack {
  readonly element = document.createElement('div');
  private readonly soundsHome: HTMLElement | null;
  private readonly narrow = window.matchMedia(NARROW);

  constructor(private readonly parts: LowParts) {
    this.element.id = 'low';
    this.soundsHome = parts.sounds.parentElement;
    this.element.append(...parts.buttons, parts.note);
    this.narrow.addEventListener('change', () => this.settle());
    this.settle();
  }

  /** Puts what moves where it belongs. Call it once thumb controls have come up. */
  settle(): void {
    const { goal, sounds, note, up } = this.parts;
    const isTouch = document.body.classList.contains('touch');
    if (isTouch || this.narrow.matches) this.element.prepend(goal);
    else up();
    if (isTouch) note.before(sounds);
    else this.soundsHome?.append(sounds);
  }

  /** How far down the screen is free of it. */
  top(under: number): number {
    const { top, height } = this.element.getBoundingClientRect();
    return height > 0 ? Math.min(under, top) : under;
  }
}

/** How far down a banner stands: under the panel at the top, or higher if its foot would be lost. */
export function bannerTop(under: number, height: number, screen: number): number {
  return Math.max(8, Math.min(under, screen - 8 - height));
}
