import type {
  FriendView,
  PastTrade,
  PeopleMessage,
  PeopleProblem,
  PeopleRequest,
  Privacy,
  ReportReason,
} from '@fishly/shared';
import { ListPanel } from './ListPanel';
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
  reports: 'You have sent a lot of reports. Try again later.',
  unsaved: 'Sign in to have friends.',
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
  /** Asks for the player's past trades, and reports one of them. */
  /** Goes to the guild, which has a panel of its own under the same tabs. */
  guild: () => void;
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
  private readonly name = document.createElement('input');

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
  }

  protected override get page(): string {
    if (this.past) return 'past';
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

  protected override draw(): void {
    if (this.past) {
      this.drawPast(this.past);
      return;
    }
    if (this.chosen) {
      this.drawPlayer(this.chosen);
      return;
    }
    const asks = this.waiting;
    this.panel.append(
      this.heading('People'),
      this.tabs(
        ['here', 'friends', 'guild'],
        {
          here: 'Here',
          friends: asks > 0 ? `Friends (${asks})` : 'Friends',
          guild: 'Guild',
        },
        this.tab as PeopleTab | 'guild',
        (tab) => {
          if (tab === 'guild') this.options.guild();
          else this.tab = tab;
        },
      ),
    );
    if (this.asking) this.drawAsking(this.asking);
    else if (this.tab === 'here') this.drawHere();
    else this.drawFriends();
    this.drawFoot(
      this.button('Past trades', () => {
        this.past = 'looking';
        this.wrong = undefined;
        this.note = '';
        this.options.askPast();
        this.render();
      }),
      this.button('Close', () => this.close()),
    );
  }

  private drawPast(past: readonly PastTrade[] | 'looking'): void {
    this.panel.append(this.heading('Past trades'));
    const list = this.addList();
    if (past === 'looking') list.append(this.text('Looking...'));
    else if (past.length === 0) list.append(this.text('No trades in the last thirty days.'));
    else {
      for (const { id, at, name, gave, got } of past) {
        const day = new Date(at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' });
        const lines = [day, `You gave: ${toldWords(gave)}`, `You got: ${toldWords(got)}`];
        const report = this.button('Report', () => {
          this.wrong = id;
          this.render();
        });
        report.setAttribute(
          'aria-label',
          `Report the trade with ${name ?? 'a player who is gone'}`,
        );
        const row = this.row(undefined, name ?? 'A player who is gone', lines);
        if (this.wrong === id) {
          const reasons = document.createElement('div');
          reasons.className = 'packs';
          for (const [words, reason] of [
            ['They cheated me', 'cheating'],
            ['Something else', 'other'],
          ] as const) {
            reasons.append(
              this.button(words, () => {
                this.wrong = undefined;
                this.options.reportTrade(id, reason);
              }),
            );
          }
          row.append(reasons);
        } else if (name !== undefined) row.append(report);
        list.append(row);
      }
      list.append(
        this.text(
          'A trade is for good, and the game gives nothing back. A report is read by a person.',
        ),
      );
    }
    this.drawFoot(
      this.button('Back', () => {
        this.past = undefined;
        this.note = '';
        this.render();
      }),
      this.button('Close', () => this.close()),
    );
  }

  private drawFoot(...buttons: HTMLButtonElement[]): void {
    if (this.note) this.panel.append(this.text(this.note, 'warning'));
    this.panel.append(this.actions(...buttons));
  }

  private addList(): HTMLElement {
    const list = this.listBox();
    this.panel.append(list);
    return list;
  }

  private drawHere(): void {
    const here = this.options.here().sort((a, b) => a.away - b.away);
    for (const { id, name } of here) this.rows.set(id, name);
    const list = this.addList();
    if (this.rows.size === 0) list.append(this.text('You have this sea to yourself just now.'));
    for (const [id, name] of this.rows) {
      const player = here.find((one) => one.id === id);
      const friend = this.isFriend(id) ? ['A friend'] : [];
      if (!player) {
        list.append(this.lockedRow(undefined, name, ['Has left']));
        continue;
      }
      const row = this.button('', () => {
        this.chosen = player;
        this.reporting = false;
        this.note = '';
        this.render();
      });
      row.className = 'person';
      row.append(this.text(name, 'name'), ...friend.map((line) => this.text(line, 'detail')));
      list.append(row);
    }
  }

  /** Everything that can be done about one player, each on a row of its own. */
  private drawPlayer(player: Here): void {
    this.panel.append(this.heading(player.name));
    const isHere = this.options.here().some(({ id }) => id === player.id);
    const back = this.button('Back', () => {
      if (this.reporting) this.reporting = false;
      else this.chosen = undefined;
      this.asking = undefined;
      this.note = '';
      this.render();
    });
    if (this.asking) this.drawAsking(this.asking);
    else if (!isHere) this.panel.append(this.text('They are not here any more.'));
    else {
      const list = this.addList();
      list.classList.add('choices');
      if (this.reporting) this.drawReasons(list, player);
      else {
        for (const { label, why, sure, press } of this.options.acts(player)) {
          const act = (): void => {
            press();
            this.render();
          };
          const button = this.button(why ? `${label}: ${why}` : label, () =>
            sure ? this.ask(sure, act) : act(),
          );
          button.disabled = why !== undefined;
          list.append(button);
        }
        list.append(
          this.button('Report', () => {
            this.reporting = true;
            this.note = '';
            this.render();
          }),
        );
      }
    }
    this.drawFoot(
      back,
      this.button('Close', () => this.close()),
    );
  }

  private drawReasons(list: HTMLElement, player: Here): void {
    const report = (label: string, kind: 'name' | 'play', reason: ReportReason): void => {
      list.append(
        this.button(label, () => {
          this.options.request({ type: 'report', playerId: player.id, kind, reason });
          this.reporting = false;
          this.render();
        }),
      );
    };
    list.append(
      this.text('What is wrong? To report something they said, choose their line in chat.'),
    );
    report('Their name is rude or hurtful', 'name', 'rude');
    report('Their name passes for somebody else', 'name', 'other');
    report('They play by a script or cheat', 'play', 'cheating');
    report('They spoil the game for others', 'play', 'other');
  }

  private askByName(): void {
    const name = this.name.value.trim();
    if (!name) return;
    this.name.value = '';
    this.options.request({ type: 'askName', name });
  }

  private drawFriends(): void {
    const list = this.addList();
    const { people } = this;
    if (!people) {
      list.append(this.text('Looking...'));
      return;
    }
    const { friends, asks, sent } = people;
    for (const { id, name } of asks) {
      const answer = (yes: boolean) => (): void => {
        this.options.request({ type: 'answer', id, yes });
      };
      const [no, yes] = [this.button('No', answer(false)), this.button('Yes', answer(true))];
      no.setAttribute('aria-label', `No to ${name}`);
      yes.setAttribute('aria-label', `Yes to ${name}`);
      yes.className = 'go';
      list.append(this.row(undefined, name, ['Wants to be friends'], no, yes));
    }
    const rank = { here: 0, elsewhere: 1, away: 2 } as const;
    for (const { id } of [...friends].sort((a, b) => rank[a.where] - rank[b.where])) {
      if (!this.friendRows.includes(id)) this.friendRows.push(id);
    }
    for (const id of this.friendRows) {
      const friend = friends.find((one) => one.id === id);
      if (friend) list.append(this.friendRow(friend));
    }
    if (friends.length === 0 && asks.length === 0) {
      list.append(
        this.text('No friends yet. Press somebody under Here, or type the name of a player below.'),
      );
    }
    if (sent.length > 0) list.append(this.text('Asked, and not answered', 'label'));
    for (const { id, name } of sent) {
      const back = this.button('Take back', () => this.options.request({ type: 'end', id }));
      back.setAttribute('aria-label', `Take back the ask to ${name}`);
      list.append(this.row(undefined, name, [], back));
    }
    const bar = document.createElement('div');
    bar.className = 'search';
    bar.append(
      this.name,
      this.button('Ask', () => this.askByName()),
    );
    this.panel.append(bar);
  }

  private friendRow({ id, name, where, joins, playerId }: FriendView): HTMLElement {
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
    }
    if (joins) {
      const join = this.button('Join', () => this.options.request({ type: 'join', id }));
      join.setAttribute('aria-label', `Join ${name}`);
      join.className = 'go';
      buttons.push(join);
    }
    const end = this.button('End', () =>
      this.ask(`End your friendship with ${name}? They are not told.`, () =>
        this.options.request({ type: 'end', id }),
      ),
    );
    end.setAttribute('aria-label', `End your friendship with ${name}`);
    return this.row(undefined, name, [words], ...buttons, end);
  }
}
