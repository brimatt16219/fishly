// Runs `pnpm dev` of a second copy of the repository, such as a git worktree,
// beside this one: `node tools/dev-slot.mjs 1` serves the page on 5181 and the
// game server on 2581. The copy's folder is the one line in
// `.claude/worktrees/slot-1`.

import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const slot = Number(process.argv[2]);
if (!(slot >= 1 && slot <= 9)) throw new Error('Give a slot from 1 to 9');
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const folder = readFileSync(path.join(root, '.claude', 'worktrees', `slot-${slot}`), 'utf8').trim();
const run = spawn('pnpm', ['dev'], {
  cwd: folder,
  stdio: 'inherit',
  shell: true,
  env: {
    ...process.env,
    PORT: '',
    FISHLY_PAGE_PORT: String(5180 + slot),
    FISHLY_GAME_PORT: String(2580 + slot),
  },
});
run.on('exit', (code) => process.exit(code ?? 0));
