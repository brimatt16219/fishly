import { AREAS, FISH, NAMELESS_CARDS } from '@fishly/content';
import type { AskMessage, AskProblem, AskRequest, BookEntry, CardsView } from '@fishly/shared';
import { formatWeight } from '../fishing/format';
import type { Kept } from '../ui/GameWindow';
import { type ListPage, ListPanel, ofThing, type Row } from '../ui/ListPanel';
import { ASK_PROBLEMS } from './words';

const { cards, tries, words } = NAMELESS_CARDS;
const SPECIES = new Map(FISH.map((one) => [one.id, one]));
const nameOf = (id: string): string => SPECIES.get(id)?.name ?? id;

export interface IndexPanelOptions {
  ask: (request: AskRequest) => void;
  /** The player's own book, as the room last sent it. */
  book: () => readonly BookEntry[];
  picture: (fishId: string) => HTMLElement | undefined;
}

/**
 * The card index of the Lending Rocks: the lines of a card, and the player's own book to look
 * for its fish in, page by page. The answer is known to the room alone.
 */
export class IndexPanel extends ListPanel {
  private readonly options: IndexPanelOptions;
  private view: CardsView | undefined;
  /** The areas of the book, the fish of one of them, or the card. */
  private at: 'card' | 'pages' | (string & {}) = 'card';
  private waits = false;

  constructor(options: IndexPanelOptions) {
    super('card-index', 'tall');
    this.options = options;
  }

  protected override get page(): string {
    return this.at;
  }

  protected override get purse(): number {
    return 0;
  }

  protected override get kept(): Kept {
    return { line: true };
  }

  open(): void {
    this.at = 'card';
    this.view = undefined;
    this.waits = true;
    this.show();
    this.options.ask({ type: 'cards' });
  }

  hear(message: Extract<AskMessage, { type: 'cards' | 'named' }>): void {
    this.waits = false;
    if (message.type === 'cards') {
      this.view = message;
      this.refresh();
      return;
    }
    this.at = 'card';
    // A quick hand may have asked about another fish meanwhile.
    this.asking = undefined;
    this.fromTop();
    if (message.right) {
      this.say(
        `${nameOf(message.fish)}! ${words.right} You take ${message.coins} coins and ${message.xp} XP.`,
      );
      return;
    }
    const wrong = words.wrong.replace('{n}', `${message.line + 1}`);
    const back = message.was && words.back.replace('{fish}', nameOf(message.was));
    this.say(back ?? `${nameOf(message.fish)}? ${wrong}`);
  }

  refused(problem: AskProblem): void {
    this.waits = false;
    this.say(ASK_PROBLEMS[problem]);
  }

  protected override draw(): ListPage {
    const read = this.view?.read ?? 0;
    const line = `${read} of ${cards} cards have their name back`;
    if (this.at === 'pages') return this.drawPages(line);
    if (this.at !== 'card') return this.drawFish(this.at, line);
    return this.drawCard(line);
  }

  private drawCard(line: string): ListPage {
    const { view } = this;
    const title = 'Card index';
    if (!view) return { title, line, body: [this.text('She pulls at the drawer.')] };
    const { card, thin, left, read } = view;
    if (card) {
      const look = this.goButton('Look in my book', () => this.turnTo('pages'));
      const more = tries - card.wrong;
      return {
        title,
        line,
        body: card.lines.map((words, i) => this.text(`${i + 1}. ${words}`)),
        hint: `${words.hint} It goes back after ${more} wrong name${more === 1 ? '' : 's'}.`,
        foot: [this.closing(), look],
      };
    }
    const says =
      read >= cards
        ? words.done
        : thin !== undefined
          ? words.thin.replace('{n}', `${thin}`).replace('{of}', `${cards}`)
          : left > 0
            ? `She has ${left} more for today.`
            : words.tomorrow;
    const next = this.goButton('Next card', () => {
      if (this.waits) return;
      this.waits = true;
      this.note = '';
      this.options.ask({ type: 'cards' });
    });
    const isMore = read < cards && thin === undefined && left > 0;
    return {
      title,
      line,
      body: [this.text(says)],
      foot: isMore ? [this.closing(), next] : [this.closing()],
    };
  }

  /** The areas of which the player has fish. */
  private drawPages(line: string): ListPage {
    const counts = new Map<string, number>();
    for (const { fishId } of this.options.book()) {
      const area = SPECIES.get(fishId)?.area;
      if (area) counts.set(area, (counts.get(area) ?? 0) + 1);
    }
    const body = AREAS.filter(({ id }) => counts.has(id)).map(
      ({ id, name }): Row => ({
        key: id,
        name,
        count: `${counts.get(id)}`,
        press: () => this.turnTo(id),
      }),
    );
    return {
      title: 'Your book',
      of: 'Card index',
      line,
      body,
      lines: 1,
      sides: 0,
      hint: 'On which page is it?',
      foot: [this.button('The card', () => this.turnTo('card'))],
    };
  }

  private drawFish(area: string, line: string): ListPage {
    const mine = this.options
      .book()
      .filter(({ fishId }) => SPECIES.get(fishId)?.area === area)
      .sort((a, b) => (nameOf(a.fishId) < nameOf(b.fishId) ? -1 : 1));
    const body = mine.map(({ fishId, heaviestGrams, riddle }) =>
      ofThing('fish', fishId, {
        key: fishId,
        name: nameOf(fishId),
        picture: this.options.picture(fishId),
        details: [`Heaviest ${formatWeight(heaviestGrams)}`, ...(riddle ? [riddle] : [])],
        buttons: [
          this.button('This one', () =>
            this.ask(`Is the card about the ${nameOf(fishId)}?`, () => this.name(fishId)),
          ),
        ],
      }),
    );
    return {
      title: AREAS.find(({ id }) => id === area)?.name ?? '',
      of: 'Card index',
      line,
      body,
      lines: 4,
      sides: 1,
      hint: 'Press a fish for all that your book says of it.',
      foot: [
        this.button('Pages', () => this.turnTo('pages')),
        this.button('The card', () => this.turnTo('card')),
      ],
    };
  }

  private name(fish: string): void {
    if (this.waits) return;
    this.waits = true;
    this.options.ask({ type: 'name', fish });
  }

  /** To the card, the pages of the book, or the fish of an area. */
  turnTo(page: string): void {
    this.at = page;
    this.note = '';
    this.fromTop();
    this.render();
  }
}
