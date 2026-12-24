import type { Content } from '@fishly/content/secret';
import {
  FINDINGS_RECORD,
  type Finding,
  findingsDue,
  findingWord,
  type HasFound,
  newQuest,
  type QuestRecord,
} from '@fishly/shared';

/**
 * What one player has had XP for finding: places, rods and pages. It is kept
 * as a quest without an end that pays each time its count grows, so that the
 * database itself refuses to pay for one twice (`setQuest`, `counted`).
 */
export class Findings {
  private readonly content: Content;
  private readonly paid: Set<string>;

  constructor(content: Content, saved?: readonly QuestRecord[]) {
    this.content = content;
    this.paid = new Set(saved?.find(({ quest }) => quest === FINDINGS_RECORD)?.found);
  }

  /** What they have found and had no XP for, which counts as paid from now on, and the record to save with it. */
  take(has: HasFound): { found: Finding[]; xp: number; record: QuestRecord } | undefined {
    const found = findingsDue(this.content, has, this.paid);
    if (found.length === 0) return undefined;
    for (const one of found) this.paid.add(findingWord(one));
    const all = [...this.paid];
    return {
      found,
      xp: found.reduce((sum, { xp }) => sum + xp, 0),
      record: { ...newQuest(FINDINGS_RECORD), count: all.length, found: all },
    };
  }
}
