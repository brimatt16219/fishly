"""
The Weatherback (task 5.23), the great boss of the Stormcrown Isles: a ray so old
that a storm lives on its back; and the Stray Point, the hunt off its coast. In
the pieces the page moves them with (apps/client/src/boss/Ray.ts and
apps/client/src/hunts/StrayPoint.ts), beside what they leave with players.

Everything of a beast is in metres as drawn, head end at +z, each piece about its
own joint. A wing is the right one: the page mirrors it for the other side. What
is painted for `flame` gives off light.
"""

import math

from aquarium import decor
from character import FRONT, TOP, cloth, hat, second
from far_hunts import bar
from hunts import piece as hunted
from kit import model
from place_storm_things import thing
from rods import TIP, around, bent, grip, plate, reel, rod, shaft, stick

GROUP = "weatherback"


def piece(name, variants=1):
    return model(name, GROUP, variants=variants, sits="joint")


# --- The ray ------------------------------------------------------------------------------


def slab(x, lead, trail, thick, lift=0.0):
    """A slice of it from nose to tail edge, thickest a third of the way back."""
    long = lead - trail
    crest = lead - long * 0.36
    return [
        (x, lift, lead),
        (x, lift + thick * 0.62, lead - long * 0.14),
        (x, lift + thick, crest),
        (x, lift + thick * 0.5, trail + long * 0.24),
        (x, lift, trail),
        (x, lift - thick * 0.45, trail + long * 0.3),
        (x, lift - thick * 0.5, crest),
        (x, lift - thick * 0.3, lead - long * 0.12),
    ]


def patch(m, corners, y, colour, thick=0.12, slot="solid"):
    """A flat piece of ground on its back. `corners` go round as (x, z), or (x, z, y)."""
    at = lambda c, up: (c[0], (c[2] if len(c) > 2 else y) + up, c[1])
    return m.loft([[at(c, -0.3) for c in corners], [at(c, thick) for c in corners]]).paint(colour).use(slot)


@piece("weatherback-body")
def body(m, v):
    """Its middle, as broad as a market square, with old ground, puddles and a broken ring of gold on it."""
    m.loft([slab(-5, 7.4, -7.6, 1.15), slab(-2.6, 8.8, -8.7, 1.75), slab(0, 9.2, -9.4, 2.0), slab(2.6, 8.8, -8.7, 1.75), slab(5, 7.4, -7.6, 1.15)]).paint("stormSlateDark")
    # The two pale marks that every ray of its kind has over its shoulders.
    for s in (-1, 1):
        patch(m, [(s * 1.2, 6.2, 1.62), (s * 4.7, 4.6, 0.98), (s * 4.8, 2.2, 1.12), (s * 2.7, 3.9, 1.62)][:: s], 0, "stormSlateTop", 0.16)
        # Two paddles that it steers its mouth with, rolled forward.
        m.loft([[(s * 2.0, -0.3, 8.0), (s * 3.3, -0.2, 7.8), (s * 3.2, 0.5, 7.8), (s * 2.1, 0.6, 8.0)], [(s * 2.1, -0.5, 10.4), (s * 3.0, -0.4, 10.2), (s * 2.9, 0.3, 10.2), (s * 2.2, 0.3, 10.4)], [(s * 1.5, -0.6, 12.2), (s * 2.0, -0.6, 12.3), (s * 1.9, -0.1, 12.3), (s * 1.5, -0.1, 12.2)]]).paint("stormSlateDeep")
        # An eye on either side, that has looked at weather for a long time.
        m.ball(0.62, 1).scale(0.8, 0.9, 1.1).at(s * 3.7, 0.75, 7.5).paint("stormSlateDeep")
        m.ball(0.42, 1).scale(0.8, 0.8, 1).at(s * 3.98, 0.86, 7.72).paint("lampYellow").use("flame")
        m.box(0.12, 0.5, 0.2).at(s * 4.3, 0.62, 7.86).paint("eye")
    # Moss and turf where rain has lain, and two puddles.
    patch(m, [(-3.4, 1.4, 1.35), (-1.0, 2.6, 1.85), (1.6, 1.8, 1.85), (2.7, -1.0, 1.55), (1.0, -3.4, 1.5), (-2.4, -3.0, 1.3)], 0, "stormMoss", 0.14)
    patch(m, [(-1.8, 0.8, 1.68), (0.2, 1.4, 1.96), (1.3, 0.1, 1.86), (0.2, -1.8, 1.72), (-1.5, -1.2, 1.62)], 0, "stormMossLight", 0.2)
    patch(m, [(2.4, 0.4, 1.6), (3.6, 0.0, 1.38), (3.5, -1.8, 1.3), (2.5, -1.7, 1.5)], 0, "basinShallow", 0.12)
    patch(m, [(-3.8, -3.2, 1.0), (-2.6, -3.0, 1.2), (-2.4, -4.6, 1.0), (-3.6, -4.5, 0.86)], 0, "basinShallow", 0.12)
    # Down its back: stumps of a crown that somebody once lost there.
    for i in range(6):
        z = 5.2 - i * 2.25 - (0.7 if i > 2 else 0)
        tall = (1.0, 1.7, 1.2, 1.5, 0.9, 0.6)[i]
        x = (0.3, -0.3, 0.4, -0.2, 0.2, 0)[i]
        y = 1.5 if i not in (0, 5) else 1.1
        m.loft([[(x - 0.36, y, z - 0.4), (x + 0.36, y, z - 0.4), (x + 0.36, y, z + 0.4), (x - 0.36, y, z + 0.4)], [(x - 0.12, y + tall + 0.35, z - 0.62), (x + 0.12, y + tall + 0.35, z - 0.62), (x + 0.12, y + tall + 0.2, z - 0.4), (x - 0.12, y + tall + 0.2, z - 0.4)]]).paint("crownGold" if i % 2 else "crownGoldLight")
    # Barnacles as large as barrels along its rear edge.
    for x, z, r in ((-3.9, -6.6, 0.4), (-3.0, -7.5, 0.32), (3.4, -6.9, 0.42), (4.2, -6.0, 0.3), (-4.3, -5.6, 0.28)):
        m.cone(r, r * 1.3, 6).at(x, 0.35, z).paint("stormPlankPale")


@piece("weatherback-wing")
def wing(m, v):
    """From its side to where the wing bends."""
    m.loft([slab(-0.4, 7.4, -7.6, 1.15), slab(3.0, 5.7, -6.2, 0.85), slab(6.2, 3.6, -4.2, 0.55)]).paint("stormSlateDark")
    m.loft([slab(-0.3, 7.5, 6.3, 0.75, 0.15), slab(3.0, 5.85, 4.8, 0.6, 0.12), slab(6.2, 3.75, 2.8, 0.45, 0.08)]).paint("stormSlateDeep")
    patch(m, [(0.4, 2.8, 1.05), (3.2, 1.8, 0.78), (4.6, -0.4, 0.62), (2.2, -1.4, 0.8), (0.5, -0.6, 1.0)], 0, "stormSlateLight", 0.1)
    patch(m, [(1.0, -2.6, 0.8), (3.6, -2.2, 0.62), (3.0, -4.2, 0.45), (1.2, -4.6, 0.52)], 0, "stormMoss", 0.1)
    for x, z, r in ((2.2, 3.6, 0.3), (4.9, 1.6, 0.24)):
        m.cone(r, r * 1.2, 6).at(x, 0.62, z).paint("stormPlankPale")


@piece("weatherback-tip")
def tip(m, v):
    """The last of a wing, swept back, pale at its very end."""
    m.loft([slab(-0.1, 3.6, -4.2, 0.55), slab(3.0, 1.0, -2.9, 0.36), slab(5.2, -1.5, -3.0, 0.2)]).paint("stormSlateDark")
    m.loft([slab(5.1, -1.4, -3.05, 0.22), slab(7.0, -4.1, -4.5, 0.1)]).paint("stormSlateTop")
    m.loft([slab(-0.1, 3.75, 2.8, 0.45, 0.08), slab(3.0, 1.15, 0.4, 0.32, 0.05), slab(5.1, -1.35, -1.8, 0.2, 0.02)]).paint("stormSlateDeep")
    patch(m, [(0.4, 1.0, 0.52), (2.4, 0.0, 0.38), (2.0, -1.6, 0.34), (0.5, -1.4, 0.44)], 0, "stormSlateLight", 0.08)


@piece("weatherback-tail", 2)
def tail(m, v):
    """A length of its tail, two metres of it; and the last, with a glass point that lightning has made."""
    ring = lambda z, r: [(math.sin(i / 6 * math.tau) * r, math.cos(i / 6 * math.tau) * r * 0.8, z) for i in range(6)]
    if not v:
        m.loft([ring(0.15, 0.5), ring(-2.15, 0.42)]).paint("stormSlateDark")
        m.loft([[(-0.1, 0.3, -0.4), (0.1, 0.3, -0.4), (0.1, 0.3, -1.3), (-0.1, 0.3, -1.3)], [(-0.04, 0.85, -1.2), (0.04, 0.85, -1.2), (0.04, 0.8, -1.5), (-0.04, 0.8, -1.5)]]).paint("stormSlateTop")
        return
    m.loft([ring(0.15, 0.5), ring(-1.4, 0.3), ring(-2.2, 0.36)]).paint("stormSlateDeep")
    for x, y, z in ((0, 0.2, -5.2), (0.9, 0.7, -3.9), (-0.8, 0.5, -4.1)):
        bar(m, (0, 0, -2.0), (x, y, z), 0.34, "glassPale", "flame", end=0.03)


@piece("weatherback-cloud", 2)
def cloud(m, v):
    """A cloud no larger than a cottage. The second has made up its mind."""
    lumps = ((0, 0.2, 0, 1.7), (1.8, 0, 0.4, 1.25), (-1.9, -0.1, -0.2, 1.3), (0.5, 0.1, 1.4, 1.1), (-0.7, 0, -1.4, 1.15), (0.6, 1.2, -0.3, 1.1), (-2.9, -0.3, 0.6, 0.75), (2.9, -0.3, -0.3, 0.7))
    paints = ("cloudShade", "cloudBlue", "cloudShade") if not v else ("stormSlateLight", "stormSlate", "stormSlateTop")
    for i, (x, y, z, r) in enumerate(lumps):
        m.ball(r, 1).scale(1.1, 0.62, 1).at(x, y, z).paint(paints[i % 3])


@piece("weatherback-tree", 2)
def tree(m, v):
    """Lightning that struck its back and stayed, as glass; dark, and lit."""
    colour, slot = (("glassGreen", "solid") if not v else ("lampYellow", "flame"))
    m.lathe([(0.55, 0), (0.4, 0.2), (0.0, 0.3)], 6).paint("stormSlateDeep")
    trunk = [(0, 0, 0), (0.3, 1.5, 0.1), (-0.2, 2.8, 0), (0.15, 4.2, -0.1), (-0.1, 5.6, 0)]
    for i, (a, b) in enumerate(zip(trunk, trunk[1:])):
        bar(m, a, b, 0.42 - i * 0.08, colour, slot, end=0.34 - i * 0.09)
    for a, b, c in (((0.3, 1.5, 0.1), (1.5, 2.3, 0.4), (1.7, 3.3, 0.3)), ((-0.2, 2.8, 0), (-1.4, 3.5, -0.3), (-1.5, 4.5, -0.2)), ((0.15, 4.2, -0.1), (0.9, 4.8, 0.2), (0.9, 5.5, 0.2)), ((-0.2, 2.8, 0), (-0.4, 3.4, 1.0), (-0.3, 4.2, 1.2))):
        bar(m, a, b, 0.22, "glassPale" if not v else colour, slot, end=0.15)
        bar(m, b, c, 0.15, "glassPale" if not v else colour, slot, end=0.03)


@piece("weatherback-tooth", 2)
def tooth(m, v):
    """A splinter of the lost crown, that comes up from the sea floor with what has grown on it."""
    lean = 0.7 if v else -0.5
    m.loft([[(-1.0, -2, -0.9), (1.0, -2, -0.9), (1.0, -2, 0.9), (-1.0, -2, 0.9)], [(-0.75, 1.4, -0.6), (0.7, 1.4, -0.7), (0.75, 1.4, 0.6), (-0.7, 1.4, 0.65)], [(lean - 0.1, 5.4, -0.1), (lean + 0.1, 5.4, -0.1), (lean + 0.1, 5.3, 0.1), (lean - 0.1, 5.3, 0.1)]]).paint("crownGold")
    m.loft([[(-1.25, -2, -1.1), (1.25, -2, -1.1), (1.25, -2, 1.1), (-1.25, -2, 1.1)], [(-0.95, 0.7, -0.8), (0.95, 0.4, -0.8), (0.95, 0.8, 0.8), (-0.95, 0.4, 0.8)]]).paint("stormSlateDark")
    bar(m, (lean * 0.5, 2.6, 0.52), (lean * 0.92, 4.6, 0.2), 0.24, "crownGoldLight", end=0.08)
    for s, y, z in ((1, -0.1, 0.9), (-1, 0.2, 0.7), (1, 0.3, -0.9)):
        m.cone(0.24, 0.32, 5).at(s * 0.8, y, z).paint("stormPlankPale")


# --- On the wall ---------------------------------------------------------------------------


@thing("storm-fork")
def fork(m, v):
    """A fork of copper as tall as two men in a block of slate, a ring on it to lift it by."""
    m.box(0.7, 0.34, 0.7).bevel(0.05).at(0, 0, 0).paint("stormSlateDark")
    m.cylinder(0.055, 2.5, 6).at(0, 0.3, 0).paint("wetCopper")
    m.lathe([(0.09, 0), (0.14, 0.05), (0.09, 0.1)], 8).at(0, 1.0, 0).paint("rope")
    m.lathe([(0.09, 0), (0.14, 0.05), (0.09, 0.1)], 8).at(0, 1.5, 0).paint("rope")
    bar(m, (-0.42, 2.72, 0), (0.42, 2.72, 0), 0.09, "wetCopper")
    for x, tall in ((-0.42, 3.5), (0, 3.8), (0.42, 3.5)):
        bar(m, (x, 2.72, 0), (x, tall, 0), 0.08, "wetCopper", end=0.03)
        m.ball(0.075, 1).at(x, tall - 0.32, 0).paint("glassPale")


# --- What it leaves -------------------------------------------------------------------------


@rod("weatherback-rod")
def fair_wind(m, v):
    """Its tail for a shaft, a small sail of its hide that stands in the wind, and a cloud on a string that comes along."""
    shaft(m, 0.075, 0.035, ["stormSlateDark", "stormSlate", "stormSlateDark"], pieces=8, sides=6)
    for z, tall in ((0.52, 0.12), (0.7, 0.14), (0.88, 0.13)):
        plate(m, [(z, 0.05), (z + 0.1, 0.05), (z - 0.03, 0.05 + tall)], "stormSlateTop", 0.05)
    # The sail, as a wing.
    plate(m, [(1.1, 0.03), (1.76, 0.02), (1.6, 0.18), (1.24, 0.46), (1.28, 0.24)], "stormSlateLight", 0.06)
    plate(m, [(1.32, 0.08), (1.62, 0.07), (1.4, 0.28)], "stormSlateTop", 0.08)
    stick(m, (1.1, 0.02), (1.24, 0.44), "crownGoldLight", 0.05)
    # Three of its lamps along the edge of the sail.
    for z, y in ((1.24, 0.43), (1.43, 0.31), (1.62, 0.17)):
        m.ball(0.06).at(0, y - 0.06, z).paint("lampYellow").use("glow")
    # The cloud, and a thread of rain under it.
    bent(m, [(1.24, -0.03), (1.14, -0.13), (1.0, -0.16)], "rope", 0.02)
    for z, y, r, colour in ((0.76, -0.22, 0.12, "cloudShade"), (0.92, -0.18, 0.15, "cloudWhite"), (1.08, -0.23, 0.11, "cloudBlue")):
        plate(m, around(z, y, r, 8), colour, 0.13)
    # Rain at its ends, and lightning in the middle.
    for z in (0.74, 1.08):
        stick(m, (z, -0.35), (z - 0.03, -0.46), "lampSky", 0.04)
    bent(m, [(0.94, -0.3), (0.86, -0.38), (0.96, -0.39), (0.89, -0.48)], "lampYellow", 0.042)[1].use("glow")
    stick(m, (TIP - 0.16, 0.0), (TIP, 0.0), "glassPale", 0.06, 0.02)
    grip(m, "bootLeatherDark", 0.09)
    reel(m, "stormSlateDeep", "lampYellow", 0.12)


def little(m, scale, x, y, z, turn=0):
    """The whole ray, small, in one piece."""
    with m.group() as small:
        half = [slab(0, 9.2, -9.4, 2.4), slab(5, 7.4, -7.6, 1.5), slab(11, 3.6, -4.4, 0.9), slab(18, -4.0, -4.6, 0.3)]
        m.loft([[(-a, b, c) for a, b, c in one] for one in half[:0:-1]] + half).paint("stormSlateDark")
        for s in (-1, 1):
            patch(m, [(s * 1.2, 6.2, 1.9), (s * 4.7, 4.6, 1.3), (s * 4.8, 1.6, 1.4), (s * 2.7, 3.9, 2.0)][:: s], 0, "stormSlateTop", 0.25)
            m.loft([[(s * 1.9, -0.3, 8), (s * 3.3, -0.3, 7.8), (s * 3.2, 0.7, 7.8), (s * 2, 0.7, 8)], [(s * 1.4, -0.5, 12), (s * 2.1, -0.5, 12), (s * 2, 0.2, 12), (s * 1.5, 0.2, 12)]]).paint("stormSlateDeep")
            m.ball(0.8, 1).at(s * 3.8, 0.8, 7.6).paint("lampYellow").use("flame")
        patch(m, [(-3, 1, 1.7), (0, 2.4, 2.3), (2.6, 0, 1.9), (0.5, -3.4, 1.7), (-2.4, -2.6, 1.5)], 0, "stormMoss", 0.3)
        bar(m, (0, 0.4, -8.6), (0.8, 0.9, -15), 1.1, "stormSlateDark", end=0.6)
        bar(m, (0.8, 0.9, -15), (-0.4, 1.8, -20), 0.6, "glassPale", "flame", end=0.1)
    small.scale(scale).turn(turn).at(x, y, z)


@decor("small-weatherback")
def small_weatherback(m, v):
    """It hovers over a basin of slate, where the weather stands over it that there is outside."""
    m.lathe([(0.62, 0), (0.8, 0.12), (0.8, 0.2), (0.7, 0.21), (0.66, 0.15), (0, 0.15)], 10).paint("stormSlateDark")
    m.lathe([(0.67, 0.16), (0.67, 0.175)], 10).paint("basinShallow")
    m.cylinder(0.05, 0.36, 6).at(0, 0.16, 0.02).paint("wetCopper")
    little(m, 0.043, 0, 0.56, 0.05, 24)
    for x, z, tall in ((-0.72, 0.1, 0.2), (0.68, 0.28, 0.26), (0.5, -0.52, 0.18)):
        m.pyramid(0.13, tall, 0.13).at(x, 0.18, z).paint("crownGold")


@decor("cloud-on-a-string")
def cloud_on_a_string(m, v):
    """Tied to a stone, so that it does not go home."""
    m.rock(0.24, 0.2, 1).scale(1.1, 0.7, 1).paint("stormSlate")
    m.lathe([(0.24, 0.12), (0.28, 0.16), (0.24, 0.2)], 8).paint("rope")
    last = (0, 0.28, 0)
    for spot in ((0.1, 0.5, 0.03), (0.02, 0.74, 0.02), (0.08, 0.96, 0)):
        bar(m, last, spot, 0.035, "rope")
        last = spot
    for i, (x, y, z, r) in enumerate(((0.05, 1.16, 0, 0.27), (0.33, 1.12, 0.05, 0.19), (-0.24, 1.1, 0.02, 0.2), (0.12, 1.18, 0.2, 0.17), (-0.05, 1.12, -0.18, 0.18))):
        m.ball(r, 1).scale(1.1, 0.72, 1).at(x, y, z).paint(("cloudWhite", "cloudBlue", "cloudShade")[i % 3])
    for x, z, y in ((-0.2, 0.06, 0.78), (0.3, 0.1, 0.7), (0.14, 0.2, 0.86), (-0.06, -0.16, 0.66)):
        m.box(0.025, 0.12, 0.025).at(x, y, z).paint("lampSky")


@hat("raincloud")
def hat_raincloud(m, v):
    """A cloud of one's own, a hand over one's head, and it rains a little."""
    for i, (x, y, z, r) in enumerate(((0, 0.3, 0, 0.21), (0.24, 0.27, 0.02, 0.15), (-0.23, 0.27, -0.02, 0.16), (0.06, 0.28, 0.17, 0.14), (-0.05, 0.28, -0.17, 0.14), (0.05, 0.4, 0, 0.14))):
        part = m.ball(r, 1).scale(1.1, 0.7, 1).at(x, TOP + y, z)
        cloth(part, "cloudShade") if i % 2 == 0 else cloth(part, "cloudBlue")
    for x, y, z in ((-0.22, 0.1, 0.12), (0.2, 0.06, 0.14), (0.02, 0.12, 0.24), (0.28, 0.12, -0.1), (-0.14, 0.05, -0.2)):
        second(m.box(0.025, 0.09, 0.025).at(x, TOP + y, z), "lampSky")


# --- The Stray Point ---------------------------------------------------------------------------


@hunted("pretender-body")
def pretender(m, v):
    """A crab as large as a cart, seen from its shell up, and the point that it found on its head."""
    m.lathe([(1.5, -1.2), (2.5, -0.5), (2.75, 0.15), (2.4, 0.85), (1.5, 1.4), (0, 1.55)], 12).scale(1.12, 1, 0.9).paint("nightIceLight")
    m.lathe([(2.78, 0.02), (2.86, 0.16), (2.7, 0.3)], 12).scale(1.12, 1, 0.9).paint("nightIce")
    for x, z, r in ((1.7, -0.8, 0.34), (-1.8, -0.5, 0.42), (-1.1, -1.5, 0.3), (1.2, -1.6, 0.26), (2.1, 0.4, 0.24)):
        m.ball(r, 1).scale(1, 0.4, 1).at(x, 1.28 - (abs(x) + abs(z)) * 0.13, z).paint("cloudShade")
    # Its face, a little anxious under the brim.
    for s in (-1, 1):
        bar(m, (s * 0.7, 0.9, 2.0), (s * 0.85, 1.7, 2.35), 0.2, "nightIce", end=0.16)
        m.ball(0.34, 1).at(s * 0.86, 1.9, 2.4).paint("sparkWhite")
        m.box(0.22, 0.28, 0.14).at(s * 0.8, 2.1, 2.7).paint("eye")
        bar(m, (s * 0.2, 0.0, 2.5), (s * 0.5, -0.5, 2.7), 0.2, "nightIce", end=0.1)
    # The point: too wide for it, and worn at a slant.
    with m.group() as point:
        m.lathe([(1.35, -0.1), (1.5, 0.1), (1.5, 0.5), (1.3, 0.55)], 8).paint("crownGoldDark")
        m.loft([[(-1.15, 0.4, -0.9), (1.15, 0.4, -0.9), (1.15, 0.4, 0.9), (-1.15, 0.4, 0.9)], [(-0.85, 2.0, -0.65), (0.85, 2.0, -0.65), (0.85, 2.0, 0.65), (-0.85, 2.0, 0.65)], [(-0.08, 5.2, -0.08), (0.08, 5.2, -0.08), (0.08, 5.2, 0.08), (-0.08, 5.2, 0.08)]]).paint("crownGold")
        bar(m, (0, 1.2, 0.86), (0, 4.4, 0.24), 0.5, "crownGoldLight", end=0.1)
        for s in (-1, 1):
            m.ball(0.2, 1).at(s * 0.72, 0.4, 1.28).paint("stormGem")
        m.lathe([(0.0, -0.42), (0.34, 0), (0.0, 0.42)], 6).at(0, 5.3, 0).paint("glassPale").use("flame")
    point.tilt(x=-7, z=9).at(0.1, 1.25, -0.25)


@hunted("pretender-leg")
def pretender_leg(m, v):
    """A right leg from the shell to the water, about its hip."""
    bar(m, (0, 0, 0), (1.7, 0.7, 0), 0.46, "nightIceLight", end=0.4)
    bar(m, (1.7, 0.7, 0), (2.9, -0.7, 0), 0.4, "nightIce", end=0.26)
    bar(m, (2.9, -0.7, 0), (3.2, -2.0, 0), 0.26, "nightIceLight", end=0.06)


@hunted("pretender-claw")
def pretender_claw(m, v):
    """The right claw, which it keeps by the point to hold it on."""
    bar(m, (0, 0, 0), (1.2, 0.3, 0.9), 0.46, "nightIce", end=0.5)
    m.loft([[(0.9, 0.0, 0.8), (1.7, 0.0, 0.7), (1.7, 0.9, 0.7), (0.9, 0.9, 0.8)], [(0.8, -0.1, 1.9), (1.9, -0.1, 1.8), (1.9, 1.0, 1.8), (0.8, 1.0, 1.9)], [(0.9, 0.35, 3.0), (1.1, 0.35, 3.0), (1.1, 0.6, 3.0), (0.9, 0.6, 3.0)]]).paint("nightIceLight")
    bar(m, (1.7, 0.4, 1.8), (1.5, 0.45, 3.1), 0.42, "cloudShade", end=0.1)


@model("bobber-one-point-over", "bobbers", variants=2, sits="water")
def one_point_over(m, v):
    """A point of gold on a ring of cork. At a bite its tip lights."""
    m.lathe([(0.13, -0.08), (0.22, 0.0), (0.21, 0.07), (0.12, 0.08)], 9).paint("stormSlateDark")
    m.loft([[(-0.12, 0.05, -0.1), (0.12, 0.05, -0.1), (0.12, 0.05, 0.1), (-0.12, 0.05, 0.1)], [(-0.02, 0.5, -0.02), (0.02, 0.5, -0.02), (0.02, 0.5, 0.02), (-0.02, 0.5, 0.02)]]).paint("crownGold")
    bar(m, (0, 0.12, 0.1), (0, 0.4, 0.04), 0.05, "crownGoldLight", end=0.02)
    m.ball(0.055 if not v else 0.09, 1).at(0, 0.52, 0).paint("glassPale" if not v else "lampYellow").use("flame")


@hat("smallcrown")
def hat_smallcrown(m, v):
    """One size too small, so it stands on top of the head and has to be balanced."""
    with m.group() as crown:
        second(m.lathe([(0.13, 0), (0.15, 0.02), (0.15, 0.08), (0.12, 0.08)], 8), "sunGold")
        for i in range(5):
            a = i / 5 * math.tau
            tall = 0.2 if i == 0 else 0.11
            second(m.pyramid(0.09, tall, 0.05).turn(math.degrees(a)).at(math.sin(a) * 0.13, 0.07, math.cos(a) * 0.13), "sunGold")
        cloth(m.ball(0.035, 1).at(0, 0.05, 0.155), "paintRed")
    crown.tilt(z=-11).at(0.05, TOP + 0.02, 0.02)
