/**
 * Tags no guild may have. Four letters are too short for the word filter,
 * which looks for whole words: these are the short forms people use for
 * insults, hate groups, sex, drugs and staff, written down by hand. It is a
 * server file, since the page has no business holding it.
 */
export const BARRED_TAGS: ReadonlySet<string> = new Set(
  `
  AH ANAL ANUS ARSE ASS BDSM BICH BJ BNP BOOB BTCH BUM BUTT CLIT CNT COCK COK COON CP CRAK
  CUM CUMS CUNT DAGO DIE DIK DIKE DICK DILF DOPE DYKE EDL FAG FAGS FAP FCK FEK FK FKU FU FUC
  FUCK FUK FUKU FUX GAS GIMP GOOK GTFO HEIL HH HIV HOE HOES HOMO HORE ISIS JAP JAPS JEW JEWS
  JIZZ KIKE KILL KKK KMS KNOB KOCK KUM KUNT KYS LSD METH MILF MOFO NAZI NIG NIGA NIGG NIGS NONC
  NSFW NUDE ORGY PAKI PEDO PEE PENI PERV PISS PIMP POON POOP PORN PRIK PUSS QAED RAPE RAPR
  RTRD SA SEX SEXY SHAG SHIT SHT SHYT SKAG SLAG SLT SLUT SMUT SPAZ SPIC SS STFU SUCK SUK TARD
  TIT TITS TITY TRAN TURD TWAT WANK WEED WHOR WOG WOP WP WTF XXX YID
  ADMN DEV DEVS GM GMS MOD MODS OWNR STAF STFF SYS
  `
    .trim()
    .split(/\s+/),
);
