"""
The kit of wrecks (task 5.65.2): ships in thirds, what stands on them and
what ties them together.

A ship is three pieces, each 8 m long, whose cut ends are all the same: set
them 8 m apart along z and they join. The bow points to +z. The origin is on
the sea's surface, the deck lies 2.4 m over it and is 6.6 m wide, so a ship
of three is 24 m long, or 32 m with two middles. A piece may be scaled, leaned
or sunk like any other, as long as the pieces of one ship get the same. The
numbers are in packages/content/src/maps/hulls.json, which `kitShip` in
kits.ts reads as well, to say where one can walk.

What is painted in the dyes, the band and the sails, changes with a ship's
colours; dyed `drowned` all of the wood is grey and green.
"""

import json
import math
import os

from kit import model
from kit_growth import blade, limb, polar

GROUP = "kit-wrecks"
with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "packages", "content", "src", "maps", "hulls.json"), encoding="utf-8") as _file:
    HULL = json.load(_file)
DECK, AFT, RAIL, BOARD = HULL["deck"], HULL["aft"], HULL["rail"], HULL["board"]
STERN, MID, BOW = (tuple(map(tuple, HULL[name])) for name in ("stern", "mid", "bow"))
GATE = HULL["gate"]


def rig(name, variants=1, sits="ground"):
    """What hangs at a height of its own, or on a hull, is in nobody's way."""

    def wrap(build):
        def made(m, v):
            build(m, v)
            if m.feet is None and sits in ("free", "wall"):
                m.stands()

        return model("rig-" + name, GROUP, variants=variants, sits=sits)(made)

    return wrap


def hull(name, variants=1):
    return model("hull-" + name, GROUP, variants=variants, sits="water")


# --- Hulls ------------------------------------------------------------------------


def side(w, y):
    """How far out the side of a hull is at a height, where its deck is `w` wide each way."""
    if y >= 0.5:
        return w + 0.12 * (1 - abs(y - 1.3) / 1.4)
    return w * (0.62 + 0.38 * max(0, (y + 1.6) / 2.1) ** 0.6)


def body(m, rings, top=DECK, dark="wreckTar", light="wreckHull"):
    """The hull itself, solid: tarred to a little over the water, bare above, with one paler plank along it."""
    band = lambda y0, y1: [[(-side(w, y0), y0, z), (-side(w, y1), y1, z), (side(w, y1), y1, z), (side(w, y0), y0, z)] for z, w, _ in rings]
    m.loft([[(-w * 0.55, b, z), (-side(w, 0.5), 0.5, z), (side(w, 0.5), 0.5, z), (w * 0.55, b, z)] for z, w, b in rings]).paint(dark)
    m.loft(band(0.5, top - 0.1)).paint(light)
    strip(m, rings, 1.05, 0.16, 0.05, "wreckHullTop")


def strip(m, rings, y, tall, out, paint, sides=(-1, 1), inner=None):
    """A band along a hull, or its rail: one closed bar on each side."""
    for s in sides:
        at = lambda w, yy, more: s * (side(w, yy) + more)
        m.loft([
            [(at(w, y, -0.1 if inner is None else inner), y, z), (at(w, y, out), y, z), (at(w, y + tall, out), y + tall, z), (at(w, y + tall, -0.1 if inner is None else inner), y + tall, z)]
            for z, w, _ in rings
        ]).paint(paint)


def hollow(m, *ends):
    """The dark inside of a hull, seen where a cut end is left open. The next piece covers it."""
    for z in ends:
        m.loft([[(-3.05, DECK - 0.3, z + d), (-3.2, 0.3, z + d), (-1.6, -0.9, z + d), (1.6, -0.9, z + d), (3.2, 0.3, z + d), (3.05, DECK - 0.3, z + d)] for d in (-0.02, 0.02)]).paint("wreckTar")
        m.box(6.1, 0.18, 0.07).at(0, 0.95, z).paint("wreckHullTop")


def planks(m, rings, y, paint="wreckDeck", dark="wreckDeckDark", lines=(-0.62, -0.2, 0.36, 0.78)):
    """A deck: one skin, and a few darker boards let into it."""
    m.loft([[(-(w - 0.1), y - 0.12, z), (w - 0.1, y - 0.12, z), (w - 0.1, y, z), (-(w - 0.1), y, z)] for z, w, _ in rings]).paint(paint)
    for k in lines:
        m.loft([[(x - 0.16, y - 0.05, z), (x + 0.16, y - 0.05, z), (x + 0.16, y + 0.012, z), (x - 0.16, y + 0.012, z)] for z, x in ((z, k * (w - 0.3)) for z, w, _ in rings)]).paint(dark)


def rails(m, rings, y=DECK, tall=RAIL, sides=(-1, 1), cap="wreckDeckDark"):
    """The boards round a deck, with a rail along them and the ship's own colour under it."""
    for s in sides:
        m.loft([[(s * (w - BOARD), y - 0.1, z), (s * w, y - 0.1, z), (s * w, y + tall, z), (s * (w - BOARD), y + tall, z)] for z, w, _ in rings]).paint("wreckHull")
        m.loft([[(s * (w - BOARD - 0.06), y + tall, z), (s * (w + 0.06), y + tall, z), (s * (w + 0.06), y + tall + 0.1, z), (s * (w - BOARD - 0.06), y + tall + 0.1, z)] for z, w, _ in rings]).paint(cap)


def between(rings, z0, z1):
    """The part of a hull from one spot along it to another."""
    def at(z):
        for (za, wa, ba), (zb, wb, bb) in zip(rings, rings[1:]):
            if za <= z <= zb:
                t = (z - za) / (zb - za)
                return (z, wa + (wb - wa) * t, ba + (bb - ba) * t)
        return rings[-1]
    return [at(z0)] + [r for r in rings if z0 < r[0] < z1] + [at(z1)]


def window(m, x, y, z, turn=0, wide=0.62, high=0.6):
    with m.group() as one:
        m.box(wide + 0.2, high + 0.2, 0.1).at(0, -0.1, 0).paint("wreckDeck")
        m.box(wide, high, 0.14).paint("window").use("window")
        m.box(0.07, high, 0.18).paint("wreckDeckDark")
    one.turn(turn).at(x, y, z)


def lamp(m, x, y, z, size=0.3):
    m.box(size, size * 1.3, size).at(x, y, z).paint("lantern").use("lamp")
    m.pyramid(size * 1.4, size * 0.6, size * 1.4).at(x, y + size * 1.3, z).paint("iron")
    m.light(x, y + size * 0.65, z)


@hull("stern", 2)
def stern(m, v):
    """
    The stern third, its cabin under a raised deck that a stair on the +x side
    goes up to. The second has lost its glass and part of its rail.
    """
    front = HULL["aftFrom"]
    body(m, STERN)
    hollow(m, 4)
    strip(m, STERN, 1.85, 0.3, 0.07, "dyeMain")
    planks(m, between(STERN, front, 4), DECK)
    rails(m, between(STERN, front, 4))
    aft = between(STERN, -4, front)
    m.loft([[(-w, DECK - 0.1, z), (-w * 0.97, AFT - 0.1, z), (w * 0.97, AFT - 0.1, z), (w, DECK - 0.1, z)] for z, w, _ in aft]).paint("wreckHull")
    planks(m, aft, AFT, lines=(-0.45, 0.5))
    rails(m, aft, AFT, 0.7, cap="dyeMain", sides=(-1, 1) if v == 0 else (-1,))
    # Across the back: a carved board over a row of windows, and a lamp.
    w = STERN[0][1]
    m.box(w * 2, 0.7 if v == 0 else 0.4, BOARD).at(0, AFT - 0.05, -3.92).paint("wreckHull")
    m.box(w * 2.16, 0.16, 0.34).at(0, AFT + (0.65 if v == 0 else 0.35), -3.95).paint("dyeMain")
    m.box(w * 2.1, 0.14, 0.3).at(0, DECK + 0.1, -4.02).paint("dyeShade")
    for x in (-1.75, -0.6, 0.6, 1.75):
        if v == 0:
            window(m, x, DECK + 0.62, -4.0, 180)
        else:
            m.box(0.72, 0.7, 0.1).at(x, DECK + 0.55, -4.0).paint("wreckTar")
    if v == 0:
        lamp(m, 0, AFT + 0.8, -3.95, 0.42)
    # The front of the cabin, with a door and a window, and the stair beside it.
    m.box(0.95, 1.5, 0.12).at(-0.7, DECK, front + 0.02).paint("wreckTar")
    m.box(1.2, 0.14, 0.2).at(-0.7, DECK + 1.5, front + 0.02).paint("dyeMain")
    window(m, -2.2, DECK + 0.6, front + 0.02)
    stair = HULL["stair"]
    for i in range(5):
        deep = stair["run"] * (1 - i / 6) * 0.86
        m.box(stair["width"], 0.3, deep).at(stair["x"], DECK + 0.3 * i, front + deep / 2).paint("wreckDeck" if i % 2 else "wreckDeckDark")
    m.stands(6.6, 8.0)


@hull("mid", 4)
def mid(m, v):
    """
    The middle third: 0 with whole sides, 1 with a gate 2.2 m wide in each side
    for gangways, 2 with a hatch, 3 broken, with a hole in the deck at +x.
    """
    hollow(m, -4, 4)
    if v < 3:
        body(m, MID)
        strip(m, MID, 1.85, 0.3, 0.07, "dyeMain")
        planks(m, MID, DECK)
    else:
        # The hole goes down to black water between broken ribs.
        hole = HULL["hole"]
        z0, z1 = hole["z"] - hole["depth"] / 2, hole["z"] + hole["depth"] / 2
        for a, b in ((-4, z0), (z1, 4)):
            part = between(MID, a, b)
            body(m, part)
            strip(m, part, 1.85, 0.3, 0.07, "dyeMain")
            planks(m, part, DECK)
        m.loft([[(-side(3.5, y), y, z) for y in (-1.2, 0.5, DECK - 0.1)] + [(0.05, DECK - 0.1, z), (0.05, -1.2, z)] for z in (z0, z1)]).paint("wreckHull")
        m.box(3.35, 0.12, hole["depth"]).at(-1.65, DECK - 0.12, hole["z"]).paint("wreckDeck")
        for i, (z, tall) in enumerate(((-0.9, 1.5), (0.1, 0.9), (1.1, 2.0))):
            m.box(0.22, tall, 0.24).at(3.35, 0.1, z).tilt(z=-4).paint("wreckTar" if i % 2 else "wreckHullTop")
        for i, (x, z) in enumerate(((0.35, -0.8), (0.55, 0.3), (0.3, 1.2))):
            m.box(1.0, 0.1, 0.34).at(x, DECK - 0.12, z).tilt(z=-14 + 5 * i).paint("wreckDeckDark")
    if v == 0:
        rails(m, MID)
    elif v == 1:
        for a, b in ((-4, -GATE), (GATE, 4)):
            rails(m, between(MID, a, b))
        for s in (-1, 1):
            m.box(0.36, 0.05, GATE * 2).at(s * 3.42, DECK - 0.02, 0).paint("dyeMain")
            for z in (-GATE - 0.12, GATE + 0.12):
                m.box(0.3, 1.25, 0.3).at(s * 3.4, DECK - 0.1, z).paint("wreckDeckDark")
                m.pyramid(0.38, 0.2, 0.38).at(s * 3.4, DECK + 1.15, z).paint("dyeMain")
    elif v == 2:
        rails(m, MID)
        # A hatch with a grating over a light.
        m.box(2.2, 0.28, 2.2).at(0, DECK - 0.02, 0).paint("wreckDeckDark")
        m.box(1.8, 0.05, 1.8).at(0, DECK + 0.25, 0).paint("windowLit").use("window")
        for i in range(4):
            m.box(1.9, 0.08, 0.16).at(0, DECK + 0.27, -0.69 + i * 0.46).paint("wreckHull")
        for x in (-0.45, 0.45):
            m.box(0.16, 0.08, 1.9).at(x, DECK + 0.29, 0).paint("wreckHull")
    else:
        rails(m, MID, sides=(-1,))
        for a, b in ((-4, -2.1), (2.2, 4)):
            rails(m, between(MID, a, b), sides=(1,))
    m.stands(6.6, 8.0)


@hull("bow", 2)
def bow(m, v):
    """The bow third, its deck as high as the rest and its rail drawn up to the stem. The second is stove in on one side."""
    body(m, BOW)
    hollow(m, -4)
    strip(m, BOW, 1.85, 0.3, 0.07, "dyeMain")
    planks(m, BOW, DECK, lines=(-0.5, 0.0, 0.5))
    rails(m, BOW, sides=(-1, 1) if v == 0 else (-1,))
    if v:
        rails(m, between(BOW, -4, -1.8), sides=(1,))
        rails(m, between(BOW, 1.6, 4), sides=(1,))
        for i, z in enumerate((-1.0, 0.0, 0.9)):
            m.box(0.2, 0.5 + 0.3 * (i % 2), 0.22).at(between(BOW, z, 4)[0][1] - 0.1, DECK - 0.1, z).tilt(z=(-9, 6, -4)[i]).paint("wreckTar")
    # The stem: one great timber from the water to over the rail.
    limb(m, [(0, -0.5, 3.75, 0.24), (0, 1.2, 4.15, 0.26), (0, DECK + 0.9, 4.4, 0.24), (0, DECK + 1.35, 4.62, 0.2)], "wreckHullTop", 5)
    for s in (-1, 1):
        # An eye on each side, so that she sees where she goes.
        m.cylinder(0.34, 0.1, 8).tilt(x=90).turn(s * 56).at(s * 1.86, 1.42, 2.62).paint("ivoryLight")
        m.cylinder(0.16, 0.14, 6).tilt(x=90).turn(s * 56).at(s * 1.88, 1.42, 2.64).paint("eye")
    m.stands(6.6, 8.0)


@hull("cutaway", 2)
def cutaway(m, v):
    """
    A stern sawn through and lived in, its cut side to -z: three floors of
    rooms over each other like a doll's house. It joins a ship at its +z end;
    turn it round to have its rooms face the first camera. Nobody walks in them, but the
    deck behind them is as any other.
    """
    w, house = 3.4, -1.1
    # Sawn on a slant: each floor stands back from the one under it, and none
    # is deep, or a camera that looks down would see floors and no rooms.
    floors = ((0.25, -4.0, -2.75), (2.45, -3.3, -2.05), (4.65, -2.6, -1.35))
    body(m, between(MID, -2.7, 4))
    hollow(m, 4)
    strip(m, between(MID, -3.2, 4), 1.85, 0.3, 0.09, "dyeMain")
    planks(m, between(MID, house, 4), DECK, lines=(-0.4, 0.5))
    rails(m, between(MID, house, 4))
    # The shell of the rooms: sides, a back, a roof with a lean to it.
    for s in (-1, 1):
        shell = lambda z0, z1: [[(s * (w - k), 0.0, z0), (s * (w * 0.95 - k), 6.9, z1)] for k in (0, 0.22)]
        near, far = shell(-4.05, -2.65), shell(house, house)
        m.loft([[near[0][0], near[0][1], near[1][1], near[1][0]], [far[0][0], far[0][1], far[1][1], far[1][0]]]).paint("wreckHull")
    m.box(w * 1.94, 4.6, 0.2).at(0, DECK, house - 0.1).paint("wreckHull")
    m.box(0.95, 1.55, 0.1).at(1.2, DECK, house + 0.02).paint("wreckTar")
    m.box(1.2, 0.14, 0.18).at(1.2, DECK + 1.55, house + 0.02).paint("dyeMain")
    m.box(w * 2.1, 0.24, 2.1).at(0, 6.85, -1.8).tilt(x=-3).paint("wreckDeckDark")
    m.box(w * 2.14, 0.2, 0.2).at(0, 6.72, -2.8).paint("dyeMain")
    m.cylinder(0.2, 1.3, 6).at(-2.2, 6.9, -1.6).paint("iron")
    papers = (("wallPink", "wallYellow", "iceSheet"), ("wallYellow", "springPale", "blossomLight"))[v]
    for i, (y, front, back) in enumerate(floors):
        m.box(w * 1.9, 0.18, back - front + 0.75).at(0, y - 0.18, (front + back) / 2 + 0.3).paint("wreckDeck")
        # Paper on the back wall, which the lamps in there light up after dark.
        m.box(w * 1.86, 2.02, 0.1).at(0, y, back).paint(papers[i]).use("window")
        zb = back - 0.05
        # A wall between two rooms, now at one side and now at the other.
        x = 0.5 if (i + v) % 2 else -0.7
        m.box(0.14, 2.02, zb - front - 0.2).at(x, y, (zb + front + 0.2) / 2).paint("wreckHullTop")
        # A bed, or a table with a stool, and something on the wall.
        for s, kind in ((-1, (i + v) % 3), (1, (i + v + 1) % 3)):
            cx = s * 2.0 + x * 0.3
            z = zb - 0.5
            if kind == 0:
                m.box(1.7, 0.4, 0.9).at(cx, y, z).paint("wreckDeckDark")
                m.box(1.2, 0.14, 0.86).at(cx + 0.2, y + 0.4, z).paint("dyeMain")
                m.box(0.4, 0.2, 0.7).at(cx - 0.6, y + 0.4, z).paint("paintWhite")
            elif kind == 1:
                m.box(1.1, 0.1, 0.7).at(cx, y + 0.62, z).paint("wreckDeckDark")
                m.box(0.16, 0.62, 0.5).at(cx, y, z).paint("wreckTar")
                lamp(m, cx + 0.2, y + 0.72, z, 0.22)
                m.box(0.4, 0.4, 0.4).at(cx - 0.8, y, z - 0.2).paint("dyeShade")
            else:
                m.box(1.2, 1.4, 0.4).at(cx, y, zb - 0.2).paint("wreckHull")
                for k in range(3):
                    m.box(0.26, 0.3, 0.1).at(cx - 0.36 + k * 0.36, y + 0.85 - 0.5 * (k % 2), zb - 0.42).paint(("dyeMain", "paintWhite", "brass")[k])
    m.stands(6.6, 8.0)


@hull("ribs", 2)
def ribs(m, v):
    """The middle third with every plank gone. The ends fit; the second has lost ribs on one side."""
    m.box(0.5, 0.5, 8.0).at(0, -1.6, 0).paint("wreckTar")
    for i in range(6):
        z = -3.6 + i * 1.44
        for s in (-1, 1):
            if v and s > 0 and i in (1, 2, 4):
                limb(m, [(0, -1.3, z, 0.17), (s * 2.0, -1.0, z, 0.17), (s * 3.2, 0.1 + 0.3 * (i % 2), z, 0.14)], "wreckHullTop", 4)
                continue
            top = DECK + (0.7, 0.2, 0.9, 0.5, 0.8, 0.3)[i]
            limb(m, [(0, -1.3, z, 0.17), (s * 2.0, -1.0, z, 0.17), (s * 3.4, 0.5, z, 0.17), (s * 3.45, top, z, 0.14)], "wreckHull" if i % 2 else "wreckHullTop", 4)
    for s in (-1,) if v else (-1, 1):
        m.box(0.12, 0.34, 7.4).at(s * 3.62, 1.2, 0.1).paint("wreckHull")
    for z in (-2.2, 0.7):
        m.box(6.7, 0.2, 0.26).at(0, DECK - 0.35, z).paint("wreckTar")
    m.box(0.1, 0.06, 0.1).at(0, 0.02, 0).paint("wreckTar")


@hull("scrap", 3)
def scrap(m, v):
    """A torn piece of a ship's side, awash: some 3, 5 and 7 m of planks on two or three ribs."""
    long, count = ((3.0, 3), (5.0, 4), (7.0, 5))[v]
    with m.group() as whole:
        for i in range(count):
            far = long * (1, 0.8, 0.92, 0.66, 0.86)[i]
            m.box(far, 0.14, 0.46).at((long - far) * (0.3 if i % 2 else -0.3), 0, (i - (count - 1) / 2) * 0.5).paint(("wreckHull", "wreckHullTop", "wreckHull", "dyeMain", "wreckTar")[i])
        for i in range(2 + (v > 0)):
            limb(m, [(-long * 0.32 + i * long * 0.32, 0.1, -count * 0.27, 0.13), (-long * 0.32 + i * long * 0.32, 0.26, 0, 0.13), (-long * 0.32 + i * long * 0.32, 0.12, count * 0.27 + 0.4, 0.09)], "wreckTar", 4)
    whole.tilt(x=9 - 5 * v, z=7).at(0, 0.0, 0)


@model("hull-upturned", GROUP, variants=2)
def upturned(m, v):
    """
    A ship's boat keel up on short posts, 6 m long, which makes a roof: over a
    stall, a bed or a tavern's door. The second lies on the ground.
    """
    y0 = 2.1 if v == 0 else 0.0
    rings = [(-3.0, 0.9, 0.7), (-1.6, 1.4, 1.1), (0.6, 1.5, 1.2), (2.2, 1.0, 1.05), (3.1, 0.12, 0.7)]
    m.loft([[(-w, y0, z), (-w * 0.92, y0 + h * 0.5, z), (0, y0 + h, z), (w * 0.92, y0 + h * 0.5, z), (w, y0, z)] for z, w, h in rings]).paint("wreckHull")
    for s in (-1, 1):
        m.loft([[(s * (w - 0.04), y0, z), (s * (w + 0.09), y0, z), (s * (w + 0.09), y0 + 0.2, z), (s * (w - 0.04), y0 + 0.2, z)] for z, w, _ in rings]).paint("dyeMain")
    m.loft([[(-0.1, y0 + h - 0.05, z), (0.1, y0 + h - 0.05, z), (0.08, y0 + h + 0.18, z), (-0.08, y0 + h + 0.18, z)] for z, _, h in rings]).paint("wreckHullTop")
    if v == 0:
        for z, w in ((-2.4, 0.95), (1.7, 0.95)):
            for s in (-1, 1):
                m.box(0.18, y0 + 0.1, 0.18).at(s * w, 0, z).paint("wreckHullTop")
        lamp(m, 0, 1.55, 2.0, 0.26)
        m.stands()
    else:
        m.box(0.8, 0.9, 0.1).at(0.9, 0, 0.9).turn(72).paint("wreckTar")
        m.stands(2.9, 5.6)


# --- What stands on them -----------------------------------------------------------


@rig("mast", 4)
def mast(m, v):
    """0 with a crow's nest, 1 plain and lower, 2 snapped, 3 lying along x."""
    if v == 3:
        limb(m, [(-4.4, 0.3, 0, 0.3), (0, 0.27, 0.05, 0.26), (4.4, 0.22, 0, 0.16)], "wreckHullTop", 6)
        for x in (-2.6, 0.4, 2.8):
            m.cylinder(0.36, 0.22, 6).tilt(z=90).at(x, 0.27, 0).paint("rope")
        m.stands(8.6, 0.6)
        return
    tall = (11.5, 8.0, 2.9)[v]
    m.cylinder(0.52, 0.3, 8).paint("wreckTar")
    limb(m, [(0, 0, 0, 0.34), (0, tall * 0.55, 0, 0.28), (0, tall, 0, 0.14 if v < 2 else 0.24)], "wreckHullTop", 6)
    for y in (1.2, 1.55) if v == 2 else (1.2, tall * 0.5, tall * 0.78):
        m.cylinder(0.38 - 0.012 * y, 0.22, 6).at(0, y, 0).paint("rope")
    # Pegs to belay a rope on.
    m.box(1.3, 0.12, 0.2).at(0, 0.95, 0.34).paint("wreckDeckDark")
    for x in (-0.45, 0, 0.45):
        m.box(0.09, 0.36, 0.09).at(x, 0.8, 0.44).paint("wreckTar")
    if v == 0:
        m.lathe([(0.36, 7.6), (0.95, 7.9), (1.05, 8.75), (0.94, 8.75), (0.86, 7.98)], 8).paint("wreckDeckDark")
        m.lathe([(1.0, 8.35), (1.08, 8.4), (1.08, 8.55), (1.0, 8.6)], 8).paint("dyeMain")
    if v < 2:
        lamp(m, 0, tall, 0, 0.36)
        m.loft([[(x, tall - 0.95, z), (x, tall - 0.3, z), (x + 0.05, tall - 0.3, z), (x + 0.05, tall - 0.95, z)] for x, z in ((0, 0.12), (0.16, 0.8))] + [[(0.02, tall - 0.75, 1.9)] * 4]).paint("dyeMain").use("leaves")
    else:
        for i in range(4):
            x, _, z = polar(0.16, i / 4)
            m.cone(0.13, 0.5 + 0.2 * (i % 2), 3).at(x, tall - 0.05, z).paint("wreckDeck")
    m.stands(0.75)


@rig("yard", 3, sits="free")
def yard(m, v):
    """A spar along x, 5.6 m: 0 with its sail rolled up, 1 with the sail set, 2 with rags. Its origin is 3 m under the spar."""
    limb(m, [(-2.8, 3, 0, 0.07), (0, 3, 0, 0.13), (2.8, 3, 0, 0.07)], "wreckHullTop", 5)
    if v == 0:
        limb(m, [(-2.4, 2.86, 0.08, 0.1), (-1.2, 2.76, 0.1, 0.2), (0, 2.84, 0.1, 0.17), (1.2, 2.76, 0.1, 0.2), (2.4, 2.86, 0.08, 0.1)], "canvas", 5)
        for x in (-1.8, -0.6, 0.6, 1.8):
            m.box(0.1, 0.46, 0.46).at(x, 2.58, 0.08).paint("dyeMain")
    elif v == 1:
        rows = [(3.0, 2.5, 0.05), (2.1, 2.6, 0.55), (1.0, 2.65, 0.7), (0.0, 2.6, 0.35)]
        for x0, x1, colour in ((-1, -0.34, "canvas"), (-0.34, 0.34, "dyeMain"), (0.34, 1, "canvas")):
            m.loft([[(x0 * w, y, b), (x1 * w, y, b), (x1 * w, y, b + 0.07), (x0 * w, y, b + 0.07)] for y, w, b in rows]).paint(colour)
    else:
        for i, (x, long) in enumerate(((-2.0, 1.5), (-1.1, 2.4), (-0.2, 1.0), (0.8, 2.0), (1.8, 1.2))):
            m.loft([[(x - 0.42, 3, 0.04), (x + 0.42, 3, 0.04), (x + 0.42, 3, 0.1), (x - 0.42, 3, 0.1)], [(x - 0.3, 3 - long * 0.6, 0.2), (x + 0.36, 3 - long * 0.6, 0.2), (x + 0.36, 3 - long * 0.6, 0.26), (x - 0.3, 3 - long * 0.6, 0.26)], [(x + 0.1, 3 - long, 0.12)] * 4]).paint("dyeMain" if i == 3 else "canvas").use("leaves")


@rig("bowsprit", 2, sits="free")
def bowsprit(m, v):
    """It goes on a bow at the height of the rail, 3.4 m, and points on over the water. The second is broken off."""
    if v == 0:
        limb(m, [(0, -0.4, -1.4, 0.26), (0, 0.9, 1.6, 0.22), (0, 2.2, 4.6, 0.12)], "wreckHullTop", 6)
        for t in (0.3, 0.62):
            m.cylinder(0.3, 0.26, 6).tilt(x=66).at(0, -0.4 + 2.6 * t, -1.4 + 6 * t).paint("dyeMain")
        limb(m, [(0, 2.0, 4.2, 0.04), (0, 0.4, 2.6, 0.04), (0, -0.9, 1.2, 0.04)], "rope", 3)
        lamp(m, 0, 1.3, 4.35, 0.3)
    else:
        limb(m, [(0, -0.4, -1.4, 0.26), (0, 0.5, 0.7, 0.22)], "wreckHullTop", 6)
        for i in range(3):
            m.cone(0.1, 0.6, 3).tilt(x=66).at(0.1 * (i - 1), 0.45, 0.6).paint("wreckDeck")


@rig("figurehead", 4, sits="free")
def figurehead(m, v):
    """
    Taller than a player, for under a bowsprit; it faces +z and leans. 0 a lady
    in spectacles with a book, 1 a heron, 2 a carp in a crown, 3 a cook with a
    spoon. Its origin is its foot.
    """
    with m.group() as one:
        m.lathe([(0.42, 0), (0.62, 0.3), (0.46, 0.55)], 7).paint("dyeShade")
        if v == 0:
            m.lathe([(0.6, 0.45), (0.44, 1.1), (0.34, 1.5), (0.46, 2.0), (0.3, 2.3)], 7).paint("dyeMain")
            m.ball(0.4).at(0, 2.25, 0.05).paint("skinLight")
            m.ball(0.46).scale(1.05, 0.95, 0.9).at(0, 2.4, -0.16).paint("hairGrey")
            m.ball(0.24).at(0, 3.12, -0.2).paint("hairGrey")
            for s in (-1, 1):
                m.cylinder(0.14, 0.05, 6).tilt(x=90).at(s * 0.17, 2.72, 0.4).paint("brass")
                limb(m, [(s * 0.42, 1.95, 0.1, 0.12), (s * 0.5, 1.5, 0.35, 0.11), (s * 0.16, 1.45, 0.62, 0.1)], "dyeMain", 4)
            m.box(0.62, 0.42, 0.12).at(0, 1.4, 0.7).tilt(x=-20).paint("dyeTrim")
        elif v == 1:
            m.loft([[(0, 0.5, -0.2)] * 6] + [[(r * math.cos(i / 6 * math.tau), y, z + r * 0.8 * math.sin(i / 6 * math.tau)) for i in range(6)] for y, z, r in ((0.95, -0.1, 0.5), (1.6, 0.0, 0.46), (2.0, 0.12, 0.2))]).paint("dyeTrim")
            limb(m, [(0, 1.9, 0.12, 0.19), (0, 2.3, 0.42, 0.14), (0, 2.7, 0.2, 0.13), (0, 3.05, 0.28, 0.16)], "dyeTrim", 5)
            m.ball(0.23).at(0, 2.95, 0.3).paint("dyeTrim")
            m.cone(0.13, 1.0, 4).tilt(x=96).at(0, 3.16, 0.42).paint("coralOrange")
            blade(m, [(0, 3.3, 0.2), (0, 3.45, -0.3), (0, 3.2, -0.8)], (0.08, 0.1, 0), "dyeShade", 0.4, "solid", side=(1, 0))
            for s in (-1, 1):
                blade(m, [(s * 0.35, 1.8, 0.1), (s * 0.58, 1.2, -0.15), (s * 0.3, 0.5, -0.5)], (0.1, 0.36, 0), "dyeMain", 0.4, "solid", side=(0, 1))
        elif v == 2:
            m.loft([[(r * 0.75 * math.cos(i / 7 * math.tau), y, z + r * math.sin(i / 7 * math.tau)) for i in range(7)] for y, z, r in ((0.45, -0.25, 0.3), (1.1, 0.1, 0.62), (1.9, 0.18, 0.66), (2.6, 0.15, 0.44), (2.95, 0.3, 0.24))]).paint("dyeMain")
            m.lathe([(0.2, 0), (0.24, 0.12), (0.13, 0.12)], 7).tilt(x=30).at(0, 2.9, 0.3).paint("dyeTrim")
            for s in (-1, 1):
                m.cylinder(0.13, 0.08, 6).tilt(z=s * -90).at(s * 0.34, 2.45, 0.35).paint("ivoryLight")
                m.cylinder(0.06, 0.1, 5).tilt(z=s * -90).at(s * 0.35, 2.45, 0.37).paint("eye")
                blade(m, [(s * 0.42, 1.5, 0.2), (s * 0.85, 1.2, 0.1), (s * 1.05, 0.7, 0.0)], (0.1, 0.32, 0), "dyeTrim", 0.4, "solid", side=(0, 1))
            for i in range(5):
                x, _, z = polar(0.26, i / 5)
                m.cone(0.1, 0.36, 4).at(x, 2.9, z + 0.1).paint("brass")
        else:
            m.lathe([(0.66, 0.45), (0.62, 1.2), (0.52, 1.8), (0.28, 2.2)], 7).paint("paintWhite")
            m.box(0.9, 1.0, 0.1).at(0, 0.7, 0.58).paint("dyeMain")
            m.ball(0.4).at(0, 2.15, 0.05).paint("skinMid")
            m.lathe([(0.34, 2.75), (0.36, 3.0), (0.56, 3.2), (0.5, 3.45), (0.1, 3.5)], 7).paint("paintWhite")
            m.box(0.5, 0.14, 0.12).at(0, 2.42, 0.42).paint("hairDark")
            limb(m, [(0.5, 1.8, 0.1, 0.15), (0.75, 1.75, 0.5, 0.13), (0.6, 2.3, 0.85, 0.12)], "paintWhite", 4)
            limb(m, [(0.58, 2.0, 0.85, 0.06), (0.62, 3.2, 1.0, 0.06)], "wreckDeck", 4)
            m.ball(0.2).scale(1, 1.4, 0.6).at(0.63, 3.1, 1.02).paint("wreckDeck")
    one.tilt(x=24)


@rig("wheel")
def wheel(m, v):
    m.box(0.5, 1.0, 0.4).paint("wreckDeckDark")
    with m.group() as one:
        for r, k in ((0.62, 8),):
            for i in range(k):
                a, b = i / k * math.tau, (i + 1) / k * math.tau
                m.loft([[(q * math.cos(t), q * math.sin(t), z) for q, t in ((r - 0.09, a), (r + 0.05, a), (r + 0.05, b), (r - 0.09, b))] for z in (-0.06, 0.06)]).paint("dyeMain")
        for i in range(4):
            m.box(0.08, 1.7, 0.08).at(0, -0.85, 0).paint("wreckDeck") if i == 0 else m.box(0.08, 1.7, 0.08).tilt(z=i * 45).at(0.85 * math.sin(math.radians(i * 45)), -0.85 * math.cos(math.radians(i * 45)), 0).paint("wreckDeck")
    one.at(0, 1.15, 0.28)
    m.cylinder(0.14, 0.2, 6).tilt(x=90).at(0, 1.15, 0.2).paint("brass")
    m.stands(0.6, 0.6)


@rig("capstan")
def capstan(m, v):
    m.lathe([(0.55, 0), (0.55, 0.16), (0.34, 0.3), (0.3, 0.85), (0.5, 1.0), (0.5, 1.2)], 8).paint("wreckDeckDark")
    m.lathe([(0.4, 0.4), (0.44, 0.55), (0.4, 0.72)], 8).paint("rope")
    for i in range(3):
        m.box(2.1, 0.1, 0.1).turn(i * 60 + 10).at(0, 1.04, 0).paint("wreckDeck")
    m.cylinder(0.2, 0.08, 8).at(0, 1.2, 0).paint("brass")
    m.stands(0.9)


@rig("cannon", 2)
def cannon(m, v):
    """0 has geraniums in it. 1 has a door mat, a bell and a small shut door: somebody lives there."""
    size = 1.0 if v == 0 else 1.7
    with m.group() as one:
        with m.group() as gun:
            m.lathe([(0.12, -0.12), (0.34, 0.0), (0.32, 0.5), (0.24, 1.5), (0.3, 1.62), (0.3, 1.74)], 8).tilt(x=84).paint("iron")
            m.lathe([(0.345, 0.45), (0.345, 0.6)], 8).tilt(x=84).paint("brass")
        gun.at(0, 0.62, -0.7)
        for s in (-1, 1):
            m.box(0.14, 0.5, 1.3).at(s * 0.36, 0.22, -0.3).paint("dyeMain")
            for z in (-0.72, 0.16):
                m.cylinder(0.24, 0.12, 8).tilt(z=90).at(s * 0.44 + 0.06, 0.222, z).paint("wreckTar")
        m.box(0.6, 0.12, 1.1).at(0, 0.24, -0.3).paint("wreckDeckDark")
        if v == 0:
            for i, (x, y, z) in enumerate(((0, 0.98, 1.0), (0.2, 0.86, 1.1), (-0.2, 0.88, 1.06))):
                m.ball(0.2).at(x, y - 0.2, z).paint("leaves").use("leaves")
                m.box(0.16, 0.14, 0.16).at(x, y + 0.14, z + 0.06).paint("coralRed" if i % 2 else "canvasRed").use("leaves")
        else:
            m.cylinder(0.24, 0.06, 8).tilt(x=84).at(0, 0.79, 1.02).paint("dyeTrim")
            m.box(0.06, 0.06, 0.06).at(0.12, 0.8, 1.08).paint("brass")
            m.box(0.5, 0.03, 0.3).at(0, 0, 1.3).paint("rope")
            m.box(0.12, 0.42, 0.12).at(0, 0.0, 1.05).paint("wreckDeck")
            m.box(0.36, 0.1, 0.3).at(0, 0.3, 1.1).paint("wreckDeck")
    one.scale(size)
    m.stands(1.0 * size, 1.9 * size)


@rig("crane", 2)
def crane(m, v):
    """Its arm reaches 3.6 m out along +z, with a hook, or with a load of crates on it that nobody has asked for."""
    m.box(1.5, 0.24, 1.5).paint("wreckDeckDark")
    m.box(0.36, 4.0, 0.36).at(0, 0.2, 0).paint("wreckHullTop")
    limb(m, [(0, 3.0, -0.9, 0.13), (0, 4.0, 0.4, 0.15), (0, 5.0, 3.6, 0.1)], "wreckHullTop", 5)
    limb(m, [(0, 1.7, 0.15, 0.1), (0, 4.36, 1.6, 0.09)], "wreckHullTop", 4)
    m.cylinder(0.34, 0.9, 8).tilt(z=90).at(0.45, 1.05, 0.34).paint("rope")
    m.cylinder(0.42, 0.08, 8).tilt(z=90).at(0.54, 1.05, 0.34).paint("dyeMain")
    m.box(0.09, 0.6, 0.09).at(0.62, 1.05, 0.34).paint("iron")
    end = 1.9 if v else 1.3
    m.box(0.05, 4.8 - end, 0.05).at(0, end, 3.5).paint("rope")
    m.cylinder(0.2, 0.12, 6).tilt(z=90).at(0.06, 4.72, 3.5).paint("iron")
    if v:
        m.box(0.8, 0.7, 0.8).at(-0.1, 1.1, 3.5).turn(18).paint("crate")
        m.box(0.86, 0.12, 0.86).at(-0.1, 1.4, 3.5).turn(18).paint("dyeMain")
    else:
        limb(m, [(0, 1.35, 3.5, 0.06), (0.05, 1.0, 3.5, 0.06), (0.24, 0.9, 3.5, 0.05), (0.3, 1.1, 3.5, 0.0)], "iron", 4)
    m.stands(1.5)


@rig("bell")
def bell(m, v):
    for s in (-1, 1):
        m.box(0.18, 1.9, 0.18).at(s * 0.55, 0, 0).paint("wreckDeckDark")
    m.box(1.6, 0.18, 0.24).at(0, 1.9, 0).paint("dyeMain")
    m.lathe([(0.4, 1.15), (0.36, 1.25), (0.24, 1.6), (0.12, 1.75), (0, 1.8)], 8).paint("brass")
    m.ball(0.09).at(0, 1.02, 0).paint("iron")
    m.box(0.05, 0.5, 0.05).at(0, 0.6, 0).paint("rope")
    m.stands(1.3, 0.3)


# --- What ties them together --------------------------------------------------------


@rig("gangway", 3)
def gangway(m, v):
    """
    A way from deck to deck along x, 3, 5 or 7 m long and 1.9 m wide, with a
    rope each side. Its top is the height it is placed at; the ends lie on both decks.
    """
    long = (3.0, 5.0, 7.0)[v]
    count = round(long / 0.5)
    for i in range(count):
        x = -long / 2 + (i + 0.5) * long / count
        m.box(long / count - 0.05, 0.1, 1.9 - 0.16 * ((i * 7) % 3 == 0)).at(x, -0.1, 0).turn(m.between(-1.5, 1.5)).paint(("wreckDeck", "wreckDeckDark", "woodPale")[(i * 5) % 3 if i % 4 else 0])
    for s in (-1, 1):
        m.box(long, 0.16, 0.14).at(0, -0.26 + 0.1, s * 0.7).paint("wreckHull")
        for x in (-long / 2 + 0.12, long / 2 - 0.12):
            m.box(0.14, 1.0, 0.14).at(x, -0.1, s * 0.9).paint("wreckHullTop")
        limb(m, [(-long / 2 + 0.12, 0.8, s * 0.9, 0.05), (-long / 6, 0.8 - 0.05 * long, s * 0.94, 0.05), (long / 6, 0.8 - 0.05 * long, s * 0.94, 0.05), (long / 2 - 0.12, 0.8, s * 0.9, 0.05)], "rope", 3)
    m.stands(long, 1.8)


@rig("ramp", 2)
def ramp(m, v):
    """A way up along z, its foot at +z and its head on the origin's side: 1.6 m up over 3.4 m, from a jetty to a deck, or 2.4 m over 5."""
    rise, run = ((1.6, 3.4), (2.4, 5.0))[v]
    angle = math.degrees(math.atan2(rise, run))
    long = math.hypot(rise, run)
    with m.group() as one:
        for i, x in enumerate((-0.62, 0, 0.62)):
            m.box(0.58, 0.1, long + 0.12 * (i == 1)).at(x, -0.1, long / 2).paint(("wreckDeck", "wreckDeckDark", "wreckDeck")[i])
        for k in range(int(long / 0.55)):
            m.box(1.8, 0.06, 0.1).at(0, 0, 0.4 + k * 0.55).paint("wreckHull")
    one.tilt(x=angle).at(0, rise, 0)
    for s in (-1, 1):
        m.box(0.14, rise * 0.62 + 0.9, 0.14).at(s * 0.98, 0, run * 0.36).paint("wreckHullTop")
        m.box(0.14, 1.0, 0.14).at(s * 0.98, 0, run - 0.15).paint("wreckHullTop")
        limb(m, [(s * 0.98, rise * 0.62 + 0.8, run * 0.36, 0.05), (s * 0.98, 0.9, run - 0.15, 0.05)], "rope", 3)
    m.stands(1.8, run, 0, run / 2)


@rig("planks", 3)
def planks_laid(m, v):
    """Loose boards laid over something, 2 by 2, 4 by 2 and 4 by 4 m, their top a hand over the origin: floors, patches, quays."""
    wide, deep = ((2.0, 2.0), (4.0, 2.0), (4.0, 4.0))[v]
    count = round(deep / 0.5)
    for i in range(count):
        z = -deep / 2 + (i + 0.5) * deep / count
        far = wide - 0.24 * ((i * 5) % 4 == 1)
        m.box(far, 0.09, deep / count - 0.05).at((wide - far) / 2 * (1 if i % 2 else -1), 0.02, z).turn(m.between(-1.2, 1.2)).paint(("wreckDeck", "wreckDeckDark", "woodPale", "wreckDeck")[(i * 3) % 4])
    for s in (-1, 1):
        m.box(0.16, 0.12, deep).at(s * wide * 0.36, -0.1, 0).paint("wreckHull")
    m.stands(wide, deep)


@rig("rail", 2)
def rail(m, v):
    """2 m of railing along x, out of whatever there was. Pieces join end to end."""
    for x in (-0.92, 0.92) if v == 0 else (-0.92, 0.1):
        m.box(0.16, 1.0, 0.16).at(x, 0, 0).paint("wreckHullTop")
    m.box(2.0, 0.12, 0.2).at(0, 0.96, 0).tilt(z=0 if v == 0 else 1.5).paint("dyeMain" if v == 0 else "wreckDeckDark")
    limb(m, [(-1.0, 0.55, 0, 0.05), (0, 0.45, 0, 0.05), (1.0, 0.55, 0, 0.05)], "rope", 3)
    if v:
        m.box(0.12, 0.95, 0.1).at(0.9, 0, 0).tilt(z=7).paint("wreckDeck")
    m.stands(2.0, 0.2)


@rig("pile", 3, sits="water")
def pile(m, v):
    """Posts in the water: one, one with a rope and a gull's seat, and three lashed together."""
    for x, z, h in (((0, 0, 1.6),), ((0, 0, 2.4),), ((-0.24, 0.1, 1.9), (0.25, 0.16, 1.6), (0.0, -0.26, 2.3)))[v]:
        m.cylinder(0.24, h + 2.4, 6, top=0.2).at(x, -2.4, z).tilt(z=x * 8).paint("wreckHull")
        m.cylinder(0.27, 0.5, 6).at(x, -0.3, z).paint("weedDark")
        m.cylinder(0.25, 0.14, 6).at(x, h - 0.02, z).paint("dyeMain" if v else "wreckDeck")
    if v:
        m.cylinder(0.36 if v == 1 else 0.58, 0.3, 7).at(0, 0.9, 0).paint("rope")


@rig("ladder", 3)
def ladder(m, v):
    """Up a ship's side: 1.8, 2.6 and 4.4 m. It leans back a little towards -z."""
    tall = (1.8, 2.6, 4.4)[v]
    with m.group() as one:
        for s in (-1, 1):
            m.box(0.12, tall, 0.12).at(s * 0.36, 0, 0).paint("wreckDeckDark")
        for k in range(int(tall / 0.42)):
            m.box(0.72, 0.09, 0.12).at(0, 0.26 + k * 0.42, 0.03).paint("wreckDeck")
    one.tilt(x=-8).at(0, 0, 0.25)
    m.stands(0.8, 0.5)


@rig("shrouds", 2, sits="free")
def shrouds(m, v):
    """Ropes with rungs, from a rail up to a mast: 5 m up at -x, or 8. The foot is 2 m wide along z; the top leans 3 m towards -x."""
    tall, lean = ((5.0, 3.0), (8.0, 3.0))[v]
    for i in range(3):
        z = -1.0 + i
        limb(m, [(0, 0, z, 0.05), (-lean, tall, z * 0.16, 0.04)], "rope", 3)
    for k in range(5 + 2 * v):
        t = (k + 1) / (6.5 + 2 * v)
        half = 1.0 * (1 - 0.84 * t) + 0.02
        m.box(0.07, 0.07, half * 2).at(-lean * t, tall * t, 0).paint("rope")
    for i in range(3):
        m.cylinder(0.11, 0.16, 6).at(0, -0.04, -1.0 + i).paint("wreckTar")


@rig("rope", 4, sits="free")
def rope(m, v):
    """A slack rope along x between two spots of one height, 3, 6, 9 and 12 m apart."""
    long = (3.0, 6.0, 9.0, 12.0)[v]
    sag = min(0.9, long * 0.11)
    parts = 4 + 2 * v
    limb(m, [(long * (k / parts - 0.5), -sag * (1 - (2 * k / parts - 1) ** 2), 0, 0.06) for k in range(parts + 1)], "rope", 4)
    for s in (-1, 1):
        m.cylinder(0.12, 0.18, 6).at(s * (long / 2 - 0.02), -0.09, 0).paint("rope")


@rig("flags", 3, sits="free")
def flags(m, v):
    """The same with pennants on it: 4, 7 and 10 m."""
    long = (4.0, 7.0, 10.0)[v]
    sag = min(0.52, long * 0.09)
    count = round(long / 0.7)
    at = lambda t: (long * (t - 0.5), -sag * (1 - (2 * t - 1) ** 2))
    limb(m, [(*at(k / 6), 0, 0.04) for k in range(7)], "rope", 3)
    for i in range(count):
        x, y = at((i + 0.5) / count)
        m.loft([[(x - 0.22, y, -0.02), (x + 0.22, y, -0.02), (x + 0.22, y, 0.02), (x - 0.22, y, 0.02)], [(x, y - 0.46, 0.04)] * 4]).paint(("dyeMain", "dyeTrim", "dyeShade")[i % 3]).use("leaves")


@rig("lights", 3, sits="free")
def lights(m, v):
    """The same with small lamps: 4, 7 and 10 m. Each string shines from its middle."""
    long = (4.0, 7.0, 10.0)[v]
    sag = min(0.52, long * 0.09)
    count = 3 + 2 * v
    at = lambda t: (long * (t - 0.5), -sag * (1 - (2 * t - 1) ** 2))
    limb(m, [(*at(k / 6), 0, 0.04) for k in range(7)], "rope", 3)
    for i in range(count):
        x, y = at((i + 0.5) / count)
        m.lathe([(0.1, -0.42), (0.16, -0.3), (0.13, -0.12)], 6).at(x, y, 0).paint("lantern").use("lamp")
        m.cone(0.17, 0.12, 6).at(x, y - 0.13, 0).paint("dyeMain")
    m.light(0, -sag - 0.25, 0)


@rig("hawser", 3, sits="water")
def hawser(m, v):
    """A rope as thick as a person along x, on its way up out of the water at -x and into it again, 7, 11 and 15 m, with weed on it."""
    long, high = ((7.0, 1.0), (11.0, 1.7), (15.0, 2.4))[v]
    parts = 6 + v
    points = []
    for k in range(parts + 1):
        t = k / parts
        points.append((long * (t - 0.5), -0.8 + (high + 0.8) * math.sin(math.pi * t) ** 0.8, 0.12 * math.sin(t * 7), 0.34))
    # Its strands show as bands that go round it.
    for k, (a, b) in enumerate(zip(points, points[1:])):
        limb(m, [a, b], "rope" if k % 2 else "crateDark", 6)
    for k in range(1, parts):
        x, y, z, _ = points[k]
        if k % 2:
            m.loft([[(x - 0.24, y, 0.3), (x + 0.24, y, 0.3), (x, y, -0.36)], [(x + 0.05, y - 0.9 + 0.2 * (k % 3), 0.2)] * 3]).paint("weedDark").use("leaves")


@rig("net", 3)
def net(m, v):
    """A net hung up along x: 2.4, 3.6 and 4.8 m wide, with floats and what it caught last."""
    wide, tall = ((2.4, 1.8), (3.6, 2.4), (4.8, 3.2))[v]
    for s in (-1, 1):
        m.box(0.14, tall + 0.2, 0.14).at(s * wide / 2, 0, 0).paint("wreckHullTop")
    m.box(wide + 0.3, 0.12, 0.14).at(0, tall, 0).paint("wreckHullTop")
    count = 5 + v
    for i in range(count):
        x0 = -wide / 2 + wide * (i + 0.5) / count
        for s in (-1, 1):
            x1 = max(-wide / 2, min(wide / 2, x0 + s * wide * 0.42))
            limb(m, [(x0, tall, 0.02 * s, 0.035), (x1, 0.18 + 0.12 * (i % 2), 0.1 + 0.02 * s, 0.035)], "net", 3)
    for i in range(3):
        m.ball(0.14).at(-wide * 0.32 + i * wide * 0.32, 0.12, 0.14).paint(("dyeMain", "dyeTrim", "dyeMain")[i])
    m.box(0.3, 0.42, 0.12).at(wide * 0.2, tall * 0.45, 0.1).tilt(z=20).paint("door")
    m.box(0.42, 0.14, 0.12).at(wide * 0.24, tall * 0.42, 0.1).tilt(z=20).paint("door")
    m.stands(wide, 0.3)


@rig("weed", 2, sits="wall")
def weed(m, v):
    """What grows down a hull that has not moved: its back at z = 0, 2 and 4 m wide."""
    wide = (2.0, 4.0)[v]
    count = 5 + 4 * v
    for i in range(count):
        x = -wide / 2 + wide * (i + 0.5) / count
        long = m.between(0.8, 1.9)
        blade(m, [(x, 2.0, 0.02), (x + m.between(-0.1, 0.1), 2.0 - long * 0.5, 0.16), (x + m.between(-0.15, 0.15), 2.0 - long, 0.08)], (0.12, 0.17, 0), ("weedDark", "weedGrey", "mossBlue")[i % 3], 0.3, side=(1, 0))
    for i in range(2 + 2 * v):
        m.cone(0.13, 0.13, 6).tilt(x=90).at(-wide * 0.4 + i * wide * 0.3, 1.1 + 0.3 * (i % 2), 0.02).paint("ivoryDark")
