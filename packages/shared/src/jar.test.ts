import { JAR } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import { jarWait, readJarRequest, runAt } from './jar.ts';

describe('the great jar', () => {
  it('has its runs one after another, over midnight too', () => {
    expect(runAt(JAR, 4.9)).toMatchObject({ last: 2 });
    expect(runAt(JAR, 5)).toEqual({ last: 0, left: 8 });
    expect(runAt(JAR, 23)).toEqual({ last: 2, left: 6 });
    expect(runAt(JAR, 29)).toEqual(runAt(JAR, 5));
  });

  it('helps more with each fork, and never without one', () => {
    expect(jarWait(JAR, 0)).toBeUndefined();
    expect(jarWait(JAR, 1)).toBe(JAR.wait.one);
    expect(jarWait(JAR, JAR.posts.length)).toBeCloseTo(JAR.wait.all, 9);
    expect(jarWait(JAR, 3)).toBeLessThan(JAR.wait.one);
  });

  it('reads only what a page may ask', () => {
    expect(readJarRequest({ type: 'fork', post: 2 })).toEqual({ type: 'fork', post: 2 });
    for (const bad of [null, 'fork', { type: 'fork' }, { type: 'fork', post: 1.5 }]) {
      expect(readJarRequest(bad)).toBeUndefined();
    }
    expect(readJarRequest({ type: 'x', post: 1 })).toBeUndefined();
    expect(readJarRequest({ type: 'fork', post: -1 })).toBeUndefined();
  });
});
