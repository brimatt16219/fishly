import { SEA_EVENTS } from '@fishly/content';
import type { WhyReason } from '@fishly/shared';
import type { OwnerAsk, OwnerDeed } from '@fishly/shared/owner';

/** Requests of the owner's page, checked like those of any other: a page can be made to send anything. */

const ID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
const WHYS: readonly WhyReason[] = ['rude', 'personal', 'spam', 'name', 'cheating', 'other'];
/** The most the owner may add to a word, and the most reports one deed closes. */
export const SAID_LONGEST = 300;
const MOST_REPORTS = 100;
/** The longest a mute and a suspension last, in hours. */
export const MOST_HOURS = { mute: 30 * 24, suspension: 90 * 24 } as const;
/** How far back gains can be taken, in days: a script is noticed long before. */
export const GAINS_DAYS = 60;
const DAY_MS = 24 * 60 * 60_000;

const isId = (value: unknown): value is string => typeof value === 'string' && ID.test(value);

const objectOf = (value: unknown): Record<string, unknown> =>
  typeof value === 'object' && value !== null ? (value as Record<string, unknown>) : {};

function sinceOf(value: unknown, now: number): number | undefined {
  return typeof value === 'number' &&
    Number.isSafeInteger(value) &&
    value < now &&
    value > now - GAINS_DAYS * DAY_MS
    ? value
    : undefined;
}

export function readAsk(value: unknown, now = Date.now()): OwnerAsk | undefined {
  const asked = objectOf(value);
  switch (asked.ask) {
    case 'inbox':
      return { ask: 'inbox' };
    case 'find':
      return typeof asked.name === 'string' && /^[A-Za-z0-9_]{1,16}$/.test(asked.name)
        ? { ask: 'find', name: asked.name }
        : undefined;
    case 'player':
      return isId(asked.id) ? { ask: 'player', id: asked.id } : undefined;
    case 'gains': {
      const since = sinceOf(asked.since, now);
      return isId(asked.id) && since !== undefined
        ? { ask: 'gains', id: asked.id, since }
        : undefined;
    }
    case 'notes':
      return { ask: 'notes', read: asked.read === true };
    case 'numbers':
      return asked.days === 1 || asked.days === 7 || asked.days === 30
        ? { ask: 'numbers', days: asked.days }
        : undefined;
    case 'joke':
      return { ask: 'joke' };
    case 'record':
      return Number.isSafeInteger(asked.before) && (asked.before as number) > 0
        ? { ask: 'record', before: asked.before as number }
        : { ask: 'record' };
    case 'sales':
      return { ask: 'sales' };
    default:
      return undefined;
  }
}

/** What the owner adds, on one line, or nothing if it is too long or no text. */
function saidOf(value: unknown): string | undefined {
  if (value === undefined) return '';
  if (typeof value !== 'string' || value.length > SAID_LONGEST) return undefined;
  return value.replace(/[\s\p{C}]+/gu, ' ').trim();
}

function reportsOf(value: unknown): string[] | undefined {
  if (value === undefined) return [];
  return Array.isArray(value) && value.length <= MOST_REPORTS && value.every(isId)
    ? [...value]
    : undefined;
}

export function readDeed(value: unknown, now = Date.now()): OwnerDeed | undefined {
  const asked = objectOf(value);
  const { id, playerId, typed } = asked;
  const said = saidOf(asked.said);
  const reports = reportsOf(asked.reports);
  if (said === undefined || reports === undefined) return undefined;
  switch (asked.do) {
    case 'give': {
      const { kind, hours } = asked;
      const why = WHYS.find((one) => one === asked.why);
      if (!isId(id) || !isId(playerId) || !why) return undefined;
      const same = { do: 'give', id, playerId, why, said, reports } as const;
      if (kind === 'warning' || kind === 'boards') return { ...same, kind };
      if (kind === 'ban') return { ...same, kind, typed: typeof typed === 'string' ? typed : '' };
      if (kind !== 'mute' && kind !== 'suspension') return undefined;
      const fits =
        Number.isSafeInteger(hours) &&
        (hours as number) >= 1 &&
        (hours as number) <= MOST_HOURS[kind];
      return fits ? { ...same, kind, hours: hours as number } : undefined;
    }
    case 'gains': {
      const since = sinceOf(asked.since, now);
      return isId(id) && isId(playerId) && since !== undefined && typeof typed === 'string'
        ? { do: 'gains', id, playerId, since, said, typed, reports }
        : undefined;
    }
    case 'name':
      return isId(id) && isId(playerId) ? { do: 'name', id, playerId, said, reports } : undefined;
    case 'lift':
      return isId(id) ? { do: 'lift', id } : undefined;
    case 'close':
      return reports.length > 0 ? { do: 'close', reports } : undefined;
    case 'guild':
      return isId(asked.guildId) ? { do: 'guild', guildId: asked.guildId, reports } : undefined;
    case 'watch':
      return isId(playerId) && (asked.state === 'cleared' || asked.state === 'limited')
        ? { do: 'watch', playerId, state: asked.state }
        : undefined;
    case 'noted':
      return isId(asked.noteId) && typeof asked.read === 'boolean'
        ? { do: 'noted', noteId: asked.noteId, read: asked.read }
        : undefined;
    case 'joke': {
      if (asked.joke === undefined) return { do: 'joke', joke: undefined };
      const joke = SEA_EVENTS.joke.jokes.find((one) => one.id === asked.joke);
      return joke && { do: 'joke', joke: joke.id };
    }
    default:
      return undefined;
  }
}
