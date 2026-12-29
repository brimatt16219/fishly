import { matchMaker } from '@colyseus/core';
import { SOCIAL } from '@fishly/content';
import {
  type FriendLink,
  type FriendView,
  type PeopleMessage,
  type PeopleProblem,
  type PeopleRequest,
  PRIVACY,
  type Privacy,
  ROOM,
  readPeopleRequest,
} from '@fishly/shared';
import { dropLink, followLink, linkOf, makeLink } from '../db/friendLinks.ts';
import {
  acceptFriend,
  areBlocked,
  askCounts,
  askFriend,
  endFriend,
  type FriendRow,
  listFriends,
  playerNamed,
  setPrivacy,
  takesAsk,
} from '../db/friends.ts';
import type { PlayerStore } from '../db/PlayerStore.ts';
import { Often } from '../social/Often.ts';
import { Turns } from '../social/Turns.ts';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';

const DAY_MS = 24 * 60 * 60_000;
const HOUR_MS = 60 * 60_000;
/** While the panel is open, how often it is looked where friends are, in milliseconds. */
const LOOK_AGAIN_MS = 5000;
/** A name for a stand-in who has none that is saved. */
const NO_NAME = 'Unnamed player';

/** The ticket a room gives for a place in another: only servers ever see what is in it. */
export interface Ticket {
  playerId: string;
  /** The friend to be put down near. */
  near: string;
  standIn: boolean;
  noCrates: boolean;
}

/** What the room keeps of one player's friends. */
interface Known {
  privacy: Privacy;
  rows: FriendRow[];
  /** Their own link, while it works. */
  link: FriendLink | undefined;
  /** The panel is open. */
  looking: boolean;
  /** The list as last sent, so the same is not sent twice. */
  sent: string;
  deaf: () => void;
  /** What its page asks is done one after another. */
  turns: Turns;
}

/** How often a player asked and moved, in whichever room of the game. */
const asks = new Often(SOCIAL.friends.aDay, DAY_MS).shared('friends asked');
const moves = new Often(1, SOCIAL.friends.moveSeconds * 1000).shared('moves');
/** Links opened, and links of one's own made and taken back. */
const opened = new Often(SOCIAL.friends.link.tries, HOUR_MS).shared('links opened');
const linked = new Often(SOCIAL.friends.link.tries, HOUR_MS).shared('links made');

/** Friends: asking, the list, and joining one who is in another sea. */
export class People {
  private readonly room: Around;
  private readonly known = new Map<Seat, Known>();
  private lookedAt = 0;

  constructor(room: Around) {
    this.room = room;
  }

  private get rules() {
    return this.room.content.social.friends;
  }

  privacyOf(seat: Seat): Privacy {
    return this.known.get(seat)?.privacy ?? PRIVACY;
  }

  /** Whether two players here are friends. */
  areFriends(seat: Seat, other: Seat): boolean {
    return (this.known.get(seat)?.rows ?? []).some(
      ({ state, accountId }) => state === 'friends' && accountId === other.accountId,
    );
  }

  friendsOf(seat: Seat): number {
    return (this.known.get(seat)?.rows ?? []).filter(({ state }) => state === 'friends').length;
  }

  /** Whether they are friends with whoever has this character, who need not be here. */
  isFriend(seat: Seat, id: string): boolean {
    return (this.known.get(seat)?.rows ?? []).some(
      ({ state, playerIds }) => state === 'friends' && playerIds.includes(id),
    );
  }

  /** A player sat down: they are found here from now on, and hear what happens to their friends. */
  arrived(seat: Seat, privacy: Privacy): void {
    const { playerId } = seat;
    const { social, roomId } = this.room;
    const turns = new Turns();
    const known: Known = {
      privacy,
      rows: [],
      link: undefined,
      looking: false,
      sent: '',
      deaf: () => {},
      turns,
    };
    this.known.set(seat, known);
    if (!playerId) {
      this.send(seat);
      return;
    }
    known.deaf = social.hear(playerId, ({ kind }) => {
      if (kind !== 'friends') return;
      this.room.run('reading friends', () => this.read(seat));
    });
    this.room.run('saying where a player is', () => social.here(playerId, roomId));
    this.room.run('reading friends', () => this.read(seat, true));
  }

  left(seat: Seat): void {
    const { playerId } = seat;
    this.known.get(seat)?.deaf();
    this.known.delete(seat);
    const { social, roomId } = this.room;
    if (playerId)
      this.room.run('forgetting where a player was', () => social.gone(playerId, roomId));
  }

  /** The page is back after a drop: what it was sent meanwhile is lost. */
  returned(seat: Seat): void {
    const known = this.known.get(seat);
    if (known) known.sent = '';
    this.send(seat);
  }

  /** Twice a minute: the notes of who plays here are written again before they lapse. */
  renew(): void {
    for (const { playerId } of this.known.keys()) {
      if (!playerId) continue;
      this.room.run('saying where a player is', () =>
        this.room.social.here(playerId, this.room.roomId),
      );
    }
  }

  /** Once a second: an open panel is told where friends have got to. */
  tick(now: number): void {
    if (now - this.lookedAt < LOOK_AGAIN_MS) return;
    this.lookedAt = now;
    for (const [seat, { looking }] of this.known) if (looking) this.send(seat);
  }

  receive(seat: Seat, raw: unknown): void {
    const request = readPeopleRequest(raw);
    if (!request) return;
    if (request.type === 'look' || request.type === 'close') {
      const known = this.known.get(seat);
      if (known) known.looking = request.type === 'look';
      if (request.type === 'look') this.returned(seat);
      return;
    }
    const { store } = this.room;
    if (!store || !seat.playerId) {
      this.refuse(seat, 'unsaved');
      return;
    }
    const { playerId } = seat;
    this.room.run('friends', async () => {
      const over = await this.known.get(seat)?.turns.next();
      try {
        const problem = await this.handle(seat, playerId, store, request);
        if (problem) this.refuse(seat, problem);
      } finally {
        over?.();
      }
    });
  }

  /** Somebody who joined to be with a friend has sat down: the friend is told, and nobody else. */
  came(seat: Seat, friend: Seat): void {
    this.tell(friend, { type: 'came', name: this.room.player(seat.id)?.name ?? NO_NAME });
  }

  /** A block ends a friendship and every ask between two, and tells the other nothing. */
  async blocked(store: PlayerStore, by: string, other: string): Promise<void> {
    if (!(await endFriend(store.db, { with: other }, by))) return;
    this.nudge(by);
    this.nudge(other);
  }

  private async handle(
    seat: Seat,
    me: string,
    store: PlayerStore,
    request: Exclude<PeopleRequest, { type: 'look' | 'close' }>,
  ): Promise<PeopleProblem | undefined> {
    switch (request.type) {
      case 'ask': {
        const other = this.room.seat(request.playerId);
        if (!other?.playerId) return 'left';
        if (other.playerId === me) return 'self';
        return this.ask(seat, me, store, async () => other.playerId);
      }
      case 'askName': {
        const mine = this.room.player(seat.id)?.name ?? '';
        if (request.name.toLowerCase() === mine.toLowerCase()) return 'self';
        return this.ask(seat, me, store, () => playerNamed(store.db, request.name));
      }
      case 'answer': {
        if (!request.yes) {
          // Nobody is nudged: a no is never told.
          await endFriend(store.db, { id: request.id }, me);
          await this.read(seat);
          return undefined;
        }
        const made = await acceptFriend(store.db, request.id, me, this.rules);
        if (made === 'most') return 'most';
        if (made !== 'gone') this.nudge(made.playerId);
        await this.read(seat);
        return undefined;
      }
      case 'end': {
        const other = await endFriend(store.db, { id: request.id }, me);
        await this.read(seat);
        if (other) this.nudge(other);
        return undefined;
      }
      case 'join':
        return this.join(seat, me, store, request.id);
      case 'link':
      case 'unlink': {
        if (!linked.did(seat.accountId ?? me)) return 'links';
        if (request.type === 'link') await makeLink(store.db, me, this.rules);
        else await dropLink(store.db, me);
        await this.read(seat);
        return undefined;
      }
      case 'follow':
        return this.follow(seat, me, store, request.token);
      case 'privacy': {
        const known = this.known.get(seat);
        if (known) known.privacy = request.privacy;
        this.room.write(seat, (saved, who) => setPrivacy(saved.db, who, request.privacy));
        this.send(seat);
        return undefined;
      }
      case 'report': {
        const other = this.room.seat(request.playerId);
        const reportedId = other?.playerId;
        if (!other || !reportedId) return 'left';
        if (other.accountId === seat.accountId) return 'self';
        if (!this.room.mayReport(seat)) return 'reports';
        const name = this.room.player(other.id)?.name ?? NO_NAME;
        await store.report({
          reporterId: me,
          reportedId,
          kind: request.kind,
          reason: request.reason,
          said: name,
          shown: name,
          context: [],
        });
        this.tell(seat, { type: 'reported' });
        return undefined;
      }
    }
  }

  /**
   * Asks somebody to be friends. The player's own limits are told; whatever
   * is in the way on the other side is not, and the answer is 'sent' all the
   * same, before anything about the other has been looked up.
   */
  private async ask(
    seat: Seat,
    me: string,
    store: PlayerStore,
    find: () => Promise<string | undefined>,
  ): Promise<PeopleProblem | undefined> {
    const { rules } = this;
    const mine = await askCounts(store.db, me, rules);
    if (mine.friends >= rules.most) return 'most';
    if (mine.out >= rules.sent) return 'waiting';
    // Counted here too, since an ask that was taken back leaves no row.
    if (mine.today >= rules.aDay || !asks.did(seat.accountId ?? me)) return 'day';
    this.tell(seat, { type: 'sent' });
    const other = await find();
    if (!other || other === me) return undefined;
    const here = [...this.room.seats()].some(({ playerId }) => playerId === other);
    if (!(await takesAsk(store.db, { from: me, to: other, here }, rules))) return undefined;
    const asked = await askFriend(store.db, me, other, rules);
    if (asked !== 'quiet') this.nudge(other);
    await this.read(seat);
    return undefined;
  }

  /** Somebody came by a link: the two are friends, and they go to the sea of whoever made it if they can. */
  private async follow(
    seat: Seat,
    me: string,
    store: PlayerStore,
    token: string,
  ): Promise<PeopleProblem | undefined> {
    if (!opened.did(seat.accountId ?? me)) return 'links';
    const made = await followLink(store.db, token, me, this.rules);
    if (typeof made === 'string') return made;
    this.nudge(made.playerId);
    await this.read(seat);
    const friend = this.known.get(seat)?.rows.find(({ playerId }) => playerId === made.playerId);
    if (!friend) return undefined;
    const stays = await this.join(seat, me, store, friend.id);
    if (stays) this.tell(seat, { type: 'linked', name: friend.name ?? NO_NAME, stays });
    return undefined;
  }

  /** Holds a place in a friend's sea, and gives the page its ticket. */
  private async join(
    seat: Seat,
    me: string,
    store: PlayerStore,
    id: string,
  ): Promise<PeopleProblem | undefined> {
    await this.read(seat);
    const friend = this.known
      .get(seat)
      ?.rows.find((row) => row.id === id && row.state === 'friends');
    if (!friend) return 'left';
    const { privacy, playerId } = friend;
    if (privacy.joins === 'nobody' || (await areBlocked(store.db, me, playerId))) return 'shut';
    const where = await this.room.social.where(playerId);
    if (!where || !privacy.online) return 'left';
    if (where === this.room.roomId) return 'here';
    if (seat.host.busy || this.room.isTrading(seat) || this.isSailing(seat)) return 'busy';
    if (!moves.allows(me)) return 'wait';
    const room = await matchMaker.driver.findOne({ roomId: where });
    if (!room) return 'left';
    const ticket: Ticket = {
      playerId: me,
      near: playerId,
      standIn: seat.standIn,
      noCrates: seat.noCrates,
    };
    let reservation: unknown;
    try {
      reservation = await matchMaker.reserveSeatFor(room, {}, ticket);
    } catch {
      return 'full';
    }
    moves.did(me);
    seat.host.pullIn('You went to join a friend.');
    this.tell(seat, { type: 'seat', name: friend.name ?? NO_NAME, reservation });
    return undefined;
  }

  private isSailing(seat: Seat): boolean {
    const ownerId = seat.aboard?.ownerId;
    return ownerId !== undefined && this.room.fleet.underWay(ownerId, performance.now());
  }

  private nudge(playerId: string): void {
    this.room.social.tell(playerId, { kind: 'friends' });
  }

  /** Reads the list again, says what is new in it, and sends it. */
  private async read(seat: Seat, first = false): Promise<void> {
    const { store } = this.room;
    if (!store || !seat.playerId) return;
    const rows = await listFriends(store.db, seat.playerId, this.rules);
    const link = await linkOf(store.db, seat.playerId, this.rules);
    const known = this.known.get(seat);
    // They may have left while it was read.
    if (!known) return;
    const before = new Map(known.rows.map((row) => [row.id, row.state]));
    known.rows = rows;
    known.link = link;
    if (!first) {
      for (const { id, name, state } of rows) {
        const was = before.get(id);
        if (state === was) continue;
        if (state === 'friends') this.tell(seat, { type: 'friends', name: name ?? NO_NAME });
        else if (state === 'asked') this.tell(seat, { type: 'asked', id, name: name ?? NO_NAME });
      }
    }
    await this.show(seat);
  }

  private send(seat: Seat): void {
    this.room.run('showing friends', () => this.show(seat));
  }

  /** Sends the lists as they stand, unless the page has the very same. */
  private async show(seat: Seat): Promise<void> {
    const known = this.known.get(seat);
    if (!known) return;
    const friends: FriendView[] = [];
    for (const row of known.rows) {
      if (row.state === 'friends') friends.push(await this.viewOf(row));
    }
    const named = (state: FriendRow['state']): { id: string; name: string }[] =>
      known.rows
        .filter((row) => row.state === state)
        .map(({ id, name }) => ({ id, name: name ?? NO_NAME }));
    const message: PeopleMessage = {
      type: 'people',
      friends,
      asks: named('asked'),
      sent: named('sent'),
      privacy: known.privacy,
      ...(known.link && { link: known.link }),
    };
    const text = JSON.stringify(message);
    if (text === known.sent) return;
    known.sent = text;
    this.tell(seat, message);
  }

  private async viewOf({ id, playerId, accountId, name, privacy }: FriendRow): Promise<FriendView> {
    const joins = privacy.joins === 'friends';
    const here = [...this.room.seats()].find((seat) => seat.accountId === accountId);
    const shown = (here && this.room.player(here.id)?.name) ?? name ?? NO_NAME;
    if (here) {
      return { id, name: shown, where: 'here', joins: false, ...(joins && { playerId: here.id }) };
    }
    const playing = privacy.online && (await this.room.social.where(playerId)) !== undefined;
    return {
      id,
      name: shown,
      where: playing ? 'elsewhere' : 'away',
      joins: playing && joins,
    };
  }

  private refuse(seat: Seat, problem: PeopleProblem): void {
    this.tell(seat, { type: 'refused', problem });
  }

  private tell(seat: Seat, message: PeopleMessage): void {
    this.room.send(seat, ROOM.people, message);
  }
}
