import type { Random } from '../random.ts';
import type { BotSkill } from './bot.ts';
import { isSung, type SongNote, type SongSetup } from './song.ts';

/** How far off a stand-in presses at the most, beside the steps by which it sees things late. */
const SPREAD = 0.55;
/** How often it lets a note go by, beside how often it does not notice a mark. */
const SLIPS = 0.3;
/** How often one that minds nothing presses at an echo, and one that does. */
const FOOLED = { heedless: 1, heeding: 0.15 };
/** Steps for which it strikes a short note. */
const STRIKES = 5;
/** Steps before a note at which it makes up its mind. */
const READS = 24;

/** How a stand-in sings: each note a little early or late, and now and then not at all. */
export class BotVoice {
  private readonly skill: BotSkill;
  private readonly random: Random;
  private read = 0;
  private presses: { from: number; until: number }[] = [];

  constructor(skill: BotSkill, random: Random) {
    this.skill = skill;
    this.random = random;
  }

  /** Whether it has the button down at a step. */
  holds(step: number, notes: readonly SongNote[], setup: SongSetup): boolean {
    for (const note of notes) {
      if (note.at <= this.read || note.at > step + READS) continue;
      this.read = note.at;
      if (isSung(note, setup)) this.plan(note);
    }
    this.presses = this.presses.filter(({ until }) => until > step);
    return this.presses.some(({ from }) => step >= from);
  }

  private off(): number {
    return Math.round((this.random() + this.random() - 1) * this.skill.reaction * SPREAD);
  }

  private plan({ at, until, echo }: SongNote): void {
    const { misses, heeds } = this.skill;
    if (echo) {
      if (this.random() >= misses * (heeds ? FOOLED.heeding : FOOLED.heedless)) return;
    } else if (this.random() < misses * SLIPS) return;
    const from = at + this.off();
    this.presses.push({
      from,
      until: Math.max(from + STRIKES, until > at ? until + this.off() : 0),
    });
  }
}
