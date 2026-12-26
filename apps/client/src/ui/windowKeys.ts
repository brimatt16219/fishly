/**
 * What every window does with the keyboard: Tab goes round inside it, arrows
 * go from tab to tab and roll a page with nothing on it to choose, and
 * whatever had the keys keeps them when the page is drawn again.
 */

const PRESSABLE = 'button, input, textarea, select, a[href], [tabindex]';

/** Everything Tab stops at, in order. */
const stops = (panel: HTMLElement): HTMLElement[] =>
  [...panel.querySelectorAll<HTMLElement>(PRESSABLE)].filter(
    (one) => one.tabIndex >= 0 && !one.matches(':disabled') && one.getClientRects().length > 0,
  );

/** Which of `count` stops is next, round and round. `at` is -1 while none has the keys. */
export function nextStop(at: number, count: number, back: boolean): number {
  if (count === 0) return -1;
  if (at < 0) return back ? count - 1 : 0;
  return (at + (back ? -1 : 1) + count) % count;
}

/** How far a key rolls a page that is `tall` high and shows `seen` of it, or nothing for another key. */
export function rollBy(key: string, seen: number, tall: number): number | undefined {
  const page = Math.max(20, seen - 30);
  switch (key) {
    case 'ArrowDown':
      return 40;
    case 'ArrowUp':
      return -40;
    case 'PageDown':
      return page;
    case 'PageUp':
      return -page;
    case 'Home':
      return -tall;
    case 'End':
      return tall;
    default:
      return undefined;
  }
}

/** Does what a key means in any window. Says whether it was for that. */
export function windowKey(event: KeyboardEvent, panel: HTMLElement, rolls: HTMLElement): boolean {
  const { key, target } = event;
  if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return false;
  const on = target instanceof HTMLElement ? target : panel;
  if (key === 'Tab') {
    const all = stops(panel);
    const next = all[nextStop(all.indexOf(on), all.length, event.shiftKey)];
    if (!next) return false;
    event.preventDefault();
    next.focus();
    return true;
  }
  if (on.getAttribute('role') === 'tab' && (key === 'ArrowLeft' || key === 'ArrowRight')) {
    const tabs = [...(on.parentElement?.querySelectorAll<HTMLElement>('[role="tab"]') ?? [])];
    event.preventDefault();
    const next = tabs[nextStop(tabs.indexOf(on), tabs.length, key === 'ArrowLeft')];
    next?.focus();
    // Turning the page draws the tabs again, and `Held` gives the keys to the same one.
    next?.click();
    return true;
  }
  // Fields, cells and sliders have a use of their own for these.
  if (on.matches('input, textarea, select, [role="slider"], .thing-cell')) return false;
  const by = rollBy(key, rolls.clientHeight, rolls.scrollHeight);
  if (by === undefined || rolls.scrollHeight <= rolls.clientHeight) return false;
  event.preventDefault();
  rolls.scrollTop += by;
  return true;
}

/** What a button is called, with the row of choices it is in: `Trades with: Nobody`. */
function nameOf(one: Element): string {
  const own = one.getAttribute('aria-label') ?? one.textContent ?? '';
  const row = one.parentElement?.closest('[role="group"]')?.getAttribute('aria-label');
  return row ? `${row}: ${own}` : own;
}

/** What has the keys in a window that is about to be drawn again. */
export class Held {
  private readonly one: HTMLElement | undefined;
  private readonly name: string = '';
  private readonly isTab: boolean = false;

  constructor(private readonly panel: HTMLElement) {
    const { activeElement } = document;
    if (!(activeElement instanceof HTMLElement) || !panel.contains(activeElement)) return;
    this.one = activeElement;
    this.name = nameOf(activeElement);
    this.isTab = activeElement.getAttribute('role') === 'tab';
  }

  /** Gives them back: to the same thing, to one of the same name, or to the window itself. */
  giveBack(): void {
    const { one, panel } = this;
    if (!one || panel.contains(document.activeElement)) return;
    const same = panel.contains(one)
      ? one
      : this.isTab
        ? panel.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]')
        : stops(panel).find((other) => nameOf(other) === this.name);
    (same ?? panel).focus({ preventScroll: true });
  }
}
