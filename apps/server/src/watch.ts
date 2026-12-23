import { type ChildProcess, spawn } from 'node:child_process';
import { readdirSync, statSync, watch } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Runs the development game server, and starts it again when its code changes.
 *
 * Node has `--watch` for this. On Windows it also starts the server again when
 * a file has only been read, for the system reports the new time of reading as
 * a change. Any search through the code then dropped everyone from the room.
 * This goes by when a file was last written. It also asks the old server to
 * stop and waits for it, so that what players did is saved.
 */
const MAIN = fileURLToPath(new URL('./main.ts', import.meta.url));
const ROOT = fileURLToPath(new URL('../../../', import.meta.url));
const FOLDERS = ['apps/server/src', 'packages/content/src', 'packages/shared/src'];

/** Milliseconds without a further change before the server starts again. */
const SETTLE_MS = 200;
/** The longest the old server may take over its last writes. */
const MOST_STOPPING_MS = 8000;

/** Tests are no part of the server. */
const isCode = (file: string): boolean => /\.(ts|json)$/.test(file) && !file.endsWith('.test.ts');

/** When a file was last written, or nothing if it is gone. */
function writtenAt(path: string): number | undefined {
  try {
    return statSync(path).mtimeMs;
  } catch {
    return undefined;
  }
}

const written = new Map<string, number | undefined>();
let server: ChildProcess | undefined;
let settling: NodeJS.Timeout | undefined;
let starting: Promise<void> = Promise.resolve();

function start(): void {
  const child = spawn(process.execPath, [MAIN], {
    stdio: ['inherit', 'inherit', 'inherit', 'ipc'],
  });
  server = child;
  child.on('exit', () => {
    if (server !== child) return;
    server = undefined;
    console.log('The game server has stopped. It starts again at the next change.');
  });
}

/** Asks the server to finish and go, and waits until it has. */
async function stop(): Promise<void> {
  const child = server;
  server = undefined;
  if (!child) return;
  await new Promise<void>((resolve) => {
    const late = setTimeout(() => child.kill(), MOST_STOPPING_MS);
    child.on('exit', () => {
      clearTimeout(late);
      resolve();
    });
    if (child.connected) child.send('stop');
    else child.kill();
  });
}

for (const folder of FOLDERS) {
  const whole = join(ROOT, folder);
  for (const file of readdirSync(whole, { recursive: true, encoding: 'utf8' })) {
    if (isCode(file)) written.set(join(whole, file), writtenAt(join(whole, file)));
  }
  watch(whole, { recursive: true }, (_event, file) => {
    if (!file || !isCode(file)) return;
    const path = join(whole, file);
    const now = writtenAt(path);
    if (now === written.get(path)) return;
    written.set(path, now);
    clearTimeout(settling);
    settling = setTimeout(() => {
      console.log(`Changed: ${relative(ROOT, path)}. Starting the game server again.`);
      starting = starting.then(stop).then(start);
    }, SETTLE_MS);
  });
}

process.on('exit', () => server?.kill());
for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.on(signal, () => void stop().then(() => process.exit(0)));
}
start();
