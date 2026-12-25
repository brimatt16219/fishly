import { HAZARDS, LOOKS, type LookCatalogue, type LookPart, type LookStyle } from '@fishly/content';
import * as THREE from 'three/webgpu';
import { crestColors, crestOf } from '../guild/crests';
import { markShape } from '../guild/crestThings';
import type { CharacterSlot, Piece } from '../models/ModelLibrary';
import { faceted } from '../render/toon';
import type { CharacterLook } from './look';

/** Where the models a character wears come from. */
export interface WornLibrary {
  has(name: string): boolean;
  /** Whether a model that comes in a file of its own is here. If it is not, that is sent for. */
  ready?(name: string): boolean;
  partsOf(name: string): readonly Piece[];
}

/**
 * The joints a character's shapes hang from. Arms and legs come in pairs that
 * share one shape. `hips` holds skirts, which do not lean with the back.
 */
export const LIMBS = ['torso', 'hips', 'head', 'upper', 'lower', 'thigh', 'shin'] as const;
export type Limb = (typeof LIMBS)[number];

/** How thick a body is, in metres. Its height and joints never change. */
export interface Build {
  /** The torso across, and front to back. */
  width: number;
  depth: number;
  arm: number;
  leg: number;
}

/** The build every garment is cut for, as in `tools/models/clothes.py`. */
const CUT_FOR: Build = { width: 0.6, depth: 0.34, arm: 0.17, leg: 0.21 };
const BUILDS: Record<string, Build> = {
  slim: { width: 0.5, depth: 0.3, arm: 0.15, leg: 0.19 },
  sturdy: CUT_FOR,
  lean: { width: 0.45, depth: 0.27, arm: 0.135, leg: 0.17 },
  broad: { width: 0.72, depth: 0.37, arm: 0.2, leg: 0.23 },
  round: { width: 0.68, depth: 0.5, arm: 0.18, leg: 0.23 },
};

export function buildOf(look: CharacterLook): Build {
  return BUILDS[look.build] ?? CUT_FOR;
}

/** The cape that shows its wearer's crest, and where on it, as `tools/models/guilds.py` hangs it. */
const CAPE = 'crestcape';
const CAPE_MARK = 0.4;
const ON_CAPE = new THREE.Matrix4()
  .makeTranslation(0, 0.31, -0.105)
  .multiply(new THREE.Matrix4().makeRotationX((8 * Math.PI) / 180))
  .multiply(new THREE.Matrix4().makeRotationY(Math.PI));

/** Gear that goes over other gear, and has only its own pieces. */
const GOES_OVER: Readonly<Record<string, string>> = { 'glass-clogs': 'oilskins' };
/** A piece of any of it, to ask whether the file they are in is here. */
export const SUIT_PIECE = 'gear-oilskins-torso';

const TOP_LIMBS = ['torso', 'hips', 'upper', 'lower'] as const;
const BOTTOM_LIMBS = ['torso', 'hips', 'thigh', 'shin'] as const;

/** The head without its face and hair: width, height, depth. */
const HEAD = [0.46, 0.46, 0.42] as const;
let bareHead: THREE.BufferGeometry | undefined;

function head(): THREE.BufferGeometry {
  if (!bareHead) {
    const box = new THREE.BoxGeometry(...HEAD);
    box.translate(0, HEAD[1] / 2 + 0.02, 0);
    bareHead = faceted(box);
  }
  return bareHead;
}

type Colours = Partial<Record<CharacterSlot, number>>;

/** One model on its way into a limb: its colours, and how it is stretched and moved. */
interface Layer {
  geometry: THREE.BufferGeometry;
  /** The colour to give it; its own painted colours if left out. */
  colour?: number;
  scale: readonly [x: number, y: number, z: number];
  back: number;
}

function styleOf(looks: LookCatalogue, part: keyof LookCatalogue['styles'], id: string) {
  return looks.styles[part].find((style: LookStyle) => style.id === id);
}

/**
 * Everything a look is made of, joined into one shape for each limb with the
 * colours painted in, so that a dressed character is about a dozen things to
 * draw however much they wear. The caller throws the shapes away. What a guild
 * gives wears the colours of the player's guild, by its `crest`. A `suit` is
 * gear against cold, storm or depth, which covers all but the face, or a sprig,
 * which covers nothing.
 */
export function dress(
  look: CharacterLook,
  library: WornLibrary,
  looks: LookCatalogue = LOOKS,
  crest = '',
  suit = '',
): Map<Limb, THREE.BufferGeometry> {
  const build = buildOf(look);
  const body = [build.width / CUT_FOR.width, 1, build.depth / CUT_FOR.depth] as const;
  const arm = [build.arm / CUT_FOR.arm, 1, build.arm / CUT_FOR.arm] as const;
  const leg = [build.leg / CUT_FOR.leg, 1, build.leg / CUT_FOR.leg] as const;
  const asBuilt = [1, 1, 1] as const;
  const stretch: Record<Limb, Layer['scale']> = {
    torso: body,
    hips: body,
    head: asBuilt,
    upper: arm,
    lower: arm,
    thigh: leg,
    shin: leg,
  };

  const hidesHair = look.hat !== 'none' && !styleOf(looks, 'hat', look.hat)?.showsHair;
  const layers = new Map<Limb, Layer[]>();
  const put = (limb: Limb, layer: Layer): void => {
    const list = layers.get(limb);
    if (list) list.push(layer);
    else layers.set(limb, [layer]);
  };
  const wear = (
    limb: Limb,
    model: string,
    colours: Colours,
    scale = stretch[limb],
    back = 0,
  ): void => {
    if (!library.has(model)) return;
    const all: Colours = { skin: look.skin, hair: look.hair, ...colours };
    for (const { slot, geometry } of library.partsOf(model)) {
      if (slot === 'crown') {
        if (!hidesHair) put(limb, { geometry, colour: look.hair, scale, back });
      } else if (slot === 'tint' || slot === 'trim' || slot === 'skin' || slot === 'hair') {
        const colour = all[slot];
        put(limb, { geometry, scale, back, ...(colour !== undefined && { colour }) });
      } else {
        put(limb, { geometry, scale, back });
      }
    }
  };

  // What is picked is worn behind an ear, with one's own clothes.
  const isSprig = HAZARDS.gear.some(({ id, picked }) => id === suit && picked);
  if (suit && !isSprig) {
    // Nothing of the clothes shows under it, nor hair under a hood. A beard has room in one, and none in a helmet.
    const isHelmet = HAZARDS.gear.find(({ id }) => id === suit)?.against === 'depth';
    put('head', { geometry: head(), colour: look.skin, scale: asBuilt, back: 0 });
    wear('head', `face-${look.face}`, { tint: look.eyes });
    if (!isHelmet) {
      wear('head', `beard-${look.beard}`, {});
      wear('head', `glasses-${look.glasses}`, { tint: look.glassesColor });
    }
    for (const limb of LIMBS) {
      const own = `gear-${suit}-${limb}`;
      wear(limb, library.has(own) ? own : `gear-${GOES_OVER[suit] ?? suit}-${limb}`, {});
    }
    return new Map([...layers].map(([limb, list]) => [limb, joined(list)]));
  }

  // A mask goes over the whole head, and a costume over all but the face. A mask goes with any costume.
  const masked = styleOf(looks, 'hat', look.hat)?.whole === true;
  const disguised = look.costume !== 'none' && library.has(`costume-${look.costume}-torso`);
  put('head', { geometry: head(), colour: look.skin, scale: asBuilt, back: 0 });
  if (!masked) {
    wear('head', `face-${look.face}`, { tint: look.eyes });
    if (!disguised) wear('head', `hairStyle-${look.hairStyle}`, {});
    wear('head', `beard-${look.beard}`, {});
    wear('head', `glasses-${look.glasses}`, { tint: look.glassesColor });
    if (!disguised) wear('head', `ears-${look.ears}`, { tint: look.earsColor });
  }
  if (masked || !disguised) {
    wear('head', `hat-${look.hat}`, { tint: look.hatColor, trim: look.hatTrim });
  }
  if (isSprig) wear('head', `gear-${suit}-head`, {});

  if (disguised) {
    for (const limb of LIMBS) {
      if (limb === 'head' && masked) continue;
      wear(limb, `costume-${look.costume}-${limb}`, { tint: look.costumeColor });
    }
    return new Map([...layers].map(([limb, list]) => [limb, joined(list)]));
  }

  const top = { tint: look.top, trim: look.topTrim };
  for (const limb of TOP_LIMBS) wear(limb, `topStyle-${look.topStyle}-${limb}`, top);
  const bottom = { tint: look.bottom, trim: look.bottomTrim };
  const dressed = library.has(`topStyle-${look.topStyle}-hips`);
  const over = styleOf(looks, 'topStyle', look.topStyle)?.over;
  for (const limb of BOTTOM_LIMBS) {
    // A dress or a long coat is worn in place of a skirt.
    if (limb === 'hips' && dressed) continue;
    if (limb === 'torso' && over === 'bib') continue;
    wear(limb, `bottomStyle-${look.bottomStyle}-${limb}`, bottom);
  }
  if (!over) wear('torso', `bottomStyle-${look.bottomStyle}-waist`, bottom);
  wear('shin', `shoeStyle-${look.shoeStyle}-shin`, { tint: look.shoes });

  wear('torso', `neck-${look.neck}`, { tint: look.neckColor });
  wear('lower', `hands-${look.hands}`, { tint: look.handsColor });
  // Something carried on the back hangs from its surface, at its own size.
  const { field, mark } = crestColors(crest);
  const ofGuild = styleOf(looks, 'back', look.back)?.earn?.by === 'guild';
  const colours = ofGuild ? { tint: field, trim: mark } : { tint: look.backColor };
  wear('torso', `back-${look.back}`, colours, asBuilt, -build.depth / 2);
  const symbol = look.back === CAPE && crestOf(crest)?.symbol;
  if (symbol) {
    const geometry = markShape(symbol, CAPE_MARK, mark).applyMatrix4(ON_CAPE);
    put('torso', { geometry, scale: asBuilt, back: -build.depth / 2 });
  }

  return new Map([...layers].map(([limb, list]) => [limb, joined(list)]));
}

const colour = new THREE.Color();
const normal = new THREE.Vector3();

function joined(layers: readonly Layer[]): THREE.BufferGeometry {
  let corners = 0;
  let indices = 0;
  for (const { geometry } of layers) {
    const count = geometry.getAttribute('position').count;
    corners += count;
    indices += geometry.index?.count ?? count;
  }
  const positions = new Float32Array(corners * 3);
  const normals = new Float32Array(corners * 3);
  const colours = new Float32Array(corners * 3);
  const index = new Uint16Array(indices);
  let corner = 0;
  let next = 0;
  for (const { geometry, colour: chosen, scale, back } of layers) {
    const [x, y, z] = scale;
    const position = geometry.getAttribute('position');
    const facing = geometry.getAttribute('normal');
    const paint = geometry.getAttribute('color');
    if (chosen !== undefined) colour.setHex(chosen);
    for (let i = 0; i < position.count; i++) {
      const at = (corner + i) * 3;
      positions[at] = position.getX(i) * x;
      positions[at + 1] = position.getY(i) * y;
      positions[at + 2] = position.getZ(i) * z + back;
      // A stretched surface turns away from the direction it is stretched in.
      normal
        .set(facing.getX(i) / x, facing.getY(i) / y, facing.getZ(i) / z)
        .normalize()
        .toArray(normals, at);
      if (chosen === undefined) colour.setRGB(paint.getX(i), paint.getY(i), paint.getZ(i));
      colour.toArray(colours, at);
    }
    const source = geometry.index;
    const count = source?.count ?? position.count;
    for (let i = 0; i < count; i++) index[next + i] = corner + (source ? source.getX(i) : i);
    next += count;
    corner += position.count;
  }
  const shape = new THREE.BufferGeometry();
  shape.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  shape.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  shape.setAttribute('color', new THREE.BufferAttribute(colours, 3));
  shape.setIndex(new THREE.BufferAttribute(index, 1));
  return shape;
}

/** Which style a colour belongs to, and which of its surfaces takes it. */
const PAINTS: Partial<Record<LookPart, [keyof LookCatalogue['styles'], CharacterSlot]>> = {
  hatColor: ['hat', 'tint'],
  hatTrim: ['hat', 'trim'],
  glassesColor: ['glasses', 'tint'],
  earsColor: ['ears', 'tint'],
  neckColor: ['neck', 'tint'],
  top: ['topStyle', 'tint'],
  topTrim: ['topStyle', 'trim'],
  bottom: ['bottomStyle', 'tint'],
  bottomTrim: ['bottomStyle', 'trim'],
  shoes: ['shoeStyle', 'tint'],
  handsColor: ['hands', 'tint'],
  backColor: ['back', 'tint'],
  costumeColor: ['costume', 'tint'],
  lampColor: ['lamp', 'tint'],
  overColor: ['over', 'tint'],
};

/** Whether choosing this part would change anything: bare feet have no colour to choose. */
export function matters(part: LookPart, look: CharacterLook, library: WornLibrary): boolean {
  const paints = PAINTS[part];
  if (!paints) return true;
  const [style, slot] = paints;
  const model = `${style}-${look[style]}`;
  return [model, ...['waist', ...LIMBS].map((limb) => `${model}-${limb}`)].some(
    (name) => library.has(name) && library.partsOf(name).some((piece) => piece.slot === slot),
  );
}
