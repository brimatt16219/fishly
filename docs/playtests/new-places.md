# Four plain tests of new places

Task 5.65.3, to be played before any art is made: the swinging tray (Lashings), a neck to fish from (Old Daylight), an isle that goes up (the Dangles) and the round window (the _Half-Pint_). Everything here is plain boxes. It runs only on a development server; players never see it, and it gives no fish, coins or XP.

## How to start them

Run `pnpm dev:phone` and open the address on the phone, or `pnpm dev` on the computer, and come in as a stand-in ("Play without signing in"). Stand on land. A test takes you out to sea, on your own page only, and puts you back where you stood. The weather is always fair there and it is always noon.

- **On a phone:** the button **Places**, over Tests and Demo. Press the same one again to begin anew.
- **On a computer:** add `?touch` to the address for the same buttons, or type a word in the browser's console:

| Button             | Word: `fishly.connection.changeClock(...)`           |
| ------------------ | ---------------------------------------------------- |
| Tray: level        | `{ tray: 'level' }`                                  |
| Tray: wind         | `{ tray: 'wind' }`                                   |
| Tray: two          | `{ tray: 'two' }`                                    |
| Neck: low, high    | `{ neck: 'low' }`, `{ neck: 'high' }`                |
| Neck: walks        | `{ neck: 'walks' }`                                  |
| Isles: tug, pull   | `{ isles: 'tug' }`, `{ isles: 'pull' }`              |
| Window: 8, 12, 16  | `{ pane: 8 }`, `{ pane: 12 }`, `{ pane: 16 }`        |
| Window: lamp       | `{ pane: 12, lamp: true }`                           |
| Window size        | `fishly.placeTest.nextSize()`, without `changeClock` |
| Without a stand-in | `alone: true` beside the neck or the isles           |
| End test           | `{ boxes: false }`                                   |

The great button (space bar or mouse) does everything the hand does; the stick (W, A, S, D) does the rest. A box person stands in for a second player. If somebody else in the same sea presses the same button, they come along in its place.

## The swinging tray

A tray comes up out of deep water, seen from the side, with things on it. Tilted too far, they slide; over the edge, they are lost. Three hauls take about two minutes, each harder than the last, and then it goes on.

1. **Level.** One hand, like the reel's bar: hold and the right end rises, let go and it sinks. It comes up by itself.
2. **Wind.** Hold to wind it up, and it swings more and more. Let go, and it calms. Quick or careful, as you like.
3. **Two.** A rope at each end and a hand on each. Now and then one rope catches (a red mark), and the other has to wait.

**Look out for:** whether you look at the things or at the panel; whether a loss is your own fault; whether you want one more.

Played by stand-ins, 40 hauls each, things kept of the second haul's four:

|                                      | Kept | Seconds |
| ------------------------------------ | ---- | ------- |
| Level: a steady hand                 | 4.0  | 24      |
| Level: reacts to the tilt alone      | 0.2  | 15      |
| Wind: never lets go                  | 2.2  | 14      |
| Wind: careful                        | 4.0  | 35      |
| Wind: winds at the ends of the swing | 4.0  | 24      |
| Two: both only hold                  | 1.0  | 14      |
| Two: both watch each other           | 4.0  | 21      |

They show what is harder than what, not whether it is fun. Level has hardly any middle: one has the knack, or nothing is left. In Wind everybody comes home with something, and there is a trick to find.

1. **Which of the three?** _I recommend Wind,_ with Two at the great cranes for two players. Level is the reel over again, and a beginner loses all of it.
2. **What slides off can be hauled again: is that enough comfort,** or should the last thing always stay? _I recommend leaving it as it is._
3. **Is half a minute for a haul right?** _I would keep it,_ and let heavier hauls be harder, not longer.
4. **Is it good from the side, as if the water were cut open?** _I recommend it._ From above one sees no tilt. It means that each crane has a picture of its own.

## A neck to fish from

A great beast walks round a water. **Stand on its road and stand still.** It stops, bows, looks at you; press **Step up**. It lifts you over the deep and you fish from its head for just under a minute. Then it sets you down.

1. **Neck: high,** nine metres up. Hold to cast, let go to throw, press at the mark.
2. **Neck: low,** three and a half metres.
3. **Neck: walks.** It goes on round the water with you, and takes your line along.
4. Once, run at it.

**Look out for:** whether you can tell where your line will land; whether waiting for it is exciting or dull; whether you mind that you cannot steer it.

1. **Low, high, or walking?** _I recommend walking, six metres up._ High is the finest to look at. But seen from our camera, water in front of you lies _under_ you on the screen, and more so the higher you are. The shadow of the head and the row of dots are what makes it work; the real one must keep both.
2. **The line goes along with the beast.** _I recommend it,_ as on the Dawdler. Otherwise one would cast anew every few seconds.
3. **How long up there?** The design says five minutes; here it is under one. _I would try two._
4. **It walks between you and the camera on half of its round, and hides you as it bows.** _I recommend that it stops only where it comes towards the camera,_ or that its body turns to dots there.

## An isle that goes up

You stand on the red isle with somebody else. Three things to do, said at the top: make your isle go up; get to the blue one; hang the blue one above the red, so that its water, and its fish, fall into the red one's pond.

1. **Isles: tug.** At the post, press as the red weight touches the plate. It clicks. Four good tugs do it, and two people need half the time; a wrong one costs one.
2. **Isles: pull.** Only hold on. Two are twice as quick.
3. Stand on an isle and look, as it goes up.

Bridges join only what hangs level. **The colour of an isle's rim says how high it hangs:** violet, yellow, white. An isle comes down again after 100 seconds, and waits for whoever is on a bridge.

**Look out for:** whether you ever wonder which of two isles is the higher; whether going up feels like going up; whether you find the way without being told.

1. **Tug or pull?** _I recommend tug._ It is the bite from the other side, and two who tug together feel it. Pull is only waiting.
2. **Can you read the heights?** On our camera a higher isle looks like one farther away. Shadows on the cloud, rims in one colour for each height and folded bridges say it here. _I recommend keeping all three,_ and four metres between heights.
3. **An isle in front that goes up hides the lower half of the one behind.** _I recommend laying the real ones side by side,_ and a movable one never close before another.
4. **How long should an isle hang?** The design says three minutes, here 100 seconds. _I recommend three minutes,_ with a few seconds' warning in place of ten.

## The round window

You are in the submarine and see the deep through one round window. Follow the pale chain on the sea bed to three things. Dark shapes are fish: go over one, lie still, and the lamp makes it stop; press to let the line down, and again at the bite.

1. **Window: 8,** then **12,** then **16** metres.
2. **Window size** changes how it is shown: the window always fills the picture and is nearer the smaller it is, or everything is at one scale and a larger window is a larger circle. Try 8 and 16 both ways.
3. **Window: lamp.** A duck has the helm, and you turn the lamp.

**Look out for:** whether eight metres are cosy or cramped; whether you get lost; whether the lamp alone is enough to do for a guest.

1. **Is eight metres enough to begin with?** _I recommend yes, if there is always something to follow,_ such as the chain. Without it one would search blind.
2. **Filling the picture, or one scale?** _I recommend filling it._ At one scale, eight metres are a third of a phone's width, and most of the screen is brass. Filled, a new pane still shows more, because everything steps back. On a phone, 8 and 12 metres can fill it exactly; 16 metres takes two thirds of the width, since pixels are only ever enlarged by whole numbers.
3. **The lamp makes a fish stop.** _I recommend it._ It gives the second player something that matters, and whoever is alone has it straight below.
4. **May a guest press at a bite?** Here anybody aboard may. _I recommend it,_ and a fish for each in the real one.

## What is not in these tests

- No reel fight: a press at the bite lands the fish. No sounds of their own: they borrow the game's.
- The beast is alone. Twelve of them, and the evening ring, are the next thing to try in boxes.
- The sea far below the isles, the ride up in the bobber, the slide down.
- The dark layers of the deep, and more than two people aboard.
- They were played by scripts in Chrome at 1442 x 902 and at 390 x 844, and by the room with two connections. Nobody has held them on a real phone yet.

The rules are in `packages/shared/src/placetest`, with tests, for the real places to grow from; the numbers are in `packages/content/src/placeTests.ts`. The drawing in `apps/client/src/placetest` is thrown away.
