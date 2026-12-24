import type { PetKind } from '@fishly/content';
import type { PetProblem } from '@fishly/shared';
import type { PetEffect } from '../audio/petRecipes';

/** What it says when it is stroked, fed or pleased. */
const VOICES: Readonly<Record<string, PetEffect>> = {
  cat: 'petPurrs',
  tortoise: 'petPurrs',
  sloth: 'petPurrs',
  duck: 'petQuacks',
  penguin: 'petQuacks',
  dog: 'petBarks',
  seal: 'petBarks',
  goat: 'petBleats',
  fox: 'petChirps',
  salamander: 'petChirps',
};
export const voiceOf = (kind: string): PetEffect => VOICES[kind] ?? 'petChirps';

/** What an animal is called: by its name, or "the Quay Cat" without one. */
export const calledPet = (kind: Pick<PetKind, 'name'> | undefined, name: string): string =>
  name || (kind ? `the ${kind.name}` : 'the animal');

export const PET_PROBLEMS: Readonly<Record<PetProblem, string>> = {
  unknown: 'That did not work.',
  away: 'It is too far away for that.',
  shy: 'It does not know you well enough yet.',
  full: 'It is still full from last time.',
  food: 'It sniffs at that, and looks at you. It does not eat it.',
  kept: 'You have marked that fish to keep.',
  name: 'It will not answer to that. Try another name.',
  fast: 'One moment. Try that again in a little while.',
  muted: 'You cannot give names while you are muted.',
  trading: 'Finish your trade first.',
};

/** How long until a meal counts again, such as "in 5 h" and "in 20 min". */
export function waitWords(ms: number): string {
  const minutes = Math.ceil(ms / 60_000);
  return minutes >= 60 ? `in ${Math.ceil(minutes / 60)} h` : `in ${Math.max(1, minutes)} min`;
}
