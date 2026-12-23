/** Small pieces the owner's page is built from. Whatever players wrote is only ever set as text. */

export type Part = Node | string | undefined | false;

export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className = '',
  ...parts: Part[]
): HTMLElementTagNameMap[K] {
  const element = document.createElement(tag);
  if (className) element.className = className;
  element.append(...parts.filter((part): part is Node | string => !!part));
  return element;
}

/** A button that rests while what it does is under way. */
export function button(label: string, press: () => unknown, className = ''): HTMLButtonElement {
  const element = el('button', className, label);
  element.type = 'button';
  element.addEventListener('click', () => {
    element.disabled = true;
    void Promise.resolve(press()).finally(() => {
      element.disabled = false;
    });
  });
  return element;
}

/** How long a button waits to be pressed for the second time. */
const SURE_MS = 5000;

/** A button for what one press by mistake should not do: it asks once more. */
export function twice(label: string, press: () => unknown): HTMLButtonElement {
  let sure = false;
  const element = button(label, () => {
    if (sure) return press();
    sure = true;
    element.textContent = `${label}: press again`;
    setTimeout(() => {
      sure = false;
      element.textContent = label;
    }, SURE_MS);
    return undefined;
  });
  return element;
}

/** Several to choose one from. */
export function tabs<T>(
  label: string,
  choices: readonly (readonly [T, string])[],
  now: T,
  pick: (value: T) => void,
): HTMLElement {
  const group = el('div', 'tabs');
  group.setAttribute('role', 'group');
  group.setAttribute('aria-label', label);
  for (const [value, words] of choices) {
    const one = el('button', '', words);
    one.type = 'button';
    one.setAttribute('aria-pressed', String(value === now));
    one.addEventListener('click', () => pick(value));
    group.append(one);
  }
  return group;
}

const MINUTE = 60_000;

/** How long ago, in the largest unit that fits. */
export function ago(at: number, now = Date.now()): string {
  const minutes = Math.max(0, Math.round((now - at) / MINUTE));
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes} min ago`;
  if (minutes < 48 * 60) return `${Math.round(minutes / 60)} h ago`;
  return `${Math.round(minutes / 60 / 24)} days ago`;
}

export const moment = (at: number): string =>
  new Date(at).toLocaleString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });

export const number = (value: number): string => value.toLocaleString('en-GB');

export const plural = (count: number, one: string, many: string): string =>
  `${number(count)} ${count === 1 ? one : many}`;

/** Hours as people say them. */
export function long(hours: number): string {
  return hours % 24 === 0 ? plural(hours / 24, 'day', 'days') : plural(hours, 'hour', 'hours');
}
