import { levelLine } from '@fishly/content';
import { bannerTop } from './lowStack';
import { rate } from './rarity';

/** Seconds the banner stays, from dropping in to leaving. Its styles step through the same time. */
export const BANNER_SECONDS = 3.2;
/** So many things are named; of more, how many there are. On a phone each takes two rows. */
const NAMED = 5;

/** The lines of a level: what it opened, without filling the screen after many levels at once. */
export function openedLines(opened: readonly string[]): string[] {
  const named = opened.length > NAMED + 1 ? opened.slice(0, NAMED) : opened;
  const more = opened.length - named.length;
  return [...named.map((words) => `Opened: ${words}`), ...(more > 0 ? [`And ${more} more`] : [])];
}

/**
 * The banner for a moment worth naming: a new level and what it opened, or a
 * finished page of the book. It sits at the top, under the player panel, for
 * about three seconds, and nothing stops while it shows. A level that opens
 * nothing is still marked. A banner that comes while another shows waits for
 * it to go.
 */
export class LevelBanner {
  private readonly heading = document.createElement('div');
  private readonly level = document.createElement('div');
  private readonly opened = document.createElement('div');
  private hideAt = 0;
  private timer: ReturnType<typeof setTimeout> | undefined;
  private readonly waiting: (() => void)[] = [];

  /** `below` gives where the player panel ends, in CSS pixels from the top, to sit under it. */
  constructor(
    private readonly element: HTMLElement,
    private readonly below: () => number = () => 0,
  ) {
    this.heading.className = 'banner-heading';
    this.heading.textContent = 'New level';
    this.level.className = 'banner-level';
    this.opened.className = 'banner-opened';
    element.append(this.heading, this.level, this.opened);
    element.hidden = true;
  }

  get visible(): boolean {
    return !this.element.hidden;
  }

  /** What the banner says now, for tests and the readout. */
  get text(): string {
    return this.element.hidden ? '' : (this.element.textContent ?? '');
  }

  /** Shows the banner for `level`, listing what it opened. */
  show(level: number, opened: readonly string[], shown?: () => void): void {
    this.announce(
      'New level',
      `Level ${level}`,
      opened.length > 0 ? openedLines(opened) : [levelLine(level)],
      shown,
    );
  }

  /**
   * Shows a heading, a title and lines under them, now or after the banner
   * showing. `shown` runs when it appears, for its sound. `tier` gives the title the
   * colour and the mark of what it names.
   */
  announce(
    heading: string,
    title: string,
    lines: readonly string[],
    shown?: () => void,
    tier?: string,
  ): void {
    if (this.visible) {
      this.waiting.push(() => this.announce(heading, title, lines, shown, tier));
      return;
    }
    this.heading.textContent = heading;
    this.level.textContent = title;
    rate(this.level, tier);
    this.opened.textContent = lines.join('\n');
    shown?.();
    this.element.hidden = false;
    // As it is measured: high enough up for its foot to be seen, however large the letters are.
    const top = bannerTop(Math.round(this.below()) + 8, this.element.offsetHeight, innerHeight);
    this.element.style.top = `${top}px`;
    // Start the stepped entrance again, even if a banner is still showing.
    this.element.classList.remove('showing');
    void this.element.offsetWidth;
    this.element.classList.add('showing');
    this.hideAt = performance.now() + BANNER_SECONDS * 1000;
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.hideIfDue(), BANNER_SECONDS * 1000);
  }

  hide(): void {
    clearTimeout(this.timer);
    this.element.hidden = true;
    this.element.classList.remove('showing');
    this.waiting.shift()?.();
  }

  private hideIfDue(): void {
    if (performance.now() + 20 >= this.hideAt) this.hide();
  }
}
