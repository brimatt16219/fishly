import type { BellState } from '@fishly/shared';

/** How many marks the count is shown by. */
const MARKS = 12;

/** A time as minutes and seconds, such as 1:05. */
export const countWords = (left: number): string => {
  const whole = Math.max(0, Math.ceil(left));
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
};

/** How much longer the old village stands: a row of small marks that go out, and the time, under the player's panel. */
export class BellCount {
  readonly element = document.createElement('div');
  private readonly marks: HTMLElement[];
  private readonly time = document.createElement('span');
  private shown = '';

  constructor(private readonly rings: number) {
    this.element.id = 'bell-count';
    this.element.className = 'panel';
    this.element.hidden = true;
    const row = document.createElement('div');
    row.className = 'marks';
    row.setAttribute('aria-hidden', 'true');
    this.marks = Array.from({ length: MARKS }, () => document.createElement('i'));
    row.append(...this.marks);
    this.element.append(row, this.time);
  }

  /** `top` is where the panel over it ends. Hidden unless the bell rings and the player is there to see it. */
  update(state: BellState, here: boolean, top: number): void {
    const hidden = state.state !== 'rings' || !here;
    if (this.element.hidden !== hidden) this.element.hidden = hidden;
    if (state.state !== 'rings' || hidden) return;
    const words = countWords(state.left);
    if (words === this.shown) return;
    this.shown = words;
    this.element.style.top = `${Math.round(top) + 8}px`;
    this.time.textContent = words;
    this.element.setAttribute('aria-label', `The old village stands for ${words} more`);
    const lit = Math.ceil((state.left / this.rings) * MARKS);
    this.marks.forEach((mark, i) => {
      mark.classList.toggle('out', i >= lit);
    });
  }
}
