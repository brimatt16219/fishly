import { ALTAR, ENCHANTS, KEY_THINGS, RELICS, type Relic, RODS } from '@fishly/content';
import {
  type AltarProblem,
  type AltarRequest,
  altarSlot,
  type BagView,
  type RodEnchants,
} from '@fishly/shared';
import {
  ALTAR_PROBLEMS,
  enchantLines,
  enchantOf,
  goesFor,
  POOL_WORDS,
  stillToCome,
  warningLines,
  wornLines,
} from './altarWords';
import { OWNED } from './cellWords';
import { coinCount, type Kept } from './GameWindow';
import { gearIcon } from './gearIcons';
import { coins, KEPT_SPACE, type ListPage, ListPanel, ofThing, type Row } from './ListPanel';

export interface AltarPanelOptions {
  /** Asks the room, which answers and sends a new bag. */
  request: (request: AltarRequest) => void;
  level: () => number;
  rodInUse: () => string;
  /** A small picture of a rod. */
  rod: (id: string) => HTMLElement | undefined;
  /** Minutes until the stone wakes, 0 while it is awake. */
  wakesIn: () => number;
  keeperName: string;
  /** What the table of the castle takes from them already, while they stand at it. */
  lessons: () => { low: boolean; high: boolean };
}

/** Relics bought at once. */
const PACKS = [1, 5] as const;

/** What the panel shows: the stone, one relic's enchants, the question before a relic goes, what came, or the keeper's wares. */
type Page =
  | { at: 'stone' }
  | { at: 'pool'; relic: Relic }
  | { at: 'give'; relic: Relic }
  /** The relic is sinking. */
  | { at: 'listening' }
  | { at: 'came'; rodId: string; enchantId: string; gone: readonly string[] }
  | { at: 'keeper' };

/**
 * The altar and its keeper. The room draws the enchant; this asks before anything is
 * lost, and says in one plain line what came.
 */
export class AltarPanel extends ListPanel {
  private bag: BagView | undefined;
  private hadAlready: ReadonlySet<string> = new Set();
  private shown: Page = { at: 'stone' };
  private line = 0;
  /** Whether it is the table of the castle that one stands at, which never sleeps. */
  private isTable = false;

  constructor(private readonly options: AltarPanelOptions) {
    super('altar');
  }

  protected override get page(): string {
    const { shown } = this;
    return 'relic' in shown ? `${shown.at} ${shown.relic.id}` : shown.at;
  }

  protected override get purse(): number {
    return this.bag?.coins ?? 0;
  }

  openStone(at: 'stone' | 'table' = 'stone'): void {
    this.isTable = at === 'table';
    this.shown = { at: 'stone' };
    this.show();
  }

  openKeeper(): void {
    this.shown = { at: 'keeper' };
    this.line++;
    this.show();
  }

  update(bag: BagView): void {
    this.bag = bag;
    this.refresh();
  }

  setDrawn(drawn: readonly string[]): void {
    this.hadAlready = new Set(drawn);
    this.refresh();
  }

  /** What a relic brought, once it has sunk. */
  came(rodId: string, enchantId: string, gone: readonly string[]): void {
    this.turnTo({ at: 'came', rodId, enchantId, gone });
  }

  refused(problem: AltarProblem): void {
    if (this.shown.at === 'listening') this.turnTo({ at: 'stone' });
    this.say(ALTAR_PROBLEMS[problem]);
  }

  private turnTo(page: Page): void {
    this.shown = page;
    this.note = '';
    this.fromTop();
    this.refresh();
  }

  private get worn(): RodEnchants {
    return this.bag?.enchants[this.options.rodInUse()] ?? {};
  }

  private get rodName(): string {
    return RODS.find(({ id }) => id === this.options.rodInUse())?.name ?? 'rod';
  }

  protected override get kept(): Kept {
    return { line: true };
  }

  protected override draw(): ListPage {
    const { bag, shown } = this;
    if (!bag) return { title: 'Altar', body: [this.text('Not connected to the game server.')] };
    switch (shown.at) {
      case 'stone':
        return this.drawStone(bag);
      case 'pool':
        return this.drawPool(shown.relic);
      case 'give':
        return this.drawGive(shown.relic);
      case 'came':
        return this.drawCame(shown);
      case 'keeper':
        return this.drawKeeper(bag);
      default:
        return {
          title: this.isTable ? 'The table writes' : 'The stone listens',
          body: [this.text('Hush...')],
          foot: [],
        };
    }
  }

  // ---------------------------------------------------------------- the stone

  private drawStone(bag: BagView): ListPage {
    const wakes = this.isTable ? 0 : this.options.wakesIn();
    return {
      title: this.isTable ? 'Enchanting table' : 'Altar',
      line: this.isTable
        ? 'Open by day and by night'
        : wakes > 0
          ? `Asleep. Wakes at dusk, in ${wakes}${KEPT_SPACE}min`
          : 'Awake until dawn',
      body: [this.rodRow(), ...RELICS.map((relic) => this.relicRow(relic, bag, wakes > 0))],
      packed: true,
      hint: 'To give one to another rod, take that rod in hand.',
    };
  }

  private rodRow(): Row {
    const lines = wornLines(this.worn);
    const isFull = enchantOf(this.worn.first)?.pool === 'unwritten';
    const second = !isFull && this.worn.second === undefined && this.options.level() >= 100;
    return {
      key: 'rod',
      picture: this.options.rod(this.options.rodInUse()),
      name: this.rodName,
      thing: { kind: 'rod', id: this.options.rodInUse() },
      details: [
        ...(lines.length > 0 ? lines : ['Wears no enchant']),
        ...(second ? ['A Star Relic opens its second slot'] : []),
        ...(isFull ? ['It fills both slots'] : []),
      ],
    };
  }

  private relicRow(relic: Relic, bag: BagView, asleep: boolean): Row {
    const held = bag.pouch[relic.id] ?? 0;
    const { id, name } = relic;
    const picture = this.iconPicture(gearIcon(id));
    const why = this.whyLocked(relic);
    if (why) {
      const details = [why];
      const thing = { kind: 'relic', id } as const;
      return { key: id, picture, name, thing, count: `x${held}`, details, locked: true };
    }
    const all = ENCHANTS.filter(({ pool }) => pool === relic.pool).length;
    const left = stillToCome(id, this.hadAlready, this.worn).length;
    const give = this.goButton('Give', () => this.turnTo({ at: 'give', relic }));
    give.disabled = held === 0 || asleep;
    give.setAttribute('aria-label', `Give a ${name}`);
    const see = this.button('See', () => this.turnTo({ at: 'pool', relic }));
    see.setAttribute('aria-label', `See what a ${name} may bring`);
    return {
      key: id,
      picture,
      name,
      thing: { kind: 'relic', id },
      count: `x${held.toLocaleString('en-GB')}`,
      details: [`${left} of ${all} still to come`, `One of the ${POOL_WORDS[relic.pool]}`],
      packs: [give, see],
    };
  }

  /** What stands before giving a relic here, besides having one. */
  private whyLocked(relic: Relic): string | undefined {
    if (this.options.level() < relic.level) {
      return `${this.isTable ? 'The table' : 'The altar'} takes it from level ${relic.level}`;
    }
    if (!this.isTable) {
      return relic.onlyAtTable ? 'Only the table at Duskquill Castle takes it' : undefined;
    }
    const { low, high } = this.options.lessons();
    if (relic.onlyAtTable && !high) return 'First comes the lesson in higher enchanting';
    return relic.onlyAtTable || low ? undefined : 'First comes the lesson in enchanting';
  }

  /** Every enchant a relic may bring, those still to come first. */
  private drawPool(relic: Relic): ListPage {
    const left = new Set(stillToCome(relic.id, this.hadAlready, this.worn).map(({ id }) => id));
    const pool = ENCHANTS.filter((one) => one.pool === relic.pool);
    const worn = this.worn[altarSlot(relic.pool)];
    return {
      title: relic.name,
      line: `${left.size} of ${pool.length} still to come`,
      body: [
        ...pool
          .filter(({ id }) => left.has(id))
          .map((one): Row => ({ key: one.id, name: one.name, details: enchantLines(one) })),
        ...pool
          .filter(({ id }) => !left.has(id))
          .map((one): Row => {
            const why = one.id === worn ? 'On this rod now' : 'Has come already';
            const details = [why, ...enchantLines(one)];
            return { key: one.id, name: one.name, details, locked: true };
          }),
      ],
      hint: 'Nothing comes twice before all of them have come.',
      foot: [this.button('Back', () => this.turnTo({ at: 'stone' }))],
    };
  }

  /** Asked before every relic: it is spent, and what the rod wears is gone for good. */
  private drawGive(relic: Relic): ListPage {
    const { instead, also, lost } = goesFor(relic.id, this.worn);
    const left = stillToCome(relic.id, this.hadAlready, this.worn);
    const by = this.isTable ? 'table' : 'stone';
    const [what = '', ...warned] = warningLines(relic.id, this.rodName, left, lost, by);
    const give = this.goButton('Give it', () => {
      const rodId = this.options.rodInUse();
      this.turnTo({ at: 'listening' });
      this.options.request({
        type: 'draw',
        relicId: relic.id,
        rodId,
        instead,
        ...(also !== null && { also }),
      });
    });
    return {
      title: `Give a ${relic.name}?`,
      body: [
        this.text(what),
        ...lost.map((one) => ({ name: one.name, details: enchantLines(one) })),
        ...warned.map((line) => this.text(line, 'warning')),
      ],
      foot: [this.button('Not now', () => this.turnTo({ at: 'stone' })), give],
    };
  }

  private drawCame({ rodId, enchantId, gone }: Extract<Page, { at: 'came' }>): ListPage {
    const enchant = enchantOf(enchantId);
    const rod = RODS.find(({ id }) => id === rodId)?.name ?? 'rod';
    const lost = gone.flatMap((id) => enchantOf(id) ?? []);
    return {
      title: enchant?.name ?? '...',
      line: this.isTable ? 'So it is written' : 'So the stone whispers',
      body: [
        ...(enchant ? enchantLines(enchant).map((line) => this.text(line)) : []),
        this.text(`Your ${rod} wears it now.`, 'label'),
        ...lost.map(({ name }) => this.text(`${name} is gone.`, 'label')),
        ...(enchant?.gives.reel || enchant?.gives.strike
          ? [this.text('It helps a hand that works the reel. It will not do the work.', 'label')]
          : []),
      ],
      foot: [
        this.button(this.isTable ? 'Back to the table' : 'Back to the stone', () =>
          this.turnTo({ at: 'stone' }),
        ),
      ],
    };
  }

  // ---------------------------------------------------------------- the keeper

  private drawKeeper(bag: BagView): ListPage {
    const { keeper } = ALTAR.grotto;
    return {
      title: this.options.keeperName,
      purse: bag.coins,
      packed: true,
      body: [...RELICS.flatMap((relic) => this.wareRow(relic, bag)), this.lanternRow(bag)],
      hint: keeper.lines[this.line % keeper.lines.length],
    };
  }

  private wareRow(relic: Relic, bag: BagView): Row[] {
    const { sold, id, name } = relic;
    if (!sold) return [];
    const picture = this.iconPicture(gearIcon(id));
    const count = coinCount(sold.price);
    if (this.options.level() < sold.level) {
      const details = [`For sale from level ${sold.level}`];
      return [ofThing('relic', id, { key: id, picture, name, count, details, locked: true })];
    }
    return [
      {
        key: id,
        picture,
        name,
        thing: { kind: 'relic', id },
        count,
        details: [`You have ${bag.pouch[id] ?? 0}`, `One of the ${POOL_WORDS[relic.pool]}`],
        packs: PACKS.map((many) =>
          this.buyButton(`Buy ${many}`, `${many} ${name}`, sold.price * many, () =>
            this.options.request({ type: 'buy', relicId: id, count: many }),
          ),
        ),
      },
    ];
  }

  private lanternRow(bag: BagView): Row {
    const { id, price } = ALTAR.lantern;
    const lantern = KEY_THINGS.find((one) => one.id === id);
    const name = lantern?.name ?? '';
    const picture = this.iconPicture(gearIcon(id));
    const does = [lantern?.description ?? ''];
    if (bag.keys.includes(id)) {
      return { key: id, picture, name, count: OWNED, details: does, spent: true };
    }
    return {
      key: id,
      picture,
      name,
      count: coinCount(price),
      details: [`Without it a trip is a candle: ${coins(ALTAR.candle)}`, ...does],
      packs: [this.buyButton('Buy', name, price, () => this.options.request({ type: 'lantern' }))],
    };
  }
}
