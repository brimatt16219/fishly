import { createHash } from 'node:crypto';

/** Which server counted, what, for whom, and until when if that is what counts. */
type Count = [from: string, name: string, key: string, value: number];

/** The part of Colyseus's presence that this needs. */
interface Told {
  subscribe(topic: string, run: (told: Count) => void): unknown;
  unsubscribe(topic: string, run: (told: Count) => void): unknown;
  publish(topic: string, told: unknown): unknown;
}

const TOPIC = 'counted';

/** What counts here, by a name that is the same on every server. */
const counters = new Map<string, (key: string, value: number) => void>();
let say: ((name: string, key: string, value: number) => void) | undefined;

/**
 * Limits that must hold though a player or a sender comes to another server
 * the next time: each server counts for itself, tells the others, and they
 * count it too. A server that starts begins at nothing, as it always has.
 *
 * Gives what tells the others. With one server it does nothing.
 */
export function everywhere(
  name: string,
  hear: (key: string, value: number) => void,
): (key: string, value?: number) => void {
  counters.set(name, hear);
  return (key, value = 0) => say?.(name, key, value);
}

/**
 * A key as others may be told it. What somebody signs in with, or where they
 * come from, is never said, only a mark made from it.
 */
export const marked = (key: string): string =>
  createHash('sha256').update(key).digest('base64url').slice(0, 22);

/** Joins the counts of this server and the others, until what it gives back is called. */
export function countTogether(presence: Told, me: string): () => void {
  const hear = ([from, name, key, value]: Count): void => {
    if (from !== me) counters.get(name)?.(key, value);
  };
  presence.subscribe(TOPIC, hear);
  say = (name, key, value) => presence.publish(TOPIC, [me, name, key, value]);
  return () => {
    say = undefined;
    presence.unsubscribe(TOPIC, hear);
  };
}
