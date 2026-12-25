import { SEA_MAP, WEATHERBACK } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import { stream } from '../random.ts';
import { SeaMap } from '../sail.ts';
import { WalkMap } from '../walk.ts';
import { BOT_SKILLS, BossBot } from './bot.ts';
import { type BossEvent, BossFight, type FightBoat } from './fight.ts';
import { takesPart } from './ground.ts';
import type { Mark } from './marks.ts';
import { lapOf, offTheFoam, onItsWay, onSeaWall, onSeaWater, swumBy } from './seaWay.ts';

const boss = WEATHERBACK;
const secret = CONTENT.bossSecrets.weatherback;
if (!secret) throw new Error('The Weatherback has no secret half');
const ROD = { control: 26, calm: 24 };
const STEP = 0.05;
const boatOf = (id: string) => {
  const found = CONTENT.boats.find((one) => one.id === id);
  if (!found) throw new Error(`No boat ${id}`);
  return found;
};
const newFight = (seed = 7) => new BossFight({ boss, secret, moves: CONTENT.fight, seed, now: 0 });
const aboard = (id: string, x: number, z: number, more: Partial<FightBoat> = {}): FightBoat => ({
  id,
  boat: boatOf('rowboat'),
  at: { x, z, facing: 0 },
  helm: true,
  manned: true,
  ...more,
});

describe('the water it swims in', () => {
  it('is open all along its way, for boats behind it as well', () => {
    const sea = new SeaMap(SEA_MAP, new WalkMap(SEA_MAP));
    for (let gone = 0; gone < lapOf(boss); gone += 4) {
      const at = onItsWay(boss, gone);
      const { x, z } = at;
      expect(sea.clearance(boatOf('paddle-steamer'), at), `${x}, ${z}`).toBeGreaterThan(6);
      expect(onSeaWater(boss, { x, z })).toBe(true);
    }
  });

  it('has a wall beside it that can be stood on, with forks and a bell in reach', () => {
    const walk = new WalkMap(SEA_MAP);
    const { forks, bell, arena } = boss;
    for (const [x, z] of [...forks.at, [bell.x, bell.z] as const]) {
      expect(onSeaWall(boss, { x, z })).toBe(true);
      const near = [...Array(16)].some((_, i) => {
        const angle = (i / 16) * Math.PI * 2;
        return walk.fits(x + Math.sin(angle) * 1.6, z + Math.cos(angle) * 1.6);
      });
      expect(near, `${x}, ${z}`).toBe(true);
    }
    for (const [x, z] of arena.wakes) {
      expect(walk.fits(x, z), `${x}, ${z}`).toBe(true);
      const [bx, bz] = forks.at[0] ?? [0, 0];
      expect(walk.route({ x, z }, { x: bx, z: bz - 1.4 })).toBeDefined();
    }
  });

  it('goes on evenly when its speed changes', () => {
    const swim = { at: 10, gone: 100, was: 2, speed: 7 };
    let last = swumBy(swim, 9);
    for (let t = 9.05; t < 14; t += 0.05) {
      const next = swumBy(swim, t);
      expect(next - last).toBeGreaterThan(0.09);
      expect(next - last).toBeLessThan(0.36);
      last = next;
    }
  });

  it('takes whoever is aboard or up on the wall, and nobody who stands elsewhere', () => {
    const { x, z } = boss.arena;
    expect(takesPart(boss, { x, z }, 'boat')).toBe(true);
    expect(takesPart(boss, { x, z }, 'foot')).toBe(false);
    expect(takesPart(boss, { x: boss.bell.x, z: boss.bell.z }, 'foot')).toBe(true);
    expect(takesPart(boss, { x: x + 200, z }, 'boat')).toBe(false);
  });
});

/** Plays a fight up to a moment, with whoever `put` puts there, and gives what was said. */
function plays(fight: BossFight, until: (now: number) => boolean, put: (now: number) => void) {
  const said: { at: number; to?: string | undefined; event: BossEvent }[] = [];
  let now = 0;
  while (!until(now) && now < 400) {
    now += STEP;
    put(now);
    said.push(...fight.tick(now).map(({ to, event }) => ({ at: now, to, event })));
  }
  return { now, said };
}

describe('a line on it', () => {
  it('takes hold only in reach from a boat, and from anywhere on the wall', () => {
    const fight = newFight();
    const far = onItsWay(boss, lapOf(boss) / 2);
    const { now } = plays(
      fight,
      (at) => fight.stage === 'line' && at > boss.seconds.entrance + 1,
      (at) => {
        fight.put('far', far.x, far.z, ROD, at, aboard('far', far.x, far.z));
        fight.put('wall', boss.bell.x, boss.bell.z - 1, ROD, at);
      },
    );
    fight.cast('far', now);
    fight.cast('wall', now);
    expect(fight.hasLine('far')).toBe(false);
    expect(fight.hasLine('wall')).toBe(true);
  });

  it('comes off without harm if the boat does not come along', () => {
    const fight = newFight();
    let spot = { x: 0, z: 0 };
    const put = (at: number) =>
      fight.put('a', spot.x, spot.z, ROD, at, aboard('a', spot.x, spot.z));
    spot = onItsWay(boss, 0);
    const { now } = plays(fight, () => fight.stage === 'line', put);
    spot = fight.headAt();
    put(now);
    fight.cast('a', now);
    expect(fight.hasLine('a')).toBe(true);
    spot = onItsWay(boss, lapOf(boss) / 2);
    const said: BossEvent[] = [];
    for (let t = now; t < now + 25 && fight.hasLine('a'); t += STEP) {
      put(t);
      said.push(...fight.tick(t).map(({ event }) => event));
    }
    expect(said.some(({ type }) => type === 'off')).toBe(true);
    expect(fight.everybody()[0]?.hits).toBe(0);
  });
});

describe('what it does while it is loose', () => {
  const foam: Mark = {
    id: 1,
    kind: 'foam',
    x: 0,
    z: 0,
    angle: 0.5,
    size: 1,
    lands: 5,
    warning: 5,
  };

  it('knocks over what does not have its bow into the wave', () => {
    expect(offTheFoam(foam, 0.5 + Math.PI)).toBeCloseTo(0);
    expect(offTheFoam(foam, 0.5)).toBeCloseTo(Math.PI);
    expect(offTheFoam(foam, 0.5 + Math.PI + 0.8)).toBeCloseTo(0.8);
  });

  /** One at the helm and one who rides along, in a boat that never moves. */
  it('costs the helm a flame and the guest none, and both a hit', () => {
    const fight = newFight(3);
    const spot = onItsWay(boss, 20);
    plays(
      fight,
      () => (fight.everybody().find(({ id }) => id === 'helm')?.hits ?? 0) > 0,
      (at) => {
        fight.put('helm', spot.x, spot.z, ROD, at, aboard('helm', spot.x, spot.z));
        const rides = aboard('helm', spot.x, spot.z, { helm: false });
        fight.put('guest', spot.x, spot.z, ROD, at, rides);
      },
    );
    const [helm, guest] = ['helm', 'guest'].map((id) => fight.everybody().find((o) => o.id === id));
    expect(helm?.hits).toBe(1);
    expect(helm?.flames).toBe(boss.flames - 1);
    expect(guest?.flames).toBe(boss.flames);
  });

  it('lets a fork that hums catch one bolt, for somebody who stands by it', () => {
    const fight = newFight(5);
    const spots = boss.forks.at.map(([x, z]) => ({ x, z: z - 1 }));
    const { now, said } = plays(
      fight,
      () => fight.stage === 'loose' && said0(fight),
      (at) => {
        spots.forEach(({ x, z }, i) => {
          fight.put(`${i}`, x, z, ROD, at);
        });
      },
    );
    expect(said.length).toBeGreaterThan(0);
    const before = fight.strength;
    for (let i = 0; i < spots.length; i++) fight.work(`${i}`, 'fork', now);
    const after = fight.strength;
    expect(after).toBeLessThan(before);
    for (let i = 0; i < spots.length; i++) fight.work(`${i}`, 'fork', now);
    expect(fight.strength).toBe(after);
  });
});

/** Whether forks have begun to hum in this fight, seen by trying one: the room says so to everybody. */
function said0(fight: BossFight): boolean {
  return (
    (fight as unknown as { ground: { hot: { forks: Set<number> } } }).ground.hot.forks.size > 0
  );
}

describe('a whole fight', () => {
  const play = (who: { skill: keyof typeof BOT_SKILLS; boat?: string }[], seed: number) => {
    const fight = newFight(seed);
    const bots = who.map(({ skill, boat }, i) => {
      const id = `bot ${i}`;
      const own = boat ? { id, boat: boatOf(boat) } : undefined;
      const walks = CONTENT.world.walkSpeed;
      return { id, bot: new BossBot(boss, BOT_SKILLS[skill], stream(seed, id), walks, own) };
    });
    let now = 0;
    while (!fight.isOver) {
      now += STEP;
      for (const { id, bot } of bots) fight.put(id, bot.x, bot.z, ROD, now, bot.aboard);
      for (const { to, event } of fight.tick(now)) {
        for (const { id, bot } of bots) if (to === undefined || to === id) bot.hear(event, now);
      }
      for (const { id, bot } of bots) {
        if (fight.stage !== 'line') bot.loose();
        for (const act of bot.tick(now, STEP)) {
          if (act.type === 'cast') fight.cast(id, now);
          else if (act.type === 'work') fight.work(id, act.what, now);
          else if (act.type === 'press') fight.press(id, act.turn, act.step, act.held);
        }
      }
    }
    return { won: fight.stage === 'won', now, fight };
  };

  it('is won by one slow player alone, in any boat and without one', () => {
    for (const boat of ['rowboat', 'paddle-steamer', 'racing-cutter', undefined]) {
      const { won, now } = play([{ skill: 'slow', ...(boat && { boat }) }], 11);
      expect(won, boat ?? 'wall').toBe(true);
      expect(now).toBeLessThan(boss.seconds.stays);
    }
  });

  it('is won together from boats and the wall, and all have helped', () => {
    const who = [
      { skill: 'steady', boat: 'sailing-skiff' },
      { skill: 'slow', boat: 'fishing-boat' },
      { skill: 'steady' },
    ] as const;
    const { won, fight } = play([...who], 4);
    expect(won).toBe(true);
    for (const { id } of fight.everybody()) expect(fight.helped(id)).toBe(true);
  });

  it('is the same fight again from the same seed', () => {
    const [a, b] = [1, 1].map(() => play([{ skill: 'steady', boat: 'rowboat' }], 9).now);
    expect(a).toBe(b);
  });
});
