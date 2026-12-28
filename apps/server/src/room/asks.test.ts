import type { OrdinaryWeather } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import {
  type AskMessage,
  type AskProblem,
  type BookRecord,
  CARDS_RECORD,
  cardFish,
  DAFT_RECORD,
  lineAgainst,
  newQuest,
  OWN_RECORD,
  type QuestRecord,
  readCards,
  readOwn,
  WINDOW_RECORD,
  windowAnswer,
} from '@fishly/shared';
import { beforeEach, describe, expect, it } from 'vitest';
import { Asks } from './Asks.ts';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';

const { cards, daft, rootWindow } = CONTENT;
const DAY = 86_400_000;

interface Player {
  seat: Seat;
  room: string | undefined;
  by: string | undefined;
  heard: AskMessage[];
  did: [string, number][];
  paid: { coins: number; xp: number }[];
  book: BookRecord[];
  places: string[];
  errand: QuestRecord | undefined;
  /** What the database has. It refuses a counted write that has not grown, as the real one does. */
  saved: Map<string, QuestRecord>;
}

let now = 0;
let wall = 0;
let hour = 0;
let weather: OrdinaryWeather = 'clear';
let isHeld = false;
let seeds = 0;
let players: Player[] = [];
let asks: Asks;

const of = (seat: Seat): Player => {
  const found = players.find((one) => one.seat === seat);
  if (!found) throw new Error('Nobody of that name is here');
  return found;
};
function save(player: Player, record: QuestRecord, counted: boolean): boolean {
  const before = player.saved.get(record.quest)?.count ?? 0;
  if (counted && record.count <= before) return false;
  player.saved.set(record.quest, structuredClone(record));
  return true;
}

function join(playerId: string, from?: Player): Player {
  const placed = { x: 0, z: 0, facing: 0 };
  const seat = { id: `${playerId}-${players.length}`, playerId, placed } as unknown as Seat;
  const player: Player = {
    seat,
    room: from?.room,
    by: from?.by,
    heard: [],
    did: from?.did ?? [],
    paid: from?.paid ?? [],
    book: from?.book ?? [],
    places: from?.places ?? [],
    errand: from?.errand,
    saved: from?.saved ?? new Map(),
  };
  if (from) Object.assign(placed, from.seat.placed);
  players.push(player);
  asks.arrived(seat, [...player.saved.values()]);
  return player;
}
/** Loads their page again. */
function again(player: Player): Player {
  asks.left(player.seat);
  players = players.filter((one) => one !== player);
  return join(player.seat.playerId ?? '', player);
}
const last = <T extends AskMessage['type']>({ heard }: Player, type: T) =>
  heard.filter((one): one is Extract<AskMessage, { type: T }> => one.type === type).at(-1);

beforeEach(() => {
  now = 1000;
  wall = Date.UTC(2026, 11, 27, 12);
  hour = 23;
  weather = 'clear';
  isHeld = false;
  seeds = 40;
  players = [];
  const around = {
    content: CONTENT,
    seats: () => players.map(({ seat }) => seat),
    isTrading: () => false,
    standsBy: (seat: Seat, person: string) => of(seat).by === person,
    send: (seat: Seat, _channel: string, message: AskMessage) => of(seat).heard.push(message),
    write: (seat: Seat, run: (store: unknown, who: unknown) => Promise<void>) => {
      const setQuest = async (_: unknown, record: QuestRecord, how?: { counted?: boolean }) => {
        save(of(seat), record, how?.counted === true);
      };
      void run({ setQuest }, {});
    },
  } as unknown as Around;
  const sky = (to: OrdinaryWeather, how: 'look' | 'do'): AskProblem | undefined => {
    if (isHeld) return 'held';
    if (to === weather) return 'same';
    if (how === 'do') weather = to;
    return undefined;
  };
  asks = new Asks(around, {
    now: () => now,
    wall: () => wall,
    hour: () => hour,
    roll: () => 0,
    seed: () => ++seeds * 7919,
    roomOf: (seat) => of(seat).room,
    isOut: (seat) => of(seat).room === undefined,
    book: (seat) => of(seat).book,
    quest: (seat, id) => (id === cards.quest ? of(seat).errand : undefined),
    places: (seat) => of(seat).places,
    pay: (seat, record, prize) => {
      if (save(of(seat), record, true)) of(seat).paid.push(prize);
      return prize.coins;
    },
    wage: () => ({ coins: 10_000, xp: 12_000 }),
    did: (seat, act, count) => {
      const player = of(seat);
      player.did.push([act, count]);
      if (act === 'card' && player.errand) {
        player.errand = { ...player.errand, count: player.errand.count + count };
      }
    },
    sky,
    nameOf: (seat) => seat.playerId ?? '',
  });
});

// ------------------------------------------------------------ the cards

const caught = (count: number, from = 0): BookRecord[] =>
  CONTENT.fish.slice(from, from + count).map(
    ({ id, weight }) =>
      ({
        fishId: id,
        catches: 1,
        heaviestGrams: weight.max * 900,
        giant: false,
        coats: [],
      }) as unknown as BookRecord,
  );
function reader(id: string, fish = 30): Player {
  const player = join(id);
  player.by = cards.person;
  player.book = caught(fish);
  player.errand = newQuest(cards.quest);
  return player;
}
/** The fish of the card, as only the save has it. */
const answerOf = ({ saved }: Player): string => {
  const card = readCards(saved.get(CARDS_RECORD)).card;
  if (!card) throw new Error('No card');
  return card.fish;
};
const wrongFor = (player: Player): string => {
  const { card } = readCards(player.saved.get(CARDS_RECORD));
  const fish = cardFish(CONTENT, player.book);
  const answer = fish.find(({ species }) => species.id === card?.fish);
  const other = fish.find(
    (one) => card && answer && lineAgainst(cards, card, answer, one) !== undefined,
  );
  if (!other) throw new Error('Nothing is wrong');
  return other.species.id;
};
const ask = (player: Player, request: object) => asks.receive(player.seat, request);

describe('the cards', () => {
  it('are for whoever took her errand and stands by her', () => {
    const player = reader('a');
    player.errand = undefined;
    ask(player, { type: 'cards' });
    expect(last(player, 'refused')).toMatchObject({ about: 'cards', problem: 'none' });
    player.errand = newQuest(cards.quest);
    player.by = undefined;
    ask(player, { type: 'cards' });
    expect(last(player, 'refused')).toMatchObject({ problem: 'away' });
    expect(player.saved.has(CARDS_RECORD)).toBe(false);
  });

  it('stay in the drawer for a thin book', () => {
    const player = reader('a', cards.cards - 1);
    ask(player, { type: 'cards' });
    expect(last(player, 'cards')).toMatchObject({ thin: cards.cards - 1, left: cards.daily });
    expect(last(player, 'cards')?.card).toBeUndefined();
  });

  it('never tell the page the fish, before it is named', () => {
    const player = reader('a');
    ask(player, { type: 'cards' });
    const answer = answerOf(player);
    ask(player, { type: 'name', fish: wrongFor(player) });
    const heard = JSON.stringify(player.heard);
    expect(heard).not.toContain(answer);
    const name = CONTENT.fish.find(({ id }) => id === answer)?.name ?? '';
    expect(heard).not.toContain(name);
    for (const seed of readOwn(player.saved.get(OWN_RECORD)).values()) {
      expect(heard).not.toContain(String(seed));
    }
  });

  it('pay once for each, twelve in all over four days', () => {
    let player = reader('a');
    for (let day = 0; day < 4; day++) {
      for (let i = 0; i < cards.daily; i++) {
        ask(player, { type: 'cards' });
        const fish = answerOf(player);
        // The page is loaded again in the middle, and has the same card.
        const { lines } = last(player, 'cards')?.card ?? {};
        player = again(player);
        ask(player, { type: 'cards' });
        expect(last(player, 'cards')?.card?.lines).toEqual(lines);
        ask(player, { type: 'name', fish });
        expect(last(player, 'named')).toMatchObject({ right: true, fish });
        // Said twice, it is not paid twice.
        ask(player, { type: 'name', fish });
        expect(last(player, 'refused')).toMatchObject({ problem: 'none' });
      }
      ask(player, { type: 'cards' });
      expect(last(player, 'cards')).toMatchObject({ left: 0 });
      expect(last(player, 'cards')?.card).toBeUndefined();
      wall += DAY;
    }
    expect(player.paid).toEqual(Array.from({ length: cards.cards }, () => cards.pay));
    expect(player.did).toHaveLength(cards.cards);
    const { read } = readCards(player.saved.get(CARDS_RECORD));
    expect(new Set(read).size).toBe(cards.cards);
    ask(player, { type: 'cards' });
    expect(last(player, 'cards')).toMatchObject({ read: cards.cards, left: 0 });
  });

  it('go back after three wrong names, which take one of the day and nothing else', () => {
    const player = reader('a');
    ask(player, { type: 'cards' });
    const answer = answerOf(player);
    const wrong = wrongFor(player);
    for (let i = 1; i < cards.tries; i++) {
      ask(player, { type: 'name', fish: wrong });
      expect(last(player, 'named')).toMatchObject({ right: false, fish: wrong });
      expect(last(player, 'named')).not.toHaveProperty('was');
      expect(last(player, 'cards')?.card?.wrong).toBe(i);
    }
    ask(player, { type: 'name', fish: wrong });
    expect(last(player, 'named')).toMatchObject({ right: false, was: answer });
    expect(last(player, 'cards')).toMatchObject({ read: 0, left: cards.daily - 1 });
    expect(player.paid).toEqual([]);
    ask(player, { type: 'cards' });
    expect(last(player, 'cards')?.card).toBeDefined();
  });

  it('take no fish that is not in the book', () => {
    const player = reader('a');
    ask(player, { type: 'cards' });
    ask(player, { type: 'name', fish: CONTENT.fish.at(-1)?.id });
    expect(last(player, 'refused')).toMatchObject({ problem: 'none' });
    expect(last(player, 'cards')?.card?.wrong).toBe(0);
  });

  it('are others for two players with the same book, who do not disturb each other', () => {
    const both = [reader('a', 200), reader('b', 200)] as const;
    const about = both.map((player) => {
      ask(player, { type: 'cards' });
      return answerOf(player);
    });
    expect(about[0]).not.toBe(about[1]);
    const [a, b] = both;
    ask(a, { type: 'name', fish: about[0] });
    expect(b.heard.some(({ type }) => type === 'named')).toBe(false);
    expect(answerOf(b)).toBe(about[1]);
  });

  it('are counted for her errand, also if the server went down in between', () => {
    const player = reader('a');
    ask(player, { type: 'cards' });
    ask(player, { type: 'name', fish: answerOf(player) });
    player.errand = newQuest(cards.quest);
    ask(player, { type: 'cards' });
    expect(player.errand.count).toBe(1);
  });
});

// ------------------------------------------------------------ Nuisance

/** Lets time go by, a fifth of a second at a time. */
function pass(seconds: number, each?: () => void): void {
  for (let i = 0; i < seconds * 5; i++) {
    now += 0.2;
    wall += 200;
    each?.();
    asks.beast.tick();
  }
}
const spotNow = (player: Player) => {
  const { spot } = last(player, 'beast') ?? {};
  const at = daft.spots[spot ?? -1];
  if (!at) throw new Error('It is not there');
  return at;
};
/** Does whatever it wants until it has laughed. */
function playOut(player: Player, middle?: () => Player): Player {
  let who = player;
  for (let step = 0; step < 12; step++) {
    const wants = last(who, 'wants');
    const task = daft.tasks.find(({ id }) => id === wants?.task);
    if (!task || last(who, 'laughed')) break;
    const { x, z } = spotNow(who);
    const stand = (dx: number, dz: number, facing = Math.PI) =>
      Object.assign(who.seat.placed, { x: x + dx, z: z + dz, facing });
    stand(0, 2);
    who.seat.stillSince = performance.now() - 60_000;
    if (task.by === 'emote') asks.beast.emoted(who.seat, task.emote);
    if (task.by === 'back') stand(0, 2, 0);
    if (task.by === 'still' || task.by === 'back') pass(task.seconds + 0.6);
    let turn = 0;
    if (task.by === 'round') {
      pass(4 * task.turns + 0.6, () => {
        turn += Math.PI / 10;
        stand(Math.sin(turn) * 2, Math.cos(turn) * 2);
      });
      stand(0, 2);
    }
    if (task.by === 'off') {
      stand(0, task.metres + 1);
      pass(0.4);
      stand(0, 2);
    }
    pass(0.4);
    if (step === 0 && middle) who = middle();
  }
  return who;
}

describe('Nuisance', () => {
  function visitor(id: string): Player {
    const player = join(id);
    const { x, z } = spotNow(player);
    Object.assign(player.seat.placed, { x, z: z + 2, facing: Math.PI });
    return player;
  }

  beforeEach(() => {
    asks.beast.force(2);
  });

  it('laughs once each turn, and pays for it, through a reload', () => {
    let player = visitor('a');
    ask(player, { type: 'daft', size: 'daft' });
    expect(last(player, 'wants')).toMatchObject({ at: 0, of: daft.asks.daft.tasks });
    player = playOut(player, () => {
      const back = again(player);
      expect(last(back, 'wants')).toMatchObject({ at: 1 });
      return back;
    });
    const { share } = daft.asks.daft;
    expect(player.paid).toEqual([{ coins: 10_000 * share, xp: 12_000 * share }]);
    expect(player.did).toEqual([['daft', 1]]);
    ask(player, { type: 'daft', size: 'small' });
    expect(last(player, 'refused')).toMatchObject({ about: 'beast', problem: 'had' });
    player = again(player);
    ask(player, { type: 'daft', size: 'small' });
    expect(last(player, 'refused')).toMatchObject({ problem: 'had' });
  });

  it('loses interest in whoever does nothing or goes away, and pays nothing', () => {
    const [a, b] = [visitor('a'), visitor('b')];
    for (const one of [a, b]) ask(one, { type: 'daft', size: 'small' });
    b.seat.placed.x += daft.leash + 1;
    pass(1);
    expect(last(b, 'bored')).toBeDefined();
    expect(last(a, 'bored')).toBeUndefined();
    // In front of it, out of reach of any task that would be done by standing there.
    a.seat.placed.z += daft.reach + 1;
    pass(daft.within);
    expect(last(a, 'bored')).toBeDefined();
    expect([...a.paid, ...b.paid]).toEqual([]);
    ask(b, { type: 'daft', size: 'small' });
    expect(last(b, 'refused')).toMatchObject({ problem: 'away' });
  });

  it('plays with two at once, each by themselves', () => {
    const [a, b] = [visitor('a'), visitor('b')];
    ask(a, { type: 'daft', size: 'daft' });
    ask(b, { type: 'daft', size: 'daft' });
    const before = b.heard.length;
    asks.beast.emoted(a.seat, 'bow');
    pass(0.2);
    expect(b.heard.slice(before).filter(({ type }) => type === 'wants')).toEqual([]);
    ask(a, { type: 'daft', size: 'small' });
    // A second word changes nothing.
    expect(last(a, 'wants')).toMatchObject({ of: daft.asks.daft.tasks });
  });

  it('has laughed enough after so many times in a day', () => {
    let player = visitor('a');
    for (let i = 0; i < daft.daily; i++) {
      player.heard.length = 0;
      asks.beast.force(i);
      asks.beast.tick();
      const { x, z } = spotNow(player);
      Object.assign(player.seat.placed, { x, z: z + 2 });
      ask(player, { type: 'daft', size: 'small' });
      player = playOut(player);
      expect(last(player, 'laughed')).toBeDefined();
    }
    asks.beast.force(6);
    asks.beast.tick();
    const { x, z } = spotNow(player);
    Object.assign(player.seat.placed, { x, z: z + 2 });
    ask(player, { type: 'daft', size: 'small' });
    expect(last(player, 'refused')).toMatchObject({ problem: 'full' });
    expect(player.saved.get(DAFT_RECORD)?.count).toBe(daft.daily);
  });
});

// ------------------------------------------------------------ the window

describe('the window of the root', () => {
  function owner(id: string, drops = rootWindow.drops.length): Player {
    const player = join(id);
    player.places = rootWindow.drops.slice(0, drops).map(({ place }) => place);
    player.room = 'lamp-room';
    Object.assign(player.seat.placed, { x: rootWindow.x, z: rootWindow.z });
    return player;
  }
  function solve(player: Player): void {
    ask(player, { type: 'shut', panes: [0, 1, 2, 3, 4, 5] });
    const seed = readOwn(player.saved.get(OWN_RECORD)).get('root-window') ?? 0;
    ask(player, { type: 'shut', panes: windowAnswer(rootWindow, seed) });
  }

  it('needs all six drops, and somebody by it', () => {
    const player = owner('a', 5);
    ask(player, { type: 'window' });
    expect(last(player, 'window')).toMatchObject({ solved: false, set: [] });
    expect(last(player, 'window')?.drops).toHaveLength(5);
    ask(player, { type: 'shut', panes: [1, 0, 2, 3, 4, 5] });
    expect(last(player, 'refused')).toMatchObject({ about: 'window', problem: 'none' });
    player.places = rootWindow.drops.map(({ place }) => place);
    asks.window.found(player.seat, rootWindow.drops[5]?.place ?? '');
    expect(last(player, 'drop')).toMatchObject({ count: 6 });
    player.room = undefined;
    ask(player, { type: 'shut', panes: [1, 0, 2, 3, 4, 5] });
    expect(last(player, 'refused')).toMatchObject({ problem: 'away' });
  });

  it('says how many sit right and not which, keeps the tries, and pays once', () => {
    let player = owner('a');
    ask(player, { type: 'shut', panes: [0, 1, 2, 3, 4, 5] });
    expect(last(player, 'window')).toMatchObject({ right: 0, shuts: 1 });
    player = again(player);
    expect(last(player, 'window')).toMatchObject({ right: 0, shuts: 1, solved: false });
    solve(player);
    expect(player.paid).toEqual([rootWindow.pay]);
    player = again(player);
    ask(player, { type: 'shut', panes: [0, 1, 2, 3, 4, 5] });
    expect(last(player, 'refused')).toMatchObject({ problem: 'none' });
    expect(player.paid).toHaveLength(1);
    expect(player.saved.get(WINDOW_RECORD)?.done).toBe(true);
  });

  it('gives one of them the sky of a night, and somebody else the next', () => {
    const [a, b] = [owner('a'), owner('b')];
    for (const one of [a, b]) solve(one);
    hour = 12;
    ask(a, { type: 'pick', drop: 'ice' });
    expect(last(a, 'refused')).toMatchObject({ problem: 'day' });
    hour = 23;
    ask(a, { type: 'pick', drop: 'candle' });
    expect(last(a, 'refused')).toMatchObject({ problem: 'same' });
    isHeld = true;
    ask(a, { type: 'pick', drop: 'ice' });
    expect(last(a, 'refused')).toMatchObject({ problem: 'held' });
    isHeld = false;
    ask(a, { type: 'pick', drop: 'ice' });
    expect(weather).toBe('rain');
    for (const one of [a, b]) {
      expect(last(one, 'picked')).toEqual({ type: 'picked', who: 'a', drop: 'ice' });
    }
    ask(b, { type: 'pick', drop: 'rust' });
    expect(last(b, 'refused')).toMatchObject({ problem: 'taken' });
    hour = 12;
    asks.window.tick();
    hour = 23;
    ask(a, { type: 'pick', drop: 'rust' });
    expect(last(a, 'refused')).toMatchObject({ problem: 'yours' });
    // Left to itself it picks what there is not.
    ask(b, { type: 'pick', drop: 'dusk' });
    expect(weather).toBe('clear');
    expect(last(a, 'picked')).toEqual({ type: 'picked', who: 'b', drop: 'candle' });
  });

  it('is no use to whoever has not solved it', () => {
    const player = owner('a');
    ask(player, { type: 'pick', drop: 'ice' });
    expect(last(player, 'refused')).toMatchObject({ problem: 'none' });
    expect(weather).toBe('clear');
  });
});
