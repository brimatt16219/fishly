import { describe, expect, it } from 'vitest';
import { FISH } from './index.ts';
import { LANDING_BLOCKING, LANDINGS, ownLanding } from './maps/landings.ts';
import { pageOf } from './rarities.ts';

describe('fish that came later', () => {
  it('leave a page that somebody has finished as it was', () => {
    const later = FISH.filter((species) => species.later);
    expect(later.length).toBeGreaterThan(0);
    for (const species of later) {
      const page = pageOf(FISH, species.area).map(({ id }) => id);
      expect(page).not.toContain(species.id);
      expect(page.length).toBeGreaterThan(0);
    }
  });
});

describe('landings', () => {
  it('swap the plain pier for the make of the place, and nothing else', () => {
    expect(ownLanding('dullstone', { model: 'dock-straight' }).model).toBe(
      'landing-stone-straight',
    );
    expect(ownLanding('dullstone', { model: 'barrel' }).model).toBe('barrel');
    expect(ownLanding('lanternquay', { model: 'dock-straight' }).model).toBe('dock-straight');
    expect(Object.keys(LANDINGS)).not.toContain('lanternquay');
    expect(Object.keys(LANDING_BLOCKING).length).toBeGreaterThan(0);
  });
});
