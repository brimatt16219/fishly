import {
  ALTAR,
  AQUARIUM,
  ARCHES,
  AREAS,
  type AreaId,
  ASIDE,
  BAGS,
  BAITS,
  BELL,
  BENCH,
  BIRD,
  BOAT_AURAS,
  BOAT_DOCKS,
  BOATS,
  BOBBERS,
  BOOK,
  BOSSES,
  BREATH,
  CANDLE_LEDGE,
  CANDLEMOUTH_RULES,
  CAST_RULES,
  CAVES,
  type CarrierRules,
  CHARMS,
  CHOIR,
  type CharacterLook,
  CLOTHES,
  COMFORTS,
  CREW_RULES,
  CRUST,
  CUPS,
  DAILY,
  DANGLES,
  DAWDLER,
  DAYLIGHT,
  DRAUGHTS,
  DREAMS,
  DUSKQUILL_RULES,
  FESTIVALS,
  FISH,
  type FishSpecies,
  FLIGHT_ROOMS,
  FLOTSAM,
  FROST,
  type GearEffect,
  GIVEN_UP,
  GLASS_POOL,
  GLIDER_STYLES,
  GLOWERING_RULES,
  GODSDEEP,
  GOOD_NIGHTS,
  GUESTS,
  GUIDE,
  GUILDS,
  type GuideLook,
  HALF_PINT,
  HANDS,
  HARBOUR,
  HAZARDS,
  HIDDEN_PLACES,
  HOLD_RULES,
  HOMES,
  handActOf,
  ISLAND_PATHS,
  ISLES,
  inRoom,
  isShowy,
  JAR,
  KITE,
  LAMP_ROUND,
  LANTERN_DRIFT,
  LATE,
  LEDGE_RULES,
  LEVELS,
  LINES,
  LONG_BEAM_QUEST,
  LONG_WAY_DOWN,
  LONGWHILE_RULES,
  LOOKS,
  MARKET,
  MASTER_LINES,
  type MarketWare,
  type MistRules,
  NAMELESS_CARDS,
  NOTICES,
  NUISANCE,
  OPENING,
  ORROWEN,
  OVERLOCK_RULES,
  PARROT,
  PASSAGES,
  PASSERS,
  PAST_FOLK,
  PETS,
  type Place,
  PUNTS,
  PUZZLES,
  pageOf,
  placeNamed,
  QUAY_SPAWN,
  QUESTS,
  type QuestSight,
  type QuestSpot,
  RAFTMARKET,
  RARE_WEATHERS,
  RECIPES,
  REQUESTS,
  type Recipe,
  ROD_AURAS,
  ROD_GLOWS,
  RODS,
  ROOM_BELOW,
  ROOT_WINDOW,
  type RodShop,
  SEA,
  SEA_ANIMALS,
  SEA_MAP,
  type Season,
  SHELTER,
  SHOPS,
  SHRINE,
  SLEEPER,
  SOCIAL,
  SPELLS,
  SPYGLASS,
  STORM,
  SUPPER_TALK,
  SWALLOW,
  THAW,
  THUNDERHEARTH_RULES,
  TITLES,
  TOGETHER,
  TOWNS,
  TOWNSFOLK,
  type Townsperson,
  TRAPS,
  TRAVELS,
  UNPAID_BILL,
  VARIANTS,
  WARES,
  type WareStand,
  WEATHER,
  WEATHERS,
  WEEK,
  type Weather,
  WINCHES,
  WORLD_RULES,
} from '@fishly/content';
import {
  BLUFF,
  BLUFF_CLOUD,
  BURNISHAW_AT,
  BURNISHAW_LEVEL,
  COGS,
  ENGINE_HALL,
  FLATS,
  HIGHLORN_AT,
  HIGHLORN_SHAPE,
  JETS,
  KITEHOOK_AT,
  LONGWHILE_CLOCKS,
  LONGWHILE_LEVEL,
  NODAWAY_SPOTS,
  NODAWAY_STARS,
  STACKS,
  STRINGS,
  VALVE,
} from '@fishly/content/lanternquay';
import {
  abroad,
  anvilNext,
  ashoreFrom,
  BEGINS,
  type BirdView,
  BOARD_REACH,
  type BoardsRequest,
  type BoatProblem,
  bossDeeds,
  byTheWater,
  type CaughtFish,
  calmOf,
  carriedOn,
  castLanding,
  castRulesWith,
  comesNow,
  crustWater,
  type Deeds,
  deckDistance,
  dresserNear,
  earnProgress,
  type Findings,
  type FindsMessage,
  type FishVariant,
  finishesBook,
  fishName,
  freeHooks,
  GUIDE_FINISHED,
  gildedRods,
  goalLine,
  guestsAbroad,
  guideStep,
  HALL_AT,
  type HallMessage,
  HOLD_AT,
  hasOil,
  hasReached,
  hasSecond,
  heaviestForStone,
  heldWays,
  huntDeeds,
  inside,
  insideOf,
  isDry,
  isEarned,
  isIndoors,
  isNews,
  isQuick,
  isSpecial,
  isSunk,
  isTaught,
  isWornOpenly,
  LINE_DARK_SECONDS,
  type LookAnswer,
  lampHolds,
  ledgesHold,
  mayCastInto,
  mistAt,
  mistKnows,
  mistsOf,
  type Noticed,
  type Nudged,
  nextWay,
  openWays,
  outlineRule,
  type Pose,
  petGives,
  petKind,
  petLevel,
  petsText,
  petText,
  pieceNear,
  pieceSeats,
  placeAt,
  placeIsOpen,
  placeSky,
  pondAt,
  powerOf,
  type QuestMessage,
  type QuestProblem,
  type QuestRequest,
  readLook,
  readStatue,
  refusedHere,
  SeaMap,
  type Shown,
  type Standing,
  sail,
  seatNear,
  seatsOfPiece,
  sleeperAt,
  songAt,
  songWays,
  statueFish,
  staysNow,
  THROUGH_SECONDS,
  type Thing,
  type TrapView,
  TWO_GONE,
  tankDistance,
  thirteenthAt,
  timeOfDay,
  toSea,
  twoInOne,
  unlocksReached,
  variantOf,
  WalkMap,
  type WardrobeProblem,
  WOULD_BURN,
  wadesAt,
  wardrobeBy,
  weatherKind,
  widthOf,
  winchOf,
  withinReach,
} from '@fishly/shared';
import * as THREE from 'three/webgpu';
import { Announcer } from './access/Announcer';
import { Captions } from './access/Captions';
import { ARROWS_WALK, keyWords } from './access/keyWords';
import { AltarDesk } from './altar/AltarDesk';
import { ArchesShow } from './arches/ArchesShow';
import { slateLines } from './arches/slate';
import { AskShow } from './asks/AskShow';
import { Arrivals } from './audio/arrivalRecipes';
import { fightSound } from './audio/fightRecipes';
import { toldNote } from './audio/rarityRecipes';
import { EFFECTS } from './audio/recipes';
import { measureEffect, type ReelSound, Sound } from './audio/Sound';
import { SKY_SOUNDS } from './audio/skyRecipes';
import { surfaceAt } from './audio/surface';
import { WorldAuras } from './aura/WorldAuras';
import { BehindHouses } from './behind/Behind';
import { BellowsShow, inBellows } from './bellows/Bellows';
import type { Perch } from './bird/BirdFigure';
import { BirdShow } from './bird/BirdShow';
import { Boats } from './boats/Boats';
import { Crew } from './boats/Crew';
import { Hop } from './boats/Hop';
import { BellShow } from './boss/BellShow';
import type { BossHooks } from './boss/BossShow';
import { BossShows } from './boss/BossShows';
import { FAWN_CARD_MS, HartShow } from './boss/HartShow';
import { IthmereShow } from './boss/IthmereShow';
import { RayShow } from './boss/RayShow';
import { StillShow } from './boss/StillShow';
import { HarbourShow } from './burnishaw/HarbourShow';
import { DreamShow } from './caldera/DreamShow';
import { CALDERA_WATER, calderaPlace } from './caldera/look';
import { callOut } from './calls/callOut';
import { CandleShow } from './candle/CandleShow';
import { CaveShow } from './caves/CaveShow';
import { buildBlobShadow } from './character/BlobShadow';
import { Bobbers } from './character/Bobbers';
import { Character } from './character/Character';
import { matters, SUIT_PIECE } from './character/dress';
import { FACE_PICTURE, FacePortraits } from './character/FacePortraits';
import { FishingLine, type Flown } from './character/FishingLine';
import { LOOK_PICTURE, LookPortraits, STANDING } from './character/LookPortraits';
import { DEFAULT_LOOK, randomLook } from './character/look';
import {
  BOAT_PICTURE,
  BOBBER_PICTURE,
  DECOR_PICTURE,
  GEAR_PICTURE,
  ModelPortraits,
  PRIZE_PICTURE,
  ROD_PICTURE,
  TRAP_PICTURE,
} from './character/ModelPortraits';
import { CityShow } from './choir/CityShow';
import { CHOIR_WATER, choirPlace } from './choir/look';
import { WhirlShow } from './choir/WhirlShow';
import { ComfortDesk } from './comforts/ComfortDesk';
import { DrinkSide } from './comforts/DrinkSide';
import { NowPanel } from './comforts/NowPanel';
import { windTo } from './comforts/now';
import { TradeMarks } from './comforts/TradeMarks';
import { wantsKey, wantsOf, wantsRow } from './comforts/wants';
import { DanglesSea } from './dangles/DanglesSea';
import { DanglesShow } from './dangles/DanglesShow';
import { PuntDesk } from './dangles/PuntDesk';
import { DawdlerShow } from './dawdler/DawdlerShow';
import { DaylightShow } from './daylight/DaylightShow';
import { DAYLIGHT_WATER, daylightPlace } from './daylight/look';
import { TarLump } from './daylight/TarLump';
import { Benchmark, type BenchReport, formatBrief, formatReport } from './debug/benchmark';
import { DemoMenu } from './debug/DemoMenu';
import { GalleryLabels } from './debug/GalleryLabels';
import { Overlay } from './debug/Overlay';
import { ResultsPanel } from './debug/ResultsPanel';
import { Desk } from './desk/Desk';
import { DraughtsDesk } from './draughts/DraughtsDesk';
import { DriftShow } from './drift/DriftShow';
import { CastleShow } from './duskquill/CastleShow';
import { GearAuras } from './effects/auras/GearAuras';
import { effectPicture, isEffect } from './effects/auras/lookPictures';
import { BOAT_LINE, movePictures, ROD_LINE, withAura } from './effects/auras/picture';
import { Following } from './effects/auras/trails';
import { clothesAura, rodAura } from './effects/auras/wearing';
import {
  levelUpBurst,
  madeBurst,
  newSpeciesBurst,
  specialBurst,
  toldBurst,
} from './effects/bursts';
import { GearSparks, ROD_SPARKS_FROM, rodEffectOf } from './effects/GearEffects';
import { LyingStorms } from './effects/moments/LyingStorm';
import { MomentShow } from './effects/moments/MomentShow';
import { LEAP, Ribbons, WHIP } from './effects/Ribbons';
import { Sparks } from './effects/Sparks';
import { Splashes } from './effects/Splashes';
import { thinned } from './effects/thinned';
import { Winding } from './effects/Winding';
import { EmberIsles } from './emberIsles/EmberIsles';
import { Feel } from './feel/Feel';
import { BellCount, countWords } from './fen/BellCount';
import { BellWatch } from './fen/BellWatch';
import { BlueLight } from './fen/BlueLight';
import { DriftingLight } from './fen/DriftingLight';
import { ANSWER_EACH, FenShow } from './fen/FenShow';
import { HomeShow } from './fen/HomeShow';
import { FEN_WATER, fenLookAt, fenShare } from './fen/look';
import { MistBank } from './fen/MistBank';
import { PastRooms, runSides } from './fen/PastRooms';
import { Planks } from './fen/Planks';
import { HOUR_BELOW, isBelow, LOOK_BELOW } from './fen/roomBelow';
import { Voices } from './fen/Voices';
import { FestivalDesk, type TodayTab } from './festival/FestivalDesk';
import { TodayPanel } from './festival/TodayPanel';
import { FirstsDesk } from './firsts/FirstsDesk';
import { DEMO_FISH, rarityName } from './fish/demoFish';
import { designOf } from './fish/design';
import { FishModel } from './fish/FishModel';
import { FishPortraits, PORTRAIT_HEIGHT, PORTRAIT_WIDTH, SMALL } from './fish/FishPortraits';
import { HeldFish, hangFrom, holdSeconds, shownScale } from './fish/HeldFish';
import { actOut } from './fish/handMoves';
import { HELP_RESTS, HELPED } from './fish/helpWords';
import { PortraitShelf } from './fish/PortraitShelf';
import { StandBy } from './fish/StandBy';
import { type Rgb, silhouette } from './fish/sprite';
import { auraOf, shineAt, sparkColors } from './fish/variant';
import { wonderOf } from './fish/wonder';
import { AimMark } from './fishing/AimMark';
import { bitePull, biteSplash, fightPull, nibblePull } from './fishing/bobberMotion';
import { FishingLoop, type Reel } from './fishing/FishingLoop';
import { catchLines, catchStamp, formatWeight, standingLine } from './fishing/format';
import { GiftSigns } from './fishing/giftSigns';
import { ParcelShow } from './fishing/ParcelShow';
import { RodDesk } from './fishing/RodDesk';
import { FrostShow } from './frostspire/FrostShow';
import { REACH_WATER, reachPlace } from './frostspire/look';
import { GLIDER_PICTURE } from './glide/GlidePanel';
import { GlideShow } from './glide/GlideShow';
import { CaveChart } from './glowering/CaveChart';
import { GloweringShow } from './glowering/GloweringShow';
import { DeepCast } from './godsdeep/DeepCast';
import { DeepShow } from './godsdeep/DeepShow';
import { LedgeShow } from './godsdeep/LedgeShow';
import { DEEP_WATER, deepPlace } from './godsdeep/look';
import { StillWaters } from './gracefall/StillWaters';
import { Statues } from './guild/Statues';
import { HalfPintDesk } from './halfPint/HalfPintDesk';
import { decorModel } from './hall/decorModel';
import { Furnish } from './hall/Furnish';
import { GrottoScene } from './hall/GrottoScene';
import { HallCaller } from './hall/HallCaller';
import { goldFish, HallScene } from './hall/HallScene';
import type { Indoors } from './hall/Indoors';
import { shutDoorways, tankZoom } from './hall/layout';
import { HazardDesk } from './hazard/HazardDesk';
import { Tarn } from './highlorn/Tarn';
import { HuntsShow } from './hunts/HuntsShow';
import { sightingLines } from './hunts/huntWords';
import { bindings, KEYS_STORE, keyName } from './input/bindings';
import { CameraInput } from './input/CameraInput';
import { Keys } from './input/Keys';
import { ReelInput } from './input/reelInput';
import { stickSteer } from './input/stick';
import { TouchControls } from './input/TouchControls';
import { CupShow } from './insides/CupShow';
import { HourThings } from './insides/HourThings';
import { InsideShow } from './insides/InsideShow';
import { LampShow } from './insides/LampShow';
import { HoldShow, inHold } from './isles/Hold';
import { IslesShow } from './isles/IslesShow';
import { KitDesk } from './kit/KitDesk';
import { PropRods } from './kit/PropRods';
import { KiteCast } from './kitehook/KiteCast';
import { KiteRig, watchKitesFrom } from './kitehook/KiteRig';
import { BillShow } from './lashings/BillShow';
import { CrewSide } from './lashings/CrewSide';
import { GrabSide, type GrabUse } from './lashings/GrabSide';
import { LashShow } from './lashings/LashShow';
import { LASHINGS_WATER, lashingsPlace } from './lashings/look';
import { LateDesk } from './late/LateDesk';
import { LineShow } from './lines/LineShow';
import { LockShow } from './lines/LockShow';
import { LongwhileShow } from './longwhile/LongwhileShow';
import { seasonPaint } from './longwhile/SeasonPaint';
import { atDoor } from './map/atDoor';
import { MapSide } from './map/MapSide';
import { lastWords, MarketDesk, wareModel } from './market/MarketDesk';
import { lookPartOf } from './market/words';
import { Midway } from './midway/Midway';
import { gild } from './models/gilt';
import { ModelLibrary } from './models/ModelLibrary';
import { PALETTE } from './models/palette';
import { paintTint } from './models/tinted';
import { NightSide } from './night/NightSide';
import { HeartShow } from './nodaway/HeartShow';
import { accountApi, explain } from './online/account';
import { Connection, GAME_PATH, type IslandView, type RoomEvents } from './online/Connection';
import { devKey } from './online/devKey';
import { reportPageErrors } from './online/errorReports';
import { turnBetween } from './online/Glide';
import { OtherPlayers, SHOWN_NAME_HEIGHT } from './online/OtherPlayers';
import { OpeningShow } from './opening/OpeningShow';
import { Passers } from './passers/Passers';
import { petPicture } from './pets/PetFigure';
import { type PetKeeper, PetShow } from './pets/PetShow';
import { PhotoMode } from './photo/PhotoMode';
import { PodShow } from './pod/PodShow';
import { PostSide } from './post/PostSide';
import { waitingWords } from './post/words';
import {
  chooseQuality,
  extraLights,
  FrameWatch,
  lowerQuality,
  parseQuality,
  QUALITY,
  QUALITY_LEVELS,
  type QualityLevel,
} from './quality/quality';
import { Quarterholm } from './quarterholm/Quarterholm';
import { turnSeasons, washAt } from './quarterholm/seasons';
import { Noticing } from './quests/Noticing';
import { QuestLog, type QuestTarget } from './quests/QuestLog';
import {
  type PrizeThing,
  QuestTalk,
  questPays,
  questPicture,
  questThing,
} from './quests/QuestTalk';
import { CASTS_OFF_SECONDS } from './raft/RaftClock';
import { RaftShow } from './raft/RaftShow';
import { SwapPanel } from './raft/SwapPanel';
import { brushedBy } from './render/brush';
import { CAMERA_PITCH, CameraRig } from './render/CameraRig';
import { type GlowMode, PixelPipeline } from './render/PixelPipeline';
import { chooseInterfacePixel, PAD } from './render/resolution';
import { Sun } from './render/Sun';
import { settledView } from './render/settledView';
import { RideShow } from './rides/RideShow';
import { castNearView } from './scene/cells';
import { Footing } from './scene/Footing';
import { buildGalleryScene } from './scene/galleryScene';
import { PlaceSounds } from './scene/PlaceSounds';
import { grassAt, PLACES } from './scene/places';
import { QuestThings, SOLVED_AFTER, TURN_SECONDS } from './scene/QuestThings';
import { SeaFinds } from './scene/SeaFinds';
import { SeaScene } from './scene/SeaScene';
import { SeaShoals } from './scene/SeaShoals';
import { standingRods } from './scene/standingRods';
import { Townsfolk } from './scene/Townsfolk';
import { coatOnStand, Wares } from './scene/Wares';
import { SchoolDesk } from './school/SchoolDesk';
import { LeadShow } from './shelter/LeadShow';
import { ShelterShow } from './shelter/ShelterShow';
import { LetGo } from './shore/LetGo';
import { ShoreShow } from './shore/ShoreShow';
import { DAY_LENGTH_SECONDS, formatHour, HOURS_PER_DAY } from './sky/dayCycle';
import { createLampLevel, lightNearest } from './sky/lamps';
import { Sky } from './sky/Sky';
import { Skyglass } from './skyglass/Skyglass';
import { acrossHaze, forTheScales } from './smallPlaces/enough';
import { forThePlate, forTheWood } from './smallPlaces/fleeting';
import { forThePot } from './smallPlaces/halfMade';
import { LockerShow } from './smallPlaces/LockerShow';
import { smallPlace } from './smallPlaces/look';
import { SmallPlaces } from './smallPlaces/SmallPlaces';
import { forTheCake } from './smallPlaces/seaEvents';
import { Actor, seatIn } from './social/Actor';
import { keepLink } from './social/friendLink';
import { SocialSide } from './social/SocialSide';
import { OwnStallPanel } from './stalls/OwnStallPanel';
import { StallShow } from './stalls/StallShow';
import { soldWords, stallOf } from './stalls/stallWords';
import { JarShow } from './stormcrown/JarShow';
import { crownPlace } from './stormcrown/look';
import { BELLS, CROWN, RingShow, ROPE, type Round } from './stormcrown/RingShow';
import { StormShow } from './stormcrown/StormShow';
import { SwallowDesk } from './swallow/SwallowDesk';
import { type SwallowSeaWorld, SwallowShow } from './swallow/SwallowShow';
import { newsLines } from './swallow/state';
import { SWELTER_WATER, swelterPlace } from './swelter/look';
import { SwelterShow } from './swelter/SwelterShow';
import { TempleShow } from './swelter/TempleShow';
import { AlmanacPanel } from './tackle/AlmanacPanel';
import { BELL_STORE } from './tackle/bell';
import { TackleDesk } from './tackle/TackleDesk';
import { ThunderhearthShow } from './thunderhearth/ThunderhearthShow';
import { TogetherShow } from './together/TogetherShow';
import { LongBeam } from './town/LongBeam';
import { leftHere } from './town/leftHere';
import { TownSide } from './town/TownSide';
import { WalkersShow } from './town/WalkersShow';
import { ToyShow } from './toys/ToyShow';
import { Buoys } from './traps/Buoys';
import { hullAway, TrapBook } from './traps/TrapBook';
import { TrapDesk } from './traps/TrapDesk';
import { AccountPanel } from './ui/AccountPanel';
import { type BagMode, BagPanel, type BagThing } from './ui/BagPanel';
import { BenchPanel } from './ui/BenchPanel';
import { BirdPanel } from './ui/BirdPanel';
import { BoardPanel } from './ui/BoardPanel';
import { BookPanel, ownLines } from './ui/BookPanel';
import { readSort, SORT_STORE } from './ui/bagList';
import { areaNear } from './ui/baitDraws';
import { recipeGoal } from './ui/benchWords';
import { CatchCard } from './ui/CatchCard';
import { CharacterList } from './ui/CharacterList';
import { ChatPanel } from './ui/ChatPanel';
import { type AlsoLine, cameWith, pictureOf, smallIcon } from './ui/cameWith';
import { cellMark } from './ui/cellPictures';
import { FishingHud, type ReelPicture } from './ui/FishingHud';
import { fightPicture, fightWords } from './ui/fightMarks';
import { forecastElement, forecastLines, type SkyNews } from './ui/forecast';
import { setFrames } from './ui/frames';
import { GuideBar } from './ui/GuideBar';
import { GuildHallPanel } from './ui/GuildHallPanel';
import { deedWords, findingWords, prizeWords, thingWords } from './ui/gear';
import { givesWords } from './ui/givesWords';
import { HallPanel } from './ui/HallPanel';
import { baitList, decorName, HALL_PROBLEMS, nameOfFish } from './ui/hallWords';
import { loadInterfaceFont, setTextSizes, TEXT_POINTS } from './ui/interfaceFont';
import { KeysPanel } from './ui/KeysPanel';
import { LevelBanner } from './ui/LevelBanner';
import { modelPicture, pictureScale } from './ui/ListPanel';
import { LookMaker, lowerFirst } from './ui/LookMaker';
import { LowStack } from './ui/lowStack';
import { momentPicture } from './ui/momentMarks';
import { NoticePanel } from './ui/NoticePanel';
import { PET_PICTURE, PetPanel } from './ui/PetPanel';
import { isRelic, stockList } from './ui/pouchWords';
import { goalWords, QuestPanel } from './ui/QuestPanel';
import { caughtA, RAINBOW, RARITY_COLORS, rarityNamed, rarityOfFish } from './ui/rarity';
import { beatMark, onTrack, pipsOf } from './ui/rodAbility';
import { rodSource } from './ui/rodBook';
import { ROD_SHELF_STORE, readRodShelf, rodShelfText } from './ui/rodShelf';
import { SampleMenu } from './ui/SampleMenu';
import {
  driftAhead,
  placesAhead,
  raftsAhead,
  SeaMarks,
  SMALL_SCREEN_MARKS,
  walkerAhead,
  whaleAhead,
} from './ui/SeaMarks';
import { type QualityChoice, SettingsPanel } from './ui/SettingsPanel';
import { minutesWords, ShrinePanel } from './ui/ShrinePanel';
import { type Entry, SignIn } from './ui/SignIn';
import { readSettings, SETTINGS_STORE, type Settings, settingsText } from './ui/settings';
import { stuckWords } from './ui/stuckWords';
import { Title } from './ui/Title';
import { TopBar } from './ui/TopBar';
import { trialMarks } from './ui/trialMarks';
import { VisitPanel } from './ui/VisitPanel';
import { WhisperPanel } from './ui/WhisperPanel';
import { isShopWare, shownWords, WARE_TABS, wareWords } from './ui/wareWords';
import { doneWords } from './ui/weekWords';
import { UnlandedDesk } from './unlanded/UnlandedDesk';
import { createRandom } from './util/random';
import { Lookout } from './view/Lookout';
import { Views } from './view/Views';
import { WideView } from './view/WideView';
import { runDusk } from './water/DuskPools';
import { coolLava, ringLava } from './water/Lava';
import { carryPool, floatCloud, isLamp, isLava, poolLevel } from './water/level';
import { ripplePool, runPools } from './water/Pools';
import { ringStars } from './water/Stars';
import { Water } from './water/Water';
import { waveHeight } from './water/waves';
import { SEASON_LOOKS, WEATHER_LOOKS } from './weather/looks';
import { StrayShow } from './weather/StrayShow';
import { WeatherShow } from './weather/WeatherShow';
import { Wind } from './wind/Wind';
import { WorksDesk } from './works/WorksDesk';

const WALK_SPEED = WORLD_RULES.walkSpeed;
/** How quickly the character turns to face the way it walks. */
/** How far over the sea the picture reaches past what it looks at, in metres, before what lies out there is built for it. */
const HIGH_UP = 12;
/** How far the heads of the old cloud stand up out of it, in metres, at the most. */
const CLOUD_HEADS = 0.4;
const TURN_RATE = 14;
/** Seconds a note about the fishing stays up. */
const NOTE_SECONDS = 3;
/** Seconds the guide's last word stays up. */
const GUIDE_SAYS_SECONDS = 6;
/** How to steer takes longer to read. */
const HELM_NOTE_SECONDS = 7;
/** Under the bar while a fish that bites back has a piece of it. One line on a phone, or it covers the bar. */
const BITTEN = 'Bitten! Keep it inside to heal the bar.';
/** Under the bar once a fish in a lit quarter of the Streets has begun to settle. */
const SETTLED = 'It settles in the light. Wider bar!';
/** CSS pixels from the bottom of a phone's screen to over the helm's button. */
const HELM_CLEARANCE = 364;
/** What a great fish sounds like is heard from this far at most, in metres; farther off it comes from that side. */
const HEARD_FROM = 14;
/** Milliseconds from the end of a hunt until the player's own fish out of it is shown to them. */
const GREAT_CARD_MS = 3800;
/** The cloud under Kitehook Bluff in the sea, and the layers over it as the gauge shows them. */
const CLOUD_AT = BLUFF_CLOUD.map(([x, z]) => [x + KITEHOOK_AT.x, z + KITEHOOK_AT.z] as const);
/** The sky under the edge in the Bay of Stars on Nodaway, which bears a float too. */
const STAR_BAY = NODAWAY_STARS.map(
  ([x, z]) => [x + NODAWAY_SPOTS.NODAWAY_AT.x, z + NODAWAY_SPOTS.NODAWAY_AT.z] as const,
);
/** The old cloud under the Cloudbrink of Highlorn, which bears a float. */
const OLD_CLOUD = HIGHLORN_SHAPE.cloudWater.map(
  ([x = 0, z = 0]) => [x + HIGHLORN_AT.x, z + HIGHLORN_AT.z] as const,
);
const KITE_BANDS = KITE.bands.map(({ name }, i) => ({ name, end: KITE.bands[i + 1]?.from ?? 1 }));
/** How often the aim mark checks whether it is over water, in seconds. */
const AIM_CHECK_EVERY = 0.1;
/** With a fish on, the rod bends this far while the fish is in the bar, and this far while it is out. */
const BEND_HELD = 0.14;
const BEND_STRAINED = 0.3;
/** The mark at the bite stands this far above the water, in metres. */
const MARK_HEIGHT = 0.5;
/** When the stamp for a fish new to the book lands on the catch card, after it starts. */
const STAMP_LANDS_MS = 330;
/** Seconds the frame round a fish stays when the rod pulls at it, and with less flashing. */
const STRUCK_SHOWN = 0.12;
const STRUCK_SHOWN_LONG = 0.33;
/** Metres round the middle of a great fish that whales keep out of. */
const GREAT_FISH = 14;
/** CSS pixels the level-up banner needs under the player panel before the catch card. */
const BANNER_ROOM = 100;
/** Rods that do what one can see, for which models are sent for. */
/** From somebody's feet to over the crown of their head, in metres. */
const HEAD_OVER = 1.9;
const SHOWY_RODS: ReadonlySet<string> = new Set(
  RODS.filter(({ gives }) => isShowy(gives)).map(({ id }) => id),
);
/** Seconds between the stand-in fish splashes that show off ripples. */
const SPLASH_EVERY = 1.7;
/** How far ahead of a boat under way the camera looks: seconds of sailing, and metres at most. */
const LOOK_AHEAD_SECONDS = 0.5;
const LOOK_AHEAD_MOST = 3;
/** Metres a second at which a boat is being sailed, and does not just rock. */
const UNDER_HELM = 0.4;
/** About how high docks and beaches are, to look for the ground from when stepping ashore. */
const SHORE_HEIGHT = 0.8;
/** Stands for the height of the player's own deck where a cast would land on it. */
const DECK_IN_THE_WAY = 0.9;
/** Gulls over a shoal are pointed to from a boat within this many metres of it. */
const GULLS_SEEN = 180;
/** The light over the altar's stone as it gives something. */
const ALTAR_LIGHT = [0xffffff, 0x8ff0ff, 0x2f8f92];
/** The aquarium hall's models are sent for once its doors are this near, in metres, and the grotto's by its arch. */
const HALL_WITHIN = 45;
/** How far round an islet its buried chest is spoken of as here. */
const BY_PLACE = 25;
/** How high the marker's tip is over the ground: at a place, about a stall's roof. */
const OVER_PLACE = 2.6;
/** Over a townsperson, above their name, and above the sign some have over it. */
const OVER_PERSON = 3.5;
const OVER_SIGN = 4;
/** A friend this near the player stands beside them, in metres, for people to remark on. */
const FRIEND_BESIDE = 5;
/** Seconds between looks at where the followed quest leads: feeling for the ground there is slow. */
const LEAD_CHECK_EVERY = 0.5;
/** Seconds a press on something of a quest's waits for the room's word, at most, before another counts. */
const ANSWER_WITHIN = 1;
/** Seconds a stone's light is left to be seen, once it is right, before a press turns it on. */
const SEEN_RIGHT = 0.3;
/** Seconds from the sound of picking up the last of something to that of the step it ends. */
const AFTER_PICK_UP = 0.25;
/** Seconds between looks at which water the boat is on. */
const WATER_CHECK_EVERY = 0.5;
/** Seconds of moving that put a catch's card away. */
const CARD_CLOSES_AFTER = 0.3;
/** Metres between footsteps. */
const STRIDE = 0.65;
/** How much faster the day runs while T is held. */
const FAST_FORWARD = 60;
/** Glow settings the B key steps through. */
const GLOWS: readonly GlowMode[] = ['soft', 'pixel', 'off'];
/** Where the player's own choice of quality level is kept on the device. */
const QUALITY_STORE = 'fishly.quality';
/** Where the quest the player follows is kept on the device. */
const FOLLOWED_STORE = 'fishly.quest';
/** What the bell's room says no with. */
const BELL_PROBLEMS = {
  rests: 'The bell rests. It has rung only just now.',
  away: 'Stand by the rope to ring the bell.',
  silent: 'The bell is silent.',
} as const;
/** The last run through the Whistling Arches. */
const ARCHES_RUN_STORE = 'fishly.arches.run';
const RING_RUN_STORE = 'fishly.ring.run';
const BELLS_RUN_STORE = 'fishly.bells.run';
const ROPE_RUN_STORE = 'fishly.rope.run';
/** The eighth chair at supper, in the sea. */
const SUPPER_CHAIR: Place = { area: 'lanternquay', x: -291, z: -231.5, reach: 1.3 };
/** The hour at which the old houses say good night to whoever has said it to them. */
const GOOD_NIGHT_HOUR = 21;
/** Seconds after the stroke that the other bell is heard. */
const DEEP_BELL_AFTER = 2;
/** Seconds the picture stays dark as a player wakes at the shrine. */
const WAKE_SECONDS = 0.9;
/** And on a step down or up between the pond and the Room Below. */
const STEP_SECONDS = 0.7;
/** As long as a server takes to start anew, and a little more. */
const ADRIFT_SECONDS = 12;
/** How much of a stride is left to somebody going softly, and seconds they are told of it. */
const SOFTLY = 0.5;
const SOFTLY_NOTE_SECONDS = 6;
/** Once in a browser it is said what the shapes in the water are, for this long, and so often in a visit that one turned. */
const PASSERS_STORE = 'fishly.told.passers';
const PASSERS_NOTE_SECONDS = 7;
const TURNED_NOTES = 3;
/** How quickly a player turns with the shadow they aim at. */
const AIM_TURNS = 7;
/** Nothing to point to. */
/** What a level may open. */
const UNLOCKS = {
  levels: LEVELS,
  rods: RODS,
  baits: BAITS,
  bags: BAGS,
  boats: BOATS,
  quests: QUESTS,
  titles: TITLES,
};
const NO_SEA = { ...SEA, places: [] };
/** Whether the mist has turned this player's boat round before. */
const TURNED_STORE = 'fishly.turned';
/** That the camera has gone round the ring of Old Daylight. */
const RING_STORE = 'fishly.ring';
/** The trap let down last, and its bait, for the next. */
const TRAP_STORE = 'fishly.trap';
/** The number keys that pick a quality level. 0 goes back to choosing automatically. */
const QUALITY_KEYS: readonly (readonly [string, QualityLevel])[] = [
  ['Digit1', 'low'],
  ['Digit2', 'medium'],
  ['Digit3', 'high'],
];
/** Wind strengths the V key steps through, from whatever the weather brings. */
const WINDS = [
  { name: 'by the weather', strength: undefined },
  { name: 'breeze', strength: 0.5 },
  { name: 'strong', strength: 1 },
  { name: 'calm', strength: 0.12 },
] as const;
/** A fish on the line is drawn at least this long, so small ones can be seen. */
const SMALLEST_SHOWN = 0.8;
/** How often the player's position is told to the room while walking, in seconds. */
const MOVE_EVERY = 0.1;
/** From this charge on a throw whips the rod so that its tip leaves a ribbon, for so many seconds. */
const WHIPS_FROM = 0.5;
const WHIP_SECONDS = 0.22;
/** Seconds a special fish is held up before its card comes over the picture. */
const CARD_WAITS = 1.5;
/** The same for one fish: none for a plain one, and longer for the rarest of all. */
const aloneFor = (fishId: string, variant: FishVariant): number =>
  wonderOf(fishId)?.wonder.alone ?? (isSpecial(variant) ? CARD_WAITS : 0);
/** How far the page's clock may drift from the room's before it is set right, in game hours. */
const CLOCK_DRIFT = 0.05;
/** How quickly the character's feet settle onto a step, per second. */
const FOOTING_RATE = 14;
/** How often the ground is looked for from the sky down, where a player was set down and none was there. */
const TOP_EVERY = 0.25;
/** The looks `G` steps the shown fish through in the demo: plain, each variant, and two together. */
const DEMO_VARIANTS: readonly FishVariant[] = [
  {},
  { shiny: true },
  { blessed: true },
  { shiny: true, blessed: true },
  ...VARIANTS.coats.map(({ id }) => ({ coat: id })),
];

/** In this tab, the player chose to play as a development stand-in. */
const STAND_IN = 'fishly.standIn';
/** How much nearer the camera comes while a character is being dressed. */
const DRESSING_ZOOM = 3;
/** Share of the view's height the character is lifted by on a phone, clear of the panel. */
const DRESSING_RAISE = 0.22;

/** Share of the view's width a tank is moved to the left by on a computer, clear of its panel. */
const TANK_ASIDE = 0.15;

/** A fish not caught yet, where somebody asks for one: a shape that shows on a panel. */
const SHAPE_BODY: Rgb = [47, 74, 99];
const SHAPE_RIM: Rgb = [16, 32, 43];

/** Why the room turned down something about a boat, in words. */
const BOAT_PROBLEMS: Record<BoatProblem, string> = {
  away: 'Too far away.',
  full: 'There is no room left aboard.',
  aboard: 'Step ashore first.',
  fishing: 'Someone aboard has a fish on.',
  apart: 'You cannot board that boat.',
  friends: 'Only their friends come aboard.',
  alone: 'They are sailing alone just now.',
  gone: 'That boat has gone.',
  unknown: 'That is not your boat.',
  large: 'She would never get through the slit. Call a smaller one.',
};

/** Seconds from one note to the next as a puzzle plays its tune. */
const TUNE_STEP = 0.72;

/** Why the room did nothing about a quest, in words, when no talk is there to say so. */
const QUEST_PROBLEMS: Record<QuestProblem, string> = {
  away: 'Too far away. Step closer.',
  fish: 'You do not have that fish to give.',
  rest: 'They want nothing just now.',
  bell: 'That is only there while the bell rings.',
  coins: 'You do not have the coins.',
  now: 'There is nothing to be done there just now.',
  snow: 'It does not budge. Perhaps while the snow comes down.',
  other: 'That is not the one they meant.',
  kept: 'That one cannot be given up.',
  light: 'It wants a flame that somebody else has kept.',
  unknown: 'There is nothing to do there now.',
  locked: HOLD_RULES.locked,
  page: BREATH.locked,
  trading: 'Finish your trade first.',
  rod: 'That is done with the rod itself in your hand.',
  busy: 'Bring your line in first.',
  boat: 'Call your boat to this landing first.',
  taken: 'Somebody is sitting in your boat already.',
};

/** How near the player likes the view, in steps from the usual one. */
const ZOOM_STORE = 'fishly.zoom';

/** Something this browser keeps, or nothing if storage is switched off. */
function readStored(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStored(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Storage can be switched off; then nothing is remembered.
  }
}

function forgetStored(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // As above.
  }
}

/** How much of what falls and blows is drawn for each choice in the settings. */
const AIR_SHARES = { all: 1, few: 0.3, none: 0 } as const;

/** Kept for this tab from Play until they are in, so that coming back from signing in shows no title. */
const PAST_TITLE = 'fishly.past-title';
/** How much of the title's bar the models fill. Building the world has the rest. */
const LOADED_SHARE = 0.9;
/** What the title stands before: the quay with the town behind it, and how far the picture drifts there, in metres and seconds. */
const TITLE_VIEW = { x: 1, z: 22, drifts: 7, takes: 80 } as const;

async function start(): Promise<void> {
  // What the player chose on the Settings screen.
  let settings: Settings = readSettings(
    readStored(SETTINGS_STORE),
    window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  // The keys they chose, on this device.
  bindings.read(readStored(KEYS_STORE));
  bindings.onChange(() => writeStored(KEYS_STORE, bindings.text()));
  // Sound starts on the first key or press, as browsers require.
  const sound = new Sound(settings);
  for (const type of ['keydown', 'pointerdown'] as const) {
    window.addEventListener(type, () => sound.unlock(), { capture: true });
  }
  // A soft click for every button on the interface.
  document.addEventListener('click', (event) => {
    const target = event.target;
    if (target instanceof Element && target.closest('button, .steps')) sound.play('button');
    // A press of the mouse leaves no button outside the windows with the keyboard: Space is for the line.
    const pressed = event.detail > 0 && target instanceof Element && target.closest('button');
    if (pressed && !pressed.closest('.screen, #chat, #photo')) (pressed as HTMLElement).blur();
  });
  const params = new URLSearchParams(window.location.search);
  // The title comes first, but not for a stand-in, nor twice for whoever is on their way in.
  const title = new Title({
    waits:
      !params.has('gallery') &&
      (params.has('title') ||
        (!params.has('player') && !window.sessionStorage.getItem(PAST_TITLE))),
    still: () => settings.lessFlashing,
    onSettings: () => openSettings(),
  });
  let openSettings = (): void => {};
  // Our own pixel font, built from its glyphs, for every HTML screen.
  setTextSizes(document.documentElement, window.devicePixelRatio, settings.textSize);
  setFrames(document.documentElement, window.devicePixelRatio);
  const fontReady = loadInterfaceFont().catch((error: unknown) => {
    console.error('The interface font could not be built', error);
  });
  void fontReady.then(() => title.speak());
  // Before signing in, which leads away from this page: a friend's link waits until there is a sea.
  keepLink();

  const wind = new Wind();
  const lampLevel = createLampLevel();
  const models = await ModelLibrary.load(
    wind,
    lampLevel,
    params.has('gallery'),
    undefined,
    (share) => title.progress(share * LOADED_SHARE),
  );
  // `?gallery` shows every model in rows instead of the sea and its islands.
  const gallery = params.has('gallery') ? buildGalleryScene(models, lampLevel) : undefined;
  const world = gallery ? undefined : new SeaScene(models, wind, lampLevel, QUAY_SPAWN);
  const drawn = gallery ?? world;
  if (!drawn) throw new Error('There is nothing to draw');
  const { scene, lamps, plants } = drawn;
  // The character walks up steps and down onto the beach. The gallery is flat.
  const footing = world
    ? new Footing(world.ground, world.decks, () => [
        ...(fen?.deck ?? []),
        ...(small?.deck ?? []),
        ...(caves?.turtle.deck ?? []),
        ...(dangles?.deck ?? []),
        ...(harbour?.deck ?? []),
        ...(castle?.deck ?? []),
      ])
    : undefined;
  // Walls, deep water and the edges of the dock stop the player, by the same
  // map the room checks moves with. The gallery has no edges.
  const walk = world ? new WalkMap(SEA_MAP) : undefined;
  const lookRandom = createRandom(Date.now());
  let look = gallery ? DEFAULT_LOOK : randomLook(lookRandom);
  const character = new Character(look, models);
  const player = character.root;
  player.position.set(2, 0.8, 12);
  if (gallery) player.position.copy(gallery.start);
  scene.add(player);
  // Stands in for the character's shadow on low quality.
  const blobShadow = buildBlobShadow();
  player.add(blobShadow);

  const bobbers = new Bobbers(models);
  const makeKite = (): KiteRig => new KiteRig(models);
  const line = new FishingLine(CAST_RULES.flightSeconds, bobbers, makeKite);
  /** Casting from the top of Kitehook Bluff. The gallery has none. */
  const kite = walk ? new KiteCast(walk, () => island?.weather ?? 'clear') : undefined;
  scene.add(line.object);
  const aim = new AimMark();
  scene.add(aim.mesh);

  const splashes = new Splashes();
  scene.add(splashes.mesh);
  const sparks = new Sparks();
  scene.add(sparks.mesh);
  const ribbons = new Ribbons();
  scene.add(ribbons.mesh);
  /** What the player's own rod and bobber give off. */
  const rodSparks = new GearSparks(sparks);
  const bobberSparks = new GearSparks(sparks);
  let rodEffect: GearEffect | undefined;
  /** The bobber on the line, as the room last said. */
  let tiedOn: string | undefined;
  let bobberEffect: GearEffect | undefined;
  /** The light round special fish held up, and the player's own fish while they hold it. */
  const auras = new WorldAuras();
  scene.add(auras.group);
  /** What goes about the later rods, the grander boats and some clothes. */
  const gearAuras = new GearAuras();
  scene.add(gearAuras.mesh);
  const ownRodAura = rodAura(gearAuras, character, true);
  const ownFollowing = new Following(gearAuras, true);
  const ownClothesAura = clothesAura(gearAuras, character, true);
  /** Rain, fog, lightning, drifting petals and the rest of what is seen of the sky's moods. */
  const weatherShow = new WeatherShow({
    thunder: (near) => sound.thunder(near),
    starDown: (x, z) => {
      if (!walk?.waterAt(x, z)) return;
      ripple(x, z);
      splashes.burst(x, z, 5, 0.8);
      sound.playAt('plunk', x, z);
    },
    // The sea alone: rain on a pool up on the land would land under it.
    isWater: (x, z) => walk?.waterAt(x, z) !== undefined && poolLevel(x, z) === undefined,
  });
  scene.add(weatherShow.group);
  /** The four small weathers that wander over the open sea. */
  const strays = new StrayShow((words, long) => say(words, long));
  scene.add(strays.group);

  const water = new Water();
  /** Starts a ring spreading over the sea, or the pool at that spot. */
  const ripple = (x: number, z: number): void => {
    if (isles?.clouds && inside(CLOUD_AT, x, z)) isles.clouds.puff(x, BLUFF.cloud, z, 2);
    else if (isles?.highlorn && inside(OLD_CLOUD, x, z)) isles.highlorn.puff(x, z, 2);
    else if (isles?.nodaway && inside(STAR_BAY, x, z)) ringStars(x, z);
    else if (skyglass?.covers(x, z)) skyglass.ring(x, z);
    else if (tarn?.covers(x, z)) tarn.ring(x, z);
    else if (stillWaters?.covers(x, z)) stillWaters.ring(x, z);
    else if (frost && inside(FROST.sky.outline, x, z)) frost.ring(x, z);
    else if (poolLevel(x, z) === undefined) water.addRipple(x, z);
    else if (isLava(x, z)) ringLava(x, z);
    else ripplePool(x, z);
  };
  water.setCameraPitch(CAMERA_PITCH);
  scene.add(water.mesh);

  /** For the names of those on the Dawdler: among everybody else's, which are made later. */
  const nameLayer = document.createElement('div');
  /** The place that walks. The gallery has none. Boats and the pond's water both ask where it is. */
  const dawdler = world
    ? new DawdlerShow({
        models,
        names: nameLayer,
        ripple: (x, z) => ripple(x, z),
        splash: (x, z, droplets, power) => splashes.burst(x, z, droplets, power),
        foam: (x, z, from, to, life) => boats.wake.add(x, z, 0, 0, from, to, life),
        playAt: (effect, x, z, options) => sound.playAt(effect, x, z, options),
      })
    : undefined;
  if (dawdler) {
    scene.add(dawdler.group);
    carryPool((x, z) => dawdler.pondAt(x, z));
  }
  /** The rafts that lie somewhere else every day. */
  const raft = world
    ? new RaftShow({
        models,
        names: nameLayer,
        ripple: (x, z) => ripple(x, z),
        playAt: (effect, x, z, options) => sound.playAt(effect, x, z, options),
        say: (words) => say(words, HELM_NOTE_SECONDS),
        darken: () => {
          fade.classList.add('dark');
          wakesAt = seconds + CASTS_OFF_SECONDS + STEP_SECONDS;
        },
      })
    : undefined;
  if (raft) scene.add(raft.group);
  /** The raft that goes over the sea by night, and the lights about it. */
  const drift = world
    ? new DriftShow({
        models,
        names: nameLayer,
        ripple: (x, z) => ripple(x, z),
        playAt: (effect, x, z, options) => sound.playAt(effect, x, z, options),
        say: (words) => say(words, HELM_NOTE_SECONDS),
        darken: () => {
          fade.classList.add('dark');
          wakesAt = seconds + STEP_SECONDS;
        },
        setLight: () => {
          loop.walk();
          link.askMidway({ type: 'set-light' });
        },
        find: (place) => {
          if (loop.busy || seconds < pressAgainAt) return;
          pressAgainAt = seconds + ANSWER_WITHIN;
          loop.walk();
          askQuest({ type: 'place', place });
        },
      })
    : undefined;
  if (drift) scene.add(drift.group);
  /** What the whales do to the sea about them. */
  const whaleSea: SwallowSeaWorld = {
    models,
    ripple: (x, z) => ripple(x, z),
    splash: (x, z, droplets, power) => splashes.burst(x, z, droplets, power),
    foam: (x, z, from, to, life) => boats.wake.add(x, z, 0, 0, from, to, life),
    playAt: (effect, x, z, options) => sound.playAt(effect, x, z, options),
  };
  /** The whale with an inn in her, from outside. */
  const swallow = world ? new SwallowShow(whaleSea) : undefined;
  if (swallow) scene.add(swallow.group);
  /** The whales that travel, her nieces. */
  const pod = world
    ? new PodShow({
        ...whaleSea,
        say: (words) => say(words, HELM_NOTE_SECONDS),
        room: (x, z) =>
          Math.min(
            boats.roomAt(x, z),
            (dawdler?.away(x, z) ?? Number.POSITIVE_INFINITY) - DAWDLER.radius,
            ...(hunts?.spots ?? []).map((at) => Math.hypot(at.x - x, at.z - z) - GREAT_FISH),
          ),
      })
    : undefined;
  if (pod) scene.add(pod.group);
  /** All of them, in the order the room counts them by (`hitchCode`). */
  const carriers =
    dawdler && raft && swallow && drift ? ([dawdler, raft, swallow, drift] as const) : [];
  /** Those with people on them. */
  const peopled = dawdler && raft && drift ? ([dawdler, raft, drift] as const) : [];
  /** What players sell there. */
  const stallShow =
    raft &&
    new StallShow({
      models,
      bobber: (id) => bobbers.make(id).object,
      request: (request) => link.askStall(request),
      names: nameLayer,
    });
  if (raft && stallShow) raft.root.add(stallShow.group);
  /** The one the player is on, by the id of what they are aboard. */
  const carrierUnder = (ownerId: string | undefined) => carriers.find(({ id }) => id === ownerId);

  /** Old Daylight: its light, its twelve beasts, and the ring in the evening. */
  const daylight = world
    ? new DaylightShow(DAYLIGHT, models, {
        say: (words, lasts) => say(words, lasts),
        playAt: (effect, x, z, size) =>
          sound.playAt(effect, x, z, size === undefined ? {} : { size }),
        play: (effect) => sound.play(effect),
        ask: (request) => link.askDaylight(request),
        tremble: () => {
          if (!settings.lessFlashing) feel.shake(1, 0.16);
        },
        circle: (words, stops) => views.goes(words, 11, stops),
        tale: () => {
          const kept = questLog.records.find(({ quest }) => quest === 'the-thirteenth-place');
          return kept ? (kept.done ? 99 : kept.step) : -1;
        },
        read: () => readStored(RING_STORE) !== null,
        keep: () => writeStored(RING_STORE, 'yes'),
      })
    : undefined;
  if (daylight) scene.add(daylight.group, daylight.onTheSea);

  /** The Half-Pint: her hulls, the deep, and the window over the picture. */
  const pint = world
    ? new HalfPintDesk({
        rules: HALF_PINT,
        models,
        rig: () => rig,
        canvas: () => pipeline.canvas,
        ask: (request) => link.askHalfPint(request),
        say: (words, lasts) => say(words, lasts),
        play: (effect) => sound.play(effect),
        announce: (heading, title, lines) => banner.announce(heading, title, lines),
        darken: (lasts) => {
          fade.classList.add('dark');
          wakesAt = seconds + lasts;
        },
        before: () => loop.walk(),
        nameOf: (id) => others.nameOf(id),
        ownId: () => link.id,
        isEarned: () => questLog.done().some(({ id }) => id === HALF_PINT.errand),
      })
    : undefined;
  if (pint) {
    scene.add(pint.group);
    document.body.append(pint.window.element, pint.window.over, pint.panel.element, pint.button);
  }

  /** The three punts on the sea of clouds under the Dangles. */
  const punts = world
    ? new PuntDesk({
        rules: PUNTS,
        models,
        prepare: (thing) => pipeline.prepare(thing),
        ask: (request) => link.askPunt(request),
        say: (words, lasts) => say(words, lasts),
        play: (effect) => sound.play(effect),
        darken: (lasts) => {
          fade.classList.add('dark');
          wakesAt = seconds + lasts;
        },
        before: () => loop.walk(),
        nameOf: (id) => others.nameOf(id),
        ownId: () => link.id,
        quests: () => questLog.records,
        inBank: ({ x, z }) => pondAt(DANGLES, x, z)?.id === 'loose',
      })
    : undefined;
  if (punts) {
    scene.add(punts.group);
    floatCloud((x, z) => punts.levelAt(x, z));
  }

  /** The cars of the Ninepenny Line and the rafts of the Long Way Down. */
  const lineShow = world
    ? new LineShow({
        rules: LINES,
        models,
        ask: (request) => link.askLine(request),
        say: (words, lasts) => say(words, lasts),
        play: (effect) =>
          sound.play(
            (
              {
                snatch: 'pickUp',
                brake: 'ironGroan',
                board: 'plankDown',
                quick: 'plunk',
                stone: 'plankDown',
                comes: 'ironGroan',
                first: 'cheer',
                passed: 'haul',
              } as const
            )[effect],
          ),
        splash: (x, z, droplets, power) => splashes.burst(x, z, droplets, power),
        isTouch: () => touch.visible,
        stopFishing: () => loop.walk(),
        darken: () => {
          fade.classList.add('dark');
          wakesAt = seconds + LINE_DARK_SECONDS;
        },
      })
    : undefined;
  /** Where boats go, as this page has it: the bridge of Burnishaw is lifted out of it. */
  const crewSea = new SeaMap(SEA_MAP, walk ?? new WalkMap(SEA_MAP));
  /** What moves in Burnishaw. */
  const harbour = world
    ? new HarbourShow({
        rules: HARBOUR,
        middle: BURNISHAW_AT,
        quay: BURNISHAW_LEVEL.quay,
        cogs: COGS,
        jets: JETS,
        strings: STRINGS,
        stacks: STACKS,
        hall: ENGINE_HALL,
        valve: VALVE,
        outflow: { x: BURNISHAW_AT.x + 52, z: BURNISHAW_AT.z + 72 },
        models,
        ask: (request) => link.askHarbour(request),
        say: (words, lasts) => say(words, lasts),
        play: (effect, x, z) => sound.playAt(effect, x, z),
        splash: (x, z, droplets, power) => splashes.burst(x, z, droplets, power),
        ripple: (x, z) => ripple(x, z),
        stopFishing: () => loop.walk(),
        raise: (model, isRaised) => {
          if (isRaised) crewSea.raised.add(model);
          else crewSea.raised.delete(model);
        },
      })
    : undefined;
  if (harbour) scene.add(harbour.group);
  /** The clocks, the lever, the ice and the Works of Longwhile. */
  const longwhile = world
    ? new LongwhileShow({
        ...LONGWHILE_CLOCKS,
        rules: LONGWHILE_RULES,
        lawn: LONGWHILE_LEVEL.lawn,
        court: LONGWHILE_LEVEL.court,
        ice: LONGWHILE_LEVEL.ice,
        models,
        sparks,
        ask: (request) => link.askLongwhile(request),
        say: (words, lasts) => say(words, lasts),
        play: (effect, x, z, note) =>
          sound.playAt(effect, x, z, note === undefined ? {} : { note }),
        stopFishing: () => loop.walk(),
      })
    : undefined;
  if (longwhile) scene.add(longwhile.group);
  /** The great rod, the trees that ring and the tongs of Thunderhearth. */
  const hearth = world
    ? new ThunderhearthShow({
        rules: THUNDERHEARTH_RULES,
        models,
        sparks,
        isCalm: () => settings.lessFlashing,
        ask: (request) => link.askThunderhearth(request),
        say: (words, lasts) => say(words, lasts),
        play: (effect, x, z, note) =>
          sound.playAt(effect, x, z, note === undefined ? {} : { note }),
        thunder: (near) => sound.thunder(near),
        stopFishing: () => loop.walk(),
      })
    : undefined;
  if (hearth) scene.add(hearth.group);
  /** The chains of light, one's own crystal and what lives in the caverns under Glowering. */
  const glowering = world
    ? new GloweringShow({
        rules: GLOWERING_RULES,
        models,
        sparks,
        isCalm: () => settings.lessFlashing,
        floorAt: (x, z) => footing?.topAt(x, z) ?? 0,
        isWater: (x, z) => walk?.poolAt(x, z) !== undefined && walk.waterAt(x, z) !== undefined,
        isFree: (x, z) => walk?.fits(x, z, 0.2) === true,
        ring: (x, z) => ripplePool(x, z),
        ask: (request) => link.askGlowering(request),
        say: (words, lasts) => say(words, lasts),
        play: (effect, x, z, note) =>
          sound.playAt(effect, x, z, note === undefined ? {} : { note }),
        hasFound: (id) => questLog.places.includes(id),
        stopFishing: () => loop.walk(),
      })
    : undefined;
  if (glowering) scene.add(glowering.group);
  const caveChart = new CaveChart();
  /** What moves within the castle school of Duskquill. */
  const castle = world
    ? new CastleShow({
        rules: DUSKQUILL_RULES,
        library: inRoom(DUSKQUILL_RULES.book.room, 0, 0),
        ask: (request) => link.askSchool(request),
        say: (words, lasts) => say(words, lasts),
        stopFishing: () => loop.walk(),
        middle: inRoom(DUSKQUILL_RULES.stairs.room, 0, 0),
        models,
        play: (effect, x, z) => sound.playAt(effect, x, z),
      })
    : undefined;
  if (castle) scene.add(castle.group);
  /** What hums in the middle of the rock that fell on Nodaway. */
  const heart = world ? new HeartShow(models) : undefined;
  if (heart) scene.add(heart.group);
  if (lineShow) {
    scene.add(lineShow.group);
    const { hud } = lineShow.chase ?? {};
    if (hud) document.body.append(hud.top, hud.buttons);
  }
  /** Which way the camera stood before it looked down the river. */
  let lookedFrom: number | undefined;
  /** Whether the way in to the quay is seen wide just now. */
  let openingWide = false;

  /** Old Bascombe's boat, in which a new character comes in. */
  const opening = new OpeningShow({
    models,
    say: (words, lasts) => say(words, lasts),
    play: (effect) => sound.play(effect),
    ripple: (x, z) => ripple(x, z),
    foam: (x, z, from, to, life) => boats.wake.add(x, z, 0, 0, from, to, life),
    ask: (request) => link.askGuide(request),
    putAway: () => hideCard(),
    turn: (way) => {
      if (crew.aboard) crew.aboard.facing = way;
    },
    offer: () => {
      const { lines, skip, stay } = OPENING.knows;
      noticePanel.open(guidePerson?.name ?? '', lines, guidePerson?.role, undefined, [
        { label: stay, main: true, use: () => noticePanel.close() },
        {
          label: skip,
          use: () => {
            noticePanel.close();
            skipGuide();
          },
        },
      ]);
    },
  });
  scene.add(opening.root);

  /** Every boat on the water. */
  const boats = new Boats(
    {
      models,
      ripple: (x, z) => ripple(x, z),
      splash: (x, z, droplets, power) => splashes.burst(x, z, droplets, power),
      gearAuras,
      wakeOf: (ownerId) => (ownerId === link.id ? look.wake : others.wakeOf(ownerId)),
      acted: (boat, at) => kit.acted(boat.id, boat.beam, at),
    },
    // Those that carry players and no boats come after those that boats are tied to.
    [
      ...[...carriers, ...(daylight?.beasts ?? []), ...(pint?.hulls ?? [])],
      ...[
        ...(lineShow?.backs ?? []),
        ...(harbour?.backs ?? []),
        ...(longwhile?.backs ?? []),
        ...(castle ? [castle.book] : []),
        ...(punts?.hulls ?? []),
        opening,
      ],
    ],
  );
  scene.add(boats.group);

  /** The lift of the Overlock. */
  const lockShow = world
    ? new LockShow({
        rules: OVERLOCK_RULES,
        models,
        say: (words, lasts) => say(words, lasts),
        play: (effect) => sound.play(effect === 'bell' ? 'bell' : 'ropeCreak'),
        darken: () => {
          fade.classList.add('dark');
          wakesAt = seconds + THROUGH_SECONDS;
        },
        boat: (ownerId) => boats.of(ownerId),
        sink: (ownerId, metres) => boats.sink(ownerId, metres),
      })
    : undefined;
  if (lockShow) scene.add(lockShow.group);

  /** Gulls and splashes over the shoals of the open sea, where the room has them. */
  const seaShoals = new SeaShoals({
    models,
    ripple: (x, z) => ripple(x, z),
    splash: (x, z, droplets, power) => splashes.burst(x, z, droplets, power),
    sound: (name, x, z) => sound.playAt(name, x, z),
  });
  /** What this player alone finds: crates and bottles afloat, and buried chests. */
  const seaFinds = new SeaFinds({
    models,
    sparks,
    ripple: (x, z) => ripple(x, z),
    splash: (x, z, droplets, power) => splashes.burst(x, z, droplets, power),
    groundAt: (x, z) => footing?.landAt(x, z),
    opened: () => chestOpened(),
  });
  /** The pale light that settles about the Fen. */
  const driftingLight = new DriftingLight(sparks);
  const buoys = new Buoys({
    models,
    sparks,
    poolLevel,
    isUnder: (x, z) => boats.isOver(x, z),
    ownId: () => link.id,
  });
  /** What only the small places have: trees to shake, moths to catch. */
  const midway = new Midway({
    models,
    sparks,
    ripple: (x, z) => ripple(x, z),
    splash: (x, z, droplets, power) => splashes.burst(x, z, droplets, power),
    sound: (name, x, z) => sound.playAt(name, x, z),
    poolLevel,
    ask: (request) => link.askMidway(request),
    say: (words, lasts) => say(words, lasts),
    stopFishing: () => loop.walk(),
    traps: () => trapBook.all,
    emptyTraps: () => link.askTrap({ type: 'empty' }),
    chooseTrap: () => {
      if ((bagPanel.view?.traps.length ?? 0) === 0) {
        say('You have no trap yet. Abel Creel has a first one, across the bridge.', 5);
        return;
      }
      openBag('bag');
      bagPanel.turnTo('traps');
    },
    groundAt: (x, z) => footing?.landAt(x, z),
    hasTaken: (quest) => questLog.hasTaken(quest),
    facing: () => facing,
    swing: (way) => {
      facing = way;
      player.rotation.y = way;
      character.swingNet();
    },
    swingOther: (id) => others.swingNet(id),
    whereIs: (id) => (id === link.id ? player.position : others.whereIs(id)),
  });
  /** The lid, the vane and the lines of Quarterholm. */
  const quarterholm = new Quarterholm({
    models,
    sparks,
    sound: (name, x, z, note) => sound.playAt(name, x, z, note === undefined ? {} : { note }),
    say: (words, lasts) => say(words, lasts),
  });
  /** Fish one can see, in every water, as the room says. */
  const passers = new Passers({
    poolAt: poolLevel,
    isLava,
    isLamp,
    ripple: (x, z) => ripple(x, z),
    flick: (x, z) => splashes.burst(x, z, 3, 0.55),
  });
  scene.add(
    passers.group,
    seaShoals.group,
    seaFinds.group,
    driftingLight.group,
    buoys.group,
    midway.group,
  );
  scene.add(quarterholm.group);
  /** The diving birds, and the hand that sends the player's own out. */
  const birds = new BirdShow({
    models,
    sparks,
    ribbons,
    passers,
    ownId: () => link.id,
    walk: () => walk,
    poolAt: poolLevel,
    waveAt: (x, z) => waveHeight(x, z, seconds),
    splash: (x, z, droplets, power) => splashes.burst(x, z, droplets, power),
    ripple: (x, z) => ripple(x, z),
    play: (effect, options) => sound.play(effect, options),
    playAt: (effect, x, z) => sound.playAt(effect, x, z),
    say: (words, lasts) => say(words, lasts),
    ask: (request) => link.askBird(request),
    begins: () => hideCard(),
    brought: (fish) => showBrought(fish),
    changed: () => birdChanged(),
    read: readStored,
    write: writeStored,
    isTouch: () => touch.visible,
  });
  scene.add(birds.group);
  /** The animals won by kindness: those that wait somewhere, at somebody's heel and aboard. */
  const petShow = new PetShow({
    models,
    ownId: () => link.id,
    groundAt: (x, z) => footing?.topAt(x, z),
    roomAt: (x, z) => (walk?.fits(x, z) ? footing?.topAt(x, z) : undefined),
    waveAt: (x, z) => waveHeight(x, z, seconds),
    boatOf: (ownerId) => (boats.isCarrier(ownerId) ? undefined : boats.of(ownerId)?.boat),
    isCarrier: (ownerId) => boats.isCarrier(ownerId),
    deckAt: (ownerId, x, z, turn, out) => boats.deckAt(ownerId, x, z, turn, out),
    play: (effect) => sound.play(effect),
    playAt: (effect, x, z) => sound.playAt(effect, x, z),
    say: (words, lasts) => (petPanel.isOpen ? petPanel.say(words) : say(words, lasts)),
    ask: (request) => link.askPet(request),
    changed: () => {
      petPanel.changed();
      bagPanel.refresh();
    },
    won: (kind) => {
      sound.play('questDone');
      // One out of a tale has a name, and is still talking when he comes along.
      if (kind.meets.asks.by === 'tale') {
        say(kind.won, HELM_NOTE_SECONDS);
        return;
      }
      petPanel.askName(kind.id);
      petPanel.say(kind.won);
    },
  });
  scene.add(petShow.group);
  /** What quests put in the world for this player, and the stones of the puzzles. The gallery has none. */
  const questThings = world
    ? new QuestThings({ models, sparks, groundAt: (x, z) => footing?.landAt(x, z) })
    : undefined;
  if (questThings) scene.add(questThings.group);

  /** What large places are heard by, part by part. */
  const placeSounds = new PlaceSounds((effect, x, z, size) => sound.playAt(effect, x, z, { size }));

  /** Cold, storm and depth: the line, the edge closing in, and what is worn against them. */
  const hazardDesk = new HazardDesk({
    rules: HAZARDS,
    character,
    sparks,
    ask: (request) => link.askHazard(request),
    say: (words) => say(words, HELM_NOTE_SECONDS),
    sayAtStall: (words) => bagPanel.say(words),
    changed: () => bagPanel.refresh(),
    placeName: (id) => placeNamed(SEA, id)?.name,
    play: (effect) => sound.play(effect),
    wakes: () => {
      fade.classList.add('dark');
      wakesAt = seconds + WAKE_SECONDS;
    },
    read: readStored,
    write: writeStored,
  });
  const rig = new CameraRig();
  const seaMiddle = new THREE.Vector3();
  const farInView = new THREE.Vector3();
  const sun = new Sun(scene);
  const pipeline = new PixelPipeline(scene, rig.camera, { forceWebGL: params.has('gl') });
  if (world) world.prepare = (thing) => pipeline.prepare(thing);
  /** What hides the player turns see-through. */
  const behind = world
    ? new BehindHouses(scene, world.houses, world.thicket, player, line.object, (thing) =>
        pipeline.prepare(thing),
      )
    : undefined;
  const sky = new Sky(scene, sun, pipeline, water, lamps);
  const startHour = Number(params.get('hour'));
  if (params.has('hour') && Number.isFinite(startHour)) sky.setHour(startHour);
  /** Where others walk on an old way that this player has not earned, and the map this player walks by. */
  const planks = world ? new Planks(walk) : undefined;
  let waysNow: WalkMap | undefined;
  if (planks) scene.add(planks.mesh);
  /** What flies about other players, as much of it as Settings allows. */
  const theirSparks = thinned(sparks, () => settings.sparks);
  /** Animals of the sea that had hold of a float, the player's or somebody else's. */
  const letGo = new LetGo({
    splash: (x, z, droplets, power) => splashes.burst(x, z, droplets, power),
    ripple: (x, z) => ripple(x, z),
  });
  scene.add(letGo.group);
  const others = new OtherPlayers(
    {
      parts: models,
      rides: () => glides.rides,
      bobbers,
      makeKite,
      sparks: theirSparks,
      ripple: (x, z) => ripple(x, z),
      splash: (x, z, droplets, power) => splashes.burst(x, z, droplets, power),
      time: () => timeOfDay(sky.hour),
      letGo: (model, at, person) => letGo.show(model, at, person),
      levelUp: (x, y, z) => levelUpBurst(theirSparks, x, y, z),
      special: (x, y, z, colors, big) => specialBurst(theirSparks, x, y, z, colors, big),
      called: (id, called, at) =>
        callOut(chatPanel.isMuted(id) ? { daft: called.daft } : called, at, {
          say: (words) => others.say(id, words, false),
          sparks: theirSparks,
          sound: (name) => sound.playOthers(name, at.x, at.z),
        }),
      acted: (id, act, at) =>
        actOut(act, at, {
          say: (words) => others.say(id, words, false),
          sparks: theirSparks,
          sound: (name) => sound.playOthers(name, at.x, at.z),
          right,
        }),
      auras,
      gearAuras,
      news: (id, words, about) => chatPanel.news(words, id, about),
      wonder: (id, rarity, name, whose) => {
        if (!chatPanel.isMuted(id) && !guided()) wonderBanner(rarity, name, whose);
      },
      groundAt: (x, feet, z) =>
        isIndoors(z) ? 0 : (planks?.heightAt(x, z, waysNow) ?? footing?.heightAt(x, feet, z)),
      highestAt: (x, _feet, z) =>
        isIndoors(z) ? 0 : (planks?.heightAt(x, z, waysNow) ?? footing?.topAt(x, z)),
      sound: (name, x, z, size, note) =>
        sound.playOthers(name === 'plunk' && isLava(x, z) ? 'sizzle' : name, x, z, {
          size,
          ...(note !== undefined && { note }),
        }),
      lights: () => settings.sparks !== 'none',
      deckAt: (ownerId, x, z, way, out) => boats.deckAt(ownerId, x, z, way, out),
      bobberAt: (aboard, spot) => {
        const under = boats.carrierOf(aboard);
        return under ? toSea(under.at, spot.x, spot.z) : spot;
      },
      hides: (aboard) => pint?.hides(aboard) === true,
      sees: (inside, x, z) => {
        const { position } = player;
        if (isIndoors(position.z)) return floorAt(position)?.sees(inside, x, z) === true;
        return inside === (deepFloor(position.x, position.z) ?? '');
      },
    },
    CAST_RULES.flightSeconds,
    pipeline.unreflected,
  );
  scene.add(others.group);
  others.names.append(nameLayer);
  // The people of every island, each in their own spot. The gallery has none.
  const townsfolk = world
    ? new Townsfolk(models, TOWNSFOLK.people, TOWNSFOLK.greetReach, others.names)
    : undefined;
  if (townsfolk) scene.add(townsfolk.group);
  /** Whoever goes about their day in a town, by the hour alone. */
  /** Those who are about at some hours only, or in some weathers. */
  const COMERS = TOWNSFOLK.people.filter(({ comes, stays }) => comes ?? stays);
  const walkers = world ? new WalkersShow(models) : undefined;
  if (walkers) scene.add(walkers.group);
  // The guild statues' plates, on the clerk's square.
  const statues = world ? new Statues(others.names) : undefined;
  let statuesShown = '';
  if (statues) scene.add(statues.group);
  /** The aquarium hall the player is in, when they are in one. */
  const curator = TOWNSFOLK.people.find((person) => person.id === AQUARIUM.keeper.person);
  const hall =
    world && curator
      ? new HallScene(
          AQUARIUM,
          models,
          curator,
          TOWNSFOLK.greetReach,
          others.names,
          new HallCaller(
            AQUARIUM,
            models,
            TOWNSFOLK.people,
            TOWNSFOLK.greetReach,
            others.names,
            nameOfFish,
          ),
        )
      : undefined;
  if (hall) scene.add(hall.group);
  /** The altar's grotto under Tidelight Knoll, when the player is down there. */
  const altarKeeper = TOWNSFOLK.people.find(({ id }) => id === ALTAR.grotto.keeper.person);
  const grotto =
    world && altarKeeper
      ? new GrottoScene(ALTAR, models, altarKeeper, TOWNSFOLK.greetReach, others.names)
      : undefined;
  if (grotto) scene.add(grotto.group);
  /** The floor of the sea's own map, far from all of it, that a spot is on, if it is on one. */
  const deepFloor = (x: number, z: number): 'hold' | 'bellows' | undefined => {
    const floor = insideOf(x, z);
    return floor === 'hold' || floor === 'bellows' ? floor : undefined;
  };
  /** The indoor floor that a spot is on, if it is on one. */
  const floorAt = ({ x, z }: { x: number; z: number }): Indoors | undefined => {
    const floor = insideOf(x, z);
    return floor === 'grotto' ? grotto : floor === 'hall' ? hall : undefined;
  };
  /** Mistmere Fen's own: its bell, and the village the water remembers. The gallery has none. */
  const fen = world ? new FenShow(models, lampLevel) : undefined;
  const bank = world ? new MistBank() : undefined;
  /** When the spirit bell was last rung, and what comes of it. */
  const bell = new BellWatch(BELL);
  const bellCount = new BellCount(BELL.rings);
  /** The great fish that come by, and the player's own line on one. The gallery has none. */
  const hunts = world
    ? new HuntsShow({
        models,
        splash: (x, z, droplets, power) => splashes.burst(x, z, droplets, power),
        ripple: (x, z) => ripple(x, z),
        spark: (spark) => sparks.add(spark),
        playAt: (effect, x, z, note) => {
          // What is heard from far off is heard from that side.
          const { x: atX, z: atZ } = player.position;
          const far = Math.hypot(x - atX, z - atZ);
          const share = far > HEARD_FROM ? HEARD_FROM / far : 1;
          if (far > HEARD_FROM * 4) return;
          const spot = { x: atX + (x - atX) * share, z: atZ + (z - atZ) * share };
          sound.playAt(effect, spot.x, spot.z, note === undefined ? {} : { note });
        },
        play: (effect) => sound.play(effect),
        shake: (pixels, lasts) => {
          if (!settings.lessFlashing) feel.shake(pixels, lasts);
        },
        ground: (x, z) => footing?.topAt(x, z),
        heatproof: () => RODS.find(({ id }) => id === loop.rodId)?.heatproof === true,
        ask: (request) => link.askHunt(request),
        throwLine: (x, z) => {
          greatHook = hunts?.hook ?? bossHook;
          throwAtGreat(x, z);
        },
        bringIn: () => bossLineIn(),
        say: (words, lasts) => say(words, lasts),
        news: (words) => chatPanel.news(words),
        announce: (heading, title, lines) =>
          banner.announce(heading, title, lines, () => sound.play('page')),
        strength: () => RODS.find(({ id }) => id === loop.rodId)?.stats.strength ?? 0,
        casts: () =>
          castRulesWith(
            CAST_RULES,
            RODS.find(({ id }) => id === loop.rodId),
          ).distance.most,
        knows: (fishId) => bookPanel.has(fishId),
        level: () => shownLevel ?? 1,
        hears: () => settings.sightings,
        held: () => {
          const bag = bagPanel.view;
          return bag && bag.fish.length >= bag.capacity
            ? 'Your bag is full. Sell fish at the merchant, or let one go.'
            : undefined;
        },
      })
    : undefined;
  if (hunts) {
    scene.add(hunts.group, hunts.light);
    document.body.append(hunts.hud.top, hunts.hud.line);
  }
  const voices = new Voices(others.names);
  const blueLight = world ? new BlueLight(sparks) : undefined;
  if (blueLight) scene.add(blueLight.group);
  /** The blue light that hangs now, by its place in the list. */
  let lightHere: number | undefined;
  /** Until this page second the player is only just waking at the shrine. */
  let wakesAt = 0;
  /** The Whistling Arches: the one that hums, and the player's own run through them. The gallery has none. */
  const arches = world
    ? new ArchesShow({
        models,
        sparks,
        ripple: (x, z) => ripple(x, z),
        playAt: (effect, x, z, options) => sound.playAt(effect, x, z, options),
        play: (effect, options) => sound.play(effect, options),
        say: (words) => say(words),
        announce: (heading, title, lines) => banner.announce(heading, title, lines),
        kept: {
          read: () => readStored(ARCHES_RUN_STORE),
          write: (track) => writeStored(ARCHES_RUN_STORE, track),
        },
      })
    : undefined;
  if (arches) scene.add(arches.group);
  /** The rounds by boat: of the crown of Stormcrown, of the bells of the Sunken Choir, and of Soundings. */
  const roundOf = (round: Round, store: string): RingShow =>
    new RingShow({
      round,
      models,
      sparks,
      play: (effect, options) => sound.play(effect, options),
      say: (words, lasts) => say(words, lasts),
      announce: (heading, title, lines) => banner.announce(heading, title, lines),
      prepare: (thing) => pipeline.prepare(thing),
      kept: { read: () => readStored(store), write: (track) => writeStored(store, track) },
    });
  const ring = world ? roundOf(CROWN, RING_RUN_STORE) : undefined;
  const bells = world ? roundOf(BELLS, BELLS_RUN_STORE) : undefined;
  const rope = world ? roundOf(ROPE, ROPE_RUN_STORE) : undefined;
  if (ring && bells && rope) scene.add(ring.group, bells.group, rope.group);
  const ARCHES_AT = placeNamed(SEA, ARCHES.place) ?? { x: 0, z: 0 };
  document.body.append(bellCount.element);
  if (fen && bank) scene.add(fen.group, fen.lamplight, bank.group);
  /** The clock of Stopclock and the scales of the Weighhouse, as they stand for this player. */
  const works = new WorksDesk({
    hour: () => sky.hour,
    seconds: () => seconds,
    records: () => questLog.records,
    best: (fishId) =>
      Math.max(
        0,
        ...bookPanel.records
          .filter((record) => fishId === undefined || record.fishId === fishId)
          .map(({ heaviestGrams }) => heaviestGrams),
      ),
    heaviest: () => heaviestForStone(bookPanel.records),
    picture: (fishId) => fishPicture(fishId),
    askHands: (request) => link.askHands(request),
    askScales: (request) => link.askScales(request),
    askBoard: (request) => link.askBoard(request),
    openBoard: (fishId) => openBoard({ type: 'fish', fishId }),
    say: (words) => say(words),
    sound: (name) => sound.play(name),
    beforePanel: () => {
      if (loop.busy) return false;
      loop.walk();
      shutPanels();
      // The stone goes by the heaviest fish in the book.
      link.askBook();
      return true;
    },
  });
  document.body.append(works.hands.element, works.scales.element);
  /** Hush, the Moon Basin, the Toll Rock and the Toe. */
  const late = new LateDesk({
    rules: LATE,
    models,
    seconds: () => seconds,
    ask: (request) => link.askLate(request),
    say: (words, lasts) => say(words, lasts),
    play: (effect) => sound.play(effect),
    playAt: (effect, x, z) => sound.playAt(effect, x, z),
    splash: (x, z, droplets, power) => splashes.burst(x, z, droplets, power),
    ripple: (x, z) => ripple(x, z),
    shake: (pixels, lasts) => {
      if (!settings.lessFlashing) feel.shake(pixels, lasts);
    },
    hush: (share) => sound.hush(share),
    picture: (fishId) => fishPicture(fishId),
    beforePanel: () => {
      if (loop.busy) return false;
      loop.walk();
      shutPanels();
      return true;
    },
  });
  document.body.append(late.moons.element, late.toll.element);
  if (world) scene.add(late.group);
  /** The page of Firsts, and the pennants on the water. */
  const firsts = new FirstsDesk({
    models,
    say: (words, lasts) => say(words, lasts),
    changed: () => {
      bookPanel.refresh();
      bagPanel.refresh();
    },
  });
  if (world) scene.add(firsts.group);
  /** The card at one's feet, the chair of the Telling, and one's own outlines in the long hall. */
  const unlanded = new UnlandedDesk({
    models,
    now: () => Date.now(),
    ask: (request) => link.askUnlanded(request),
    say: (words, lasts) => say(words, lasts),
    play: (effect) => sound.play(effect),
    isGround: (x, y, z) => Math.abs((footing?.topAt(x, z) ?? Number.POSITIVE_INFINITY) - y) < 0.2,
    beforePanel: () => {
      if (loop.busy) return false;
      loop.walk();
      shutPanels();
      return true;
    },
  });
  document.body.append(unlanded.card.element, unlanded.telling.element);
  if (world) scene.add(unlanded.group);
  /** And from inside: her rooms, the pepper, the rope. */
  const inn =
    swallow &&
    new SwallowDesk({
      models,
      show: swallow,
      ask: (request) => link.askSwallow(request),
      say: (words, lasts) => say(words, lasts),
      play: (effect) => sound.play(effect),
      splash: (x, z, droplets, power) => splashes.burst(x, z, droplets, power),
      shake: (pixels, lasts) => {
        if (!settings.lessFlashing) feel.shake(pixels, lasts);
      },
      darken: (lasts) => {
        fade.classList.add('dark');
        wakesAt = seconds + lasts;
      },
    });
  if (inn) scene.add(inn.rooms.group);
  /** The star, the finds on the shore, the bucket and the goal of every sea. */
  const comforts = new ComfortDesk({
    rules: COMFORTS,
    models,
    sparks,
    ask: (request) => link.askComforts(request),
    say: (words, lasts) => say(words, lasts),
    play: (effect) => sound.play(effect),
    announce: (heading, title, lines) => banner.announce(heading, title, lines),
    ground: (x, z) => footing?.topAt(x, z),
    water: () => {
      const { x, z } = player.position;
      // Ahead if there is water, and else to whichever side has some.
      for (const turn of [0, 45, -45, 90, -90, 135, -135, 180]) {
        const way = facing + (turn * Math.PI) / 180;
        for (let far = 5; far < COMFORTS.bucket.far; far++) {
          const at = { x: x + Math.sin(way) * far, z: z + Math.cos(way) * far };
          if (walk?.waterAt(at.x, at.z) && walk.castReaches(x, z, at.x, at.z)) return at;
        }
      }
      return undefined;
    },
    changed: () => {
      if (nowPanel.isOpen) nowPanel.refresh();
    },
  });
  if (world) scene.add(comforts.group);
  /** Rides down by glider, and what two or more do together on the south beach. */
  const gliderPortraits = new ModelPortraits(
    pipeline.renderer,
    (id) => models.spawn(`glider-${id}`),
    { ...GLIDER_PICTURE, scale: 'fit', from: [4, 6, 7] },
  );
  const glides = new GlideShow({
    models,
    character,
    ground: (x, z) => footing?.topAt(x, z),
    worn: () => look.glider,
    wear: (id) => {
      look = { ...look, glider: id };
      character.setLook(look);
      link.setLook(look);
      glides.panel.refresh();
    },
    progress: (earn) => earnProgress(earn, { fish: FISH, book: BOOK }, bookPanel.records, deeds()),
    picture: async (id) => {
      while (!models.ready(`glider-${id}`)) await new Promise((then) => setTimeout(then, 100));
      return gliderPortraits.get(id);
    },
    ask: (request) => link.askGlide(request),
    say: (words) => say(words),
    play: (effect) => sound.play(effect),
    announce: (heading, title, lines) => banner.announce(heading, title, lines),
    makeWay: () => {
      if (loop.busy) return false;
      loop.walk();
      shutPanels();
      link.askBook();
      return true;
    },
  });
  /** Clothes that help, what comes in by itself, and what boats have of their own. */
  const kit = new KitDesk({
    sparks,
    me: () => link.id ?? '',
    ask: (request) => link.askKit(request),
    play: (request) => link.askPlay(request),
    say: (words) => say(words),
    brought: (words) => cameUp(words),
    sound: (effect, options) => sound.play(effect, options),
    soundAt: (effect, x, z, options) => sound.playAt(effect, x, z, options),
    announce: (heading, title, lines) => banner.announce(heading, title, lines),
    animal: () => {
      const own = petShow.pets.find((one) => one.along);
      return own?.name || (own && petKind(PETS, own.kind)?.name) || 'Your animal';
    },
    panel: {
      progress: (earn) =>
        earnProgress(earn, { fish: FISH, book: BOOK }, bookPanel.records, deeds()),
      clothes: async (part, style) =>
        isEffect(part) ? undefined : lookPortraits.get(part, { ...look, [part]: style }),
      rod: (id) => pictureOf(rodPicture(id), ROD_PICTURE),
      boat: (id) => pictureOf(boatPortraits.get(id), BOAT_PICTURE),
    },
    facts: () => {
      const bag = bagPanel.view;
      const own = petShow.pets.find((one) => one.along);
      return {
        level: shownLevel ?? 1,
        isShown: (power) => isWornOpenly(power, look),
        rods: bag?.rods ?? [],
        inHand: loop.rodId,
        animal: own && { name: own.name || (petKind(PETS, own.kind)?.name ?? '') },
        isAwake: seconds - landedAt < ASIDE.awake,
        boats: bag?.boats ?? [],
        coats: [...new Set((bag?.fish ?? []).flatMap(({ coat }) => coat ?? []))],
      };
    },
  });
  /** When the player last landed a fish by hand, in page seconds. */
  let landedAt = Number.NEGATIVE_INFINITY;
  document.body.append(kit.panel.element);
  const propRods = new PropRods({
    models,
    bobbers,
    flightSeconds: CAST_RULES.flightSeconds,
    ground: (x, z) => footing?.topAt(x, z),
  });
  if (world) scene.add(propRods.group);
  const together = new TogetherShow({
    rules: TOGETHER,
    models,
    names: {
      title: TITLES.find(({ id }) => id === TOGETHER.bench.title)?.name ?? '',
      boat: BOATS.find(({ id }) => id === TOGETHER.raft.boat)?.name ?? '',
      glider: GLIDER_STYLES.find(({ earn }) => earn?.by === 'together')?.name ?? '',
    },
    me: () => link.id ?? '',
    ask: (request) => link.askTogether(request),
    say: (words) => say(words),
    play: (effect) => sound.play(effect),
    announce: (heading, title, lines) => banner.announce(heading, title, lines),
    ground: (x, z) => footing?.topAt(x, z),
    makeWay: () => {
      if (loop.busy) return false;
      loop.walk();
      shutPanels();
      return true;
    },
  });
  if (world) scene.add(glides.group, together.group);
  const makeRoom = (): boolean => {
    if (loop.busy) return false;
    loop.walk();
    shutPanels();
    return true;
  };
  /** Fireworks and toys, everybody's, and the draughts board on the green. */
  const toys = new ToyShow({
    me: () => link.id ?? '',
    ask: (request) => link.askToy(request),
    say: (words) => say(words),
    coins: () => bagPanel.view?.coins ?? 0,
    at: (id) =>
      id === link.id ? player.position : others.all.find((other) => other.id === id)?.at,
    ground: (x, z) => footing?.topAt(x, z) ?? 0,
    isMuted: (id) => chatPanel.isMuted(id),
    others: () => settings.fireworks,
    lessFlashing: () => settings.lessFlashing,
    play: (effect, isMine, x, z) => (isMine ? sound.play(effect) : sound.playOthers(effect, x, z)),
    makeWay: makeRoom,
  });
  scene.add(toys.group);
  const draughts = new DraughtsDesk({
    rules: DRAUGHTS,
    house: TOWNSFOLK.people.find(({ id }) => id === DRAUGHTS.house.person)?.name ?? '',
    ask: (request) => link.askDraughts(request),
    say: (words, lasts) => say(words, lasts),
    play: (effect) => sound.play(effect),
    position: () => player.position,
    makeWay: makeRoom,
  });
  /** The festival that is on, the gifts of the day, and what two do together. */
  const festival = new FestivalDesk({
    festivals: FESTIVALS,
    daily: DAILY,
    models,
    sparks,
    askFestival: (request) => link.askFestival(request),
    askDaily: (request) => link.askDaily(request),
    say: (words, lasts) => say(words, lasts),
    brought: (words) => cameUp(words),
    play: (effect) => sound.play(effect),
    announce: (heading, title, lines) => banner.announce(heading, title, lines),
    ground: (x, z) => footing?.topAt(x, z),
    isBeside: (at, reach) =>
      others.all.some((other) => Math.hypot(other.at.x - at.x, other.at.z - at.z) <= reach),
    // A new player has their first lesson before any news.
    isFree: () =>
      island !== undefined && !guided() && !loop.busy && !panelIsOpen() && !card.visible,
    level: () => shownLevel ?? 1,
    open: (tab) => openToday(tab),
    changed: () => {
      if (nowPanel.isOpen) nowPanel.refresh();
      todayPanel.refresh();
    },
    answer: (words) => {
      if (todayPanel.isOpen) todayPanel.say(words);
      return todayPanel.isOpen;
    },
  });
  if (world) scene.add(festival.group);
  const todayPanel = new TodayPanel({
    rules: DAILY,
    askDaily: (request) => link.askDaily(request),
    askFestival: (request) => link.askFestival(request),
    askPeople: (request) => link.askPeople(request),
    stuff: (id) => smallIcon(id, 3),
    fish: (fish, isBig) => {
      const species = FISH.find(({ id }) => id === fish.fishId);
      const scale = pictureScale() * (isBig ? 2 : 1);
      return species && modelPicture(smallFish().get(species, fish), SMALL, scale);
    },
    ware: (ware, isBig) => warePicture(ware, isBig),
    facts: () => ({
      gifts: festival.gifts,
      untilTomorrow: festival.untilTomorrow,
      level: shownLevel ?? 1,
      now: festival.now,
      next: festival.next,
      together: festival.together,
      stands: festival.stands,
      isAtStall: festival.isAtStall(player.position.x, player.position.z),
      deed: festival.deed.done,
      isAtDoors: festival.isAtDoors(player.position.x, player.position.z),
      looks: market?.looks ?? [],
      caught: bookPanel.records.map(({ fishId }) => fishId),
    }),
  });
  document.body.append(todayPanel.element);
  const openToday = (tab?: TodayTab, friend?: string): void => {
    if (loop.busy) return;
    loop.walk();
    shutPanels();
    link.askBook();
    todayPanel.open(tab, friend);
  };
  const tradeMarks = world
    ? new TradeMarks(others.names, (x, z) => footing?.topAt(x, z))
    : undefined;
  /** Whose waters the player is by: on land the nearest there are. */
  const watersBy = (): string | undefined => {
    const { x, z } = player.position;
    for (let far = 0; far <= 30; far += 6) {
      for (let i = 0; i < 8; i++) {
        const turn = (i * Math.PI) / 4;
        const found = walk?.waterAt(x + Math.sin(turn) * far, z + Math.cos(turn) * far);
        if (found) return found.area;
      }
    }
    return undefined;
  };
  /** The potions and daft drinks that Nell and the inns pour. */
  const drinks = new DrinkSide({
    ask: (request) => link.askDrink(request),
    say: (words, lasts) => say(words, lasts),
    play: (effect) => sound.play(effect),
    level: () => shownLevel ?? 1,
    coins: () => bagPanel.view?.coins ?? 0,
    parts: () => bagPanel.view?.pouch ?? {},
    came: (n) => {
      overheadDue = { kind: 'drink', n };
    },
    hasPassed: (lesson) => school.has(lesson),
    said: () => {
      const { x, y, z } = player.position;
      specialBurst(sparks, x, y + 1.2, z, ALTAR_LIGHT, false);
    },
    changed: () => {
      if (nowPanel.isOpen) nowPanel.refresh();
    },
  });
  const nowPanel = new NowPanel({
    ask: () => {
      link.askBook();
      link.askComforts({ type: 'everySea' });
    },
    openToday: (tab) => openToday(tab),
    picture: (fishId) => smallFishPicture(fishId),
    facts: () => {
      const bag = bagPanel.view;
      const level = shownLevel ?? 1;
      const { x, z } = onSea();
      const shoal = seaShoals.nearest(x, z, 160);
      return {
        time: timeOfDay(sky.hour),
        weather: weatherSeen(),
        season: seasonSeen(),
        level,
        coins: bag?.coins ?? 0,
        rods: bag?.rods ?? [],
        bait: bag?.baits.find(({ id }) => id === bag.bait),
        goal: questLog.goal(),
        opens: unlocksReached(level, level + 1, UNLOCKS),
        records: bookPanel.records,
        area: watersBy(),
        at: { x, z },
        places: seaHeardOf.places,
        visited: landedOn,
        shoal: shoal && { away: shoal.away, wind: windTo({ x, z }, shoal) },
        drinks: drinks.on,
        clothes: kit.on.flatMap((key) => {
          const power = powerOf(key);
          const style =
            power && LOOKS.styles[power.part].find(({ id }) => id === power.style)?.name;
          return power && style ? [{ name: style, words: givesWords(power.gives).join('. ') }] : [];
        }),
        star: comforts.starOn,
        washed: comforts.washedOn,
        run: comforts.run,
        everySea: comforts.everySea,
        today: {
          waits: festival.gifts !== undefined && !festival.gifts.today,
          name: festival.now?.festival.name ?? 'The next festival',
          words: festival.now
            ? `Day ${festival.now.day} of ${festival.now.days}, ${festival.now.festival.where}`
            : `${festival.next?.festival.name}, in ${festival.next?.days} days`,
        },
        events: small?.events.rows ?? [],
      };
    },
  });
  document.body.append(nowPanel.element);
  /** What now? opens from the quest book and from the book of fish. */
  const openNow = (tab?: 'next' | 'biting'): void => {
    if (loop.busy) return;
    loop.walk();
    shutPanels();
    nowPanel.open(tab);
  };
  /** The rooms of the Fen that the bell changes, and its lost folk. The gallery has none. */
  const pastRooms = world ? new PastRooms(models) : undefined;
  const homes = world
    ? new HomeShow({
        models,
        sparks,
        whereIs: (id) => others.whereIs(id),
        play: (effect, options) => sound.play(effect, options),
        say: (words) => say(words, HELM_NOTE_SECONDS),
        announce: (heading, title, lines) =>
          banner.announce(heading, title, lines, () => sound.play('page')),
        ask: (request) => link.askWithin(request),
      })
    : undefined;
  /** What the giant of Emberjaw dreams for this player. */
  const dreams = world
    ? new DreamShow({
        models,
        play: (effect, options) => sound.play(effect, options),
        say: (words) => say(words, HELM_NOTE_SECONDS),
        announce: (heading, title, lines) =>
          banner.announce(heading, title, lines, () => sound.play('page')),
        ask: (request) => link.askWithin(request),
      })
    : undefined;
  if (dreams) scene.add(dreams.group);
  /** The rooms of the temple of Swelter, as they stand for this player. */
  const temple = world
    ? new TempleShow(models, sparks, {
        play: (effect, options) => sound.play(effect, options),
        playAt: (effect, x, z, size) =>
          sound.playAt(effect, x, z, size === undefined ? {} : { size }),
        say: (words) => say(words, HELM_NOTE_SECONDS),
        read: (title, lines) => readNotices(title, lines),
        ask: (request) => link.askTemple(request),
        isDone: (quest) => questLog.isDone(quest),
      })
    : undefined;
  if (temple) scene.add(temple.group);
  if (pastRooms && homes) scene.add(pastRooms.group, homes.group);
  const ownRods = () => {
    const mine = bagPanel.view?.rods ?? [];
    return RODS.filter(({ id }) => mine.includes(id));
  };
  /** Rooms under the ground and behind doors, and the cups on the stream of Coral Steps. The gallery has none. */
  const insides = world
    ? new InsideShow({
        sparks,
        play: (effect) => sound.play(effect),
        playAt: (effect, x, z) => sound.playAt(effect, x, z),
        done: () => ({
          records: questLog.records,
          places: questLog.places,
          time: timeOfDay(sky.hour),
          dreams: dreams?.dreams === true,
          rains: temple?.back ?? [],
          warm: HAZARDS.gear.flatMap(({ id, against }) =>
            bagPanel.view?.keys.includes(id) ? [against] : [],
          ),
          ranks: crewSide.ranks,
          word: market?.knows === true,
          wave: !bossShow?.ray.awake && isDry(STORM, sky.hour, WORLD_RULES.dayLengthSeconds / 24),
          rods: ownRods(),
          songs: songWays(CHOIR, sky.hour),
          moonless: late.isMoonless,
          thirteenth: thirteenthAt(LONGWHILE_RULES.thirteenth, sky.hour) === 'open',
          tune: hearth?.isOpen === true,
          chains: glowering?.open ?? [],
          slab: small?.glass.isUp === true,
          plug: small?.undertow.isPlugOut === true,
          book: small?.lending.out,
          weather: weatherSeen(),
          fought: bossShow?.records.map(({ boss }) => boss) ?? [],
        }),
        word: { ask: () => market?.ask() === true, said: () => market?.said() },
        past: () => pastRooms?.isPast === true,
        dreamt: (room) =>
          room === DREAMS.room
            ? dreams?.look
            : (inn?.rooms.look(room, !swallow?.isOpen) ??
              temple?.look(room) ??
              dangles?.look(room)),
        ask: (request) => link.askDoor(request),
        waits: (door) => door === DANGLES.ride.door,
        say: (words) => say(words, HELM_NOTE_SECONDS),
        darken: (lasts) => {
          fade.classList.add('dark');
          wakesAt = seconds + lasts;
        },
      })
    : undefined;
  const cups = world
    ? new CupShow({
        models,
        sparks,
        ownId: () => link.id,
        ripple: (x, z) => ripple(x, z),
        splash: (x, z, droplets, power) => splashes.burst(x, z, droplets, power),
        playAt: (effect, x, z) => sound.playAt(effect, x, z),
        play: (effect) => sound.play(effect),
        say: (words) => say(words),
        announce: (heading, title, lines) =>
          banner.announce(heading, title, lines, () => sound.play('page')),
        ask: (request) => link.askCup(request),
      })
    : undefined;
  if (cups) scene.add(cups.group);
  /** The old lamps of Lanternquay, and the flame that is carried from one to the next. */
  const lampShow = world
    ? new LampShow({
        models,
        sparks,
        playAt: (effect, x, z) => sound.playAt(effect, x, z),
        play: (effect) => sound.play(effect),
        say: (words) => say(words),
        announce: (heading, title, lines) =>
          banner.announce(heading, title, lines, () => sound.play('questDone')),
        ask: (request) => link.askLamp(request),
        knowsTenth: () => questLog.places.includes(LAMP_ROUND.tenth.found),
      })
    : undefined;
  if (lampShow) scene.add(lampShow.group);
  /** Those who sit in the Unpaid Bill, over Lashings, and the round one serves them. */
  const bill = world
    ? new BillShow({
        models,
        sparks,
        playAt: (effect, x, z, note) => sound.playAt(effect, x, z, { note }),
        play: (effect) => sound.play(effect),
        say: (words) => say(words, HELM_NOTE_SECONDS),
        announce: (heading, title, lines) =>
          banner.announce(heading, title, lines, () => sound.play('questDone')),
        ask: (request) => link.askBill(request),
      })
    : undefined;
  if (bill) scene.add(bill.group);
  /** The caves under the old islands. */
  const caves = world
    ? new CaveShow({
        models,
        sparks,
        play: (effect) => sound.play(effect),
        playAt: (effect, x, z) => sound.playAt(effect, x, z),
        say: (words) => say(words, HELM_NOTE_SECONDS),
        read: (title, lines) => noticePanel.open(title, lines),
        tremble: () => {
          if (!settings.lessFlashing) feel.shake(1, 0.4);
        },
        ask: (request) => link.askCave(request),
        splash: (x, z, droplets, power) => splashes.burst(x, z, droplets, power),
        ripple: (x, z) => ripple(x, z),
        dream: () => dreams?.word,
      })
    : undefined;
  if (caves) scene.add(caves.group);
  const flameTip = new THREE.Vector3();
  const hourThings = world ? new HourThings(models) : undefined;
  if (hourThings) scene.add(hourThings.group);
  const longBeam = world ? new LongBeam() : undefined;
  if (longBeam) scene.add(longBeam.group);
  /** The spyglass on top of the lighthouse. */
  const glass = new Lookout();
  /** The room the player is in, by its id, as the picture was last set for it. */
  let roomShown: string | undefined;
  let withinShown = false;
  /** How much nearer the camera is for it. */
  let roomZoom = 1;
  /** Where the arrow of the player's own cup points: at it, or at the door to the floor it is on. */
  const cupTarget = (): THREE.Vector3 | undefined => {
    const at = cups?.at ?? homes?.at;
    const door = at && insides?.wayTo(player.position, at);
    return door ? doorTarget.set(door.x, player.position.y + OVER_PLACE, door.z) : at;
  };
  const doorTarget = new THREE.Vector3();
  /** What moves on the small places. The gallery has none. */
  const isles = world
    ? new IslesShow(
        models,
        {
          splash: (x, z, droplets, power) => splashes.burst(x, z, droplets, power),
          ripple: (x, z) => ripple(x, z),
          playAt: (effect, x, z, note, size) => sound.playAt(effect, x, z, { note, size }),
          say: (words) => say(words),
          thunder: (near) => sound.thunder(near),
          calm: () => settings.lessFlashing,
          tremble: () => {
            if (!settings.lessFlashing) feel.shake(1, 0.4);
          },
        },
        sparks,
        works.state,
      )
    : undefined;
  if (isles) scene.add(isles.group);
  // What goes into the cloud or comes out of it throws puffs of it, and no water.
  splashes.instead = (x, z, count) => {
    const many = Math.min(9, 2 + Math.round(count / 2));
    if (isles?.clouds && inside(CLOUD_AT, x, z)) isles.clouds.puff(x, BLUFF.cloud, z, many);
    else if (isles?.highlorn && inside(OLD_CLOUD, x, z)) isles.highlorn.puff(x, z, many);
    else if (isles?.nodaway && inside(STAR_BAY, x, z)) isles.nodaway.sparkle(x, z, many);
    else return false;
    sound.playAt('cloudPuff', x, z);
    return true;
  };
  /** Frostspire Reach: its ice, its lantern, its slide and its air. */
  const frost = world
    ? new FrostShow(
        models,
        sparks,
        {
          ask: (request) => link.askFrost(request),
          say: (words, lasts) => say(words, lasts),
          play: (effect) => sound.play(effect),
          playAt: (effect, x, z, size) => sound.playAt(effect, x, z, { size }),
          tremble: () => {
            if (!settings.lessFlashing) feel.shake(1, 0.4);
          },
          owns: (id) => bagPanel.view?.bobbers.includes(id) === true,
        },
        FROST.sky,
      )
    : undefined;
  /** Swelter: its leaf, its rain by the clock and all that it sets running, and the garden of the night. */
  const swelter = world
    ? new SwelterShow(models, sparks, {
        say: (words, lasts) => say(words, lasts),
        playAt: (effect, x, z, size) =>
          sound.playAt(effect, x, z, size === undefined ? {} : { size }),
        play: (effect) => sound.play(effect),
        pour: (request) => link.askPour(request),
        pick: (request) => link.askHazard(request),
        self: () => link.id,
        worn: () => character.wornSuit,
        prepare: (thing) => pipeline.prepare(thing),
      })
    : undefined;
  if (swelter) isles?.group.add(swelter.group);
  /** The Stormcrown Isles: the seventh wave, the basins it fills, and lightning on the glass. */
  const storm = world
    ? new StormShow(STORM, GLASS_POOL, models, sparks, {
        say: (words, lasts) => say(words, lasts),
        playAt: (effect, x, z, size) =>
          sound.playAt(effect, x, z, size === undefined ? {} : { size }),
        play: (effect) => sound.play(effect),
        ask: (request) => link.askStorm(request),
        prepare: (thing) => pipeline.prepare(thing),
      })
    : undefined;
  if (storm) isles?.group.add(storm.group);
  /** The drowned city under the Sunken Choir, whose water goes where the song wants it. */
  const city = world
    ? new CityShow(CHOIR, models, sparks, {
        say: (words, lasts) => say(words, lasts),
        playAt: (effect, x, z, size) =>
          sound.playAt(effect, x, z, size === undefined ? {} : { size }),
        play: (effect) => sound.play(effect),
        light: () => link.askChoir({ type: 'light' }),
        held: () => bossShow?.crab.held,
        hush: () => (bossShow?.crab.awake ? 1 : (island?.crab.stir ?? 0)),
        hasDone: (quest, steps) => hasReached(questLog.records, quest, steps),
      })
    : undefined;
  if (city) isles?.group.add(city.group);
  /** The isles that hang from the clouds, and what the sea under them has of them. */
  const dangles = world
    ? new DanglesShow(DANGLES, models, {
        say: (words, lasts) => say(words, lasts),
        play: (effect) => sound.play(effect),
        playAt: (effect, x, z) => sound.playAt(effect, x, z),
        ask: (request) => link.askDangles(request),
        shake: (pixels, lasts) => {
          if (!settings.lessFlashing) feel.shake(pixels, lasts);
        },
        darken: (lasts) => {
          fade.classList.add('dark');
          wakesAt = seconds + lasts;
        },
        ownId: () => link.id,
        prepare: (thing) => pipeline.prepare(thing),
        wantsBait: () => questLog.isAt('cloud'),
      })
    : undefined;
  const danglesSea = world ? new DanglesSea(DANGLES, models, (x, z) => ripple(x, z)) : undefined;
  if (dangles) isles?.group.add(dangles.group);
  if (danglesSea) isles?.group.add(danglesSea.group);
  /** The Ink under the Godsdeep, and the line that is let down there. */
  const ink = world
    ? new DeepShow(GODSDEEP, models, sparks, {
        say: (words, lasts) => say(words, lasts),
        playAt: (effect, x, z) => sound.playAt(effect, x, z),
      })
    : undefined;
  if (ink) isles?.group.add(ink.group);
  /** The Draught, and the seven in the Dormitory. */
  const ledges = world
    ? new LedgeShow(LEDGE_RULES, models, {
        say: (words, lasts) => say(words, lasts),
        play: (effect) => sound.play(effect),
        ask: (request) => link.askLedges(request),
        isTucked: () => {
          const { quest, step } = LEDGE_RULES.draught.calm;
          return hasReached(questLog.records, quest, step);
        },
      })
    : undefined;
  if (ledges) isles?.group.add(ledges.group);
  const deepCast = world ? new DeepCast(GODSDEEP) : undefined;
  /** The copper forks round the ring, and the great jar in the harbour. */
  const jar = world
    ? new JarShow(JAR, STORM.points, models, sparks, {
        say: (words, lasts) => say(words, lasts),
        playAt: (effect, x, z, size) =>
          sound.playAt(effect, x, z, size === undefined ? {} : { size }),
        ask: (request) => link.askJar(request),
        prepare: (thing) => pipeline.prepare(thing),
      })
    : undefined;
  if (jar) isles?.group.add(jar.group);
  if (frost) {
    isles?.group.add(frost.group);
    document.body.append(frost.meter);
  }
  /** What a great boss asks of the page, but for the channel it speaks on. */
  const bossHooks: Omit<BossHooks, 'ask'> = {
    models,
    splash: (x, z, droplets, power) => splashes.burst(x, z, droplets, power),
    ripple: (x, z) => ripple(x, z),
    spark: (spark) => sparks.add(spark),
    playAt: (effect, x, z) => sound.playAt(effect, x, z),
    play: (effect, options) => sound.play(effect, options),
    feel: () => feel,
    throwLine: (x, z) => {
      greatHook = bossHook;
      throwAtGreat(x, z);
    },
    bringIn: () => bossLineIn(),
    say: (words, lasts) => say(words, lasts),
    news: (words) => chatPanel.news(words),
    announce: (heading, title, lines) =>
      banner.announce(heading, title, lines, () => sound.play('page')),
    face: (way) => rig.turnClearOf(way),
    hasLight: () => SEA.mists.every((mist) => hasLight(mist)),
  };
  /** Ithmere, Orrowen and the Weatherback, and the player's own line on one of them. The gallery has none. */
  const bossShow =
    world && frost
      ? new BossShows(
          new IthmereShow({ ...bossHooks, ask: (request) => link.askBoss(request) }),
          new HartShow(
            { ...bossHooks, ask: (request) => link.askBoss(request, 'hart') },
            frost.ice.seenAt(),
          ),
          new RayShow({
            ...bossHooks,
            ask: (request) => link.askBoss(request, 'ray'),
            boats,
            ownId: () => link.id,
          }),
          new BellShow({
            ...bossHooks,
            ask: (request) => link.askBoss(request, 'crab'),
            ownId: () => link.id,
          }),
          new StillShow({
            ...bossHooks,
            ask: (request) => link.askBoss(request, 'still'),
            ownId: () => link.id,
          }),
        )
      : undefined;
  if (bossShow) {
    scene.add(bossShow.group);
    bossShow.mount();
  }
  /** The ship that hangs over Lashings, and whatever else moves there. */
  const lashShow = world
    ? new LashShow(models, sparks, {
        playAt: (effect, x, z, size) => sound.playAt(effect, x, z, { size }),
        ripple: (x, z) => ripple(x, z),
      })
    : undefined;
  if (lashShow) isles?.group.add(lashShow.group);
  /** Seven Alone, the Toadstools and the sea marks: what of them moves, or is each player's own. */
  const small = world
    ? new SmallPlaces({
        models,
        sound: (name, x, z, note) => sound.playAt(name, x, z, note === undefined ? {} : { note }),
        splash: (x, z, droplets, power) => splashes.burst(x, z, droplets, power),
        ripple: (x, z) => ripple(x, z),
        say: (words, lasts) => say(words, lasts),
        learning: () => guided(),
        rest: (name, x, z, note) => sound.playAt(name, x, z, note === undefined ? {} : { note }),
        ask: (request) => link.askMidway(request),
        stopFishing: () => loop.walk(),
        calm: () => settings.lessFlashing,
        thunder: (near) => sound.thunder(near),
        afloat: () => afloat(),
        bobber: () => (line.state === 'floating' ? line.bobberPosition : undefined),
        talkTo: (person) => talkToKeeper(person),
        fleeting: {
          weather: () => weatherSeen(),
          night: () => ({ day: late.day, moonless: late.isMoonless }),
          noise: (name, x, z) => sound.playAt(name, x, z),
          hat: {
            worn: () => look.hat !== 'none',
            hide: (off) => character.setLook(off ? { ...look, hat: 'none' } : look),
          },
          spare: {
            wood: () => forTheWood(bagPanel.view?.fish ?? []),
            plate: () => forThePlate(bagPanel.view?.fish ?? []),
          },
        },
        halfMade: {
          pot: () => forThePot(bagPanel.view?.fish ?? []),
          sit: () => link.act({ type: 'emote', id: 'sit' }),
          isSitting: () => character.isSitting,
        },
        seaEvents: {
          sparks,
          spare: (inIt) => forTheCake(bagPanel.view?.fish ?? [], inIt),
          isFree: () =>
            island !== undefined && !guided() && !loop.busy && !panelIsOpen() && !card.visible,
          me: () => link.id,
          feetOf: (id) =>
            id === link.id ? player.position : others.all.find((one) => one.id === id)?.at,
        },
        enough: {
          level: () => shownLevel ?? 1,
          pan: () => forTheScales(bagPanel.view?.fish ?? []),
          asked: () =>
            questLog
              .underWay()
              .some(({ step: { task } }) => task.by === 'act' && task.act === 'weigh'),
          mapped: (gold) => grabSide.table.setGold(gold),
          unlaid: () => grabSide.table.refused(),
        },
        groundAt: (x, z): number | undefined => footing?.landAt(x, z),
        partsHeld: (id) => bagPanel.view?.pouch[id] ?? 0,
        yaw: () => rig.yawAngle,
        lookers: () => [
          { x: player.position.x, z: player.position.z, facing },
          ...others.all.map(({ at, facing: way }) => ({ x: at.x, z: at.z, facing: way })),
        ],
      })
    : undefined;
  if (small) isles?.group.add(small.group);
  /** The halls of Candlemouth: lamps, stubs, seals and the ways for boats. */
  const candle = world
    ? new CandleShow({
        rules: CANDLEMOUTH_RULES,
        ledge: CANDLE_LEDGE,
        models,
        rest: (name, x, z, note) => sound.playAt(name, x, z, note === undefined ? {} : { note }),
        say: (words, lasts) => say(words, lasts),
        ask: (request) => link.askCandle(request),
        stopFishing: () => loop.walk(),
        shutPanels: () => shutPanels(),
        darken: () => {
          fade.classList.add('dark');
          wakesAt = seconds + THROUGH_SECONDS;
        },
        coins: () => bagPanel.view?.coins ?? 0,
        isAt: (quest, from) => {
          const record = questLog.records.find((one) => one.quest === quest);
          return record !== undefined && (record.done || record.step >= from);
        },
      })
    : undefined;
  if (candle) {
    scene.add(candle.group);
    document.body.append(candle.panel.element, candle.button);
  }
  /** Whoever goes elsewhere for this player, by themselves or in their boat. */
  const rideShow = new RideShow({
    stand: (person, turn) => townsfolk?.stand(person, turn),
    about: (person, isAbout) => {
      if (isAbout) townsfolk?.gone.delete(person);
      else townsfolk?.gone.add(person);
    },
    say: (words, lasts) => say(words, lasts),
  });
  /** The tired animals of the Lie-Down, and something small at the player's heel. */
  const shelter = new ShelterShow(SHELTER, models, {
    say: (words, lasts) => say(words, lasts),
    open: (title, lines) => noticePanel.open(title, lines),
    stopFishing: () => loop.walk(),
  });
  const leads = new LeadShow(QUESTS, models, {
    say: (words, lasts) => say(words, lasts),
    ask: (quest) => askQuest({ type: 'lead', quest }),
    stopFishing: () => loop.walk(),
    roomAt: (x, z) => (walk?.fits(x, z) && !wadesAt(walk, x, z) ? footing?.topAt(x, z) : undefined),
  });
  scene.add(shelter.group, leads.group);
  /** The mirror of Skyglass Flats with the shadows on it, and the inside of the wreck. */
  const skyglass = world ? new Skyglass(pipeline.reflection) : undefined;
  /** The black water on top of Highlorn. */
  const tarn = world ? new Tarn(pipeline.reflection) : undefined;
  if (tarn) isles?.group.add(tarn.mesh);
  /** The long pools of Gracefall, and the rain in its ballroom. */
  const stillWaters = world ? new StillWaters(pipeline.reflection) : undefined;
  if (stillWaters) isles?.group.add(stillWaters.group);
  const hold = world ? new HoldShow(models, sparks) : undefined;
  if (skyglass && hold) isles?.group.add(skyglass.group, hold.group);
  /** The giant's chest, behind the forge of Emberjaw. */
  const bellows = world
    ? new BellowsShow(
        models,
        {
          splash: (x, z, droplets, power) => splashes.burst(x, z, droplets, power),
          ripple: (x, z) => ripple(x, z),
          playAt: (effect, x, z) => sound.playAt(effect, x, z),
          say: (words) => say(words),
          tremble: () => {
            if (!settings.lessFlashing) feel.shake(1, 0.4);
          },
        },
        sparks,
      )
    : undefined;
  if (bellows) scene.add(bellows.group);
  /** Where bobbers float now: the player's own, and others'. */
  const afloat = (): { x: number; z: number }[] => {
    const { x, z } = line.bobberPosition;
    return [...(line.state === 'floating' ? [{ x, z }] : []), ...others.floating()];
  };
  /** Whether the player's own lamp burns in the hold, as the room has it. */
  let holdLit = true;
  let toldSoftly = false;
  /** Whether this browser has been told what the shapes in the water are, and how often a player was told that one turned. */
  let toldOfPassers = readStored(PASSERS_STORE) !== null;
  let toldItTurned = 0;
  const outside = scene.background;
  const dark = new THREE.Color(PALETTE.deepWater).multiplyScalar(0.12);
  if (hunts) pipeline.unreflected.push(hunts.light);
  pipeline.unreflected.push(
    sparks.mesh,
    toys.group,
    auras.group,
    weatherShow.group,
    strays.group,
    boats.wake.mesh,
  );
  await pipeline.init();
  pipeline.canvas.id = 'game';
  pipeline.canvas.setAttribute('role', 'img');
  pipeline.canvas.setAttribute('aria-label', 'The world of Fishly');
  document.body.prepend(pipeline.canvas);
  pipeline.canvas.after(hazardDesk.edges.element);

  const overlayElement = document.getElementById('overlay');
  if (!overlayElement) throw new Error('Missing #overlay element');
  const overlay = new Overlay(overlayElement);
  const keys = new Keys();
  const touch = new TouchControls(keys);
  const menu = new SampleMenu();
  document.body.append(touch.element, menu.element);
  const labels = gallery ? new GalleryLabels(gallery.labels) : undefined;
  if (labels) document.body.append(labels.element);
  const cardElement = document.getElementById('catch');
  if (!cardElement) throw new Error('Missing #catch element');
  const card = new CatchCard(cardElement);
  const portraits = new FishPortraits(pipeline.renderer);
  // The book's portraits are drawn once each, apart from the catch card's.
  const shelf = new PortraitShelf(pipeline.renderer);
  const bookPanel = new BookPanel({
    refresh: () => link.askBook(),
    wear: (title) => link.wearTitle(title),
    portrait: (species, variant, time) => shelf.get(species, variant, time),
    records: (fishId) => openBoard({ type: 'fish', fishId }),
    fullest: () => openBoard({ type: 'books' }),
    biting: () => openNow('biting'),
    bosses: () => bossShow?.records ?? [],
    hunts: () => hunts?.records ?? [],
    firsts: () => firsts.has,
    partsHeld: (id) => bagPanel.view?.pouch[id] ?? 0,
    rods: () => ({
      owned: bagPanel.view?.rods ?? [],
      landedWith: bagPanel.view?.landedWith ?? {},
    }),
    rodPicture: (id) => pictureOf(rodPicture(id), ROD_PICTURE),
  });
  document.body.append(bookPanel.element);
  const boardPanel = new BoardPanel((request) => link.askBoard(request));
  document.body.append(boardPanel.element);
  /** Opens a board in place of whatever panel is open. */
  const openBoard = (request: BoardsRequest): void => {
    if (loop.busy) return;
    loop.walk();
    shutPanels();
    boardPanel.open(request);
  };
  auras.calm = settings.lessFlashing;
  gearAuras.calm = settings.lessFlashing;
  card.calm = settings.lessFlashing;
  weatherShow.calm = settings.lessFlashing;
  weatherShow.wanted = AIR_SHARES[settings.air];
  const hud = new FishingHud();
  hud.steady = settings.lessFlashing;
  const arrivals = new Arrivals();
  document.body.classList.toggle('steady', settings.lessFlashing);
  hud.dress.plain = !settings.rodBar;
  const fightHuds = [...(bossShow?.all ?? []).map((one) => one.hud), ...(hunts ? [hunts.hud] : [])];
  for (const one of fightHuds) one.dress = hud.dress;
  const bannerElement = document.getElementById('level-banner');
  if (!bannerElement) throw new Error('Missing #level-banner element');
  const flashElement = document.getElementById('flash') ?? undefined;
  const feel = new Feel(flashElement);
  document.body.append(hud.element, hud.mark, hud.words, others.names);
  // Along the top: the player panel, and buttons for the bag, the book, chat and settings.
  /** Where the arrow points for the guide or a map, and the line of the goal that says so. */
  let ledTo: { x: number; z: number; words: string } | undefined;
  /** Gulls that the player is told of in this frame. */
  let gullsSeen: { x: number; z: number } | undefined;
  const maps = new MapSide({
    sea: SEA,
    parts: PLACES,
    entryOf: (name) => models.known(name),
    stored: readStored,
    keep: writeStored,
    say: (words) => say(words, 4),
    open: () => toggleChart(),
    people: () => questGivers(),
    friends: () => {
      const own = carrierUnder(crew.aboard?.ownerId) ? undefined : crew.aboard?.ownerId;
      return others.all
        .filter(
          ({ id, inside: room, aboard }) =>
            room === '' &&
            (socialMade?.people.isFriend(id) || (own !== undefined && aboard === own)),
        )
        .map(({ name, at }) => ({ name, x: at.x, z: at.z }));
    },
    gulls: () => gullsSeen,
    landAt: (x, z) => (walk?.inLava(x, z) ? ['lava'] : (walk?.landAt(x, z) ?? [])),
    ...(dawdler && {
      walker: { ...DAWDLER, at: () => (dawdler.isKnown ? dawdler.at : undefined) },
    }),
    visitors: () => hunts?.spots ?? [],
    strays: () => {
      const isle = small?.fleeting.spot;
      const golden = small?.enough.spot;
      return [
        ...strays.spots,
        ...(pod?.spots ?? []),
        ...(isle ? [{ ...isle, name: 'A window, lit', sign: 'doubtful' as const }] : []),
        ...(golden ? [{ ...golden, name: 'The haze', sign: 'haze' as const }] : []),
        ...(drift?.isKnown
          ? [
              {
                x: drift.at.x,
                z: drift.at.z,
                name: placesSeen.includes(drift.id) ? LANTERN_DRIFT.name : LANTERN_DRIFT.rumour,
                sign: 'drift' as const,
              },
            ]
          : []),
      ];
    },
    ...(raft && {
      rafts: { ...RAFTMARKET, at: () => (raft.isKnown ? raft.at : undefined) },
    }),
    ...(swallow && {
      whale: { ...SWALLOW, at: () => swallow.comesUp(pageSeconds()) },
    }),
    boat: () => {
      const at = boats.of(link.id ?? '')?.at;
      // One that lies in the porch of the Swallow is nowhere on the chart.
      return at && !inn?.outside(at) ? at : undefined;
    },
    own: {
      all: () => tackle.view.marks,
      open: () => tackle.marksOpen,
      put: (mark, spot) => tackle.ask({ type: 'mark', mark, ...spot }),
      take: (mark) => tackle.ask({ type: 'unmark', mark }),
    },
    // What is on a floor of its own, far off on the sea's map, is nowhere on the chart.
    quest: () =>
      questLead && Math.hypot(questLead.x, questLead.z) < SEA.reach
        ? { x: questLead.x, z: questLead.z, words: questGoal ?? 'Your quest' }
        : ledTo,
  });
  const chartPanel = maps.panel;
  maps.mini.under = caveChart;
  maps.mini.way = settings.minimap;
  const seaMarks = new SeaMarks();
  document.body.append(chartPanel.element, seaMarks.element);
  /** Drawers, the player's marks, the small jobs of the rods and the bell of the almanac. */
  const tackle: TackleDesk = new TackleDesk({
    ask: (request) => link.askTackle(request),
    level: () => shownLevel ?? 1,
    say: (words) => bagPanel.say(words),
    // In the chat too, where it stays: other news may come over it at the same moment.
    note: (words) => {
      say(words, 6);
      chatPanel.news(words);
    },
    sound: (name) => sound.play(name),
    changed: () => {
      chartPanel.ownChanged();
      bagPanel.refresh();
      const { rodId } = loop;
      if (rodId) character.setRod(rodId, tackle.isGilded(rodId), tackle.view.head);
      if (rodId) hud.dress.wear(tackle.barFor(rodId));
    },
    read: () => readStored(BELL_STORE),
    write: (bell) => writeStored(BELL_STORE, bell),
  });
  const almanacPanel = new AlmanacPanel({
    level: () => shownLevel ?? 1,
    sky: () => skyNews(),
    bell: () => tackle.bell,
    setBell: (bell) => tackle.setBell(bell),
  });
  document.body.append(almanacPanel.element);
  const topBar = new TopBar({
    bag: () => {
      if (bagPanel.isOpen) bagPanel.close();
      else if (bagPanel.view) openBag('bag');
    },
    book: () => toggleBook(),
    quests: () => toggleQuests(),
    chart: () => toggleChart(),
    people: () => {
      if (island) social.togglePeople();
    },
    chat: () => {
      if (island) chatPanel.toggle();
    },
    emotes: () => social.emotes.toggle(),
    settings: () => {
      const opens = !settingsPanel.isOpen;
      shutPanels();
      if (opens) settingsPanel.open();
    },
  });
  topBar.addUnder('panel', overlayElement);
  document.body.append(topBar.element);
  // Under the player panel, so it never covers the name, level and coins. On
  // a phone the catch card stands there too, so then it goes under the card.
  const banner = new LevelBanner(bannerElement, () => {
    const panel = document.getElementById('player')?.getBoundingClientRect().bottom ?? 0;
    if (!card.visible) return panel;
    const shown = cardElement.getBoundingClientRect();
    return shown.top < panel + BANNER_ROOM ? shown.bottom : panel;
  });
  /** A line about the connection for the player panel. Set once fishing is wired up. */
  let connectionStatus = (): string | undefined => undefined;
  /**
   * The developer readout: frames, quality and the keys. Never shown to
   * players. In development it shows on a computer and stays shut on a
   * phone until asked for; the backquote key or the Demo menu shows or hides it.
   */
  let readoutWanted: boolean | undefined;
  const showReadout = (): void => {
    overlayElement.hidden = !(
      import.meta.env.DEV &&
      (benchText !== '' || (readoutWanted ?? !touch.visible))
    );
  };
  const noteElement = document.getElementById('note');
  if (!noteElement) throw new Error('Missing #note element');
  /** The readout's line about the rod, the player's standing and the water. Set once fishing is wired up. */
  let fishingInfo = (): string => '';

  /** The page's side of other people, once it is made. */
  let socialMade: SocialSide | undefined;
  let sizeText = '';
  let pictureText = '';
  let clockText = '';
  /** The room's shared state, while joined. */
  let island: IslandView | undefined;
  let windIndex = 0;
  /** Weather and season shown on this page alone, for looking at them: the Y and U keys. */
  const lookAs: { weather?: Weather | undefined; season?: Season | undefined } = {};
  /** The room's weather as last heard, to notice when it turns. */
  let roomWeather: Weather | undefined;
  const weatherSeen = (): Weather => lookAs.weather ?? island?.weather ?? roomWeather ?? 'clear';
  const seasonSeen = (): Season => lookAs.season ?? island?.season ?? 'spring';
  let skyShown = '';
  let rendersPerFrame = 1;
  /** False if drawing a frame several times over turns out not to be possible. */
  let repeatsWork = true;
  let notice = '';
  let benchText = '';
  let noticeUntil = 0;
  /** Time since the lamp lights last moved to the lanterns nearest the player. */
  let lampClock = 1;
  const wornLampAt = new THREE.Vector3();

  // --- Quality level ---
  // The player's own choice wins; without one the device picks, and frames
  // that turn out slow lower it.
  const suggested = chooseQuality({
    touch: navigator.maxTouchPoints > 0,
    shortSide: Math.min(window.screen.width, window.screen.height),
    memoryGb: (navigator as { deviceMemory?: number }).deviceMemory,
    cores: navigator.hardwareConcurrency,
  });
  const readChoice = (): QualityLevel | undefined => {
    try {
      return parseQuality(window.localStorage.getItem(QUALITY_STORE));
    } catch {
      // Storage can be switched off; then nothing is remembered.
      return undefined;
    }
  };
  const saveChoice = (level: QualityLevel | undefined): void => {
    try {
      if (level) window.localStorage.setItem(QUALITY_STORE, level);
      else window.localStorage.removeItem(QUALITY_STORE);
    } catch {
      // As above.
    }
  };
  /** The level the player picked, or nothing while the device chooses. */
  let chosen = parseQuality(params.get('quality')) ?? readChoice();
  let quality: QualityLevel = chosen ?? suggested;
  let glowStyle: Exclude<GlowMode, 'off'> = 'soft';
  const frameWatch = new FrameWatch();
  /** Draws a share of the grass and reeds for the quality level. Each keeps how many it has in all. */
  const thinPlants = (some: readonly THREE.InstancedMesh[]): void => {
    for (const plant of some) {
      plant.userData.all ??= plant.count;
      plant.count = Math.max(1, Math.round(plant.userData.all * QUALITY[quality].detail));
    }
  };
  if (world) world.onPlants = thinPlants;
  const showInfo = (): void => {
    const lines = [
      sizeText,
      `Time ${clockText}   Weather ${weatherSeen()}${lookAs.weather ? ' (this page)' : ''}   Season ${seasonSeen()}${lookAs.season ? ' (this page)' : ''}   Wind ${WINDS[windIndex]?.name}`,
      `Quality ${quality}${chosen ? '' : ' (auto)'}   Glow ${pipeline.glow}   Light shafts ${pipeline.shafts ? 'on' : 'off'}   Reflections ${pipeline.reflections ? 'on' : 'off'}`,
      fishingInfo(),
    ];
    if (!touch.visible) {
      lines.push(
        'WASD move  E use  Right-drag turns the view  Wheel zooms  Q straightens it',
        `Hold ${keyName('Space')} or the mouse to cast, press at the bite, hold to reel\nHold ${keyName('KeyB')} to send the bird out, if one is with you`,
        'R next rod  C new look  Shift+F next fish  Shift+G next variant',
        '[ ] change hour  Shift+P pause time  hold T fast  (for everyone in the room)',
        'Y weather  U season  V wind  (this page only)',
        'Shift+B glow  L light shafts  X reflections',
        '1 2 3 quality  0 auto',
        'I bag  J book  Z quests  M sea chart  F people  G emotes',
        'O sample menu  N font  - text size  arrows pick',
        'K measure every quality level',
      );
    }
    if (menu.visible) lines.push(menu.summary);
    if (benchText) lines.push(benchText);
    if (notice) lines.push(notice);
    overlay.setInfo(lines.join('\n'));
    topBar.status(connectionStatus());
    showReadout();
  };

  /** How much of the world the picture shows, and all that goes by its size. */
  const wideView = new WideView({
    pipeline,
    rig,
    sun,
    water,
    sized: [sparks, toys.sparks, auras, gearAuras, weatherShow],
    level: () => quality,
    changed: (size) => {
      pictureText = `${size.width - PAD * 2}x${size.height - PAD * 2} at x${size.scale}`;
      sizeText = `${pipeline.backendName}  picture ${size.width - PAD * 2}x${size.height - PAD * 2}  scale x${size.scale}`;
      // Frames of the one view say nothing about the other.
      frameWatch.reset();
      showInfo();
    },
  });
  const resize = (): void => {
    pipeline.resize(window.innerWidth, window.innerHeight, window.devicePixelRatio);
    wideView.refit();
    touch.setPixel(chooseInterfacePixel(window.devicePixelRatio), window.devicePixelRatio);
    socialMade?.emotes.setPixel(
      chooseInterfacePixel(window.devicePixelRatio),
      window.devicePixelRatio,
    );
    setTextSizes(document.documentElement, window.devicePixelRatio, settings.textSize);
    setFrames(document.documentElement, window.devicePixelRatio);
    topBar.setPixel(chooseInterfacePixel(window.devicePixelRatio), window.devicePixelRatio);
    chartPanel.setPixel(
      chooseInterfacePixel(window.devicePixelRatio, TEXT_POINTS),
      window.devicePixelRatio,
    );
    // Where the screen is held upright, or is small, half as large.
    const isSmall = Math.min(window.innerWidth, window.innerHeight) < 560;
    maps.mini.setPixel(
      isSmall,
      isSmall
        ? Math.max(1, Math.round(window.devicePixelRatio))
        : chooseInterfacePixel(window.devicePixelRatio, TEXT_POINTS),
      window.devicePixelRatio,
    );
    menu.setScreen(window.innerWidth, window.innerHeight, window.devicePixelRatio);
    for (const one of [bossShow, hunts?.hud, lineShow?.chase?.hud]) {
      one?.setScreen(
        window.innerWidth,
        chooseInterfacePixel(window.devicePixelRatio),
        window.devicePixelRatio,
      );
    }
    frost?.setScreen(chooseInterfacePixel(window.devicePixelRatio), window.devicePixelRatio);
    hud.setScreen(
      window.innerWidth,
      chooseInterfacePixel(window.devicePixelRatio),
      window.devicePixelRatio,
    );
    showInfo();
  };
  window.addEventListener('resize', resize);
  resize();

  /** Turns the mirrored picture on or off, and tells the water. */
  const setReflections = (on: boolean): void => {
    pipeline.reflections = on;
    water.setReflection(on ? pipeline.reflection : undefined);
  };
  // The sea is not in its own reflection, and neither is the stand-in shadow.
  pipeline.unreflected.push(
    water.mesh,
    passers.group,
    blobShadow,
    ...(fen?.unmirrored ?? []),
    ...(skyglass?.unmirrored ?? []),
    ...(tarn ? [tarn.mesh] : []),
    ...(stillWaters ? [stillWaters.group] : []),
    ...(bossShow?.unmirrored ?? []),
    ...(bank ? [bank.group] : []),
  );
  pipeline.reflection.shadows.push(sun.light.shadow);

  const [firstFish] = DEMO_FISH;
  if (!firstFish) throw new Error('The game has no fish');
  /** Has the shaders for special fish built before one is caught. */
  const standBy = new StandBy(firstFish, auras);
  /** A rainbow is made of light shafts, so they are drawn at every quality while one lasts. */
  let rainbowSeen = false;
  const applyQuality = (level: QualityLevel): void => {
    quality = level;
    standBy.renew();
    const settings = QUALITY[level];
    pipeline.setEffects(
      settings.glow === 'off' ? 'off' : glowStyle,
      settings.lightShafts || rainbowSeen,
      settings.glow === 'reduced' ? 'short' : 'full',
    );
    sun.setShadowMapSize(settings.shadowMapSize);
    blobShadow.visible = settings.shadowMapSize === 0;
    others.setBlobShadows(settings.shadowMapSize === 0);
    water.setRefraction(settings.refraction);
    setReflections(settings.reflections && !sky.indoors);
    thinPlants(plants);
    splashes.share = settings.detail;
    weatherShow.share = settings.detail;
    sparks.share = Math.max(0.5, settings.detail);
    gearAuras.share = Math.max(0.4, settings.detail);
    boats.wake.share = Math.max(0.4, settings.detail);
    const lit = extraLights(settings, pipeline.backendName !== 'WebGPU');
    lamps.lights.forEach((light, index) => {
      light.visible = index < lit;
    });
    wideView.refit();
    frameWatch.reset();
    showInfo();
  };
  const chooseLevel = (level: QualityLevel | undefined): void => {
    chosen = level;
    saveChoice(level);
    applyQuality(level ?? suggested);
    settingsPanel.setQuality(level ?? 'auto');
  };
  // --- For everybody ---
  /** Sounds in words, the keys and the thumbs, as Settings has them. */
  const captions = new Captions();
  sound.told = (effect, pan) => captions.hear(effect, pan);
  const applyAccess = (): void => {
    captions.on = settings.captions;
    keys.alias = settings.arrows === 'walk' ? ARROWS_WALK : {};
    document.body.classList.toggle('stick-right', settings.stick === 'right');
  };
  applyAccess();
  document.body.append(
    captions.element,
    new Announcer([noteElement, bannerElement, cardElement]).element,
  );
  // --- Settings ---
  // Kept in this browser. Quality keeps its own place, as the keys use it too.
  const settingsPanel = new SettingsPanel(settings, {
    changed: (next) => {
      const resized = next.textSize !== settings.textSize;
      settings = next;
      writeStored(SETTINGS_STORE, settingsText(settings));
      sound.setVolumes(settings);
      hud.steady = settings.lessFlashing;
      document.body.classList.toggle('steady', settings.lessFlashing);
      hud.dress.plain = !settings.rodBar;
      auras.calm = settings.lessFlashing;
      gearAuras.calm = settings.lessFlashing;
      card.calm = settings.lessFlashing;
      weatherShow.calm = settings.lessFlashing;
      weatherShow.wanted = AIR_SHARES[settings.air];
      applyAccess();
      chatPanel.setNews(settings.chatNews);
      maps.mini.way = settings.minimap;
      if (resized) resize();
    },
    quality: (choice: QualityChoice) => chooseLevel(choice === 'auto' ? undefined : choice),
    doors: (open) => link.askHall({ type: 'open', open }),
    privacy: (privacy) => link.askPeople({ type: 'privacy', privacy }),
    note: () => desk.writeNote(),
    rules: () => desk.showRules(),
    keys: () => {
      shutPanels();
      keysPanel.open();
    },
    stuck: () => link.askStuck(),
  });
  const keysPanel = new KeysPanel(bindings, () => keyWords(settings.arrows));
  document.body.append(keysPanel.element);
  settingsPanel.setQuality(chosen ?? 'auto');
  document.body.append(settingsPanel.element);
  openSettings = () => settingsPanel.open();
  applyQuality(quality);

  // --- Measuring ---
  // Runs every quality level in turn and reports what a frame costs on each.
  const bench = new Benchmark<QualityLevel>();
  let pausedBefore = false;
  const otherRenderer = pipeline.backendName === 'WebGPU' ? 'WebGL 2' : 'WebGPU';
  const results = new ResultsPanel(`Measure ${otherRenderer}`, () => {
    // The renderer is chosen when the page loads, so this loads it again.
    const next = new URLSearchParams(window.location.search);
    if (otherRenderer === 'WebGL 2') next.set('gl', '');
    else next.delete('gl');
    next.set('bench', '');
    window.location.search = next.toString().replace(/=(?=&|$)/g, '');
  });
  document.body.append(results.element);
  const startBench = (): void => {
    if (bench.running) return;
    results.hide();
    // The hour is held still so every level draws the same scene.
    pausedBefore = sky.paused;
    sky.paused = true;
    bench.start(QUALITY_LEVELS);
  };
  const endBench = (): void => {
    sky.paused = pausedBefore;
    benchText = '';
    applyQuality(chosen ?? suggested);
  };
  bench.onLevel = (level, index, count) => {
    applyQuality(level);
    benchText = `Measuring ${level} (${index + 1} of ${count})`;
    showInfo();
  };
  bench.onDone = (levels) => {
    const report: BenchReport<QualityLevel> = {
      renderer: pipeline.backendName,
      picture: pictureText,
      screen: `${window.innerWidth}x${window.innerHeight} at ${Math.round(window.devicePixelRatio * 100) / 100}x`,
      time: formatHour(sky.hour),
      graphics: graphicsName(),
      browser: navigator.userAgent,
      levels,
    };
    endBench();
    results.show(formatBrief(report), formatReport(report));
    if (!repeatsWork) {
      // Without drawing a frame several times over, the cost column means nothing.
      results.setStatus('Frame cost could not be measured here. Frames a second are still right.');
      return;
    }
    // In development the numbers are also sent to the computer running the
    // demo, which adds them to a file in the repository.
    if (import.meta.env.DEV) {
      fetch('/__results', { method: 'POST', body: JSON.stringify(report) }).then(
        async (response) => {
          results.setStatus(
            response.ok ? `Saved to ${await response.text()} on the computer.` : 'Not saved.',
          );
        },
        () => results.setStatus('Not saved.'),
      );
    }
  };

  /** Which boat a rough test lends: the usual one, a slow, a quick or a large one. */
  const testBoats = [undefined, 'rowboat', 'racing-cutter', 'old-galleon'] as const;
  let testBoatAt = 0;
  const testBoat = (): { boat?: string } => {
    const boat = testBoats[testBoatAt];
    return boat ? { boat } : {};
  };
  const nextTestBoat = (): void => {
    testBoatAt = (testBoatAt + 1) % testBoats.length;
    const boat = BOATS.find(({ id }) => id === testBoats[testBoatAt]);
    say(`The next test is in ${boat ? `the ${boat.name}` : 'the usual boat'}.`);
  };

  // --- Thumb controls ---
  // Shown on a phone or tablet, with `?touch` in the address, or as soon as
  // a finger touches the screen of anything else.
  const demoMenu = new DemoMenu(
    [
      ['Hour +1', () => keys.press('BracketRight')],
      ['Pause', () => link.changeClock({ paused: !island?.paused })],
      [
        'Quality',
        () => {
          const order = [undefined, 'low', 'medium', 'high'] as const;
          chooseLevel(order[(order.indexOf(chosen) + 1) % order.length]);
        },
      ],
      ['Rod', () => keys.press('KeyR')],
      ['Look', () => keys.press('KeyC')],
      ['Fish card', () => showNextFish()],
      ['Wind', () => keys.press('KeyV')],
      ['Weather', () => keys.press('KeyY')],
      ['Season', () => keys.press('KeyU')],
      ['Menu', () => keys.press('KeyO')],
      ['Measure', () => keys.press('KeyK')],
      [
        'Readout',
        () => {
          readoutWanted = overlayElement.hidden === true;
          showReadout();
        },
      ],
    ],
    // The rough tests of milestone 5: docs/playtests/tow-and-pull.md.
    [
      ['Tow: swing', () => link.changeClock({ tow: 'swing', ...testBoat() })],
      ['Tow: haul', () => link.changeClock({ tow: 'haul', ...testBoat() })],
      ['Tow: alone', () => link.changeClock({ tow: 'swing', boats: 1, ...testBoat() })],
      ['Tow: guest', () => link.changeClock({ tow: 'swing', guest: true })],
      ['Pull: gentle', () => link.changeClock({ whirlpool: 'gentle', ...testBoat() })],
      ['Pull: fair', () => link.changeClock({ whirlpool: 'fair', ...testBoat() })],
      ['Pull: wild', () => link.changeClock({ whirlpool: 'wild', ...testBoat() })],
      ['Pull: suit', () => link.changeClock({ whirlpool: 'fair', suit: true, ...testBoat() })],
      ['Pull: guest', () => link.changeClock({ whirlpool: 'fair', guest: true })],
      ['Test boat', () => nextTestBoat()],
      [
        'Test lean',
        () => {
          if (!playtest) return;
          playtest.byScreen = !playtest.byScreen;
          say(
            playtest.byScreen
              ? 'On the line, push where the boat should go on the screen.'
              : "On the line, left and right are the boat's own.",
          );
        },
      ],
      [
        'Test view',
        () => {
          if (!playtest) return;
          playtest.turnsCamera = !playtest.turnsCamera;
          say(
            playtest.turnsCamera
              ? 'On an upright phone the camera turns after the tow.'
              : 'The camera stays as you turn it.',
          );
        },
      ],
      ['End test', () => link.changeClock({ tow: false })],
    ],
    // Four plain tests of places to come: docs/playtests/new-places.md.
    [
      ['Tray: level', () => link.changeClock({ tray: 'level' })],
      ['Tray: wind', () => link.changeClock({ tray: 'wind' })],
      ['Tray: two', () => link.changeClock({ tray: 'two' })],
      ['Neck: low', () => link.changeClock({ neck: 'low' })],
      ['Neck: high', () => link.changeClock({ neck: 'high' })],
      ['Neck: walks', () => link.changeClock({ neck: 'walks' })],
      ['Isles: tug', () => link.changeClock({ isles: 'tug' })],
      ['Isles: pull', () => link.changeClock({ isles: 'pull' })],
      ['Window: 8', () => link.changeClock({ pane: 8 })],
      ['Window: 12', () => link.changeClock({ pane: 12 })],
      ['Window: 16', () => link.changeClock({ pane: 16 })],
      ['Window: lamp', () => link.changeClock({ pane: 12, lamp: true })],
      ['Window size', () => say(placeTest?.nextSize() ?? '')],
      ['End test', () => link.changeClock({ boxes: false })],
    ],
  );
  topBar.addUnder('buttons', maps.mini.element);
  topBar.addUnder('buttons', demoMenu.element);
  /** Made further down, once all that stands in it is. */
  let lowStack: LowStack | undefined;
  const showTouchControls = (): void => {
    if (touch.visible) return;
    touch.visible = true;
    // The Demo menu stands in for the keyboard while developing; players never see it.
    demoMenu.element.hidden = !import.meta.env.DEV;
    document.body.classList.add('touch');
    lowStack?.settle();
    showInfo();
  };
  if (params.has('touch') || window.matchMedia('(pointer: coarse)').matches) showTouchControls();
  window.addEventListener('pointerdown', (event) => {
    if (event.pointerType === 'touch') showTouchControls();
  });

  // Development only: lets tests drive the scene from the console.
  if (import.meta.env.DEV) {
    Object.assign(window, {
      fishly: {
        kit,
        boats,
        tackle,
        player,
        comforts,
        glides,
        lines: lineShow,
        punts,
        together,
        toys,
        draughts,
        festival,
        late,
        unlanded,
        firsts,
        swallow,
        inn,
        character,
        line,
        rig,
        maps,
        pipeline,
        water,
        sky,
        card,
        portraits,
        passers,
        wind,
        splashes,
        sparks,
        ribbons,
        homes,
        auras,
        gearAuras,
        weather: weatherShow,
        strays,
        pod,
        /** Shows a weather or season on this page alone; nothing goes back to the room's. */
        look: (weather?: Weather, season?: Season) => {
          lookAs.weather = weather;
          lookAs.season = season;
        },
        book: bookPanel,
        shelf,
        /** The moment a fish is new to the book, without a catch: the sparks, jolt and sound. */
        newToBook: () => stampCard(),
        menagerie: async (which?: 'bodies' | 'shiny' | 'kit', from?: number) =>
          (await import('./debug/menagerieSheet')).showMenagerie(shelf, which, from),
        /** Shows a fish as a variant with its reveal, such as `special('kelp-wrasse', { shiny: true })`. */
        special: (fishId: string, variant: FishVariant) => {
          const species = FISH.find(({ id }) => id === fishId);
          if (!species) return;
          const design = designNow(species);
          holdUp(new FishModel(design, variant, true));
          winding.begin(fishId, settings.lessFlashing);
          showCard(design, variant);
          markSpecial(fishId, variant);
        },
        feel,
        banner,
        /** Marks a new level as a catch would, without the catch: for looking at the banner and burst. */
        levelUp: (to = (shownLevel ?? 1) + 1, from = to - 1) => {
          levelDue = { from, to };
          markLevel();
        },
        touch,
        menu,
        bench,
        results,
        models,
        behind,
        /** Sound, and a way to draw one effect offline and measure it. */
        sound,
        effects: EFFECTS,
        measureEffect,
        /** The quality level in use, and a way to pick one (nothing for automatic). */
        quality: () => quality,
        chooseQuality: chooseLevel,
        /**
         * Rough cost of drawing one frame, in milliseconds. It draws the
         * frame many times over so the graphics card is the limit, not the
         * screen's refresh rate.
         */
        measure: async (repeats = 300, frames = 24): Promise<number> => {
          rendersPerFrame = repeats;
          const tick = (): Promise<number> => new Promise((done) => requestAnimationFrame(done));
          for (let i = 0; i < 20; i++) await tick();
          const begin = await tick();
          let end = begin;
          for (let i = 0; i < frames; i++) end = await tick();
          rendersPerFrame = 1;
          return (end - begin) / frames / repeats;
        },
      },
    });
  }

  const forward = new THREE.Vector3();
  const right = new THREE.Vector3();
  const move = new THREE.Vector3();
  const rodTip = new THREE.Vector3();
  const signTip = new THREE.Vector3();
  /** Seconds that the tip of the rod still leaves a ribbon, after a throw with some strength in it. */
  let whipFor = 0;
  const castTarget = new THREE.Vector3();
  const markPoint = new THREE.Vector3();
  const timer = new THREE.Timer();
  const raycaster = new THREE.Raycaster();
  const down = new THREE.Vector3(0, -1, 0);
  let facing = 0;
  let seconds = 0;
  let nextSplash = SPLASH_EVERY;
  let noteUntil = 0;
  /** What was sold off the player's stall and has not been said yet, and when it may be. */
  const soldDue: string[] = [];
  let soldFrom = 0;
  let nibbleAt = Number.NEGATIVE_INFINITY;
  let biteAt = 0;
  /** Times at which a ring is still to spread from the bobber. */
  const ringsDue: number[] = [];
  let actionWasHeld = false;
  /** The button went down for a great fish, and letting go of it throws nothing. */
  let pressWasGreat = false;
  const reelInput = new ReelInput();
  let aimChecked = Number.NEGATIVE_INFINITY;
  /** The height of the ground under the aim mark, or nothing over water. */
  let aimGround: number | undefined;
  let aimOpen = false;
  let rodBend = 0;
  let lastFish = 0.5;
  /** Whether the fish on the line was out of the water last frame. */
  let wasLeaping = false;
  /** How far the lava has cooled round the player's bobber, 0 to 1. */
  let cooledFor = 0;
  let nextThrash = 0;
  let rodName = '';
  /** The rod in hand gives off what its enchant does, or else what is its own. */
  const showRodSparks = (): void => {
    const { first, second } = bagPanel.view?.enchants[loop.rodId ?? ''] ?? {};
    rodEffect = rodEffectOf(loop.rodId ?? '', [first, second]);
  };
  let standingText = '';
  /** What the rod in hand does in a fight, as the reel bar shows it. */
  const abilityMarks = (reel: Reel): Partial<ReelPicture> => {
    if (reel.setup.trial) return trialMarks(reel);
    const beat = beatMark(reel.state, reel.setup);
    const pips = pipsOf(tackle.working(loop.rodId)?.gives, loop.kept, reel);
    const next = nextWay(reel.state, reel.setup);
    const lies = onTrack(reel.state, reel.setup);
    const moments = momentPicture(reel.state, reel.setup, reel.fish, (steps) => loop.fishIn(steps));
    return {
      ...(beat && { beat }),
      ...(pips && { pips }),
      ...(next && { next }),
      ...(lies && { onTrack: lies }),
      ...(moments && { moments }),
    };
  };
  /** What rods do besides: the one that eats, and what some leave in the water. */
  const shakes = (pixels: number, lasts: number): void => {
    if (!settings.lessFlashing) feel.shake(pixels, lasts);
  };
  const seenRight = new THREE.Vector3();
  const reelTip = new THREE.Vector3();
  const reelHead = new THREE.Vector3();
  /** What comes up over the player's own head, once the card of the catch is out of the way. */
  let overheadDue: { kind: 'drink' | 'copy' | 'gift' | 'find'; n: number } | undefined;
  /** The big moments of rods at the reel, of everybody near. */
  const rodMoments = new MomentShow({
    models,
    sparks,
    splash: (x, z, droplets, power) => splashes.burst(x, z, droplets, power),
    ripple,
    sound: (name, x, z, options, isOwn) =>
      isOwn ? sound.play(name, options) : sound.playOthers(name, x, z, options),
    where: (who) => {
      if (who !== (link.id ?? '')) return others.atTheReel(who);
      const isOut = line.state === 'floating';
      return isOut ? { bobber: line.bobberPosition, tip: character.rodTip(reelTip) } : undefined;
    },
    over: (who) => {
      const at = who === (link.id ?? '') ? character.root.position : others.whereIs(who);
      return at && reelHead.set(at.x, at.y + HEAD_OVER, at.z);
    },
    isWater: (x, z) => walk?.waterAt(x, z) !== undefined,
    heightAt: (x, z) => poolLevel(x, z) ?? 0,
    right: () => rig.rightward(seenRight),
    shake: shakes,
    isCalm: () => settings.lessFlashing,
  });
  scene.add(rodMoments.group);
  const lyingStorms = new LyingStorms({
    models,
    sparks,
    heightAt: (x, z) => poolLevel(x, z) ?? 0,
    right: () => rig.rightward(seenRight),
  });
  scene.add(lyingStorms.group);
  /** The doors that ask for something: in the hold of the Compromise, and on the roofs of Crookgable. */
  const lockers = new LockerShow({
    models,
    ask: (request) => link.askRod(request),
    say: (words, lasts) => say(words, lasts),
    sound: (name, x, z) => sound.playAt(name, x, z),
    stopFishing: () => loop.walk(),
  });
  if (world) scene.add(lockers.group);
  const parcelShow = new ParcelShow({
    models,
    sparks,
    heightAt: (x, z) =>
      footing?.heightAt(x, player.position.y, z) ?? footing?.heightAt(x, 3, z) ?? player.position.y,
    landed: (x, z) => sound.playAt('plankDown', x, z),
  });
  scene.add(parcelShow.group);
  const rodDesk = new RodDesk({
    storms: (all) => lyingStorms.set(all),
    parcels: (all) => parcelShow.set(all),
    did: ({ by, moment, n }) => {
      // What came up with a catch waits for the card of it.
      if (by === link.id && (moment === 'gift' || moment === 'find')) {
        overheadDue = { kind: moment, n };
      } else rodMoments.show(by, moment, n, false);
    },
    gifted: (message) => {
      const name = FISH.find(({ id }) => id === message.fishId)?.name ?? 'fish';
      if (message.type === 'gave') {
        const { to } = message;
        say(`One for each: ${to === 1 ? 'one other' : `${to} others`} got the ${name} too.`, 5);
        return;
      }
      overheadDue = { kind: 'gift', n: 0 };
      const from = others.nameOf(message.from) ?? 'Somebody';
      say(`${from} gave you a ${name}: ${formatWeight(message.grams)}.`, 5);
    },
    shots: ({ type, fish }) => {
      const words = [...new Set(fish)].map((id) => {
        const name = FISH.find((one) => one.id === id)?.name ?? 'fish';
        const count = fish.filter((one) => one === id).length;
        return count > 1 ? `${count} ${name}` : name;
      });
      if (type === 'fired') say(`Fired: ${words.join(', ')}.`, 4);
      else if (words.length > 0) say(`Loaded: ${words.join(', ')}.`, 4);
      else say('Nothing small enough in your bag to fire.', 4);
    },
    copied: ({ from, fishId, grams }) => {
      overheadDue = { kind: 'copy', n: 0 };
      const name = FISH.find(({ id }) => id === fishId)?.name ?? 'fish';
      say(
        `${others.nameOf(from) ?? 'Somebody'} landed the ${name}. You have it too, in grey: ${formatWeight(grams)}.`,
        5,
      );
    },
    door: (message) => lockers.hear(message),
    offered: (problem) => {
      if (problem !== 'fish' || !lockers.isNear(player.position)) return false;
      say(lockers.nothing(player.position), 5);
      return true;
    },
    auras: gearAuras,
    say: (words) => bagPanel.say(words),
    note: (words) => say(words, 5),
    sound: (name) => sound.play(name),
    heightAt: (x, z) => poolLevel(x, z) ?? 0,
  });
  /** The level last shown, to mark a new one. */
  let shownLevel: number | undefined;
  /** A new level from a catch, marked when the fish is revealed: from and to. */
  let levelDue: { from: number; to: number } | undefined;
  /** Charms and bobbers earned and not yet announced. */
  const earnedDue: Thing[] = [];
  /** The name of a bait whose last piece a bite has just taken. Said once the line is in. */
  let baitGone: string | undefined;
  let habitatShown: string | undefined;
  /** The kind of water that the line was last in. */
  let lastWater: string | undefined;
  let moveSentAt = 0;
  const moveSent = { x: Number.NaN, z: Number.NaN, facing: Number.NaN };
  let fastHeld = false;
  /** The landed fish, from the server's result until its card is shown. */
  let landed: CaughtFish | undefined;
  /** What the readout last said about the sample menu. */
  let menuShown = '';
  let startWithBench = params.has('bench');
  let catches = 0;
  /** Which of `DEMO_VARIANTS` the demo shows. */
  let demoVariant = 0;
  /** The fish coming up on the line, if any. */
  let hooked: FishModel | undefined;
  /** An animal of the sea that came up instead, and is on its way off already. */
  let freed: FishModel | undefined;
  /** The fish on the catch card. */
  let shown: FishModel | undefined;
  /** The fish the player holds over their head, and when they put it away. */
  let held: HeldFish | undefined;
  /** Seconds of play left before they put it away. Counted as drawn, so a stall takes none of it. */
  let heldFor = 0;
  /** What the fish on its way in brought the player's guild, for its card. */
  const broughtDue: string[] = [];
  /** What happens once a special fish has had its moment in the world. */
  let cardDue: { after: number; reveal: () => void } | undefined;

  const demoFish = (index: number) => {
    const design = DEMO_FISH[index % DEMO_FISH.length];
    if (!design) throw new Error('The demo fish list is empty');
    return design;
  };
  /** A species as it looks at this hour. */
  const designNow = (species: FishSpecies): FishModel['design'] =>
    designOf(species, timeOfDay(sky.hour));
  const showCard = (
    design: FishModel['design'],
    variant: FishVariant,
    details: readonly string[] = [],
    stamp?: string,
    also: readonly AlsoLine[] = [],
  ): void => {
    shown?.dispose();
    shown = new FishModel(design, variant);
    portraits.setFish(shown);
    const aura = auraOf(variant, wonderOf(design.id)?.wonder);
    card.show(design.name, rarityName(design.id), variant, details, stamp, aura, also);
    const own = ownLines(design.id, bookPanel.tierOf(design.id));
    card.tell(
      (stamp === `Mastery ${BOOK.secondLine}` && MASTER_LINES[design.id]) || (own.at(-1) ?? ''),
    );
    // Out of the tar comes a black lump, which one rubs clean with a thumb.
    if (lastWater === DAYLIGHT.tar)
      card.cover(
        new TarLump(
          (effect) => sound.play(effect),
          () => card.uncover(),
        ),
      );
    for (const words of broughtDue.splice(0)) card.bring(words);
  };
  /** The ribbon that winds once round a rare fish as it is held up. */
  const winding = new Winding(ribbons);
  const putAway = (): void => {
    held?.dispose();
    held = undefined;
    character.holdUp(undefined);
    toNudge = undefined;
  };
  /** The player holds a fish over their head, as everyone else sees it. Takes the model over. */
  const holdUp = (
    model: FishModel,
    lasting = holdSeconds(model.design.id, model.variant),
    pose?: string,
  ): void => {
    putAway();
    auras.group.add(model.root);
    held = new HeldFish(model, auras, pose);
    character.holdUp(pose);
    heldFor = lasting;
    const act = handActOf(model.design.id);
    toNudge = act && { label: act.label, use: nudge };
  };
  /** What the fish in the player's hands does if it is given a nudge: once for each time it is held up. */
  let toNudge: Pick<Use, 'label' | 'use' | 'also'> | undefined;
  const nudge = (): void => {
    toNudge = undefined;
    // Its act takes a while, and it is not put away in the middle of it.
    heldFor = Math.max(heldFor, HANDS.seconds);
    link.act({ type: 'nudge' });
  };
  /** The room says that it did, and whether that helped. */
  const nudged = ({ act: id, help }: Nudged): void => {
    const act = HANDS.acts.find((one) => one.id === id);
    if (!act) return;
    if (held) {
      held.does(act.move);
      heldFor = Math.max(heldFor, HANDS.seconds);
    }
    actOut(act, player.position, {
      say: (words) => others.say(link.id ?? '', words, true, SHOWN_NAME_HEIGHT),
      sparks,
      sound: (name) => sound.play(name),
      right,
    });
    if (act.help && help) say(help === 'given' ? HELPED[act.help] : HELP_RESTS);
  };
  /** A fish of the player's own out of the bag, which the room shows to everybody. */
  const holdOwn = (shown: Shown): void => {
    const species = FISH.find((entry) => entry.id === shown.fishId);
    if (!species) return;
    hideCard();
    holdUp(new FishModel(designNow(species), variantOf(shown), true), shown.seconds, shown.pose);
  };
  void standBy.readyPortraits(portraits, () => shown === undefined);
  const hideCard = (): void => {
    cardDue = undefined;
    // Its card will not come, so this is said without it.
    if (!landed) for (const words of broughtDue.splice(0)) say(words);
    putAway();
    closeCard();
  };
  /** Closes the card alone: a fish still held up stays up for its time. */
  const closeCard = (): void => {
    card.hide();
    portraits.setFish(undefined);
    shown?.dispose();
    shown = undefined;
  };

  const isIn = (one: THREE.Object3D | null, group: THREE.Object3D): boolean =>
    one !== null && (one === group || isIn(one.parent, group));
  /** The height of the land, the dock or anything else solid at a spot, or nothing over open water. */
  const groundAt = (x: number, z: number): number | undefined => {
    if (dawdler && dawdler.away(x, z) < DAWDLER.radius) {
      // Its pond is there for whoever is on it, and its back is in the way of everybody.
      const pond = crew.aboard?.ownerId === dawdler.id ? dawdler.pondAt(x, z) : undefined;
      if (pond !== undefined) return pond - 0.02;
      if (dawdler.covers(x, z) || dawdler.pondAt(x, z) !== undefined) return DECK_IN_THE_WAY;
    }
    if (raft?.covers(x, z) || swallow?.covers(x, z) || drift?.covers(x, z)) return DECK_IN_THE_WAY;
    raycaster.set(castTarget.set(x, 40, z), down);
    const solid = scene.children.filter(
      (child) =>
        child !== water.mesh &&
        child !== player &&
        child !== others.group &&
        child !== boats.group &&
        child !== pint?.group &&
        child !== dawdler?.group &&
        child !== daylight?.group &&
        child !== raft?.group &&
        child !== drift?.group &&
        child !== swallow?.group &&
        child !== pod?.group &&
        child !== glides.group &&
        child !== together.group &&
        child !== inn?.rooms.group &&
        child !== seaShoals.group &&
        child !== passers.group &&
        // A bobber falls through the light of a lamp, and lies on a warm cell.
        child !== candle?.group &&
        child !== lineShow?.group &&
        child !== harbour?.group &&
        child !== longwhile?.group &&
        child !== hearth?.group &&
        child !== glowering?.group &&
        child !== castle?.group &&
        child !== heart?.group &&
        child !== punts?.group &&
        child !== lockShow?.group &&
        child !== seaFinds.group &&
        child !== parcelShow.group &&
        // Mist, light and the village as it was: a bobber falls through all of it.
        child !== driftingLight.group &&
        child !== hunts?.group &&
        child !== hunts?.light &&
        child !== strays.group &&
        child !== sparks.mesh &&
        child !== toys.group &&
        child !== blueLight?.group &&
        child !== fen?.group &&
        child !== homes?.group &&
        child !== walkers?.group &&
        child !== pastRooms?.group &&
        child !== dreams?.group &&
        child !== temple?.group &&
        child !== planks?.mesh &&
        child !== bank?.group &&
        child !== isles?.group &&
        child !== questThings?.group &&
        child !== line.object &&
        child !== splashes.mesh &&
        child !== aim.mesh &&
        child !== arches?.group &&
        child !== ring?.group &&
        child !== bells?.group &&
        child !== rope?.group &&
        child !== whirls.group &&
        child !== playtest?.group &&
        child !== placeTest?.group &&
        child !== trapRing.mesh &&
        child !== buoys.group &&
        child !== midway.group &&
        child !== ember.group &&
        child !== quarterholm.group &&
        child !== hooked?.root &&
        // Both of the grounds of Turnturtle are in it, the one she has now and the other.
        child !== caves?.group &&
        child !== auras.group,
    );
    // A ray meets hidden things too, and the bosses that are not there lie hidden round the middle of the sea.
    const isThere = (one: THREE.Object3D | null): boolean =>
      one === null || (one.visible && isThere(one.parent));
    const hit = raycaster
      .intersectObjects(solid, true)
      .find(({ object }) => !bossShow || !isIn(object, bossShow.group) || isThere(object));
    if (hit && hit.point.y >= -0.05) return hit.point.y;
    // The boat the player fishes from is in the way as land is. Others' are not, as in the room.
    return crew.aboard && boats.covers(crew.aboard.ownerId, x, z) ? DECK_IN_THE_WAY : undefined;
  };
  // --- Boats ---
  // The room keeps where every boat is and who is aboard. This page sails its
  // own player's boat and walks them about the deck, and tells the room.
  const crewMists = mistsOf(SEA);
  const crew = new Crew({
    ownId: () => link.id,
    boat: (ownerId) => boats.of(ownerId),
    ask: (request) => link.askBoat(request),
    sea: crewSea,
    mists: crewMists,
    letIn: (ownerId) => boats.letIn(ownerId) || bossShow?.ithmere.awake !== undefined,
    turnedBack: (mist) => {
      const [first, later] = mist.turned;
      say(readStored(TURNED_STORE) ? later : first);
      writeStored(TURNED_STORE, 'yes');
    },
    walkSpeed: WALK_SPEED,
    tiedAt: (ownerId) =>
      boats.tiedAt(ownerId) ?? lockShow?.heldAt(ownerId, performance.now() / 1000),
    keepOff: (boat, at) =>
      [...carriers, ...(hunts ? [hunts] : [])].reduce<Pose | undefined>(
        (there, one) => one.keepOff(boat, there ?? at) ?? there,
        undefined,
      ),
    drawn: (boat, at, steer, lasts, sea) =>
      playtest?.sails(boat, at, steer, lasts, sea) ??
      whirls.sails(boat, at, steer, lasts, sea) ??
      bossShow?.ray.sails(boat, at, lasts, sea) ??
      (kit.gust > 0
        ? sail({ ...boat, speed: boat.speed + kit.gust }, at, steer, lasts, sea)
        : undefined),
  });
  /** The whirlpools by the Spire of the Sunken Choir, and the way down in one. */
  const whirls = new WhirlShow(CHOIR.whirl, {
    boats,
    ownId: () => link.id,
    ask: (request) => link.askChoir(request),
    page: () => frameAt,
    say: (words, lasts) => say(words, lasts),
    play: (effect) => sound.play(effect),
    playAt: (effect, x, z, size) => sound.playAt(effect, x, z, size === undefined ? {} : { size }),
    shake: (pixels, lasts) => {
      if (!settings.lessFlashing) feel.shake(pixels, lasts);
    },
  });
  scene.add(whirls.group);
  // Flat on the water, they are not mirrored in it.
  pipeline.unreflected.push(whirls.group);
  /** The rough tests of the tow and of a whirlpool. A page that players get has none of it. */
  const playtest =
    import.meta.env.DEV && world
      ? new (await import('./playtest/PlaytestShow')).PlaytestShow({
          boats,
          ownId: () => link.id,
          ask: (request) => link.askPlaytest(request),
          page: () => frameAt,
          say: (words, lasts) => say(words, lasts),
          play: (effect) => sound.play(effect),
          splash: (x, z, droplets, power) => splashes.burst(x, z, droplets, power),
          shake: (pixels, lasts) => {
            if (!settings.lessFlashing) feel.shake(pixels, lasts);
          },
          player: player.position,
        })
      : undefined;
  /** Where the player stood before a test took them away. */
  const stoodAt = new THREE.Vector3();
  let weatherBefore: Weather | undefined;
  /** The plain tests of places to come. A page that players get has none of them either. */
  const placeTest =
    import.meta.env.DEV && playtest
      ? new (await import('./placetest/PlaceTestShow')).PlaceTestShow({
          hud: playtest.hud,
          ownId: () => link.id,
          ask: (request) => link.askPlace(request),
          page: () => frameAt,
          say: (words) => say(words),
          play: (effect) => sound.play(effect),
          splash: (x, z, droplets, power) => splashes.burst(x, z, droplets, power),
          shake: (pixels, lasts) => {
            if (!settings.lessFlashing) feel.shake(pixels, lasts);
          },
          isCalm: () => settings.lessFlashing,
          ...{ character, player: player.position, rig, canvas: pipeline.canvas },
          away: (isAway) => {
            // Out there it is always a fair noon, so that one try is like the next.
            if (isAway) {
              stoodAt.copy(player.position);
              weatherBefore = lookAs.weather;
              lookAs.weather = 'clear';
              views.held = placeTest?.wide;
              loop.walk();
              return;
            }
            player.position.copy(stoodAt);
            isSetDown = true;
            lookAs.weather = weatherBefore;
            views.held = undefined;
          },
        })
      : undefined;
  /** The page's clock at the frame being made. */
  let frameAt = performance.now() / 1000;
  let wasBelow = false;
  /** Whether the picture has closed for the way down a whirlpool. */
  let isWhirled = false;
  if (playtest) {
    scene.add(playtest.group);
    // Flat on the water, it is not mirrored in it.
    pipeline.unreflected.push(playtest.group);
    document.body.append(playtest.hud.element, playtest.hud.button);
  }
  if (placeTest) {
    scene.add(placeTest.group);
    pipeline.unreflected.push(placeTest.group);
  }
  /** The jump between shore and deck, and where on the shore it goes. */
  const hop = new Hop();
  const hopTo = new THREE.Vector3();
  /** Where the camera looks, from the player, and how high the deck is under a still sea. */
  const lookAhead = new THREE.Vector2();
  let deckFocus = 0;
  /** Whether somebody's boat has room for a guest. The owner's place is always kept. */
  const hasRoom = (ownerId: string): boolean => {
    const { boat } = boats.of(ownerId) ?? {};
    const isAboard = island?.players.get(ownerId)?.aboard === ownerId;
    return boat !== undefined && others.aboard(ownerId) - (isAboard ? 1 : 0) < boat.places - 1;
  };
  /** Boats the player ashore could step onto. */
  const boardable = (): { ownerId: string; away: number }[] => {
    const { x, z } = player.position;
    // In the Swallow a boat waits in its berth until its owner sails out.
    if (crew.aboard || inn?.isIn) return [];
    const found: { ownerId: string; away: number }[] = [];
    for (const { ownerId, boat, at } of boats.nearby(x, z, BOARD_REACH)) {
      if (ownerId !== link.id && !hasRoom(ownerId)) continue;
      const away = deckDistance(boat, at, x, z);
      if (away <= BOARD_REACH) found.push({ ownerId, away });
    }
    return found.sort((a, b) => a.away - b.away);
  };
  /** Whether a line thrown from where the player stands would land in water here. */
  const isOpenWater = (x: number, z: number): boolean => {
    // The net that a letter is for is as good as water.
    if (small?.takesLetter(x, z)) return true;
    // Straight down out of the Half-Pint there is always some.
    if (pint?.lands) return true;
    const cloud = punts?.isOpen(x, z);
    if (cloud !== undefined) return cloud;
    const water = walk?.waterAt(x, z);
    if (!works.isThere(water) || !late.isThere(water)) return false;
    if (small?.isThere(water, x, z) === false) return false;
    const level = poolLevel(x, z);
    const ground = groundAt(x, z);
    if (level === undefined) return ground === undefined;
    const { x: fromX, z: fromZ } = player.position;
    // Nothing may stand in the pool there, and it may not be on a step over the player's.
    // The old cloud under Highlorn has heads that stand up out of it, and a float lies on those too.
    const softly = inside(OLD_CLOUD, x, z) ? CLOUD_HEADS : 0.06;
    return (ground ?? level) <= level + softly && walk?.castReaches(fromX, fromZ, x, z) === true;
  };

  // --- Fishing ---
  // Nothing is decided here. The game sends what the player did to the
  // server and draws what comes back; the fish is known only at the reveal.
  let myName = '';
  /** The room's hour as last written, and when it arrived, for running the clock between. */
  let roomHour = Number.NaN;
  let roomHourAt = 0;
  const pageSeconds = (): number => performance.now() / 1000;
  // Signing in comes first; the island is drawn behind it meanwhile.
  await fontReady;
  const lookPortraits = new LookPortraits(pipeline.renderer, models);
  const characterList = new CharacterList({
    api: accountApi,
    picture: (shown) => lookPortraits.whole(shown),
    shape: STANDING,
  });
  const signIn = new SignIn({
    api: accountApi,
    characters: characterList,
    devTools: import.meta.env.DEV,
  });
  document.body.append(signIn.element, characterList.element);

  // --- The character creator and the wardrobe ---
  // While either is open the camera comes in close and the character faces
  // it; nothing else moves the player.
  /** Extra turn given to the character with the Turn button, in radians. */
  let dressTurn = 0;
  /** Steps the camera swung round so that the wardrobe is not in front of the player. */
  let dressSteps = 0;
  /** Whether this page plays a signed-in player, whose body cannot change. */
  let signedIn = false;
  /** Whether that player may choose their body once more, at the wardrobe. */
  let canRemake = false;
  let submitLook: (chosen: CharacterLook) => Promise<string | undefined> = async () => undefined;
  let answerLook: ((answer: LookAnswer) => void) | undefined;
  /** What is tried on at the wardrobe now. */
  let tried: CharacterLook | undefined;
  /** The crates of looks opened so far, by kind, or nothing where they are not to be had. */
  let cratesOpened: Record<string, number> | undefined;
  const lookMaker = new LookMaker({
    picture: {
      key: (part, shown) => (isEffect(part) ? shown[part] : LookPortraits.key(part, shown)),
      draw: (part, shown) =>
        isEffect(part)
          ? Promise.resolve(effectPicture(part, shown[part]))
          : lookPortraits.get(part, shown),
    },
    preview: (shown) => {
      tried = shown;
      character.setLook(shown);
    },
    turn: () => {
      dressTurn += Math.PI / 4;
    },
    submit: (chosen) => submitLook(chosen),
    matters: (part, shown) => matters(part, shown, models),
    buy: (thing) => buyClothes(thing),
    at: () => wardrobeBy(LOOKS, player.position.x, player.position.z)?.of,
    crates: () => cratesOpened,
    open: (crate, opened) => openCrate(crate, opened),
    coins: () => bagPanel.view?.coins ?? 0,
    cancel: () => character.setLook(look),
    closed: () => {
      tried = undefined;
      rig.turn(-dressSteps);
      dressSteps = 0;
    },
  });
  document.body.append(lookMaker.element);
  const WARDROBE_PROBLEMS: Record<Exclude<LookAnswer, { ok: true }>['problem'], string> = {
    away: 'Go up to the glass of a clothes shop to change, or to a wardrobe at home.',
    body: 'Your build, skin, face and eyes cannot change.',
    'not-a-look': 'That look is not one the game has.',
    unearned: 'You have not earned something you have on.',
  };
  const WARE_PROBLEMS: Record<WardrobeProblem, string> = {
    away: 'Go up to the glass of the shop that sells it to buy that.',
    coins: 'You do not have the coins for that.',
    owned: 'That is yours already.',
    unknown: 'That is not for sale here.',
    trading: 'Finish your trade first.',
    shut: 'Crates of looks are not sold here.',
    empty: 'You have all that was in it.',
    changed: 'You opened one elsewhere, and the odds are others now. Look at them again.',
  };
  let answerWare: ((problem: string | undefined) => void) | undefined;
  const buyClothes = (thing: string): Promise<string | undefined> =>
    new Promise((resolve) => {
      const done = (problem: string | undefined): void => {
        window.clearTimeout(timeout);
        answerWare = undefined;
        resolve(problem);
      };
      const timeout = window.setTimeout(
        () => done('The game server did not answer. Try again.'),
        5000,
      );
      answerWare = done;
      link.buyClothes(thing);
    });
  let answerCrate: ((answer: { thing: string } | { problem: string }) => void) | undefined;
  const openCrate = (
    crate: string,
    opened: number,
  ): Promise<{ thing: string } | { problem: string }> =>
    new Promise((resolve) => {
      const timeout = window.setTimeout(
        () => answerCrate?.({ problem: 'The game server did not answer. Try again.' }),
        5000,
      );
      answerCrate = (answer) => {
        window.clearTimeout(timeout);
        answerCrate = undefined;
        resolve(answer);
      };
      link.openCrate(crate, opened);
    });
  /** The glass behind the curtain of the Last Peg; or a wardrobe at `home`, which has only what is theirs. */
  const openWardrobe = (home?: { x: number; z: number }): void => {
    if (!home) link.askCrates();
    dressTurn = 0;
    // At the glass of the Last Peg there is room all round; any other stands against something.
    const near = wardrobeBy(LOOKS, player.position.x, player.position.z);
    const other = home ?? (near?.of ? near : undefined);
    if (other) {
      dressSteps = rig.turnClearOf({
        x: other.x - player.position.x,
        z: other.z - player.position.z,
      });
    }
    submitLook = (chosen) =>
      new Promise((resolve) => {
        const timeout = window.setTimeout(() => {
          answerLook = undefined;
          resolve('The game server did not answer. Try again.');
        }, 5000);
        answerLook = (answer) => {
          window.clearTimeout(timeout);
          answerLook = undefined;
          if (!answer.ok) {
            resolve(WARDROBE_PROBLEMS[answer.problem]);
            return;
          }
          if (LOOKS.body.some((part) => chosen[part] !== look[part])) canRemake = false;
          look = chosen;
          resolve(undefined);
        };
        link.setLook(chosen);
      });
    lookMaker.open('wardrobe', look, {
      remake: canRemake,
      ...(home && { home: true as const }),
      progress: (earn) =>
        earnProgress(earn, { fish: FISH, book: BOOK }, bookPanel.records, deeds()),
    });
  };
  /**
   * Makes the character of a newly signed-up player, and keeps it on the server. They stand
   * before the glass of the Last Peg meanwhile, where they will change their clothes later. Only
   * this page puts them there: they join the island afterwards.
   */
  const makeCharacter = (): Promise<void> =>
    new Promise((made) => {
      dressTurn = 0;
      const [glassAt] = LOOKS.wardrobes;
      const stood = player.position.clone();
      const stand = ({ x, z }: { x: number; z: number }, y = landHeight(x, z)): void => {
        // Dark until the room there is built.
        fade.classList.add('dark');
        wakesAt = seconds + STEP_SECONDS;
        player.position.set(x, y, z);
        rig.focus.set(x, 0, z);
      };
      if (insides && glassAt) stand(glassAt);
      submitLook = async (chosen) => {
        const kept = await accountApi.makeLook(chosen);
        if (!kept.ok) return explain(kept.problem);
        look = chosen;
        if (insides && glassAt) stand(stood, stood.y);
        made();
        return undefined;
      };
      lookMaker.open('create', randomLook(lookRandom));
    });
  // --- The bag, the merchant and the tackle shop ---
  // The room decides every sale and purchase; the panel asks and shows.
  const bobberPortraits = new ModelPortraits(
    pipeline.renderer,
    (id) => bobbers.make(id).object,
    BOBBER_PICTURE,
  );
  const rodPortraits = new ModelPortraits(
    pipeline.renderer,
    (id) => {
      const [name = '', isGilt] = id.split('|');
      const rod = models.spawn(name);
      if (isGilt) gild(rod);
      rod.rotation.x = -Math.PI / 4;
      return new THREE.Group().add(rod);
    },
    ROD_PICTURE,
  );
  /** A rod with what goes about it. */
  const rodPicture = async (id: string, isGilt = false): Promise<ImageData> =>
    withAura(await rodPortraits.get(isGilt ? `${id}|gilt` : id), ROD_AURAS[id], ROD_LINE);
  /** Somebody of the player's own build in each piece of gear. */
  const gearPortraits = new ModelPortraits(
    pipeline.renderer,
    (id) => {
      const wearer = new Character(look, models);
      wearer.emptyHands();
      wearer.setSuit(id);
      wearer.update(0, 0, 0);
      return wearer.root;
    },
    GEAR_PICTURE,
  );
  const gearPicture = async (id: string): Promise<ImageData> => {
    // Its models are in a file of their own, which comes when somebody first asks.
    while (!models.ready(SUIT_PIECE)) await new Promise((resolve) => setTimeout(resolve, 100));
    return gearPortraits.get(id);
  };
  const boatPortraits = new ModelPortraits(
    pipeline.renderer,
    (id) => {
      const boat = new THREE.Group();
      boat.add(models.spawn(`boat-${id}`));
      if (models.has(`boat-${id}-set`)) boat.add(models.spawn(`boat-${id}-set`));
      return boat;
    },
    BOAT_PICTURE,
  );
  // The traps in the water and the net of the boat. The room keeps them; this page knows how they stand.
  const trapBook = new TrapBook({
    now: () => performance.now(),
    kept: { read: () => readStored(TRAP_STORE), write: (last) => writeStored(TRAP_STORE, last) },
  });
  /** How far a trap is from the player's feet, or from the side of the boat they are aboard. */
  const trapAway = (trap: TrapView): number => {
    const { x, z } = trap;
    const on = crew.aboard && boats.of(crew.aboard.ownerId);
    if (on) return hullAway(on.boat, on.at, x, z);
    // On the rope of the winch they stand at it is as good as in their hands.
    if (midway.winches.reaches(trap, player.position.x, player.position.z)) return 0;
    return Math.hypot(x - player.position.x, z - player.position.z);
  };
  const trapPortraits = new ModelPortraits(
    pipeline.renderer,
    (id) => {
      // A bird's plumage is a version of its model.
      const [name = id, version] = id.split('#');
      return new THREE.Group().add(models.spawn(name, Number(version ?? 0)));
    },
    TRAP_PICTURE,
  );
  const birdPicture = (id: string): Promise<ImageData> => {
    const { variant = 0 } = BIRD.looks.find((look) => look.id === id) ?? {};
    return trapPortraits.get(`plummet-sits#${variant}`);
  };
  const birdPanel = new BirdPanel({
    bird: () => birds.bird,
    minutes: () => birds.minutes,
    page: () => {
      const own = new Set(FISH.filter(({ area }) => area === BIRD.only.area).map(({ id }) => id));
      return [...bookPanel.records].filter(({ fishId }) => own.has(fishId)).length;
    },
    picture: ({ id }) => birdPicture(id),
    ask: (request) => link.askBird(request),
    isTouch: () => touch.visible,
  });
  document.body.append(birdPanel.element);
  const petPortraits = new ModelPortraits(
    pipeline.renderer,
    (id) => {
      const [kind = '', hat = ''] = id.split('|');
      return kind
        ? petPicture(models, kind, hat)
        : new THREE.Group().add(models.spawn(`pet-hat-${hat}`));
    },
    { ...TRAP_PICTURE, ...PET_PICTURE, from: [3, 3, 8] },
  );
  /** The pictures wait for the models, which are sent for when they are first wanted. */
  const petPortrait = async (id: string): Promise<ImageData | undefined> => {
    for (let i = 0; i < 100 && !models.ready('pet-heart'); i++) {
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
    return models.ready('pet-heart') ? petPortraits.get(id) : undefined;
  };
  const petPanel = new PetPanel({
    pets: () => petShow.pets,
    hats: () => petShow.hats,
    full: (kind) => petShow.fullFor(kind),
    bag: () => bagPanel.view,
    picture: (kind, hat) => petPortrait(`${kind}|${hat}`),
    hatPicture: (hat) => petPortrait(`|${hat}`),
    fish: async (fishId, variant) => {
      const species = FISH.find(({ id }) => id === fishId);
      return species && smallFish().get(species, variant);
    },
    ask: (request) => link.askPet(request),
  });
  document.body.append(petPanel.element);
  let hadBird: BirdView['has'] | undefined;
  /** The room has said something new of the bird. One that has just become theirs is given a name. */
  const birdChanged = (): void => {
    const { has, out = false, name } = birds.bird ?? {};
    touch.setBird(out);
    birdPanel.refresh();
    bagPanel.refresh();
    if (hadBird === 'lent' && has === 'own' && !name) namesDue = true;
    hadBird = has;
  };
  /** Its panel is to open, once whoever gave it has said what they had to say. */
  let namesDue = false;
  /** Small pictures of fish, for the cells of the bag and the slots of a trade. Made when first wanted. */
  let smallShelf: PortraitShelf | undefined;
  const smallFish = (): PortraitShelf => {
    smallShelf ??= new PortraitShelf(pipeline.renderer, SMALL);
    return smallShelf;
  };
  const bagPanel = new BagPanel({
    bucket: {
      of: (fish, carried) => comforts.bucketWith(fish, carried),
      throwIn: (fish) => comforts.throwIn(fish),
    },
    traps: trapBook,
    askTrap: (request) => link.askTrap(request),
    askNet: (request) => link.askNet(request),
    trapsNear: () => trapBook.inReach(trapAway),
    winch: () => {
      const { x, z } = player.position;
      const winch = crew.aboard ? undefined : midway.winches.at(x, z);
      return winch && freeHooks(WINCHES, winch, trapBook.all);
    },
    trap: (id) => trapPortraits.get(id),
    kit: {
      words: () =>
        `Clothes that help: ${kit.on.length} of ${CLOTHES.slots}. A second rod, and sails`,
      open: () => {
        bagPanel.close();
        kit.panel.open();
      },
    },
    pets: {
      view: () => {
        const own = petShow.pets.find((one) => one.along);
        const kind = own && petKind(PETS, own.kind);
        const level = petLevel(PETS, own?.grown ?? 0).level;
        return {
          count: petShow.pets.length,
          along: own &&
            kind && {
              name: own.name || kind.name,
              words: givesWords(petGives(PETS, kind, level)).join('. '),
              kind: own.kind,
              hat: own.hat,
            },
        };
      },
      picture: (kind, hat) => petPortrait(`${kind}|${hat}`),
      open: () => {
        bagPanel.close();
        petPanel.open(petShow.pets.find((one) => one.along)?.kind);
      },
    },
    bird: {
      view: () => birds.bird,
      picture: birdPicture,
      open: () => {
        bagPanel.close();
        birdPanel.open();
      },
    },
    request: (request) => link.askBag(request),
    show: (itemId) => {
      bagPanel.close();
      link.act({ type: 'show', itemId });
    },
    equip: (rodId) => loop.equip(rodId),
    rodInUse: () => loop.rodId,
    rodKept: () => loop.kept,
    tackle: {
      desk: tackle,
      almanac: () => {
        bagPanel.close();
        almanacPanel.open();
      },
    },
    examined: () =>
      gildedRods(
        QUESTS,
        questLog.done().map(({ id }) => id),
      ),
    feedRod: (fish) => link.askRod({ type: 'feed', fish }),
    level: () => shownLevel ?? 1,
    book: () => bookPanel.records,
    draws: () => ({
      book: bookPanel.records,
      dark: bookPanel.dark,
      area: walk && areaNear((x, z) => walk?.waterAt(x, z), player.position),
    }),
    fish: (species, variant, isBig) => (isBig ? shelf : smallFish()).get(species, variant),
    rod: (id) => rodPicture(id, tackle.isGilded(id)),
    bobber: (id) => bobberPortraits.get(id),
    boat: async (id) => withAura(await boatPortraits.get(id), BOAT_AURAS[id], BOAT_LINE),
    callBoat: (boatId) => link.askBoat({ type: 'call', boatId }),
    boatOut: () => boats.of(link.id ?? '')?.boat.id,
    deeds: () => deeds(),
    quests: {
      canLead: (quest) =>
        questLog.offers().some(({ id }) => id === quest) ||
        questLog.underWay().some((one) => one.quest.id === quest),
      lead: (quest) => {
        if (questLog.leadTo(quest)) unfollowRecipe();
        questsDue = true;
      },
    },
    shelf: readRodShelf(readStored(ROD_SHELF_STORE)),
    shelved: (shelf) => writeStored(ROD_SHELF_STORE, rodShelfText(shelf)),
    sort: readSort(readStored(SORT_STORE)),
    sorted: (sort) => writeStored(SORT_STORE, sort),
    weather: {
      sells: () => {
        const { x, z } = player.position;
        const stall = HAZARDS.shops.find((one) => Math.hypot(one.x - x, one.z - z) < one.reach + 1);
        return stall?.sells ?? [];
      },
      buy: (gear) => link.askHazard({ type: 'buy', gear }),
      worn: () => hazardDesk.worn,
      wear: (gear) => hazardDesk.wear(gear),
      picture: gearPicture,
    },
  });
  document.body.append(bagPanel.element);
  // --- The aquarium hall ---
  // The room keeps the hall; the panel asks and shows, and `HallScene` draws it.
  const piecePortraits = new ModelPortraits(
    pipeline.renderer,
    (key) => {
      const [kind = '', paint] = key.split(' ');
      const model = models.spawn(`piece-${kind}`);
      const tint = AQUARIUM.pieces.paints[Number(paint)]?.color;
      if (tint !== undefined) paintTint(model, { tint });
      return model;
    },
    DECOR_PICTURE,
  );
  const decorPortraits = new ModelPortraits(
    pipeline.renderer,
    (id) => {
      const fish = FISH.find((entry) => entry.id === statueFish(id));
      if (!fish) {
        const { model, variant, scale = 1 } = decorModel(id);
        const small = models.spawn(model, variant);
        small.scale.setScalar(scale);
        return new THREE.Group().add(small);
      }
      const statue = new FishModel(goldFish(designOf(fish)));
      statue.root.rotation.y = Math.PI / 2;
      return new THREE.Group().add(statue.root);
    },
    DECOR_PICTURE,
  );
  const hallPanel = new HallPanel({
    rules: AQUARIUM,
    request: (request) => link.askHall(request),
    bag: () => bagPanel.view,
    level: () => shownLevel ?? 1,
    book: () => bookPanel.records,
    deeds: () => deeds(),
    decor: (id) => decorPortraits.get(id),
    piece: (kind, paint) => piecePortraits.get(`${kind} ${paint}`),
    room: () => hall?.room?.id,
    isDone: (quest) => questLog.isDone(quest),
    furnish: (id) => {
      hallPanel.close();
      furnish.open(id);
    },
  });
  document.body.append(hallPanel.element);
  const guildHallPanel = new GuildHallPanel({
    rules: AQUARIUM,
    request: (request) => link.askGuild(request),
    bag: () => bagPanel.view,
    decor: (id) => decorPortraits.get(id),
  });
  document.body.append(guildHallPanel.element);
  const visitPanel = new VisitPanel(AQUARIUM, (request) => link.askHall(request));
  document.body.append(visitPanel.element);
  /** Moving furniture about the player's own hall. */
  const furnishRay = new THREE.Raycaster();
  const furnishFloor = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const furnish = new Furnish(
    {
      rules: AQUARIUM,
      request: (request) => link.askHall(request),
      player: () => ({
        x: player.position.x - HALL_AT.x,
        z: player.position.z - HALL_AT.z,
        facing,
      }),
      people: () =>
        [player.position, ...others.standing()].map(({ x, z }) => ({
          x: x - HALL_AT.x,
          z: z - HALL_AT.z,
        })),
      floorAt: (clientX, clientY) => {
        const { left, top, width, height } = pipeline.canvas.getBoundingClientRect();
        const spot = new THREE.Vector2(
          ((clientX - left) / width) * 2 - 1,
          1 - ((clientY - top) / height) * 2,
        );
        furnishRay.setFromCamera(spot, rig.camera);
        const hit = furnishRay.ray.intersectPlane(furnishFloor, new THREE.Vector3());
        return hit ? { x: hit.x - HALL_AT.x, z: hit.z - HALL_AT.z } : undefined;
      },
      axes: () => ({
        up: rig.forward(new THREE.Vector3()),
        right: rig.rightward(new THREE.Vector3()),
      }),
      show: (held) => hall?.hold(held),
    },
    pipeline.canvas,
  );
  document.body.append(furnish.element);
  /** Black over the picture while the player goes through the doors, then gone. */
  const fade = document.createElement('div');
  fade.id = 'fade';
  document.body.append(fade);
  /** The keeper is still to say the words for a first visit, once the hall can be seen. */
  let welcomeDue = false;
  const hallNews = (message: HallMessage): void => {
    switch (message.type) {
      case 'hall': {
        const { key, mine, owner, income } = message.hall;
        if (hall?.view?.key !== key) {
          if (message.hall.guild) say(`Welcome to the hall of ${owner}.`);
          else if (!mine) say(`Welcome to ${owner}'s aquarium.`);
          else if (income && income.coins > 0) {
            const ready = income.coins.toLocaleString('en-GB');
            say(`Your fish have earned ${ready} coins. Collect them from ${curator?.name}.`);
          } else if (message.hall.guest) {
            const person = message.hall.guest.person;
            const guest = TOWNSFOLK.people.find(({ id }) => id === person)?.name;
            if (guest) say(`${guest} has come to look at your fish.`);
          }
        }
        hall?.set(message.hall);
        hallPanel.update(message.hall);
        furnish.update(message.hall);
        guildHallPanel.update(message.hall);
        visitPanel.update(message.hall);
        if (message.welcome) welcomeDue = true;
        break;
      }
      case 'left':
        leaveHall();
        if (message.shut) say('This aquarium has shut its doors to visitors.');
        break;
      case 'collected': {
        const { coins, xp, bait } = message;
        sound.play('coin');
        const found = bait.length > 0 ? `. Bait: ${baitList(bait)}` : '';
        hallPanel.say(
          `Collected ${coins.toLocaleString('en-GB')} coins and ${xp.toLocaleString('en-GB')} XP${found}.`,
        );
        break;
      }
      case 'halls':
        visitPanel.list(message.halls, message.name);
        break;
      case 'best':
        sound.play(message.after > message.before ? 'coin' : 'page');
        hallPanel.best(message);
        break;
      case 'signed':
        sound.play('stamp');
        visitPanel.say('Your sticker is in the book.');
        break;
      case 'doors':
        settingsPanel.setDoors(message.open);
        break;
      case 'bought': {
        const { kind, id } = message;
        const tank = AQUARIUM.tanks.find((entry) => entry.id === id);
        const habitat = AQUARIUM.habitats.find((entry) => entry.id === id);
        const food = AQUARIUM.income.foods.find((entry) => entry.id === id);
        const name = tank?.name ?? habitat?.name ?? food?.name ?? decorName(AQUARIUM, id);
        sound.play('coin');
        if (kind === 'piece') {
          hallPanel.say('It is yours, and waits under Yours to be set out.');
          break;
        }
        hallPanel.say(
          kind === 'decor' ? `${name} is yours. Go to a tank to set it out.` : `Bought ${name}.`,
        );
        const first = AQUARIUM.tanks.find((entry) => entry.room === tank?.room);
        const wing = AQUARIUM.rooms.find((entry) => entry.id === tank?.room);
        if (kind === 'tank' && wing?.from && first?.id === id) {
          hallPanel.close();
          banner.announce('A new wing is open', wing.name, [`${name} stands in it`], () => {
            sound.play('page');
            if (!settings.lessFlashing) feel.flash('gold');
          });
        }
        break;
      }
      case 'refused':
        if (furnish.isOpen) furnish.refused(message.problem);
        else if (hallPanel.isOpen) hallPanel.refused(message.problem);
        else if (visitPanel.isOpen) visitPanel.refused(message.problem);
        else say(HALL_PROBLEMS[message.problem]);
        break;
    }
  };
  /** Out of the hall, by the doors or because the connection went. */
  const leaveHall = (): void => {
    hall?.set(undefined);
    hallPanel.update(undefined);
    furnish.update(undefined);
    guildHallPanel.update(undefined);
    visitPanel.update(undefined);
    welcomeDue = false;
  };
  /** The layer of the deep that is drawn in place of the sea, by its id. */
  let deepShown: string | undefined;
  let deepWide = false;
  const deepDark = new THREE.Color();
  /** Down there is no sky and no sea to look at: only the layer, in its own light. */
  const showDeep = (): void => {
    const layer = pint?.layer;
    splashes.mesh.visible = !layer;
    if (!layer) return;
    sky.indoors = true;
    sky.room = pint?.light;
    scene.background = deepDark.setHex(layer.look.dark);
    water.mesh.visible = false;
    weatherShow.group.visible = false;
    setReflections(false);
    lampClock = 1;
  };
  /** Shows the inside of the hall or the world outside, whichever the player is in. */
  const showIndoors = (inside: boolean): void => {
    const room = insides?.at(player.position);
    // On top of the lighthouse there is no roof, but no sea either: it is drawn small, far below.
    const openAir = inside && room?.room.openAir === true;
    sky.indoors = inside && !openAir;
    sky.room = room && insides?.lightOf(room);
    scene.background = !inside ? outside : ((room && insides?.darkOf(room)) ?? dark);
    water.mesh.visible = !inside;
    weatherShow.group.visible = !inside || openAir;
    setReflections(QUALITY[quality].reflections && !inside);
    lampClock = 1;
    fade.classList.add('dark');
    // Out of the pool of the hall one is under water again.
    showDeep();
  };
  // --- The workbench ---
  // The room takes the parts and makes the thing; the panel asks and shows.
  /** A picture of something the workbench makes. */
  const madePicture = (
    { makes: { kind, id } }: Pick<Recipe, 'makes'>,
    size: 'usual' | 'cell' | 'big' = 'usual',
  ): HTMLElement | undefined => {
    const scale = size === 'usual' ? undefined : pictureScale() * (size === 'big' ? 2 : 1);
    switch (kind) {
      case 'rod':
        return pictureOf(rodPicture(id), ROD_PICTURE, scale);
      case 'bobber':
        return pictureOf(bobberPortraits.get(id), BOBBER_PICTURE, scale);
      case 'decor':
        return pictureOf(decorPortraits.get(id), DECOR_PICTURE, scale);
      case 'trap':
      case 'net':
        return pictureOf(trapPortraits.get(`${kind}-${id}`), TRAP_PICTURE, scale);
      default:
        // A suit is drawn on whoever wears it, as at the shop that sells it.
        if (HAZARDS.gear.some((one) => one.id === id)) {
          return pictureOf(gearPicture(id), GEAR_PICTURE, scale);
        }
        return smallIcon(id, { usual: 3, cell: 4, big: 8 }[size]);
    }
  };
  const benchPanel = new BenchPanel({
    request: (request) => {
      // One thing is followed at a time: a recipe or a quest.
      if (request.type === 'follow' && request.recipeId !== null) questLog.follow(undefined);
      questsDue = true;
      link.askBench(request);
    },
    level: () => shownLevel ?? 1,
    book: () => bookPanel.records,
    deeds: () => deeds(),
    picture: (recipe, isBig) => madePicture(recipe, isBig ? 'big' : 'cell'),
    made: () => {
      sound.play('hammer');
      // Sparks over the bench the player stands at.
      const bench = BENCH.benches.find(
        ({ x, z, reach }) =>
          Math.hypot(x - player.position.x, z - player.position.z) <= reach + 0.5,
      );
      if (bench) madeBurst(sparks, bench.x, player.position.y + 1, bench.z - 0.8);
    },
  });
  document.body.append(benchPanel.element);
  // --- The altar ---
  // The room draws every enchant. The desk hears it, says it, and knows what can be done from here.
  const altarDesk = new AltarDesk({
    keeper: altarKeeper,
    keeperName: altarKeeper?.name ?? '',
    lessons: () => ({ low: school.has('signs'), high: school.has('unwritten') }),
    scene: grotto,
    request: (request) => link.askAltar(request),
    bag: () => bagPanel.view,
    level: () => shownLevel ?? 1,
    rodInUse: () => loop.rodId ?? '',
    rod: (id) => pictureOf(rodPicture(id), ROD_PICTURE),
    hour: () => sky.hour,
    seconds: () => seconds,
    say: (words) => say(words),
    read: (title, lines, role, choices) => {
      shutPanels();
      noticePanel.open(title, lines, role, undefined, choices);
    },
    shutNotice: () => noticePanel.close(),
    sound: (name) => sound.play(name),
    beforePanel: () => {
      loop.walk();
      shutPanels();
    },
    shine: (x, y, z) => specialBurst(sparks, x, y, z, ALTAR_LIGHT, false),
  });
  document.body.append(altarDesk.panel.element);
  // --- The castle school of Duskquill ---
  const school: SchoolDesk = new SchoolDesk({
    request: (request) => link.askSchool(request),
    say: (words) => say(words),
    play: (effect) => sound.play(effect),
    beforePanel: () => {
      loop.walk();
      shutPanels();
    },
    quests: () => questLog.records,
    table: (at) => altarDesk.openTable(at),
  });
  document.body.append(school.panel.element);
  // --- The kiln and the beds of the Ember Isles ---
  const ember = new EmberIsles({
    models,
    lampLevel,
    sparks,
    ask: (request) => link.askEmber(request),
    quests: () => questLog.done().map(({ id }) => id),
    records: () => questLog.records,
    say: (words, lasts) => say(words, lasts),
    sound: (name) => sound.play(name),
    beforePanel: () => {
      loop.walk();
      shutPanels();
    },
    fishPicture: (fishId) => {
      const species = FISH.find(({ id }) => id === fishId);
      return (
        species &&
        pictureOf(
          shelf.get(species, {}).then((image) => image ?? new ImageData(1, 1)),
          { width: PORTRAIT_WIDTH, height: PORTRAIT_HEIGHT },
          1,
        )
      );
    },
    stuffPicture: (id) => smallIcon(id, 3),
    bobberPicture: (id) => pictureOf(bobberPortraits.get(id), BOBBER_PICTURE, 3),
  });
  document.body.append(...ember.panels.map(({ element }) => element));
  scene.add(ember.group);
  // --- Traps and nets ---
  // The room decides all of it. The desk hears it, says it, and knows what can be done from here.
  const trapDesk = new TrapDesk({
    book: trapBook,
    away: trapAway,
    ask: { trap: (request) => link.askTrap(request), net: (request) => link.askNet(request) },
    bag: () => bagPanel.view,
    level: () => shownLevel ?? 1,
    player: () => ({ x: player.position.x, z: player.position.z, facing }),
    boat: () => {
      const ownerId = crew.aboard?.ownerId;
      const at = ownerId === undefined ? undefined : boats.of(ownerId)?.at;
      if (ownerId === undefined || !at) return undefined;
      return {
        at,
        isMoving: boats.underWay(ownerId),
        atHelm: crew.atHelm,
        covers: (x, z) => boats.covers(ownerId, x, z),
      };
    },
    walk: () => walk,
    shoalAt: (x, z) => seaShoals.idAt(x, z),
    picture: ({ fishId, ...fish }) => {
      const species = FISH.find(({ id }) => id === fishId);
      return (
        species &&
        pictureOf(
          shelf.get(species, variantOf(fish)).then((image) => image ?? new ImageData(1, 1)),
          { width: PORTRAIT_WIDTH, height: PORTRAIT_HEIGHT },
          1,
        )
      );
    },
    say: (words, lasts) => {
      if (bagPanel.isOpen) bagPanel.say(words);
      else say(words, lasts);
    },
    sound: (name) => sound.play(name),
    splash: (x, z, droplets) => {
      splashes.burst(x, z, droplets, 1.2);
      ripple(x, z);
    },
    stopFishing: () => loop.walk(),
    beforeCard: () => shutPanels(),
    changed: (traps) => {
      maps.marks.setTraps(traps);
      bagPanel.refresh();
    },
  });
  document.body.append(trapDesk.panel.element);
  /** Pearls out of clams, and a whole school in the net. */
  const shore = new ShoreShow({
    models,
    say: (words, lasts) => say(words, lasts),
    sound: (name, x, z) => (name === 'chip' ? sound.playAt(name, x, z, {}) : sound.play(name)),
    splash: (x, z, droplets, power) => splashes.burst(x, z, droplets, power),
    ripple: (x, z) => ripple(x, z),
    ask: (request) => link.askShore(request),
    stopFishing: () => loop.walk(),
    near: (x, z, within) => passers.near(x, z, within),
    isLava: (x, z) => isLava(x, z),
    hasNet: () => (bagPanel.view?.nets.length ?? 0) > 0,
    netted: (fish) => {
      const [first, ...rest] = fish;
      if (!first) return;
      const heaviest = rest.reduce((a, b) => (b.grams > a.grams ? b : a), first);
      const species = FISH.find(({ id }) => id === heaviest.fishId);
      if (species) holdUp(new FishModel(designNow(species), variantOf(heaviest), true));
      shutPanels();
      trapDesk.panel.open(fish);
      markLevel();
    },
  });
  scene.add(shore.group);
  const shrinePanel = new ShrinePanel(SHRINE, WEATHER, (request) => link.askShrine(request));
  document.body.append(shrinePanel.element);
  const whisperPanel = new WhisperPanel({
    knows: ({ quest }) => quest === undefined || questLog.isDone(quest),
    dreamt: () => dreams?.dreamt ?? [],
    now: () => dreams?.now?.id,
    whisper: (word) => dreams?.whisper(word),
  });
  document.body.append(whisperPanel.element);
  // The notice board's tips: reading only.
  const noticePanel = new NoticePanel();
  document.body.append(noticePanel.element);
  const readNotices = (title: string, lines: readonly string[], above?: HTMLElement): void => {
    if (loop.busy) return;
    loop.walk();
    noticePanel.open(title, lines, undefined, above);
  };
  /** The great fish that come by next: where, and never what. */
  const sightingNews = (): string[] => sightingLines(hunts?.toCome ?? []);
  /** Where Raftmarket is, and where it goes next: known a day ahead. */
  const raftNews = (): string[] => {
    const news = raft?.notice(pageSeconds());
    if (!news) return [];
    return [
      `Raftmarket is tied up ${news.here}, for ${minutesWords(news.left)} more. After that, ${news.next}.`,
    ];
  };
  /** Where the Swallow breathes, and where she will next. */
  const whaleNews = (): string[] => newsLines(swallow?.news(pageSeconds()));
  /** Where the lights go tonight, which the number of the day says. */
  const driftNews = (): string[] => {
    const night = ((late.day % LANTERN_DRIFT.nights) + LANTERN_DRIFT.nights) % LANTERN_DRIFT.nights;
    const where = LANTERN_DRIFT.where[night];
    return where ? [`From half past eight tonight a row of lights goes by, ${where}.`] : [];
  };
  /** What the room has said about the sky. */
  const skyNews = (): SkyNews | undefined =>
    island && {
      hour: sky.hour,
      weather: island.weather,
      forecast: [...island.forecast] as Weather[],
      season: island.season,
      seasonMinutes: island.seasonMinutes,
    };
  /** The weather to come and the season, for the top of the notice board. */
  const forecast = (): HTMLElement | undefined => {
    const news = skyNews();
    if (!news) return undefined;
    return forecastElement(
      forecastLines(news, WEATHER),
      chooseInterfacePixel(window.devicePixelRatio),
      window.devicePixelRatio,
    );
  };
  // --- The guided first catch ---
  // The room keeps the step; the page shows the goal, a marker, and the guide's lines.
  let guideAt = GUIDE_FINISHED;
  let guideSkipped = false;
  /** Until when the guide's last word stands where the goal does, in page seconds. */
  let guideSaysUntil = 0;
  const skipGuide = (): void => {
    guideSkipped = true;
    link.askGuide({ type: 'skip' });
  };
  const guideBar = new GuideBar(skipGuide);
  // Between the player panel and the buttons on a computer; a phone moves it above the thumbs.
  document.body.append(guideBar.marker);
  const guideRod = RODS.find((rod) => rod.id === GUIDE.rod);
  const guidePerson = TOWNSFOLK.people.find((person) => person.id === GUIDE.guide);
  const guideStepped = (step: number): void => {
    const was = guideStep(GUIDE, guideAt);
    guideAt = step;
    if (opening.isOn) townsfolk?.gone.add(GUIDE.guide);
    else if (was?.aboard) townsfolk?.gone.delete(GUIDE.guide);
    // The button of the window that is asked for has its mark.
    for (const look of ['bag', 'book', 'chart'] as const) {
      if (guideLooks() === look) topBar.setLook(look, { alert: true });
      else if (was?.looks === look) topBar.setLook(look, { alert: false });
    }
    questsDue = true;
    post.told();
    // Finished just now, rather than long ago or by skipping: say so.
    if (was && !guideStep(GUIDE, step) && !guideSkipped && guideRod) {
      guideSaysUntil = seconds + GUIDE_SAYS_SECONDS;
      guideBar.finished(`You have the ${guideRod.name}. Good fishing!`, GUIDE_SAYS_SECONDS);
    }
  };
  /** Everybody who may ask for something, wherever they stand. */
  const questPeople = [
    ...TOWNSFOLK.people,
    ...DAWDLER.people,
    ...RAFTMARKET.people,
    ...LANTERN_DRIFT.people,
  ];
  /** Whether the guide still has something to show, besides saving up for the rod. Quests wait for that. */
  const guided = (): boolean => isTaught(GUIDE, guideAt);
  /** The window that the step in hand asks them to look into. */
  const guideLooks = (): GuideLook | undefined => guideStep(GUIDE, guideAt)?.looks;
  /** One of the windows of the guide is open. */
  const looked = (at: GuideLook): void => {
    if (guideLooks() === at) link.askGuide({ type: 'look', at });
  };
  /** The key that opens the window of the step in hand, for the goal's line. */
  const guideKey = (): string => {
    const code = ({ bag: 'KeyI', book: 'KeyJ', chart: 'KeyM', shop: undefined } as const)[
      guideLooks() ?? 'shop'
    ];
    return code && !touch.visible ? ` (${keyName(code)})` : '';
  };
  /** Where the marker points for the step in hand, if anywhere. */
  const guideTarget = new THREE.Vector3();
  const guidePlace = (): Place | undefined => {
    const step = guideStep(GUIDE, guideAt);
    switch (step?.marker) {
      case 'guide':
        return guidePerson;
      case 'merchant':
        return SHOPS.merchants[0];
      case 'rodShop': {
        // Only once the rod can be paid for, or while they are sent to look at it.
        if (step.doneBy === 'look') return SHOPS.rodShops[0];
        const coins = bagPanel.view?.coins ?? 0;
        const [shop] = SHOPS.rodShops;
        return shop && coins >= (guideRod?.price ?? 0) ? atDoor(shop) : undefined;
      }
      default:
        return undefined;
    }
  };

  /** The way there: to the door, where the place or the player is on another floor. */
  const guideLead = (): Place | undefined => {
    const to = guidePlace();
    const door = to && insides?.wayTo(player.position, to);
    return door ? { ...door, area: to.area } : to;
  };

  /**
   * What a townsperson has to say, and what there is to answer. The guide says
   * the step in hand. Once a new player only saves up for the rod, any quest of
   * his comes first: one to take, one under way, or one to tell of.
   */
  const talkTo = (person: Townsperson): void => {
    if (loop.busy) return;
    loop.walk();
    const step = person.id === GUIDE.guide ? guideStep(GUIDE, guideAt) : undefined;
    if (!step || (!guided() && questLog.matters(person.id).length > 0)) {
      for (const one of folkShown) one.talking = person.id;
      questTalk.open(person);
      return;
    }
    noticePanel.open(person.name, step.lines, person.role);
    if (step.doneBy === 'talk') link.askGuide({ type: 'talk' });
  };

  // --- Quests ---
  // The room decides every step. The log puts its word together with the game
  // data, the bag and the level, and all the rest is read from the log: the
  // talk, the quest book, the signs over heads, the goal and the world.
  /** Where the player last stood still, and for how many seconds by now. */
  const stillness = { x: 0, z: 0, seconds: 0 };
  /** The places landed on, as the room has them. */
  let landedOn: readonly string[] = [];
  /** Every quest there is, and the jobs of the crews of Lashings, which are moved on as quests are. */
  const allQuests = [...QUESTS, ...CREW_RULES.jobs.map(({ quest }) => quest)];
  const questLog = new QuestLog({
    quests: allQuests,
    puzzles: PUZZLES,
    requests: REQUESTS,
    people: [...TOWNSFOLK.people, ...PAST_FOLK, ...peopled.flatMap(({ people }) => people)],
    hidden: HIDDEN_PLACES,
    carried: () => bagPanel.view?.fish ?? [],
    standing: () => ({
      level: shownLevel ?? 1,
      visited: landedOn,
      rods: bagPanel.view?.rods,
    }),
    kept: {
      read: () => readStored(FOLLOWED_STORE),
      write: (quest) =>
        quest === null ? forgetStored(FOLLOWED_STORE) : writeStored(FOLLOWED_STORE, quest),
    },
    now: () => Date.now(),
    bell: {
      since: () => (bell.at(seconds).state === 'rings' ? bell.since(seconds) : undefined),
      // The nearest that this player may pull.
      get rope() {
        const { x, z } = player.position;
        const away = (rope: { x: number; z: number }) => Math.hypot(rope.x - x, rope.z - z);
        const [rope] = [...BELL.ropes]
          .filter(({ quest }) => quest === undefined || questLog.isDone(quest))
          .sort((a, b) => away(a) - away(b));
        return rope ?? { x: 0, z: 0, reach: 0 };
      },
    },
    // On the round itself the lamps have an arrow of their own.
    lampAhead: () => (lampShow?.carries ? undefined : LAMP_ROUND.start),
    ringStart: (course) => ({ ring, bells, rope })[course]?.start(),
    stormSpot: (what, from) => (what === 'fork' ? jar : storm)?.spotFor(from, what),
    rainsBack: () => temple?.back ?? [],
    oldest: () => daylight?.besideOldest(),
    grab: (act) => grabSide.spotFor(act),
    sky: () => ({ time: timeOfDay(sky.hour), weather: weatherSeen() }),
    isBare: (plinth) => small?.turnabout.isBare(plinth) ?? false,
    still: () => stillness,
  });
  /** The crews of Lashings, Jethro's barrow, and the Purser on the player's shoulder. */
  const crewSide = new CrewSide({
    models,
    request: (request) => link.askCrew(request),
    goal: (job) => questLog.underWay().find(({ quest }) => quest.id === job)?.goal,
    followed: (job) => questLog.followed === job,
    follow: (job) => {
      questLog.follow(job);
      questsDue = true;
      unfollowRecipe();
    },
    say: (words, lasts) => say(words, lasts),
    announce: (heading, title, lines, isRank) =>
      banner.announce(heading, title, lines, () => {
        sound.play('questDone');
        if (isRank && !settings.lessFlashing) feel.flash('gold');
      }),
    play: (effect) => sound.play(effect),
    changed: () => {
      const { person } = PARROT;
      if (crewSide.isAlong) townsfolk?.gone.add(person);
      else townsfolk?.gone.delete(person);
      bagPanel.refresh();
      questPanel.refresh();
    },
    snap: birds.snap,
  });
  scene.add(crewSide.group);
  for (const panel of crewSide.panels) document.body.append(panel.element);
  /** The cranes of Lashings, the maps that come up there and the chests they lead to. */
  const grabSide: GrabSide = new GrabSide({
    request: (request) => link.askGrab(request),
    play: (effect) => sound.play(effect),
    playTable: (effect) => sound.play(effect),
    layGold: () => link.askMidway({ type: 'gold-lay' }),
    say: (words) => say(words, HELM_NOTE_SECONDS),
    announce: (heading, title, lines) =>
      banner.announce(heading, title, lines, () => {
        sound.play('chest');
        if (!settings.lessFlashing) feel.flash('gold');
      }),
    ripple: (x, z) => ripple(x, z),
    ready: () => {
      loop.walk();
      shutPanels();
    },
    mapped: (at) => maps.marks.setDig('Your map of four corners', at),
  });
  for (const panel of grabSide.panels) document.body.append(panel.element);
  /** What people can notice about the player, all of which this page has been told anyway. */
  const noticed = (): Noticed => {
    const bag = bagPanel.view;
    const { done, doing } = questLog.days;
    const { records } = bookPanel;
    const { x, z } = player.position;
    const near = others.all.filter(({ at }) => Math.hypot(at.x - x, at.z - z) <= FRIEND_BESIDE);
    const heardOf = hunts?.heardOf ?? { here: [], over: [] };
    const caught = records.filter(({ catches }) => catches > 0);
    return {
      time: timeOfDay(sky.hour),
      weather: weatherSeen(),
      season: seasonSeen(),
      rod: loop.rodId,
      bobber: bag?.bobber,
      holding: held && { fishId: held.model.design.id, ...held.model.variant },
      bag: bag?.fish ?? [],
      owns: bag ? [...bag.rods, ...bag.boats, ...bag.bobbers, ...bag.charms] : [],
      caught: caught.map(({ fishId }) => fishId),
      done,
      doing,
      been: [...landedOn, ...questLog.places],
      numbers: {
        landed: caught.reduce((sum, { catches }) => sum + catches, 0),
        lost: questLog.lost,
        kinds: caught.length,
        places: landedOn.length,
        quests: done.size,
        level: shownLevel ?? 1,
        rods: bag?.rods.length ?? 0,
        coins: bag?.coins ?? 0,
      },
      title: bookPanel.title,
      boat: boats.of(link.id ?? '')?.boat.id,
      name: myName,
      huntsHere: heardOf.here,
      huntsOver: heardOf.over,
      letterWaits: post.waiting > 0,
      sent: post.sent,
      crews: crewSide.ranks,
      friend: near.some(({ id }) => socialMade?.people.isFriend(id)),
      abroad: { ...abroad(TRAVELS, Date.now()), ...guestsAbroad(GUESTS, Date.now()) },
    };
  };
  const noticing = new Noticing({
    now: noticed,
    known: (person) => questLog.known(person),
    day: () => Math.floor(Date.now() / (WORLD_RULES.dayLengthSeconds * 1000)),
  });
  /** Everybody who stands about, wherever that is. */
  const folkShown = [...(townsfolk ? [townsfolk] : []), ...peopled.map(({ folk }) => folk)];
  for (const one of folkShown) {
    one.voice = {
      greeting: (person) => noticing.greeting(person),
      time: () => timeOfDay(sky.hour),
    };
  }
  // The stones of the puzzles stand there for all to see, before a word from the room.
  questThings?.set(questLog.things(), questLog.pieces());
  /** What the player has done besides catching fish, for things earned by it. */
  const deeds = (): Deeds => ({
    level: shownLevel ?? 1,
    guild: [...(socialMade?.guild.panel.things ?? []), ...(market?.looks ?? [])],
    guildPoints: socialMade?.guild.panel.earned ?? 0,
    chests: chestsDug,
    cards: questPanel.cards,
    quests: questLog.done().map(({ id }) => id),
    places: questLog.places,
    cup: cups?.best ?? 0,
    homes: homes?.houses.length ?? 0,
    dreams: dreams?.dreamt.length ?? 0,
    evenings: daylight?.evenings ?? 0,
    quickLamps: isQuick(
      LAMP_ROUND,
      lampShow?.best === undefined ? undefined : lampShow.best * 1000,
    ),
    bosses: bossDeeds(bossShow?.records ?? [], BOSSES),
    hunts: huntDeeds(hunts?.records ?? []),
    crews: crewSide.ranks,
    rounds: bill?.rounds ?? 0,
    bargains: crewSide.bargains,
    unlanded: unlanded.deeds,
    firsts: firsts.has.size,
    pod: pod?.minutes ?? 0,
    glides: glides.been.length,
    chases: lineShow?.wins ?? 0,
    together: together.done,
    lost: questLog.lost,
  });
  /** A fish somebody asks for: its portrait, or its shape alone until one is in the book. */
  const fishPicture = (fishId: string, variant?: FishVariant): HTMLElement | undefined => {
    const species = FISH.find((fish) => fish.id === fishId);
    if (!species) return undefined;
    const canvas = document.createElement('canvas');
    canvas.width = PORTRAIT_WIDTH;
    canvas.height = PORTRAIT_HEIGHT;
    canvas.setAttribute('aria-hidden', 'true');
    // One of the player's own is no secret to them.
    const known = variant || bookPanel.records.some((record) => record.fishId === fishId);
    void shelf.get(species, variant).then((image) => {
      if (!image) return;
      const { data, width, height } = image;
      const shown = known
        ? image
        : new ImageData(silhouette(data, width, height, SHAPE_BODY, SHAPE_RIM), width, height);
      canvas.getContext('2d')?.putImageData(shown, 0, 0);
    });
    return canvas;
  };
  /** The same as small as a cell of the bag has it. */
  const smallFishPicture = (fishId: string): HTMLElement | undefined => {
    const species = FISH.find((fish) => fish.id === fishId);
    const isKnown = bookPanel.records.some((record) => record.fishId === fishId);
    return (
      species &&
      modelPicture(
        smallFish()
          .get(species)
          .then(
            (image) =>
              image &&
              (isKnown
                ? image
                : new ImageData(
                    silhouette(image.data, image.width, image.height, SHAPE_BODY, SHAPE_RIM),
                    image.width,
                    image.height,
                  )),
          ),
        SMALL.shown,
      )
    );
  };
  const facePortraits = new FacePortraits(pipeline.renderer, models);
  const facePicture = (person: Townsperson): HTMLElement =>
    modelPicture(facePortraits.get(person), FACE_PICTURE);
  noticePanel.faceOf = (name) => {
    const person = questPeople.find((one) => one.name === name);
    return person && facePicture(person);
  };
  /** What a quest gives beside coins, small enough for a line of words. */
  const prizePortraits = new ModelPortraits(
    pipeline.renderer,
    (key) => {
      const [kind = '', id = ''] = key.split(' ');
      if (kind === 'bobber') return bobbers.make(id).object;
      if (kind === 'decor') return models.spawn(`decor-${id}`);
      return models.spawn(kind === 'rod' ? id : `${kind}-${id}`);
    },
    PRIZE_PICTURE,
  );
  const prizePicture = ({ kind, id }: PrizeThing): HTMLElement | undefined => {
    if (kind === 'other') return cellMark('gift');
    if (kind === 'charm') return smallIcon(id, 2);
    if (kind === 'gear') return modelPicture(gearPicture(id), GEAR_PICTURE, 1);
    if (!['bobber', 'decor', 'rod', 'trap', 'boat'].includes(kind)) return cellMark('gift');
    return modelPicture(prizePortraits.get(`${kind} ${id}`), PRIZE_PICTURE, 1);
  };
  /** Asks the room about a quest. Without a connection a talk hears so at once, or it would wait for good. */
  const askQuest = (request: QuestRequest): void => {
    if (link.available) {
      link.askQuest(request);
      return;
    }
    questTalk.heard({ type: 'refused', problem: 'unknown' });
    if (!noticePanel.isOpen) say('Not connected to the game server. Trying again.');
  };
  const questTalk = new QuestTalk({
    done: () => ({
      records: questLog.records,
      places: questLog.places,
      time: timeOfDay(sky.hour),
      ranks: crewSide.ranks,
    }),
    log: questLog,
    panel: noticePanel,
    ask: askQuest,
    picture: fishPicture,
    small: smallFishPicture,
    carried: () => bagPanel.view?.fish ?? [],
    noticing,
    callAfter: (person, words) => {
      for (const one of folkShown) one.call(person, words);
    },
    held: (itemId) => link.act({ type: 'show', itemId }),
    extras: (person) => town.extras(person),
  });
  /** The inns of the large towns, and those who know it all there. */
  const town = new TownSide({
    drinks: (person) => [...drinks.extras(person), ...toys.extras(person)],
    ask: (request) => link.askTown(request),
    noticed,
    carried: () => bagPanel.view?.fish ?? [],
    picture: fishPicture,
    left: ({ town: id }) => {
      const own = TOWNS.find((one) => one.id === id);
      if (!own) return [];
      const kinds = FISH.filter(({ area }) => area === own.area);
      const { records } = bookPanel;
      const have = kinds.filter((fish) =>
        records.some(({ fishId, catches }) => fishId === fish.id && catches > 0),
      );
      return leftHere({
        town: own,
        offers: questLog.offers(),
        people: TOWNSFOLK.people.filter((person) => placeAt(SEA, person.x, person.z)?.id === id),
        page: {
          name: AREAS.find((area) => area.id === own.area)?.name ?? '',
          kinds: kinds.length,
          have: have.length,
        },
        hidden: HIDDEN_PLACES,
        found: questLog.places,
        brought: questLog.brought(),
      });
    },
    mayRest: () => {
      if (loop.busy) return false;
      loop.walk();
      return true;
    },
    dark: (long) => {
      fade.classList.add('dark');
      wakesAt = seconds + long;
    },
    say: (words) => say(words, HELM_NOTE_SECONDS),
  });
  /** The pillow at the top of Coral Steps, and the great fish one dreams of on it. */
  const night = new NightSide({
    ask: (request) => link.askNight(request),
    mayRest: () => {
      if (loop.busy) return false;
      loop.walk();
      return true;
    },
    dark: (long) => {
      fade.classList.add('dark');
      wakesAt = seconds + long;
    },
    say: (words, long) => say(words, long),
    announce: (heading, title, lines) =>
      banner.announce(heading, title, lines, () => sound.play('page')),
    play: (effect) => sound.play(effect),
    fetch: (pack) => models.fetch(pack),
    me: () => link.id,
    nameOf: (id) => island?.players.get(id)?.name,
  });
  document.body.append(night.top);
  noticePanel.closed = () => {
    questTalk.shut();
    for (const one of folkShown) one.talking = undefined;
  };
  /** One thing is followed at a time: a quest takes the place of a recipe. */
  const unfollowRecipe = (): void => {
    if (bagPanel.view?.recipe) link.askBench({ type: 'follow', recipeId: null });
  };
  /** The mailboxes and the boards of jobs in the large towns, and the favours people ask. */
  const post = new PostSide({
    askJobs: (request) => link.askJobs(request),
    askPost: (request) => link.askPost(request),
    askRound: (request) => link.askRound(request),
    visited: () => landedOn,
    level: () => shownLevel ?? 1,
    coins: () => bagPanel.view?.coins ?? 0,
    name: () => myName,
    picture: (present) => {
      if (present.give !== 'fish') return 'id' in present ? smallIcon(present.id, 3) : undefined;
      const { id, shiny, blessed, coat } = present;
      const variant = {
        ...(shiny && { shiny }),
        ...(blessed && { blessed }),
        ...(coat && { coat }),
      };
      return fishPicture(id, variant);
    },
    mayOpen: () => {
      if (loop.busy) return false;
      loop.walk();
      shutPanels();
      return true;
    },
    say: (words) => say(words, HELM_NOTE_SECONDS),
    sound: (name) => sound.play(name === 'coins' ? 'coin' : name),
    waits: (count) => {
      // The guide comes first: a new player has enough to look at until then.
      topBar.post(count > 0 && !guided() ? waitingWords(count) : undefined);
    },
    changed: () => questPanel.refresh(),
  });
  if (world) {
    post.raise(models);
    scene.add(post.flags);
  }
  document.body.append(post.post.element, post.jobs.element);
  const questPanel = new QuestPanel({
    whatNow: () => openNow('next'),
    jobs: (dropping) => post.rows(dropping),
    dropJob: ({ town, day, slot }) => link.askJobs({ type: 'drop', town, day, slot }),
    log: questLog,
    people: questPeople,
    prizeThing: questThing,
    prizePicture: (questId) => {
      const thing = questPicture(questId);
      return thing && prizePicture(thing);
    },
    face: facePicture,
    progress: (earn) => earnProgress(earn, { fish: FISH, book: BOOK }, bookPanel.records, deeds()),
    title: () => bookPanel.title,
    wear: (title) => link.wearTitle(title),
    picture: smallFishPicture,
    coins: () => bagPanel.view?.coins ?? 0,
    guided,
    landed: () => landedOn,
    level: () => shownLevel ?? 1,
    rods: () => bagPanel.view?.rods ?? [],
    askWeek: (request) => link.askWeek(request),
    followed: () => {
      questsDue = true;
      if (questLog.followed) unfollowRecipe();
    },
    giveUp: (quest) => link.askQuest({ type: 'giveUp', quest }),
  });
  document.body.append(questPanel.element);

  // The signs, the goal and the quest book are brought up to date in the frame
  // loop, once for all that has changed, and not while a fish is still coming
  // in: what it counts for is not told before the fish is seen.
  let questsDue = true;
  /** The followed quest's goal, once a new player is free to follow one. */
  let questGoal: string | undefined;
  /** The same for a recipe that is followed instead. */
  let makingGoal: string | undefined;
  /** Whether the goal line showed it in the last frame, and not the guide's or a map's. */
  let questing = false;
  /** The quests on offer when last looked, to notice a new one. */
  let offered: readonly string[] | undefined;
  const showQuests = (): void => {
    questsDue = false;
    works.settle();
    // A new player has one thing to follow at a time, and the guide comes first.
    const free = island !== undefined && !guided();
    for (const { id } of TOWNSFOLK.people) {
      townsfolk?.setMark(id, free ? questLog.mark(id) : undefined);
    }
    for (const { id } of TOWNSFOLK.people) {
      const wants = free ? wantsOf(questLog, id) : [];
      townsfolk?.setWants(id, wantsKey(wants), () => wantsRow(wants, smallFishPicture));
    }
    for (const { folk, people } of peopled) {
      for (const { id } of people) folk.setMark(id, free ? questLog.mark(id) : undefined);
    }
    const goal = free ? questLog.goal() : undefined;
    questGoal = goal && goalWords(goal);
    const followed = RECIPES.find(({ id }) => id === bagPanel.view?.recipe);
    makingGoal =
      free && followed && bagPanel.view ? recipeGoal(followed, bagPanel.view) : undefined;
    questLeadAt = 0;
    questPanel.refresh();
    if (!island || !questLog.ready) return;
    // On joining it is only noted who has a quest to offer. After that a new one marks the button.
    const offers = free ? questLog.offers().map(({ id }) => id) : [];
    const known = offered ?? offers;
    offered = offers;
    if (!questPanel.isOpen && offers.some((id) => !known.includes(id))) {
      topBar.setLook('quests', { alert: true });
    }
  };

  /** Where the followed quest leads, how high its marker stands there, and the island it is on. */
  interface QuestLead extends QuestTarget {
    top: number;
    place: string | undefined;
  }
  let questLead: QuestLead | undefined;
  /** When to look again where it leads, in page seconds. */
  let questLeadAt = 0;
  const leadOn = (): QuestLead | undefined => {
    const target = questLog.target(player.position);
    // Nothing up there is any way to walk from the Room Below.
    if (!target || isBelow(player.position.x, player.position.z)) return undefined;
    // Nor from the Bellows to anywhere else. To what is down there leads its hatch.
    const { x: hereX, z: hereZ } = player.position;
    if (inBellows(hereX, hereZ) !== inBellows(target.x, target.z)) {
      if (inBellows(hereX, hereZ)) return undefined;
      const { x, z } = BREATH.out;
      const top = (footing?.landAt(x, z) ?? player.position.y) + OVER_PLACE;
      return { ...target, x, z, reach: 1, top, person: undefined, place: 'emberjaw-caldera' };
    }
    // To Enough and back there is only the haze.
    const haze = acrossHaze(player.position, target);
    if (haze === 'nowhere') return undefined;
    if (haze) return { ...haze, top: OVER_PLACE, place: undefined };
    // Aboard, one goes from hall to hall of Candlemouth by the ways for boats.
    const gate = crew.aboard && candle?.wayTo(player.position, target);
    if (gate) {
      const { x, z } = gate;
      return { x, z, reach: 3, top: OVER_PLACE, place: placeAt(SEA, x, z)?.id };
    }
    // Along a river or down a mine one is carried: it leads to where one gets on.
    const landing = lineShow?.wayTo(player.position, target);
    if (landing) {
      const { x, z, reach } = landing;
      const top = (footing?.landAt(x, z) ?? player.position.y) + OVER_PLACE;
      return { x, z, reach, top, place: placeAt(SEA, x, z)?.id };
    }
    // On another floor, it leads to the door that goes there.
    const door = insides?.wayTo(player.position, target);
    if (door) {
      const { x, z, reach } = door;
      const ground = footing?.landAt(x, z) ?? player.position.y;
      const place = placeAt(SEA, x, z)?.id;
      return { x, z, reach: reach * 0.8, top: ground + OVER_PLACE, place };
    }
    // By day the lamplighter is nowhere to be led to.
    if (!drift?.isKnown && LANTERN_DRIFT.people.some(({ id }) => id === target.person)) {
      return undefined;
    }
    const place = SEA.places.find(
      ({ x, z, radius }) => Math.hypot(target.x - x, target.z - z) <= radius,
    )?.id;
    const person = [
      ...TOWNSFOLK.people,
      ...PAST_FOLK,
      ...peopled.flatMap(({ people }) => people),
    ].find(({ id }) => id === target.person);
    if (person) {
      // Near enough to be greeted, the sign over their head is in view and says the rest.
      return { ...target, reach: TOWNSFOLK.greetReach, top: person.y + OVER_SIGN, place };
    }
    const ground = footing?.landAt(target.x, target.z) ?? player.position.y;
    return { ...target, reach: target.reach - 0.3, top: ground + OVER_PLACE, place };
  };

  /**
   * The places on the chart, and those the arrows at sea point to: not one in
   * a mist whose light the player has not got, unless a friend has taken them there.
   */
  let placesSeen: readonly string[] = [];
  let seaHeardOf = SEA;
  const hasLight = (mist: MistRules): boolean => mistKnows(mist, questLog.records);
  /** Aboard a friend's boat, inside a mist the player has not heard of: nothing points out of it. */
  const inUnheardMist = (x: number, z: number): boolean => {
    const found = mistAt(crewMists, { x, z });
    return found !== undefined && !seaHeardOf.places.some(({ id }) => id === found.mist.place);
  };
  /** Those with a new quest for the player, on places they have been to and not where nobody has found the way. */
  const questGivers = (): { x: number; z: number; name: string }[] => {
    if (!island || guided()) return [];
    const isFound = (x: number, z: number): boolean => {
      const place = placeAt(SEA, x, z);
      return (
        place !== undefined &&
        placesSeen.includes(place.id) &&
        !HIDDEN_PLACES.some(
          (one) => !questLog.places.includes(one.id) && Math.hypot(one.x - x, one.z - z) < 4,
        )
      );
    };
    return TOWNSFOLK.people.flatMap(({ id, name, x, z }) =>
      questLog.mark(id) === 'offer' && isFound(x, z) ? [{ x, z, name }] : [],
    );
  };
  const showChart = (): void => {
    const hidden = SEA.mists
      .filter((mist) => !placesSeen.includes(mist.place) && !hasLight(mist))
      .map(({ place }) => place);
    seaHeardOf = { ...SEA, places: SEA.places.filter(({ id }) => !hidden.includes(id)) };
    maps.marks.setVisited(placesSeen, hidden);
  };

  /** The map the player walks by now, with the ways open to them, by the rule the room keeps (`walkOf`). */
  const walkNow = (): WalkMap | undefined => {
    const open = openWays(SEA_MAP.ways, {
      bell: bell.holds(seconds),
      breath: ledgesHold(BREATH, sky.hour),
      turtle: caves?.turtle.ways ?? 'lies',
      awake: bossShow?.ithmere.opensGate,
      reached: (quest, step) => hasReached(questLog.records, quest, step),
      quests: questLog.done().map(({ id }) => id),
      puzzles: questLog.solved(),
      songs: songWays(CHOIR, sky.hour),
      level: dangles?.level ?? [],
      raised: harbour?.isRaised === true,
      drained: [...(small?.open(sky.hour) ?? []), ...(castle?.ways ?? [])],
      festival: festival.id,
    });
    const now = walk?.with(heldWays(CHOIR, open, songAt(CHOIR, sky.hour), bossShow?.crab.held));
    return now && small ? small.turnabout.on(now) : now;
  };
  /** Shows the old ways this player has for good, which hold them without the bell. */
  const mendWays = (): void => {
    if (fen) fen.finished = questLog.done().map(({ id }) => id);
    fen?.mend(
      openWays(SEA_MAP.ways, {
        bell: false,
        quests: questLog.done().map(({ id }) => id),
        puzzles: questLog.solved(),
      }),
    );
    rideShow.set(questLog.records, player.position);
    leads.set(questLog.records);
    small?.quests(
      questLog.records,
      openWays(SEA_MAP.ways, {
        bell: false,
        reached: (quest, step) => hasReached(questLog.records, quest, step),
        quests: questLog.done().map(({ id }) => id),
        puzzles: [],
      }),
      questLog.places,
    );
  };
  /** The old houses saying good night back: since when, whose turn is next, and whether it is told in words. */
  let answered: { at: number; next: number; aloud: boolean } | undefined;
  /** The hour of the last frame, to notice the evening. */
  let hourBefore = sky.hour;
  const hearAnswer = (): void => {
    // Every evening they say it to whoever said it first, without a word of ours.
    const isEvening = hourBefore < GOOD_NIGHT_HOUR && sky.hour >= GOOD_NIGHT_HOUR;
    hourBefore = sky.hour;
    const here = fenShare(player.position.x, player.position.z) > 0.5;
    if (isEvening && here && questLog.isDone('good-night-mistmere') && !bell.holds(seconds)) {
      answered = { at: seconds, next: 0, aloud: false };
      fen?.answer();
    }
    if (!answered) return;
    const house = GOOD_NIGHTS[answered.next];
    if (!house) {
      if (answered.aloud)
        say('All five light at once. Then the water is still.', HELM_NOTE_SECONDS);
      answered = undefined;
      return;
    }
    if (seconds < answered.at + answered.next * ANSWER_EACH) return;
    sound.play('doorBell', { note: GOOD_NIGHTS.length - 1 - answered.next });
    if (answered.aloud) say(`The house with the ${house.mark} says good night.`);
    answered.next++;
  };
  /** Whether the bell rang in the last frame: with it come things and people of the past. */
  let wasRinging = false;
  /** The part of the day and the weather then: some things are there only at an hour or in a weather. */
  let questSky = '';
  /** When the other bell answers from far down, for whoever gave back its tongue. */
  let deepBellAt = Number.POSITIVE_INFINITY;
  const skyAsSeen = () => ({ time: timeOfDay(sky.hour), weather: weatherSeen() });
  /** Sounds and lines of the bell, for whoever is in the Fen to hear it. */
  const hearBell = (): void => {
    const events = bell.passed(seconds);
    const rings = bell.at(seconds).state === 'rings';
    // Some things are there only from a few seconds after the stroke on.
    const skyNow = `${timeOfDay(sky.hour)} ${weatherSeen()} ${small?.turnabout.now} ${questLog.waitsForBell()} ${questLog.toBegin(skyAsSeen()).map(({ quest }) => quest)}`;
    if (rings !== wasRinging || skyNow !== questSky) {
      wasRinging = rings;
      questSky = skyNow;
      questThings?.set(questLog.things(), questLog.pieces());
      questUses = usesOfQuests();
      questsDue = true;
    }
    hearAnswer();
    // In a room of the Fen it is heard as well, and changes what is there.
    const inFenRoom = insides?.at(player.position)?.inside.of === BELL.place;
    const here =
      inFenRoom ||
      (!isIndoors(player.position.z) && fenShare(player.position.x, player.position.z) > 0.3);
    bellCount.update(bell.at(seconds), here, topBar.bottom);
    voices.update(
      here && !inFenRoom ? [...(homes?.speakers ?? []), ...(fen?.speakers ?? [])] : [],
      crew.aboard ? undefined : player.position,
      seconds,
      rig.camera,
      pipeline.canvas,
    );
    if (!here) return;
    if (seconds > deepBellAt) {
      deepBellAt = Number.POSITIVE_INFINITY;
      sound.play('spiritToll');
      say('Far down, the other bell answers.');
    }
    for (const event of events) {
      switch (event.type) {
        case 'stroke':
          sound.play('spiritBell');
          if (questLog.isDone('the-second-bell')) deepBellAt = seconds + DEEP_BELL_AFTER;
          break;
        case 'supper':
          if (inFenRoom) break;
          sound.play('doorBell', { note: 2 });
          break;
        case 'dark':
          if (inFenRoom) break;
          sound.play('doorBell', { note: event.left });
          say(`A door-bell. The house with the ${event.mark} goes dark.`);
          break;
        case 'toll':
          sound.play('spiritToll');
          say('The bell tolls low. The old village is saying good night.');
          break;
        case 'last':
          sound.play('spiritToll');
          break;
        case 'over':
          sound.play('spiritBell');
          break;
      }
    }
  };

  /** Quests that have come to a new step, until the list with its goal is here. */
  const movedOn: string[] = [];
  /** And then until that goal is told, at this page second at the soonest. */
  const stepsToTell = new Set<string>();
  let tellStepsAt = 0;
  /** The next goals, told once: on the card of the fish that did it, or in a line of their own. */
  const nextGoals = (): string[] => {
    const next = questLog.underWay().filter(({ quest }) => stepsToTell.has(quest.id));
    stepsToTell.clear();
    return next.map(({ goal }) => `Quest: ${goalWords(goal)}`);
  };

  /** Until this page second a press on something of a quest's is let go by. */
  let pressAgainAt = 0;
  /** Whether the room has said once how the cases stand: only what comes after is news. */
  let casesHeard = false;
  const questNews = (message: QuestMessage): void => {
    switch (message.type) {
      case 'quests':
        questsListed(message);
        break;
      case 'cases': {
        const read = questLog.setCases(message.cases, casesHeard);
        casesHeard = true;
        questThings?.set(questLog.things(), questLog.pieces());
        if (read) noticePanel.open(read.title, read.lines);
        return;
      }
      case 'tune':
        singTune(message);
        return;
      case 'puzzle':
        puzzleSeen(message);
        break;
      case 'step':
        movedOn.push(message.quest);
        break;
      case 'gaveUp': {
        const giver = allQuests.find(({ id }) => id === message.quest)?.giver;
        const { name } = questPeople.find(({ id }) => id === giver) ?? {};
        const words = GIVEN_UP[Math.floor(Math.random() * GIVEN_UP.length)] ?? '';
        const line = name ? `${name}: "${words}"` : words;
        if (questPanel.isOpen) questPanel.say(line);
        else say(line);
        break;
      }
      case 'done':
        // A crew says itself what a job of theirs brought.
        if (CREW_RULES.jobs.some(({ quest }) => quest.id === message.quest)) break;
        // A new level from its XP has its banner before this, and what it earned after.
        banner.announce(
          'Quest done',
          QUESTS.find(({ id }) => id === message.quest)?.name ?? '',
          [...questPays(message.quest, message), ...deedWords(message.quest)],
          () => {
            sound.play('questDone');
            if (!settings.lessFlashing) feel.flash('gold');
          },
        );
        break;
      case 'place': {
        const place = HIDDEN_PLACES.find(({ id }) => id === message.place);
        if (!place) break;
        pressAgainAt = 0;
        const pays = message.found ? prizeWords(message) : [];
        noticePanel.open(place.name, [
          ...place.lines,
          ...(pays.length > 0 ? [`You take ${pays.join(' and ')}.`] : []),
        ]);
        if (message.found) sound.play('pickUp');
        break;
      }
      case 'found':
        say(findingWords(message.found));
        break;
      // The talk says these itself, unless it was shut meanwhile.
      case 'gift':
      case 'paid':
        sound.play('coin');
        if (!noticePanel.isOpen) say(`You got ${prizeWords({ xp: 0, ...message }).join(', ')}.`);
        break;
      case 'refused':
        pressAgainAt = 0;
        if (!noticePanel.isOpen) say(QUEST_PROBLEMS[message.problem]);
        break;
    }
    questTalk.heard(message);
  };
  /** The doors that a tale opens and that stand open for this player. Nothing before the room was heard. */
  let doorsOpen: ReadonlySet<string> | undefined;
  /** A door that a tale has just opened is looked at, if it is anywhere near. */
  const showOpened = (): void => {
    const before = doorsOpen;
    const open = insides?.openedByTales() ?? [];
    doorsOpen = new Set(open.map(({ door }) => door.id));
    if (!before) return;
    const { x, z } = player.position;
    const fresh = open.find(
      (one) => !before.has(one.door.id) && Math.hypot(one.x - x, one.z - z) < 90,
    );
    if (!fresh) return;
    const y = footing?.topAt(fresh.x, fresh.z) ?? player.position.y;
    views.opened('Something has opened.', { x: fresh.x, y, z: fresh.z });
  };
  /** A new list: what it says has just happened is seen and heard, and the world is as it says. */
  const questsListed = (message: Extract<QuestMessage, { type: 'quests' }>): void => {
    const { taken, seen, ends, read } = questLog.set(message);
    mendWays();
    showChart();
    showOpened();
    pressAgainAt = 0;
    if (taken.length > 0) {
      sound.play('questTaken');
      unfollowRecipe();
    }
    for (const { spot } of seen) questThings?.used(spot.x, spot.z);
    if (seen.length > 0) {
      sound.play('pickUp');
      tellStepsAt = seconds + AFTER_PICK_UP;
    }
    const [begun] = taken.filter(({ starts }) => starts);
    if (begun) noticePanel.open(begun.name, begun.ask);
    if (read) noticePanel.open(read.title, read.lines);
    for (const { kind, x, y, z } of ends) {
      if (kind === 'answer') {
        answered = { at: seconds, next: 0, aloud: true };
        fen?.answer();
        continue;
      }
      questThings?.flare(x, y, z);
      if (!settings.lessFlashing) feel.flash('gold');
    }
    for (const id of movedOn.splice(0)) stepsToTell.add(id);
    for (const { quest, goal, followed } of questLog.underWay()) {
      // The goal line has the count, unless it is showing something else.
      if ((followed && questing) || stepsToTell.has(quest.id)) continue;
      if (seen.some((thing) => thing.quest === quest.id)) say(goalWords(goal));
    }
    questThings?.set(questLog.things(), questLog.pieces());
    questUses = usesOfQuests();
    questsDue = true;
    crewSide.work.refresh();
    // What a quest earns is listed with the things still to earn.
    bagPanel.refresh();
    hallPanel.refresh();
    guildHallPanel.refresh();
  };
  /** Where small lights go round for this player, at the hour and in the weather on the screen. */
  const questLights = (): QuestSight[] =>
    island ? questLog.lights({ time: timeOfDay(sky.hour), weather: weatherSeen() }) : [];
  /** What the ice round Perrin Thole does for this player: stands, thaws while they stay by him, or is gone. */
  const iceNow = (): 'whole' | 'thaws' | 'gone' => {
    const record = questLog.records.find(({ quest }) => quest === THAW.quest);
    if (!record || (!record.done && record.step < THAW.step)) return 'whole';
    return !record.done && record.step === THAW.step ? 'thaws' : 'gone';
  };
  /** A puzzle as it stands. Without a touch that is all it is, as on joining: nothing moves or sounds. */
  const puzzleSeen = (message: Extract<QuestMessage, { type: 'puzzle' }>): void => {
    const { touched, wrong, solved, state } = message;
    const piece = () =>
      questLog
        .pieces()
        .find(({ puzzle, index }) => puzzle.id === message.puzzle && index === touched);
    const wasLit = piece()?.lit;
    questLog.setPuzzle(message);
    questThings?.set(questLog.things(), questLog.pieces());
    const now = piece();
    if (touched === undefined || !now) return;
    questThings?.touched(message.puzzle, touched, { wrong, solved });
    pressAgainAt = 0;
    if (now.puzzle.kind === 'turn') {
      sound.play('stoneTurn');
      if (now.lit && !wasLit) {
        // The light comes once it is round. A quick finger must not have turned it past by then.
        pressAgainAt = seconds + TURN_SECONDS + SEEN_RIGHT;
        setTimeout(() => sound.play('stoneRight'), TURN_SECONDS * 1000);
      }
    } else if (wrong) sound.play('bowlWrong');
    else if (now.puzzle.sings) sound.play('marrowNote', { note: touched });
    // Its place in the tune is its note, which nobody hears before it is struck in its turn.
    else sound.play('bowl', { note: state.indexOf(touched) });
    if (solved) {
      tellStepsAt = seconds + SOLVED_AFTER;
      setTimeout(() => {
        if (!settings.lessFlashing) feel.flash('gold');
      }, SOLVED_AFTER * 1000);
    }
  };

  /** The pieces of a puzzle hum their tune through, one after another. */
  const singTune = ({ puzzle, order }: Extract<QuestMessage, { type: 'tune' }>): void => {
    pressAgainAt = seconds + order.length * TUNE_STEP;
    order.forEach((piece, i) => {
      setTimeout(
        () => {
          sound.play('marrowNote', { note: piece });
          questThings?.sing(puzzle, piece);
        },
        (0.3 + i * TUNE_STEP) * 1000,
      );
    });
  };

  // --- Chat ---
  // The room filters and delivers every line; muting is this page's alone.
  const chatPanel = new ChatPanel({
    news: settings.chatNews,
    send: (request) => link.askChat(request),
    sendGuild: (request) =>
      link.askGuild(
        request.type === 'say'
          ? request
          : { type: 'reportLine', lineId: request.lineId, reason: request.reason },
      ),
    tagOf: (id) => (id === link.id ? (social.guild.panel.guild?.tag ?? '') : others.tagOf(id)),
    ownId: () => link.id,
    spoke: (line) => others.say(line.from, line.text, line.from === link.id),
    unread: (count) => topBar.unread(count),
    more: (id, name) => social.openAt(id, name),
  });
  /** The word of whoever runs the game, and the notes sent to them. */
  const desk = new Desk({
    link: {
      readWord: (id) => link.readWord(id),
      sendNote: (text, device) => link.sendNote(text, device),
    },
    chat: chatPanel,
    signIn,
    notices: noticePanel,
    isFree: () => !panelIsOpen() && !loop.busy && !card.visible,
    shut: () => {
      if (!loop.busy) loop.walk();
      shutPanels();
    },
    say: (words) => say(words),
    named: (name) => {
      myName = name;
      topBar.name(name);
    },
    signOut: () => void accountApi.signOut().then(restart),
  });
  document.body.append(chatPanel.element);
  // --- Other people ---
  /** Says what came with a fish. */
  const cameUp = (words: string): void => {
    // The room says it as the fish comes in, before its card is up.
    if (landed || cardDue) broughtDue.push(words);
    else if (card.visible) card.bring(words);
    else say(words);
  };
  // Friends, emotes and finding one another. The room decides all of it.
  const ownActor = new Actor(character);
  const hasEarned = (earn: Parameters<typeof isEarned>[0]): boolean =>
    isEarned(earn, { fish: FISH, book: BOOK }, bookPanel.records, deeds());
  const social = new SocialSide({
    spells: () => SPELLS.filter(({ spell }) => spell && school.has(spell)),
    saySpell: (drink) => link.askDrink({ drink }),
    wayTo: (at) => insides?.wayTo(player.position, at),
    askPeople: (request) => link.askPeople(request),
    act: (request) => link.act(request),
    askTrade: (request) => link.askTrade(request),
    gift: (friend) => openToday('friend', friend),
    askGuild: (request) => link.askGuild(request),
    coins: () => bagPanel.view?.coins ?? 0,
    isKnown: (fishId) => bookPanel.records.some((record) => record.fishId === fishId),
    fishPicture,
    owns: (id) =>
      bagPanel.view?.rods.includes(id) ||
      bagPanel.view?.bobbers.includes(id) ||
      social.guild.panel.things.includes(id),
    brought: (words) => cameUp(words),
    changed: () => {
      bagPanel.refresh();
    },
    level: () => shownLevel ?? 1,
    bag: () => bagPanel.view,
    smallFish: (species, variant) => smallFish().get(species, variant),
    bobberPicture: (id) => bobberPortraits.get(id),
    moveTo: (ticket) => {
      loop.connectionLost();
      fade.classList.add('dark');
      void link.moveTo(ticket).finally(() => fade.classList.remove('dark'));
    },
    say: (words) => say(words),
    sound: (name) => sound.play(name),
    others: () => others.all,
    player: player.position,
    hasEarned,
    isFree: () => island !== undefined && !loop.busy && !panelIsOpen(),
    makeWay: () => {
      if (loop.busy) return false;
      loop.walk();
      shutPanels();
      return true;
    },
    visit: (name) => visitPanel.openHalls(name),
    isAtDoors: () =>
      withinReach([AQUARIUM.doors], 'lanternquay', player.position.x, player.position.z),
    chat: chatPanel,
    topBar,
    settings: settingsPanel,
  });
  socialMade = social;
  social.emotes.setPixel(chooseInterfacePixel(window.devicePixelRatio), window.devicePixelRatio);
  touch.addBeside(social.emotes.button);
  document.body.append(
    social.people.element,
    social.guild.panel.element,
    social.trade.element,
    social.emotes.element,
    social.card.element,
  );
  others.followOwn(player.position);
  /** One panel at a time: they all come up in the same place, one over another. */
  const shutPanels = (): void => {
    for (const panel of [
      bagPanel,
      almanacPanel,
      bookPanel,
      questPanel,
      post.post,
      post.jobs,
      chartPanel,
      benchPanel,
      trapDesk.panel,
      birdPanel,
      petPanel,
      altarDesk.panel,
      school.panel,
      ...ember.panels,
      works.hands,
      works.scales,
      late.moons,
      late.toll,
      ...(pint ? [pint.panel] : []),
      unlanded.card,
      unlanded.telling,
      nowPanel,
      glides.panel,
      kit.panel,
      together.panel,
      toys.panel,
      draughts.panel,
      todayPanel,
      swapPanel,
      ...(candle ? [candle.panel] : []),
      ownStallPanel,
      ...crewSide.panels,
      ...grabSide.panels,
      noticePanel,
      hallPanel,
      furnish,
      guildHallPanel,
      boardPanel,
      visitPanel,
      settingsPanel,
      keysPanel,
      desk,
      social,
      photo,
      ...(market ? [market.stall, market.password] : []),
      ...(asks?.panels ?? []),
    ]) {
      panel.close();
    }
  };
  /** An open panel holds the player still: on a phone it covers the thumbs. */
  const panelIsOpen = (): boolean =>
    lookMaker.isOpen ||
    [
      bagPanel,
      almanacPanel,
      hallPanel,
      guildHallPanel,
      boardPanel,
      visitPanel,
      shrinePanel,
      whisperPanel,
      benchPanel,
      trapDesk.panel,
      birdPanel,
      petPanel,
      altarDesk.panel,
      school.panel,
      ...ember.panels,
      works.hands,
      works.scales,
      late.moons,
      late.toll,
      ...(pint ? [pint.panel] : []),
      unlanded.card,
      unlanded.telling,
      nowPanel,
      glides.panel,
      kit.panel,
      together.panel,
      toys.panel,
      draughts.panel,
      todayPanel,
      swapPanel,
      ...(candle ? [candle.panel] : []),
      ownStallPanel,
      ...crewSide.panels,
      ...grabSide.panels,
      bookPanel,
      questPanel,
      post.post,
      post.jobs,
      chartPanel,
      chatPanel,
      noticePanel,
      settingsPanel,
      keysPanel,
      desk,
      social,
      photo,
      ...(market ? [market.stall, market.password] : []),
      ...(asks?.panels ?? []),
    ].some((panel) => panel.isOpen);
  // --- Pictures ---
  const photo: PhotoMode = new PhotoMode({
    rig,
    canvas: pipeline.canvas,
    size: () => pipeline.internal,
    moment: () => ({
      isConnected: island !== undefined,
      stage: loop.stage,
      ails: island?.players.get(link.id ?? '')?.ails ?? 0,
      isFighting:
        bossShow?.isFighting === true || bossShow?.isReeling === true || hunts?.isReeling === true,
      isGoing:
        glides.isRiding ||
        hop.going ||
        views.landing.going ||
        whirls.closing > 0 ||
        adriftUntil !== undefined,
      isTaken:
        glass.on ||
        birds.isAiming ||
        birds.isOut ||
        lookMaker.isOpen ||
        playtest?.isOn === true ||
        placeTest?.isOn === true,
      awake: [island?.boss, island?.hart, island?.ray, island?.crab, island?.still].filter(
        (one) => one !== undefined && one.mood !== 'asleep',
      ).length,
      // A deck may carry them on.
      x: crew.aboard ? 0 : player.position.x,
      z: crew.aboard ? 0 : player.position.z,
    }),
    zoom: (step) => {
      if (wideView.zoom(step) && photo.holds) wideView.refit();
    },
    keepZoom: () => wideView.keep(),
    redraw: (offset) => {
      brushedBy(player.position);
      sparks.update(0, rig.camera, rig.pixelsPerMetre);
      toys.update(0, rig.camera, rig.pixelsPerMetre);
      ribbons.update(0, rig.camera, rig.pixelsPerMetre);
      auras.update(0, rig.camera, rig.pixelsPerMetre);
      gearAuras.update(0, rig.camera, rig.pixelsPerMetre, rig.focus);
      weatherShow.update(weatherFrame(0));
      world?.thicket.update(rig.focus.x, rig.focus.z, rig.reach + rig.overlook);
      if (world) castNearView(world.cells, rig.camera);
      sun.update(rig.focus);
      water.update(rig.seaInView(seaMiddle), seconds);
      world?.faceCamera(rig.yawAngle);
      pipeline.render(offset);
    },
    poses: () => SOCIAL.emotes.filter(({ apart, earn }) => !apart && (!earn || hasEarned(earn))),
    pose: (id) => link.act({ type: 'emote', id }),
    face: () => {
      if (character.isSitting) return;
      if (crew.aboard) crew.aboard.facing += rig.yawAngle - facing;
      facing = rig.yawAngle;
      player.rotation.y = facing;
    },
    makeWay: () => {
      shutPanels();
      if (card.visible) closeCard();
    },
    say: (words) => say(words),
    shutter: () => sound.play('page'),
  });
  social.emotes.photo = () => photo.open();
  social.emotes.toys = () => toys.open('box');
  document.body.append(photo.element, photo.panel.element);
  /** Opens the panel. A cast or wait is called off; a fish on the line keeps it shut. */
  const openBag = (mode: BagMode, shop?: RodShop, thing?: BagThing): void => {
    if (loop.busy) return;
    loop.walk();
    shutPanels();
    // How near the charms are to being earned is read from the book.
    link.askBook();
    bagPanel.open(mode, shop, thing);
    if (mode === 'bag' || mode === 'shop') looked(mode);
  };
  /** A picture of something on a stall. Clothes are drawn on the player. */
  const warePicture = (
    { kind, id }: Pick<MarketWare, 'kind' | 'id'>,
    isBig: boolean,
  ): HTMLElement | undefined => {
    const part = kind === 'look' ? lookPartOf(id) : undefined;
    if (kind !== 'look') return madePicture({ makes: { kind, id } }, isBig ? 'big' : 'cell');
    return (
      part &&
      pictureOf(
        isEffect(part)
          ? Promise.resolve(effectPicture(part, id))
          : lookPortraits.get(part, { ...look, [part]: id }),
        LOOK_PICTURE,
        pictureScale() * (isBig ? 2 : 1),
      )
    );
  };
  /** Undersold: the word of the night and what is on its stalls. The gallery has none. */
  const market = world
    ? new MarketDesk({
        models,
        request: (request) => link.askMarket(request),
        night: () => island?.night ?? 0,
        hour: () => sky.hour,
        level: () => shownLevel ?? 1,
        picture: (ware, isBig) => warePicture(ware, isBig),
        say: (words) => say(words, HELM_NOTE_SECONDS),
        read: (title, lines) => {
          shutPanels();
          noticePanel.open(title, lines);
        },
        play: (effect) => sound.play(effect),
        beforePanel: () => {
          loop.walk();
          shutPanels();
        },
        enter: () => {
          const way = insides?.doors.find(
            ({ door, side }) => door.id === MARKET.door && side === 'a',
          );
          if (way) insides?.go(way, seconds);
        },
      })
    : undefined;
  if (market) {
    scene.add(market.group);
    document.body.append(market.stall.element, market.password.element);
  }
  /** The cards without a heading, Nuisance, and the window that One Root gives. */
  const asks = world
    ? new AskShow({
        models,
        ask: (request) => link.askAsks(request),
        say: (words, lasts) => say(words, lasts ?? HELM_NOTE_SECONDS),
        play: (effect) => sound.play(effect),
        playAt: (effect, x, z) => sound.playAt(effect, x, z),
        read: (title, lines) => {
          shutPanels();
          noticePanel.open(title, lines);
        },
        ground: (x, z) => footing?.topAt(x, z),
        book: () => bookPanel.records,
        freshBook: () => link.askBook(),
        picture: (fishId) => smallFishPicture(fishId),
        beforePanel: () => {
          if (loop.busy) return false;
          loop.walk();
          shutPanels();
          return true;
        },
      })
    : undefined;
  if (asks) {
    scene.add(asks.group);
    for (const panel of asks.panels) document.body.append(panel.element);
  }
  /** What stands at the stalls, with a name and a price over the nearest. */
  const wares = world
    ? new Wares(WARES, {
        models,
        bobber: (id) => bobbers.make(id).object,
        gear: (id) => coatOnStand(models, id),
        ground: (x, z) => footing?.topAt(x, z),
        other: (ware) => wareModel(models, ware),
        lies: (stand) => market?.lies(stand) !== false,
        words: (ware, stand) =>
          stand.shop === 'show'
            ? shownWords(ware.id, bagPanel.view)
            : isShopWare(ware.kind) && stand.shop !== 'market'
              ? wareWords(ware.kind, ware.id, bagPanel.view)
              : (market?.wareWords(ware, stand, bagPanel.view) ?? { name: '', price: '', key: '' }),
        open: (stand, { kind, id }) => {
          if (stand.shop === 'show') {
            const shown = RODS.find((one) => one.id === id);
            if (shown) say(`${shown.name}: ${lowerFirst(rodSource(shown))}.`, HELM_NOTE_SECONDS);
            return;
          }
          if (stand.shop === 'market' || !isShopWare(kind)) {
            if (!loop.busy) market?.openStall(stand.sells ?? '', id);
            return;
          }
          const shop = SHOPS.rodShops.find((one) => one.wares === stand.sells && !one.rods);
          openBag(stand.shop, shop, { tab: WARE_TABS[kind], id });
        },
        names: others.names,
      })
    : undefined;
  if (wares) scene.add(wares.group);
  /** Rods that stand out in the world, for whoever has not got them yet. */
  const farRods = world
    ? standingRods({
        models,
        ground: (x, z) => footing?.topAt(x, z),
        names: others.names,
        owns: (id) => bagPanel.view?.rods.includes(id) !== false,
        say: (words) => say(words, HELM_NOTE_SECONDS),
      })
    : undefined;
  if (farRods) scene.add(farRods.group);
  /** The thing the player stands before, for a shop to open on. */
  const wareHere = (shop: WareStand['shop']): BagThing | undefined => {
    const near = wares?.near;
    if (!near || near.stand.shop !== shop || !isShopWare(near.ware.kind)) return undefined;
    return { tab: WARE_TABS[near.ware.kind], id: near.ware.id };
  };
  /** The book opens anywhere; a cast or wait is called off, as for the bag. */
  const toggleBook = (): void => {
    if (bookPanel.isOpen) {
      bookPanel.close();
      return;
    }
    if (loop.busy) return;
    loop.walk();
    shutPanels();
    bookPanel.open();
    looked('book');
  };
  /** The quest book opens anywhere, as the other book does. */
  const toggleQuests = (): void => {
    if (questPanel.isOpen) {
      questPanel.close();
      return;
    }
    if (loop.busy) return;
    loop.walk();
    shutPanels();
    topBar.setLook('quests', { alert: false });
    questPanel.open();
  };
  /** The sea chart opens anywhere, with the player's own mark on it. */
  const toggleChart = (): void => {
    if (chartPanel.isOpen) {
      chartPanel.close();
      return;
    }
    if (loop.busy || !island || !walk) return;
    loop.walk();
    shutPanels();
    topBar.setLook('chart', { alert: false });
    chartPanel.open(onSea());
    looked('chart');
  };
  /** The way to what is followed from the map: on another floor, first to the door that goes there. */
  const leadFromMap = (out: THREE.Vector3): string | undefined => {
    const line = maps.lead(player.position, seconds, out);
    const door = line === undefined ? undefined : insides?.wayTo(player.position, out);
    if (door) out.set(door.x, 0, door.z);
    out.y = (footing?.landAt(out.x, out.z) ?? 0) + OVER_PLACE;
    return line;
  };
  /** Where the player is out of doors: from inside a hall or the grotto, before its way in. */
  const outOfDoors = (): { x: number; z: number } => {
    const { x, z } = player.position;
    const floor = insideOf(x, z);
    if (!floor)
      return (
        pint?.outside ??
        punts?.outside ??
        inn?.outside({ x, z }) ??
        lineShow?.outside({ x, z }) ??
        insides?.outside({ x, z }) ?? { x, z }
      );
    const ways = {
      grotto: ALTAR.way,
      hold: HOLD_RULES.out,
      bellows: BREATH.out,
      hall: AQUARIUM.doors,
    };
    const way = ways[floor];
    return { x: way.x, z: way.z };
  };
  /** Where the player is and the way they face, or the way their boat points. */
  const onSea = (): { x: number; z: number; facing: number } => ({
    // From indoors, the way in.
    ...outOfDoors(),
    facing: (crew.aboard && boats.of(crew.aboard.ownerId)?.at.facing) ?? facing,
  });
  /** The crest of the player's own guild, or empty. */
  let ownCrest = '';
  const showBag = (): void => {
    const bag = bagPanel.view;
    if (!bag) return;
    topBar.bag({ count: bag.fish.length, capacity: bag.capacity, coins: bag.coins });
    const left = bag.baits.find((entry) => entry.id === bag.bait)?.count ?? 0;
    topBar.bait(BAITS.find((entry) => entry.id === bag.bait)?.name ?? '', left);
    line.setBobber(bag.bobber, ownCrest);
    // Another one says its word as it is tied on.
    if (tiedOn && tiedOn !== bag.bobber) sound.play('bobberLands', { of: bag.bobber });
    tiedOn = bag.bobber;
    bobberEffect = BOBBERS.find((bobber) => bobber.id === bag.bobber)?.effect;
  };
  /** The catch card's last line: how full the bag is now the fish is in it. */
  const bagLine = (): string[] => {
    const bag = bagPanel.view;
    if (!bag) return [];
    return bag.fish.length >= bag.capacity
      ? [`Bag full ${bag.fish.length}/${bag.capacity}: sell to fish on`]
      : [`In your bag: ${bag.fish.length}/${bag.capacity}`];
  };

  // --- Things found at sea ---
  // The room keeps what floats for this player, their map and their chests.
  let map: Extract<FindsMessage, { type: 'finds' }>['map'] = null;
  let chestsDug = 0;
  /** What was in the chest that is coming up, told once its lid is open. */
  let chestHolds: Findings | undefined;
  let chestParts: Readonly<Record<string, number>> = {};
  const baitWords = ({ bait }: Findings): string | undefined =>
    bait.count > 0
      ? `${bait.count} ${BAITS.find((entry) => entry.id === bait.id)?.name ?? 'bait'}`
      : undefined;
  const placeName = (id: string): string => placeNamed(SEA, id)?.name ?? 'an islet';
  const foundAtSea = (message: FindsMessage): void => {
    if (message.type === 'finds') {
      const mapped = message.map !== null && map === null && bottleTaken;
      map = message.map;
      chestsDug = message.chests;
      seaFinds.set(message.afloat);
      seaFinds.setMap(map ?? undefined);
      maps.marks.setDig('Your map: dig here', map ?? undefined);
      if (bagPanel.isOpen) bagPanel.refresh();
      if (mapped && map) {
        say(`A map in a bottle! A chest is buried on ${placeName(map.place)}.`, HELM_NOTE_SECONDS);
        topBar.setLook('chart', { alert: true });
      }
      bottleTaken = false;
      return;
    }
    const { from, x, z, held } = message;
    if (message.post && held) {
      sound.play('haul');
      const bait = baitWords(held);
      say(`A parcel, left for you: ${held.coins} coins${bait ? ` and ${bait}` : ''}.`);
      return;
    }
    if (from === 'chest') {
      chestHolds = held;
      chestParts = message.stock ?? {};
      chestKey = message.key === true;
      sound.play('dig');
      seaFinds.dugUp(x, z, rig.yawAngle);
      return;
    }
    seaFinds.taken(x, z);
    sound.play('haul');
    if (from === 'bottle') bottleTaken = true;
    else if (held) {
      const bait = baitWords(held);
      say(`A crate: ${held.coins} coins${bait ? ` and ${bait}` : ''}.`);
    }
  };
  /** A bottle has just been taken: the map it held comes in the next message. */
  let bottleTaken = false;
  let chestKey = false;
  const chestOpened = (): void => {
    sound.play('chest');
    if (!settings.lessFlashing) {
      feel.flash('gold');
      feel.shake(1, 0.2);
    }
    const held = chestHolds;
    chestHolds = undefined;
    if (held) {
      const bait = baitWords(held);
      banner.announce('Buried chest', `${held.coins} coins`, [
        ...(bait ? [bait] : []),
        ...stockList(chestParts),
        `Chests dug up: ${chestsDug}`,
      ]);
      if (chestKey) noticePanel.open('A green key', HOLD_RULES.found);
      chestKey = false;
    }
    markEarned();
  };
  /** The place on the player's map, once they are on or by it. */
  const mapHere = (): boolean => {
    const place = placeNamed(SEA, map?.place);
    if (!place) return false;
    const away = Math.hypot(place.x - player.position.x, place.z - player.position.z);
    return away <= place.radius + BY_PLACE;
  };

  /** The stalls of Raftmarket. */
  const swapPanel = new SwapPanel({
    request: (request) => link.askSwap(request),
    stay: () => raft?.stayNumber ?? 0,
    notice: () => raft?.notice(pageSeconds()),
    picture: (makes) => madePicture(makes),
    swapped: () => sound.play('pickUp'),
  });
  document.body.append(swapPanel.element);
  /** Players' own stalls there. */
  const ownStallPanel = new OwnStallPanel({
    request: (request) => link.askStall(request),
    picture: ({ kind, contentId, fish }, isBig) => {
      if (kind === 'part') return smallIcon(contentId, isBig ? 8 : 4);
      if (kind !== 'fish') {
        return madePicture({ makes: { kind, id: contentId } }, isBig ? 'big' : 'cell');
      }
      const species = FISH.find(({ id }) => id === contentId);
      return (
        species &&
        modelPicture(smallFish().get(species, fish), SMALL.shown, pictureScale() * (isBig ? 2 : 1))
      );
    },
    sound: (name) => sound.play(name),
  });
  document.body.append(ownStallPanel.element);
  /** Places a player can use by standing at them, and the button that says so. */
  const wardrobes: Place[] = LOOKS.wardrobes.map((wardrobe) => ({
    ...wardrobe,
    reach: LOOKS.wardrobeReach,
  }));
  /** What else there is to do beside somebody, with a button over the one for talking. */
  const talkLabel = ({ name }: Townsperson): string =>
    `Talk to ${name.replace(/^(The|A) /, (word) => word.toLowerCase())}`;
  const besideTalk = (person: string): Use['also'] => {
    if (person === GUILDS.clerk) return { label: 'Guild books', use: () => social.openClerk() };
    const isParrot = person === PARROT.person && questLog.isDone(PARROT.quest);
    if (isParrot) {
      const comes = !crewSide.isAlong;
      return {
        label: comes ? 'Come along?' : 'Set him down',
        use: () => crewSide.askAlong(comes),
      };
    }
    if (person === NAMELESS_CARDS.person && questLog.hasTaken(NAMELESS_CARDS.quest)) {
      return { label: 'Card index', use: () => asks?.openCards() };
    }
    if (person === 'corliss') {
      const [shop] = SHOPS.rodShops;
      return { label: 'Tackle shop', use: () => openBag('shop', shop, wareHere('shop')) };
    }
    const more = crewSide.beside(person);
    return (
      more && {
        label: more.label,
        use: () => {
          if (loop.busy) return;
          loop.walk();
          shutPanels();
          more.use();
        },
      }
    );
  };
  interface Use {
    label: string;
    places: readonly Place[];
    use: () => void;
    /** A second thing to do there, with a button of its own over the first. */
    also?: { label: string; use: () => void } | undefined;
  }
  /** Talking to somebody across the boards that they sell over. */
  const talkToKeeper = (id: string): Use['also'] => {
    const person = TOWNSFOLK.people.find((one) => one.id === id);
    return person && { label: `Talk to ${person.name}`, use: () => talkTo(person) };
  };
  /** The player's own lamp in the hold, to be lit or put out. */
  const holdLamp = (): { label: string; use: () => void } => ({
    label: holdLit ? 'Put out lamp' : 'Light lamp',
    use: () => {
      if (loop.busy) return;
      loop.walk();
      link.askIsle({ type: 'lamp', lit: !holdLit });
    },
  });
  /** What the button of a cave does: the nearest thing there is to do. */
  const caveUse = () => {
    const { x, z } = player.position;
    const away = (one: { x: number; z: number }): number => Math.hypot(one.x - x, one.z - z);
    return caves?.uses.sort((a, b) => away(a) - away(b))[0];
  };
  const ownsNoBoat = (): boolean => bagPanel.view?.boats.length === 0;
  const placesToUse: Use[] = [
    ...BOAT_DOCKS.map((dock) => ({
      // Out at a landing, a player who came on another's boat and owns none can be taken home.
      get label() {
        if (dock.sells) return 'Boatyard';
        return dock.ferry && ownsNoBoat() ? 'Ride home' : (dock.calls ?? 'Call a boat');
      },
      places: [dock],
      use: () => {
        if (dock.ferry && ownsNoBoat()) {
          loop.walk();
          link.askBoat({ type: 'home' });
        } else openBag(dock.sells ? 'boatyard' : 'dock');
      },
    })),
    ...BELL.ropes.map(({ label, quest, ...rope }) => ({
      get label() {
        const now = bell.at(seconds);
        return now.state === 'rests' ? `The bell rests, ${countWords(now.left)}` : label;
      },
      get places(): readonly Place[] {
        const known = quest === undefined || questLog.done().some(({ id }) => id === quest);
        return known && bell.at(seconds).state !== 'rings' ? [rope] : [];
      },
      use: () => link.askBell({ type: 'ring' }),
    })),
    ...school.uses,
    {
      label: 'Make an offering',
      places: [SHRINE.altar, ...SHRINE.elsewhere],
      use: () => {
        loop.walk();
        shrinePanel.open();
      },
    },
    {
      label: 'Follow the light',
      get places(): readonly Place[] {
        const light = lightHere === undefined ? undefined : SHRINE.lights[lightHere];
        return light ? [light] : [];
      },
      use: () => link.askShrine({ type: 'follow' }),
    },
    {
      label: 'Call the punt',
      get places(): readonly Place[] {
        return bell.holds(seconds) ? [] : BELL.stranded;
      },
      use: () => {
        loop.walk();
        link.askBell({ type: 'punt' });
      },
    },
    {
      // Dry for whoever has not brought it oil. By day, or lit, there is nothing to do.
      get label() {
        return hasOil(ISLES, questLog.records) ? 'Light the lamp' : 'Look at the lamp';
      },
      get places(): readonly Place[] {
        const { quest, step, lamp } = ISLES.beam;
        const record = questLog.records.find((one) => one.quest === quest);
        // On the steps that fill it and first light it, the quest has buttons of its own here.
        if (record && !record.done && record.step <= step) return [];
        if (!hasOil(ISLES, questLog.records)) return [lamp];
        return island?.beam || !lampHolds(ISLES, sky.hour) ? [] : [lamp];
      },
      use: () => {
        if (hasOil(ISLES, questLog.records)) {
          sound.play('special');
          link.askIsle({ type: 'light' });
        } else {
          say('The lamp is dry. Morwen Hale, at the lighthouse on Lanternquay, keeps oil.');
        }
      },
    },
    ...works.uses,
    ...(city ? [city.use] : []),
    ...post.uses,
    ...town.uses,
    ...night.uses,
    {
      // Only the anvil that the lullaby comes to next, and only while the giant stirs.
      label: 'Strike the anvil',
      get places(): readonly Place[] {
        if (!island || sleeperAt(SLEEPER, sky.hour).state !== 'stirs') return [];
        const anvil = SLEEPER.anvils[anvilNext(SLEEPER, island.lullaby) ?? -1];
        return anvil ? [anvil] : [];
      },
      use: () => {
        const anvil = island ? anvilNext(SLEEPER, island.lullaby) : undefined;
        if (anvil !== undefined) link.askIsle({ type: 'strike', anvil });
      },
    },
    { label: 'Change clothes', places: wardrobes, use: () => openWardrobe() },
    {
      label: 'Sell fish',
      places: SHOPS.merchants.filter(({ x, person }) => x !== MARKET.buyer.x && !person),
      use: () => openBag('merchant'),
    },
    ...SHOPS.merchants.flatMap(({ person, ...place }) =>
      person
        ? {
            label: 'Sell fish',
            places: [place],
            use: () => openBag('merchant'),
            also: talkToKeeper(person),
          }
        : [],
    ),
    {
      label: 'Sell fish',
      places: [{ ...MARKET.buyer, area: 'lanternquay' as const }],
      use: () => openBag('merchant'),
      also: talkToKeeper(MARKET.buyer.person),
    },
    ...MARKET.stalls.map(({ id, person, name, x, z, reach }) => ({
      label: name,
      places: [{ area: 'lanternquay' as const, x, z, reach }],
      use: () => {
        if (loop.busy) return;
        const near = wares?.near;
        market?.openStall(id, near?.stand.sells === id ? near.ware.id : undefined);
      },
      also: talkToKeeper(person),
    })),
    {
      label: 'Read the chalk',
      get places(): readonly Place[] {
        return market?.wall ?? [];
      },
      use: () => {
        if (loop.busy) return;
        loop.walk();
        market?.readWall();
      },
    },
    ...lockers.uses,
    ...SHOPS.rodShops.map((shop) => ({
      label: shop.name,
      get places(): readonly Place[] {
        return shop.behind === undefined || lockers.isOpen(shop.behind) ? [shop] : [];
      },
      use: () => openBag('shop', shop, wareHere('shop')),
    })),
    ...crewSide.boards.map(({ label, x, z, reach, crew: id }) => ({
      label,
      places: [{ area: 'lanternquay' as const, x, z, reach }],
      use: () => {
        if (loop.busy) return;
        loop.walk();
        shutPanels();
        crewSide.openWork(id);
      },
    })),
    {
      label: 'Buy bait',
      places: SHOPS.baitShops,
      use: () => openBag('bait', undefined, wareHere('bait')),
    },
    ...HAZARDS.shops.map(({ name, x, z, reach }) => ({
      label: name,
      places: [{ area: 'lanternquay' as const, x, z, reach }],
      use: () => openBag('weather', undefined, wareHere('weather')),
    })),
    {
      label: 'Workbench',
      places: BENCH.benches,
      use: () => {
        if (loop.busy) return;
        loop.walk();
        shutPanels();
        link.askBook();
        benchPanel.open();
      },
    },
    {
      label: 'Read the slate',
      places: [{ area: 'lanternquay', x: ARCHES_AT.x - 6, z: ARCHES_AT.z + 3.6, reach: 1.9 }],
      use: () => {
        if (loop.busy) return;
        loop.walk();
        noticePanel.open('The slate', slateLines(bagPanel.view?.boats ?? [], arches?.bests ?? {}));
      },
    },
    {
      label: 'Dig here',
      get places(): readonly Place[] {
        return map ? [{ area: 'lanternquay', x: map.x, z: map.z, reach: FLOTSAM.digReach }] : [];
      },
      use: () => {
        loop.walk();
        link.dig();
      },
    },
    {
      label: 'Notice board',
      places: NOTICES.boards,
      use: () =>
        readNotices(
          'Notice board',
          [
            ...sightingNews(),
            ...raftNews(),
            ...whaleNews(),
            ...driftNews(),
            ...(market ? [market.news] : []),
            ...(asks?.news ? [asks.news] : []),
            ...NOTICES.tips,
          ],
          forecast(),
        ),
      get also() {
        if ((shownLevel ?? 1) < WEEK.level) return undefined;
        return {
          label: 'Tide Table',
          use: () => {
            if (loop.busy) return;
            loop.walk();
            shutPanels();
            questPanel.open('week');
          },
        };
      },
    },
    // Its label and price change with the bag, so it is asked each time.
    {
      get label() {
        return altarDesk.arch.label;
      },
      places: [ALTAR.way],
      use: () => {
        loop.walk();
        altarDesk.arch.use();
      },
    },
    ...GUILDS.boards.map(({ id, name, place }) => ({
      label: name,
      places: [place],
      use: () => openBoard({ type: 'guilds', board: id }),
    })),
    {
      label: "Today's heaviest",
      places: [{ area: 'lanternquay' as const, ...COMFORTS.heaviest }],
      use: () => openBoard({ type: 'day' }),
    },
    {
      label: 'Your aquarium',
      places: [AQUARIUM.doors],
      use: () => {
        if ((shownLevel ?? 1) < AQUARIUM.level) {
          readNotices('Aquarium', [
            `A hall of your own opens here at level ${AQUARIUM.level}, with its first tank as a gift.`,
          ]);
          return;
        }
        loop.walk();
        link.askHall({ type: 'enter' });
      },
      also: {
        label: 'Visit others',
        use: () => {
          if (loop.busy) return;
          loop.walk();
          visitPanel.openHalls();
        },
      },
    },
    {
      label: 'Climb out',
      places: [{ area: 'lanternquay' as const, ...HOLD_RULES.ladder }],
      use: () => {
        if (seconds < pressAgainAt) return;
        pressAgainAt = seconds + ANSWER_WITHIN;
        loop.walk();
        link.askIsle({ type: 'climb' });
      },
      get also() {
        return holdLamp();
      },
    },
    {
      label: 'Climb out',
      places: [{ area: 'lanternquay' as const, ...BREATH.door }],
      use: () => {
        if (seconds < pressAgainAt) return;
        pressAgainAt = seconds + ANSWER_WITHIN;
        loop.walk();
        link.askIsle({ type: 'climb' });
      },
    },
    {
      // Anywhere else down there. The ladder, where it is near, comes first.
      get label() {
        return holdLamp().label;
      },
      places: [{ area: 'lanternquay' as const, x: HOLD_AT.x, z: HOLD_AT.z + 30, reach: 40 }],
      use: () => holdLamp().use(),
    },
    ...(insides?.doors ?? []).map((threshold) => ({
      label: threshold.label,
      get places(): readonly Place[] {
        const { x, z, reach } = threshold;
        return insides?.hasButton(threshold) ? [{ area: 'lanternquay' as const, x, z, reach }] : [];
      },
      use: () => {
        if (loop.busy) return;
        loop.walk();
        insides?.go(threshold, seconds);
      },
    })),
    {
      label: NUISANCE.asks.small.label,
      get places(): readonly Place[] {
        return (asks?.beastPlaces ?? []).map((at) => ({ area: 'lanternquay' as const, ...at }));
      },
      use: () => link.askAsks({ type: 'daft', size: 'small' }),
      also: {
        label: NUISANCE.asks.daft.label,
        use: () => link.askAsks({ type: 'daft', size: 'daft' }),
      },
    },
    {
      label: 'Look at the window',
      places: [
        {
          area: 'lanternquay' as const,
          x: ROOT_WINDOW.x,
          z: ROOT_WINDOW.z,
          reach: ROOT_WINDOW.reach,
        },
      ],
      use: () => asks?.openWindow(),
    },
    {
      // Whatever there is to do in a cave, the nearest first.
      get label() {
        return caveUse()?.label ?? '';
      },
      get places(): readonly Place[] {
        return (caves?.uses ?? []).map(({ x, z, reach }) => ({
          area: 'lanternquay' as const,
          x,
          z,
          reach,
        }));
      },
      use: () => {
        if (loop.busy || seconds < pressAgainAt) return;
        pressAgainAt = seconds + 0.4;
        loop.walk();
        caveUse()?.use();
      },
    },
    {
      label: 'Whisper to him',
      places: [{ area: 'lanternquay' as const, ...DREAMS.horn }],
      use: () => {
        loop.walk();
        whisperPanel.open();
      },
    },
    {
      label: 'Take their hand',
      get places(): readonly Place[] {
        const hand = homes?.hand;
        return hand ? [{ area: 'lanternquay' as const, ...hand }] : [];
      },
      use: () => {
        loop.walk();
        homes?.take();
      },
    },
    ...HOMES.houses.map((home) => ({
      label: 'Is it this one?',
      get places(): readonly Place[] {
        if (!homes?.doors.includes(home)) return [];
        return [{ area: 'lanternquay' as const, x: home.x, z: home.z, reach: HOMES.reach.door }];
      },
      use: () => {
        loop.walk();
        homes?.knock(home.house);
      },
    })),
    {
      label: CUPS.courses[0]?.label ?? '',
      get places(): readonly Place[] {
        return cups?.isAfloat ? [] : [{ area: 'lanternquay' as const, ...CUPS.start }];
      },
      use: () => {
        if (loop.busy) return;
        loop.walk();
        cups?.float(CUPS.courses[0]?.id ?? '');
      },
      get also() {
        const other = CUPS.courses.find(
          ({ quest }) => quest !== undefined && questLog.isDone(quest),
        );
        if (!other) return undefined;
        return {
          label: other.label,
          use: () => {
            if (loop.busy) return;
            loop.walk();
            cups?.float(other.id);
          },
        };
      },
    },
    {
      get label() {
        return lampShow?.carries ? 'Put the flame out' : 'Take the pole';
      },
      places: [{ area: 'lanternquay' as const, ...LAMP_ROUND.start }],
      use: () => {
        if (loop.busy) return;
        loop.walk();
        lampShow?.take();
      },
    },
    {
      get label() {
        return bill?.carries ? 'Put the tray back' : 'Take the tray';
      },
      places: [{ area: 'lanternquay' as const, ...UNPAID_BILL.bar }],
      use: () => {
        if (loop.busy) return;
        loop.walk();
        bill?.take();
      },
    },
    {
      label: 'Set theirs down',
      get places(): readonly Place[] {
        const { reach } = UNPAID_BILL;
        const area = 'lanternquay' as const;
        return (bill?.open ?? []).map(({ x, z }) => ({ area, x, z, reach }));
      },
      use: () => {
        if (loop.busy) return;
        const { x, z } = player.position;
        const away = (one: { x: number; z: number }): number => Math.hypot(one.x - x, one.z - z);
        const [next] = [...(bill?.open ?? [])].sort((a, b) => away(a) - away(b));
        if (next) bill?.serve(next.id);
      },
    },
    {
      label: 'Light the lamp',
      get places(): readonly Place[] {
        return (lampShow?.open ?? []).map(({ lamp: { x, z, reach } }) => ({
          area: 'lanternquay' as const,
          x,
          z,
          reach,
        }));
      },
      use: () => {
        if (loop.busy) return;
        const { x, z } = player.position;
        const away = (lamp: { x: number; z: number }): number => Math.hypot(lamp.x - x, lamp.z - z);
        const [next] = (lampShow?.open ?? []).sort((a, b) => away(a.lamp) - away(b.lamp));
        if (next) lampShow?.light(next.index);
      },
    },
    {
      get label() {
        return glass.on ? 'Step back' : 'Look through it';
      },
      places: [{ area: 'lanternquay' as const, ...SPYGLASS }],
      use: () => {
        if (loop.busy) return;
        loop.walk();
        if (glass.on) glass.close();
        else glass.open();
      },
    },
    ...PASSAGES.map(({ id, label, quest, x, z, reach }) => ({
      label,
      get places(): readonly Place[] {
        return questLog.isDone(quest) ? [{ area: 'lanternquay' as const, x, z, reach }] : [];
      },
      use: () => {
        loop.walk();
        fade.classList.add('dark');
        wakesAt = seconds + STEP_SECONDS;
        askQuest({ type: 'passage', passage: id });
      },
    })),
    ...HIDDEN_PLACES.flatMap(({ id, label, x, z, reach, hours, low, righted, on }) =>
      // One on a raft that goes is offered by the raft.
      label === undefined || on
        ? []
        : [
            {
              label,
              // Nothing shows of one that is low down, but from as far down.
              get places(): readonly Place[] {
                if (low && (small?.toads.steps(low.cap) ?? 0) < low.steps) return [];
                if (righted && !caves?.turtle.isUp) return [];
                return [{ area: 'lanternquay' as const, x, z, reach }];
              },
              use: () => {
                if (loop.busy || seconds < pressAgainAt) return;
                if (righted?.else && !caves?.isMended) {
                  loop.walk();
                  noticePanel.open(label, [righted.else]);
                  return;
                }
                if (hours && !placeIsOpen({ hours }, sky.hour)) {
                  loop.walk();
                  noticePanel.open(label, [hours.else]);
                  return;
                }
                pressAgainAt = seconds + ANSWER_WITHIN;
                loop.walk();
                askQuest({ type: 'place', place: id });
              },
            },
          ],
    ),
    ...PAST_FOLK.map((person) => ({
      label: `Talk to ${person.name.replace(/^The /, 'the ')}`,
      get places(): readonly Place[] {
        return wasRinging ? [person] : [];
      },
      use: () => talkTo(person),
    })),
    {
      label: 'Sit down to supper',
      get places(): readonly Place[] {
        return wasRinging && questLog.isDone('one-fish-short') ? [SUPPER_CHAIR] : [];
      },
      use: () => {
        if (loop.busy) return;
        loop.walk();
        // Another line at each ring, the same one for everybody at the table.
        const ring = Math.floor((Date.now() / 1000 - (bell.since(seconds) ?? 0)) / 60);
        noticePanel.open('Supper', [SUPPER_TALK[ring % SUPPER_TALK.length] ?? '']);
      },
    },
    ...TOWNSFOLK.people.map((person) => ({
      label: talkLabel(person),
      get places() {
        const isAway = (person.comes ?? person.stays) && townsfolk?.gone.has(person.id);
        return isAway || rideShow.isLeaving(person.id) ? [] : [person];
      },
      use: () => talkTo(person),
      get also() {
        return besideTalk(person.id);
      },
    })),
  ];
  /** Whoever waits at a landing to be taken along, before anything else that is near them. */
  const rideUses: readonly Use[] = TOWNSFOLK.people
    .filter(({ travels, called }) => travels || called)
    .map((person) => ({
      label: 'Help aboard',
      get places() {
        return rideShow.waiting(person.id) && !rideShow.isLeaving(person.id) ? [person] : [];
      },
      use: () => {
        const quest = rideShow.waiting(person.id);
        if (quest && !loop.busy) askQuest({ type: 'ride', quest });
      },
      also: { label: talkLabel(person), use: () => talkTo(person) },
    }));
  /**
   * What there is to see to for a quest, and the pieces of a puzzle while the
   * player is asked to solve it. One press is answered before the next counts,
   * so a stone is never turned past where its light shows it to be right.
   */
  const usesOfQuests = (): Use[] => {
    const seeTo = (
      label: string,
      { x, z }: QuestSpot,
      reach: number,
      request: QuestRequest,
    ): Use => ({
      label,
      places: [{ area: 'lanternquay', x, z, reach }],
      use: () => {
        if (seconds < pressAgainAt) return;
        pressAgainAt = seconds + ANSWER_WITHIN;
        loop.walk();
        askQuest(request);
      },
    });
    const things = questLog.things().filter(({ open }) => open);
    const pieces = questLog.pieces().filter(({ open }) => open);
    return [
      ...questLog
        .toBegin(skyAsSeen())
        .map(({ label, quest, x, z, reach }) =>
          seeTo(label, { id: BEGINS, x, y: 0, z }, reach, { type: 'use', quest, spot: BEGINS }),
        ),
      ...things.map(({ label, spot, reach, quest }) =>
        seeTo(label, spot, reach, { type: 'use', quest, spot: spot.id }),
      ),
      ...pieces.map(({ puzzle, spot, index }) =>
        seeTo(puzzle.label, spot, puzzle.reach, {
          type: 'touch',
          puzzle: puzzle.id,
          piece: index,
        }),
      ),
      ...[...new Set(pieces.map(({ puzzle }) => puzzle))].flatMap(({ id, sings }) =>
        sings
          ? [
              seeTo(sings.label, { id, y: 0, x: sings.x, z: sings.z }, sings.reach, {
                type: 'listen',
                puzzle: id,
              }),
            ]
          : [],
      ),
    ];
  };
  /** As the room's last list has it. */
  let questUses: readonly Use[] = [];
  /** What there is to do where the player stands in the hall, the nearest first. */
  const hallUse = (): Use | undefined => {
    const view = hall?.view;
    const room = hall?.room;
    if (!hall || !view || !room) return undefined;
    const { x, z } = player.position;
    const from = (at: { x: number; z: number }): number =>
      Math.hypot(HALL_AT.x + at.x - x, HALL_AT.z + at.z - z);
    const { entrance, exitReach, tankReach, keeper } = AQUARIUM;
    const uses: (Use & { away: number })[] = [];
    const add = (away: number, reach: number, label: string, use: () => void): void => {
      if (away <= reach) uses.push({ label, places: [], use, away });
    };
    if (!room.from) {
      add(from({ x: entrance.x, z: entrance.z + 0.6 }), exitReach, 'Go outside', () => {
        loop.walk();
        link.askHall({ type: 'leave' });
      });
      if (view.guild) {
        add(from(keeper), keeper.reach, "The guild's desk", () => guildHallPanel.openDesk());
      } else
        add(from(keeper), keeper.reach, view.mine ? 'Earnings and tanks' : 'Talk', () => {
          if (view.mine) {
            link.askBook();
            hallPanel.openKeeper();
          } else noticePanel.open(curator?.name ?? '', keeper.lines, curator?.role);
        });
    }
    const caller = hall?.caller.talk(x, z);
    if (caller) {
      const { person, words, away } = caller;
      add(away, away, `Talk to ${person.name}`, () => {
        loop.walk();
        noticePanel.open(person.name, [words], person.role);
      });
    }
    if (!room.from && !view.guild) {
      const { guestBook } = AQUARIUM;
      add(from(guestBook), guestBook.reach, 'Guest book', () => visitPanel.openBook());
    }
    for (const tank of AQUARIUM.tanks) {
      if (tank.room !== room.id) continue;
      if (view.tanks.some(({ id }) => id === tank.id)) {
        const panel = view.guild ? guildHallPanel : hallPanel;
        add(tankDistance(tank, x, z), tankReach, tank.name, () => panel.openTank(tank.id));
      } else if (view.mine) {
        add(from(tank), 2, `${tank.name}: not here yet`, () => hallPanel.openKeeper('tanks'));
      }
    }
    if (view.mine) {
      for (const door of shutDoorways(
        AQUARIUM,
        room,
        view.tanks.map(({ id }) => id),
      )) {
        add(from(door), 2.6, `${door.room.name}: shut`, () => hallPanel.openKeeper('tanks'));
      }
    }
    if (view.mine) {
      const at = { x: x - HALL_AT.x, z: z - HALL_AT.z };
      const own = dresserNear(AQUARIUM, view.pieces, at);
      const piece = own && view.pieces.find(({ id }) => id === own.id);
      if (piece) {
        const spot = { x: HALL_AT.x + piece.at.x, z: HALL_AT.z + piece.at.z };
        uses.push({
          label: 'Change clothes',
          places: [],
          use: () => {
            if (loop.busy) return;
            loop.walk();
            shutPanels();
            openWardrobe(spot);
          },
          also: { label: 'Move it', use: () => furnish.open(piece.id) },
          away: Math.max(0, from(piece.at) - 0.5),
        });
      }
    }
    // A seat to sit on comes after whatever else there is to do, and with it.
    const nearest = uses.sort((a, b) => a.away - b.away)[0];
    if (character.isSitting) return nearest;
    const seats = pieceSeats(AQUARIUM, view.pieces, HALL_AT);
    const seat = seatNear(seats, { x, z }, new Set(), SOCIAL.seats);
    const piece = seat && view.pieces.find(({ id }) => seat.id.startsWith(seatsOfPiece(id)));
    const sit = { label: 'Sit down', use: () => link.act({ type: 'emote', id: 'sit' }) };
    const move = { label: 'Move it', use: () => piece && furnish.open(piece.id) };
    if (nearest) return seat ? { ...nearest, also: sit } : nearest;
    if (seat) return { ...sit, places: [], ...(view.mine && { also: move }) };
    if (!view.mine) return undefined;
    const beside = pieceNear(AQUARIUM, view.pieces, { x: x - HALL_AT.x, z: z - HALL_AT.z });
    return (
      beside && {
        label: `Move the ${beside.name.toLowerCase()}`,
        places: [],
        use: () => furnish.open(beside.id),
      }
    );
  };
  /** Of places the player stands at, the one whose spot is nearest. */
  const nearest = <T extends { places: readonly Place[] }>(
    entries: readonly T[],
    at: { x: number; z: number },
  ): T | undefined => {
    const distance = (entry: T): number =>
      Math.min(...entry.places.map((place) => Math.hypot(place.x - at.x, place.z - at.z)));
    return entries.reduce<T | undefined>(
      (best, entry) => (best === undefined || distance(entry) < distance(best) ? entry : best),
      undefined,
    );
  };
  /** A little inside the room's reach, so a player at the edge is not refused. */
  const nearer = (places: readonly Place[]): Place[] =>
    places.map((place) => ({ ...place, reach: place.reach - 0.3 }));
  const CLIMB_WORDS: Record<string, string> = {
    [DAWDLER.id]: 'Climb the Dawdler',
    [RAFTMARKET.id]: 'Board Raftmarket',
    [SWALLOW.id]: 'Climb onto her back',
    [LANTERN_DRIFT.id]: 'Board the raft',
  };
  /** What there is to do where the player stands on the Dawdler or the rafts: the nearest of it. */
  const carrierUse = (
    rules: CarrierRules,
    on: { x: number; z: number },
  ): (Use & { away: number }) | undefined => {
    const uses: (Use & { away: number })[] = [];
    const { bell } = rules;
    const away = (spot: { x: number; z: number }): number =>
      Math.hypot(spot.x - on.x, spot.z - on.z);
    if (byTheWater(rules, on)) {
      // The player's own first, and then whoever has room.
      const [ownerId] = boats
        .tiedTo(rules.id)
        .filter((id) => id === link.id || hasRoom(id))
        .sort((a, b) => Number(b === link.id) - Number(a === link.id));
      if (ownerId !== undefined) uses.push(boardUse(ownerId, 0));
    }
    if (away(bell) <= bell.reach - 0.2) {
      uses.push({
        label: ownsNoBoat() ? 'Ride home' : 'Call a boat',
        places: [],
        away: away(bell),
        use: () => {
          loop.walk();
          if (ownsNoBoat()) link.askBoat({ type: 'home' });
          else openBag('dock');
        },
      });
    }
    const hatch = rules.id === SWALLOW.id ? inn?.onBack(on) : undefined;
    if (hatch) uses.push({ ...hatch, places: [] });
    if (rules === drift?.rules) {
      uses.push(...drift.uses(on).map((one) => ({ ...one, places: [] })));
    }
    const stall = rules === raft?.rules ? stallShow?.near(on) : undefined;
    if (stall) {
      const isTheirs = stall.name !== '' && !stall.isOwn;
      uses.push({
        label: isTheirs ? stallOf(stall.name) : stall.isOwn ? 'Your stall' : "Players' stalls",
        places: [],
        away: stall.away,
        use: () => {
          if (loop.busy) return;
          loop.walk();
          shutPanels();
          ownStallPanel.open(isTheirs ? stall.name : '', stall.isOwn ? 'mine' : 'buy');
        },
      });
    }
    for (const person of rules.people) {
      if (away(person) > person.reach - 0.2) continue;
      const talk = { label: `Talk to ${person.name}`, use: () => talkTo(person) };
      const sells = RAFTMARKET.swaps.some((swap) => swap.person === person.id);
      const see = {
        label: `${lowerFirst(person.role).replace(/^./, (first) => first.toUpperCase())} for fish`,
        use: () => {
          if (loop.busy) return;
          loop.walk();
          shutPanels();
          swapPanel.open(person.id);
        },
      };
      // What a stall gives comes first, and the talk has the second button.
      uses.push({
        ...(sells ? { ...see, also: talk } : talk),
        places: [],
        away: away(person),
      });
    }
    return uses.sort((a, b) => a.away - b.away)[0];
  };
  /** Stepping onto somebody's boat. */
  const boardUse = (ownerId: string, away: number): Use & { away: number } => {
    const owner = others.nameOf(ownerId);
    const theirs = owner ? `Board ${owner}'s boat` : 'Board this boat';
    return {
      label: ownerId === link.id ? 'Board your boat' : theirs,
      places: [],
      away,
      use: () => {
        loop.walk();
        link.askBoat({ type: 'board', ownerId });
      },
    };
  };
  /** What the button offers about boats: stepping aboard one, or back ashore. */
  const boatUse = (): (Use & { away: number }) | undefined => {
    const { aboard } = crew;
    const inPint = pint?.use();
    if (inPint) return { ...inPint, places: [] };
    if (pint?.isIn) return undefined;
    if (punts?.isIn) {
      const inPunt = punts.use();
      return inPunt && { ...inPunt, places: [] };
    }
    if (aboard && lineShow?.carries(aboard.ownerId)) {
      const ride = lineShow.use(aboard.ownerId);
      return ride && { ...ride, places: [], away: 0 };
    }
    if (aboard && harbour?.carries(aboard.ownerId)) {
      const ride = harbour.use(aboard.ownerId);
      return ride && { ...ride, places: [], away: 0 };
    }
    if (aboard && longwhile?.carries(aboard.ownerId)) {
      const ride = longwhile.use(aboard.ownerId);
      return ride && { ...ride, places: [], away: 0 };
    }
    if (aboard && castle?.carries(aboard.ownerId)) {
      const ride = castle.use();
      return ride && { ...ride, places: [], away: 0 };
    }
    if (lockShow?.holds(aboard?.ownerId) || opening.carries(aboard?.ownerId)) return undefined;
    const under = carrierUnder(aboard?.ownerId);
    if (under && aboard) return carrierUse(under.rules, aboard);
    if (aboard && daylight?.under(aboard.ownerId)) {
      const ride = daylight.ride(aboard.ownerId);
      return ride && { ...ride, places: [] };
    }
    if (aboard) {
      const found = boats.of(aboard.ownerId);
      if (found && inn && swallow?.isAtMouth(found.boat, found.at)) {
        const isSailor = aboard.ownerId === link.id;
        // While she lies up against the side of her, the other button is for her back.
        return { ...inn.atMouth(isSailor), places: [] };
      }
      const near = found && carriers.find((one) => one.canClimb(found.boat, found.at));
      if (near) {
        return {
          label: CLIMB_WORDS[near.id] ?? 'Climb aboard',
          places: [],
          away: 0,
          use: () => {
            loop.walk();
            link.askBoat({ type: 'board', ownerId: near.id });
          },
        };
      }
      if (!found || !walk) return undefined;
      const stub = candle?.use(player.position.x, player.position.z, true);
      if (stub) return { ...stub, places: [] };
      if (boats.underWay(aboard.ownerId) || !ashoreFrom(found.at, aboard, walk)) return undefined;
      return {
        label: 'Step ashore',
        places: [],
        away: 0,
        use: () => {
          loop.walk();
          link.askBoat({ type: 'ashore' });
        },
      };
    }
    const [boat] = boardable();
    if (!boat) return undefined;
    return boardUse(boat.ownerId, boat.away);
  };
  /** The boat's button is worked out a few times a second: it looks round the shore. */
  let boatHere: ReturnType<typeof boatUse>;
  let trapsHere: ReturnType<TrapDesk['use']>;
  let shoreHere: ReturnType<ShoreShow['netUse']>;
  let midwayHere: ReturnType<Midway['use']>;
  let emberHere: ReturnType<EmberIsles['use']>;
  let grabHere: GrabUse | undefined;
  const trapRing = new AimMark();
  scene.add(trapRing.mesh);
  let boatLookedAt = 0;
  /** At the helm or not, aboard the player's own boat. */
  const helmPrompt = document.createElement('button');
  helmPrompt.id = 'helm';
  helmPrompt.type = 'button';
  helmPrompt.hidden = true;
  bindings.onChange(() => {
    helmPrompt.dataset.key = keyName('KeyH');
  });
  const changeHelm = (): void => {
    if (loop.busy) return;
    loop.walk();
    if (crew.atHelm) crew.leaveHelm();
    else crew.takeHelm();
  };
  /** How to steer is said once a visit, the first time at the helm. */
  let toldHelm = false;
  let helmTip: string | null = null;
  helmPrompt.addEventListener('click', () => {
    if (placeHere?.also) placeHere.also.use();
    else changeHelm();
  });
  /** At the helm: what this boat does and no other. */
  const actPrompt = document.createElement('button');
  actPrompt.id = 'act';
  actPrompt.type = 'button';
  actPrompt.hidden = true;
  bindings.onChange(() => {
    actPrompt.dataset.key = keyName('KeyC');
  });
  actPrompt.addEventListener('click', () => kit.act());
  let placeHere: Pick<Use, 'label' | 'use' | 'also'> | undefined;
  const placePrompt = document.createElement('button');
  placePrompt.id = 'place';
  placePrompt.type = 'button';
  placePrompt.hidden = true;
  bindings.onChange(() => {
    placePrompt.dataset.key = keyName('KeyE');
  });
  placePrompt.addEventListener('click', () => {
    // Some of its uses leave it there, and the next space is for casting, not for pressing it.
    placePrompt.blur();
    placeHere?.use();
  });
  const low = new LowStack({
    goal: guideBar.element,
    up: () => topBar.addBetween(guideBar.element),
    sounds: captions.element,
    buttons: [placePrompt, helmPrompt, actPrompt],
    note: noteElement,
  });
  lowStack = low;
  document.body.append(low.element);
  /** Back to the start: sign-in, without the address's stand-in. */
  const restart = (): void => {
    window.sessionStorage.removeItem(STAND_IN);
    const address = new URL(window.location.href);
    address.searchParams.delete('player');
    window.location.assign(address.toString());
  };
  /** The same page afresh, past the title: to signing in, and to who is played. */
  const enterAgain = (): void => {
    window.sessionStorage.setItem(PAST_TITLE, 'yes');
    window.location.reload();
  };
  /** The room has put the player somewhere else, and their feet have yet to find the ground there. */
  let isSetDown = false;
  let topDueAt = 0;
  /** How high the ground is, looked for from a dock's height and not from up on a deck. */
  const landHeight = (x: number, z: number): number =>
    footing?.heightAt(x, SHORE_HEIGHT, z) ??
    footing?.heightAt(x, SHORE_HEIGHT + 2, z) ??
    // Where there is nothing so low, such as on the platforms of Burnishaw: whatever there is.
    footing?.topAt(x, z) ??
    SHORE_HEIGHT;
  /** Puts the player ashore at a spot, after the little jump there. */
  const landAt = (x: number, z: number, isLevel = false): void => {
    // Off a platform of the Works: onto the floor it stopped at, and not onto the one below that.
    const level = isLevel ? footing?.heightAt(x, player.position.y, z) : undefined;
    hopTo.set(x, level ?? landHeight(x, z), z);
  };
  /** Until this page second whoever was on a deck waits in the dark for the room to have them back. */
  let adriftUntil: number | undefined;
  /**
   * The connection is gone, and every boat with it. A room that is back soon has the player on
   * their own again; if none is, they are put ashore at the old quay.
   */
  const abandonShip = (): void => {
    if (crew.aboard) {
      adriftUntil = seconds + ADRIFT_SECONDS;
      wakesAt = adriftUntil;
      fade.classList.add('dark');
    }
    crew.leave();
    boats.cutAway(undefined);
    boats.clear();
    seaShoals.clear();
    passers.forget();
    driftingLight.clear();
    seaFinds.clear();
    parcelShow.clear();
    buoys.clear();
    trapDesk.left();
    shore.left();
    birds.forget();
    petShow.forget();
    birdChanged();
    crewSide.forget();
    grabSide.forget();
    midway.left();
    small?.clear();
    candle?.clear();
    lineShow?.clear();
    harbour?.clear();
    longwhile?.clear();
    hearth?.clear();
    glowering?.clear();
    castle?.clear();
    lockShow?.clear();
    ember.left();
    frost?.left();
    quarterholm.left();
    bell.forget();
    arches?.left();
    kit.forget();
    propRods.clear();
    ring?.left();
    bells?.left();
    rope?.left();
    ledges?.left();
    late.left();
    unlanded.left();
    firsts.left();
    inn?.left();
    pint?.left();
    punts?.left();
    comforts.left();
    glides.forget();
    together.left();
    toys.left();
    draughts.left();
    festival.left();
    doorsOpen = undefined;
    bossShow?.clear();
    hunts?.clear();
    night.clear();
    questThings?.clear();
    questUses = [];
    questsDue = true;
    map = null;
    maps.marks.setDig('Your map: dig here', undefined);
    leaveHall();
    altarDesk.left();
    school.clear();
    works.left();
    cups?.left();
    homes?.left();
    dreams?.left();
    temple?.left();
    lampShow?.left();
    bill?.left();
    caves?.left();
    asks?.left();
    glass.close();
    if (isIndoors(player.position.z) || insides?.at(player.position)) {
      const { x, z } = outOfDoors();
      player.position.set(x, landHeight(x, z), z);
    }
  };
  /** Whether the room has yet said where the drifting light lies. */
  let roomLit = false;
  const views = new Views({
    wide: wideView,
    settings: () => settings,
    movers: () => carriers,
    player: player.position,
    clearOfFog: pipeline.fogCentre.value,
    announce: ({ line: words, sound: heard }, name) =>
      banner.announce('You have found', name, [words], () => heard && sound.play(heard)),
    say: (words) => say(words),
    read: readStored,
    write: writeStored,
  });
  /** What the camera has to know before anything else is done in a frame. */
  const lookOut = (delta: number): void => {
    const { x, z } = player.position;
    const { aboard, atHelm, way } = crew;
    const sailed = aboard && boats.of(aboard.ownerId);
    const isIndoor = isIndoors(z);
    const isFighting = bossShow?.isFighting === true;
    // In the Fen its bell and whoever wakes there may ask for the player at any moment.
    const isCalled =
      fenShare(x, z) > 0 && (bell.holds(seconds) || bossShow?.ithmere.awake !== undefined);
    const hasFish = shown || held || cardDue || landed || card.visible;
    views.update({
      seconds,
      delta,
      helm: {
        atHelm,
        isSailedAlong:
          aboard !== undefined && aboard.ownerId !== link.id && boats.underWay(aboard.ownerId),
        isSteering: Math.hypot(way.x, way.z) > UNDER_HELM,
        pace: Math.hypot(way.x, way.z) / (sailed?.boat.speed || 1),
        canStepOff: aboard !== undefined && boatHere !== undefined,
        isFishing: loop.stage !== 'idle',
        isHeld: isIndoor || isFighting || closeUp || hop.going,
      },
      aboard: aboard?.ownerId,
      room: inHold(x, z)
        ? HOLD_RULES.hidden
        : inBellows(x, z)
          ? 'bellows'
          : isBelow(x, z)
            ? ROOM_BELOW.id
            : FLIGHT_ROOMS.find((id) => id === insides?.at(player.position)?.room.id),
      atGlass: glass.on,
      isFramed:
        isFighting ||
        closeUp ||
        placeTest?.isOn === true ||
        playtest?.isOn === true ||
        (!glass.on && insides?.at(player.position) !== undefined),
      isFree:
        island !== undefined &&
        (!aboard || carrierUnder(aboard.ownerId) !== undefined) &&
        !hop.going &&
        !isIndoor &&
        !pint?.isIn &&
        !isFighting &&
        !isCalled &&
        !hasFish &&
        !loop.busy &&
        loop.stage === 'idle' &&
        character.action === 'free' &&
        !arches?.isRunning &&
        !ring?.isRunning &&
        !bells?.isRunning &&
        !rope?.isRunning &&
        !social.card.isOpen &&
        !fade.classList.contains('dark') &&
        !panelIsOpen(),
      isGrand: bossShow?.hart.isGrand === true,
    });
  };
  const roomEvents: RoomEvents = {
    joined: (_id, name, state) => {
      island = state;
      myName = name;
      topBar.name(name);
      questsDue = true;
      roomHour = Number.NaN;
      // A start hour in the address sets the room's clock, for everyone in it.
      if (params.has('hour') && Number.isFinite(startHour)) link.changeClock({ hour: startHour });
      // The room puts every arrival at the same spot; say where this one really is. In a friend's
      // sea it is the room that says.
      if (!crew.aboard && !link.moving)
        link.move({ x: player.position.x, z: player.position.z, facing });
      social.followLink();
      showInfo();
    },
    dropped: () => {
      loop.connectionLost();
      // What a talk was waiting to hear may never come.
      questTalk.heard({ type: 'refused', problem: 'unknown' });
      showInfo();
    },
    reconnected: () => {
      // The room kept this player where they were; say where they are now.
      if (!crew.aboard) link.move({ x: player.position.x, z: player.position.z, facing });
      showInfo();
    },
    left: () => {
      island = undefined;
      myName = '';
      others.clear();
      skyglass?.shadows.forget();
      abandonShip();
      chatPanel.clear();
      social.left();
      desk.lost();
      showInfo();
    },
    arrived: (id, view) => {
      if (SHOWY_RODS.has(view.rod)) rodMoments.prepare(view.rod);
      others.arrive(id, view, pageSeconds());
      boats.carry(id, view.net, view.towing);
      showInfo();
    },
    changed: (id, view) => {
      if (SHOWY_RODS.has(view.rod)) rodMoments.prepare(view.rod);
      others.change(id, view, pageSeconds());
      boats.carry(id, view.net, view.towing);
    },
    departed: (id) => {
      others.depart(id);
      showInfo();
    },
    boatSeen: (ownerId, view) => boats.apply(ownerId, view, pageSeconds()),
    boatGone: (ownerId) => boats.depart(ownerId),
    shoalSeen: (id, shoal) => seaShoals.apply(id, shoal),
    shoalGone: (id) => seaShoals.remove(id),
    buoySeen: (id, buoy) => {
      // What hangs on a winch has no buoy.
      if (winchOf(WINCHES, buoy)) return;
      buoys.apply(id, { kind: buoy.kind, x: buoy.x, z: buoy.z, has: buoy.has });
    },
    buoyGone: (id) => buoys.remove(id),
    changedOwn: (view) => boats.carry(link.id ?? '', view.net, view.towing),
    isle: (message) => {
      if (message.type === 'shadows') {
        skyglass?.shadows.hear(message);
        return;
      }
      if (message.inside && message.lit !== holdLit) {
        sound.play(message.lit ? 'pickUp' : 'nibble');
      }
      holdLit = message.lit;
    },
    trap: (message) => trapDesk.hearTrap(message),
    shore: (message) => shore.hear(message, player.position),
    passers: (message) => passers.hear(message),
    candle: (message) => candle?.hear(message),
    harbour: (message) => harbour?.hear(message),
    longwhile: (message) => longwhile?.hear(message),
    thunderhearth: (message) => hearth?.hear(message),
    glowering: (message) => {
      glowering?.hear(message);
      if (message.type === 'own') caveChart.know(message.seen);
    },
    duskquill: (message) => {
      if (message.type === 'stairs') castle?.hear(message);
      else if (message.type === 'aboard' || message.type === 'ashore' || message.type === 'waits') {
        castle?.told(message);
      } else school.hear(message);
    },
    line: (message) => lineShow?.hear(message, performance.now() / 1000),
    punt: (message) => punts?.hear(message),
    lock: (message) => lockShow?.hear(message, performance.now() / 1000),
    midway: (message) => {
      if (!drift?.told(message) && !small?.hear(message)) midway.hear(message, player.position);
    },
    ember: (message) => ember.hear(message),
    rods: (message) => rodDesk.hear(message),
    tackle: (message) => tackle.hear(message),
    frost: (message) => frost?.hear(message),
    pour: (message) => swelter?.jugs.hear(message),
    daylight: (message) => daylight?.hear(message),
    storm: (message) => storm?.hear(message),
    dangles: (message) => dangles?.hear(message),
    choir: (message) => {
      if (message.type === 'cradles') city?.cradles(message.boats);
      else if (message.type === 'lifted') say(CHOIR.song.words.lifted, 6);
      else if (message.type === 'draught' || message.type === 'relit') city?.hear(message);
      else whirls.hear(message);
    },
    jar: (message) => jar?.hear(message),
    temple: (message) => temple?.hear(message),
    hazard: (message) => hazardDesk.receive(message),
    year: (message) => quarterholm.hear(message),
    net: (message) => trapDesk.hearNet(message),
    bird: (message) => birds.hear(message),
    pets: (message) => {
      petShow.hear(message);
      petPanel.hear(message);
    },
    lightSeen: (id, light) => {
      driftingLight.apply(id, light);
      // Whoever walks about there hears of it. One that lay there as they joined is not news.
      const isNews = roomLit && fenShare(player.position.x, player.position.z) > 0 && !crew.aboard;
      if (isNews) say(`A pale light has settled on the water ${light.words}.`);
      roomLit = true;
    },
    lightGone: (id) => driftingLight.remove(id),
    finds: (message) => foundAtSea(message),
    course: (message) => arches?.hear(message),
    ring: (message) => ring?.hear(message),
    bells: (message) => bells?.hear(message),
    rope: (message) => rope?.hear(message),
    ledges: (message) => ledges?.hear(message),
    late: (message) => late.hear(message),
    firsts: (message) => firsts.hear(message),
    pod: (message) => pod?.hearMinutes(message),
    unlanded: (message) => {
      unlanded.hear(message);
      bagPanel.refresh();
    },
    swallow: (message) => inn?.hear(message),
    halfPint: (message) => pint?.hear(message),
    swap: (message) => swapPanel.hear(message),
    stalls: (message) => {
      ownStallPanel.hear(message);
      stallShow?.hear(message);
      if (message.type !== 'sold') return;
      link.askStall({ type: 'heard' });
      const words = soldWords(message.sales, message.coins);
      // After whatever else is said on arriving, which would take its place.
      soldDue.push(words);
      soldFrom = seconds + NOTE_SECONDS;
      chatPanel.news(words);
      sound.play('coin');
    },
    market: (message) => market?.hear(message),
    asks: (message) => asks?.hear(message),
    door: (message) => insides?.hear(message),
    cups: (message) => cups?.hear(message),
    within: (message) => {
      switch (message.type) {
        case 'dream':
        case 'woke':
        case 'dreamt':
        case 'unheard':
          dreams?.hear(message);
          break;
        default:
          homes?.hear(message);
      }
    },
    lamps: (message) => lampShow?.hear(message),
    bill: (message) => bill?.hear(message),
    grab: (message) => grabSide.hear(message),
    caves: (message) => caves?.hear(message),
    crews: (message) => crewSide.hear(message),
    hands: (message) => works.hearHands(message),
    scales: (message) => works.hearScales(message),
    festival: (message) => festival.hearFestival(message),
    daily: (message) => festival.hearDaily(message),
    drinks: (message) => drinks.hear(message),
    toys: (message) => toys.hear(message),
    draughts: (message) => draughts.hear(message),
    glide: (message) => glides.hear(message),
    kit: (message) => kit.hear(message),
    play: (message) => kit.hearPlay(message),
    together: (message) => together.hear(message),
    stuck: (message) => {
      if (message.type === 'moved') {
        settingsPanel.close();
        say('You are back where it is safe.');
      } else settingsPanel.say(stuckWords(message));
    },
    comforts: (message) => {
      comforts.hear(message);
      // Quietly: on the card of the fish, and only once it is a row to speak of.
      if (message.type !== 'run' || message.run < 3) return;
      const words = `Clean, ${message.run} in a row`;
      if (landed || cardDue) broughtDue.push(words);
      else if (card.visible) card.bring(words);
    },
    boat: (message) => {
      switch (message.type) {
        case 'called':
          sound.play('bell');
          bagPanel.close();
          say(`Your ${BOATS.find((boat) => boat.id === message.boatId)?.name ?? 'boat'} is here.`);
          break;
        case 'cleared':
          say('Your boat lay empty, so it was put away. Call it again whenever you like.');
          break;
        case 'sail':
          crew.corrected(message);
          break;
        case 'refused': {
          if (message.problem === 'fishing') crew.held();
          const words = BOAT_PROBLEMS[message.problem];
          if (bagPanel.isOpen) bagPanel.say(words);
          else say(words);
          break;
        }
      }
    },
    corrected: (move) => {
      const was = crew.aboard?.ownerId;
      const isRowed = opening.carries(was) || opening.carries(move.aboard);
      glides.placed(move);
      crew.placed(move);
      if (adriftUntil !== undefined) {
        adriftUntil = undefined;
        wakesAt = seconds + STEP_SECONDS;
      }
      if (was !== move.aboard) {
        // Into her and out of her it is dark: nobody jumps down a mile of water.
        // Nor from a level of the mine to the platform.
        const isFar =
          !move.aboard && Math.hypot(player.position.x - move.x, player.position.z - move.z) > 60;
        if (isFar || isRowed) {
          fade.classList.add('dark');
          wakesAt = seconds + STEP_SECONDS;
        } else if (!pint?.hides(was) && !pint?.hides(move.aboard)) hop.start(player.position);
        boats.cutAway(move.aboard);
        strideLeft = 0;
        moveSent.x = Number.NaN;
      }
      if (move.aboard) return;
      if (was) {
        landAt(move.x, move.z, longwhile?.carries(was) || castle?.carries(was));
        const mist = mistAt(crewMists, move)?.mist;
        if (mist && !hasLight(mist)) say(mist.guest);
      } else {
        // In by a door or out of it, their feet are on another floor.
        const { x: wasX, z: wasZ } = player.position;
        if (insideOf(move.x, move.z) !== insideOf(wasX, wasZ)) {
          player.position.y = isIndoors(move.z) ? 0 : landHeight(move.x, move.z);
          moveSent.x = Number.NaN;
          if (deepFloor(move.x, move.z) || deepFloor(wasX, wasZ)) {
            // Up or down the ladder, dark for as long as it takes.
            fade.classList.add('dark');
            wakesAt = seconds + STEP_SECONDS;
            sound.play('step', { surface: 'boards' });
          }
        } else if (
          inBellows(move.x, move.z) &&
          Math.hypot(move.x - wasX, move.z - wasZ) > 3 &&
          !ledgesHold(BREATH, sky.hour)
        ) {
          // Caught on a ledge as he breathed out.
          fade.classList.add('dark');
          wakesAt = seconds + STEP_SECONDS;
          say(BREATH.blown);
        }
        if (insides && insides.at(move) !== insides.at(player.position)) {
          insides.arrived();
          moveSent.x = Number.NaN;
          // By a door it is dark already. By anything else it is for as long as a door takes.
          if (!fade.classList.contains('dark')) {
            fade.classList.add('dark');
            wakesAt = seconds + STEP_SECONDS;
          }
          rig.focus.set(move.x, 0, move.z);
        }
        if (Math.hypot(move.x - player.position.x, move.z - player.position.z) > 3)
          isSetDown = true;
        player.position.x = move.x;
        player.position.z = move.z;
      }
      facing = move.facing;
      player.rotation.y = facing;
    },
    shown: (shown) => {
      if (shown.playerId === link.id) holdOwn(shown);
      else others.show(shown);
    },
    nudged: (message) => {
      if (message.playerId === link.id) nudged(message);
      else {
        const act = HANDS.acts.find((one) => one.id === message.act);
        if (act) others.nudged(message.playerId, act);
      }
    },
    people: (message) => {
      social.heardPeople(message);
      if (message.type === 'people') todayPanel.setFriends(message.friends);
    },
    trade: (message) => social.heardTrade(message),
    boards: (message) => {
      boardPanel.heard(message);
      works.heardBoard(message);
    },
    word: (message) => desk.heard(message),
    note: (message) => desk.heardNote(message),
    playtest: (message) => playtest?.hear(message),
    placeTest: (message) => placeTest?.hear(message),
    guild: (message) => {
      // What is asked at a tank or the desk of the guild's hall is answered there.
      if (guildHallPanel.isOpen && message.type === 'refused') {
        guildHallPanel.refused(message.problem);
      } else social.guild.heard(message);
    },
    ownCrest: (crest) => {
      ownCrest = crest;
      character.setCrest(crest);
      showBag();
    },
    ownPose: (pose, poses) => {
      glides.posed(pose);
      const begun = ownActor.take(pose, poses);
      if (begun === 'clap' || begun === 'cheer' || begun === 'laugh') sound.play(begun);
      const seat = seatIn(pose);
      if (!seat) return;
      facing = seat.facing;
      player.rotation.y = facing;
    },
    ownLook: (text) => {
      let parsed: unknown;
      try {
        parsed = JSON.parse(text);
      } catch {
        return;
      }
      const kept = readLook(parsed, LOOKS);
      if (!kept) return;
      look = kept;
      if (!lookMaker.isOpen) character.setLook(look);
    },
    lookAnswered: (answer) => answerLook?.(answer),
    wardrobe: (answer) => {
      if (answer.type === 'crates') {
        cratesOpened = answer.sold ? answer.opened : undefined;
        lookMaker.refresh();
      } else if (answer.type === 'opened') {
        cratesOpened = { ...cratesOpened, [answer.crate]: answer.opened };
        sound.play('stamp');
        answerCrate?.({ thing: answer.thing });
      } else if (answer.type === 'bought') {
        sound.play('coin');
        answerWare?.(undefined);
      } else {
        const problem = WARE_PROBLEMS[answer.problem];
        if (answerCrate) answerCrate({ problem });
        else answerWare?.(problem);
      }
    },
    chat: (message) => chatPanel.receive(message),
    guide: (message) => {
      opening.hear(message);
      guideStepped(message.step);
    },
    quest: (message) => questNews(message),
    bench: (message) => benchPanel.hear(message),
    altar: (message) => altarDesk.hear(message),
    week: (message) => {
      questPanel.hearWeek(message);
      if (message.type !== 'done') return;
      say(doneWords(message.task, message.done, message.prize), HELM_NOTE_SECONDS);
      sound.play(message.prize?.card ? 'stamp' : 'questStep');
    },
    jobs: (message) => post.hearJobs(message),
    post: (message) => post.hearPost(message),
    round: (message) => post.hearRound(message),
    town: (message) => town.hear(message),
    night: (message) => night.hear(message),
    shrine: (message) => {
      shrinePanel.hear(message);
      if (message.type === 'granted') {
        const wish = SHRINE.wishes.find(({ id }) => id === message.wish);
        const words = `${message.by} made an offering in Mistmere Fen: ${wish?.name.toLowerCase() ?? 'a wish'}.`;
        chatPanel.news(words);
        sound.play('spiritToll');
      } else if (message.type === 'woke') {
        // The mist closes over the picture, and opens at the shrine.
        fade.classList.add('dark');
        wakesAt = seconds + WAKE_SECONDS;
        say(message.words, HELM_NOTE_SECONDS);
        sound.play('spiritToll');
      }
    },
    boss: (message) => bossShow?.hear('ithmere', message),
    hart: (message) => bossShow?.hear('hart', message),
    ray: (message) => bossShow?.hear('ray', message),
    crab: (message) => bossShow?.hear('crab', message),
    still: (message) => bossShow?.hear('still', message),
    hunt: (message) => {
      hunts?.receive(message);
      if (message.type === 'records') shelter.hear(message.records);
    },
    bell: (message) => {
      if (message.type === 'rung') bell.rung(message.ago, seconds);
      else if (message.type === 'sank') {
        splashes.burst(player.position.x, player.position.z, 10, 1);
        sound.play('plunk');
        say('The old street goes. You are back where you last stood firm.', HELM_NOTE_SECONDS);
      } else say(BELL_PROBLEMS[message.problem]);
    },
    hall: (message) => hallNews(message),
    chart: ({ visited, found }) => {
      placesSeen = visited;
      showChart();
      landedOn = visited;
      questsDue = true;
      // A player whose tale has yet to begin is shown the harbour.
      if (!found) {
        if (visited.length === 1 && guideAt === 0) views.arrived();
        return;
      }
      const district = SEA.districts.find(({ id }) => id === found);
      if (district) banner.announce('You have found', district.name, [district.note]);
      else views.found(found);
      sound.play('stamp');
      topBar.setLook('chart', { alert: true });
    },
    book: (message) => {
      bookPanel.update(message);
      questPanel.refresh();
      bagPanel.refresh();
    },
    bag: (message) => {
      switch (message.type) {
        case 'bag': {
          // The last piece of a bait went at a bite, rather than being put away.
          const was = bagPanel.view?.bait;
          if (was && !message.bag.bait && !message.bag.baits.some((entry) => entry.id === was)) {
            baitGone = BAITS.find((entry) => entry.id === was)?.name;
          }
          bagPanel.update(message.bag);
          shrinePanel.setBag(message.bag);
          benchPanel.update(message.bag);
          altarDesk.panel.update(message.bag);
          ember.update(message.bag);
          works.setBag(message.bag);
          late.setBag(message.bag);
          swapPanel.setBag(message.bag);
          ownStallPanel.setBag(message.bag);
          crewSide.setBag(message.bag);
          market?.stall.setBag(message.bag);
          todayPanel.setBag(message.bag);
          showRodSparks();
          showBag();
          hallPanel.refresh();
          guildHallPanel.refresh();
          social.bagChanged();
          questsDue = true;
          // A rod that is theirs now no longer stands beside its maker.
          questThings?.set(questLog.things(), questLog.pieces());
          break;
        }
        case 'sold':
          sound.play('coin');
          bagPanel.say(
            `Sold ${message.count} fish for ${message.coins.toLocaleString('en-GB')} coins.${
              Math.hypot(player.position.x - MARKET.buyer.x, player.position.z - MARKET.buyer.z) < 3
                ? ` "${lastWords(message.coins, message.count)}"`
                : ''
            }`,
          );
          break;
        case 'bought': {
          const { kind, id, count } = message;
          const list = {
            rod: RODS,
            bait: BAITS,
            bobber: BOBBERS,
            charm: CHARMS,
            bag: BAGS,
            boat: BOATS,
            decor: AQUARIUM.decor,
            trap: TRAPS.kinds,
            key: HAZARDS.gear,
          }[kind];
          const name = list.find((entry) => entry.id === id)?.name ?? kind;
          sound.play('coin');
          bagPanel.say(kind === 'bait' ? `Bought ${count} ${name}.` : `Bought the ${name}.`);
          break;
        }
        case 'earned':
          earnedDue.push(...message.things);
          // What a catch earned waits for its fish to be shown, and what a chest held for its lid.
          // Nor while the fish that earned it is still coming in: it is not seen yet.
          if (!loop.busy && !landed && !cardDue && !chestHolds) markEarned();
          break;
        case 'refused':
          bagPanel.refused(message.problem);
          break;
      }
    },
    replaced: () => {
      loop.connectionLost();
      island = undefined;
      others.clear();
      abandonShip();
      showInfo();
      signIn.stopped('You are playing in another window', 'Play here', enterAgain);
    },
    refused: () => restart(),
  };
  const link = new Connection(look, roomEvents, `${window.location.origin}${GAME_PATH}`);
  // Opened in the tab the game runs in, a friend's link changes the address and loads nothing.
  window.addEventListener('hashchange', () => {
    if (keepLink() && link.available) social.followLink();
  });
  // Development: a stand-in plays without signing in, saved under a key this
  // browser keeps. `?player=` in the address, or the button on the sign-in
  // screen (remembered for this tab), chooses one.
  const standIn =
    import.meta.env.DEV &&
    (params.has('player') || window.sessionStorage.getItem(STAND_IN) === 'yes');
  if (!standIn && title.isShown) {
    void accountApi.me().then((me) => {
      if (me?.signedIn && me.setUp && me.name) title.welcome(me.name);
    });
  }
  link.showsOpening = !params.has('ashore');
  void title.played
    .then(() => {
      sound.title(false);
      settingsPanel.close();
      // Signing in may leave the page and come back: that is no new beginning.
      window.sessionStorage.setItem(PAST_TITLE, 'yes');
      return standIn ? Promise.resolve<Entry>({ mode: 'stand-in' }) : signIn.enter();
    })
    .then(async (entry) => {
      window.sessionStorage.removeItem(PAST_TITLE);
      if (entry.mode === 'signed-in') {
        if (entry.look) {
          look = entry.look;
          character.setLook(look);
        } else {
          await makeCharacter();
        }
        signedIn = true;
        canRemake = entry.canRemake;
        settingsPanel.setAccount(new AccountPanel(accountApi, entry, restart, enterAgain).element);
        topBar.name(entry.name);
        link.start();
        return;
      }
      settingsPanel.setAccount(new AccountPanel(accountApi, entry, restart, enterAgain).element);
      window.sessionStorage.setItem(STAND_IN, 'yes');
      link.start(devKey(params.get('player'), window.localStorage, () => crypto.randomUUID()));
    });
  /** Whether the player's next line goes up on a kite. */
  const flies = (): boolean =>
    !crew.aboard && kite?.fliesFrom(player.position.x, player.position.z) === true;
  /** The edge that the player's next line is let down over. */
  const sinksAt = () =>
    crew.aboard ? undefined : deepCast?.at(player.position.x, player.position.z);
  let deepMark = 0;
  let deepTips = 0;
  /** Where a cast of this charge would land. */
  const landingFor = (charge: number): { x: number; z: number } => {
    if (pint?.lands) return pint.lands;
    const { x, z } = player.position;
    if (kite && flies()) return kite.spot(x, z, facing);
    const hole = crew.aboard ? undefined : frost?.lands(x, z, facing);
    if (hole) return { x: hole.x, z: hole.z };
    const edge = sinksAt();
    if (edge) return { x: edge.x, z: edge.z };
    const thrown = castLanding(
      player.position.x,
      player.position.z,
      facing,
      charge,
      castRulesWith(
        CAST_RULES,
        RODS.find(({ id }) => id === loop.rodId),
      ),
    );
    return walk?.runsOn(player.position, thrown) ?? thrown;
  };
  /** How a line on a kite hangs with this much string. */
  const flownBy = (out: number): Flown => ({
    over: kite?.over(out) ?? 0,
    own: questLog.done().some(({ id }) => id === KITE.own),
  });
  let kiteTips = 0;
  /** Whether the rod in hand would burn where a cast of this charge lands: words that say so, or nothing. */
  const wouldBurn = (charge: number): string | undefined => {
    const spot = landingFor(charge);
    const rod = RODS.find(({ id }) => id === loop.rodId);
    if (!rod || !isLava(spot.x, spot.z) || mayCastInto(rod, 'lava')) return undefined;
    // The tongs of Thunderhearth hold a line over the lava there.
    const lava = walk?.waterAt(spot.x, spot.z);
    return lava && hearth?.holds(lava) ? undefined : WOULD_BURN;
  };
  /** Whether the water a cast of this charge lands in has sunk, or takes only another rod: words that say so, or nothing. */
  const refusedThere = (charge: number): string | undefined => {
    const spot = landingFor(charge);
    const near =
      small?.ebb.tooNear(player.position, spot) ?? small?.fleeting.tooNear(player.position, spot);
    if (near && !isOpenWater(spot.x, spot.z)) return near;
    const found = walk?.waterAt(spot.x, spot.z);
    const { rodId } = loop;
    if (!found || rodId === undefined) return undefined;
    if (isSunk(CAVES, found.habitat, sky.hour)) return CAVES.springs.sunk;
    if (found.habitat === CAVES.turtle.habitat && !caves?.turtle.isUp) return CAVES.turtle.gone;
    const dry = city?.refuses(spot.x, spot.z, sky.hour);
    if (dry) return dry;
    return refusedHere({ areas: AREAS, rods: RODS }, rodId, found);
  };
  /** Whether the crust of Slagwater Cut lies shut where a cast of this charge lands: words that say so, or nothing. */
  const covered = (charge: number): string | undefined => {
    const { x, z } = player.position;
    const hole = crew.aboard ? undefined : frost?.needsHole(x, z, facing);
    if (hole) return hole;
    const spot = landingFor(charge);
    const found = walk?.waterAt(spot.x, spot.z);
    return found && crustWater(CRUST, found, spot, sky.hour).covered ? CRUST.covered : undefined;
  };
  /** A new level: the banner, a burst of light over the player, the chime, and a flash. */
  const markLevel = (): void => {
    const due = levelDue;
    levelDue = undefined;
    if (!due) return;
    banner.show(due.to, unlocksReached(due.from, due.to, UNLOCKS));
    levelUpBurst(sparks, player.position.x, player.position.y, player.position.z);
    sound.play('level');
    if (!settings.lessFlashing) {
      feel.flash('gold');
      feel.shake(2, 0.3);
    }
  };
  /** Where to find what was earned: a boat is called to a dock, the rest is in the bag. */
  const whereEarned = (things: readonly Thing[]): string[] => {
    const afloat = things.some((thing) => thing.kind === 'boat');
    const forTanks = things.some((thing) => thing.kind === 'decor');
    const carried = things.filter(({ kind }) => kind !== 'boat' && kind !== 'decor').length;
    return [
      ...(carried > 0 ? [carried > 1 ? 'They are in your bag' : 'It is in your bag'] : []),
      ...(afloat ? ['Call the boat from any dock'] : []),
      ...(forTanks ? ['It waits in your aquarium hall'] : []),
    ];
  };
  /** Charms and bobbers just earned: a banner that names them and says where they are. */
  const markEarned = (): void => {
    const things = earnedDue.splice(0);
    const [first] = things;
    if (!first) return;
    const several = things.length > 1;
    // More than a few at once, as for an old player's first visit since there were any.
    const listed = things.slice(0, 4).map(thingWords);
    const rest = things.length - listed.length;
    banner.announce(
      'Earned',
      several ? `${things.length} new things` : thingWords(first),
      [
        ...(several ? listed : []),
        ...(rest > 0 ? [`and ${rest} more`] : []),
        ...whereEarned(things),
      ],
      () => {
        sound.play('stamp');
        if (!settings.lessFlashing) feel.flash('gold');
      },
    );
  };
  /** Every fish of an area caught: a banner and a fanfare. What it earns has a banner of its own. */
  const markPage = (area: AreaId): void => {
    const place = AREAS.find((entry) => entry.id === area);
    const count = pageOf(FISH, area).length;
    banner.announce(
      'Page finished',
      place?.name ?? 'A page of the book',
      [`All ${count} fish caught`],
      () => {
        sound.play('page');
        if (!settings.lessFlashing) feel.flash('gold');
      },
    );
    if (finishesBook(area, FISH, bookPanel.records)) markBook();
  };
  /** The last page of all: what the whole book brings is not handed over, so it is said where it waits. */
  const markBook = (): void =>
    banner.announce(
      'The whole book',
      'Every fish of every page',
      ['A gold frame waits in your hall', 'A laurel at the wardrobe', 'And a title'],
      () => {
        sound.play('page');
        if (!settings.lessFlashing) feel.flash('gold');
      },
    );
  /**
   * The stamp lands on the card, for a fish new to the book or a new mastery
   * tier: sparks, a jolt and a thump, and a gold flash for the highest tier.
   */
  const stampCard = (tier?: number): void => {
    newSpeciesBurst(sparks, player.position.x, player.position.y, player.position.z);
    sound.play('stamp');
    if (settings.lessFlashing) return;
    feel.shake(1, 0.2);
    if (tier !== undefined && tier >= BOOK.title) feel.flash('gold');
  };
  /** The whole sea is told of one of the very rarest: what it is, and whose. */
  const wonderBanner = (rarity: string, name: string, whose: string): void =>
    banner.announce(`${rarity} fish`, name, [whose], undefined, rarityNamed(rarity));
  /**
   * A special fish revealed: light in its colours over the player and a sound
   * of its own. A Shiny, a Blessed or the rarest coat also holds the picture
   * for a moment, jolts it and flashes, and is news in chat.
   */
  const markSpecial = (fishId: string, variant: FishVariant): void => {
    const rarest = wonderOf(fishId);
    const colors = sparkColors(variant, rarest?.wonder);
    if (!colors) return;
    const big = isNews(variant, VARIANTS, rarest?.rarity);
    const { x, y, z } = player.position;
    specialBurst(sparks, x, y, z, colors, big);
    // One of the rarest has a sound that nothing else makes, whatever it wears.
    const note = toldNote(rarest?.rarity);
    if (note === undefined) sound.play(big ? 'special' : 'coat');
    else sound.play('wonder', { note });
    feel.freeze(rarest ? 0.3 : big ? 0.18 : 0.1);
    if (!settings.lessFlashing) {
      feel.shake(big ? 2 : 1, big ? 0.35 : 0.2);
      if (big) feel.flash(variant.blessed ? 'gold' : 'light');
    }
    if (big) {
      const name = fishName({ ...variant, fishId }, { fish: FISH, variants: VARIANTS });
      chatPanel.news(`You caught${caughtA(name, variant.coat)}`, undefined, {
        name,
        tier: rarityOfFish(fishId),
      });
      // With the card, for on a phone it would lie over the fish that is held up.
      if (rarest?.wonder.banner) {
        const { alone } = rarest.wonder;
        setTimeout(() => wonderBanner(rarest.name, name, 'You have it.'), alone * 1000);
      }
    }
  };
  /** Seconds that the scene of a daft bait has to itself before the card. */
  const DAFT_ALONE = 1.6;
  /** The daft duck is on the hook, which says so. */
  const hasDuck = (): boolean =>
    BAITS.find(({ id }) => id === bagPanel.view?.bait)?.daft === 'squeaks';
  /** The player calls out over their own fish. */
  const callOutOwn = (fish: CaughtFish): void =>
    callOut(fish, player.position, {
      say: (words) => others.say(link.id ?? '', words, true),
      sparks,
      sound: (name) => sound.play(name),
    });
  const say = (words: string, lasts = NOTE_SECONDS): void => {
    noteElement.textContent = words;
    noteElement.hidden = false;
    noteUntil = seconds + lasts;
  };
  const bringLineIn = (withFish: boolean): void => {
    character.startReel();
    if (line.state === 'stowed') {
      // The line never left the rod.
      character.finishFishing();
      loop.lineBack();
    } else {
      line.reel(withFish);
      if (withFish) {
        const at = line.bobberPosition;
        gearAuras.flourish(ownRodAura.aura, 'rise', at, at, true);
      }
    }
  };

  /** What the bird put down before the player: held up, and told as a catch is. */
  const showBrought = (fish: CaughtFish): void => {
    const species = FISH.find(({ id }) => id === fish.fishId);
    if (!species) return;
    const design = designNow(species);
    const variant = variantOf(fish);
    sound.play('reveal');
    holdUp(new FishModel(design, variant, true));
    winding.begin(design.id, settings.lessFlashing);
    markSpecial(design.id, variant);
    const reveal = (): void => {
      showCard(design, variant, [...catchLines(fish), ...bagLine()], catchStamp(fish));
      if (catchStamp(fish)) setTimeout(() => stampCard(fish.tier), STAMP_LANDS_MS);
      if (levelDue) markLevel();
      if (fish.pageDone) markPage(species.area);
      markEarned();
    };
    const alone = aloneFor(design.id, variant);
    if (alone > 0) cardDue = { after: alone, reveal };
    else reveal();
  };

  /** Where a line thrown at a great boss goes, while one is out, and what it is fast to. */
  let bossCast: { x: number; z: number } | undefined;
  const bossHook = new THREE.Vector3();
  let greatHook = bossHook;
  /** Throws the player's line at a great boss or a great fish. The room has it hold. */
  const throwAtGreat = (x: number, z: number): void => {
    bossCast = { x, z };
    facing = Math.atan2(x - player.position.x, z - player.position.z);
    player.rotation.y = facing;
    character.startCast();
    sound.play('cast', { size: 2 });
  };
  const bossLineIn = (): void => {
    if (!bossCast) return;
    if (line.state === 'stowed') {
      bossCast = undefined;
      character.finishFishing();
    } else line.reel(false);
  };

  /** The player has been told how to choose between two shadows. Once is enough: on a phone the line lies over them. */
  let toldTwo = false;
  /** Small signs over the rod, when a quiet gift of it does its work. Its own moment says enough by itself. */
  const giftSigns: GiftSigns = new GiftSigns({
    gives: () => {
      const gives = tackle.working(loop.rodId)?.gives;
      return gives?.moments?.length ? undefined : gives;
    },
    now: () => {
      const water = AREAS.find(({ habitats }) => habitats.some(({ id }) => id === loop.habitat));
      return {
        ...(water && { area: water.id }),
        ...(loop.habitat !== undefined && { water: loop.habitat }),
        time: timeOfDay(sky.hour),
        weather: weatherSeen(),
        season: seasonSeen(),
        company: others.floating().some(({ x, z }) => {
          const { radius = 0 } = tackle.working(loop.rodId)?.gives?.company ?? {};
          return Math.hypot(x - line.bobberPosition.x, z - line.bobberPosition.z) <= radius;
        }),
        bait: bagPanel.view?.bait !== undefined,
        kept: loop.kept,
      };
    },
    seconds: () => seconds,
    show: ({ shape, ink, voice }, gift) => {
      gearAuras.showSign(shape, ink, () => character.rodTip(signTip));
      sound.play('giftSign', { of: voice, note: gift.length % 5 });
    },
  });
  const loop = new FishingLoop(
    (message) => link.send(message),
    () => link.available,
    CAST_RULES,
    {
      canLand: (charge) => {
        const { x, z } = player.position;
        if (kite && flies()) return kite.isOver(x, z, facing);
        const spot = landingFor(charge);
        return isOpenWater(spot.x, spot.z);
      },
      chargeOf: (held) => {
        if (flies()) return kite?.out(held);
        const edge = sinksAt();
        return edge && deepCast?.out(edge.lip, held);
      },
      hookOf: () =>
        (RODS.find(({ id }) => id === loop.rodId)?.gives?.hook ?? 1) *
        late.hookAt(line.bobberPosition),
      wouldBurn: (charge) => wouldBurn(charge) ?? refusedThere(charge) ?? covered(charge),
      windUp: () => {
        hideCard();
        character.startCast(true);
        const edge = sinksAt();
        if (edge) {
          // Towards the edge, whichever way they stand.
          facing = Math.atan2(edge.x - player.position.x, edge.z - player.position.z);
          player.rotation.y = facing;
          deepMark = 0;
          sound.play('lineSinks');
          if (deepTips++ < 3) say('Let go when the line is as deep as you want it.', 4);
        }
        if (!kite || !flies()) return;
        // Out over the cloud, whichever way they stand.
        const { x, z } = player.position;
        const way = kite.way(x, z, facing);
        if (way === undefined) {
          say('Stand nearer the brink, over the cloud.');
          return;
        }
        facing = way;
        player.rotation.y = way;
        sound.play('kiteUp');
        if (kiteTips++ < 3) say('Let go when the bait hangs as high as you want it.', 4);
      },
      lower: () => {
        character.cancelCast();
        if (line.state === 'raised') line.stow();
      },
      throwLine: () => {
        if (!line.isFlown) sound.play('cast', { size: 1 + loop.charge * 2 });
        character.throwCast();
      },
      lies: (shoal) => giftSigns.cast(shoal),
      works: (gift) => giftSigns.works(gift),
      parted: () => giftSigns.due('parted'),
      missed: () => giftSigns.letBy(),
      nibble: () => {
        nibbleAt = seconds;
        sound.play('nibble');
        ripple(line.bobberPosition.x, line.bobberPosition.z);
      },
      bite: (tell, rarity) => {
        biteAt = seconds;
        sound.play('bite', { size: tell.splash });
        if (hasDuck()) sound.play('squeak');
        sound.play('bobberBites', { of: bagPanel.view?.bobber ?? '' });
        const note = toldNote(rarity);
        if (rarity && note !== undefined) {
          sound.play('biteTold', { note });
          const { x, y, z } = line.bobberPosition;
          const inks = rarity === 'prismatic' ? RAINBOW : [RARITY_COLORS[rarity]];
          const colors = inks.map((ink) => Number.parseInt(ink.slice(1), 16));
          toldBurst(sparks, x, Math.max(0, y), z, colors, note + 1);
        }
        const { droplets, power, rings } = biteSplash(tell.splash);
        splashes.burst(line.bobberPosition.x, line.bobberPosition.z, droplets, power);
        for (let i = 0; i < rings; i++) ringsDue.push(seconds + i * 0.2);
        rodSparks.burst(rodEffect, character.rodTip(rodTip));
        bobberSparks.burst(bobberEffect, line.bobberPosition);
        giftSigns.due('bite');
      },
      hooked: () => {
        sound.play('hook');
        giftSigns.due('hooked');
        character.startReel();
      },
      pullIn: () => bringLineIn(false),
      trying: (id) => {
        noticePanel.close();
        sound.play('hook');
        character.startReel();
        const quest = QUESTS.find((one) => one.id === id);
        const step = quest?.steps.find(({ task }) => task.by === 'trial');
        if (step) say(step.goal, 6);
      },
      tried: (id, as) => {
        character.finishFishing();
        sound.play(as === 'passed' ? 'landed' : 'escape');
        const quest = QUESTS.find((one) => one.id === id);
        const task = quest?.steps.find((step) => step.task.by === 'trial')?.task;
        const person =
          task?.by === 'trial' && TOWNSFOLK.people.find((one) => one.id === task.person);
        if (quest && person) questTalk.tried(person, quest, as);
      },
      escaped: () => {
        sound.play('escape');
        opening.lost();
        crewSide.remark('lost');
        // What losing it earned came while it was still on the line.
        setTimeout(markEarned);
      },
      struck: (won) => {
        if (won) sound.play('tug');
      },
      sign: (sign, before) => {
        const heard = fightSound(sign, before);
        if (heard) sound.play(heard.effect, heard.options);
      },
      given: () => sound.play('fightGives'),
      perfect: () => {
        sound.play('castPerfect');
        splashes.burst(line.bobberPosition.x, line.bobberPosition.z, 10, 1.2);
        // A rod with a bell is answered, and its answer is heard instead.
        if (RODS.find(({ id }) => id === loop.rodId)?.gives?.perfect) {
          rodMoments.show(link.id ?? '', 'answer', 0, true);
          say('A perfect cast! And an answer.', 2.4);
        } else say('A perfect cast!', 1.6);
      },
      kept: () => bagPanel.refresh(),
      steam: (seconds) => {
        if (seconds < 3) return;
        say(`Steam up! It blows off for ${seconds} s: quick bites, heavy fish.`, 4);
      },
      bitten: (isGone) => {
        if (isGone) sound.play('bite', { size: 1.6 });
        else sound.play('stoneRight');
      },
      moment: ({ kind, n }) => {
        rodMoments.show(link.id ?? '', kind, n, true);
        link.askRod({ type: 'did', moment: kind, n });
      },
      ship: () => {
        rodMoments.show(link.id ?? '', 'ship', 0, true);
        say('A pale ship comes up under your line.', 4);
      },
      dream: (n) => {
        rodMoments.show(link.id ?? '', 'dream', n, true);
        const dream = RODS.find(({ id }) => id === loop.rodId)?.gives?.dreams?.[n];
        if (dream) say(`It dreams of ${dream.of}. ${givesWords(dream.gives).join(', ')}.`, 4);
      },
      two: (both) => {
        rodMoments.show(link.id ?? '', 'two', both ? twoInOne(both) : TWO_GONE, true);
        if (both && !toldTwo) {
          toldTwo = true;
          const how = touch.visible ? 'The button on the left' : 'E';
          say(`Two shadows. ${how} offers the bait to the other one.`, 4);
        }
      },
      half: (beside) => {
        if (beside === 'near') return;
        rodMoments.show(link.id ?? '', 'half', 0, true);
        say('Its other half is beside you. The two of them are drawn together.', 4);
      },
      gift: (what) => sound.play(what === 'glint' ? 'tug' : 'stoneRight'),
      settled: () => sound.play('stoneRight'),
      saved: (left) => {
        sound.play('bite', { size: 2 });
        const more = left > 0 ? `${left} left` : 'the last one';
        say(`It was all but gone. One heart holds it: ${more}.`, 3);
      },
      land: (fish) => {
        const species = FISH.find((entry) => entry.id === fish.fishId);
        if (!species) {
          say('The server named a fish this game does not know.');
          bringLineIn(false);
          markLevel();
          return;
        }
        landed = fish;
        landedAt = seconds;
        if (fish.letGo === undefined) giftSigns.due('landed', fish);
        const opinion = small?.events.opinion();
        if (opinion) cameUp(`It says: “${opinion}”`);
        const design = designNow(species);
        hooked = new FishModel(design, variantOf(fish), true);
        hooked.root.scale.setScalar(shownScale(hooked, 1, SMALLEST_SHOWN));
        if (fish.letGo !== undefined) {
          // It comes up by the float and swims off: nothing hangs from the line.
          freed = hooked;
          hooked = undefined;
          letGo.show(freed, line.bobberPosition, player.position);
          sound.play('landed');
          bringLineIn(true);
          return;
        }
        // Nose up, hanging from the line. The order lets it twist about the line.
        hooked.root.rotation.order = 'YXZ';
        hooked.root.rotation.x = -Math.PI / 2;
        scene.add(hooked.root);
        ripple(line.bobberPosition.x, line.bobberPosition.z);
        splashes.burst(line.bobberPosition.x, line.bobberPosition.z, 16, 1.5);
        // Landed from the hook, with no fight in between to say it was hooked.
        if (fish.quick) sound.play('hook');
        sound.play('landed');
        bringLineIn(true);
      },
      note: say,
      beside: (kind) => {
        // A great one is worth a word every time.
        if (kind !== 'great' && ++toldItTurned > TURNED_NOTES) return;
        say(outlineRule(PASSERS, kind).turns);
      },
      standing: (rodId, standing) => {
        if (rodId) {
          const rod = RODS.find((entry) => entry.id === rodId);
          rodName = rod?.name ?? rodId;
          showRodSparks();
          character.setRod(rodId, tackle.isGilded(rodId), tackle.view.head);
          hud.dress.wear(tackle.barFor(rodId));
        }
        topBar.rod(rodName, loop.rodId);
        bagPanel.refresh();
        if (standing) {
          // A new level, but not the standing that comes on joining. It is
          // marked when the fish that brought it is revealed.
          if (shownLevel !== undefined && standing.level > shownLevel) {
            levelDue = { from: levelDue?.from ?? shownLevel, to: standing.level };
            // A catch's level waits for its fish to come in and be shown.
            if (loop.stage !== 'returning') markLevel();
          }
          shownLevel = standing.level;
          questsDue = true;
          bagPanel.refresh();
          standingText = standingLine(standing, FISH.length);
          topBar.standing(standing);
        }
        showInfo();
      },
    },
  );
  /** A great fish is theirs, though it never took a hook of theirs: it comes in on whatever line they have. */
  const takeGreat = (fish: CaughtFish, standing: Standing): void => {
    bossCast = undefined;
    line.fast = undefined;
    hunts?.line.letGo();
    const stowed = line.state === 'stowed';
    loop.given(fish, standing);
    if (stowed) line.onStowed?.();
  };
  link.onMessage = (message) => {
    if (message.type === 'great') {
      // First they see how it ends: its card would lie over all of it.
      const wait = message.fish.fishId === ORROWEN.fish ? FAWN_CARD_MS : GREAT_CARD_MS;
      setTimeout(() => takeGreat(message.fish, message.standing), wait);
      return;
    }
    loop.receive(message);
    // XP that no catch brought, such as a quest's: there is no fish to wait for.
    if (message.type === 'standing' && !landed && !cardDue) markLevel();
  };
  connectionStatus = (): string | undefined => {
    if (!link.joining) return 'Sign in to join the island';
    if (link.moving) return "On the way to your friend's sea";
    if (!link.available) return 'Not connected to the game server. Trying again';
    return undefined;
  };
  fishingInfo = (): string => {
    if (!link.joining) return 'Sign in to join the island';
    if (!link.available) return 'Not connected to the game server. Trying again';
    const habitat = AREAS.flatMap((area) => area.habitats).find(({ id }) => id === loop.habitat);
    const here = others.count === 1 ? '1 other here' : `${others.count} others here`;
    return [
      `You are ${myName}   ${here}`,
      `${rodName}   ${standingText}${habitat ? `   Water ${habitat.name}` : ''}`,
    ].join('\n');
  };
  showInfo();
  if (import.meta.env.DEV) {
    Object.assign((window as { fishly?: object }).fishly ?? {}, {
      fishing: loop,
      /** The big moments of rods: `rodMoments.show(connection.id, 'ship', 0, true)` shows one without a fight, with a line out. */
      rodMoments,
      lockers,
      hud,
      aim,
      others,
      townsfolk,
      walkers,
      town,
      wares,
      guide: { bar: guideBar, step: () => guideAt },
      opening,
      /** The camera: `views.held = true` holds the wide view open, and `views.found('coral-steps')` flies over it. */
      views,
      wideView,
      connection: link,
      boats,
      crew,
      dawdler,
      world,
      hall,
      hallPanel,
      furnish,
      lookMaker,
      visitPanel,
      bagPanel,
      seaShoals,
      driftingLight,
      fen,
      isles,
      works,
      raft,
      drift,
      skyglass,
      frost,
      swelter,
      daylight,
      pint,
      storm,
      city,
      dangles,
      whirls,
      temple,
      hold,
      boss: bossShow,
      /** The great fish that come by: `fishly.connection.changeClock({ hunt: 'yawnshell' })` calls one. */
      hunts,
      night,
      seaFinds,
      arches,
      playtest,
      placeTest,
      quests: questLog,
      questPanel,
      post,
      questThings,
      benchPanel,
      traps: trapDesk,
      shore,
      letGo,
      birds,
      pets: petShow,
      petPanel,
      altar: altarDesk,
      school,
      grotto,
      insides,
      cups,
      bill,
      lampShow,
      caves,
      asks,
      crewSide,
      grabSide,
      glass,
      buoys,
      midway,
      small,
      ember,
      kite,
      line,
      quarterholm,
      social,
    });
  }

  // The cast and reel input: the space bar, the on-screen button, or the mouse
  // on the picture. With a fish on, a thumb anywhere on the screen counts.
  const actionPointers = new Set<number>();
  /** Whether one of them went down since the last frame, for a song: a quick tap may be over by then. */
  let actionStruck = false;
  window.addEventListener('pointerdown', (event) => {
    const mouse =
      event.pointerType === 'mouse' && event.button === 0 && event.target === pipeline.canvas;
    const thumb =
      event.pointerType !== 'mouse' &&
      (loop.busy || bossShow?.isReeling === true || hunts?.isReeling === true);
    if (mouse || thumb) {
      actionPointers.add(event.pointerId);
      actionStruck = true;
    }
  });
  for (const type of ['pointerup', 'pointercancel'] as const) {
    window.addEventListener(type, (event) => actionPointers.delete(event.pointerId));
  }
  window.addEventListener('blur', () => actionPointers.clear());

  // The camera is in the player's hand: how it is turned and how near it is.
  wideView.chosen = Number(readStored(ZOOM_STORE) ?? 0);
  const zoomBy = (step: number): void => {
    if (wideView.zoom(step)) writeStored(ZOOM_STORE, String(wideView.chosen));
  };
  new CameraInput({
    canvas: pipeline.canvas,
    rig,
    zoom: zoomBy,
    // With furniture in hand a mouse still turns the view, and a finger moves the furniture.
    isFree: () => (furnish.isOpen || !panelIsOpen()) && !views.landing.going,
    isReeling: () =>
      furnish.isOpen || loop.busy || bossShow?.isReeling === true || hunts?.isReeling === true,
  });
  /** Shown while the view stands at an angle of its own. A phone has a button of its own for it. */
  const straightPrompt = document.createElement('button');
  straightPrompt.id = 'straighten';
  straightPrompt.type = 'button';
  straightPrompt.hidden = true;
  straightPrompt.textContent = 'Straighten';
  bindings.onChange(() => {
    straightPrompt.dataset.key = keyName('KeyQ');
  });
  straightPrompt.addEventListener('click', () => {
    straightPrompt.blur();
    rig.straighten();
  });
  document.body.append(straightPrompt);

  character.onRelease = () => {
    if (bossCast) {
      character.rodTip(rodTip);
      line.cast(rodTip, bossCast.x, bossCast.z);
      return;
    }
    if (loop.stage !== 'throwing') return;
    const spot = landingFor(loop.charge);
    character.rodTip(rodTip);
    line.cast(rodTip, spot.x, spot.z, flies() ? flownBy(loop.charge) : undefined);
    if (!flies()) {
      const water = new THREE.Vector3(spot.x, 0, spot.z);
      gearAuras.flourish(ownRodAura.aura, 'cast', rodTip, water, true);
    }
    loop.lineLeft(player.position.x, player.position.z, facing);
  };
  line.onLand = (x, z) => {
    if (bossCast) {
      splashes.burst(x, z, 9, 1.2);
      line.fast = greatHook;
      line.taut = true;
      character.startReel();
      return;
    }
    // A bait on a kite only stops where it hangs.
    if (!line.isFlown) {
      sound.play(isLava(x, z) ? 'sizzle' : 'plunk');
      if (hasDuck()) sound.play('squeak');
      sound.play('bobberLands', { of: bagPanel.view?.bobber ?? '' });
      if (!pint?.lands) {
        ripple(x, z);
        splashes.burst(x, z, 7);
      }
    }
    loop.lineLanded();
  };
  line.onSpout = (x, z) => splashes.burst(x, z, 5, 0.8);
  line.onStowed = () => {
    character.finishFishing();
    if (bossCast) {
      bossCast = undefined;
      line.fast = undefined;
      return;
    }
    loop.lineBack();
    const caught = hooked ?? freed;
    if (!caught) return;
    sound.play('reveal');
    const fresh = landed;
    const { design, variant } = caught;
    if (hooked) {
      holdUp(hooked);
      winding.begin(design.id, settings.lessFlashing);
    }
    const looks = freed ? SEA_ANIMALS.alone : 0;
    hooked = undefined;
    freed = undefined;
    landed = undefined;
    feel.freeze(0.07);
    if (!settings.lessFlashing) feel.shake(1, 0.15);
    markSpecial(design.id, variant);
    if (fresh) callOutOwn(fresh);
    const reveal = (): void => {
      const stamp = fresh && catchStamp(fresh);
      const goals = nextGoals();
      const lines = fresh ? [...catchLines(fresh), ...bagLine(), ...goals] : [];
      const also = fresh ? cameWith(fresh) : [];
      showCard(design, variant, lines, stamp, also);
      const { rarity } = FISH.find(({ id }) => id === design.id) ?? {};
      const isRare = rarity !== 'common' && rarity !== 'uncommon';
      crewSide.remark(isRare ? 'rare' : 'common');
      // Small beside the reveal, and before whatever else there is to hear.
      const { found = [] } = fresh ?? {};
      if (found.length > 0)
        setTimeout(() => sound.play(found.some(isRelic) ? 'relic' : 'part'), 180);
      // The stamp's own landing comes a third of a second in, as its steps do.
      if (stamp) setTimeout(() => stampCard(fresh?.tier), STAMP_LANDS_MS);
      // After the stamp, if there is one, so that both are heard.
      if (goals.length > 0) setTimeout(() => sound.play('questStep'), STAMP_LANDS_MS * 2);
      if (levelDue) markLevel();
      const area = FISH.find((fish) => fish.id === fresh?.fishId)?.area;
      if (fresh?.pageDone && area) markPage(area);
      markEarned();
    };
    // A special fish is seen over the player's head first: on a phone the card covers them.
    // So is the scene that a daft bait makes.
    const alone = Math.max(aloneFor(design.id, variant), fresh?.daft ? DAFT_ALONE : 0, looks);
    if (alone > 0) cardDue = { after: alone, reveal };
    else reveal();
  };

  /** The player's own animals, as others are shown them. */
  const ownPets = (): Pick<PetKeeper, 'pet' | 'pets'> => {
    const won = petShow.pets.filter((one) => one.won);
    const along = won.find((one) => one.along);
    return { pet: along ? petText(along) : '', pets: petsText(won.filter((one) => !one.along)) };
  };
  const toCamera = new THREE.Vector3();
  const perchPoint = new THREE.Vector3();
  /** Where a player's bird sits: at the stern of their own boat, or on their shoulder. */
  const perchOf = (
    who: Character,
    id: string | undefined,
    aboard: string | undefined,
    way: number,
  ): Perch => {
    const stern = id !== undefined && aboard === id ? boats.sternOf(id, perchPoint) : undefined;
    if (stern === undefined) who.shoulderAt(perchPoint);
    const { x, y, z } = perchPoint;
    return { x, y, z, facing: stern ?? way };
  };
  /** The shoulder that the diving bird leaves free. */
  const otherShoulder = (who: Character, facing: number): Perch => {
    const { x, y, z } = who.shoulderAt(perchPoint, -1);
    return { x, y, z, facing };
  };
  /** Where the player's body is, which on a seat is not where they stood. */
  const bodyPoint = new THREE.Vector3();
  const friendTarget = new THREE.Vector3();
  /** Development: every fish in the game data, one after another. */
  const showNextFish = (): void => {
    const design = demoFish(catches++);
    const variant = DEMO_VARIANTS[demoVariant] ?? {};
    holdUp(new FishModel(design, variant, true), Number.POSITIVE_INFINITY);
    showCard(design, variant);
  };
  /** The camera is close in on something: the character being dressed, or a tank. */
  let closeUp = false;
  let lastProgress = 0;
  const lastFoot = new THREE.Vector3(player.position.x, 0, player.position.z);
  let strideLeft = STRIDE / 2;
  /** Seconds the player has been moving with a catch's card up. */
  let movedWithCard = 0;
  /** Which of the sea's waters the boat was last over, to say when it comes to the deep. */
  let waterOver: string | undefined;
  /** Whether the boat was at the edge of the sea when that was last looked at. */
  let wasAtEdge = false;
  let waterChecked = 0;
  // Development: `?light` draws only so many frames a second, for a window that is only looked at now and then.
  const lightGap =
    import.meta.env.DEV && params.has('light') ? 1000 / (Number(params.get('light')) || 12) : 0;
  let drawnAt = 0;
  const weatherFrame = (moved: number) => ({
    delta: moved,
    seconds,
    camera: rig.camera,
    focus: rig.focus,
    pixelsPerMetre: rig.pixelsPerMetre,
    wind: wind.direction.value,
    light: sky.airLight,
    dark: sky.dark,
  });
  pipeline.renderer.setAnimationLoop((frameTime: number) => {
    if (frameTime - drawnAt < lightGap) return;
    drawnAt = frameTime;
    // The time the frame is for, not when its work began: that wanders by some
    // milliseconds, which shows as a stutter in anything moving steadily.
    timer.update(frameTime);
    /** The same moment on the clock `pageSeconds` reads. */
    const frameNow = frameTime / 1000;
    frameAt = frameNow;
    const frameSeconds = Math.max(0, timer.getDelta());
    const delta = Math.min(frameSeconds, 0.1);
    // A picture that holds still is drawn again as it stood, and nothing else is done.
    if (photo.frame(delta)) {
      keys.endFrame();
      return;
    }
    seconds = timer.getElapsed();
    /** Seconds what is drawn moves this frame: none while a moment holds still. */
    const drawnDelta = feel.update(seconds, delta);
    lookOut(delta);

    if (baitGone && loop.stage === 'idle') {
      say(`Out of ${baitGone}. Your hook is bare.`);
      baitGone = undefined;
    }

    if (keys.wasPressed('KeyQ')) rig.straighten();

    rig.forward(forward);
    rig.rightward(right);
    move.set(0, 0, 0);
    if (keys.isHeld('KeyW')) move.add(forward);
    if (keys.isHeld('KeyS')) move.sub(forward);
    if (keys.isHeld('KeyD')) move.add(right);
    if (keys.isHeld('KeyA')) move.sub(right);
    move.addScaledVector(right, touch.move.x).addScaledVector(forward, touch.move.y);
    const dressing = lookMaker.isOpen;
    // While the camera is away over a new place the player stands and waits.
    const panelOpen = panelIsOpen() || views.landing.going;
    // A screen opened over the island puts the last catch's card away.
    if (panelOpen && !photo.isOpen && (shown || held || cardDue)) hideCard();
    topBar.setLook('bag', { open: bagPanel.isOpen });
    topBar.setLook('book', { open: bookPanel.isOpen });
    topBar.setLook('quests', { open: questPanel.isOpen });
    topBar.setLook('chart', { open: chartPanel.isOpen });
    topBar.setLook('chat', { open: chatPanel.isOpen });
    topBar.setLook('people', { open: social.people.isOpen || social.guild.panel.isOpen });
    topBar.setLook('emotes', { open: social.emotes.isOpen });
    topBar.setLook('settings', { open: settingsPanel.isOpen });
    if (panelOpen) move.set(0, 0, 0);
    if (glass.on) {
      if (move.length() > 1) move.normalize();
      glass.turn(move.x, move.z, delta);
      move.set(0, 0, 0);
    }
    // At the helm the same keys and stick are the boat's own: ahead, slower, left and right.
    const helm = stickSteer(panelOpen ? { x: 0, y: 0 } : touch.move);
    if (!panelOpen) {
      if (keys.isHeld('KeyW')) helm.ahead += 1;
      if (keys.isHeld('KeyS')) helm.ahead -= 1;
      if (keys.isHeld('KeyD')) helm.turn += 1;
      if (keys.isHeld('KeyA')) helm.turn -= 1;
      helm.ahead = Math.max(-1, Math.min(1, helm.ahead));
      helm.turn = Math.max(-1, Math.min(1, helm.turn));
    }
    if (crew.atHelm && !toldHelm && !playtest?.isOn) {
      toldHelm = true;
      say(
        touch.visible
          ? 'Stick up: faster. Down: slower. Sideways: turn.'
          : 'W: faster. S: slower. A and D: turn.',
        HELM_NOTE_SECONDS,
      );
      helmTip = noteElement.textContent;
    }
    // Once they steer they have it, and on a phone it lies over the boat.
    if (helmTip && crew.atHelm && (helm.ahead !== 0 || helm.turn !== 0)) {
      if (noteElement.textContent === helmTip) noteUntil = Math.min(noteUntil, seconds + 1);
      helmTip = null;
    }
    // Keys push fully; the stick can push part of the way, for a slower walk.
    // Shift goes softly on the keys, as half a push does on the stick.
    const shiftHeld = keys.isHeld('ShiftLeft') || keys.isHeld('ShiftRight');
    const push = Math.min(1, move.length()) * (shiftHeld && !crew.aboard ? SOFTLY : 1);
    // Walking or sailing off puts a catch's card away. A brush of the stick does not.
    movedWithCard = card.visible && push > 0 ? movedWithCard + delta : 0;
    if (movedWithCard >= CARD_CLOSES_AFTER) closeCard();
    // With the bird out over the water, what would walk them turns them.
    const steersBird =
      birds.isAiming && move.length() > 0.25 ? { x: move.x, z: move.z } : undefined;
    if (birds.isAiming) move.set(0, 0, 0);
    const wantsToMove = push > 0 && !birds.isAiming;

    // --- Casting and reeling ---
    const down = !panelOpen && (keys.isHeld('Space') || actionPointers.size > 0);
    // Down and up again within one frame.
    const tapped = !panelOpen && !down && keys.wasPressed('Space');
    const reeling =
      loop.stage === 'hooking' ||
      loop.stage === 'fighting' ||
      bossShow?.isReeling === true ||
      hunts?.isReeling === true;
    // In a song each press counts by itself, so whoever reels by taps has it told apart in there.
    const sings = bossShow?.isSinging === true;
    const strikes = { tapped: tapped || actionStruck, tapsOnly: settings.reeling === 'toggle' };
    actionStruck = false;
    const actionHeld = reelInput.update(down, tapped, reeling, sings ? 'hold' : settings.reeling);
    // Nobody casts from a moving deck: the room would refuse it.
    const rocking =
      crew.aboard !== undefined && loop.stage === 'idle' && boats.underWay(crew.aboard.ownerId);
    // In an aquarium hall, or down at the altar.
    const inHall = isIndoors(player.position.z);
    const indoors = floorAt(player.position);
    /** A room of an inside, which is on the sea's own map and is walked and fished by it. */
    if (glass.on) {
      const { x, z, reach } = SPYGLASS;
      const away = Math.hypot(player.position.x - x, player.position.z - z);
      if (panelOpen || away > reach + 0.5) glass.close();
    }
    // Whoever looks through the glass sees what is out of doors.
    const inRoom = glass.on ? undefined : insides?.at(player.position);
    const within = inHall || inRoom !== undefined;
    if (within !== withinShown || inRoom?.room.id !== roomShown) {
      withinShown = within;
      roomShown = inRoom?.room.id;
      showIndoors(inHall || inRoom !== undefined);
    } else if (inRoom && insides) sky.room = insides.lightOf(inRoom);
    if (bossShow?.isFighting && !loop.busy) {
      // Where it is up, every line is thrown at it.
      if (loop.stage !== 'idle' && loop.stage !== 'returning') loop.walk();
      if ((actionHeld || tapped) && !actionWasHeld && character.action === 'free') bossShow.press();
    } else if (birds.isAiming || birds.isOut) {
      // The next press of anything calls the bird up, and none is a cast.
    } else if (lineShow?.chase?.isOn) {
      if (!actionWasHeld && (actionHeld || tapped)) say(LONG_WAY_DOWN.chase?.words.line ?? '');
    } else if (
      harbour?.carries(crew.aboard?.ownerId) ||
      longwhile?.carries(crew.aboard?.ownerId) ||
      castle?.carries(crew.aboard?.ownerId)
    ) {
      if (!actionWasHeld && (actionHeld || tapped)) say('Not from up here. Get off first.');
    } else if (playtest?.isOn || placeTest?.isOn || glides.isRiding) {
      // Every press is for the line, or for holding on: the test sees to it.
    } else if (glass.on) {
      if (!actionWasHeld && (actionHeld || tapped)) glass.close();
    } else if (inHall && !actionWasHeld && (actionHeld || tapped)) {
      say('There is nothing to cast into in here.');
    } else if (hunts?.isReeling) {
      // A line on a great fish is all there is to the button.
    } else if (rocking && opening.isOn && card.visible) {
      // The first fish is put away, and no cast follows it: he rows on.
      if (!actionWasHeld && (actionHeld || tapped)) hideCard();
    } else if (rocking && !actionWasHeld && (actionHeld || tapped)) {
      say('Wait for the boat to stop before you cast.');
    } else if (
      (actionHeld || tapped) &&
      !actionWasHeld &&
      loop.stage === 'idle' &&
      character.action === 'free' &&
      hunts?.press()
    ) {
      // Where a great fish can be held, the line is thrown at it.
      pressWasGreat = true;
    } else if (loop.stage === 'idle' && character.action === 'reeling' && !actionWasHeld) {
      // A line that was on a great fish is still coming in: no cast can leave the rod yet.
      pressWasGreat = actionHeld;
    } else if (actionHeld && !actionWasHeld) {
      const { x, z } = player.position;
      if (loop.stage === 'idle' && skyglass?.near) skyglass.shadows.begin(x, z, facing);
      loop.press();
    } else if (!actionHeld && actionWasHeld) {
      if (!pressWasGreat) loop.release();
      pressWasGreat = false;
    } else if (!actionHeld && tapped && !reeling) {
      loop.press();
      loop.release();
    }
    const birdHeld = !panelOpen && keys.isHeld('KeyB') && !shiftHeld;
    const pressedNow =
      ((actionHeld || tapped) && !actionWasHeld) || (!panelOpen && keys.wasPressed('KeyB'));
    actionWasHeld = actionHeld;
    // Walking away calls a cast off and brings the line in, but not with a fish on.
    if (wantsToMove && (!pint?.isIn || pint.steers)) {
      loop.walk();
      // On their feet at once; the room says so to the others.
      if (!loop.busy) character.act(undefined);
    }
    loop.update(delta);
    // The reel clicks quickly while the fish is in the bar and line comes in, slowly while it pulls.
    let reelSound: ReelSound = 'off';
    const progress = loop.reel?.state.progress;
    if (loop.stage === 'fighting' && progress !== undefined) {
      reelSound = progress >= lastProgress ? 'fast' : 'slow';
    }
    lastProgress = progress ?? 0;
    const onBoss = bossShow?.picture() ?? hunts?.line.picture();
    // A song is heard by its notes.
    if (onBoss) reelSound = onBoss.song ? 'off' : onBoss.inside ? 'fast' : 'slow';
    sound.reel(reelSound);
    // The next rod the player owns.
    if (import.meta.env.DEV && keys.wasPressed('Backquote')) {
      readoutWanted = overlayElement.hidden === true;
      showReadout();
    }
    if (keys.wasPressed('KeyR')) {
      const owned = bagPanel.view?.rods ?? [];
      const next = owned[(owned.indexOf(loop.rodId ?? '') + 1) % owned.length];
      if (next) loop.equip(next);
    }
    if (keys.wasPressed('Slash') && !dressing && !bagPanel.isOpen && island) chatPanel.show();
    const shifted = keys.isHeld('ShiftLeft') || keys.isHeld('ShiftRight');
    if (keys.wasPressed('KeyF') && !shifted && !dressing && island) social.togglePeople();
    if (keys.wasPressed('KeyG') && !shifted) social.emotes.toggle();
    if (keys.wasPressed('Escape')) social.escape();
    /** The number keys are the tray's while it is open. */
    const pickedEmote = social.emotes.isOpen;
    if (pickedEmote) {
      for (let i = 0; i < 9; i++) if (keys.wasPressed(`Digit${i + 1}`)) social.emotes.pick(i);
    }
    // The arrow keys turn the view and bring it nearer, unless they walk.
    if (!panelOpen && !menu.visible) {
      const turns = (keys.isHeld('ArrowRight') ? 1 : 0) - (keys.isHeld('ArrowLeft') ? 1 : 0);
      if (turns !== 0 && !rig.isTurning) rig.turn(turns);
      const nearer = (keys.wasPressed('ArrowUp') ? 1 : 0) - (keys.wasPressed('ArrowDown') ? 1 : 0);
      if (nearer !== 0) zoomBy(nearer);
    }
    if (keys.wasPressed('KeyP') && !shifted && !panelOpen) photo.open();
    if (keys.wasPressed('KeyJ') && !dressing && island) toggleBook();
    if (keys.wasPressed('KeyZ') && !dressing && island) toggleQuests();
    if (keys.wasPressed('KeyM') && !dressing) toggleChart();
    if (keys.wasPressed('KeyI') && !dressing) {
      if (bagPanel.isOpen) bagPanel.close();
      else if (island) openBag('bag');
    }
    if (loop.habitat !== habitatShown) {
      habitatShown = loop.habitat;
      lastWater = loop.habitat ?? lastWater;
      showInfo();
    }
    if (!noteElement.hidden && seconds > noteUntil) noteElement.hidden = true;
    if (soldDue.length > 0 && noteElement.hidden && seconds > soldFrom) {
      say(soldDue.shift() ?? '', HELM_NOTE_SECONDS);
    }

    // The mark on the water where the cast will land.
    if (loop.stage === 'charging' && flies()) {
      // A bait on a kite has its shadow on the cloud instead.
      aim.hide();
    } else if (loop.stage === 'charging') {
      // On the flats the player turns with the shadow they mean, a little ahead of it.
      const { x, z } = player.position;
      const way = skyglass?.near ? skyglass.shadows.wayTo(x, z) : small?.letterWay(x, z, facing);
      if (way !== undefined) {
        const turn = Math.atan2(Math.sin(way - facing), Math.cos(way - facing));
        facing += turn * Math.min(1, delta * AIM_TURNS);
        player.rotation.y = facing;
      }
      const spot = landingFor(loop.charge);
      if (seconds - aimChecked >= AIM_CHECK_EVERY) {
        aimChecked = seconds;
        aimGround = groundAt(spot.x, spot.z);
        const burns = wouldBurn(loop.charge) ?? refusedThere(loop.charge);
        // Said while there is still time to aim elsewhere, and so before anything is wasted.
        if (burns && noteElement.hidden) say(burns);
        aimOpen =
          isOpenWater(spot.x, spot.z) && burns === undefined && covered(loop.charge) === undefined;
      }
      // Over ground the mark lies on the ground, so it is not hidden under it.
      const height = aimGround ?? waveHeight(spot.x, spot.z, seconds);
      const says = skyglass?.covers(spot.x, spot.z)
        ? skyglass.shadows.castSays(spot.x, spot.z)
        : aimOpen && passers.beside(spot.x, spot.z, CAST_RULES.flightSeconds)
          ? 'takes'
          : undefined;
      if (says === 'takes' && !toldOfPassers && !skyglass?.near && noteElement.hidden) {
        toldOfPassers = true;
        writeStored(PASSERS_STORE, 'yes');
        say(
          'Fish swim there. Cast beside one, and its kind is likelier to bite.',
          PASSERS_NOTE_SECONDS,
        );
      }
      const level = says ? Math.max(height, FLATS.water) : height;
      aim.show(spot.x, level + 0.06, spot.z, aimOpen, says);
    } else {
      aim.hide();
      aimChecked = Number.NEGATIVE_INFINITY;
    }

    // The bobber shows what the fish is doing: a nibble, the bite, the fight.
    const reel = loop.reel;
    let pull = { sink: 0, side: 0 };
    if (reel) pull = fightPull(reel.fish, reel.inTheAir);
    else if ((loop.stage === 'bite' || loop.stage === 'hooking') && loop.tell) {
      pull = bitePull(loop.tell.motion, seconds - biteAt);
    } else if (loop.stage === 'waiting') pull = nibblePull(seconds - nibbleAt);
    line.taut = loop.busy;
    // It is dragged across the screen, the way the fish moves along the bar.
    line.sink += (pull.sink - line.sink) * Math.min(1, delta * 24);
    line.drag.x += (right.x * pull.side - line.drag.x) * Math.min(1, delta * 14);
    line.drag.y += (right.z * pull.side - line.drag.y) * Math.min(1, delta * 14);
    while ((ringsDue[0] ?? Number.POSITIVE_INFINITY) <= seconds) {
      ringsDue.shift();
      if (line.state === 'floating') ripple(line.bobberPosition.x, line.bobberPosition.z);
    }
    // A leaping fish throws water where it leaves and more where it comes down.
    const leaping = reel?.inTheAir === true;
    if (leaping !== wasLeaping && line.state === 'floating') {
      const { x, z } = line.bobberPosition;
      splashes.burst(x, z, leaping ? 12 : 22, leaping ? 1.4 : 1.8);
      ripple(x, z);
      sound.playAt(isLava(x, z) ? 'gulp' : 'plunk', x, z);
      if (reel) lastFish = reel.fish;
    }
    wasLeaping = leaping;
    if (leaping && line.state === 'floating') ribbons.trail('leap', line.bobberPosition, LEAP);
    // A fish that moves fast breaks the surface.
    if (reel && !leaping && line.state === 'floating') {
      const speed = Math.abs(reel.fish - lastFish) / Math.max(delta, 0.001);
      if (seconds >= nextThrash) {
        ripple(line.bobberPosition.x, line.bobberPosition.z);
        if (speed > 0.5) splashes.burst(line.bobberPosition.x, line.bobberPosition.z, 4, 0.7);
        nextThrash = seconds + (speed > 0.5 ? 0.3 : 0.7);
      }
      lastFish = reel.fish;
    }
    // The rod bends with a fish on, and more while the fish is out of the bar.
    const bendTo = onBoss
      ? BEND_STRAINED
      : reel
        ? reel.state.inside
          ? BEND_HELD
          : BEND_STRAINED
        : loop.busy
          ? BEND_HELD
          : 0;
    rodBend += (bendTo - rodBend) * Math.min(1, delta * 10);
    character.setRodBend(Math.round(rodBend * 100) / 100);
    // A rod may be another by night, in every hand.
    // And in another season, or while its own weather lasts.
    const skyHere = placeSky(SEA, player.position.x, player.position.z, {
      ...{ hour: sky.hour, weather: weatherSeen(), shift: longwhile?.shift ?? 0 },
    });
    const skyForRods = {
      time: timeOfDay(sky.hour),
      season: skyHere.season ?? seasonSeen(),
      weather: skyHere.weather ?? weatherSeen(),
    };
    character.setSky(skyForRods);
    others.setSky(skyForRods);

    // The cast meter, the mark at the bite and the reel bar.
    if (loop.stage === 'bite') {
      // The mark stands over where the bobber went under.
      const box = pipeline.canvas.getBoundingClientRect();
      markPoint.copy(line.bobberPosition);
      const over = poolLevel(markPoint.x, markPoint.z);
      markPoint.y = line.isFlown ? line.bobberPosition.y + 0.7 : (over ?? 0) + MARK_HEIGHT;
      markPoint.project(rig.camera);
      hud.showHookNow(
        loop.sinceStage,
        box.left + (markPoint.x * 0.5 + 0.5) * box.width,
        box.top + (0.5 - markPoint.y * 0.5) * box.height,
        over !== undefined && isLava(line.bobberPosition.x, line.bobberPosition.z),
        loop.told,
      );
    } else if (birds.shine) {
      const { x, y, z, since } = birds.shine;
      const box = pipeline.canvas.getBoundingClientRect();
      markPoint.set(x, y, z).project(rig.camera);
      hud.showHookNow(
        since,
        box.left + (markPoint.x * 0.5 + 0.5) * box.width,
        box.top + (0.5 - markPoint.y * 0.5) * box.height,
      );
    } else {
      hud.hideHookNow();
    }
    const edgeHere = loop.stage === 'charging' ? sinksAt() : undefined;
    // A line for something great is let down past marks as well.
    const lowered = bossShow?.still.lowering.gauge ?? hunts?.lowering.gauge;
    if (lowered) {
      if (lowered.mark !== deepMark) sound.play('markPasses', { size: 1 + lowered.mark * 0.35 });
      deepMark = lowered.mark;
      hud.showDeep(lowered);
    } else if (edgeHere && deepCast) {
      const gauge = deepCast.gauge(edgeHere.lip, loop.charge);
      if (gauge.mark !== deepMark) sound.play('markPasses', { size: 1 + gauge.mark * 0.35 });
      deepMark = gauge.mark;
      hud.showDeep(gauge);
    } else if (loop.stage === 'charging' && kite && flies()) {
      const out = loop.charge;
      hud.showKite(out, kite.band(out), KITE_BANDS);
      character.rodTip(rodTip);
      const { x, z } = player.position;
      const spot = kite.spot(x, z, facing);
      if (kite.isOver(x, z, facing)) line.raise(rodTip, spot.x, spot.z, flownBy(out));
    } else if (loop.stage === 'charging') hud.showCharge(loop.charge, CAST_RULES.perfect);
    else if (reel) {
      hud.showReel(
        {
          bar: reel.state.bar,
          barWidth: widthOf(reel.state, reel.setup),
          ...(reel.state.bitten > 0 && { whole: reel.setup.barWidth }),
          fish: reel.fish,
          progress: reel.state.progress,
          inside: reel.state.inside,
          inTheAir: reel.inTheAir,
          held: reel.held,
          ...(reel.setup.frost && {
            frost: reel.state.frost,
            frostIsLight: RODS.find(({ id }) => id === loop.rodId)?.gives?.frost?.of === 'light',
          }),
          ...abilityMarks(reel),
          fight:
            reel.sign &&
            fightPicture(reel.sign, reel.fish, reel.state, reel.setup, settings.lessFlashing),
          struck:
            reel.struckAt !== undefined &&
            reel.state.step - reel.struckAt <
              (settings.lessFlashing ? STRUCK_SHOWN_LONG : STRUCK_SHOWN) *
                reel.setup.stepsPerSecond,
        },
        seconds,
      );
      const told = reel.sign && fightWords(reel.sign, reel.state, reel.setup);
      const isCalm = calmOf(reel.state, reel.setup) > 0;
      hud.say(reel.state.bitten > 0 ? BITTEN : (told ?? (isCalm ? SETTLED : undefined)), seconds);
    } else hud.hide();

    if (notice && seconds > noticeUntil) {
      notice = '';
      showInfo();
    }

    // --- The Dawdler and Raftmarket ---
    // They go on first, and take along the lines of whoever they carry.
    if (dawdler) {
      if (island) dawdler.hear(island.dawdler, frameNow);
      dawdler.walk(frameNow);
    }
    const carriedBy = crew.aboard && boats.carrierOf(crew.aboard.ownerId);
    if (raft) {
      if (island) raft.hear(island.raft, island.raftLeft, frameNow);
      raft.walk(frameNow, seconds, player.position, carriedBy?.id === raft.id);
    }
    if (swallow) {
      if (island) swallow.hear(island.swallow, frameNow);
      swallow.walk(frameNow);
    }
    if (drift) {
      if (island) drift.hear(island.drift, frameNow, island.paused);
      drift.walk(frameNow, player.position);
    }
    daylight?.walk(
      delta,
      seconds,
      sky.hour,
      (id) => id === crew.aboard?.ownerId || others.aboard(id) > 0,
    );
    for (const one of [...carriers, ...(daylight?.beasts ?? [])]) {
      const takeAlong = (x: number, z: number) => carriedOn(one.was, one.at, { x, z });
      if (carriedBy?.id === one.id) line.carry(takeAlong);
      others.carryLines((ownerId) => boats.carrierOf(ownerId)?.id === one.id, takeAlong);
    }

    if (lineShow?.chase?.isOn) {
      // What would walk them about the raft leans it.
      lineShow.chase.push(panelOpen ? 0 : move.x * right.x + move.z * right.z);
      move.set(0, 0, 0);
    }
    lineShow?.walk(delta, performance.now() / 1000, crew.aboard?.ownerId);
    const looksFrom = lineShow?.looksFrom;
    if ((looksFrom === undefined) !== (lookedFrom === undefined)) {
      const back = lookedFrom;
      lookedFrom = looksFrom === undefined ? undefined : rig.yawAngle;
      rig.face(looksFrom ?? back ?? rig.yawAngle);
    }
    harbour?.walk(crew.aboard?.ownerId);
    longwhile?.walk(crew.aboard?.ownerId);
    castle?.walk();
    for (const one of lineShow?.backs ?? []) {
      if (!one.told) continue;
      if (carriedBy?.id === one.id) line.carry(one.takes);
      others.carryLines((ownerId) => ownerId === one.id, one.takes);
    }
    small?.lode.slide(delta, line, loop.stage === 'waiting', (move) => others.slideLines(move));

    // --- Walking ---
    /** A line on something great keeps their feet where they are. */
    const isTied = bossShow?.isHeld || hunts?.isHeld;
    let moved = 0;
    if (playtest) Object.assign(playtest.push, { x: move.x, z: move.z });
    if (bossShow) Object.assign(bossShow.ray.push, { x: move.x, z: move.z });
    const glided = glides.walk(delta);
    const tested =
      glided === undefined
        ? placeTest?.walk(delta, move, actionHeld || tapped)
        : { moved: 0, facing: glided };
    if (tested) {
      moved = tested.moved;
      facing = tested.facing;
      player.rotation.y = facing;
    } else if (pint?.isIn) {
      // Nobody walks about in a bath: what would move them moves her, or her light.
    } else if (punts?.steers) {
      // Nor does whoever has the pole of a punt.
    } else if (crew.aboard) {
      // Behind the Weatherback the wheel answers with a line out.
      const hands = bossShow?.ray.steers || (character.action === 'free' && !isTied);
      const free =
        wantsToMove &&
        !lineShow?.chase?.isOn &&
        hands &&
        !hop.going &&
        !lockShow?.holds(crew.aboard.ownerId);
      moved = crew.step(
        delta,
        free
          ? { x: (move.x / move.length()) * push, z: (move.z / move.length()) * push }
          : undefined,
        TURN_RATE,
        free ? helm : undefined,
      );
    } else if (wantsToMove && character.action === 'free' && !hop.going && !isTied) {
      move.normalize();
      const stride = WALK_SPEED * push * delta;
      const fromX = player.position.x;
      const fromZ = player.position.z;
      const toX = fromX + move.x * stride;
      const toZ = fromZ + move.z * stride;
      const floorPlan = inHall ? indoors?.walk : walkNow();
      const walked = floorPlan?.step(fromX, fromZ, toX, toZ) ?? { x: toX, z: toZ };
      // On the lake there may be less floor than there was.
      const to = inHall ? walked : (bossShow?.hart.steps({ x: fromX, z: fromZ }, walked) ?? walked);
      player.position.x = to.x;
      player.position.z = to.z;
      // Legs move as far as the player really went, so they stop against a wall.
      moved = Math.hypot(to.x - fromX, to.z - fromZ);
      const wanted = Math.atan2(move.x, move.z);
      const turn = Math.atan2(Math.sin(wanted - facing), Math.cos(wanted - facing));
      facing += turn * Math.min(1, delta * TURN_RATE);
      player.rotation.y = facing;
      // An open door is gone through by walking into it.
      if (inRoom && moved > 0 && !loop.busy && !panelOpen) insides?.walk(player.position, seconds);
    }
    // One of the great beasts goes on, whoever stands before it: they are shoved gently aside.
    const aside =
      crew.aboard || hop.going || inHall
        ? undefined
        : daylight?.keepOut(player.position.x, player.position.z);
    if (aside) {
      const { x, z } = player.position;
      const to = walkNow()?.step(x, z, aside.x, aside.z) ?? aside;
      player.position.x = to.x;
      player.position.z = to.z;
    }
    // Feet follow the ground, quickly but not in one jump. Over open water
    // there is no ground, and the character keeps the height it had.
    // The room hears where the player is a few times a second while it changes.
    const steered = wantsToMove ? push / Math.max(move.length(), 0.001) : 0;
    pint?.walk({
      seconds,
      delta,
      aboard: crew.aboard?.ownerId,
      player: player.position,
      push: { x: move.x * steered, z: move.z * steered },
      isFishing: loop.stage !== 'idle' && loop.stage !== 'returning',
      isBusy: loop.busy,
    });
    punts?.walk({
      ...{ seconds, delta, dark: sky.dark, aboard: crew.aboard?.ownerId, isBusy: loop.busy },
      push: { x: move.x * steered, z: move.z * steered },
      isThere: inRoom?.room.id === PUNTS.room,
    });
    if (pint && deepShown !== pint.layer?.id) {
      deepShown = pint.layer?.id;
      if (!deepShown) showIndoors(within);
      showDeep();
    }
    lockShow?.update(performance.now() / 1000, player.position);
    harbour?.update(delta, seconds, player.position);
    longwhile?.update(delta, sky.hour, player.position);
    hearth?.update(delta, player.position);
    glowering?.update(delta, seconds, player.position, rig.yawAngle);
    castle?.update(player.position);
    heart?.update(seconds, player.position);
    turnSeasons(longwhile?.shift ?? 0, delta);
    seasonPaint.update(player.position);
    lineShow?.update(seconds, performance.now() / 1000, player.position, topBar.bottom + 6);
    // The way in is looked at, not worked: what is of no use yet comes with the shore.
    document.body.classList.toggle('rowed-in', opening.isOn);
    document.body.classList.toggle('rowed-dark', opening.isOn && fade.classList.contains('dark'));
    if (opening.isOn || opening.root.visible) {
      opening.update({
        delta,
        seconds,
        isAboard: opening.carries(crew.aboard?.ownerId) && !fade.classList.contains('dark'),
        step: guideAt,
        stage: loop.stage,
        hasFish: Boolean(shown || held || cardDue || landed || card.visible),
        isHeld: panelIsOpen(),
      });
      if (opening.isWide !== openingWide) {
        openingWide = opening.isWide;
        views.held = openingWide ? true : undefined;
      }
    }
    // In the lift it lies where the tub has it.
    const ownId = crew.aboard?.ownerId === link.id ? link.id : undefined;
    const lifted = ownId && lockShow?.heldAt(ownId, performance.now() / 1000);
    boats.update(delta, seconds, frameNow, lifted ? { id: ownId, at: lifted } : crew.own);
    if (crew.aboard) {
      const { ownerId, x, z } = crew.aboard;
      const way = boats.deckAt(ownerId, x, z, crew.aboard.facing, player.position);
      if (way !== undefined) facing = way;
      player.rotation.y = facing;
      const { boat } = boats.of(ownerId) ?? {};
      if (boat) {
        // High up on one of the great beasts, the picture goes up with them.
        const isHigh =
          daylight?.under(ownerId) ||
          lineShow?.carries(ownerId) ||
          harbour?.carries(ownerId) ||
          longwhile?.carries(ownerId) ||
          castle?.carries(ownerId) ||
          punts?.carries(ownerId) ||
          lockShow?.holds(ownerId);
        const deck = isHigh ? player.position.y : boats.deckOver(boat, x, z);
        deckFocus += (deck - deckFocus) * Math.min(1, delta * FOOTING_RATE);
      }
    } else if (hop.going) {
      player.position.copy(hopTo);
    }
    hop.apply(player.position, delta);
    // --- The diving bird ---
    const faced = birds.update({
      seconds,
      delta,
      camera: rig.camera,
      perMetre: rig.pixelsPerMetre,
      player: player.position,
      facing,
      perch: perchOf(character, link.id, crew.aboard?.ownerId, facing),
      held: birdHeld,
      pressed: pressedNow,
      steer: steersBird,
      isFree:
        island !== undefined &&
        !panelOpen &&
        !inHall &&
        !rocking &&
        !hop.going &&
        !glass.on &&
        !crew.atHelm &&
        loop.stage === 'idle' &&
        character.action === 'free' &&
        !bossShow?.isFighting &&
        !hunts?.isReeling &&
        !playtest?.isOn &&
        !glides.isRiding &&
        !placeTest?.isOn,
      isStorm: island?.weather === 'storm',
      others: others.keepers.map((one) => ({
        id: one.id,
        plumage: one.plumage,
        perch: perchOf(one.character, one.id, one.aboard, one.character.root.rotation.y),
        visible: one.character.root.visible,
      })),
    });
    petShow.update({
      seconds,
      delta: drawnDelta,
      camera: rig.camera,
      time: timeOfDay(sky.hour),
      keepers: [
        {
          id: link.id ?? '',
          mine: true,
          ...ownPets(),
          at: player.position,
          facing: faced,
          visible: player.visible && !tested,
          aboard: crew.aboard?.ownerId ?? '',
          inside: inHall ? 'hall' : '',
          line:
            loop.stage === 'bite'
              ? 'bite'
              : loop.stage === 'fighting'
                ? 'fight'
                : line.state === 'floating'
                  ? 'out'
                  : 'stowed',
          bobber: line.state === 'floating' ? line.bobberPosition : undefined,
        } satisfies PetKeeper,
        ...others.petKeepers,
      ],
    });
    if (faced !== facing) {
      if (crew.aboard) crew.aboard.facing += faced - facing;
      facing = faced;
      player.rotation.y = faced;
    }
    if (namesDue && !panelOpen && !card.visible) {
      namesDue = false;
      shutPanels();
      birdPanel.open();
    }
    if (crew.aboard && link.available && seconds - moveSentAt >= MOVE_EVERY) {
      crew.report();
      const { ownerId, x, z, facing: way } = crew.aboard;
      const strolled = x !== moveSent.x || z !== moveSent.z || way !== moveSent.facing;
      if (strolled) link.move({ x, z, facing: way, aboard: ownerId });
      Object.assign(moveSent, { x, z, facing: way });
      moveSentAt = seconds;
    }
    const changed =
      player.position.x !== moveSent.x ||
      player.position.z !== moveSent.z ||
      facing !== moveSent.facing;
    // In a test of a place to come they stand, for the room, where they were.
    const ashore = !crew.aboard && !hop.going && !tested;
    if (ashore && changed && link.available && seconds - moveSentAt >= MOVE_EVERY) {
      moveSentAt = seconds;
      moveSent.x = player.position.x;
      moveSent.z = player.position.z;
      moveSent.facing = facing;
      link.move({ ...moveSent });
    }
    const floor = inHall
      ? 0
      : ashore
        ? footing?.heightAt(player.position.x, player.position.y, player.position.z)
        : undefined;
    // Set down somewhere else, perhaps before that place is built: onto whatever is there.
    const top =
      isSetDown && ashore && !inHall && seconds >= topDueAt
        ? footing?.topAt(player.position.x, player.position.z)
        : undefined;
    // Where there is none yet, it is looked for again in a while: the whole height of the world is dear.
    if (isSetDown && seconds >= topDueAt) topDueAt = seconds + TOP_EVERY;
    if (top !== undefined) {
      player.position.y = top;
      isSetDown = false;
    } else if (floor !== undefined) {
      player.position.y += (floor - player.position.y) * Math.min(1, delta * FOOTING_RATE);
    }

    // --- Look ---
    // Development: a new look at random, for stand-ins. Signed-in players change at the wardrobe.
    if (keys.wasPressed('KeyC') && !signedIn && !dressing && !crew.atHelm) {
      look = randomLook(lookRandom);
      character.setLook(look);
      link.setLook(look);
    }
    const { x: standsX, z: standsZ } = player.position;
    const isStill = Math.hypot(standsX - stillness.x, standsZ - stillness.z) < 0.05;
    const before = Math.floor(stillness.seconds);
    if (isStill) stillness.seconds += delta;
    else Object.assign(stillness, { x: standsX, z: standsZ, seconds: 0 });
    if (questLog.countsStill && Math.floor(stillness.seconds) !== before) questsDue = true;
    character.update(drawnDelta, seconds, moved);
    line.update(delta, seconds, character.rodTip(rodTip));
    if (loop.stage === 'throwing' && loop.charge >= WHIPS_FROM) whipFor = WHIP_SECONDS;
    if (whipFor > 0) ribbons.trail('whip', rodTip, WHIP);
    whipFor -= drawnDelta;
    rodSparks.update(drawnDelta, rodEffect, (chosen, out) =>
      character.rodPoint(ROD_SPARKS_FROM + (1 - ROD_SPARKS_FROM) * chosen, out),
    );
    if (line.state === 'floating') {
      bobberSparks.update(drawnDelta, bobberEffect, (chosen, out) =>
        line.aroundBobber(chosen, out),
      );
    }

    // --- Fish ---
    if (import.meta.env.DEV && shifted && keys.wasPressed('KeyF')) showNextFish();
    if (import.meta.env.DEV && shifted && keys.wasPressed('KeyG') && shown) {
      demoVariant = (demoVariant + 1) % DEMO_VARIANTS.length;
      const { design } = shown;
      const variant = DEMO_VARIANTS[demoVariant] ?? {};
      holdUp(new FishModel(design, variant, true), Number.POSITIVE_INFINITY);
      showCard(design, variant);
    }
    const shine = shineAt(seconds);
    if (hooked) {
      hangFrom(hooked, line.bobberPosition, seconds);
      hooked.setShine(shine);
    }
    if (cardDue) {
      cardDue.after -= delta;
      if (cardDue.after <= 0) {
        const { reveal } = cardDue;
        cardDue = undefined;
        reveal();
      }
    }
    // A fish held up for a picture stays up until it is taken.
    if (!photo.isOpen) heldFor -= delta;
    if (held && heldFor <= 0) putAway();
    held?.update(character.bodyAt(bodyPoint), right, seconds, facing);
    winding.update(drawnDelta, held?.model.root.position);
    if (bookPanel.isOpen) bookPanel.animate(seconds, settings.lessFlashing);
    if (shown) {
      shown.setSwim(seconds * 4, 0.03);
      shown.setShine(shine);
      void portraits.capture().then((image) => {
        if (image && card.visible) card.paint(image, seconds);
      });
    }

    // --- Time of day ---
    const hourStep =
      (keys.wasPressed('BracketRight') ? 1 : 0) - (keys.wasPressed('BracketLeft') ? 1 : 0);
    if (island && !bench.running) {
      // The room keeps one clock for everyone, and the keys change it for everyone.
      if (hourStep !== 0) {
        sky.setHour(sky.hour + hourStep);
        link.changeClock({ hour: sky.hour });
      }
      if (shifted && keys.wasPressed('KeyP')) link.changeClock({ paused: !island.paused });
      const fast = keys.isHeld('KeyT');
      if (fast !== fastHeld) {
        fastHeld = fast;
        link.changeClock({ fast });
      }
      // The room writes its hour once a second; between, it runs at the room's speed.
      const now = pageSeconds();
      if (island.hour !== roomHour) {
        roomHour = island.hour;
        roomHourAt = now;
      }
      const overBoat = opening.hour;
      const hoursPerSecond = (island.speed * HOURS_PER_DAY) / DAY_LENGTH_SECONDS;
      // On the way in it is dawn, whatever the hour is ashore.
      const expected =
        overBoat ?? (island.paused ? roomHour : roomHour + (now - roomHourAt) * hoursPerSecond);
      sky.paused = overBoat !== undefined || island.paused;
      sky.speed = island.speed;
      const drift = Math.abs(
        turnBetween((sky.hour / 24) * Math.PI * 2, (expected / 24) * Math.PI * 2),
      );
      if (overBoat !== undefined) sky.setHour(overBoat);
      else if (hourStep === 0 && (drift / (Math.PI * 2)) * 24 > CLOCK_DRIFT) sky.setHour(expected);
    } else if (!bench.running) {
      if (hourStep !== 0) sky.setHour(sky.hour + hourStep);
      if (shifted && keys.wasPressed('KeyP')) sky.paused = !sky.paused;
      sky.speed = keys.isHeld('KeyT') ? FAST_FORWARD : 1;
    }
    // On joining, the weather is simply there; after that it turns slowly.
    // Over some places hangs a sky of their own. It is a look: what the room says holds.
    const overhead = placeSky(SEA, player.position.x, player.position.z, {
      hour: sky.hour,
      weather: weatherSeen(),
      shift: longwhile?.shift ?? 0,
    });
    // While the Weatherback is up, the storm over the Isles is out with it.
    const isStilled = overhead.weather === 'storm' && (bossShow?.ray.stills ?? 0) > 0.5;
    weatherShow.show(
      lookAs.weather ??
        opening.weather ??
        (isStilled ? 'clear' : overhead.weather) ??
        weatherSeen(),
      // A festival has the leaves or the snow of its own season in the air at home: a look alone.
      lookAs.season ?? festival.airAt(player.position) ?? seasonSeen(),
      roomWeather === undefined,
    );
    const holdHere = !inHall && inHold(player.position.x, player.position.z);
    const bellowsHere = !inHall && inBellows(player.position.x, player.position.z);
    const below =
      holdHere ||
      bellowsHere ||
      (inRoom !== undefined && !inRoom.room.openAir) ||
      (!inHall && isBelow(player.position.x, player.position.z));
    bellows?.update({ delta, seconds, hour: sky.hour, player: player.position });
    hold?.update({
      delta,
      seconds,
      hour: sky.hour,
      player: player.position,
      facing,
      lit: holdLit,
      lamps: holdHere
        ? others.all.flatMap(({ id, inside, at, facing: way }) =>
            inside === 'hold' && island?.players.get(id)?.dark === false
              ? [{ x: at.x, y: at.y, z: at.z, facing: way }]
              : [],
          )
        : [],
    });
    sky.weather = below ? WEATHER_LOOKS.clear : weatherShow.look;
    sky.heldHour = below
      ? HOUR_BELOW
      : placeTest?.isOn
        ? 12
        : (bossShow?.hart.skyHour(sky.hour) ??
          works.skyHour(sky.hour, player.position.x, player.position.z, delta));
    if (!inHall) weatherShow.group.visible = !below && !placeTest?.isOn && !pint?.layer;
    insides?.update(delta, seconds, player.position);
    cups?.update(seconds, player.position);
    runSides(seconds);
    pastRooms?.update(
      insides?.at(player.position),
      rig.camera,
      seconds,
      delta,
      bell.holds(seconds) && (bell.since(seconds) ?? 0) > 0.5,
    );
    homes?.update(
      rig.camera,
      seconds,
      player.position,
      insides?.at(player.position)?.inside.of === HOMES.place,
    );
    dreams?.update(seconds, player.position, insides?.at(player.position));
    temple?.update({
      delta: drawnDelta,
      seconds,
      player: player.position,
      camera: rig.camera,
      room: insides?.at(player.position)?.room.id,
    });
    bill?.update({
      seconds,
      player: player.position,
      facing,
      room: insides?.at(player.position)?.room.id,
    });
    caves?.update({
      seconds,
      placed: insides?.at(player.position),
      bobbers: [
        ...(line.state === 'floating'
          ? [{ x: line.bobberPosition.x, z: line.bobberPosition.z, own: true as const }]
          : []),
        ...others.floating().map((one) => ({
          ...one,
          colour: island?.players.get(one.id)?.lent ?? '',
        })),
      ],
      hooks: island?.hooks ?? 0,
      hour: sky.hour,
      delta,
      player: { ...player.position, facing },
      others: others.all.flatMap(({ at: { x, y, z }, facing: way }) =>
        insides?.at({ x, z }) === insides?.at(player.position) ? [{ x, y, z, facing: way }] : [],
      ),
    });
    // The hill has become a boat under the player's feet, or a hill again.
    const set =
      caves && !crew.aboard && !inHall
        ? caves.turtle.flipped(player.position, (x, z) => walkNow()?.fits(x, z) ?? true)
        : undefined;
    if (set) {
      player.position.x = set.x;
      player.position.z = set.z;
      isSetDown = true;
    }
    hourThings?.update(sky.hour, glass.focus ?? player.position);
    glass.far = questLog.isDone(LONG_BEAM_QUEST);
    longBeam?.update(glass.focus ?? player.position, {
      lit: glass.far && (sky.hour >= 18 || sky.hour < 5),
      hour: sky.hour,
      delta,
    });
    market?.update(glass.focus ?? player.position);
    asks?.update(seconds, player.position);
    character.setPole(lampShow?.carries === true);
    lampShow?.update(
      seconds,
      island?.lamps ?? 0,
      player.position,
      glass.focus ?? player.position,
      lampShow.carries ? character.poleTip(flameTip) : undefined,
    );
    // Quarterholm's four are where they lie (`quarterholm/seasons.ts`); the wash goes by where the player is.
    sky.season = washAt(SEASON_LOOKS, weatherShow.season, player.position.x, player.position.z);
    sky.flash = weatherShow.flash;
    if ((weatherShow.look.rainbow > 0 && !inHall && !below) !== rainbowSeen) {
      rainbowSeen = !rainbowSeen;
      pipeline.setEffects(pipeline.glow, rainbowSeen || QUALITY[quality].lightShafts);
    }
    const fenPlace = inHall ? undefined : fen?.look(sky.hour, player.position.x, player.position.z);
    if (fenPlace && bossShow) fenPlace.look = bossShow.tintFen(fenPlace.look);
    const emberPlace = inHall
      ? undefined
      : calderaPlace(sky.hour, player.position.x, player.position.z);
    const deepLook = holdHere ? hold?.look : bellowsHere ? bellows?.look : undefined;
    const belowLook = deepLook ?? LOOK_BELOW;
    const frostPlace =
      inHall || !frost
        ? undefined
        : reachPlace(
            bossShow?.hart.skyHour(sky.hour) ?? sky.hour,
            player.position.x,
            player.position.z,
            frost.whiteness,
            frost.light,
          );
    if (frostPlace && bossShow) frostPlace.look = bossShow.tintReach(frostPlace.look);
    const { x: hereX, z: hereZ } = player.position;
    const leafPlace =
      inHall || !swelter
        ? undefined
        : swelterPlace(sky.hour, hereX, hereZ, swelter.wetAt(hereX, hereZ));
    const dawnPlace =
      inHall || !daylight
        ? undefined
        : daylightPlace(sky.hour, hereX, hereZ, daylight.past(hereX, hereZ));
    const stormPlace = inHall
      ? undefined
      : crownPlace(sky.hour, hereX, hereZ, bossShow?.ray.stills);
    const choirAt = inHall ? undefined : choirPlace(sky.hour, hereX, hereZ);
    const soundPlace = inHall ? undefined : deepPlace(sky.hour, hereX, hereZ);
    const lashPlace = inHall
      ? undefined
      : lashingsPlace(sky.hour, player.position.x, player.position.z);
    // Up a mast one has the light of the island below, and is above its mist.
    const over = inRoom?.room.lightOf && placeNamed(SEA, inRoom.room.lightOf);
    const overPlace = over ? smallPlace(sky.hour, over.x, over.z) : undefined;
    const nearPlace = overPlace
      ? { ...overPlace, look: { ...overPlace.look, mist: 0 } }
      : inHall
        ? undefined
        : smallPlace(sky.hour, hereX, hereZ);
    sky.place = below
      ? { look: belowLook, share: 1 }
      : (emberPlace ??
        frostPlace ??
        leafPlace ??
        dawnPlace ??
        stormPlace ??
        choirAt ??
        soundPlace ??
        lashPlace ??
        nearPlace ??
        fenPlace);
    // The water below is as dark and still as the Fen's.
    water.setPlace(
      emberPlace
        ? CALDERA_WATER
        : frostPlace && !below
          ? REACH_WATER
          : leafPlace && !below
            ? SWELTER_WATER
            : dawnPlace && !below
              ? DAYLIGHT_WATER
              : stormPlace && !below
                ? stormPlace.water
                : choirAt && !below
                  ? CHOIR_WATER
                  : soundPlace && !below
                    ? DEEP_WATER
                    : lashPlace && !below
                      ? LASHINGS_WATER
                      : nearPlace && !below
                        ? nearPlace.water
                        : FEN_WATER,
      sky.place?.share ?? 0,
    );
    const [green] = FEN_WATER.pools;
    bank?.update(
      seconds,
      delta,
      player.position,
      fenLookAt(sky.hour).mistColor,
      sky.airLight,
      crew.aboard !== undefined && boats.letIn(crew.aboard.ownerId),
    );
    pipeline.mistClear.value.set(green.x, green.z, green.radius + 0.5);
    fen?.update(
      rig.camera,
      seconds,
      delta,
      fenPlace && {
        ...fenPlace,
        rain: weatherShow.look.rain,
        ruffle: weatherShow.look.wind,
      },
      { since: bell.since(seconds), holds: bell.holds(seconds), state: bell.at(seconds) },
      sky.hour,
    );
    isles?.update({
      delta,
      seconds,
      hour: sky.hour,
      player: player.position,
      camera: rig.camera,
      lampLit: island?.beam === true,
      lullaby: island?.lullaby ?? 0,
      sighs: island?.sighs === true,
      dark: sky.dark,
      lines: afloat(),
    });
    frost?.update({
      delta,
      seconds,
      hour: sky.hour,
      dark: sky.dark,
      player: player.position,
      facing,
      free: loop.stage === 'idle' && !crew.aboard && !panelOpen,
      isOut: island !== undefined && !inHall && !below,
      oil: island?.oil ?? 0,
      burns: island?.lantern ?? 0,
      perrin: iceNow(),
      air: {
        camera: rig.camera,
        distance: rig.camera.position.distanceTo(rig.focus),
        pixelsPerMetre: rig.pixelsPerMetre,
        light: sky.airLight,
        wind: wind.direction.value,
        blown: weatherShow.look.wind,
        share: Math.max(0.35, weatherShow.share),
      },
      top: topBar.bottom,
      covered: panelOpen,
      touch: touch.visible,
      taken: bossShow?.hart.warms === true,
    });
    daylight?.update({
      delta,
      seconds,
      hour: sky.hour,
      dark: sky.dark,
      player: player.position,
      aboard: crew.aboard?.ownerId,
      isOut: island !== undefined && !inHall && !below,
    });
    swelter?.update({
      delta,
      seconds,
      hour: sky.hour,
      weather: weatherSeen(),
      dark: sky.dark,
      player: player.position,
      camera: rig.camera,
      isOut: island !== undefined && !inHall && !below,
    });
    city?.update({
      delta,
      hour: sky.hour,
      player: player.position,
      room: inRoom && inRoom.inside.of === CHOIR.place ? inRoom.room.id : undefined,
    });
    dangles?.update({
      seconds,
      dark: sky.dark,
      player: player.position,
      room: inRoom && inRoom.inside.of === DANGLES.place ? inRoom.room.id : undefined,
      isCloudUp: punts?.sea.isUp === true,
    });
    danglesSea?.update(
      seconds,
      sky.dark,
      player.position,
      dangles?.dip ?? 0,
      island !== undefined && !inHall && inRoom === undefined,
    );
    ink?.update({
      seconds,
      delta,
      hour: sky.hour,
      room: inRoom && inRoom.inside.of === GODSDEEP.place ? inRoom.room.id : undefined,
      player: { ...player.position, facing },
      others: others.all.flatMap(({ at: { x, y, z }, facing: way }) =>
        inRoom && insides?.at({ x, z }) === inRoom ? [{ x, y, z, facing: way }] : [],
      ),
      bobber:
        line.state === 'floating'
          ? { x: line.bobberPosition.x, z: line.bobberPosition.z }
          : undefined,
    });
    if (world) {
      comforts.update(seconds, player.position);
      glides.update(player.position.x, player.position.z, seconds);
      together.update(seconds, player.position.x, player.position.z);
      festival.update(seconds);
      firsts.update(seconds);
      unlanded.update({
        seconds,
        player: player.position,
        room: inRoom?.room.id,
        isIdle:
          !inHall &&
          !crew.aboard &&
          !loop.busy &&
          line.state === 'stowed' &&
          !card.visible &&
          !panelIsOpen(),
      });
      late.update({
        delta,
        seconds,
        hour: sky.hour,
        player: player.position,
        area:
          walk?.waterAt(player.position.x, player.position.z)?.area ??
          (inRoom?.inside.of === GODSDEEP.place ? GODSDEEP.place : ''),
        bobber: line.state === 'floating' ? line.bobberPosition : undefined,
        bites: loop.stage === 'bite',
      });
    }
    ledges?.update({
      delta,
      hour: sky.hour,
      room: inRoom && inRoom.inside.of === GODSDEEP.place ? inRoom.room.id : undefined,
      player: player.position,
    });
    whirls.update({ delta, player: player.position, aboard: crew.aboard?.ownerId });
    storm?.update({
      delta,
      seconds,
      hour: sky.hour,
      // It lives on the Weatherback, and is out when that is.
      weather: bossShow?.ray.awake ? 'clear' : weatherSeen(),
      player: player.position,
      isOut: island !== undefined && !inHall && !below,
      calm: settings.lessFlashing,
    });
    jar?.update(seconds, player.position, island !== undefined && !inHall && !below);
    rideShow.update(delta, seconds, player.position, boats.sailing(link.id));
    shelter.update(seconds, player.position);
    const onFoot = island !== undefined && !inHall && !below && !crew.aboard;
    leads.update(delta, seconds, onFoot ? player.position : undefined, facing);
    candle?.update(
      sky.hour,
      player.position,
      boats.hung(),
      crew.aboard && crew.aboard.ownerId === link.id ? boats.of(crew.aboard.ownerId) : undefined,
    );
    small?.update(
      seconds,
      delta,
      sky.hour,
      player.position,
      weatherSeen() === 'fog' && timeOfDay(sky.hour) === 'night',
      festival.clock,
    );
    lashShow?.update({
      delta,
      seconds,
      dark: sky.dark,
      wind: weatherShow.look.wind,
      player: player.position,
      isPaid: questLog.isDone('owing'),
      isOut: island !== undefined && !inHall && !below,
    });
    grabSide.update(seconds, player.position);
    crewSide.update({
      seconds,
      isOut: island !== undefined && !inHall && !below,
      player: player.position,
      own: otherShoulder(character, facing),
      others: others.ridden.map((one) => ({
        id: one.id,
        rider: one.rider,
        shoulder: otherShoulder(one.character, one.character.root.rotation.y),
        visible: one.character.root.visible,
      })),
      weather: island && weatherSeen(),
      isNight: timeOfDay(sky.hour) === 'night',
    });
    if (skyglass) {
      skyglass.update({
        delta,
        seconds,
        hour: sky.hour,
        dark: sky.dark,
        player: player.position,
        magnified: rig.magnified,
        weather: weatherShow.look,
        others: others.ashore(),
        picture: {
          ...pipeline.internal,
          mirrored: pipeline.reflections,
          nearer: pipeline.nearer,
        },
      });
      const mirrored = {
        delta,
        seconds,
        hour: sky.hour,
        player: player.position,
        magnified: rig.magnified,
        weather: weatherShow.look,
        picture: {
          ...pipeline.internal,
          mirrored: pipeline.reflections,
          nearer: pipeline.nearer,
        },
      };
      tarn?.update(mirrored);
      stillWaters?.update(mirrored);
      // Of the waters that lie over the sea, the one that the player is beside.
      const above = tarn?.near ? tarn.level : stillWaters?.level;
      pipeline.reflection.level = above ?? skyglass.level;
      // From up there the sea is far below, and what is mirrored is not mirrored in it.
      water.setMirrors(above === undefined);
      // A mirror is worth the drawing of what little stands round it on a phone as well. A whole palace is not.
      const mirrors = skyglass.near || tarn?.near === true;
      if (quality === 'medium' && mirrors !== pipeline.reflections && !sky.indoors) {
        pipeline.reflections = mirrors;
      }
      if (!toldSoftly && !crew.aboard && skyglass.covers(player.position.x, player.position.z)) {
        toldSoftly = true;
        say(
          touch.visible
            ? 'Go softly, with a small push of the stick, or the shadows bolt.'
            : 'Go softly, holding Shift, or the shadows bolt.',
          SOFTLY_NOTE_SECONDS,
        );
      }
    }
    hearBell();
    lightHere = blueLight?.update(sky.hour, player.position, seconds, sky.dark);
    sky.update(delta, seconds);
    pipeline.fogCentre.value.set(player.position.x, player.position.z);
    // A sky lent by the place is in the picture, so the icon says so too; what it does is the real one's.
    const lent = inHall ? undefined : overhead.weather;
    const lentSeason = inHall ? undefined : overhead.season;
    const skyNow = island
      ? `${weatherSeen()} ${seasonSeen()} ${lent ?? ''} ${lentSeason ?? ''}`
      : '';
    if (skyNow !== skyShown) {
      skyShown = skyNow;
      const kind = weatherKind(WEATHER, weatherSeen());
      const nameOf = (id: Season): string =>
        WEATHER.seasons.find((entry) => entry.id === id)?.name ?? '';
      const season = !lentSeason
        ? nameOf(seasonSeen())
        : lentSeason === seasonSeen()
          ? `${nameOf(lentSeason)}, here and everywhere: the best of the four.`
          : `${nameOf(lentSeason)}, on this quarter. ${nameOf(seasonSeen())} elsewhere.`;
      topBar.weather(
        island && {
          weather: lent ?? weatherSeen(),
          season: lentSeason ?? seasonSeen(),
          words: lent
            ? `${weatherKind(WEATHER, lent).name}: here and nowhere else. ${season}`
            : `${kind.name}: ${kind.note} ${season}`,
        },
      );
      showInfo();
    }
    tackle.listen(
      island && { time: timeOfDay(sky.hour), weather: island.weather, season: island.season },
    );
    // A rare weather is news: a banner as it begins, and a line in chat for whoever comes later.
    if (island && island.weather !== roomWeather) {
      const was = roomWeather;
      roomWeather = island.weather;
      const kind = weatherKind(WEATHER, roomWeather);
      if (kind.rare) {
        chatPanel.news(`${kind.rare} ${kind.note}`);
        if (was && !guided()) {
          banner.announce('Rare weather', kind.name, [kind.rare, kind.note], () =>
            sound.play('page'),
          );
        }
        const rare = RARE_WEATHERS.find((id) => id === roomWeather);
        if (rare) sound.play(SKY_SOUNDS[rare]);
      }
    }
    const clock =
      works.clockWords(player.position.x, player.position.z) ??
      `${formatHour(sky.hour)}${sky.paused && !opening.isOn ? ' (paused)' : ''}`;
    if (clock !== clockText) {
      clockText = clock;
      topBar.clock(clock);
      showInfo();
    }

    // --- Water ---
    if (seconds >= nextSplash && !inHall && !inRoom) {
      nextSplash = seconds + SPLASH_EVERY;
      const angle = seconds * 2.4;
      const distance = 6 + ((seconds * 7.3) % 9);
      const x = 2 + Math.cos(angle) * distance;
      const z = 20 + Math.sin(angle) * distance;
      ripple(x, z);
      splashes.burst(x, z, 4, 0.6);
      if (Math.random() < 0.3) sound.playAt('plunk', x, z);
    }
    splashes.update(drawnDelta, seconds);
    seaShoals.update(drawnDelta, seconds, player.position.x, player.position.z);
    driftingLight.update(drawnDelta, seconds, player.position.x, player.position.z);
    hunts?.update(island?.hunts, {
      now: frameNow,
      seconds,
      delta: drawnDelta,
      player: player.position,
      facing,
      // One of them walks in the Nave of the drowned city.
      isOut:
        island !== undefined &&
        !inHall &&
        (inRoom?.room.id === 'choir-nave' ||
          NightSide.isIn(inRoom?.room.id) ||
          (!below && !holdHere && !bellowsHere)),
      aboard: crew.aboard !== undefined,
      holding: actionHeld,
      covered: panelOpen,
      top: topBar.bottom + (touch.visible ? (bossShow?.stirs ?? 0) : 0),
      touch: touch.visible,
      under: night.update(
        frameNow,
        player.position,
        touch.visible ? topBar.bottom + 6 : 12,
        panelOpen,
      ),
      hooked: loop.busy
        ? {
            water: loop.habitat,
            at: line.bobberPosition,
            isFought: loop.stage === 'fighting',
          }
        : undefined,
    });
    seaFinds.update(seconds, player.position.x, player.position.z);
    buoys.update(seconds, player.position.x, player.position.z);
    midway.update(seconds, drawnDelta, player.position);
    shore.update(drawnDelta, player.position);
    letGo.update(drawnDelta, seconds);
    ember.frame(drawnDelta, player.position);
    const own = link.id === undefined ? undefined : island?.players.get(link.id);
    hazardDesk.frame(
      own && { id: link.id ?? '', suit: own.suit, ails: own.ails },
      seconds,
      player.position,
    );
    watchKitesFrom(rig.yawAngle);
    quarterholm.update(
      seconds,
      drawnDelta,
      player.position,
      seasonSeen(),
      line.state !== 'stowed' && quarterholm.holds(line.bobberPosition),
    );
    dawdler?.update(
      drawnDelta,
      seconds,
      player.position,
      crew.aboard?.ownerId === dawdler.id,
      sky.dark > 0.5,
      rig.camera,
      pipeline.canvas,
    );
    raft?.update(
      drawnDelta,
      seconds,
      frameNow,
      player.position,
      carriedBy?.id === raft.id,
      rig.camera,
      pipeline.canvas,
    );
    swallow?.update(seconds, player.position, sky.dark > 0.5);
    drift?.update(
      drawnDelta,
      seconds,
      frameNow,
      player.position,
      carriedBy?.id === drift.id,
      rig.camera,
      pipeline.canvas,
    );
    if (island) pod?.hear(island.pod, frameNow);
    pod?.update(seconds, frameNow, player.position, crew.aboard !== undefined);
    inn?.update(seconds, player.position, inRoom);
    if (raft) {
      const on = carriedBy?.id === raft.id ? crew.aboard : undefined;
      stallShow?.update(seconds, on, raft.isDrawn, rig.camera, pipeline.canvas);
    }
    post.update(player.position);
    questThings?.update(drawnDelta, seconds, player.position, questLights);
    const sailed = crew.atHelm ? boats.of(link.id ?? '') : undefined;
    const helmed = sailed && { kind: sailed.boat.id, at: sailed.at };
    ring?.update(seconds, player.position, helmed);
    bells?.update(seconds, player.position, helmed);
    rope?.update(seconds, player.position, helmed);
    kit.update(seconds, sailed?.at);
    if (island) propRods.update(drawnDelta, seconds, player.position, island.players.entries());
    arches?.update(
      seconds,
      player.position,
      { weather: weatherSeen(), hour: sky.hour },
      sailed && { kind: sailed.boat.id, at: sailed.at },
    );
    if (
      crew.aboard &&
      !pint?.isIn &&
      !punts?.isIn &&
      walk &&
      seconds - waterChecked >= WATER_CHECK_EVERY
    ) {
      waterChecked = seconds;
      const over = walk.waterAt(player.position.x, player.position.z)?.habitat;
      if (over === 'deep' && waterOver !== undefined && waterOver !== 'deep') {
        say('You are over the Deep. The biggest fish are out here.');
      }
      waterOver = over ?? waterOver;
      // A boat simply goes no farther there, which would seem a fault if nothing were said.
      // Whoever was just sneezed out of the Swallow is for a moment still drawn in her room, far past it.
      const out = Math.hypot(player.position.x, player.position.z);
      const isAtEdge = out > SEA.reach - 12 && out < SEA.reach + 100;
      if (isAtEdge && !wasAtEdge) say('Your chart ends here, and so does the sea. Turn about.');
      wasAtEdge = isAtEdge;
    }

    // --- Wind ---
    if (keys.wasPressed('KeyV')) {
      windIndex = (windIndex + 1) % WINDS.length;
      showInfo();
    }
    if (keys.wasPressed('KeyY')) {
      lookAs.weather = WEATHERS[(WEATHERS.indexOf(weatherSeen()) + 1) % WEATHERS.length];
    }
    if (keys.wasPressed('KeyU')) {
      const at = WEATHER.seasons.findIndex((entry) => entry.id === seasonSeen());
      lookAs.season = WEATHER.seasons[(at + 1) % WEATHER.seasons.length]?.id;
    }
    wind.strength.value = WINDS[windIndex]?.strength ?? weatherShow.look.wind;
    water.ruffle.value = wind.strength.value;
    wind.update(seconds);

    // --- Quality ---
    if (keys.wasPressed('KeyK') || startWithBench) {
      startWithBench = false;
      if (bench.running) {
        bench.cancel();
        endBench();
      } else {
        startBench();
      }
    }
    if (bench.running) {
      if (!document.hidden) bench.frame(frameSeconds * 1000);
      rendersPerFrame = bench.repeats;
    } else {
      if (!pickedEmote) {
        for (const [code, level] of QUALITY_KEYS) if (keys.wasPressed(code)) chooseLevel(level);
      }
      if (keys.wasPressed('Digit0')) chooseLevel(undefined);
    }
    // While the device is choosing, slow frames step the level down. Frames
    // drawn many times over for measuring, or with the page hidden, do not count.
    const judged = !chosen && !bench.running && rendersPerFrame === 1 && !document.hidden;
    if (judged && frameWatch.add(frameSeconds * 1000)) {
      // The wider view is given up before anything that is always seen.
      const lower = wideView.slower() ? undefined : lowerQuality(quality);
      if (lower) {
        applyQuality(lower);
        notice = `Slow frames: quality lowered to ${lower}`;
        noticeUntil = seconds + 4;
        showInfo();
      }
    }

    // --- Sample menu ---
    if (keys.wasPressed('KeyO')) menu.toggle();
    if (keys.wasPressed('KeyN')) menu.nextFont();
    if (keys.wasPressed('Minus')) menu.nextSize();
    if (menu.visible && keys.wasPressed('ArrowDown')) menu.select(1);
    if (menu.visible && keys.wasPressed('ArrowUp')) menu.select(-1);
    const menuText = menu.visible ? menu.summary : '';
    if (menuText !== menuShown) {
      menuShown = menuText;
      showInfo();
    }

    // --- Single effects, for comparing ---
    if (keys.wasPressed('KeyB') && shifted) {
      const next = GLOWS[(GLOWS.indexOf(pipeline.glow) + 1) % GLOWS.length] ?? 'soft';
      if (next !== 'off') glowStyle = next;
      pipeline.setEffects(next, pipeline.shafts);
      showInfo();
    }
    if (keys.wasPressed('KeyL')) {
      pipeline.setEffects(pipeline.glow, !pipeline.shafts);
      showInfo();
    }
    if (keys.wasPressed('KeyX')) {
      setReflections(!pipeline.reflections);
      showInfo();
    }

    tradeMarks?.update(
      inHall || crew.aboard || panelOpen || loop.busy || card.visible || views.landing.going
        ? undefined
        : player.position,
      rig.camera,
      pipeline.canvas,
    );
    for (const stands of [wares, farRods]) {
      stands?.update(
        inHall || crew.aboard ? undefined : player.position,
        rig.camera,
        pipeline.canvas,
        !panelOpen && !loop.busy && !card.visible,
      );
    }
    // The button for a place the player stands at, with the line in and no panel open.
    // Where two places reach over each other, the nearer one is used.
    if (seconds - boatLookedAt > 0.15) {
      boatLookedAt = seconds;
      boatHere = boatUse();
      trapsHere = trapDesk.use();
      const isSailing = crew.aboard !== undefined && boats.underWay(crew.aboard.ownerId);
      shoreHere =
        (crew.aboard ? undefined : shore.clamUse(player.position.x, player.position.z)) ??
        (isSailing ? undefined : shore.netUse(player.position.x, player.position.z));
      midwayHere = crew.aboard
        ? undefined
        : (midway.use(player.position.x, player.position.z) ??
          candle?.use(player.position.x, player.position.z, false) ??
          small?.use(player.position.x, player.position.z));
      const hull = crew.aboard && boats.of(crew.aboard.ownerId);
      grabHere = isSailing
        ? undefined
        : crew.aboard
          ? hull && grabSide.use(hull.at, true)
          : grabSide.use(player.position, false);
      emberHere = crew.aboard
        ? crew.atHelm
          ? kit.use(player.position)
          : undefined
        : (lineShow?.boardUse(player.position.x, player.position.z) ??
          harbour?.boardUse(player.position.x, player.position.z) ??
          longwhile?.boardUse(player.position.x, player.position.z) ??
          castle?.boardUse(player.position.x, player.position.z) ??
          hearth?.boardUse(player.position.x, player.position.z) ??
          glowering?.boardUse(player.position.x, player.position.z) ??
          punts?.boardUse(player.position.x, player.position.z) ??
          ember.use(player.position.x, player.position.z) ??
          frost?.use(player.position.x, player.position.z, facing) ??
          swelter?.use(player.position.x, player.position.z) ??
          daylight?.use(player.position.x, player.position.z) ??
          dangles?.use(player.position.x, player.position.z) ??
          storm?.use(player.position.x, player.position.z) ??
          jar?.use(player.position.x, player.position.z) ??
          ledges?.use(player.position.x, player.position.z) ??
          late.use(player.position.x, player.position.z) ??
          unlanded.use(player.position.x, player.position.z) ??
          inn?.use(player.position.x, player.position.z) ??
          leads.use(player.position.x, player.position.z) ??
          shelter.use(player.position.x, player.position.z) ??
          comforts.use(player.position.x, player.position.z) ??
          glides.use(player.position.x, player.position.z) ??
          together.use(player.position.x, player.position.z) ??
          draughts.use() ??
          festival.use(player.position.x, player.position.z) ??
          temple?.use(player.position.x, player.position.z) ??
          firsts.use(player.position.x, player.position.z));
    }
    // At sea, what there is to do for a great fish comes before a boat or a net.
    const huntHere = hunts?.use();
    // What there is to do in a fight: the forks on the wall, the ropes and stands of the Nave.
    const fightHere =
      panelOpen || bossShow?.isHeld
        ? undefined
        : (bossShow?.ray.use(player.position.x, player.position.z) ??
          bossShow?.crab.use(player.position.x, player.position.z) ??
          bossShow?.still.use(player.position.x, player.position.z));
    const usable =
      island !== undefined &&
      !birds.isAiming &&
      !birds.isOut &&
      !glides.isRiding &&
      !panelOpen &&
      !loop.busy &&
      !hunts?.isReeling &&
      !dangles?.isRiding &&
      !(bossShow?.isFighting ?? false);
    const place =
      usable && !crew.aboard && !inHall
        ? nearest(
            // Of two on the very same spot the errand comes first: a rug for whoever sits there.
            [...questUses, ...rideUses, ...placesToUse].filter((entry) =>
              withinReach(
                nearer(entry.places),
                'lanternquay',
                player.position.x,
                player.position.z,
              ),
            ),
            player.position,
          )
        : undefined;
    const placeAway = place
      ? Math.min(
          ...place.places.map(({ x, z }) =>
            Math.hypot(x - player.position.x, z - player.position.z),
          ),
        )
      : Number.POSITIVE_INFINITY;
    // The nearest of what the boat, the traps and the place have to offer.
    const elsewhere =
      usable && !inHall
        ? [
            trapDesk.netUse(),
            boatHere,
            trapsHere,
            shoreHere,
            midwayHere,
            emberHere,
            grabHere,
            huntHere,
          ]
        : // What wants only one hand of them is done with a line on it, too.
          [fightHere ?? (hunts?.isReeling && !panelOpen ? huntHere : undefined)];
    const petHere = usable
      ? petShow.use(
          { at: player.position, facing, aboard: crew.aboard?.ownerId ?? '' },
          stillness.seconds,
          (kind, food) => {
            loop.walk();
            shutPanels();
            petPanel.open(kind, food);
          },
        )
      : undefined;
    const first = elsewhere
      .flatMap((use) => use ?? [])
      .sort((a, b) => a.away - b.away)
      .find(({ away }) => away < placeAway);
    const about: Pick<Use, 'label' | 'use' | 'also'> | undefined = inHall
      ? usable
        ? indoors === grotto
          ? altarDesk.use(player.position)
          : hallUse()
        : undefined
      : petHere && petHere.away < Math.min(first?.away ?? Number.POSITIVE_INFINITY, placeAway)
        ? petHere
        : (first ?? place);
    // A fish in the hands comes before all that lies about.
    const here = (usable ? toNudge : undefined) ?? about;
    // Where a trap would go, before it does.
    if (here !== undefined && here === trapsHere && trapsHere.ring) {
      const spot = trapDesk.spot();
      const level = poolLevel(spot.x, spot.z) ?? 0;
      trapRing.show(spot.x, level + 0.06, spot.z, spot.good);
    } else trapRing.hide();
    placeHere = here;
    // A catch's card lies where these buttons do, so they wait until it is put away.
    placePrompt.hidden = !here || card.visible || line.state === 'raised';
    if (here && placePrompt.textContent !== here.label) placePrompt.textContent = here.label;
    // Taking the helm of the player's own boat, or leaving it to walk the deck.
    const helmHere = usable && (crew.atHelm || crew.canTakeHelm);
    // Ashore, the same button is for the second thing to do at a place.
    const also = here?.also ?? (panelOpen ? undefined : hunts?.letsGo);
    helmPrompt.hidden = !(helmHere || also) || card.visible || playtest?.isOn === true;
    const helmLabel = also?.label ?? (crew.atHelm ? 'Leave the helm' : 'Take the helm');
    if (!helmPrompt.hidden && helmPrompt.textContent !== helmLabel) {
      helmPrompt.textContent = helmLabel;
    }
    const act =
      helmHere && crew.atHelm && !also
        ? kit.actOf(boats.of(crew.aboard?.ownerId ?? '')?.boat.id)
        : undefined;
    actPrompt.hidden = act === undefined || helmPrompt.hidden;
    if (act !== undefined && actPrompt.textContent !== act) actPrompt.textContent = act;
    if (keys.wasPressed('KeyC') && act !== undefined) kit.act();
    if (keys.wasPressed('KeyH')) {
      if (also) also.use();
      else if (helmHere) changeHelm();
    }
    candle?.offer(usable && crew.aboard?.ownerId === link.id && !card.visible);
    straightPrompt.hidden = rig.isStraight || touch.visible || panelOpen;
    // E uses the place the player stands at, and Enter opens chat.
    if (keys.wasPressed('KeyE') && island && !panelOpen) {
      if (loop.busy || loop.two) loop.beat();
      else here?.use();
    } else if (keys.wasPressed('Enter') && island && !panelOpen) chatPanel.show();

    // Footsteps, one every stride, on whatever is underfoot.
    // Aboard, only their own steps count, not the way the boat makes.
    const travelled = Math.hypot(player.position.x - lastFoot.x, player.position.z - lastFoot.z);
    const stepped = ashore ? travelled : moved;
    lastFoot.set(player.position.x, 0, player.position.z);
    if (stepped > 0 && stepped < 1) {
      strideLeft -= stepped;
      if (strideLeft <= 0) {
        strideLeft = STRIDE;
        if (walk) {
          const surface = inHall
            ? indoors === grotto
              ? 'stone'
              : 'boards'
            : ashore
              ? surfaceAt(walkNow() ?? walk, ISLAND_PATHS, player.position.x, player.position.z)
              : crew.aboard?.ownerId !== DAWDLER.id
                ? 'boards'
                : boats.deckOver(DAWDLER.body, crew.aboard.x, crew.aboard.z) < DAWDLER.pond.y - 0.2
                  ? 'stone'
                  : 'grass';
          sound.play('step', { surface });
        }
      }
    } else if (stepped === 0) {
      strideLeft = STRIDE / 2;
    }
    sound.setListener(player.position.x, player.position.z, right.x, right.z);
    const arrivedAt = arrivals.update(
      placeAt(SEA, player.position.x, player.position.z)?.id,
      seconds,
    );
    if (arrivedAt) {
      sound.play('arrive', { note: SEA.places.findIndex(({ id }) => id === arrivedAt) });
    }
    // In the hall the rain is on the roof, and no gulls or crickets are heard.
    // Down at the altar nothing of the sky is.
    if (inHall) {
      const rain = indoors === grotto ? 0 : weatherShow.look.rain * 0.25;
      sound.update(sky.hour, rain, false, false);
    } else if (inRoom && !inRoom.room.openAir) {
      const rain = weatherShow.look.rain * (inRoom.room.look.rain ?? 0);
      sound.update(sky.hour, rain, false, false);
    } else if (below || pint?.layer) sound.update(sky.hour, 0, false, false);
    else {
      sound.update(
        sky.heldHour ?? sky.hour,
        weatherShow.look.rain,
        grassAt(player.position.x, player.position.z),
      );
    }

    // Islands ahead are built and those far behind taken down. From inside the
    // hall the island is still there, just outside its doors.
    const { doors } = AQUARIUM;
    const airAt = outOfDoors();
    // The hold and the Bellows are places of the world, as what is under the sky is.
    const builtAt = deepFloor(player.position.x, player.position.z) ? player.position : airAt;
    const beyond = insides?.wanted(player.position);
    const innWants = inn?.wanted;
    const candleWants = candle?.wanted(player.position.x, player.position.z);
    const lineWants = lineShow?.wanted(player.position.x, player.position.z);
    const lockWants = lockShow?.wanted(player.position.x, player.position.z);
    for (const pack of [
      ...(beyond?.packs ?? []),
      ...(innWants?.packs ?? []),
      ...(candleWants?.packs ?? []),
      ...(lineWants?.packs ?? []),
      ...(harbour?.wanted(player.position.x, player.position.z) ?? []),
      ...(lockWants?.packs ?? []),
      ...(pint?.packs ?? []),
    ])
      models.fetch(pack);
    world?.update(builtAt.x, builtAt.z, {
      ...(beyond && {
        rooms: {
          ...beyond.rooms,
          near: [
            ...beyond.rooms.near,
            ...(innWants?.near ?? []),
            ...(candleWants?.near ?? []),
            ...(lineWants?.near ?? []),
            ...(lockWants?.near ?? []),
            ...(pint?.near ?? []),
          ],
        },
      }),
      // A flight over a place looks at what is far from the player, and so does whoever
      // stands high on a mountain: from there the picture reaches out over the sea.
      ...((views.landing.going || photo.isOpen || rig.overlook > HIGH_UP) && {
        seen: rig.seaInView(farInView, 0.5),
      }),
    });
    world?.thicket.update(rig.focus.x, rig.focus.z, rig.reach + rig.overlook);
    if (world) placeSounds.update(world.sounds, seconds, builtAt.x, builtAt.z);
    if (
      Math.hypot(ALTAR.way.x - player.position.x, ALTAR.way.z - player.position.z) < HALL_WITHIN
    ) {
      grotto?.prepare();
    }
    const { x: hatchX, z: hatchZ } = HOLD_RULES.out;
    if (Math.hypot(hatchX - player.position.x, hatchZ - player.position.z) < HALL_WITHIN) {
      hold?.prepare();
    }
    const { x: doorX, z: doorZ } = BREATH.out;
    if (Math.hypot(doorX - player.position.x, doorZ - player.position.z) < HALL_WITHIN) {
      bellows?.prepare();
    }
    // Everybody begins in sight of the aquarium, and nobody has one before a certain level: until
    // then its models come only for whoever walks up to the doors, to visit somebody.
    const has = (shownLevel ?? 1) >= AQUARIUM.level;
    const doorsWithin = has ? HALL_WITHIN : HALL_WITHIN / 4;
    if (Math.hypot(doors.x - player.position.x, doors.z - player.position.z) < doorsWithin) {
      hall?.prepare();
    }
    rig.focus.copy(player.position);
    // A fast boat is shown more of what lies ahead, and the picture does not bob with the waves.
    const { x: wayX, z: wayZ } = lineShow?.chase?.isOn ? { x: 5, z: 0 } : crew.way;
    const wayOn = Math.hypot(wayX, wayZ);
    const ahead = wayOn > 0 ? Math.min(LOOK_AHEAD_MOST / wayOn, LOOK_AHEAD_SECONDS) : 0;
    const settle = Math.min(1, delta * 1.6);
    lookAhead.x += (wayX * ahead - lookAhead.x) * settle;
    lookAhead.y += (wayZ * ahead - lookAhead.y) * settle;
    rig.focus.x += lookAhead.x;
    rig.focus.z += lookAhead.y;
    if (crew.aboard && !hop.going) rig.focus.y = deckFocus;
    // In a fight the camera stands between the player and what they fight.
    const upright = window.innerHeight > window.innerWidth;
    bossShow?.focus(rig.focus, upright && window.innerHeight < 700 ? 0.6 : 0.5);
    bossShow?.ray.lead(rig.focus, rig, delta);
    if (upright && !rig.isTurning) rig.turn(bossShow?.ray.turns(rig.yawAngle, delta) ?? 0);
    if (!bossShow?.isFighting) hunts?.focus(rig.focus, upright ? 0.55 : 0.3, delta);
    views.lead(rig.focus);
    opening.lead(rig.focus, upright ? 6 : 14);
    if (playtest?.isOn) {
      const steps = upright && !rig.isTurning ? playtest.turns(rig.yawAngle, delta) : 0;
      if (steps !== 0) rig.turn(steps);
      playtest.lead(rig.focus, rig);
    }
    if (placeTest?.isOn) {
      views.held = placeTest.wide;
      placeTest.focus(rig.focus);
    }
    if (title.isShown) {
      // Behind the title the picture drifts along the harbour, slowly, and back.
      const along = settings.lessFlashing
        ? 0
        : Math.sin((seconds * 2 * Math.PI) / TITLE_VIEW.takes);
      rig.focus.set(TITLE_VIEW.x + along * TITLE_VIEW.drifts, 0, TITLE_VIEW.z);
    }
    if (glass.focus) rig.focus.copy(glass.focus);
    const deepAt = pint?.lands;
    if (pint && deepAt) rig.focus.set(deepAt.x, 0, deepAt.z);
    if (pint && (deepAt !== undefined) !== deepWide) {
      deepWide = deepAt !== undefined;
      views.held = deepWide ? true : undefined;
    }
    const tankSeen = inHall ? (hallPanel.tank ?? guildHallPanel.tank) : undefined;
    if (dressing) {
      // Close in on the character, facing the camera, above the panel on a phone.
      rig.setZoom(DRESSING_ZOOM);
      rig.raise = window.innerHeight > window.innerWidth ? DRESSING_RAISE : 0;
      rig.focus.y += 0.95;
      player.rotation.y = rig.yawAngle + dressTurn;
      closeUp = true;
    } else if (tankSeen) {
      // Close in on the tank, with nobody standing in front of it.
      const { width, height } = rig.span;
      const zoom = tankZoom(tankSeen, rig.span);
      const tallView = height > width;
      rig.setZoom(zoom);
      rig.raise = tallView ? DRESSING_RAISE : 0;
      rig.focus.set(
        HALL_AT.x + tankSeen.x,
        tankSeen.stand + tankSeen.size[2] / 2,
        HALL_AT.z + tankSeen.z,
      );
      if (!tallView) {
        rig.focus.addScaledVector(rig.rightward(toCamera), (width * TANK_ASIDE) / zoom);
      }
      closeUp = true;
    } else if (inHall && furnish.focus) {
      // Over the piece in hand, clear of the window.
      const { width, height } = rig.span;
      const tallView = height > width;
      rig.setZoom(1);
      rig.raise = tallView ? DRESSING_RAISE : 0;
      rig.focus.set(HALL_AT.x + furnish.focus.x, 0.4, HALL_AT.z + furnish.focus.z);
      if (!tallView) rig.focus.addScaledVector(rig.rightward(toCamera), width * TANK_ASIDE);
      closeUp = true;
    } else {
      if (closeUp) {
        rig.setZoom(roomZoom);
        player.rotation.y = facing;
        closeUp = false;
      }
      rig.raise = upright ? (bossShow?.raise ?? 0) : 0;
      // A small room is seen whole, and from nearer.
      const framed = deepAt
        ? { zoom: pint?.zoom ?? 1, middle: undefined }
        : placeTest?.isOn
          ? { zoom: placeTest.zoom, middle: undefined }
          : inRoom && insides?.frame(inRoom, rig.span);
      if ((framed?.zoom ?? 1) !== roomZoom) {
        roomZoom = framed?.zoom ?? 1;
        rig.setZoom(roomZoom);
      }
      if (framed?.middle) rig.focus.copy(framed.middle);
    }
    if (title.isShown) sound.title(true);
    player.visible = !title.isShown && !tankSeen && placeTest?.hides !== true && !pint?.isIn;
    if (deepAt) line.object.visible = false;
    pint?.draw(delta, { sink: line.sink, aside: line.drag.length() });
    photo.lead(rig.focus);
    rig.nudge.set(feel.nudge.x, feel.nudge.y);
    rig.update(delta);
    settledView.update(rig.camera);
    brushedBy(player.position);
    behind?.update(
      delta,
      rig.camera,
      player.visible && !views.landing.going ? player.position : undefined,
      line.state === 'floating' ? line.bobberPosition : undefined,
    );
    if (bossShow) {
      bossShow.hook(bossHook);
      bossShow.update(island ?? {}, {
        now: frameNow,
        delta: drawnDelta,
        player: player.position,
        onFoot: island !== undefined && !crew.aboard && !inHall && !hop.going,
        boat:
          island && crew.aboard && !hop.going
            ? { id: crew.aboard.ownerId, atHelm: crew.atHelm }
            : undefined,
        holding: actionHeld,
        strikes,
        gateOpen: openWays(SEA_MAP.ways, {
          bell: false,
          awake: bossShow.ithmere.opensGate,
          quests: questLog.done().map(({ id }) => id),
          puzzles: [],
        }).includes('fen-gate'),
        camera: rig.camera,
        canvas: pipeline.canvas,
        facing,
        top: topBar.bottom,
        under: frost && !frost.meter.hidden ? frost.meter.offsetHeight + 4 : 0,
        touch: touch.visible,
        calm: settings.lessFlashing,
        ownId: link.id,
        whereIs: (id) => others.whereIs(id),
        covered: panelOpen,
        bannered: banner.visible && touch.visible,
      });
      // Knocked out, they lie where they fell.
      document.body.classList.toggle('in-fight', bossShow.isFighting);
      const lies = bossShow.isDown ? -Math.PI / 2 : 0;
      player.rotation.x += (lies - player.rotation.x) * Math.min(1, delta * 9);
    }
    if (playtest?.isOn) {
      playtest.update({
        now: frameNow,
        delta: drawnDelta,
        held: actionHeld,
      });
      // The picture closes on the way down, in steps, and opens again up above.
      if (playtest.closing > 0) {
        pipeline.veil.value = 1.1 - Math.floor(playtest.closing * 10) / 10.5;
      } else if (wasBelow) pipeline.veil.value = 2;
    }
    if (whirls.closing > 0) {
      pipeline.veil.value = 1.1 - Math.floor(whirls.closing * 10) / 10.5;
      isWhirled = true;
    } else if (isWhirled) {
      isWhirled = false;
      pipeline.veil.value = 2;
    }
    placeTest?.update();
    const goneDown = playtest?.isBelow === true || whirls.closing >= 1;
    if (goneDown !== wasBelow) {
      wasBelow = goneDown;
      fade.classList.toggle('dark', goneDown);
      if (!goneDown) pipeline.veil.value = 2;
    }
    boats.cutRound(player.position, rig.camera.getWorldDirection(toCamera).negate());
    sparks.update(drawnDelta, rig.camera, rig.pixelsPerMetre);
    toys.update(drawnDelta, rig.camera, rig.pixelsPerMetre);
    ribbons.update(drawnDelta, rig.camera, rig.pixelsPerMetre);
    weatherShow.update(weatherFrame(drawnDelta));
    if (island) strays.hear(island.strays, frameNow);
    strays.update({
      now: frameNow,
      delta: drawnDelta,
      seconds,
      player: player.position,
      isOut: island !== undefined && !inHall && !below && !holdHere && !bellowsHere,
      share: weatherShow.share,
      camera: rig.camera,
      distance: rig.camera.position.distanceTo(rig.focus),
      pixelsPerMetre: rig.pixelsPerMetre,
      light: sky.airLight,
    });
    labels?.update(rig.camera, pipeline.canvas);
    waysNow = walkNow();
    const size = small?.events.size ?? 1;
    if (size !== player.scale.x) player.scale.setScalar(size);
    others.setSize(size);
    others.update(delta, seconds, frameNow, right, rig.camera, pipeline.canvas);
    planks?.update(others.ashore(), waysNow);
    standBy.update(player.position);
    auras.update(drawnDelta, rig.camera, rig.pixelsPerMetre);
    const shownLook = tried ?? look;
    ownRodAura.shown = player.visible && character.hasRod;
    ownRodAura.aura = ROD_GLOWS[shownLook.rodGlow] ?? ROD_AURAS[loop.rodId ?? ''];
    if (tried) ownFollowing.tryOn(tried.trail, player.position, drawnDelta);
    else ownFollowing.update(look.trail, player.position, player.visible && !crew.aboard);
    ownClothesAura.shown = player.visible;
    ownClothesAura.aura = character.aura;
    // Nothing round one may be taken for a mark on the ground or cover the bobber.
    gearAuras.hushed = bossShow?.isFighting === true || hunts?.isReeling === true;
    gearAuras.bobber = line.state === 'floating' ? line.bobberPosition : undefined;
    touch.setBeat(
      loop.two !== undefined ||
        (loop.stage === 'fighting' && loop.reel !== undefined && hasSecond(loop.reel.setup)),
    );
    if (SHOWY_RODS.has(loop.rodId ?? '')) rodMoments.prepare(loop.rodId);
    if (overheadDue && !(shown || held || cardDue || landed || card.visible)) {
      rodMoments.show(link.id ?? '', overheadDue.kind, overheadDue.n, true);
      overheadDue = undefined;
    }
    rodMoments.update(drawnDelta);
    lockers.update(drawnDelta, player.position);
    rodDesk.update();
    parcelShow.update();
    lyingStorms.update(drawnDelta);
    gearAuras.update(drawnDelta, rig.camera, rig.pixelsPerMetre, rig.focus);
    movePictures(seconds, settings.lessFlashing);
    if (statues && island) {
      const told = [...island.statues];
      if (told.join('|') !== statuesShown) {
        statuesShown = told.join('|');
        statues.set(told.flatMap((text) => readStatue(text) ?? []));
      }
      statues.update(player.position, rig.camera, pipeline.canvas, !panelIsOpen() && !card.visible);
      // The clerk stands so close behind them that her name would lie over the words.
      if (townsfolk) townsfolk.hushed = statues.reads ? GUILDS.clerk : undefined;
    }
    for (const person of COMERS) {
      const { alone = 0 } = person.comes ?? {};
      const isAbout =
        comesNow(person, { time: timeOfDay(sky.hour), weather: weatherSeen() }) &&
        (!person.stays || staysNow(person.stays, festival.clock)) &&
        !others?.all.some(({ at }) => Math.hypot(at.x - person.x, at.z - person.z) < alone);
      if (isAbout) townsfolk?.gone.delete(person.id);
      else townsfolk?.gone.add(person.id);
    }
    townsfolk?.update(delta, frameNow, player.position, rig.camera, pipeline.canvas);
    walkers?.update({
      hour: sky.hour,
      seconds,
      delta: drawnDelta,
      player: glass.focus ?? player.position,
      isThin: quality === 'low',
      casts: QUALITY[quality].shadowMapSize > 0,
    });
    if (inHall) {
      indoors?.update({
        delta: drawnDelta,
        seconds,
        now: frameNow,
        player: player.position,
        yaw: rig.yawAngle,
        hour: sky.hour,
        camera: rig.camera,
        canvas: pipeline.canvas,
      });
      if (welcomeDue && hall?.ready && !fade.classList.contains('dark')) {
        welcomeDue = false;
        sound.play('page');
        noticePanel.open(curator?.name ?? '', AQUARIUM.keeper.welcome, curator?.role);
      }
    }
    // Once there is something to see, the dark over the doors lifts.
    const canSee =
      (!inHall || indoors?.ready) &&
      (!holdHere || world?.standing.includes('low-hold')) &&
      (!bellowsHere || world?.standing.includes('bellows')) &&
      (!inRoom || world?.standing.includes(inRoom.room.id)) &&
      !insides?.isWaiting(seconds) &&
      !opening.isWaiting;
    if (adriftUntil !== undefined && seconds >= adriftUntil) {
      adriftUntil = undefined;
      const { x, z } = QUAY_SPAWN;
      player.position.set(x, landHeight(x, z), z);
    }
    if (canSee && seconds >= wakesAt && !wasBelow) fade.classList.remove('dark');
    altarDesk.update(indoors?.ready === true && !fade.classList.contains('dark'));
    // A fish still coming in is seen before what it counted for is told.
    const seen = !landed && !cardDue;
    if (questsDue && seen) showQuests();
    if (stepsToTell.size > 0 && seen && !panelOpen && seconds >= tellStepsAt) {
      const goals = nextGoals();
      if (goals.length > 0) {
        sound.play('questStep');
        say(goals.join('. '));
      }
    }
    // The goal and its marker, while connected. Standing at the place, the button says the rest.
    const guiding = island !== undefined ? guideStep(GUIDE, guideAt) : undefined;
    const coinsLeft = (guideRod?.price ?? 0) - (bagPanel.view?.coins ?? 0);
    // The guide comes first. But while it only waits for the coins, a quest the player took does.
    const saving = !guided() && coinsLeft > 0;
    const lead = saving && questGoal !== undefined ? undefined : guiding;
    // On a phone the goal line, the reel bar and a tall catch card share the space above the thumbs.
    const fishingNow = touch.visible && (loop.stage !== 'idle' || card.visible);
    // Then the cross on the player's map, once they are there, and the quest they follow.
    // With neither, out at sea, it is where the map leads.
    const digging = !lead && map !== null && mapHere();
    questing = !lead && !digging && questGoal !== undefined;
    const seeking = !lead && !questing && map !== null && (digging || crew.aboard !== undefined);
    const goal = lead
      ? (opening.goal(loop.stage, touch.visible) ??
        goalLine(lead, coinsLeft, guideRod?.name ?? '') + guideKey())
      : seeking && map
        ? digging
          ? 'Your map: dig at the red cross'
          : `Your map: a chest on ${placeName(map.place)}`
        : questing
          ? questGoal
          : (makingGoal ?? grabSide.lead ?? small?.events.quietGoal);
    const guideSpeaks = seconds < guideSaysUntil;
    const inFight = bossShow?.isFighting === true;
    // A great fish tells of itself where the goal's line stands.
    const atHunt = hunts?.hud.top.hidden === false || !night.top.hidden;
    // Before all of them comes the friend the player has just asked to be led to.
    const toFriend =
      inHall || holdHere || bellowsHere
        ? undefined
        : (social.lead(friendTarget) ?? leadFromMap(friendTarget));
    // And before that, a run through the arches: it is over in half a minute.
    const running =
      (glass.on ? 'Turn the glass, or press to step back' : undefined) ??
      asks?.goal ??
      kit.goal ??
      arches?.goal ??
      ring?.goal ??
      bells?.goal ??
      rope?.goal ??
      ledges?.goal ??
      late.goal ??
      unlanded.goal ??
      inn?.goal ??
      pint?.goal ??
      punts?.goal ??
      lampShow?.goal ??
      bill?.goal ??
      grabSide.goal ??
      cups?.goal ??
      homes?.goal ??
      caves?.goal ??
      dreams?.goal ??
      (lead ? undefined : small?.events.goal);
    guideBar.goal(
      fishingNow || guideSpeaks || inFight || atHunt ? undefined : (running ?? toFriend ?? goal),
      running === undefined && toFriend === undefined && lead !== undefined,
    );
    const mapSpot =
      digging && map && !crew.aboard ? { ...map, reach: FLOTSAM.digReach - 0.3 } : undefined;
    if (questing && seconds >= questLeadAt) {
      questLeadAt = seconds + LEAD_CHECK_EVERY;
      questLead = leadOn();
    }
    const questAt = questing ? questLead : undefined;
    // Nothing leads anywhere from inside the hall but its own doors.
    const going =
      panelOpen || card.visible || inHall || holdHere || inFight || atHunt
        ? undefined
        : bellowsHere
          ? questAt
          : lead
            ? guideLead()
            : (mapSpot ?? questAt);
    const arrived =
      going && Math.hypot(going.x - player.position.x, going.z - player.position.z) <= going.reach;
    let pointed = going !== undefined && !arrived;
    if (going && pointed) {
      if (questAt && going === questAt) {
        guideTarget.set(questAt.x, questAt.top, questAt.z);
        // Aboard, the arrow to its island points the way until the place itself is in view.
        if (crew.aboard) {
          const { x, y } = markPoint.copy(guideTarget).project(rig.camera);
          pointed = Math.abs(x) < 1 && Math.abs(y) < 1;
        }
      } else {
        // Over a townsperson, above their name; elsewhere about a stall's roof.
        const ground =
          footing?.heightAt(going.x, 3, going.z) ??
          footing?.landAt(going.x, going.z) ??
          player.position.y;
        const over = going === guidePerson ? OVER_PERSON : OVER_PLACE;
        guideTarget.set(going.x, ground + over, going.z);
      }
    }
    const friendInSight = toFriend !== undefined && !panelOpen && !card.visible;
    if (glass.on || homes?.seeks || pint?.isIn) pointed = false;
    /** Neither the marker nor the signs at the edge lie over what is told low on the screen. */
    const lowTop = low.top(window.innerHeight);
    guideBar.update(
      kit.next ??
        arches?.next ??
        ring?.next ??
        bells?.next ??
        rope?.next ??
        playtest?.wayOut(guideTarget) ??
        whirls.out ??
        (inFight || panelOpen || card.visible || glass.on
          ? undefined
          : (lampShow?.at ?? cupTarget())) ??
        (playtest?.isOn || placeTest?.isOn
          ? undefined
          : friendInSight
            ? friendTarget
            : pointed && !toFriend
              ? guideTarget
              : undefined),
      seconds,
      rig.camera,
      pipeline.canvas,
      topBar.bottom,
      lowTop,
      maps.mini.box,
    );
    // Kept while a window is open, for the large map is one.
    if (!panelOpen) {
      ledTo =
        pointed && !toFriend && questAt === undefined && goal !== undefined
          ? { x: guideTarget.x, z: guideTarget.z, words: goal }
          : undefined;
    }
    // Aboard, arrows at the edge of the screen point to the places near, and always to the
    // one where the quest or the map leads.
    // Alongside a carrier, or on it, as alongside any place, they would only hide it.
    const { x: seaX, z: seaZ } = player.position;
    const beside = carriers.some((one) => one.away(seaX, seaZ) < one.rules.radius + 15);
    const lookout =
      crew.aboard &&
      !pint?.isIn &&
      !beside &&
      !inFight &&
      !(touch.visible && helmTip) &&
      !panelOpen &&
      !card.visible &&
      !hunts?.isReeling &&
      !opening.isOn &&
      // In the halls of Candlemouth one is aboard, and under a roof.
      !insides?.at(player.position) &&
      loop.stage === 'idle';
    const { x: atX, z: atZ } = player.position;
    /** On foot there are arrows only to a great fish that is near, and none over the bar of a fight. */
    const ashoreLooks =
      !crew.aboard &&
      !inHall &&
      !below &&
      !inFight &&
      !panelOpen &&
      !card.visible &&
      loop.stage !== 'fighting';
    const open = outOfDoors();
    const isOutside =
      open.x === player.position.x && open.z === player.position.z && !isIndoors(player.position.z);
    // In a fight, behind a window or a glass, and in a room there is no small map.
    const isInTheWay =
      inFight ||
      panelOpen ||
      glass.on ||
      card.visible ||
      hunts?.isReeling ||
      loop.stage === 'fighting';
    const gulls = lookout ? seaShoals.nearest(atX, atZ, GULLS_SEEN) : undefined;
    gullsSeen = gulls;
    // The caves under Glowering have a chart of their own, where there would be open sea.
    const { x: inX, z: inZ } = player.position;
    const inCaves = caveChart.covers(inX, inZ);
    maps.update(
      onSea(),
      island && walk && (isOutside || inCaves) && !isInTheWay
        ? {
            ...onSea(),
            ...(inCaves && { x: inX, z: inZ }),
            yaw: rig.yawAngle,
            isAboard: crew.aboard !== undefined,
          }
        : undefined,
      seconds,
    );
    seaMarks.update(
      playtest?.isOn
        ? playtest.ahead()
        : inFight && !panelOpen && !card.visible && !bossShow?.isReeling
          ? [bossShow?.ray, bossShow?.crab, bossShow?.still].flatMap(
              (one) => one?.signs(atX, atZ) ?? [],
            )
          : lookout
            ? [
                ...(bossShow?.ray.signs(atX, atZ) ?? []),
                ...(hunts?.marks(atX, atZ, true) ?? []).map((one) => ({ ...one, first: true })),
                ...(small?.fleeting.marks(atX, atZ) ?? []),
                ...(small?.enough.marks(atX, atZ) ?? []),
                ...whirls.marks(atX, atZ),
                ...(pint?.marks(atX, atZ) ?? []),
                ...placesAhead(
                  inUnheardMist(atX, atZ) ? NO_SEA : seaHeardOf,
                  atX,
                  atZ,
                  touch.visible ? 2 : 4,
                  questAt?.place ?? map?.place,
                ),
                ...(gulls ? [{ name: 'Gulls', ...gulls }] : []),
                ...comforts.marks(atX, atZ, true),
                ...(dawdler
                  ? walkerAhead(
                      dawdler.away(atX, atZ),
                      dawdler.at,
                      placesSeen.includes(DAWDLER.id),
                      DAWDLER.people.some(({ id }) => id === questAt?.person),
                    )
                  : []),
                ...(swallow
                  ? whaleAhead(swallow.away(atX, atZ), swallow.at, placesSeen.includes(SWALLOW.id))
                  : []),
                ...(drift?.isKnown
                  ? driftAhead(
                      drift.away(atX, atZ),
                      drift.at,
                      placesSeen.includes(drift.id),
                      LANTERN_DRIFT.people.some(({ id }) => id === questAt?.person),
                    )
                  : []),
                ...(pod?.ahead(atX, atZ) ?? []),
                ...(raft
                  ? raftsAhead(
                      raft.away(atX, atZ),
                      raft.at,
                      RAFTMARKET.people.some(({ id }) => id === questAt?.person),
                    )
                  : []),
              ]
            : ashoreLooks
              ? [...(hunts?.marks(atX, atZ, false) ?? []), ...comforts.marks(atX, atZ, false)]
              : [],
      player.position,
      rig.camera,
      pipeline.canvas.getBoundingClientRect(),
      {
        left: 8,
        right: window.innerWidth - 8,
        top: topBar.bottom + 8,
        // On a phone, above the button for the helm.
        bottom: touch.visible
          ? Math.min(window.innerHeight - HELM_CLEARANCE, lowTop - 8)
          : window.innerHeight - 8,
      },
      touch.visible ? SMALL_SCREEN_MARKS : undefined,
      [guideBar.lies, maps.mini.box].filter((box) => box !== undefined),
    );
    sun.update(rig.focus);
    // In the hold they are carried about, and go with whoever carries them.
    if (hold?.group.visible) {
      lightNearest({ ...lamps, spots: hold.spots }, rig.focus.x, rig.focus.z);
    }
    // So are those of the Cuttings, and of the Ink.
    // So is a lamp worn at the belt. It takes one of the lights there are, and adds none.
    const worn = indoors || hold?.group.visible ? undefined : character.lampAt(wornLampAt);
    const carried = caves?.carriesLight ? caves.lamps : (ink?.lamps ?? []);
    const byHand = worn ? [...carried, worn] : carried;
    const [ownLamp] = byHand;
    if (ownLamp) {
      lightNearest({ ...lamps, spots: [...byHand, ...lamps.spots] }, ownLamp.x, ownLamp.z);
    }
    // A few times a second, the lamp lights move to the lanterns nearest the player.
    lampClock += delta;
    if (lampClock > 0.25) {
      lampClock = 0;
      if (indoors) {
        lightNearest({ ...lamps, spots: indoors.spots }, rig.focus.x, rig.focus.z);
      } else if (!hold?.group.visible && !ownLamp) {
        // The lamp in the Dawdler's tree goes where it goes.
        const spots = [
          ...(inn?.rooms.lamps(inRoom, inn.sea) ??
            dreams?.lamps(inRoom?.room.id) ??
            pastRooms?.still(lamps.spots, inRoom) ??
            lamps.spots),
          ...((inRoom && insides?.lit(inRoom)) ?? []),
          ...(caves?.lamps ?? []),
          ...((inRoom && pastRooms?.lamps(inRoom)) ?? []),
          ...(lampShow?.spots ?? []),
          ...(lampShow?.carries ? [flameTip] : []),
          ...(dawdler ? [dawdler.lamp] : []),
          ...(swallow ? [swallow.lamp] : []),
          ...(raft?.lamps ?? []),
          ...(drift?.lamps ?? []),
          ...(hunts?.lamps ?? []),
          ...(swelter?.lamps ?? []),
          ...(daylight?.lamps ?? []),
          ...(storm?.lamps ?? []),
          ...(city?.lamps ?? []),
          ...(dangles?.lamps ?? []),
          ...(bossShow?.crab.lamps ?? []),
          ...(bossShow?.still.lamps ?? []),
          ...(jar?.lamps ?? []),
          ...(small?.lamps ?? []),
          ...(harbour?.lamps ?? []),
          ...(candle?.lamps ?? []),
          ...(pint?.lamps ?? []),
          ...festival.lamps,
        ];
        lightNearest({ ...lamps, spots }, rig.focus.x, rig.focus.z);
      }
      if (world) castNearView(world.cells, rig.camera);
    }
    passers.update({
      camera: rig.camera,
      pixelsPerMetre: rig.pixelsPerMetre,
      dark: sky.dark,
      delta,
      walkers: crew.aboard ? [...others.ashore()] : [player.position, ...others.ashore()],
      bobbers: afloat(),
      shoal: seaShoals.shadows(player.position.x, player.position.z),
    });
    water.update(rig.seaInView(seaMiddle), seconds);
    runPools(seconds);
    runDusk(sky.dark);
    // Whatever floats in lava lies in a dark patch it has cooled, which grows from the moment it lands.
    cooledFor = line.state === 'floating' ? Math.min(1, cooledFor + delta * 2.5) : 0;
    coolLava(
      [
        ...(cooledFor > 0
          ? [{ x: line.bobberPosition.x, z: line.bobberPosition.z, share: cooledFor }]
          : []),
        ...others.floating().map((spot) => ({ ...spot, share: 1 })),
      ].filter(({ x, z }) => isLava(x, z)),
    );
    // Drawing the frame several times over is only for measuring what it costs.
    world?.faceCamera(rig.yawAngle);
    pipeline.render(photo.offset);
    photo.drawn();
    for (let i = 1; i < rendersPerFrame; i++) {
      if (!pipeline.renderAgain(rig.offset)) repeatsWork = false;
    }

    title.done();
    overlay.frame(frameSeconds);
    keys.endFrame();
  });
}

// The built game sends its errors to the game server, which keeps them.
const reportError = import.meta.env.DEV ? undefined : reportPageErrors(__FISHLY_VERSION__);

start().catch((error: unknown) => {
  document.getElementById('title')?.remove();
  console.error(error);
  reportError?.(error);
  const overlay = document.getElementById('overlay');
  if (overlay) overlay.textContent = `Could not start: ${String(error)}`;
});

/** The graphics chip's name, where the browser tells it. */
function graphicsName(): string | undefined {
  try {
    const gl = document.createElement('canvas').getContext('webgl');
    const info = gl?.getExtension('WEBGL_debug_renderer_info');
    const name = info ? gl?.getParameter(info.UNMASKED_RENDERER_WEBGL) : undefined;
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
    return typeof name === 'string' ? name : undefined;
  } catch {
    return undefined;
  }
}
