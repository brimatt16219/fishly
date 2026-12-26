"""
What every large town has (tasks 5.107 and 5.118.1): a mailbox, the flag that
stands up on it while something waits, and a board of jobs. Each is made for its
town. The version is the town's place in `TOWN_IDS` (`packages/content/src/postTypes.ts`):
Lanternquay, Coral Steps, Mistmere Fen, Emberjaw Caldera, Frostspire Reach,
Lashings, Swelter.

A mailbox is always narrow, red somewhere, and has a dark slot over a white card.
A board always has eight pale tags on hooks, in two rows, and no roof of tiles:
that is the notice board's.
"""

import math

from kit import model

TOWNS = 12
GROUP = "post"


# --- The mailboxes ----------------------------------------------------------------


def slot(m, y, z, width=0.34, plate="paintWhite"):
    """The mouth of a mailbox, and the card with the times that nobody keeps to."""
    m.box(width + 0.12, 0.17, 0.05).at(0, y - 0.05, z).paint("iron")
    m.box(width, 0.07, 0.03).at(0, y, z + 0.03).paint("voidBlack")
    m.box(width * 0.8, 0.24, 0.04).at(0, y - 0.4, z).paint(plate)
    m.box(width * 0.5, 0.05, 0.02).at(0, y - 0.27, z + 0.03).paint("inkIndigo")


def quay_box(m):
    # Cast iron, painted every spring, the last time with what was left of the lighthouse's red.
    m.cylinder(0.42, 0.14, 8).paint("rockDark")
    m.cylinder(0.34, 0.16, 8).at(0, 0.14, 0).paint("clothNavy")
    m.cylinder(0.31, 1.06, 8).at(0, 0.3, 0).paint("paintRed")
    m.lathe([(0.38, 1.36), (0.38, 1.46), (0.24, 1.6), (0.0, 1.66)], 8).paint("clothNavy")
    m.box(0.44, 0.86, 0.08).at(0, 0.36, 0.26).paint("paintRed")
    slot(m, 1.14, 0.29)


def stair_box(m):
    # A clam that somebody taught to open a little and no farther, on a baluster.
    m.box(0.62, 0.14, 0.62).paint("ivoryDark")
    m.lathe([(0.2, 0.14), (0.13, 0.3), (0.21, 0.52), (0.12, 0.72), (0.24, 0.84)], 8).paint("ivory")
    for side, colour in ((1, "coralPink"), (-1, "coralRed")):
        for i in range(-2, 3):
            a = i * 25
            m.lathe([(0.0, 0), (0.115, 0.1), (0.09, 0.42), (0.0, 0.5)], 5).scale(1.35, 1, 0.8).tilt(
                x=side * 14
            ).turn(0).tilt(z=-a, x=side * 16).at(math.sin(math.radians(a)) * 0.13, 0.9, side * 0.1).paint(colour)
    m.box(0.5, 0.3, 0.12).at(0, 0.98, 0).paint("voidBlack")
    m.ball(0.08).at(0, 1.27, 0.02).paint("ivoryLight")
    m.box(0.34, 0.26, 0.04).at(0, 0.46, 0.22).paint("paintWhite")
    m.box(0.2, 0.05, 0.02).at(0, 0.6, 0.25).paint("inkIndigo")
    m.box(0.26, 0.2, 0.08).at(0.24, 0.14, 0.2).turn(20).paint("coralMagenta")


def fen_box(m):
    # A small house like those down there, up on a post, with somebody's light still on.
    m.box(0.16, 0.86, 0.16).paint("bogWood")
    for side in (-1, 1):
        m.box(0.08, 0.42, 0.08).tilt(z=side * 36).at(side * 0.22, 0.52, 0).paint("bogWood")
    m.box(0.62, 0.6, 0.5).at(0, 0.86, 0).paint("canvasRed")
    m.box(0.68, 0.08, 0.56).at(0, 0.83, 0).paint("fenWood")
    m.prism(0.68, 0.42, 0.86).at(0, 1.46, 0).paint("thatch")
    m.box(0.13, 0.08, 0.9).at(0, 1.83, 0).paint("thatchWet")
    m.box(0.2, 0.2, 0.04).at(-0.15, 1.08, 0.25).paint("windowLit").use("window")
    m.box(0.16, 0.24, 0.03).at(0.15, 0.94, 0.25).paint("paintWhite")
    m.box(0.4, 0.09, 0.05).at(0, 1.33, 0.25).paint("voidBlack")
    m.box(0.13, 0.26, 0.13).at(0.2, 1.62, -0.12).paint("fenStone")


def maw_box(m):
    # Tin, with a chimney. The letters come out of it warm.
    for x in (-0.2, 0.2):
        for z in (-0.16, 0.16):
            m.box(0.09, 0.3, 0.09).at(x, 0, z).paint("iron")
    m.box(0.62, 0.86, 0.52).at(0, 0.28, 0).paint("paintRed")
    m.box(0.7, 0.09, 0.6).at(0, 1.14, 0).paint("iron")
    m.box(0.7, 0.09, 0.6).at(0, 0.24, 0).paint("iron")
    m.cylinder(0.1, 0.46, 6).at(0.16, 1.2, -0.1).paint("bronze")
    m.cone(0.17, 0.14, 6).at(0.16, 1.68, -0.1).paint("bronzeDark")
    m.box(0.46, 0.17, 0.05).at(0, 0.86, 0.26).paint("iron")
    m.box(0.34, 0.07, 0.03).at(0, 0.91, 0.29).paint("emberMid").use("flame")
    m.box(0.27, 0.24, 0.04).at(0, 0.5, 0.26).paint("ivoryWarm")
    m.box(0.17, 0.05, 0.02).at(0, 0.63, 0.29).paint("inkIndigo")
    # One of his milk teeth, for luck.
    m.lathe([(0.05, 0), (0.12, 0.1), (0.1, 0.22), (0.0, 0.25)], 5).at(-0.18, 1.23, 0.08).paint("ivory")


def boot_box(m):
    # The right one. He is wearing the left.
    m.box(0.52, 0.12, 0.96).at(0, 0, 0.16).paint("bootLeatherDark")
    m.box(0.46, 0.3, 0.86).at(0, 0.12, 0.17).paint("bootLeather").bevel(0.07)
    m.box(0.46, 0.96, 0.46).at(0, 0.3, -0.04).paint("bootLeather")
    for y in (0.5, 0.7):
        m.box(0.3, 0.05, 0.03).at(0, y, 0.2).paint("bootStitch")
    m.box(0.56, 0.26, 0.56).at(0, 1.18, -0.04).paint("feltRed")
    m.box(0.4, 0.09, 0.04).at(0, 1.28, 0.25).paint("voidBlack")
    m.box(0.28, 0.22, 0.04).at(0, 0.88, 0.2).paint("paintWhite")
    m.box(0.17, 0.05, 0.02).at(0, 1.0, 0.23).paint("inkIndigo")
    m.box(0.64, 0.1, 0.64).at(0, 1.44, -0.04).paint("snow")
    m.box(0.4, 0.09, 0.42).at(-0.04, 1.53, -0.06).paint("snow")
    m.box(0.36, 0.07, 0.3).at(0.02, 0.42, 0.42).paint("snow")


def wreck_box(m):
    # A keg, two hoops and a porthole, lashed to what was the mizzen.
    m.cylinder(0.11, 2.0, 6).tilt(z=4).at(0.1, 0, -0.24).paint("wreckTar")
    m.lathe([(0.27, 0.42), (0.36, 0.66), (0.36, 1.04), (0.27, 1.28)], 8).paint("paintRed")
    for y in (0.56, 1.1):
        m.cylinder(0.35, 0.07, 8).at(0, y, 0).paint("iron")
    m.cylinder(0.26, 0.05, 8).at(0, 1.27, 0).paint("wreckDeck")
    m.cylinder(0.19, 0.07, 8).tilt(x=90).at(0, 0.88, 0.32).paint("brass")
    m.box(0.26, 0.08, 0.05).at(0, 0.84, 0.39).paint("voidBlack")
    for y in (0.7, 0.96):
        m.box(0.82, 0.07, 0.07).tilt(z=3).at(0, y, -0.1).paint("rope")
    m.box(0.3, 0.42, 0.3).at(-0.02, 0, 0).paint("wreckDeckDark")
    m.box(0.27, 0.2, 0.04).tilt(z=-7).at(-0.02, 0.16, 0.16).paint("paintWhite")
    m.box(0.16, 0.05, 0.02).tilt(z=-7).at(-0.02, 0.26, 0.19).paint("inkIndigo")


def rain_box(m):
    # It has an umbrella of its own. The post is wet all the same.
    m.box(0.56, 0.16, 0.5).paint("ruinTop")
    m.box(0.13, 0.7, 0.13).at(0, 0.16, 0).paint("steamRoot")
    m.box(0.58, 0.54, 0.46).at(0, 0.62, 0).paint("parasolRed")
    m.box(0.64, 0.07, 0.52).at(0, 0.6, 0).paint("parasolDark")
    m.box(0.42, 0.16, 0.05).at(0, 0.94, 0.23).paint("iron")
    m.box(0.32, 0.07, 0.03).at(0, 0.98, 0.26).paint("voidBlack")
    m.box(0.25, 0.2, 0.04).at(0, 0.68, 0.23).paint("paintWhite")
    m.box(0.15, 0.05, 0.02).at(0, 0.79, 0.26).paint("inkIndigo")
    m.cylinder(0.04, 0.9, 5).at(0.18, 1.14, -0.12).paint("steamRoot")
    m.cone(0.72, 0.36, 8).at(0.08, 1.8, -0.02).paint("steamBright")
    m.cone(0.4, 0.22, 8).at(0.08, 1.98, -0.02).paint("steamLime")
    m.lathe([(0.12, 0), (0.17, 0.24)], 6).at(0.46, 0, 0.12).paint("jugLip")


def gale_box(m):
    # Chained down on four sides, with a flap that shuts by itself. Hard.
    m.box(0.9, 0.18, 0.8).paint("stormSlateDark")
    m.box(0.24, 0.5, 0.24).at(0, 0.18, 0).paint("wetCopperDark")
    m.box(0.72, 0.62, 0.52).at(0, 0.62, 0).paint("canvasRed")
    m.prism(0.78, 0.26, 0.6).at(0, 1.24, 0).paint("wetCopper")
    m.box(0.46, 0.18, 0.05).at(0, 0.98, 0.26).paint("iron")
    m.box(0.36, 0.07, 0.03).at(0, 1.02, 0.29).paint("voidBlack")
    m.box(0.28, 0.2, 0.04).at(0, 0.7, 0.27).paint("paintWhite")
    m.box(0.16, 0.05, 0.02).at(0, 0.8, 0.3).paint("inkIndigo")
    for s in (-1, 1):
        for z in (-0.3, 0.3):
            m.box(0.06, 0.96, 0.06).tilt(z=s * 20).at(s * 0.5, 0.1, z).paint("iron")


def choir_box(m):
    # A great green bottle on its side, on a stand of white stone. One puts it in at the neck.
    m.box(0.8, 0.14, 0.6).paint("choirShade")
    m.box(0.3, 0.6, 0.3).at(0, 0.14, 0).paint("choirWhite")
    m.box(0.62, 0.12, 0.5).at(0, 0.74, 0).paint("choirGold")
    m.cylinder(0.3, 0.5, 8).tilt(x=90).at(0, 1.12, -0.3).paint("copperGreen")
    m.cylinder(0.3, 0.16, 8, top=0.13).tilt(x=90).at(0, 1.12, 0.2).paint("copperGreen")
    m.cylinder(0.13, 0.16, 8).tilt(x=90).at(0, 1.12, 0.34).paint("glassGreen")
    m.cylinder(0.09, 0.03, 8).tilt(x=90).at(0, 1.12, 0.5).paint("voidBlack")
    m.box(0.3, 0.02, 0.34).at(0, 1.42, -0.06).paint("paintWhite")
    m.box(0.18, 0.02, 0.05).at(0, 1.44, -0.06).paint("inkIndigo")
    # The cork hangs on a string.
    m.box(0.02, 0.3, 0.02).at(0.16, 0.78, 0.46).paint("rope")
    m.box(0.12, 0.13, 0.12).at(0.16, 0.66, 0.46).paint("rope")


def sound_box(m):
    # A tin on a line, over a pulley. It is let down a little when nobody is looking.
    m.lathe([(0.42, 0), (0.42, 0.16), (0.3, 0.22)], 8).paint("wreckTar")
    m.box(0.12, 2.1, 0.12).at(0, 0.1, -0.24).paint("wreckDeck")
    m.box(0.12, 0.12, 0.5).at(0, 2.1, -0.06).paint("wreckDeck")
    m.cylinder(0.12, 0.08, 8).tilt(z=90).at(0.04, 2.02, 0.14).paint("brass")
    m.box(0.03, 0.66, 0.03).at(0, 1.4, 0.14).paint("paintWhite")
    m.lathe([(0.3, 0.7), (0.34, 0.78), (0.34, 1.34), (0.24, 1.44)], 8).at(0, 0, 0.06).paint("canvasBlue")
    for y in (0.8, 1.26):
        m.lathe([(0.36, y), (0.36, y + 0.07)], 8).at(0, 0, 0.06).paint("dustWhite")
    m.box(0.36, 0.09, 0.05).at(0, 1.12, 0.39).paint("voidBlack")
    m.box(0.26, 0.18, 0.03).at(0, 0.89, 0.39).paint("paintWhite")
    m.box(0.15, 0.04, 0.02).at(0, 0.98, 0.41).paint("inkIndigo")
    for k, r in enumerate((0.26, 0.22, 0.17)):
        m.lathe([(r - 0.09, 0), (r, 0.01), (r, 0.08), (r - 0.09, 0.09)], 8).at(0.4, 0.02 + k * 0.08, 0.2).paint("rope")


def camp_box(m):
    # A tin trunk on three survey staves, wrapped in felt so that the lid cannot be heard.
    for a, b in ((-0.2, 0.16), (0.2, 0.16), (0, -0.22)):
        for i in range(4):
            m.box(0.08, 0.2, 0.08).at(a * (1.5 - i * 0.2), i * 0.19, b * (1.5 - i * 0.2)).paint(("canvasRed", "paintWhite")[i % 2])
    m.box(0.62, 0.7, 0.5).at(0, 0.74, 0).paint("parasolDark")
    m.box(0.68, 0.14, 0.56).at(0, 1.36, 0).paint("furShade")
    m.box(0.6, 0.1, 0.48).at(0, 1.5, 0).paint("parasolDark")
    for x in (-0.22, 0.22):
        m.box(0.07, 0.86, 0.54).at(x, 0.74, 0).paint("bootLeather")
        m.box(0.1, 0.1, 0.04).at(x, 1.3, 0.29).paint("brass")
    slot(m, 1.2, 0.27)


def sky_box(m):
    # A float with a slot in it. The way in is from above, and is seldom hit.
    m.lathe([(0.5, 0), (0.5, 0.12), (0.3, 0.2)], 10).paint("clothNavy")
    m.lathe([(0.3, 0.2), (0.42, 0.5), (0.42, 0.86)], 10).paint("paintWhite")
    m.lathe([(0.43, 0.86), (0.43, 0.96)], 10).paint("clothNavy")
    m.lathe([(0.42, 0.96), (0.38, 1.36), (0.2, 1.6), (0.0, 1.64)], 10).paint("parasolRed")
    m.box(0.5, 0.9, 0.1).at(0, 0.42, 0.36).paint("parasolRed")
    slot(m, 1.12, 0.41)
    # A tin funnel on top, for what is let go of over it, dented all round.
    m.lathe([(0.1, 1.56), (0.34, 1.86), (0.38, 1.86)], 8).paint("fishSilver")
    m.rock(0.07, 0.2).at(0.46, 0.06, 0.3).paint("rockLight")
    m.box(0.2, 0.02, 0.14).turn(24).at(0.44, 0.02, 0.42).paint("lampPaper")


BOXES = (quay_box, stair_box, fen_box, maw_box, boot_box, wreck_box, rain_box, gale_box, choir_box, sound_box, camp_box, sky_box)
# The staff of the flag of each: how far to its side, from which height and up to which.
FLAGS = (
    (-0.44, 1.0, 2.3), (-0.44, 0.86, 2.1), (-0.42, 1.0, 2.35), (-0.42, 0.9, 2.15),
    (-0.38, 1.0, 2.3), (-0.46, 0.7, 2.2), (-0.8, 0.0, 2.35),
    (-0.46, 0.9, 2.3),
    (-0.42, 0.0, 2.2),
    (-0.48, 0.0, 2.3),
    (-0.42, 0.9, 2.2),
    (-0.56, 0.0, 2.3),
)


@model("post-box", GROUP, variants=TOWNS)
def post_box(m, v):
    BOXES[v](m)


@model("post-flag", GROUP, variants=TOWNS, sits="free")
def post_flag(m, v):
    """Up while a letter waits: a gold flag with an envelope on it, on the left of the box."""
    x, low, top = FLAGS[v]
    if low > 0:
        m.box(0.14, 0.14, 0.12).at(x + 0.04, low + 0.04, 0).paint("iron")
    m.box(0.08, top - low, 0.08).at(x, low, 0).paint("paintWhite")
    m.box(0.12, 0.1, 0.12).at(x, top, 0).paint("paintRed")
    m.box(0.92, 0.6, 0.06).at(x - 0.48, top - 0.62, 0).paint("sunGold")
    for side in (-1, 1):
        m.box(0.7, 0.42, 0.03).at(x - 0.48, top - 0.53, side * 0.04).paint("paintWhite")
        for lean in (-1, 1):
            m.box(0.38, 0.07, 0.02).tilt(z=lean * 30).at(
                x - 0.48 + lean * 0.16, top - 0.28, side * 0.06
            ).paint("paintRed")


# --- The boards of jobs -------------------------------------------------------------

PAPERS = ("paintWhite", "canvas", "lampPaper", "paintWhite", "canvas", "paintWhite", "lampPaper", "canvas")
PINS = ("paintRed", "brass", "clothTeal")


def tags(m, y, z, width=1.7, paper=PAPERS, pin=None, lean=1.0):
    """Eight tags on hooks, in two rows, none of them quite straight."""
    for i in range(8):
        x = (i % 4 - 1.5) * width / 4
        low = y + (0.0 if i >= 4 else 0.58)
        turn = m.between(-7, 7) * lean
        m.box(0.27, 0.36, 0.03).tilt(z=turn).at(x, low, z).paint(paper[i])
        m.box(0.15, 0.04, 0.02).tilt(z=turn).at(x, low + 0.18, z + 0.025).paint("inkIndigo")
        m.box(0.07, 0.07, 0.06).at(x, low + 0.36, z + 0.01).paint(pin or PINS[i % 3])


def quay_board(m):
    # Somebody's old boat, stood on its stern, and its oars.
    for x in (-0.98, 0.98):
        m.box(0.14, 1.9, 0.14).at(x, 0, -0.04).paint("post")
        m.box(0.2, 0.1, 0.2).at(x, 1.88, -0.04).paint("paintRed")
    for i, y in enumerate((0.5, 0.79, 1.08, 1.37)):
        m.box(1.92, 0.27, 0.08).at(0, y, 0).paint("paintBlue" if i % 2 else "roofBlue")
    m.box(1.98, 0.09, 0.14).at(0, 1.64, 0.01).paint("woodPale")
    m.box(1.98, 0.09, 0.14).at(0, 0.42, 0.01).paint("woodPale")
    for side in (-1, 1):
        m.box(0.07, 1.7, 0.07).tilt(z=side * 66).at(side * 0.76, 1.56, -0.09).paint("woodPale")
        m.box(0.2, 0.42, 0.06).tilt(z=side * 66).at(side * -0.72, 2.22, -0.09).paint("paintRed")
    m.lathe([(0.14, 0), (0.24, 0.1), (0.24, 0.24), (0.12, 0.34)], 7).at(0.78, 0, 0.24).paint("paintRed")
    m.box(0.5, 0.1, 0.5).at(0.78, 0.13, 0.24).scale(0.98).paint("paintWhite")
    tags(m, 0.52, 0.07)


def stair_board(m):
    # Hung up level. The board is not: it stands on the stair.
    with m.group() as all_of_it:
        for x in (-0.98, 0.98):
            m.box(0.34, 0.16, 0.34).at(x, 0.04, 0).paint("ivoryDark")
            m.cylinder(0.12, 1.6, 7).at(x, 0.2, 0).paint("ivory")
            m.box(0.32, 0.12, 0.32).at(x, 1.8, 0).paint("ivoryLight")
        m.box(2.5, 0.18, 0.36).at(0, 1.92, 0).paint("ivory")
        m.prism(2.2, 0.36, 0.3).at(0, 2.1, 0).paint("ivoryLight")
        m.box(1.78, 1.3, 0.08).at(0, 0.44, -0.02).paint("poolDeep")
        m.ball(0.13).at(0, 2.2, 0.17).paint("coralOrange")
    all_of_it.tilt(z=-3)
    tags(m, 0.52, 0.05, 1.64, pin="coralOrange", lean=0.0)
    for x, h, colour in ((1.24, 0.5, "coralPink"), (1.4, 0.34, "coralMagenta"), (-1.3, 0.4, "coralYellow")):
        m.cylinder(0.07, h, 5, top=0.12).at(x, 0, 0.16).paint(colour)
        m.cylinder(0.05, h * 0.6, 5, top=0.08).tilt(z=-28).at(x + 0.05, 0.1, 0.16).paint(colour)


def fen_board(m):
    # The door of a house that is not using it. One may knock.
    for x in (-1.04, 1.04):
        m.box(0.16, 2.0, 0.16).tilt(z=x * 2).at(x, 0, 0).paint("bogWood")
    m.box(2.5, 0.14, 0.18).tilt(z=-2).at(0, 1.92, 0).paint("bogWood")
    for i in range(6):
        m.box(0.31, 1.44, 0.08).at(-0.8 + i * 0.32, 0.36, 0).paint("fenWood" if i % 2 else "fenDeck")
    for y in (0.4, 1.66):
        m.box(1.92, 0.09, 0.05).at(0, y, 0.05).paint("iron")
    m.lathe([(0.05, 0), (0.09, 0.05), (0.05, 0.12)], 6).at(0.9, 0.94, 0.09).paint("brass")
    # A lamp, so that it can be read when it is worth reading.
    m.box(0.4, 0.06, 0.06).at(-1.24, 1.7, 0).paint("iron")
    m.pyramid(0.26, 0.12, 0.26).at(-1.4, 1.52, 0).paint("iron")
    m.box(0.18, 0.24, 0.18).at(-1.4, 1.28, 0).paint("lantern").use("lamp")
    m.light(-1.4, 1.4, 0)
    for x, h, lean in ((1.3, 0.9, 6), (1.42, 0.7, -8), (1.2, 0.6, 12), (-1.24, 0.6, -9)):
        m.box(0.05, h, 0.05).tilt(z=lean).at(x, 0, 0.14).paint("reedStem")
        m.box(0.09, 0.2, 0.09).tilt(z=lean).at(x - math.sin(math.radians(lean)) * h, h - 0.06, 0.14).paint("bogWood")
    tags(m, 0.48, 0.07, 1.6, pin="brass")


def maw_board(m):
    # Two that he has lost, and a plate off the forge between them.
    for side in (-1, 1):
        for i, (r, y) in enumerate(((0.24, 0), (0.21, 0.5), (0.17, 1.0), (0.11, 1.46))):
            m.cylinder(r, 0.54, 7, top=max(0.02, r - 0.05)).tilt(z=side * (4 + i * 9)).at(
                side * (1.12 - 0.0 * i) - side * (0, 0.03, 0.12, 0.3)[i], y, 0
            ).paint(("ivoryShade", "ivory", "ivory", "ivoryLight")[i])
    m.box(1.86, 1.36, 0.1).at(0, 0.42, 0).paint("iron")
    m.box(1.7, 1.2, 0.04).at(0, 0.5, 0.05).paint("blackSandLight")
    for x in (-0.87, 0.87):
        m.box(0.08, 0.08, 0.05).at(x, 1.68, 0.07).paint("brass")
    m.box(1.0, 0.1, 0.1).at(0, 0.3, 0.02).paint("bronze")
    m.cylinder(0.24, 0.16, 7, top=0.3).at(0, 0, 0.26).paint("bronzeDark")
    m.rock(0.2).at(0, 0.18, 0.26).paint("emberMid").use("flame")
    tags(m, 0.54, 0.09, 1.6, paper=("ivoryWarm", "canvas", "ivoryWarm", "lampPaper") * 2, pin="bronze")


def boot_board(m):
    # A sledge that has done enough. Its dogs agree.
    for x in (-0.92, 0.92):
        m.box(0.12, 2.0, 0.14).at(x, 0, 0).paint("tentOrangeDark")
        m.box(0.12, 0.12, 0.42).at(x, 1.98, 0.14).paint("tentOrangeDark")
        m.box(0.12, 0.2, 0.12).at(x, 1.84, 0.32).paint("tentOrangeDark")
    for i, y in enumerate((0.46, 0.75, 1.04, 1.33, 1.62)):
        m.box(1.9, 0.24, 0.08).at(0, y, 0).paint("woodPale" if i % 2 else "plank")
    m.box(2.06, 0.12, 0.34).at(0, 2.08, 0.04).paint("snow")
    m.box(1.3, 0.09, 0.26).at(-0.2, 2.19, 0.03).paint("snow")
    for x in (-0.92, 0.92):
        m.box(0.52, 0.18, 0.5).at(x, 0, 0.04).paint("snow")
        m.box(0.32, 0.12, 0.32).at(x, 0.18, 0.02).paint("snowShade")
    # A pair of mittens, on their string.
    m.box(0.05, 0.4, 0.04).at(1.08, 1.3, 0.1).paint("feltRed")
    m.box(0.2, 0.28, 0.12).at(1.08, 1.06, 0.12).paint("feltRed")
    m.box(0.1, 0.14, 0.1).at(0.96, 1.16, 0.12).paint("feltRed")
    tags(m, 0.52, 0.07, 1.6, pin="feltBlue")


def wreck_board(m):
    # A sail with a hole in it, between two spars that lean on each other's word.
    for side, lean in ((-1, -4), (1, 5)):
        m.cylinder(0.09, 2.3, 6).tilt(z=lean).at(side * 1.0, 0, 0).paint("wreckDeckDark")
        m.box(0.46, 0.3, 0.42).at(side * 1.0, 0, 0).paint("wreckTar")
        for y in (0.62, 1.12, 1.6):
            m.box(0.3, 0.07, 0.12).tilt(z=side * 14).at(side * 0.95, y, 0).paint("rope")
    m.cylinder(0.06, 2.3, 6).tilt(z=87).at(1.14, 1.88, 0).paint("wreckDeckDark")
    m.box(1.72, 1.32, 0.06).tilt(z=-1.5).at(0, 0.46, 0).paint("canvas")
    m.box(0.46, 1.32, 0.02).tilt(z=-1.5).at(0.32, 0.46, 0.035).paint("canvasRed")
    m.box(0.4, 0.34, 0.03).tilt(z=9).at(-0.66, 0.4, 0.04).paint("canvasBlue")
    m.cylinder(0.26, 0.08, 8).tilt(x=90).at(-1.05, 0.62, 0.16).paint("paintWhite")
    m.cylinder(0.14, 0.1, 8).tilt(x=90).at(-1.05, 0.62, 0.17).paint("wreckTar")
    tags(m, 0.5, 0.07, 1.6, pin="iron", lean=1.6)


def rain_board(m):
    # Under a leaf, which keeps off some of it.
    for x in (-0.96, 0.96):
        m.cylinder(0.09, 2.1, 5).at(x, 0, 0).paint("steamRoot")
        for y in (0.3, 1.1):
            m.cylinder(0.11, 0.05, 5).at(x, y, 0).paint("steamRootTop")
    for i in range(6):
        m.box(0.29, 1.36, 0.08).at(-0.75 + i * 0.3, 0.42, 0).paint("woodPale" if i % 2 else "steamRootTop")
    for y in (0.44, 1.7):
        m.box(1.86, 0.08, 0.05).at(0, y, 0.05).paint("steamRoot")
    # The leaf, folded along its middle, with a drip at each end.
    for side in (-1, 1):
        m.box(1.24, 0.07, 0.92).tilt(z=side * 14).at(side * 0.6, 2.13, 0.12).paint(
            "steamBright" if side > 0 else "steamGreen"
        )
        m.box(0.44, 0.07, 0.6).tilt(z=side * -26).at(side * 1.34, 2.14, 0.12).paint(
            "steamGreen" if side > 0 else "steamDark"
        )
    m.box(0.1, 0.09, 1.1).at(0, 2.24, 0.14).paint("steamVein")
    m.lathe([(0.15, 0), (0.21, 0.28)], 7).at(1.44, 0, 0.14).paint("jugLip")
    m.cylinder(0.18, 0.03, 7).at(1.44, 0.24, 0.14).paint("poolMint")
    tags(m, 0.52, 0.08, 1.6, pin="parasolRed", lean=0.7)


def gale_board(m):
    # The lid of a great chest, let into two stones, and a chain over the top of it all.
    for x in (-1.04, 1.04):
        m.box(0.44, 0.5, 0.6).at(x, 0, 0).paint("stormSlateDark")
        m.box(0.24, 1.7, 0.3).at(x, 0.4, 0).paint("stormSlateLight")
        m.box(0.32, 0.12, 0.38).at(x, 2.06, 0).paint("crownGold")
    m.box(1.9, 1.5, 0.12).at(0, 0.44, -0.02).paint("stormPlankDark")
    for y in (0.4, 1.86):
        m.box(1.96, 0.12, 0.2).at(0, y, 0).paint("wetCopper")
    for i in range(9):
        x = -0.92 + i * 0.23
        m.box(0.2 if i % 2 else 0.1, 0.1, 0.08 if i % 2 else 0.18).at(x, 2.12 + 0.16 * (1 - (x / 0.92) ** 2), 0).paint("iron")
    # One tag has got away as far as this.
    m.box(0.27, 0.34, 0.03).tilt(z=38).at(1.06, 1.36, 0.18).paint("paintWhite")
    tags(m, 0.54, 0.07, 1.6, pin="canvasRed", lean=1.9)


def choir_board(m):
    # The hymn board of the city: a pointed frame of white stone, blue inside, and a stave to hang tags on.
    for x in (-1.0, 1.0):
        m.box(0.34, 0.2, 0.5).at(x, 0, 0).paint("choirShade")
        m.box(0.2, 1.9, 0.24).at(x, 0.2, 0).paint("choirWhite")
        m.box(0.28, 0.1, 0.32).at(x, 2.06, 0).paint("choirGold")
    m.box(1.86, 1.6, 0.1).at(0, 0.44, -0.04).paint("choirDeep")
    m.box(2.2, 0.12, 0.26).at(0, 2.12, 0).paint("choirWhite")
    m.prism(2.2, 0.66, 0.24).at(0, 2.24, 0).paint("choirWhite")
    m.prism(1.4, 0.4, 0.28).at(0, 2.28, 0).paint("paneBlue")
    m.box(0.09, 0.3, 0.34).at(0, 2.32, 0).paint("choirGold")
    for i in range(5):
        m.box(1.8, 0.03, 0.05).at(0, 0.6 + i * 0.28, 0.02).paint("choirGold")
    m.box(1.9, 0.12, 0.2).at(0, 0.36, 0).paint("choirGold")
    tags(m, 0.52, 0.07, 1.6, pin="sunGold", lean=0.5)


def sound_board(m):
    # A hatch cover, stood up, with felt under everything that could knock against it.
    for x in (-1.0, 1.0):
        m.box(0.16, 2.1, 0.16).at(x, 0, 0).paint("wreckTar")
        m.box(0.4, 0.14, 0.5).at(x, 0, 0).paint("dustWhite")
        m.lathe([(0.1, 0), (0.17, 0.05), (0.17, 0.16), (0.1, 0.21)], 7).at(x, 2.08, 0).paint("rope")
    for i in range(5):
        m.box(0.36, 1.4, 0.09).at(-0.74 + i * 0.37, 0.42, 0).paint("wreckDeck" if i % 2 else "wreckHullTop")
    for y in (0.38, 1.78):
        m.box(1.92, 0.1, 0.15).at(0, y, 0).paint("dustWhite")
    m.box(2.2, 0.08, 0.6).tilt(x=12).at(0, 2.06, 0.06).paint("canvasBlue")
    m.box(2.24, 0.06, 0.1).at(0, 1.98, 0.35).paint("paintWhite")
    # Somebody's finger, on a small sign.
    m.box(0.4, 0.3, 0.04).at(1.28, 1.3, 0.04).paint("paintWhite")
    m.box(0.06, 0.18, 0.03).at(1.28, 1.36, 0.07).paint("skinTan")
    m.box(0.12, 0.08, 0.03).at(1.28, 1.32, 0.07).paint("skinTan")
    tags(m, 0.5, 0.07, 1.6, pin="dustWhite", lean=0.4)


def camp_board(m):
    # The first page, on canvas, laced between two staves. The jobs hang where the island should be.
    for x in (-1.04, 1.04):
        for i in range(5):
            m.box(0.12, 0.49, 0.12).at(x, i * 0.49, 0).paint(("paintWhite", "canvasRed")[i % 2])
        m.box(0.36, 0.1, 0.36).at(x, 0, 0).paint("dawnTrunk")
    m.box(1.8, 1.7, 0.06).at(0, 0.42, -0.03).paint("canvas")
    m.box(1.8, 0.12, 0.09).at(0, 2.06, -0.03).paint("woodPale")
    m.box(1.8, 0.1, 0.09).at(0, 0.36, -0.03).paint("woodPale")
    for i in range(3):
        for x in (-0.96, 0.96):
            m.box(0.16, 0.05, 0.05).tilt(z=20 if i % 2 else -20).at(x, 0.7 + i * 0.5, 0).paint("rope")
    m.box(0.2, 0.05, 0.02).at(0.74, 1.88, 0.02).paint("canvasRed")
    tags(m, 0.52, 0.05, 1.6, pin="canvasRed", lean=0.6)


def sky_board(m):
    # It was let down on two ropes from a boom, so that nobody up there has to come and look at it.
    for x in (-1.06, 1.06):
        m.box(0.14, 2.5, 0.14).at(x, 0, -0.1).paint("paintWhite")
        for y in (0.5, 1.5):
            m.box(0.17, 0.24, 0.17).at(x, y, -0.1).paint("parasolRed")
        m.box(0.4, 0.1, 0.4).at(x, 0, -0.1).paint("clothNavy")
    m.box(2.5, 0.14, 0.16).at(0, 2.5, -0.1).paint("clothNavy")
    for x in (-0.7, 0.7):
        m.box(0.05, 0.42, 0.05).at(x, 2.12, -0.06).paint("rope")
    m.box(1.86, 1.72, 0.08).at(0, 0.42, -0.02).paint("wallBlue")
    for y in (0.36, 2.08):
        m.box(1.96, 0.1, 0.12).at(0, y, -0.02).paint("paintWhite")
    # A hook at the foot of it, in case they are looking.
    m.box(0.07, 0.3, 0.07).at(0, 0.1, -0.02).paint("fishSilver")
    m.box(0.2, 0.07, 0.07).at(0.08, 0.06, -0.02).paint("fishSilver")
    tags(m, 0.52, 0.07, 1.6, pin="parasolRed", lean=1.2)


BOARDS = (quay_board, stair_board, fen_board, maw_board, boot_board, wreck_board, rain_board, gale_board, choir_board, sound_board, camp_board, sky_board)


@model("job-board", GROUP, variants=TOWNS)
def job_board(m, v):
    BOARDS[v](m)
