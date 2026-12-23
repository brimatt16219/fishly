import { and, eq, isNull } from 'drizzle-orm';
import { resetGuild } from '../db/moderation.ts';
import { guildMembers, guilds, players } from '../db/schema.ts';
import { openLiveDatabase } from './liveDatabase.ts';

/**
 * `pnpm guild <tag>`: a guild and who leads it. `pnpm guild <tag> reset` takes
 * a bad name, tag and crest off it: it gets plain ones, and its founder may
 * choose again after the usual thirty days. Its own rooms show the change
 * when somebody next opens the guild's page.
 */
const [tag = '', what] = process.argv.slice(2);
const database = await openLiveDatabase();
try {
  const { db } = database;
  const [guild] = await db
    .select()
    .from(guilds)
    .where(and(eq(guilds.tag, tag.toUpperCase()), isNull(guilds.endedAt)));
  if (!guild) console.log('Give the tag of a guild, such as: pnpm guild REED reset');
  else {
    const [founder] = await db
      .select({ name: players.name })
      .from(guildMembers)
      .innerJoin(players, eq(players.id, guildMembers.playerId))
      .where(and(eq(guildMembers.guildId, guild.id), eq(guildMembers.rank, 'founder')));
    console.log(`${guild.name} [${guild.tag}], crest ${guild.crest}, led by ${founder?.name}`);
    if (what === 'reset') {
      const plain = await resetGuild(db, guild.id);
      console.log(`It is now ${plain.name} [${plain.tag}].`);
    }
  }
} finally {
  await database.close();
}
