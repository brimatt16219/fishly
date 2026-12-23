import { GUILDS } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { guildNameKey, ROOM, xpToReach } from '@fishly/shared';
import { eq } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { ErrorLog } from '../db/ErrorLog.ts';
import { foundGuild } from '../db/guilds.ts';
import { guildAsks, notes } from '../db/schema.ts';
import { acceptMove, type Placed } from './movement.ts';
import { NOTES_AN_HOUR } from './Notes.ts';
import { type Page, TestPages, until } from './testPages.ts';

/**
 * What one page can do to a room by asking a great deal, or everything at
 * once (task 5.38, `docs/security.md`). Each test was first seen to fail.
 */
const game = new TestPages();
beforeAll(() => game.open((db) => ({ errors: new ErrorLog(db) })), 60_000);
afterAll(() => game.close());

const settled = (page: Page) =>
  until(() => page.last(ROOM.guild, 'guild') !== undefined, 'the guild page');

describe('walking', () => {
  it('is no faster for a page that reports more often', () => {
    const speed = 3.2;
    let at: Placed = { x: 0, z: 0, facing: 0, at: 0 };
    // Ten seconds of a script that says sixty times a second that it is far ahead.
    for (let ms = 0; ms <= 10_000; ms += 1000 / 60) {
      at = acceptMove(at, { x: at.x + 5, z: 0, facing: 0 }, ms, speed).placed;
    }
    // As fast as the room lets anybody walk, and what may be saved up for a late report.
    expect(at.x).toBeLessThan(speed * 1.25 * (10 + 3.1));
  });

  it('forgives a connection that hangs for two seconds and then says it all', () => {
    const speed = 3.2;
    let at: Placed = { x: 0, z: 0, facing: 0, at: 0 };
    let corrected = 0;
    const report = (sent: number, heard: number): void => {
      const done = acceptMove(at, { x: (sent / 1000) * speed, z: 0, facing: 0 }, heard, speed);
      at = done.placed;
      if (done.corrected) corrected++;
    };
    for (let ms = 100; ms <= 3000; ms += 100) report(ms, ms);
    for (let ms = 3100; ms <= 5000; ms += 100) report(ms, 5000);
    for (let ms = 5100; ms <= 6000; ms += 100) report(ms, ms);
    expect(corrected).toBe(0);
    expect(at.x).toBeCloseTo(6 * speed);
  });
});

describe('asking for everything at once', () => {
  it('keeps no more notes than an hour allows', async () => {
    await game.player('flood-notes');
    const page = await game.join('flood-notes');
    for (let i = 0; i < 40; i++) {
      page.room.send(ROOM.note, { type: 'note', text: `Flood ${i}`, device: 'phone' });
    }
    await until(() => (page.heard[ROOM.note]?.length ?? 0) >= 40, 'the answers');
    const { db } = game.database;
    const kept = (await db.select().from(notes)).filter(({ text }) => text.startsWith('Flood'));
    expect(kept).toHaveLength(NOTES_AN_HOUR);
    await page.leave();
  });

  it('sends no more invitations to a guild than may wait', async () => {
    const { db } = game.database;
    const xp = xpToReach(GUILDS.found.level, CONTENT.levels);
    const founder = await game.player('flood-founder', 'Flooder', { xp });
    await game.store.changeCoins(founder, GUILDS.found.coins, 'test');
    const name = 'Flood Gate';
    const guildId = await foundGuild(
      db,
      founder,
      {
        name,
        nameKey: guildNameKey(name),
        tag: 'FLOD',
        crest: 'round/fish/3/8',
        words: [],
        joining: 'open',
      },
      GUILDS,
    );
    const count = GUILDS.invites.waiting + 15;
    for (let i = 0; i < count; i++) await game.player(`flood-guest-${i}`, `Guest${i}`, { xp });
    const page = await game.join('flood-founder');
    await settled(page);
    for (let i = 0; i < count; i++) {
      page.room.send(ROOM.guild, { type: 'inviteName', name: `Guest${i}` });
    }
    const answers = () => page.count(ROOM.guild, 'done') + page.count(ROOM.guild, 'refused');
    await until(() => answers() >= count, 'the answers', 20_000);
    const sent = await db.$count(guildAsks, eq(guildAsks.guildId, guildId));
    expect(sent).toBeLessThanOrEqual(GUILDS.invites.waiting);
    await page.leave();
  });

  it('asks the database nothing with an id that is none', async () => {
    await game.player('flood-ids', 'FloodIds');
    const page = await game.join('flood-ids');
    await settled(page);
    const id = '-'.repeat(36);
    page.room.send(ROOM.guild, { type: 'withdraw', id });
    page.room.send(ROOM.guild, { type: 'ask', guildId: id });
    page.room.send(ROOM.people, { type: 'answer', id, yes: true });
    page.room.send(ROOM.word, { type: 'read', id });
    page.room.send(ROOM.trade, { type: 'report', tradeId: id, reason: 'other' });
    await new Promise((resolve) => setTimeout(resolve, 500));
    const failed = await new ErrorLog(game.database.db).recent();
    expect(failed.map(({ place, message }) => [place.split('\n')[0], message])).toEqual([]);
    await page.leave();
  });

  it('writes only so much for a page that never stops', async () => {
    await game.player('flood-writes');
    const page = await game.join('flood-writes');
    const fish = page.land();
    let bags = page.count(ROOM.bag, 'bag');
    const asked = 165;
    for (let i = 0; i < asked; i++) {
      page.room.send(ROOM.bag, { type: 'favourite', itemId: fish, on: i % 2 === 0 });
      // Under the number at which a page is cut off.
      if (i % 50 === 49) await new Promise((resolve) => setTimeout(resolve, 1100));
    }
    await new Promise((resolve) => setTimeout(resolve, 1000));
    expect(page.closed).toBeUndefined();
    bags = page.count(ROOM.bag, 'bag') - bags;
    expect(bags).toBeGreaterThan(60);
    expect(bags).toBeLessThan(120);
    // Walking and fishing are never held up by it.
    page.room.send(ROOM.fishing, { type: 'cancel' });
    await page.leave();
  });
});
