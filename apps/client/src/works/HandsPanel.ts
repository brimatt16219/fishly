import type { TimeOfDay } from '@fishly/content';
import { type HandsProblem, timeOfDay } from '@fishly/shared';
import { ListPanel } from '../ui/ListPanel';
import { PALETTE } from '../ui/palette';
import { dialPicture } from './pictures';
import type { WorksState } from './state';

export const HANDS_PROBLEMS: Readonly<Record<HandsProblem, string>> = {
  away: 'Stand closer to the wheel.',
  lost: 'It has no hands to set.',
};

const PARTS: Readonly<Record<TimeOfDay, string>> = {
  dawn: 'dawn',
  day: 'day',
  dusk: 'dusk',
  night: 'night',
};

export const hourWords = (hour: number): string =>
  `${String(Math.floor(hour)).padStart(2, '0')}:00, ${PARTS[timeOfDay(hour)]}`;

/**
 * The setting wheel of Stopclock. Each turn moves the hands on the great face
 * and the sky over it at once, for the player to see; the room is asked only
 * when they leave it there.
 */
export class HandsPanel extends ListPanel {
  constructor(
    private readonly state: WorksState,
    /** The hour on the room's clock. */
    private readonly now: () => number,
    private readonly set: (hour: number | null) => void,
    private readonly turned: () => void,
  ) {
    super('hands');
  }

  protected override get page(): string {
    return 'hands';
  }

  protected override get purse(): number {
    return 0;
  }

  open(): void {
    this.state.trying = this.state.hands ?? Math.floor(this.now());
    this.show();
  }

  override close(): void {
    this.state.trying = undefined;
    super.close();
  }

  private turn(by: number): void {
    const from = this.state.trying ?? Math.floor(this.now());
    this.state.trying = (((from + by) % 24) + 24) % 24;
    this.turned();
    this.render();
  }

  private leave(hour: number | null): void {
    this.set(hour);
    // The hands stay where they were left until the room answers.
    this.state.hands = hour;
    this.close();
  }

  protected override draw(): void {
    const { state } = this;
    const hour = state.trying ?? Math.floor(this.now());
    const dial = this.iconPicture(dialPicture(hour), PALETTE);
    const face = document.createElement('div');
    face.className = 'dial';
    const back = this.button('Back', () => this.turn(-1));
    back.setAttribute('aria-label', 'An hour back');
    const on = this.button('On', () => this.turn(1));
    on.setAttribute('aria-label', 'An hour on');
    face.append(back, ...(dial ? [dial] : []), on);
    this.panel.append(
      this.heading('The setting wheel'),
      this.text(
        'Here, and for you alone, it is whatever hour you leave it at. Its fish come for that too, though not as gladly as for the real one.',
        'hint',
      ),
      face,
      this.text(hourWords(hour), 'summary'),
    );
    if (this.note) this.panel.append(this.text(this.note, 'warning'));
    const go = this.button('Stop it here', () => this.leave(hour));
    go.className = 'go';
    go.disabled = state.hands === hour;
    const run = this.button('With the sun', () => this.leave(null));
    run.disabled = state.hands === null;
    this.panel.append(
      this.actions(
        this.button('Close', () => this.close()),
        run,
        go,
      ),
    );
  }
}
