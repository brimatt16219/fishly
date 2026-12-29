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
from rods import TIP, bent, grip, reel, ring_on, rod, stick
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
