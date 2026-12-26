# Security

What stands between the game and somebody who means it harm, and what was found when all of it was gone through on 2026-12-23 (task 5.38). It says nothing here of anything that is still open but that it is.

Whoever adds something a page can send, a route or a table reads "The rules" first.

## The rules

1. **A page can send anything**, at any moment, twice at once, or never. Every message is read by a function that gives nothing for what it does not know (`read...Request` in `packages/shared`), and the room asks again whether the player may.
2. **The database has the last word.** One page writes for one player, one write after another (`moving.ts`), and each write says for itself whether it can be made: a fish that is not there, coins below nothing or a second of what there is one of are refused by the database. Memory that disagrees costs the player a reload and nothing else.
3. **Count first, then look.** Where something is limited, it is counted in the same breath as it is asked for. A look at the database with the count after it lets through as many as are sent at once.
4. **Nothing about a person is written to a log or an error report.** Say that something failed with `sayFault` (`apps/server/src/edge/faults.ts`), never with `console.error`.
5. **A new table** stands in `apps/server/src/db/keeping.ts`, with what becomes of it when its player leaves.
6. **A new channel** says in `Trades.ts` whether it waits for a trade, and spends from the page's budget by itself.

## What was gone through

| Part                                       | Who may send it                              | How it stands                                                                                                                                                                                                   |
| ------------------------------------------ | -------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Codes by email, Google, Discord            | Anybody                                      | A code lasts ten minutes and five tries, also when they are made at once. An address nobody has proved makes no player. **Found and fixed:** how often, and which routes                                        |
| Sessions and cookies                       | The browser that signed in                   | Kept from the page's code and from other sites, thirty days, ended at once by signing out or leaving                                                                                                            |
| The age check and the name                 | Whoever is signed in                         | **Found and fixed:** it could be gone through again                                                                                                                                                             |
| Joining a room                             | Whoever is signed in and has a character     | One page plays for a player; a second one takes over, on any server. A ban is asked for when a seat is booked and again when it is taken. **Found and fixed:** seats without end, and asked for by another site |
| Chat, names, guild chat                    | Players who are not muted                    | Cleaned, filtered and limited together. Shown as text, never as a page's code                                                                                                                                   |
| Trades                                     | Two players who stand together               | Agreed twice, made in one transaction under an id of its own, so that the same trade sent twice is made once. Nothing found                                                                                     |
| Players' stalls | Anybody of the level of trading, by a stall | The only way coins pass between players. The row of the thing is locked, then both players; a sale moves thing and coins together or nothing. The price the page showed is sent back, and another price sells nothing. Limits are counted under the lock, trades and stalls together. Prices far from the worth are allowed after the first days and listed on the owner's page. A sale is said to the seller until their page answers that it heard; that answer moves nothing |
| Crates of looks | The player at the wardrobe | Drawn by the server from the odds it showed: if another crate was opened meanwhile, nothing is taken. The country is read from the connection, turned into a yes or no for this visit, and never stored |
| Bag, shops, workbench, altar, stalls, kiln | The player, where it stands                  | What it costs leaves memory before the database is asked, and comes back if that says no. Nothing found                                                                                                         |
| Coins                                      | Nobody                                       | They change in one function, with a line in the ledger; a daily look finds any that no line explains                                                                                                            |
| Aquariums, guest books                     | Owner, visitors                              | Asked for by a word made up for the room, never by an id. Nothing found                                                                                                                                         |
| Guilds, invitations, friends               | By rank, as the database has it              | Decided under the guild's lock. **Found and fixed:** many invitations at once                                                                                                                                   |
| Traps, nets, quests, puzzles, weekly jobs  | The player, where they stand                 | A prize is given once by the database's own rule. Answers and seeds stay on the server. **Fixed:** a step that waits for the bell took coins before it looked                                                   |
| The boss                                   | Whoever is there on foot                     | The room plays the fight; a fight is paid for once                                                                                                                                                              |
| Walking, boats, doors                      | The player                                   | The room works out whether they could have got there. **Found and fixed:** walking far too fast                                                                                                                 |
| Fishing                                    | The player                                   | The fish is not told before its reveal, the fight is played again on the server, and neither faster nor much slower than time passes                                                                            |
| The owner's page                           | The owner's proved address, signed in lately | For everybody else it is not there. Every deed is one transaction with its line in the record. Nothing found                                                                                                    |
| Notes to the owner                         | Players                                      | **Found and fixed:** many at once                                                                                                                                                                               |
| Development tools                          | Nobody on the public server                  | Off in `serve.ts`, asked for again where each is used, with a test that a public server has none                                                                                                                |
| Error reports, health                      | The page, the host                           | Cleaned, sixty a minute over everybody. **Found and fixed:** what the server's own errors said                                                                                                                  |
| What the page may load                     | -                                            | **Found and fixed:** nothing said so                                                                                                                                                                            |
| What we depend on                          | -                                            | `pnpm audit` knows of one hole, in a tool that makes migrations on our own computers and starts nothing that listens                                                                                            |

## What was found and is fixed

Each has a test that failed before: `apps/server/src/security.test.ts`, `room/flood.test.ts`, `db/ErrorLog.test.ts`, `auth/leaving.test.ts`, `db/leaving.test.ts`.

**Serious**

- **Codes by email without end.** Anybody could have the game write to any address as often as they liked, at our cost, and each code was five more guesses at six digits. Now one address gets 5 in a quarter of an hour and 20 a day, one place on the web asks for 40 an hour, and there are 400 an hour in all.
- **Requests of any size.** Colyseus and Better Auth read whatever they are sent into memory before they ask who sends it. Now nothing over 32 kB gets in.
- **Seats without end.** One signed-in player could book seats until the server was full of empty rooms. Now 8 in twenty seconds.
- **The first screen could be gone through again.** With it a player got around the thirty days between two names, and somebody banned got a new name.

**Middling**

- **Walking at any speed.** Each report of a step was allowed a little over, and a page may send sixty a second. Now that little is saved up, three seconds of it at the most.
- **Personal details in logs and error reports.** The database's errors repeat the values sent to it, such as an address or a line of chat, and our own named players by id.
- **Sign-in routes the game does not use** were open, and through one a name and a picture could be saved, which the game promises not to keep.
- **Any site could read what the server answers.** Only the cookies' own rule stood in the way. Now there are two.
- **No page headers.** Another site could show the game inside itself and have a player press Trade without knowing. Now the page is shown inside no other and runs only its own code.
- **A page that never stops asking** had the database write sixty times a second. Now a page has sixty asks at once and ten more each second, besides walking, sailing and reeling.

**Small**

- Limits that were looked at before they were counted let through what came at once: notes to the owner, guild invitations, places in a friend's sea, the free change of name.
- Ids that are none reached the database, and each was an error report.
- An address that makes no sense left a request hanging and an error that nobody caught.
- A wrong request was answered with the places of files on the server.

## What is left

Known, and told to the owner apart from this file:

- With several game servers (task 5.37) each counts the limits that matter and tells the others, so two asks in the same instant on two of them may both pass. Those about value are counted in the database.
- Between game servers: whoever can write to the database can speak as one of them, as they could already change anything. A connection is passed on only to an address out of the servers' own list, never to one that a page names, and only once. `/health/servers` is open to anybody and gives numbers only.
- How the hosts say where a request comes from has to be looked at once on the test copy.
- Supabase's own door to the tables has to be shut by the owner (`hosting.md`, step 1).
- One address can be kept from getting codes for a day by somebody who asks for them in its place. Whoever is signed in stays so for thirty days, and Google and Discord still work.
- A script that plays like a person is for the watch (task 3.19), not for this. Since the bite tells how rare a fish is (task 5.93), a script could leave every plain one alone. Played through with every main rod, that would have brought up to 36% more coins an hour late in the game; with the seconds that a fish let go costs (`bite.wary`) it brings 7% less at best, so there is nothing to win. The watch counts who does it all the same (`choosy` in `apps/server/src/watching/signs.ts`), as a weak sign, for a person may do it too.

Go through all of it again before the launch, and after anything new that costs money.
