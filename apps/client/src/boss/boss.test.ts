import { ITHMERE } from '@fishly/content';
import {
  type BossEvent,
  type BossRequest,
  type LineAttack,
  lineSetup,
  startLine,
  stepLine,
} from '@fishly/shared';
import * as THREE from 'three/webgpu';
import { describe, expect, it } from 'vitest';
import { BossLine } from './BossLine';
import { bossLines } from './bookPage';
import { drawFlames, drawLine, drawStir, drawStrength } from './drawLine';
import { bezier, Heavy, type Length, layAlong, layHump, onHump } from './spine';

const RATE = ITHMERE.line.stepsPerSecond;
const setup = lineSetup(ITHMERE.line, { control: 14 }, 0.93);
const PATH = Array.from({ length: 2000 }, (_, i) => 500 + (((i * 37) % 200) - 100));

function newLine() {
  const sent: BossRequest[] = [];
  const said: string[] = [];
  const line = new BossLine(ITHMERE.line.recastSeconds, RATE, (request) => sent.push(request), {
    took: () => said.push('took'),
    snapped: () => said.push('snapped'),
    refused: () => said.push('refused'),
  });
  const path = (
    now: number,
    from: number,
    until: number,
    attacks: LineAttack[] = [],
  ): BossEvent => ({
    type: 'path',
    turn: 1,
    now,
    from,
    path: PATH.slice(from, until),
    attacks,
  });
  return { line, sent, said, path };
}

describe("the player's own line", () => {
  it('plays the same steps as the room does, whatever the frames are', () => {
    const { line, sent, path } = newLine();
    line.receive(path(0, 0, 1500), 10);
    expect(line.throw(10.1)).toBe(true);
    expect(sent).toEqual([{ type: 'cast' }]);
    line.receive({ type: 'line', to: 'me', turn: 1, from: 12, setup }, 10.15);
    let now = 10.15;
    for (let i = 0; now < 13; i++) {
      now += [0.004, 0.031, 0.016, 0.09][i % 4] ?? 0.016;
      line.update(now, Math.floor(now * 2.7) % 2 === 0);
    }
    const presses = sent.flatMap((one) => (one.type === 'press' ? [one] : []));
    expect(presses.length).toBeGreaterThan(4);
    const state = startLine(setup, 12);
    let held = false;
    const until = Math.floor((now - 10) * RATE);
    while (state.step <= until) {
      held = presses.find(({ step }) => step === state.step)?.held ?? held;
      stepLine(state, setup, PATH[state.step] ?? 500, [], held);
    }
    expect(line.picture()?.bar).toBe(state.bar);
    expect(line.picture()?.grip).toBe(state.grip);
  });

  it('takes the word of the room when a press came too late, and plays on from there', () => {
    const { line, path } = newLine();
    line.receive(path(0, 0, 1500), 0);
    line.throw(0);
    line.receive({ type: 'line', to: 'me', turn: 1, from: 6, setup }, 0.05);
    line.update(1, false);
    const room = { ...startLine(setup, 30), bar: 0.8, grip: 0.9 };
    line.receive({ type: 'fix', to: 'me', turn: 1, line: room, holding: true }, 1);
    // From step 30 with the input held until now, step 60, as nothing else was pressed.
    const state = { ...room };
    while (state.step <= 60) stepLine(state, setup, PATH[state.step] ?? 500, [], true);
    expect(line.picture()?.bar).toBe(state.bar);
  });

  it('snaps, waits, and may be thrown again; and comes in when the room says nothing', () => {
    const { line, said, path } = newLine();
    line.receive(path(0, 0, 1500), 0);
    line.throw(0);
    line.receive({ type: 'line', to: 'me', turn: 1, from: 6, setup }, 0.05);
    // Held against the end of the track, with the mark in the middle.
    for (let now = 0; now < 8 && !said.includes('snapped'); now += 0.02) line.update(now, true);
    expect(said).toEqual(['took', 'snapped']);
    expect(line.isOut).toBe(false);
    const snapped = 8;
    expect(line.throw(snapped - 7.9)).toBe(false);
    expect(line.throw(snapped + ITHMERE.line.recastSeconds)).toBe(true);
    line.update(snapped + 9, false);
    expect(said.at(-1)).toBe('refused');
  });

  it('starts afresh with each turn', () => {
    const { line, path } = newLine();
    line.receive(path(0, 0, 100), 0);
    line.throw(0);
    line.receive({ type: 'line', to: 'me', turn: 1, from: 6, setup }, 0.05);
    line.receive({ ...path(0, 0, 100), turn: 2 } as BossEvent, 20);
    expect(line.isOut).toBe(false);
    expect(line.turn).toBe(2);
  });
});

describe('the serpent', () => {
  const lengths = (): Length[] =>
    Array.from({ length: 30 }, () => ({
      at: new THREE.Vector3(),
      ahead: new THREE.Vector3(),
      back: new THREE.Vector3(),
    }));

  it('has its lengths evenly along its neck, the first under the head', () => {
    const points = [
      new THREE.Vector3(0, -4, 0),
      new THREE.Vector3(0, 2, -2),
      new THREE.Vector3(1, 3, 2),
      new THREE.Vector3(1, 6, 3),
    ] as const;
    const into = lengths();
    const back = new THREE.Vector3(0, 0, -1);
    const count = layAlong((t, out) => bezier(points, t, out), 1.5, back, into, 0);
    expect(count).toBeGreaterThan(5);
    expect(into[0]?.at.distanceTo(points[3])).toBeCloseTo(0.75, 1);
    for (let i = 1; i < count; i++) {
      const apart = (into[i] as Length).at.distanceTo((into[i - 1] as Length).at);
      expect(apart).toBeGreaterThan(1.3);
      expect(apart).toBeLessThan(1.55);
      expect((into[i] as Length).ahead.length()).toBeCloseTo(1);
    }
  });

  it('comes up and goes down under the water, and its body runs through without a jump', () => {
    const hump = { angle: 1, radius: 20, long: 12, top: 3, deep: 2 };
    expect(onHump(hump, 0, new THREE.Vector3()).y).toBeCloseTo(-2);
    expect(onHump(hump, 0.5, new THREE.Vector3()).y).toBeCloseTo(3);
    const [a, b] = [lengths(), lengths()];
    layHump(hump, 1.5, 1.49, a, 0);
    layHump(hump, 1.5, 1.51, b, 0);
    // The one that went round is the one before it now.
    expect(a[2]?.at.distanceTo(b[3]?.at ?? new THREE.Vector3())).toBeLessThan(0.1);
  });

  it('moves like something heavy, and never past where it is going', () => {
    const head = new Heavy(0);
    let last = 0;
    for (let i = 0; i < 120; i++) {
      const at = head.to(10, 0.5, 1 / 60);
      expect(at).toBeGreaterThanOrEqual(last - 1e-9);
      expect(at).toBeLessThanOrEqual(10.001);
      last = at;
    }
    expect(last).toBeCloseTo(10, 1);
    // A frame that took far too long does no harm.
    expect(new Heavy(0).to(10, 0.1, 3)).toBeLessThanOrEqual(10.001);
  });
});

describe('what lies over the fight', () => {
  const picture = {
    bar: 0.5,
    width: 0.34,
    mark: 0.5,
    grip: 0.6,
    inside: true,
    held: false,
    attacks: [],
    step: 50,
  };
  const cells = (attacks: LineAttack[], step: number) =>
    drawLine(116, { ...picture, attacks, step }, false).cells.join();

  it('tells each attack from the others, and what shows from what harms', () => {
    const at = { shown: 10, from: 60, until: 160, low: 100, high: 400 } as const;
    const seen = new Set<string>();
    for (const kind of ['whirl', 'beam', 'hands'] as const) {
      seen.add(cells([{ kind, ...at }], 40));
      seen.add(cells([{ kind, ...at }], 110));
    }
    seen.add(cells([], 40));
    expect(seen.size).toBe(7);
  });

  it('keeps to its width on the narrowest phone', () => {
    for (const width of [70, 116, 128]) {
      expect(drawLine(width, { ...picture, bar: 1.4, mark: -1 }, true).width).toBe(width);
      expect(drawStrength(width, 3, 0.2, 0.4).width).toBe(width);
    }
    expect(drawFlames(1, 3).cells.join()).not.toBe(drawFlames(2, 3).cells.join());
    expect(drawStir(0.5).cells.join()).not.toBe(drawStir(0.7).cells.join());
  });

  it('writes a page for the book', () => {
    expect(bossLines(ITHMERE, undefined)).toEqual([ITHMERE.book.unmet]);
    const record = { boss: 'ithmere', wins: 2, fewestHits: 1, firstWon: 1e12 };
    const lines = bossLines(ITHMERE, record, 4).join('\n');
    expect(lines).toContain('Beaten 2 times');
    expect(lines).toContain('gold trophy is yours');
    expect(lines).toContain('Mask Shards in your pouch: 4');
  });
});
