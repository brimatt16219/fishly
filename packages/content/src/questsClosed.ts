/**
 * What somebody says who has something to ask, of a player who has not come far enough for it.
 * Whoever has words of their own for that says those (`Quest.soon`).
 */
const LATER: readonly string[] = [
  'I have a thing to ask, and it bites. Come back at level {level}, when you bite harder.',
  'There is something, yes. But it wants somebody of level {level}, and I want you back in one piece.',
  'Not yet. You have the look for it, and not the elbows. Level {level}, I should say.',
  'I was about to ask you a favour, and then I saw your boots. Come back at level {level}.',
  'I will keep it warm for you until level {level}. It is not a thing that goes off.',
  'If I asked you now I should have to come along, and I have a bad knee. Level {level}, please.',
  'I have a job going. The last one who took it too early is fine, and will not discuss it. Level {level}.',
  'Come and see me at level {level}. I shall pretend I have only just thought of it.',
  'You are on my list. You are under level {level} on my list. That is a different page.',
  'It is a good job, and it can wait. So can I. I have a chair. Level {level}.',
  'Ask me again at level {level}. Until then I have nothing, and I am hiding it badly.',
  'I need somebody who has been wet more often than you have. Level {level} or so of wet.',
  'My mother said never to send anybody out under level {level}. She sent me, but that was different.',
  'There is a thing that wants doing. It has waited years. It will not mind you reaching level {level} first.',
];

/** The same words each time for the same quest, and others for the next. */
export function laterLine(quest: string, level: number): string {
  let sum = 0;
  for (let at = 0; at < quest.length; at++) sum = (sum * 31 + quest.charCodeAt(at)) % 9973;
  return (LATER[sum % LATER.length] as string).replace('{level}', String(level));
}

export const LATER_LINES: readonly string[] = LATER;
