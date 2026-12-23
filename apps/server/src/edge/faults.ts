/**
 * What went wrong, in words that name nobody. The database's errors carry the
 * values that were sent with a query: an email address, a line of chat, a
 * player's id. Neither the host's log nor the kept error reports may have them
 * (CLAUDE.md rule 11, `docs/privacy-notice.md`).
 */

const EMAIL = /[^\s@<>()"',]+@[^\s@<>()"',]+\.[a-z]{2,}/gi;
const ID = /\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/gi;

/** Takes out of a text whatever could lead to a person. */
export function scrub(text: string): string {
  return (
    text
      // The values of a query come last, and go on to the end.
      .replace(/\r?\nparams: [\s\S]*$/, '')
      // PostgreSQL says back what it could not read, and which value was there twice.
      .replace(/(invalid input \w+ for \w+ [\w ]+: )"[^"]*"/g, '$1[value]')
      .replace(/(Key \([^)]*\)=)\([^)]*\)/g, '$1[value]')
      .replace(EMAIL, '[email]')
      .replace(ID, '[id]')
      .replace(/(https?:\/\/[^\s?#)]*)[?#][^\s)]*/g, '$1')
      .replace(/\d{6,}/g, '[number]')
  );
}

/** What an error says, the database's own words before the query they are about. */
export function messageOf(error: unknown): string {
  if (!(error instanceof Error)) return String(error);
  const { cause, message } = error;
  // The query itself is the least of it, and long.
  if (cause instanceof Error && 'query' in error) return `${cause.message} (${message})`;
  return message;
}

/** For looking into something on one's own computer: everything, as it was. Never on a public server. */
export const faultSettings = { whole: false };

function told(what: unknown): unknown {
  if (faultSettings.whole) return what;
  if (typeof what === 'string') return scrub(what);
  if (!(what instanceof Error)) return typeof what === 'object' ? '[object]' : what;
  const places = (what.stack ?? '').split('\n').filter((line) => line.trim().startsWith('at '));
  return [`${what.name}: ${scrub(messageOf(what)).slice(0, 600)}`, ...places.slice(0, 10)].join(
    '\n',
  );
}

/** Writes to the server's log that something failed. */
export function sayFault(what: string, error?: unknown): void {
  console.error(...[what, ...(error === undefined ? [] : [error])].map(told));
}

/** The log as Colyseus and Better Auth write to it, with the same care. */
export const quietLog = {
  debug: (): void => {},
  trace: (): void => {},
  info: (...all: unknown[]): void => console.info(...all.map(told)),
  warn: (...all: unknown[]): void => console.warn(...all.map(told)),
  error: (...all: unknown[]): void => console.error(...all.map(told)),
};
