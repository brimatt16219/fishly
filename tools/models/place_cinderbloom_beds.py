"""
Cinderbloom Beds (task 4.12): a walled garden on an islet of warm grey ash,
where flowers grow that are half ember. In the middle is a round pool, and
beside it a bed of each player's own.

Its outlines are in packages/content/src/places/cinderbloomBeds.json and where
everything stands is in cinderbloomBeds.ts beside it. What grows in a player's
own bed is put there by the page (apps/client/src/cinderbloom).
"""

import math

from kit import grow, model
from near_kit import outline, ring, sea_floor, shapes

_SHAPE = shapes("cinderbloomBeds")
GROUP = "islet-cinderbloom-beds"
ASH = 0.6
LIP, WATER = 0.36, 0.22
RADIUS = _SHAPE["wall"]["radius"]
GATE = _SHAPE["wall"]["gate"]


def garden(name, variants=1, sits="ground"):
    return model(name, GROUP, variants=variants, sits=sits)


def around(turn, radius):
    """A spot round the middle: 0 degrees is +z, on by way of +x."""
    a = math.radians(turn)
    return radius * math.sin(a), radius * math.cos(a)


def block(m, turn, half, near, far, low, high, colour, lean=0.0):
    """A stone of a round wall, from one angle to the next."""
    spot = lambda t, r, y: (around(t, r)[0], y, around(t, r)[1])
    return m.loft(
        [
            [spot(turn - half, near, low), spot(turn + half, near, low), spot(turn + half, far, low), spot(turn - half, far, low)],
            [spot(turn - half, near + lean, high), spot(turn + half, near + lean, high), spot(turn + half, far - lean, high), spot(turn - half, far - lean, high)],
        ]
    ).paint(colour)


@garden("isle-cinderbloom-beds", sits="water")
def isle_cinderbloom_beds(m, v):
    ash = m.uneven(outline(_SHAPE["land"]["ash"]), 2.4, 0.18)
    m.land(ash, ASH, -1.1, 1.4).paint("ashWarm")
    m.land(grow(ash, 0.5), 0.14, -1.2, 1.2).paint("ashDark")
    m.land(ring(RADIUS + 0.1, 28), ASH + 0.02, 0.1).paint("ashLight")
    # The walk round the pool and out to the gate, raked, with stepping slabs.
    m.land(ring(3.95, 24), ASH + 0.035, 0.1).paint("ashWarm")
    for i in range(26):
        a = i / 26 * 360
        x, z = around(a, 3.3 + 0.12 * (i % 2))
        m.box(0.62, 0.06, 0.5).at(x, ASH + 0.02, z).turn(a + m.between(-8, 8)).paint("gardenWallTop" if i % 3 else "gardenWall")
    for i in range(8):
        x, z = around(GATE["turn"] * (1 - i * 0.02), 4.3 + i * 0.92)
        m.box(0.95, 0.06, 0.62).at(x + m.between(-0.08, 0.08), ASH + 0.02, z).turn(GATE["turn"] + m.between(-9, 9)).paint(
            "gardenWallTop" if i % 2 else "gardenWall"
        )
    # Drifts of ash outside the wall, and a warm crack or two that never quite closed.
    for turn, r, across, deep in ((40, 10.2, 1.5, 0.8), (100, 10.0, 1.9, 0.9), (205, 10.1, 2.2, 0.8), (290, 10.2, 1.8, 0.9)):
        x, z = around(turn, r)
        a = math.radians(turn)
        drift = [(x + px * across * math.cos(a) + pz * deep * math.sin(a), z - px * across * math.sin(a) + pz * deep * math.cos(a)) for px, pz in m.uneven(ring(1, 9), 9, 0.14)]
        m.land(drift, ASH + 0.14, ASH - 0.1, 0.35).paint("ashLight")
    for turn, r in ((66, 10.4), (74, 9.9), (228, 10.6), (236, 10.0), (322, 10.2), (330, 9.8)):
        x, z = around(turn, r)
        m.box(0.8, 0.03, 0.1).at(x, ASH, z).turn(turn * 3).paint("coralOrange").use("flame")
        m.box(1.0, 0.02, 0.22).at(x, ASH, z).turn(turn * 3).paint("ashDark")
    sea_floor(m, ash, 1.6, 5, "ashDark", "dropRock")


@garden("ash-wall", 4)
def ash_wall(m, v):
    """
    The wall, in four quarters that stand round one middle: high at the back, where vines of
    ember hang over it, and low in front, so that all of the garden is seen.
    """
    count = 32
    for i in range(count // 4 * v, count // 4 * (v + 1)):
        turn = (i + 0.5) / count * 360
        off = abs((turn - GATE["turn"] + 180) % 360 - 180)
        if off < GATE["half"]:
            continue
        # The first camera looks from 45 degrees.
        away = (1 - math.cos(math.radians(turn - 45))) / 2
        high = 0.55 + 1.25 * away + 0.1 * (i % 2)
        half = 360 / count / 2
        rows = max(1, round(high / 0.95))
        for k in range(rows):
            low, top = high * k / rows, high * (k + 1) / rows
            block(m, turn, half - 0.14, RADIUS - 0.24, RADIUS + 0.24, low, top - 0.02, ("gardenWall", "ashDark", "gardenWallTop")[(i * 2 + k) % 3], 0.015)
        block(m, turn, half + 0.1, RADIUS - 0.32, RADIUS + 0.32, high - 0.01, high + 0.12, "gardenWallTop")
        if away > 0.5:
            for k in range(2):
                x, z = around(turn + (k - 0.5) * 5.2, RADIUS - 0.34)
                drop = m.between(0.35, 0.95)
                m.box(0.08, drop, 0.06).at(x, high + 0.08 - drop, z).paint("cinderLeaf").use("leaves")
                m.pyramid(0.2, 0.2, 0.2).at(x, high - drop, z).paint("emberPetal" if k % 2 else "emberGold").use("flame")
    if v == 0:
        # Two posts at the gate, each with a coal on it.
        for side in (-1, 1):
            x, z = around(GATE["turn"] + side * (GATE["half"] - 0.6), RADIUS)
            m.box(0.52, 1.5, 0.52).at(x, 0, z).turn(GATE["turn"]).paint("gardenWall")
            m.box(0.66, 0.16, 0.66).at(x, 1.5, z).turn(GATE["turn"]).paint("gardenWallTop")
            m.ball(0.2, 1).at(x, 1.64, z).paint("emberGold").use("lamp")


@garden("bloom-pool")
def bloom_pool(m, v):
    """The pool: a rim of worn stone, and warm water over tiles that were some other garden's once."""
    for i in range(18):
        block(m, i * 20, 9.6, 2.1, 2.62, 0, LIP, "gardenWallTop" if i % 2 else "gardenWall", 0.03)
    for by, y, colour in ((2.14, -0.05, "emberFilm"), (1.8, -0.04, "poolMint"), (1.35, -0.03, "poolTurquoise"), (0.75, -0.02, "poolDeep")):
        m.land(ring(by, 18), WATER + y, WATER - 0.4).paint(colour)
    for i in range(6):
        x, z = around(i * 60 + 15, 1.05)
        m.box(0.2, 0.02, 0.2).at(x, WATER - 0.02, z).turn(i * 60 + 45).paint("poolMint")


def ember_flower(m, x, z, high, colour, heart, size=0.16, kind=0, y=0.12):
    """One flower of the gardener's: a dark stem, a head that burns, day and night, and a brighter heart."""
    m.cylinder(0.05, high, 3).at(x, y, z).paint("cinderStem").use("leaves")
    top = y + high
    if kind == 0:
        m.cylinder(size * 0.4, size, 5, top=size).at(x, top, z).paint(colour).use("flame")
        m.pyramid(size, size * 0.4, size).at(x, top + size, z).paint(heart).use("flame")
    elif kind == 1:
        # A bell, hanging.
        m.cylinder(size, size * 1.2, 5, top=size * 0.3).at(x, top - size * 0.4, z).paint(colour).use("flame")
        m.pyramid(size * 0.7, -size * 0.5, size * 0.7).at(x, top - size * 0.4, z).paint(heart).use("flame")
    elif kind == 2:
        # A spike of small ones.
        for k in range(3):
            m.pyramid(size * (1.35 - k * 0.3), size * 0.95, size * (1.35 - k * 0.3)).at(x, top + (k - 1) * size * 0.8, z).turn(k * 45).paint(colour if k % 2 else heart).use("flame")
    else:
        # A flat daisy, facing up.
        m.cylinder(size * 1.2, 0.05, 5).at(x, top, z).paint(colour).use("flame")
        m.pyramid(size * 0.9, size * 0.4, size * 0.9).at(x, top + 0.05, z).paint(heart).use("flame")


BLOOMS = (
    ("emberPetal", "emberWhite", 0, 0.55),
    ("emberGold", "coralRed", 3, 0.4),
    ("emberRose", "emberWhite", 1, 0.75),
    ("coralRed", "emberGold", 2, 0.6),
    ("emberWhite", "emberPetal", 0, 0.45),
    ("coralOrange", "coralRed", 2, 0.75),
    ("coralYellow", "emberPetal", 3, 0.35),
)


@garden("bloom-bed", len(BLOOMS))
def bloom_bed(m, v):
    """A bed between the walk and the wall, about the garden's middle: dark soil, a kerb, and rows of one kind."""
    colour, heart, kind, high = BLOOMS[v]
    near, far, half = 4.35, 7.35, 15.5
    block(m, 0, half, near, far, 0, 0.12, "cinderStem")
    for t in range(4):
        turn = -half + (t + 0.5) * half * 2 / 4
        block(m, turn, half / 4 - 0.2, near - 0.16, near + 0.06, 0, 0.2, "gardenWallTop" if t % 2 else "gardenWall")
    for side in (-1, 1):
        for k in range(3):
            x, z = around(side * (half + 0.6), near + 0.5 + k * 1.0)
            m.box(0.2, 0.18, 0.94).at(x, 0, z).turn(side * half).paint("gardenWall" if k % 2 else "gardenWallTop")
    rows = 4
    for r in range(rows):
        radius = near + 0.5 + r * (far - near - 0.75) / (rows - 1)
        count = min(4, 3 + r)
        for i in range(count):
            turn = -half + (i + 0.5 + (0.0 if r % 2 else 0.12)) * half * 2 / count
            x, z = around(turn, radius)
            ember_flower(m, x, z, high * m.between(0.8, 1.2) * (0.85 + 0.12 * r), colour if m.between(0, 1) < 0.86 else heart, heart, m.between(0.19, 0.27), kind)


@garden("own-bed")
def own_bed(m, v):
    """The bed that is each player's own: a kerb of pale stone, raked soil, and a slate to say so."""
    m.lathe([(1.0, 0), (0.98, 0.16)], 12).scale(1.25, 1, 0.92).paint("cinderStem")
    for i in range(16):
        a = i / 16 * math.tau
        m.box(0.42, 0.26, 0.24).at(1.28 * math.cos(a), 0, 0.96 * math.sin(a)).turn(90 - math.degrees(math.atan2(0.96 * math.sin(a), 1.28 * math.cos(a)))).paint(
            "ivoryLight" if i % 2 else "ashLight"
        )
    for x in (-0.6, -0.2, 0.2, 0.6):
        m.box(0.07, 0.03, 1.1).at(x, 0.15, 0).paint("bogWood")
    m.box(0.08, 0.95, 0.08).at(1.28, 0, 0.78).tilt(z=-5).paint("post")
    m.box(0.52, 0.34, 0.06).at(1.32, 0.6, 0.84).tilt(z=-5).paint("clothGrey")
    m.box(0.3, 0.05, 0.03).at(1.3, 0.8, 0.875).tilt(z=-5).paint("ivoryLight")
    m.box(0.2, 0.05, 0.03).at(1.28, 0.69, 0.875).tilt(z=-5).paint("emberGold")


@garden("own-sprout", 3)
def own_sprout(m, v):
    """What is in a player's bed before it flowers: a scale stood in a mound, a sprout, and a fat bud."""
    m.cone(0.34, 0.16, 8).paint("cinderStem")
    if v == 0:
        with m.group() as scale:
            m.lathe([(0.02, 0), (0.2, 0.14), (0.17, 0.3), (0.04, 0.36)], 7).scale(1, 1, 0.3).paint("glassWhite").use("tint")
            m.box(0.07, 0.12, 0.03).at(-0.05, 0.14, 0.05).paint("sparkWhite")
        scale.at(0, 0.08, 0).tilt(z=12)
    else:
        high = 0.42 if v == 1 else 0.85
        m.box(0.09, high, 0.09).at(0, 0.1, 0).paint("cinderStem").use("leaves")
        for k in range(2 if v == 1 else 4):
            a = k * 2.3
            m.box(0.36, 0.05, 0.13).tilt(z=26).turn(math.degrees(a)).at(0.15 * math.cos(a), 0.2 + k * 0.16, -0.15 * math.sin(a)).paint("cinderLeaf").use("leaves")
        size = 0.1 if v == 1 else 0.2
        m.lathe([(size * 0.4, 0), (size, size), (size * 0.8, size * 1.8), (0.02, size * 2.6)], 7).at(0, high + 0.06, 0).paint("emberPetal").use("tint")
        m.box(size * 0.5, size * 1.2, 0.04).at(0, high + 0.12, size * 0.86).paint("emberGold").use("flame")


@garden("own-flower", 4)
def own_flower(m, v):
    """The four that a scale can grow into, each as tall as a child or taller: Sootpoppy, Wickbell, Cinderposy, Kindlecrown."""
    m.cone(0.4, 0.18, 8).paint("cinderStem")
    leaf = lambda a, y, long, wide=0.18: m.box(long, 0.05, wide).tilt(z=24).turn(math.degrees(a)).at(long * 0.42 * math.cos(a), y, -long * 0.42 * math.sin(a)).paint("cinderLeaf").use("leaves")
    if v == 0:
        # Broad cups, black at the heart.
        for x, z, high, size in ((0, 0, 0.95, 0.34), (-0.36, 0.14, 0.62, 0.24), (0.36, -0.1, 0.7, 0.22)):
            m.box(0.08, high, 0.08).at(x, 0.05, z).paint("cinderStem").use("leaves")
            m.lathe([(size * 0.25, 0), (size, size * 0.6), (size * 1.05, size * 0.95)], 7).at(x, high, z).paint("emberPetal").use("tint")
            m.cylinder(size * 0.72, 0.04, 7).at(x, high + size * 0.86, z).paint("emberRose").use("trim")
            m.ball(size * 0.34, 1).at(x, high + size * 0.72, z).paint("eye")
        for k in range(4):
            leaf(k * 1.6, 0.25 + 0.08 * k, 0.5)
    elif v == 1:
        # A crook hung with bells, each with a flame for a clapper.
        points = [(0, 0.05), (-0.05, 0.6), (-0.02, 1.15), (0.2, 1.5), (0.55, 1.52), (0.82, 1.3)]
        for (x0, y0), (x1, y1) in zip(points, points[1:]):
            long = math.hypot(x1 - x0, y1 - y0) + 0.05
            m.box(0.09, long, 0.09).tilt(z=-math.degrees(math.atan2(x1 - x0, y1 - y0))).at(x0, y0, 0).paint("cinderStem").use("leaves")
        for x, y, size in ((0.16, 1.42, 0.2), (0.5, 1.46, 0.24), (0.82, 1.26, 0.2), (-0.14, 0.86, 0.15)):
            m.lathe([(size * 1.1, 0), (size * 0.85, size * 0.7), (size * 0.2, size * 1.5)], 7).at(x, y - size * 1.6, 0.03).paint("emberPetal").use("tint")
            m.lathe([(size * 1.18, -0.03), (size * 1.12, 0.05)], 7).at(x, y - size * 1.6, 0.03).paint("emberRose").use("trim")
            m.ball(size * 0.36, 1).at(x, y - size * 2.05, 0.03).paint("emberGold").use("flame")
        for k in range(4):
            leaf(k * 1.7 + 0.6, 0.18 + 0.1 * k, 0.55)
    elif v == 2:
        # A round head of many small ones, like a posy tied at a fair.
        m.box(0.12, 0.95, 0.12).at(0, 0.05, 0).paint("cinderStem").use("leaves")
        for k in range(5):
            leaf(k * 1.3, 0.2 + 0.13 * k, 0.55, 0.2)
        m.ball(0.4, 1).at(0, 0.9, 0).paint("cinderLeaf").use("leaves")
        for i in range(12):
            y = 1 - (i + 0.5) / 12 * 1.5
            r = math.sqrt(max(0, 1 - y * y))
            a = i * 2.4
            spot = (0.46 * r * math.cos(a), 1.26 + 0.46 * y, 0.46 * r * math.sin(a))
            m.ball(0.19, 1).at(spot[0], spot[1], spot[2]).paint("emberPetal" if i % 3 else "emberRose").use("tint" if i % 3 else "trim")
            m.pyramid(0.13, 0.12, 0.13).at(spot[0] * 1.36, spot[1] + 0.14 + 0.1 * y, spot[2] * 1.36).paint("emberGold").use("flame")
    else:
        # A crown of long flames, one tier in another, on a stem as thick as a wrist.
        m.lathe([(0.13, 0), (0.09, 0.5), (0.11, 1.05)], 6).at(0, 0.05, 0).paint("cinderStem").use("leaves")
        for k in range(6):
            leaf(k * 1.05, 0.15 + 0.08 * k, 0.75, 0.22)
        for tier, (count, out, high, slot, colour) in enumerate(((8, 0.62, 0.62, "tint", "emberPetal"), (7, 0.4, 0.85, "trim", "emberRose"), (5, 0.18, 1.0, "flame", "emberGold"))):
            for i in range(count):
                a = (i + tier * 0.5) / count * math.tau
                x, z = math.cos(a), math.sin(a)
                wide = 0.17 - tier * 0.03
                foot = [(0.1 * x - wide * z, 1.02, 0.1 * z + wide * x), (0.1 * x + wide * z, 1.02, 0.1 * z - wide * x), (0.02 * x, 1.0, 0.02 * z)]
                mid = [(out * x - wide * 1.1 * z, 1.05 + high * 0.5, out * z + wide * 1.1 * x), (out * x + wide * 1.1 * z, 1.05 + high * 0.5, out * z - wide * 1.1 * x), ((out - 0.08) * x, 1.05 + high * 0.5, (out - 0.08) * z)]
                tip = [((out * 0.86) * x, 1.05 + high, (out * 0.86) * z)] * 3
                m.loft([foot, mid, tip]).paint(colour).use(slot)
        m.ball(0.12, 1).at(0, 1.35, 0).paint("sparkWhite").use("flame")


@garden("potting-shed")
def potting_shed(m, v):
    """Half a shed and half a stove: the gardener keeps the seedlings warm and sleeps where there is room."""
    m.box(2.5, 0.14, 1.9).paint("gardenWall")
    m.box(2.3, 1.5, 1.6).at(0, 0.1, -0.05).paint("cinderLeaf")
    for i in range(5):
        m.box(0.42, 1.5, 0.08).at(-0.92 + i * 0.46, 0.1, 0.77).paint("ashDark" if i % 2 else "gardenWall")
    m.box(0.72, 1.32, 0.1).at(-0.55, 0.12, 0.82).paint("roofBlue")
    m.box(0.08, 0.1, 0.06).at(-0.3, 0.72, 0.89).paint("brass")
    m.box(0.8, 0.62, 0.08).at(0.52, 0.62, 0.82).paint("window").use("window")
    m.box(0.06, 0.62, 0.1).at(0.52, 0.62, 0.82).paint("woodPale")
    m.box(0.98, 0.1, 0.32).at(0.52, 0.5, 0.92).paint("woodPale")
    for i, x in enumerate((0.2, 0.5, 0.82)):
        m.ball(0.1, 1).at(x, 0.6, 0.96).paint(("emberPetal", "emberGold", "emberRose")[i]).use("glow")
    m.prism(2.0, 0.85, 2.9).turn(90).at(0, 1.58, 0).paint("roofDark")
    m.prism(1.55, 0.8, 2.6).turn(90).at(0, 1.72, 0).paint("roof")
    m.box(0.4, 1.1, 0.4).at(0.8, 1.7, -0.3).paint("kilnBrick")
    m.box(0.52, 0.12, 0.52).at(0.8, 2.75, -0.3).paint("rockDark")
    m.box(0.22, 0.28, 0.22).at(-1.02, 1.12, 0.94).paint("lantern").use("lamp")
    m.light(-1.0, 1.25, 1.02)


@garden("ash-barrow")
def ash_barrow(m, v):
    m.loft([[(-0.3, 0.3, -0.4), (0.3, 0.3, -0.4), (0.3, 0.3, 0.4), (-0.3, 0.3, 0.4)], [(-0.45, 0.7, -0.62), (0.45, 0.7, -0.62), (0.45, 0.7, 0.55), (-0.45, 0.7, 0.55)]]).paint("canvasBlue")
    m.cone(0.42, 0.3, 8).at(0, 0.66, -0.04).paint("ashLight")
    m.ball(0.09, 1).at(0.12, 0.85, 0.05).paint("emberGold").use("flame")
    m.cylinder(0.24, 0.12, 9).tilt(z=90).at(0.06, 0.24, -0.72).paint("iron")
    for x in (-0.3, 0.3):
        m.box(0.07, 0.07, 1.5).at(x, 0.42, 0.42).tilt(x=8).paint("woodPale")
        m.box(0.07, 0.4, 0.07).at(x, 0, 0.42).paint("post")


@garden("scale-basket", 2)
def scale_basket(m, v):
    """Shed scales, sorted: every colour that ever swam past."""
    m.lathe([(0.3, 0), (0.4, 0.3), (0.42, 0.36)], 9).paint("rope")
    m.cylinder(0.36, 0.06, 9).at(0, 0.3, 0).paint("woodPale")
    colours = ("fishSilver", "coralPink", "poolTurquoise", "sunGold", "coralLavender", "fishBlue")
    for i in range(9):
        a = i * 2.4
        r = 0.09 * math.sqrt(i) * 1.1
        m.cylinder(0.11, 0.03, 6).tilt(x=m.between(-35, 35), z=m.between(-35, 35)).at(r * math.cos(a), 0.36 + 0.02 * (i % 3), r * math.sin(a)).paint(colours[(i + v) % 6])


@garden("scare-gull")
def scare_gull(m, v):
    """To keep the gulls off. One is sitting on it."""
    m.box(0.09, 1.7, 0.09).paint("post")
    m.box(1.3, 0.08, 0.08).at(0, 1.25, 0).paint("post")
    m.box(0.6, 0.6, 0.24).at(0, 0.78, 0).paint("canvasRed")
    for x in (-0.48, 0.48):
        m.box(0.4, 0.22, 0.2).at(x, 1.16, 0).paint("canvasRed")
    m.ball(0.2, 1).at(0, 1.42, 0).paint("canvas")
    m.box(0.05, 0.05, 0.03).at(-0.07, 1.62, 0.18).paint("eye")
    m.box(0.05, 0.05, 0.03).at(0.07, 1.62, 0.18).paint("eye")
    m.ball(0.12, 1).scale(1, 0.8, 1.5).at(0.02, 1.8, 0).paint("paintWhite")
    m.ball(0.07, 1).at(0.02, 1.92, 0.16).paint("paintWhite")
    m.box(0.04, 0.04, 0.1).at(0.02, 1.96, 0.28).paint("sunGold")


@garden("clinker")
def clinker(m, v):
    """A lump that fell in the bed long ago and went cold there."""
    m.rock(0.34, 0.3).paint("blackSandLight")
    m.rock(0.2, 0.3).at(0.26, 0, 0.14).paint("clothGrey")
    m.box(0.14, 0.04, 0.05).at(-0.02, 0.26, 0.16).paint("coralRed").use("flame")


@garden("wall-niche")
def wall_niche(m, v):
    """A hollow in the wall behind the vines, with a flower in it that nobody planted."""
    m.box(0.7, 0.8, 0.14).at(0, 0, 0).paint("ashDark")
    m.box(0.5, 0.58, 0.1).at(0, 0.08, 0.05).paint("eye")
    m.box(0.8, 0.1, 0.34).at(0, 0, 0.08).paint("gardenWallTop")
    m.box(0.05, 0.24, 0.05).at(0, 0.1, 0.14).paint("cinderStem")
    m.ball(0.1, 1).at(0, 0.3, 0.14).paint("sparkAqua").use("flame")
