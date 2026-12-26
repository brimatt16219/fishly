import type { ArrowKeys } from '../ui/settings';

/** What each key does, for the list that Settings opens. */
export const keyWords = (arrows: ArrowKeys): string[] => [
  'W A S D: walk, or steer at the helm. With Shift, softly.',
  arrows === 'walk'
    ? 'Arrows: walk, too. Settings can give them the view.'
    : 'Left and right arrow: turn the view. Up and down: nearer and farther.',
  'Q: set the view straight.',
  'Space: hold to cast, press at a bite, hold to reel.',
  'E: use what is in reach. With a fish on, pull on the beat.',
  'H: the second thing to do there, such as the helm.',
  'I bag, J book, Z quests, M chart, F people.',
  'Enter: chat. G: emotes, and 1 to 9 picks one. P: take a picture.',
  'R: next rod. B: send the bird out.',
  'Tab: from button to button, along the top as well. Enter presses one.',
  'In a window, arrows go from tab to tab and from thing to thing, and Escape shuts it.',
];

/** What the arrow keys stand for when they walk. */
export const ARROWS_WALK: Readonly<Record<string, string>> = {
  ArrowUp: 'KeyW',
  ArrowDown: 'KeyS',
  ArrowLeft: 'KeyA',
  ArrowRight: 'KeyD',
};
