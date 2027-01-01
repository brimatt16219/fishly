import { CLOAKROOM, ENCHANTS } from '@fishly/content';
import { CLOAKS_RECORD, type MidwayMessage, newQuest, type QuestRecord } from '@fishly/shared';
import { describe, expect, it } from 'vitest';
import type { Around } from './around.ts';
import { Cloakroom } from './Cloakroom.ts';
import type { Seat } from './IslandRoom.ts';

const pool = { area: CLOAKROOM.area, habitat: CLOAKROOM.habitat };
const swimming = { habitat: CLOAKROOM.swimming };
const ids = ENCHANTS.map(({ id }) => id);
const [a = '', b = ''] = ids;

function room(found: readonly string[] = [], drawn: readonly string[] = []) {
  const said: MidwayMessage[] = [];
  const kept: { record: QuestRecord; more?: { pay?: { coins: number }; things?: object[] } }[] = [];
  const time = { now: 0 };
  const at = { near: true };
  const got = { coins: 0, xp: 0, decor: [] as string[] };
  const seat = {
    id: 'a',
    altar: { drawn, view: () => ({ rod: { first: b } }) },
    bag: { refund: (coins: number) => (got.coins += coins) },
    host: { gainXp: (xp: number) => (got.xp += xp) },
  } as unknown as Seat;
  const store = {
    setQuest: (_: string, record: QuestRecord, more?: (typeof kept)[number]['more']) =>
      kept.push({ record, ...(more && { more }) }),
  };
  const around = {
    content: { enchants: ENCHANTS },
    stands: () => at.near,
    bagChanged: () => undefined,
    send: (_: Seat, __: string, message: MidwayMessage) => said.push(message),
    write: (_: Seat, run: (to: typeof store, who: string) => void) => run(store, 'who'),
  };
  const cloakroom = new Cloakroom(around as unknown as Around, {
    now: () => time.now,
    roll: () => 0,
    addDecor: (_, id) => got.decor.push(id),
  });
  cloakroom.arrived(seat, [{ ...newQuest(CLOAKS_RECORD), found: [...found] }]);
  return { cloakroom, seat, said, kept, time, at, got, last: () => said.at(-1) };
}

describe('the Cloakroom of a room', () => {
  it('lets them swim for whoever rings beside the bell and has any, and for no longer than it says', () => {
    const { cloakroom, seat, time, at, last } = room();
    cloakroom.ring(seat);
    expect(last()).toEqual({ type: 'refused', problem: 'pegs' });
    cloakroom.hang(seat, [a]);
    at.near = false;
    cloakroom.ring(seat);
    expect(last()).toEqual({ type: 'refused', problem: 'away' });
    at.near = true;
    cloakroom.ring(seat);
    expect(last()).toMatchObject({ type: 'cloaks', hung: [a], swim: CLOAKROOM.swims });
    expect(cloakroom.water('a', pool).habitat).toBe(CLOAKROOM.swimming);
    expect(cloakroom.water('somebody-else', pool)).toBe(pool);
    cloakroom.ring(seat);
    expect(last()).toEqual({ type: 'refused', problem: 'swims' });
    time.now = CLOAKROOM.swims + 1;
    expect(cloakroom.water('a', pool)).toBe(pool);
  });

  it('knows what was given up before it kept count, and keeps the next', () => {
    const { cloakroom, seat, kept, last } = room([], [a, b]);
    // The rod still wears the other.
    expect(last()).toMatchObject({ hung: [a] });
    cloakroom.hang(seat, [null]);
    cloakroom.hang(seat, [a]);
    expect(kept).toHaveLength(0);
    cloakroom.hang(seat, [b]);
    expect(kept.at(-1)?.record.found).toEqual([a, b]);
    expect(kept.at(-1)?.more).toBeUndefined();
  });

  it('pays for each once, and gives the keepsake once', () => {
    const { at: most, decor } = CLOAKROOM.keepsake;
    const hung = ids.slice(0, most + 1);
    const { cloakroom, seat, kept, got, last } = room(hung);
    cloakroom.landed(seat, pool);
    expect(got.coins).toBe(0);
    for (let i = 0; i <= most; i++) cloakroom.landed(seat, swimming);
    expect(kept.map(({ record }) => record.count)).toEqual(hung.map((_, i) => i + 1));
    expect(got).toEqual({
      coins: CLOAKROOM.met.coins * hung.length,
      xp: CLOAKROOM.met.xp * hung.length,
      decor: [decor],
    });
    expect(kept.flatMap(({ more }) => more?.things ?? [])).toEqual([{ kind: 'decor', id: decor }]);
    cloakroom.landed(seat, swimming);
    expect(last()).toEqual({ type: 'whisper', enchant: hung[0] });
    expect(kept).toHaveLength(hung.length);
  });
});
