/**
 * Measures how fast the demo draws, one quality level after another, so the
 * numbers from a laptop and a phone can be written down and compared.
 *
 * For each level it lets the picture settle, times ordinary frames, and then
 * works out what one frame costs to draw. Ordinary frames are held to the
 * screen's refresh rate, so on a fast device they all look the same; the cost
 * is found by drawing the frame several times over until the device falls
 * well behind, and dividing.
 */

/** Frames are not timed for this long after a level changes, while shaders are built. */
const SETTLE_MS = 1500;
/** How long ordinary frames are timed for. */
const SAMPLE_MS = 4000;
/** Frames ignored after the number of repeats changes. */
const COST_SKIP_FRAMES = 5;
/** Frames timed at each number of repeats. */
const COST_FRAMES = 12;
/** The frame must take at least this long before its cost is trusted. */
const COST_FLOOR_MS = 50;
/** ...and at least this many times an ordinary frame. */
const COST_TIMES_ORDINARY = 2.5;
const MOST_REPEATS = 1024;
/** A gap this long is the page being hidden, not a slow frame. */
const STALL_MS = 1000;

export interface FrameStats {
  frames: number;
  /** Frames a second, from the average frame. */
  fps: number;
  /** The middle frame, in milliseconds. */
  typical: number;
  /** Only 1 frame in 100 was slower than this, in milliseconds. */
  slow: number;
}

/** Sums up a list of frame times in milliseconds. */
export function summarise(times: readonly number[]): FrameStats {
  if (times.length === 0) return { frames: 0, fps: 0, typical: 0, slow: 0 };
  const sorted = [...times].sort((a, b) => a - b);
  const total = sorted.reduce((sum, ms) => sum + ms, 0);
  const at = (share: number): number =>
    sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * share))] ?? 0;
  return {
    frames: sorted.length,
    fps: total > 0 ? (1000 * sorted.length) / total : 0,
    typical: at(0.5),
    slow: at(0.99),
  };
}

export interface LevelResult<Level extends string> {
  level: Level;
  stats: FrameStats;
  /** What one frame costs to draw, in milliseconds. */
  cost: number;
}

type Phase = 'idle' | 'settle' | 'sample' | 'cost';

/**
 * Runs the measurement. Feed it every frame's time with `frame`; draw the
 * picture `repeats` times each frame while it runs.
 */
export class Benchmark<Level extends string> {
  /** How many times to draw the picture this frame. */
  repeats = 1;
  /** Called when a level should be switched on. */
  onLevel: (level: Level, index: number, count: number) => void = () => {};
  /** Called once with every level's result. */
  onDone: (results: LevelResult<Level>[]) => void = () => {};

  private phase: Phase = 'idle';
  private levels: readonly Level[] = [];
  private index = 0;
  private elapsed = 0;
  private times: number[] = [];
  private stats: FrameStats = summarise([]);
  private skip = 0;
  private results: LevelResult<Level>[] = [];

  get running(): boolean {
    return this.phase !== 'idle';
  }

  start(levels: readonly Level[]): void {
    if (this.running || levels.length === 0) return;
    this.levels = levels;
    this.results = [];
    this.begin(0);
  }

  /** Stops without a result. */
  cancel(): void {
    this.phase = 'idle';
    this.repeats = 1;
  }

  /** Takes one frame's time in milliseconds. */
  frame(milliseconds: number): void {
    if (!this.running || !(milliseconds > 0) || milliseconds >= STALL_MS) return;

    if (this.phase === 'settle') {
      this.elapsed += milliseconds;
      if (this.elapsed >= SETTLE_MS) {
        this.phase = 'sample';
        this.elapsed = 0;
        this.times = [];
      }
      return;
    }

    if (this.phase === 'sample') {
      this.elapsed += milliseconds;
      this.times.push(milliseconds);
      if (this.elapsed >= SAMPLE_MS) {
        this.stats = summarise(this.times);
        this.phase = 'cost';
        this.setRepeats(2);
      }
      return;
    }

    // Cost: draw the frame more and more times until the device is well behind.
    if (this.skip > 0) {
      this.skip--;
      return;
    }
    this.times.push(milliseconds);
    if (this.times.length < COST_FRAMES) return;
    // The middle frame, so that one or two stalls do not count.
    const average = summarise(this.times).typical;
    const enough = Math.max(COST_FLOOR_MS, this.stats.typical * COST_TIMES_ORDINARY);
    if (average < enough && this.repeats < MOST_REPEATS) {
      this.setRepeats(this.repeats * 2);
      return;
    }
    const level = this.levels[this.index];
    if (level !== undefined) {
      this.results.push({ level, stats: this.stats, cost: average / this.repeats });
    }
    this.repeats = 1;
    if (this.index + 1 < this.levels.length) {
      this.begin(this.index + 1);
    } else {
      this.phase = 'idle';
      this.onDone(this.results);
    }
  }

  private begin(index: number): void {
    this.index = index;
    this.phase = 'settle';
    this.elapsed = 0;
    this.repeats = 1;
    const level = this.levels[index];
    if (level !== undefined) this.onLevel(level, index, this.levels.length);
  }

  private setRepeats(repeats: number): void {
    this.repeats = repeats;
    this.skip = COST_SKIP_FRAMES;
    this.times = [];
  }
}

export interface BenchReport<Level extends string> {
  /** WebGPU or WebGL 2. */
  renderer: string;
  /** The low-resolution picture's size and scale. */
  picture: string;
  /** The screen's size in points and its pixel ratio. */
  screen: string;
  /** The time of day in the game, which decides how many lights are lit. */
  time: string;
  /** The graphics chip, where the browser tells. */
  graphics?: string | undefined;
  /** The browser's description of itself. */
  browser?: string | undefined;
  levels: readonly LevelResult<Level>[];
}

const one = (value: number): string => value.toFixed(1);
/** Small costs need more digits to mean anything. */
const cost = (value: number): string => (value < 1 ? value.toFixed(2) : value.toFixed(1));

/** The results as text that can be pasted straight into `docs/results.md`. */
export function formatReport<Level extends string>(report: BenchReport<Level>): string {
  const lines = [
    `Renderer: ${report.renderer}. Picture: ${report.picture}. Screen: ${report.screen}. Game time: ${report.time}.`,
  ];
  if (report.graphics) lines.push(`Graphics: ${report.graphics}`);
  if (report.browser) lines.push(`Browser: ${report.browser}`);
  lines.push(
    '',
    '| Level | Frames a second | Typical frame (ms) | Slowest 1 in 100 (ms) | Cost of one frame (ms) |',
    '| --- | --- | --- | --- | --- |',
  );
  for (const result of report.levels) {
    const { fps, typical, slow } = result.stats;
    lines.push(
      `| ${result.level} | ${Math.round(fps)} | ${one(typical)} | ${one(slow)} | ${cost(result.cost)} |`,
    );
  }
  return lines.join('\n');
}

/** The same results in a few short lines, for a narrow screen. */
export function formatBrief<Level extends string>(report: BenchReport<Level>): string {
  const width = Math.max(...report.levels.map((result) => result.level.length));
  const lines = [`${report.renderer}  ${report.picture}  ${report.time}`];
  for (const result of report.levels) {
    const fps = String(Math.round(result.stats.fps)).padStart(3);
    lines.push(`${result.level.padEnd(width)}  ${fps} fps  frame costs ${cost(result.cost)} ms`);
  }
  return lines.join('\n');
}

/** Keeps letters, digits and plain punctuation, so saved text cannot hold markup. */
const plain = (value: unknown, most = 200): string =>
  typeof value === 'string'
    ? value
        .replace(/[^\w .,:;()/+-]/g, '')
        .slice(0, most)
        .trim()
    : '';

const amount = (value: unknown): number | undefined =>
  typeof value === 'number' && Number.isFinite(value) && value >= 0 && value < 1e6
    ? value
    : undefined;

/**
 * Checks a report that arrived from a page before it is written to a file.
 * Gives nothing unless every number is a sensible number; text is cleaned.
 */
export function readReport(value: unknown): BenchReport<string> | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const from = value as Record<string, unknown>;
  if (!Array.isArray(from.levels) || from.levels.length === 0 || from.levels.length > 8) {
    return undefined;
  }
  const levels: LevelResult<string>[] = [];
  for (const entry of from.levels as unknown[]) {
    if (typeof entry !== 'object' || entry === null) return undefined;
    const { level, stats, cost: costOf } = entry as Record<string, unknown>;
    const numbers = (typeof stats === 'object' && stats !== null ? stats : {}) as Record<
      string,
      unknown
    >;
    const name = plain(level, 16);
    const frames = amount(numbers.frames);
    const fps = amount(numbers.fps);
    const typical = amount(numbers.typical);
    const slow = amount(numbers.slow);
    const frameCost = amount(costOf);
    if (
      !name ||
      frames === undefined ||
      fps === undefined ||
      typical === undefined ||
      slow === undefined ||
      frameCost === undefined
    ) {
      return undefined;
    }
    levels.push({ level: name, stats: { frames, fps, typical, slow }, cost: frameCost });
  }
  const renderer = plain(from.renderer, 16);
  if (!renderer) return undefined;
  return {
    renderer,
    picture: plain(from.picture, 40),
    screen: plain(from.screen, 40),
    time: plain(from.time, 20),
    graphics: plain(from.graphics) || undefined,
    browser: plain(from.browser) || undefined,
    levels,
  };
}
