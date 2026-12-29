"""
The two great buildings of Rosewater (task 5.137). The Evenglass, its landmark: a slender tower
of white stone and rose plaster with a room of rose glass at the top, whose light goes over the
canals from dusk on. It is in three pieces about one middle. And the Hall of Waters under its
three domes, on the north side of the Mirror Square.
"""

import math

from kit import model
from place_rosewater_things import PALE, arcade_front, arch, climber, door, on_side, pillar, rounds, window

LACE = "ivoryLight"


def piece(name, sits="ground", part="tower"):
    return model("rose-" + name, "islet-rosewater-" + part, sits=sits)


def each_side(m, half, draw):
    """The same on the three sides of a tower that are ever seen: the front, and one to either hand."""
    with m.group() as front:
        draw()
    front.at(0, 0, half)
    for side in (-1, 1):
        on_side(m, side, half, draw)


def corners(m, half, y, high, r=0.3):
    for s in (-1, 1):
        for t in (-1, 1):
            m.lathe([(r, 0), (r, high)], 8).at(s * half, y, t * half).paint(PALE)


def ledge(m, half, y, points=0):
    """A cornice, and a row of small white points on it."""
    m.box(half * 2 + 0.5, 0.26, half * 2 + 0.5).at(0, y, 0).paint(LACE)
    m.box(half * 2 + 0.9, 0.24, half * 2 + 0.9).at(0, y + 0.26, 0).paint(PALE)
    for i in range(points):
        def one():
            x = (i - (points - 1) / 2) * half * 2 / points
            m.box(0.22, 0.44, 0.14).at(x, y + 0.5, 0.3).paint(PALE)
            m.box(0.2, 0.2, 0.12).tilt(z=45).at(x, y + 1.0, 0.3).paint(PALE)
        each_side(m, half, one)


@piece("tower-foot")
def foot(m, v):
    m.box(9.4, 0.3, 9.4).paint(LACE)
    m.box(8.6, 0.3, 8.6).at(0, 0.3, 0).paint(PALE)
    half = 3.5
    m.box(half * 2 + 0.4, 1.6, half * 2 + 0.4).at(0, 0.6, 0).paint(LACE)
    m.box(half * 2, 15.0, half * 2).at(0, 0.6, 0).paint("lampRose")
    corners(m, half, 0.6, 15.0, 0.42)
    door(m, 0, 0.6, half + 0.2, "bronze", 1.9, 3.4)

    def tall():
        # Three tall blind arches from the foot of the shaft to its head, with windows one over another.
        for x in (-2.1, 0, 2.1):
            arch(m, x, 5.0, 0, 1.6, 9.2, 0.08, True).paint(PALE)
            arch(m, x, 5.1, 0.05, 1.24, 8.8, 0.08, True).paint("blossomLight")
            for k, y in enumerate((5.8, 8.6, 11.2)):
                if x == 0 or k == 1:
                    window(m, x, y, 0.13, 0.62, 1.7, lit=(k + int(x)) % 2 == 0, pointed=True, sill=False)

    each_side(m, half, tall)
    m.box(half * 2 + 0.36, 0.26, half * 2 + 0.36).at(0, 4.5, 0).paint(PALE)
    climber(m, -2.6, 0.7, half + 0.22, 4.4, 0.5, 0)
    ledge(m, half, 15.6, 5)
    m.stands(9.2)


@piece("tower-middle")
def middle(m, v):
    """Two floors behind white arcades, the upper a little narrower."""
    y = 16.1
    for half, high, count in ((3.1, 7.2, 5), (2.8, 6.6, 4)):
        m.box(half * 2 - 1.0, high, half * 2 - 1.0).at(0, y, 0).paint("lampRose")

        def open_side():
            arcade_front(m, half * 2 - 0.4, count, y + 0.1, high * 0.72, -0.2, LACE, r=0.13, thick=0.3)
            m.box(half * 2, high * 0.28, 0.4).at(0, y + high * 0.72, -0.2).paint(LACE)
            rounds(m, half * 2 - 0.8, count, y + high * 0.84, 0.02, 0.24)
            for i in range(count - 1):
                window(m, (i - (count - 2) / 2) * 1.2, y + 0.7, -0.5, 0.74, high * 0.42, lit=(i + count) % 3 != 0, pointed=True, sill=False)

        each_side(m, half, open_side)
        m.box(half * 2, high, 0.3).at(0, y, -half + 0.15).paint("lampRose")
        corners(m, half - 0.1, y, high, 0.3)
        y += high
        ledge(m, half, y, 5)
        y += 0.5
    m.stands()


@piece("tower-top")
def top(m, v):
    """The room of rose glass, eight-sided, in ribs of white stone, under a dome like a bud."""
    y = 30.9
    m.lathe([(3.0, 0), (2.8, 0.6), (2.7, 1.6), (2.9, 1.8), (2.9, 2.0)], 8).at(0, y, 0).paint(PALE)
    for i in range(8):
        a = (i + 0.5) / 8 * math.tau
        pillar(m, 2.62 * math.sin(a), y + 2.0, 2.62 * math.cos(a), 5.4, 0.16, 6)
        m.lathe([(0.2, 0), (0.24, 0.4), (0, 1.5)], 6).at(2.8 * math.sin(a), y + 7.7, 2.8 * math.cos(a)).paint(PALE)
    m.lathe([(2.2, 0), (2.36, 1.6), (2.36, 3.8), (2.2, 5.4)], 8).at(0, y + 2.0, 0).paint("paneRose").use("lamp")
    for h in (1.7, 3.6):
        m.lathe([(2.44, 0), (2.44, 0.16)], 8).at(0, y + 2.0 + h, 0).paint(PALE)
    m.lathe([(3.0, 0), (3.0, 0.36), (2.6, 0.5)], 8).at(0, y + 7.36, 0).paint(PALE)
    m.lathe([(2.4, 0), (2.7, 0.9), (2.4, 2.4), (1.4, 4.2), (0.4, 5.6), (0.16, 7.4)], 12).at(0, y + 7.8, 0).paint("bronze")
    for i in range(8):
        a = i / 8 * math.tau
        m.loft([[(r * math.sin(a + d), y + 7.8 + h, r * math.cos(a + d)) for d, r in ((-0.05, r0), (0.05, r0), (0.0, r0 + 0.12))] for r0, h in ((2.36, 0), (2.66, 0.9), (2.36, 2.4), (1.36, 4.2), (0.36, 5.6))]).paint("sunGold")
    m.ball(0.42, 1).at(0, y + 15.3, 0).paint("sunGold")
    m.lathe([(0.1, 0), (0.1, 1.2), (0, 2.0)], 5).at(0, y + 15.6, 0).paint("sunGold")
    m.light(0, y + 4.6, 0)
    m.stands()


def dome(m, x, y, z, r, colour, lamp=True):
    """A drum with windows, and a dome over it with a small lantern on top."""
    m.lathe([(r, 0), (r, r * 0.6)], 12).at(x, y, z).paint(LACE)
    m.lathe([(r * 1.1, 0), (r * 1.1, 0.24)], 12).at(x, y + r * 0.6, z).paint(PALE)
    for i in range(12):
        a = (i + 0.5) / 12 * math.tau
        if math.cos(a) > -0.5:
            with m.group() as pane:
                arch(m, 0, 0, 0, r * 0.26, r * 0.42, 0.1).paint("windowLit").use("window")
            pane.turn(math.degrees(a)).at(x + r * 0.95 * math.sin(a), y + r * 0.1, z + r * 0.95 * math.cos(a))
    m.lathe([(r * 1.02, 0), (r * 1.04, r * 0.3), (r * 0.86, r * 0.72), (r * 0.5, r * 1.02), (r * 0.14, r * 1.16)], 16).at(x, y + r * 0.6 + 0.24, z).paint(colour)
    m.lathe([(r * 0.18, 0), (r * 0.18, r * 0.34), (r * 0.24, r * 0.4), (0, r * 0.74)], 8).at(x, y + r * 1.74, z).paint(PALE)
    m.ball(0.2, 1).at(x, y + r * 2.5, z).paint("sunGold")


@piece("hall", part="hall")
def hall(m, v):
    """The Hall of Waters: a front of five arches like a row of waves, and three domes behind it."""
    wide, deep, front = 20.0, 9.0, 4.5
    m.box(wide + 0.8, 0.24, deep + 0.6).paint(LACE)
    m.box(wide, 6.2, deep - 1.2).at(0, 0.2, -0.6).paint("ivoryLight")
    # Bands of rose in the white wall.
    for y in (1.6, 3.0, 4.4):
        m.box(wide + 0.04, 0.34, deep - 1.16).at(0, y, -0.6).paint("lampRose")
    for i in range(5):
        x = (i - 2) * 4.0
        w, h = (3.4, 5.6) if i == 2 else (2.7, 4.5)
        arch(m, x, 0.2, front - 1.2, w + 0.7, h + 0.5, 1.0).paint(PALE)
        arch(m, x, 0.2, front - 0.25, w + 0.2, h + 0.12, 0.1).paint("sunGold" if i == 2 else "blossomLight")
        arch(m, x, 0.2, front - 0.2, w - 0.24, h - 0.2, 0.1).paint("paneRose" if i == 2 else "windowLit").use("window")
        door(m, x, 0.24, front - 0.12, "bronze", 1.3 if i == 2 else 1.0, 2.5 if i == 2 else 2.0, lamp=False)
        for s in (-1, 1):
            pillar(m, x + s * (w / 2 + 0.24), 0.2, front + 0.1, h * 0.56, 0.17)
    m.box(wide + 0.5, 0.3, deep - 0.6).at(0, 6.3, -0.4).paint(PALE)
    # The wall over the arches rises like a wave three times.
    for x, w, h in ((0, 6.4, 4.2), (-6.4, 5.0, 2.6), (6.4, 5.0, 2.6)):
        arch(m, x, 6.6, front - 1.3, w, h, 0.7).paint("ivoryLight")
        arch(m, x, 6.6, front - 0.62, w - 0.6, h - 0.36, 0.08).paint("lampRose")
        m.lathe([(0.2, 0), (0.26, 0.4), (0, 1.5)], 6).at(x, 6.6 + h - 0.1, front - 0.95).paint("sunGold")
    m.lathe([(1.3, 0), (1.3, 0.1)], 12).tilt(x=90).at(0, 8.4, front - 0.52).paint(PALE)
    m.lathe([(1.08, 0), (1.08, 0.12)], 12).tilt(x=90).at(0, 8.4, front - 0.48).paint("paneRose").use("window")
    for i in range(4):
        m.box(0.09, 2.1, 0.08).tilt(z=45 * i).at(0, 8.4, front - 0.3).paint(PALE)
    dome(m, 0, 6.4, -0.9, 3.5, "bronze")
    for s in (-1, 1):
        dome(m, s * 6.8, 6.4, -1.0, 2.2, "bronze")
        with m.group() as wall:
            for z in (-2.2, 0.6):
                window(m, z, 1.6, 0, 1.0, 2.8, pointed=True, sill=False)
        wall.turn(90 * s).at(s * wide / 2, 0, 0)
        m.light(s * 4.0, 3.0, front + 0.5)
    m.stands(wide + 0.3, deep)
