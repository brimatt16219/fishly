import { emberjaw } from './caldera.ts';
import { storesAt } from './camps.ts';
import { GLOWERING_COUNTER, GLOWERING_STAND, LAST_STAND } from './gloweringGear.ts';
import { KEEL, STOPP } from './insides/choirInsides.ts';
import { NETTLES_BOARDS } from './insides/crookgableTale.ts';
import { STANDS } from './insides/danglesInsides.ts';
import { DABNEYS_COUNTER } from './insides/hollowkeelTale.ts';
import { inRoom } from './insides/index.ts';
import { SHOWROOM } from './insides/quayShops.ts';
import { at } from './maps/quayPlaces.ts';
import { OFFERINGS } from './offerings.ts';
import { BURNISHAW_COUNTER, BURNISHAW_STAND } from './places/burnishawTale.ts';
import { above, seen } from './places/dangles/at.ts';
import { DUSKQUILL_COUNTER, DUSKQUILL_STAND, LEFT_OUT_STAND } from './places/duskquillTale.ts';
import { onBoot, onReach } from './places/frostspireReach/at.ts';
import { onSoundings } from './places/godsdeep/at.ts';
import { PLUMB, WEIGH } from './places/godsdeep/index.ts';
import { GRACEFALL_COUNTER, GRACEFALL_STAND } from './places/gracefallTale.ts';
import { HIGHLORN_COUNTER, HIGHLORN_STAND } from './places/highlornTale.ts';
import { onBluff } from './places/kitehookBluff.ts';
import { inSea, onShip } from './places/lashings/at.ts';
import { wreckAngle } from './places/lashings/ships.ts';
import { onLegs } from './places/longLegs.ts';
import { LONGWHILE_COUNTER, LONGWHILE_STAND, SPARE_STAND } from './places/longwhileTale.ts';
import { HOLLOW_STAND, NODAWAY_COUNTER, NODAWAY_STAND } from './places/nodawayTale.ts';
import { onDaylight } from './places/oldDaylight/at.ts';
import { AMABELS_CRUMBS, EIDERDOWNS_COUNTER } from './places/owlightTale.ts';
import { onQuarterholm } from './places/quarterholm.ts';
import { ROSE_COUNTER, ROSE_STAND } from './places/rosewaterTale.ts';
import { CLOGGS_COUNTER } from './places/simmerdownTale.ts';
import { onCrown } from './places/stormcrown/at.ts';
import { onSwelter } from './places/swelter/at.ts';
import {
  RINGING_STAND,
  THUNDERHEARTH_COUNTER,
  THUNDERHEARTH_STAND,
} from './places/thunderhearthTale.ts';
import type { Rod, RodShop, ShopRules } from './types.ts';
import { MARKET } from './undersold.ts';

/**
 * Where fish are sold and rods, bait, bobbers and bags bought. A place is a spot on an island and how near a player must stand to use it;
 * the server checks that, so a player cannot sell or buy from afar.
 */
export const SHOPS: ShopRules = {
  // The fish stall on the arrival quay.
  merchants: [
    { area: 'lanternquay', ...at.fishStall(0, 1), reach: 2.5 },
    // Sidony Clogg's counter in Slipper Street, on Simmerdown.
    { area: 'lanternquay', ...CLOGGS_COUNTER, reach: 1.9 },
    // Dabney Wrackley's counter in Flotsam Row, on Hollowkeel.
    { area: 'lanternquay', ...DABNEYS_COUNTER, reach: 1.9, person: 'dabney' },
    // Before Aunt Nettle's boards, on the street of the first roofs of Crookgable.
    { area: 'lanternquay', ...NETTLES_BOARDS, reach: 1.9 },
    // Mungo Eiderdown's counter in Nightcap Row, on Owlight.
    { area: 'lanternquay', ...EIDERDOWNS_COUNTER, reach: 1.9, person: 'eiderdown' },
    // Corisande Blow's counter under the arcade of Rosewater.
    { area: 'lanternquay', ...ROSE_COUNTER, reach: 1.9, person: 'corisande' },
    // Araminta Spindle's scales, in Brass Row of Burnishaw.
    { area: 'lanternquay', ...BURNISHAW_COUNTER, reach: 1.9, person: 'araminta' },
    // Rurik Stane's scales, before his house in Stillsteps on Highlorn.
    { area: 'lanternquay', ...HIGHLORN_COUNTER, reach: 1.9, person: 'rurik-stane' },
    // Mags Trowel's honest stone, under the garden wall at the Carriage Steps of Gracefall.
    { area: 'lanternquay', ...GRACEFALL_COUNTER, reach: 1.9, person: 'mags-trowel' },
    // Wendeline Murk's scales, on the ledge of Glowering.
    { area: 'lanternquay', ...GLOWERING_COUNTER, reach: 1.9, person: 'wendeline-murk' },
    // Garnet Bellweather's scales, before her stall in Emberwick on Thunderhearth.
    { area: 'lanternquay', ...THUNDERHEARTH_COUNTER, reach: 1.9, person: 'garnet-bellweather' },
    // Letitia Bodkin's scales, before her shop in the lane of Duskquill.
    { area: 'lanternquay', ...DUSKQUILL_COUNTER, reach: 1.9, person: 'letitia-bodkin' },
    // Ottoline Quilt's scales, before her stall in Forty Winks on Nodaway.
    { area: 'lanternquay', ...NODAWAY_COUNTER, reach: 1.9, person: 'ottoline-quilt' },
    // Barley Latterday's scales, before the stall on the Threshing Floor of Longwhile.
    { area: 'lanternquay', ...LONGWHILE_COUNTER, reach: 1.9, person: 'barley-latterday' },
    // Drusilla Keel's scales in the Dry Dock of the Sunken Choir.
    {
      area: 'lanternquay',
      ...inRoom('choir-dock', KEEL.x, KEEL.z + 1.6),
      reach: 2,
      person: 'keel',
    },
    // Griselda Weigh's scales in Soundings. She whispers.
    { area: 'lanternquay', ...onSoundings(WEIGH.x + 1.7, WEIGH.z + 1), reach: 2 },
    // Under Magnus Squall's awning in Lee Harbour. One hears it from the quay.
    { area: 'lanternquay', ...onCrown(6.8, 140), reach: 2 },
    // Out at sea, at the counter of the hut on Pedlar's Stack.
    { area: 'lanternquay', x: -31.6, z: 342, reach: 1.9 },
    // The blue stall in the village on Coral Steps.
    { area: 'lanternquay', x: 114.6, z: 387.8, reach: 2 },
    // Una's stall on the floor of Long Legs.
    { area: 'lanternquay', ...onLegs(3.6, 5.9), reach: 1.7 },
    // Tobit's crates, at the edge of the ice on Quarterholm.
    { area: 'lanternquay', ...onQuarterholm(-11, -4.3), reach: 1.7 },
    // Before Dorrit's counter by the pier of Mistmere Fen.
    { area: 'lanternquay', x: -282.7, z: -214.9, reach: 1.9 },
    // Before Dorcas's scale on Kitehook Bluff.
    { area: 'lanternquay', ...onBluff(0.8, 5), reach: 1.8 },
    // Before Maud Kippering's counter on the tongue of Emberjaw Caldera.
    { area: 'lanternquay', ...emberjaw(10.4, 7), reach: 1.9, person: 'maud' },
    // Before the Purser's counter on the red ship of Lashings.
    { area: 'lanternquay', ...inSea(onShip(wreckAngle('buyer')).at(-1.3, -3.4)), reach: 1.9 },
    // Runa Fennick's slab of ice, under the tongue of the Boot.
    { area: 'lanternquay', ...onBoot(0, 25), reach: 1.9 },
    // Leopold Sodden's boards on the square under the leaf of Swelter.
    { area: 'lanternquay', ...onSwelter(3.8, 89), reach: 2 },
    // Faith Quillon's boards in the camp of Old Daylight.
    { area: 'lanternquay', ...onDaylight(9.8, 76.2), reach: 2 },
    // Before Ophelia Gramm's scale on First Bite, in the Dangles.
    {
      area: 'lanternquay',
      ...above(seen('first', STANDS.scale[0], STANDS.scale[1] - 1.6)),
      reach: 1.9,
    },
    // Before the stall of Sexton Moult in Undersold.
    { area: 'lanternquay', x: MARKET.buyer.x, z: MARKET.buyer.z, reach: MARKET.buyer.reach },
  ],
  // The showroom of the tackle shop on the rise: anywhere in it.
  rodShops: [
    {
      area: 'lanternquay',
      ...inRoom(SHOWROOM.room, SHOWROOM.x, SHOWROOM.z),
      reach: SHOWROOM.reach,
      name: 'Tackle shop',
      wares: 'lanternquay',
      bags: true,
    },
    // On Dabney's counter in Flotsam Row, on Hollowkeel: one rod, under a cloth.
    {
      area: 'lanternquay',
      ...DABNEYS_COUNTER,
      reach: 1.9,
      name: "Dabney's counter",
      wares: 'near-isles',
      rods: ['last-round-rod'],
      bags: false,
    },
    // Over Sidony's counter in Slipper Street, on Simmerdown.
    {
      area: 'lanternquay',
      ...CLOGGS_COUNTER,
      reach: 1.9,
      name: "Sidony's lanterns",
      wares: 'near-isles',
      rods: ['nine-lanterns-rod'],
      bags: false,
    },
    // In the locker of the Compromise, while it stands open.
    ...OFFERINGS.filter(({ id }) => id === 'hold-locker').map(
      ({ id, x, z, reach }): RodShop => ({
        area: 'lanternquay',
        x,
        z,
        reach,
        name: 'The locker',
        wares: 'near-isles',
        rods: ['old-hand-rod'],
        behind: id,
        bags: false,
      }),
    ),
    // Under the Perch of Owlight, where Amabel sweeps.
    {
      area: 'lanternquay',
      ...AMABELS_CRUMBS,
      reach: 1.8,
      name: "Amabel's crumbs",
      wares: 'midway-isles',
      rods: ['crumbs-rod'],
      bags: false,
    },
    // Under the arcade of Rosewater, two steps from the glass.
    {
      area: 'lanternquay',
      ...ROSE_STAND,
      reach: 1.8,
      name: 'Under the arcade',
      wares: 'midway-isles',
      rods: ['finders-keepers-rod'],
      bags: false,
    },
    // In Brass Row of Burnishaw, beside Araminta Spindle's door.
    {
      area: 'lanternquay',
      ...BURNISHAW_STAND,
      reach: 1.8,
      name: 'Brass Row',
      wares: 'midway-isles',
      rods: ['some-assembly-rod'],
      bags: false,
    },
    // Before Rurik Stane's house in Stillsteps on Highlorn: what is too round for a wall.
    {
      area: 'lanternquay',
      ...HIGHLORN_STAND,
      reach: 1.8,
      name: 'Round stones',
      wares: 'midway-isles',
      rods: ['stones-throw-rod'],
      bags: false,
    },
    // Beside Wendeline Murk's stall on Glowering.
    {
      area: 'lanternquay',
      ...GLOWERING_STAND,
      reach: 1.8,
      name: 'All but lamps',
      wares: 'far-isles',
      rods: ['not-that-way-rod'],
      bags: false,
    },
    // At the bottom of the caves, for whoever has lit the way to it.
    {
      area: 'lanternquay',
      ...LAST_STAND,
      reach: 1.8,
      name: 'Left on',
      wares: 'far-isles',
      rods: ['up-all-night-rod'],
      bags: false,
    },
    // Beside Garnet Bellweather's stall in Emberwick on Thunderhearth.
    {
      area: 'lanternquay',
      ...THUNDERHEARTH_STAND,
      reach: 1.8,
      name: 'Not for indoors',
      wares: 'far-isles',
      rods: ['stand-back-rod'],
      bags: false,
    },
    // In the Ringing Room, which opens for whoever plays the tune of the mountain.
    {
      area: 'lanternquay',
      ...RINGING_STAND,
      reach: 1.8,
      name: 'Left ringing',
      wares: 'far-isles',
      rods: ['twice-in-one-place-rod'],
      bags: false,
    },
    // Beside Letitia Bodkin's shop in the lane of Duskquill.
    {
      area: 'lanternquay',
      ...DUSKQUILL_STAND,
      reach: 1.8,
      name: 'Top of no class',
      wares: 'far-isles',
      rods: ['eternal-student-rod'],
      bags: false,
    },
    // In the Place Left Out, behind the odd shelf of the High Stacks.
    {
      area: 'lanternquay',
      ...LEFT_OUT_STAND,
      reach: 1.8,
      name: 'On no plan',
      wares: 'far-isles',
      rods: ['wishful-thinking-rod'],
      bags: false,
    },
    // Beside Ottoline Quilt's stall on the square of Forty Winks.
    {
      area: 'lanternquay',
      ...NODAWAY_STAND,
      reach: 1.8,
      name: 'Hung as it hangs',
      wares: 'far-isles',
      rods: ['this-way-up-rod', 'some-of-each-rod'],
      bags: false,
    },
    // By the water of the Hollow, in the rock that fell.
    {
      area: 'lanternquay',
      ...HOLLOW_STAND,
      reach: 1.8,
      name: 'Leans towards you',
      wares: 'far-isles',
      rods: ['heavy-hint-rod'],
      bags: false,
    },
    // Beside Barley Latterday's stall on the Threshing Floor of Longwhile.
    {
      area: 'lanternquay',
      ...LONGWHILE_STAND,
      reach: 1.8,
      name: 'The last of it',
      wares: 'far-isles',
      rods: ['all-year-round-rod'],
      bags: false,
    },
    // On the grass of the Spare Hour, which has a door only at noon.
    {
      area: 'lanternquay',
      ...SPARE_STAND,
      reach: 1.8,
      name: 'Left standing',
      wares: 'far-isles',
      rods: ['dark-at-noon-rod'],
      bags: false,
    },
    // Beside Mags Trowel at the Carriage Steps of Gracefall.
    {
      area: 'lanternquay',
      ...GRACEFALL_STAND,
      reach: 1.8,
      name: 'Bricks, numbered',
      wares: 'far-isles',
      rods: ['cornerstone-rod'],
      bags: false,
    },
    // In the Cloakroom under the terrace of Gracefall, while its door stands open.
    ...OFFERINGS.filter(({ id }) => id === 'coat-door').map(
      ({ id, x, z, reach }): RodShop => ({
        area: 'lanternquay',
        x,
        z,
        reach,
        name: 'The Cloakroom',
        wares: 'far-isles',
        rods: ['fine-point-rod'],
        behind: id,
        bags: false,
      }),
    ),
    // Under the skylight on the roofs of Crookgable, while it stands open.
    ...OFFERINGS.filter(({ id }) => id === 'skylight').map(
      ({ id, x, z, reach }): RodShop => ({
        area: 'lanternquay',
        x,
        z,
        reach,
        name: 'The skylight',
        wares: 'midway-isles',
        rods: ['day-job-rod'],
        behind: id,
        bags: false,
      }),
    ),
    // Corin Vask's red stall in the village on Coral Steps.
    {
      area: 'lanternquay',
      x: 119.4,
      z: 387.8,
      reach: 1.8,
      name: "Corin's rods",
      wares: 'coral-steps',
      bags: false,
    },
    // The rack at the other end of Una's stall.
    {
      area: 'lanternquay',
      ...onLegs(7.9, 5.8),
      reach: 1.7,
      name: "Una's rods",
      wares: 'midway-isles',
      bags: false,
    },
    // Before the mouth of the reed hall in Mistmere Fen.
    {
      area: 'lanternquay',
      x: -299.8,
      z: -190.2,
      reach: 1.8,
      name: "Jory's reed hall",
      wares: 'mistmere-fen',
      bags: false,
    },
    // The rack of kites at the brink of Kitehook Bluff.
    {
      area: 'lanternquay',
      ...onBluff(4.2, -3.4),
      reach: 1.7,
      name: "Swithin's rack",
      wares: 'ember-isles',
      bags: false,
    },
    // Ysolt's stall beside the forge, on the tongue of Emberjaw Caldera.
    {
      area: 'lanternquay',
      ...emberjaw(-1.4, 6),
      reach: 1.9,
      name: "Ysolt's stall",
      wares: 'emberjaw-caldera',
      bags: false,
    },
    // Halvard Brim's rack, a frozen wave with notches in it.
    {
      area: 'lanternquay',
      ...onBoot(7.8, 27.4),
      reach: 1.9,
      name: "Halvard's rack",
      wares: 'frostspire-reach',
      bags: false,
    },
    // Before Calliope Rattan's shelves, under the leaf of Swelter.
    {
      area: 'lanternquay',
      ...onSwelter(-16.6, 76.4),
      reach: 1.9,
      name: "Calliope's shelves",
      wares: 'swelter',
      bags: false,
    },
    // Tully Splice's chalk mat, on the ship of Lashings that has no nails.
    {
      area: 'lanternquay',
      ...inSea(onShip(wreckAngle('rope')).at(1.4, 0.2)),
      reach: 1.7,
      name: "Tully's rail",
      wares: 'lashings',
      bags: false,
    },
    // Before Cornelius Setting's jars, at the edge of the camp of Old Daylight.
    {
      area: 'lanternquay',
      ...onDaylight(20.6, 72.6),
      reach: 1.9,
      name: "Cornelius's jars",
      wares: 'old-daylight',
      bags: false,
    },
    // Before Florian Tugg's rack on First Bite, in the Dangles.
    {
      area: 'lanternquay',
      ...above(seen('first', STANDS.rack[0], STANDS.rack[1] - 1.7)),
      reach: 1.9,
      name: "Florian's rack",
      wares: 'the-dangles',
      bags: false,
    },
    // Before Ludovic Stopp's rack in the Dry Dock of the Sunken Choir.
    {
      area: 'lanternquay',
      ...inRoom('choir-dock', STOPP.x, STOPP.z + 1.8),
      reach: 1.9,
      name: "Ludovic's rack",
      wares: 'sunken-choir',
      bags: false,
    },
    // Before Selwyn Plumb's rack in Soundings, the only thing there that he calls straight.
    {
      area: 'lanternquay',
      ...onSoundings(PLUMB.x + 1, PLUMB.z + 1.7),
      reach: 1.9,
      name: "Selwyn's rack",
      wares: 'godsdeep',
      bags: false,
    },
    // Before Alaric Tine's rack in Lee Harbour.
    {
      area: 'lanternquay',
      ...onCrown(25.2, 116.2),
      reach: 1.9,
      name: "Alaric's rack",
      wares: 'stormcrown-isles',
      bags: false,
    },
  ],
  // The same hut's bait barrel, by its other side.
  baitShops: [
    // The vat of oil and the barrel beside it, on the shelf below the Boot.
    { area: 'lanternquay', ...onReach(118.8, 86.4), reach: 1.7 },
    { area: 'lanternquay', x: -34.6, z: 342.4, reach: 1.7 },
    // The barrel with the cat on it, beside Una's stall.
    { area: 'lanternquay', ...onLegs(2.6, 3.4), reach: 1.6 },
    // The barrel past the paper umbrella on the quay of Mistmere Fen.
    { area: 'lanternquay', x: -276.6, z: -218.4, reach: 1.6 },
    // The stores of the second hut and of the last camp on the way up Frostspire.
    { area: 'lanternquay', ...storesAt('camp-two'), reach: 1.6 },
    { area: 'lanternquay', ...storesAt('camp-last'), reach: 1.6 },
  ],
  askBeforeSelling: 'rare',
};

/** Rods that a shop has alone. */
const NAMED: ReadonlySet<string> = new Set(SHOPS.rodShops.flatMap(({ rods = [] }) => rods));

/** Whether a shop sells a rod. One that is named by a shop is sold in no other of its waters. */
export const sellsRod = (
  { wares, rods }: Pick<RodShop, 'wares' | 'rods'>,
  { id, soldIn }: Pick<Rod, 'id' | 'soldIn'>,
): boolean => (rods ? rods.includes(id) : soldIn === wares && !NAMED.has(id));
