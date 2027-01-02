import { MOMENT_LOOKS, OLD_MOMENTS, RODS } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { NO_HELP, reelSetup, startReel, stepReel } from '@fishly/shared';
import { describe, expect, it } from 'vitest';
import { lookSounds } from '../audio/lookSounds';
import { SCENES } from '../effects/moments/looks';
import { beforeStep, momentEvents } from '../fishing/momentEvents';
import { drawReel } from './FishingHud';
import { momentPicture } from './momentMarks';

/** Plays fifteen seconds on a fish that goes to and fro on the bar, and off it once. */
function played(id: string) {
  const rod = RODS.find((one) => one.id === id);
  if (!rod) throw new Error(id);
  const moments = (rod.gives?.moments ?? []).map((one) =>
    one.kind === 'wisps' ? { ...one, left: one.most } : one,
  );
  const setup = reelSetup(1, rod.stats, CONTENT.reel, { ...NO_HELP, moments });
  const state = startReel(setup);
  const told: { kind: string; n: number }[] = [];
  const pictures = new Set<string>();
  for (let step = 0; step < 900; step++) {
    state.progress = 0.2 + (step / 900) * 0.7;
    state.bar = 0.5;
    const off = step > 700 ? 0.45 : (Math.abs((step % 80) - 40) / 40 - 0.5) * 0.04;
    const before = beforeStep(state.moments);
    stepReel(state, setup, 0.5 + off, step % 2 === 0, false);
    told.push(...momentEvents(setup.moments, before, state.moments, step));
    if (step % 12 !== 0) continue;
    for (const width of [96, 200]) {
      const shown = momentPicture(state, setup, 0.5 + off, () => 0.7);
      const plain = { progress: 0.5, bar: 0.5, barWidth: 0.3, fish: 0.5 + off, inside: true };
      const sprite = drawReel(width, { ...plain, moments: shown } as never);
      const bare = drawReel(width, plain as never);
      expect(sprite.cells).toHaveLength(bare.cells.length);
      if (sprite.cells.join() !== bare.cells.join()) pictures.add(sprite.cells.join());
    }
  }
  return { told, pictures };
}

describe('the moments of the older rods, as they are seen', () => {
  it('have a scene and two sounds each', () => {
    const sounds = lookSounds(
      () => 0,
      () => 0,
    );
    for (const look of MOMENT_LOOKS) {
      expect(SCENES[look], look).toBeDefined();
      expect(sounds[`${look}Comes`], look).toBeDefined();
      expect(sounds[`${look}Does`], look).toBeDefined();
    }
  });

  it.each(Object.entries(OLD_MOMENTS))(
    '%s shows on the track and tells of itself',
    (id, [moment]) => {
      const { told, pictures } = played(id);
      // It moves, and is not one still picture.
      expect(pictures.size).toBeGreaterThan(3);
      expect(told.length).toBeGreaterThan(0);
      const look = moment && 'look' in moment ? moment.look : undefined;
      for (const { kind, n } of told) {
        expect(kind).toBe(look);
        expect(n).toBeGreaterThanOrEqual(0);
        expect(n).toBeLessThanOrEqual(12);
        if (!look) continue;
        const beat = SCENES[look].beat(n);
        for (const { lasts } of beat.pieces ?? []) expect(lasts).toBeGreaterThan(0);
      }
    },
  );
});
