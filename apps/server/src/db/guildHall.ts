import type { DecorKind, GuildRank } from '@fishly/content';
import { type CaughtFish, emptyStore, mayDo, variantOf } from '@fishly/shared';
import { and, eq, inArray, isNull, sql } from 'drizzle-orm';
import type { Database, Transaction } from './database.ts';
import { asMember, NotDone } from './guilds.ts';
import { idOf, moving, type Who } from './moving.ts';
import {
  coinsChange,
  NOBODY_NAMED,
  type SavedFish,
  type SavedHall,
  type SavedTank,
} from './PlayerStore.ts';
import { guildDecor, guildMembers, guilds, guildTanks, items, players } from './schema.ts';

/**
 * A guild's hall in the database. A fish kept there is still a row of its
 * owner's in `items`, with the guild's id beside the tank's, so it is always
 * somebody's and never in two places.
 */

/** Moves a fish of the player's from the bag into a tank of the guild's hall. */
export async function lend(
  db: Database,
  who: Who,
  guildId: string,
  { itemId, tankId, holds }: { itemId: string; tankId: string; holds: number },
  each: number,
): Promise<void> {
  // The guild is held, so two who fill the last place at once come one after the other.
  await asMember(db, who, guildId, undefined, async (tx) => {
    const playerId = idOf(who);
    const here = eq(items.guildId, guildId);
    if ((await tx.$count(items, and(here, eq(items.tankId, tankId)))) >= holds) {
      throw new NotDone('full');
    }
    if ((await tx.$count(items, and(here, eq(items.playerId, playerId)))) >= each) {
      throw new NotDone('each');
    }
    const moved = await tx
      .update(items)
      .set({ guildId, tankId })
      .where(
        and(
          eq(items.id, itemId),
          eq(items.playerId, playerId),
          eq(items.kind, 'fish'),
          isNull(items.tankId),
        ),
      )
      .returning({ id: items.id });
    if (moved.length === 0) throw new NotDone('unknown');
  });
}

/**
 * Takes a fish out of the guild's hall and gives it back to its owner's bag,
 * whatever the size of that. Its owner may, and whoever may arrange the hall.
 */
export async function giveBack(
  db: Database,
  who: Who,
  guildId: string,
  itemId: string,
): Promise<{ owner: string }> {
  const me = idOf(who);
  const there = and(eq(items.id, itemId), eq(items.guildId, guildId));
  const [fish] = await db.select({ owner: items.playerId }).from(items).where(there);
  if (!fish) throw new NotDone('unknown');
  const both = fish.owner === me ? [who] : [who, fish.owner];
  return moving(db, both, async (tx) => {
    const [member] = await tx
      .select({ rank: guildMembers.rank })
      .from(guildMembers)
      .where(and(eq(guildMembers.playerId, me), eq(guildMembers.guildId, guildId)));
    const may = fish.owner === me || mayDo((member?.rank ?? 'member') as GuildRank, 'arrange');
    if (!member || !may) throw new NotDone('rank');
    const back = await tx
      .update(items)
      .set({ guildId: null, tankId: null })
      .where(there)
      .returning({ id: items.id });
    if (back.length === 0) throw new NotDone('unknown');
    return fish;
  });
}

/** Buys a habitat or a decoration for a guild, with the player's coins. It stays the guild's. */
export async function buyForGuild(
  db: Database,
  who: Who,
  guildId: string,
  { kind, id, price }: { kind: 'habitat' | 'decor'; id: string; price: number },
): Promise<void> {
  await asMember(db, who, guildId, undefined, async (tx) => {
    const ware = and(
      eq(guildDecor.guildId, guildId),
      eq(guildDecor.kind, kind),
      eq(guildDecor.contentId, id),
    );
    // One habitat is for every tank. Of decorations each copy stands in one place.
    if (kind === 'habitat' && (await tx.$count(guildDecor, ware)) > 0) throw new NotDone('owned');
    if (price > 0) await coinsChange(tx, idOf(who), -price, `bought ${id} for a guild`);
    await tx
      .insert(guildDecor)
      .values({ guildId, kind, contentId: id })
      .onConflictDoUpdate({
        target: [guildDecor.guildId, guildDecor.kind, guildDecor.contentId],
        set: { count: sql`${guildDecor.count} + 1` },
      });
  });
}

/** Changes how one tank of a guild looks, as an officer. `change` is given it as it is, under the guild's lock. */
export async function arrange(
  db: Database,
  who: Who,
  guildId: string,
  tankId: string,
  habitat: string,
  change: (hall: { tank: SavedTank; tanks: SavedTank[]; owned: Owned }) => SavedTank,
): Promise<void> {
  await asMember(db, who, guildId, 'arrange', async (tx) => {
    const tanks = await tanksOf(tx, guildId);
    const tank = tanks.find(({ id }) => id === tankId) ?? {
      id: tankId,
      habitat,
      plants: [],
      ornaments: [],
      light: null,
    };
    const { id: _id, ...look } = change({ tank, tanks, owned: await ownedOf(tx, guildId) });
    await tx
      .insert(guildTanks)
      .values({ guildId, tankId, ...look })
      .onConflictDoUpdate({ target: [guildTanks.guildId, guildTanks.tankId], set: look });
  });
}

/** What was bought for a guild: habitats, and how many of each decoration. */
export interface Owned {
  habitats: Set<string>;
  decor: Map<string, number>;
}

/**
 * The tank with a decoration set in one of its places, or taken out of it,
 * if the guild has one that stands nowhere yet.
 */
export function placed(
  { tank, tanks, owned }: { tank: SavedTank; tanks: SavedTank[]; owned: Owned },
  kind: DecorKind,
  place: number,
  decorId: string | null,
): SavedTank {
  const now =
    kind === 'light' ? tank.light : (kind === 'plant' ? tank.plants : tank.ornaments)[place];
  if (decorId !== null && now !== decorId) {
    const all = tanks.flatMap(({ plants, ornaments, light }) => [...plants, ...ornaments, light]);
    const out = all.filter((id) => id === decorId).length;
    if ((owned.decor.get(decorId) ?? 0) <= out) throw new NotDone('unknown');
  }
  if (kind === 'light') return { ...tank, light: decorId };
  const list = [...(kind === 'plant' ? tank.plants : tank.ornaments)];
  while (list.length <= place) list.push('');
  list[place] = decorId ?? '';
  return kind === 'plant' ? { ...tank, plants: list } : { ...tank, ornaments: list };
}

async function tanksOf(db: Database | Transaction, guildId: string): Promise<SavedTank[]> {
  return db
    .select({
      id: guildTanks.tankId,
      habitat: guildTanks.habitat,
      plants: guildTanks.plants,
      ornaments: guildTanks.ornaments,
      light: guildTanks.light,
    })
    .from(guildTanks)
    .where(eq(guildTanks.guildId, guildId));
}

async function ownedOf(db: Database | Transaction, guildId: string): Promise<Owned> {
  const rows = await db.select().from(guildDecor).where(eq(guildDecor.guildId, guildId));
  return {
    habitats: new Set(rows.flatMap((row) => (row.kind === 'habitat' ? [row.contentId] : []))),
    decor: new Map(
      rows.flatMap((row) => (row.kind === 'decor' ? [[row.contentId, row.count]] : [])),
    ),
  };
}

export async function setHallDoors(
  db: Database,
  who: Who,
  guildId: string,
  open: boolean,
): Promise<void> {
  await asMember(db, who, guildId, 'arrange', async (tx) => {
    await tx.update(guilds).set({ hallOpen: open }).where(eq(guilds.id, guildId));
  });
}

/** A guild's hall as it is saved, in the shape of a player's, and whose each fish is. */
export interface SavedGuildHall {
  guild: { id: string; name: string; tag: string; crest: string; open: boolean };
  hall: SavedHall;
  /** By the fish's item id. */
  lenders: Map<string, { playerId: string; name: string | null }>;
  /** The founder, whose blocks keep visitors out. */
  founderId: string | undefined;
}

/** Reads a hall. `tanks`: those open at each size, each made `habitat` until somebody chooses. */
export async function readGuildHall(
  db: Database,
  guildId: string,
  tanks: (places: number) => readonly string[],
  habitat: string,
): Promise<SavedGuildHall | undefined> {
  const [guild] = await db
    .select()
    .from(guilds)
    .where(and(eq(guilds.id, guildId), isNull(guilds.endedAt)));
  if (!guild) return undefined;
  const set = await tanksOf(db, guildId);
  const owned = await ownedOf(db, guildId);
  const catcher = sql<string | null>`(select c.name from players c where c.id = ${items.caughtBy})`;
  const lent = await db
    .select({ item: items, catcher, playerId: players.id, name: players.name })
    .from(items)
    .innerJoin(players, eq(players.id, items.playerId))
    .where(eq(items.guildId, guildId))
    .orderBy(items.createdAt, items.id);
  const [founder] = await db
    .select({ playerId: guildMembers.playerId })
    .from(guildMembers)
    .where(and(eq(guildMembers.guildId, guildId), eq(guildMembers.rank, 'founder')));
  const { id, name, tag, crest, hallOpen: open } = guild;
  return {
    guild: { id, name, tag, crest, open },
    hall: {
      tanks: tanks(guild.places).map(
        (tankId) =>
          set.find((one) => one.id === tankId) ?? {
            id: tankId,
            habitat,
            plants: [],
            ornaments: [],
            light: null,
          },
      ),
      habitats: [...owned.habitats],
      trophies: [],
      decor: [...owned.decor].flatMap(([decorId, count]) => Array<string>(count).fill(decorId)),
      fish: lent.flatMap(({ item, catcher: caught }) =>
        item.tankId === null ? [] : [{ tankId: item.tankId, fish: fishOf(item, caught) }],
      ),
      open,
      // It earns nothing: a member keeps the ten that earn at home.
      store: emptyStore(Date.now()),
      guests: [],
    },
    lenders: new Map(lent.map((row) => [row.item.id, { playerId: row.playerId, name: row.name }])),
    founderId: founder?.playerId,
  };
}

function fishOf(item: typeof items.$inferSelect, catcher: string | null): SavedFish {
  return {
    id: item.id,
    fishId: item.contentId,
    grams: item.grams ?? 0,
    size: (item.size ?? 'normal') as CaughtFish['size'],
    clean: item.clean ?? false,
    favourite: item.favourite,
    ...(item.by !== 'rod' && { offLine: true as const }),
    ...variantOf(item),
    ...(item.tradedAt && { tradedAt: item.tradedAt.getTime(), catcher: catcher ?? NOBODY_NAMED }),
  };
}

/** Those of some fish that are in a player's bag now: they came back from a guild's hall. */
export async function fishInBag(
  db: Database,
  playerId: string,
  itemIds: readonly string[],
): Promise<SavedFish[]> {
  if (itemIds.length === 0) return [];
  const catcher = sql<string | null>`(select c.name from players c where c.id = ${items.caughtBy})`;
  const rows = await db
    .select({ item: items, catcher })
    .from(items)
    .where(
      and(
        eq(items.playerId, playerId),
        eq(items.kind, 'fish'),
        isNull(items.tankId),
        inArray(items.id, [...itemIds]),
      ),
    );
  return rows.map((row) => fishOf(row.item, row.catcher));
}

/** Halls of guilds open to anybody, by the beginning of their name or by their tag; or these ones. */
export async function openGuildHalls(
  db: Database,
  { ids = [], name }: { ids?: readonly string[]; name?: string | undefined },
): Promise<
  { id: string; name: string; tag: string; crest: string; open: boolean; fish: number }[]
> {
  const key = name?.replaceAll(' ', '').toLowerCase();
  if (!key && ids.length === 0) return [];
  return db
    .select({
      id: guilds.id,
      name: guilds.name,
      tag: guilds.tag,
      crest: guilds.crest,
      open: guilds.hallOpen,
      fish: sql<number>`(select count(*)::int from items i where i.guild_id = ${guilds.id})`,
    })
    .from(guilds)
    .where(
      and(
        isNull(guilds.endedAt),
        key
          ? sql`(starts_with(${guilds.nameKey}, ${key}) or ${guilds.tag} = ${key.toUpperCase()})`
          : inArray(guilds.id, [...ids]),
      ),
    )
    .limit(10);
}
