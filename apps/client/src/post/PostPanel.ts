import { type Present, ROUND, SEA, type TownId } from '@fishly/content';
import {
  type LetterView,
  letterWaits,
  type PostMessage,
  type PostRequest,
  type RoundMessage,
  type RoundParcel,
  type RoundPlayer,
  type RoundRequest,
} from '@fishly/shared';
import type { Kept, TabLook } from '../ui/GameWindow';
import { type ListPage, ListPanel, type Row } from '../ui/ListPanel';
import {
  deliveredWords,
  emptyRound,
  handRows,
  ROUND_PROBLEMS,
  type RoundPress,
  type RoundView,
  weekRows,
} from './round';
import { dayWords, letterState, POST_PROBLEMS, presentWords, takenWords } from './words';

type Tab = 'letters' | 'round';

export interface PostPanelOptions {
  ask: (request: PostRequest) => void;
  askRound: (request: RoundRequest) => void;
  who: () => RoundPlayer;
  /** Whose post it is. */
  name: () => string;
  /** A small picture of a present, a new one each time, or undefined. */
  picture: (present: Present) => HTMLElement | undefined;
}

/**
 * What is in the mailbox: letters from the maker of the game, and one of them
 * opened, with what came with it. All of it is the room's; words from a letter
 * are shown as words and never as anything else. And the parcels of the week.
 */
export class PostPanel extends ListPanel {
  private readonly options: PostPanelOptions;
  private letters: readonly LetterView[] | undefined;
  /** The letter in hand. */
  private open_: number | undefined;
  private tab: Tab = 'letters';
  private at: TownId = 'lanternquay';
  round: RoundView = emptyRound();

  constructor(options: PostPanelOptions) {
    super('post');
    this.options = options;
  }

  protected override get page(): string {
    return `${this.tab} ${this.open_ ?? 'all'}`;
  }

  protected override get purse(): number {
    return 0;
  }

  protected override get kept(): Kept {
    return { line: true, tabs: true };
  }

  open(at: TownId): void {
    this.at = at;
    this.open_ = undefined;
    // With a parcel for this mailbox, that is what one has come for.
    this.tab = this.round.hands.some(({ to }) => to === at) ? 'round' : 'letters';
    this.letters = undefined;
    this.show();
    this.options.ask({ type: 'look' });
    this.options.askRound({ type: 'look' });
  }

  hearRound(message: RoundMessage): void {
    if (message.type === 'round') {
      this.round = message;
      this.refresh();
    } else if (message.type === 'done') this.say(deliveredWords(message));
    else this.say(ROUND_PROBLEMS[message.problem]);
  }

  hear(message: PostMessage): void {
    if (message.type === 'letters') {
      this.letters = message.letters;
      this.refresh();
    } else if (message.type === 'taken') this.say(takenWords(message.got, message.had));
    else if (message.type === 'refused') this.say(POST_PROBLEMS[message.problem]);
  }

  protected override key(event: KeyboardEvent): void {
    if (event.key === 'Escape' && this.open_ !== undefined && !this.asking) this.back();
    else super.key(event);
  }

  private back(): void {
    this.open_ = undefined;
    this.note = '';
    this.fromTop();
    this.refresh();
  }

  protected override draw(): ListPage {
    if (this.tab === 'round') return this.roundPage();
    const letter = this.letters?.find(({ id }) => id === this.open_);
    if (letter?.opened) return this.letterPage(letter);
    const { letters } = this;
    const waiting = (letters ?? []).filter(letterWaits).length;
    return {
      title: 'Post',
      of: this.options.name(),
      tabs: this.tabsNow(),
      line: letters && (waiting === 0 ? 'Nothing new' : `${waiting} waiting`),
      body: this.rows(),
      hint: 'The same post waits in the mailbox of every large town.',
      sides: 1,
    };
  }

  private tabsNow() {
    const here = this.round.hands.filter(({ to }) => to === this.at).length;
    const all: readonly TabLook<Tab>[] = [
      { id: 'letters', name: 'Post', picture: 'post' },
      { id: 'round', name: 'Parcels', picture: 'parcel', waiting: here },
    ];
    return this.turns(all, this.tab, (id) => {
      this.tab = id;
    });
  }

  private roundPage(): ListPage {
    const { round, at } = this;
    const send = (type: 'take' | 'deliver', { week, slot }: RoundParcel): void =>
      this.options.askRound({ type, week, slot });
    const press: RoundPress = {
      at,
      who: this.options.who(),
      button: (words, act) => this.goButton(words, act),
      take: (parcel) => send('take', parcel),
      deliver: (parcel) => send('deliver', parcel),
    };
    const hands = handRows(round, press);
    return {
      title: 'Parcels',
      of: SEA.places.find(({ id }) => id === at)?.name,
      tabs: this.tabsNow(),
      line: `${round.hands.length} of ${ROUND.hands} in hand`,
      body: [
        ...(hands.length > 0 ? [this.group('In hand'), ...hands] : []),
        this.group('This week'),
        ...weekRows(round, press),
      ],
      hint: 'Three a week are yours to carry. Take as long as you like.',
      sides: 1,
    };
  }

  private rows(): (Row | HTMLElement)[] {
    const { letters } = this;
    if (!letters) return [this.text('Looking in the mailbox...')];
    if (letters.length === 0) return [this.text('There is nothing in it but a spider.')];
    return letters.map((letter): Row => {
      const waits = letterWaits(letter);
      const words = letter.opened ? 'Read' : 'Open';
      const press = (): void => this.turnTo(letter);
      const button = waits ? this.goButton(words, press) : this.button(words, press);
      button.setAttribute('aria-label', `${words}: ${letter.title}`);
      return {
        key: `${letter.id}`,
        name: letter.title,
        details: [
          waits ? { words: letterState(letter), as: 'todo' } : letterState(letter),
          dayWords(letter.at),
        ],
        buttons: [button],
        press,
      };
    });
  }

  private turnTo({ id, opened }: LetterView): void {
    this.open_ = id;
    this.note = '';
    this.fromTop();
    this.refresh();
    if (!opened) this.options.ask({ type: 'open', id });
  }

  private letterPage({ id, title, at, lines = [], presents = [], taken }: LetterView): ListPage {
    const back = this.button('Back', () => this.back());
    const isFull = presents.length > 0 && !taken;
    const take = this.goButton('Take it out', () => this.options.ask({ type: 'take', id }));
    return {
      title,
      line: dayWords(at),
      body: [
        ...lines.map((line) => this.text(line, 'letter')),
        ...(presents.length > 0 ? [this.group(taken ? 'It came with' : 'In the envelope')] : []),
        ...presents.map((present, i): Row => {
          const { name, detail } = presentWords(present);
          const row = { key: `present ${i}`, name, details: [detail], locked: taken === true };
          return { ...row, picture: this.options.picture(present) };
        }),
      ],
      lines: 2,
      sides: 0,
      foot: isFull ? [back, take] : [back],
    };
  }
}
