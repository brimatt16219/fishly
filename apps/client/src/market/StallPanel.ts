import { BAITS, BOBBERS, lookId, type MarketWare, RELICS, RODS, STOCK } from '@fishly/content';
import {
  type BagView,
  comesAgain,
  type MarketProblem,
  type MarketRequest,
  MOST_BAIT,
  waresOn,
  whyNotSold,
} from '@fishly/shared';
import { levelWords } from '../ui/BagPanel';
import { coinCount, type Kept } from '../ui/GameWindow';
import { baitWords, rodCoatWords, rodLine } from '../ui/gear';
import { coins, type ListPage, ListPanel, type Row } from '../ui/ListPanel';
import type { Cell } from '../ui/ThingGrid';
import { lookPartOf, MARKET_PROBLEMS, stallOf, wareName } from './words';

export interface StallPanelOptions {
  request: (request: MarketRequest) => void;
  /** Which night it is now. */
  night: () => number;
  level: () => number;
  /** The clothes that are theirs, by id. */
  looks: () => readonly string[];
  picture: (ware: MarketWare, isBig: boolean) => HTMLElement | undefined;
}

/** Ten pieces of bait at one press, in the corner of its cell. */
const TEN = 10;
/** What each kind of thing is for, once, under its own words. */
const FOR: Readonly<Record<MarketWare['kind'], string>> = {
  rod: 'It is yours for good',
  relic: 'For the altar under Tidelight Knoll',
  look: 'Put it on at the Last Peg, on the market street',
  bobber: 'Only for looks. Others see it too',
  decor: 'To be set out in a tank of your aquarium',
  bait: 'A bite takes one piece',
};

/**
 * A stall of Undersold: what is out tonight, as pictures with their prices, and
 * the one chosen with all its words. The room sells, at the same price to everybody.
 */
export class StallPanel extends ListPanel {
  private bag: BagView | undefined;
  private stall = '';
  /** The night whose things are shown. */
  private shown = 0;
  private due: number | undefined;

  constructor(private readonly options: StallPanelOptions) {
    super('stall');
  }

  protected override get page(): string {
    return this.stall;
  }

  protected override get purse(): number {
    return this.bag?.coins ?? 0;
  }

  protected override get kept(): Kept {
    return { line: true };
  }

  open(stall: string, first?: string): void {
    this.stall = stall;
    this.shown = this.options.night();
    this.chooseNoCell(stall);
    if (first !== undefined) this.chooseCell(stall, first);
    this.show();
    // Night may go round while it is open.
    window.clearInterval(this.due);
    this.due = window.setInterval(() => {
      if (this.shown === this.options.night()) return;
      this.shown = this.options.night();
      this.say(MARKET_PROBLEMS.changed);
    }, 2_000);
  }

  override close(): void {
    window.clearInterval(this.due);
    super.close();
  }

  setBag(bag: BagView): void {
    this.bag = bag;
    this.refresh();
  }

  refused(problem: MarketProblem): void {
    this.say(MARKET_PROBLEMS[problem]);
  }

  bought(ware: MarketWare, count: number): void {
    const name = wareName(ware);
    this.say(ware.kind === 'bait' ? `${count} ${name}, in your bait box.` : `Yours: ${name}.`);
  }

  protected override draw(): ListPage {
    const stall = stallOf(this.stall);
    const { bag } = this;
    if (!stall || !bag) return { title: stall?.name ?? 'A stall', body: [] };
    const out = waresOn(stall, this.shown);
    return {
      title: stall.name,
      line: stall.line,
      purse: bag.coins,
      // Two nights are soon round. Of a longer round it is shown what comes, and when.
      body: [
        ...out.map((ware) => this.row(ware, bag)),
        ...(stall.round === undefined
          ? []
          : comesAgain(stall, this.shown).map(({ ware, nights }) => this.later(ware, nights, bag))),
      ],
      sides: stall.wares.some(({ kind }) => kind === 'bait') ? 3 : 1,
      grid: {},
      hint: stall.wares.some(({ night }) => night !== undefined)
        ? stall.round !== undefined
          ? `Everything is out again every ${stall.round} nights. Nothing is ever gone.`
          : 'Something else is out tomorrow night, and this again the night after.'
        : 'The same every night, and never sold out.',
    };
  }

  /** Something that is not out tonight: what it is and costs, and when it can be bought. */
  private later(ware: MarketWare, nights: number, bag: BagView): Row {
    const when = nights === 1 ? 'Out tomorrow night' : `Out in ${nights} nights`;
    const { cell, thing, details = [] } = this.row(ware, bag);
    const isOwn = this.owns(ware, bag);
    return {
      key: ware.id,
      ...(thing && { thing }),
      name: wareName(ware),
      count: isOwn ? 'Yours' : coinCount(ware.price),
      details: isOwn ? details : [{ words: when, as: 'todo' }, ...details],
      locked: true,
      ...(cell && {
        cell: {
          ...(cell.art !== undefined && { art: cell.art }),
          ...(cell.draw && { draw: cell.draw }),
          ...(isOwn ? { foot: 'Yours', own: true } : { foot: `${nights} n.` }),
        } as Cell,
      }),
    };
  }

  private row(ware: MarketWare, bag: BagView): Row {
    const { kind, id, price, level, packs } = ware;
    const name = wareName(ware);
    const why = (count: number) =>
      whyNotSold(ware, count, {
        level: this.options.level(),
        coins: bag.coins,
        owns: () => this.owns(ware, bag),
        roomFor: () => this.roomFor(ware, bag),
      });
    const problem = why(packs?.[0] ?? 1);
    const part = kind === 'look' ? lookPartOf(id) : undefined;
    const thing = { kind, id: part ? lookId(part, id) : id };
    const held =
      kind === 'bait'
        ? (bag.baits.find((one) => one.id === id)?.count ?? 0)
        : kind === 'relic'
          ? (bag.pouch[id] ?? 0)
          : 0;
    const art: Cell = {
      art: `${kind} ${id}`,
      now: kind === 'bait' || kind === 'relic',
      draw: (isBig) => this.options.picture(ware, isBig),
    };
    const does = [...(held > 0 ? [`You have ${held}`] : []), ...this.does(ware), FOR[kind]];
    if (problem === 'owned') {
      return {
        key: id,
        thing,
        name,
        count: 'Yours',
        details: does,
        cell: { ...art, foot: 'Yours', own: true },
      };
    }
    const waits = problem === 'level' && level !== undefined;
    const buy = (count: number) => (): void =>
      this.options.request({ type: 'buy', stall: this.stall, ware: id, count, night: this.shown });
    const button = (count: number, label: string, what: string): HTMLButtonElement => {
      const made = this.buyButton(label, what, price * count, () => {
        // What costs a great deal is asked about once.
        if (price * count < 25_000) buy(count)();
        else this.ask(`Buy ${what} for ${coins(price * count)}?`, buy(count));
      });
      if (why(count)) made.disabled = true;
      return made;
    };
    return {
      key: id,
      thing,
      name,
      count: coinCount(price),
      details: [
        ...(waits
          ? [
              {
                words: `Asks for level ${level}. You are at ${this.options.level()}`,
                as: 'todo' as const,
              },
            ]
          : []),
        ...(problem === 'full' ? [MARKET_PROBLEMS.full] : []),
        ...does,
      ],
      ...(packs
        ? { packs: packs.map((count) => button(count, `Buy ${count}`, `${count} ${name}`)) }
        : { buttons: waits ? [] : [button(1, 'Buy', name)] }),
      locked: waits,
      cell: {
        ...art,
        ...(waits ? { foot: levelWords(level) } : this.priced(price)),
        ...(held > 0 && { held }),
        ...(packs?.includes(TEN) && !why(TEN) && { quick: { picture: 'ten', press: buy(TEN) } }),
      },
    };
  }

  private owns({ kind, id }: MarketWare, bag: BagView): boolean {
    if (kind === 'rod') return bag.rods.includes(id);
    if (kind === 'bobber') return bag.bobbers.includes(id);
    return kind === 'look' && this.options.looks().includes(id);
  }

  private roomFor({ kind, id }: MarketWare, bag: BagView): number {
    if (kind === 'relic') return STOCK.most - (bag.pouch[id] ?? 0);
    if (kind !== 'bait') return 1;
    return MOST_BAIT - (bag.baits.find((one) => one.id === id)?.count ?? 0);
  }

  /** What there is to say of a ware, what it does before how it looks. */
  private does({ kind, id, says }: MarketWare): string[] {
    switch (kind) {
      case 'rod': {
        const rod = RODS.find((one) => one.id === id);
        return rod ? [rodLine(rod), ...rodCoatWords(rod), rod.description] : [];
      }
      case 'bait': {
        const bait = BAITS.find((one) => one.id === id);
        return bait ? [baitWords(bait), bait.description] : [];
      }
      case 'bobber':
        return [BOBBERS.find((one) => one.id === id)?.description ?? ''];
      case 'relic':
        return [RELICS.find((one) => one.id === id)?.description ?? ''];
      default:
        return says ? [says] : [];
    }
  }
}
