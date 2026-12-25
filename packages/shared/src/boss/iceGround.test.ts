import { ORROWEN, SEA_MAP } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import { stream } from '../random.ts';
import { WalkMap } from '../walk.ts';
import { BOT_SKILLS, BossBot } from './bot.ts';
import { type BossEvent, BossFight } from './fight.ts';
import {
  emptyFloor,
  type IceFloor,
  isHitOnIce,
  isWater,
  onFloor,
  plateAt,
  plateNeighbours,
  plateOutline,
  sawsAt,
  stepsOnIce,
  wayDown,
  whyNotSaw,
} from './iceFloor.ts';
import { type LineAttack, lineSetup, startLine, stepLine } from './line.ts';
import type { Mark, Spot } from './marks.ts';

const boss = ORROWEN;
const secret = CONTENT.bossSecrets.orrowen;
if (!secret) throw new Error('Orrowen has no secret half');
const { arena } = boss;
const ROD = { control: 18, calm: 16 };
const STEP = 0.05;
const at = (angle: number, out: number): Spot => ({
  x: arena.x + Math.sin(angle) * out,
  z: arena.z + Math.cos(angle) * out,
});
/** Spots all over the floor. */
const FLOOR: Spot[] = [];
for (let x = -15; x <= 15; x += 0.75) {
  for (let z = -15; z <= 15; z += 0.75) {
    const spot = { x: arena.x + x, z: arena.z + z };
    if (onFloor(boss, spot, -0.4)) FLOOR.push(spot);
  }
}

/** Plays a fight with stand-ins until `stop`, and gives all that was said and when. */
function play(
  fight: BossFight,
  skills: readonly (keyof typeof BOT_SKILLS)[],
  seed: number,
  stop: (now: number) => boolean,
) {
  const said: { now: number; event: BossEvent }[] = [];
  const bots = skills.map(
    (skill, i) =>
      [
        `${i}`,
        new BossBot(boss, BOT_SKILLS[skill], stream(seed, `bot ${i}`), CONTENT.world.walkSpeed),
      ] as const,
  );
  let now = 0;
  while (!stop(now) && now < 700) {
    now += STEP;
    for (const [id, bot] of bots) fight.put(id, bot.x, bot.z, ROD, now);
    for (const { to, event } of fight.tick(now)) {
      said.push({ now, event });
      for (const [id, bot] of bots) {
        if (to !== undefined && to !== id) continue;
        if (event.type === 'wakes') {
          const [x, z] = arena.wakes[0] ?? [0, 0];
          Object.assign(bot, { x, z });
        }
        bot.hear(event, now);
      }
    }
    for (const [id, bot] of bots) {
      if (fight.stage !== 'line') bot.loose();
      for (const act of bot.tick(now, STEP)) {
        if (act.type === 'cast') fight.cast(id, now);
        else if (act.type === 'saw') fight.saw(id, act.facing, now);
        else if (act.type === 'press') fight.press(id, act.turn, act.step, act.held);
      }
    }
  }
  return { now, said };
}
const newFight = (seed: number) =>
  new BossFight({ boss, secret, moves: CONTENT.fight, seed, now: 0 });

describe('the floor of the lake', () => {
  it('lies whole on ground one can walk on, clear of what stands on the ice', () => {
    const walk = new WalkMap(SEA_MAP);
    for (const spot of FLOOR) expect(walk.fits(spot.x, spot.z), `${spot.x}, ${spot.z}`).toBe(true);
    for (const [x, z] of arena.wakes) {
      expect(walk.fits(x, z), `${x}, ${z}`).toBe(true);
      expect(onFloor(boss, { x, z })).toBe(false);
      expect(walk.route({ x, z }, at(0, 12))).toBeDefined();
    }
  });

  it('is made of plates that cover it and that a player can step off in time', () => {
    const { walkSpeed } = CONTENT.world;
    const area = arena.plates.reduce((sum, _, plate) => {
      const shape = plateOutline(boss, plate);
      return (
        sum +
        Math.abs(
          shape.reduce((all, a, i) => {
            const b = shape[(i + 1) % shape.length] ?? a;
            return all + (a.x * b.z - b.x * a.z) / 2;
          }, 0),
        )
      );
    }, 0);
    expect(area).toBeGreaterThan(Math.PI * arena.radius ** 2 * 0.98);
    for (const plate of plateNeighbours(boss)) expect(plate.length).toBeGreaterThan(1);
    // From the worst spot of any plate to the next, once it is seen and chosen.
    const reach = walkSpeed * (boss.marks.plate.warning - 0.8);
    for (const from of FLOOR) {
      const own = plateAt(boss, from);
      const away = Math.min(
        ...FLOOR.filter((spot) => plateAt(boss, spot) !== own).map((spot) =>
          Math.hypot(spot.x - from.x, spot.z - from.z),
        ),
      );
      expect(away).toBeLessThan(reach);
    }
  });

  it('keeps feet out of the water and off the trees', () => {
    const floor: IceFloor = {
      ...emptyFloor(boss),
      out: [0],
      trees: [{ id: 1, x: arena.x + 9, z: arena.z }],
    };
    const from = at(0, 5);
    expect(isWater(boss, floor, stepsOnIce(boss, floor, from, at(0, 2)))).toBe(false);
    expect(stepsOnIce(boss, floor, from, at(0, 5.2))).toEqual(at(0, 5.2));
    const by = stepsOnIce(
      boss,
      floor,
      { x: arena.x + 10, z: arena.z },
      { x: arena.x + 9.2, z: arena.z },
    );
    expect(by.x - arena.x).toBeCloseTo(9 + boss.trees.trunk);
    // Whoever is in it already gets out of it however they like.
    expect(stepsOnIce(boss, floor, at(0, 1), at(0, 1.4))).toEqual(at(0, 1.4));
  });

  it('lets a line down only through a hole near the player and near its light', () => {
    const floor: IceFloor = {
      ...emptyFloor(boss),
      heart: at(0, 6),
      holes: [{ id: 1, ...at(0, 8) }],
    };
    expect(wayDown(boss, floor, at(0, 10))).toEqual(at(0, 8));
    expect(wayDown(boss, floor, at(Math.PI, 4))).toBeUndefined();
    expect(wayDown(boss, { ...floor, heart: at(Math.PI, 8) }, at(0, 10))).toBeUndefined();
    // Once it stands up through the middle there is water enough.
    expect(wayDown(boss, { ...floor, heart: at(0, 0), out: [0] }, at(Math.PI, 14))).toBeDefined();
  });

  it('is not sawn beside another hole, under a tree or far from its light', () => {
    const floor: IceFloor = {
      ...emptyFloor(boss),
      heart: at(0, 6),
      holes: [{ id: 1, ...at(0, 8) }],
      trees: [{ id: 2, ...at(0, 3) }],
    };
    expect(whyNotSaw(boss, floor, at(0, 9))).toBe('near');
    expect(whyNotSaw(boss, floor, at(0.1, 3))).toBe('tree');
    expect(whyNotSaw(boss, floor, at(Math.PI, 6))).toBe('far');
    expect(whyNotSaw(boss, floor, at(0, 14.8))).toBe('edge');
    expect(whyNotSaw(boss, floor, at(0.5, 7))).toBeUndefined();
  });
});

describe('what it does on the bar', () => {
  const setup = lineSetup(boss.line, ROD, 0.93);
  const run = (attacks: LineAttack[], steps: number, held: (step: number) => boolean) => {
    const line = startLine(setup, 0);
    for (let i = 0; i < steps; i++) stepLine(line, setup, 500, attacks, held(i));
    return line;
  };

  it('slows a bar in rime', () => {
    const rime = { kind: 'rime', shown: 0, from: 0, until: 300, low: 300, high: 1000 } as const;
    expect(run([rime], 20, () => true).bar).toBeLessThan(run([], 20, () => true).bar - 0.03);
  });

  it('stands a tine in its way, which gives when it is leant on', () => {
    const tine = { kind: 'tine', shown: 0, from: 0, until: 600, low: 680, high: 680 } as const;
    const edge = 0.68 - setup.width / 2;
    expect(run([tine], 25, () => true).bar).toBeCloseTo(edge);
    const { bar, broken } = run([tine], 25 + (setup.lean ?? 0) + 15, () => true);
    expect(broken).toBe(0);
    expect(bar).toBeGreaterThan(edge + 0.1);
  });

  it('costs whoever holds on through a beat, once, and nobody who lets go', () => {
    const beat = { kind: 'beat', shown: 0, from: 30, until: 42, low: 0, high: 1000 } as const;
    const holds = (step: number): boolean => step % 2 === 0;
    const lost = run([], 60, holds).grip - run([beat], 60, holds).grip;
    expect(lost).toBeCloseTo(boss.line.beat?.cost ?? 0);
    const lets = (step: number): boolean => holds(step) && (step < 30 || step >= 42);
    expect(run([beat], 60, lets).burnt).toBe(-1);
  });
});

describe('a fight on the ice', () => {
  it('can be won alone by a slow player, in five to nine and a half minutes', () => {
    let won = 0;
    for (let seed = 1; seed <= 6; seed++) {
      const fight = newFight(seed);
      const { now } = play(fight, ['slow'], seed, () => fight.isOver);
      if (fight.stage === 'won') won++;
      expect(now).toBeGreaterThan(300);
      expect(fight.helped('0')).toBe(true);
    }
    expect(won).toBeGreaterThanOrEqual(5);
  });

  it('goes from the line to its feet, and begins the wood and the thaw loose', () => {
    const fight = newFight(3);
    const stages: string[] = [];
    play(fight, ['steady'], 3, () => {
      const now = `${fight.stage} ${fight.phase}`;
      if (stages.at(-1) !== now) stages.push(now);
      return fight.isOver;
    });
    expect(stages.slice(0, 7)).toEqual([
      'entrance 0',
      'line 0',
      'loose 0',
      'line 0',
      'shatter 1',
      'loose 1',
      'line 1',
    ]);
    expect(stages).toContain('loose 2');
    expect(stages.at(-1)).toBe('won 2');
  });

  it('never takes a player where there is no way out, and keeps the floor in one piece', () => {
    const reach = (seconds: number): number => CONTENT.world.walkSpeed * (seconds - 0.8) + 0.8;
    const beside = plateNeighbours(boss);
    for (let seed = 1; seed <= 5; seed++) {
      const fight = newFight(seed);
      let floor: IceFloor = emptyFloor(boss);
      const { said } = play(
        fight,
        seed % 2 ? ['steady'] : ['steady', 'sharp', 'slow', 'steady', 'careless', 'steady'],
        seed,
        () => fight.isOver,
      );
      let was = { at: Number.NEGATIVE_INFINITY, marks: [] as Mark[] };
      for (const { now, event } of said) {
        if (event.type === 'floor') {
          floor = event;
          const whole = arena.plates.flatMap((_, plate) =>
            floor.out.includes(plate) ? [] : [plate],
          );
          const seen = new Set(whole.slice(0, 1));
          for (const plate of seen) {
            for (const one of beside[plate] ?? []) if (whole.includes(one)) seen.add(one);
          }
          expect(seen.size, `${floor.out}`).toBe(whole.length);
        }
        if (event.type !== 'marks') continue;
        const { marks } = event;
        // Never two waves over each other.
        expect(now).toBeGreaterThanOrEqual(was.at);
        was = { at: now + Math.min(...marks.map(({ lands }) => lands)), marks };
        const soonest = Math.min(...marks.map(({ lands }) => lands));
        const first = marks.filter(({ lands }) => lands < soonest + 0.3);
        const struck = (spot: Spot): boolean => first.some((mark) => isHitOnIce(boss, mark, spot));
        const dry = FLOOR.filter((spot) => !isWater(boss, floor, spot));
        const free = dry.filter((spot) => !struck(spot));
        for (const from of dry.filter((spot, i) => i % 7 === seed && struck(spot))) {
          const away = Math.min(
            ...free
              .filter((to) => {
                const mid = { x: (to.x + from.x) / 2, z: (to.z + from.z) / 2 };
                return !isWater(boss, floor, mid);
              })
              .map((to) => Math.hypot(to.x - from.x, to.z - from.z)),
          );
          expect(away, `${marks[0]?.kind} at ${now}`).toBeLessThan(reach(soonest));
        }
      }
    }
  });

  it('leaves trees that shut holes, and runs them down again, which costs it strength', () => {
    const fight = newFight(5);
    const { said } = play(fight, ['steady'], 5, () => fight.stage === 'line' && fight.phase === 1);
    const floors = said.flatMap(({ event }) => (event.type === 'floor' ? [event] : []));
    const most = Math.max(...floors.map(({ trees }) => trees.length));
    expect(most).toBeGreaterThan(0);
    expect(most).toBeLessThanOrEqual(boss.trees.most);
    for (const { trees, holes } of floors) {
      for (const tree of trees) {
        for (const hole of holes) {
          const away = Math.hypot(tree.x - hole.x, tree.z - hole.z);
          // One that is run down opens a hole at its own foot, whatever stands beside it.
          if (away < boss.trees.chills) expect(hole.id).toBeGreaterThan(tree.id);
        }
      }
    }
    expect(said.some(({ event }) => event.type === 'eyes')).toBe(true);
  });

  it('lifts a player out of the water on to whole ice, and takes a flame for it', () => {
    const fight = newFight(8);
    const spot = at(1, 2);
    let now = 0;
    // Breaks its first two phases without anybody's line, and stands still in the middle.
    const lifted: BossEvent[] = [];
    while (lifted.length === 0 && now < 200) {
      now += STEP;
      fight.put('me', spot.x, spot.z, ROD, now);
      if (fight.phase < 2 && fight.stage === 'line') fight.strength = 0;
      for (const { event } of fight.tick(now)) if (event.type === 'lifted') lifted.push(event);
    }
    const [event] = lifted;
    if (event?.type !== 'lifted') throw new Error('Nobody was lifted');
    expect(Math.hypot(event.x - arena.x, event.z - arena.z)).toBeGreaterThan(3.5);
    expect(fight.fighter('me')?.hits).toBeGreaterThan(0);
  });

  it('takes no line where no hole is, and saws one for whoever stands still', () => {
    const fight = newFight(9);
    const me = at(0, 5);
    let now = 0;
    let floor: IceFloor = emptyFloor(boss);
    const until = (end: number, spot = me): void => {
      while (now < end) {
        now += STEP;
        fight.put('me', spot.x, spot.z, ROD, now);
        for (const { event } of fight.tick(now)) if (event.type === 'floor') floor = event;
      }
    };
    until(boss.seconds.entrance + 0.3);
    expect(fight.stage).toBe('line');
    expect(fight.cast('me', now)).toBe(false);
    const facing = [0, 1, 2, 3, 4, 5].find(
      (way) => whyNotSaw(boss, floor, sawsAt(boss, me, way)) === undefined,
    );
    if (facing === undefined) throw new Error('Nowhere to saw');
    // Walking off in the middle of it leaves nothing.
    fight.saw('me', facing, now);
    until(now + 0.4, at(0, 7));
    until(now + 1.5);
    expect(floor.holes).toHaveLength(0);
    fight.saw('me', facing, now);
    until(now + boss.hole.seconds + 0.2);
    expect(floor.holes).toHaveLength(1);
    expect(fight.cast('me', now)).toBe(true);
  });
});
