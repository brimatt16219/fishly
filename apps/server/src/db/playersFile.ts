import { asc, eq } from 'drizzle-orm';
import { ofSignIn } from './characters.ts';
import type { Database } from './database.ts';
import { KEEPING, type Told } from './keeping.ts';
import { accounts, players } from './schema.ts';

/** Everything we hold about somebody, for them to have (task 5.39). */
export interface PlayersFile {
  made: string;
  /** Every table with something of theirs in it. */
  held: { what: string; note?: string; rows: Told[] }[];
  /** What is kept that says nothing of anybody. */
  nobodys: string[];
}

export async function playersFile(
  db: Database,
  userId: string,
  now = new Date(),
): Promise<PlayersFile> {
  const [account] = await db.select({ id: accounts.id }).from(accounts).where(ofSignIn(userId));
  const characters = account
    ? await db
        .select({ id: players.id, name: players.name })
        .from(players)
        .where(eq(players.accountId, account.id))
        .orderBy(asc(players.createdAt))
    : [];
  const whose = { userId, ...(account && { accountId: account.id }) };
  const held: PlayersFile['held'] = [];
  for (const { title, note, rows, ofAccount } of Object.values(KEEPING)) {
    if (!rows) continue;
    const found: Told[] = [];
    if (ofAccount) found.push(...(await rows(db, whose)));
    else {
      for (const { id, name } of characters) {
        const theirs = await rows(db, { ...whose, playerId: id });
        // Of several, each line says whose it is.
        found.push(
          ...theirs.map((row) => (characters.length > 1 ? { character: name ?? '', ...row } : row)),
        );
      }
    }
    if (found.length > 0) held.push({ what: title, ...(note && { note }), rows: found });
  }
  const nobodys = Object.values(KEEPING).flatMap(({ fate, title }) =>
    fate === 'nobody' ? [title] : [],
  );
  return { made: now.toISOString(), held, nobodys };
}

/** "caughtAt" as "caught at". */
const words = (key: string): string => key.replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase();

function said(value: unknown): string {
  if (value instanceof Date) return `${value.toISOString().slice(0, 16).replace('T', ' ')} UTC`;
  if (typeof value === 'boolean') return value ? 'yes' : 'no';
  if (Array.isArray(value)) return value.map(said).join(', ');
  return typeof value === 'object' && value !== null ? JSON.stringify(value) : String(value);
}

/** The file as text that a person can read, in any program and on a phone. */
export function fileInWords({ made, held, nobodys }: PlayersFile): string {
  const parts = held.map(({ what, note, rows }) =>
    [
      what,
      '-'.repeat(what.length),
      ...(note ? [note] : []),
      ...rows.map(
        (row) =>
          `* ${Object.entries(row)
            .map(([key, value]) => `${words(key)}: ${said(value)}`)
            .join(', ')}`,
      ),
    ].join('\n'),
  );
  return [
    'FISHLY: EVERYTHING WE HOLD ABOUT YOU',
    `Made on ${said(new Date(made))}. Chat is not in it, because it is never kept, but for lines in a report.`,
    ...parts,
    `We also keep things that say nothing of anybody, you included: ${nobodys.join('; ').toLowerCase()}.`,
    '',
  ].join('\n\n');
}
