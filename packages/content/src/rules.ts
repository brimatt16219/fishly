/**
 * The rules every player agrees to as they sign up, in plain words. They are
 * in Settings too. What follows on breaking one is the table under
 * "Enforcement" in the design bible: change both together.
 */
export const RULES = {
  title: 'The rules of Fishly',
  /** In one line, beside the button that shows them all. */
  short: 'Be kind, keep personal details to yourself, and play by your own hand.',
  lines: [
    'Be kind. No insults, no threats, nothing hurtful about who somebody is or where they come from.',
    'Keep your name, address, school, phone number and other accounts to yourself, and never ask others for theirs.',
    'Do not flood the chat, and do not sell or buy anything of the game for real money.',
    'Choose a name for yourself and your guild that anybody may read.',
    'Play by your own hand. No scripts, macros or other programs that fish for you. The help in Settings is always fine.',
    'If you find a mistake in the game that gives things away, send a note from Settings and leave it alone.',
    'When somebody breaks a rule, choose what they wrote, or their name, and press Report. A person reads every report.',
    'First comes a warning, then a pause from chat, then time out of the game, and in the end no more game. Cheating also costs whatever it brought.',
  ],
} as const;
