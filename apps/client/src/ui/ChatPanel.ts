import {
  type BlockedPlayer,
  CHAT_LONGEST,
  type ChatLine,
  type ChatMessage,
  type ChatProblem,
  type ChatRequest,
  cleanChat,
  type GuildLine,
  REPORT_REASONS,
  type ReportReason,
} from '@fishly/shared';
import { iconButton } from './buttonIcons';
import { tabCanvas } from './GameWindow';
import { rate } from './rarity';
import type { ChatNews } from './settings';

export interface ChatPanelOptions {
  /** Where news stands to begin with. */
  news: ChatNews;
  /** Sends a request to the room, which decides it. */
  send: (request: ChatRequest) => void;
  /** The same for the guild's chat: something to say, or a line of it to report. */
  sendGuild: (request: Extract<ChatRequest, { type: 'say' | 'report' }>) => void;
  /** The guild's tag of a player here, or empty: it stands before their name. */
  tagOf: (playerId: string) => string;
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
  muted: 'Your chat is paused.',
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

/** Whose chat is on show: everybody's on this sea, or the player's guild's, wherever its members are. Or news alone. */
export type ChatTab = 'sea' | 'guild' | 'news';

/** What a note names: a fish or a thing, and its tier. */
export interface Named {
  name: string;
  tier: string | undefined;
}

/** One entry in the log: a line someone said, or a note only this player sees. */
type Entry = { line: ChatLine } | { note: string; about?: Named; isNews?: true };

/** Stands for a speaker of guild chat, who has no id here: they may be on another sea. */
const byName = (name: string): string => `guild ${name}`;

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
  private readonly tabs = document.createElement('div');
  private readonly options: ChatPanelOptions;
  private readonly entries: Record<ChatTab, Entry[]> = { sea: [], guild: [], news: [] };
  private tab: ChatTab = 'sea';
  /** News has a tab of its own, and is kept out of the sea's. */
  private newsApart: boolean;
  /** The tag of the player's guild, which has a tab of its own. */
  private guildTag: string | undefined;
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
  /** While the player's chat is paused: until when, in words. */
  paused: (() => string) | undefined;
  private readonly unread: Record<ChatTab, number> = { sea: 0, guild: 0, news: 0 };

  constructor(options: ChatPanelOptions) {
    this.options = options;
    this.newsApart = options.news === 'apart';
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
    this.tabs.className = 'tabs';
    this.tabs.setAttribute('role', 'tablist');
    const name = document.createElement('p');
    name.className = 'name';
    name.textContent = 'Chat';
    const head = document.createElement('div');
    head.className = 'head';
    head.append(
      this.tabs,
      name,
      iconButton('shut', 'Close the chat', () => this.close()),
    );
    this.element.append(head, this.log, this.tools, this.form);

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
  show(tab: ChatTab = this.tab): void {
    this.open = true;
    this.tab = this.has(tab) ? tab : 'sea';
    this.unread[this.tab] = 0;
    this.element.classList.add('open');
    this.options.opened?.(true);
    this.render();
    // Nothing is said among the news: its tab has the keys, so that Escape still shuts all this.
    if (this.tab === 'news')
      this.tabs.querySelector<HTMLElement>('[aria-selected="true"]')?.focus();
    else this.input.focus();
  }

  close(): void {
    if (!this.open) return;
    this.open = false;
    this.choosing = undefined;
    this.showingBlocked = false;
    // Shut, it shows what people say, and opens to say something.
    if (this.tab === 'news') this.tab = 'sea';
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
        this.count('sea', message.line.from === this.options.ownId());
        break;
      }
      case 'refused':
        if (this.pendingBlock && (message.problem === 'unsaved' || message.problem === 'gone')) {
          this.hidden.delete(this.pendingBlock);
        }
        this.pendingBlock = undefined;
        this.refuse(message.problem, 'sea');
        break;
      case 'reported':
        this.reported('sea');
        break;
      case 'blocked':
        this.blocked = message.list;
        this.pendingBlock = undefined;
        break;
    }
    this.render();
  }

  /** A line of guild chat. It makes no bubble: its speaker may be on another sea. */
  receiveGuild({ id, name, text, mine }: GuildLine): void {
    const from = mine ? (this.options.ownId() ?? '') : byName(name);
    if (this.muted.has(from)) return;
    this.add({ line: { id, from, name, text } }, 'guild');
    this.count('guild', mine === true);
    this.render();
  }

  /** The player's guild, by its tag, or none: then its lines go too. */
  setGuild(tag: string | undefined): void {
    if (tag === this.guildTag) return;
    this.guildTag = tag;
    if (tag === undefined) {
      this.entries.guild.length = 0;
      this.unread.guild = 0;
      if (this.tab === 'guild') this.tab = 'sea';
    }
    this.render();
  }

  /** Whether news stands between what people say or on a tab of its own. What came before moves with it. */
  setNews(where: ChatNews): void {
    const apart = where === 'apart';
    if (apart === this.newsApart) return;
    this.newsApart = apart;
    if (this.tab === 'news') this.tab = 'sea';
    this.render();
  }

  private has(tab: ChatTab): boolean {
    if (tab === 'guild') return this.guildTag !== undefined;
    return tab === 'sea' || this.newsApart;
  }

  refuse(problem: ChatProblem, tab: ChatTab): void {
    const note = (problem === 'muted' && this.paused?.()) || PROBLEMS[problem];
    this.add({ note }, tab);
    this.render();
  }

  reported(tab: ChatTab): void {
    this.add({ note: 'Thanks. Your report was sent for review.' }, tab);
    this.render();
  }

  /** Counts a line that came in while its tab was not on show. */
  private count(tab: ChatTab, own: boolean): void {
    if (!own && !(this.open && this.tab === tab)) this.unread[tab]++;
  }

  /**
   * Word of a rare catch, in the log. `from` is whose it was, so a player
   * muted or blocked is not heard of; left out for this player's own. `about` is what the
   * line ends in the name of, which stands in the colour of its tier.
   */
  news(words: string, from?: string, about?: Named): void {
    if (from !== undefined && (this.muted.has(from) || this.hidden.has(from))) return;
    const entry: Entry = { note: words, isNews: true, ...(about && { about }) };
    this.add(entry, 'news');
    // Not among the talk even unseen: it would push out what people said.
    if (!this.newsApart) this.add(entry);
    this.render();
  }

  /** A connection lost or a new room: lines from before mean nothing now. */
  clear(): void {
    // Guild chat goes on from sea to sea, but who was muted in it is forgotten with the rest.
    this.entries.sea.length = 0;
    this.entries.news.length = 0;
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
    this.add(
      { note: on ? `${name} is muted until you leave the island.` : `${name} is no longer muted.` },
      this.tab,
    );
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
    if (text) {
      const say = { type: 'say', text } as const;
      if (this.tab === 'guild') this.options.sendGuild(say);
      else this.options.send(say);
    }
    this.input.value = '';
    // On a computer the box closes after sending, as in most games; a phone keeps it.
    if (!document.body.classList.contains('touch')) this.close();
  }

  private add(entry: Entry, tab: ChatTab = 'sea'): void {
    const entries = this.entries[tab];
    entries.push(entry);
    if (entries.length > MOST_LINES_KEPT) entries.shift();
  }

  /** The tabs, for whoever is in a guild or has news apart, with how many lines wait on the others. */
  private renderTabs(): void {
    this.tabs.replaceChildren();
    this.tabs.hidden = !this.open || !(this.has('guild') || this.has('news'));
    if (this.tabs.hidden) return;
    for (const [tab, name, picture] of [
      ['sea', 'Everybody in this sea', 'here'],
      ['guild', `Your guild, ${this.guildTag}`, 'guild'],
      ['news', 'News of catches and events', 'news'],
    ] as const) {
      if (!this.has(tab)) continue;
      const waiting = this.unread[tab];
      const button = this.button('', () => {
        this.choosing = undefined;
        this.showingBlocked = false;
        this.show(tab);
      });
      button.className = 'tab';
      button.append(tabCanvas(picture));
      if (waiting > 0) {
        const mark = document.createElement('i');
        mark.className = 'waiting';
        mark.textContent = `${waiting}`;
        button.append(mark);
      }
      button.setAttribute('role', 'tab');
      button.setAttribute('aria-selected', String(tab === this.tab));
      button.setAttribute('aria-label', waiting > 0 ? `${name}, ${waiting} new` : name);
      button.title = name;
      this.tabs.append(button);
    }
  }

  private render(): void {
    this.options.unread?.(this.unread.sea + this.unread.guild);
    this.renderTabs();
    this.form.hidden = this.tab === 'news';
    this.input.placeholder = this.tab === 'guild' ? 'Say something to your guild' : 'Say something';
    const own = this.options.ownId();
    this.log.replaceChildren();
    for (const entry of this.entries[this.tab]) {
      if ('note' in entry && entry.isNews && this.newsApart && this.tab === 'sea') continue;
      const row = document.createElement('p');
      if ('note' in entry) {
        row.className = 'note';
        row.textContent = entry.note;
        if (entry.about) {
          const name = document.createElement('span');
          name.textContent = entry.about.name;
          row.append(' ', rate(name, entry.about.tier));
        }
      } else {
        const { line } = entry;
        if (this.muted.has(line.from) || this.hidden.has(line.from)) continue;
        const name = document.createElement('b');
        name.textContent = `${line.name}: `;
        const tag = this.tab === 'sea' ? this.options.tagOf(line.from) : '';
        if (tag) {
          const guild = document.createElement('i');
          guild.textContent = `[${tag}] `;
          row.append(guild);
        }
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
        ...(this.tab === 'guild'
          ? []
          : [this.button('Block', () => this.block(line.from, line.name))]),
        this.button('Report', () => {
          this.choosing = { line, reporting: true };
          this.render();
        }),
        ...(this.tab === 'guild'
          ? []
          : [
              this.button('More', () => {
                this.close();
                this.options.more?.(line.from, line.name);
              }),
            ]),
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
            const report = { type: 'report', lineId: line.id, reason } as const;
            if (this.tab === 'guild') this.options.sendGuild(report);
            else this.options.send(report);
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
