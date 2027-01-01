"""
Within the castle of Duskquill (task 5.143): twelve rooms of dark stone and warm light, joined by
halls, by flights that stand still and by two that do not.

Outlines are in packages/content/src/insides/duskquillInsides.json, and what stands where in
duskquillInsides.ts. The page moves `castle-swing`. No light here is a real one but `castle-lamp`'s
and its like: windows, candles and gilt glow by themselves.
"""

import math

from insides import THICK, Room, boards, within
from kit import model
from near_kit import ring
from overgrown import Faces, dice
from place_duskquill_things import COVERS, arched, door, tube

GROUP = "inside-duskquill"
STONE = ("duskStone", "duskStoneShade", "duskStone", "duskSlateLight", "duskStonePale")
OAK, OAK_DARK, OAK_PALE = "boxWoodDark", "crateDark", "boxWood"
UP, FRONT = (0, 1, 0), (0, 0, 1)
LIT = "windowLit"


def castle(name, variants=1, sits="ground"):
    return model(name, GROUP, variants=variants, sits=sits)


# --- What everything is made of ---------------------------------------------------------------------


def quad(f, colour, x0, x1, y0, y1, z=0.0):
    """A flat piece that looks towards +z."""
    f.add(colour, [(x0, y0, z), (x1, y0, z), (x1, y1, z), (x0, y1, z)], FRONT)


def row_of_books(f, x0, x1, y, high, z, seed, wide=0.3):
    """The backs of books side by side on one shelf, with a gap now and then, some with gilt on them."""
    x, i = x0, 0
    while x < x1 - 0.1:
        w = min(wide * (0.6 + 0.9 * dice(i, seed, 1)), x1 - x)
        tall = high * (0.62 + 0.32 * dice(i, seed, 2))
        if dice(i, seed, 3) > 0.07:
            cover = COVERS[int(dice(i // 3, seed, 4) * len(COVERS))][int(dice(i, seed, 5) * 2)]
            quad(f, cover, x + 0.015, x + w - 0.015, y, y + tall, z)
            if dice(i, seed, 6) > 0.62:
                quad(f, "duskGilt", x + 0.03, x + w - 0.03, y + tall * 0.7, y + tall * 0.78, z + 0.012)
        x += w
        i += 1


def shelves(m, long, high, seed, each=1.05, bay=3.1, deep=0.34, y=0.0, wide=0.3):
    """A wall of books from `y` up, its front at z = `deep`: uprights, boards, and what stands on them."""
    f = Faces()
    rows, bays = max(1, round(high / each)), max(1, round(long / bay))
    step, across = high / rows, long / bays
    quad(f, "duskSlateDark", -long / 2, long / 2, y, y + high, 0.04)
    for r in range(rows):
        for b in range(bays):
            x0 = -long / 2 + b * across + 0.13
            row_of_books(f, x0, x0 + across - 0.26, y + r * step + 0.09, step - 0.12, deep - 0.09, seed + r * 31 + b * 7, wide)
    f.put(m)
    for r in range(rows + 1):
        m.box(long, 0.09, deep).at(0, y + r * step - (0.0 if r else 0), deep / 2).paint(OAK)
    for b in range(bays + 1):
        m.box(0.2, high + 0.09, deep + 0.06).at(-long / 2 + b * across, y, (deep + 0.06) / 2).paint(OAK_DARK)


def railing(m, long, y, z=0.0, gap=None, colour="duskGilt", post=OAK_DARK):
    """A rail along x at the edge of a floor, open from gap[0] to gap[1]."""
    pieces = [(-long / 2, long / 2)] if gap is None else [(-long / 2, gap[0]), (gap[1], long / 2)]
    for a, b in pieces:
        if b - a < 0.3:
            continue
        n = max(1, round((b - a) / 1.5))
        for i in range(n + 1):
            m.box(0.12, 0.9, 0.12).at(a + (b - a) * i / n, y, z).paint(post)
        m.box(b - a, 0.09, 0.16).at((a + b) / 2, y + 0.88, z).paint(colour)
        m.box(b - a, 0.06, 0.07).at((a + b) / 2, y + 0.4, z).paint(post)


def flame(m, x, y, z, size=1.0):
    m.cone(0.07 * size, 0.26 * size, 5).at(x, y, z).paint("candleFire").use("flame")


def candle(m, x, y, z, high=0.3, r=0.07):
    m.cylinder(r, high, 6).at(x, y, z).paint("candleWax")
    flame(m, x, y + high, z)


def masonry(band="duskTrim", pillar=5.2, tones=STONE):
    """A wall of great dark stones: a plinth, half pillars that end in arches, and a pale belt."""

    def face(m, long, high, edge):
        wide = long + THICK * 0.85
        m.box(wide, high, THICK).at(0, 0, -THICK / 2).paint(tones[0])
        f = Faces()
        rows = max(2, round(high / 1.15))
        for r in range(rows):
            y0, y1 = high * r / rows, high * (r + 1) / rows
            n = max(1, round(long / 2.1))
            off = 0.5 * (r % 2)
            for i in range(n + 1):
                x0, x1 = max(-long / 2, -long / 2 + long * (i - off) / n), min(long / 2, -long / 2 + long * (i + 1 - off) / n)
                k = dice(i + edge.way * 9, r, 3)
                if x1 - x0 > 0.2 and k > 0.35:
                    quad(f, tones[int(k * 4.99)], x0 + 0.05, x1 - 0.05, y0 + 0.05, y1 - 0.04, 0.03)
        f.put(m)
        m.box(wide, 0.7, THICK + 0.24).at(0, 0, -THICK / 2 + 0.06).paint("duskStoneShade")
        m.box(wide, 0.14, THICK + 0.36).at(0, 0.7, -THICK / 2 + 0.08).paint(band)
        n = max(1, round(long / pillar))
        if long > 4:
            for i in range(n + 1):
                x = max(-long / 2 + 0.3, min(long / 2 - 0.3, -long / 2 + long * i / n))
                m.box(0.56, high - 1.6, 0.34).at(x, 0, 0.12).paint("duskStonePale")
                m.box(0.8, 0.3, 0.5).at(x, high - 1.9, 0.16).paint(band)
            for i in range(n):
                a, b = -long / 2 + long * i / n, -long / 2 + long * (i + 1) / n
                mid, half = (a + b) / 2, (b - a) / 2
                spots = [(mid - half * math.cos(t), high - 1.7 + 1.35 * math.sin(t) ** 0.8) for t in (math.pi * k / 6 for k in range(7))]
                for (xa, ya), (xb, yb) in zip(spots, spots[1:]):
                    m.loft([[(x, y, z) for y, z in ((y0, 0), (y0 + 0.26, 0), (y0 + 0.26, 0.24), (y0, 0.24))] for x, y0 in ((xa, ya), (xb, yb))]).paint(band)
        m.box(wide, 0.2, THICK + 0.3).at(0, high, -THICK / 2 + 0.06).paint("duskRoofLight")

    return face


def book_wall(m, long, high, edge):
    """The walls of the Library: books from the floor to where it gets too dark to say."""
    wide = long + THICK * 0.85
    m.box(wide, high, THICK).at(0, 0, -THICK / 2).paint("duskSlateDark")
    shelves(m, long, high - 0.8, 400 + edge.way * 50, 1.5, 3.8, 0.3, 0.3, 0.46)
    m.box(wide, 0.5, THICK + 0.4).at(0, high - 0.5, -THICK / 2 + 0.1).paint(OAK)
    m.box(wide, 0.12, THICK + 0.5).at(0, high - 0.6, -THICK / 2 + 0.12).paint("duskGilt")


def panelled(plaster, wood=OAK, high_wood=2.4, trim="duskGilt"):
    """Oak to over one's head, and plaster above it between ribs of stone."""

    def face(m, long, high, edge):
        wide = long + THICK * 0.85
        m.box(wide, high, THICK).at(0, 0, -THICK / 2).paint(plaster)
        m.box(wide, high_wood, THICK + 0.12).at(0, 0, -THICK / 2 + 0.03).paint(wood)
        n = max(1, round(long / 1.3))
        for i in range(n):
            m.box(long / n - 0.3, high_wood - 0.7, 0.06).at(-long / 2 + long * (i + 0.5) / n, 0.36, 0.11).paint(OAK_PALE if (i + edge.way) % 3 else OAK_DARK)
        m.box(wide, 0.12, THICK + 0.3).at(0, high_wood, -THICK / 2 + 0.06).paint(trim)
        k = max(1, round(long / 4.6))
        for i in range(k + 1):
            m.box(0.4, high - high_wood, 0.24).at(max(-long / 2 + 0.2, min(long / 2 - 0.2, -long / 2 + long * i / k)), high_wood, 0.08).paint("duskStonePale")
        m.box(wide, 0.34, THICK + 0.3).at(0, high - 0.34, -THICK / 2 + 0.06).paint(wood)

    return face


def starry(m, long, high, edge):
    """The wall of the Dome: night blue that leans in at its top, with ribs of brass and stars of gilt."""
    wide = long + THICK * 0.9
    low = 3.0
    m.box(wide, low, THICK).at(0, 0, -THICK / 2).paint("duskStoneShade")
    m.box(wide, 0.2, THICK + 0.24).at(0, low, -THICK / 2 + 0.05).paint("duskGilt")
    lean = 2.6
    half = wide / 2
    top = half * (1 - lean / 13.0)
    m.loft([[(-half, low, 0), (half, low, 0), (half, low, -THICK), (-half, low, -THICK)], [(-top, high, lean), (top, high, lean), (top, high, lean - THICK), (-top, high, lean - THICK)]]).paint("nightIceDark")
    f = Faces()
    for i in range(16):
        t = dice(i, edge.way, 1)
        x, y, s = (dice(i, edge.way, 2) - 0.5) * long * 0.86, low + 0.5 + (high - low - 0.9) * t, 0.07 + 0.09 * dice(i, edge.way, 3)
        z = lean * (y - low) / (high - low) + 0.05
        f.add(("sparkWhite", "duskGilt")[i % 3 == 0], [(x - s, y, z), (x, y - s, z), (x + s, y, z), (x, y + s, z)], FRONT)
    f.put(m, "glow")
    for s in (-1, 1):
        m.loft([[(s * half - 0.1, low, 0.02), (s * half + 0.1, low, 0.02), (s * half + 0.1, low, 0.2), (s * half - 0.1, low, 0.2)], [(s * top - 0.08, high, lean + 0.02), (s * top + 0.08, high, lean + 0.02), (s * top + 0.08, high, lean + 0.18), (s * top - 0.08, high, lean + 0.18)]]).paint("brass")


def rock_wall(m, long, high, edge):
    """The cellar: the cliff itself, with a course of masonry where somebody meant to go on."""
    n = max(2, round(long / 2.4))
    m.box(long + THICK, high, THICK).at(0, 0, -THICK / 2 - 0.3).paint("duskSlateDark")
    f = Faces()
    at = lambda i, k: (-long / 2 + long * i / n + (0 if i in (0, n) else (dice(i, k, edge.way) - 0.5) * 0.9), high * k / 5, 0.05 + 0.75 * dice(i, k, edge.way + 4) * (1 if k < 5 else 0.3))
    for i in range(n):
        for k in range(5):
            p, q, r, s = at(i, k), at(i + 1, k), at(i + 1, k + 1), at(i, k + 1)
            tone = ("duskSlate", "duskSlateDark", "duskStoneShade", "duskDomeDark")[int(dice(i, k, edge.way + 8) * 3.6)]
            f.add(tone, [p, q, r], (0, 0.1, 1))
            f.add(tone, [p, r, s], (0, 0.1, 1))
    f.put(m)


def broken_wall(m, long, high, edge):
    """What stands of the lost wing: a wall that comes and goes, with ivy along its top."""
    n = max(2, round(long / 2.6))
    f = Faces()
    for i in range(n):
        x0, x1 = -long / 2 + long * i / n, -long / 2 + long * (i + 1) / n
        top = high * (0.42 + 0.5 * dice(i, edge.way, 1))
        m.box(x1 - x0 + 0.04, top, THICK).at((x0 + x1) / 2, 0, -THICK / 2).paint(("duskStoneShade", "ruinDark", "duskStone")[int(dice(i, edge.way, 2) * 3)])
        for k in range(int(top / 0.9)):
            if dice(i, k, edge.way + 5) > 0.45:
                quad(f, ("ruinStone", "duskStonePale", "duskSlate")[int(dice(i, k, 6) * 3)], x0 + 0.1 + dice(i, k, 7), x1 - 0.1, k * 0.9 + 0.06, k * 0.9 + 0.84, 0.03)
        m.box(x1 - x0, 0.14, THICK + 0.14).at((x0 + x1) / 2, top, -THICK / 2).paint("fenMoss")
        for k in range(5):
            x, y, s = x0 + (x1 - x0) * dice(i, k, 8), top * (0.35 + 0.65 * dice(i, k, 9)), 0.3 + 0.3 * dice(i, k, 10)
            f.add(("duskLeafTeal", "ruinMoss", "duskLeafTealLight")[k % 3], [(x - s, y, 0.12), (x, y - s, 0.16), (x + s, y, 0.12), (x, y + s * 0.8, 0.1)], FRONT)
    f.put(m)


def flags(colours, size=1.5, gap=0.06):
    """Square flags, each no more than its upper side: a grand floor has hundreds. One at an edge is cut to its quarters."""

    def lay(m, room, outline, y, free):
        f = Faces()
        xs, zs = [p[0] for p in outline], [p[1] for p in outline]
        columns, rows = math.ceil((max(xs) - min(xs)) / size), math.ceil((max(zs) - min(zs)) / size)
        left, back = (min(xs) + max(xs) - columns * size) / 2, (min(zs) + max(zs) - rows * size) / 2

        def lie(x, z, half, colour):
            spots = [(x + p * (half - gap / 2), z + q * (half - gap / 2)) for p, q in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
            if all(within(outline, p, q) and free(p, q) for p, q in spots) and free(x, z):
                f.add(colour, [(p, y, q) for p, q in spots], UP)
                return True
            return False

        for i in range(columns):
            for j in range(rows):
                x, z = left + (i + 0.5) * size, back + (j + 0.5) * size
                colour = colours[int(dice(i, j, 5) * len(colours))]
                if not lie(x, z, size / 2, colour):
                    for p in (-1, 1):
                        for q in (-1, 1):
                            lie(x + p * size / 4, z + q * size / 4, size / 4, colour)
        f.put(m)

    return lay


def with_carpet(lay, spots, colour="duskOxblood", edge="duskGilt"):
    """A floor with carpets on it: (y, x0, x1, z0, z1) each."""

    def both(m, room, outline, y, free):
        lay(m, room, outline, y, free)
        for at, x0, x1, z0, z1 in spots:
            if abs(at - y) < 0.01 and free((x0 + x1) / 2, (z0 + z1) / 2):
                m.box(x1 - x0, 0.05, z1 - z0).at((x0 + x1) / 2, y - 0.03, (z0 + z1) / 2).paint(edge)
                m.box(x1 - x0 - 0.3, 0.05, z1 - z0 - 0.3).at((x0 + x1) / 2, y - 0.022, (z0 + z1) / 2).paint(colour)

    return both


# --- The shells of the rooms --------------------------------------------------------------------------

FILE = "duskquillInsides.json"
PAVING = ("duskPath", "duskPathEdge", "duskStonePale", "duskPath")


def room(name, paving, face, **how):
    one = Room(FILE, name, GROUP)
    one.floor(paving, **{"stub": "duskStoneShade", "under": "duskSlateDark", "rim": "duskTrim", **how})
    one.walls(face)
    return one


room("the-stairwell", with_carpet(flags(PAVING), [(1, 2.4, 5.6, 5, 16.6)]), masonry(), under="duskStoneShade", rim="duskTrim", deep=2.4, foot=-2)
room("the-great-hall", with_carpet(flags(("duskPathPale", "duskPath", "duskPathPale", "duskPathEdge"), 1.7), [(1, -15.2, 13.6, -3.2, -1.8), (1, -15.2, 21.6, 1.8, 3.2), (1, 14.2, 20.6, -6.2, -2.4)]), masonry("duskOchre", 6.4))
room("the-undercroft", flags(("duskSlate", "duskSlateDark", "duskStoneShade"), 1.4), rock_wall, rim="duskStonePale", deep=1.2)
room("the-stillroom", flags(("duskSlateLight", "duskPathEdge", "duskLeafTeal", "duskSlateLight"), 1.1), masonry("copperGreen", 4))
room("the-library", with_carpet(boards((OAK, OAK_PALE, "boxWood"), 0.6), [(1, -3, 12.6, -0.9, 2.9)], "duskBottle"), book_wall, under=OAK_DARK)
room("the-high-stacks", boards((OAK, OAK_DARK, OAK_PALE), 0.5), panelled("duskPlum", OAK_DARK), under=OAK_DARK)
room("the-long-schoolroom", boards((OAK_PALE, "boxWoodLight", OAK_PALE), 0.55), panelled("duskPageShade", OAK), under=OAK_DARK)
room("the-scriptorium", with_carpet(flags(("nightIce", "nightIceDark", "nightIceLight"), 1.2), []), masonry("inkEdge", 9, ("nightIceDark", "duskIndigo", "nightIceDark", "nightIce", "duskIndigoLight")))
room("the-heads-study", boards((OAK, OAK_PALE), 0.5), panelled("duskOxblood", OAK_DARK, 2.8))
room("the-dome", flags(("duskSlate", "nightIceDark", "duskSlate", "duskIndigo"), 1.5), starry)
room("the-lost-wing-within", flags(("ruinMoss", "duskPathEdge", "ruinStone", "duskTurfDeep", "ruinMossTop"), 1.3), broken_wall, stub="ruinDark", under="duskTurfDeep", rim="ruinTop")
room("the-place-left-out", flags(("chalkBlue", "duskTrim", "chalkShade"), 1.1), masonry("duskGilt", 9, ("duskStonePale", "duskTrim", "chalkBlue", "duskStonePale", "duskTrim")))


# --- Stairs, floors and doors ----------------------------------------------------------------------------


def flight(m, long, rise, wide, tread, side, rail, gilt="duskGilt", hangs=False):
    """A flight from its head at z = 0 down towards +z, its foot at y = 0."""
    n = max(4, round(rise / 0.29))
    for i in range(n):
        y = rise * (n - i) / n
        m.box(wide, 0.14 if hangs else max(0.14, min(y, 0.6)), long / n + 0.05).at(0, y - (0.14 if hangs else max(0.14, min(y, 0.6))), long * (i + 0.5) / n).paint(tread[i % len(tread)])
    for s in (-1, 1):
        x = s * (wide / 2 + 0.09)
        bar = lambda low, high, w: [[(x - w, rise + low, 0), (x + w, rise + low, 0), (x + w, rise + high, 0), (x - w, rise + high, 0)], [(x - w, low, long), (x + w, low, long), (x + w, high, long), (x - w, high, long)]]
        m.loft(bar(-0.42, 0.12, 0.09)).paint(side)
        m.loft(bar(0.92, 1.04, 0.08)).paint(gilt)
        k = max(2, round(long / 1.5))
        for i in range(k + 1):
            t = i / k
            m.box(0.11, 0.95, 0.11).at(x, rise * (1 - t), long * t).paint(rail)
        for z, y in ((0, rise), (long, 0)):
            m.box(0.26, 1.25, 0.26).at(x, y - 0.05, z).paint(side)
            m.ball(0.17, 1).at(x, y + 1.34, z).paint(gilt)


@castle("castle-flight", 2)
def castle_flight(m, v):
    """The flights of the Stairwell that stay where they are: stone, with a strip of carpet."""
    long = (5.6, 6.4)[v]
    flight(m, long, 3.2, 2.1, ("duskPathPale", "duskPath", "duskTrim"), "duskStone", "duskStonePale")


@castle("castle-swing", 2)
def castle_swing(m, v):
    """The two that swing. Oak on a spine of brass, so that nobody takes them for the others."""
    long = (6.93, 7.63)[v]
    flight(m, long, 3.2, 2.1, ("boxWoodLight", "boxWood"), "duskOxblood", "brass", hangs=True)
    m.loft([[(x, y, z) for x, y in ((-0.3, h - 0.5), (0.3, h - 0.5), (0.2, h - 0.16), (-0.2, h - 0.16))] for h, z in ((3.2, 0), (0.1, long))]).paint("brass")


@castle("library-flight", 5)
def library_flight(m, v):
    """Flights of oak: two in the Library, one each in the Stacks, the Dome and the lost wing."""
    long, rise = ((8, 4), (8, 4.4), (6.4, 3.2), (4.6, 2), (4.8, 2.6))[v]
    old = v == 4
    flight(m, long, rise, 2.1, ("ruinStone", "ruinMoss", "ruinTop") if old else (OAK_PALE, "boxWoodLight"), "ruinDark" if old else OAK_DARK, "ruinStone" if old else OAK, "ruinTop" if old else "duskGilt")


#: Long, high, and where the rail along the top is open.
FRONTS = ((12, 3.2, (-1.4, 1.4)), (8, 3.2, (-1.2, 1.2)), (10.1, 6.4, (-2.25, 0.15)), (6.4, 9.6, (-1.4, 1.4)), (6, 3.2, None), (8, 3.2, (-1.0, 1.8)), (6.6, 9.6, None))


@castle("castle-front", len(FRONTS))
def castle_front(m, v):
    """The side of a landing: arches of stone with shadow in them, a window or two that somebody lives behind, and a rail."""
    long, high, gap = FRONTS[v]
    m.box(long, 0.3, 0.3).at(0, high - 0.3, 0.1).paint("duskTrim")
    m.box(long, 0.4, 0.24).at(0, 0, 0.08).paint("duskStoneShade")
    n = max(2, round(long / 2.8))
    each = long / n
    solid, glass = Faces(), Faces()
    for i in range(n + 1):
        m.box(0.42, high - 0.3, 0.3).at(max(-long / 2 + 0.21, min(long / 2 - 0.21, -long / 2 + each * i)), 0, 0.08).paint("duskStonePale")
    floors = max(1, round(high / 3.2))
    for k in range(floors):
        y = 3.2 * k
        if k:
            m.box(long, 0.2, 0.26).at(0, y, 0.08).paint("duskTrim")
        for i in range(n):
            x = -long / 2 + each * (i + 0.5)
            lit = dice(i, k, v) > 0.45
            spot = lambda s, up, out, x=x, y=y: (x + s, y + 0.75 + up, out)
            arched(solid, glass if lit else solid, spot, FRONT, each * 0.42, 1.15, LIT if lit else "duskRoofDark", grown=0.16)
    solid.put(m)
    glass.put(m, "window")
    railing(m, long, high, -0.12, gap)


@castle("castle-newel")
def newel(m, v):
    """The pillar in the middle that both swinging flights hang on, with the hours of the day round it."""
    n = 16
    for y, r, h in ((-1.0, 3.45, 0.9), (2.1, 3.25, 0.24), (4.3, 3.25, 0.24), (6.0, 3.35, 0.36)):
        m.lathe([(3.0, y), (r, y), (r, y + h), (3.0, y + h)], n).paint("duskTrim" if h < 0.5 else "duskStoneShade")
    solid, glass = Faces(), Faces()
    for i in range(n):
        a = (i + 0.5) / n * math.tau
        u, w = (math.sin(a), math.cos(a)), (math.cos(a), -math.sin(a))
        for k, y in enumerate((0.8, 2.6, 4.75)):
            if (i + k) % 2:
                continue
            spot = lambda s, up, out, y=y, u=u, w=w: (u[0] * (3.02 + out) + w[0] * s, y + up, u[1] * (3.02 + out) + w[1] * s)
            lit = dice(i, k, 7) > 0.3
            arched(solid, glass if lit else solid, spot, (u[0], 0, u[1]), 0.62, 0.62, LIT if lit else "duskRoofDark", grown=0.1)
    solid.put(m)
    glass.put(m, "window")
    for a in (62, 118, 180, 242, 298):
        x, z = 2.8 * math.sin(math.radians(a)), 2.8 * math.cos(math.radians(a))
        if a in (62, 180, 298):
            m.cylinder(0.14, 1.0, 6).at(x * 0.99, 6.4, z * 0.99).paint("duskStonePale")
            m.ball(0.22, 1).at(x * 0.99, 7.5, z * 0.99).paint("duskGilt").use("glow")


@castle("castle-steps")
def steps(m, v):
    """One low step along the foot of a dais."""
    m.box(3.0, 0.3, 0.7).at(0, 0, 0.35).paint("duskTrim")
    m.box(3.0, 0.06, 0.74).at(0, 0.28, 0.35).paint("duskPathPale")


@castle("castle-arch")
def arch(m, v):
    """The way under the landing into the Great Hall: two leaves of oak that stand open, and light behind them."""
    f, g = Faces(), Faces()
    spot = lambda s, up, out: (s, up, out)
    arched(f, g, spot, FRONT, 2.3, 1.75, LIT, "duskTrim", 0.3)
    f.all.pop("inkIndigo", None)
    f.put(m)
    g.put(m, "window")
    for s in (-1, 1):
        m.box(0.12, 2.0, 0.95).turn(s * -18).at(s * 1.3, 0, 0.5).paint("duskOxblood")
        for y in (0.4, 1.4):
            m.box(0.15, 0.12, 0.97).turn(s * -18).at(s * 1.3, y, 0.5).paint("brass")


@castle("castle-door", 3, sits="water")
def castle_door(m, v):
    """The doors of the castle, in oxblood, bottle green and indigo, each with a lit pane over it."""
    f, g = Faces(), Faces()
    door(f, 0.04, 1.7, 2.35, ("duskOxblood", "duskBottleLight", "duskIndigoLight")[v])
    f.put(m)
    for s in (-1, 1):
        m.box(0.36, 3.3, 0.36).at(s * 1.28, 0, 0.16).paint("duskStonePale")
        m.box(0.5, 0.2, 0.5).at(s * 1.28, 3.3, 0.16).paint("duskTrim")
    m.box(3.1, 0.26, 0.4).at(0, 3.5, 0.18).paint("duskTrim")
    quad(g, LIT, -0.5, 0.5, 3.86, 4.3, 0.12)
    g.put(m, "window")
    m.box(1.3, 0.1, 0.2).at(0, 4.3, 0.1).paint("duskGilt")


@castle("castle-mat")
def mat(m, v):
    """What lies before a door in a wall that is not drawn: a mat, and the light that falls in on it. It leads towards +z."""
    m.box(2.0, 0.05, 1.3).paint("duskGilt")
    m.box(1.8, 0.06, 1.1).paint("duskOxblood")
    f = Faces()
    for i in range(3):
        z = -0.32 + 0.3 * i
        f.add("duskGilt", [(-0.4, 0.075, z), (0, 0.075, z + 0.26), (0.4, 0.075, z), (0, 0.075, z + 0.1)], UP)
    f.put(m, "glow")


# --- What hangs on the walls ------------------------------------------------------------------------------


@castle("castle-window", 4, sits="water")
def window(m, v):
    """Long windows with the day behind them, and stories in a few of their panes."""
    wide, high, lights = ((2.2, 4.0, 2), (3.0, 5.6, 3), (4.0, 6.0, 4), (5.0, 4.6, 5))[v]
    solid, glass = Faces(), Faces()
    each = wide / lights
    top = lambda x: high + (1 - abs(x) / (wide / 2)) ** 0.7 * wide * 0.36 if abs(x) < wide / 2 else high
    outer = [(-wide / 2 - 0.3, -0.3), (wide / 2 + 0.3, -0.3), (wide / 2 + 0.3, high)] + [(x, top(x * 0.93) + 0.34) for x in (wide * 0.36, wide * 0.18, 0, -wide * 0.18, -wide * 0.36)] + [(-wide / 2 - 0.3, high)]
    m.loft([[(x, y, z) for x, y in outer] for z in (0.0, 0.16)]).paint("duskTrim")
    for i in range(lights):
        x0, x1 = -wide / 2 + each * i + 0.09, -wide / 2 + each * (i + 1) - 0.09
        rows = 5
        for r in range(rows):
            y0, y1 = high * r / rows + 0.05, high * (r + 1) / rows - 0.03
            k = dice(i, r, v + 20)
            colour = ("paneAmber", "paneTeal", "paneRose", "paneBlue")[int(dice(i, r, v + 30) * 4)] if k > 0.72 else ("windowLit", "candleFire", "lantern")[int(k * 4)] if k < 0.7 else "sparkWhite"
            quad(glass, colour, x0, x1, y0, y1, 0.19)
        t0, t1 = top(x0), top(x1)
        glass.add("candleFire", [(x0, high + 0.03, 0.19), (x1, high + 0.03, 0.19), (x1, max(high + 0.05, t1 - 0.05), 0.19), (x0, max(high + 0.05, t0 - 0.05), 0.19)], FRONT)
        if i:
            m.box(0.14, high + 0.2, 0.18).at(-wide / 2 + each * i, -0.1, 0.16).paint("duskStonePale")
    solid.put(m)
    glass.put(m, "window")
    m.box(wide + 1.0, 0.22, 0.5).at(0, -0.5, 0.2).paint("duskStonePale")


@castle("castle-banner", 3, sits="water")
def banner(m, v):
    """The school's own colours, three times. There are no others."""
    cloth, light = (("duskIndigo", "duskIndigoLight"), ("duskPlum", "duskPlumLight"), ("duskBottle", "duskBottleLight"))[v]
    m.box(2.0, 0.12, 0.12).at(0, 4.0, 0.16).paint("brass")
    f = Faces()
    f.add(cloth, [(-0.85, 0.7, 0.14), (0.85, 0.7, 0.14), (0.85, 4.0, 0.14), (-0.85, 4.0, 0.14)], FRONT)
    f.add(cloth, [(-0.85, 0.7, 0.14), (0, 0, 0.14), (0.85, 0.7, 0.14)], FRONT)
    quad(f, light, -0.7, 0.7, 3.3, 3.8, 0.16)
    # A quill over a half moon.
    f.add("duskGilt", [(-0.5, 1.6, 0.17), (0.0, 1.2, 0.17), (0.5, 1.6, 0.17), (0, 1.42, 0.17)], FRONT)
    f.add("duskPage", [(-0.1, 1.5, 0.18), (0.02, 1.5, 0.18), (0.42, 2.9, 0.18), (0.08, 2.5, 0.18)], FRONT)
    f.put(m)


@castle("castle-picture", 3, sits="water")
def picture(m, v):
    """Somebody who was somebody here. The third is of a shelf, with one place left out."""
    m.box(1.9, 2.3, 0.12).at(0, 0, 0.08).paint("duskGilt")
    m.box(1.6, 2.0, 0.06).at(0, 0.15, 0.14).paint(("duskOxblood", "nightIceDark", "duskSlateDark")[v])
    f = Faces()
    if v < 2:
        robe, skin = (("duskIndigo", "ivoryWarm"), ("duskPlum", "boxWoodLight"))[v]
        f.add(robe, [(-0.6, 0.2, 0.18), (0.6, 0.2, 0.18), (0.24, 1.2, 0.18), (-0.24, 1.2, 0.18)], FRONT)
        f.add(skin, [(-0.22, 1.2, 0.19), (0.22, 1.2, 0.19), (0.24, 1.65, 0.19), (-0.24, 1.65, 0.19)], FRONT)
        f.add("ivoryLight" if v else "crateDark", [(-0.3, 1.6, 0.2), (0.3, 1.6, 0.2), (0.16, 1.95, 0.2), (-0.2, 1.9, 0.2)], FRONT)
    else:
        for r in range(3):
            for i in range(6):
                if (r, i) != (1, 3):
                    quad(f, COVERS[(i * 2 + r) % len(COVERS)][i % 2], -0.72 + i * 0.24, -0.52 + i * 0.24, 0.3 + r * 0.6, 0.75 + r * 0.6, 0.18)
    f.put(m)


@castle("castle-hearth", 3)
def hearth(m, v):
    """A fireplace that one could stand in, and nobody does."""
    k = (1.0, 0.68, 1.36)[v]
    w, h = 5.0 * k, 3.6 * k
    for s in (-1, 1):
        m.box(0.8 * k, h, 1.2 * k).at(s * (w / 2 - 0.4 * k), 0, 0.3 * k).paint("duskStonePale")
        m.box(1.0 * k, 0.3 * k, 1.4 * k).at(s * (w / 2 - 0.4 * k), 0, 0.32 * k).paint("duskTrim")
    m.box(w + 0.4 * k, 0.5 * k, 1.5 * k).at(0, h, 0.32 * k).paint("duskTrim")
    m.loft([[(-w / 2, h + 0.5 * k, -0.3 * k), (w / 2, h + 0.5 * k, -0.3 * k), (w / 2, h + 0.5 * k, 0.8 * k), (-w / 2, h + 0.5 * k, 0.8 * k)], [(-w * 0.28, h + 4.2 * k, -0.3 * k), (w * 0.28, h + 4.2 * k, -0.3 * k), (w * 0.28, h + 4.2 * k, 0.1 * k), (-w * 0.28, h + 4.2 * k, 0.1 * k)]]).paint("duskStone")
    m.box(w - 1.4 * k, h, 0.2).at(0, 0, -0.2 * k).paint("voidBlack")
    m.box(w - 0.6 * k, 0.16, 1.9 * k).at(0, 0, 0.7 * k).paint("duskStoneShade")
    for i in range(3):
        m.cylinder(0.2 * k, 2.2 * k, 6).tilt(z=90).at((1.1 + 0.1 * i) * k, 0.4 * k + 0.24 * k * (i == 2), (0.2 + 0.3 * (i % 2)) * k).paint(OAK_DARK)
    for i, (x, s) in enumerate(((-0.8, 1.2), (-0.1, 1.9), (0.7, 1.4))):
        m.cone(0.45 * k, s * k, 6).at(x * k, 0.5 * k, 0.3 * k).paint(("duskOchreLight", "candleFire", "windowLit")[i]).use("flame")
    m.light(0, 1.4 * k, 1.5 * k)
    for i, x in enumerate((-1.7, -0.9, 1.5)):
        candle(m, x * k, h + 0.5 * k, 0.6 * k, 0.25 + 0.12 * i)
    m.stands(w + 0.2, 1.9 * k)


# --- What stands in more than one room ------------------------------------------------------------------------


@castle("castle-candle", 3, sits="joint")
def floating(m, v):
    """A candle that needs no stick."""
    candle(m, 0, -0.2, 0, (0.42, 0.3, 0.54)[v], 0.09)


@castle("castle-lamp")
def lamp(m, v):
    """A standing lantern: brass, eight panes, and the flame in it."""
    m.lathe([(0.34, 0), (0.3, 0.12), (0.09, 0.22), (0.07, 1.6)], 8).paint("brass")
    m.lathe([(0.12, 1.6), (0.26, 1.72), (0.26, 1.78)], 8).paint("duskGilt")
    m.lathe([(0.2, 1.78), (0.24, 2.26)], 8).paint(LIT).use("lamp")
    m.cone(0.34, 0.34, 8).at(0, 2.26, 0).paint("duskRoof")
    m.ball(0.07, 1).at(0, 2.64, 0).paint("duskGilt")
    m.light(0, 2.1, 0)
    m.stands(0.7)


@castle("castle-seat")
def seat(m, v):
    """An armchair that has been sat in until it agreed. One sits down on it from +z."""
    m.box(1.3, 0.4, 1.2).at(0, 0.12, 0).paint("duskOxblood")
    m.box(1.0, 0.16, 1.0).at(0, 0.5, 0.08).paint("duskOxbloodLight")
    m.loft([[(-0.65, 0.4, -0.6), (0.65, 0.4, -0.6), (0.65, 0.4, -0.3), (-0.65, 0.4, -0.3)], [(-0.55, 1.7, -0.78), (0.55, 1.7, -0.78), (0.55, 1.7, -0.56), (-0.55, 1.7, -0.56)]]).paint("duskOxblood")
    for s in (-1, 1):
        m.box(0.24, 0.5, 1.1).at(s * 0.6, 0.45, 0).paint("duskOxblood")
        m.box(0.28, 0.08, 1.12).at(s * 0.6, 0.94, 0.02).paint("boxWood")
        for z in (-0.5, 0.5):
            m.box(0.12, 0.14, 0.12).at(s * 0.52, 0, z).paint(OAK_DARK)
    m.stands(1.4, 1.3)


@castle("castle-globe")
def globe(m, v):
    """The sea, round. Where nobody has been there is a drawing of somebody not going."""
    for i in range(3):
        a = i / 3 * math.tau
        tube(m, [(0.75 * math.sin(a), 0, 0.75 * math.cos(a), 0.07), (0.2 * math.sin(a), 0.6, 0.2 * math.cos(a), 0.06)], OAK_DARK, 5)
    m.lathe([(0.1, 0.5), (0.1, 0.75)], 6).paint("brass")
    m.ball(0.8, 2).at(0, 1.5, 0).paint("inkLight")
    for i in range(7):
        t, u = dice(i, 3) * math.tau, 0.5 + dice(i, 4) * 1.9
        x, y, z = math.sin(u) * math.sin(t), math.cos(u), math.sin(u) * math.cos(t)
        m.ball(0.2 + 0.12 * dice(i, 5), 1).scale(1, 0.8, 1).at(x * 0.68, 1.5 + y * 0.68, z * 0.68).paint(("duskTurf", "duskSand", "duskTurfPale")[i % 3])
    n = 18
    for i in range(n):
        a, b = i / n * math.tau, (i + 1) / n * math.tau
        m.loft([[(0.95 * math.sin(t) * 0.92, 1.5 + 0.95 * math.cos(t), 0.95 * math.sin(t) * 0.38 + s) for s in (-0.05, 0.05)] + [(1.03 * math.sin(t) * 0.92, 1.5 + 1.03 * math.cos(t), 1.03 * math.sin(t) * 0.38 + s) for s in (0.05, -0.05)] for t in (a, b)]).paint("brass")
    m.stands(1.7)


@castle("castle-founder")
def founder(m, v):
    """Whoever began it: in stone, with a rod in one hand, a book in the other, and a bird that is not stone at all, asleep."""
    m.lathe([(1.2, 0), (1.2, 0.3), (1.0, 0.4), (0.95, 1.2), (1.1, 1.3), (1.1, 1.45)], 8).paint("duskStonePale")
    quads = Faces()
    quad(quads, "duskGilt", -0.45, 0.45, 0.6, 0.95, 0.98)
    quads.put(m)
    m.lathe([(0.66, 1.45), (0.5, 2.3), (0.34, 3.1), (0.4, 3.3), (0.14, 3.5)], 8).paint("duskTrim")
    m.ball(0.27, 1).at(0, 3.72, 0).paint("chalkBlue")
    m.cone(0.46, 0.75, 8).at(0, 3.85, 0).paint("duskTrim")
    m.lathe([(0.62, 3.84), (0.62, 3.9)], 8).paint("duskTrim")
    tube(m, [(0.3, 3.1, 0, 0.15), (0.62, 2.7, 0.25, 0.12), (0.7, 2.9, 0.45, 0.1)], "duskTrim", 6)
    tube(m, [(-0.3, 3.1, 0, 0.15), (-0.62, 2.6, 0.2, 0.12), (-0.4, 2.55, 0.5, 0.1)], "duskTrim", 6)
    tube(m, [(0.7, 1.5, 0.45, 0.06), (0.72, 3.4, 0.46, 0.05), (1.0, 5.0, 0.6, 0.03)], "duskGilt", 5)
    m.box(0.5, 0.14, 0.4).tilt(x=-20).at(-0.36, 2.6, 0.56).paint("duskStonePale")
    m.ball(0.18, 1).scale(1, 1.2, 1).at(0.02, 4.64, 0).paint("boxWood")
    m.ball(0.12, 1).at(0.02, 4.86, 0.06).paint("boxWoodLight")
    m.stands(2.4)


# --- The Great Hall ----------------------------------------------------------------------------------------------


def laid(m, long, seed):
    """What stands on a table between two meals."""
    for i in range(int(long / 1.7)):
        x = -long / 2 + 0.9 + i * 1.7 + dice(i, seed) * 0.5
        k = int(dice(i, seed, 1) * 5)
        if k == 0:
            m.lathe([(0.12, 0.98), (0.06, 1.1), (0.16, 1.4), (0.13, 1.4)], 7).at(x, 0, 0.1).paint("duskGilt")
        elif k == 1:
            m.lathe([(0.16, 0.98), (0.42, 1.08), (0.38, 1.1)], 9).at(x, 0, 0).paint("duskTrim")
            for j in range(3):
                m.ball(0.13, 1).at(x + 0.14 * math.sin(j * 2.1), 1.16, 0.14 * math.cos(j * 2.1)).paint(("duskOxbloodLight", "duskOchreLight", "duskTurfPale")[j])
        elif k == 2:
            m.box(0.5, 0.1, 0.36).turn(20 * dice(i, seed, 2)).at(x, 0.98, 0.2).paint(COVERS[i % len(COVERS)][1])
            m.box(0.44, 0.09, 0.32).turn(-15).at(x, 1.08, 0.2).paint(COVERS[(i + 2) % len(COVERS)][0])
        elif k == 3:
            m.lathe([(0.3, 0.98), (0.3, 1.0), (0.05, 1.0)], 9).at(x, 0, -0.25).paint("ivoryLight")
            m.lathe([(0.3, 0.98), (0.3, 1.0), (0.05, 1.0)], 9).at(x + 0.3, 0, 0.3).paint("ivoryLight")
        else:
            m.box(0.5, 0.05, 0.1).at(x, 0.98, 0).paint("brass")
            for s in (-0.2, 0, 0.2):
                candle(m, x + s, 1.03, 0, 0.3 + (s == 0) * 0.14, 0.05)


@castle("castle-table", 3)
def table(m, v):
    """One of the long tables, with a bench on both sides."""
    long = 24.0
    m.box(long, 0.14, 1.3).at(0, 0.84, 0).paint("boxWood")
    m.box(long - 0.3, 0.06, 0.5).at(0, 0.965, 0).paint(("duskOxblood", "duskIndigo", "duskBottle")[v])
    for i in range(6):
        x = -long / 2 + 1 + i * (long - 2) / 5
        m.box(0.24, 0.84, 1.0).at(x, 0, 0).paint(OAK_DARK)
        for s in (-1, 1):
            m.box(0.2, 0.42, 0.4).at(x, 0, s * 1.12).paint(OAK_DARK)
    for s in (-1, 1):
        m.box(long - 0.4, 0.1, 0.44).at(0, 0.42, s * 1.12).paint(OAK_PALE)
    laid(m, long, 60 + v)
    m.stands(long, 2.6)


@castle("castle-high-table")
def high_table(m, v):
    """Where the academics sit, on chairs with backs higher than any of them. They look towards +z."""
    m.box(13, 0.16, 1.4).at(0, 0.84, 0.5).paint(OAK_PALE)
    m.box(12.6, 0.8, 0.1).at(0, 0.06, 1.1).paint(OAK_DARK)
    quads = Faces()
    for i in range(5):
        quad(quads, "duskGilt", -5.6 + i * 2.5, -4.4 + i * 2.5, 0.26, 0.66, 1.17)
    quads.put(m)
    m.box(12.6, 0.06, 0.6).at(0, 0.99, 0.5).paint("duskPlum")
    for i in range(7):
        x, h = -5.4 + i * 1.8, 2.7 if i == 3 else 2.0
        m.box(0.9, 0.5, 0.8).at(x, 0, -0.9).paint(OAK_DARK)
        m.box(0.9, h, 0.14).at(x, 0, -1.3).paint("boxWood")
        m.box(0.62, h - 0.9, 0.06).at(x, 0.62, -1.2).paint("duskOxblood")
        m.cone(0.5, 0.4, 4).turn(45).at(x, h, -1.3).paint("duskGilt" if i == 3 else "boxWood")
    with m.group() as g:
        laid(m, 12, 77)
    g.at(0, 0, 0.5)
    m.stands(13, 3.0)


# --- Under the castle ------------------------------------------------------------------------------------------------


@castle("undercroft-pier", 2)
def pier(m, v):
    """A pillar that holds up the school, with the lake's light on its foot."""
    m.lathe([(1.0, 0), (1.0, 0.4), (0.74, 0.7), (0.66, 5.2), (1.2, 6.6), (1.5, 7.6)], 8).paint("duskStone")
    m.lathe([(0.82, 1.8), (0.82, 2.0)], 8).paint("duskTrim")
    f = Faces()
    for i in range(9 if v else 6):
        a, y, s = dice(i, v, 1) * math.tau, 0.8 + 2.6 * dice(i, v, 2) ** 2, 0.12 + 0.12 * dice(i, v, 3)
        u, w = (math.sin(a), math.cos(a)), (math.cos(a), -math.sin(a))
        at = lambda p, q: (u[0] * 0.8 + w[0] * p, y + q, u[1] * 0.8 + w[1] * p)
        f.add(("glassPale", "sparkAqua")[i % 2], [at(-s, 0), at(0, -s), at(s, 0), at(0, s)], (u[0], 0, u[1]))
    f.put(m, "glow")
    m.stands(1.8)


@castle("undercroft-boat")
def cellar_boat(m, v):
    """A small boat with its oars in it. The rope is older than the boat."""
    spots = lambda y, k: [(0, y, 1.9 * k), (0.66 * k, y, 0.9 * k), (0.72 * k, y, -0.6 * k), (0.4 * k, y, -1.6 * k), (-0.4 * k, y, -1.6 * k), (-0.72 * k, y, -0.6 * k), (-0.66 * k, y, 0.9 * k)]
    m.loft([spots(0.05, 0.6), spots(0.6, 1.0)]).paint("duskBottle")
    m.loft([spots(0.6, 1.03), spots(0.7, 1.03)]).paint("boxWoodLight")
    m.loft([spots(0.62, 0.86), spots(0.71, 0.86)]).paint(OAK_DARK)
    for z in (-0.5, 0.5):
        m.box(1.3, 0.08, 0.3).at(0, 0.7, z).paint("boxWoodLight")
    for s in (-1, 1):
        tube(m, [(s * 0.3, 0.8, -1.5, 0.05), (s * 0.4, 0.84, 1.6, 0.05)], "boxWood", 5)
    m.lathe([(0.12, 1.0), (0.17, 1.1), (0.17, 1.4), (0.05, 1.5)], 6).at(0, 0, 1.6).paint(LIT).use("lamp")
    m.stands(1.6, 3.6)


@castle("undercroft-moss", 3)
def moss(m, v):
    """Moss, and small caps that have learnt to glow from the water."""
    for i in range(5):
        r = 0.4 + 0.4 * dice(i, v, 1)
        m.ball(r, 1).scale(1, 0.4, 1).at((dice(i, v, 2) - 0.5) * 1.7, 0, (dice(i, v, 3) - 0.5) * 1.3).paint(("duskDomeDark", "duskLeafTeal", "duskDome")[i % 3])
    for i in range(6):
        x, z, h = (dice(i, v, 4) - 0.5) * 2.0, (dice(i, v, 5) - 0.5) * 1.6, 0.35 + 0.7 * dice(i, v, 6)
        m.cylinder(0.05, h, 5).at(x, 0, z).paint("glassWhite")
        m.lathe([(0.26, h - 0.06), (0.2, h + 0.1), (0.03, h + 0.2)], 7).at(x, 0, z).paint(("glassPale", "sparkAqua")[i % 2]).use("glow")
    m.stands(1.8, 1.4)


@castle("undercroft-barrels")
def barrels(m, v):
    """Ink, in barrels, by the year. There are good years."""
    for x, y, z in ((-0.9, 0, 0), (0.1, 0, 0), (1.1, 0, 0), (-0.4, 0.86, 0), (0.6, 0.86, 0)):
        with m.group() as g:
            m.lathe([(0.36, -0.6), (0.47, 0), (0.36, 0.6)], 9).paint(OAK_PALE)
            for t in (-0.36, 0.36):
                m.lathe([(0.45, t - 0.05), (0.45, t + 0.05)], 9).paint("iron")
            m.lathe([(0.3, 0.6), (0.3, 0.62)], 9).paint("inkDark")
        g.tilt(x=90).at(x, y + 0.48, z)
    m.stands(3.2, 1.3)


# --- The Stillroom ------------------------------------------------------------------------------------------------------

BREWS = (("paneViolet", "nightPetal"), ("glassGreen", "glassPale"), ("paneAmber", "candleFire"))


@castle("stillroom-kettle", 3)
def kettle(m, v):
    """A kettle of copper over a ring of stones, full of something that has an opinion."""
    brew, light = BREWS[v]
    for i in range(8):
        a = i / 8 * math.tau
        m.rock(0.32, 0.2, 1).at(0.95 * math.sin(a), 0.05, 0.95 * math.cos(a)).paint(("duskStonePale", "duskSlate")[i % 2])
    for i in range(3):
        m.cone(0.2, 0.55, 5).at(0.4 * math.sin(i * 2.1), 0.05, 0.4 * math.cos(i * 2.1)).paint("candleFire").use("flame")
    m.lathe([(0.3, 0.5), (0.85, 0.75), (1.02, 1.2), (0.9, 1.6), (1.04, 1.72), (0.86, 1.72), (0.84, 1.55)], 12).paint("boxWoodLight" if v == 1 else "duskOchre")
    m.lathe([(0.86, 1.56), (0.02, 1.6)], 12).paint(brew).use("glow")
    for i in range(4):
        r = 0.09 + 0.09 * dice(i, v)
        m.ball(r, 1).at(0.55 * math.sin(i * 1.9 + v), 1.64, 0.55 * math.cos(i * 1.9 + v)).paint(light).use("glow")
    for s in (-1, 1):
        tube(m, [(s * 1.0, 1.3, -0.2, 0.05), (s * 1.24, 1.44, 0, 0.05), (s * 1.0, 1.3, 0.2, 0.05)], "iron", 5)
    m.stands(2.3)


def flask(m, x, y, z, k, size=1.0):
    colour = ("paneRose", "glassGreen", "paneAmber", "paneBlue", "paneViolet", "paneTeal")[k % 6]
    if k % 3 == 0:
        m.lathe([(0.04, 0), (0.17, 0.03), (0.17, 0.2), (0.05, 0.34), (0.05, 0.46)], 7).scale(size).at(x, y, z).paint(colour)
    elif k % 3 == 1:
        m.lathe([(0.1, 0), (0.1, 0.4), (0.05, 0.46), (0.05, 0.52)], 6).scale(size).at(x, y, z).paint(colour)
    else:
        m.lathe([(0.2, 0), (0.04, 0.34), (0.04, 0.46)], 7).scale(size).at(x, y, z).paint(colour)


@castle("stillroom-bench", 2)
def still_bench(m, v):
    """A bench of slate for lessons: scales, a mortar, glass that has been through things, and what drips."""
    m.box(4.2, 0.14, 1.2).at(0, 0.86, 0).paint("duskSlateDark")
    for x in (-1.9, 1.9):
        m.box(0.3, 0.86, 1.0).at(x, 0, 0).paint(OAK)
    m.box(3.7, 0.1, 0.9).at(0, 0.3, 0).paint(OAK_DARK)
    for i in range(6):
        flask(m, -1.7 + i * 0.4 + 0.1 * dice(i, v), 1.0, -0.36 + 0.2 * dice(i, v, 1), i + v * 2)
        if i < 4:
            flask(m, -1.4 + i * 0.8, 0.4, 0.1, i + 3 + v, 0.9)
    m.lathe([(0.12, 1.0), (0.26, 1.2), (0.22, 1.2), (0.05, 1.08)], 8).at(1.1, 0, 0.2).paint("chalkShade")
    tube(m, [(1.1, 1.1, 0.2, 0.05), (1.36, 1.44, 0.3, 0.06)], "chalkWhite", 5)
    m.box(0.06, 0.7, 0.06).at(1.6, 1.0, -0.2).paint("brass")
    m.box(0.8, 0.05, 0.05).at(1.6, 1.66, -0.2).paint("brass")
    for s in (-1, 1):
        m.lathe([(0.05, 1.3), (0.18, 1.36)], 8).at(1.6 + s * 0.38, 0, -0.2).paint("duskGilt")
        m.box(0.02, 0.32, 0.02).at(1.6 + s * 0.38, 1.35, -0.2).paint("iron")
    m.box(0.7, 0.04, 0.5).turn(12).at(-0.3, 1.0, 0.28).paint("duskPage")
    m.stands(4.2, 1.2)


@castle("stillroom-stool")
def stool(m, v):
    m.lathe([(0.32, 0.56), (0.34, 0.66), (0.3, 0.7)], 8).paint("boxWood")
    for i in range(3):
        a = i / 3 * math.tau
        tube(m, [(0.32 * math.sin(a), 0, 0.32 * math.cos(a), 0.045), (0.16 * math.sin(a), 0.6, 0.16 * math.cos(a), 0.045)], OAK_DARK, 4)
    m.stands(0.7)


@castle("stillroom-shelf", 2, sits="water")
def still_shelf(m, v):
    """Shelves of jars. What is in some of them has turned to see who came in."""
    long = (6.4, 4.0)[v]
    m.box(long, 4.4, 0.1).at(0, 0, 0.05).paint(OAK_DARK)
    for y in (0.05, 1.1, 2.2, 3.3, 4.35):
        m.box(long, 0.1, 0.6).at(0, y, 0.3).paint("boxWood")
    for x in (-long / 2, 0, long / 2):
        m.box(0.14, 4.45, 0.64).at(x, 0, 0.32).paint(OAK)
    n = int(long / 0.62)
    for r, y in enumerate((0.15, 1.2, 2.3, 3.4)):
        for i in range(n):
            x = -long / 2 + 0.42 + i * (long - 0.84) / (n - 1)
            if abs(x) < 0.2 or dice(i, r, v) < 0.18:
                continue
            if (i + r) % 3:
                flask(m, x, y, 0.32, i * 5 + r, 1.35)
            else:
                m.lathe([(0.2, 0), (0.22, 0.44), (0.16, 0.5)], 7).at(x, y, 0.32).paint(("ivoryLight", "duskPageShade", "chalkBlue")[(i + r) % 3])
                m.lathe([(0.18, 0.5), (0.18, 0.58)], 7).at(x, y, 0.32).paint(OAK)


@castle("stillroom-herbs", sits="water")
def herbs(m, v):
    """Bunches hung up to dry along a pole. The third has not noticed yet."""
    m.box(9, 0.1, 0.1).at(0, 1.6, 0.5).paint("boxWood")
    f = Faces()
    for i in range(10):
        x = -4.1 + i * 0.91
        for k in range(6):
            a = (k - 2.5) * 0.16
            f.add(("ruinMoss", "duskLeafTeal", "paneViolet", "duskOchreLight", "duskTurfPale")[(i + k // 4) % 5], [(x, 1.6, 0.5 + 0.03 * k), (x + math.sin(a) * 1.1 - 0.09, 1.6 - math.cos(a) * 1.1, 0.5 + 0.03 * k), (x + math.sin(a) * 1.1 + 0.09, 1.6 - math.cos(a) * 1.1, 0.5 + 0.03 * k)], FRONT)
        m.box(0.12, 0.12, 0.12).at(x, 1.48, 0.55).paint("ivoryDark")
    f.put(m)


# --- Books -------------------------------------------------------------------------------------------------------------------

#: Long and high: six in the Library, one in the Stacks, two in the lost wing.
STACK_FRONTS = ((31, 4.0), (12.6, 4.0), (7, 4.0), (21.6, 4.4), (14.6, 4.4), (3.4, 4.4), (16, 3.2), (9, 2.6), (8, 2.6))


@castle("library-stack-front", len(STACK_FRONTS))
def stack_front(m, v):
    """The side of a gallery: it is books that hold it up. A rail runs along the top."""
    long, high = STACK_FRONTS[v]
    old = v > 6
    shelves(m, long, high - 0.3, 900 + v * 17, 1.2 if high > 4 else 1.1, 3.1, 0.3, 0.0, 0.4 if long > 20 else 0.32)
    m.box(long, 0.24, 0.5).at(0, high - 0.24, 0.2).paint("ruinMoss" if old else OAK)
    m.box(long, 0.07, 0.56).at(0, high - 0.32, 0.22).paint("ruinTop" if old else "duskGilt")
    railing(m, long, high, -0.1, (-1.2, 1.2) if v == 7 else None, "ruinTop" if old else "duskGilt", "ruinDark" if old else OAK_DARK)


@castle("library-table", 2)
def reading_table(m, v):
    """A table to read at, with green lamps, and what the last reader left open."""
    m.box(5.0, 0.12, 1.7).at(0, 0.84, 0).paint("boxWood")
    m.box(4.7, 0.04, 1.4).at(0, 0.95, 0).paint("duskBottle")
    for x in (-2.2, 2.2):
        m.box(0.3, 0.84, 1.4).at(x, 0, 0).paint(OAK_DARK)
    for x in (-1.3, 1.3):
        m.lathe([(0.16, 0.98), (0.04, 1.06), (0.04, 1.36)], 7).at(x, 0, 0).paint("brass")
        m.box(0.7, 0.2, 0.32).at(x, 1.36, 0).paint("glassGreen").use("lamp")
    for i in range(4):
        x, z = -1.9 + i * 1.2, (0.42, -0.42)[i % 2]
        if (i + v) % 2:
            for s in (-1, 1):
                m.box(0.4, 0.06, 0.5).tilt(z=s * 6).at(x + s * 0.2, 0.99, z).paint("duskPage")
        else:
            for k in range(3):
                m.box(0.5, 0.12, 0.4).turn(dice(i, k, v) * 40).at(x, 0.98 + k * 0.12, z).paint(COVERS[(i + k + v) % len(COVERS)][k % 2])
    for x, s in ((-1.2, 1), (1.0, 1), (-0.2, -1)):
        m.box(0.7, 0.08, 0.6).at(x, 0.48, s * 1.25).paint("boxWoodLight")
        m.box(0.7, 0.8, 0.08).at(x, 0.5, s * 1.55).paint("boxWood")
        for p in (-0.28, 0.28):
            m.box(0.08, 0.48, 0.5).at(x + p, 0, s * 1.27).paint(OAK_DARK)
    m.stands(5.0, 3.0)


@castle("library-case", 2)
def book_case(m, v):
    """A case that stands by itself, with books on both sides and a bust on top that disapproves."""
    for turn in (0, 180):
        with m.group() as g:
            shelves(m, 4.4, 2.5, 1200 + v * 9 + turn, 0.84, 2.2, 0.4)
        g.turn(turn)
    m.box(4.7, 0.14, 1.0).at(0, 2.55, 0).paint("boxWood")
    if v == 0:
        m.lathe([(0.24, 2.69), (0.2, 2.9), (0.34, 3.1), (0.12, 3.3)], 8).at(-0.8, 0, 0).paint("chalkWhite")
        m.ball(0.22, 1).at(-0.8, 3.46, 0).paint("chalkWhite")
    else:
        for i in range(4):
            m.box(0.7 - 0.05 * i, 0.16, 0.5).turn(i * 17).at(1.0, 2.69 + 0.16 * i, 0).paint(COVERS[i][i % 2])
    m.stands(4.7, 1.0)


@castle("library-ladder")
def rolling_ladder(m, v):
    """A ladder on wheels. It leans on the shelves behind it, at -z, and goes where it is wanted."""
    lean = lambda y: 0.75 - 0.62 * y / 4.0
    for s in (-1, 1):
        tube(m, [(s * 0.36, 0.1, lean(0.1), 0.06), (s * 0.36, 4.2, lean(4.2), 0.06)], "boxWoodLight", 4)
        m.lathe([(0.12, -0.05), (0.12, 0.05)], 8).tilt(z=90).at(s * 0.36, 0.12, lean(0)).paint("brass")
    for i in range(10):
        y = 0.45 + i * 0.4
        m.box(0.7, 0.07, 0.14).at(0, y, lean(y)).paint("boxWood")
    m.stands(1.0, 0.9, 0, 0.5)


@castle("library-wall-shelf", 2, sits="water")
def wall_shelf(m, v):
    """Books on a wall, over a gallery."""
    shelves(m, (4.0, 7.0)[v], (4.0, 3.6)[v], 1400 + v * 40, 1.0, 2.2, 0.36)


@castle("stacks-case", 3)
def crooked_case(m, v):
    """A case in the High Stacks. None of them stands straight, and none of them has fallen."""
    long = (5.0, 4.2, 4.6)[v]
    with m.group() as whole:
        for turn in (0, 180):
            with m.group() as g:
                shelves(m, long, 3.1, 1600 + v * 13 + turn, 1.03, 2.2, 0.42)
            g.turn(turn)
        m.box(long + 0.2, 0.12, 1.0).at(0, 3.16, 0).paint(OAK)
        for i in range(3):
            m.box(0.7, 0.15, 0.55).turn(dice(i, v) * 60).at((v - 1) * 1.1, 3.28 + i * 0.15, 0).paint(COVERS[(i + v) % len(COVERS)][1])
    whole.tilt(z=(1.6, -2.0, 1.2)[v])
    m.stands(long + 0.2, 1.0)


@castle("stacks-pile", 3)
def pile(m, v):
    """Books that have run out of shelf."""
    for t, (tx, tz, n) in enumerate(((0, 0, 7 + v), (0.75, 0.3, 4), (-0.2, 0.8, 3 + v))):
        for i in range(n):
            w = 0.74 - 0.03 * i + 0.14 * dice(i, t, v)
            m.box(w, 0.17, 0.54).turn((dice(i, t, v + 3) - 0.5) * 50).at(tx + 0.1 * dice(i, t, 4), i * 0.17, tz).paint(COVERS[int(dice(i, t, v + 5) * len(COVERS))][i % 2])
    candle(m, 0.75, 0.68, 0.3, 0.26)
    m.stands(1.6, 1.5, 0.2, 0.3)


@castle("stacks-odd-shelf", sits="water")
def odd_shelf(m, v):
    """A shelf like the others, but for one place between two books that nothing has ever been put in."""
    shelves(m, 4.2, 4.2, 1777, 1.05, 2.1, 0.36)
    m.box(0.5, 0.84, 0.1).at(0.7, 1.16, 0.32).paint("voidBlack")
    f = Faces()
    quad(f, "duskGilt", 0.45, 0.95, 1.12, 1.16, 0.4)
    f.put(m, "glow")


# --- The Long Schoolroom -----------------------------------------------------------------------------------------------------------


@castle("school-desk", 3)
def desk(m, v):
    """A desk for two that looks towards -z, with ink in it, and whatever was carved there first."""
    m.box(3.2, 0.1, 0.8).tilt(x=8).at(0, 0.84, -0.4).paint("boxWoodLight")
    m.box(3.2, 0.12, 0.2).at(0, 0.88, -0.86).paint("boxWood")
    m.box(3.2, 0.1, 0.46).at(0, 0.46, 0.55).paint("boxWood")
    for x in (-1.45, 1.45):
        m.box(0.14, 0.86, 0.9).at(x, 0, -0.45).paint(OAK_DARK)
        m.box(0.14, 0.46, 0.44).at(x, 0, 0.55).paint(OAK_DARK)
        m.box(0.12, 0.12, 1.0).at(x, 0.1, 0.1).paint(OAK_DARK)
    for i, x in enumerate((-0.8, 0.8)):
        m.lathe([(0.1, 0), (0.12, 0.1), (0.05, 0.16)], 7).at(x + 0.55, 1.0, -0.86).paint("inkFluid")
        if (i + v) % 3 == 0:
            m.box(0.5, 0.03, 0.4).tilt(x=8).turn(8).at(x, 0.98, -0.4).paint("duskPage")
            tube(m, [(x + 0.1, 1.02, -0.3, 0.02), (x + 0.4, 1.3, -0.5, 0.05)], "ivoryLight", 4)
        elif (i + v) % 3 == 1:
            m.box(0.5, 0.14, 0.38).turn(-10).at(x, 0.97, -0.4).paint(COVERS[(v + i) % len(COVERS)][1])
    m.stands(3.2, 1.8)


@castle("school-lectern")
def lectern(m, v):
    """The professor's place: a book too heavy to be taken along, and an apple."""
    m.box(1.5, 1.1, 0.9).paint(OAK)
    m.box(1.7, 0.12, 1.1).at(0, 1.1, 0).paint("boxWood")
    quads = Faces()
    quad(quads, "duskGilt", -0.45, 0.45, 0.3, 0.85, 0.47)
    quads.put(m)
    for s in (-1, 1):
        m.box(0.6, 0.12, 0.8).tilt(z=s * 7).at(s * 0.3, 1.24, -0.04).paint("duskPage")
    m.ball(0.12, 1).at(0.66, 1.34, 0.36).paint("duskOxbloodLight")
    m.stands(1.7, 1.1)


@castle("school-skeleton")
def skeleton(m, v):
    """The bones of a fish on a stand, as long as a boat. A tag says that it came willingly."""
    m.box(2.6, 0.2, 0.9).paint(OAK)
    for x in (-0.8, 0.8):
        m.cylinder(0.05, 1.6, 6).at(x, 0.2, 0).paint("brass")
    tube(m, [(-1.9, 1.9, 0, 0.04), (-0.6, 1.85, 0, 0.08), (0.8, 1.85, 0, 0.1), (1.4, 1.9, 0, 0.1)], "ivoryLight", 6)
    for i in range(9):
        x, h = -1.3 + i * 0.27, 0.28 + 0.4 * math.sin((i + 1.4) / 11 * math.pi)
        for s in (-1, 1):
            tube(m, [(x, 1.88, 0, 0.035), (x - 0.12, 1.88 - h * 0.6, s * 0.26, 0.03), (x - 0.2, 1.88 - h, s * 0.1, 0.02)], "ivory", 4)
        tube(m, [(x, 1.9, 0, 0.03), (x - 0.18, 1.9 + h * 0.8, 0, 0.015)], "ivory", 4)
    m.ball(0.42, 1).scale(1.3, 1, 0.6).at(1.75, 1.9, 0).paint("ivoryLight")
    m.ball(0.1, 1).at(1.9, 2.0, 0.22).paint("voidBlack")
    for s in (-1, 1):
        m.loft([[(-1.85, 1.9, -0.03), (-1.85, 1.9, 0.03), (-1.7, 1.9 + s * 0.1, 0.03), (-1.7, 1.9 + s * 0.1, -0.03)], [(-2.5, 1.9 + s * 0.7, -0.02), (-2.5, 1.9 + s * 0.7, 0.02), (-2.4, 1.9 + s * 0.74, 0.02), (-2.4, 1.9 + s * 0.74, -0.02)]]).paint("ivory")
    m.stands(2.6, 0.9)


@castle("school-board", sits="water")
def board(m, v):
    """A board as wide as a boat is long, and chalk that goes on without anybody."""
    m.box(7.4, 3.1, 0.14).at(0, 0, 0.08).paint("boxWood")
    m.box(7.0, 2.7, 0.08).at(0, 0.2, 0.14).paint("duskBottle")
    f = Faces()
    for r in range(4):
        x = -3.1
        for i in range(8):
            w = 0.14 + 0.36 * dice(i, r, 2)
            if x + w > -0.3:
                break
            quad(f, "chalkWhite", x, x + w, 2.45 - r * 0.42, 2.52 - r * 0.42, 0.2)
            x += w + 0.12
    # A fish, taken apart into angles, and the moon over it.
    line = [(0.6, 1.2), (1.3, 1.75), (2.2, 1.7), (2.8, 1.2), (2.2, 0.75), (1.3, 0.7), (0.6, 1.2)]
    for (xa, ya), (xb, yb) in zip(line, line[1:]):
        f.add("chalkWhite", [(xa, ya, 0.2), (xb, yb, 0.2), (xb, yb + 0.07, 0.2), (xa, ya + 0.07, 0.2)], FRONT)
    f.add("chalkBlue", [(2.8, 1.2, 0.2), (3.2, 0.8, 0.2), (3.2, 1.65, 0.2)], FRONT)
    f.add("candleWax", [(ring(0.22, 8)[k][0] + 1.4, ring(0.22, 8)[k][1] + 2.3, 0.2) for k in (0, 2, 4, 6)], FRONT)
    f.put(m)
    m.box(7.2, 0.1, 0.3).at(0, -0.02, 0.24).paint("boxWoodLight")
    m.box(0.3, 0.08, 0.08).at(1.6, 0.1, 0.3).paint("chalkWhite")


# --- The Scriptorium ---------------------------------------------------------------------------------------------------------------------


@castle("script-table")
def enchanting_table(m, v):
    """The table: a slab of night stone on four roots of silver, and a hollow in it as long as a rod."""
    for s in (-1, 1):
        for t in (-1, 1):
            tube(m, [(s * 1.75, 0, t * 0.85, 0.2), (s * 1.3, 0.35, t * 0.55, 0.13), (s * 1.5, 0.85, t * 0.6, 0.18)], "duskTrim", 6)
    m.loft([[(x * k, y, z * k) for x, z in ((-2.0, -0.9), (2.0, -0.9), (2.3, 0), (2.0, 0.9), (-2.0, 0.9), (-2.3, 0))] for y, k in ((0.82, 0.92), (0.95, 1.0), (1.12, 1.0))]).paint("nightDeep")
    m.box(3.6, 0.03, 0.42).at(0, 1.11, 0).paint("sparkWhite").use("glow")
    m.loft([[(x, y, z) for x, z in ((-2.02, -0.92), (2.02, -0.92), (2.33, 0), (2.02, 0.92), (-2.02, 0.92), (-2.33, 0))] for y in (0.97, 1.04)]).paint("inkShine").use("glow")
    # A book that is open over it, and the signs that come out of the book and go up.
    for s in (-1, 1):
        m.box(0.62, 0.05, 0.86).tilt(z=s * 14).at(s * 0.31, 1.72, 0).paint("sparkWhite").use("glow")
    up = Faces()
    for i in range(16):
        a, r, y = i * 2.399, 0.35 + 0.075 * i, 2.1 + i * 0.15
        x, z, k = r * math.sin(a), r * math.cos(a), 0.17 + 0.05 * (i % 3)
        for way in ((1, 0, 1), (-1, 0, -1)):
            up.add(("sparkWhite", "inkShine", "snowViolet")[i % 3], [(x - k, y, z + k), (x, y - k * 1.3, z), (x + k, y, z - k), (x, y + k * 1.3, z)], way)
    up.put(m, "glow")
    m.light(0, 2.0, 0.4)
    f = Faces()
    for i in range(9):
        x = -1.6 + i * 0.4
        for s in (-1, 1):
            k = dice(i, s, 2)
            f.add("inkEdge", [(x - 0.1, 1.135, s * (0.42 + 0.1 * k)), (x, 1.135, s * 0.36), (x + 0.1, 1.135, s * (0.5 + 0.1 * k)), (x, 1.135, s * 0.62)], UP)
    f.put(m, "glow")
    m.stands(4.4, 1.9)


@castle("script-ring", sits="water")
def signs(m, v):
    """The signs that go round over the table."""
    f = Faces()
    n = 14
    for i in range(n):
        a = i / n * math.tau
        u, w = (math.sin(a), math.cos(a)), (math.cos(a), -math.sin(a))
        at = lambda p, q, r=3.1: (u[0] * r + w[0] * p, q, u[1] * r + w[1] * p)
        for side in (-1, 1):
            way = (u[0] * side, 0, u[1] * side)
            f.add("inkShine", [at(-0.09, -0.46), at(0.09, -0.46), at(0.09, 0.46), at(-0.09, 0.46)], way)
            h = -0.2 + 0.4 * dice(i, 3)
            f.add("sparkWhite", [at(-0.36, h), at(0.36, h + 0.14), at(0.36, h + 0.3), at(-0.36, h + 0.16)], way)
            if i % 2:
                f.add("inkShine", [at(-0.44, 0.42), at(0, 0.72), at(0.44, 0.42), at(0, 0.54)], way)
    f.put(m, "glow")


@castle("script-desk")
def script_desk(m, v):
    """A slope to write at, tall enough to stand at. One writes from +z."""
    m.box(1.7, 1.1, 0.7).paint(OAK_DARK)
    m.box(1.9, 0.1, 1.0).tilt(x=20).at(0, 1.2, 0).paint("boxWood")
    m.box(1.1, 0.04, 0.7).tilt(x=20).at(-0.1, 1.31, 0.02).paint("duskPage")
    f = Faces()
    for i in range(3):
        quad(f, "inkFluid", -0.5, 0.2 + 0.1 * (i % 2), 0.3 + i * 0.22, 0.36 + i * 0.22, 0.36)
    f.put(m)
    m.lathe([(0.1, 0), (0.12, 0.14), (0.05, 0.2)], 7).at(0.78, 1.42, -0.36).paint("inkFluid")
    candle(m, -0.8, 1.42, -0.4, 0.3)
    m.stands(1.9, 1.0)


@castle("script-stele", 2)
def stele(m, v):
    """A tall stone with the old signs on it: eight on the one, and on the other only the places for them."""
    m.loft([[(x * k, y, z * k) for x, z in ((-0.8, -0.3), (0.8, -0.3), (0.8, 0.3), (-0.8, 0.3))] for y, k in ((0, 1.15), (0.3, 1.0), (3.0, 0.86), (3.5, 0.5))]).paint("nightIce")
    f = Faces()
    for i in range(8):
        x, y = -0.32 + 0.64 * (i % 2), 0.7 + 0.6 * (i // 2)
        colour = ("inkShine", "paneRose", "paneAmber", "paneTeal")[i % 4] if v == 0 else "nightIceDark"
        f.add(colour, [(x - 0.16, y, 0.32), (x, y - 0.18, 0.32), (x + 0.16, y, 0.32), (x, y + 0.18, 0.32)], FRONT)
    f.put(m, "glow" if v == 0 else None)
    m.stands(1.8, 0.8)


@castle("script-lamp")
def script_lamp(m, v):
    """A lamp of silver with a light in it that is not fire."""
    m.lathe([(0.36, 0), (0.3, 0.14), (0.08, 0.24), (0.07, 1.7), (0.3, 1.86)], 8).paint("duskTrim")
    m.ball(0.3, 1).at(0, 2.14, 0).paint("nightPetal").use("lamp")
    m.light(0, 2.2, 0)
    m.stands(0.7)


# --- The Head's Study -------------------------------------------------------------------------------------------------------------------------


@castle("study-desk")
def study_desk(m, v):
    """A desk with too much on it, and the chair behind it. Whoever sits there looks towards +z."""
    m.box(4.0, 0.16, 1.7).at(0, 0.88, 0).paint("boxWood")
    for x in (-1.5, 1.5):
        m.box(0.9, 0.88, 1.5).at(x, 0, 0).paint(OAK_DARK)
        for y in (0.12, 0.38, 0.64):
            m.box(0.7, 0.2, 0.05).at(x, y, 0.77).paint("boxWood")
            m.box(0.14, 0.06, 0.05).at(x, y + 0.07, 0.81).paint("duskGilt")
    m.box(2.2, 0.8, 0.08).at(0, 0.08, 0.7).paint(OAK_DARK)
    for i in range(5):
        m.box(0.6, 0.12, 0.44).turn(i * 13).at(-1.5, 1.04 + i * 0.12, -0.2).paint(COVERS[i % len(COVERS)][i % 2])
    m.box(0.9, 0.03, 0.6).turn(6).at(0.1, 1.04, 0.1).paint("duskPage")
    tube(m, [(0.5, 1.08, 0.2, 0.02), (0.8, 1.6, 0.0, 0.07)], "duskOxbloodLight", 4)
    m.lathe([(0.2, 1.04), (0.05, 1.14), (0.05, 1.5)], 7).at(1.4, 0, 0).paint("brass")
    m.lathe([(0.36, 1.5), (0.14, 1.84)], 8).at(1.4, 0, 0).paint("duskOchreLight").use("lamp")
    m.box(1.1, 0.5, 0.9).at(0, 0, -1.7).paint(OAK_DARK)
    m.box(1.1, 2.4, 0.16).at(0, 0, -2.15).paint("boxWood")
    m.box(0.8, 1.6, 0.07).at(0, 0.6, -2.04).paint("duskBottle")
    m.stands(4.0, 4.0, 0, -0.5)


@castle("study-tank")
def tank(m, v):
    """A tank with a fish of clockwork in it. It has been wound up once, by somebody whom nobody remembers."""
    m.box(3.0, 0.8, 1.3).paint(OAK)
    m.box(3.1, 0.12, 1.4).at(0, 0.8, 0).paint("duskGilt")
    m.box(2.8, 1.6, 0.1).at(0, 0.92, -0.5).paint("paneTeal").use("glow")
    m.box(2.9, 0.12, 1.2).at(0, 2.5, 0).paint("duskGilt")
    for x in (-1.42, 1.42):
        for z in (-0.54, 0.54):
            m.box(0.1, 1.6, 0.1).at(x, 0.92, z).paint("brass")
    m.ball(0.42, 1).scale(1.5, 0.9, 0.5).at(0, 1.75, 0).paint("brass")
    m.loft([[(-0.6, 1.72, -0.03), (-0.6, 1.72, 0.03), (-0.6, 1.8, 0.03), (-0.6, 1.8, -0.03)], [(-1.05, 1.4, -0.02), (-1.05, 1.4, 0.02), (-1.05, 2.1, 0.02), (-1.05, 2.1, -0.02)]]).paint("duskGilt")
    m.ball(0.08, 1).at(0.4, 1.84, 0.2).paint("voidBlack")
    m.lathe([(0.14, -0.04), (0.14, 0.04)], 8).tilt(x=90).at(0, 1.75, 0.24).paint("duskOchre")
    for i in range(4):
        m.rock(0.2, 0.1, 1).at(-1.0 + i * 0.6, 0.94, 0.1).paint(("duskSand", "duskTrim")[i % 2])
    m.stands(3.1, 1.4)


@castle("study-rug")
def rug(m, v):
    """A round rug with the four winds on it."""
    for r, h, colour in ((2.9, 0.02, "duskGilt"), (2.7, 0.03, "duskOxblood"), (1.9, 0.04, "duskIndigo"), (1.7, 0.05, "duskOxbloodLight")):
        m.lathe([(r, 0), (r, h), (0.01, h)], 18).paint(colour)
    f = Faces()
    for i in range(8):
        a, r = i / 8 * math.tau, 1.6 if i % 2 == 0 else 0.9
        f.add("duskPage" if i % 2 == 0 else "duskGilt", [(0, 0.07, 0), (0.3 * math.sin(a - 0.5), 0.07, 0.3 * math.cos(a - 0.5)), (r * math.sin(a), 0.07, r * math.cos(a)), (0.3 * math.sin(a + 0.5), 0.07, 0.3 * math.cos(a + 0.5))], UP)
    f.put(m)


@castle("study-perch")
def perch(m, v):
    """A perch for something large. It is out, and has left a feather and a note."""
    m.lathe([(0.5, 0), (0.42, 0.12), (0.07, 0.22), (0.06, 1.9)], 8).paint("brass")
    tube(m, [(-0.7, 2.0, 0, 0.06), (0, 1.9, 0, 0.07), (0.7, 2.0, 0, 0.06)], "boxWoodLight", 6)
    m.lathe([(0.1, 1.72), (0.24, 1.84), (0.2, 1.84)], 8).at(0.72, 0.2, 0).paint("duskTrim")
    m.box(0.3, 0.4, 0.03).at(0, 1.34, 0.08).paint("duskPage")
    m.loft([[(0.3, 0.02, 0.4), (0.4, 0.02, 0.4), (0.4, 0.04, 0.4), (0.3, 0.04, 0.4)], [(0.62, 0.02, 0.9), (0.66, 0.02, 0.9), (0.66, 0.04, 0.9), (0.62, 0.04, 0.9)]]).paint("duskBeechLight")
    m.stands(1.0)


@castle("study-shelves", 1, sits="water")
def study_shelves(m, v):
    """The Head's own books, and the things between them that are not books."""
    shelves(m, 5.2, 5.4, 2100, 1.08, 2.6, 0.4)
    for x, y, k in ((-1.4, 2.3, 0), (0.9, 3.4, 1), (1.8, 1.2, 2)):
        m.box(0.8, 0.76, 0.06).at(x, y, 0.33).paint("duskRoofDark")
        flask(m, x, y, 0.42, k, 1.3)


# --- The Dome ------------------------------------------------------------------------------------------------------------------------------------


@castle("dome-telescope")
def telescope(m, v):
    """The great telescope, on its fork: it looks up and out over -z, and one looks in at its foot, from +z."""
    m.lathe([(1.1, 0), (1.0, 0.3), (0.5, 0.5), (0.45, 1.2)], 10).paint("duskStonePale")
    for s in (-1, 1):
        m.loft([[(s * 0.5 - 0.12, 1.1, -0.3), (s * 0.5 + 0.12, 1.1, -0.3), (s * 0.5 + 0.12, 1.1, 0.3), (s * 0.5 - 0.12, 1.1, 0.3)], [(s * 0.86 - 0.1, 2.7, -0.2), (s * 0.86 + 0.1, 2.7, -0.2), (s * 0.86 + 0.1, 2.7, 0.2), (s * 0.86 - 0.1, 2.7, 0.2)]]).paint("duskDomeDark")
        m.lathe([(0.24, -0.1), (0.24, 0.1)], 10).tilt(z=90).at(s * 0.92, 2.6, 0).paint("duskGilt")
    with m.group() as g:
        for y0, y1, r, colour in ((-1.9, -0.4, 0.42, "brass"), (-0.4, 1.6, 0.56, "duskDome"), (1.6, 3.6, 0.7, "brass")):
            m.lathe([(r, y0), (r, y1)], 12).paint(colour)
            m.lathe([(r + 0.08, y1 - 0.16), (r + 0.08, y1)], 12).paint("duskGilt")
        m.lathe([(0.6, 3.61), (0.02, 3.64)], 12).paint("inkShine").use("glow")
        m.lathe([(0.2, -2.4), (0.24, -1.9)], 8).paint("duskOxblood")
        tube(m, [(0.6, -1.2, 0.2, 0.08), (0.7, 0.4, 0.2, 0.08)], "duskGilt", 6)
    g.tilt(x=-48).at(0, 2.6, 0)
    m.stands(2.4, 2.4)


@castle("dome-base")
def dome_base(m, v):
    """The wheel that the platform turns on, with the months along its rim."""
    m.lathe([(5.1, 0.4), (5.36, 0.5), (5.36, 0.86), (5.1, 0.96)], 32).paint("brass")
    m.lathe([(5.1, 1.5), (5.3, 1.6), (5.3, 1.86), (5.1, 1.9)], 32).paint("duskTrim")
    f = Faces()
    for i in range(24):
        a = (i + 0.5) / 24 * math.tau
        if abs(math.sin(a)) < 0.3 and math.cos(a) > 0:
            continue
        u, w = (math.sin(a), math.cos(a)), (math.cos(a), -math.sin(a))
        at = lambda p, q: (u[0] * 5.33 + w[0] * p, q, u[1] * 5.33 + w[1] * p)
        f.add("duskGilt" if i % 2 else "sparkWhite", [at(-0.2, 1.2), at(0, 1.02), at(0.2, 1.2), at(0, 1.38)], (u[0], 0, u[1]))
    f.put(m, "glow")


@castle("dome-map")
def star_map(m, v):
    """The stars over Fishly, let into the floor in gilt, with the lines that somebody saw between them."""
    f, g = Faces(), Faces()
    spots = []
    for i in range(34):
        a, r = dice(i, 1) * math.tau, 6.4 + 5.0 * dice(i, 2)
        x, z, s = r * math.sin(a), r * math.cos(a), 0.12 + 0.14 * dice(i, 3)
        spots.append((x, z))
        g.add(("duskGilt", "sparkWhite")[i % 3 == 0], [(x - s, 0.035, z), (x, 0.035, z - s), (x + s, 0.035, z), (x, 0.035, z + s)], UP)
    for i, (x, z) in enumerate(spots):
        near = sorted((math.hypot(x - p, z - q), p, q) for p, q in spots[i + 1:])[:1]
        for d, p, q in near:
            if d < 3.4 and min(math.hypot(x + (p - x) * t, z + (q - z) * t) for t in (0, 0.5, 1)) > 5.6:
                nx, nz = (q - z) / d * 0.04, -(p - x) / d * 0.04
                f.add("brass", [(x - nx, 0.03, z - nz), (x + nx, 0.03, z + nz), (p + nx, 0.03, q + nz), (p - nx, 0.03, q - nz)], UP)
    f.put(m)
    g.put(m, "glow")


@castle("dome-desk")
def dome_desk(m, v):
    """A desk for charts, a lens, and a cup that has gone cold under many stars. One sits at +z."""
    m.box(2.8, 0.12, 1.3).at(0, 0.84, 0).paint("boxWood")
    for x in (-1.2, 1.2):
        m.box(0.16, 0.84, 1.1).at(x, 0, 0).paint(OAK_DARK)
    m.box(1.8, 0.03, 1.0).turn(-5).at(-0.3, 0.96, 0).paint("nightIceDark")
    f = Faces()
    for i in range(8):
        x, z = -1.0 + 1.4 * dice(i, 8), -0.36 + 0.7 * dice(i, 9)
        f.add("duskGilt", [(x - 0.05, 1.0, z), (x, 1.0, z - 0.05), (x + 0.05, 1.0, z), (x, 1.0, z + 0.05)], UP)
    f.put(m, "glow")
    m.lathe([(0.12, 0.96), (0.13, 1.14), (0.1, 1.14)], 7).at(0.95, 0, 0.2).paint("ivoryLight")
    candle(m, 1.05, 0.96, -0.4, 0.34)
    m.box(0.7, 0.1, 0.6).at(0, 0.48, 1.1).paint("boxWoodLight")
    for s in (-0.28, 0.28):
        m.box(0.08, 0.48, 0.5).at(s, 0, 1.1).paint(OAK_DARK)
    m.stands(2.8, 2.4, 0, 0.4)


@castle("dome-moons")
def moons(m, v):
    """The moon in all its shapes on one stand of brass, and one moon that nobody can place."""
    m.lathe([(0.8, 0), (0.7, 0.2), (0.12, 0.34), (0.1, 1.5)], 10).paint("brass")
    for i in range(7):
        a = i / 7 * math.tau
        x, z = 1.25 * math.sin(a), 1.25 * math.cos(a)
        tube(m, [(0, 1.4, 0, 0.05), (x, 1.75, z, 0.04), (x, 2.0, z, 0.03)], "brass", 5)
        m.ball(0.26, 1).at(x, 2.24, z).paint("paneTeal" if i == 5 else ("sparkWhite", "chalkBlue", "nightIceLight")[i % 3]).use("glow" if i in (0, 5) else "solid")
    m.stands(2.6)


@castle("dome-slit", sits="water")
def slit(m, v):
    """The shutter of the dome, open: a strip of the night, wherever the sun is."""
    f, g = Faces(), Faces()
    w, h = 1.7, 6.0
    lean = lambda y: max(0.0, (y - 0.8) * 0.44) + 0.12
    for i in range(6):
        y0, y1 = h * i / 6, h * (i + 1) / 6
        f.add("voidBlack" if i % 2 else "nightIceDark", [(-w, y0, lean(y0)), (w, y0, lean(y0)), (w, y1, lean(y1)), (-w, y1, lean(y1))], (0, -0.2, 1))
    for i in range(18):
        x, y, s = (dice(i, 5) - 0.5) * 3.0, 0.3 + 5.4 * dice(i, 6), 0.05 + 0.1 * dice(i, 7) ** 3
        g.add("sparkWhite", [(x - s, y, lean(y) + 0.06), (x, y - s, lean(y) + 0.06), (x + s, y, lean(y) + 0.06), (x, y + s, lean(y) + 0.06)], (0, -0.2, 1))
    f.put(m)
    g.put(m, "glow")
    for s in (-1, 1):
        m.loft([[(s * w + p, y, lean(y) + q) for p, q in ((-0.16, -0.05), (0.16, -0.05), (0.16, 0.26), (-0.16, 0.26))] for y in (0, 0.8, h)]).paint("duskDome")


# --- The Lost Wing --------------------------------------------------------------------------------------------------------------------------------------


@castle("wing-tree")
def wing_tree(m, v):
    """A tree that came up through the floor of the poetry section, with books on its boughs in place of birds."""
    tube(m, [(0, -0.2, 0, 0.95), (0.2, 1.4, 0.1, 0.6), (-0.1, 3.4, 0, 0.46), (0.5, 5.4, -0.3, 0.3)], OAK_DARK, 8)
    for i in range(6):
        a = i / 6 * math.tau + 0.3
        tube(m, [(0.4 * math.sin(a), 0.35, 0.4 * math.cos(a), 0.28), (1.3 * math.sin(a), 0.12, 1.3 * math.cos(a), 0.16), (2.1 * math.sin(a), -0.1, 2.1 * math.cos(a), 0.06)], OAK_DARK, 5)
    tips = ((-2.4, 5.4, 0.8), (2.6, 5.8, 0.6), (0.4, 7.0, -1.4), (-1.0, 6.4, -1.6), (1.4, 6.2, 1.8))
    f = Faces()
    for i, (x, y, z) in enumerate(tips):
        tube(m, [(0, 3.2 + 0.3 * i, 0, 0.26), (x * 0.55, y - 1.0, z * 0.55, 0.17), (x, y, z, 0.07)], OAK_DARK, 5)
        for k in range(24):
            a, b, r = dice(i, k, 1) * math.tau, math.acos(1 - 1.5 * dice(i, k, 2)), 1.5
            px, py, pz, s = x + r * math.sin(b) * math.sin(a), y + r * 0.7 * math.cos(b), z + r * math.sin(b) * math.cos(a), 0.34 + 0.2 * dice(i, k, 3)
            f.add(("duskBeech", "duskBeechLight", "duskBeechDark", "duskPlumLight")[int(dice(i, k, 4) * 4)], [(px - s, py, pz), (px, py - s * 0.4, pz + s), (px + s, py, pz), (px, py + s * 0.4, pz - s)], (0, 1, 0.3))
    f.put(m, "leaves")
    for i, (x, y, z) in enumerate(((-1.5, 3.7, 1.2), (1.7, 3.9, 1.3), (0.4, 4.4, 1.7))):
        for s in (-1, 1):
            m.box(0.4, 0.05, 0.5).tilt(z=s * 24).at(x + s * 0.2, y, z).paint("duskPage")
        m.box(0.03, 1.2, 0.03).at(x, y + 0.1, z).paint("ivoryDark")
    m.stands(1.8)


@castle("wing-case", 2)
def wing_case(m, v):
    """A case that has gone green, half its books gone, the other half talking."""
    with m.group() as g:
        shelves(m, 4.0, (2.6, 1.9)[v], 2500 + v * 11, 0.9, 2.0, 0.5)
    g.tilt(z=(3, -4)[v])
    f = Faces()
    for i in range(26):
        x, y, s = (dice(i, v, 1) - 0.5) * 4.0, (2.6, 1.9)[v] * (0.2 + 0.86 * dice(i, v, 2)), 0.16 + 0.18 * dice(i, v, 3)
        f.add(("ruinMossTop", "duskLeafTeal", "ruinMoss")[i % 3], [(x - s, y, 0.6), (x, y - s, 0.66), (x + s, y, 0.6), (x, y + s, 0.56)], FRONT)
    f.put(m)
    for i in range(4):
        m.box(0.44, 0.12, 0.34).turn(i * 47).at(-1.4 + i * 0.9, 0, 0.95 + 0.2 * dice(i, v, 6)).paint(COVERS[(i + v) % len(COVERS)][1])
    m.stands(4.0, 0.9, 0, 0.3)


@castle("wing-lectern")
def wing_lectern(m, v):
    """The last book that was asked for here. It is still open at the place."""
    m.lathe([(0.5, 0), (0.42, 0.2), (0.16, 0.36), (0.14, 1.0)], 7).paint("ruinStone")
    for s in (-1, 1):
        m.box(0.62, 0.1, 0.86).tilt(x=16, z=s * 8).at(s * 0.3, 1.06, 0).paint("duskPage").use("glow")
    m.box(1.4, 0.08, 1.0).tilt(x=16).at(0, 0.98, 0).paint("duskPlum")
    m.stands(1.3)


@castle("wing-fern", 2)
def wing_fern(m, v):
    """Fern between the flags."""
    f = Faces()
    for i in range(9 + 3 * v):
        a, r, h = i / (9 + 3 * v) * math.tau + dice(i, v), 0.9 + 0.5 * dice(i, v, 1), 0.5 + 0.5 * dice(i, v, 2)
        u, w = (math.sin(a), math.cos(a)), (math.cos(a) * 0.16, -math.sin(a) * 0.16)
        mid, tip = (u[0] * r * 0.5, h, u[1] * r * 0.5), (u[0] * r, h * 0.55, u[1] * r)
        colour = ("duskLeafTeal", "duskTurfPale", "duskLeafTealLight")[i % 3]
        f.add(colour, [(0, 0, 0), (mid[0] - w[0], mid[1], mid[2] - w[1]), (mid[0] + w[0], mid[1], mid[2] + w[1])], (0, 1, 0))
        f.add(colour, [(mid[0] - w[0], mid[1], mid[2] - w[1]), tip, (mid[0] + w[0], mid[1], mid[2] + w[1])], (0, 1, 0))
    f.put(m, "leaves")
    m.stands(0.8)


@castle("wing-lamp")
def wing_lamp(m, v):
    """An old lamp that nobody lights, and that is lit: violet, as the whisper is."""
    m.lathe([(0.36, 0), (0.3, 0.14), (0.09, 0.26), (0.08, 1.5)], 7).paint("ruinDark")
    m.lathe([(0.2, 1.5), (0.26, 1.96)], 7).paint("nightPetal").use("lamp")
    m.cone(0.36, 0.3, 7).at(0, 1.96, 0).paint("copperGreen")
    m.light(0, 1.9, 0)
    m.stands(0.7)


@castle("wing-window", 2, sits="water")
def wing_window(m, v):
    """A long window with a few panes left, and the evening in them."""
    w, h = 1.3, 4.4
    for s in (-1, 1):
        m.box(0.34, h * (1.0 if s < 0 or v == 0 else 0.7), 0.36).at(s * w, 0, 0.1).paint("ruinTop")
    if v == 0:
        for s in (-1, 1):
            m.loft([[(s * w + p, h, q) for p, q in ((-0.17, -0.08), (0.17, -0.08), (0.17, 0.28), (-0.17, 0.28))], [(p * 0.8, h + 1.4, q) for p, q in ((-0.17, -0.08), (0.17, -0.08), (0.17, 0.28), (-0.17, 0.28))]]).paint("ruinTop")
    m.box(w * 2 + 0.7, 0.26, 0.5).at(0, -0.26, 0.14).paint("ruinStone")
    dark, glass = Faces(), Faces()
    quad(dark, "duskSlateDark", -w, w, 0, h * (1 if v == 0 else 0.7), 0.05)
    for r in range(5 if v == 0 else 3):
        for i in range(3):
            if dice(i, r, v + 41) > 0.42:
                x0 = -w + 0.2 + i * 0.76
                quad(glass, ("paneViolet", "nightPetal", "paneTeal", "paneRose")[int(dice(i, r, v + 42) * 4)], x0, x0 + 0.68, 0.1 + r * 0.86, 0.88 + r * 0.86, 0.1)
    dark.put(m)
    glass.put(m, "window")


# --- The Place Left Out ----------------------------------------------------------------------------------------------------------------------------------------


@castle("leftout-cradle")
def cradle(m, v):
    """What the rod of falling stars lies in: two hands of pale stone, held up to a hole in the roof."""
    m.lathe([(2.0, 0), (2.0, 0.2), (1.6, 0.26), (1.5, 0.5), (0.9, 0.62), (0.7, 1.3)], 12).paint("chalkBlue")
    m.lathe([(1.76, 0.24), (1.76, 0.3), (1.6, 0.3)], 12).paint("duskGilt").use("glow")
    for s in (-1, 1):
        tube(m, [(s * 0.3, 1.1, 0, 0.3), (s * 0.95, 1.7, 0, 0.26), (s * 1.2, 2.1, 0, 0.24)], "chalkWhite", 7)
        for k in range(4):
            tube(m, [(s * (1.1 + 0.05 * k), 2.1, -0.24 + k * 0.16, 0.08), (s * 1.3, 2.4, -0.3 + k * 0.2, 0.06), (s * 1.08, 2.62, -0.26 + k * 0.18, 0.04)], "chalkWhite", 5)
    m.stands(4.0)


@castle("leftout-star", 2)
def fallen(m, v):
    """A star that has come down, in the dent that it made."""
    for i in range(7):
        a = i / 7 * math.tau
        m.rock(0.26 + 0.14 * dice(i, v), 0.2, 1).at(0.8 * math.sin(a), 0.02, 0.8 * math.cos(a)).paint(("duskTrim", "chalkBlue")[i % 2])
    r, n = (0.55, 0.42)[v], 5
    spots = [((r if i % 2 == 0 else r * 0.45) * math.sin(i / 10 * math.tau), (r if i % 2 == 0 else r * 0.45) * math.cos(i / 10 * math.tau)) for i in range(n * 2)]
    with m.group() as g:
        for z in (-0.2, 0.2):
            f = Faces()
            for (xa, ya), (xb, yb) in zip(spots, spots[1:] + spots[:1]):
                f.add("sparkWhite" if xa < xb else "candleFire", [(xa, ya, 0), (xb, yb, 0), (0, 0, z)], (0, 0, z))
            f.put(m, "glow")
    g.tilt(x=-34).turn(20 + 50 * v).at(0, 0.46, 0)
    m.stands(1.5)


@castle("leftout-hole", sits="water")
def hole(m, v):
    """The hole that they come in by."""
    f, g = Faces(), Faces()
    edge = [(1.5 * math.sin(a) * (0.84 + 0.3 * dice(i, 91)), 1.7 + 1.5 * math.cos(a) * (0.84 + 0.3 * dice(i, 91))) for i, a in enumerate(k / 10 * math.tau for k in range(10))]
    for (xa, ya), (xb, yb) in zip(edge, edge[1:] + edge[:1]):
        f.add("nightIceDark", [(xa, ya, 0.12), (xb, yb, 0.12), (0, 1.7, 0.1)], FRONT)
        m.rock(0.3, 0.2, 1).at(xa, ya - 0.1, 0.12).paint("duskTrim")
    for i in range(9):
        x, y, s = (dice(i, 92) - 0.5) * 1.9, 1.7 + (dice(i, 93) - 0.5) * 1.9, 0.05 + 0.09 * dice(i, 94)
        g.add("sparkWhite", [(x - s, y, 0.16), (x, y - s, 0.16), (x + s, y, 0.16), (x, y + s, 0.16)], FRONT)
    f.put(m)
    g.put(m, "glow")


@castle("library-riding-book", sits="water")
def riding_book(m, v):
    """What one rides between the floors: an atlas, open in the middle and 2.6 m across, whose pages lift like wings; lamps at its corners, a ribbon behind."""
    m.box(2.7, 0.08, 2.1).at(0, -0.24, 0).paint("canvasBlue")
    m.box(0.3, 0.12, 2.14).at(0, -0.28, 0).paint("nightViolet")
    for s in (-1, 1):
        for x in (0.4, 1.24):
            for z in (-0.96, 0.96):
                m.box(0.14, 0.1, 0.14).at(s * x, -0.26, z).paint("crownGold")
        # The pages: thick at the back of the book, and a little curled at the edge.
        rows = [(0.02, -0.02), (0.36, 0.02), (0.9, 0.0), (1.26, 0.06)]
        m.loft([[(s * x, -0.17, z), (s * x, y, z)][::1] + [(s * x, y, -z), (s * x, -0.17, -z)] for x, y in rows for z in (0.96,)]).paint("porcelain")
        for i in range(5):
            m.box((0.66, 0.5, 0.72, 0.6, 0.36)[i], 0.012, 0.045).at(s * 0.66, 0.025, -0.66 + i * 0.3).paint("inkIndigo")
        m.loft([[(s * 1.24, 0.05, z), (s * 1.42, 0.22, z), (s * 1.44, 0.24, z), (s * 1.28, 0.02, z)] for z in (-0.7, 0.86)]).paint("porcelain")
        m.box(0.06, 0.5, 0.06).at(s * 1.3, -0.2, -0.98).paint("crownGoldDark")
        m.ball(0.1, 1).at(s * 1.3, 0.3, -0.98).paint("lantern").use("lamp")
    m.loft([[(x, -0.1, 0.9), (x, -0.16, 1.2), (x, -0.5, 1.45), (x, -0.8, 1.4)] for x in (-0.07, 0.07)]).paint("coralRed")
    for i, (x, z) in enumerate(((0.5, 0.82), (-0.86, -0.8))):
        m.cylinder(0.1, 0.012, 7).at(x, 0.02, z).paint("coralRed" if i else "crownGold")


# --- What lights the rooms -------------------------------------------------------------------------------------


@castle("castle-candelabra", 4)
def candelabra(m, v):
    """What stands by the walls: five arms of brass, a net float on iron legs, a reading lamp with a green shade, and a small moon on silver."""
    if v == 0:
        m.lathe([(0.36, 0), (0.3, 0.1), (0.09, 0.2), (0.07, 0.9), (0.12, 1.0), (0.06, 1.1), (0.05, 1.86)], 8).paint("brass")
        for i in range(5):
            a = i / 5 * math.tau
            x, z = (0.5 * math.sin(a), 0.5 * math.cos(a)) if i else (0, 0)
            y = 1.86 if i else 2.06
            if i:
                tube(m, [(0, 1.42, 0, 0.045), (x * 0.7, 1.4, z * 0.7, 0.04), (x, y - 0.06, z, 0.04)], "brass", 5)
            m.lathe([(0.04, y - 0.06), (0.13, y), (0.13, y + 0.03)], 7).at(x, 0, z).paint("duskGilt")
            candle(m, x, y + 0.03, z, 0.26, 0.065)
        m.light(0, 2.3, 0)
    elif v == 1:
        for i in range(3):
            a = i / 3 * math.tau + 0.5
            tube(m, [(0.42 * math.sin(a), 0, 0.42 * math.cos(a), 0.06), (0.06 * math.sin(a), 0.9, 0.06 * math.cos(a), 0.05), (0.2 * math.sin(a), 1.5, 0.2 * math.cos(a), 0.045)], "iron", 5)
        m.ball(0.3, 2).at(0, 1.42, 0).paint("glassPale").use("lamp")
        m.lathe([(0.31, 1.68), (0.32, 1.74)], 9).paint("iron")
        m.light(0, 1.7, 0)
    elif v == 2:
        m.lathe([(0.32, 0), (0.28, 0.08), (0.06, 0.14), (0.05, 1.8)], 8).paint("brass")
        tube(m, [(0, 1.75, 0, 0.045), (0, 2.02, 0.12, 0.045), (0, 2.0, 0.4, 0.045)], "brass", 5)
        m.lathe([(0.36, 1.62), (0.3, 1.8), (0.1, 1.98)], 9).at(0, 0, 0.42).paint("copperGreen")
        m.lathe([(0, 1.6), (0.32, 1.61), (0.33, 1.66)], 9).at(0, 0, 0.42).paint("lantern").use("lamp")
        m.light(0, 1.6, 0.42)
    else:
        m.lathe([(0.34, 0), (0.28, 0.1), (0.07, 0.18), (0.06, 1.7)], 8).paint("duskTrim")
        m.ball(0.27, 2).at(0, 1.96, 0).paint("sunGold").use("lamp")
        n = 14
        for i in range(n):
            a, b = i / n * math.tau, (i + 1) / n * math.tau
            tube(m, [(0.46 * math.cos(a), 1.96 + 0.2 * math.sin(a), 0.42 * math.sin(a), 0.03), (0.46 * math.cos(b), 1.96 + 0.2 * math.sin(b), 0.42 * math.sin(b), 0.03)], "duskGilt", 4)
        m.light(0, 2.1, 0)
    m.stands(0.7)


@castle("castle-sconce", 3, sits="water")
def sconce(m, v):
    """What hangs on the walls: two candles before a plate of brass, a lantern on an arm of iron, and a flask that has not stopped glowing."""
    if v == 0:
        m.loft([[(-0.24, 0, z), (0.24, 0, z), (0.32, 0.5, z), (0, 0.95, z), (-0.32, 0.5, z)] for z in (0.0, 0.08)]).paint("duskGilt")
        for s in (-1, 1):
            tube(m, [(0, 0.24, 0.06, 0.05), (s * 0.24, 0.16, 0.36, 0.045), (s * 0.3, 0.36, 0.42, 0.045)], "brass", 5)
            m.lathe([(0.05, 0.36), (0.14, 0.42), (0.14, 0.45)], 7).at(s * 0.3, 0, 0.42).paint("brass")
            candle(m, s * 0.3, 0.45, 0.42, 0.28, 0.07)
        m.light(0, 0.9, 0.54)
    elif v == 1:
        m.box(0.24, 0.7, 0.1).at(0, 0.3, 0.05).paint("iron")
        tube(m, [(0, 0.9, 0.06, 0.05), (0, 1.12, 0.5, 0.05), (0, 0.98, 0.72, 0.045)], "iron", 5)
        m.lathe([(0.1, 0.3), (0.22, 0.38), (0.22, 0.42)], 6).at(0, 0, 0.72).paint("iron")
        m.lathe([(0.17, 0.42), (0.21, 0.78)], 6).at(0, 0, 0.72).paint(LIT).use("lamp")
        m.cone(0.28, 0.26, 6).at(0, 0.78, 0.72).paint("duskRoof")
        m.light(0, 0.7, 1.0)
    else:
        m.lathe([(0.2, 0), (0.2, 0.05)], 8).tilt(x=90).at(0, 0.5, 0).paint("wetCopper")
        m.lathe([(0.24, 0.44), (0.24, 0.5), (0.2, 0.5)], 8).at(0, 0, 0.34).paint("wetCopper")
        m.box(0.07, 0.07, 0.3).at(0, 0.45, 0.14).paint("wetCopper")
        m.lathe([(0.0, 0.14), (0.24, 0.24), (0.27, 0.42), (0.1, 0.66), (0.09, 0.84)], 8).at(0, 0, 0.34).paint("glassGreen").use("lamp")
        m.lathe([(0.12, 0.82), (0.12, 0.88)], 8).at(0, 0, 0.34).paint("glassPale")
        m.light(0, 0.6, 0.56)


@castle("castle-chandelier", 3, sits="water")
def chandelier(m, v):
    """What hangs over the middle: a wheel of iron, two crowns of brass one over the other, and five globes of milk glass."""
    tiers = (((1.7, 0.0, 12),), ((1.35, 0.0, 10), (0.75, 0.75, 6)), ((1.2, 0.0, 5),))[v]
    metal, gilt = (("iron", "brass"), ("brass", "duskGilt"), ("brass", "duskGilt"))[v]
    for r, y, n in tiers:
        k = 16
        for i in range(k):
            a, b = i / k * math.tau, (i + 1) / k * math.tau
            tube(m, [(r * math.sin(a), y, r * math.cos(a), 0.06), (r * math.sin(b), y, r * math.cos(b), 0.06)], metal, 4)
        for i in range(n):
            a = (i + 0.5) / n * math.tau
            x, z = r * math.sin(a), r * math.cos(a)
            if v == 2:
                m.ball(0.27, 2).at(x, y - 0.62, z).paint("sparkWhite").use("lamp")
                m.cylinder(0.05, 0.3, 5).at(x, y - 0.3, z).paint(gilt)
            else:
                m.lathe([(0.05, -0.04), (0.14, 0.05), (0.14, 0.08)], 6).at(x, y, z).paint(gilt)
                candle(m, x, y + 0.08, z, 0.26, 0.07)
        for i in range(4):
            a = i / 4 * math.tau
            tube(m, [(r * math.sin(a), y, r * math.cos(a), 0.035), (0, y + 1.5, 0, 0.035)], metal, 3)
    top = tiers[-1][1] + 1.5
    m.ball(0.16, 1).at(0, top - 0.1, 0).paint(gilt)
    m.box(0.06, 5.0, 0.06).at(0, top, 0).paint(metal)
    m.light(0, 0.2, 0)


# --- More for the Great Hall and the Schoolroom ----------------------------------------------------------------------


@castle("hall-banner", 3, sits="water")
def long_banner(m, v):
    """A banner as long as a boat, from high on the wall down between two windows."""
    cloth, light = (("duskIndigo", "duskIndigoLight"), ("duskPlum", "duskPlumLight"), ("duskBottle", "duskBottleLight"))[v]
    m.box(2.9, 0.16, 0.16).at(0, 8.4, 0.2).paint("duskGilt")
    for s in (-1, 1):
        m.ball(0.17, 1).at(s * 1.5, 8.4, 0.2).paint("duskGilt")
    f = Faces()
    f.add(cloth, [(-1.25, 1.3, 0.2), (1.25, 1.3, 0.2), (1.25, 8.4, 0.2), (-1.25, 8.4, 0.2)], FRONT)
    f.add(cloth, [(-1.25, 1.3, 0.2), (0, 0, 0.2), (1.25, 1.3, 0.2)], FRONT)
    for s in (-1, 1):
        f.add("duskGilt", [(s * 1.25, 1.3, 0.22), (s * 1.05, 1.3, 0.22), (s * 1.05, 8.4, 0.22), (s * 1.25, 8.4, 0.22)], FRONT)
        f.add("duskGilt", [(s * 1.25, 1.3, 0.22), (0, 0, 0.22), (0, 0.24, 0.22), (s * 1.05, 1.36, 0.22)], FRONT)
    quad(f, light, -1.05, 1.05, 6.9, 7.9, 0.22)
    quad(f, light, -1.05, 1.05, 2.0, 2.3, 0.22)
    # The quill over a half moon, and three small stars.
    f.add("duskGilt", [(-0.85, 4.0, 0.23), (0.0, 3.1, 0.23), (0.85, 4.0, 0.23), (0, 3.6, 0.23)], FRONT)
    f.add("duskPage", [(-0.16, 3.7, 0.24), (0.04, 3.7, 0.24), (0.72, 6.2, 0.24), (0.14, 5.5, 0.24)], FRONT)
    for x, y in ((-0.6, 5.3), (-0.3, 6.1), (-0.75, 6.4)):
        f.add("sunGold", [(x - 0.14, y, 0.24), (x, y - 0.14, 0.24), (x + 0.14, y, 0.24), (x, y + 0.14, 0.24)], FRONT)
    f.put(m)


@castle("hall-candle", 3, sits="joint")
def great_candle(m, v):
    """A floating candle for a hall: as thick as an arm, with wax that has run down and stopped in the air."""
    r, high = ((0.17, 0.8), (0.14, 1.05), (0.2, 0.6))[v]
    m.cylinder(r, high, 7).at(0, -high / 2, 0).paint("candleWax")
    m.lathe([(r * 1.25, high / 2 - 0.12), (r * 1.2, high / 2), (0, high / 2)], 7).paint("candleWax")
    for i in range(3):
        a = i * 2.2 + v
        m.box(0.07, 0.2 + 0.12 * (i % 2), 0.07).at(r * math.sin(a), high / 2 - 0.36 - 0.1 * (i % 2), r * math.cos(a)).paint("ivoryLight")
    m.cone(r * 0.72, 0.42, 6).at(0, high / 2 + 0.02, 0).paint("candleFire").use("flame")


PUPILS = (
    ("canvasBlue", "skinLight", "hairGinger"), ("canvasBlue", "skinDark", "hairDark"), ("canvasBlue", "skinTan", "hairBrown"),
    ("canvasBlue", "skinMid", "hairBlond"), ("duskPlum", "skinLight", "hairGrey"), ("duskBottle", "skinDark", "sparkWhite"),
)


@castle("castle-student", 6, sits="joint")
def student(m, v):
    """Somebody who sits, their seat at y = 0, and looks towards +z: four students in ink blue and two of the academics."""
    gown, skin, hair = PUPILS[v]
    m.lathe([(0.36, -0.06), (0.32, 0.2), (0.26, 0.62), (0.16, 0.74)], 8).paint(gown)
    m.box(0.5, 0.16, 0.5).at(0, -0.02, 0.26).paint(gown)
    m.lathe([(0.24, 0.66), (0.26, 0.72), (0.16, 0.78)], 8).paint("crownGold" if v > 3 else "duskTrim")
    for s in (-1, 1):
        m.box(0.15, 0.4, 0.15).at(s * 0.14, -0.42, 0.44).paint("nightDeep")
        lift = 0.18 if s == (1 if v % 2 else -1) else 0
        tube(m, [(s * 0.3, 0.58, 0, 0.1), (s * 0.34, 0.34 + lift, 0.24, 0.1), (s * 0.16, 0.42 + lift * 1.6, 0.52, 0.08)], gown, 5)
        m.ball(0.085, 1).at(s * 0.15, 0.43 + lift * 1.6, 0.56).paint(skin)
    m.box(0.46, 0.44, 0.42).at(0, 0.78, 0).paint(skin)
    for s in (-1, 1):
        m.box(0.07, 0.1, 0.03).at(s * 0.1, 0.96, 0.205).paint("eye")
    m.box(0.5, 0.14, 0.46).at(0, 1.16, -0.02).paint(hair)
    m.box(0.5, 0.34 if v % 3 else 0.5, 0.12).at(0, 0.86 if v % 3 else 0.7, -0.2).paint(hair)
    if v == 1:
        for s in (-1, 1):
            m.ball(0.15, 1).at(s * 0.26, 1.26, -0.06).paint(hair)
    elif v == 3:
        m.lathe([(0.24, 1.28), (0.25, 1.36), (0, 1.38)], 8).paint("canvasBlue")
        m.box(0.62, 0.04, 0.62).turn(45).at(0, 1.37, 0).paint("canvasBlue")
        m.box(0.03, 0.2, 0.03).at(0.3, 1.18, 0.28).paint("crownGold")
    elif v == 4:
        m.lathe([(0.44, 1.28), (0.42, 1.31), (0.24, 1.32), (0.16, 1.66), (0.03, 1.98)], 9).paint("duskPlumLight")
    elif v == 5:
        m.box(0.4, 0.3, 0.14).at(0, 0.62, 0.2).paint(hair)


@castle("hall-chair")
def kept_chair(m, v):
    """The chair at the end of the long table that is always free. Its back has a name on it. One sits looking towards -z."""
    m.box(0.8, 0.12, 0.8).at(0, 0.5, 0).paint("duskOxblood")
    m.box(0.9, 0.12, 0.9).at(0, 0.4, 0).paint("boxWood")
    for s in (-1, 1):
        for z in (-0.36, 0.36):
            m.box(0.12, 0.42, 0.12).at(s * 0.36, 0, z).paint(OAK_DARK)
        m.box(0.12, 1.2, 0.12).at(s * 0.38, 0.5, 0.4).paint(OAK_DARK)
        m.ball(0.1, 1).at(s * 0.38, 1.74, 0.4).paint("duskGilt")
    m.box(0.7, 0.8, 0.08).at(0, 0.76, 0.4).paint("boxWood")
    for i, long in enumerate((0.44, 0.3)):
        m.box(long, 0.05, 0.03).at(0, 1.28 - i * 0.16, 0.45).paint("duskGilt")
    m.stands(0.9)


@castle("hall-sideboard", 2)
def sideboard(m, v):
    """A long low board by the wall with what comes after the soup: pies, a barrel, a cake with too many floors. Its front is +z."""
    long = 5.4
    m.box(long, 0.9, 0.9).paint(OAK)
    m.box(long + 0.24, 0.12, 1.1).at(0, 0.9, 0).paint(OAK_PALE)
    for i in range(4):
        x = -long / 2 + 0.7 + i * 1.34
        m.box(1.06, 0.62, 0.05).at(x, 0.14, 0.45).paint(OAK_DARK)
        m.ball(0.06, 1).at(x + 0.4, 0.46, 0.5).paint("duskGilt")
    m.box(long - 0.5, 0.03, 0.7).at(0, 1.02, 0).paint("ivoryLight")
    if v == 0:
        for i, (r, y) in enumerate(((0.52, 0), (0.4, 0.3), (0.28, 0.58))):
            m.cylinder(r, 0.28, 10).at(-1.6, 1.05 + y, 0).paint(("porcelain", "coralPink", "porcelain")[i])
        m.ball(0.1, 1).at(-1.6, 1.98, 0).paint("coralRed")
        for i in range(3):
            m.lathe([(0.26, 1.05), (0.34, 1.2), (0.26, 1.3), (0, 1.36)], 9).at(-0.3 + i * 0.85, 0, 0.05).paint(("duskOchreLight", "boxWoodLight", "duskOchre")[i])
        m.lathe([(0.12, 1.05), (0.24, 1.3), (0.1, 1.6), (0.13, 1.7)], 8).at(2.2, 0, 0).paint("duskGilt")
    else:
        with m.group() as keg:
            m.lathe([(0.34, -0.5), (0.44, 0), (0.34, 0.5)], 10).paint("boxWood")
            for y in (-0.34, 0.3):
                m.lathe([(0.42, y), (0.42, y + 0.07)], 10).paint("iron")
        keg.tilt(z=90).at(-1.6, 1.5, 0)
        m.box(0.8, 0.12, 0.6).at(-1.6, 1.03, 0).paint(OAK_DARK)
        for i in range(5):
            m.lathe([(0.1, 1.05), (0.1, 1.28), (0.08, 1.28)], 7).at(-0.6 + i * 0.3, 0, 0.2 - 0.26 * (i % 2)).paint("duskGilt")
        m.lathe([(0.2, 1.05), (0.5, 1.2), (0.46, 1.22)], 10).at(1.6, 0, 0).paint("duskTrim")
        for i in range(7):
            a = i * 2.4
            m.ball(0.15, 1).at(1.6 + 0.24 * math.sin(a) * (i > 0), 1.3 + 0.12 * (i == 0), 0.24 * math.cos(a) * (i > 0)).paint(("duskOxbloodLight", "duskOchreLight", "duskTurfPale")[i % 3])
    m.stands(long + 0.2, 1.1)


@castle("school-chart", 3, sits="water")
def chart(m, v):
    """What hangs on the walls of a schoolroom: a fish with everything named, the moon and what it does, and knots that hold."""
    m.box(2.3, 0.12, 0.12).at(0, 2.9, 0.1).paint(OAK_DARK)
    m.box(2.3, 0.12, 0.12).at(0, 0, 0.1).paint(OAK_DARK)
    f = Faces()
    quad(f, "duskPage", -1.05, 1.05, 0.1, 2.9, 0.1)
    if v == 0:
        f.add("canvasBlue", [(-0.7, 1.5, 0.12), (-0.2, 1.05, 0.12), (0.45, 1.5, 0.12), (-0.2, 1.95, 0.12)], FRONT)
        f.add("canvasBlue", [(0.35, 1.5, 0.12), (0.8, 1.1, 0.12), (0.7, 1.5, 0.12), (0.8, 1.9, 0.12)], FRONT)
        quad(f, "sparkWhite", -0.5, -0.38, 1.54, 1.66, 0.13)
        for i, x in enumerate((-0.5, -0.1, 0.3)):
            quad(f, "coralRed", x, x + 0.03, 2.0 - 0.1 * i, 2.4, 0.13)
            quad(f, "inkIndigo", x - 0.16, x + 0.2, 2.44, 2.5, 0.13)
    elif v == 1:
        for i in range(5):
            x = -0.8 + i * 0.4
            quad(f, "nightDeep", x - 0.15, x + 0.15, 2.1, 2.4, 0.12)
            quad(f, "sunGold", x - 0.12 + 0.05 * i, x + 0.12, 2.13, 2.37, 0.13)
        for i in range(8):
            y = 0.6 + 0.35 * (1 + math.sin(i * 0.9))
            quad(f, ("canvasBlue", "cloudBlue")[i % 2], -0.92 + i * 0.23, -0.72 + i * 0.23, 0.4, y + 0.2, 0.12)
    else:
        for i in range(6):
            x, y = -0.62 + (i % 2) * 1.0, 0.5 + (i // 2) * 0.78
            f.add("coralRed", [(x - 0.2, y, 0.12), (x, y - 0.2, 0.12), (x + 0.2, y, 0.12), (x, y + 0.2, 0.12)], FRONT)
            f.add("duskPage", [(x - 0.11, y, 0.13), (x, y - 0.11, 0.13), (x + 0.11, y, 0.13), (x, y + 0.11, 0.13)], FRONT)
            quad(f, "coralRed", x + 0.12, x + 0.42, y - 0.05, y + 0.04, 0.12)
    for i in range(3):
        quad(f, "duskPageDark", -0.8, 0.5 - 0.2 * i, 0.2 + i * 0.07, 0.24 + i * 0.07, 0.115) if v == 0 else None
    f.put(m)
