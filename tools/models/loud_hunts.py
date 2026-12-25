"""
The last three great hunts of task 5.30, in the pieces the page moves them with
(apps/client/src/hunts), and what they leave with whoever has met them often.

As in hunts.py, everything of a beast is in metres as drawn, each piece about its
own joint, head end at +z. What is painted for `flame` gives off light.

- The Ash Flight is one ray, warm and turned to stone.
- The Quarrel is a head and a length of neck, in brown and in grey, and the knot
  between the two of them.
- Bergback is a broad beast, a flipper of it, the iceberg on its back, the anchor
  thrown over that, and the small pink one that was under it all.
"""

import math

from character import cloth, second
from far_hunts import bar
from hunts import piece, ring
from kit import model


# --- The Ash Flight -----------------------------------------------------------------------


@piece("ash-ray", 2)
def ash_ray(m, v):
    """A ray as wide as a table is long: a breath that has an ember in it, and the same in stone."""
    body, back, hem, heart = ("ashDark", "ashWarm", "blackSandLight", "ashLight") if v else ("mothCinder", "emberGold", "emberPetal", "emberWhite")
    lit = lambda part: part if v else part.use("flame")
    lit(m.loft([ring(0.62, 0.12, 0.05), ring(0.4, 0.34, 0.12, low=0.08), ring(-0.1, 0.42, 0.17, low=0.1), ring(-0.55, 0.22, 0.1, low=0.07), ring(-0.75, 0.07, 0.05)]).paint(body))
    lit(m.loft([ring(0.36, 0.13, 0.15, low=0.02), ring(-0.05, 0.22, 0.21, low=0.02), ring(-0.5, 0.08, 0.13, low=0.02)]).paint(heart))
    row = lambda x, front, rear, y, thick: [(x, y, front), (x, y + thick, (front + rear) / 2), (x, y, rear), (x, y - thick * 0.6, (front + rear) / 2)]
    for s in (-1, 1):
        lit(m.loft([row(s * 0.2, 0.46, -0.5, 0.02, 0.1), row(s * 0.65, 0.2, -0.42, 0.1, 0.06), row(s * 1.15, -0.2, -0.38, 0.05, 0.02)]).paint(back))
        # The hem of the wing, where it cools first.
        bar(m, (s * 0.3, 0.06, -0.52), (s * 1.12, 0.07, -0.4), 0.09, hem, "solid" if v else "flame", end=0.05)
        m.box(0.09, 0.07, 0.09).at(s * 0.2, 0.1, 0.45).paint("eye")
        bar(m, (s * 0.1, 0.0, 0.6), (s * 0.17, 0.02, 0.8), 0.07, body, "solid" if v else "flame", end=0.03)
    bar(m, (0, 0.02, -0.7), (0, 0.03, -1.55), 0.09, hem, "solid" if v else "flame", end=0.03)
    if v:
        # What stone has and breath has not: a crack, and a bit of moss already.
        bar(m, (-0.28, 0.17, 0.12), (0.3, 0.17, -0.22), 0.05, "ashDark")
        m.box(0.2, 0.05, 0.16).turn(20).at(0.24, 0.13, 0.05).paint("ruinMoss")


# --- The Quarrel --------------------------------------------------------------------------

# Skin, back, belly, frill and brow, of the brown one and of the grey one.
TWO = (
    ("wreckDeck", "bootLeatherDark", "boneOld", "feltRed", "bogWood"),
    ("stormSlate", "stormSlateDark", "stormFoam", "paintBlue", "stormSlateDeep"),
)


@piece("quarrel-head", 2)
def quarrel_head(m, v):
    """A sea serpent's head with its mouth open in the middle of a word."""
    skin, back, belly, frill, brow = TWO[v]
    m.loft([ring(-0.5, 0.42, 0.46), ring(0.0, 0.56, 0.56, low=0.3), ring(0.6, 0.5, 0.4, low=0.1), ring(1.25, 0.36, 0.26, low=0.05), ring(1.6, 0.22, 0.16, low=0.04)]).paint(skin)
    m.loft([ring(-0.45, 0.2, 0.55, low=0.1), ring(0.1, 0.26, 0.64, low=0.1), ring(0.7, 0.18, 0.46, low=0.1), ring(1.2, 0.1, 0.3, low=0.1)]).paint(back)
    with m.group() as jaw:
        m.loft([ring(-0.1, 0.34, 0.06, low=0.24), ring(0.6, 0.36, 0.05, low=0.18), ring(1.15, 0.2, 0.05, low=0.1)]).paint(skin)
        m.loft([ring(0.0, 0.26, 0.1, low=0.02), ring(0.95, 0.2, 0.1, low=0.02)]).paint("feltRed")
        for x in (-0.16, 0.16):
            m.pyramid(0.09, 0.15, 0.09).at(x, 0.04, 1.0).paint("ivoryLight")
    jaw.tilt(x=24).at(0, -0.18, 0.05)
    for s in (-1, 1):
        m.ball(0.17, 1).at(s * 0.42, 0.22, 0.5).paint("ivoryLight")
        m.box(0.08, 0.12, 0.1).at(s * 0.57, 0.33, 0.6).paint("eye")
        # Brows, each drawn down as far as they go.
        m.box(0.42, 0.13, 0.22).turn(s * -14).tilt(z=s * 24).at(s * 0.42, 0.52, 0.56).paint(brow)
        m.pyramid(0.08, -0.16, 0.08).at(s * 0.2, 0.0, 1.42).paint("ivoryLight")
        m.box(0.08, 0.05, 0.08).at(s * 0.12, 0.16, 1.5).paint("eye")
        for i, (y, z) in enumerate(((0.36, -0.35), (0.02, -0.4), (-0.28, -0.35))):
            bar(m, (s * 0.36, y * 0.6, -0.2), (s * (0.95 - i * 0.12), y * 1.5, z - 0.35), 0.16, frill, end=0.05)
    if v:
        # The grey one has a beard, which it strokes when it is right.
        m.pyramid(0.3, -0.55, 0.16).at(0, -0.45, 0.95).paint("stormFoam")
    else:
        for x, tall in ((-0.13, 0.42), (0.1, 0.55)):
            bar(m, (x, 0.5, -0.05), (x * 2.4, 0.5 + tall, -0.4), 0.14, "boneOldShade", end=0.04)


@piece("quarrel-length", 2)
def quarrel_length(m, v):
    """A length of neck of 1.1 m, its joint at the front, with a row of fins along the top."""
    skin, back, belly, frill, _ = TWO[v]
    m.loft([ring(0.08, 0.42, 0.44), ring(-0.55, 0.5, 0.5), ring(-1.18, 0.42, 0.44)]).paint(skin)
    m.loft([ring(0.05, 0.24, 0.1, low=0.47), ring(-0.55, 0.3, 0.1, low=0.55), ring(-1.15, 0.24, 0.1, low=0.47)]).paint(belly)
    m.loft([ring(-0.05, 0.16, 0.5, low=0), ring(-0.55, 0.2, 0.57, low=0), ring(-1.05, 0.16, 0.5, low=0)]).paint(back)
    m.loft([[(-0.04, 0.5, -0.3), (0.04, 0.5, -0.3), (0.04, 0.5, -0.85), (-0.04, 0.5, -0.85)], [(-0.02, 0.86, -0.75), (0.02, 0.86, -0.75), (0.02, 0.8, -0.95), (-0.02, 0.8, -0.95)]]).paint(frill)


@piece("quarrel-knot")
def quarrel_knot(m, v):
    """Where they are knotted: three loops of the one through three of the other."""
    def loop(on, skin, belly):
        """A thick rope through a row of spots."""
        for a, b in zip(on, on[1:]):
            bar(m, a, b, 0.86, skin)
        for x, y, z in on[1:-1]:
            m.ball(0.5, 1).at(x, y - 0.5, z).paint(belly)

    turn = lambda cx, cz, r, start, end, lift, n=6: [
        (cx + math.cos(math.radians(start + (end - start) * i / n)) * r, lift + math.sin(i / n * math.pi) * 0.75, cz + math.sin(math.radians(start + (end - start) * i / n)) * r)
        for i in range(n + 1)
    ]
    loop(turn(-0.8, 0.0, 1.25, 200, -110, 0.05), TWO[0][0], TWO[0][1])
    loop(turn(0.8, 0.0, 1.25, 20, -290 + 360, 0.35), TWO[1][0], TWO[1][1])
    loop(turn(0.8, -0.1, 1.3, 90, 330, 0.0), TWO[1][0], TWO[1][1])
    # A shoe and a sign that have been caught in it for some time.
    m.box(0.7, 0.42, 0.07).turn(28).tilt(z=14).at(-0.2, 0.95, 0.75).paint("plank")
    m.box(0.09, 0.9, 0.09).turn(28).tilt(z=14).at(-0.12, 0.35, 0.72).paint("post")
    m.box(0.42, 0.07, 0.09).turn(28).tilt(z=14).at(-0.22, 1.12, 0.77).paint("paintWhite")


# --- Bergback -----------------------------------------------------------------------------


@piece("berg-body")
def berg_body(m, v):
    """Something between a seal and a sofa, sunk to its chin by what it carries."""
    m.loft([ring(4.4, 0.7, 0.6, 9, low=0.5), ring(3.7, 1.35, 1.15, 9, low=0.9), ring(2.4, 1.9, 1.25, 9, low=1.2), ring(0.4, 2.9, 1.2, 9, low=1.5), ring(-2.2, 2.5, 0.95, 9, low=1.3), ring(-4.2, 0.9, 0.5, 9, low=0.6), ring(-5.0, 0.3, 0.25, 9)]).paint("slateViolet")
    m.loft([ring(4.5, 0.62, 0.2, 9, low=0.52), ring(3.75, 1.2, 0.2, 9, low=0.98), ring(2.5, 1.6, 0.1, 9, low=1.28)]).paint("furShade")
    for s in (-1, 1):
        # Eyes that are mostly shut, and a moustache with ice in it.
        m.ball(0.2, 1).at(s * 0.72, 0.72, 3.82).paint("eye")
        m.box(0.5, 0.14, 0.34).turn(s * 24).at(s * 0.74, 1.02, 3.86).paint("stormSlateLight")
        m.box(0.08, 0.06, 0.08).at(s * 0.76, 1.0, 4.12).paint("sparkWhite")
        for i, (dy, long) in enumerate(((0.16, 0.95), (-0.05, 1.05), (-0.26, 0.8))):
            bar(m, (s * 0.3, 0.12 + dy * 0.4, 4.5), (s * (0.3 + long), 0.05 + dy, 4.35 - i * 0.1), 0.13, "furPale" if i % 2 else "iceSheet", end=0.05)
        m.loft([ring(-4.6, 0.25, 0.12), ring(-5.4, 0.55, 0.1), ring(-6.2, 0.16, 0.05)]).turn(s * 26).at(s * -1.9, 0.12, 0.1).paint("stormSlateLight")
    m.ball(0.24, 1).scale(1.3, 0.8, 0.8).at(0, 0.3, 4.78).paint("eye")


@piece("berg-flipper")
def berg_flipper(m, v):
    """Its right flipper, which it rows with, about where it joins."""
    row = lambda x, front, rear, y, thick: [(x, y, front), (x, y + thick, (front + rear) / 2), (x, y, rear), (x, y - thick, (front + rear) / 2)]
    m.loft([row(-0.3, 0.75, -0.75, 0, 0.3), row(1.0, 0.55, -0.95, 0.05, 0.22), row(2.1, -0.15, -1.1, 0.0, 0.1)]).paint("stormSlateLight")
    for z in (-0.35, -0.65, -0.95):
        bar(m, (1.7, 0.06, z), (2.35, 0.0, z - 0.12), 0.13, "snowViolet", end=0.06)


@piece("berg-ice")
def berg_ice(m, v):
    """The iceberg: a tall end and a low one, snow on top, and what others have left on it."""
    def block(on, colour, slot="solid"):
        return m.loft([[(x, y, z) for x, z in corners] for y, corners in on]).paint(colour).use(slot)

    foot = [(-2.7, -2.4), (-0.6, -3.1), (2.0, -2.5), (2.8, -0.3), (2.2, 2.0), (0.2, 2.5), (-2.1, 1.9), (-3.0, -0.2)]
    waist = [(-2.2, -2.1), (-0.5, -2.7), (1.6, -2.1), (2.1, -0.3), (1.5, 1.4), (0.1, 1.7), (-1.6, 1.4), (-2.4, -0.2)]
    block([(0, foot), (1.5, waist)], "iceBlue")
    block([(1.5, waist), (1.75, [(x * 0.86, z * 0.86) for x, z in waist])], "snow")
    tall = [(-1.5, -1.9), (0.2, -2.3), (1.2, -1.2), (0.7, 0.1), (-0.8, 0.3), (-1.8, -0.7)]
    block([(1.6, tall), (3.3, [(x * 0.62 - 0.1, z * 0.62 - 0.3) for x, z in tall])], "iceSheet")
    block([(3.3, [(x * 0.62 - 0.1, z * 0.62 - 0.3) for x, z in tall]), (4.7, [(x * 0.16 - 0.3, z * 0.16 - 0.8) for x, z in tall])], "snow")
    # Old blue seams, and icicles along the front, over its brow.
    bar(m, (-2.75, 0.4, -1.1), (-1.1, 1.45, 1.55), 0.16, "iceDeep", end=0.06)
    bar(m, (2.62, 0.3, 0.6), (1.75, 1.45, -1.3), 0.16, "iceDeep", end=0.06)
    for x, long in ((-1.5, 0.5), (-0.8, 0.8), (0.0, 0.55), (0.75, 0.75), (1.4, 0.45)):
        m.pyramid(0.26, -long, 0.26).at(x, 1.5, 1.62 - abs(x) * 0.12).paint("iceSheet")
    # A flag on it: somebody claimed it, and went home.
    bar(m, (1.0, 1.7, 0.6), (1.12, 3.3, 0.62), 0.09, "post")
    m.loft([[(1.12, 3.25, 0.6), (1.12, 2.75, 0.6), (1.12, 2.75, 0.66), (1.12, 3.25, 0.66)], [(1.95, 3.08, 0.42), (1.95, 2.85, 0.42), (1.95, 2.85, 0.48), (1.95, 3.08, 0.48)]]).paint("tentOrange")


@piece("berg-anchor")
def berg_anchor(m, v):
    """An ice anchor: three hooks on a shank, hooks down, its ring at +y for the rope."""
    m.cylinder(0.09, 0.95, 7).at(0, 0, 0).paint("iron")
    m.lathe([(0.12, 0), (0.2, 0.05), (0.2, 0.12), (0.12, 0.17)], 8).at(0, 0.92, 0).paint("brass")
    for i in range(3):
        a = i / 3 * math.tau
        s, c = math.sin(a), math.cos(a)
        bar(m, (0, 0.06, 0), (s * 0.5, 0.0, c * 0.5), 0.13, "iron")
        bar(m, (s * 0.5, -0.02, c * 0.5), (s * 0.66, 0.36, c * 0.66), 0.13, "stormSlateLight", end=0.03)


@piece("berg-rope")
def berg_rope(m, v):
    """The rope of an anchor, from its ring up over the ice towards +x and down the other side."""
    on = [(0, 0, 0), (0.9, 0.85, 0.3), (2.0, 1.1, 0.75), (4.0, 1.1, 0.75), (5.2, 0.6, 0.4), (6.4, -1.2, 0.5)]
    for a, b in zip(on, on[1:]):
        bar(m, a, b, 0.1, "rope")


@piece("berg-pink")
def berg_pink(m, v):
    """What was under it: small, pink and very glad."""
    m.loft([ring(0.85, 0.16, 0.14), ring(0.65, 0.4, 0.38, low=0.3), ring(0.2, 0.5, 0.44, low=0.34), ring(-0.4, 0.42, 0.34, low=0.28), ring(-0.85, 0.12, 0.12)]).paint("coralPink")
    m.loft([ring(0.6, 0.26, 0.05, low=0.34), ring(0.1, 0.34, 0.05, low=0.4), ring(-0.4, 0.22, 0.05, low=0.32)]).paint("blossomLight")
    for s in (-1, 1):
        # Eyes shut, for once in a good way.
        m.box(0.15, 0.05, 0.06).tilt(z=s * -18).at(s * 0.24, 0.24, 0.72).paint("eye")
        m.box(0.12, 0.06, 0.05).at(s * 0.32, 0.08, 0.7).paint("coralRed")
        bar(m, (s * 0.4, 0.0, 0.2), (s * 0.85, 0.2, 0.05), 0.2, "coralPink", end=0.07)
        bar(m, (0, 0.02, -0.8), (s * 0.32, 0.1, -1.2), 0.17, "coralPink", end=0.06)
    m.box(0.1, 0.07, 0.07).at(0, 0.12, 0.85).paint("coralDark")
    # One last lump of ice, as a hat.
    m.box(0.3, 0.17, 0.26).turn(16).at(0.05, 0.4, 0.2).paint("iceSheet")


# --- What is given to whoever has met them often ------------------------------------------


@model("bobber-let-it-out", "bobbers", variants=2, sits="water")
def let_it_out(m, v):
    """A very small breath with an ember in it. At a bite it is let out."""
    m.lathe([(0.07, -0.1), (0.18, -0.03), (0.18, 0.04), (0.09, 0.09)], 9).paint("ashDark")
    m.lathe([(0.1, 0.07), (0.15, 0.13), (0.11, 0.2), (0, 0.23)], 9).paint("ashWarm" if v else "mothCinder").use("solid" if v else "flame")
    for s in (-1, 1):
        wing = m.loft([[(s * 0.07, 0.12, 0.09), (s * 0.07, 0.17, 0), (s * 0.07, 0.12, -0.09)], [(s * 0.3, 0.3 if v else 0.15, -0.02), (s * 0.3, 0.32 if v else 0.17, -0.05), (s * 0.3, 0.3 if v else 0.15, -0.08)]])
        wing.paint("emberGold").use("flame")
    for y, r in (((0.34, 0.05), (0.46, 0.035)) if v else ((0.27, 0.03),)):
        m.ball(r, 1).at(0.02, y, 0).paint("ashLight")


@model("bobber-both-sides", "bobbers", variants=2, sits="water")
def both_sides(m, v):
    """Two small heads on one float, that look away from each other, and at a bite turn round."""
    m.lathe([(0.06, -0.1), (0.19, -0.02), (0.17, 0.05), (0.06, 0.08)], 10).paint("canvas")
    for s, side in ((-1, 0), (1, 1)):
        skin, back, _, frill, brow = TWO[side]
        way = -s if v else s
        bar(m, (s * 0.07, 0.02, 0), (s * 0.12, 0.25, 0), 0.1, skin)
        m.box(0.17, 0.1, 0.11).at(s * 0.12 + way * 0.04, 0.24, 0).paint(skin)
        m.box(0.08, 0.05, 0.09).at(s * 0.12 + way * 0.15, 0.25, 0).paint(back)
        for z in (-0.055, 0.055):
            m.box(0.03, 0.035, 0.02).at(s * 0.12 + way * 0.05, 0.29, z).paint("eye")
        m.pyramid(0.1, 0.09, 0.03).at(s * 0.12 - way * 0.03, 0.33, 0).paint(frill)
    if v:
        m.box(0.03, 0.1, 0.03).at(0, 0.42, 0).paint("feltRed")
        m.box(0.03, 0.03, 0.03).at(0, 0.37, 0).paint("feltRed")


@model("bobber-tip-of-it", "bobbers", variants=2, sits="water")
def tip_of_it(m, v):
    """The top of an iceberg as big as a plum. At a bite one sees that two eyes were under it."""
    m.lathe([(0, -0.24), (0.13, -0.17), (0.2, -0.05), (0.19, 0.02)], 7).paint("iceDeep")
    lift = 0.09 if v else 0
    m.loft([[(-0.18, lift, -0.12), (0.02, lift, -0.18), (0.19, lift, -0.04), (0.12, lift, 0.15), (-0.12, lift, 0.14)], [(-0.1, 0.16 + lift, -0.07), (0.01, 0.17 + lift, -0.1), (0.1, 0.13 + lift, -0.02), (0.06, 0.13 + lift, 0.08), (-0.07, 0.15 + lift, 0.07)]]).paint("iceSheet")
    m.loft([[(-0.1, 0.16 + lift, -0.07), (0.01, 0.17 + lift, -0.1), (0.1, 0.13 + lift, -0.02), (0.06, 0.13 + lift, 0.08), (-0.07, 0.15 + lift, 0.07)], [(-0.03, 0.31 + lift, -0.03)] * 5]).paint("snow")
    if v:
        m.cylinder(0.14, 0.1, 9).at(0, 0, 0).paint("coralPink")
        for x in (-0.055, 0.055):
            m.box(0.035, 0.05, 0.03).at(x, 0.03, 0.13).paint("eye")
    bar(m, (0.05, 0.2 + lift, 0), (0.06, 0.38 + lift, 0), 0.02, "post")
    m.box(0.1, 0.06, 0.015).at(0.11, 0.33 + lift, 0).paint("tentOrange")


@model("decor-on-the-rocks", "aquarium")
def on_the_rocks(m, v):
    """A lump of ice for one's drink, in a glass that fits it, with light in it."""
    m.cylinder(0.46, 0.06, 12).at(0, 0, 0).paint("glassPale")
    # Staves of glass and none between them, for the ice to be seen.
    for i in range(8):
        a = (i + 0.5) / 8 * math.tau
        bar(m, (math.sin(a) * 0.44, 0.05, math.cos(a) * 0.44), (math.sin(a) * 0.54, 0.92, math.cos(a) * 0.54), 0.05, "glassPale")
        b = (i + 1.5) / 8 * math.tau
        bar(m, (math.sin(a) * 0.55, 0.93, math.cos(a) * 0.55), (math.sin(b) * 0.55, 0.93, math.cos(b) * 0.55), 0.06, "glassWhite")
    m.lathe([(0.43, 0.06), (0.46, 0.3), (0, 0.31)], 12).paint("dawnCone")
    m.box(0.46, 0.44, 0.44).bevel(0.05).turn(24).tilt(x=9, z=-12).at(0.02, 0.24, 0).paint("iceSheet").use("flame")
    m.box(0.3, 0.28, 0.3).bevel(0.04).turn(-18).tilt(z=20).at(-0.12, 0.62, 0.08).paint("iceBlue").use("flame")
    m.box(0.32, 0.03, 0.03).turn(24).at(0.04, 0.72, 0.1).paint("sparkWhite").use("flame")
    bar(m, (0.2, 0.3, -0.18), (0.52, 1.3, -0.4), 0.06, "tentOrange")


@model("neck-oldknot", "character", sits="joint")
def neck_oldknot(m, v):
    """A knot as thick as an arm, brown and grey, that nobody has undone for a hundred years."""
    cloth(m.box(0.56, 0.13, 0.46).bevel(0.03).at(0, 0.5, 0), "wreckDeck")
    second(m.box(0.6, 0.08, 0.5).bevel(0.02).at(0, 0.45, 0), "stormSlate")
    for s in (-1, 1):
        part = lambda one, colour: cloth(one, colour) if s < 0 else second(one, colour)
        colour = "wreckDeck" if s < 0 else "stormSlate"
        part(m.box(0.17, 0.15, 0.13).turn(s * 12).tilt(z=s * 34).at(s * 0.09, 0.4, 0.25), colour)
        part(m.box(0.1, 0.24, 0.08).tilt(z=s * 16).at(s * 0.12, 0.2, 0.25), colour)
        part(m.pyramid(0.15, -0.09, 0.09).tilt(z=s * 16).at(s * 0.12, 0.2, 0.25), colour)
    m.box(0.12, 0.1, 0.15).at(0, 0.42, 0.27).paint("boneOld")


@model("back-ashwings", "character", sits="joint")
def back_ashwings(m, v):
    """Wings of ash that is still warm along the bones, folded a little."""
    for s in (-1, 1):
        root, bend, tip = (s * 0.08, 0.36, -0.08), (s * 0.4, 0.66, -0.2), (s * 0.78, 0.3, -0.26)
        bar(m, root, bend, 0.08, "emberGold", "flame", end=0.06)
        bar(m, bend, tip, 0.06, "mothCinder", "flame", end=0.03)
        for i, (x, y) in enumerate(((0.72, -0.02), (0.54, -0.14), (0.34, -0.18), (0.17, -0.06))):
            t = 1 - i / 4
            top = [bend[k] + (tip[k] - bend[k]) * t for k in range(3)] if i < 3 else [(root[k] + bend[k]) / 2 for k in range(3)]
            feather = m.loft([[(top[0] - 0.1, top[1], top[2]), (top[0] + 0.1, top[1], top[2]), (top[0] + 0.1, top[1], top[2] - 0.04), (top[0] - 0.1, top[1], top[2] - 0.04)], [(s * x - 0.03, y, -0.22), (s * x + 0.03, y, -0.22), (s * x + 0.03, y, -0.25), (s * x - 0.03, y, -0.25)]])
            feather.paint("ashLight" if i % 2 else "ashWarm").use("tint")
    m.box(0.24, 0.2, 0.07).at(0, 0.24, -0.05).paint("ashDark").use("tint")
