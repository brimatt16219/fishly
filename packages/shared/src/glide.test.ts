import { GLIDES, SEA_MAP } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import { glideFrom, glideIn, glidePaths, glidePose, glidesOf, readGlideRequest } from './glide.ts';
import { WalkMap } from './walk.ts';

const paths = [...glidePaths(GLIDES).values()];
/** With every way shut that something has to open. */
const walk = new WalkMap(SEA_MAP);
const terraces = (SEA_MAP.terraces ?? []).map(({ y, outline }) => ({ y, outline }));

function inside(outline: readonly (readonly [number, number])[], x: number, z: number): boolean {
  let isIn = false;
  outline.forEach(([ax, az], i) => {
    const [bx, bz] = outline[(i + outline.length - 1) % outline.length] ?? [ax, az];
    if (az > z !== bz > z && x < ((bx - ax) * (z - az)) / (bz - az) + ax) isIn = !isIn;
  });
  return isIn;
}

const groundAt = (x: number, z: number): number =>
  Math.max(0, ...terraces.filter(({ outline }) => inside(outline, x, z)).map(({ y }) => y));

describe('the ways down by glider', () => {
  it.each(paths)('goes from its board to its mat: $course.id', (path) => {
    const { from, to } = path.course;
    const [start, end] = [path.at(0), path.at(path.seconds)];
    expect(Math.hypot(start.x - from[0], start.z - from[2])).toBeLessThan(0.01);
    expect(Math.hypot(end.x - to[0], end.z - to[2])).toBeLessThan(0.01);
    expect(end.y).toBeCloseTo(to[1], 3);
    // Never longer than somebody likes to look on.
    expect(path.seconds).toBeGreaterThan('kind' in path.course ? 3 : 6);
    expect(path.seconds).toBeLessThan(24);
  });

  it.each(paths)('never jumps, and never goes much faster than it says: $course.id', (path) => {
    let last = path.at(0);
    for (let t = 0.1; t <= path.seconds; t += 0.1) {
      const now = path.at(t);
      const gone = Math.hypot(now.x - last.x, now.y - last.y, now.z - last.z);
      expect(gone / 0.1).toBeLessThan(path.course.pace * 1.1);
      last = now;
    }
  });

  it.each(paths)('stays over the ground until it is nearly down: $course.id', (path) => {
    for (let t = 1.2; t <= path.seconds - 2; t += 0.2) {
      const { x, y, z } = path.at(t);
      expect(y - groundAt(x, z), `${t.toFixed(1)} s`).toBeGreaterThan(1);
    }
  });

  // A short cut down and never a way past anything: what can be glided to can be walked to.
  it.each(paths)(
    'ends where one can walk to, with every way shut: $course.id',
    ({ course: { from, to } }) => {
      const [start, end] = [
        { x: from[0], z: from[2] },
        { x: to[0], z: to[2] },
      ];
      expect(walk.fits(start.x, start.z)).toBe(true);
      expect(walk.fits(end.x, end.z)).toBe(true);
      expect(walk.route(end, start, 0.5, 260)).toBeDefined();
    },
    60_000,
  );

  it('knows how long somebody has been under way by where they are', () => {
    for (const path of paths) {
      const half = path.seconds / 2;
      const { x, z } = path.at(half);
      expect(Math.abs(path.secondsAt(x, z) - half)).toBeLessThan(0.3);
    }
  });

  it('finds the board one stands at', () => {
    const [course] = GLIDES.courses;
    if (!course) throw new Error('none');
    const [x, , z] = course.from;
    expect(glideFrom(GLIDES, x + 1, z)?.id).toBe(course.id);
    expect(glideFrom(GLIDES, x + GLIDES.reach + 0.5, z)).toBeUndefined();
  });

  it('reads what it is sent, and nothing else', () => {
    expect(readGlideRequest({ type: 'fly', course: 'coral' })).toEqual({
      type: 'fly',
      course: 'coral',
    });
    for (const bad of [
      null,
      'fly',
      { type: 'fly' },
      { type: 'fly', course: '../x' },
      { course: 1 },
    ])
      expect(readGlideRequest(bad)).toBeUndefined();
    expect(glideIn(glidePose('fen'))).toBe('fen');
    expect(glideIn('sit:bench-1-0')).toBeUndefined();
    const record = { quest: 'glides', step: 0, count: 0, found: ['fen', 'gone'], done: false };
    expect(glidesOf(GLIDES, [record])).toEqual(['fen']);
  });
});
