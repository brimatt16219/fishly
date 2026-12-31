"""
The Overlock (task 5.17): a green shelf at sea with a lake on it, and a wooden tub on
ropes that takes boats up. The outlines are in packages/content/src/places/overlock.json
and insides/overlockInsides.json, and what stands where in the files beside them. First
the foot of it, then the tub, then the lake, then the two sisters.
"""

import json
import math
import os

from insides import Room, slab, within
from kit import grow, model
from townsfolk import FRONT, HEAD, HIP, arm, body, eyes, hair_cap, head_of, legs, skull, townsperson

_MAP = os.path.join(
    os.path.dirname(os.path.abspath(__file__)),
    "..", "..", "packages", "content", "src", "places", "overlock.json",
)
with open(_MAP, encoding="utf-8") as _file:
    SHAPE = json.load(_file)

GROUP = "islet-overlock"
INSIDE = "inside-overlock"
LAWN = 0.95
HIGH = SHAPE["high"]
TUB = SHAPE["tub"]
#: Half of the tub, within.
WIDE, LONG = TUB["wide"] / 2, TUB["long"] / 2


def here(name, variants=1, sits="ground"):
    return model(name, GROUP, variants=variants, sits=sits)


@here("isle-overlock", sits="water")
def isle(m, v):
    """The landing: turf over grey rock, wet and mossy near the lift."""
    land = [tuple(c) for c in SHAPE["land"]]
    # Without the notch of the tub, for what lies round it under the water.
    outer = land[4:] + [land[0]]
    m.land(m.uneven(grow(outer, 6), 7, 0.9), -3.4, -7, 5).paint("seabedDeep")
    m.land(grow(land, 0.35), LAWN - 0.3, -3.4, 0.0).paint("glRock")
    m.land(grow(land, 0.05), LAWN, LAWN - 0.45, 0.1).paint("glTurf")
    for i in range(46):
        x, z = m.between(-6, 28), m.between(1, 15)
        r = m.between(0.7, 1.9)
        if not all(within(land, x + dx * r, z + dz * r) for dx in (-1, 1) for dz in (-1, 1)):
            continue
        spots = [(x + r * math.sin(k / 7 * math.tau), z + r * math.cos(k / 7 * math.tau)) for k in range(7)]
        m.land(spots, LAWN + 0.02 + 0.01 * (i % 3), LAWN - 0.05).paint(("glTurfLight", "glTurf", "glTurfPale")[i % 3])
    for x, z in ((8, 14.2), (8, 11.6), (7.6, 9), (8, 6.4), (8.6, 3.8), (4.8, 9.4), (1.8, 8.8), (-1.4, 8.4), (11.4, 6)):
        m.land(m.uneven([(x + 1.2 * math.sin(k / 6 * math.tau), z + 1.1 * math.cos(k / 6 * math.tau)) for k in range(6)], 3, 0.2), LAWN + 0.07, LAWN - 0.1).paint("glRockPale")


@here("isle-overlock-shelf", sits="water")
def shelf(m, v):
    """The shelf, in the colours of Glowering since it grew round it: two steps of rock, green all over, water running down it in threads, and a rim of trees on top."""
    land = [tuple(c) for c in SHAPE["land"]]
    foot = [tuple(c) for c in SHAPE["foot"]]
    back = land[land.index((30, -3)) : land.index((-27, 7)) + 1]
    # East of the tub the rock stands back behind the landing; west of it, it goes down into the sea.
    east = foot + [p for p in back if p[0] > -7] + [(-7.1, -31)]
    west = [(-13.0, 11.6), (-13.0, -3.4), (-7.0, -3.4), (-7.0, -31)] + [p for p in back if p[0] < -7] + [(-19, 11)]
    for part, low in ((east, 0.4), (west, -3.0)):
        m.land(m.uneven(grow(part, -0.2), 4, 0.25), 5.2, low, 0.25).paint("glRock")
        m.land(m.uneven(grow(part, -0.5), 4, 0.3), 5.7, 4.9, 0.0).paint("glTurf")
        m.land(m.uneven(grow(part, -1.2), 4, 0.25), HIGH - 0.7, 5.3, 0.4).paint("glRockLight")
        m.land(grow(part, -0.9), HIGH, HIGH - 0.9, 0.0).paint("glTurfLight")
    for i in range(34):
        # The top in more than one tone, like the ground that goes on from it.
        (x, z), r = (m.between(-27, 28), m.between(-28, 6)), m.between(1.2, 3.2)
        spots = [(x + r * 1.4 * math.sin(k / 7 * math.tau), z + r * math.cos(k / 7 * math.tau)) for k in range(7)]
        if all(within(part, *spot) for part in (east,) for spot in spots) or all(within(west, *spot) for spot in spots):
            m.land(spots, HIGH + 0.02 + 0.008 * (i % 4), HIGH - 0.05).paint(("glTurf", "glTurfDark", "glTurfPale", "glSlate")[i % 4])
    # Where the two halves meet, behind the tub.
    m.box(3.4, 1.2, 26).at(-7, HIGH - 1.22, -17.6).paint("glTurfLight")
    # Moss that hangs, and the threads of water between it.
    line = [(-7.1, 0.9), (-3, -0.7), (4, -1.7), (12, -0.5), (20, 1.5), (27.4, 2.1)]
    n = 0
    for (ax, az), (bx, bz) in zip(line, line[1:]):
        count = max(1, round(math.hypot(bx - ax, bz - az) / 1.5))
        for k in range(count):
            t = (k + 0.5) / count
            x, z = ax + (bx - ax) * t, az + (bz - az) * t
            n += 1
            if n % 5 == 2:
                m.box(0.26, HIGH - 1.2, 0.12).at(x, 0.6, z - 0.1).paint("choirFoam")
                m.lathe([(0.7, 0), (0.5, 0.1), (0.2, 0.12)], 7).at(x, LAWN, z + 0.5).paint("poolTurquoise")
                continue
            long = 1.6 + 2.4 * ((n * 5) % 7) / 6
            m.box(1.1, long, 0.3).tilt(z=(n % 3 - 1) * 3).at(x, HIGH - 0.4 - long, z - 0.6).paint(("glTurf", "glTurfLight", "glTurfPale")[n % 3])
            if n % 2:
                m.box(0.9, 1.3 + 0.5 * (n % 3), 0.3).at(x, 3.7 - 0.5 * (n % 3), z + 0.1).paint("glTurf")
    # Trees along the rim, small from here. Behind them somebody has a lake.
    for i, (x, z) in enumerate(((-24, 2), (-19, 6), (2, -5), (9, -4), (16, -3), (23, -4), (-16, -6), (-1, -9), (12, -9), (20, -12), (-22, -10), (-10, -22), (4, -22), (15, -22))):
        s = 0.9 + 0.35 * (i % 3)
        m.box(0.3, 1.0, 0.3).at(x, HIGH - 0.1, z).paint("trunk")
        for k in range(3):
            m.cone(1.5 * s - 0.38 * k, 1.5 * s, 7).at(x, HIGH + 0.7 + k * 0.95 * s, z).paint(("pineDark", "pine", "leaves")[k])
    m.land([(-20, -12), (-4, -8), (14, -12), (12, -24), (-14, -26)], HIGH + 0.06, HIGH - 0.1).paint("poolTurquoise")


@here("ol-posts", sits="water")
def posts(m, v):
    """Four posts with a frame over them, a wheel at each corner of it, and the marks that say how far up it has come."""
    x0, z0 = WIDE + 0.3, LONG - 0.9
    for sx in (-1, 1):
        for sz in (-1, 1):
            m.box(0.42, HIGH + 7.4, 0.42).at(sx * x0, -3.4, sz * z0).paint("plankDark")
        m.box(0.34, 0.4, z0 * 2 + 0.9).at(sx * x0, HIGH + 3.6, 0).paint("plank")
        m.box(0.16, 6.4, 0.16).tilt(x=42).at(sx * x0, 5.6, -2.0).paint("plank")
        for sz in (-1, 1):
            m.cylinder(0.62, 0.24, 10).tilt(z=90).at(sx * x0 + 0.12, HIGH + 3.4, sz * (z0 - 1.2)).paint("iron")
            m.cylinder(0.26, 0.3, 6).tilt(z=90).at(sx * x0 + 0.15, HIGH + 3.4, sz * (z0 - 1.2)).paint("coralOrange")
    for sz in (-1, 1):
        m.box(x0 * 2 + 0.9, 0.44, 0.36).at(0, HIGH + 3.8, sz * z0).paint("plank")
    for i in range(6):
        m.box(0.2, 0.1, 0.06).at(-x0, 1.4 + i * 2, z0 + 0.24).paint("paintWhite" if i % 2 else "canvasRed")
    # A lamp on each front post.
    for sx in (-1, 1):
        m.box(0.34, 0.42, 0.34).at(sx * x0, 2.6, z0 + 0.42).paint("lantern").use("lamp")
        m.light(sx * x0, 2.7, z0 + 0.55)


@here("ol-tub", sits="water")
def tub(m, v):
    """The tub, its water at 0: boards tarred on the outside, iron round it, open at the end that boats come in by until the gate drops."""
    w, l = WIDE - 0.12, LONG - 0.3
    m.box(w * 2 + 0.2, 0.3, l * 2).at(0, -2.0, 0).paint("wreckTar")
    for sx in (-1, 1):
        for i in range(8):
            m.box(0.2, 2.6, l * 2 / 8 - 0.06).at(sx * w, -1.9, -l + (i + 0.5) * l / 4).paint(("plank", "plankDark", "wreckHullTop")[(i * 2) % 3])
        for y in (-1.3, 0.2):
            m.box(0.3, 0.18, l * 2 + 0.1).at(sx * w, y, 0).paint("iron")
        m.box(0.34, 0.12, l * 2 + 0.1).at(sx * w, 0.68, 0).paint("woodPale")
        for sz in (-1, 1):
            m.box(0.3, 0.6, 0.5).at(sx * (w + 0.02), 0.5, sz * (l - 1.9)).paint("iron")
    m.box(w * 2, 2.6, 0.2).at(0, -1.9, -l).paint("plankDark")
    m.box(w * 2 + 0.2, 0.12, 0.34).at(0, 0.68, -l).paint("woodPale")
    # The gate at the other end stands just out of the water: a boat pushes it down as it comes in.
    m.box(w * 2, 1.8, 0.16).at(0, -1.9, l).paint("coralOrange")
    # Water in it. It drips all the way up.
    m.box(w * 2 - 0.1, 0.1, l * 2 - 0.2).at(0, -0.02, 0).paint("poolTurquoise")
    for i in range(5):
        m.box(0.9, 0.03, 0.12).at((-1.4, 0.8, -0.4, 1.4, -1.2)[i], 0.07, -5.6 + i * 2.8).paint("choirFoam")


@here("ol-rope", sits="free")
def rope(m, v):
    """One metre of rope, hung from its top. The page makes it as long as the tub is low."""
    m.box(0.11, 1.0, 0.11).at(0, -1.0, 0).paint("rope")


@here("ol-stair")
def stair(m, v):
    """The foot of a stair that goes up inside the rock. It is not mentioned to the customers."""
    m.box(2.8, 3.2, 1.6).at(0, 0, -0.7).paint("ruinStone")
    m.box(1.6, 2.4, 0.2).at(0, 0, 0.06).paint("voidBlack")
    for i in range(4):
        m.box(1.6, 0.22 * (i + 1), 0.24).at(0, 0, 0.5 - i * 0.14).paint(("ruinTop", "ruinStone")[i % 2])
    for x in (-1.0, 1.0):
        m.box(0.4, 2.7, 0.5).at(x, 0, 0.16).paint("ruinDark")
    m.box(2.6, 0.44, 0.6).at(0, 2.5, 0.16).paint("ruinTop")
    m.box(2.9, 0.2, 1.7).at(0, 3.1, -0.6).paint("ruinMossTop")
    m.stands(2.8, 1.8, 0, -0.5)


@here("ol-windlass")
def windlass(m, v):
    """Patience's wheel, and the post beside it with two sets of marks on it, a finger apart."""
    for x in (-0.7, 0.7):
        m.box(0.24, 1.3, 0.3).at(x, 0, 0).paint("plankDark")
    m.cylinder(0.3, 1.2, 9).tilt(z=90).at(0.6, 1.1, 0).paint("woodPale")
    m.cylinder(0.38, 0.6, 9).tilt(z=90).at(0.3, 1.1, 0).paint("rope")
    with m.group() as wheel:
        for i in range(8):
            m.box(0.1, 0.95, 0.1).tilt(x=i * 45).paint("plank")
    wheel.at(1.0, 1.1, 0)
    m.lathe([(0.8, -0.06), (0.9, -0.06), (0.9, 0.06), (0.8, 0.06), (0.8, -0.06)], 12).tilt(z=90).at(1.0, 1.1, 0).paint("coralOrange")
    m.box(0.2, 2.0, 0.2).at(-1.2, 0, 0.7).paint("post")
    for i in range(5):
        m.box(0.12, 0.04, 0.04).at(-1.24, 0.6 + i * 0.22, 0.82).paint("paintWhite")
        m.box(0.08, 0.04, 0.04).at(-1.16, 0.66 + i * 0.23, 0.82).paint("coralOrange")
    m.stands(2.2, 1.6)


@here("ol-sign")
def sign(m, v):
    """The sign by the lift: a boat, an arrow up and an arrow down."""
    m.box(0.14, 2.0, 0.14).paint("post")
    m.box(1.7, 1.1, 0.12).at(0, 1.0, 0.1).paint("paintWhite")
    for y in (0.96, 2.06):
        m.box(1.9, 0.1, 0.16).at(0, y, 0.1).paint("coralOrange")
    m.box(0.7, 0.16, 0.04).at(-0.3, 1.3, 0.18).paint("roofBlue")
    m.box(0.05, 0.36, 0.04).at(-0.3, 1.46, 0.18).paint("roofBlue")
    for x, y, up in ((0.34, 1.5, True), (0.62, 1.4, False)):
        m.box(0.07, 0.3, 0.04).at(x, y - 0.1, 0.18).paint("eye")
        for k in range(2):
            m.box(0.2 - 0.1 * k, 0.06, 0.04).at(x, (y + 0.17 + 0.05 * k) if up else (y - 0.12 - 0.05 * k), 0.18).paint("eye")
    m.stands(0.3, 0.3)


def cottage(m, roof, door):
    m.box(3.4, 2.1, 2.6).paint("paintWhite")
    m.box(3.6, 0.3, 2.8).paint("ruinStone")
    m.prism(3.2, 1.5, 4.0).turn(90).at(0, 2.1, 0).paint(roof)
    m.box(4.1, 0.12, 0.24).at(0, 3.54, 0).paint("plankDark")
    m.box(0.95, 1.7, 0.1).at(-0.7, 0.1, 1.33).paint(door)
    m.box(0.08, 0.08, 0.06).at(-0.38, 0.9, 1.4).paint("brass")
    m.box(0.9, 0.8, 0.08).at(0.8, 0.9, 1.33).paint("windowLit").use("glow")
    m.box(0.07, 0.8, 0.1).at(0.8, 0.9, 1.35).paint("plankDark")
    m.box(1.1, 0.1, 0.24).at(0.8, 0.8, 1.42).paint("plankDark")
    m.box(0.44, 1.2, 0.44).at(1.1, 2.6, -0.4).paint("foundryBrick")
    m.light(0.8, 1.3, 1.5)
    m.stands(3.5, 2.8)


@here("ol-hut")
def hut(m, v):
    """The lower house, with a blue roof. In its window a lamp is put out at nine."""
    cottage(m, "roofBlue", "coralOrange")


# --- The lake -----------------------------------------------------------------------

_lake = Room("overlockInsides.json", "overlock-lake", INSIDE)
#: The brink, where the ground stops and the sea is a long way down.
BRINK = 21.0


@model("inside-overlock-lake", INSIDE, sits="water")
def lake(m, v):
    """Woods on three sides, the ledge, the brink with its buoys, and the posts of the lift."""
    shell = _lake.shell
    y, ledge = _lake.raised["ledge"]
    around = [(-46, -34), (46, -34), (46, BRINK), (-46, BRINK)]
    plain = [(-28, -19), (28, -19), (28, 19), (-28, 19)]
    slab(m, around, 0.62, 1.6, [plain]).paint("ruinMossTop")
    slab(m, grow(plain, 0.7), 0.4, 1.4, [plain]).paint("ruinStone")
    m.land(ledge, y - 0.02, -1.0).paint("ruinStone")
    m.land(grow(ledge, -0.35), y, y - 0.2).paint("grass")
    for i in range(26):
        x, z = m.between(10, 27), m.between(-12, 18)
        r = m.between(0.6, 1.5)
        if all(within(ledge, x + dx * r * 1.2, z + dz * r * 1.2) for dx in (-1, 1) for dz in (-1, 1)):
            m.land([(x + r * math.sin(k / 7 * math.tau), z + r * math.cos(k / 7 * math.tau)) for k in range(7)], y + 0.02 + 0.01 * (i % 2), y - 0.05).paint(("ruinMossTop", "grassDark", "springTurf")[i % 3])
    # The brink: a lip of stone, a little worn in the middle, and buoys to say so.
    for i in range(16):
        x = -26 + i * 3.5
        if -13.4 < x < -6.6:
            continue
        m.box(3.3, 0.56 - 0.12 * (i % 3), 0.7).at(x, 0, 19.3).paint(("ruinTop", "ruinStone")[i % 2])
        if i % 2 and x < 9:
            m.ball(0.3).at(x, 0.1, 17.6).paint("coralOrange")
            m.box(0.08, 0.4, 0.08).at(x, 0.3, 17.6).paint("paintWhite")
    # The head of the lift: the posts come up through the notch, and between them is the way down.
    for sx in (-1, 1):
        for z in (19.6, 22.6):
            m.box(0.42, 4.2, 0.42).at(-10 + sx * 2.9, 0, z).paint("plankDark")
        m.box(0.36, 0.4, 3.8).at(-10 + sx * 2.9, 4.0, 21.1).paint("plank")
        m.box(0.34, 0.42, 0.34).at(-10 + sx * 2.9, 2.6, 19.2).paint("lantern").use("lamp")
        m.light(-10 + sx * 2.9, 2.7, 18.8)
        m.box(0.3, 1.0, 4.0).at(-10 + sx * 2.85, -0.4, 21).paint("plank")
        m.cylinder(0.62, 0.24, 10).tilt(z=90).at(-10 + sx * 2.9 + 0.12, 3.8, 21).paint("iron")
    m.box(6.6, 0.44, 0.36).at(-10, 4.2, 19.6).paint("plank")
    m.box(5.6, 0.9, 0.3).at(-10, -0.3, 23.1).paint("coralOrange")
    # The woods, on three sides.
    n = 0
    for x, z in [(-43 + i * 4.1, -23.5 - 2.6 * (i % 3)) for i in range(22)] + [(-31.5 - 3.4 * (i % 3), -18 + i * 3.7) for i in range(10)] + [(31.5 + 3.4 * (i % 3), -18 + i * 3.7) for i in range(10)]:
        n += 1
        s = 1.0 + 0.3 * ((n * 5) % 4) / 3
        m.box(0.3, 1.1, 0.3).at(x, 0.5, z).paint("trunk")
        for k in range(3):
            m.cone((1.7 - 0.42 * k) * s, 1.7 * s, 6).turn(n * 20).at(x, 1.3 + k * 1.05 * s, z).paint((("pineDark", "pine", "leaves"), ("grassDark", "leaves", "leavesLight"))[n % 4 == 0][k])


@model("ol-below", INSIDE, sits="water")
def below(m, v):
    """What one sees over the brink: the face of the shelf, and the sea twelve metres down with small things on it."""
    # The face of the shelf under the brink, and the sea, twelve metres down, with crests on it.
    m.box(92, HIGH, 1.0).at(0, -HIGH + 0.3, BRINK - 0.5).paint("ruinDark")
    m.land([(-60, BRINK), (60, BRINK), (60, 64), (-60, 64)], -HIGH, -HIGH - 0.5).paint("deepWater")
    for i in range(44):
        m.box(m.between(0.8, 2.4), 0.05, 0.16).at(m.between(-44, 44), -HIGH + 0.03, m.between(BRINK + 6, 52)).paint(("lagoonSand", "choirFoam", "fishBlue")[i % 3])
    # Two isles far off, and a boat no longer than a thumb.
    for x, z, r in ((-30, 40, 2.6), (22, 45, 3.4)):
        m.lathe([(r * 1.3, -HIGH), (r, -HIGH + 0.5), (r * 0.3, -HIGH + 1.0)], 9).at(x, 0, z).paint("sand")
        m.lathe([(r * 0.8, -HIGH + 0.5), (r * 0.6, -HIGH + 1.3), (0.2, -HIGH + 1.6)], 8).at(x, 0, z).paint("grassDark")
    m.box(0.5, 0.2, 1.1).at(4, -HIGH, 40).paint("canvasRed")
    m.box(0.06, 1.0, 0.5).at(4, -HIGH, 40).paint("paintWhite")


def on_lake(name, variants=1, sits="ground"):
    return model(name, INSIDE, variants=variants, sits=sits)


@on_lake("ol-stairhead")
def stairhead(m, v):
    """The top of the stair: a small stone house over it, green on its roof."""
    m.box(2.4, 2.4, 2.0).at(0, 0, -0.6).paint("ruinStone")
    m.box(1.3, 2.0, 0.16).at(0, 0, 0.42).paint("voidBlack")
    for x in (-0.85, 0.85):
        m.box(0.36, 2.3, 0.4).at(x, 0, 0.4).paint("ruinDark")
    m.box(2.2, 0.36, 0.5).at(0, 2.1, 0.4).paint("ruinTop")
    m.box(2.7, 0.24, 2.3).at(0, 2.4, -0.5).paint("ruinMossTop")
    m.stands(2.4, 2.2, 0, -0.4)


@on_lake("ol-upper-hut")
def upper_hut(m, v):
    """The upper house, the same but for its roof, which is orange. In its window a lamp is lit at nine."""
    cottage(m, "coralOrange", "roofBlue")


# --- The two sisters ------------------------------------------------------------------


def sister(m, coat, apron, boots, side):
    legs(m, "clothGrey", boots)
    m.lathe([(0.36, 0.24), (0.31, 0.4), (0.25, HIP + 0.06)], 9).paint(coat)
    body(m, coat, width=0.48, depth=0.3, belt="rope")
    m.box(0.36, 0.5, 0.05).at(0, 0.34, 0.24).paint(apron)
    m.box(0.52, 0.12, 0.34).at(0, 0.98, 0).paint(apron)
    arm(m, side, coat, "skinTan", forward=70, bend=26)
    arm(m, -side, coat, "skinTan", forward=18, bend=40)


def sister_head(m, scarf, side):
    skull(m, "skinTan")
    eyes(m)
    hair_cap(m, "hairGrey", height=0.15, back=0.36)
    # The same bun, each on the side that the other sees it from.
    m.ball(0.16).at(side * 0.16, 0.5, -0.12).paint("hairGrey")
    m.box(HEAD + 0.06, 0.1, 0.48).at(0, 0.38, -0.02).paint(scarf)
    m.box(0.15, 0.13, 0.08).at(-side * 0.2, 0.38, 0.2).paint(scarf)
    m.box(0.18, 0.035, 0.02).at(0, 0.08, FRONT).paint("coralRed")
    for x in (-0.13, 0.13):
        m.box(0.12, 0.03, 0.03).at(x, 0.32, FRONT).paint("hairGrey")


@townsperson("patience-sill")
def patience(m, v):
    """Patience Sill, who lets go of the rope: a blue oilskin, and boots that have never been dry."""
    sister(m, "canvasBlue", "ivoryLight", "bootLeatherDark", 1)


@head_of("patience-sill")
def patience_head(m, v):
    sister_head(m, "canvasBlue", 1)


@townsperson("constance-sill")
def constance(m, v):
    """Constance Sill, who leans on the wheel: the same oilskin in orange, for one can see it from below."""
    sister(m, "coralOrange", "ivoryLight", "roofBlue", -1)


@head_of("constance-sill")
def constance_head(m, v):
    sister_head(m, "coralOrange", -1)
