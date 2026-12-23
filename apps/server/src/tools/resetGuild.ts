import { guildNameKey } from '@fishly/shared';
import { and, eq, isNull, sql } from 'drizzle-orm';
import { guildMembers, guilds, players } from '../db/schema.ts';
import { openLiveDatabase } from './liveDatabase.ts';

/**
 * `pnpm guild <tag>`: a guild and who leads it. `pnpm guild <tag> reset` takes
 * a bad name, tag and crest off it: it gets plain ones, and its founder may
 * choose again after the usual thirty days. Its own rooms show the change
 * when somebody next opens the guild's page.
 */
const [tag = '', what] = process.argv.slice(2);
/** Letters made of a number, for a name and a tag that nobody has. */
const lettersOf = (n: number, count: number): string =>
  Array.from({ length: count }, (_, i) =>
    String.fromCharCode(65 + (Math.floor(n / 26 ** i) % 26)),
  ).join('');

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
      for (let tried = 0; ; tried++) {
        const n = Math.floor(Math.random() * 26 ** 4);
        // Spelled with letters nobody chose; X first, so that it makes no word.
        const name = `Guild X${lettersOf(n, 4).toLowerCase()}`;
        const plain = { name, nameKey: guildNameKey(name), tag: `X${lettersOf(n, 3)}` };
        try {
          await db
            .update(guilds)
            .set({ ...plain, crest: 'round/shell/0/9', renamedAt: sql`now()` })
            .where(eq(guilds.id, guild.id));
          console.log(`It is now ${plain.name} [${plain.tag}].`);
          break;
        } catch (error) {
          if (tried >= 5) throw error;
        }
      }
    }
  }
} finally {
  await database.close();
}
