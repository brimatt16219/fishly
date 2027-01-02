"""
The rods of the Godsdeep (task 5.27), by the rule for shapes at the top of rods.py: a
plumb bob, a candle, an open tackle box, and a lamp by a bed.
"""

import math

from rods import BUTT, TIP, around, bent, crescent, grip, plate, reel, ring_on, rod, shaft, star, stick


@rod("dead-weight-rod")
def dead_weight(m, v):
    """A lead as large as a head hangs under the end of it, on a line that has never swung."""
    shaft(m, 0.075, 0.05, ["iron", "deepStoneLight", "iron"], pieces=6, sides=6)
    stick(m, (1.46, -0.02), (1.46, -0.16), "rope", 0.045)
    plate(m, [(1.3, -0.14), (1.62, -0.14), (1.68, -0.3), (1.46, -0.5), (1.24, -0.3)], "deepSand", 0.24)
    plate(m, [(1.36, -0.18), (1.5, -0.18), (1.5, -0.3), (1.32, -0.28)], "paintWhite", 0.26)
    plate(m, [(1.26, -0.1), (1.66, -0.1), (1.66, -0.18), (1.26, -0.18)], "brass", 0.2)
    # Knots, one for each fathom.
    for z in (0.5, 0.78, 1.06, 1.34):
        ring_on(m, z, "rope", 0.1, 0.07, 6)
    m.ball(0.1, 1).at(0, -0.1, BUTT - 0.02).paint("iron")
    grip(m, "canvasRed", 0.065)
    reel(m, "iron", "brass", 0.12)


@rod("wick-rod")
def wick(m, v):
    """Two long tapers on one plain stick, one burnt lower than the other, and the wax of many nights hanging from it."""
    shaft(m, 0.06, 0.045, ["boxWoodDark", "boxWood"], pieces=6, sides=5)
    for z, high in ((0.84, 0.24), (1.4, 0.36)):
        plate(m, [(z - 0.1, 0.03), (z + 0.1, 0.03), (z + 0.13, 0.08), (z - 0.13, 0.08)], "brass", 0.2)
        plate(m, [(z - 0.055, 0.07), (z + 0.055, 0.07), (z + 0.045, high), (z - 0.045, high)], "paintWhite", 0.12)
        plate(m, [(z - 0.045, high), (z + 0.04, high), (z - 0.05, high + 0.12)], "emberGold", 0.1).use("flame")
    # Wax, in icicles, longest under the one that burns fastest.
    for z, long in ((0.72, 0.16), (0.84, 0.34), (0.96, 0.22), (1.3, 0.14), (1.42, 0.26), (1.54, 0.12)):
        plate(m, [(z - 0.045, -0.03), (z + 0.045, -0.03), (z, -0.04 - long)], ("paintWhite", "canvas")[long < 0.2], 0.08)
    # A moth, that has been told.
    plate(m, [(1.08, 0.3), (1.22, 0.42), (1.2, 0.26)], "mothDusk", 0.08)
    ring_on(m, 0.44, "brass", 0.085, 0.05)
    grip(m, "inkIndigo", 0.055)
    reel(m, "brass", "boxWood")


@rod("not-today-rod")
def not_today(m, v):
    """Mended with whatever there was: a splint, a bandage, a hook for a crab's claw, and an open box of small things on it."""
    shaft(m, 0.085, 0.05, ["boxWoodLight", "boxWood", "boxWoodLight", "crateDark"], pieces=7, sides=6)
    plate(m, [(0.56, -0.05), (1.16, -0.05), (1.16, -0.34), (0.56, -0.34)], "boxWood", 0.2)
    plate(m, [(0.6, -0.17), (1.12, -0.17), (1.12, -0.21), (0.6, -0.21)], "brass", 0.22)
    # Its lid, standing open.
    plate(m, [(0.52, 0.02), (0.6, 0.06), (0.46, 0.46), (0.36, 0.42)], "boxWoodLight", 0.2)
    for z, colour, high in ((0.72, "canvasRed", 0.2), (0.9, "paneTeal", 0.28), (1.06, "sunGold", 0.17)):
        plate(m, around(z, high, 0.075, 7), colour, 0.12)
        stick(m, (z, 0.04), (z, high), "fishSilver", 0.04)
    # Two bandages, and a bow in the second.
    for z in (1.3, 1.48):
        ring_on(m, z, "paintWhite", 0.095, 0.12, 6)
    plate(m, [(1.48, 0.06), (1.38, 0.24), (1.56, 0.16)], "paintWhite", 0.07)
    plate(m, [(1.48, 0.06), (1.6, 0.24), (1.66, 0.1)], "paintWhite", 0.07)
    grip(m, "coatWool", 0.07)
    reel(m, "coralRed", "brass", 0.12)


@rod("night-light-rod")
def night_light(m, v):
    """A lamp by a bed: its shade over a warm light, a moon and two stars turning about it, and a chain to put it out by."""
    shaft(m, 0.08, 0.05, ["blanketBlueDark", "blanketBlue", "blanketBlueDark"], pieces=7, sides=6)
    mid = 1.16
    # The shade, pleated, and what shines from under it, upwards and downwards.
    plate(m, [(mid - 0.38, 0.12), (mid + 0.38, 0.12), (mid + 0.24, 0.45), (mid - 0.24, 0.45)], "spongeGlow", 0.24).use("glow")
    for k in range(3):
        z = mid - 0.24 + k * 0.24
        plate(m, [(z - 0.025, 0.12), (z + 0.025, 0.12), (mid + (z - mid) * 0.55 + 0.02, 0.44), (mid + (z - mid) * 0.55 - 0.02, 0.44)], "emberGold", 0.27)
    plate(m, [(mid - 0.41, 0.07), (mid + 0.41, 0.07), (mid + 0.39, 0.14), (mid - 0.39, 0.14)], "pillowWhite", 0.28)
    plate(m, [(mid - 0.21, 0.42), (mid + 0.21, 0.42), (mid + 0.21, 0.48), (mid - 0.21, 0.48)], "pillowWhite", 0.26)
    m.ball(0.12, 1).at(0, -0.08, mid).paint("lampPaper").use("glow")
    # The moon hangs below, and a star on each side of it.
    for piece in crescent(m, mid, -0.31, 0.18, "choirGoldPale", 0.12, 0.45, 120, 6, 200):
        piece.use("glow")
    star(m, mid - 0.44, -0.22, 5, 0.15, 0.065, "sparkWhite", 0.1).use("glow")
    star(m, mid + 0.44, -0.3, 5, 0.15, 0.065, "sparkWhite", 0.1).use("glow")
    for z in (mid - 0.44, mid, mid + 0.44):
        stick(m, (z, -0.02), (z, -0.14), "brass", 0.04)
    # Along the way to it, buttons of brass, as on a quilt.
    for z in (0.42, 0.6):
        ring_on(m, z, "brass", 0.095, 0.05, 6)
    bent(m, [(0.42, -0.08), (0.52, -0.22), (0.6, -0.08)], "brass", 0.04)
    m.ball(0.09, 1).at(0, -0.09, BUTT - 0.03).paint("spongeGlow").use("flame")
    grip(m, "blanketBlueLight", 0.07)
    reel(m, "brass", "spongeGlow", 0.12)
