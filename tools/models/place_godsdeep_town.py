"""
What makes a town of Soundings besides its first people (task 5.27): five more of them,
the coil that those in slippers carry, the slate of the Soft Soles and what they give, a
letter that came up on a hook, and the floats of the rope that is laid round the town.
"""

import math

from character import TOP
from kit import model
from place_choir_folk import robe
from place_godsdeep import rope, thing
from place_lashings_crews import prop
from townsfolk import FRONT, HEAD, HIP, arm, body, crate, eyes, hair_cap, head_of, legs, sitting, skull, townsperson


def lids(m, y=0.24, dark="hairGrey"):
    """Eyes that are nearly shut, and what is under them."""
    for x in (-0.11, 0.11):
        m.box(0.11, 0.04, 0.03).at(x, y, FRONT).paint("eye")
        m.box(0.11, 0.03, 0.02).at(x, y - 0.06, FRONT).paint(dark)


def slippers(m, leg=0.17):
    for s in (-1, 1):
        m.box(leg + 0.05, 0.13, leg + 0.16).at(s * (leg / 2 + 0.03), 0, 0.05).paint("dustWhite")


# --- People ------------------------------------------------------------------------------


@townsperson("wilhelmina")
def wilhelmina(m, v):
    """Wilhelmina Drop: an oilcloth coat hung with letters, a reel in one hand, and a line that goes down."""
    legs(m, "clothNavy", "dustWhite", leg=0.17)
    slippers(m)
    body(m, "canvasBlue", 0.52, 0.32, belt="bootLeather")
    m.box(0.58, 0.36, 0.38).at(0, HIP - 0.24, 0).paint("canvasBlue")
    for i, (x, y) in enumerate(((-0.15, 0.66), (0.13, 0.72), (-0.02, 0.88), (0.16, 0.94))):
        m.box(0.17, 0.12, 0.03).tilt(z=(8, -10, 4, -6)[i]).at(x, y, 0.175).paint("paintWhite")
        m.box(0.05, 0.05, 0.02).at(x + 0.03, y + 0.05, 0.195).paint(("canvasRed", "clothTeal")[i % 2])
    m.box(0.36, 0.3, 0.16).at(-0.32, 0.42, -0.02).paint("bootLeatherLight")
    m.box(0.38, 0.1, 0.18).at(-0.32, 0.66, -0.02).paint("bootLeather")
    reel = arm(m, 1, "canvasBlue", "skinTan", 0.52, 0.15, forward=60, bend=30)
    with reel:
        m.cylinder(0.13, 0.12, 8).tilt(z=90).at(0.06, -0.34, 0.06).paint("woodPale")
        m.cylinder(0.09, 0.16, 8).tilt(z=90).at(0.08, -0.34, 0.06).paint("rope")
    wind = arm(m, -1, "canvasBlue", "skinTan", 0.52, 0.15, forward=48, bend=56, out=-16)
    with wind:
        m.box(0.05, 0.14, 0.05).at(0, -0.42, 0.04).paint("brass")


@head_of("wilhelmina")
def wilhelmina_head(m, v):
    skull(m, "skinTan")
    eyes(m, height=0.08)
    m.box(0.07, 0.05, 0.03).at(0, 0.09, FRONT).paint("inkRed")
    hair_cap(m, "hairDark", 0.12, 0.34)
    m.box(0.12, 0.36, 0.12).at(0.2, -0.16, -0.18).paint("hairDark")
    m.box(0.14, 0.05, 0.14).at(0.2, -0.12, -0.18).paint("canvasRed")
    m.box(HEAD + 0.08, 0.13, 0.5).at(0, 0.45, -0.02).paint("canvasBlue")
    m.box(0.4, 0.04, 0.2).at(0, 0.45, 0.3).paint("clothNavy")
    m.box(0.15, 0.1, 0.03).at(0, 0.48, 0.24).paint("paintWhite")


@townsperson("jot")
def jot(m, v):
    """Jot, nine, on a small crate, one hand behind his ear and one held out with a copper in it."""
    crate(m, 0.44, 0.34, 0.36)
    for s in (-1, 1):
        m.box(0.13, 0.12, 0.34).at(s * 0.1, 0.32, 0.18).paint("canvasRed")
        m.box(0.11, 0.26, 0.11).at(s * 0.1, 0.08, 0.32).paint("canvasRed")
        m.box(0.15, 0.1, 0.24).at(s * 0.1, 0, 0.36).paint("dustWhite")
    body(m, "clothMustard", 0.36, 0.24, hip=0.34, height=0.5)
    for y in (0.44, 0.62):
        m.box(0.38, 0.06, 0.26).at(0, y, 0).paint("clothTeal")
    ear = arm(m, -1, "clothMustard", "skinDark", 0.36, 0.11, neck=0.84, forward=120, bend=70, out=26, upper=0.2, lower=0.2)
    with ear:
        m.box(0.12, 0.12, 0.05).at(0, -0.26, 0).paint("skinDark")
    coin = arm(m, 1, "clothMustard", "skinDark", 0.36, 0.11, neck=0.84, forward=74, bend=8, upper=0.22, lower=0.2)
    with coin:
        m.cylinder(0.05, 0.02, 7).at(0, -0.3, 0).paint("bronze")


@head_of("jot")
def jot_head(m, v):
    m.box(0.4, 0.38, 0.36).at(0, 0.02, 0).paint("skinDark")
    for x in (-0.1, 0.1):
        m.box(0.09, 0.03, 0.03).at(x, 0.2, 0.185).paint("eye")
    m.box(0.05, 0.05, 0.02).at(0, 0.08, 0.185).paint("inkRed")
    m.box(0.44, 0.14, 0.4).at(0, 0.32, -0.01).paint("hairDark")
    for i, (x, z) in enumerate(((-0.14, 0.06), (0.04, -0.08), (0.16, 0.08), (0.0, 0.12))):
        m.box(0.1, 0.12, 0.1).turn(i * 31).at(x, 0.42, z).paint("hairDark")
    for s in (-1, 1):
        m.box(0.06, 0.15, 0.1).at(s * 0.22, 0.12, 0).paint("skinDark")


@townsperson("thomasina")
def thomasina(m, v):
    """Thomasina Berth: starched from top to toe, a flat iron in one hand and a folded sheet over the other arm."""
    robe(m, "paintWhite", "wallBlue", 0.6, 0.46)
    body(m, "wallBlue", 0.52, 0.34)
    m.box(0.42, 0.62, 0.05).at(0, 0.5, 0.19).paint("paintWhite")
    m.box(0.54, 0.07, 0.37).at(0, 0.62, 0).paint("canvasBlue")
    m.box(0.56, 0.1, 0.38).at(0, 1.1, 0).paint("paintWhite")
    iron = arm(m, 1, "wallBlue", "skinLight", 0.52, 0.16, forward=34, bend=30)
    with iron:
        m.loft([
            [(-0.09, -0.52, -0.14), (0.09, -0.52, -0.14), (0.09, -0.42, -0.14), (-0.09, -0.42, -0.14)],
            [(-0.08, -0.52, 0.1), (0.08, -0.52, 0.1), (0.08, -0.44, 0.1), (-0.08, -0.44, 0.1)],
            [(-0.01, -0.52, 0.24), (0.01, -0.52, 0.24), (0.01, -0.47, 0.24), (-0.01, -0.47, 0.24)],
        ]).paint("iron")
        m.box(0.05, 0.05, 0.2).at(0, -0.34, 0).paint("woodPale")
    sheet = arm(m, -1, "wallBlue", "skinLight", 0.52, 0.16, forward=24, bend=70, out=-6)
    with sheet:
        m.box(0.34, 0.26, 0.3).at(0, -0.28, -0.06).paint("paintWhite")
        m.box(0.36, 0.05, 0.32).at(0, -0.2, -0.06).paint("canvasBlue")


@head_of("thomasina")
def thomasina_head(m, v):
    skull(m, "skinLight")
    eyes(m, height=0.08)
    m.box(0.3, 0.03, 0.02).at(0, 0.32, FRONT).paint("hairGinger")
    m.box(0.12, 0.03, 0.03).at(0, 0.09, FRONT).paint("inkRed")
    hair_cap(m, "hairGinger", 0.12, 0.2)
    # A cap with corners like a bed's.
    m.box(HEAD + 0.1, 0.16, 0.5).at(0, 0.44, -0.02).paint("paintWhite")
    m.box(HEAD + 0.12, 0.05, 0.52).at(0, 0.42, -0.02).paint("canvasBlue")
    for s in (-1, 1):
        m.box(0.12, 0.12, 0.12).turn(45).at(s * 0.2, 0.54, -0.02).paint("paintWhite")


@townsperson("caspar")
def caspar(m, v):
    """Caspar Lull: a long scarf, his cap low, and a rod held in two fingers, so as not to disturb."""
    legs(m, "clothGreen", "dustWhite", leg=0.17)
    slippers(m)
    body(m, "bootStitch", 0.48, 0.3, belt="bootLeatherDark")
    m.box(0.54, 0.3, 0.35).at(0, HIP - 0.18, 0).paint("bootStitch")
    m.box(0.5, 0.14, 0.36).at(0, 1.1, 0).paint("clothTeal")
    m.box(0.14, 0.6, 0.05).at(0.13, 0.54, 0.18).paint("clothTeal")
    m.box(0.15, 0.08, 0.06).at(0.13, 0.62, 0.185).paint("paintWhite")
    hush = arm(m, -1, "bootStitch", "skinMid", 0.48, 0.14, forward=60, bend=96, out=-30)
    with hush:
        m.box(0.05, 0.16, 0.05).at(0, -0.44, 0).paint("skinMid")
    rod = arm(m, 1, "bootStitch", "skinMid", 0.48, 0.14, forward=58, bend=20)
    with rod:
        with m.group() as pole:
            m.cylinder(0.03, 2.2, 6, top=0.012).at(0, -0.3, 0).paint("woodPale")
            m.cylinder(0.045, 0.34, 6).at(0, -0.3, 0).paint("canvasRed")
            m.cylinder(0.07, 0.07, 7).tilt(z=90).at(0.06, 0.0, 0.05).paint("brass")
        pole.tilt(x=124).at(0, -0.3, 0.02)


@head_of("caspar")
def caspar_head(m, v):
    skull(m, "skinMid")
    lids(m, 0.23, "blush")
    hair_cap(m, "hairGrey", 0.1, 0.26)
    m.box(0.3, 0.06, 0.05).at(0, 0.13, FRONT + 0.01).paint("hairGrey")
    m.box(HEAD + 0.06, 0.14, 0.5).at(0, 0.4, 0).paint("clothGreen")
    m.box(0.44, 0.05, 0.2).tilt(x=14).at(0, 0.36, 0.28).paint("clothGreen")
    m.box(0.1, 0.05, 0.1).at(0, 0.53, 0).paint("canvasRed")
    # A fly, stuck in the band.
    m.box(0.09, 0.09, 0.04).turn(20).at(0.2, 0.42, 0.24).paint("coralMagenta")


@townsperson("wakeling")
def wakeling(m, v):
    """Osgood Wakeling in his dressing gown on a folding chair: a notebook on one knee, and the shears beside him."""
    for s in (-1, 1):
        m.box(0.06, 0.62, 0.06).tilt(x=24).at(s * 0.3, 0, 0.14).paint("woodPale")
        m.box(0.06, 0.62, 0.06).tilt(x=-24).at(s * 0.3, 0, -0.14).paint("woodPale")
    m.box(0.62, 0.05, 0.48).at(0, 0.4, 0).paint("canvasRed")
    m.box(0.62, 0.62, 0.05).at(0, 0.46, -0.28).paint("canvasRed")
    for y in (0.6, 0.9):
        m.box(0.64, 0.08, 0.06).at(0, y, -0.28).paint("paintWhite")
    sitting(m, "wallBlue", "dustWhite", leg=0.15)
    with m.group():
        body(m, "clothPurple", 0.46, 0.3, hip=0.42, belt="paintWhite")
        m.box(0.54, 0.16, 0.5).at(0, 0.44, 0.12).paint("clothPurple")
        for s in (-1, 1):
            m.box(0.09, 0.5, 0.03).tilt(z=s * 9).at(s * 0.1, 0.56, 0.16).paint("wallPink")
        book = arm(m, 1, "clothPurple", "skinLight", 0.46, 0.13, neck=1.02, forward=36, bend=54)
        with book:
            m.box(0.26, 0.05, 0.32).at(-0.06, -0.36, 0.08).paint("inkRed")
            m.box(0.22, 0.03, 0.28).at(-0.06, -0.32, 0.08).paint("paintWhite")
        pen = arm(m, -1, "clothPurple", "skinLight", 0.46, 0.13, neck=1.02, forward=44, bend=52, out=-22)
        with pen:
            m.box(0.03, 0.22, 0.03).tilt(x=20).at(0, -0.38, 0.05).paint("mapleOrange")
    # As long as his arm, and quite new.
    for s in (-1, 1):
        m.box(0.06, 0.8, 0.03).tilt(z=s * 9).at(0.62 + s * 0.05, 0.3, 0.1).paint("fishSilver")
        m.lathe([(0.1, 0), (0.1, 0.05)], 7).tilt(x=90).at(0.62 + s * 0.12, 0.16, 0.12).paint("inkRed")
    m.box(0.09, 0.09, 0.06).at(0.62, 0.36, 0.11).paint("brass")


@head_of("wakeling")
def wakeling_head(m, v):
    skull(m, "skinLight")
    lids(m, 0.24, "clothPurple")
    m.box(0.1, 0.02, 0.03).at(0, 0.09, FRONT).paint("inkRed")
    for s in (-1, 1):
        m.box(0.1, 0.1, 0.12).at(s * 0.25, 0.18, 0).paint("paintWhite")
    hair_cap(m, "hairGrey", 0.08, 0.16)
    # A nightcap, ironed.
    m.box(HEAD + 0.08, 0.1, 0.48).at(0, 0.38, 0).paint("paintWhite")
    m.loft([
        [(-0.24, 0.46, -0.22), (0.24, 0.46, -0.22), (0.24, 0.46, 0.22), (-0.24, 0.46, 0.22)],
        [(-0.06, 0.72, -0.2), (0.16, 0.72, -0.2), (0.16, 0.72, 0.04), (-0.06, 0.72, 0.04)],
        [(0.24, 0.62, -0.18), (0.32, 0.62, -0.18), (0.32, 0.56, -0.1), (0.24, 0.56, -0.1)],
    ]).paint("wallBlue")
    m.ball(0.08, 1).at(0.32, 0.5, -0.14).paint("paintWhite")


@model("walker-coil", "townsfolk", sits="joint")
def walker_coil(m, v):
    """A coil of rope in both arms, as wide as whoever carries it, its middle at the hands."""
    for k, (r, y) in enumerate(((0.27, -0.12), (0.3, -0.02), (0.27, 0.08))):
        m.lathe([(r - 0.1, 0.1), (r - 0.1, 0), (r, 0.02), (r, 0.1), (r - 0.1, 0.1)], 9).at(0, y, 0.14).paint(("rope", "canvas", "rope")[k])
    m.box(0.07, 0.34, 0.07).at(0.14, -0.4, 0.34).paint("rope")
    m.box(0.12, 0.34, 0.12).at(0, -0.14, 0.4).paint("clothTeal")


# --- On the deck -------------------------------------------------------------------------


@thing("sound-slate")
def slate(m, v):
    """The slate of the Soft Soles, chalked very small, over a rack of felt slippers. One is left over."""
    for x in (-1.0, 1.0):
        m.box(0.16, 2.2, 0.16).at(x, 0, 0).paint("wreckTar")
        m.box(0.24, 0.1, 0.24).at(x, 2.18, 0).paint("dustWhite")
    m.box(1.9, 1.1, 0.08).at(0, 1.0, 0).paint("clothNavy")
    for y in (0.94, 2.06):
        m.box(1.96, 0.1, 0.14).at(0, y, 0).paint("wreckDeck")
    for i, long in enumerate((1.2, 0.9, 1.3, 0.6)):
        m.box(long, 0.04, 0.02).at(-0.75 + long / 2, 1.84 - i * 0.2, 0.05).paint("paintWhite")
    m.lathe([(0.12, 0), (0.12, 0.03)], 7).tilt(x=90).at(0.68, 1.3, 0.05).paint("sunGold")
    for y in (0.18, 0.56):
        m.box(1.9, 0.06, 0.4).at(0, y, 0.08).paint("wreckDeck")
    for i in range(9):
        x, y = -0.76 + (i % 5) * 0.38, 0.62 if i < 5 else 0.24
        colour = ("dustWhite", "canvasRed", "dustWhite", "clothTeal", "sunGold")[i % 5]
        for s in (-1, 1):
            if i == 8 and s > 0:
                continue
            m.box(0.12, 0.12, 0.3).at(x + s * 0.075, y, 0.12).paint(colour)
    m.stands(2.2, 0.5)


@thing("sound-letter", sits="free")
def letter(m, v):
    """The forty-first letter, on a hook over the edge: it is dry, and folded with a ruler."""
    m.box(0.3, 0.1, 0.3).paint("wreckTar")
    m.box(0.09, 1.5, 0.09).at(0, 0.08, 0).paint("wreckDeck")
    m.box(0.09, 0.09, 0.6).at(0, 1.52, -0.24).paint("wreckDeck")
    m.box(0.02, 0.36, 0.02).at(0, 1.18, -0.48).paint("paintWhite")
    m.box(0.1, 0.12, 0.05).at(0, 1.1, -0.48).paint("brass")
    m.box(0.5, 0.34, 0.05).at(0, 0.78, -0.48).paint("paintWhite")
    m.box(0.34, 0.04, 0.07).at(-0.02, 0.98, -0.48).paint("inkIndigo")
    m.box(0.24, 0.04, 0.07).at(-0.07, 0.88, -0.48).paint("inkIndigo")
    m.box(0.09, 0.09, 0.07).at(0.17, 1.0, -0.48).paint("canvasRed")


# --- The rope round the town --------------------------------------------------------------


@model("rope-buoy", "islet-godsdeep", variants=2, sits="water")
def rope_buoy(m, v):
    """One of the two floats of a gate: a cork as large as a bed with a coil on it, or a barrel with a flag."""
    if v == 0:
        m.lathe([(0.9, -0.4), (1.2, -0.05), (1.2, 0.3), (0.9, 0.56)], 9).paint("boxWoodLight")
        m.lathe([(1.23, 0.02), (1.23, 0.18)], 9).paint("canvasRed")
        for r, y in ((0.7, 0.52), (0.6, 0.72), (0.5, 0.92)):
            m.lathe([(r - 0.24, 0), (r, 0.02), (r, 0.2), (r - 0.24, 0.22)], 9).at(0, y, 0).paint("rope" if y != 0.72 else "canvas")
        m.box(0.12, 1.9, 0.12).at(0, 0.5, 0).paint("wreckDeck")
        m.lathe([(0.34, 0), (0.42, 0.16), (0.34, 0.32)], 8).at(0, 2.4, 0).paint("rope")
    else:
        m.lathe([(0.6, -0.4), (0.86, 0.0), (0.86, 0.4), (0.6, 0.8)], 9).paint("canvasBlue")
        for y in (-0.06, 0.4):
            m.lathe([(0.9, y), (0.9, y + 0.12)], 9).paint("dustWhite")
        m.box(0.1, 2.4, 0.1).at(0, 0.76, 0).paint("wreckDeck")
        m.box(0.9, 0.6, 0.05).at(0.48, 2.44, 0).paint("dustWhite")
        m.box(0.9, 0.18, 0.07).at(0.48, 2.64, 0).paint("canvasBlue")


@model("rope-light", "islet-godsdeep", sits="free")
def rope_light(m, v):
    """What blinks on the gate that comes next."""
    m.ball(0.32, 1).at(0, 3.2, 0).paint("sparkWhite").use("flame")


# --- What the Soft Soles give --------------------------------------------------------------


@model("hat-felt", "character", sits="joint")
def hat_felt(m, v):
    """A cap of slipper felt, pulled down, with the end of it hanging over, for the page."""
    m.lathe([(0.3, TOP - 0.08), (0.3, TOP + 0.05), (0.22, TOP + 0.17), (0.0, TOP + 0.22)], 8).paint("dustWhite").use("tint")
    m.lathe([(0.32, TOP - 0.1), (0.32, TOP + 0.01)], 8).paint("clothTeal").use("trim")
    m.loft([
        [(-0.1, TOP + 0.12, -0.12), (0.1, TOP + 0.12, -0.12), (0.1, TOP + 0.22, -0.06), (-0.1, TOP + 0.22, -0.06)],
        [(-0.05, TOP - 0.14, -0.38), (0.05, TOP - 0.14, -0.38), (0.05, TOP - 0.12, -0.3), (-0.05, TOP - 0.12, -0.3)],
    ]).paint("dustWhite").use("tint")
    m.ball(0.08, 1).at(0, TOP - 0.24, -0.34).paint("clothTeal").use("trim")


@prop("ear-trumpet")
def ear_trumpet(m, v):
    """A brass ear trumpet, its bell to the ground: one holds it to a deck, and there he is."""
    m.cylinder(0.03, 0.4, 7).at(0, -0.02, 0).paint("brass")
    m.lathe([(0.16, -0.32), (0.1, -0.2), (0.03, 0.0)], 9).paint("choirGold")
    m.lathe([(0.175, -0.34), (0.175, -0.3)], 9).paint("choirGoldPale")
    m.ball(0.05, 1).at(0, 0.36, 0).paint("ivoryLight")
