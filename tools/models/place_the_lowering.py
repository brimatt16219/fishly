"""
The Lowering (task 5.73.4): the city's old quarry, now a water court: a basin
with three carved ledges and a floor one within the other, and what the quarrymen left on each. The page lays the
water over it, as high as it stands.

The outlines are game data in packages/content/src/places/theLowering.json, round the
place's own middle; what stands where is in theLowering.ts beside it.
"""

import json
import math
import os

from bobbers import bobber
from insides import Room, boards, slab, studs
from kit import grow, model
from place_rosewater import rosette
from place_rosewater_things import PALE, arcade_front, arch, climber
from rose_terrace import bed, broad_stair, niches, quay, terrace
from townsfolk import FRONT, HEAD, arm, beard, body, eyes, hair_cap, head_of, legs, skull, townsperson

_MAP = os.path.join(
    os.path.dirname(os.path.abspath(__file__)),
    "..", "..", "packages", "content", "src", "places", "theLowering.json",
)
with open(_MAP, encoding="utf-8") as _file:
    SHAPE = json.load(_file)

GROUP = "islet-the-lowering"
RIM, LAWN = SHAPE["rim"], 0.95
#: What each ledge is cut from, and the faces above it: paler where it is seldom wet.
STONE = (
    ("ivoryWarm", "ivoryLight", "ivoryWarm"),
    ("ivory", "ivoryWarm", "ivoryDark"),
    ("ivoryDark", "ivory", "ivoryDark"),
    ("ivoryShade", "ivoryDark", "ivoryShade"),
)
#: Lawns on the terrace: before the basin, and to its east.
BEDS = [
    [(-16, 15.6), (-13.4, 15.6), (-13.4, 17.6), (-16, 17.6)],
    [(10, 15.4), (16, 15.4), (16, 17.4), (10, 17.4)],
    [(17.4, -4.4), (20.4, -4.4), (20.4, 4.4), (17.4, 4.4)],
]


def _square(box):
    (x0, x1), (z0, z1) = box["x"], box["z"]
    return [(x0, z0), (x1, z0), (x1, z1), (x0, z1)]


def _round(r, sides=8, x=0.0, z=0.0):
    return [(x + r * math.sin(i / sides * math.tau), z + r * math.cos(i / sides * math.tau)) for i in range(sides)]


def _courses(m, box, top, low, colours, stair):
    """The four cut faces round a step down: blocks in courses, each a finger proud of the next, and drill holes."""
    (x0, x1), (z0, z1) = box["x"], box["z"]
    rows = 2 if top - low > 0.8 else 1
    tall = (top - low) / rows
    for along, fixed, a, b, face in (("x", z0, x0, x1, 1), ("x", z1, x0, x1, -1), ("z", x0, z0, z1, 1), ("z", x1, z0, z1, -1)):
        for row in range(rows):
            u = a
            while b - u > 0.05:
                wide = min(b - u, m.between(1.9, 3.3))
                if b - u - wide < 0.9:
                    wide = b - u
                deep = m.pick((0.05, 0.08, 0.13))
                mid, y = u + wide / 2, low + row * tall
                colour = colours[m.rng.randrange(3)]
                if along == "x":
                    m.box(wide - 0.05, tall - 0.05, deep).at(mid, y, fixed + face * deep / 2).paint(colour)
                else:
                    m.box(deep, tall - 0.05, wide - 0.05).at(fixed + face * deep / 2, y, mid).paint(colour)
                u += wide


def _carved(m, box, top, low, stair, i):
    """What comes to light as the water goes: small arches in the faces to the north and the west, and a white lip along each."""
    (x0, x1), (z0, z1) = box["x"], box["z"]
    high = top - low
    for along, a, b, fixed in (("x", x0, x1, z0), ("z", z0, z1, x0)):
        count = round((b - a) / 1.7)
        for k in range(count):
            u = a + (b - a) * (k + 0.5) / count
            if (stair["to"] == "x") == (along == "z") and abs(u - stair["x" if along == "x" else "z"]) < 1.9:
                continue
            with m.group() as one:
                arch(m, 0, 0.05, 0.12, 1.1, high - 0.12, 0.07).paint(PALE)
                arch(m, 0, 0.05, 0.16, 0.8, high - 0.26, 0.05).paint(("lampRose", "poolTurquoise", "wallPink", "clothTeal")[i])
            one.turn(0 if along == "x" else 90).at(u if along == "x" else fixed, low, fixed if along == "x" else u)
    inner = SHAPE["ledges"][i]["inner"]
    (a0, a1), (b0, b1) = inner["x"], inner["z"]
    for x, z, w, d in (((a0 + a1) / 2, b0 - 0.2, a1 - a0 + 0.8, 0.4), ((a0 + a1) / 2, b1 + 0.2, a1 - a0 + 0.8, 0.4), (a0 - 0.2, (b0 + b1) / 2, 0.4, b1 - b0), (a1 + 0.2, (b0 + b1) / 2, 0.4, b1 - b0)):
        m.box(w, 0.04, d).at(x, low, z).paint(PALE)


def _stair(m, stair, top, low, colour, wide=2.2):
    """Three steps down along x or z from the edge of what is above."""
    drop = (top - low) / 3
    for i in range(2):
        out = 0.24 + i * 0.44
        w, d = (0.46, wide) if stair["to"] == "x" else (wide, 0.46)
        x, z = (stair["x"] + out, stair["z"]) if stair["to"] == "x" else (stair["x"], stair["z"] + out)
        m.box(w, top - drop * (i + 1) - low, d).at(x, low, z).paint(colour)
    # A white post at each side of its head, with a gilt bud.
    for side in (-1, 1):
        off = side * (wide / 2 + 0.16)
        x, z = (stair["x"] - 0.2, stair["z"] + off) if stair["to"] == "x" else (stair["x"] + off, stair["z"] - 0.2)
        m.box(0.3, 0.6, 0.3).at(x, top, z).paint(PALE)
        m.lathe([(0.1, 0), (0.2, 0.18), (0, 0.42)], 6).at(x, top + 0.58, z).paint("brass")


@model("isle-the-lowering", GROUP, sits="water")
def isle_the_lowering(m, v):
    """The water court: a terrace with a balustrade, and in its middle the basin, ledge within ledge, down to the bed of the sump."""
    rim = [tuple(c) for c in SHAPE["land"]["rim"]]
    quay_ = [tuple(c) for c in SHAPE["land"]["quay"]]
    pit = _square(SHAPE["pit"])
    ramp = SHAPE["ramp"]
    terrace(m, rim, pit, RIM, ramp)
    niches(m, rim, 1.9, lambda x, z: z > 17 and -9 < x < 11)
    for corners in BEDS:
        bed(m, corners, RIM)
    quay(m, quay_, LAWN)
    broad_stair(m, ramp, LAWN, RIM)
    rosette(m, 5.6, 16, RIM + 0.03, 1.7)
    # The steps down into it, one within the other.
    box, top = SHAPE["pit"], RIM
    for i, ledge in enumerate(SHAPE["ledges"]):
        colours = STONE[i]
        slab(m, _square(box), ledge["y"], 0.9, [_square(ledge["inner"])]).paint(colours[0])
        _courses(m, box, top, ledge["y"], (colours[1], colours[2], colours[1]), ledge["stair"])
        _carved(m, box, top, ledge["y"], ledge["stair"], i)
        _stair(m, ledge["stair"], top, ledge["y"], colours[1])
        box, top = ledge["inner"], ledge["y"]
    # The sump: what is under the last of the water.
    (x0, x1), (z0, z1) = box["x"], box["z"]
    m.box(x1 - x0 + 0.6, 0.4, z1 - z0 + 0.6).at((x0 + x1) / 2, -0.62, (z0 + z1) / 2).paint("poolDeep")
    _courses(m, box, top, -0.22, ("ivoryWet", "ivoryShade", "ivoryWet"), None)
    # Where blocks have been taken: pale beds on the ledges, each with a row of wedge holes.
    for x, z, y, along in ((-2, -13.2, 1, "x"), (8.4, -13.4, 1, "x"), (-13.2, -7, 1, "z"), (14, -4, 1, "z"), (-9.8, -3.4, 2, "z"), (5, -9.8, 2, "x"), (12, 3, 2, "z"), (-1.4, -6.2, 3, "x"), (10, -1, 3, "z")):
        top = SHAPE["ledges"][y - 1]["y"]
        w, d = (2.6, 1.1) if along == "x" else (1.1, 2.6)
        m.box(w, 0.04, d).at(x, top, z).paint(STONE[y - 1][1])
        for k in range(3):
            off = -0.8 + k * 0.8
            m.box(0.12, 0.06, 0.12).at(x + (off if along == "x" else w * 0.38), top, z + (d * 0.38 if along == "x" else off)).paint("ivoryShade")


# --- Up on the rim -------------------------------------------------------------


@model("quarry-colonnade", GROUP)
def quarry_colonnade(m, v):
    """A colonnade beside the water: five pointed arches under a white cornice, with a lamp in every other one, and roses."""
    m.box(11.6, 0.14, 2.0).paint("ivoryLight")
    m.box(11.4, 3.6, 0.3).at(0, 0.1, -0.78).paint("lampRose")
    for i in range(5):
        arch(m, (i - 2) * 2.24, 0.5, -0.62, 1.3, 2.4, 0.06, pointed=True).paint(("wallPink", "ivoryWarm")[i % 2])
    arcade_front(m, 11.2, 5, 0.1, 3.6, 0.66, "ivoryLight", pointed=True, r=0.15)
    m.box(12.0, 0.22, 2.2).at(0, 3.68, 0).paint(PALE)
    m.loft([
        [(-5.9, 3.9, -1.0), (5.9, 3.9, -1.0), (5.9, 3.9, 1.0), (-5.9, 3.9, 1.0)],
        [(-5.3, 4.6, -0.3), (5.3, 4.6, -0.3), (5.3, 4.6, 0.1), (-5.3, 4.6, 0.1)],
    ]).paint("rustStoneTop")
    for x in (-5.8, 5.8):
        m.lathe([(0.16, 0), (0.32, 0.28), (0, 0.7)], 7).at(x, 3.9, 0.8).paint(PALE)
    climber(m, -5.6, 0.1, 0.8, 3.4, 0.9, 0)
    climber(m, 5.6, 0.1, 0.8, 3.0, -0.9, 1)
    for x in (-2.24, 2.24):
        m.box(0.05, 0.6, 0.05).at(x, 3.0, 0).paint("bronzeDark")
        m.lathe([(0.1, 0), (0.2, 0.2), (0.14, 0.4)], 6).at(x, 2.6, 0).paint("lampRose").use("lamp")
        m.light(x, 2.6, 0.9)
    m.stands(11.4, 1.7)


@model("quarry-gauge", GROUP)
def quarry_gauge(m, v):
    """The board: a tall plank with thirty-two fingers on it, and a red hand that is moved by hand."""
    for x in (-0.62, 0.62):
        m.box(0.14, 2.3, 0.14).at(x, 0, 0).paint("porcelain")
    m.box(1.3, 1.7, 0.1).at(0, 0.5, 0).paint("paintWhite")
    m.box(1.4, 0.12, 0.2).at(0, 2.2, 0).paint("bronze")
    for side in (-1, 1):
        for i in range(16):
            wide = 0.34 if i % 4 == 0 else 0.2
            m.box(wide, 0.045, 0.03).at(-0.4 + wide / 2, 0.58 + i * 0.1, side * 0.06).paint("eye")
        m.box(0.4, 0.1, 0.06).at(0.32, 1.3, side * 0.08).paint("paintRed")
    m.stands(1.4, 0.4)


@model("quarry-pump", GROUP)
def quarry_pump(m, v):
    """Wilkin's pump: a long handle, a brass barrel, and a pipe that goes over the edge and is not joined to anything."""
    m.box(1.5, 0.16, 1.0).at(0, 0, 0).paint("ivoryDark")
    m.cylinder(0.28, 1.1, 9).at(0, 0.16, 0).paint("verdigris")
    for y in (0.24, 0.66, 1.1):
        m.cylinder(0.33, 0.1, 9).at(0, y, 0).paint("brass")
    m.box(0.12, 0.7, 0.12).at(0, 1.2, 0).paint("bronzeDark")
    with m.group() as handle:
        m.box(1.7, 0.1, 0.1).at(0.35, 0, 0).paint("bronzeDark")
        m.box(0.12, 0.14, 0.5).at(1.2, -0.02, 0).paint("bronze")
    handle.tilt(z=-8).at(0, 1.72, 0)
    # The pipe on its trestle, and its end, which stops short.
    m.box(0.2, 0.2, 1.3).at(-0.3, 0.44, 0.9).paint("brass")
    m.box(0.3, 0.3, 0.12).at(-0.3, 0.39, 1.52).paint("bronzeDark")
    m.box(0.1, 0.44, 0.1).at(-0.3, 0, 1.3).paint("porcelain")
    m.stands(1.5, 1.1)


@model("quarry-office", GROUP)
def quarry_office(m, v):
    """A hut of boards for the day book: a window with a lamp in it, a bench, a shelf of eleven hard hats."""
    m.box(3.0, 0.14, 2.2).paint("ivoryDark")
    m.box(2.8, 1.8, 2.0).at(0, 0.14, 0).paint("lampRose")
    for i in range(7):
        m.box(0.06, 1.8, 0.04).at(-1.2 + i * 0.4, 0.14, 1.01).paint("ivoryLight")
    with m.group() as roof:
        m.box(3.3, 0.14, 2.6).paint("rustStoneTop")
        for i in range(5):
            m.box(0.08, 0.05, 2.6).at(-1.3 + i * 0.65, 0.14, 0).paint("bronzeDark")
    roof.tilt(x=9).at(0, 1.98, 0)
    m.box(0.8, 1.5, 0.08).at(-0.8, 0.14, 1.03).paint("bronze")
    m.ball(0.05).at(-0.52, 0.8, 1.1).paint("brass")
    m.box(0.9, 0.66, 0.06).at(0.6, 0.84, 1.02).paint("windowLit").use("window")
    for x, y, w, h in ((0.6, 1.14, 0.9, 0.06), (0.6, 0.84, 0.06, 0.66)):
        m.box(w, h, 0.1).at(x, y, 1.03).paint("paintWhite")
    m.box(1.2, 0.08, 0.26).at(0.6, 0.66, 1.16).paint("ivoryLight")
    for i in range(4):
        m.lathe([(0.15, 0), (0.13, 0.07), (0, 0.12)], 7).at(0.16 + i * 0.3, 0.74, 1.16).paint(("clothMustard", "paintWhite", "clothMustard", "bronze")[i])
    m.light(0.6, 1.1, 1.28)


@model("quarry-derrick", GROUP)
def quarry_derrick(m, v):
    """A crane of three spars over the pit, its hook a long way out, with a block that has hung there since."""
    m.cylinder(1.0, 0.3, 10).paint("ivoryShade")
    m.box(0.36, 5.2, 0.36).at(0, 0.3, 0).paint("porcelain")
    for a in (-50, 50):
        with m.group() as stay:
            m.box(0.16, 5.0, 0.16).paint("ivoryDark")
        stay.tilt(x=27).turn(a).at(-2.3 * math.sin(math.radians(a)), 0, -2.3 * math.cos(math.radians(a)))
    with m.group() as jib:
        m.box(0.26, 6.2, 0.26).paint("ivoryLight")
        for i in range(5):
            m.box(0.3, 0.1, 0.3).at(0, 0.8 + i * 1.1, 0).paint("bronzeDark")
    jib.tilt(x=58).at(0, 1.0, 0.2)
    m.box(0.05, 2.7, 0.05).at(0, 1.6, 5.42).paint("rope")
    with m.group() as line:
        m.box(0.05, 5.4, 0.05).paint("rope")
    line.tilt(x=101).at(0, 5.3, 0.1)
    m.box(1.2, 0.8, 0.9).at(0, 0.8, 5.42).paint("ivoryLight")
    for x in (-0.36, 0.36):
        m.box(0.08, 0.84, 0.94).at(x, 0.78, 5.42).paint("bronzeDark")
    m.cylinder(0.34, 0.9, 8).tilt(z=90).at(0.45, 1.1, -0.1).paint("rope")
    m.box(0.1, 0.7, 0.1).at(0.62, 0.9, -0.1).paint("bronze")
    m.stands(1.5)


@model("quarry-block", GROUP, variants=3)
def quarry_block(m, v):
    """A cut block, with a number on it that somebody was going to need."""
    w, h, d = ((2.2, 1.1, 1.2), (1.8, 1.1, 1.4), (1.3, 0.8, 1.0))[v]
    m.box(w, h, d).paint(("ivoryLight", "ivoryWarm", "ivoryLight")[v]).bevel(0.05)
    for i in range(4):
        m.box(0.07, h * 0.5, 0.03).at(-w * 0.36 + i * w * 0.24, h * 0.5, d / 2).paint("ivoryShade")
    m.box(0.34, 0.05, 0.03).at(w * 0.2, h * 0.24, d / 2 + 0.01).paint("bronze")
    m.box(0.05, 0.26, 0.03).at(w * 0.2, h * 0.14, d / 2 + 0.01).paint("bronze")
    if v == 1:
        m.land([(-0.7, -0.6), (0.4, -0.65), (0.1, 0.3), (-0.8, 0.2)], h + 0.05, h - 0.04, 0.05).paint("blossom")


@model("quarry-hatch", GROUP)
def quarry_hatch(m, v):
    """An iron lid in a kerb of stone, a wheel on it, warm light in the crack. It opens towards +z."""
    m.box(1.7, 0.36, 1.7).paint("ivoryShade")
    m.box(1.86, 0.1, 1.86).at(0, 0.34, 0).paint("ivoryLight")
    m.box(1.3, 0.12, 1.3).at(0, 0.42, 0).paint("bronzeDark")
    m.box(1.34, 0.04, 0.06).at(0, 0.42, 0.68).paint("windowLit").use("flame")
    m.cylinder(0.36, 0.06, 10).at(0, 0.62, 0).paint("bronze")
    m.cylinder(0.25, 0.08, 10).at(0, 0.61, 0).paint("bronzeDark")
    m.box(0.7, 0.05, 0.08).at(0, 0.63, 0).paint("bronze")
    m.box(0.08, 0.05, 0.7).at(0, 0.63, 0).paint("bronze")
    m.cylinder(0.06, 0.2, 6).at(0, 0.5, 0).paint("brass")


@model("quarry-barrow", GROUP)
def quarry_barrow(m, v):
    """A barrow with three stones in it, tipped onto its legs."""
    m.loft([[(-0.36, 0.3, -0.42), (0.36, 0.3, -0.42), (0.36, 0.3, 0.42), (-0.36, 0.3, 0.42)], [(-0.5, 0.66, -0.6), (0.5, 0.66, -0.6), (0.5, 0.66, 0.6), (-0.5, 0.66, 0.6)]]).paint("clothTeal")
    m.cylinder(0.24, 0.1, 9).tilt(z=90).at(0.05, 0.24, 0.72).paint("bronzeDark")
    for x in (-0.34, 0.34):
        m.box(0.07, 0.07, 1.9).at(x, 0.36, -0.3).paint("ivoryLight")
        m.box(0.08, 0.34, 0.08).at(x, 0, -0.5).paint("ivoryDark")
    for x, z, r in ((-0.16, 0.1, 0.24), (0.18, -0.12, 0.2), (0.12, 0.3, 0.16)):
        m.rock(r, 0.2).at(x, 0.62, z).paint("ivoryLight")


# --- Down on the ledges ---------------------------------------------------------


@model("quarry-rail", GROUP)
def quarry_rail(m, v):
    """Four metres of rail for a truck, green with being under water."""
    for i in range(6):
        m.box(0.96, 0.07, 0.2).at(0, 0, -1.7 + i * 0.68).paint("weedDark")
    for x in (-0.32, 0.32):
        m.box(0.08, 0.1, 4.0).at(x, 0.07, 0).paint("verdigris")
    m.stands()


@model("quarry-truck", GROUP, sits="free")
def quarry_truck(m, v):
    """An iron truck, full to the top with water and one block."""
    m.loft([[(-0.4, 0.34, -0.62), (0.4, 0.34, -0.62), (0.4, 0.34, 0.62), (-0.4, 0.34, 0.62)], [(-0.56, 1.0, -0.82), (0.56, 1.0, -0.82), (0.56, 1.0, 0.82), (-0.56, 1.0, 0.82)]]).paint("rustStone")
    m.box(1.2, 0.1, 1.72).at(0, 0.96, 0).paint("rustStoneDark")
    m.box(1.0, 0.04, 1.5).at(0, 1.05, 0).paint("ivoryShade")
    m.box(0.6, 0.34, 0.7).turn(20).at(0.05, 0.94, -0.2).paint("ivoryLight")
    for x in (-0.36, 0.36):
        for z in (-0.42, 0.42):
            m.cylinder(0.2, 0.08, 8).tilt(z=90).at(x + 0.04, 0.24, z).paint("iron")
    m.land([(-0.5, 0.2), (0.1, 0.4), (0.0, 0.8), (-0.5, 0.8)], 1.1, 1.02, 0.03).paint("weedDark")


@model("quarry-trestle", GROUP)
def quarry_trestle(m, v):
    """Two trestles and a plank between them, with weed hung over it like washing."""
    for x in (-0.9, 0.9):
        for z in (-1, 1):
            with m.group() as leg:
                m.box(0.1, 0.9, 0.1).paint("weedGrey")
            leg.tilt(x=-z * 16).at(x, 0, z * 0.28)
    m.box(2.4, 0.09, 0.5).at(0, 0.84, 0).paint("wreckDeckDark")
    for x, h in ((-0.6, 0.5), (-0.2, 0.3), (0.5, 0.6), (0.8, 0.36)):
        m.box(0.2, h, 0.05).at(x, 0.9 - h, 0.27).paint("weedDark")


@model("quarry-snap-hut", GROUP)
def quarry_snap_hut(m, v):
    """
    The hut where they ate, of the quarry's own stone, its door to +z. Its chimney is taller than the water is
    deep, and still smokes a little.
    """
    m.box(2.5, 1.4, 2.2).paint("ivoryDark")
    for i in range(3):
        for k in range(3):
            m.box(0.74, 0.42, 0.05).at(-0.82 + k * 0.82 + (0.1 if i % 2 else 0), 0.05 + i * 0.48, 1.1).paint(("ivoryLight", "ivoryDark", "ivoryShade")[(i + k) % 3])
    with m.group() as roof:
        m.prism(2.4, 0.46, 2.7).paint("ivoryShade")
    roof.turn(90).at(0, 1.4, 0)
    m.land([(-1.1, 0.1), (0.2, 0.2), (0.4, 0.9), (-0.8, 1.0)], 1.7, 1.4, 0.1).paint("weedDark")
    m.box(0.9, 1.4, 0.1).at(0, 0, 1.12).paint("ivoryLight")
    m.box(0.72, 1.28, 0.1).at(0, 0, 1.16).paint("clothTeal")
    m.box(0.2, 0.2, 0.05).at(0, 0.74, 1.21).paint("windowLit").use("window")
    m.ball(0.05).at(0.26, 0.5, 1.22).paint("brass")
    m.box(0.5, 2.5, 0.5).at(0.8, 0.5, -0.6).paint("ivoryWarm")
    m.box(0.64, 0.14, 0.64).at(0.8, 2.95, -0.6).paint("porcelain")
    m.box(0.3, 0.05, 0.3).at(0.8, 3.08, -0.6).paint("windowLit").use("flame")


@model("quarry-keepstone", GROUP)
def quarry_keepstone(m, v):
    """
    What they were cutting round: a fish of stone, curled up asleep, its tail by its chin (+x), half out of the
    block. The blocks are still on its back like a blanket, and it has shut its eyes.
    """
    body_, shade, pale = "tableStone", "tableDark", "tableLight"
    # The coil: from the head at the front right, round the back, to the tail before the chin.
    turns = [(-118, 1.35, 1.72, 0.0), (-150, 1.6, 2.1, 0.0), (175, 1.75, 2.3, 0.0), (135, 1.7, 2.16, 0), (95, 1.45, 1.8, 0), (55, 1.1, 1.36, 0), (20, 0.72, 0.9, 0), (0, 0.34, 0.5, 0)]
    for (a, wa, ha, _), (b, wb, hb, _) in zip(turns, turns[1:]):
        rings = []
        for deg, w, h in ((a, wa, ha), (b, wb, hb)):
            t = math.radians(deg)
            cx, cz = 1.25 * math.sin(t), 0.95 * math.cos(t)
            ox, oz = math.sin(t), math.cos(t)
            rings.append([(cx + ox * w * s, h * y, cz + oz * w * s * 0.86) for s, y in ((-0.5, 0), (-0.62, 0.6), (-0.2, 1), (0.36, 0.94), (0.78, 0.5), (0.84, 0))])
        m.loft(rings).paint(body_ if round(a) % 2 else body_)
    # Scales down its back, a row, each a slab.
    for i in range(9):
        t = math.radians(-128 - i * 26)
        r = 1.45 + 0.22 * math.sin(i / 8 * math.pi)
        h = (1.78, 2.06, 2.24, 2.24, 2.1, 1.84, 1.52, 1.2, 0.86)[i]
        with m.group() as scale:
            m.box(0.62, 0.16, 0.7).paint(pale if i % 2 else shade)
            m.box(0.12, 0.34, 0.5).at(0, 0.12, -0.02).paint(shade)
        scale.turn(-128 - i * 26).at(r * math.sin(t), h, r * 0.8 * math.cos(t))
    # The head: broad, on its own tail, an eye shut, a mouth that is nearly a smile.
    with m.group() as head:
        m.loft([
            [(-0.9, 0, -1.0), (0.9, 0, -1.0), (0.86, 1.6, -1.0), (-0.86, 1.6, -1.0)],
            [(-0.94, 0, 0.1), (0.94, 0, 0.1), (0.76, 1.56, 0.1), (-0.76, 1.56, 0.1)],
            [(-0.62, 0.1, 1.0), (0.62, 0.1, 1.0), (0.44, 0.94, 1.0), (-0.44, 0.94, 1.0)],
        ]).paint(body_)
        m.box(1.2, 0.07, 0.1).at(0, 0.42, 0.98).paint("deepInk")
        for side in (-1, 1):
            m.box(0.07, 0.07, 0.8).at(side * 0.8, 0.44, 0.6).turn(0).paint("deepInk")
            m.box(0.1, 0.3, 0.42).at(side * 0.84, 0.9, 0.2).paint(pale)
            m.box(0.12, 0.07, 0.46).at(side * 0.86, 0.94, 0.2).paint("deepInk")
            m.box(0.1, 0.9, 0.12).at(side * 0.92, 0.3, -0.5).paint(shade)
            m.box(0.1, 0.7, 0.12).at(side * 0.93, 0.36, -0.75).paint(shade)
    head.turn(58).at(0.7, 0, 1.0)
    # The tail comes round before it, a fan of three stones.
    for k in (-1, 0, 1):
        with m.group() as ray:
            m.box(0.42, 0.24, 1.1).at(0, 0, 0.5).paint(pale if k == 0 else shade)
        ray.turn(-52 + k * 26).at(1.0, 0.02, 1.9)
    # What has not been cut away yet, and moss where the light gets to it.
    m.box(1.7, 1.1, 1.3).at(-1.5, 0, -1.3).paint("ivoryShade")
    m.box(1.2, 0.7, 0.9).turn(8).at(-1.6, 1.1, -1.25).paint("ivoryDark")
    m.land([(-0.8, -1.4), (0.4, -1.3), (0.2, -0.5), (-0.7, -0.6)], 2.34, 2.1, 0.1).paint("mossBlue")
    m.stands(4.4, 3.8, 0, 0.1)


@model("quarry-chisels", GROUP)
def quarry_chisels(m, v):
    """Eleven hammers and chisels, put down in a row, very quietly."""
    for i in range(6):
        with m.group() as tool:
            m.box(0.07, 0.07, 0.6).paint("plankDark")
            m.box(0.32 if i % 2 else 0.1, 0.13, 0.15).at(0, 0, 0.3).paint("verdigris" if i % 2 else "iron")
        tool.turn((i * 7) % 11 - 5).at(-0.75 + i * 0.3, 0, 0)
    m.stands()


@model("quarry-tin", GROUP)
def quarry_tin(m, v):
    """A sandwich tin with a dent and a handle."""
    m.box(0.46, 0.2, 0.32).paint("paintBlue")
    m.box(0.5, 0.06, 0.36).at(0, 0.18, 0).paint("paintWhite")
    m.box(0.2, 0.06, 0.05).at(0, 0.24, 0).paint("brass")


@model("quarry-cards", GROUP)
def quarry_cards(m, v):
    """A rack of time cards, eleven, all of them in."""
    m.box(0.8, 0.9, 0.12).tilt(x=-12).at(0, 0, 0).paint("wreckDeckDark")
    for i in range(3):
        for k in range(4):
            if i * 4 + k < 11:
                m.box(0.14, 0.2, 0.03).tilt(x=-12).at(-0.27 + k * 0.18, 0.62 - i * 0.26, 0.2 - (0.62 - i * 0.26) * 0.21 - 0.1).paint("paintWhite")


# --- The Snap House ----------------------------------------------------------------

INSIDE = "inside-snap-house"
_room = Room("snapHouse.json", "snap-house", INSIDE)
_room.floor(boards(("wreckDeckDark", "weedGrey", "wreckDeckDark", "wreckHullTop"), 0.46), stub="fenStoneWet", under="wreckTar", rim="fenStone")
_room.walls(studs("fenStone", "wreckHull", "fenStoneTop", 1.7))


@model("snap-bench", INSIDE)
def snap_bench(m, v):
    """A bench worn in eleven places, along a wall."""
    m.box(3.6, 0.1, 0.5).at(0, 0.42, 0).paint("plank")
    for x in (-1.6, 0, 1.6):
        m.box(0.12, 0.42, 0.42).at(x, 0, 0).paint("plankDark")
    for i in range(8):
        m.box(0.3, 0.02, 0.34).at(-1.55 + i * 0.44, 0.52, 0).paint("woodPale")


@model("snap-table", INSIDE)
def snap_table(m, v):
    """The table: eleven rings from eleven mugs."""
    m.box(2.6, 0.1, 0.9).at(0, 0.7, 0).paint("woodPale")
    for x in (-1.1, 1.1):
        m.box(0.14, 0.7, 0.7).at(x, 0, 0).paint("plankDark")
    for i in range(6):
        m.cylinder(0.09, 0.01, 7).at(-1.0 + i * 0.4, 0.8, 0.2 if i % 2 else -0.16).paint("bootLeather")


@model("snap-ladder", INSIDE)
def snap_ladder(m, v):
    """An iron ladder up through the roof, and daylight, or whatever there is, on its top rungs."""
    for x in (-0.3, 0.3):
        m.box(0.09, 3.0, 0.09).at(x, 0, 0).paint("iron")
    for i in range(8):
        m.box(0.6, 0.07, 0.07).at(0, 0.3 + i * 0.36, 0).paint("moonWhite" if i > 5 else "verdigris")
    m.box(1.1, 0.12, 0.5).at(0, 2.95, 0).paint("iron")


@model("snap-pegs", INSIDE, sits="wall")
def snap_pegs(m, v):
    """Pegs for eleven coats, and one coat."""
    m.box(3.0, 0.16, 0.08).at(0, 1.6, 0.04).paint("plankDark")
    for i in range(9):
        m.box(0.06, 0.06, 0.2).at(-1.3 + i * 0.325, 1.62, 0.12).paint("brass")
    m.box(0.5, 0.9, 0.16).at(0.65, 0.76, 0.16).paint("clothMustard")
    for side in (-1, 1):
        m.box(0.14, 0.7, 0.13).at(0.65 + side * 0.3, 0.86, 0.15).paint("clothMustard")


@model("snap-mat", INSIDE)
def snap_mat(m, v):
    """A wet mat before the door, and the wet."""
    m.box(1.3, 0.04, 0.8).paint("weedDark")
    m.box(1.0, 0.05, 0.54).paint("weedGrey")
    m.stands()


# --- Its people, and what the forewoman gives -------------------------------------


@townsperson("grist")
def grist(m, v):
    """Gudrun Grist: broad, a mustard coat, high boots of two different pairs, the day book under her arm."""
    legs(m, "clothNavy", "bootLeather", leg=0.21)
    m.box(0.22, 0.3, 0.24).at(-0.135, 0.06, 0.01).paint("paintRed")
    m.box(0.22, 0.3, 0.24).at(0.135, 0.06, 0.01).paint("clothTeal")
    body(m, "clothMustard", width=0.58, depth=0.36, belt="bootLeather")
    m.box(0.62, 0.24, 0.4).at(0, 0.5, 0).paint("clothMustard")
    for y in (0.84, 1.0, 1.14):
        m.box(0.06, 0.06, 0.03).at(0.05, y, 0.185).paint("brass")
    m.box(0.36, 0.12, 0.34).at(0, 1.18, 0.02).paint("canvas")
    hand = arm(m, -1, "clothMustard", "skinDark", width=0.58, forward=20, bend=70)
    with hand:
        m.box(0.08, 0.42, 0.34).at(0.06, -0.3, 0.06).paint("paintRed")
        m.box(0.06, 0.38, 0.32).at(0.07, -0.28, 0.08).paint("paintWhite")
    hand = arm(m, 1, "clothMustard", "skinDark", width=0.58, forward=12, bend=30)
    with hand:
        m.box(0.05, 0.05, 0.34).at(0, -0.32, 0.12).paint("woodPale")


@head_of("grist")
def grist_head(m, v):
    skull(m, "skinDark")
    eyes(m, height=0.09)
    hair_cap(m, "hairGrey", height=0.12, back=0.34)
    m.lathe([(0.36, 0), (0.34, 0.05), (0.27, 0.07), (0.25, 0.2), (0.12, 0.28), (0, 0.29)], 10).at(0, 0.44, 0).paint("clothMustard")
    m.box(0.09, 0.05, 0.56).at(0, 0.66, 0).paint("paintRed")
    m.box(0.16, 0.05, 0.03).at(0, 0.1, FRONT).paint("skinMid")
    m.box(0.04, 0.04, 0.26).at(0.25, 0.27, 0.1).paint("paintRed")


@townsperson("wilkin")
def wilkin(m, v):
    """Old Wilkin: thin, braces over a striped shirt, sleeves rolled, both hands out for a handle."""
    legs(m, "clothGrey", "bootLeatherDark", leg=0.17)
    body(m, "paintWhite", width=0.46, depth=0.28, belt="bootLeatherDark")
    for y in (0.84, 0.98, 1.12):
        m.box(0.47, 0.05, 0.29).at(0, y, 0).paint("paintBlue")
    for x in (-0.13, 0.13):
        m.box(0.06, 0.6, 0.02).at(x, 0.66, 0.15).paint("paintRed")
        m.box(0.06, 0.6, 0.02).at(x, 0.66, -0.15).paint("paintRed")
    for side in (-1, 1):
        arm(m, side, "paintWhite", "skinLight", width=0.46, thick=0.13, forward=46, bend=34)


@head_of("wilkin")
def wilkin_head(m, v):
    skull(m, "skinLight")
    eyes(m, y=0.29, height=0.07)
    m.box(HEAD + 0.03, 0.14, 0.2).at(0, 0.18, -0.13).paint("hairGrey")
    beard(m, "hairGrey", 0.12)
    m.box(0.34, 0.09, 0.07).at(0, 0.12, FRONT + 0.02).paint("hairGrey")
    m.box(0.1, 0.1, 0.1).at(0, 0.19, FRONT + 0.03).paint("blush")
    # A flat cap, pulled down by the wind over thirty years.
    m.box(0.5, 0.1, 0.5).at(0, 0.45, 0.01).paint("clothTeal")
    m.box(0.4, 0.04, 0.16).at(0, 0.44, 0.3).paint("clothTeal")


@bobber("finger-gauge")
def finger_gauge(m, v):
    """A peg with a white head and red marks, one to a finger."""
    m.cylinder(0.06, 0.42, 6).at(0, -0.24, 0).paint("woodPale")
    for y in (-0.2, -0.1, 0.0):
        m.cylinder(0.068, 0.035, 6).at(0, y, 0).paint("paintRed")
    m.cylinder(0.12, 0.1, 8).at(0, 0.06, 0).paint("paintWhite")
    m.cylinder(0.05, 0.1, 6, top=0.02).at(0, 0.16, 0).paint("brass")
