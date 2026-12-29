// Opens every window of the game on every tab, in Chrome, at the sizes of a phone
// and a computer, with a poor and a rich player, and fails when one changes its
// size, when its head, tabs, list or foot move, or when a row stands out of line.
//
//   node tools/windows.mjs                    all of it
//   node tools/windows.mjs bag book           only these
//   node tools/windows.mjs --shots <folder>   and keeps a picture of each page
//   node tools/windows.mjs --large            at the largest text as well
//
// It needs Chrome (its path in CHROME, if it is in no usual place) and starts a
// page server of its own on port 5198. No game server is needed: the page
// `apps/client/windows.html` fills the windows with made-up players.

import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const PORT = 5198;
const client = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'apps', 'client');
const args = process.argv.slice(2);
const shotsAt = args.indexOf('--shots');
const shots = shotsAt < 0 ? undefined : args.splice(shotsAt, 2)[1];
const isLarge = args.includes('--large');
const only = args.filter((one) => !one.startsWith('--'));
if (shots) mkdirSync(shots, { recursive: true });

const CHROMES = [
  process.env.CHROME,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/usr/bin/google-chrome',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
];
const chrome = CHROMES.find((one) => one && existsSync(one));
if (!chrome) throw new Error('No Chrome found. Put its path in CHROME');

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
async function until(what, seconds, words) {
  const end = Date.now() + seconds * 1000;
  for (;;) {
    const got = await Promise.resolve()
      .then(what)
      .catch(() => undefined);
    if (got) return got;
    if (Date.now() > end) throw new Error(words);
    await wait(150);
  }
}

const profile = mkdtempSync(path.join(tmpdir(), 'fishly-windows-'));
// It watches no files, so that nothing written meanwhile loads the page afresh.
process.env.FISHLY_PAGE_PORT = String(PORT);
const vite = path.join(client, 'node_modules', 'vite', 'dist', 'node', 'index.js');
const { createServer } = await import(pathToFileURL(vite).href);
const server = await createServer({
  root: client,
  logLevel: 'error',
  server: { port: PORT, strictPort: true, watch: null, hmr: false },
});
await server.listen();
const browser = spawn(
  chrome,
  [
    '--headless=new',
    '--remote-debugging-port=0',
    `--user-data-dir=${profile}`,
    '--no-first-run',
    '--disable-gpu',
    'about:blank',
  ],
  { stdio: 'ignore' },
);

/** A page of the browser, spoken to over its debugging socket. */
async function openPage() {
  const file = path.join(profile, 'DevToolsActivePort');
  const [port] = await until(
    () => existsSync(file) && readFileSync(file, 'utf8').split('\n'),
    30,
    'Chrome did not start',
  );
  const pages = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
  const socket = new WebSocket(pages.find(({ type }) => type === 'page').webSocketDebuggerUrl);
  await new Promise((resolve) => socket.addEventListener('open', resolve, { once: true }));
  let count = 0;
  const waiting = new Map();
  socket.addEventListener('message', ({ data }) => {
    const { id, result, error } = JSON.parse(data);
    const { resolve, reject } = waiting.get(id) ?? {};
    waiting.delete(id);
    if (error) reject?.(new Error(error.message));
    else resolve?.(result);
  });
  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      count++;
      waiting.set(count, { resolve, reject });
      socket.send(JSON.stringify({ id: count, method, params }));
    });
  const run = async (expression) => {
    const { result, exceptionDetails } = await send('Runtime.evaluate', {
      expression,
      awaitPromise: true,
      returnByValue: true,
    });
    if (exceptionDetails) {
      throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
    }
    return result.value;
  };
  return { send, run };
}

const SIZES = [
  { name: 'phone', width: 390, height: 844, ratio: 2 },
  { name: 'desktop', width: 1280, height: 800, ratio: 1 },
];
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const told = (box) => (box ? `${box.x},${box.y} ${box.w}x${box.h}` : 'none');

/** What is wrong with the pages of one window, held against each other. */
function faultsOf(pages) {
  const faults = [];
  const [first] = pages;
  // A page with no buttons along its foot gives their room to the list, so it is held against its like.
  const like = (is) => pages.find((page) => Boolean(page.is.foot) === Boolean(is.foot)).is;
  for (const { name, is } of pages) {
    // Somebody has to be chosen there: an X would leave the player with nothing.
    if (is.cross && name.startsWith('characters')) faults.push(`${name}: it can be shut by an X`);
    if (is.cross && Math.min(is.cross.w, is.cross.h) < 44) {
      faults.push(`${name}: its X is only ${told(is.cross)}`);
    }
    if (!same(is.window, first.is.window)) {
      faults.push(`${name}: the window is ${told(is.window)}, not ${told(first.is.window)}`);
    }
    for (const part of ['head', 'tabs', 'list', 'foot', 'cross']) {
      const [now, then] = [is[part], like(is)[part]];
      if (
        now &&
        then &&
        (now.x !== then.x || now.y !== then.y || now.h !== then.h || now.w !== then.w)
      ) {
        faults.push(`${name}: its ${part} is at ${told(now)}, not ${told(then)}`);
      }
    }
    // The place of the thing chosen is one for the whole window, and the cells beside it are all alike.
    const thing = pages.find((page) => page.is.thing && Boolean(page.is.foot) === Boolean(is.foot))
      ?.is.thing;
    if (is.thing && !same(is.thing, thing)) {
      faults.push(`${name}: its thing is at ${told(is.thing)}, not ${told(thing)}`);
    }
    const sizes = [...new Set(is.cells.map(({ w, h }) => `${w}x${h}`))];
    // The columns of a grid may differ by one pixel, as its width is shared out.
    const wide = is.cells.map(({ w }) => w);
    if (sizes.length > 0 && Math.max(...wide) - Math.min(...wide) > 1) {
      faults.push(`${name}: cells of ${sizes.join(', ')}`);
    }
    if (new Set(is.cells.map(({ h }) => h)).size > 1) {
      faults.push(`${name}: cells of ${sizes.join(', ')}`);
    }
    // Another cell chosen moves nothing on its tab.
    const tab = pages.find((page) => name.startsWith(`${page.name} cell `));
    if (tab && !(same(is.grid, tab.is.grid) && same(is.does, tab.is.does))) {
      faults.push(`${name}: its cells or buttons are not where they were`);
    }
    const heights = [...new Set(is.rows.map(({ h }) => h))].sort((a, b) => a - b);
    if (heights.length > 1) faults.push(`${name}: rows ${heights.join(', ')} high`);
    const columns = new Set(
      is.rows.flatMap(({ button }) => (button ? `${button.x} (${button.w} wide)` : [])),
    );
    if (columns.size > 1) {
      faults.push(`${name}: buttons at ${[...columns].slice(0, 6).join(', ')}`);
    }
    for (const words of is.spilt) faults.push(`${name}: runs out in ${words}`);
  }
  return faults;
}

let bad = 0;
let seen = 0;
/** Every size a window takes, to tell how many there are. */
const sizes = new Map();
try {
  const page = await openPage();
  await page.send('Page.enable');
  await until(async () => (await fetch(`http://localhost:${PORT}/windows.html`)).ok, 60, 'No page');
  for (const size of SIZES) {
    await page.send('Emulation.setDeviceMetricsOverride', {
      width: size.width,
      height: size.height,
      deviceScaleFactor: size.ratio,
      mobile: size.name === 'phone',
    });
    for (const text of isLarge ? [1, 3] : [1]) {
      for (const who of ['new', 'old']) {
        const url = `http://localhost:${PORT}/windows.html?who=${who}&text=${text}&at=${size.name}`;
        await page.send('Page.navigate', { url });
        await until(
          () => page.run(`location.href === ${JSON.stringify(url)} && Boolean(window.tour)`),
          120,
          `${url} did not load`,
        );
        const names = await page.run('tour.names');
        for (const name of names.filter((one) => only.length === 0 || only.includes(one))) {
          const pages = [];
          const look = async (at) => {
            await page.run(
              'new Promise((done) => requestAnimationFrame(() => setTimeout(done, 30)))',
            );
            const is = await page.run('tour.measure()');
            if (!is) return;
            pages.push({ name: at, is });
            seen++;
            if (!shots) return;
            const { data } = await page.send('Page.captureScreenshot', { format: 'png' });
            const file = `${size.name}-${text}-${who}-${name}-${at}`.replace(/[^a-z0-9-]+/gi, '_');
            writeFileSync(path.join(shots, `${file}.png`), Buffer.from(data, 'base64'));
          };
          const quoted = JSON.stringify(name);
          /** Chooses the second cell of a page, one in the middle and the last. */
          const lookAtCells = async (at) => {
            const cells = await page.run('tour.cells()');
            for (const i of new Set([1, cells >> 1, cells - 1])) {
              if (i < 1 || i >= cells) continue;
              await page.run(`tour.cell(${i})`);
              await look(`${at} cell ${i + 1}`);
            }
          };
          const count = await page.run(`tour.open(${quoted})`);
          await look('first');
          if (count === 0) await lookAtCells('first');
          for (let i = 0; i < count; i++) {
            const tab = await page.run(`tour.tab(${i})`);
            await look(tab);
            await lookAtCells(tab);
          }
          // The room answers, and the whole of a row is read: nothing may move for either.
          if (await page.run('tour.say()')) await look('news');
          if (await page.run(`tour.open(${quoted}), tour.read()`)) await look('whole');
          for (const words of await page.run(`tour.presses(${quoted})`)) {
            await page.run(`tour.open(${quoted})`);
            if (await page.run(`tour.press(${JSON.stringify(words)})`)) await look(words);
          }
          if (pages.length === 0) continue;
          const { w, h } = pages[0].is.window;
          const key = `${size.name} ${w}x${h}`;
          sizes.set(key, new Set([...(sizes.get(key) ?? []), name]));
          const faults = faultsOf(pages);
          bad += faults.length;
          if (faults.length === 0) continue;
          console.log(`\n${name} (${size.name}, ${who} player, text ${text})`);
          for (const fault of faults) console.log(`  ${fault}`);
        }
      }
    }
  }
} finally {
  browser.kill();
  await server.close();
  await wait(500);
  try {
    rmSync(profile, { recursive: true, force: true });
  } catch {
    // Chrome on Windows may hold a file for a moment longer. It is only a temporary folder.
  }
}
console.log(`\n${seen} pages looked at, ${bad} faults. The sizes that windows have:`);
for (const [size, names] of sizes) console.log(`  ${size}: ${[...names].join(', ')}`);
process.exit(bad > 0 ? 1 : 0);
