import type { ChatLine, ChatProblem } from '@fishly/shared';
import { screenChat } from './filter.ts';

/** Messages a player may send in one window, and the window, in milliseconds. */
export const MOST_LINES = 4;
export const LINES_WINDOW_MS = 10_000;
/** The same message again within this long is refused. */
export const REPEAT_MS = 30_000;
/** How long a room keeps chat in memory, and the most lines it keeps. */
export const KEEP_MS = 5 * 60_000;
export const KEEP_LINES = 200;
/** Lines kept with a report: before the reported one, and after it. */
export const CONTEXT_BEFORE = 15;
export const CONTEXT_AFTER = 5;
/** Reports one player may make in an hour. */
export const MOST_REPORTS = 10;
const HOUR_MS = 60 * 60_000;

type Screened = { text: string } | { problem: ChatProblem };

/** Who is speaking: their id in the room, their saved player id if any, their name. */
export interface Speaker {
  id: string;
  playerId?: string;
  name: string;
}

/** A line as the room keeps it for a while: what was typed, and what was shown. */
export interface KeptLine {
  id: number;
  at: number;
  from: string;
  playerId?: string;
  name: string;
  said: string;
  shown: string;
}

/** What a report saves: the line, the lines around it, and who is reported. */
export interface ReportContext {
  line: KeptLine;
  around: KeptLine[];
}

/**
 * One room's chat: who may speak, what is shown, and the last few minutes,
 * kept in memory only so that a report can save the lines around it.
 */
export class ChatLog {
  private readonly now: () => number;
  private readonly lines: KeptLine[] = [];
  private nextId = 1;
  /** Per speaker (saved player id, or room id): when they last spoke, and what. */
  private readonly spoken = new Map<
    string,
    { times: number[]; last?: { text: string; at: number } }
  >();
  /** Per reporter: when they reported, and which lines. */
  private readonly reports = new Map<string, { times: number[]; lines: Set<number> }>();

  constructor(now: () => number) {
    this.now = now;
  }

  /** A message from a speaker: the line to send everyone, or why not. */
  say(speaker: Speaker, text: string): { line: ChatLine } | { problem: ChatProblem } {
    const screened = this.screen(speaker, text);
    if ('problem' in screened) return screened;
    const kept = this.keep(speaker, text, screened.text);
    return { line: { id: kept.id, from: kept.from, name: kept.name, text: kept.shown } };
  }

  /**
   * What is shown of a message, or why it is not said. Counts it: whatever a
   * player says, to the sea or to their guild, goes through the one of their room.
   */
  screen(speaker: Pick<Speaker, 'id' | 'playerId'>, text: string): Screened {
    const now = this.now();
    const key = speaker.playerId ?? speaker.id;
    const spoken = this.spoken.get(key) ?? { times: [] };
    spoken.times = spoken.times.filter((at) => now - at < LINES_WINDOW_MS);
    if (spoken.times.length >= MOST_LINES) return { problem: 'fast' };
    const same = text.toLowerCase();
    if (spoken.last && spoken.last.text === same && now - spoken.last.at < REPEAT_MS) {
      return { problem: 'repeated' };
    }
    const screened = screenChat(text);
    if ('problem' in screened) return screened;
    spoken.times.push(now);
    spoken.last = { text: same, at: now };
    this.spoken.set(key, spoken);
    return screened;
  }

  /** Keeps a line that was said, for as long as a report may ask for it. */
  keep(speaker: Speaker, text: string, shown: string): KeptLine {
    const now = this.now();
    const kept: KeptLine = {
      id: this.nextId++,
      at: now,
      from: speaker.id,
      name: speaker.name,
      said: text,
      shown,
      ...(speaker.playerId && { playerId: speaker.playerId }),
    };
    this.lines.push(kept);
    this.forgetOld(now);
    return kept;
  }

  /**
   * Whether a player may report a line, and if so the line and the lines
   * around it. Counts the report, with `may` where another log keeps the count.
   */
  report(
    reporterId: string,
    lineId: number,
    may = () => this.mayReport(reporterId),
  ): ReportContext | { problem: ChatProblem } {
    const now = this.now();
    this.forgetOld(now);
    const at = this.lines.findIndex((line) => line.id === lineId);
    const line = this.lines[at];
    if (!line?.playerId) return { problem: 'gone' };
    if (line.playerId === reporterId) return { problem: 'self' };
    if (this.reports.get(reporterId)?.lines.has(lineId)) return { problem: 'reported' };
    if (!may()) return { problem: 'reports' };
    const made = this.reports.get(reporterId) ?? { times: [], lines: new Set<number>() };
    made.lines.add(lineId);
    this.reports.set(reporterId, made);
    return {
      line,
      around: this.lines.slice(Math.max(0, at - CONTEXT_BEFORE), at + 1 + CONTEXT_AFTER),
    };
  }

  /** Counts a report of anything, if the player may make one more this hour. */
  mayReport(reporterId: string): boolean {
    const now = this.now();
    const made = this.reports.get(reporterId) ?? { times: [], lines: new Set<number>() };
    made.times = made.times.filter((time) => now - time < HOUR_MS);
    this.reports.set(reporterId, made);
    if (made.times.length >= MOST_REPORTS) return false;
    made.times.push(now);
    return true;
  }

  /** Lines older than the room keeps, or beyond how many it keeps, are forgotten. */
  private forgetOld(now: number): void {
    let drop = 0;
    while (
      drop < this.lines.length &&
      (this.lines.length - drop > KEEP_LINES || now - (this.lines[drop]?.at ?? now) > KEEP_MS)
    ) {
      drop++;
    }
    this.lines.splice(0, drop);
  }
}
