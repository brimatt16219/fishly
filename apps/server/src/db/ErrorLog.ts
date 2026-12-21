import { createHash } from 'node:crypto';
import { desc, lt, sql } from 'drizzle-orm';
import type { Database } from './database.ts';
import { errorReports } from './schema.ts';

/** Where an error came from. */
export type ErrorSource = 'page' | 'server';

export interface ErrorReport {
  source: ErrorSource;
  message: string;
  place: string;
  version: string;
}

/** The longest message, place and version kept. */
const MESSAGE_LENGTH = 300;
const PLACE_LENGTH = 1500;
const PLACE_LINES = 8;
const VERSION_LENGTH = 40;
/** Days an error is kept after it was last seen. */
export const KEEP_DAYS = 30;

/**
 * Cleans a report before it is kept: anything that could name someone is
 * taken out (email addresses, query strings, which can hold a player's key,
 * and long numbers), and each part is cut to length. Only the top of the
 * stack is kept.
 */
export function cleanReport(report: ErrorReport): ErrorReport {
  const scrub = (text: string): string =>
    text
      .replace(/[^\s@<>()"']+@[^\s@<>()"']+\.[a-z]{2,}/gi, '[email]')
      .replace(/(https?:\/\/[^\s?#)]*)[?#][^\s)]*/g, '$1')
      .replace(/\d{6,}/g, '[number]');
  // In a stack, any query string or fragment after a file goes, keeping the line and column.
  const place = scrub(report.place)
    .replace(/[?#][^\s)]*?((?::\d+){0,2})(?=[\s)]|$)/gm, '$1')
    .split('\n')
    .slice(0, PLACE_LINES)
    .join('\n');
  return {
    source: report.source,
    message: scrub(report.message).trim().slice(0, MESSAGE_LENGTH) || '(no message)',
    place: place.trim().slice(0, PLACE_LENGTH),
    version: report.version.replace(/[^\w.-]/g, '').slice(0, VERSION_LENGTH) || 'unknown',
  };
}

function fingerprintOf(report: ErrorReport): string {
  return createHash('sha256')
    .update([report.source, report.version, report.message, report.place].join('\u0000'))
    .digest('hex');
}

/** The errors the page and the server have reported, kept in the game's own database. */
export class ErrorLog {
  private readonly db: Database;

  constructor(db: Database) {
    this.db = db;
  }

  /** Keeps a report, cleaned. The same error again adds one to its count. */
  async record(report: ErrorReport, now = new Date()): Promise<void> {
    const clean = cleanReport(report);
    await this.db
      .insert(errorReports)
      .values({ ...clean, fingerprint: fingerprintOf(clean), firstSeen: now, lastSeen: now })
      .onConflictDoUpdate({
        target: errorReports.fingerprint,
        set: { count: sql`${errorReports.count} + 1`, lastSeen: now },
      });
  }

  /** Deletes errors not seen for `KEEP_DAYS`. Gives how many went. */
  async prune(now = new Date()): Promise<number> {
    const before = new Date(now.getTime() - KEEP_DAYS * 24 * 60 * 60 * 1000);
    const gone = await this.db
      .delete(errorReports)
      .where(lt(errorReports.lastSeen, before))
      .returning({ id: errorReports.id });
    return gone.length;
  }

  /** The most recently seen errors, newest first. */
  async recent(limit = 50) {
    return this.db.select().from(errorReports).orderBy(desc(errorReports.lastSeen)).limit(limit);
  }
}
