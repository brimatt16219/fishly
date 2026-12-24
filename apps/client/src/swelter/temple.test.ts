import { RAIN_IDS, TEMPLE, TOWNSFOLK } from '@fishly/content';
import * as THREE from 'three/webgpu';
import { describe, expect, it, vi } from 'vitest';
import type { Sparks } from '../effects/Sparks';
import type { ModelLibrary } from '../models/ModelLibrary';
import { Noticing } from '../quests/Noticing';
import { type TempleEvents, TempleShow } from './TempleShow';

const models = {
  holds: () => true,
  spawn: () => new THREE.Group(),
} as unknown as ModelLibrary;
const sparks = { add: vi.fn(), howMany: () => 1, share: 1 } as unknown as Sparks;
const show = () => {
  const events = {
    play: vi.fn(),
    playAt: vi.fn(),
    say: vi.fn(),
    read: vi.fn(),
    ask: vi.fn(),
    isDone: () => false,
  } satisfies TempleEvents;
  return { events, temple: new TempleShow(models, sparks, events) };
};
const camera = new THREE.OrthographicCamera();
camera.position.set(10, 10, 10);
camera.lookAt(0, 0, 0);
camera.updateMatrixWorld();
const stand = (
  temple: TempleShow,
  room: string | undefined,
  { x, z }: { x: number; z: number },
) => {
  for (let i = 1; i < 20; i++) {
    const player = new THREE.Vector3(x, 1, z);
    temple.update({ delta: 0.1, seconds: i / 10, player, camera, room });
  }
};
const room = (i: number): string => TEMPLE.rains[i]?.room ?? '';

describe('the temple as a page shows it', () => {
  it('has a button for what is in reach, and none once the rain is back', () => {
    const { temple, events } = show();
    const { chain, stones } = TEMPLE.downpour;
    stand(temple, room(1), chain);
    temple.hear({ type: 'downpour', level: 0, mark: null, struck: [] });
    const use = temple.use(chain.x + 0.5, chain.z);
    expect(use?.also).toBeUndefined();
    use?.use();
    expect(events.ask).toHaveBeenCalledWith({ type: 'chain', up: true });
    temple.hear({ type: 'downpour', level: 2, mark: 3, struck: [] });
    temple.use(chain.x + 0.5, chain.z)?.also?.use();
    expect(events.ask).toHaveBeenLastCalledWith({ type: 'chain', up: false });
    const [stone] = stones;
    if (!stone) throw new Error('No stone');
    expect(temple.use(stone.x, stone.z)?.label).toBe('Touch the frog');
    temple.hear({ type: 'rains', back: ['downpour'], wheel: null });
    expect(temple.use(chain.x, chain.z)).toBeUndefined();
  });

  it('keeps what was told of a room just before it is walked into', () => {
    const { temple } = show();
    const { drizzle } = TEMPLE;
    const rings = Array.from({ length: drizzle.columns * drizzle.rows }, () => true);
    temple.hear({ type: 'drizzle', rings, rows: 0 });
    vi.mocked(sparks.add).mockClear();
    stand(temple, room(0), drizzle.back);
    expect(sparks.add).toHaveBeenCalled();
  });

  it('turns the wheel only with all five, one field on or one back', () => {
    const { temple, events } = show();
    const { x, z } = TEMPLE.wheel;
    stand(temple, 'round-hall', TEMPLE.wheel);
    temple.hear({ type: 'rains', back: ['steam'], wheel: null });
    temple.use(x + 1.5, z)?.use();
    expect(events.say).toHaveBeenCalledWith(expect.stringContaining('4 of its five fields are'));
    temple.hear({ type: 'rains', back: RAIN_IDS, wheel: 'drizzle' });
    const use = temple.use(x + 1.5, z);
    expect([use?.label, use?.also?.label]).toEqual(['Turn it to Downpour', 'Turn it to Dry']);
    expect(temple.look(TEMPLE.cave)).toEqual({});
    temple.hear({ type: 'rains', back: RAIN_IDS, wheel: 'dew' });
    expect(temple.look(TEMPLE.cave)).toHaveProperty('light');
    expect(temple.look('round-hall')).toBeUndefined();
  });

  it('reads out what a rain does as it comes back, once', () => {
    const { temple, events } = show();
    temple.hear({ type: 'back', rain: 'dew', coins: 2500, xp: 3000 });
    const [title, lines] = events.read.mock.calls[0] ?? [];
    expect(title).toBe('Dew is back');
    expect(lines).toEqual([...(TEMPLE.rains[3]?.reads ?? []), 'You got 2,500 coins, 3,000 XP.']);
  });
});

describe('somebody who speaks once a day', () => {
  it('says one line, then nothing, and another one tomorrow', () => {
    const idol = TOWNSFOLK.people.find(({ id }) => id === 'asked');
    if (!idol) throw new Error('Nobody was asked');
    let day = 3;
    const noticing = new Noticing({
      now: () => ({ records: [], numbers: {}, bag: [] }) as never,
      known: () => ({}) as never,
      day: () => day,
    });
    expect(noticing.today({ ...idol, says: [] })).toBe(idol.lines[3]);
    expect(noticing.today({ ...idol, says: [] })).toBe(idol.daily);
    day = 4;
    expect(noticing.today({ ...idol, says: [] })).toBe(idol.lines[4]);
  });
});
