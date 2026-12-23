import { type AreaId, BENCH, BOOK, FISH, RECIPES, type Recipe } from '@fishly/content';
import {
  type BagView,
  type BenchMessage,
  type BenchRequest,
  type BookRecord,
  type Deeds,
  earnProgress,
  isEarned,
  MOST_AT_ONCE,
  MOST_BAIT,
  whyNot,
} from '@fishly/shared';
import {
  BENCH_PROBLEMS,
  benchPages,
  doesWords,
  inBenchOrder,
  isAgain,
  kindWords,
  madeName,
  madeWords,
  type RecipeStand,
  type Taken,
  takenBy,
} from './benchWords';
import { smallIcon } from './cameWith';
import { earnWords } from './gear';
import { coins, ListPanel } from './ListPanel';
import { areaName } from './pouchWords';

export interface BenchPanelOptions {
  /** Asks the room, which answers and sends a new bag. */
  request: (request: BenchRequest) => void;
  level: () => number;
  book: () => Iterable<BookRecord>;
  deeds: () => Deeds;
  /** A picture of what a recipe makes, for the list. */
  picture: (recipe: Recipe) => HTMLElement | undefined;
  /** Something was made. */
  made: (recipe: Recipe) => void;
}

/** The names of the pages, short enough for a row of tabs on a phone. */
const PAGE_NAMES: Partial<Record<AreaId, string>> = {
  lanternquay: 'Quay',
  'open-sea': 'Sea',
  'coral-steps': 'Coral',
  'mistmere-fen': 'Fen',
};

/**
 * The workbench: every recipe there is, a page for each area, also those far above
 * the player's level. Nothing is decided here: `Make` asks the room, which takes the
 * parts and sends the bag back.
 */
export class BenchPanel extends ListPanel {
  private bag: BagView | undefined;
  private area: AreaId = benchPages()[0] ?? 'lanternquay';
  /** What is about to be made, and how many. */
  private making: { recipe: Recipe; times: number } | undefined;

  constructor(private readonly options: BenchPanelOptions) {
    super('bench');
  }

  protected override get page(): string {
    return this.making ? `make ${this.making.recipe.id}` : this.area;
  }

  protected override get purse(): number {
    return this.bag?.coins ?? 0;
  }

  open(): void {
    this.making = undefined;
    this.show();
  }

  update(bag: BagView): void {
    this.bag = bag;
    this.refresh();
  }

  hear(message: BenchMessage): void {
    if (message.type === 'refused') {
      this.say(BENCH_PROBLEMS[message.problem]);
      return;
    }
    const recipe = RECIPES.find(({ id }) => id === message.recipeId);
    if (!recipe) return;
    this.making = undefined;
    this.options.made(recipe);
    this.say(madeWords(recipe, message.times, message.xp));
  }

  /** Why the room would say no to so many, as far as this page can tell. */
  private problemOf(recipe: Recipe, times: number, bag: BagView) {
    const { book, deeds, level } = this.options;
    return whyNot(
      recipe,
      times,
      {
        level: level(),
        coins: bag.coins,
        pouch: new Map(Object.entries(bag.pouch)),
        fish: bag.fish,
        owns: (kind, id) =>
          (
            ({
              rod: bag.rods,
              charm: bag.charms,
              bobber: bag.bobbers,
              trap: bag.traps,
              net: bag.nets,
              key: bag.keys,
            }) as Partial<Record<typeof kind, readonly string[]>>
          )[kind]?.includes(id) ?? false,
        roomFor: (kind, id) =>
          kind === 'bait'
            ? MOST_BAIT - (bag.baits.find((one) => one.id === id)?.count ?? 0)
            : Number.POSITIVE_INFINITY,
        hasDone: (needs) => isEarned(needs, { fish: FISH, book: BOOK }, book(), deeds()),
      },
      BENCH,
    );
  }

  private standOf(recipe: Recipe, bag: BagView): RecipeStand {
    switch (this.problemOf(recipe, 1, bag)) {
      case undefined:
        return 'ready';
      case 'owned':
        return 'made';
      case 'level':
        return 'level';
      default:
        return 'open';
    }
  }

  protected override draw(): void {
    const { bag, making } = this;
    if (!bag) {
      this.panel.append(this.heading('Workbench'), this.text('Not connected to the game server.'));
      this.panel.append(this.actions(this.button('Close', () => this.close())));
      return;
    }
    if (making) {
      this.drawMaking(making, bag);
      return;
    }
    this.panel.append(this.heading('Workbench'), this.text(coins(bag.coins), 'summary'));
    const pages = benchPages();
    const names = Object.fromEntries(
      pages.map((id) => [id, PAGE_NAMES[id] ?? areaName(id)]),
    ) as Record<AreaId, string>;
    this.panel.append(
      this.tabs(pages, names, this.area, (id) => {
        this.area = id;
      }),
    );
    const list = this.listBox();
    const recipes = RECIPES.filter(({ area }) => area === this.area);
    const inOrder = inBenchOrder(recipes, (recipe) => this.standOf(recipe, bag));
    list.append(...inOrder.map((recipe) => this.recipeRow(recipe, bag)));
    this.panel.append(list);
    if (this.note) this.panel.append(this.text(this.note, 'warning'));
    else this.panel.append(this.text('Parts come up beside the fish you land.', 'hint'));
    this.panel.append(this.actions(this.button('Close', () => this.close())));
  }

  private recipeRow(recipe: Recipe, bag: BagView): HTMLElement {
    const stand = this.standOf(recipe, bag);
    const name = `${madeName(recipe)}   ${kindWords(recipe)}`;
    const does = doesWords(recipe, bag).filter(Boolean);
    const picture = this.options.picture(recipe);
    if (stand === 'made') return this.lockedRow(picture, name, [...does, 'Yours']);
    const row =
      stand === 'level'
        ? this.lockedRow(picture, name, [`Opens at level ${recipe.level}`, ...does])
        : this.row(picture, name, does);
    const words = row.querySelector('.words');
    words?.append(...takenBy(recipe, 1, bag).map((one) => this.takenLine(one)));
    if (recipe.coins > 0) words?.append(this.text(coins(recipe.coins), 'detail'));
    if (recipe.needs) words?.append(this.needsLine(recipe.needs));

    const followed = bag.recipe === recipe.id;
    const follow = this.button(followed ? 'Unfollow' : 'Follow', () =>
      this.options.request({ type: 'follow', recipeId: followed ? null : recipe.id }),
    );
    follow.setAttribute('aria-pressed', String(followed));
    follow.setAttribute('aria-label', `${followed ? 'Stop following' : 'Follow'} ${name}`);
    const buttons = document.createElement('div');
    buttons.className = 'packs';
    if (stand !== 'level') {
      const make = this.button('Make', () => {
        this.making = { recipe, times: 1 };
        this.note = '';
        this.render();
      });
      make.classList.add('go');
      make.disabled = stand !== 'ready';
      make.setAttribute('aria-label', `Make ${name}`);
      buttons.append(make);
    }
    buttons.append(follow);
    row.append(buttons);
    return row;
  }

  /** Such as "Sea Oak 5/8, sure within 12", with the part's picture. */
  private takenLine({ id, name, have, need, hint }: Taken): HTMLElement {
    const line = this.text(
      `${name} ${have.toLocaleString('en-GB')}/${need}${hint ? `, ${hint}` : ''}`,
      have < need ? 'taken short' : 'taken',
    );
    const icon = id === undefined ? undefined : smallIcon(id, 1.5);
    if (icon) line.prepend(icon);
    return line;
  }

  private needsLine(needs: NonNullable<Recipe['needs']>): HTMLElement {
    const { have, need } = earnProgress(
      needs,
      { fish: FISH, book: BOOK },
      this.options.book(),
      this.options.deeds(),
    );
    const words = `First: ${earnWords(needs)}`;
    if (have >= need) return this.text(`${words}. Done`, 'taken');
    return this.text(need > 1 ? `${words}: ${have} of ${need}` : words, 'taken short');
  }

  /** One question before anything goes: what it takes, and for some things how many. */
  private drawMaking(making: { recipe: Recipe; times: number }, bag: BagView): void {
    const { recipe, times } = making;
    this.panel.append(this.heading(`Make ${madeName(recipe, times)}?`));
    const list = this.listBox();
    list.append(...takenBy(recipe, times, bag).map((one) => this.takenLine(one)));
    if (recipe.coins > 0) list.append(this.text(coins(recipe.coins * times)));
    if (recipe.xp) list.append(this.text(`+${recipe.xp.toLocaleString('en-GB')} XP`, 'detail'));
    this.panel.append(list);
    if (isAgain(recipe)) this.panel.append(this.timesStepper(making, bag));
    if (this.note) this.panel.append(this.text(this.note, 'warning'));
    const no = this.button('Not now', () => {
      this.making = undefined;
      this.note = '';
      this.render();
    });
    const go = this.button('Make', () => {
      this.options.request({ type: 'make', recipeId: recipe.id, times });
    });
    go.classList.add('go');
    go.disabled = this.problemOf(recipe, times, bag) !== undefined;
    this.panel.append(this.actions(no, go));
  }

  private timesStepper(making: { recipe: Recipe; times: number }, bag: BagView): HTMLElement {
    const step = (by: 1 | -1, words: string): HTMLButtonElement => {
      const button = this.button(by < 0 ? '<' : '>', () => {
        making.times += by;
        this.render();
      });
      const next = making.times + by;
      button.disabled =
        next < 1 ||
        next > MOST_AT_ONCE ||
        (by > 0 && this.problemOf(making.recipe, next, bag) !== undefined);
      button.setAttribute('aria-label', words);
      return button;
    };
    const box = document.createElement('div');
    box.className = 'stepper';
    const words = this.text(`${making.times} time${making.times === 1 ? '' : 's'}`);
    words.setAttribute('aria-live', 'polite');
    box.append(step(-1, 'One fewer'), words, step(1, 'One more'));
    return box;
  }
}
