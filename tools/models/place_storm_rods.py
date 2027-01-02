"""
The rods of the Stormcrown Isles (task 5.22), by the rule for shapes at the top
of rods.py: a ship's rope that holds, a weathercock, seven rings of a bell, and a
splinter of the crown.
"""

import math

from rods import BUTT, TIP, around, bent, grip, plate, reel, ring_on, rod, shaft, stick


@rod("mooring-rod")
def mooring_rod(m, v):
    """A boathook wound with hawser from end to end, with a cleat for a reel's foot."""
    shaft(m, 0.085, 0.06, ["rope", "canvas", "rope", "wetCopper", "rope", "canvas"], pieces=9, sides=6)
    for z in (0.34, 0.66, 0.98, 1.3):
        ring_on(m, z, "iron", 0.1, 0.05)
    # The hook at its end, open to below, and a loop of rope hanging from it.
    bent(m, [(1.56, 0.0), (1.66, 0.13), (1.76, 0.12), (1.76, -0.13), (1.66, -0.2)], "iron", 0.055)
    bent(m, [(0.7, -0.06), (0.86, -0.3), (1.1, -0.34), (1.26, -0.08)], ["rope", "canvas", "rope"], 0.045)
    stick(m, (0.38, -0.17), (0.02, -0.17), "wetCopper", 0.06)
    grip(m, "bootLeatherDark", 0.09)
    reel(m, "iron", "crownGoldLight", 0.13)


@rod("weatherwise-rod")
def weatherwise_rod(m, v):
    """A weathervane that has been let off its roof: an arrow, a cloud on one side and a sun on the other."""
    shaft(m, 0.055, 0.04, ["clothTeal", "stormSlateLight", "clothTeal"], pieces=5, sides=5)
    # The sun stands over the shaft, half behind the cloud.
    plate(m, around(1.24, 0.19, 0.17, 10), "sunGold", 0.07)
    for k in range(7):
        a = math.radians(k * 30 - 0)
        stick(m, (1.24 + 0.2 * math.cos(a), 0.19 + 0.2 * math.sin(a)), (1.24 + 0.29 * math.cos(a), 0.19 + 0.29 * math.sin(a)), "crownGoldLight", 0.04)
    for z, y, r, colour in ((0.94, 0.14, 0.12, "cloudShade"), (1.08, 0.2, 0.15, "cloudWhite"), (1.22, 0.13, 0.11, "cloudWhite")):
        plate(m, around(z, y, r, 8), colour, 0.13)
    # The arrow, and the four letters' arms cut down to two.
    plate(m, [(TIP - 0.18, 0.16), (TIP, 0.0), (TIP - 0.18, -0.16), (TIP - 0.12, 0.0)], "canvasRed", 0.08)
    plate(m, [(0.5, 0.0), (0.38, 0.17), (0.6, 0.17), (0.72, 0.0), (0.6, -0.17), (0.38, -0.17)], "canvasRed", 0.07)
    stick(m, (1.42, -0.06), (1.3, -0.3), "lampSky", 0.04)
    stick(m, (1.24, -0.06), (1.12, -0.34), "lampSky", 0.04)
    grip(m, "bootLeather", 0.055)
    reel(m, "stormSlateDark", "lampSky")


@rod("count-of-seven-rod")
def count_of_seven(m, v):
    """A stick cut to count on, with seven small bells hung from it, the last of them gold and twice as large."""
    shaft(m, 0.065, 0.045, ["woodPale", "stormPlankPale", "woodPale"], pieces=6, sides=5)
    for i in range(6):
        z = 0.42 + i * 0.17
        stick(m, (z, -0.03), (z, -0.12), "rope", 0.025)
        plate(m, [(z - 0.03, -0.1), (z + 0.03, -0.1), (z + 0.07, -0.24), (z - 0.07, -0.24)], ("stormSlateTop", "copperGreen")[i % 2], 0.12)
        plate(m, [(z - 0.02, 0.04), (z + 0.02, 0.04), (z + 0.02, 0.1), (z - 0.02, 0.1)], "paintWhite", 0.08)
    bent(m, [(1.5, 0.02), (1.56, 0.17), (1.62, 0.15), (1.64, 0.0)], "wetCopper", 0.05)
    plate(m, [(1.57, 0.0), (1.69, 0.0), (1.75, -0.2), (1.8, -0.3), (1.46, -0.3), (1.51, -0.2)], "crownGoldLight", 0.22)
    m.ball(0.06, 1).at(0, -0.34, 1.63).paint("lampYellow").use("flame")
    # A wave runs under the seven.
    bent(m, [(0.34, -0.34), (0.6, -0.42), (0.86, -0.34), (1.12, -0.44), (1.38, -0.34), (1.56, -0.42)], "stormFoam", 0.04)
    grip(m, "bootLeather", 0.06)
    ring_on(m, 0.1, "crownGold", 0.09, 0.05)
    reel(m, "wetCopperDark", "crownGoldLight")


@rod("crown-prong-rod")
def crown_prong(m, v):
    """A splinter of the crown: gold, bent outwards at its tip, a red stone in it, and lightning that has not left yet."""
    shaft(m, 0.09, 0.06, ["crownGoldDark", "crownGold", "crownGoldLight", "crownGold"], pieces=6, sides=6)
    # The point itself, broad at its shoulder.
    plate(m, [(1.08, 0.2), (1.34, 0.17), (1.56, 0.2), (1.8, 0.44), (1.7, 0.1), (1.6, -0.08), (1.34, -0.17), (1.08, -0.2), (1.18, 0.0)], "crownGold", 0.13)
    plate(m, [(1.3, 0.08), (1.62, 0.12), (1.7, 0.33), (1.62, 0.06), (1.34, -0.08)], "crownGoldLight", 0.17)
    m.ball(0.14, 1).at(0, -0.14, 1.3).paint("glowRose").use("glow")
    # A second point, lower, that the first was broken from.
    plate(m, [(0.98, 0.1), (1.2, 0.18), (1.38, 0.46), (1.3, 0.14)], "crownGoldDark", 0.1)
    plate(m, [(0.98, -0.1), (1.2, -0.18), (1.44, -0.44), (1.3, -0.14)], "crownGoldDark", 0.1)
    # Two that broke off short, on either side of it.
    for s in (-1, 1):
        m.loft([[(s * 0.05, 0.06, 1.0), (s * 0.05, -0.06, 1.0), (s * 0.13, -0.04, 1.08), (s * 0.13, 0.04, 1.08)], [(s * 0.3, 0.08, 1.42)] * 4]).paint("crownGoldPale")
    # Forked light down the whole of it, on both faces.
    for y in (0.13, -0.13):
        bent(m, [(1.5, y * 1.5), (1.26, y * 1.9), (1.16, y * 1.1), (0.86, y * 1.7), (0.76, y), (0.5, y * 1.5)], "glowAmberPale", 0.045)
        for z in (1.5, 0.5):
            m.box(0.1, 0.1, 0.1).at(0, y * 1.5 - 0.05, z).paint("sparkWhite").use("glow")
        stick(m, (0.86, y * 1.7), (0.66, y * 2.7), "sparkWhite", 0.045).use("flame")
    for z in (0.32, 0.62, 0.94):
        ring_on(m, z, "wetCopper", 0.11, 0.06)
    m.ball(0.08).at(0, -0.08, BUTT - 0.03).paint("stormGem")
    grip(m, "hairDark", 0.07)
    ring_on(m, 0.12, "crownGoldLight", 0.11, 0.06)
    reel(m, "stormSlateDeep", "lampYellow", 0.12)
