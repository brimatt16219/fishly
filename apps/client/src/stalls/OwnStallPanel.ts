import { STALLS } from '@fishly/content';
import {
  type BagView,
  isDear,
  isPrice,
  type StallGood,
  type StallMessage,
  type StallRequest,
  type StallView,
  stallFee,
} from '@fishly/shared';
import { shortNumber } from '../ui/cellWords';
import type { Kept, TabLook } from '../ui/GameWindow';
import { coins, type Detail, type ListPage, ListPanel, type Row } from '../ui/ListPanel';
import { fishLines, inCoins } from '../ui/tradeWords';
import {
  goodName,
  gotOf,
  type Offer,
  offersOf,
  priceWords,
  STALL_PROBLEMS,
  sinceWords,
  soldLine,
  stallOf,
} from './stallWords';

type Stalls = Extract<StallMessage, { type: 'stalls' }>;
type Tab = 'buy' | 'mine' | 'put';
type Kind = 'all' | StallGood['kind'];
const ALL: { id: Kind; name: string } = { id: 'all', name: 'All' };
const KINDS: readonly { id: Kind; name: string }[] = [
  ALL,
  { id: 'fish', name: 'Fish' },
  { id: 'bait', name: 'Bait' },
  { id: 'part', name: 'Parts' },
  { id: 'bobber', name: 'Bobbers' },
];
/** A look at the stalls this old is asked for again while the window is open, in milliseconds. */
const LOOK_EVERY = 15_000;

/** What a picture is made from. */
export type Pictured = Pick<StallGood, 'kind' | 'contentId' | 'fish'>;

export interface OwnStallOptions {
  request: (request: StallRequest) => void;
  picture: (good: Pictured, isBig: boolean) => HTMLElement | undefined;
  sound: (name: 'coin' | 'pickUp') => void;
}

/**
 * Players' own stalls on Raftmarket: what others sell, what is on the player's own,
 * and putting something up with a price. The room moves the things and the coins.
 */
export class OwnStallPanel extends ListPanel {
  private bag: BagView | undefined;
  private seen: Stalls | undefined;
  private tab: Tab = 'buy';
  private kind: Kind = 'all';
  /** The stall that the player stood at, whose things come first. */
  private first = '';
  /** What gets a price now. */
  private pricing: { offer: Offer; count: number; price: number } | undefined;
  /** A question to the room is on its way. */
  private waits = false;
  private due: number | undefined;

  constructor(private readonly options: OwnStallOptions) {
    super('own-stalls');
  }

  protected override get page(): string {
    return this.pricing ? 'price' : this.tab === 'buy' ? `buy ${this.kind}` : this.tab;
  }

  protected override get purse(): number {
    return this.bag?.coins ?? 0;
  }

  /** At somebody's stall, or with none in particular. */
  open(name = '', tab: Tab = 'buy'): void {
    this.first = name;
    this.tab = tab;
    this.kind = 'all';
    this.pricing = undefined;
    this.waits = false;
    this.chooseNoCell('buy all');
    this.show();
    this.options.request({ type: 'look' });
    window.clearInterval(this.due);
    this.due = window.setInterval(() => this.options.request({ type: 'look' }), LOOK_EVERY);
  }

  override close(): void {
    window.clearInterval(this.due);
    super.close();
  }

  setBag(bag: BagView): void {
    this.bag = bag;
    // A price half typed is not drawn over.
    if (!this.pricing) this.refresh();
  }

  hear(message: StallMessage): void {
    if (message.type === 'stalls') {
      this.seen = message;
      if (!this.pricing && !this.asking) this.refresh();
      return;
    }
    if (message.type === 'sold') {
      if (this.isOpen) this.options.request({ type: 'look' });
      return;
    }
    this.waits = false;
    if (message.type === 'refused') this.say(STALL_PROBLEMS[message.problem]);
    else if (message.type === 'put') {
      this.pricing = undefined;
      this.tab = 'mine';
      this.options.sound('pickUp');
      this.say('It is on your stall. It stays open while you are away.');
    } else if (message.type === 'taken') {
      this.options.sound('pickUp');
      this.say('Taken back. It is in your bag.');
    } else {
      this.options.sound('coin');
      this.say(`Yours: ${goodName(message.good)}, from ${message.name}.`);
    }
    if (this.isOpen) this.options.request({ type: 'look' });
  }

  protected override get kept(): Kept {
    return { tabs: true, line: true, news: 2 };
  }

  private ask1(request: StallRequest): void {
    this.waits = true;
    this.options.request(request);
    this.render();
  }

  protected override draw(): ListPage {
    const { seen, bag, pricing } = this;
    const looks: TabLook<Tab>[] = [
      { id: 'buy', name: 'To buy', picture: 'stalls' },
      { id: 'mine', name: 'Your stall', picture: 'earnings' },
      { id: 'put', name: 'Sell', picture: 'bags' },
    ];
    const tabs = this.turns(looks, this.tab, (id) => {
      this.tab = id;
      this.pricing = undefined;
    });
    const title = looks.find(({ id }) => id === this.tab)?.name ?? '';
    const shared = { title, of: "Players' stalls", purse: this.purse, tabs };
    if (!seen || !bag) return { ...shared, body: [this.text('Looking...')] };
    if (pricing) return { ...shared, ...this.pricePage(pricing) };
    const why = seen.why && STALL_PROBLEMS[seen.why];
    if (this.tab === 'mine') return { ...shared, ...this.minePage(seen, why) };
    return {
      ...shared,
      ...(this.tab === 'buy' ? this.buyPage(seen, why) : this.putPage(bag, why)),
    };
  }

  // ------------------------------------------------------------ buying

  private buyPage(seen: Stalls, why: string | undefined): Omit<ListPage, 'title'> {
    const stalls = [...seen.stalls].sort(
      (a, b) => Number(b.name === this.first) - Number(a.name === this.first),
    );
    const goods = stalls.flatMap((stall) => stall.goods.map((good) => ({ stall, good })));
    const shown = goods.filter(({ good }) => this.kind === 'all' || good.kind === this.kind);
    const at = KINDS.findIndex(({ id }) => id === this.kind);
    const [kind, next] = [KINDS[at] ?? ALL, KINDS[(at + 1) % KINDS.length] ?? ALL];
    const line = `${goods.length} ${goods.length === 1 ? 'thing' : 'things'} from ${stalls.length} ${stalls.length === 1 ? 'player' : 'players'}`;
    if (goods.length === 0) {
      return {
        line,
        body: [this.text(why ?? 'Nobody has anything on show now. You could be the first.')],
      };
    }
    return {
      line,
      grid: {
        // One button that steps through the kinds: five of them side by side fit on no phone.
        filters: [
          this.button(`Show: ${kind.name.toLowerCase()}`, () => {
            this.kind = next.id;
            this.render();
          }),
        ],
      },
      sides: 1,
      body: shown.map(({ stall, good }) => this.goodRow(stall, good, why)),
      hint: why ?? (shown.length === 0 ? 'None of those now.' : 'The price is for all of it.'),
    };
  }

  private cellOf(good: Pictured, key: string): Pick<Row, 'cell' | 'thing' | 'fishId'> {
    return {
      ...(good.kind === 'fish'
        ? { fishId: good.contentId }
        : { thing: { kind: good.kind, id: good.contentId } }),
      cell: { art: key, draw: (isBig) => this.options.picture(good, isBig) },
    };
  }

  private goodRow(stall: StallView, good: StallGood, why: string | undefined): Row {
    const { id, price, usual, count, kind, fish } = good;
    const name = goodName(good);
    const { cell, ...named } = this.cellOf(good, id);
    const dear = isDear(good, STALLS);
    return {
      key: id,
      name,
      ...named,
      cell: {
        art: id,
        ...cell,
        ...this.priced(price),
        ...(count > 1 && { held: count }),
        said: [`from ${stall.name}`, priceWords(price, usual)],
      },
      tell: () => {
        const buy = this.buyButton('Buy', name, price, () => {
          const usually = `It usually goes for about ${coins(usual)}`;
          this.ask(
            dear
              ? `${stall.name} asks ${coins(price)} for ${name}. ${usually}: this is ${priceWords(price, usual)}. Pay it all the same?`
              : `Buy ${name} from ${stall.name} for ${coins(price)}?`,
            () => this.ask1({ type: 'buy', id, price }),
          );
        });
        buy.disabled ||= why !== undefined || this.waits;
        const against: string | Detail = dear
          ? { words: priceWords(price, usual), as: 'warning' }
          : priceWords(price, usual);
        return {
          count: coins(price),
          details: [
            `Usually about ${coins(usual)}`,
            against,
            stallOf(stall.name),
            ...(fish ? fishLines(fish) : []),
            ...(kind !== 'fish' && count > 1 ? [`${inCoins(Math.round(price / count))} each`] : []),
          ],
          buttons: [buy],
        };
      },
    };
  }

  // ------------------------------------------------------------ the player's own

  private minePage(seen: Stalls, why: string | undefined): Omit<ListPage, 'title'> {
    const now = Date.now();
    const rows = seen.mine.map((good): Row => {
      const { id, price, usual, old } = good;
      const name = goodName(good);
      const back = this.button('Take back', () => this.ask1({ type: 'take', id }));
      back.disabled = this.waits;
      back.setAttribute('aria-label', `Take back ${name}`);
      const { cell: _, ...named } = this.cellOf(good, id);
      return {
        key: id,
        name,
        ...named,
        picture: this.options.picture(good, false),
        count: inCoins(price),
        details: [
          old
            ? { words: 'Nobody sees it any more. Put it up anew', as: 'warning' }
            : `You get ${inCoins(gotOf(price))}. Usually ${inCoins(usual)}`,
          `Put up ${sinceWords(good.at, now)}`,
        ],
        buttons: [back],
      };
    });
    const lately = seen.lately.map((sale) =>
      this.text(`${soldLine(sale)} That was ${sinceWords(sale.at, now)}.`),
    );
    return {
      line: `${seen.mine.length} of ${STALLS.slots} places taken`,
      sides: 1,
      body: [
        ...(rows.length > 0
          ? rows
          : [
              this.text(
                'Nothing on your stall. Under Sell you choose something and give it a price.',
              ),
            ]),
        ...(lately.length > 0 ? [this.group('Sold lately'), ...lately] : []),
      ],
      hint:
        why ??
        `Your stall is open while you are away, for ${STALLS.hangsDays} days. What is sold is paid to you by itself.`,
    };
  }

  // ------------------------------------------------------------ putting something up

  private putPage(bag: BagView, why: string | undefined): Omit<ListPage, 'title'> {
    const offers = offersOf(bag, this.seen?.rates ?? {});
    if (offers.length === 0) {
      return {
        body: [this.text('Fish, bait, crafting parts and bought bobbers can be sold here.')],
      };
    }
    const isFull = (this.seen?.mine.length ?? 0) >= STALLS.slots;
    return {
      line: `${this.seen?.mine.length ?? 0} of ${STALLS.slots} places taken`,
      grid: {},
      sides: 1,
      body: offers.map((offer): Row => {
        const { key, contentId, most, fish, kind } = offer;
        const good = { kind, contentId, ...(fish && { fish }) };
        const name = goodName({ ...good, count: most });
        return {
          key,
          name,
          ...this.cellOf(good, key),
          locked: offer.why !== undefined,
          cell: {
            art: key,
            draw: (isBig) => this.options.picture(good, isBig),
            foot: shortNumber(offer.usual(1)),
            ...(most > 1 && { held: most }),
          },
          tell: () => {
            const price = this.goButton('Set a price', () => {
              this.pricing = { offer, count: 1, price: Math.max(STALLS.least, offer.usual(1)) };
              this.note = '';
              this.render();
            });
            price.disabled = offer.why !== undefined || why !== undefined || isFull;
            return {
              details: [
                ...(offer.why ? [{ words: offer.why, as: 'warning' as const }] : []),
                `Usually about ${coins(offer.usual(1))}${most > 1 ? ' each' : ''}`,
                ...(fish ? fishLines(fish) : []),
              ],
              buttons: [price],
            };
          },
        };
      }),
      hint: why ?? (isFull ? STALL_PROBLEMS.full : 'What is on your stall is out of your bag.'),
    };
  }

  /** One thing, how much of it, and for how much. Typing changes the sums and draws nothing else. */
  private pricePage(pricing: NonNullable<OwnStallPanel['pricing']>): Omit<ListPage, 'title'> {
    const { offer } = pricing;
    const good = {
      kind: offer.kind,
      contentId: offer.contentId,
      ...(offer.fish && { fish: offer.fish }),
    };
    const name = this.text('', 'name');
    const usual = this.text('');
    const against = this.text('');
    const got = this.text('');
    const field = document.createElement('input');
    field.type = 'text';
    field.inputMode = 'numeric';
    field.maxLength = 10;
    field.autocomplete = 'off';
    field.setAttribute('aria-label', 'Price in coins, for all of it');
    field.value = String(pricing.price);
    const put = this.goButton('Put it up', () => {
      const { count, price } = pricing;
      const usually = offer.usual(count);
      const send = (): void => this.ask1({ type: 'put', thing: offer.thing(count), price });
      if (price * 2 > usually) send();
      else {
        this.ask(
          `${coins(price)} is less than half of what it usually goes for, ${coins(usually)}. Put it up all the same?`,
          send,
        );
      }
    });
    const tell = (): void => {
      const { count, price } = pricing;
      const usually = offer.usual(count);
      name.textContent = goodName({ ...good, count });
      usual.textContent = `Usually about ${coins(usually)}`;
      const fine = isPrice(price, STALLS);
      against.textContent = fine ? priceWords(price, usually) : STALL_PROBLEMS.price;
      against.className =
        !fine || isDear({ price, usual: usually }, STALLS) || price * 2 <= usually ? 'warning' : '';
      got.textContent = fine
        ? `You get ${coins(gotOf(price))} of it. ${inCoins(stallFee(price, STALLS))} go to nobody.`
        : 'A tenth of the price goes to nobody.';
      put.disabled = !fine || this.waits;
    };
    field.addEventListener('input', () => {
      const digits = field.value.replace(/\D/g, '');
      if (digits !== field.value) field.value = digits;
      pricing.price = Number(digits);
      tell();
    });
    field.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' && !put.disabled) put.click();
    });
    const usually = this.button('Usual', () => {
      pricing.price = Math.max(STALLS.least, offer.usual(pricing.count));
      field.value = String(pricing.price);
      tell();
    });
    const bar = document.createElement('div');
    bar.className = 'search';
    bar.append(field, usually);
    const amounts = [...new Set([1, 5, 10, 50, offer.most])]
      .filter((count) => count <= offer.most)
      .sort((a, b) => a - b)
      .slice(-5)
      .map((count) => {
        const button = this.button(count === offer.most ? `All ${count}` : String(count), () => {
          pricing.count = count;
          pricing.price = Math.max(STALLS.least, offer.usual(count));
          this.render();
        });
        button.setAttribute('aria-pressed', String(pricing.count === count));
        return button;
      });
    const pick = document.createElement('div');
    pick.className = 'pick';
    pick.append(...amounts);
    tell();
    const picture = this.options.picture(good, true);
    return {
      line: 'A price for all of it',
      body: [
        ...(picture ? [picture] : []),
        name,
        ...(offer.most > 1 ? [pick] : []),
        usual,
        bar,
        against,
        got,
      ],
      foot: [
        this.button('Back', () => {
          this.pricing = undefined;
          this.note = '';
          this.render();
        }),
        put,
      ],
      hint: `It hangs for ${STALLS.hangsDays} days, and can be taken back at any time.`,
    };
  }
}
