import {
  AQUARIUM,
  BAITS,
  BIRD,
  BOATS,
  BOBBERS,
  CANDLEMOUTH_RULES,
  CHARMS,
  CREW_RULES,
  DAILY,
  DRAUGHTS,
  DREAMS,
  DRINKS,
  DUSKQUILL_RULES,
  ENOUGH,
  FESTIVALS,
  FIRSTS,
  FISH,
  GLIDER_STYLES,
  GLIDES,
  GRAB,
  HAGGLE,
  HALF_PINT,
  LATE,
  LOOKS,
  MARKET,
  NAMELESS_CARDS,
  ONCE_GIFTS,
  PARTS,
  PETS,
  PUZZLES,
  QUESTS,
  RAFTMARKET,
  REQUESTS,
  ROD_JOBS,
  RODS,
  ROOT_WINDOW,
  SEA,
  SEA_MAP,
  SHOPS,
  SHRINE,
  TOGETHER,
  TOPICS,
  TOWNSFOLK,
  TOYS,
  VARIANTS,
  WEATHER,
  WEIGHHOUSE,
} from '@fishly/content';
import {
  beginLesson,
  type DraughtsView,
  type LessonKind,
  type Mood,
  type PetView,
  WalkMap,
} from '@fishly/shared';
import { keyWords } from '../access/keyWords';
import { IndexPanel } from '../asks/IndexPanel';
import { WindowPanel } from '../asks/WindowPanel';
import { LampPanel } from '../candle/LampPanel';
import { STANDING } from '../character/LookPortraits';
import { BedPanel } from '../cinderbloom/BedPanel';
import { NowPanel, thisWeek } from '../comforts/NowPanel';
import { NotePanel } from '../desk/NotePanel';
import { WordPanel } from '../desk/WordPanel';
import { DraughtsPanel } from '../draughts/DraughtsPanel';
import { TodayPanel } from '../festival/TodayPanel';
import { SMALL } from '../fish/FishPortraits';
import { KilnPanel } from '../glasswrack/KilnPanel';
import { GlidePanel } from '../glide/GlidePanel';
import { PintPanel } from '../halfPint/PintPanel';
import { Furnish } from '../hall/Furnish';
import { Bindings } from '../input/bindings';
import { KitPanel } from '../kit/KitPanel';
import { CrewPanel } from '../lashings/CrewPanel';
import { type Ended, GrabPanel } from '../lashings/GrabPanel';
import { HagglePanel } from '../lashings/HagglePanel';
import { MapTable } from '../lashings/MapTable';
import { MoonPanel, TollPanel } from '../late/panels';
import { newLate } from '../late/state';
import { MapSide } from '../map/MapSide';
import { PasswordPanel } from '../market/PasswordPanel';
import { StallPanel } from '../market/StallPanel';
import { accountApi, type CharacterView } from '../online/account';
import { PicturePanel, type Taken } from '../photo/PicturePanel';
import { QuestLog } from '../quests/QuestLog';
import { SwapPanel } from '../raft/SwapPanel';
import { PLACES } from '../scene/places';
import { SchoolPanel } from '../school/SchoolPanel';
import { OwnStallPanel } from '../stalls/OwnStallPanel';
import { AlmanacPanel } from '../tackle/AlmanacPanel';
import { TackleDesk } from '../tackle/TackleDesk';
import { TogetherPanel } from '../together/TogetherPanel';
import { ToysPanel } from '../toys/ToysPanel';
import { TrapBook } from '../traps/TrapBook';
import { AltarPanel } from '../ui/AltarPanel';
import { BagPanel } from '../ui/BagPanel';
import { BenchPanel } from '../ui/BenchPanel';
import { BirdPanel } from '../ui/BirdPanel';
import { BoardPanel } from '../ui/BoardPanel';
import { BookPanel } from '../ui/BookPanel';
import { CharacterList } from '../ui/CharacterList';
import { GuildHallPanel } from '../ui/GuildHallPanel';
import { GuildPanel } from '../ui/GuildPanel';
import { GEAR_COLORS, gearIcon } from '../ui/gearIcons';
import { HallPanel } from '../ui/HallPanel';
import { HaulPanel } from '../ui/HaulPanel';
import { KeysPanel } from '../ui/KeysPanel';
import { ListPanel, pictureScale } from '../ui/ListPanel';
import { LookMaker } from '../ui/LookMaker';
import { NoticePanel } from '../ui/NoticePanel';
import { PeoplePanel } from '../ui/PeoplePanel';
import { PetPanel } from '../ui/PetPanel';
import { peopleTabs } from '../ui/peopleTabs';
import { paint } from '../ui/pixelArt';
import { QuestPanel } from '../ui/QuestPanel';
import { SettingsPanel } from '../ui/SettingsPanel';
import { ShrinePanel } from '../ui/ShrinePanel';
import { DEFAULT_SETTINGS } from '../ui/settings';
import { TradePanel } from '../ui/TradePanel';
import { VisitPanel } from '../ui/VisitPanel';
import { WhisperPanel } from '../ui/WhisperPanel';
import { CardPanel, TellingPanel } from '../unlanded/panels';
import { HandsPanel } from '../works/HandsPanel';
import { ScalesPanel } from '../works/ScalesPanel';
import { newWorks } from '../works/state';
import { guildCards, LONG_NAME, type MadeUp } from './players';
import { makePost } from './post';

/** One window as a player can open it. `page.ts` goes through its tabs from there. */
export interface Opening {
  name: string;
  open: () => void;
  /** Buttons that lead to a page behind the first one, by how their words begin. */
  presses?: readonly string[];
}

const nothing = (): void => undefined;

/** Where the game would draw a model: an oval of the same size. */
function oval(width: number, height: number): Promise<ImageData> {
  const image = new ImageData(width, height);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const [u, v] = [(x + 0.5) / width - 0.5, (y + 0.5) / height - 0.5];
      if (u * u * 5 + v * v * 8 > 1) continue;
      image.data.set(v < 0 ? [143, 191, 214, 255] : [79, 132, 168, 255], (y * width + x) * 4);
    }
  }
  return Promise.resolve(image);
}

function canvasOf(width: number, height: number, scale: number): HTMLElement {
  const canvas = document.createElement('canvas');
  canvas.className = 'picture';
  canvas.width = width;
  canvas.height = height;
  canvas.style.width = `${width * scale}px`;
  canvas.style.height = `${height * scale}px`;
  void oval(width, height).then((image) => canvas.getContext('2d')?.putImageData(image, 0, 0));
  return canvas;
}

const fishPicture = (): HTMLElement => canvasOf(SMALL.shown.width, SMALL.shown.height, 1);

function stuffPicture(id: string): HTMLElement | undefined {
  const sprite = gearIcon(id);
  if (!sprite) return undefined;
  const canvas = document.createElement('canvas');
  canvas.className = 'picture';
  const ratio = window.devicePixelRatio;
  paint(canvas, sprite, GEAR_COLORS, Math.max(1, Math.round(3 * ratio)), ratio);
  return canvas;
}

/** The windows that can be told something, by the element each is in. */
export const speakers = new WeakMap<HTMLElement, { say: (words: string) => void }>();

/** Every window of the game, filled for one made-up player. */
export function makeWindows(player: MadeUp): Opening[] {
  const { bag, book, level } = player;
  const isFull = level > 1;
  const kept = { read: () => null, write: nothing };
  const add = <T extends { element: HTMLElement }>(panel: T): T => {
    document.body.append(panel.element);
    if (panel instanceof ListPanel) speakers.set(panel.element, panel);
    return panel;
  };
  const deeds = () => ({ level, chests: 3, quests: [] });
  const traps = new TrapBook({ now: () => Date.now(), kept });
  traps.hear(player.traps);
  const log = new QuestLog({
    quests: QUESTS,
    puzzles: PUZZLES,
    requests: REQUESTS,
    people: TOWNSFOLK.people,
    carried: () => bag.fish,
    standing: () => ({ level, visited: player.landed, rods: bag.rods }),
    kept,
    now: () => Date.now(),
  });
  log.set(player.quests);
  // A beginner who has met everybody: the book lists all that is still closed to them.
  if (!isFull) for (const { id } of TOWNSFOLK.people) log.greeted(id);
  const [card, otherCard] = guildCards;
  const longestFish = [...FISH].sort((a, b) => b.name.length - a.name.length)[0];
  const privacy = {
    asks: 'anyone',
    trades: 'anyone',
    guilds: 'friends',
    joins: 'friends',
    boat: 'friends',
    online: true,
    boards: true,
    pennants: true,
  } as const;
  const crowd = isFull
    ? Array.from({ length: 14 }, (_, i) => ({
        id: `p${i}`,
        name: i % 3 === 0 ? LONG_NAME : `Bo${i}`,
        away: i,
      }))
    : [];

  // ------------------------------------------------------ the bag, the book, the quests

  const tackle = new TackleDesk({
    ask: nothing,
    level: () => level,
    say: nothing,
    note: nothing,
    sound: nothing,
    changed: nothing,
    read: () => 'rare',
    write: nothing,
  });
  // All three jobs of one rod done, one drawer full, and two marks on the chart.
  const [ownRod = ''] = bag.rods;
  const longestOf = (all: readonly { id: string; name: string }[]): { id: string } =>
    [...all].sort((a, b) => b.name.length - a.name.length)[0] ?? { id: '' };
  const goals = ROD_JOBS[ownRod]?.map(({ goal }) => goal) ?? [];
  const drawer = {
    rod: longestOf(RODS).id,
    bait: longestOf(BAITS).id,
    bobber: longestOf(BOBBERS).id,
    charms: CHARMS.slice(0, 4).map(({ id }) => id),
  };
  if (isFull) {
    tackle.view = {
      drawers: [drawer, null, drawer],
      marks: [
        { picture: 'fish', x: 0, z: 120 },
        { picture: 'heart', x: 200, z: -90 },
      ],
      jobs: { [ownRod]: { counts: [goals[0] ?? 0, goals[1] ?? 0, goals[2] ?? 0], gilded: true } },
      lent: 'whole-chord-rod',
    };
  }
  const almanac = add(
    new AlmanacPanel({
      level: () => level,
      sky: () => ({
        hour: 7,
        weather: 'stars',
        forecast: ['fog', 'rainbow', 'storm'],
        season: 'autumn',
        seasonMinutes: 1_290,
      }),
      bell: () => tackle.bell,
      setBell: nothing,
    }),
  );
  const bagPanel = add(
    new BagPanel({
      request: nothing,
      show: nothing,
      bucket: { of: (_, carried) => carried.slice(0, level % 2 ? 3 : 2), throwIn: nothing },
      equip: nothing,
      // The one that eats, for it has the most to say of itself and two buttons.
      rodInUse: () => bag.rods.find((id) => id === 'reefheart-rod') ?? bag.rods[0],
      tackle: { desk: tackle, almanac: nothing },
      rodKept: () => ({ hearts: 2, falls: 1, meals: 4, turns: 2 }),
      feedRod: () => {},
      level: () => level,
      book: () => book,
      draws: () => ({
        book,
        dark: { lugworm: { lanternquay: ['fish', 'fry', 'fry'], 'coral-steps': ['ribbon'] } },
        area: 'lanternquay',
      }),
      fish: (_species, _variant, isBig) =>
        isBig ? oval(128, 80) : oval(SMALL.shown.width, SMALL.shown.height),
      rod: () => oval(40, 40),
      bobber: () => oval(24, 24),
      kit: { words: () => 'Clothes that help: 2 of 2. A second rod, and sails', open: nothing },
      traps,
      askTrap: nothing,
      askNet: nothing,
      trapsNear: () => traps.all.slice(0, 2),
      trap: () => oval(28, 28),
      boat: () => oval(40, 40),
      callBoat: nothing,
      boatOut: () => bag.boats[0],
      deeds,
      quests: { canLead: () => true, lead: nothing },
      sort: 'newest',
      sorted: nothing,
      weather: {
        sells: () => ['quilted-coat', 'oilskin'],
        buy: nothing,
        worn: () => null,
        wear: nothing,
        picture: () => oval(24, 40),
      },
    }),
  );
  bagPanel.update(bag);

  const bookPanel = add(
    new BookPanel({
      refresh: nothing,
      wear: nothing,
      portrait: () => oval(128, 80),
      records: nothing,
      biting: nothing,
      fullest: nothing,
      bosses: () => player.bosses,
      firsts: () => new Map(FIRSTS.map(({ id }, i) => [id, i % 3 === 0 ? 0 : 20_800 - i])),
      partsHeld: () => 12,
      rods: () => ({
        owned: RODS.filter((_, i) => i % 2 === 0).map(({ id }) => id),
        landedWith: Object.fromEntries(
          RODS.filter((_, i) => i % 4 === 0).map(({ id }) => [
            id,
            { landed: 21_800, special: 312, grams: 184_500, fishId: FISH[0]?.id ?? '' },
          ]),
        ),
      }),
      rodPicture: () => canvasOf(40, 40, 2),
    }),
  );
  bookPanel.update({
    entries: book,
    numbers: {
      lost: 12_345,
      cleanRun: 207,
      places: 61,
      quests: 214,
      chests: 88,
      bossWins: 45,
      firsts: 99,
    },
  } as unknown as Parameters<BookPanel['update']>[0]);

  const post = makePost(isFull, { level, coins: bag.coins, name: LONG_NAME, picture: fishPicture });
  const questPanel = add(
    new QuestPanel({
      whatNow: nothing,
      jobs: (dropping) => post.rows(dropping),
      dropJob: nothing,
      log,
      people: TOWNSFOLK.people,
      prizeThing: () => undefined,
      prizePicture: () => canvasOf(24, 24, 1),
      face: () => canvasOf(32, 32, pictureScale()),
      picture: () => canvasOf(SMALL.shown.width, SMALL.shown.height, pictureScale()),
      coins: () => bag.coins,
      guided: () => !isFull,
      landed: () => player.landed,
      progress: (earn) => ({ have: isFull && earn.by === 'level' ? 9_999 : 3, need: 40 }),
      title: () => undefined,
      wear: nothing,
      followed: nothing,
      giveUp: nothing,
      level: () => level,
      rods: () => bag.rods,
      askWeek: nothing,
    }),
  );
  questPanel.hearWeek({ type: 'week', view: player.week } as Parameters<QuestPanel['hearWeek']>[0]);

  add(post.post);
  add(post.jobs);

  // ------------------------------------------------------------------- the halls

  const hallPanel = add(
    new HallPanel({
      rules: AQUARIUM,
      request: nothing,
      bag: () => bag,
      level: () => level,
      book: () => book,
      deeds,
      decor: () => oval(28, 28),
      piece: () => oval(28, 28),
      room: () => AQUARIUM.rooms[0]?.id,
      isDone: () => isFull,
      furnish: nothing,
    }),
  );
  hallPanel.update(player.hall);
  const furnish = add(
    new Furnish(
      {
        rules: AQUARIUM,
        request: nothing,
        player: () => ({ x: 3, z: 1, facing: 0 }),
        people: () => [],
        floorAt: () => undefined,
        axes: () => ({ up: { x: 0, z: -1 }, right: { x: 1, z: 0 } }),
        show: nothing,
      },
      document.createElement('canvas'),
    ),
  );
  furnish.update(player.hall);
  const guildHall = add(
    new GuildHallPanel({
      rules: AQUARIUM,
      request: nothing,
      bag: () => bag,
      decor: () => oval(28, 28),
    }),
  );
  const { name, tag, crest } = card;
  guildHall.update({
    ...player.hall,
    mine: false,
    guild: { guild: { name, tag, crest, open: true }, may: 'arrange', kept: 3, each: 5 },
  });
  const visits = add(new VisitPanel(AQUARIUM, nothing));
  const halls = isFull
    ? Array.from({ length: 12 }, (_, i) => ({
        ref: `h${i}`,
        owner: i % 2 ? LONG_NAME : 'Bo',
        fish: 123,
        here: i % 3 === 0,
        ...(i % 4 === 0 && { guild: { tag, crest } }),
      }))
    : [];

  // --------------------------------------------------------------------- people

  const tabs = () =>
    peopleTabs({
      rank: player.guild?.rank,
      friendAsks: people.waiting,
      guildAsks: guild.asks,
      gifts: guild.gives,
    });
  const people: PeoplePanel = add(
    new PeoplePanel({
      request: nothing,
      gift: nothing,
      here: () => [...crowd],
      acts: () => [
        { label: 'Ask to be friends', press: nothing },
        { label: 'Ask to trade', why: 'They are too far away', press: nothing },
        { label: 'Invite to the guild', press: nothing },
        { label: 'Mute', press: nothing },
        { label: 'Block', sure: 'Block them?', press: nothing },
      ],
      finding: () => undefined,
      find: nothing,
      tabs: () => tabs(),
      guild: nothing,
      askPast: () => queueMicrotask(() => people.showPast(pastTrades)),
      reportTrade: nothing,
    }),
  );
  const told = {
    fish: bag.fish.slice(0, 3),
    things: bag.baits.slice(0, 2).map(({ id }) => ({ kind: 'bait' as const, id, count: 120 })),
  };
  const pastTrades = isFull
    ? Array.from({ length: 5 }, (_, i) => ({
        id: `t${i}`,
        at: Date.now() - i * 90_000_000,
        ...(i !== 2 && { name: LONG_NAME }),
        gave: told,
        got: told,
      }))
    : [];
  people.update({
    type: 'people',
    friends: crowd.slice(0, 9).map(({ id, name }, i) => ({
      id: `friend-${id}`,
      name,
      where: (['here', 'elsewhere', 'away'] as const)[i % 3] ?? 'away',
      joins: i % 3 === 1,
      ...(i % 3 === 0 && { playerId: id }),
    })),
    asks: isFull ? [{ id: 'a', name: LONG_NAME }] : [],
    sent: isFull ? [{ id: 's', name: 'Marigold' }] : [],
    privacy: { ...privacy },
    ...(isFull && { link: { token: 'abcDEF_-0123456789abcd', until: Date.now() + 500_000_000 } }),
  });

  const guild: GuildPanel = add(
    new GuildPanel({
      request: nothing,
      tabs: () => tabs(),
      people: nothing,
      level: () => level,
      coins: () => bag.coins,
      isKnown: () => true,
      fishPicture,
      owns: (id) => id.length % 2 === 0,
      chat: nothing,
    }),
  );
  guild.heard({
    type: 'guild',
    guild: player.guild,
    invites: player.guild ? [] : [{ id: 'i', guild: otherCard, from: LONG_NAME }],
    asked: [],
    things: [],
    earned: 0,
  });

  const trade = add(
    new TradePanel({
      request: nothing,
      bag: () => bag,
      fish: () => oval(SMALL.shown.width, SMALL.shown.height),
      bobber: () => oval(24, 24),
    }),
  );
  const side = (count: number) => ({
    fish: bag.fish.slice(0, count),
    things: bag.baits
      .slice(0, 1)
      .map(({ id }) => ({ kind: 'bait' as const, id, count: 120, worth: 1_234_567 })),
    worth: isFull ? 1_234_567 : 0,
    agreed: false,
  });
  const dealt = (stage: 'offering' | 'review') => (): void => {
    trade.end();
    trade.update({
      type: 'trade',
      stage,
      name: LONG_NAME,
      version: 1,
      mine: side(4),
      theirs: side(2),
      wait: 0,
      warnings: isFull ? ['lopsided', 'same species'] : [],
      changed: [],
      taken: false,
    });
  };

  const gliding = add(
    new GlidePanel({
      gliders: GLIDER_STYLES,
      progress: () => (isFull ? { have: 1, need: 1 } : { have: 0, need: 300 }),
      worn: () => 'sheet',
      been: () => ({ courses: isFull ? ['fen'] : [], all: GLIDES.courses.length }),
      picture: async () => undefined,
      wear: nothing,
      fly: nothing,
    }),
  );
  const kit = add(
    new KitPanel({
      facts: () => ({
        level: isFull ? 60 : 1,
        on: isFull ? ['hat:lantern', 'neck:hotbottle'] : [],
        isShown: ({ part }) => part === 'hat',
        rods: isFull ? RODS.map(({ id }) => id) : ['driftwood-rod'],
        inHand: 'driftwood-rod',
        prop: isFull ? { rodId: 'soup-drum-rod', caught: 128 } : undefined,
        animal: isFull ? { name: LONG_NAME } : undefined,
        isAwake: false,
        boats: isFull ? BOATS.map(({ id }) => id) : [],
        sails: isFull
          ? { known: VARIANTS.coats.slice(0, 12).map(({ id }) => id), worn: 'galaxy' }
          : { known: [], worn: '' },
        coats: isFull ? VARIANTS.coats.slice(10, 16).map(({ id }) => id) : [],
        races: isFull ? { sailed: 1204, won: 1001 } : { sailed: 0, won: 0 },
      }),
      progress: () => (isFull ? { have: 1, need: 1 } : { have: 0, need: 25 }),
      clothes: async () => undefined,
      rod: () => undefined,
      boat: () => undefined,
      power: nothing,
      prop: nothing,
      coat: nothing,
    }),
  );
  const company = add(
    new TogetherPanel({
      rules: TOGETHER,
      facts: () => ({
        done: isFull ? ['rope', 'wave', 'bench', 'raft'] : [],
        seconds: isFull ? 60 : 0,
        best: isFull ? 128 : 0,
      }),
      names: { title: 'Room for Two', boat: 'Bench Raft', glider: 'Two hands' },
      ask: nothing,
    }),
  );

  const toys = add(
    new ToysPanel({
      rules: TOYS,
      box: () =>
        new Map(isFull ? TOYS.toys.map(({ id, kind }) => [id, kind === 'toy' ? 1 : 20]) : []),
      coins: () => bag.coins,
      ask: nothing,
    }),
  );
  const draughtsPanel = add(
    new DraughtsPanel({ ask: nothing, house: 'Old Bascombe', isNear: () => true }),
  );
  /** Kings of both sides, a piece that must take two, and the longest name there is. */
  const GAME: DraughtsView = {
    side: 1,
    against: LONG_NAME,
    board: '.X......o.o....o.o.x..O..x.x..xx',
    turn: 1,
    last: [14, 10],
    left: 45,
  };
  const draughtsAt = (game: DraughtsView | undefined): void => {
    draughtsPanel.forget();
    draughtsPanel.setTable(isFull ? LONG_NAME : undefined, false);
    draughtsPanel.open();
    if (game) draughtsPanel.setGame(game);
  };

  const now = add(
    new NowPanel({
      ask: nothing,
      openToday: nothing,
      picture: fishPicture,
      facts: () => ({
        ...{ time: 'dusk', weather: 'storm', season: 'autumn', level, at: { x: 0, z: 0 } },
        clothes: isFull ? [{ name: 'Lantern hat', words: 'Lure +5 at dusk and night' }] : [],
        drinks: DRINKS.slice(0, isFull ? 3 : 0).map(({ name, words }) => ({
          name,
          words,
          left: 540,
        })),
        coins: bag.coins,
        rods: bag.rods,
        bait: bag.baits[0],
        goal: isFull ? 'Bring somebody with a rather long name 6 Dock Sprats 2/6' : undefined,
        opens: isFull ? RODS.slice(0, 4).map(({ name }) => `${name} at the shop`) : [],
        records: book,
        area: isFull ? 'mistmere-fen' : 'lanternquay',
        places: SEA.places,
        visited: player.landed,
        shoal: isFull ? { away: 84, wind: 'south-west' } : undefined,
        star: isFull ? SEA.places[4]?.name : undefined,
        washed: SEA.places.slice(0, isFull ? 3 : 1).map(({ name }) => name),
        run: { run: isFull ? 128 : 0, best: isFull ? 1_204 : 0 },
        everySea: {
          ...{ week: thisWeek(), count: 12_345, needs: 67_890, helpers: 1_234, left: 400_000 },
          helped: isFull,
          ...(isFull && { good: 60_000 }),
        },
        today: isFull
          ? { waits: true, name: 'Shut Till June', words: 'Day 12 of 16, on the south beach' }
          : { waits: false, name: 'The next festival', words: 'Shut Till June, in 169 days' },
        events: isFull
          ? [
              {
                name: 'The cake of many fish',
                words: '5 of 8 different fish, west on Lanternquay, 14 min',
              },
              { name: 'The Fair That Fell Over', words: 'The south beach of Lanternquay, 9 min' },
            ]
          : [],
      }),
    }),
  );

  const boards = add(new BoardPanel(nothing));
  const board = (asked: Parameters<BoardPanel['open']>[0]) => (): void => {
    boards.open(asked);
    boards.heard({
      type: 'board',
      asked,
      rows: isFull
        ? Array.from({ length: 30 }, (_, i) => ({
            place: i + 1,
            name: i % 2 ? LONG_NAME : 'Bo',
            tag,
            value: 1_234_567 - i * 777,
            ...(i === 4 && { mine: true as const }),
          }))
        : [],
      beyond: false,
      closed: '2026-11',
      checking: false,
    });
  };

  // ------------------------------------------------------- places with a window of their own

  const bench = add(
    new BenchPanel({
      request: nothing,
      level: () => level,
      book: () => book,
      deeds,
      picture: ({ makes }) => stuffPicture(makes.id) ?? canvasOf(28, 28, 2),
      made: nothing,
    }),
  );
  bench.update(bag);
  const altar = add(
    new AltarPanel({
      request: nothing,
      level: () => level,
      rodInUse: () => bag.rods[0] ?? '',
      rod: () => canvasOf(40, 40, 2),
      wakesIn: () => 0,
      keeperName: 'Enid Marrow',
      lessons: () => ({ low: true, high: isFull }),
    }),
  );
  altar.update(bag);
  const lesson = add(new SchoolPanel({ request: nothing, play: nothing }));
  const { school } = DUSKQUILL_RULES;
  /** One round of a lesson, as the room would ask it. */
  const teach = (kind: LessonKind): void => {
    const { round, of, misses, task } = beginLesson(school, kind, 7);
    lesson.set({ type: 'task', lesson: kind, round, of, misses, task });
  };
  const shrine = add(new ShrinePanel(SHRINE, WEATHER, nothing));
  shrine.setBag(bag);
  const whisper = add(
    new WhisperPanel({
      knows: ({ quest }) => isFull || quest === undefined,
      dreamt: () => (isFull ? [DREAMS.words[0]?.id ?? ''] : []),
      now: () => (isFull ? DREAMS.words[1]?.id : undefined),
      whisper: nothing,
    }),
  );
  const petsOf = PETS.kinds.map(
    ({ id, visits }, i): PetView => ({
      kind: id,
      visits: isFull ? visits : 1,
      won: isFull,
      name: isFull && i % 2 === 0 ? 'Marmalade II' : '',
      hat: isFull ? 'souwester' : '',
      along: isFull && i === 0,
      grown: isFull ? 1_500 : 0,
      strokes: isFull ? 1_234 : 0,
      full: 0,
    }),
  );
  const animals = add(
    new PetPanel({
      pets: () => (isFull ? petsOf : petsOf.slice(0, 1)),
      hats: () => PETS.hats.slice(0, isFull ? 5 : 1).map(({ id }) => id),
      full: (kind) => (kind === 'duck' ? 9_000_000 : 0),
      bag: () => bag,
      picture: () => oval(28, 28),
      hatPicture: () => oval(28, 28),
      fish: () => oval(SMALL.shown.width, SMALL.shown.height),
      ask: nothing,
    }),
  );
  const bird = add(
    new BirdPanel({
      bird: () => ({
        has: 'own',
        name: isFull ? (BIRD.names[0] ?? '') : '',
        look: BIRD.looks[0]?.id ?? '',
        looks: BIRD.looks.slice(0, isFull ? 3 : 1).map(({ id }) => id),
        out: isFull,
        brought: isFull ? 1_234 : 0,
        left: 3,
        next: null,
      }),
      minutes: () => 12,
      page: () => 3,
      picture: () => oval(28, 28),
      ask: nothing,
      isTouch: () => false,
    }),
  );
  const [june] = FESTIVALS;
  let festival = june;
  const stallPicture = ({ kind, id }: { kind: string; id: string }, isBig: boolean) =>
    kind === 'bait' ? stuffPicture(id) : canvasOf(isBig ? 40 : 28, isBig ? 40 : 28, isBig ? 4 : 2);
  const today = add(
    new TodayPanel({
      rules: DAILY,
      askDaily: nothing,
      askFestival: nothing,
      askPeople: nothing,
      stuff: (id) => stuffPicture(id),
      fish: () => canvasOf(28, 28, 2),
      ware: stallPicture,
      facts: () => ({
        gifts: {
          type: 'gifts',
          count: isFull ? 1_238 : 0,
          today: !isFull,
          given: false,
          treated: isFull,
        },
        untilTomorrow: 40_000,
        level,
        now:
          isFull && festival
            ? { festival, year: 2027, day: 12, days: 16, secondsLeft: 400_000 }
            : undefined,
        next: festival && { festival, days: isFull ? 350 : 5 },
        together: { loads: 48, needs: 60, mine: 6, helped: true, days: 5, today: true },
        stands: 0,
        isAtStall: isFull,
        deed: isFull ? ['door-1', 'door-7', 'door-12'] : [],
        isAtDoors: isFull,
        looks: isFull ? ['hanky'] : [],
        caught: isFull ? ['sunburnt-sole'] : [],
      }),
    }),
  );
  today.setBag(bag);
  today.setFriends(
    [...Array(isFull ? 9 : 0).keys()].map((i) => ({
      ...{ id: `friend-${i}`, name: LONG_NAME, where: 'here' as const, joins: false },
    })),
  );
  const stall = add(
    new StallPanel({
      request: nothing,
      night: () => 0,
      level: () => level,
      looks: () => (isFull ? ['hatonhat'] : []),
      picture: ({ kind, id }, isBig) =>
        kind === 'bait'
          ? stuffPicture(id)
          : canvasOf(isBig ? 40 : 28, isBig ? 40 : 28, isBig ? 4 : 2),
    }),
  );
  stall.setBag(bag);
  const password = add(new PasswordPanel(nothing));
  const cardIndex = add(new IndexPanel({ ask: nothing, book: () => book, picture: fishPicture }));
  const rootWindow = add(new WindowPanel(nothing));
  const openWindow = (drops: number, solved: boolean): void => {
    rootWindow.open();
    rootWindow.hear({
      type: 'window',
      drops: ROOT_WINDOW.drops.slice(0, drops).map(({ id }) => id),
      panes: [3, 0, 5, 1, 2, 4],
      set: solved ? [] : [1],
      shuts: 5,
      right: solved ? 6 : 2,
      solved,
    });
  };
  const haul = add(new HaulPanel({ picture: fishPicture, baitAgain: nothing }));
  const landed = (isFull ? bag.fish.slice(0, 8) : []).map((fish, i) => ({
    ...fish,
    xp: 12,
    clean: false,
    isNew: i % 2 === 0,
    ...(i % 3 === 0 && { tier: 3 }),
  }));
  const bed = add(
    new BedPanel({
      ask: nothing,
      bed: () => (isFull ? null : { fishId: FISH[0]?.id ?? '', flower: '', left: 5_000_000 }),
      picture: fishPicture,
    }),
  );
  bed.update(bag);
  const kiln = add(
    new KilnPanel({
      ask: nothing,
      quests: () => [],
      fishPicture,
      stuffPicture,
      bobberPicture: () => canvasOf(24, 24, 3),
    }),
  );
  kiln.update(bag);
  const lamps = add(
    new LampPanel({
      rules: CANDLEMOUTH_RULES,
      ask: nothing,
      lamps: () => ({ owned: isFull ? ['tallow', 'brine', 'madder'] : ['tallow'], hung: 'tallow' }),
      coins: () => bag.coins,
    }),
  );
  const swaps = add(
    new SwapPanel({
      request: nothing,
      stay: () => 3,
      notice: () => ({ next: 'the Whistling Arches', left: 1_200 }),
      picture: () => canvasOf(28, 28, 2),
      swapped: nothing,
    }),
  );
  swaps.setBag(bag);
  const ownStalls = add(
    new OwnStallPanel({
      request: nothing,
      picture: ({ kind, contentId }) =>
        kind === 'fish' ? fishPicture() : (stuffPicture(contentId) ?? canvasOf(28, 28, 2)),
      sound: nothing,
    }),
  );
  ownStalls.setBag(bag);
  const stallGoods = (isFull ? bag.fish.slice(0, 6) : []).flatMap((fish, i) => [
    {
      ...{ id: `fish-${i}`, kind: 'fish' as const, contentId: fish.fishId, count: 1, fish },
      ...{ price: i === 0 ? 9_999_999 : 1_250, usual: 1_100, at: Date.now() - i * 40_000_000 },
    },
    {
      ...{ id: `bait-${i}`, kind: 'bait' as const, contentId: BAITS[i]?.id ?? '', count: 50 },
      ...{ price: 600, usual: 500, at: Date.now() - 100_000 },
    },
  ]);
  ownStalls.hear({
    type: 'stalls',
    stalls: isFull ? [{ name: LONG_NAME, goods: stallGoods }] : [],
    tables: [isFull ? 0 : -1, -1, -1, -1],
    mine: stallGoods.slice(0, 6),
    lately: stallGoods.slice(0, 5).map(({ kind, contentId, count, price, at }) => ({
      ...{ name: LONG_NAME, kind, contentId, count, price, got: price * 0.9, at },
    })),
    rates: {},
    ...(!isFull && { why: 'level' as const }),
  });
  const crewWork = add(
    new CrewPanel({
      request: nothing,
      goal: () => 'At night, land fish out of the Dregs 12/21',
      followed: () => true,
      follow: nothing,
    }),
  );
  // The jobs with the most to say, one of them in hand.
  const wordyJobs = (crew: string) =>
    CREW_RULES.jobs
      .filter((job) => job.crew === crew)
      .sort((a, b) => (b.quest.ask[0]?.length ?? 0) - (a.quest.ask[0]?.length ?? 0))
      .slice(0, 3);
  crewWork.update(
    CREW_RULES.crews.map(({ id, ranks }) => ({
      crew: id,
      trust: isFull ? (ranks[3]?.trust ?? 0) + 1 : 0,
      isOpen: isFull || id !== 'overdue',
      jobs: wordyJobs(id).map(({ quest }, i) => ({
        id: quest.id,
        taken: isFull && i === 0,
        coins: isFull ? 234_567 : 60,
        xp: isFull ? 12_345 : 90,
      })),
      swapsLeft: isFull ? 1 : 0,
      flies: isFull,
    })),
  );
  const grab = add(new GrabPanel({ request: nothing, play: nothing }));
  const mapTable = add(new MapTable({ request: nothing, layGold: nothing, play: nothing }));
  const allThings = GRAB.things.map(({ id }) => id);
  const haulNow = () =>
    grab.begin({
      ...{ type: 'haul', at: 'great', ready: isFull ? 0 : 60 },
      ...{ load: ['chest', 'teapot', 'bell', 'corner', 'clock', 'boot'], seed: 5, hard: 1 },
    });
  const haulEnds = (): void => {
    haulNow();
    grab.finished({
      ...{ type: 'end', up: isFull, kept: isFull ? allThings : [], coins: isFull ? 123_456 : 0 },
      ...{
        xp: 98_765,
        bait: isFull ? { 'ships-biscuit': 15 } : {},
        corner: isFull ? 2 : undefined,
      },
      stock: isFull ? Object.fromEntries(PARTS.slice(0, 3).map(({ id }) => [id, 2])) : {},
      fish: isFull ? ['last-post-eel', 'four-of-soles'] : [],
    } as Ended);
  };
  const tableOf = (corners: readonly number[]) => (): void => {
    mapTable.set({ hauls: 9, corners, chests: 2, ...(!isFull && { rest: 1190 }) });
    mapTable.open();
  };
  const mapWhole = (): void => {
    const [first] = [...GRAB.marks].sort((a, b) => b.name.length - a.name.length);
    const { name = '', x = 0, z = 0 } = first ?? {};
    mapTable.set({ hauls: 9, corners: [], chests: 2, map: { name, x, z, atSea: true } });
    mapTable.open();
  };
  const goldTable =
    (count: number, laid = false) =>
    (): void => {
      const corners = ENOUGH.corners.slice(0, count).map(({ id }) => id);
      mapTable.setGold({ corners, laid });
      mapTable.open();
      if (count < ENOUGH.corners.length || laid)
        mapTable.element.querySelector<HTMLButtonElement>('.actions > button')?.click();
      mapTable.setGold({ corners, laid });
    };
  const haggle = add(new HagglePanel(nothing));
  haggle.setBag(bag);
  const barrow = (mood: Mood) => (): void => {
    haggle.open();
    haggle.hear({
      type: 'barrow',
      barrow: {
        secondsLeft: 20_000,
        mood,
        wares: ['silver', 'crusts', 'ice'].map((ware, i) => ({
          ware,
          price: i === 1 ? 84 : 23_760,
          called: false,
          sold: isFull && i === 1,
        })),
      },
      says: [...HAGGLE.offended].sort((a, b) => b.length - a.length)[0] ?? '',
    });
  };
  const works = { ...newWorks(), hasHands: true };
  const hands = add(new HandsPanel(works, () => 14, nothing, nothing));
  const scales = add(
    new ScalesPanel({
      rules: WEIGHHOUSE,
      state: works,
      best: () => 1_234_567,
      heaviest: () => 40_000,
      lay: nothing,
      askBoard: nothing,
      openBoard: nothing,
      picture: fishPicture,
      seconds: () => 0,
    }),
  );
  scales.setBag(bag);
  const lateState = { ...newLate(), day: 3, door: { id: 'yellow', until: 432 } };
  const moons = add(new MoonPanel(LATE, lateState));
  const toll = add(
    new TollPanel({
      rules: LATE,
      state: lateState,
      seconds: () => 0,
      pay: nothing,
      picture: fishPicture,
    }),
  );
  toll.setBag(bag);
  const unlandedCard = add(new CardPanel());
  const telling = add(new TellingPanel({ tell: nothing, now: () => 10 * 86_400_000 }));
  const lostOne = { rarity: 'rare', splash: 2, area: 'frostspire-reach', how: 'slipped' } as const;
  telling.setFish(
    !isFull
      ? []
      : [
          { ...lostOne, id: 'a', at: 0, said: [] },
          { ...lostOne, id: 'b', at: 86_400_000, rarity: 'legendary', splash: 3, said: [] },
          { ...lostOne, id: 'c', at: 3, said: ['arms', 'polite', 'gulls'] },
          {
            ...{ ...lostOne, id: 'd', at: 4, said: ['looked'] },
            landed: { fishId: FISH[0]?.id ?? '', grams: 12_400 },
          },
        ],
  );

  const pint = add(
    new PintPanel({
      rules: HALF_PINT,
      state: () => ({
        found: ['lamp', 'second-pane', 'stove', 'hand'],
        has: ['lamp', 'second-pane', 'stove', 'ear', 'bell', 'nose'],
        ...{ layer: undefined, mayDive: true },
      }),
      dive: nothing,
    }),
  );

  // ------------------------------------------------------- the chart, looks, settings, words

  const walk = new WalkMap(SEA_MAP);
  const maps = new MapSide({
    sea: SEA,
    landAt: (x, z) => walk.landAt(x, z),
    parts: PLACES,
    // Without the models the island is only its land: the tour is about the window.
    entryOf: () => undefined,
    stored: () => null,
    keep: nothing,
    say: nothing,
    open: nothing,
    own: {
      all: () => tackle.view.marks,
      open: () => tackle.marksOpen,
      put: nothing,
      take: nothing,
    },
  });
  const chart = add(maps.panel);
  const ratio = window.devicePixelRatio;
  chart.setPixel(Math.max(1, Math.round(2 * ratio)), ratio);
  maps.marks.setVisited(player.landed, isFull ? [] : ['mistmere-fen']);
  const looks = add(
    new LookMaker({
      picture: { key: (part, look) => String(look[part]), draw: () => oval(32, 32) },
      preview: nothing,
      turn: nothing,
      submit: () => Promise.resolve(undefined),
      buy: () => Promise.resolve(undefined),
      coins: () => bag.coins,
      crates: () => ({}),
      open: () => Promise.resolve({ problem: 'You do not have the coins for that.' }),
    }),
  );
  const characters = add(
    new CharacterList({
      api: accountApi,
      picture: () => oval(STANDING.width, STANDING.height),
      shape: STANDING,
    }),
  );
  const played = (i: number, more: Partial<CharacterView> = {}): CharacterView => ({
    ...{ id: `${i}`, name: LONG_NAME, look: LOOKS.starting, level: 10 ** i, leaves: null },
    ...{ seen: '2026-11-28T12:00:00Z', ...more },
  });
  const openCharacters = (): void => {
    const all = [played(1), played(2, { leaves: '2027-12-28T12:00:00Z' }), played(3)];
    void characters.open({ characters: isFull ? all : [played(0, { look: null })], playing: '1' });
  };
  const picture = add(new PicturePanel(nothing));
  const settings = add(
    new SettingsPanel(DEFAULT_SETTINGS, {
      changed: nothing,
      quality: nothing,
      doors: nothing,
      privacy: nothing,
      note: nothing,
      rules: nothing,
      keys: nothing,
      stuck: nothing,
    }),
  );
  settings.setDoors(true);
  settings.setPrivacy({ ...privacy });
  const keys = add(new KeysPanel(new Bindings(), () => keyWords('view')));
  const notice = add(new NoticePanel());
  notice.faceOf = () => canvasOf(32, 32, pictureScale());
  const note = add(new NotePanel({ send: () => true }));
  const word = add(new WordPanel(nothing));
  const talkers = [...TOWNSFOLK.people].sort(
    (a, b) => b.lines.join('').length - a.lines.join('').length,
  );
  const [wordy] = talkers;
  const terse = talkers.at(-1);

  return [
    { name: 'bag', open: () => bagPanel.open('bag'), presses: ['Rarity', 'From', 'Order'] },
    {
      name: 'bag-borrow',
      open: () => bagPanel.open('bag', undefined, { tab: 'rods', id: 'any-old-rod' }),
      presses: ['Borrow'],
    },
    { name: 'characters', open: openCharacters, presses: ['Delete', 'New character'] },
    { name: 'now', open: () => now.open() },
    {
      name: 'glide',
      open: () => {
        const course = GLIDES.courses[isFull ? 4 : 0];
        if (course) gliding.open(course);
      },
    },
    { name: 'kit', open: () => kit.open('clothes') },
    { name: 'together', open: () => company.open('board') },
    { name: 'toys', open: () => toys.open('box') },
    { name: 'toy shop', open: () => toys.open('shop') },
    { name: 'draughts', open: () => draughtsAt(undefined) },
    { name: 'draughts game', open: () => draughtsAt(GAME) },
    {
      name: 'draughts over',
      open: () => {
        draughtsAt({ ...GAME, over: { won: false, how: 'clock' } });
        draughtsPanel.quote(`Old Bascombe: “${DRAUGHTS.says.lost.at(-1)}”`);
      },
    },
    {
      name: 'castle',
      open: () => {
        company.open('castle');
        if (isFull) company.showPlan([1, 4, 2, 3, 4, 1], 600);
      },
    },
    { name: 'today', open: () => today.open() },
    { name: 'today-friend', open: () => today.open('friend', isFull ? 'friend-0' : undefined) },
    {
      name: 'today-festival',
      open: () => {
        festival = june;
        today.open('festival');
      },
    },
    ...FESTIVALS.slice(1).map((one) => ({
      name: `today-${one.id}`,
      open: () => {
        festival = one;
        today.open(one.deed?.kind === 'doors' ? 'doors' : 'festival');
      },
    })),
    { name: 'board-day', open: board({ type: 'day' }) },
    { name: 'almanac', open: () => almanac.open() },
    { name: 'merchant', open: () => bagPanel.open('merchant') },
    ...SHOPS.rodShops.map((shop, i) => ({
      name: `shop-${i}`,
      open: () => bagPanel.open('shop', shop),
    })),
    { name: 'bait-stall', open: () => bagPanel.open('bait') },
    { name: 'boatyard', open: () => bagPanel.open('boatyard') },
    { name: 'dock', open: () => bagPanel.open('dock') },
    { name: 'weather-stall', open: () => bagPanel.open('weather') },
    { name: 'book', open: () => bookPanel.open(), presses: ['Rods', 'Your numbers'] },
    { name: 'book-firsts', open: () => bookPanel.openFirsts() },
    { name: 'book-fish', open: () => bookPanel.open(longestFish?.id) },
    { name: 'quests', open: () => questPanel.open() },
    { name: 'mailbox', open: () => post.post.open('frostspire-reach'), presses: ['Read'] },
    { name: 'jobs', open: () => post.jobs.open('frostspire-reach') },
    { name: 'tank', open: () => hallPanel.openTank(player.hall.tanks[0]?.id ?? '') },
    { name: 'keeper', open: () => hallPanel.openKeeper() },
    { name: 'keeper-decor', open: () => hallPanel.openKeeper('decor') },
    { name: 'keeper-furniture', open: () => hallPanel.openKeeper('furniture') },
    {
      name: 'furnish',
      open: () => furnish.open((player.hall.pieces[0] ?? player.hall.stored?.[0])?.id ?? ''),
    },
    { name: 'guild-tank', open: () => guildHall.openTank(player.hall.tanks[0]?.id ?? '') },
    { name: 'guild-desk', open: () => guildHall.openDesk() },
    {
      name: 'visits',
      open: () => {
        visits.openHalls();
        visits.list(halls, undefined);
      },
    },
    {
      name: 'guest-book',
      open: () => {
        visits.update(player.hall);
        visits.openBook();
      },
    },
    { name: 'people', open: () => people.open('here'), presses: ['Past trades'] },
    { name: 'friends', open: () => people.open('friends'), presses: ['Bring a friend by a link'] },
    {
      name: 'person',
      open: () => people.openAt(crowd[0] ?? { id: 'gone', name: 'Bo', away: 0 }),
      presses: ['Report'],
    },
    {
      name: 'guild',
      open: () => {
        guild.open();
        guild.heard({ type: 'list', guilds: [...guildCards] });
      },
      presses: isFull ? [] : ['Look at'],
    },
    { name: 'clerk', open: () => guild.open('clerk') },
    { name: 'trade', open: dealt('offering') },
    { name: 'trade-review', open: dealt('review') },
    { name: 'board-books', open: board({ type: 'books' }) },
    { name: 'board-guilds', open: board({ type: 'guilds', board: 'rating' }) },
    { name: 'bench', open: () => bench.open(), presses: ['Make'] },
    { name: 'altar', open: () => altar.openStone(), presses: ['See', 'Give'] },
    {
      name: 'altar-came',
      open: () => {
        altar.openStone();
        altar.came(RODS[3]?.id ?? '', Object.values(bag.enchants)[0]?.first ?? '', []);
      },
    },
    { name: 'altar-keeper', open: () => altar.openKeeper() },
    { name: 'altar-table', open: () => altar.openStone('table') },
    ...(['signs', 'kettle', 'stars', 'unwritten', 'telescope'] as const).map((kind) => ({
      name: `lesson-${kind}`,
      open: () => teach(kind),
    })),
    {
      name: 'lesson-over',
      open: () => {
        teach('telescope');
        lesson.finished({
          type: 'ended',
          lesson: 'telescope',
          passed: true,
          first: true,
          comes: {
            area: 'far-isles',
            rarity: 'legendary',
            time: ['dusk', 'night'],
            weather: ['storm', 'rain'],
          },
        });
      },
    },
    {
      name: 'shrine',
      open: () => {
        shrine.open();
        shrine.hear({
          type: 'shrine',
          wishes: SHRINE.wishes.map(({ id }, i) =>
            i % 3 === 1 ? { id, problem: 'coins', seconds: 3_000 } : { id, minutes: 12 },
          ),
          stir: { full: 0.62, gifts: 2 },
        } as Parameters<ShrinePanel['hear']>[0]);
      },
      presses: ['Wish for'],
    },
    { name: 'whisper', open: () => whisper.open() },
    ...MARKET.stalls.map(({ id }) => ({ name: `stall-${id}`, open: () => stall.open(id) })),
    { name: 'password', open: () => password.open() },
    {
      name: 'cards',
      open: () => {
        cardIndex.open();
        cardIndex.hear({
          type: 'cards',
          read: 4,
          left: 2,
          card: {
            lines: Object.values(NAMELESS_CARDS.says)
              .slice(0, 6)
              .flatMap(([one = '']) => one),
            wrong: 1,
          },
        });
      },
      presses: ['Look in my book'],
    },
    {
      name: 'cards-fish',
      open: () => {
        cardIndex.open();
        cardIndex.turnTo(longestFish?.area ?? 'lanternquay');
      },
    },
    { name: 'root-window-drops', open: () => openWindow(isFull ? 5 : 0, false) },
    { name: 'root-window', open: () => openWindow(6, false) },
    { name: 'root-window-skies', open: () => openWindow(6, true) },
    { name: 'bird', open: () => bird.open() },
    { name: 'animals', open: () => animals.open('cat') },
    { name: 'animals-food', open: () => animals.open('cat', true) },
    { name: 'animals-name', open: () => animals.askName('cat') },
    { name: 'haul', open: () => haul.open(landed, { traps: 2, left: 3, mayBait: true }) },
    { name: 'bed', open: () => bed.open() },
    { name: 'kiln', open: () => kiln.open() },
    ...CREW_RULES.crews.map(({ id }) => ({
      name: `crew-${id}`,
      open: () => crewWork.open(id),
    })),
    { name: 'barrow', open: barrow('fine'), presses: ['Haggle'] },
    { name: 'barrow-worn', open: barrow('worn'), presses: ['Haggle'] },
    { name: 'grab', open: haulNow },
    { name: 'grab-end', open: haulEnds },
    { name: 'map-table', open: tableOf(isFull ? [0, 1, 2, 3] : []) },
    { name: 'map-table-whole', open: mapWhole },
    { name: 'map-table-gold', open: goldTable(isFull ? 5 : 1) },
    { name: 'map-table-gold-laid', open: goldTable(5, true) },
    { name: 'barrow-covered', open: barrow('covered') },
    { name: 'lamps-on-the-shelf', open: () => lamps.open(true) },
    { name: 'lamps-on-the-boat', open: () => lamps.open(false) },
    { name: 'swaps', open: () => swaps.open(RAFTMARKET.swaps[0]?.person ?? '') },
    {
      name: 'own-stalls',
      open: () => ownStalls.open(LONG_NAME),
      presses: isFull ? ['Buy', 'Set a price'] : [],
    },
    { name: 'hands', open: () => hands.open() },
    { name: 'scales', open: () => scales.openBowl() },
    { name: 'moons', open: () => moons.open() },
    { name: 'toll', open: () => toll.open() },
    { name: 'half-pint', open: () => pint.open() },
    { name: 'unlanded-card', open: () => unlandedCard.open() },
    { name: 'telling', open: () => telling.open() },
    {
      name: 'telling-one',
      open: () => {
        telling.open();
        telling.choose('b', ['arms', 'polite', 'gulls']);
      },
    },
    { name: 'counter', open: () => scales.openCounter(), presses: ['Weigh'] },
    { name: 'chart', open: () => chart.open({ x: 0, z: 40, facing: 1 }) },
    { name: 'chart-sea', open: () => chart.open({ x: 0, z: 1200, facing: 1 }) },
    { name: 'looks-create', open: () => looks.open('create', LOOKS.starting) },
    {
      name: 'wardrobe',
      open: () =>
        looks.open('wardrobe', LOOKS.starting, {
          remake: false,
          progress: () => ({ have: 0, need: 9 }),
        }),
    },
    {
      name: 'wardrobe-home',
      open: () =>
        looks.open('wardrobe', LOOKS.starting, {
          remake: false,
          home: true,
          progress: () => ({ have: 0, need: 9 }),
        }),
    },
    {
      name: 'wardrobe-ware',
      open: () =>
        looks.open(
          'wardrobe',
          { ...LOOKS.starting, costume: 'lighthouse', over: 'fishidea', lamp: 'glowjar' },
          {
            remake: false,
            progress: () => ({ have: 0, need: 9 }),
          },
        ),
    },
    { name: 'settings', open: () => settings.open() },
    { name: 'picture', open: () => picture.open(samplePicture()), presses: ['Mark'] },
    { name: 'keys', open: () => keys.open() },
    {
      name: 'talk-long',
      open: () => notice.open(wordy?.name ?? '', wordy?.lines ?? [], wordy?.role),
    },
    {
      name: 'talk-short',
      open: () => notice.open(terse?.name ?? '', terse?.lines.slice(0, 1) ?? [], terse?.role),
    },
    {
      name: 'talk-choices',
      open: () =>
        notice.open(wordy?.name ?? '', wordy?.lines.slice(0, 2) ?? [], wordy?.role, undefined, [
          { label: 'What do they call that rock over there?', use: nothing, main: true },
          { label: 'I have something for you: six Dock Sprats', use: nothing },
          { label: 'Tell me about the weather', use: nothing },
        ]),
    },
    // What a talk of 5.104 adds: the longest questions there are, three hints, and a gift with its answers.
    {
      name: 'talk-asking',
      open: () => {
        const [first] = TOPICS;
        const longest = [...TOPICS.flatMap(({ topics }) => topics)].sort(
          (a, b) => b.ask.length - a.ask.length,
        );
        const who = TOWNSFOLK.people.find(({ id }) => id === first?.person);
        const choices = longest.slice(0, 4).map(({ ask }) => ({ label: ask, use: nothing }));
        const lines = first ? [first.line] : [];
        notice.open(who?.name ?? '', lines, who?.role, undefined, choices, 'Goodbye');
      },
    },
    {
      name: 'talk-hints',
      open: () => {
        const all = QUESTS.flatMap(({ giver, steps }) =>
          steps.flatMap(({ hints }) => (hints ? [{ giver, hints }] : [])),
        ).sort((a, b) => b.hints.join('').length - a.hints.join('').length);
        const [most] = all;
        const who = TOWNSFOLK.people.find(({ id }) => id === most?.giver);
        const choices = ['Plainer, please', 'Ask something', 'Tell me again'];
        notice.open(
          who?.name ?? '',
          most?.hints ?? [],
          who?.role,
          undefined,
          choices.map((label) => ({ label, use: nothing })),
        );
      },
    },
    {
      name: 'talk-gift',
      open: () => {
        const gift = ONCE_GIFTS.find(({ replies }) => replies);
        const who = TOWNSFOLK.people.find(({ id }) => id === gift?.person);
        const choices = (gift?.replies ?? []).map(({ say }) => ({ label: say, use: nothing }));
        const lines = [...(gift?.lines ?? []), 'You got 25 coins, 15 Bread Crusts.'];
        notice.open(who?.name ?? '', lines, who?.role, undefined, choices);
      },
    },
    { name: 'notices', open: () => notice.open('Notice board', wordy?.lines ?? []) },
    { name: 'note', open: () => note.open() },
    {
      name: 'word',
      open: () =>
        word.open(
          {
            id: 'w',
            kind: 'warning',
            why: 'rude',
            said: 'Be kinder to people, please.',
            at: Date.now(),
          } as unknown as Parameters<WordPanel['open']>[0],
          {} as Parameters<WordPanel['open']>[1],
        ),
    },
  ];
}

/** A picture as large as this screen's, in plain bands: sky, sea and sand. */
function samplePicture(): Taken {
  const scale = Math.max(1, Math.round(2 * window.devicePixelRatio));
  const picture = document.createElement('canvas');
  picture.width = Math.floor(window.innerWidth / 2) * scale;
  picture.height = Math.floor(window.innerHeight / 2) * scale;
  const context = picture.getContext('2d');
  for (const [i, colour] of ['#8fc7d8', '#2f6f8f', '#d9c08a'].entries()) {
    if (!context) break;
    context.fillStyle = colour;
    context.fillRect(0, (picture.height / 3) * i, picture.width, picture.height);
  }
  return { picture, scale, at: new Date(2026, 0, 5, 9, 7, 3) };
}
