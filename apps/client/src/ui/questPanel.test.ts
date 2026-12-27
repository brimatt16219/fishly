import {
  DAWDLER,
  GUIDE,
  LANTERN_DRIFT,
  QUESTS,
  RAFTMARKET,
  REQUESTS,
  TOWNSFOLK,
  type Townsperson,
} from '@fishly/content';
import { describe, expect, it } from 'vitest';
import {
  giverWords,
  goalWords,
  hadWords,
  nextLevel,
  noneWords,
  paysWords,
  roleWords,
  wantWords,
} from './QuestPanel';

const plain = (words: string): string => words.replaceAll('\u00a0', ' ');
const person = (id: string): Townsperson => {
  const found = [
    ...TOWNSFOLK.people,
    ...DAWDLER.people,
    ...RAFTMARKET.people,
    ...LANTERN_DRIFT.people,
  ].find((one) => one.id === id);
  if (!found) throw new Error(`No ${id}`);
  return found;
};

describe('what the quest book says', () => {
  it('says what somebody does and which island they stand on', () => {
    expect(roleWords(person('nell'))).toBe('Beachcomber on Lanternquay');
    expect(roleWords(person('tamsin'))).toBe("Sea trader on Pedlar's Stack");
    expect(giverWords(person('ilo'))).toBe('For Keeper Ilo, shrine keeper on Coral Steps');
  });

  it('can say where to find everybody it sends a player to', () => {
    const givers = QUESTS.map(({ giver }) => giver);
    const askers = REQUESTS.people.map((one) => one.person);
    for (const id of [...givers, ...askers]) expect(roleWords(person(id)), id).toContain(' on ');
  });

  it('never leaves a count alone on a line', () => {
    expect(goalWords('Bring Petra 6 Dock Sprats 2/6')).toBe('Bring Petra 6 Dock Sprats\u00a02/6');
    expect(goalWords('Tell Pip what you saw')).toBe('Tell Pip what you saw');
  });

  it('lists what is paid, and breaks a line only between two things', () => {
    const words = paysWords(['60 coins', '180 XP', 'Folded Fish bobber']);
    expect(plain(words)).toBe('Pays 60 coins, 180 XP, Folded Fish bobber');
    expect(words.split(' ')).toHaveLength(4);
  });

  it("says whether somebody wants a fish, and whether one of the player's will do", () => {
    expect(wantWords(0, undefined)).toBe('Wants a fish: go and ask which');
    expect(wantWords(3, undefined)).toBe('Would like one of these, fresh');
    expect(wantWords(3, 'Dock Sprat')).toBe('Your Dock Sprat will do');
  });

  it('counts what somebody has had, and says when bait comes too', () => {
    expect(plain(hadWords(0, 5))).toBe('Has had none yet. Gives bait at 5');
    expect(plain(hadWords(4, 5))).toBe('Has had 4. Gives bait at 5');
    expect(plain(hadWords(5, 5))).toBe('Has had 5. Gives bait at 10');
    expect(plain(hadWords(1203, 5))).toBe('Has had 1,203. Gives bait at 1,205');
  });

  it('sends a player to look for marks only once there are some up', () => {
    expect(noneWords(false, 3)).toBe(
      'Nothing under way. Look for people with a mark over their head.',
    );
    expect(noneWords(false, 0)).toBe('Nothing under way, and nobody needs a hand just now.');
    // The first catch comes first, whoever has something to ask.
    const guide = person(GUIDE.guide);
    expect(noneWords(true, 3)).toBe(`${guide.name} on the pier comes first.`);
    expect(noneWords(true, 0)).toBe(noneWords(true, 3));
  });

  it('finds the next level that opens a quest, leaving out those met', () => {
    const levels = QUESTS.flatMap(({ needs }) => needs?.level ?? []).sort((a, b) => a - b);
    expect(nextLevel(QUESTS, [], [])).toBe(levels[0]);
    const met = QUESTS.filter(({ needs }) => (needs?.level ?? 0) <= 4);
    expect(nextLevel(QUESTS, met, [])).toBe(5);
    expect(nextLevel(QUESTS, QUESTS, ['coral-steps'])).toBeUndefined();
  });

  it('promises no level for a quest that waits for something else too', () => {
    const [first] = QUESTS;
    if (!first) throw new Error('No quests');
    const later = { ...first, id: 'later', needs: { level: 3, quests: [first.id] } };
    expect(nextLevel([later], [], [])).toBeUndefined();
    const far = { ...first, id: 'far', needs: { level: 3, visited: 'coral-steps' } };
    expect(nextLevel([far], [], ['lanternquay'])).toBeUndefined();
    expect(nextLevel([far], [], ['lanternquay', 'coral-steps'])).toBe(3);
  });
});
