import { type Joke, SEA_EVENTS } from '@fishly/content';
import { and, desc, eq, gt, like } from 'drizzle-orm';
import type { Database, Transaction } from './database.ts';
import { switches } from './schema.ts';

/** What the owner can turn off at once, without a new version. All are on while no row says otherwise. */
export const SWITCHES = {
  trading: 'Trading. Off, new trades are refused, every open one ends, and all stalls are shut.',
  crates: 'Crates of looks. Off, none can be opened. What is in them is still sold by itself.',
  hunts: 'Hunts. Off, no more great fish come by. Those that are here stay their time.',
  limits: 'What a second flag of the watch does: no trades, and off the boards.',
} as const;
export type SwitchName = keyof typeof SWITCHES;

export const isSwitch = (name: string): name is SwitchName => Object.hasOwn(SWITCHES, name);

/** The names of everything that is off now. */
export async function switchedOff(db: Database): Promise<ReadonlySet<string>> {
  const rows = await db
    .select({ name: switches.name })
    .from(switches)
    .where(eq(switches.off, true));
  return new Set(rows.map(({ name }) => name));
}

// ------------------------------------------------------------ the hour the owner calls

/** A joke stands among the switches as `joke:<id>`: `off` while it is called, `since` when it was. */
const JOKE = 'joke:';
export type Called = { id: Joke['id']; until: number };

/** The joke that is on in every sea, if the owner has called one. It ends by itself. */
export async function jokeCalled(
  db: Database | Transaction,
  now = Date.now(),
): Promise<Called | undefined> {
  const lasts = SEA_EVENTS.joke.lasts * 1000;
  const [row] = await db
    .select({ name: switches.name, since: switches.since })
    .from(switches)
    .where(
      and(
        like(switches.name, `${JOKE}%`),
        eq(switches.off, true),
        gt(switches.since, new Date(now - lasts)),
      ),
    )
    .orderBy(desc(switches.since))
    .limit(1);
  return row && { id: row.name.slice(JOKE.length), until: row.since.getTime() + lasts };
}

/** Calls a joke, or with nothing ends the one that is on. */
export async function callJoke(
  db: Database | Transaction,
  id: string | undefined,
  now = Date.now(),
): Promise<void> {
  const since = new Date(now);
  await db
    .update(switches)
    .set({ off: false })
    .where(like(switches.name, `${JOKE}%`));
  if (id === undefined) return;
  await db
    .insert(switches)
    .values({ name: `${JOKE}${id}`, off: true, since })
    .onConflictDoUpdate({ target: switches.name, set: { off: true, since } });
}

export async function flip(db: Database, name: SwitchName, off: boolean): Promise<void> {
  const set = { off, since: new Date() };
  await db
    .insert(switches)
    .values({ name, ...set })
    .onConflictDoUpdate({ target: switches.name, set });
}
