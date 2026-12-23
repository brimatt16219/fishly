import { ChatLog, type KeptLine } from '../chat/ChatLog.ts';
import type { GuildLineSaid, GuildNudge, Social } from './Social.ts';

interface Talk {
  log: ChatLog;
  /** What each room here does with a line, and with any other word of the guild. */
  hearers: Set<(nudge: GuildNudge, line?: KeptLine) => void>;
  deaf: () => void;
}

/**
 * Guild chat, as this server keeps it: the last few minutes of each guild that
 * has a member here, in memory only, so that a report has the lines round the
 * one it is about whichever sea they were said in. Every room with a member
 * listens through this, so that a line is kept once however many there are.
 */
const talks = new Map<string, Talk>();

/** Hears everything of a guild from now on. Call what it gives back when the last member leaves the room. */
export function hearGuild(
  social: Social,
  guildId: string,
  run: (nudge: GuildNudge, line?: KeptLine) => void,
): () => void {
  let talk = talks.get(guildId);
  if (!talk) {
    const made: Talk = { log: new ChatLog(() => Date.now()), hearers: new Set(), deaf: () => {} };
    made.deaf = social.hearGuild(guildId, (nudge) => {
      const line = nudge.kind === 'line' ? keep(made.log, nudge) : undefined;
      for (const hearer of [...made.hearers]) hearer(nudge, line);
    });
    talks.set(guildId, made);
    talk = made;
  }
  const { hearers } = talk;
  hearers.add(run);
  return () => {
    hearers.delete(run);
    if (hearers.size > 0) return;
    talks.get(guildId)?.deaf();
    talks.delete(guildId);
  };
}

/** The last minutes of a guild's chat, while anybody of it is on this server. */
export const guildLog = (guildId: string): ChatLog | undefined => talks.get(guildId)?.log;

const keep = (log: ChatLog, { playerId, name, said, text }: GuildLineSaid): KeptLine =>
  log.keep({ id: playerId, playerId, name }, said, text);
