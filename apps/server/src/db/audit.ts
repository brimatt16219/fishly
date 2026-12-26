import { type SQL, sql } from 'drizzle-orm';
import type { Database } from './database.ts';

/**
 * Things that cannot be, looked for once a day by the public server. Each
 * finds rows only if something is wrong. What it finds is reported as an
 * error and put right by a person: nothing here changes anything.
 */
export const IMPOSSIBLE: Readonly<Record<string, SQL>> = {
  'coins that no ledger line explains': sql`
    select p.id from players p join lateral (
      select balance from ledger l where l.player_id = p.id order by l.id desc limit 1) last on true
    where p.coins <> last.balance`,
  'a ledger that does not add up': sql`
    select player_id as id from (
      select player_id, balance, change,
        lag(balance) over (partition by player_id order by id) as before
      from ledger) l
    where before is not null and balance <> before + change`,
  // Whoever was given a thing last has it, or it is gone. Anybody else has a copy, or a stolen one.
  'a traded thing with the wrong owner': sql`
    select i.id from (
      select distinct on (item) item, owner from (
        select item, t.made_at as at, case when item::text in (
          select jsonb_array_elements(t.gave_a -> 'fish') ->> 'id') then t.b_id else t.a_id end as owner
        from trades t, unnest(t.item_ids) as item
        union all select item_id, sold_at, buyer_id from stall_sales where item_id is not null) moves
      order by item, at desc) last
    join items i on i.id = last.item
    where i.player_id <> last.owner`,
  'parts that no fish and no line of the log explain': sql`
    select s.player_id || ' ' || s.content_id as id from stock s
    where s.count <> s.fished + coalesce((
      select sum(l.change) from stock_log l
      where l.player_id = s.player_id and l.content_id = s.content_id), 0)`,
  'more trades than a day allows': sql`
    select id from (select a_id as id, made_at from trades union all select b_id, made_at from trades) t
    where made_at > now() - interval '1 day' group by id having count(*) > 30`,
  // An account deleted without `leaveGuild` before it would leave one behind.
  'a guild without a founder': sql`
    select g.id from guilds g where g.ended_at is null and not exists (
      select 1 from guild_members m where m.guild_id = g.id and m.rank = 'founder')`,
  'a guild with more members than places': sql`
    select g.id from guilds g join guild_members m on m.guild_id = g.id
    group by g.id having count(*) > g.places`,
  'a fish in the hall of a guild its owner is not in': sql`
    select i.id from items i where i.guild_id is not null and not exists (
      select 1 from guild_members m where m.guild_id = i.guild_id and m.player_id = i.player_id)`,
  // On a stall it is in nobody's bag. In both, it was copied.
  'a fish on a stall that somebody has as well': sql`
    select g.item_id as id from stall_goods g join items i on i.id = g.item_id`,
};

/** Looks for all of them. Gives how many of each there are, and the first few ids. */
export async function audit(
  db: Database,
): Promise<{ what: string; count: number; ids: string[] }[]> {
  const found: { what: string; count: number; ids: string[] }[] = [];
  for (const [what, query] of Object.entries(IMPOSSIBLE)) {
    const answer = (await db.execute(query)) as unknown;
    // PGlite gives an object with the rows in it, and postgres.js the rows themselves.
    const rows = (Array.isArray(answer) ? answer : (answer as { rows: unknown[] }).rows) as {
      id: string;
    }[];
    if (rows.length > 0) {
      found.push({ what, count: rows.length, ids: rows.slice(0, 5).map(({ id }) => id) });
    }
  }
  return found;
}
