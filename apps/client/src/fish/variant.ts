import {
  type AuraKind,
  SHINY_OWN,
  type ShinyOwn,
  VARIANTS,
  type VariantLook,
  type Wonder,
  type WornThing,
} from '@fishly/content';
import type { FishVariant } from '@fishly/shared';
import type { Aura, AuraPower } from '../aura/painter';
import type { FishColors, FishDesign } from './design';

interface Hsl {
  h: number;
  s: number;
  l: number;
}

function toHsl(hex: number): Hsl {
  const r = ((hex >> 16) & 255) / 255;
  const g = ((hex >> 8) & 255) / 255;
  const b = (hex & 255) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return { h: 0, s: 0, l };
  const range = max - min;
  const s = l > 0.5 ? range / (2 - max - min) : range / (max + min);
  let h: number;
  if (max === r) h = (g - b) / range + (g < b ? 6 : 0);
  else if (max === g) h = (b - r) / range + 2;
  else h = (r - g) / range + 4;
  return { h: h / 6, s, l };
}

function fromHsl({ h, s, l }: Hsl): number {
  const channel = (offset: number): number => {
    const k = (offset + h * 12) % 12;
    const a = s * Math.min(l, 1 - l);
    return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))));
  };
  return (channel(0) << 16) | (channel(8) << 8) | channel(4);
}

/** How far round the colour wheel a Shiny fish is turned. Half way is the opposite colour. */
const SHINY_TURN = 0.5;

/**
 * The Shiny version of one colour: the opposite hue, a little richer and
 * lighter. Light and dark stay apart, so stripes and bars still show, and the
 * fish is the same shape but unmistakably different at a glance.
 */
export function shinyColor(hex: number): number {
  const { h, s, l } = toHsl(hex);
  return fromHsl({
    h: (h + SHINY_TURN) % 1,
    s: Math.min(1, s * 0.9 + 0.2),
    l: l + (0.72 - l) * 0.15,
  });
}

/** The Shiny palette for a whole fish. The eye stays as it is. */
export function shinyColors(colors: FishColors): FishColors {
  return {
    back: shinyColor(colors.back),
    side: shinyColor(colors.side),
    belly: shinyColor(colors.belly),
    fin: shinyColor(colors.fin),
    eye: colors.eye,
  };
}

/** A colour part of the way from one to another: `share` 0 is the first, 1 the second. */
export function mixColor(from: number, to: number, share: number): number {
  const channel = (shift: number): number => {
    const a = (from >> shift) & 255;
    const b = (to >> shift) & 255;
    return Math.round(a + (b - a) * share) << shift;
  };
  return channel(16) | channel(8) | channel(0);
}

/** How much of a coat's colour a Shiny fish takes: some of its own turned hue still shows. */
const SHINY_SHOWS_THROUGH = 0.8;

/** How much of a coat's colour a fish's own painted bands take, as a share of what its skin does. */
const MARKINGS_COVERED = 0.85;

/** Everything `FishModel` needs to know to draw one fish as its variant. */
export interface Dressed {
  colors: FishColors;
  /** Colour of the stripe, bars or spots. */
  mark: number;
  /** What becomes of any other colour of the fish's own, such as a painted band's. */
  paint: (hex: number) => number;
  patches: NonNullable<VariantLook['patches']>[];
  glow?: NonNullable<VariantLook['glow']>;
  shimmer?: NonNullable<VariantLook['shimmer']>;
  /** Share of the fish seen through, 0 for a solid one. */
  seeThrough: number;
  /** The colour its eyes are lit in, if they are. */
  eye?: number;
  /** What it wears, the coat's things first. */
  wears: WornThing[];
}

/** The looks a variant lays over a fish, first to last. Shiny is not one: it turns the fish's own colours. */
export function looksOf(variant: FishVariant): VariantLook[] {
  const coat = VARIANTS.coats.find((entry) => entry.id === variant.coat)?.look;
  const blessed = variant.blessed ? VARIANTS.blessed.look : undefined;
  return [coat, blessed].filter((look) => look !== undefined);
}

/** The colour that a Shiny fish turns into this one, so that a part of its own can be written as it is seen. */
export function beforeShiny(hex: number): number {
  const { h, s, l } = toHsl(hex);
  const whole = (share: number): number => Math.min(1, Math.max(0, share));
  return fromHsl({
    h: (h + SHINY_TURN) % 1,
    s: whole((s - 0.2) / 0.9),
    l: whole((l - 0.72 * 0.15) / 0.85),
  });
}

const beforeAll = <Of extends object>(thing: Of): Of =>
  Object.fromEntries(
    Object.entries(thing).map(([name, value]) => [
      name,
      (name === 'color' || name === 'mark') && typeof value === 'number'
        ? beforeShiny(value)
        : value,
    ]),
  ) as Of;

/** What a Shiny one of this species has of its own, with its colours as they are to be seen in the end. */
const ownParts = new Map<string, ShinyOwn['look']>();
function shinyParts(id: string): ShinyOwn['look'] | undefined {
  const own = SHINY_OWN[id]?.look;
  if (!own) return undefined;
  let parts = ownParts.get(id);
  if (!parts) {
    parts = {
      ...own,
      ...(own.parts && { parts: own.parts.map(beforeAll) }),
      ...(own.marks && { marks: own.marks.map(beforeAll) }),
    };
    ownParts.set(id, parts);
  }
  return parts;
}

/** The design with what a Shiny one has besides. */
function shinyDesign(design: FishDesign): FishDesign {
  const own = shinyParts(design.id);
  if (!own) return design;
  const { parts = [], marks = [], carries = [], company = [], ...rest } = own;
  return {
    ...design,
    ...rest,
    parts: [...(design.parts ?? []), ...parts],
    marks: [...(design.marks ?? []), ...marks],
    carries: [...(design.carries ?? []), ...carries],
    company: [...(design.company ?? []), ...company],
  };
}

/** The design as its variant has it: pressed flat by a coat, or with what only a Shiny one has. */
export function shaped(plain: FishDesign, variant: FishVariant): FishDesign {
  const design = variant.shiny ? shinyDesign(plain) : plain;
  const shape = looksOf(variant).find((look) => look.shape)?.shape;
  if (!shape) return design;
  const { deep = 1, wide = 1 } = shape;
  return { ...design, depth: design.depth * deep, girth: (design.girth * wide) / deep };
}

/** Whether its coat has it swim with its belly up. */
export const isUpsideDown = (variant: FishVariant): boolean =>
  looksOf(variant).some((look) => look.shape?.upsideDown);

/**
 * A fish's colours and surface as its variant: Shiny turns its own colours,
 * then its coat goes over those, and a Blessed fish's glow over both. A fish
 * that is Shiny still has its band of light and sparkles whatever it wears.
 */
export function dress(design: FishDesign, variant: FishVariant): Dressed {
  let colors = variant.shiny ? shinyColors(design.colors) : design.colors;
  let mark = variant.shiny ? shinyColor(design.pattern.color) : design.pattern.color;
  const coverings: { color: number; blend: number }[] = [];
  const paint = (hex: number): number =>
    coverings.reduce(
      (color, over) => mixColor(color, over.color, over.blend),
      variant.shiny ? shinyColor(hex) : hex,
    );
  const dressed: Dressed = {
    colors,
    mark,
    paint,
    patches: [],
    wears: [],
    seeThrough: design.seeThrough ?? 0,
  };
  for (const look of looksOf(variant)) {
    const blend = look.blend * (variant.shiny ? SHINY_SHOWS_THROUGH : 1);
    colors = {
      back: mixColor(colors.back, look.colors.back, blend),
      side: mixColor(colors.side, look.colors.side, blend),
      belly: mixColor(colors.belly, look.colors.belly, blend),
      fin: mixColor(colors.fin, look.colors.fin, blend),
      eye: colors.eye,
    };
    mark = look.mark ?? mixColor(mark, look.colors.back, blend);
    // Some of the fish's own markings show through even a coat that covers its skin.
    coverings.push({ color: look.mark ?? look.colors.fin, blend: blend * MARKINGS_COVERED });
    // The last look laid on shows on top, so its patches are tried first.
    if (look.patches) dressed.patches.unshift(look.patches);
    if (look.wears) dressed.wears.push(...look.wears);
    if (look.glow) dressed.glow = look.glow;
    if (look.shimmer) dressed.shimmer = look.shimmer;
    if (look.eye !== undefined) dressed.eye = look.eye;
    dressed.seeThrough = Math.max(dressed.seeThrough, look.seeThrough ?? 0);
  }
  // Two hats are one too many: what a coat brings goes before what the fish has already.
  const own = (design.carries ?? []).filter(
    ({ thing }) => !dressed.wears.some((worn) => worn.thing === thing),
  );
  dressed.wears.push(...own);
  return { ...dressed, colors, mark };
}

/** White, pale gold and gold: what a Shiny fish throws off. */
const SHINY_SPARKS = [0xffffff, 0xfff2b0, 0xffd84a] as const;

/** The colours of the sparks a special fish throws, first to last, or nothing for a plain one. A wonder has its own. */
export function sparkColors(
  variant: FishVariant,
  wonder?: Wonder,
): readonly [number, number, number] | undefined {
  if (wonder) return wonder.sparks;
  const looks = looksOf(variant);
  return looks[looks.length - 1]?.sparks ?? (variant.shiny ? SHINY_SPARKS : undefined);
}

/** What a variant must sell for to have a full aura, and the greatest one. */
const FULL_FROM = 3;
const GREATEST_FROM = 7;
/** The kinds of aura that lie all round the fish, of which it has one. */
const HALOS: ReadonlySet<AuraKind> = new Set(['haze', 'shade', 'spectrum']);

/**
 * What surrounds a special fish, or nothing for a plain one. It reaches
 * further the more its best variant sells for. A fish that is several things
 * at once has everything each brings, but only one halo and one set of beams,
 * from the variant worth most: two would only muddy each other.
 *
 * A wonder has an aura without any variant, and its halo stays its own whatever it wears: by
 * that one knows an Exotic or a Prismatic fish across the harbour.
 */
export function auraOf(variant: FishVariant, wonder?: Wonder): Aura | undefined {
  const coat = VARIANTS.coats.find((entry) => entry.id === variant.coat);
  const blessed = variant.blessed ? VARIANTS.blessed.look : undefined;
  const parts = [
    ...(variant.shiny ? [VARIANTS.shiny] : []),
    ...(blessed ? [{ price: VARIANTS.blessed.price, aura: blessed.aura }] : []),
    ...(coat ? [{ price: coat.price, aura: coat.look.aura }] : []),
  ].sort((a, b) => b.price - a.price);
  const best = parts[0];
  if (!best && !wonder) return undefined;
  const layers = [...(wonder ? [wonder] : []), ...parts].flatMap(({ aura }, index) =>
    aura.filter(({ kind }) => index === 0 || (!HALOS.has(kind) && kind !== 'rays')),
  );
  const price = best?.price ?? 0;
  const power: AuraPower = price >= GREATEST_FROM ? 3 : price >= FULL_FROM ? 2 : 1;
  // Beams lie furthest back, then the halo, then the rest.
  const depth = (kind: AuraKind): number => (kind === 'rays' ? 0 : HALOS.has(kind) ? 1 : 2);
  return {
    layers: layers.sort((a, b) => depth(a.kind) - depth(b.kind)),
    power: wonder && wonder.power > power ? wonder.power : power,
  };
}

/** A Shiny fish's band of light crosses it once in this many seconds. */
const SHINE_EVERY = 2.2;
const SHINE_SECONDS = 0.6;

/** Where the band of light is at a moment, for `FishModel.setShine`. */
export function shineAt(seconds: number): number {
  return ((seconds % SHINE_EVERY) / SHINE_SECONDS) * 1.6 - 0.3;
}
