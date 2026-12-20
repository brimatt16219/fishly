import { appendFileSync, existsSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { createStandIn, type StandIn } from '@fishly/server';
import basicSsl from '@vitejs/plugin-basic-ssl';
import { defineConfig, type Plugin } from 'vite';
import { formatReport, readReport } from './src/debug/benchmark.ts';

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
 * Development only. Fishing is decided by a server, and until the game room
 * exists a stand-in for it runs here, inside the development server and
 * outside the page, so the page is told about a fish no sooner than it will
 * be in the real game. Each open tab gets its own, over the channel the
 * development server already keeps open to the page.
 */
function standInServer(): Plugin {
  return {
    name: 'fishly-stand-in-server',
    apply: 'serve',
    configureServer(server) {
      const tabs = new Map<unknown, StandIn>();
      server.ws.on('fishly:hello', (_data, client) => {
        const { socket } = client;
        tabs.get(socket)?.close();
        tabs.set(
          socket,
          createStandIn((message) => client.send('fishly:server', message)),
        );
        socket.on('close', () => {
          tabs.get(socket)?.close();
          tabs.delete(socket);
        });
      });
      server.ws.on('fishly:client', (data, client) => tabs.get(client.socket)?.receive(data));
    },
  };
}

export default defineConfig(({ mode }) => {
  // `pnpm dev:phone` serves the demo to other devices on the same network,
  // over https with a certificate made on this computer. A phone only allows
  // WebGPU on a secure address, and it will ask once whether to trust this one.
  const phone = mode === 'phone';
  return {
    plugins: phone
      ? [basicSsl(), saveResults(), standInServer()]
      : [saveResults(), standInServer()],
    server: phone ? { host: true, port: 5174, strictPort: true } : { port: 5173, strictPort: true },
    build: { target: 'es2022' },
  };
});
