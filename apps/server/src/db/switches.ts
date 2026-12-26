import { eq } from 'drizzle-orm';
import type { Database } from './database.ts';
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

export async function flip(db: Database, name: SwitchName, off: boolean): Promise<void> {
  const set = { off, since: new Date() };
  await db
    .insert(switches)
    .values({ name, ...set })
    .onConflictDoUpdate({ target: switches.name, set });
}
