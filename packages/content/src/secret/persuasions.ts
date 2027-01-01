import type { Persuasion } from '../persuadeTypes.ts';

/** What gets anywhere with whom, by the id of the quest with the step `persuade`. Only the room knows. */
export const PERSUASIONS: Readonly<Record<string, Persuasion>> = {
  // He wants to be accused, and of the right thing.
  owing: { by: 'rounds', goes: [['it-was-you'], ['read-it']] },
  // A frog likes to be spoken to in his own words, and to know who minds the traps.
  'the-foreman': { by: 'rounds', goes: [['croak'], ['me']] },
  // He can say no only to what would hurt somebody else, and only when nobody looks at him.
  'one-notch': { by: 'rounds', goes: [['put-it-out'], ['to-the-sea']] },
  // Each of the others makes the second sentence true as well.
  'one-in-five': { by: 'rounds', goes: [['cat']] },
  // To be asked where it is loudest, and then to be told that it is wanted.
  'number-eight': { by: 'rounds', goes: [['when-in'], ['tune']] },
  // Each complaint has somebody whom it does good. The last has him, who is awake anyway.
  'kindly-disregard': {
    by: 'rounds',
    goes: [['small-fish'], ['supper'], ['came-back'], ['listen'], ['watch-it']],
  },
  // What she says to everybody who listens: how to look, how to wait, and how to begin again.
  'a-place-is-kept': { by: 'rounds', goes: [['look'], ['wait'], ['again']] },
  'thirteen-plates': { by: 'case', case: 'thirteen-plates' },
};
