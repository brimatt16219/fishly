import { ITHMERE, type RingMark, SEA_MAP } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import { stream } from '../random.ts';
import { WalkMap } from '../walk.ts';
import { createAttacks } from './attacks.ts';
import { BOT_SKILLS, BossBot } from './bot.ts';
import { type BossEvent, BossFight } from './fight.ts';
import { type LineAttack, lineSetup, startLine, stepLine } from './line.ts';
import {
  EIGHTH,
  inLair,
  isHitBy,
  type Laid,
  layLunge,
  layWave,
  type Mark,
  onRing,
  outAlong,
  type Spot,
} from './marks.ts';
import { readBossRequest } from './messages.ts';
import { Stir } from './stir.ts';

const boss = ITHMERE;
const secret = CONTENT.bossSecrets.ithmere;
if (!secret) throw new Error('Ithmere has no secret half');
const ROD = { control: 14, calm: 14 };
const STEP = 0.05;
const newFight = (seed = 7) => new BossFight({ boss, secret, moves: CONTENT.fight, seed, now: 0 });

/** Spots all over the ring. */
const RING: Spot[] = [];
for (let i = 0; i < 64; i++) {
  for (let out = 9; out <= 16.2; out += 0.6) {
    const spot = outAlong(boss, (i * Math.PI) / 32, out);
    if (onRing(boss, spot, 0)) RING.push(spot);
  }
}

describe('the arena', () => {
  it('is where the ring lies that players walk on, behind the gate', () => {
    const walk = new WalkMap(SEA_MAP).with([boss.arena.gate]);
    for (const spot of RING.filter((one) => onRing(boss, one, -0.4))) {
      // Clear of the mirrors and lamps along its outer edge.
      if (walk.fits(spot.x, spot.z)) continue;
      expect(Math.hypot(spot.x - boss.arena.x, spot.z - boss.arena.z)).toBeGreaterThan(13);
    }
    expect(onRing(boss, { x: boss.arena.x, z: boss.arena.z })).toBe(false);
    for (const { x, z } of CONTENT.shrine.wakes) {
      expect(walk.fits(x, z), `${x}, ${z}`).toBe(true);
      expect(inLair(boss, { x, z })).toBe(false);
      const back = walk.route({ x, z }, outAlong(boss, boss.arena.way.angle, 12));
      expect(back).toBeDefined();
    }
  });

  it('lets nobody by the gate while it is shut', () => {
    const shut = new WalkMap(SEA_MAP);
    const [{ x, z } = { x: 0, z: 0 }] = CONTENT.shrine.wakes;
    expect(shut.route({ x, z }, outAlong(boss, boss.arena.way.angle, 12))).toBeUndefined();
  });
});

describe('the marks', () => {
  const wave = (kind: Parameters<typeof layWave>[0], spots: Spot[], seed: number) =>
    layWave(kind, {
      boss,
      random: stream(seed, 'test'),
      facing: EIGHTH,
      count: spots.length,
      warning: (mark) => boss.marks[mark as RingMark].warning,
      spots,
    });

  it('can all be left in time, from wherever a player stands', () => {
    // What is left of the warning once a player has seen it, chosen and pressed.
    const reach = (mark: Laid) => CONTENT.world.walkSpeed * (mark.lands - 0.8);
    const kinds = ['wells', 'feet', 'fan', 'star', 'march', 'reach', 'grasp'] as const;
    for (const kind of kinds) {
      for (let seed = 0; seed < 12; seed++) {
        const random = stream(seed, 'spots');
        const spots = Array.from(
          { length: seed % 2 ? 1 : 20 },
          () => RING[Math.floor(random() * RING.length)] as Spot,
        );
        // Marks that land together; the next ones are walked out of after them.
        const laid = wave(kind, spots, seed);
        const soonest = Math.min(...laid.map(({ lands }) => lands));
        const first = laid.filter(({ lands }) => lands < soonest + 0.3);
        const struck = (spot: Spot) =>
          first.some((mark) => isHitBy(boss, { ...mark, id: 1 }, spot));
        const free = RING.filter((spot) => !struck(spot));
        for (const from of RING.filter((_, i) => i % 5 === seed % 5)) {
          if (!struck(from)) continue;
          let away = Number.POSITIVE_INFINITY;
          for (const { x, z } of free) away = Math.min(away, Math.hypot(x - from.x, z - from.z));
          const [mark] = first;
          // The spots tried stand up to 1.4 m apart.
          expect(away, `${kind} ${seed}`).toBeLessThan(reach(mark as Laid) + 0.9);
        }
      }
    }
  });

  it('strike a player alone only near where it looks', () => {
    for (let seed = 0; seed < 30; seed++) {
      const laid = wave('wells', [outAlong(boss, EIGHTH, 12)], seed);
      expect(laid.length).toBeLessThanOrEqual(2);
      for (const { x, z } of laid) {
        const off = Math.atan2(x - boss.arena.x, z - boss.arena.z) - EIGHTH;
        expect(Math.abs(off)).toBeLessThan(EIGHTH * 1.5);
      }
    }
  });

  it('are where they are drawn: a lane from the basin out, and the inner or outer half of a side', () => {
    const lunge = layLunge({
      boss,
      random: stream(1, 'x'),
      facing: 0,
      count: 1,
      spots: [],
      warning: () => 2,
    });
    const mark: Mark = { ...lunge, id: 1 };
    expect(isHitBy(boss, mark, outAlong(boss, 0, 12))).toBe(true);
    expect(isHitBy(boss, mark, outAlong(boss, Math.PI, 12))).toBe(false);
    const band: Mark = { ...mark, kind: 'band' };
    expect(isHitBy(boss, band, outAlong(boss, 0, 10))).toBe(true);
    expect(isHitBy(boss, band, outAlong(boss, 0, 14))).toBe(false);
    expect(isHitBy(boss, { ...band, outer: true }, outAlong(boss, 0, 14))).toBe(true);
  });
});

describe('the line', () => {
  const setup = lineSetup(boss.line, ROD, 0.93);
  const play = (attacks: LineAttack[], steps: number, path = 500) => {
    const line = startLine(setup, 0);
    // Pressing every other step holds the bar about where it is.
    for (let i = 0; i < steps; i++) stepLine(line, setup, path, attacks, i % 2 === 0);
    return line;
  };

  it('fills while the mark is inside and snaps when it has been outside too long', () => {
    expect(play([], 120).grip).toBeGreaterThan(setup.start);
    const lost = play([], 60 * 5, 0);
    expect(lost.snapped).toBe(true);
    expect(lost.step).toBeGreaterThan(60 * 3);
  });

  it('shrinks over a whirlpool and grows again', () => {
    const whirl = { kind: 'whirl', shown: 0, from: 10, until: 100, low: 300, high: 700 } as const;
    expect(play([whirl], 100).size).toBeCloseTo(boss.line.whirl.least);
    expect(play([whirl], 260).size).toBe(1);
  });

  it('burns once in a beam, and is held once by the hands', () => {
    const beam = { kind: 'beam', shown: 0, from: 10, until: 34, low: 480, high: 520 } as const;
    const [burnt, spared] = [play([beam], 60), play([], 60)];
    expect(spared.grip - burnt.grip).toBeCloseTo(boss.line.beam.cost);
    const hands = { kind: 'hands', shown: 0, from: 10, until: 310, low: 400, high: 600 } as const;
    expect(play([hands], 120).rest).toBeGreaterThan(0);
  });

  it('never has two attacks at once', () => {
    for (const phase of secret.phases) {
      const attacks = createAttacks(phase, 5, 60).until(60 * 60);
      expect(attacks.length).toBeGreaterThan(5);
      attacks.slice(1).forEach((next, i) => {
        expect(next.shown).toBeGreaterThan(attacks[i]?.until ?? 0);
      });
    }
  });
});

/** Plays a fight with stand-ins until `stop`, and gives everything that was said. */
function run(
  fight: BossFight,
  bots: Map<string, BossBot>,
  stop: (now: number) => boolean,
  heard: BossEvent[] = [],
): number {
  let now = 0;
  while (!stop(now) && now < 700) {
    now += STEP;
    for (const [id, bot] of bots) fight.put(id, bot.x, bot.z, ROD, now);
    for (const { to, event } of fight.tick(now)) {
      heard.push(event);
      for (const [id, bot] of bots) {
        if (to !== undefined && to !== id) continue;
        if (event.type === 'wakes') Object.assign(bot, CONTENT.shrine.wakes[0]);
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
  return now;
}
const botOf = (skill: keyof typeof BOT_SKILLS, seed: number) =>
  new BossBot(boss, BOT_SKILLS[skill], stream(seed, 'bot'), CONTENT.world.walkSpeed);

describe('a fight', () => {
  it('can be won alone by a slow player, in five to nine minutes', () => {
    let won = 0;
    for (let seed = 1; seed <= 6; seed++) {
      const fight = newFight(seed);
      const now = run(fight, new Map([['slow', botOf('slow', seed)]]), () => fight.isOver);
      if (fight.stage === 'won') won++;
      expect(now).toBeGreaterThan(300);
      expect(now).toBeLessThanOrEqual(541);
      expect(fight.helped('slow')).toBe(true);
    }
    expect(won).toBeGreaterThanOrEqual(5);
  });

  it('goes by turns, mask after mask', () => {
    const fight = newFight(3);
    const stages: string[] = [];
    run(fight, new Map([['one', botOf('steady', 3)]]), () => {
      if (stages.at(-1) !== `${fight.stage} ${fight.phase}`) {
        stages.push(`${fight.stage} ${fight.phase}`);
      }
      return fight.isOver;
    });
    expect(stages.slice(0, 5)).toEqual(['entrance 0', 'line 0', 'loose 0', 'line 0', 'shatter 1']);
    expect(stages.at(-1)).toBe('won 3');
  });

  it('sinks when its time is over, and when nobody is left', () => {
    const idle = newFight();
    // Somebody who stands there and does nothing.
    let now = 0;
    const spot = outAlong(boss, 1.2, 12);
    while (!idle.isOver) {
      now += STEP;
      idle.put('idle', spot.x, spot.z, ROD, now);
      idle.tick(now);
    }
    expect(idle.stage).toBe('sunk');
    expect(now).toBeCloseTo(boss.seconds.stays, 0);
    const empty = newFight();
    empty.tick(boss.seconds.alone + 1);
    expect(empty.stage).toBe('sunk');
  });

  it('tells a page whose press came late where its line really stands', () => {
    const fight = newFight(4);
    const { x, z } = outAlong(boss, 1, 12);
    const events: BossEvent[] = [];
    let now = 0;
    const until = (at: number) => {
      while (now < at) {
        now += STEP;
        fight.put('me', x, z, ROD, now);
        events.push(...fight.tick(now).map(({ event }) => event));
      }
    };
    until(boss.seconds.entrance + 0.5);
    expect(fight.cast('me', now)).toBe(true);
    expect(fight.cast('me', now), 'one line each').toBe(false);
    until(now + 2.5);
    // A press for a step long played.
    fight.press('me', 1, 40, true);
    until(now + 0.2);
    const fix = events.find(({ type }) => type === 'fix');
    expect(fix).toMatchObject({ to: 'me', turn: 1, holding: true });
    // And one on a step that was never sent is not taken.
    fight.press('me', 1, 9000, false);
    until(now + 0.2);
    expect(events.filter(({ type }) => type === 'fix')).toHaveLength(1);
  });

  it('gives a page the same line as the room has', () => {
    const fight = newFight(9);
    const { x, z } = outAlong(boss, 1, 12);
    const path: number[] = [];
    const attacks: LineAttack[] = [];
    let setup: ReturnType<typeof lineSetup> | undefined;
    let from = 0;
    let snapped: number | undefined;
    let now = 0;
    // Holds for a second, lets go for a second: sooner or later it snaps.
    const held = (step: number) => Math.floor(step / 60) % 2 === 0;
    let told = from;
    while (snapped === undefined && now < 40) {
      now += STEP;
      fight.put('me', x, z, ROD, now);
      if (!fight.hasLine('me')) fight.cast('me', now);
      for (const { event } of fight.tick(now)) {
        if (event.type === 'path') {
          path.splice(event.from, event.path.length, ...event.path);
          attacks.push(...event.attacks);
        } else if (event.type === 'line') {
          setup = event.setup;
          from = event.from;
          told = from;
        } else if (event.type === 'struck') snapped = now;
      }
      const at = Math.floor((now - fight.stageAt) * 60);
      for (; setup && told < at && told < path.length; told++) {
        if (told === from || held(told) !== held(told - 1)) fight.press('me', 1, told, held(told));
      }
    }
    if (!setup) throw new Error('No line');
    const line = startLine(setup, from);
    while (!line.snapped) stepLine(line, setup, path[line.step] ?? 500, attacks, held(line.step));
    expect(snapped).toBeDefined();
    expect((snapped ?? 0) - fight.stageAt).toBeCloseTo((line.step + 60) / 60, 0);
  });

  it('does not strike somebody on a slow connection who left in time by their own screen', () => {
    const fight = newFight(12);
    const start = outAlong(boss, EIGHTH, 12);
    let at = start;
    let now = 0;
    let marks: { mark: Mark; until: number }[] = [];
    let hits = 0;
    const lag = 0.4;
    fight.put('far', at.x, at.z, ROD, now);
    fight.setLag('far', lag);
    while (now < 60) {
      now += STEP;
      fight.put('far', at.x, at.z, ROD, now);
      for (const { event } of fight.tick(now)) {
        if (event.type === 'marks') {
          marks.push(...event.marks.map((mark) => ({ mark, until: now + mark.lands })));
        }
        if (event.type === 'struck') hits++;
      }
      // Seen `lag` late by a round trip, they are out of it at the very moment it lands for them.
      marks = marks.filter(({ until, mark }) => now < until + lag + 0.5 + (mark.lasts ?? 0));
      const due = marks.filter(({ until }) => now >= until + lag - 0.05).map(({ mark }) => mark);
      const free = RING.find((spot) => !marks.some(({ mark }) => isHitBy(boss, mark, spot)));
      if (due.some((mark) => isHitBy(boss, mark, at)) && free) at = free;
    }
    expect(hits).toBe(0);
  });

  it('knocks a player out at the third hit, and wakes them with all their flames', () => {
    const fight = newFight(2);
    const { x, z } = outAlong(boss, EIGHTH, 12);
    let now = 0;
    const events: BossEvent[] = [];
    while (!events.some(({ type }) => type === 'wakes') && now < 300) {
      now += STEP;
      fight.put('me', x, z, ROD, now);
      events.push(...fight.tick(now).map(({ event }) => event));
    }
    const struck = events.filter(({ type }) => type === 'struck');
    expect(struck).toHaveLength(boss.flames);
    expect(fight.fighter('me')).toMatchObject({ flames: boss.flames, there: false, hits: 3 });
  });
});

describe('the Stir', () => {
  it('needs more catches the more players fish, and never falls', () => {
    const stir = new Stir(boss, secret);
    for (let i = 0; i < 100; i++) stir.caught('one', i);
    expect(stir.share).toBeCloseTo(0.5);
    stir.caught('two', 100);
    expect(stir.share).toBeCloseTo(0.5 + 1 / 320);
    // Alone again once the other has not fished for five minutes.
    stir.caught('one', 500);
    expect(stir.share).toBeCloseTo(0.5 + 1 / 320 + 1 / 200);
  });

  it('takes a third in gifts at most, and none for a while after a fight', () => {
    const stir = new Stir(boss, secret);
    expect(stir.give(0.2, 0)).toBeCloseTo(0.2);
    expect(stir.give(0.2, 0)).toBeCloseTo(1 / 3 - 0.2);
    expect(stir.give(0.2, 0)).toBe(0);
    stir.reset(false, 10);
    expect(stir.share).toBeCloseTo(1 / 3);
    expect(stir.give(0.1, 20)).toBe(0);
    expect(stir.give(0.1, 11 + boss.stir.giftRestSeconds)).toBeCloseTo(0.1);
  });

  it('is full, and not a hair short of it, after the last catch', () => {
    const stir = new Stir(boss, secret);
    for (let i = 0; i < 200; i++) stir.caught('one', i);
    expect(stir.share).toBe(1);
  });
});

describe('the light over Orrowen', () => {
  const hart = CONTENT.bosses.find(({ id }) => id === 'orrowen');
  const own = CONTENT.bossSecrets.orrowen;
  if (!hart || !own) throw new Error('No Orrowen');
  const { catches, windows, lantern = 0 } = own.stir;
  const { squares, every } = windows ?? { squares: 0, every: 0 };

  it('grows with windows rubbed clear, but only so often', () => {
    const stir = new Stir(hart, own);
    stir.rubbed('one', squares - 1, 0);
    expect(stir.share).toBe(0);
    stir.rubbed('one', 1, 1);
    expect(stir.share).toBeCloseTo(1 / catches);
    // A whole lake rubbed in a moment is worth no more than one window.
    stir.rubbed('one', squares * 40, 2);
    expect(stir.share).toBeCloseTo(1 / catches);
    stir.rubbed('one', 1, 1 + every);
    stir.rubbed('one', 1, 2 + every);
    expect(stir.share).toBeCloseTo(2 / catches);
  });

  it('grows by a good part when the lantern is lit, and takes no gifts', () => {
    const stir = new Stir(hart, own);
    stir.lit();
    expect(stir.share).toBeCloseTo(lantern);
    expect(stir.give(0.3, 0)).toBe(0);
    const other = new Stir(boss, secret);
    other.lit();
    other.rubbed('one', 5000, 0);
    expect(other.share).toBe(0);
  });
});

describe('what a page may ask', () => {
  it('is read strictly', () => {
    expect(readBossRequest({ type: 'cast', x: 3 })).toEqual({ type: 'cast' });
    expect(readBossRequest({ type: 'press', turn: 1, step: 2.5, held: true })).toBeUndefined();
    expect(readBossRequest({ type: 'press', turn: 1, step: 2, held: 1 })).toBeUndefined();
    expect(readBossRequest({ type: 'seen', id: -1 })).toBeUndefined();
    expect(readBossRequest({ type: 'saw', facing: 1.5, x: 9 })).toEqual({
      type: 'saw',
      facing: 1.5,
    });
    expect(readBossRequest({ type: 'saw', facing: Number.NaN })).toBeUndefined();
    for (const raw of [null, 3, 'cast', {}, []]) expect(readBossRequest(raw)).toBeUndefined();
  });
});
