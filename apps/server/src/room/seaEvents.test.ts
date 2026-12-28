import { FISH, SEA_EVENTS } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import {
  comingAt,
  type MidwayMessage,
  type QuestRecord,
  readEvents,
  type SeaEventsView,
  tinyAt,
} from '@fishly/shared';
import { beforeEach, describe, expect, it } from 'vitest';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';
import { SeaEvents } from './SeaEvents.ts';

const { night, cake, tiny, joke, beside, rejoins } = SEA_EVENTS;
const MINUTE = 60_000;
const WAGE = { coins: 10_000, xp: 5000 };
/** As a new round of everything begins. */
const ROUND = Math.ceil(Date.UTC(2026, 11, 27, 9) / (cake.round.every * 1000));
const DAWN = ROUND * cake.round.every * 1000;
const CAKE = DAWN + cake.round.after * 1000 + 1000;

const clock = { ms: DAWN, hour: 12 };
beforeEach(() => {
  clock.ms = DAWN;
  clock.hour = 12;
});

const plain = FISH.filter(({ rarity }) => cake.takes.includes(rarity)).map(({ id }) => id);
const legend = FISH.find(({ rarity }) => rarity === 'legendary')?.id ?? '';

interface Player {
  seat: Seat;
  bag: { id: string; fishId: string; favourite: boolean }[];
  record: QuestRecord | undefined;
  coins: number;
  pays: number;
}

function player(id: string, kinds: readonly string[] = []): Player {
  const bag = kinds.map((fishId, i) => ({ id: `${id}-${i}`, fishId, favourite: false }));
  const seat = {
    id,
    playerId: id,
    placed: { x: 0, z: 0, facing: 0 },
    bag: {
      get list() {
        return [...bag];
      },
      handOver: (ids: string[]) => {
        for (const gone of ids) {
          bag.splice(
            bag.findIndex((one) => one.id === gone),
            1,
          );
        }
      },
    },
  } as unknown as Seat;
  return { seat, bag, record: undefined, coins: 0, pays: 0 };
}

const stand = ({ seat }: Player, at: { x: number; z: number }) =>
  Object.assign(seat.placed, { x: at.x, z: at.z });

/** A sea with these in it. What the database keeps stands in each `Player`, for the next sea. */
function sea(players: Player[], friends = false) {
  const said: { to: string; message: MidwayMessage }[] = [];
  const of = (seat: Seat) => players.find((one) => one.seat === seat) as Player;
  const around = {
    content: CONTENT,
    seats: () => players.map(({ seat }) => seat),
    isTrading: () => false,
    areFriends: () => friends,
    bagChanged: () => undefined,
    send: (to: Seat, _: string, message: MidwayMessage) => said.push({ to: to.id, message }),
  } as unknown as Around;
  const events = new SeaEvents(around, SEA_EVENTS, {
    now: () => clock.ms / 1000,
    clock: () => clock.ms,
    wall: () => clock.ms,
    hour: () => clock.hour,
    wage: () => WAGE,
    keep: (seat, record, { pay }) => {
      const one = of(seat);
      // As the database has it: a count that did not grow is refused.
      if (record.count <= (one.record?.count ?? 0)) throw new Error('written twice');
      one.record = record;
      if (!pay) return;
      one.coins += pay.coins;
      one.pays += 1;
    },
    nameOf: ({ id }) => id,
  });
  const join = (one: Player) => {
    if (!players.includes(one)) players.push(one);
    events.arrived(one.seat, one.record ? [one.record] : []);
  };
  const leave = (one: Player) => {
    players.splice(players.indexOf(one), 1);
    events.left(one.seat);
  };
  for (const one of players) join(one);
  /** Seconds go by, with a tick in each. */
  const pass = (seconds: number) => {
    for (let i = 0; i < seconds; i++) {
      clock.ms += 1000;
      events.tick();
    }
  };
  const view = (one: Player): SeaEventsView => {
    said.length = 0;
    events.greet(one.seat);
    return said[0]?.message as unknown as SeaEventsView;
  };
  const land = (one: Player, fishId = plain[0] as string, at = { x: 0, z: 0 }, grams = 100) =>
    events.landed(one.seat, { fishId, grams }, at);
  events.tick();
  return { events, said, join, leave, pass, view, land };
}

const pays = (share: number) => Math.round(WAGE.coins * share);

describe('the night of small lights', () => {
  const evening = (room: ReturnType<typeof sea>) => {
    clock.hour = night.from;
    room.pass(1);
  };

  it('is built to its end by one player alone, and pays them once', () => {
    const a = player('a');
    const room = sea([a]);
    evening(room);
    expect(room.view(a).night).toMatchObject({ step: 0, needs: night.needs.least });
    for (let i = 0; i < night.steps * night.needs.least; i++) room.land(a);
    expect(room.view(a).night?.step).toBe(night.steps);
    expect(a.coins).toBe(pays(night.pay));
    for (let i = 0; i < 5; i++) room.land(a);
    clock.hour = 6;
    room.pass(2);
    expect(a.pays).toBe(1);
    expect(room.view(a).night).toBeUndefined();
  });

  it('gives whoever does nothing sooner bites and no pay, and a late one a share for their fish', () => {
    const [a, idle, late] = [player('a'), player('idle'), player('late')];
    const room = sea([a, idle]);
    evening(room);
    for (let i = 0; i < 6; i++) room.land(a);
    room.join(late);
    room.land(late);
    for (let i = 0; i < 20; i++) room.land(a);
    expect(room.events.wait({ x: 0, z: 0 })).toBeCloseTo(1 - night.steps * night.sooner);
    expect(idle.pays).toBe(0);
    expect(late.coins).toBe(pays(night.pay / night.whole));
    expect(a.coins).toBe(pays(night.pay));
  });

  it('counts the fish of whoever loads the page again only once', () => {
    const a = player('a');
    const room = sea([a]);
    evening(room);
    room.land(a);
    const before = room.view(a).night;
    for (let i = 0; i < 5; i++) {
      room.leave(a);
      room.join(a);
    }
    expect(room.view(a).night).toEqual(before);
  });

  it('pays at dawn for the steps that were done', () => {
    const a = player('a');
    const room = sea([a]);
    evening(room);
    for (let i = 0; i < 4; i++) room.land(a);
    clock.hour = 5;
    room.pass(1);
    expect(a.coins).toBe(pays((night.pay * 2) / night.steps));
  });

  it('comes once in a round, and not to a sea that opens in the middle of a night', () => {
    clock.hour = 22;
    const a = player('a');
    const room = sea([a]);
    room.pass(3);
    expect(room.view(a).night).toBeUndefined();
    clock.hour = 12;
    room.pass(1);
    evening(room);
    expect(room.view(a).night).toBeDefined();
    clock.hour = 12;
    room.pass(1);
    evening(room);
    expect(room.view(a).night).toBeUndefined();
  });

  it('goes on in a new sea after a restart, and a paid one pays nobody again', () => {
    const a = player('a');
    const first = sea([a]);
    evening(first);
    for (let i = 0; i < 4; i++) first.land(a);
    const second = sea([a]);
    expect(second.view(a).night).toMatchObject({ mine: 4, step: 2 });
    for (let i = 0; i < 12; i++) second.land(a);
    expect(a.pays).toBe(1);
    const third = sea([a]);
    third.pass(2);
    for (let i = 0; i < 20; i++) third.land(a);
    expect(a.pays).toBe(1);
  });
});

describe('the cake of many fish', () => {
  const bakeAll = (room: ReturnType<typeof sea>, one: Player) => {
    let baked = 0;
    for (const { id } of [...one.bag]) if (!room.events.bake(one.seat, id)) baked += 1;
    return baked;
  };

  it('is done by one player alone within its time, from what they have', () => {
    clock.ms = CAKE;
    const a = player('a', plain.slice(0, cake.needs));
    const room = sea([a]);
    expect(room.events.bake(a.seat, 'a-0')).toBe('away');
    stand(a, cake.table);
    expect(bakeAll(room, a)).toBe(cake.each);
    expect(room.events.bake(a.seat, 'a-3')).toBe('share');
    for (let i = cake.each; i < cake.needs; i++) {
      room.pass(cake.more);
      expect(bakeAll(room, a)).toBe(1);
    }
    expect(room.view(a).cake).toMatchObject({ done: true, had: true });
    expect(a.coins).toBe(pays(cake.pay));
    expect(clock.ms).toBeLessThan(CAKE + (cake.round.lasts * 1000) / 2);
    expect(room.events.slice(a.seat)).toBe('had');
  });

  it('takes no second of a kind, no rare thing, nothing that is not theirs', () => {
    clock.ms = CAKE;
    const [kind] = plain as [string];
    const a = player('a', [kind, kind, legend]);
    const room = sea([a]);
    stand(a, cake.table);
    expect(room.events.bake(a.seat, 'a-0')).toBeUndefined();
    expect(room.events.bake(a.seat, 'a-1')).toBe('kind');
    expect(room.events.bake(a.seat, 'a-2')).toBe('kind');
    expect(room.events.bake(a.seat, 'a-0')).toBe('spare');
    expect(room.events.bake(a.seat, 'b-0')).toBe('spare');
    expect(a.bag).toHaveLength(2);
  });

  it('gives each who helped a share, and whoever comes by a small one, once', () => {
    clock.ms = CAKE;
    const helpers = [0, 1, 2].map((i) => player(`h${i}`, plain.slice(i * 3, i * 3 + 3)));
    const guest = player('guest');
    const room = sea([...helpers, guest]);
    stand(guest, cake.table);
    expect(room.events.slice(guest.seat)).toBe('unbaked');
    for (const one of helpers) {
      stand(one, cake.table);
      bakeAll(room, one);
    }
    for (const one of helpers) expect(one.coins).toBe(pays(cake.pay));
    // The ninth fish was not needed, and is still theirs.
    expect(helpers[2]?.bag).toHaveLength(1);
    expect(room.events.slice(guest.seat)).toBeUndefined();
    expect(room.events.slice(guest.seat)).toBe('had');
    expect(guest.coins).toBe(pays(cake.slice));
    // Out and in again, or in another sea: they have had it.
    room.leave(guest);
    room.join(guest);
    expect(room.events.slice(guest.seat)).toBe('had');
    expect(guest.pays).toBe(1);
  });

  it('pays a helper who was away as it was done, and what stood in it when the time was up', () => {
    clock.ms = CAKE;
    const [a, b] = [player('a', plain.slice(0, 3)), player('b', plain.slice(3, 8))];
    const room = sea([a, b]);
    for (const one of [a, b]) stand(one, cake.table);
    bakeAll(room, a);
    room.leave(a);
    room.pass(2 * cake.more);
    bakeAll(room, b);
    expect(a.pays).toBe(0);
    room.join(a);
    expect(a.coins).toBe(pays(cake.pay));

    clock.ms = CAKE + cake.round.every * 1000;
    const c = player('c', plain.slice(0, 2));
    const other = sea([c]);
    stand(c, cake.table);
    bakeAll(other, c);
    other.pass(cake.round.lasts);
    expect(c.coins).toBe(pays((cake.pay * 2) / cake.needs));
    expect(other.events.bake(c.seat, 'c-0')).toBe('baked');
  });

  it('pays whoever left it and comes back after its time for each of their fish', () => {
    clock.ms = CAKE;
    const a = player('a', plain.slice(0, 2));
    const room = sea([a]);
    stand(a, cake.table);
    bakeAll(room, a);
    room.leave(a);
    room.pass(cake.round.lasts);
    room.join(a);
    room.leave(a);
    room.join(a);
    expect(a.pays).toBe(1);
    expect(a.coins).toBe(pays((cake.pay * 2) / cake.needs));
  });

  it('stands as it was after a restart, for those who come back', () => {
    clock.ms = CAKE;
    const [a, b] = [player('a', plain.slice(0, 3)), player('b', plain.slice(3, 8))];
    const room = sea([a, b]);
    for (const one of [a, b]) {
      stand(one, cake.table);
      bakeAll(room, one);
    }
    const next = sea([a, b]);
    expect(next.view(a).cake?.kinds).toHaveLength(6);
    next.pass(2 * cake.more);
    bakeAll(next, b);
    expect([a.pays, b.pays]).toEqual([1, 1]);
    // Paid, so in a sea that opens after that it is done.
    const third = sea([a]);
    expect(third.view(a).cake).toMatchObject({ done: true, had: true });
    third.pass(3);
    expect(a.pays).toBe(1);
  });
});

describe('the tiny festivals', () => {
  /** The start of the next one with this id. */
  const begin = (id: string) => {
    for (let at = DAWN; ; at += tiny.round.every * 1000) {
      const now = tinyAt(tiny, at + 1000);
      if (now?.festival.id !== id) continue;
      clock.ms = at + 1000;
      return now.festival;
    }
  };

  it('pays for three fish of ones own by its pole, once, and lights its lamps for all', () => {
    const { pole } = begin('small-fry');
    const [a, idle] = [player('a'), player('idle')];
    const room = sea([a, idle]);
    expect(room.events.wait(pole)).toBe(tiny.wait);
    expect(room.events.wait({ x: pole.x + tiny.radius + 1, z: pole.z })).toBeUndefined();
    room.land(a, plain[0], pole, 4000);
    room.land(a, plain[0], { x: pole.x + tiny.radius + 1, z: pole.z });
    expect(room.view(a).tiny?.mine).toHaveLength(0);
    for (let i = 0; i < 9; i++) room.land(a, plain[0], pole);
    expect(a.coins).toBe(pays(tiny.pay));
    expect(a.pays).toBe(1);
    expect(idle.pays).toBe(0);
    expect(room.events.wait(pole)).toBe(tiny.allLit);
    room.pass(tiny.round.lasts);
    expect(room.events.wait(pole)).toBeUndefined();
    expect(room.view(a).tiny).toBeUndefined();
  });

  it('wants three kinds where no two may be alike', () => {
    const { pole } = begin('no-two');
    const a = player('a');
    const room = sea([a]);
    for (let i = 0; i < 6; i++) room.land(a, plain[0], pole);
    expect(room.view(a).tiny?.mine).toEqual([plain[0]]);
    room.land(a, plain[1], pole);
    room.land(a, plain[2], pole);
    expect(a.pays).toBe(1);
  });

  it('is put right by one alone who brings each part, and then is a festival like any', () => {
    const { pole, broken } = begin('mend');
    const a = player('a');
    const room = sea([a]);
    room.land(a, plain[0], pole);
    expect(room.view(a).tiny?.lit).toBe(0);
    expect(room.events.wait(pole)).toBeUndefined();
    for (const part of broken?.parts ?? []) {
      stand(a, part);
      expect(room.events.mend(a.seat)).toBeUndefined();
      expect(room.events.mend(a.seat)).toBe('away');
      stand(a, pole);
      expect(room.events.mend(a.seat)).toBeUndefined();
    }
    expect(room.view(a).tiny).toMatchObject({ lit: 4, had: true });
    expect(room.view(a).tiny?.parts).toBeUndefined();
    expect(room.events.mend(a.seat)).toBe('mended');
    expect(a.pays).toBe(1);
    expect(room.events.wait(pole)).toBe(tiny.wait);
    room.pass(tiny.round.lasts + 1);
    expect(room.view(a).tiny).toBeUndefined();
  });

  it('lets nobody keep a part from the others', () => {
    const { broken } = begin('mend');
    const [part] = broken?.parts ?? [];
    if (!part) throw new Error('It has no parts');
    const [a, b] = [player('a'), player('b')];
    const room = sea([a, b]);
    stand(a, part);
    stand(b, part);
    expect(room.events.mend(a.seat)).toBeUndefined();
    expect(room.events.mend(b.seat)).toBe('away');
    room.pass(tiny.carried + 1);
    expect(room.events.mend(a.seat)).toBe('rests');
    expect(room.events.mend(b.seat)).toBeUndefined();
    // Whoever leaves with it leaves it behind.
    room.leave(b);
    expect(room.events.mend(a.seat)).toBeUndefined();
    // Aboard, or through a door, it stays behind.
    Object.assign(a.seat, { inside: 'hall' });
    room.pass(1);
    expect(room.view(a).tiny?.parts?.[0]).toEqual({ x: part.x, z: part.z });
  });

  it('is not paid twice in two seas', () => {
    const { pole } = begin('dry-socks');
    const a = player('a');
    const first = sea([a]);
    for (let i = 0; i < 2; i++) first.land(a, plain[0], pole);
    clock.ms += 1000;
    const second = sea([a]);
    second.land(a, plain[0], pole);
    expect(a.pays).toBe(1);
    const third = sea([a]);
    for (let i = 0; i < 4; i++) third.land(a, plain[0], pole);
    expect(a.pays).toBe(1);
    expect(readEvents(a.record).tiny?.paid).toBe(true);
  });
});

describe('the hour the owner calls', () => {
  it('has its luck while it is on, ends by itself, and knows only its own', () => {
    const a = player('a');
    const room = sea([a]);
    const [first] = joke.jokes;
    room.events.setJoke({ id: 'coins', until: clock.ms + MINUTE });
    expect(room.events.luck).toBe(1);
    room.events.setJoke({ id: first?.id ?? '', until: clock.ms + MINUTE });
    expect(room.events.luck).toBe(first?.luck);
    expect(room.view(a).joke?.id).toBe(first?.id);
    room.pass(61);
    expect(room.events.luck).toBe(1);
    expect(room.view(a).joke).toBeUndefined();
  });
});

describe('beside a friend', () => {
  it('is a little XP while both land fish, near each other, and is told once', () => {
    const [a, b] = [player('a'), player('b')];
    const room = sea([a, b], true);
    expect(room.events.beside(a.seat)).toBe(1);
    room.land(a);
    expect(room.events.beside(a.seat)).toBe(1);
    room.land(b);
    room.said.length = 0;
    expect(room.events.beside(a.seat)).toBe(beside.xp);
    expect(room.events.beside(a.seat)).toBe(beside.xp);
    expect(room.said.filter(({ message }) => message.type === 'beside')).toHaveLength(1);
    stand(b, { x: beside.radius + 1, z: 0 });
    expect(room.events.beside(a.seat)).toBe(1);
    stand(b, { x: 0, z: 0 });
    clock.ms += (beside.seconds + 1) * 1000;
    room.land(a);
    expect(room.events.beside(a.seat)).toBe(1);
  });

  it('is nothing beside a stranger', () => {
    const [a, b] = [player('a'), player('b')];
    const room = sea([a, b]);
    room.land(a);
    room.land(b);
    expect(room.events.beside(a.seat)).toBe(1);
  });
});

describe('coming back', () => {
  it('brings nothing to a sea that has been open for a while', () => {
    clock.ms = CAKE - (rejoins + 60) * 1000;
    const other = sea([player('x')]);
    clock.ms = CAKE;
    other.events.tick();
    const a = player('a', plain.slice(0, 3));
    const room = sea([a]);
    stand(a, cake.table);
    for (const { id } of [...a.bag]) room.events.bake(a.seat, id);
    other.join(a);
    expect(other.view(a).cake).toMatchObject({ kinds: [], mine: 3 });
    expect(comingAt(cake.round, clock.ms)).toBeDefined();
  });
});
