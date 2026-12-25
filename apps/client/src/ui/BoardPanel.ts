import { FISH, GUILDS, type GuildBoardId, VARIANTS } from '@fishly/content';
import { type BoardRow, type BoardsMessage, type BoardsRequest, fishName } from '@fishly/shared';
import { formatWeight } from '../fishing/format';
import { crestPicture } from './crestPicture';
import type { Kept, TabLook } from './GameWindow';
import { monthWords, number } from './guildWords';
import { type ListPage, ListPanel, type Row } from './ListPanel';

type Board = Extract<BoardsMessage, { type: 'board' }>;

const TABS: readonly TabLook<GuildBoardId>[] = [
  { id: 'rating', name: 'Rating', picture: 'rating' },
  { id: 'catches', name: 'Catches', picture: 'catches' },
  { id: 'rarest', name: 'Rarest', picture: 'rarest' },
  { id: 'heaviest', name: 'Heaviest', picture: 'heaviest' },
];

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

  /** The boards of the guilds are the ones with tabs. */
  protected override get kept(): Kept {
    return { tabs: this.asked.type === 'guilds' };
  }

  protected override draw(): ListPage {
    const { asked, board } = this;
    const body: (Row | HTMLElement)[] = [];
    if (!board) body.push(this.text('Looking...'));
    else if (board.rows.length === 0) body.push(this.text('Nobody stands here yet.'));
    else {
      let before = 0;
      for (const row of board.rows) {
        // The player's own place, away from the first fifty, stands under a line.
        if (row.place > before + 1 && before > 0) body.push(this.gap());
        before = row.place;
        body.push(this.standing(row));
      }
    }
    if (board?.beyond) body.push(this.text('Your own place is past the 10,000th.'));
    const at = asked.type === 'guilds' && asked.month !== undefined ? { month: asked.month } : {};
    return {
      title: this.title(),
      beside: asked.type === 'guilds' ? this.monthButton(asked) : undefined,
      tabs:
        asked.type === 'guilds'
          ? this.turns(TABS, asked.board, (id) => this.look({ type: 'guilds', board: id, ...at }))
          : undefined,
      sides: 1,
      lines: 2,
      body,
      hint: this.hint(),
    };
  }

  private title(): string {
    const { asked } = this;
    if (asked.type === 'books') return 'Fullest books';
    if (asked.type === 'day') return "Today's heaviest";
    if (asked.type === 'guilds') {
      return GUILDS.boards.find(({ id }) => id === asked.board)?.name ?? 'Guilds';
    }
    return `Heaviest ${FISH.find(({ id }) => id === asked.fishId)?.name ?? 'fish'}`;
  }

  private hint(): string {
    const { asked, board } = this;
    if (asked.type === 'books') return 'By species caught, then by mastery over all of them.';
    if (asked.type === 'day') {
      return 'Each angler with their heaviest fish today, in every sea. Wiped clean at midnight, by Greenwich.';
    }
    if (asked.type === 'fish') return 'Each angler with their heaviest off their own rod.';
    if (board?.checking && asked.month === undefined) {
      return 'The month before is being checked. Its statues change tomorrow.';
    }
    return GUILDS.boards.find(({ id }) => id === asked.board)?.words ?? '';
  }

  /** Turns between the month under way and the last one closed. */
  private monthButton({ board, month }: Extract<BoardsRequest, { type: 'guilds' }>): HTMLElement {
    const closed = this.board?.closed ?? month;
    const isNow = month === undefined;
    const button = this.button(isNow ? 'This month' : monthWords(month), () => {
      this.fromTop();
      this.look({ type: 'guilds', board, ...(isNow && closed && { month: closed }) });
      this.render();
    });
    button.disabled = isNow && !closed;
    button.title = isNow ? 'To the month before' : 'To this month';
    return button;
  }

  /** One row: the place, the name with its tag, and what counts at the end. */
  private standing({ place, name, tag, crest, value, tiers, fish, mine }: BoardRow): Row {
    const what = fish && fishName(fish, { fish: FISH, variants: VARIANTS });
    return {
      key: `${place} ${name}`,
      picture: crest === undefined ? undefined : crestPicture(crest),
      name: `${number(place)}. ${tag ? `[${tag}] ` : ''}${name}`,
      count: this.worth(value),
      details: [
        ...(what ? [what] : this.asked.type === 'day' ? ['A fish you have yet to meet'] : []),
        ...(tiers === undefined ? [] : [`${number(tiers)} mastery tier${tiers === 1 ? '' : 's'}`]),
      ],
      className: mine ? 'mine' : '',
    };
  }

  private worth(value: number | undefined): string {
    const { asked } = this;
    if (value === undefined) return '';
    if (asked.type === 'books') return `${value} of ${FISH.length}`;
    const isWeight = asked.type === 'fish' || asked.type === 'day' || asked.board === 'heaviest';
    return isWeight ? formatWeight(value) : number(value);
  }

  private gap(): HTMLElement {
    const gap = document.createElement('div');
    gap.className = 'gap';
    return gap;
  }
}
