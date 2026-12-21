// Builds the game's models with Blender: `pnpm models`.
//
// Blender is found from the BLENDER_PATH environment variable, or in the
// usual places it installs to. The models are written to
// apps/client/public/models; the Blender scene they were built in is saved to
// tools/models/out/models.blend for looking at.

import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(here, 'out');
const logPath = path.join(outDir, 'build.log');
const blendPath = path.join(outDir, 'models.blend');
/** Longest a build may take before it is given up on. */
const LIMIT_MS = 5 * 60 * 1000;

function findBlender() {
  if (process.env.BLENDER_PATH) return process.env.BLENDER_PATH;
  const found = [];
  const programs = process.env.ProgramFiles;
  const foundation = programs && path.join(programs, 'Blender Foundation');
  if (foundation && existsSync(foundation)) {
    for (const folder of readdirSync(foundation).sort().reverse()) {
      found.push(path.join(foundation, folder, 'blender.exe'));
    }
  }
  found.push('/Applications/Blender.app/Contents/MacOS/Blender');
  const installed = found.find((candidate) => existsSync(candidate));
  if (installed) return installed;
  // The Microsoft Store version can only be started through its starter,
  // which is a kind of shortcut that cannot be checked for like a file.
  const apps =
    process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, 'Microsoft', 'WindowsApps');
  if (apps && existsSync(apps) && readdirSync(apps).includes('blender-launcher.exe')) {
    return path.join(apps, 'blender-launcher.exe');
  }
  return 'blender';
}

const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

mkdirSync(outDir, { recursive: true });
rmSync(logPath, { force: true });

const blender = findBlender();
console.log(`Blender: ${blender}`);
const child = spawn(
  blender,
  [
    '--background',
    '--factory-startup',
    '--python',
    path.join(here, 'build.py'),
    '--',
    logPath,
    blendPath,
  ],
  { stdio: 'ignore', cwd: os.tmpdir() },
);
child.on('error', (error) => {
  console.error(`Could not start Blender: ${error.message}`);
  console.error('Install Blender 5.1 or newer, or set BLENDER_PATH to its program file.');
  process.exit(1);
});

// The Store version's starter returns at once, so the log says when it is done.
const started = Date.now();
let log = '';
while (Date.now() - started < LIMIT_MS) {
  await sleep(250);
  log = existsSync(logPath) ? readFileSync(logPath, 'utf8') : '';
  if (/^(DONE|FAILED)$/m.test(log)) break;
}
console.log(log.trimEnd());
if (!/^DONE$/m.test(log)) {
  if (!/^FAILED$/m.test(log)) console.error('Blender did not finish in time.');
  process.exit(1);
}
// The ground each model covers, for the walk map in the game data.
await import('./footprints.mjs');
