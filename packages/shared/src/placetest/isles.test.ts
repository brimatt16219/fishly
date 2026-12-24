import { PLACE_TESTS, type SkyWay } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import {
  bridgesOf,
  fromView,
  heightsOf,
  IslesRun,
  type IslesView,
  isBridgeOpen,
  isInTime,
  isleOf,
  islesStep,
  postOf,
  standsUp,
} from './isles.ts';
import type { StandsAt } from './messages.ts';

const RULES = PLACE_TESTS.isles;
const BRIDGES = bridgesOf(RULES);

/** One player whose page walks by the same rules. */
class Player {
  now = 0;
  at: StandsAt = { on: 'near', x: 0, z: 0, facing: 0 };
  readonly run: IslesRun;

  constructor(way: SkyWay, isAlone: boolean) {
    this.run = new IslesRun(RULES, way, isAlone, 0);
    this.run.join('me', 0);
    this.go(0.05);
  }
  get view(): IslesView {
    return this.run.view() as IslesView;
  }
  get heights() {
    return heightsOf(RULES, this.view.hangs, this.now);
  }
  go(seconds: number, each: () => void = () => {}): void {
    for (let left = seconds; left > 0.001; left -= 0.05) {
      this.now += 0.05;
      each();
      this.run.hear('me', { type: 'at', ...this.at }, this.now);
      for (const { news, to } of this.run.tick(this.now)) {
        if (news.type === 'put' && to === 'me') this.at = news.at;
      }
    }
  }
  walk(to: { x: number; z: number }, most = 20): boolean {
    const far = (): number => Math.hypot(to.x - this.at.x, to.z - this.at.z);
    for (let i = 0; i < most * 20 && far() > 0.3; i++) {
      this.go(0.05, () => {
        const share = Math.min(1, 0.2 / far());
        const spot = {
          x: this.at.x + (to.x - this.at.x) * share,
          z: this.at.z + (to.z - this.at.z) * share,
        };
        this.at = { ...this.at, ...islesStep(RULES, BRIDGES, this.heights, this.at, spot) };
      });
    }
    return far() <= 0.3;
  }
  /** Over a bridge from middle to middle. */
  cross(id: string): boolean {
    const bridge = BRIDGES.find((one) => one.id === id);
    if (!bridge) throw new Error(id);
    const isA = this.at.on === bridge.a.id;
    const [first, last] = isA ? [bridge.from, bridge.to] : [bridge.to, bridge.from];
    const end = isA ? bridge.b : bridge.a;
    return (
      this.walk(first) &&
      this.walk(last) &&
      this.walk(fromView(end.right, end.away)) &&
      this.at.on === end.id
    );
  }
  toPost(): void {
    const isle = isleOf(RULES, this.at.on);
    if (isle) expect(this.walk(postOf(RULES, isle))).toBe(true);
  }
  /** Tugs at every end of the swing until the isle is on its way. Gives the seconds that took. */
  tug(): number {
    const began = this.now;
    const isle = this.at.on;
    const { to = 0 } = this.view.hangs[isle] ?? {};
    let last = -1;
    while (this.view.hangs[isle]?.to === to && this.now < began + 30) {
      this.go(0.05, () => {
        const swing = Math.round((this.now - this.view.swung) / RULES.swings);
        if (!isInTime(RULES, this.view.swung, this.now) || swing === last) return;
        last = swing;
        this.run.hear('me', { type: 'tug', t: this.now }, this.now);
      });
    }
    return this.now - began;
  }
}

describe('isles on lines', () => {
  it('go up one height for tugs in time, with whoever stands on them, and quicker for two', () => {
    const took = [true, false].map((isAlone) => {
      const me = new Player('tug', isAlone);
      me.toPost();
      const seconds = me.tug();
      expect(me.view.hangs.near?.to).toBe(1);
      me.go(RULES.warns + RULES.rises + 0.2);
      expect(me.at.on).toBe('near');
      expect(standsUp(BRIDGES, me.heights, me.at)).toBe(1);
      expect(me.view.done.rose).toBe(true);
      return seconds;
    });
    expect(took[1]).toBeLessThan((took[0] ?? 0) - 1);
  });

  it('do not go up for whoever tugs all the time', () => {
    const me = new Player('tug', true);
    me.toPost();
    for (let i = 0; i < 60; i++) {
      me.go(0.2);
      me.run.hear('me', { type: 'tug', t: me.now }, me.now);
    }
    expect(me.view.hangs.near?.to).toBe(0);
  });

  it('can be pulled up by holding on, twice as quickly by two', () => {
    const took = [true, false].map((isAlone) => {
      const me = new Player('pull', isAlone);
      me.toPost();
      me.run.hear('me', { type: 'hold', held: true }, me.now);
      const began = me.now;
      while (me.view.hangs.near?.to === 0 && me.now < 30) me.go(0.05);
      return me.now - began;
    });
    expect(took[0]).toBeCloseTo(RULES.pulls, 0);
    expect(took[1]).toBeLessThan(RULES.pulls * 0.7);
  });

  it('can be played to the end alone, over the steps that never move', () => {
    const me = new Player('tug', true);
    me.toPost();
    me.tug();
    me.go(RULES.warns + RULES.rises + 0.2);
    expect(me.cross('near|step-1')).toBe(true);
    expect(me.cross('step-0|step-1')).toBe(true);
    expect(me.cross('far|step-0')).toBe(true);
    expect(me.view.done.crossed).toBe(true);
    me.toPost();
    me.tug();
    me.go(RULES.warns + RULES.rises + 0.2);
    me.tug();
    me.go(RULES.warns + RULES.rises + 0.2);
    expect(me.view.done).toEqual({ rose: true, crossed: true, fell: true });
    expect(me.now).toBeLessThan(150);
  });

  it('have no bridge between two heights, and an edge that nobody goes over', () => {
    const me = new Player('tug', true);
    const near = BRIDGES.find(({ id }) => id === 'near|step-0');
    if (!near) throw new Error('No bridge');
    expect(isBridgeOpen(near, me.heights)).toBe(true);
    me.toPost();
    me.tug();
    me.go(RULES.warns + RULES.rises + 0.2);
    expect(isBridgeOpen(near, me.heights)).toBe(false);
    me.walk(near.to, 6);
    expect(me.at.on).toBe('near');
    const isle = isleOf(RULES, 'near');
    const middle = fromView(isle?.right ?? 0, isle?.away ?? 0);
    expect(Math.hypot(me.at.x - middle.x, me.at.z - middle.z)).toBeLessThan(isle?.radius ?? 0);
    // Nor for a page that says it is over there.
    me.at = { ...me.at, on: 'step-0', ...fromView(6.5, -5) };
    me.go(0.05);
    expect(me.at.on).toBe('near');
  });

  it('come down again after a while, and wait for whoever is on a bridge', () => {
    const me = new Player('tug', true);
    me.toPost();
    me.tug();
    me.go(RULES.warns + RULES.rises + 0.2);
    const bridge = BRIDGES.find(({ id }) => id === 'near|step-1');
    const until = me.view.hangs.near?.until ?? 0;
    me.walk(bridge?.from ?? { x: 0, z: 0 });
    me.walk({
      x: ((bridge?.from.x ?? 0) + (bridge?.to.x ?? 0)) / 2,
      z: ((bridge?.from.z ?? 0) + (bridge?.to.z ?? 0)) / 2,
    });
    expect(me.at.on).toBe('near|step-1');
    me.go(until - me.now + RULES.warns + 6);
    expect(me.heights('near').height).toBe(1);
    me.walk(fromView(7.5, 3));
    me.go(RULES.warns + RULES.rises + 1);
    expect(me.heights('near').height).toBe(0);
  });
});
