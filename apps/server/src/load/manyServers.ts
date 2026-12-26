import { type ChildProcess, fork } from 'node:child_process';
import { connect, createServer, type Server, type Socket } from 'node:net';
import { fileURLToPath } from 'node:url';
import type { Deed } from './oneOfMany.ts';

const ONE = fileURLToPath(new URL('./oneOfMany.ts', import.meta.url));

export interface Cost {
  busyPercent: number;
  cpuPercent: number;
  rssMB: number;
}

/** A game server in a process of its own. */
export interface OneServer {
  port: number;
  process: ChildProcess;
  costs: Cost[];
  /** Has a write made in that process. */
  make(deed: Deed): Promise<{ gave?: unknown; refused?: string }>;
  /** As the host does when a new version is up. Settles once it has gone. */
  drain(): Promise<void>;
  /** Without a word, as when it falls over. */
  kill(): Promise<void>;
}

/**
 * Several game servers behind one address, for the tests and `pnpm load many`.
 * It stands in for the host's own edge: every new connection goes to the next
 * server in turn, whatever it is for, and nothing sticks. With `only`, all go to one.
 */
export class ManyServers {
  readonly servers: OneServer[] = [];
  /** All new connections go here, if it is set: which one a page lands on is then no chance. */
  only: OneServer | undefined;
  private readonly url: string;
  private edge: Server | undefined;
  private address = '';
  private turn = 0;
  private deeds = 0;
  private readonly sockets = new Set<Socket>();

  constructor(databaseUrl: string) {
    this.url = databaseUrl;
  }

  get endpoint(): string {
    return `http://${this.address}`;
  }

  async open(): Promise<void> {
    const edge = createServer((page) => {
      const { servers } = this;
      const to = this.only ?? servers[this.turn++ % Math.max(1, servers.length)];
      if (!to) return void page.destroy();
      const server = connect({ port: to.port, host: '127.0.0.1', noDelay: true });
      page.setNoDelay(true);
      for (const [one, other] of [
        [page, server],
        [server, page],
      ] as const) {
        this.sockets.add(one);
        one.pipe(other);
        one.on('error', () => other.destroy());
        one.on('close', () => {
          this.sockets.delete(one);
          other.destroy();
        });
      }
    });
    await new Promise<void>((done) => edge.listen(0, '127.0.0.1', done));
    const address = edge.address();
    if (!address || typeof address === 'string') throw new Error('No port');
    this.address = `127.0.0.1:${address.port}`;
    this.edge = edge;
  }

  /** Starts one more, and gives it once pages may be sent to it. */
  async start(version = 'one', strangers = 20): Promise<OneServer> {
    const child = fork(ONE, [this.url, this.address, version, String(strangers)]);
    const costs: Cost[] = [];
    const port = await new Promise<number>((up, failed) => {
      child.on('message', (said: { port?: number } & Cost) => {
        if (said.port !== undefined) up(said.port);
        else if (said.busyPercent !== undefined) costs.push(said);
      });
      child.once('exit', (code) => failed(new Error(`A game server stopped with ${code}`)));
    });
    const gone = new Promise<void>((done) => child.once('exit', () => done()));
    const leave = (): void => {
      const at = this.servers.indexOf(server);
      if (at >= 0) this.servers.splice(at, 1);
      if (this.only === server) this.only = undefined;
    };
    const server: OneServer = {
      ...{ port, process: child, costs },
      make: (deed) => {
        const nr = this.deeds++;
        return new Promise((done) => {
          const hear = (said: { nr?: number; gave?: unknown; refused?: string }): void => {
            if (said.nr !== nr) return;
            child.off('message', hear);
            done(said);
          };
          child.on('message', hear);
          child.send({ nr, deed });
        });
      },
      drain: () => {
        // The host sends nobody to one that it has told to stop.
        leave();
        if (child.connected) child.send('stop');
        return gone;
      },
      kill: () => {
        leave();
        child.kill('SIGKILL');
        return gone;
      },
    };
    this.servers.push(server);
    return server;
  }

  async close(): Promise<void> {
    await Promise.all([...this.servers].map((one) => one.drain()));
    for (const socket of this.sockets) socket.destroy();
    await new Promise<void>((done) => (this.edge ? this.edge.close(() => done()) : done()));
  }
}
