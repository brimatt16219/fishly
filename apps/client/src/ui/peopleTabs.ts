import type { GuildRank } from '@fishly/content';
import type { TabLook } from './GameWindow';

/** The parts of a player's guild, each a tab of People. */
export type GuildTab = 'home' | 'members' | 'news' | 'run';
/** `join` stands in place of those for whoever is in no guild. */
export type PeopleTab = 'here' | 'friends' | 'join' | GuildTab;

export interface PeopleState {
  /** The player's rank in a guild, or nothing without one. */
  rank: GuildRank | undefined;
  /** Friends who ask, players who ask to join the guild, and whether the guild has something to give. */
  friendAsks: number;
  guildAsks: number;
  gifts: boolean;
}

/**
 * The tabs of People, the same in its two panels, so that one row of pictures
 * leads through friends and the guild alike.
 */
export function peopleTabs({
  rank,
  friendAsks,
  guildAsks,
  gifts,
}: PeopleState): TabLook<PeopleTab>[] {
  const isOfficer = rank !== undefined && rank !== 'member';
  return [
    { id: 'here', name: 'Here', picture: 'here' },
    { id: 'friends', name: 'Friends', picture: 'friends', waiting: friendAsks },
    ...(rank === undefined
      ? ([{ id: 'join', name: 'Guilds', picture: 'guild', waiting: guildAsks }] as const)
      : ([
          { id: 'home', name: 'Guild', picture: 'guild', waiting: gifts },
          { id: 'members', name: 'Members', picture: 'members' },
          { id: 'news', name: 'Guild news', picture: 'news' },
          ...(isOfficer
            ? ([{ id: 'run', name: 'Run the guild', picture: 'run', waiting: guildAsks }] as const)
            : []),
        ] as const)),
  ];
}
