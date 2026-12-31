# Fishly rendering plan

Version 0.1, 2026-12-17. Nothing is built yet. Starting values here are for the visual demo (milestone 0) to test and correct.

This document does two things: it describes how a frame is drawn, and it goes through the owner's full graphics checklist and gives each item a verdict.

## 1. What shapes every choice

The goal is a game that looks gorgeous. For this style that means stable pixels, strong light and colour, and beautiful water. Three facts decide which techniques help.

**It runs in a browser.** The renderer is Three.js. Its newer WebGPU renderer falls back to WebGL 2 when WebGPU is missing. Browsers do not offer hardware ray tracing or the graphics-card makers' upscalers, so those are unavailable, not just expensive. Phone performance of the WebGPU path is unmeasured; the visual demo must test it on real phones.

**The picture is drawn small.** The world is drawn at roughly 640 by 360 and scaled up. That is about one ninth of the pixels of a 1080p frame, so effects that cost per pixel are cheap. But fine surface detail cannot be seen at this size, and anything that smooths the image over time blurs the pixel art.

**The camera has no perspective and looks down at an angle.** Three consequences:

- The sky is never on screen. It appears only as light colour, cloud shadows and reflections in water.
- Things do not shrink with distance, so most level-of-detail work has nothing to do.
- The visible area is small and box-shaped, so one shadow map covers it.

## 2. How a frame is drawn

1. **Shadow pass.** One shadow map for the sun or moon, fitted to the visible area and snapped to its own pixel grid so shadow edges do not crawl.
2. **Reflection pass** (high quality only). The scene mirrored about the water surface, at low resolution.
3. **Main pass.** The world drawn at low resolution into colour, depth and surface-direction buffers. Materials use stepped toon lighting.
4. **Water.** Uses the colour and depth behind it for refraction, depth colour and foam.
5. **Outlines.** One pass compares each pixel's depth and surface direction with its four neighbours. Depth differences draw dark outlines. Convex edges get a light highlight.
6. **Atmosphere.** Height fog, then light shafts on high quality.
7. **Colour.** Tone mapping, then a colour grade chosen by area and time of day.
8. **Scale up.** By a whole number, shifted by the fraction of a pixel that the camera snap removed, so movement is smooth and pixels stay stable.
9. **Full-resolution finish.** Soft glow on high quality, vignette, then the HTML interface on top.

### Stable pixels

The camera position is snapped to the low-resolution pixel grid along its own right and up directions. That stops the picture creeping as the camera moves, but makes movement stepped. The leftover fraction is then applied as a shift of the scaled-up image, which restores smooth motion. This works because, without perspective, every pixel moves by the same amount.

**Turning and zooming (the owner's choice, 2026-12-24).** A player turns the camera to any angle with the right mouse button or a finger (`apps/client/src/input/CameraInput.ts`). While it turns the picture shimmers; as soon as it stands, the pixel grid lies along its own axes again and the picture is as still as at 45 degrees, only with rougher edges on whatever was built square. So a button sets it straight, with a short turn to the nearest 45 degrees (`CameraRig.straighten`). Zooming is another whole scale and never anything between: a step of the wheel is a cut (`view/WideView.ts`). The farthest is the wide view, as many pixels as the quality level may draw, and the nearest twice the usual scale. The step chosen ashore is kept in the browser under `fishly.zoom`; one chosen at the helm is for the helm. Rooms, fights and close-ups keep the usual scale, as they are framed for it.

Unknown until the demo: whether moving characters and boats also need snapping, and how much hand-tuning outlines need per area. The article that inspired this look says a perfect outline for every model and angle is probably not possible at this resolution.

### The wide view and the flight

**The wide view** (task 5.1, `apps/client/src/view`). Whoever steers a boat, and whoever sails along while it is under way, sees more of the sea: about 45 m across in place of 30 on a 1440 by 900 screen, 60 in place of 40 on a 1080p one, and 24 in place of 15 on a phone held upright.

- **It is a smaller whole scale, not a zoom.** The world keeps its 16 pixels a metre and a character its 29. Each game pixel covers fewer screen pixels: 2 in place of 3 on a computer, 3 in place of 5 on a phone. So nothing is blurred, resampled or drawn by a second rule, and everything that counts in game pixels, such as outlines, sparks, rain and auras, needs to know nothing of it.
- **`chooseWideScale`** takes the smallest whole scale that draws no more than a set number of times the usual pixels (`WIDE_MOST`, for each quality level) and never 1, as pixels of the screen's own size are no pixel art. A screen whose usual scale is 2 therefore has no wide view; it already shows the most of all.
- **The change is one cut, made into a movement by its frame.** The cut falls at a moment the player makes: as they take the helm, or as the boat leaves its landing. On the new picture everything past where the old one ended is dim, with an edge of dots by the ordered pattern, and that edge moves out over the new sea in six steps of a fifteenth of a second. Coming back it draws in first, in three, and then the picture is cut. It is one line in the last step of the frame (`veil`). With less motion asked for in the system there is the cut alone. Going through the scales between (5, 4, 3) was left out: a computer has none between 3 and 2, and on a phone it is two cuts for one. An arrow to a place goes as soon as its shore is in the picture, not only its middle.
- **What follows it.** The camera stands farther off in a tall picture, or towers at its foot would be cut by it; the sun's shadow box grows from 72 m to what the picture reaches, in steps of 8, with the same shadow picture, so shadows at sea are a little coarser; the sheet of the sea grows from 96 m in the same way; fog clears and thickens as many times farther off as the picture is wider, so that it hides as much of the picture as before. Whatever is left out when far away goes by one number, `SEEN_FAR` in `view/seen.ts`, 62 m. Small places are built from 110 m in place of 90. A test looks at the whole sea and asks that whatever lies within 92 m is always among the places being built.
- **It is the first thing given up.** If frames turn out slow while it is open, and the quality level is automatic, the wide view takes a smaller step, then none, for that visit, before the quality level is lowered.

**The flight over a place** at the first landing (`FirstLanding.ts`, `flight.ts`). The camera's focus goes along a curve through the stops of the place at an even pace, eased at both ends, rests a second at the last, and comes back. It is the focus that moves and nothing else, so tilt, turn and the pixel grid hold as ever. It is flown in the wide view, where most small islands fit whole in the picture, and fog and lying mist part round what the camera looks at instead of round the player. Its time is counted in frames of a tenth of a second at most, so a stall while an island's shaders are built cannot swallow it.

### Starting values

| Setting                       | Value to test first                                                    |
| ----------------------------- | ---------------------------------------------------------------------- |
| Internal size, desktop        | 640 by 360, scaled 3 times on a 1080p screen                           |
| Internal size, phone portrait | About 234 by 506, scaled 5 times                                       |
| Rule                          | Whole-number scale that puts the short side between 220 and 400 pixels |
| World scale                   | 16 pixels per metre; a character is about 29 pixels tall               |
| Camera pitch                  | 30 to 35 degrees below horizontal                                      |
| Camera turn                   | Free, and to the nearest 45 degrees at a press                         |
| Frame rate target             | 60 on desktop; 30 or more on phones                                    |

### What the visual demo has settled so far

- **The sun and moon never drop below 34 degrees.** Lighting is stepped, so flat ground changes band when the light passes 30 degrees. Below that the whole scene would dim in one jump. A high light also keeps shadows short.
- **The sun and moon move in ticks,** 20 per game hour. Each move redraws every shadow edge, so continuous movement would make shadows shimmer.
- **The sun and moon swap while both are dark,** at 06:00 and 20:00, so the change of direction is never seen.
- **The sea takes about half its brightness from the sky colour** and half from the sun. Lit only by an orange sunset it turned muddy brown.
- **Lanterns light the ground in three hard-edged rings** instead of a soft fade, which keeps their light in flat steps like everything else. They cast no shadows.
- **Mist and the colour wash are applied to the small picture,** before it is scaled up. Mist is placed by height above the sea, worked out from each pixel's depth.
- **Fish portraits are the 3D model drawn into a tiny picture of its own,** 128 by 80 pixels, read back from the graphics card and finished on the processor: pixels are made fully solid or empty and a one-pixel outline is added. The interface is HTML, so this is how a 3D fish gets onto a card. A portrait has its own fixed lights and ignores the time of day.
- **Fish seen in the water are flat outlines laid over it** (task 5.44, `apps/client/src/passers`), and not models under it, which would make the water above them look shallow and pale. Each outline is some 20 to 50 triangles with hard edges, all fish of one kind drawn in one go. The camera has no perspective, so a shape can be moved towards it along the line of sight, over every wave, without moving on the screen; and it is put on whole game pixels, points one of 32 ways and changes 9 times a second, so nothing creeps or shimmers. By day they darken the water, by night the moon is on their backs, and in lava they are hotter than its crust. The same shapes do in the sea, in pools, streams and lava. Until task 5.44 the sea's shader drew up to 16 dark ovals itself, by a loop in every pixel of water, whether there was a fish or not; that is gone.
- **One wind drives everything that sways.** It has a direction, a strength, and gusts that travel downwind in wavy bands. Grass, reeds and trees read the same wind, and game code can ask it for the push at any spot. The sea's waves do not follow it yet.
- **Short grass is left out of the outline pass.** Tufts are drawn after everything solid and leave no depth behind, so a lawn reads as texture and not as hundreds of outlined objects. Reeds are tall enough to be things, so they keep their outline and cast shadows.
- **Grass is lit as if it faced straight up,** on both sides of every blade, so a tuft takes exactly the light and shadow of the ground under it. A gust shows as a lighter band rolling across the field.
- **A tree's leaves rock as one piece.** Bending each corner separately would warp the flat facets; moving the whole clump keeps its shape.
- **Splash droplets are single game pixels,** simulated on the processor (at most 96) and drawn in one call. They are lit, so they dim at night, and are drawn brighter than white because the outline pass darkens anything that small.
- **A fish is built straight and then bent** (task 2.10, `apps/client/src/fish`). `build.ts` and `parts.ts` make the body, fins, horns, quills, wings and arms as if it were straight, and `Spine` moves every corner onto the design's curve, so an eel, a seahorse and a sash need no code of their own. Each corner also carries how far along it is, how much it sways and how much it flaps, so one shader swims them all. The outline an aura follows is measured from the finished triangles (`SideView.ts`).
- **Fish patterns are flat colours per facet,** not textures. Dots are the exception: small flat pieces laid just over the skin, so that they stay round. Stripes, bars and spots come out chunky, which suits the pixel size, and cost nothing to draw.
- **A variant is a look laid over any fish,** made of parts that are data: colours mixed in, patches of facets, light, a shimmer and see-through. A coat goes over the fish's own colours and a Blessed look over both; Shiny turns the fish's own colours first and keeps a fifth of them under a coat. Glowing patches brighten and dim in four steps. The same model is used in the world and for portraits.
- **A see-through fish is drawn two ways.** In a portrait all of it has one flat strength, which the finished sprite is given (`fish/sprite.ts`). In the world it is blended evenly and still writes its depth, so it keeps one whole outline.
- **Auras are painted pixel by pixel, not by a shader** (`apps/client/src/aura`). A painter is given the fish's outline and draws 12 steps a second into two small pictures, one that goes behind the fish and one in front: halos in three flat bands, flames, lightning, smoke, rays, circling shapes and so on, fifteen kinds in all, each a line of data. Every kind draws itself smaller where the fish leaves little room, so none is ever cut off by the edge of its picture; a test checks every look. The card and the book lay the fish between the two halves. In the world they are two flat pictures 88 by 80 pixels that face the camera, lined up with the picture's own pixels, kept out of the depth picture and given to the glow picture. A step costs a processor about 0.2 to 1.5 ms in the world and 2 to 8 ms on the card, on the development computer.
- **Fish share their shaders.** What differs between species and variants is given as numbers, never written into the shader's text, or each would need a shader of its own built at the moment of the reveal, which stopped the picture for up to 1.4 seconds. Three fish nobody sees (`fish/StandBy.ts`) are drawn for three frames as the page loads and when the quality level changes, so that all of them are built by then. After it the longest pause at a reveal was about 0.1 seconds in the built-in browser.
- **Glow is a second picture of only what gives off light.** A material is marked as glowing with a colour and strength; the world pass writes those into a third output next to colour and normals, which is black everywhere else. That picture is blurred across and down at the small size (nine game pixels each way) and added on top after scaling up. Lantern glass, the hut window, glints on the water and the band of light on a Shiny fish glow. Nothing is picked by brightness, so pale sand or white foam never glows by accident.
- **Glow can be soft or made of pixels.** Soft reads the blur smoothly over the scaled-up picture, so halos are smooth while everything else stays crisp. Pixel reads it once per game pixel, so the halo is blocky too. Soft is the default; the owner has not yet chosen between them.
- **Light shafts are rays laid over the picture, not objects in the world.** They slant in from the side of the screen the light comes from, brightest at the edge they enter by, widen a little as they go, and fade out before they land. Each has a bright core and a dimmer edge, in four hard levels. There are two sets, wide and thin, each ray coming and going on its own over about a minute. A ray mostly brightens what is behind it and adds only a little pale haze. A few single pixels twinkle inside the rays like dust. Rays are placed by where a pixel is on screen and slide with the world as the camera moves, so they hang in front of everything and nothing in the scene cuts them. They do not read the shadow map.
- **Rays always slant.** Their lean is the light's true angle on screen, held between 24 and 58 degrees from straight down. Straight down they look like pillars. While the light passes straight down the screen they fade out for a moment so they can change sides unseen. Rays are strongest when the light is low and the cloud is broken.
- **Two versions of shafts that did not work.** The first drew wide endless bands of pale haze. They read as fog, and the whole pattern turned each time the sun took one of its small steps, which showed as skipping; rays now follow the light smoothly. The second stood each beam on a spot on the ground with a pool of light under it, cut by the shadow map. That was closer to real light and looked like pillars: a shape with the same width all the way up, brightest at its base and tied to the ground, reads as a solid column.
- **Interface pixels are bigger than world pixels.** One interface pixel is the whole number of screen pixels nearest to three screen points, so a button is the same size in the hand on any screen: 6 screen pixels on a phone with a pixel ratio of 2, 9 at a ratio of 3. World pixels on the same phone are about half that. Buttons are drawn in code as small grids of colour and painted with each interface pixel as a solid square, on a canvas laid out at exactly its own pixel count, so the browser never scales them.
- **The edges of HTML boxes are pictures.** A style sheet can only draw straight lines and smooth curves, so `apps/client/src/ui/frames.ts` draws a line with cut corners for panels, a key on a foot for buttons, one pressed down and a few more, each about seven pixels across, at the size of a pixel of text (`--px`). The style sheet cuts each in nine and lays it round boxes of any size with `border-image`; since a picture is drawn at the screen's own pixel count, nothing is scaled, also at a ratio such as 1.25. Mouse pointers come from the same file.
- **The game canvas is laid out at exactly its own pixel count too.** Sized to fill the window by the style sheet, a phone browser can stretch it by a fraction when its address bar shows or hides, and game pixels stop being square.
- **Thumb controls.** A stick 36 interface pixels across (108 points), a cast button of 28 (84 points) and small ones of 17 (51 points), one of which sets the camera straight. The stick ignores the first fifth of its travel, then pushes evenly up to full speed. Seen only in an emulated phone so far.
- **The font is drawn in code.** Each letter is a few rows of filled and empty pixels: seven rows from the top of a capital to the baseline, two more for tails, and letters of different widths. Text is set into a grid of colour numbers, like the buttons, and painted with each text pixel as a whole number of screen pixels. The sample menu is one such grid: panel, list, wrapped text and buttons. It sits on a canvas laid out at exactly its own pixel count, at a whole-pixel position.
- **Two candidate fonts.** Regular has capitals five pixels wide and small letters mostly four. Narrow has capitals four wide and small letters mostly three. Both cover every character on a keyboard, with digits of one width so numbers line up.
- **Three text sizes to compare,** given as how many screen points one text pixel covers: 1.5, 2 and 3. A capital is 7 text pixels tall, so those are capitals of about 10, 14 and 21 points. On a 375-point phone, a line of the sample menu holds about this many characters:

  | Text pixel | Regular | Narrow |
  | ---------- | ------- | ------ |
  | 1.5 points | 46      | 50     |
  | 2 points   | 37      | 46     |
  | 3 points   | 24      | 30     |

  At 1.5 points the panel is at its widest, which is why Narrow gains little there. 1.5 points is also the size of a world pixel on that phone, so text at that size sits on the same grid as the game.
- **Still to settle with the font.** The thumb controls use 3-point pixels while menus may use 2 or 1.5, so two pixel sizes share the screen. Once the owner picks the text size, the buttons should be redrawn to match. The real interface is planned as HTML; the likely way to keep text crisp there is to let HTML do the layout and draw each run of text onto its own small canvas with this code.
- **What is off costs nothing.** Switching glow or shafts rebuilds the last step of the frame, so their passes are not drawn at all when off. On the development desktop one frame costs between 0.12 and 0.18 ms to draw from one run to the next, and neither effect changed that by more than the noise. A weaker graphics card has not been measured.

**Weather and seasons (task 2.7).** All of it is in `apps/client/src/weather`, and `looks.ts` holds the numbers for each.

- _Falling things_ (rain, petals, seeds, leaves, snow) are one instanced draw each. The graphics card places every one from its number and the time, in a box fixed to the screen that slides with the world, on whole game pixels.
- _Rain landing_ is rings on the sea in the water's own shader, and single pixels that flash on whatever faces up, in the outline pass.
- _Fog_ is clear for 6.5 m round the player, so a cast can be seen, and thickens to 19 m in seven flat steps with the dot pattern between them. No light shafts are drawn in fog or rain.
- _The sky's sights_ cannot be in the sky, which the camera never sees, so each is shown by what it does to the world. A **rainbow** splits the light shafts into six flat bands, wider and lit for longer than usual, at any hour of the day and at every quality level: shafts are switched on for it at medium and low, and off again after. The **northern lights** lie in the sea as its reflection of them: curtains brightest along their upper edge, fainter toward the player in three flat steps, pushed about by the ripples, with the soft light on the land turning slowly between green and violet. Both belong to the world and stay put as the player walks.
- _A version that did not work:_ a bow and curtains painted on an upright sheet a few metres beyond the player. It was always in the middle of the picture and followed the player about. Only lightning, gone in a fifth of a second, is still drawn so.
- _Lightning_ lights the scene in two short steps, 9 to 24 seconds apart, and a bolt is drawn only where it strikes sea. "Less flashing" in Settings turns off both and leaves the thunder.
- _Sparks_ are now drawn after the sea. Before, the sea was painted over any spark in front of it.

### How scenery is modelled

Decided by the owner on 2026-12-19: scenery is built in code, in Blender, with no asset packs. The aim is hundreds of models, and in time thousands.

- **A model is a short script.** `tools/models` holds a kit of shape tools and one function per model. `pnpm models` runs them in Blender and writes one file per group of models, plus a catalogue, into `apps/client/public/models`. `tools/models/README.md` has the details.
- **One palette.** Models are painted only with named colours from `apps/client/src/models/palette.json`, which the game's ground uses too. A test fails if a built model has any other colour.
- **Colour is stored at each corner, not in textures.** Every model shares one material, so there is nothing to load but shapes.
- **Four kinds of surface.** Solid; leaves, which sway in the wind; lamp glass, which glows at dusk; and windows, which light up at dusk. Each kind is one shared material in the game.
- **Small by design.** At 16 pixels a metre, detail under about 7 cm cannot be seen. The first 39 models average about 120 triangles, the largest is the island's shore at 468, and a test caps a model at 600 and a piece of land at 2,500.
- **The land is a model too.** The dock's island is two models, the shore with its sea floor and the green on top of it, made with a tool that slopes an outline down to a wider foot. Nothing in the scene is built in the game's own code any more.
- **A scene is a list.** `apps/client/src/scene/dockLayout.ts` says which model stands where, which way it faces and how big. A test checks that every entry names a model that exists and that the dock sections meet without gaps.
- **Scenery that stays put is joined.** What costs time is not triangles but separate shapes: each one is drawn once for the picture, once for shadows and once for the mirrored picture. The dock's first version drew each kind of model as its own shape, about 60 of them, and a frame cost three times as much (see `docs/results.md`). Now everything placed together becomes one shape per kind of surface, so the dock's 144 models are a dozen shapes. The price is that joined scenery cannot move. Anything that must move is kept as its own copy.
- **Grass keeps clear of what stands on it.** Tufts are scattered on the land and left out wherever a model's footprint covers the spot; under a tree only the trunk's share of the footprint counts.
- **The character follows the ground.** It looks down at the land, quay, dock and steps with five feelers under its feet and stands on the highest, so a gap between planks does not drop it. This is for looks only. Walls, water and edges do not stop it; that belongs to movement in milestone 1.
- **The gallery.** `?gallery` stands every model in rows under the game's camera and lighting, with its name and triangle count. That is where a model is judged, because Blender's own view does not show the pixel look.

### Quality levels

Same art and same gameplay at every level.

| Feature             | High (desktop)         | Medium              | Low (older phones)                  |
| ------------------- | ---------------------- | ------------------- | ----------------------------------- |
| Water reflections   | Mirrored scene         | Sky colour only     | Sky colour only                     |
| Refraction          | Yes                    | Yes                 | No                                  |
| Shadows             | Shadow map             | Shadow map, smaller | Round blob shadows under characters |
| Ambient occlusion   | Baked plus screen pass | Baked               | Baked                               |
| Light shafts        | Yes                    | In a rainbow only   | In a rainbow only                   |
| Glow                | Yes                    | Reduced             | No                                  |
| Grass and particles | Full                   | Reduced             | Sparse                              |
| Extra lights        | Up to 8 (4 on WebGL 2) | Up to 4             | Sun or moon only                    |

**What the demo switches today.** Everything in the table except ambient occlusion, which is not built yet.

- **Light shafts** are drawn on high only, except in a rainbow, which is made of them and is a rare weather nobody should miss.
- **Water reflections** are drawn on high only (`X` switches them). Everything above the sea is drawn a second time by a camera that is the game camera mirrored in the surface: under the water, looking up. Without perspective, what that camera sees at a spot is exactly what the sea reflects at the same spot, flipped left to right, so the mirrored picture is the same size as the game picture and lines up with it pixel for pixel. Reflections are therefore as stable as the things they reflect.
  - The sea floor would be in the mirror camera's way. Depth in the mirrored picture is measured as height above the water instead of distance from the camera, which cuts away everything under the surface.
  - The water replaces a little over half of its own colour with the reflection where there is one. A reflection is already lit, so it is not lit again; a lit lantern's reflection glows like the lantern.
  - Wind decides how clear it is. Ripples push each row sideways by whole game pixels and break the reflection into streaks: in calm air nearly all of it shows, in a breeze about two thirds, in a strong wind about a quarter.
  - **Skyglass Flats** has a water of its own (`apps/client/src/skyglass/Mirror.ts`), the one place where the sky is seen. The sky, stars, sun and moon lie infinitely far off and keep their place on the screen as the player walks; the clouds, a picture painted pixel by pixel in `clouds.ts`, follow at half the player's pace, always by whole pixels. As the camera turns, all of it goes by sideways at one pace, and as the camera comes nearer, all of it grows from the middle of the picture. Patterns that face the picture (this sky, the northern lights in the sea, the streaks of a reflection) take their place from `render/settledView.ts`: measured from the world alone, any turn would swing them round the middle of the sea. Bands of sky are set into each other by the ordered pattern. The reflection pass is taken at the height of that water while a player is near it, and there it runs on medium too, as little stands on the flat. On low only the sky is mirrored.
  - The shadow picture is not drawn again for the mirrored picture; it uses the one from the frame before. That saves a second drawing of the world for a shadow that is one frame late in reflections only.
  - The sea itself, the sky and anything under the water are not reflected. Where nothing is reflected the water shows the sky's colour, as on the other levels.
- **Glow** on medium spreads five game pixels each way instead of nine, which reads about half as many pixels. On low it is off. Soft or pixel style is a separate choice.
- **Shadows** use a 2048-pixel shadow picture on high and 1024 on medium. On low nothing casts a shadow, and a round dark patch sits under the character instead. Changing the size disposes of the light's shadow so that Three.js builds it afresh; just setting a new size left the mirrored picture reading a texture that no longer existed.
- **Refraction** off means the water no longer copies the picture drawn so far. A flat sand colour, lit by the current sun and sky, stands in for the sea floor, so the shallows stay pale and the sea keeps its colour. The first try without this turned the whole sea a darker blue, which broke "same art at every level".
- **Sparks**, the bursts of light for moments such as a new level, are thrown in full on high, six in ten on medium and half on low. They glow where glow is on.
- **Grass, reeds and splash droplets** are drawn in full on high, six in ten on medium and three in ten on low. Tufts are scattered in random order, so drawing the first part of the list thins them evenly.
- **Islands are built as a boat nears them** (task 2.9, `apps/client/src/scene/SeaScene.ts`). A place is started when its shore is within 140 m and taken down beyond 210 m, so sailing along the line between does not build it over and over. The work is a generator given 3 ms in a frame; only a player put down right beside a place, such as one taken home, waits for all of it at once. An islet's models are a file of their own, 105 to 173 KB (Coral Steps' is 4170 KB), fetched the first time it is needed. Sailing past three islets at 11 m/s on the development desktop, the longest step took 0.9 ms and no frame took more than 25 ms. The number of lamp lights never changes, because changing it makes every shader build again. Coral Steps is far larger, so joining models now pauses every 1,500 corners, and grass and pools are made in smaller steps: the longest step was 10 to 15 ms the first time it was built and 3.5 ms after that, at three times a boat's speed.
- **Large places come in parts** (task 5.2, the same file). A part is started when its ground is within 95 m and taken down beyond 118 m, and any number may stand. What is built is shown a shape to a frame, because a graphics card takes each in as it is first drawn; a frame shows something or builds something, never both. A part gets 8 ms of a frame instead of 3 once it is within 58 m, and is built at once only within 22 m, for a player who was put there. Grass is slow to grow, so that of places left behind is kept, up to 80,000 tufts. Every place is shown this way now, the small ones too. Falls throw their rings by where the player is, not by which place was built last.
- **Pools and falls above the sea** (task 2.10, `apps/client/src/water/Pools.ts`). A pool's bed is a model painted in bands of depth, so its colour costs nothing. Over it lies one flat surface that draws only what moves, foam along the rim, rings where a fall lands, drifting light and glints, and leaves out every other pixel, so nothing is blended or sorted. Each corner of the surface carries its distance from the rim, for the foam. Falls are bent strips with stepped streaks, made the same way. There is no reflection in a pool. A bobber's rings are drawn by the pool itself, the newest few at a time, and everything that floats or splashes asks `level.ts` how high the water is at its spot. They are the same on every quality level. A frame in the middle of Coral Steps costs about 1.7 ms on the development desktop at medium, against 2.4 ms at Lanternquay's market, by the rough measure (`fishly.measure(24, 10)`).
- **Shoals and finds** (task 2.9, `apps/client/src/scene/SeaShoals.ts` and `SeaFinds.ts`). A shoal is six gulls, each a body and two wings that beat and glide, with rings and droplets on the water and 13 small fish, drawn with those one can see elsewhere (`passers`). It is drawn within 75 m and its fish within 55 m. It glides between the room's once-a-second updates. A crate or bottle rides the same wave height the water is drawn with, and twinkles so it can be found.
- **A flame** is a surface like lamp glass that shows by day as well, for the shrine at Tidelight Knoll.
- **Extra lights** are lamps that light the ground around them. The dock has thirteen things with a lamp: nine lamp posts, two strings of lanterns, the fishing boat and the lighthouse. They are listed in order of importance and the first eight shine on high, the first four on medium. On low none light the ground; the glass and the windows still look lit. This is the most visible loss at night. On WebGL 2 at most four shine at any level, because on Windows that renderer took 21 seconds to build its shaders with eight lamps and 3 seconds with four.
- **Changing level stalls the picture once.** Each level needs its own shaders, and the graphics driver builds them the first time they are used: about 4 to 6 seconds on the development desktop on WebGPU. Going back to a level already seen takes under half a second. Loading the page pays the same cost for the starting level. This will need attention before launch, for example by building shaders behind a loading screen.

**Which level a device gets.** A first guess from what the browser reports, checked only on the device and sent nowhere: a phone or small tablet (touch screen, short side under 900 points) starts on medium, or on low if it reports 3 GB of memory or less; a computer starts on high, or on medium if it reports 4 GB or less or two processor cores or fewer. Browsers that report nothing get the better guess. After that the game watches itself: once the first 90 frames have passed, if the middle frame of any 120 is slower than 28 a second, it drops one level and says so. It never goes back up by itself. Frames longer than a quarter of a second are ignored, since they mean the page was hidden.

**The player's choice wins.** A chosen level is kept on the device (`fishly.quality` in the browser's local storage) and stops the automatic lowering. Choosing automatic removes it. `?quality=low`, `medium` or `high` in the address sets the level for that visit only. An automatic drop is not remembered yet, so a slow device starts from its guess on each visit and drops again after a few seconds; the settings menu should fix that when it is built.

**Measured on one machine only.** On the development desktop at dusk, with the dock scene, a frame costs about 0.6 ms on low, 1.1 ms on medium and 1.5 to 1.7 ms on high on WebGPU, against a budget of 16.7 ms. Low is about half of medium. High is dearer than medium mostly because of water reflections. WebGL 2 now reads about half of WebGPU at every level; with the earlier test scene the two could not be told apart. What each level saves on a phone is not measured yet. The numbers and the method are in `docs/results.md`. An earlier note here gave 0.2 ms for every level; that measurement was only timing the last step of a frame and was wrong.

## 3. The checklist

Verdicts:

- **Use**: in the launch plan at every quality level.
- **High**: in the launch plan for high quality only.
- **Later**: worth doing after the first online island.
- **Skip**: not planned, with the reason.

### Lighting

| Items                                                                                                                                                                      | Verdict | Notes                                                                                                                   |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- | ----------------------------------------------------------------------------------------------------------------------- |
| Sky light, skylight occlusion, time-of-day lighting, moonlight                                                                                                             | Use     | Ambient light takes its colour from the sky for the current time and weather                                            |
| Spherical harmonics lighting, light probes                                                                                                                                 | Use     | One ambient probe per area and time of day. A grid of probes is Later, for caves and the aquarium hall                  |
| Colour bleeding, bounce and fill light                                                                                                                                     | Use     | Faked: ambient light is tinted by the area's water and ground colour                                                    |
| Baked ambient occlusion                                                                                                                                                    | Use     | Stored in model vertices; free at run time                                                                              |
| Directional light                                                                                                                                                          | Use     | Sun or moon                                                                                                             |
| Point and spot lights, practical lights, motivated lighting                                                                                                                | Use     | Lanterns, lava, glowing fish. A few per view, without shadows                                                           |
| Emissive lighting                                                                                                                                                          | Use     | With glow on high quality                                                                                               |
| Rim light, three-point lighting                                                                                                                                            | Use     | Rim on characters and fish for readability. Three-point for the catch reveal and aquarium                               |
| Light functions, gobos, cookies                                                                                                                                            | Use     | As drifting cloud shadows. A lighthouse beam is Later                                                                   |
| Baked global illumination, lightmaps                                                                                                                                       | Later   | Only for the aquarium hall, where lighting is fixed. The outdoor world changes with the time of day                     |
| Real-time GI, DDGI, radiance cache, surfel GI, voxel GI, screen-space GI, Lumen-style hybrid GI, multi-bounce indirect light, irradiance volumes, light leaking prevention | Skip    | Too heavy for phones, and stepped toon lighting hides the subtle result. The faked bounce above covers the visible part |
| Bent normals                                                                                                                                                               | Skip    | Refines something the stepped lighting throws away                                                                      |
| Image-based lighting, HDRI environment lighting                                                                                                                            | Skip    | Toon surfaces do not reflect an environment. A hand-made sky gradient does the job                                      |
| Physical sun and sky                                                                                                                                                       | Skip    | Sun and sky colours are chosen by eye per area                                                                          |
| Rect and area lights, LTC area lights, IES profiles, light portals                                                                                                         | Skip    | Built for realistic interiors                                                                                           |
| Clustered or tiled lighting, many-light sampling, ReSTIR, MegaLights-style lighting                                                                                        | Skip    | The game caps lights per view at 8, so many-light methods have nothing to solve                                         |
| Physical light units, Kelvin colour temperature                                                                                                                            | Skip    | Colours are picked from the palette, not measured                                                                       |

### Shadows and occlusion

| Items                                                       | Verdict | Notes                                                             |
| ----------------------------------------------------------- | ------- | ----------------------------------------------------------------- |
| Shadow maps, shadow bias and slope bias                     | Use     | One map, snapped to its pixel grid. Bias needs tuning in the demo |
| Cloud shadows                                               | Use     | A scrolling noise pattern                                         |
| Capsule shadows                                             | Use     | In the simple form of round blob shadows on low quality           |
| SSAO, GTAO, horizon-based occlusion                         | High    | A light screen pass; cheap at this resolution                     |
| Contact shadows, screen-space shadows                       | Later   | For small props if the shadow map misses them                     |
| Cascaded shadow maps, cascade blending, virtual shadow maps | Skip    | The visible area is small enough for one map                      |
| PCF soft shadows, PCSS                                      | Skip    | Hard shadow edges suit pixel art                                  |
| Distance field shadows, distance field AO                   | Skip    | Need data the browser pipeline does not build                     |
| Ray-traced shadows, ray-traced AO                           | Skip    | Not available in browsers                                         |
| HBAO+                                                       | Skip    | Vendor library, not available in browsers                         |
| Specular occlusion, micro-shadowing                         | Skip    | Too fine to see at this resolution                                |

### Reflections

| Items                                                          | Verdict | Notes                                                                                             |
| -------------------------------------------------------------- | ------- | ------------------------------------------------------------------------------------------------- |
| Fresnel, specular highlights                                   | Use     | Water, glass, wet scales. Highlights are stepped sparkles                                         |
| Water reflections, planar reflections                          | High    | Water only. The mirrored pass is small and cheap. Lower levels reflect sky colour                 |
| Reflection probes, reflection captures, box-projected cubemaps | Later   | One fixed capture for aquarium glass                                                              |
| SSR, Hi-Z SSR, stochastic SSR                                  | Skip    | From above, most reflected things are off screen. The reference article also rejected it on looks |
| Ray-traced and hybrid reflections                              | Skip    | Not available in browsers                                                                         |
| Glossy reflections, specular anti-aliasing                     | Skip    | Solve problems of realistic materials                                                             |

### Ray tracing and path tracing

| Items                                                                                                                               | Verdict | Notes                                      |
| ----------------------------------------------------------------------------------------------------------------------------------- | ------- | ------------------------------------------ |
| Blue noise sampling                                                                                                                 | Use     | For dithering fog, fades and gradients     |
| Hardware ray tracing, ray queries, BVH, TLAS and BLAS, RTGI, RT reflections, RT shadows, RT translucency, RT caustics, path tracing | Skip    | Browsers do not offer hardware ray tracing |
| Denoising, SVGF, NRD-style denoising, importance sampling                                                                           | Skip    | Only needed with the items above           |

### Materials and surfaces

| Items                                                                                         | Verdict | Notes                                                                                           |
| --------------------------------------------------------------------------------------------- | ------- | ----------------------------------------------------------------------------------------------- |
| Albedo, texture atlases, tileable textures                                                    | Use     | Palette colours, vertex colours and small pixel textures                                        |
| Procedural materials                                                                          | Use     | Fish patterns are generated from a few parameters per species                                   |
| Triplanar mapping                                                                             | Use     | Cliffs and terrain built in code, with no manual unwrapping                                     |
| Vertex colour blending, material blending, moss and age layers                                | Use     | Sand to grass, stone to moss, painted into vertices                                             |
| Thin-film iridescence                                                                         | Use     | As a stylised colour shift for Shiny and Mythic fish                                            |
| Translucency, two-sided foliage shading                                                       | Use     | Leaves and fins brighten when lit from behind                                                   |
| Transmission                                                                                  | Use     | Simple version for water and aquarium glass                                                     |
| Displacement                                                                                  | Use     | For water waves only                                                                            |
| Edge wear                                                                                     | Use     | Supplied by the edge highlight pass                                                             |
| Decals, mesh decals                                                                           | Later   | Footprints, wet patches, scorch marks                                                           |
| Wetness and rain puddles, snow accumulation, weathering                                       | Later   | Rain darkening surfaces; snow building up in Frostspire                                         |
| Trim sheets, height-based blending                                                            | Later   | For buildings and richer terrain                                                                |
| PBR, metallic-roughness workflow, GGX microfacet BRDF, multi-scatter energy compensation      | Skip    | The game uses a custom toon model. Realistic shading would fight the outlines and stepped light |
| Clear coat, anisotropy, sheen, subsurface scattering, screen-space SSS                        | Skip    | Subtle realistic effects that vanish at this resolution                                         |
| Normal maps, detail normal maps, roughness maps, height maps, curvature maps, detail textures | Skip    | At 16 pixels per metre the detail cannot be seen. Shape comes from geometry                     |
| Parallax occlusion mapping, tessellation, micro-displacement                                  | Skip    | Same reason                                                                                     |
| Layered materials, texture bombing, stochastic texturing                                      | Skip    | Repetition is not visible in a small view                                                       |
| Deferred decals, grime and dirt masks                                                         | Skip    | Tied to a realistic pipeline                                                                    |

### Geometry and detail

| Items                                                                                                              | Verdict | Notes                                                        |
| ------------------------------------------------------------------------------------------------------------------ | ------- | ------------------------------------------------------------ |
| Instancing, billboards                                                                                             | Use     | Grass, leaves, rocks, shoals, props                          |
| Frustum culling                                                                                                    | Use     | Per island chunk                                             |
| Streaming                                                                                                          | Use     | Islands load and unload as the player sails                  |
| Modular assets, kitbashing, silhouette detail                                                                      | Use     | Clean low-poly shapes read best                              |
| Bevel and chamfer edges, weighted normals, smoothing groups                                                        | Use     | Sparingly. Edge highlights need clear convex edges           |
| Mesh simplification                                                                                                | Skip    | Models are built small in the first place, by script         |
| Mipmapping                                                                                                         | Use     | Off for pixel textures, which use nearest sampling           |
| LOD, HLOD, impostors, octahedral impostors, distance culling                                                       | Skip    | Without perspective, things do not get smaller with distance |
| Virtual geometry, meshlets and cluster culling, GPU-driven rendering, indirect draw, hierarchical instanced meshes | Skip    | Built for scenes thousands of times heavier                  |
| Occlusion culling, Hi-Z occlusion                                                                                  | Skip    | Seen from above, little is hidden behind anything            |
| Virtual texturing, runtime virtual texturing, texture streaming                                                    | Skip    | Total texture data is tiny                                   |

### Atmosphere and sky

| Items                                                        | Verdict | Notes                                                                                                             |
| ------------------------------------------------------------ | ------- | ----------------------------------------------------------------------------------------------------------------- |
| Height fog, exponential height fog, dust and haze            | Use     | Mist over water and low ground gives depth without perspective                                                    |
| Weather system, rain and snow particles, wind system         | Use     | One global wind drives grass, trees, water, sails and particles                                                   |
| Cloud shadows                                                | Use     | Stands in for clouds the camera cannot see                                                                        |
| Star field and night sky, sky dome                           | Use     | Seen in water reflections and through aquarium windows                                                            |
| God rays, light shafts, crepuscular rays                     | High    | One screen pass. Built as rays laid over the picture, without the shadow map: see the notes on light shafts above |
| Heat shimmer                                                 | Later   | Emberjaw Caldera                                                                                                  |
| Physical sky atmosphere, Rayleigh scattering, Mie scattering | Skip    | The sky is never on screen                                                                                        |
| Aerial perspective                                           | Skip    | Needs perspective. Height fog replaces it                                                                         |
| Volumetric fog, froxel fog, volumetric clouds                | Skip    | Heavy, and soft volumes clash with hard pixels                                                                    |

### Water

| Items                                           | Verdict | Notes                                                                                                                                                       |
| ----------------------------------------------- | ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Gerstner waves                                  | Use     | Three or four waves. The same formula floats boats and bobbers. A boat takes the height at its bow, stern and sides, so it pitches and rolls with the swell |
| Depth-based water colour, foam, shoreline waves | Use     | Stepped bands of colour and foam from water depth                                                                                                           |
| Ripples                                         | Use     | Rings from bobbers, boats, rain and jumping fish                                                                                                            |
| Water caustics                                  | Use     | A scrolling pattern projected on the seabed in shallows                                                                                                     |
| Underwater fog                                  | Use     | For The Sunken Choir                                                                                                                                        |
| Refraction                                      | Use     | Off on low quality                                                                                                                                          |
| Water reflections                               | High    | See Reflections                                                                                                                                             |
| Flow maps                                       | Later   | Rivers; lava does without (`water/Lava.ts`)                                                                                                                 |
| Wet surfaces                                    | Later   | With the rain wetness work                                                                                                                                  |
| FFT ocean                                       | Skip    | Realistic open-ocean detail that the pixel grid cannot show                                                                                                 |

### Foliage and nature

| Items                                                           | Verdict | Notes                                                                  |
| --------------------------------------------------------------- | ------- | ---------------------------------------------------------------------- |
| Foliage wind animation, vertex wind                             | Use     |                                                                        |
| Grass instancing, ground cover                                  | Use     | Billboard tufts lit by the ground beneath them, so fields shade evenly |
| Foliage translucency, leaf backlighting                         | Use     | Simple version                                                         |
| Procedural scattering, biome rules, rocks and debris scattering | Use     | Seeded, so every player sees the same island                           |
| Terrain blending, landscape layers                              | Use     | Through vertex colours                                                 |
| Dithered LOD transition                                         | Use     | Repurposed to fade objects that block the view of the player           |
| Grass interaction                                               | Later   | Grass bending near players                                             |
| Pivot Painter                                                   | Skip    | An Unreal Engine tool                                                  |
| Tree impostors                                                  | Skip    | No distant trees to replace                                            |
| Alpha-to-coverage                                               | Skip    | Depends on a kind of anti-aliasing the pipeline does not use           |

### Post-processing and camera

| Items                                                               | Verdict | Notes                                                                                                |
| ------------------------------------------------------------------- | ------- | ---------------------------------------------------------------------------------------------------- |
| HDR rendering, tone mapping                                         | Use     | One curve, chosen in the demo. AgX is the first to try; ACES and a filmic curve are the alternatives |
| Colour grading, LUTs, white balance                                 | Use     | One grade per area and time of day. The main art-direction tool                                      |
| Vignette                                                            | Use     | Subtle                                                                                               |
| Camera shake                                                        | Use     | In whole-pixel steps                                                                                 |
| Bloom                                                               | High    | Lava, lanterns, shiny fish. Applied after scaling up, so glow is soft over crisp pixels              |
| Film grain                                                          | Later   | Possibly at night                                                                                    |
| Depth of field, bokeh                                               | Later   | Only for the aquarium and a photo mode                                                               |
| Auto-exposure, EV100 exposure, local exposure                       | Skip    | Exposure is scripted by time of day, so it never surprises                                           |
| Motion blur, per-object motion blur                                 | Skip    | Smears pixel art                                                                                     |
| Lens flare, anamorphic flare, chromatic aberration, lens distortion | Skip    | Imitate a camera lens; clash with the hand-made look                                                 |
| Sharpening                                                          | Skip    | Whole-number scaling is already sharp                                                                |
| Physical camera, cine camera, focal length and sensor size          | Skip    | The camera has no perspective                                                                        |

### Anti-aliasing and upscaling

| Items                                                   | Verdict | Notes                                                                     |
| ------------------------------------------------------- | ------- | ------------------------------------------------------------------------- |
| Dynamic resolution                                      | Use     | As a choice of internal size and scale per device, not a per-frame change |
| TAA, TSR, temporal reprojection, jitter, motion vectors | Skip    | They blend frames over time, which blurs pixel art                        |
| MSAA, FXAA, SMAA                                        | Skip    | Hard edges are the look                                                   |
| DLSS, FSR, XeSS, frame generation                       | Skip    | Not available in browsers, and built for realistic images                 |

Scaling is whole-number nearest-neighbour with the sub-pixel shift from section 2.

### Animation and characters

| Items                                                                                             | Verdict | Notes                                                |
| ------------------------------------------------------------------------------------------------- | ------- | ---------------------------------------------------- |
| Skeletal animation, animation blending, state machines, additive animation                        | Use     |                                                      |
| Retargeting                                                                                       | Use     | One skeleton shared by every outfit and body         |
| Procedural animation                                                                              | Use     | Rod bend, line curve, bobber float, fish swimming    |
| Secondary motion                                                                                  | Use     | Simple springs for hair, capes and flags             |
| IK                                                                                                | Use     | Two-bone arm aim for the rod only                    |
| Blend spaces                                                                                      | Later   | Smoother walk and run mixing                         |
| Facial animation, blend shapes                                                                    | Skip    | Faces swap small textures for blinks and expressions |
| Full-body IK, foot IK, control rig, motion matching, motion warping, root motion                  | Skip    | A 29-pixel character cannot show the difference      |
| Ragdoll, physical animation, cloth simulation, hair groom, strand hair, eye shading, skin shading | Skip    | Same reason                                          |

### VFX and physics

| Items                                                              | Verdict | Notes                                                    |
| ------------------------------------------------------------------ | ------- | -------------------------------------------------------- |
| Particle systems, GPU particles, flipbook textures                 | Use     | Hand-drawn pixel sprite sheets, drawn as instances       |
| Impact effects                                                     | Use     | Splashes, sparkles, catch bursts                         |
| Vehicle physics                                                    | Use     | Simple boat floating and steering, written for this game |
| Screen-space effects                                               | Use     | Sparingly: underwater tint, storm flashes                |
| Rigid body physics, debris                                         | Later   | Floating crates and small props                          |
| Niagara-style VFX                                                  | Skip    | An Unreal Engine tool                                    |
| Soft particles                                                     | Skip    | Soft edges clash with pixels                             |
| Fluid, smoke and fire simulation, destruction, fracture, soft body | Skip    | Flipbooks give the look at a fraction of the cost        |

**How sparks are drawn (task 2.1).** `apps/client/src/effects/Sparks.ts` draws up to 160 sparks in one instanced draw.

- **Shapes.** Each spark is a flat square facing the camera, 5 game pixels across, showing one shape from a strip of six drawn pixel by pixel in `sparkShapes.ts`: a dot, a pair, a plus, a star, a burst and a ring. A spark steps through its shapes as it ages, as through a sprite sheet. They are masks only: the colour is the spark's.
- **Whole pixels.** Each spark's middle is moved onto the picture's pixel middles across and up the screen, after the camera's snap, so a shape's pixels land exactly on the picture's pixels. Whether a middle falls on a pixel's middle or its edge depends on whether the picture is an odd or even number of pixels wide, which `setPictureSize` is told.
- **Moving on twos.** Sparks move and change 12 times a second, on a clock of their own, so they jump from pixel to pixel.
- **Colour in steps.** A spark passes through a ramp of 3 to 5 palette colours as it ages (`bursts.ts`), never a smooth blend. The level-up ramp runs from `sparkWhite` through `lantern` and `windowLit` to `brass`. A species new to the book bursts from `sparkWhite` through `sparkAqua` and `fishBlue` to `paintBlue` (task 2.2).
- **Dots only while a spark dies.** Over the last 40% of its life a spark of one to three pixels loses pixels by a 4 by 4 ordered pattern (`dither.ts`). Everything larger follows the rule below.
- **The rule for light, mist and what one sees through** (the owner, 2026-12-24; the reasons are in `docs/research/pixel-effects.md`):
  1. Light, beams and mist are blended in two to four flat steps with a hard edge to each, never dots and never a smooth fade: `lay`, `rings` and `inSteps` in `render/light.ts`. Dots stay between two nearly equal colours.
  2. They are drawn after the sea, leave no depth, and by that no direction either, so what lies under them keeps its outline. The glow picture blends as they do: `glows` is given the light of the thing as if it were solid.
  3. What is solid stays solid: steam and smoke shrink away in steps (`isles/Steam.ts`), and large things come and go by whole blocks (`inBlocks`).
  4. A house that hides the player turns see-through as a whole (`apps/client/src/behind`). Its triangles leave the joined mesh of the place and are drawn once more as glass: first their depth, then their colour at one of four flat strengths, so that no wall shows through another. The player and their line draw a mark into the stencil of the scene pass before that, wherever nothing solid is in front of them, and the glass is left out on the marks: they keep their own colours, depth and outline. A picture that is copied for its depth therefore carries a stencil too (`water/Water.ts`), and `PixelPipeline.prepare` tells the renderer of it, or a shader made ahead ignores the marks. A ghost is one even blend with a light rim, told to the outline pass with `outlined` in `render/outline.ts`.
  5. Ribbons (`effects/Ribbons.ts`) are for moments: a strong throw, the bird's dive, a leaping fish, a rare fish held up. Three tones, whole pixels, narrowing to nothing.
- **Kept out of the depth picture,** so the outline pass neither darkens sparks nor draws round them, and kept out of the water's mirror.
- **Glow** comes from each spark's own colour, at 0.8 strength, through the glow picture.

**Rods and what they give off (task 2.10).** The rod in a hand was a line one pixel wide. It is now a Blender model hung at the same joint.

- **It bends on the processor.** Each character has its own copy of the rod's corner positions, moved only when the bend changes; colours and normals are shared with the model. The tip, where the line starts, is worked out by the same rule.
- **No shadow.** It is too thin for one to be worth drawing.
- **Sparks from gear** (`apps/client/src/effects/GearEffects.ts`) use the same pool of 160 sparks. A rod or bobber gives off at most four a second and sixteen at a bite, and lower quality throws fewer. Other players' are thrown only while they are on the screen.

**Auras of gear (task 5.91).** `apps/client/src/effects/auras` draws what goes about rods, boats and clothes (`packages/content/src/gearAuras.ts`), at most 420 pictures in one instanced draw.

- **Everything follows from the step of a clock** (`motes.ts`), 12 a second, with nothing kept in between. The world and the small pictures in the bag (`picture.ts`) therefore draw the same thing, and `keepMoving` has any canvas that shows such a picture move until it leaves the page.
- **Two colours a picture.** The strip holds which pixel is which; each picture brings its own two. Pixels, thinning and glow are as for sparks, at 0.35 strength.
- **It moves with its thing in every frame,** unlike a spark, and only its own going round is on twos.
- **What it costs:** twenty people with the Slowfrost Rod and the Ray wings come to 214 pictures on high, 122 on medium and 103 on low, 0.13 ms of the processor in a frame, and no difference that `measure` can tell from its own noise (6.3 ms without and 6.4 ms with them on high, 2026-12-24, on the owner's computer).

**The feel layer (task 2.1).** `apps/client/src/feel/Feel.ts` is one place for a moment's freeze, shake and flash. A freeze stops what is drawn from moving (the character, splashes and sparks), never the fishing, the reel or the clock. A shake moves the camera by whole game pixels only, 24 times a second, settling to nothing (`CameraRig.nudge`). A flash is a page element that steps through two levels of light in a quarter of a second. Every reveal freezes for 0.07 s and jolts one pixel; a new level adds a gold flash and a two-pixel shake. A player who chose the steady bite mark gets no flash or shake. The interface's own motion is CSS with `steps()` and whole-pixel moves only, and none of it plays for a player whose device asks for reduced motion.

### Game feel

| Items                                                           | Verdict | Notes                                                                                                                |
| --------------------------------------------------------------- | ------- | -------------------------------------------------------------------------------------------------------------------- |
| Hit stop, screen shake, juice                                   | Use     | A brief freeze and a one-pixel jolt on the catch; a flash and shake on a new level (`feel/Feel.ts`)                  |
| Camera lag and smoothing, camera look-ahead                     | Use     | Look-ahead toward the cast direction and the boat's heading                                                          |
| Input buffering, responsive controls, animation cancelling      | Use     | A press just before the bite still counts. A cast can be cancelled                                                   |
| Coyote time                                                     | Use     | As forgiveness at the edges of the reel bar                                                                          |
| Easing curves, squash and stretch, anticipation, follow-through | Use     | On characters, fish, the bobber and interface                                                                        |
| Haptics and rumble                                              | Use     | On Android phones. iPhone browsers have not supported web vibration; check when building. Controller rumble is Later |

### Audio

| Items                                                          | Verdict | Notes                                                                  |
| -------------------------------------------------------------- | ------- | ---------------------------------------------------------------------- |
| Spatial audio, ambient soundscapes, footstep surface detection | Use     |                                                                        |
| Adaptive music, dynamic mixing                                 | Use     | Layers follow area, time and weather. Music dips for bites and reveals |
| Reverb zones                                                   | Use     | Caves, the aquarium hall, underwater                                   |
| Occlusion and obstruction                                      | Use     | Simple muffling when indoors or underwater                             |
| Procedural audio                                               | Use     | Reel sound rises in pitch with the fight                               |
| Convolution reverb                                             | High    | Desktop only at first                                                  |
| HRTF                                                           | Later   | A headphone option                                                     |
| Ambisonics, Doppler effect                                     | Skip    | No benefit from a fixed overhead view                                  |

### World building

| Items                                                                                | Verdict | Notes                                                            |
| ------------------------------------------------------------------------------------ | ------- | ---------------------------------------------------------------- |
| World partition and streaming, open world streaming                                  | Use     | By island chunk                                                  |
| Procedural content generation                                                        | Use     | Scatter, fish models and variants                                |
| Level instances                                                                      | Use     | Reused buildings and props                                       |
| Landscape sculpting                                                                  | Use     | Method is open: in code from height data, or in a modelling tool |
| Set dressing, environmental storytelling, clutter and props                          | Use     |                                                                  |
| Composition, leading lines, value hierarchy, silhouette readability, scale reference | Use     | Checked on screenshots at the real internal size                 |
| Colour scripting                                                                     | Use     | Warm and familiar in the harbour, stranger with each area        |
| Data layers                                                                          | Later   | Seasonal and event versions of an area                           |
| Spline tools                                                                         | Later   | Docks, paths, rivers                                             |
| Road generation                                                                      | Skip    | No roads                                                         |

### Performance

| Items                                                    | Verdict | Notes                                                                           |
| -------------------------------------------------------- | ------- | ------------------------------------------------------------------------------- |
| Frame budget                                             | Use     | 16.7 ms on desktop, 33 ms at worst on phones                                    |
| GPU profiling                                            | Use     | Browser developer tools, on real devices                                        |
| Draw call batching, overdraw reduction                   | Use     | Overdraw matters most for water, grass and particles on phones                  |
| Shader caching, PSO precaching                           | Use     | In browser form: compile all shaders during the loading screen to avoid hitches |
| Memory streaming                                         | Use     | Unload islands left behind                                                      |
| Async compute, variable rate shading, bindless rendering | Skip    | Not available in the fallback path, or not in browsers at all                   |
| Render graph                                             | Skip    | The engine's own pass system is enough                                          |

## 4. What the visual demo must answer

1. Does the WebGPU path hold frame rate on real phones, or should phones use WebGL 2? The demo can now measure both on a phone (`docs/results.md`); the phone runs are the owner's to do.
2. Are pixels stable while walking, sailing and turning?
3. How much per-area tuning do outlines need?
4. Does glow look better before or after scaling up? Both are built: blurred at the small size, then read either smoothly after scaling up (soft) or once per game pixel (pixel). `B` switches between them. Soft is the default until the owner chooses.
5. Do the starting values for internal size, world scale and camera pitch read well in portrait?
6. Which tone-mapping curve suits the palette?

## Lava

`apps/client/src/water/Lava.ts` holds the one material of all lava, for every quality level and both renderers. Two slow noises make dark plates of crust; where they pass through nothing there is a crack, and how near a spot is to one picks its colour from five steps of the palette, so nothing is blended. The picture changes eight times a second. It is unlit, as flames are, and its bright steps go into the glow picture. How hot it runs is one number a frame (`runLava`), which rises as the giant breathes out. Rings in it are slow and thick (`ringLava`), and up to six floating things each lie in a dark patch with a pale edge (`coolLava`), which makes a bobber of any colour stand out by brightness.

## Rooms under a roof

A room of an inside (task 5.3) is a place like an island, built by `SeaScene` from a floor and up to eight walls, one for each way a wall can face. Only the walls behind the room are drawn, and the stubs of the others are part of its floor, so the camera sees in from every side. Walls cast no shadow, for the light of a room comes from over them. The room next door is built while the player is still a few steps from its door, a little in each frame.

- **Light:** no sun, sky, weather or sea. `Sky.room` gives a light from overhead and a soft one from above and below, in the room's own colours, and what lies past the walls is near black with some of the ruling colour in it. The data is checked for a least brightness.
- **Water is the lamp:** `water/GlowPool.ts` draws a pool whole, in four flat bands from a pale rim to a deep middle, with a bright net, glints and dark shapes swimming in it. It takes no light, so it is the brightest thing at every quality level. A few of the scene's lamps are set round it in its own colour (`LampSpot`); on low they are off and the pool still reads.
- **The camera** rests on the middle of a room that fits into the picture and comes twice as near if all of it still does. In a larger one it goes with the player.
- **What it costs:** on the development desktop at 1602 by 1002, the Scullery takes about 1.6 ms a frame on high and 1.3 on low, where the village outside takes 5.9 and 3.2 (`fishly.measure(24, 10)`, rough).
