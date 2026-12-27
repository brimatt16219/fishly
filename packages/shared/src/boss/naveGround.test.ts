import { CLAMORNE } from '@fishly/content';
import { type BossSecret, CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import { heldWays, isFullIn, levelIn, songAt } from '../choir.ts';
import { stream } from '../random.ts';
import { BOT_SKILLS, BossBot } from './bot.ts';
import { type BossEvent, BossFight } from './fight.ts';
import {
  copyLine,
  type LineSetup,
  lineSetup,
  startLine,
  stepLine,
  TRACK,
  wasHeld,
} from './line.ts';
import type { Mark } from './marks.ts';
import {
  bankOf,
  hearsToll,
  inHall,
  type NaveFloor,
  type NaveSide,
  naveHeld,
  onNaveFloor,
  ropeEnd,
  staveAt,
  walkedTo,
} from './naveWay.ts';

const secret = CONTENT.bossSecrets.clamorne as BossSecret;
const ROD = { control: 32, calm: 32 };
const { seconds, arena } = CLAMORNE;

/** A fight with its clock, and how the hall stands by what it has said. */
class Told {
  readonly fight: BossFight;
  readonly at: Record<string, { x: number; z: number }> = {};
  readonly said: BossEvent[] = [];
  floor: NaveFloor | undefined;
  now = 0;

  constructor(side: NaveSide = 1) {
    this.fight = new BossFight({
      boss: CLAMORNE,
      secret,
      moves: CONTENT.fight,
      seed: 3,
      now: 0,
      side,
    });
  }

  run(until: () => boolean, most = 60): boolean {
    const end = this.now + most;
    while (!until() && this.now < end) {
      this.now += 0.05;
      for (const [id, { x, z }] of Object.entries(this.at)) this.fight.put(id, x, z, ROD, this.now);
      for (const { event } of this.fight.tick(this.now)) {
        this.said.push(event);
        if (event.type === 'nave') this.floor = event;
        if (event.type === 'lifted') this.at[event.to] = { x: event.x, z: event.z };
      }
    }
    return until();
  }

  waits(seconds: number): void {
    this.run(() => false, seconds);
  }

  loose(): boolean {
    return this.run(() => this.fight.stage === 'loose', seconds.entrance + 2);
  }

  /** Walks a rope to a pier, by hand. */
  tie(id: string, pier: number): void {
    const { floor } = this;
    const rope = floor?.ropes.findIndex((one) => one.by === undefined && one.pier === undefined);
    if (rope === undefined || rope < 0 || !floor) throw new Error('No rope is free');
    this.at[id] = ropeEnd(CLAMORNE, walkedTo(floor.walk, this.now), rope);
    this.waits(0.1);
    this.fight.work(id, 'rope', this.now);
    this.waits(0.1);
    expect(this.floor?.ropes[rope]?.by).toBe(id);
    const [out, along] = arena.piers[pier] ?? [0, 0];
    this.at[id] = inHall(CLAMORNE, floor.side, [out + 1.5, along]);
    this.waits(0.2);
    expect(this.floor?.ropes[rope]?.pier).toBe(pier);
  }
}

describe('Clamorne in the Nave', () => {
  it('walks at once, and lies still when its ropes are tied: the more of them, the longer', () => {
    const lies = [0, 2].map((tied) => {
      const all = new Told();
      all.at.a = inHall(CLAMORNE, 1, [15, -7]);
      expect(all.loose()).toBe(true);
      all.waits(1);
      for (let i = 0; i < tied; i++) all.tie('a', i);
      // Out of the way of whatever comes down, on the aisle.
      all.at.a = inHall(CLAMORNE, 1, [10, -7]);
      expect(all.run(() => all.fight.stage === 'line', 120)).toBe(true);
      expect(all.fight.strength).toBeCloseTo(1 - (tied / 2) * (secret.phases[0]?.deed ?? 0), 5);
      const from = all.now;
      all.run(() => all.fight.stage === 'loose', 120);
      return all.now - from;
    });
    expect(lies[0]).toBeCloseTo(secret.phases[0]?.slack ?? 0, 0);
    expect(lies[1]).toBeCloseTo(secret.hookedSeconds, 0);
  });

  it('sets everybody on a bank when the water comes, at no cost, and holds no line before', () => {
    const all = new Told(-1);
    all.at.a = inHall(CLAMORNE, -1, [10, 0]);
    all.loose();
    all.run(() => all.fight.stage === 'line', 120);
    all.at.a = inHall(CLAMORNE, -1, [20, 0]);
    all.at.b = inHall(CLAMORNE, -1, [36, 9]);
    all.waits(0.1);
    const before = all.fight.fighter('b')?.flames;
    expect(all.fight.cast('a', all.now)).toBe(false);
    all.waits(1.6);
    for (const id of ['a', 'b']) {
      const spot = all.at[id] ?? { x: 0, z: 0 };
      expect(onNaveFloor(CLAMORNE, -1, spot)).toBe(false);
      expect(spot.x).toBeCloseTo(bankOf(CLAMORNE, -1, spot).x, 0);
    }
    expect(all.fight.fighter('b')?.flames).toBe(before);
    all.waits(1.5);
    expect(all.fight.cast('a', all.now)).toBe(true);
  });

  it('is not heard behind a pier, nor from a bank', () => {
    const { x, z } = inHall(CLAMORNE, 1, arena.pool);
    const mark: Mark = { id: 1, kind: 'toll', x, z, angle: 0, size: 26, lands: 2, warning: 2 };
    const [out, along] = arena.piers[1] ?? [0, 0];
    const hears = (o: number, a: number) =>
      hearsToll(CLAMORNE, 1, mark, inHall(CLAMORNE, 1, [o, a]));
    expect(hears(out - 1.4, along + 1.4)).toBe(false);
    expect(hears(out + 1.4, along - 1.4)).toBe(true);
    expect(hears(10, 0)).toBe(false);
  });

  it('leaves whoever only stands by alone, and pays them nothing', () => {
    const all = new Told();
    all.at.a = inHall(CLAMORNE, 1, [20, 7]);
    all.at.b = inHall(CLAMORNE, 1, [8, 10]);
    all.waits(100);
    expect(all.fight.tookPart('a')).toBe(true);
    expect(all.fight.tookPart('b')).toBe(false);
    expect(all.fight.helped('b')).toBe(false);
    expect(all.fight.fighter('b')?.hits).toBe(0);
    expect(all.fight.counted).toBe(1);
    // The other hall is no part of it at all.
    expect(all.fight.claims(inHall(CLAMORNE, -1, [20, 0]))).toBe(false);
  });

  it('wants its voices answered where they belong, and settles down again if they are not', () => {
    const all = new Told();
    all.at.a = inHall(CLAMORNE, 1, [20, 7]);
    all.loose();
    all.at.a = inHall(CLAMORNE, 1, [10, 0]);
    all.run(() => all.fight.stage === 'line', 120);
    all.fight.strength = 0;
    all.run(() => all.floor?.voices !== undefined, 40);
    expect(all.fight.phase).toBe(1);
    const go = (voice: number) => {
      all.at.a = staveAt(CLAMORNE, voice);
      all.waits(0.1);
      all.fight.work('a', 'answer', all.now);
      all.waits(0.1);
    };
    go(all.floor?.voices?.called[0] ?? -1);
    const answered = all.fight.strength;
    expect(answered).toBeLessThan(1);
    all.run(() => all.floor?.voices?.answered.length === 0, 8);
    go(((all.floor?.voices?.called[0] ?? 0) + 1) % 4);
    expect(all.fight.strength).toBeGreaterThan(answered);
    expect(all.said.some((one) => one.type === 'did' && one.what === 'wrong')).toBe(true);
  });

  it('keeps the water of the other hall as it was, through any song, and gives it back', () => {
    const { choir } = CONTENT;
    const pools = choir.song.pools.filter(({ room }) => room === arena.room);
    const water = { from: 0, to: 0, at: 0, takes: 0 };
    const held = (now: number, ends?: number) =>
      naveHeld(
        CLAMORNE,
        { side: 1, holds: { at: 0, ...(ends !== undefined && { ends }) }, water },
        now,
      );
    // In the middle of the low song, and in the middle of the high one after it.
    for (const hour of [2, 6]) {
      const now = songAt(choir, hour);
      for (const pool of pools) {
        expect(isFullIn(now, pool, held(60))).toBe(pool.song === 'low');
        expect(levelIn(now, pool, held(60, 40))).toBeCloseTo(levelIn(now, pool), 5);
      }
      const ways = heldWays(choir, ['another'], now, held(60));
      expect(ways).toContain('another');
      expect(ways.filter((way) => way.startsWith('song-choir-nave'))).toHaveLength(2);
    }
  });

  it('is beaten by one slow player alone, and by a crowd', () => {
    for (const who of [['slow'], ['steady', 'slow', 'sharp', 'careless', 'steady']] as const) {
      const fight = new BossFight({
        boss: CLAMORNE,
        secret,
        moves: CONTENT.fight,
        seed: 2,
        now: 0,
      });
      const bots = who.map((skill, i) => {
        const id = `bot ${i}`;
        const speed = CONTENT.world.walkSpeed;
        const bot = new BossBot(CLAMORNE, BOT_SKILLS[skill], stream(2, id), speed, undefined, id);
        return { id, bot };
      });
      const [wake = [0, 0]] = arena.wakes;
      for (let now = 0; !fight.isOver; now += 0.05) {
        for (const { id, bot } of bots) fight.put(id, bot.x, bot.z, ROD, now);
        const said = fight.tick(now);
        for (const { id, bot } of bots) {
          for (const { to, event } of said) {
            if (to !== undefined && to !== id) continue;
            if (event.type === 'wakes') [bot.x, bot.z] = wake;
            bot.hear(event, now);
          }
          if (fight.stage !== 'line') bot.loose();
          for (const act of bot.tick(now, 0.05)) {
            if (act.type === 'cast') fight.cast(id, now);
            else if (act.type === 'work') fight.work(id, act.what, now);
            else if (act.type === 'press') fight.press(id, act.turn, act.step, act.held);
          }
        }
      }
      expect(fight.stage).toBe('won');
      for (const { id } of bots) expect(fight.helped(id)).toBe(true);
    }
  });
});

describe('an echo on the bar', () => {
  const [ithmere] = CONTENT.bosses;
  if (!ithmere) throw new Error('No boss');
  const rules = { ...ithmere.line, echo: { after: 2, push: 1.6 } };
  const setup: LineSetup = lineSetup(rules, ROD, 0.5);
  const echo = [{ kind: 'echo', shown: 0, from: 200, until: 400, low: 0, high: TRACK }] as const;

  it('is what the hand did two seconds before, and is kept no longer than that', () => {
    const line = startLine(setup, 0);
    const held: boolean[] = [];
    const { after = 0 } = setup;
    for (let step = 0; step < 400; step++) {
      held.push(step % 14 < 6);
      stepLine(line, setup, 500, echo, step % 14 < 6);
      if (step >= after) expect(wasHeld(line, step - after)).toBe(held[step - after]);
    }
    expect((line.turned ?? []).length).toBeLessThan(24);
    const own = copyLine(line);
    own.turned?.push(1);
    expect(line.turned).not.toContain(1);
  });

  it('changes nothing for a boss that has none', () => {
    const other = lineSetup(ithmere.line, ROD, 0.5);
    const line = startLine(other, 0);
    stepLine(line, other, 500, [], true);
    expect(line.turned).toBeUndefined();
  });
});
