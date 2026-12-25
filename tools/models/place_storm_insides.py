"""
What lies indoors in Lee Harbour (task 5.22): the room of the candle that has
never gone out, the inn where everything is screwed down, and the inner side
of the crown's own rim. Outlines are in
packages/content/src/insides/stormInsides.json, and what stands where in
stormInsides.ts beside it.
"""

import math

from insides import Room, THICK, boards, model, plain, tiles

FILE = "stormInsides.json"
GROUP = "inside-storm"


def thing(name, variants=1, sits="ground"):
    return model(name, GROUP, variants=variants, sits=sits)


def screw(m, x, y, z):
    """A brass head with a slot in it. There are a great many."""
    m.cylinder(0.07, 0.04, 6).at(x, y, z).paint("brass")
    m.box(0.1, 0.02, 0.025).turn(m.between(0, 180)).at(x, y + 0.04, z).paint("bronzeDark")


def rim_wall(m, long, high, edge):
    """Gold, twice as thick as it looks from outside, in ribs, with a dark seam at the floor."""
    wide = long + THICK * 0.8
    m.box(wide, high, THICK).at(0, 0, -THICK / 2).paint("crownGoldDark")
    count = max(1, round(long / 1.1))
    each = long / count
    for i in range(count):
        x = -long / 2 + (i + 0.5) * each
        m.box(each - 0.14, high - 0.5, 0.1).at(x, 0.3, 0.05).paint(("crownGold", "crownGoldPale")[(i + edge.way) % 2])
    m.box(long, 0.26, 0.14).at(0, 0, 0.07).paint("wetCopperDark")
    m.box(wide, 0.14, THICK + 0.1).at(0, high, -THICK / 2).paint("crownGoldLight")


candle = Room(FILE, "candle-room", GROUP)
candle.floor(tiles(("canvasBlue", "clothNavy", "inkIndigo"), 1.1), stub="stormSlateLight", under="stormSlateDeep")
candle.walls(plain("canvasBlue", "clothNavy", "sunGold", band="lampPaper"))

battened = Room(FILE, "battened-room", GROUP)
battened.floor(boards(("stormPlank", "stormPlankPale", "stormPlank"), 0.5), stub="wetCopper", under="stormSlateDeep")
battened.walls(plain("copperGreen", "wetCopperDark", "paintWhite", band="canvasRed"))

under = Room(FILE, "under-the-wall", GROUP)
under.floor(tiles(("crownGoldDark", "bronze", "crownGoldDark"), 1.5, 0.08), stub="crownGold", under="stormSlateDeep")
under.walls(rim_wall)


@thing("storm-mat", 2)
def storm_mat(m, v):
    """A mat to drip on."""
    a, b = (("clothMustard", "rope"), ("canvasRed", "canvas"))[v]
    m.box(1.3, 0.04, 0.8).paint(a)
    for x in (-0.4, 0, 0.4):
        m.box(0.16, 0.05, 0.8).at(x, 0, 0).paint(b)


# --- The candle --------------------------------------------------------------------------


@thing("first-candle")
def first_candle(m, v):
    """The candle: as thick as a barrel by now, on three hundred years of its own wax."""
    m.cylinder(1.0, 0.16, 10).paint("wetCopperDark")
    m.lathe([(0.92, 0), (0.86, 0.2), (0.6, 0.34), (0.5, 0.7)], 10).at(0, 0.16, 0).paint("lampPaper")
    m.lathe([(0.46, 0), (0.4, 0.9), (0.43, 1.0)], 9).at(0, 0.7, 0).paint("paintWhite")
    for i in range(7):
        a = math.radians(i * 51 + 12)
        long = (0.5, 0.86, 0.34)[i % 3]
        m.box(0.13, long, 0.13).at(0.42 * math.sin(a), 1.66 - long, 0.42 * math.cos(a)).paint("lampPaper")
        m.ball(0.1, 1).at(0.44 * math.sin(a), 1.66 - long, 0.44 * math.cos(a)).paint("lampPaper")
    m.box(0.05, 0.2, 0.05).at(0, 1.7, 0).paint("voidBlack")
    m.cone(0.17, 0.5, 6).at(0, 1.84, 0).paint("lampYellow").use("flame")
    m.cone(0.09, 0.26, 6).at(0, 1.84, 0.09).paint("sparkWhite").use("flame")
    m.light(0, 2.2, 0.5)


@thing("candle-chair")
def candle_chair(m, v):
    """A chair with a great many cushions and a cup beside it. One can see for how long she only wanted a look."""
    for x in (-0.36, 0.36):
        for z in (-0.32, 0.32):
            m.box(0.1, 0.44, 0.1).at(x, 0, z).paint("stormPlankDark")
    m.box(0.9, 0.12, 0.8).at(0, 0.42, 0).paint("stormPlank")
    m.box(0.9, 1.0, 0.12).tilt(x=-8).at(0, 0.5, -0.38).paint("stormPlank")
    for i, colour in enumerate(("canvasRed", "sunGold", "clothTeal", "paintWhite")):
        m.box(0.76 - i * 0.03, 0.12, 0.66).turn((i % 2 * 2 - 1) * 5).at(0, 0.54 + i * 0.12, 0.02).paint(colour)
    m.box(0.6, 0.5, 0.12).tilt(x=-8).at(0, 1.0, -0.28).paint("canvasRed")
    m.cylinder(0.22, 0.5, 7).at(0.8, 0, 0.1).paint("barrel")
    m.cylinder(0.08, 0.13, 7).at(0.8, 0.5, 0.1).paint("paintWhite")


@thing("candle-ends")
def candle_ends(m, v):
    """A shelf of the ends of all the candles that were lit from it."""
    m.box(2.2, 0.1, 0.5).at(0, 0.0, 0).paint("stormPlankDark")
    m.box(2.2, 0.08, 0.5).at(0, 0.8, 0).paint("stormPlank")
    for s in (-1, 1):
        m.box(0.1, 1.5, 0.5).at(s * 1.05, 0, 0).paint("stormPlankDark")
    colours = ("lampPaper", "canvasRed", "paintWhite", "sunGold", "clothTeal", "lampPaper", "paintRed")
    for j, y in enumerate((0.1, 0.88)):
        for i in range(7):
            high = 0.14 + 0.09 * ((i * 3 + j) % 4)
            m.cylinder(0.09, high, 6).at(-0.84 + i * 0.28, y, 0.04).paint(colours[(i + j * 3) % 7])
            m.box(0.03, 0.07, 0.03).at(-0.84 + i * 0.28, y + high, 0.04).paint("voidBlack")


@thing("quay-boots")
def quay_boots(m, v):
    """A pair of boots by the door that have never been outside, with the paper still in them."""
    m.box(0.8, 0.05, 0.5).paint("rope")
    for x in (-0.18, 0.18):
        m.box(0.24, 0.14, 0.5).at(x, 0.05, 0.04).paint("lampYellow")
        m.box(0.24, 0.42, 0.26).at(x, 0.16, -0.08).paint("lampYellow")
        m.box(0.2, 0.12, 0.2).tilt(z=9).at(x, 0.56, -0.08).paint("paintWhite")
        m.box(0.27, 0.06, 0.53).at(x, 0.04, 0.04).paint("clothMustard")


# --- The inn -------------------------------------------------------------------------------


@thing("battened-table", 2)
def battened_table(m, v):
    """A table and two stools with their feet in brass, a cloth that is nailed on, and soup that stays where it is."""
    m.cylinder(0.34, 0.08, 8).paint("brass")
    m.cylinder(0.13, 0.72, 8).at(0, 0.06, 0).paint("stormPlankDark")
    m.cylinder(0.84, 0.09, 10).at(0, 0.76, 0).paint("stormPlank")
    m.cylinder(0.74, 0.03, 10).at(0, 0.84, 0).paint(("canvasRed", "canvasBlue")[v])
    for i in range(6):
        a = math.radians(i * 60 + 10)
        screw(m, 0.66 * math.sin(a), 0.87, 0.66 * math.cos(a))
    for x, z in ((-0.3, 0.12), (0.3, -0.1)):
        m.lathe([(0.1, 0), (0.19, 0.12)], 8).at(x, 0.87, z).paint("paintWhite")
        m.cylinder(0.15, 0.02, 8).at(x, 0.97, z).paint(("coralOrange", "fenMossSun")[v])
    if v == 0:
        m.cylinder(0.07, 0.3, 6).at(0.02, 0.87, 0.36).paint("glassDeep")
    else:
        m.box(0.3, 0.14, 0.2).at(0.04, 0.87, 0.38).paint("woodPale")
    for a in (70, 250):
        t = math.radians(a + v * 40)
        x, z = 1.2 * math.sin(t), 1.2 * math.cos(t)
        m.cylinder(0.24, 0.06, 7).at(x, 0, z).paint("brass")
        m.cylinder(0.09, 0.42, 6).at(x, 0.05, z).paint("stormPlankDark")
        m.cylinder(0.3, 0.1, 8).at(x, 0.45, z).paint("stormPlankPale")


@thing("battened-stove")
def battened_stove(m, v):
    """An iron stove, bolted down, its pot bolted to it, and the lid tied."""
    m.box(1.2, 0.1, 1.0).paint("stormSlateDark")
    m.box(0.9, 0.86, 0.72).at(0, 0.1, 0).paint("iron")
    m.box(0.42, 0.34, 0.06).at(0, 0.34, 0.36).paint("lampYellow").use("flame")
    for x in (-0.12, 0.12):
        m.box(0.06, 0.34, 0.09).at(x, 0.34, 0.36).paint("iron")
    m.box(1.0, 0.09, 0.82).at(0, 0.94, 0).paint("bronzeDark")
    m.lathe([(0.24, 0), (0.32, 0.12), (0.28, 0.36)], 8).at(-0.14, 1.02, 0.04).paint("canvasRed")
    m.cylinder(0.3, 0.06, 8).at(-0.14, 1.38, 0.04).paint("roofDark")
    m.box(0.7, 0.04, 0.05).at(-0.14, 1.44, 0.04).paint("rope")
    m.cylinder(0.12, 1.7, 7).at(0.28, 1.0, -0.2).paint("iron")
    for x in (-0.5, 0.5):
        for z in (-0.4, 0.4):
            screw(m, x, 0.1, z)
    m.light(0, 0.7, 0.45)


@thing("guest-chair")
def guest_chair(m, v):
    """The chair of the gentleman who could not be got out until eleven, with two straps, and a book on a chain."""
    for x in (-0.38, 0.38):
        for z in (-0.34, 0.34):
            m.box(0.12, 0.4, 0.12).at(x, 0, z).paint("stormPlankDark")
            screw(m, x * 1.32, 0, z * 1.32)
    m.box(0.98, 0.2, 0.86).at(0, 0.38, 0).paint("clothMustard")
    m.box(0.98, 0.96, 0.2).tilt(x=-7).at(0, 0.54, -0.4).paint("clothMustard")
    for s in (-1, 1):
        m.box(0.18, 0.36, 0.84).at(s * 0.46, 0.5, 0.02).paint("canvasRed")
    for y in (0.72, 1.06):
        m.box(0.98, 0.08, 0.05).at(0, y, -0.24).paint("bootLeather")
    m.box(0.14, 0.13, 0.06).at(0.1, 0.7, -0.2).paint("brass")
    m.box(0.3, 0.08, 0.38).turn(14).at(0, 0.58, 0.12).paint("canvasBlue")


@thing("battened-wall", sits="wall")
def battened_wall(m, v):
    """What hangs there is screwed there: a clock, six cups, a picture of a calm sea, and the long screwdriver."""
    m.box(1.7, 0.09, 0.22).at(-2.0, 1.5, 0.11).paint("stormPlankDark")
    for i in range(6):
        m.box(0.17, 0.18, 0.17).at(-2.65 + i * 0.26, 1.24, 0.14).paint(("paintWhite", "canvasRed", "sunGold")[i % 3])
    m.box(1.3, 0.92, 0.07).at(0, 1.3, 0.04).paint("crownGold")
    m.box(1.12, 0.36, 0.05).at(0, 1.76, 0.07).paint("cloudWhite")
    m.box(1.12, 0.38, 0.05).at(0, 1.39, 0.07).paint("poolTurquoise")
    m.box(0.2, 0.14, 0.03).at(0.24, 1.72, 0.1).paint("paintWhite")
    for x in (-0.6, 0.6):
        for y in (1.34, 2.16):
            m.cylinder(0.06, 0.06, 6).tilt(x=90).at(x, y, 0.08).paint("brass")
    m.cylinder(0.36, 0.1, 10).tilt(x=90).at(1.5, 1.8, 0.06).paint("wetCopper")
    m.cylinder(0.28, 0.06, 10).tilt(x=90).at(1.5, 1.8, 0.12).paint("paintWhite")
    m.box(0.04, 0.22, 0.03).at(1.5, 1.8, 0.17).paint("inkIndigo")
    m.box(0.16, 0.04, 0.03).at(1.57, 1.78, 0.17).paint("inkIndigo")
    m.box(1.3, 0.06, 0.06).at(2.9, 1.62, 0.08).paint("rockLight")
    m.box(0.4, 0.14, 0.12).at(3.6, 1.58, 0.08).paint("paintRed")


# --- Under the breakwater -----------------------------------------------------------------------


@thing("rim-stone", 2)
def rim_stone(m, v):
    """A gem of the crown from behind, where nobody was meant to look: its setting, and the claws that hold it."""
    main, glow = (("basinDeep", "sparkAqua"), ("stormGem", "poolTurquoise"))[v]
    m.box(1.3, 0.24, 0.9).paint("wetCopperDark")
    m.lathe([(0.44, 0), (0.62, 0.4), (0.62, 0.9), (0.3, 1.4)], 6).at(0, 0.24, 0).paint(main)
    m.lathe([(0.2, 0), (0.3, 0.3), (0.12, 0.62)], 6).at(0, 0.6, 0.42).paint(glow).use("flame")
    for s in (-1, 1):
        for z in (-0.3, 0.3):
            m.box(0.14, 1.1, 0.14).tilt(z=s * 8).at(s * 0.62, 0.2, z).paint("crownGoldLight")
            m.box(0.32, 0.14, 0.14).at(s * 0.46, 1.26, z).paint("crownGoldLight")
    m.light(0, 1.0, 0.7)


@thing("rim-lining", sits="wall")
def rim_lining(m, v):
    """What the crown is lined with: felt, folded over twice so that it would fit, and a frill along the edge."""
    m.box(5.4, 1.7, 0.16).at(0, 0.9, 0.08).paint("feltRed")
    m.box(5.4, 0.5, 0.24).at(0, 2.1, 0.12).paint("canvasRed")
    # The tuck: a whole finger of it, in stitches as long as an arm.
    for i in range(9):
        m.box(0.09, 0.34, 0.06).tilt(z=24).at(-2.4 + i * 0.6, 2.18, 0.26).paint("paintWhite")
    for i in range(18):
        x = -2.55 + i * 0.3
        m.box(0.27, 0.42, 0.1).tilt(x=(12, -12)[i % 2]).at(x, 0.56, 0.16 + (i % 2) * 0.06).paint(("paintWhite", "blossomLight")[i % 2])
    m.box(5.4, 0.08, 0.2).at(0, 0.96, 0.12).paint("sunGold")
    # A name tape, sewn in. The name has been washed too often.
    m.box(1.1, 0.34, 0.05).at(1.5, 1.4, 0.18).paint("paintWhite")
    for x, w in ((1.2, 0.2), (1.46, 0.12), (1.74, 0.26)):
        m.box(w, 0.07, 0.03).at(x, 1.53, 0.21).paint("inkRed")


@thing("rim-shells")
def rim_shells(m, v):
    """What the seventh has left in there over the years, all in one corner: shells, a clog, and nine hats."""
    for i, (x, z, r) in enumerate(((-0.5, 0.1, 0.2), (-0.1, 0.34, 0.15), (0.42, 0.2, 0.22), (0.1, -0.2, 0.18))):
        m.lathe([(r, 0), (r * 0.8, r * 0.7), (0.02, r * 1.2)], 6).at(x, 0, z).paint(("coralOrange", "ivoryLight", "wallPink", "sunGold")[i])
    y = 0.0
    for i, colour in enumerate(("canvasRed", "clothMustard", "clothTeal", "lampYellow", "canvasBlue")):
        m.cylinder(0.3, 0.05, 8).tilt(z=(6, -7, 4, -5, 8)[i]).at(0.62, y, -0.24).paint(colour)
        m.cylinder(0.17, 0.17, 8).tilt(z=(6, -7, 4, -5, 8)[i]).at(0.62, y + 0.04, -0.24).paint(colour)
        y += 0.17
    m.box(0.2, 0.12, 0.42).turn(30).at(-0.56, 0, -0.34).paint("glassGreen")
