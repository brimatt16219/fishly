import type { LetterText, Present } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { type LetterView, MOST_BAIT } from '@fishly/shared';
import { and, desc, eq, gt, isNull, lt, or, type SQL, sql } from 'drizzle-orm';
import type { Database, Transaction } from './database.ts';
import { idOf, moving, Refused, type Who } from './moving.ts';
import { addBait, coinsChange } from './PlayerStore.ts';
import { bait, items, ledger, letterReads, letters, players, stock } from './schema.ts';
import { addStock } from './stock.ts';

/**
 * Letters from the maker of the game. One to everybody is one row, however many
 * play; a player has a row only for each they have opened. They are written by
 * the owner's command `pnpm post` and by the game itself, never over the network.
 */

/** Whom a letter is for: one player, or everybody who joined in between two moments. */
export type Audience = { playerId: string } | { after?: Date; before?: Date };

export interface NewLetter extends LetterText {
  to: Audience;
  until?: Date;
  /** For one that the game writes by itself: there is never a second of the same. */
  key?: string;
}

/** Leaves a letter in the mailboxes. Gives its number, or nothing if one of its key is there already. */
export async function leaveLetter(
  tx: Database | Transaction,
  { to, until, key, title, lines, presents }: NewLetter,
): Promise<number | undefined> {
  const [left] = await tx
    .insert(letters)
    .values({
      title,
      lines: [...lines],
      presents,
      ...(key !== undefined && { key }),
      ...(until && { endsAt: until }),
      ...('playerId' in to
        ? { playerId: to.playerId }
        : { joinedAfter: to.after ?? null, joinedBefore: to.before ?? null }),
    })
    .onConflictDoNothing({ target: letters.key })
    .returning({ id: letters.id });
  return left?.id;
}

/** The letter that every new player finds. Whoever was here before it was ever written has none. */
export async function keepWelcome(db: Database): Promise<void> {
  const { title, lines, presents } = CONTENT.post.welcome;
  const isWelcome = eq(letters.key, 'welcome');
  // Its words may be made better later: whoever opens it from then on reads those.
  const kept = await db
    .update(letters)
    .set({ title, lines: [...lines], presents })
    .where(isWelcome)
    .returning({ id: letters.id });
  if (kept.length > 0) return;
  await leaveLetter(db, { ...CONTENT.post.welcome, key: 'welcome', to: { after: new Date() } });
}

/** A letter somebody has not opened is there until it ends or is taken back. */
const isOut = (): SQL | undefined =>
  and(isNull(letters.recalledAt), or(isNull(letters.endsAt), gt(letters.endsAt, sql`now()`)));

/** Whether a letter is for a player, with their row joined to it. */
const isFor = (playerId: string): SQL | undefined =>
  or(
    eq(letters.playerId, playerId),
    and(
      isNull(letters.playerId),
      or(isNull(letters.joinedAfter), gt(players.createdAt, letters.joinedAfter)),
      or(isNull(letters.joinedBefore), lt(players.createdAt, letters.joinedBefore)),
    ),
  );

/** How many of a player's letters are shown, the newest first. */
const SHOWN = 60;

/** What is in a player's mailbox. What a letter says comes with it only once it is opened. */
export async function lettersOf(db: Database, playerId: string): Promise<LetterView[]> {
  const rows = await db
    .select({ letter: letters, openedAt: letterReads.openedAt, takenAt: letterReads.takenAt })
    .from(letters)
    .innerJoin(players, eq(players.id, playerId))
    .leftJoin(
      letterReads,
      and(eq(letterReads.letterId, letters.id), eq(letterReads.playerId, playerId)),
    )
    .where(and(isFor(playerId), or(sql`${letterReads.openedAt} is not null`, isOut())))
    .orderBy(desc(letters.id))
    .limit(SHOWN);
  return rows.map(({ letter, openedAt, takenAt }) => ({
    id: letter.id,
    title: letter.title,
    at: letter.writtenAt.getTime(),
    opened: openedAt !== null,
    ...(!openedAt && letter.endsAt && { until: letter.endsAt.getTime() }),
    ...(openedAt && {
      lines: letter.lines,
      presents: letter.presents as Present[],
      taken: takenAt !== null,
    }),
  }));
}

/** Something that changes as letters are written or taken back, so that a room asks again only then. */
export async function newestLetter(db: Database): Promise<string> {
  const [row] = await db
    .select({
      mark: sql<string>`coalesce(max(${letters.id}), 0) || ' ' || count(${letters.recalledAt})`,
    })
    .from(letters);
  return row?.mark ?? '';
}

/** Opens a letter: from now on it is kept. Refuses one that is not there for them any more. */
export async function openLetter(db: Database, who: Who, letterId: number): Promise<void> {
  const playerId = idOf(who);
  await moving(db, [who], async (tx) => {
    const [there] = await tx
      .select({ id: letters.id })
      .from(letters)
      .innerJoin(players, eq(players.id, playerId))
      .where(and(eq(letters.id, letterId), isFor(playerId), isOut()));
    if (!there) throw new Refused('gone');
    await tx.insert(letterReads).values({ playerId, letterId }).onConflictDoNothing();
  });
}

/** What came out of a letter, with the item of each fish among it; and what its reader had already. */
export interface TakenOut {
  got: { present: Present; itemId?: string }[];
  had: Present[];
}

/**
 * Takes everything out of a letter that was opened, once, with a line in the ledger for
 * each thing. Refuses with `full` if something does not fit: then all of it waits.
 * `room` is how many fish the bag still takes.
 */
export async function takePresents(
  db: Database,
  who: Who,
  letterId: number,
  room: number,
): Promise<TakenOut> {
  const playerId = idOf(who);
  return moving(db, [who], async (tx) => {
    const [taken] = await tx
      .update(letterReads)
      .set({ takenAt: sql`now()` })
      .where(
        and(
          eq(letterReads.playerId, playerId),
          eq(letterReads.letterId, letterId),
          isNull(letterReads.takenAt),
        ),
      )
      .returning({ letterId: letterReads.letterId });
    if (!taken) throw new Refused('gone');
    const [letter] = await tx.select().from(letters).where(eq(letters.id, letterId));
    const presents = (letter?.presents ?? []) as Present[];
    if (presents.filter(({ give }) => give === 'fish').length > room) throw new Refused('full');
    const out: TakenOut = { got: [], had: [] };
    for (const present of presents) {
      const given = await givePresent(tx, playerId, present);
      if (!given) {
        out.had.push(present);
        continue;
      }
      out.got.push({ present, ...given });
      await note(tx, playerId, letterId, present);
    }
    return out;
  });
}

const NEW_ONE = {} as { itemId?: string };

/** Gives one present, but for coins, which come with their line in the ledger. Nothing if they have it already. */
async function givePresent(
  tx: Transaction,
  playerId: string,
  present: Present,
): Promise<{ itemId?: string } | undefined> {
  switch (present.give) {
    case 'coins':
      return NEW_ONE;
    case 'bait': {
      const [held] = await tx
        .select({ count: bait.count })
        .from(bait)
        .where(and(eq(bait.playerId, playerId), eq(bait.baitId, present.id)));
      if ((held?.count ?? 0) + present.count > MOST_BAIT) throw new Refused('full');
      await addBait(tx, playerId, present.id, present.count);
      return NEW_ONE;
    }
    case 'part': {
      const [held] = await tx
        .select({ count: stock.count })
        .from(stock)
        .where(and(eq(stock.playerId, playerId), eq(stock.contentId, present.id)));
      if ((held?.count ?? 0) + present.count > CONTENT.stock.most) throw new Refused('full');
      await addStock(tx, playerId, { [present.id]: present.count }, 'letter');
      return NEW_ONE;
    }
    case 'fish': {
      // Neither the book nor XP: those are for what one catches.
      const { give: kind, id: contentId, ...fish } = present;
      const [item] = await tx
        .insert(items)
        .values({ playerId, kind, contentId, clean: false, ...fish })
        .returning({ itemId: items.id });
      return item;
    }
    case 'decor':
      await tx.insert(items).values({ playerId, kind: 'decor', contentId: present.id });
      return NEW_ONE;
    case 'bobber':
    case 'look': {
      // The first bobber is everybody's, and no letter may bring it. Of the rest there is one of each.
      const made = await tx
        .insert(items)
        .values({ playerId, kind: present.give, contentId: present.id })
        .onConflictDoNothing()
        .returning({ id: items.id });
      return made.length > 0 ? NEW_ONE : undefined;
    }
  }
}

/** A line in the ledger. Coins come with theirs; for all else it says what came. */
async function note(
  tx: Transaction,
  playerId: string,
  letterId: number,
  present: Present,
): Promise<void> {
  const reason = `letter ${letterId}: ${presentWords(present)}`;
  if (present.give === 'coins') {
    await coinsChange(tx, playerId, present.coins, reason);
    return;
  }
  const [player] = await tx
    .select({ coins: players.coins })
    .from(players)
    .where(eq(players.id, playerId));
  await tx.insert(ledger).values({ playerId, change: 0, balance: player?.coins ?? 0, reason });
}

/** A present in words, for the ledger and for the owner's command. */
export function presentWords(present: Present): string {
  switch (present.give) {
    case 'coins':
      return `${present.coins} coins`;
    case 'bait':
    case 'part':
      return `${present.count} x ${present.id}`;
    case 'fish': {
      const { shiny, blessed, coat, id, grams } = present;
      const words = [shiny && 'shiny', blessed && 'blessed', coat, id, `${grams} g`];
      return words.filter(Boolean).join(' ');
    }
    default:
      return `${present.give} ${present.id}`;
  }
}

// ---------------------------------------------------------------- for the owner's command

export interface LetterRow {
  id: number;
  title: string;
  lines: string[];
  presents: Present[];
  to: string;
  writtenAt: Date;
  endsAt: Date | null;
  recalledAt: Date | null;
  opened: number;
  taken: number;
}

const day = (at: Date): string => at.toISOString().slice(0, 10);

/** Whom a letter is for, in words. */
export function audienceWords(to: Audience, name = 'one player'): string {
  if ('playerId' in to) return name;
  const { after, before } = to;
  const when = [
    ...(after ? [`after ${day(after)}`] : []),
    ...(before ? [`before ${day(before)}`] : []),
  ];
  return when.length > 0 ? `everybody who joined ${when.join(' and ')}` : 'everybody';
}

/** The letters written last, with how many have opened them. */
export async function letterRows(db: Database, most = 30): Promise<LetterRow[]> {
  const counted = (what: SQL): SQL<number> =>
    sql<number>`(select count(${what})::int from letter_reads r where r.letter_id = ${letters.id})`;
  const rows = await db
    .select({
      letter: letters,
      name: players.name,
      opened: counted(sql`r.opened_at`),
      taken: counted(sql`r.taken_at`),
    })
    .from(letters)
    .leftJoin(players, eq(players.id, letters.playerId))
    .orderBy(desc(letters.id))
    .limit(most);
  return rows.map(({ letter, name, opened, taken }) => {
    const { playerId, joinedAfter, joinedBefore } = letter;
    const to: Audience = playerId
      ? { playerId }
      : {
          ...(joinedAfter && { after: joinedAfter }),
          ...(joinedBefore && { before: joinedBefore }),
        };
    return {
      ...letter,
      presents: letter.presents as Present[],
      to: audienceWords(to, name ?? undefined),
      opened,
      taken,
    };
  });
}

/** How many players a letter would reach now. */
export async function reachOf(db: Database, to: Audience): Promise<number> {
  if ('playerId' in to) return 1;
  return db.$count(
    players,
    and(
      to.after ? gt(players.createdAt, to.after) : undefined,
      to.before ? lt(players.createdAt, to.before) : undefined,
    ),
  );
}

/** Takes a letter back from everybody who has not opened it. Says whether it was still out. */
export async function recallLetter(db: Database, letterId: number): Promise<boolean> {
  const back = await db
    .update(letters)
    .set({ recalledAt: sql`now()` })
    .where(and(eq(letters.id, letterId), isNull(letters.recalledAt)))
    .returning({ id: letters.id });
  return back.length > 0;
}
