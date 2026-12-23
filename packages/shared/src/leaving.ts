/**
 * Leaving Fishly for good (task 5.39). An account is not deleted at once: for
 * some days its player can sign in and take it back, whether they thought
 * better of it or somebody else pressed the button.
 */

/** Days between asking and the end. No shorter than the days a backup is kept, see `docs/hosting.md`. */
export const LEAVE_DAYS = 7;

/** Whether what was typed is the player's name, whatever the capitals. */
export const isOwnName = (typed: string, name: string): boolean =>
  typed.trim().toLowerCase() === name.toLowerCase();
