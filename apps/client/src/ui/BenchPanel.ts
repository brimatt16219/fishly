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
import { areaPicture } from './areaPictures';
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
import { coinCount, type Kept, type TabLook } from './GameWindow';
import { earnWords } from './gear';
import { type Detail, type ListPage, ListPanel, type Row } from './ListPanel';
import { areaName } from './pouchWords';

export interface BenchPanelOptions {
  /** Asks the room, which answers and sends a new bag. */
  request: (request: BenchRequest) => void;
  level: () => number;
  book: () => Iterable<BookRecord>;
  deeds: () => Deeds;
  /** A picture of what a recipe makes, for its cell or, larger, for the place beside the cells. */
  picture: (recipe: Recipe, isBig: boolean) => HTMLElement | undefined;
  /** Something was made. */
  made: (recipe: Recipe) => void;
}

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
    super('bench', 'wide');
  }

  protected override get page(): string {
    return this.making ? `make ${this.making.recipe.id}` : this.area;
  }

  protected override get purse(): number {
    return this.bag?.coins ?? 0;
  }

  open(): void {
    this.making = undefined;
    this.chooseNoCell(this.area);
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

  protected override get kept(): Kept {
    return { tabs: true, line: true };
  }

  protected override draw(): ListPage {
    const { bag, making } = this;
    if (!bag) {
      return { title: 'Workbench', body: [this.text('Not connected to the game server.')] };
    }
    const looks = benchPages().map(
      (id): TabLook<AreaId> => ({ id, name: areaName(id), picture: areaPicture(id) }),
    );
    const tabs = this.turns(looks, this.area, (id) => {
      this.area = id;
      this.making = undefined;
    });
    if (making) return { ...this.drawMaking(making, bag), tabs };
    const recipes = RECIPES.filter(({ area }) => area === this.area);
    const inOrder = inBenchOrder(recipes, (recipe) => this.standOf(recipe, bag));
    return {
      title: areaName(this.area),
      of: 'Workbench',
      tabs,
      purse: bag.coins,
      sides: 2,
      grid: {},
      body: inOrder.map((recipe) => this.recipeRow(recipe, bag)),
      hint: 'Parts come up beside the fish you land.',
    };
  }

  private recipeRow(recipe: Recipe, bag: BagView): Row {
    const stand = this.standOf(recipe, bag);
    const name = madeName(recipe);
    const does = doesWords(recipe, bag).filter(Boolean);
    const kind = kindWords(recipe);
    const { kind: makes, id } = recipe.makes;
    const base = { key: recipe.id, name, thing: { kind: makes, id } };
    const art = {
      art: recipe.id,
      draw: (isBig: boolean) => this.options.picture(recipe, isBig),
    };
    if (stand === 'made') {
      const cell = { ...art, foot: 'Yours', own: true };
      return { ...base, count: 'Yours', details: [kind, ...does], cell };
    }
    const followed = bag.recipe === recipe.id;
    const turn = (): void =>
      this.options.request({ type: 'follow', recipeId: followed ? null : recipe.id });
    const follow = this.button(followed ? 'Unfollow' : 'Follow', turn);
    follow.setAttribute('aria-pressed', String(followed));
    follow.setAttribute('aria-label', `${followed ? 'Stop following' : 'Follow'} ${name}`);
    const make = this.goButton('Make', () => {
      this.making = { recipe, times: 1 };
      this.note = '';
      this.fromTop();
      this.render();
    });
    make.disabled = stand !== 'ready';
    make.setAttribute('aria-label', `Make ${name}`);
    const taken = takenBy(recipe, 1, bag);
    const ready = taken.filter(({ have, need }) => have >= need).length;
    return {
      ...base,
      cell: {
        ...art,
        // How much of what it takes is there, in kinds of things.
        foot:
          stand === 'level'
            ? `Lv ${recipe.level}`
            : stand === 'ready'
              ? 'Ready'
              : ready < taken.length
                ? `${ready}/${taken.length}`
                : 'To do',
        own: stand === 'ready',
        quick: { picture: followed ? 'flag' : 'flag-off', press: turn },
        said: followed ? ['followed'] : [],
      },
      count: recipe.coins > 0 ? coinCount(recipe.coins) : undefined,
      details: [
        ...(stand === 'level'
          ? [{ words: `Opens at level ${recipe.level}`, as: 'todo' } as const]
          : []),
        ...taken.map((one) => this.takenLine(one)),
        ...(recipe.needs ? [this.needsLine(recipe.needs)] : []),
        kind,
        ...does,
      ],
      buttons: [make, follow],
      locked: stand === 'level',
    };
  }

  /** Such as "Sea Oak 5/8, sure within 12", with the part's picture. */
  private takenLine({ id, name, have, need, hint }: Taken): Detail {
    return {
      words: `${name} ${have.toLocaleString('en-GB')}/${need}${hint ? `, ${hint}` : ''}`,
      as: have < need ? 'taken short' : 'taken',
      picture: id === undefined ? undefined : smallIcon(id, 1.5),
    };
  }

  private needsLine(needs: NonNullable<Recipe['needs']>): Detail {
    const { have, need } = earnProgress(
      needs,
      { fish: FISH, book: BOOK },
      this.options.book(),
      this.options.deeds(),
    );
    const words = `First: ${earnWords(needs)}`;
    if (have >= need) return { words: `${words}. Done`, as: 'taken' };
    return { words: need > 1 ? `${words}: ${have} of ${need}` : words, as: 'taken short' };
  }

  /** One question before anything goes: what it takes, and for some things how many. */
  private drawMaking(making: { recipe: Recipe; times: number }, bag: BagView): ListPage {
    const { recipe, times } = making;
    const body: HTMLElement[] = takenBy(recipe, times, bag).map((one) => {
      const { words, as, picture } = this.takenLine(one);
      const line = this.text(words, as);
      if (picture) line.prepend(picture);
      return line;
    });
    if (recipe.coins > 0) body.push(coinCount(recipe.coins * times));
    if (recipe.xp) body.push(this.text(`+${recipe.xp.toLocaleString('en-GB')} XP`, 'label'));
    if (isAgain(recipe)) body.push(this.timesStepper(making, bag));
    const no = this.button('Not now', () => {
      this.making = undefined;
      this.note = '';
      this.render();
    });
    const go = this.goButton('Make', () => {
      this.options.request({ type: 'make', recipeId: recipe.id, times });
    });
    go.disabled = this.problemOf(recipe, times, bag) !== undefined;
    return {
      title: `Make ${madeName(recipe, times)}?`,
      purse: bag.coins,
      body,
      foot: [no, go],
    };
  }

  private timesStepper(making: { recipe: Recipe; times: number }, bag: BagView): HTMLElement {
    const can = (times: number): boolean => times >= 1 && times <= MOST_AT_ONCE;
    const next = making.times + 1;
    return this.stepper(
      `${making.times} time${making.times === 1 ? '' : 's'}`,
      { before: 'One fewer', after: 'One more' },
      (by) => {
        making.times += by;
        this.render();
      },
      {
        before: can(making.times - 1),
        after: can(next) && this.problemOf(making.recipe, next, bag) === undefined,
      },
    );
  }
}
