"""
The two isles that are there at times only: Doubtful Isle, with fog for walls and a table laid
for one (task 5.14), and Brightfoot, at the top of the rainbow (task 5.55). With them the four
people who have to do with what comes and goes, and how Doubtful Isle looks from the sea.

The outlines are game data in packages/content/src/insides/fleetingInsides.json; what stands
where is in fleetingInsides.ts beside it.
"""

import json
import math
import os

from insides import DATA, Room, slab
from kit import grow, model
from townsfolk import FRONT, arm, beard, body, eyes, hair_cap, head_of, legs, skull, townsperson

with open(os.path.join(DATA, "fleetingInsides.json"), encoding="utf-8") as _file:
    ROOMS = json.load(_file)["rooms"]

DOUBTFUL, BRIGHT = "inside-doubtful", "inside-brightfoot"
SEVEN = ("paintRed", "mapleOrange", "lampYellow", "springTurf", "poolTurquoise", "canvasBlue", "nightViolet")


def ring(outline):
    return [tuple(p) for p in outline]


# --- Doubtful Isle -----------------------------------------------------------------------


@model("inside-doubtful-isle", DOUBTFUL, sits="water")
def doubtful_isle(m, v):
    """A lawn that somebody mows, on a rock that somebody dusts, and a jetty with one plank newer than the rest."""
    room = ROOMS["doubtful-isle"]
    isle = room["raised"]["isle"]
    edge, y = ring(isle["outline"]), isle["y"]
    m.land(grow(edge, 2.6), -1.3, -1.6, 1).paint("seabedDeep")
    m.land(m.uneven(grow(edge, 0.9), 4, 0.3), -0.1, -1.6, 0.8).paint("dropRock")
    m.land(grow(edge, 0.35), y - 0.28, -1).paint("slateViolet")
    m.land(grow(edge, 0.42), y, y - 0.3).paint("mossBlue")
    for i, (x, z, r) in enumerate(((-2, -1, 2.0), (3, -5, 2.2), (-5, -7.4, 1.6), (5.6, -1.4, 1.4), (1, -9.4, 1.6))):
        m.cylinder(r, 0.03, 9).turn(i * 21).at(x, y, z).paint(("grassDark", "mossBlueDark")[i % 2])
    # A path of round stones, from the jetty to the table and to the door.
    for x, z in ((0, 2.6), (0.4, 1.2), (1.2, -0.2), (2.2, -1.2), (-0.6, -1.2), (-1.8, -2.6), (-3, -4)):
        m.cylinder(0.42, 0.06, 7).turn(m.between(0, 50)).at(x, y, z).paint(m.pick(("moonWhite", "rockLight")))
    # The jetty.
    top = room["raised"]["jetty"]["y"]
    for i in range(9):
        m.box(2.5, 0.12, 0.68).at(0, top - 0.12, 2.98 + i * 0.75).paint("woodPale" if i == 5 else ("plank", "plankDark")[i % 2])
    for x in (-1.25, 1.25):
        for z in (4.6, 7, 9.2):
            m.cylinder(0.13, 2.9, 6).at(x, -1.9, z).paint("post")


def _bank(m, long, edge):
    """A bank of fog: rolls of it, one before another, in three flat tones."""
    n = max(2, round(long / 2.6))
    for i in range(n):
        x = -long / 2 + (i + 0.5) * long / n
        r = 1.5 + 0.35 * ((i * 7 + int(edge.x)) % 3)
        m.lathe([(r * 0.8, -0.6), (r, 0.2), (r * 0.9, 1.0), (r * 0.5, 1.7), (0, 1.95)], 7).at(x, 0, -0.4 - 0.4 * (i % 2)).paint(("choirPale", "choirMid")[(i + int(edge.z)) % 2])
    m.box(long * 1.06, 3.4, 0.4).at(0, -0.6, -2.0).paint("choirShade")


Room("fleetingInsides.json", "doubtful-isle", DOUBTFUL).walls(lambda m, long, high, edge: _bank(m, long, edge))


@model("doubtful-house", DOUBTFUL)
def doubtful_house(m, v):
    """A narrow house, a little too tidy: one lit window, a shut blue door with the mat straight, smoke that has only just been lit."""
    m.box(4.2, 0.3, 3.6).paint("rockLight")
    m.box(3.9, 2.9, 3.3).at(0, 0.3, 0).paint("wallBlue")
    for x in (-1.95, 1.95):
        m.box(0.18, 2.9, 3.4).at(x, 0.3, 0).paint("paintWhite")
    m.prism(4.7, 2.2, 4.0).at(0, 3.15, 0).paint("inkIndigo")
    m.prism(3.9, 1.8, 0.1).at(0, 3.2, 1.62).paint("wallBlue")
    m.box(0.95, 2.0, 0.12).at(-0.8, 0.3, 1.68).paint("paintBlue")
    m.box(1.15, 0.12, 0.2).at(-0.8, 2.3, 1.7).paint("paintWhite")
    m.ball(0.06).at(-0.48, 1.2, 1.76).paint("brass")
    m.box(1.1, 0.06, 0.5).at(-0.8, 0.02, 2.1).paint("crateDark")
    m.box(0.95, 0.95, 0.1).at(0.95, 1.15, 1.67).paint("windowLit").use("window")
    for w, h, x, y in ((1.15, 0.1, 0.95, 1.06), (1.15, 0.1, 0.95, 2.1), (0.07, 0.95, 0.95, 1.15), (0.95, 0.07, 0.95, 1.6)):
        m.box(w, h, 0.16).at(x, y, 1.7).paint("paintWhite")
    m.box(1.1, 0.24, 0.3).at(0.95, 0.82, 1.84).paint("plankDark")
    for i in range(4):
        m.ball(0.13).at(0.6 + i * 0.24, 1.0, 1.86).paint(("coralLavender", "blossom")[i % 2])
    m.cylinder(0.42, 0.42, 9).tilt(x=90).at(0, 3.9, 1.5).paint("windowLit").use("window")
    m.box(0.7, 1.9, 0.7).at(1.2, 3.7, -0.8).paint("ruinStone")
    m.box(0.86, 0.18, 0.86).at(1.2, 5.5, -0.8).paint("ruinTop")
    # An umbrella by the door. It is dry.
    m.cylinder(0.04, 0.95, 5).tilt(z=-8).at(-1.62, 0.02, 1.95).paint("bootLeatherDark")
    m.cone(0.14, 0.62, 6).at(-1.68, 0.2, 1.95).paint("clothPurple")
    m.stands(4.0, 3.4)


@model("doubtful-table", DOUBTFUL)
def doubtful_table(m, v):
    """A round table with a cloth on it, one chair pushed back, a cup that is full, and an empty plate."""
    m.cylinder(0.09, 0.72, 6).paint("trunk")
    m.lathe([(0.66, 0.42), (0.74, 0.74), (0.72, 0.8), (0, 0.8)], 10).paint("paintWhite")
    m.lathe([(0.75, 0.74), (0.75, 0.79), (0.6, 0.82), (0, 0.82)], 10).paint("lampSky")
    m.lathe([(0.24, 0), (0.33, 0.04), (0.25, 0.04), (0, 0.02)], 10).at(0.08, 0.82, 0.24).paint("porcelain")
    m.cylinder(0.11, 0.14, 8, 0.13).at(-0.32, 0.82, 0.02).paint("coralPink")
    m.cylinder(0.1, 0.02, 8).at(-0.32, 0.95, 0.02).paint("mapleOrange")
    m.ball(0.17).at(0.1, 0.82, -0.32).paint("paneTeal")
    m.box(0.2, 0.05, 0.05).at(0.3, 0.98, -0.32).paint("paneTeal")
    m.box(0.2, 0.13, 0.02).tilt(x=-14).at(0.42, 0.82, 0.06).paint("birchBark")
    m.box(0.13, 0.02, 0.02).at(0.42, 0.89, 0.07).paint("eye")
    with m.group() as chair:
        m.box(0.5, 0.07, 0.48).at(0, 0.44, 0).paint("canvasBlue")
        for x in (-0.2, 0.2):
            for z in (-0.19, 0.19):
                m.box(0.06, 0.44, 0.06).at(x, 0, z).paint("plank")
            m.box(0.06, 0.62, 0.06).at(x, 0.5, -0.21).paint("plank")
        m.box(0.46, 0.12, 0.05).at(0, 1.0, -0.21).paint("plank")
        m.box(0.46, 0.08, 0.05).at(0, 0.74, -0.21).paint("plank")
    chair.turn(-140).at(-0.72, 0, 0.95)
    m.stands(1.3)


@model("doubtful-lamp", DOUBTFUL)
def doubtful_lamp(m, v):
    """The lamp at the head of the jetty. It is trimmed every evening."""
    m.cylinder(0.09, 1.9, 6).paint("inkIndigo")
    m.box(0.42, 0.08, 0.42).at(0, 1.88, 0).paint("inkIndigo")
    m.box(0.3, 0.42, 0.3).at(0, 1.96, 0).paint("lantern").use("lamp")
    m.pyramid(0.52, 0.28, 0.52).at(0, 2.38, 0).paint("inkIndigo")
    m.light(0, 2.15, 0)
    m.stands(0.3)


@model("doubtful-gate", DOUBTFUL)
def doubtful_gate(m, v):
    """A garden gate with a bit of hedge on either side, and past it nothing but a lit path in the fog."""
    for side in (-1, 1):
        m.box(0.16, 1.5, 0.16).at(side * 0.72, 0, 0).paint("paintWhite")
        m.ball(0.12).at(side * 0.72, 1.48, 0).paint("paintWhite")
        m.box(0.9, 1.15, 0.6).at(side * 1.25, 0, 0).roughen(0.05).paint("steamGreen")
        m.box(0.8, 0.12, 0.5).at(side * 1.25, 1.12, 0).paint("steamBright")
    m.box(1.5, 0.1, 0.12).at(0, 1.9, 0).paint("paintWhite")
    for i in range(7):
        a = math.radians(-60 + i * 20)
        m.box(0.3, 0.1, 0.12).tilt(z=-math.degrees(a)).at(math.sin(a) * 0.76, 1.36 + math.cos(a) * 0.62, 0).paint("steamBright")
    with m.group() as gate:
        for i in range(5):
            m.box(0.1, 0.92, 0.05).at(0.12 + i * 0.28, 0.12, 0).paint("paintBlue")
        for y in (0.3, 0.78):
            m.box(1.24, 0.08, 0.07).at(0.66, y, 0).paint("paintBlue")
    gate.turn(52).at(-0.66, 0, 0)
    m.stands(3.0, 0.5)


@model("doubtful-seen", "islet-sea-marks", sits="water")
def doubtful_seen(m, v):
    """The isle from the sea: a hump, a roof, one window, and fog about its feet. As one comes nearer it is still that."""
    m.lathe([(8.5, -0.6), (8.0, 0.5), (5.8, 1.3), (0, 1.8)], 11).scale(1, 1, 0.72).paint("choirDeep")
    m.box(3.6, 3.0, 3.0).at(-1.6, 1.2, -0.6).paint("inkIndigo")
    m.prism(4.3, 2.1, 3.6).at(-1.6, 4.1, -0.6).paint("nightIceDark")
    m.box(0.6, 1.7, 0.6).at(-0.5, 4.8, -1.2).paint("inkIndigo")
    m.box(0.95, 0.95, 0.1).at(-0.9, 2.2, 0.93).paint("windowLit").use("lamp")
    m.light(-0.9, 2.6, 1.4)
    m.cylinder(0.2, 2.6, 6).at(3.6, 1.2, 0.4).paint("nightIceDark")
    m.ball(1.3).roughen(0.1).at(3.6, 3.0, 0.4).paint("choirDeep")
    for i in range(10):
        a = i / 10 * math.tau
        r = 2.2 + 0.5 * (i % 3)
        m.lathe([(r * 0.9, -0.5), (r, 0.2), (r * 0.7, 0.9), (0, 1.25)], 7).at(math.cos(a) * 8.6, 0, math.sin(a) * 6.4).paint(("choirMid", "choirPale")[i % 2])


# --- Brightfoot --------------------------------------------------------------------------


@model("inside-brightfoot-bow", BRIGHT, sits="water")
def bright_bow_ground(m, v):
    """Turf as pale as a new leaf on a cushion of cloud, cut through in seven coloured layers, and a pool like a drop."""
    room = ROOMS["brightfoot"]
    bow, pool = room["isles"]["bow"], room["pools"]["light"]
    edge, y, hole = ring(bow["outline"]), bow["y"], ring(pool["outline"])
    slab(m, grow(edge, 0.15), y, 0.35, [hole]).paint("springPale")
    slab(m, grow(edge, 0.0), y - 0.35, 0.3, [grow(hole, 0.05)]).paint("cloudWhite")
    for i, colour in enumerate(SEVEN):
        m.land(grow(edge, -0.25 - i * 0.55), y - 0.62 - i * 0.34, y - 0.98 - i * 0.34).paint(colour)
    m.land(grow(edge, -4.6), y - 3.0, y - 3.9).paint("cloudWhite")
    for i in range(14):
        a = i / 14 * math.tau
        x, z = math.cos(a) * 9.4, math.sin(a) * 8.4
        r = m.between(1.7, 2.6)
        m.ball(r, 1).roughen(0.06).at(x, y - 5.4 + 0.5 * (i % 3), z).paint(("cloudWhite", "cloudBlue", "cloudWhite", "blossomLight")[i % 4])
    # The rim of the pool.
    for i, (x, z) in enumerate(hole):
        nx, nz = hole[(i + 1) % len(hole)]
        long = math.hypot(nx - x, nz - z)
        m.box(long + 0.12, 0.12, 0.3).turn(-math.degrees(math.atan2(nz - z, nx - x))).at((x + nx) / 2 * 1.02, y - 0.03, (z + nz + 7.2) / 2 * 1.02 - 3.6).paint(SEVEN[i % 7])
    m.land(grow(hole, 0.2), y - 0.6, y - 0.9).paint("cloudBlue")
    for i in range(14):
        a, r = i * 2.4, 6.4 + (i % 5) * 0.9
        x, z = math.cos(a) * r, math.sin(a) * r * 0.86
        m.cylinder(m.between(0.3, 0.7), 0.03, 6).at(x, y, z).paint(m.pick(("springTurf", "birchLeafPale", "blossomLight")))


@model("bright-spool", BRIGHT)
def bright_spool(m, v):
    """The spool that the rainbow is wound on, on its side in a cradle, with a crank and seven bands of colour."""
    for x in (-1.15, 1.15):
        for z in (-0.5, 0.5):
            m.box(0.14, 1.35, 0.14).tilt(x=20 if z < 0 else -20).at(x, 0, z).paint("woodPale")
        m.box(0.16, 0.2, 1.2).at(x, 0.1, 0).paint("plank")
    with m.group() as spool:
        m.cylinder(0.95, 0.14, 12).at(0, -1.06, 0).paint("woodPale")
        m.cylinder(0.95, 0.14, 12).at(0, 0.92, 0).paint("woodPale")
        for i, colour in enumerate(SEVEN):
            m.cylinder(0.72, 0.262, 12).at(0, -0.92 + i * 0.263, 0).paint(colour)
        m.cylinder(0.12, 2.9, 7).at(0, -1.45, 0).paint("brass")
    spool.tilt(z=90).at(0, 1.3, 0)
    m.box(0.1, 0.6, 0.12).at(1.5, 0.78, 0).paint("iron")
    m.box(0.34, 0.1, 0.1).at(1.68, 0.78, 0).paint("paintRed")
    # An end of violet that has come loose.
    m.box(0.22, 0.04, 1.2).tilt(x=26).at(-0.8, 0.3, 1.1).paint("nightViolet")
    m.stands(2.6, 1.5)


@model("bright-bow", BRIGHT)
def bright_bow(m, v):
    """Where the bow itself comes out of the ground: seven bands, side by side, up and over the edge of the sky."""
    for i, colour in enumerate(SEVEN):
        r = 7.6 - i * 0.42
        steps = 9
        rings = []
        for k in range(steps):
            a = math.pi - k / (steps - 1) * 1.75
            x, y = 7.0 + math.cos(a) * r, math.sin(a) * r
            nx, ny = math.cos(a) * 0.21, math.sin(a) * 0.21
            rings.append([(x - nx, y - ny, -0.22), (x + nx, y + ny, -0.22), (x + nx, y + ny, 0.22), (x - nx, y - ny, 0.22)])
        m.loft(rings).at(-1.5, -0.15, -0.6).paint(colour).use("flame")
    for i in range(6):
        m.ball(0.55 + 0.12 * (i % 2)).at(-2.2 + i * 0.75, -0.25, 0.1 - 0.9 * (i % 2)).paint(("cloudWhite", "cloudBlue")[i % 2])
    m.stands(4.2, 1.4)


@model("bright-foot", BRIGHT)
def bright_foot(m, v):
    """The way down: a ring of seven coloured stones let into the turf, with a glow in the middle."""
    for i in range(14):
        a = i / 14 * math.tau
        m.box(0.5, 0.07, 0.3).turn(90 - math.degrees(a)).at(math.cos(a) * 1.15, 0, math.sin(a) * 1.15).paint(SEVEN[i % 7])
    m.cylinder(0.9, 0.05, 12).paint("cloudWhite")
    m.cylinder(0.6, 0.07, 12).paint("lampYellow").use("window")
    m.stands(0)


@model("bright-tuft", BRIGHT, variants=2)
def bright_tuft(m, v):
    """What grows up there: flowers in all seven, on stalks that lean the way the bow goes."""
    for i in range(7):
        a = i * 2.4
        x, z = math.cos(a) * 0.14 * i, math.sin(a) * 0.14 * i
        tall = 0.34 + 0.12 * (i % 3) + 0.14 * v
        m.box(0.05, tall, 0.05).tilt(z=-10).at(x, 0, z).paint("springTurfDark")
        m.box(0.2, 0.08, 0.2).turn(i * 27).at(x + 0.06, tall - 0.02, z).paint(SEVEN[i])
        m.box(0.08, 0.05, 0.08).at(x + 0.06, tall + 0.06, z).paint("cloudWhite")
    m.stands(0)


# --- Who has to do with it ---------------------------------------------------------------


@townsperson("hollis")
def hollis(m, v):
    """Hollis Tally: long and thin, a green waistcoat, chalk behind everything, and a knotted cord in his hand."""
    legs(m, "bootLeather", "bootLeatherDark", leg=0.16)
    body(m, "ivory", width=0.44, depth=0.28, belt="bootLeatherDark")
    for x in (-0.15, 0.15):
        m.box(0.15, 0.6, 0.31).at(x, 0.62, 0).paint("steamGreen")
    for y in (0.72, 0.9, 1.06):
        m.box(0.05, 0.05, 0.03).at(0.06, y, 0.16).paint("mapleGold")
    m.box(0.1, 0.14, 0.04).at(-0.15, 0.96, 0.16).paint("paintWhite")
    arm(m, -1, "ivory", "skinMid", width=0.44, forward=62, bend=16)
    hand = arm(m, 1, "ivory", "skinMid", width=0.44, forward=30, bend=60)
    with hand:
        m.box(0.03, 0.62, 0.03).at(0, -0.66, 0.05).paint("rope")
        for i in range(4):
            m.box(0.08, 0.06, 0.08).at(0, -0.6 + i * 0.15, 0.05).paint("canvasRed")


@head_of("hollis")
def hollis_head(m, v):
    skull(m, "skinMid")
    eyes(m, height=0.08)
    hair_cap(m, "hairGrey", height=0.1, back=0.24)
    beard(m, "hairGrey", 0.3)
    m.cone(0.36, 0.34, 9).at(0, 0.42, 0).paint("mapleOrange")
    m.cylinder(0.38, 0.05, 9).at(0, 0.42, 0).paint("maple")
    m.box(0.05, 0.05, 0.24).at(0.26, 0.24, 0.02).paint("paintWhite")


@townsperson("fenella")
def fenella(m, v):
    """Fenella Gage: ten years old, in a yellow coat to her ankles, boots a size too big, and a glass tube held up high."""
    legs(m, "clothNavy", "paintRed", leg=0.2)
    body(m, "clothMustard", width=0.44, depth=0.32)
    m.box(0.56, 0.56, 0.42).at(0, 0.28, 0).paint("clothMustard")
    m.box(0.05, 0.86, 0.03).at(0, 0.32, 0.215).paint("sunGold")
    for y in (0.5, 0.74, 0.98):
        m.box(0.07, 0.07, 0.03).at(0.08, y, 0.22).paint("paintWhite")
    arm(m, -1, "clothMustard", "skinDark", width=0.44, forward=12, bend=20)
    hand = arm(m, 1, "clothMustard", "skinDark", width=0.44, forward=120, bend=30)
    with hand:
        m.box(0.1, 0.42, 0.1).tilt(x=180).at(0, -0.14, 0.04).paint("glassPale")
        m.box(0.08, 0.2, 0.08).tilt(x=180).at(0, -0.14, 0.09).paint("poolDeep")


@head_of("fenella")
def fenella_head(m, v):
    skull(m, "skinDark")
    eyes(m, height=0.13)
    hair_cap(m, "hairDark", height=0.12, back=0.3)
    m.cylinder(0.4, 0.05, 10).at(0, 0.38, -0.02).paint("clothMustard")
    m.lathe([(0.28, 0), (0.27, 0.14), (0.14, 0.24), (0, 0.25)], 9).at(0, 0.41, 0).paint("sunGold")
    for x in (-0.27, 0.27):
        m.ball(0.1).at(x, -0.02, -0.06).paint("hairDark")
    m.box(0.16, 0.05, 0.03).at(0, 0.06, FRONT).paint("paintWhite")


@townsperson("nan-loomey")
def nan_loomey(m, v):
    """Nan Loomey: round, wrapped up in a shawl of many greys, with a lamp lifted to look out over the water."""
    m.box(0.62, 0.5, 0.48).at(0, 0.02, 0).paint("clothPurple")
    m.box(0.3, 0.08, 0.2).at(-0.15, 0, 0.2).paint("bootLeatherDark")
    m.box(0.3, 0.08, 0.2).at(0.15, 0, 0.2).paint("bootLeatherDark")
    body(m, "clothPurple", width=0.56, depth=0.38)
    m.box(0.68, 0.32, 0.48).at(0, 0.92, 0).paint("snowLilac")
    m.box(0.5, 0.3, 0.44).at(0, 0.66, 0.02).paint("snowViolet")
    m.box(0.16, 0.14, 0.05).at(0, 1.02, 0.25).paint("brass")
    arm(m, 1, "snowLilac", "skinLight", width=0.6, forward=30, bend=70)
    hand = arm(m, -1, "snowLilac", "skinLight", width=0.6, forward=84, bend=24)
    with hand:
        m.box(0.03, 0.14, 0.03).at(0, -0.2, 0.05).paint("iron")
        m.box(0.2, 0.05, 0.2).at(0, -0.24, 0.05).paint("iron")
        m.box(0.15, 0.2, 0.15).at(0, -0.43, 0.05).paint("lantern").use("lamp")
        m.box(0.2, 0.05, 0.2).at(0, -0.48, 0.05).paint("iron")


@head_of("nan-loomey")
def nan_loomey_head(m, v):
    skull(m, "skinLight")
    eyes(m, height=0.09)
    hair_cap(m, "hairGrey", height=0.13, back=0.28)
    m.ball(0.17).at(0, 0.44, -0.12).paint("hairGrey")
    for x in (-0.11, 0.11):
        for y in (0.13, 0.29):
            m.box(0.17, 0.03, 0.03).at(x, y, FRONT + 0.02).paint("brass")
        for side in (-0.08, 0.08):
            m.box(0.03, 0.16, 0.03).at(x + side, 0.14, FRONT + 0.02).paint("brass")
    m.box(0.1, 0.05, 0.03).at(0, 0.05, FRONT).paint("coralRed")
    for x in (-0.17, 0.17):
        m.box(0.08, 0.06, 0.02).at(x, 0.09, FRONT).paint("blush")


@townsperson("orrin-skein")
def orrin_skein(m, v):
    """Orrin Skein: broad, in white overalls with every colour on them, and a loop of indigo over his arm."""
    legs(m, "paintWhite", "bootLeatherLight", leg=0.21)
    body(m, "canvasBlue", width=0.58, depth=0.34)
    m.box(0.62, 0.5, 0.38).at(0, 0.44, 0).paint("paintWhite")
    m.box(0.36, 0.3, 0.04).at(0, 0.86, 0.18).paint("paintWhite")
    for x in (-0.15, 0.15):
        m.box(0.08, 0.32, 0.37).at(x, 0.94, 0).paint("paintWhite")
    for i, colour in enumerate(SEVEN):
        m.box(0.09, 0.08, 0.03).at(-0.24 + i * 0.08, 0.5 + 0.13 * ((i * 3) % 4), 0.195).paint(colour)
    arm(m, -1, "canvasBlue", "skinTan", width=0.6, forward=22, bend=30)
    hand = arm(m, 1, "canvasBlue", "skinTan", width=0.6, forward=20, bend=74)
    with hand:
        for i, colour in enumerate(("nightDeep", "nightViolet", "nightDeep")):
            m.box(0.08, 0.46, 0.22).at(-0.09 + i * 0.09, -0.3, 0).paint(colour)


@head_of("orrin-skein")
def orrin_skein_head(m, v):
    skull(m, "skinTan")
    eyes(m, height=0.1)
    hair_cap(m, "hairGinger", height=0.1, back=0.2)
    beard(m, "hairGinger", 0.16)
    m.cylinder(0.3, 0.14, 9).at(0, 0.42, 0).paint("paintWhite")
    m.box(0.44, 0.06, 0.2).at(0, 0.42, 0.26).paint("paneRose")
    m.box(0.1, 0.06, 0.02).at(0.14, 0.12, FRONT + 0.01).paint("springTurf")
