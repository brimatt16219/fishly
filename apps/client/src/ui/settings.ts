/**
 * What a player chooses on the Settings screen, kept in this browser. Quality
 * is kept on its own, as it was before the screen existed.
 */

/** Text size steps. Each step adds a screen point to every pixel of the font. */
export const TEXT_SIZES = [1, 2, 3] as const;
export type TextSize = (typeof TEXT_SIZES)[number];

/** Hold the button to reel, or press once to start reeling and again to stop. */
export const REELINGS = ['hold', 'toggle'] as const;
export type Reeling = (typeof REELINGS)[number];

/** What the arrow keys do: turn the view and bring it nearer, or walk as W, A, S and D do. */
export const ARROW_KEYS = ['view', 'walk'] as const;
export type ArrowKeys = (typeof ARROW_KEYS)[number];

/** Which thumb has the walking stick on a phone. The other has the buttons. */
export const STICK_SIDES = ['left', 'right'] as const;
export type StickSide = (typeof STICK_SIDES)[number];

/** What the camera does at the first landing on a place: fly over it, show it once, or neither. */
export const FIRST_LANDINGS = ['glide', 'still', 'name'] as const;
export type FirstLandingChoice = (typeof FIRST_LANDINGS)[number];

/** Which great fish that come by the player is told of: all in the sea, those nearby, or none. */
export const SIGHTINGS = ['all', 'near', 'none'] as const;
export type SightingChoice = (typeof SIGHTINGS)[number];

/** Where news of catches and events stands in the chat: between what people say, or on a tab of its own. */
export const CHAT_NEWS = ['talk', 'apart'] as const;
export type ChatNews = (typeof CHAT_NEWS)[number];

/** How much of the light and sparks about other players is drawn. */
export const OTHERS_SPARKS = ['all', 'few', 'none'] as const;
export type OthersSparks = (typeof OTHERS_SPARKS)[number];

/** How much falls and blows over the picture: rain, snow, leaves and petals. */
export const AIRS = ['all', 'few', 'none'] as const;
export type Air = (typeof AIRS)[number];

/** How other players' fireworks and toys are drawn: as they are, few and dark, or not at all. */
export const OTHERS_FIREWORKS = ['all', 'dim', 'none'] as const;
export type OthersFireworks = (typeof OTHERS_FIREWORKS)[number];

/** How the small map lies: it turns with the view, or north is always up, or there is none. */
export const MINIMAPS = ['turns', 'north', 'none'] as const;
export type MinimapChoice = (typeof MINIMAPS)[number];

/** The volume channels, each from 0 (silent) to `VOLUME_TOP`. */
export const VOLUMES = ['master', 'effects', 'ambience', 'others'] as const;
export type VolumeName = (typeof VOLUMES)[number];
export const VOLUME_TOP = 10;

export interface Settings {
  textSize: TextSize;
  reeling: Reeling;
  arrows: ArrowKeys;
  stick: StickSide;
  /** What sounds tell stands on the picture in words (`access/Captions.ts`). */
  captions: boolean;
  /**
   * Nothing flashes or shakes: no flash, no jolt and no lightning over the picture, auras
   * that go slowly, and a bite mark that stays lit. It began with that mark, hence its name.
   */
  lessFlashing: boolean;
  /** At the helm the picture shows more of the sea. */
  wideHelm: boolean;
  firstLanding: FirstLandingChoice;
  sightings: SightingChoice;
  chatNews: ChatNews;
  minimap: MinimapChoice;
  /** The reel bar is dressed as the rod in hand dresses it, and not plain. */
  rodBar: boolean;
  /** Volumes in whole steps. */
  master: number;
  effects: number;
  ambience: number;
  /** How loud other players' fishing and antics are. */
  others: number;
  /** The lights and sparks about other players. */
  sparks: OthersSparks;
  /** Rain, snow, leaves and petals over the picture. The weather itself is the room's. */
  air: Air;
  fireworks: OthersFireworks;
}

export const DEFAULT_SETTINGS: Readonly<Settings> = {
  textSize: 1,
  reeling: 'hold',
  arrows: 'view',
  stick: 'left',
  captions: false,
  lessFlashing: false,
  wideHelm: true,
  firstLanding: 'glide',
  sightings: 'all',
  chatNews: 'talk',
  minimap: 'turns',
  rodBar: true,
  master: 8,
  effects: 10,
  ambience: 8,
  others: 10,
  sparks: 'all',
  air: 'all',
  fireworks: 'all',
};

function volumeOf(found: unknown, fallback: number): number {
  return typeof found === 'number' && Number.isInteger(found) && found >= 0 && found <= VOLUME_TOP
    ? found
    : fallback;
}

/** The browser storage key. */
export const SETTINGS_STORE = 'fishly.settings';

/**
 * Reads what was stored. Anything missing, unknown or damaged falls back to
 * the default, one setting at a time, so a bad value never stops the game.
 * `wantsLessMotion` is what the browser was told by whoever uses it: it holds
 * until they have chosen here.
 */
export function readSettings(stored: string | null, wantsLessMotion = false): Settings {
  let found: Record<string, unknown> = {};
  try {
    const parsed: unknown = stored ? JSON.parse(stored) : {};
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      found = parsed as Record<string, unknown>;
    }
  } catch {
    // Damaged: every setting takes its default.
  }
  const textSize = TEXT_SIZES.find((size) => size === found.textSize);
  const firstLanding = FIRST_LANDINGS.find((way) => way === found.firstLanding);
  const sightings = SIGHTINGS.find((choice) => choice === found.sightings);
  const reeling = REELINGS.find((way) => way === found.reeling);
  return {
    textSize: textSize ?? DEFAULT_SETTINGS.textSize,
    reeling: reeling ?? DEFAULT_SETTINGS.reeling,
    arrows: ARROW_KEYS.find((way) => way === found.arrows) ?? DEFAULT_SETTINGS.arrows,
    stick: STICK_SIDES.find((side) => side === found.stick) ?? DEFAULT_SETTINGS.stick,
    captions: typeof found.captions === 'boolean' ? found.captions : DEFAULT_SETTINGS.captions,
    lessFlashing:
      typeof found.lessFlashing === 'boolean'
        ? found.lessFlashing
        : wantsLessMotion || DEFAULT_SETTINGS.lessFlashing,
    wideHelm: typeof found.wideHelm === 'boolean' ? found.wideHelm : DEFAULT_SETTINGS.wideHelm,
    firstLanding: firstLanding ?? DEFAULT_SETTINGS.firstLanding,
    sightings: sightings ?? DEFAULT_SETTINGS.sightings,
    chatNews: CHAT_NEWS.find((way) => way === found.chatNews) ?? DEFAULT_SETTINGS.chatNews,
    minimap: MINIMAPS.find((way) => way === found.minimap) ?? DEFAULT_SETTINGS.minimap,
    rodBar: typeof found.rodBar === 'boolean' ? found.rodBar : DEFAULT_SETTINGS.rodBar,
    master: volumeOf(found.master, DEFAULT_SETTINGS.master),
    effects: volumeOf(found.effects, DEFAULT_SETTINGS.effects),
    ambience: volumeOf(found.ambience, DEFAULT_SETTINGS.ambience),
    others: volumeOf(found.others, DEFAULT_SETTINGS.others),
    sparks: OTHERS_SPARKS.find((much) => much === found.sparks) ?? DEFAULT_SETTINGS.sparks,
    air: AIRS.find((much) => much === found.air) ?? DEFAULT_SETTINGS.air,
    fireworks:
      OTHERS_FIREWORKS.find((much) => much === found.fireworks) ?? DEFAULT_SETTINGS.fireworks,
  };
}

export function settingsText(settings: Settings): string {
  return JSON.stringify(settings);
}
