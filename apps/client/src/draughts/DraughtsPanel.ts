import {
  afterMove,
  colOf,
  type DraughtsRequest,
  type DraughtsView,
  draughtsMoves,
  isKing,
  ownerOf,
  piecesOf,
  rowOf,
  samePath,
  takenBetween,
} from '@fishly/shared';
import type { Kept } from '../ui/GameWindow';
import { spriteCanvas } from '../ui/GameWindow';
import { type ListPage, ListPanel } from '../ui/ListPanel';
import type { Sprite } from '../ui/pixelArt';
import { MARKS, PIECE_COLORS, PIECES, SQUARE } from './pieces';
import './draughts.css';

export interface DraughtsPanelOptions {
  ask: (request: DraughtsRequest) => void;
  /** Who plays for the house. */
  house: string;
  /** Whether the player stands by the board, without which nothing can be moved. */
  isNear: () => boolean;
}

const LETTERS = 'ABCDEFGH';
/** The largest a pixel of the board is, in CSS pixels, and what is left free beside it on a phone. */
const LARGEST = 3.4;
const BESIDE = 34;

const nameOf = (square: number): string => `${LETTERS[colOf(square)]}${rowOf(square) + 1}`;

/**
 * The draughts board. The room holds the game and says what may be done; the page works the
 * same rules out for itself only to show which pieces may go where. A move is pressed square
 * by square, so that a long chain of captures is as easy for a thumb as a single step.
 */
export class DraughtsPanel extends ListPanel {
  private game: DraughtsView | undefined;
  private waits: string | undefined;
  private isWaiting = false;
  /** The squares pressed of the move that is being made. */
  private quoted = '';
  private pressed: number[] = [];
  /** A move sent, until the room has answered. */
  private sent: number[] | undefined;
  private until = 0;
  private readonly clock = document.createElement('p');
  private ticking = 0;

  constructor(private readonly options: DraughtsPanelOptions) {
    super('draughts');
    this.clock.className = 'clock';
    this.clock.setAttribute('role', 'timer');
  }

  protected override get page(): string {
    return this.game ? 'game' : 'table';
  }

  protected override get purse(): number {
    return 0;
  }

  protected override get kept(): Kept {
    return { line: true, news: 2 };
  }

  open(): void {
    if (this.game?.over) this.game = undefined;
    this.show();
    window.clearInterval(this.ticking);
    this.ticking = window.setInterval(() => this.tellTime(), 500);
  }

  override close(): void {
    window.clearInterval(this.ticking);
    this.pressed = [];
    super.close();
  }

  /** Who waits at the board. */
  setTable(waits: string | undefined, mine: boolean): void {
    this.waits = waits;
    this.isWaiting = mine;
    if (!this.game) this.refresh();
  }

  setGame(game: DraughtsView): void {
    this.game = game;
    this.quoted = '';
    this.isWaiting = false;
    this.until = performance.now() + game.left * 1000;
    this.pressed = [];
    this.sent = undefined;
    this.note = '';
    this.refresh();
  }

  /** What the townsperson says when it is over. */
  quote(words: string): void {
    this.quoted = words;
    this.refresh();
  }

  /** Turned down: the board is as it was. */
  refused(words: string): void {
    this.sent = undefined;
    this.pressed = [];
    this.say(words);
  }

  get current(): DraughtsView | undefined {
    return this.game;
  }

  /** The connection is gone, and with it what the room last said. */
  forget(): void {
    this.game = undefined;
    this.waits = undefined;
    this.isWaiting = false;
    this.refresh();
  }

  private tellTime(): void {
    const { game } = this;
    if (!game || game.over) return;
    const left = Math.max(0, Math.ceil((this.until - performance.now()) / 1000));
    const time = left >= 60 ? `${Math.floor(left / 60)} min ${left % 60} s` : `${left} s`;
    const isMine = game.turn === game.side;
    // The townsperson plays when he likes: no time runs for him.
    const words = isMine
      ? `Your move: ${time}`
      : game.against
        ? `Their move: ${time}`
        : 'Their move';
    if (this.clock.textContent !== words) this.clock.textContent = words;
    this.clock.classList.toggle('short', left <= 10 && (isMine || game.against !== undefined));
  }

  protected override draw(): ListPage {
    return this.game ? this.board(this.game) : this.table();
  }

  private table(): ListPage {
    const { ask, house } = this.options;
    const other = this.waits;
    const choices = this.isWaiting
      ? [this.button('Stop waiting', () => ask({ type: 'stop' }))]
      : [
          this.goButton(other ? `Play ${other}` : 'Wait for somebody to play with', () =>
            ask({ type: 'wait' }),
          ),
          this.button(`Play ${house}`, () => ask({ type: 'house' })),
        ];
    return {
      title: 'Draughts',
      line: this.isWaiting ? 'You wait at the board.' : 'For two. Nothing is staked.',
      sides: 0,
      body: [
        this.text('Move one step forward, at a slant, on the dark squares.'),
        this.text('If you can jump over a piece you must, and go on as long as you can.'),
        this.text('Reach the far row and you are crowned. A king goes back as well as forward.'),
        this.text('Whoever has no move left has lost.'),
        this.text(
          this.isWaiting
            ? 'Stay near. Whoever comes to the board next plays you.'
            : `${house} plays when nobody else will. He does it from the pier, without looking.`,
        ),
      ],
      choices,
      foot: [this.closing()],
    };
  }

  private board(game: DraughtsView): ListPage {
    const { ask, house } = this.options;
    const { side, over, against = house } = game;
    const mine = piecesOf(game.board, side);
    const theirs = piecesOf(game.board, side === 0 ? 1 : 0);
    this.tellTime();
    if (over) this.clock.textContent = outcome(game, against);
    this.clock.classList.toggle('short', false);
    const isMine = !over && game.turn === side;
    const mustTake = isMine && this.moves(game).some(([a = 0, b = 0]) => isCapture(a, b));
    return {
      title: over ? 'The game is over' : `Against ${against}`,
      line: `You are the ${side === 0 ? 'round white' : 'red cornered'} ones. ${mine} to ${theirs}.`,
      sides: 0,
      body: [
        this.clock,
        this.squares(game),
        ...(over && this.quoted ? [this.text(this.quoted)] : []),
      ],
      hint: over
        ? ''
        : !isMine
          ? 'They are thinking.'
          : this.pressed.length > 1
            ? 'Go on: there is more to take.'
            : mustTake
              ? 'You can take one, so you must.'
              : 'Press a piece, then where it goes.',
      foot: over
        ? [
            this.closing(),
            this.goButton('Again', () => {
              this.game = undefined;
              this.note = '';
              this.render();
            }),
          ]
        : [
            this.button('Give up', () =>
              this.ask('Give the game up? It counts as lost.', () => ask({ type: 'giveUp' })),
            ),
            this.closing(),
          ],
    };
  }

  private moves({ board, side, turn, over }: DraughtsView): number[][] {
    return over || turn !== side || this.sent ? [] : draughtsMoves(board, side);
  }

  private squares(game: DraughtsView): HTMLElement {
    const { side, last = [] } = game;
    const moves = this.moves(game);
    const { pressed: picked } = this;
    const begun = moves.filter((path) => picked.every((square, i) => path[i] === square));
    const nexts = new Set(picked.length > 0 ? begun.map((path) => path[picked.length]) : []);
    const starts = new Set(moves.map(([from]) => from));
    const shown = this.shownBoard(game);
    const standsAt = picked.at(-1);

    const ratio = window.devicePixelRatio;
    const wide = Math.min(LARGEST, (window.innerWidth - BESIDE) / 8 / SQUARE);
    const scale = Math.max(1, Math.floor(wide * ratio)) / ratio;
    const box = document.createElement('div');
    box.className = 'board';
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', 'The board');
    box.style.setProperty('--square', `${SQUARE * scale}px`);
    for (let at = 0; at < 64; at++) {
      // Whoever plays sees their own pieces at the foot of the board.
      const place = side === 0 ? 63 - at : at;
      const row = place >> 3;
      const col = place % 8;
      if ((row + col) % 2 === 0) {
        box.append(document.createElement('span'));
        continue;
      }
      const square = row * 4 + (col >> 1);
      const piece = shown[square] ?? '.';
      const button = this.button('', () => this.press(square));
      button.className = 'square';
      if (last.includes(square)) button.classList.add('last');
      const mayGo = nexts.has(square);
      const may = picked.length < 2 && starts.has(square);
      const sprites: (Sprite | undefined)[] = [
        PIECES[piece],
        square === standsAt ? MARKS.taken : may ? MARKS.may : undefined,
        mayGo ? MARKS.spot : undefined,
      ];
      button.append(
        ...sprites.flatMap((sprite) => (sprite ? spriteCanvas(sprite, PIECE_COLORS, scale) : [])),
      );
      const what =
        piece === '.'
          ? 'empty'
          : `${ownerOf(piece) === side ? 'yours' : 'theirs'}${isKing(piece) ? ', a king' : ''}`;
      button.setAttribute(
        'aria-label',
        `${nameOf(square)}, ${what}${mayGo ? ', may go here' : may ? ', may move' : ''}`,
      );
      button.disabled = !mayGo && !may;
      box.append(button);
    }
    return box;
  }

  /** The board with what is pressed or sent of a move already made on it. */
  private shownBoard({ board }: DraughtsView): string {
    const path = this.sent ?? this.pressed;
    return path.length > 1 ? afterMove(board, path) : board;
  }

  private press(square: number): void {
    const { game } = this;
    if (!game) return;
    if (!this.options.isNear()) {
      this.say('Go back to the board first.');
      return;
    }
    const moves = this.moves(game);
    const { pressed: picked } = this;
    const goesOn = moves.some(
      (path) => path[picked.length] === square && picked.every((one, i) => path[i] === one),
    );
    // A press on another piece takes that one up instead.
    this.pressed = picked.length > 0 && goesOn ? [...picked, square] : [square];
    const whole = this.pressed.length > 1 && moves.find((path) => samePath(path, this.pressed));
    if (whole) {
      this.sent = whole;
      this.options.ask({ type: 'move', path: whole });
    }
    this.note = '';
    this.render();
  }
}

const isCapture = (from: number, to: number): boolean => takenBetween(from, to) !== undefined;

function outcome({ over }: DraughtsView, against: string): string {
  if (!over) return '';
  if (over.won === undefined) return 'A draw.';
  if (over.how === 'board') return over.won ? 'You have won.' : `${against} has won.`;
  if (over.how === 'clock') {
    return over.won ? `${against} ran out of time. You have won.` : 'You ran out of time.';
  }
  return over.won ? `${against} gave up. You have won.` : 'You gave up.';
}
