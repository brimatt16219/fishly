import { describe, expect, it } from 'vitest';
import {
  Benchmark,
  formatBrief,
  formatReport,
  type LevelResult,
  readReport,
  summarise,
} from './benchmark';

describe('summarise', () => {
  it('gives nothing for no frames', () => {
    expect(summarise([])).toEqual({ frames: 0, fps: 0, typical: 0, slow: 0 });
  });

  it('reports steady frames as they are', () => {
    const stats = summarise(Array.from({ length: 200 }, () => 20));
    expect(stats.frames).toBe(200);
    expect(stats.fps).toBeCloseTo(50);
    expect(stats.typical).toBe(20);
    expect(stats.slow).toBe(20);
  });

  it('shows rare slow frames in the slowest figure but not the typical one', () => {
    const times = Array.from({ length: 200 }, (_, index) => (index % 50 === 0 ? 100 : 10));
    const stats = summarise(times);
    expect(stats.typical).toBe(10);
    expect(stats.slow).toBe(100);
    expect(stats.fps).toBeLessThan(100);
  });
});

/**
 * A made-up device: its screen refreshes every `refresh` ms and one drawing
 * of the picture takes `cost` ms. A frame waits for the next refresh.
 */
function run(refresh: number, costOf: (level: string) => number, levels: string[]) {
  const bench = new Benchmark<string>();
  let level = '';
  const switched: string[] = [];
  let results: LevelResult<string>[] | undefined;
  bench.onLevel = (next) => {
    level = next;
    switched.push(next);
  };
  bench.onDone = (done) => {
    results = done;
  };
  bench.start(levels);
  let frames = 0;
  while (bench.running && frames < 100_000) {
    const work = bench.repeats * costOf(level);
    bench.frame(Math.max(refresh, Math.ceil(work / refresh) * refresh));
    frames++;
  }
  return { results, switched, bench };
}

describe('Benchmark', () => {
  it('runs every level in order and then stops', () => {
    const { results, switched, bench } = run(16.7, () => 2, ['low', 'medium', 'high']);
    expect(switched).toEqual(['low', 'medium', 'high']);
    expect(results?.map((result) => result.level)).toEqual(['low', 'medium', 'high']);
    expect(bench.running).toBe(false);
    expect(bench.repeats).toBe(1);
  });

  it('finds the cost of a frame on a device held to its refresh rate', () => {
    const { results } = run(16.7, () => 2, ['high']);
    const result = results?.[0];
    // Ordinary frames all look like the refresh rate...
    expect(result?.stats.fps).toBeCloseTo(60, 0);
    // ...but the cost comes out near the true 2 ms.
    expect(result?.cost).toBeGreaterThan(1.9);
    expect(result?.cost).toBeLessThan(2.5);
  });

  it('finds the cost on a very fast device', () => {
    const { results } = run(6.9, () => 0.2, ['high']);
    expect(results?.[0]?.cost).toBeGreaterThan(0.19);
    expect(results?.[0]?.cost).toBeLessThan(0.3);
  });

  it('finds the cost on a device too slow for its screen', () => {
    const { results } = run(16.7, () => 40, ['high']);
    const result = results?.[0];
    expect(result?.stats.fps).toBeLessThan(25);
    expect(result?.cost).toBeGreaterThan(39);
    expect(result?.cost).toBeLessThan(51);
  });

  it('tells the levels apart', () => {
    const costs: Record<string, number> = { low: 3, high: 9 };
    const { results } = run(16.7, (level) => costs[level] ?? 1, ['low', 'high']);
    const [low, high] = results ?? [];
    expect(high?.cost ?? 0).toBeGreaterThan((low?.cost ?? 0) * 2);
  });

  it('ignores gaps from a hidden page and can be cancelled', () => {
    const bench = new Benchmark<string>();
    bench.start(['low']);
    for (let i = 0; i < 50; i++) bench.frame(5000);
    expect(bench.running).toBe(true);
    bench.cancel();
    expect(bench.running).toBe(false);
  });
});

const SAMPLE = {
  renderer: 'WebGPU',
  picture: '250x542 at x3',
  screen: '375x812 at 2x',
  time: '19:30',
  graphics: 'Test Chip',
  levels: [
    { level: 'low', stats: { frames: 240, fps: 59.94, typical: 16.7, slow: 18.04 }, cost: 2.345 },
    { level: 'high', stats: { frames: 240, fps: 60, typical: 16.7, slow: 33.4 }, cost: 0.184 },
  ],
};

describe('formatBrief', () => {
  it('fits the results on a narrow screen', () => {
    const lines = formatBrief(SAMPLE).split('\n');
    expect(lines).toEqual([
      'WebGPU  250x542 at x3  19:30',
      'low    60 fps  frame costs 2.3 ms',
      'high   60 fps  frame costs 0.18 ms',
    ]);
    for (const line of lines) expect(line.length).toBeLessThanOrEqual(40);
  });
});

describe('readReport', () => {
  it('passes a real report through unchanged', () => {
    expect(readReport(JSON.parse(JSON.stringify(SAMPLE)))).toEqual({
      ...SAMPLE,
      browser: undefined,
    });
  });

  it('strips anything that is not plain text', () => {
    const report = readReport({
      ...SAMPLE,
      graphics: 'Chip <b>|\n# heading',
      browser: 'x'.repeat(500),
    });
    expect(report?.graphics).toBe('Chip b heading');
    expect(report?.browser?.length).toBe(200);
  });

  it('refuses anything that is not a report', () => {
    expect(readReport(null)).toBeUndefined();
    expect(readReport('text')).toBeUndefined();
    expect(readReport({ ...SAMPLE, levels: [] })).toBeUndefined();
    expect(readReport({ ...SAMPLE, renderer: 5 })).toBeUndefined();
    expect(
      readReport({ ...SAMPLE, levels: [{ level: 'low', stats: {}, cost: 1 }] }),
    ).toBeUndefined();
    expect(
      readReport({ ...SAMPLE, levels: [{ ...SAMPLE.levels[0], cost: 'a lot' }] }),
    ).toBeUndefined();
    expect(
      readReport({ ...SAMPLE, levels: Array.from({ length: 9 }, () => SAMPLE.levels[0]) }),
    ).toBeUndefined();
  });
});

describe('formatReport', () => {
  it('makes a table that can be pasted into the results page', () => {
    const text = formatReport({ ...SAMPLE, browser: 'Test Browser 1.0' });
    expect(text.split('\n')).toEqual([
      'Renderer: WebGPU. Picture: 250x542 at x3. Screen: 375x812 at 2x. Game time: 19:30.',
      'Graphics: Test Chip',
      'Browser: Test Browser 1.0',
      '',
      '| Level | Frames a second | Typical frame (ms) | Slowest 1 in 100 (ms) | Cost of one frame (ms) |',
      '| --- | --- | --- | --- | --- |',
      '| low | 60 | 16.7 | 18.0 | 2.3 |',
      '| high | 60 | 16.7 | 33.4 | 0.18 |',
    ]);
  });
});
