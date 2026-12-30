/**
 * What is drawn when something stands between the camera and the player. A trial, chosen by the
 * address: `?behind=round` is the clean round of `render/giveWay.ts`, as the game has had it,
 * `fade` has the whole house turn see-through, and `shape` has the player shine through it as
 * one flat shape.
 */
export type Behind = 'round' | 'fade' | 'shape';

export const BEHIND: Behind = (() => {
  const asked = new URLSearchParams(globalThis.location?.search ?? '').get('behind');
  return asked === 'fade' || asked === 'shape' ? asked : 'round';
})();
