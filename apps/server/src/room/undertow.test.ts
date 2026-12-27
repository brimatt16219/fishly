import { type Note, UNDERTOW } from '@fishly/content';
import { WALL_TUNE } from '@fishly/content/secret';
import type { MidwayMessage } from '@fishly/shared';
import { beforeEach, describe, expect, it } from 'vitest';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';
import { Undertow } from './Undertow.ts';

const { plug, tune, fleet, area } = UNDERTOW;

interface Player {
  seat: Seat;
  room: string | undefined;
  heard: MidwayMessage[];
  did: string[];
  pulled: number;
}

let now = 0;
let suited = false;
let players: Player[] = [];
let undertow: Undertow;
const of = (seat: Seat): Player => {
  const found = players.find((one) => one.seat === seat);
  if (!found) throw new Error('Nobody of that name is here');
  return found;
};

function join(id: string, room?: string): Player {
  const player: Player = {
    room,
    heard: [],
    did: [],
    pulled: 0,
    seat: {
      id,
      placed: { x: 0, z: 0, facing: 0 },
      host: {
        busy: false,
        pullIn: () => {
          player.pulled += 1;
        },
      },
    } as unknown as Seat,
  };
  players.push(player);
  return player;
}
const stand = ({ seat }: Player, { x, z }: { x: number; z: number }) =>
  Object.assign(seat.placed, { x, z });
const busy = ({ seat }: Player, is: boolean) => Object.assign(seat.host, { busy: is });
const last = ({ heard }: Player, type: MidwayMessage['type']) =>
  heard.filter((one) => one.type === type).at(-1);
/** So many seconds go by. */
const pass = (seconds: number) => {
  for (let i = 0; i < seconds; i++) {
    now += 1;
    undertow.tick();
  }
};

beforeEach(() => {
  now = 1000;
  suited = false;
  players = [];
  const around = {
    seats: () => players.map(({ seat }) => seat),
    seat: (id: string) => players.find(({ seat }) => seat.id === id)?.seat,
    send: (seat: Seat, _channel: string, message: MidwayMessage) => of(seat).heard.push(message),
    isTrading: () => false,
  } as unknown as Around;
  undertow = new Undertow(around, UNDERTOW, {
    now: () => now,
    roll: () => 0,
    wall: WALL_TUNE,
    roomOf: (seat) => of(seat).room,
    hasSuit: () => suited,
    setDown: (seat, to) => {
      stand(of(seat), to);
      of(seat).room = to === plug.drops ? fleet.room : plug.bowl;
    },
    did: (seat, act) => of(seat).did.push(act),
  });
});

const raise = () => {
  for (let i = 0; i < plug.links; i++) undertow.landed('falls-top');
};

describe('the plug', () => {
  it('is pulled once the whole chain is up, whoever landed the fish', () => {
    const a = join('a', plug.bowl);
    stand(a, plug.chain);
    expect(undertow.pull(a.seat)).toBe('short');
    raise();
    expect(last(a, 'chain')).toMatchObject({ up: plug.links });
    expect(undertow.pull(a.seat)).toBeUndefined();
    expect(undertow.isOut).toBe(true);
    expect(a.did).toEqual(['plug']);
    expect(undertow.pull(a.seat)).toBe('pulled');
    undertow.landed('falls-top');
    expect(last(a, 'chain')).toMatchObject({ up: 0 });
  });

  it('is not pulled from afar', () => {
    const a = join('a', plug.bowl);
    raise();
    expect(undertow.pull(a.seat)).toBe('away');
  });

  it('goes back in by itself, and sets everybody down but whoever has a fish on', () => {
    const [a, b] = [join('a', plug.bed), join('b', plug.bed)];
    stand(a, plug.chain);
    raise();
    undertow.pull(a.seat);
    busy(b, true);
    pass(plug.lasts - 1);
    expect(a.heard.filter((one) => one.type === 'chain' && one.warns)).toHaveLength(1);
    expect(a.room).toBe(plug.bed);
    pass(1);
    expect(undertow.isOut).toBe(false);
    expect(a.room).toBe(plug.bowl);
    expect(b.room).toBe(plug.bed);
    busy(b, false);
    pass(1);
    expect(b.room).toBe(plug.bowl);
    expect(last(b, 'washed')).toEqual({ type: 'washed', to: 'landing' });
  });

  it('sets down whoever comes back into the bed of a room that has just opened', () => {
    const a = join('a', plug.bed);
    pass(1);
    expect(a.room).toBe(plug.bowl);
  });

  it('lets on down the drain only whoever can breathe there', () => {
    const a = join('a', plug.bed);
    stand(a, plug.drain);
    expect(undertow.down(a.seat)).toBe('suit');
    suited = true;
    busy(a, true);
    expect(undertow.down(a.seat)).toBe('busy');
    busy(a, false);
    expect(undertow.down(a.seat)).toBeUndefined();
    expect(a.room).toBe(fleet.room);
  });
});

describe('the tune', () => {
  const at = (player: Player, note: Note) => {
    const pipe = tune.pipes.find((one) => one.note === note);
    if (pipe) stand(player, pipe);
    return undertow.strike(player.seat, note);
  };
  const water = ({ seat }: Player) =>
    undertow.water({ area, habitat: tune.water }, { x: 0, z: 0 }, seat).habitat;

  it('is one player’s own, and so is the voice that comes of it', () => {
    const [a, b] = [join('a', tune.room), join('b', tune.room)];
    at(a, 'high');
    expect(last(a, 'tune')).toMatchObject({ heard: 'asks', notes: ['high', 'low', 'low', 'low'] });
    expect(last(b, 'tune')).toBeUndefined();
    expect(last(b, 'struck')).toEqual({ type: 'struck', note: 'high' });
    at(b, 'low');
    for (const note of ['high', 'low', 'low', 'low'] as const) at(a, note);
    expect(a.did).toEqual(['tune']);
    expect([water(a), water(b)]).toEqual(['rehearsal-high', tune.water]);
    pass(tune.lasts);
    expect(water(a)).toBe(tune.water);
    expect(last(a, 'voice')).toEqual({ type: 'voice' });
  });

  it('is forgotten after a while, and by whoever leaves the room', () => {
    const a = join('a', tune.room);
    at(a, 'low');
    pass(tune.forgets + 1);
    expect(last(a, 'tune')).toMatchObject({ heard: 'forgotten' });
    for (const note of WALL_TUNE) at(a, note);
    expect(water(a)).toBe(tune.chord);
    a.room = 'choir-nave';
    pass(1);
    expect(water(a)).toBe(tune.water);
  });

  it('is not played from afar', () => {
    const a = join('a', tune.room);
    expect(undertow.strike(a.seat, 'low')).toBe('away');
  });
});

describe('the fleet', () => {
  const level = (player: Player) => {
    // From 0, 2, 1 to all at the hold.
    fleet.ships.forEach(({ capstan }, i) => {
      stand(player, capstan);
      for (let turns = [2, 0, 1][i] ?? 0; turns > 0; turns--) undertow.haul(player.seat);
    });
  };

  it('is dressed for a while once all three show the same deck, for everybody who is there', () => {
    const [a, b, c] = [join('a', fleet.room), join('b', fleet.room), join('c')];
    level(a);
    expect(last(b, 'fleet')).toMatchObject({ decks: [2, 2, 2], stays: fleet.lasts });
    expect([a.did, b.did, c.did]).toEqual([['dress'], ['dress'], []]);
    const spot = { x: a.seat.placed.x, z: a.seat.placed.z - 5 };
    const cast = () => undertow.water({ area, habitat: 'galley-window' }, spot).habitat;
    expect(cast()).toBe(fleet.dressed);
    expect(undertow.haul(a.seat)).toBe('dressed');
    pass(fleet.lasts);
    expect(cast()).not.toBe(fleet.dressed);
    expect(last(b, 'fleet')).toMatchObject({ over: true });
  });

  it('is not hauled from under a fish, and brings in a line that only lies there', () => {
    const [a, b] = [join('a', fleet.room), join('b', fleet.room)];
    const capstan = fleet.ships[1]?.capstan ?? { x: 0, z: 0 };
    stand(a, capstan);
    undertow.thrown('b', capstan.x, capstan.z - 5);
    busy(b, true);
    expect(undertow.haul(a.seat)).toBe('landing');
    busy(b, false);
    expect(undertow.haul(a.seat)).toBeUndefined();
    expect(b.pulled).toBe(1);
    // Somebody who has gone holds nothing up.
    undertow.left(b.seat);
    undertow.haul(a.seat);
    expect(b.pulled).toBe(1);
  });

  it('rests after a haul while somebody else has a line there, and not for whoever is alone', () => {
    const [a, b] = [join('a', fleet.room), join('b', fleet.room)];
    const capstan = fleet.ships[1]?.capstan ?? { x: 0, z: 0 };
    stand(a, capstan);
    expect(undertow.haul(a.seat)).toBeUndefined();
    // Their own line holds nothing up, and nor does an empty water.
    undertow.thrown('a', capstan.x, capstan.z - 5);
    expect(undertow.haul(a.seat)).toBeUndefined();
    undertow.thrown('b', capstan.x, capstan.z - 5);
    pass(fleet.rests - 1);
    expect(undertow.haul(a.seat)).toBe('landing');
    expect(b.pulled).toBe(0);
    pass(1);
    expect(undertow.haul(a.seat)).toBeUndefined();
    expect(b.pulled).toBe(1);
  });
});
