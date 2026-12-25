/**
 * What is said at a level that opens nothing (task 5.106): a line each, in
 * turn, so that every level has something to it. None of them promises or
 * asks for anything.
 */
export const LEVEL_LINES: readonly string[] = [
  'A gull nods at you. You nod back. That is settled, then.',
  'Your boots have stopped asking where you are going.',
  'Somebody on the quay has started saying your name right.',
  'You tie a knot without looking. You look afterwards. It holds.',
  'The sea comes in a little nearer to see who it is.',
  'Somebody says you have the hands for it. They say it to the bucket.',
  'Your line lands where you meant it to. Nobody saw.',
  'You have an opinion about rope now.',
  'The tide goes out and, for once, tells you when.',
  'An old net is named after you. Not a good one. Still.',
  'You smell faintly of harbour. The cats approve.',
  'A fish you let go tells the others. They are divided.',
  'You can tell the time by the lamps, and the lamps by the time.',
  'Somebody keeps a stool for you. It wobbles. It is yours.',
  'You wave at a boat. It turns out to be a rock. It waves back.',
  'The weather asks what you think. You say it might clear.',
  'You are mentioned in a letter. Only in passing, but by name.',
  'Your bucket has a dent now. It looks better for it.',
  'You have been here long enough to say it used to be quieter.',
  'The lighthouse winks. It does that to everybody. Even so.',
  'A child asks you how deep it goes. You both look for a while.',
  'You put a pebble in your pocket and find three already there.',
  'Your shadow on the water has learnt to keep still.',
  'Someone has drawn you on the harbour wall. The hat is right.',
  'You catch yourself humming. The kettle joins in.',
  'Far out something large turns over in its sleep. Not today.',
  'You no longer count the steps down to the water.',
  'There is sand in everything you own. You have stopped minding.',
  'The post keeper asks after your rod before asking after you.',
  'You say "one more" and, just this once, mean it.',
  'A wave goes round you instead of over. Good manners.',
  'You remember where you left it. It was in your other hand.',
];

/** The line of a level. */
export const levelLine = (level: number): string =>
  LEVEL_LINES[((level % LEVEL_LINES.length) + LEVEL_LINES.length) % LEVEL_LINES.length] ?? '';
