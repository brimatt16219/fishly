import type { Hunt, HuntRules } from '@fishly/content';
import { HUNTS } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import { BOT_SKILLS } from '../boss/bot.ts';
import { stream } from '../random.ts';
import { WalkMap } from '../walk.ts';
import { HuntBot } from './bot.ts';
import { HuntCalls } from './calls.ts';
import { readHuntRequest } from './messages.ts';
import { turnAt } from './rota.ts';
import { HuntRun, type HuntSaid } from './run.ts';
import { untilRing } from './things/meetings.ts';
import { fromBody, wayOf } from './way.ts';

const hunt = (id: string): Hunt => {
  const found = HUNTS.hunts.find((one) => one.id === id);
  if (!found) throw new Error(`No hunt ${id}`);
  return found;
};
const SEA = CONTENT.maps[0];
if (!SEA) throw new Error('No sea');
const walk = new WalkMap(SEA);
const ROD = { control: 10, calm: 10, strength: 600 };

function visit(id: string, players = 1, seed = 3): HuntRun {
  const one = hunt(id);
  const secret = CONTENT.huntSecrets[id];
  const kg = CONTENT.fish.find(({ id: fish }) => fish === one.fish)?.weight.min ?? 0;
  if (!secret) throw new Error(`No secret ${id}`);
  const { fight: moves } = CONTENT;
  return new HuntRun({ hunt: one, secret, rules: HUNTS, moves, seed, now: 0, players, kg });
}

const put = (run: HuntRun, id: string, x: number, z: number, more: object = {}): void =>
  run.put({ id, x, z, rod: ROD, casts: 9, ready: true, ...more });

/** Lets time pass in steps, as the room does, until a test holds or it is over. */
function pass(run: HuntRun, from: number, seconds: number, test?: () => boolean): number {
  let now = from;
  while (now < from + seconds && !run.isOver && !test?.()) {
    now += 0.05;
    run.tick(now);
  }
  return now;
}

describe('the rota of the clock', () => {
  const long = HUNTS.clock.minutes * 60_000;
  const near = HUNTS.hunts.filter(({ begins }) => begins.by === 'clock' && !begins.far);

  it('has one of its own for the far ones, half a turn after the other', () => {
    const now = Date.UTC(2026, 11, 23, 12, 1);
    const [here, there] = [turnAt(HUNTS, now), turnAt(HUNTS, now, 0, 'far')];
    expect(near.map(({ id }) => id)).toContain(here?.hunt);
    expect(near.map(({ id }) => id)).not.toContain(there?.hunt);
    expect(Math.abs((here?.comes ?? 0) - (there?.comes ?? 0))).toBe(long / 2);
    expect(here?.visit).not.toBe(there?.visit);
  });

  it('is the same for whoever asks, and says when each comes', () => {
    const now = Date.UTC(2026, 11, 23, 12, 3);
    const turn = turnAt(HUNTS, now);
    expect(turnAt(HUNTS, now + 1000)).toEqual(turn);
    expect(turn?.comes).toBe((turn?.told ?? 0) + HUNTS.clock.notice * 1000);
    expect((turn?.told ?? 0) <= now && now < (turn?.told ?? 0) + long).toBe(true);
    expect(turnAt(HUNTS, now, 1)?.told).toBe((turn?.told ?? 0) + long);
  });

  it('brings all of them before any again, and never one twice in a row', () => {
    const now = Date.UTC(2026, 11, 23);
    const ids = Array.from({ length: 600 }, (_, i) => turnAt(HUNTS, now, i)?.hunt ?? '');
    ids.forEach((id, i) => {
      if (i > 0) expect(id).not.toBe(ids[i - 1]);
    });
    for (const { id } of near) {
      const times = ids.flatMap((one, i) => (one === id ? [i] : []));
      const gaps = times.slice(1).map((at, i) => at - (times[i] ?? 0));
      expect(Math.max(...gaps)).toBeLessThanOrEqual(near.length * 2 - 1);
      expect(times.length).toBe(600 / near.length);
    }
  });

  it('meets somebody who plays at the same time each day with all of them in a few days', () => {
    const seen = new Set<string>();
    for (let day = 0; day < 9; day++) {
      seen.add(turnAt(HUNTS, Date.UTC(2026, 0, 5 + day, 19, 5))?.hunt ?? '');
    }
    expect(seen.size).toBe(near.length);
  });
});

describe('the ways', () => {
  it('keep to water, and off every shore', () => {
    for (const { id, way, thing } of HUNTS.hunts) {
      // Robes walk, and not on water.
      if (thing.kind === 'robes') continue;
      const path = wayOf({ way });
      for (let along = 0; along <= path.length; along += 1) {
        // Of one that goes from pool to pool, or from isle to isle, only its stops are water.
        if (way.stops && Math.abs(path.stop(path.stopAt(along)) - along) > 0.5) continue;
        const { x, z } = path.at(way.stops ? path.stop(path.stopAt(along)) : along);
        // A stream and a lake lie on the land.
        const pool = walk.poolAt(x, z);
        expect(pool === undefined && walk.onLand(x, z), `${id} at ${along}`).toBe(false);
        // Under a dock there is water too, though nobody can fish there.
        const isWet = walk.waterAt(x, z) !== undefined || walk.onWalkway(x, z, 1);
        expect(isWet, `${id} at ${along}`).toBe(true);
      }
    }
  });

  it('go round and round where they are closed, and end where they are not', () => {
    const round = wayOf(hunt('long-lantern'));
    const start = round.at(0);
    const again = round.at(round.length);
    expect(again.x).toBeCloseTo(start.x, 5);
    expect(round.at(-3).x).toBeCloseTo(round.at(round.length - 3).x, 5);
    const across = wayOf(hunt('hum-below'));
    expect(across.at(across.length + 50)).toMatchObject({ x: -88, z: 322 });
    expect(across.at(-50)).toMatchObject({ x: -150, z: 72 });
  });

  it('bring the lights within a throw of the shore all round, and the shell of two places to stand', () => {
    const reaches = (x: number, z: number, most: number): number => {
      let count = 0;
      for (let dx = -most; dx <= most; dx += 0.5) {
        for (let dz = -most; dz <= most; dz += 0.5) {
          const far = Math.hypot(dx, dz);
          if (far <= most && far > 2.5 && walk.fits(x + dx, z + dz)) count++;
        }
      }
      return count;
    };
    const round = wayOf(hunt('long-lantern'));
    let near = 0;
    let all = 0;
    for (let along = 0; along < round.length; along += 3) {
      const { x, z } = round.at(along);
      all++;
      if (reaches(x, z, 8) > 8) near++;
    }
    expect(near / all).toBeGreaterThan(0.75);
    const { x, z } = wayOf(hunt('yawnshell')).at(0);
    // Twenty people at 60 cm each, and more.
    expect(reaches(x, z, 9 + 2.7)).toBeGreaterThan(80);
  });

  it('measure how far a spot is from a body, whichever way it lies', () => {
    const body = [[0, 4, 2]] as const;
    expect(fromBody(body, { x: 0, z: 0, heading: 0 }, 0, 10)).toBeCloseTo(4);
    expect(fromBody(body, { x: 0, z: 0, heading: Math.PI / 2 }, 10, 0)).toBeCloseTo(4);
    expect(fromBody(body, { x: 0, z: 0, heading: 0 }, 0, 4)).toBeCloseTo(-2);
  });
});

describe('the Long Lantern', () => {
  it('has more lights than there are players', () => {
    for (const players of [1, 5, 20]) {
      const { count } = visit('long-lantern', players).thing.sight;
      expect(count).toBeGreaterThan(players);
    }
  });

  it('gives a bobber among them one that nobody else has, and takes back what gets away', () => {
    const run = visit('long-lantern');
    run.tick(1);
    const { x, z } = run.at(1);
    const one = run.thing.hold(x, z, 1);
    expect(one).toBe(0);
    run.thing.take(0);
    const other = run.thing.hold(x, z, 1);
    expect(other).toBe(1);
    expect(run.thing.sight.taken).toEqual([0]);
    run.thing.giveBack(0);
    expect(run.thing.hold(x, z, 1)).toBe(0);
    // Far from the chain there is only the usual water.
    expect(run.thing.hold(0, 40, 1)).toBeUndefined();
  });

  it('is there for everybody for as long as it stays, however many have had theirs', () => {
    const run = visit('long-lantern', 20);
    for (let i = 0; i < 20; i++) {
      put(run, `p${i}`, 0, 9);
      run.landed(`p${i}`);
      run.thing.take(i);
    }
    const now = pass(run, 0, hunt('long-lantern').stays - 1);
    expect(run.isOver).toBe(false);
    const { x, z } = run.way.at(run.along(now) - 25 * 1.15);
    expect(run.thing.hold(x, z, now)).toBeGreaterThanOrEqual(20);
    pass(run, now, 3);
    expect(run.isOver).toBe(true);
    expect(run.partOf('p3')).toBe('lands');
    expect(run.partOf('somebody')).toBe('none');
  });
});

describe('Yawnshell', () => {
  const at = wayOf(hunt('yawnshell')).at(0);

  it('holds no line but while it yawns, and lets go as it shuts', () => {
    const run = visit('yawnshell');
    put(run, 'a', at.x, at.z - 8);
    run.tick(1);
    expect(run.mood).toBe('sleeps');
    expect(run.cast('a', 1)).toBe(false);
    let now = pass(run, 1, 60, () => run.mood === 'yawns');
    expect(run.cast('a', now)).toBe(true);
    expect(run.pull?.has('a')).toBe(true);
    now = pass(run, now, 60, () => run.mood === 'shuts');
    expect(run.pull?.has('a')).toBe(false);
    expect(run.cast('a', now)).toBe(false);
  });

  it('yawns sooner for each who yawns at it, once a sleep', () => {
    const wait = (yawners: number): number => {
      const run = visit('yawnshell');
      const start = pass(run, 0, 90, () => run.mood === 'shuts');
      const slept = pass(run, start, 5, () => run.mood === 'sleeps');
      for (let i = 0; i < yawners; i++) {
        put(run, `p${i}`, at.x, at.z - 8);
        run.work(`p${i}`, slept);
        run.work(`p${i}`, slept);
      }
      return pass(run, slept, 90, () => run.mood === 'draws') - slept;
    };
    const { sleeps, soonest } = hunt('yawnshell').thing as { sleeps: number; soonest: number };
    expect(wait(0)).toBeCloseTo(sleeps, 0);
    expect(wait(1)).toBeCloseTo(sleeps * 0.6, 0);
    expect(wait(2)).toBeLessThan(wait(1));
    expect(wait(20)).toBeCloseTo(soonest, 0);
  });

  it('is paid to whoever yawns at it three times, and to nobody for standing there', () => {
    const run = visit('yawnshell');
    let now = 0;
    for (let i = 0; i < 3; i++) {
      now = pass(run, now, 90, () => run.mood === 'sleeps' && now >= 0);
      put(run, 'a', at.x, at.z - 8);
      put(run, 'b', at.x, at.z - 8);
      run.work('a', now);
      now = pass(run, now + 0.05, 90, () => run.mood === 'shuts');
    }
    run.finish(true, now);
    expect(run.partOf('a')).toBe('helped');
    expect(run.partOf('b')).toBe('none');
  });

  it('is not held by a rod that is too weak, nor by one out of reach', () => {
    const run = visit('yawnshell');
    put(run, 'weak', at.x, at.z - 8, { rod: { ...ROD, strength: 100 } });
    put(run, 'far', at.x, at.z - 40);
    put(run, 'sailing', at.x, at.z - 8, { ready: false });
    const now = pass(run, 0, 60, () => run.mood === 'yawns');
    expect(run.cast('weak', now)).toBe(false);
    expect(run.cast('far', now)).toBe(false);
    expect(run.cast('sailing', now)).toBe(false);
  });
});

describe('the Hum Below', () => {
  it('comes up again and again farther on, and says where', () => {
    const run = visit('hum-below');
    let now = pass(run, 0, 60, () => run.thing.sight.next > 0);
    const { next } = run.thing.sight;
    now = pass(run, now, 120, () => run.mood === 'up');
    expect(run.along(now)).toBeCloseTo(next, 0);
    now = pass(run, now, 120, () => run.mood === 'under');
    expect(run.thing.sight.next).toBeGreaterThan(next + 60);
  });

  it('is kept up by whoever answers as a ring goes by, and by nobody else', () => {
    const run = visit('hum-below');
    const now = pass(run, 0, 120, () => run.mood === 'up');
    const { x, z } = run.at(now);
    const { thing } = hunt('hum-below');
    if (thing.kind !== 'meetings') throw new Error('Another thing');
    put(run, 'a', x + 14, z);
    put(run, 'b', x + 14, z);
    const good = now + untilRing(thing.hums, 0, 14) + 0.1;
    run.tick(good);
    run.work('a', good);
    run.work('b', good + thing.hums.every / 2);
    const said = run.tick(good + thing.hums.every / 2);
    const worked = said.map(({ event }) => event).filter(({ type }) => type === 'worked');
    expect(worked).toMatchObject([
      { type: 'worked', to: 'a', good: true, count: 1 },
      { type: 'worked', to: 'b', good: false, count: 0 },
    ]);
    const down = pass(run, good + 3, 120, () => run.mood === 'under');
    expect(down - now).toBeCloseTo(thing.up + thing.longer.seconds, 0);
  });

  it('keeps what was pulled for the next meeting', () => {
    const run = visit('hum-below');
    const now = pass(run, 0, 120, () => run.mood === 'up');
    run.strength = 0.4;
    pass(run, now, 120, () => run.mood === 'under');
    expect(run.strength).toBeCloseTo(0.4);
  });
});

describe('a visit where all pull together', () => {
  /** Plays one with stand-ins at a ring of spots round it. */
  function play(id: string, skills: ('steady' | 'slow' | 'works')[], seed = 1): HuntRun {
    const run = visit(id, skills.length, seed);
    const bots = skills.map((skill, i) => ({
      id: `p${i}`,
      bot: new HuntBot({
        hunt: hunt(id),
        rules: HUNTS,
        skill: BOT_SKILLS[skill === 'works' ? 'steady' : skill],
        random: stream(seed, `bot ${i}`),
        canHold: skill !== 'works',
      }),
    }));
    let now = 0;
    while (!run.isOver) {
      now += 0.05;
      const at = run.at(now);
      bots.forEach(({ id: who }, i) => {
        const angle = (i / bots.length) * Math.PI * 2;
        put(run, who, at.x + Math.sin(angle) * 8, at.z + Math.cos(angle) * 8);
      });
      const said: HuntSaid[] = run.tick(now);
      for (const { id: who, bot } of bots) {
        for (const { to, event } of said) if (to === undefined || to === who) bot.hear(event, now);
        const sees = { mood: run.mood, since: now - run.moodAt, away: 8, reaches: true };
        for (const act of bot.tick(now, sees)) {
          if (act.type === 'cast') run.cast(who, now);
          else if (act.type === 'work') run.work(who, now);
          else if (act.type === 'press') run.press(who, act.turn, act.step, act.held);
        }
      }
    }
    return run;
  }

  it.each(['yawnshell', 'hum-below'])('%s can be landed by one slow player alone', (id) => {
    const run = play(id, ['slow']);
    expect(run.won).toBe(true);
    expect(run.partOf('p0')).toBe('lands');
  });

  it.each(['yawnshell', 'hum-below'])(
    '%s gives twenty players one each, and time to come',
    (id) => {
      const run = play(id, Array(20).fill('steady'));
      expect(run.won).toBe(true);
      for (const { id: who } of run.everybody()) expect(run.partOf(who), who).toBe('lands');
      expect((run.overAt ?? 0) - run.startedAt).toBeGreaterThan(120);
    },
    60_000,
  );

  it('pays whoever has no rod for it and does the other work', () => {
    const run = play('yawnshell', ['steady', 'works']);
    expect(run.partOf('p0')).toBe('lands');
    expect(run.partOf('p1')).toBe('helped');
    expect(run.company).toBe(2);
  });
});

describe('what brings one', () => {
  /** Made up: one for each of the ways that no hunt uses yet. */
  const some = (begins: Hunt['begins'], id: string): Hunt => ({
    ...hunt('yawnshell'),
    id,
    begins,
    area: 'mistmere-fen',
  });
  const rules: HuntRules = {
    ...HUNTS,
    hunts: [
      some({ by: 'meter', catches: 4, eachMore: 2 }, 'by-meter'),
      some({ by: 'weather', weather: 'fog', rest: 60 }, 'by-fog'),
      some({ by: 'deed', deed: 'lullaby', times: 3 }, 'by-deed'),
      some({ by: 'call', coins: 100, rest: 45 }, 'by-call'),
    ],
  };
  let named = 0;
  const calls = () => new HuntCalls(rules, () => `v${named++}`);
  const due = (from: HuntCalls, now: number, room = true) =>
    from.due(now, () => room).map(({ hunt: one }) => one.id);

  it('fills a meter by catches, and by no more than two a minute of one player', () => {
    const from = calls();
    for (let i = 0; i < 10; i++) from.caught('a', 'mistmere-fen', i * 1000);
    expect(due(from, 10_000)).toEqual([]);
    expect(from.sightings(10_000, () => 'There', 3)[0]).toEqual({ where: 'There', full: 0.5 });
    from.caught('a', 'lanternquay', 100_000);
    from.caught('a', 'mistmere-fen', 100_000);
    from.caught('a', 'mistmere-fen', 131_000);
    expect(due(from, 131_000)).toEqual(['by-meter']);
    // While it is here nothing fills, and after it got away a third is there already.
    from.caught('a', 'mistmere-fen', 200_000);
    from.gone(rules.hunts[0] as Hunt, false, 600_000);
    expect(from.sightings(600_000, () => 'There', 3)[0]).toMatchObject({ full: 0.33 });
  });

  it('comes with a weather, and then rests', () => {
    const from = calls();
    from.sky('rain', 0);
    from.sky('fog', 1000);
    expect(due(from, 1000)).toEqual(['by-fog']);
    from.gone(rules.hunts[1] as Hunt, true, 600_000);
    from.sky('clear', 700_000);
    from.sky('fog', 800_000);
    expect(due(from, 800_000)).toEqual([]);
    from.sky('clear', 900_000);
    from.sky('fog', 600_000 + 61 * 60_000);
    expect(due(from, 600_000 + 61 * 60_000)).toEqual(['by-fog']);
  });

  it('comes for every third deed, and when called, and waits for room', () => {
    const from = calls();
    for (let i = 0; i < 3; i++) from.deed('lullaby', i);
    from.deed('something else', 3);
    expect(from.call('by-deed', 4)).toBe(false);
    expect(from.call('by-call', 4)).toBe(true);
    expect(from.mayCall('by-call', 5)).toBe(false);
    expect(due(from, 5, false)).toEqual([]);
    expect(due(from, 6)).toEqual(['by-deed', 'by-call']);
  });

  it('gives each turn of the clock once, also to a room that opens in the middle of it', () => {
    const from = new HuntCalls(HUNTS, () => 'x');
    const turn = turnAt(HUNTS, Date.UTC(2026, 11, 23, 12));
    if (!turn) throw new Error('No turn');
    const near = ({ begins }: Hunt) => begins.by === 'clock' && !begins.far;
    const [one] = from.due(turn.comes + 30_000, near);
    expect(one).toMatchObject({ visit: turn.visit, comes: -30 });
    expect(from.due(turn.comes + 31_000, near)).toEqual([]);
    // Nearly over, it is not begun any more.
    const late = new HuntCalls(HUNTS, () => 'x');
    expect(late.due(turn.comes + 470_000, near)).toEqual([]);
    expect(new HuntCalls(HUNTS, () => 'x', false).due(turn.comes, () => true)).toEqual([]);
  });

  it('tells the notice board of the next ones by place alone', () => {
    const now = Date.UTC(2026, 11, 23, 12);
    const list = new HuntCalls(HUNTS, () => 'x').sightings(now, ({ words }) => words.where, 3);
    // Three of the clock, and then the two meters and the one that waits for its weather.
    expect(
      list.map((one) => ('within' in one ? 'clock' : 'full' in one ? 'meter' : 'sky')),
    ).toEqual([
      ...['clock', 'clock', 'clock', 'meter', 'meter', 'sky'],
      // The Ash Flight, by lullabies; the Quarrel; Bergback; the One Outside, by full rings.
      ...['meter', 'meter', 'sky', 'meter'],
    ]);
    for (const { name } of HUNTS.hunts) expect(JSON.stringify(list)).not.toContain(name);
  });
});

it('reads only requests that a page makes', () => {
  expect(readHuntRequest({ type: 'press', turn: 1, step: 4, held: true })).toBeDefined();
  expect(readHuntRequest({ type: 'press', turn: 1, step: -4, held: true })).toBeUndefined();
  expect(readHuntRequest({ type: 'win' })).toBeUndefined();
  expect(readHuntRequest(null)).toBeUndefined();
});
