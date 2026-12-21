import { GAME_PATH } from './Connection';

/** Where the game server takes the page's error reports. Matches `ERRORS_PATH` on the server. */
const ERRORS = `${GAME_PATH}/errors`;
/** Reports one page sends at most, so a fault that repeats each frame sends a few, not thousands. */
const MOST_PER_PAGE = 5;

/** What a report says: the message, where in the code, and which version of the game. */
export interface PageError {
  message: string;
  place: string;
  version: string;
}

/** A report from whatever was thrown. Only the message and the stack; nothing about the player. */
export function pageError(thrown: unknown, version: string): PageError {
  if (thrown instanceof Error) {
    const place = (thrown.stack ?? '')
      .split('\n')
      .filter((line) => line.includes('/') || line.trim().startsWith('at '))
      .slice(0, 8)
      .join('\n');
    return { message: `${thrown.name}: ${thrown.message}`, place, version };
  }
  return { message: String(thrown).slice(0, 300), place: '', version };
}

/**
 * Sends the page's uncaught errors to the game server, which keeps them,
 * cleaned, in the game's own database. For the built game only: during
 * development they are in the browser's console already. Gives a way to
 * report an error that was caught.
 */
export function reportPageErrors(version: string): (thrown: unknown) => void {
  let sent = 0;
  const seen = new Set<string>();
  const send = (thrown: unknown): void => {
    if (sent >= MOST_PER_PAGE) return;
    const report = pageError(thrown, version);
    const key = `${report.message}\n${report.place}`;
    if (seen.has(key)) return;
    seen.add(key);
    sent++;
    void fetch(ERRORS, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(report),
      keepalive: true,
    }).catch(() => {});
  };
  window.addEventListener('error', (event) => send(event.error ?? event.message));
  window.addEventListener('unhandledrejection', (event) => send(event.reason));
  return send;
}
