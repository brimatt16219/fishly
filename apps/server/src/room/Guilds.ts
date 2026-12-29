import { randomUUID } from 'node:crypto';
import type { GuildRank, RarityId, TimeOfDay } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import {
  type Bounty,
  bountyAt,
  type CaughtFish,
  countsFor,
  crestText,
  dayOf,
  fishPoints,
  type GuildCard,
  type GuildMemberView,
  type GuildMessage,
  type GuildNews,
  type GuildProblem,
  type GuildRequest,
  type GuildView,
  goalOf,
  goalPart,
  goalTarget,
  guildNameFits,
  guildNameKey,
  guildTagFits,
  heirOf,
  isNews,
  MOST_BAIT,
  mayDo,
  mayRemove,
  monthOf,
  ROOM,
  readCrest,
  readGuildRequest,
  variantOf,
  weekOf,
  xpToReach,
} from '@fishly/shared';
import { checkGuildName, checkTag } from '../auth/names.ts';
import type { KeptLine } from '../chat/ChatLog.ts';
import type { Transaction } from '../db/database.ts';
import { playerNamed } from '../db/friends.ts';
import { fishInBag } from '../db/guildHall.ts';
import {
  addToGoal,
  buyGear,
  type MonthRow,
  payIn,
  ratingOf,
  readMonth,
  score,
  takeGift,
  takeGoalPrize,
} from '../db/guildMonth.ts';
import {
  addNews,
  askGuild,
  chooseHeir,
  declineInvite,
  dropAsk,
  dropInvitesBetween,
  findGuilds,
  foundGuild,
  type GuildRow,
  guildAsk,
  guildAskCounts,
  guildAsksOf,
  guildCard,
  invite,
  joinGuild,
  leaveGuild,
  membershipOf,
  NotDone,
  passOn,
  readGuild,
  renameGuild,
  setCrest,
  setJoining,
  setRank,
} from '../db/guilds.ts';
import { databaseCode, type SeatKey } from '../db/moving.ts';
import { type Also, NotEnoughCoins, type PlayerStore } from '../db/PlayerStore.ts';
import { guildLog, hearGuild } from '../social/GuildTalk.ts';
import { Often } from '../social/Often.ts';
import type { GuildNudge } from '../social/Social.ts';
import { Turns } from '../social/Turns.ts';
import type { Around } from './around.ts';
import { GuildHalls } from './GuildHalls.ts';
import type { Seat } from './IslandRoom.ts';

const NO_NAME = 'Unnamed player';
/** Members whose points everybody in the guild is shown. */
const SHOWN_POINTS = 10;
/** While somebody looks at the page, how often who is playing is looked at again, in milliseconds. */
const LOOK_AGAIN_MS = 10_000;
/** After points came in, the guild's best month is brought up to date at most this often. */
const BEST_EVERY_MS = 60_000;

/** Two searches a second, and so many asks a day, whichever room it is. */
const searches = new Often(2, 1000);
const asks = new Often(CONTENT.guilds.requests.aDay, 24 * 60 * 60_000).shared('guilds asked');

/** A guild with a member in this room, as it was last read. */
interface House {
  id: string;
  row: GuildRow | undefined;
  seats: Set<Seat>;
  deaf: () => void;
  bestAt: number;
}

interface Member {
  house?: House;
  /** The page of guilds is open. */
  looking: boolean;
  sent: string;
  deaf: () => void;
  /** What its page asks is done one after another. */
  turns: Turns;
}

/** Writes what a deed brings a guild, in the transaction of the deed, and gives what is to be told of it once all is saved. */
export type Scoring = Also<() => void>;

/** Guilds: the page's requests, and what the members here are shown and told. */
export class Guilds {
  private readonly room: Around;
  private readonly members = new Map<Seat, Member>();
  private readonly houses = new Map<string, House>();
  /** Members in lists, by a word made up here: the page never has their id. */
  private readonly refs = new Map<string, string>();
  private readonly byRef = new Map<string, string>();
  private lookedAt = 0;

  /** The halls of guilds, which ask here who is a member. */
  readonly halls: GuildHalls;

  constructor(room: Around) {
    this.room = room;
    this.halls = new GuildHalls(room, this);
  }

  private get rules() {
    return this.room.content.guilds;
  }

  /** The guild a player is in, if any. */
  guildOf(seat: Seat): string | undefined {
    return this.members.get(seat)?.house?.id;
  }

  rankOf(seat: Seat): GuildRank | undefined {
    const row = this.members.get(seat)?.house?.row;
    return row?.members.find(({ playerId }) => playerId === seat.playerId)?.rank;
  }

  /** The guild of a player here, as last read. */
  rowOf(seat: Seat): GuildRow | undefined {
    return this.members.get(seat)?.house?.row;
  }

  arrived(seat: Seat, guildId: string | undefined): void {
    const { playerId } = seat;
    const member: Member = { looking: false, sent: '', deaf: () => {}, turns: new Turns() };
    this.members.set(seat, member);
    if (!playerId) return;
    // People hears the same words, for friends; each takes its own.
    member.deaf = this.room.social.hear(playerId, (nudge) => {
      if (nudge.kind === 'guild') this.room.run('reading a guild', () => this.refind(seat));
      if (nudge.kind === 'fish') {
        this.room.run('taking fish back', () => this.fishBack(seat, nudge.ids));
      }
    });
    this.room.run('reading a guild', async () => {
      if (guildId) await this.enter(seat, guildId);
      await this.show(seat);
    });
  }

  left(seat: Seat): void {
    const member = this.members.get(seat);
    this.members.delete(seat);
    member?.deaf();
    if (member) this.exit(seat, member);
  }

  returned(seat: Seat): void {
    const member = this.members.get(seat);
    if (member) member.sent = '';
    this.room.run('showing a guild', () => this.show(seat));
  }

  /** Once a second: open pages are told who has come or gone. */
  tick(now: number): void {
    if (now - this.lookedAt < LOOK_AGAIN_MS) return;
    this.lookedAt = now;
    for (const [seat, { looking }] of this.members) {
      if (looking) this.room.run('showing a guild', () => this.show(seat));
    }
  }

  /** One player has blocked another: what invitations there were between them go. */
  async blocked(store: PlayerStore, by: string, other: string): Promise<void> {
    await dropInvitesBetween(store.db, by, other);
    for (const id of [by, other]) this.room.social.tell(id, { kind: 'guild' });
  }

  receive(seat: Seat, raw: unknown): void {
    const request = readGuildRequest(raw);
    if (!request) return;
    const { store } = this.room;
    const member = this.members.get(seat);
    if (!store || !seat.playerId || !member) {
      this.refuse(seat, 'unsaved');
      return;
    }
    if (request.type === 'close') {
      member.looking = false;
      return;
    }
    if (request.type === 'say') {
      this.say(seat, member, request.text);
      return;
    }
    const { playerId } = seat;
    this.room.run('a guild', async () => {
      const over = await member.turns.next();
      try {
        const problem = await this.handle(seat, member, playerId, store, request);
        if (problem) this.refuse(seat, problem);
      } catch (error) {
        const why = whyNot(error);
        if (!why) throw error;
        this.refuse(seat, why);
      } finally {
        over();
      }
    });
  }

  // ------------------------------------------------------------ what is asked

  private async handle(
    seat: Seat,
    member: Member,
    me: string,
    store: PlayerStore,
    request: Exclude<GuildRequest, { type: 'close' | 'say' }>,
  ): Promise<GuildProblem | undefined> {
    const { rules } = this;
    const { db } = store;
    const { house } = member;
    const rank = this.rankOf(seat);
    switch (request.type) {
      case 'look':
        member.looking = true;
        member.sent = '';
        if (house) {
          await passOn(db, rules, house.id);
          await this.reread(house);
        }
        await this.show(seat);
        return undefined;
      case 'find': {
        if (!searches.did(me)) return undefined;
        const now = Date.now();
        const found = await findGuilds(db, request.words, { month: monthOf(now), day: dayOf(now) });
        this.tell(seat, { type: 'list', guilds: found });
        return undefined;
      }
      case 'found': {
        if (house) return 'member';
        if (this.room.isTrading(seat)) return 'trading';
        if (!this.isAtClerk(seat)) return 'away';
        if (seat.host.level < rules.found.level) return 'level';
        const { name, tag, crest, words, joining } = request;
        const wrong = this.checkNames(name, tag);
        if (wrong) return wrong;
        const made = readCrest(crest, rules);
        if (!made || !this.areWords(words)) return 'unknown';
        const { coins } = rules.found;
        // The coins go now, as for any purchase, and come back if it cannot be made.
        if (!seat.bag.spend(coins)) return 'coins';
        const guild = {
          name,
          nameKey: guildNameKey(name),
          tag,
          crest: crestText(made),
          words,
          joining,
        };
        const guildId = await this.writing(seat, (saved, who) =>
          foundGuild(saved.db, who, guild, rules),
        ).catch((error: unknown) => {
          if (whyNot(error)) seat.bag.refund(coins);
          throw error;
        });
        await this.enter(seat, guildId);
        this.room.bagChanged(seat);
        await this.done(seat, request);
        return undefined;
      }
      case 'ask': {
        if (house) return 'member';
        if (seat.host.level < rules.joinLevel) return 'level';
        const { guildId } = request;
        const guild = await guildCard(db, guildId, monthOf(Date.now()));
        if (!guild) return 'gone';
        if (guild.joining === 'closed') return 'closed';
        if (guild.members >= guild.places) return 'full';
        if (guild.joining === 'open') {
          await this.writing(seat, (saved, who) => joinGuild(saved.db, who, guildId, rules));
          await this.enter(seat, guildId);
          this.changed(guildId);
          await this.done(seat, request);
          return undefined;
        }
        const { waiting, today } = await guildAskCounts(db, { playerId: me }, rules);
        if (waiting >= rules.requests.waiting) return 'waiting';
        // Counted here as well: an ask that was taken back has no row.
        if (today >= rules.requests.aDay || !asks.did(seat.accountId ?? me)) return 'day';
        await askGuild(db, me, guildId);
        this.changed(guildId);
        await this.done(seat, request);
        return undefined;
      }
      case 'withdraw': {
        const ask = await guildAsk(db, request.id, rules);
        if (ask?.playerId !== me) return 'gone';
        await dropAsk(db, request.id);
        this.changed(ask.guildId);
        await this.show(seat);
        return undefined;
      }
      case 'answer': {
        const ask = await guildAsk(db, request.id, rules);
        if (ask?.kind === 'invite' && ask.playerId === me) {
          if (!request.yes) {
            await declineInvite(db, request.id);
            this.changed(ask.guildId);
            await this.show(seat);
            return undefined;
          }
          if (house) return 'member';
          await this.writing(seat, (saved, who) =>
            joinGuild(saved.db, who, ask.guildId, rules, request.id),
          );
          await this.enter(seat, ask.guildId);
          this.changed(ask.guildId);
          await this.done(seat, request);
          return undefined;
        }
        if (ask?.kind !== 'request' || !house || ask.guildId !== house.id) return 'gone';
        if (!rank || !mayDo(rank, 'answer')) return 'rank';
        // A no is told to nobody: the row is simply gone.
        if (request.yes) await joinGuild(db, ask.playerId, house.id, rules, request.id);
        else await dropAsk(db, request.id);
        this.room.social.tell(ask.playerId, { kind: 'guild' });
        this.changed(house.id);
        await this.done(seat, request);
        return undefined;
      }
      case 'invite':
      case 'inviteName': {
        if (!house) return 'member';
        if (!rank || !mayDo(rank, 'invite')) return 'rank';
        const { waiting, today } = await guildAskCounts(db, { guildId: house.id }, rules);
        if (waiting >= rules.invites.waiting) return 'waiting';
        if (today >= rules.invites.aDay) return 'day';
        const there =
          request.type === 'invite'
            ? this.room.seat(request.playerId)?.playerId
            : await playerNamed(db, request.name);
        if (there === me) return 'self';
        // The answer is the same whatever stands in the way on the other side.
        await this.done(seat, request);
        if (!there) return undefined;
        const went = await invite(
          db,
          { guildId: house.id, by: me, playerId: there, isFriend: this.room.isFriend(seat, there) },
          xpToReach(rules.joinLevel, this.room.content.levels),
          rules,
        );
        if (went) {
          this.room.social.tell(there, { kind: 'guild' });
          this.changed(house.id);
        }
        return undefined;
      }
      case 'remove': {
        const other = this.memberOf(house, request.ref);
        if (!house || !rank || !other) return 'unknown';
        if (!mayRemove(rank, other.rank)) return 'rank';
        const by = { aDay: rules.removals, month: monthOf(Date.now()) };
        const { fish } = await this.writing(seat, (saved, who) =>
          leaveGuild(saved.db, other.playerId, house.id, { ...by, who }),
        );
        this.room.social.tell(other.playerId, { kind: 'guild' });
        this.room.social.tell(other.playerId, { kind: 'fish', ids: fish });
        this.changed(house.id);
        return undefined;
      }
      case 'rank': {
        const other = this.memberOf(house, request.ref);
        if (!house || !other) return 'unknown';
        await this.writing(seat, (saved, who) =>
          setRank(saved.db, who, house.id, other.playerId, request.rank, rules),
        );
        this.changed(house.id);
        return undefined;
      }
      case 'handOver': {
        const { ref } = request;
        const other = ref === null ? undefined : this.memberOf(house, ref);
        if (!house || (ref !== null && !other)) return 'unknown';
        await this.writing(seat, (saved, who) =>
          chooseHeir(saved.db, who, house.id, other?.playerId ?? null, rules),
        );
        this.changed(house.id);
        return undefined;
      }
      case 'leave': {
        if (!house) return 'member';
        if (this.room.isTrading(seat)) return 'trading';
        const { id } = house;
        const { fish } = await this.writing(seat, (saved, who) => leaveGuild(saved.db, who, id));
        this.exit(seat, member);
        await this.fishBack(seat, fish);
        this.changed(id);
        await this.done(seat, request);
        return undefined;
      }
      case 'rename': {
        if (!house) return 'member';
        const { name, tag } = request;
        const wrong = this.checkNames(name, tag);
        if (wrong) return wrong;
        await this.writing(seat, (saved, who) =>
          renameGuild(saved.db, who, house.id, { name, nameKey: guildNameKey(name), tag }, rules),
        );
        this.changed(house.id);
        await this.done(seat, request);
        return undefined;
      }
      case 'crest': {
        const crest = readCrest(request.crest, rules);
        if (!house || !crest) return 'unknown';
        await this.writing(seat, (saved, who) =>
          setCrest(saved.db, who, house.id, crestText(crest)),
        );
        this.changed(house.id);
        await this.done(seat, request);
        return undefined;
      }
      case 'joining': {
        const { joining, words } = request;
        if (!house || !this.areWords(words)) return 'unknown';
        await this.writing(seat, (saved, who) =>
          setJoining(saved.db, who, house.id, { joining, words }),
        );
        this.changed(house.id);
        return undefined;
      }
      case 'reportLine': {
        const found =
          house && guildLog(house.id)?.report(me, request.lineId, () => this.room.mayReport(seat));
        if (!found) return 'unknown';
        if ('problem' in found) {
          this.tell(seat, { type: 'unsaid', problem: found.problem });
          return undefined;
        }
        const { line, around } = found;
        if (!line.playerId) return 'unknown';
        await store.report({
          reporterId: me,
          reportedId: line.playerId,
          about: { guildId: house.id },
          reason: request.reason,
          said: line.said,
          shown: line.shown,
          context: around.map((kept) => ({
            name: kept.name,
            playerId: kept.playerId ?? null,
            text: kept.shown,
            at: new Date(kept.at).toISOString(),
          })),
        });
        await this.done(seat, request);
        return undefined;
      }
      case 'report': {
        if (!this.room.mayReport(seat)) return 'day';
        const row = await readGuild(db, request.guildId, monthOf(Date.now()), rules);
        const founder = row?.members.find((one) => one.rank === 'founder');
        if (!row || !founder) return 'gone';
        const { id, name, tag, crest } = row.guild;
        await store.report({
          reporterId: me,
          reportedId: founder.playerId,
          kind: 'guild',
          about: { id, name, tag, crest },
          reason: request.reason,
          said: `${name} [${tag}]`,
          shown: `${name} [${tag}]`,
          context: [],
        });
        await this.done(seat, request);
        return undefined;
      }
      case 'pay':
        return this.pay(seat, house, request.coins);
      case 'buy':
        return this.buy(seat, house, request.gearId);
      case 'gift':
        return this.gift(seat, house, request.giftId, request.month);
      case 'prize':
        return this.prize(seat, house, store, me);
      default: {
        const problem = await this.halls.handle(seat, request);
        if (!problem) await this.done(seat, request);
        return problem;
      }
    }
  }

  /** Fish of a player's are in their bag again, by the database: the room takes them in, whatever the bag holds. */
  private async fishBack(seat: Seat, ids: readonly string[]): Promise<void> {
    if (ids.length === 0) return;
    const fish = await this.writing(seat, ({ db }, { playerId }) => fishInBag(db, playerId, ids));
    const back = fish.filter(({ id }) => !seat.bag.fishOf(id));
    if (back.length === 0) return;
    for (const one of back) seat.bag.moveIn(one);
    this.room.bagChanged(seat);
    this.tell(seat, {
      type: 'back',
      fish: back.map((one) => ({ fishId: one.fishId, ...variantOf(one) })),
    });
  }

  /** Puts a write in a player's queue, after the ones before it, and gives what came of it. */
  private writing<T>(
    seat: Seat,
    run: (store: PlayerStore, who: SeatKey) => Promise<T>,
  ): Promise<T> {
    return this.room.writing(seat, run, (error) => whyNot(error) !== undefined);
  }

  private checkNames(name: string, tag: string): GuildProblem | undefined {
    if (!guildNameFits(name, this.rules)) return 'name';
    if (!guildTagFits(tag, this.rules)) return 'tag';
    return checkGuildName(name) || checkTag(tag) ? 'rude' : undefined;
  }

  private areWords(words: readonly string[]): boolean {
    const known = words.every((id) => this.rules.words.some((one) => one.id === id));
    return known && words.length <= this.rules.mostWords && new Set(words).size === words.length;
  }

  private isAtClerk(seat: Seat): boolean {
    return this.room.standsBy(seat, this.rules.clerk);
  }

  // ------------------------------------------------------------ the month

  /** Pays in toward the next size, never more than is missing. */
  private async pay(
    seat: Seat,
    house: House | undefined,
    coins: number,
  ): Promise<GuildProblem | undefined> {
    if (!house) return 'member';
    if (this.room.isTrading(seat)) return 'trading';
    if (seat.bag.coins < coins) return 'coins';
    seat.bag.spend(coins);
    try {
      const { paid } = await this.writing(seat, (saved, who) =>
        payIn(saved.db, who, coins, this.rules),
      );
      seat.bag.refund(coins - paid);
    } catch (error) {
      if (whyNot(error)) seat.bag.refund(coins);
      throw error;
    }
    this.room.bagChanged(seat);
    this.changed(house.id);
    await this.done(seat, { type: 'pay', coins });
    return undefined;
  }

  private async buy(
    seat: Seat,
    house: House | undefined,
    gearId: string,
  ): Promise<GuildProblem | undefined> {
    const gear = this.rules.gear.find(({ id }) => id === gearId);
    if (!house) return 'member';
    if (!gear) return 'unknown';
    if (this.room.isTrading(seat)) return 'trading';
    if (!this.isAtClerk(seat)) return 'away';
    const owns = { bobber: seat.bag.hasBobber(gear.id), rod: seat.bag.owns(gear.id) };
    if (gear.kind === 'bobber' || gear.kind === 'rod') {
      if (owns[gear.kind]) return 'owned';
    } else if (seat.guildThings.has(gear.id)) return 'owned';
    if (!seat.bag.spend(gear.price)) return 'coins';
    try {
      await this.writing(seat, (saved, who) => buyGear(saved.db, who, house.id, gear, this.rules));
    } catch (error) {
      if (whyNot(error)) seat.bag.refund(gear.price);
      throw error;
    }
    this.room.gotGuildThing(seat, gear);
    await this.done(seat, { type: 'buy', gearId });
    return undefined;
  }

  private async gift(
    seat: Seat,
    house: House | undefined,
    giftId: string,
    month: string,
  ): Promise<GuildProblem | undefined> {
    const gift = this.rules.gifts.find(({ id }) => id === giftId);
    if (!house) return 'member';
    if (!gift || !monthsNow().includes(month)) return 'unknown';
    if (this.room.isTrading(seat)) return 'trading';
    const { bait, relic } = gift;
    const { pouch } = seat.bag;
    const most = this.room.content.stock.most;
    const room = relic
      ? most - pouch.count(relic.id)
      : bait
        ? MOST_BAIT - seat.bag.baitCount(bait.id)
        : 0;
    if (relic && room < relic.count) return 'pouch';
    const given = await this.writing(seat, (saved, who) =>
      takeGift(saved.db, who, house.id, { month, gift, room }, this.rules),
    );
    if (bait && given.bait > 0)
      seat.bag.keep({ coins: 0, bait: { id: bait.id, count: given.bait } });
    if (relic) pouch.add({ [relic.id]: given.relics });
    if (given.look) this.room.gotGuildThing(seat, { id: given.look, kind: 'look' });
    this.room.bagChanged(seat);
    await this.done(seat, { type: 'gift', giftId, month });
    return undefined;
  }

  /** The prize of last week's goal if it still waits, or else this week's. */
  private async prize(
    seat: Seat,
    house: House | undefined,
    store: PlayerStore,
    me: string,
  ): Promise<GuildProblem | undefined> {
    if (!house) return 'member';
    if (this.room.isTrading(seat)) return 'trading';
    const { rules } = this;
    const month = await this.readMonth(store, house.id, me);
    const waits = month.goals.find((goal) => this.isPrize(goal));
    const goal = waits && rules.goals.find(({ id }) => id === waits.goalId);
    if (!waits || !goal) return 'points';
    const { bait } = rules.goal;
    const count = Math.min(bait.count, MOST_BAIT - seat.bag.baitCount(bait.id));
    const kept = await this.writing(seat, (saved, who) =>
      takeGoalPrize(
        saved.db,
        who,
        house.id,
        { week: waits.week, part: goalPart(goal, rules), bait: count },
        rules,
      ),
    );
    if (count > 0) seat.bag.keep({ coins: 0, bait: { id: bait.id, count } });
    this.room.bagChanged(seat);
    this.brought(seat, house, kept);
    await this.done(seat, { type: 'prize' });
    return undefined;
  }

  private isPrize({ goalId, reached, taken, mine }: MonthRow['goals'][number]): boolean {
    const goal = this.rules.goals.find(({ id }) => id === goalId);
    return goal !== undefined && reached && !taken && mine >= goalPart(goal, this.rules);
  }

  private readMonth(store: PlayerStore, guildId: string, me: string): Promise<MonthRow> {
    return readMonth(store.db, guildId, me, { months: monthsNow(), week: weekOf(Date.now()) });
  }

  /**
   * What fish landed on one line add to their catcher's guild, for the
   * transaction that saves the catch: points, the month's best fish, and their
   * part in the goal of the week. It gives what is to be told of it once all is
   * saved. Nothing for a player in no guild. Fish out of traps and nets are
   * never asked about: they bring a guild nothing.
   */
  landed(
    seat: Seat,
    fishes: readonly CaughtFish[],
    time: TimeOfDay,
    /** They are a great fish of a hunt. Only the first of its kind in a week scores. */
    hunt?: { scores?: number },
  ): Scoring | undefined {
    const house = this.members.get(seat)?.house;
    if (!house) return undefined;
    const { rules } = this;
    const { fish: all, variants } = this.room.content;
    const now = Date.now();
    const bounty: Bounty = bountyAt(now, rules);
    const week = weekOf(now);
    const goal = goalOf(week, rules);
    const parts = fishes.flatMap((fish) => {
      const species = all.find(({ id }) => id === fish.fishId);
      if (!species) return [];
      const told = { fishId: fish.fishId, grams: fish.grams, ...variantOf(fish) };
      const scored = {
        guildId: house.id,
        month: monthOf(now),
        week,
        points: hunt
          ? hunt.scores === undefined
            ? 0
            : rules.points.hunt
          : fishPoints(species, rules, bounty),
        catches: 1 as const,
        grams: fish.grams,
        rarest: this.room.rarenessOf(fish),
        fish: told,
      };
      const isGreat = GREAT.has(species.rarity) || isNews(fish, variants, species.rarity);
      return [{ scored, told, isGreat, counts: countsFor(goal, fish, species.rarity, time) }];
    });
    return async (tx, playerId) => {
      let kept = 0;
      for (const { scored } of parts) {
        kept += await score(tx, playerId, scored, rules.points.aWeek);
      }
      const counted = parts.filter(({ counts }) => counts).length;
      const isMet = await this.addToGoal(tx, house, playerId, week, counted);
      return () => {
        this.brought(seat, house, kept);
        if (isMet) this.note(house, 'goal');
        for (const { told, isGreat } of parts) {
          if (isGreat) this.note(house, 'fish', playerId, { fish: told });
        }
      };
    };
  }

  /**
   * What jobs of the week or a beaten boss add to a player's guild, for the
   * transaction that pays the player for them.
   */
  worked(seat: Seat, what: 'task' | 'boss', count: number): Scoring | undefined {
    const house = this.members.get(seat)?.house;
    if (!house || count < 1) return undefined;
    const { rules } = this;
    const now = Date.now();
    const week = weekOf(now);
    const scored = {
      guildId: house.id,
      month: monthOf(now),
      week,
      points: rules.points[what] * count,
      catches: 0 as const,
    };
    const counts = what === 'task' && goalOf(week, rules).counts.of === 'tasks';
    return async (tx, playerId) => {
      const kept = await score(tx, playerId, scored, rules.points.aWeek);
      const isMet = await this.addToGoal(tx, house, playerId, week, counts ? count : 0);
      return () => {
        this.brought(seat, house, kept);
        if (isMet) this.note(house, 'goal');
      };
    };
  }

  /** Adds to the goal of the week, and says whether that met it. */
  private async addToGoal(
    tx: Transaction,
    house: House,
    playerId: string,
    week: number,
    count: number,
  ): Promise<boolean> {
    if (count < 1) return false;
    const goal = goalOf(week, this.rules);
    // The goal's size is fixed by whoever adds to it first in the week.
    const target = goalTarget(goal, house.row?.active ?? 0, this.rules);
    const who = { playerId, guildId: house.id };
    const part = await addToGoal(tx, who, { week, id: goal.id, target }, count);
    return part.done >= part.target && part.done - count < part.target;
  }

  /** Tells a player what they brought their guild, and now and then brings its best month up to date. */
  private brought(seat: Seat, house: House, points: number): void {
    if (points <= 0) return;
    seat.guildPoints += points;
    this.tell(seat, { type: 'points', points, guild: house.row?.guild.name ?? '' });
    const now = Date.now();
    if (now - house.bestAt < BEST_EVERY_MS) return;
    house.bestAt = now;
    const { store } = this.room;
    if (!store) return;
    this.room.run('adding up a guild', async () => {
      await ratingOf(store.db, house.id, monthOf(now));
    });
  }

  /** Writes a line of news, and has every room with a member read it. */
  private note(house: House, kind: GuildNews['kind'], playerId?: string, about?: object): void {
    const { store } = this.room;
    if (!store) return;
    this.room.run('writing news of a guild', async () => {
      await addNews(store.db, house.id, kind, playerId, about);
      this.changed(house.id);
    });
  }

  // ------------------------------------------------------------ chat

  /**
   * Says something to the guild, wherever its members are. The filter and the
   * limits are those of open chat, counted together with it.
   */
  private say(seat: Seat, { house }: Member, text: string): void {
    const name = this.room.player(seat.id)?.name ?? NO_NAME;
    const { playerId } = seat;
    if (!house || !playerId) {
      this.refuse(seat, 'member');
      return;
    }
    const screened = this.room.screen(seat, text);
    if ('problem' in screened) {
      this.tell(seat, { type: 'unsaid', problem: screened.problem });
      return;
    }
    this.room.social.tellGuild(house.id, {
      kind: 'line',
      playerId,
      name,
      said: text,
      text: screened.text,
      not: seat.blocks
        .flatMap(({ playerIds }) => playerIds)
        .filter((id) => house.row?.members.some((member) => member.playerId === id)),
    });
  }

  /** A line said by a member, here or in another sea: to every member here not blocked either way. */
  private heardLine(
    house: House,
    { playerId, name, shown, id }: KeptLine,
    not: readonly string[],
  ): void {
    // Whoever left, or was put out, a moment ago is heard no more, and hears no more.
    if (!house.row?.members.some((member) => member.playerId === playerId)) return;
    for (const seat of house.seats) {
      if (playerId && this.room.hasBlocked(seat, playerId)) continue;
      if (seat.playerId && not.includes(seat.playerId)) continue;
      this.tell(seat, {
        type: 'line',
        line: { id, name, text: shown, ...(seat.playerId === playerId && { mine: true }) },
      });
    }
  }

  // ------------------------------------------------------------ coming and going

  private async enter(seat: Seat, guildId: string): Promise<void> {
    const member = this.members.get(seat);
    if (!member || member.house?.id === guildId) return;
    this.exit(seat, member);
    let house = this.houses.get(guildId);
    if (!house) {
      const made: House = {
        id: guildId,
        row: undefined,
        seats: new Set(),
        deaf: () => {},
        bestAt: 0,
      };
      made.deaf = hearGuild(this.room.social, guildId, (nudge, line) =>
        this.heard(made, nudge, line),
      );
      this.houses.set(guildId, made);
      house = made;
    }
    house.seats.add(seat);
    member.house = house;
    await this.reread(house);
  }

  private exit(seat: Seat, member: Member): void {
    const { house } = member;
    delete member.house;
    this.wear(seat, undefined);
    if (!house) return;
    house.seats.delete(seat);
    if (house.seats.size > 0) return;
    house.deaf();
    this.houses.delete(house.id);
  }

  /** The room heard that something about a player's own membership has changed: it looks which. */
  private async refind(seat: Seat): Promise<void> {
    const { store } = this.room;
    const member = this.members.get(seat);
    if (!store || !seat.playerId || !member) return;
    const now = await membershipOf(store.db, seat.playerId);
    if (this.members.get(seat) !== member) return;
    const before = member.house?.id;
    if (now) await this.enter(seat, now.guildId);
    else if (member.house) {
      this.exit(seat, member);
      this.tell(seat, { type: 'putOut' });
    }
    if (now && now.guildId === before && member.house) await this.reread(member.house);
    else await this.show(seat);
  }

  private heard(house: House, nudge: GuildNudge, line?: KeptLine): void {
    if (nudge.kind === 'line') {
      if (line) this.heardLine(house, line, nudge.not);
    } else if (nudge.kind === 'changed') this.room.run('reading a guild', () => this.reread(house));
  }

  /** Every room with a member of the guild reads it again. */
  private changed(guildId: string): void {
    this.room.social.tellGuild(guildId, { kind: 'changed' });
  }

  /** Reads a guild again and shows its members here what is new. */
  private async reread(house: House): Promise<void> {
    const { store } = this.room;
    if (!store) return;
    house.row = await readGuild(store.db, house.id, monthOf(Date.now()), this.rules);
    for (const seat of [...house.seats]) {
      const member = this.members.get(seat);
      if (!member) continue;
      const isIn = house.row?.members.some(({ playerId }) => playerId === seat.playerId);
      if (isIn) this.wear(seat, house.row);
      // Put out a moment ago: their own word of it is on its way, and says what comes back.
      else continue;
      await this.show(seat);
    }
  }

  /** The tag and the crest everybody sees. */
  private wear(seat: Seat, row: GuildRow | undefined): void {
    const player = this.room.player(seat.id);
    if (!player) return;
    player.tag = row?.guild.tag ?? '';
    player.crest = row?.guild.crest ?? '';
    this.room.showFlag(seat);
  }

  // ------------------------------------------------------------ showing

  private async show(seat: Seat): Promise<void> {
    const { store } = this.room;
    const member = this.members.get(seat);
    if (!store || !seat.playerId || !member) return;
    const { playerId: me } = seat;
    const { house } = member;
    const row = house?.row;
    const guild = house && row ? await this.viewOf(seat, me, house, row, store) : null;
    // Whoever is in a guild is asked nothing more.
    const asks = guild ? [] : await guildAsksOf(store.db, me, monthOf(Date.now()), this.rules);
    const message: GuildMessage = {
      type: 'guild',
      guild,
      invites: asks
        .filter(({ kind }) => kind === 'invite')
        .map(({ id, from, guild: one }) => ({ id, from: from ?? NO_NAME, guild: one })),
      asked: asks
        .filter(({ kind }) => kind === 'request')
        .map(({ id, guild: one }) => ({ id, guild: one })),
      things: [...seat.guildThings],
      earned: seat.guildPoints,
    };
    const text = JSON.stringify(message);
    if (this.members.get(seat) !== member || text === member.sent) return;
    member.sent = text;
    this.tell(seat, message);
  }

  private async viewOf(
    seat: Seat,
    me: string,
    house: House,
    { guild, members, asks, news, active }: GuildRow,
    store: PlayerStore,
  ): Promise<GuildView | null> {
    const { rules } = this;
    const mine = members.find(({ playerId }) => playerId === me);
    if (!mine) return null;
    const now = Date.now();
    const month = await this.readMonth(store, house.id, me);
    const best = [...members].sort((a, b) => b.points - a.points).slice(0, SHOWN_POINTS);
    const hidden = (playerId: string): boolean => this.room.hasBlocked(seat, playerId);
    const roll: GuildMemberView[] = [];
    for (const { playerId, name, privacy, rank, points } of members) {
      const here = [...this.room.seats()].some((one) => one.playerId === playerId);
      const online =
        here || (privacy.online && (await this.room.social.where(playerId)) !== undefined);
      roll.push({
        ref: this.refOf(playerId),
        name: name ?? this.nameHere(playerId) ?? NO_NAME,
        rank,
        here,
        online,
        ...(playerId === me && { mine: true as const }),
        ...((playerId === me || best.some((one) => one.playerId === playerId)) &&
          points > 0 && { points }),
      });
    }
    const week = weekOf(now);
    const goal = goalOf(week, rules);
    const underWay = month.goals.find((one) => one.week === week);
    const rating = members.reduce((sum, { points }) => sum + points, 0);
    const dues =
      guild.heirId && guild.heirAt && guild.heirAt.getTime() <= now ? guild.heirId : undefined;
    const successor =
      mine.rank === 'founder'
        ? heirOf(
            members.map(({ playerId, rank, joinedAt }) => ({
              id: playerId,
              rank,
              since: joinedAt,
            })),
            dues,
          )
        : undefined;
    const nameOf = (playerId: string | null | undefined): string | undefined => {
      const found = members.find((one) => one.playerId === playerId);
      return found && (found.name ?? this.nameHere(found.playerId) ?? NO_NAME);
    };
    const heir = nameOf(guild.heirId);
    const answers = mayDo(mine.rank, 'answer');
    return {
      id: guild.id,
      name: guild.name,
      tag: guild.tag,
      crest: guild.crest,
      words: guild.words,
      joining: guild.joining as GuildCard['joining'],
      members: members.length,
      places: guild.places,
      rating,
      rank: mine.rank,
      roll,
      best: Math.max(guild.best, rating),
      purse: guild.purse,
      since: mine.joinedAt,
      mine: {
        points: mine.points,
        left: Math.max(0, rules.points.aWeek - month.week),
      },
      goal: {
        id: underWay?.goalId ?? goal.id,
        target: underWay?.target ?? goalTarget(goal, active, rules),
        done: underWay?.done ?? 0,
        mine: underWay?.mine ?? 0,
      },
      prizes: month.goals.filter((one) => this.isPrize(one)).length,
      gifts: month.months,
      ...(heir && guild.heirAt && { heir: { name: heir, at: guild.heirAt.getTime() } }),
      ...(successor && { successor: nameOf(successor.id) ?? NO_NAME }),
      asks: answers ? asks.map(({ id, name, kind }) => ({ id, name: name ?? NO_NAME, kind })) : [],
      news: news.flatMap(({ at, kind, playerId, name, about }) => {
        if (playerId && hidden(playerId)) return [];
        // Who put whom out is for the server to know.
        const more = kind === 'fish' || kind === 'place' ? (about as object) : {};
        const who = name ?? (playerId ? (this.nameHere(playerId) ?? NO_NAME) : undefined);
        return [{ at, kind, ...(who && { name: who }), ...more } as GuildNews];
      }),
    };
  }

  private nameHere(playerId: string): string | undefined {
    const seat = [...this.room.seats()].find((one) => one.playerId === playerId);
    return seat && this.room.player(seat.id)?.name;
  }

  private refOf(playerId: string): string {
    const known = this.refs.get(playerId);
    if (known) return known;
    const ref = randomUUID();
    this.refs.set(playerId, ref);
    this.byRef.set(ref, playerId);
    return ref;
  }

  private memberOf(house: House | undefined, ref: string) {
    const playerId = this.byRef.get(ref);
    return house?.row?.members.find((member) => member.playerId === playerId);
  }

  /** What was asked has been done: said, and the page is shown how things stand. */
  private async done(seat: Seat, { type }: GuildRequest): Promise<void> {
    this.tell(seat, { type: 'done', what: type });
    await this.show(seat);
  }

  private refuse(seat: Seat, problem: GuildProblem): void {
    this.tell(seat, { type: 'refused', problem });
  }

  private tell(seat: Seat, message: GuildMessage): void {
    this.room.send(seat, ROOM.guild, message);
  }
}

/** This month and the last one: gifts are taken for either. */
function monthsNow(now = Date.now()): string[] {
  const month = monthOf(now);
  const [year = 0, number = 1] = month.split('-').map(Number);
  return [month, monthOf(Date.UTC(year, number - 2, 1))];
}

/** Catches the whole guild reads of, besides those so special that the island hears of them. */
const GREAT: ReadonlySet<RarityId> = new Set(['legendary', 'mythic']);

/** Why a rule of the database's or of guilds stands against something, if that is what an error says. */
function whyNot(error: unknown): GuildProblem | undefined {
  if (error instanceof NotDone) return error.why;
  if (error instanceof NotEnoughCoins) return 'coins';
  if (databaseCode(error) !== '23505') return undefined;
  // The indexes that can be in the way: the key of a member, or a guild's name and tag.
  const words = String((error as { cause?: unknown }).cause ?? error);
  return words.includes('guild_members') ? 'member' : 'taken';
}
