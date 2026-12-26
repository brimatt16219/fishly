"""
The rods of Old Daylight (task 5.69.4), by the rule for shapes at the top of rods.py: a
surveyor's staff that stays where one leaves it, a branch that has seen everybody slip
once, and one evening from end to end, in amber.

And what belongs to its hunt, the One Outside (task 5.69.5), in the pieces the page
moves it with (apps/client/src/hunts/OneOutside.ts), with what it leaves with whoever
has led it in often.
"""

import math

from far_hunts import bar
from hunts import piece, ring
from kit import model
from rods import BUTT, TIP, around, bent, grip, plate, reel, ring_on, rod, shaft, stick


@rod("stand-still-rod")
def stand_still(m, v):
    """A levelling staff in red and white, a glass with a bubble in it that has not moved, and a plumb."""
    shaft(m, 0.075, 0.05, ["paintWhite", "canvasRed", "paintWhite", "canvasRed", "paintWhite", "canvasRed"], pieces=6, sides=4)
    # The level lies along it, on two feet.
    for z in (0.66, 1.14):
        stick(m, (z, 0.03), (z, 0.2), "brass", 0.05)
    plate(m, [(0.58, 0.2), (1.22, 0.2), (1.22, 0.36), (0.58, 0.36)], "brass", 0.14)
    plate(m, [(0.68, 0.24), (1.12, 0.24), (1.12, 0.33), (0.68, 0.33)], "poolMint", 0.18).use("flame")
    plate(m, around(0.9, 0.29, 0.045, 7), "sparkWhite", 0.21).use("flame")
    # Three legs folded back, and the plumb that hangs dead still from the last of it.
    for s in (-1, 1):
        stick(m, (0.4, -0.03), (1.0, -0.26), "woodPale", 0.05, 0.035, x0=s * 0.04, x1=s * 0.16)
    stick(m, (1.62, -0.03), (1.62, -0.24), "canvas", 0.03)
    plate(m, [(1.55, -0.24), (1.69, -0.24), (1.67, -0.35), (1.62, -0.48), (1.57, -0.35)], "brass", 0.13)
    ring_on(m, 1.62, "brass", 0.075, 0.07)
    grip(m, "bootLeather", 0.06)
    reel(m, "bootLeatherDark", "brass")


@rod("elder-rod")
def elder_rod(m, v):
    """A bough older than whoever holds it: grey, crooked, with moss on it, a fern, and a small light in its fork."""
    bent(m, [(BUTT, 0.02), (0.12, 0.0), (0.45, 0.09), (0.82, -0.04), (1.2, 0.08), (1.56, 0.0), (TIP, 0.0)], ["dawnTrunk", "boneOldDark", "dawnTrunkTop", "boneOldDark"], 0.085, 0.045, 6)
    # A fork that bends round like the neck of somebody who looks back.
    bent(m, [(0.8, -0.03), (1.0, 0.24), (1.22, 0.38), (1.42, 0.34), (1.48, 0.2)], ["dawnTrunkTop", "boneOldDark"], 0.06, 0.04, 5)
    plate(m, around(1.48, 0.13, 0.085, 8), "emberWhite", 0.15).use("flame")
    plate(m, around(1.48, 0.13, 0.05, 6), "sunGold", 0.19).use("flame")
    for z, y, r in ((0.42, 0.13, 0.1), (0.62, 0.05, 0.08), (1.16, 0.12, 0.08)):
        plate(m, around(z, y, r, 7, tall=r * 0.6), ("ruinMoss", "ruinMossTop")[r < 0.09], 0.16)
    # A fern has taken it for a tree.
    for angle, long in ((118, 0.36), (150, 0.32), (86, 0.28)):
        a = math.radians(angle)
        tip = (0.5 + math.cos(a) * long, 0.14 + math.sin(a) * long)
        stick(m, (0.5, 0.12), tip, "dawnFrond", 0.055, 0.03)
        for k in (0.45, 0.75):
            z, y = 0.5 + math.cos(a) * long * k, 0.12 + math.sin(a) * long * k
            stick(m, (z - 0.06, y + 0.06), (z + 0.06, y - 0.04), "ruinMossTop", 0.04)
    grip(m, "ruinMoss", 0.075)
    ring_on(m, 0.12, "boneOld", 0.09, 0.05)
    reel(m, "dawnTrunk", "boneOld")


@rod("amberline-rod")
def amberline_rod(m, v):
    """Amber drawn out as long as an evening, from dark to white, and in the last piece somebody who was about to land."""
    colours = ("dawnRust", "crownGoldDark", "crownGold", "paneAmber", "oddGold")
    for i, colour in enumerate(colours):
        a, b = 0.12 + i * 0.26, 0.12 + (i + 1) * 0.26
        stick(m, (a, 0.0), (b, 0.0), colour, 0.085 - i * 0.008, 0.077 - i * 0.008, 6).use("flame" if i > 1 else "solid")
        ring_on(m, b, "brass", 0.09 - i * 0.007, 0.045)
    # Drops that ran along it and stopped.
    for z, long, colour in ((0.52, 0.2, "crownGold"), (0.86, 0.3, "paneAmber"), (1.2, 0.17, "bellGold")):
        plate(m, [(z - 0.06, -0.04), (z + 0.06, -0.04), (z + 0.06, -long), (z, -long - 0.08), (z - 0.06, -long)], colour, 0.11).use("flame")
    stick(m, (1.6, 0.0), (TIP, 0.0), "oddGold", 0.05, 0.035, 6).use("flame")
    # The last piece: a drop held in three brass claws, and a dragonfly in it.
    plate(m, [(1.40, 0.0), (1.48, 0.2), (1.60, 0.24), (1.72, 0.14), (1.76, 0.0), (1.72, -0.14), (1.60, -0.24), (1.48, -0.2)], "paneAmber", 0.2).use("flame")
    plate(m, [(1.48, -0.02), (1.72, -0.02), (1.72, 0.03), (1.48, 0.03)], "wreckTar", 0.25)
    for s in (-1, 1):
        plate(m, [(1.60, 0.0), (1.66, s * 0.17), (1.60, s * 0.19)], "emberWhite", 0.24).use("flame")
        plate(m, [(1.56, 0.0), (1.56, s * 0.16), (1.50, s * 0.14)], "emberWhite", 0.24).use("flame")
        stick(m, (1.34, s * 0.05), (1.50, s * 0.23), "brass", 0.045)
    grip(m, "dawnTrunk", 0.06)
    reel(m, "dawnTrunk", "bellGold")


# --- The One Outside ------------------------------------------------------------------------


@piece("outside-body")
def outside_body(m, v):
    """As long as a barge, sunk to its shoulders: dark above, warm below, with what has grown on it while it waited."""
    m.loft([ring(4.0, 0.7, 0.6, 9, low=0.5), ring(3.0, 1.35, 1.0, 9, low=1.0), ring(1.2, 2.3, 1.35, 9, low=1.4), ring(-0.8, 2.4, 1.3, 9, low=1.4), ring(-2.8, 1.5, 0.95, 9, low=1.0), ring(-4.6, 0.7, 0.55, 9, low=0.6), ring(-6.4, 0.18, 0.18, 9)]).paint("glimMoss")
    m.loft([ring(3.6, 0.5, 0.95, 7, low=-0.6), ring(1.2, 1.2, 1.5, 7, low=-0.9), ring(-0.8, 1.2, 1.46, 7, low=-0.9), ring(-3.2, 0.6, 1.0, 7, low=-0.6)]).paint("glimMossTop")
    # What sat down on it and stayed: shells, weed, a whole small garden.
    for x, z, r in ((-0.7, 1.4, 0.3), (0.9, 0.2, 0.26), (-0.4, -1.4, 0.34), (0.5, 2.2, 0.2), (0.3, -2.6, 0.22)):
        m.ball(r, 1).scale(1.3, 0.5, 1).at(x, 1.42 - abs(z) * 0.1, z).paint("ruinMoss" if r > 0.25 else "boneOld")
    # A row of lights down each side, that nobody was near enough to see.
    for s in (-1, 1):
        for i in range(5):
            m.box(0.22, 0.16, 0.34).at(s * (2.02 - abs(i - 2) * 0.24), 0.52, 2.0 - i * 1.0).paint("emberFilm").use("flame")
    for i in range(3):
        m.pyramid(0.6, 0.62 - i * 0.12, 0.8).at(0, 1.4 - i * 0.2, -0.8 - i * 1.3).paint("glimMossTop")


@piece("outside-neck")
def outside_neck(m, v):
    """One of the lengths of its neck, joint to joint along +z."""
    m.loft([ring(-0.1, 0.62, 0.62, 8), ring(0.5, 0.56, 0.58, 8), ring(1.15, 0.5, 0.52, 8)]).paint("glimMoss")
    m.loft([ring(0.0, 0.4, 0.1, 6, low=0.66), ring(1.1, 0.34, 0.1, 6, low=0.56)]).paint("emberFilm")
    m.pyramid(0.3, 0.34, 0.5).at(0, 0.5, 0.45).paint("glimMossTop")


@piece("outside-head")
def outside_head(m, v):
    """Long and mild, with a brow that goes up in the middle, as of one who has asked and is waiting."""
    m.loft([ring(-0.3, 0.5, 0.5, 8), ring(0.3, 0.68, 0.6, 8, low=0.5), ring(1.1, 0.56, 0.4, 8, low=0.44), ring(1.9, 0.44, 0.24, 8, low=0.34), ring(2.15, 0.2, 0.12, 8)]).paint("glimMoss")
    m.loft([ring(0.1, 0.5, -0.12, 6, low=0.58), ring(1.2, 0.44, -0.14, 6, low=0.52), ring(2.08, 0.28, -0.06, 6, low=0.32)]).paint("emberFilm")
    for s in (-1, 1):
        m.ball(0.21, 1).at(s * 0.56, 0.2, 0.55).paint("eye")
        m.box(0.09, 0.1, 0.09).at(s * 0.72, 0.3, 0.62).paint("sparkWhite").use("flame")
        m.box(0.1, 0.12, 0.5).tilt(x=22).at(s * 0.5, 0.46, 0.5).paint("glimMossTop")
        m.box(0.12, 0.07, 0.12).at(s * 0.2, 0.2, 1.95).paint("eye")


@piece("outside-flipper")
def outside_flipper(m, v):
    """Its right one; long, and gentle about where it goes."""
    row = lambda x, front, rear, y, thick: [(x, y, front), (x, y + thick, (front + rear) / 2), (x, y, rear), (x, y - thick, (front + rear) / 2)]
    m.loft([row(-0.3, 0.6, -0.6, 0, 0.26), row(1.2, 0.35, -0.95, 0.05, 0.2), row(2.9, -0.7, -1.4, 0.0, 0.07)]).paint("glimMossTop")
    for z, x in ((-0.1, 0.7), (-0.4, 1.3), (-0.75, 1.9)):
        m.box(0.26, 0.05, 0.2).at(x, 0.16, z).paint("emberFilm").use("flame")


@piece("outside-boat")
def outside_boat(m, v):
    """The surveyor's boat, with nobody in it but a lamp on a pole as high as a mast."""
    hull = lambda y, w, long: [(0, y, long), (w * 0.8, y, long * 0.55), (w, y, -long * 0.3), (w * 0.7, y, -long * 0.9), (-w * 0.7, y, -long * 0.9), (-w, y, -long * 0.3), (-w * 0.8, y, long * 0.55)]
    m.loft([hull(-0.2, 0.36, 1.1), hull(0.18, 0.62, 1.5), hull(0.4, 0.68, 1.62)]).paint("canvasRed")
    m.loft([hull(0.4, 0.7, 1.66), hull(0.48, 0.7, 1.66)]).paint("paintWhite")
    m.loft([hull(0.485, 0.55, 1.42), hull(0.5, 0.55, 1.42)]).paint("woodPale")
    for z in (0.5, -0.5):
        m.box(1.1, 0.07, 0.26).at(0, 0.5, z).paint("dawnTrunkTop")
    m.box(0.09, 1.7, 0.09).at(0, 0.45, 0).paint("dawnTrunkTop")
    m.box(0.08, 0.08, 0.6).at(0, 2.05, 0.2).paint("dawnTrunkTop")
    m.box(0.34, 0.4, 0.34).at(0, 1.6, 0.44).paint("lampPaper").use("flame")
    for y in (1.55, 1.99):
        m.box(0.42, 0.07, 0.42).at(0, y, 0.44).paint("iron")


@model("bobber-come-along", "bobbers", variants=2, sits="water")
def come_along(m, v):
    """A lamp on a cork, that looks ahead. At a bite somebody small has come after it."""
    m.lathe([(0.06, -0.1), (0.19, -0.02), (0.17, 0.05), (0.06, 0.08)], 10).paint("canvasRed")
    m.box(0.03, 0.36, 0.03).at(-0.05, 0.05, 0).paint("woodPale")
    m.box(0.16, 0.03, 0.03).at(0.02, 0.39, 0).paint("woodPale")
    m.box(0.13, 0.15, 0.13).at(0.09, 0.2, 0).paint("lampPaper").use("flame")
    m.box(0.16, 0.03, 0.16).at(0.09, 0.35, 0).paint("iron")
    if v:
        m.box(0.13, 0.1, 0.12).at(-0.2, 0.0, 0).paint("glimMossTop")
        bar(m, (-0.17, 0.05, 0), (-0.13, 0.22, 0), 0.07, "glimMossTop")
        m.box(0.15, 0.08, 0.09).at(-0.1, 0.2, 0).paint("glimMossTop")
        m.box(0.03, 0.04, 0.1).at(-0.06, 0.24, 0).paint("eye")


@model("decor-room-for-one-more", "aquarium")
def room_for_one_more(m, v):
    """A ring of twelve small stones and one, warm in the middle. The thirteenth is a little too large."""
    for i in range(13):
        a = i / 13 * math.tau
        r = 0.17 if i == 0 else 0.09
        m.rock(r, 0.14).scale(1, 1.2, 0.9).turn(i * 47).at(math.sin(a) * 0.5, r * 0.6, math.cos(a) * 0.5).paint("glimMossTop" if i == 0 else ("boneOld", "dawnAshLight")[i % 2])
    # It has a face, and is glad to be here.
    for s in (-1, 1):
        m.box(0.04, 0.04, 0.03).at(s * 0.06, 0.16, 0.66).paint("eye")
    m.lathe([(0.26, 0), (0.3, 0.04), (0.2, 0.08), (0, 0.09)], 10).paint("paneAmber").use("flame")
    m.ball(0.14, 1).at(0, 0.2, 0).paint("emberWhite").use("flame")
    for a in (40, 160, 280):
        c, s = math.cos(math.radians(a)), math.sin(math.radians(a))
        bar(m, (c * 0.62, 0, s * 0.62), (c * 0.72, 0.42, s * 0.72), 0.05, "dawnFrond", end=0.03)
