# Fishly visual demo: measured results

Last updated 2026-12-23.

This page holds the numbers the visual demo exists to produce: how fast it draws on real devices, at each quality level, on each renderer. Milestone 0 ends when a mid-range laptop holds 60 frames a second and a mid-range phone held upright holds 30 or more.

**Where it stands.** One computer is measured: the development desktop, which is far faster than the target devices. A mid-range laptop and a real phone are not measured yet. Only the owner can do those, and the steps are below.

## 1. How a measurement is taken

Press `K` in the demo, tap Demo then Measure on a phone, or add `?bench` to the address to start as the page loads. It takes about half a minute. `K` again stops it.

For each quality level in turn (low, medium, high) the demo:

1. Holds the time of day still, so every level draws the same scene.
2. Waits a second and a half for the picture to settle.
3. Times four seconds of ordinary frames.
4. Works out what one frame costs: it draws the frame 2 times over, then 4, then 8, doubling until the device falls well behind its screen, and divides the frame time by the count.

Then it puts the level back as it was and shows the results, with a button to load the other renderer and measure that too.

What each column means:

| Column                 | Meaning                                                                                                                                                             |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Frames a second        | From the average ordinary frame. A screen that refreshes 60 times a second caps this at 60, so on a fast device every level reads the same                          |
| Typical frame          | The middle frame time                                                                                                                                               |
| Slowest 1 in 100       | Only one frame in a hundred took longer. This is what a stutter looks like in numbers                                                                               |
| Cost of one frame (ms) | The time to draw one frame when the screen is not the limit. Under 16.7 ms can hold 60 a second; under 33.3 ms can hold 30. This is the column that compares levels |

**Where the numbers go.** The results show on screen with a Copy button. When the demo is running from `pnpm dev` or `pnpm dev:phone`, they are also sent to the computer running it and added to `docs/results-runs.txt`. They go nowhere else. That file is the raw record; this page is the write-up.

**What is recorded about the device:** the renderer, the picture size, the screen size and pixel ratio, the graphics chip's name where the browser gives one, and the browser's description of itself. Nothing else.

### Measuring on a phone

1. On the computer, run `pnpm dev:phone`. It prints a Network address starting with `https://`.
2. Put the phone on the same Wi-Fi and open that address.
3. The phone warns that the connection is not private. That is expected: the certificate was made on this computer a moment ago, so nothing vouches for it. Choose the advanced or details option and continue to the site. The address is secure so that the phone will allow WebGPU; over a plain address it would only ever use WebGL 2.
4. Tap Demo, then Measure. Leave the phone alone until the results show.
5. Tap the button that measures the other renderer, and wait again.
6. Say so in the next session. The numbers will be in `docs/results-runs.txt`.

A phone slows itself down as it warms up, so the first run after a rest is the best case. Two runs a few minutes apart show whether heat matters.

### Limits of the method

- The cost column is the time for the whole chain to draw one more frame: the game's own work, Three.js and the graphics chip together. It cannot say which of them is the limit.
- Drawing a frame several times over relies on a counter inside Three.js (see `renderAgain` in `PixelPipeline.ts`). If a later release moves it, the demo says the cost could not be measured instead of giving a wrong number.
- Numbers from the built-in browser pane are rough. Its screen refreshes about 56 times a second here, and it slows pages it is not showing.
- One run is one run. Nothing here has been repeated enough to quote a spread.

## 2. Development desktop

Measured 2026-12-19 in the built-in browser pane. Windows 10, NVIDIA GeForce GTX 1080. Dusk (19:30), when the lanterns are lit and light shafts show, which is the heaviest time of day. Picture 233 by 252 game pixels, scaled up 5 times. Three runs, a few minutes apart.

Cost of one frame, in milliseconds:

| Level  | WebGPU, first run | WebGPU, second run | WebGL 2 |
| ------ | ----------------- | ------------------ | ------- |
| Low    | 0.78              | 0.97               | 0.63    |
| Medium | 1.6               | 1.9                | 1.3     |
| High   | 1.7               | 1.6                | 1.4     |

Ordinary frames read 56 a second on every row of every run, with typical frames of 17.9 to 18.0 ms and the slowest 1 in 100 between 18.2 and 20.7 ms. That is the pane's own refresh, not the game.

What this shows:

- **This machine has room to spare.** The heaviest frame costs under 2 ms against a budget of 16.7. That says nothing about a laptop with built-in graphics or a phone.
- **Low costs about half of medium.** Dropping shadows, glow, refraction and the lantern light is where the saving is. This held on all three runs.
- **Medium and high cannot be told apart here.** The two WebGPU runs put them in opposite orders. Light shafts, the larger shadow picture and the wider glow are close to free on this graphics card. Whether medium is worth having as a separate level has to be judged on a phone.
- **The two renderers cannot be told apart here either.** WebGL 2 came out about a fifth cheaper than the first WebGPU run, but the two WebGPU runs differ from each other by as much. Nothing here favours one renderer.
- **Runs differ by about a fifth.** Treat any gap smaller than that as no gap.

### After water reflections were added

Reflections are drawn on high only, so only that row changes. Same machine, same hour, WebGPU.

| Measurement                                                  | Cost of one frame (ms) |
| ------------------------------------------------------------ | ---------------------- |
| High with reflections, four samples taken back to back       | 2.3, 2.4, 2.7, 2.2     |
| High with reflections switched off, the same four times      | 1.7, 1.9, 1.6, 1.9     |
| Full measurement, second run: low, medium, high              | 1.1, 1.7, 2.3          |
| Full measurement, first run after loading: low, medium, high | 0.88, 1.7, 3.6         |

- **Reflections add about 0.6 ms, a third of a high-quality frame, on this machine.** They draw everything above the water a second time.
- **The first run after the page loads can read high.** The 3.6 was not repeated by any later sample. Run the measurement twice and use the second. Since then the cost is taken from the middle frame of each batch instead of the average, which ignores a stall or two.
- An earlier build drew the shadow picture twice a frame with reflections on, and its one run read 2.9 ms. That was fixed before these samples.

### With the dock scene

Measured 2026-12-20, same machine, same hour (19:30), same picture size. The scene is now the island of task 0.7: 144 placed models, about 900 tufts of grass, thirteen lamps. Each renderer was measured twice in a row and both runs are given.

Cost of one frame, in milliseconds:

| Level  | WebGPU, first run | WebGPU, second run | WebGL 2, first run | WebGL 2, second run |
| ------ | ----------------- | ------------------ | ------------------ | ------------------- |
| Low    | 0.59              | 0.61               | 0.27               | 0.28                |
| Medium | 1.1               | 1.1                | 0.54               | 0.62                |
| High   | 1.5               | 1.7                | 0.79               | 0.82                |

- **The full scene costs no more than the test scene did.** The test dock was built from separate shapes, each drawn on its own; the island is far more to look at but is joined into about a dozen.
- **Separate shapes are what cost.** The island's first version kept each kind of model as its own shape, about 60 of them, 277 draws a frame. It read 2.6, 5.0 to 5.6 and 7.8 to 8.2 ms for low, medium and high on WebGPU: three to five times the numbers above. Joined, the scene is 94 draws a frame. Every separate shape is drawn up to three times, for the picture, the shadows and the mirrored picture.
- **WebGL 2 now reads about half of WebGPU.** On both runs and all three levels. Before this scene the two could not be told apart. The high rows are not like for like, since WebGL 2 lights four lamps and WebGPU eight, but low and medium are. Why has not been looked into. It is one desktop; the phone measurement decides which renderer phones get.
- **Eight lamps are too many for WebGL 2 on Windows.** With eight, the page took 21 seconds to show the scene, all of it the driver building shaders; with four, 3 seconds. WebGL 2 is now given four at most. WebGPU with eight takes about 6 seconds from a development server, which is also slow.
- **The large island (task 1.12, part 2) draws about a quarter more than the old corner.** It is about 40 times the ground, with 15 houses and some 250 trees, bushes, flowers and rocks. The page joins it in 40 m cells and skips a cell that is off screen, and only cells near the view cast shadows, since the sun's shadow box is 72 m wide and everything in it is drawn twice. Counted exactly, at the spawn on medium on an emulated portrait phone, where the view is deepest: 210 draws and 171,000 triangles a frame, against 170 and 108,000 for the old corner (main, run beside it the same day). With 24 m cells it was 244 draws. The flat beach and sea floor no longer cast shadows; the cliffs, now a model of their own, still do. Frame costs from the built-in pane swung by about a millisecond between runs, so only the counts are trusted here: on the desktop window 1.1, 1.9 and 4.1 ms for low, medium and high, and on the portrait phone size 3.0 to 3.8 ms on medium against 2.1 ms for the old corner. The phone measurement (task 0.20) will say whether medium still holds 30 a second on a phone.
- **Changing level stalls the picture the first time.** Medium to high for the first time took 6 seconds on WebGPU, low for the first time 4 seconds; going back to either took under half a second. This was not measured before this scene, so it is not known how much of it is new.
- **A fault in the measurement was fixed.** Measuring and then changing the level left WebGPU reporting a destroyed shadow texture on every frame, with reflections drawn wrongly. The cause was in how the shadow picture changed size, not in the scene (see Shadows in `docs/rendering.md`). In `docs/results-runs.txt`, the runs of 2026-12-20 before 06:52 UTC were taken with that fault or with the unjoined scene and should be ignored.

**A correction.** Earlier notes said all three levels cost about 0.2 ms a frame on this machine. That figure was wrong. The old measurement drew the frame many times over, but Three.js draws the scene only once in a frame however often it is asked, so only the last step, scaling the picture up, was being repeated and timed. The measurement now moves Three.js's frame count on between repeats, and the levels come out different, as above.

### Emberjaw Caldera beside Coral Steps

Taken 2026-12-23 (tasks 4.8 and 4.9) with `fishly.measure(24, 10)` at low quality, on a picture the size of a phone held upright (390 by 844), with WebGPU, while the computer did other work. The two places took turns four times, twice each time: the square of Emberjaw, with lava over a third of the picture, cost 1.9 to 3.6 ms a frame, 2.5 in the middle, and the village of Coral Steps 1.7 to 3.5 ms, 3.0 in the middle. So lava costs no more than what it stands in for. No phone has been measured.

### Every place, on a picture the size of a phone (task 4.17)

Taken 2026-12-23 with `fishly.measure(24, 10)` at low quality, in Chrome made to be a phone held upright (390 by 844, three screen pixels to one, touch), with WebGPU, at two in the afternoon in clear weather. The player was stood beside somebody who lives there. The places took turns, three rounds one after another; the two under a roof had their three on their own. Milliseconds for one frame:

| Place                     | Least | Middle | Most |
| ------------------------- | ----- | ------ | ---- |
| Lanternquay, the old quay | 1.8   | 2.7    | 3.0  |
| The Open Palm             | 1.9   | 2.1    | 2.4  |
| Drizzle End               | 1.2   | 1.5    | 2.4  |
| Kettle Rock               | 1.4   | 1.4    | 2.0  |
| The Snuffed Light         | 1.5   | 1.5    | 2.3  |
| Windfall Orchard          | 1.4   | 2.7    | 3.7  |
| Long Legs                 | 1.6   | 2.2    | 2.6  |
| The Whistling Arches      | 1.3   | 2.2    | 2.6  |
| The Dawdler               | 1.5   | 1.7    | 3.3  |
| Coral Steps               | 1.8   | 2.2    | 4.6  |
| Mothwick Wood             | 1.4   | 2.6    | 4.2  |
| Skyglass Flats            | 1.2   | 2.2    | 4.0  |
| The Low Hold              | 0.9   | 1.2    | 1.2  |
| Raftmarket                | 1.2   | 1.9    | 2.4  |
| Quarterholm               | 2.2   | 2.3    | 3.6  |
| Mistmere Fen              | 3.1   | 3.5    | 4.8  |
| Stopclock                 | 2.5   | 2.6    | 3.9  |
| The Weighhouse            | 1.9   | 3.2    | 3.8  |
| Glasswrack                | 1.2   | 2.9    | 4.1  |
| Emberjaw Caldera          | 1.9   | 2.4    | 3.3  |
| Slagwater Cut             | 1.7   | 1.7    | 2.6  |
| The Bellows               | 0.8   | 1.0    | 1.0  |
| Cinderbloom Beds          | 1.5   | 3.0    | 3.1  |
| Kitehook Bluff            | 1.4   | 1.7    | 2.9  |

**No real phone was used.** This is the development desktop, a GTX 1080, while other copies of the project kept its processor 60 to 100% busy, which is why the rounds differ by up to three times. Such a spread is as large as anything between two places, so all the table says is that **no place stands out:** the Fen costs most, about 3.5 ms, the two under a roof least, and the Caldera and all of its neighbours no more than Lanternquay. As a player comes near, the longest that a frame spent building any of them was 24 ms.

### The new Lanternquay against the old (task 5.131)

Taken 2026-12-29 at high quality on a picture of 1280 by 800, at noon in clear weather, with WebGPU on a GTX 1080, five times each with `fishly.measure(24, 8)`. The old island is the commit before the new one was merged, run in the same way right after. Triangles and draws are for one frame with its shadows and its mirrored picture:

| Island | Where             | Triangles | Draws | Quickest | Middle |
| ------ | ----------------- | --------- | ----- | -------- | ------ |
| Old    | The green         | 379,216   | 309   | 4.77     | 8.14   |
| Old    | The market lane   | 384,688   | 327   | 5.34     | 10.68  |
| New    | The pier          | 378,250   | 282   | 8.05     | 8.43   |
| New    | The market street | 413,631   | 336   | 6.08     | 9.08   |
| New    | The workshop yard | 358,444   | 276   | 5.62     | 7.85   |
| New    | The harbour       | 382,641   | 277   | 5.99     | 7.02   |

**The work is level again, the times are not settled.** The new island draws as much as the old, the market street 8% more. Before two savings it drew some 125,000 triangles more at the pier: paving and grass are drawn once and not again for shadows and mirrors, and what stands too far from any water to be mirrored is left out of the mirrored picture (`apps/client/src/scene/mirrored.ts`). **Other work ran on the computer throughout,** and one spot differed by twice between two rounds, so the milliseconds say nothing of which island is quicker. Take them again on a quiet computer.

### Lanternquay with all its people (task 5.115.1)

Taken 2026-12-24 at low quality on a picture of 390 by 844, at 10:00 in clear weather, with WebGPU, four times each with the new people and without them, taking turns in one and the same page. Milliseconds for one frame, the mean of the four, with `fishly.measure(24, 10)`:

| Where                     | Without | With | Draws  | Triangles more |
| ------------------------- | ------- | ---- | ------ | -------------- |
| The market lane           | 2.76    | 3.63 | 65, 75 | 7,458          |
| The green by the old quay | 3.51    | 3.12 | 61, 65 | 5,666          |
| The old quay              | 2.78    | 3.36 | 54, 56 | 5,166          |
| The harbour               | 3.47    | 3.62 | 63, 69 | 6,142          |
| The Spare Blanket         | 3.39    | 3.67 | 62, 70 | 6,958          |
| All together              | 3.18    | 3.48 |        |                |

**It holds:** about 0.3 ms or a tenth more, less than the spread between two runs, and the town stays within what other places cost. Everybody who walks is one shape and one round of patches, so two draws in all; the rest is the four new people who speak. Moving the walkers takes the processor 0.03 ms a frame. **No real phone was used:** this is the development desktop, with other work on it, and the page was a tab in the background whose frames were timed by when the graphics card had done with them. An earlier round the same day in Chrome made to be a phone (three screen pixels to one) had the town before the change at 3.3 to 4.3 ms, 54 to 68 draws.

### Coral Steps with all its people (task 5.115.2)

Taken 2026-12-24 as the table above, in a hidden Chrome made to be a phone of 390 by 844, low quality, 10:00, clear weather: four times each, without and with the three new people who speak and the eight who walk. The washing lines and the table are there in both.

| Where                        | Without | With |
| ---------------------------- | ------- | ---- |
| The village                  | 1.81    | 1.86 |
| The second step              | 1.98    | 1.74 |
| The third step               | 1.65    | 2.05 |
| The table of the two old men | 1.22    | 1.36 |
| All together                 | 1.67    | 1.75 |

**It holds:** less than a tenth of a millisecond more, within the spread between runs. The development desktop, not a phone.

### The wide view at the helm

Taken 2026-12-23 (task 5.1) in Chrome on the development desktop with WebGPU, at 10:00 in clear weather, with `fishly.measure(24, 10)`, and 48 repeats at low, where 24 would only have measured the screen's refresh. The usual and the wide view took turns four times, the first of them changing each time, and each number is the middle two of four. **No real phone was used:** the phone's size was emulated, on a graphics card many times faster than a phone's.

Milliseconds for one frame, usual view and wide:

| Level  | Where       | 1440 x 900, scale 3 to 2 | 390 x 844 at a ratio of 3, scale 5 to 3 |
| ------ | ----------- | ------------------------ | --------------------------------------- |
| Low    | Open sea    | 0.80, 1.29               | 2.04, 2.07                              |
| Low    | Lanternquay | 3.38, 3.69               | 2.05, 2.42                              |
| Low    | Coral Steps | 3.10, 3.28               | 1.36, 1.44                              |
| Low    | Emberjaw    | 3.08, 3.15               | 2.06, 2.58                              |
| Medium | Open sea    | 1.35, 1.81               | 2.23, 2.37                              |
| Medium | Lanternquay | 5.64, 5.71               | 3.02, 4.25                              |
| Medium | Coral Steps | 4.80, 4.97               | 2.71, 2.88                              |
| Medium | Emberjaw    | 5.04, 5.39               | 2.78, 2.71                              |
| High   | Open sea    | 2.30, 3.10               | 3.17, 3.17                              |
| High   | Lanternquay | 5.19, 4.59               | 3.20, 3.48                              |
| High   | Coral Steps | 5.36, 3.93               | 2.67, 2.81                              |
| High   | Emberjaw    | not finished             | 2.85, 3.03                              |

Other work ran on the computer meanwhile. Compare the two numbers of one cell, not one row or column with another: the 1440 x 900 rows by the islands were taken while it was busiest, and two of them even have the wide view cheaper, which it cannot be. High at Emberjaw on 1440 x 900 was still being measured when the page was reloaded.

Counted exactly, at medium on the phone's size, for one frame:

| Where       | Draws    | Triangles        | Pixels of the small picture |
| ----------- | -------- | ---------------- | --------------------------- |
| Open sea    | 78, 82   | 168,868, 222,432 | 120,124, 331,632            |
| Lanternquay | 172, 206 | 337,340, 404,882 | the same                    |
| Coral Steps | 132, 150 | 366,684, 427,708 | the same                    |
| Emberjaw    | 152, 186 | 314,216, 404,408 | the same                    |

- **On this computer it costs little:** mostly between nothing and a third more, and 0.8 ms at the most at high in the open sea, 1.2 ms at worst elsewhere.
- **On a phone it will cost more than that,** and how much is not known. It draws 5 to 22% more shapes and 17 to 32% more triangles, but 2.8 times the pixels. This graphics card hardly notices pixels; a phone's does. Where a phone is held back by pixels alone, the wide view could take up to 2.8 times as long.
- **So low has a smaller step.** Low is given to phones with little memory, and to devices that proved slow at medium. There a phone goes from scale 5 to 4, which is 1.6 times the pixels and 18 m across in place of 24. Low was measured above with the full step, before this was decided. A computer has only the one step, from 3 to 2, and keeps it.
- **A phone that cannot bear it gives it up by itself.** If the quality level is automatic and frames fall under 28 a second while the view is wide, it takes the smaller step, then none, before the quality level is touched.
- **The change itself does not stutter here:** no frame round it took longer than 27 ms while frames took 18 to 26.

**Owner:** on a phone, take a boat out from the old quay, and measure with Demo, then Measure, once ashore and once at the helm at sea. The results panel says the picture's size, so the two can be told apart.

### A large place in parts

Taken 2026-12-23 (task 5.2) in Chrome on the development desktop with WebGPU, at **low quality on a picture the size of a phone held upright** (390 by 844 at a ratio of 3), from a development server, while other work ran on the computer. The place is the proving ground: 400 by 200 m in five bands at five heights, ten parts of 80 by 100 m, 4,500 things (as many to the square metre as Coral Steps), five pools with a fall each, twenty people. **No real phone was used.**

What a frame costs, and what the page carries, standing still:

| Where                          | One frame (ms) | Draws | Triangles drawn | Standing                 | Triangles held | Shapes in memory |
| ------------------------------ | -------------- | ----- | --------------- | ------------------------ | -------------- | ---------------- |
| Coral Steps, the village       | 2.8, 3.4       | 48    | 164,000         | All of it, 7,800 m²      | 116,000        | 14.5 MB          |
| Emberjaw Caldera, by the town  | 2.7            | 51    | 131,000         | All of it                | 58,000         | 7.3 MB           |
| The proving ground, its middle | 2.4            | 53    | 139,000         | 6 of 10 parts, 48,000 m² | 472,000        | 58.8 MB          |
| The same, farther east         | 2.5            | 49    | 174,000         | 6 of 10 parts, 48,000 m² | 471,000        | 58.7 MB          |

- **A frame costs no more than on the islands we have,** because only what is in the picture is drawn, and there is as much in the picture as there.
- **What a phone has to hold goes by the ground near it:** about 1.2 MB of shapes for 1,000 m², and as much again on the graphics card. The proving ground is full from edge to edge and has six times the ground of Coral Steps standing at once. Frostspire as planned has 14,000 m² of ground in all, so about 17 MB if every part stood.

How it is built:

| On the way                                  | Frames, middle and slowest 1 in 100 | The same while building | Slowest frame | Longest step of building |
| ------------------------------------------- | ----------------------------------- | ----------------------- | ------------- | ------------------------ |
| On foot from end to end, 375 m in 117 s     | 16.7, 22.6 ms                       | 16.7, 22.5 ms           | 43.7 ms       | 4.7 ms                   |
| Past its shore in a Racing Cutter at 11 m/s | 16.7, 20.6 ms                       | 16.8, 21.5 ms           | 29.9 ms       | 3.9 ms                   |

- **Building cannot be told from not building.** The slowest frames of both came while nothing was built.
- **A part takes 90 to 460 ms of work in all,** most of it grass, which is kept for the next visit. Spread over frames that is one to three seconds. The first part under a player who is put there was up after 0.7 seconds, and stops the picture for 0.45 of it, in the dark of the change.
- **With the processor slowed six times,** a stand-in for a weak phone, sailing past at full speed was too much: the game itself fell to about 26 frames a second, single steps of building took up to 134 ms, and once a part was not wholly shown until the player was 22 m from it, so it would have been seen to appear. Judge it on a real phone. If it shows there, start parts farther out (`PART_LOAD_WITHIN`) or cut them smaller.

**Owner:** nothing to do until Frostspire stands. Then walk it from end to end on a phone.

### Stormcrown Isles beside Swelter (task 5.22)

Taken 2026-12-24 on the development desktop at 1280 by 800, ten seconds at each spot, counted between the pictures the browser shows. Both hold the screen's 60 a second at every quality; the last column is the time that 95 of 100 frames stay under.

| Spot                  | Quality | Average | Middle  | 95 of 100 |
| --------------------- | ------- | ------- | ------- | --------- |
| Terraces, basins full | low     | 16.8 ms | 16.7 ms | 23.5 ms   |
| Swelter in rain       | low     | 16.7 ms | 16.7 ms | 22.1 ms   |
| Lee Harbour           | medium  | 16.7 ms | 16.7 ms | 17.9 ms   |
| Terraces, basins full | medium  | 16.7 ms | 16.7 ms | 19.7 ms   |
| Terraces in storm     | medium  | 16.7 ms | 16.7 ms | 22.4 ms   |
| Swelter               | medium  | 16.8 ms | 16.7 ms | 19.1 ms   |
| Swelter in rain       | medium  | 16.7 ms | 16.7 ms | 21.6 ms   |
| Terraces in storm     | high    | 16.8 ms | 16.7 ms | 24.0 ms   |
| Swelter in rain       | high    | 16.7 ms | 16.7 ms | 20.9 ms   |

No phone has been measured there.

### The Dangles, with the whole sea below (task 5.68.1)

2026-12-26, on the development desktop, on First Bite at noon, picture 260x563 as on a phone held upright, with nothing else running the game. Two rounds: a frame costs 2.8 and 3.3 ms at low, 3.4 and 4.5 at medium, 4.4 and 6.7 at high, and all hold the screen's 56 a second. At low that is within what the other places cost (1.2 to 4.8 ms, on the table above). The sea from above is a drawn chart, not water. **No real phone was used.**

## 3. Mid-range laptop

Not measured yet. **Owner:** open the demo on the laptop, press `K`, then use the button to measure WebGL 2 as well. If the laptop is not the computer running `pnpm dev`, run `pnpm dev:phone` on that computer and open its Network address on the laptop, as for a phone.

Target: 60 frames a second, so a cost under 16.7 ms at the level the laptop is given (high, or medium with 4 GB of memory or less).

## 4. Mid-range phone

Not measured yet. **Owner:** follow "Measuring on a phone" above, held upright.

Target: 30 or more frames a second, so a cost under 33.3 ms at the level the phone is given (medium, or low with 3 GB of memory or less).

These runs also answer the open question in `docs/rendering.md`: whether phones should use WebGPU or WebGL 2.

## 5. The exit test for milestone 0

| Test                                          | State                                                                                                  |
| --------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| Pixels stay stable while moving               | Measured for the camera in task 0.3. Shadows and motion over time are judged by eye only               |
| 60 frames a second on a mid-range laptop      | Not measured                                                                                           |
| 30 or more on a mid-range phone, held upright | Not measured                                                                                           |
| Owner's choices from the demo                 | Animation style chosen (smooth). Font, text size, tone curve, picture size and phone renderer are open |

## 6. The game server under load (task 1.17)

`pnpm load` starts a game server in a process of its own, with a database in memory, and plays 20 stand-in players in one room, the room's limit. Each joins as a page does, walks onto the pier and fishes with the page's own fishing code: it casts, strikes a third of a second after the bite, steers the reel bar by what it sees, brings the line in and casts again, and says something in chat now and then. `pnpm load slow` puts a connection stand-in between six bots and the server that holds every piece of data for a set time each way, with a fifth more at random, in order, and tries six round trips for two minutes each.

Taken on the development desktop, 2026-12-21. A Railway server is slower than this computer, so read the processor numbers as a lower bound.

### 20 players for 5 minutes

| Measure                              | Result                                                                            |
| ------------------------------------ | --------------------------------------------------------------------------------- |
| Server busy (event loop)             | 1.5% of the time typical, 4.9% at most                                            |
| Processor                            | 1.2% typical, 6.3% at most                                                        |
| Memory                               | 374 MB, at most 447 MB. Most is the built-in database; PostgreSQL online is apart |
| Event loop delay                     | 17 ms at the 99th percentile (Windows timers tick every 15.6 ms), 228 ms once     |
| Traffic per player                   | 0.4 kB a second to the player, almost nothing back                                |
| Casts, bites, fights                 | 204 casts, 192 bites, none missed, 192 fights                                     |
| Fights landed, escaped, lost as late | 188, 0, 0; 4 still on the line when the run stopped                               |
| Joins that failed                    | None                                                                              |

One room of 20 costs the server a few percent of one processor core. The single 228 ms pause, once in five minutes, is most likely the built-in database or memory clean-up; a press waits behind it, and the reel's 2-second allowance covers it many times over.

Taken again for one minute after task 2.3 added a title to what the room sends of each player: busy 1.9% typical and 4.3% at most, event loop delay 38 ms at worst, no bite missed and no fish lost as late. Traffic was 0.6 kB a second to each player; a run this short spreads the cost of joining over less time. The slow-connection run was not repeated, because the reel did not change.

And for one minute after tasks 2.5 and 2.6 added the bobber to what the room sends of each player, and gear and the bag size to what it sends its owner: busy 2.6% typical and 4% at most, event loop delay 80 ms at worst, traffic still 0.6 kB a second, no bite missed and no fish lost as late.

Taken again for one minute after task 2.4 added variants to a landed fish: busy 1.8% typical and 3.7% at most, event loop delay 35 ms at worst, no bite missed and no fish lost as late, 0.6 kB a second to each player. The slow-connection run was not repeated, because the reel did not change.

Taken again for the full five minutes on 2026-12-22, after task 2.10 added the rod in hand to what the room sends of each player: busy 1.1% typical and 3.6% at most, processor 0.6% typical and 5.3% at most, event loop delay 39 ms at worst, 459 MB at most. 212 casts, 202 bites and none missed, 199 fish landed, none lost as late, 0.4 kB a second to each player. The slow-connection run was taken again too: up to a 1-second round trip 87 to 95% of fights were landed, none lost as late and no bite missed; at 1.6 seconds 86% were landed and none lost as late; at 2.4 seconds no bite was hooked, as before.

And after task 2.7 added the weather, the forecast and the season to what the room sends: for one minute, busy 1.8% typical and 3.7% at most, event loop delay 46 ms at worst, traffic still 0.6 kB a second, 58 bites with none missed, and no fish lost as late. The slow-connection run was taken again too, because the weather changes how fish fight; it is below the first one.

Taken again for one minute after task 2.8 added boats, 2026-12-22: with everyone fishing nothing changed (busy 1.5% typical and 3.1% at most, event loop delay 35 ms at worst, 0.6 kB a second to each player, no bite missed and no fish lost as late). The slow-connection run was not repeated, because the reel did not change.

`pnpm load boats` is new with task 2.8: 20 stand-ins each call a rowboat to the old quay, board it and sail round and round, all in one room.

| 20 boats sailing for a minute | Result                                                  |
| ----------------------------- | ------------------------------------------------------- |
| Server busy (event loop)      | 2.6% of the time typical, 3.9% at most                  |
| Processor                     | 2.2% typical, 8.1% at most                              |
| Event loop delay              | 17 ms at the 99th percentile, 23 ms at worst            |
| Traffic per player            | 2.6 kB a second to the player, 0.5 kB a second back     |
| Sailed                        | 255 m a boat on average; the room put none of them back |

This is the most a room can be asked for: every player sailing at once. Taken again the same day, after the steering changed to speeding up, turning and slowing down: 2.7% typical and 3.7% at most, 35 ms event loop delay at worst, the same traffic and distance, and again no boat put back.

Taken again after task 2.9 made the sea ten times as wide, with four islets, and the room began sending each player's sea chart, 2026-12-22. Boats: busy 2.5% typical and 3.6% at most, event loop delay 32 ms at worst, the same traffic, 253 m a boat, none put back. One minute with everyone fishing: busy 1.5% typical and 5.2% at most, event loop delay 33 ms at worst, 0.6 kB a second to each player, 51 bites with none missed, and no fish lost as late. The slow-connection run was not repeated, because the reel did not change.

And after task 2.9 added shoals to the room's shared state and gave each player finds of their own, 2026-12-22. One minute with everyone fishing: busy 1.7% typical and 2.9% at most, event loop delay 24 ms at worst, 0.6 kB a second to each player, 50 bites with none missed, and no fish lost as late. Boats, now with crates and bottles floating in their way: busy 3.6% typical and 5.5% at most, about 1% more than before, event loop delay 24 ms at worst, 2.7 kB a second to each player, 253 m a boat, none put back. The slow-connection run was not repeated, because the reel did not change.

Taken again for the full five minutes after task 2.13 added the aquarium hall, 2026-12-22: busy 1.4% typical and 4.8% at most, processor 0.9% typical and 7.2% at most, event loop delay 72 ms at worst, 826 MB of memory at most and 378 MB typical, 0.4 kB a second to each player. 214 casts, 199 bites with none missed, 195 fish landed, none lost as late. The slow-connection run was not repeated, because the reel did not change.

And for one minute after task 2.14 added what a hall earns and visits: busy 1.9% typical and 3% at most, event loop delay 74 ms at worst, 0.6 kB a second to each player, 52 bites with none missed, and no fish lost as late.

Taken again for the full five minutes after task 2.16 made each player's look larger, 2026-12-22: busy 1.2% typical and 3.2% at most, processor 0.6% typical and 4.1% at most, event loop delay 44 ms at worst, 465 MB of memory at most and 378 MB typical, 0.4 kB a second to each player. 209 casts, 200 bites with none missed, 192 fish landed, none lost as late. The slow-connection run was not repeated, because the reel did not change.

Taken again for the full five minutes after tasks 3.13 to 3.19 added friends, trading, guilds, boards and the watch, 2026-12-23: busy 1.6% typical and 3.9% at most, processor 1.2% typical and 6.9% at most, event loop delay 55 ms at worst, 458 MB of memory at most and 383 MB typical, 0.4 kB a second to each player. 214 casts, 197 bites with none missed, 195 fish landed, none lost as late. The watch flagged none of the 20, which play like people; no stand-in was in a guild.

Taken again for one minute at a time on 2026-12-22 and 23, after tasks 3.10 and 3.11 added parts, the workbench, traps and nets. Every stand-in is now of level 46 with four traps out, so that each catch writes a count for every part and relic of its water. Three runs, on a computer that was busy with other work: busy 2.7 to 3% typical, traffic 0.8 kB a second to each player, no bite missed. In the second and third no fish was lost as late (event loop delay 345 and 83 ms at worst, busy 12.9% and 4.9% at most). In the first, 7 of 53 fights were lost as late, with one pause of 785 ms and the server busy 32% at most: the cause was not found and it did not come back, so look at that number the next time this is run on a quiet computer. The slow-connection run was not repeated.

Taken again for the full five minutes with everything of milestone 3 merged in, 2026-12-23, while four other copies of the project were at work on the same computer: busy 2.2% typical and 11.5% at most, processor 1.9% typical and 11.2% at most, one pause of 492 ms, 851 MB of memory at most and 400 MB typical, 0.5 kB a second to each player. 219 casts, 206 bites with none missed, 201 fish landed and none lost as late.

### Twenty walk

`pnpm load walk 45`, 2026-12-23 (task 5.2): twenty stand-ins that only walk, ten moves a second each, first to and fro on the old quay and then all over the proving ground, 400 by 200 m, dressed for every weather. The computer was busy with other work.

| What                        | On the quay                 | On the proving ground    |
| --------------------------- | --------------------------- | ------------------------ |
| Server busy                 | 5.3% typical, 6.7% at most  | 5.5% typical, 6% at most |
| Processor                   | 6.6% typical, 10.6% at most | 5% typical, 7.5% at most |
| Memory                      | 478 MB at most              | 478 MB at most           |
| Event loop, 99th percentile | 43 ms                       | 20 ms                    |
| Traffic to each player      | 1.5 kB a second             | 1.4 kB a second          |
| Walked, and put back        | 144 m each, never           | 144 m each, never        |

So a large place costs the room nothing extra. The walk map now looks only at what is near a spot, walls among it, which it held against every wall of the sea before: 60,000 steps took 0.6 to 0.8 s, from 1.8 to 2.1, and a boat's clearance near a shore for the first time a fifth of what it did.

### Twenty fight Ithmere

`pnpm load boss 20`, 2026-12-22: twenty stand-ins of mixed skill in one room, each behind a 100 ms round trip, from the rise to the end. The computer was busy with other work. The numbers are from just before friends and trading were merged in.

| What                               | Measured                      |
| ---------------------------------- | ----------------------------- |
| Won and paid                       | 20 of 20, in 388 s            |
| Hits, and times knocked out        | 2.6 and 0.4 each              |
| Lines the room had to set right    | none                          |
| Put back on their way while moving | 0.4 times each                |
| Server busy                        | 2.2% typical, 4.5% at most    |
| Event loop, 99th percentile        | 18.5 ms                       |
| Memory                             | 456 MB at most                |
| Traffic for each player            | 0.4 kB/s down and 0.2 kB/s up |

**Again on 2026-12-23, with everything of milestone 3 merged in** and two other copies of the project at work on the same computer: 20 of 20 won and were paid, in 451 s, with 4.5 hits and 0.9 knock-outs each. The server was busy 2.5% typically and 9.5% at most, its event loop at 17.7 ms at the 99th percentile, with 821 MB of memory at most. The milestone's goal, that a full server can wake and beat a boss, is met.

An earlier run won only 14 of 20 because the stand-ins looked for a way out on every step and held each other up. They look ten times a second now.

On the page, the serpent added about 1.6 ms to a frame at high quality and 1.2 ms at low on the development computer, by the rough measure of `fishly.measure(24, 10)`. No real phone has been measured.

### Twenty fight Orrowen

`pnpm load boss orrowen`, 2026-12-23 (task 5.20), as for Ithmere: twenty stand-ins of mixed skill in one room, each behind a 100 ms round trip, from the rise to the end. Other copies of the project kept the computer busy.

| What                            | Measured                      |
| ------------------------------- | ----------------------------- |
| Won and paid                    | 20 of 20, in 387 s            |
| Hits, and times knocked out     | 4.8 and 1.2 each              |
| Lines the room had to set right | none                          |
| Server busy                     | 4% typical, 11.8% at most     |
| Event loop, 99th percentile     | 20.8 ms                       |
| Memory                          | 476 MB at most                |
| Traffic for each player         | 0.8 kB/s down and 0.2 kB/s up |

The floor is sent whole each time it changes, which is the half kilobyte more than with Ithmere.

On the page, at 1600 by 1000 on the development computer, Orrowen added about 0.4 ms to a frame at high quality (3.1 against 2.7) and at low (1.7 against 1.3), by the rough measure of `fishly.measure(24, 10)` with the whole animal up and with none of it. No real phone has been measured.

### With every place of milestone 4 (task 4.17)

Taken 2026-12-23, with the Caldera and twenty smaller places in the sea, **while other copies of the project kept the computer 60 to 100% busy.** So read the times as an upper bound.

| What             | 20 fishing, 5 minutes                                 | 20 sailing, 1 minute        | 20 fight Ithmere, to the end    |
| ---------------- | ----------------------------------------------------- | --------------------------- | ------------------------------- |
| Server busy      | 3.4% typical, 15.5% at most                           | 3.5%, 4.7% at most          | 3.4%, 9.5% at most              |
| Processor        | 2.5%, 14.3% at most                                   | 3.1%, 7.8% at most          | 2.2%, 12.5% at most             |
| Event loop, 99th | 24 ms, 252 ms at worst                                | 20 ms, 43 ms at worst       | 22 ms                           |
| Memory at most   | 467 MB                                                | 471 MB                      | 477 MB                          |
| Traffic a player | 0.5 kB/s down                                         | 2.6 down, 0.5 up            | 0.4 down, 0.2 up                |
| What came of it  | 194 bites, none missed; 188 landed, none lost as late | 254 m a boat, none put back | 20 of 20 won and paid, in 390 s |

Before milestone 4 the first of these was 2.2% on a computer about as busy. A full room still costs a few percent of one core.

**What the room does by its clock.** Much more follows the clock now than at the end of milestone 3. `pnpm load parts` is new: it stands 20 players about the sea, four each at Skyglass Flats, Mothwick Wood, Slagwater Cut and the Caldera, and times every part from outside. Milliseconds of work in each second:

| Part                                               | ms a second | Longest, ms |
| -------------------------------------------------- | ----------- | ----------- |
| Fish one can see, twice a second (task 5.44)       | 1.69        | 17.0        |
| The shadows of Skyglass Flats, five times a second | 1.59        | 2.2         |
| The boss and what stirs it                         | 0.20        | 0.2         |
| The Dawdler and Raftmarket, moving on and telling  | 0.21        | 0.1         |
| Traps                                              | 0.18        | 1.0         |
| Quests, by where each player stands                | 0.15        | 0.3         |
| Shoals                                             | 0.09        | 1.4         |
| The owner's words, asked for every three seconds   | 0.05        | 0.3         |
| Moths                                              | 0.04        | 0.9         |
| Crates and bottles, the Tide Table, the clock      | 0.11        | 0.1         |
| The other eleven together                          | 0.08        | 0.1         |
| **All of it**                                      | **4.4**     |             |

That is under 0.5% of one core, so nothing had to be made cheaper. The first row was measured on its own later, when all of it came to 3.9. After it the shadows cost most and only while somebody is on the flats; with nobody there they cost nothing. What the parts ask of the database is not in the table but in the server's cost above it.

### Twenty at a hunt

`pnpm load hunt`, 2026-12-23: twenty stand-ins of mixed skill at Yawnshell in one room, each behind a 100 ms round trip, from its coming to its end. Four of them had a rod too weak for it and only yawned. **The computer was all but fully busy with other work** (its processors 88% taken before the run and 100% after), so the worst figures say more about that than about the server.

| What                            | Measured                                |
| ------------------------------- | --------------------------------------- |
| Landed                          | in 174 s: 16 fish for the 16 who pulled |
| Paid for helping                | the other 4                             |
| Lines the room had to set right | none                                    |
| Server busy                     | 3% typical, 32.7% at most               |
| Event loop, 99th percentile     | 43 ms                                   |
| Memory                          | 475 MB at most                          |
| Traffic for each player         | 0.2 kB/s down and 0.1 kB/s up           |

On the page, the Long Lantern with 26 lights added between 0.3 and 1.3 ms to a frame at low quality on the development computer, at a phone's size. At high quality the difference was lost in the spread between readings (6.8 to 10 ms with it, 7.1 to 7.6 without), by the rough measure of `fishly.measure(24, 10)`. No real phone has been measured.

### The reel on slow connections

Before task 1.17, the server allowed a quarter of a second on top of the 1.5-second window for a press at the bite to reach it, and the window was counted on the server. A round trip over about 1.4 seconds lost every bite: at 1.6 and 2.4 seconds every one of 45 bites was missed. Now the page keeps the player to 1.5 seconds on their own screen, the same on every connection, and the server waits 1 second more for the press to travel.

| Round trip | Fights | Landed | Escaped | Lost as late | Bites missed | Bite to fight on screen |
| ---------- | ------ | ------ | ------- | ------------ | ------------ | ----------------------- |
| 0 ms       | 23     | 78%    | 0%      | 0%           | 0 of 23      | 0.37 s                  |
| 200 ms     | 22     | 91%    | 0%      | 0%           | 0 of 22      | 0.64 s                  |
| 500 ms     | 19     | 89%    | 0%      | 0%           | 0 of 19      | 0.94 s                  |
| 1000 ms    | 20     | 90%    | 5%      | 0%           | 0 of 20      | 1.48 s                  |
| 1600 ms    | 20     | 80%    | 10%     | 5%           | 0 of 21      | 2.14 s                  |
| 2400 ms    | 0      | -      | -       | -            | 26 of 27     | -                       |

The bots fight about as well at a 1-second round trip as with none: the reel plays on the page and only the result waits for the server, so delay does not make the fight harder. The landed share moves by a few fights either way from run to run. A typical phone connection is 50 to 300 ms; 1.6 seconds is a very poor one, and there one fight in twenty was lost as late, when the random extra delay and a pause in the bot's own loop added up past 2 seconds. Past a 2-second round trip the game is not playable, as chosen in task 1.6. "Bite to fight on screen" is the time from the bobber going under on the bot's screen to its fight starting there: the reaction plus one round trip, which is what a player on that connection sees.

Taken again after tasks 3.13 to 3.19, 2026-12-23. One join at 500 ms had to be tried again:

| Round trip | Fights | Landed | Escaped | Lost as late | Bites missed | Bite to fight on screen |
| ---------- | ------ | ------ | ------- | ------------ | ------------ | ----------------------- |
| 0 ms       | 22     | 100%   | 0%      | 0%           | 0 of 22      | 0.37 s                  |
| 200 ms     | 22     | 86%    | 0%      | 0%           | 0 of 22      | 0.59 s                  |
| 500 ms     | 21     | 95%    | 0%      | 0%           | 0 of 21      | 0.97 s                  |
| 1000 ms    | 21     | 81%    | 5%      | 0%           | 0 of 21      | 1.49 s                  |
| 1600 ms    | 20     | 85%    | 5%      | 0%           | 0 of 21      | 2.17 s                  |
| 2400 ms    | 0      | -      | -       | -            | 28 of 28     | -                       |

And with everything of milestone 3 merged in, the same day, on a computer that was 87% busy with other work: up to a 1-second round trip 90 to 100% of 85 fights were landed, none lost as late and no bite missed. At 1.6 seconds 3 of 19 were lost as late. To see whether guilds had caused that, `pnpm load slow 1600` was run three times on this version and three times on the one before, taking turns: 2 of 61 fights were lost as late with guilds and 13 of 60 without, nine of those in one run whose connection had dropped. So it is the busy computer, and 1.6 seconds stays the edge of what can be played.

Taken again with every place of milestone 4 in it, 2026-12-23, on a computer that was 70 to 100% busy with other work:

| Round trip | Fights | Landed | Escaped | Lost as late | Bites missed | Bite to fight on screen |
| ---------- | ------ | ------ | ------- | ------------ | ------------ | ----------------------- |
| 0 ms       | 22     | 91%    | 0%      | 0%           | 0 of 22      | 0.40 s                  |
| 200 ms     | 22     | 82%    | 0%      | 0%           | 0 of 23      | 0.61 s                  |
| 500 ms     | 23     | 83%    | 0%      | 0%           | 0 of 23      | 0.97 s                  |
| 1000 ms    | 20     | 90%    | 5%      | 0%           | 0 of 20      | 1.53 s                  |
| 1600 ms    | 21     | 90%    | 0%      | 0%           | 0 of 21      | 2.10 s                  |
| 2400 ms    | 0      | -      | -       | -            | 29 of 29     | -                       |

(What is neither landed nor escaped was still on the line at the end.) As before: nothing is lost up to 1.6 seconds, and past 2 the game is not playable.

Taken again after task 2.7, 2026-12-21, with the weather as it came:

| Round trip | Fights | Landed | Escaped | Lost as late | Bites missed | Bite to fight on screen |
| ---------- | ------ | ------ | ------- | ------------ | ------------ | ----------------------- |
| 0 ms       | 21     | 100%   | 0%      | 0%           | 0 of 21      | 0.43 s                  |
| 200 ms     | 24     | 88%    | 0%      | 0%           | 0 of 24      | 0.61 s                  |
| 500 ms     | 21     | 95%    | 0%      | 0%           | 0 of 21      | 0.95 s                  |
| 1000 ms    | 19     | 100%   | 0%      | 0%           | 0 of 19      | 1.48 s                  |
| 1600 ms    | 21     | 90%    | 5%      | 0%           | 0 of 22      | 2.14 s                  |
| 2400 ms    | 0      | -      | -       | -            | 26 of 28     | -                       |

The same picture as before: nothing is lost up to 1.6 seconds, and past 2 seconds the game is not playable. Three joins in the run needed a second try.

Two things the slow runs showed, neither from the game's own code:

- A join can fail when a request goes out on a connection the server has already closed, before word of that arrives. The page already joins again after a failure, and so do the bots now; one in about 36 joins needed it.
- Twice in the slow runs, at the moment one group of bots left and the next joined, a bot's Colyseus client printed `"refId" not found` while reading the room's state, and carried on. It did not happen with 20 players at full speed. If it shows in a real page's console, it is worth reporting to Colyseus.

Taken again for the full five minutes on 2026-12-25 with everything up to pull request 129 in it: busy 2.6% typical and 7.5% at most, processor 2.5% typical and 12.2% at most, 499 MB at most, event loop delay 80 ms at worst, 0.5 kB a second to each player; 218 casts, 203 bites and none missed, 198 landed, none lost as late. The stand-ins only fish from the pier: a hall full of furniture is not in this.

### Two game servers over one database (task 5.37)

`pnpm load many 30` on 2026-12-25, on the development desktop: 40 bots, two game servers in two processes behind an address that hands each connection to the next one, and a database (PGlite) that both share.

| What                                | Measured                                                                                |
| ----------------------------------- | --------------------------------------------------------------------------------------- |
| Where the bots went                 | 20 on each server                                                                       |
| Each server                         | busy 4.0 and 4.4%, processor 4.7 and 4.6%, 222 and 184 MB                               |
| The database, for both              | 28 statements a second, and next to no words between the servers                        |
| One server killed                   | its 20 were back after 10.1 s typical, 12 s at most                                     |
| Both of the old version drained     | gone after 0.6 s with every player let go; the 40 back after 6.6 s typical, 9 s at most |
| Fish the bots were told they landed | 103, and 103 in the database                                                            |

A real page alone (`many.test.ts`) is back 1.6 s after its server is drained and 8 to 9 s after one is killed: 5 s of that is the wait for a server that does not answer. When all come at once it takes longer, with one server as well: 40 joins in the same moment took 2.8 s typical on one server without the setting and 2.9 to 3.3 s with it. PGlite does one thing at a time, so a real PostgreSQL should be quicker at this; it was not measured.

## 7. The page

### What a page loads before anybody can play (task 4.17)

Taken 2026-12-23 on the finished build (`vite build`), served from this computer the way Vercel serves it: code and lists packed, model files as they are. Chrome was held to its Fast 4G and to a quarter of the processor, as a phone, on a computer that was 100% busy with other work.

| What everybody loads      | On the wire before | Now        |
| ------------------------- | ------------------ | ---------- |
| The game's code           | 0.80 MB            | 0.80 MB    |
| The list of models        | 0.06 MB            | 0.06 MB    |
| 15 files of models        | 12.2 MB            | 1.34 MB    |
| The aquarium's models     | 3.7 MB             | not sent   |
| **Together**              | **16.8 MB**        | **2.2 MB** |
| The models have come by   | 16.2 s             | 5.2 s      |
| The first screen is there | 25.9 s             | 15.9 s     |

- **Model files travel packed now.** They are plain numbers and shrink to a ninth, but Vercel packs only [the kinds of file on its list](https://vercel.com/docs/how-vercel-cdn-works/compression), and a model is none of them. So the build puts a packed copy beside each, and the page unpacks it (`apps/client/src/models/packed.ts`). A browser that cannot do so takes the plain file. All 47 files come to 9.3 MB packed and 48 MB plain.
- **The aquarium's models came for everybody,** since the game begins within 45 m of its doors. Until level 8, when a player gets a hall, they come only within about 11 m of the doors, for whoever goes to visit somebody.
- **Fetched on nearing a place:** each place's own models, 0.05 to 0.4 MB packed, the altar's, the aquarium's and Ithmere's.
- **What is left takes the processor and not the line:** of the 16 seconds, about 2 go by before the code asks for the first model and 8 to 11 in building Lanternquay and the first picture, on a processor slowed to a quarter on a busy computer. The code is one file of 2.55 MB (0.8 packed), a good part of it Three.js.
- The people of all places (0.33 MB) and all bobbers (0.24) still come at the start, though a player meets few of them at once. Splitting them would save about a quarter of the models and needs a new export from Blender, or a bobber that is there a moment later than its line. It was not done.

### The busy islands, before and after the ground was looked up

Taken 2026-12-28 after the owner found the larger islands slow: high quality, 1280 by 800, WebGPU, GTX 1080, a headless Chrome from the development server. The middle frame of 4 seconds, standing still:

| Place            | Before | After |
| ---------------- | ------ | ----- |
| Coral Steps      | 107 ms | 9 ms  |
| Frostspire Reach | 92 ms  | 9 ms  |
| Lanternquay      | 76 ms  | 10 ms |
| Swelter          | 58 ms  | 9 ms  |
| Mistmere Fen     | 20 ms  | 10 ms |
| Lashings         | 17 ms  | 10 ms |

- **The cause was one question,** how high the ground is at a spot, asked every frame for a wild pet, a festival's pole, a creature that asks for things and the marks over the traders. `Footing.topAt` dropped up to 130 lines for each answer, and each line tested every triangle of the land and docks whose box it went through. Drawing itself took about 5 ms.
- **Now `apps/client/src/scene/GroundIndex.ts` sorts each shape once into squares seen from above,** and a spot tests only its own square. The answers are the same: a test holds it against `THREE.Raycaster`, and a player stands at the same height at 26 landings.
- Walking about Lanternquay takes 11 ms a frame, fishing 10 ms, and Coral Steps at 390 by 844 takes 9 ms.
- `K` draws the picture several times over, so it finds what a picture costs and not what the page works out for each frame. A slow place wants the browser's own profiler.

### The new Lanternquay and Simmerdown on a quiet computer (tasks 5.131 and 5.133)

2026-12-29, High quality, WebGPU, noon, clear, the desktop size of the test browser, middle of five rounds of 24 frames, nothing else running. The 9.4 ms noted before for the new Lanternquay were taken on a busy computer.

| Where                              | ms         | Triangles | Draws |
| ---------------------------------- | ---------- | --------- | ----- |
| Lanternquay, the old quay          | 3.63, 4.00 | 349,000   | 253   |
| Lanternquay, below the tackle shop | 3.65       | 331,000   | 251   |
| Simmerdown, Slipper Street         | 3.92       | 280,000   | 145   |
| Simmerdown, by the kettle          | 3.96       | 370,000   | 196   |

### Hollowkeel beside Lanternquay (task 5.133)

Taken 2026-12-29 with `fishly.measure(24, 10)` at low quality, on a picture the size of a phone held upright (390 by 844), with WebGPU, in clear weather at two in the afternoon. The places took turns six times. The computer did other work, so all of the numbers are high and only the comparison counts.

| Place                             | Least | Middle | Most |
| --------------------------------- | ----- | ------ | ---- |
| Lanternquay, the old quay         | 4.1   | 5.7    | 5.8  |
| Hollowkeel, the stern of the ship | 4.5   | 4.8    | 6.7  |
| Hollowkeel, Flotsam Row           | 3.6   | 4.7    | 6.8  |
| Hollowkeel, Sexton's Hill         | 4.0   | 4.9    | 5.3  |

Again on the same day, after the ground between the districts was filled and with the computer to itself, the places in turn five times:

| Place                               | Least | Middle | Most |
| ----------------------------------- | ----- | ------ | ---- |
| Lanternquay, the old quay           | 1.6   | 1.6    | 1.7  |
| Hollowkeel, Flotsam Row             | 1.2   | 1.3    | 1.9  |
| Hollowkeel, Sexton's Hill           | 1.2   | 1.2    | 1.3  |
| Hollowkeel, the Diggings            | 1.3   | 1.4    | 1.8  |
| Hollowkeel, the inquiry in the wood | 1.3   | 1.4    | 1.6  |

### Crookgable beside Lanternquay (task 5.133)

Taken 2026-12-29 with `fishly.measure(24, 10)` at low quality, on a picture the size of a phone held upright (390 by 844), with WebGPU, in clear weather at two in the afternoon. The places took turns seven times. The computer did other work, so only the comparison counts.

| Place                      | Least | Middle | Most |
| -------------------------- | ----- | ------ | ---- |
| Lanternquay, the old quay  | 2.9   | 3.6    | 7.8  |
| Crookgable, Elbow Lanes    | 2.2   | 2.7    | 4.0  |
| Crookgable, the Blind Gate | 2.4   | 2.8    | 5.4  |

At high quality on a desktop picture (1280 by 800) the lanes draw 163 to 192 things and 470,000 to 510,000 triangles, and Lanternquay 294 to 321 things and 410,000 to 420,000 triangles.

### Owlight beside Lanternquay (task 5.135)

Taken 2026-12-29 in the same way, five turns each, on a quiet computer.

| Place                     | Least | Middle | Most |
| ------------------------- | ----- | ------ | ---- |
| Lanternquay, the old quay | 1.67  | 1.67   | 1.74 |
| Owlight, Nightcap Row     | 1.60  | 1.67   | 1.74 |
| Owlight, the Perch        | 1.67  | 1.81   | 1.88 |
| Owlight, over Toadstools  | 1.81  | 1.88   | 2.16 |
| Owlight, a bridge         | 1.88  | 1.95   | 2.16 |

So the two dearest spots cost 0.2 to 0.3 ms more than the old quay. In a second round of four turns, with other work on the computer, the bridge took 2.00 to 2.26, the old quay 1.91 to 3.31 and the market square 1.83 to 2.44. Leaving out the leaves, what glows or the tall trees did not make a frame reliably cheaper.

### Rosewater beside Lanternquay (task 5.137)

Taken 2026-12-29 with `fishly.measure(24, 8)`, five turns at each place, at high quality on a desktop picture (1280 by 800) with WebGPU, at noon in clear weather. Another page of the game may have run beside it, so only the comparison counts.

| Place                                  | Least | Middle | Most | Triangles | Draws |
| -------------------------------------- | ----- | ------ | ---- | --------- | ----- |
| Lanternquay, the old quay, first       | 3.74  | 3.83   | 3.94 | 348,000   | 242   |
| Lanternquay, the old quay, last        | 4.03  | 4.03   | 4.13 | 348,000   | 244   |
| Rosewater, the landing                 | 2.90  | 3.00   | 3.00 | 305,000   | 126   |
| Rosewater, the Lily Banks              | 3.46  | 3.47   | 3.66 | 443,000   | 180   |
| Rosewater, the Mirror Square           | 3.28  | 3.37   | 3.46 | 422,000   | 167   |
| Rosewater, the market                  | 3.56  | 3.65   | 3.75 | 396,000   | 182   |
| Rosewater, the Garden Islets           | 3.00  | 3.09   | 3.19 | 246,000   | 131   |
| Rosewater, the Mirror Square, at 20:36 | 3.37  | 3.38   | 3.47 | 424,000   | 175   |

No spot costs more than the old quay.

The old quarters after they were given the look of the city, taken the same way later that day:

| Place                            | Least | Middle | Most | Triangles | Draws |
| -------------------------------- | ----- | ------ | ---- | --------- | ----- |
| Lanternquay, the old quay, first | 3.74  | 3.84   | 4.03 | 350,000   | 243   |
| Lanternquay, the old quay, last  | 4.02  | 4.03   | 4.12 | 349,000   | 253   |
| Ebb Street                       | 3.09  | 3.09   | 3.19 | 337,000   | 131   |
| The Lowering                     | 3.28  | 3.38   | 3.47 | 301,000   | 152   |
| Long Legs                        | 3.47  | 3.56   | 3.65 | 321,000   | 194   |
| Ebb Street, at 20:36             | 2.89  | 2.90   | 3.09 | 326,000   | 128   |
| The Lowering, at 20:36           | 3.18  | 3.37   | 3.37 | 299,000   | 152   |

Ebb Street and The Lowering once more, after their balustrades had become repeated pieces, taken the same way on the evening of that day. A first round at noon was disturbed by other work on the computer (single turns of up to 11 ms, on the old quay too) and is left out:

| Place                               | Least | Middle | Most | Triangles | Draws |
| ----------------------------------- | ----- | ------ | ---- | --------- | ----- |
| Lanternquay, the old quay           | 4.31  | 4.42   | 4.56 | 349,000   | 245   |
| Ebb Street                          | 3.44  | 3.51   | 4.20 | 368,000   | 161   |
| Ebb Street, again                   | 3.48  | 3.51   | 4.02 | 367,000   | 161   |
| The Lowering                        | 3.48  | 3.66   | 4.93 | 312,000   | 159   |
| Lanternquay, the old quay, at 20:36 | 4.24  | 4.27   | 4.42 | 347,000   | 258   |
| Ebb Street, at 20:36                | 2.97  | 3.04   | 4.09 | 279,000   | 121   |
| Ebb Street, at 20:36, again         | 2.93  | 3.01   | 3.11 | 279,000   | 121   |
| The Lowering, at 20:36              | 3.37  | 3.40   | 3.48 | 305,000   | 159   |

### Burnishaw beside Lanternquay (task 5.138)

Taken 2026-12-29 in the same way (`fishly.measure(24, 8)`, five turns, high quality, 1280 by 800, WebGPU, clear weather). Other work ran on the computer, so each row stands beside the old quay of Lanternquay from the same run, and turns that this work plainly spoiled (the old quay itself at 5.5 to 7.3 ms, the crane once at 6.3) were taken again or left out.

| Place                                   | Middle     | The old quay in that run | Triangles | Draws |
| --------------------------------------- | ---------- | ------------------------ | --------- | ----- |
| Burnishaw, the landing                  | 4.20       | 4.78                     | 209,000   | 163   |
| Burnishaw, under the crane, first turn  | 3.98       | 3.98                     | 328,000   | 183   |
| Burnishaw, under the crane, second turn | 3.73       | 4.20                     | 329,000   | 187   |
| Burnishaw, under the crane, third turn  | 3.91       | 4.24                     | 328,000   | 183   |
| Burnishaw, the fountain court           | 3.33       | 4.85                     | 260,000   | 143   |
| Burnishaw, before the Glass Engine      | 4.20       | 4.78                     | 242,000   | 146   |
| The landing, at 20:36                   | 3.62       | 4.35                     | 208,000   | 161   |
| Under the crane, at 20:36, two turns    | 3.98, 3.95 | 4.13, 4.38               | 342,000   | 206   |
| Brass Row, at 20:36                     | 3.95       | 4.20                     | 268,000   | 178   |
| Before the Glass Engine, at 20:36       | 3.80       | 4.35                     | 251,000   | 153   |

The crane is the dearest spot, and level with the old quay at most. Trains, lifts, crane and airships were moving throughout.

`pnpm load 60` on 2026-12-30, with everything that moves in Burnishaw in the room and other work on the computer: busy 5.9% typical and 18.6% at most, event loop delay 34 ms at the 99th percentile and 235 ms at worst, 1.2 kB a second to each player, no bite missed and no fish lost as late. The room was not measured without the harbour on the same evening, so this says that it is well, not what the harbour costs.

`pnpm load slow` on the same day, three of its six round trips, 6 stand-ins for 2 minutes each, with the slowest taken twice:

| Round trip     | Fights | Landed | Escaped | Lost as late | Bites missed | Bite to fight on screen |
| -------------- | ------ | ------ | ------- | ------------ | ------------ | ----------------------- |
| 200 ms         | 31     | 87%    | 0%      | 0%           | 0 of 31      | 0.59 s                  |
| 1000 ms        | 25     | 100%   | 0%      | 0%           | 0 of 25      | 1.48 s                  |
| 1600 ms        | 24     | 79%    | 13%     | 0%           | 0 of 25      | 2.18 s                  |
| 1600 ms, again | 21     | 95%    | 5%      | 0%           | 0 of 22      | 2.16 s                  |

Nothing is lost as late and no bite is missed. At 1.6 seconds 4 of 45 fights escaped, where 0 of 21 did on 2026-12-23: too few to say that it has become worse, and the cause was not looked for. In the first of those two runs two connections closed while joining, and were tried again.

### The rods of Burnishaw at the reel (task 5.138)

The fights of `pnpm reel` on 2026-12-30, 300 for each fish, played in parts. Each rod has the same 245 fish, every fourth of the game. A cell is the share landed cleanly and the seconds of a fight; every rod landed all of them with all three stand-ins.

| Level | Rod                                  | Sharp       | Steady      | Slow        |
| ----- | ------------------------------------ | ----------- | ----------- | ----------- |
| 60    | One for Each                         | 98.6%, 10.1 | 92.0%, 10.5 | 69.4%, 11.5 |
| 60    | Moonrake                             | 98.5%, 10.1 | 91.6%, 10.5 | 68.5%, 11.6 |
| 62    | **Some Assembly**                    | 100%, 6.1   | 99.4%, 6.2  | 92.9%, 6.6  |
| 66    | **On the Dot**                       | 99.4%, 8.2  | 95.3%, 8.5  | 73.3%, 10.5 |
| 70    | Evening Gun                          | 100%, 6.3   | 99.6%, 6.5  | 93.2%, 7.1  |
| 74    | **Return to Sender**, at first       | 97.8%, 8.2  | 89.3%, 8.5  | 64.1%, 9.5  |
| 74    | **Return to Sender**, as it is now   | 98.0%, 8.1  | 90.0%, 8.4  | 65.1%, 9.4  |
| 75    | Softshoe                             | 99.9%, 9.8  | 99.0%, 10.0 | 91.1%, 10.5 |
| 78    | Slow Waltz                           | 99.9%, 8.8  | 98.9%, 9.0  | 89.7%, 9.4  |
| 80    | Second Knock                         | 96.4%, 10.3 | 86.2%, 10.7 | 56.8%, 12.3 |
| 86    | **Head of Steam**, without its steam | 99.5%, 10.0 | 95.7%, 10.3 | 79.0%, 11.1 |
| 88    | Clearpane                            | 85.4%, 10.7 | 65.2%, 11.6 | 29.8%, 15.6 |

Return to Sender was made stronger: fish 12% heavier, a parcel sent back brings 1.85 s (1.75 before, and 1.86 is the most the rules of a moment allow), and one that lands costs 0.25 s (0.35 before). Its coins went from 12,450 to 13,020 an hour on the Midway Isles, where the Evening Gun of level 70 brings 13,500 in the same run and Some Assembly 12,520. A wider window (0.20 s for 0.17) was tried and left out: it helped only the slow stand-in, since the other two met every parcel in time already. So was luck of 215 for 198, which brought some 14 coins.

### Highlorn beside Lanternquay (task 5.139)

Taken 2026-12-30 in the same way (`fishly.measure(24, 8)`, five turns, high quality, WebGPU, clear weather), at 1600 by 1000. The old quay was measured at the start and the end of both runs.

| Place                           | Middle | The old quay in that run | Triangles | Draws |
| ------------------------------- | ------ | ------------------------ | --------- | ----- |
| Highlorn, the brink             | 3.46   | 3.94, 4.41               | 231,000   | 136   |
| Highlorn, the crest of the arch | 3.38   | 3.94, 4.41               | 120,000   | 94    |
| Highlorn, the landing           | 4.31   | 3.94, 4.41               | 238,000   | 210   |
| Highlorn, the village           | 4.31   | 3.93, 4.50               | 264,000   | 214   |
| Highlorn, by the tarn           | 3.94   | 3.93, 4.50               | 222,000   | 187   |
| Highlorn, the Needle            | 3.19   | 3.93, 4.50               | 119,000   | 77    |
| The brink, at 20:36             | 3.56   | 3.93, 4.50               | 237,000   | 144   |

No spot is dearer than the old quay. From the brink and the arch, where one sees farthest, most of the picture is sea.

### Gracefall beside Lanternquay (task 5.140)

Taken 2026-12-31 in the same way (`fishly.measure(24, 8)`, five turns, WebGPU, clear weather, 11:00), at 1280 by 800, with everybody and the maze in it.

| Place                            | Middle, high | The old quay in that run | Triangles | Draws |
| -------------------------------- | ------------ | ------------------------ | --------- | ----- |
| Gracefall, by the long pool      | 4.35         | 4.85, 4.82               | 284,000   | 167   |
| Gracefall, the rose court        | 4.53, 4.67   | 4.85, 4.82, 5.11         | 358,000   | 174   |
| Gracefall, the edge of the floor | 4.59, 4.49   | 4.31, 4.49, 4.68         | 402,000   | 206   |
| Gracefall, on the terrace        | 4.49         | 4.31, 4.49, 4.68         | 447,000   | 210   |
| Gracefall, before the gallery    | 4.58         | 4.31, 4.49, 4.68         | 365,000   | 191   |

It is level with the old quay. Two things brought it there: grass and small flowers are drawn once, with no shadow and no mirrored picture (409,000 triangles by the long pool before, 284,000 after), and a fifth of the meadow is gone. At medium quality the still waters mirror nothing: with it the terrace took 4.6 ms, where the quay takes 2.9.

At medium, beside the old quay in the same run: the quay 3.25 and 3.00, the ballroom 2.75 and 3.00, the terrace 3.49 and 3.00, the pool 3.00 and 2.75 ms.

### Glowering beside Lanternquay (task 5.143)

Taken 2026-12-31 at 1920 by 1080, WebGPU, 10:00, three medians in ms at each spot (`fishly.measure(40, 12)`), with nobody else's game open. The quay was measured again and again in the same run.

| Place              | High             | Medium                                               |
| ------------------ | ---------------- | ---------------------------------------------------- |
| Old quay, all runs | 4.97 to 5.95     | 5.16 to 7.76, at the end 3.59 to 3.64                |
| The landing        | 4.39, 3.90, 4.00 | 2.62, 2.29, 2.27                                     |
| The Prickles       | 3.87, 3.95, 4.01 | not taken                                            |
| The Brow           | 3.80, 3.95, 3.91 | 2.43, 2.39, 2.33                                     |
| The Violet Nave    | 2.67, 2.45, 2.07 | 4.00, 3.77, 3.52                                     |
| The Wet Curtain    | 2.13, 2.09, 2.06 | 2.27, 2.30, 2.23                                     |
| The Garden         | 2.22, 2.25, 2.32 | 2.26, 2.32, 2.26                                     |
| The Points         | 2.33, 2.30, 2.25 | 2.27, 2.17, 2.42                                     |
| The Winding Well   | 2.06, 1.98, 2.06 | 2.00, 1.94, 2.01                                     |
| Inside of an Egg   | not taken        | 2.01, 2.04, 2.12                                     |
| The Breathe-In     | not taken        | 2.03, 1.81, 1.88                                     |
| The Damp Parlour   | 2.13, 2.20, 2.06 | 2.20, 2.16, 2.12                                     |
| The Lit Shallows   | 3.74, 2.67, 2.25 | 2.83, 3.40, 6.19; 3.82, 3.69, 2.17; 3.72, 3.39, 3.93 |
| The Wrong Siding   | 2.06, 2.20, 1.97 | 2.14, 1.98, 2.10                                     |
| The Dark Reach     | 2.23, 2.17, 2.23 | 2.10, 2.14, 2.13                                     |
| The Crossed Beams  | 2.22, 2.04, 2.12 | 2.14, 2.33, 2.04                                     |
| The Last Light     | 2.19, 2.17, 2.25 | 2.20, 2.16, 2.16                                     |

The Shallows had once taken 7 to 9 ms at medium. In turns with the quay (6.84, 6.07, 5.16; 6.61, 5.88, 6.00; 7.76, 7.19, 6.52) they were cheaper than it each time but for one median, so that was other work on the computer. No place of the island costs more than the quay. No phone was measured.

### Duskquill beside Lanternquay (task 5.143)

Taken 2026-12-31 at 1920 by 1080, WebGPU, high, three medians at each spot (`fishly.measure(40, 12)`), outside only. The computer had other work. Medium and the rooms of the castle are not measured yet.

| Place                | High                |
| -------------------- | ------------------- |
| Old quay, at the end | 9.05, 7.03, 7.31    |
| The market           | 13.47, 12.39, 13.19 |
| The landing          | 7.66, 11.11, 11.87  |
| The court            | 10.82, 10.85, 9.64  |
| The forecourt        | 9.53, 9.33, 13.36   |
| The castle door      | 13.95, 11.55, 11.16 |
| The west side        | 8.60, 11.87, 10.93  |
| The lost wing        | 10.75, 11.38, 9.43  |
| Skyglass Flats       | 8.56, 8.49, 9.01    |
| Down by the water    | 8.49, 8.84, 8.98    |
| The crag             | 7.93, 7.03, 6.26    |
| Old quay again       | 7.10, 10.82, 10.02  |

The quay itself went from 7.0 to 10.8 ms within the run. Most of the island lies in that range or a little over it; the castle door and the forecourt have single values up to 14 ms and want a second run on a quiet computer.

### Thunderhearth beside Lanternquay (task 5.142)

Taken 2026-12-31 at 1920 by 1080, WebGPU, 10:00, three medians at each spot (`fishly.measure(40, 12)`), with the last models. The computer had other work, and the quay itself went from 5.1 to 8.3 ms within one run, so single numbers say little here. Read each against the quay before and after.

| Place                | High                | Medium            |
| -------------------- | ------------------- | ----------------- |
| Old quay, at the end | 8.00, 8.70, 8.07    | 5.57, 6.16, 5.90  |
| The market           | 4.63, 5.64, 5.39    | 4.04, 3.97, 4.18  |
| The landing          | 7.20, 6.23, 9.56    | 4.18, 6.82, 4.07  |
| Emberwick            | 5.85, 7.24, 11.11   | 11.03, 6.12, 5.95 |
| The lake of lava     | 9.67, 16.20, 12.84  | 5.78, 5.53, 5.64  |
| The Glasswood        | 12.08, 8.35, 10.93  | 7.86, 4.49, 4.11  |
| Copperwood           | 10.54, 10.27, 10.44 | 3.65, 3.65, 3.55  |
| The Organ            | 9.36, 7.48, 9.29    | 4.77, 3.24, 3.58  |
| The garden           | 8.94, 10.02, 8.77   | 3.24, 3.55, 3.72  |
| The shoulder         | 6.37, 6.58, 7.03    | 3.90, 5.05, 5.43  |

The lake was measured again at high in turns with the quay: quay 9.64, 12.09, 10.16; lake 6.79, 6.96, 6.09; quay 7.38, 6.89, 6.12; lake 8.70, 6.93, 8.67; quay 8.11, 8.00, 7.86. Without the storm cloud the lake took 5.88, 6.33, 5.67, and without the bolts, steam and falls as well 7.48, 5.29, 5.88. So the lake is about level with the quay, and the storm costs less than the runs differ. Copperwood, the garden and the Glasswood at high were above the quay in the one run there is, and want a second one on a quiet computer.
