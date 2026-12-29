"""
What lies within Crookgable (task 5.133): the Snug of its tavern, where the hooded one sits;
the Blind Market behind the front with no window; and the Quiet Room at the bottom of the Tall
Story, with one book in it. Outlines are in packages/content/src/insides/crookgableInsides.json,
and what stands where in crookgableInsides.ts beside it. The market's own stalls, shoppers and
crates are those of Undersold (undersold.py), under other lamps.
"""

from insides import Room, THICK, boards, model, tiles
from place_crookgable_things import PURPLE, RED, glow

GROUP = "inside-crookgable"
FILE = "crookgableInsides.json"
WOOD, DARK = "stormPlankDark", "bogWood"


def here(name, variants=1, sits="ground"):
    return model(name, GROUP, variants=variants, sits=sits)


def candle(m, x, y, z, high=0.14):
    m.cylinder(0.05, high, 6).at(x, y, z).paint("ivoryLight")
    m.pyramid(0.06, 0.13, 0.06).at(x, y + high, z).paint("lampYellow").use("flame")


def timbered(wall, beam, foot, cap, every=2.0):
    """Plaster between beams that have moved since, over a foot of boards."""

    def face(m, long, high, edge):
        wide = long + THICK * 0.8
        m.box(wide, high, THICK).at(0, 0, -THICK / 2).paint(wall)
        m.box(long, 0.8, 0.08).at(0, 0, 0.04).paint(foot)
        m.box(long, 0.1, 0.13).at(0, 0.8, 0.065).paint(beam)
        count = max(1, round(long / every))
        for i in range(count + 1):
            x = -long / 2 + 0.1 + (long - 0.2) * i / count
            m.box(0.18, high, 0.12).at(x, 0, 0.06).tilt(z=(-1.2, 0.8, 0)[i % 3]).paint(beam)
        m.box(long, 0.18, 0.12).at(0, high - 0.5, 0.06).paint(beam)
        m.box(wide, 0.12, THICK + 0.08).at(0, high, -THICK / 2).paint(cap)

    return face


def bricks(m, long, high, edge):
    """The back of other people's houses: brick, with a bricked-up window wherever there was one."""
    wide = long + THICK * 0.8
    m.box(wide, high, THICK).at(0, 0, -THICK / 2).paint("stormSlateDark")
    m.box(long, 0.4, 0.09).at(0, 0, 0.045).paint("stormSlateDeep")
    count = max(1, round(long / 0.9))
    for row in range(4):
        for i in range(count):
            if (i * 3 + row * 5) % 4 == 0:
                m.box(0.7, 0.24, 0.05).at(-long / 2 + (i + 0.5) * long / count, 0.6 + row * 0.72, 0.025).paint(
                    ("foundryBrickDark", "giantHairDark", "stormSlate")[(i + row) % 3]
                )
    if long > 3:
        m.box(1.0, 1.1, 0.06).at(long * 0.2, 1.3, 0.03).paint("foundryBrickDark")
        m.box(1.2, 0.12, 0.16).at(long * 0.2, 1.2, 0.08).paint("stormSlateLight")
    m.box(wide, 0.12, THICK + 0.08).at(0, high, -THICK / 2).paint("slateViolet")


snug = Room(FILE, "crookgable-snug", GROUP)
snug.floor(boards(("stormPlank", "wreckHull", "stormPlankDark", "stormPlank"), 0.42), stub=DARK, under="wreckTar")
snug.walls(timbered("foundryBrick", DARK, "wreckHull", "stormPlankPale"))

market = Room(FILE, "blind-market", GROUP)
market.floor(tiles(("ruinDark", "stormSlateDark", "ruinDark", "giantHairDark"), 1.2), stub="stormSlateDeep", under="eye")
market.walls(bricks)

quiet = Room(FILE, "quiet-room", GROUP)
quiet.floor(boards(("giantHairDark", "stormSlateDark", "slateViolet"), 0.5, along="z"), stub=DARK, under="eye")
quiet.walls(timbered("slateViolet", "stormSlateDeep", "nightDeep", "stormSlateLight", 2.4))


# --- The Snug --------------------------------------------------------------------------------


@here("snug-bar")
def snug_bar(m, v):
    """A bar with a very high front, so that nobody need see who is served."""
    m.box(4.7, 1.0, 0.6).paint(DARK)
    for i in range(6):
        m.box(0.62, 0.72, 0.06).at(-1.95 + i * 0.78, 0.14, 0.31).paint(("inkRed", "foundryBrickDark")[i % 2])
    m.box(4.9, 0.12, 0.86).at(0, 1.0, 0.02).paint("stormPlankPale")
    m.box(4.7, 0.06, 0.06).at(0, 0.18, 0.44).paint("brass")
    for i, x in enumerate((-2.0, -1.7, -0.5, 0.9, 1.2)):
        m.lathe([(0.08, 0), (0.1, 0.18)], 7).at(x, 1.12, 0.06 + 0.1 * (i % 2)).paint(("brass", "wreckHullTop")[i % 2])
    m.lathe([(0.2, 0), (0.26, 0.14), (0.24, 0.16)], 8).at(0.2, 1.12, 0.06).paint("porcelainShade")
    candle(m, 1.9, 1.12, 0.1)
    m.light(1.9, 1.36, 0.2)
    m.stands(4.8, 0.9)


@here("snug-shelves", sits="wall")
def snug_shelves(m, v):
    """Bottles with their labels to the wall."""
    for y in (1.36, 1.98):
        m.box(4.2, 0.07, 0.3).at(0, y, 0.16).paint("stormPlankPale")
        for i in range(11):
            if (i * 3 + int(y * 10)) % 5:
                m.lathe([(0.08, 0), (0.08, 0.2), (0.035, 0.27), (0.035, 0.36)], 6).at(-1.9 + i * 0.38, y + 0.07, 0.17).paint(
                    ("glassGreen", "clothPurple", "brass", "inkRed", "clothNavy", "glassPale")[(i * 5 + int(y)) % 6]
                )


@here("snug-hearth")
def snug_hearth(m, v):
    """The fire. Its back is a door, but not while it is lit, which is always."""
    m.box(2.2, 0.16, 1.2).paint("stormSlateLight")
    for x in (-0.86, 0.86):
        m.box(0.46, 1.5, 0.8).at(x, 0.1, -0.16).paint("foundryBrickDark")
    m.box(1.3, 1.4, 0.2).at(0, 0.1, -0.46).paint("eye")
    m.box(2.3, 0.3, 0.96).at(0, 1.56, -0.1).paint("stormPlankPale")
    m.box(1.5, 1.4, 0.6).at(0, 1.86, -0.26).paint("foundryBrick")
    for x, turn in ((-0.2, 20), (0.2, -24)):
        m.box(0.7, 0.16, 0.18).at(x, 0.16, 0).turn(turn).paint("wreckHull")
    for x, high, colour in ((-0.28, 0.5, "canvasRed"), (0.02, 0.74, "windowLit"), (0.3, 0.44, "canvasRed")):
        m.pyramid(0.3, high, 0.26).at(x, 0.28, -0.04).paint(colour).use("flame")
    candle(m, -0.8, 1.86, 0.1)
    m.lathe([(0.1, 0), (0.12, 0.2), (0.06, 0.28)], 7).at(0.7, 1.86, 0.1).paint("porcelain")
    m.light(0, 0.8, 0.4)
    m.stands(2.2, 1.2)


@here("snug-booth", 2)
def snug_booth(m, v):
    """A bench with a back so high that it is a room, and three chairs' worth of it. The third is always empty."""
    m.box(1.8, 0.44, 0.6).at(0, 0, -0.3).paint("wreckHull")
    m.box(1.7, 0.1, 0.56).at(0, 0.44, -0.28).paint(("inkRed", "clothPurple")[v])
    m.box(1.8, 1.9, 0.12).at(0, 0, -0.66).paint(DARK)
    for x in (-0.86, 0.86):
        m.box(0.1, 1.7, 0.7).at(x, 0, -0.36).paint(DARK)
    for x in (-0.55, 0, 0.55):
        m.box(0.42, 0.9, 0.05).at(x, 0.7, -0.58).paint("wreckHull")
    m.box(1.1, 0.08, 0.6).at(0, 0.72, 0.4).paint("stormPlankPale")
    m.box(0.14, 0.72, 0.14).at(0, 0, 0.4).paint(DARK)
    candle(m, 0.3, 0.8, 0.36)
    m.lathe([(0.08, 0), (0.1, 0.18)], 7).at(-0.26, 0.8, 0.42).paint("brass")
    m.stands(1.8, 1.5)


@here("snug-table")
def snug_table(m, v):
    """A round table, cut about with initials. None of them belong to anybody."""
    m.cylinder(0.62, 0.09, 10).at(0, 0.7, 0).paint("stormPlankPale")
    m.cylinder(0.1, 0.7, 6).paint(DARK)
    for turn in (0, 90):
        m.box(0.8, 0.08, 0.12).turn(turn).paint(DARK)
    for x, z in ((-0.2, 0.2), (0.24, 0.1), (0.05, -0.3)):
        m.box(0.12, 0.01, 0.04).at(x, 0.79, z).turn(40 * x * 10).paint(DARK)
    candle(m, 0.02, 0.79, 0)
    m.lathe([(0.08, 0), (0.1, 0.18)], 7).at(0.3, 0.79, -0.16).paint("brass")
    m.light(0.02, 1.04, 0)
    m.stands(1.2)


@here("snug-mat")
def snug_mat(m, v):
    m.box(1.6, 0.03, 0.8).paint("foundryBrickDark")
    m.box(1.36, 0.02, 0.56).at(0, 0.025, 0).paint("thatchWet")


# --- The Blind Market -------------------------------------------------------------------------


@here("blind-lamp")
def blind_lamp(m, v):
    """The red lamp by which one sees a purple thumb."""
    m.cylinder(0.2, 0.1, 6).paint("iron")
    m.cylinder(0.05, 2.0, 5).at(0, 0.08, 0).paint("iron")
    m.box(0.5, 0.05, 0.05).at(0, 2.02, 0).paint("iron")
    glow(m, 0, 2.62, 0, RED, 0.4)
    m.stands(0.4)


@here("blind-curtain", sits="wall")
def blind_curtain(m, v):
    """A curtain the width of the room, to say that there is nothing behind it. One can hear it."""
    m.box(9.6, 0.1, 0.12).at(0, 3.1, 0.12).paint("brass")
    for i in range(24):
        x = -4.6 + i * 0.4
        m.box(0.42, 2.7, 0.1 + 0.08 * (i % 2)).at(x, 0.38, 0.1).paint(("glimCapDark", "nightDeep")[i % 2])
    m.box(9.6, 0.14, 0.24).at(0, 0.4, 0.13).paint("clothPurple")
    m.box(2.2, 0.7, 0.06).at(0, 2.2, 0.26).paint("nightDeep")
    m.box(0.5, 0.5, 0.05).at(0, 2.3, 0.3).turn(0).paint(PURPLE).use("lamp")
    m.box(0.3, 0.3, 0.05).at(0, 2.4, 0.33).paint("nightDeep")


# --- The Quiet Room -----------------------------------------------------------------------------


@here("quiet-book")
def quiet_book(m, v):
    """The book of everybody's other name, on a stand, with a clasp that is shut."""
    m.box(0.9, 0.14, 0.7).paint("stormSlateDeep")
    m.box(0.3, 0.9, 0.3).at(0, 0.1, 0).paint(DARK)
    with m.group() as open_book:
        m.box(1.15, 0.08, 0.76).paint("inkRed")
        for x in (-0.28, 0.28):
            m.box(0.5, 0.09, 0.66).at(x, 0.06, 0).tilt(z=5 if x < 0 else -5).paint("ivoryLight")
            for k in range(5):
                m.box(0.34 - 0.05 * (k % 2), 0.015, 0.03).at(x, 0.155, -0.24 + k * 0.11).paint("nightDeep")
    open_book.at(0, 1.0, 0).tilt(x=20)
    m.box(0.06, 1.3, 0.06).at(0.62, 0.9, -0.3).paint("iron")
    m.box(0.5, 0.06, 0.06).at(0.4, 2.2, -0.3).paint("iron")
    m.pyramid(0.5, 0.26, 0.5).at(0.16, 1.98, -0.24).paint("glimCapDark")
    m.box(0.26, 0.12, 0.26).at(0.16, 1.88, -0.24).paint("lampPaper").use("lamp")
    m.light(0.16, 1.7, -0.1)
    m.stands(1.2, 0.9)


@here("quiet-chair")
def quiet_chair(m, v):
    """A chair with felt on its feet."""
    for x in (-0.3, 0.3):
        for z in (-0.28, 0.28):
            m.box(0.09, 0.4, 0.09).at(x, 0.05, z).paint(DARK)
            m.box(0.13, 0.06, 0.13).at(x, 0, z).paint("feltRed")
    m.box(0.76, 0.12, 0.72).at(0, 0.42, 0).paint("clothPurple")
    m.box(0.76, 0.9, 0.12).at(0, 0.5, -0.34).paint(DARK)
    m.box(0.6, 0.7, 0.06).at(0, 0.62, -0.27).paint("clothPurple")
    m.stands(0.9)


@here("quiet-shelves", sits="wall")
def quiet_shelves(m, v):
    """Boxes with a label each, and on each label a name crossed out."""
    m.box(2.1, 2.5, 0.08).at(0, 0.2, 0.04).paint("stormSlateDeep")
    for row in range(4):
        y = 0.3 + row * 0.6
        m.box(2.2, 0.07, 0.42).at(0, y, 0.22).paint("stormPlankDark")
        for i in range(4):
            if (row * 3 + i) % 6 == 5:
                continue
            m.box(0.42, 0.4, 0.32).at(-0.77 + i * 0.51, y + 0.07, 0.22).paint(("bogWood", "wreckHull", "giantHairDark")[(row + i) % 3])
            m.box(0.24, 0.13, 0.02).at(-0.77 + i * 0.51, y + 0.2, 0.385).paint("ivoryLight")
            m.box(0.18, 0.025, 0.015).at(-0.77 + i * 0.51, y + 0.25, 0.4).paint("inkRed")


