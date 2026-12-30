"""
What stands in Rosewater (task 5.137): a city of warm, faded plaster and pale stone, built for
being seen twice, once in the air and once in the water. Its houses have loggias of pointed
arches, balconies with flowers and climbing roses; its palaces stand in the canals with an arcade
that the water comes into, as it was built to. Its bridges are round enough for a small boat.
"""

import math

from kit import model

STONE, PALE, SHADE = "ivoryDark", "porcelain", "ivoryShade"
WALLS = ("wallYellow", "wallPink", "lampRose", "giantSkin", "ivoryLight", "wallPink")
SHUTTERS = ("bronze", "bronzeDark", "canvasBlue", "bronze", "clothTeal", "canvasBlue")
TILES = ("rustStoneTop", "rustStone", "rustStoneTop")
#: What climbs on its walls: the leaves, and two colours of blossom.
ROSES = (("blossom", "blossomLight"), ("coralPink", "blossomLight"), ("coralLavender", "blossomLight"))


def city(name, variants=1, sits="ground", part=None):
    return model("rose-" + name, "islet-rosewater" + ("-" + part if part else ""), variants=variants, sits=sits)


def arch(m, x, y, z, wide, high, deep=0.08, pointed=False):
    """A shape with a round or a pointed head, its back on a wall that faces +z."""
    w = wide / 2
    side = high - w * (1.15 if pointed else 0.9)
    if pointed:
        top = [(w, side), (w * 0.72, side + (high - side) * 0.62), (0, high), (-w * 0.72, side + (high - side) * 0.62), (-w, side)]
    else:
        top = [(w, side), (w * 0.7, side + (high - side) * 0.72), (0, high), (-w * 0.7, side + (high - side) * 0.72), (-w, side)]
    face = [(-w, 0), (w, 0), *top]
    return m.loft([[(x + a, y + b, z + d) for a, b in face] for d in (0, deep)])


def window(m, x, y, z, wide=0.7, high=1.4, lit=True, colour=None, pointed=False, sill=True, flowers=None):
    arch(m, x, y - 0.1, z - 0.03, wide + 0.28, high + 0.28, 0.09, pointed).paint(PALE)
    pane = arch(m, x, y, z, wide, high, 0.1, pointed)
    pane.paint("windowLit" if lit else "poolDeep")
    if lit:
        pane.use("window")
    m.box(0.06, high * 0.94, 0.04).at(x, y, z + 0.1).paint(PALE)
    if sill and not flowers:
        m.box(wide + 0.4, 0.12, 0.26).at(x, y - 0.2, z + 0.08).paint(PALE)
    if flowers:
        flowerbox(m, x, y - 0.32, z, wide + 0.4, flowers)
    if colour:
        for s in (-1, 1):
            m.box(wide * 0.48, high * 0.82, 0.07).at(x + s * (wide * 0.76 + 0.06), y, z + 0.05).paint(colour)


def flowerbox(m, x, y, z, wide, blossoms=0):
    """A box of flowers that hang over its edge."""
    m.box(wide, 0.26, 0.3).at(x, y, z + 0.18).paint("rustStone")
    n = max(3, round(wide / 0.3))
    for i in range(n):
        colour = ("leavesLight", ROSES[blossoms][0], ROSES[blossoms][1])[i % 3]
        m.box(wide / n * 1.05, 0.3 + 0.08 * (i % 2), 0.36).at(x - wide / 2 + wide * (i + 0.5) / n, y + (0.14 if i % 3 else 0.02), z + 0.24).paint(colour).use("leaves")


def climber(m, x, y, z, high, side=1, blossoms=0):
    """A climbing rose on a wall that faces +z: it goes up from the ground, and out to one side as it does."""
    leaf = ("leaves", "leavesLight", "leaves")
    n = max(4, round(high / 0.8))
    for i in range(n):
        t = i / (n - 1)
        wide = 0.5 + 0.9 * math.sin(math.pi * (0.25 + 0.6 * t))
        m.box(wide, high / n + 0.24, 0.24).turn(0).tilt(z=(-14 if i % 2 else 11)).at(x + side * 1.1 * t * t, y + high * i / n, z + 0.08).paint(leaf[i % 3]).use("leaves")
        for k in (-1, 1):
            m.box(0.26, 0.26, 0.2).tilt(z=30 * k).at(x + side * 1.1 * t * t + k * wide * 0.3, y + high * i / n + 0.2 + 0.15 * k, z + 0.18).paint(ROSES[blossoms][(i + (k > 0)) % 2]).use("leaves")


def balcony(m, x, y, z, wide, flowers=0):
    m.box(wide, 0.16, 0.8).at(x, y, z + 0.36).paint(PALE)
    n = max(3, round(wide / 0.5))
    for i in range(n + 1):
        m.box(0.1, 0.46, 0.1).at(x - wide / 2 + 0.08 + (wide - 0.16) * i / n, y + 0.16, z + 0.68).paint(PALE)
    m.box(wide + 0.1, 0.1, 0.2).at(x, y + 0.6, z + 0.68).paint(PALE)
    if flowers is not None:
        flowerbox(m, x, y + 0.42, z + 0.66, wide * 0.86, flowers)


def cornice(m, wide, deep, y):
    """The edge of a roof: a pale band on small brackets, and a row of points over it as fine as lace."""
    m.box(wide + 0.3, 0.2, deep + 0.3).at(0, y - 0.24, 0).paint("ivoryLight")
    m.box(wide + 0.6, 0.24, deep + 0.6).at(0, y - 0.04, 0).paint(PALE)


def roof(m, wide, deep, y, high, colour):
    """A low roof with four slopes, on a cornice that comes out over the wall."""
    w, d = wide / 2 + 0.44, deep / 2 + 0.44
    cornice(m, wide, deep, y)
    rise = min(w, d) * 0.92
    m.loft([
        [(-w, y + 0.2, -d), (w, y + 0.2, -d), (w, y + 0.2, d), (-w, y + 0.2, d)],
        [(-w + rise, y + high, -d + rise), (w - rise, y + high, -d + rise), (w - rise, y + high, d - rise), (-w + rise, y + high, d - rise)],
    ]).paint(colour)
    for t in (0.3, 0.62):
        ww, dd, h = w - rise * t, d - rise * t, y + 0.2 + (high - 0.2) * t
        m.box(ww * 2, 0.08, 0.1).at(0, h, dd).paint("rustStone")
        m.box(0.1, 0.08, dd * 2).at(ww, h, 0).paint("rustStone")


def chimney(m, x, y, z, high=1.0):
    m.box(0.46, high, 0.46).at(x, y, z).paint("ivoryLight")
    m.lathe([(0.26, 0), (0.46, 0.5), (0.46, 0.62)], 6).at(x, y + high, z).paint("ivoryWarm")


def hanging_lamp(m, x, y, z):
    m.box(0.07, 0.07, 0.5).at(x, y + 0.42, z - 0.2).paint("iron")
    m.lathe([(0.1, 0), (0.18, 0.2), (0.14, 0.38)], 6).at(x, y, z).paint("lantern").use("lamp")
    m.light(x, y + 0.1, z + 0.2)


def door(m, x, y, z, colour, wide=1.1, high=2.2, lamp=True):
    arch(m, x, y, z - 0.02, wide + 0.44, high + 0.28, 0.12).paint(PALE)
    arch(m, x, y, z + 0.04, wide, high, 0.12).paint(colour)
    m.box(0.06, high * 0.8, 0.04).at(x, y, z + 0.16).paint("brass")
    m.box(wide + 0.8, 0.14, 0.7).at(x, y - 0.02, z + 0.3).paint(PALE)
    if lamp:
        hanging_lamp(m, x + wide * 0.98, y + high - 0.3, z + 0.42)


def pillar(m, x, y, z, high, r=0.17, sides=7):
    """A slender column, with a foot and a head."""
    m.lathe([(r * 1.7, 0), (r * 1.1, 0.16), (r, high - 0.34), (r * 1.9, high)], sides).at(x, y, z).paint(PALE)


def arcade_front(m, wide, count, y, high, z, colour="ivoryLight", pointed=True, r=0.17, thick=0.36):
    """
    A row of open arches in a wall, `high` from the foot of its columns to its top edge: slender
    columns, and over them one piece of wall between every two arches, which meet in a point.
    """
    each = wide / count
    spring = high * (0.56 if pointed else 0.62)
    top = high - 0.3
    for i in range(count + 1):
        x = -wide / 2 + each * i
        pillar(m, x, y, z, spring, r)
        left, right = (0 if i == 0 else -each / 2), (0 if i == count else each / 2)
        outline = []
        for t in (0, 0.45, 0.8, 1):
            h = spring + (top - spring) * (1 - (1 - t) ** (1.7 if pointed else 2.4))
            outline.append((t, h))
        face = [(x + (left if left else -r) * t if left else x - r, y + h) for t, h in outline] + [(x + (right if right else 0) * t if right else x + r, y + h) for t, h in reversed(outline)]
        lid = [(x + (left or -r), y + high), (x + (right or r), y + high)]
        pts = [lid[0], *reversed([(a, b) for a, b in face[:4]]), *reversed([(a, b) for a, b in face[4:]]), lid[1]]
        clean = [p for k, p in enumerate(pts) if k == 0 or math.dist(p, pts[k - 1]) > 0.02]
        m.loft([[(a, b, z + d) for a, b in clean] for d in (-thick / 2, thick / 2)]).paint(colour)


def rounds(m, wide, count, y, z, r=0.26):
    """A row of round openings with four leaves, over the arches."""
    for i in range(count):
        x = -wide / 2 + wide * (i + 0.5) / count
        for dx, dy in ((0.5, 0), (-0.5, 0), (0, 0.5), (0, -0.5)):
            m.box(r, r, 0.08).tilt(z=45).at(x + dx * r * 1.1, y + dy * r * 1.1, z).paint("poolDeep")


#: Width, depth, how high its floors go, and its front.
HOUSES = (
    (7.0, 5.6, (3.4, 7.0, 9.8), "loggia"),
    (6.4, 5.4, (3.3, 6.4, 9.2, 11.6), "pointed"),
    (7.4, 5.6, (3.4, 6.8), "garden"),
    (5.6, 5.4, (3.3, 6.4, 9.4), "slim"),
    (7.0, 5.6, (3.4, 6.6, 9.6), "pointed"),
    (6.8, 5.6, (3.4, 7.0, 9.6), "loggia"),
)


@city("house", 6)
def house(m, v):
    """A house on a quay: a door under an arch, one fine floor with a balcony, and flowers up to the roof."""
    wide, deep, floors, kind = HOUSES[v]
    wall, shut, tile = WALLS[v], SHUTTERS[v], TILES[v % 3]
    top, front, half = floors[-1], deep / 2, wide / 2
    m.box(wide + 0.2, 0.9, deep + 0.2).paint("ivoryLight")
    m.box(wide, top - 0.9, deep).at(0, 0.9, 0).paint(wall)
    for y in floors[:-1]:
        m.box(wide + 0.18, 0.18, deep + 0.18).at(0, y - 0.1, 0).paint(PALE)
    for x in (-half + 0.14, half - 0.14):
        m.box(0.34, top - 0.9, 0.1).at(x, 0.9, front + 0.02).paint("ivoryLight")
    side = -1 if v % 2 else 1
    gate = side * half * 0.36
    door(m, gate, 0.12, front, shut)
    window(m, gate - side * wide * 0.36, 1.3, front, 0.8, 1.5, lit=True, flowers=v % 3)
    n = 2 if kind == "slim" else 3
    for f, low in enumerate(floors[:-1]):
        tall = floors[f + 1] - low
        high = min(2.0, tall - 1.1)
        fine = f == 0
        if fine and kind in ("loggia", "pointed"):
            count = 5 if kind == "loggia" else 4
            for i in range(count):
                x = (i - (count - 1) / 2) * wide * 0.8 / count
                window(m, x, low + 0.3, front, 0.68, high + 0.1, lit=(i + v) % 4 != 1, pointed=True, sill=False)
            if kind == "loggia":
                rounds(m, wide * 0.8, count - 1, low + high + 0.72, front + 0.02, 0.2)
            balcony(m, 0, low + 0.06, front, wide * 0.84, v % 3)
        else:
            for i in range(n):
                x = (i - (n - 1) / 2) * wide * 0.92 / n
                window(m, x, low + 0.7, front, 0.7, high, lit=(i * 2 + f + v) % 3 != 0, colour=shut, pointed=kind == "pointed", flowers=(v + f) % 3 if (i + f + v) % 2 == 0 else None)
    # Both side walls, since a house is put down either way round.
    for s in (-1, 1):
        def wall_of():
            for f, low in enumerate(floors[:-1]):
                for i in (-1, 1):
                    if (i + f + v) % 3 != 2:
                        window(m, i * deep * 0.23, low + 0.7, 0, 0.64, 1.4, lit=(i + f + v + s) % 2 == 0, colour=shut if f else None)
            if s == (1 if v % 2 else -1) or kind == "garden":
                climber(m, -deep * 0.32, 0.1, 0, floors[0] + 2.2, 1, v % 3)
        on_side(m, s, half, wall_of)
    climber(m, -side * half * 0.86, 0.1, front, floors[0] + (3.0 if kind == "slim" else 0.4), side * 0.4, (v + 1) % 3)
    roof(m, wide, deep, top, 1.4, tile)
    chimney(m, -half * 0.5, top + 0.6, -0.7)
    if v in (1, 5):
        # A pergola on the roof, for the evenings.
        for x in (-1.3, 1.3):
            for z in (-1, 1):
                m.box(0.12, 2.3, 0.12).at(half * 0.28 + x, top + 0.5, z).paint(PALE)
        for k in range(4):
            m.box(3.0, 0.1, 0.12).at(half * 0.28, top + 2.8, -1 + k * 0.67).paint(PALE)
        for k in range(10):
            m.box(0.5, 0.36, 0.5).turn(k * 33).at(half * 0.28 - 1.2 + (k % 5) * 0.6, top + 2.86 + 0.1 * (k % 3), -0.7 + 1.2 * (k // 5) + 0.3 * (k % 2)).paint(("leavesLight", "leaves", *ROSES[2])[k % 4]).use("leaves")
        hanging_lamp(m, half * 0.28, top + 2.1, 0.7)
    m.stands(wide + 0.3, deep + 1.3, 0, 0.6)


#: The wall of each palace, and the colour between the arches of its loggia.
PALACES = (("lampRose", PALE), ("wallYellow", "ivoryLight"), (PALE, "blossomLight"))


@city("palace", 3, sits="water")
def palace(m, v):
    """
    A palace that stands in its canal. The water comes in under the arches, up to the lowest of
    three steps before a lit hall, and has done since the day it was built. Its front is at z = 4.
    """
    wall, lace = PALACES[v]
    wide, deep, front = 11.0, 8.0, 4.0
    back = front - 2.2
    # The hall and the arcade.
    m.box(wide, 4.0, deep - 2.2).at(0, 0, -1.1).paint(wall)
    m.box(wide, 1.6, 2.2).at(0, -2.0, front - 1.1).paint("ivoryWarm")
    # What it stands on, down past the water, where a corner of it is beyond its quay.
    m.box(wide - 0.1, 2.0, deep - 2.3).at(0, -2.0, -1.1).paint("ivoryWet")
    for i in range(3):
        m.box(wide - 1.2, 0.26 * (3 - i), 0.42).at(0, -0.4, back + 0.2 + i * 0.4).paint((PALE, "ivoryLight", "ivoryWarm")[i])
    for i in range(5):
        x = (i - 2) * 2.1
        if i == 2:
            door(m, x, 0.4, back, SHUTTERS[v], 1.3, 2.5, lamp=False)
        else:
            window(m, x, 1.1, back, 1.0, 1.9, pointed=True, sill=False)
    arcade_front(m, wide - 0.5, 5, -0.5, 4.6, front - 0.25, lace, r=0.22)
    for s in (-1, 1):
        m.box(0.36, 4.6, 0.5).at(s * (wide / 2 - 0.18), -0.5, front - 0.25).paint("ivoryLight")
        hanging_lamp(m, s * 2.1, 2.5, front - 0.9)
    m.box(wide + 0.2, 0.26, deep + 0.2).at(0, 4.0, 0).paint(PALE)
    # The fine floor: a loggia before lit rooms, with leaves of stone over its arches.
    m.box(wide, 3.9, deep - 0.8).at(0, 4.2, -0.4).paint(wall)
    for s in (-1, 1):
        m.box(1.9, 3.9, 0.8).at(s * (wide / 2 - 0.95), 4.2, front - 0.4).paint(wall)
        window(m, s * (wide / 2 - 0.95), 5.1, front, 0.8, 1.9, pointed=True, flowers=v, lit=s > 0)
    for i in range(6):
        window(m, (i - 2.5) * 1.18, 4.7, front - 0.8, 0.8, 2.0, pointed=True, sill=False, lit=i != v + 1)
    arcade_front(m, 7.1, 6, 4.9, 2.6, front - 0.2, lace, r=0.12, thick=0.3)
    m.box(7.2, 0.7, 0.3).at(0, 7.4, front - 0.2).paint(lace)
    rounds(m, 7.0, 6, 7.76, front - 0.04, 0.24)
    balcony(m, 0, 4.2, front - 0.1, 7.4, v)
    m.box(wide + 0.24, 0.24, deep + 0.24).at(0, 8.0, 0).paint(PALE)
    # The floor under the roof.
    m.box(wide, 2.7, deep).at(0, 8.2, 0).paint(wall)
    for i in range(5):
        window(m, (i - 2) * 2.1, 8.9, front, 0.76, 1.4, lit=(i + v) % 3 != 0, colour=SHUTTERS[v] if v != 2 else None, flowers=(v + 1) % 3 if i % 2 == 0 else None, pointed=v == 2)
    for s in (-1, 1):
        def wall_of():
            for i in (-1, 1):
                window(m, i * 1.9, 5.0, 0, 0.8, 1.9, pointed=True, lit=i * s > 0, flowers=v if i > 0 else None)
                window(m, i * 1.9, 8.9, 0, 0.72, 1.4, lit=i * s < 0, colour=SHUTTERS[v] if v != 2 else None)
                window(m, i * 1.9 - 0.4, 1.7, 0, 0.7, 1.4, lit=i > 0)
        on_side(m, s, wide / 2, wall_of)
        # A line of white stone up every corner, and a point on it.
        m.box(0.36, 11.0, 0.12).at(s * (wide / 2 - 0.16), 0, front + 0.02).paint("ivoryLight")
        m.lathe([(0.2, 0), (0.26, 0.4), (0.1, 0.6), (0, 1.3)], 6).at(s * (wide / 2 + 0.1), 11.1, front + 0.1).paint(PALE)
    roof(m, wide, deep, 10.9, 1.7, TILES[v])
    for i in range(7):
        m.box(0.3, 0.46, 0.14).at((i - 3) * 1.45, 11.1, front + 0.24).paint(PALE)
        m.box(0.2, 0.2, 0.12).tilt(z=45).at((i - 3) * 1.45, 11.64, front + 0.24).paint(PALE)
    chimney(m, -3.2, 11.6, -1.2, 1.2)
    chimney(m, 3.4, 11.6, -1.0, 1.0)
    m.stands(wide, deep)


@city("arcade", 2)
def arcade(m, v):
    """A long house on round arches, with a covered way under it. The shops are behind, and lit."""
    wide, deep = 14.0, 6.2
    front, high = deep / 2, 3.8
    m.box(wide, 0.14, deep).paint("ivoryLight")
    m.box(wide, high, deep - 2.2).at(0, 0, -1.1).paint(("wallPink", "wallYellow")[v])
    back = front - 2.2
    for i in range(6):
        x = (i - 2.5) * 2.3
        arch(m, x, 0.1, back, 1.7, 2.6, 0.06).paint(PALE)
        pane = arch(m, x, 0.7, back + 0.02, 1.3, 1.7, 0.08)
        pane.paint("windowLit").use("window")
        m.box(1.4, 0.5, 0.1).at(x, 0.14, back + 0.04).paint(("bronze", "canvasBlue")[v])
    arcade_front(m, wide - 0.4, 6, 0.1, high, front - 0.25, "ivoryLight", pointed=False, r=0.2)
    m.box(wide + 0.3, 0.24, deep + 0.2).at(0, high + 0.08, 0).paint(PALE)
    m.box(wide, 3.1, deep).at(0, high + 0.2, 0).paint(("lampRose", "wallYellow")[v])
    for i in range(7):
        window(m, (i - 3) * 1.92, 4.9, front, 0.78, 1.7, lit=(i + v) % 3 != 1, pointed=True, flowers=(v + i // 2) % 3 if i % 2 else None)
    for s in (-1, 1):
        on_side(m, s, wide / 2, lambda: [window(m, x, 4.9, 0, 0.7, 1.5, lit=x < 0) for x in (-1.5, 1.5)])
    roof(m, wide, deep, 7.1, 1.5, TILES[v])
    for x in (-4.4, 5):
        chimney(m, x, 7.8, -0.8)
    for x in (-4.6, 0, 4.6):
        m.lathe([(0.1, 0), (0.18, 0.2), (0.14, 0.38)], 6).at(x, 2.6, front - 1.1).paint("lantern").use("lamp")
        m.box(0.05, 0.9, 0.05).at(x, 2.98, front - 1.1).paint("iron")
    m.light(-4.6, 2.6, front - 0.4)
    m.light(4.6, 2.6, front - 0.4)
    m.stands(wide, deep - 2.2, 0, -1.1)


@city("belfry", 2)
def belfry(m, v):
    """A slender bell tower over the roofs: plain up to its bells, and a pointed cap in green copper."""
    high, half = (15.0, 12.0)[v], 1.7
    wall = ("wallPink", "ivoryLight")[v]
    m.box(half * 2 + 0.5, 1.2, half * 2 + 0.5).paint("ivoryLight")
    m.box(half * 2, high, half * 2).paint(wall)
    for s in (-1, 1):
        for t in (-1, 1):
            m.box(0.42, high, 0.42).at(s * (half - 0.12), 0, t * (half - 0.12)).paint(PALE)
    for y in (4.6, 8.6, high):
        m.box(half * 2 + 0.4, 0.26, half * 2 + 0.4).at(0, y - 0.1, 0).paint(PALE)

    def face():
        window(m, 0, 5.6, 0, 0.6, 1.6, lit=v == 0, pointed=True)
        if v == 0:
            window(m, 0, 9.8, 0, 0.6, 1.6, lit=False, pointed=True)

    on_side(m, 0, half, face)
    with m.group() as fronts:
        face()
    fronts.at(0, 0, half)
    on_side(m, 1, half, face)
    door(m, 0, 0.2, half, "bronzeDark", 1.0, 2.0)
    for s in (-1, 1):
        for t in (-1, 1):
            pillar(m, s * 1.35, high + 0.1, t * 1.35, 2.6, 0.2, 6)
    m.lathe([(0.62, 0), (0.5, 0.3), (0.3, 0.9), (0, 1.0)], 8).at(0, high + 1.1, 0).paint("brass")
    m.box(half * 2 + 0.2, 0.3, half * 2 + 0.2).at(0, high + 2.6, 0).paint(PALE)
    m.lathe([(2.1, 0), (1.5, 1.0), (0.9, 3.2), (0, 6.4)], 8).at(0, high + 2.9, 0).paint("bronze")
    m.ball(0.24, 1).at(0, high + 9.2, 0).paint("sunGold")
    m.stands(half * 2 + 0.4)


@city("gazebo", 2, sits="ground")
def gazebo(m, v):
    """A round temple of white columns under a small dome, for a view of the water. The second stands in it."""
    if v == 1:
        m.lathe([(3.4, -4.0), (3.2, 0.1), (3.0, 0.1), (3.0, 0.5), (2.6, 0.5)], 12).paint("ivoryLight")
    m.lathe([(2.7, 0), (2.7, 0.2), (2.3, 0.2), (2.3, 0.4), (0, 0.4)], 12).at(0, 0.5 if v else 0, 0).paint(PALE)
    y = 0.9 if v else 0.4
    for i in range(8):
        a = (i + 0.5) / 8 * math.tau
        pillar(m, 1.95 * math.sin(a), y, 1.95 * math.cos(a), 2.9, 0.15, 6)
    m.lathe([(2.35, 0), (2.35, 0.4), (2.1, 0.5)], 12).at(0, y + 2.85, 0).paint(PALE)
    m.lathe([(2.1, 0), (1.95, 0.8), (1.3, 1.6), (0.3, 2.05), (0.3, 2.3)], 12).at(0, y + 3.3, 0).paint(("bronze", "lampRose")[v])
    m.lathe([(0.2, 0), (0.28, 0.24), (0, 0.8)], 6).at(0, y + 5.5, 0).paint("sunGold")
    m.lathe([(0.16, 0), (0.3, 0.3), (0.22, 0.6)], 6).at(0, y + 2.1, 0).paint("paneRose").use("lamp")
    m.light(0, y + 2.0, 0)
    for i in range(4):
        a = (i * 2 + 0.5) / 8 * math.tau
        for k in range(3):
            m.box(0.5, 0.8, 0.4).at(2.0 * math.sin(a), y + 0.4 + k * 0.8, 2.0 * math.cos(a)).turn(40 * k).paint(("leavesLight", *ROSES[v])[(i + k) % 3]).use("leaves")
    m.stands(5.0)


# --- Bridges ------------------------------------------------------------------------------

#: How long, how wide, how high its deck goes over the quay, and how far apart the feet of its arch stand.
SPANS = ((13.6, 3.0, 2.7, 6.6), (13.6, 3.0, 2.7, 6.6), (17.0, 3.6, 2.8, 9.6), (22.0, 3.0, 2.8, 14.6))
WATER = -0.95


def deck(t, high):
    """How high a deck is at a share of its length from its middle, from -1 to 1."""
    return 0.06 + high * max(0.0, math.cos(min(1, abs(t) * 1.06) * math.pi / 2)) ** 0.9


@city("bridge", 4)
def bridge(m, v):
    """
    A bridge over a quiet canal, along z: one round arch of pale stone, whose other half is in the
    water, with broad steps over it. The second is of rose brick with flowers along its sides, the
    third carries a white colonnade, and the fourth goes over in two arches.
    """
    long, wide, high, gap = SPANS[v]
    half = long / 2
    n = 18 if v < 3 else 24
    for i in range(n):
        z = -half + long * (i + 0.5) / n
        y = deck(z / half, high)
        m.box(wide, 0.2, long / n + 0.03).at(0, y - 0.2, z).paint((PALE, "ivoryLight")[i % 2])

    def under(z):
        """The arch from below, or the foot of the bridge where there is none."""
        if v < 3:
            a = abs(z) / (gap / 2)
        else:
            a = abs(abs(z) - gap / 4) / (gap / 4 - 0.5)
        crown = min(deck(z / half, high) - 0.42, high - 0.36)
        return WATER - 0.3 if a >= 1 else min(crown, WATER - 0.3 + (high - 0.36 - WATER + 0.3) * math.sqrt(1 - a * a))

    body = (STONE, "rustStoneTop", "ivoryLight", STONE)[v]
    cuts = sorted({-half, half, *[gap / 2 * k for k in (-1.001, -0.98, -0.86, -0.64, -0.36, 0, 0.36, 0.64, 0.86, 0.98, 1.001)]} | ({g * gap / 4 + (gap / 4 - 0.5) * k for g in (-1, 1) for k in (-1.001, -0.97, -0.7, 0, 0.7, 0.97, 1.001)} if v == 3 else set()))
    for s in (-1, 1):
        x = s * (wide / 2 + 0.12)
        for a, b in zip(cuts, cuts[1:]):
            m.loft([[(x - 0.14, under(z), z), (x + 0.14, under(z), z), (x + 0.14, deck(z / half, high) + 0.1, z), (x - 0.14, deck(z / half, high) + 0.1, z)] for z in (a, b)]).paint(body)
            # The ring of the arch, a little paler and a little before the wall.
            if under(a) > WATER - 0.2 or under(b) > WATER - 0.2:
                m.loft([[(x + s * 0.12, under(z), z), (x + s * 0.2, under(z), z), (x + s * 0.2, min(under(z) + 0.3, deck(z / half, high)), z), (x + s * 0.12, min(under(z) + 0.3, deck(z / half, high)), z)] for z in (a, b)]).paint(PALE)
        rail = 0.86
        k = 8 if v < 3 else 12
        for i in range(k):
            a, b = -1 + 2 * i / k, -1 + 2 * (i + 1) / k
            m.loft([[(x - 0.13, deck(t, high) + rail - 0.16, t * half), (x + 0.13, deck(t, high) + rail - 0.16, t * half), (x + 0.13, deck(t, high) + rail, t * half), (x - 0.13, deck(t, high) + rail, t * half)] for t in (a, b)]).paint(PALE)
            for t in (a, (a + b) / 2):
                m.box(0.14, rail - 0.1, 0.14).at(x, deck(t, high), t * half).paint("ivoryLight")
        for z in (-half + 0.2, half - 0.2):
            m.box(0.42, 1.2, 0.42).at(x, 0, z).paint(PALE)
            m.lathe([(0.12, 0), (0.24, 0.22), (0, 0.5)], 6).at(x, 1.2, z).paint("ivoryLight")
        if v == 1:
            for t in (-0.42, -0.14, 0.14, 0.42):
                with m.group() as box:
                    flowerbox(m, 0, 0, 0, 1.5, 0 if t < 0 else 1)
                box.turn(90 * s).at(x + s * 0.06, deck(t, high) + 0.3, t * half)
    # Its vault, seen from a boat.
    inner = [z for z in cuts if under(z) > WATER - 0.29]
    for a, b in zip(inner, inner[1:]):
        if under((a + b) / 2) > WATER - 0.29:
            m.loft([[(-wide / 2, under(z), z), (wide / 2, under(z), z), (wide / 2, under(z) + 0.12, z), (-wide / 2, under(z) + 0.12, z)] for z in (a, b)]).paint("ivoryShade")
    if v == 3:
        m.box(wide + 0.7, 1.2, 1.0).at(0, WATER - 0.4, 0).paint("ivoryLight")
    if v == 2:
        for z in (-2.4, -0.8, 0.8, 2.4):
            for s in (-1, 1):
                pillar(m, s * 1.92, deck(z / half, high) - 0.1, z, high + 2.5 - deck(z / half, high) + 0.2, 0.12, 6)
        for s in (-1, 1):
            m.box(0.36, 0.3, 5.6).at(s * 1.92, high + 2.5, 0).paint(PALE)
        with m.group() as cap:
            m.prism(4.7, 1.2, 6.0).paint("rustStoneTop")
        cap.at(0, high + 2.8, 0)
        for z in (-2.9, 2.9):
            m.lathe([(0.1, 0), (0.18, 0.2), (0.14, 0.4)], 6).at(0, high + 2.1, z).paint("lantern").use("lamp")
        m.light(0, high + 2.0, 3.0)
    m.stands(wide, long)


@city("halfmoon", sits="water")
def halfmoon(m, v):
    """
    The Halfmoon Bridge, along x, over the Grand Canal: half a circle of white stone as high as a
    mast, which on a still evening the water makes whole. Broad stairs go up to it on both sides.
    """
    half, flat_half, foot_y, top = 18.0, 3.4, 0.95, 10.4
    r, crown = 7.2, 9.7

    def y_at(x):
        a = abs(x)
        if a < flat_half:
            return top + 0.4 * math.cos(a / flat_half * math.pi / 2)
        t = (a - flat_half) / (half - flat_half)
        # Steeper in the middle than at either end, as a hill is.
        return top - (top - foot_y) * (t * 0.86 + 0.14 * t * t * (3 - 2 * t))

    def under(x):
        a = abs(x) / r
        return -0.6 if a >= 1 else -0.6 + (crown + 0.6) * math.sqrt(1 - a * a)

    steps = 20
    each = (half - flat_half) / steps
    for s in (-1, 1):
        for i in range(steps):
            x = s * (flat_half + each * (i + 0.5))
            m.box(each + 0.02, 0.5, 4.0).at(x, y_at(x) - 0.5, 0).paint((PALE, "ivoryLight")[i % 2])
    m.box(flat_half * 2, 0.4, 4.0).at(0, top - 0.02, 0).paint(PALE)
    cuts = [-half, -13.2, -9.6, -7.21] + [r * math.sin(math.radians(a)) for a in (-88, -76, -62, -46, -30, -15, 0, 15, 30, 46, 62, 76, 88)] + [7.21, 9.6, 13.2, half]
    for z in (-1.96, 1.96):
        out = 1 if z > 0 else -1
        for a, b in zip(cuts, cuts[1:]):
            m.loft([[(x, under(x), z - 0.16), (x, under(x), z + 0.16), (x, y_at(x) + 0.12, z + 0.16), (x, y_at(x) + 0.12, z - 0.16)] for x in (a, b)]).paint("ivoryLight")
            if abs((a + b) / 2) < r:
                # The ring of the arch.
                m.loft([[(x * k, -0.6 + (under(x) + 0.6) * k, z + out * d) for k, d in ((1.0, 0.1), (1.0, 0.3), (1.07, 0.3), (1.07, 0.1))] for x in (a, b)]).paint(PALE)
        for s in (-1, 1):
            # Two blind arches in each side, a lower and a taller, with roses up between them.
            for x, w, h in ((9.4, 1.9, 5.2), (12.6, 1.6, 2.9)):
                with m.group() as blind:
                    arch(m, 0, 0, 0, w + 0.4, h + 0.3, 0.06).paint(PALE)
                    arch(m, 0, 0.1, 0.03, w, h, 0.06).paint("lampRose")
                blind.turn(0 if out > 0 else 180).at(s * x, 0.95, z + out * 0.16)
            with m.group() as rose:
                climber(m, 0, 0, 0, 4.6, 0.7, 0 if s > 0 else 1)
            rose.turn(0 if out > 0 else 180).at(s * 11.0, 0.95, z + out * 0.16)
        for a, b in zip(cuts, cuts[1:]):
            m.loft([[(x, y_at(x) + h, z + d) for h, d in ((0.76, -0.16), (0.76, 0.16), (0.96, 0.16), (0.96, -0.16))] for x in (a, b)]).paint(PALE)
        count = 34
        for i in range(count + 1):
            x = -half + 2 * half * i / count
            m.box(0.16, 0.8, 0.16).at(x, y_at(x), z).paint("ivoryLight")
        for s in (-1, 1):
            m.box(0.56, 1.7, 0.56).at(s * 17.8, foot_y, z).paint(PALE)
            m.lathe([(0.2, 0), (0.36, 0.34), (0, 0.8)], 8).at(s * 17.8, 2.65, z).paint("sunGold")
            for x in (3.6, 10.4):
                m.box(0.12, 1.3, 0.12).at(s * x, y_at(x) + 0.8, z).paint("bronzeDark")
                m.lathe([(0.14, 0), (0.28, 0.26), (0.2, 0.52)], 6).at(s * x, y_at(x) + 2.1, z).paint("lampRose").use("lamp")
                m.cone(0.32, 0.26, 6).at(s * x, y_at(x) + 2.6, z).paint("bronzeDark")
    # The vault over whoever sails under.
    arc = cuts[3:-3]
    for a, b in zip(arc, arc[1:]):
        m.loft([[(x, under(x), -1.9), (x, under(x), 1.9), (x, under(x) + 0.2, 1.9), (x, under(x) + 0.2, -1.9)] for x in (a, b)]).paint("ivoryWarm")
    for s in (-1, 1):
        m.light(s * 3.6, top + 2.2, 0)
        m.box(1.0, 1.0, 4.6).at(s * 7.7, -0.6, 0).paint("ivoryLight")
    m.stands(36.0, 4.0)


@city("planks", sits="water")
def planks(m, v):
    """Six metres of a pale walk over the water, along x, on slender posts."""
    for i in range(9):
        m.box(0.62, 0.1, 1.9).at(-2.75 + i * 0.69, 0.72, 0).paint(("woodPale", "ivoryWarm")[i % 2])
    for z in (-0.86, 0.86):
        m.box(6.1, 0.16, 0.14).at(0, 0.58, z).paint(PALE)
    for x in (-2.6, 0.4):
        for z in (-0.86, 0.86):
            m.cylinder(0.09, 4.4, 6).at(x, -2.9, z).paint(PALE)
            m.box(3.0, 0.06, 0.06).at(x + 1.5, 1.34, z).paint("rope")
    m.lathe([(0.12, 0), (0.2, 0.2), (0.14, 0.4)], 6).at(-2.6, 1.5, -0.86).paint("lampRose").use("lamp")
    m.light(-2.6, 1.7, -0.7)
    m.stands(6.2, 1.9)


# --- What stands about ---------------------------------------------------------------------


def on_side(m, side, half, draw):
    """What is drawn for a wall that faces +z, put on a side wall instead."""
    with m.group() as wall:
        draw()
    wall.turn(90 * side).at(side * half, 0, 0)


@city("lamp", 2)
def lamp(m, v):
    """A lamp of green bronze with three heads of rose glass, and one with a single head."""
    m.lathe([(0.42, 0), (0.4, 0.22), (0.16, 0.4), (0.12, 0.8)], 8).paint("bronzeDark")
    m.cylinder(0.08, 2.4, 6, top=0.06).at(0, 0.7, 0).paint("bronze")

    def head(x, y, size=0.34):
        m.lathe([(size * 0.42, 0), (size * 0.72, size * 0.7), (size * 0.6, size * 1.2)], 6).at(x, y, 0).paint("lampRose").use("lamp")
        m.cone(size * 0.86, size * 0.6, 6).at(x, y + size * 1.2, 0).paint("bronzeDark")

    head(0, 3.1, 0.42)
    if v == 0:
        for s in (-1, 1):
            m.box(0.66, 0.07, 0.07).at(s * 0.34, 2.6, 0).paint("bronze")
            head(s * 0.66, 2.66)
    m.light(0, 3.2, 0)
    m.stands(0.5)


@city("pole", 3, sits="water")
def pole(m, v):
    """Mooring poles, striped, with a gilt bud on top."""
    one, two = (("canvasRed", "paintWhite"), ("canvasBlue", "paintWhite"), ("bronze", "paintWhite"))[v]
    for k, x in enumerate((0, 0.7)[: 2 if v < 2 else 1]):
        for i in range(6):
            m.cylinder(0.12, 0.62, 6).at(x, -2.2 + i * 0.6 if i else -3.2, 0.2 * k).paint((one, two)[i % 2])
        m.cylinder(0.12, 1.0 - 0.3 * k, 6).at(x, 1.38, 0.2 * k).paint(two)
        m.lathe([(0.15, 0), (0.2, 0.14), (0, 0.42)], 6).at(x, 2.36 - 0.3 * k, 0.2 * k).paint("sunGold")
    m.stands()


@city("boat", 4, sits="water")
def boat(m, v):
    """
    The boats of the city: as long as a house is wide and slender as a leaf, with a high stem. One
    with a red seat and a lamp, one under a blue awning, one full of flowers, and a plain one.
    """
    hull, trim, inner = (("inkIndigo", "sunGold", "woodPale"), ("bronzeDark", "paintWhite", "woodPale"), ("clothTeal", "sunGold", "boxWood"), ("roofDark", "ivoryLight", "woodPale"))[v]
    line = [(-3.9, 0.04, 1.5), (-3.3, 0.24, 0.86), (-2.2, 0.48, 0.48), (-0.8, 0.6, 0.36), (0.8, 0.6, 0.36), (2.2, 0.48, 0.48), (3.3, 0.24, 0.9), (3.9, 0.04, 1.8)]
    m.loft([[(-w, h, z), (w, h, z), (w * 0.55, -0.16 if abs(z) < 3 else h - 0.44, z), (-w * 0.55, -0.16 if abs(z) < 3 else h - 0.44, z)] for z, w, h in line]).paint(hull)
    m.loft([[(-w * 0.78, h + 0.012, z), (w * 0.78, h + 0.012, z), (w * 0.78, h - 0.05, z), (-w * 0.78, h - 0.05, z)] for z, w, h in line[1:-1]]).paint(inner)
    for s in (-1, 1):
        for (za, wa, ha), (zb, wb, hb) in zip(line[1:-2], line[2:-1]):
            m.loft([[(s * w, h - 0.02, z), (s * (w - 0.08), h - 0.02, z), (s * (w - 0.08), h + 0.08, z), (s * w, h + 0.08, z)] for z, w, h in ((za, wa, ha), (zb, wb, hb))]).paint(trim)
    for i in range(3):
        m.box(0.07, 0.12, 0.3).at(0, 1.36 + i * 0.2, 3.86 + 0.04 * i).paint("sunGold")
    if v == 0:
        m.box(0.86, 0.34, 0.8).at(0, 0.36, -0.6).paint("inkRed")
        m.box(0.86, 0.7, 0.16).at(0, 0.5, -1.0).paint("inkRed")
        m.cylinder(0.04, 1.0, 5).at(0, 0.44, 1.7).paint("sunGold")
        m.lathe([(0.1, 0), (0.18, 0.2), (0.12, 0.4)], 6).at(0, 1.44, 1.7).paint("lantern").use("lamp")
    elif v == 1:
        for z in (-1.3, 1.0):
            for s in (-0.42, 0.42):
                m.box(0.05, 1.2, 0.05).at(s, 0.4, z).paint("paintWhite")
        m.loft([[(-0.6, 1.5, z), (0, 1.8, z), (0.6, 1.5, z), (0.6, 1.42, z), (0, 1.72, z), (-0.6, 1.42, z)] for z in (-1.5, 1.2)]).paint("canvasBlue")
        m.box(0.8, 0.26, 1.6).at(0, 0.36, -0.2).paint("canvas")
    elif v == 2:
        for i in range(10):
            m.box(0.46, 0.4, 0.44).at(-0.24 + 0.48 * (i % 2), 0.4 + 0.1 * (i % 3), -1.7 + 0.72 * (i // 2)).turn(i * 23).paint(("leavesLight", "blossom", "coralPink", "blossomLight", "coralLavender")[i % 5]).use("leaves")
    else:
        for z in (-1.2, 0.9):
            m.box(0.9, 0.08, 0.44).at(0, 0.56, z).paint("ivoryLight")
        m.box(0.09, 0.07, 4.6).at(0.26, 0.66, 0).turn(4).paint("woodPale")
    m.stands(1.2, 6.2)


@city("lanterns", 2, sits="air")
def lanterns(m, v):
    """Nine paper lamps on a line over a canal, along x: 13 metres of it, or 8."""
    long, drop = ((13.0, 1.3), (8.0, 0.8))[v]
    n = (9, 6)[v]
    line = lambda t: -drop * (1 - (2 * t - 1) ** 2)
    for i in range(n):
        a, b = i / n, (i + 1) / n
        m.loft([[(long * (t - 0.5), line(t), -0.02), (long * (t - 0.5), line(t), 0.02), (long * (t - 0.5), line(t) + 0.04, 0.02), (long * (t - 0.5), line(t) + 0.04, -0.02)] for t in (a, b)]).paint("rope")
        t = (i + 0.5) / n
        m.lathe([(0.1, 0), (0.22, 0.14), (0.22, 0.32), (0.1, 0.46)], 6).at(long * (t - 0.5), line(t) - 0.46, 0).paint(("lampPaper", "lampRose", "lampPaper", "blossomLight")[i % 4]).use("lamp")
    m.light(0, -drop - 0.4, 0)
    m.stands()


@city("tub", 3)
def tub(m, v):
    """A pot of roses, one of lavender, and a small orange tree."""
    m.lathe([(0.38, 0), (0.54, 0.5), (0.62, 0.6), (0.56, 0.66)], 8).paint("rustStoneTop")
    if v == 2:
        m.cylinder(0.07, 1.3, 5).at(0, 0.6, 0).paint("trunk")
        m.ball(0.68, 1).at(0, 2.0, 0).paint("leaves").use("leaves")
        for i in range(6):
            a = i * 1.05
            m.box(0.2, 0.2, 0.2).at(0.6 * math.sin(a), 1.7 + 0.24 * (i % 3), 0.6 * math.cos(a)).turn(45).paint("coralOrange").use("leaves")
    else:
        m.ball(0.55, 1).at(0, 0.5, 0).paint("leavesLight").use("leaves")
        for i in range(7):
            a = i * 0.9
            m.box(0.26, 0.26, 0.26).at(0.42 * math.sin(a), 0.84 + 0.12 * (i % 3), 0.42 * math.cos(a)).turn(i * 30).paint(ROSES[(0, 2)[v]][i % 2]).use("leaves")
    m.stands(1.0)


@city("cypress", 2)
def cypress(m, v):
    """A cypress, slender and dark, as high as a house."""
    high = (8.5, 6.4)[v]
    m.cylinder(0.14, 0.9, 5).paint("trunk")
    m.lathe([(0.3, 0), (0.72, high * 0.16), (0.7, high * 0.4), (0.42, high * 0.74), (0, high)], 7).at(0, 0.5, 0).paint("pine").use("leaves")
    m.lathe([(0.2, 0), (0.44, high * 0.12), (0.34, high * 0.4), (0, high * 0.62)], 6).at(0.24, 0.9, 0.24).paint("steamDark").use("leaves")
    m.stands(0.6)


@city("pergola")
def pergola(m, v):
    """White columns with a roof of wisteria: eight metres of shade, along x."""
    for i in range(5):
        x = -3.8 + i * 1.9
        for z in (-1.2, 1.2):
            pillar(m, x, 0, z, 2.6, 0.13, 6)
        m.box(0.14, 0.16, 3.2).at(x, 2.6, 0).paint(PALE)
    for z in (-1.2, 1.2):
        m.box(8.6, 0.18, 0.18).at(0, 2.72, z).paint(PALE)
    for i in range(27):
        x, z = -4.1 + (i % 9) * 1.02, -1.0 + (i // 9) * 1.0
        (m.box(0.9, 0.7, 0.9) if i % 2 else m.ball(0.62)).scale(1.1, 0.5, 1.0).at(x + 0.2 * (i % 2), 2.98 + 0.1 * (i * 7 % 3), z).turn(i * 40).paint(("leavesLight", "coralLavender", "leaves", "blossomLight", "coralLavender")[i * 3 % 5]).use("leaves")
    for i in range(16):
        x, z = -4.1 + (i % 8) * 1.18, (-1.42, 1.42)[i // 8]
        high = 0.6 + 0.24 * (i % 3)
        m.pyramid(0.3, high, 0.3).tilt(x=180).at(x, 2.84, z).paint(("coralLavender", "blossomLight", "coralLavender")[i % 3]).use("leaves")
    m.box(2.6, 0.12, 0.5).at(0, 0.44, -0.5).paint("ivoryLight")
    for x in (-1.0, 1.0):
        m.box(0.3, 0.44, 0.4).at(x, 0, -0.5).paint("ivoryLight")
    m.stands(8.2, 2.8)


@city("hedge", 2)
def hedge(m, v):
    """Four metres of low hedge, along x, or a round bed of roses."""
    if v == 0:
        m.box(4.0, 0.62, 0.7).paint("leaves").use("leaves")
        for i in range(9):
            m.box(0.3, 0.3, 0.3).at(-1.8 + i * 0.45, 0.42 + 0.1 * (i % 2), 0.24 * ((i % 3) - 1)).turn(i * 25).paint(ROSES[i % 2][i % 2]).use("leaves")
        m.stands(4.0, 0.7)
    else:
        m.lathe([(1.5, 0), (1.5, 0.3), (1.3, 0.3), (0, 0.36)], 10).paint(PALE)
        for i in range(12):
            a, r = i * 2.4, 0.3 + 0.08 * i
            m.box(0.5, 0.56, 0.5).at(r * math.sin(a), 0.24, r * math.cos(a)).turn(i * 31).paint(("leavesLight", "blossom", "coralPink", "blossomLight")[i % 4]).use("leaves")
        m.stands(2.8)


@city("lilies", 2, sits="water")
def lilies(m, v):
    """Water lilies in a quiet corner of a canal."""
    for i in range((7, 5)[v]):
        a, r = i * 2.4 + v, 0.5 + 0.28 * i
        x, z = r * math.sin(a), r * math.cos(a)
        m.lathe([(0.44, -0.05), (0.44, 0.04)], 8).at(x, 0.03, z).paint(("leavesLight", "leaves")[i % 2])
        if i % 2 == 0:
            m.lathe([(0.08, 0), (0.26, 0.16), (0.1, 0.18)], 6).at(x, 0.08, z).paint(("blossomLight", "porcelain", "blossom")[(i // 2 + v) % 3])
    m.stands()


@city("fountain")
def fountain(m, v):
    """
    The fountain of the Mirror Square: three white shells, one over another, and in the topmost a
    rose of gilt bronze that the water comes out of.
    """
    m.lathe([(3.3, 0), (3.3, 0.24), (2.9, 0.24), (2.9, 0.8), (3.1, 0.9), (3.1, 1.05), (2.65, 1.05), (2.55, 0.7)], 16).paint(PALE)
    m.lathe([(2.6, 0.82), (2.6, 0.86)], 16).paint("poolTurquoise")
    for y, r, high in ((0.6, 1.75, 1.7), (2.3, 1.05, 1.4)):
        m.lathe([(0.42, 0), (0.24, 0.4), (0.24, high - 0.5), (0.5, high - 0.3), (r, high), (r, high + 0.12), (r * 0.8, high + 0.04)], 12).at(0, y, 0).paint("ivoryLight")
        m.lathe([(r * 0.82, high + 0.06), (r * 0.82, high + 0.1)], 12).at(0, y, 0).paint("poolMint")
        for i in range(8):
            a = i / 8 * math.tau
            m.box(0.14, high - 0.5, 0.1).turn(math.degrees(a)).at((r + 0.05) * math.sin(a), y + 0.3, (r + 0.05) * math.cos(a)).paint("poolFilm")
    for i in range(6):
        a = i / 6 * math.tau
        m.box(0.3, 0.5, 0.1).tilt(x=28).turn(math.degrees(a)).at(0.24 * math.sin(a), 3.8, 0.24 * math.cos(a)).paint(("sunGold", "brass")[i % 2])
    m.lathe([(0.1, 0), (0.07, 0.7), (0.2, 0.9), (0, 1.0)], 6).at(0, 4.0, 0).paint("poolFilm")
    m.stands(5.6)


@city("cafe", 2)
def cafe(m, v):
    """A table laid for two at the edge of the water, under a parasol."""
    m.cylinder(0.05, 0.9, 6).paint("iron")
    m.lathe([(0.62, 0.3), (0.56, 0.86), (0.56, 0.9)], 8).paint("paintWhite")
    m.cylinder(0.05, 2.5, 5).at(0, 0.9, 0).paint("woodPale")
    m.lathe([(1.35, 0), (0.9, 0.36), (0, 0.62)], 8).at(0, 2.8, 0).paint(("canvas", "lampRose")[v])
    m.lathe([(1.37, -0.16), (1.36, 0.02)], 8).at(0, 2.8, 0).paint("paintWhite")
    m.cylinder(0.09, 0.16, 6).at(0.25, 0.9, 0.2).paint("coralPink")
    m.cylinder(0.09, 0.1, 6).at(-0.25, 0.9, -0.1).paint("porcelain")
    for s in (-1, 1):
        m.box(0.5, 0.08, 0.5).at(s * 1.1, 0.5, 0.1).paint("bronze")
        m.box(0.07, 0.6, 0.46).at(s * 1.34, 0.52, 0.1).paint("bronze")
        for x in (-0.2, 0.2):
            for z in (-0.1, 0.3):
                m.box(0.05, 0.5, 0.05).at(s * 1.1 + x, 0, z).paint("bronze")
    m.stands(2.6, 1.0)


@city("stall", 3)
def stall(m, v):
    """The market under striped cloth: flowers, fruit, and glass that somebody has blown on the spot."""
    for x in (-1.5, 1.5):
        for z in (-0.8, 0.8):
            m.box(0.12, 2.5 if z < 0 else 2.2, 0.12).at(x, 0, z).paint(PALE)
    m.box(3.1, 0.85, 1.1).at(0, 0, -0.1).paint("ivoryLight")
    m.box(3.2, 0.1, 1.3).at(0, 0.85, -0.05).paint("woodPale")
    pair = (("lampRose", "paintWhite"), ("wallYellow", "paintWhite"), ("canvasBlue", "paintWhite"))[v]
    for i in range(7):
        x = -1.62 + i * 0.54
        m.loft([[(x - 0.27, 2.62, -1.1), (x + 0.27, 2.62, -1.1), (x + 0.27, 2.52, -1.1), (x - 0.27, 2.52, -1.1)], [(x - 0.27, 2.1, 1.3), (x + 0.27, 2.1, 1.3), (x + 0.27, 1.86, 1.3), (x - 0.27, 1.86, 1.3)]]).paint(pair[i % 2])
    if v == 0:
        for i in range(6):
            x = -1.25 + i * 0.5
            m.lathe([(0.12, 0), (0.18, 0.34)], 6).at(x, 0.95, 0.1).paint("bronze")
            m.box(0.42, 0.34, 0.4).at(x, 1.24, 0.1).turn(i * 35).paint(("blossom", "coralPink", "coralLavender", "blossomLight", "coralYellow")[i % 5]).use("leaves")
    elif v == 1:
        for i, c in enumerate(("coralOrange", "coralRed", "steamLime", "coralYellow")):
            m.box(0.66, 0.2, 0.8).at(-1.1 + i * 0.74, 0.95, 0.1).paint("crateDark")
            for k in range(4):
                m.box(0.24, 0.24, 0.24).at(-1.25 + i * 0.74 + 0.28 * (k % 2), 1.1, -0.1 + 0.34 * (k // 2)).turn(45 * k).paint(c)
    else:
        for i in range(6):
            x = -1.25 + i * 0.5
            m.lathe([(0.12, 0), (0.17, 0.16), (0.06, 0.4), (0.12, 0.56)], 6).at(x, 0.95, 0.24 * (i % 2)).paint(("poolTurquoise", "paneRose", "coralYellow")[i % 3])
    m.stands(3.2, 1.6)


@city("well")
def well(m, v):
    """A well-head of white stone, carved like a basket, with a lid of green bronze."""
    m.lathe([(1.1, 0), (1.1, 0.18), (0.74, 0.18), (0.86, 0.9), (1.0, 1.0), (1.0, 1.14)], 8).paint(PALE)
    m.lathe([(0.82, 1.14), (0.5, 1.34), (0, 1.4)], 8).paint("bronze")
    m.box(0.16, 0.2, 0.16).at(0, 1.38, 0).paint("sunGold")
    m.stands(1.8)


@city("cut")
def cut_rose(m, v):
    """One rose with a long stalk, laid down on the stone. It is larger than life, so that it is found."""
    m.box(0.05, 0.05, 0.8).at(0, 0.0, -0.1).turn(8).paint("shoreLeafDark")
    for x, z, turn in ((0.12, -0.1, 40), (-0.1, -0.28, -46)):
        m.box(0.2, 0.03, 0.1).turn(turn).at(x, 0.03, z).paint("leavesLight")
    for r, y, colour in ((0.17, 0.0, "coralPink"), (0.13, 0.08, "blossom"), (0.07, 0.15, "blossomLight")):
        m.lathe([(r * 0.7, 0), (r, 0.06), (r * 0.8, 0.13)], 6).turn(r * 400).at(0.05, y, 0.36).paint(colour)


@city("float", sits="joint")
def float_light(m, v):
    """A paper rose with a light in it that lies on the shallow water of the square."""
    for k, (r, y, colour) in enumerate(((0.42, 0.0, "leavesLight"), (0.36, 0.05, "coralPink"), (0.25, 0.13, "blossomLight"))):
        for i in range(6):
            a = math.tau * i / 6 + k * 0.5
            m.box(r * 0.62, 0.05, r * 0.62).tilt(x=-18 - k * 14).turn(math.degrees(a)).at(math.sin(a) * r * 0.62, y, math.cos(a) * r * 0.62).paint(colour)
    m.cylinder(0.08, 0.2, 6).at(0, 0.12, 0).paint("ivoryLight")
    m.cone(0.07, 0.18, 6).at(0, 0.32, 0).paint("windowLit").use("lamp")
