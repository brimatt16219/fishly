import { placeNamed } from '../districts.ts';
import { SEA } from '../sea.ts';
import type { LightRules, LightSpot } from '../types.ts';

const FEN = placeNamed(SEA, 'mistmere-fen') ?? { x: 0, z: 0 };

/** A spot by the Fen's own metres, as its map is written: where the light lies, and where to stand for it. */
const spot = (
  id: string,
  words: string,
  habitat: string,
  [x, z]: readonly [number, number],
  [standX, standZ, turn]: readonly [number, number, number],
): LightSpot => ({
  id,
  words,
  habitat,
  x: FEN.x + x,
  z: FEN.z + z,
  stand: { x: FEN.x + standX, z: FEN.z + standZ, turn },
});

/**
 * The drifting light of Mistmere Fen: about every eight minutes it settles by
 * one of nine places to stand and lies there for five. Fish bite as much
 * sooner in it as in a shoal at sea. It moves players about the village, and
 * off the one spot that pays best. The one by the pier keeps clear of both
 * berths. Server only, like the shoals.
 */
export const DRIFTING_LIGHTS: LightRules = {
  area: 'mistmere-fen',
  radius: 2.5,
  wait: 0.6,
  lasts: 300,
  rest: { least: 150, most: 210 },
  spots: [
    spot('pier', 'by the pier', 'drowned-lanes', [42.1, 28.9], [38.5, 32.5, 135]),
    spot('long-roof', 'below the Long Roof', 'drowned-lanes', [34.5, 4.4], [29.7, 5.7, 120]),
    spot('flood-wall', 'by the flood wall', 'drowned-lanes', [11.9, -11.4], [13.2, -6.6, -165]),
    spot('crossing', 'by the roofed crossing', 'candlereeds', [18, 34.1], [20.5, 29.8, -30]),
    spot('reed-walk', 'by the reed walk', 'candlereeds', [4.7, 28.6], [3.8, 33.5, 170]),
    spot('far-bend', 'off the outer walk', 'candlereeds', [-6.1, 48.7], [-1.3, 47.4, -75]),
    spot('ringing-stage', 'by the ringing stage', 'sunken-green', [11.7, 11.2], [16.6, 10.3, -60]),
    spot('mound', 'before the shrine', 'sunken-green', [9.9, 11.3], [6.4, 7.8, 45]),
    spot('crook-bridge', 'inside Crook Bridge', 'sunken-green', [18.3, 19.4], [21.8, 22.9, -135]),
  ],
};
