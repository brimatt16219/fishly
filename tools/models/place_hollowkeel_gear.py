"""
What Hollowkeel gives (task 5.133): the rod that two people could not agree on, what
Dabney Wrackley sells off the tide, the green flame of whoever lay down for a stranger,
and a piece of furniture that its undertaker insists is a settee. Also the log pages of
the tale.
"""

import math

from furniture import dyed, piece
from kit import model
from place_hollowkeel_folk import BONE, SHADE
from rods import TIP, bent, grip, length, plate, reel, ring_on, rod, round_plate, stick
from wear_more import OUT, SIDE, hook, lamp, mask, tint, trim


@rod("compromise-rod")
def compromise_rod(m, v):
    """
    One rod of two. The lower half is red and goes to port, the upper is green and goes to
    starboard, and where they meet there is a great deal of rope and no peace at all.
    """
    stick(m, (0.1, 0.0), (0.98, 0.1), "canvasRed", 0.07, 0.062, 6)
    stick(m, (0.84, -0.1), (TIP, 0.0), "clothGreen", 0.06, 0.036, 6)
    for z in (0.4, 0.66):
        ring_on(m, z, "brass", 0.095, 0.05)
    for i in range(4):
        z = 0.82 + i * 0.055
        m.box(0.13, 0.32 - 0.03 * i, 0.04).at(0, -0.16 + 0.015 * i, z).paint("rope" if i % 2 else "canvas")
    # Both broken ends stand off, each sure it was the longer.
    stick(m, (0.98, 0.1), (1.14, 0.22), "canvasRed", 0.05, 0.012)
    stick(m, (0.84, -0.1), (0.68, -0.24), "clothGreen", 0.05, 0.012)
    # A sidelight for each half, hung from it.
    for z, y, colour in ((0.56, -0.02, "paintRed"), (1.34, -0.06, "steamBright")):
        stick(m, (z, y), (z, y - 0.12), "iron", 0.02)
        m.box(0.12, 0.14, 0.12).at(0, y - 0.27, z).paint(colour).use("lamp")
        m.box(0.15, 0.03, 0.15).at(0, y - 0.14, z).paint("iron")
    ring_on(m, 1.62, "verdigris", 0.07, 0.05)
    grip(m, "bootLeather", 0.066)
    ring_on(m, 0.1, "verdigris", 0.09, 0.06)
    reel(m, "verdigris", "brass", 0.115, 0.24, -0.16)


@rod("last-round-rod")
def last_round(m, v):
    """
    The smallest gun of the Compromise, on its carriage, with the rammer still in it: the
    rammer is what the line runs from. A fuse stands out of its back, lit.
    """
    stick(m, (0.1, 0.0), (0.72, 0.0), "wreckTar", 0.06, 0.06, 6)
    # The barrel: a knob, a fat breech, a waist, and a mouth that opens.
    m.ball(0.08).at(0, -0.08, 0.6).paint("iron")
    for z0, z1, near, far in ((0.66, 0.74, 0.12, 0.19), (0.74, 1.02, 0.19, 0.17), (1.02, 1.42, 0.165, 0.125), (1.42, 1.54, 0.125, 0.18)):
        length(m, near, far, z0, z1, "iron", 8)
    for z, r in ((0.78, 0.21), (1.04, 0.19), (1.5, 0.195)):
        ring_on(m, z, "brass", r, 0.06, 8)
    # Its carriage and one wheel, which is all there was room for.
    plate(m, [(0.7, -0.1), (1.24, -0.1), (1.18, -0.24), (0.64, -0.3)], "canvasRed", 0.22)
    round_plate(m, 1.08, -0.3, 0.15, "plankDark", 0.28, 8)
    round_plate(m, 1.08, -0.3, 0.06, "brass", 0.32, 6)
    round_plate(m, 0.72, -0.34, 0.09, "plankDark", 0.28, 6)
    # The fuse, and what is at the end of it.
    bent(m, [(0.82, 0.16), (0.8, 0.24), (0.72, 0.29)], "rope", 0.04)
    m.ball(0.075).at(0, 0.24, 0.68).paint("emberFilm").use("glow")
    m.cone(0.06, 0.14, 4).at(0, 0.32, 0.66).paint("emberMid").use("glow")
    # The rammer, out of the mouth.
    stick(m, (1.5, 0.0), (TIP, 0.0), "woodPale", 0.05, 0.04, 6)
    ring_on(m, 1.68, "canvas", 0.085, 0.1)
    grip(m, "bootLeather", 0.066)
    ring_on(m, 0.1, "brass", 0.09, 0.06)
    reel(m, "iron", "brass", 0.115, 0.26, -0.16)


@rod("old-hand-rod")
def old_hand(m, v):
    """
    A boathook of black oak, and a hand that has not let go of it: from the cuff at the
    middle five long bones reach round the shaft and on along it, with a green light in the
    palm. A showpiece: it fills the half metre that a rod may have to each side.
    """
    stick(m, (0.1, 0.0), (1.0, 0.0), "wreckTar", 0.062, 0.06, 6)
    stick(m, (1.0, 0.0), (TIP, 0.0), "wreckHullTop", 0.056, 0.04, 6)
    # The sleeve, torn at its end, that hangs back from the wrist.
    plate(m, [(0.66, -0.08), (0.98, -0.12), (0.92, -0.36), (0.74, -0.48), (0.7, -0.34), (0.58, -0.4)], "steamDark", 0.18)
    plate(m, [(0.9, -0.08), (1.02, -0.1), (0.95, -0.38), (0.86, -0.36)], "brass", 0.22)
    for i in range(2):
        m.box(0.24, 0.05, 0.05).at(0, -0.24 - 0.08 * i, 0.8).paint("reedGlow").use("glow")
    # The palm under the shaft, and the light that it keeps there.
    plate(m, [(0.98, -0.14), (1.22, -0.16), (1.3, -0.3), (1.16, -0.42), (0.95, -0.32)], "spiritPale", 0.16).use("glow")
    m.ball(0.09).at(0, -0.17, 1.2).paint("reedGlow").use("lamp")
    # Four fingers, over the top of it or not quite, and a thumb.
    for x, points in (
        (0.05, [(1.2, -0.3), (1.42, -0.2), (1.52, 0.04), (1.44, 0.2)]),
        (-0.05, [(1.12, -0.26), (1.24, 0.06), (1.38, 0.3), (1.56, 0.36)]),
        (0.05, [(1.02, -0.2), (1.02, 0.1), (1.1, 0.36), (1.26, 0.46)]),
        (-0.05, [(0.96, -0.18), (0.86, 0.06), (0.86, 0.28), (0.96, 0.42)]),
        (0.0, [(1.24, -0.34), (1.44, -0.4), (1.62, -0.3)]),
    ):
        for (z0, y0), (z1, y1) in zip(points, points[1:]):
            stick(m, (z0, y0), (z1, y1), "spiritPale", 0.05, 0.044, 4, x, x).use("glow")
        for z, y in points[1:-1]:
            m.box(0.12, 0.1, 0.1).at(x, y - 0.05, z).paint("moonWhite").use("glow")
    # The hook, green with the sea, back from the tip.
    bent(m, [(1.72, 0.0), (1.7, 0.16), (1.58, 0.18)], "verdigris", 0.045)
    ring_on(m, 1.74, "verdigris", 0.075, 0.08)
    grip(m, "bootLeatherDark", 0.066)
    ring_on(m, 0.1, "verdigris", 0.09, 0.06)
    reel(m, "verdigris", "reedGlow", 0.12, 0.28, -0.17)


@rod("last-straw-rod")
def last_straw_rod(m, v):
    """A drinking straw as thick as an arm, striped, with its bend near the top, a slice of lemon and an umbrella."""
    for i in range(8):
        a, b = 0.12 + i * 0.125, 0.12 + (i + 1) * 0.125
        length(m, 0.075, 0.075, a, b, ("pillowWhite", "coralPink")[i % 2], 5)
    # The part that bends, in folds.
    folds = [(1.12, 0.0), (1.2, 0.05), (1.28, 0.12), (1.36, 0.18), (1.44, 0.21)]
    for i, (p, q) in enumerate(zip(folds, folds[1:])):
        stick(m, p, q, ("coralPink", "pillowWhite")[i % 2], 0.1, 0.07, 5)
    for i, (p, q) in enumerate((((1.44, 0.21), (1.58, 0.17)), ((1.58, 0.17), (1.72, 0.09)), ((1.72, 0.09), (1.85, 0.0)))):
        stick(m, p, q, ("pillowWhite", "coralPink")[i % 2], 0.066, 0.05, 5)
    length(m, 0.05, 0.045, 1.84, TIP, "coralPink", 5)
    # Lemon, cut to the middle and stuck on.
    round_plate(m, 0.86, 0.2, 0.23, "lampYellow", 0.09, 10)
    round_plate(m, 0.86, 0.2, 0.185, "pillowWhite", 0.11, 10)
    for i in range(6):
        a = math.radians(i * 60 + 12)
        b = math.radians(i * 60 + 48)
        plate(m, [(0.86 + 0.03 * math.cos((a + b) / 2), 0.2 + 0.03 * math.sin((a + b) / 2))] + [(0.86 + 0.16 * math.cos(c), 0.2 + 0.16 * math.sin(c)) for c in (a, b)], "sunGold", 0.13)
    # The umbrella, open, of paper.
    stick(m, (0.52, 0.0), (1.0, -0.4), "woodPale", 0.018)
    for i, colour in enumerate(("paneTeal", "oddRose", "paneTeal", "oddRose")):
        a, b = math.radians(-150 + i * 55), math.radians(-150 + (i + 1) * 55)
        plate(m, [(0.96, -0.36), (0.93 + 0.27 * math.cos(a), -0.28 + 0.2 * math.sin(a)), (0.93 + 0.27 * math.cos(b), -0.28 + 0.2 * math.sin(b))], colour, 0.1)
    # What is still in it, on its way up.
    for z, y, r in ((1.5, 0.36, 0.05), (1.62, 0.3, 0.035)):
        m.ball(r).at(0, y - r, z).paint("sparkAqua").use("glow")
    grip(m, "paneTeal", 0.085)
    ring_on(m, 0.1, "lampYellow", 0.098, 0.04)
    reel(m, "paintRed", "leaves", 0.11, 0.26, -0.18)


@model("keel-log-page", "quests")
def keel_log_page(m, v):
    """A page out of a mate's log, under a stone, with the wind at its corner."""
    m.box(0.5, 0.02, 0.64).at(0, 0.01, 0).paint("ivoryLight")
    for i in range(5):
        m.box(0.34 - 0.05 * (i % 2), 0.01, 0.03).at(-0.02, 0.03, -0.2 + i * 0.09).paint("clothNavy")
    m.box(0.16, 0.02, 0.16).at(0.2, 0.05, 0.28).tilt(x=-30, z=20).paint("ivoryLight")
    m.ball(0.12).scale(1, 0.6, 1).at(-0.12, 0.02, 0.2).paint("stormSlate")


@mask("drowned")
def drowned(m, v):
    """A tricorn that has been to the bottom, and come back with company."""
    tint(m.lathe([(0.3, 0.42), (0.27, 0.54), (0.2, 0.66), (0.0, 0.69)], 9), "clothNavy")
    ring = [(-0.5, 0.44, -0.2), (0.5, 0.44, -0.2), (0.0, 0.44, 0.5)]
    for (ax, y, az), (bx, _, bz) in zip(ring, ring[1:] + ring[:1]):
        ix, iz, jx, jz = ax * 0.5, az * 0.5, bx * 0.5, bz * 0.5
        tint(m.loft([[(ax, y, az), (bx, y, bz), (jx, y, jz), (ix, y, iz)], [(ax * 0.98, y + 0.05, az * 0.98), (bx * 0.98, y + 0.05, bz * 0.98), (jx, y + 0.05, jz), (ix, y + 0.05, iz)]]), "clothNavy")
        mx, mz = (ax + bx) / 2, (az + bz) / 2
        trim(m.loft([[(ax, y + 0.03, az), (bx, y + 0.03, bz), (bx * 0.9, y + 0.03, bz * 0.9), (ax * 0.9, y + 0.03, az * 0.9)],
                     [(ax * 0.8 + mx * 0.1, y + 0.24, az * 0.8 + mz * 0.1), (bx * 0.8 + mx * 0.1, y + 0.24, bz * 0.8 + mz * 0.1), (bx * 0.74, y + 0.24, bz * 0.74), (ax * 0.74, y + 0.24, az * 0.74)]]), "verdigris")
    for x, y, z, r in ((0.26, 0.56, 0.12, 0.06), (0.2, 0.62, 0.2, 0.045), (-0.3, 0.52, 0.06, 0.05)):
        m.cone(r, r * 1.3, 6).at(x, y, z).paint("ivoryLight")
    for x, long in ((-0.36, 0.34), (-0.28, 0.22)):
        m.box(0.06, long, 0.04).at(x, 0.46 - long, -0.16).paint("shoreLeafDark")


@mask("oldbones")
def oldbones(m, v):
    """A skull to go over one's own. It fits everybody, sooner or later."""
    m.box(0.56, 0.42, 0.54).at(0, 0.14, 0).paint(BONE)
    m.box(0.46, 0.08, 0.44).at(0, 0.55, 0).paint(BONE)
    m.box(0.4, 0.16, 0.44).at(0, -0.02, 0.03).paint(SHADE)
    for x in (-0.14, 0.14):
        m.box(0.17, 0.17, 0.03).at(x, 0.22, 0.27).paint("eye")
        m.box(0.07, 0.07, 0.03).at(x, 0.28, 0.285).paint("reedGlow").use("glow")
    m.box(0.08, 0.09, 0.03).at(0, 0.13, 0.27).paint("eye")
    for i in range(4):
        m.box(0.06, 0.08, 0.03).at(-0.12 + i * 0.08, 0.035, 0.26).paint("ivoryLight")
    # A strip of cloth round the brow, for a colour.
    tint(m.box(0.59, 0.09, 0.57).at(0, 0.44, 0))
    tint(m.box(0.12, 0.22, 0.06).at(0.2, 0.26, -0.3))


@mask("gravelight")
def gravelight(m, v):
    """Seven small green flames that go round the head, and burn nothing at all."""
    for i in range(7):
        a = i / 7 * math.tau
        x, z = math.sin(a) * 0.34, math.cos(a) * 0.32
        tall = 0.2 if i % 2 else 0.27
        m.pyramid(0.09, tall, 0.09).at(x, 0.5 + 0.03 * (i % 3), z).paint("reedGlow").use("glow")
        m.pyramid(0.045, tall * 0.5, 0.045).at(x, 0.5 + 0.03 * (i % 3) - tall * 0.12, z).paint("sparkWhite").use("glow")
    tint(m.lathe([(0.31, 0.44), (0.31, 0.475), (0.29, 0.475), (0.29, 0.44)], 10), "verdigris")


@lamp("drownedlamp")
def drownedlamp(m, v):
    hook(m)
    m.box(0.13, 0.16, 0.13).at(SIDE, -0.27, OUT).paint("reedGlow").use("lamp")
    tint(m.box(0.18, 0.035, 0.18).at(SIDE, -0.3, OUT), "verdigris")
    tint(m.pyramid(0.19, 0.09, 0.19).at(SIDE, -0.11, OUT), "verdigris")
    m.box(0.02, 0.17, 0.02).at(SIDE - 0.065, -0.27, OUT + 0.065).paint("iron")
    m.box(0.02, 0.17, 0.02).at(SIDE + 0.065, -0.27, OUT + 0.065).paint("iron")
    m.box(0.03, 0.14, 0.02).at(SIDE + 0.05, -0.42, OUT + 0.07).paint("shoreLeafDark")


@piece("coffin-settee")
def coffin_settee(m, v):
    """A coffin on its side with its lid for a back, and a cushion. The brass plate has been left blank."""
    for x in (-0.76, 0.76):
        for z in (-0.24, 0.24):
            m.box(0.1, 0.18, 0.1).at(x, 0, z).paint("bogWood")
    # From above: narrow at the head, broad at the shoulders, long towards the feet.
    plan = [(-0.95, 0.24), (-0.5, 0.42), (0.95, 0.26)]
    m.loft([[(x, 0.16, -w), (x, 0.16, w), (x, 0.42, w), (x, 0.42, -w)] for x, w in plan]).paint("wreckHull")
    dyed(m.loft([[(x * 0.93, 0.42, -w * 0.84), (x * 0.93, 0.42, w * 0.84), (x * 0.93, 0.54, w * 0.84), (x * 0.93, 0.54, -w * 0.84)] for x, w in plan]))
    m.loft([[(-0.95, 0.42, -0.34), (0.95, 0.42, -0.34), (0.95, 0.42, -0.42), (-0.95, 0.42, -0.42)],
            [(-0.95, 0.94, -0.36), (0.95, 0.86, -0.36), (0.95, 0.86, -0.43), (-0.95, 0.94, -0.43)],
            [(-0.5, 1.2, -0.37), (0.8, 1.0, -0.37), (0.8, 1.0, -0.44), (-0.5, 1.2, -0.44)]]).paint("bogWood")
    m.box(0.3, 0.14, 0.03).at(-0.1, 0.78, -0.35).paint("brass")
    for x in (-0.6, 0.6):
        m.box(0.2, 0.05, 0.05).at(x, 0.28, 0.4 if x < 0 else 0.31).paint("brass")
