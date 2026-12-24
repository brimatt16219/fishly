import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { eq, sql } from 'drizzle-orm';
import type { Database } from '../db/database.ts';
import {
  type Audience,
  audienceWords,
  leaveLetter,
  letterRows,
  presentWords,
  reachOf,
  recallLetter,
} from '../db/letters.ts';
import { letters, players } from '../db/schema.ts';
import { openLiveDatabase, stamp } from './liveDatabase.ts';
import { type For, readOrder, readText, wrongWith } from './readLetter.ts';

/**
 * `pnpm post`: the letters that are out, and how many have opened each.
 * `pnpm post <whom> <file> <presents>`: what would be sent, and nothing more.
 * The same with `do` at its end: puts it into the mailboxes.
 * `pnpm post back <number> do`: takes one back from whoever has not opened it.
 * How to use it is in `docs/hosting.md`. It works on the database itself, so
 * only somebody with its address can: there is no way to it over the network.
 */
const HOW = `
To write a letter, put it in a text file: the title, an empty line, then the paragraphs.
It is only shown what would happen until "do" is at the end:
  pnpm post everybody letter.txt coins=200 bait=lugworm:10 until=2027-01-31 do
  pnpm post before=2027-01-01 letter.txt look=postcap do
  pnpm post player=Nell letter.txt fish=dock-sprat:shiny:mossback do
  pnpm post back 12 do
"everybody" is whoever has joined by now, and "anybody" whoever joins later as well.
Presents: coins=, bait=id:count, part=id:count, bobber=, look=, decor= and fish=id.`;

/** pnpm runs this in its own folder, and tells where it was asked. */
const HERE = process.env.INIT_CWD ?? process.cwd();

async function audienceOf(db: Database, to: For): Promise<Audience | undefined> {
  if (to.who === 'anybody') return {};
  if (to.who === 'everybody') return { before: new Date() };
  if (to.who === 'before') return { before: to.day };
  const [player] = await db
    .select({ id: players.id })
    .from(players)
    .where(sql`lower(${players.name}) = lower(${to.name})`);
  return player && { playerId: player.id };
}

async function list(db: Database): Promise<void> {
  const rows = await letterRows(db);
  if (rows.length === 0) console.log('There are no letters.');
  for (const { id, title, to, presents, writtenAt, endsAt, recalledAt, opened, taken } of rows) {
    const ends = recalledAt
      ? `, taken back ${stamp(recalledAt)}`
      : endsAt
        ? `, until ${stamp(endsAt)}`
        : '';
    console.log(`${String(id).padStart(4)}  ${title}`);
    console.log(`      ${stamp(writtenAt)}, to ${to}${ends}`);
    const with_ = presents.length > 0 ? ` With ${presents.map(presentWords).join(', ')},` : '';
    const took = presents.length > 0 ? ` taken out by ${taken}.` : '';
    console.log(`      Opened by ${opened}.${with_}${took}`);
  }
}

async function send(db: Database, words: readonly string[], isDoing: boolean): Promise<boolean> {
  const read = readOrder(words);
  if ('wrong' in read) {
    console.log(read.wrong);
    return false;
  }
  const { to, file, presents, until } = read.order;
  const path = resolve(HERE, file);
  if (!existsSync(path)) {
    console.log(`There is no file ${path}.`);
    return false;
  }
  const text = readText(readFileSync(path, 'utf8'), presents);
  const wrong = wrongWith(text);
  if (wrong.length > 0) {
    console.log(wrong.join('\n'));
    return false;
  }
  const audience = await audienceOf(db, to);
  if (!audience) {
    console.log(`There is no player "${to.who === 'player' ? to.name : ''}".`);
    return false;
  }
  const whom = audienceWords(audience, to.who === 'player' ? to.name : undefined);
  const reach = await reachOf(db, audience);
  console.log(
    `To ${whom}: ${reach.toLocaleString('en-GB')} ${reach === 1 ? 'player' : 'players'}.`,
  );
  console.log(`\n  ${text.title}\n`);
  for (const line of text.lines) console.log(`  ${line}\n`);
  for (const present of presents) console.log(`  + ${presentWords(present)}`);
  console.log(until ? `  Out until ${stamp(until)} UTC.` : '  Out until it is opened.');
  if (!isDoing) {
    console.log('\nNothing is sent yet. Send the same again with "do" at the end.');
    return true;
  }
  const id = await leaveLetter(db, { ...text, to: audience, ...(until && { until }) });
  console.log(`\nDone. It is letter ${id}. Whoever is playing sees the flag within a minute.`);
  return true;
}

async function takeBack(db: Database, words: readonly string[], isDoing: boolean) {
  const id = Number(words[0]);
  const [letter] = Number.isSafeInteger(id)
    ? await db.select({ title: letters.title }).from(letters).where(eq(letters.id, id))
    : [];
  if (!letter) {
    console.log('Say which letter, by its number.');
    return false;
  }
  if (!isDoing) {
    console.log(`"${letter.title}" would go from every mailbox where nobody has opened it.`);
    console.log('Nothing is done yet. Send the same again with "do" at the end.');
    return true;
  }
  const isBack = await recallLetter(db, id);
  console.log(isBack ? `"${letter.title}" is taken back.` : 'It was taken back before.');
  return true;
}

const words = process.argv.slice(2);
const isDoing = words.at(-1) === 'do';
if (isDoing) words.pop();
const database = await openLiveDatabase();
try {
  const { db } = database;
  const [first] = words;
  let isRight = true;
  if (first === undefined) {
    await list(db);
    console.log(HOW);
  } else if (first === 'back') isRight = await takeBack(db, words.slice(1), isDoing);
  else isRight = await send(db, words, isDoing);
  if (!isRight) {
    console.log(HOW);
    process.exitCode = 1;
  }
} finally {
  await database.close();
}
