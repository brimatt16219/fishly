import {
  appendFileSync,
  existsSync,
  readdirSync,
  readFileSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { join, resolve } from 'node:path';
import { gzipSync } from 'node:zlib';
import basicSsl from '@vitejs/plugin-basic-ssl';
import { defineConfig, type Plugin } from 'vite';
import { formatReport, readReport } from './src/debug/benchmark.ts';
import { PACKED } from './src/models/packed.ts';

/** Where the page finds the game server. Must match `GAME_PATH` in src/online/Connection.ts. */
const GAME_PATH = '/game';
/** The game server's port, from apps/server/src/gameServer.ts, and the page's own. A second copy of the repository sets others. */
const GAME_PORT = Number(process.env.FISHLY_GAME_PORT ?? 2567);
const PAGE_PORT = Number(process.env.FISHLY_PAGE_PORT ?? 5173);

/** Where measurements sent by the demo are kept, from the repository's root. */
const RUNS_FILE = 'docs/results-runs.txt';
const MOST_REQUEST_BYTES = 8_000;
const MOST_FILE_BYTES = 400_000;

/**
 * Development only. When the demo finishes measuring, it sends the numbers
 * here and they are added to a text file in the repository, so a phone's
 * results arrive without typing them out. Only numbers and cleaned text are
 * written.
 */
function saveResults(): Plugin {
  const file = resolve(import.meta.dirname, '../..', RUNS_FILE);
  return {
    name: 'fishly-save-results',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/__results', (request, response) => {
        const reply = (status: number, text: string): void => {
          response.statusCode = status;
          response.setHeader('Content-Type', 'text/plain');
          response.end(text);
        };
        if (request.method !== 'POST') {
          reply(405, 'POST only');
          return;
        }
        let body = '';
        let tooLong = false;
        request.setEncoding('utf8');
        request.on('data', (chunk: string) => {
          if (body.length + chunk.length > MOST_REQUEST_BYTES) tooLong = true;
          else body += chunk;
        });
        request.on('end', () => {
          if (tooLong) {
            reply(413, 'Too long');
            return;
          }
          let parsed: unknown;
          try {
            parsed = JSON.parse(body);
          } catch {
            reply(400, 'Not JSON');
            return;
          }
          const report = readReport(parsed);
          if (!report) {
            reply(400, 'Not a report');
            return;
          }
          if (existsSync(file) && statSync(file).size > MOST_FILE_BYTES) {
            reply(507, 'The results file is full');
            return;
          }
          const when = new Date().toISOString().slice(0, 16).replace('T', ' ');
          appendFileSync(file, `Run at ${when} UTC\n${formatReport(report)}\n\n`);
          reply(200, RUNS_FILE);
        });
      });
    },
  };
}

/**
 * Development only: with `FISHLY_PROVING=1` in `apps/server/.env`, or set
 * before `pnpm dev`, the page has the proving ground in its sea, as the game
 * server has (`apps/server/src/tools/proving.ts`).
 */
function provingGround(): Plugin {
  const env = resolve(import.meta.dirname, '../server/.env');
  const isOn =
    process.env.FISHLY_PROVING === '1' ||
    (existsSync(env) && /^FISHLY_PROVING=1\s*$/m.test(readFileSync(env, 'utf8')));
  return {
    name: 'fishly-proving-ground',
    apply: 'serve',
    transformIndexHtml: () =>
      isOn
        ? [
            {
              tag: 'script',
              children: 'globalThis.__FISHLY_PROVING__ = true;',
              injectTo: 'head-prepend',
            },
          ]
        : [],
  };
}

/** Puts a packed copy beside every model file of a finished build (`src/models/packed.ts`). */
function packModels(): Plugin {
  let models = '';
  return {
    name: 'fishly-pack-models',
    apply: 'build',
    configResolved({ root, build }) {
      models = resolve(root, build.outDir, 'models');
    },
    closeBundle() {
      for (const file of readdirSync(models).filter((name) => name.endsWith('.glb'))) {
        const path = join(models, file);
        writeFileSync(path + PACKED, gzipSync(readFileSync(path), { level: 9 }));
      }
    },
  };
}

export default defineConfig(({ command, mode }) => {
  // `pnpm dev:phone` serves the demo to other devices on the same network,
  // over https with a certificate made on this computer. A phone only allows
  // WebGPU on a secure address, and it will ask once whether to trust this one.
  const phone = mode === 'phone';
  return {
    plugins: [...(phone ? [basicSsl()] : []), saveResults(), provingGround(), packModels()],
    server: {
      ...(phone ? { host: true, port: 5174 } : { port: PAGE_PORT }),
      strictPort: true,
      // The game server, started beside this one by `pnpm dev`. The page
      // reaches it at /game on its own address, so a phone on https needs
      // nothing more, and the game server itself stays on this computer.
      proxy: {
        // Sign-in and the player's account keep their whole path: sign-in
        // providers send people back to it. Listed first, so it wins.
        [`^${GAME_PATH}/(auth|account)/`]: {
          target: `http://127.0.0.1:${GAME_PORT}`,
        },
        [GAME_PATH]: {
          target: `http://127.0.0.1:${GAME_PORT}`,
          ws: true,
          rewrite: (path) => path.slice(GAME_PATH.length) || '/',
        },
      },
    },
    build: { target: 'es2022' },
    define: {
      // Which version of the game this is, for its error reports: the commit
      // Vercel builds, or 'local'.
      __FISHLY_VERSION__: JSON.stringify(
        (process.env.VERCEL_GIT_COMMIT_SHA ?? 'local').slice(0, 12),
      ),
      // What only development has is left out of a build.
      ...(command === 'build' && { 'globalThis.__FISHLY_PROVING__': 'false' }),
    },
  };
});
