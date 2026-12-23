import {
  type BlockedPlayer,
  CHAT_LONGEST,
  type ChatLine,
  type ChatMessage,
  type ChatProblem,
  type ChatRequest,
  cleanChat,
  REPORT_REASONS,
  type ReportReason,
} from '@fishly/shared';

export interface ChatPanelOptions {
  /** Sends a request to the room, which decides it. */
  send: (request: ChatRequest) => void;
  /** This player's id in the room, so their own lines offer nothing to do. */
  ownId: () => string | undefined;
  /** A line to show over its speaker's head: not muted, not blocked. */
  spoke: (line: ChatLine) => void;
  /** Whether the panel's full view (a phone's, or the box to type in) is open. */
  opened?: (open: boolean) => void;
  /** How many lines came in while the panel was shut. */
  unread?: (count: number) => void;
  /** Opens the page of whoever said a line, with all else that can be done about them. */
  more?: (playerId: string, name: string) => void;
}

/** What the player is told when the room turns something down. */
const PROBLEMS: Record<ChatProblem, string> = {
  fast: 'Slow down: wait a few seconds before sending more.',
  repeated: 'You just said that.',
  link: 'Links cannot be sent in chat.',
  contact: 'Emails, phone numbers and addresses cannot be sent in chat. Keep them to yourself.',
  gone: 'That message or player is no longer here.',
  reported: 'You have already reported that message.',
  reports: 'You have sent a lot of reports. Try again later.',
  self: 'You cannot do that to yourself.',
  unsaved: 'Sign in to report or block players.',
};

const REASONS: Record<ReportReason, string> = {
  rude: 'Rude or hurtful',
  personal: 'Asks for or shares personal details',
  spam: 'Spam',
  cheating: 'Cheating',
  other: 'Something else',
};

/** Lines kept on the page. Older ones scroll away. */
const MOST_LINES_KEPT = 60;

/** One entry in the log: a line someone said, or a note only this player sees. */
type Entry = { line: ChatLine } | { note: string };

/**
 * Chat: the log of recent lines, the box to type in, and what can be done
 * about another player's line (mute, block, report). On a computer the log
 * shows in a corner and `/` opens the box; on a phone everything stays shut
 * until the Chat button is tapped. The room filters, delivers and decides;
 * muting is this page's alone.
 */
export class ChatPanel {
  readonly element = document.createElement('div');
  /** The phone's button that opens chat. Put where the page keeps its buttons. */
  private readonly log = document.createElement('div');
  private readonly form = document.createElement('form');
  private readonly input = document.createElement('input');
  private readonly tools = document.createElement('div');
  private readonly options: ChatPanelOptions;
  private entries: Entry[] = [];
  /** Players this page has muted, by room id: forgotten when the page leaves. */
  private readonly muted = new Set<string>();
  /** Players blocked from this page, by room id, while the room confirms. */
  private readonly hidden = new Set<string>();
  private blocked: BlockedPlayer[] = [];
  /** The line whose actions are showing, and whether its report reasons are. */
  private choosing: { line: ChatLine; reporting: boolean } | undefined;
  private showingBlocked = false;
  private pendingBlock: string | undefined;
  private open = false;
  private unread = 0;

  constructor(options: ChatPanelOptions) {
    this.options = options;
    this.element.id = 'chat';
    this.log.className = 'log';
    this.log.setAttribute('role', 'log');
    this.log.setAttribute('aria-live', 'polite');
    this.log.setAttribute('aria-label', 'Chat');
    this.input.type = 'text';
    this.input.maxLength = CHAT_LONGEST;
    this.input.placeholder = 'Say something';
    this.input.autocomplete = 'off';
    this.input.enterKeyHint = 'send';
    this.input.setAttribute('aria-label', 'Chat message');
    const send = document.createElement('button');
    send.type = 'submit';
    send.textContent = 'Send';
    this.form.className = 'say';
    this.form.append(this.input, send);
    this.form.addEventListener('submit', (event) => {
      event.preventDefault();
      this.send();
    });
    this.tools.className = 'tools';
    this.element.append(this.log, this.tools, this.form);

    // Typing here is for chat, not walking or fishing. Key-ups still pass, so
    // a key held when the box opened is let go.
    this.element.addEventListener('keydown', (event) => {
      event.stopPropagation();
      if (event.key === 'Escape') this.close();
    });
  }

  get isOpen(): boolean {
    return this.open;
  }

  /** Opens it if shut, and shuts it if open. */
  toggle(): void {
    if (this.open) this.close();
    else this.show();
  }

  /** Opens the box to type in, and on a phone the whole log. */
  show(): void {
    this.open = true;
    this.unread = 0;
    this.element.classList.add('open');
    this.options.opened?.(true);
    this.render();
    this.input.focus();
  }

  close(): void {
    if (!this.open) return;
    this.open = false;
    this.choosing = undefined;
    this.showingBlocked = false;
    this.element.classList.remove('open');
    this.input.blur();
    this.options.opened?.(false);
    this.render();
  }

  receive(message: ChatMessage): void {
    switch (message.type) {
      case 'line': {
        if (this.muted.has(message.line.from) || this.hidden.has(message.line.from)) return;
        this.add({ line: message.line });
        this.options.spoke(message.line);
        if (!this.open && message.line.from !== this.options.ownId()) this.unread++;
        break;
      }
      case 'refused':
        if (this.pendingBlock && (message.problem === 'unsaved' || message.problem === 'gone')) {
          this.hidden.delete(this.pendingBlock);
        }
        this.pendingBlock = undefined;
        this.add({ note: PROBLEMS[message.problem] });
        break;
      case 'reported':
        this.add({ note: 'Thanks. Your report was sent for review.' });
        break;
      case 'blocked':
        this.blocked = message.list;
        this.pendingBlock = undefined;
        break;
    }
    this.render();
  }

  /**
   * Word of a rare catch, in the log. `from` is whose it was, so a player
   * muted or blocked is not heard of; left out for this player's own.
   */
  news(words: string, from?: string): void {
    if (from !== undefined && (this.muted.has(from) || this.hidden.has(from))) return;
    this.add({ note: words });
    this.render();
  }

  /** A connection lost or a new room: lines from before mean nothing now. */
  clear(): void {
    this.entries = [];
    this.muted.clear();
    this.hidden.clear();
    this.choosing = undefined;
    this.render();
  }

  isMuted(playerId: string): boolean {
    return this.muted.has(playerId);
  }

  setMuted(playerId: string, name: string, on: boolean): void {
    if (on) this.muted.add(playerId);
    else this.muted.delete(playerId);
    this.add({
      note: on ? `${name} is muted until you leave the island.` : `${name} is no longer muted.`,
    });
    this.choosing = undefined;
    this.render();
  }

  block(playerId: string, name: string): void {
    this.hidden.add(playerId);
    this.pendingBlock = playerId;
    this.options.send({ type: 'block', playerId });
    this.add({ note: `${name} is blocked. Neither of you will see the other's chat.` });
    this.choosing = undefined;
    this.render();
  }

  private send(): void {
    const text = cleanChat(this.input.value);
    if (text) this.options.send({ type: 'say', text });
    this.input.value = '';
    // On a computer the box closes after sending, as in most games; a phone keeps it.
    if (!document.body.classList.contains('touch')) this.close();
  }

  private add(entry: Entry): void {
    this.entries.push(entry);
    if (this.entries.length > MOST_LINES_KEPT) this.entries.shift();
  }

  private render(): void {
    this.options.unread?.(this.unread);
    const own = this.options.ownId();
    this.log.replaceChildren();
    for (const entry of this.entries) {
      const row = document.createElement('p');
      if ('note' in entry) {
        row.className = 'note';
        row.textContent = entry.note;
      } else {
        const { line } = entry;
        if (this.muted.has(line.from) || this.hidden.has(line.from)) continue;
        const name = document.createElement('b');
        name.textContent = `${line.name}: `;
        row.append(name, line.text);
        if (line.from === own) {
          row.className = 'own';
        } else {
          // Another's line: choosing it offers mute, block and report.
          row.tabIndex = this.open ? 0 : -1;
          row.setAttribute('role', 'button');
          row.setAttribute(
            'aria-label',
            `${line.name} said ${line.text}. Choose to mute, block or report`,
          );
          const choose = (): void => {
            if (!this.open) this.show();
            this.choosing = { line, reporting: false };
            this.showingBlocked = false;
            this.render();
          };
          row.addEventListener('click', choose);
          row.addEventListener('keydown', (event) => {
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault();
              choose();
            }
          });
        }
      }
      this.log.append(row);
    }
    this.log.scrollTop = this.log.scrollHeight;
    this.renderTools();
  }

  private renderTools(): void {
    this.tools.replaceChildren();
    if (!this.open) return;
    const choosing = this.choosing;
    if (choosing && !choosing.reporting) {
      const { line } = choosing;
      const muted = this.muted.has(line.from);
      this.tools.append(
        this.text(`${line.name}:`),
        this.button(muted ? 'Unmute' : 'Mute', () => this.setMuted(line.from, line.name, !muted)),
        this.button('Block', () => this.block(line.from, line.name)),
        this.button('Report', () => {
          this.choosing = { line, reporting: true };
          this.render();
        }),
        this.button('More', () => {
          this.close();
          this.options.more?.(line.from, line.name);
        }),
        this.button('Cancel', () => {
          this.choosing = undefined;
          this.render();
        }),
      );
      return;
    }
    if (choosing?.reporting) {
      const { line } = choosing;
      this.tools.append(this.text(`Report ${line.name} for:`));
      for (const reason of REPORT_REASONS) {
        this.tools.append(
          this.button(REASONS[reason], () => {
            this.options.send({ type: 'report', lineId: line.id, reason });
            this.choosing = undefined;
            this.render();
          }),
        );
      }
      this.tools.append(
        this.button('Cancel', () => {
          this.choosing = undefined;
          this.render();
        }),
      );
      return;
    }
    if (this.showingBlocked) {
      if (this.blocked.length === 0) this.tools.append(this.text('Nobody is blocked.'));
      for (const player of this.blocked) {
        const row = document.createElement('div');
        row.className = 'blocked';
        row.append(
          this.text(player.name),
          this.button('Unblock', () => this.options.send({ type: 'unblock', blockId: player.id })),
        );
        this.tools.append(row);
      }
      this.tools.append(
        this.button('Back', () => {
          this.showingBlocked = false;
          this.render();
        }),
      );
      return;
    }
    this.tools.append(
      this.button(`Blocked ${this.blocked.length}`, () => {
        this.showingBlocked = true;
        this.render();
      }),
      this.button('Close', () => this.close()),
    );
  }

  private button(text: string, onPress: () => void): HTMLButtonElement {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = text;
    button.addEventListener('click', onPress);
    return button;
  }

  private text(words: string): HTMLSpanElement {
    const span = document.createElement('span');
    span.textContent = words;
    return span;
  }
}
