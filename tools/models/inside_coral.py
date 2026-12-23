"""
What lies inside Coral Steps (task 5.7): the cup maker's house, the papered
stair behind her kiln, the Scullery at its foot with a sink the size of a pond,
the high shelf over it, and the painter's room on the second step. Outlines are
in packages/content/src/insides/coralInsides.json, and what stands where in
coralInsides.ts beside it.

In the house everything is a person's size. In the Scullery only the people are.
"""

import math

from coral_steps import GROUP as STEPS
from insides import Room, THICK, boards, model, plain, studs, tiled, tiles

GROUP = "inside-coral"
FILE = "coralInsides.json"


def here(name, variants=1, sits="ground"):
    return model(name, GROUP, variants=variants, sits=sits)


def steps(name, variants=1, sits="ground"):
    return model(name, STEPS, variants=variants, sits=sits)


# --- A cup, which half of all this is about ------------------------------------------

GLAZES = ("paintBlue", "poolTurquoise", "coralOrange", "sunGold", "blossom", "clothPurple")


def mug(m, x, y, z, glaze, size=1.0, turn=0):
    """A cup for a shelf full of them: as few corners as will do."""
    with m.group() as one:
        m.lathe([(0.08, 0), (0.125, 0.1)], 5).paint("porcelain")
        m.lathe([(0.13, 0.08), (0.15, 0.18)], 5).paint(glaze)
        m.box(0.08, 0.09, 0.03).at(0.17, 0.05, 0).paint(glaze)
    one.scale(size).turn(turn).at(x, y, z)


def cup(m, x, y, z, glaze="paintBlue", size=1.0, turn=0, band="porcelain", sides=7):
    """A small round cup with a handle, its foot at the spot given."""
    with m.group() as one:
        m.lathe([(0.07, 0), (0.12, 0.05), (0.14, 0.17)], sides).paint(band)
        m.lathe([(0.143, 0.1), (0.15, 0.17), (0.12, 0.175)], sides).paint(glaze)
        m.box(0.09, 0.09, 0.03).at(0.17, 0.05, 0).paint(glaze)
    one.scale(size).turn(turn).at(x, y, z)


# --- The shells ----------------------------------------------------------------------

house = Room(FILE, "cup-house", GROUP)
house.floor(boards(("plank", "crate", "plankDark", "crateDark"), wide=0.46), stub="kilnBrick", under="post")
house.walls(studs("wallYellow", "post", "door"))

stair = Room(FILE, "cup-stair", GROUP)
stair.floor(tiles(("ivoryShade", "ivoryWet", "rock"), 0.8), stub="ivoryWet", under="post")
stair.walls(plain("ivoryWet", "rockDark", "ivoryShade", foot_high=0.4))


def flower(m, x, y, z, size):
    """What is painted on a great tile: a fish, or a flower of eight."""
    if (round(x * 10) + round(y * 10)) % 2:
        m.box(size * 0.4, size * 0.2, 0.02).at(x, y - size * 0.1, z).paint("serpentSheen")
        m.box(size * 0.13, size * 0.26, 0.02).at(x - size * 0.27, y - size * 0.13, z).paint("serpentSheen")
        return
    m.box(size * 0.4, size * 0.4, 0.02).at(x, y - size * 0.2, z).paint("serpentSheen")
    m.box(size * 0.4, size * 0.4, 0.02).tilt(z=45).at(x + size * 0.141, y - size * 0.141, z + 0.006).paint("serpentSheen")
    m.box(size * 0.16, size * 0.16, 0.02).at(x, y - size * 0.08, z + 0.014).paint("ghostPath")


scullery = Room(FILE, "scullery", GROUP)
scullery.floor(
    tiles(("inkIndigo", "serpentMid", "inkIndigo", "ghostCloth"), 1.5, gap=0.07),
    stub="ghostCloth",
    under="belowRock",
    rim="porcelain",
)
scullery.walls(tiled(("inkIndigo", "serpentMid", "inkIndigo", "ghostCloth"), "belowRock", "ghostWall", 1.45, flower))

shelf = Room(FILE, "high-shelf", GROUP)
shelf.floor(boards(("ivoryCool", "porcelainShade", "ivoryCool"), wide=1.35, gap=0.07), stub="ghostWall", under="belowRock")
shelf.walls(plain("ghostCloth", "inkIndigo", "ghostWall", foot_high=0.9))

studio = Room(FILE, "studio", GROUP)
studio.floor(boards(("woodPale", "crate", "woodPale", "ivoryDark"), wide=0.44, along="z"), stub="ivoryLight", under="post")
studio.walls(plain("paintWhite", "wallBlue", "woodPale", foot_high=0.7))

nook = Room(FILE, "behind-the-picture", GROUP)
nook.floor(boards(("fenDeck", "fenWood", "fenDeck"), wide=0.4), stub="fenWood", under="bogWood")
nook.walls(studs("ghostPath", "fenWood", "fenDeck", every=1.5))


# --- Ways on that are in a wall one does not see ------------------------------------------


@here("way-mat")
def way_mat(m, v):
    """The mat before a door in the near wall, and the day that comes in under it."""
    m.box(1.7, 0.02, 0.5).at(0, 0, 0.42).paint("sparkWhite")
    m.box(1.4, 0.05, 0.75).paint("rope")
    for x in (-0.6, 0.6):
        m.box(0.1, 0.055, 0.75).at(x, 0, 0).paint("roof")


@here("crawl-hole", sits="wall")
def crawl_hole(m, v):
    """A gap where a tile has come away, with green daylight in it."""
    m.box(1.2, 1.3, 0.05).at(0, 0, 0.04).paint("belowRock")
    m.box(0.86, 1.0, 0.04).at(0, 0, 0.08).paint("leavesLight").use("flame")
    m.box(0.5, 0.5, 0.03).at(0.05, 0, 0.11).paint("blossomLight").use("flame")


@here("green-light")
def green_light(m, v):
    """What comes in by it: a streak of day on the floor and a trickle of water, along -x."""
    for i, (long, wide, colour) in enumerate(((1.0, 1.3, "poolFilm"), (0.9, 0.9, "poolMint"), (0.7, 0.5, "poolTurquoise"))):
        m.box(long, 0.02, wide).at(-0.3 - (0, 0.95, 1.75)[i], 0, 0).paint(colour)
    m.box(0.8, 0.5, 0.6).bevel(0.1).at(0.1, 0, 1.0).paint("ghostCloth")
    m.ball(0.16).at(-0.3, 0, -0.85).paint("leavesLight")


# --- The cup maker's house ------------------------------------------------------------


@here("cup-kiln")
def cup_kiln(m, v):
    """A round brick kiln with its mouth alight, its flue going up through the roof."""
    m.lathe([(1.02, 0), (1.06, 0.7), (0.9, 1.35), (0.5, 1.8)], 10).paint("kilnBrick")
    m.lathe([(1.09, 0.5), (1.1, 0.64)], 10).paint("roofDark")
    m.lathe([(0.98, 1.16), (0.95, 1.28)], 10).paint("roofDark")
    m.cylinder(0.34, 1.5, 8, top=0.28).at(0, 1.7, 0).paint("kilnBrick")
    m.cylinder(0.36, 0.14, 8).at(0, 2.5, 0).paint("roofDark")
    m.box(0.86, 0.92, 0.4).at(0, 0.02, 0.86).paint("rockDark")
    m.box(0.6, 0.66, 0.06).at(0, 0.12, 1.05).paint("lantern").use("flame")
    m.box(0.5, 0.3, 0.05).at(0, 0.12, 1.08).paint("coralOrange").use("flame")
    for x in (-0.15, 0.13):
        cup(m, x, 0.14, 1.1, "coralRed", 0.8, 40)
    m.light(0, 0.6, 1.5)
    # The iron door, swung back.
    m.box(0.7, 0.76, 0.06).turn(62).at(-0.62, 0.08, 1.32).paint("iron")


@here("hearth-step")
def hearth_step(m, v):
    m.box(2.1, 0.3, 0.42).at(0, 0, -0.2).paint("kilnBrick")
    m.box(2.1, 0.15, 0.42).at(0, 0, 0.2).paint("roofDark")


@here("throwing-wheel")
def throwing_wheel(m, v):
    """The wheel, with a cup coming up on it and slip all over."""
    for x in (-0.5, 0.5):
        m.box(0.12, 0.62, 0.9).at(x, 0, 0).paint("trunk")
    m.box(1.2, 0.1, 1.0).at(0, 0.6, 0).paint("crateDark")
    m.cylinder(0.44, 0.09, 12).at(0, 0.08, 0).paint("post")
    m.cylinder(0.06, 0.6, 6).at(0, 0.1, 0).paint("iron")
    m.cylinder(0.32, 0.07, 12).at(0, 0.72, 0).paint("ivoryDark")
    m.lathe([(0.16, 0.79), (0.1, 0.86), (0.17, 1.04), (0.16, 1.05)], 8).paint("skinTan")
    m.cylinder(0.15, 0.12, 7, top=0.17).at(0.42, 0.7, 0.32).paint("canvasBlue")
    for x, z in ((-0.42, 0.3), (-0.3, -0.34), (0.36, -0.3)):
        m.cylinder(0.09, 0.02, 6).at(x, 0.7, z).paint("ivoryDark")


@here("cup-table")
def cup_table(m, v):
    """Where they get their colour: pots of glaze, brushes, and a tray half done."""
    m.box(2.5, 0.1, 0.95).at(0, 0.76, 0).paint("woodPale")
    for x in (-1.12, 1.12):
        for z in (-0.36, 0.36):
            m.box(0.12, 0.76, 0.12).at(x, 0, z).paint("trunk")
    m.box(2.2, 0.08, 0.7).at(0, 0.2, 0).paint("crateDark")
    for i in range(3):
        m.cylinder(0.17, 0.26, 7).at(-0.8 + i * 0.75, 0.28, 0.02).paint(("roof", "canvasBlue", "ivoryDark")[i])
    m.box(1.15, 0.05, 0.62).at(-0.6, 0.86, 0).paint("crate")
    for i in range(4):
        for k in range(2):
            mug(m, -1.02 + i * 0.28, 0.91, -0.15 + k * 0.32, "paintBlue" if i < 2 or (i == 2 and k == 0) else "ivoryLight", 0.9, 30 * i)
    for i, colour in enumerate(("paintBlue", "poolTurquoise", "coralOrange")):
        m.cylinder(0.11, 0.17, 7, top=0.13).at(0.36 + i * 0.3, 0.86, -0.2).paint("ivoryLight")
        m.cylinder(0.11, 0.02, 7).at(0.36 + i * 0.3, 1.02, -0.2).paint(colour)
    for i in range(3):
        m.box(0.34, 0.03, 0.03).turn(14 * i - 10).at(0.6 + i * 0.06, 0.86, 0.12 + i * 0.09).paint("trunk")


@here("clay-tub")
def clay_tub(m, v):
    m.lathe([(0.44, 0), (0.55, 0.5), (0.55, 0.62)], 10).paint("barrel")
    for y in (0.1, 0.44):
        m.lathe([(0.5 + y * 0.08, y), (0.51 + y * 0.08, y + 0.07)], 10).paint("iron")
    m.ball(0.44).scale(1, 0.5, 1).at(0, 0.4, 0).paint("skinTan")
    m.box(0.5, 0.06, 0.34).turn(20).at(0.1, 0.76, 0.02).paint("canvas")


@here("rag-rug")
def rag_rug(m, v):
    for i, (r, colour) in enumerate(((1.15, "canvasBlue"), (0.92, "canvas"), (0.68, "roof"), (0.4, "canvas"))):
        m.cylinder(r, 0.02 + i * 0.008, 12).scale(1.25, 1, 0.9).paint(colour)


@here("cup-shelf", 2, sits="wall")
def cup_shelf(m, v):
    """Three long shelves of what she has made, blue upon blue; the shorter one holds jugs and seconds."""
    long = 3.6 if v == 0 else 2.4
    for x in (-long / 2 + 0.08, long / 2 - 0.08):
        m.box(0.12, 2.15, 0.42).at(x, 0, 0.21).paint("trunk")
    for y in (0.12, 0.76, 1.38, 2.0):
        m.box(long, 0.07, 0.44).at(0, y, 0.22).paint("crateDark")
    kinds = ("paintBlue", "canvasBlue", "paintBlue", "poolTurquoise", "canvasBlue")
    if v == 0:
        for row, y in enumerate((0.19, 0.83, 1.45, 2.07)):
            count = 9 - row % 2
            for i in range(count):
                if (row, i) in ((1, 6), (2, 2)):
                    continue
                mug(m, -1.5 + i * 3.0 / (count - 1), y, 0.24, kinds[(i + row * 2) % 5], 1.0 if row % 2 else 1.15, 20 * ((i + row) % 5) - 40)
        return
    for i, x in enumerate((-0.8, -0.1, 0.65)):
        with m.group() as jug:
            m.lathe([(0.14, 0), (0.24, 0.18), (0.13, 0.38), (0.17, 0.46)], 7).paint(("paintBlue", "ivoryLight", "canvasBlue")[i])
            m.lathe([(0.245, 0.15), (0.245, 0.22)], 7).paint(("ivoryLight", "paintBlue", "ivoryLight")[i])
            m.box(0.05, 0.22, 0.05).at(0.24, 0.16, 0).paint("ivoryLight")
        jug.at(x, 0.83, 0.23)
    for i in range(6):
        mug(m, -0.95 + i * 0.38, 1.45, 0.24, ("blossom", "sunGold", "poolTurquoise")[i % 3], 1, i * 50)
    for i in range(4):
        m.cylinder(0.2, 0.04, 9).at(-0.6, 0.19 + i * 0.05, 0.24).paint("ivoryLight" if i % 2 else "paintBlue")
    for i in range(3):
        m.box(0.3, 0.24, 0.3).at(0.1 + i * 0.36, 0.19, 0.22).paint(("canvas", "roof", "canvas")[i])


def papered(m, long, high, at=0.0):
    """Old striped paper, in lengths that do not quite meet."""
    count = max(1, round(long / 0.42))
    for i in range(count):
        x = -long / 2 + (i + 0.5) * long / count
        m.box(long / count - 0.02, high - 0.05 * (i % 2), 0.03).at(x, at, 0.015).paint("wallPink" if i % 2 else "blossomLight")


@here("back-door", sits="wall")
def back_door(m, v):
    """A door that somebody papered over long ago. The paper has given up on hiding it."""
    papered(m, 2.2, 2.5)
    m.box(1.2, 2.06, 0.07).at(0, 0, 0.02).paint("post")
    m.box(1.02, 1.96, 0.07).at(0, 0, 0.05).paint("clothTeal")
    for y in (0.28, 1.1):
        m.box(0.7, 0.62, 0.03).at(0, y, 0.12).paint("canvasBlue")
    m.ball(0.07).at(0.38, 0.92, 0.15).paint("brass")
    for x, y, long, lean in ((-0.42, 1.5, 0.7, 14), (0.3, 1.72, 0.44, -22), (-0.18, 1.86, 0.34, 6)):
        m.box(0.28, long, 0.03).tilt(z=lean, x=8).at(x, y - long * 0.3, 0.14).paint("wallPink" if x < 0 else "blossomLight")
    # It lets a line of cold light by, along its foot.
    m.box(1.0, 0.04, 0.05).at(0, 0, 0.11).paint("poolMint").use("flame")


# --- The papered stair ----------------------------------------------------------------


@here("cellar-flight")
def cellar_flight(m, v):
    """Down 1.6 m in nine, its top at z = 0. Worn in the middle."""
    count, tread, rise, wide = 9, 0.34, 1.6, 2.2
    each = rise / count
    for i in range(count):
        high = each * (count - i)
        m.box(wide, high, tread).at(0, 0, tread * (i + 0.5)).paint("ivoryShade" if i % 2 else "rockLight")
        m.box(0.8, 0.02, tread * 0.7).at(0.05, high - 0.01, tread * (i + 0.5)).paint("ivoryWet")


@here("torn-paper", sits="wall")
def torn_paper(m, v):
    papered(m, 2.6, 2.3, 0.35)
    for x, long in ((-0.8, 0.9), (0.45, 0.6)):
        m.box(0.4, long, 0.03).tilt(x=16).at(x, 1.9 - long, 0.12).paint("blossomLight")


@here("paper-roll")
def paper_roll(m, v):
    m.cylinder(0.12, 1.3, 7).tilt(z=8).paint("blossomLight")
    m.cylinder(0.11, 1.1, 7).tilt(z=-6, x=4).at(0.26, 0, 0.1).paint("wallPink")
    m.lathe([(0.2, 0), (0.24, 0.3)], 8).at(-0.1, 0, 0.42).paint("iron")
    m.box(0.06, 0.6, 0.06).tilt(z=20).at(-0.1, 0.12, 0.42).paint("woodPale")


@here("stair-lamp", sits="wall")
def stair_lamp(m, v):
    m.box(0.08, 0.5, 0.06).at(0, 1.3, 0.03).paint("iron")
    m.box(0.06, 0.06, 0.3).at(0, 1.72, 0.18).paint("iron")
    m.box(0.2, 0.26, 0.2).at(0, 1.42, 0.3).paint("lantern").use("flame")
    m.box(0.25, 0.05, 0.25).at(0, 1.67, 0.3).paint("iron")
    m.light(0, 1.5, 0.34)


@here("low-light")
def low_light(m, v):
    """What shines in from the room below: bands of its colour on the floor, brighter to the door."""
    for i, (wide, deep, colour) in enumerate(((2.9, 0.62, "poolMint"), (2.3, 0.8, "poolTurquoise"), (1.5, 0.7, "poolDeep"))):
        m.box(wide, 0.02, deep).at(0, 0.0, 0.05 + sum((0.62, 0.8, 0.7)[:i]) + deep / 2 - 0.35).paint(colour)
    m.light(0, 0.02, 0.2)


@here("bright-arch", sits="wall")
def bright_arch(m, v):
    """The foot of the stair, and nothing to be seen beyond it but light."""
    m.box(1.7, 1.95, 0.1).at(0, 0, 0.02).paint("rockDark")
    m.cylinder(0.85, 0.1, 12).tilt(x=90).at(0, 1.95, -0.03).paint("rockDark")
    m.box(1.3, 1.9, 0.06).at(0, 0, 0.08).paint("poolMint").use("flame")
    m.cylinder(0.65, 0.06, 12).tilt(x=90).at(0, 1.9, 0.08).paint("poolMint").use("flame")
    m.box(1.3, 0.7, 0.03).at(0, 0, 0.13).paint("poolTurquoise").use("flame")


# --- The Scullery -----------------------------------------------------------------------


@here("scullery-arch", sits="wall")
def scullery_arch(m, v):
    """The little stair the people came by, a mousehole in the skirting of this room."""
    m.box(1.9, 2.0, 0.12).at(0, 0, 0.02).paint("ivoryShade")
    m.cylinder(0.95, 0.12, 12).tilt(x=90).at(0, 2.0, -0.04).paint("ivoryShade")
    m.box(1.4, 1.95, 0.05).at(0, 0, 0.12).paint("voidBlack")
    m.cylinder(0.7, 0.05, 12).tilt(x=90).at(0, 1.95, 0.12).paint("voidBlack")
    for i in range(4):
        m.box(1.4, 0.18, 0.05).at(0, 0.02 + i * 0.27, 0.15 - i * 0.008).paint("wallYellow" if i > 1 else "ivoryWet")
    m.box(0.24, 0.3, 0.04).at(0.36, 1.55, 0.16).paint("lantern").use("flame")


@here("great-tap")
def great_tap(m, v):
    """A bronze tap as tall as a house door and a half, running. Its mouth is 1 m out and 2.1 m up."""
    m.lathe([(0.62, 0), (0.66, 0.16), (0.4, 0.3), (0.34, 1.2), (0.42, 1.36), (0.4, 1.9)], 10).paint("bronze")
    m.lathe([(0.45, 1.32), (0.47, 1.44)], 10).paint("sunGold")
    m.cylinder(0.27, 0.8, 9).tilt(x=78).at(0, 2.2, 0.1).paint("bronze")
    m.cylinder(0.24, 0.5, 9, top=0.29).at(0, 2.1, 0.98).paint("bronzeDark")
    m.ball(0.3, 2).at(0, 2.1, 0.92).paint("bronze")
    m.lathe([(0.4, 1.9), (0.3, 2.3), (0.13, 2.5), (0.12, 2.8)], 9).paint("bronzeDark")
    for turn in (20, 110):
        m.box(1.5, 0.17, 0.17).turn(turn).at(0, 2.8, 0).paint("sunGold")
    m.ball(0.17).at(0, 2.8, 0).paint("porcelain")


@here("great-plate", 3)
def great_plate(m, v):
    """A dinner plate 2.7 m across, stood on its edge to dry and leaning back. One has been mended with gold."""
    rim, mark = (("paintBlue", "canvasBlue"), ("serpentSheen", "paintBlue"), ("paintBlue", "sunGold"))[v]
    with m.group() as plate:
        with m.group() as face:
            m.lathe([(1.3, 0), (1.36, 0.1), (0.9, 0.16)], 18).paint("porcelainShade")
            m.lathe([(1.33, 0.1), (1.22, 0.17), (0.92, 0.15)], 18).paint(rim)
            m.lathe([(1.12, 0.14), (0.92, 0.17), (0.88, 0.13)], 18).paint("porcelain")
            m.cylinder(0.9, 0.14, 18).paint("porcelain")
            if v == 0:
                m.box(0.8, 0.02, 0.34).at(0.05, 0.14, 0).paint(mark)
                m.box(0.24, 0.02, 0.5).at(-0.48, 0.14, 0).paint(mark)
                m.box(0.1, 0.03, 0.1).at(0.3, 0.145, -0.05).paint("porcelain")
            elif v == 1:
                for i in range(4):
                    m.box(0.95 - i * 0.22, 0.02, 0.2).at(0, 0.14, 0.42 - i * 0.24).paint(mark)
            else:
                for x, z, long, turn in ((-0.2, 0.3, 1.2, 40), (0.35, -0.1, 1.0, -30), (0.1, -0.7, 0.9, 72)):
                    m.box(long, 0.025, 0.06).turn(turn).at(x, 0.15, z).paint("sunGold")
        face.tilt(x=90).at(0, 1.32, 0)
    plate.tilt(x=-12).at(0, 0.02, 0.1)
    for x in (-0.5, 0.5):
        m.cylinder(0.09, 0.7, 6).at(x, 0, 0.34).paint("bronzeDark")


@here("soap-bar")
def soap_bar(m, v):
    """A bar of soap, 2.4 m long, with what is left of a word on it. It looks very like a stone."""
    m.box(2.4, 0.62, 1.4).bevel(0.16).paint("coralPink")
    m.box(2.0, 0.05, 1.02).at(0, 0.6, 0).paint("blossom")
    for x, long in ((-0.62, 0.5), (-0.3, 0.5), (0.1, 0.36), (0.5, 0.5)):
        m.box(0.09, 0.03, long).at(x, 0.64, 0).paint("coralPink")
    for x in (-0.46, 0.3):
        m.box(0.3, 0.03, 0.09).at(x, 0.64, 0.12).paint("coralPink")
    for x, z, r in ((-1.25, 0.6, 0.26), (-1.0, 0.86, 0.2), (1.2, 0.62, 0.22), (1.32, 0.3, 0.16), (0.2, 0.84, 0.17), (-1.38, 0.2, 0.17)):
        m.ball(r).at(x, 0, z).paint("porcelain")


@here("dish-brush")
def dish_brush(m, v):
    """A brush for dishes stood on its handle, as tall as a palm and shaped like one."""
    m.cylinder(0.17, 2.7, 8, top=0.12).tilt(z=6).paint("woodPale")
    m.cylinder(0.19, 0.3, 8).tilt(z=6).paint("coralRed")
    with m.group() as head:
        m.cylinder(0.42, 0.24, 10).paint("clothTeal")
        for i in range(12):
            a = i / 12 * math.tau
            m.pyramid(0.22, 0.9, 0.22).tilt(x=52).turn(math.degrees(a)).at(math.sin(a) * 0.24, 0.16, math.cos(a) * 0.24).paint("ivoryLight" if i % 2 else "canvas")
        for i in range(5):
            a = i / 5 * math.tau
            m.pyramid(0.2, 0.8, 0.2).tilt(x=16).turn(math.degrees(a)).at(math.sin(a) * 0.1, 0.2, math.cos(a) * 0.1).paint("ivoryLight")
    head.tilt(z=6).at(-0.28, 2.66, 0)


@here("sink-chain")
def sink_chain(m, v):
    """A chain of bronze balls coming over the rim, and at its end a plug nobody could lift."""
    x, z = -0.9, -0.5
    for i in range(12):
        a = -0.5 + i * 0.21
        m.ball(0.14).at(x, 0.0, z).paint("sunGold" if i % 3 else "bronze")
        x += math.cos(a) * 0.27
        z += math.sin(a * 1.6) * 0.27
    m.lathe([(0.72, 0), (0.78, 0.12), (0.6, 0.3)], 12).at(x + 0.62, 0, z).paint("rockDark")
    m.cylinder(0.5, 0.05, 12).at(x + 0.62, 0.3, z).paint("rock")
    m.lathe([(0.12, 0.34), (0.16, 0.5), (0.08, 0.56)], 7).at(x + 0.62, 0, z).paint("sunGold")


@here("great-thimble")
def great_thimble(m, v):
    m.lathe([(0.62, 0), (0.64, 0.1), (0.56, 0.14), (0.44, 0.86), (0.2, 1.06)], 12).paint("fishSilver")
    m.lathe([(0.65, 0.02), (0.66, 0.1)], 12).paint("brass")
    for row, y in enumerate((0.34, 0.54, 0.74)):
        for i in range(8):
            a = (i + row * 0.5) / 8 * math.tau
            r = 0.545 - row * 0.05
            m.box(0.09, 0.08, 0.04).turn(math.degrees(a)).at(math.sin(a) * r, y, math.cos(a) * r).paint("fishBlue")


@here("saucer-steps")
def saucer_steps(m, v):
    """Saucers in a pile that has slid: a stair up to the draining rack, its top at z = 0 and 1.4 m up."""
    for i in range(5):
        high = 1.4 * (5 - i) / 5
        z = 0.26 + i * 0.52
        colour = ("porcelain", "paintBlue", "porcelain", "serpentSheen", "porcelain")[i]
        m.box(2.1, high - 0.1, 0.5).at(0, 0, z).paint("porcelainShade")
        m.box(2.3, 0.1, 0.62).at(0, high - 0.1, z + 0.03).paint(colour)


@here("spoon-bridge")
def spoon_bridge(m, v):
    """The handle of a silver spoon laid across the sink, 8.6 m along z and 1.4 m wide: one walks on it."""
    for i in range(10):
        z = -3.87 + i * 0.86
        lift = 0.24 - 0.0125 * (z * z)
        m.box(1.4 - 0.02 * (i % 2), 0.16, 0.9).at(0, max(0.0, lift) - 0.1, z).paint("fishSilver" if i % 2 else "ice")
    for x in (-0.62, 0.62):
        for i in range(10):
            z = -3.87 + i * 0.86
            m.box(0.1, 0.06, 0.88).at(x, max(0.0, 0.24 - 0.0125 * z * z) + 0.05, z).paint("fishBlue")


@here("spoon-bowl")
def spoon_bowl(m, v):
    """Its bowl, which lies on the floor with a puddle in it."""
    m.lathe([(0.7, 0), (1.25, 0.1), (1.3, 0.2), (1.12, 0.16)], 14).scale(1, 1, 1.25).paint("fishSilver")
    m.cylinder(1.12, 0.03, 14).scale(1, 1, 1.25).at(0, 0.13, 0).paint("poolTurquoise")
    m.box(1.0, 0.18, 0.9).at(0, 0, -1.6).paint("ice")


@here("lamp-stand")
def lamp_stand(m, v):
    """A lamp for people, on a post. Its glass is dark until somebody lights it."""
    m.box(0.5, 0.12, 0.5).paint("rockDark")
    m.box(0.13, 2.1, 0.13).at(0, 0.1, 0).paint("woodPale")
    m.box(0.62, 0.09, 0.09).at(0.24, 2.06, 0).paint("woodPale")
    m.box(0.3, 0.05, 0.3).at(0.46, 1.98, 0).paint("bronze")
    m.box(0.24, 0.34, 0.24).at(0.46, 1.64, 0).paint("ghostCloth")
    m.box(0.3, 0.05, 0.3).at(0.46, 1.6, 0).paint("bronze")


@here("lamp-lit")
def lamp_lit(m, v):
    """The light in it, once it is lit."""
    m.box(0.28, 0.32, 0.28).at(0.46, 1.65, 0).paint("lantern").use("flame")
    m.box(0.34, 0.02, 0.34).at(0.46, 2.0, 0).paint("lantern").use("flame")
    # Its light on the foot of the post.
    m.box(0.58, 0.05, 0.58).paint("lampPaper")


@here("cup-lift")
def cup_lift(m, v):
    """A great cup hung on a chain, for riding in."""
    m.lathe([(0.42, 0), (0.44, 0.08), (0.7, 0.3), (0.92, 0.86), (0.94, 1.06)], 12).paint("porcelain")
    m.lathe([(0.945, 0.82), (0.965, 1.08), (0.84, 1.08)], 12).paint("paintBlue")
    m.cylinder(0.82, 0.04, 12).at(0, 0.7, 0).paint("crate")
    m.lathe([(0.75, 0.4), (0.79, 0.5)], 12).paint("paintBlue")
    m.box(0.36, 0.44, 0.13).at(1.02, 0.36, 0).paint("porcelain")
    for turn in range(3):
        with m.group() as rope:
            m.box(0.06, 1.9, 0.06).tilt(z=26).at(0.92, 1.04, 0).paint("rope")
        rope.turn(turn * 120)
    m.cylinder(0.12, 0.12, 7).at(0, 2.7, 0).paint("sunGold")
    for i in range(9):
        m.box(0.16 if i % 2 else 0.08, 0.26, 0.08 if i % 2 else 0.16).at(0, 2.8 + i * 0.24, 0).paint("sunGold")


@here("strainer-rim")
def strainer_rim(m, v):
    """Where the sink runs out: a well in the floor with a bronze edge, as wide as a cart."""
    m.lathe([(1.06, 0), (1.06, 0.14), (0.86, 0.16)], 14).paint("bronze")
    m.cylinder(0.87, 0.04, 14).paint("voidBlack")
    m.cylinder(0.5, 0.05, 12).at(0.1, 0, 0).paint("poolDeep")


@here("strainer-shut")
def strainer_shut(m, v):
    """The strainer in its place, heaped with cups that never got any further."""
    m.lathe([(0.9, 0), (0.88, 0.14), (0.72, 0.3), (0.3, 0.38)], 12).paint("sunGold")
    for i in range(8):
        a = i / 8 * math.tau
        m.box(0.12, 0.05, 0.3).turn(math.degrees(a)).at(math.sin(a) * 0.55, 0.32, math.cos(a) * 0.55).paint("voidBlack")
    spots = ((0, 0.36, 0, 1.3), (0.4, 0.3, 0.2, 1.2), (-0.38, 0.3, 0.22, 1.2), (0.1, 0.32, 0.46, 1.1), (-0.2, 0.32, -0.4, 1.2), (0.42, 0.28, -0.32, 1.1), (0.05, 0.62, 0.05, 1.2))
    for i, (x, y, z, size) in enumerate(spots):
        mug(m, x, y, z, GLAZES[i % 6], size, i * 67)


@here("strainer-open")
def strainer_open(m, v):
    """The strainer lifted out and leant on the edge."""
    with m.group() as lid:
        m.lathe([(0.9, 0), (0.72, 0.2), (0.3, 0.28)], 12).paint("sunGold")
        for i in range(8):
            a = i / 8 * math.tau
            m.box(0.12, 0.05, 0.3).turn(math.degrees(a)).at(math.sin(a) * 0.55, 0.22, math.cos(a) * 0.55).paint("voidBlack")
    lid.tilt(x=62).at(0.2, 0.76, -1.0)
    # The cups, stood up on a cloth beside it.
    with m.group() as cloth:
        _drying(m)
    cloth.turn(90).at(2.5, 0, 0.5)


def _drying(m):
    m.box(1.0, 0.03, 2.3).paint("canvas")
    for z in (-0.9, 0.9):
        m.box(1.0, 0.035, 0.12).at(0, 0, z).paint("canvasRed")
    for i in range(7):
        for k in range(3):
            mug(m, -0.32 + k * 0.32, 0.03, -0.95 + i * 0.32, GLAZES[(i * 2 + k) % 6], 1, 45 * ((i + k) % 8))


@here("home-cups")
def home_cups(m, v):
    """A few of the forty, home again on the table of whoever made them."""
    for i in range(5):
        cup(m, 0.45 + (i % 3) * 0.22, 0, 0.14 + (i // 3) * 0.22, GLAZES[(i + 2) % 6], 1, 60 * i, sides=6)


@here("great-cloth", sits="wall")
def great_cloth(m, v):
    """A tea towel, hung up by one corner of the world."""
    m.cylinder(0.14, 0.4, 7).tilt(x=90).at(-1.5, 3.6, 0).paint("bronze")
    m.cylinder(0.14, 0.4, 7).tilt(x=90).at(1.5, 3.6, 0).paint("bronze")
    for i in range(6):
        drop = (0.0, 0.14, 0.2, 0.2, 0.14, 0.0)[i]
        m.box(0.62, 2.7 - drop, 0.1).at(-1.55 + i * 0.62, 0.9, 0.16 + 0.08 * (i % 2)).paint("porcelainShade" if i % 2 else "porcelain")
        for y in (1.2, 1.5):
            m.box(0.62, 0.14, 0.02).at(-1.55 + i * 0.62, y, 0.22 + 0.08 * (i % 2)).paint("coralPink")


@here("great-ladle", sits="wall")
def great_ladle(m, v):
    m.cylinder(0.12, 0.3, 7).tilt(x=90).at(0, 3.7, 0).paint("bronze")
    m.box(0.2, 2.5, 0.09).at(0, 1.3, 0.14).paint("bronzeDark")
    m.lathe([(0.2, 0), (0.52, 0.22), (0.58, 0.5), (0.5, 0.5)], 10).at(0, 0.86, 0.5).paint("bronze")
    m.cylinder(0.5, 0.03, 10).at(0, 1.3, 0.5).paint("bronzeDark")


# --- The high shelf -----------------------------------------------------------------------


@here("cup-rings")
def cup_rings(m, v):
    """Eight rings worn into the board, where eight cups stood. Seven are thick with dust."""
    for i in range(8):
        x = -7.35 + i * 2.1
        last = i == 7
        m.lathe([(0.96, 0), (0.94, 0.03), (0.78, 0.03)], 14).at(x, 0, 0).paint("sunGold" if last else "ghostCloth")
        m.cylinder(0.77, 0.036, 14).at(x, 0, 0).paint("porcelain" if last else "ghostWall")
        if not last:
            for k in range(3):
                a = (i * 2.4 + k * 2.1) % math.tau
                m.box(0.3, 0.02, 0.16).turn(math.degrees(a)).at(x + math.sin(a) * 0.4, 0.028, math.cos(a) * 0.4).paint("ghostPath")


@here("kept-lamp")
def kept_lamp(m, v):
    """A small lamp that somebody has kept alight, on a box of matches as big as a trunk."""
    m.box(1.2, 0.42, 0.72).paint("roofBlue")
    m.box(1.22, 0.22, 0.5).at(0, 0.1, 0.13).paint("sunGold")
    m.box(1.0, 0.12, 0.4).at(0, 0.15, 0.2).paint("roofDark")
    m.lathe([(0.22, 0.42), (0.26, 0.52), (0.12, 0.62)], 8).at(0, 0, 0).paint("brass")
    m.lathe([(0.12, 0.62), (0.19, 0.78), (0.1, 1.04)], 8).paint("lantern").use("flame")
    m.cylinder(0.12, 0.05, 8).at(0, 1.03, 0).paint("brass")
    m.light(0, 0.9, 0.3)


# --- The painter's room ---------------------------------------------------------------------


@here("studio-window", sits="wall")
def studio_window(m, v):
    """A window as wide as the wall allows, and the sea's light in it."""
    m.box(3.3, 2.0, 0.12).at(0, 0.8, 0.02).paint("woodPale")
    m.box(3.06, 1.76, 0.06).at(0, 0.92, 0.1).paint("lampSky").use("flame")
    m.box(3.06, 0.5, 0.03).at(0, 0.92, 0.14).paint("poolTurquoise").use("flame")
    for x in (-1.02, 0, 1.02):
        m.box(0.09, 1.76, 0.07).at(x, 0.92, 0.14).paint("ivoryLight")
    m.box(3.06, 0.09, 0.07).at(0, 1.96, 0.14).paint("ivoryLight")
    m.box(3.5, 0.1, 0.36).at(0, 0.74, 0.16).paint("woodPale")
    for i, (x, colour) in enumerate(((-1.35, "coralOrange"), (-1.05, "clothTeal"), (0.9, "sunGold"), (1.25, "coralPink"))):
        m.cylinder(0.09, 0.2, 6).at(x, 0.84, 0.22).paint(colour)
        if i % 2:
            m.box(0.02, 0.3, 0.02).tilt(z=14).at(x, 0.94, 0.22).paint("trunk")


@here("window-light")
def window_light(m, v):
    """Its light on the floor, in three panes that lean."""
    for i in range(3):
        for k in range(2):
            m.box(0.86, 0.015, 0.84).at(-1.0 + i * 1.02 + 0.22 * k, 0, -0.5 + k * 0.98).paint("sparkWhite" if k else "lampPaper")


@here("easel-tall")
def easel_tall(m, v):
    """The picture he is at: the stair at dusk, with one window he cannot get right."""
    for x in (-0.42, 0.42):
        m.box(0.07, 2.0, 0.07).tilt(z=6 if x > 0 else -6).at(x, 0, 0.1).paint("woodPale")
    m.box(0.07, 1.9, 0.07).tilt(x=20).at(0, 0, -0.55).paint("woodPale")
    m.box(1.2, 0.08, 0.2).at(0, 0.68, 0.16).paint("crate")
    m.box(1.3, 1.0, 0.06).at(0, 0.76, 0.16).paint("ivoryLight")
    for i, colour in enumerate(("clothPurple", "coralLavender", "blossom", "coralOrange")):
        m.box(1.2, 0.24, 0.02).at(0, 0.8 + i * 0.23, 0.2).paint(colour)
    for i in range(4):
        m.box(1.0 - i * 0.22, 0.14, 0.02).at(-0.05, 0.8 + i * 0.14, 0.215).paint("ivoryDark" if i % 2 else "ivoryShade")
    m.box(0.09, 0.09, 0.02).at(0.1, 1.0, 0.23).paint("windowLit").use("flame")


@here("red-chair")
def red_chair(m, v):
    """The one red thing in a white room, for whoever sits still."""
    m.box(0.6, 0.1, 0.58).at(0, 0.44, 0).paint("paintRed")
    m.box(0.6, 0.72, 0.09).at(0, 0.52, -0.27).paint("paintRed")
    m.box(0.44, 0.5, 0.04).at(0, 0.6, -0.21).paint("roofDark")
    for x in (-0.25, 0.25):
        for z in (-0.24, 0.24):
            m.box(0.08, 0.44, 0.08).at(x, 0, z).paint("roof")
    m.box(0.46, 0.07, 0.42).at(0, 0.53, 0.02).paint("coralRed")


@here("paint-table")
def paint_table(m, v):
    m.box(1.9, 0.09, 0.8).at(0, 0.74, 0).paint("woodPale")
    for x in (-0.82, 0.82):
        m.box(0.1, 0.74, 0.66).at(x, 0, 0).paint("crateDark")
    for i, colour in enumerate(("canvasBlue", "sunGold", "coralRed", "leavesLight", "clothPurple", "poolTurquoise")):
        m.cylinder(0.09, 0.14, 6).at(-0.75 + i * 0.22, 0.83, -0.22).paint("iron")
        m.cylinder(0.08, 0.02, 6).at(-0.75 + i * 0.22, 0.965, -0.22).paint(colour)
    m.cylinder(0.28, 0.03, 9).scale(1.3, 1, 0.9).at(-0.35, 0.83, 0.15).paint("crate")
    for i, colour in enumerate(("canvasBlue", "ivoryLight", "blossom")):
        m.cylinder(0.06, 0.03, 6).at(-0.5 + i * 0.15, 0.85, 0.14).paint(colour)
    m.cylinder(0.1, 0.24, 7).at(0.6, 0.83, 0.05).paint("ivoryLight")
    for lean in (-12, 4, 16):
        m.box(0.03, 0.34, 0.03).tilt(z=lean).at(0.6, 1.0, 0.05).paint("trunk")
    m.box(0.42, 0.05, 0.3).turn(12).at(0.32, 0.83, 0.2).paint("ivoryLight")


@here("painter-bed")
def painter_bed(m, v):
    """His bed on its step, not made."""
    m.box(1.9, 0.3, 1.1).at(0, 0, 0).paint("crateDark")
    m.box(1.8, 0.18, 1.0).at(0, 0.3, 0).paint("ivoryLight")
    m.box(1.2, 0.12, 1.08).turn(5).at(0.28, 0.44, 0.02).paint("canvasBlue")
    m.box(0.5, 0.06, 1.1).turn(-9).at(0.1, 0.53, 0.04).paint("ivoryLight")
    m.box(0.42, 0.16, 0.66).turn(8).at(-0.66, 0.46, 0).paint("paintWhite")
    m.box(0.1, 0.72, 1.1).at(-0.98, 0, 0).paint("crate")


@here("picture-row", sits="wall")
def picture_row(m, v):
    """What he has kept: the steps by day, the reef from above, and Fig, who moved."""
    for x, y, wide, high, kind in ((-0.85, 1.2, 0.8, 0.95, 0), (0.1, 1.35, 0.7, 0.7, 1), (0.85, 1.1, 0.56, 0.9, 2)):
        m.box(wide + 0.12, high + 0.12, 0.06).at(x, y - 0.06, 0.03).paint("woodPale")
        m.box(wide, high, 0.03).at(x, y, 0.06).paint(("blossomLight", "poolTurquoise", "wallYellow")[kind])
        if kind == 0:
            for i in range(4):
                m.box(wide - i * 0.16, high * 0.18, 0.02).at(x, y + i * high * 0.18, 0.085).paint("ivoryDark" if i % 2 else "ivory")
        elif kind == 1:
            for i in range(5):
                m.box(0.13, 0.13, 0.02).at(x - 0.24 + (i % 3) * 0.2, y + 0.12 + (i // 3) * 0.3, 0.085).paint(("coralPink", "coralYellow", "coralLavender")[i % 3])
        else:
            m.box(0.26, 0.3, 0.02).at(x, y + 0.34, 0.085).paint("skinTan")
            m.box(0.4, 0.3, 0.02).at(x + 0.03, y + 0.04, 0.085).paint("clothGreen")
            m.box(0.42, 0.1, 0.02).at(x - 0.06, y + 0.62, 0.088).paint("hairBrown")


@here("crooked-picture", sits="wall")
def crooked_picture(m, v):
    """A picture hung crooked over a hole in the wall, with cold air coming round its edge."""
    m.box(1.0, 1.4, 0.05).at(0, 0.42, 0.0).paint("voidBlack")
    m.box(1.06, 0.08, 0.05).at(0, 0.4, 0.04).paint("ghostPath").use("flame")
    m.box(0.07, 1.3, 0.05).at(0.5, 0.44, 0.04).paint("ghostPath").use("flame")
    with m.group() as frame:
        m.box(1.18, 1.5, 0.08).at(0, 0, 0.1).paint("brass")
        m.box(1.0, 1.32, 0.04).at(0, 0.09, 0.13).paint("ghostPath")
        m.box(1.0, 0.44, 0.02).at(0, 0.09, 0.165).paint("ghostWall")
        m.box(0.46, 0.14, 0.02).at(0.05, 0.5, 0.18).paint("fenMoss")
        m.box(0.2, 0.2, 0.02).at(0.05, 0.62, 0.18).paint("fenWood")
        m.box(0.06, 0.07, 0.02).at(0.06, 0.68, 0.2).paint("windowLit").use("flame")
    frame.tilt(z=9).at(0.1, 0.36, 0)


def island(m, x, y, z, size, far=0):
    """The island in all of them: one house, one table, one lit window."""
    m.box(0.52 * size, 0.1 * size, 0.02).at(x, y, z).paint("fenMoss")
    m.box(0.17 * size, 0.17 * size, 0.02).at(x - 0.06 * size, y + 0.09 * size, z).paint("fenWood")
    m.box(0.21 * size, 0.06 * size, 0.02).at(x - 0.06 * size, y + 0.25 * size, z + 0.003).paint("roofDark")
    m.box(0.055 * size, 0.06 * size, 0.02).at(x - 0.05 * size, y + 0.13 * size, z + 0.01).paint("windowLit").use("flame")
    m.box(0.1 * size, 0.05 * size, 0.02).at(x + 0.13 * size, y + 0.1 * size, z).paint("ivoryLight")


@here("doubtful-pictures", sits="wall")
def doubtful_pictures(m, v):
    """The same small island over and over, and never twice in one place."""
    for i, (x, y, wide, high, at) in enumerate(
        ((-1.25, 0.95, 0.72, 0.6, 0.14), (-0.38, 1.25, 0.84, 0.66, -0.2), (0.52, 0.9, 0.7, 0.86, 0.04), (1.32, 1.3, 0.62, 0.54, -0.1), (-1.2, 1.75, 0.6, 0.5, -0.06))
    ):
        m.box(wide + 0.09, high + 0.09, 0.05).at(x, y - 0.045, 0.025).paint("fenWood")
        m.box(wide, high, 0.03).at(x, y, 0.045).paint("ghostPath" if i % 2 else "fishSilver")
        m.box(wide, high * 0.4, 0.02).at(x, y, 0.066).paint("ghostWall" if i % 2 else "canvasBlue")
        island(m, x + at, y + high * 0.38, 0.08, 0.72)


@here("doubtful-canvas", 2)
def doubtful_canvas(m, v):
    """Another two of it, on the floor against a box: one as big as he could carry, one begun and scraped."""
    m.box(0.9, 0.5, 0.4).at(0, 0, -0.3).paint("crateDark")
    with m.group() as canvas:
        wide, high = (1.3, 1.0) if v == 0 else (0.9, 1.2)
        m.box(wide + 0.08, high + 0.08, 0.05).paint("fenWood")
        m.box(wide, high, 0.02).at(0, 0.04, 0.035).paint("ice" if v else "ghostPath")
        m.box(wide, high * 0.38, 0.02).at(0, 0.04, 0.05).paint("fishBlue" if v == 0 else "ghostWall")
        if v == 0:
            island(m, 0.2, 0.04 + high * 0.36, 0.065, 1.2)
        else:
            m.box(0.4, 0.2, 0.02).at(-0.1, 0.5, 0.06).paint("snowShade")
            m.box(0.06, 0.07, 0.02).at(-0.1, 0.58, 0.075).paint("windowLit").use("flame")
    canvas.tilt(x=-14).at(0, 0, 0.12)


@here("painter-stool")
def painter_stool(m, v):
    m.cylinder(0.26, 0.08, 9).at(0, 0.44, 0).paint("woodPale")
    for i in range(3):
        a = i / 3 * math.tau
        m.box(0.06, 0.46, 0.06).tilt(x=-9).turn(math.degrees(a)).at(math.sin(a) * 0.2, 0, math.cos(a) * 0.2).paint("crateDark")
    m.cylinder(0.05, 0.12, 6).at(0.05, 0.52, 0).paint("ivoryLight")
    m.cylinder(0.025, 0.07, 5).at(0.05, 0.64, 0).paint("lantern").use("flame")
    m.light(0.05, 0.6, 0)


# --- Out on the steps ---------------------------------------------------------------------------


@steps("cup-sign", sits="wall")
def cup_sign(m, v):
    """A cup as big as a bucket on an iron arm, over the door of whoever makes them."""
    m.box(0.1, 0.42, 0.06).at(0, 2.36, 0.03).paint("iron")
    m.box(0.08, 0.08, 0.8).at(0, 2.7, 0.42).paint("iron")
    for z in (0.5, 0.74):
        m.box(0.03, 0.2, 0.03).at(0, 2.52, z).paint("rope")
    with m.group() as one:
        cup(m, 0, 0, 0, "paintBlue", 2.5, 90, sides=9)
    one.at(0, 2.08, 0.62)


@steps("cup-crate", 2)
def cup_crate(m, v):
    """Cups packed in straw."""
    m.box(0.95, 0.5, 0.7).paint("crate")
    for x in (-0.36, 0.36):
        m.box(0.1, 0.52, 0.74).at(x, 0, 0).paint("crateDark")
    m.box(0.86, 0.06, 0.6).at(0, 0.48, 0).paint("wheat")
    for i in range(5 if v == 0 else 6):
        cup(m, -0.28 + (i % 3) * 0.27, 0.5, -0.13 + (i // 3) * 0.27, GLAZES[(i + v * 2) % 6], 1.05, 50 * i, sides=6)
    if v == 1:
        cup(m, 0.7, 0, 0.3, "poolTurquoise", 1.1, 120, sides=6)


@steps("cup-rack")
def cup_rack(m, v):
    """A rack of cups by the top spring, for anybody to float."""
    for x in (-0.75, 0.75):
        m.box(0.1, 1.35, 0.1).at(x, 0, 0).paint("woodPale")
        m.box(0.1, 0.1, 0.6).at(x, 0, 0.05).paint("woodPale")
    for y in (0.4, 0.82, 1.24):
        m.box(1.7, 0.06, 0.32).at(0, y, 0.05).paint("crate")
    for row, y in enumerate((0.46, 0.88)):
        for i in range(5):
            if (row, i) == (1, 3):
                continue
            mug(m, -0.62 + i * 0.31, y, 0.06, GLAZES[(i + row * 2) % 6], 1.05, 30 * i - 60)
    m.prism(0.5, 0.22, 1.9).turn(90).at(0, 1.3, 0.05).paint("coralOrange")


@steps("swallow-stone")
def swallow_stone(m, v):
    """The stone at the end of the pool with a crack in it that the water goes into, facing +z."""
    m.box(2.0, 0.95, 0.8).bevel(0.08).at(0, 0, -0.35).paint("ivoryDark")
    m.box(1.1, 0.4, 0.6).bevel(0.06).at(-0.5, 0.86, -0.4).paint("ivory")
    m.box(0.7, 0.5, 0.05).at(0.05, 0.02, 0.06).paint("voidBlack")
    m.box(0.34, 0.3, 0.05).at(0.1, 0.5, 0.06).paint("voidBlack")
    m.box(0.9, 0.05, 0.3).at(0.05, 0.1, 0.2).paint("poolMint")
    for x in (-0.85, 0.8):
        m.ball(0.2).at(x, 0.0, 0.1).paint("coralPink" if x < 0 else "coralLavender")
    m.box(0.4, 0.3, 0.06).at(-0.7, 0.6, 0.06).paint("leavesLight").use("leaves")


@steps("quiet-fall", sits="wall")
def quiet_fall(m, v):
    """A gap in the riser with a thin curtain of green over it. The rest of the wall drips; this does not."""
    m.box(1.7, 1.55, 0.3).at(0, 0, -0.05).paint("ivoryWet")
    m.box(0.95, 1.3, 0.06).at(0, 0, 0.12).paint("voidBlack")
    m.box(0.6, 0.2, 0.06).at(-0.05, 1.28, 0.12).paint("voidBlack")
    for x, drop in ((-0.52, 1.1), (-0.3, 0.55), (0.12, 0.42), (0.36, 0.8), (0.56, 1.2)):
        m.box(0.17, drop, 0.06).at(x, 1.62 - drop, 0.2).paint("leavesLight" if drop > 0.7 else "leaves").use("leaves")
    m.box(1.8, 0.16, 0.42).at(0, 1.55, 0.02).paint("ivoryShade")
    # A cup somebody dropped, on its way in.
    cup(m, 0.62, 0, 0.42, "coralOrange", 1.1, 200, sides=6)


@steps("canvas-stack")
def canvas_stack(m, v):
    """Pictures with their faces to the wall."""
    for i, (wide, high) in enumerate(((1.1, 1.0), (0.86, 1.2), (0.7, 0.8))):
        with m.group() as one:
            m.box(wide, high, 0.05).paint("canvas")
            for x in (-wide / 2 + 0.05, wide / 2 - 0.05):
                m.box(0.08, high, 0.04).at(x, 0, 0.04).paint("woodPale")
            m.box(wide, 0.08, 0.04).at(0, high - 0.08, 0.04).paint("woodPale")
        one.tilt(x=-10).turn(i * 4 - 4).at(i * 0.16 - 0.1, 0, i * 0.12)


@steps("paint-drips")
def paint_drips(m, v):
    """Every colour he has ever dropped."""
    for i, colour in enumerate(("canvasBlue", "coralRed", "sunGold", "poolTurquoise", "canvasBlue", "clothPurple", "coralOrange", "blossom")):
        a = i * 2.4
        r = 0.18 + 0.1 * i
        m.cylinder(0.1 + 0.03 * (i % 3), 0.015, 6).at(math.cos(a) * r, 0, math.sin(a) * r * 0.7).paint(colour)


@steps("stream-cup", 6, sits="water")
def stream_cup(m, v):
    """A cup afloat, a little larger than life so that it is seen from the next step up."""
    m.lathe([(0.1, -0.09), (0.21, -0.02), (0.27, 0.24)], 9).paint("porcelain")
    m.lathe([(0.255, 0.12), (0.285, 0.26), (0.23, 0.26)], 9).paint(GLAZES[v])
    m.cylinder(0.22, 0.03, 8).at(0, 0.08, 0).paint(GLAZES[(v + 3) % 6])
    m.box(0.15, 0.14, 0.06).at(0.32, 0.04, 0).paint(GLAZES[v])
    m.box(0.03, 0.42, 0.03).at(-0.02, 0.1, 0).paint("woodPale")
    m.box(0.2, 0.13, 0.03).at(0.09, 0.38, 0).paint(GLAZES[(v + 2) % 6])
