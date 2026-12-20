import { describe, expect, it } from 'vitest';
import {
  chooseQuality,
  extraLights,
  FrameWatch,
  lowerQuality,
  MOST_LIGHTS_ON_WEBGL,
  parseQuality,
  QUALITY,
  QUALITY_LEVELS,
} from './quality';

describe('quality settings', () => {
  it('never draws more at a lower level', () => {
    for (let i = 1; i < QUALITY_LEVELS.length; i++) {
      const lower = QUALITY[QUALITY_LEVELS[i - 1] ?? 'low'];
      const higher = QUALITY[QUALITY_LEVELS[i] ?? 'high'];
      expect(lower.shadowMapSize).toBeLessThanOrEqual(higher.shadowMapSize);
      expect(lower.detail).toBeLessThanOrEqual(higher.detail);
      expect(lower.extraLights).toBeLessThanOrEqual(higher.extraLights);
      expect(Number(lower.lightShafts)).toBeLessThanOrEqual(Number(higher.lightShafts));
      expect(Number(lower.refraction)).toBeLessThanOrEqual(Number(higher.refraction));
      expect(Number(lower.reflections)).toBeLessThanOrEqual(Number(higher.reflections));
    }
  });

  it('keeps light shafts for high only', () => {
    expect(QUALITY.high.lightShafts).toBe(true);
    expect(QUALITY.medium.lightShafts).toBe(false);
    expect(QUALITY.low.lightShafts).toBe(false);
  });
});

describe('extraLights', () => {
  it('gives WebGPU every light the level asks for', () => {
    for (const level of QUALITY_LEVELS) {
      expect(extraLights(QUALITY[level], false)).toBe(QUALITY[level].extraLights);
    }
  });

  it('gives WebGL 2 no more than its limit, and never more than the level asks for', () => {
    expect(extraLights(QUALITY.high, true)).toBe(MOST_LIGHTS_ON_WEBGL);
    for (const level of QUALITY_LEVELS) {
      expect(extraLights(QUALITY[level], true)).toBeLessThanOrEqual(QUALITY[level].extraLights);
    }
    expect(extraLights(QUALITY.low, true)).toBe(0);
  });
});

describe('chooseQuality', () => {
  it('starts a desktop on high', () => {
    expect(chooseQuality({ touch: false, shortSide: 1080, memoryGb: 8, cores: 8 })).toBe('high');
  });

  it('starts a desktop on high when the browser reports nothing', () => {
    expect(chooseQuality({ touch: false, shortSide: 1080 })).toBe('high');
  });

  it('starts a weak desktop on medium', () => {
    expect(chooseQuality({ touch: false, shortSide: 768, memoryGb: 4, cores: 4 })).toBe('medium');
    expect(chooseQuality({ touch: false, shortSide: 768, cores: 2 })).toBe('medium');
  });

  it('starts a phone on medium', () => {
    expect(chooseQuality({ touch: true, shortSide: 390, memoryGb: 8, cores: 8 })).toBe('medium');
    expect(chooseQuality({ touch: true, shortSide: 390 })).toBe('medium');
  });

  it('starts a phone with little memory on low', () => {
    expect(chooseQuality({ touch: true, shortSide: 360, memoryGb: 2, cores: 8 })).toBe('low');
  });

  it('treats a large touch screen as a desktop', () => {
    expect(chooseQuality({ touch: true, shortSide: 1080, memoryGb: 8, cores: 8 })).toBe('high');
  });
});

describe('parseQuality', () => {
  it('reads the three levels in any case', () => {
    expect(parseQuality('low')).toBe('low');
    expect(parseQuality(' Medium ')).toBe('medium');
    expect(parseQuality('HIGH')).toBe('high');
  });

  it('gives nothing for anything else', () => {
    expect(parseQuality('ultra')).toBeUndefined();
    expect(parseQuality('')).toBeUndefined();
    expect(parseQuality(null)).toBeUndefined();
  });
});

describe('lowerQuality', () => {
  it('steps down one level and stops at low', () => {
    expect(lowerQuality('high')).toBe('medium');
    expect(lowerQuality('medium')).toBe('low');
    expect(lowerQuality('low')).toBeUndefined();
  });
});

describe('FrameWatch', () => {
  const feed = (watch: FrameWatch, milliseconds: number, frames: number): boolean => {
    let asked = false;
    for (let i = 0; i < frames; i++) asked = watch.add(milliseconds) || asked;
    return asked;
  };

  it('stays quiet at 60 frames a second', () => {
    expect(feed(new FrameWatch(), 16.7, 2000)).toBe(false);
  });

  it('stays quiet at 30 frames a second', () => {
    expect(feed(new FrameWatch(), 33.3, 2000)).toBe(false);
  });

  it('asks for less at 20 frames a second', () => {
    expect(feed(new FrameWatch(), 50, 400)).toBe(true);
  });

  it('does not judge the first frames, while shaders are built', () => {
    expect(feed(new FrameWatch(), 80, 150)).toBe(false);
  });

  it('ignores a few stalls among fast frames', () => {
    const watch = new FrameWatch();
    let asked = false;
    for (let i = 0; i < 2000; i++) asked = watch.add(i % 10 === 0 ? 120 : 16.7) || asked;
    expect(asked).toBe(false);
  });

  it('ignores gaps from a hidden page', () => {
    expect(feed(new FrameWatch(), 1000, 2000)).toBe(false);
  });

  it('judges afresh after asking', () => {
    const watch = new FrameWatch();
    let slowFrames = 0;
    while (!watch.add(50)) slowFrames++;
    expect(slowFrames).toBeLessThan(400);
    // The level has dropped and frames are fast again: nothing more to ask.
    expect(feed(watch, 16.7, 2000)).toBe(false);
  });
});
