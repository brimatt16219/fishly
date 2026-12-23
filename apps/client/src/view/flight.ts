import type { Flight, FlightStop } from '@fishly/content';

/** A spot in the world, or on a place that moves. */
export interface Spot3 {
  x: number;
  y: number;
  z: number;
}

/** Seconds a flight rests at what the place is remembered by, and takes to come back. */
const REST = 1;
const BACK = 1.1;
/** Of the time out and back, for the short ones: neither may take more than this share. */
const MOST_SHARE = 0.34;
/** Points a curve is measured by, between one stop and the next. */
const FINE = 16;

const smooth = (t: number): number => t * t * (3 - 2 * t);

/** A curve through its points, known by the way along it, so that it is flown at an even pace. */
export function curveThrough(points: readonly Spot3[]): (share: number) => Spot3 {
  const at = (i: number): Spot3 =>
    points[Math.max(0, Math.min(points.length - 1, i))] ?? { x: 0, y: 0, z: 0 };
  const line: Spot3[] = [at(0)];
  for (let i = 0; i + 1 < points.length; i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    for (let n = 1; n <= FINE; n++) {
      const t = n / FINE;
      // Catmull and Rom's curve, which passes through every point.
      const mixed = (key: 'x' | 'y' | 'z'): number =>
        0.5 *
        (2 * b[key] +
          (c[key] - a[key]) * t +
          (2 * a[key] - 5 * b[key] + 4 * c[key] - d[key]) * t * t +
          (3 * b[key] - a[key] - 3 * c[key] + d[key]) * t * t * t);
      line.push({ x: mixed('x'), y: mixed('y'), z: mixed('z') });
    }
  }
  const far = [0];
  for (let i = 1; i < line.length; i++) {
    const [a, b] = [line[i - 1], line[i]];
    if (a && b) far.push((far[i - 1] ?? 0) + Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z));
  }
  const all = far[far.length - 1] ?? 0;
  return (share) => {
    const wanted = Math.max(0, Math.min(1, share)) * all;
    const next = far.findIndex((metres) => metres >= wanted);
    const [b, a] = [line[next], line[next - 1]];
    if (!b) return at(points.length - 1);
    if (!a) return b;
    const from = far[next - 1] ?? 0;
    const t = (wanted - from) / ((far[next] ?? 0) - from || 1);
    return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, z: a.z + (b.z - a.z) * t };
  };
}

/** Where a flight is after some seconds: how far along its way out, and how far back with the player, each 0 to 1. */
export function flightAt(
  { seconds }: Pick<Flight, 'seconds'>,
  since: number,
): { out: number; back: number; over: boolean } {
  const back = Math.min(BACK, seconds * MOST_SHARE);
  const rest = Math.min(REST, seconds * MOST_SHARE);
  const out = seconds - rest - back;
  return {
    out: smooth(Math.max(0, Math.min(1, since / out))),
    back: smooth(Math.max(0, Math.min(1, (since - out - rest) / back))),
    over: since >= seconds,
  };
}

export const spotOf = ([x, y, z]: FlightStop): Spot3 => ({ x, y, z });
