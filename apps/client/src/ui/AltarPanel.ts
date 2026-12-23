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
  POOL_WORDS,
  stillToCome,
  warningLines,
  wornLines,
} from './altarWords';
import { gearIcon } from './gearIcons';
import { coins, KEPT_SPACE, ListPanel } from './ListPanel';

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
  | { at: 'came'; rodId: string; enchantId: string; instead: string | null }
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

  openStone(): void {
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
  came(rodId: string, enchantId: string, instead: string | null): void {
    this.turnTo({ at: 'came', rodId, enchantId, instead });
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

  protected override draw(): void {
    const { bag, shown } = this;
    if (!bag) {
      this.panel.append(this.heading('Altar'), this.text('Not connected to the game server.'));
      this.panel.append(this.actions(this.button('Close', () => this.close())));
      return;
    }
    if (shown.at === 'stone') this.drawStone(bag);
    else if (shown.at === 'pool') this.drawPool(shown.relic);
    else if (shown.at === 'give') this.drawGive(shown.relic);
    else if (shown.at === 'came') this.drawCame(shown);
    else if (shown.at === 'keeper') this.drawKeeper(bag);
    else this.panel.append(this.heading('The stone listens'), this.text('Hush...'));
  }

  // ---------------------------------------------------------------- the stone

  private drawStone(bag: BagView): void {
    const wakes = this.options.wakesIn();
    this.panel.append(
      this.heading('Altar'),
      this.text(
        wakes > 0
          ? `The stone sleeps. It wakes at dusk, in ${wakes}${KEPT_SPACE}min.`
          : 'The stone is awake, until dawn.',
        'summary',
      ),
    );
    const list = this.listBox();
    list.append(this.rodRow());
    for (const relic of RELICS) list.append(this.relicRow(relic, bag, wakes > 0));
    this.panel.append(list);
    if (this.note) this.panel.append(this.text(this.note, 'warning'));
    else this.panel.append(this.text('To give one to another rod, take that rod in hand.', 'hint'));
    this.panel.append(this.actions(this.button('Close', () => this.close())));
  }

  private rodRow(): HTMLElement {
    const lines = wornLines(this.worn);
    const second = this.worn.second === undefined && this.options.level() >= 100;
    return this.row(this.options.rod(this.options.rodInUse()), this.rodName, [
      ...(lines.length > 0 ? lines : ['Wears no enchant']),
      ...(second ? ['A Star Relic opens its second slot'] : []),
    ]);
  }

  private relicRow(relic: Relic, bag: BagView, asleep: boolean): HTMLElement {
    const held = bag.pouch[relic.id] ?? 0;
    const picture = this.iconPicture(gearIcon(relic.id));
    if (this.options.level() < relic.level) {
      return this.lockedRow(picture, relic.name, [`The altar takes it from level ${relic.level}`]);
    }
    const all = ENCHANTS.filter(({ pool }) => pool === relic.pool).length;
    const left = stillToCome(relic.id, this.hadAlready, this.worn).length;
    const give = this.button('Give', () => this.turnTo({ at: 'give', relic }));
    give.classList.add('go');
    give.disabled = held === 0 || asleep;
    give.setAttribute('aria-label', `Give a ${relic.name}`);
    const see = this.button('See', () => this.turnTo({ at: 'pool', relic }));
    see.setAttribute('aria-label', `See what a ${relic.name} may bring`);
    const packs = document.createElement('div');
    packs.className = 'packs';
    packs.append(give, see);
    return this.row(
      picture,
      `${relic.name}   x${held.toLocaleString('en-GB')}`,
      [`One of the ${POOL_WORDS[relic.pool]}`, `${left} of ${all} still to come`],
      packs,
    );
  }

  /** Every enchant a relic may bring, those still to come first. */
  private drawPool(relic: Relic): void {
    const left = new Set(stillToCome(relic.id, this.hadAlready, this.worn).map(({ id }) => id));
    const pool = ENCHANTS.filter((one) => one.pool === relic.pool);
    const worn = this.worn[altarSlot(relic.pool)];
    this.panel.append(
      this.heading(relic.name),
      this.text('Nothing comes twice before all of them have come.', 'summary'),
    );
    const list = this.listBox();
    for (const one of pool.filter(({ id }) => left.has(id))) {
      list.append(this.row(undefined, one.name, enchantLines(one)));
    }
    for (const one of pool.filter(({ id }) => !left.has(id))) {
      const why = one.id === worn ? 'On this rod now' : 'Has come already';
      list.append(this.lockedRow(undefined, one.name, [...enchantLines(one), why]));
    }
    this.panel.append(list);
    this.panel.append(this.actions(this.button('Back', () => this.turnTo({ at: 'stone' }))));
  }

  /** Asked before every relic: it is spent, and what the rod wears is gone for good. */
  private drawGive(relic: Relic): void {
    const slot = altarSlot(relic.pool);
    const instead = enchantOf(this.worn[slot]);
    const left = stillToCome(relic.id, this.hadAlready, this.worn);
    this.panel.append(this.heading(`Give a ${relic.name}?`));
    const list = this.listBox();
    const [what = '', ...lost] = warningLines(relic.id, this.rodName, left, instead);
    list.append(this.text(what));
    if (instead) list.append(this.row(undefined, instead.name, enchantLines(instead)));
    list.append(...lost.map((line) => this.text(line, 'warning')));
    this.panel.append(list);
    const give = this.button('Give it', () => {
      const rodId = this.options.rodInUse();
      this.turnTo({ at: 'listening' });
      this.options.request({
        type: 'draw',
        relicId: relic.id,
        rodId,
        instead: this.worn[slot] ?? null,
      });
    });
    give.className = 'go';
    this.panel.append(
      this.actions(
        this.button('Not now', () => this.turnTo({ at: 'stone' })),
        give,
      ),
    );
  }

  private drawCame({ rodId, enchantId, instead }: Extract<Page, { at: 'came' }>): void {
    const enchant = enchantOf(enchantId);
    const rod = RODS.find(({ id }) => id === rodId)?.name ?? 'rod';
    const list = this.listBox();
    if (enchant) list.append(...enchantLines(enchant).map((line) => this.text(line)));
    list.append(this.text(`Your ${rod} wears it now.`, 'detail'));
    const gone = enchantOf(instead ?? undefined);
    if (gone) list.append(this.text(`${gone.name} is gone.`, 'detail'));
    if (enchant?.gives.reel || enchant?.gives.strike) {
      list.append(
        this.text('It helps a hand that works the reel. It will not do the work.', 'detail'),
      );
    }
    this.panel.append(this.heading(`It whispers: ${enchant?.name ?? '...'}`), list);
    this.panel.append(
      this.actions(
        this.button('Close', () => this.close()),
        this.button('Back to the stone', () => this.turnTo({ at: 'stone' })),
      ),
    );
  }

  // ---------------------------------------------------------------- the keeper

  private drawKeeper(bag: BagView): void {
    const { keeper } = ALTAR.grotto;
    const said = keeper.lines[this.line % keeper.lines.length] ?? '';
    this.panel.append(
      this.heading(this.options.keeperName),
      this.text(said, 'hint'),
      this.text(coins(bag.coins), 'summary'),
    );
    const list = this.listBox();
    for (const relic of RELICS) {
      const { sold } = relic;
      if (!sold) continue;
      const picture = this.iconPicture(gearIcon(relic.id));
      const name = `${relic.name}   ${coins(sold.price)}`;
      const does = [`One of the ${POOL_WORDS[relic.pool]}`, `You have ${bag.pouch[relic.id] ?? 0}`];
      if (this.options.level() < sold.level) {
        list.append(this.lockedRow(picture, name, [`For sale from level ${sold.level}`]));
        continue;
      }
      const packs = document.createElement('div');
      packs.className = 'packs';
      packs.append(
        ...PACKS.map((count) =>
          this.buyButton(`Buy ${count}`, `${count} ${relic.name}`, sold.price * count, () =>
            this.options.request({ type: 'buy', relicId: relic.id, count }),
          ),
        ),
      );
      list.append(this.row(picture, name, does, packs));
    }
    list.append(this.lanternRow(bag));
    this.panel.append(list);
    if (this.note) this.panel.append(this.text(this.note, 'warning'));
    this.panel.append(this.actions(this.button('Close', () => this.close())));
  }

  private lanternRow(bag: BagView): HTMLElement {
    const { id, price } = ALTAR.lantern;
    const lantern = KEY_THINGS.find((one) => one.id === id);
    const name = lantern?.name ?? '';
    const picture = this.iconPicture(gearIcon(id));
    const does = [lantern?.description ?? ''];
    if (bag.keys.includes(id)) return this.lockedRow(picture, name, [...does, 'Yours']);
    return this.row(
      picture,
      `${name}   ${coins(price)}`,
      [...does, `Without it a trip is a candle: ${coins(ALTAR.candle)}`],
      this.buyButton('Buy', name, price, () => this.options.request({ type: 'lantern' })),
    );
  }
}
