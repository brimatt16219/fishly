import type { Coat, VariantLook } from './types.ts';

/**
 * The famous one among its kind: ten species, mostly plain ones, have one with a name.
 * It is kept as a coat is, and so goes with the fish wherever it goes; but no gear, sky or
 * luck brings it, it is counted among no coats, and only its own kind has one. How often
 * it is that one is the server's to know (`famous` in `secret/rules.ts`). Whoever catches
 * it keeps it; as with any legend, that does not keep it from being caught again.
 */
type Marks = Pick<VariantLook, 'mark' | 'patches' | 'eye' | 'glow'>;

const famous = (
  id: string,
  species: string,
  name: string,
  story: string,
  colors: VariantLook['colors'],
  marks: Marks,
): Coat => ({
  id,
  name,
  price: 4,
  announce: true,
  famous: { fish: species, story },
  look: {
    colors,
    blend: 0.45,
    ...marks,
    sparks: [0xffffff, 0xffe9a8, colors.fin],
    // A little applause, all round it.
    aura: [
      { kind: 'haze', colors: [0xfff0c0, colors.fin, colors.back] },
      { kind: 'glints', colors: [0xffffff, 0xfff2b0, 0xffd84a], count: 3 },
      { kind: 'orbit', colors: [0xffffff, 0xffe27a, 0xe0a020], shape: 'star', count: 3 },
    ],
  },
});

export const FAMOUS: readonly Coat[] = [
  famous(
    'famous-nelson',
    'dock-sprat',
    'Nelson',
    'One white eye, which it turns to anything it would sooner not see.',
    { back: 0x24386e, side: 0xe8eef4, belly: 0xffffff, fin: 0xd8b040 },
    { mark: 0xd8b040, eye: 0xffffff },
  ),
  famous(
    'famous-captain',
    'bollard-crab',
    'Captain',
    'Walks straight ahead. It took years, and the others will not talk about it.',
    { back: 0x1c2c50, side: 0x2c4470, belly: 0xe8e0c8, fin: 0xe8c050 },
    { mark: 0xe8c050 },
  ),
  famous(
    'famous-dame-ophelia',
    'lantern-bream',
    'Dame Ophelia',
    'Sang at the Lamplight Hall for forty years, and will tell you which years.',
    { back: 0x7a2a5a, side: 0xe0a0c0, belly: 0xfff0f4, fin: 0xc8407a },
    { mark: 0xfff0b0, patches: { colors: [0xfff0b0], amount: 0.14, where: 'all', glows: true } },
  ),
  famous(
    'famous-foreman',
    'masonbeak',
    'Foreman',
    'It has never been seen to chew. It points, and the others chew.',
    { back: 0xe0902a, side: 0xf0c04a, belly: 0xfff0c0, fin: 0xd86a20 },
    { mark: 0x5a4a3a },
  ),
  famous(
    'famous-auntie',
    'caltrop-puffer',
    'Auntie',
    'It goes in for a hug, every time. Nobody has the heart to say.',
    { back: 0xb0487a, side: 0xf0b0c8, belly: 0xfff4f0, fin: 0xe06a9a },
    { mark: 0xd83a6a },
  ),
  famous(
    'famous-great-aunt',
    'potlid',
    'Great-Aunt',
    'Older than the kitchen. It still rattles when somebody burns the milk.',
    { back: 0x8a5a2a, side: 0xd8944a, belly: 0xf0d0a0, fin: 0xb06a30 },
    { patches: { colors: [0x4a9a7a], amount: 0.22, where: 'back' } },
  ),
  famous(
    'famous-sir-topside',
    'rafter-catfish',
    'Sir Topside',
    'Swims the right way up, and has been knighted for it.',
    { back: 0x3a3a4a, side: 0x8a8aa4, belly: 0xe4e4f0, fin: 0xb02a3a },
    { mark: 0xe8d070 },
  ),
  famous(
    'famous-old-smokey',
    'coalbiter',
    'Old Smokey',
    'It gave it up in spring. It gives it up every spring.',
    { back: 0x2a2a30, side: 0x5a5a64, belly: 0x9a9aa4, fin: 0xd8d8e0 },
    { mark: 0xe8602a, glow: { color: 0xe8602a, strength: 0.12 } },
  ),
  famous(
    'famous-bosun',
    'hullhead-cod',
    'Bosun',
    'Every wreck it has lived in went down with a complaint from it on file.',
    { back: 0x2a4a5a, side: 0x7a9aa8, belly: 0xe8f0f0, fin: 0xc83a34 },
    { mark: 0xf4f4f4 },
  ),
  famous(
    'famous-sergeant',
    'hobnail-herring',
    'Sergeant',
    'The other herring keep step. It has not noticed that they are laughing.',
    { back: 0x3a5a3a, side: 0xa8b890, belly: 0xf0f0d8, fin: 0xb08a40 },
    { mark: 0xb02a2a },
  ),
];
