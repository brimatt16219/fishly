# Effects: what the game has, and how to make them better

Research for the owner's request of 21 December 2026: "really cool effects", with libraries, tools, skills, MCP servers, techniques, and a look at the effects already in the game. Library versions were read from npm on that day. Links are the sources; anything not confirmed is said so.

**Corrected on 24 December 2026:** section 5 advises dots in place of blending for everything see-through. That is right only for small sparks and close tones; `pixel-effects.md` has the rule.

## 1. What the game has now

The scene and its light are well developed. What is missing is feedback when something happens.

**In the world** (all drawn into the low-resolution picture, so they sit on the pixel grid):

| Effect | Where | How it is made | Weakness |
| --- | --- | --- | --- |
| Splash droplets | `effects/Splashes.ts` | 96 white cubes, one game pixel each, in one instanced draw; fewer on lower quality | Only white cubes: no foam ring, mist or shaped sprites |
| Ripples | `water/Water.ts` | Rings in the water shader, 8 at once, 2.6 s | Fine as they are |
| Water | `water/Water.ts` | Waves, 4 depth bands, refraction (off on low), shore foam, glints | Colours written in the shader, not from `palette.json` |
| Reflections | `render/Reflection.ts` | Mirror pass broken into rows by wind, high only | The sky is never reflected |
| Fish shadows | `fish/shoal.ts` | Up to 16 ovals in the water shader | Never react: no scatter, no bubbles |
| Glow | `render/glow.ts` | Glowing things drawn apart and blurred; off on low | Used only by lamps, glints and the Shiny band |
| Light shafts, mist, outlines | `render/PixelPipeline.ts` | Screen passes, stepped | No vignette, though `rendering.md` lists one |
| Shiny band | `fish/FishModel.ts` | A band of light sweeps the fish | Only reachable with the development keys; real catches are never Shiny yet (task 2.4) |

**On the interface:** there is no CSS animation anywhere, and no helper for tweening, particles, sprite sheets, screen shake or hit-stop. The catch card appears at once with no entrance, and every rarity looks the same. A sale only plays a coin sound and changes a number. **A new level only plays a chime.** Notes, chat bubbles and the guide's "done" appear and vanish at once.

**The biggest gaps:** the level-up, coins and selling, the catch reveal (no burst, flash or pause, and nothing by rarity), Shiny in real play, and any motion at all on the interface.

## 2. Libraries

| Library | State | Fit |
| --- | --- | --- |
| [three.quarks](https://github.com/Alchemist0823/three.quarks) 0.18.0 | Maintained, MIT. Has a `three.quarks/webgpu` entry on node materials, flipbooks, trails, and a visual editor at quarks.art | Possible. Its own roadmap still lists WebGPU as unfinished; untested on our WebGL 2 fallback |
| [wawa-vfx](https://github.com/wass08/wawa-vfx) | Last release September 2025; React Three Fiber; no WebGPU | No |
| [three-nebula](https://github.com/creativelifeform/three-nebula) | "WebGL based" | No |
| core-vfx, @newkrok/three-particles, three-plume, @nachi-vfx/three | Young, aimed at React Three Fiber, or pinned to other versions of three | No |
| **three.js's own examples** | `webgpu_compute_particles_rain`, `_snow`, `webgpu_tsl_vfx_flames`, `_tornado`, `_linkedparticles`, `webgpu_instance_sprites`, `webgpu_postprocessing_pixel` ([list](https://threejs.org/examples/files.json)) | The best starting point: same three, same shader language |

GPU particle code (compute) is often said not to run on the WebGL 2 fallback. The three 0.187 installed here does run it, through transform feedback (`WebGLBackend.js`, `compute()`), checked on 21 December. Which parts are missing there is not written down anywhere, so every such effect must be tried with `?gl`.

## 3. Tools for making effects

- **Blender, baked to sprite sheets.** Already scripted here, and already the rule for models. A splash, smoke or swirl rendered at the game's own pixel size in flat palette colours keeps everything in one pipeline. No new tool.
- **Dotquill.** Already connected: palette-based pixel frames with an audit. Good for hand-drawn bursts, sparkles and interface icons. Its default folder is another project, so always give a folder in this repository.
- **[Pixel FX Designer](https://codemanu.itch.io/particle-fx-designer)** (about $10 to $15), and [JuiceFX](https://codemanu.itch.io/juicefx) (about $20, Windows only). A particle editor that renders pixel-art sprite sheets in an imported palette, and a tool that adds squash, flash and wobble to a sprite. A purchase, so the owner's choice.
- **Aseprite**, for touching frames up by hand. It exports sheets from the command line.
- **Not a fit:** EmberGen (soft, high-resolution smoke, paid) and Effekseer (its web player is WebGL only and disturbs three's state).

## 4. Skills and MCP servers

- **[dgreenheck/webgpu-claude-skill](https://github.com/dgreenheck/webgpu-claude-skill)**, MIT, updated for three r183 and later. It teaches TSL, compute particles and post-processing. It is the most useful single addition for writing our effects.
- **Aseprite MCP servers** ([diivi/aseprite-mcp](https://github.com/diivi/aseprite-mcp) and others). Young community projects; Dotquill already covers most of it.
- **Shader MCP servers** (Shade, ShaderToy-MCP and others). Immature, and none speak TSL.
- **Image-generating sprite services** (PixelLab, Retro Diffusion and others) make AI art. That would need the owner's decision against the rule that the art is Fishly's own.
- No MCP server or skill made for effects in particular was found.

## 5. Techniques that keep effects pixel-stable

- **Draw effects into the low-resolution picture**, never on top at screen size. A Short Hike does the same ([postmortem](https://80.lv/articles/gdc-a-short-hike-postmortem)).
- **Snap each sprite's centre to a whole game pixel** after projecting it, so it doesn't creep.
- **Dithered see-through instead of soft fading.** Compare against a 4×4 pattern and drop the pixel below it ([article](https://tympanus.net/codrops/2025/06/04/building-a-real-time-dithering-shader/)). It stays crisp and needs no sorting.
- **Colour ramps of 3 to 5 palette steps** for an effect's age or heat, never smooth gradients. A light burst is a sprite that adds light, cut to those steps.
- **Animate on twos or threes**: frames step at 12 or 8 a second on a fixed clock. Add one or two smear frames for a fast move, such as the splash or the line whipping out.
- **Hit-stop and shake in whole game pixels.** Freeze a few frames at the bite or the catch, and move the camera by whole pixels only. Celeste pauses four frames on a dash ([article](https://www.gamespot.com/articles/celeste-dev-explains-how-they-made-their-game-feel/1100-6474775/)); see also Vlambeer's "The Art of Screenshake".
- **Outlines.** Keep small particles out of the outline pass. Give large ones (an aura, the reveal) a one-pixel rim in their own shader.
- **GPU particles** for rain, fireflies and snow, with positions from a seed.
- **Interface motion in CSS with `steps()`**, whole-pixel moves, whole-number scaling, number pops, and sprite sheets stepped through `background-position`.
- **Reading:** [Stylized VFX in RiME](https://simonschreibt.de/gat/stylized-vfx-in-rime/), [Art Directing VFX for Stylized Games (GDC 2017)](https://gdcvault.com/play/1024715/Art-Directing-VFX-for-Stylized), the [RealtimeVFX forum](https://realtimevfx.com), and [a write-up of the 3D pixel-art look](https://davidholland.netlify.app/articles/3d-pixel-art-rendering).

**Games to learn from (methods only, never their look):**

- A Short Hike: readability in few pixels.
- Dead Cells: steadying low-resolution 3D pixels ([case study](https://80.lv/articles/case-study-dead-cells-character-art-pipeline)).
- Sea of Stars: light on pixel art, a model for night lanterns and rare-fish glow.
- Celeste: small, short, layered feedback.
- Hades: effects readable at a glance ([breakdown](https://80.lv/articles/a-behind-the-scenes-look-at-the-effects-in-hades)).
- RiME: stylised water.

## 6. Recommendation

1. **A small effects module of our own** in TSL: instanced sprites snapped to the grid, dithered fading, palette ramps, stepped frames and a sprite-sheet reader. It is a few hundred lines and follows the pixel rules completely. three.quarks stays a reference unless it passes a `?gl` test.
2. **One "feel" layer** shared by every event: hit-stop, whole-pixel shake, flash frames, and CSS `steps()` motion on the interface. The bite, the catch, a coin and a level-up all use it.
3. **Sprite sheets made at the game's own size** in Blender or Dotquill, in palette colours only: splashes, the bobber going under, a reveal burst for each rarity, and the level-up burst.
4. **GPU particles** for rain, fireflies and storms later (task 2.7), from three's rain example. Low quality gets fewer particles drawn without compute.
5. **Add the TSL skill** for writing the effects.

**Avoid:** blur that smears pixels unless it is stepped after the blur and kept off low quality; smooth alpha fades; Effekseer; EmberGen-style soft smoke; and AI-generated sprites unless the owner decides otherwise.

**Not confirmed:** three.quarks on the WebGL 2 fallback, what the fallback's GPU particle code cannot do, EmberGen's price, and whether the young React Three Fiber packages are still maintained.
