import {
  type AquariumRules,
  BOOK,
  DECOR_KINDS,
  type Decor,
  type DecorKind,
  type Earn,
  FISH,
  type FishSpecies,
  type FurnitureKind,
  PRIZE_CHOICES,
  QUESTS,
  RARITIES,
  type Tank,
  type TankHabitat,
} from '@fishly/content';
import {
  type BagFish,
  type BagView,
  type BookRecord,
  type Deeds,
  earnProgress,
  type HallMessage,
  type HallProblem,
  type HallRequest,
  type HallView,
  type PieceView,
  pieceRoom,
  placesIn,
  type TankView,
} from '@fishly/shared';
import { DECOR_PICTURE } from '../character/ModelPortraits';
import { formatWeight } from '../fishing/format';
import { sorted } from './bagList';
import { OWNED, shareWords } from './cellWords';
import { coinCount, type Kept, type TabLook } from './GameWindow';
import { earnWords } from './gear';
import {
  baitList,
  choicesFor,
  decorName,
  HALL_PROBLEMS,
  hoursLong,
  KIND_NAMES,
  lengthOf,
  metres,
  nameOfFish,
  setOut,
  swatch,
  tankWaits,
  tankWords,
  trophySigns,
} from './hallWords';
import { coins, type ListPage, ListPanel, ofThing, type Row } from './ListPanel';
import type { Cell } from './ThingGrid';

type Tab =
  'fish' | 'decorate' | 'water' | 'earnings' | 'tanks' | 'habitats' | 'decor' | 'furniture';

const TANK_TABS = [
  { id: 'fish', name: 'Fish', picture: 'fish' },
  { id: 'decorate', name: 'Decorate', picture: 'decorate' },
  { id: 'water', name: 'Habitat', picture: 'habitats' },
] as const satisfies readonly TabLook<Tab>[];
const KEEPER_TABS = [
  { id: 'earnings', name: 'Earnings', picture: 'earnings' },
  { id: 'tanks', name: 'Tanks', picture: 'tanks' },
  { id: 'habitats', name: 'Habitats', picture: 'habitats' },
  { id: 'decor', name: 'Decor', picture: 'decor' },
  { id: 'furniture', name: 'Furniture', picture: 'furniture' },
] as const satisfies readonly TabLook<Tab>[];
/** A dearer purchase than this asks first. */
const ASK_OVER = 5_000;

export interface HallPanelOptions {
  rules: AquariumRules;
  request: (request: HallRequest) => void;
  /** What the player carries: their coins, and the fish that could go in a tank. */
  bag: () => BagView | undefined;
  level: () => number;
  book: () => Iterable<BookRecord>;
  /** What the player has done besides catching fish, for decorations earned by it. */
  deeds: () => Deeds;
  /** Takes a piece of furniture in hand, to stand it somewhere. */
  furnish: (id: string) => void;
  /** A small picture of a piece of furniture, in one of the paints. */
  piece: (kind: string, paint: number) => Promise<ImageData>;
  /** The room the player is in, whose furniture they can move. */
  room: () => string | undefined;
  /** Whether a quest is done, for the prizes that are chosen after one. */
  isDone: (quest: string) => boolean;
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
  /** The piece on the wall that a fish is being chosen for. */
  private mounting: string | undefined;

  constructor(private readonly options: HallPanelOptions) {
    super('hall');
  }

  protected override get page(): string {
    return `${this.tankId ?? ''}/${this.tab}${this.mounting ? '/mount' : ''}`;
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
    // The tank is looked into meanwhile.
    this.size = 'half';
    this.element.dataset.mode = 'tank';
    this.tab = 'fish';
    this.show();
  }

  openKeeper(tab: (typeof KEEPER_TABS)[number]['id'] = 'earnings'): void {
    for (const { id } of KEEPER_TABS) this.chooseNoCell(`/${id}`);
    this.tankId = undefined;
    this.mounting = undefined;
    this.size = 'wide';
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

  protected override get kept(): Kept {
    return { tabs: this.hall?.mine !== false, line: true };
  }

  protected override draw(): ListPage {
    const { hall } = this;
    const { rules } = this.options;
    const tank = rules.tanks.find((entry) => entry.id === this.tankId);
    const view = hall?.tanks.find((entry) => entry.id === this.tankId);
    const place = tank?.name ?? 'Your aquarium';
    if (!hall || (tank && !view)) {
      return { title: place, body: [this.text('Not connected to the game server.')] };
    }
    const tabs: readonly TabLook<Tab>[] = tank ? TANK_TABS : KEEPER_TABS;
    const held =
      tank && view ? `${view.fish.length} of ${tank.holds} fish, up to ${metres(tank.fits)}` : '';
    return {
      title: hall.mine ? (tabs.find(({ id }) => id === this.tab)?.name ?? place) : place,
      of: hall.mine ? place : `${hall.owner}'s hall`,
      tabs: hall.mine
        ? this.turns(tabs, this.tab, (id) => {
            this.tab = id;
            this.mounting = undefined;
          })
        : undefined,
      line: held,
      purse: hall.mine ? this.purse : undefined,
      body: tank && view ? this.tankRows(hall, tank, view) : this.wares(hall),
      sides: !hall.mine ? 0 : this.tab === 'decorate' ? 2 : 1,
      ...(!tank &&
        !this.mounting &&
        (this.tab === 'habitats' || this.tab === 'decor' || this.tab === 'furniture') && {
          grid: {},
        }),
      hint: this.hint(hall),
    };
  }

  private hint(hall: HallView): string | undefined {
    if (!hall.mine) return undefined;
    if (this.tab === 'fish') return 'A fish in a tank takes no room in your bag.';
    if (this.tab === 'earnings') {
      return 'They earn the same while you are away.';
    }
    if (this.tab === 'decorate') return 'The keeper sells more of these.';
    if (this.tab === 'furniture') {
      const { kinds: _kinds, most } = this.options.rules.pieces;
      const have = hall.pieces.length + (hall.stored?.length ?? 0);
      return `You have ${have} of ${most} pieces. Painting them costs nothing.`;
    }
    if (this.tab === 'habitats') return 'A habitat you have can go in every tank.';
    return undefined;
  }

  // ---------------------------------------------------------------- at a tank

  private tankRows(hall: HallView, tank: Tank, view: TankView): (Row | HTMLElement)[] {
    if (!hall.mine || this.tab === 'fish') return this.fishRows(hall, tank, view);
    if (this.tab === 'water') {
      return this.options.rules.habitats.map((habitat) => this.habitatRow(hall, habitat, view));
    }
    return DECOR_KINDS.flatMap((kind) =>
      view.places[kind].map((id, place) => this.placeRow(hall, tank, kind, place, id)),
    );
  }

  private fishRows(hall: HallView, tank: Tank, view: TankView): (Row | HTMLElement)[] {
    const line = (fish: BagFish): string =>
      `${formatWeight(fish.grams)}   ${metres(lengthOf(fish))}`;
    const inTank = view.fish.map((fish): Row => {
      const name = nameOfFish(fish);
      const out = this.button('Take out', () =>
        this.options.request({ type: 'take', itemId: fish.id }),
      );
      out.setAttribute('aria-label', `Take ${name} out`);
      const each = hall.income?.each[fish.id];
      const earns = each ? `Earns ${coins(each)} an hour` : 'Here for show';
      return {
        key: fish.id,
        name,
        fishId: fish.fishId,
        details: [
          ...(hall.mine ? [earns] : []),
          line(fish),
          ...(fish.catcher === undefined ? [] : [`Caught by ${fish.catcher}`]),
        ],
        buttons: hall.mine ? [out] : [],
      };
    });
    const rows: (Row | HTMLElement)[] = [
      this.group('In the tank'),
      ...(inTank.length > 0 ? inTank : [this.text('Nothing swims here yet.')]),
      ...this.signs(hall, view),
    ];
    if (!hall.mine) return rows;
    const bag = this.options.bag()?.fish ?? [];
    const full = view.fish.length >= tank.holds;
    rows.push(this.group('In your bag'));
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
      rows.push({
        key: fish.id,
        name,
        fishId: fish.fishId,
        details: [...(long ? ['Too long for this tank'] : []), line(fish)],
        buttons: [put],
      });
    }
    return rows;
  }

  /** What the signs of the trophies in a tank say, for whoever looks into it. */
  private signs(hall: HallView, view: TankView): Row[] {
    const set = view.places.ornament.filter((id) => id?.startsWith('trophy-'));
    return set.flatMap((id) =>
      id ? { name: decorName(this.options.rules, id), details: trophySigns(hall, id) } : [],
    );
  }

  /** One place in the tank, with buttons that step through what can stand there. */
  private placeRow(
    hall: HallView,
    tank: Tank,
    kind: DecorKind,
    place: number,
    now: string | null,
  ): Row {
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
    return { name: label, details: [words], buttons: [step(-1), step(1)] };
  }

  // ---------------------------------------------------------------- at the keeper's

  private wares(hall: HallView): (Row | HTMLElement)[] {
    const { rules } = this.options;
    if (this.tab === 'earnings') return this.earnings(hall);
    if (this.tab === 'habitats') {
      return rules.habitats.map((habitat) => this.habitatRow(hall, habitat));
    }
    if (this.tab === 'decor') return this.decorRows(hall);
    if (this.tab === 'furniture') return this.furnitureRows(hall);
    const has = (tank: Tank): boolean => hall.tanks.some(({ id }) => id === tank.id);
    // Those still to buy come first.
    return [...rules.tanks.filter((tank) => !has(tank)), ...rules.tanks.filter(has)].map((tank) =>
      this.tankRow(hall, tank, has(tank)),
    );
  }

  /** What waits to be collected, what an hour brings, and food for the fish. */
  private earnings(hall: HallView): (Row | HTMLElement)[] {
    const { income } = hall;
    if (!income) return [];
    const { rules, request } = this.options;
    const { coins: ready, xp, bait, hours, most, hourly, food } = income;
    const collect = this.goButton('Collect', () => request({ type: 'collect' }));
    collect.disabled = ready === 0 && xp === 0 && bait.length === 0;
    const full = hours >= most - 0.001;
    const kept = full
      ? `Full: ${hoursLong(most)} of earnings. Collect to earn more`
      : `${hoursLong(hours)} of earnings. It keeps up to ${hoursLong(most)}`;
    const waiting: Row = {
      key: 'ready',
      name: 'Ready to collect',
      count: coinCount(ready),
      details: [
        `${xp.toLocaleString('en-GB')} XP`,
        ...(bait.length > 0 ? [baitList(bait)] : []),
        kept,
      ],
      buttons: [collect],
    };
    const { earners, hours: keeps } = rules.income;
    const earning = Object.keys(income.each).length;
    const pace: Row = {
      key: 'pace',
      name: 'An hour brings',
      count: coinCount(hourly.coins),
      details: [
        `${hourly.xp.toLocaleString('en-GB')} XP and ${hourly.bait} bait`,
        `${earning} of ${earners} fish earning. The best ${earners} in the hall count, and a second of one kind earns less`,
        `Each wing you open keeps ${keeps.wing} more hours`,
      ],
    };
    const best: Row = {
      key: 'best',
      name: 'Best earners',
      details: ['From your bag into the tanks'],
      buttons: [this.goButton('Put in', () => this.askBest())],
    };
    const foods = rules.income.foods.map(
      ({ id, name, description, price, multiplier, hours: lasts }): Row => {
        const more = `${Math.round((multiplier - 1) * 100)}% more of everything for ${lasts} hours`;
        const now = food?.id === id;
        const better = rules.income.foods.find((one) => one.id === food?.id);
        const details = [...(now ? [`${hoursLong(food.hours)} left`] : []), more, description];
        const count = coinCount(price);
        if (now || (better && better.multiplier >= multiplier)) {
          const fed = this.button(now ? 'Fed' : 'Feed', () => {});
          fed.disabled = true;
          return { name, count, details, buttons: [fed] };
        }
        const feed = this.buyButton('Feed', name, price, () => {
          const go = (): void => request({ type: 'feed', foodId: id });
          if (price <= ASK_OVER) go();
          else this.ask(`Buy ${name} for ${coins(price)}?`, go);
        });
        return { name, count, details, buttons: [feed] };
      },
    );
    return [waiting, pace, best, this.group('Fish food'), ...foods];
  }

  private buy(name: string, price: number, request: HallRequest): HTMLButtonElement {
    const go = (): void => this.options.request(request);
    return this.buyButton('Buy', name, price, () => {
      if (price <= ASK_OVER) go();
      else this.ask(`Buy ${name} for ${coins(price)}?`, go);
    });
  }

  private tankRow(hall: HallView, tank: Tank, owned: boolean): Row {
    const { rules, level } = this.options;
    const { name, price } = tank;
    const room = rules.rooms.find((entry) => entry.id === tank.room)?.name ?? '';
    const does = [`${tankWords(tank)}. ${room}`, tank.description];
    if (owned) return { name, count: 'Yours', details: does };
    const count = coinCount(price);
    const waits = tankWaits(rules, tank, hall, level());
    if (waits) {
      return { name, count, details: [{ words: waits, as: 'todo' }, ...does], locked: true };
    }
    const buy = this.buy(name, price, { type: 'buyTank', tankId: tank.id });
    return { name, count, details: does, buttons: [buy] };
  }

  /** A habitat: to use in the tank stood at, or at the keeper's to buy. */
  private habitatRow(hall: HallView, habitat: TankHabitat, view?: TankView): Row {
    const picture = swatch(habitat);
    const { id, name, description, price } = habitat;
    const details = [description];
    const art = { art: id, now: true, draw: (isBig: boolean) => swatch(habitat, isBig ? 2 : 1) };
    if (!hall.habitats.includes(id)) {
      const buy = this.buy(name, price, { type: 'buyHabitat', habitatId: id });
      const cell = { ...art, ...this.priced(price) };
      return { picture, name, count: coinCount(price), details, buttons: [buy], cell };
    }
    if (!view) {
      const cell = { ...art, foot: OWNED, own: true };
      return { picture, name, count: OWNED, details, cell, spent: true };
    }
    const use = this.useButton(name, view.habitat === id, () =>
      this.options.request({ type: 'habitat', tankId: view.id, habitatId: id }),
    );
    return { picture, name, details, buttons: [use] };
  }

  /** Asks before every tank is changed at once, and says what stays as it is. */
  private askBest(): void {
    this.ask(
      'Put the fish that earn the most into your tanks? Others may go back into your bag. Your favourites stay where they are.',
      () => this.options.request({ type: 'best' }),
    );
  }

  /** What came of it. */
  best({ put, taken, before, after, favourites }: Extract<HallMessage, { type: 'best' }>): void {
    const left =
      favourites > 0
        ? ` ${favourites === 1 ? 'A favourite' : `${favourites} favourites`} in your bag would earn more, and stayed there.`
        : '';
    const news =
      after > before
        ? `${put} in, ${taken} out: ${coins(after)} an hour, before ${before.toLocaleString('en-GB')}.`
        : 'The best that have a place are in already.';
    this.say(`${news}${left}`);
  }

  /** Two prizes after a quest, of which one is still to be taken. */
  private choiceRows(hall: HallView): (Row | HTMLElement)[] {
    return PRIZE_CHOICES.filter(({ quest }) => hall.choices?.includes(quest)).flatMap(
      ({ quest, of, price }) => [
        this.group(`For ${QUESTS.find(({ id }) => id === quest)?.name ?? 'your help'}: choose one`),
        ...of.map((id): Row => {
          const name = decorName(this.options.rules, id);
          const take = this.goButton('Choose', () =>
            this.ask(`Take the ${name}? The other costs ${coins(price)} after that.`, () =>
              this.options.request({ type: 'buyDecor', decorId: id }),
            ),
          );
          take.setAttribute('aria-label', `Choose the ${name}`);
          return {
            key: id,
            name,
            details: [
              'One of the two is yours, for nothing.',
              `The other then costs ${coins(price)}.`,
            ],
            buttons: [take],
            cell: { ...this.art(id), foot: 'Choose' },
          };
        }),
      ],
    );
  }

  private decorRows(hall: HallView): (Row | HTMLElement)[] {
    const { rules } = this.options;
    const statues = Object.keys(hall.decor).filter(
      (id) => !rules.decor.some((entry) => entry.id === id),
    );
    const choosing = new Set(hall.choices);
    return [
      ...this.choiceRows(hall),
      ...DECOR_KINDS.flatMap((kind) => [
        this.group(`${KIND_NAMES[kind]}s`),
        ...rules.decor
          .filter((entry) => entry.kind === kind && !(entry.choice && choosing.has(entry.choice)))
          .map((entry) => ofThing('decor', entry.id, this.ware(hall, entry))),
      ]),
      this.group('Gold statues'),
      ...statues.map(
        (id): Row => ({
          key: id,
          name: decorName(rules, id),
          details: [this.count(hall, id)],
          cell: { ...this.art(id), held: hall.decor[id] ?? 0, foot: 'Yours', own: true },
        }),
      ),
      this.text(
        `Catch a species ${(BOOK.mastery[BOOK.title - 1] ?? 0).toLocaleString('en-GB')} times and its statue is yours.`,
        'hint',
      ),
    ];
  }

  /** What they own, by where it stands, and then what is for sale. */
  private furnitureRows(hall: HallView): (Row | HTMLElement)[] {
    const chosen = [...hall.pieces, ...(hall.stored ?? [])].find(({ id }) => id === this.mounting);
    if (chosen) return this.mountRows(chosen);
    const { rules, request, furnish, room } = this.options;
    const { kinds, paints } = rules.pieces;
    const here = room();
    const own = [...(hall.stored ?? []), ...hall.pieces].flatMap((piece): Row[] => {
      const kind = kinds.find(({ id }) => id === piece.kind);
      if (!kind) return [];
      const stands = piece.at && pieceRoom(rules, piece.at);
      const isNear = !stands || stands.id === here;
      const move = this.goButton(stands ? 'Move' : 'Set out', () => furnish(piece.id));
      move.disabled = !isNear;
      const fish = piece.fish && FISH.find(({ id }) => id === piece.fish?.id);
      const hang = this.button(fish ? 'Another fish' : 'Hang a fish', () => {
        this.mounting = piece.id;
        this.refresh();
      });
      const mounts = kind.mounts ? [hang] : [];
      const away = this.button('Put away', () => request({ type: 'stowPiece', id: piece.id }));
      return [
        {
          key: piece.id,
          name: kind.name,
          details: [
            stands ? `In ${stands.name}` : 'Put away',
            ...(isNear ? [] : ['Go to it to move it']),
            paints[piece.paint]?.name ?? '',
            ...(fish && piece.fish ? [`${fish.name}, ${formatWeight(piece.fish.grams)}`] : []),
          ],
          buttons: stands ? [away, ...mounts, move] : [...mounts, move],
          cell: {
            ...this.pieceArt(kind.id, piece.paint),
            foot: stands ? 'Set out' : 'Away',
            own: true,
          },
        },
      ];
    });
    const owns = (id: string): boolean =>
      own.some(({ cell }) => cell?.art?.startsWith(`piece ${id} `));
    const wares = kinds.map((ware): Row => {
      const { id, name, description, price, paint, seats, earn } = ware;
      if (earn) return this.prizeRow(ware, earn, owns(id));
      const sits = seats?.length ?? 0;
      const buy = this.buy(name, price, { type: 'buyPiece', kind: id });
      return {
        key: id,
        name,
        count: coinCount(price),
        details: [
          ...(sits > 0 ? [sits === 1 ? 'A seat for one' : `Seats ${sits}`] : []),
          description,
        ],
        buttons: [buy],
        cell: { ...this.pieceArt(id, paint), ...this.priced(price) },
      };
    });
    return [
      ...(own.length > 0 ? [this.group('Yours'), ...own] : []),
      this.group('For sale'),
      ...wares,
    ];
  }

  /** A piece that is a prize: what it takes, and once that is done the button that takes it. */
  private prizeRow(
    { id, name, description, paint }: FurnitureKind,
    earn: Earn,
    owned: boolean,
  ): Row {
    const { book, deeds, request } = this.options;
    const { have, need } = earnProgress(earn, { fish: FISH, book: BOOK }, book(), deeds());
    const take = this.goButton('Take it', () => request({ type: 'buyPiece', kind: id }));
    const isDone = have >= need;
    const foot = owned ? 'Yours' : isDone ? 'A prize' : shareWords(have, need);
    return {
      key: id,
      name,
      details: [
        isDone ? earnWords(earn) : { words: `${earnWords(earn)}. ${have} of ${need}`, as: 'todo' },
        description,
      ],
      buttons: isDone && !owned ? [take] : [],
      cell: { ...this.pieceArt(id, paint), foot, own: owned },
    };
  }

  /** The fish of the player's book, for the board on the wall: a cast of the heaviest, and nothing is taken for it. */
  private mountRows({ id, fish: now }: PieceView): (Row | HTMLElement)[] {
    const hang = (fishId: string | null): void => {
      this.options.request({ type: 'mount', id, fishId });
      this.mounting = undefined;
      this.refresh();
    };
    const back = this.button('Back', () => {
      this.mounting = undefined;
      this.refresh();
    });
    const off = this.button('Take it down', () => hang(null));
    const caught = [...this.options.book()].flatMap((record) => {
      const species = FISH.find((one) => one.id === record.fishId);
      return species && record.catches > 0 ? [{ species, grams: record.heaviestGrams }] : [];
    });
    const rare = (species: FishSpecies): number =>
      RARITIES.findIndex(({ id: rarity }) => rarity === species.rarity);
    caught.sort((a, b) => rare(b.species) - rare(a.species) || b.grams - a.grams);
    const top = document.createElement('div');
    top.className = 'title-row';
    top.append(back, ...(now ? [off] : []));
    return [
      top,
      this.text('A cast of your heaviest. The fish itself stays where it is.', 'hint'),
      ...caught.map(({ species, grams }): Row => {
        const put = this.button('Hang', () => hang(species.id));
        put.setAttribute('aria-label', `Hang ${species.name}`);
        return {
          key: species.id,
          name: species.name,
          fishId: species.id,
          details: [`Your heaviest: ${formatWeight(grams)}`],
          buttons: [put],
        };
      }),
      ...(caught.length === 0 ? [this.text('Your book is empty yet.')] : []),
    ];
  }

  private pieceArt(kind: string, paint: number): Pick<Cell, 'art' | 'draw'> {
    const draw = this.modelCell(() => this.options.piece(kind, paint), DECOR_PICTURE);
    return { art: `piece ${kind} ${paint}`, draw };
  }

  private ware(hall: HallView, decor: Decor): Row {
    const { id: key, name } = decor;
    const held = hall.decor[key] ?? 0;
    const art = { ...this.art(key), ...(held > 0 && { held }) };
    const have = held > 0 ? [this.count(hall, decor.id)] : [];
    if (decor.earn) {
      if (held > 0) {
        const cell = { ...art, foot: 'Yours', own: true };
        return { key, name, details: [...have, ...trophySigns(hall, key)], cell };
      }
      const { book, deeds } = this.options;
      const { have: done, need } = earnProgress(
        decor.earn,
        { fish: FISH, book: BOOK },
        book(),
        deeds(),
      );
      const so = need > 1 ? `: ${done} of ${need}` : '';
      const words = `To earn: ${earnWords(decor.earn)}${so}`;
      const cell = { ...art, foot: need > 1 ? shareWords(done, need) : undefined };
      return { key, name, details: [{ words, as: 'todo' }], locked: true, cell };
    }
    // Until its quest is done it is not for sale. The room says what is still to be chosen.
    if (decor.choice && !this.options.isDone(decor.choice)) {
      const quest = QUESTS.find(({ id }) => id === decor.choice)?.name ?? 'a job';
      const words = `One of two to choose from after ${quest}`;
      return { key, name, details: [{ words, as: 'todo' }], locked: true, cell: art };
    }
    const buy = this.buy(name, decor.price, { type: 'buyDecor', decorId: decor.id });
    const cell = { ...art, ...this.priced(decor.price) };
    return { key, name, count: coinCount(decor.price), details: have, buttons: [buy], cell };
  }

  private count(hall: HallView, id: string): string {
    return `You have ${hall.decor[id] ?? 0}, ${setOut(hall, id)} set out`;
  }

  private art(id: string): Pick<Cell, 'art' | 'draw'> {
    return { art: id, draw: this.modelCell(() => this.options.decor(id), DECOR_PICTURE) };
  }
}
