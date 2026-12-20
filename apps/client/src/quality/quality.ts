/**
 * Quality levels: what each one draws, which one a device starts on, and when
 * to drop to a lower one. The art and the game are the same at every level;
 * only effects change. See docs/rendering.md, "Quality levels".
 */

export const QUALITY_LEVELS = ['low', 'medium', 'high'] as const;
export type QualityLevel = (typeof QUALITY_LEVELS)[number];

export interface QualitySettings {
  lightShafts: boolean;
  /** Reduced glow spreads less far, which takes about half the work. */
  glow: 'full' | 'reduced' | 'off';
  /**
   * Width of the square shadow picture in pixels. 0 means no cast shadows:
   * characters get a round dark patch under their feet instead.
   */
  shadowMapSize: number;
  /** Whether the bottom shows through shallow water, bent by the waves. */
  refraction: boolean;
  /** Whether the sea mirrors the world above it. Without this it mirrors only the sky's colour. */
  reflections: boolean;
  /** The share of grass tufts and splash droplets that are drawn, from 0 to 1. */
  detail: number;
  /** How many lights shine besides the sun or moon. */
  extraLights: number;
}

export const QUALITY: Record<QualityLevel, QualitySettings> = {
  high: {
    lightShafts: true,
    glow: 'full',
    shadowMapSize: 2048,
    refraction: true,
    reflections: true,
    detail: 1,
    extraLights: 8,
  },
  medium: {
    lightShafts: false,
    glow: 'reduced',
    shadowMapSize: 1024,
    refraction: true,
    reflections: false,
    detail: 0.6,
    extraLights: 4,
  },
  low: {
    lightShafts: false,
    glow: 'off',
    shadowMapSize: 0,
    refraction: false,
    reflections: false,
    detail: 0.3,
    extraLights: 0,
  },
};

/**
 * The most lights besides the sun or moon that the WebGL 2 renderer is given.
 * On Windows its shaders take far longer to build with every light added:
 * the dock took 21 seconds to appear with eight lamps and 3 with four.
 */
export const MOST_LIGHTS_ON_WEBGL = 4;

/** How many lights shine besides the sun or moon, for a level and a renderer. */
export function extraLights(settings: QualitySettings, webgl: boolean): number {
  return webgl ? Math.min(settings.extraLights, MOST_LIGHTS_ON_WEBGL) : settings.extraLights;
}

/** What the browser says about the device. Nothing here leaves the device. */
export interface Device {
  /** True if the screen is used by touch. */
  touch: boolean;
  /** The shorter side of the screen, in CSS pixels. */
  shortSide: number;
  /** Memory in gigabytes, where the browser reports it. */
  memoryGb?: number | undefined;
  /** Processor cores, where the browser reports it. */
  cores?: number | undefined;
}

/** A touch screen with a short side below this is a phone or a small tablet. */
const HANDHELD_SHORT_SIDE = 900;
const LOW_MEMORY_HANDHELD_GB = 3;
const LOW_MEMORY_DESKTOP_GB = 4;
const FEW_CORES = 2;

/**
 * The level a device starts on. It is a first guess from what the browser
 * reports; `FrameWatch` lowers it if frames turn out slow.
 */
export function chooseQuality(device: Device): QualityLevel {
  const handheld = device.touch && device.shortSide < HANDHELD_SHORT_SIDE;
  if (handheld) {
    const short = device.memoryGb !== undefined && device.memoryGb <= LOW_MEMORY_HANDHELD_GB;
    return short ? 'low' : 'medium';
  }
  const weak =
    (device.memoryGb !== undefined && device.memoryGb <= LOW_MEMORY_DESKTOP_GB) ||
    (device.cores !== undefined && device.cores <= FEW_CORES);
  return weak ? 'medium' : 'high';
}

/** Reads a level from saved text or the address bar. Anything else gives nothing. */
export function parseQuality(text: string | null | undefined): QualityLevel | undefined {
  const wanted = text?.trim().toLowerCase();
  return QUALITY_LEVELS.find((level) => level === wanted);
}

/** The next level down, or nothing if already on the lowest. */
export function lowerQuality(level: QualityLevel): QualityLevel | undefined {
  const index = QUALITY_LEVELS.indexOf(level);
  return index > 0 ? QUALITY_LEVELS[index - 1] : undefined;
}

/** Frames are not judged until this many have passed, while shaders are still being built. */
const WARM_UP_FRAMES = 90;
/** How many frames are judged together. */
const WINDOW_FRAMES = 120;
/** Frames slower than this are below 28 a second. */
const SLOW_FRAME_MS = 1000 / 28;
/** A gap this long is the page being hidden or a one-off stall, not a slow device. */
const STALL_MS = 250;

/**
 * Watches how long frames take and says when the device cannot keep up.
 *
 * It judges a run of frames by the middle one, so a few stalls do not count,
 * and it only ever asks for less. After asking, it waits and judges afresh.
 */
export class FrameWatch {
  private warmUp = WARM_UP_FRAMES;
  private readonly frames: number[] = [];

  /** Adds one frame's time in milliseconds. True means: drop a quality level. */
  add(milliseconds: number): boolean {
    if (!(milliseconds > 0) || milliseconds >= STALL_MS) return false;
    if (this.warmUp > 0) {
      this.warmUp--;
      return false;
    }
    this.frames.push(milliseconds);
    if (this.frames.length < WINDOW_FRAMES) return false;

    const sorted = this.frames.slice().sort((a, b) => a - b);
    const middle = sorted[Math.floor(sorted.length / 2)] ?? 0;
    this.reset();
    return middle > SLOW_FRAME_MS;
  }

  /** Starts over, for after the quality level changes. */
  reset(): void {
    this.frames.length = 0;
    this.warmUp = WARM_UP_FRAMES;
  }
}
