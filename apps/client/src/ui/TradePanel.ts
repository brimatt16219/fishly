import { BAITS, BOBBERS, FISH, type FishSpecies, PARTS, SOCIAL } from '@fishly/content';
import {
  BAIT_PACKS,
  type BagFish,
  type BagView,
  type FishVariant,
  mayTrade,
  type TradeMessage,
  type TradeRequest,
  type TradeSideView,
  type TradeThing,
  type TradeWarning,
} from '@fishly/shared';
import { BOBBER_PICTURE } from '../character/ModelPortraits';
import { SMALL } from '../fish/FishPortraits';
import { formatWeight } from '../fishing/format';
import { sorted } from './bagList';
import { gearIcon } from './gearIcons';
import { ListPanel } from './ListPanel';
import { GOLD, ORANGE, PALETTE, VIOLET } from './palette';
import { blank, paint, stamp } from './pixelArt';
import { rateFish, rateRow } from './rarity';
import { fishLines, inCoins, thingName, wholeName } from './tradeWords';

type Trade = Extract<TradeMessage, { type: 'trade' }>;
type Tab = 'fish' | 'parts' | 'bait' | 'bobbers';
const TABS = ['fish', 'parts', 'bait', 'bobbers'] as const;
const TAB_NAMES: Record<Tab, string> = {
  fish: 'Fish',
  parts: 'Parts',
  bait: 'Bait',
  bobbers: 'Bobbers',
};

/** How many of a part a press puts in: recipes ask for a few. */
const PART_PACKS = [1, 5] as const;

/** Size of a fish in a slot, in pixels of its own. */
const SLOT_FISH = SMALL.shown;

const WARNINGS: Record<TradeWarning, (mine: number, theirs: number) => string> = {
  lopsided: (mine, theirs) =>
    `You give far more than you get: about ${inCoins(mine)} for about ${inCoins(theirs)}.`,
  'same species': () => 'You both give the same kind of fish. Compare the weight and the coat.',
};

/** Small signs under a fish: a star for Shiny, a flame for Blessed, a drop for a coat. */
const SIGNS = {
  shiny: { colour: GOLD, rows: ['..#..', '.###.', '#####', '.###.', '..#..'] },
  blessed: { colour: ORANGE, rows: ['..#..', '.##..', '.###.', '#####', '.###.'] },
  coat: { colour: VIOLET, rows: ['..#..', '.###.', '#####', '#####', '.###.'] },
} as const;

function signsOf(fish: BagFish): HTMLCanvasElement[] {
  return (['shiny', 'blessed', 'coat'] as const).flatMap((sign) => {
    if (!fish[sign]) return [];
    const { colour, rows } = SIGNS[sign];
    const canvas = document.createElement('canvas');
    const ratio = window.devicePixelRatio;
    const pixel = Math.max(1, Math.round(2 * ratio));
    paint(canvas, stamp(blank(5, 5), rows, colour), PALETTE, pixel, ratio);
    return [canvas];
  });
}

export interface TradePanelOptions {
  request: (request: TradeRequest) => void;
  bag: () => BagView | undefined;
  /** A small picture of a species, plain or as a variant. */
  fish: (species: FishSpecies, variant: FishVariant) => Promise<ImageData | undefined>;
  bobber: (id: string) => Promise<ImageData | undefined>;
}

/** Whether the two offers stand side by side with the bag, as on a computer. */
const isWide = (): boolean => window.innerWidth >= window.innerHeight;

/** Something in a slot, on either side. */
type Slot = { fish: BagFish } | { thing: TradeSideView['things'][number] };
const keyOf = (slot: Slot): string =>
  'fish' in slot ? `fish:${slot.fish.id}` : `${slot.thing.kind}:${slot.thing.id}`;

/**
 * The trade window. First the offers: the other's six slots, the player's
 * own, and their bag under them to put things in from. Then a page of text
 * that says the whole deal again, and only there does Trade close it. The
 * room decides every step; each press names the offers it saw.
 */
export class TradePanel extends ListPanel {
  private trade: Trade | undefined;
  private tab: Tab = 'fish';
  /** What of theirs changed and has not been looked at. */
  private readonly unseen = new Set<string>();
  /** The slot whose card is open: whose, and what is in it. */
  private looking: { mine: boolean; key: string } | undefined;
  /** When the next button wakes, on this page's clock. */
  private wakesAt = 0;
  private waking: number | undefined;
  /** The end of the review has been on the screen. */
  private readToEnd = false;

  constructor(private readonly options: TradePanelOptions) {
    super('trade');
  }

  protected override get page(): string {
    const { trade, looking, tab } = this;
    return `${trade?.stage} ${looking ? looking.key : tab}`;
  }

  protected override get purse(): number {
    return 0;
  }

  /** The trade as the room has it now. */
  update(trade: Trade): void {
    const { trade: was } = this;
    const isNew = !was;
    // The offers stand as they were through the review: nothing changes in it.
    for (const key of trade.changed) if (!isNew) this.unseen.add(key);
    if (was?.stage !== trade.stage) {
      this.looking = undefined;
      this.readToEnd = false;
      this.note = '';
    }
    if (trade.taken) this.note = `${trade.name} took something out.`;
    else if (trade.changed.length > 0 && !isNew) this.note = `${trade.name} changed their offer.`;
    this.trade = trade;
    this.wakesAt = performance.now() + trade.wait;
    window.clearTimeout(this.waking);
    if (trade.wait > 0) this.waking = window.setTimeout(() => this.refresh(), trade.wait + 30);
    this.element.dataset.stage = trade.stage;
    if (this.isOpen) this.render();
    else this.show();
  }

  /** It is made or over: the window shuts, and the page says how it went. */
  end(): void {
    this.trade = undefined;
    this.unseen.clear();
    this.looking = undefined;
    window.clearTimeout(this.waking);
    super.close();
  }

  /** Escape or the cross. Calling it off is all that shuts the window. */
  override close(): void {
    if (this.trade) this.options.request({ type: 'cancel' });
  }

  private get isAwake(): boolean {
    return performance.now() >= this.wakesAt;
  }

  protected override draw(): void {
    const { trade } = this;
    if (!trade) return;
    const top = this.heading(`Trade with ${trade.name}`);
    const cross = this.button('X', () => this.close());
    cross.setAttribute('aria-label', 'Call the trade off');
    cross.className = 'cross';
    cross.disabled = trade.stage === 'closing';
    top.append(cross);
    this.panel.append(top);
    if (trade.stage === 'review' || trade.stage === 'closing') this.drawReview(trade);
    else this.drawOffers(trade);
  }

  // ------------------------------------------------------------ the offers

  private drawOffers(trade: Trade): void {
    const sides = document.createElement('div');
    sides.className = 'sides';
    sides.append(this.side(trade.theirs, false), this.side(trade.mine, true));
    const { looking } = this;
    const slot = looking && this.slotOf(looking.mine ? trade.mine : trade.theirs, looking.key);
    const under = document.createElement('div');
    under.className = 'under';
    if (looking && slot) under.append(...this.card(slot, looking.mine));
    else {
      under.append(
        this.tabs(TABS, TAB_NAMES, this.tab, (tab) => {
          this.tab = tab;
        }),
      );
      const list = this.listBox();
      list.append(...this.rows(trade));
      under.append(list);
    }
    this.panel.append(sides, under);
    this.panel.append(this.text(this.note || ' ', 'warning'));
    const isReady = trade.mine.agreed;
    const ready = this.button(isReady ? 'Not ready after all' : 'Ready', () =>
      this.options.request(
        isReady ? { type: 'back' } : { type: 'agree', stage: 'offering', version: trade.version },
      ),
    );
    ready.className = isReady ? '' : 'go';
    ready.disabled = !isReady && !this.isAwake;
    this.panel.append(this.actions(ready));
  }

  private slotsOf({ fish, things }: TradeSideView): Slot[] {
    return [...fish.map((one) => ({ fish: one })), ...things.map((thing) => ({ thing }))];
  }

  private slotOf(side: TradeSideView, key: string): Slot | undefined {
    return this.slotsOf(side).find((slot) => keyOf(slot) === key);
  }

  /** One side: what it all counts as, whether they are ready, and the six slots. */
  private side(side: TradeSideView, mine: boolean): HTMLElement {
    const box = document.createElement('div');
    box.className = 'side';
    const line = document.createElement('div');
    line.className = 'line';
    const ready = this.text(side.agreed ? 'Ready' : 'Not ready', side.agreed ? 'ready' : 'detail');
    line.append(
      this.text(mine ? 'Yours' : 'Theirs', 'name'),
      this.text(`Worth about ${inCoins(side.worth)}`, 'detail'),
      ready,
    );
    const strip = document.createElement('div');
    strip.className = 'strip';
    const slots = this.slotsOf(side);
    for (let i = 0; i < SOCIAL.trading.slots; i++) strip.append(this.slotButton(slots[i], mine));
    box.append(line, strip);
    return box;
  }

  private slotButton(slot: Slot | undefined, mine: boolean): HTMLElement {
    if (!slot) {
      const empty = document.createElement('div');
      empty.className = 'slot';
      return empty;
    }
    const key = keyOf(slot);
    const button = this.button('', () => {
      this.looking = { mine, key };
      if (!mine) this.unseen.delete(key);
      this.render();
    });
    button.className = 'slot';
    if (!mine && this.unseen.has(key)) button.classList.add('changed');
    const words = document.createElement('small');
    if ('fish' in slot) {
      const { fish } = slot;
      button.setAttribute('aria-label', wholeName(fish));
      button.append(this.fishPicture(fish));
      const about = document.createElement('span');
      about.className = 'about';
      about.textContent = formatWeight(fish.grams);
      words.append(about, ...signsOf(fish));
    } else {
      const { thing } = slot;
      button.setAttribute('aria-label', thingName(thing));
      const picture = this.thingPicture(thing);
      if (picture) button.append(picture);
      words.textContent = thing.kind === 'bobber' ? '' : String(thing.count);
    }
    button.append(words);
    return button;
  }

  private fishPicture(fish: BagFish): HTMLElement {
    const species = FISH.find(({ id }) => id === fish.fishId);
    const picture = species ? this.options.fish(species, fish) : Promise.resolve(undefined);
    // Twice as large where there is room for it, beside a wide window's weights and prices.
    return this.modelPicture(picture, SLOT_FISH, isWide() ? 2 : 1);
  }

  private thingPicture({ kind, id }: { kind: string; id: string }): HTMLElement | undefined {
    if (kind === 'bobber') {
      return this.modelPicture(this.options.bobber(id), BOBBER_PICTURE, 1);
    }
    return this.iconPicture(gearIcon(id));
  }

  /** Everything about one thing in the trade, and on the player's own side the way to take it out. */
  private card(slot: Slot, mine: boolean): HTMLElement[] {
    const back = this.button('Back', () => {
      this.looking = undefined;
      this.render();
    });
    const buttons = [back];
    if (mine) {
      const { kind, id } =
        'fish' in slot ? { kind: 'fish' as const, id: slot.fish.id } : slot.thing;
      buttons.push(
        this.button('Take out', () => {
          this.looking = undefined;
          this.options.request({ type: 'take', kind, id });
        }),
      );
    }
    const box = this.listBox();
    if ('fish' in slot) {
      const { fish } = slot;
      box.append(
        this.fishPicture(fish),
        rateFish(this.text(wholeName(fish), 'name'), fish.fishId),
        ...fishLines(fish).map((line) => this.text(line)),
      );
    } else {
      const { thing } = slot;
      box.append(
        this.text(thingName(thing), 'name'),
        this.text(`Counts as ${inCoins(thing.worth)} coins`),
      );
    }
    return [box, this.actions(...buttons)];
  }

  /** The player's own things, to put in. */
  private rows({ mine }: Trade): HTMLElement[] {
    const bag = this.options.bag();
    if (!bag) return [this.text('Looking...')];
    const put = (thing: TradeThing): void => this.options.request({ type: 'put', thing });
    if (this.tab === 'fish') {
      const rows = sorted(bag.fish, 'newest').map((fish) => this.fishRow(fish, mine, put));
      return rows.length > 0 ? rows : [this.text('No fish in your bag.')];
    }
    if (this.tab === 'bait') {
      const rows = bag.baits.map(({ id, count }) => {
        const name = BAITS.find((bait) => bait.id === id)?.name ?? id;
        return this.pileRow({ kind: 'bait', id, count }, name, mine, put);
      });
      return rows.length > 0 ? rows : [this.text('No bait.')];
    }
    if (this.tab === 'parts') {
      const rows = PARTS.filter(mayTrade).flatMap(({ id, name }) => {
        const count = bag.pouch[id] ?? 0;
        return count > 0 ? [this.pileRow({ kind: 'part', id, count }, name, mine, put)] : [];
      });
      return rows.length > 0 ? rows : [this.text('No crafting parts.')];
    }
    const bobbers = BOBBERS.filter(({ id, soldIn }) => soldIn !== null && bag.bobbers.includes(id));
    if (bobbers.length === 0) return [this.text('No bobber that was bought. Those can be traded.')];
    return bobbers.map(({ id, name }) => {
      const isIn = mine.things.some((thing) => thing.kind === 'bobber' && thing.id === id);
      const inUse = bag.bobber === id;
      const row = this.pick(
        name,
        [isIn ? 'In the trade' : inUse ? 'On your line' : 'A bobber'],
        isIn || inUse,
        () => put({ kind: 'bobber', id }),
      );
      return row;
    });
  }

  /** A pile of one bait or one part, to put some of it in. */
  private pileRow(
    { kind, id, count }: { kind: 'bait' | 'part'; id: string; count: number },
    name: string,
    mine: TradeSideView,
    put: (thing: TradeThing) => void,
  ): HTMLElement {
    const inside = mine.things.find((thing) => thing.kind === kind && thing.id === id);
    const given = inside?.count ?? 0;
    const packs = document.createElement('div');
    packs.className = 'packs';
    for (const pack of kind === 'bait' ? BAIT_PACKS : PART_PACKS) {
      const more = this.button(`+${pack}`, () => put({ kind, id, count: given + pack }));
      more.disabled = given + pack > count;
      more.setAttribute('aria-label', `Put in ${pack} ${name}`);
      packs.append(more);
    }
    return this.row(
      this.thingPicture({ kind, id }),
      name,
      [`${given > 0 ? `${given} in the trade, ` : ''}${count - given} left`],
      packs,
    );
  }

  private fishRow(
    fish: BagFish,
    mine: TradeSideView,
    put: (thing: TradeThing) => void,
  ): HTMLElement {
    const isIn = mine.fish.some(({ id }) => id === fish.id);
    const hours = Math.ceil((fish.rests ?? 0) / 3_600_000);
    const why = isIn
      ? 'In the trade'
      : fish.favourite
        ? 'A favourite'
        : hours > 0
          ? `Rests ${hours} h more`
          : undefined;
    return rateRow(
      this.pick(
        wholeName(fish),
        [`${formatWeight(fish.grams)}   ${why ?? `${inCoins(fish.value)} coins`}`],
        why !== undefined,
        () => put({ kind: 'fish', id: fish.id }),
      ),
      fish.fishId,
    );
  }

  /** A whole row to press. */
  private pick(name: string, lines: string[], off: boolean, press: () => void): HTMLElement {
    const button = this.button('', press);
    button.className = 'person';
    button.disabled = off;
    button.append(this.text(name, 'name'), ...lines.map((line) => this.text(line, 'detail')));
    button.setAttribute('aria-label', `${name}, ${lines.join(', ')}`);
    return button;
  }

  // ------------------------------------------------------------ the review

  private drawReview(trade: Trade): void {
    const { mine, theirs, warnings, stage } = trade;
    const page = this.listBox();
    const told = (title: string, side: TradeSideView): void => {
      page.append(this.text(title, 'side-title'));
      for (const fish of side.fish) {
        page.append(
          rateFish(this.text(wholeName(fish), 'name'), fish.fishId),
          this.text(fishLines(fish).join('. '), 'detail'),
        );
      }
      for (const thing of side.things) {
        page.append(
          this.text(thingName(thing), 'name'),
          this.text(`Counts as ${inCoins(thing.worth)} coins`, 'detail'),
        );
      }
    };
    for (const warning of warnings) {
      page.append(this.text(WARNINGS[warning](mine.worth, theirs.worth), 'warning'));
    }
    told('You give', mine);
    told('You get', theirs);
    page.append(this.text('A trade is for good. The game never gives anything back.'));
    this.panel.append(page);
    const { agreed } = mine;
    const state =
      stage === 'closing'
        ? 'One moment...'
        : agreed
          ? `Waiting for ${trade.name}.`
          : theirs.agreed
            ? `${trade.name} has pressed Trade.`
            : this.note || ' ';
    this.panel.append(this.text(state, 'warning'));
    const back = this.button('Go back', () => this.options.request({ type: 'back' }));
    const close = this.button('Trade', () =>
      this.options.request({ type: 'agree', stage: 'review', version: trade.version }),
    );
    close.className = 'go';
    const wake = (): void => {
      close.disabled = stage === 'closing' || agreed || !this.isAwake || !this.readToEnd;
    };
    back.disabled = stage === 'closing';
    this.panel.append(this.actions(back, close));
    // Whoever has not had the end of it on the screen has not read it.
    const look = (): void => {
      if (page.scrollTop + page.clientHeight >= page.scrollHeight - 4) this.readToEnd = true;
      wake();
    };
    page.addEventListener('scroll', look);
    look();
    requestAnimationFrame(look);
  }
}
