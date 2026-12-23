import { FISH, GUILDS, type GuildBoardId, VARIANTS } from '@fishly/content';
import { type BoardRow, type BoardsMessage, type BoardsRequest, fishName } from '@fishly/shared';
import { formatWeight } from '../fishing/format';
import { crestPicture } from './crestPicture';
import { monthWords, number } from './guildWords';
import { ListPanel } from './ListPanel';
import { rateFish } from './rarity';

type Board = Extract<BoardsMessage, { type: 'board' }>;

/** The room takes one request a second: a board pressed sooner is asked for again after this, in milliseconds. */
const AGAIN_MS = 1_100;

/**
 * The boards: the heaviest of a species, the fullest books, and the four of
 * the guilds, for this month and the last one. The room sends the rows, with
 * nobody named who does not want it.
 */
export class BoardPanel extends ListPanel {
  private asked: BoardsRequest = { type: 'books' };
  private board: Board | undefined;
  private again: number | undefined;

  constructor(private readonly request: (request: BoardsRequest) => void) {
    super('boards');
  }

  protected override get page(): string {
    return JSON.stringify(this.asked);
  }

  protected override get purse(): number {
    return 0;
  }

  open(request: BoardsRequest): void {
    this.look(request);
    this.show();
  }

  override close(): void {
    window.clearTimeout(this.again);
    super.close();
  }

  heard(message: BoardsMessage): void {
    if (!this.isOpen) return;
    if (message.type === 'refused') {
      if (message.problem === 'wait') {
        window.clearTimeout(this.again);
        this.again = window.setTimeout(() => this.request(this.asked), AGAIN_MS);
      } else this.say('There is no such board.');
      return;
    }
    // One asked for before another tab was pressed.
    if (JSON.stringify(message.asked) !== JSON.stringify(this.asked)) return;
    this.board = message;
    this.refresh();
  }

  private look(request: BoardsRequest): void {
    window.clearTimeout(this.again);
    this.asked = request;
    this.board = undefined;
    this.request(request);
  }

  protected override draw(): void {
    const { asked, board } = this;
    this.panel.append(this.heading(this.title()));
    if (asked.type === 'guilds') this.drawTabs(asked);
    const list = this.listBox();
    if (!board) list.append(this.text('Looking...'));
    else if (board.rows.length === 0) list.append(this.text('Nobody stands here yet.'));
    else {
      let before = 0;
      for (const row of board.rows) {
        // The player's own place, away from the first fifty, stands under a line.
        if (row.place > before + 1 && before > 0) list.append(this.gap());
        before = row.place;
        list.append(this.line(row));
      }
    }
    if (board?.beyond) list.append(this.text('Your own place is past the 10,000th.'));
    this.panel.append(list);
    const words = this.note || this.hint();
    if (words) this.panel.append(this.text(words, this.note ? 'warning' : 'hint'));
    this.panel.append(this.actions(this.button('Close', () => this.close())));
  }

  private title(): string {
    const { asked } = this;
    if (asked.type === 'books') return 'Fullest books';
    if (asked.type === 'guilds') {
      return GUILDS.boards.find(({ id }) => id === asked.board)?.name ?? 'Guilds';
    }
    return `Heaviest ${FISH.find(({ id }) => id === asked.fishId)?.name ?? 'fish'}`;
  }

  private hint(): string {
    const { asked, board } = this;
    if (asked.type === 'books') return 'By species caught, then by mastery over all of them.';
    if (asked.type === 'fish') return 'Each angler with their heaviest off their own rod.';
    if (board?.checking && asked.month === undefined) {
      return 'The month before is being checked. Its statues change tomorrow.';
    }
    return GUILDS.boards.find(({ id }) => id === asked.board)?.words ?? '';
  }

  /** The four statues in short, and the month under way or the last one closed. */
  private drawTabs({ board, month }: Extract<BoardsRequest, { type: 'guilds' }>): void {
    const names: Record<GuildBoardId, string> = {
      rating: 'Rating',
      catches: 'Catches',
      rarest: 'Rarest',
      heaviest: 'Heaviest',
    };
    const ids = GUILDS.boards.map(({ id }) => id);
    const at = month === undefined ? {} : { month };
    this.panel.append(
      this.tabs(ids, names, board, (id) => this.look({ type: 'guilds', board: id, ...at })),
    );
    const closed = this.board?.closed ?? month;
    if (!closed) return;
    this.panel.append(
      this.tabs(
        ['now', 'closed'],
        { now: 'This month', closed: monthWords(closed) },
        month === undefined ? 'now' : 'closed',
        (which) =>
          this.look({ type: 'guilds', board, ...(which === 'closed' && { month: closed }) }),
      ),
    );
  }

  /** One row: the place, the name with its tag, and what counts at the end. */
  private line({ place, name, tag, crest, value, tiers, fish, mine }: BoardRow): HTMLElement {
    const row = document.createElement('div');
    row.className = 'standing';
    if (mine) row.classList.add('mine');
    const at = document.createElement('b');
    at.textContent = number(place);
    const who = document.createElement('p');
    if (tag) {
      const guild = document.createElement('i');
      guild.textContent = `[${tag}] `;
      who.append(guild);
    }
    who.append(name);
    const what = fish && fishName(fish, { fish: FISH, variants: VARIANTS });
    if (what) who.append(rateFish(this.detail(what), fish.fishId));
    if (tiers !== undefined) {
      who.append(this.detail(`${number(tiers)} mastery tier${tiers === 1 ? '' : 's'}`));
    }
    row.append(at, ...(crest ? [crestPicture(crest)] : []), who);
    const worth = this.worth(value);
    if (worth) row.append(this.text(worth, 'worth'));
    return row;
  }

  private worth(value: number | undefined): string {
    const { asked } = this;
    if (value === undefined) return '';
    if (asked.type === 'books') return `${value} of ${FISH.length}`;
    const isWeight = asked.type === 'fish' || asked.board === 'heaviest';
    return isWeight ? formatWeight(value) : number(value);
  }

  /** A quieter line under a name. A paragraph cannot hold another one. */
  private detail(words: string): HTMLElement {
    const line = document.createElement('span');
    line.className = 'detail';
    line.textContent = words;
    return line;
  }

  private gap(): HTMLElement {
    const gap = document.createElement('div');
    gap.className = 'gap';
    return gap;
  }
}
