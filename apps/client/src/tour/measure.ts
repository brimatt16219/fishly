/** Where something lies on the screen, in whole CSS pixels. */
export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** What a window looks like at one moment, in numbers. */
export interface Measured {
  window: Box;
  head?: Box | undefined;
  tabs?: Box | undefined;
  list?: Box | undefined;
  foot?: Box | undefined;
  /** The X that shuts it, or nothing where a button must be pressed. */
  cross?: Box | undefined;
  /** The rows of its list, and the last button of each that has one. */
  rows: { name: string; h: number; button?: { x: number; w: number } | undefined }[];
  /** The cells of a page that has them, how large each is, and the parts round them. */
  cells: { w: number; h: number }[];
  grid?: Box | undefined;
  thing?: Box | undefined;
  /** Where the buttons of the thing chosen stand. */
  does?: Box | undefined;
  /** Words that run out of the box they are in. */
  spilt: string[];
}

const boxOf = (element: Element | null | undefined): Box | undefined => {
  if (!element) return undefined;
  const { x, y, width, height } = element.getBoundingClientRect();
  return { x: Math.round(x), y: Math.round(y), w: Math.round(width), h: Math.round(height) };
};

/** The same, or nothing for what is put away. */
const shownBox = (element: Element | null | undefined): Box | undefined => {
  const box = boxOf(element);
  return box && box.w > 0 ? box : undefined;
};

const lastOf = <T>(all: ArrayLike<T>): T | undefined => all[all.length - 1];

/** Whether the words in an element need more room than it has, with nothing to say that there is more. */
function spills(element: HTMLElement): boolean {
  const style = getComputedStyle(element);
  if (style.textOverflow === 'ellipsis' || style.webkitLineClamp !== 'none') return false;
  const { scrollWidth, clientWidth, scrollHeight, clientHeight } = element;
  if (scrollWidth > clientWidth + 1) return true;
  return !/auto|scroll/.test(style.overflowY) && scrollHeight > clientHeight + 2;
}

export function measure(screen: HTMLElement | undefined): Measured | undefined {
  const panel = screen?.querySelector<HTMLElement>('.panel');
  const window = boxOf(panel);
  if (!panel || !window) return undefined;
  const rows = [...panel.querySelectorAll('.item')].map((row) => {
    const button = boxOf(lastOf(row.querySelectorAll('button:not(.words)')));
    return {
      name: row.querySelector('.name')?.textContent ?? '',
      h: boxOf(row)?.h ?? 0,
      button: button && { x: button.x, w: button.w },
    };
  });
  const cells = [...panel.querySelectorAll('.split .cell')].flatMap((cell) => {
    const box = boxOf(cell);
    return box ? { w: box.w, h: box.h } : [];
  });
  const worded = panel.querySelectorAll<HTMLElement>(
    'button, h1, .top, .tabs, .actions, .words, .thing-cell > .foot',
  );
  return {
    window,
    head: boxOf(panel.querySelector('.top') ?? panel.querySelector('h1')),
    tabs: boxOf(panel.querySelector('[role="tablist"]')),
    list: boxOf(panel.querySelector('.list, .rows, .fish-grid')),
    foot: shownBox(lastOf(panel.querySelectorAll('.actions'))),
    cross: shownBox(panel.querySelector('.cross')),
    rows,
    cells,
    grid: boxOf(panel.querySelector('.split > .grid')),
    thing: boxOf(panel.querySelector('.split > .thing')),
    does: boxOf(panel.querySelector('.split > .thing > .does')),
    spilt: [...worded]
      .filter(spills)
      .map((one) => `${one.className || one.tagName}: ${one.textContent?.slice(0, 40)}`),
  };
}
