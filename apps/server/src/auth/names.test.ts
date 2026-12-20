import { describe, expect, it } from 'vitest';
import { ageOn, checkName, NAME_CHANGE_DAYS, nextNameChange } from './names.ts';

describe('a display name', () => {
  it('is 3 to 16 letters, numbers or underscores', () => {
    expect(checkName('Tide_Runner')).toBeUndefined();
    expect(checkName('abc')).toBeUndefined();
    expect(checkName('a'.repeat(16))).toBeUndefined();
    expect(checkName('ab')).toBe('length');
    expect(checkName('a'.repeat(17))).toBe('length');
    expect(checkName('Tide Runner')).toBe('characters');
    expect(checkName('Tidé')).toBe('characters');
    expect(checkName('<b>hi</b>')).toBe('characters');
  });

  it('passes the word filter, also when the word is disguised or split', () => {
    for (const name of ['b1tch', 'fuck3r', 'Dick_Fisher', 'sh_it_head']) {
      expect(checkName(name), name).toBe('rude');
    }
    for (const name of ['Bass_Hunter', 'Scunthorpe', 'Cocktail', 'Assassin']) {
      expect(checkName(name), name).toBeUndefined();
    }
  });

  it('may not pass for staff or the game', () => {
    for (const name of ['FishlyFan', 'Admin_Bob', 'mod_e_rator', 'TheStaff']) {
      expect(checkName(name), name).toBe('reserved');
    }
  });
});

describe('changing a name', () => {
  it('is free the first time, then waits', () => {
    expect(nextNameChange(null)).toBeUndefined();
    const changed = new Date('2027-03-01T12:00:00Z');
    const next = nextNameChange(changed);
    expect(next?.getTime()).toBe(changed.getTime() + NAME_CHANGE_DAYS * 24 * 60 * 60 * 1000);
  });
});

describe('age', () => {
  it('counts whole years, turning on the birthday', () => {
    expect(ageOn('2014-06-15', '2027-06-14')).toBe(12);
    expect(ageOn('2014-06-15', '2027-06-15')).toBe(13);
    expect(ageOn('2000-01-01', '2027-12-31')).toBe(27);
  });

  it('handles a birthday on the 29th of February', () => {
    expect(ageOn('2012-02-29', '2025-02-28')).toBe(12);
    expect(ageOn('2012-02-29', '2025-03-01')).toBe(13);
  });

  it('refuses a date that is not a real one, is too old, or has not come yet', () => {
    for (const date of ['2001-02-30', '2001-13-01', '01-02-2001', '', '1850-01-01', '2030-01-01']) {
      expect(ageOn(date, '2027-01-01'), date).toBeUndefined();
    }
  });
});
