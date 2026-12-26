import { createServer, type Socket } from 'node:net';
import type { PGlite } from '@electric-sql/pglite';

/**
 * For tests and the load test: one PGlite that several processes use at once,
 * as they would a PostgreSQL server. PGlite is a single session, so each
 * connection has it to itself from its first word until it is out of every
 * transaction; the others wait. Notices (NOTIFY) go to those connections that
 * asked to hear them, which PGlite's own socket server cannot do. What truly
 * crosses is tried on GitHub, on a real PostgreSQL.
 */
export interface SharedDatabase {
  url: string;
  /** What it was asked so far, by all. */
  readonly counts: { statements: number; notices: number };
  close(): Promise<void>;
}

const STARTING = 196_608;
const ASKS_TLS = [80_877_103, 80_877_104];
const letter = (one: string): number => one.charCodeAt(0);

interface Line {
  socket: Socket;
  hears: boolean;
}

export async function shareDatabase(pg: PGlite): Promise<SharedDatabase> {
  const counts = { statements: 0, notices: 0 };
  const lines = new Set<Line>();
  /** Who has the session, and what waits for it. */
  let owner: Line | undefined;
  const waiting: { line: Line; go: () => void }[] = [];

  const take = (line: Line): Promise<void> | undefined => {
    if (owner === line) return undefined;
    if (!owner) {
      owner = line;
      return undefined;
    }
    return new Promise((go) => waiting.push({ line, go }));
  };
  const release = (): void => {
    const next = waiting.shift();
    owner = next?.line;
    next?.go();
  };

  /** Runs one message of a line, and hands out what comes back. */
  const run = async (line: Line, message: Buffer): Promise<void> => {
    await take(line);
    if (message[0] === letter('E') || message[0] === letter('Q')) counts.statements++;
    const out = Buffer.from(await pg.execProtocolRaw(new Uint8Array(message)));
    const own: Buffer[] = [];
    let isIdle = false;
    for (let at = 0; at + 5 <= out.length; ) {
      const end = at + 1 + out.readInt32BE(at + 1);
      const part = out.subarray(at, end);
      if (part[0] === letter('A')) {
        counts.notices++;
        for (const one of lines) if (one.hears) one.socket.write(part);
      } else own.push(part);
      if (part[0] === letter('Z')) isIdle = part[5] === letter('I');
      at = end;
    }
    if (line.socket.writable && own.length > 0) line.socket.write(Buffer.concat(own));
    if (isIdle) release();
  };

  const server = createServer((socket) => {
    const line: Line = { socket, hears: false };
    lines.add(line);
    socket.setNoDelay(true);
    let kept: Buffer = Buffer.alloc(0);
    let isStarted = false;
    let isGone = false;
    let turn: Promise<void> = Promise.resolve();
    const read = async (): Promise<void> => {
      while (!isGone && kept.length >= (isStarted ? 5 : 8)) {
        const from = isStarted ? 1 : 0;
        const size = from + kept.readInt32BE(from);
        if (kept.length < size) return;
        const message = kept.subarray(0, size);
        kept = kept.subarray(size);
        if (!isStarted) {
          const code = message.readInt32BE(4);
          if (ASKS_TLS.includes(code)) {
            socket.write('N');
            continue;
          }
          if (code !== STARTING) return void socket.destroy();
          isStarted = true;
        } else if (message[0] === letter('X')) return void socket.end();
        if (/^\s*listen /i.test(message.subarray(message[0] === letter('P') ? 6 : 5).toString())) {
          line.hears = true;
        }
        await run(line, message);
      }
    };
    socket.on('data', (data: Buffer) => {
      turn = turn
        .then(() => {
          kept = Buffer.concat([kept, data]);
          return read();
        })
        .catch(() => void socket.destroy());
    });
    socket.on('error', () => {});
    socket.on('close', () => {
      isGone = true;
      lines.delete(line);
      // Killed in the middle of something: what it had begun is undone, as a server does.
      void turn.then(async () => {
        if (owner !== line) return;
        await pg.exec('rollback').catch(() => {});
        release();
      });
    });
  });
  await new Promise<void>((done) => server.listen(0, '127.0.0.1', done));
  const address = server.address();
  if (!address || typeof address === 'string') throw new Error('No port');
  return {
    url: `postgres://postgres@127.0.0.1:${address.port}/postgres`,
    counts,
    close: async () => {
      for (const { socket } of lines) socket.destroy();
      await new Promise<void>((done) => server.close(() => done()));
    },
  };
}
