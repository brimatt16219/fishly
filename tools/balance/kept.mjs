// Keeps what `playAll` has worked out from one run to the next, in `tools/balance/.kept/`.
//
// Most changes that `pnpm economy` is run for are to a price or a prize, and then not one
// fight goes another way: playing them all again took most of its minutes. A result is kept
// under the rules it came from: all of the game data that a cast can read, what was worn, and the text of
// every file that decides one. Change a fish, a rod, a rule or the reel and nothing kept fits
// any more, so it is played anew. `KEPT=no pnpm economy` plays everything in any case.

import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { CONTENT, SEASONS } from '../../packages/content/src/secret.ts';
import { playAll } from './play.mjs';

const FOLDER = new URL('./.kept/', import.meta.url);
const SHARED = new URL('../../packages/shared/src/', import.meta.url);
/** Of the game data, what no cast and no fight looks at. An enchant comes with the job that wears it. */
const APART = new Set([
  'enchants',
  'quests',
  'puzzles',
  'answers',
  'requests',
  'levels',
  'townsfolk',
  'hidden',
]);

/** And of the files: what quests and levels are, and the list of what the package gives out. */
const FREE = new Set(['quests.ts', 'findings.ts', 'index.ts']);

const rules = (() => {
  const hash = createHash('sha256');
  const parts = Object.entries(CONTENT).filter(([name]) => !APART.has(name));
  hash.update(JSON.stringify([parts, SEASONS]));
  const shared = readdirSync(SHARED)
    .filter((name) => name.endsWith('.ts') && !name.endsWith('.test.ts') && !FREE.has(name))
    .sort()
    .map((name) => new URL(name, SHARED));
  const own = ['play.mjs', 'fights.mjs'].map((name) => new URL(name, import.meta.url));
  for (const file of [...shared, ...own]) hash.update(readFileSync(file));
  hash.update(String(process.env.SEEDS ?? 0));
  return hash.digest('hex').slice(0, 16);
})();
const file = new URL(`${rules}.json`, FOLDER);
const isKeeping = process.env.KEPT !== 'no';
const kept = new Map(
  isKeeping && existsSync(file) ? Object.entries(JSON.parse(readFileSync(file, 'utf8'))) : [],
);

let isNew = false;
let writtenAt = Date.now();
/** It is some megabytes, so it is written as the script ends, and once a minute before that. */
function write() {
  if (!isKeeping || !isNew) return;
  mkdirSync(FOLDER, { recursive: true });
  // What was kept under other rules is of no use again.
  for (const name of readdirSync(FOLDER)) {
    if (name !== `${rules}.json`) rmSync(new URL(name, FOLDER));
  }
  writeFileSync(file, JSON.stringify(Object.fromEntries(kept)));
  isNew = false;
  writtenAt = Date.now();
}
process.on('exit', write);

const keyOf = (job, sure) =>
  createHash('sha256')
    .update(JSON.stringify([job, sure]))
    .digest('hex')
    .slice(0, 20);

/** Something else worked out of the same rules, by a name that says all that it hangs on. */
export function keep(name, work) {
  const key = `own ${name}`;
  if (!kept.has(key)) {
    kept.set(key, work());
    isNew = true;
  }
  return kept.get(key);
}

/** As `playAll`, for what is not kept yet. */
export async function playKept(jobs, sure) {
  const keys = jobs.map((job) => keyOf(job, sure));
  const left = jobs.map((_, i) => i).filter((i) => !kept.has(keys[i]));
  if (left.length > 0) {
    const played = await playAll(
      left.map((i) => jobs[i]),
      sure,
    );
    left.forEach((i, at) => {
      const one = played[at];
      kept.set(keys[i], one ? { ...one, chances: [...one.chances] } : null);
    });
    isNew = true;
    if (Date.now() - writtenAt > 60_000) write();
  }
  return keys.map((key) => {
    const one = kept.get(key);
    return one ? { ...one, chances: new Map(one.chances) } : undefined;
  });
}
