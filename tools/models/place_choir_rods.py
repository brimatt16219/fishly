"""
The rods of the Sunken Choir (task 5.25), by the rule for shapes at the top of
rods.py: a flute, a baton with its bar of music, a rolled page, and a window.
"""

import math

from rods import BUTT, TIP, around, bent, crescent, grip, plate, reel, ring_on, rod, shaft, star, stick


@rod("pitch-pipe-rod")
def pitch_pipe(m, v):
    """A brass flute with its keys on, and a small pipe beside it that gives the note."""
    shaft(m, 0.07, 0.055, ["choirGold", "choirGoldPale", "choirGold"], pieces=5, sides=7)
    for z in (0.42, 0.62, 0.82, 1.02, 1.22):
        plate(m, around(z, 0.1, 0.045, 6), "choirWhite", 0.12)
        stick(m, (z, 0.02), (z + 0.1, 0.1), "wetCopper", 0.025)
    for i, long in enumerate((0.5, 0.38, 0.26)):
        stick(m, (0.5, -0.12 - i * 0.07), (0.5 + long, -0.12 - i * 0.07), ("copperGreen", "choirGoldPale", "copperGreen")[i], 0.04)
    for z in (0.5, 0.72):
        plate(m, [(z - 0.03, -0.02), (z + 0.03, -0.02), (z + 0.03, -0.3), (z - 0.03, -0.3)], "wetCopper", 0.1)
    ring_on(m, 1.46, "copperGreen", 0.08, 0.06)
    # It opens at the end like a trumpet that has thought better of it.
    plate(m, [(1.5, 0.05), (1.74, 0.15), (1.78, 0.15), (1.78, -0.15), (1.74, -0.15), (1.5, -0.05)], "choirGoldPale", 0.16)
    grip(m, "clothNavy", 0.06)
    reel(m, "wetCopper", "choirGoldPale")


@rod("upbeat-rod")
def upbeat(m, v):
    """A baton, thin and quick, with the five lines wound past it and the first two notes ahead of the bar."""
    shaft(m, 0.05, 0.03, ["choirWhite", "choirWhite", "choirPale"], pieces=6, sides=5)
    for k in range(3):
        y = 0.12 + k * 0.08
        bent(m, [(0.5, y - 0.1), (0.72, y + 0.04), (0.98, y - 0.02), (1.24, y + 0.06)], "paneTeal", 0.025)
    for z, y in ((0.86, 0.13), (1.12, 0.24)):
        plate(m, around(z, y, 0.07, 7), "choirDeep", 0.1)
        stick(m, (z + 0.06, y), (z + 0.06, y + 0.22), "choirDeep", 0.025)
    stick(m, (0.92, 0.35), (1.18, 0.45), "choirDeep", 0.04)
    # The bar line, and the drop that would not wait for it.
    stick(m, (1.36, -0.16), (1.36, 0.36), "choirGold", 0.04)
    m.ball(0.07, 1).at(0, -0.18, 1.56).paint("paneTeal").use("flame")
    m.lathe([(0.02, 0), (0.09, 0.08), (0.05, 0.2)], 7).tilt(x=-90).at(0, 0, BUTT + 0.06).paint("choirGold")
    grip(m, "bootLeather", 0.055)
    reel(m, "choirDeep", "choirGold")


@rod("spare-verse-rod")
def spare_verse(m, v):
    """A page rolled up tight, that will not quite stay so, with three gold lines on it and a ribbon."""
    shaft(m, 0.085, 0.05, ["paintWhite", "choirWhite", "paintWhite", "choirPale"], pieces=6, sides=7)
    plate(m, [(0.44, 0.06), (0.52, 0.34), (0.84, 0.4), (1.16, 0.34), (1.24, 0.05)], "paintWhite", 0.05)
    crescent(m, 0.52, 0.34, 0.1, "choirPale", 0.12, 0.4, 120, 6, 200)
    for k in range(3):
        stick(m, (0.58 + k * 0.05, 0.12 + k * 0.08), (1.1 - k * 0.04, 0.12 + k * 0.08), "choirGold", 0.035)
        plate(m, around(0.7 + k * 0.17, 0.15 + k * 0.08, 0.035, 6), "choirDeep", 0.09)
    ring_on(m, 1.32, "paneRose", 0.09, 0.08)
    bent(m, [(1.32, -0.06), (1.24, -0.24), (1.36, -0.36)], "paneRose", 0.045)
    bent(m, [(1.32, -0.06), (1.42, -0.2), (1.4, -0.32)], "paneRose", 0.045)
    ring_on(m, 0.36, "choirGold", 0.1, 0.05)
    grip(m, "clothNavy", 0.07)
    reel(m, "choirGold", "paintWhite")


@rod("rose-window-rod")
def rose_window(m, v):
    """The great window on a handle: twelve panes in gold leads, a white eye, and leaded glass down to the grip."""
    shaft(m, 0.08, 0.05, ["choirGold", "choirGoldPale", "choirGold"], pieces=7, sides=6)
    mid_z, mid_y, out = 1.02, 0.06, 0.43
    plate(m, around(mid_z, mid_y, out, 12), "choirGold", 0.08)
    panes = ("paneRose", "paneAmber", "paneBlue", "paneTeal", "paneViolet", "paneRose")
    for i in range(12):
        a0, a1 = math.radians(i * 30 + 4), math.radians(i * 30 + 26)
        corners = [
            (mid_z + r * math.cos(a), mid_y + r * math.sin(a))
            for r, a in ((0.16, a0), (0.38, a0), (0.38, a1), (0.16, a1))
        ]
        plate(m, corners, panes[i % 6], 0.13).use("glow" if i % 2 else "flame")
    star(m, mid_z, mid_y, 6, 0.15, 0.08, "choirGoldPale", 0.17)
    m.ball(0.09, 1).at(0, mid_y - 0.09, mid_z).paint("sparkWhite").use("glow")
    # Three pinnacles stand over the way to the tip, each lower than the last.
    for z, high in ((1.5, 0.44), (1.6, 0.33), (1.7, 0.22)):
        plate(m, [(z - 0.035, 0), (z - 0.035, high - 0.1), (z, high), (z + 0.035, high - 0.1), (z + 0.035, 0)], "choirPale", 0.08)
    # And they are seen again below, as in water.
    for z, high in ((1.5, 0.3), (1.6, 0.2)):
        plate(m, [(z - 0.035, 0), (z, -high), (z + 0.035, 0)], "choirShade", 0.08)
    # The point of a spire at the tip.
    plate(m, [(1.5, 0.09), (TIP, 0.0), (1.5, -0.09)], "choirWhite", 0.11)
    m.ball(0.075, 1).at(0, -0.075, BUTT - 0.03).paint("paneAmber")
    grip(m, "choirDeep", 0.07)
    ring_on(m, 0.12, "choirGoldPale", 0.1, 0.05, 5)
    reel(m, "choirGold", "paneRose", 0.12)
