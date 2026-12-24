# How pixel-art games draw effects, and what that means for ours

Research for the owner's question of 24 December 2026: how do games like Terraria and Core Keeper draw their effects, and does our habit of drawing see-through things as a pattern of dots have to change? It builds on `effects.md` (21 December) and corrects it in one place. Nothing here was tried in the running game: what is said about our code was read from it.

How to read it: **[maker]** is a developer's own words or code, **[page]** a wiki, press or forum page, **[seen]** what I saw in pictures, **[reading]** my conclusion. Numbers in brackets point to the sources at the end. Most pages were read through a summarising tool, so check one before leaning on a detail.

## 1. The short answer

**Yes, it has to change, but only for some things.** The dots are wrong for anything with a body, and for light. They are right for a few small jobs.

- **What the others do.** Nearly every pixel-art game looked at blends: it lays a see-through colour over what is behind. Terraria's own sword code does it, and I saw blended colour in Core Keeper, Hyper Light Drifter, Moonlighter and Children of Morta. Outside games whose whole style is dots, I found none that draws a ghost, a beam or a glow as a mesh.
- **What keeps it pixel art** is not the lack of transparency. It is that the shape has hard edges on the pixel grid and that the see-through part comes in a few flat strengths, never a smooth fade.
- **Why our ghost ship looked like mesh.** Two things at once. A dot pattern blends only if the eye cannot see the dots, and ours are three to five screen pixels wide. And our outline pass sees an edge at every hole and darkens the pixels round it. In a small drawing test, three in four of the ship's remaining pixels were darkened that way.
- **Where dots stay.** The seam between two colours that are nearly the same, such as bands of night sky; sparks of a pixel or two as they die; and, reworked, leaves and roofs that make way for the player.
- **What it costs.** Little drawing time, and probably less on phones. The real cost is order: blended things have to be drawn last and in the right sequence. We already have the pattern for that, in the drowned houses of Mistmere Fen.

A ghost, then, is one flat blue-green see-through body, a thin light rim instead of a dark line, and a soft ring of light around it.

## 2. What each game does

### Terraria

- **Blending, freely.** Its particles, called dust, take an opacity from 0 to 255, and the modding guide's examples use values such as 150 and 200 [1, maker]. Bullets start invisible and fade in over a few frames, and a trail is the same sprite drawn at older places, each fainter [2, maker].
- **Light and paint in one draw.** A copy of the game's own Excalibur code is in the modding examples [3, maker]. One swing is a sprite of four frames drawn seven times: a dark back, a middle at 30%, a front at 50%, three thin white lines at 60, 50 and 40%, then star sparkles. The sparkles have their opacity set to zero while keeping their colour. In the way Terraria blends, that makes them **add light** rather than cover, without changing any setting. Beams of the Last Prism sit in between, at 64 of 255, so that crossing beams brighten each other and do not blot each other out [4, maker].
- **Colour shift, not one colour.** The three tones of a swing are a dark, a saturated middle and a pale front, so the light turns paler as it gets stronger [3, maker].
- **The pixel grid is not kept.** Sprites are turned and scaled freely; the swing above is drawn at 1.1, 0.8 and 0.6 of its size [3, maker]. Players accept it. Ours should not follow: our pixels are larger and the owner has asked for a strict grid.
- **Ghosts.** The Wraith is described as half see-through, black, with two red eyes that glow in full darkness [5, page]. What the player reads is the eyes.
- **Light** is worked out in clusters smaller than a tile in the modes Color and White, and per tile in Retro and Trippy, which look blocky. Screen effects such as heat shimmer are off in those two [6, page].
- **What 1.4 changed** (May 2020): redesigned Magic Missile, Flamelash, Rainbow Rod and others, reworked falling stars, windy days, thunderstorms, more stars and ambient things in the sky, rain in the colour of its biome [7, page]. From memory, and not confirmed here: the new missile trails are ribbons of triangles drawn by a shader.
- **Shaders** on armour and on the screen often lay a noise picture over a sprite [8, maker].

### Core Keeper

- Its makers say that the update of February 2023 brought a new rendering pipeline with raymarched shadows and indirect light from glowing surfaces, with switches for bloom and ambient occlusion [9, maker]. An interview at version 1.0 mentions path tracing without a special graphics card [10, maker]. I found **no maker's account** of the 3D world behind the sprites, and one widely copied article on it gives no sources, so I left it out.
- **[seen]** The parts are crisp and the light is smooth. A flame is a solid lump of square pixels from near-white through yellow and orange to red, with no see-through edge, and a smooth red halo over the floor beside it. Reflections in water are a dimmed, blended copy of the sprite. Boat wakes are hard-edged blue shapes with loose single pixels.
- **What players minded** was bloom. A thread asks others to turn it down because it is hard to look at, and a patch changed its threshold to make the picture less hazy [11, page].

### Others, for what we could use

| Game | What it does | For us |
| --- | --- | --- |
| **Sea of Stars** | Custom pipeline; all art had to answer to the lighting [12, maker]. [seen] Smooth light on crisp sprites, shadows with hard edges. The mist of a waterfall **is dithered**, a checkerboard between neighbouring blue-greys | The best case for dots: only between close tones |
| **Celeste** | Drawn at 320 x 180 and scaled once [13, maker]; lights are masks on one large texture [14, maker]. [seen] Glows and water are blended at the small size | The same frame as ours |
| **Hyper Light Drifter** | [seen] Flat see-through shapes with hard edges: a dash is a row of one-pixel rings and a flat arrow of magenta. A sword is a white core in one flat pink. Large soft colour gradients under it all | Our closest model for beams and trails |
| **Enter the Gungeon** | [seen] A beam has a yellow core one pixel wide, an orange body, then a smooth red halo. Fire is flat yellow, red and white shapes, not see-through | Core, body, halo |
| **Noita** | [seen] Hard square pixels with a very wide smooth glow over them | Glow may be smooth while matter is not |
| **Dead Cells** | 3D models drawn small without smoothing, a normal map and a toon shader; blend modes are added for impact; flickering pixels remained unsolved [15, maker] | The nearest pipeline to ours, with the same weakness |
| **Animal Well** | 320 x 180, so the author counts 144 times the computing power for each pixel of a 4K screen [16, maker]. Smoke is a real fluid simulation whose colours are **cut to flat levels** [17, maker] | Compute smoothly, then cut |
| **Eastward** | A 3D scene seen as 2D; hand-painted bump maps, fog layers and sunbeams [18, maker]. [seen] Solid white petals in a soft violet light | A magic circle needs few parts |
| **Children of Morta** | Its own pipeline mixing lighting with pixel art [19, maker]. [seen] A magic circle in fine lines, smoother than the figures on it, and a ghost as a blended pink body | The ghost yes, the mixed line widths no |
| **Moonlighter** | No dynamic light: sprites laid over each other give the impression [20, maker]. [seen] Slimes half see-through; a struck enemy turns **one flat red** | Flat light sprites are enough |
| **Blasphemous** | [seen] A beam as a white core between two flat bands of violet, nothing see-through; an aura as a thin pale line | Works on the low level, where nothing glows |
| **Shovel Knight** | Blinks instead of using transparency; changes palettes for damage and explosions; few particles so the screen stays clear [21, maker] | Fewer, larger particles |
| **Stardew Valley** | Temporary sprites carry an opacity and a fade per tick [22, page]. [seen] Dots only as painted texture | The gentle games blend too |
| **Octopath Traveler** | [seen] High-resolution water and sparks over large pixels, with strong bloom | It needs a perspective camera and depth blur; not ours |
| **Dave the Diver** | Pixel divers in 3D-model seas [23, page]. [seen] A soft torch cone, tiny bubbles | A cone in two flat steps |
| **A Short Hike** | [seen] Smoke is solid grey polygons that shrink; the sea is flat bands; loose rings lie on it, one flat step lighter | Smoke needs no transparency at all |
| **Loop Hero** | [seen] Flat colours on black, nothing see-through | Outline and palette alone can carry a style |
| **Bloodless** | Dots for the shades between two colours, twelve colours at most [24, maker] | Dots as a whole style |

### 3D pixel art like ours

David Holland's write-up of the look that t3ssel8r made known is the most useful single source [25, maker], and I found no technical text by t3ssel8r. His sunbeams were first a stack of flat see-through sheets, which cut hard lines where they met the ground until they faded near a surface, and then one pass over the finished picture. His outlines vanished under water because outlined things were drawn as transparent ones: the same knot of outlines, depth and order that we have. [seen] His beams are plainly blended, flat across their width, over crisp pixels, and look right.

## 3. By topic

**Transparency.** Six ways exist, and each has a home.

| Way | Good for | Evidence |
| --- | --- | --- |
| Smooth opacity | Fades of a fraction of a second | Terraria, Stardew |
| A few flat strengths | Bodies, beams, pools of light, mist | Hyper Light Drifter, Moonlighter, Holland |
| Dots | Seams of close tones; things in the camera's way | Sea of Stars, Super Mario Odyssey [26, page] |
| Blinking | A moment after a hit | Shovel Knight; unkind to eyes that mind flashing |
| Palette change | Damage, curses, frozen things | Shovel Knight, Moonlighter |
| Outline only | Beams and auras where nothing may be blended | Blasphemous |

**Glow** is where the games agree most: crisp matter, soft light. The halo may be smooth. Too much of it is the common complaint.

**Adding light.** Adding works in the dark and washes out by day, because pale plus pale is white. So use an ordinary blend of a pale colour for what must show on sand at noon, and add only the core. Shift the hue with the strength: deep and saturated at the rim, pale in the middle.

**Ghosts and holograms.** One flat strength over the whole body, one layer deep, so that no planks show through planks. Two or three cold tones in place of its own colours. The brightest pixels are small: eyes, lanterns, the rim. A loose lower edge sells it more than any amount of transparency.

**Glass and ice.** Pixel artists draw it mostly by its reflections [27, page]. So: a light rim, one hard diagonal glint, a thin flat tint. Ice is nearly solid, in three tones.

**Fire** is solid everywhere I saw it: three to five flat tones, pale inside, moving at about twelve frames a second, with the light round it as a separate thing. **Smoke** is solid too, and leaves by shrinking.

**Mist** is two or three wide, slow, torn sheets, each flat, as our bank round the Fen has it already.

**Impact and speed.** One smear frame is usually enough for a blow [28, maker]. Hold a flash for one or two frames and no longer; that number comes from general guides, not from a game's makers.

**Frame rate.** Drawings change about twelve times a second while places change every frame. Our sparks and auras already do so.

**Mixed pixel sizes.** The complaint is steady and old: a sprite or line whose pixels are not the size of the rest looks careless [29, page]. Smooth light over square pixels draws far less of it. **[reading]** People forgive a different *softness* in light, and do not forgive a different *size* in things.

**Purists** do call half-transparent pixels cheating, as a pixel artist reports who argues for letting go of that [30, maker].

## 4. What players say about dots

- **The strongest voice is a maker's.** Lucas Pope built a whole game on dots, Return of the Obra Dinn. In a small window it worked. At full screen the pixels were too large for the eye to melt together, and long play was uncomfortable. His lesson: the most important part of dithering was "to use it as little as possible" [31, maker]. He tied the pattern to the camera's turning and raised the resolution before he was content.
- **They shimmer.** A pattern fixed to the screen stands still while the thing moves behind it. A virtual-reality developer compared it to something on the lens and fixed the pattern to the world [32, maker]. Another method pins the dots to the surface itself [33, maker].
- **Video.** Pope found regular patterns compress badly and random ones better [34, maker]. I found no measurement for streams of games like ours. **[reading]** A regular mesh is about the worst thing one can hand a video encoder, and our players' clips will be compressed.
- **Dislike.** Commenters on an article about it are split: some call it dated and would rather have no effect at all, others call it cheap, tidy and fine when it only clears the view of the camera [26, page].
- **Love.** It is loved where a whole game is made of it, and as texture inside painted art.

## 5. The rule for Fishly

### In one table

| Thing | Do | Steps |
| --- | --- | --- |
| Ghosts, spirits, glass bodies | Blend, one layer deep, with a light rim | One strength for the body; a second for sails and hems |
| Light lying on water, floor or snow | Blend; add only the core | 3: 0.20, 0.40, 0.65, each a hard ring |
| Beams and shafts in the air | Blend; hard sides, fading in bands along their length | 2 across, 3 along |
| Mist, haze | Blend flat torn sheets | 0.5 each, at most 3 sheets |
| Fire, lava, foam, splashes, smoke | Solid | 3 to 5 palette tones; leave by shrinking |
| Sparks of up to 3 pixels | Solid; dots only while dying | As now |
| Large solid things that come or go | Rise, sink, grow or burn away from an edge; or blend for half a second | 4 |
| Things in the camera's way | A clean opening; dots only in a thin edge, with no outline | 1 or 2 levels |
| Bands of nearly one colour | Dots, tied to the world | Up to 16 |
| On the low level | The same shapes and strengths, no halo | As above |

### Why, and what it costs

1. **Dots or blend: look at the contrast.** In my test a dotted brown ship over the sea had an average jump of 46 (of 255) between neighbouring pixels, and the blended one 9. Without the outline pass the dotted ship still had 33. Dots are safe where the two tones are close, as in the waterfall of Sea of Stars.
2. **Never dots on what is in the depth picture.** The outline pass darkens a pixel whose neighbours lie further away, and beside a hole they always do.
3. **Flat steps, not ramps.** Compute smoothly, then cut with `step` or `floor`. Blending happens in linear light here, where half strength looks brighter than in a paint program: judge by eye, at noon and at midnight.
4. **Order.** A blended thing must be drawn after the sea (`transparent = true` and `renderOrder` of 1 or more), because the sea paints over whatever came before it. Do not write depth. Two blended things over each other are sorted by their middles, which goes wrong for long ones: set `renderOrder` by hand, and keep to three layers at any spot.
5. **A whole model** needs two draws: first only its depth, then its colour once. `fen/Remembered.ts` does exactly this. As its depth is in the picture, it gets one whole outline.
6. **Phones.** Leaving pixels out (`maskNode`) can cost the graphics chips of phones their early hiding of what is covered, and blending is at least as good there by most accounts [35, page]. Our picture is small: 480 x 300 is 144,000 pixels, a fourteenth of a 1080p screen, so a sheet over all of it is cheap. We have not measured a phone.
7. **Mirror and refraction.** On high, what stands above the sea is drawn again for the reflection, so a ghost costs four draws. What is blended is missing from the copy that the sea refracts, which is right for something that floats above it.

### The glow picture must learn to blend

This is a fault in how we set things up, found in the code of three 0.187. The world is drawn into three pictures at once: colour, surface direction and glow. Only the colour picture blends; **the other two are simply overwritten**. So a see-through thing with no light of its own paints black into the glow and puts out the halo of a lamp behind it, and of two crossing beams only the last one glows. The library can be told otherwise:

```ts
// PixelPipeline: the glow blends as its material does. Solid things still replace it.
const pictures = mrt({ output, normal: normalView, glow: vec4(0, 0, 0, 1) });
pictures.setBlendMode('glow', new THREE.BlendMode(THREE.MaterialBlending));

// render/glow.ts: how solid it is goes in the fourth number
export function glows(material: THREE.NodeMaterial, light: Vec3, solid: Float = float(1)): void {
  material.mrtNode = mrt({ glow: vec4(light, solid) });
}
```

A see-through thing that does not shine has to say so too, with `glows(material, vec3(0), opacity)`. Try it with `?gl`: on WebGL 2 the library needs an extension for it (`OES_draw_buffers_indexed`), and without that every picture takes the material's blending, the surface directions included.

Those directions also mean that a blended card facing the camera may get a pale line where it ends, since the outline pass compares directions. Look for it when changing one.

### A ghost

```ts
/** Both are drawn after the sea: `first` lays down depth, `seen` the colour, once. */
const first = new THREE.MeshBasicNodeMaterial({ transparent: true });
first.colorWrite = false;
const seen = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false });
const bright = vertexColor().rgb.dot(vec3(0.3, 0.59, 0.11));
const tone = floor(bright.mul(3)).div(2).clamp(0, 1); // three tones of its own light and dark
const body = mix(deepTeal, paleGreen, tone);
const hem = step(positionWorld.y, float(0.4).add(wave)); // the foot is thinner, with a torn edge
seen.colorNode = body;
seen.opacityNode = mix(float(0.62), float(0.35), hem);
glows(seen, paleGreen.mul(0.3), seen.opacityNode);
```

- **Rim.** The outline pass darkens edges, and a ghost wants them light. Give the surface direction a fourth number, 1 for ordinary things and 0 for ghosts, and have the pass lighten instead of darken where it is 0. The pass reads that picture already, so it costs nothing more. Check first that ordinary materials do write 1 there. The same mark can say "no outline at all" for leaves that make way.
- **Halo.** The glow picture gives it on high and medium. On low the rim has to do.
- **No shadow** from the ship; perhaps a faint pool of its light on the water.
- **Crew** and players on deck stay solid.

### Light on the ground

```ts
const away = length(uv().sub(0.5)).mul(2).add(waver);   // waver: slow noise, cut to 12 a second
const ring = (out: number, share: number) => step(away, out).mul(share);
const strength = ring(1, 0.2).add(ring(0.66, 0.2)).add(ring(0.36, 0.25)); // adds to 0.65
material.colorNode = mix(deep, pale, step(away, 0.36));                   // the hue shifts inward
material.opacityNode = strength.mul(level);
```

`lashings/light.ts` does this already and is the one to share. It adds light, which suits the dark under Lashings; for light that has to show by day, leave the blending at normal.

### Trails

A trail is one strip of triangles through the last 8 to 12 places, narrowing to a point, in three flat bands from pale to deep. Its width is in whole game pixels, never under one. It is drawn once and needs no sorting within itself. Leave by narrowing, not by fading.

```ts
const age = uv().x;                                     // 0 at the head, 1 at the tail
const across = uv().y.sub(0.5).abs().mul(2);
material.maskNode = across.lessThan(age.oneMinus());
material.colorNode = mix(mix(pale, middle, step(0.25, age)), deep, step(0.6, age));
```

For a dash, draw three older copies in one flat colour at 0.5, 0.35 and 0.2.

### Glass, ice, magic circles, hits

- **Glass:** body at 0.25 to 0.4 in one cold tint, a whole outline, one hard white glint that does not turn with it.
- **Ice:** solid, three tones; see-through only where something is inside.
- **Magic circles and warnings:** lines two pixels wide, solid; the inside filled flat at 0.3, and at 0.6 as it lands. Turn them in steps, twelve a second.
- **Hits:** one flat pale colour over the whole body for two frames, then back. The switch that calms flashing turns it off.

### Numbers

- **Size.** Particles of one to three game pixels in the crowd, and one to three large shapes of 8 to 24 pixels that carry the effect. Whole pixels only.
- **Count.** 20 to 40 for a common moment, up to 100 for a rare one, within the 160 sparks we keep.
- **Time.** Drawings on twelve steps a second, places every frame but snapped to whole pixels.
- **Colours.** Three to five for one effect, from the palette, pale to deep. The palest covers under a tenth of the area.

## 6. Our own things, one by one

Size of work: S up to half a day, M one or two days, L more. "Decided" means that the owner has said yes and it is being done.

| Thing (`apps/client/src`) | Drawn now | Verdict |
| --- | --- | --- |
| **Ghost ship**, `boats/ghost.ts` | Dots, 74% there | **Change**, M: a ghost as above |
| Practice boat of the Arches, `arches/GhostBoat.ts` | Dots, 55% | **Change**, S, decided: the same ghost |
| Lantern beast and pools of light, `hunts/glow.ts` | Dots in 3 rings | **Change**, S, decided: light on the ground |
| Rings, shade and shaft of the hunts, same file | Dots along a smooth fade | **Change**, S: blend in 3 bands |
| Bodies of the great fish as they come and go, same file | Dots | **Change**, S: rise and sink; shine of its own stays |
| Orrowen's shafts, lamp and shape under the ice, `boss/Hart.ts`, `HartUnder.ts` | Dots | **Change**, M, decided |
| Its gaze on the floor, `boss/HartShow.ts` | Solid darts over 30% dots | **Change**, S: flat 0.3 under the darts |
| Floor of the lake, `boss/HartFloor.ts` | Dots for lamplight in the water | Change, S, with the above |
| Ithmere's marks, `boss/Marks.ts` | Solid lines, dotted filling | **Change**, S: flat filling; a warning has to be read at once |
| Ithmere's beams and basin, `boss/Lair.ts` | Solid core, dotted sides | **Change**, S: core and one flat band |
| Ithmere going, `boss/Serpent.ts` | Dots on a solid body | Change, M: sinks, or turns to ghost first |
| Drifting light, `fen/DriftingLight.ts` | Dots in 3 rings | **Change**, S |
| Light at the doors, `fen/HomeShow.ts` | Dots in 3 rings | **Change**, S |
| Old streets, planks, stripes of light, `fen/FenShow.ts`, `Planks.ts` | Dots while they come | **Change**, M: blend for half a second, then solid |
| Ring from the bell, `fen/FenShow.ts` | Solid thin line | Keep |
| Side of the remembered pools, `fen/PastRooms.ts` | Dots | Change, S: flat |
| Drowned houses, `fen/Remembered.ts` | Blended, depth first | **Keep**: the model for the rest |
| Mist round the Fen, `fen/MistBank.ts` | Flat sheets at 0.5 | **Keep** |
| Beam of the Snuffed Light, `isles/Beam.ts` | Dots on water and in the air | **Change**, S; the air is the worst, at 4 to 24% |
| Shaft in the Low Hold, `isles/Hold.ts` | Blended in 3 steps; its pool dotted | Keep the shaft, change the pool, S |
| Steam, `isles/Steam.ts` | Solid balls that thin to dots, with outlines | **Change**, S: shrink in 4 steps |
| Boiling water, `isles/Kettle.ts` | Hard cells of foam | Keep |
| Light under Lashings, `lashings/light.ts` | Added in flat rings | **Keep**, and share it |
| Hung ship, `lashings/LashShow.ts`; cloud and fingers, `isles/veil.ts` | Dots before the player | Change with giving way |
| Leaves and roofs giving way, `render/giveWay.ts`, `swelter/*` | A clear round with a rim of dots in 4 steps | **Change**, M: see below |
| Boat walls cut away, `boats/cutaway.ts` | Left out whole | Keep |
| Sparks, `effects/Sparks.ts`; motes of gear, `effects/auras` | Solid, dots at the end | Keep |
| Auras of fish, `aura` | Painted pixels, blended; pool in 2 rings | **Keep** |
| See-through fish, `fish/FishModel.ts` | Blended in the world; gaps on a card | Keep the world; card, S: one flat strength |
| Fish as shadows, `passers`, `skyglass/FlatShadows.ts` | Flat blend | Keep |
| Skyglass and the sky pool, `skyglass/Mirror.ts`, `frostspire/SkyPool.ts` | Dots between bands; the northern lights as dots | Keep the bands; lights, S: 3 flat bands |
| Sea, `water/Water.ts` | Solid, dots at the rim of black water and in shafts | Keep the rim; shafts, S: flat |
| Fog and lying mist, `render/PixelPipeline.ts` | Flat steps, dots at the seams | Keep, dots tied to the world |
| Pools, falls, streams, foam, wakes, spilled water | Shapes on or off | Keep |
| Aquarium water, `hall/water.ts`; rain and leaves, `weather/Falling.ts`; rainbow and bolts, `weather/sights.ts`; blob shadow | Blended | Keep |
| Lava, glowing pools, lamps, windows | Solid with a halo | Keep |
| Test shapes, `playtest/shapes.ts` | Dots | Leave |

### The ten changes, best first

1. **One ghost** for the ship and the practice boat: depth first, one flat blend, blue-green, light rim, halo. **M** (the boat is decided)
2. **Light on water and floor** in three flat rings from one shared helper: lantern beast, drifting light, doors, Snuffed Light, Hold. **M** (the beast is decided)
3. **The glow picture blends**, so that light behind see-through things is not put out. **S**, and best done before the others.
4. **Beams and shafts** in two flat bands: Orrowen, Ithmere, the hunts, the Snuffed Light. **M** (Orrowen is decided)
5. **Boss marks** filled flat. **S**, and it makes a fight fairer to read.
6. **Giving way without speckles**: a clean opening whose rim is one ring of dots at most, marked so that the outline pass leaves it alone. **M**. Blending is not the answer here: hundreds of leaves cannot be sorted cheaply.
7. **Steam and puffs** shrink instead of dissolving. **S**
8. **Big things that come and go** move or blend for half a second. **M**
9. **Dots tied to the world** wherever they stay, so that they do not crawl as the camera moves. **S**. The rain that lands does this already: add `cameraPlace` before taking the whole pixel.
10. **Ribbon trails**, which we lack: a rod's whip, the diving bird, a leaping fish, the wake of a rare catch. **M**

**Where `effects.md` was wrong.** It advised dots instead of soft fading everywhere and warned against all smooth opacity. Its source for that was an article on a web page effect, not a pixel-art game, and it did not know what the outline pass does to holes. Its other advice holds: draw into the small picture, whole pixels, palette ramps, twelve steps a second. The line on thinning in `rendering.md` should say from now on that it is for sparks.

## 7. How sure this is

- **Sure:** that these games blend; why our ship looks like mesh; how our pictures are overwritten.
- **Fairly sure:** the steps and strengths. They come from what I saw and a drawing test with an invented ship, and need the owner's eye.
- **Not sure:** the cost on phones, how WebGL 2 behaves without the extension, and the mark for the rim. Each needs a try.
- **Not found:** makers' accounts of effects in Core Keeper's 3D world, Hyper Light Drifter, Noita, Gungeon, Loop Hero or Blasphemous. What stands there is from store pictures, some 190 looked at small and 32 details enlarged. Dots can hide in a small picture.

## 8. Sources

All read on 24 December 2026. Dates are those of the page where it gives one.

1. [Basic Dust, tModLoader wiki](https://github.com/tModLoader/tModLoader/wiki/Basic-Dust)
2. [Basic Projectile, tModLoader wiki](https://github.com/tModLoader/tModLoader/wiki/Basic-Projectile)
3. [Swinging energy sword, tModLoader examples](https://github.com/tModLoader/tModLoader/blob/1.4.4/ExampleMod/Content/Projectiles/ExampleSwingingEnergySwordProjectile.cs)
4. [Last Prism beam, tModLoader examples](https://github.com/tModLoader/tModLoader/blob/1.4.4/ExampleMod/Content/Projectiles/ExampleLastPrismBeam.cs)
5. [Wraith, Terraria Wiki](https://terraria.wiki.gg/wiki/Wraith)
6. [Lighting mode, Terraria Wiki](https://terraria.wiki.gg/wiki/Lighting_mode)
7. [Version 1.4.0.1, Terraria Wiki](https://terraria.wiki.gg/wiki/1.4.0.1), 16 May 2020, first half read
8. [Expert Shader Guide, tModLoader wiki](https://github.com/tModLoader/tModLoader/wiki/Expert-Shader-Guide)
9. [Quality of Love press release](https://thegg.net/press-releases/core-keeper-has-just-released-its-quality-of-love-update-via-steam-ea/), 8 February 2023
10. [Core Keeper interview, GamingBolt](https://gamingbolt.com/core-keeper-interview-1-0-release-future-plans-and-more), 5 September 2024
11. Core Keeper on Steam, [thread one](https://steamcommunity.com/app/1621690/discussions/0/3759978783504648689) and [two](https://steamcommunity.com/app/1621690/discussions/0/3824158683378588642), 2023; read as search extracts only
12. [Thierry Boulanger, MobileSyrup](https://mobilesyrup.com/2023/09/11/sea-of-stars-level-design-sabotage-studio-thierry-boulanger-interview/), 11 September 2023; search extract only
13. [Noel Berry on r/gamedev, mirror](https://axebps-redlib.hf.space/r/gamedev/comments/9a0cfr/how_is_the_hair_in_celeste_made/ldtw7f4/?context=3); search extract only
14. [Remaking Celeste's Lighting](https://www.noelberry.ca/posts/celeste_lighting), 25 September 2017
15. [Dead Cells' 3D pipeline, Thomas Vasseur](https://www.gamedeveloper.com/production/art-design-deep-dive-using-a-3d-pipeline-for-2d-animation-in-i-dead-cells-i-), 25 January 2018
16. [Animal Well's art and animation](https://www.gamedeveloper.com/art/creature-feature-the-surreal-pixel-art-and-animation-of-animal-well), 22 February 2022
17. [Billy Basso, PlayStation Blog](https://blog.playstation.com/?p=367113), 20 July 2022
18. [Eastward's creators](https://www.gamedeveloper.com/art/eastward-s-creators-share-insights-on-making-pixel-art-adventures), 11 October 2021
19. [Children of Morta postmortem](https://www.gamedeveloper.com/design/postmortem-children-of-morta), 2 November 2020
20. [Moonlighter, 80 Level](https://80.lv/articles/moonlighter-building-pixel-art-preparing-for-switch/), 14 November 2018
21. [Breaking the NES, Yacht Club Games](https://www.yachtclubgames.com/blog/breaking-the-nes/), 21 July 2014
22. [Temporary animated sprites, a Stardew modding guide](https://mushymato.github.io/TrinketTinker/guide/006-Temporary%20Animated%20Sprite.html); search extract only
23. [Dave the Diver, Game Developer](https://gamedeveloper.com/design/dave-the-diver); search extract only
24. [Art direction of Bloodless](https://www.gamedeveloper.com/art/deep-dive-behind-the-starkly-stylish-art-direction-of-bloodless), 20 August 2024
25. [3D Pixel Art Rendering, David Holland](https://davidholland.netlify.app/articles/3d-pixel-art-rendering), 24 September 2024, updated 26 May 2025
26. [Why modern games use dithering, Time Extension](https://www.timeextension.com/news/2026/03/the-sega-saturn-was-truly-ahead-of-its-time-heres-why-modern-games-use-dithering-instead-of-transparency), March 2026, with its comments
27. [Pixel Joint thread on transparent things](https://pixeljoint.com/forum/forum_posts.asp?TID=20953); search extract only
28. [Pixelblog 9, melee attacks](https://slynyrd.com/blog/2018/9/8/pixelblog-9-melee-attacks), 8 September 2018
29. [Players and makers on mixed pixel sizes](https://community.flowlab.io/t/mini-rant-stop-using-mixels/38287), and [an essay for them](https://yari-pixels.github.io/Articles/mixels.html); search extracts only
30. [A pixel artist renounces pixel art](https://www.killscreen.com/pixel-artist-renounces-pixel-art/), 22 May 2015
31. [Lucas Pope, Adventures in One Bit](https://blog.playstation.com/2019/10/17/return-of-the-obra-dinn-adventures-in-one-bit-out-tomorrow/), 17 October 2019
32. [Transparency with dithering, Tea For God](https://void-room.itch.io/tea-for-god/devlog/344788/solving-transparency-with-dithering), about 2022
33. [Surface-stable fractal dithering, Rune Skovbo Johansen](https://runevision.com/tech/dither3d)
34. [Lucas Pope and the 1-bit aesthetic](https://www.gamedeveloper.com/design/lucas-pope-and-the-rise-of-the-1-bit-dither-punk-aesthetic), 30 November 2015
35. [Is alpha test still the evil for mobile, Unity forum](https://discussions.unity.com/t/is-alpha-test-still-the-evil-for-mobile/684417), December 2017

Pictures: the games' own store pictures on Steam, and those in 14, 15, 25 and 31. Code of three 0.187.0: `MRTNode.js`, `WebGPUPipelineUtils.js`, `WebGLState.js`.
