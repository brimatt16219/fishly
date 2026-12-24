"""
The rods of Swelter (task 5.66.4), by the rule for shapes at the top of rods.py:
an umbrella, a twig that is still at it, and a small cloud on a stick, raining.
"""

import math

from rods import BUTT, TIP, around, bent, grip, plate, reel, ring_on, rod, shaft, stick


@rod("brolly-rod")
def brolly_rod(m, v):
    """An umbrella, open, that has been given a reel: eight panels, a crook for a butt, and one patch."""
    shaft(m, 0.055, 0.046, ["woodPale", "crate"], pieces=5, sides=5)
    # The top of it leans forward, so that the line leaves from its point.
    hub = 1.62
    rim = [(1.02, 0.47), (0.98, 0.25), (1.02, 0.02), (0.98, -0.23), (1.02, -0.45)]
    for i, (a, b) in enumerate(zip(rim, rim[1:])):
        plate(m, [a, b, (hub, 0.0)], ("parasolRed", "canvas", "parasolRed", "canvasBlue")[i], 0.12)
    for z, y in rim:
        stick(m, (z - 0.05, y * 0.98), (z + 0.05, y * 0.94), "sunGold", 0.05)
    # It leans out to both sides as well, or it would be gone when seen end on.
    for s in (-1, 1):
        m.loft([[(0, 0.2, 1.04), (0, -0.2, 1.04), (s * 0.34, 0.0, 1.04)], [(0, 0.03, hub), (0, -0.03, hub), (s * 0.03, 0, hub)]]).paint("parasolDark")
    ring_on(m, hub + 0.03, "sunGold", 0.07, 0.08)
    bent(m, [(BUTT, 0.0), (BUTT - 0.1, -0.02), (BUTT - 0.14, -0.13), (BUTT - 0.05, -0.2), (BUTT + 0.03, -0.14)], "bootLeather", 0.05)
    grip(m, "bootLeather", 0.055)
    reel(m, "bootLeatherDark", "sunGold")


@rod("sprig-rod")
def sprig_rod(m, v):
    """A twig that somebody was given, forked, with leaves on it that are quite sure that it is spring."""
    bent(m, [(0.12, 0.0), (0.5, 0.05), (0.86, -0.03), (1.2, 0.05), (1.56, -0.02), (TIP, 0.0)], ["steamRootTop", "steamRoot"], 0.06, 0.042, 5)
    # Two side twigs, each with a pair of leaves, and one leaf that is new.
    bent(m, [(0.62, 0.02), (0.84, 0.22), (1.06, 0.3)], "steamRootTop", 0.05, 0.04)
    bent(m, [(0.98, 0.0), (1.14, -0.18), (1.34, -0.24)], "steamRootTop", 0.05, 0.04)

    def leaf(z, y, angle, long, wide, colour, x=0.0):
        c, s = math.cos(math.radians(angle)), math.sin(math.radians(angle))
        at = lambda u, w: (z + u * c - w * s, y + u * s + w * c)
        plate(m, [at(0, 0), at(long * 0.4, wide), at(long, 0), at(long * 0.4, -wide)], colour, 0.1, x)

    leaf(1.04, 0.28, 62, 0.22, 0.08, "steamBright", 0.03)
    leaf(1.06, 0.3, 6, 0.3, 0.09, "steamLime", -0.03)
    leaf(1.32, -0.24, -58, 0.22, 0.08, "steamBright", 0.03)
    leaf(1.34, -0.24, -2, 0.28, 0.09, "steamLime", -0.03)
    leaf(1.5, 0.0, 58, 0.26, 0.08, "steamGreen", 0.02)
    leaf(0.4, 0.03, -70, 0.2, 0.07, "steamGreen", 0.02)
    m.box(0.07, 0.07, 0.07).at(0, 0.42, 1.16).paint("steamVein").use("flame")
    grip(m, "hallMoss", 0.055)
    ring_on(m, 0.1, "steamLime", 0.07, 0.05)
    reel(m, "steamRoot", "steamLime")


@rod("rainstick-rod")
def rainstick_rod(m, v):
    """The one that a whole rain has been through: at its end a small cloud, out of which it has not stopped raining since."""
    shaft(m, 0.085, 0.05, ["reedStem", "poolTurquoise", "reedStem", "bronze", "reedStem"], pieces=5, sides=6)
    for z in (0.3, 0.55, 0.8):
        ring_on(m, z, "poolMint", 0.1, 0.05)
    # The cloud lies over the shaft, wide and flat below.
    for z, y, r, colour in ((1.02, 0.2, 0.15, "cloudShade"), (1.24, 0.28, 0.21, "cloudWhite"), (1.5, 0.22, 0.17, "cloudBlue")):
        plate(m, around(z, y, r, 9), colour, 0.16)
    plate(m, [(0.86, 0.06), (1.68, 0.06), (1.66, 0.2), (0.9, 0.2)], "cloudBlue", 0.18)
    for s in (-1, 1):
        m.ball(0.12, 1).at(s * 0.13, 0.12, 1.26).paint("cloudShade")
    # And the rain under it, aslant, each drop lit from inside.
    for i, (z, long) in enumerate(((0.96, 0.24), (1.14, 0.36), (1.32, 0.28), (1.5, 0.35), (1.64, 0.22))):
        stick(m, (z, -0.1), (z - 0.1, -0.1 - long), ("poolTurquoise", "steamBloom")[i % 2], 0.045).use("flame")
    m.ball(0.075, 1).at(0, -0.075, BUTT - 0.02).paint("poolMint").use("flame")
    grip(m, "bronzeDark", 0.066)
    ring_on(m, 0.1, "sunGold", 0.09, 0.05)
    reel(m, "bronzeDark", "poolMint", 0.115, 0.24, -0.17)
