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
import { coins, ListPanel } from './ListPanel';
import { rateRow } from './rarity';

type Tab = 'fish' | 'decorate' | 'water' | 'habitats' | 'decor' | 'doors';

const TAB_NAMES: Record<Tab, string> = {
  fish: 'Fish',
  decorate: 'Decorate',
  water: 'Habitat',
  habitats: 'Habitats',
  decor: 'Decor',
  doors: 'Doors',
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
    this.element.dataset.mode = 'tank';
    this.tab = 'fish';
    this.show();
  }

  openDesk(): void {
    this.tankId = undefined;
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

  protected override draw(): void {
    const { hall } = this;
    const ofGuild = hall?.guild;
    const tank = this.options.rules.tanks.find(({ id }) => id === this.tankId);
    const view = hall?.tanks.find(({ id }) => id === this.tankId);
    this.panel.append(this.heading(tank?.name ?? `Hall of ${ofGuild?.guild.name ?? 'the guild'}`));
    const done = this.actions(this.button('Close', () => this.close()));
    if (!hall || !ofGuild || (tank && !view)) {
      this.panel.append(this.text('That tank is not open.'), done);
      return;
    }
    const { may, kept, each } = ofGuild;
    this.panel.append(
      this.text(
        tank && view
          ? `${view.fish.length} of ${tank.holds} fish, up to ${metres(tank.fits)}`
          : coins(this.purse),
        'summary',
      ),
    );
    const tabs: Tab[] = tank
      ? may === 'arrange'
        ? ['fish', 'decorate', 'water']
        : ['fish']
      : ['habitats', 'decor', ...(may === 'arrange' ? (['doors'] as const) : [])];
    if (!tabs.includes(this.tab)) this.tab = tabs[0] ?? 'fish';
    if (tabs.length > 1) {
      this.panel.append(
        this.tabs(tabs, TAB_NAMES, this.tab, (tab) => {
          this.tab = tab;
        }),
      );
    }
    if (this.asking) {
      this.drawAsking(this.asking);
      return;
    }
    const list = this.listBox();
    if (tank && view) list.append(...this.tankRows(hall, ofGuild, tank, view));
    else list.append(...this.deskRows(hall, ofGuild));
    this.panel.append(list);
    if (this.note) this.panel.append(this.text(this.note, 'warning'));
    else if (tank && this.tab === 'fish' && may !== 'look') {
      this.panel.append(
        this.text(
          `${kept} of your ${each} are here. They stay yours, and earn nothing here.`,
          'hint',
        ),
      );
    }
    this.panel.append(done);
  }

  // ------------------------------------------------------------ at a tank

  private tankRows(
    hall: HallView,
    { may, kept, each }: GuildHallView,
    tank: Tank,
    view: TankView,
  ): HTMLElement[] {
    if (this.tab === 'decorate') {
      return DECOR_KINDS.flatMap((kind) =>
        view.places[kind].map((id, place) => this.placeRow(hall, tank, kind, place, id)),
      );
    }
    if (this.tab === 'water') {
      return this.options.rules.habitats
        .filter(({ id }) => hall.habitats.includes(id))
        .map((habitat) =>
          this.row(
            swatch(habitat),
            habitat.name,
            [habitat.description],
            this.useButton(habitat.name, view.habitat === habitat.id, () =>
              this.options.request({ type: 'habitat', tankId: view.id, habitatId: habitat.id }),
            ),
          ),
        );
    }
    const rows: HTMLElement[] = [this.text('In the tank', 'label')];
    if (view.fish.length === 0) rows.push(this.text('Nothing swims here yet.'));
    for (const fish of view.fish) rows.push(this.lentRow(fish, may));
    if (may === 'look') return rows;
    rows.push(this.text('Put in one of yours', 'label'));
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
      const long = isLong(fish) ? ', too long for this tank' : '';
      rows.push(
        rateRow(this.row(undefined, name, [`${sizeWords(fish)}${long}`], put), fish.fishId),
      );
    }
    return rows;
  }

  private lentRow(fish: TankFish, may: GuildHallView['may']): HTMLElement {
    const name = nameOfFish(fish);
    const own = fish.lent?.own === true;
    const lines = [
      own ? 'Yours' : `${fish.lent?.owner ?? 'A member'}'s`,
      sizeWords(fish),
      ...(fish.catcher === undefined ? [] : [`Caught by ${fish.catcher}`]),
    ];
    if (!own && may !== 'arrange') return rateRow(this.row(undefined, name, lines), fish.fishId);
    const back = this.button(own ? 'Take out' : 'Send back', () => {
      const go = (): void => this.options.request({ type: 'giveBack', itemId: fish.id });
      if (own) go();
      else this.ask(`Send the ${name} back to ${fish.lent?.owner ?? 'its owner'}?`, go);
    });
    back.setAttribute('aria-label', own ? `Take ${name} out` : `Send ${name} back`);
    return this.row(undefined, name, lines, back);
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

  // ------------------------------------------------------------ at the desk

  private deskRows(hall: HallView, { may, guild }: GuildHallView): HTMLElement[] {
    const { rules, request, decor } = this.options;
    if (may === 'look') {
      return [this.text('Members set out their fish here, and buy what stands in the tanks.')];
    }
    if (this.tab === 'doors') {
      const choice = (label: string, open: boolean): HTMLButtonElement => {
        const button = this.button(label, () => request({ type: 'doors', open }));
        button.setAttribute('aria-pressed', String(open === guild.open));
        if (open === guild.open) button.className = 'go';
        return button;
      };
      return [
        this.text('Who may look at this hall'),
        this.actions(choice('Everybody', true), choice('Members only', false)),
      ];
    }
    const note = this.text(`For ${guild.name}. It stays here if you leave.`, 'hint');
    if (this.tab === 'habitats') {
      return [note, ...rules.habitats.map((habitat) => this.habitatRow(hall, guild.name, habitat))];
    }
    return [
      note,
      ...rules.decor
        .filter(({ earn }) => !earn)
        .map(({ id, name, price }) => {
          const has = hall.decor[id] ?? 0;
          return this.row(
            this.modelPicture(decor(id), DECOR_PICTURE),
            `${name}   ${coins(price)}`,
            has > 0 ? [`The guild has ${has}, ${setOut(hall, id)} set out`] : [],
            this.buyFor(guild.name, 'decor', id, name, price),
          );
        }),
    ];
  }

  private habitatRow(hall: HallView, guild: string, habitat: TankHabitat): HTMLElement {
    const { id, name, description, price } = habitat;
    if (hall.habitats.includes(id)) {
      return this.lockedRow(swatch(habitat), name, [description, 'The guild has it']);
    }
    return this.row(
      swatch(habitat),
      `${name}   ${coins(price)}`,
      [description],
      this.buyFor(guild, 'habitat', id, name, price),
    );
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
