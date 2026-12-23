import { RULES } from '@fishly/content';
import {
  mutedLine,
  type NoteMessage,
  type Word,
  type WordFor,
  type WordMessage,
  wordLines,
} from '@fishly/shared';
import type { ChatPanel } from '../ui/ChatPanel';
import type { NoticePanel } from '../ui/NoticePanel';
import type { SignIn } from '../ui/SignIn';
import { deviceKind, NotePanel } from './NotePanel';
import { moment, WordPanel } from './WordPanel';

/** How often it is looked whether a word that waits can be shown. */
const LOOK_MS = 500;

/** What the page lends it. */
interface World {
  link: {
    readWord(id: string): void;
    sendNote(text: string, device: ReturnType<typeof deviceKind>): boolean;
  };
  chat: ChatPanel;
  signIn: SignIn;
  notices: NoticePanel;
  /** Nothing else is on the screen that a word would cover or cut short. */
  isFree: () => boolean;
  /** Puts the panels away and calls off a cast, as opening another one does. */
  shut: () => void;
  /** Says a line under the player panel. */
  say: (words: string) => void;
  /** Shows the player's own name, after it was changed. */
  named: (name: string) => void;
  signOut: () => void;
}

/**
 * What passes between a player and the person who runs the game: their word
 * on this player, the notes sent to them, and the rules.
 */
export class Desk {
  readonly words: WordPanel;
  readonly note: NotePanel;
  private readonly world: World;
  private unread: Word[] = [];
  private about: WordFor = { name: '' };
  private muted: Word | undefined;

  constructor(world: World) {
    this.world = world;
    this.words = new WordPanel((id) => {
      this.unread = this.unread.filter((word) => word.id !== id);
      world.link.readWord(id);
    });
    this.note = new NotePanel({
      send: (text) =>
        world.link.sendNote(
          text,
          deviceKind(
            window.matchMedia('(pointer: coarse)').matches,
            Math.min(window.screen.width, window.screen.height),
          ),
        ),
    });
    document.body.append(this.words.element, this.note.element);
    setInterval(() => this.next(), LOOK_MS);
  }

  get isOpen(): boolean {
    return this.words.isOpen || this.note.isOpen;
  }

  /** Puts the note away with the other panels. A word stays until it is read. */
  close(): void {
    this.note.close();
  }

  writeNote(): void {
    this.world.shut();
    this.note.open();
  }

  showRules(): void {
    this.world.shut();
    this.world.notices.open(RULES.title, RULES.lines);
  }

  heard(message: WordMessage): void {
    if (message.type === 'held') {
      this.held(message);
      return;
    }
    const { name, appeals, muted, unread } = message;
    this.about = { name, ...(appeals && { appeals }) };
    this.world.named(name);
    if (this.muted && !muted) this.world.say('You can write in chat again.');
    this.muted = muted;
    this.world.chat.paused = muted && (() => mutedLine(muted.until, moment));
    this.unread = unread;
    this.next();
  }

  /** The player is suspended or banned: nothing but why, and what they can do about it. */
  held({ word, ...about }: Extract<WordMessage, { type: 'held' }>): void {
    this.unread = [];
    this.world.shut();
    const { title, lines } = wordLines(word, about, moment);
    this.world.signIn.stopped(title, 'Look again', () => window.location.reload(), {
      lines,
      others: [
        [
          'Your data and account',
          () =>
            this.world.signIn.account(
              about.name,
              () => this.held({ ...about, word }),
              () => window.location.reload(),
            ),
        ],
        ['Sign out', this.world.signOut],
      ],
    });
  }

  heardNote(message: NoteMessage): void {
    this.note.heard(message);
  }

  /** The page is out of the room for now. */
  lost(): void {
    this.note.lost();
  }

  private next(): void {
    const [word] = this.unread;
    if (!word || this.words.isOpen || !this.world.isFree()) return;
    this.world.shut();
    this.words.open(word, this.about);
  }
}
