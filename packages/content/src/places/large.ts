import { BURNISHAW } from './burnishaw/index.ts';
import { SUNKEN_CHOIR } from './choir/index.ts';
import { CROOKGABLE } from './crookgable/index.ts';
import { DUSKQUILL } from './duskquill/index.ts';
import { FROSTSPIRE_REACH } from './frostspireReach/index.ts';
import { GLOWERING } from './glowering/index.ts';
import { GODSDEEP_TOWN } from './godsdeep/index.ts';
import { GRACEFALL } from './gracefall/index.ts';
import { HIGHLORN } from './highlorn/index.ts';
import { HOLLOWKEEL } from './hollowkeel/index.ts';
import { makeKitGround } from './kitGround.ts';
import { LASHINGS } from './lashings/index.ts';
import { LONGWHILE } from './longwhile/index.ts';
import { NODAWAY } from './nodaway/index.ts';
import { OLD_DAYLIGHT_PLACE } from './oldDaylight/index.ts';
import { OWLIGHT } from './owlight/index.ts';
import { makeProvingGround } from './provingGround.ts';
import { ROSEWATER } from './rosewater/index.ts';
import { SIMMERDOWN } from './simmerdown/index.ts';
import { STORMCROWN } from './stormcrown/index.ts';
import { SWELTER_PLACE } from './swelter/index.ts';
import { THUNDERHEARTH } from './thunderhearth/index.ts';
import type { LargePlaceData } from './types.ts';

declare global {
  /** Set before the game data is read, in development alone: the test place is in the sea. */
  var __FISHLY_PROVING__: boolean | undefined;
}

/**
 * The places that are too large to be drawn whole, one file each or a file to
 * each part (`packages/content/README.md`, "Adding a large place"). As with
 * the small ones, a place is in the game once it is in this list.
 *
 * The proving ground is no place of the game: it is what large places are
 * tried and measured on, and only somebody who starts the game with
 * `FISHLY_PROVING=1` ever meets it. So is the kit ground, where the kits of
 * models are looked at. A build for players leaves out all of both.
 */
export const LARGE_PLACES: readonly LargePlaceData[] = [
  HOLLOWKEEL,
  CROOKGABLE,
  OWLIGHT,
  ROSEWATER,
  BURNISHAW,
  HIGHLORN,
  GRACEFALL,
  LONGWHILE,
  THUNDERHEARTH,
  GLOWERING,
  DUSKQUILL,
  NODAWAY,
  FROSTSPIRE_REACH,
  SWELTER_PLACE,
  LASHINGS,
  STORMCROWN,
  SUNKEN_CHOIR,
  GODSDEEP_TOWN,
  OLD_DAYLIGHT_PLACE,
  SIMMERDOWN,
  ...(globalThis.__FISHLY_PROVING__ ? [makeProvingGround(), makeKitGround()] : []),
];
