import type { PostRules } from './postTypes.ts';

/** Letters from the maker of the game (task 5.107). They are written with `pnpm post`, but for this one. */
export const POST: PostRules = {
  most: { title: 40, line: 400, lines: 8, presents: 6 },
  welcome: {
    title: 'Welcome ashore',
    lines: [
      'You found the mailbox. Most people walk past it for a week.',
      'There is one in every large town, and the same post waits in all of them. I shall write when there is something to say, or something to be sorry for.',
      'Until then: the worms are from me. The coins are from me too, but the worms are better.',
      'Good fishing.',
    ],
    presents: [
      { give: 'bait', id: 'lugworm', count: 10 },
      { give: 'coins', coins: 60 },
    ],
  },
};
