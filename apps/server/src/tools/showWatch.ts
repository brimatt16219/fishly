import { sql } from 'drizzle-orm';
import { players } from '../db/schema.ts';
import { decide, listWatched } from '../db/watch.ts';
import { WATCH } from '../watching/signs.ts';
import { fightInWords, signInWords } from '../watching/words.ts';
import { openLiveDatabase, stamp } from './liveDatabase.ts';

/**
 * `pnpm watch`: who the server thinks may be fishing by script, and why.
 * `pnpm watch show <name>` adds the numbers and the last fights, and
 * `pnpm watch clear <name>` and `pnpm watch limit <name>` decide. A flag is
 * only a reason to look: some of those named here are people.
 */
const [what = '', name = ''] = process.argv.slice(2);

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
      if (found) for (const sign of signs) console.log(`  ${signInWords(sign, found)}`);
      if (what !== 'show') continue;
      if (found) console.log(`  strikes: ${found.strikes.map(Math.round).join(' ')}`);
      if (found) console.log(`  pauses:  ${found.pauses.map(Math.round).join(' ')}`);
      for (const fight of fights) console.log(`  ${fightInWords(fight)}`);
    }
  }
} finally {
  await database.close();
}
