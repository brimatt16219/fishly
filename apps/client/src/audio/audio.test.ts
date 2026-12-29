import { CAST_RULES, ISLAND_PATHS, RARITY_IDS, SEA_MAP, TOWNSFOLK } from '@fishly/content';
import { WalkMap } from '@fishly/shared';
import { describe, expect, it } from 'vitest';
import { FAR, falloff, NEAR, panFor, stepGain } from './mix';
import { TOLD_RARITIES, toldNote } from './rarityRecipes';
import { EFFECTS, type Effect, type EffectOptions, makeNoise, playEffect } from './recipes';
import { surfaceAt } from './surface';

describe('the mix', () => {
  it('turns volume steps into gains from silent to full, louder at every step', () => {
    expect(stepGain(0)).toBe(0);
    expect(stepGain(10)).toBe(1);
    expect(stepGain(5)).toBeCloseTo(0.25);
    for (let step = 1; step <= 10; step++)
      expect(stepGain(step)).toBeGreaterThan(stepGain(step - 1));
    expect(stepGain(-3)).toBe(0);
    expect(stepGain(40)).toBe(1);
  });

  it('hears a sound fully nearby, not at all far away, and less with every metre between', () => {
    expect(falloff(0)).toBe(1);
    expect(falloff(NEAR)).toBe(1);
    expect(falloff(FAR)).toBe(0);
    expect(falloff(FAR + 10)).toBe(0);
    let last = 1;
    for (let distance = NEAR + 1; distance < FAR; distance++) {
      const now = falloff(distance);
      expect(now).toBeLessThan(last);
      last = now;
    }
  });

  it('pans a sound to the side it is on, never all the way', () => {
    // The camera's right is +x.
    expect(panFor(0, 0, 10, 0, 1, 0)).toBeCloseTo(0.7);
    expect(panFor(0, 0, -10, 0, 1, 0)).toBeCloseTo(-0.7);
    expect(panFor(0, 0, 0, 10, 1, 0)).toBeCloseTo(0);
    expect(panFor(0, 0, 0.1, 0, 1, 0)).toBe(0);
  });
});

/** One source of sound in an effect: the pitch it starts at, unless it is noise, and when it runs. */
interface Source {
  pitch: number | undefined;
  from: number;
  to: number;
}

/**
 * Plays an effect on a stand-in for the browser's audio, which only writes
 * down what is started and stopped. `seconds` is how long the effect says it is.
 */
function listen(
  effect: Effect,
  options: EffectOptions = {},
): { sources: Source[]; seconds: number } {
  const sources: Source[] = [];
  const param = () => ({
    value: 0,
    setValueAtTime(value: number) {
      this.value = value;
    },
    exponentialRampToValueAtTime: () => {},
  });
  const joined = { connect: (next: unknown) => next };
  const source = (frequency?: { value: number }) => {
    const one: Source = { pitch: undefined, from: Number.NaN, to: Number.POSITIVE_INFINITY };
    return {
      ...joined,
      frequency,
      start: (when: number) => {
        one.from = when;
        one.pitch = frequency?.value;
        sources.push(one);
      },
      stop: (when: number) => {
        one.to = when;
      },
    };
  };
  const context = {
    sampleRate: 100,
    createBuffer: (_channels: number, length: number, rate: number) => ({
      duration: length / rate,
      getChannelData: () => new Float32Array(length),
    }),
    createGain: () => ({ ...joined, gain: param() }),
    createBiquadFilter: () => ({ ...joined, frequency: param(), Q: param() }),
    createOscillator: () => source(param()),
    createBufferSource: () => source(),
  } as unknown as BaseAudioContext;
  const kit = { context, noise: makeNoise(context) };
  const seconds = playEffect(kit, {} as AudioNode, effect, 0, options);
  return { sources, seconds };
}

describe('the effects', () => {
  it('stop every sound they start, within the half second a distant one is kept on for', () => {
    for (const effect of EFFECTS) {
      const { sources, seconds } = listen(effect);
      expect(sources.length, effect).toBeGreaterThan(0);
      for (const { from, to } of sources) {
        expect(from, effect).toBeGreaterThanOrEqual(0);
        expect(to, effect).toBeLessThan(seconds + 0.5);
      }
    }
  });

  it('ring each of the five bowls higher than the last, and cut a wrong one short', () => {
    const lowest = (note: number): number =>
      Math.min(...listen('bowl', { note }).sources.flatMap(({ pitch }) => pitch ?? []));
    const scale = [0, 1, 2, 3, 4].map(lowest);
    scale.slice(1).forEach((pitch, i) => {
      expect(pitch).toBeGreaterThan(scale[i] ?? Number.NaN);
    });
    // Past either end there is only the last bowl.
    expect(lowest(-1)).toBe(scale[0]);
    expect(lowest(9)).toBe(scale[4]);
    expect(listen('bowlWrong').seconds).toBeLessThan(listen('bowl').seconds / 10);
  });

  it('make more of a quest than of a step of it, and most of a new level', () => {
    expect(listen('questDone').seconds).toBeGreaterThan(listen('questStep').seconds * 2);
    expect(listen('questDone').seconds).toBeLessThan(listen('level').seconds);
  });
});

describe('the sound of a rarity', () => {
  it('is another for each from Rare up, over before it is too late to hook', () => {
    const heard = TOLD_RARITIES.map((_, note) => listen('biteTold', { note }));
    const tunes = heard.map(({ sources }) =>
      sources.map(({ pitch, from }) => `${pitch}@${from}`).join(),
    );
    expect(new Set(tunes).size).toBe(TOLD_RARITIES.length);
    for (const { seconds } of heard) expect(seconds).toBeLessThan(CAST_RULES.hookSeconds);
    expect(toldNote('uncommon')).toBeUndefined();
    expect(toldNote('rare')).toBe(0);
    expect(TOLD_RARITIES).toEqual(RARITY_IDS.slice(RARITY_IDS.indexOf('rare')));
  });

  it('lasts longer at the reveal of a wonder', () => {
    for (const note of [4, 5, 6, 7]) {
      const [bite, reveal] = [listen('biteTold', { note }), listen('wonder', { note })];
      expect(reveal.seconds).toBeGreaterThan(bite.seconds);
    }
  });
});

describe('footstep surfaces on Lanternquay', () => {
  const walk = new WalkMap(SEA_MAP);
  const at = (x: number, z: number) => surfaceAt(walk, ISLAND_PATHS, x, z);

  it('hears boards on the pier and stone on the quay', () => {
    expect(at(0, 44)).toBe('boards');
    expect(at(0, 28)).toBe('stone');
  });

  it('hears sand where the shopkeeper of the beach stands, and grass by the woodcutter', () => {
    const nell = TOWNSFOLK.people.find((person) => person.id === 'nell');
    const gideon = TOWNSFOLK.people.find((person) => person.id === 'gideon');
    if (!nell || !gideon) throw new Error('Missing townsfolk');
    expect(at(nell.x, nell.z)).toBe('sand');
    expect(at(gideon.x, gideon.z)).toBe('grass');
  });

  it('hears stone on the paved market street and water off the land', () => {
    const lane = ISLAND_PATHS[0]?.[1];
    if (!lane) throw new Error('No market street');
    expect(at(lane[0], lane[1])).toBe('stone');
    expect(at(60, 60)).toBe('water');
  });
});
