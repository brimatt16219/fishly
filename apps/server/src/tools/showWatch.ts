import { CONTENT } from '@fishly/content/secret';
import { startFight } from '@fishly/shared';
import { sql } from 'drizzle-orm';
import { players } from '../db/schema.ts';
import { decide, listWatched } from '../db/watch.ts';
import { delayOf, type Sign, WATCH, type WatchNumbers } from '../watching/signs.ts';
import type { KeptFight } from '../watching/Watch.ts';
import { openLiveDatabase, stamp } from './liveDatabase.ts';

/**
 * `pnpm watch`: who the server thinks may be fishing by script, and why.
 * `pnpm watch show <name>` adds the numbers and the last fights, and
 * `pnpm watch clear <name>` and `pnpm watch limit <name>` decide. A flag is
 * only a reason to look: some of those named here are people.
 */
const [what = '', name = ''] = process.argv.slice(2);

const middle = (list: readonly number[]): number =>
  Math.round([...list].sort((a, b) => a - b)[Math.floor(list.length / 2)] ?? 0);

function inWords(sign: Sign, numbers: WatchNumbers): string {
  switch (sign) {
    case 'fast':
      return `strikes after ${middle(numbers.strikes)} ms, ${numbers.strikes.filter((ms) => ms < WATCH.tooFastMs).length} of ${numbers.strikes.length} faster than a person can`;
    case 'even':
      return `strikes always after the same time, ${middle(numbers.strikes)} ms`;
    case 'soon':
      return `steers the reel ${Math.round(delayOf(numbers) ?? 0)} ms behind the fish, where a person needs ${WATCH.personMs} or more`;
    case 'power':
      return `${numbers.same} casts in a row charged exactly alike`;
    case 'pause':
      return `waits ${middle(numbers.pauses)} ms before each cast, every time`;
    case 'long':
      return `${WATCH.longHours} hours without five quiet minutes`;
  }
}

function fightInWords(fight: KeptFight): string {
  const species = CONTENT.fish.find(({ id }) => id === fight.fishId);
  const { toggles, strike, landed, at } = fight;
  const last = toggles[toggles.length - 1] ?? 0;
  const setup = species && startFight(CONTENT, fight.fishId, fight.rod, fight.seed).setup;
  const seconds = (last / (setup?.stepsPerSecond ?? 60)).toFixed(1);
  return `${stamp(at)}  ${(species?.name ?? fight.fishId).padEnd(24)} struck after ${String(strike).padStart(4)} ms, ${toggles.length} presses and releases in ${seconds} s, ${landed ? 'landed' : 'lost'}`;
}

const database = await openLiveDatabase();
try {
  if (what === 'clear' || what === 'limit') {
    const [player] = await database.db
      .select({ id: players.id })
      .from(players)
      .where(sql`lower(${players.name}) = lower(${name})`);
    if (!player) console.log(`There is no player called ${name}.`);
    else {
      await decide(
        database.db,
        player.id,
        what === 'clear' ? 'cleared' : 'limited',
        what === 'clear' ? WATCH.clearedDays : undefined,
      );
      console.log(
        what === 'clear'
          ? `${name} is left alone for ${WATCH.clearedDays} days.`
          : `${name} may not trade and is on no board, until you clear them.`,
      );
    }
  } else {
    const all = await listWatched(database.db);
    const shown =
      what === 'show' ? all.filter((one) => one.name?.toLowerCase() === name.toLowerCase()) : all;
    if (shown.length === 0) console.log('Nobody is watched.');
    for (const { name: who, playerId, standing, signs, found, fights } of shown) {
      const until = standing.until ? `, until ${stamp(standing.until)}` : '';
      console.log(`\n${who ?? playerId}: ${standing.state} since ${stamp(standing.since)}${until}`);
      if (found) for (const sign of signs) console.log(`  ${inWords(sign, found)}`);
      if (what !== 'show') continue;
      if (found) console.log(`  strikes: ${found.strikes.map(Math.round).join(' ')}`);
      if (found) console.log(`  pauses:  ${found.pauses.map(Math.round).join(' ')}`);
      for (const fight of fights) console.log(`  ${fightInWords(fight)}`);
    }
  }
} finally {
  await database.close();
}
