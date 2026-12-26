"""
The hall under the Snow (task 5.71.2): gold to the roof, sorted by size, a pool for the
Half-Pint, and at a desk made for somebody a good deal larger a very small crab. The outline
is in halfPintInside.json, and what stands where in packages/content/src/insides/halfPintInside.ts.
"""

import math

from insides import THICK, Room, model, tiles
from townsfolk import head_of, townsperson

GROUP = "inside-half-pint"
GOLD = ("crownGold", "crownGoldLight", "crownGoldDark", "crownGoldPale")


def thing(name, variants=1, sits="ground"):
    return model(name, GROUP, variants=variants, sits=sits)


def drawers(m, long, high, edge):
    """Bank wall: dark stone, and on it rows of small brass drawers, each with a label."""
    m.box(long + THICK * 0.8, high, THICK).at(0, 0, -THICK / 2).paint("blanketBlueDark")
    m.box(long, 0.5, 0.14).at(0, 0, 0.05).paint("inkStone")
    count = max(1, round(long / 0.9))
    each = long / count
    for i in range(count):
        x = -long / 2 + (i + 0.5) * each
        for j in range(4):
            y = 0.66 + j * 0.78
            m.box(each - 0.12, 0.64, 0.1).at(x, y, 0.04).paint("bronze" if (i + j) % 3 else "brass")
            m.box(each * 0.4, 0.14, 0.05).at(x, y + 0.32, 0.1).paint("ivoryLight")
    m.box(long, 0.24, 0.22).at(0, high - 0.76, 0.08).paint("crownGoldDark")
    m.box(long + THICK, 0.14, THICK + 0.16).at(0, high, -THICK / 2).paint("inkDark")


hall = Room("halfPintInside.json", "small-change-hall", GROUP)
hall.floor(tiles(("blanketBlue", "blanketBlueLight", "nightIce"), 1.3), stub="inkStone", under="inkDark", rim="tableStone", deep=1.6)
hall.walls(drawers)


def coin(m, x, y, z, k, r=0.17):
    m.cylinder(r, 0.06, 8).tilt(x=(k * 41) % 50 - 25, z=(k * 67) % 50 - 25).at(x, y, z).paint(GOLD[k % 4])


@thing("hoard-heap", 2)
def heap(m, v):
    """Gold, in a heap that has been combed."""
    r, h = (2.0, 2.5) if v == 0 else (1.7, 1.7)
    m.lathe([(r, 0), (r * 0.82, h * 0.3), (r * 0.5, h * 0.66), (r * 0.18, h * 0.94), (0.05, h)], 11).paint("crownGoldDark")
    m.lathe([(r * 0.86, h * 0.26), (r * 0.6, h * 0.56), (r * 0.52, h * 0.6)], 11).paint("crownGold")
    for k in range(26):
        a = k * 2.4
        t = (k + 0.5) / 26
        coin(m, math.cos(a) * r * (1 - t) * 0.94, h * t * 0.96, math.sin(a) * r * (1 - t) * 0.94, k)
    if v:
        m.lathe([(0.2, 0), (0.06, 0.14), (0.06, 0.34), (0.3, 0.5), (0.34, 0.8)], 8).tilt(z=20).at(-0.5, h * 0.6, 0.6).paint("crownGoldPale")
        m.box(0.12, 0.12, 0.12).turn(45).at(0.7, h * 0.52, 0.5).paint("coralRed")
    else:
        m.lathe([(0.36, 0), (0.4, 0.2)], 8).tilt(x=16).at(0.4, h * 0.72, 0.5).paint("crownGoldLight")
        for k in range(5):
            a = k / 5 * math.tau
            m.pyramid(0.14, 0.2, 0.1).at(0.4 + math.cos(a) * 0.34, h * 0.72 + 0.18, 0.55 + math.sin(a) * 0.34).paint("crownGoldLight")
    m.stands(r * 1.9)


@thing("hoard-desk")
def desk(m, v):
    """A banker's desk for somebody of two metres, a ledger as large as a door, a sign that says he is open, and one coin that is being looked into."""
    m.box(3.4, 0.9, 1.5).paint("wreckHull")
    for x in (-1.1, 0, 1.1):
        m.box(0.9, 0.62, 0.08).at(x, 0.14, 0.76).paint("wreckHullTop")
        m.box(0.16, 0.08, 0.08).at(x, 0.42, 0.82).paint("brass")
    m.box(3.7, 0.12, 1.8).at(0, 0.9, 0).paint("steamGreen")
    m.box(3.7, 0.14, 0.12).at(0, 0.89, 0.86).paint("brass")
    for s in (-1, 1):
        m.box(0.8, 0.05, 0.9).tilt(z=-s * 5).at(s * 0.42 + 0.9, 1.02, -0.05).paint("ivoryLight")
        for k in range(4):
            m.box(0.56, 0.02, 0.05).at(s * 0.42 + 0.9, 1.09, -0.32 + k * 0.18).paint("inkIndigo")
    for k in range(5):
        m.cylinder(0.14, 0.07, 8).at(-1.4, 1.02 + k * 0.07, 0.3).paint(GOLD[k % 2])
    for k in range(3):
        m.cylinder(0.12, 0.07, 8).at(-1.04, 1.02 + k * 0.07, 0.4).paint(GOLD[(k + 1) % 2])
    m.box(0.66, 0.34, 0.05).tilt(x=-14).at(-0.86, 1.02, 0.66).paint("paintWhite")
    m.box(0.46, 0.1, 0.03).tilt(x=-14).at(-0.86, 1.14, 0.68).paint("leaves")
    m.stands(3.7, 1.8)


@thing("hoard-lamp")
def lamp(m, v):
    """A tall lamp with a green shade, bent low over the desk so that it lights what is small."""
    m.cylinder(0.32, 0.1, 9).paint("brass")
    m.cylinder(0.05, 2.5, 7).paint("brass")
    m.box(0.9, 0.08, 0.08).at(-0.4, 2.44, 0).paint("brass")
    m.lathe([(0.42, 2.0), (0.3, 2.22), (0.1, 2.44)], 10).at(-0.84, 0, 0).paint("steamGreen")
    m.lathe([(0.34, 1.98), (0.2, 2.06)], 9).at(-0.84, 0, 0).paint("lantern").use("lamp")
    m.light(-0.84, 1.9, 0.2)
    m.stands(0.6)


@thing("hoard-chest", 2)
def chest(m, v):
    """A chest off a ship: open and full, or shut and sat upon by three more small ones."""
    m.box(1.5, 0.7, 0.9).paint("wreckHullTop")
    for x in (-0.6, 0, 0.6):
        m.box(0.12, 0.74, 0.94).at(x, 0, 0).paint("bronzeDark")
    if v == 0:
        m.box(1.5, 0.5, 0.14).tilt(x=-18).at(0, 0.7, -0.44).paint("wreckHull")
        m.box(1.3, 0.12, 0.7).at(0, 0.64, 0).paint("crownGoldDark")
        for k in range(12):
            coin(m, -0.5 + (k % 5) * 0.25, 0.74 + (k % 3) * 0.05, -0.2 + (k % 4) * 0.14, k)
        m.light(0, 1.1, 0)
    else:
        m.lathe([(0.0, 0), (0.45, 0.01), (0.45, 0.02)], 8).at(0, 0.68, 0).paint("wreckHull")
        m.box(1.54, 0.16, 0.94).at(0, 0.7, 0).paint("wreckHull")
        m.box(0.7, 0.4, 0.5).turn(12).at(-0.3, 0.86, 0).paint("canvasRed")
        m.box(0.5, 0.3, 0.4).turn(-10).at(0.4, 0.86, 0.05).paint("paneTeal")
        m.box(0.36, 0.24, 0.3).turn(30).at(-0.3, 1.26, 0).paint("sunGold")
    m.box(0.2, 0.22, 0.08).at(0, 0.44, 0.47).paint("crownGoldLight")
    m.stands(1.6, 1.0)


@thing("hoard-spoons")
def spoons(m, v):
    """A stand for thirteen spoons. One hook is empty, and has a label."""
    m.box(1.8, 0.12, 0.6).paint("wreckHull")
    for x in (-0.8, 0.8):
        m.box(0.1, 2.0, 0.1).at(x, 0, 0).paint("wreckHull")
    for y in (1.9, 1.05):
        m.box(1.8, 0.1, 0.14).at(0, y, 0).paint("wreckHullTop")
    for j, y in enumerate((1.9, 1.05)):
        for k in range(6):
            x = -0.62 + k * 0.25
            if (j, k) == (1, 3):
                m.box(0.16, 0.2, 0.04).at(x, y - 0.24, 0.1).paint("paintWhite")
                continue
            m.box(0.05, 0.5, 0.05).at(x, y - 0.54, 0.1).paint("fishSilver")
            m.ball(0.09, 1).scale(1, 1.3, 0.5).at(x, y - 0.72, 0.1).paint("paintWhite")
    m.stands(1.8, 0.6)


@thing("hoard-shelf")
def shelf(m, v):
    """Ledgers, one for every year that ships have gone down."""
    m.box(2.6, 2.7, 0.5).paint("wreckHull")
    for j in range(4):
        m.box(2.4, 0.5, 0.1).at(0, 0.14 + j * 0.64, 0.22).paint("inkDark")
        for k in range(10):
            h = 0.36 + ((k * 7 + j * 5) % 4) * 0.035
            m.box(0.18, h, 0.2).at(-1.04 + k * 0.23, 0.14 + j * 0.64, 0.26).paint(("canvasRed", "steamGreen", "canvasBlue", "boxWoodLight")[(k * 3 + j) % 4])
    m.box(2.8, 0.12, 0.62).at(0, 2.7, 0).paint("wreckHullTop")
    m.stands(2.6, 0.6)


@thing("hoard-grate", sits="wall")
def grate(m, v):
    """The grate from within, over the pool: blue snow beyond it."""
    m.box(4.4, 2.6, 0.1).at(0, 0, 0.04).paint("nightIceLight")
    for x, y in ((-1.4, 1.9), (-0.6, 1.1), (0.4, 2.1), (1.3, 1.4), (0.9, 0.6), (-1.7, 0.7)):
        m.box(0.1, 0.1, 0.04).at(x, y, 0.1).paint("snow")
    for k in range(7):
        m.box(0.14, 2.7, 0.16).at(-1.8 + k * 0.6, 0, 0.16).paint("iron")
    for y in (0.7, 1.9):
        m.box(4.4, 0.14, 0.2).at(0, y, 0.16).paint("iron")
    m.box(5.0, 0.4, 0.4).at(0, 2.6, 0.16).paint("tableStone")


@thing("hoard-clock", sits="wall")
def clock(m, v):
    """A clock with no hours on it, but whales: one lot, one page."""
    m.cylinder(0.62, 0.14, 12).tilt(x=90).at(0, 0.62, 0.02).paint("brass")
    m.cylinder(0.5, 0.16, 12).tilt(x=90).at(0, 0.62, 0.03).paint("ivoryLight")
    m.box(0.06, 0.4, 0.04).at(0, 0.62, 0.2).paint("inkDark")
    for k in range(4):
        a = k * math.pi / 2
        m.box(0.18, 0.08, 0.04).at(math.cos(a) * 0.36, 0.59 + math.sin(a) * 0.36, 0.2).paint("slateViolet")


@townsperson("mr-small-change")
def small_change(m, v):
    """Mr Small Change: a crab no larger than a teacup would be to a giant, in half-moon glasses and sleeve garters, on a cushion."""
    m.box(0.7, 0.12, 0.6).bevel(0.05).paint("canvasRed")
    for x in (-0.32, 0.32):
        for z in (-0.27, 0.27):
            m.ball(0.05, 1).at(x, 0.02, z).paint("sunGold")
    for s in (-1, 1):
        for k in range(3):
            m.box(0.3, 0.05, 0.05).tilt(z=-s * 26).turn(s * (k * 22 - 22)).at(s * 0.26, 0.12, 0.08 - k * 0.12).paint("crabShellDark")
        # One claw counts, the other has the pen.
        m.box(0.08, 0.2, 0.08).tilt(x=-40, z=s * 30).at(s * 0.24, 0.24, 0.14).paint("crabShell")
        m.box(0.12, 0.05, 0.12).at(s * 0.3, 0.34, 0.22).paint("sunGold")
    m.ball(0.14, 1).scale(0.9, 0.8, 1.2).at(0.34, 0.32, 0.3).paint("coralRed")
    m.pyramid(0.08, 0.14, 0.08).tilt(x=50).at(0.4, 0.42, 0.4).paint("coralRed")
    m.pyramid(0.08, 0.14, 0.08).tilt(x=50).at(0.28, 0.42, 0.4).paint("coralRed")
    m.ball(0.1, 1).at(-0.34, 0.34, 0.3).paint("coralRed")
    m.box(0.03, 0.3, 0.03).tilt(z=24).at(-0.32, 0.4, 0.36).paint("paintWhite")
    m.lathe([(0.2, 0.12), (0.3, 0.22), (0.28, 0.32), (0.12, 0.4)], 10).scale(1.15, 1, 0.9).paint("coralRed")
    m.box(0.3, 0.06, 0.03).at(0, 0.2, 0.26).paint("crabPale")
    m.stands(0.7)


@head_of("mr-small-change")
def small_change_head(m, v):
    for s in (-1, 1):
        m.box(0.04, 0.16, 0.04).at(s * 0.09, 0, 0.1).paint("crabShell")
        m.ball(0.07, 1).at(s * 0.09, 0.14, 0.11).paint("eye")
        m.box(0.03, 0.03, 0.02).at(s * 0.08 + 0.02, 0.22, 0.18).paint("sparkWhite")
        m.box(0.13, 0.03, 0.03).at(s * 0.09, 0.15, 0.19).paint("sunGold")
        m.box(0.13, 0.05, 0.02).at(s * 0.09, 0.1, 0.19).paint("spongeGlass")
    # A very small bowler hat.
    m.cylinder(0.14, 0.03, 9).at(0, 0.27, 0.04).paint("bogWood")
    m.lathe([(0.1, 0.3), (0.1, 0.38), (0.05, 0.43)], 9).at(0, 0, 0.04).paint("bogWood")
