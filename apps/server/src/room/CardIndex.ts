import {
  type AskProblem,
  CARDS_RECORD,
  type Card,
  type CardFish,
  type CardsKept,
  calendarDay,
  cardFish,
  cardLines,
  drawCard,
  lineAgainst,
  newQuest,
  type QuestRecord,
  readCards,
  writeCards,
} from '@fishly/shared';
import type { AskTools } from './Asks.ts';
import type { Seat } from './IslandRoom.ts';

/**
 * The twelve cards of the Lending Rocks in one room (`packages/shared/src/riddles.ts`): which card
 * a player has before them, out of their own book, and whether they named it. The page is sent the
 * lines and never the fish. A wrong name costs nothing but one of the tries, and with the last of
 * them the card goes back and is told, for the next is about another draw.
 */
export class CardIndex {
  private readonly tools: AskTools;
  private readonly kept = new Map<string, CardsKept>();

  constructor(tools: AskTools) {
    this.tools = tools;
  }

  private get rules() {
    return this.tools.room.content.cards;
  }

  arrived(seat: Seat, quests: readonly QuestRecord[]): void {
    this.kept.set(seat.id, readCards(quests.find(({ quest }) => quest === CARDS_RECORD)));
  }

  left({ id }: Seat): void {
    this.kept.delete(id);
  }

  /** Lays a card before them: the one they have, or a new one if one is due. */
  open(seat: Seat): AskProblem | undefined {
    const kept = this.mayRead(seat);
    if (typeof kept === 'string') return kept;
    this.catchUp(seat, kept);
    const fish = this.fishOf(seat);
    // A card of a fish that has left the game since is no card.
    const answer = kept.card && fish.find(({ species }) => species.id === kept.card?.fish);
    if (answer || kept.read.length >= this.rules.cards || kept.drawn >= this.rules.daily) {
      this.show(seat, kept, fish);
      return undefined;
    }
    const seed = this.tools.own.seedOf(seat, 'cards');
    const about = (not: readonly string[]) =>
      drawCard(this.rules, fish, { seed, draw: kept.all, not });
    // Twelve different fish, unless their book has no twelve that can be told apart.
    const card = about(kept.read) ?? about([]);
    if (card) this.keep(seat, { ...kept, card, drawn: kept.drawn + 1, all: kept.all + 1 });
    this.show(seat, this.of(seat), fish);
    return undefined;
  }

  /** Says which fish the card is about. It has to be in their book. */
  name(seat: Seat, id: string): AskProblem | undefined {
    const kept = this.mayRead(seat);
    if (typeof kept === 'string') return kept;
    const { card } = kept;
    const fish = this.fishOf(seat);
    const answer = fish.find(({ species }) => species.id === card?.fish);
    const said = fish.find(({ species }) => species.id === id);
    if (!card || !answer || !said) return 'none';
    const line = lineAgainst(this.rules, card, answer, said);
    if (line === undefined) this.right(seat, kept, id);
    else this.wrong(seat, kept, card, { id, line });
    this.show(seat, this.of(seat), fish);
    return undefined;
  }

  private right(seat: Seat, { card: _, ...kept }: CardsKept, fish: string): void {
    const { pay } = this.rules;
    const now = { ...kept, read: [...kept.read, fish] };
    this.kept.set(seat.id, now);
    // With the pay in one write, which the database takes once for each card.
    const coins = this.tools.host.pay(seat, this.recordOf(now), pay);
    this.tools.tell(seat, { type: 'named', right: true, fish, coins, xp: pay.xp });
    this.tools.host.did(seat, 'card', 1);
  }

  private wrong(
    seat: Seat,
    kept: CardsKept,
    card: Card,
    { id, line }: { id: string; line: number },
  ): void {
    const wrong = card.wrong + 1;
    const { card: _, ...without } = kept;
    const isBack = wrong >= this.rules.tries;
    this.keep(seat, isBack ? without : { ...kept, card: { ...card, wrong } });
    this.tools.tell(seat, {
      type: 'named',
      right: false,
      fish: id,
      line,
      ...(isBack && { was: card.fish }),
    });
  }

  // ------------------------------------------------------------ what is kept

  /** Their cards as they stand today, if they stand at the desk and she has asked them. */
  private mayRead(seat: Seat): CardsKept | AskProblem {
    if (!this.tools.host.quest(seat, this.rules.quest)) return 'none';
    if (!this.tools.room.standsBy(seat, this.rules.person)) return 'away';
    return this.of(seat);
  }

  private of(seat: Seat): CardsKept {
    const kept = this.kept.get(seat.id) ?? readCards(undefined);
    const day = calendarDay(this.tools.host.wall());
    return kept.day === day ? kept : { ...kept, day, drawn: 0 };
  }

  private fishOf(seat: Seat): CardFish[] {
    return cardFish(this.tools.room.content, this.tools.host.book(seat));
  }

  private recordOf(kept: CardsKept): QuestRecord {
    const isDone = kept.read.length >= this.rules.cards;
    const found = writeCards(kept);
    return { ...newQuest(CARDS_RECORD), count: kept.read.length, found, done: isDone };
  }

  private keep(seat: Seat, kept: CardsKept): void {
    this.kept.set(seat.id, kept);
    const record = this.recordOf(kept);
    this.tools.room.write(seat, (store, who) => store.setQuest(who, record));
  }

  /** Her errand counts what was read, also if the server went down between a card and the count of it. */
  private catchUp(seat: Seat, { read }: CardsKept): void {
    const errand = this.tools.host.quest(seat, this.rules.quest);
    if (!errand || errand.done || errand.step > 0) return;
    const behind = read.length - errand.count;
    if (behind > 0) this.tools.host.did(seat, 'card', behind);
  }

  private show(seat: Seat, kept: CardsKept, fish: readonly CardFish[]): void {
    const { cards, daily } = this.rules;
    const { card } = kept;
    const answer = card && fish.find(({ species }) => species.id === card.fish);
    this.tools.tell(seat, {
      type: 'cards',
      read: kept.read.length,
      left: kept.read.length >= cards ? 0 : Math.max(0, daily - kept.drawn),
      ...(fish.length < cards && { thin: fish.length }),
      ...(answer && {
        card: { lines: cardLines(this.tools.room.content, card, answer), wrong: card.wrong },
      }),
    });
  }

  // ------------------------------------------------------------ for development

  /** Forgets that any were drawn today. */
  force(seat: Seat): void {
    this.keep(seat, { ...this.of(seat), drawn: 0 });
  }
}
