/** What the page says over the picture in a rough test: plain bars and words, in the game's own frames. */
export interface HudView {
  title: string;
  /** What the hand should do now, in a word or two, and whether it is urgent. */
  cue: string;
  alarm: boolean;
  /** What comes next, in small. */
  next?: string;
  bars: readonly { name: string; share: number; colour: string; from?: number; until?: number }[];
  /** The button for the thumb, if there is something to press besides the line. */
  button?: string;
}

const STEPS = 40;

export class PlaytestHud {
  readonly element = document.createElement('div');
  readonly button = document.createElement('button');
  private readonly title = document.createElement('div');
  private readonly cue = document.createElement('div');
  private readonly next = document.createElement('div');
  private readonly bars = document.createElement('div');
  private shown = '';

  constructor(pressed: () => void) {
    this.element.id = 'playtest';
    this.element.className = 'panel';
    this.element.hidden = true;
    this.element.setAttribute('role', 'status');
    this.cue.className = 'cue';
    this.element.append(this.title, this.cue, this.next, this.bars);
    this.button.id = 'playtest-button';
    this.button.type = 'button';
    this.button.hidden = true;
    this.button.addEventListener('click', () => {
      pressed();
      // Or the space bar would press it again.
      this.button.blur();
    });
  }

  show(view: HudView | undefined, top: number): void {
    if (this.element.hidden !== !view) this.element.hidden = !view;
    const label = view?.button ?? '';
    if (this.button.hidden !== !label) this.button.hidden = !label;
    if (this.button.textContent !== label) this.button.textContent = label;
    if (!view) return;
    const place = `${Math.round(top) + 6}px`;
    if (this.element.style.top !== place) this.element.style.top = place;
    const key = JSON.stringify([
      view.title,
      view.cue,
      view.next,
      view.alarm,
      view.bars.map(({ name, share, colour }) => [name, Math.round(share * STEPS), colour]),
    ]);
    if (key === this.shown) return;
    this.shown = key;
    this.title.textContent = view.title;
    this.cue.textContent = view.cue;
    this.cue.classList.toggle('alarm', view.alarm);
    this.next.textContent = view.next ?? '';
    this.bars.replaceChildren(
      ...view.bars.map(({ name, share, colour, from, until }) => {
        const row = document.createElement('div');
        row.className = 'bar';
        const words = document.createElement('span');
        words.textContent = name;
        const track = document.createElement('i');
        const fill = document.createElement('b');
        const steps = Math.round(Math.max(0, Math.min(1, share)) * STEPS);
        fill.style.width = `${(steps / STEPS) * 100}%`;
        fill.style.backgroundColor = colour;
        if (from !== undefined && until !== undefined) {
          const good = document.createElement('u');
          good.style.left = `${from * 100}%`;
          good.style.width = `${(until - from) * 100}%`;
          track.append(good);
        }
        track.append(fill);
        row.append(words, track);
        return row;
      }),
    );
  }
}
