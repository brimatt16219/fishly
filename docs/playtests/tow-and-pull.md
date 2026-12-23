# Two rough tests: the tow and the pull

Tasks 5.21 and 5.24, to be played before any art is made. Everything here is plain shapes. It runs only on a development server; players never see it.

## How to start them

Run `pnpm dev:phone` and open the address on the phone, or `pnpm dev` on the computer. Come in as a stand-in ("Play without signing in"). You are lent a boat and set down in open water, and are back where you stood when it ends.

- **On a phone:** the button **Tests**, over Demo.
- **On a computer:** add `?touch` to the address for the same buttons, or type a word in the browser's console:

| Button                   | Word: `fishly.connection.changeClock(...)`               |
| ------------------------ | -------------------------------------------------------- |
| Tow: swing               | `{ tow: true }`                                          |
| Tow: haul                | `{ tow: 'haul' }`                                        |
| Tow: alone               | `{ tow: 'swing', boats: 1 }`                             |
| Tow: guest               | `{ tow: 'swing', guest: true }`                          |
| Pull: gentle, fair, wild | `{ whirlpool: 'gentle' }`, `'fair'`, `'wild'`            |
| Pull: suit               | `{ whirlpool: 'fair', suit: true }`                      |
| Pull: guest              | `{ whirlpool: 'fair', guest: true }`                     |
| Test boat                | `boat: 'rowboat'` beside any of these, or any other boat |
| End test                 | `{ tow: false }`                                         |

**Test lean** and **Test view** change how you steer on the line and whether an upright phone turns its picture. Two people can play one tow: both press the same button, and the second takes the place of a boat that steers itself.

## The tow, in five minutes

A great grey thing circles three boats; two steer themselves. **Throw a line** with the big button (space bar or mouse).

1. **Tow: swing.** It tows you. Hold the button to tire it, and **let go when it runs (red) or dives**, or your line parts. Push the stick to where the boat should go: out of the red circles, and away from the thing while it rests (pale). About two minutes.
2. **Tow: haul.** You sail against it with W, A, S and D. Keep the bar "Taut" in its green part. Holding takes line in.
3. **Tow: guest.** Somebody else steers; you only have the line.
4. **Tow: alone.** One boat, a weaker thing.

**Look out for:** whether you look at the sea or at the panel; whether you know in time when to let go; whether a strike feels deserved; whether three boats feel like a crew.

## The pull, in five minutes

You lie at anchor out of its reach. The arrow says where it is, and it hums faster the nearer you are.

1. **Pull: fair.** Sail in slowly and out again.
2. Sail straight at it and turn away late. Then try it in the slow and the quick boat (**Test boat**).
3. Go in on purpose: hold the big button in the dark water. Then **Pull: suit** for the other ending.
4. **Pull: gentle** and **wild**.
5. **Pull: guest,** with **Jump off** until the black ring.
6. Lie still for a minute. It has to go round you.

**What you see:** pale arms that bend one way (the water turns you); dark water with dashes running inward (it draws you in); black with a hard white edge (no way back). Then four seconds round and down while the picture closes, and five seconds of words where the city or the shrine will be.

**Look out for:** whether you ever felt caught unfairly; whether getting out was exciting or only slow; whether going down is a treat; whether you can tell the rings apart on the phone.

## What was measured

By boats that steer themselves (`packages/shared/src/playtest/towTrial.ts`), six tows each. They show what is harder than what, not whether it is fun.

| The tow                           | Swing                           | Haul                                     |
| --------------------------------- | ------------------------------- | ---------------------------------------- |
| One boat, any kind                | 116 to 118 s                    | 86 s                                     |
| Three boats                       | 98 to 106 s                     | 85 to 104 s                              |
| Three, 200 ms there and back      | the same                        | 85 to 98 s                               |
| Three, 600 ms there and back      | 105 to 107 s                    | 133 to 191 s, each line parts four times |
| Holds the button all the time     | 207 s, the line parts 14 times  | never won                                |
| Never touches the wheel           | 139 to 145 s, struck every time | 86 s                                     |
| One of three loses the connection | 145 s                           | 113 to 135 s                             |

In the browser with 200 ms added, one whole tow was played by a script: the room moved the boat back 0 times, and all 4 strikes it gave were ones that the page showed as well.

| The pull, straight at the middle at full speed               | Gentle       | Fair         | Wild         |
| ------------------------------------------------------------ | ------------ | ------------ | ------------ |
| From the first ring to the dark water                        | 3.3 to 5.0 s | 3.5 to 5.3 s | 3.7 to 5.5 s |
| From there to the black ring                                 | 5.4 to 6.1 s | 4.6 to 5.2 s | 4.2 to 4.8 s |
| Latest turn that still gets out, after the dark water begins | 4.1 to 4.8 s | 3.2 to 3.7 s | 2.7 to 3.3 s |
| How long that way out then takes                             | 15 to 17 s   | 18 to 19 s   | 20 to 25 s   |

The longer number is always the rowboat's. A quick boat and a galleon have the same chance, because inside the rings the water holds every boat to one speed and helps the wheel round.

## Questions for you

1. **Swing or haul?** _I recommend swing._ In haul one finds the green part of a bar and stays there; nobody needs the wheel, one looks at the panel, the lines cross, and on a very slow connection it falls apart. Swing gives the helm and the line a job each, all twelve boats lean alike, and it can be played alone. One thing of haul is worth keeping and is in swing already: backing away while it rests.
2. **On the line, push where the boat should go on the screen, or the boat's own left and right?** _I recommend the screen,_ though it differs from sailing: the thing swims towards you as often as away.
3. **May the picture turn after the tow on an upright phone?** _I recommend yes._ A phone shows 24 m across, and the thing with its line is wider. Without turning it swam out of the side. It turns an eighth about every eight seconds. The other way is a much smaller thing.
4. **Is two minutes right,** and is it hard enough? _I would keep the length_ and make the real fight harder with a second kind of mark, not with shorter warnings.
5. **After a strike the crew is down for 2.5 seconds and nobody falls overboard.** _I recommend that:_ swimming after a boat at speed is no fun.
6. **A boat that lets go is not out:** the thing comes round, and one throws again. _I recommend that,_ also for a lost connection, whose line comes off after two seconds.
7. **A player without a boat rides along and has a line of their own.** _I recommend that,_ with the harbour wall of the plan besides.
8. **Gentle, fair or wild?** _I recommend fair._ Gentle is no danger to anybody awake. Wild is right only if the city below is worth being caught.
9. **Is getting out too slow?** From the very edge it takes nearly 20 seconds of steering straight. _I would keep it for now;_ if it bores you, the water can let go sooner once the bow points out.
10. **Going in on purpose: is holding the button good?** It draws the boat in half as fast again. _I recommend it,_ as a wish said aloud.
11. **Whoever touches nothing for 12 seconds is let go,** and so is a boat whose page falls silent for two. _I recommend it._ It does not save somebody who sails in at full speed and puts the phone down.
12. **A guest who jumps off lands on the nearest quay, dry.** _I recommend it._

## What the real things still need

- The reel bar for each hand in place of holding a button, with its gust and its charge. Here everything on the line is one button.
- **More than three boats were not tried.** Each has a hook of its own, and there are three; twenty need another way.
- Boats of other players are drawn about a third of a second late, so a guest sees a mark land up to 3 m from where it counted. The thing itself could be drawn as late for a guest.
- A sound of its own for the whirlpool. It borrows a bowl's.
- Several whirlpools at once, the way down, the suit and the shrine.
- It was seen in Chrome at 1442 x 902 and at 390 x 844, not on a real phone.
