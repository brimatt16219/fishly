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
  },
  { id: 'paint-pot', name: 'Paint Pot', soldIn: null, price: 0, earn: { by: 'coats', coats: 10 } },
  {
    id: 'golden-float',
    name: 'Golden Float',
    soldIn: null,
    price: 0,
    earn: { by: 'mastery', tier: 5, species: 1 },
  },
  {
    id: 'little-whale',
    name: 'Little Whale',
    soldIn: null,
    price: 0,
    earn: { by: 'page', area: 'open-sea' },
  },
  {
    id: 'bottled-ship',
    name: 'Bottled Ship',
    soldIn: null,
    price: 0,
    earn: { by: 'chests', chests: 25 },
  },
];
