"""
Within Old Punctual, the tower of Longwhile (task 5.141): the Works with its wheels and the
platforms that go between its floors, the ledge before the great hands, and the Spare Hour, where
everything has stopped in the middle of what it was doing.

Outlines are in packages/content/src/insides/longwhileInsides.json, and what stands where in
longwhileInsides.ts. The page turns `punctual-cog`, moves `punctual-platform` and sets the `dial-hand`s.
"""

import math

from insides import Room, THICK, boards
from kit import model
from near_kit import ring

GROUP = "inside-longwhile"
WOOD = ("boxWood", "boxWoodLight", "boxWoodDark")
BRASS, GOLD, DARK = "brass", "crownGold", "crownGoldDark"


def works(name, variants=1, sits="ground"):
    return model(name, GROUP, variants=variants, sits=sits)


# --- The Works ----------------------------------------------------------------------------------


def masonry(m, long, high, edge):
    """Pale stone to the knee, plaster between posts, and a belt of brass where each floor meets it."""
    wide = long + THICK * 0.85
    m.box(wide, high, THICK).at(0, 0, -THICK / 2).paint("ivory")
    m.box(wide, 0.9, THICK + 0.1).at(0, 0, -THICK / 2 + 0.03).paint("ivoryDark")
    m.box(wide, 0.14, THICK + 0.22).at(0, 0.9, -THICK / 2 + 0.05).paint("ivoryLight")
    count = max(2, round(long / 4.5))
    for i in range(count + 1):
        m.box(0.42, high, 0.3).at(-long / 2 + long * i / count, 0, 0.02).paint("boxWood")
    for y in (4.6, 9.2, 13.4):
        m.box(wide, 0.3, 0.26).at(0, y, 0.04).paint("boxWoodDark")
        m.box(wide, 0.08, 0.32).at(0, y + 0.3, 0.05).paint(BRASS)


_works = Room("longwhileInsides.json", "the-works", GROUP)
_works.floor(boards(WOOD, 0.55), stub="boxWoodDark", under="ivoryDark", rim=BRASS)
_works.walls(masonry)


def toothed(m, radius, teeth, thick, colour, rim, spokes=6, y=0.0):
    """A wheel that stands up and looks towards +z, with real gaps between its spokes."""
    points = []
    for i in range(teeth):
        for share, r in ((0.0, radius * 0.93), (0.22, radius), (0.5, radius), (0.72, radius * 0.93)):
            a = (i + share) / teeth * math.tau
            points.append((r * math.sin(a), r * math.cos(a)))
    inner = [(radius * 0.76 * math.sin(math.atan2(px, pz)), radius * 0.76 * math.cos(math.atan2(px, pz))) for px, pz in points]
    n = len(points)
    for i in range(n):
        j = (i + 1) % n
        m.loft([[(points[i][0], points[i][1], z), (points[j][0], points[j][1], z), (inner[j][0], inner[j][1], z), (inner[i][0], inner[i][1], z)] for z in (-thick / 2, thick / 2)]).paint(colour)
    for i in range(spokes):
        a = i / spokes * math.tau
        u, w = (math.sin(a), math.cos(a)), (math.cos(a), -math.sin(a))
        half = radius * 0.055
        m.loft([[(u[0] * r + w[0] * s * half * k, u[1] * r + w[1] * s * half * k, z) for r, k, s in ((radius * 0.1, 1.5, -1), (radius * 0.8, 1, -1), (radius * 0.8, 1, 1), (radius * 0.1, 1.5, 1))] for z in (-thick * 0.35, thick * 0.35)]).paint(rim)
    m.loft([[(p, q, z) for p, q in ring(radius * 0.2, 10)] for z in (-thick * 0.8, thick * 0.8)]).paint(rim)
    m.loft([[(p, q, z) for p, q in ring(radius * 0.09, 8)] for z in (-thick * 1.1, thick * 1.1)]).paint("ivoryLight")


COGS = ((3.0, 24, 0.44, BRASS, DARK), (2.0, 16, 0.36, "copperGreen", "ivoryDark"), (1.3, 12, 0.3, GOLD, "boxWoodDark"))


@works("punctual-cog", 3, sits="joint")
def works_cog(m, v):
    """The wheels of the Works: the great one of brass, a middling one gone green, a small one of gold. The page turns them."""
    radius, teeth, thick, colour, rim = COGS[v]
    toothed(m, radius, teeth, thick, colour, rim, (6, 5, 4)[v])


@works("punctual-platform")
def platform(m, v):
    """What one rides: a plate of brass and boards on the arm of a wheel, with a rail at two sides."""
    m.box(2.2, 0.14, 2.2).at(0, -0.14, 0).paint(BRASS)
    for i in range(4):
        m.box(0.48, 0.05, 2.0).at(-0.75 + i * 0.5, -0.03, 0).paint(WOOD[i % 2])
    for s in (-1, 1):
        for x in (-1, 0, 1):
            m.box(0.08, 0.9, 0.08).at(x, 0, s * 1.03).paint(DARK)
        m.box(2.2, 0.1, 0.12).at(0, 0.88, s * 1.03).paint(GOLD)
    m.lathe([(0.1, -0.9), (0.55, -0.45), (0.8, -0.14)], 8).paint(DARK)


@works("punctual-stair", 3, sits="ground")
def stair(m, v):
    """The keepers' stair, that goes up towards -x: 2.2 m over 4, 2.4 over 5, and 2.4 over 4.5."""
    long, rise = ((4.0, 2.2), (5.0, 2.4), (4.5, 2.4))[v]
    count = 9
    for i in range(count):
        y = rise * (i + 1) / count
        m.box(long / count + 0.04, 0.12, 1.84).at(-long * (i + 0.5) / count, y - 0.12, 0).paint(WOOD[i % 2])
    for s in (-1, 1):
        beam = lambda low, high, wide: [[(0, low, s * 0.98 - wide), (0, low, s * 0.98 + wide), (0, high, s * 0.98 + wide), (0, high, s * 0.98 - wide)], [(-long, rise + low, s * 0.98 - wide), (-long, rise + low, s * 0.98 + wide), (-long, rise + high, s * 0.98 + wide), (-long, rise + high, s * 0.98 - wide)]]
        m.loft(beam(-0.25, 0.1, 0.05)).paint("boxWoodDark")
        m.loft(beam(0.86, 0.95, 0.04)).paint(BRASS)
        for i in range(4):
            share = i / 3
            m.box(0.07, 0.9, 0.07).at(-long * share * 0.98 - 0.04, rise * share, s * 0.98).paint(DARK)


@works("punctual-wheel-stand")
def wheel_stand(m, v):
    """What the great wheel turns in, in the middle of the bath: two trestles of oak and a cap of brass."""
    for s in (-1, 1):
        for d in (-1, 1):
            m.loft([[(d * 1.5 + x, -0.7, s * 0.7 + z) for x, z in ((-0.17, -0.12), (0.17, -0.12), (0.17, 0.12), (-0.17, 0.12))], [(d * 0.12 + x, 3.0, s * 0.7 + z) for x, z in ((-0.17, -0.12), (0.17, -0.12), (0.17, 0.12), (-0.17, 0.12))]]).paint("boxWood")
        m.box(0.7, 0.5, 0.36).at(0, 2.7, s * 0.7).paint(BRASS)


@works("punctual-weights", 2)
def weights(m, v):
    """The weights that drive it all, each on a chain that goes up out of the picture."""
    m.box(2.0, 0.2, 2.0).paint("ivoryDark")
    for i, (x, z, y) in enumerate(((-0.5, -0.4, 1.6), (0.5, 0.4, 3.2)) if v == 0 else ((0, 0, 2.3),)):
        size = 0.42 if v == 0 else 0.6
        m.lathe([(0.1, 0), (size, 0.2), (size, 1.5), (0.12, 1.8)], 10).at(x, y, z).paint((BRASS, "copperGreen")[i])
        m.lathe([(size + 0.03, 0.5), (size + 0.03, 0.66)], 10).at(x, y, z).paint(GOLD)
        m.box(0.08, 10.6 - y, 0.08).at(x, y + 1.8, z).paint("iron")
        m.box(0.2, 0.2, 0.2).at(x, 12.2, z).paint(DARK)
    m.stands(1.6, 1.6)


@works("punctual-shaft")
def shaft(m, v):
    """The rail round the foot of the first platform's shaft."""
    for s in (-1, 1):
        for x in (-2.9, -1.2, 0.5, 1.8):
            m.box(0.1, 0.8, 0.1).at(x, 0, s * 1.36).paint(DARK)
        m.box(4.8, 0.1, 0.12).at(-0.55, 0.8, s * 1.36).paint(GOLD)


def _front(m, long, high):
    """The side of a floor that stands in the room: posts and beams of oak, and between them arches with shadow in them."""
    count = max(2, round(long / 2.9))
    each = long / count
    m.box(long + 0.1, 0.34, 0.3).at(0, high - 0.36, 0.08).paint("boxWoodDark")
    m.box(long + 0.1, 0.09, 0.36).at(0, high - 0.06, 0.1).paint(BRASS)
    m.box(long, 0.3, 0.26).at(0, 0, 0.06).paint("ivoryDark")
    for i in range(count + 1):
        m.box(0.34, high - 0.2, 0.28).at(-long / 2 + each * i, 0, 0.08).paint("boxWood")
    for i in range(count):
        x = -long / 2 + each * (i + 0.5)
        half, top = each * 0.33, high - 0.9
        arch = [(-half, 0.3), (half, 0.3), (half, top - half * 0.5)] + [(half * math.cos(a), top - half * 0.5 + half * 0.5 * math.sin(a)) for a in (math.pi * k / 6 for k in range(1, 6))] + [(-half, top - half * 0.5)]
        if top - half * 0.5 > 0.7:
            m.loft([[(x + p, q, z) for p, q in arch] for z in (0.0, 0.05)]).paint("nightIceDark" if (i + count) % 2 else "boxWoodDark")


FRONTS = ((14.0, 4.6), (8.5, 4.6), (9.0, 7.0), (7.0, 7.0), (9.0, 9.4), (9.0, 9.4), (11.0, 2.2))


@works("punctual-front", 7)
def front(m, v):
    _front(m, *FRONTS[v])


@works("punctual-post")
def post(m, v):
    """The slip of paper on a post: which wheel goes when."""
    m.box(0.16, 1.5, 0.16).paint("boxWoodDark")
    m.box(1.0, 0.8, 0.1).at(0, 1.1, 0.06).paint("boxWood")
    m.box(0.8, 0.62, 0.05).at(0, 1.19, 0.12).paint("ivoryLight")
    for i in range(4):
        m.box(0.6 - 0.1 * (i % 2), 0.05, 0.03).at(-0.02, 1.3 + i * 0.12, 0.15).paint("nightIceDark")


@works("punctual-bench")
def bench(m, v):
    """The keeper's bench: a clock in pieces, and a lens on an arm."""
    m.box(2.8, 0.14, 1.1).at(0, 0.86, 0).paint("boxWoodLight")
    for x in (-1.25, 1.25):
        for z in (-0.42, 0.42):
            m.box(0.14, 0.86, 0.14).at(x, 0, z).paint("boxWood")
    m.box(2.6, 0.1, 0.9).at(0, 0.3, 0).paint("boxWood")
    m.lathe([(0.34, 0), (0.34, 0.1)], 12).at(-0.6, 1.0, 0.05).paint("ivoryLight")
    for i, (x, z) in enumerate(((0.1, 0.2), (0.45, -0.1), (0.75, 0.25), (1.05, -0.05))):
        m.lathe([(0.13 + 0.04 * (i % 2), 0), (0.13 + 0.04 * (i % 2), 0.06)], 8).at(x, 1.0, z).paint((BRASS, GOLD, "copperGreen", GOLD)[i])
    m.box(0.05, 0.7, 0.05).at(-1.1, 1.0, -0.35).paint("iron")
    m.box(0.6, 0.05, 0.05).at(-0.84, 1.66, -0.35).paint("iron")
    m.lathe([(0.2, 0), (0.2, 0.05)], 10).at(-0.56, 1.6, -0.35).paint("glassPale")
    for i, colour in enumerate(("feltRed", "nightIce", "shoreLeafDark")):
        m.box(0.5, 0.24, 0.4).at(-0.8 + i * 0.7, 0.4, 0).paint(colour)
    m.stands(2.8, 1.1)


@works("punctual-springs")
def springs(m, v):
    """A rack with springs, long as snakes and rolled as tight as they go."""
    m.box(3.0, 0.12, 0.8).at(0, 0.3, 0).paint("boxWood")
    m.box(3.0, 0.12, 0.8).at(0, 1.25, 0).paint("boxWood")
    for x in (-1.45, 1.45):
        m.box(0.14, 1.9, 0.8).at(x, 0, 0).paint("boxWoodDark")
    for row, y in enumerate((0.42, 1.37)):
        for i in range(4):
            r = 0.22 + 0.06 * ((i + row) % 3)
            with m.group() as one:
                for k in range(2):
                    m.loft([[(p, q, z) for p, q in ring(r * (1 - k * 0.45), 10)] for z in (-0.2 - k * 0.04, 0.2 + k * 0.04)]).paint((BRASS, "iron")[(i + k) % 2])
            one.at(-1.05 + i * 0.7, y + r, 0)
    m.stands(3.0, 0.8)


@works("punctual-shelf")
def shelf(m, v):
    """Clocks that were brought to be mended. No two of them agree."""
    m.box(5.4, 3.0, 0.12).at(0, 0, -0.4).paint("boxWoodDark")
    for y in (0.1, 1.05, 2.0, 2.95):
        m.box(5.4, 0.1, 0.8).at(0, y, 0).paint("boxWood")
    for x in (-2.65, 0, 2.65):
        m.box(0.12, 3.0, 0.8).at(x, 0, 0).paint("boxWood")
    for row in range(3):
        for i in range(7):
            x, y = -2.3 + i * 0.76, 0.2 + row * 0.95
            if (i * 3 + row * 2) % 7 == 0 or abs(x) < 0.2:
                continue
            size = 0.2 + 0.07 * ((i + row) % 3)
            case = ("boxWoodLight", "feltRed", BRASS, "nightIce", "ivoryDark")[(i * 2 + row) % 5]
            m.box(size * 2.4, size * 2.6, 0.36).at(x, y, 0).paint(case)
            m.loft([[(x + p, y + size * 1.35 + q, z) for p, q in ring(size * 0.9, 10)] for z in (0.16, 0.24)]).paint("ivoryLight")
            a = (i * 5 + row * 3) / 12 * math.tau
            m.loft([[(x - math.cos(a) * 0.03, y + size * 1.35 + math.sin(a) * 0.03, z), (x + math.sin(a) * size * 0.7, y + size * 1.35 + math.cos(a) * size * 0.7, z), (x + math.cos(a) * 0.03, y + size * 1.35 - math.sin(a) * 0.03, z)] for z in (0.24, 0.27)]).paint("nightIceDark")
    m.stands(5.4, 0.9)


@works("punctual-cot")
def cot(m, v):
    """The keeper's bed, made so tight that one could wind it."""
    m.box(2.2, 0.36, 1.1).paint("boxWood")
    m.box(2.1, 0.22, 1.0).at(0, 0.36, 0).paint("pillowWhite")
    m.box(1.5, 0.08, 1.06).at(0.3, 0.56, 0).paint("nightIce")
    for i in range(3):
        m.box(0.1, 0.03, 1.08).at(-0.2 + i * 0.5, 0.63, 0).paint(GOLD)
    m.box(0.5, 0.16, 0.7).at(-0.75, 0.56, 0).paint("ivoryLight")
    m.box(0.12, 1.0, 1.1).at(-1.1, 0, 0).paint("boxWoodDark")
    m.stands(2.2, 1.1)


@works("punctual-chair")
def chair(m, v):
    """An armchair somebody has carried all the way up here, to sit and hear it strike."""
    m.box(1.0, 0.45, 0.95).paint("feltRed")
    m.box(0.8, 0.14, 0.75).at(0, 0.45, 0.06).paint("rustStone")
    m.box(1.0, 1.25, 0.26).at(0, 0, -0.4).paint("feltRed")
    for s in (-1, 1):
        m.box(0.22, 0.75, 0.95).at(s * 0.46, 0, 0).paint("feltRed")
        m.box(0.24, 0.08, 0.9).at(s * 0.46, 0.74, 0.02).paint("boxWood")
    m.stands(1.1, 1.0)


@works("punctual-chimes")
def chimes(m, v):
    """The thirteen rods that it strikes on. The last is a little shorter, and of another metal."""
    m.box(5.2, 0.2, 0.9).paint("boxWoodDark")
    for x in (-2.5, 2.5):
        m.box(0.24, 3.6, 0.4).at(x, 0, 0).paint("boxWood")
    m.box(5.4, 0.3, 0.5).at(0, 3.5, 0).paint("boxWood")
    for i in range(13):
        long = 2.9 - i * 0.14
        x = -2.1 + i * 0.35
        m.box(0.13, long, 0.13).at(x, 3.4 - long, 0).paint("ivoryCool" if i == 12 else GOLD if i % 2 else BRASS)
        m.box(0.17, 0.1, 0.17).at(x, 3.4 - long, 0).paint(DARK)
    m.stands(5.2, 0.9)


@works("punctual-ladder")
def ladder(m, v):
    """The last ladder, to the hatch behind the hands."""
    for x in (-0.4, 0.4):
        m.box(0.12, 4.3, 0.12).at(x, 0, -0.5).paint("boxWoodDark")
    for i in range(10):
        m.box(0.8, 0.09, 0.12).at(0, 0.3 + i * 0.42, -0.48).paint("boxWoodLight")
    m.box(1.7, 0.1, 1.2).at(0, 4.1, -0.5).paint("windowLit").use("glow")


@works("punctual-crates")
def crates(m, v):
    for x, y, z, s, turn in ((-0.5, 0, 0, 0.95, 6), (0.62, 0, 0.1, 0.8, -8), (-0.3, 0.95, 0, 0.7, 20)):
        with m.group() as one:
            m.box(s, s, s).paint("boxWoodLight")
            for k in (-1, 1):
                m.box(s + 0.06, 0.12, s + 0.06).at(0, s * 0.5 + k * s * 0.38 - 0.06, 0).paint("boxWood")
        one.turn(turn).at(x, y, z)
    m.stands(2.1, 1.1)


@works("punctual-lamp")
def lamp(m, v):
    """A lamp on a stem of brass, with a small wheel for its foot."""
    m.lathe([(0.32, 0), (0.32, 0.1), (0.1, 0.2)], 10).paint(DARK)
    m.cylinder(0.05, 1.3, 6).at(0, 0.15, 0).paint(BRASS)
    m.lathe([(0.1, 0), (0.24, 0.12), (0.2, 0.42), (0.06, 0.5)], 8).at(0, 1.4, 0).paint("lantern").use("lamp")
    m.cone(0.26, 0.2, 8).at(0, 1.88, 0).paint(DARK)
    m.light(0, 1.65, 0)
    m.stands(0.5, 0.5)


@works("punctual-mat")
def mat(m, v):
    """Daylight on the boards before the door, and the mat."""
    m.box(2.0, 0.02, 1.5).at(0, 0, 0).paint("windowLit").use("glow")
    m.box(1.4, 0.05, 0.9).paint("feltRed")
    for x in (-0.6, 0.6):
        m.box(0.08, 0.06, 0.9).at(x, 0, 0).paint(GOLD)


@works("punctual-pane", 2, sits="wall")
def pane(m, v):
    """A round window with the day behind it, as a clock face seen from within: its numbers are the wrong way round."""
    r = (2.0, 1.5)[v]
    plate = lambda size, z0, z1: m.loft([[(p, q, z) for p, q in ring(size, 20)] for z in (z0, z1)])
    plate(r + 0.22, 0, 0.12).paint("boxWoodDark")
    plate(r, 0.1, 0.16).paint("glassPale").use("window")
    for i in range(12):
        a = i / 12 * math.tau
        u, w = (math.sin(a), math.cos(a)), (math.cos(a), -math.sin(a))
        m.loft([[(u[0] * k * r + w[0] * s * 0.07, u[1] * k * r + w[1] * s * 0.07, z) for k, s in ((0.74, -1), (0.94, -1), (0.94, 1), (0.74, 1))] for z in (0.16, 0.22)]).paint("nightIceDark")
    for turn, long in ((0.7, 0.55), (2.6, 0.78)):
        u, w = (math.sin(turn), math.cos(turn)), (math.cos(turn), -math.sin(turn))
        m.loft([[(-w[0] * 0.09, -w[1] * 0.09, z), (u[0] * long * r, u[1] * long * r, z), (w[0] * 0.09, w[1] * 0.09, z)] for z in (0.22, 0.28)]).paint("nightIceDark")


# --- Before the hands ---------------------------------------------------------------------------


_dial = Room("longwhileInsides.json", "the-dial", GROUP)
_dial.floor(boards(("ivoryLight", "ivory", "ivoryCool"), 0.9), stub="ivoryDark", under="ivoryDark")
RISE = 9.0


@works("dial-face")
def face(m, v):
    """The great face, close by: ivory, twelve marks as tall as a person, and a sun and a moon in its middle. Its lower part goes down behind the ledge."""
    plate = lambda size, z0, z1, n=48: m.loft([[(p, RISE + q, z) for p, q in ring(size, n)] for z in (z0, z1)])
    plate(12.6, -1.4, -0.5).paint("nightIceDark")
    plate(12.2, -0.6, -0.34).paint(GOLD)
    plate(11.5, -0.5, -0.24).paint("ivoryLight")
    plate(7.4, -0.3, -0.2).paint("ivory")
    for i in range(60):
        a = i / 60 * math.tau
        hour = i % 5 == 0
        u, w = (math.sin(a), math.cos(a)), (math.cos(a), -math.sin(a))
        low, half = (7.9, 0.28 if i % 15 else 0.42) if hour else (10.7, 0.07)
        m.loft([[(u[0] * r + w[0] * s * half, RISE + u[1] * r + w[1] * s * half, z) for r, s in ((low, -1), (11.2, -1), (11.2, 1), (low, 1))] for z in (-0.24, -0.12)]).paint("nightIce" if hour else "nightIceDark")
    for i in range(16):
        a, long = i / 16 * math.tau, 5.6 if i % 2 else 6.8
        u, w = (math.sin(a), math.cos(a)), (math.cos(a), -math.sin(a))
        m.loft([[(u[0] * 2.4 - w[0] * 0.5, RISE + u[1] * 2.4 - w[1] * 0.5, z), (u[0] * long, RISE + u[1] * long, z), (u[0] * 2.4 + w[0] * 0.5, RISE + u[1] * 2.4 + w[1] * 0.5, z)] for z in (-0.2, -0.14)]).paint("oddGold" if i % 2 else GOLD)
    plate(2.7, -0.2, -0.06, 24).paint(GOLD)


@works("dial-hand", 2, sits="joint")
def hand(m, v):
    """The two hands from near by, pointing up from their pin: the short one with a moon, the long one with a leaf."""
    long, wide = ((6.0, 0.5), (9.4, 0.36))[v]
    plate = lambda corners, z0=-0.1, z1=0.1: m.loft([[(x, y, z) for x, y in corners] for z in (z0, z1)])
    plate([(-wide, -2.0), (wide, -2.0), (wide * 0.55, long * 0.7), (-wide * 0.55, long * 0.7)]).paint("nightIceDark")
    if v == 0:
        plate([(p, long * 0.78 + q) for p, q in ring(1.05, 14)]).paint("nightIceDark")
        plate([(p + 0.18, long * 0.78 + q) for p, q in ring(0.62, 14)], 0, 0.16).paint(GOLD)
    else:
        plate([(0, long * 0.62), (0.8, long * 0.74), (0, long * 0.92), (-0.8, long * 0.74)]).paint("nightIceDark")
        plate([(0, long * 0.67), (0.4, long * 0.74), (0, long * 0.86), (-0.4, long * 0.74)], 0, 0.15).paint(GOLD)
    plate([(-0.26, long * 0.86), (0.26, long * 0.86), (0, long)]).paint("nightIceDark")
    plate(ring(0.95, 14), -0.14, 0.2).paint("crownGoldLight")


@works("dial-rail")
def rail(m, v):
    """The rail of the ledge, and the stone it stands on, down to where one does not look."""
    corners = [(-9, 2.2), (-5.4, 4.6), (5.4, 4.6), (9, 2.2)]
    ends = [(-9, -2.2)] + corners + [(9, -2.2)]
    for (ax, az), (bx, bz) in zip(ends, ends[1:]):
        long = math.hypot(bx - ax, bz - az)
        turn = math.degrees(math.atan2(-(bz - az), bx - ax))
        with m.group() as piece:
            m.box(long, 0.12, 0.2).at(0, 0.98, 0).paint(GOLD)
            m.box(long, 0.16, 0.26).paint("ivoryLight")
            count = max(2, round(long / 0.8))
            for i in range(count + 1):
                m.box(0.1, 0.9, 0.1).at(-long / 2 + long * i / count, 0.1, 0).paint(BRASS)
        piece.turn(turn).at((ax + bx) / 2, 0, (az + bz) / 2)
    m.loft([[(x * k, y, z * k if z > 0 else z) for x, z in [(-9.3, -2.4)] + [(x * 1.03, z * 1.05) for x, z in corners] + [(9.3, -2.4)]] for k, y in ((0.55, -3.4), (0.9, -1.2), (1.0, -0.62))]).paint("ivoryDark")


@works("dial-hatch")
def hatch(m, v):
    """The hatch that one comes up through, open."""
    m.box(1.5, 0.05, 1.3).paint("voidBlack")
    for x in (-0.8, 0.8):
        m.box(0.16, 0.12, 1.5).at(x, 0, 0).paint("boxWood")
    for z in (-0.7, 0.7):
        m.box(1.7, 0.12, 0.16).at(0, 0, z).paint("boxWood")
    m.box(1.5, 1.3, 0.12).at(0, 0.05, -0.8).tilt(x=-12).paint("boxWoodLight")
    m.box(0.5, 0.05, 0.6).at(0, 0.03, 0.1).paint("windowLit").use("glow")


@works("dial-glass")
def spyglass(m, v):
    """A spyglass on three legs, for whoever wants to see what time it is elsewhere."""
    for i in range(3):
        a = i / 3 * math.tau
        m.loft([[(math.sin(a) * 0.55 + x, 0, math.cos(a) * 0.55 + z) for x, z in ((-0.05, -0.05), (0.05, -0.05), (0.05, 0.05), (-0.05, 0.05))], [(x, 1.2, z) for x, z in ((-0.05, -0.05), (0.05, -0.05), (0.05, 0.05), (-0.05, 0.05))]]).paint("boxWood")
    with m.group() as tube:
        m.loft([[(p, q, z) for p, q in ring(r, 8)] for r, z in ((0.13, -0.7), (0.13, 0.1), (0.17, 0.12), (0.19, 0.9))]).paint(BRASS)
        m.loft([[(p, q, z) for p, q in ring(0.21, 8)] for z in (0.82, 0.94)]).paint(GOLD)
    tube.tilt(x=8).at(0, 1.35, 0)
    m.stands(1.0, 1.0)


@works("dial-below", sits="water")
def below(m, v):
    """Longwhile from its own tower: four seasons round a clock, no larger than a table, in a great deal of sea."""
    y = -13.0
    m.land([(-70, -40), (70, -40), (70, 80), (-70, 80)], y, y - 0.5).paint("deepWater")
    cx, cz = -9.0, 15.0
    quarters = (((1, 1), "meadow"), ((-1, 1), "autumnTurf"), ((1, -1), "whileTurf"), ((-1, -1), "snowBright"))
    m.lathe([(11.6, y - 0.2), (11.2, y + 0.12)], 26).at(cx, 0, cz).paint("lagoonSand")
    for (sx, sz), colour in quarters:
        points = [(cx + sx * 0.25, cz + sz * 0.25)] + [(cx + sx * (0.25 + 10.0 * math.sin(a / 8 * math.pi / 2) * (0.93 + 0.07 * (a % 2))), cz + sz * (0.25 + 10.0 * math.cos(a / 8 * math.pi / 2) * (0.93 + 0.07 * (a % 2)))) for a in range(9)]
        m.land(points, y + 0.4, y).paint(colour)
        m.lathe([(1.25, 0), (1.25, 0.1)], 12).at(cx + sx * 4.2, y + 0.36, cz + sz * 4.2).paint("glassPale")
        for i in range(9):
            a, r = 0.16 + i * 0.16, 5.6 + 1.5 * (i % 3)
            tx, tz = cx + sx * r * math.sin(a), cz + sz * r * math.cos(a)
            tone = {"meadow": "leaves", "autumnTurf": "rustStone", "whileTurf": "whileBloom", "snowBright": "shoreLeafDark"}[colour]
            m.cone(0.34 + 0.08 * (i % 2), 0.9 + 0.2 * (i % 2), 6).at(tx, y + 0.4, tz).paint(tone)
    m.box(0.5, 0.2, 3.4).at(cx, y + 0.16, cz + 12.2).paint("boxWoodLight")
    for x, z, wide in ((-22, 14, 1.2), (24, 40, 1.6), (-16, 44, 1.0), (30, 16, 1.0)):
        for k in range(4):
            m.ball(wide * (1.2 - 0.2 * k)).scale(1, 0.55, 1).at(x + k * wide * 1.1 - wide, y + 5 + 0.3 * (k % 2), z + 0.4 * (k % 2)).paint("pillowWhite")


# --- The Spare Hour ------------------------------------------------------------------------------


def lawn(m, room, outline, y, free):
    """Short grass in two tones and a path of flat stones round the water, all of it the colour of late light."""
    for i in range(300):
        x, z = m.between(-12, 12.4), m.between(-10.6, 10)
        if all(free(x + dx, z + dz) for dx in (-0.5, 0.5) for dz in (-0.5, 0.5)) and _inside(outline, x, z, 0.6):
            m.box(m.between(0.4, 1.1), 0.04, m.between(0.3, 0.7)).turn(m.between(0, 90)).at(x, y - 0.05, z).paint(("snowLilac", "coralLavender", "snowLilac")[i % 3])
    for i in range(26):
        a = i / 26 * math.tau
        x, z = 3.4 + 6.6 * math.sin(a), -2.6 + 6.3 * math.cos(a)
        if _inside(outline, x, z, 0.5):
            m.lathe([(0.5 + 0.1 * (i % 3), 0), (0.46, 0.06)], 7).turn(i * 40).at(x, y - 0.03, z).paint(("ivoryCool", "ivoryLight")[i % 2])


def _inside(outline, x, z, margin):
    from insides import within

    return all(within(outline, x + dx * margin, z + dz * margin) for dx, dz in ((-1, 0), (1, 0), (0, -1), (0, 1)))


_spare = Room("longwhileInsides.json", "the-spare-hour", GROUP)
_spare.floor(lawn, stub="snowViolet", under="snowViolet", rim="ivoryCool")


@works("spare-edge", sits="water")
def edge(m, v):
    """Under the lawn the hour ends: rock that comes to points over nothing, and stones that were falling off it."""
    rim = _spare.shell
    m.loft([[(x * k + dx, y, z * k) for x, z in rim] for k, y, dx in ((0.16, -7.4, 0.8), (0.42, -5.2, 0.3), (0.72, -2.6, 0), (0.98, -0.1, 0), (1.03, 0.42, 0))]).paint("slateViolet")
    for i in range(11):
        x, z = rim[(i * 5) % len(rim)]
        k = 1.1 + 0.05 * (i % 4)
        m.rock(0.34 + 0.16 * (i % 3)).at(x * k, -0.8 - (i * 7) % 6 * 0.7, z * k).paint(("stormSlateLight", "snowLilac", "ivoryCool")[i % 3])


@works("spare-tree")
def spare_tree(m, v):
    """A tree of all four seasons, and the petals, leaves and flakes that were on their way down from it."""
    m.loft([[(x + math.sin(a) * r, y, z + math.cos(a) * r) for a in (i / 7 * math.tau for i in range(7))] for x, y, z, r in ((0, 0, 0, 0.5), (0.15, 1.6, 0, 0.34), (-0.1, 3.2, 0.1, 0.24))]).paint("woodPale")
    quarters = ((1, 1, "leavesLight", "leaves", 3.5), (-1, 1, "mapleOrange", "autumnTurf", 3.6), (1, -1, "whileBloom", "whileLeaf", 4.1), (-1, -1, "snowBright", "moonWhite", 4.2))
    for sx, sz, light, deep, y in quarters:
        for k, (dx, dy, dz, r) in enumerate(((1.0, 0, 1.0, 1.05), (1.9, -0.35, 0.8, 0.75), (0.8, -0.3, 1.9, 0.78), (0.6, 0.95, 0.6, 0.85))):
            m.ball(r).scale(1, 0.74, 1).at(sx * dx, y + dy, sz * dz).roughen(0.1).paint(deep if k in (1, 2) else light)
    for i in range(40):
        a = i * 2.4
        r = 0.9 + 0.055 * i
        sx, sz = math.sin(a) * r, math.cos(a) * r
        colour = ("whileBloom" if sz < 0 else "leavesLight") if sx >= 0 else ("snowBright" if sz < 0 else "rustStone")
        m.box(0.17, 0.04, 0.12).tilt(x=(i * 37) % 60 - 30, z=(i * 53) % 60 - 30).turn(i * 47).at(sx, 0.3 + (i * 11 % 26) * 0.1, sz).paint(colour)
    m.stands(1.0, 1.0)


@works("spare-splash", sits="water")
def splash(m, v):
    """Somebody threw a stone. The water has stood up, and not come down again; the stone is over it, on its second jump."""
    count = 11
    for i in range(count):
        a = i / count * math.tau
        high = 0.9 + 0.35 * (i % 3)
        lean = 0.85 + 0.2 * (i % 2)
        m.loft([[(math.sin(a + d) * r, y, math.cos(a + d) * r) for d in (-w, w)] + [(math.sin(a + d) * (r + 0.12), y, math.cos(a + d) * (r + 0.12)) for d in (w, -w)] for r, y, w in ((0.55, 0, 0.26), (0.7, high * 0.6, 0.17), (lean, high, 0.05))]).paint(("glassPale", "ivoryCool")[i % 2])
        m.ball(0.09, 0).at(math.sin(a) * (lean + 0.25), high + 0.2 + 0.1 * (i % 3), math.cos(a) * (lean + 0.25)).paint("pillowWhite")
    for r in (1.4, 2.2):
        for i in range(18):
            a = (i + 0.5) / 18 * math.tau
            m.box(r * 0.3, 0.05, 0.09).turn(math.degrees(a)).at(math.sin(a) * r, 0.01, math.cos(a) * r).paint("ivoryCool")
    m.rock(0.22).at(1.9, 1.1, 0.5).paint("stormSlateLight")


@works("spare-clock")
def spare_clock(m, v):
    """A tall clock in the grass with thirteen marks. Its hands lie on the last."""
    m.box(1.3, 0.3, 1.0).paint("boxWoodDark")
    m.box(1.0, 2.2, 0.8).at(0, 0.3, 0).paint("boxWood")
    m.box(0.6, 1.5, 0.06).at(0, 0.6, 0.41).paint("glassPale").use("window")
    m.lathe([(0.22, 0), (0.22, 0.06)], 10).tilt(x=90).at(0.12, 1.0, 0.42).paint(GOLD)
    m.box(1.4, 1.4, 0.95).at(0, 2.5, 0).paint("boxWoodLight")
    m.pyramid(1.7, 0.7, 1.2).at(0, 3.9, 0).paint("boxWoodDark")
    m.loft([[(p, 3.2 + q, z) for p, q in ring(0.6, 18)] for z in (0.46, 0.54)]).paint("ivoryLight")
    for i in range(13):
        a = i / 13 * math.tau
        m.ball(0.045, 0).at(0.48 * math.sin(a), 3.2 + 0.48 * math.cos(a), 0.55).paint("feltRed" if i == 12 else "nightIceDark")
    a = 12 / 13 * math.tau
    for long, wide in ((0.42, 0.05), (0.28, 0.08)):
        m.loft([[(-math.cos(a) * wide, 3.2 + math.sin(a) * wide, z), (math.sin(a) * long, 3.2 + math.cos(a) * long, z), (math.cos(a) * wide, 3.2 - math.sin(a) * wide, z)] for z in (0.55, 0.6)]).paint("nightIceDark")
    m.stands(1.3, 1.0)


@works("spare-bench")
def spare_bench(m, v):
    """A bench, with a coat and a book on it. Somebody has only just got up."""
    for x in (-0.9, 0.9):
        m.box(0.16, 0.5, 0.6).at(x, 0, 0).paint("nightIceDark")
        m.box(0.12, 0.7, 0.12).at(x, 0.5, -0.28).paint("nightIceDark")
    for i in range(3):
        m.box(2.2, 0.08, 0.17).at(0, 0.5, -0.2 + i * 0.2).paint("ivoryLight")
        m.box(2.2, 0.15, 0.07).at(0, 0.68 + i * 0.19, -0.32).paint("ivoryLight")
    m.box(0.6, 0.12, 0.5).at(-0.6, 0.58, 0).paint("feltRed")
    m.box(0.36, 0.06, 0.28).at(0.4, 0.58, 0.02).turn(14).paint("nightIce")
    m.stands(2.2, 0.8)


@works("spare-table")
def spare_table(m, v):
    """Tea for two. It pours, and does not arrive."""
    m.lathe([(0.4, 0), (0.1, 0.12), (0.1, 0.7), (0.8, 0.76), (0.8, 0.84)], 12).paint("ivoryLight")
    for s in (-1, 1):
        m.lathe([(0.34, 0), (0.28, 0.42), (0.36, 0.46)], 8).at(s * 1.25, 0, 0.1).paint("nightIce")
        m.lathe([(0.1, 0), (0.15, 0.13)], 8).at(s * 0.45, 0.84, 0.12).paint("pillowWhite")
    m.lathe([(0.12, 0), (0.22, 0.12), (0.2, 0.26), (0.05, 0.34)], 8).tilt(z=-32).at(-0.02, 1.42, 0.12).paint("feltRed")
    m.box(0.04, 0.44, 0.04).at(0.42, 1.0, 0.12).paint("rustStone")
    m.stands(2.6, 1.4)


@works("spare-birds")
def birds(m, v):
    """Four small birds that were flying up, each a little farther than the one before."""
    for i in range(4):
        with m.group() as one:
            m.lathe([(0.0, 0), (0.12, 0.16), (0.1, 0.36), (0, 0.5)], 6).tilt(x=70).paint("nightIce")
            for s in (-1, 1):
                m.loft([[(0, 0.08, 0.1), (0, 0.08, 0.34), (0, 0.12, 0.2)], [(s * 0.5, 0.08 + (0.36, 0.1, -0.2, 0.3)[i], 0.1), (s * 0.5, 0.08 + (0.36, 0.1, -0.2, 0.3)[i], 0.2), (s * 0.5, 0.12 + (0.36, 0.1, -0.2, 0.3)[i], 0.15)]]).paint("ivoryLight")
        one.turn(-60).at(i * 0.8, 0.5 + i * 0.75, -i * 0.5)


@works("spare-tuft", 3)
def tuft(m, v):
    """Long grass that leans with a wind that has stopped, and a flower that is shedding."""
    for i in range(9 + v * 3):
        a, r = i * 2.4, 0.12 * math.sqrt(i) * 1.6
        long = m.between(0.5, 1.0)
        m.loft([[(math.sin(a) * r + x, 0, math.cos(a) * r + z) for x, z in ((-0.05, 0), (0.05, 0), (0, 0.05))], [(math.sin(a) * r + long * 0.55 + x, long * 0.86, math.cos(a) * r + z) for x, z in ((-0.01, 0), (0.01, 0), (0, 0.01))]]).paint(("snowLilac", "snowViolet", "coralLavender")[i % 3])
    for i in range(2 + v):
        x, z = 0.5 * math.sin(i * 2.2 + v), 0.5 * math.cos(i * 2.2 + v)
        m.box(0.04, 0.8, 0.04).tilt(z=-22).at(x, 0, z).paint("shoreLeafDark")
        m.ball(0.16, 0).at(x + 0.32, 0.8, z).paint(("whileBloom", "whileBloomTwo", GOLD)[(i + v) % 3])


@works("spare-lamp")
def spare_lamp(m, v):
    m.lathe([(0.24, 0), (0.08, 0.16), (0.06, 2.1), (0.14, 2.2)], 7).paint("nightIceDark")
    m.lathe([(0.12, 0), (0.26, 0.14), (0.2, 0.46), (0.05, 0.56)], 8).at(0, 2.2, 0).paint("lantern").use("lamp")
    m.cone(0.3, 0.24, 8).at(0, 2.74, 0).paint("nightIceDark")
    m.light(0, 2.45, 0)
    m.stands(0.4, 0.4)


@works("spare-door")
def spare_door(m, v):
    """The door back, standing by itself, with the ordinary day in it."""
    for x in (-0.9, 0.9):
        m.box(0.3, 2.7, 0.4).at(x, 0, 0).paint("ivoryLight")
    m.box(2.4, 0.36, 0.5).at(0, 2.7, 0).paint("ivoryLight")
    m.box(1.5, 2.7, 0.08).paint("windowLit").use("glow")
    m.loft([[(p, 3.35 + q, z) for p, q in ring(0.42, 12)] for z in (-0.1, 0.1)]).paint(GOLD)
