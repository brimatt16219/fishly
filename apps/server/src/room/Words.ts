import { keepsOut, ROOM, readWordRequest, type Word, type WordMessage } from '@fishly/shared';
import { heldBy, readWord, type Standing, standingOf } from '../db/sanctions.ts';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';

/** A name for a stand-in who has none that is saved. */
const NO_NAME = 'Unnamed player';

interface Known {
  deaf: () => void;
  muted?: Word;
  offBoards: boolean;
  /** What the page was last sent, so the same is not sent twice. */
  sent: string;
}

/**
 * What the owner has said of the players here (task 4.14). The room looks
 * every few seconds, and at once when the owner's page says that something
 * changed, so that it holds for somebody who is playing, whichever server
 * they are on. The database says what holds; nothing is worked out from memory
 * but the end of a mute, which comes by itself.
 */
export class Words {
  private readonly room: Around;
  private readonly known = new Map<Seat, Known>();
  private looking = false;
  private again = false;

  constructor(room: Around) {
    this.room = room;
  }

  arrived(seat: Seat): void {
    const known: Known = { deaf: () => {}, offBoards: false, sent: '' };
    this.known.set(seat, known);
    if (!seat.playerId) return;
    known.deaf = this.room.social.hear(seat.playerId, ({ kind }) => {
      if (kind === 'words') this.look();
      // The owner needs their place for a moment: the page goes, and comes back by itself.
      else if (kind === 'away') this.room.reload(seat);
    });
    this.look();
  }

  left(seat: Seat): void {
    this.known.get(seat)?.deaf();
    this.known.delete(seat);
  }

  /** The page is back after a drop: what it was sent meanwhile is lost. */
  returned(seat: Seat): void {
    const known = this.known.get(seat);
    if (known) known.sent = '';
    this.look();
  }

  /** Until when a player may not write, if they may not. */
  muted(seat: Seat): Word | undefined {
    const word = this.known.get(seat)?.muted;
    return word && (word.until === undefined || word.until > Date.now()) ? word : undefined;
  }

  isOffBoards(seat: Seat): boolean {
    return this.known.get(seat)?.offBoards === true;
  }

  receive(seat: Seat, raw: unknown): void {
    const request = readWordRequest(raw);
    const { playerId } = seat;
    if (!request || !playerId) return;
    this.room.run('noting that a word was read', async () => {
      if (this.room.store) await readWord(this.room.store.db, playerId, request.id);
    });
  }

  /** Reads how everybody here stands. Asked again while it reads, it reads once more. */
  look(): void {
    if (this.looking) {
      this.again = true;
      return;
    }
    const { store } = this.room;
    const seats = [...this.known.keys()].filter(({ playerId }) => playerId !== undefined);
    if (!store || seats.length === 0) return;
    this.looking = true;
    this.room.run('reading what the owner has said', async () => {
      try {
        const found = await standingOf(
          store.db,
          seats.map(({ playerId }) => playerId ?? ''),
        );
        for (const seat of seats) {
          const standing = found.get(seat.playerId ?? '');
          if (standing) this.heard(seat, standing);
        }
      } finally {
        this.looking = false;
        if (this.again) {
          this.again = false;
          this.look();
        }
      }
    });
  }

  private heard(seat: Seat, { name, words, leaving }: Standing): void {
    const known = this.known.get(seat);
    // They may have left while it was read.
    if (!known) return;
    // They asked for their account to be deleted, on this page or another: they are signed out.
    if (leaving) {
      this.room.reload(seat);
      return;
    }
    const player = this.room.player(seat.id);
    // A name that was taken away, or changed in Settings, is seen by everybody at once.
    if (player && name !== null && player.name !== name) player.name = name;
    const about = {
      name: name ?? player?.name ?? NO_NAME,
      ...(this.room.appeals && { appeals: this.room.appeals }),
    };
    const held = heldBy(words);
    if (held) {
      this.room.hold(seat, { type: 'held', word: held, ...about });
      return;
    }
    const mutes = words.map(({ word }) => word).filter(({ kind }) => kind === 'mute');
    const muted = mutes.sort((a, b) => (b.until ?? 0) - (a.until ?? 0))[0];
    if (muted) known.muted = muted;
    else delete known.muted;
    known.offBoards = words.some(({ word }) => word.kind === 'boards');
    const message: WordMessage = {
      type: 'words',
      ...(muted && { muted }),
      unread: words.filter(({ read, word }) => !read && !keepsOut(word)).map(({ word }) => word),
      ...about,
    };
    const text = JSON.stringify(message);
    // Nothing to say to somebody of whom nothing was ever said.
    if (text === known.sent || (known.sent === '' && words.length === 0)) return;
    known.sent = text;
    this.room.send(seat, ROOM.word, message);
  }
}
