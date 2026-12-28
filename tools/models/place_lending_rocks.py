"""
The Lending Rocks (task 5.12): a sea stack whose beds lie like great books on a pile, with a small
lit house on the topmost and a door at its foot. What is within is in inside_lending.py. The
outline is game data in packages/content/src/places/lendingRocks.json; what stands where is in
lendingRocks.ts beside it.
"""

import math

from kit import grow, model
from near_kit import outline, sea_floor, shapes

LAWN = 0.95
ROCKS = shapes("lendingRocks")


def rocks(name, variants=1, sits="ground"):
    return model(name, "islet-lending-rocks", variants=variants, sits=sits)


@rocks("isle-lending-rocks", sits="water")
def isle(m, v):
    """A shelf of grey-green rock, cut flat by the sea, with thin turf on it and a path of slabs to the door."""
    edge = outline(ROCKS["outer"])
    sea_floor(m, edge, 2.2, 6.0, "seabed", "seabedDeep")
    m.land(m.uneven(grow(edge, 0.7), 4, 0.25), 0.12, -1.8, 1.2).paint("stormSlateDark")
    m.land(m.uneven(grow(edge, 0.2), 4, 0.15), 0.56, -0.4, 0.4).paint("stormSlateLight")
    m.land(edge, LAWN, 0.4, 0.15).paint("stormSlateTop")
    m.land(m.uneven(grow(edge, -1.1), 3, 0.35), LAWN + 0.05, 0.5).paint("mossBlue")
    for x, z, w, d, turn in ((0, 8.0, 2.2, 1.1, 2), (0.2, 6.7, 2.0, 1.1, -5), (-0.1, 5.4, 2.1, 1.1, 4), (0.1, 4.1, 2.3, 1.2, -2)):
        m.box(w, 0.12, d).turn(turn).at(x, LAWN - 0.02, z).paint("rockLight")
    for i in range(9):
        a = i * 2.4 + 0.5
        r = 6.0 + (i % 3) * 0.5
        x, z = math.cos(a) * r, math.sin(a) * r * 0.86
        if abs(x) < 2 and z > 0:
            continue
        m.pyramid(0.22, 0.4 + 0.1 * (i % 3), 0.22).at(x, LAWN, z).paint(("fenMossSun", "mossBlueDark")[i % 2])


#: The beds of the stack from the foot up: width, height, depth, turn, and the colours of cover and spine.
BEDS = (
    (8.6, 1.5, 7.6, 3, "stormSlate", "stormSlateDark"),
    (7.7, 1.1, 6.8, -5, "slateViolet", "inkDark"),
    (7.9, 0.9, 6.3, 6, "mossBlue", "mossBlueDark"),
    (6.6, 1.3, 5.9, -3, "bluffRock", "bluffRockDark"),
    (6.0, 0.8, 5.0, 8, "stormSlateLight", "stormSlateDark"),
    (5.0, 1.0, 4.5, -7, "foundryBrick", "foundryBrickDark"),
)


@rocks("lending-stack")
def stack(m, v):
    """Six beds of rock, each with a hard cover above and below, a rounded back, and between them pale stone in leaves."""
    y = 0.0
    for i, (w, h, d, turn, cover, spine) in enumerate(BEDS):
        with m.group() as bed:
            m.box(w, 0.2, d).paint(cover)
            m.box(w, 0.2, d).at(0, h - 0.2, 0).paint(cover)
            m.box(w - 0.5, h - 0.4, d - 0.4).at(0.05, 0.2, 0).paint("ivoryShade")
            for k in range(1, 3):
                m.box(w - 0.44, 0.05, d - 0.34).at(0.05, 0.2 + (h - 0.4) * k / 3, 0).paint("ivoryDark")
            side = -1 if i % 2 else 1
            m.box(0.34, h, d + 0.02).at(-side * (w / 2 - 0.1), 0, 0).paint(spine)
            for z in (-d * 0.3, d * 0.3):
                m.box(0.08, h + 0.04, 0.3).at(-side * (w / 2 + 0.08), -0.02, z).paint("crownGoldDark")
        bed.turn(turn).at(0, y, 0)
        y += h
    m.stands(8.4, 8.0)


@rocks("lending-house")
def house(m, v):
    """The way in, let into the lowest two beds, and the house on the topmost: they stand where the stack does."""
    y = sum(bed[1] for bed in BEDS)
    m.box(1.9, 2.5, 0.5).at(0, 0, 3.72).paint("stormSlateDark")
    m.box(1.4, 2.16, 0.12).at(0, 0, 3.98).paint("steamGreen")
    m.box(0.06, 2.1, 0.05).at(0, 0, 4.05).paint("steamDark")
    for x in (-0.36, 0.36):
        m.box(0.42, 0.5, 0.04).at(x, 1.4, 4.05).paint("windowLit").use("window")
    m.ball(0.07).at(0.14, 0.95, 4.07).paint("brass")
    m.box(2.2, 0.2, 0.8).at(0, 2.5, 3.8).paint("bluffRockDark")
    m.box(2.3, 0.14, 0.7).at(0, 0, 4.2).paint("rockLight")
    # The house on the topmost, no larger than a reading room needs, with a chimney.
    with m.group() as cottage:
        m.box(2.9, 1.7, 2.3).paint("wall")
        m.box(3.0, 0.16, 2.4).paint("plankDark")
        for x in (-1.4, 1.4):
            m.box(0.14, 1.7, 2.36).at(x, 0, 0).paint("plankDark")
        m.prism(3.5, 1.4, 2.9).at(0, 1.7, 0).paint("roofBlue")
        m.box(0.5, 1.1, 0.5).at(0.9, 2.1, -0.5).paint("foundryBrick")
        for x in (-0.7, 0.7):
            m.box(0.78, 0.86, 0.08).at(x, 0.5, 1.15).paint("plankDark")
            m.box(0.6, 0.68, 0.1).at(x, 0.59, 1.16).paint("windowLit").use("window")
            m.box(0.05, 0.68, 0.12).at(x, 0.59, 1.16).paint("plankDark")
        m.box(0.9, 0.5, 0.06).at(0, 1.86, 1.46).paint("paintWhite")
        m.box(0.06, 0.42, 0.08).at(0, 1.9, 1.47).paint("clothNavy")
    cottage.turn(-4).at(0.1, y, 0.2)
    m.light(0, 2.4, 4.4)
    m.stands()


@rocks("rocks-lamp")
def rocks_lamp(m, v):
    """A reading lamp on a post, bent over the path as over a page."""
    m.cylinder(0.24, 0.16, 7).paint("iron")
    m.cylinder(0.08, 2.0, 6).paint("iron")
    m.box(0.7, 0.09, 0.09).at(0.3, 1.96, 0).paint("iron")
    m.cylinder(0.36, 0.3, 8, 0.12).at(0.62, 1.72, 0).paint("steamGreen")
    m.ball(0.13).at(0.62, 1.56, 0).paint("lantern").use("lamp")
    m.light(0.62, 1.6, 0)
    m.stands(0.4)


@rocks("rocks-sign")
def rocks_sign(m, v):
    """A slate with a great deal on it, all of it underlined."""
    for x in (-0.6, 0.6):
        m.box(0.12, 1.7, 0.12).at(x, 0, 0).paint("plankDark")
    m.box(1.6, 1.0, 0.1).at(0, 0.66, 0.05).paint("stormSlateDeep")
    m.box(1.7, 0.1, 0.16).at(0, 1.64, 0.05).paint("woodPale")
    for i, w in enumerate((1.0, 1.3, 1.1, 0.7)):
        m.box(w, 0.07, 0.03).at(-0.65 + w / 2, 1.44 - i * 0.21, 0.11).paint("paintWhite")
        m.box(w, 0.025, 0.03).at(-0.65 + w / 2, 1.38 - i * 0.21, 0.11).paint("paintRed")
    m.stands(1.5, 0.3)


@rocks("rocks-trolley")
def rocks_trolley(m, v):
    """A book trolley with an oilcloth over the top shelf. A gull has made itself at home on it."""
    for y in (0.3, 0.92):
        m.box(1.7, 0.08, 0.7).at(0, y, 0).paint("plank")
    for x in (-0.82, 0.82):
        for z in (-0.3, 0.3):
            m.box(0.08, 1.3, 0.08).at(x, 0.14, z).paint("plankDark")
            m.cylinder(0.12, 0.07, 7).tilt(x=90).at(x, 0.12, z).paint("iron")
    for i, (w, h, c) in enumerate(((0.2, 0.44, "canvasRed"), (0.16, 0.5, "canvasBlue"), (0.24, 0.4, "clothMustard"), (0.18, 0.48, "steamGreen"), (0.2, 0.42, "clothPurple"), (0.22, 0.5, "canvasRed"))):
        m.box(w, h, 0.42).at(-0.66 + i * 0.25, 0.38, 0).paint(c)
    m.box(1.8, 0.34, 0.8).at(0, 1.0, 0).bevel(0.08).paint("fenMoss")
    m.box(0.5, 0.3, 0.84).at(-0.66, 0.78, 0).paint("fenMoss")
    m.ball(0.17).scale(0.8, 0.8, 1.3).at(0.4, 1.32, 0).paint("snow")
    m.box(0.3, 0.06, 0.34).at(0.4, 1.5, -0.05).paint("rockLight")
    m.ball(0.1).at(0.4, 1.56, 0.2).paint("snow")
    m.box(0.05, 0.04, 0.12).at(0.4, 1.63, 0.34).paint("coralOrange")
    m.stands(1.8, 0.8)


@rocks("rocks-slab", variants=2)
def rocks_slab(m, v):
    """A leaf or two that have come off the pile."""
    for i, (w, d, turn, c) in enumerate(((2.2, 1.6, 0, "stormSlate"), (1.8, 1.4, 14, "ivoryShade"), (1.9, 1.2, -9, ("mossBlue", "slateViolet")[v]))[: 2 + v]):
        m.box(w, 0.3, d).turn(turn).tilt(z=3 * i).at(0.1 * i, i * 0.27, 0).paint(c)
    m.rock(0.4).at(1.2, 0, 0.6).paint("stormSlateLight")
    m.stands(2.0, 1.4)


@rocks("rocks-skerry", sits="water")
def rocks_skerry(m, v):
    """Two books of stone that slid off long ago, and the sea going over the lower."""
    m.land(m.uneven([(-2.6, -1.8), (2.4, -1.9), (2.7, 1.6), (-2.3, 2.0)], 2, 0.2), 0.5, -1.8, 0.9).paint("stormSlateDark")
    for w, d, y, turn, lean, c in ((3.4, 2.6, 0.4, 12, 7, "stormSlate"), (2.8, 2.1, 1.0, -16, 11, "slateViolet")):
        with m.group() as book:
            m.box(w, 0.14, d).paint(c)
            m.box(w - 0.3, 0.34, d - 0.24).at(0, 0.14, 0).paint("ivoryShade")
            m.box(w, 0.14, d).at(0, 0.48, 0).paint(c)
        book.turn(turn).tilt(z=lean).at(0, y, 0)
