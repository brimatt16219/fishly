import type { Hearsay, Stop } from './travellers.ts';
import type { AreaId } from './types.ts';

/**
 * Guests of the week (task 5.120.2): fish of one water that spend a week in another. Two are
 * away at a time, the same two for everybody, and when all have been the round begins again.
 * A guest is there beside what lives in the water anyway, as a traveller is, and at home it
 * bites as ever. Those who have seen it say where; what it is they leave to the hook.
 */
export interface Guest extends Stop {
  /** Its species, by id. */
  fish: string;
}

export interface GuestRules {
  /** How many are away in one week. */
  atOnce: number;
  /** In the order they go: the first two in the first week, and so on. */
  visits: readonly Guest[];
  heard: readonly Hearsay[];
}

const guest = (fish: string, area: AreaId, habitat: string, where: string): Guest => ({
  fish,
  area,
  habitat,
  where,
});

export const GUESTS: GuestRules = {
  atOnce: 2,
  visits: [
    guest('tessera-dragonet', 'mistmere-fen', 'sunken-green', 'over the sunken green in the Fen'),
    guest('frostbeard-cod', 'lanternquay', 'harbour', 'in the harbour of Lanternquay'),
    guest('rafter-catfish', 'coral-steps', 'lagoon', 'in the lagoon of Coral Steps'),
    guest('firedog', 'frostspire-reach', 'floe-water', 'among the floes of Frostspire'),
    guest('moonscale-gar', 'emberjaw-caldera', 'warm-shore', 'off the warm shore of Emberjaw'),
    guest('knockernose', 'open-sea', 'reef', 'over Brokenback Reef'),
    guest('sunspoke', 'lanternquay', 'rocks', 'by the rocks of Lanternquay'),
    guest('longhaul-tuna', 'coral-steps', 'drop-off', 'off the edge of Coral Steps'),
    guest('kippertie', 'mistmere-fen', 'candlereeds', 'in the reeds of the Fen'),
    guest('brass-gurnard', 'open-sea', 'channels', 'in the channels out at sea'),
    guest('left-ski', 'emberjaw-caldera', 'warm-shore', 'off the warm shore of Emberjaw'),
    guest('spindrift-flyer', 'lanternquay', 'harbour', 'in the harbour of Lanternquay'),
  ],
  heard: [
    {
      person: 'hattie',
      fish: 'guest-of-the-week',
      line: 'We have a guest. It is {where} until Sunday, and it brought its own towel.',
    },
    {
      person: 'maud',
      fish: 'guest-of-the-week',
      line: 'Somebody is staying {where} this week who does not live there. I say nothing.',
    },
    {
      person: 'dorrit',
      fish: 'guest-of-the-week',
      line: 'Have you seen who is {where}? Far from home, that one. Here for the week.',
    },
    {
      person: 'tamsin',
      fish: 'second-guest',
      line: 'There is a stranger {where}. It asks everybody when breakfast is.',
    },
    {
      person: 'wenke',
      fish: 'second-guest',
      line: 'A visitor, {where}, for the week. It keeps saying how we do things differently.',
    },
  ],
};

/** What the lines above call the two of a week: they name no species. */
export const GUEST_NAMES = ['guest-of-the-week', 'second-guest'] as const;
