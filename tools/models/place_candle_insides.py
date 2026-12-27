"""
The halls of Candlemouth (tasks 5.13 and 5.73.8), which boats sail through: the Drip, the
Stubs, the Runs, the Long Burn and the Comb. The outlines are in
packages/content/src/insides/candleInsides.json, and what stands where in
candleInsides.ts beside it. The cliff outside is in place_candlemouth.py.

Whatever stands in the water has its foot well under it, at -1.4: these halls have no floor.
"""

import math

from bobbers import bobber
from insides import THICK, Room
from kit import grow, model

GROUP = "inside-candle"
FILE = "candleInsides.json"
#: How far under the water everything goes down.
DEEP = -1.4
#: The wax of each hall, from its shade to its light: what ran last is the palest.
WAX = {
    "drip": ("boneOldDark", "boneOld", "lampPaper"),
    "stubs": ("oddDusk", "mothDusk", "glimGill"),
    "runs": ("bronzeDark", "verdigris", "glassPale"),
    "burn": ("foundryBrickDark", "foundryBrick", "blossomLight"),
    "comb": ("crownGoldDark", "crownGold", "crownGoldLight"),
}
STONE = {
    "drip": ("kilnBrick", "bootLeatherDark"),
    "stubs": ("nightIce", "nightIceDark"),
    "runs": ("glassDeep", "steamDark"),
    "burn": ("foundryBrickDark", "wreckTar"),
    "comb": ("crownGoldDark", "wetCopperDark"),
}
#: The lights of the halls behind their arches, in the order they come.
LIGHTS = ("windowLit", "mothDusk", "glassPale", "emberPetal", "sunGold")


def candle(name, variants=1, sits="ground"):
    return model(name, GROUP, variants=variants, sits=sits)


def ring(r, y, sides=8, x=0.0, z=0.0, turn=0.0):
    return [
        (x + r * math.sin(turn + i / sides * math.tau), y, z + r * math.cos(turn + i / sides * math.tau))
        for i in range(sides)
    ]


def run(m, x, z, top, long, wide, colour, sides=5):
    """One run of wax down the side of something: narrow above, and a fat drop at its end."""
    return m.lathe([(wide * 0.3, top), (wide * 0.5, top - long * 0.7), (wide * 0.62, top - long * 0.9), (wide * 0.2, top - long)], sides).at(x, 0, z).paint(colour)


def runs_round(m, r, top, count, colours, longest, off=0.0, wide=0.34):
    for i in range(count):
        a = (i + off) / count * math.tau
        long = longest * (0.45 + 0.55 * ((i * 5 + 2) % 7) / 6)
        run(m, r * math.sin(a), r * math.cos(a), top, long, wide * (0.8 + 0.4 * ((i * 3) % 4) / 3), colours[(i * 2) % len(colours)])


def flame(m, y, size=1.0, x=0.0, z=0.0):
    """A flame in three flat steps, never blurred."""
    m.box(0.05 * size, 0.16 * size, 0.05 * size).at(x, y, z).paint("eye")
    m.lathe([(0.02, 0.1), (0.13, 0.24), (0.09, 0.42), (0.0, 0.7)], 6).scale(size).at(x, y, z).paint("emberGold").use("flame")
    m.lathe([(0.02, 0.12), (0.075, 0.22), (0.0, 0.46)], 6).scale(size * 1.05).at(x, y, z + 0.08 * size).paint("sparkWhite").use("flame")


# --- The halls ------------------------------------------------------------------


def slabs(key):
    """A ledge: great worn flags, with wax run over the seams of them, and a row of drops over its edge."""
    dark, main, pale = WAX[key]
    stone, _ = STONE[key]

    def lay(m, room, outline, y, free):
        if y <= room.y:
            return
        m.land(grow(outline, -0.05), y, y - 0.12).paint(main)
        xs, zs = [p[0] for p in outline], [p[1] for p in outline]
        from insides import within

        step = 1.7
        for i in range(math.ceil((max(xs) - min(xs)) / step)):
            for j in range(math.ceil((max(zs) - min(zs)) / step)):
                x, z = min(xs) + (i + 0.5) * step, min(zs) + (j + 0.5) * step
                if not all(within(outline, x + dx, z + dz) for dx in (-0.8, 0.8) for dz in (-0.8, 0.8)):
                    continue
                if (i * 7 + j * 5) % 6 == 0:
                    continue
                m.box(step - 0.2 - 0.2 * ((i + j) % 2), 0.06, step - 0.24).at(x, y - 0.03, z).paint(stone if (i * 3 + j) % 4 else dark)
        # What has run over the edge.
        count = len(outline)
        for i in range(count):
            (ax, az), (bx, bz) = outline[i], outline[(i + 1) % count]
            if all(_on_shell(room, *p) for p in ((ax, az), (bx, bz), ((ax + bx) / 2, (az + bz) / 2))):
                continue
            long = math.hypot(bx - ax, bz - az)
            for k in range(max(1, int(long / 0.75))):
                t = (k + 0.5) / max(1, int(long / 0.75))
                deep = 0.35 + 0.4 * ((k * 5 + i * 3) % 7) / 6
                run(m, ax + (bx - ax) * t, az + (bz - az) * t, y + 0.02, deep, 0.5, (pale, main, pale)[(k + i) % 3])

    return lay


def _on_shell(room, x, z):
    for edge in room.edges:
        (ax, az), (bx, bz) = edge.a, edge.b
        long = math.hypot(bx - ax, bz - az)
        off = abs((bx - ax) * (z - az) - (bz - az) * (x - ax)) / long
        along = ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / long
        if off < 0.05 and -0.05 < along < long + 0.05:
            return True
    return False


def is_end(edge):
    """The far wall of a way out: what a boat goes into is dark."""
    return (abs(edge.x) > 20 or abs(edge.z) > 16.5) and edge.long > 4.5


def wax_wall(key):
    """Rock below, with wax hung over it in long runs, as thick as a person."""
    dark, main, pale = WAX[key]
    stone, deep = STONE[key]

    def face(m, long, high, edge):
        wide = long + THICK * 0.8
        m.box(wide, high + 1.9, THICK).at(0, -1.9, -THICK / 2).paint(deep)
        if is_end(edge):
            m.box(long, high + 1.7, 0.04).at(0, -1.7, 0.02).paint("voidBlack")
            return
        m.box(wide, high * 0.94, 0.08).at(0, 0.1, 0.04).paint(stone)
        m.box(wide, 0.5, 0.34).at(0, high - 0.5, 0.1).paint(main)
        m.box(wide, 0.16, THICK + 0.4).at(0, high, -0.06).paint(pale)
        count = max(1, round(long / 1.05))
        for i in range(count):
            x = -long / 2 + long * (i + 0.5) / count
            n = (i * 5 + int(abs(edge.x) + abs(edge.z))) % 7
            down = high * (0.3 + 0.62 * n / 6)
            r = 0.3 + 0.12 * (n % 3)
            m.lathe([(r * 0.8, high - 0.2), (r, high - down * 0.6), (r * 1.15, high - down * 0.92), (r * 0.4, high - down - 0.1)], 6).scale(1, 1, 0.7).at(x, 0, 0.14).paint((main, dark, main, pale)[(i + n) % 4])
            if n in (2, 5):
                # A ledge that wax made for itself, with a stump on it.
                y = 0.9 + 0.5 * (n % 4)
                m.lathe([(0.1, y - 0.4), (0.5, y - 0.06), (0.5, y)], 7).at(x + 0.3, 0, 0.3).paint(pale)
                m.cylinder(0.13, 0.4, 6, top=0.11).at(x + 0.3, y, 0.36).paint(main)
                flame(m, y + 0.4, 0.6, x + 0.3, 0.36)
        # At the foot of it the wax has set round the rock, at the height of the water.
        m.box(long, 0.34, 0.3).at(0, -0.72, 0.1).paint(dark)

    return face


def comb_wall(m, long, high, edge):
    """Cells, six-sided, one over another: filled ones pale, warm ones lit, and those that are not begun, dark."""
    wide = long + THICK * 0.8
    m.box(wide, high + 1.9, THICK).at(0, -1.9, -THICK / 2).paint("wetCopperDark")
    if is_end(edge):
        m.box(long, high + 1.7, 0.04).at(0, -1.7, 0.02).paint("voidBlack")
        return
    m.box(wide, 0.2, THICK + 0.3).at(0, high, -0.06).paint("crownGoldLight")
    r = 0.72
    across, up = r * math.sqrt(3), r * 1.5
    rows = int((high - 0.1) / up)
    columns = max(1, int(long / across))
    for j in range(rows):
        for i in range(columns + (j % 2 == 0) - 1 + 1):
            x = (i - (columns - (j % 2)) / 2 + 0.5 * (1 - j % 2) + 0.0) * across
            if abs(x) > long / 2 - r * 0.8:
                continue
            y = 0.75 + j * up
            n = (i * 5 + j * 3 + int(abs(edge.x))) % 9
            with m.group() as cell:
                m.lathe([(r * 0.98, 0), (r * 0.98, 0.16), (r * 0.76, 0.16)], 6).paint("crownGold" if n % 2 else "crownGoldPale")
                inner = ("wetCopperDark", "sunGold", "crownGoldLight", "crownGoldLight", "sunGold", "wetCopper", "crownGoldLight", "emberGold", "crownGoldLight")[n]
                lid = m.lathe([(r * 0.74, 0.1), (r * 0.74, 0.2 if n not in (0, 5) else 0.17), (0, 0.24 if n not in (0, 5) else 0.17)], 6).paint(inner)
                if n in (1, 7):
                    lid.use("flame")
            cell.tilt(x=90).at(x, y, 0)
    m.box(long, 0.34, 0.3).at(0, -0.72, 0.1).paint("crownGoldDark")


ROOMS = {key: Room(FILE, "candle-" + key, GROUP) for key in WAX}
for _key, _room in ROOMS.items():
    _room.floor(slabs(_key), stub=WAX[_key][0], under=STONE[_key][1], rim=STONE[_key][1], deep=1.6, foot=DEEP)
    _room.walls(comb_wall if _key == "comb" else wax_wall(_key))


# --- What boats go through and round ----------------------------------------------


@candle("candle-arch", variants=5, sits="water")
def candle_arch(m, v):
    """The arch over a way out, of wax that ran down two sides and met. Its lamp is the light of the hall behind it."""
    key = tuple(WAX)[v]
    dark, main, pale = WAX[key]
    if key == "burn":
        main = "coralRed"
    for side in (-1, 1):
        x = side * 2.95
        m.loft([ring(0.62, DEEP, 7, x), ring(0.46, 0.5, 7, x), ring(0.38, 2.4, 7, x), ring(0.5, 3.6, 7, x)]).paint(main)
        for i in range(4):
            run(m, x + side * 0.1 + 0.3 * math.sin(i * 1.7), 0.32 * math.cos(i * 1.7), 3.5, 1.2 + 0.5 * (i % 3), 0.3, pale if i % 2 else dark)
    spine = [(-3.2, 3.5), (-2.4, 4.15), (-1.2, 4.5), (0, 4.6), (1.2, 4.5), (2.4, 4.15), (3.2, 3.5)]
    m.loft([[(x, y, -0.3), (x, y, 0.3), (x, y + 0.6, 0.26), (x, y + 0.6, -0.26)] for x, y in spine]).paint(main)
    for i in range(9):
        x = -2.2 + i * 0.55
        run(m, x, 0.3 if i % 2 else -0.28, 4.62 - abs(x) * 0.18, 0.5 + 0.35 * ((i * 3) % 4) / 3, 0.26, pale)
    # What says from afar which hall is next.
    m.lathe([(0.05, 3.55), (0.34, 3.75), (0.34, 4.0), (0.05, 4.2)], 6).at(0, 0, 0.42).paint(LIGHTS[v]).use("flame")
    m.light(0, 3.4, 0.5)
    m.stands()


@candle("wax-pillar", variants=3, sits="water")
def wax_pillar(m, v):
    """A pillar that dripped from above until it met itself. The paler, the later."""
    pale = ("lampPaper", "ivoryLight", "emberWhite")[v]
    main = ("boneOld", "ivoryDark", "woodPale")[v]
    dark = ("boneOldShade", "ivoryShade", "crate")[v]
    high = (3.3, 2.7, 3.6)[v]
    m.lathe([(1.25, DEEP), (1.15, 0.05), (0.9, 0.5), (0.66, high * 0.55), (0.72, high * 0.86), (0.5, high)], 9).paint(main)
    m.lathe([(1.32, -0.12), (1.38, 0.06), (1.0, 0.2)], 9).paint(pale)
    runs_round(m, 0.68, high * 0.92, 9, (pale, main, dark), high * 0.66, 0.3 * v)
    runs_round(m, 0.9, high * 0.42, 7, (dark, pale), high * 0.3, 0.5)
    # Stumps on its shoulders.
    for i in range(3):
        a = i * 2.2 + v
        x, z, y = 0.34 * math.sin(a), 0.34 * math.cos(a), high - 0.14
        m.cylinder(0.14, 0.34 + 0.14 * i, 6, top=0.12).at(x, y, z).paint(pale)
        if i == v:
            flame(m, y + 0.34 + 0.14 * i, 0.9, x, z)
            m.light(x, y + 0.9, z)
    m.stands(1.9, 1.9)


@candle("wax-stub", variants=3, sits="water")
def wax_stub(m, v):
    """One of the six stubs: as thick as a barrel, burnt low, its wick standing up black. The flame is the page's own."""
    lean = (0.0, 0.08, -0.08)[v]
    m.lathe([(1.0, DEEP), (0.94, 0.0), (0.76, 0.24), (0.68, 1.1)], 9).paint("mothDusk")
    m.loft([ring(0.7, 1.05, 9), ring(0.82, 1.3 + lean, 9), ring(0.74, 1.5, 9), ring(0.5, 1.44, 9), ring(0.1, 1.36, 9)]).paint("glimGill")
    m.cylinder(0.46, 0.06, 9).at(0, 1.38, 0).paint("glimStem")
    m.lathe([(1.02, -0.1), (1.08, 0.06), (0.8, 0.18)], 9).paint("glimGill")
    runs_round(m, 0.72, 1.4, 8, ("glimGill", "glimStem", "mothDusk"), 1.15, 0.4 * v, 0.32)
    m.box(0.09, 0.34, 0.09).tilt(z=(6, -9, 4)[v]).at(0, 1.4, 0).paint("eye")
    m.stands(1.5, 1.5)


@candle("wick-flame", sits="free")
def wick_flame(m, v):
    """What burns on a stub, its foot at nought."""
    flame(m, 0.16, 1.9)
    m.light(0, 0.9, 0)


@candle("great-candle", sits="water")
def great_candle(m, v):
    """The great candle: three times round with one's arms out is not enough. Marks in it say how far it has come down."""
    m.lathe([(3.1, DEEP), (3.0, 0.0), (2.5, 0.5), (2.2, 1.2), (2.05, 3.4)], 14).paint("canvas")
    m.loft([ring(2.1, 3.3, 14), ring(2.32, 3.7, 14), ring(2.2, 4.0, 14), ring(1.6, 3.86, 14), ring(0.3, 3.6, 14)]).paint("ivoryLight")
    m.cylinder(1.5, 0.08, 14).at(0, 3.7, 0).paint("lampPaper").use("flame")
    m.lathe([(3.06, -0.1), (3.16, 0.06), (2.7, 0.26)], 14).paint("ivoryLight")
    runs_round(m, 2.12, 3.8, 17, ("ivoryLight", "canvas", "blossomLight"), 3.0, 0.2, 0.62)
    m.cylinder(0.16, 0.7, 7, top=0.1).tilt(z=8).at(0, 3.7, 0).paint("eye")
    m.lathe([(0.1, 4.3), (0.62, 4.9), (0.48, 5.6), (0.0, 6.7)], 9).paint("emberPetal").use("flame")
    m.lathe([(0.08, 4.36), (0.44, 4.86), (0.3, 5.4), (0.0, 6.1)], 9).at(0, 0, 0.26).paint("emberGold").use("flame")
    m.lathe([(0.06, 4.42), (0.24, 4.8), (0.0, 5.5)], 9).at(0, 0, 0.52).paint("sparkWhite").use("flame")
    # The brother's marks, one for each year, on the side he sits.
    for i in range(6):
        m.box(0.06, 0.05, 0.5).turn(12).at(-2.24 + 0.02 * i, 1.4 + i * 0.3, 0.5).paint("coralRed")
    m.light(0, 5.2, 0)
    m.stands(4.6, 4.6)


# --- What stands on the ledges --------------------------------------------------------


GLASS = (("windowLit", "lampPaper"), ("paneBlue", "lampSky"), ("steamBright", "steamVein"), ("canvasRed", "blossom"))


def mark(m, v, y, z, size=1.0):
    """The mark in a glass: a ring, a drop, a leaf or a star. One tells them apart by it without any colour."""
    pale = GLASS[v][1]
    if v == 0:
        for i in range(6):
            a = i / 6 * math.tau
            m.box(0.06 * size, 0.06 * size, 0.03).at(0.085 * size * math.sin(a), y + 0.085 * size * math.cos(a), z).paint(pale).use("flame")
    elif v == 1:
        for dy, wide in ((-0.08, 0.1), (-0.03, 0.17), (0.03, 0.12), (0.09, 0.05)):
            m.box(wide * size, 0.06 * size, 0.03).at(0, y + dy * size, z).paint(pale).use("flame")
    elif v == 2:
        for i in range(5):
            m.box((0.05, 0.11, 0.13, 0.1, 0.05)[i] * size, 0.05 * size, 0.03).at((-0.06, -0.03, 0.0, 0.03, 0.06)[i] * size, y + (i - 2) * 0.05 * size, z).paint(pale).use("flame")
    else:
        m.box(0.22 * size, 0.06 * size, 0.03).at(0, y, z).paint(pale).use("flame")
        m.box(0.06 * size, 0.22 * size, 0.03).at(0, y - 0.08 * size, z).paint(pale).use("flame")
        m.box(0.13 * size, 0.13 * size, 0.03).at(0, y - 0.035 * size, z).paint(pale).use("flame")


@candle("candle-glass", variants=4, sits="free")
def candle_glass(m, v):
    """A lamp of the chandler's, as it hangs from a boat: its ring at nought, and its mark in the glass on every side."""
    colour, pale = GLASS[v]
    m.box(0.04, 0.12, 0.04).at(0, -0.12, 0).paint("brass")
    m.lathe([(0.24, -0.24), (0.16, -0.16), (0.05, -0.1)], 8).paint("brass")
    m.lathe([(0.16, -0.72), (0.24, -0.6), (0.24, -0.36), (0.18, -0.24)], 8).paint(colour).use("flame")
    m.lathe([(0.08, -0.82), (0.2, -0.78), (0.2, -0.72)], 8).paint("brass")
    for i in range(4):
        with m.group() as side:
            mark(m, v, -0.48, 0.235, 1.15)
        side.turn(i * 90)
    m.light(0, -0.5, 0)


@candle("candle-shelf")
def candle_shelf(m, v):
    """The shelf of lamps, painted blue. Its four glasses stand in a row, and each has its mark on a board below."""
    m.box(3.4, 2.3, 0.3).at(0, 0, -0.35).paint("roofBlue")
    for y in (0.1, 0.95, 1.8):
        m.box(3.4, 0.1, 0.8).at(0, y, -0.1).paint("canvasBlue")
    for x in (-1.7, 1.7):
        m.box(0.14, 2.5, 0.84).at(x, 0, -0.1).paint("paintBlue")
    m.box(3.7, 0.16, 0.96).at(0, 2.42, -0.1).paint("lampSky")
    for v2 in range(4):
        x = -1.2 + v2 * 0.8
        colour, pale = GLASS[v2]
        m.cylinder(0.19, 0.08, 8).at(x, 1.05, 0.02).paint("brass")
        m.lathe([(0.17, 1.13), (0.25, 1.25), (0.23, 1.5), (0.14, 1.58)], 8).at(x, 0, 0.02).paint(colour).use("flame")
        with m.group() as sign:
            mark(m, v2, 1.36, 0.27, 1.2)
        sign.at(x, 0, 0.0)
        m.box(0.5, 0.42, 0.05).at(x, 0.42, 0.28).paint("paintWhite")
        with m.group() as small:
            m.box(0.3, 0.3, 0.03).at(0, 0.48, 0.3).paint(colour)
            mark(m, v2, 0.62, 0.33, 1.1)
        small.at(x, 0, 0)
    # Dips by the dozen, on the top.
    for i in range(11):
        m.cylinder(0.06, 0.3 + 0.08 * (i % 3), 6).at(-1.45 + i * 0.29, 1.9, 0.02).paint(("lampPaper", "ivoryLight", "blossom")[i % 3])
    m.light(0, 1.6, 0.36)
    m.stands(3.5, 0.9, z=-0.1)


@candle("candle-desk")
def candle_desk(m, v):
    """Petronel's counter: a scale, a scraper as long as an arm, and what the walls gave her this morning."""
    m.box(2.2, 0.84, 0.7).paint("plankDark")
    m.box(2.0, 0.6, 0.05).at(0, 0.12, 0.36).paint("canvasBlue")
    m.box(2.4, 0.1, 0.9).at(0, 0.84, 0).paint("woodPale")
    m.lathe([(0.34, 0), (0.3, 0.16), (0.12, 0.3)], 7).at(-0.72, 0.94, 0).paint("boneOld")
    m.lathe([(0.22, 0), (0.16, 0.14), (0.04, 0.2)], 7).at(-0.4, 0.94, 0.16).paint("lampPaper")
    m.box(0.05, 0.44, 0.05).at(0.3, 0.94, -0.1).paint("brass")
    m.box(0.62, 0.05, 0.05).tilt(z=8).at(0.3, 1.36, -0.1).paint("brass")
    for x, y in ((0.03, 1.12), (0.57, 1.04)):
        m.cylinder(0.14, 0.05, 8).at(x, y, -0.1).paint("brass")
    m.box(0.08, 0.05, 0.6).turn(60).at(0.8, 0.94, 0.12).paint("plank")
    m.box(0.22, 0.04, 0.16).turn(60).at(1.05, 0.95, 0.27).paint("iron")
    m.stands(2.3, 0.85)


@candle("candle-mat")
def candle_mat(m, v):
    """Before each small way a square of rush, stiff with wax."""
    m.box(1.3, 0.04, 0.8).paint("rope")
    for x in (-0.42, 0, 0.42):
        m.box(0.2, 0.02, 0.66).at(x, 0.04, 0).paint("boneOld")
    m.stands()


@candle("wax-lump", variants=2)
def wax_lump(m, v):
    """Wax that nobody has scraped up yet, with a stump or two in it."""
    m.lathe([(0.62, 0), (0.58, 0.16), (0.34, 0.3), (0.1, 0.34)], 8).paint("boneOld")
    m.lathe([(0.4, 0), (0.36, 0.2), (0.14, 0.3)], 7).at(0.4, 0, 0.2).paint("lampPaper")
    for i, (x, z, high) in enumerate(((0, 0, 0.7), (-0.28, 0.1, 0.5), (0.36, 0.18, 0.55))[: 3 - v]):
        m.cylinder(0.12, high, 6, top=0.1).at(x, 0.05, z).paint("ivoryLight" if i else "emberWhite")
    flame(m, 0.75, 0.8)
    m.light(0, 1.2, 0)
    m.stands(1.0, 1.0)


@candle("candle-ring")
def candle_ring(m, v):
    """A ring in the edge of the ledge, for a boat."""
    m.box(0.3, 0.12, 0.3).paint("iron")
    m.cylinder(0.08, 0.36, 7, top=0.13).at(0, 0.1, 0).paint("iron")
    m.lathe([(0.2, 0.2), (0.24, 0.26), (0.2, 0.32)], 9).paint("rope")
    m.stands()


@candle("snuffer-stool")
def snuffer_stool(m, v):
    """Where one sits who has all the time there is. A snuffer on a long stick leans on it."""
    m.cylinder(0.32, 0.1, 9).at(0, 0.42, 0).paint("plank")
    for i in range(3):
        a = i / 3 * math.tau
        m.box(0.09, 0.44, 0.09).at(0.2 * math.sin(a), 0, 0.2 * math.cos(a)).paint("plankDark")
    m.cylinder(0.28, 0.07, 9).at(0, 0.52, 0).paint("clothPurple")
    with m.group() as snuffer:
        m.box(0.05, 1.9, 0.05).paint("woodPale")
        m.cone(0.13, 0.24, 7).at(0, 1.86, 0).paint("brass")
    snuffer.tilt(z=-14).at(0.42, 0, -0.12)
    m.stands(0.7, 0.7)


@candle("seal-wall")
def seal_wall(m, v):
    """The wall of seals: a slab of soft red wax in a frame of old. The page presses the newest seals into it."""
    m.box(3.3, 2.5, 0.36).at(0, 0, -0.1).paint("coralRed")
    m.box(2.9, 1.9, 0.08).at(0, 0.36, 0.1).paint("canvasRed")
    for i in range(8):
        x = -1.5 + i * 0.43
        run(m, x, 0.12, 2.6, 0.4 + 0.5 * ((i * 3) % 5) / 4, 0.36, ("blossom", "coralRed", "blossomLight")[i % 3])
    m.box(3.5, 0.24, 0.5).at(0, 2.4, -0.06).paint("blossomLight")
    # Old ones, run over until nobody can read them.
    for i in range(7):
        x, y = -1.2 + (i % 4) * 0.8 + 0.2 * (i // 4), 0.5 + (i // 4) * 0.25
        m.cylinder(0.17, 0.05, 8).tilt(x=90).at(x, y, 0.13).paint("foundryBrick")
    m.box(3.3, 0.16, 0.7).at(0, 0, 0.1).paint("foundryBrick")
    m.stands(3.3, 0.6)


@candle("wax-seal", sits="free")
def wax_seal(m, v):
    """A fresh seal, as big as a hand, looking to +z: an anchor in a round of wax."""
    m.cylinder(0.24, 0.07, 9).tilt(x=90).paint("parasolRed")
    m.cylinder(0.18, 0.09, 9).tilt(x=90).paint("coralPink")
    m.box(0.045, 0.22, 0.03).at(0, -0.11, 0.095).paint("parasolDark")
    m.box(0.16, 0.04, 0.03).at(0, 0.04, 0.095).paint("parasolDark")
    m.box(0.2, 0.045, 0.03).at(0, -0.11, 0.095).paint("parasolDark")


@candle("wax-plug", sits="water")
def wax_plug(m, v):
    """The wall of wax in the last way out, looking to +z, with a warm light in the thinnest of it."""
    m.box(5.2, 5.4, 0.7).at(0, DEEP, 0).paint("crownGoldPale")
    for i in range(8):
        x = -2.4 + i * 0.68
        run(m, x, 0.4, 4.1, 1.6 + 2.2 * ((i * 3) % 5) / 4, 0.62, ("crownGoldLight", "emberWhite", "crownGold")[i % 3])
    for x, y, r in ((0.2, 1.3, 0.7), (-1.1, 1.0, 0.4), (1.3, 1.9, 0.36)):
        m.cylinder(r, 0.1, 6).tilt(x=90).at(x, y, 0.36).paint("sunGold").use("flame")
        m.cylinder(r * 0.6, 0.14, 6).tilt(x=90).at(x, y, 0.36).paint("oddGold").use("flame")
    m.light(0, 1.4, 0.7)
    m.stands()


# --- The Runs that sound ------------------------------------------------------------


@candle("wax-run-base")
def wax_run_base(m, v):
    """What a run of wax has made under itself."""
    m.lathe([(0.52, 0), (0.46, 0.14), (0.2, 0.26)], 8).paint("verdigris")
    m.lathe([(0.3, 0.1), (0.26, 0.24), (0.08, 0.34)], 7).paint("glassPale")
    m.stands()


@candle("wax-run", variants=4)
def wax_run(m, v):
    """One of the four that sound: thin, fat, crooked or new. Hung from an iron arm, so that it can swing."""
    m.box(0.08, 2.5, 0.08).at(0, 0, -0.42).paint("iron")
    m.box(0.08, 0.08, 0.5).at(0, 2.44, -0.2).paint("iron")
    if v == 2:
        m.loft([ring(0.06, 2.4, 6), ring(0.12, 1.9, 6, 0.14), ring(0.13, 1.4, 6, -0.1), ring(0.16, 0.95, 6, 0.12), ring(0.05, 0.62, 6, 0.06)]).paint("glassPale")
    else:
        wide = (0.11, 0.28, 0, 0.18)[v]
        long = (1.95, 1.5, 0, 1.0)[v]
        m.lathe([(wide * 0.5, 2.44), (wide * 0.8, 2.44 - long * 0.6), (wide, 2.44 - long * 0.9), (wide * 0.3, 2.44 - long)], 7).paint(("glassWhite", "verdigris", "", "blossom")[v])
    m.stands(0.4, 0.4)


# --- The Comb -------------------------------------------------------------------------


@candle("comb-cell", variants=2, sits="water")
def comb_cell(m, v):
    """A cell that lies open in the water: 0 waits, 1 is warm. Boats go over it."""
    m.lathe([(1.5, -0.06), (1.5, 0.12), (1.24, 0.12), (1.24, 0.02)], 6).paint("crownGoldLight" if v else "crownGoldDark")
    if v:
        m.lathe([(1.12, 0.03), (1.12, 0.07), (0.9, 0.07), (0.9, 0.03)], 6).paint("sunGold").use("flame")
        m.lathe([(0.6, 0.03), (0.6, 0.06), (0.44, 0.06), (0.44, 0.03)], 6).paint("oddGold").use("flame")
        m.light(0, 0.1, 0)
    m.stands()


@candle("comb-press")
def comb_press(m, v):
    """Something stands here that stamps six-sided holes. Nobody has seen it move; it is never where it was."""
    m.lathe([(0.8, 0), (0.8, 0.3), (0.62, 0.36)], 6).paint("crownGoldDark")
    m.lathe([(0.5, 0.36), (0.44, 1.1), (0.56, 1.2)], 6).paint("crownGold")
    m.lathe([(0.7, 1.2), (0.7, 1.42), (0.2, 1.6)], 6).paint("crownGoldLight")
    m.lathe([(0.34, 1.24), (0.34, 1.5), (0, 1.56)], 6).at(0, 0, 0.2).paint("sunGold").use("flame")
    for x in (-0.9, 0.9):
        m.box(0.12, 1.7, 0.12).at(x, 0, -0.1).paint("wetCopper")
    m.box(2.0, 0.14, 0.18).at(0, 1.7, -0.1).paint("wetCopper")
    m.light(0, 1.7, 0.4)
    m.stands(1.9, 1.3)


@candle("comb-stack", variants=2)
def comb_stack(m, v):
    """Cells that are done and wait to be put up. In one stack, one of them has not six sides, but a hat."""
    for i, (x, y, z) in enumerate(((-0.5, 0, 0), (0.5, 0, 0.1), (0, 0.5, 0.04))):
        with m.group() as cell:
            m.lathe([(0.54, 0), (0.54, 0.5), (0.4, 0.5), (0.4, 0.1), (0, 0.1)], 6).paint(("crownGold", "crownGoldLight", "sunGold")[i])
        cell.tilt(x=90).at(x, y + 0.5, z - 0.2)
    if v:
        with m.group() as own:
            m.box(0.62, 0.8, 0.3).paint("emberWhite")
            m.box(0.4, 0.62, 0.06).at(0, 0.06, 0.16).paint("wetCopperDark")
            m.box(0.5, 0.36, 0.3).at(0, 0.8, 0).paint("emberWhite")
            m.box(0.3, 0.24, 0.06).at(0, 0.84, 0.16).paint("wetCopperDark")
            m.box(0.8, 0.08, 0.36).at(0, 1.14, 0).paint("sunGold")
            m.box(0.44, 0.22, 0.3).at(0, 1.2, 0).paint("sunGold")
        own.tilt(x=-8).at(-0.2, 0, 0.7)
    m.stands(1.8, 1.1)


@bobber("warm-cell")
def warm_cell(m, v):
    """One cell, whole, its lid still warm."""
    m.lathe([(0.13, -0.12), (0.19, -0.04), (0.19, 0.12)], 6).paint("crownGold")
    m.lathe([(0.2, 0.1), (0.2, 0.16), (0.14, 0.16)], 6).paint("crownGoldLight")
    m.lathe([(0.14, 0.13), (0.13, 0.2), (0, 0.25)], 6).paint("oddGold").use("glow")
    m.box(0.03, 0.12, 0.03).at(0, 0.24, 0).paint("eye")
