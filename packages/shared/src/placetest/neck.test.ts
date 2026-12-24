import { PLACE_TESTS } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import { STAND_IN, type StandsAt } from './messages.ts';
import { NeckRun, type NeckView, neckAt, neckStep, offHead, ontoHead } from './neck.ts';

const RULES = PLACE_TESTS.neck;

/** One player with a page that does no more than say where it stands. */
class Player {
  now = 0;
  at: StandsAt = { on: 'land', x: 0, z: 0, facing: 0 };
  readonly heard: string[] = [];
  readonly run: NeckRun;

  constructor(run: NeckRun) {
    this.run = run;
    run.join('me', 0);
    this.go(0.05);
  }
  get view(): NeckView {
    return this.run.view() as NeckView;
  }
  get pose() {
    return neckAt(RULES, this.view.way, this.view.phase, this.now);
  }
  go(seconds: number, each: () => void = () => {}): void {
    for (let left = seconds; left > 0; left -= 0.05) {
      this.now += 0.05;
      for (const { news, to } of this.run.tick(this.now)) {
        if (to !== undefined && to !== 'me') continue;
        this.heard.push(news.type);
        if (news.type === 'put') this.at = news.at;
      }
      each();
      this.run.hear('me', { type: 'at', ...this.at }, this.now);
    }
  }
  until(mood: string, most = 60, each?: () => void): void {
    for (let i = 0; i < most * 20 && this.view.phase.mood !== mood; i++) this.go(0.05, each);
    expect(this.view.phase.mood).toBe(mood);
  }
}

describe('a neck to fish from', () => {
  it('stops for whoever stands still, lifts them, and sets them down on land', () => {
    const me = new Player(new NeckRun(RULES, 'high', false, 4, 0));
    me.until('waits');
    const { head } = me.pose;
    expect(Math.hypot(head.x - me.at.x, head.z - me.at.z)).toBeLessThan(4.2);
    me.run.hear('me', { type: 'up' }, me.now);
    me.go(0.1);
    expect(me.at.on).toBe('head');
    me.until('carries');
    expect(me.pose.head.y).toBeCloseTo(RULES.head.high.up);
    // The one who stands in has come along.
    expect(me.run.people().find(({ id }) => id === STAND_IN)?.on).toBe('head');
    me.until('walks', 90);
    expect(me.at.on).toBe('land');
    expect(me.run.people().every(({ on }) => on === 'land')).toBe(true);
    const far = Math.hypot(me.at.x, me.at.z);
    expect(far).toBeGreaterThan(RULES.land.from);
    expect(far).toBeLessThan(RULES.land.until);
  });

  it('goes on by itself when nobody steps up, and does not lift anybody then', () => {
    const me = new Player(new NeckRun(RULES, 'low', true, 4, 0));
    me.until('waits');
    me.go(RULES.waits + 0.2);
    expect(me.view.phase.mood).toBe('walks');
    expect(me.at.on).toBe('land');
  });

  it('turns away from whoever runs at it', () => {
    const me = new Player(new NeckRun(RULES, 'low', true, 4, 0));
    me.until('shies', 20, () => {
      const { body } = me.pose;
      const [dx, dz] = [body.x - me.at.x, body.z - me.at.z];
      const far = Math.hypot(dx, dz);
      me.at = {
        ...me.at,
        ...neckStep(RULES, me.pose, 'land', {
          x: me.at.x + (dx / far) * 0.2,
          z: me.at.z + (dz / far) * 0.2,
        }),
      };
    });
    expect(me.at.on).toBe('land');
  });

  it('gives a fish to a press at the bite, and none before it', () => {
    const me = new Player(new NeckRun(RULES, 'walks', true, 4, 0));
    me.until('waits');
    me.run.hear('me', { type: 'up' }, me.now);
    me.until('carries');
    const throws = (): void => {
      me.run.hear('me', { type: 'cast', x: me.at.x, z: me.at.z + 6 }, me.now);
      expect(me.view.lines).toHaveLength(1);
    };
    throws();
    me.go(1);
    me.run.hear('me', { type: 'hook' }, me.now);
    expect(me.view).toMatchObject({ caught: 0, lines: [] });
    throws();
    const bites = me.view.lines[0]?.bites ?? 0;
    me.go(bites - me.now + 0.3);
    me.run.hear('me', { type: 'hook' }, me.now);
    expect(me.view.caught).toBe(1);
    // Its line is not thrown on land.
    me.run.hear('me', { type: 'cast', x: 0, z: -9 }, me.now);
    expect(me.view.lines.length).toBeLessThanOrEqual(1);
  });

  it('keeps feet on land out of its body and out of the water, and knows its head both ways', () => {
    const pose = neckAt(
      RULES,
      'low',
      { mood: 'walks', was: 'walks', at: 0, round: 1, speed: 0 },
      9,
    );
    const inside = neckStep(RULES, pose, 'land', { x: pose.body.x + 0.3, z: pose.body.z });
    expect(Math.abs(ontoHead(pose.body, inside).x)).toBeGreaterThan(RULES.body.wide / 2 - 0.01);
    const wet = neckStep(RULES, pose, 'land', { x: 1, z: 2 });
    expect(Math.hypot(wet.x, wet.z)).toBeGreaterThan(RULES.land.from);
    const spot = ontoHead(pose.head, offHead(pose.head, { x: 0.7, z: -1.2 }));
    expect(spot.x).toBeCloseTo(0.7);
    expect(spot.z).toBeCloseTo(-1.2);
  });

  it('never jumps: from one frame to the next its head goes less than a pace', () => {
    const me = new Player(new NeckRun(RULES, 'high', false, 4, 0));
    let { head } = me.pose;
    let isUp = false;
    me.go(100, () => {
      const next = me.pose.head;
      const gone = Math.hypot(next.x - head.x, next.y - head.y, next.z - head.z);
      expect(gone).toBeLessThan(0.75);
      head = next;
      if (me.view.phase.mood === 'waits' && !isUp) me.run.hear('me', { type: 'up' }, me.now);
      isUp = me.at.on === 'head';
    });
  });
});
