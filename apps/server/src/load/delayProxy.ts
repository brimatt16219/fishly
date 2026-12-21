import { connect, createServer, type Server, type Socket } from 'node:net';

/**
 * Stands between the bots and the game server and slows the connection: every
 * chunk of data, either way, is held for `oneWayMs` plus up to `jitterMs`
 * more, in the order it came, as a slow phone connection does. It also
 * counts the bytes each way. With no delay it only counts.
 */
export interface DelayProxy {
  /** Where to connect instead of the game server. */
  endpoint: string;
  /** Bytes sent to the game server and back to the bots so far. */
  bytes: { up: number; down: number };
  close(): Promise<void>;
}

export async function startDelayProxy(options: {
  target: { host: string; port: number };
  oneWayMs: number;
  jitterMs: number;
}): Promise<DelayProxy> {
  const bytes = { up: 0, down: 0 };
  const sockets = new Set<Socket>();
  /** Pipes one way, holding each chunk and never letting a later one overtake. */
  const pipe = (from: Socket, to: Socket, count: (size: number) => void): void => {
    let lastDue = 0;
    from.on('data', (chunk: Buffer) => {
      count(chunk.length);
      const delay = options.oneWayMs + Math.random() * options.jitterMs;
      const due = Math.max(Date.now() + delay, lastDue);
      lastDue = due;
      const send = () => {
        if (!to.destroyed) to.write(chunk);
      };
      if (due <= Date.now()) send();
      else setTimeout(send, due - Date.now());
    });
    from.on('end', () => {
      const wait = Math.max(0, lastDue - Date.now());
      setTimeout(() => to.end(), wait);
    });
  };
  const server: Server = createServer((inbound) => {
    const outbound = connect(options.target.port, options.target.host);
    sockets.add(inbound);
    sockets.add(outbound);
    inbound.setNoDelay(true);
    outbound.setNoDelay(true);
    pipe(inbound, outbound, (size) => {
      bytes.up += size;
    });
    pipe(outbound, inbound, (size) => {
      bytes.down += size;
    });
    const close = () => {
      inbound.destroy();
      outbound.destroy();
      sockets.delete(inbound);
      sockets.delete(outbound);
    };
    inbound.on('error', close);
    outbound.on('error', close);
    inbound.on('close', close);
    outbound.on('close', close);
  });
  await new Promise<void>((done) => server.listen(0, '127.0.0.1', done));
  const address = server.address();
  if (!address || typeof address === 'string') throw new Error('The proxy has no port');
  return {
    endpoint: `http://127.0.0.1:${address.port}`,
    bytes,
    close: async () => {
      for (const socket of sockets) socket.destroy();
      await new Promise<void>((done) => server.close(() => done()));
    },
  };
}
