import { RELICS } from './altar.ts';
import { AQUARIUM } from './aquarium.ts';
import { AREAS } from './areas.ts';
import { BAGS } from './bags.ts';
import { BAITS } from './baits.ts';
import { BOATS } from './boats.ts';
import { BOBBERS } from './bobbers.ts';
import { BOOK } from './book.ts';
import { BOSSES } from './bosses.ts';
import { CHARMS } from './charms.ts';
import { CUPS } from './cups.ts';
import { DREAMS } from './dreams.ts';
import { FESTIVALS } from './festivals.ts';
import { GUILDS } from './guilds.ts';
import { HIDDEN_PLACES } from './hidden.ts';
import { HOMES } from './homes.ts';
// The list of all fish is put together there; it is read only once somebody asks for a tier.
import { FISH } from './index.ts';
import { LEVELS } from './levels.ts';
import { LOOKS } from './looks.ts';
import { PARTS } from './parts.ts';
import { CREW_RULES } from './places/crews/crews.ts';
import { QUESTS } from './quests.ts';
import { RAFTMARKET } from './raftmarket.ts';
import { RECIPES } from './recipes.ts';
import { RODS } from './rods.ts';
import { SEA } from './sea.ts';
import { lookId, type TieredKind, type TierId, type Tiers, tiersOf } from './tiers.ts';
import { TOWNSFOLK } from './townsfolk.ts';
import { NETS, TRAPS } from './traps.ts';
import type { LookStylePart } from './types.ts';
import { MARKET } from './undersold.ts';

let table: Tiers | undefined;

/** What can be made or named beside the tiered things, and has no tier: gear against the cold and the like. */
type OtherKind = 'key' | 'fish';

/** The tier of one of the game's things (`tiers.ts`), or nothing if there is no such thing. */
export function tierOf(kind: TieredKind | OtherKind, id: string): TierId | undefined {
  table ??= tiersOf({
    aquarium: AQUARIUM,
    areas: AREAS,
    bags: BAGS,
    baits: BAITS,
    boats: BOATS,
    bobbers: BOBBERS,
    book: BOOK,
    bosses: BOSSES,
    charms: CHARMS,
    crews: CREW_RULES,
    cups: CUPS,
    dreams: DREAMS,
    festivals: FESTIVALS,
    fish: FISH,
    guilds: GUILDS,
    hidden: HIDDEN_PLACES,
    homes: HOMES,
    levels: LEVELS,
    looks: LOOKS,
    market: MARKET,
    nets: NETS,
    parts: PARTS,
    quests: QUESTS,
    raftmarket: RAFTMARKET,
    recipes: RECIPES,
    relics: RELICS,
    rods: RODS,
    sea: SEA,
    townsfolk: TOWNSFOLK,
    traps: TRAPS,
  });
  return table.get(`${kind}/${id}`);
}

/** The same for one style of one part of a player's look. */
export const tierOfLook = (part: LookStylePart, style: string): TierId | undefined =>
  tierOf('look', lookId(part, style));
