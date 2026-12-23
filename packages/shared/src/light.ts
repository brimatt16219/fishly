import type { Content } from '@fishly/content/secret';
import { pick, stream } from './random.ts';

/**
 * The drifting light: a pale light that settles on the water at one place
 * after another, where fish bite sooner. The room keeps one, the same for
 * everyone in it. Server only.
 */

/** Where it lies next: any place on another water than the last. Every place, at first. */
export function nextLight(content: Content, last: string | undefined, seed: number): string {
  const { spots } = content.lights;
  const before = spots.find(({ id }) => id === last)?.habitat;
  const others = spots.filter(({ habitat }) => habitat !== before);
  return pick(stream(seed, 'light'), others.length > 0 ? others : spots).id;
}
