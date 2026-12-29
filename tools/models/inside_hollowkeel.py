"""
What lies within Hollowkeel (task 5.133): the Last Orders, the tavern in the stern of
the Compromise, with her crew in it; and the crow's nest on her foremast, with the
whole island drawn small below. Outlines are in
packages/content/src/insides/hollowkeelInsides.json, and what stands where in
hollowkeelInsides.ts beside it. The small island is read from the outlines of the large
one (packages/content/src/places/hollowkeel.json).
"""

import json
import math
import os

from insides import DATA, Room, THICK, boards, model
from kit import grow
from kit_growth import limb
from place_hollowkeel_folk import BONE, SHADE, bare_skull
from townsfolk import FRONT, HIP, arm

GROUP = "inside-hollowkeel"
FILE = "hollowkeelInsides.json"
#: The top of a stool of the kit.
STOOL = 0.52


def here(name, variants=1, sits="ground"):
    return model(name, GROUP, variants=variants, sits=sits)


# --- The Last Orders ---------------------------------------------------------------------

orders = Room(FILE, "last-orders", GROUP)
orders.floor(boards(("stormPlankPale", "wreckHull", "stormPlankPale", "fenWood"), 0.46), stub="bogWood", under="wreckTar")


def hull(m, long, high, edge):
    """Her own side from within: planks, a rib every few steps, and a verdigris rail where the wall is cut."""
    wide = long + THICK * 0.8
    m.box(wide, high, THICK).at(0, 0, -THICK / 2).paint("stormPlankDark")
    for i, y in enumerate((0.62, 1.3, 1.98, 2.66)):
        m.box(long, 0.05, 0.05).at(0, y, 0.015).paint("bogWood")
    m.box(long, 0.42, 0.1).at(0, 0, 0.05).paint("wreckHull")
    ribs = max(1, round(long / 2.3))
    for i in range(ribs):
        x = (i + 0.5) * long / ribs - long / 2
        m.box(0.24, high, 0.2).at(x, 0, 0.1).paint("wreckHull")
    m.box(wide, 0.12, THICK + 0.08).at(0, high, -THICK / 2).paint("verdigris")


orders.walls(hull)


def green_lamp(m, x, y, z, size=0.3):
    m.box(size, size * 1.3, size).at(x, y, z).paint("reedGlow").use("lamp")
    m.pyramid(size * 1.5, size * 0.6, size * 1.5).at(x, y + size * 1.3, z).paint("iron")
    m.box(size * 1.2, size * 0.18, size * 1.2).at(x, y - size * 0.18, z).paint("iron")
    m.light(x, y + size * 0.6, z)


def mug(m, x, y, z, colour="wreckHullTop"):
    m.lathe([(0.08, 0), (0.09, 0.18)], 7).at(x, y, z).paint(colour)
    m.box(0.03, 0.1, 0.09).at(x + 0.1, y + 0.03, z).paint(colour)


@here("orders-bar")
def orders_bar(m, v):
    """
    One bar and a rope down the middle of it. To port it has been wiped every evening for
    ninety years; to starboard nobody would dream of it.
    """
    for side, front, top in ((-1, "canvasRed", "stormPlankPale"), (1, "clothGreen", "wreckHull")):
        m.box(2.9, 1.0, 0.62).at(side * 1.52, 0, 0).paint("bogWood")
        for i in range(4):
            m.box(0.56, 0.7, 0.06).at(side * (0.5 + i * 0.7), 0.14, 0.33).paint(front)
        m.box(3.02, 0.12, 0.86).at(side * 1.55, 1.0, 0.02).paint(top)
    m.box(5.9, 0.06, 0.06).at(0, 0.2, 0.5).paint("brass")
    # The rope, over the bar and down both sides of it, with a knot that neither will undo.
    limb(m, [(0, 0.0, 0.52, 0.05), (0, 1.16, 0.47, 0.05), (0, 1.17, -0.42, 0.05)], "rope", 5)
    m.ball(0.1).at(0, 1.1, 0.46).paint("rope")
    # To port: mugs in a row, by size.
    for i in range(4):
        mug(m, -2.6 + i * 0.34, 1.12, 0.08)
    m.box(0.36, 0.03, 0.24).at(-0.9, 1.12, 0.1).paint("fenStoneTop")
    # To starboard: what there is, where it was let go of.
    mug(m, 0.7, 1.12, 0.2)
    with m.group() as lying:
        mug(m, 0, 0, 0)
    lying.tilt(z=90).at(1.5, 1.21, 0.12)
    m.lathe([(0.09, 0), (0.1, 0.2), (0.04, 0.3), (0.04, 0.4)], 7).at(2.2, 1.12, -0.04).paint("glassGreen")
    m.box(0.5, 0.02, 0.3).at(1.86, 1.12, 0.14).turn(20).paint("reedStem")
    green_lamp(m, -3.0 + 0.24, 1.14, -0.16, 0.22)
    m.stands(6.1, 0.9)


@here("orders-shelves", sits="wall")
def orders_shelves(m, v):
    """Behind the bar: her bottles, those to port with their labels to the front."""
    for y in (1.35, 1.95):
        m.box(5.4, 0.07, 0.3).at(0, y, 0.16).paint("stormPlankPale")
    colours = ("glassGreen", "canvasRed", "brass", "poolMint", "clothNavy", "glassPale")
    for y in (1.42, 2.02):
        for i in range(7):
            m.lathe([(0.08, 0), (0.08, 0.2), (0.035, 0.27), (0.035, 0.36)], 6).at(-2.5 + i * 0.34, y, 0.16).paint(colours[i % 6])
            m.box(0.1, 0.09, 0.02).at(-2.5 + i * 0.34, y + 0.06, 0.245).paint("ivoryLight")
        for i, x in enumerate((0.4, 0.62, 1.2, 1.7, 1.82, 2.4)):
            if (i + int(y * 10)) % 4 == 0:
                continue
            m.lathe([(0.08, 0), (0.08, 0.2), (0.035, 0.27), (0.035, 0.36)], 6).at(x, y, 0.13 + 0.06 * (i % 2)).paint(colours[(i * 5) % 6])
    m.box(0.08, 1.3, 0.34).at(0, 1.2, 0.17).paint("rope")


@here("orders-slate", sits="wall")
def orders_slate(m, v):
    """The slate: a crew of thirteen, and a stroke for each round they have owed since."""
    m.box(1.3, 1.1, 0.08).at(0, 1.0, 0.04).paint("bogWood")
    m.box(1.14, 0.94, 0.05).at(0, 1.08, 0.075).paint("stormSlateDark")
    for i in range(6):
        for s in (-1, 1):
            m.box(0.16, 0.035, 0.02).at(s * 0.28 - 0.18, 1.86 - i * 0.12, 0.105).paint("ivoryLight")
            m.box(0.05 + 0.05 * ((i * 3 + s) % 4), 0.035, 0.02).at(s * 0.28 + 0.08, 1.86 - i * 0.12, 0.105).paint("fenStoneTop")
    m.box(0.2, 0.04, 0.02).at(0, 1.13, 0.105).paint("reedGlow")


@here("orders-stern-windows", sits="wall")
def orders_stern_windows(m, v):
    """The great cabin's windows, more than any ship needs, with the green of her own lanterns in them."""
    m.box(5.0, 0.16, 0.3).at(0, 0.86, 0.12).paint("wreckHullTop")
    m.box(5.0, 0.18, 0.2).at(0, 2.84, 0.08).paint("verdigris")
    for i in range(5):
        x = (i - 2) * 0.98
        m.box(0.8, 1.74, 0.06).at(x, 1.04, 0.03).paint("reedGlow").use("window")
        m.box(0.06, 1.74, 0.05).at(x, 1.04, 0.07).paint("bogWood")
        for y in (1.6, 2.18):
            m.box(0.8, 0.06, 0.05).at(x, y, 0.07).paint("bogWood")
    for i in range(6):
        m.box(0.16, 1.9, 0.14).at((i - 2.5) * 0.98, 0.98, 0.06).paint("wreckHull")
    # A pane is out, and a gull has had the use of it.
    m.box(0.36, 0.5, 0.03).at(-1.76, 1.08, 0.065).paint("eye")


@here("orders-stove")
def orders_stove(m, v):
    """The ship's stove. Nobody has fed it since, and it has not gone out."""
    m.box(1.4, 0.16, 1.0).at(0, 0, 0).paint("stormSlate")
    m.box(1.0, 0.9, 0.7).at(0, 0.16, -0.04).paint("iron")
    m.box(0.62, 0.44, 0.05).at(0, 0.3, 0.32).paint("reedGlow").use("flame")
    for x in (-0.18, 0.0, 0.18):
        m.box(0.05, 0.48, 0.05).at(x, 0.28, 0.35).paint("wreckTar")
    m.box(1.14, 0.08, 0.84).at(0, 1.06, -0.04).paint("stormSlateDark")
    m.cylinder(0.13, 2.1, 8).at(-0.24, 1.12, -0.2).paint("iron")
    m.lathe([(0.24, 0), (0.28, 0.16), (0.26, 0.26)], 9).at(0.2, 1.14, 0.04).paint("brass")
    m.cylinder(0.22, 0.02, 9).at(0.2, 1.38, 0.04).paint("reedStem")
    m.light(0, 0.6, 0.44)


@here("orders-table-for-two")
def orders_table_for_two(m, v):
    """Two chairs, one cloth, a candle, and nobody. The dust is wiped round the plates."""
    m.box(1.0, 0.07, 1.3).at(0, 0.7, 0).paint("ivoryLight")
    m.box(1.02, 0.2, 1.32).at(0, 0.54, 0).paint("fenStoneTop")
    for x in (-0.38, 0.38):
        for z in (-0.5, 0.5):
            m.box(0.08, 0.6, 0.08).at(x, 0, z).paint("bogWood")
    for s, cloth in ((-1, "canvasRed"), (1, "clothGreen")):
        z = s * 0.98
        m.box(0.52, 0.08, 0.48).at(0, 0.44, z).paint(cloth)
        m.box(0.52, 0.72, 0.08).at(0, 0.48, z + s * 0.23).paint("wreckHull")
        for x in (-0.2, 0.2):
            for dz in (-0.18, 0.18):
                m.box(0.07, 0.44, 0.07).at(x, 0, z + dz).paint("wreckHull")
        m.cylinder(0.17, 0.02, 9).at(0, 0.77, s * 0.38).paint("ivoryShade")
        m.box(0.03, 0.02, 0.2).at(0.26, 0.77, s * 0.38).paint("brass")
    m.lathe([(0.12, 0), (0.05, 0.06), (0.05, 0.14)], 7).at(0, 0.77, 0).paint("brass")
    m.cylinder(0.045, 0.26, 6).at(0, 0.9, 0).paint("ivoryLight")
    m.pyramid(0.08, 0.16, 0.08).at(0, 1.16, 0).paint("reedGlow").use("flame")
    m.light(0, 1.2, 0)
    m.stands(1.0, 2.4)


@here("orders-cask-table", 2)
def orders_cask_table(m, v):
    m.lathe([(0.34, 0), (0.44, 0.22), (0.44, 0.46), (0.36, 0.68)], 9).paint("wreckHull")
    for y in (0.12, 0.52):
        m.cylinder(0.45, 0.06, 9).at(0, y, 0).paint("iron")
    m.cylinder(0.66, 0.07, 10).at(0, 0.68, 0).paint("stormPlankPale")
    if v == 0:
        # A game of dice that both have been winning.
        for x, z, t in ((-0.1, 0.12, 10), (0.08, 0.04, 40)):
            m.box(0.09, 0.09, 0.09).turn(t).at(x, 0.75, z).paint("ivoryLight")
        mug(m, 0.32, 0.75, -0.2)
        mug(m, -0.34, 0.75, -0.16)
    else:
        m.cylinder(0.2, 0.02, 9).at(0.04, 0.75, 0.04).paint("ivoryShade")
        m.box(0.24, 0.05, 0.1).at(0.04, 0.77, 0.04).turn(30).paint("fishSilver")
        mug(m, -0.32, 0.75, 0.2)
        m.pyramid(0.07, 0.14, 0.07).at(-0.1, 0.86, -0.34).paint("reedGlow").use("flame")
        m.cylinder(0.05, 0.12, 6).at(-0.1, 0.75, -0.34).paint("ivoryLight")
        m.light(-0.1, 0.95, -0.34)


GUESTS = (("canvasBlue", "ivoryLight", "bandana"), ("clothMustard", "bogWood", "tricorn"), ("thatchWet", "canvasRed", "none"))


@here("orders-guest", 3)
def orders_guest(m, v):
    """One of the crew, on a stool, bones and jersey: they have paid for nothing, and are very little trouble."""
    coat, stripe, wears = GUESTS[v]
    m.cylinder(0.24, 0.08, 8).at(0, STOOL - 0.08, 0).paint("stormPlankPale")
    for x in (-0.14, 0.14):
        for z in (-0.14, 0.14):
            m.box(0.06, STOOL - 0.06, 0.06).at(x, 0, z).paint("bogWood")
    for x in (-0.12, 0.12):
        m.box(0.16, 0.15, 0.42).at(x, STOOL, 0.16).paint("clothNavy")
        m.box(0.09, STOOL, 0.09).at(x, 0.04, 0.36).paint(BONE)
        m.box(0.12, 0.08, 0.26).at(x, 0, 0.42).paint(SHADE)
    with m.group() as top:
        m.box(0.46, 0.56, 0.28).at(0, HIP, 0).paint(coat)
        for y in (0.12, 0.3):
            m.box(0.47, 0.07, 0.29).at(0, HIP + y, 0).paint(stripe)
        hand = arm(m, 1, coat, BONE, width=0.46, forward=40, bend=66, upper=0.26, lower=0.26)
        with hand, m.group() as held:
            mug(m, 0, 0, 0)
        held.at(0, -0.28, 0.04).tilt(x=100)
        arm(m, -1, coat, BONE, width=0.46, forward=50, bend=50, upper=0.26, lower=0.26)
        with m.group() as head:
            bare_skull(m)
            if wears == "bandana":
                m.box(0.48, 0.16, 0.46).at(0, 0.38, 0).paint("canvasRed")
            elif wears == "tricorn":
                m.box(0.7, 0.07, 0.6).at(0, 0.46, 0).paint("wreckTar")
                m.box(0.36, 0.18, 0.34).at(0, 0.5, 0).paint("wreckTar")
        head.at(0, HIP + 0.58, 0)
    top.at(0, STOOL - HIP + 0.1, 0)


@here("orders-mat")
def orders_mat(m, v):
    """By the door: a hatch cover, and the grey light of outdoors on the boards before it."""
    m.box(1.7, 0.02, 0.6).at(0, 0, 0.4).paint("fenStoneTop")
    m.box(1.5, 0.05, 0.7).paint("bogWood")
    for i in range(4):
        m.box(0.24, 0.06, 0.56).at(-0.51 + i * 0.34, 0, 0).paint("rope")


# --- The crow's nest ----------------------------------------------------------------------

nest = Room(FILE, "crows-nest", GROUP)
nest.floor(boards(("stormPlankPale", "fenWood", "stormPlankPale"), 0.42), stub="bogWood", under="bogWood")


@here("nest-rail", sits="free")
def nest_rail(m, v):
    """What one leans on: staves, as of a cask, and a rail of rope and verdigris."""
    ring = [tuple(p) for p in nest.shape["shell"]]
    for (ax, az), (bx, bz) in zip(ring, ring[1:] + ring[:1]):
        long = math.hypot(bx - ax, bz - az)
        turn = math.degrees(math.atan2(bx - ax, bz - az)) + 90
        with m.group() as side:
            m.box(long + 0.1, 0.14, 0.16).at(0, 0.98, 0).paint("verdigris")
            m.box(long + 0.06, 0.1, 0.1).at(0, 0.46, 0).paint("rope")
            for i in range(3):
                m.box(0.16, 1.0, 0.1).at((i - 1) * long / 3, 0, 0).paint("bogWood")
        side.turn(turn).at((ax + bx) / 2 * 1.03, 0, (az + bz) / 2 * 1.03)
    # A lantern hung out over the edge, as green as all of hers.
    limb(m, [(2.0, 1.0, -2.0, 0.05), (2.7, 1.7, -2.7, 0.05)], "iron", 4)
    green_lamp(m, 2.7, 1.2, -2.7, 0.3)


@here("nest-mast")
def nest_mast(m, v):
    """The mast goes on up through it, as far as it goes, and a rag of her flag with it."""
    m.lathe([(0.4, 0), (0.36, 1.6), (0.3, 2.6)], 9).paint("stormPlank")
    for y in (0.3, 1.5):
        m.cylinder(0.42, 0.14, 9).at(0, y, 0).paint("iron")
    m.cone(0.3, 0.7, 7).at(0.04, 2.6, 0).paint("stormPlankPale")
    m.loft([[(0.3, 2.5, 0), (0.3, 1.9, 0), (0.3, 1.9, 0.04), (0.3, 2.5, 0.04)], [(1.0, 2.6, 0.16), (1.0, 2.1, 0.2), (1.0, 2.1, 0.24), (1.0, 2.6, 0.2)], [(1.6, 2.4, 0.02), (1.4, 2.2, 0.02), (1.4, 2.2, 0.06), (1.6, 2.4, 0.06)]]).paint("wreckTar")
    # Tally marks: he has kept count of the days.
    for i in range(5):
        m.box(0.03, 0.2, 0.03).at(-0.16 + i * 0.07, 0.9, 0.38).paint("ivoryLight")


@here("nest-hatch")
def nest_hatch(m, v):
    m.box(1.0, 0.03, 1.0).at(0, 0, 0).paint("voidBlack")
    for s in (-1, 1):
        m.box(1.1, 0.07, 0.1).at(0, 0, s * 0.5).paint("verdigris")
        m.box(0.1, 0.07, 1.1).at(s * 0.5, 0, 0).paint("verdigris")
        m.box(0.07, 0.8, 0.07).at(s * 0.26, 0, -0.34).paint("rope")
    for y in (0.25, 0.55):
        m.box(0.52, 0.06, 0.06).at(0, y, -0.34).paint("rope")


@here("nest-glass")
def nest_glass(m, v):
    """The ship's own glass, lashed to a post. It is pointed at the candle, and has been for a long time."""
    m.box(0.12, 1.1, 0.12).paint("bogWood")
    m.box(0.18, 0.1, 0.18).at(0, 1.0, 0).paint("rope")
    with m.group() as glass:
        m.cylinder(0.08, 0.5, 9).at(0, -0.4, 0).paint("brass")
        m.cylinder(0.12, 0.5, 9).at(0, 0.06, 0).paint("clothGreen")
        m.cylinder(0.15, 0.12, 9).at(0, 0.54, 0).paint("brass")
    glass.tilt(x=76).at(0, 1.2, 0)


# The island below, one to seven, round the foot of the mast.
SMALL = 1 / 7
MAST = (26, -13.5)


def small(x, z):
    return (x - MAST[0]) * SMALL, (z - MAST[1]) * SMALL


def _shape():
    with open(os.path.join(DATA, "..", "places", "hollowkeel.json"), encoding="utf-8") as source:
        return json.load(source)


def _pieces(kind):
    """The outlines of one level of the ground, from every part of the island."""
    for part in _shape()["parts"].values():
        for outline in part.get(kind, {}).values():
            yield [small(*p) for p in outline]


@here("nest-shaft", sits="free")
def nest_shaft(m, v):
    """The mast going down under one's feet, very thin where it stands."""
    foot, high = 0.3, 9.9
    rings = [(0.12, 0.0), (0.2, 0.3), (0.42, 0.62), (0.8, 0.84), (1.7, 1.0)]
    for i, ((r, a), (r2, b)) in enumerate(zip(rings, rings[1:])):
        m.lathe([(r, foot + a * (high - foot)), (r2, foot + b * (high - foot))], 9).paint("stormPlank" if i % 2 else "bogWood")
    # Her yard, and what is left of a sail on it.
    m.box(5.0, 0.16, 0.2).at(0, 6.6, 0.7).tilt(z=4).paint("bogWood")
    for x, wide, long in ((-1.6, 1.2, 1.7), (0.0, 1.3, 2.3), (1.6, 1.1, 1.2)):
        m.box(wide, long, 0.05).at(x, 6.6 - long, 0.74).paint("fenStoneTop")


@here("little-keel-sea", sits="free")
def little_keel_sea(m, v):
    m.cylinder(58, 0.02, 24).at(0, -0.16, 0).paint("deepWater")
    for outline in _pieces("sand"):
        m.land(grow(outline, 0.55), -0.08, -0.15).paint("stormShallow")
    rng = m.rng
    for i in range(46):
        a, r = rng.uniform(0, math.tau), 19 + 28 * math.sqrt(rng.random())
        m.box(rng.uniform(0.4, 1.1), 0.02, 0.07).at(-3.7 + math.sin(a) * r, -0.13, 1.9 + math.cos(a) * r).turn(45 + rng.uniform(-14, 14)).paint("stormFoam" if i % 4 == 0 else "stormSea")


@here("little-keel-land", sits="free")
def little_keel_land(m, v):
    """The whole of it: the horns of the cove."""
    for outline in _pieces("sand"):
        m.land(outline, 0.06, -0.12).paint("shoreDry")
    for outline in _pieces("lawn"):
        m.land(outline, 0.12, 0.02).paint("stormMoss")


@here("little-keel-road", sits="free")
def little_keel_road(m, v):
    """The hill, the puddle, the road round and the paths that leave it."""
    shape = _shape()
    m.land([small(*p) for p in shape["hill"]], 0.5, 0.05, 0.12).paint("ruinMossTop")
    m.land([small(*p) for p in shape["puddle"]], 0.15, 0.05).paint("stormShallow")
    for way in shape["ways"].values():
        for a, b in zip(way, way[1:]):
            (ax, az), (bx, bz) = small(*a), small(*b)
            m.box(0.2, 0.03, math.hypot(bx - ax, bz - az) + 0.1).turn(math.degrees(math.atan2(bx - ax, bz - az))).at((ax + bx) / 2, 0.11, (az + bz) / 2).paint("shoreDry")


@here("little-keel-ship", sits="free")
def little_keel_ship(m, v):
    """The Compromise, in two pieces that do not speak."""
    for ends, colour in (((-45, -41, -28, -8), "bogWood"), ((8, 28, 41, 47), "stormPlankDark")):
        rings = []
        for x in ends:
            wide = {-45: 4.6, 41: 4.1, 47: 0.4}.get(x, 6.9)
            for_ = [small(x, -12 - wide), small(x, -12 + wide)]
            (sx, za), (_, zb) = for_
            rings.append([(sx, 0, za * 0.94), (sx, 0, zb * 0.94), (sx, 0.9 if zb < 0.3 else 0.5, zb), (sx, 1.1, za)])
        m.loft(rings).paint(colour)
    for x0, x1, y, high, wide, colour in ((-45, -32, 1.1, 0.5, 11, "wreckHull"), (-46, -38, 1.6, 0.4, 9.6, "bogWood"), (35, 44, 1.1, 0.36, 7, "wreckHull")):
        sx, sz = small((x0 + x1) / 2, -12)
        m.box((x1 - x0) * SMALL, high, wide * SMALL).at(sx, y, sz).paint(colour)
        m.box((x1 - x0) * SMALL + 0.1, 0.07, wide * SMALL + 0.1).at(sx, y + high, sz).paint("verdigris")
    for x in (-43, -39.4, -35.8):
        sx, sz = small(x, -6.6)
        m.box(0.24, 0.24, 0.05).at(sx, 1.22, sz + 0.04).paint("reedGlow").use("window")
    (ax, az), (bx, bz) = small(-10, -9), small(9, -9)
    m.box(bx - ax, 0.1, 0.14).at((ax + bx) / 2, 0.02, az).paint("stormPlankPale")
    sx, sz = small(-12, 4)
    m.box(0.3, 0.36, 0.08).at(sx, 0.08, sz).paint("brass")


@here("little-keel-row", sits="free")
def little_keel_row(m, v):
    """Flotsam Row with its landing, the graves, and Drizzle End under its cloud."""
    for x, z, turn, colour in ((-73.4, 38.6, 62, "canvasBlue"), (-59, 53.4, 28, "bogWood"), (-73.6, 55, 70, "wreckHull"), (-67, 71.4, 110, "bogWood")):
        sx, sz = small(x, z)
        with m.group() as house:
            m.box(0.86, 0.3, 0.54).paint("fenWood")
            m.prism(1.1, 0.34, 0.64).at(0, 0.3, 0).paint(colour)
            m.box(0.14, 0.14, 0.03).at(0.2, 0.08, 0.28).paint("reedGlow").use("window")
        house.turn(turn).at(sx, 0.1, sz)
    for x, z, wide, deep in ((-32, 66, 11, 3), (50, 88.6, 3, 9), (-99.4, 18, 9, 3), (60, -79.6, 3, 9)):
        sx, sz = small(x, z)
        m.box(wide * SMALL, 0.05, deep * SMALL).at(sx, 0.0, sz).paint("stormPlankPale")
    for x, z in ((-52, -48), (-48.4, -42.6), (-52.6, -54.4), (-37.6, -53), (-34.4, -47.6), (-31, -42.8), (-39, -61.6), (-29.2, -52), (-56.4, -61.4), (-58.4, -51)):
        sx, sz = small(x, z)
        m.box(0.16, 0.22, 0.07).at(sx, 0.48, sz).paint("fenStoneTop")
    sx, sz = small(-47, -63)
    m.pyramid(0.5, 1.0, 0.4).at(sx, 0.48, sz).paint("bogWood")
    sx, sz = small(-74, 2)
    for dx, dz, r in ((0, 0, 0.8), (0.8, 0.2, 0.55), (-0.7, -0.1, 0.6)):
        m.ball(r).scale(1.2, 0.6, 1).at(sx + dx, 1.9, sz + dz).paint("cloudShade")
    for dx, dz in ((-0.6, 0.1), (0.1, 0.3), (0.7, -0.1), (0.3, -0.4)):
        m.box(0.03, 0.8, 0.03).at(sx + dx, 1.1, sz + dz).paint("fishBlue")


@here("little-keel-rest", sits="free")
def little_keel_rest(m, v):
    """The Snuffed Light, the diggers' holes, the door on the bar, and every green lantern."""
    sx, sz = small(60, -64)
    m.lathe([(0.42, 0), (0.34, 0.12)], 9).at(sx, -0.1, sz).paint("rock")
    m.lathe([(0.32, 0), (0.3, 0.8), (0.36, 0.86), (0.2, 0.92)], 9).at(sx, 0.0, sz).paint("ivoryLight")
    m.cylinder(0.03, 0.14, 5).at(sx, 0.92, sz).paint("voidBlack")
    for x, z in ((71, 9.6), (93.6, -2.6), (58.4, 17.4), (84, 11), (75, 18.4)):
        sx, sz = small(x, z)
        m.cylinder(0.2, 0.02, 7).at(sx, 0.06, sz).paint("riverTeaDeep")
        m.box(0.12, 0.1, 0.09).at(sx + 0.2, 0.07, sz).paint("brass")
    sx, sz = small(48.4, 74.2)
    m.box(0.16, 0.36, 0.06).at(sx, 0.07, sz).paint("canvasBlue")
    lamps = ((-29.4, 11), (-14.6, 9.4), (14, 9.6), (30.4, 4.4), (46, 11), (-39.6, -40), (-30.6, -58), (-31.6, -25.4), (-12, -37),
             (56.4, -42), (34, -37), (77.6, -31), (-53.2, 33.6), (-63.6, 45), (-60.4, 63.2), (-43.4, 71.4), (71, 60), (25, 77.4), (78.6, -12.6), (64, 13.6))
    for i, (x, z) in enumerate(lamps):
        sx, sz = small(x, z)
        y = 0.5 if 5 <= i <= 6 else 0.1
        m.box(0.05, 0.26, 0.05).at(sx, y, sz).paint("iron")
        m.box(0.14, 0.14, 0.14).at(sx, y + 0.26, sz).paint("reedGlow").use("lamp")
