import type { Effect } from '../audio/recipes';
import { Arrow, smallArrow, wayOf } from '../ui/arrows';
import './access.css';
import { heard, type Line, type Side, SOUND_WORDS, sideOf } from './soundWords';

/**
 * Sounds in words, for whoever has them switched on in Settings: a few short
 * lines at the edge of the picture, each with an arrow to the side its sound
 * is on. They are there with the volume at nothing, too.
 */
export class Captions {
  readonly element = document.createElement('div');
  private lines: Line[] = [];
  private timer: ReturnType<typeof setTimeout> | undefined;
  private isOn = false;

  constructor() {
    this.element.id = 'sounds';
    this.element.hidden = true;
  }

  set on(on: boolean) {
    this.isOn = on;
    if (!on) this.lines = [];
    this.draw();
  }

  /** A sound was played. `pan` goes from -1 on the left to 1 on the right. */
  hear(effect: Effect | 'thunder', pan = 0): void {
    const words = this.isOn ? SOUND_WORDS[effect] : undefined;
    if (words === undefined) return;
    this.lines = heard(this.lines, words, sideOf(pan), performance.now() / 1000);
    this.draw();
  }

  private draw(): void {
    clearTimeout(this.timer);
    const now = performance.now() / 1000;
    this.lines = this.lines.filter(({ until }) => until > now);
    this.element.hidden = this.lines.length === 0;
    this.element.replaceChildren(...this.lines.map(({ words, side }) => lineOf(words, side)));
    const next = Math.min(...this.lines.map(({ until }) => until));
    if (Number.isFinite(next)) {
      this.timer = setTimeout(() => this.draw(), Math.max(50, (next - now) * 1000 + 20));
    }
  }
}

function lineOf(words: string, side: Side): HTMLElement {
  const line = document.createElement('p');
  const said = document.createElement('span');
  said.textContent = words;
  line.append(said);
  if (side !== 0) {
    const arrow = new Arrow(smallArrow);
    arrow.point(wayOf(side, 0));
    if (side < 0) line.prepend(arrow.canvas);
    else line.append(arrow.canvas);
  }
  return line;
}
