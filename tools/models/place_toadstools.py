"""
Toadstools (task 5.73.2): a bank of blue moss round a bog that glows, a ring of
caps one walks on, a trunk with a door low down, and the toads who let them.
The wood about it is of the kit `glim` (`kit_glim.py`).

The outlines are game data in packages/content/src/places/toadstools.json,
round the place's own middle; what stands where is in toadstools.ts beside it.
"""

import json
import math
import os

from bobbers import bobber
from kit import grow, model
from kit_glim import cap
from kit_growth import limb, polar
from townsfolk import FRONT, HEAD, arm, body, eyes, hair_cap, legs, skull

_MAP = os.path.join(
    os.path.dirname(os.path.abspath(__file__)),
    "..", "..", "packages", "content", "src", "places", "toadstools.json",
)
with open(_MAP, encoding="utf-8") as _file:
    SHAPE = json.load(_file)

GROUP = "islet-toadstools"
LAWN = 0.95


def _corners(outline):
    return [tuple(c) for c in outline]


def _round(cx, cz, r, sides=9):
    return [(cx + r * math.sin(i / sides * math.tau), cz + r * math.cos(i / sides * math.tau)) for i in range(sides)]


def _band(m, inner, outer, top, foot, colour):
    """Ground between two rings of as many corners, its sides going down to `foot`."""
    n = len(inner)
    for i in range(n):
        k = (i + 1) % n
        quad = [inner[i], outer[i], outer[k], inner[k]]
        m.loft([[(x, foot, z) for x, z in quad], [(x, top, z) for x, z in quad]]).paint(colour)


@model("isle-toadstools", GROUP, sits="water")
def isle_toadstools(m, v):
    """The bank: peat with a wet foot, the bed of the bog in its middle, and what the caps grow out of."""
    inner, outer = _corners(SHAPE["inner"]), _corners(SHAPE["outer"])
    m.land(m.uneven(_round(0, 0, 25, 18), 6, 0.9), -1.6, -6, 6).paint("seabedDeep")
    m.land(m.uneven(grow(outer, 1.5), 9, 0.3), -0.55, -2.4, 2.2).paint("glimMoss")
    _band(m, grow(inner, 0.1), grow(outer, 0.45), 0.42, -1.4, "peat")
    _band(m, inner, outer, LAWN, 0.3, "bogWood")
    # Steps down to the light: the bed falls away towards the middle.
    m.land(_round(0, 0, 15.6, 24), -0.9, -1.7, 0).paint("glimMoss")
    for r, y, colour in ((11.4, -0.86, "poolDeep"), (7.6, -0.82, "glimMossTop"), (4.2, -0.78, "poolTurquoise")):
        m.land(m.uneven(_round(-0.4, -0.6, r, 14), 9, 0.35), y, y - 0.3, 0.2).paint(colour)
    # Roots that come out of the bank and go into the water.
    for i in range(15):
        a = i / 15 + m.between(-0.02, 0.02)
        x0, _, z0 = polar(15.4, a)
        x1, _, z1 = polar(m.between(12.6, 13.6), a + m.between(-0.02, 0.02))
        limb(m, [(x0, 0.9, z0, 0.26), (x0 * 0.94, 0.62, z0 * 0.94, 0.2), (x1, -0.7, z1, 0.1)], "fenRoot" if i % 2 else "bogWood", 5)


@model("isle-toadstools-green", GROUP, sits="water")
def isle_toadstools_green(m, v):
    """Blue moss over all of the bank, brighter where it is trodden least."""
    inner, outer = _corners(SHAPE["inner"]), _corners(SHAPE["outer"])
    _band(m, grow(inner, 0.35), grow(outer, -0.45), LAWN + 0.03, -0.1, "glimMoss")
    for i in range(24):
        a = i / 24 + m.between(-0.012, 0.012)
        x, _, z = polar(m.between(16.6, 18.4), a)
        m.land(m.uneven(_round(x, z, m.between(0.8, 1.7), 7), 3, 0.2), LAWN + 0.06, LAWN - 0.1, 0.1).paint("glimMossTop")


@model("toad-cap", GROUP, variants=3, sits="water")
def toad_cap(m, v):
    """
    A cap one walks on, 8 m across, its top at the origin: hardly a dome, a rim that hangs, gills, and a stem
    down to the bed of the bog and farther, for as far as it sinks. Version 1 is pale and 2 dark.
    """
    top, rim, spot = (("glimCap", "glimCapDark", "glimGill"), ("glimStem", "glimCap", "glimCap"), ("glimCapDark", "nightIceDark", "glimStem"))[v]
    m.lathe([(4.06, -0.42), (4.0, -0.14), (3.6, -0.04), (0, 0.0)], 16).paint(top)
    m.lathe([(3.72, -0.7), (4.1, -0.48), (4.06, -0.34)], 16).paint(rim)
    # The gills, seen from the water: a pale funnel, ribbed.
    m.lathe([(0.7, -1.02), (3.74, -0.64)], 16).paint("glimGill")
    for i in range(8):
        with m.group() as gill:
            m.box(0.07, 0.24, 2.7).at(0, -0.94, 2.2).tilt(x=-6).paint("glimStem")
        gill.turn(i * 45)
    # Spots let into it, one breath high, that shine a little after dark.
    for i, (r, a, size) in enumerate(((2.7, 0.06, 0.5), (1.5, 0.3, 0.7), (3.0, 0.42, 0.36), (2.5, 0.6, 0.62), (0.7, 0.8, 0.42), (3.0, 0.86, 0.44), (2.9, 0.24, 0.3))):
        x, _, z = polar(r, a + v * 0.11)
        m.cylinder(size, 0.045, 6, top=size * 0.9).at(x, -0.02, z).paint(spot)
        if i % 2 == 0:
            m.cylinder(size * 0.5, 0.06, 4).at(x, -0.02, z).paint("glimLight").use("glow")
    m.lathe([(0.7, -5.2), (0.8, -1.0)], 8).paint("glimStem")
    m.lathe([(1.15, -1.75), (0.7, -1.45)], 8).paint("glimGill")


@model("toad-stem", GROUP, sits="water")
def toad_stem(m, v):
    """A trunk of a mushroom as thick as a hut, its cap high over the bank, and low down on the side of the bog (+z) a door."""
    limb(m, [(0, -1.4, 0, 1.25), (0, 0.8, -0.05, 1.05), (0.15, 3.4, -0.3, 0.8), (0.3, 5.6, -0.5, 0.72)], "glimStem", 10)
    m.lathe([(1.35, 3.6), (0.84, 3.95)], 10).at(0.17, 0, -0.33).paint("glimGill")
    cap(m, 0.3, 5.4, -0.5, 3.3, 1.7, "glimCapDark", 11, 6, lean=-5)
    # The door: a step, a frame, a knob at the height of somebody low down, and light under it.
    m.box(0.86, 0.12, 0.4).at(0, 0.26, 1.14).paint("bogWood")
    m.box(0.8, 1.02, 0.16).at(0, 0.36, 1.0).paint("fenRootTop")
    m.box(0.6, 0.86, 0.12).at(0, 0.38, 1.05).paint("mapleOrange")
    m.box(0.06, 0.84, 0.03).at(-0.12, 0.38, 1.12).paint("maple")
    m.box(0.06, 0.84, 0.03).at(0.12, 0.38, 1.12).paint("maple")
    m.ball(0.05).at(0.2, 0.7, 1.13).paint("brass")
    m.box(0.56, 0.04, 0.04).at(0, 0.38, 1.12).paint("windowLit").use("flame")
    m.box(0.16, 0.16, 0.05).at(0, 0.98, 1.11).paint("windowLit").use("window")
    m.stands(1.9, 1.8, 0, -0.1)


@model("toad-burrow", GROUP)
def toad_burrow(m, v):
    """Where Aldous lives: a hump of moss with a round door, a chimney of a stem, and two pairs of slippers."""
    m.lathe([(1.9, -0.1), (1.75, 0.7), (1.2, 1.35), (0, 1.62)], 11).paint("glimMoss")
    m.lathe([(1.35, 1.2), (0.8, 1.55), (0, 1.68)], 9).paint("glimMossTop")
    m.cylinder(0.74, 0.24, 12).tilt(x=90).at(0, 0.72, 1.5).paint("fenRootTop")
    m.cylinder(0.6, 0.28, 12).tilt(x=90).at(0, 0.72, 1.52).paint("clothGreen")
    m.box(0.05, 1.1, 0.05).at(0, 0.18, 1.82).paint("fenRoot")
    m.ball(0.06).at(0.16, 0.66, 1.82).paint("brass")
    m.box(1.5, 0.1, 0.6).at(0, 0, 1.9).paint("fenStone")
    limb(m, [(-0.8, 1.0, -0.3, 0.2), (-0.86, 2.0, -0.32, 0.17)], "glimStem", 7)
    cap(m, -0.86, 1.96, -0.32, 0.5, 0.36, "glimCap", 8, 2)
    for x in (0.95, 1.15):
        m.box(0.13, 0.08, 0.26).turn(10).at(x, 0.0, 1.95).paint("paintRed")
    m.cylinder(0.26, 0.05, 8).tilt(x=78).at(0.86, 0.95, 1.36).paint("windowLit").use("window")
    m.light(0.5, 1.1, 1.9)


@model("toad-lodge", GROUP)
def toad_lodge(m, v):
    """The lodger's: a mushroom with a window and a ladder, let by the week."""
    limb(m, [(0, 0, 0, 0.98), (0, 1.1, 0, 0.8), (0, 2.1, 0, 0.72)], "glimStem", 10)
    cap(m, 0, 2.0, 0, 2.0, 1.25, "glimCap", 12, 7)
    m.box(0.66, 1.2, 0.16).at(0, 0, 0.86).paint("wallBlue")
    m.box(0.52, 1.08, 0.18).at(0, 0, 0.88).paint("clothPurple")
    m.ball(0.05).at(0.17, 0.52, 0.98).paint("brass")
    for x, z, t in ((0.82, 0.2, 76), (-0.8, 0.26, -72)):
        m.box(0.4, 0.42, 0.1).turn(t).at(x, 0.95, z).paint("fenRootTop")
        m.box(0.3, 0.32, 0.12).turn(t).at(x, 1.0, z).paint("windowLit").use("window")
    m.light(0.9, 1.2, 0.5)
    # A second window in the cap itself, with a curtain drawn.
    with m.group() as attic:
        m.box(0.5, 0.42, 0.3).paint("fenRootTop")
        m.box(0.38, 0.3, 0.32).at(0, 0.06, 0.02).paint("windowLit").use("window")
        m.box(0.14, 0.3, 0.33).at(-0.11, 0.06, 0.02).paint("coralPink")
    attic.at(0, 2.35, 1.3)


@model("toad-desk", GROUP)
def toad_desk(m, v):
    """A flat stump with the book of rents on it, a bell, and an hourglass that runs up."""
    m.lathe([(0.62, 0), (0.5, 0.2), (0.56, 0.58)], 9).paint("bogWood")
    m.cylinder(0.6, 0.06, 9).at(0, 0.56, 0).paint("fenRootTop")
    for side in (-1, 1):
        m.box(0.32, 0.05, 0.4).tilt(z=side * 5).at(side * 0.16, 0.63, 0.06).paint("canvas")
    m.box(0.68, 0.03, 0.46).at(0, 0.61, 0.06).paint("canvasRed")
    m.lathe([(0.1, 0), (0.08, 0.07), (0, 0.11)], 7).at(-0.36, 0.62, -0.24).paint("brass")
    for y in (0.62, 0.94):
        m.cylinder(0.11, 0.04, 7).at(0.32, y, -0.28).paint("brass")
    m.lathe([(0.09, 0), (0.02, 0.14), (0.09, 0.28)], 7).at(0.32, 0.66, -0.28).paint("glassPale")


@model("toad-sign", GROUP)
def toad_sign(m, v):
    """CAPS TO LET, as a toad writes it: a picture of a cap, an arrow down, and an hourglass."""
    m.cylinder(0.07, 1.5, 6).paint("bogWood")
    m.box(1.3, 0.78, 0.08).at(0, 0.72, 0.05).paint("fenRootTop")
    m.box(1.18, 0.66, 0.09).at(0, 0.78, 0.055).paint("birchBark")
    m.box(0.36, 0.13, 0.03).at(-0.34, 1.16, 0.1).paint("glimCap")
    m.box(0.24, 0.07, 0.03).at(-0.34, 1.29, 0.1).paint("glimCap")
    m.box(0.09, 0.2, 0.03).at(-0.34, 0.96, 0.1).paint("glimCapDark")
    m.box(0.08, 0.3, 0.03).at(0.02, 1.04, 0.1).paint("maple")
    for x in (-0.07, 0.11):
        m.box(0.09, 0.08, 0.03).at(x, 0.98, 0.1).paint("maple")
    m.box(0.08, 0.08, 0.03).at(0.02, 0.9, 0.1).paint("maple")
    for y in (0.92, 1.28):
        m.box(0.28, 0.06, 0.03).at(0.38, y, 0.1).paint("eye")
    for y, w in ((0.98, 0.2), (1.06, 0.1), (1.12, 0.05), (1.17, 0.1), (1.22, 0.2)):
        m.box(w, 0.05, 0.03).at(0.38, y, 0.1).paint("sunGold")


# --- The landlords ----------------------------------------------------------------


def toad(name):
    return model("townsfolk-" + name, GROUP)


def face(name):
    return model("townsfolk-" + name + "-head", GROUP, sits="joint")


def _toad_head(m, back, front, wide=0.62, warts="fenMoss", lids=0.0, eye="sunGold"):
    """A wide flat head with its eyes on top. `lids` shuts them so far."""
    m.box(wide, 0.2, 0.44).at(0, 0.0, 0.02).paint(front)
    m.box(wide * 0.94, 0.17, 0.42).at(0, 0.18, 0.0).paint(back)
    m.box(wide * 0.98, 0.03, 0.02).at(0, 0.16, 0.24).paint("eye")
    for side in (-1, 1):
        m.box(0.05, 0.06, 0.03).at(side * wide * 0.47, 0.19, 0.235).paint("eye")
        m.ball(0.12).at(side * wide * 0.3, 0.27, 0.06).paint(back)
        m.box(0.13, 0.13, 0.04).at(side * wide * 0.3, 0.33, 0.165).paint(eye)
        m.box(0.12, 0.045, 0.02).at(side * wide * 0.3, 0.37, 0.19).paint("eye")
        if lids:
            m.box(0.15, 0.14 * lids, 0.06).at(side * wide * 0.3, 0.47 - 0.14 * lids, 0.17).paint(back)
        m.box(0.03, 0.03, 0.02).at(side * 0.06, 0.26, 0.215).paint("eye")
    for x, z in ((-0.12, -0.1), (0.1, -0.14), (0.02, 0.05), (-0.24, -0.12), (0.25, -0.08)):
        m.ball(0.035).at(x * wide / 0.62, 0.33, z).paint(warts)


def _toad_feet(m, colour, out=0.24, size=0.3):
    for side in (-1, 1):
        for k in (-1, 0, 1):
            m.box(size * 0.28, 0.07, size).turn(side * 14 + k * 22).at(side * out + k * size * 0.3, 0, size * 0.42).paint(colour)
        m.box(size * 0.7, 0.24, size * 0.7).at(side * out, 0.05, 0).paint(colour)


@toad("aldous")
def aldous(m, v):
    """Aldous Natterjack: as wide as he is high, a waistcoat with every button at its last, a watch on a chain."""
    _toad_feet(m, "fenMoss")
    m.lathe([(0.3, 0.12), (0.44, 0.34), (0.42, 0.62), (0.28, 0.88)], 10).scale(1.05, 1, 0.9).paint("fenMoss")
    m.lathe([(0.32, 0.24), (0.462, 0.36), (0.44, 0.62), (0.33, 0.8)], 10).scale(1.05, 1, 0.9).paint("clothPurple")
    m.box(0.3, 0.56, 0.12).at(0, 0.22, 0.34).paint("boneOld")
    for y in (0.3, 0.44, 0.58):
        m.box(0.06, 0.06, 0.03).at(0.19, y, 0.4).paint("brass")
    m.box(0.3, 0.03, 0.03).tilt(z=-12).at(-0.02, 0.44, 0.415).paint("sunGold")
    m.cylinder(0.075, 0.03, 8).tilt(x=90).at(-0.2, 0.42, 0.4).paint("sunGold")
    arm(m, -1, "canvas", "fenMoss", width=0.78, thick=0.15, neck=0.82, forward=16, bend=72, upper=0.2, lower=0.22)
    hand = arm(m, 1, "canvas", "fenMoss", width=0.78, thick=0.15, neck=0.82, forward=40, bend=60, upper=0.2, lower=0.22)
    with hand:
        m.box(0.24, 0.05, 0.3).at(0, -0.3, 0.06).paint("canvasRed")
        m.box(0.2, 0.06, 0.26).at(0, -0.29, 0.06).paint("canvas")


@face("aldous")
def aldous_head(m, v):
    _toad_head(m, "fenMoss", "fenMossSun", wide=0.66, warts="peat", lids=0.3)
    # A small round hat that has never fallen off, and a glass for the one eye.
    m.cylinder(0.17, 0.12, 9, top=0.15).at(0, 0.36, -0.06).paint("clothPurple")
    m.cylinder(0.22, 0.03, 9).at(0, 0.36, -0.06).paint("sunGold")
    m.cylinder(0.09, 0.02, 8).tilt(x=90).at(0.2, 0.395, 0.2).paint("glassPale")


@toad("croke")
def croke(m, v):
    """Widow Croke: spread out like a cushion, a shawl, her knitting in her lap, moss halfway up her."""
    m.lathe([(0.62, 0), (0.66, 0.2), (0.5, 0.56), (0.26, 0.84)], 11).paint("clothGrey")
    m.lathe([(0.68, -0.02), (0.69, 0.12), (0.6, 0.2)], 11).paint("glimMossTop")
    m.lathe([(0.5, 0.42), (0.46, 0.62), (0.26, 0.86)], 11).paint("coralLavender")
    for i in range(9):
        a = i / 9 * math.tau
        m.box(0.05, 0.12, 0.03).turn(90 - math.degrees(a)).at(math.cos(a) * 0.5, 0.34, math.sin(a) * 0.5).paint("glimGill")
    for side in (-1, 1):
        m.box(0.17, 0.13, 0.3).turn(side * -24).at(side * 0.26, 0.36, 0.44).paint("fenMoss")
        m.box(0.28, 0.08, 0.3).at(side * 0.42, 0, 0.56).paint("fenMoss")
    # What she has knitted since a Tuesday goes off over the edge.
    m.box(0.3, 0.05, 0.36).at(0, 0.42, 0.56).paint("mapleOrange")
    m.box(0.3, 0.42, 0.05).at(0, 0.0, 0.74).paint("mapleOrange")
    for y in (0.08, 0.2, 0.32):
        m.box(0.31, 0.04, 0.055).at(0, y, 0.74).paint("mapleGold")
    for x, t in ((-0.1, 26), (0.1, -26)):
        m.box(0.02, 0.02, 0.4).turn(t).at(x, 0.5, 0.52).paint("woodPale")
    m.ball(0.12).at(0.36, 0.3, 0.5).paint("mapleOrange")


@face("croke")
def croke_head(m, v):
    _toad_head(m, "fenMossSun", "boneOld", wide=0.64, warts="fenMoss", lids=0.78)
    # A cap with a frill, and one small mushroom that came by itself.
    m.box(0.52, 0.12, 0.3).at(0, 0.36, -0.16).paint("canvas")
    for i in range(6):
        m.box(0.09, 0.07, 0.05).at(-0.24 + i * 0.096, 0.35, 0.0).paint("paintWhite")
    m.cylinder(0.025, 0.13, 5).at(0.16, 0.47, -0.16).paint("glimStem")
    m.lathe([(0.09, 0), (0.06, 0.05), (0, 0.08)], 7).at(0.16, 0.58, -0.16).paint("glimCap")


@toad("hopkin")
def hopkin(m, v):
    """Hopkin, a young toad: on one foot, arms out, a number on his chest that he gave himself."""
    for k in (-1, 0, 1):
        m.box(0.07, 0.06, 0.24).turn(k * 24).at(-0.1 + k * 0.07, 0, 0.08).paint("fenMossSun")
    m.box(0.11, 0.24, 0.11).at(-0.1, 0.05, 0).paint("fenMossSun")
    with m.group() as kick:
        m.box(0.11, 0.24, 0.11).at(0, -0.24, 0).paint("fenMossSun")
        for k in (-1, 0, 1):
            m.box(0.07, 0.05, 0.2).turn(k * 24).at(k * 0.06, -0.29, 0.08).paint("fenMossSun")
    kick.tilt(x=52).at(0.12, 0.3, 0.02)
    m.lathe([(0.18, 0.2), (0.26, 0.34), (0.2, 0.62)], 9).paint("fenMossSun")
    m.lathe([(0.2, 0.24), (0.275, 0.36), (0.225, 0.56)], 9).paint("paintRed")
    m.box(0.2, 0.18, 0.03).at(0, 0.34, 0.26).paint("paintWhite")
    m.box(0.05, 0.12, 0.02).at(0, 0.37, 0.28).paint("eye")
    for side in (-1, 1):
        arm(m, side, "fenMossSun", "fenMossSun", width=0.4, thick=0.09, neck=0.6, out=64, forward=8, upper=0.16, lower=0.18)


@face("hopkin")
def hopkin_head(m, v):
    _toad_head(m, "fenMossSun", "boneOld", wide=0.52, warts="fenMoss", eye="sparkWhite")
    m.box(0.55, 0.06, 0.45).at(0, 0.29, -0.02).paint("paintRed")


@toad("hyacinth")
def hyacinth(m, v):
    """Hyacinth Crumb, the lodger: a dressing gown at any hour, a candle, one slipper that has been tapped through."""
    legs(m, "clothTeal", "blossom", leg=0.17)
    m.lathe([(0.33, 0.22), (0.28, 0.5), (0.24, 0.72)], 9).paint("clothTeal")
    body(m, "clothTeal", width=0.46, depth=0.28)
    m.box(0.13, 0.62, 0.02).at(0, 0.62, 0.145).paint("blossomLight")
    m.box(0.48, 0.08, 0.3).at(0, 0.68, 0).paint("sunGold")
    m.box(0.06, 0.26, 0.04).at(0.12, 0.46, 0.17).paint("sunGold")
    arm(m, -1, "clothTeal", "skinMid", width=0.46, thick=0.14, forward=34, bend=96)
    hand = arm(m, 1, "clothTeal", "skinMid", width=0.46, thick=0.14, forward=30, bend=62)
    with hand, m.group() as light:
        m.cylinder(0.11, 0.03, 8).paint("brass")
        m.cylinder(0.04, 0.16, 6).at(0, 0.03, 0).paint("canvas")
        m.box(0.05, 0.09, 0.05).at(0, 0.19, 0).paint("windowLit").use("flame")
    light.tilt(x=92).at(0, -0.33, 0.04)


@face("hyacinth")
def hyacinth_head(m, v):
    skull(m, "skinMid")
    eyes(m, height=0.06)
    hair_cap(m, "hairBrown", height=0.14, back=0.34)
    # Papers for curling, and what somebody has under the eyes whose room is lit all night.
    for x, y, z in ((-0.2, 0.5, 0.12), (0.0, 0.55, 0.14), (0.2, 0.5, 0.12), (-0.12, 0.55, -0.1), (0.14, 0.55, -0.1)):
        m.box(0.13, 0.08, 0.08).at(x, y, z).paint("blossomLight")
    for x in (-0.11, 0.11):
        m.box(0.11, 0.03, 0.03).at(x, 0.19, FRONT).paint("coralLavender")
    m.box(HEAD * 0.2, 0.04, 0.03).at(0, 0.09, FRONT).paint("inkRed")


@bobber("button-cap")
def button_cap(m, v):
    """A small mushroom that floats by its cap."""
    m.cylinder(0.07, 0.2, 6, top=0.05).at(0, -0.2, 0).paint("glimStem")
    m.lathe([(0.17, -0.02), (0.19, 0.03), (0.14, 0.12), (0, 0.17)], 9).paint("glimCap")
    m.lathe([(0.04, -0.05), (0.17, -0.02), (0.15, 0.0)], 9).paint("glimGill")
    for a in (0.1, 0.45, 0.78):
        x, _, z = polar(0.1, a)
        m.cylinder(0.035, 0.03, 5).at(x, 0.1, z).paint("glimLight").use("glow")
