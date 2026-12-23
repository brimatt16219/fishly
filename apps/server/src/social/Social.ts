/** The part of Colyseus's `presence` used here. In one process it is a list in memory; in many, Redis. */
export interface Notes {
  setex(key: string, value: string, seconds: number): unknown;
  get(key: string): unknown;
  del(key: string): unknown;
  subscribe(topic: string, run: (told: never) => void): unknown;
  unsubscribe(topic: string, run: (told: never) => void): unknown;
  publish(topic: string, told: unknown): unknown;
}

/** Something for one player, whichever room has them. It only says what to read again. */
export type Nudge =
  /** The list of friends or of asks changed; or which guild they are in, or who invites them to one. */
  | { kind: 'friends' | 'guild' }
  /** The owner has said something of them, or undone it (`Words`). `away`: their page must make room for a moment. */
  | { kind: 'words' | 'away' }
  /** Fish of theirs, by their ids, came back from a guild's hall into their bag. */
  | { kind: 'fish'; ids: string[] };

/** A line of guild chat on its way to every room with a member. `not`: members the speaker has blocked. */
export interface GuildLineSaid {
  kind: 'line';
  playerId: string;
  name: string;
  said: string;
  text: string;
  not: string[];
}

/** Something for a whole guild: read it again, or its hall, or a line of chat. */
export type GuildNudge = { kind: 'changed' } | { kind: 'hall' } | GuildLineSaid;

/** Seconds a note of where somebody plays lasts, and how often a room writes it again. */
export const NOTE_SECONDS = 90;
export const RENEW_SECONDS = 30;

/** What rooms tell each other, in this process or another. Nothing here is kept: the database holds the truth. */
export class Social {
  private readonly notes: Notes;
  constructor(notes: Notes) {
    this.notes = notes;
  }

  /** Says which room has a player. Called when they sit down, and every half minute while they stay. */
  async here(playerId: string, roomId: string): Promise<void> {
    await this.notes.setex(`where:${playerId}`, roomId, NOTE_SECONDS);
  }

  /** They left. If another room has them by now, its note stays. */
  async gone(playerId: string, roomId: string): Promise<void> {
    if ((await this.where(playerId)) === roomId) await this.notes.del(`where:${playerId}`);
  }

  /** The room that has a player, or nothing for one who is not playing. */
  async where(playerId: string): Promise<string | undefined> {
    const room = await this.notes.get(`where:${playerId}`);
    return typeof room === 'string' && room !== '' ? room : undefined;
  }

  tell(playerId: string, nudge: Nudge): void {
    this.notes.publish(`p:${playerId}`, nudge);
  }

  /** Listens for a player of this room. Call what it gives back when they leave. */
  hear(playerId: string, run: (nudge: Nudge) => void): () => void {
    return this.listen(`p:${playerId}`, run);
  }

  tellGuild(guildId: string, nudge: GuildNudge): void {
    this.notes.publish(`g:${guildId}`, nudge);
  }

  hearGuild(guildId: string, run: (nudge: GuildNudge) => void): () => void {
    return this.listen(`g:${guildId}`, run);
  }

  private listen<T>(topic: string, run: (told: T) => void): () => void {
    const hear = run as (told: never) => void;
    this.notes.subscribe(topic, hear);
    // Always with the function: without it, everybody's in this process would stop.
    return () => void this.notes.unsubscribe(topic, hear);
  }
}
