import type { FishColors } from './design';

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
