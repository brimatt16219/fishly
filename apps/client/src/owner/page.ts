import { setFrames } from '../ui/frames';
import { loadInterfaceFont, setTextSizes } from '../ui/interfaceFont';
import { el, type Part } from './parts';
import {
  findPage,
  inboxPage,
  jokePage,
  notesPage,
  numbersPage,
  playerPage,
  recordPage,
  type Shell,
  salesPage,
} from './views';

/**
 * The owner's desk (task 4.14): reports, players, notes, numbers and the
 * record. It is served by the game server to the owner alone
 * (`apps/server/src/owner`) and is no part of the game's page: nothing there
 * may import from this folder. It decides nothing; the server checks all of it.
 */

const TABS: readonly [string, string][] = [
  ['inbox', 'Reports'],
  ['players', 'Players'],
  ['notes', 'Notes'],
  ['sales', 'Stalls'],
  ['numbers', 'Numbers'],
  ['joke', 'Joke hour'],
  ['record', 'Record'],
];

const nav = el('nav', 'tabs');
const said = el('p', 'done');
said.setAttribute('role', 'status');
const main = el('main');
document.body.append(el('header', '', nav), said, main);

const shell: Shell = {
  again: (words = '') => void show(words),
  go: (hash) => {
    window.location.hash = hash;
  },
};

let shown = 0;

async function show(words = ''): Promise<void> {
  const [page = '', id = ''] = window.location.hash.slice(1).split('/');
  const open =
    page === 'player' ? 'players' : TABS.some(([name]) => name === page) ? page : 'inbox';
  nav.replaceChildren(
    ...TABS.map(([name, label]) => {
      const tab = el('button', '', label);
      tab.type = 'button';
      tab.setAttribute('aria-pressed', String(name === open));
      tab.addEventListener('click', () => (page === name ? void show() : shell.go(name)));
      return tab;
    }),
  );
  said.textContent = words;
  const turn = ++shown;
  let parts: Part[];
  try {
    if (page === 'player') parts = await playerPage(shell, id);
    else if (open === 'players') parts = await findPage(shell);
    else if (open === 'notes') parts = await notesPage(shell);
    else if (open === 'sales') parts = await salesPage(shell);
    else if (open === 'numbers') parts = await numbersPage(shell);
    else if (open === 'joke') parts = await jokePage(shell);
    else if (open === 'record') parts = await recordPage(shell);
    else parts = await inboxPage(shell);
  } catch (error) {
    parts = [el('p', 'warning', error instanceof Error ? error.message : String(error))];
  }
  // Another page was opened while this one was read.
  if (turn !== shown) return;
  main.replaceChildren(...parts.filter((part): part is Node | string => !!part));
  // The line that was reported, in the middle of the chat round it.
  for (const line of main.querySelectorAll<HTMLElement>('.chat .reported')) {
    const chat = line.parentElement;
    if (chat) chat.scrollTop = line.offsetTop - chat.offsetTop - chat.clientHeight / 2;
  }
}

const sizes = (): void => {
  const root = document.documentElement;
  setTextSizes(root, window.devicePixelRatio);
  setFrames(root, window.devicePixelRatio);
};
sizes();
window.addEventListener('resize', sizes);
window.addEventListener('hashchange', () => {
  window.scrollTo(0, 0);
  void show();
});
// A deed that fails says why where the last one said that it was done.
window.addEventListener('unhandledrejection', (event) => {
  said.textContent = event.reason instanceof Error ? event.reason.message : String(event.reason);
  event.preventDefault();
});
void loadInterfaceFont().then(() => show());
