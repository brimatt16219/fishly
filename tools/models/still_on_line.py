"""
The One Still on the Line (task 5.28), the great boss of the Godsdeep: a fish as long as a
lane that has been on a sleeper's hook since before there were lanes; and What Took the
Sinker, the hunt at the hole in the Soundings. In the pieces the page moves them with
(apps/client/src/boss/Still.ts and apps/client/src/hunts/SinkerTaker.ts), beside what they
leave with players.

Everything of the great one is in metres as drawn, its face at +z, each piece about its own
joint: a length of it begins at its joint and goes back from there. Fins are right ones: the
page mirrors them. What is painted for `flame` gives off light.
"""

import math

from aquarium import decor
from character import TOP, cloth, hat, second
from far_hunts import bar
from hunts import piece as hunted
from kit import model
from rods import TIP, around, bent, grip, plate, reel, rod, round_plate, shaft, stick

GROUP = "still-on-line"


def piece(name, variants=1):
    return model(name, GROUP, variants=variants, sits="joint")


def lump(m, x0, y0, x1, y1, z0, z1, inset, colour):
    """A block whose front is smaller than its back, so that it is round to the light."""
    ring = lambda i, z: [(x0 + i, y0 + i, z), (x1 - i, y0 + i, z), (x1 - i, y1 - i, z), (x0 + i, y1 - i, z)]
    return m.loft([ring(0, z0), ring(0, z0 + (z1 - z0) * 0.55), ring(inset, z1)]).paint(colour)


def over(z, wide, tall, lift=0.0, sides=6):
    """The upper half of an outline round the z axis, flat below."""
    return [(wide * math.cos(math.pi * i / sides), lift + tall * math.sin(math.pi * i / sides), z) for i in range(sides + 1)]


def under(z, wide, low, lift=0.0, sides=4):
    """And the lower half, flat above."""
    return [(wide * math.cos(math.pi * i / sides), lift - low * math.sin(math.pi * i / sides), z) for i in range(sides + 1)]


def two(m, rows, back, belly):
    """A length of a fish, dark above and pale below: rows of z, half as wide, as high, as low."""
    m.loft([over(z, w, up) for z, w, up, low in rows]).paint(back)
    m.loft([under(z, w * 0.97, low, 0.05) for z, w, up, low in rows]).paint(belly)


def hook_of(m, size, metal, thick, y=0.0, z=0.0):
    """A hook in the plane of x and y: its eye above, its point turned back up at one side."""
    points = ((0, 1.0), (0, -0.4), (0.16, -0.84), (0.56, -1.0), (0.94, -0.8), (1.02, -0.36))
    for (x0, y0), (x1, y1) in zip(points, points[1:]):
        bar(m, (x0 * size, y + y0 * size, z), (x1 * size, y + y1 * size, z), thick, metal)
    bar(m, (1.02 * size, y - 0.36 * size, z), (1.0 * size, y + 0.02 * size, z), thick, metal, end=thick * 0.2)
    bar(m, (0.98 * size, y - 0.2 * size, z), (0.72 * size, y - 0.44 * size, z), thick * 0.7, metal, end=thick * 0.2)
    m.lathe([(0.1 * size, -0.04 * size), (0.2 * size, 0), (0.1 * size, 0.04 * size)], 7).tilt(x=90).at(0, y + 1.14 * size, z).paint(metal)


# --- The one still on the line ------------------------------------------------------------


@piece("still-head")
def head(m, v):
    """Its head: broad, blunt and very old, with an eye on each side that has seen everything and liked most of it."""
    two(m, ((-0.2, 1.9, 1.75, 1.3), (1.2, 1.95, 1.7, 1.3), (2.6, 1.6, 1.35, 1.1), (3.6, 1.05, 0.85, 0.75), (3.9, 0.6, 0.5, 0.45)), "inkIndigo", "pillowWhite")
    # Its lips, a little to one side in a smile, and what grows on a chin that is never moved.
    for s in (-1, 1):
        bar(m, (0, 0.02, 4.0), (s * 1.05, 0.06, 3.55), 0.3, "pillowShade")
        bar(m, (s * 1.05, 0.06, 3.55), (s * 1.52, 0.36, 2.7), 0.26, "pillowShade", end=0.12)
        m.ball(0.44, 1).scale(0.5, 0.7, 1).at(s * 1.6, 0.02, 2.2).paint("blush")
        # The eye, the light in it, and a lid that hangs a little.
        m.ball(0.62, 2).scale(0.6, 1, 1).at(s * 1.62, 0.28, 1.75).paint("pillowWhite")
        m.box(0.42, 0.76, 0.74).at(s * 1.86, 0.52, 1.98).paint("inkDark")
        m.box(0.12, 0.28, 0.26).at(s * 2.04, 0.9, 2.24).paint("spongeGlow").use("flame")
        m.box(0.5, 0.26, 1.34).tilt(z=-s * 24).at(s * 1.72, 1.36, 1.75).paint("inkStone")
        # The gill, in three strokes.
        for k in range(3):
            m.box(0.12, 1.3 - k * 0.24, 0.16).tilt(x=-14).at(s * (1.94 - k * 0.01), -0.1 + k * 0.12, 0.5 - k * 0.36).paint("inkDark")
    # Whiskers, white as anybody's by now.
    for s in (-1, 1):
        bar(m, (s * 0.7, -0.2, 3.6), (s * 1.3, -0.7, 4.2), 0.14, "pillowWhite", end=0.09)
        bar(m, (s * 1.3, -0.7, 4.2), (s * 2.0, -0.6, 4.4), 0.09, "pillowWhite", end=0.03)
    # Lights on its brow, as it wants somebody to see by.
    for x, y, z, size in ((0, 1.62, 1.4, 0.3), (-0.62, 1.5, 1.0, 0.22), (0.62, 1.5, 1.0, 0.22), (0, 1.32, 2.5, 0.2)):
        m.box(size, 0.16, size).at(x, y, z).paint("spongeGlow").use("flame")
    # What has settled there: a shell or two, and an old cork float.
    m.cone(0.3, 0.34, 6).at(-1.1, 1.24, 0.4).paint("choirPale")
    m.cone(0.2, 0.24, 6).at(-1.4, 1.0, 0.0).paint("choirWhite")


LENGTHS = (
    ((0.2, 1.88, 1.74, 1.3), (-1.3, 2.0, 1.86, 1.36), (-2.7, 1.82, 1.7, 1.2)),
    ((0.2, 1.8, 1.68, 1.18), (-1.3, 1.62, 1.54, 1.02), (-2.7, 1.38, 1.34, 0.86)),
    ((0.2, 1.36, 1.32, 0.84), (-1.3, 1.14, 1.14, 0.7), (-2.7, 0.86, 0.92, 0.54)),
    ((0.2, 0.84, 0.9, 0.52), (-1.3, 0.58, 0.7, 0.38), (-2.7, 0.34, 0.5, 0.26)),
)


@piece("still-length", 4)
def length(m, v):
    """A length of its back. Something of every sea it has been through is still on it."""
    rows = LENGTHS[v]
    two(m, rows, ("inkIndigo", "inkStone")[v % 2], "pillowWhite")
    (_, w0, up0, _), (_, w1, up1, _), (_, w2, up2, _) = rows
    # Its fin along the back, in soft folds.
    for k in range(3):
        z = -0.2 - k * 0.85
        t = k / 2
        up = up0 + (up2 - up0) * t
        tall = (0.7, 0.9, 0.8, 0.6)[v]
        m.loft([[(-0.09, up - 0.2, z), (0.09, up - 0.2, z), (0.09, up - 0.2, z - 0.8), (-0.09, up - 0.2, z - 0.8)], [(-0.05, up + tall * 0.8, z - 0.3), (0.05, up + tall * 0.8, z - 0.3), (0.05, up + tall, z - 1.0), (-0.05, up + tall, z - 1.0)]]).paint(("inkLight", "blanketBlue")[k % 2])
    # A row of lamps down each side, as windows in a train that goes by at night.
    for s in (-1, 1):
        for k in range(2):
            z = -0.6 - k * 1.25
            t = (k * 1.25 + 0.6) / 2.7
            wide = w0 + (w2 - w0) * t
            m.box(0.2, 0.3, 0.42).at(s * (wide * 0.985), 0.16, z).paint("spongeGlow").use("flame")
    if v == 0:
        # Weed from under a lantern, and a shell that has never let go.
        for k in range(3):
            bar(m, (-1.2 - k * 0.1, 1.3, -0.5 - k * 0.4), (-1.9, 1.5 + k * 0.2, -0.8 - k * 0.5), 0.16, "choirWeedLight", end=0.05)
        m.cone(0.4, 0.4, 6).at(1.0, 1.44, -1.5).paint("choirWhite")
        m.cone(0.26, 0.3, 6).at(1.36, 1.14, -1.0).paint("choirPale")
    elif v == 1:
        # Snow that has not melted, and somebody's red float, caught by its string.
        m.box(1.1, 0.24, 0.8).bevel(0.08).at(0.5, 1.32, -0.9).paint("snow")
        m.ball(0.3, 1).at(-1.2, 1.12, -1.6).paint("canvasRed")
        m.box(0.5, 0.12, 0.5).at(-1.2, 1.12, -1.6).paint("paintWhite")
    elif v == 2:
        # A lure in every colour, of the kind that is hung up out of kindness.
        m.box(0.3, 0.5, 0.16).tilt(z=24).at(1.08, 0.5, -1.0).paint("paneTeal")
        m.box(0.2, 0.3, 0.18).tilt(z=24).at(1.2, 0.3, -1.0).paint("sunGold")


@piece("still-tail")
def tail(m, v):
    """Its tail: a great soft fan, mended along one edge with red stitches."""
    for s in (-1, 1):
        for k in range(3):
            a0, a1 = (0.06 + k * 0.32) * s, (0.06 + (k + 1) * 0.32) * s
            far = 3.0 + (0.0, 0.5, 0.9)[k]
            m.loft([
                [(math.sin(a0) * 0.3, -0.08, 0.1), (math.sin(a1) * 0.3, -0.08, 0.1), (math.sin(a1) * 0.3, 0.3, 0.1), (math.sin(a0) * 0.3, 0.3, 0.1)][:: s],
                [(math.sin(a0) * far, 0.0, -math.cos(a0) * far), (math.sin(a1) * far, 0.0, -math.cos(a1) * far), (math.sin(a1) * far, 0.1, -math.cos(a1) * far), (math.sin(a0) * far, 0.1, -math.cos(a0) * far)][:: s],
            ]).paint(("inkStone", "blanketBlue", "blanketBlueLight")[k])
    for k in range(5):
        r = 1.2 + k * 0.5
        m.box(0.36, 0.1, 0.12).turn(58).at(math.sin(0.86) * r, 0.16 - 0.02 * k, -math.cos(0.86) * r).paint("canvasRed")


@piece("still-fin")
def fin(m, v):
    """A fin at its side, held out as a hand on a bannister. The right one."""
    m.loft([
        [(0, -0.12, 0.6), (0, -0.12, -0.7), (0, 0.14, -0.7), (0, 0.14, 0.6)],
        [(1.5, -0.3, 0.2), (1.4, -0.3, -1.3), (1.4, -0.14, -1.3), (1.5, -0.14, 0.2)],
        [(2.7, -0.62, -0.7), (2.2, -0.62, -1.9), (2.2, -0.54, -1.9), (2.7, -0.54, -0.7)],
    ]).paint("blanketBlue")
    for k in range(3):
        bar(m, (0.2, 0.1, 0.3 - k * 0.4), (2.2 - k * 0.1, -0.42, -0.6 - k * 0.5), 0.12, "blanketBlueLight", end=0.05)


@piece("still-hook")
def the_hook(m, v):
    """The hook, as tall as a door, and no longer sharp. Its eye lies at the origin."""
    with m.group() as one:
        hook_of(m, 1.1, "brass", 0.24)
        # What it was baited with, and still is.
        for k, colour in enumerate(("crate", "sunGold", "crate")):
            m.box(0.8, 0.16, 0.66).at(0.55, -1.02 + k * 0.16, 0).paint(colour)
    one.at(0, -1.25, 0)


@piece("still-finger")
def finger(m, v):
    """The end of one of his fingers, that feels about for the edge of a blanket. Its tip is at the origin."""
    m.lathe([(0.0, 0), (0.8, 0.1), (1.14, 0.7), (1.16, 2.1), (1.02, 3.2), (1.12, 4.0), (1.0, 5.2)], 9).paint("giantSkin")
    m.lathe([(1.18, 2.9), (1.1, 3.1), (1.16, 3.3)], 9).paint("giantSkinShade")
    # The nail, cut short and round.
    m.box(1.3, 1.3, 0.24).at(0, 0.5, 1.0).paint("giantSkinLight")
    m.box(1.0, 0.24, 0.26).at(0, 0.36, 1.0).paint("giantSkinLight")
    m.lathe([(1.5, 4.7), (1.56, 5.1), (1.5, 6.4), (1.1, 6.5)], 9).paint("coatWool")
    m.lathe([(1.54, 4.6), (1.64, 4.8), (1.54, 5.1)], 9).paint("coatWoolLight")


@piece("still-eye", 2)
def eye(m, v):
    """His eye, as it opens on whoever is still up: at first a little, and then as far as it goes."""
    tall = (0.44, 0.84)[v]
    m.ball(1.8, 2).scale(1.04, 0.56, 0.4).at(0, -1.0 + 0.0, -0.1).paint("giantSkinLight")
    m.box(3.0, tall, 0.4).at(0, 0.0, 0.52).paint("paintWhite")
    m.box(1.2, tall, 0.2).at(0.1, 0.0, 0.78).paint("bronze")
    m.box(0.6, tall * 0.94, 0.14).at(0.1, 0.0, 0.92).paint("eye")
    m.box(0.24, 0.24, 0.1).at(0.32, tall * 0.5, 1.0).paint("lampPaper").use("flame")
    # The lid above it, which weighs as much as a boat.
    lump(m, -1.8, tall, 1.8, tall + 0.6, 0.0, 1.1, 0.2, "giantSkinLight")
    for k in range(5):
        m.box(0.16, 0.44, 0.16).tilt(x=54, z=-(k - 2) * 12).at((k - 2) * 0.72, tall + 0.1, 1.04).paint("giantHairDark")


@piece("still-smile")
def smile(m, v):
    """His smile once it is off the hook: a good deal wider. It is laid over the other one."""
    lump(m, -3.6, -0.2, 3.6, 0.7, -0.4, 0.34, 0.22, "giantLip")
    m.box(5.2, 0.2, 0.2).at(0, 0.18, 0.28).paint("inkRed")
    for s in (-1, 1):
        m.box(1.4, 0.2, 0.2).tilt(z=s * 32).at(s * 3.0, 0.44, 0.24).paint("inkRed")
        m.ball(0.9, 1).scale(1, 0.7, 0.4).at(s * 3.9, 1.0, 0.1).paint("blush")


@piece("still-loop")
def loop(m, v):
    """A loop in his line with a bit of cloth wound round it, so that it does not cut anybody's hands."""
    for s in (-1, 1):
        m.box(0.24, 1.0, 0.24).tilt(z=s * 10).at(s * 0.62, 0, 0).paint("boxWood")
        m.box(0.34, 0.14, 0.34).at(s * 0.7, 0, 0).paint("boxWoodDark")
    bar(m, (-0.56, 0.96, 0), (0.56, 0.96, 0), 0.2, "paintWhite")
    m.box(0.62, 0.34, 0.34).at(0, 0.8, 0).paint("wallPink")
    for k in (-1, 1):
        m.box(0.1, 0.38, 0.38).at(k * 0.2, 0.78, 0).paint("canvasRed")


# --- What took the sinker -----------------------------------------------------------------


@hunted("sinker-head")
def sinker_head(m, v):
    """Mostly mouth. A ring of lead looks out of the corner of it, and it wears the face of somebody who has not been asked yet."""
    two(m, ((-0.1, 1.15, 1.0, 0.9), (0.9, 1.3, 1.0, 1.0), (1.9, 1.15, 0.7, 0.8), (2.5, 0.7, 0.4, 0.4)), "deepInk", "inkStone")
    # The lips, pressed together.
    for s in (-1, 1):
        bar(m, (0, 0.05, 2.62), (s * 0.8, -0.02, 2.4), 0.24, "inkEdge")
        bar(m, (s * 0.8, -0.02, 2.4), (s * 1.3, -0.14, 1.3), 0.24, "inkEdge", end=0.14)
        for k in range(3):
            m.cone(0.09, 0.34, 4).at(s * (0.3 + k * 0.32), -0.04, 2.56 - k * 0.2).paint("spongeGlass").use("flame")
        # Round eyes that look the other way.
        m.ball(0.4, 2).at(s * 0.72, 0.78, 1.5).paint("spongeGlow").use("flame")
        m.box(0.3, 0.44, 0.3).at(s * 0.9, 0.98, 1.82).paint("eye")
        m.box(0.7, 0.16, 0.66).tilt(z=s * 18).at(s * 0.72, 1.12, 1.5).paint("deepInk")
    # The ring that the line was tied to, and an end of the line.
    m.lathe([(0.24, -0.07), (0.38, 0), (0.24, 0.07)], 8).tilt(x=90, z=20).at(1.2, 0.2, 2.0).paint("fishSilver")
    bar(m, (1.3, 0.3, 2.0), (2.0, 0.0, 1.6), 0.08, "paintWhite")
    bar(m, (2.0, 0.0, 1.6), (2.4, 0.3, 0.8), 0.08, "paintWhite")


@hunted("sinker-belly")
def sinker_belly(m, v):
    """The sinker, with a fish round it: it shines through, and is stamped with what it weighs."""
    two(m, ((0.2, 1.15, 1.0, 0.95), (-0.7, 1.7, 1.3, 1.9), (-1.9, 1.6, 1.2, 1.8), (-2.8, 0.85, 0.8, 0.7)), "deepInk", "inkLight")
    # The skin is stretched so thin there that the lead is to be seen.
    m.ball(1.34, 2).scale(1.18, 0.8, 0.8).at(0, -1.3, -1.3).paint("fishSilver")
    for s in (-1, 1):
        for k in range(3):
            m.box(0.12, 0.7, 0.16).tilt(x=(k - 1) * 14).at(s * 1.62, -0.95, -0.72 - k * 0.55).paint("inkEdge")
        m.box(0.2, 0.2, 0.34).at(s * 1.5, 0.3, -0.7).paint("spongeGlow").use("flame")
        m.box(0.2, 0.2, 0.34).at(s * 1.5, 0.3, -1.7).paint("spongeGlow").use("flame")
    for k in range(3):
        m.box(0.14, 0.5, 0.6).tilt(x=-30).at(0, 1.06, -0.4 - k * 0.7).paint("inkStone")


@hunted("sinker-length", 3)
def sinker_length(m, v):
    """The rest of it, which is a ribbon with a lamp every so often."""
    w = (0.82, 0.6, 0.4)[v]
    e = (0.6, 0.4, 0.18)[v]
    two(m, ((0.12, w, w * 0.95, w * 0.85), (-1.7, e, e * 0.95, e * 0.85)), "deepInk", "inkStone")
    m.loft([[(-0.05, w * 0.8, 0), (0.05, w * 0.8, 0), (0.05, e * 0.8, -1.7), (-0.05, e * 0.8, -1.7)], [(-0.03, w + 0.4, -0.3), (0.03, w + 0.4, -0.3), (0.03, e + 0.36, -1.9), (-0.03, e + 0.36, -1.9)]]).paint("inkLight")
    for s in (-1, 1):
        m.box(0.14, 0.18, 0.3).at(s * (w + e) * 0.49, 0.1, -0.8).paint("spongeGlow").use("flame")
    if v == 2:
        m.ball(0.3, 1).at(0, 0, -1.95).paint("inkEdge").use("flame")


# --- What they leave ----------------------------------------------------------------------


@rod("still-on-line-rod")
def let_go(m, v):
    """A splinter of a rod that was a whole pine, mended with red thread. The hook at its reel is closed: it holds nothing any more."""
    shaft(m, 0.09, 0.03, ["boxWoodLight", "boxWood"], pieces=6, sides=6)
    # Rings as large as cartwheels were, for something else.
    for z, r in ((0.6, 0.22), (1.02, 0.18), (1.38, 0.14)):
        round_plate(m, z, 0.22, r, "brass", 0.06, 8)
        round_plate(m, z, 0.22, r * 0.62, "deepInk", 0.08, 8)
        # Far down in each of them, something looks up.
        m.box(0.14, r * 0.6, r * 0.6).at(0, 0.22 - r * 0.3, z).paint("spongeGlow").use("glow")
    for z in (0.4, 0.46, 0.8, 0.86, 1.18):
        round_plate(m, z, 0, 0.085, "canvasRed", 0.17, 5)
    # The little one that went home, asleep along the shaft.
    plate(m, [(0.72, -0.1), (0.86, -0.26), (1.1, -0.3), (1.32, -0.2), (1.42, -0.1), (1.56, -0.02), (1.54, -0.2), (1.4, -0.16), (1.1, -0.08)], "inkIndigo", 0.18)
    plate(m, [(1.0, -0.3), (1.16, -0.29), (1.02, -0.46), (0.94, -0.42)], "inkIndigo", 0.12)
    plate(m, [(0.78, -0.17), (0.88, -0.27), (1.1, -0.31), (1.26, -0.24), (1.08, -0.22)], "pillowWhite", 0.2)
    plate(m, [(0.84, -0.17), (0.92, -0.17), (0.92, -0.14), (0.84, -0.14)], "spongeGlow", 0.22).use("glow")
    m.box(0.11, 0.11, 0.11).at(0, 0.0, TIP - 0.09).paint("spongeGlow").use("flame")
    stick(m, (TIP - 0.1, 0.0), (TIP, 0.0), "brass", 0.05, 0.02)
    grip(m, "wallPink", 0.09)
    reel(m, "coatWoolDark", "brass", 0.13)


@decor("its-old-hook")
def its_old_hook(m, v):
    """The hook that one took out oneself, on a cushion, with a bit of the line."""
    m.box(1.0, 0.16, 0.8).bevel(0.04).paint("crateDark")
    m.box(0.86, 0.2, 0.66).bevel(0.08).at(0, 0.14, 0).paint("blanketBlue")
    with m.group() as one:
        hook_of(m, 0.44, "brass", 0.1)
    one.at(-0.14, 0.86, 0)
    bar(m, (-0.14, 1.36, 0), (0.1, 1.44, 0.06), 0.04, "paintWhite")
    bar(m, (0.1, 1.44, 0.06), (0.34, 0.36, 0.2), 0.04, "paintWhite")
    for x in (-0.36, 0.36):
        m.box(0.1, 0.1, 0.1).at(x, 0.3, 0.28).paint("canvasRed")


@decor("small-bedside")
def small_bedside(m, v):
    """He sleeps over a pool no larger than a saucer, and on his line there is nobody."""
    m.box(1.5, 0.12, 1.1).bevel(0.03).paint("boxWoodDark")
    m.box(1.4, 0.14, 0.5).bevel(0.04).at(0, 0.12, -0.26).paint("pillowWhite")
    m.lathe([(0.0, 0.13), (0.3, 0.13), (0.34, 0.15), (0.3, 0.17)], 9).at(0.08, 0, 0.26).paint("inkLight")
    # His face on its side of the bed, and a hat that has slipped.
    m.ball(0.34, 2).scale(1.25, 0.86, 0.7).at(0, 0.24, -0.26).paint("giantSkin")
    m.box(0.12, 0.16, 0.16).at(0, 0.44, -0.02).paint("giantSkinLight")
    for s in (-1, 1):
        m.box(0.14, 0.03, 0.05).at(s * 0.18, 0.54, -0.02).paint("giantHairDark")
        m.ball(0.07, 1).scale(1, 0.7, 0.5).at(s * 0.24, 0.4, -0.01).paint("blush")
    m.box(0.2, 0.03, 0.05).at(0, 0.36, 0.0).paint("inkRed")
    m.box(0.56, 0.12, 0.26).tilt(z=6).at(0, 0.78, -0.34).paint("coatWool")
    m.box(0.8, 0.05, 0.4).tilt(z=6).at(0, 0.74, -0.32).paint("coatWoolDark")
    for k in range(3):
        m.box(0.14, 0.12, 0.2).at(-0.16 + k * 0.16, 0.24, 0.04).paint(("giantHair", "giantHairShade")[k % 2])
    bar(m, (0.6, 0.14, 0.1), (0.12, 0.8, 0.26), 0.05, "boxWoodLight", end=0.03)
    bar(m, (0.12, 0.8, 0.26), (0.1, 0.18, 0.28), 0.02, "paintWhite")


@hat("hisbutton")
def hat_hisbutton(m, v):
    """One of his buttons, worn as a hat with a red thread through it. He has three more."""
    with m.group() as one:
        cloth(m.lathe([(0.0, 0), (0.42, 0.0), (0.46, 0.06), (0.42, 0.13), (0.34, 0.09), (0.0, 0.09)], 12), "brass")
        for x in (-1, 1):
            for z in (-1, 1):
                m.box(0.09, 0.03, 0.09).at(x * 0.11, 0.09, z * 0.11).paint("eye")
        for s in (-1, 1):
            second(m.box(0.06, 0.05, 0.3).turn(s * 45).at(0, 0.1 + 0.02 * (s + 1), 0), "canvasRed")
    one.tilt(x=9, z=-8).at(0, TOP + 0.01, 0)


@hat("leadcap")
def hat_leadcap(m, v):
    """A sinker for the head, for whoever is inclined to float off."""
    with m.group() as one:
        cloth(m.lathe([(0.36, 0), (0.38, 0.05), (0.3, 0.22), (0.14, 0.42), (0.0, 0.46)], 9), "fishSilver")
        second(m.lathe([(0.35, 0.0), (0.41, 0.03), (0.36, 0.08)], 9), "iron")
        second(m.lathe([(0.06, -0.03), (0.13, 0), (0.06, 0.03)], 7).tilt(x=90).at(0, 0.54, 0), "iron")
    one.tilt(z=5).at(0, TOP - 0.06, 0)


@model("bobber-half-a-sandwich", "bobbers", variants=2, sits="water")
def half_a_sandwich(m, v):
    """The other half of it. At a bite a piece is gone."""
    long = 0.4 if v == 0 else 0.28
    for y, tall, colour, more in ((-0.06, 0.09, "crate", 0.0), (0.03, 0.03, "choirWeedLight", 0.03), (0.06, 0.05, "sunGold", 0.04), (0.11, 0.09, "crate", 0.0)):
        m.box(long + more, tall, 0.34 + more).at(0, y, 0).paint(colour)
    m.box(long * 0.92, 0.02, 0.3).at(0, 0.2, 0).paint("woodPale")
    if v:
        for k in range(3):
            m.box(0.05, 0.2, 0.09).at(long / 2 - 0.01, 0, -0.11 + k * 0.11).paint("ivoryLight")
    m.box(0.03, 0.3, 0.03).at(0, 0.16, 0).paint("boxWoodDark")
    m.box(0.07, 0.07, 0.07).at(0, 0.44, 0).paint("canvasRed")
