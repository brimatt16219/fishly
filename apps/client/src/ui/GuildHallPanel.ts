import {
  type AquariumRules,
  DECOR_KINDS,
  type DecorKind,
  type Tank,
  type TankHabitat,
} from '@fishly/content';
import {
  type BagFish,
  type BagView,
  type GuildHallView,
  type GuildProblem,
  type GuildRequest,
  type HallView,
  placesIn,
  type TankFish,
  type TankView,
} from '@fishly/shared';
import { DECOR_PICTURE } from '../character/ModelPortraits';
import { formatWeight } from '../fishing/format';
import { sorted } from './bagList';
import { coinCount, type Kept } from './GameWindow';
import { GUILD_PROBLEMS } from './guildWords';
import {
  choicesFor,
  decorName,
  KIND_NAMES,
  lengthOf,
  metres,
  nameOfFish,
  setOut,
  swatch,
} from './hallWords';
import { coins, type ListPage, ListPanel, type Row } from './ListPanel';
import type { TabPicture } from './tabPictures';

type Tab = 'fish' | 'decorate' | 'water' | 'habitats' | 'decor' | 'doors';

const TAB_LOOKS: Record<Tab, { name: string; picture: TabPicture }> = {
  fish: { name: 'Fish', picture: 'fish' },
  decorate: { name: 'Decorate', picture: 'decorate' },
  water: { name: 'Habitat', picture: 'habitats' },
  habitats: { name: 'Habitats', picture: 'habitats' },
  decor: { name: 'Decor', picture: 'decor' },
  doors: { name: 'Doors', picture: 'doors' },
};

export interface GuildHallPanelOptions {
  rules: AquariumRules;
  request: (request: GuildRequest) => void;
  bag: () => BagView | undefined;
  /** A small picture of a decoration. */
  decor: (id: string) => Promise<ImageData>;
}

/**
 * The panel of a guild's hall: at a tank, whose each fish is, one's own to put
 * in and take out, and for officers how the tank looks; at the desk, what may
 * be bought for the guild. The room decides everything.
 */
export class GuildHallPanel extends ListPanel {
  private hall: HallView | undefined;
  /** The tank stood at, or nothing at the desk. */
  private tankId: string | undefined;
  private tab: Tab = 'fish';

  constructor(private readonly options: GuildHallPanelOptions) {
    super('guild-hall');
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
    // The tank is looked into meanwhile.
    this.size = 'half';
    this.element.dataset.mode = 'tank';
    this.tab = 'fish';
    this.show();
  }

  openDesk(): void {
    this.tankId = undefined;
    this.size = 'wide';
    this.element.dataset.mode = 'keeper';
    this.tab = 'habitats';
    this.show();
  }

  /** The hall as the room last gave it, if it is a guild's, or nothing. */
  update(hall: HallView | undefined): void {
    this.hall = hall?.guild ? hall : undefined;
    if (this.hall) this.refresh();
    else this.close();
  }

  refused(problem: GuildProblem): void {
    this.say(GUILD_PROBLEMS[problem]);
  }

  /** The tabs there are for this player: officers see how a tank looks as well, and the doors. */
  private get shownTabs(): readonly Tab[] {
    const arranges = this.hall?.guild?.may === 'arrange';
    if (this.tankId !== undefined) return arranges ? ['fish', 'decorate', 'water'] : ['fish'];
    return ['habitats', 'decor', ...(arranges ? (['doors'] as const) : [])];
  }

  protected override get kept(): Kept {
    return { tabs: this.shownTabs.length > 1, line: true };
  }

  protected override draw(): ListPage {
    const { hall } = this;
    const ofGuild = hall?.guild;
    const tank = this.options.rules.tanks.find(({ id }) => id === this.tankId);
    const view = hall?.tanks.find(({ id }) => id === this.tankId);
    const place = tank?.name ?? `Hall of ${ofGuild?.guild.name ?? 'the guild'}`;
    if (!hall || !ofGuild || (tank && !view)) {
      return { title: place, body: [this.text('That tank is not open.')] };
    }
    const { may, kept, each } = ofGuild;
    const tabs = this.shownTabs;
    if (!tabs.includes(this.tab)) this.tab = tabs[0] ?? 'fish';
    const hasTabs = tabs.length > 1;
    return {
      title: hasTabs ? TAB_LOOKS[this.tab].name : place,
      of: hasTabs ? place : undefined,
      tabs: this.turns(
        tabs.map((id) => ({ id, ...TAB_LOOKS[id] })),
        this.tab,
        (id) => {
          this.tab = id;
        },
      ),
      line:
        tank && view
          ? `${view.fish.length} of ${tank.holds} fish, up to ${metres(tank.fits)}`
          : undefined,
      purse: tank ? undefined : this.purse,
      body: tank && view ? this.tankRows(hall, ofGuild, tank, view) : this.deskRows(hall, ofGuild),
      sides: this.tab === 'decorate' ? 2 : 1,
      ...(!tank && may !== 'look' && this.tab !== 'doors' && { grid: {} }),
      hint:
        tank && this.tab === 'fish' && may !== 'look'
          ? `${kept} of your ${each} are here. They stay yours, and earn nothing here.`
          : tank
            ? undefined
            : `For ${ofGuild.guild.name}. It stays here if you leave.`,
    };
  }

  // ------------------------------------------------------------ at a tank

  private tankRows(
    hall: HallView,
    { may, kept, each }: GuildHallView,
    tank: Tank,
    view: TankView,
  ): (Row | HTMLElement)[] {
    if (this.tab === 'decorate') {
      return DECOR_KINDS.flatMap((kind) =>
        view.places[kind].map((id, place) => this.placeRow(hall, tank, kind, place, id)),
      );
    }
    if (this.tab === 'water') {
      return this.options.rules.habitats
        .filter(({ id }) => hall.habitats.includes(id))
        .map(
          (habitat): Row => ({
            picture: swatch(habitat),
            name: habitat.name,
            details: [habitat.description],
            buttons: [
              this.useButton(habitat.name, view.habitat === habitat.id, () =>
                this.options.request({ type: 'habitat', tankId: view.id, habitatId: habitat.id }),
              ),
            ],
          }),
        );
    }
    const rows: (Row | HTMLElement)[] = [this.group('In the tank')];
    if (view.fish.length === 0) rows.push(this.text('Nothing swims here yet.'));
    for (const fish of view.fish) rows.push(this.lentRow(fish, may));
    if (may === 'look') return rows;
    rows.push(this.group('Put in one of yours'));
    const bag = sorted(this.options.bag()?.fish ?? [], 'value');
    if (bag.length === 0) rows.push(this.text('No fish in your bag.'));
    const isLong = (fish: BagFish): boolean => lengthOf(fish) > tank.fits;
    const full = view.fish.length >= tank.holds || kept >= each;
    for (const fish of [...bag.filter((one) => !isLong(one)), ...bag.filter(isLong)]) {
      const name = nameOfFish(fish);
      const put = this.button('Put in', () =>
        this.options.request({ type: 'put', tankId: tank.id, itemId: fish.id }),
      );
      put.disabled = full || isLong(fish);
      put.setAttribute('aria-label', `Put ${name} in`);
      rows.push({
        key: fish.id,
        name,
        fishId: fish.fishId,
        details: [...(isLong(fish) ? ['Too long for this tank'] : []), sizeWords(fish)],
        buttons: [put],
      });
    }
    return rows;
  }

  private lentRow(fish: TankFish, may: GuildHallView['may']): Row {
    const name = nameOfFish(fish);
    const own = fish.lent?.own === true;
    const details = [
      own ? 'Yours' : `${fish.lent?.owner ?? 'A member'}'s`,
      sizeWords(fish),
      ...(fish.catcher === undefined ? [] : [`Caught by ${fish.catcher}`]),
    ];
    const row: Row = { key: fish.id, name, fishId: fish.fishId, details };
    if (!own && may !== 'arrange') return row;
    const back = this.button(own ? 'Take out' : 'Send back', () => {
      const go = (): void => this.options.request({ type: 'giveBack', itemId: fish.id });
      if (own) go();
      else this.ask(`Send the ${name} back to ${fish.lent?.owner ?? 'its owner'}?`, go);
    });
    back.setAttribute('aria-label', own ? `Take ${name} out` : `Send ${name} back`);
    return { ...row, buttons: [back] };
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

  // ------------------------------------------------------------ at the desk

  private deskRows(hall: HallView, { may, guild }: GuildHallView): (Row | HTMLElement)[] {
    const { rules, request, decor } = this.options;
    if (may === 'look') {
      return [this.text('Members set out their fish here, and buy what stands in the tanks.')];
    }
    if (this.tab === 'doors') {
      const choice = (label: string, open: boolean): HTMLButtonElement => {
        const button = this.button(label, () => request({ type: 'doors', open }));
        button.setAttribute('aria-pressed', String(open === guild.open));
        return button;
      };
      const pick = document.createElement('div');
      pick.className = 'pick';
      pick.append(choice('Everybody', true), choice('Members only', false));
      return [this.text('Who may look at this hall'), pick];
    }
    if (this.tab === 'habitats') {
      return rules.habitats.map((habitat) => this.habitatRow(hall, guild.name, habitat));
    }
    return rules.decor
      .filter(({ earn, choice }) => !earn && !choice)
      .map(({ id, name, price }): Row => {
        const has = hall.decor[id] ?? 0;
        return {
          key: id,
          cell: {
            art: id,
            draw: this.modelCell(() => decor(id), DECOR_PICTURE),
            ...this.priced(price),
            ...(has > 0 && { held: has }),
          },
          name,
          thing: { kind: 'decor', id },
          count: coinCount(price),
          details: has > 0 ? [`The guild has ${has}, ${setOut(hall, id)} set out`] : [],
          buttons: [this.buyFor(guild.name, 'decor', id, name, price)],
        };
      });
  }

  private habitatRow(hall: HallView, guild: string, habitat: TankHabitat): Row {
    const { id, name, description, price } = habitat;
    const art = { art: id, now: true, draw: (isBig: boolean) => swatch(habitat, isBig ? 2 : 1) };
    const details = [description];
    if (hall.habitats.includes(id)) {
      const cell = { ...art, foot: 'Here', own: true };
      return { key: id, name, count: 'Here', details, cell };
    }
    const buy = this.buyFor(guild, 'habitat', id, name, price);
    const cell = { ...art, ...this.priced(price) };
    return { key: id, name, count: coinCount(price), details, buttons: [buy], cell };
  }

  private buyFor(
    guild: string,
    kind: 'habitat' | 'decor',
    id: string,
    name: string,
    price: number,
  ): HTMLButtonElement {
    return this.buyButton('Buy', name, price, () =>
      this.ask(`Buy ${name} for ${guild}, with ${coins(price)} of your own?`, () =>
        this.options.request({ type: 'buyDecor', kind, id }),
      ),
    );
  }
}

const sizeWords = (fish: BagFish): string =>
  `${formatWeight(fish.grams)}   ${metres(lengthOf(fish))}`;
