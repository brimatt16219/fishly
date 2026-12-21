import type { LookCatalogue } from './types.ts';

/** Colours for clothes, hats and back items. */
const CLOTH = [
  0x3f6fb5, 0x47708c, 0x2f3a52, 0x2f8f8a, 0x4f8f45, 0x2f7052, 0xb5483a, 0x8f3a34, 0xc86a8a,
  0x7a4f9a, 0xd8a838, 0xe2c878, 0xc8b07a, 0xe6d8b8, 0xb98a4e, 0x5e4230, 0x4a4038,
] as const;

/**
 * Everything a character can be made from. Styles other than `none` are
 * Blender models named `<part>-<id>` (see tools/models/character.py), except
 * builds, which the game shapes itself. Adding a style is a model and a row
 * here; adding a colour is a number here.
 */
export const LOOKS: LookCatalogue = {
  styles: {
    build: [
      { id: 'slim', name: 'Slim' },
      { id: 'sturdy', name: 'Sturdy' },
    ],
    face: [
      { id: 'calm', name: 'Calm' },
      { id: 'bright', name: 'Bright' },
      { id: 'sleepy', name: 'Sleepy' },
      { id: 'stern', name: 'Stern' },
      { id: 'grin', name: 'Grin' },
      { id: 'freckled', name: 'Freckled' },
    ],
    hairStyle: [
      { id: 'none', name: 'None' },
      { id: 'short', name: 'Short' },
      { id: 'long', name: 'Long' },
      { id: 'bun', name: 'Bun' },
      { id: 'tufts', name: 'Tufts' },
      { id: 'ponytail', name: 'Ponytail' },
      { id: 'braids', name: 'Braids' },
      { id: 'curls', name: 'Curls' },
    ],
    hat: [
      { id: 'none', name: 'None' },
      { id: 'straw', name: 'Straw hat' },
      { id: 'cap', name: 'Cap' },
      { id: 'beanie', name: 'Knit cap' },
      { id: 'bucket', name: 'Bucket hat' },
      { id: 'sunhat', name: 'Sun hat' },
      { id: 'headscarf', name: 'Headscarf' },
      { id: 'rainhat', name: 'Rain hat' },
    ],
    back: [
      { id: 'none', name: 'None' },
      { id: 'pack', name: 'Pack' },
      { id: 'basket', name: 'Creel' },
      { id: 'tacklebox', name: 'Tackle box' },
      { id: 'net', name: 'Landing net' },
      { id: 'rodtube', name: 'Rod tube' },
    ],
  },
  swatches: {
    skin: [0xf6d6b8, 0xf0c8a0, 0xe0b088, 0xd9a878, 0xb07a50, 0x8a5a3a, 0x6e4630, 0x5e3c28],
    hair: [
      0x2a2018, 0x5a3a26, 0x8a5a2e, 0xc89a48, 0xe2c878, 0xb8482e, 0xd8d4cc, 0x4a6aa0, 0x4f8f45,
      0xc86a8a,
    ],
    hatColor: CLOTH,
    top: CLOTH,
    bottom: CLOTH,
    shoes: [0x3a2c24, 0x4a4038, 0x5e4230, 0x2f3a52, 0x6a3a3a, 0xb98a4e, 0xe6d8b8, 0x4a505c],
    backColor: CLOTH,
  },
  body: ['build', 'skin', 'face', 'hairStyle', 'hair'],
  worn: ['hat', 'hatColor', 'top', 'bottom', 'shoes', 'back', 'backColor'],
  starting: {
    build: 'sturdy',
    skin: 0xf0c8a0,
    face: 'calm',
    hairStyle: 'short',
    hair: 0x5a3a26,
    hat: 'straw',
    hatColor: 0xe2c878,
    top: 0x3f6fb5,
    bottom: 0x4a4038,
    shoes: 0x3a2c24,
    back: 'basket',
    backColor: 0xb98a4e,
  },
  // Among the market stalls on the lane south of the old quay's green.
  wardrobes: [{ area: 'lanternquay', x: 7, z: -15.6 }],
  wardrobeReach: 2.5,
};
