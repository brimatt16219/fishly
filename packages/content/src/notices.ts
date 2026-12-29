import { at } from './maps/quayPlaces.ts';
import type { NoticeRules } from './types.ts';

/**
 * What the notice board on the arrival quay says. Every tip must be true of
 * the game as it is: change a tip when the rule it describes changes.
 */
export const NOTICES: NoticeRules = {
  // In front of the board among the stalls on the lane's east side, which faces west.
  boards: [{ area: 'lanternquay', ...at.notices(0, 1), reach: 2.5 }],
  tips: [
    "Hold to charge a cast and let go to throw it. A full second's hold throws furthest.",
    'Wait for the bobber to go right under. Pressing early, or walking off, pulls the line in.',
    'When a fish is on, hold and let go to keep the bar over it until it is landed.',
    'A fish that leaps leaves a mark where it will land. Nothing is lost while it is in the air.',
    'Some fish bite more at dawn or dusk, some by day and some by night.',
    'The weather turns at every dawn and dusk. Now and then it turns to something nobody forecast.',
    'Some coats are found only in one kind of weather, or only in one season.',
    'Sell your fish at the fish stall, here on the quay. The tackle shop has bigger bags.',
    'Mark a fish as a favourite in your bag and it is never sold or let go by mistake.',
    'Better rods are sold at the tackle shop on the rise beside this quay, and better still at Coral Steps, out at sea.',
    'Hattie sells boats at the boat dock. Stop anywhere on the water and cast from the deck.',
    'From level 8 the great doors at the end of the market street lead to an aquarium hall of your own, with its first tank as a gift.',
    'Try on clothes at the Last Peg, the shop on the market street with the hat on its roof. The glass is behind the curtain.',
    'A light has been seen far out to the west, in the mist. Ask Morwen Hale at the lighthouse.',
    'In Mistmere Fen, where the old boards stop short, ring the bell.',
    'From level 7 a fish may bring a crafting part up with it. The Parts tab of your bag says how soon the next is certain.',
    'The workbench in the yard beside the tackle shop is for anybody from level 10. Every recipe can be read there at any time.',
    'A trap keeps its fish for as long as you like, also while you are away.',
    'A net needs a boat and a shoal. Look for the gulls, sail in, and let it down.',
    'Three places lie near home for any boat: the Open Palm to the east, Simmerdown to the north, where a kettle boils on top of a mountain, and to the west Hollowkeel, where a ship as large as a hill has run aground.',
    'South of here lies Crookgable, a town with its hood up. The tavern and the pedlar are for anybody, in any boat. The rest is not there, and you did not read that here.',
    'Far to the west, and a little south, masts stand in the sea with a lamp on each. Follow them. Any boat will do, and any rod.',
    'On Skyglass Flats, far out to the south-east, you see the fish before you cast. Go softly.',
    'No boat yet? Hop aboard with anybody who has one. At every landing out there the bell brings you home for nothing.',
    'A mailbox and a board of odd jobs stand in every large town. Here they are before the post office, through the green arch.',
    'From level 13 the Tide Table hangs here: nine jobs a week, in any order, and nothing lost by a week you miss.',
    'Under the shrine on Tidelight Knoll a stone whispers to rods from dusk to dawn. Bring a relic, from level 30.',
    'Gulls going round and round with no shoal under them are following something. It has a bench on it.',
    'Far out to the north-east lie Glasswrack, Cinderbloom Beds and Kitehook Bluff. Blow glass, plant a scale, fish a cloud.',
    'Far out to the north-east lies Emberjaw, a town in the mouth of a giant. Its shore takes any rod, its lava one that does not burn.',
    'Far out to the east a clock lies on its back in the sea. It is waiting for its hands.',
    'At the Weighhouse, far out to the west, any fish can be weighed against the best ever landed.',
    'Was it THIS big? You know where to find us. You do not? Then it was not.',
    'On Quarterholm, far to the north-west, all four seasons stand side by side. Fish wait there for the one they like, whatever the date is here.',
    'Every twelve minutes something great comes by somewhere, and anybody may join in. This board says where next.',
    'On every full hour four whales come to see their aunt, and then swim on with her. Go by boat, and fish behind them.',
    'At the Whistling Arches, far out to the east, fish lie under whichever arch is humming. Any boat may sail the course.',
  ],
};
