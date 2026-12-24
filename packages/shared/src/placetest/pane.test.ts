import { PLACE_TESTS } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import { STAND_IN } from './messages.ts';
import { type Drifting, PaneRun, type PaneView, paneFish, paneStep } from './pane.ts';

const RULES = PLACE_TESTS.pane;

/** Steers towards wherever `to` says, by the page's own rules. */
class Helm {
  now = 0;
  at: Drifting = { x: 0, z: 0, vx: 0, vz: 0 };
  readonly heard: string[] = [];
  readonly run: PaneRun;

  constructor(isDuck = false) {
    this.run = new PaneRun(RULES, 12, isDuck, 6, 0);
    this.run.join('me', 0);
  }
  get view(): PaneView {
    return this.run.view() as PaneView;
  }
  go(seconds: number, to?: () => { x: number; z: number } | undefined): void {
    for (let left = seconds; left > 0.001; left -= 0.1) {
      this.now += 0.1;
      const there = to?.();
      const [dx, dz] = there ? [there.x - this.at.x, there.z - this.at.z] : [0, 0];
      const far = Math.max(1.5, Math.hypot(dx, dz));
      for (let i = 0; i < RULES.steps / 10; i++) {
        this.at = paneStep(RULES, this.at, { x: dx / far, z: dz / far });
      }
      this.run.hear('me', { type: 'helm', ...this.at }, this.now);
      for (const { news } of this.run.tick(this.now)) this.heard.push(news.type);
    }
  }
}

describe('the round window', () => {
  it('goes no faster than she does, and never out of her water', () => {
    let at: Drifting = { x: 0, z: 0, vx: 0, vz: 0 };
    for (let i = 0; i < 900; i++) {
      at = paneStep(RULES, at, { x: 1, z: 1 });
      expect(Math.hypot(at.vx, at.vz)).toBeLessThanOrEqual(RULES.speed + 0.01);
    }
    expect(at.x).toBe(RULES.half);
  });

  it('is put right when it says it is somewhere else', () => {
    const me = new Helm();
    me.go(0.5);
    me.run.hear('me', { type: 'helm', x: 30, z: 0, vx: 0, vz: 0 }, me.now);
    expect(me.run.tick(me.now + 0.05)).toContainEqual({
      ...{ news: { type: 'put', at: { on: 'helm', x: 0, z: 0, facing: 0 } }, to: 'me' },
    });
  });

  it('finds what she passes over', () => {
    const me = new Helm();
    me.go(9, () => RULES.finds[0]);
    expect(me.view.found).toEqual(['table']);
  });

  it('stops a fish with the light, and catches it lying still beside it', () => {
    const me = new Helm();
    const fish = () => paneFish(RULES, 0, me.view.charmed[0], me.now);
    me.go(6, fish);
    expect(me.view.charmed[0]?.since).toBeDefined();
    const before = fish();
    me.go(1, fish);
    expect(fish()).toEqual(before);
    me.go(1.5);
    me.run.hear('me', { type: 'cast', x: 0, z: 0 }, me.now);
    me.go(4.2, () => {
      const { line } = me.view;
      if (line?.bites !== undefined && me.now > line.bites + 0.3) {
        me.run.hear('me', { type: 'hook' }, me.now);
      }
      return undefined;
    });
    expect(me.view.caught).toBe(1);
    expect(me.view.charmed.some(({ gone }) => gone !== undefined)).toBe(true);
  });

  it('has a duck for whoever takes the lamp, who gets by all there is to find', () => {
    const me = new Helm(true);
    expect(me.view).toMatchObject({ helm: STAND_IN, lamp: 'me' });
    for (let i = 0; i < 260 * 20 && me.view.found.length < RULES.finds.length; i++) {
      me.now += 0.05;
      me.run.tick(me.now);
    }
    expect(me.view.found).toHaveLength(RULES.finds.length);
    // A light that is turned too far stays at the edge of what it reaches.
    me.run.hear('me', { type: 'lamp', x: 50, z: 0 }, me.now);
    const lamp = me.run.people().find(({ id }) => id === 'lamp');
    expect(lamp?.x).toBeCloseTo(6 * RULES.lamp.turns);
  });
});
