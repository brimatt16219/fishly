"""
Undersold (tasks 5.72.1 and 5.105): the night market below the harbour of
Lanternquay. Two rows of stalls whose counters are old boats turned over, a
great thing over each to say what it sells, the stair between them, and the
pool that everybody throws a coin in. Out of doors: the boat over the way down,
and the chalk that the word of the night is written in.

Outlines are in packages/content/src/insides/undersoldInsides.json, and what
stands where in undersoldInsides.ts beside it. Its people and what they sell
are in undersold_folk.py.
"""

import json
import math
import os

from insides import DATA, Room, THICK, boards, model, tiles

GROUP = "inside-undersold"
FILE = "undersoldInsides.json"


def here(name, variants=1, sits="ground"):
    return model(name, GROUP, variants=variants, sits=sits)


def outside(name, variants=1, sits="ground"):
    return model(name, "props", variants=variants, sits=sits)


def paper_lamp(m, x, y, z, paint="lampPaper", size=1.0, lit=True):
    """A round paper lamp hung by its top from the spot given."""
    m.box(0.03, 0.12 * size, 0.03).at(x, y - 0.12 * size, z).paint("bogWood")
    m.lathe([(0.07 * size, -0.42 * size), (0.17 * size, -0.34 * size), (0.19 * size, -0.24 * size), (0.07 * size, -0.12 * size)], 7).at(x, y, z).paint(paint).use("flame")
    if lit:
        m.light(x, y - 0.26 * size, z)


# --- The shells ----------------------------------------------------------------------


def old_planks(main, dark, cap, rib):
    """Ships' timber, bent over one's head: broad strakes, and a rib every few metres."""

    def face(m, long, high, edge):
        wide = long + THICK * 0.8
        m.box(wide, high, THICK).at(0, 0, -THICK / 2).paint(dark)
        rows = max(1, round(high / 0.62))
        each = high / rows
        for j in range(rows):
            tone = main[(j * 2 + edge.way) % len(main)]
            cut = long * (0.3 + 0.13 * ((j * 3 + edge.way) % 4))
            m.box(cut - 0.05, each - 0.07, 0.06).at(-long / 2 + cut / 2, j * each + 0.035, 0.03).paint(tone)
            m.box(long - cut - 0.05, each - 0.07, 0.06).at(long / 2 - (long - cut) / 2, j * each + 0.035, 0.03).paint(main[(j * 2 + edge.way + 1) % len(main)])
        count = max(1, round(long / 3.4))
        for i in range(count + 1):
            x = -long / 2 + long * i / count
            m.box(0.26, high, 0.2).at(max(-long / 2 + 0.13, min(long / 2 - 0.13, x)), 0, 0.1).paint(rib)
        m.box(wide, 0.14, THICK + 0.1).at(0, high, -THICK / 2).paint(cap)

    return face


upper = Room(FILE, "undersold-upper", GROUP)
upper.floor(boards(("fenRoot", "bogWood", "fenRoot", "bogWood", "coralDark", "fenRoot", "bogWood"), wide=0.52), stub="coralLavender", under="belowRock")
upper.walls(old_planks(("bogWood", "fenRoot", "coralDark"), "voidBlack", "coralLavender", "fenRootTop"))


def quay_stone(m, long, high, edge):
    """The foot of the harbour wall from behind: great dark blue blocks, with a coin pushed into a joint here and there."""
    wide = long + THICK * 0.8
    m.box(wide, high, THICK).at(0, 0, -THICK / 2).paint("belowRock")
    rows, count = 6, max(1, round(long / 1.9))
    each, tall = long / count, high / 6
    for j in range(rows):
        for i in range(count):
            tone = ("serpentDeep", "clothNavy", "inkIndigo", "serpentDeep")[(i * 5 + j * 3 + edge.way) % 4]
            shift = each * 0.24 * (1 if j % 2 else -1)
            x = max(-long / 2 + each * 0.37, min(long / 2 - each * 0.37, -long / 2 + (i + 0.5) * each + shift))
            m.box(each * 0.72, tall - 0.09, 0.07).at(x, j * tall + 0.045, 0.035).paint(tone)
            if (i * 7 + j * 5 + edge.way) % 6 == 0 and j < 4:
                m.cylinder(0.09, 0.05, 8).tilt(x=90).at(x + each * 0.38, j * tall + 0.2, 0.06).paint("sunGold")
    m.box(wide, 0.14, THICK + 0.1).at(0, high, -THICK / 2).paint("ghostWall")


lower = Room(FILE, "undersold-lower", GROUP)
lower.floor(tiles(("clothNavy", "inkIndigo", "serpentDeep", "clothNavy"), 1.15), stub="ghostWall", under="belowRock", rim="sunGold")
lower.walls(quay_stone)


# --- What stands in both ------------------------------------------------------------


@here("market-mat")
def market_mat(m, v):
    m.box(1.6, 0.02, 0.5).at(0, 0, 0.34).paint("lampPaper")
    m.box(1.35, 0.05, 0.7).paint("coralDark")
    for x in (-0.5, 0, 0.5):
        m.box(0.14, 0.055, 0.7).at(x, 0, 0).paint("clothMustard")


@here("market-ladder", sits="wall")
def market_ladder(m, v):
    """Up to the boat, with a little of the sky's light round the edge of the way out."""
    for x in (-0.36, 0.36):
        m.box(0.09, 4.5, 0.09).at(x, 0, 0.24).paint("woodPale")
    for i in range(11):
        m.box(0.72, 0.07, 0.07).at(0, 0.3 + i * 0.4, 0.26).paint("crate")
    m.box(1.5, 0.12, 0.8).at(0, 4.42, 0.45).paint("voidBlack")
    m.box(1.7, 0.08, 0.12).at(0, 4.42, 0.86).paint("moonWhite").use("lamp")
    m.box(0.5, 0.5, 0.05).at(0.86, 1.5, 0.1).paint("lampPaper")
    m.box(0.36, 0.05, 0.02).at(0.86, 1.82, 0.14).paint("eye")
    m.box(0.28, 0.05, 0.02).at(0.82, 1.7, 0.14).paint("eye")


@here("market-arch", sits="wall")
def market_arch(m, v):
    """The mouth of the stair, hung with a curtain that somebody has tied back, and lit from behind."""
    m.box(1.9, 2.5, 0.06).at(0, 0, 0.05).paint("voidBlack")
    m.box(1.3, 1.9, 0.05).at(0, 0, 0.08).paint("coralDark")
    m.box(0.8, 1.2, 0.05).at(0, 0, 0.1).paint("lampRose").use("lamp")
    for x in (-1.0, 1.0):
        m.box(0.24, 2.7, 0.3).at(x, 0, 0.12).paint("fenRootTop")
    m.box(2.5, 0.28, 0.36).at(0, 2.6, 0.14).paint("fenRootTop")
    for side in (-1, 1):
        m.loft([[(side * 0.9, 2.55, 0.16), (side * 0.12, 2.55, 0.16), (side * 0.12, 2.55, 0.26), (side * 0.9, 2.55, 0.26)],
                [(side * 0.92, 1.0, 0.16), (side * 0.66, 1.0, 0.16), (side * 0.66, 1.0, 0.26), (side * 0.92, 1.0, 0.26)],
                [(side * 0.94, 0.1, 0.16), (side * 0.56, 0.1, 0.16), (side * 0.56, 0.1, 0.28), (side * 0.94, 0.1, 0.28)]]).paint("clothPurple")
        m.box(0.34, 0.1, 0.16).at(side * 0.8, 0.98, 0.22).paint("sunGold")
    m.light(0, 1.0, 0.3)


CLOTHS = (
    # The counter's plank, its hull, a band along it, and its lamps.
    ("crate", "roofDark", "sunGold", "lampPaper"),
    ("woodPale", "clothPurple", "lampPaper", "lampRose"),
    ("ivoryDark", "coralMagenta", "poolMint", "lampSky"),
    ("woodPale", "poolDeep", "ivoryLight", "lampSky"),
    ("crate", "fenMoss", "coralYellow", "lampPaper"),
    ("fenDeck", "clothGrey", "ivoryLight", "moonWhite"),
)


def counter(m, plank, hull, band, long=2.8):
    """An old rowing boat, keel up under a plank: that is the counter."""
    h = long / 2

    def ring(y, wide, reach):
        return [(-reach, y, 0), (-reach * 0.62, y, wide), (reach * 0.62, y, wide), (reach, y, 0), (reach * 0.62, y, -wide), (-reach * 0.62, y, -wide)]

    m.loft([ring(0, 0.56, h), ring(0.46, 0.5, h * 0.94), ring(0.8, 0.26, h * 0.8)]).paint(hull)
    m.loft([ring(0.02, 0.585, h * 1.015), ring(0.15, 0.575, h * 1.005)]).paint(band)
    m.box(long * 0.9, 0.1, 0.09).at(0, 0.79, 0).paint("bogWood")
    m.box(long, 0.08, 0.92).at(0, 0.87, 0).paint(plank)
    m.box(long + 0.04, 0.12, 0.05).at(0, 0.84, 0.46).paint(band)


@here("market-stall-low", 6)
def market_stall_low(m, v):
    """A stall. Its posts stand behind whoever keeps it, and carry the sign."""
    plank, hull, band, lamp = CLOTHS[v]
    counter(m, plank, hull, band)
    for x in (-1.3, 1.3):
        m.box(0.13, 2.9, 0.13).at(x, 0, -1.4).paint("bogWood")
        m.box(0.09, 0.09, 1.0).at(x, 2.5, -1.0).paint("bogWood")
        paper_lamp(m, x, 2.5, -0.56, lamp, 1.15)
    m.box(2.85, 0.14, 0.13).at(0, 2.86, -1.4).paint("bogWood")
    # A cloth hung behind it, so that who keeps it stands out from the wall.
    m.box(2.45, 1.5, 0.04).at(0, 1.3, -1.42).paint(hull)
    m.box(2.45, 0.14, 0.05).at(0, 1.3, -1.415).paint(band)
    m.stands(2.8, 1.15)


@here("market-stall-shut")
def market_stall_shut(m, v):
    """Nobody's yet: a counter under a dust sheet, a sign under a cloth, and a card."""
    counter(m, "fenDeck", "fenStoneWet", "fenStoneTop")
    m.loft([[(-1.36, 0.42, 0.56), (1.3, 0.3, 0.56), (1.36, 0.36, -0.5), (-1.3, 0.5, -0.5)],
            [(-1.3, 0.98, 0.42), (1.3, 0.98, 0.42), (1.3, 0.98, -0.42), (-1.3, 0.98, -0.42)],
            [(-0.8, 1.26, 0.16), (0.1, 1.1, 0.2), (0.1, 1.1, -0.2), (-0.8, 1.26, -0.16)]]).paint("ghostCloth")
    for x in (-1.3, 1.3):
        m.box(0.13, 2.9, 0.13).at(x, 0, -1.4).paint("bogWood")
    m.box(2.85, 0.14, 0.13).at(0, 2.86, -1.4).paint("bogWood")
    m.loft([[(-0.8, 2.92, -1.2), (0.8, 2.92, -1.2), (0.86, 2.92, -1.6), (-0.86, 2.92, -1.6)],
            [(-0.7, 3.5, -1.24), (0.62, 3.6, -1.24), (0.62, 3.6, -1.56), (-0.7, 3.5, -1.56)],
            [(-0.2, 3.96, -1.34), (0.3, 3.9, -1.34), (0.3, 3.9, -1.46), (-0.2, 3.96, -1.46)]]).paint("ghostWall")
    m.box(0.7, 0.42, 0.04).tilt(x=-14).at(0.5, 1.0, 0.36).paint("lampPaper")
    for y, w in ((0.26, 0.5), (0.14, 0.36)):
        m.box(w, 0.05, 0.02).tilt(x=-14).at(0.5, 1.0 + y, 0.4 - y * 0.24).paint("inkRed")
    m.stands(2.8, 1.15)


@here("market-barrow")
def market_barrow(m, v):
    """A child's barrow with a plank over it, and a bucket."""
    m.box(2.1, 0.32, 0.8).at(0, 0.52, 0).paint("canvasBlue")
    m.box(2.16, 0.08, 0.86).at(0, 0.82, 0).paint("woodPale")
    m.box(2.2, 0.07, 0.05).at(0, 0.66, 0.42).paint("coralYellow")
    for x in (-0.7, 0.7):
        m.cylinder(0.3, 0.08, 9).tilt(x=90).at(x, 0.3, 0.5).paint("roofDark")
        m.cylinder(0.09, 0.1, 6).tilt(x=90).at(x, 0.3, 0.52).paint("sunGold")
    m.cylinder(0.2, 0.3, 8, top=0.24).at(1.4, 0, 0.1).paint("fishSilver")
    m.cylinder(0.2, 0.03, 8).at(1.4, 0.27, 0.1).paint("trunk")
    # The two poles of the sign.
    for x in (-0.95, 0.95):
        m.box(0.09, 2.2, 0.09).at(x, 0, -1.2).paint("woodPale")
    m.box(2.0, 0.08, 0.09).at(0, 2.16, -1.2).paint("woodPale")
    paper_lamp(m, -0.95, 2.16, -1.0, "lampSky", 1.0)
    m.stands(2.2, 0.95)


@here("stair-light")
def stair_light(m, v):
    """What comes up the stair from the pool: a warm light on the floor, brighter to the arch, and a mat in it."""
    for i, (wide, deep, colour) in enumerate(((2.1, 0.5, "lampRose"), (1.8, 0.5, "coralPink"), (1.4, 0.5, "coralDark"))):
        m.box(wide, 0.02, deep).at(0, 0, 0.5 * i + 0.3).paint(colour)
    m.box(1.3, 0.05, 0.6).at(0, 0, 0.6).paint("clothPurple")
    for x in (-0.5, 0, 0.5):
        m.box(0.12, 0.055, 0.6).at(x, 0, 0.6).paint("clothMustard")
    m.light(0, 0.05, 0.4)
    m.stands()


# --- The great thing over each stall -------------------------------------------------
#
# Each is about a metre and a half across, rests on the bar of its stall, 3 m up, and
# says what is sold there without a word.

BAR = 2.96
BACK = -1.4


@here("sign-hook", sits="free")
def sign_hook(m, v):
    """A fish hook a man could sit in."""
    points = [(-0.42, 1.55), (-0.42, 0.62), (-0.34, 0.26), (-0.06, 0.08), (0.26, 0.16), (0.46, 0.44), (0.46, 0.86)]
    for (x0, y0), (x1, y1) in zip(points, points[1:]):
        long, turn = math.hypot(x1 - x0, y1 - y0), math.degrees(math.atan2(x0 - x1, y1 - y0))
        m.box(0.17, long + 0.1, 0.17).tilt(z=turn).at(x0, BAR + y0, BACK).paint("fishSilver")
    m.pyramid(0.24, 0.34, 0.2).at(0.46, BAR + 0.84, BACK).paint("fishSilver")
    m.box(0.26, 0.12, 0.15).tilt(z=40).at(0.3, BAR + 0.74, BACK).paint("fishSilver")
    m.cylinder(0.2, 0.14, 9).tilt(x=90).at(-0.42, BAR + 1.62, BACK + 0.07).paint("sunGold")
    m.box(0.5, 0.1, 0.12).at(0.1, BAR - 0.02, BACK).paint("iron")


@here("sign-candle", sits="free")
def sign_candle(m, v):
    """The stump of a candle as thick as a barrel, still lit."""
    m.lathe([(0.62, 0), (0.7, 0.1), (0.56, 0.16)], 9).at(0, BAR, BACK).paint("brass")
    m.lathe([(0.34, 0.12), (0.33, 0.78), (0.24, 0.84)], 9).at(0, BAR, BACK).paint("lampPaper")
    for x, z, low in ((0.3, 0.1, 0.36), (-0.24, 0.24, 0.5), (0.1, 0.32, 0.26)):
        m.box(0.13, 0.8 - low, 0.13).at(x, BAR + low, BACK + z).paint("porcelain")
    m.box(0.06, 0.16, 0.06).at(0, BAR + 0.82, BACK).paint("eye")
    m.lathe([(0.0, 0), (0.19, 0.18), (0.13, 0.42), (0.0, 0.72)], 7).at(0, BAR + 0.92, BACK).paint("lantern").use("flame")
    m.lathe([(0.0, 0), (0.1, 0.12), (0.0, 0.36)], 5).at(0.0, BAR + 0.94, BACK + 0.12).paint("sparkWhite").use("flame")
    m.cylinder(0.16, 0.08, 8).tilt(x=90).at(0.74, BAR + 0.16, BACK + 0.04).paint("brass")
    m.light(0, BAR + 1.1, BACK + 0.4)


@here("sign-hat", sits="free")
def sign_hat(m, v):
    """A top hat that nobody has the head for."""
    m.cylinder(0.92, 0.1, 12).at(0, BAR + 0.02, BACK).paint("coralMagenta")
    m.cylinder(0.52, 0.98, 12, top=0.6).at(0, BAR + 0.1, BACK).paint("coralMagenta")
    m.cylinder(0.56, 0.2, 12).at(0, BAR + 0.12, BACK).paint("poolMint")
    m.cylinder(0.62, 0.05, 12).at(0, BAR + 1.06, BACK).paint("coralPink")
    m.box(0.16, 0.7, 0.06).tilt(z=-24).at(0.5, BAR + 0.24, BACK + 0.32).paint("coralYellow")


@here("sign-worm", sits="free")
def sign_worm(m, v):
    """A worm of great size and good humour, over the bar and under it and over it again."""
    y0 = 2.24
    points = [(-0.98, 0.3), (-0.72, 0.62), (-0.42, 0.46), (-0.22, 0.02), (0.08, -0.02), (0.3, 0.42), (0.58, 0.74), (0.84, 0.86)]
    for i, ((x0, a), (x1, b)) in enumerate(zip(points, points[1:])):
        long, turn = math.hypot(x1 - x0, b - a), math.degrees(math.atan2(x0 - x1, b - a))
        m.box(0.25, long + 0.12, 0.25).tilt(z=turn).at(x0, y0 + a, -1.2).paint("coralPink" if i % 2 else "blossom")
    m.ball(0.19, 1).at(0.9, y0 + 0.78, -1.2).paint("blossom")
    for z in (-0.1, 0.1):
        m.box(0.09, 0.11, 0.07).at(0.98, y0 + 0.98, -1.2 + z + 0.02).paint("eye")
    m.box(0.05, 0.05, 0.2).at(1.06, y0 + 0.88, -1.16).paint("coralDark")


@here("sign-jar", sits="free")
def sign_jar(m, v):
    """A jar with a small storm in it."""
    m.lathe([(0.46, 0), (0.56, 0.1), (0.56, 0.86), (0.42, 1.0)], 9).at(0, BAR + 0.02, BACK).paint("poolFilm")
    m.cylinder(0.46, 0.16, 9).at(0, BAR + 1.0, BACK).paint("canvasRed")
    m.cylinder(0.5, 0.06, 9).at(0, BAR + 1.0, BACK).paint("ivoryLight")
    m.box(0.8, 0.16, 0.12).at(0, BAR + 0.56, BACK + 0.5).paint("inkIndigo")
    for x, r in ((-0.2, 0.13), (0.06, 0.18), (0.28, 0.11)):
        m.ball(r, 1).scale(1.2, 1, 0.5).at(x, BAR + 0.6 - r * 0.4, BACK + 0.5).paint("inkIndigo")
    for i, (x, y) in enumerate(((0.02, 0.36), (-0.06, 0.2), (0.04, 0.06))):
        m.box(0.1, 0.22, 0.05).tilt(z=(-28, 30, -28)[i]).at(x, BAR + y, BACK + 0.58).paint("coralYellow").use("flame")


@here("sign-float", sits="free")
def sign_float(m, v):
    """The red and white float that everybody starts with, as large as a cow."""
    m.lathe([(0.18, 0), (0.54, 0.26), (0.58, 0.56)], 10).at(0, BAR, BACK).paint("paintWhite")
    m.lathe([(0.58, 0.56), (0.48, 0.92), (0.18, 1.12)], 10).at(0, BAR, BACK).paint("paintRed")
    m.cylinder(0.6, 0.08, 10).at(0, BAR + 0.52, BACK).paint("sunGold")
    m.cylinder(0.08, 0.34, 6).at(0, BAR + 1.1, BACK).paint("eye")


@here("sign-bones", sits="free")
def sign_bones(m, v):
    """The bones of a fish, picked very clean, on a pair of scales' beam."""
    for i in range(9):
        x = -0.62 + i * 0.16
        tall = 0.34 + 0.34 * math.sin((i + 1) / 10 * math.pi)
        m.box(0.07, tall * 2, 0.09).tilt(z=14).at(x + tall * 0.24, BAR + 0.66 - tall, BACK).paint("ivoryLight")
    m.box(1.9, 0.1, 0.12).at(0.06, BAR + 0.61, BACK).paint("ivoryLight")
    m.loft([[(-1.36, BAR + 0.5, BACK - 0.1), (-1.36, BAR + 0.72, BACK - 0.1), (-1.36, BAR + 0.72, BACK + 0.1), (-1.36, BAR + 0.5, BACK + 0.1)],
            [(-0.72, BAR + 0.22, BACK - 0.14), (-0.72, BAR + 1.06, BACK - 0.14), (-0.72, BAR + 1.06, BACK + 0.14), (-0.72, BAR + 0.22, BACK + 0.14)]]).paint("ivoryLight")
    m.box(0.16, 0.16, 0.05).at(-0.96, BAR + 0.66, BACK + 0.13).paint("eye")
    for side in (-1, 1):
        m.box(0.12, 0.56, 0.09).tilt(z=-90 + side * 42).at(1.0, BAR + 0.66, BACK).paint("ivoryLight")
    m.box(0.1, 0.4, 0.1).at(-0.2, BAR - 0.04, BACK).paint("iron")


# --- The upper row -----------------------------------------------------------------------


@here("market-lamps", 3)
def market_lamps(m, v):
    """A string of paper lamps between two poles, each another colour, and all of them for sale."""
    paints = (
        ("lampPaper", "lampRose", "lampSky", "lampPaper", "mothFern"),
        ("lampSky", "lampPaper", "coralLavender", "lampRose", "lampPaper"),
        ("moonWhite", "lampRose", "coralPink", "lampRose", "moonWhite"),
    )[v]
    half = 2.7
    for x in (-half, half):
        m.box(0.1, 3.5, 0.1).at(x, 0, 0).paint("bogWood")
        m.box(0.36, 0.08, 0.36).at(x, 0, 0).paint("iron")
    last = (-half, 3.4)
    for i in range(1, 7):
        t = i / 6
        x, y = -half + 2 * half * t, 3.4 - 0.5 * math.sin(t * math.pi)
        long, turn = math.hypot(x - last[0], y - last[1]), math.degrees(math.atan2(last[0] - x, y - last[1]))
        m.box(0.04, long, 0.04).tilt(z=turn).at(last[0], last[1], 0).paint("rope")
        if i < 6:
            paper_lamp(m, x, y, 0, paints[i - 1], 1.25, lit=i in (1, 3, 5))
        last = (x, y)


@here("market-shopper", 3)
def market_shopper(m, v):
    """Somebody in a cloak and a hat, who was not here and did not see you either."""
    cloak, hat, band = (("clothNavy", "clothNavy", "sunGold"), ("coralDark", "bogWood", "coralPink"), ("serpentMid", "fenMoss", "ivoryLight"))[v]
    tall = (1.0, 0.9, 1.1)[v]
    with m.group() as one:
        m.lathe([(0.36, 0), (0.34, 0.1), (0.27, 0.8), (0.2, 1.2)], 8).paint(cloak)
        m.box(0.42, 0.4, 0.38).at(0, 1.18, 0.02).paint(("skinTan", "skinLight", "skinDark")[v])
        m.box(0.5, 0.24, 0.46).at(0, 1.14, -0.02).paint(cloak)
        for x in (-0.1, 0.1):
            m.box(0.08, 0.08, 0.03).at(x, 1.42, 0.21).paint("eye")
        if v == 0:
            m.cylinder(0.4, 0.05, 9).at(0, 1.56, 0).paint(hat)
            m.lathe([(0.27, 1.58), (0.22, 1.9), (0.0, 1.92)], 9).paint(hat)
            m.cylinder(0.28, 0.07, 9).at(0, 1.6, 0).paint(band)
        elif v == 1:
            m.lathe([(0.32, 1.5), (0.28, 1.7), (0.1, 2.1), (0.0, 2.2)], 8).paint(hat)
            m.cylinder(0.33, 0.07, 8).at(0, 1.5, 0).paint(band)
            m.box(0.4, 0.3, 0.3).at(0.32, 0.6, 0.18).paint("crate")
            paper_lamp(m, 0.34, 0.62, 0.3, "lampRose", 0.8)
        else:
            m.cylinder(0.3, 0.12, 9).at(0, 1.56, 0.02).paint(hat)
            m.box(0.3, 0.05, 0.2).at(0, 1.56, 0.28).paint(hat)
            m.box(0.12, 0.5, 0.12).at(-0.32, 0.72, 0.14).paint(cloak)
            m.box(0.34, 0.28, 0.12).at(-0.32, 0.46, 0.2).paint(band)
    one.scale(tall)
    m.stands(0.72, 0.7)


@here("market-crates", 2)
def market_crates(m, v):
    m.box(0.95, 0.62, 0.8).paint("crateDark")
    for y in (0.04, 0.24, 0.44):
        m.box(0.99, 0.14, 0.84).at(0, y, 0).paint("crate")
    if v == 0:
        m.box(0.6, 0.32, 0.56).turn(14).at(-0.02, 0.62, 0).paint("plankDark")
        m.box(0.63, 0.08, 0.59).turn(14).at(-0.02, 0.72, 0).paint("plank")
    else:
        # The post that wants knocking on.
        m.box(0.18, 1.5, 0.18).at(0.62, 0, 0.1).paint("fenRootTop")
        m.box(0.3, 0.12, 0.3).at(0.62, 1.48, 0.1).paint("sunGold")
        m.box(0.26, 0.26, 0.04).at(0.62, 1.0, 0.2).paint("lampPaper")
        m.ball(0.2, 1).at(-0.1, 0.6, 0).paint("clothMustard")
        m.ball(0.16, 1).at(0.18, 0.6, 0.16).paint("coralOrange")
    m.stands(1.1, 0.85)


@here("market-cat")
def market_cat(m, v):
    """It has a stall as well. Nobody has found out what it sells."""
    m.ball(0.24, 2).scale(0.8, 0.8, 1.15).at(0, -0.02, 0).paint("blackSand")
    m.box(0.26, 0.22, 0.22).at(0, 0.24, 0.2).paint("blackSand")
    for x in (-0.09, 0.09):
        m.pyramid(0.1, 0.12, 0.08).at(x, 0.45, 0.2).paint("blackSand")
        m.box(0.06, 0.05, 0.03).at(x * 0.8, 0.35, 0.31).paint("coralYellow").use("flame")
    m.box(0.28, 0.05, 0.05).at(0, 0.24, 0.2).paint("coralRed")
    for i, (x, y) in enumerate(((0.16, 0.02), (0.26, 0.06), (0.3, 0.18))):
        m.box(0.1, 0.12, 0.1).at(x, y, -0.22).paint("blackSand")


@here("hat-stand")
def hat_stand(m, v):
    """Lady Pell. She has a green hat, and nothing whatever to say."""
    m.box(0.09, 1.7, 0.09).paint("fenRootTop")
    for turn in (0, 60, 120):
        m.box(0.7, 0.08, 0.08).turn(turn).paint("fenRootTop")
    for turn in (20, 110):
        m.box(0.6, 0.06, 0.06).turn(turn).at(0, 1.3, 0).paint("fenRootTop")
    m.cylinder(0.36, 0.05, 9).at(0, 1.62, 0).paint("leaves")
    m.lathe([(0.24, 1.66), (0.22, 1.84), (0.0, 1.9)], 9).paint("leaves")
    m.cylinder(0.25, 0.07, 9).at(0, 1.66, 0).paint("blossom")
    m.box(0.05, 0.4, 0.05).tilt(z=-30).at(0.2, 1.72, 0.1).paint("blossomLight")
    m.box(0.3, 0.55, 0.08).at(0.0, 0.76, 0.08).paint("coralMagenta")


@here("figure-two-faced-relic")
def figure_two_faced(m, v):
    """The Two-Faced Relic on a cushion: half of it smiles."""
    m.box(0.36, 0.08, 0.28).paint("clothPurple")
    m.ball(0.12, 1).scale(1.4, 1, 0.7).at(-0.02, 0.08, 0).paint("porcelain")
    m.box(0.18, 0.2, 0.18).at(0.09, 0.1, 0).paint("inkRed")
    m.box(0.09, 0.14, 0.05).at(-0.2, 0.14, 0).paint("porcelain")
    m.box(0.045, 0.045, 0.03).at(0.1, 0.22, 0.09).paint("sunGold")


@here("figure-star-relic")
def figure_star(m, v):
    """The Star Relic, which has not quite gone out."""
    m.box(0.36, 0.08, 0.28).paint("clothNavy")
    for turn in (0, 45):
        m.box(0.26, 0.26, 0.1).tilt(z=turn).at(0 if turn == 0 else 0.092, 0.1 if turn == 0 else 0.138, 0).paint("moonWhite").use("flame")
    m.box(0.07, 0.07, 0.06).at(0, 0.2, 0.05).paint("coralYellow").use("flame")
    m.light(0, 0.3, 0.05)


# --- The lower row -------------------------------------------------------------------------


@here("market-flight")
def market_flight(m, v):
    """Down 1.6 m in nine, its top at z = 0. A coin has been left on every other step, and nobody takes one."""
    count, tread, rise, wide = 9, 0.34, 1.6, 2.2
    each = rise / count
    for i in range(count):
        high = each * (count - i)
        m.box(wide, high, tread).at(0, 0, tread * (i + 0.5)).paint("inkIndigo" if i % 2 else "ghostCloth")
        m.box(wide * 0.62, 0.02, tread * 0.6).at(0, high - 0.01, tread * (i + 0.5)).paint("coralDark")
        if i % 2 == 0:
            m.cylinder(0.07, 0.03, 7).at(0.84 * (1 if i % 4 else -1), high, tread * (i + 0.5)).paint("sunGold")


@here("pool-kerb")
def pool_kerb(m, v):
    """The rim of the pool: worn stone, and all along it the coins that fell short."""
    with open(os.path.join(DATA, FILE), encoding="utf-8") as file:
        outline = json.load(file)["rooms"]["undersold-lower"]["pools"]["coins"]["outline"]
    cx, cz = -2.6, 1.8
    corners = [(x - cx, z - cz) for x, z in outline]
    for i, ((x0, z0), (x1, z1)) in enumerate(zip(corners, corners[1:] + corners[:1])):
        long, turn = math.hypot(x1 - x0, z1 - z0), math.degrees(math.atan2(-(z1 - z0), x1 - x0))
        mx, mz = (x0 + x1) / 2 * 1.05, (z0 + z1) / 2 * 1.05
        m.box(long + 0.12, 0.09, 0.36).turn(turn).at(mx, 0, mz).paint("ghostWall" if i % 2 else "ghostCloth")
        for k in range(3):
            a = m.between(-0.44, 0.44)
            x, z = mx + (x1 - x0) * a, mz + (z1 - z0) * a
            m.cylinder(0.07, 0.03, 7).at(x, 0.09, z).paint("sunGold" if k else "coralOrange")
        # And a heap of it here and there.
        if i in (2, 6, 9):
            m.cone(0.3, 0.2, 7).at(mx * 1.08, 0.0, mz * 1.08).paint("sunGold")
            m.cylinder(0.08, 0.03, 7).tilt(x=30).at(mx * 1.08, 0.18, mz * 1.08).paint("sparkWhite")


@here("small-door")
def small_door(m, v):
    """A loose brick under the landing, and behind it a light. Anybody of the right height would call it a gate."""
    m.box(1.0, 0.72, 0.12).at(0, 0, 0.0).paint("serpentDeep")
    m.box(0.56, 0.44, 0.06).at(0, 0.02, 0.06).paint("lampPaper").use("lamp")
    m.box(0.14, 0.26, 0.05).at(-0.14, 0.02, 0.1).paint("bogWood")
    m.box(0.16, 0.16, 0.05).at(0.12, 0.02, 0.1).paint("canvasRed")
    m.box(0.2, 0.04, 0.09).at(0.12, 0.2, 0.12).paint("ivoryLight")
    for x in (-0.33, 0.33):
        m.box(0.09, 0.54, 0.12).at(x, 0, 0.08).paint("ghostWall")
    m.box(0.78, 0.1, 0.14).at(0, 0.52, 0.08).paint("ghostWall")
    # A sign over it: a hook, a hat and a worm, each as long as a match.
    for x, c in ((-0.2, "fishSilver"), (0.0, "coralMagenta"), (0.2, "coralPink")):
        m.box(0.09, 0.09, 0.05).at(x, 0.63, 0.08).paint(c)
    m.light(0, 0.3, 0.14)


# --- Out of doors --------------------------------------------------------------------------


@outside("old-boat")
def old_boat(m, v):
    """An old rowing boat, keel up on the sand. It has a small brass knocker, for a boat."""
    def ring(y, wide, reach):
        return [(0, y, -reach), (wide * 0.8, y, -reach * 0.55), (wide, y, 0.1), (wide * 0.66, y, reach * 0.62), (0, y, reach * 1.06), (-wide * 0.66, y, reach * 0.62), (-wide, y, 0.1), (-wide * 0.8, y, -reach * 0.55)]

    m.loft([ring(0.02, 0.72, 1.62), ring(0.3, 0.66, 1.56), ring(0.56, 0.42, 1.36), ring(0.68, 0.1, 1.16)]).paint("clothNavy")
    m.loft([ring(0.0, 0.76, 1.68), ring(0.1, 0.75, 1.66)]).paint("ivoryLight")
    m.loft([ring(0.3, 0.69, 1.6), ring(0.37, 0.66, 1.56)]).paint("fenDeck")
    m.box(0.09, 0.12, 2.5).at(0, 0.64, 0.02).paint("post")
    m.cylinder(0.11, 0.05, 8).tilt(z=62).at(0.64, 0.42, 0.06).paint("sunGold")
    m.box(0.05, 0.16, 0.05).tilt(z=28).at(0.68, 0.28, 0.06).paint("sunGold")
    m.box(0.5, 0.05, 0.34).turn(20).at(0.5, 0, -1.7).paint("plankDark")
    m.stands(1.3, 3.2)


@outside("boat-light")
def boat_light(m, v):
    """What shines out from under it after dark: a line of light on the sand, all the way round."""
    def ring(wide, reach):
        return [(0, -reach), (wide * 0.8, -reach * 0.55), (wide, 0.1), (wide * 0.66, reach * 0.62), (0, reach * 1.06), (-wide * 0.66, reach * 0.62), (-wide, 0.1), (-wide * 0.8, -reach * 0.55)]

    for out, high, paint in ((1.36, 0.02, "clothPurple"), (1.2, 0.035, "lampRose"), (1.08, 0.05, "lampPaper")):
        rows = ring(0.76 * out, 1.68 * (1 + (out - 1) * 0.5))
        part = m.loft([[(x, 0, z) for x, z in rows], [(x, high, z) for x, z in rows]]).paint(paint)
        if out < 1.3:
            part.use("lamp")
    m.light(0.9, 0.04, 0)


@outside("chalk-word", sits="wall")
def chalk_word(m, v):
    """
    Chalk on a wall, low down: two words nobody can read from here, and under them a small
    boat upside down. A patch of the wall is blackened for it, and the strokes are as broad
    as two pixels of the game, so that it is seen from across a lane, also after dark.
    """
    m.box(1.45, 1.1, 0.03).at(0, -0.1, 0).paint("belowRock")
    for y, x, w in ((0.76, -0.3, 0.5), (0.76, 0.34, 0.42), (0.52, -0.36, 0.38), (0.52, 0.22, 0.62)):
        m.box(w, 0.13, 0.03).at(x, y, 0.02).paint("sparkWhite").use("lamp")
    # The boat, as a child would draw it, and wrong way up.
    m.loft([[(-0.52, 0.02, 0.02), (0.52, 0.02, 0.02), (0.52, 0.02, 0.05), (-0.52, 0.02, 0.05)],
            [(-0.26, 0.34, 0.02), (0.26, 0.34, 0.02), (0.26, 0.34, 0.05), (-0.26, 0.34, 0.05)]]).paint("lampRose").use("lamp")
