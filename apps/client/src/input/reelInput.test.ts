import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS, readSettings, settingsText } from '../ui/settings';
import { ReelInput } from './reelInput';

describe('reel input', () => {
  it('passes the button straight through when holding to reel', () => {
    const input = new ReelInput();
    expect(input.update(true, false, false, 'hold')).toBe(true);
    expect(input.update(true, false, true, 'hold')).toBe(true);
    expect(input.update(false, false, true, 'hold')).toBe(false);
  });

  it('starts and stops reeling on each press with toggle reeling', () => {
    const input = new ReelInput();
    // Cast and bite work as before.
    expect(input.update(true, false, false, 'toggle')).toBe(true);
    expect(input.update(false, false, false, 'toggle')).toBe(false);
    // The press at the bite hooks the fish; it is still down as the fight starts.
    expect(input.update(true, false, false, 'toggle')).toBe(true);
    expect(input.update(true, false, true, 'toggle')).toBe(false);
    expect(input.update(false, false, true, 'toggle')).toBe(false);
    // A press starts reeling, and letting go keeps it going.
    expect(input.update(true, false, true, 'toggle')).toBe(true);
    expect(input.update(false, false, true, 'toggle')).toBe(true);
    // The next press stops it, and so does a quick tap after that starts it again.
    expect(input.update(true, false, true, 'toggle')).toBe(false);
    expect(input.update(false, false, true, 'toggle')).toBe(false);
    expect(input.update(false, true, true, 'toggle')).toBe(true);
    // The fight ends: back to the button as it is.
    expect(input.update(false, false, false, 'toggle')).toBe(false);
  });
});

describe('settings', () => {
  it('reads back what was stored', () => {
    const chosen = {
      textSize: 3,
      reeling: 'toggle',
      lessFlashing: true,
      wideHelm: false,
      firstLanding: 'still',
      sightings: 'near',
      rodBar: false,
      arrows: 'walk',
      stick: 'right',
      captions: true,
      master: 0,
      effects: 4,
      ambience: 10,
      others: 10,
      sparks: 'all',
      fireworks: 'all',
      air: 'few',
      chatNews: 'apart',
      minimap: 'north',
    } as const;
    expect(readSettings(settingsText(chosen))).toEqual(chosen);
  });

  it('falls back to the default for anything missing, unknown or damaged', () => {
    expect(readSettings(null)).toEqual(DEFAULT_SETTINGS);
    expect(readSettings('not json')).toEqual(DEFAULT_SETTINGS);
    expect(readSettings('[1,2]')).toEqual(DEFAULT_SETTINGS);
    expect(
      readSettings(
        '{"textSize":9,"reeling":"toggle","lessFlashing":"yes","wideHelm":1,"firstLanding":"spin"}',
      ),
    ).toEqual({
      ...DEFAULT_SETTINGS,
      reeling: 'toggle',
    });
  });

  it('goes by what the browser says of motion until the player has chosen', () => {
    expect(readSettings(null, true).lessFlashing).toBe(true);
    expect(readSettings('{"textSize":2}', true).lessFlashing).toBe(true);
    expect(readSettings('{"lessFlashing":false}', true).lessFlashing).toBe(false);
    expect(readSettings('{"lessFlashing":true}', false).lessFlashing).toBe(true);
  });

  it('keeps each volume to a whole step from 0 to 10', () => {
    const read = readSettings('{"master":11,"effects":2.5,"ambience":-1}');
    expect(read.master).toBe(DEFAULT_SETTINGS.master);
    expect(read.effects).toBe(DEFAULT_SETTINGS.effects);
    expect(read.ambience).toBe(DEFAULT_SETTINGS.ambience);
    expect(readSettings('{"master":0}').master).toBe(0);
  });
});
