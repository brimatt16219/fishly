import { readFileSync } from 'node:fs';
import { LOOK_EFFECT_PARTS, LOOK_STYLE_PARTS, LOOKS } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import { type Catalog, SLOTS } from './ModelLibrary';
import colours from './palette.json';

/**
 * Checks on the model files that Blender wrote (`pnpm models`), read straight
 * from disk: every model is there, is small enough, and is painted only in
 * palette colours.
 */

/** The most triangles one model may have. They are seen at 16 pixels a metre. */
const MOST_TRIANGLES = 600;
/**
 * A piece of land is one large model, so it is allowed more: the whole beach
 * and sea floor of a 135 m island is a few thousand triangles.
 */
const MOST_TRIANGLES_OF_LAND = 6000;
/** Players walk about on the big boats, which are up to 15 m long, and few are out at once. */
const MOST_TRIANGLES_OF_A_BOAT = 1000;
/** A wall of the Great Hall is 38 m long, and only one or two walls are seen at once. */
const MOST_TRIANGLES_OF_A_HALL = 1000;
/** A room of an inside is all there is to draw while a player is in it: a shelf of cups may show each cup. */
const MOST_TRIANGLES_INDOORS = 1500;
/** The shell of such a room is its floor, its stubs and what is raised in it. */
const isShell = (name: string): boolean => name.startsWith('inside-');
/** A great boss is one of a kind, as tall as a house and looked at for minutes. */
const MOST_TRIANGLES_OF_A_BOSS = 1000;
const MOST_BY_GROUP: Readonly<Record<string, number>> = {
  terrain: MOST_TRIANGLES_OF_LAND,
  fleet: MOST_TRIANGLES_OF_A_BOAT,
  aquarium: MOST_TRIANGLES_OF_A_HALL,
  grotto: MOST_TRIANGLES_OF_A_HALL,
  ithmere: MOST_TRIANGLES_OF_A_BOSS,
  orrowen: MOST_TRIANGLES_OF_A_BOSS,
  weatherback: MOST_TRIANGLES_OF_A_BOSS,
  clamorne: MOST_TRIANGLES_OF_A_BOSS,
  'still-on-line': MOST_TRIANGLES_OF_A_BOSS,
  // The great fish of the hunts, one at a time and as long as a street.
  hunts: MOST_TRIANGLES_OF_A_BOSS,
  // A third of a ship is 8 m long and walked on, and a street has a dozen of them.
  'kit-wrecks': 900,
  // The lookout and the shears of Lashings, each as large as a house and there once or twice.
  'islet-lashings': 720,
  // The twelve of Old Daylight, each as large as a house, and one looks at them for minutes.
  'islet-old-daylight-beasts': 900,
  // The Perch of Owlight in its three pieces, as high as the Spire and seen from as far, and the trees of the wood.
  'islet-owlight-tree': 1900,
  // The three pieces of the one Spire, seven metres each.
  'islet-sunken-choir': 1050,
  // Rosewater: houses, palaces and bridges that all of its canals are lined with, a dozen shapes drawn many times at once,
  'islet-rosewater': 5200,
  // and its landmark in three pieces, with the hall beside it.
  'islet-rosewater-tower': 6500,
  'islet-rosewater-hall': 3500,
  // Highlorn: two hanging bridges of ten and sixteen metres, and what is drawn many times at once.
  'islet-highlorn': 1150,
  // Gracefall: stairs as wide as a street, chandeliers, roses in heaps, and statues that one looks at for long.
  'islet-gracefall': 950,
  // A cupola on six pillars, once in the sea before Seven Alone.
  'islet-seven-alone': 850,
  // Burnishaw: its houses, halls and works, a few shapes drawn many times at once,
  'islet-burnishaw': 2500,
  // the great crane's foot, the clock and the Glass Engine, of which there is one each,
  'islet-burnishaw-patience': 3000,
  'islet-burnishaw-court': 2200,
  'islet-burnishaw-gallery': 3600,
  // what moves there, seen from everywhere,
  'islet-burnishaw-moves': 2900,
  // and the rails of a whole district in one piece each.
  'islet-burnishaw-south': 2700,
  'islet-burnishaw-west': 2000,
  'islet-burnishaw-east': 2500,
  'islet-burnishaw-yard': 2000,
  // The Compromise of Hollowkeel: one ship as long as a street, in a few great pieces.
  'islet-hollowkeel-ship': 1500,
  // Longwhile: what each quarter has built to the time, of which there is one each, and four gates.
  'islet-longwhile': 2700,
  // Old Punctual, 108 m high with a clock on every side, seen from far out at sea.
  'islet-longwhile-tower': 17_800,
  // Thunderhearth: what storm, fire and glass have left there, a few shapes drawn many times at once.
  'islet-thunderhearth': 1100,
  // The caverns under Glowering: a floor with its ledges, pools and ways, of which one is drawn at a time.
  'inside-glowering': 1000,
  // Duskquill: the houses, gate and ruins of a school, each drawn a few times.
  'islet-duskquill': 1200,
  // Its castle, seen from far out at sea: nine great pieces, one of each, some 18,000 in all.
  'islet-duskquill-castle': 3400,
  // Nodaway: houses with quilts for roofs, a stall, a wall to jump over, small moons, each drawn a few times.
  'islet-nodaway': 950,
};
/** Land with cliffs, falls and paving of its own, in pieces that are never all in the picture. */
const MOST_BY_LAND: Readonly<Record<string, number>> = {
  'inside-glow-nave': 15_900,
  'inside-glow-last': 15_500,
  'inside-glow-curtain': 10_300,
  'inside-glow-garden': 13_400,
  'inside-glow-points': 15_200,
  'inside-glow-well': 12_900,
  'inside-glow-breathe': 8600,
  'inside-glow-parlour': 16_700,
  'inside-glow-shallows': 20_200,
  'inside-glow-siding': 6100,
  'inside-glow-reach': 12_900,
  'inside-glow-beams': 19_900,
  'isle-longwhile-tower': 12_400,
  'isle-longwhile-west': 9000,
  'isle-longwhile-east': 7500,
  'isle-longwhile-winter': 7700,
  'isle-longwhile-spring': 6800,
  'isle-thunderhearth-south': 7200,
  'isle-thunderhearth-middle': 8300,
  'isle-thunderhearth-pipes': 6900,
  'isle-thunderhearth-flint': 7000,
  'isle-thunderhearth-garden': 6500,
  'isle-thunderhearth-copper': 7900,
  // Three terraces of slate in broken beds, and a wing that has come down in courses of cut stone.
  'isle-duskquill-shelves': 7500,
  'isle-duskquill-wing': 7000,
  // The edge of Nodaway, where turf and rock hang over a sky, the crater of its rock, and the hill of the bed.
  'isle-nodaway-bay': 9200,
  'isle-nodaway-rock': 7300,
  'isle-nodaway-nod': 7000,
  // And the middle of that rock: a cave all of crystal, which is a room of its own.
  'inside-the-hollow': 9800,
};

/** What stands once on Lanternquay and is looked at every day: the hats of the clothes shop, the inn, the boat on the stocks. */
const MOST_BY_MODEL: Readonly<Record<string, number>> = {
  // The great arch of Highlorn, 40 m high with steps all over its crest: it is ground.
  'highlorn-arch': 1600,
  // The dome of Gracefall, 78 m high in two pieces of which there is one each, the tree through it, and its great stairs.
  'grace-dome': 9400,
  'grace-tree': 12600,
  'grace-stair': 1400,
  // The beast that lay down on the chalk of Duskquill: its bones, as long as a street.
  'dusk-bones': 1500,
  // Each is a whole wall of a small room, with a hundred things on it.
  'peg-hats': 2100,
  'peg-rails': 1950,
  'yard-roof': 640,
  boutique: 1400,
  'spare-blanket': 900,
  'boat-frame': 900,
  // The village of Simmerdown: one bath house, one shop, and a street of ten houses.
  'simmer-bathhouse': 1900,
  'simmer-shop': 750,
  'simmer-house': 1150,
  // The upturned hulls of Flotsam Row, which people live in: three of them, and no more.
  'keel-house': 1100,
  // Crookgable: the houses of which every street is made, each drawn many times at once,
  'gable-house': 1700,
  'gable-slim': 1500,
  // its tavern,
  'gable-tavern': 2400,
  // and the landmark, nine houses in one model as high as a lighthouse, of which there is one.
  'gable-tall-story': 7100,
  // The great face of Old Punctual from within, as wide as its room.
  'dial-face': 1700,
  // Rods with a season, a sun or a sky full of signs on them: one in the hand, and never many at once.
  'all-year-round-rod': 1200,
  'in-that-order-rod': 950,
  'dark-at-noon-rod': 900,
  'moment-leafwave': 620,
  // Old Flint, 74 m high, and the three great things that lightning has made round it, one of each.
  'flint-cone': 4100,
  'flint-organ': 1400,
  'flint-splash': 2300,
  'flint-wreck': 2400,
  // Rods of Thunderhearth with a bundle, a hoop or a storm on them, a jar with one in it, and the storm itself.
  // Glowering: the tower of crystal in its sea cave, an eye of rock, stairs, houses, and what stands in its caves once or twice.
  'gl-pilot': 900,
  'gl-eye': 700,
  'gl-stair': 680,
  'gl-house': 1400,
  'nave-organ': 2050,
  'last-curtain': 2250,
  'for-better-or-worse-rod': 700,
  'up-all-night-rod': 900,
  'stand-back-rod': 900,
  'back-stormjar': 680,
  'moment-tempest': 830,
  'happy-medium-rod': 1300,
  'twice-in-one-place-rod': 1250,
  // Two people of Longwhile who carry their work about with them.
  'townsfolk-peony-quartermain-head': 700,
  'townsfolk-casimir-chime': 620,
  // Rods of Duskquill: a page of writing, ivy with a fish in it, three lamps, and a telescope with a hoop of stars.
  'eternal-student-rod': 720,
  'as-i-recall-rod': 660,
  'one-of-three-rod': 860,
  'wishful-thinking-rod': 1500,
  // Its teachers, each with a cat, a stack of books or the night sky about them, and a whole wall of jars.
  'townsfolk-dame-hildegard-marl': 630,
  'townsfolk-philippa-quire': 680,
  'townsfolk-selina-almagest': 780,
  'stillroom-shelf': 1850,
  // The rock that fell on Nodaway, 48 m high, and a bed for somebody very large: one of each.
  'nod-rock': 3600,
  'nod-bed': 1300,
  // Rods of Nodaway: a needle with patches and a doll, a whole rainbow, and a hole with rings of fire in a claw of rock.
  'loose-ends-rod': 1450,
  'this-way-up-rod': 700,
  'some-of-each-rod': 1450,
  'heavy-hint-rod': 1760,
  'moment-hole': 720,
  // A man all in wool.
  'townsfolk-ambrose-tally': 830,
};

const folder = new URL('../../public/models/', import.meta.url);
const catalog = JSON.parse(readFileSync(new URL('catalog.json', folder), 'utf8')) as Catalog;

interface Accessor {
  bufferView: number;
  byteOffset?: number;
  componentType: number;
  normalized?: boolean;
  count: number;
  type: string;
}
interface Primitive {
  attributes: Record<string, number>;
  indices: number;
  material: number;
}
interface Gltf {
  nodes: { name: string; mesh: number }[];
  meshes: { primitives: Primitive[] }[];
  materials: { name: string }[];
  accessors: Accessor[];
  bufferViews: { byteOffset?: number; byteStride?: number }[];
}

/** Reads a .glb file: a short header, a block of JSON, then a block of numbers. */
function readGlb(file: string): { gltf: Gltf; data: DataView } {
  const bytes = readFileSync(new URL(file, folder));
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  expect(view.getUint32(0, true)).toBe(0x46546c67);
  const jsonLength = view.getUint32(12, true);
  const gltf = JSON.parse(bytes.subarray(20, 20 + jsonLength).toString('utf8')) as Gltf;
  const dataStart = 20 + jsonLength + 8;
  return { gltf, data: new DataView(bytes.buffer, bytes.byteOffset + dataStart) };
}

const files = new Map(Object.entries(catalog.packs).map(([group, file]) => [group, readGlb(file)]));

const toLinear = (c: number): number => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const palette = Object.values(colours).map((hex) => {
  const value = Number.parseInt(hex.slice(1), 16);
  return [16, 8, 0].map((shift) => toLinear(((value >> shift) & 255) / 255));
});
const inPalette = (r: number, g: number, b: number): boolean =>
  palette.some(
    ([pr = 0, pg = 0, pb = 0]) =>
      Math.abs(pr - r) < 0.002 && Math.abs(pg - g) < 0.002 && Math.abs(pb - b) < 0.002,
  );

/** The joints every top, pair of trousers and pair of shoes has a model for. */
const WORN_ON: Partial<Record<string, readonly string[]>> = {
  topStyle: ['-torso', '-upper', '-lower'],
  bottomStyle: ['-waist', '-thigh', '-shin'],
  shoeStyle: ['-shin'],
  costume: ['-torso', '-hips', '-upper', '-lower', '-thigh', '-shin', '-head'],
};

describe('the model files', () => {
  it('have a catalogue with models in it', () => {
    expect(catalog.models.length).toBeGreaterThan(20);
    expect(new Set(catalog.models.map((model) => model.name)).size).toBe(catalog.models.length);
  });

  it('have a model for every style a character can wear', () => {
    const names = new Set(catalog.models.map((model) => model.name));
    for (const part of LOOK_STYLE_PARTS) {
      // A build stretches what is worn; "none" is nothing to wear.
      if (part === 'build' || LOOK_EFFECT_PARTS.some((one) => one === part)) continue;
      for (const style of LOOKS.styles[part]) {
        if (style.id === 'none') continue;
        const joints = WORN_ON[part] ?? [''];
        for (const joint of joints) {
          expect(names).toContain(`${part}-${style.id}${joint}`);
        }
      }
    }
  });

  for (const model of catalog.models) {
    describe(model.name, () => {
      const file = files.get(model.group);
      if (!file) throw new Error(`No file for group ${model.group}`);
      const { gltf, data } = file;

      model.variants.forEach((version) => {
        const node = gltf.nodes.find((candidate) => candidate.name === version.node);
        const primitives = node ? (gltf.meshes[node.mesh]?.primitives ?? []) : [];

        it(`${version.node} is in its file, with surfaces of known kinds`, () => {
          expect(node).toBeDefined();
          expect(primitives.length).toBeGreaterThan(0);
          for (const primitive of primitives) {
            expect(SLOTS).toContain(gltf.materials[primitive.material]?.name);
            expect(Object.keys(primitive.attributes).sort()).toEqual([
              'COLOR_0',
              'NORMAL',
              'POSITION',
            ]);
          }
        });

        it(`${version.node} is small enough`, () => {
          const triangles = primitives.reduce(
            (sum, primitive) => sum + (gltf.accessors[primitive.indices]?.count ?? 0) / 3,
            0,
          );
          expect(triangles).toBe(version.triangles);
          expect(triangles).toBeLessThanOrEqual(
            model.name.startsWith('isle-') || isShell(model.name)
              ? (MOST_BY_LAND[model.name] ?? MOST_TRIANGLES_OF_LAND)
              : model.group.startsWith('inside-')
                ? (MOST_BY_MODEL[model.name] ?? MOST_TRIANGLES_INDOORS)
                : (MOST_BY_MODEL[model.name] ?? MOST_BY_GROUP[model.group] ?? MOST_TRIANGLES),
          );
        });

        it(`${version.node} is painted only in palette colours`, () => {
          for (const primitive of primitives) {
            const accessor = gltf.accessors[primitive.attributes.COLOR_0 ?? -1];
            if (!accessor) throw new Error('No colours');
            // Colours are stored as four whole numbers from 0 to 65535.
            expect(accessor.componentType).toBe(5123);
            expect(accessor.type).toBe('VEC4');
            const bufferView = gltf.bufferViews[accessor.bufferView];
            const start = (bufferView?.byteOffset ?? 0) + (accessor.byteOffset ?? 0);
            const stride = bufferView?.byteStride ?? 8;
            for (let i = 0; i < accessor.count; i++) {
              const at = start + i * stride;
              const [r, g, b] = [0, 2, 4].map(
                (offset) => data.getUint16(at + offset, true) / 65535,
              );
              if (!inPalette(r ?? 0, g ?? 0, b ?? 0)) {
                throw new Error(`Colour ${r}, ${g}, ${b} is not in the palette`);
              }
            }
          }
        });

        it(`${version.node} stands where it should`, () => {
          const [lowX, lowY, lowZ] = version.min;
          const [highX, highY, highZ] = version.max;
          // An aquarium hall is made of rooms: floors as thick as a step, and
          // walls and doors as high as the highest room and as deep as a doorway.
          const ofHall =
            /^(hall-(doors|.+-(floor|back|front|left|right))|grotto-(floor|back|front|left|right))$/.test(
              model.name,
            );
          if (
            /^(islet|inside)-glowering(-|$)/.test(model.group) ||
            model.group === 'inside-overlock'
          ) {
            // Cliffs of 24 m with a crown twice as high, caves with rock and dark under them, and what hangs from their roofs.
            const isDeep = model.name === 'inside-glow-beams';
            expect(lowY).toBeGreaterThanOrEqual(isDeep ? -14.5 : -12.6);
            expect(highY).toBeLessThanOrEqual(model.group === 'inside-glowering' ? 32 : 51);
            if (model.sits === 'ground') expect(lowY).toBeLessThanOrEqual(1.2);
          } else if (isShell(model.name) && !/^inside-(longwhile|duskquill)$/.test(model.group)) {
            // Built at the height it lies at, round the middle of its room.
            // The isles of the Dangles hang in the air, with all their rock under them. The pool the Half-Pint lies in is the
            // deepest of the others, but for the halls of Candlemouth and Doubtful Isle, and Enough, which hold whole boats.
            const hangs = model.name.startsWith('inside-dangles-isles-');
            const floats = /^inside-(candle-|doubtful-|enough)/.test(model.name);
            expect(lowY).toBeGreaterThanOrEqual(hangs ? -6 : floats ? -1.7 : -1.1);
            expect(highY).toBeLessThanOrEqual(12);
          } else if (
            /^(isle-simmerdown|isle-owlight|isle-rosewater|kettle)-/.test(model.name) &&
            model.group.startsWith('islet-')
          ) {
            // A hill in terraces, so that some of its parts begin above the sea; and what hangs on a
            // kettle as wide as a square, whose feet lie on its rim and not on the ground.
            expect(lowY).toBeGreaterThanOrEqual(model.sits === 'water' ? -6.6 : -3);
            expect(highY).toBeLessThanOrEqual(11);
          } else if (/^(isle-gracefall|isle-the-unmoved|grace)(-|$)/.test(model.name)) {
            // A palace on a terrace, under a dome that is seen from far out at sea; and what hangs from its ceilings.
            const isGreat = model.name === 'grace-dome' || model.name === 'grace-tree';
            expect(lowY).toBeGreaterThanOrEqual(-6.6);
            expect(highY).toBeLessThanOrEqual(isGreat ? 75 : 12);
          } else if (/^(islet|inside)-longwhile(-|$)/.test(model.group)) {
            // High ground in every quarter, a tower of 108 m, and the horns behind the Fell. Its cogs are
            // half in the ground, its pendulums hang, and its clocks from within have the island under them.
            const isWithin = model.group === 'inside-longwhile';
            expect(lowY).toBeGreaterThanOrEqual(
              model.name === 'while-pendulum' ? -15 : isWithin ? -14 : -6.6,
            );
            expect(highY).toBeLessThanOrEqual(
              model.name === 'while-tower' ? 110 : isWithin ? 22 : 18,
            );
          } else if (/^islet-thunderhearth(-|$)/.test(model.group)) {
            // A mountain of 74 m, and high ground round it. Its needle, stacks and roots stand in the sea.
            expect(lowY).toBeGreaterThanOrEqual(-6.6);
            expect(highY).toBeLessThanOrEqual(model.name === 'flint-cone' ? 75 : 20);
          } else if (/^(islet|inside)-nodaway$/.test(model.group) && !isShell(model.name)) {
            // A dream: rocks, water and moons hang in the air by their middles, and what lies on a bed or a
            // stone begins above it.
            expect(lowY).toBeGreaterThanOrEqual(-9.1);
            expect(highY).toBeLessThanOrEqual(12);
          } else if (/^islet-nodaway-/.test(model.group)) {
            // Its ground, in terraces, with a bay in it that has a sky for a floor, and the rock that fell, 49 m high.
            expect(lowY).toBeGreaterThanOrEqual(-6.6);
            expect(highY).toBeLessThanOrEqual(model.name === 'nod-rock' ? 49 : 12);
          } else if (model.group === 'inside-duskquill') {
            // Rooms of a castle, as high as a house: galleries, stairs that swing, and what hangs under the vault.
            expect(lowY).toBeGreaterThanOrEqual(-2.3);
            expect(highY).toBeLessThanOrEqual(18);
          } else if (/^islet-duskquill(-|$)/.test(model.group)) {
            // Terraces up to 15 m over the sea, stairs that hang from their heads, and a castle on them
            // whose towers go to 90 m and whose cliff goes down behind it to the sea.
            const isCastle = model.group === 'islet-duskquill-castle';
            expect(lowY).toBeGreaterThanOrEqual(isCastle ? -22 : -6.8);
            expect(highY).toBeLessThanOrEqual(isCastle ? 92 : 26);
          } else if (/^(isle-highlorn|lorn)-/.test(model.name)) {
            // A mountain in terraces, so that most of its parts begin far above the sea, and a sea of clouds
            // against it that reaches from there down to the water. Stones and cairns are bedded in the snow.
            const ofCloud = model.name === 'lorn-cloud';
            expect(lowY).toBeGreaterThanOrEqual(
              ofCloud ? -21 : model.sits === 'water' ? -6.6 : -4.2,
            );
            expect(lowY).toBeLessThanOrEqual(model.sits === 'ground' ? 0.4 : 13);
            expect(highY).toBeLessThanOrEqual(model.name.startsWith('isle-') ? 74 : 13);
          } else if (model.name.startsWith('compromise-')) {
            // A ship as long as a street, with her keel in the sand and her mast in the clouds.
            expect(lowY).toBeGreaterThanOrEqual(-0.6);
            expect(highY).toBeLessThanOrEqual(31);
          } else if (
            /^rose-(bridge|gazebo|halfmoon|lanterns|tower-(middle|top))$/.test(model.name)
          ) {
            // Rosewater: piers that stand in the canals, lamps that hang from their own hooks,
            // and the two upper pieces of a tower that is one model in three.
            expect(lowY).toBeGreaterThanOrEqual(-4);
            expect(highY).toBeLessThanOrEqual(50);
          } else if (/^isle-burnishaw-/.test(model.name)) {
            // Terraces up to ten metres over the sea.
            expect(lowY).toBeGreaterThanOrEqual(-6.6);
            expect(highY).toBeLessThanOrEqual(11.5);
          } else if (/^burn-(stair|rails|leg|lights|engine|gangway|shaft)/.test(model.name)) {
            // What joins two floors ten metres apart, lies on the upper one or hangs over a street;
            // and the Glass Engine, whose cellar shows.
            expect(lowY).toBeGreaterThanOrEqual(-6.6);
            expect(highY).toBeLessThanOrEqual(26);
          } else if (model.group === 'islet-burnishaw-moves') {
            // What rides, hangs, turns or flies has its middle where it is held, not where it stands.
            expect(lowY).toBeGreaterThanOrEqual(-12);
            expect(highY).toBeLessThanOrEqual(26);
          } else if (model.sits === 'ground') {
            // On the ground, or sunk into it a little as bushes are. The decks of Long Legs,
            // which have no ground, hang their beams under the planks one walks on.
            const hangs = ofHall || /^legs-(deck|stair|bridge)/.test(model.name);
            // A trunk that fell over a river is walked on, and hangs below its banks.
            const fell = model.name === 'log-bridge';
            // Guests in the hot sand, and what the sand of Hollowkeel has half swallowed.
            const sunk = /^(simmer-buried|keel-(chest|coffin-boat))$/.test(model.name);
            expect(lowY).toBeGreaterThanOrEqual(fell ? -1.7 : hangs || sunk ? -0.6 : -0.2);
            expect(lowY).toBeLessThanOrEqual(0.01);
          } else if (model.group === 'rods') {
            // Held at the origin, its tip exactly where the line leaves it. `rodShapes.test.ts` holds its shape.
            expect(lowZ).toBeGreaterThanOrEqual(-0.5);
            expect(highZ).toBeCloseTo(1.9, 2);
            for (const value of [lowX, highX, lowY, highY]) {
              expect(Math.abs(value)).toBeLessThanOrEqual(0.5);
            }
          } else if (model.group === 'moments' || model.group === 'moments-old') {
            // What rods do at the reel is drawn round a bobber, half in the water, and a ship is the largest of it.
            for (const value of [...version.min, ...version.max]) {
              expect(Math.abs(value)).toBeLessThanOrEqual(model.name === 'moment-ship' ? 8 : 3);
            }
          } else if (model.group === 'ithmere') {
            // Hung on the serpent's own joints, a body's radius being one metre.
            for (const value of [...version.min, ...version.max]) {
              expect(Math.abs(value)).toBeLessThanOrEqual(6);
            }
          } else if (model.group === 'orrowen' && model.sits === 'joint') {
            // Antlers as wide as a house, and a chest that stands in the water.
            for (const value of [...version.min, ...version.max]) {
              expect(Math.abs(value)).toBeLessThanOrEqual(7);
            }
          } else if (model.group === 'clamorne' || model.group === 'still-on-line') {
            // A bell as wide as a room, and the legs under it; and a fish as long as a lane, in lengths.
            for (const value of [...version.min, ...version.max]) {
              expect(Math.abs(value)).toBeLessThanOrEqual(7);
            }
          } else if (model.group === 'weatherback') {
            // A ray whose middle alone is as long as a ship.
            for (const value of [...version.min, ...version.max]) {
              expect(Math.abs(value)).toBeLessThanOrEqual(13);
            }
          } else if (model.group === 'hunts' && model.sits === 'joint') {
            // Pieces of a clam as big as a cottage and of a whale, and lines that come down out of the picture.
            const most = model.name === 'tug-line' ? 14 : 8;
            for (const value of [...version.min, ...version.max]) {
              expect(Math.abs(value)).toBeLessThanOrEqual(most);
            }
          } else if (model.group === 'islet-old-daylight-beasts') {
            // The bodies, heads and wings of animals none of which is smaller than a house.
            for (const value of [...version.min, ...version.max]) {
              expect(Math.abs(value)).toBeLessThanOrEqual(6);
            }
          } else if (model.group === 'islet-dawdler' && model.sits === 'joint') {
            // The limbs of a crab as big as a house.
            for (const value of [...version.min, ...version.max]) {
              expect(Math.abs(value)).toBeLessThanOrEqual(7);
            }
          } else if (/^(islet|inside)-swallow$/.test(model.group) && model.sits === 'joint') {
            // The jaw and the tail of a whale, her breath, and what hangs in her across a whole room.
            for (const value of [...version.min, ...version.max]) {
              expect(Math.abs(value)).toBeLessThanOrEqual(10);
            }
          } else if (model.group === 'islet-pod') {
            // A whale nine metres long, and what she breathes out.
            for (const value of [...version.min, ...version.max]) {
              expect(Math.abs(value)).toBeLessThanOrEqual(5);
            }
          } else if (model.name === 'deep-whale-tail') {
            // The flukes of a whale ten metres long.
            for (const value of [...version.min, ...version.max]) {
              expect(Math.abs(value)).toBeLessThanOrEqual(2.2);
            }
          } else if (model.name.startsWith('old-pike')) {
            // A pike as long as the raft he comes after.
            for (const value of [...version.min, ...version.max]) {
              expect(Math.abs(value)).toBeLessThanOrEqual(3);
            }
          } else if (model.name === 'gracefall-coat-door-leaf') {
            // A door as high as a coat needs it, hung at its lower corner.
            for (const value of [...version.min, ...version.max]) {
              expect(Math.abs(value)).toBeLessThanOrEqual(2.4);
            }
          } else if (model.name === 'gable-skylight-leaf') {
            // A window two metres wide, hung at its upper edge.
            for (const value of [...version.min, ...version.max]) {
              expect(Math.abs(value)).toBeLessThanOrEqual(1.4);
            }
          } else if (model.sits === 'joint') {
            // A part of the character, hung on the head or the back: within
            // 1.2 metres of the joint it hangs from (a net handle rises highest).
            for (const value of [...version.min, ...version.max]) {
              expect(Math.abs(value)).toBeLessThanOrEqual(1.2);
            }
          } else if (model.sits === 'wall') {
            // Against a wall as high as one step of the stair, a little let into it at most.
            expect(lowY).toBeGreaterThanOrEqual(ofHall ? -0.05 : -0.01);
            expect(highY).toBeLessThanOrEqual(
              ofHall || model.group.startsWith('inside-') ? 9 : 2.8,
            );
            expect(lowZ).toBeGreaterThanOrEqual(ofHall ? -0.8 : -0.6);
            expect(highZ).toBeGreaterThan(0);
          } else if (model.sits === 'free') {
            // Part of something else, or as far down as one sees from the lighthouse: it is put where it goes.
            // The bones of a titan are larger than that, and lie deep in the snow.
            const ofTitan = model.group.startsWith('islet-frostspire-reach');
            // From the leaf over Swelter lamps hang on long ropes.
            const ofLeaf = model.name.startsWith('great-leaf');
            // The ship that hangs over Lashings, and what stands on masts there, is written from its keel or its floor.
            const ofLashings = model.group === 'islet-lashings';
            // Turnturtle is written round the line she rolls about.
            const ofBoat = model.group === 'islet-turnturtle';
            // The lines of Soundings hang from its crown to the water and under it.
            const ofSoundings = model.group === 'islet-godsdeep';
            // What sits at the end of the Godsdeep is larger than any of these, asleep.
            const ofGiant = model.group === 'inside-godsdeep';
            // A buoy hangs under itself, and a whale of the deep is written round her own middle.
            const ofPint = model.group === 'half-pint';
            const least = ofSoundings
              ? -12.5
              : ofPint
                ? -1.2
                : ofGiant
                  ? -2.5
                  : ofLashings
                    ? -9.5
                    : ofLeaf
                      ? -4.6
                      : ofBoat
                        ? -2
                        : ofTitan
                          ? -1.4
                          : // Drops of glass on threads, hung over the Ringing Pool.
                            model.name === 'ringing-drops'
                            ? -3
                            : -1;
            expect(lowY).toBeGreaterThanOrEqual(least);
            expect(highY).toBeLessThanOrEqual(ofLashings ? 18 : ofTitan ? 13 : ofGiant ? 11 : 10);
          } else if (model.sits === 'air') {
            // Over every head, though the boughs of an orchard may brush a hat.
            expect(lowY).toBeGreaterThan(model.name.startsWith('orchard-crown') ? 1.9 : 2.5);
          } else {
            // Partly under the sea's surface and partly above it.
            expect(lowY).toBeLessThan(0);
            expect(highY).toBeGreaterThan(0);
          }
          for (const [x, y, z] of version.lights) {
            expect(x).toBeGreaterThanOrEqual(lowX);
            expect(x).toBeLessThanOrEqual(highX);
            expect(y).toBeGreaterThanOrEqual(lowY);
            expect(y).toBeLessThanOrEqual(highY);
            expect(z).toBeGreaterThanOrEqual(lowZ);
            // A sconce's light hangs just clear of the wall, so that it falls on it.
            expect(z).toBeLessThanOrEqual(highZ + (ofHall ? 0.2 : 0));
          }
        });
      });
    });
  }
});
