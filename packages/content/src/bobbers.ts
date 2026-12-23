import { FEN_BOBBERS, FEN_OPEN } from './fenGear.ts';
import type { Bobber } from './types.ts';

/**
 * Bobbers, which are only looks: one everyone has, some sold in the tackle
 * shop and some earned, which are never sold. Each is a Blender model named
 * `bobber-<id>` (`tools/models/bobbers.py`).
 */
export const BOBBERS: readonly Bobber[] = [
  { id: 'red-cap', name: 'Red Cap', soldIn: null, price: 0 },
  { id: 'striped-quill', name: 'Striped Quill', soldIn: 'lanternquay', price: 60 },
  { id: 'bath-duck', name: 'Bath Duck', soldIn: 'lanternquay', price: 250 },
  { id: 'little-buoy', name: 'Little Buoy', soldIn: 'lanternquay', price: 500 },
  { id: 'paper-boat', name: 'Paper Boat', soldIn: 'lanternquay', price: 900 },
  { id: 'sleepy-turtle', name: 'Sleepy Turtle', soldIn: 'lanternquay', price: 2000 },
  { id: 'teacup-crab', name: 'Teacup Crab', soldIn: 'coral-steps', price: 3500 },
  {
    id: 'pearl-clam',
    name: 'Pearl Clam',
    soldIn: 'coral-steps',
    price: 8000,
    effect: { kind: 'glint', colors: [0xffffff, 0xf7d9e6, 0xbfe6ea], rate: 0.5, burst: 8 },
  },
  {
    id: 'quay-lantern',
    name: 'Quay Lantern',
    soldIn: null,
    price: 0,
    earn: { by: 'page', area: 'lanternquay' },
  },
  {
    id: 'fallen-star',
    name: 'Fallen Star',
    soldIn: null,
    price: 0,
    earn: { by: 'shiny', species: 3 },
    effect: { kind: 'glint', colors: [0xffffff, 0xffe27a, 0xf0a63c], rate: 0.8, burst: 8 },
  },
  { id: 'paint-pot', name: 'Paint Pot', soldIn: null, price: 0, earn: { by: 'coats', coats: 10 } },
  {
    id: 'golden-float',
    name: 'Golden Float',
    soldIn: null,
    price: 0,
    earn: { by: 'mastery', tier: 5, species: 1 },
    effect: { kind: 'embers', colors: [0xfff1b0, 0xf0c25a, 0xc9862e], rate: 1.2, burst: 12 },
  },
  {
    id: 'little-whale',
    name: 'Little Whale',
    soldIn: null,
    price: 0,
    earn: { by: 'page', area: 'open-sea' },
  },
  {
    id: 'dreaming-god',
    name: 'Dreaming God',
    soldIn: null,
    price: 0,
    earn: { by: 'page', area: 'coral-steps' },
    effect: { kind: 'embers', colors: [0xfff1b0, 0xf0c25a, 0xff8f86], rate: 0.6, burst: 12 },
  },
  {
    id: 'bottled-ship',
    name: 'Bottled Ship',
    soldIn: null,
    price: 0,
    earn: { by: 'chests', chests: 25 },
  },
  {
    id: 'folded-fish',
    name: 'Folded Fish',
    soldIn: null,
    price: 0,
    earn: { by: 'quest', quest: 'the-shy-pond' },
  },
  {
    id: 'big-toe',
    name: 'Big Toe',
    soldIn: null,
    price: 0,
    earn: { by: 'quest', quest: 'the-other-foot' },
  },
  {
    id: 'humming-bowl',
    name: 'Humming Bowl',
    soldIn: null,
    price: 0,
    earn: { by: 'quest', quest: 'the-jugs-song' },
    effect: { kind: 'bubbles', colors: [0xeafcff, 0x9fe6e0, 0x6fc0d0], rate: 0.8, burst: 10 },
  },
  // Made at the workbench (`recipes.ts`).
  { id: 'glass-float', name: 'Glass Float', soldIn: null, price: 0, earn: { by: 'made' } },
  {
    id: 'glass-minnow',
    name: 'Glass Minnow',
    soldIn: null,
    price: 0,
    earn: { by: 'made' },
    effect: { kind: 'glint', colors: [0xffffff, 0xd8f6f2, 0x8fd0d8], rate: 0.5, burst: 6 },
  },
  // For the third full Tide Table (`week.ts`).
  { id: 'tide-dial', name: 'Tide Dial', soldIn: null, price: 0, earn: { by: 'cards', cards: 3 } },
  ...(FEN_OPEN ? FEN_BOBBERS : []),
];
