import shape from './insides/lendingInsides.json' with { type: 'json' };
import type { LendingRules } from './lendingTypes.ts';

const { shelves, lectern, box, margin, notes, counts } = shape.spots;

/** The Lending Rocks, as `lendingTypes.ts` explains them. First-pass numbers, all Proposed. */
export const LENDING: LendingRules = {
  place: 'lending-rocks',
  room: 'lending-room',
  area: 'lending-rocks',
  books: [
    {
      id: 'tunes',
      title: 'Forty Tunes for One Hand',
      short: 'Forty Tunes',
      room: 'book-tunes',
      habitat: 'tune-pool',
      lent: 'Forty Tunes for One Hand. Lay it on the lectern, and wash the hand.',
    },
    {
      id: 'bang',
      title: 'A Short History of Bang',
      short: 'History of Bang',
      room: 'book-bang',
      habitat: 'bang-pool',
      lent: 'A Short History of Bang. It is not a quiet book. Read it quietly.',
    },
    {
      id: 'fingers',
      title: 'Mind Your Fingers',
      short: 'Mind Your Fingers',
      room: 'book-fingers',
      habitat: 'finger-pool',
      lent: 'Mind Your Fingers. The last reader brought it back in gloves.',
    },
    {
      id: 'window',
      title: 'Read by a Window',
      short: 'Read by a Window',
      room: 'book-window',
      habitat: 'window-pool',
      lent: 'Read by a Window. No lamps, please. It brings its own light.',
    },
    {
      id: 'errata',
      title: 'Errata',
      short: 'Errata',
      room: 'book-errata',
      habitat: 'errata-pool',
      lent: 'Errata. Everything in it is where it is not. Do not write in corrections.',
    },
  ],
  shelves,
  reach: 1.15,
  lectern: { ...lectern, reach: 1.5 },
  box: { ...box, reach: 1.4 },
  margin: { ...margin, reach: 1.4 },
  words: {
    bare: 'An empty lectern, and a card: "One book. Flat. Face up." Take one from the back wall.',
    one: 'One book at a time. {book} is out in your name. The box for returns is by the door.',
    back: '{book}, back on the day. A stamp comes down. Thank you.',
    late: '{book}, late by {days}. There is no fine. It has only been written down, in ink.',
    none: 'A box with a brass flap. RETURNS, it says. You have nothing of theirs.',
  },
  tunes: {
    stones: notes as LendingRules['tunes']['stones'],
    reach: 1.25,
    more: 3,
    wait: 0.5,
    lasts: 80,
    forgets: 40,
    margin:
      'In pencil: "Three stones, three notes. Step on one and the pool plays you a tune. Play it BACK."',
    words: {
      asks: 'The pool takes your note, and makes a tune of it. Now you.',
      wrong: 'The pool coughs, and plays it to you once more.',
      answers: 'Note for note. The pool answers, and everything in it comes up to hear. Cast!',
      over: 'The last note has died away. The pool would like another.',
    },
  },
  bang: {
    every: 24,
    most: 5,
    stones: counts,
    reach: 1.1,
    full: 48,
    fish: 1,
    right: 4,
    coat: 'thundermarked',
    beads: 8,
    margin:
      'In pencil: "Flash. Count. BANG. Then go to the stone with that many dots and say it. All eight lamps lit = something GOOD."',
    words: {
      flash: 'Flash.',
      bang: 'BANG.',
      right: '{n} it was. The pool keeps a little of that.',
      wrong: 'It was {n}. Count the next one.',
      full: 'All eight lamps are lit. Your next fish out of this pool will be Thunderlit.',
      worn: 'It took all of the light with it. The lamps go dark.',
      early: 'Nothing has gone bang yet. Count on.',
      said: 'You have said your number. There will be another flash in a moment.',
    },
  },
  fingers: {
    bites: { after: 0.6, every: 1.2, piece: 0.15, most: 3, heals: 1.4 },
    margin:
      'In pencil: "They bite BACK. A fish outside your bar takes a piece out of it. Hold it a moment and it heals. Ow."',
  },
  light: {
    round: 2.5,
    middle: { x: 0, z: -2.25 },
    wide: 3.6,
    deep: 1.35,
    half: { x: 1.5, z: 1.35 },
    wait: 0.8,
    margin:
      'In pencil: "Only where the sun is. It goes round and round like the cat. Nobody home in the dark bits."',
    dark: 'Nothing in the dark part of the page. The fish are where the window light lies.',
  },
  errata: {
    every: 1 / 3,
    grace: 0.06,
    middle: { x: 0, z: -2.2 },
    spots: [
      { x: -3.2, z: 1.2 },
      { x: 2.4, z: -1.6 },
      { x: -1.6, z: -1.9 },
      { x: 3.5, z: 0.7 },
      { x: 0.8, z: 2 },
      { x: -3.6, z: -0.6 },
      { x: 1.9, z: 1.7 },
    ],
    reach: 1.35,
    wait: 0.4,
    margin:
      'In pencil: "For HERE read THERE. The rings are a fib. The fish is just as far on the other side of the middle."',
    found: 'For there, read here. Something is under your bobber already.',
    fib: 'Rings, and nothing under them. For here, read there.',
  },
};
