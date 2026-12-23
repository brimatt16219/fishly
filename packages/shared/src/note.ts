/**
 * Notes to the owner, from the button in Settings: a few lines, sent with
 * where the player stood, their level and the kind of device. The room adds
 * the place and the level; nobody's name goes with it.
 */

/** The most characters in a note. */
export const NOTE_LONGEST = 600;
export const DEVICES = ['phone', 'tablet', 'computer'] as const;
export type Device = (typeof DEVICES)[number];

export type NoteRequest = { type: 'note'; text: string; device: Device };

/** `many`: too many in an hour. `failed`: it could not be kept, and may be sent again. */
export type NoteMessage = { type: 'kept' } | { type: 'refused'; problem: 'many' | 'failed' };

/** Everything unseen but the end of a line. */
const UNSEEN = /[^\P{C}\n]/gu;

/** A note as it is kept: no unseen characters, no more than one empty line together, trimmed. */
export function cleanNote(text: string): string {
  return text
    .replace(/\r\n?/g, '\n')
    .replace(/\t/g, ' ')
    .replace(UNSEEN, '')
    .replace(/ {2,}/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function readNoteRequest(value: unknown): NoteRequest | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const { type, text, device } = value as Record<string, unknown>;
  if (type !== 'note' || typeof text !== 'string' || text.length > NOTE_LONGEST * 4) return;
  if (!DEVICES.includes(device as Device)) return undefined;
  const clean = cleanNote(text);
  if (!clean || [...clean].length > NOTE_LONGEST) return undefined;
  return { type, text: clean, device: device as Device };
}
