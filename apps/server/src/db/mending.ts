import { CONTENT } from '@fishly/content/secret';
import { averageGrams, type FishSize, type FishVariant, MOST_BAIT } from '@fishly/shared';
import { and, count, desc, eq, isNull, sql } from 'drizzle-orm';
import { fishName } from '../owner/words.ts';
import type { Database } from './database.ts';
import { moving, Refused } from './moving.ts';
import { addBait, coinsChange } from './PlayerStore.ts';
import { bait, items, ledger, players, stock } from './schema.ts';
import { addStock } from './stock.ts';

/**
 * Giving back what a player lost by a fault of ours, one thing at a time, with a
 * line in their ledger that says what and why. For the owner's command `pnpm mend`
 * (`tools/mend.ts`) and nothing else: no address of the server leads here.
 */

type Named = readonly { id: string; name: string }[];

/** What is owned once and for good, or, for a decoration, in any number. */
const THINGS = {
  rod: CONTENT.rods,
  bobber: CONTENT.bobbers,
  charm: CONTENT.charms,
  boat: CONTENT.boats,
  bag: CONTENT.bags,
  trap: CONTENT.traps.kinds,
  net: CONTENT.nets.kinds,
  key: CONTENT.keyThings,
  habitat: CONTENT.aquarium.habitats,
  // A guild's trophy has a sign of its own, which no command can write.
  decor: CONTENT.aquarium.decor.filter(({ id }) => !id.startsWith('trophy-')),
} as const satisfies Record<string, Named>;
/** What is counted. */
const COUNTED = {
  bait: CONTENT.baits,
  part: [...CONTENT.parts, ...CONTENT.relics],
} as const satisfies Record<string, Named>;

type ThingKind = keyof typeof THINGS;
type CountedKind = keyof typeof COUNTED;

export type Mend =
  | { give: 'coins'; coins: number }
  | { give: 'fish'; fishId: string; grams: number; size: FishSize; variant: FishVariant }
  | { give: 'thing'; kind: ThingKind; id: string }
  | { give: 'counted'; kind: CountedKind; id: string; count: number };

/** The most of a kind that one command gives, so that a slip of the finger is a small one. */
export const MOST_COINS = 1_000_000;
const MOST_COUNTED = 200;
/** The most a pouch holds of one thing (`stock.ts`). */
const MOST_HELD = { bait: MOST_BAIT, part: CONTENT.stock.most } as const;
const LONGEST_REASON = 200;
/** How each of these lines of the ledger begins. The table lets no other line change nothing. */
const MENDED = 'mended: ';

const whole = (word: string | undefined, most: number): number | undefined => {
  const number = Number(word);
  return word !== undefined && /^\d+$/.test(word) && number >= 1 && number <= most
    ? number
    : undefined;
};
const idsOf = (list: Named): string => list.map(({ id }) => id).join(', ');

/** The class of a weight, as a catch of it would have had. */
function sizeOf(fishId: string, grams: number): FishSize | undefined {
  const species = CONTENT.fish.find(({ id }) => id === fishId);
  if (!species) return undefined;
  const { min, max } = species.weight;
  const { tinyLeast, giantMost } = CONTENT.rules.weight;
  const kilograms = grams / 1000;
  if (kilograms < min * tinyLeast - 0.001 || kilograms > max * giantMost + 0.001) return undefined;
  return kilograms < min ? 'tiny' : kilograms > max ? 'giant' : 'normal';
}

/** Reads what is to be given back from the words of the command, or says what is wrong with them. */
export function readMend(words: readonly string[]): { mend: Mend } | { wrong: string } {
  const [kind = '', id = '', ...rest] = words;
  if (kind === 'coins') {
    const coins = whole(id, MOST_COINS);
    if (coins === undefined || rest.length > 0) {
      return { wrong: `Say how many coins, from 1 to ${MOST_COINS.toLocaleString('en-GB')}.` };
    }
    return { mend: { give: 'coins', coins } };
  }
  if (kind === 'fish') return readFish(id, rest);
  if (Object.hasOwn(THINGS, kind)) {
    const list: Named = THINGS[kind as ThingKind];
    if (!list.some((one) => one.id === id) || rest.length > 0) {
      return { wrong: `Say which ${kind}, by its id: ${idsOf(list)}` };
    }
    return { mend: { give: 'thing', kind: kind as ThingKind, id } };
  }
  if (Object.hasOwn(COUNTED, kind)) {
    const list: Named = COUNTED[kind as CountedKind];
    const many = whole(rest[0], MOST_COUNTED);
    if (!list.some((one) => one.id === id)) {
      return { wrong: `Say which ${kind}, by its id: ${idsOf(list)}` };
    }
    if (many === undefined || rest.length > 1) {
      return { wrong: `Say how many, from 1 to ${MOST_COUNTED}.` };
    }
    return { mend: { give: 'counted', kind: kind as CountedKind, id, count: many } };
  }
  const kinds = ['coins', 'fish', ...Object.keys(THINGS), ...Object.keys(COUNTED)];
  return { wrong: `Say what to give back: ${kinds.join(', ')}.` };
}

function readFish(fishId: string, rest: readonly string[]): ReturnType<typeof readMend> {
  const species = CONTENT.fish.find(({ id }) => id === fishId);
  if (!species) return { wrong: `There is no fish "${fishId}". Give its id, such as dock-sprat.` };
  const variant: FishVariant = {};
  let grams = Math.round(averageGrams(species, CONTENT.rules));
  for (const word of rest) {
    const coat = /^coat=(.+)$/.exec(word)?.[1];
    if (word === 'shiny') variant.shiny = true;
    else if (word === 'blessed') variant.blessed = true;
    else if (coat !== undefined) {
      const { coats } = CONTENT.variants;
      if (!coats.some(({ id }) => id === coat)) {
        return { wrong: `There is no coat "${coat}". There are: ${idsOf(coats)}` };
      }
      variant.coat = coat;
    } else if (/^\d+$/.test(word)) grams = Number(word);
    else return { wrong: `"${word}" is nothing a fish has. Say grams, shiny, blessed or coat=id.` };
  }
  const size = sizeOf(fishId, grams);
  if (!size) {
    const { min, max } = species.weight;
    return { wrong: `No ${species.name} weighs ${grams} g. They are from ${min} to ${max} kg.` };
  }
  return { mend: { give: 'fish', fishId, grams, size, variant } };
}

/** What a player gets, in plain words. */
export function mendWords(mend: Mend): string {
  const nameIn = (list: Named, id: string): string => list.find((one) => one.id === id)?.name ?? id;
  switch (mend.give) {
    case 'coins':
      return `${mend.coins.toLocaleString('en-GB')} ${mend.coins === 1 ? 'coin' : 'coins'}`;
    case 'fish': {
      const { shiny, blessed, coat } = mend.variant;
      const coatName = coat && nameIn(CONTENT.variants.coats, coat);
      const special = [shiny && 'Shiny', blessed && 'Blessed', coatName].filter(Boolean);
      return `${[...special, fishName(mend.fishId)].join(' ')}, ${mend.grams} g`;
    }
    case 'thing':
      return `${nameIn(THINGS[mend.kind], mend.id)} (${mend.kind})`;
    case 'counted':
      return `${mend.count} x ${nameIn(COUNTED[mend.kind], mend.id)} (${mend.kind})`;
  }
}

/** The line that goes into the ledger. */
export const mendLine = (mend: Mend, reason: string): string =>
  `${MENDED}${mendWords(mend)}. ${reason.trim()}`;

/** Why a reason will not do, if it will not. The player can read it, in the file of all we hold. */
export function wrongReason(reason: string): string | undefined {
  const words = reason.trim();
  if (words.length < 5) return 'Say why, in quotation marks: it goes into their ledger.';
  if (words.length > LONGEST_REASON) return `The reason is longer than ${LONGEST_REASON} letters.`;
  return undefined;
}

export interface MendView {
  playerId: string;
  name: string;
  coins: number;
  xp: number;
  rodId: string;
  /** A page has them, so what is given shows when they next come in. */
  isPlaying: boolean;
  /** Things by kind: each id, and how many. */
  owned: { kind: string; id: string; count: number }[];
  /** The dearest to lose, newest first: what is special, or was lately caught. */
  fish: { id: string; words: string; at: Date; where: string }[];
  counted: { kind: CountedKind; id: string; count: number }[];
  ledger: { at: Date; change: number; balance: number; reason: string }[];
}

const FISH_SHOWN = 12;
const LINES_SHOWN = 20;

/** What a player has and the last of their ledger. Nothing if there is no such player. */
export async function mendView(db: Database, name: string): Promise<MendView | undefined> {
  const [player] = await db
    .select()
    .from(players)
    .where(sql`lower(${players.name}) = lower(${name})`);
  if (!player?.name) return undefined;
  const { id: playerId, coins, xp, rodId } = player;
  const owned = await db
    .select({ kind: items.kind, id: items.contentId, count: count() })
    .from(items)
    .where(eq(items.playerId, playerId))
    .groupBy(items.kind, items.contentId)
    .orderBy(items.kind, items.contentId);
  const caught = await db
    .select()
    .from(items)
    .where(and(eq(items.playerId, playerId), eq(items.kind, 'fish')))
    .orderBy(desc(items.createdAt))
    .limit(FISH_SHOWN);
  const lines = await db
    .select()
    .from(ledger)
    .where(eq(ledger.playerId, playerId))
    .orderBy(desc(ledger.id))
    .limit(LINES_SHOWN);
  const baits = await db.select().from(bait).where(eq(bait.playerId, playerId));
  const parts = await db.select().from(stock).where(eq(stock.playerId, playerId));
  return {
    playerId,
    name: player.name,
    coins,
    xp,
    rodId,
    isPlaying: player.seatKey !== null,
    owned,
    fish: caught.map(({ id, contentId, grams, shiny, blessed, coat, createdAt, ...one }) => ({
      id,
      words: mendWords({
        give: 'fish',
        fishId: contentId,
        grams: grams ?? 0,
        size: 'normal',
        variant: { ...(shiny && { shiny }), ...(blessed && { blessed }), ...(coat && { coat }) },
      }),
      at: createdAt,
      where: one.guildId ? 'in a guild’s hall' : one.tankId ? 'in their aquarium' : 'in the bag',
    })),
    counted: [
      ...baits.map(({ baitId: id, count: many }) => ({ kind: 'bait' as const, id, count: many })),
      ...parts.map(({ contentId: id, count: many }) => ({
        kind: 'part' as const,
        id,
        count: many,
      })),
    ].filter((one) => one.count > 0),
    ledger: lines.map(({ createdAt: at, change, balance, reason }) => ({
      at,
      change,
      balance,
      reason,
    })),
  };
}

/**
 * Gives it back, with its line in the ledger, all at once or not at all. The very
 * same thing for the very same reason is given once: a command that was sent twice,
 * or whose answer was lost, gives nothing more. Refuses with a `why` that can be read.
 */
export async function giveBack(
  db: Database,
  playerId: string,
  mend: Mend,
  reason: string,
): Promise<void> {
  const wrong = wrongReason(reason);
  if (wrong) throw new Refused(wrong);
  const line = mendLine(mend, reason);
  await moving(db, [playerId], async (tx) => {
    const [before] = await tx
      .select({ at: ledger.createdAt })
      .from(ledger)
      .where(and(eq(ledger.playerId, playerId), eq(ledger.reason, line)))
      .limit(1);
    if (before) {
      throw new Refused(
        `They were given just this for just this reason on ${before.at.toISOString().slice(0, 10)}. If they are to have it twice, say why in other words.`,
      );
    }
    if (mend.give === 'coins') {
      await coinsChange(tx, playerId, mend.coins, line);
      return;
    }
    if (mend.give === 'fish') {
      const { fishId, grams, size, variant } = mend;
      // Neither the book, the XP nor a rod's count: those are for what is caught.
      await tx.insert(items).values({
        playerId,
        kind: 'fish',
        contentId: fishId,
        grams,
        size,
        clean: false,
        ...variant,
      });
    } else if (mend.give === 'thing') {
      const { kind, id } = mend;
      const [first] = kind === 'rod' || kind === 'bobber' || kind === 'bag' ? THINGS[kind] : [];
      const isTheirs = and(
        eq(items.playerId, playerId),
        eq(items.kind, kind),
        eq(items.contentId, id),
        isNull(items.guildId),
      );
      if (kind !== 'decor' && (first?.id === id || (await tx.$count(items, isTheirs)) > 0)) {
        throw new Refused('They have it already.');
      }
      await tx.insert(items).values({ playerId, kind, contentId: id });
    } else {
      const { kind, id, count: many } = mend;
      const [held] =
        kind === 'bait'
          ? await tx
              .select({ count: bait.count })
              .from(bait)
              .where(and(eq(bait.playerId, playerId), eq(bait.baitId, id)))
          : await tx
              .select({ count: stock.count })
              .from(stock)
              .where(and(eq(stock.playerId, playerId), eq(stock.contentId, id)));
      const has = held?.count ?? 0;
      if (has + many > MOST_HELD[kind]) {
        throw new Refused(`They have ${has} of it, and can hold ${MOST_HELD[kind]}.`);
      }
      if (kind === 'bait') await addBait(tx, playerId, id, many);
      else await addStock(tx, playerId, { [id]: many }, line);
    }
    // No coins change, but the line stands among those that say how everything came and went.
    const [player] = await tx
      .select({ coins: players.coins })
      .from(players)
      .where(eq(players.id, playerId));
    const balance = player?.coins ?? 0;
    await tx.insert(ledger).values({ playerId, change: 0, balance, reason: line });
  });
}
