import type { StuckMessage, StuckProblem } from '@fishly/shared';

const WHY: Readonly<Record<Exclude<StuckProblem, 'wait'>, string>> = {
  fishing: 'Not with a fish on the line.',
  trading: 'Finish your trade first.',
  fight: 'Not out of a fight.',
  aboard: 'Not from a boat. Sail to a dock, or go ashore.',
  away: 'Not from in here. It will let you out by itself.',
  shut: 'No door is open from here.',
};

export function stuckWords(message: Extract<StuckMessage, { type: 'refused' }>): string {
  if (message.problem !== 'wait') return WHY[message.problem];
  const seconds = message.seconds ?? 0;
  const [much, unit] = seconds > 90 ? [Math.ceil(seconds / 60), 'minutes'] : [seconds, 'seconds'];
  return `You may use this again in ${much} ${unit}.`;
}
