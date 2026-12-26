import { randomBytes } from 'node:crypto';
import { sql } from 'drizzle-orm';
import type { Database, Listen } from '../db/database.ts';
import { sayFault } from '../edge/faults.ts';

/** The one channel of the database that all servers of the game listen to. */
export const CHANNEL = 'fishly_servers';
/** PostgreSQL carries less than 8,000 bytes in one notice; a longer word goes in pieces. */
const PIECE = 7_800;
/** Pieces of a word whose rest never came are forgotten after so long, in milliseconds. */
const PIECES_KEPT_MS = 30_000;

/** Plain ASCII, so that a letter is a byte and a word can be cut anywhere. */
const inAscii = (text: string): string =>
  text.replace(/[\u0080-\uffff]/g, (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, '0')}`);

/**
 * What servers say to each other, through the database's own notices (LISTEN and NOTIFY):
 * no service of its own to run or pay for. Every server hears every word and keeps those it
 * has an ear for. Nothing is stored; a word said while the line is down is lost, so
 * whatever matters is in a table as well.
 */
export class Wire {
  /** Whose words these are, so that a server leaves out its own. */
  readonly id = randomBytes(8).toString('hex');
  private readonly db: Database;
  private readonly listen: Listen;
  private readonly hear: (topic: string, told: unknown) => void;
  private deaf: (() => Promise<void>) | undefined;
  private said = 0;
  private waiting: string[] = [];
  private sending: Promise<void> | undefined;
  private readonly pieces = new Map<string, { at: number; got: string[] }>();

  constructor(db: Database, listen: Listen, hear: (topic: string, told: unknown) => void) {
    this.db = db;
    this.listen = listen;
    this.hear = hear;
  }

  async open(): Promise<void> {
    this.deaf = await this.listen(CHANNEL, (text) => this.heard(text));
  }

  /** Says something to the other servers, after what was said before it. */
  say(topic: string, told: unknown): void {
    const text = inAscii(JSON.stringify([topic, told]));
    const count = Math.ceil(text.length / PIECE);
    // The number also keeps two equal words apart: the database hands on equal ones once.
    const word = `${this.id} ${this.said++}`;
    for (let i = 0; i < count; i++) {
      this.waiting.push(`${word} ${i} ${count} ${text.slice(i * PIECE, (i + 1) * PIECE)}`);
    }
    this.sending ??= this.send();
  }

  async close(): Promise<void> {
    await this.sending;
    await this.deaf?.();
    this.deaf = undefined;
  }

  /** One statement at a time, with all that has gathered meanwhile, so that the order stays. */
  private async send(): Promise<void> {
    // What is said in the same breath goes together.
    await Promise.resolve();
    while (this.waiting.length > 0) {
      const all = JSON.stringify(this.waiting.splice(0, 200));
      try {
        await this.db.execute(
          sql`select pg_notify(${CHANNEL}, word) from (
            select word from jsonb_array_elements_text(${all}::jsonb) with ordinality as w(word, nth) order by nth
          ) as words`,
        );
      } catch (error) {
        sayFault('Telling the other servers failed:', error);
      }
    }
    this.sending = undefined;
  }

  private heard(text: string): void {
    const [, from, nth, piece, of, rest] = /^(\S+) (\d+) (\d+) (\d+) ([\s\S]*)$/.exec(text) ?? [];
    if (!from || from === this.id || rest === undefined) return;
    const whole =
      Number(of) > 1 ? this.joined(`${from} ${nth}`, Number(piece), rest, Number(of)) : rest;
    if (whole === undefined) return;
    try {
      const [topic, told] = JSON.parse(whole) as [string, unknown];
      this.hear(topic, told);
    } catch (error) {
      sayFault('A word from another server failed:', error);
    }
  }

  /** The whole of a word that came in pieces, once the last is here. */
  private joined(word: string, piece: number, text: string, of: number): string | undefined {
    for (const [one, { at }] of this.pieces) {
      if (Date.now() - at > PIECES_KEPT_MS) this.pieces.delete(one);
    }
    const kept = this.pieces.get(word) ?? { at: Date.now(), got: [] };
    this.pieces.set(word, kept);
    kept.got[piece] = text;
    if (Object.keys(kept.got).length < of) return undefined;
    this.pieces.delete(word);
    return kept.got.join('');
  }
}
