import type { Device } from '@fishly/shared';
import type { Database } from './database.ts';
import { notes } from './schema.ts';

/** A note as it is kept. There is no place in it for who wrote it, on purpose. */
export interface NewNote {
  text: string;
  place: string;
  x: number;
  z: number;
  level: number;
  device: Device;
}

export async function keepNote(db: Database, note: NewNote): Promise<void> {
  await db.insert(notes).values(note);
}
