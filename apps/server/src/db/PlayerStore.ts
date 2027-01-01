import { type AreaId, BOOK, type CharacterLook, type Recipe } from '@fishly/content';
import {
  type BookRecord,
  type BossRecord,
  type CaughtFish,
  type DropRoll,
  emptyStore,
  type FindCount,
  type Findings,
  type FishVariant,
  GUIDE_FINISHED,
  type HallStore,
  type HuntRecord,
  type LostFish,
  type PetKept,
  type PieceView,
  type Planted,
  type QuestRecord,
  type Rate,
  type RequestRecord,
  type RodEnchants,
  type RodRecord,
  type Thing,
  type TrophyView,
  variantOf,
  type WeekProgress,
  type WeekTask,
} from '@fishly/shared';
import {
  and,
  asc,
  desc,
  eq,
  getTableColumns,
  inArray,
  isNotNull,
  isNull,
  lt,
  lte,
  ne,
  sql,
} from 'drizzle-orm';
import { nextNameChange } from '../auth/names.ts';
import type { SavedStock, Stock } from '../room/Pouch.ts';
import type { SavedTrap } from '../room/Traps.ts';
import { carryOver } from './bars.ts';
import { standBook } from './boards.ts';
import { accountOf, areOneAccount, faceOf, idsOf, newCharacter, ofSignIn } from './characters.ts';
import type { Database, Transaction } from './database.ts';
import {
  claim,
  databaseCode,
  giveUp,
  idOf,
  moving,
  Refused,
  type SeatKey,
  type Who,
} from './moving.ts';
import { loadPets } from './pets.ts';
import { landedOnRod } from './rodCatches.ts';
import {
  accounts,
  altarDrawn,
  authUser,
  bait,
  beds,
  blocks,
  bossRecords,
  furniture,
  guestStickers,
  halls,
  huntRecords,
  items,
  ledger,
  lostFish,
  players,
  quests,
  reports,
  requests,
  rodCatches,
  rodEnchants,
  speciesProgress,
  stock,
  stockLog,
  tanks,
  traps,
  trophies,
  weeks,
  weekTasks,
} from './schema.ts';
import { addStock, landDrops, takeStock } from './stock.ts';
import { keepWhereabouts, type Whereabouts } from './whereabouts.ts';

/** What the game needs of a saved player when they join. */
export interface SavedPlayer {
  id: string;
  /** Whose character it is. */
  accountId: string;
  /** The name they had last time, if any. */
  name: string | null;
  xp: number;
  coins: number;
  rodId: string;
  /** Their book: what they have caught of each species, by fish id. */
  book: BookRecord[];
  /** Their look as saved, unchecked; nothing until they have made their character. */
  look: unknown;
  /** Whether they may choose their body once more. */
  canRemake: boolean;
  /** The fish in their bag, oldest first. */
  fish: SavedFish[];
  /** The rods they have bought. The first rod is everyone's and is not listed. */
  rods: string[];
  /** What came in on each rod, by its id. */
  landedWith: Record<string, RodRecord>;
  /** How many of each bait they have, by id. */
  baits: Record<string, number>;
  /** The bobbers and charms they own, by id. The first bobber is everyone's and is not listed. */
  bobbers: string[];
  charms: string[];
  /** The bags they have bought. The first is everyone's and is not listed. */
  bags: string[];
  /** The boats they have bought or earned. */
  boats: string[];
  /** The bait for the hook and the bobber in use, if chosen, and the charms worn, all unchecked. */
  bait: string | null;
  bobber: string | null;
  worn: string[];
  /** The players they have blocked, oldest first. */
  blocks: SavedBlock[];
  /** Where they are in the guided first catch. */
  guideStep: number;
  /** Whether another character of the account has begun: they need not be shown how. Asked only while this one is in the guide. */
  knowsWay: boolean;
  /** The id of the title they wear, unchecked, if any. */
  title: string | null;
  /** The places in the sea they have landed on, unchecked. */
  visited: string[];
  /** Where they were last, as `Whereabouts`, unchecked. */
  whereabouts: unknown;
  /** The town whose inn has their bed, unchecked, if they have one. */
  inn: string | null;
  sea: SavedFinds;
  hall: SavedHall;
  quests: QuestRecord[];
  requests: RequestRecord[];
  bosses: SavedBossRecord[];
  hunts: SavedHuntRecord[];
  /** Their parts and relics, by id. */
  stock: Record<string, SavedStock>;
  /** What the workbench made that is made once, besides gear; and the recipe they follow, unchecked. */
  traps: string[];
  nets: string[];
  keys: string[];
  recipe: string | null;
  /** What the altar put on each rod, by its id, and what they have drawn since each pool was full; unchecked. */
  enchants: Record<string, RodEnchants>;
  drawn: string[];
  /** Whether they have been down to the altar, and got its keeper's gift. */
  beenBelow: boolean;
  /** The last Tide Table they were dealt, if any, and how many they filled. */
  week: SavedWeek | null;
  cards: number;
  /** The net over their stern, unchecked, and their traps in the water. */
  net: string | null;
  trapsOut: SavedTrap[];
  /** What grows in their bed at Cinderbloom Beds, if anything. */
  bed: Planted | null;
  /** What got away from them and is kept (`room/Unlanded.ts`). */
  lost: LostFish[];
  /** The animals they have met, and won. */
  pets: PetKept[];
}

/** A Tide Table as saved. */
export interface SavedWeek {
  week: number;
  swaps: number;
  prizes: number;
  /** In the order of their places. */
  tasks: SavedTask[];
}

export type SavedTask = WeekTask & WeekProgress;

/** A draw at the altar: what is spent, what comes, and what goes for it. */
export interface Draw {
  relicId: string;
  rodId: string;
  slot: keyof RodEnchants;
  enchantId: string;
  /** What the rod wore there. */
  instead: string | null;
  /** What it wore in the other slot, where one that fills both comes or goes. */
  also: string | null;
  /** The enchants that are in their pool again, when this draw began a new round. */
  again: readonly string[];
}

/** What moved on a Tide Table, and all it pays. */
export interface WeekMoved {
  week: number;
  /** Each job that moved, by its place, as it stands now. */
  tasks: readonly (SavedTask & { slot: number })[];
  pay: Pay;
  /** How many of the week's prizes have now been given, if this gives any. */
  prizes?: number;
  /** The table is full. */
  card: boolean;
  things: readonly Thing[];
}

/** Why a line of `stock_log` is there: the gift of a player's first visit to the altar. */
const FIRST_VISIT = 'first visit';

/** What a player has done against a boss, with the fish it still owes them in its coat. */
export interface SavedBossRecord extends BossRecord {
  coated: number;
}

/** What one fight against a boss brought a player. */
export interface BossSpoils {
  boss: string;
  /** The fight's own id. */
  fight: string;
  won: boolean;
  hits: number;
  coated: number;
  pay: Pay;
}

/** What a player has done in one of the hunts, with what keeps them from being paid twice. */
export interface SavedHuntRecord extends HuntRecord {
  lastVisit: string;
  /** The last week that one of these brought their guild something. */
  scoredWeek: number;
}

/** A visit of a great fish that a player had a part in. */
export interface HuntMet {
  hunt: string;
  visit: string;
  landed: boolean;
  /** Players who had a part in it, with them. */
  company: number;
  /** The week it brings their guild something in, if it does. */
  scores?: number;
}

/** Something to wear, which is kept among the things a player owns. */
export interface Clothing {
  kind: 'look';
  id: string;
}

/** What a quest or a delivery pays. */
export interface Pay {
  coins: number;
  xp: number;
  bait?: { id: string; count: number } | undefined;
  /** A rod won with it. */
  rod?: string | undefined;
  stock?: Stock | undefined;
}

/** A tank in a player's aquarium hall. Its places are unchecked. */
export interface SavedTank {
  id: string;
  habitat: string;
  plants: string[];
  ornaments: string[];
  light: string | null;
}

/** A player's aquarium hall. */
export interface SavedHall {
  tanks: SavedTank[];
  /** The habitats they have bought; and each decoration, once for every copy. */
  habitats: string[];
  decor: string[];
  /** What the signs of their guild trophies say. */
  trophies: TrophyView[];
  /** Their furniture. A guild's hall has none. */
  pieces?: PieceView[];
  fish: { tankId: string; fish: SavedFish }[];
  /** Whether visitors may come in. */
  open: boolean;
  /** What its fish have earned and not been asked for yet. */
  store: HallStore;
  /** The latest stickers in its guest book, newest first. */
  guests: SavedSticker[];
}

/** A sticker in a guest book, and who left it. */
export interface SavedSticker {
  visitorId: string;
  name: string | null;
  sticker: string;
  /** Such as "2026-12-22". */
  day: string;
}

/** A hall that visitors may enter. */
export interface OpenHall {
  playerId: string;
  name: string;
  fish: number;
}

/** What a player has found at sea (`flotsam.ts` in packages/shared). */
export interface SavedFinds {
  count: FindCount;
  /** Where their map says to dig, or nothing without one. */
  burial: string | null;
  chests: number;
}

/** A player someone has blocked: the block's id, and who. */
export interface SavedBlock {
  id: string;
  /** Whose characters are blocked, all of them, and which those are. */
  accountId: string;
  playerIds: string[];
  name: string | null;
}

/** A report as saved: who reported whom, for what and why, the message or name and the lines around it. */
export interface NewReport {
  /** A line of chat if left out. */
  kind?: 'chat' | 'name' | 'play' | 'trade' | 'guild';
  /** For a trade, its id. For a guild its id, name, tag and crest as they were. */
  about?: unknown;
  reporterId: string;
  reportedId: string;
  reason: string;
  said: string;
  shown: string;
  context: { name: string; playerId: string | null; text: string; at: string }[];
}

/** A fish in a player's bag, as saved. */
export interface SavedFish extends FishVariant {
  id: string;
  fishId: string;
  grams: number;
  size: CaughtFish['size'];
  clean: boolean;
  favourite: boolean;
  /** It came out of a trap or a net, and not on the line. */
  offLine?: true;
  /** When it came into the bag, in milliseconds since 1970: some people want theirs fresh. */
  landedAt?: number;
  /** For one that came by a trade: when, in milliseconds since 1970, and who caught it. */
  tradedAt?: number;
  catcher?: string;
}

/** For a traded fish whose catcher is gone, or blocked, or has no name. */
export const NOBODY_NAMED = 'another angler';

/** A change to a player's coins that would take them below nothing. */
export class NotEnoughCoins extends Refused {
  constructor(message: string) {
    super('coins', message);
  }
}

/** A player as sign-in knows them: enough to greet them, without all they own. */
export type KnownPlayer = Pick<SavedPlayer, 'id' | 'name' | 'look' | 'canRemake'> & {
  /** When the whole account is deleted, if they have asked for it. */
  leavesAt: Date | null;
};

/**
 * Where a signed-in person stands: not set up yet; known, with no character
 * chosen that can be played; or with the one they play.
 */
export type SignedIn =
  | { state: 'new' }
  | { state: 'none'; accountId: string; leavesAt: Date | null }
  | { state: 'ready'; accountId: string; player: KnownPlayer };

/** The result of changing a name. */
export type NameChange =
  { ok: true } | { ok: false; problem: 'taken' } | { ok: false; problem: 'wait'; until: Date };

/** The most stickers of a guest book that are shown. */
export const GUESTS_SHOWN = 60;
/** The most halls listed at once. */
const HALLS_LISTED = 30;

/** Whether an error is PostgreSQL refusing a second copy of a unique value. */
const isDuplicate = (error: unknown): boolean => databaseCode(error) === '23505';

/**
 * Reads and writes players. Every write that changes more than one table is
 * one transaction, so a catch is either wholly saved or not at all.
 */
export class PlayerStore {
  /** For what is saved by modules of its own beside this one (`watch.ts`, `friends.ts`, `trade.ts`). */
  readonly db: Database;

  constructor(db: Database) {
    this.db = db;
  }

  /** Takes a player for one page, which waits for any other to finish (`moving.ts`). */
  claim(playerId: string, how?: Parameters<typeof claim>[2]): Promise<SeatKey> {
    return claim(this.db, playerId, how);
  }

  /** Lets go of them, as the page's last write, with where they were. */
  giveUp(seat: SeatKey, whereabouts?: Whereabouts): Promise<void> {
    return giveUp(this.db, seat, whereabouts);
  }

  /** Keeps where they are, for the way back. */
  keepWhereabouts(seat: SeatKey, whereabouts: Whereabouts): Promise<void> {
    return keepWhereabouts(this.db, seat, whereabouts);
  }

  /** Every change to what one player has goes through here. */
  private change<T>(who: Who, run: (tx: Transaction, playerId: string) => Promise<T>): Promise<T> {
    return moving(this.db, [who], (tx) => run(tx, idOf(who)));
  }

  /**
   * The development stand-in for sign-in (until task 1.8): the player whose
   * browser keeps this random key, made on first use with the given rod.
   */
  async devPlayer(key: string, firstRodId: string): Promise<SavedPlayer> {
    return this.forAccount('dev', key, firstRodId);
  }

  /** The player under an account, made on first use. For the development stand-in. */
  private async forAccount(
    provider: string,
    subject: string,
    firstRodId: string,
  ): Promise<SavedPlayer> {
    const id = await this.db.transaction(async (tx) => {
      const [account] = await tx
        .insert(accounts)
        .values({ provider, subject })
        .onConflictDoUpdate({
          target: [accounts.provider, accounts.subject],
          // Touch nothing that matters; the update only makes the row come back.
          set: { provider },
        })
        .returning({ id: accounts.id });
      if (!account) throw new Error('No account was made or found');
      // The account's row is held from here, so two pages at once make one player between them.
      const [player] = await tx
        .update(players)
        .set({ lastSeenAt: sql`now()` })
        .where(eq(players.accountId, account.id))
        .returning({ id: players.id });
      if (player) return player.id;
      const [made] = await tx
        .insert(players)
        .values({ accountId: account.id, rodId: firstRodId })
        .returning({ id: players.id });
      if (!made) throw new Error('No player was made or found');
      return made.id;
    });
    return this.load(id);
  }

  async load(playerId: string): Promise<SavedPlayer> {
    const [player] = await this.db
      .select({ ...getTableColumns(players), accountLeavesAt: accounts.leavesAt })
      .from(players)
      .innerJoin(accounts, eq(accounts.id, players.accountId))
      .where(eq(players.id, playerId));
    if (!player) throw new Error(`No player ${playerId}`);
    const caught = await this.db
      .select({
        fishId: speciesProgress.fishId,
        catches: speciesProgress.catches,
        heaviestGrams: speciesProgress.heaviestGrams,
        giant: speciesProgress.giant,
        tiny: speciesProgress.tiny,
        shiny: speciesProgress.shiny,
        blessed: speciesProgress.blessed,
        coats: speciesProgress.coats,
        sinceShiny: speciesProgress.sinceShiny,
        firstCaughtAt: speciesProgress.firstCaughtAt,
      })
      .from(speciesProgress)
      .where(eq(speciesProgress.playerId, playerId))
      .orderBy(asc(speciesProgress.fishId));
    const owned = await this.db
      .select({ ...getTableColumns(items), catcher: players.name })
      .from(items)
      .leftJoin(players, eq(players.id, items.caughtBy))
      .where(eq(items.playerId, playerId))
      .orderBy(asc(items.createdAt), asc(items.id));
    const baits = await this.db
      .select({ id: bait.baitId, count: bait.count })
      .from(bait)
      .where(eq(bait.playerId, playerId));
    const [bed] = await this.db.select().from(beds).where(eq(beds.playerId, playerId));
    const gone = await this.db
      .select()
      .from(lostFish)
      .where(eq(lostFish.playerId, playerId))
      .orderBy(asc(lostFish.lostAt), asc(lostFish.id));
    const ownedOf = (kind: string): string[] =>
      owned.filter((item) => item.kind === kind).map((item) => item.contentId);
    const blocked = await this.db
      .select({
        id: blocks.id,
        accountId: accounts.id,
        playerIds: idsOf(sql`${accounts.id}`),
        name: players.name,
      })
      .from(blocks)
      .innerJoin(accounts, eq(accounts.id, blocks.blockedId))
      .leftJoin(players, sql`${players.id} = ${faceOf(sql`${accounts.id}`)}`)
      .where(eq(blocks.blockerId, player.accountId))
      .orderBy(asc(blocks.createdAt), asc(blocks.id));
    const hallTanks = await this.db
      .select({
        id: tanks.tankId,
        habitat: tanks.habitat,
        plants: tanks.plants,
        ornaments: tanks.ornaments,
        light: tanks.light,
      })
      .from(tanks)
      .where(eq(tanks.playerId, playerId));
    const pieces = await this.db
      .select()
      .from(furniture)
      .where(eq(furniture.playerId, playerId))
      .orderBy(asc(furniture.createdAt), asc(furniture.id));
    const [hall] = await this.db.select().from(halls).where(eq(halls.playerId, playerId));
    const guests = await this.db
      .select({
        visitorId: guestStickers.visitorId,
        name: players.name,
        sticker: guestStickers.sticker,
        day: guestStickers.day,
      })
      .from(guestStickers)
      .innerJoin(players, eq(players.id, guestStickers.visitorId))
      .where(eq(guestStickers.ownerId, playerId))
      .orderBy(desc(guestStickers.createdAt))
      .limit(GUESTS_SHOWN);
    const taken = await this.db
      .select()
      .from(quests)
      .where(eq(quests.playerId, playerId))
      .orderBy(asc(quests.createdAt), asc(quests.questId));
    const lying = await this.db
      .select()
      .from(traps)
      .where(eq(traps.playerId, playerId))
      .orderBy(asc(traps.place));
    const pouch = await this.db.select().from(stock).where(eq(stock.playerId, playerId));
    const worn = await this.db.select().from(rodEnchants).where(eq(rodEnchants.playerId, playerId));
    const enchants: Record<string, RodEnchants> = {};
    for (const { rodId, slot, enchantId } of worn) {
      enchants[rodId] = { ...enchants[rodId], [slot === 2 ? 'second' : 'first']: enchantId };
    }
    const counted = await this.db
      .select()
      .from(rodCatches)
      .where(eq(rodCatches.playerId, playerId));
    const drawn = await this.db
      .select({ id: altarDrawn.enchantId })
      .from(altarDrawn)
      .where(eq(altarDrawn.playerId, playerId))
      .orderBy(asc(altarDrawn.enchantId));
    const been = await this.db
      .select({ id: stockLog.id })
      .from(stockLog)
      .where(and(eq(stockLog.playerId, playerId), eq(stockLog.reason, FIRST_VISIT)))
      .limit(1);
    const others =
      player.guideStep === GUIDE_FINISHED
        ? []
        : await this.db
            .select({ id: players.id })
            .from(players)
            .where(
              and(
                eq(players.accountId, player.accountId),
                ne(players.id, playerId),
                ne(players.guideStep, 0),
              ),
            )
            .limit(1);
    const week = await this.lastWeek(playerId);
    const asked = await this.db.select().from(requests).where(eq(requests.playerId, playerId));
    const fought = await this.db
      .select()
      .from(bossRecords)
      .where(eq(bossRecords.playerId, playerId));
    const hunted = await this.db
      .select()
      .from(huntRecords)
      .where(eq(huntRecords.playerId, playerId));
    // Few have any: they are asked for only by somebody who has.
    const won = ownedOf('decor').some((id) => id.startsWith('trophy-'))
      ? await this.db
          .select({
            id: items.contentId,
            month: trophies.month,
            place: trophies.place,
            guild: trophies.guild,
          })
          .from(trophies)
          .innerJoin(items, eq(items.id, trophies.itemId))
          .where(eq(items.playerId, playerId))
          .orderBy(desc(trophies.month))
      : [];
    const fish = owned
      // One kept in a guild's hall is in neither the bag nor the player's own hall.
      .filter((item) => item.kind === 'fish' && item.guildId === null)
      .map((item) => ({
        tankId: item.tankId,
        fish: {
          id: item.id,
          fishId: item.contentId,
          grams: item.grams ?? 0,
          size: (item.size ?? 'normal') as CaughtFish['size'],
          clean: item.clean ?? false,
          favourite: item.favourite,
          landedAt: item.createdAt.getTime(),
          ...(item.by !== 'rod' && { offLine: true as const }),
          ...variantOf(item),
          ...(item.tradedAt && {
            tradedAt: item.tradedAt.getTime(),
            catcher: blocked.some(({ playerIds }) => playerIds.includes(item.caughtBy ?? ''))
              ? NOBODY_NAMED
              : (item.catcher ?? NOBODY_NAMED),
          }),
        },
      }));
    return {
      id: player.id,
      accountId: player.accountId,
      name: player.name,
      xp: player.xp,
      coins: player.coins,
      rodId: player.rodId,
      book: caught.map(({ firstCaughtAt, ...record }) => ({
        ...record,
        firstAt: firstCaughtAt.getTime(),
      })),
      look: player.look ?? null,
      canRemake: player.canRemake,
      fish: fish.filter(({ tankId }) => tankId === null).map((held) => held.fish),
      rods: ownedOf('rod'),
      landedWith: Object.fromEntries(
        counted.map(({ rodId, landed, special, heaviestGrams: grams, heaviestFish: fishId }) => [
          rodId,
          { landed, special, grams, fishId },
        ]),
      ),
      baits: Object.fromEntries(baits.map(({ id, count }) => [id, count])),
      bobbers: ownedOf('bobber'),
      charms: ownedOf('charm'),
      bags: ownedOf('bag'),
      boats: ownedOf('boat'),
      traps: ownedOf('trap'),
      nets: ownedOf('net'),
      keys: ownedOf('key'),
      recipe: player.recipeId,
      enchants,
      drawn: drawn.map(({ id }) => id),
      beenBelow: been.length > 0,
      week,
      cards: player.cards,
      net: player.netId,
      trapsOut: lying.map(({ playerId: _, since, left, ...trap }) => ({
        ...trap,
        area: trap.area as AreaId,
        since: since.getTime(),
        left: left.map((at) => at.getTime()),
      })),
      pets: await loadPets(this.db, playerId),
      bed: bed ? { fishId: bed.fishId, at: bed.plantedAt.getTime() } : null,
      lost: gone.map(({ playerId: _, lostAt, toldAt, landedAt, ...one }) => ({
        ...one,
        size: one.size as LostFish['size'],
        rarity: one.rarity as LostFish['rarity'],
        splash: one.splash as LostFish['splash'],
        how: one.how as LostFish['how'],
        area: one.area as LostFish['area'],
        at: lostAt.getTime(),
        ...(toldAt && { toldAt: toldAt.getTime() }),
        ...(landedAt && { landedAt: landedAt.getTime() }),
      })),
      bait: player.baitId,
      bobber: player.bobberId,
      worn: player.charms,
      blocks: blocked,
      guideStep: player.guideStep,
      knowsWay: others.length > 0,
      title: player.title,
      visited: player.visited,
      whereabouts: player.whereabouts,
      inn: player.inn,
      sea: {
        count: { hour: player.findHour, finds: player.finds },
        burial: player.burial,
        chests: player.chests,
      },
      hall: {
        tanks: hallTanks,
        habitats: ownedOf('habitat'),
        decor: ownedOf('decor'),
        pieces: pieces.map(({ id, kind, paint, x, z, turn, fish: cast, grams }) => ({
          id,
          kind,
          paint,
          ...(x !== null && z !== null && turn !== null && { at: { x, z, turn } }),
          ...(cast !== null && grams !== null && { fish: { id: cast, grams } }),
        })),
        trophies: won,
        fish: fish.flatMap(({ tankId, fish: held }) =>
          tankId === null ? [] : [{ tankId, fish: held }],
        ),
        open: (hall?.open ?? true) && !player.leavesAt && !player.accountLeavesAt,
        store: hall
          ? {
              coins: hall.coins,
              xp: hall.xp,
              bait: hall.bait,
              hours: hall.hours,
              at: hall.settledAt.getTime(),
              food: hall.food,
              fedUntil: hall.fedUntil?.getTime() ?? 0,
            }
          : emptyStore(Date.now()),
        guests,
      },
      quests: taken.map(({ questId, step, count, found, doneAt }) => ({
        quest: questId,
        step,
        count,
        found,
        done: doneAt !== null,
        ...(doneAt && { doneAt: doneAt.getTime() }),
      })),
      requests: asked.map(({ personId, fishId, wants, done, since }) => ({
        person: personId,
        // Asked for when people still asked for one fish at a time.
        wants: wants.length === 0 && fishId !== null ? [fishId] : wants,
        done,
        since: since?.getTime() ?? 0,
      })),
      bosses: fought.map(({ bossId, wins, coated, fewestHits, firstWonAt }) => ({
        boss: bossId,
        wins,
        coated,
        fewestHits,
        firstWon: firstWonAt?.getTime() ?? 0,
      })),
      hunts: hunted.map(({ huntId, firstLandedAt, playerId: _, ...record }) => ({
        ...record,
        hunt: huntId,
        firstLanded: firstLandedAt?.getTime() ?? 0,
      })),
      stock: Object.fromEntries(
        pouch.map(({ contentId, count, since, known }) => [contentId, { count, since, known }]),
      ),
    };
  }

  private async lastWeek(playerId: string): Promise<SavedWeek | null> {
    const [last] = await this.db
      .select()
      .from(weeks)
      .where(eq(weeks.playerId, playerId))
      .orderBy(desc(weeks.week))
      .limit(1);
    if (!last) return null;
    const { week, swaps, prizes } = last;
    const tasks = await this.db
      .select({
        kindId: weekTasks.kindId,
        about: weekTasks.about,
        goal: weekTasks.goal,
        coins: weekTasks.coins,
        xp: weekTasks.xp,
        count: weekTasks.count,
        seen: weekTasks.seen,
      })
      .from(weekTasks)
      .where(and(eq(weekTasks.playerId, playerId), eq(weekTasks.week, week)))
      .orderBy(asc(weekTasks.slot));
    return { week, swaps, prizes, tasks };
  }

  /** Keeps a player's look. The room and the account routes check it first. `remade` uses up a second choice of body. */
  async setLook(who: Who, look: CharacterLook, remade = false): Promise<void> {
    await this.change(who, async (tx, playerId) => {
      await tx
        .update(players)
        .set({ look, ...(remade && { canRemake: false }) })
        .where(eq(players.id, playerId));
    });
  }

  /**
   * Where a signed-in person, by their sign-in id, stands, and which of their
   * characters they play. An account that never chose plays the one seen last. `plays`:
   * they are about to, and are seen now.
   */
  async signedIn(userId: string, plays = false): Promise<SignedIn> {
    const [account] = await this.db.select().from(accounts).where(ofSignIn(userId));
    if (!account?.ageCheckedAt) return { state: 'new' };
    const { id: accountId, playing, leavesAt } = account;
    const [player] = await this.db
      .select({
        id: players.id,
        name: players.name,
        look: players.look,
        canRemake: players.canRemake,
      })
      .from(players)
      .where(
        and(
          eq(players.accountId, accountId),
          isNotNull(players.name),
          isNull(players.leavesAt),
          playing === null ? undefined : eq(players.id, playing),
        ),
      )
      .orderBy(desc(players.lastSeenAt))
      .limit(1);
    if (!player) return { state: 'none', accountId, leavesAt };
    if (plays) {
      await this.db
        .update(players)
        .set({ lastSeenAt: sql`now()` })
        .where(eq(players.id, player.id));
    }
    return { state: 'ready', accountId, player: { ...player, leavesAt } };
  }

  /**
   * Makes the first character for someone who has signed in, passed the age check and
   * picked a free name. Only now is anything about them kept besides sign-in.
   * The name must already have passed `checkName`. With `barKey`, what held of
   * somebody who signed in the same way and deleted their account holds again.
   */
  async setUp(
    userId: string,
    name: string,
    firstRodId: string,
    barKey?: Buffer,
  ): Promise<{ ok: true; player: SavedPlayer } | { ok: false; problem: 'taken' }> {
    try {
      const id = await this.db.transaction(async (tx) => {
        const [account] = await tx
          .insert(accounts)
          .values({ provider: 'auth', subject: userId, ageCheckedAt: sql`now()` })
          .onConflictDoUpdate({
            target: [accounts.provider, accounts.subject],
            set: { ageCheckedAt: sql`now()` },
          })
          .returning({ id: accounts.id });
        if (!account) throw new Error('No account was made or found');
        // Asked for twice at once, the second waited for the account's row, and the first name stands.
        const [there] = await tx
          .select({ id: players.id })
          .from(players)
          .where(eq(players.accountId, account.id))
          .limit(1);
        if (there) return there.id;
        const playerId = await newCharacter(tx, account.id, firstRodId, name);
        if (barKey) await carryOver(tx, { accountId: account.id, playerId, userId }, barKey);
        return playerId;
      });
      return { ok: true, player: await this.load(id) };
    } catch (error) {
      if (isDuplicate(error)) return { ok: false, problem: 'taken' };
      throw error;
    }
  }

  /**
   * Gives a player a new name: the first change is free, then one each
   * NAME_CHANGE_DAYS. The name must already have passed `checkName`.
   */
  async changeName(playerId: string, name: string, now: Date): Promise<NameChange> {
    const [player] = await this.db
      .select({ changedAt: players.nameChangedAt })
      .from(players)
      .where(eq(players.id, playerId));
    if (!player) throw new Error(`No player ${playerId}`);
    const until = nextNameChange(player.changedAt);
    if (until && until > now) return { ok: false, problem: 'wait', until };
    try {
      // Asked for twice at once, only the first finds the last change as it was read.
      const changed = await this.db
        .update(players)
        .set({ name, nameChangedAt: now })
        .where(
          and(
            eq(players.id, playerId),
            player.changedAt
              ? eq(players.nameChangedAt, player.changedAt)
              : isNull(players.nameChangedAt),
          ),
        )
        .returning({ id: players.id });
      if (changed.length > 0) return { ok: true };
      return { ok: false, problem: 'wait', until: nextNameChange(now) ?? now };
    } catch (error) {
      if (isDuplicate(error)) return { ok: false, problem: 'taken' };
      throw error;
    }
  }

  /** When a player may next change their name; undefined while the free change is unused. */
  async nextNameChange(playerId: string): Promise<Date | undefined> {
    const [player] = await this.db
      .select({ changedAt: players.nameChangedAt })
      .from(players)
      .where(eq(players.id, playerId));
    return player ? nextNameChange(player.changedAt) : undefined;
  }

  /**
   * Forgets someone who signed in but was turned away by the age check: their
   * sign-in record, sessions and anything under it.
   */
  async forgetSignIn(userId: string): Promise<void> {
    await this.db.transaction(async (tx) => {
      await tx
        .delete(accounts)
        .where(and(eq(accounts.provider, 'auth'), eq(accounts.subject, userId)));
      await tx.delete(authUser).where(eq(authUser.id, userId));
    });
  }

  async setRod(who: Who, rodId: string): Promise<void> {
    await this.change(who, async (tx, playerId) => {
      await tx.update(players).set({ rodId }).where(eq(players.id, playerId));
    });
  }

  /** Keeps the bait for the hook, the bobber in use and the charms worn. The room checks them. */
  async setGear(
    who: Who,
    gear: { bait: string | null; bobber: string; worn: readonly string[] },
  ): Promise<void> {
    await this.change(who, async (tx, playerId) => {
      await tx
        .update(players)
        .set({ baitId: gear.bait, bobberId: gear.bobber, charms: [...gear.worn] })
        .where(eq(players.id, playerId));
    });
  }

  /** Buys bait: the coins go, with a ledger line, and the pieces are added. */
  async buyBait(who: Who, baitId: string, count: number, price: number): Promise<number> {
    return this.change(who, async (tx, playerId) => {
      const coins = await coinsChange(tx, playerId, -price, `bought ${count} ${baitId}`);
      await addBait(tx, playerId, baitId, count);
      return coins;
    });
  }

  /** A bite took one piece of bait. */
  async useBait(who: Who, baitId: string): Promise<void> {
    await this.change(who, async (tx, playerId) => {
      await tx
        .update(bait)
        .set({ count: sql`${bait.count} - 1` })
        .where(and(eq(bait.playerId, playerId), eq(bait.baitId, baitId)));
    });
  }

  /** Gives a player charms, bobbers and boats they have earned, for good. */
  async give(who: Who, things: readonly Thing[]): Promise<void> {
    if (things.length === 0) return;
    await this.change(who, async (tx, playerId) => {
      await giveThings(tx, playerId, things);
    });
  }

  /**
   * Blows a bobber at the kiln: the fish, the part, the bait and the coins go and the
   * bobber comes, all at once or not at all. Refuses one the player has already.
   */
  async blow(
    who: Who,
    load: { fish: string; partId: string; baitId: string; coins: number; bobberId: string },
  ): Promise<void> {
    const reason = `blew ${load.bobberId}`;
    try {
      await this.change(who, async (tx, playerId) => {
        await tx.insert(items).values({ playerId, kind: 'bobber', contentId: load.bobberId });
        await handOver(tx, playerId, [load.fish]);
        await takeStock(tx, playerId, { [load.partId]: 1 }, reason);
        await takeBait(tx, playerId, load.baitId, 1);
        await coinsChange(tx, playerId, -load.coins, reason);
      });
    } catch (error) {
      if (isDuplicate(error)) throw new Refused('owned');
      throw error;
    }
  }

  /** Plants a scale in the player's bed. One with something in it takes no other. */
  async plant(who: Who, { fishId, at }: Planted): Promise<void> {
    await this.change(who, async (tx, playerId) => {
      await tx.insert(beds).values({ playerId, fishId, plantedAt: new Date(at) });
    });
  }

  /** Keeps a fish that got away, in place of others that had to give way to it. */
  async loseFish(who: Who, fish: LostFish, drops: readonly string[] = []): Promise<void> {
    await this.change(who, async (tx, playerId) => {
      if (drops.length > 0) {
        await tx
          .delete(lostFish)
          .where(and(eq(lostFish.playerId, playerId), inArray(lostFish.id, [...drops])));
      }
      const { at, toldAt: _told, landedAt: _landed, said, ...rest } = fish;
      await tx
        .insert(lostFish)
        .values({ ...rest, playerId, said: [...said], lostAt: new Date(at) });
    });
  }

  /** A lost fish is told, once and never again, which puts it in the pool. The record counts it. */
  async tellFish(
    who: Who,
    { id, said, at }: { id: string; said: readonly string[]; at: number },
    record: QuestRecord,
  ): Promise<void> {
    await this.change(who, async (tx, playerId) => {
      const told = await tx
        .update(lostFish)
        .set({ said: [...said], toldAt: new Date(at) })
        .where(and(eq(lostFish.id, id), eq(lostFish.playerId, playerId), isNull(lostFish.toldAt)))
        .returning({ id: lostFish.id });
      if (told.length !== 1) throw new Error(`Player ${playerId} has no lost fish ${id} to tell`);
      await keepRecord(tx, playerId, record);
    });
  }

  /** Empties the player's bed. */
  async clearBed(who: Who): Promise<void> {
    await this.change(who, async (tx, playerId) => {
      await tx.delete(beds).where(eq(beds.playerId, playerId));
    });
  }

  /** Development tools: what is in the bed was planted at another time. */
  async replant(who: Who, { at }: Planted): Promise<void> {
    await this.change(who, async (tx, playerId) => {
      await tx
        .update(beds)
        .set({ plantedAt: new Date(at) })
        .where(eq(beds.playerId, playerId));
    });
  }

  /** Keeps the net over a player's stern, or none. */
  async setNet(who: Who, netId: string | null): Promise<void> {
    await this.change(who, async (tx, playerId) => {
      await tx.update(players).set({ netId }).where(eq(players.id, playerId));
    });
  }

  /** Puts a trap in the water, with bait out of the box. A place with one in it takes no other. */
  async setTrap(who: Who, trap: SavedTrap): Promise<void> {
    await this.change(who, async (tx, playerId) => {
      if (trap.baitId) await takeBait(tx, playerId, trap.baitId, trap.baitLeft);
      await tx.insert(traps).values({ playerId, ...rowOf(trap) });
    });
  }

  /** Puts bait in an empty trap, and what was left of the last back in the box. */
  async baitTrap(
    who: Who,
    trap: SavedTrap,
    back: { id: string; count: number } | undefined,
  ): Promise<void> {
    await this.change(who, async (tx, playerId) => {
      if (back) await addBait(tx, playerId, back.id, back.count);
      if (trap.baitId) await takeBait(tx, playerId, trap.baitId, trap.baitLeft);
      await keepTrap(tx, playerId, trap, trap.taken);
    });
  }

  /** Takes a trap out of the water, and what bait it has left with it. */
  async liftTrap(
    who: Who,
    place: number,
    back: { id: string; count: number } | undefined,
  ): Promise<void> {
    await this.change(who, async (tx, playerId) => {
      if (back) await addBait(tx, playerId, back.id, back.count);
      const gone = await tx
        .delete(traps)
        .where(and(eq(traps.playerId, playerId), eq(traps.place, place)))
        .returning({ place: traps.place });
      if (gone.length !== 1) throw new Error(`Player ${playerId} has no trap in place ${place}`);
    });
  }

  /**
   * Takes fish out of traps: they go into the bag and the book, with their XP, and each
   * trap is as it is left. One that has been emptied since the room looked is refused, so
   * no fish comes out twice.
   */
  async emptyTraps(
    who: Who,
    emptied: readonly { before: SavedTrap; after: SavedTrap }[],
    landed: readonly Landed[],
  ): Promise<void> {
    await this.change(who, async (tx, playerId) => {
      for (const one of landed) await landFish(tx, playerId, one, 'trap');
      for (const { before, after } of emptied) await keepTrap(tx, playerId, after, before.taken);
    });
  }

  /** Development tools: sets back the clock of a player's traps. */
  async keepTraps(who: Who, all: readonly SavedTrap[]): Promise<void> {
    await this.change(who, async (tx, playerId) => {
      for (const trap of all) await keepTrap(tx, playerId, trap, trap.taken);
    });
  }

  /** Saves a haul out of a net: the fish, the book and the XP. A net thrown by hand keeps when that was. */
  async haul(who: Who, landed: readonly Landed[], record?: QuestRecord): Promise<void> {
    if (landed.length === 0) return;
    await this.change(who, async (tx, playerId) => {
      for (const one of landed) await landFish(tx, playerId, one, 'net');
      if (record) await keepRecord(tx, playerId, record);
    });
  }

  /** A fish that a player's diving bird brought up, with what is kept of the bird. */
  async dived(who: Who, landed: Landed, record: QuestRecord) {
    await this.change(who, async (tx, playerId) => {
      await landFish(tx, playerId, landed, 'bird');
      await keepRecord(tx, playerId, record);
    });
  }

  /**
   * Puts a copy of somebody's fish into the bag, and into no book. It is told from what came up on
   * the player's own line as the fish of a net are, since it was on none of theirs.
   */
  async keepCopy(who: Who, fish: CaughtFish, itemId: string): Promise<void> {
    await this.change(who, async (tx, playerId) => {
      await tx.insert(items).values({
        id: itemId,
        playerId,
        kind: 'fish',
        contentId: fish.fishId,
        grams: fish.grams,
        size: fish.size,
        clean: false,
        by: 'net',
      });
    });
  }

  /** Keeps the recipe a player follows, or none. */
  async setRecipe(who: Who, recipeId: string | null): Promise<void> {
    await this.change(who, async (tx, playerId) => {
      await tx.update(players).set({ recipeId }).where(eq(players.id, playerId));
    });
  }

  /**
   * Makes something at the workbench: what it takes goes and the thing comes, with the
   * XP for the first of its kind, all at once or not at all. Refuses it if anything it
   * takes is not there, or if the player has a thing already that is made only once.
   */
  async make(
    who: Who,
    {
      id,
      makes,
      parts,
      coins,
      xp,
    }: Pick<Recipe, 'id' | 'parts' | 'coins' | 'xp'> & {
      /** The clothes of a stall of Undersold are kept as a guild's gifts are. */
      makes: Omit<Recipe['makes'], 'kind'> & { kind: Recipe['makes']['kind'] | 'look' };
    },
    times: number,
    fish: readonly string[],
  ): Promise<void> {
    const reason = `made ${id}`;
    const { kind, id: contentId, count = 1 } = makes;
    const all = (each: number): number => each * times;
    try {
      await this.change(who, async (tx, playerId) => {
        await handOver(tx, playerId, fish);
        if (kind !== 'bait' && kind !== 'relic') {
          const row = { playerId, kind, contentId };
          await tx.insert(items).values(Array.from({ length: times }, () => row));
        }
        if (kind === 'bait') await addBait(tx, playerId, contentId, all(count));
        const taken = Object.fromEntries(parts.map((part) => [part.id, all(part.count)]));
        await takeStock(tx, playerId, taken, reason);
        if (kind === 'relic') await addStock(tx, playerId, { [contentId]: all(count) }, reason);
        if (coins > 0) await coinsChange(tx, playerId, -all(coins), reason);
        if (xp) {
          await tx
            .update(players)
            .set({ xp: sql`${players.xp} + ${xp}` })
            .where(eq(players.id, playerId));
        }
      });
    } catch (error) {
      if (isDuplicate(error)) throw new Refused('owned');
      throw error;
    }
  }

  /**
   * A trip down to the altar: the candle's price goes with a ledger line, and on the
   * first one the keeper gives a relic, which nobody is ever given twice.
   */
  async goBelow(who: Who, price: number, gift?: string): Promise<void> {
    await this.change(who, async (tx, playerId) => {
      if (price > 0) await coinsChange(tx, playerId, -price, 'a candle for the altar');
      if (!gift) return;
      const [given] = await tx
        .select({ id: stockLog.id })
        .from(stockLog)
        .where(and(eq(stockLog.playerId, playerId), eq(stockLog.reason, FIRST_VISIT)))
        .limit(1);
      if (given) throw new Refused('owned');
      await addStock(tx, playerId, { [gift]: 1 }, FIRST_VISIT);
    });
  }

  /** Buys relics from the altar's keeper. */
  async buyRelics(who: Who, relicId: string, count: number, price: number): Promise<void> {
    await this.change(who, async (tx, playerId) => {
      await addStock(tx, playerId, { [relicId]: count }, 'bought');
      await coinsChange(tx, playerId, -price, `bought ${count} ${relicId}`);
    });
  }

  /**
   * Gives the altar a relic: it is spent, and the rod wears what was drawn in place of
   * what it had, all at once or not at all. Refuses it if the relic is not there, or if the
   * rod wears something else than the player was told would go.
   */
  async draw(
    who: Who,
    { relicId, rodId, slot, enchantId, instead, also, again }: Draw,
  ): Promise<void> {
    await this.change(who, async (tx, playerId) => {
      await takeStock(tx, playerId, { [relicId]: 1 }, 'altar');
      if (again.length > 0) {
        await tx
          .delete(altarDrawn)
          .where(and(eq(altarDrawn.playerId, playerId), inArray(altarDrawn.enchantId, [...again])));
      }
      await tx.insert(altarDrawn).values({ playerId, enchantId }).onConflictDoNothing();
      const place = slot === 'second' ? 2 : 1;
      const theirs = and(eq(rodEnchants.playerId, playerId), eq(rodEnchants.rodId, rodId));
      if (also !== null) {
        const gone = await tx
          .delete(rodEnchants)
          .where(and(theirs, eq(rodEnchants.slot, 3 - place), eq(rodEnchants.enchantId, also)))
          .returning({ rodId: rodEnchants.rodId });
        if (gone.length !== 1) throw new Refused('changed');
      }
      const worn =
        instead === null
          ? await tx
              .insert(rodEnchants)
              .values({ playerId, rodId, slot: place, enchantId })
              .onConflictDoNothing()
              .returning({ rodId: rodEnchants.rodId })
          : await tx
              .update(rodEnchants)
              .set({ enchantId })
              .where(and(theirs, eq(rodEnchants.slot, place), eq(rodEnchants.enchantId, instead)))
              .returning({ rodId: rodEnchants.rodId });
      if (worn.length !== 1) throw new Refused('changed');
    });
  }

  /** Deals a player's Tide Table for a week. A week is dealt once. */
  async dealWeek(who: Who, week: number, tasks: readonly WeekTask[]): Promise<void> {
    await this.change(who, async (tx, playerId) => {
      await tx.insert(weeks).values({ playerId, week });
      await tx
        .insert(weekTasks)
        .values(tasks.map((task, slot) => ({ playerId, week, slot, ...task })));
    });
  }

  /** Puts another job in the place of one that is not done. The table counts no more than three. */
  async swapTask(who: Who, week: number, slot: number, task: WeekTask): Promise<void> {
    await this.change(who, async (tx, playerId) => {
      await tx
        .update(weeks)
        .set({ swaps: sql`${weeks.swaps} + 1` })
        .where(and(eq(weeks.playerId, playerId), eq(weeks.week, week)));
      const changed = await tx
        .update(weekTasks)
        .set({ ...task, count: 0, seen: [] })
        .where(
          and(
            eq(weekTasks.playerId, playerId),
            eq(weekTasks.week, week),
            eq(weekTasks.slot, slot),
            isNull(weekTasks.doneAt),
          ),
        )
        .returning({ slot: weekTasks.slot });
      if (changed.length !== 1) throw new Error(`Player ${playerId} has done that job already`);
    });
  }

  /**
   * Keeps how far jobs of the week have come, and pays those that are done with the prize
   * they bring, all at once. A job already done is never moved or paid again, nor a prize
   * given twice.
   */
  async moveWeek<T>(
    who: Who,
    { week, tasks, pay, prizes, card, things }: WeekMoved,
    more?: Also<T>,
  ): Promise<T | undefined> {
    if (tasks.length === 0) return undefined;
    return this.change(who, async (tx, playerId) => {
      const rows = tasks.map((task) => ({
        playerId,
        week,
        ...task,
        seen: [...task.seen],
        doneAt: task.count === task.goal ? new Date() : null,
      }));
      const kept = await tx
        .insert(weekTasks)
        .values(rows)
        .onConflictDoUpdate({
          target: [weekTasks.playerId, weekTasks.week, weekTasks.slot],
          set: {
            count: sql`excluded.count`,
            seen: sql`excluded.seen`,
            doneAt: sql`excluded.done_at`,
          },
          setWhere: isNull(weekTasks.doneAt),
        })
        .returning({ slot: weekTasks.slot });
      if (kept.length !== rows.length) {
        throw new Error(`Player ${playerId} has been paid for a job of week ${week} already`);
      }
      if (prizes !== undefined) {
        const given = await tx
          .update(weeks)
          .set({ prizes })
          .where(and(eq(weeks.playerId, playerId), eq(weeks.week, week), lt(weeks.prizes, prizes)))
          .returning({ week: weeks.week });
        if (given.length !== 1) throw new Error(`Player ${playerId} has that prize already`);
      }
      if (card) {
        await tx
          .update(players)
          .set({ cards: sql`${players.cards} + 1` })
          .where(eq(players.id, playerId));
      }
      await payOut(tx, playerId, pay, 'week');
      await giveThings(tx, playerId, things);
      return more?.(tx, playerId);
    });
  }

  /** Keeps where a player is in the guided first catch. */
  async setGuideStep(who: Who, guideStep: number): Promise<void> {
    await this.change(who, async (tx, playerId) => {
      await tx.update(players).set({ guideStep }).where(eq(players.id, playerId));
    });
  }

  /** Keeps the places a player has landed on. */
  async setVisited(who: Who, visited: string[]): Promise<void> {
    await this.change(who, async (tx, playerId) => {
      await tx.update(players).set({ visited }).where(eq(players.id, playerId));
    });
  }

  /**
   * Keeps what a player took from the water or dug up: the coins with a
   * ledger line, the bait, and where their finds now stand, all at once.
   */
  async found(
    who: Who,
    { count, burial, chests }: SavedFinds,
    held?: Findings & { reason: string; stock?: Stock },
  ): Promise<void> {
    await this.change(who, async (tx, playerId) => {
      await tx
        .update(players)
        .set({ findHour: count.hour, finds: count.finds, burial, chests })
        .where(eq(players.id, playerId));
      if (!held) return;
      await coinsChange(tx, playerId, held.coins, held.reason);
      if (held.bait.count > 0) await addBait(tx, playerId, held.bait.id, held.bait.count);
      if (held.stock) await addStock(tx, playerId, held.stock, 'chest');
    });
  }

  /** Keeps bait a player caught with their own hands, as moths are. */
  async caughtBait(who: Who, caught: Readonly<Record<string, number>>): Promise<void> {
    await this.change(who, async (tx, playerId) => {
      for (const [id, count] of Object.entries(caught)) {
        if (count > 0) await addBait(tx, playerId, id, count);
      }
    });
  }

  /** Keeps the title a player wears, or none. The room checks it was earned. */
  async setTitle(who: Who, title: string | null): Promise<void> {
    await this.change(who, async (tx, playerId) => {
      await tx.update(players).set({ title }).where(eq(players.id, playerId));
    });
  }

  /**
   * Saves a fish landed on the line: it goes into the player's items, counts in their
   * species book, and adds its XP, all at once or not at all. With it go what came up
   * beside it, how far the rest have come, and a second fish the gear brought. `more` is
   * written with it: what it adds to its catcher's guild.
   */
  async recordCatch<T>(
    who: Who,
    fish: CaughtFish,
    itemId: string,
    {
      drops = [],
      second,
      owedBy,
      visitor,
      more,
      gold = 0,
      hunt,
      rodId,
      told,
    }: {
      drops?: readonly DropRoll[];
      second?: Landed | undefined;
      /** The boss that owed the player the first of them in its coat. */
      owedBy?: string | undefined;
      /** It was the visitor of the flower that grew from this, which is over now. */
      visitor?: Planted | undefined;
      more?: Also<T> | undefined;
      /** Coins that were stuck to the first of them, out of lava. */
      gold?: number;
      /** It is a great fish, out of this visit. */
      hunt?: HuntMet | undefined;
      /** The rod they came in on, for its count. */
      rodId?: string | undefined;
      /** It had got away before and was told, and this is the end of it. */
      told?: ToldLanded | undefined;
    } = {},
  ): Promise<T | undefined> {
    return this.change(who, async (tx, playerId) => {
      if (owedBy) {
        await tx
          .update(bossRecords)
          .set({ coated: sql`greatest(0, ${bossRecords.coated} - 1)` })
          .where(and(eq(bossRecords.playerId, playerId), eq(bossRecords.bossId, owedBy)));
      }
      if (visitor) {
        // Each flower brings one: no flower, no fish.
        const over = await tx
          .delete(beds)
          .where(and(eq(beds.playerId, playerId), eq(beds.fishId, visitor.fishId)))
          .returning({ playerId: beds.playerId });
        if (over.length !== 1) throw new Error(`Player ${playerId} has no such flower`);
      }
      if (hunt) await metHunt(tx, playerId, hunt);
      if (told) await landTold(tx, playerId, told);
      const all = [{ fish, itemId }, ...(second ? [second] : [])];
      for (const one of all) await landFish(tx, playerId, one, 'rod');
      if (rodId) {
        const landed = all.map((one) => one.fish);
        await landedOnRod(tx, playerId, rodId, landed);
      }
      await landDrops(tx, playerId, drops);
      if (gold > 0) await coinsChange(tx, playerId, gold, 'gold out of the lava');
      if (fish.letGo) await coinsChange(tx, playerId, fish.letGo, 'left by an animal');
      return more?.(tx, playerId);
    });
  }

  /** Pays coins, XP, bait, parts and relics for something the room has counted once. */
  async pay(who: Who, pay: Pay, reason: string): Promise<void> {
    await this.change(who, (tx, playerId) => payOut(tx, playerId, pay, reason));
  }

  /**
   * The only way a player's coins change: the balance and a ledger line in
   * one transaction. Refuses, changing nothing, a change that would leave the
   * player below nothing. Gives the new balance.
   */
  async changeCoins(who: Who, change: number, reason: string): Promise<number> {
    return this.change(who, async (tx, playerId) => coinsChange(tx, playerId, change, reason));
  }

  /**
   * Sells fish from the bag for the coins the room worked out, in one
   * transaction: the fish go and the coins come with a ledger line. Refuses,
   * changing nothing, if any of them is not in the bag or is a favourite.
   */
  async sellFish(who: Who, itemIds: readonly string[], coins: number): Promise<number> {
    if (itemIds.length === 0) throw new Error('Nothing to sell');
    return this.change(who, async (tx, playerId) => {
      const gone = await tx
        .delete(items)
        .where(
          and(
            eq(items.playerId, playerId),
            eq(items.kind, 'fish'),
            eq(items.favourite, false),
            isNull(items.tankId),
            inArray(items.id, [...itemIds]),
          ),
        )
        .returning({ id: items.id });
      if (gone.length !== itemIds.length) {
        throw new Error(
          `Player ${playerId} cannot sell ${itemIds.length - gone.length} of those fish`,
        );
      }
      return coinsChange(tx, playerId, coins, `sold ${itemIds.length} fish`);
    });
  }

  /**
   * An offering at the shrine: the fish go, and the coins with a ledger line,
   * at once. Refuses, changing nothing, if any of the fish is not there to give.
   */
  async offer(who: Who, itemIds: readonly string[], coins: number, wish: string): Promise<void> {
    await this.change(who, async (tx, playerId) => {
      if (itemIds.length > 0) {
        const gone = await tx
          .delete(items)
          .where(
            and(
              eq(items.playerId, playerId),
              eq(items.kind, 'fish'),
              eq(items.favourite, false),
              isNull(items.tankId),
              inArray(items.id, [...itemIds]),
            ),
          )
          .returning({ id: items.id });
        if (gone.length !== itemIds.length) {
          throw new Error(`Player ${playerId} cannot offer all of those fish`);
        }
      }
      if (coins > 0) await coinsChange(tx, playerId, -coins, `offered for ${wish}`);
    });
  }

  /** Lets a fish go for nothing. A favourite stays. */
  async releaseFish(who: Who, itemId: string): Promise<void> {
    await this.change(who, async (tx, playerId) => {
      const gone = await tx
        .delete(items)
        .where(
          and(
            eq(items.playerId, playerId),
            eq(items.id, itemId),
            eq(items.kind, 'fish'),
            eq(items.favourite, false),
            isNull(items.tankId),
          ),
        )
        .returning({ id: items.id });
      if (gone.length !== 1) throw new Error(`Player ${playerId} cannot let fish ${itemId} go`);
    });
  }

  async setFavourite(who: Who, itemId: string, favourite: boolean): Promise<void> {
    await this.change(who, async (tx, playerId) => {
      await tx
        .update(items)
        .set({ favourite })
        .where(and(eq(items.playerId, playerId), eq(items.id, itemId), eq(items.kind, 'fish')));
    });
  }

  /** Buys a tank for the player's hall, or for nothing gives the first. */
  async buyTank(who: Who, tank: SavedTank, price: number): Promise<void> {
    await this.change(who, async (tx, playerId) => {
      if (price > 0) await coinsChange(tx, playerId, -price, `bought tank ${tank.id}`);
      const { id: tankId, ...look } = tank;
      await tx.insert(tanks).values({ playerId, tankId, ...look });
    });
  }

  /** Buys a piece of furniture for the hall. It begins put away. */
  async buyPiece(who: Who, { id, kind, paint }: PieceView, price: number): Promise<void> {
    await this.change(who, async (tx, playerId) => {
      if (price > 0) await coinsChange(tx, playerId, -price, `bought furniture ${kind}`);
      await tx.insert(furniture).values({ id, playerId, kind, paint });
    });
  }

  /** Keeps where a piece stands and how it is painted. The room checks both. */
  async setPiece(who: Who, { id, paint, at }: PieceView): Promise<void> {
    await this.change(who, async (tx, playerId) => {
      await tx
        .update(furniture)
        .set({ paint, x: at?.x ?? null, z: at?.z ?? null, turn: at?.turn ?? null })
        .where(and(eq(furniture.playerId, playerId), eq(furniture.id, id)));
    });
  }

  /** Keeps which fish is mounted on a piece, or that none is. */
  async mountFish(who: Who, id: string, cast: PieceView['fish']): Promise<void> {
    await this.change(who, async (tx, playerId) => {
      await tx
        .update(furniture)
        .set({ fish: cast?.id ?? null, grams: cast ? Math.round(cast.grams) : null })
        .where(and(eq(furniture.playerId, playerId), eq(furniture.id, id)));
    });
  }

  /** Keeps a tank's habitat and what is set out in it. The room checks them. */
  async setTank(who: Who, { id, ...look }: SavedTank): Promise<void> {
    await this.change(who, async (tx, playerId) => {
      await tx
        .update(tanks)
        .set(look)
        .where(and(eq(tanks.playerId, playerId), eq(tanks.tankId, id)));
    });
  }

  /** Moves a fish from the bag into a tank, or with null back into the bag. */
  async moveFish(who: Who, itemId: string, tankId: string | null): Promise<void> {
    await this.change(who, async (tx, playerId) => {
      const moved = await tx
        .update(items)
        .set({ tankId })
        .where(
          and(
            eq(items.playerId, playerId),
            eq(items.id, itemId),
            eq(items.kind, 'fish'),
            isNull(items.guildId),
          ),
        )
        .returning({ id: items.id });
      if (moved.length !== 1) throw new Error(`Player ${playerId} has no fish ${itemId}`);
    });
  }

  /** Keeps what waits in a player's hall, as it was last worked out. */
  async setHallStore(who: Who, store: HallStore): Promise<void> {
    await this.change(who, async (tx, playerId) => {
      await keepStore(tx, playerId, store);
    });
  }

  /** Buys food for the hall's fish. `store` says what they have now. */
  async buyFood(who: Who, foodId: string, price: number, store: HallStore): Promise<void> {
    await this.change(who, async (tx, playerId) => {
      await coinsChange(tx, playerId, -price, `bought ${foodId}`);
      await keepStore(tx, playerId, store);
    });
  }

  /** Takes what waited in the hall: the coins with a ledger line, the XP, the bait, and what is left. */
  async collect(who: Who, taken: Rate, left: HallStore): Promise<void> {
    await this.change(who, async (tx, playerId) => {
      await keepStore(tx, playerId, left);
      if (taken.coins > 0) await coinsChange(tx, playerId, taken.coins, 'aquarium earnings');
      if (taken.xp > 0) {
        await tx
          .update(players)
          .set({ xp: sql`${players.xp} + ${taken.xp}` })
          .where(eq(players.id, playerId));
      }
      for (const [id, count] of Object.entries(taken.bait)) {
        if (count > 0) await addBait(tx, playerId, id, count);
      }
    });
  }

  /**
   * Keeps where a quest stands, all at once with the fish handed over for the
   * step and, when it is finished, its prize and the things it earns. A quest
   * already finished is never paid again. `counted` is for a record that has no
   * end but may pay each time its count grows: only then is it paid.
   */
  async setQuest(
    who: Who,
    record: QuestRecord,
    {
      given = [],
      pay,
      things = [],
      counted = false,
      price = 0,
      stock = {},
    }: {
      given?: readonly string[];
      pay?: Pay;
      things?: readonly (Thing | Clothing)[];
      counted?: boolean;
      /** Coins that go for it. */
      price?: number;
      /** Parts that go for it. */
      stock?: Stock;
    } = {},
  ): Promise<void> {
    await this.change(who, async (tx, playerId) => {
      const { quest: questId, step, count, found, done } = record;
      const set = { step, count, found, doneAt: done ? sql`now()` : null };
      const kept = await tx
        .insert(quests)
        .values({ playerId, questId, ...set })
        .onConflictDoUpdate({
          target: [quests.playerId, quests.questId],
          set,
          setWhere: counted
            ? and(isNull(quests.doneAt), lt(quests.count, count))
            : isNull(quests.doneAt),
        })
        .returning({ questId: quests.questId });
      if (kept.length === 0) throw new Error(`Player ${playerId} has finished ${questId} already`);
      await handOver(tx, playerId, given);
      if (price > 0) await coinsChange(tx, playerId, -price, `quest ${questId}`);
      await takeStock(tx, playerId, stock, questId);
      if (pay) await payOut(tx, playerId, pay, `quest ${questId}`);
      await giveThings(tx, playerId, things);
    });
  }

  /** Forgets a quest that was given up. One that is finished stays: its prize was paid. */
  async dropQuest(who: Who, questId: string): Promise<void> {
    await this.change(who, async (tx, playerId) => {
      const theirs = and(eq(quests.playerId, playerId), eq(quests.questId, questId));
      await tx.delete(quests).where(and(theirs, isNull(quests.doneAt)));
      if ((await tx.$count(quests, theirs)) > 0) {
        throw new Error(`Player ${playerId} has finished ${questId} already`);
      }
    });
  }

  /**
   * Keeps what a person wants of a player, all at once with the fish handed
   * over and what they paid for it. `done` counts the fish brought, so one
   * that is paid for has to count more than any before it: the same fish is
   * never paid for twice, and what was brought is never forgotten.
   */
  async setRequest(
    who: Who,
    { person: personId, wants, done, since }: RequestRecord,
    { given = [], pay }: { given?: readonly string[]; pay?: Pay } = {},
  ): Promise<void> {
    await this.change(who, async (tx, playerId) => {
      const set = {
        wants: [...wants],
        done,
        since: since > 0 ? new Date(since) : null,
        fishId: null,
      };
      const kept = await tx
        .insert(requests)
        .values({ playerId, personId, ...set })
        .onConflictDoUpdate({
          target: [requests.playerId, requests.personId],
          set,
          setWhere: pay ? lt(requests.done, done) : lte(requests.done, done),
        })
        .returning({ personId: requests.personId });
      if (kept.length === 0) {
        throw new Error(`Player ${playerId} has brought ${personId} that fish already, or more`);
      }
      await handOver(tx, playerId, given);
      if (pay) await payOut(tx, playerId, pay, `request of ${personId}`);
    });
  }

  /**
   * What a fight against a boss brought: its coins, XP, parts and the things
   * it earned, all at once or not at all. A fight is never paid for twice.
   */
  async bossFought<T>(
    who: Who,
    spoils: BossSpoils,
    things: readonly Thing[] = [],
    more?: Also<T>,
  ): Promise<T | undefined> {
    const { boss: bossId, fight: lastFight, won, hits, coated, pay } = spoils;
    return this.change(who, async (tx, playerId) => {
      const kept = await tx
        .insert(bossRecords)
        .values({
          playerId,
          bossId,
          lastFight,
          wins: won ? 1 : 0,
          coated,
          fewestHits: won ? hits : 0,
          firstWonAt: won ? sql`now()` : null,
        })
        .onConflictDoUpdate({
          target: [bossRecords.playerId, bossRecords.bossId],
          set: {
            lastFight,
            coated: sql`${bossRecords.coated} + ${coated}`,
            ...(won && {
              wins: sql`${bossRecords.wins} + 1`,
              fewestHits: sql`case when ${bossRecords.wins} = 0 then ${hits} else least(${bossRecords.fewestHits}, ${hits}) end`,
              firstWonAt: sql`coalesce(${bossRecords.firstWonAt}, now())`,
            }),
          },
          setWhere: ne(bossRecords.lastFight, lastFight),
        })
        .returning({ bossId: bossRecords.bossId });
      if (kept.length === 0)
        throw new Error(`Player ${playerId} was paid for ${lastFight} already`);
      await payOut(tx, playerId, pay, won ? `beat ${bossId}` : `fought ${bossId}`);
      await giveThings(tx, playerId, things);
      return more?.(tx, playerId);
    });
  }

  /**
   * Pays a player who helped with a great fish and landed none, once for each
   * visit. A visit they were paid for already is an error, and changes nothing.
   */
  async huntHelped(who: Who, met: HuntMet, pay: Pay): Promise<void> {
    await this.change(who, async (tx, playerId) => {
      await metHunt(tx, playerId, met);
      await payOut(tx, playerId, pay, `helped with ${met.hunt}`);
    });
  }

  /** Opens a player's hall to visitors, or shuts it. */
  async setHallOpen(who: Who, open: boolean): Promise<void> {
    await this.change(who, async (tx, playerId) => {
      await tx
        .insert(halls)
        .values({ playerId, open })
        .onConflictDoUpdate({ target: halls.playerId, set: { open } });
    });
  }

  /**
   * Halls a player may visit: open, with fish in them, of nobody blocked
   * either way, those whose owners played most lately first. With a name,
   * only those of players whose name begins with it.
   */
  async openHalls(viewerId: string, name?: string): Promise<OpenHall[]> {
    const fish = sql<number>`(
      select count(*)::int from ${items}
      where ${items.playerId} = ${players.id} and ${items.tankId} is not null
        and ${items.guildId} is null
    )`;
    const found = await this.db
      .select({ playerId: players.id, name: players.name, fish })
      .from(players)
      .innerJoin(accounts, eq(accounts.id, players.accountId))
      .leftJoin(halls, eq(halls.playerId, players.id))
      .where(
        and(
          ne(players.id, viewerId),
          isNotNull(players.name),
          // Nobody visits somebody who is about to be deleted.
          isNull(players.leavesAt),
          isNull(accounts.leavesAt),
          sql`coalesce(${halls.open}, true)`,
          sql`exists (
            select 1 from ${items}
            where ${items.playerId} = ${players.id} and ${items.tankId} is not null
              and ${items.guildId} is null
          )`,
          sql`not exists (
            select 1 from ${blocks}
            where (${blocks.blockerId} = ${players.accountId} and ${blocks.blockedId} = ${accountOf(viewerId)})
              or (${blocks.blockerId} = ${accountOf(viewerId)} and ${blocks.blockedId} = ${players.accountId})
          )`,
          name === undefined ? undefined : sql`starts_with(lower(${players.name}), lower(${name}))`,
        ),
      )
      .orderBy(desc(players.lastSeenAt))
      .limit(HALLS_LISTED);
    return found.flatMap((one) => (one.name === null ? [] : [{ ...one, name: one.name }]));
  }

  /** Leaves a sticker in a guest book. Says whether it was the visitor's first there that day. */
  async sign(ownerId: string, visitorId: string, sticker: string, day: string): Promise<boolean> {
    const left = await this.db
      .insert(guestStickers)
      .values({ ownerId, visitorId, sticker, day })
      .onConflictDoNothing()
      .returning({ day: guestStickers.day });
    return left.length > 0;
  }

  /** Blocks whoever has a character, with all their others, under the given id. Blocking them again changes nothing. */
  async block(blockerId: string, blockedId: string, blockId: string): Promise<void> {
    if (await areOneAccount(this.db, blockerId, blockedId)) return;
    await this.db
      .insert(blocks)
      .values({
        id: blockId,
        blockerId: accountOf(blockerId),
        blockedId: accountOf(blockedId),
      })
      .onConflictDoNothing();
  }

  /** Undoes one of a player's blocks. */
  async unblock(blockerId: string, blockId: string): Promise<void> {
    await this.db
      .delete(blocks)
      .where(and(eq(blocks.id, blockId), eq(blocks.blockerId, accountOf(blockerId))));
  }

  /** Whether one player has blocked another. */
  async hasBlocked(blockerId: string, blockedId: string): Promise<boolean> {
    const both = and(
      eq(blocks.blockerId, accountOf(blockerId)),
      eq(blocks.blockedId, accountOf(blockedId)),
    );
    return (await this.db.$count(blocks, both)) > 0;
  }

  /** Saves a report for the moderation screen. */
  async report(report: NewReport): Promise<void> {
    await this.db.insert(reports).values(report);
  }

  /** Buys a rod, a bobber, a bag, a boat or something for a tank: the coins go, with a ledger line, and it is the player's for good. */
  async buyItem(
    who: Who,
    kind: 'rod' | 'bobber' | 'bag' | 'boat' | 'habitat' | 'decor' | 'key',
    contentId: string,
    price: number,
  ): Promise<number> {
    return this.change(who, async (tx, playerId) => {
      const coins =
        price > 0 ? await coinsChange(tx, playerId, -price, `bought ${contentId}`) : null;
      await tx.insert(items).values({ playerId, kind, contentId });
      if (coins !== null) return coins;
      const [player] = await tx
        .select({ coins: players.coins })
        .from(players)
        .where(eq(players.id, playerId));
      return player?.coins ?? 0;
    });
  }
}

/**
 * The only way a player's coins change: the balance and a ledger line, inside
 * the caller's transaction. Refuses a change that would leave the player
 * below nothing. Gives the new balance.
 */
export async function coinsChange(
  tx: Transaction,
  playerId: string,
  change: number,
  reason: string,
): Promise<number> {
  if (!Number.isSafeInteger(change) || change === 0) {
    throw new Error(`A coin change must be a whole number other than 0, not ${change}`);
  }
  const [player] = await tx
    .update(players)
    .set({ coins: sql`${players.coins} + ${change}` })
    .where(and(eq(players.id, playerId), sql`${players.coins} + ${change} >= 0`))
    .returning({ coins: players.coins });
  if (!player) throw new NotEnoughCoins(`Player ${playerId} cannot change coins by ${change}`);
  await tx.insert(ledger).values({ playerId, change, balance: player.coins, reason });
  return player.coins;
}

/** Something written in the same transaction as what it comes of, such as points for a guild. */
export type Also<T> = (tx: Transaction, playerId: string) => Promise<T>;

/** A fish and the id it has among a player's items. */
export interface Landed {
  fish: CaughtFish;
  itemId: string;
}

/** Puts a caught fish into the items and the book, and adds its XP. Only one off the line counts for `line_grams` and the way to a Shiny. */
/** A fish out of the pool of the Unlanded: which, when, those that the wall has no room for, and the count. */
export interface ToldLanded {
  id: string;
  at: number;
  drops: readonly string[];
  record: QuestRecord;
  /** It was never told, and came back by itself. Nothing is kept of it but the catch. */
  back?: true;
}

/** Each lost fish is landed once: a second time is an error, and so nothing of that catch is kept. */
async function landTold(tx: Transaction, playerId: string, told: ToldLanded): Promise<void> {
  if (told.back) {
    const gone = await tx
      .delete(lostFish)
      .where(
        and(
          eq(lostFish.id, told.id),
          eq(lostFish.playerId, playerId),
          isNull(lostFish.toldAt),
          isNull(lostFish.landedAt),
        ),
      )
      .returning({ id: lostFish.id });
    if (gone.length !== 1) throw new Error(`Player ${playerId} has not lost fish ${told.id}`);
    await keepRecord(tx, playerId, told.record);
    return;
  }
  const landed = await tx
    .update(lostFish)
    .set({ landedAt: new Date(told.at) })
    .where(
      and(
        eq(lostFish.id, told.id),
        eq(lostFish.playerId, playerId),
        isNotNull(lostFish.toldAt),
        isNull(lostFish.landedAt),
      ),
    )
    .returning({ id: lostFish.id });
  if (landed.length !== 1) throw new Error(`Player ${playerId} has no fish ${told.id} in the pool`);
  if (told.drops.length > 0) {
    await tx
      .delete(lostFish)
      .where(and(eq(lostFish.playerId, playerId), inArray(lostFish.id, [...told.drops])));
  }
  await keepRecord(tx, playerId, told.record);
}

/** Writes a record that is no quest beside the quests, whatever was there. */
async function keepRecord(
  tx: Transaction,
  playerId: string,
  { quest: questId, step, count, found }: QuestRecord,
): Promise<void> {
  const set = { step, count, found };
  await tx
    .insert(quests)
    .values({ playerId, questId, ...set })
    .onConflictDoUpdate({ target: [quests.playerId, quests.questId], set });
}

async function landFish(
  tx: Transaction,
  playerId: string,
  { fish, itemId }: Landed,
  by: 'rod' | 'trap' | 'net' | 'bird',
): Promise<void> {
  const onLine = by === 'rod';
  const { counts = 1 } = fish;
  // An animal of the sea is in the book and in no bag.
  if (fish.letGo === undefined)
    await tx.insert(items).values({
      id: itemId,
      playerId,
      kind: 'fish',
      contentId: fish.fishId,
      grams: fish.grams,
      size: fish.size,
      clean: fish.clean,
      shiny: fish.shiny ?? false,
      blessed: fish.blessed ?? false,
      coat: fish.coat ?? null,
      by,
    });
  const [record] = await tx
    .insert(speciesProgress)
    .values({
      playerId,
      fishId: fish.fishId,
      catches: counts,
      heaviestGrams: fish.grams,
      lineGrams: onLine ? fish.grams : 0,
      giant: fish.size === 'giant',
      tiny: fish.size === 'tiny',
      shiny: fish.shiny ?? false,
      blessed: fish.blessed ?? false,
      coats: fish.coat ? [fish.coat] : [],
      sinceShiny: !onLine || fish.shiny ? 0 : 1,
    })
    .onConflictDoUpdate({
      target: [speciesProgress.playerId, speciesProgress.fishId],
      set: {
        catches: sql`${speciesProgress.catches} + ${counts}::int`,
        heaviestGrams: sql`greatest(${speciesProgress.heaviestGrams}, ${fish.grams})`,
        ...(onLine && {
          lineGrams: sql`greatest(${speciesProgress.lineGrams}, ${fish.grams})`,
          lineAt: sql`case when ${speciesProgress.lineGrams} < ${fish.grams} then now() else ${speciesProgress.lineAt} end`,
          sinceShiny: fish.shiny ? 0 : sql`${speciesProgress.sinceShiny} + 1`,
        }),
        ...(fish.size === 'giant' && { giant: true }),
        ...(fish.size === 'tiny' && { tiny: true }),
        ...(fish.shiny && { shiny: true }),
        ...(fish.blessed && { blessed: true }),
        ...(fish.coat && {
          coats: sql`case when ${fish.coat} = any(${speciesProgress.coats}) then ${speciesProgress.coats} else array_append(${speciesProgress.coats}, ${fish.coat}) end`,
        }),
      },
    })
    .returning({ catches: speciesProgress.catches });
  // A species new to the book, or at a new tier: the book stands higher on its board.
  const catches = record?.catches ?? 0;
  const reached = BOOK.mastery.some((tier) => tier > catches - counts && tier <= catches);
  if (catches === counts || reached) {
    await standBook(tx, BOOK.mastery, playerId);
  }
  await tx
    .update(players)
    .set({ xp: sql`${players.xp} + ${fish.xp}` })
    .where(eq(players.id, playerId));
}

/** Takes fish out of a player's bag for somebody. Refuses any that is not there to give. */
export async function handOver(
  tx: Transaction,
  playerId: string,
  itemIds: readonly string[],
): Promise<void> {
  if (itemIds.length === 0) return;
  const gone = await tx
    .delete(items)
    .where(
      and(
        eq(items.playerId, playerId),
        eq(items.kind, 'fish'),
        eq(items.favourite, false),
        isNull(items.tankId),
        inArray(items.id, [...itemIds]),
      ),
    )
    .returning({ id: items.id });
  if (gone.length !== itemIds.length) {
    throw new Error(`Player ${playerId} cannot give ${itemIds.length - gone.length} of those fish`);
  }
}

/** Gives things earned for good. One they have already is not given twice. */
async function giveThings(
  tx: Transaction,
  playerId: string,
  things: readonly (Thing | Clothing)[],
): Promise<void> {
  if (things.length === 0) return;
  await tx
    .insert(items)
    .values(things.map(({ kind, id }) => ({ playerId, kind, contentId: id })))
    .onConflictDoNothing();
}

/** Pays coins with a ledger line, XP, bait and parts. */
/** Writes that a player had a part in a visit of a great fish. An error if they were paid for it already. */
async function metHunt(
  tx: Transaction,
  playerId: string,
  { hunt: huntId, visit: lastVisit, landed, company, scores }: HuntMet,
): Promise<void> {
  const kept = await tx
    .insert(huntRecords)
    .values({
      playerId,
      huntId,
      met: 1,
      landings: landed ? 1 : 0,
      lastVisit,
      firstLandedAt: landed ? sql`now()` : null,
      company: landed ? company : 0,
      scoredWeek: scores ?? 0,
    })
    .onConflictDoUpdate({
      target: [huntRecords.playerId, huntRecords.huntId],
      set: {
        met: sql`${huntRecords.met} + 1`,
        lastVisit,
        ...(scores !== undefined && { scoredWeek: scores }),
        ...(landed && {
          landings: sql`${huntRecords.landings} + 1`,
          firstLandedAt: sql`coalesce(${huntRecords.firstLandedAt}, now())`,
          company: sql`case when ${huntRecords.landings} = 0 then ${company} else ${huntRecords.company} end`,
        }),
      },
      setWhere: ne(huntRecords.lastVisit, lastVisit),
    })
    .returning({ huntId: huntRecords.huntId });
  if (kept.length === 0) {
    throw new Error(`Player ${playerId} had their part of ${huntId}, ${lastVisit}, already`);
  }
}

export async function payOut(
  tx: Transaction,
  playerId: string,
  { coins, xp, bait: pieces, rod, stock: things }: Pay,
  reason: string,
): Promise<void> {
  if (rod) await tx.insert(items).values({ playerId, kind: 'rod', contentId: rod });
  if (coins > 0) await coinsChange(tx, playerId, coins, reason);
  if (xp > 0) {
    await tx
      .update(players)
      .set({ xp: sql`${players.xp} + ${xp}` })
      .where(eq(players.id, playerId));
  }
  if (pieces && pieces.count > 0) await addBait(tx, playerId, pieces.id, pieces.count);
  if (things) await addStock(tx, playerId, things, reason);
}

/** Keeps what waits in a hall. */
async function keepStore(
  db: Database | Transaction,
  playerId: string,
  { coins, xp, bait: pieces, hours, at, food, fedUntil }: HallStore,
): Promise<void> {
  const set = {
    coins,
    xp,
    bait: pieces,
    hours,
    settledAt: new Date(at),
    food,
    fedUntil: fedUntil > 0 ? new Date(fedUntil) : null,
  };
  await db
    .insert(halls)
    .values({ playerId, ...set })
    .onConflictDoUpdate({ target: halls.playerId, set });
}

export async function addBait(
  tx: Transaction,
  playerId: string,
  baitId: string,
  count: number,
): Promise<void> {
  await tx
    .insert(bait)
    .values({ playerId, baitId, count })
    .onConflictDoUpdate({
      target: [bait.playerId, bait.baitId],
      set: { count: sql`${bait.count} + ${count}` },
    });
}

/** Takes bait out of the box. Refuses if there is not that much. */
async function takeBait(
  tx: Transaction,
  playerId: string,
  baitId: string,
  count: number,
): Promise<void> {
  if (count === 0) return;
  const taken = await tx
    .update(bait)
    .set({ count: sql`${bait.count} - ${count}` })
    .where(
      and(eq(bait.playerId, playerId), eq(bait.baitId, baitId), sql`${bait.count} >= ${count}`),
    )
    .returning({ id: bait.baitId });
  if (taken.length !== 1) throw new Error(`Player ${playerId} has not ${count} ${baitId}`);
}

/** A trap as its row has it, but for whose it is. */
const rowOf = ({ since, left, ...trap }: SavedTrap) => ({
  ...trap,
  since: new Date(since),
  left: left.map((at) => new Date(at)),
});

/** Keeps a trap as it is now, if no fish have been taken out of it but those the room knows of. */
async function keepTrap(
  tx: Transaction,
  playerId: string,
  trap: SavedTrap,
  takenBefore: number,
): Promise<void> {
  const { since, left, taken, baitId, baitLeft } = rowOf(trap);
  const kept = await tx
    .update(traps)
    .set({ since, left, taken, baitId, baitLeft })
    .where(
      and(eq(traps.playerId, playerId), eq(traps.place, trap.place), eq(traps.taken, takenBefore)),
    )
    .returning({ place: traps.place });
  if (kept.length !== 1) {
    throw new Error(`Player ${playerId} has emptied the trap in place ${trap.place} already`);
  }
}
