import { CAPS } from '@fishly/content';
import { stepsDown } from '@fishly/shared';
import { describe, expect, it } from 'vitest';
import { Caps } from './Caps.ts';

const [cap, other] = CAPS.caps;
if (!cap || !other) throw new Error('No caps');
const on = (id: string, dx = 0, of = cap) => ({ id, x: of.x + dx, z: of.z });
const bog = { area: CAPS.area, habitat: CAPS.habitat };

describe('the caps in a room', () => {
  it('sink under somebody who stands, rise as they walk about, and are the same for whoever comes later', () => {
    const caps = new Caps();
    expect(caps.tick(0, [on('a')])).toEqual([]);
    expect(caps.tick(1, [on('a')])).toEqual([]);
    // Two seconds still: it sets out, and is told once.
    expect(caps.tick(2, [on('a')])).toEqual([{ cap: cap.id, steps: 0, sinks: true, ago: 0 }]);
    for (let t = 3; t <= 30; t++) expect(caps.tick(t, [on('a', 0.05)])).toEqual([]);
    expect(caps.steps(cap.id, 30)).toBe(7);
    // A page that joins now works out the same from what it is told.
    const [told] = caps.all(30);
    if (!told) throw new Error('Nothing told');
    expect(stepsDown(CAPS, told)).toBe(7);
    // They walk a metre: it turns round from where it is.
    expect(caps.tick(31, [on('a', 1)])).toEqual([{ cap: cap.id, steps: 7, sinks: false, ago: 0 }]);
    caps.tick(32, [on('a', 2)]);
    expect(caps.steps(cap.id, 33.5)).toBe(4);
  });

  it('come up again behind whoever leaves, and are forgotten at the top', () => {
    const caps = new Caps();
    for (let t = 0; t <= 60; t++) caps.tick(t, [on('a')]);
    expect(caps.steps(cap.id, 60)).toBe(CAPS.most);
    caps.tick(61, []);
    expect(caps.steps(cap.id, 61 + CAPS.up * 4)).toBe(CAPS.most - 4);
    for (let t = 62; t < 80; t++) caps.tick(t, []);
    expect(caps.all(80)).toEqual([]);
  });

  it('stay down for one who fishes while another walks about on them', () => {
    const caps = new Caps();
    for (let t = 0; t <= 20; t++) caps.tick(t, [on('a'), on('b', (t % 3) - 1)]);
    expect(caps.steps(cap.id, 20)).toBeGreaterThan(3);
  });

  it('say what water a line finds by the cap of whoever throws it', () => {
    const caps = new Caps();
    for (let t = 0; t <= 60; t++) caps.tick(t, [on('a')]);
    expect(caps.water(bog, on('a'), 60).habitat).toBe('toad-light');
    expect(caps.water(bog, on('b', 0, other), 60).habitat).toBe('cap-shade');
    expect(caps.water(bog, { x: 0, z: 0 }, 60).habitat).toBe('cap-shade');
  });
});
