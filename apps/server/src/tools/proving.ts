import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

/**
 * Development only: puts the proving ground (`packages/content/src/places/provingGround.ts`)
 * in the sea when `FISHLY_PROVING=1` is set, in `apps/server/.env` or before
 * `pnpm dev`. The page reads the same line. `main.ts` brings this in before
 * anything else, as it has to be known when the game data is first read.
 */
const ENV_FILE = fileURLToPath(new URL('../../.env', import.meta.url));
if (existsSync(ENV_FILE)) process.loadEnvFile(ENV_FILE);
if (process.env.FISHLY_PROVING === '1') globalThis.__FISHLY_PROVING__ = true;
