import type { HandHelp } from '@fishly/content';

/** What a player is told when a fish in their hands has helped them. */
export const HELPED: Readonly<Record<HandHelp, string>> = {
  hurry: 'The water is awake. Your next bite comes in half the time.',
  luck: 'A little luck, for a minute and a half.',
  giant: 'With your next cast a Giant is twice as likely.',
  warm: 'You are warm through. Cold, storm and depth begin again.',
  fetch: 'It knows somebody greater here. Cast in its water, and they may come.',
};
export const HELP_RESTS = 'It helped you not long ago. That has to rest a while.';
