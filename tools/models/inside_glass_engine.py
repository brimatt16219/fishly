"""
Within the Glass Engine of Burnishaw (task 5.138): glass between white iron on a foot of brick,
a floor of cream and red, an engine of brass that is polished more than it is used, palms in
copper tubs, and round tables for whoever came to look and stayed.

The outline is in packages/content/src/insides/glassEngine.json, and what stands where in
glassEngine.ts beside it. The two wheels turn by the page and are burn-cog.
"""

import math

from insides import Room, THICK, tiles
from kit import model

GROUP = "inside-glass-engine"
BRASS, GOLD, COPPER, IRON = "brass", "crownGoldLight", "copperGreen", "iron"


def hall(name, variants=1, sits="ground"):
    return model("engine-" + name, GROUP, variants=variants, sits=sits)


def lamp(m, x, y, z, r=0.16):
    m.lathe([(r * 0.5, 0), (r, r), (r * 0.9, r * 1.9), (0.02, r * 2.6)], 6).at(x, y, z).paint("lantern").use("lamp")


def panes(m, long, high, edge):
    """Glass from the knee up, in white iron, and round heads of brass over every second pane."""
    wide = long + THICK * 0.85
    m.box(wide, 1.0, THICK).at(0, 0, -THICK / 2).paint("kilnBrick")
    m.box(wide, 0.16, THICK + 0.16).at(0, 1.0, -THICK / 2 + 0.04).paint("ivoryLight")
    m.box(wide, high - 1.1, 0.1).at(0, 1.1, -THICK / 2).paint("glassPale")
    count = max(2, round(long / 1.5))
    for i in range(count + 1):
        x = -long / 2 + long * i / count
        m.box(0.2 if i % 2 == 0 else 0.1, high - 1.1, 0.2).at(x, 1.1, -THICK / 2 + 0.1).paint("ivoryLight")
    for y in (2.7, 4.1):
        m.box(wide, 0.1, 0.16).at(0, y, -THICK / 2 + 0.1).paint("ivoryLight")
    # What is green outside is seen through it.
    for i in range(0, count, 2):
        x = -long / 2 + long * (i + 0.5) / count
        m.box(long / count * 0.7, 0.5 + 0.35 * (i % 4 == 0), 0.03).at(x, 1.16, -THICK / 2 + 0.07).paint("leavesLight")
    m.box(wide, 0.24, THICK + 0.12).at(0, high - 0.1, -THICK / 2).paint(BRASS)


_room = Room("glassEngine.json", "glass-engine", GROUP)
_room.floor(tiles(("ivoryLight", "kilnBrick", "ivoryLight", "paintWhite"), 1.5), stub="ivoryShade", under="rustStoneDark", rim=BRASS)
_room.walls(panes)


def pipe(m, points, r=0.13, colour=BRASS):
    """A pipe along the axes, with a ring wherever it turns."""
    for (ax, ay, az), (bx, by, bz) in zip(points, points[1:]):
        w, h, d = abs(bx - ax), abs(by - ay), abs(bz - az)
        m.box(w + r * 2, h + r * 2, d + r * 2).at((ax + bx) / 2, min(ay, by) - r, (az + bz) / 2).paint(colour)
        m.box(r * 2.7, r * 2.7, r * 2.7).at(bx, by - r * 1.35, bz).paint(GOLD)


@hall("bed")
def engine(m, v):
    """The engine: a long bed of green iron, a post for each of the two wheels, a cylinder of brass, and a beam that ends in a crown."""
    m.box(8.0, 0.3, 1.9).paint("rustStoneDark")
    m.box(7.6, 0.4, 1.5).at(0, 0.3, 0).paint("shoreLeafDark")
    m.box(7.8, 0.12, 1.7).at(0, 0.7, 0).paint(BRASS)
    for x in (-1.7, 2.3):
        for s in (-1, 1):
            m.loft([[(x + s * 0.9 - 0.14, 0.8, -0.5), (x + s * 0.9 + 0.14, 0.8, -0.5), (x + s * 0.9 + 0.14, 0.8, -0.2), (x + s * 0.9 - 0.14, 0.8, -0.2)], [(x - 0.14, 3.0, -0.5), (x + 0.14, 3.0, -0.5), (x + 0.14, 3.0, -0.2), (x - 0.14, 3.0, -0.2)]]).paint("shoreLeafDark")
        m.cylinder(0.34, 0.5, 8).tilt(x=90).at(x, 2.85, -0.4).paint(GOLD)
    # The cylinder, and the rod that never quite reaches the wheel.
    m.lathe([(0.62, 0), (0.62, 0.2), (0.5, 0.26), (0.5, 1.7), (0.62, 1.76), (0.62, 1.96), (0.2, 2.2)], 10).at(3.4, 0.8, 0.2).paint(BRASS)
    m.cylinder(0.08, 1.3, 6).at(3.4, 2.9, 0.2).paint("fishSilver")
    m.box(0.5, 0.26, 0.4).at(3.4, 4.1, 0.2).paint(GOLD)
    for x in (-3.6, -0.0):
        m.lathe([(0.2, 0), (0.1, 0.2), (0.1, 0.8), (0.2, 0.94), (0, 1.2)], 7).at(x, 0.8, 0.6).paint(GOLD)
    m.box(3.5, 0.07, 0.07).at(-1.8, 1.5, 0.6).paint("feltRed")
    m.stands(8.0, 1.9)


@hall("boiler")
def boiler(m, v):
    """The boiler: copper, round as a teapot and kept as clean, with a small fire and a gauge that goes up to a painted star."""
    m.lathe([(1.5, 0), (1.5, 0.5), (1.3, 0.6)], 12).paint("kilnBrick")
    m.lathe([(1.25, 0), (1.5, 0.5), (1.5, 2.3), (1.1, 3.1), (0.5, 3.4)], 12).at(0, 0.6, 0).paint("rustStone")
    for y in (1.2, 2.7):
        m.lathe([(1.54, 0), (1.54, 0.16)], 12).at(0, y, 0).paint(BRASS)
    m.lathe([(0.5, 0), (0.5, 0.5), (0.34, 0.7)], 8).at(0, 3.9, 0).paint(BRASS)
    m.box(0.9, 0.6, 0.2).at(0, 0.7, 1.4).paint(IRON)
    m.box(0.6, 0.34, 0.06).at(0, 0.82, 1.52).paint("windowLit").use("flame")
    with m.group() as gauge:
        m.cylinder(0.46, 0.14, 12).paint(GOLD)
        m.cylinder(0.38, 0.05, 12).at(0, 0.13, 0).paint("paintWhite")
        m.box(0.05, 0.03, 0.34).at(0.06, 0.18, -0.12).turn(-24).paint("feltRed")
        m.box(0.12, 0.03, 0.12).at(0.2, 0.18, -0.2).turn(45).paint("crownGold")
    gauge.tilt(x=90).at(0, 2.05, 1.46)
    pipe(m, [(-1.3, 2.5, -0.6), (-2.3, 2.5, -0.6), (-2.3, 0.5, -0.6)])
    m.light(0, 1.1, 1.5)
    m.stands(3.0, 3.0)


@hall("palm", variants=2)
def palm(m, v):
    """A palm in a copper tub. The second has been here longer, and leans to the glass."""
    high = (2.5, 3.3)[v]
    m.lathe([(0.5, 0), (0.66, 0.7), (0.72, 0.76), (0.72, 0.9)], 9).paint("rustStone")
    m.lathe([(0.7, 0), (0.7, 0.1)], 9).at(0, 0.4, 0).paint(BRASS)
    m.cylinder(0.6, 0.06, 9).at(0, 0.84, 0).paint("bogWood")
    lean = (0.0, 0.35)[v]
    for i in range(4):
        m.cylinder(0.17 - i * 0.015, high / 4 + 0.04, 7).at(lean * (i / 4) ** 2, 0.86 + high / 4 * i, 0).paint("boxWood" if i % 2 else "boxWoodDark")
    top = 0.86 + high
    for i in range(8):
        a = i / 8 * math.tau + v * 0.3
        c, s = math.cos(a), math.sin(a)
        long = 1.25 if i % 2 else 1.0
        def ring(r, y, w):
            return [(lean + r * c - w * s, top + y, r * s + w * c), (lean + r * c + w * s, top + y, r * s - w * c), (lean + r * c, top + y + 0.07, r * s)]
        m.loft([ring(0.05, 0, 0.06), ring(long * 0.45, 0.3, 0.2), ring(long * 0.8, 0.06, 0.16), ring(long, -0.4, 0.03)]).paint("palmLeaf" if i % 2 else "leavesLight").use("leaves")
    m.stands(1.4, 1.4)


@hall("bench")
def bench(m, v):
    """A bench of green iron and red leather, for looking at an engine from."""
    for x in (-0.85, 0.85):
        m.box(0.1, 0.46, 0.5).at(x, 0, 0).paint("shoreLeafDark")
        m.box(0.12, 0.12, 0.62).at(x, 0.72, 0).paint(BRASS)
        m.box(0.08, 0.3, 0.08).at(x, 0.46, 0.24).paint(BRASS)
    m.box(1.9, 0.12, 0.56).at(0, 0.46, 0).paint("feltRed")
    m.box(1.9, 0.5, 0.1).at(0, 0.62, -0.26).paint("feltRed")
    m.box(2.0, 0.08, 0.14).at(0, 1.1, -0.26).paint(BRASS)
    m.stands(2.0, 0.7)


@hall("table")
def table(m, v):
    """A small round table with two chairs, a pot of tea and a slice of something."""
    m.lathe([(0.3, 0), (0.07, 0.1), (0.07, 0.68)], 8).paint(BRASS)
    m.cylinder(0.56, 0.06, 12).at(0, 0.68, 0).paint("paintWhite")
    m.lathe([(0.58, 0), (0.58, 0.05)], 12).at(0, 0.67, 0).paint(BRASS)
    m.lathe([(0.08, 0), (0.15, 0.08), (0.12, 0.2), (0.04, 0.26)], 8).at(-0.1, 0.74, -0.12).paint("rustStone")
    for x, z in ((0.26, 0.1), (-0.26, 0.22)):
        m.cylinder(0.07, 0.08, 7).at(x, 0.74, z).paint("ivoryLight")
    m.box(0.18, 0.09, 0.12).at(0.14, 0.74, -0.28).paint("blossomLight")
    for s in (-1, 1):
        m.cylinder(0.24, 0.07, 9).at(s * 0.96, 0.44, 0).paint("feltRed")
        m.cylinder(0.05, 0.44, 6).at(s * 0.96, 0, 0).paint("shoreLeafDark")
        m.box(0.06, 0.5, 0.36).at(s * 1.18, 0.46, 0).paint("shoreLeafDark")
    m.stands(2.4, 1.2)


@hall("carpet")
def carpet(m, v):
    """A red carpet up to the water, and the daylight of the doors on the end of it."""
    m.box(2.2, 0.03, 3.4).at(0, 0, -0.1).paint("feltRed")
    for x in (-1.0, 1.0):
        m.box(0.1, 0.035, 3.4).at(x, 0, -0.1).paint(GOLD)
    m.land([(-1.0, 0.6), (1.0, 0.6), (1.2, 1.7), (-1.2, 1.7)], 0.05, -0.02).paint("crownGoldLight").use("glow")


@hall("lamp", sits="wall")
def wall_lamp(m, v):
    """Two round lamps on a brass arm, on one of the iron posts."""
    m.box(0.16, 0.9, 0.1).at(0, 2.5, 0.1).paint(BRASS)
    m.box(0.9, 0.08, 0.08).at(0, 2.9, 0.3).paint(BRASS)
    m.box(0.08, 0.08, 0.3).at(0, 2.9, 0.18).paint(BRASS)
    for x in (-0.42, 0.42):
        lamp(m, x, 2.98, 0.3, 0.2)
    m.light(0, 3.1, 0.4)
