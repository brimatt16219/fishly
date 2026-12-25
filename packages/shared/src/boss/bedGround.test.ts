import { STILL_ON_LINE } from '@fishly/content';
import { type BossSecret, CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import { stream } from '../random.ts';
import {
  atBed,
  type BedFloor,
  bedBreathAt,
  bedMark,
  bedMetres,
  bedOut,
  gripAt,
  noiseAt,
  onBed,
} from './bedWay.ts';
import { BOT_SKILLS, BossBot } from './bot.ts';
import { type BossEvent, BossFight } from './fight.ts';
import { lineSetup, startLine, stepLine, TRACK } from './line.ts';
import { readBossRequest } from './messages.ts';

const secret = CONTENT.bossSecrets['still-on-line'] as BossSecret;
const ROD = { control: 33, calm: 33 };
const { haul, hook, depths, quiet } = STILL_ON_LINE;
const at = (x: number, z: number) => atBed(STILL_ON_LINE, [x, z]);
const grip = (i: number) => atBed(STILL_ON_LINE, haul.grips[i] ?? [0, 0]);

/** A fight with its clock, and how all stands by what it has said. */
class Told {
  readonly fight: BossFight;
  readonly at: Record<string, { x: number; z: number }> = {};
  readonly said: BossEvent[] = [];
  floor: BedFloor | undefined;
  now = 0;

  constructor(change: Partial<BossSecret> = {}) {
    this.fight = new BossFight({
      boss: STILL_ON_LINE,
      secret: { ...secret, ...change },
      moves: CONTENT.fight,
      seed: 5,
      now: 0,
    });
  }

  run(until: () => boolean, most = 90): boolean {
    const end = this.now + most;
    while (!until() && this.now < end) {
      this.now += 0.05;
      for (const [id, { x, z }] of Object.entries(this.at)) this.fight.put(id, x, z, ROD, this.now);
      for (const { event } of this.fight.tick(this.now)) {
        this.said.push(event);
        if (event.type === 'bed') this.floor = event;
      }
    }
    return until();
  }

  waits(seconds: number): void {
    this.run(() => false, seconds);
  }

  stage(stage: string): boolean {
    return this.run(() => this.fight.stage === stage);
  }

  /** Until he breathes in, or out, for the next time. */
  breathes(isIn: boolean): void {
    const now = () => (this.floor ? bedBreathAt(this.floor.breath, this.now) : undefined);
    this.run(() => now()?.isIn !== isIn, 12);
    this.run(() => now()?.isIn === isIn && (now()?.number ?? -1) >= 0, 12);
    this.waits(0.4);
  }

  noise(): number {
    return this.floor ? noiseAt(STILL_ON_LINE, this.floor.noise, this.now) : 0;
  }

  struck(id: string): number {
    return this.said.filter((one) => one.type === 'struck' && one.to === id).length;
  }
}

/** Loose for the first time, with somebody at each of so many holds. */
function atLine(...ids: string[]): Told {
  const told = new Told();
  ids.forEach((id, i) => {
    told.at[id] = grip(i);
  });
  expect(told.stage('line')).toBe(true);
  for (const id of ids) told.fight.cast(id, told.now, 0.9);
  expect(told.stage('loose')).toBe(true);
  return told;
}

describe('the Bedside', () => {
  it('has room by his chin for whoever only fishes', () => {
    expect(onBed(STILL_ON_LINE, at(0, 18))).toBe(true);
    expect(onBed(STILL_ON_LINE, at(0, -6))).toBe(false);
    expect(gripAt(STILL_ON_LINE, grip(2))).toBe(2);
    expect(gripAt(STILL_ON_LINE, at(0, 24))).toBeUndefined();
  });

  it('lets a line down mark by mark, and never past the last', () => {
    expect(bedMark(STILL_ON_LINE, bedOut(STILL_ON_LINE, depths.runs * 0.5))).toBe(0);
    expect(bedMark(STILL_ON_LINE, bedOut(STILL_ON_LINE, depths.runs * 3.5))).toBe(3);
    expect(bedMark(STILL_ON_LINE, bedOut(STILL_ON_LINE, 99))).toBe(4);
    expect(bedMark(STILL_ON_LINE, Number.NaN)).toBe(0);
    expect(bedMetres(STILL_ON_LINE, 1)).toBe(2_000);
    expect(readBossRequest({ type: 'cast', out: 0.5 })).toEqual({ type: 'cast', out: 0.5 });
    expect(readBossRequest({ type: 'cast' })).toEqual({ type: 'cast' });
    for (const out of [1.2, -1, '1', Number.NaN]) {
      expect(readBossRequest({ type: 'cast', out })).toBeUndefined();
    }
  });
});

describe('the One Still on the Line', () => {
  it('takes only a line that hangs as deep as it does', () => {
    const told = new Told();
    told.at.ada = at(0, 18);
    told.stage('line');
    told.waits(0.2);
    expect(told.floor?.mark).toBe(4);
    expect(told.fight.cast('ada', told.now, 0.5)).toBe(false);
    // The next has to wait a moment, and then the right depth holds.
    expect(told.fight.cast('ada', told.now, 0.9)).toBe(false);
    told.waits(1);
    expect(told.fight.cast('ada', told.now, 0.9)).toBe(true);
    expect(told.said).toContainEqual({ type: 'pull', by: 'ada', what: 'empty' });
  });

  it('comes up when it is pulled at as he breathes in, once a breath, and lies longer for it', () => {
    const told = atLine('ada');
    const before = told.fight.strength;
    told.breathes(true);
    told.fight.work('ada', 'haul', told.now);
    told.fight.work('ada', 'haul', told.now);
    told.waits(0.1);
    expect(told.floor?.pulls).toBe(1);
    expect(told.fight.strength).toBeLessThan(before);
    expect(told.said).not.toContainEqual({ type: 'pull', by: 'ada', what: 'loud' });
    expect(told.fight.stage).toBe('loose');
    while ((told.floor?.pulls ?? 9) < (told.floor?.needs ?? 0)) {
      told.breathes(true);
      told.fight.work('ada', 'haul', told.now);
      told.waits(0.1);
    }
    // All of it is in, so it is still at once, and lies for as long as it can.
    expect(told.run(() => told.fight.stage === 'line', 3)).toBe(true);
    const since = told.now;
    told.run(() => told.fight.stage !== 'line', 80);
    expect(told.now - since).toBeGreaterThan(secret.hookedSeconds - 1);
  });

  it('is heard when it is pulled at out of time, and he half wakes', () => {
    const told = atLine('ada');
    told.breathes(false);
    const before = told.fight.strength;
    told.fight.work('ada', 'haul', told.now);
    told.waits(0.1);
    expect(told.noise()).toBeGreaterThan(quiet.wrong * 0.9);
    expect(told.floor?.pulls).toBe(0);
    while (!told.said.some((one) => one.type === 'all')) {
      told.fight.work('ada', 'haul', told.now);
      told.waits(0.05);
    }
    expect(told.said).toContainEqual({ type: 'all', what: 'woke' });
    expect(told.noise()).toBeLessThan(0.4);
    expect(told.fight.strength).toBeGreaterThanOrEqual(before);
  });

  it('comes farther when everybody pulls in the same breath', () => {
    const told = atLine('ada', 'bo');
    told.breathes(true);
    told.fight.work('ada', 'haul', told.now);
    told.fight.work('bo', 'haul', told.now);
    told.waits(0.1);
    expect(told.said).toContainEqual({ type: 'all', what: 'together' });
    expect(told.floor?.pulls).toBeCloseTo(2 + haul.together * 2);
  });

  it('strikes nobody who has not laid a hand on it, and sees only who walks', () => {
    const told = atLine('ada', 'bo');
    told.at.cy = at(-14, 4);
    const hush = () =>
      told.said.some((one) => one.type === 'marks' && one.marks[0]?.kind === 'hush');
    // Both step out of whatever is patted, until the eye opens. Then one walks up and down.
    told.run(() => {
      if (told.said.some((one) => one.type === 'marks') && !hush()) {
        told.at.ada = at(-20, 2);
        told.at.bo = at(-20, 12);
      }
      return hush();
    });
    expect(hush()).toBe(true);
    const [ada, bo] = [told.struck('ada'), told.struck('bo')];
    let way = 0.12;
    const until = told.now + 6;
    told.run(() => {
      const spot = told.at.ada;
      if (spot) told.at.ada = { x: spot.x + way, z: spot.z };
      const cy = told.at.cy;
      if (cy) told.at.cy = { x: cy.x - way, z: cy.z };
      if ((told.at.ada?.x ?? 0) > at(-16, 0).x || (told.at.ada?.x ?? 0) < at(-24, 0).x) way = -way;
      return told.now > until || told.struck('ada') > ada;
    });
    expect(told.struck('ada')).toBe(ada + 1);
    expect(told.struck('bo')).toBe(bo);
    expect(told.struck('cy')).toBe(0);
  });

  it('is won by keeping a hand on its hook, and by nothing else', () => {
    // Only the last of it, which begins loose.
    const boss = { ...STILL_ON_LINE, phases: STILL_ON_LINE.phases.slice(-1) };
    const phase = { ...secret.phases[3], waves: ['calm'] } as BossSecret['phases'][number];
    const fight = new BossFight({
      boss,
      secret: { ...secret, phases: [phase] },
      moves: CONTENT.fight,
      seed: 1,
      now: 0,
    });
    let now = 0;
    const by = atBed(STILL_ON_LINE, hook.at);
    const go = (seconds: number, spot = by) => {
      for (const until = now + seconds; now < until && !fight.isOver; ) {
        now += 0.05;
        fight.put('ada', spot.x, spot.z, ROD, now);
        fight.tick(now);
      }
    };
    go(STILL_ON_LINE.seconds.entrance + 20);
    expect(fight.strength).toBe(1);
    fight.work('ada', 'hook', now);
    go(hook.seconds / 2);
    const half = fight.strength;
    expect(half).toBeLessThan(0.6);
    // A step away lets go of it, and it stays as it is.
    go(5, at(0, 21));
    expect(fight.strength).toBeCloseTo(half, 1);
    go(1);
    expect(fight.stage).toBe('loose');
    fight.work('ada', 'hook', now);
    go(hook.seconds);
    expect(fight.stage).toBe('won');
    expect(fight.helped('ada')).toBe(true);
  });

  it('is landed by one steady stand-in, alone', () => {
    const told = new Told();
    const bot = new BossBot(
      STILL_ON_LINE,
      BOT_SKILLS.steady,
      stream(9, 'bot'),
      CONTENT.world.walkSpeed,
      undefined,
      'bot 0',
    );
    const { fight } = told;
    let now = 0;
    while (!fight.isOver) {
      now += 0.05;
      fight.put('bot 0', bot.x, bot.z, ROD, now);
      for (const { event } of fight.tick(now)) {
        bot.hear(event, now);
        if (event.type === 'wakes') [bot.x, bot.z] = STILL_ON_LINE.arena.wakes[0] ?? [0, 0];
      }
      if (fight.stage !== 'line') bot.loose();
      for (const act of bot.tick(now, 0.05)) {
        if (act.type === 'cast') fight.cast('bot 0', now, act.out);
        else if (act.type === 'work') fight.work('bot 0', act.what, now);
        else if (act.type === 'press') fight.press('bot 0', act.turn, act.step, act.held);
      }
    }
    expect(fight.stage).toBe('won');
    expect(now).toBeGreaterThan(240);
  }, 20_000);
});

describe('a hush on the bar', () => {
  it('makes it slow, and takes grip for each new press but none for holding on', () => {
    const setup = lineSetup(STILL_ON_LINE.line, ROD, 1);
    const hush = { kind: 'hush', shown: 0, from: 10, until: 200, low: 0, high: TRACK } as const;
    const play = (presses: (step: number) => boolean, attacks: (typeof hush)[]) => {
      const line = startLine(setup, 0);
      let fastest = 0;
      for (let step = 0; step < 100; step++) {
        stepLine(line, setup, TRACK / 2, attacks, presses(step));
        fastest = Math.max(fastest, Math.abs(line.speed));
      }
      return { grip: line.grip, fastest };
    };
    const often = (step: number) => step % 10 < 5;
    const seldom = (step: number) => step % 50 < 25;
    expect(play(often, [hush]).grip).toBeLessThan(play(seldom, [hush]).grip - 0.3);
    expect(play(seldom, [hush]).fastest).toBeLessThan(play(seldom, []).fastest);
  });
});
