import { isLinkToken } from '@fishly/shared';

/**
 * The link that brings a friend: `https://.../#friend=<token>`. It stands
 * behind the `#` so that no server on the way writes it in a log. The page
 * takes it out of its address at once and keeps it for this tab, over signing
 * in elsewhere and making a character, until the player is in a sea.
 */

const MARK = '#friend=';
/** Where the token waits, over the way to Google or Discord and back. */
const WAITS = 'fishly.friend';

export const linkAddress = (token: string, origin = window.location.origin): string =>
  `${origin}/${MARK}${token}`;

/** The token in the part of an address behind the `#`, if it is one of ours. */
export function tokenIn(hash: string): string | undefined {
  const token = hash.startsWith(MARK) ? hash.slice(MARK.length) : undefined;
  return isLinkToken(token) ? token : undefined;
}

/** Takes a link out of the address and keeps it. Says whether there was one. */
export function keepLink(): boolean {
  const token = tokenIn(window.location.hash);
  if (token === undefined) return false;
  window.sessionStorage.setItem(WAITS, token);
  window.history.replaceState(null, '', window.location.pathname + window.location.search);
  return true;
}

/** The link that waits, once: whoever takes it sends it to the room. */
export function takeLink(): string | undefined {
  const token = window.sessionStorage.getItem(WAITS) ?? undefined;
  window.sessionStorage.removeItem(WAITS);
  return isLinkToken(token) ? token : undefined;
}
