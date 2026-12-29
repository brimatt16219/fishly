import type {
  FriendView,
  PastTrade,
  PeopleMessage,
  PeopleProblem,
  PeopleRequest,
  Privacy,
  ReportReason,
} from '@fishly/shared';
import { linkAddress } from '../social/friendLink';
import type { Kept, TabLook } from './GameWindow';
import { type ListPage, ListPanel, type Row } from './ListPanel';
import type { PeopleTab as AnyTab } from './peopleTabs';
import { toldWords } from './tradeWords';

export const PEOPLE_PROBLEMS: Record<PeopleProblem, string> = {
  self: 'That is you.',
  most: 'That is as many friends as a list holds.',
  waiting: 'Many of your asks still wait for an answer.',
  day: 'You have asked enough for one day.',
  left: 'They are not here any more.',
  shut: 'They let nobody join them.',
  full: 'Their sea is full.',
  here: 'They are in this sea already.',
  busy: 'Bring your line in and stop your boat first.',
  wait: 'Wait a moment before you move again.',
  lapsed: 'That link does not work any more. Ask for a new one.',
  own: 'That is your own link. Send it to a friend.',
  links: 'That is enough links for now. Try again later.',
  reports: 'You have sent a lot of reports. Try again later.',
  unsaved: 'Sign in to have friends.',
};

/** Why somebody who came by a link stays where they are, after "You and Reed are friends." */
export const STAYS_WORDS: Partial<Record<PeopleProblem, string>> = {
  here: 'They are in this sea.',
  left: 'They are not playing just now.',
  shut: 'They let nobody join them just now.',
  full: 'Their sea is full. Try Join under People in a while.',
};

/** Somebody else in this sea. */
export interface Here {
  id: string;
  name: string;
  /** Metres from the player. */
  away: number;
}

/** Something to do about another player. With `why` it cannot be done now, and the words say so. */
export interface PlayerAct {
  label: string;
  why?: string | undefined;
  /** Pressed, it asks this first. */
  sure?: string;
  press: () => void;
}

export type PeopleTab = 'here' | 'friends';

export interface PeoplePanelOptions {
  request: (request: PeopleRequest) => void;
  /** Everybody else in this sea. */
  here: () => Here[];
  /** What can be done about a player here, besides reporting them. */
  acts: (player: Here) => PlayerAct[];
  /** The friend the marker leads to, by their id in the room, and a way to choose one or none. */
  finding: () => string | undefined;
  find: (friend: { playerId: string; name: string } | undefined) => void;
  /** Chooses something to give a friend who is here, by the friendship's id. */
  gift: (friend: string) => void;
  /** The tabs, which the guild's panel shares, and going to one of those there. */
  tabs: () => TabLook<AnyTab>[];
  guild: (tab: Exclude<AnyTab, PeopleTab>) => void;
  /** Asks for the player's past trades, and reports one of them. */
  askPast: () => void;
  reportTrade: (tradeId: string, reason: ReportReason) => void;
}

/** As long as a player's name can be, with room for one typed wrong. */
const LONGEST_NAME = 24;

/**
 * Who is in this sea, and the player's friends. Lists are put in order once,
 * as the panel opens, and keep it: people walk about all the time, and a row
 * must not move away from under a thumb.
 */
export class PeoplePanel extends ListPanel {
  private tab: PeopleTab = 'here';
  private people: Extract<PeopleMessage, { type: 'people' }> | undefined;
  /** The order of the rows, by id: those who come later go to the end. */
  private readonly rows = new Map<string, string>();
  private readonly friendRows: string[] = [];
  /** The player whose page is open. */
  private chosen: Here | undefined;
  /** The trades of the last thirty days, while their page is open. */
  private past: readonly PastTrade[] | 'looking' | undefined;
  /** The one that is being reported. */
  private wrong: string | undefined;
  private reporting = false;
  /** The page of the link that brings a friend is open. */
  private linking = false;
  private readonly name = document.createElement('input');
  /** The player's own link, to copy by hand where the browser does not let the button. */
  private readonly link = document.createElement('input');

  constructor(private readonly options: PeoplePanelOptions) {
    super('people');
    this.name.type = 'text';
    this.name.maxLength = LONGEST_NAME;
    this.name.placeholder = "A player's name";
    this.name.setAttribute('aria-label', "A player's name");
    this.name.autocomplete = 'off';
    this.name.spellcheck = false;
    this.name.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') this.askByName();
    });
    this.link.type = 'text';
    this.link.readOnly = true;
    this.link.setAttribute('aria-label', 'Your link for friends');
    this.link.addEventListener('focus', () => this.link.select());
  }

  protected override get page(): string {
    if (this.past) return 'past';
    if (this.linking) return 'link';
    return this.chosen ? `player ${this.chosen.id}` : this.tab;
  }

  protected override get purse(): number {
    return 0;
  }

  get privacy(): Privacy | undefined {
    return this.people?.privacy;
  }

  /** Asks to be friends that wait for an answer. */
  get waiting(): number {
    return this.people?.asks.length ?? 0;
  }

  isFriend(playerId: string): boolean {
    return this.people?.friends.some((friend) => friend.playerId === playerId) ?? false;
  }

  open(tab?: PeopleTab): void {
    this.tab = tab ?? (this.waiting > 0 ? 'friends' : this.tab);
    this.chosen = undefined;
    this.past = undefined;
    this.linking = false;
    this.reporting = false;
    this.rows.clear();
    this.friendRows.length = 0;
    this.options.request({ type: 'look' });
    this.show();
  }

  /** Opens it at one player, as from their line in chat. */
  openAt(player: Here): void {
    this.open('here');
    this.chosen = player;
    this.render();
  }

  override close(): void {
    if (this.isOpen) this.options.request({ type: 'close' });
    super.close();
  }

  /** The player's trades of the last thirty days, as the log has them. */
  showPast(trades: readonly PastTrade[]): void {
    if (this.past) this.past = trades;
    this.refresh();
  }

  update(people: Extract<PeopleMessage, { type: 'people' }>): void {
    this.people = people;
    this.refresh();
  }

  protected override render(): void {
    const typing = document.activeElement === this.name;
    super.render();
    if (typing && this.name.isConnected) this.name.focus({ preventScroll: true });
  }

  protected override get kept(): Kept {
    return { tabs: true };
  }

  protected override draw(): ListPage {
    const tabs = this.turns(this.options.tabs(), this.tab, (tab) => {
      this.past = undefined;
      this.linking = false;
      this.chosen = undefined;
      this.reporting = false;
      if (tab === 'here' || tab === 'friends') this.tab = tab;
      else this.options.guild(tab);
    });
    if (this.past) return { ...this.drawPast(this.past), tabs };
    if (this.linking) return { ...this.drawLink(), tabs };
    if (this.chosen) return { ...this.drawPlayer(this.chosen), tabs };
    const past = this.button('Past trades', () => {
      this.past = 'looking';
      this.wrong = undefined;
      this.note = '';
      this.options.askPast();
      this.render();
    });
    return {
      title: this.tab === 'here' ? 'Here' : 'Friends',
      of: 'People',
      tabs,
      ...(this.tab === 'here'
        ? { body: this.drawHere(), lines: 2 as const }
        : { body: this.drawFriends(), sides: 2 as const }),
      foot: [past, this.closing()],
    };
  }

  private drawPast(past: readonly PastTrade[] | 'looking'): ListPage {
    const body: (Row | HTMLElement)[] = [];
    if (past === 'looking') body.push(this.text('Looking...'));
    else if (past.length === 0) body.push(this.text('No trades in the last thirty days.'));
    else {
      for (const { id, at, name, gave, got } of past) {
        const day = new Date(at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' });
        const report = this.button('Report', () => {
          this.wrong = id;
          this.render();
        });
        report.setAttribute(
          'aria-label',
          `Report the trade with ${name ?? 'a player who is gone'}`,
        );
        body.push({
          key: id,
          name: name ?? 'A player who is gone',
          details: [day, `You gave: ${toldWords(gave)}`, `You got: ${toldWords(got)}`],
          buttons: name === undefined ? [] : [report],
        });
      }
    }
    const reported = past !== 'looking' && past.find(({ id }) => id === this.wrong);
    if (reported) return this.drawWrong(reported);
    const back = this.button('Back', () => {
      this.past = undefined;
      this.note = '';
      this.render();
    });
    return {
      title: 'Past trades',
      sides: 1,
      body,
      hint: 'A trade is for good. A person reads each report.',
      foot: [back, this.closing()],
    };
  }

  /** What was wrong with a trade that is being reported. */
  private drawWrong({ id, name = 'a player' }: PastTrade): ListPage {
    const reasons = [
      ['They cheated me', 'cheating'],
      ['Something else', 'other'],
    ] as const;
    const back = this.button('Back', () => {
      this.wrong = undefined;
      this.render();
    });
    return {
      title: 'Report a trade',
      body: [this.text(`What was wrong with the trade with ${name}?`)],
      choices: reasons.map(([words, reason]) =>
        this.button(words, () => {
          this.wrong = undefined;
          this.options.reportTrade(id, reason);
          this.render();
        }),
      ),
      foot: [back, this.closing()],
    };
  }

  private drawHere(): (Row | HTMLElement)[] {
    const here = this.options.here().sort((a, b) => a.away - b.away);
    for (const { id, name } of here) this.rows.set(id, name);
    if (this.rows.size === 0) return [this.text('You have this sea to yourself just now.')];
    return [...this.rows].map(([id, name]): Row => {
      const player = here.find((one) => one.id === id);
      if (!player) return { key: id, name, details: ['Has left'], locked: true, off: true };
      return {
        key: id,
        name,
        details: this.isFriend(id) ? ['A friend'] : [],
        press: () => {
          this.chosen = player;
          this.reporting = false;
          this.note = '';
          this.render();
        },
      };
    });
  }

  /** Everything that can be done about one player, each on a row of its own. */
  private drawPlayer(player: Here): ListPage {
    const isHere = this.options.here().some(({ id }) => id === player.id);
    const back = this.button('Back', () => {
      if (this.reporting) this.reporting = false;
      else this.chosen = undefined;
      this.note = '';
      this.render();
    });
    const page = { title: player.name, foot: [back, this.closing()] };
    if (!isHere) return { ...page, body: [this.text('They are not here any more.')] };
    if (this.reporting) return { ...page, ...this.reasons(player) };
    const acts = this.options.acts(player).map(({ label, why, sure, press }) => {
      const act = (): void => {
        press();
        this.render();
      };
      const button = this.button(why ? `${label}: ${why}` : label, () =>
        sure ? this.ask(sure, act) : act(),
      );
      button.disabled = why !== undefined;
      return button;
    });
    const report = this.button('Report', () => {
      this.reporting = true;
      this.note = '';
      this.render();
    });
    return { ...page, body: [this.choicesOf(...acts, report)] };
  }

  private reasons(player: Here): Pick<ListPage, 'body'> {
    const report = (label: string, kind: 'name' | 'play', reason: ReportReason) =>
      this.button(label, () => {
        this.options.request({ type: 'report', playerId: player.id, kind, reason });
        this.reporting = false;
        this.render();
      });
    return {
      body: [
        this.text('What is wrong? To report something they said, choose their line in chat.'),
        this.choicesOf(
          report('Their name is rude or hurtful', 'name', 'rude'),
          report('Their name passes for somebody else', 'name', 'other'),
          report('They play by a script or cheat', 'play', 'cheating'),
          report('They spoil the game for others', 'play', 'other'),
        ),
      ],
    };
  }

  private askByName(): void {
    const name = this.name.value.trim();
    if (!name) return;
    this.name.value = '';
    this.options.request({ type: 'askName', name });
  }

  /** The link that brings friends: made here, copied and taken back. */
  private drawLink(): ListPage {
    const { request } = this.options;
    const page = {
      title: 'Bring a friend',
      foot: [this.button('Back', () => this.showLink(false)), this.closing()],
    };
    const says = this.text(
      'Whoever opens your link becomes your friend and lands in your sea, if it has room.',
    );
    const link = this.people?.link;
    if (!link) {
      const make = this.goButton('Make a link', () => request({ type: 'link' }));
      return { ...page, body: [says, this.choicesOf(make)] };
    }
    this.link.value = linkAddress(link.token);
    const copy = this.goButton('Copy', () => this.copyLink());
    copy.setAttribute('aria-label', 'Copy your link');
    const bar = document.createElement('div');
    bar.className = 'search';
    bar.append(this.link, copy);
    const day = new Date(link.until).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' });
    const back = this.button('Take it back', () =>
      this.ask('Take your link back? It will work for nobody then.', () =>
        request({ type: 'unlink' }),
      ),
    );
    return {
      ...page,
      body: [
        says,
        bar,
        this.text(`It works until ${day}. Send it only to people you know.`),
        this.choicesOf(back),
      ],
    };
  }

  private showLink(open: boolean): void {
    this.linking = open;
    this.note = '';
    this.render();
  }

  private copyLink(): void {
    const byHand = (): void => {
      this.link.focus();
      this.say('Copy the link out of the field.');
    };
    // Only on a safe address: a phone on the home network has no clipboard to write to.
    if (!navigator.clipboard) {
      byHand();
      return;
    }
    void navigator.clipboard
      .writeText(this.link.value)
      .then(() => this.say('Copied. Send it to a friend.'), byHand);
  }

  private drawFriends(): (Row | HTMLElement)[] {
    const { people } = this;
    if (!people) return [this.text('Looking...')];
    const { friends, asks, sent } = people;
    const bar = document.createElement('div');
    bar.className = 'search';
    bar.append(
      this.name,
      this.button('Ask', () => this.askByName()),
    );
    const bring = this.button('Bring a friend by a link', () => this.showLink(true));
    const body: (Row | HTMLElement)[] = [bar, this.choicesOf(bring)];
    for (const { id, name } of asks) {
      const answer = (yes: boolean) => (): void => {
        this.options.request({ type: 'answer', id, yes });
      };
      const [no, yes] = [this.button('No', answer(false)), this.goButton('Yes', answer(true))];
      no.setAttribute('aria-label', `No to ${name}`);
      yes.setAttribute('aria-label', `Yes to ${name}`);
      body.push({ key: `ask ${id}`, name, details: ['Wants to be friends'], buttons: [no, yes] });
    }
    const rank = { here: 0, elsewhere: 1, away: 2 } as const;
    for (const { id } of [...friends].sort((a, b) => rank[a.where] - rank[b.where])) {
      if (!this.friendRows.includes(id)) this.friendRows.push(id);
    }
    for (const id of this.friendRows) {
      const friend = friends.find((one) => one.id === id);
      if (friend) body.push(this.friendRow(friend));
    }
    if (friends.length === 0 && asks.length === 0) {
      body.push(
        this.text('No friends yet. Press somebody under Here, or type the name of a player above.'),
      );
    }
    if (sent.length > 0) body.push(this.group('Asked, and not answered'));
    for (const { id, name } of sent) {
      const back = this.button('Undo', () => this.options.request({ type: 'end', id }));
      back.setAttribute('aria-label', `Take back the ask to ${name}`);
      body.push({ key: `sent ${id}`, name, buttons: [back] });
    }
    return body;
  }

  private friendRow({ id, name, where, joins, playerId }: FriendView): Row {
    const words = { here: 'In this sea', elsewhere: 'In another sea', away: 'Offline' }[where];
    const buttons: HTMLElement[] = [];
    if (where === 'here' && playerId) {
      const found = this.options.finding() === playerId;
      const find = this.button(found ? 'Stop' : 'Find', () => {
        this.options.find(found ? undefined : { playerId, name });
        if (found) this.render();
        else this.close();
      });
      find.setAttribute('aria-label', found ? `Stop finding ${name}` : `Find ${name}`);
      buttons.push(find);
    } else if (joins) {
      const join = this.goButton('Join', () => this.options.request({ type: 'join', id }));
      join.setAttribute('aria-label', `Join ${name}`);
      buttons.push(join);
    }
    const more: HTMLElement[] = [];
    if (where === 'here') {
      const gift = this.button('A gift', () => this.options.gift(id));
      gift.setAttribute('aria-label', `Give ${name} something`);
      more.push(gift);
    }
    const end = this.button('End', () =>
      this.ask(`End your friendship with ${name}? They are not told.`, () =>
        this.options.request({ type: 'end', id }),
      ),
    );
    end.setAttribute('aria-label', `End your friendship with ${name}`);
    return { key: id, name, details: [words], buttons: [...buttons, end], more };
  }
}
