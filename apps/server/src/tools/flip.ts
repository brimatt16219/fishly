import { flip, isSwitch, SWITCHES, switchedOff } from '../db/switches.ts';
import { openLiveDatabase } from './liveDatabase.ts';

/**
 * `pnpm switch`: prints what can be turned off without a new version, and
 * what is. `pnpm switch trading off` turns something off within half a
 * minute, and `on` turns it on again.
 */
const [name = '', way] = process.argv.slice(2);
const database = await openLiveDatabase();
try {
  if (name && isSwitch(name) && (way === 'on' || way === 'off')) {
    await flip(database.db, name, way === 'off');
  } else if (name) {
    console.log(`Say one of: ${Object.keys(SWITCHES).join(', ')}, and then on or off.\n`);
  }
  const off = await switchedOff(database.db);
  for (const [one, words] of Object.entries(SWITCHES)) {
    console.log(`${one.padEnd(8)} ${off.has(one) ? 'OFF' : 'on '}  ${words}`);
  }
} finally {
  await database.close();
}
