import { setFrames } from '../ui/frames';
import { loadInterfaceFont, setTextSizes } from '../ui/interfaceFont';
import '../social/social.css';
import { measure } from './measure';
import { PLAYERS } from './players';
import { makeWindows, type Opening, speakers } from './windows';

/**
 * Every window of the game by itself, with made-up players and no game
 * server: `/windows.html?who=old&text=1` on a development server. The script
 * `tools/windows.mjs` goes through them all by way of `window.tour`, and
 * fails when one changes its size or a row stands out of line.
 */
const asked = new URLSearchParams(window.location.search);

/** The game's own style sheet stands in its page, so it is read from there. */
async function borrowStyle(): Promise<void> {
  const text = await (await fetch('/index.html')).text();
  const style = document.createElement('style');
  style.textContent = /<style>([\s\S]*?)<\/style>/.exec(text)?.[1] ?? '';
  // First, as in the game, where the sheets of single modules come after it.
  document.head.prepend(style);
}

const openings = new Map<string, Opening>();
const screens = (): HTMLElement[] => [...document.querySelectorAll<HTMLElement>('.screen')];
const shown = (): HTMLElement | undefined => screens().find((element) => !element.hidden);
const tabsOf = (): HTMLElement[] => [
  ...(shown()?.querySelectorAll<HTMLElement>('[role="tab"]') ?? []),
];
const wordsOf = (element: Element | undefined): string =>
  element?.getAttribute('aria-label') ?? element?.textContent ?? '';

const tour = {
  names: [] as string[],
  /** Opens one, with nothing else open, and says how many tabs it has. */
  open(name: string): number {
    for (const element of screens()) element.hidden = true;
    openings.get(name)?.open();
    return tabsOf().length;
  },
  /** Presses a tab by its number, and gives its name. */
  tab(at: number): string {
    tabsOf()[at]?.click();
    return wordsOf(tabsOf()[at]);
  },
  presses: (name: string): readonly string[] => openings.get(name)?.presses ?? [],
  /** Presses the first button whose words begin so. */
  press(words: string): boolean {
    const buttons = [...(shown()?.querySelectorAll('button') ?? [])];
    const button = buttons.find((one) => !one.disabled && wordsOf(one).startsWith(words));
    button?.click();
    return button !== undefined;
  },
  /** How many cells the open page has. */
  cells: (): number => shown()?.querySelectorAll('.split .thing-cell').length ?? 0,
  /** Chooses one of them by its number, and brings it into sight. */
  cell(at: number): void {
    const cell = shown()?.querySelectorAll<HTMLElement>('.split .thing-cell')[at];
    cell?.click();
    cell?.scrollIntoView({ block: 'nearest' });
  },
  /** Presses the words of the first row, which shows the whole of it. */
  read(): boolean {
    const words = shown()?.querySelector<HTMLElement>('.item > button.words:not(:disabled)');
    words?.click();
    return words != null && shown()?.querySelector('.whole') !== null;
  },
  /** Has the room answer with more than there is room for. */
  say(): boolean {
    const screen = shown();
    const speaker = screen && speakers.get(screen);
    speaker?.say(
      'Not enough coins for that. Come back with more of them, and bring your friends along, if you have any.',
    );
    return speaker !== undefined;
  },
  measure: () => measure(shown()),
};

await borrowStyle();
const root = document.documentElement;
setTextSizes(root, window.devicePixelRatio, Number(asked.get('text') ?? 1));
setFrames(root, window.devicePixelRatio);
await loadInterfaceFont();
document.body.classList.toggle('touch', window.innerWidth < window.innerHeight);
for (const one of makeWindows(PLAYERS[asked.get('who') === 'new' ? 'new' : 'old']())) {
  openings.set(one.name, one);
  tour.names.push(one.name);
}
Object.assign(window, { tour });
const first = asked.get('open');
if (first) tour.open(first);
