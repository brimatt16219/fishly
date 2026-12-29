# Hosting

How the game runs online (task 1.16), and the steps that need the owner's accounts. Claude wrote the code and settings; creating accounts, paying, and pasting secrets into each host's settings are the owner's.

## How it fits together

| Part          | Where                                                    | What it does                                                                                                                                       |
| ------------- | -------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| The page      | Vercel, at its free `vercel.app` address                 | Serves the built game. Passes every request under `/game` on to the game server (`apps/client/vercel.json`), so sign-in cookies are the page's own |
| Game server   | Railway, North America                                   | `node apps/server/src/serve.ts`, set up by `railway.json`. Rooms, sign-in, saving, error reports                                                   |
| Database      | Supabase (players' copy), Railway PostgreSQL (test copy) | PostgreSQL. The game server brings its tables up to date each time it starts                                                                       |
| Email         | Resend                                                   | Sends sign-in codes                                                                                                                                |
| Error reports | The game's own database                                  | Read with `pnpm errors`                                                                                                                            |

Joining a room has two steps. The page books a seat with an ordinary request, which goes through Vercel with the sign-in cookie. The live game connection then goes straight to the game server's own Railway address, which the server gives the page with the seat: Vercel cannot carry live connections. `apps/server/src/hosting.test.ts` plays this whole path on one computer.

## Two copies

- **Test copy:** follows `main`. Every merged pull request goes here first.
- **Players' copy:** follows the `live` branch. `pnpm release` pushes `main` to `live`, which releases what is on the test copy. Claude runs it only when the owner says.

When a new version is up, Railway tells the old game server to stop. The old one sends every player's page to the new one and finishes writing what they did; `drainingSeconds` in `railway.json` gives it ten seconds for that. Without the setting Railway gives it none.

## Setting it up

The page needs the game server's address and the game server needs the page's, so do it in this order: the `live` branch, Supabase and Resend; the Railway project and its two domains, without the variables yet; the Vercel project, which gives the page addresses; then Railway's variables; then Google and Discord. A server deploy that fails before its variables are set is expected.

### 0. The `live` branch

Railway and Vercel can only follow a branch that exists. The owner tells Claude to run `pnpm release` once, or pushes `main` to `live` themselves.

### 1. Supabase: the players' database

1. Make a project in a North American region, for example East US.
2. Under Connect, copy the **Session pooler** connection string. It works over IPv4, which Railway needs; the direct connection is IPv6 only. Put the database password into it. A password with characters such as `@`, `#`, `/` or `:` breaks the address unless written in percent form; a password of only letters and numbers avoids that, and Supabase can reset it under Database settings.
3. Under Project Settings, Data API, switch the Data API off. The game does not use it: it speaks to the database itself. Left on, it is a second door to every table. The tables are locked against it as well (row-level security, migration 0049), so Supabase's adviser may note "RLS enabled, no policy": that is meant.
4. Daily backups come with Supabase's paid plans, and none with the free one. Check that the project's plan includes them. What to do with one is under "If the players' database is lost or damaged" below.

### 2. Railway: the game server

1. Make a project from the GitHub repository. Railway reads `railway.json` for how to start and check the server.
2. Make two environments, `production` and `test`. In each, the game server's source branch is:
   - `live` in `production`;
   - `main` in `test`.
3. In `test`, add a PostgreSQL database from Railway's own templates. It is the test copy's database, so the players' data is never touched by a test.
4. In each environment, under Networking, generate a public domain. Railway gives the server its own address in `RAILWAY_PUBLIC_DOMAIN`; nothing more to set for that.
5. Set the variables below in each environment.

### 3. Resend: sign-in emails

1. Make an API key with permission to send only.
2. **Until a domain of the game's own is added and verified, Resend delivers only to the address the Resend account was made with, from `onboarding@resend.dev`.** So on the free address, other players sign in with Google or Discord, and emailed codes reach only the owner. Buying a domain and verifying it with Resend lifts this.

### 4. Vercel: the page

1. Import the repository and set the project's **Root Directory** to `apps/client`. `apps/client/vercel.json` holds the rest: how to build, and where requests go. Sign-in, the account and error reports keep their whole path on the game server; the rest of `/game` goes to the game server's root, which is where Colyseus answers a page joining a room. Vercel reads `FISHLY_GAME_SERVER` as each request arrives, so changing it needs a redeploy but no change to the file. It is a plain JSON file on purpose: Vercel checks the file before it builds, without the project's settings, so a `vercel.mjs` that built the address from a setting failed that check.
2. Under Git, set the **Production Branch** to `live`.
3. Set `FISHLY_GAME_SERVER` twice:
   - for Production: `https://` and the `production` game server's Railway domain, with no `/` at the end;
   - for Preview, on the branch `main`: `https://` and the `test` game server's Railway domain.
4. The players' page is the project's `vercel.app` address. The test page is the address Vercel keeps for the `main` branch, ending `-git-main-....vercel.app`. Vercel asks for a Vercel sign-in on that one, which keeps it to the owner.

### 5. Google and Discord

Add a redirect address for each page, players' and test:

- Google: `https://<page address>/game/auth/callback/google`
- Discord: `https://<page address>/game/auth/callback/discord`

Google lets only its listed test users sign in while the app's consent screen is in Testing. Publishing it (Google Auth Platform, Audience) opens it to everyone; an app that asks only for the name and email address needs no review from Google.

### Game server variables (Railway)

Set them per environment. Never put their values in the repository or in chat.

| Variable                                     | What it is                                                                                                                                                                                                                                                  |
| -------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `DATABASE_URL`                               | Production: the Supabase session pooler string. Test: Railway's own, `${{Postgres.DATABASE_URL}}`                                                                                                                                                           |
| `FISHLY_PUBLIC_URL`                          | The page's address exactly, such as `https://fishly.vercel.app`, with no slash at the end                                                                                                                                                                   |
| `FISHLY_AUTH_SECRET`                         | 32 or more random characters, different in each environment. Make one with `node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"`. Changing it signs everyone out, and forgets the bans of players who have deleted their account |
| `RESEND_API_KEY`                             | The Resend sending key                                                                                                                                                                                                                                      |
| `FISHLY_EMAIL_FROM`                          | `Fishly <onboarding@resend.dev>` until a domain is verified; then an address on that domain                                                                                                                                                                 |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`   | Optional: Google sign-in is on once both are set                                                                                                                                                                                                            |
| `DISCORD_CLIENT_ID`, `DISCORD_CLIENT_SECRET` | Optional: Discord sign-in, the same                                                                                                                                                                                                                         |
| `FISHLY_OWNERS`                              | Who may open the owner's page: the email address the owner signs in to the game with. Several are parted by commas. Without it there is no such page                                                                                                        |
| `FISHLY_APPEALS_EMAIL`                       | Optional: where a player who was warned, muted, suspended or banned is told to write. Without it they are told to ask whoever invited them to the game                                                                                                      |
| `FISHLY_PUBLIC_ADDRESS`                      | Only on a host other than Railway: the server's own address, such as `game.example.com`                                                                                                                                                                     |
| `FISHLY_NO_CRATES_IN`                        | Optional: countries in which crates of looks are not sold, as two letters parted by commas. Without it `BE,NL`; empty for none. Where there is a list, a player whose country is not known gets none either                                                 |
| `FISHLY_SERVERS`                             | Optional: `many` when there is more than one game server. See "Several game servers" below                                                                                                                                                                  |
| `FISHLY_PRIVATE_ADDRESS`                     | Optional, with the one before: where the other game servers reach this one, without a port (an IPv6 address in square brackets), if it finds the wrong address by itself                                                                                    |

The server will not start without the first five. It says which are missing, never their values.

## Running it

- **Health:** Railway calls `/health` after each start and keeps the old version running until the new one answers.
- **How full it is:** `/health/servers` on the game server's own domain gives players, rooms and how busy each game server is. Numbers only; anybody may look.
- **Error reports:** `pnpm errors` prints the latest. It reads `DATABASE_URL` from the environment or from `apps/server/.env.production`, which git ignores. `pnpm errors 100` prints more. A report keeps the message, where in the code it happened and the version, cleaned of email addresses, query strings and long numbers; no player, IP address or browser. Reports are deleted 30 days after they were last seen.
- **Deleted accounts:** once an hour the server deletes every account, and every single character, whose player asked for it seven days before. A character waits longer while its account is suspended or banned, a report about it is open, or the watch limits it. Nothing has to be done for it. The log says how many went, and an error report tells of one that failed; it is tried again an hour later.
- **By itself** the server deletes, every 6 hours, what has been kept long enough (error reports, lapsed friend asks, the fights of flagged players, sign-ins that are over or came to nothing), and once a day looks for trades and items that cannot be. A fault found is an error report.
- **Once an hour** the server closes the months of guilds that are over, from the 2nd of the next month, hands on guilds whose founder is gone, and forgets old news. A month missed while the server was down is closed when it is back.
- **A bad guild name:** `pnpm guild <tag>` shows a guild and `pnpm guild <tag> reset` gives it a plain name, tag and crest.
- **Switches:** `pnpm switch` prints what can be turned off without a new version, and `pnpm switch trading off` does it within half a minute. `limits` starts off: turn it on once the numbers of the watch have been set.
- **Players and trades:** `pnpm watch` lists players flagged for playing by script, and `pnpm trades <name>` a player's trades. Both read `DATABASE_URL` as `pnpm errors` does.
- **A word to the players:** `pnpm post`, see "Writing a letter" below.
- **One player's loss:** `pnpm mend <name>`, see "Giving back what somebody lost" below.
- **A new version** of the server drops everyone from the room for a few seconds; pages join again by themselves. Players are then back where they stood, or at the helm of their boat as it lay, and a sea has Ithmere's meter, the lantern of Frostspire Reach and the lamps of Lanternquay as they were. Both are kept for a quarter of an hour.

## Several game servers

One game server holds every room until this is switched on (task 5.37). How it works: `docs/architecture.md`, section 5. Nothing about it can be tried without the hosts, so **do it on the test copy first**, and on the players' copy only once the last step there says yes.

What the owner does by hand:

1. **Supabase**, only for the players' copy: under Database, Settings, raise the connection pool size to at least 12 for each game server and 6 to spare: 30 for two. A game server holds 6 connections, and while a new version goes up there are twice as many servers. It comes set to 15. It must stay under what the database takes, 60 on the smallest sizes. The connection string must be the **Session pooler** one, as it is now: the servers hear one another through it, which the transaction pooler (port 6543) cannot do.
2. **Railway**, the game server's Variables: `FISHLY_SERVERS` = `many`. Deploy, still with one server. Open `https://<the game server's domain>/health/servers`: it lists one server with an id of four letters instead of `only`.
3. **Railway**, the game server's Settings, Scale: 2 replicas, in the same region.
4. Open `/health/servers` again, several times. It should list two servers, and the one that does not answer should say `"reached": true`. **If it says false,** the replicas cannot reach each other: go back to 1 replica and tell Claude. Pages would fail to join about every other time.
5. Play on two devices at once, and make a release on the test copy while both play.

To switch it off: 1 replica first, then remove the variable.

**What only the hosts can show,** since it was tried on one computer with two processes behind an address that hands each connection to the next one:

- that one replica reaches another over the private network. Railway's documents promise that between services and say nothing of replicas of one. Each server finds its own address there and gives it to the others; if it finds the wrong one, set `FISHLY_PRIVATE_ADDRESS` to the right one;
- how the replicas are stopped at a release: at once or one after the other. Both are provided for;
- `LISTEN` through Supabase's session pooler. Its documents allow it.

**If the replicas cannot reach each other:** instead of replicas, make a second Railway service from the same repository and branch, with the same variables and a public domain of its own. Every seat says at which address its room is, so pages go straight to the right server and nothing has to be passed on. The page's requests go to the first service, and that one alone would then answer for joining: if it is down, nobody new gets in.

**What it costs a month,** by Railway's price list of December 2026 (10 dollars for a gigabyte of memory, 20 for a processor, 5 cents for a gigabyte sent out): a second game server is 5 to 8 dollars: about half a gigabyte of memory with its sea full (499 MB at most in `docs/results.md`) is 5, and a few percent of a processor up to 2 more. What players receive costs the same however many servers there are; what servers pass on to each other is free. The Hobby plan allows 6 replicas, Pro 42. No new service is needed.

## If the players' database is lost or damaged

Practise this once before the closed test, on a day when nothing is wrong. It takes a new project, so the players' own is never touched.

1. **Stop the harm.** If a fault in the game does the damage, stop the `production` game server on Railway first. Players see that the game is away; nothing more is lost.
2. **Restore into a new project, not over the old one.** In Supabase, under Database, Backups, choose "Restore to a new project" and the last backup from before the damage. It needs a paid plan, and the new project costs money for as long as it is there. The old one stays as it is, to look things up in.
3. **Check the copy.** Put the new project's Session pooler address in `apps/server/.env.production` as `DATABASE_URL=...` and run `pnpm sound`. It only reads. It must say "Nothing is wrong with it", and it says until when it goes: whatever players did after that is gone.
4. **Point the game at it.** Set `DATABASE_URL` of the `production` game server on Railway to the new address. It starts again by itself, and brings the tables up to date if the copy is from an older version.
5. **Look.** Sign in, and see that your player, coins and fish are there. Then tell players until when the game went back.
6. Delete the old project only when nobody needs it any more. After a drill, delete the new one instead, and take the address out of `.env.production`.

**Deleted accounts in a backup.** A backup still has whoever was deleted after it was made. One from the last seven days also has the day on which they were to go, and the server deletes them again within an hour of being pointed at it. An older one does not, so never go back farther than seven days, and set the backups to be kept no longer than that. Somebody who asked after the backup was made is there as if they had not: tell players so when the game goes back.

A backup is a day old at the worst. To lose less than that, Supabase sells going back to any minute as an extra; the closed test does not need it.

With every change GitHub makes a copy of a database that was played in, restores it elsewhere and compares the two, table by table ("Restore drill" in `.github/workflows/checks.yml`). That shows that our tables survive it. Only the drill above shows that the backups at Supabase are really there.

## Writing a letter

Letters wait in the mailbox of every large town until they are opened, and may bring something. `pnpm post` writes them into the database, with the address in `DATABASE_URL` or `apps/server/.env.production`; there is no way to it over the network. Nothing is sent without `do` at the end.

1. **Write it** in a text file: the title (at most 40 letters), an empty line, then up to eight paragraphs. Plain letters only, as the game's font has no others; quotation marks and dashes of a word processor are put right by themselves.
2. **See what would be sent,** to how many, and with what:

   ```
   pnpm post everybody letter.txt coins=200 bait=lugworm:10
   pnpm post before=2027-01-01 letter.txt look=postcap until=2027-01-31
   pnpm post player=Nell letter.txt fish=dock-sprat:shiny:mossback
   ```

   `everybody` is whoever has joined by now, `anybody` also whoever joins later, `before=` whoever was here before that day (UTC). With `until=` it goes from the mailboxes after that day if nobody has opened it. Presents: `coins=`, `bait=id:count`, `part=id:count`, `bobber=`, `look=`, `decor=` and `fish=id`, at most six.
3. **Send it:** the same with `do` at the end. Whoever is playing sees the flag within a minute.
4. **Look after it:** `pnpm post` lists the last letters with how many have opened and emptied each. `pnpm post back 12 do` takes one back from everybody who has not opened it; whoever has keeps it, with what is in it.

## Giving back what somebody lost

For a loss that was the game's fault: a fish gone with a crash, coins that never came. `pnpm mend` works on the database itself, with the address in `DATABASE_URL` or `apps/server/.env.production`, so only you can use it: nothing on the server leads to it.

1. **Look.** `pnpm mend Nell` shows what the player has, their latest fish and the last 20 lines of their ledger. See whether what they say is missing really is.
2. **Say what and why.** One thing at a time, with the reason in quotation marks:

   ```
   pnpm mend Nell coins 500 "Lost as the server stopped on 23 December"
   pnpm mend Nell fish kelp-wrasse 1240 shiny coat=mossback "..."
   pnpm mend Nell rod quayside-rod "..."
   pnpm mend Nell bait lugworm 20 "..."
   ```

   It only says what the player would get and what their ledger would say. A fish without a weight gets the average of its kind. Things go by their ids; a wrong one gets the list of those there are. The kinds are `rod`, `bobber`, `charm`, `boat`, `bag`, `trap`, `net`, `key`, `habitat` and `decor`, and with a number `bait` and `part` (relics too).

3. **Do it.** Send the same again with `do` at the end.
4. **Tell the player.** Somebody who is playing has it once they load the game again.

- Every one leaves a line in the ledger that begins with "mended:", also when no coins change. It is never deleted, and the player can read it in the file of all we hold about them, so write a reason you would say to them.
- The same thing for the same reason is given once. If a command seems to have failed, send it again: it says so if it went through.
- It gives and never takes. A fish given back adds no XP and no page to the book. What was lost in a trade is not mended here: `pnpm trades` shows where it went.

## The owner's page

Reports, players, testers' notes, the numbers of the game and the record of everything done there, at `<the page's address>/game/owner`, on a computer or a phone.

1. Set `FISHLY_OWNERS` on the game server, in each environment, to the address you sign in to the game with. It must be one that was proved, by an emailed code or by Google or Discord. Railway starts the server again by itself.
2. Sign in to the game as usual, then open the address above and keep it as a bookmark. Nothing in the game leads there.
3. To everybody else the address does not exist: they get the server's ordinary "not found". If you get it too, you are not signed in, or with another address.

- It asks for a fresh sign-in after 12 hours, and for a suspension, a ban, taking gains back or undoing one of those after 15 minutes. **Until a domain is verified with Resend, codes reach only the address the Resend account was made with:** make that one the owner's, or sign in with Google or Discord.
- What is done there holds within a second for somebody who is playing, and within three seconds if they are on another server, as while a new version goes up.
- The game server sends the page itself, from `apps/client/src/owner`, and nothing of it is in what Vercel publishes.
- Closed reports are deleted after 90 days, notes 90 days after they were put away and after a year at the most, and the counts after 400 days.
- `pnpm watch`, `pnpm trades` and `pnpm guild` still do the same from the command line. What they change is not in the page's record.

## Costs

The owner already pays for Railway and Supabase. The game adds:

- the game server on each copy;
- the test copy's small database;
- on Supabase, the players' database, which may fit in the plan's included compute;
- a second game server, once it is switched on: 5 to 8 dollars a month ("Several game servers" above).

Check each dashboard's usage after the first week.
