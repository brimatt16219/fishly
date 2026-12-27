import { FLEETING } from '@fishly/content';
import { SEA_MAP } from '@fishly/content/lanternquay';
import { WalkMap } from '@fishly/shared';
import { describe, expect, it } from 'vitest';
import { HatThief, RUNS } from './hatThief';
import { HIDES } from './WickedShow';

const { thief: RULES } = FLEETING.wood.wicked;
const FAR = { x: HIDES[0]?.x ?? 0, z: (HIDES[0]?.z ?? 0) + 400 };

/** Goes up to him until he is out of breath, and says when that was. */
function tire(thief: HatThief, from: number): number {
  let now = from;
  for (let i = 0; i < RULES.flees; i++) {
    now += RUNS + 1;
    expect(thief.canTake(now, thief.at(now))).toBe(false);
    expect(thief.update({ now, player: thief.at(now), wearsHat: true })).toBe('fled');
  }
  return now + RUNS + 1;
}

describe('the small one who takes hats', () => {
  it('runs from whoever comes near, and then is out of breath', () => {
    const thief = new HatThief(RULES, HIDES, FAR);
    const first = thief.tree;
    expect(thief.update({ now: 100, player: FAR, wearsHat: true })).toBeUndefined();
    thief.update({ now: 100, player: thief.at(100), wearsHat: true });
    expect(thief.tree).not.toBe(first);
  });

  it('gives the hat up then, to whoever stands by him', () => {
    const thief = new HatThief(RULES, HIDES, FAR);
    const now = tire(thief, 100);
    const player = thief.at(now);
    expect(thief.update({ now, player, wearsHat: true })).toBeUndefined();
    expect(thief.canTake(now, { x: player.x + RULES.reach + 0.1, z: player.z })).toBe(false);
    expect(thief.canTake(now, player)).toBe(true);
    expect(thief.take(now)).toBe('caught');
    expect(thief.canTake(now, player)).toBe(false);
  });

  it("takes the player's own hat after that, once in a night, and gives it back", () => {
    const thief = new HatThief(RULES, HIDES, FAR);
    let now = tire(thief, 0);
    thief.take(now);
    expect(thief.update({ now: now + 1, player: FAR, wearsHat: true })).toBeUndefined();
    now += RULES.every + 1;
    expect(thief.update({ now, player: FAR, wearsHat: true })).toBe('pinched');
    now = tire(thief, now);
    expect(thief.take(now)).toBe('mine');
    now += RULES.every + 1;
    expect(thief.update({ now, player: FAR, wearsHat: true })).toBeUndefined();
    expect(thief.has).toBe('theirs');
  });

  it('leaves a bare head alone, and lets go of a hat when the night is over', () => {
    const night = (wearsHat: boolean): HatThief => {
      const thief = new HatThief(RULES, HIDES, FAR);
      const now = tire(thief, 0);
      thief.take(now);
      thief.update({ now: now + RULES.every, player: FAR, wearsHat });
      return thief;
    };
    expect(night(false).ends()).toBeUndefined();
    expect(night(true).ends()).toBe('dropped');
  });

  it('can be reached behind every tree', () => {
    const walk = new WalkMap(SEA_MAP);
    for (const { x, z } of HIDES) {
      const near = Array.from({ length: 16 }, (_, i) => (i / 16) * Math.PI * 2).filter((a) =>
        walk.fits(x + Math.sin(a) * 1.4, z + Math.cos(a) * 1.4),
      );
      expect(near.length).toBeGreaterThan(5);
    }
  });
});
