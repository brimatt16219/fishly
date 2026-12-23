# Friends, trading, guilds, boards, and watching for scripts

Design for tasks 3.13 to 3.19, written on 2026-12-22, before any of it is built.

- **The owner** needs only the first part, "For the owner".
- **Whoever builds a task** reads "What all of it stands on", then the section of that task.
- **Decided** is what the owner said on 2026-12-22, or what already stands Decided in the design bible. Everything else is **Proposed**, whether it is marked or not. Tables have a column for it.
- Tasks 3.9 to 3.12 (relics, crafting parts, traps, the week's nine tasks) were designed at the same time in `docs/research/gear-systems.md`. A draft of it was read, and "Where this meets tasks 3.9 to 3.12" lists what the two share.
- The TypeScript and SQL were type-checked against the repository and run on a throwaway database in memory. "What was tried" near the end says what that proves and what it does not. Import lines are left out, and each block starts with the file it is for.
- A **sea** is what the code calls a room: all the islands with up to 20 players. The word "island" would confuse, since one room holds several. A guild's season is called **this month**, because seasons belong to the weather.

## For the owner

### What you get

**Friends (3.13).** A new People button lists who is in your sea, your friends and your guild. You ask someone by pressing their name or typing it, and they say yes or no. Friends show as in this sea, in another sea or offline. Join takes you to a friend in another sea, and Find puts a marker on one who is in yours. A tray holds nine emotes. One is sitting: on benches, on the edge of the docks, on a deck or on the ground, and you can fish while you sit. Any fish in your bag can be held up for others to see.

**Trading (3.14).** Two players near each other put up to six things each into a window and press Ready. A second screen repeats the whole deal in words, and only there does Trade close it. Any change takes both presses back. Everything changes hands at once or nothing does, and every trade is kept in a log for good. It opens once you have answered question 1.

**Guilds (3.15).** A clerk on a small square beside the harbour lane keeps the register. A guild has a name, a tag of 2 to 4 letters shown by its members' names, a crest put together from ready-made parts, its own chat, and three ranks.

**The guild's month (3.16).** Great catches, weekly tasks and bosses add to the guild's rating for the calendar month. Rating opens more places, four things to buy with coins, and gifts for every member. Four bronze statues on the square wear the crests of last month's winners, and the first 50 guilds on each board get a trophy with the month and place on it. One fish counts for much more during one hour in every four, at hours that move on by one each day, and each week has one goal the whole guild adds to.

**The guild's hall (3.17).** The same rooms and tanks as your own aquarium, opened by the guild's size. Every member can put three fish in it. The fish stay theirs, and come back when they leave.

**Boards (3.18).** The heaviest catch of every species, the fullest books, and the guilds. Each shows the first 50, then your own place and your neighbours.

**Watching for scripts (3.19).** The server notices when presses are too fast, too regular or too well informed for a person. It says nothing at first. When two different signs agree on two days, trading and the boards pause for that player until a person has looked.

### Decided and proposed

| Part | Decided by you | Proposed here |
| --- | --- | --- |
| Friends | Friend list, online status, join a friend, emotes, sitting, showing a catch. No gifting, no private servers | Up to 100 friends. No "last seen", no private messages. Joining is for another sea; inside one sea nobody is moved. The last two places of a sea are kept for friends. Nine emotes |
| Trading | Level 20, accounts 3 days old, no tax, things only, two confirms, a permanent log. A traded fish keeps its catcher's name and never counts for the book, mastery, quests or boards | Six things a side, within 4 m, waits of 3 and 5 seconds. Both sides give something. 30 trades a day; in the first week 5, and at most 900 coins' worth given away a day. Crafting parts have no price, so each gets a worth that only trading counts with. A fish just traded rests a day before it is traded on |
| Guilds | Name, tag, crest, chat, three ranks, open or by request or closed, 10 places growing to 50 | Level 50 and 50,000 coins to make one (your proposed numbers), level 10 to join, a day's wait after leaving by choice. Words from a list in place of a typed description |
| The month | Rating from great catches, tasks and bosses, for a calendar month, leaving with a member who leaves. Bobber, lamp, rod and boat colours for coins, gifts at marks, four statues, dated trophies for the first 50, a bounty one hour in four, weekly goals | Every number. At most 2,000 points a member a week. A mark once reached stays reached for places and gear. The rating board counts the best 20 members. No pause between months. A flag with the crest as the boat colours |
| Guild hall | Shared, stocked and decorated together | Three fish a member, which stay their owner's. It earns no coins |
| Boards | Heaviest per species, fullest books, guilds, from the server's own records, flagged accounts left off | First 50, own place, neighbours. A switch that takes your name off them |
| Scripts | Quiet scoring that limits trading and boards first, no pop-up tests, a person reviews bans | Six signs, two must agree. The first weeks only watch. A pause ends by itself after 14 days |

### Questions that need an answer

| # | Question | Recommended | Why |
| --- | --- | --- | --- |
| 1 | **Needed before trading is built.** You decided that a traded fish earns in its new owner's aquarium. Should it earn only once they have caught that species themselves? | Yes | Fish in tanks earn day and night, so here knowing somebody would pay better than fishing. At level 30, six Legendaries swapped for Commons by a rich friend add 139,000 coins a week, where seven hours of fishing bring 34,000. At level 55, one of each Mythic brings about 3,800 coins and 536 XP an hour, day and night: 640,000 coins and 90,000 XP a week. **Until you answer, trading stays switched off, and the game data says "once caught".** Loosening that later takes nothing from anybody. Tightening it later would take away what players have, which your rules forbid |
| 2 | May one side of a trade be empty? | No | You decided no gifting, and an empty side is a gift. Swapping a Mythic for a Common stays possible, with a warning |
| 3 | When cosmetics are sold for money (milestone 5), may those be traded? | No | Money would buy fish, and fish sell for coins. "Money buys cosmetics only" would no longer hold |
| 4 | Is a flag with the guild's crest what you meant by boat colours? | Yes | One flag suits all twelve boats. Painting hulls means rebuilding all twelve in Blender with a strip that takes a colour |
| 5 | Guild chat is the first talk that people nearby cannot hear. May it be built as below and go to the lawyer with the rest? | Yes | It has the same filter, limits, blocks and reports as open chat, and nothing is saved but reports. A guild of two is still a private conversation, and a lawyer should know that |
| 6 | May the last ten reel fights of a flagged player be kept for up to 30 days, for the person who judges them? | Yes | Without them a person sees only the machine's opinion. It is new data, so it needs your yes and a line in the privacy notice |

These go ahead as proposed unless you say otherwise:

- Friends may move between seas as often as they like, 10 seconds apart and free (open question 3 in the bible). Inside one sea Join does not move anybody, because two friends on two islands would be a free ferry, and the bible wants sailing to matter and fast travel to cost a fee.
- Two thousand points a member a week is the most that counts, whatever they come from. Nobody has to play every day for their guild.
- A mark reached once is reached for good, for places and for gear. Gifts ask for the month's own rating.
- The rating board counts each guild's best 20 members, so that 20 friends can beat 50 strangers.
- The guild hall earns nothing, and a traded fish may stand in it with its catcher's name.
- Names show on boards unless a player switches theirs off. Their place then reads "A quiet angler".
- Relics cannot be traded. Tank decorations can be added to trading later.
- Crafting parts are worth something in a trade, 50 to 900 coins each so far, for the limits, the warning and the log. Nobody ever pays that, and they still cannot be sold.
- The bounty's hours move on by one each day, so that somebody who always plays from five to eight meets it too.
- There is no setting for a guild's language, because the word filter knows only English.
- People opens with `F` and the emote tray with `G`. The two development keys there move to `Shift`.

### What it costs you

- **To build:** the largest block of this milestone. 17 new tables, six new panels, 15 models and one townsperson.
- **For good:** somebody has to read reports about guild names, look at players the server flags, and answer people who feel cheated in a trade. The game never gives traded things back, and the trade window says so.
- **To cut, if you must cut,** in this order: the flag on boats, the statues' models (the boards can hang on the notice board), the guild rod, the lamp. Leave the first step below in, whatever else goes.

### One thing to finish first

**A player open in two places could be paid twice.** Inside one game server that is cured already: a second window or a second sea closes the first, waits for its writes, and only then loads. What is left is **two servers at once**, which happens for some seconds each time a new version goes up, and all the time once there are several (5.9). Tried with the store's own code and two copies of one player: 1,000 coins waiting in the aquarium were collected twice. Once there is trading, a prize that was paid twice can be passed on. The rest of the cure is in "One player, one place" below. It is worth a pull request of its own, before tasks 3.9 to 3.12 add more that can be paid.

## What all of it stands on

### Safety for players of 13 and over

Everything in this table is a rule for the code, not a wish. Rules marked Decided come from the design bible or from what the owner said on 2026-12-22.

| Danger | Rule | Status |
| --- | --- | --- |
| Rude names, or names that pass for staff | A guild's name and tag go through the filter that display names pass, with spaces taken out first. Letters only, so no numbers with a meaning and no lookalikes. Tags have a list of their own, since four letters are too short for the filter | Proposed |
| Places to type | None beyond chat and the two names. A crest is put together from 24 symbols, never drawn. A guild describes itself with up to three phrases from a list | Proposed |
| Talk nobody else can see | No private messages. Guild chat has the filter, the limits, the blocks and the reports of open chat, and is kept only a few minutes in memory | Proposed |
| Learning who somebody is | The page never gets a player's id in the database. No "last seen", no "online since", no name of a sea, no count of friends, no way to see who somebody else's friends are | Proposed |
| Unwanted contact | A block beats everything: it ends the friendship, drops asks and invitations both ways, stops trades and joining, and hides guild chat both ways. Asking by name always answers "Sent", so it does not tell whether a name exists or has blocked you. After a no, the same player cannot ask again for 30 days | Proposed |
| Being followed about | Only friends can join or find you, and a switch turns that off. Ending a friendship stops it at once and tells the other nothing | Proposed |
| Being cheated | Two screens, a wait after each change, a warning to the side that gives far more, a permanent log. See 3.14 | Decided in outline |
| Pressure to play | No streaks and no daily tasks. A member's points stop at a weekly limit that a few evenings reach. No screen shows who has not done their part. Leaving a guild takes two presses | Decided in outline |
| Anything like gambling | Nothing in these tasks is random but which fish is the bounty, and tomorrow's is shown today. Nobody can offer an unseen thing in a trade | Decided in outline |
| Things sold for real money outside the game | Coins cannot be traded. New traders have low limits. Very uneven trades stand out in the log | Decided in outline |

Four things for the lawyer's review before the open beta: guild chat as a talk among few people; the trade log that outlives an account; the ten fights kept of a flagged player; and what the settings below start with. The United Kingdom's regulator wants the most private choice first for players under 18, and the game keeps no ages to tell them by.

### One player, one place

**Done already,** as the code stood on 2026-12-22. Keep it as it is: inside one process it is the quick way, and it is tested.

| Where | What it does |
| --- | --- |
| `gameServer.ts` | A page may ask the server only to join or create a room and to come back to one. `create`, `join` and `joinById` are refused, so nobody opens rooms at will or picks one |
| `IslandRoom.onAuth` | Finds out who it is, and no more |
| `IslandRoom.seatPlayer`, with `openPages` | One list for the whole process of the page each player has open, in whichever room. A new page stops the old one with 4100, waits until its writes are in, and only then loads the player |
| `saving.test.ts`, `shutdown.test.ts` | A second window, the next room, two at once, coming back, the refused requests, a server that closes |

**What is left.** `openPages` is in the memory of one process, and writes do not check who sends them. When a new version goes up, the old one has up to 10 seconds to finish its writes after the new one has taken over. A page that opens on the new one in that time is loaded while the old one may still write for the same player. Some writes trust the copy in memory: with two copies of one player, the earnings of an aquarium were collected twice. Selling the same fish twice is refused today, because it deletes the fish's row. With several servers (5.9) it would be like this all day.

**The rest of the cure**, in the order of a page arriving. Steps 2, 4 and 5 are new:

| Step | Where | What happens |
| --- | --- | --- |
| 1 | `seatPlayer` | As today: the page this process has open for the player is stopped, and its writes are waited for |
| 2 | `seatPlayer` | `claim` writes a new random `seat_key` on the player's row. If the row still has one, another server has the player: it looks again four times a second until that key is gone, for 5 seconds at most, and then takes the player all the same. From here on nothing the other page still writes is accepted |
| 3 | `seatPlayer` | Loads the player. Only now, so that a fish landed over there a moment ago is in the bag here |
| 4 | `onLeave` | `giveUp` empties the key, as the page's last write. A page that left while it was still waiting in step 2 or 3 gives it up too. So whoever comes next need not wait. After a crash nobody has emptied it, and each player's next visit begins 5 seconds late, once |
| 5 | With several servers only (5.9) | Between 1 and 2 the room asks the other one to let go, so that nobody waits 5 seconds for a page that does not know. It reads where the player is (`social.where`) and calls `matchMaker.remoteRoomCall(roomId, 'letGo', [playerId])`, raced against 5 seconds of its own. `letGo` is the `stop()` and the waiting for `over` that `seatPlayer` has today, for one of that room's own players |

Steps 1 to 4 need no Redis, so they can go in now.

**From then on**, every write that moves something of value goes through one function, which locks the player's row and compares the key. A write from a room that has lost the player changes nothing and closes that page.

```ts
// apps/server/src/db/moving.ts
/** Another room has this player now: this one must let go of them. */
export class LostSeat extends Error {
  readonly playerId: string;
  constructor(playerId: string) {
    super('Another room has this player');
    this.playerId = playerId;
  }
}
/** The database does not have what the room thought it had. Nothing was changed. */
export class Refused extends Error {
  readonly why: string;
  constructor(why: string) {
    super(why);
    this.why = why;
  }
}

/** A player as a room holds them: the key it made when they sat down. */
export interface SeatKey {
  playerId: string;
  key: string;
}

/**
 * Makes a page that sits down the only one that may write for its player. If
 * a page on another server still has them, as in the seconds when a new
 * version goes up, this waits for that one to finish and `giveUp`; past
 * `patience`, in milliseconds, it takes them all the same. Load the player
 * only after it, so that the last fish landed over there is not missing here.
 */
export async function claim(db: Database, playerId: string, patience = 5_000): Promise<SeatKey> {
  const key = randomUUID();
  const until = performance.now() + patience;
  for (;;) {
    const late = performance.now() >= until;
    const free = late ? undefined : isNull(players.seatKey);
    const [taken] = await db
      .update(players)
      .set({ seatKey: key })
      .where(and(eq(players.id, playerId), free))
      .returning({ id: players.id });
    if (taken) return { playerId, key };
    if (late) throw new Error(`There is no player ${playerId}`);
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
}

/** The last write of a page that is going: whoever sits down next need not wait. */
export async function giveUp(db: Database, { playerId, key }: SeatKey): Promise<void> {
  await db
    .update(players)
    .set({ seatKey: null })
    .where(and(eq(players.id, playerId), eq(players.seatKey, key)));
}

/**
 * The start of every write that moves something of value: locks the players'
 * rows, always in the order of their ids, and checks that this room still
 * has them. Without a key it only locks: for a member put out or let in by
 * somebody else, whose own room is then told to read again.
 */
export async function asPlayers(
  tx: Transaction,
  seats: readonly { playerId: string; key?: string }[],
): Promise<void> {
  const rows = await tx
    .select({ id: players.id, key: players.seatKey })
    .from(players)
    .where(
      inArray(
        players.id,
        seats.map(({ playerId }) => playerId),
      ),
    )
    .orderBy(asc(players.id))
    .for('update');
  for (const { playerId, key } of seats) {
    const row = rows.find(({ id }) => id === playerId);
    if (!row || (key !== undefined && row.key !== key)) throw new LostSeat(playerId);
  }
}

/**
 * The one way in for every write that moves something of value: a single
 * transaction with short waits, that has the players' rows before anything
 * else. Inside it only `tx` is used, never the database itself.
 */
export const moving = <T>(
  db: Database,
  seats: readonly { playerId: string; key?: string }[],
  run: (tx: Transaction) => Promise<T>,
): Promise<T> =>
  db.transaction(async (tx) => {
    await tx.execute(sql`set local lock_timeout = '3s'`);
    await tx.execute(sql`set local idle_in_transaction_session_timeout = '10s'`);
    await asPlayers(tx, seats);
    return run(tx);
  });
```

The seat keeps the key that `claim` gave. `IslandRoom.write(seat, run)` hands `run` a `SeatKey` where it hands it a player id today. These methods of `PlayerStore` must change to it: `recordCatch`, `changeCoins`, `sellFish`, `releaseFish`, `buyItem`, `buyBait`, `useBait`, `buyTank`, `buyFood`, `collect`, `found`, `give`, `setQuest`, `setRequest`, `setHallStore` and `moveFish`, and every write that tasks 3.9 to 3.12 add. The lock adds about half a millisecond to a write.

**Order of locks.** Two writes that each hold what the other wants would stop each other. So everything is locked in one order: players by id, then the guild, then items, then bait and parts in the order of their ids. `sellFish` deletes the fish first and locks the player last today, and must turn round. In a catch, the guild's goal of the week is written last, because all its members share that one row.

**What the room does when a write fails:**

| What came back | What it means | What the room does |
| --- | --- | --- |
| `Refused` | The database does not have what the room thought. Nothing changed | Tells the player why, and loads their things again |
| `LostSeat` | Another room has the player. Nothing changed | Closes the page with 4100 |
| 40001, 40P01, 55P03 | Two writes crossed, or a lock took over 3 seconds. Nothing changed | Tries again, up to three times in 2 seconds |
| 23505 | It is there already: a name, a bobber, a member | Tells the player |
| 23503, 23514 | One of the database's own rules was broken | Refuses, and reports an error, because the room should have known |
| No answer, or a lost connection (08006, 08007, 40003) | **Nobody knows whether it was made** | A trade: looks for its id in the log. Anything else: closes the page with a new code 4101, on which the page joins again and loads the truth |

Drizzle wraps the database's error: the code is in `error.cause.code`.

### What lives where

| What | Where | How another room hears of it |
| --- | --- | --- |
| Friendships, guilds, members, points, trades, results | Database | It reads them when it needs them |
| Who is playing, and in which room | A note that lasts 90 seconds and is written again every 30 | It asks for the note |
| "Your friends changed", "your guild changed" | Nowhere. It is a nudge to read the database again | A channel for each player |
| Guild chat | Memory, 5 minutes, in each process that has a member of the guild | A channel for each guild |
| A trade under way | The one room both players are in | It never needs to |
| The bounty and the week's goal | Nowhere. Both are worked out from the date | Every room works out the same |
| Limits by the second (chat, emotes, asks) | Memory of the room | They start again after a move, which takes 10 seconds |
| Limits by the day (asks, trades, requests) | Counted in the database | It counts the same rows |

With one game server all of this runs in one process, and the notes and channels are Colyseus's `LocalPresence`. With many (task 5.9) the only change is to give Colyseus its Redis presence in `gameServer.ts`. Redis would then hold nothing worth keeping.

```ts
// apps/server/src/social/Social.ts
/** The part of Colyseus's `presence` used here. In one process it is a list in memory; in many, Redis. */
export interface Notes {
  setex(key: string, value: string, seconds: number): unknown;
  get(key: string): unknown;
  del(key: string): unknown;
  subscribe(topic: string, run: (told: never) => void): unknown;
  unsubscribe(topic: string, run: (told: never) => void): unknown;
  publish(topic: string, told: unknown): unknown;
}

/** Something for one player, whichever room has them. It only says what to read again. */
export type Nudge =
  /** The list of friends or of asks changed. */
  | { kind: 'friends' }
  /** In a guild now, out of it, or of another rank. */
  | { kind: 'guild' }
  /** A fish of theirs was sent back from the guild's hall. */
  | { kind: 'fish' };

/** Something for every member of a guild who is playing. */
export type GuildNudge =
  /** A line of chat, through the filter already. */
  | { kind: 'line'; id: string; playerId: string; name: string; text: string }
  /** Members, ranks, words, crest or size. */
  | { kind: 'changed' }
  /** What stands in the hall. */
  | { kind: 'hall' }
  /** A new line of news. */
  | { kind: 'news'; id: number };

/** Seconds a note of where somebody plays lasts, and how often a room writes it again. */
export const NOTE_SECONDS = 90;
export const RENEW_SECONDS = 30;

/** What rooms tell each other, in this process or another. Nothing here is kept: the database holds the truth. */
export class Social {
  private readonly notes: Notes;
  constructor(notes: Notes) {
    this.notes = notes;
  }

  /** Says which room has a player. Called when they sit down, and every half minute while they stay. */
  async here(playerId: string, roomId: string): Promise<void> {
    await this.notes.setex(`where:${playerId}`, roomId, NOTE_SECONDS);
  }

  /** They left. If another room has them by now, its note stays. */
  async gone(playerId: string, roomId: string): Promise<void> {
    if ((await this.where(playerId)) === roomId) await this.notes.del(`where:${playerId}`);
  }

  /** The room that has a player, or nothing for one who is not playing. */
  async where(playerId: string): Promise<string | undefined> {
    const room = await this.notes.get(`where:${playerId}`);
    return typeof room === 'string' && room !== '' ? room : undefined;
  }

  tell(playerId: string, nudge: Nudge): void {
    this.notes.publish(`p:${playerId}`, nudge);
  }
  tellGuild(guildId: string, nudge: GuildNudge): void {
    this.notes.publish(`g:${guildId}`, nudge);
  }

  /** Listens for a player of this room. Call what it gives back when they leave. */
  hear(playerId: string, run: (nudge: Nudge) => void): () => void {
    return this.listen(`p:${playerId}`, run);
  }
  /** Listens for a guild while a room has a member of it. */
  hearGuild(guildId: string, run: (nudge: GuildNudge) => void): () => void {
    return this.listen(`g:${guildId}`, run);
  }

  private listen<T>(topic: string, run: (told: T) => void): () => void {
    const hear = run as (told: never) => void;
    this.notes.subscribe(topic, hear);
    // Always with the function: without it, everybody's in this process would stop.
    return () => void this.notes.unsubscribe(topic, hear);
  }
}
```

### The People panel, keys and settings

One new button, People, joins the six on the top bar, with a 9-pixel picture of two heads and the same mark for "something waits" that Quests has. On a phone held upright the buttons stand in threes, so it starts a third row: check that it does not cover the goal line at 390 px.

| | At a desk | On a phone |
| --- | --- | --- |
| People panel | `F`, or the button | The button |
| Emote tray | `G`, or the smiling button beside the two camera buttons; in the tray `1` to `9` pick | The same button, 17 pixels wide |
| A player's choices | Press their row in People, or a line of theirs in chat | The same |
| Trade window | Opens by itself on a yes; `Esc` cancels | Fills the screen |
| Guild clerk, statues | `Enter` when near | The place button |

Every other letter is taken. `F` and `G` are development keys today (the next fish's card, and its variants): both move to `Shift` with the same letter, and `Demo` on a phone keeps its button.

The panel is one `ListPanel` with three tabs.

- **Here:** everybody in this sea, with their tag. The list is sorted once, nearest first, when the panel opens, and keeps that order until it is closed, because everybody walks about and a row must not move from under a thumb. Who arrives goes to the end, and who leaves turns grey and cannot be pressed. Pressing a row opens a page with the player's name at the top and a list of buttons, each a full row high on a phone: Add friend, Trade, Invite to guild, Visit aquarium, Mute, Block, Report. A button that cannot work says why in its place, such as "Trade: come closer".
- **Friends:** asks first, with Yes and No; then friends in this sea, in another sea, offline, in an order kept the same way; then a field to ask by name.
- **Guild:** the player's guild, or how to join one (3.15).

Settings gains a group "Friends and guilds". The server keeps these with the player, because the server has to obey them.

| Setting | Choices | Usual |
| --- | --- | --- |
| Friend asks from | Anyone, Players here, Nobody | Anyone |
| Trades with | Anyone, Friends, Nobody | Anyone |
| Guild invites from | Anyone, Friends, Nobody | Anyone |
| Friends may join or find me | On, Off | On |
| Friends see me online | On, Off | On |
| My name on boards | On, Off | On |

```ts
// packages/shared/src/people.ts
/** Who may ask a player for something. `here`: only somebody they can see. */
export type Reach = 'anyone' | 'here' | 'friends' | 'nobody';

/** A player's own choices, on the Settings screen. Kept with the player. */
export interface Privacy {
  /** Who may ask to be friends, ask to trade, and invite to a guild. */
  asks: 'anyone' | 'here' | 'nobody';
  trades: 'anyone' | 'friends' | 'nobody';
  guilds: 'anyone' | 'friends' | 'nobody';
  /** Who may come to the sea they are in, and be led to them there. */
  joins: 'friends' | 'nobody';
  /** Whether friends see that they are playing. */
  online: boolean;
  /** Whether their name may stand on boards. */
  boards: boolean;
}

export const PRIVACY: Privacy = {
  asks: 'anyone',
  trades: 'anyone',
  guilds: 'anyone',
  joins: 'friends',
  online: true,
  boards: true,
};

const CHOICES = {
  asks: ['anyone', 'here', 'nobody'],
  trades: ['anyone', 'friends', 'nobody'],
  guilds: ['anyone', 'friends', 'nobody'],
  joins: ['friends', 'nobody'],
} as const;

/** What was saved or sent, with the usual choice for anything missing or not known. */
export function readPrivacy(value: unknown): Privacy {
  const given = (typeof value === 'object' && value !== null ? value : {}) as Record<
    string,
    unknown
  >;
  const choice = <K extends keyof typeof CHOICES>(key: K): Privacy[K] => {
    const list: readonly string[] = CHOICES[key];
    return (list.includes(String(given[key])) ? given[key] : PRIVACY[key]) as Privacy[K];
  };
  return {
    asks: choice('asks'),
    trades: choice('trades'),
    guilds: choice('guilds'),
    joins: choice('joins'),
    online: typeof given.online === 'boolean' ? given.online : PRIVACY.online,
    boards: typeof given.boards === 'boolean' ? given.boards : PRIVACY.boards,
  };
}

/** Whether a choice lets somebody through. A block is asked about first, and always wins. */
export function lets(choice: Reach, who: { here: boolean; friend: boolean }): boolean {
  return (
    choice === 'anyone' ||
    (choice === 'friends' && who.friend) ||
    (choice === 'here' && (who.here || who.friend))
  );
}
```

### Channels and ids

Five channels join those in `ROOM` (`packages/shared/src/messages.ts`): `people`, `act`, `trade`, `guild` and `boards`. Each request goes through a reader (`readTradeRequest` and so on) that takes nothing but the exact shape, as the readers there do, before anything else looks at it. Ids that a page sends or gets:

| In messages | What it is |
| --- | --- |
| `playerId` | Somebody's id in this room, as chat has it. Worth nothing once they leave |
| `ref` | A player in a list, by a word this room made up for them, as halls have (`Halls.refOf`) |
| `id` of a friendship, an ask, a guild, a trade | The id of that row. The room checks each time that the player is part of it |
| `itemId` | A fish, as in the bag |

### Columns that change in tables of today

```ts
// apps/server/src/db/schema.ts, in `players`
    /** Made afresh by the room the player sits in, and emptied as they leave. A write that does not know it is refused. */
    seatKey: uuid('seat_key'),
    /** Who may ask them things, join them and see them, as `Privacy`. Empty is the usual choices. */
    privacy: jsonb('privacy').notNull().default({}),
    /** Guild rating earned over all months, for titles; and when they last left a guild by choice. */
    guildPoints: integer('guild_points').notNull().default(0),
    guildLeftAt: timestamp('guild_left_at', { withTimezone: true }),

// in `items`
    /** Set when that tank is in a guild's hall. The fish stays its owner's. */
    guildId: uuid('guild_id').references(() => guilds.id, { onDelete: 'restrict' }),
    /** For a fish that has changed hands: when it last did, and who caught it. */
    tradedAt: timestamp('traded_at', { withTimezone: true }),
    caughtBy: uuid('caught_by').references(() => players.id, { onDelete: 'set null' }),
  // and among its indexes
    index('items_guild').on(table.guildId).where(sql`${table.guildId} is not null`),
    // One of each: a second save of the same purchase or prize is refused.
    uniqueIndex('items_owned_once')
      .on(table.playerId, table.kind, table.contentId)
      .where(
        sql`${table.kind} in ('rod', 'bobber', 'charm', 'boat', 'bag', 'habitat', 'look', 'flag')`,
      ),
    check(
      'items_guild_tank',
      sql`${table.guildId} is null or (${table.kind} = 'fish' and ${table.tankId} is not null)`,
    ),

// in `species_progress`
    /** The heaviest off the player's own rod, for the boards, and when it came: of two the same, the earlier stands higher. */
    lineGrams: integer('line_grams').notNull().default(0),
    lineAt: timestamp('line_at', { withTimezone: true }).notNull().defaultNow(),
  // and
    index('species_progress_line')
      .on(table.fishId, table.lineGrams.desc(), table.lineAt)
      .where(sql`${table.lineGrams} > 0`),

// in `reports`; `reason` also takes 'cheating'
    /** What is reported: a line of 'chat', a 'name', a 'guild', a 'trade' or how somebody plays ('play'). */
    kind: text('kind').notNull().default('chat'),
    /** For a guild its id, name, tag and crest; for a trade its id. */
    about: jsonb('about'),
```

`items_owned_once` cannot be made while somebody has two of a thing, which two rooms at once allowed for charms before `openPages` was there. So the first migration is written by hand (`drizzle-kit generate --custom`) and holds one statement. Nobody loses anything by it, because a second copy does nothing:

```sql
delete from items a using items b
where a.kind in ('rod', 'bobber', 'charm', 'boat', 'bag', 'habitat', 'look', 'flag')
  and a.player_id = b.player_id and a.kind = b.kind and a.content_id = b.content_id
  and (a.created_at, a.id) > (b.created_at, b.id);
```

Every fish so far came off a rod. So the migration that adds `line_grams` also fills it, with one line added by hand before it is merged: `update species_progress set line_grams = heaviest_grams`.

### Where this meets tasks 3.9 to 3.12

| Shared | Here | There |
| --- | --- | --- |
| One of each thing | `items_owned_once`, made with this first step | The same index by the same name, with `trap`, `net` and `key` in its list as well. Make it once, with both lists |
| Who and how | `items.caught_by` is who caught a traded fish. On the page it is `catcher` | `items.by` is how a fish was caught: rod, trap or net |
| Fish from traps and nets | May be traded and stand in any tank. Bring no points and no place on a board | The same. They do count for the book and its heaviest, which is why the boards have `line_grams`. **That column must be there before 3.11 lands its first fish** |
| Parts | Traded like bait, up to 999 of each | In `stock`. A trade writes a line in `stock_log` for each side and leaves the count toward a certain part alone |
| What a part counts as | `worth`, a new field of `Part` that only trading reads, and `checkStock` asks for (3.14) | The list of parts. That file gives them no price on purpose, because nobody can sell them |
| Rods that no shop sells | The Manyhands has price 0, path `guild` and a `worth` of 75,000 | Crafted rods, and later a boss's, have price 0 and a `worth` too. **Two changes serve all of them. Whichever comes first makes them:** `Bag.owns` counts a rod of price 0 as owned only on the path `main`, and `unlocksReached` names a rod on the level banner only if a shop sells it or a bench makes it |
| Coats from an enchant | `coatOdds` finds their chance, for the board of the rarest catch (3.16) | `gives.coat` in `content.enchants` |
| Who is indoors | Find leads to the door that a friend went in by (3.13) | `insideOf(x, z)` tells a hall from the grotto |
| Relics | Never traded. Two of the guild's gifts are a Clay Relic | Two of the four kinds have a price in coins |
| The week's tasks | 100 points each, in the transaction that sets `week_tasks.done_at` | Nine a week, three swaps |
| "Visit other halls", one of those tasks | A guild's hall does not count for it | Players' halls |
| Writes | Lock the player's row first, through `moving` | Lock the player's row first. "Write first, then tell" holds for everything here too |

### Tests for this step

- What `saving.test.ts` and `shutdown.test.ts` hold today goes on holding.
- **Two servers on one database.** They must be two processes on real PostgreSQL, because one process has one `openPages`. A player lands a fish on the first, which is told to stop, and opens a page on the second: it waits for the first to finish, and the fish is in the bag.
- The same with a first server that is not told to stop: the player sits down on the second within 6 seconds, and from then on nothing the first writes goes through. Run it with both collecting the same earnings, taking the same prize and selling the same fish.
- After a server that closed as it should, a page opens without waiting.
- `giveUp` from a page that has lost the player leaves the new page's key alone.
- Each method in the list above refuses a wrong key and changes nothing.
- A fault put in after every statement of a write leaves the database as it was.
- The others on PGlite, as the tests of today, and on **real PostgreSQL** too. PGlite runs one transaction at a time, so it can never show two that wait for each other. `.github/workflows/checks.yml` needs a PostgreSQL service, and these tests an address for it that is left out on the owner's computer.

## 3.13 Friends, joining and finding a friend, emotes, sitting, showing a catch

### What the player does and sees

**Making a friend.** Press a player's row in People, or their line in chat, and choose Add friend. At the top of their screen a card asks "Reedling wants to be friends", with Yes and Later. Later puts it under Friends, where Yes and No wait for 14 days and the People button wears its mark. On a yes both see "You and Reedling are friends." To ask somebody who is not here, type their name under Friends. The answer is always "Sent."

**Joining one.** A friend's row says In this sea, In another sea, or Offline. For a friend in another sea it has a Join button. After a short fade the player stands in the friend's sea, at the landing nearest the friend. The friend sees "Reedling came to join you." in the news line; nobody else does. If it cannot be done, a line says why: "Their sea is full", "They let nobody join", "Bring your line in first".

**Finding one.** For a friend in the same sea the button says Find, and nobody is moved. The marker that leads new players bobs over the friend, or waits at the edge of the screen while they are out of view, and the goal line says "To Reedling, 240 m". It ends 10 m from them, when they leave, or with Stop on the same row. The way there is sailed like any other. Once there is fast travel for a fee, it is open to friends for the same fee.

**Emotes.** The tray shows nine pictures in three rows of three, on a phone each 51 pixels across. A press plays one and closes the tray. Walking ends it. The dance goes on for 20 seconds.

**Sitting** is the ninth picture. The character takes the nearest free seat within a step or two: half a bench, or a place on the edge of a dock with the legs over the water. With none near, they sit on the ground or the deck. They can cast and wait for a bite from there, and stand up by walking, at the spot where they stood before. A bite does not make them stand.

**Showing a catch.** In the bag, a fish has a third button beside its star and Let go: Show. The panel closes and the fish is held up for 8 seconds with its name, weight and coat, as after a catch. A traded fish says "Caught by Reedling" under it.

| | At a desk | On a phone |
| --- | --- | --- |
| Emotes | `G`, then a click or `1` to `9` | The smiling button at the right edge, then a picture |
| Leaving a seat | Any walking key | The stick |
| Showing | `I`, the fish, Show | Bag, the fish, Show |
| Asked to be friends | Card at the top, `Esc` for Later | The same card under the top bar |

### Numbers

| What | Value | Status |
| --- | --- | --- |
| Friend list, online status, joining if there is room | | Decided |
| Friends at most | 100 | Proposed |
| Asks waiting for one player; sent and not answered; sent in a day | 20; 20; 10 | Proposed |
| An ask lapses | After 14 days | Proposed |
| After a no or an end, the other may ask again | After 30 days. Whoever said it may ask at any time | Proposed |
| Between two moves to a friend | 10 seconds, and no fee. Answers open question 3 of the bible: seas can be changed freely, and only by joining a friend | Proposed |
| Inside one sea | Join moves nobody. Find leads the way, and ends within 10 m | Proposed |
| Places kept for friends | Strangers are sent into a sea until 18 of its 20 places are taken | Proposed |
| Where one arrives | The landing nearest the friend among the places already on the player's own chart, else the old quay. A boat is put away | Proposed |
| A friend who is indoors | Counts as standing at the door they went in by, for Join and for Find: the aquarium's on the market lane, or the arch of the altar's grotto (3.9). The floors of both lie 2,000 m off on the same map, so no distance is ever measured from there | Proposed |
| Emotes; how often | Nine; 4 in 5 seconds | Waving, cheering, dancing and sitting are Decided, the rest Proposed |
| Seats | 35 on Lanternquay: 22 on benches, 13 on dock edges. Two on each bench of an aquarium | Benches and docks Decided |
| Showing a catch | 8 seconds, once in 10. Any fish in the bag, not only the latest | Decided, but for the numbers and "any fish" |

### Data

```ts
// packages/content/src/types.ts
/** Something a character does, picked from the emote tray. How it moves is code; this is its name and length. */
export interface Emote {
  /** Sent to others and never changed. */
  id: string;
  /** Under its picture. */
  name: string;
  /** Seconds it lasts. Moving ends it sooner. 0 for one that lasts until they move. */
  seconds: number;
  /** The rod goes out of their hand, for anything done with both. */
  handsFree?: boolean;
}

/** Where players may sit. */
export interface SeatRules {
  /** How near a seat a player must stand, in metres. On getting up they stand where they stood. */
  reach: number;
  /** Seats on a model that stands in the world, from its own middle. They face the way it does. */
  models: Readonly<Record<string, readonly { x: number; y: number; z: number }[]>>;
  /** Seats of no model: the edges of docks, legs over the water. `turn` is in degrees. */
  edges: readonly { id: string; area: AreaId; x: number; y: number; z: number; turn: number }[];
}

export interface FriendRules {
  /** The most friends a player has. */
  most: number;
  /** Asks waiting for one player, sent by one player and not answered, and sent in a day. */
  waiting: number;
  sent: number;
  aDay: number;
  /** Days before an unanswered ask is gone, and before asking the same player again after a no. */
  lapseDays: number;
  restDays: number;
  /** Seconds between two moves to a friend. */
  moveSeconds: number;
  /** New players are sent elsewhere once this many are in a room: the rest is for friends. */
  strangers: number;
  /** Showing a catch: seconds it is held up, and seconds before the next. */
  show: { seconds: number; rest: number };
  /** Emotes in a stretch of seconds, before the room stops passing them on. */
  emotes: { most: number; seconds: number };
}
```

```ts
// packages/content/src/social.ts
/** The emote tray, in its order: three rows of three on a phone. */
export const EMOTES: readonly Emote[] = [
  { id: 'wave', name: 'Wave', seconds: 2.4 },
  { id: 'cheer', name: 'Cheer', seconds: 2.2, handsFree: true },
  { id: 'clap', name: 'Clap', seconds: 2.4, handsFree: true },
  { id: 'bow', name: 'Bow', seconds: 1.8 },
  { id: 'point', name: 'Point', seconds: 2 },
  { id: 'laugh', name: 'Laugh', seconds: 2.4 },
  { id: 'shrug', name: 'Shrug', seconds: 1.6, handsFree: true },
  { id: 'dance', name: 'Dance', seconds: 20, handsFree: true },
  { id: 'sit', name: 'Sit', seconds: 0 },
];

/** Benches seat two. The dock edges were checked against the walk map: water below, boards behind, nothing in the way. */
export const SEATS: SeatRules = {
  reach: 1.4,
  models: {
    bench: [
      { x: -0.36, y: 0.5, z: 0 },
      { x: 0.36, y: 0.5, z: 0 },
    ],
    'hall-bench': [
      { x: -0.45, y: 0.6, z: 0 },
      { x: 0.45, y: 0.6, z: 0 },
    ],
  },
  edges: [
    { id: 'quay-west-1', area: 'lanternquay', x: 0.9, y: 0.8, z: 11.7, turn: -90 },
    { id: 'quay-west-2', area: 'lanternquay', x: 0.9, y: 0.8, z: 15.4, turn: -90 },
    { id: 'quay-west-3', area: 'lanternquay', x: 0.9, y: 0.8, z: 18.2, turn: -90 },
    { id: 'quay-west-4', area: 'lanternquay', x: 0.9, y: 0.8, z: 21.8, turn: -90 },
    { id: 'quay-east-1', area: 'lanternquay', x: 3.1, y: 0.8, z: 11.7, turn: 90 },
    { id: 'quay-east-2', area: 'lanternquay', x: 3.1, y: 0.8, z: 15.9, turn: 90 },
    { id: 'quay-east-3', area: 'lanternquay', x: 3.1, y: 0.8, z: 19.2, turn: 90 },
    { id: 'quay-east-4', area: 'lanternquay', x: 3.1, y: 0.8, z: 22.1, turn: 90 },
    { id: 'quay-end-1', area: 'lanternquay', x: 1.4, y: 0.8, z: 27.35, turn: 0 },
    { id: 'quay-end-2', area: 'lanternquay', x: 2.4, y: 0.8, z: 27.35, turn: 0 },
    { id: 'boats-west-1', area: 'lanternquay', x: 19.9, y: 0.8, z: 13.6, turn: -90 },
    { id: 'boats-east-1', area: 'lanternquay', x: 22.1, y: 0.8, z: 11.4, turn: 90 },
    { id: 'boats-east-2', area: 'lanternquay', x: 22.1, y: 0.8, z: 15, turn: 90 },
  ],
};

export const FRIENDS: FriendRules = {
  most: 100,
  waiting: 20,
  sent: 20,
  aDay: 10,
  lapseDays: 14,
  restDays: 30,
  moveSeconds: 10,
  strangers: 18,
  show: { seconds: 8, rest: 10 },
  emotes: { most: 4, seconds: 5 },
};
```

Coral Steps and the islets get their edges when somebody has stood on them and looked. Each must have water or a drop in front, floor behind and nothing in the way, which the test below checks against the walk map.

### Rules

```ts
// packages/shared/src/people.ts
/** A place to sit: where the hips go, and which way it faces, in radians. */
export interface SeatSpot {
  id: string;
  x: number;
  y: number;
  z: number;
  facing: number;
}

/** Every seat among some placed models, then the edges. The same on the page and in the room. */
export function seatsOf(placed: readonly Placement[], rules: SeatRules): SeatSpot[] {
  const seats: SeatSpot[] = [];
  placed.forEach((entry, index) => {
    const turn = entry.turn ?? 0;
    (rules.models[entry.model] ?? []).forEach((seat, place) => {
      const x = entry.x + seat.x * Math.cos(turn) + seat.z * Math.sin(turn);
      const z = entry.z - seat.x * Math.sin(turn) + seat.z * Math.cos(turn);
      seats.push({
        id: `${entry.model}-${index}-${place}`,
        x,
        y: entry.y + seat.y,
        z,
        facing: turn,
      });
    });
  });
  for (const { id, x, y, z, turn } of rules.edges) {
    seats.push({ id, x, y, z, facing: (turn * Math.PI) / 180 });
  }
  return seats;
}

/** The nearest free seat in reach, or nothing: then they sit down where they stand. */
export function seatNear(
  seats: readonly SeatSpot[],
  at: { x: number; z: number },
  taken: ReadonlySet<string>,
  { reach }: SeatRules,
): SeatSpot | undefined {
  let best: SeatSpot | undefined;
  let nearest = reach;
  for (const seat of seats) {
    const far = Math.hypot(seat.x - at.x, seat.z - at.z);
    if (far <= nearest && !taken.has(seat.id)) {
      best = seat;
      nearest = far;
    }
  }
  return best;
}
```

### Messages

```ts
// packages/shared/src/messages.ts
export type PeopleRequest =
  /** Opens the panel: the lists come now and again when they change, until 'close'. */
  | { type: 'look' }
  | { type: 'close' }
  | { type: 'ask'; playerId: string }
  | { type: 'askName'; name: string }
  | { type: 'answer'; id: string; yes: boolean }
  /** Ends a friendship, or takes back an ask. */
  | { type: 'end'; id: string }
  | { type: 'join'; id: string }
  | { type: 'privacy'; privacy: Privacy }
  /** Reports a player by the name they carry, or how they play. Lines of chat have their own. */
  | { type: 'report'; playerId: string; kind: 'name' | 'play'; reason: ReportReason };

/**
 * - `most`: a hundred friends already. `waiting`: too many asks out. `day`: too many asked today.
 * - `left`: they have gone from this room, or are no longer playing.
 * - `shut`: they let nobody join them. `full`: their room has no place. `here`: they are in this one.
 * - `busy`: put the line, the trade or the boat away first. `wait`: moved a moment ago.
 */
export type PeopleProblem =
  | 'self'
  | 'most'
  | 'waiting'
  | 'day'
  | 'left'
  | 'shut'
  | 'full'
  | 'here'
  | 'busy'
  | 'wait'
  | 'unsaved';

export interface FriendView {
  id: string;
  name: string;
  tag?: string;
  where: 'here' | 'elsewhere' | 'away';
  /** For one who is here and lets friends join: their id in this room, for Find. */
  playerId?: string;
  /** For one who is elsewhere: whether Join would be tried. */
  joins: boolean;
}

export type PeopleMessage =
  | {
      type: 'people';
      friends: FriendView[];
      asks: { id: string; name: string }[];
      sent: { id: string; name: string }[];
      privacy: Privacy;
    }
  /** One word each, whatever became of the ask: it never says whether a name exists or said no before. */
  | { type: 'sent' }
  | { type: 'asked'; id: string; name: string }
  | { type: 'friends'; name: string }
  /** A place is held in a friend's room for a few seconds: take it with `consumeSeatReservation`. */
  | { type: 'seat'; name: string; reservation: unknown }
  | { type: 'refused'; problem: PeopleProblem };

export type ActRequest =
  /** 'sit' takes the nearest free seat in reach, or the ground. */
  | { type: 'emote'; id: string }
  | { type: 'stop' }
  /** Holds up a fish from the bag. */
  | { type: 'show'; itemId: string };

/** Added to `Shown`: how long it is held up, and who caught it if somebody else did. */
export interface ShownMore {
  seconds?: number;
  catcher?: string;
}
```

Every player's state in the room gains two fields (`IslandState.ts`): `pose`, a string that is empty, an emote's id, `sit`, or `sit:` and a seat's id; and `poses`, a small counter that goes up with each emote, so that waving twice is seen twice. The page works out the rest from the seat.

### Database

```ts
// apps/server/src/db/schema.ts
/** One row for two players, whoever asked: an ask, a friendship, or a no that has to rest. */
export const friends = pgTable(
  'friends',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    /** The two, the lower id first, so that a pair has one row. */
    lowId: player('low_id'),
    highId: player('high_id'),
    askedBy: uuid('asked_by').notNull(),
    /** 'asked', 'friends' or 'declined'. */
    state: text('state').notNull().default('asked'),
    /** When it was asked, accepted or declined. */
    since: when('since').notNull().defaultNow(),
  },
  (table) => [
    unique('friends_pair').on(table.lowId, table.highId),
    index('friends_high').on(table.highId),
    check('friends_order', sql`${table.lowId} < ${table.highId}`),
    check('friends_asker', sql`${table.askedBy} in (${table.lowId}, ${table.highId})`),
    check('friends_state', sql`${table.state} in ('asked', 'friends', 'declined')`),
  ],
);
```

One row for two players, with the lower id first, means that two asks that cross can only meet in the same row:

```ts
// apps/server/src/db/friends.ts
/**
 * Asks somebody to be friends. If they had asked first, the two are friends
 * now, as long as neither has too many. After a no, or an end, whoever said
 * it may ask again at once and the other only after `restDays`. The page is
 * told 'sent' in every case but 'friends'.
 */
export async function askFriend(
  db: Database,
  from: string,
  to: string,
  rules: { most: number; lapseDays: number; restDays: number },
): Promise<'friends' | 'sent' | 'quiet'> {
  const [lowId, highId] = from < to ? [from, to] : [to, from];
  const older = (days: number) => sql`${friends.since} < now() - make_interval(days => ${days})`;
  const room = (id: string) => sql`(select count(*) from friends f
    where f.state = 'friends' and ${id} in (f.low_id, f.high_id)) < ${rules.most}`;
  const crossing = sql`${friends.state} = 'asked' and ${friends.askedBy} <> ${from}
    and not (${older(rules.lapseDays)}) and ${room(from)} and ${room(to)}`;
  const over = sql`(${friends.state} = 'asked' and ${older(rules.lapseDays)})
    or (${friends.state} = 'declined' and (${friends.askedBy} <> ${from} or ${older(rules.restDays)}))`;
  const [row] = await db
    .insert(friends)
    .values({ lowId, highId, askedBy: from })
    .onConflictDoUpdate({
      target: [friends.lowId, friends.highId],
      set: {
        state: sql`case when ${crossing} then 'friends' else 'asked' end`,
        askedBy: from,
        since: sql`now()`,
      },
      setWhere: sql`(${crossing}) or (${over})`,
    })
    .returning({ state: friends.state });
  if (!row) return 'quiet';
  return row.state === 'friends' ? 'friends' : 'sent';
}

/**
 * Ends a friendship, takes back an ask, or says no to one. The other is told
 * nothing, and is the one who then has to wait before asking.
 */
export async function endFriend(db: Database, id: string, by: string): Promise<void> {
  const mine = and(eq(friends.id, id), or(eq(friends.lowId, by), eq(friends.highId, by)));
  await db.delete(friends).where(and(mine, eq(friends.state, 'asked'), eq(friends.askedBy, by)));
  await db
    .update(friends)
    .set({
      state: 'declined',
      askedBy: sql`case when ${friends.lowId} = ${by} then ${friends.highId} else ${friends.lowId} end`,
      since: sql`now()`,
    })
    .where(and(mine, ne(friends.state, 'declined')));
}
```

A no is never told to the one who asked. Rows of a no that has rested are deleted by the cleaning that `serve.ts` runs every 6 hours.

### What the room checks

In this order; the first that fails is the answer.

| Request | Checks | Then |
| --- | --- | --- |
| `ask`, `askName` | Saved player (`unsaved`). For `ask`, still here (`left`). Not oneself (`self`). My friends under 100 (`most`), my asks under 20 (`waiting`), today's under 10 (`day`). **Then, without a word: the name exists, not blocked either way, their setting lets me, their waiting asks under 20** | `askFriend`. The other gets a nudge. The page gets `sent`, or `friends` if the two asks crossed and both have room for one more |
| `answer` | The ask is to this player and not lapsed. On a yes, both have under 100 friends (`most`) | Friends, and a nudge to both; or `endFriend`, and a nudge to nobody |
| `end` | The row has this player in it | `endFriend` |
| `join` | They are friends, not blocked, and the friend lets friends join (`shut`). They are playing and visible (`left`), and not in this sea (`here`). This player has the line in, no trade, no boat under way (`busy`). 10 seconds since the last (`wait`) | A place is held in the friend's sea with `matchMaker.reserveSeatFor(room, {}, { playerId, near: friendId })`, and its ticket sent to the page as `seat`. No place left: `full` |
| `privacy` | `readPrivacy` puts right whatever came | Saved |
| `report` | That player is here, and under 10 reports an hour, chat's included | A row in `reports` of kind `name` or `play` |
| `emote` | The id is known. Under 4 in 5 seconds, else dropped without a word. Not at the helm. Line in, but for `sit`, which only a fight forbids | `pose`, `poses` |
| `emote` `sit` | The nearest free seat, by the place the **room** has for the player. A seat is taken while somebody's pose names it | The same |
| `stop`, or any accepted move | | `pose` is empty |
| `show` | The fish is in the bag. Line in. 10 seconds since the last | `shown` to everybody not blocked, with `seconds` and `catcher`, never as island news |

Find asks the room for nothing. The page knows where everybody in its sea is, and the friend's row carries the `playerId` that they have there. If they are `inside` something, the marker goes to its door.

Where a player arrives travels in the third argument of `reserveSeatFor`, which only servers see. A seat held that way does not pass through `onAuth` again; the ticket is good for 15 seconds, and only the page that was sent it has it.

### Files

| File | Change |
| --- | --- |
| `packages/content/src/social.ts` | New: the lists above |
| `packages/content/src/validate.ts` | Emote ids once, names of at most 8 letters; seat ids once; numbers above 0; seats only on models that stand somewhere |
| `packages/shared/src/people.ts` | New: seats, privacy |
| `packages/shared/src/messages.ts` | The channels, `Shown` with `seconds` and `catcher`, and the readers |
| `apps/server/src/db/friends.ts` | New: `askFriend`, `endFriend`, the list |
| `apps/server/src/room/People.ts`, `Acts.ts` | New: the two channels, as `Bag.ts` and `Hall.ts` are built |
| `apps/server/src/room/IslandRoom.ts` | Registers them. Counts seats and calls `setPrivate` at 18. A block also ends a friendship and a trade. `onJoin` uses `near` |
| `apps/server/src/load/loadServer.ts` | `strangers` at 20, or its 20 players split over two rooms |
| `apps/client/src/online/Connection.ts` | The channels, and `moveTo(ticket)`. **It lets go of the old room before it takes the ticket:** `this.room` is cleared and the old room left, and only then comes `consumeSeatReservation`. The new room makes the old one let go of the player, and the old one does that by closing the page with 4100. While that room is still `this.room`, `onLeave` takes 4100 for "opened in another window" and never tries again. The handlers of messages need the check that `onLeave` has, `if (this.room !== room) return`, so that the old room's last words do not land in the new sea. If the ticket has lapsed or is refused, `moveTo` goes on with the usual `join()` |
| `apps/client/src/online/OtherPlayers.ts`, `fish/HeldFish.ts` | Poses; holding for as long as they are told |
| `apps/client/src/character/emotes.ts` | New: the poses, as functions of the time since they began, beside `animations.ts` |
| `apps/client/src/ui/PeoplePanel.ts`, `EmoteTray.ts` | New |
| `apps/client/src/ui/TopBar.ts`, `BagPanel.ts`, `ChatPanel.ts`, `SettingsPanel.ts`, `icons.ts`, `apps/client/index.html` | The People button, Show, the choices on a chat line, the settings |
| `apps/client/src/input/TouchControls.ts`, `apps/client/src/main.ts` | The emote button; `F` and `G`; `Esc`; Find, as one more user of `GuideBar`'s goal line and marker. It goes before the guide, a map and a followed quest, because the player has just asked for it, and what was there comes back when it ends |

`F` and `G` answer in the public game as well today, where `F` shows any player every fish in the data, caught or not. Put both behind `import.meta.env.DEV` when they move to `Shift`.

### Tests that must exist

- Two asks that cross make one friendship, but not if one of the two has 100 friends: then it stays an ask. A no rests 30 days for the one who asked and not for the other. An ask lapses. Somebody else's friendship cannot be ended.
- `ask` gives the same answer for a name that does not exist, a name that has blocked the player, and one that says no.
- Joining: a full sea, a friend who left a moment ago, one who shut joining off, one who blocked, a ticket used twice, and a friend in the same sea, who is `here` while nobody has moved.
- **4100 during a move.** The old room closes the page while `moveTo` is under way: the page ends up in the friend's sea and never says "opened in another window".
- **A ticket that is too old.** The page takes it 16 seconds later: it is back in a sea by the usual way, with everything the player had.
- A friend in an aquarium hall, and one in the grotto: the player arrives at the landing nearest the door.
- The 19th stranger gets another sea; a friend gets the 19th place.
- Every seat can be reached on the walk map, and no two are nearer than half a metre.
- Two players who ask for one seat in the same moment get two.
- No request makes the room send another player's database id: read every message of a full session for it.

### Models and pictures

No Blender models. In the interface: nine pictures of 15 by 15 pixels for the tray, a smiling face and a pair of heads of 9 by 9 for the buttons. Three short sounds made in code: a clap, a cheer and a laugh, on the volume for other players.

| Emote | What the body does |
| --- | --- |
| Wave | The left arm goes straight up and the hand swings three times. The rod stays in the right |
| Cheer | Both arms fly up twice, with a small hop each time |
| Clap | The hands meet six times before the chest |
| Bow | The body bends from the hips, waits half a second, and comes up |
| Point | The left arm goes straight ahead with one short jab |
| Laugh | The head goes back, the shoulders shake, the left hand is on the belly |
| Shrug | Both hands out, the shoulders up, the head to one side |
| Dance | A step to each side with the hips, arms up in turn, a slow turn round. No flashing |
| Sit | On a bench or an edge: thighs ahead, shins down, over water the feet swing slowly. On the ground: knees up, one hand behind. The arms go on fishing as they do standing |

### Economy

Nothing. No coins, no XP, no better fishing beside a friend.

## 3.14 Trading

**Ask the owner question 1 before this is built.** Until there is an answer the switch `trading` stays off and the game data says `earns: 'once caught'`.

### What the player does and sees

1. **Asking.** Stand within 4 m of somebody, press them in People and choose Trade. They get a card, "Reedling wants to trade", with Trade and No thanks, for 30 seconds. If something is in the way, the button says what: "Trade: come closer", "Trade: from level 20", "Trade: not with them now".
2. **Offering.** Both see one window: the other's six slots, their own six slots, and their own bag. Pressing a fish in the bag puts it in the first free slot. Bait and parts come in ones, tens and fifties, as in the shop. Pressing a slot of either side opens its card: weight, size, coat, price at the fish stall and who caught it, and on one's own a Take out button. Beside each side's name stands what it all counts as, "Worth about 5,117". The word "about" is there because nobody would pay that for the parts in it.
3. **Ready.** Each presses Ready when they are content. **Any change by either side takes both presses back**, marks the slot that changed until it is looked at, and turns Ready grey for 3 seconds.
4. **The review.** When both are ready, the window turns into a page of text: "You give" and "You get", every thing on its own line in full, with coat, weight, price and catcher. If one side gives more than four times what the other gives, the side that gives more reads "You give far more than you get: about 5,117 for about 43." If both give the same species, a line asks them to compare weight and coat. Whoever gets a fish of a kind they have yet to catch reads "Harbourlight will earn nothing in your aquarium until you have caught one yourself." Trade stays grey for 5 seconds, and until the end of the page has been on the screen. Go back returns to the offers.
5. **Done.** When both have pressed Trade, "Trade made." shows, and both bags are right. Or "Nothing changed hands." with the reason, and nothing did.

Nobody can add, take out or change anything in the review. No button ever moves to where another one was. There is no countdown to hurry anybody, and walking more than 8 m apart closes the window. "Past trades", in the People panel, keeps the player's last 30 days with a Report button on each.

**On a phone** the browser leaves about 390 by 664 of the glass, and the frame leaves 356 of the width. Slots with writing in them do not fit, so each side is one strip of six small pictures, and the bag, from which everything is picked, gets the rest:

```
+--------------------------------------+
| Trade with Reedling                X |
| Theirs  Worth about 5,117  Ready [ ] |
| [    ][    ][    ][    ][    ][    ] |
| Yours   Worth about 43     Ready [x] |
| [    ][    ][    ][    ][    ][    ] |
| Fish | Bait | Parts | Bobbers        |
| Moonbell Opah, Shiny                 |
|   79 kg                        1,230 |
| Kelp Wrasse                          |
|   0.7 kg                          21 |
| (five such rows, then it scrolls)    |
| [               Ready              ] |
+--------------------------------------+
```

| Part | Height, in CSS pixels |
| --- | --- |
| Frame and the gaps between the parts | 60 |
| Title with X | 44 |
| Each side: a line of text, and its strip | 26 and 45, so 142 for both |
| Tabs | 50 |
| Ready | 50 |
| **Left for the bag** | **318: five rows of 62** |

- A picture in a strip is 51 px wide and 45 high (17 by 15 interface pixels), and six with 9 px between them take 351. The fish in it is 48 by 30. Under it stand the count of a pile, or small signs for Shiny, Blessed and a coat. A changed one wears a gold corner. Names and weights are not in the strip: "Shiny Mossback" alone is 134 px wide.
- "Theirs", "Worth about 899,100", "Ready" and its box fit one line.
- The bag is the list of the bag panel, with its rows of two lines. Bait and parts show how many there are, and the buttons 1, 10 and 50.
- The review fills the same frame. Its text scrolls, with up to twelve things of two lines each, and Go back and Trade stay at the bottom.

**At a desk** the bag stands to the left and the two offers side by side to its right, each with six slots of 120 px in two rows. There a slot shows the picture, the weight and the price as well.

All of this is worked out from the measures in `index.html` and the pixel font, and has not been drawn. **Draw it at 390 by 664 before anything else of 3.14.**

### What can be traded

| Thing | Traded | Status |
| --- | --- | --- |
| Fish in the bag | Yes. Not a favourite, not one in a tank, not one that came by a trade less than 24 hours ago | Decided, the limits Proposed |
| Bait | Yes, as long as the other's box has room (999 of a kind) | Decided |
| Crafting parts (3.10) | Yes, in the same way as bait | Decided |
| Cosmetics | Bobbers that a shop sells for coins, if the other has none like it and it is not on the line. Tank decorations bought with coins can follow | Decided; which ones is Proposed |
| Coins, rods, enchants, charms, offerings | Never | Decided |
| Boats, bags, habitats, titles, trophies, relics, guild things, anything earned | Never | Proposed |
| Anything bought with real money | Never | Proposed. See question 3 |

### What things count as

The limits for new traders, the warning, the window and the log all count in coins. So everything that can be traded needs a number:

| Thing | Counts as | Status |
| --- | --- | --- |
| A fish | What the fish stall pays anybody for it, coat and all, without the 5% for mastery | Proposed |
| Bait, bobbers | The shop's price for each | Proposed |
| Crafting parts | Their `worth`, a new number in the game data that only trading reads. Nobody ever pays it | Proposed |

3.10 gives parts no price on purpose, because nobody can sell them. But without a number, 999 Star Iron would count as nothing: no limit for a new trader, no warning, and nothing odd in the log.

A part's `worth` is a fifth of the coins that fishing for it brings: a fifth of `every`, times the coins of an average catch there with the usual rod (25 on Lanternquay, 28 on Coral Steps, 30 at sea). For a part that only some fish bring it goes by the best water for them.

| Where | Parts, and what one counts as |
| --- | --- |
| Lanternquay | Tarred Twine 90, Sea Oak 90, Lamp Glass 75, Brass Scale 190, Harbour Amber 750 |
| Coral Steps | Stair Chip 100, Coral Twig 100, Mosaic Tile 60, Noon Glass 90, Dream Down 850 |
| Open Sea | Torn Sailcloth 110, Copper Nail 110, Long Sinew 50, Sabre Tooth 180, Star Iron 900 |
| The Fen, at the 90 coins a catch it aims for | Singing Reed 320, Lamp Paper 320, Drowned Silver 2,700. Rusted Latch and Spirit Wax by the same sum, once its fish are settled |
| From a boss | Mask Shard 300, set by hand until it is known how often a boss is beaten |

So a new trader can give away one Harbour Amber in a day and not two, and 999 Star Iron count as 899,100 coins.

### What a traded fish is worth to its new owner

| Where | What it does | Status |
| --- | --- | --- |
| Its card, everywhere it is shown | "Caught by Reedling", with the name they have today. Somebody who is gone, or blocked, is "another angler" | Decided, the last part Proposed |
| Aquarium | It may live in a tank from the first day. It earns there once its new owner has caught that species themselves | The tank is Decided. That it earns at once was Decided too, and waits for question 1 |
| Fish stall | It sells, at the price it would have for anybody. The 5% for mastery goes by who sells it | Decided, the 5% Proposed |
| Book, mastery, records, quests, boards | Nothing | Decided |
| Weekly tasks, the guild's points and goals | Nothing. They count fish as they are landed | Follows from it |
| Handing over to a townsperson | It cannot be handed over | Follows from it |

### Numbers

| What | Value | Status |
| --- | --- | --- |
| Level of both; age of both accounts | 20; 3 days | Decided |
| Tax | None | Decided |
| Things a side | 6. A pile of one bait or part is one thing | Proposed |
| An offer with nothing in it | Cannot be made ready | Proposed. See question 2 |
| Distance to begin; to end | 4 m; 8 m | Proposed |
| An ask waits; asking the same player again; after a no | 30 seconds; 60 seconds; 5 minutes | Proposed |
| Wait after a change; in the review | 3 seconds; 5 seconds | Proposed |
| Trades a day | 30 | Proposed |
| In the 7 days from a player's first trade | 5 a day, and at most 900 coins' worth given away beyond what comes back | Proposed |
| Before a traded fish can be traded on | 24 hours. Selling it and keeping it work at once | Proposed |
| An uneven trade is pointed out from | 4 times | Proposed |

The 900 coins are about one Legendary fish, or one of the rarest parts of today's three areas. The limits for new traders are there for the player who has just been told "I'll give it back", and for accounts that are made to be emptied.

### Data

```ts
// packages/content/src/types.ts
export interface TradeRules {
  level: number;
  /** Days since the account was made. */
  accountDays: number;
  /** Metres apart two players may be to begin, and how far apart ends it. */
  reach: number;
  farthest: number;
  /** Things on each side. A pile of one bait or one part is one thing. */
  slots: number;
  /** Seconds before an ask is gone; before asking the same player again, and that after a no. */
  askSeconds: number;
  againSeconds: number;
  restSeconds: number;
  /** Seconds after any change before Ready may be pressed, and in the review before Trade may. */
  settleSeconds: number;
  reviewSeconds: number;
  /** Trades a player makes in a day. */
  aDay: number;
  /** Hours before a fish just traded may be traded on. */
  keepHours: number;
  /** A player's first days of trading: trades a day, and coins' worth given away in a day. */
  fresh: { days: number; trades: number; worth: number };
  /** One side worth this many times the other is pointed out. */
  lopsided: number;
  /** When a fish from somebody else earns in an aquarium: always, or once its new owner has caught its kind. */
  earns: 'always' | 'once caught';
}
```

```ts
// packages/content/src/types.ts, one more field in `Part` (3.10)
  /** Coins one of it counts as in a trade: for the window, the limits, the warning and the log. Nobody ever pays it. */
  worth: number;
```

```ts
// packages/content/src/social.ts
export const TRADING: TradeRules = {
  level: 20,
  accountDays: 3,
  reach: 4,
  farthest: 8,
  slots: 6,
  askSeconds: 30,
  againSeconds: 60,
  restSeconds: 300,
  settleSeconds: 3,
  reviewSeconds: 5,
  aDay: 30,
  keepHours: 24,
  fresh: { days: 7, trades: 5, worth: 900 },
  lopsided: 4,
  // Question 1 for the owner. Loosened later it takes nothing from anybody; tightened later it would.
  earns: 'once caught',
};
```

### Rules

`tradeAfter` is one step of a trade, as a pure function. The room asks it before anything moves, and the page asks it to know which buttons to draw.

| Stage | What each side may do | Leads to |
| --- | --- | --- |
| `asked` | The one asked: yes or no. The other: cancel | `offering`, or over |
| `offering` | Put in, take out, Ready, take Ready back, cancel | `review`, once both are ready for the same version and both offers hold something |
| `review` | Trade, Go back, cancel | `closing`, once both have pressed Trade; `offering` on Go back |
| `closing` | Nothing | Made, or over with nothing moved |

```ts
// packages/shared/src/trade.ts
/** One thing put into a trade. Only so much of bait and parts; everything else is one of its kind. */
export type TradeThing =
  | { kind: 'fish'; id: string }
  | { kind: 'bobber'; id: string }
  | { kind: 'bait' | 'part'; id: string; count: number };

/** The two sides: 0 is the one who asked. */
export type Side = 0 | 1;
export type TradeStage = 'asked' | 'offering' | 'review' | 'closing';

export interface TradeState {
  stage: TradeStage;
  /** Goes up with every change to either offer. Each press names the one it saw. */
  version: number;
  offers: readonly [readonly TradeThing[], readonly TradeThing[]];
  /** Offering: who pressed Ready. Review: who pressed Trade. */
  agreed: readonly [boolean, boolean];
  /** Real time, in milliseconds, before which Ready or Trade is not taken; and when an ask is gone. */
  notBefore: number;
  lapses: number;
}

export type TradeEvent =
  | { type: 'answer'; yes: boolean }
  /** Puts a thing in, or changes how many of it. */
  | { type: 'put'; thing: TradeThing }
  | { type: 'take'; kind: TradeThing['kind']; id: string }
  | { type: 'agree'; stage: 'offering' | 'review'; version: number }
  /** Takes back Ready, or goes from the review to the offers. */
  | { type: 'back' }
  | { type: 'cancel' };

/** Why the rules turned an event down. The room has more reasons of its own (`TradeProblem`). */
export type TradeStop = 'stage' | 'slots' | 'missing' | 'changed' | 'early' | 'nothing';
export type TradeStep =
  { state: TradeState } | { problem: TradeStop } | { over: 'no' | 'cancelled' };

const NOBODY: readonly [boolean, boolean] = [false, false];
const same = (thing: TradeThing, { kind, id }: { kind: string; id: string }): boolean =>
  thing.kind === kind && thing.id === id;

export function newTrade(now: number, rules: TradeRules): TradeState {
  return {
    stage: 'asked',
    version: 0,
    offers: [[], []],
    agreed: NOBODY,
    notBefore: 0,
    lapses: now + rules.askSeconds * 1000,
  };
}

/**
 * What one press does to a trade. The room asks this first, after it has
 * checked that the thing is there to give; the page asks it to draw the
 * buttons. `now` is real time, handed in.
 */
export function tradeAfter(
  state: TradeState,
  by: Side,
  event: TradeEvent,
  now: number,
  rules: TradeRules,
): TradeStep {
  const { stage, version, offers, agreed } = state;
  // Once both have agreed the server is moving things, and nothing stops it.
  if (stage === 'closing') return { problem: 'stage' };
  if (event.type === 'cancel') return { over: 'cancelled' };
  if (event.type === 'answer') {
    if (stage !== 'asked' || by !== 1) return { problem: 'stage' };
    return event.yes ? { state: { ...state, stage: 'offering' } } : { over: 'no' };
  }
  if (event.type === 'back') {
    if (stage === 'review') {
      const notBefore = now + rules.settleSeconds * 1000;
      return { state: { ...state, stage: 'offering', agreed: NOBODY, notBefore } };
    }
    if (stage !== 'offering') return { problem: 'stage' };
    return { state: { ...state, agreed: withSide(agreed, by, false) } };
  }
  if (event.type === 'agree') {
    if (stage !== event.stage) return { problem: 'stage' };
    if (event.version !== version) return { problem: 'changed' };
    if (now < state.notBefore) return { problem: 'early' };
    // No gifts: something has to go each way.
    if (offers.some((offer) => offer.length === 0)) return { problem: 'nothing' };
    const both = withSide(agreed, by, true);
    if (!both.every(Boolean)) return { state: { ...state, agreed: both } };
    if (stage === 'review') return { state: { ...state, stage: 'closing', agreed: both } };
    const notBefore = now + rules.reviewSeconds * 1000;
    return { state: { ...state, stage: 'review', agreed: NOBODY, notBefore } };
  }
  if (stage !== 'offering') return { problem: 'stage' };
  const offer = offers[by];
  let next: readonly TradeThing[];
  if (event.type === 'take') {
    next = offer.filter((thing) => !same(thing, event));
    if (next.length === offer.length) return { problem: 'missing' };
  } else {
    const { thing } = event;
    const at = offer.findIndex((held) => same(held, thing));
    if (at < 0 && offer.length >= rules.slots) return { problem: 'slots' };
    // In its own slot, so that nothing else on the screen moves.
    next = at < 0 ? [...offer, thing] : offer.map((held, i) => (i === at ? thing : held));
  }
  return {
    state: {
      ...state,
      version: version + 1,
      offers: by === 0 ? [next, offers[1]] : [offers[0], next],
      agreed: NOBODY,
      notBefore: now + rules.settleSeconds * 1000,
    },
  };
}

const withSide = (
  pair: readonly [boolean, boolean],
  side: Side,
  value: boolean,
): [boolean, boolean] => (side === 0 ? [value, pair[1]] : [pair[0], value]);

/**
 * What the review points out, before the last button. `cannot earn`: a fish of
 * a kind that this player has yet to catch, which earns nothing in their tanks.
 */
export type TradeWarning = 'lopsided' | 'same species' | 'cannot earn';

/** What each side gives, as the two pages show it: with prices, but never with the ids of players. */
export interface TradeFish extends BagFish {
  /** Who caught it, once it has changed hands. */
  catcher?: string;
}

/** What the review tells one of the two, who gives `mine` for `theirs`. */
export function tradeWarnings(
  mine: { worth: number; fish: readonly { fishId: string }[] },
  theirs: { worth: number; fish: readonly { fishId: string }[] },
  rules: TradeRules,
  /** Whether the reader has this species in their book. */
  caught: (fishId: string) => boolean,
): TradeWarning[] {
  const warnings: TradeWarning[] = [];
  // Only the side that gives more is warned.
  if (mine.worth > theirs.worth * rules.lopsided) warnings.push('lopsided');
  const kinds = new Set(mine.fish.map(({ fishId }) => fishId));
  if (theirs.fish.some(({ fishId }) => kinds.has(fishId))) warnings.push('same species');
  if (rules.earns === 'once caught' && !theirs.fish.every(({ fishId }) => caught(fishId))) {
    warnings.push('cannot earn');
  }
  return warnings;
}

/**
 * What bait, parts or a bobber counts as in a trade, in coins: for the window,
 * the limits, the warning and the log. A fish counts as what the fish stall
 * pays for it, before anybody's mastery.
 */
export function thingWorth(
  thing: Exclude<TradeThing, { kind: 'fish' }>,
  lists: {
    bobbers: readonly { id: string; price: number }[];
    baits: readonly { id: string; price: number }[];
    parts: readonly { id: string; worth: number }[];
  },
): number {
  const named = ({ id }: { id: string }): boolean => id === thing.id;
  const one =
    thing.kind === 'part'
      ? lists.parts.find(named)?.worth
      : lists[thing.kind === 'bait' ? 'baits' : 'bobbers'].find(named)?.price;
  // Never nothing by mistake: what counts as nothing slips past every limit.
  if (!one) throw new Error(`Nothing says what the ${thing.kind} ${thing.id} counts as`);
  return thing.kind === 'bobber' ? one : one * thing.count;
}

const DAY = 24 * 60 * 60_000;

/** Whether a fish may be put into a trade. `placed`: it lives in a tank. */
export function mayTradeFish(
  fish: { favourite: boolean; placed: boolean; tradedAt?: number },
  now: number,
  rules: TradeRules,
): 'favourite' | 'placed' | 'fresh' | undefined {
  if (fish.placed) return 'placed';
  if (fish.favourite) return 'favourite';
  if (fish.tradedAt !== undefined && now - fish.tradedAt < rules.keepHours * 60 * 60_000) {
    return 'fresh';
  }
  return undefined;
}

/**
 * Whether a player's trades so far leave room for another today. For the
 * first days, what they give away beyond what they get is counted too.
 */
export function tradesLeft(
  past: { first?: number; today: number; givenToday: number },
  now: number,
  rules: TradeRules,
): { trades: number; worth: number } {
  const fresh = past.first === undefined || now - past.first < rules.fresh.days * DAY;
  return {
    trades: Math.max(0, (fresh ? rules.fresh.trades : rules.aDay) - past.today),
    worth: fresh ? Math.max(0, rules.fresh.worth - past.givenToday) : Number.POSITIVE_INFINITY,
  };
}
```

`BagFish` gains `catcher`, a name, for a fish that has been traded, and `rests`, the milliseconds until it can be traded on. `toHandOver` in `quests.ts` leaves out fish with a `catcher`.

**What earns.** While `earns` is `once caught`, `hallRates` leaves out every fish with a `catcher` whose species the hall's owner has never caught (`catchesOf` gives 0), before anything is ranked, so that it takes nobody's place among the ten. On the first catch of a species the room calls `Hall.settle` before it counts the catch. Otherwise a fish that may earn from now on would earn for the hours before as well.

### Messages

```ts
// packages/shared/src/messages.ts
export type TradeRequest =
  | { type: 'ask'; playerId: string }
  | { type: 'answer'; yes: boolean }
  | { type: 'put'; thing: TradeThing }
  | { type: 'take'; kind: TradeThing['kind']; id: string }
  | { type: 'agree'; stage: 'offering' | 'review'; version: number }
  | { type: 'back' }
  | { type: 'cancel' }
  /** The last thirty days of trades, and a report of one. */
  | { type: 'past' }
  | { type: 'report'; tradeId: string; reason: ReportReason };

/**
 * Besides what the rules say (`TradeStop`):
 * - `level`, `account`: this player may not trade yet. `theirs`: the other may not, and no more is said.
 * - `far`, `busy`: too far apart; one of them has a fish on, is at the helm or trades already.
 * - `asks`: asked a moment ago, or they take no asks. `day`, `worth`: today's limit.
 * - `unknown`, `favourite`, `placed`, `fresh`, `in use`: that thing is not there, or not to be given.
 * - `owned`, `bag`, `bait box`: the other has one already, or no room for it.
 * - `limited`, `shut`: trading is off for this player, or for everyone.
 */
export type TradeProblem =
  | TradeStop
  | 'level'
  | 'account'
  | 'theirs'
  | 'far'
  | 'busy'
  | 'asks'
  | 'day'
  | 'worth'
  | 'unknown'
  | 'favourite'
  | 'placed'
  | 'fresh'
  | 'in use'
  | 'owned'
  | 'bag'
  | 'bait box'
  | 'limited'
  | 'shut';

export interface TradeSideView {
  fish: TradeFish[];
  /** Bobbers, bait and parts, in the order they were put in, with what they count as (`thingWorth`). */
  things: { kind: 'bobber' | 'bait' | 'part'; id: string; count: number; worth: number }[];
  /** All of it together. The page writes "Worth about", because nobody would pay it. */
  worth: number;
  agreed: boolean;
}

export type TradeMessage =
  /** Somebody asks: 'Trade' and 'No thanks'. */
  | { type: 'asked'; name: string; seconds: number }
  | {
      type: 'trade';
      stage: TradeStage;
      name: string;
      version: number;
      mine: TradeSideView;
      theirs: TradeSideView;
      /** Milliseconds before the next button wakes. */
      wait: number;
      warnings: TradeWarning[];
      /** What of `theirs` changed since the last message, marked until it is touched. */
      changed: string[];
    }
  | { type: 'made'; tradeId: string }
  /** Closed with nothing moved: by either, by walking off, by leaving, or because something was gone. */
  | { type: 'over'; why: 'no' | 'cancelled' | 'far' | 'left' | 'gone' | 'failed' }
  | { type: 'past'; trades: PastTrade[] }
  | { type: 'reported' }
  | { type: 'refused'; problem: TradeProblem };

/** What one side gave, as the log keeps it. */
export interface Told {
  fish: ({ id: string; fishId: string; grams: number; size: FishSize } & FishVariant)[];
  things: { kind: 'bobber' | 'bait' | 'part'; id: string; count: number }[];
}

export interface PastTrade {
  id: string;
  /** Milliseconds since 1970. */
  at: number;
  /** Their name today, or nothing for a player who is gone. */
  name?: string;
  gave: Told;
  got: Told;
}
```

The page never sends an offer whole. It sends one thing at a time, the room answers with both offers as it has them, and each press names the version it saw. So a page that shows something else than the room has cannot agree to it.

### The room's part

| Step | What the room does | If it goes wrong |
| --- | --- | --- |
| 1 | From the yes on, both seats are trading. Every request of theirs that would change the bag, bait, gear, hall, quests or guild is refused with `trading`, and so is casting | |
| 2 | Each `put` is checked against what the room has for that player, and then by `tradeAfter` | That thing is refused by name |
| 3 | On the second Trade the stage is `closing`. From here neither player can stop it, and a dropped connection does not either. Before this, leaving or dropping ends the trade with nothing moved | |
| 4 | Waits until everything both players still had to save is saved, for at most 5 seconds | Over: `failed` |
| 5 | Checks once more that every thing is there and both are seated | Over: `gone` |
| 6 | Runs the transaction below, as the next write of both players | See the failures |
| 7 | Moves the same things between the two bags in memory, and sends both the new bags and `made` | |

### The transaction

What is locked, and in which order:

| # | What it does | What it locks | What stops it |
| --- | --- | --- | --- |
| 1 | Reads both players' rows and compares the seat keys | The two rows in `players`, the lower id first. Every other write for either player begins with the same lock, so nothing else of theirs changes until the end | Another room has one of them: `LostSeat` |
| 2 | Writes the log line, under the id the room made up for this trade | That id | The id is there already: `again`, and nothing more is done |
| 3 | Counts each player's trades of the last 24 hours, and a new trader's worth given away | | `day`, `worth` |
| 4 | Moves the first player's fish to the second, then the other way | The rows of those fish | Fewer rows moved than named, because one is gone, sold, a favourite, in a tank or just traded: `fish` |
| 5 | Moves the bobbers, both ways | Their rows | One is gone: `bobber`. The other has one: 23505 |
| 6 | Moves bait and parts, both ways, in the order of their ids | One row for each kind on each side | Too few: `bait`. Over 999: `bait box` |
| 7 | Counts the bag that grew | | Over its size: `bag` |
| 8 | Commits | Everything is let go | |

```ts
// apps/server/src/db/trade.ts
/** What one side of a trade gives. */
export interface Giving extends SeatKey {
  fish: readonly string[];
  bobbers: readonly string[];
  bait: Readonly<Record<string, number>>;
  /** For the log: what the fish were, and what it all was worth. */
  told: unknown;
  worth: number;
  /** Fish the bag takes, once the trade is made. */
  capacity: number;
  /** Trades this player may make in a day, and for their first days how much they may give away in one. */
  most: number;
  mostWorth?: number;
}
export interface Deal {
  id: string;
  sides: readonly [Giving, Giving];
  keepHours: number;
  mostBait: number;
}

/** Makes a trade, whole or not at all. 'again' if this very trade was made before. */
export async function trade(db: Database, deal: Deal): Promise<'made' | 'again'> {
  const [a, b] = deal.sides;
  // 1. Both players, the lower id first. Every other write for either waits here.
  return moving(db, [a, b], async (tx) => {
    // 2. The log line. Its id was made up by the room, so the same trade sent twice stops here.
    const logged = await tx
      .insert(trades)
      .values({
        id: deal.id,
        aId: a.playerId,
        bId: b.playerId,
        gaveA: a.told,
        gaveB: b.told,
        itemIds: [...a.fish, ...b.fish],
        worthA: a.worth,
        worthB: b.worth,
      })
      .onConflictDoNothing({ target: trades.id })
      .returning({ id: trades.id });
    if (logged.length === 0) return 'again';
    // 3. The day's limits, counted from the log itself, this trade among them.
    for (const { playerId, most, mostWorth } of deal.sides) {
      const [day] = await tx
        .select({
          trades: sql<number>`count(*)::int`,
          given: sql<number>`coalesce(sum(case when ${trades.aId} = ${playerId}
            then ${trades.worthA} - ${trades.worthB} else ${trades.worthB} - ${trades.worthA} end), 0)::float8`,
        })
        .from(trades)
        .where(
          and(
            or(eq(trades.aId, playerId), eq(trades.bId, playerId)),
            gt(trades.madeAt, sql`now() - interval '1 day'`),
          ),
        );
      if (!day || day.trades > most) throw new Refused('day');
      if (mostWorth !== undefined && day.given > mostWorth) throw new Refused('worth');
    }
    // 4. The things, one way and then the other.
    await moveFish(tx, a, b.playerId, deal.keepHours);
    await moveFish(tx, b, a.playerId, deal.keepHours);
    await moveBobbers(tx, a, b.playerId);
    await moveBobbers(tx, b, a.playerId);
    await moveBait(tx, a, b.playerId, deal.mostBait);
    await moveBait(tx, b, a.playerId, deal.mostBait);
    // 5. No bag may grow past its size. One that is over it already may still get lighter.
    for (const [side, other] of [
      [a, b],
      [b, a],
    ] as const) {
      if (other.fish.length <= side.fish.length) continue;
      const held = await tx.$count(
        items,
        and(eq(items.playerId, side.playerId), eq(items.kind, 'fish'), isNull(items.tankId)),
      );
      if (held > side.capacity) throw new Refused('bag');
    }
    return 'made';
  });
}

async function moveFish(
  tx: Transaction,
  from: Giving,
  to: string,
  keepHours: number,
): Promise<void> {
  if (from.fish.length === 0) return;
  const moved = await tx
    .update(items)
    .set({
      playerId: to,
      tradedAt: sql`now()`,
      // Whoever had it first caught it. It is never written again.
      caughtBy: sql`case when ${items.tradedAt} is null then ${items.playerId} else ${items.caughtBy} end`,
    })
    .where(
      and(
        inArray(items.id, [...from.fish]),
        eq(items.playerId, from.playerId),
        eq(items.kind, 'fish'),
        eq(items.favourite, false),
        // Not in a tank, their own or a guild's.
        isNull(items.tankId),
        or(
          isNull(items.tradedAt),
          lt(items.tradedAt, sql`now() - make_interval(hours => ${keepHours})`),
        ),
      ),
    )
    .returning({ id: items.id });
  if (moved.length !== from.fish.length) throw new Refused('fish');
}

async function moveBobbers(tx: Transaction, from: Giving, to: string): Promise<void> {
  if (from.bobbers.length === 0) return;
  // `items_owned_once` refuses one that the other has already.
  const moved = await tx
    .update(items)
    .set({ playerId: to, tradedAt: sql`now()` })
    .where(
      and(
        eq(items.playerId, from.playerId),
        eq(items.kind, 'bobber'),
        inArray(items.contentId, [...from.bobbers]),
      ),
    )
    .returning({ id: items.id });
  if (moved.length !== from.bobbers.length) throw new Refused('bobber');
}

async function moveBait(tx: Transaction, from: Giving, to: string, most: number): Promise<void> {
  // In the order of their ids, as everything is locked in one order.
  for (const [baitId, count] of Object.entries(from.bait).sort(([x], [y]) => (x < y ? -1 : 1))) {
    if (!Number.isSafeInteger(count) || count < 1) throw new Refused('bait');
    const [left] = await tx
      .update(bait)
      .set({ count: sql`${bait.count} - ${count}` })
      .where(
        and(
          eq(bait.playerId, from.playerId),
          eq(bait.baitId, baitId),
          sql`${bait.count} >= ${count}`,
        ),
      )
      .returning({ count: bait.count });
    if (!left) throw new Refused('bait');
    const [now] = await tx
      .insert(bait)
      .values({ playerId: to, baitId, count })
      .onConflictDoUpdate({
        target: [bait.playerId, bait.baitId],
        set: { count: sql`${bait.count} + ${count}` },
      })
      .returning({ count: bait.count });
    if (!now || now.count > most) throw new Refused('bait box');
  }
}
```

`told` is the `Told` of the messages. Parts move as bait does, in `stock`, the table that 3.10 makes, with a line in `stock_log` on each side. Three things to know:

- It uses only `tx` inside. A call to the outer `db` there would wait for itself for ever on PGlite.
- No transaction is ever open while a person decides.
- The first statement after the lock is the log line, so the same trade sent twice is made once, however the second came to be sent.

**What every failure does:**

| What happened | In the database | What the room does | What both players see |
| --- | --- | --- | --- |
| `fish`, `bobber`, `bait`, `bait box`, `bag` | Nothing changed | Loads both players' things again, since its copy was wrong. Reports an error | "Nothing changed hands. Something was no longer there." |
| `day`, `worth` | Nothing changed | Ends the trade | "Nothing changed hands. That is all for today." |
| 23505 on a bobber | Nothing changed | As the first row | "Nothing changed hands. They have one already." |
| `LostSeat` | Nothing changed | Closes that player's page with 4100 and ends the trade for the other | "They have gone. Nothing changed hands." |
| 40001, 40P01, 55P03 | Nothing changed | Runs it again with the same id, up to three times in 2 seconds, then ends the trade | "Nothing changed hands. Try again." |
| The connection to the database broke, or no answer came | **Not known** | Runs the same trade again, with the same id, once a second for up to 10 seconds. If the first one got through the answer is `again`, which counts as made. If it did not, this one makes it | "One moment..." until then |
| Still no answer after 10 seconds | Not known | Closes both pages with 4101. They join again and load what the database has: the trade whole, or not at all | The page joins again by itself |
| The game server stops in the middle | PostgreSQL takes back what was not committed | Nothing: it is gone | The same as above |

### Database

```ts
// apps/server/src/db/schema.ts
/**
 * Every trade ever made. Never changed and never deleted. It holds ids and
 * not names, and no foreign keys, so that it outlives an account and a
 * deleted player is only a number in it.
 */
export const trades = pgTable(
  'trades',
  {
    /** Made up by the room before it asks: sent twice, a trade is still made once. */
    id: uuid('id').primaryKey(),
    aId: uuid('a_id').notNull(),
    bId: uuid('b_id').notNull(),
    /** What each gave: fish with species, weight and variant, and counts of bait and parts. */
    gaveA: jsonb('gave_a').notNull(),
    gaveB: jsonb('gave_b').notNull(),
    /** Every item id that moved, for following one through the log. */
    itemIds: uuid('item_ids').array().notNull(),
    /** What each side counted as in coins that day. A big int: 999 of a late part, six times, is a large number. */
    worthA: bigint('worth_a', { mode: 'number' }).notNull(),
    worthB: bigint('worth_b', { mode: 'number' }).notNull(),
    madeAt: when('made_at').notNull().defaultNow(),
  },
  (table) => [
    index('trades_a').on(table.aId, table.madeAt),
    index('trades_b').on(table.bId, table.madeAt),
    index('trades_items').using('gin', table.itemIds),
    check('trades_two_players', sql`${table.aId} <> ${table.bId}`),
  ],
);

/** Things the owner can turn off at once, such as 'trading'. Each room reads it twice a minute. */
export const switches = pgTable('switches', {
  name: text('name').primaryKey(),
  off: boolean('off').notNull().default(false),
  since: when('since').notNull().defaultNow(),
});
```

A line of the log is about 490 bytes, so a million trades take half a gigabyte with their indexes left out.

**The switch.** A row `trading` in `switches` with `off` set stops all trading within half a minute, without a release: rooms refuse new asks and end every trade that is not closing. A small script, `pnpm switch trading off`, writes it. **Trading begins switched off:** the migration that makes the table also writes that row, by a line added by hand, `insert into switches (name, off) values ('trading', true)`. The owner turns it on after answering question 1. New World, The Elder Scrolls Online and Grow a Garden all had to switch trading or sharing off in a hurry.

**Looking for what cannot be.** Once a day `serve.ts` runs these, and reports an error for anything they find:

```ts
// apps/server/src/db/audit.ts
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
      select distinct on (item) item, case when item::text in (
          select jsonb_array_elements(t.gave_a -> 'fish') ->> 'id') then t.b_id else t.a_id end as owner
      from trades t, unnest(t.item_ids) as item
      order by item, t.made_at desc) last
    join items i on i.id = last.item
    where i.player_id <> last.owner`,
  'more trades than a day allows': sql`
    select id from (select a_id as id, made_at from trades union all select b_id, made_at from trades) t
    where made_at > now() - interval '1 day' group by id having count(*) > 30`,
  'a guild over its places, or without a founder': sql`
    select g.id from guilds g left join guild_members m on m.guild_id = g.id
    where g.ended_at is null group by g.id
    having count(m.player_id) > g.places or count(*) filter (where m.rank = 'founder') <> 1`,
  'a fish in the hall of a guild its owner is not in': sql`
    select i.id from items i where i.guild_id is not null and not exists (
      select 1 from guild_members m where m.player_id = i.player_id and m.guild_id = i.guild_id)`,
};
```

**Reading the log.** `pnpm trades <player name or item id>` prints the trades in plain words, after the pattern of `showErrors.ts`. When somebody was cheated or their account was taken, nothing is ever given a second time. The owner may move the very same thing back, with a log line of its own.

### What the room checks

| Request | Checks | Answer if not |
| --- | --- | --- |
| `ask` | Trading is on; this player is not limited (3.19); level 20; account 3 days old (not asked of stand-ins on a development server); trades left today | `shut`, `limited`, `level`, `account`, `day` |
| | The other is here and the same is true of them | `theirs`, and no word on which |
| | Both are ashore, or on one boat that lies still, or in one hall, at most 4 m apart | `far` |
| | Neither has a line out, is at the helm, or trades already | `busy` |
| | Not blocked, their setting lets this player, not asked within the minute, no no within 5 minutes | `asks` |
| `answer` | The ask is to this player and still open. On a yes, all of the above again | the same |
| `put` a fish | It is in the bag, and `mayTradeFish` | `unknown`, `favourite`, `placed`, `fresh` |
| `put` a bobber | It is theirs, a shop sells it for coins, it is not on the line, the other has none | `unknown`, `in use`, `owned` |
| `put` bait or a part | The game data has it, they have that many, the other's box has room | `unknown`, `bait box` |
| `take`, `agree`, `back`, `cancel` | `tradeAfter` | `TradeStop` |
| The second Ready | Neither bag would run over. For a new trader, the day's worth | `bag`, `worth` |
| Every move of either | At most 8 m apart | Over: `far` |
| `past`, `report` | The player was part of that trade. Under 10 reports an hour | `unknown` |

### Files

| File | Change |
| --- | --- |
| `packages/content/src/social.ts`, `types.ts`, `validate.ts` | `TRADING`: whole numbers above 0, `farthest` above `reach`, `fresh` never looser than the rest |
| `packages/content/src/parts.ts`, `types.ts`, `validate.ts` | `worth` for every part. `checkStock` asks for a whole number from 1 to 1,000,000, and for more in a rare part than in any plain one of its area |
| `packages/shared/src/trade.ts` | New |
| `packages/shared/src/bag.ts`, `quests.ts`, `income.ts`, `messages.ts` | `catcher` and `rests`; what a traded fish does not do, and when it earns; the channel and its reader |
| `packages/content/src/levels.ts` | Level 20 opens trading, on the level banner |
| `apps/server/src/db/trade.ts`, `audit.ts` | New |
| `apps/server/src/room/Trades.ts` | New: the trades under way in a room, the steps above |
| `apps/server/src/room/IslandRoom.ts` | One question, `trading(seat)`, asked before every request that changes something, and in `held()` of `FishingHost`. A block, a leaving and a moving end a trade |
| `apps/server/src/room/Bag.ts`, `Hall.ts`, `Quests.ts` | Take things out and put them in; carry `catcher` |
| `apps/server/src/showTrades.ts`, `flip.ts` | New: `pnpm trades`, `pnpm switch` |
| `apps/server/src/serve.ts` | The daily look |
| `apps/client/src/ui/TradePanel.ts` | New: the window, the review, past trades |
| `apps/client/src/fish/FishPortraits.ts` | A second, small size, 48 by 30. The one there is 128 by 80 |
| `apps/client/src/ui/CatchCard.ts`, `BagPanel.ts`, `HallPanel.ts` | "Caught by"; in the hall, "Earns once you have caught one" |

### Tests that must exist

- Twenty thousand trades of random presses: one closes only on the two offers that both sides last saw, never on an empty side, never before its wait is over.
- Each row of the failures table: count every item, bait and coin of both before and after.
- The same trade twice, one after the other and at the same moment. The answer to the commit lost on the way: the second run says `again`.
- One fish offered to two people at once, from two rooms, on real PostgreSQL: one trade goes through.
- Two trades between the same two people in opposite order at once, on real PostgreSQL: neither waits for ever.
- The server killed at each step of `closing`, then started: every item once.
- A loop over every kind of request there is: each one that changes something is refused while trading. A new kind of request that nobody thought about fails this test.
- A traded fish changes nothing in the book, mastery, records, quests, tasks, the guild's points and the boards.
- Every bait, every bobber that a shop sells and every part counts for something in `thingWorth`, and a thing without a number is an error, never 0. A new trader who offers 999 Star Iron is stopped, and in a later week is warned.
- `once caught`: a traded fish of a species its owner has not caught earns nothing and takes nobody's place. It earns from the minute of their first catch, and nothing for the hours before. With `always` it earns at once.
- At 390 by 664 the bag shows five rows, and only the bag and the review scroll. Every button is at least 44 px high, Ready and Trade never stand where Cancel or Go back stood, and Trade cannot be pressed before the end of a long review has been on the screen.

### Models and pictures

No models. In pixels of the interface: an empty slot of 40 by 26 for a desk and one of 17 by 15 for the strip, a tick, a gold corner for "changed", and three signs of 5 by 5 for Shiny, Blessed and a coat.

### Economy

Trading makes no coins and takes none out, as you decided. Two effects are left:

- **Selling through a friend with mastery** gives 5% more for a fish, at most.
- **A fish that earns in an aquarium.** This is the large one. By the game's own income rules, with fish of usual weight:

| Swapped in by a friend, all plain | The tank they need | They add an hour | A week | As much as fishing at 4,800 an hour |
| --- | --- | --- | --- | --- |
| Six Legendaries short enough for 2 m | Breakwater, level 16, 9,000 coins | 825 | 139,000 | 29 hours |
| A usual Harbourlight, the smallest Mythic | Long Water, level 34, 80,000 coins | 1,264 | 212,000 | 44 hours |
| One of each of the three Mythics | The Great Basin, level 55, 400,000 coins | 3,780 | 635,000 | 132 hours |

This is beside a player's own Rares and Epics, one of each kind that goes in the tank, which bring 350 to 400 an hour together. A Tidewarden that is Shiny and Blessed adds 1,338 an hour alone, and goes in the tank of level 16. No Mythic, however small it comes up, goes in a tank below level 34.

They bring XP as well. Alone in the Great Basin the three Mythics make 3,838 coins and 536 XP an hour, so about 640,000 coins and 90,000 XP a week. Beside the player's own fish they add the 3,780 of the table and 494 XP.

That is what happens if a traded fish earns at once. With `earns: 'once caught'`, as the data has it, a swapped fish brings its price, once (a Mythic about 5,100 coins, the six Legendaries 3,500), and still looks as good in the tank. That is question 1.

| Level | A week of fishing, 7 hours | What trading can add in a week with `once caught` | And if a traded fish earns at once |
| --- | --- | --- | --- |
| 10 | 23,000 | Nothing: it opens at 20 | Nothing |
| 30 | 34,000 | The price of the fish | 139,000, four times what fishing brings |
| 60 | 82,000 or 196,000 | The price of the fish | 212,000 for one Mythic, 635,000 for one of each: three to eight times what fishing brings |
| 100 | 472,000 | The price of the fish | The same 635,000, a third more than fishing brings |

## 3.15 Guilds

### What the player does and sees

**Where.** Ida Fairlead, the guild clerk, stands on a small paved square west of the harbour lane, between the market and the boat dock. Founding a guild and buying guild gear are done with her (`Enter`, or the place button). Everything else is on the Guild tab of People and works from anywhere.

**Joining one.** From level 10 the tab shows invitations first, then twenty guilds that have a place, someone who played this week, and are open or take requests. They come in a new order each day, so that small ones are seen too. A field finds one by name or tag. Each row has the crest, the name and tag, "12 of 20" and the guild's phrases, such as "Relaxed. Filling the book." The button says Join for an open guild and Ask for one that decides. Who asked sees "Waiting" with a way to take it back. If the answer is no, the row is simply gone.

**Making one.** From level 50, with 50,000 coins, in four steps on one page: the name, the tag, the crest, and who may join. The name and tag are checked as they are typed. The crest is three rows of arrows, for the shape, the symbol and the two colours, beside the crest itself at the two sizes in which others will see it. The last button takes the coins and asks once more.

**Being in one.** The tag stands before the name over a member's head and in chat, in gold: `[REED] Reedling`. The Guild tab shows, from the top:

1. The crest, the name, "12 of 20", the phrases.
2. This month: the rating, the place among all guilds, the next mark and what it opens. The bounty fish and when its hour is.
3. This week's goal, a bar, and the player's own part.
4. The members: rank, name, a green dot for those who are playing now. The ten with the most points this month show them. Nobody else's number is shown but one's own.
5. News, the last twenty lines, made by the server: who joined, a great catch, a goal reached, a place on a statue. A guild of ten people who seldom meet lives by this list.
6. Buttons: Chat, Hall, Leave. For officers also Requests, Invite, Who may join, Phrases. For the founder also Crest, Name, Hand over.

**Guild chat** is a second tab in the chat box, and lines in it make no bubble over a head. Whoever a player has blocked cannot be read there either, both ways. A setting closes the tab.

**Leaving** takes two presses. The second page says what goes along: "Your 3 fish come back to your bag. Your points this month go with you. What you bought stays yours. You can join another guild tomorrow." A founder also reads who will lead the guild then. Someone who is put out reads that they are no longer in it, what came back, and that they can join another guild now. They do not read who did it.

### Ranks

| May | Founder | Officer | Member |
| --- | --- | --- | --- |
| Chat; keep three fish in the hall; pay coins toward the next size; take gifts; buy gear; leave | Yes | Yes | Yes |
| Invite; answer requests; choose who may join and the phrases; arrange the hall; send a fish back to its owner | Yes | Yes | |
| Put out a member | Yes | Yes, 5 a day | |
| Put out an officer; give ranks; change the name, tag and crest; hand over | Yes | | |

One founder, up to five officers. No officer can put out another, which is how guilds were emptied overnight in the games studied.

**When the founder goes.** They can choose who takes over, which waits 7 days in the open on the guild's page and can be taken back, so that a stolen account cannot give a guild away in a minute. A founder who leaves, or has not played for 30 days, is followed by the one they chose, if those 7 days are over and that player is still a member; else by the officer who has been there longest, or else the member who has. A choice younger than 7 days does not count even then, or a stolen account would only have to choose and leave. So the Leave page tells the founder: "Kavo will lead the guild. Reedling, whom you chose, could from 4 January." The last one out ends the guild. Its name and tag are free again after 90 days.

### Numbers

| What | Value | Status |
| --- | --- | --- |
| To make one | Level 50, 50,000 coins | Proposed by you |
| Three ranks; open, by request, closed; name, tag, crest, chat | | Decided |
| To join one | Level 10; 24 hours after leaving another by choice, and at once after being put out | Proposed |
| Name | 3 to 20 letters, with single spaces. One name whatever the capitals and spaces | Proposed |
| Tag | 2 to 4 capitals. No two the same | Proposed |
| Changing name or tag | Every 30 days, free | Proposed |
| Crest | 6 shapes, 24 symbols, 2 of 12 colours: 19,008. Changed at will. Two guilds may have the same | Proposed |
| Phrases | Up to 3 of 10 | Proposed |
| Requests of a player | 3 waiting, 10 a day | Proposed |
| Invitations of a guild | 20 waiting, 30 a day. Both lapse after 14 days | Proposed |
| Guild chat | The limits of open chat, counted together with it: 120 characters, 4 lines in 10 seconds | Proposed. See question 5 |
| News kept | The last 50 lines of a guild | Proposed |

### Data

```ts
// packages/content/src/types.ts
export const GUILD_RANKS = ['founder', 'officer', 'member'] as const;
export type GuildRank = (typeof GUILD_RANKS)[number];
export const GUILD_JOINING = ['open', 'request', 'closed'] as const;
export type GuildJoining = (typeof GUILD_JOINING)[number];

/** One size of guild. The first is what it starts with. */
export interface GuildSize {
  /** Members it has room for. */
  places: number;
  /** The best month the guild must have had, in rating, and the coins its members pay between them. */
  rating: number;
  coins: number;
  /** The tanks of the guild's hall that come with it, by their ids in `AQUARIUM`. */
  tanks: readonly string[];
}

/** What the guild clerk sells to members of a guild whose best month reached the mark. */
export interface GuildGear {
  /** The id of the bobber, the rod, the back style or the flag. */
  id: string;
  kind: 'bobber' | 'rod' | 'look' | 'flag';
  name: string;
  description: string;
  rating: number;
  price: number;
}

/** What each member may take once, in a month in which the guild reached the mark. */
export interface GuildGift {
  id: string;
  rating: number;
  bait?: { id: string; count: number };
  /** Of the common relic (task 3.9), which can be neither sold nor traded. */
  relics?: number;
  /** A back style, once ever. After that, the bait. */
  look?: string;
}

/** What a weekly goal counts. */
export type GuildCount =
  | { of: 'fish' }
  | { of: 'rarity'; from: RarityId }
  | { of: 'clean' }
  | { of: 'time'; time: TimeOfDay }
  /** Shiny, Blessed or in a coat. */
  | { of: 'special' }
  /** Giant or Tiny. */
  | { of: 'size' }
  /** Tasks of the weekly pool (task 3.12) finished. */
  | { of: 'tasks' };

export interface GuildGoal {
  id: string;
  name: string;
  /** With {n} for how many. */
  words: string;
  counts: GuildCount;
  /** How many for each member who has played lately. */
  each: number;
}

export const GUILD_BOARDS = ['rating', 'catches', 'rarest', 'heaviest'] as const;
export type GuildBoardId = (typeof GUILD_BOARDS)[number];

/** One of the four statues, and the monthly board it keeps. */
export interface GuildBoard {
  id: GuildBoardId;
  /** The statue's name, and the trophy's. */
  name: string;
  /** What it counts, on the button beside it. */
  words: string;
  place: Place & { y: number; turn: number };
}

export interface GuildRules {
  /** Making one. */
  found: { level: number; coins: number };
  /** The level to join one, and the hours after leaving one by choice before joining the next. */
  joinLevel: number;
  restHours: number;
  name: { shortest: number; longest: number };
  tag: { shortest: number; longest: number };
  /** Days between changes of the name or tag, and before those of a guild that ended are free. */
  renameDays: number;
  keepNameDays: number;
  officers: number;
  /** Members one officer may put out in a day. The founder has no limit. */
  removals: number;
  sizes: readonly GuildSize[];
  /** Fish each member may keep in the guild's hall, while there is room. */
  fishEach: number;
  /** A player's requests and a guild's invitations: waiting at once, and sent in a day. */
  requests: { waiting: number; aDay: number };
  invites: { waiting: number; aDay: number };
  lapseDays: number;
  /** Days the founder's choice of the next one waits, and days away before it passes by itself. */
  handOverDays: number;
  absentDays: number;
  /** Rating, in points. */
  points: {
    task: number;
    fish: Readonly<Partial<Record<RarityId, number>>>;
    boss: number;
    goal: number;
    /** The most one member adds in a week, from everything together. */
    aWeek: number;
  };
  /**
   * The bounty fish: open for `minutes`, once in every `everyHours`. The first
   * opens at midnight UTC on one day and an hour later on the next, so that
   * each hour of the day has its turn.
   */
  bounty: {
    everyHours: number;
    minutes: number;
    /** Days before the same fish comes again. */
    restDays: number;
    fish: readonly { id: string; points: number }[];
  };
  goals: readonly GuildGoal[];
  goal: {
    /** Days back a member counts as playing, and the fewest and the share of them that a goal is sized for. */
    activeDays: number;
    fewest: number;
    share: number;
    /** The share of `each` that a member must have done to take the prize, and the bait in it. */
    part: number;
    bait: { id: string; count: number };
  };
  gear: readonly GuildGear[];
  gifts: readonly GuildGift[];
  /** For gear, gifts and trophies: days in the guild. For gifts and trophies: points of one's own that month. */
  taking: { days: number; points: number };
  /** Titles for the points a player has earned over all months. */
  titles: readonly { id: string; words: string; points: number }[];
  boards: readonly GuildBoard[];
  /** Guilds given a trophy, and the first places of each finish. */
  trophies: readonly { finish: 'gold' | 'silver' | 'bronze' | 'painted'; to: number }[];
  /** How many of its best members the rating board counts. */
  counted: number;
  /** The clerk, among the townsfolk. */
  clerk: string;
  crest: {
    shapes: readonly { id: string; name: string }[];
    symbols: readonly { id: string; name: string }[];
    /** Two different ones make a crest. Add at the end only: a crest is kept by their places. */
    colors: readonly number[];
  };
  /** What a guild says of itself: words to choose from, never typed. */
  words: readonly { id: string; words: string }[];
  mostWords: number;
}
```

This is all of `GUILDS`, for this task and the next two:

```ts
// packages/content/src/guilds.ts
/** The ground of the square, as in `maps/rows.ts`. */
const LAWN = 0.95;

/**
 * Guilds: what one costs and grows to, how its rating is earned, and what
 * that opens. Times are UTC. A "month" is a calendar month: the word season
 * is the weather's.
 */
export const GUILDS: GuildRules = {
  found: { level: 50, coins: 50_000 },
  joinLevel: 10,
  restHours: 24,
  name: { shortest: 3, longest: 20 },
  tag: { shortest: 2, longest: 4 },
  renameDays: 30,
  keepNameDays: 90,
  officers: 5,
  removals: 5,
  sizes: [
    {
      places: 10,
      rating: 0,
      coins: 0,
      tanks: ['first-light', 'hearthside', 'breakwater', 'low-tide', 'net-loft'],
    },
    { places: 20, rating: 5_000, coins: 100_000, tanks: ['long-water', 'slow-water'] },
    { places: 30, rating: 20_000, coins: 500_000, tanks: ['great-basin'] },
    {
      places: 40,
      rating: 50_000,
      coins: 2_000_000,
      tanks: ['terrace', 'springwater', 'sundeck'],
    },
    {
      places: 50,
      rating: 100_000,
      coins: 6_000_000,
      tanks: ['west-tower', 'east-tower'],
    },
  ],
  fishEach: 3,
  requests: { waiting: 3, aDay: 10 },
  invites: { waiting: 20, aDay: 30 },
  lapseDays: 14,
  handOverDays: 7,
  absentDays: 30,
  points: {
    task: 100,
    fish: { epic: 5, legendary: 40, mythic: 250 },
    boss: 50,
    goal: 50,
    aWeek: 2_000,
  },
  bounty: {
    everyHours: 4,
    minutes: 60,
    restDays: 3,
    // By `pnpm bounty`: each brings 65 to 75 points to somebody who fishes for it the whole hour with
    // the Lamplighter Rod. Run it again when a fish, a rod or the odds change.
    fish: [
      { id: 'volute-seahorse', points: 25 },
      { id: 'moonscale-gar', points: 10 },
      { id: 'brass-gurnard', points: 20 },
      { id: 'bellback-turtle', points: 10 },
      { id: 'sunspoke', points: 5 },
      { id: 'sabrejaw-barracuda', points: 9 },
      { id: 'sailmaker-marlin', points: 8 },
      { id: 'wickfish', points: 20 },
      { id: 'vesper-nautilus', points: 35 },
      { id: 'dreambrow', points: 30 },
      { id: 'moonbell-opah', points: 35 },
    ],
  },
  goals: [
    {
      id: 'full-nets',
      name: 'Full Nets',
      words: 'Land {n} fish',
      counts: { of: 'fish' },
      each: 100,
    },
    {
      id: 'good-eye',
      name: 'Good Eye',
      words: 'Land {n} fish, Rare or better',
      counts: { of: 'rarity', from: 'rare' },
      each: 12,
    },
    {
      id: 'clean-hands',
      name: 'Clean Hands',
      words: 'Land {n} fish cleanly',
      counts: { of: 'clean' },
      each: 60,
    },
    {
      id: 'night-lines',
      name: 'Night Lines',
      words: 'Land {n} fish at night',
      counts: { of: 'time', time: 'night' },
      each: 40,
    },
    {
      id: 'dawn-patrol',
      name: 'Dawn Patrol',
      words: 'Land {n} fish at dawn',
      counts: { of: 'time', time: 'dawn' },
      each: 15,
    },
    {
      id: 'odd-ones',
      name: 'Odd Ones',
      words: 'Land {n} Shiny, Blessed or coated fish',
      counts: { of: 'special' },
      each: 10,
    },
    {
      id: 'big-and-small',
      name: 'Big and Small',
      words: 'Land {n} Giant or Tiny fish',
      counts: { of: 'size' },
      each: 5,
    },
    {
      id: 'shared-work',
      name: 'Shared Work',
      words: 'Finish {n} weekly tasks',
      counts: { of: 'tasks' },
      each: 3,
    },
  ],
  goal: {
    activeDays: 14,
    fewest: 3,
    share: 0.6,
    part: 0.2,
    bait: { id: 'salted-roe', count: 10 },
  },
  gear: [
    {
      id: 'pennant-float',
      kind: 'bobber',
      name: 'Pennant Float',
      description: "A cork float with a little flag in your guild's two colours.",
      rating: 1_000,
      price: 2_500,
    },
    {
      id: 'muster-lamp',
      kind: 'look',
      name: 'Muster Lamp',
      description: "A lamp on a pole for your back, its glass in your guild's colours.",
      rating: 5_000,
      price: 10_000,
    },
    {
      id: 'crest-flag',
      kind: 'flag',
      name: 'Crest Flag',
      description: "Your guild's crest, flown at the stern of every boat you own.",
      rating: 10_000,
      price: 25_000,
    },
    {
      id: 'manyhands-rod',
      kind: 'rod',
      name: 'Manyhands Rod',
      description: 'Every length was bound by a different hand, and it forgives all of yours.',
      rating: 20_000,
      price: 75_000,
    },
  ],
  gifts: [
    { id: 'crabs', rating: 1_000, bait: { id: 'peeler-crab', count: 20 } },
    { id: 'roe', rating: 4_000, bait: { id: 'salted-roe', count: 20 } },
    { id: 'first-relic', rating: 10_000, relics: 1 },
    { id: 'minnows', rating: 20_000, bait: { id: 'goldleaf-minnow', count: 20 } },
    { id: 'second-relic', rating: 40_000, relics: 1 },
    { id: 'cape', rating: 80_000, look: 'crest-cape', bait: { id: 'goldleaf-minnow', count: 40 } },
  ],
  taking: { days: 7, points: 100 },
  titles: [
    { id: 'guild:company', words: 'In Good Company', points: 1_000 },
    { id: 'guild:oar', words: 'Steady Oar', points: 10_000 },
    { id: 'guild:never-alone', words: 'Never Rows Alone', points: 50_000 },
    { id: 'guild:ten-hands', words: 'Worth Ten Hands', points: 200_000 },
  ],
  boards: [
    {
      id: 'rating',
      name: 'The Shared Oar',
      words: 'Rating this month',
      place: { area: 'lanternquay', x: 16.6, y: LAWN, z: -8.4, turn: 90, reach: 2 },
    },
    {
      id: 'catches',
      name: 'The Full Creel',
      words: 'Fish landed this month',
      place: { area: 'lanternquay', x: 19.2, y: LAWN, z: -8.4, turn: 90, reach: 2 },
    },
    {
      id: 'rarest',
      name: 'The Strange Fish',
      words: 'Rarest catch this month',
      place: { area: 'lanternquay', x: 16.6, y: LAWN, z: -13.4, turn: 90, reach: 2 },
    },
    {
      id: 'heaviest',
      name: 'The Heavy Line',
      words: 'Heaviest fish this month',
      place: { area: 'lanternquay', x: 19.2, y: LAWN, z: -13.4, turn: 90, reach: 2 },
    },
  ],
  trophies: [
    { finish: 'gold', to: 1 },
    { finish: 'silver', to: 3 },
    { finish: 'bronze', to: 10 },
    { finish: 'painted', to: 50 },
  ],
  counted: 20,
  clerk: 'ida',
  crest: {
    shapes: [
      { id: 'round', name: 'Round' },
      { id: 'shield', name: 'Shield' },
      { id: 'pennon', name: 'Pennon' },
      { id: 'diamond', name: 'Diamond' },
      { id: 'square', name: 'Square' },
      { id: 'scallop', name: 'Scallop' },
    ],
    symbols: [
      { id: 'fish', name: 'Fish' },
      { id: 'anchor', name: 'Anchor' },
      { id: 'lantern', name: 'Lantern' },
      { id: 'crab', name: 'Crab' },
      { id: 'star', name: 'Star' },
      { id: 'wave', name: 'Wave' },
      { id: 'gull', name: 'Gull' },
      { id: 'shell', name: 'Shell' },
      { id: 'hook', name: 'Hook' },
      { id: 'wheel', name: 'Wheel' },
      { id: 'boat', name: 'Boat' },
      { id: 'lighthouse', name: 'Lighthouse' },
      { id: 'crown', name: 'Crown' },
      { id: 'moon', name: 'Moon' },
      { id: 'sun', name: 'Sun' },
      { id: 'leaf', name: 'Leaf' },
      { id: 'turtle', name: 'Turtle' },
      { id: 'ray', name: 'Ray' },
      { id: 'octopus', name: 'Octopus' },
      { id: 'jellyfish', name: 'Jellyfish' },
      { id: 'bell', name: 'Bell' },
      { id: 'key', name: 'Key' },
      { id: 'feather', name: 'Feather' },
      { id: 'knot', name: 'Knot' },
    ],
    colors: [
      0xf2ece0, 0x26262e, 0xb5483a, 0xe0823a, 0xd8a838, 0x9cc24a, 0x2f7052, 0x2f8f8a, 0x8cc4e0,
      0x3f6fb5, 0x7a4f9a, 0xc86a8a,
    ],
  },
  words: [
    { id: 'relaxed', words: 'Relaxed' },
    { id: 'busy', words: 'Busy most days' },
    { id: 'new-welcome', words: 'New players welcome' },
    { id: 'book', words: 'Filling the book' },
    { id: 'bosses', words: 'Boss nights' },
    { id: 'statues', words: 'After the statues' },
    { id: 'hall', words: 'Hall keepers' },
    { id: 'swaps', words: 'Swaps and trades' },
    { id: 'sea', words: 'Out at sea' },
    { id: 'quiet', words: 'Few words' },
  ],
  mostWords: 3,
};
```

```ts
// packages/content/src/townsfolk.ts
/** For `townsfolk.ts`. */
export const IDA: Townsperson = {
  id: 'ida',
  name: 'Ida Fairlead',
  role: 'Guild clerk',
  area: 'lanternquay',
  // Between the four statues, looking out to the harbour road.
  x: 18,
  y: LAWN,
  z: -10.9,
  turn: 90,
  reach: 2.2,
  greeting: 'Looking for company?',
  lines: [
    'A guild is people who fish the better for knowing each other. I keep the books for all of them.',
    'Level 10 will do to join one. To start your own, come at level 50 with 50,000 coins.',
    'Great catches, weekly tasks and bosses add to the rating. Every month begins a clean page.',
    'The four statues wear the crests of last month. The crests change. The bronze is patient.',
    'One hour in every four, one fish counts for far more. Your guild page says which, and when.',
  ],
};
```

### Rules

```ts
// packages/shared/src/guild.ts
/** What each rank may do besides what every member may. */
export type GuildDuty =
  | 'crest'
  | 'rename'
  | 'ranks'
  | 'hand over'
  | 'joining'
  | 'invite'
  | 'answer'
  | 'remove'
  | 'arrange';
const DUTIES: Record<GuildRank, readonly GuildDuty[]> = {
  founder: [
    'crest',
    'rename',
    'ranks',
    'hand over',
    'joining',
    'invite',
    'answer',
    'remove',
    'arrange',
  ],
  officer: ['joining', 'invite', 'answer', 'remove', 'arrange'],
  member: [],
};
export const mayDo = (rank: GuildRank, duty: GuildDuty): boolean => DUTIES[rank].includes(duty);

/** Whether one member may put another out: only somebody of a lower rank. */
export const mayRemove = (rank: GuildRank, other: GuildRank): boolean =>
  mayDo(rank, 'remove') && other !== 'founder' && (rank === 'founder' || other === 'member');

/**
 * Who takes over from a founder who is gone: whoever they chose, once the days
 * of waiting are over (`chosen`); else the highest rank, then the longest there.
 */
export function heirOf<M extends { id: string; rank: GuildRank; since: number }>(
  members: readonly M[],
  chosen?: string,
): M | undefined {
  const order: GuildRank[] = ['officer', 'member'];
  const others = members
    .filter(({ rank }) => rank !== 'founder')
    .sort((a, b) => order.indexOf(a.rank) - order.indexOf(b.rank) || a.since - b.since);
  return others.find(({ id }) => id === chosen) ?? others[0];
}

/** A crest as it is kept and sent: shape, symbol, and the places of its two colours, such as 'round/fish/3/8'. */
export interface Crest {
  shape: string;
  symbol: string;
  field: number;
  mark: number;
}
export const crestText = ({ shape, symbol, field, mark }: Crest): string =>
  `${shape}/${symbol}/${field}/${mark}`;
export function readCrest(text: unknown, { crest }: GuildRules): Crest | undefined {
  if (typeof text !== 'string' || text.length > 40) return undefined;
  const [shape = '', symbol = '', field = '', mark = '', ...more] = text.split('/');
  if (more.length > 0 || !/^\d{1,2}$/.test(field) || !/^\d{1,2}$/.test(mark)) return undefined;
  const made: Crest = { shape, symbol, field: Number(field), mark: Number(mark) };
  const known =
    crest.shapes.some(({ id }) => id === shape) &&
    crest.symbols.some(({ id }) => id === symbol) &&
    made.field < crest.colors.length &&
    made.mark < crest.colors.length &&
    made.field !== made.mark;
  return known ? made : undefined;
}

/** A guild's name as it is compared: one name whatever the capitals and spaces. */
export const guildNameKey = (name: string): string => name.replaceAll(' ', '').toLowerCase();
/** The shape of a name and a tag. The words in them are the server's to check. */
export const guildNameFits = (name: string, { name: rules }: GuildRules): boolean =>
  name.length >= rules.shortest &&
  name.length <= rules.longest &&
  /^[A-Za-z]+( [A-Za-z]+)*$/.test(name);
export const guildTagFits = (tag: string, { tag: rules }: GuildRules): boolean =>
  tag.length >= rules.shortest && tag.length <= rules.longest && /^[A-Z]+$/.test(tag);
```

Whether the words in a name are fit to be seen is the server's to say, in `apps/server/src/auth/names.ts`: `checkGuildName` runs `checkName`'s filter over the name as it is and with its spaces taken out, so that one word cannot be hidden in two. `checkTag` looks the tag up in a list of its own. That list is written once by hand, of short forms of insults, hate groups, drugs and sex, and lives in a server file, since the page has no business holding it.

### Messages

All of the guild's, also those of 3.16 and 3.17:

```ts
// packages/shared/src/messages.ts
export type GuildRequest =
  | { type: 'look' }
  | { type: 'close' }
  /** Guilds that take members: those with room and life in them first, or by name or tag. */
  | { type: 'find'; words: string }
  | {
      type: 'found';
      name: string;
      tag: string;
      crest: string;
      words: string[];
      joining: GuildJoining;
    }
  /** Joins an open guild, or asks one that decides. */
  | { type: 'ask'; guildId: string }
  | { type: 'withdraw'; id: string }
  /** The player answers an invitation; an officer answers a request. */
  | { type: 'answer'; id: string; yes: boolean }
  | { type: 'invite'; playerId: string }
  | { type: 'inviteName'; name: string }
  | { type: 'remove'; ref: string }
  | { type: 'rank'; ref: string; rank: 'officer' | 'member' }
  | { type: 'handOver'; ref: string | null }
  | { type: 'leave' }
  | { type: 'rename'; name: string; tag: string }
  | { type: 'crest'; crest: string }
  | { type: 'joining'; joining: GuildJoining; words: string[] }
  | { type: 'pay'; coins: number }
  | { type: 'buy'; gearId: string }
  /** This month's or the last one's. */
  | { type: 'gift'; giftId: string; month: string }
  /** Of the week's goal: last week's first, if it still waits. */
  | { type: 'prize' }
  | { type: 'say'; text: string }
  | { type: 'reportLine'; lineId: number; reason: ReportReason }
  | { type: 'report'; guildId: string; reason: ReportReason }
  // The hall. A fish is named by its item id, which only its owner and the guild's officers are sent.
  | { type: 'put'; itemId: string; tankId: string }
  | { type: 'giveBack'; itemId: string }
  | { type: 'habitat'; tankId: string; habitatId: string }
  | {
      type: 'place';
      tankId: string;
      kind: 'plant' | 'ornament' | 'light';
      place: number;
      decorId: string;
    }
  | { type: 'buyDecor'; kind: 'habitat' | 'decor'; id: string }
  /** Whether others than members may come in. */
  | { type: 'doors'; open: boolean };

/**
 * - `level`, `coins`, `rating`, `days`: not enough of it yet. `rest`: left another guild by choice less than a day ago.
 * - `name`, `tag`: not the right letters. `rude`, `taken`: not this one. `renamed`: changed less than 30 days ago.
 * - `full`, `closed`, `gone`: no place, not taking anyone, or ended. `member`: in a guild already, or not in one.
 * - `rank`: not theirs to do. `waiting`, `day`: too many asks. `points`: too few of one's own this month.
 * - `each`: three fish there already. `size`: no such tank yet. `owned`: they have that gear.
 * - `away`: not where that is done. `trading`: finish the trade first.
 */
export type GuildProblem =
  | 'level'
  | 'coins'
  | 'rating'
  | 'days'
  | 'points'
  | 'rest'
  | 'name'
  | 'tag'
  | 'rude'
  | 'taken'
  | 'renamed'
  | 'full'
  | 'closed'
  | 'gone'
  | 'member'
  | 'rank'
  | 'waiting'
  | 'day'
  | 'self'
  | 'owned'
  | 'each'
  | 'size'
  | 'away'
  | 'trading'
  | 'unknown'
  | 'unsaved';

/** How a guild looks to anybody. */
export interface GuildCard {
  id: string;
  name: string;
  tag: string;
  crest: string;
  words: string[];
  joining: GuildJoining;
  members: number;
  places: number;
  /** This month's rating. */
  rating: number;
}

export interface GuildMemberView {
  ref: string;
  name: string;
  rank: GuildRank;
  here: boolean;
  online: boolean;
  /** Points this month. Sent for the first ten, and for oneself. */
  points?: number;
}

export interface GuildView extends GuildCard {
  rank: GuildRank;
  roll: GuildMemberView[];
  best: number;
  purse: number;
  /** This player's points: this month, and what they may still earn this week. */
  mine: { points: number; left: number };
  goal: { id: string; target: number; done: number; mine: number };
  /** Prizes that wait: last week's, this week's. */
  prizes: number;
  /** This month and the last: the guild's rating, this player's points, and the gifts they took. */
  gifts: { month: string; rating: number; mine: number; taken: string[] }[];
  /** Whom the founder chose, and when it is theirs. */
  heir?: { name: string; at: number };
  /** For the founder: who would lead if they left now. */
  successor?: string;
  /** For officers and the founder. */
  asks: { id: string; name: string; kind: 'request' | 'invite' }[];
  news: GuildNews[];
}

/** Each a kind and what fills it in: the page makes the words. */
export type GuildNews = { at: number; name?: string } & (
  | { kind: 'joined' | 'left' | 'founder' | 'grew' | 'goal' | 'crest' }
  | { kind: 'fish'; fish: { fishId: string; grams: number } & FishVariant }
  | { kind: 'place'; board: GuildBoardId; place: number; month: string }
);

export type GuildMessage =
  | {
      type: 'guild';
      guild: GuildView | null;
      invites: { id: string; guild: GuildCard; from: string }[];
    }
  /** The answer to 'find'. */
  | { type: 'list'; guilds: GuildCard[] }
  | { type: 'line'; line: { id: number; name: string; text: string } }
  | { type: 'invited'; id: string; guild: GuildCard; from: string }
  | { type: 'news'; news: GuildNews }
  | { type: 'done'; what: GuildRequest['type'] }
  | { type: 'refused'; problem: GuildProblem };
```

### Database

```ts
// apps/server/src/db/schema.ts
export const guilds = pgTable(
  'guilds',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    name: text('name').notNull(),
    /** The name without spaces or capitals: no two guilds have the same. */
    nameKey: text('name_key').notNull(),
    tag: text('tag').notNull(),
    /** Such as 'shield/crab/3/1' (`crestText`). */
    crest: text('crest').notNull(),
    /** Ids of words from the list. */
    words: text('words').array().notNull().default(sql`'{}'::text[]`),
    /** 'open', 'request' or 'closed'. */
    joining: text('joining').notNull().default('request'),
    /** Whether others than members may look at its hall. */
    hallOpen: boolean('hall_open').notNull().default(true),
    places: smallint('places').notNull().default(10),
    /** Coins paid in toward the next size. They never come out. */
    purse: bigint('purse', { mode: 'number' }).notNull().default(0),
    /** The best rating of any month: what sizes and gear ask for. */
    best: integer('best').notNull().default(0),
    /** Who the founder has chosen to take over, and from when. */
    heirId: uuid('heir_id').references(() => players.id, { onDelete: 'set null' }),
    heirAt: when('heir_at'),
    renamedAt: when('renamed_at'),
    /** Set when its last member leaves. The row stays, for the months it stands in. */
    endedAt: when('ended_at'),
    createdAt: created(),
  },
  (table) => [
    uniqueIndex('guilds_name').on(table.nameKey).where(sql`${table.endedAt} is null`),
    uniqueIndex('guilds_tag').on(table.tag).where(sql`${table.endedAt} is null`),
    check('guilds_purse_not_negative', sql`${table.purse} >= 0`),
    check('guilds_joining', sql`${table.joining} in ('open', 'request', 'closed')`),
  ],
);

/** Who is in which guild. A player is in one at most, so they are the key. */
export const guildMembers = pgTable(
  'guild_members',
  {
    playerId: player('player_id').primaryKey(),
    guildId: uuid('guild_id')
      .notNull()
      .references(() => guilds.id, { onDelete: 'cascade' }),
    rank: text('rank').notNull().default('member'),
    joinedAt: when('joined_at').notNull().defaultNow(),
  },
  (table) => [
    index('guild_members_guild').on(table.guildId),
    uniqueIndex('guild_members_founder').on(table.guildId).where(sql`${table.rank} = 'founder'`),
    check('guild_members_rank', sql`${table.rank} in ('founder', 'officer', 'member')`),
  ],
);

/** Players who ask to join, and those invited. */
export const guildAsks = pgTable(
  'guild_asks',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    guildId: uuid('guild_id')
      .notNull()
      .references(() => guilds.id, { onDelete: 'cascade' }),
    playerId: player('player_id'),
    /** 'request' from the player, or 'invite' from the guild. */
    kind: text('kind').notNull(),
    /** For an invitation, who sent it. */
    byId: uuid('by_id').references(() => players.id, { onDelete: 'cascade' }),
    createdAt: created(),
  },
  (table) => [
    unique('guild_asks_once').on(table.guildId, table.playerId, table.kind),
    index('guild_asks_player').on(table.playerId),
  ],
);

/** The last things that happened in a guild, for its page. Never what somebody typed. */
export const guildNews = pgTable(
  'guild_news',
  {
    id: bigint('id', { mode: 'number' }).primaryKey().generatedAlwaysAsIdentity(),
    guildId: uuid('guild_id')
      .notNull()
      .references(() => guilds.id, { onDelete: 'cascade' }),
    kind: text('kind').notNull(),
    playerId: uuid('player_id').references(() => players.id, { onDelete: 'set null' }),
    about: jsonb('about'),
    createdAt: created(),
  },
  (table) => [index('guild_news_guild').on(table.guildId, table.id)],
);
```

What the constraints hold by themselves: a player is in one guild at most, a guild has one founder at most, no two living guilds have one name or tag, nobody asks the same guild twice, and the purse never falls below nothing. Only the number of places needs the lock on the guild's row.

```ts
// apps/server/src/db/guilds.ts
/** What a new guild is made with. */
export interface NewGuild {
  name: string;
  nameKey: string;
  tag: string;
  crest: string;
  words: string[];
  joining: GuildJoining;
}

/** Makes a guild with its founder in it, and takes the price. A name or tag in use is refused by its index (23505). */
export async function foundGuild(
  db: Database,
  seat: SeatKey,
  made: NewGuild,
  rules: GuildRules,
): Promise<string> {
  return moving(db, [seat], async (tx) => {
    await isFree(tx, seat.playerId, rules.restHours);
    const kept = await tx.$count(
      guilds,
      and(
        or(eq(guilds.nameKey, made.nameKey), eq(guilds.tag, made.tag)),
        sql`${guilds.endedAt} > now() - make_interval(days => ${rules.keepNameDays})`,
      ),
    );
    if (kept > 0) throw new Refused('taken');
    const [guild] = await tx.insert(guilds).values(made).returning({ id: guilds.id });
    if (!guild) throw new Error('A new guild must have a row');
    await tx
      .insert(guildMembers)
      .values({ playerId: seat.playerId, guildId: guild.id, rank: 'founder' });
    await tx.delete(guildAsks).where(eq(guildAsks.playerId, seat.playerId));
    await coinsChange(tx, seat.playerId, -rules.found.coins, 'guild founded');
    return guild.id;
  });
}

/**
 * Puts a player into a guild, if there is a place. The guild's row is the
 * lock for its size. `ask` is the request or invitation this answers, which
 * must still be there; without one the guild must be open.
 */
export async function joinGuild(
  db: Database,
  who: { playerId: string; key?: string },
  guildId: string,
  rules: GuildRules,
  ask?: string,
): Promise<void> {
  const { playerId } = who;
  await moving(db, [who], async (tx) => {
    const [guild] = await tx
      .select({ places: guilds.places, joining: guilds.joining })
      .from(guilds)
      .where(and(eq(guilds.id, guildId), isNull(guilds.endedAt)))
      .for('update');
    if (!guild) throw new Refused('gone');
    if (!ask && guild.joining !== 'open') throw new Refused('closed');
    if ((await tx.$count(guildMembers, eq(guildMembers.guildId, guildId))) >= guild.places) {
      throw new Refused('full');
    }
    await isFree(tx, playerId, rules.restHours);
    // Whatever else they asked for, or were asked, is answered by this.
    const answered = await tx
      .delete(guildAsks)
      .where(eq(guildAsks.playerId, playerId))
      .returning({ id: guildAsks.id, guildId: guildAsks.guildId });
    if (ask && !answered.some((row) => row.id === ask && row.guildId === guildId)) {
      throw new Refused('gone');
    }
    // The player is the key of the table: somebody in a guild already is refused (23505).
    await tx.insert(guildMembers).values({ playerId, guildId });
    await tx.insert(guildNews).values({ guildId, kind: 'joined', playerId });
  });
}

/** Whether they left their last guild long enough ago. Somebody who was put out need not wait. */
async function isFree(tx: Transaction, playerId: string, restHours: number): Promise<void> {
  const resting = await tx.$count(
    players,
    and(
      eq(players.id, playerId),
      sql`${players.guildLeftAt} > now() - make_interval(hours => ${restHours})`,
    ),
  );
  if (resting > 0) throw new Refused('rest');
}

/**
 * Out of a guild: by choice, or put out by `by`, somebody of a higher rank.
 * The player's fish come back to their bag, whatever its size.
 */
export async function leaveGuild(
  db: Database,
  who: { playerId: string; key?: string },
  guildId: string,
  by?: SeatKey & { aDay: number; month: string },
): Promise<{ ended: boolean; founder?: string }> {
  const { playerId } = who;
  return moving(db, by ? [who, by] : [who], async (tx) => {
    await tx.select({ id: guilds.id }).from(guilds).where(eq(guilds.id, guildId)).for('update');
    if (by) await mayPutOut(tx, playerId, guildId, by);
    const [gone] = await tx
      .delete(guildMembers)
      .where(and(eq(guildMembers.playerId, playerId), eq(guildMembers.guildId, guildId)))
      .returning({ rank: guildMembers.rank });
    if (!gone) throw new Refused('member');
    await tx
      .update(items)
      .set({ guildId: null, tankId: null })
      .where(and(eq(items.playerId, playerId), eq(items.guildId, guildId)));
    if (!by) {
      await tx.update(players).set({ guildLeftAt: sql`now()` }).where(eq(players.id, playerId));
    }
    // The page says 'left' of both: who put whom out is for the server to know.
    await tx
      .insert(guildNews)
      .values({ guildId, kind: 'left', playerId, about: by ? { by: by.playerId } : null });
    if (gone.rank !== 'founder') return { ended: false };
    // As `heirOf`: whoever the founder chose, but only once the days of waiting are over. Else somebody
    // with a stolen account could choose, leave, and have given the guild away in a minute.
    const chosen = sql`(select heir_id from guilds where id = ${guildId} and heir_at <= now())`;
    const [heir] = await tx
      .update(guildMembers)
      .set({ rank: 'founder' })
      .where(
        eq(
          guildMembers.playerId,
          sql`(select player_id from guild_members where guild_id = ${guildId}
            order by (player_id = ${chosen}) is true desc, rank = 'officer' desc, joined_at, player_id
            limit 1)`,
        ),
      )
      .returning({ playerId: guildMembers.playerId });
    if (heir) {
      await tx.update(guilds).set({ heirId: null, heirAt: null }).where(eq(guilds.id, guildId));
      return { ended: false, founder: heir.playerId };
    }
    await tx.update(guilds).set({ endedAt: sql`now()` }).where(eq(guilds.id, guildId));
    return { ended: true };
  });
}

/** Whether `by` may put a member out now: by rank as the database has it, and by the day's limit. */
async function mayPutOut(
  tx: Transaction,
  playerId: string,
  guildId: string,
  by: { playerId: string; aDay: number; month: string },
): Promise<void> {
  const ranks = await tx
    .select({ id: guildMembers.playerId, rank: guildMembers.rank })
    .from(guildMembers)
    .where(
      and(
        eq(guildMembers.guildId, guildId),
        inArray(guildMembers.playerId, [playerId, by.playerId]),
      ),
    );
  const rankOf = (id: string) => ranks.find((row) => row.id === id)?.rank as GuildRank | undefined;
  const [theirs, mine] = [rankOf(playerId), rankOf(by.playerId)];
  if (!theirs || !mine || !mayRemove(mine, theirs)) throw new Refused('rank');
  if (mine !== 'founder') {
    const today = await tx.$count(
      guildNews,
      and(
        eq(guildNews.guildId, guildId),
        eq(guildNews.kind, 'left'),
        sql`${guildNews.about} ->> 'by' = ${by.playerId}`,
        sql`${guildNews.createdAt} > now() - interval '1 day'`,
      ),
    );
    if (today >= by.aDay) throw new Refused('day');
  }
  // In the last week of a month they still get its trophies (`closeMonth`).
  await tx
    .update(guildScores)
    .set({ putOutAt: sql`now()` })
    .where(
      and(
        eq(guildScores.guildId, guildId),
        eq(guildScores.playerId, playerId),
        eq(guildScores.month, by.month),
      ),
    );
}
```

`coinsChange` is the function that `PlayerStore.ts` has today, exported. What stops each of them, with nothing changed:

| Write | Locks, in order | What can stop it |
| --- | --- | --- |
| `foundGuild` | The player | In a guild already, or the name or tag is in use: 23505. Kept from a guild that ended: `taken`. Left one by choice within the day: `rest`. Too few coins |
| `joinGuild` | The player, the guild | Ended, or the ask is gone: `gone`. Not open and no ask: `closed`. `full`, `rest` (left another by choice within the day), 23505 |
| `leaveGuild` | The player (and whoever puts them out), the guild | Not in it: `member`. The rank as the database has it at that moment: `rank`. Five today: `day` |

After each, the room publishes `changed` for the guild and `guild` for the player it was about. Every room with a member reads the guild again and sets `tag` and `crest` on the players it shows.

### What the room checks

| Request | Checks | Then |
| --- | --- | --- |
| `look`, `find` | One search a second, at most 20 letters | `guild`, `list` |
| `found` | At the clerk, no trade. `level`, `member`, `coins`. The shape of name and tag (`name`, `tag`), the filter (`rude`). A crest and phrases the game data has (`unknown`) | `foundGuild` |
| `ask` | `level`, `member`. Under 3 waiting (`waiting`), under 10 today (`day`) | Open: `joinGuild`. By request: a row in `guild_asks`, and a nudge to the guild. Closed: `closed` |
| `withdraw`, `answer` to an invitation | The row is this player's | Deleted, or `joinGuild` with it |
| `answer` to a request | `answer` for their rank (`rank`) | `joinGuild` with it and without a key, because the player may be anywhere; or the row is deleted and nobody is told |
| `invite`, `inviteName` | `invite` for their rank. Under 20 waiting, under 30 today. **Without a word: the other exists, is at level 10, in no guild, not blocked either way, their setting lets this player** | A row and a nudge. The answer is always `done` |
| `remove` | `mayRemove` | `leaveGuild` with `by` |
| `rank` | `ranks` for their rank. Under 5 officers | Written, under the guild's lock |
| `handOver` | The founder. The other has been a member for 7 days | `heir_id`, and `heir_at` in 7 days. `null` takes it back |
| `leave` | In a guild, no trade | `leaveGuild` |
| `rename` | The founder, 30 days since the last (`renamed`), and as for `found` | Written; 23505 is `taken` |
| `crest`, `joining` | Their rank, and the game data has it | Written |
| `say` | In a guild. The chat's filter and limits | Published to the guild. Each process keeps the last 5 minutes in a `ChatLog` for that guild, so that a report has the lines around |
| `reportLine`, `report` | Under 10 reports an hour | A row in `reports`; for a guild with its name, tag and crest as they were |

A founder who has gone is replaced when somebody opens the guild's page, and once a day for all guilds by `serve.ts`: both ask the same function, which takes the guild's lock and looks again.

Deleting an account (5.11) must call `leaveGuild` first, or the guild would be left without a founder. The daily look in `audit.ts` finds it if that is forgotten.

**A bad name.** `pnpm guild <tag> reset` gives the guild a plain name such as "Guild Kavo" and a plain tag, and lets the founder choose again after 30 days. It moves to the moderation screen with task 4.2.

### Files

| File | Change |
| --- | --- |
| `packages/content/src/guilds.ts` | New |
| `packages/content/src/validate.ts` | `checkGuilds`: ids once and well formed; names within the limits there; sizes, gifts, gear, trophies and titles rising; every tank of `AQUARIUM` in one size, no room before the one it is reached from, at least two places for fish a member; bounty fish that exist, at least three times as many as its days of rest; `everyHours` a number that divides 24 and `minutes` at most 60, or the hours would not all have their turn; goals whose text with {n} fits in 46 letters; every bait, look and board known; colours that differ |
| `packages/content/src/townsfolk.ts`, `maps/lanternquayIsland.ts` | Ida, her desk, the square |
| `packages/content/src/levels.ts` | Level 10: joining a guild. Level 50: making one |
| `packages/shared/src/guild.ts`, `messages.ts` | New; the channel and its reader |
| `apps/server/src/db/guilds.ts` | New: the writes above and the reads for the views |
| `apps/server/src/room/Guilds.ts` | New: the channel, and one entry for each guild with a member in the room, kept as `Halls` keeps halls |
| `apps/server/src/room/IslandState.ts` | `tag` and `crest` on a player |
| `apps/server/src/chat/ChatLog.ts` | One for the sea and one for each guild; the limiter handed in, since they share it |
| `apps/server/src/auth/names.ts` | `checkGuildName`, `checkTag` |
| `apps/client/src/ui/GuildPage.ts`, `CrestMaker.ts`, `crests.ts` | New: the tab, the maker, the pictures |
| `apps/client/src/ui/ChatPanel.ts`, `apps/client/src/online/OtherPlayers.ts` | The second tab; the tag before a name |

### Tests that must exist

- Two at once for the last place: one gets in. One player into two guilds at once: into one.
- Founding with too few coins, a name in use, a name kept from a guild that ended: no guild, no coins gone.
- A request taken back while an officer says yes: not a member.
- An officer who lost their rank a moment ago puts somebody out: refused.
- The founder leaves, is away 30 days, hands over and takes it back, deletes their account: always exactly one founder.
- Who that is: the one chosen 7 days ago or more, though an officer is there; the officer, if the choice is a day younger or the one chosen has left. The page named the same player beforehand.
- Whoever left by choice waits a day before the next guild. Whoever was put out does not.
- Names: spaces and capitals make no second name; a rude word in two halves; every tag on the list; staff words.
- Guild chat reaches members in two rooms, not the blocked, not somebody who left a second ago. A report from the other room has the lines around.
- An invitation answers `done` for a name that does not exist, one that has blocked the player and one that lets nobody invite.
- No message holds another member's points outside the first ten, or a database id.

### Models and pictures

| What | What it looks like |
| --- | --- |
| Ida Fairlead | A tall woman of about sixty in a slate blue coat with a brass chain of office, grey hair in a knot with two pens through it, round glasses. A body and a head of her own, as the other townsfolk have |
| Her desk | A standing desk of dark oak with a sloped top, an open ledger with a red ribbon, an inkwell and a small hanging lamp that lights at night |
| The square | Pale flagstones in the pattern of the market lane, 4.5 m by 11.5 m, open to the harbour lane on the east |
| Six crest shapes | 16 by 16 pixels: a circle, a shield, a pennon with a forked end, a diamond, a square with cut corners, a scallop shell |
| Twenty-four symbols | Each at 11 by 11 pixels for the interface and drawn again at 7 by 7 for the world. One colour. As their names say; the star has five points, the sun eight short straight rays, the wheel is a ship's wheel with handles. No crosses, eagles, skulls, hands, bolts or weapons, so that no choice of colours makes a sign of hate out of one |

### Economy

Each guild takes 50,000 coins out of the game when it is made. Nothing comes in.

## 3.16 The guild's month: rating, goals, bounty, statues, gear

### What the player does and sees

**Rating** is one number on the guild's page. It goes up while its members play as they always do, and a small line under the catch card says so: "+40 for Reedfolk". It is the sum over the members the guild has **now**, for this calendar month in UTC. Whoever leaves takes their points along, and whoever comes back within the month brings them back.

**What a mark opens.** The page shows the next mark and what it brings. Places and gear ask for the best month the guild ever had, so a quiet month closes nothing. Gifts ask for the month itself.

**The bounty.** One fish a day counts for much more, for one hour in every four. The first hour moves on by one each day: 0:00, 4:00, 8:00 and so on in UTC on one day, 1:00, 5:00, 9:00 on the next. So within any four days every hour of the day has its turn, and somebody who always plays from five to eight meets it too. The page shows it in the player's own time, with today's and tomorrow's fish, and "Open for 23 more minutes" or "Opens at 20:00". A fish the player has not caught yet is the dark shape that it is in their book, with "An Epic fish of Coral Steps you have not met". Nobody is called to it by a notice, and missing one costs nothing, because the weekly limit can be reached without.

**The week's goal** is the same for all guilds from Monday 0:00 UTC, and sized by how many of the guild's members have played lately. Every member adds to it by playing. When it is reached, each member who did a fifth of a usual share presses Take for ten Salted Roe and 50 points. It waits until the end of the week after.

**The statues.** Four bronze figures stand on the square, one for each board. The plate on each wears the crest of last month's winner, for everybody to see. Whoever comes near reads a line over the statue: "The Full Creel. December: Reedfolk [REED], 18,204 fish". The line of the Strange Fish names the fish and gives no number: "Reedfolk [REED], Shiny Glass Dreambrow". Pressing a statue opens its board, this month's and last month's.

**The end of a month:**

| When, in UTC | What happens |
| --- | --- |
| The 1st, 0:00 | The new month begins at once, with everybody at nothing. There is no pause |
| The 1st, all day | The boards of the month before say "Being checked". The owner can look at who stands on top. A member who leaves today still takes their points away |
| The 2nd, 0:00 | The results are written, once and for good. The statues change. Each member of the first 50 guilds on each board finds a trophy among their tank decorations |

A **trophy** is a small copy of the statue in gold, silver, bronze or painted wood, for the player's own aquarium. Its sign reads "The Shared Oar, 3rd place, January 2027, Reedfolk." Looks only, never sold, never traded, and nothing else comes with it.

### Where points come from

| What a member does | Points | Status |
| --- | --- | --- |
| Finishes a task of the weekly pool (3.12) | 100, so up to 900 a week | Decided that it counts; the number Proposed |
| Lands an Epic, a Legendary, a Mythic | 5, 40, 250 | The same |
| Helps to beat a boss | 50 each time | The same |
| Takes the prize of the week's goal | 50 | Proposed |
| Lands the bounty fish in its hour | 5 to 35 more, by how hard it is to find | Decided that it is worth many times; the numbers Proposed |
| At most, from everything together | 2,000 a week | Proposed |

Only fish off the player's own rod count, a second one from an enchant too. Fish from traps, nets and trades bring nothing.

A member who plays 3 hours a week and does four tasks brings about 600 points a week. One who plays 10 hours, does all nine, sees three bosses, takes the prize and fishes through two bounty hours with a Reefheart Rod brings about 1,750. The limit is there so that nobody can carry a guild by never sleeping, and so that a script gains little.

| Guild | About, in a month |
| --- | --- |
| Five friends, two of them keen | 23,000 |
| Ten members, three keen, two who have stopped | 36,000 |
| Twenty, six keen, six stopped | 66,000 |
| Forty, ten keen, fifteen stopped | 115,000 |

### What it opens

| Size | Best month | Coins the members pay together | Tanks of the hall that open | Room for fish |
| --- | --- | --- | --- | --- |
| 10 | 0 | 0 | The Lamplit Room and the Harbour Wing | 36 |
| 20 | 5,000 | 100,000 | The Long Gallery | 56 |
| 30 | 20,000 | 500,000 | The Great Hall, with the Great Basin | 68 |
| 40 | 50,000 | 2,000,000 | The Reef Wing | 98 |
| 50 | 100,000 | 6,000,000 | The two towers of the Great Hall | 122 |

Any member can pay in, in any amount, once the rating is there. The page shows what is still missing, never who paid. Coins that are paid in never come out.

| Gear, at the clerk | Best month | Price | What it is |
| --- | --- | --- | --- |
| Pennant Float, a bobber | 1,000 | 2,500 | Looks only |
| Muster Lamp, for the back | 5,000 | 10,000 | Looks only |
| Crest Flag, for every boat one owns | 10,000 | 25,000 | Looks only. See question 4 |
| Manyhands Rod | 20,000 | 75,000 | A steady rod with good luck. See "The rod" |

Buying asks for 7 days in the guild. All of it is kept after leaving, and wears the colours of the guild one is in, or cream and navy.

| Gift, once for each member | The month's rating | What is in it |
| --- | --- | --- |
| 1 | 1,000 | 20 Peeler Crab |
| 2 | 4,000 | 20 Salted Roe |
| 3 | 10,000 | A Clay Relic (3.9) |
| 4 | 20,000 | 20 Goldleaf Minnow |
| 5 | 40,000 | A Clay Relic |
| 6 | 80,000 | The Crest Cape, a back piece. Whoever has it gets 40 Goldleaf Minnow |

A gift asks for 7 days in the guild and 100 points of one's own that month, which is one task. It waits until the end of the month after. The first two are within reach of three friends, and the fourth of five.

| Title, for points of one's own over all months | Points |
| --- | --- |
| In Good Company | 1,000 |
| Steady Oar | 10,000 |
| Never Rows Alone | 50,000 |
| Worth Ten Hands | 200,000 |

| Statue | Counts, over the members of now | Of two the same |
| --- | --- | --- |
| The Shared Oar | The points of the best 20 members | The older guild |
| The Full Creel | Fish landed by all | The older guild |
| The Strange Fish | The rarest single catch, by rarity, coat, Shiny and Blessed. Shown as the fish itself, never as a number, which would tell the secret odds | The earlier catch |
| The Heavy Line | The heaviest single fish | The earlier catch |

Places 1, 2 to 3, 4 to 10 and 11 to 50 get gold, silver, bronze and painted trophies. They go to members who joined 7 days ago or more and brought 100 points that month, and to those put out in its last week, so that nobody is put out to be kept from one. A member who is limited on that day (3.19) gets the trophy too, since a limit can be a mistake.

A board can show less than the guild's own page: only its best 20 members count there, and nobody who is limited.

Status: the four statues, the dated trophies for the first 50, the four things to buy, gifts at marks and the bounty of one hour in four are **Decided**. Every number, the weekly limit, "best month" and "the best 20" are Proposed.

### The bounty fish

| Fish | Rarity, where | Points each | Points in the hour, with the Lamplighter or the Reefheart |
| --- | --- | --- | --- |
| Volute Seahorse | Rare, Coral Steps | 25 | 72 or 128 |
| Moonscale Gar | Rare, Lanternquay | 10 | 72 or 117 |
| Brass Gurnard | Rare, Lanternquay | 20 | 73 or 122 |
| Bellback Turtle | Rare, Lanternquay | 10 | 73 or 119 |
| Sunspoke | Rare, Coral Steps | 5 | 70 or 111 |
| Sabrejaw Barracuda | Rare, Open Sea | 9 | 70 or 111 |
| Sailmaker Marlin | Rare, Open Sea | 8 | 70 or 114 |
| Wickfish | Epic, Lanternquay | 20 | 65 or 106 |
| Vesper Nautilus | Epic, Lanternquay | 35 | 73 or 123 |
| Dreambrow | Epic, Coral Steps | 30 | 70 or 115 |
| Moonbell Opah | Epic, Open Sea | 35 | 74 or 126 |

The points are set so that every day's bounty is worth the same: 65 to 75 in the hour with the Lamplighter Rod, for somebody who spends all of it in the fish's best water. The last column comes from a new tool, `pnpm bounty`. It takes the game's own odds over the real length of dawn, day, dusk and night (3, 10, 3 and 8 of 24 hours), every weather as often as it comes and the four seasons alike, with the casts an hour of each water and the stand-in player of `pnpm pacing` at the reel. In its worst season a fish still brings at least 83% of its number, so none of them needs one season. A new area adds two or three, with points from the same tool.

```js
// tools/balance/bounty.mjs, run by `pnpm bounty`
const CASTS = Number(process.env.CASTS ?? 3_000);
const steady = PLAYERS.find(({ name }) => name === 'steady');

/** How likely a cast into one water is to hook a fish, over every hour, weather and season. */
function chanceOf(fish, water, rod, seasons = SEASONS) {
  let sum = 0;
  for (const { id: time } of DAY_PARTS) {
    const skies = SKIES[HALF_OF[time]];
    for (const weather of new Set(skies)) {
      const share = skies.filter((one) => one === weather).length / skies.length;
      const stats = loadoutStats(rod.stats, NOTHING, time, weatherKind(CONTENT.weather, weather));
      for (const season of seasons) {
        const now = { area: fish.area, habitat: water.id, time, weather, season, rod: stats };
        const hooked = catchTable(CONTENT, now).find((one) => one.fish.id === fish.id);
        sum += ((hoursIn(time) / 24) * share * (hooked?.chance ?? 0)) / seasons.length;
      }
    }
  }
  return sum;
}

/** Casts in an hour in one water. Many fish need the same few, so each is played once. */
const played = new Map();
function castsAnHour(area, water, rod) {
  const key = `${area.id} ${water.id} ${rod.id}`;
  if (!played.has(key)) {
    const { fresh, hours } = play(area, rod, CASTS, NOTHING, 1, [water], 100);
    played.set(key, 3600 / (fresh.busy / hours + OTHER_SECONDS));
  }
  return played.get(key);
}

const rows = GUILDS.bounty.fish.map(({ id, points }) => {
  const fish = FISH.find((one) => one.id === id);
  const area = AREAS.find((one) => one.id === fish.area);
  const row = { fish: fish.name, rarity: fish.rarity, area: area.name, points };
  for (const rodId of ['quayside-rod', 'lamplighter-rod', 'reefheart-rod']) {
    const rod = RODS.find((one) => one.id === rodId);
    const { landed } = reelStats(id, rod, steady.reactionSteps);
    const waters = area.habitats
      .map((water) => ({ water, chance: chanceOf(fish, water, rod) }))
      .filter(({ chance }) => chance > 0)
      .map((one) => ({ ...one, n: one.chance * castsAnHour(area, one.water, rod) * landed }))
      .sort((a, b) => b.n - a.n);
    const [best] = waters;
    if (!best) continue;
    row[rod.name] = Math.round(best.n * points);
    if (rodId !== 'lamplighter-rod') continue;
    const each = SEASONS.map((season) => chanceOf(fish, best.water, rod, [season]) / best.chance);
    row['caught in the hour'] = best.n.toFixed(1);
    row['worst season'] = `${Math.round(100 * Math.min(...each))}%`;
  }
  return row;
});
console.table(rows);
```

Fish return after eleven days on average and never within three.

### The week's goal

| Goal | A usual share | Own part for the prize | For 3 who play | For 10 | For 20 | For 50 |
| --- | --- | --- | --- | --- | --- | --- |
| Full Nets: land fish | 100 | 20 | 180 | 600 | 1,200 | 3,000 |
| Good Eye: Rare or better | 12 | 3 | 25 | 75 | 145 | 360 |
| Clean Hands: landed cleanly | 60 | 12 | 110 | 360 | 720 | 1,800 |
| Night Lines: at night | 40 | 8 | 75 | 240 | 480 | 1,200 |
| Dawn Patrol: at dawn | 15 | 3 | 30 | 90 | 180 | 450 |
| Odd Ones: Shiny, Blessed or coated | 10 | 2 | 20 | 60 | 120 | 300 |
| Big and Small: Giant or Tiny | 5 | 1 | 10 | 30 | 60 | 150 |
| Shared Work: weekly tasks | 3 | 1 | 10 | 20 | 40 | 90 |

The size is six tenths of a usual share for each member who played in the last 14 days, and at least for three. It is fixed when somebody first adds to it that week, so that taking in members cannot move it.

### The rod

Your bible says the guild rod "is a match for others of its price, never better". Measured with `pnpm pacing`'s own rules, for a player who uses it all the time:

| Rod | Price | Coins and XP an hour at sea | On Coral Steps | At Lanternquay |
| --- | --- | --- | --- | --- |
| Reefheart | 30,000 | 7,150 and 7,193 | 5,845 and 7,642 | 6,236 and 6,623 |
| Manyhands | 75,000 | 7,447 and 9,068 | 6,124 and 9,995 | 6,430 and 8,177 |

Both rows come from one run, and the Reefheart's is the row of the design bible. That is 3 to 5% more coins and 23 to 31% more XP than a rod of less than half the price. **Once the Fen's 75,000-coin rod exists (3.3), run `pnpm pacing` with both: the Manyhands must be at or under it in every area.** If it is not, lower its luck first.

### Data

The numbers are in `GUILDS` (3.15). Besides:

```ts
// packages/content/src/rods.ts. 'guild' joins ROD_PATHS, and a rod of that path is priced in GUILDS.gear
/** For `rods.ts`. Its `path` is new: 'guild'. Sold only by the clerk, for the price in `GUILDS.gear`. */
export const MANYHANDS: Omit<Rod, 'path'> & { path: 'guild'; worth: number } = {
  id: 'manyhands-rod',
  name: 'Manyhands Rod',
  description: 'Every length was bound by a different hand, and it forgives all of yours.',
  path: 'guild',
  soldIn: null,
  price: 0,
  // What the altar's fee goes by (task 3.9), as for every rod that no shop sells.
  worth: 75_000,
  level: 40,
  stats: { lure: 60, luck: 62, control: 30, calm: 30, strength: 4_000 },
};

// packages/content/src/types.ts, one more kind in `Earn`
  /** From a guild: bought from the clerk, a gift or a trophy. `thing` is its own id. */
  | { by: 'guild'; thing: string };

// packages/content/src/bobbers.ts
  {
    id: 'pennant-float',
    name: 'Pennant Float',
    soldIn: null,
    price: 0,
    earn: { by: 'guild', thing: 'pennant-float' },
  },

// packages/content/src/looks.ts, in `back`
  { id: 'muster-lamp', name: 'Muster Lamp', earn: { by: 'guild', thing: 'muster-lamp' } },
  { id: 'crest-cape', name: 'Crest Cape', earn: { by: 'guild', thing: 'crest-cape' } },
```

```ts
// packages/content/src/aquarium.ts, added to `decor`
const FINISHES = { gold: 'Gold', silver: 'Silver', bronze: 'Bronze', painted: 'Painted' } as const;

/** For `aquarium.ts`: sixteen ornaments, one for each statue in each finish. Won, never bought or traded. */
export const TROPHIES: readonly (Omit<Decor, 'earn'> & { earn: { by: 'guild'; thing: string } })[] =
  GUILDS.boards.flatMap((board) =>
    GUILDS.trophies.map(({ finish }) => {
      const id = `trophy-${board.id}-${finish}`;
      // Such as 'Silver Shared Oar'.
      const name = `${FINISHES[finish]} ${board.name.replace('The ', '')}`;
      return { id, name, kind: 'ornament', price: 0, earn: { by: 'guild', thing: id } };
    }),
  );
```

`earnProgress` answers for `by: 'guild'` from `deeds.guild`, a list of the guild things a player has. So the bag, the wardrobe and the tanks treat them like anything earned, and nothing gives them by itself. In `earnWords` they read "From the guild clerk", "A gift for a guild's great month" and "For the first 50 guilds of a month".

### Rules

```ts
// packages/shared/src/guild.ts
/** Real time is handed in, as for the seasons: nothing here reads a clock. All of it is UTC. */
const HOUR = 60 * 60_000;
const DAY = 24 * HOUR;
/** 1 January 1970 was a Thursday: weeks here begin on a Monday. */
const MONDAY = 4 * DAY;

/** Such as '2027-01'. */
export function monthOf(at: number): string {
  return new Date(at).toISOString().slice(0, 7);
}

/** Days and weeks counted from 1970, for picking a bounty and a goal. */
export const dayOf = (at: number): number => Math.floor(at / DAY);
export const weekOf = (at: number): number => Math.floor((at - MONDAY) / (7 * DAY));

/**
 * Takes a list in a shuffled order, round after round: each entry comes once
 * before any comes twice, and never again within `rest` turns. The list must
 * be at least three times as long as the rest.
 */
function takeTurns<T>(list: readonly T[], turn: number, name: string, rest = 1): T {
  const round = Math.floor(turn / list.length);
  const last = shuffled(list, round - 1, name).slice(-rest);
  const order = shuffled(list, round, name);
  // The end of a round stays as it fell, so the next round can know it without asking further back.
  const end = order.splice(-rest);
  const soon = order.filter((entry) => last.includes(entry));
  const free = order.filter((entry) => !last.includes(entry));
  const entry = [...free, ...soon, ...end][turn - round * list.length];
  if (entry === undefined) throw new Error('Cannot take turns with an empty list');
  return entry;
}

function shuffled<T>(list: readonly T[], round: number, name: string): T[] {
  const random = stream(round, name);
  const order = [...list];
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [order[i], order[j]] = [order[j] as T, order[i] as T];
  }
  return order;
}

export interface Bounty {
  fish: string;
  points: number;
  open: boolean;
  /** Milliseconds until it closes, or until it next opens. */
  left: number;
}

/**
 * The bounty fish of a day, and whether its hour is on. Its first hour is one
 * later each day, so that whoever always plays at the same time meets it too.
 */
export function bountyAt(at: number, { bounty }: GuildRules): Bounty {
  const every = bounty.everyHours * HOUR;
  const long = bounty.minutes * 60_000;
  const firstOf = (day: number): number => day * DAY + (day % bounty.everyHours) * HOUR;
  const day = dayOf(at);
  const { id, points } = takeTurns(bounty.fish, day, 'bounty', bounty.restDays);
  const first = firstOf(day);
  // Since the last time it opened today, or below nothing before the first.
  const since = at < first ? -1 : (at - first) % every;
  if (since >= 0 && since < long) return { fish: id, points, open: true, left: long - since };
  const next = at < first ? first : at - since + every;
  const opens = dayOf(next) === day ? next : firstOf(day + 1);
  return { fish: id, points, open: false, left: opens - at };
}

/** The goal every guild has in a week. */
export function goalOf(week: number, { goals }: GuildRules): GuildGoal {
  return takeTurns(goals, week, 'guild goal');
}

/** How many a guild needs, for so many members who played lately: whole fives. */
export function goalTarget(goal: GuildGoal, active: number, { goal: rules }: GuildRules): number {
  const members = Math.max(active, rules.fewest) * rules.share;
  return Math.ceil((goal.each * members) / 5) * 5;
}

/** How many a member must have done themself to take the prize. */
export const goalPart = (goal: GuildGoal, { goal: rules }: GuildRules): number =>
  Math.max(1, Math.ceil(goal.each * rules.part));

/** Whether a landed fish counts for a goal. Only fish off the player's own rod are asked about. */
export function countsFor(
  { counts }: GuildGoal,
  fish: CaughtFish,
  rarity: RarityId,
  time: TimeOfDay,
): boolean {
  switch (counts.of) {
    case 'fish':
      return true;
    case 'rarity':
      return RARITY_IDS.indexOf(rarity) >= RARITY_IDS.indexOf(counts.from);
    case 'clean':
      return fish.clean;
    case 'time':
      return counts.time === time;
    case 'special':
      return Boolean(fish.shiny || fish.blessed || fish.coat);
    case 'size':
      return fish.size !== 'normal';
    case 'tasks':
      return false;
  }
}

/** The points a landed fish brings, the bounty's among them. */
export function fishPoints(
  species: FishSpecies,
  { points }: GuildRules,
  bounty: Bounty | undefined,
): number {
  const forBounty = bounty?.open && bounty.fish === species.id ? bounty.points : 0;
  return (points.fish[species.rarity] ?? 0) + forBounty;
}

/** What is left to earn this week, and what of some points counts. */
export const pointsKept = (
  points: number,
  sofar: number,
  { points: { aWeek } }: GuildRules,
): number => Math.max(0, Math.min(points, aWeek - sofar));

/** The size a guild has, and the next with what it still asks for. */
export function sizeOf(places: number, { sizes }: GuildRules): GuildSize {
  return sizes.find((size) => size.places === places) ?? (sizes[0] as GuildSize);
}
export function nextSize(places: number, { sizes }: GuildRules): GuildSize | undefined {
  return sizes.find((size) => size.places > places);
}

/** The tanks open in the hall of a guild with room for so many. */
export const tanksOpen = (places: number, { sizes }: GuildRules): string[] =>
  sizes.filter((size) => size.places <= places).flatMap((size) => size.tanks);

/** The finish of the trophy for a place, or nothing past the last. */
export const finishOf = (place: number, { trophies }: GuildRules) =>
  trophies.find(({ to }) => place <= to)?.finish;
```

Bounty and goal come from the date alone, so nothing has to be stored, sent or kept in step. The page can work out next month's, and so can anybody who reads its code: that is why it shows tomorrow's openly. The names of all fish are in the page's game data too, so it is the page that hides the name of a bounty not caught yet, by the book the room sent it, as it does for the dark shapes in the book. The room has nothing to keep back here.

The rarest catch is scored on the server only:

```ts
// apps/server/src/fishing/rareness.ts
/**
 * The plain chance of every coat: its own in the rules, or that of the bait,
 * rod, charm or enchant that puts it on. Worked out once, when the server
 * starts, so that a coat which nothing gives stops it there and never a catch.
 */
export function coatOdds(content: Content): ReadonlyMap<string, number> {
  const gear = [...content.rods, ...content.charms, ...content.enchants].map(({ gives }) => gives);
  const given = [...content.baits, ...content.rods, ...gear];
  const { coats } = content.rules.variants;
  return new Map(
    content.variants.coats.map(({ id }) => {
      const chance = coats[id]?.chance ?? given.find((one) => one?.coat?.id === id)?.coat?.chance;
      if (!chance) throw new Error(`Nothing says how often a fish wears the coat ${id}`);
      return [id, chance];
    }),
  );
}

/**
 * How rare a landed fish is, for the statue of the rarest catch: a thousand
 * for every ten times rarer, by the plain odds and not by the cast's own.
 * For the server only. The number is never sent, because it tells the odds.
 */
export function rarenessOf(
  fish: FishVariant & { fishId: string },
  content: Content,
  coats: ReadonlyMap<string, number>,
): number {
  const species = content.fish.find(({ id }) => id === fish.fishId);
  if (!species) return 0;
  const chance =
    content.odds.tiers[species.rarity].chance *
    (fish.shiny ? content.variants.shiny.chance : 1) *
    (fish.blessed ? content.rules.variants.blessed : 1) *
    (fish.coat ? (coats.get(fish.coat) ?? 1) : 1);
  return Math.round(-1000 * Math.log10(chance));
}
```

A coat's chance is in one of three places: in the rules, on the bait or rod that gives it, or in the `gives` of the gear of tasks 3.9 and 3.10. Two coats come only from enchants, Ropebound at 16% and Forgemarked at 10%. If 3.16 is built first, `gives` and `content.enchants` are not there yet, and their two lines go in with 3.9.

### Database

```ts
// apps/server/src/db/schema.ts
/**
 * What one member did for one guild in one month. The guild's rating is the
 * sum over its members of today, so it leaves with a member who leaves and
 * comes back with one who returns.
 */
export const guildScores = pgTable(
  'guild_scores',
  {
    guildId: uuid('guild_id')
      .notNull()
      .references(() => guilds.id, { onDelete: 'cascade' }),
    /** Such as '2027-01', in UTC. */
    month: text('month').notNull(),
    playerId: player('player_id'),
    points: integer('points').notNull().default(0),
    /** The week the last points came in, and how many in it, for the most a week. */
    week: integer('week').notNull().default(0),
    weekPoints: integer('week_points').notNull().default(0),
    catches: integer('catches').notNull().default(0),
    /** The heaviest fish and the rarest, with when they came. `rarest` is higher for a rarer one. */
    heaviest: integer('heaviest').notNull().default(0),
    heaviestFish: jsonb('heaviest_fish'),
    heaviestAt: when('heaviest_at'),
    rarest: integer('rarest').notNull().default(0),
    rarestFish: jsonb('rarest_fish'),
    rarestAt: when('rarest_at'),
    /** When this member was put out. In the last week of a month they still get its trophies. */
    putOutAt: when('put_out_at'),
  },
  (table) => [
    primaryKey({ columns: [table.guildId, table.month, table.playerId] }),
    index('guild_scores_month').on(table.month),
    // For the week's limit, asked with every fish a member lands.
    index('guild_scores_player').on(table.playerId, table.week),
  ],
);

/** A guild's goal for a week, fixed with its size when somebody first adds to it. */
export const guildWeeks = pgTable(
  'guild_weeks',
  {
    guildId: uuid('guild_id')
      .notNull()
      .references(() => guilds.id, { onDelete: 'cascade' }),
    week: integer('week').notNull(),
    goalId: text('goal_id').notNull(),
    target: integer('target').notNull(),
    done: integer('done').notNull().default(0),
    reachedAt: when('reached_at'),
  },
  (table) => [primaryKey({ columns: [table.guildId, table.week] })],
);

/** Each member's part in it, and when they took the prize. */
export const guildParts = pgTable(
  'guild_parts',
  {
    guildId: uuid('guild_id')
      .notNull()
      .references(() => guilds.id, { onDelete: 'cascade' }),
    week: integer('week').notNull(),
    playerId: player('player_id'),
    count: integer('count').notNull().default(0),
    takenAt: when('taken_at'),
  },
  (table) => [primaryKey({ columns: [table.guildId, table.week, table.playerId] })],
);

/** The first places of each board, written once when a month is closed. Names are as they were. */
export const guildResults = pgTable(
  'guild_results',
  {
    month: text('month').notNull(),
    board: text('board').notNull(),
    place: smallint('place').notNull(),
    guildId: uuid('guild_id').references(() => guilds.id, { onDelete: 'set null' }),
    name: text('name').notNull(),
    tag: text('tag').notNull(),
    crest: text('crest').notNull(),
    /** For the board `rarest` it is never sent: it tells the odds. */
    value: bigint('value', { mode: 'number' }).notNull(),
    /** For a fish: what it was, and by whom, as an id: the name is looked up when it is shown. */
    fish: jsonb('fish'),
  },
  (table) => [
    primaryKey({ columns: [table.month, table.board, table.place] }),
    unique('guild_results_once').on(table.month, table.board, table.guildId),
  ],
);

/** What is written on a trophy. The trophy itself is a decoration among the player's items. */
export const trophies = pgTable('trophies', {
  itemId: uuid('item_id')
    .primaryKey()
    .references(() => items.id, { onDelete: 'cascade' }),
  month: text('month').notNull(),
  board: text('board').notNull(),
  place: smallint('place').notNull(),
  guild: text('guild').notNull(),
});

/** The gifts a player has taken: each once a month, whatever guild it came from. */
export const guildGifts = pgTable(
  'guild_gifts',
  {
    playerId: player('player_id'),
    month: text('month').notNull(),
    giftId: text('gift_id').notNull(),
    createdAt: created(),
  },
  (table) => [primaryKey({ columns: [table.playerId, table.month, table.giftId] })],
);
```

One row for each guild, month and player. That is what makes "leaves with a member who leaves" true without moving a number: the rating is a sum over the members of today.

**A landed fish** writes everything in one transaction, `recordCatch`: the player's row first, then the fish, the book, the XP, then `score`, the member's own part of the goal, and **last** the guild's goal of the week, which all members share.

`score` first adds up the member's week. The index `guild_scores_player` is there for that one question. The key of the table begins with guild and month, and the table grows by a row for each member and month for good, so without the index every fish of every member would make PostgreSQL read all of it while it holds the player's row. Tried with 100,000 rows: 26 ms and 2,469 pages without, 5 pages with it.

```ts
// apps/server/src/db/guilds.ts
/** What a landed fish adds to its catcher's month. Written with the catch, in the same transaction. */
export interface Scored {
  guildId: string;
  month: string;
  week: number;
  points: number;
  catches: 0 | 1;
  grams?: number;
  rarest?: number;
  /** The fish, as the boards show it. */
  fish?: unknown;
}

export async function score(
  tx: Transaction,
  playerId: string,
  scored: Scored,
  aWeek: number,
): Promise<number> {
  const { guildId, month, week, points, catches, grams = 0, rarest = 0, fish = null } = scored;
  const told = fish === null ? null : JSON.stringify(fish);
  // The week's points so far, over both months when a week lies across two, and over every guild.
  const [before] = await tx
    .select({ sofar: sql<number>`coalesce(sum(${guildScores.weekPoints}), 0)::int` })
    .from(guildScores)
    .where(and(eq(guildScores.playerId, playerId), eq(guildScores.week, week)));
  const kept = Math.max(0, Math.min(points, aWeek - (before?.sofar ?? 0)));
  await tx.execute(sql`
    insert into guild_scores as s
      (guild_id, month, player_id, points, week, week_points, catches,
       heaviest, heaviest_fish, heaviest_at, rarest, rarest_fish, rarest_at)
    values (${guildId}, ${month}, ${playerId}, ${kept}, ${week}, ${kept}, ${catches},
      ${grams}, ${told}::jsonb, now(), ${rarest}, ${told}::jsonb, now())
    on conflict (guild_id, month, player_id) do update set
      points = s.points + excluded.points,
      week_points = excluded.week_points + case when s.week = excluded.week then s.week_points else 0 end,
      week = excluded.week,
      catches = s.catches + excluded.catches,
      heaviest_fish = case when excluded.heaviest > s.heaviest then excluded.heaviest_fish else s.heaviest_fish end,
      heaviest_at = case when excluded.heaviest > s.heaviest then excluded.heaviest_at else s.heaviest_at end,
      heaviest = greatest(s.heaviest, excluded.heaviest),
      rarest_fish = case when excluded.rarest > s.rarest then excluded.rarest_fish else s.rarest_fish end,
      rarest_at = case when excluded.rarest > s.rarest then excluded.rarest_at else s.rarest_at end,
      rarest = greatest(s.rarest, excluded.rarest)`);
  if (kept > 0) {
    await tx
      .update(players)
      .set({ guildPoints: sql`${players.guildPoints} + ${kept}` })
      .where(eq(players.id, playerId));
  }
  return kept;
}

/** Adds to the guild's goal of the week, and to the member's own part in it. */
export async function addToGoal(
  tx: Transaction,
  who: { playerId: string; guildId: string },
  // `target` counts only for the first of the week: from then on it stays as it is.
  goal: { week: number; id: string; target: number },
  count: number,
): Promise<{ done: number; target: number; reached: boolean }> {
  await tx.execute(sql`
    insert into guild_parts as p (guild_id, week, player_id, count)
    values (${who.guildId}, ${goal.week}, ${who.playerId}, ${count})
    on conflict (guild_id, week, player_id) do update set count = p.count + excluded.count`);
  const [week] = await tx
    .insert(guildWeeks)
    .values({
      guildId: who.guildId,
      week: goal.week,
      goalId: goal.id,
      target: goal.target,
      done: count,
    })
    .onConflictDoUpdate({
      target: [guildWeeks.guildId, guildWeeks.week],
      set: {
        done: sql`${guildWeeks.done} + ${count}`,
        reachedAt: sql`coalesce(${guildWeeks.reachedAt},
          case when ${guildWeeks.done} + ${count} >= ${guildWeeks.target} then now() end)`,
      },
    })
    .returning();
  if (!week) throw new Error('A goal must have a row');
  return { done: week.done, target: week.target, reached: week.reachedAt !== null };
}

/** Marks the prize of a reached goal as taken by a member who did their part. False if it is not theirs to take. */
export async function takePrize(
  tx: Transaction,
  who: { playerId: string; guildId: string },
  week: number,
  part: number,
): Promise<boolean> {
  const taken = await tx
    .update(guildParts)
    .set({ takenAt: sql`now()` })
    .where(
      and(
        eq(guildParts.guildId, who.guildId),
        eq(guildParts.playerId, who.playerId),
        eq(guildParts.week, week),
        isNull(guildParts.takenAt),
        sql`${guildParts.count} >= ${part}`,
        sql`exists (select 1 from guild_weeks w where w.guild_id = ${who.guildId}
          and w.week = ${week} and w.reached_at is not null)`,
      ),
    )
    .returning({ week: guildParts.week });
  return taken.length > 0;
}

/** A guild's rating this month, over the members it has now; and its best month kept up with it. */
export async function ratingOf(db: Database, guildId: string, month: string): Promise<number> {
  const [row] = await db
    .select({ points: sql<number>`coalesce(sum(${guildScores.points}), 0)::int` })
    .from(guildScores)
    .innerJoin(
      guildMembers,
      and(
        eq(guildMembers.playerId, guildScores.playerId),
        eq(guildMembers.guildId, guildScores.guildId),
      ),
    )
    .where(and(eq(guildScores.guildId, guildId), eq(guildScores.month, month)));
  const rating = row?.points ?? 0;
  await db
    .update(guilds)
    .set({ best: rating })
    .where(and(eq(guilds.id, guildId), sql`${guilds.best} < ${rating}`));
  return rating;
}

/**
 * A board of a month: each guild with the sum, or the best, of the members it
 * has now. Players limited for how they play are left out, not deleted.
 */
export const boardQuery = (month: string, board: string, counted: number, most = 50) => {
  const worth = {
    rating: sql`sum(points) filter (where nth <= ${counted})`,
    catches: sql`sum(catches)`,
    rarest: sql`max(rarest)`,
    heaviest: sql`max(heaviest)`,
  }[board as 'rating'];
  // Of two the same, the one who got there first stands higher.
  const first = {
    rating: sql`min(g.created_at)`,
    catches: sql`min(g.created_at)`,
    rarest: sql`min(rarest_at) filter (where top_rarest = 1)`,
    heaviest: sql`min(heaviest_at) filter (where top_heaviest = 1)`,
  }[board as 'rating'];
  const fish = {
    rating: sql`null::jsonb`,
    catches: sql`null::jsonb`,
    rarest: sql`(array_agg(jsonb_set(rarest_fish, '{by}', to_jsonb(player_id)) order by rarest desc, rarest_at))[1]`,
    heaviest: sql`(array_agg(jsonb_set(heaviest_fish, '{by}', to_jsonb(player_id)) order by heaviest desc, heaviest_at))[1]`,
  }[board as 'rating'];
  return sql`
    with parts as (
      select s.*,
        row_number() over (partition by m.guild_id order by s.points desc) as nth,
        rank() over (partition by m.guild_id order by s.rarest desc) as top_rarest,
        rank() over (partition by m.guild_id order by s.heaviest desc) as top_heaviest
      from guild_members m
      join guild_scores s on s.player_id = m.player_id and s.guild_id = m.guild_id and s.month = ${month}
      where not exists (select 1 from watch w where w.player_id = m.player_id
        and w.state = 'limited' and (w.until is null or w.until > now()))
    )
    select g.id, g.name, g.tag, g.crest, ${worth}::bigint as value, ${first} as first_at, ${fish} as fish
    from parts p join guilds g on g.id = p.guild_id
    group by g.id having ${worth} > 0
    order by value desc, first_at, g.id limit ${most}`;
};

/** Pays coins into a guild, and buys the next size once the purse holds it. */
export async function payIn(
  db: Database,
  seat: SeatKey,
  coins: number,
  rules: GuildRules,
): Promise<{ places: number; purse: number }> {
  if (!Number.isSafeInteger(coins) || coins < 1) throw new Refused('coins');
  return moving(db, [seat], async (tx) => {
    const [member] = await tx
      .select({ guildId: guildMembers.guildId })
      .from(guildMembers)
      .where(eq(guildMembers.playerId, seat.playerId));
    if (!member) throw new Refused('member');
    const [guild] = await tx
      .select()
      .from(guilds)
      .where(eq(guilds.id, member.guildId))
      .for('update');
    if (!guild) throw new Refused('member');
    const next = rules.sizes.find(({ places }) => places > guild.places);
    if (!next || guild.best < next.rating) throw new Refused('rating');
    // Never more than is missing, so that no coins are stuck.
    const paid = Math.min(coins, next.coins - guild.purse);
    await coinsChange(tx, seat.playerId, -paid, 'guild size');
    const grown = guild.purse + paid >= next.coins;
    const now = {
      places: grown ? next.places : guild.places,
      purse: grown ? 0 : guild.purse + paid,
    };
    await tx.update(guilds).set(now).where(eq(guilds.id, guild.id));
    return now;
  });
}

/**
 * Closes a month: the first fifty of each board, and a trophy for each member
 * of theirs. One transaction, once only, however often it is asked for.
 */
export async function closeMonth(db: Database, month: string, rules: GuildRules): Promise<number> {
  const { boards, trophies: finishes, taking, counted } = rules;
  const finish = sql.join(
    finishes.map(({ finish, to }) => sql`when place <= ${to} then ${finish}`),
    sql` `,
  );
  return db.transaction(async (tx) => {
    // Two servers may both think it is time: the second waits, then finds it done.
    await tx.execute(sql`select pg_advisory_xact_lock(hashtext('close month'))`);
    if ((await tx.$count(guildResults, eq(guildResults.month, month))) > 0) return 0;
    for (const { id: board } of boards) {
      await tx.execute(sql`
        insert into guild_results (month, board, place, guild_id, name, tag, crest, value, fish)
        select ${month}, ${board}, row_number() over (order by value desc, first_at, id),
          id, name, tag, crest, value, fish
        from (${boardQuery(month, board, counted)}) as b`);
    }
    // To its members of now, and those put out in its last week, who did their part.
    await tx.execute(sql`
      with due as (
        select gen_random_uuid() as item_id, s.player_id, r.board, r.place, r.name,
          'trophy-' || r.board || '-' || (case ${finish} end) as trophy
        from guild_results r
        join guild_scores s on s.guild_id = r.guild_id and s.month = r.month
        left join guild_members m on m.guild_id = s.guild_id and m.player_id = s.player_id
        where r.month = ${month} and s.points >= ${taking.points}
          and (m.joined_at <= now() - make_interval(days => ${taking.days})
            or (m.player_id is null and s.put_out_at > (${`${month}-01`}::date + interval '1 month' - interval '7 days')))
        -- In the order in which a trade locks two players, so that the two never wait for each other.
        order by s.player_id
      ),
      made as (
        insert into items (id, player_id, kind, content_id)
        select item_id, player_id, 'decor', trophy from due
      )
      insert into trophies (item_id, month, board, place, guild)
      select item_id, ${month}, board, place, name from due`);
    return tx.$count(guildResults, eq(guildResults.month, month));
  });
}
```

`ratingOf` also keeps `guilds.best` up. The room calls it when somebody opens the page, and at most once a minute after points came in.

`serve.ts` asks for closing once an hour: every month before this one that has points and no results, the oldest first, once the 2nd of the next has begun. If the server was down on the 2nd, it happens when it is back. Asked twice, or by two servers at once, it is done once.

| Write | What makes it honest |
| --- | --- |
| Points | The weekly limit is counted from the player's own rows, over the turn of a month and over a change of guild |
| Gift | `insert into guild_gifts ... on conflict do nothing returning`: no row back means it was taken. The bait, relic or cape is paid out in the same transaction |
| Prize of a goal | `takePrize`: one update that finds the member's part, not taken yet, in a week that was reached |
| Size | The guild's row is locked. Nobody pays more than is missing. Two who pay at once make one size |
| Gear | `buyItem` as it is, with `items_owned_once` against buying twice |
| Results | The month and board and place are the key, so that a second writing fails whole |

### What the room checks

| Request | Checks | Then |
| --- | --- | --- |
| `pay` | In a guild, no trade. A whole number above 0 (`coins`). There is a next size (`size`) and the guild's best month opens it (`rating`) | `payIn` |
| `buy` | At the clerk. Seven days in the guild (`days`), best month (`rating`), not owned (`owned`), coins | `buyItem` |
| `gift` | This month or the last. Seven days (`days`), 100 points of one's own that month (`points`), the guild's rating that month (`rating`) | A row in `guild_gifts` and what it brings |
| `prize` | Last week's goal or this week's was reached, and one's own part done (`points`) | `takePrize`, 50 points, the bait |

### Files

| File | Change |
| --- | --- |
| `packages/content/src/rods.ts`, `bobbers.ts`, `looks.ts`, `aquarium.ts`, `types.ts` | The four things, the cape, sixteen trophies, `by: 'guild'` |
| `packages/shared/src/guild.ts`, `loadout.ts`, `titles.ts` | The rules; `deeds.guild`; titles `guild:company` and so on |
| `packages/shared/src/reward.ts` | `unlocksReached` names every rod whose level is reached, sold or not. So everybody would read "Manyhands Rod" at level 40, guild or not. It must name only a rod that a shop sells, "at the shop", or that a bench makes, "at a workbench", and none of the paths `guild`, `boss` and `quest` |
| `apps/server/src/room/Bag.ts` | **`owns` says yes to every rod of price 0, so everybody would own the Manyhands.** It becomes `this.rods.has(rod.id) \|\| (rod.path === 'main' && rod.price === 0)`. The crafted rods of 3.10 need the same change and the one above: whichever task comes first makes them |
| `apps/server/src/db/PlayerStore.ts` | `recordCatch` takes what it scores, and the goal |
| `apps/server/src/fishing/rareness.ts` | New. `coatOdds` runs once, when the server starts |
| `apps/server/src/room/IslandRoom.ts` | In `show`, where a landed fish is saved: points and goal. The same for a finished task and a boss |
| `apps/server/src/room/Guilds.ts` | The four requests; news of great catches, goals and places |
| `apps/server/src/room/IslandState.ts` | `statues`, four strings: the crest, name and tag of last month's winner, and the number, or for the Strange Fish the fish with its coat and signs in place of one; `flag` on a boat |
| `apps/server/src/serve.ts`, `main.ts` | Closing a month, once an hour |
| `apps/client/src/ui/GuildPage.ts`, `CatchCard.ts` | Marks, bounty with the book's dark shape for a fish not met yet, goal, gifts; "+40 for Reedfolk" |
| `apps/client/src/scene/Statues.ts` | New: four models, the plates that the page paints, and the line over the statue a player stands near |
| `apps/client/src/boats/Boats.ts`, `character/dress.ts`, `character/Bobbers.ts` | The flag; the colours of a guild on the lamp, the cape and the float |
| `tools/balance/pacing.mjs` | The guild rod among the others |
| `tools/balance/bounty.mjs`, `package.json` | New: `pnpm bounty`, as above |

### Tests that must exist

- At most 2,000 points in a week, also over the turn of a month and after changing guilds twice.
- A member leaves: the guild's rating falls by exactly theirs. They return: it is back.
- The bounty: in three years of days each fish comes equally often within a few times, never within three days, and its hour is on for 360 of 1,440 minutes of every day. Over any four days each hour of the day is open once. The time left is right to the millisecond, over midnight too. The page and the room agree at each full hour.
- A bounty fish the player has not caught: its name is nowhere on the guild page, today's or tomorrow's.
- **A player without the guild's rod does not own it:** it is not in the bag, `R` never comes to it, and a request to take it is refused. The banner of level 40 names no rod of a guild, and that of 45 none of a boss.
- No message and no state holds the number of a rarest catch: read all of a session for it, with the statues in sight and every board opened.
- Every coat in the game data has a chance in `coatOdds`, and makes a fish rarer than the same fish without. A coat that nothing gives stops the server as it starts.
- `explain` on a table of 100,000 rows: `score` finds the week by `guild_scores_player`.
- Goals: the size does not change in the week; the prize goes once, and only to who did their part.
- A month closed twice at once writes one set of results and one trophy each. A server that was down for ten days closes it later.
- Who gets trophies: a member of 7 days with 100 points; not one with 99; not one who joined yesterday; one put out on the 30th; not one put out on the 10th.
- A limited player's fish and points are left out of the boards and come back when the limit ends.
- A gift taken from two guilds in one month: refused the second time.
- `pnpm pacing` shows the Manyhands at or under the main rod of its price.

### Models and pictures

| What | What it looks like |
| --- | --- |
| The Shared Oar | Bronze, 2.2 m with its stone plinth. Two fishers side by side, leaning back on one long oar |
| The Full Creel | A woman bent under a wicker creel so full that fish slip over its rim |
| The Strange Fish | A child looking up at a fish that stands on its tail and is taller than they are |
| The Heavy Line | An old man leaning back with all his weight on a line that goes straight down into the plinth |
| The plates | On the east face of each plinth a blank square of 0.9 m, on which the page paints the crest. On the screen it is 14 pixels wide from the front and 10 from the corner where the camera starts: room for the symbol's drawing of 7 by 7 on the crest's two colours, and for no writing |
| Four trophies | The same four, 0.4 m high on a round base, in one shape each. The four finishes are colours, not models |
| Pennant Float | A cork float, a wire above it, and on the wire a forked flag in the guild's two colours |
| Muster Lamp | A short pole strapped to the back with a square lamp swinging from its crook. The panes are in the guild's colours and glow at night |
| Crest Flag | A staff at the stern, set by one mark on each of the twelve boats, and a flag of 0.9 by 0.6 m in three pieces that wave. On the screen it is about 14 by 10 pixels, which is why each symbol has a drawing of 7 by 7 |
| Manyhands Rod | Five lengths of different woods, each whipped with thread of another colour, the grip wrapped in patches |
| Crest Cape | A short cape to the waist, in the first colour with a hem in the second, and the crest on the back |

### Economy

| Takes out | Coins |
| --- | --- |
| All sizes of one guild | 8,600,000 |
| All gear, for one player | 112,500 |

| Brings in, for one member | Worth |
| --- | --- |
| The goal's prize, each week | 80 coins of bait |
| Gifts at 1,000 to 20,000, in a month | 620 coins of bait and one Clay Relic |
| All six gifts, from the second time on | 1,340 coins of bait and two Clay Relics |

That is about 225 coins of bait a week in a guild that reaches 20,000 each month, and about 390 in one that reaches 80,000. What it means at each level, relics included, is in the table near the end.

## 3.17 The guild's shared hall

### What the player does and sees

1. **Going in.** At the aquarium's doors the list "Visit others" begins with the player's own guild: its crest, "Reedfolk's hall", "23 fish". After it come the halls of last month's four winners, if they are open. Then the players, as today. Looking for a name finds guilds as well.
2. **Inside** are the rooms and tanks a player's own hall can have, opened by the guild's size instead of by buying them: 5 tanks with room for 36 fish at ten members, all of them with room for 122 at fifty. Two banners with the crest hang by the desk. Members who are in the same sea see each other in it.
3. **Keeping a fish there.** At a tank, "Put in one of yours" opens the bag. A member keeps up to three. The sign on the glass names the owner, "Reedling's Moonbell Opah, 41.20 kg", and for a traded fish who caught it.
4. **Taking it back** is one press at the tank, at any time, and the fish is in the bag. Leaving the guild does the same with all three.
5. **Arranging.** Officers choose each tank's habitat and set out decorations. Anybody in the guild may buy one for it at the desk, and the button says "For Reedfolk. It stays here if you leave." Officers can send a fish back to its owner, who sees "Your Moonbell Opah came back from the guild's hall."

On a phone all of this is the tank panel and the desk panel that a player's own hall has.

**The hall earns nothing**: no coins, no XP, no bait. A member lends the fish they like to show, and keeps the ten that earn at home. If it earned, twenty people would put their best fish where the rate is, and the prices of the areas to come would have to be set against it.

### Numbers

| What | Value | Status |
| --- | --- | --- |
| A hall that members stock and decorate together | | Decided |
| Fish a member may keep there | 3, while there is room | Proposed |
| Whose they are | Their owner's, always | Proposed |
| Tanks and room for fish | By size: 36, 56, 68, 98, 122. At least two places for each member, so that a few early ones cannot fill it | Proposed |
| Income | None | Proposed |
| Habitats and decorations | Those of `AQUARIUM`, at the same prices, bought once for the guild | Proposed |
| Who may look | Everybody, or members only, as the officers choose. Everybody at first | Proposed |
| Traded fish | Allowed, with the catcher's name | Proposed |
| Guest book | None in the first version | Proposed |

### Data

Nothing new: `GUILDS.sizes[].tanks`, `GUILDS.fishEach`, and the rooms, tanks, habitats and decorations of `AQUARIUM`. Decorations that are earned, statues of mastered fish and trophies stay in their owner's hall.

### Rules

`tanksOpen` (3.16) says which tanks a guild of that size has. `hallWalkMap`, `placesIn` and the check of whether a fish fits a tank are those of `hall.ts`.

### Messages

`GuildRequest` has `put`, `giveBack`, `habitat`, `place`, `buyDecor` and `doors`. What a page is sent is a `HallView` as for any hall, with this added:

```ts
// packages/shared/src/messages.ts
/** Added to `HallView` when the hall is a guild's. */
export interface GuildHallView {
  guild: { name: string; tag: string; crest: string; open: boolean };
  /** What this player may do here: only look, keep fish of their own, or arrange everything. */
  may: 'look' | 'lend' | 'arrange';
  /** How many fish of theirs are here, and how many each member may keep. */
  kept: number;
  each: number;
}

/** Added to each `TankFish` there: whose it is, by the name they have today, and whether it is the player's own. */
export interface LentFish {
  owner: string;
  own?: true;
}
```

`HallListing` gains `guild?: { tag: string; crest: string }`.

### Database

```ts
// apps/server/src/db/schema.ts
/** The tanks of a guild's hall, as `tanks` are for a player's. */
export const guildTanks = pgTable(
  'guild_tanks',
  {
    guildId: uuid('guild_id')
      .notNull()
      .references(() => guilds.id, { onDelete: 'cascade' }),
    tankId: text('tank_id').notNull(),
    habitat: text('habitat').notNull(),
    plants: text('plants').array().notNull().default(sql`'{}'::text[]`),
    ornaments: text('ornaments').array().notNull().default(sql`'{}'::text[]`),
    light: text('light'),
  },
  (table) => [primaryKey({ columns: [table.guildId, table.tankId] })],
);

/** Habitats and decorations bought for a guild. */
export const guildDecor = pgTable(
  'guild_decor',
  {
    guildId: uuid('guild_id')
      .notNull()
      .references(() => guilds.id, { onDelete: 'cascade' }),
    /** 'habitat' or 'decor'. */
    kind: text('kind').notNull(),
    contentId: text('content_id').notNull(),
    count: integer('count').notNull().default(1),
  },
  (table) => [primaryKey({ columns: [table.guildId, table.kind, table.contentId] })],
);
```

A lent fish is still a row of its owner in `items`, with `guild_id` set and `tank_id` naming the guild's tank. So everything that looks for fish in the bag (`tank_id is null`) leaves it alone already. **Three queries of `PlayerStore` must ask for `guild_id is null` as well**: `load`, or it would stand in the player's own hall too; `moveFish`, or it could be taken out by the other door, which the check `items_guild_tank` refuses in any case; and `openHalls`, which counts the fish in a hall.

```ts
// apps/server/src/db/guilds.ts
/** Moves a fish of the player's from the bag into a tank of the guild's hall. */
export async function lend(
  db: Database,
  seat: SeatKey,
  guildId: string,
  fish: { itemId: string; tankId: string; holds: number },
  each: number,
): Promise<void> {
  await moving(db, [seat], async (tx) => {
    const [guild] = await tx
      .select({ id: guilds.id })
      .from(guilds)
      .innerJoin(guildMembers, eq(guildMembers.guildId, guilds.id))
      .where(and(eq(guilds.id, guildId), eq(guildMembers.playerId, seat.playerId)))
      .for('update', { of: guilds });
    if (!guild) throw new Refused('member');
    const inTank = await tx.$count(
      items,
      and(eq(items.guildId, guildId), eq(items.tankId, fish.tankId)),
    );
    if (inTank >= fish.holds) throw new Refused('full');
    const mine = await tx.$count(
      items,
      and(eq(items.guildId, guildId), eq(items.playerId, seat.playerId)),
    );
    if (mine >= each) throw new Refused('each');
    const moved = await tx
      .update(items)
      .set({ guildId, tankId: fish.tankId })
      .where(
        and(
          eq(items.id, fish.itemId),
          eq(items.playerId, seat.playerId),
          eq(items.kind, 'fish'),
          isNull(items.tankId),
        ),
      )
      .returning({ id: items.id });
    if (moved.length === 0) throw new Refused('unknown');
  });
}

/**
 * Takes a fish out of the guild's hall and gives it back to its owner's bag,
 * whatever the size of that. Its owner may, and whoever may arrange the hall.
 */
export async function giveBack(
  db: Database,
  seat: SeatKey,
  guildId: string,
  itemId: string,
): Promise<{ owner: string }> {
  const there = and(eq(items.id, itemId), eq(items.guildId, guildId));
  const [fish] = await db.select({ owner: items.playerId }).from(items).where(there);
  if (!fish) throw new Refused('unknown');
  return moving(db, [seat, { playerId: fish.owner }], async (tx) => {
    const [member] = await tx
      .select({ rank: guildMembers.rank })
      .from(guildMembers)
      .where(and(eq(guildMembers.playerId, seat.playerId), eq(guildMembers.guildId, guildId)));
    const own = fish.owner === seat.playerId;
    if (!member || !(own || mayDo(member.rank as GuildRank, 'arrange'))) throw new Refused('rank');
    const back = await tx
      .update(items)
      .set({ guildId: null, tankId: null })
      .where(there)
      .returning({ id: items.id });
    if (back.length === 0) throw new Refused('unknown');
    return fish;
  });
}
```

| Write | Locks, in order | What can stop it |
| --- | --- | --- |
| `lend` | The player, the guild, the fish | Not a member: `member`. Tank full: `full`. Three there already: `each`. The fish is gone, or in a tank: `unknown` |
| `giveBack` | Both players, the lower id first; the fish | Not the owner nor an officer: `rank`. Gone already: `unknown` |
| Habitat, decoration set out | The player, the guild, then the row in `guild_tanks` | More of one set out than the guild has: `unknown`. Two officers at once: the later one wins |
| `buyDecor` | The player, the guild | Too few coins. A habitat the guild has: `owned` |

After each the room publishes `hall`. Every room with somebody in that hall reads it again and sends the new view. The owner of a fish that was sent back gets `fish`, and their room reads the bag again.

### What the room checks

| Request | Checks | Then |
| --- | --- | --- |
| Going in | At the doors, as for any hall. A member, or the hall is open and its founder has not blocked the player | The room loads it, or uses the one that somebody is in |
| `put` | In that hall, at that tank, a member, no trade. The tank is open at the guild's size and the fish fits it (`size`) | `lend`. Out of the bag |
| `giveBack` | In that hall. The owner, or `arrange` for their rank | `giveBack` |
| `habitat`, `place` | In that hall, `arrange`. The guild has it, the place exists | Written |
| `buyDecor` | In that hall, a member, no trade. A shop sells it for coins (`unknown`) | Coins, and a row in `guild_decor` |
| `doors` | `arrange` | Written. Shutting them sends visitors out |

### Files

| File | Change |
| --- | --- |
| `apps/server/src/room/GuildHall.ts` | New, beside `Hall.ts`: the tanks by size, the fish by owner. No income |
| `apps/server/src/room/Halls.ts` | Keeps guild halls too, by the guild's id |
| `apps/server/src/room/IslandRoom.ts` | `visit` and the list at the doors; `walk` of who is inside |
| `apps/server/src/db/PlayerStore.ts` | `guild_id is null` in `load`, `moveFish` and `openHalls` |
| `apps/client/src/hall/HallScene.ts` | The banners. The rest is drawn as it is |
| `apps/client/src/ui/HallPanel.ts`, `VisitPanel.ts`, `hallWords.ts` | Names on the glass, "Put in one of yours", the desk without earnings, the first rows of the list |

### Tests that must exist

- A fish is never in two places: in the bag and the guild's hall, in both halls, or in a trade and a tank. Lend, take back, trade and sell the same fish at once.
- Two members fill the last place at once: one fish goes in.
- A member leaves, is put out, deletes their account: their fish are in their bag, or gone with them, and the guild's tanks are short by exactly those.
- A bag that is full takes a fish that comes back, and may then only get lighter.
- A guild fish earns nothing in anybody's `hallRates`.
- An officer cannot set out more of a decoration than the guild has, nor can two at once.
- A blocked player's name is not on the glass for who blocked them.

### Models and pictures

One model: a banner of cloth on a brass rod, 0.8 by 1.6 m, on which the page paints the crest. Everything else exists.

### Economy

Only takes coins out. All 8 habitats cost 2,670,000 coins and one of each of the 25 decorations that are sold 1,817,000, over the guild's life and its members' wish.

## 3.18 Boards

### What the player does and sees

| Board | Where it is read | Counts |
| --- | --- | --- |
| Heaviest of a species | In the book, on that fish's entry: "Records" | The heaviest a player has landed on their own rod, ever |
| Fullest books | At the notice board on the market lane, a second page | Species caught; then mastery tiers over all of them; then who got there first |
| The four of the guilds | At the statues, and on the guild's page | This month and last month (3.16) |

A board shows the first 50 rows: place, name with tag, value, and for a fish its coat, Shiny or Blessed. The guilds' board of the rarest catch shows the fish and no value, such as "Shiny Glass Dreambrow", because the number behind it tells the secret odds. Under a line stands the player's own place with the two above and the two below: "1,204th, 12.10 kg". So everybody has a next one to reach, which the first 50 alone never give. Beyond ten thousand the page says "past the 10,000th".

Players who switched their name off stand on the board as "A quiet angler", with no tag. So does everybody whom the reader has blocked, or who has blocked the reader. The place and the weight stay, so that the numbers add up for everyone.

At a desk a row has room for the coat and the tag as well. On a phone it is one line of place, name and value; for the rarest catch a second line says which fish. Try that it scrolls to the last row: Fisch's boards stopped at about the 23rd for a time.

### Numbers

| What | Value | Status |
| --- | --- | --- |
| Boards | Heaviest per species, collection, guilds; from the server's own records; flagged accounts left off | Decided |
| No boards for coins, level or time played | These reward never stopping, and scripts | Proposed |
| Rows | 50, own place, two on each side | Proposed |
| How fresh | The first 50 up to a minute old. The own place at once | Proposed |
| Asking | One board a second | Proposed |
| Never reset | The heaviest and the books stand for good | Proposed |

A **traded fish** cannot reach a board: `species_progress` is only ever written when a fish is caught. A fish out of a **trap or net** counts for the book, so a player's own heaviest may be one, but `line_grams` leaves it out.

A **limited** account is left out when a board is read, not when it is written. When the limit ends, everything is back where it was.

### Messages

```ts
// packages/shared/src/messages.ts
export type BoardsRequest =
  | { type: 'fish'; fishId: string }
  | { type: 'books' }
  /** `month`: one that has closed, such as '2027-01'. Left out for the one under way. */
  | { type: 'guilds'; board: GuildBoardId; month?: string };

export interface BoardRow {
  place: number;
  name: string;
  tag?: string;
  crest?: string;
  /** Grams, points or catches; for books the number of species. Left out for `rarest`, whose number tells the odds. */
  value?: number;
  /** For books: mastery tiers over all species. */
  tiers?: number;
  /** For a board of fish: which it was. */
  fish?: { fishId: string } & FishVariant;
  mine?: true;
}

export type BoardsMessage =
  | {
      type: 'board';
      asked: BoardsRequest;
      /** The first fifty, then the player's own place with the two on either side of it. */
      rows: BoardRow[];
      /** Beyond the ten thousandth no place is worked out. */
      beyond: boolean;
      /** For a month that ended less than a day ago: the results are being checked. */
      checking: boolean;
    }
  /** `unknown`: no such board, or a fish the player has yet to catch. `wait`: asked a moment ago. */
  | { type: 'refused'; problem: 'unknown' | 'wait' };
```

### Database

```ts
// apps/server/src/db/schema.ts
/** How full each player's book is, so that the board need not add up everybody's. */
export const bookStandings = pgTable(
  'book_standings',
  {
    playerId: player('player_id').primaryKey(),
    species: smallint('species').notNull(),
    /** Mastery tiers over all species: it parts those with the same number of species. */
    tiers: smallint('tiers').notNull(),
    reachedAt: when('reached_at').notNull().defaultNow(),
  },
  (table) => [
    index('book_standings_order').on(table.species.desc(), table.tiers.desc(), table.reachedAt),
  ],
);
```

The heaviest of each species comes from `line_grams` and `line_at` in `species_progress` ("Columns that change in tables of today").

```ts
// apps/server/src/db/boards.ts
/** Which board: the heaviest of a species, or the fullest books. */
export type PlayerBoard = { fishId: string } | 'books';

/** Both boards in one shape: the higher `a` first, then the higher `b`, then the earlier `at`. */
const standing = (board: PlayerBoard): SQL =>
  board === 'books'
    ? sql`(select player_id, species as a, tiers as b, reached_at as at from book_standings)`
    : sql`(select player_id, line_grams as a, 0 as b, line_at as at
        from species_progress where fish_id = ${board.fishId} and line_grams > 0)`;

/** Not limited for how they play. Left out here, when a board is read: nothing of theirs is deleted. */
const fair = sql`not exists (select 1 from watch w where w.player_id = s.player_id
  and w.state = 'limited' and (w.until is null or w.until > now()))`;

/**
 * The first fifty. Only the first two hundred are looked up among the
 * players: a plain join would read every one of them.
 */
export const firstFifty = (board: PlayerBoard): SQL => sql`
  select s.player_id, p.name, p.privacy, s.a, s.b
  from (select * from ${standing(board)} r order by a desc, b desc, at limit 200) s
  join players p on p.id = s.player_id
  where ${fair} order by s.a desc, s.b desc, s.at limit 50`;

/** How many stand above a player, counted to ten thousand, or no row for one who is not on it. */
export const placeOf = (board: PlayerBoard, playerId: string): SQL => sql`
  select me.a, me.b, (select count(*)::int from (
    select 1 from ${standing(board)} s
    where (s.a > me.a or (s.a = me.a and (s.b > me.b or (s.b = me.b and s.at < me.at)))) and ${fair}
    limit 10000) better) as above
  from ${standing(board)} me where me.player_id = ${playerId}`;

/** The two next to a player, on one side. */
export const nextTo = (board: PlayerBoard, playerId: string, side: 'above' | 'below'): SQL => {
  const [than, a, at] =
    side === 'above' ? [sql`>`, sql`asc`, sql`desc`] : [sql`<`, sql`desc`, sql`asc`];
  return sql`
    with me as materialized (select a, b, at from ${standing(board)} m where player_id = ${playerId})
    select s.player_id, p.name, p.privacy, s.a, s.b
    from me cross join lateral (
      select * from ${standing(board)} r
      where r.player_id <> ${playerId} and (r.a ${than} me.a or (r.a = me.a and (r.b ${than} me.b
        or (r.b = me.b and me.at ${than} r.at))))
      order by a ${a}, b ${a}, at ${at} limit 6) s
    join players p on p.id = s.player_id
    where ${fair} order by s.a ${a}, s.b ${a}, s.at ${at} limit 2`;
};

/**
 * Writes down how full a player's book is, after a new species or a new tier.
 * Without a player it does so for everybody, once, when the table is made.
 */
export async function standBook(
  tx: Transaction,
  mastery: readonly number[],
  playerId?: string,
): Promise<void> {
  const tiers = sql.join(
    mastery.map((catches) => sql`(catches >= ${catches})::int`),
    sql` + `,
  );
  await tx.execute(sql`
    insert into book_standings as b (player_id, species, tiers, reached_at)
    select player_id, count(*), sum(${tiers}), now() from species_progress
    where catches > 0 ${playerId ? sql`and player_id = ${playerId}` : sql``} group by player_id
    on conflict (player_id) do update set
      species = excluded.species, tiers = excluded.tiers, reached_at = excluded.reached_at
    where (b.species, b.tiers) <> (excluded.species, excluded.tiers)`);
}
```

`standBook` runs inside `recordCatch` when a species is new or reaches a tier. Once, when the server starts and finds the table empty, it runs for everybody. Nobody knows when the heaviest fish of today were caught, so they all get the time of the migration.

With 20,000 players and 80,000 lines in their books, on the database in memory: the first fifty of a species took 15 ms, one's own place 2 to 6 ms, the neighbours 2 to 14 ms, writing down everybody's book under half a second. The guild boards took 90 to 160 ms for 600 guilds with 9,000 members. So the first fifty of each board are kept for a minute and shared by all rooms of a process, as rows with ids. What a page is sent is made from them for each reader.

### What the room checks

| Request | Checks | Then |
| --- | --- | --- |
| All | One a second (`wait`) | |
| `fish` | The species exists, and **the player has caught it** (`unknown`): the board of a fish that is still a dark shape in the book would give its name away | First fifty, own place, neighbours |
| `books` | | The same |
| `guilds` | The board exists. `month` is left out, or one that has ended (`unknown`) | From `boardQuery`, or `guild_results`, for `rarest` without `value`. `checking` during the 1st of a month |

Names go through one function on their way out, `nameFor(reader, row)`, which knows about blocks and the switch. No row carries an id, and none of `rarest` a number.

### Files

| File | Change |
| --- | --- |
| `apps/server/src/db/boards.ts` | New |
| `apps/server/src/room/Boards.ts` | New: the channel, the minute's memory |
| `apps/server/src/db/PlayerStore.ts` | `recordCatch` writes `line_grams`, `line_at` and, when the book grew, `standBook` |
| `apps/client/src/ui/BoardPanel.ts` | New: one panel for all boards |
| `apps/client/src/ui/BookPanel.ts`, `NoticePanel.ts` | "Records"; the second page |

### Tests that must exist

- Against a slow and simple count over a few thousand made-up players: the same fifty, the same place, the same neighbours, for the first, the second, the middle and the last.
- Two of the same weight: the earlier stands higher, on the board and in the own place.
- A heavier fish changes nothing if it was traded, or came out of a trap or a net.
- A player who is limited vanishes and comes back. One who switches their name off keeps the place.
- No answer to a page holds a player's id, or the name of somebody blocked.
- The board of a species not yet caught is refused.
- No row of `rarest` has a `value`, for the month under way or one that has ended.

### Models and pictures

None. The statues are in 3.16.

### Economy

None. A place on a board gives nothing but the guild trophies, which are looks.

## 3.19 Watching for scripts

### What the player sees

Almost always nothing. The server looks at how each player fishes and keeps a few sums.

If two different signs agree, and do so again on another day within two weeks, that player gets one plain message, in the game and at each start: "Trading and the boards are paused for you until somebody has looked at how your line is fished. This can be a mistake. If it is one, write to us." with the address for appeals. Fishing, selling, chatting and the guild go on as before. The message does not say which signs, because that would teach the next script.

If nobody looks within 14 days, the pause ends by itself. If a person looks and finds nothing, it ends at once and the watch leaves that player alone for 90 days. Only a person can do more than pause.

There are no pop-up tests, no puzzles, no "are you there".

**Playing with help is playing.** Tap reeling, one switch, a slow hand, a rhythm, the Hold and Tap settings: none of these is a sign. Before any limit is switched on, the numbers below are tried with people who play that way. Another game had to promise to review its bans of players with accessibility devices.

### What the owner sees

`pnpm watch` prints who is watched or limited, since when, with the signs in words: "reacts in 41 ms, fifty times in a row; pauses are 1,000 ms every time". `pnpm watch show <name>` adds the numbers, `pnpm watch clear <name>` and `pnpm watch limit <name>` decide. All of it moves to the moderation screen (4.2).

| What the person finds | What follows | Status |
| --- | --- | --- |
| It is a person | `clear`: nothing for 90 days | Proposed |
| It is a script, the first time | `limit`, with no end: no boards and no trades. What was gained is taken away | Decided in the bible (section 10, Enforcement) |
| Again | A suspension, and after that a ban, issued in batches | Decided there |

Taking gains away, suspending and banning are built with the moderation screen. The first asks for the day a script began: from then on, the coins of the ledger (never below nothing) and the fish that are still there.

**This is a duty for good.** With 5,000 players, of whom 50 run a script and 45 are caught, a watch that wrongly flags one player in a hundred points at 50 honest ones beside them, and half its flags are wrong. At one in a thousand nine in ten are right. So the numbers must be so strict that honest flags are very rare, and a person must look even then.

### The signs

| Sign | What it looks at | When it speaks | Weight |
| --- | --- | --- | --- |
| `fast` | The time from sending the bite to getting the press, network and all | 15 of the last 50 under 110 ms. People need about 230 ms on average, and 3 in 100 of their presses are under 110 | 2 |
| `even` | How much those times differ | The middle half of 50 within 15 ms. People's own differ by 40 to 50 | 2 |
| `soon` | Whether the hold in the reel follows the fish as it was a moment ago, or as it is now, or as it will be | The best fit over at least 20 fights is a delay under 50 ms, and clearly better than any delay a person has | 2 |
| `power` | How long casts are charged | Ten in a row the same to a two-thousandth, short of a full charge | 1 |
| `pause` | The time from a line in to the next cast | The middle half of 50 within 15 ms | 1 |
| `long` | Fishing without five quiet minutes | 8 hours | 0.5 |

A flag needs a weight of 3: two strong signs, or a strong one with `power` or `pause`. No sign alone ever flags, and playing long never does with one other. A fish that mastery lands at once has no fight, so there `fast` and `even` must do: they watch the press at the bite, as the bible asks.

| State | How it comes | What it does | How it ends |
| --- | --- | --- | --- |
| `none` | | | |
| `watched` | A flag | Nothing the player can see | 14 days without another |
| `limited` | A flag at least 18 hours after the first, within 14 days | No trades, left off the boards, the message | After 14 days, or by a person |
| `cleared` | A person | The watch is silent | After 90 days |

After each flag the numbers begin again at nothing. So the second one comes from fishing that was done after the first, and one strange evening is never enough.

Status: scoring that is quiet, limits first, no pop-up tests and a person for bans are **Decided**. The signs, all numbers, the message and the 14 days are Proposed.

### In three steps

1. **Only watch.** From the first build of 3.13 on, with the limits off (`limits` in `switches`). The 20 stand-ins of `pnpm load` are scripts that are known, the owner and testers are people who are known. The sums of both show where the lines belong.
2. **Look.** The owner reads the list by hand for some weeks. Any honest player on it moves a line.
3. **Limit.** The switch is turned on, before trading and the boards mean anything to many people.

### Rules

```ts
// apps/server/src/watch/watch.ts
/** The numbers of task 3.19. First guesses: the first weeks only watch, and then they are set. */
export const WATCH = {
  /** Strikes and pauses looked at together. */
  recent: 50,
  /** A strike quicker than this after the bite was sent, network and all, is no reaction. */
  tooFastMs: 110,
  tooFastOf: 15,
  /** People's own strikes differ by 40 ms and more; a timer's do not. */
  tooEvenMs: 15,
  /** Fights before the delay in the reel is looked at, and the delay no person has. */
  fights: 20,
  tooSoonMs: 50,
  /**
   * Only for somebody who does steer by the fish: the delay must fit this
   * share of the fight, and by so much more than any delay a person has.
   * Tapping without looking fits every delay alike.
   */
  fit: 0.7,
  clearly: 0.05,
  personMs: 150,
  /** Casts in a row held for the very same time, short of a full charge. */
  samePower: 10,
  /** Hours of fishing with no five quiet minutes in them. */
  longHours: 8,
  quietMs: 5 * 60_000,
  /** What each sign weighs. Enough for a flag only from two of them, one of them strong. */
  weights: { fast: 2, even: 2, soon: 2, power: 1, pause: 1, long: 0.5 },
  flag: 3,
  /** Hours between two flags that count as two, days a limit lasts if nobody looks, days a person's word stands. */
  apartHours: 18,
  limitDays: 14,
  clearedDays: 90,
} as const;

export type Sign = keyof typeof WATCH.weights;

/** Delays tried in the reel, in steps of a sixtieth of a second: from half a second ahead to three quarters behind. */
const LAGS = Array.from({ length: 26 }, (_, i) => -30 + 3 * i);

/** What is remembered of how somebody plays: sums and the last few times. In memory while they sit, then in `watch.numbers`. */
export interface WatchNumbers {
  /** Milliseconds from the bite sent to the strike received; from a line in to the next cast. */
  strikes: number[];
  pauses: number[];
  /** The last charge, and casts in a row with the same. */
  power: number;
  same: number;
  /** For each delay tried: steps on which the hold fitted it, and steps looked at. Older fights fade. */
  fits: number[];
  steps: number[];
  fights: number;
  /** Since when they have fished with no quiet minutes, and when they last did anything. */
  since: number;
  last: number;
}

export const nothingYet = (now: number): WatchNumbers => ({
  strikes: [],
  pauses: [],
  power: -1,
  same: 0,
  fits: LAGS.map(() => 0),
  steps: LAGS.map(() => 0),
  fights: 0,
  since: now,
  last: now,
});

const keep = (list: readonly number[], value: number): number[] =>
  [...list, value].slice(-WATCH.recent);

/** Called at each cast. `pause`: since the last line came in. Resting a while starts the hours again. */
export function sawCast(
  numbers: WatchNumbers,
  now: number,
  power: number,
  pause?: number,
): WatchNumbers {
  const quiet = now - numbers.last >= WATCH.quietMs;
  // A full charge is held to the end: everybody's is the same.
  const again = power < 1 && Math.abs(power - numbers.power) < 0.0005;
  return {
    ...numbers,
    power,
    same: again ? numbers.same + 1 : 1,
    pauses: pause === undefined || pause > 20_000 ? numbers.pauses : keep(numbers.pauses, pause),
    since: quiet ? now : numbers.since,
    last: now,
  };
}

export const sawStrike = (numbers: WatchNumbers, now: number, after: number): WatchNumbers => ({
  ...numbers,
  strikes: keep(numbers.strikes, after),
  last: now,
});

/**
 * Called when a fight has been replayed. For each delay it counts how often
 * the hold is what somebody steering for the fish as it was that long ago
 * would do: hold when it is right of where the bar would come to rest.
 */
export function sawFight(
  numbers: WatchNumbers,
  now: number,
  fight: {
    setup: ReelSetup;
    fish: readonly number[];
    bar: readonly number[];
    speed: readonly number[];
    held: readonly boolean[];
  },
): WatchNumbers {
  const { setup, fish, bar, speed, held } = fight;
  const fits = numbers.fits.map((count) => count * 0.95);
  const steps = numbers.steps.map((count) => count * 0.95);
  LAGS.forEach((lag, k) => {
    for (let t = 30; t < held.length; t++) {
      const seen = fish[t - lag];
      if (seen === undefined) continue;
      const v = speed[t] ?? 0;
      const rest = (bar[t] ?? 0) + (v * Math.abs(v)) / (2 * (v >= 0 ? setup.drift : setup.push));
      steps[k] = (steps[k] ?? 0) + 1;
      if (seen > rest === held[t]) fits[k] = (fits[k] ?? 0) + 1;
    }
  });
  return { ...numbers, fits, steps, fights: numbers.fights + 1, last: now };
}

/** The delay that fits best, in milliseconds, or nothing if none stands out as sooner than a person's. */
export function delayOf(numbers: WatchNumbers): number | undefined {
  const share = LAGS.map((_, k) => (numbers.fits[k] ?? 0) / Math.max(1, numbers.steps[k] ?? 0));
  const ms = LAGS.map((lag) => (lag * 1000) / 60);
  const best = share.indexOf(Math.max(...share));
  const person = Math.max(...share.filter((_, k) => (ms[k] ?? 0) >= WATCH.personMs));
  const fit = share[best] ?? 0;
  const soon = (ms[best] ?? 0) < WATCH.personMs;
  if (fit < WATCH.fit || (soon && fit - person < WATCH.clearly)) return undefined;
  return ms[best];
}

/** The middle half of a list, from its first quarter to its third: one odd moment does not count. */
function spread(list: readonly number[]): number {
  const sorted = [...list].sort((a, b) => a - b);
  const at = (share: number): number => sorted[Math.floor(share * (sorted.length - 1))] ?? 0;
  return at(0.75) - at(0.25);
}

export function signsOf(numbers: WatchNumbers, now: number): Sign[] {
  const { strikes, pauses, same, fights, since } = numbers;
  const full = (list: readonly number[]): boolean => list.length >= WATCH.recent;
  const signs: Sign[] = [];
  if (full(strikes)) {
    if (strikes.filter((ms) => ms < WATCH.tooFastMs).length >= WATCH.tooFastOf) signs.push('fast');
    if (spread(strikes) < WATCH.tooEvenMs) signs.push('even');
  }
  const delay = fights >= WATCH.fights ? delayOf(numbers) : undefined;
  if (delay !== undefined && delay <= WATCH.tooSoonMs) signs.push('soon');
  if (same >= WATCH.samePower) signs.push('power');
  if (full(pauses) && spread(pauses) < WATCH.tooEvenMs) signs.push('pause');
  if (now - since >= WATCH.longHours * 60 * 60_000) signs.push('long');
  return signs;
}

/** Whether the signs together are worth a person's time. */
export const isFlagged = (signs: readonly Sign[]): boolean =>
  signs.reduce((sum, sign) => sum + WATCH.weights[sign], 0) >= WATCH.flag;

/** Where a player stands with the watch. The dates are milliseconds. */
export interface Standing {
  state: 'none' | 'watched' | 'limited' | 'cleared';
  /** When it became so, and when a limit or a person's word ends. */
  since: number;
  until?: number;
}

/**
 * Asked when a seat closes, and once an hour. One flag only makes the server
 * look closer. A second one, 18 hours later or more, limits. After a flag the
 * numbers begin again at nothing, so that the second rests on new fishing.
 * Time puts everything back by itself, and nothing here bans anybody.
 */
export function standingAfter(was: Standing, flagged: boolean, now: number): Standing {
  const over = was.until !== undefined && now >= was.until;
  if ((was.state === 'cleared' || was.state === 'limited') && !over) return was;
  const old = was.state !== 'watched' || now - was.since > WATCH.limitDays * DAY;
  if (!flagged) return old ? { state: 'none', since: now } : was;
  if (old) return { state: 'watched', since: now };
  if (now - was.since < WATCH.apartHours * HOUR) return was;
  return { state: 'limited', since: now, until: now + WATCH.limitDays * DAY };
}
```

This is on the server and not in `packages/shared`, so that the page does not carry the lines it is measured by.

**What `soon` does.** The room replays every fight from the player's presses, so it knows at each step where the fish was, where the bar was, and whether the button was held. Somebody who steers for the fish holds it whenever the fish is right of where the bar would come to rest. The function asks, for 26 delays from half a second ahead to three quarters of a second behind, how often the hold fits. A person fits best at 150 to 400 ms. A script that reads the page's memory fits best at nothing, or ahead of the fish.

### Database

```ts
// apps/server/src/db/schema.ts
/** What the server has noticed about how a player plays (task 3.19). Sums and the last few times, never a record of presses. */
export const watch = pgTable(
  'watch',
  {
    playerId: player('player_id').primaryKey(),
    /** The running numbers behind each sign, as `WatchNumbers`, handed from seat to seat. */
    numbers: jsonb('numbers').notNull().default({}),
    /** `Standing`: 'none', 'watched', 'limited', or 'cleared' by a person; since when, and until when. */
    state: text('state').notNull().default('none'),
    since: when('since').notNull().defaultNow(),
    until: when('until'),
    /** The signs of the last flag and the numbers as they stood then, for the person who looks. */
    signs: text('signs').array().notNull().default(sql`'{}'::text[]`),
    found: jsonb('found'),
    updatedAt: when('updated_at').notNull().defaultNow(),
  },
  (table) => [
    index('watch_state').on(table.state).where(sql`${table.state} <> 'none'`),
    check('watch_states', sql`${table.state} in ('none', 'watched', 'limited', 'cleared')`),
  ],
);
```

It holds sums and the last fifty times, about a kilobyte, and never a list of presses. A room reads it when the player sits down and writes it when they leave. The cleaning in `serve.ts` wipes `numbers` for whoever has not fished for 7 days, and `signs` and `found` once the state is `none`.

If you agree to question 6, a player who is flagged also has their last ten fights kept, in a second column that is emptied after 30 days or when a person decides.

### What the room does

| When | What |
| --- | --- |
| A cast | `sawCast`, with the charge and the time since the last line came in |
| A strike | `sawStrike`, with the time since the bite was sent |
| A fight is decided | The replay hands out its path (fish, bar, speed, held), and `sawFight` adds it up. It is 26 passes over at most a few thousand steps, once a fight |
| The player leaves, and once an hour | `signsOf`, `isFlagged`, `standingAfter`, and the row is written. On a flag, `signs` and `found` are filled and `numbers` begins again |
| A trade is asked, a board is read | Looks at the state |

A move to another sea carries the numbers along, since the new room reads what the old one wrote when it let go.

### Files

| File | Change |
| --- | --- |
| `apps/server/src/watch/watch.ts` | New: the rules above |
| `apps/server/src/watch/Watch.ts` | New: one for each seat, reading, writing, the message |
| `apps/server/src/fishing/FishingHost.ts` | An optional `watch` that it tells of casts, strikes and fights |
| `packages/shared/src/reel.ts` | `replayReel` takes an optional function that is called at each step. The result does not change |
| `apps/server/src/showWatch.ts` | New: `pnpm watch` |
| `apps/server/src/load/bot.ts` | Prints what the watch made of the stand-ins |
| `docs/architecture.md`, the privacy notice | What is kept and for how long |

### Tests that must exist

- The stand-ins below, forty times each, as a table that fails when a line moves the wrong way.
- One flag does nothing. Two on one evening do nothing. A second one the next day limits for 14 days. The time ends it. A person's word holds for 90 days.
- After a flag, one cast the next day does not make a second: the numbers began again.
- A limited player: no trade can be asked by or of them, no board shows them, and everything is back afterwards.
- `replayReel` gives the same result with and without the function.
- A bad connection is not a sign: `pnpm load slow` at six delays flags nobody who was not flagged at none.
- The page's files hold no word of `watch.ts`.

### What it caught when tried

Forty groups of each stand-in, on the game's own reel:

| Stand-in | Flagged |
| --- | --- |
| A script that reacts at once, with timers | 40 of 40 |
| A script that waits a twentieth of a second and adds some noise | 40 of 40 |
| A script that reads the fish's path ahead and copies a person's times everywhere else | 0 of 40. One strong sign each time, so it stands on the owner's list |
| A very quick, a usual and a slow person; one who always charges fully | 0 of 40 each |

And on two rods, 25 groups each: tapping without looking, holding to a rhythm, never letting go, ignoring how the bar coasts, watching the bar more than the fish, waiting long between presses. `soon` spoke for none of them.

**What it cannot do.** A script that copies a steady person in every way cannot be told from one. The answer to those is that a script earns little: catches are the server's, the weekly limit holds, new traders give away little, and drifting shoals make standing still the slow way to fish.

**These people are made up.** Their numbers come from studies of reaction times, not from players of this game. That is why the first weeks only watch.

### Models and pictures

None.

### Economy

Nothing comes in or goes out. It protects what the other tables assume.

## What it does to the economy

What a week of fishing brings, for somebody who plays 7 hours, from `pnpm pacing` and the targets in section 7 of the design bible:

| Level | Coins an hour | Coins a week |
| --- | --- | --- |
| 10 | 3,000 to 3,600 | 20,700 to 25,200 |
| 30 | 3,900 to 5,800, target 4,800 | 27,300 to 40,800 |
| 60 | 11,700 in the Fen, 28,000 in the Caldera | 81,900 or 196,000 |
| 100 | 67,500 | 472,500 |

**What comes in**, for one member of a guild that reaches 20,000 or 80,000 each month and takes every gift and prize. It is bait at its shop price and one or two Clay Relics a month, counted at the 2,500 coins they cost at the altar in the draft of 3.9. None of it can be sold, and there is no XP:

| Level | Worth an hour | A week | Of a week's fishing |
| --- | --- | --- | --- |
| 10, where relics still wait for level 30 | 32 or 56 | 225 or 390 | 1% or under 2% |
| 30 | 115 or 220 | 800 or 1,540 | 2.4% or 4.6% |
| 60 | 115 or 220 | 800 or 1,540 | Between 0.4% and 1.9% |
| 100 | 115 or 220 | 800 or 1,540 | 0.2% or 0.3% |

Friends, boards, the guild's hall and the watch bring nothing. Trading brings nothing by itself: with `once caught`, as the data has it, a swapped fish brings its price, once. If the owner lets a traded fish earn at once (question 1), what a friend swaps in can earn 139,000 coins a week at level 30, and 635,000, with 83,000 XP, at 60 and 100.

**What goes out:**

| Sink | Coins | For one member | In weeks of fishing |
| --- | --- | --- | --- |
| Founding | 50,000 | 5,000, shared by ten | Under one at any level |
| 20 places | 100,000 | 10,000, shared by ten | 0.3 at level 30 |
| 30 places | 500,000 | 25,000, shared by twenty | 0.7 at level 30, 0.3 at 60 |
| 40 places | 2,000,000 | 67,000, shared by thirty | 2 at level 30, 0.8 at 60, 0.1 at 100 |
| 50 places | 6,000,000 | 150,000, shared by forty | 1.8 at 60, 0.3 at 100 |
| All guild gear | 112,500 | 112,500 | 3.3 at level 30, 1.4 at 60, 0.2 at 100 |

After building 3.14 and 3.16, run `pnpm economy` with a player who is in a guild at 20,000, and again with one who is given six Legendaries at level 20 and a Mythic at level 34, with `earns` as the owner has chosen it. Run `pnpm bounty` whenever a fish, a rod or the odds change.

## In which order to build it

| Step | What | Needs | Why here |
| --- | --- | --- | --- |
| 1 | What is left of "One player, one place": `claim` and `giveUp`, `moving`, the order of locks, one of each, tests on real PostgreSQL. `openPages` stays | Nothing. **Now, before 3.9 to 3.12, whatever else is chosen** | Everything of value stands on it |
| 2 | 3.19 with its limits off, and `switches` | 1 | It needs weeks of watching before it may do anything |
| 3 | 3.13 | 1 | The People panel, the privacy settings and `Social` serve all the rest |
| 4 | 3.14. First the window, drawn at 390 by 664 | 1 to 3, and **the owner's answer to question 1**. Parts come with 3.10, each with its `worth` | Two players are easier to test than fifty |
| 5 | 3.15 | 3 | |
| 6 | 3.16 | 5. Weekly tasks (3.12), bosses (3.6), relics (3.9). What is not there yet simply brings no points and is left out of the gifts | |
| 7 | 3.17 and 3.18 | 5, and 6 for the guild boards. The other boards could come any time after 1 | |
| 8 | The limits of 3.19 switched on | 2, and your eyes on its list | |

## Lines to change elsewhere

None of this has been changed, because other people are writing in these files now.

| File | What |
| --- | --- |
| `docs/design-bible.md`, section 10 | The numbers above. "Can hold up their latest catch" becomes any fish in the bag. Joining a friend is for another sea; inside one sea Find leads the way. Under trading, "where it earns", **only if you say yes to question 1** |
| `docs/design-bible.md`, section 10, guilds | Rating asks for the best month; the weekly limit; the best 20; what a member who was put out keeps |
| `docs/design-bible.md`, section 16 | Open question 3: seas are changed only by joining a friend, 10 seconds apart and free |
| `docs/design-bible.md`, where data and privacy stand | The trade log, the watch and how long each is kept |
| `docs/research/gear-systems.md` | Section 10.3 says that the same player open in two rooms "is paid twice today", and item 9 of 15.3 says much the same. Since `openPages` that can only happen between two servers. `Part` in appendix A gets `worth`, the list in appendix B a number for each, and `checkStock` in appendix F asks for it; question 12 there stays as it is, since parts are still never sold. `Bag.owns` and `unlocksReached` are changed once for both files |
| `docs/architecture.md` | "One page per player" gains the claim, for two servers; the order of locks; `Social`; what a write does when it fails |
| `docs/hosting.md` | The hourly and daily jobs, `pnpm switch`, PostgreSQL in the checks on GitHub |
| `docs/build-plan.md`, section 7 | Step 1 as a task of its own; `F` and `G` |
| `CLAUDE.md` | Keys; `pnpm trades`, `pnpm watch`, `pnpm switch`, `pnpm guild`, `pnpm bounty` |
| `packages/content/README.md` | How to add a bounty fish, a seat, a crest symbol |

## What was tried, and what was not

All of it on 2026-12-22, on a copy outside the repository.

| Tried | Result |
| --- | --- |
| Every block of code here, with the repository's own TypeScript settings | No type errors |
| The lists against the limits in `validate.ts`, and what `checkGuilds` is to refuse | No problems. 19,008 crests |
| 20,000 trades of random presses | 5,624 closed, each on the two offers both sides had last seen, none with an empty side |
| The trade on the game's own tables with these added, on PGlite | Every row of the failures table that can happen there. Nothing moved unless all of it did. 7 to 34 ms a trade, by how busy the computer was |
| `claim` and `giveUp`, as two servers with one database would call them | The second waits until the first gives up (0.8 seconds, when that took 0.6), and takes the player all the same when the first never does. From then on nothing with the old key goes through |
| What things count as | Every bait and every bobber that is sold above 0, 999 Star Iron 899,100. A thing without a number is an error. Six slots of a late part go into the log and stop a new trader |
| Friends, founding, joining, leaving, putting out, lending, paying, scoring, goals, prizes | As the tests above ask, two at once among them; asks that cross when one has a full list; who follows a founder, in all four cases |
| The week's sum in `score`, on 100,000 rows | By the new index: 5 pages. Without it the whole table: 2,469 pages, 26 ms |
| `coatOdds` over the 41 coats of today with the two of the enchants | Each has a chance. One that nothing gives is refused |
| Closing one month twice at once | Four lines, then none. Trophies to the right three people |
| The daily look for what cannot be | Each of the six finds its own fault and no other |
| 1,100 days of bounties for eleven fish | Each came 99 to 101 times, never within three days. Open 360 minutes on each day, and each hour of the day once in any four days |
| The points of the bounty and the guild rod | `pnpm bounty`, as it stands above, and `pnpm pacing`'s own play with its 20,000 casts: the tables in 3.16 |
| The seats | All 35 can be reached on the walk map |
| The boards with 20,000 players | The same as a slow count, for the first, second, 401st and 9,001st |
| `Social` on Colyseus's own `LocalPresence` | Two rooms hear of each other; a move leaves the newer note |
| The names of guilds' things, the clerk, the rod and the goals, on Fischipedia | No hits. Night Shift, Rare Finds, All Hands and Good Company were dropped because there were |

| Not tried | What to do |
| --- | --- |
| Two connections that really wait for each other. PGlite has one | The tests on real PostgreSQL: with step 1, and all of 3.14's before it is merged |
| Two game servers at once with one player, end to end. The double payment was shown with the store's own code and two copies of the player, and the claim with two keys on one database | The first test of step 1 |
| `reserveSeatFor` and `consumeSeatReservation` in this game, and with them `moveTo`: the 4100 of the old room, and a ticket that has lapsed. They were read in the installed Colyseus 0.18.30 | The first thing to try in 3.13 |
| Anything drawn: panels, poses, statues, Find's marker, and above all the trade window, whose measures are worked out from `index.html` and the pixel font | On a phone at 390 by 664 and at a desk, the trade window before anything else of 3.14 |
| The watch on real people | Its first weeks |
| The guild rod beside the Fen's rod of 75,000 coins, which does not exist yet | `pnpm pacing` in 3.3, or in 3.16 if that comes first |
| Trading of parts, and gifts of relics. Their tables are in a draft of 3.9 and 3.10 that may still change | The rows of `stock` move as those of `bait` do, which was tried |

## Sources

**How these were read.** Fischipedia through its own text (version 2.15 of the game, 19 December 2026). Pages marked [T] were read through a summarising tool, and pages marked [S] only as a search excerpt: check either before leaning on it. The rest was read in full. No wording was taken.

**Fisch**

- Crews: level 200 and 50,000 to make one; 10 to 50 places for 50,000 to 6,250,000; four statues; gifts and gear at marks; a rating that is the sum of the members of now; a bounty six times a day. <https://fischipedia.org/wiki/Crews>, <https://fischipedia.org/wiki/Crew_Rod>, <https://fischipedia.org/wiki/Challenges>. How crews are named, from a player's guide: <https://bloxodes.com/articles/fisch-crew-rod-guide>
- Trading: level 15, both press Ready, bugs that made copies in November 2024. <https://fischipedia.org/wiki/Trading>
- A copying trick and an endless daily reward in January 2025, from a fan site: <https://roonby.com/2025/01/19/roblox-fisch-data-wipe-infinite-money-hack-ban-wave/>

**Guilds elsewhere**

- Guild sizes: a median of 9, 95% under 54. <https://lifewithalacrity.github.io/2005/08/dunbar_world_of.html> [T]. Two thirds of leaders took over a guild that somebody else had made: <https://nickyee.com/daedalus/archives/001516.php> [T]
- World of Warcraft took guild levels out, because they kept new guilds down: <https://www.bluetracker.gg/topic/322647-guild-leveling-removed-in-warlords-of-draenor/> [T]. Guild Wars 2 gave missions to every guild from the start: <https://guildwars2.com/en/news/guild-halls-missions-for-all/> [T]
- A cap on who may bring points, and one clock for all: <https://supercell.com/en/games/clashroyale/blog/release-notes/november-update-1-3/>. Less demanding clubs without their own coin: <https://supercell.com/en/games/brawlstars/blog/news/important-club-changes-are-coming/>
- Seven days to hand over, an owner replaced when long away: <https://oldschool.runescape.wiki/w/Clan>. Three requests waiting, ten a day, and two clans that won everything: <https://pet-simulator.fandom.com/wiki/Clan_Battles_(Pet_Simulator_99)>
- Tasks sized by members, crests from pictures, names looked at by staff: <https://corporateclash.wiki.gg/wiki/Club_Tasks>, <https://corporateclash.net/help/name-guidelines>
- A designer put out of a guild over its daily duties: <https://www.gamedeveloper.com/design/the-subtle-manipulation-of-mobile-games> [T]

**Safety**

- One filter over chat, names and guild texts: <https://supercell.com/en/parents/> [T]. Names, tags and coloured emblems count as players' own content: <https://learn.microsoft.com/en-us/gaming/gdk/_content/gc/policies/XR/xr018> [T]
- The United Kingdom's rules for children online and for their data: <https://cms.law/en/gbr/legal-updates/online-safety-act-ofcom-publishes-children-s-online-safety-codes-and-risk-assessment-guidance> [S], <https://www.mishcon.com/news/ico-publishes-new-top-tips-for-games-designers>

**Trades and copies**

- Two screens and the tricks players use: <https://runescape.wiki/w/Trade>, <https://oldschool.runescape.wiki/w/Scams>. Six slots, any change clears both presses: <https://wiki.warframe.com/w/Trade_System>. A review that nobody can change, with a wait: <https://www.rocketleague.com/news/patch-notes-v2-01-season-4-update> [S]
- What copying did: <https://www.pcgamesn.com/new-world/gold-duping-bug>, <https://www.pcgamer.com/players-are-accidentally-triggering-new-worlds-latest-gold-duplication-exploit>, <https://www.eveonline.com/news/view/war-makes-thieves-and-peace-hangs-them>, <https://roonby.com/2025/07/25/why-pet-gifting-is-disabled-in-grow-a-garden/>
- Why nothing is given back a second time: <https://store.steampowered.com/news/19618/>
- One player in one place, and the same request made once: <https://create.roblox.com/docs/cloud-services/data-stores/player-data-purchasing>, <https://docs.stripe.com/api/idempotent_requests>
- PostgreSQL on locks, on running again and on its error codes: <https://www.postgresql.org/docs/current/explicit-locking.html>, <https://www.postgresql.org/docs/current/mvcc-serialization-failure-handling.html>, <https://www.postgresql.org/docs/current/errcodes-appendix.html>
- Colyseus on seats, private rooms and presence: <https://docs.colyseus.io/matchmaker>, and the installed source of 0.18.30

**Scripts**

- Reaction times: 231 ms on average, a spread of 40 to 53 within one person: <https://pmc.ncbi.nlm.nih.gov/articles/PMC4374455>
- Telling scripts from people by their presses: <https://www.eecis.udel.edu/~hnw/paper/hop.pdf>. Two tests that must agree: <https://link.springer.com/content/pdf/10.1155%2F2009%2F797159.pdf>. One script in four missed after 88 days: <https://pmc.ncbi.nlm.nih.gov/articles/PMC4844581/>
- Rare events and wrong flags: <https://cse.buffalo.edu/~regan/Talks/MarshallCCNov2022np.pdf>. Numbers that only choose what a person looks at: <https://donadigo.com/tmx1>
- Pop-up tests, taken out again: <https://runescape.wiki/w/Random_events>. Bans of players with helping devices: <https://gameranx.com/updates/id/561790/article/embark-studios-promises-to-review-arc-raiders-bans-for-players-using-accessibility-peripherals/>
