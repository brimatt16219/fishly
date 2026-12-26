import type { IncomingMessage, Server } from 'node:http';
import { connect } from 'node:net';
import { networkInterfaces } from 'node:os';
import type { Duplex } from 'node:stream';

/** On a connection that another server has passed on, so that none goes round in a ring. */
const PASSED = 'x-fishly-passed';
/** How long the other server may take to pick up, in milliseconds. */
const PICK_UP_MS = 3_000;

/** The server a live connection is for: a page asks for `/<process>/<room>?sessionId=...`. */
export const processIn = (url = ''): string | undefined =>
  /^\/([\w-]+)\/[\w-]+(\?|$)/.exec(url)?.[1];

/**
 * The host gives all servers one address and hands each new connection to any of them.
 * One that is for a room on another server is passed on to it here, over the host's own
 * network, byte for byte. Only to servers on the list: a page can name one, never an address.
 */
export function passOn(
  server: Server,
  me: string,
  addressOf: (processId: string) => Promise<string | undefined>,
): void {
  const behind = server.listeners('upgrade') as ((
    request: IncomingMessage,
    socket: Duplex,
    head: Buffer,
  ) => void)[];
  server.removeAllListeners('upgrade');
  server.on('upgrade', (request: IncomingMessage, socket: Duplex, head: Buffer) => {
    const answer = (): void => {
      for (const run of behind) run.call(server, request, socket, head);
    };
    const wanted = processIn(request.url);
    if (!wanted || wanted === me || request.headers[PASSED]) return answer();
    // Whoever hangs up meanwhile must not take the server with them.
    const gone = (): void => void socket.destroy();
    socket.on('error', gone);
    addressOf(wanted).then((address) => {
      if (socket.destroyed) return;
      if (address) return pass(request, socket, head, address);
      // Nobody has it any more: Colyseus says so in a way the page knows.
      socket.off('error', gone);
      answer();
    }, gone);
  });
}

/** An address and port as one text, taken apart: `10.0.0.2:8080` or `[fd12::3]:8080`. */
export function apart(address: string): { host: string; port: number } {
  const at = address.lastIndexOf(':');
  return {
    host: address.slice(0, at).replace(/^\[|\]$/g, ''),
    port: Number(address.slice(at + 1)),
  };
}

function pass(request: IncomingMessage, socket: Duplex, head: Buffer, address: string): void {
  const other = connect({ ...apart(address), noDelay: true });
  const close = (): void => {
    other.destroy();
    socket.destroy();
  };
  other.setTimeout(PICK_UP_MS, close);
  other.on('error', close);
  other.on('close', close);
  socket.on('close', close);
  other.on('connect', () => {
    other.setTimeout(0);
    const { rawHeaders } = request;
    const lines = [`${request.method} ${request.url} HTTP/1.1`];
    for (let i = 0; i < rawHeaders.length; i += 2) {
      lines.push(`${rawHeaders[i]}: ${rawHeaders[i + 1]}`);
    }
    other.write(`${lines.join('\r\n')}\r\n${PASSED}: 1\r\n\r\n`, 'latin1');
    if (head.length > 0) other.write(head);
    other.pipe(socket);
    socket.pipe(other);
  });
}

/** Where the other servers reach this one: its own address in the host's network. */
export function ownAddress(port: number, networks = networkInterfaces()): string {
  const all = Object.values(networks).flatMap((some) => some ?? []);
  const usable = all.filter(({ internal }) => !internal);
  // Railway's own network is one of these (fd..); it is the one that surely leads nowhere else.
  const own = usable.find(({ family, address }) => family === 'IPv6' && /^f[cd]/i.test(address));
  const other = usable.find(({ family }) => family === 'IPv4');
  return own ? `[${own.address}]:${port}` : `${other?.address ?? '127.0.0.1'}:${port}`;
}
