import {
  giveBack,
  type MendView,
  mendLine,
  mendView,
  mendWords,
  readMend,
  wrongReason,
} from '../db/mending.ts';
import { Refused } from '../db/moving.ts';
import { openLiveDatabase, stamp } from './liveDatabase.ts';

/**
 * `pnpm mend <name>`: what a player has, and the last of their ledger.
 * `pnpm mend <name> <what> "<why>"`: what it would give back, and nothing more.
 * The same with `do` at its end: gives it, with a line in their ledger.
 * How to use it is in `docs/hosting.md`. It works on the database itself, so
 * only somebody with its address can: there is no way to it over the network.
 */
const HOW = `
To give something back, say what and why. It is only told what would happen until "do" is at the end:
  pnpm mend Nell coins 500 "Lost as the server stopped on 23 December" do
  pnpm mend Nell fish kelp-wrasse 1240 shiny coat=mossback "..." do
  pnpm mend Nell rod quayside-rod "..." do
  pnpm mend Nell bait lugworm 20 "..." do     (or: part tarred-twine 3)`;

const print = ({ name, coins, xp, rodId, isPlaying, owned, fish, counted, ledger }: MendView) => {
  const number = (value: number): string => value.toLocaleString('en-GB');
  console.log(`${name}: ${number(coins)} coins, ${number(xp)} XP, ${rodId} in hand.`);
  if (isPlaying) console.log('They are playing now, or their page has yet to let go of them.');
  const kinds = [...new Set(owned.map(({ kind }) => kind))].filter((kind) => kind !== 'fish');
  for (const kind of kinds) {
    const ids = owned
      .filter((one) => one.kind === kind)
      .map(({ id, count }) => (count > 1 ? `${id} x${count}` : id));
    console.log(`  ${kind.padEnd(8)} ${ids.join(', ')}`);
  }
  for (const kind of ['bait', 'part'] as const) {
    const held = counted.filter((one) => one.kind === kind);
    if (held.length > 0) {
      console.log(
        `  ${kind.padEnd(8)} ${held.map(({ id, count }) => `${id} x${count}`).join(', ')}`,
      );
    }
  }
  const all = owned.reduce((sum, { kind, count }) => sum + (kind === 'fish' ? count : 0), 0);
  console.log(`\nFish: ${all}${all > fish.length ? `, the last ${fish.length} of them` : ''}`);
  for (const { words, at, where } of fish) console.log(`  ${stamp(at)}  ${words}, ${where}`);
  console.log('\nThe last of their ledger:');
  for (const { at, change, balance, reason } of ledger) {
    const sign = change > 0 ? '+' : '';
    console.log(
      `  ${stamp(at)}  ${`${sign}${number(change)}`.padStart(10)}  ${number(balance).padStart(11)}  ${reason}`,
    );
  }
};

const [name = '', ...words] = process.argv.slice(2);
const isDoing = words.at(-1) === 'do';
if (isDoing) words.pop();
const database = await openLiveDatabase();
try {
  const { db } = database;
  const view = name ? await mendView(db, name) : undefined;
  if (!view) {
    console.log(name ? `There is no player "${name}".` : `Give a player's name.\n${HOW}`);
    process.exitCode = 1;
  } else if (words.length === 0) {
    print(view);
    console.log(HOW);
  } else {
    const reason = words.pop() ?? '';
    const read = readMend(words);
    const wrong = 'wrong' in read ? read.wrong : wrongReason(reason);
    if ('wrong' in read || wrong) {
      console.log(wrong);
      console.log(HOW);
      process.exitCode = 1;
    } else {
      const { mend } = read;
      console.log(`${view.name} ${isDoing ? 'gets' : 'would get'}: ${mendWords(mend)}`);
      console.log(`Their ledger ${isDoing ? 'says' : 'would say'}: ${mendLine(mend, reason)}`);
      if (!isDoing) {
        console.log('\nNothing is done yet. Send the same again with "do" at the end.');
      } else {
        await giveBack(db, view.playerId, mend, reason);
        console.log('\nDone.');
        if (view.isPlaying) {
          console.log('They are playing: they have it once they load the game again.');
        }
      }
    }
  }
} catch (error) {
  if (!(error instanceof Refused)) throw error;
  console.log(`\nNothing was done. ${error.why}`);
  process.exitCode = 1;
} finally {
  await database.close();
}
