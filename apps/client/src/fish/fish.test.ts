import { BILL_SHAPES, SHELL_SHAPES, VARIANTS } from '@fishly/content';
import * as THREE from 'three/webgpu';
import { describe, expect, it } from 'vitest';
import { buildFish } from './build';
import { DEMO_FISH } from './demoFish';
import { designOf, type FishDesign } from './design';
import { FishModel } from './FishModel';
import { MENAGERIE } from './menagerie';
import { SideView } from './SideView';
import { bodySection, eyeSpots, finHeight, Spine, skinAt } from './shape';
import { finishSprite } from './sprite';
import { auraOf, dress, mixColor, shinyColor, shinyColors, sparkColors } from './variant';

describe('bodySection', () => {
  // One with a profile or a hump of its own has its shape written out instead.
  const plain = DEMO_FISH.filter(({ profile, hump }) => !profile && !hump);
  it.each(plain)('$name is tallest at its peak and smaller at both ends', (design) => {
    const height = (t: number): number => {
      const { top, bottom } = bodySection(design, t);
      return top + bottom;
    };
    expect(height(design.peak)).toBeCloseTo(design.length * design.depth, 6);
    expect(height(0)).toBeLessThan(height(design.peak) * 0.2);
    expect(height(1)).toBeCloseTo(height(design.peak) * design.stalk, 6);
  });

  it.each(DEMO_FISH)('$name never has a negative or missing size', (design) => {
    for (let i = 0; i <= 40; i++) {
      const { top, bottom, halfWidth } = bodySection(design, i / 40);
      expect(top).toBeGreaterThan(0);
      expect(bottom).toBeGreaterThan(0);
      expect(halfWidth).toBeGreaterThan(0);
    }
  });

  it('follows a profile from corner to corner, and adds a hump on top alone', () => {
    const [first] = DEMO_FISH;
    if (!first) throw new Error('No fish');
    const profile: [number, number][] = [
      [0, 0.2],
      [0.5, 1],
      [1, 0.4],
    ];
    const design = { ...first, profile, belly: 0.5, hump: { at: 0.25, height: 0.3, reach: 0.1 } };
    const tall = design.length * design.depth;
    for (const [t, share] of profile) {
      const { top, bottom } = bodySection(design, t);
      expect(top + bottom).toBeCloseTo(tall * share, 6);
    }
    const { top, bottom } = bodySection(design, 0.25);
    expect(top - bottom).toBeCloseTo(tall * 0.3, 6);
  });

  it('splits the height above and below the centre line by the belly share', () => {
    const design = { ...DEMO_FISH[0], belly: 0.7 } as (typeof DEMO_FISH)[number];
    const { top, bottom } = bodySection(design, design.peak);
    expect(bottom / (top + bottom)).toBeCloseTo(0.7, 6);
  });
});

describe('finHeight', () => {
  it('stays between nothing and full height for every shape', () => {
    for (const shape of ['sail', 'spikes', 'low', 'streamer', 'rays', 'steps'] as const) {
      for (let k = 0; k <= 6; k++) {
        const height = finHeight(shape, k / 6, k);
        expect(height).toBeGreaterThanOrEqual(0);
        expect(height).toBeLessThanOrEqual(1);
      }
    }
  });

  it('starts a sail and a low fin at the body', () => {
    expect(finHeight('sail', 0, 0)).toBe(0);
    expect(finHeight('low', 0, 0)).toBe(0);
    expect(finHeight('low', 1, 6)).toBe(0);
  });
});

describe('a curved body', () => {
  const curved = DEMO_FISH.filter(({ spine }) => spine);

  it('is what some fish have, and leaves the rest where they are', () => {
    expect(curved.map(({ id }) => id).sort()).toEqual([
      'after-you-leech',
      'backstairs-eel',
      'baluster-eel',
      'banister-shrimp',
      'bathplug',
      'bedspring-eel',
      'bilge-ladle',
      'blackdamp',
      'both-ends',
      'bourdon',
      'bowline-hagfish',
      'brollyfish',
      'bunting-eel',
      'coiljug-eel',
      'corkscrew-pipefish',
      'cradlemoon',
      'creaking-hinge',
      'damson-loach',
      'dotted-line',
      'downspout-eel',
      'dropstitch',
      'earworm',
      'elbow-eel',
      'ensign-fry',
      'fairy-light-siphon',
      'fairy-ring-eel',
      'farrier-eel',
      'fernfeather',
      'firedog',
      'fivefall',
      'fluebrush',
      'forkstroke',
      'fortune-fin',
      'funny-bone',
      'godsash',
      'hairpin-loach',
      'have-it-your-way',
      'hem-runner',
      'honeycomb-shrimp',
      'hot-icicle',
      'jughandle-eel',
      'kippertie',
      'knockernose',
      'ladlejaw',
      'lampshade-jelly',
      'lampwick-prawn',
      'landing-loach',
      'larkfin',
      'ledge-penguin',
      'left-ski',
      'lifeline',
      'lintel-bream',
      'long-drink',
      'longvigil',
      'loosestone-octopus',
      'mainspring',
      'manifest-moray',
      'marestail-seahorse',
      'masking-tape',
      'midnight-snack',
      'moneybelt-eel',
      'nail-paring',
      'nightcap-octopus',
      'ninth-wave',
      'noodlewhip',
      'overflow-eel',
      'overslept-eel',
      'pilgrim-snail',
      'plumbline',
      'porchlight-eel',
      'potted-newt',
      'quaystreak',
      'reach-across-eel',
      'reading-room-eel',
      'reveille',
      'ropelength',
      'ropewalker',
      'roundabout-mackerel',
      'sawhorse',
      'seamsplitter',
      'sevenlight',
      'simmerling',
      'slowburn',
      'snuffercap',
      'somebody-home',
      'splint-eel',
      'stair-loach',
      'staybehind',
      'steepling',
      'stokestoat',
      'stowaway-eel',
      'strungalong',
      'swanless',
      'tally-shrimp',
      'thatchdrift',
      'the-hundredth',
      'the-long-gargle',
      'the-long-taper',
      'the-masterstroke',
      'the-sky-he-meant',
      'the-way-back-up',
      'thistledown-jelly',
      'threadbare',
      'toothbrush-goby',
      'tremolo-dace',
      'twanger',
      'u-bend-eel',
      'uncurl',
      'unlit-eel',
      'unrung',
      'upstanding-sturgeon',
      'volute-seahorse',
      'wedding-guest',
      'wellyfish',
      'what-was-quiet',
      'wheezebox',
      'whistlespout',
      'windowpane-eel',
      'zizz',
    ]);
    const straight = DEMO_FISH.find(({ spine }) => !spine);
    if (!straight) throw new Error('No straight fish');
    const spine = new Spine(straight);
    expect(spine.place([0.1, 0.2, 0.3])).toEqual([0.1, 0.2, 0.3]);
    expect(spine.tilt(0.5)).toBe(0);
  });

  it.each(curved)('$name is as long along its curve as it would be straight', (design) => {
    const spine = new Spine(design);
    let long = 0;
    let last = spine.place([0, 0, design.length / 2]);
    for (let i = 1; i <= 200; i++) {
      const next = spine.place([0, 0, design.length * (0.5 - i / 200)]);
      long += Math.hypot(next[1] - last[1], next[2] - last[2]);
      last = next;
    }
    expect(long / design.length).toBeGreaterThan(0.97);
    expect(long / design.length).toBeLessThan(1.01);
  });
});

describe('skinAt', () => {
  it('takes a squared body out to the corners of its box', () => {
    const [first] = DEMO_FISH;
    if (!first) throw new Error('No fish');
    const { top, halfWidth } = bodySection(first, 0.5);
    const [x, y] = skinAt({ ...first, boxy: 1 }, 0.5, Math.PI / 4);
    expect(x).toBeCloseTo(halfWidth, 6);
    expect(y).toBeCloseTo(top, 6);
    const [round] = skinAt({ ...first, boxy: 0 }, 0.5, Math.PI / 4);
    expect(round).toBeCloseTo(halfWidth * Math.SQRT1_2, 6);
  });
});

describe('every fish as it is built', () => {
  // Those in the game, and one of every other body the generator knows.
  it.each([...DEMO_FISH, ...MENAGERIE.map((species) => designOf(species))])(
    '$name has no broken corners, and is cheap enough to draw',
    (design) => {
      const geometry = buildFish(design, dress(design, {}), new Spine(design)).toGeometry();
      const at = geometry.getAttribute('position');
      expect(Array.from(at.array).every(Number.isFinite)).toBe(true);
      expect(at.count / 3).toBeLessThan(4000);
      // Its outline from the side, which the aura follows, is there all along it.
      const view = new SideView(geometry, new THREE.Matrix4());
      expect(view.length).toBeGreaterThan(design.length * 0.2);
      for (let i = 0; i <= 20; i++) {
        const { top, bottom } = view.heightAt(i / 20);
        expect(top + bottom).toBeGreaterThanOrEqual(0);
      }
    },
  );
});

describe('variants', () => {
  const wrasse = DEMO_FISH.find((fish) => fish.id === 'kelp-wrasse');
  if (!wrasse) throw new Error('No kelp wrasse');

  it('leaves a plain fish as it is', () => {
    expect(dress(wrasse, {})).toEqual({
      colors: wrasse.colors,
      mark: wrasse.pattern.color,
      paint: expect.any(Function),
      patches: [],
      wears: [],
      seeThrough: 0,
    });
    expect(sparkColors({})).toBeUndefined();
  });

  it('gives every variant colours of its own on every fish', () => {
    for (const design of DEMO_FISH) {
      const looks = [
        {},
        { shiny: true as const },
        { blessed: true as const },
        // A famous one is of one species alone.
        ...VARIANTS.coats
          .filter(({ famous }) => !famous || famous.fish === design.id)
          .map(({ id }) => ({ coat: id })),
      ].map((variant) => dress(design, variant).colors.side);
      expect(new Set(looks).size, design.name).toBe(looks.length);
    }
  });

  it('lays a blessing over a coat, and keeps what each brings', () => {
    const both = dress(wrasse, { blessed: true, coat: 'mossback' });
    expect(both.patches).toHaveLength(2);
    expect(both.patches[0]?.glows).toBe(true);
    expect(both.colors.eye).toBe(wrasse.colors.eye);
  });

  it('gives every special fish an aura that reaches further the more it sells for', () => {
    expect(auraOf({})).toBeUndefined();
    expect(auraOf({ coat: 'mossback' })?.power).toBe(1);
    expect(auraOf({ shiny: true })?.power).toBe(2);
    expect(auraOf({ blessed: true })?.power).toBe(3);
    for (const { id } of VARIANTS.coats) expect(auraOf({ coat: id })).toBeDefined();
  });

  it('gives a fish that is several things at once all they bring, but one halo, from the best', () => {
    const aura = auraOf({ shiny: true, blessed: true, coat: 'electric' });
    const hazes = aura?.layers.filter((layer) => layer.kind === 'haze');
    expect(hazes).toEqual(VARIANTS.blessed.look.aura.filter((layer) => layer.kind === 'haze'));
    const kinds = aura?.layers.map((layer) => layer.kind);
    expect(kinds).toEqual(expect.arrayContaining(['bolts', 'glints', 'orbit', 'rays']));
    expect(kinds?.[0]).toBe('rays');
    expect(aura?.power).toBe(3);
  });

  it('mixes two colours by a share', () => {
    expect(mixColor(0x000000, 0xffffff, 0)).toBe(0x000000);
    expect(mixColor(0x000000, 0xffffff, 1)).toBe(0xffffff);
    expect(mixColor(0x204060, 0x406080, 0.5)).toBe(0x305070);
  });
});

describe('shiny colours', () => {
  it('changes every body colour and keeps the eye', () => {
    for (const { colors } of DEMO_FISH) {
      const shiny = shinyColors(colors);
      expect(shiny.back).not.toBe(colors.back);
      expect(shiny.side).not.toBe(colors.side);
      expect(shiny.fin).not.toBe(colors.fin);
      expect(shiny.eye).toBe(colors.eye);
    }
  });

  it('turns a colour to its opposite hue', () => {
    // Pure red becomes a light cyan: more green and blue than red.
    const shiny = shinyColor(0xff0000);
    const red = (shiny >> 16) & 255;
    const green = (shiny >> 8) & 255;
    const blue = shiny & 255;
    expect(green).toBeGreaterThan(red);
    expect(blue).toBeGreaterThan(red);
  });

  it('gives a valid colour for black, white and grey', () => {
    for (const hex of [0x000000, 0xffffff, 0x808080]) {
      const shiny = shinyColor(hex);
      expect(shiny).toBeGreaterThanOrEqual(0);
      expect(shiny).toBeLessThanOrEqual(0xffffff);
    }
  });
});

describe('finishSprite', () => {
  // A 3 by 3 picture with one solid pixel in the middle.
  const single = new Uint8Array(3 * 3 * 4);
  single.set([255, 0, 0, 255], 4 * 4);
  const outline = [10, 20, 30] as const;
  const pixel = (data: Uint8ClampedArray, x: number, y: number): number[] =>
    Array.from(data.slice((y * 3 + x) * 4, (y * 3 + x) * 4 + 4));

  it('keeps solid pixels and outlines the four pixels that touch them', () => {
    const out = finishSprite(single, 3, 3, false, outline);
    expect(pixel(out, 1, 1)).toEqual([255, 0, 0, 255]);
    for (const [x, y] of [
      [1, 0],
      [0, 1],
      [2, 1],
      [1, 2],
    ] as const) {
      expect(pixel(out, x, y)).toEqual([10, 20, 30, 255]);
    }
    // Corners touch only diagonally and stay empty.
    expect(pixel(out, 0, 0)).toEqual([0, 0, 0, 0]);
    expect(pixel(out, 2, 2)).toEqual([0, 0, 0, 0]);
  });

  it('drops pixels that are less than half there', () => {
    const faint = new Uint8Array(4);
    faint.set([255, 255, 255, 100]);
    expect(Array.from(finishSprite(faint, 1, 1, false, outline))).toEqual([0, 0, 0, 0]);
  });

  it('brightens mid tones from linear light to the screen curve', () => {
    const grey = new Uint8Array([128, 128, 128, 255]);
    expect(finishSprite(grey, 1, 1, false, outline)[0]).toBe(188);
  });

  it('turns the picture the right way up when rows arrive bottom first', () => {
    const rows = new Uint8Array(1 * 2 * 4);
    rows.set([255, 255, 255, 255], 0);
    const out = finishSprite(rows, 1, 2, true, outline);
    // The solid pixel was the first row given, so it ends up at the bottom.
    expect(out[4 + 3]).toBe(255);
    expect(Array.from(out.slice(4, 7))).toEqual([255, 255, 255]);
    expect(Array.from(out.slice(0, 3))).toEqual([10, 20, 30]);
  });
});

describe('animals that are not fish', () => {
  const sample = (name: string): FishDesign => {
    const found = MENAGERIE.find((species) => species.name === name);
    if (!found) throw new Error(`No sample ${name}`);
    return designOf(found);
  };
  const model = (name: string): FishModel => new FishModel(sample(name));

  it('uses every part, tail and way of swimming at least once', () => {
    const looks = MENAGERIE.map(({ look }) => look);
    const parts = looks.flatMap(({ parts = [] }) => parts);
    expect(new Set(parts.map(({ part }) => part)).size).toBe(11);
    for (const shape of BILL_SHAPES) {
      expect(parts.some((part) => part.part === 'bill' && part.shape === shape)).toBe(true);
    }
    for (const shape of SHELL_SHAPES) {
      expect(parts.some((part) => part.part === 'shell' && part.shape === shape)).toBe(true);
    }
  });

  it('hangs a jellyfish by its top, though it is built upright', () => {
    expect(model('Shark').rise).toBeCloseTo(0);
    expect(model('Jellyfish').rise).toBeCloseTo(Math.PI / 2);
  });

  it('gives an animal without eyes none, and a flatfish both on one side', () => {
    expect(eyeSpots(sample('Starfish'))).toEqual([]);
    expect(eyeSpots(sample('Shark')).map(({ side }) => side)).toEqual([1, -1]);
    expect(eyeSpots(sample('Flatfish')).map(({ side }) => side)).toEqual([1, 1]);
  });

  it('beats a whale’s tail up and down, and holds a crab still', () => {
    const furthest = (name: string): { sway: number; flap: number } => {
      const design = sample(name);
      const motion = buildFish(design, dress(design, {}), new Spine(design))
        .toGeometry()
        .getAttribute('motion');
      let [sway, flap] = [0, 0];
      for (let i = 0; i < motion.count; i++) {
        sway = Math.max(sway, motion.getY(i));
        flap = Math.max(flap, motion.getZ(i));
      }
      return { sway, flap };
    };
    expect(furthest('Whale').sway).toBe(0);
    expect(furthest('Whale').flap).toBeGreaterThan(0.5);
    expect(furthest('Crab')).toEqual({ sway: 0, flap: 0 });
    expect(furthest('Shark').sway).toBeGreaterThan(0.9);
    // A jellyfish trails what hangs from it.
    expect(furthest('Jellyfish').sway).toBeGreaterThan(0.5);
  });

  it('turns a crab’s face to whoever looks at it', () => {
    const crab = model('Crab');
    const shown = crab.size.z;
    crab.leanToward(0);
    // Its legs reach further across than its body is long.
    expect(shown).toBeGreaterThan(crab.size.z);
  });
});
