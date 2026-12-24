import type { Persuasion } from '../persuadeTypes.ts';

/** What gets anywhere with whom, by the id of the quest with the step `persuade`. Only the room knows. */
export const PERSUASIONS: Readonly<Record<string, Persuasion>> = {
  // He wants to be accused, and of the right thing.
  owing: { by: 'rounds', goes: [['it-was-you'], ['read-it']] },
  'thirteen-plates': { by: 'case', case: 'thirteen-plates' },
};
