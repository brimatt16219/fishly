import { FAVOURS } from './favours.ts';
import { JOB_TAGS } from './jobTags.ts';
import type { JobRules } from './postTypes.ts';

/**
 * The boards of jobs, one in each large town (task 5.118.1). Eight tags hang on
 * a board each day of the real world (UTC), the same for everybody, drawn from
 * its town's list. A player may have five in hand for as long as they like, and
 * any board pays. Beside them, three favours a day from people one knows.
 */
export const JOBS: JobRules = {
  level: 3,
  hang: 8,
  plain: 5,
  hands: 5,
  // Fishing for a job brings its fish as well, so such a job pays only what is on top.
  pays: { beside: 0.15, instead: 1.15 },
  parcel: { minutes: 1.5, speed: 7 },
  favours: { aDay: 3, wait: 9, known: 3 },
  tags: JOB_TAGS,
  asked: FAVOURS,
};
