import { keyName } from '../input/bindings';
import type { ArrowKeys } from '../ui/settings';

/** What the keys do, with the chosen ones named, under the list that Settings opens. */
export const keyWords = (arrows: ArrowKeys): string[] => [
  `${keyName('KeyW')} ${keyName('KeyA')} ${keyName('KeyS')} ${keyName('KeyD')} walk, or steer at the helm. With Shift, softly.`,
  arrows === 'walk'
    ? 'Arrows: walk, too. Settings can give them the view.'
    : 'Left and right arrow: turn the view. Up and down: nearer and farther.',
  `${keyName('Space')}: hold to cast, press at a bite, hold to reel.`,
  `${keyName('KeyE')}: with a fish on, pull on the beat.`,
  'Enter: chat. With emotes open, 1 to 9 picks one.',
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
