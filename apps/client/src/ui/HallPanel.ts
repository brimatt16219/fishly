import {
  type AquariumRules,
  BOOK,
  DECOR_KINDS,
  type Decor,
  type DecorKind,
  FISH,
  type Tank,
  type TankHabitat,
} from '@fishly/content';
import {
  type BagFish,
  type BagView,
  type BookRecord,
  type Deeds,
  earnProgress,
  type HallProblem,
  type HallRequest,
  type HallView,
  placesIn,
  type TankView,
} from '@fishly/shared';
import { DECOR_PICTURE } from '../character/ModelPortraits';
import { formatWeight } from '../fishing/format';
import { sorted } from './bagList';
import { earnWords } from './gear';
import {
  baitList,
  choicesFor,
  decorName,
  HALL_PROBLEMS,
  hoursLong,
  lengthOf,
  metres,
  nameOfFish,
  setOut,
  tankWaits,
  tankWords,
} from './hallWords';
import { coins, ListPanel } from './ListPanel';

type Tab = 'fish' | 'decorate' | 'water' | 'earnings' | 'tanks' | 'habitats' | 'decor';

const TAB_NAMES: Record<Tab, string> = {
  fish: 'Fish',
  decorate: 'Decorate',
  water: 'Habitat',
  earnings: 'Earnings',
  tanks: 'Tanks',
  habitats: 'Habitats',
  decor: 'Decor',
};
const TANK_TABS = ['fish', 'decorate', 'water'] as const;
const KEEPER_TABS = ['earnings', 'tanks', 'habitats', 'decor'] as const;
const KIND_NAMES: Record<DecorKind, string> = {
  plant: 'Plant',
  ornament: 'Ornament',
  light: 'Light',
};
/** A dearer purchase than this asks first. */
const ASK_OVER = 5_000;
/** The size of a habitat's swatch, and CSS pixels to each of its pixels. */
const SWATCH = { width: 12, height: 14, scale: 4 } as const;

export interface HallPanelOptions {
  rules: AquariumRules;
  request: (request: HallRequest) => void;
  /** What the player carries: their coins, and the fish that could go in a tank. */
  bag: () => BagView | undefined;
  level: () => number;
  book: () => Iterable<BookRecord>;
  /** What the player has done besides catching fish, for decorations earned by it. */
  deeds: () => Deeds;
  /** A small picture of a decoration. */
  decor: (id: string) => Promise<ImageData>;
}

/**
 * The panel of a player's own aquarium hall, in two modes: at a tank, to put
 * fish in and out, set things out and choose its habitat, and at the
 * keeper's, to collect what the fish earned, feed them, and buy tanks,
 * habitats and decorations. In somebody else's hall
 * it only lists a tank's fish. The room decides everything.
 */
export class HallPanel extends ListPanel {
  private hall: HallView | undefined;
  /** The tank stood at, or nothing at the keeper's. */
  private tankId: string | undefined;
  private tab: Tab = 'fish';

  constructor(private readonly options: HallPanelOptions) {
    super('hall');
  }

  protected override get page(): string {
    return `${this.tankId ?? ''}/${this.tab}`;
  }

  protected override get purse(): number {
    return this.options.bag()?.coins ?? 0;
  }

  /** The tank being looked after, while the panel is open at one. */
  get tank(): Tank | undefined {
    if (!this.isOpen) return undefined;
    return this.options.rules.tanks.find((entry) => entry.id === this.tankId);
  }

  openTank(tankId: string): void {
    this.tankId = tankId;
    this.element.dataset.mode = 'tank';
    this.tab = 'fish';
    this.show();
  }

  openKeeper(tab: (typeof KEEPER_TABS)[number] = 'earnings'): void {
    this.tankId = undefined;
    this.element.dataset.mode = 'keeper';
    this.tab = tab;
    this.show();
    // What the fish have earned since the room last said.
    this.options.request({ type: 'look' });
  }

  /** The hall as the room last gave it, or nothing once the player is out of it. */
  update(hall: HallView | undefined): void {
    this.hall = hall;
    if (hall) this.refresh();
    else this.close();
  }

  refused(problem: HallProblem): void {
    this.say(HALL_PROBLEMS[problem]);
  }

  protected override draw(): void {
    const { hall } = this;
    const { rules } = this.options;
    const tank = rules.tanks.find((entry) => entry.id === this.tankId);
    const view = hall?.tanks.find((entry) => entry.id === this.tankId);
    this.panel.append(this.heading(tank?.name ?? 'Your aquarium'));
    const done = this.actions(this.button('Close', () => this.close()));
    if (!hall || (tank && !view)) {
      this.panel.append(this.text('Not connected to the game server.'), done);
      return;
    }
    const summary =
      tank && view
        ? `${view.fish.length} of ${tank.holds} fish, up to ${metres(tank.fits)}   `
        : '';
    this.panel.append(
      this.text(hall.mine ? `${summary}${coins(this.purse)}` : `${hall.owner}'s hall`, 'summary'),
    );
    if (hall.mine) {
      const choose = (id: Tab): void => {
        this.tab = id;
      };
      this.panel.append(
        this.tabs<Tab>(tank ? TANK_TABS : KEEPER_TABS, TAB_NAMES, this.tab, choose),
      );
    }
    if (this.asking) {
      this.drawAsking(this.asking);
      return;
    }
    const list = document.createElement('div');
    list.className = 'list';
    list.append(...(tank && view ? this.tankRows(hall, tank, view) : this.wares(hall)));
    this.panel.append(list);
    const hint = this.note ? undefined : this.hint(hall);
    if (hint) this.panel.append(this.text(hint, 'hint'));
    if (this.note) this.panel.append(this.text(this.note, 'warning'));
    this.panel.append(done);
  }

  private hint(hall: HallView): string | undefined {
    if (!hall.mine) return undefined;
    if (this.tab === 'fish') return 'A fish in a tank takes no room in your bag.';
    if (this.tab === 'earnings') {
      return 'They earn the same while you are away.';
    }
    if (this.tab === 'decorate') return 'The keeper sells more of these.';
    if (this.tab === 'habitats') return 'A habitat you have can go in every tank.';
    return undefined;
  }

  // ---------------------------------------------------------------- at a tank

  private tankRows(hall: HallView, tank: Tank, view: TankView): HTMLElement[] {
    if (!hall.mine || this.tab === 'fish') return this.fishRows(hall, tank, view);
    if (this.tab === 'water') {
      return this.options.rules.habitats.map((habitat) => this.habitatRow(hall, habitat, view));
    }
    return DECOR_KINDS.flatMap((kind) =>
      view.places[kind].map((id, place) => this.placeRow(hall, tank, kind, place, id)),
    );
  }

  private fishRows(hall: HallView, tank: Tank, view: TankView): HTMLElement[] {
    const line = (fish: BagFish): string =>
      `${formatWeight(fish.grams)}   ${metres(lengthOf(fish))}`;
    const inTank = view.fish.map((fish) => {
      const name = nameOfFish(fish);
      const out = this.button('Take out', () =>
        this.options.request({ type: 'take', itemId: fish.id }),
      );
      out.setAttribute('aria-label', `Take ${name} out`);
      const each = hall.income?.each[fish.id];
      const earns = each ? `Earns ${coins(each)} an hour` : 'Here for show';
      return this.row(
        undefined,
        name,
        [
          line(fish),
          ...(fish.catcher === undefined ? [] : [`Caught by ${fish.catcher}`]),
          ...(hall.mine ? [earns] : []),
        ],
        ...(hall.mine ? [out] : []),
      );
    });
    const rows = [
      this.text('In the tank', 'label'),
      ...(inTank.length > 0 ? inTank : [this.text('Nothing swims here yet.')]),
    ];
    if (!hall.mine) return rows;
    const bag = this.options.bag()?.fish ?? [];
    const full = view.fish.length >= tank.holds;
    rows.push(this.text('In your bag', 'label'));
    if (bag.length === 0) rows.push(this.text('No fish in your bag.'));
    // Those too long for the tank come last.
    const isLong = (fish: BagFish): boolean => lengthOf(fish) > tank.fits;
    const byValue = sorted(bag, 'value');
    for (const fish of [...byValue.filter((one) => !isLong(one)), ...byValue.filter(isLong)]) {
      const name = nameOfFish(fish);
      const long = isLong(fish);
      const put = this.button('Put in', () =>
        this.options.request({ type: 'put', tankId: tank.id, itemId: fish.id }),
      );
      put.disabled = full || long;
      put.setAttribute('aria-label', `Put ${name} in`);
      rows.push(
        this.row(undefined, name, [`${line(fish)}${long ? ', too long for this tank' : ''}`], put),
      );
    }
    return rows;
  }

  /** One place in the tank, with buttons that step through what can stand there. */
  private placeRow(
    hall: HallView,
    tank: Tank,
    kind: DecorKind,
    place: number,
    now: string | null,
  ): HTMLElement {
    const { rules, request } = this.options;
    const choices = choicesFor(rules, hall, kind, now);
    const label = placesIn(tank)[kind] > 1 ? `${KIND_NAMES[kind]} ${place + 1}` : KIND_NAMES[kind];
    const step = (by: 1 | -1): HTMLButtonElement => {
      const button = this.button(by < 0 ? '<' : '>', () => {
        const at = choices.indexOf(now) + by;
        const decorId = choices[(at + choices.length) % choices.length] ?? null;
        request({ type: 'place', tankId: tank.id, kind, place, decorId });
      });
      button.disabled = choices.length < 2;
      button.setAttribute('aria-label', `${label}: ${by < 0 ? 'the one before' : 'the next'}`);
      return button;
    };
    const words = now ? decorName(rules, now) : choices.length > 1 ? 'Empty' : 'None to set out';
    return this.row(undefined, label, [words], step(-1), step(1));
  }

  // ---------------------------------------------------------------- at the keeper's

  private wares(hall: HallView): HTMLElement[] {
    const { rules } = this.options;
    if (this.tab === 'earnings') return this.earnings(hall);
    if (this.tab === 'habitats') {
      return rules.habitats.map((habitat) => this.habitatRow(hall, habitat));
    }
    if (this.tab === 'decor') return this.decorRows(hall);
    const has = (tank: Tank): boolean => hall.tanks.some(({ id }) => id === tank.id);
    // Those still to buy come first.
    return [...rules.tanks.filter((tank) => !has(tank)), ...rules.tanks.filter(has)].map((tank) =>
      this.tankRow(hall, tank, has(tank)),
    );
  }

  /** What waits to be collected, what an hour brings, and food for the fish. */
  private earnings(hall: HallView): HTMLElement[] {
    const { income } = hall;
    if (!income) return [];
    const { rules, request } = this.options;
    const { coins: ready, xp, bait, hours, most, hourly, food } = income;
    const collect = this.button('Collect', () => request({ type: 'collect' }));
    collect.className = 'go';
    collect.disabled = ready === 0 && xp === 0 && bait.length === 0;
    const full = hours >= most - 0.001;
    const kept = full
      ? `Full: ${hoursLong(most)} of earnings. Collect to earn more`
      : `${hoursLong(hours)} of earnings. It keeps up to ${hoursLong(most)}`;
    const waiting = this.row(
      undefined,
      `${coins(ready)}   ${xp.toLocaleString('en-GB')} XP`,
      [...(bait.length > 0 ? [baitList(bait)] : []), kept],
      collect,
    );
    const { earners, hours: keeps } = rules.income;
    const earning = Object.keys(income.each).length;
    const pace = this.row(undefined, `An hour brings ${coins(hourly.coins)}`, [
      `${hourly.xp.toLocaleString('en-GB')} XP and ${hourly.bait} bait`,
      `${earning} of ${earners} fish earning. The best ${earners} in the hall count, and a second of one kind earns less`,
      `Each wing you open keeps ${keeps.wing} more hours`,
    ]);
    const foods = rules.income.foods.map(
      ({ id, name, description, price, multiplier, hours: lasts }) => {
        const more = `${Math.round((multiplier - 1) * 100)}% more of everything for ${lasts} hours`;
        const now = food?.id === id;
        const better = rules.income.foods.find((one) => one.id === food?.id);
        const details = [description, more, ...(now ? [`${hoursLong(food.hours)} left`] : [])];
        if (now || (better && better.multiplier >= multiplier)) {
          const fed = this.button(now ? 'Fed' : 'Feed', () => {});
          fed.disabled = true;
          return this.row(undefined, name, details, fed);
        }
        const feed = this.buyButton('Feed', name, price, () => {
          const go = (): void => request({ type: 'feed', foodId: id });
          if (price <= ASK_OVER) go();
          else this.ask(`Buy ${name} for ${coins(price)}?`, go);
        });
        return this.row(undefined, `${name}   ${coins(price)}`, details, feed);
      },
    );
    return [
      this.text('Ready to collect', 'label'),
      waiting,
      pace,
      this.text('Fish food', 'label'),
      ...foods,
    ];
  }

  private buy(name: string, price: number, request: HallRequest): HTMLButtonElement {
    const go = (): void => this.options.request(request);
    return this.buyButton('Buy', name, price, () => {
      if (price <= ASK_OVER) go();
      else this.ask(`Buy ${name} for ${coins(price)}?`, go);
    });
  }

  private tankRow(hall: HallView, tank: Tank, owned: boolean): HTMLElement {
    const { rules, level } = this.options;
    const room = rules.rooms.find((entry) => entry.id === tank.room)?.name ?? '';
    const does = [tank.description, `${tankWords(tank)}. ${room}`];
    if (owned) return this.row(undefined, tank.name, [...does, 'Yours']);
    const name = `${tank.name}   ${coins(tank.price)}`;
    const waits = tankWaits(rules, tank, hall, level());
    if (waits) return this.lockedRow(undefined, name, [...does, waits]);
    return this.row(
      undefined,
      name,
      does,
      this.buy(tank.name, tank.price, { type: 'buyTank', tankId: tank.id }),
    );
  }

  /** A habitat: to use in the tank stood at, or at the keeper's to buy. */
  private habitatRow(hall: HallView, habitat: TankHabitat, view?: TankView): HTMLElement {
    const picture = swatch(habitat);
    const { id, name, description, price } = habitat;
    if (!hall.habitats.includes(id)) {
      const buy = this.buy(name, price, { type: 'buyHabitat', habitatId: id });
      return this.row(picture, `${name}   ${coins(price)}`, [description], buy);
    }
    if (!view) return this.row(picture, name, [description, 'Yours']);
    const use = this.useButton(name, view.habitat === id, () =>
      this.options.request({ type: 'habitat', tankId: view.id, habitatId: id }),
    );
    return this.row(picture, name, [description], use);
  }

  private decorRows(hall: HallView): HTMLElement[] {
    const { rules } = this.options;
    const statues = Object.keys(hall.decor).filter(
      (id) => !rules.decor.some((entry) => entry.id === id),
    );
    return [
      ...DECOR_KINDS.flatMap((kind) => [
        this.text(`${KIND_NAMES[kind]}s`, 'label'),
        ...rules.decor
          .filter((entry) => entry.kind === kind)
          .map((entry) => this.ware(hall, entry)),
      ]),
      this.text('Gold statues', 'label'),
      ...statues.map((id) =>
        this.row(this.picture(id), decorName(rules, id), [this.count(hall, id)]),
      ),
      this.text(
        `Catch a species ${(BOOK.mastery[BOOK.title - 1] ?? 0).toLocaleString('en-GB')} times and its statue is yours.`,
        'hint',
      ),
    ];
  }

  private ware(hall: HallView, decor: Decor): HTMLElement {
    const picture = this.picture(decor.id);
    const held = hall.decor[decor.id] ?? 0;
    const have = held > 0 ? [this.count(hall, decor.id)] : [];
    if (decor.earn) {
      if (held > 0) return this.row(picture, decor.name, have);
      const { book, deeds } = this.options;
      const { have: done, need } = earnProgress(
        decor.earn,
        { fish: FISH, book: BOOK },
        book(),
        deeds(),
      );
      const so = need > 1 ? `: ${done} of ${need}` : '';
      return this.lockedRow(picture, decor.name, [`To earn: ${earnWords(decor.earn)}${so}`]);
    }
    return this.row(
      picture,
      `${decor.name}   ${coins(decor.price)}`,
      have,
      this.buy(decor.name, decor.price, { type: 'buyDecor', decorId: decor.id }),
    );
  }

  private count(hall: HallView, id: string): string {
    return `You have ${hall.decor[id] ?? 0}, ${setOut(hall, id)} set out`;
  }

  private picture(id: string): HTMLCanvasElement {
    return this.modelPicture(this.options.decor(id), DECOR_PICTURE);
  }
}

/** A habitat's colours: its water in bands from the top down, over its bed. */
function swatch({ colors }: TankHabitat): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.className = 'picture';
  canvas.setAttribute('aria-hidden', 'true');
  const { width, height, scale } = SWATCH;
  Object.assign(canvas, { width, height });
  canvas.style.width = `${width * scale}px`;
  canvas.style.height = `${height * scale}px`;
  const context = canvas.getContext('2d');
  if (!context) return canvas;
  const paint = (color: number, top: number, tall: number): void => {
    context.fillStyle = `#${color.toString(16).padStart(6, '0')}`;
    context.fillRect(0, top, width, tall);
  };
  colors.water.forEach((color, index) => {
    paint(color, index * 4, 4);
  });
  paint(colors.bed, 12, 2);
  return canvas;
}
