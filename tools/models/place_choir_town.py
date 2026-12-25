"""
What makes a town of the Sunken Choir besides its first people (task 5.25): five
more of them, one of whom is a snail, the shark that is walked home, the inn's
berths and the ship's stern one goes in by, five lamps that are out, the buoys of
the round, and what the Second Row gives.
"""

import math

from character import TOP
from kit import model
from place_choir_city import city_wall, flags, shell, thing
from place_choir_folk import robe
from place_lashings_crews import prop
from townsfolk import FRONT, HEAD, HIP, arm, beard, body, eyes, hair_cap, head_of, legs, skull, townsperson


def out(name, variants=1, sits="ground"):
    return model(name, "islet-sunken-choir", variants=variants, sits=sits)


def bottle(m, colour, letter=True):
    """Upright at the origin, 0.4 high, with something rolled up in it or not."""
    m.lathe([(0.09, 0), (0.1, 0.05), (0.1, 0.2), (0.035, 0.28), (0.035, 0.36)], 6).paint(colour)
    m.box(0.06, 0.07, 0.06).at(0, 0.35, 0).paint("rope")
    if letter:
        m.box(0.07, 0.16, 0.22).at(0, 0.04, 0).paint("paintWhite")


# --- People --------------------------------------------------------------------------


@townsperson("lambert")
def lambert(m, v):
    """Lambert Flask: a postman's coat with corks for buttons, a bag full of necks, and one bottle held to the light."""
    legs(m, "clothNavy", "bootLeatherDark", leg=0.18)
    m.box(0.62, 0.36, 0.42).at(0, HIP - 0.26, 0).paint("canvasBlue")
    body(m, "canvasBlue", 0.58, 0.38, belt="bootLeather")
    m.box(0.6, 0.14, 0.4).at(0, 1.14, 0).paint("canvasRed")
    for y in (0.78, 0.92, 1.05):
        m.box(0.08, 0.07, 0.06).at(0, y, 0.2).paint("rope")
    # The bag hangs on his right, and no two of them are the same green.
    m.box(0.09, 0.8, 0.44).tilt(z=34).at(0.04, 0.58, 0).paint("bootLeather")
    m.box(0.24, 0.42, 0.5).at(-0.4, 0.36, 0).paint("bootLeather")
    for i, colour in enumerate(("glassGreen", "copperGreen", "lampSky")):
        with m.group() as one:
            bottle(m, colour, letter=False)
        one.scale(0.8, 0.9, 0.8).at(-0.4, 0.6, -0.15 + i * 0.15)
    held = arm(m, 1, "canvasBlue", "skinTan", 0.58, 0.17, forward=104, bend=34, out=8)
    with held:
        with m.group() as one:
            bottle(m, "lampSky")
        one.tilt(x=180).at(0, -0.24, 0.06)
    arm(m, -1, "canvasBlue", "skinTan", 0.58, 0.17, forward=10, bend=16)


@head_of("lambert")
def lambert_head(m, v):
    skull(m, "skinTan")
    eyes(m)
    hair_cap(m, "hairGinger", 0.1, 0.22)
    beard(m, "hairGinger", 0.08)
    m.box(0.14, 0.1, 0.08).at(0, 0.15, FRONT + 0.02).paint("blush")
    m.box(HEAD + 0.08, 0.14, 0.5).at(0, 0.44, 0).paint("canvasBlue")
    m.box(HEAD + 0.09, 0.05, 0.51).at(0, 0.43, 0).paint("canvasRed")
    m.box(0.4, 0.04, 0.18).at(0, 0.42, 0.3).paint("inkIndigo")
    m.box(0.1, 0.12, 0.05).at(0, 0.48, 0.26).paint("rope")


@townsperson("honora")
def honora(m, v):
    """Honora Cushing: round, soft and grey, a folded blanket over one arm, and the other hand held out flat."""
    robe(m, "slateViolet", "ivoryLight", 0.7, 0.54)
    body(m, "slateViolet", 0.58, 0.42, belt="ivoryLight")
    m.box(0.44, 0.62, 0.05).at(0, 0.24, 0.27).paint("ivoryLight")
    m.box(0.66, 0.2, 0.48).at(0, 1.1, 0).paint("wallPink")
    m.box(0.16, 0.24, 0.05).at(0, 1.0, 0.25).paint("wallPink")
    carries = arm(m, -1, "slateViolet", "skinMid", 0.58, 0.17, forward=30, bend=70, out=6)
    with carries:
        m.box(0.42, 0.16, 0.5).at(-0.02, -0.32, 0.14).paint("canvasBlue")
        m.box(0.43, 0.06, 0.51).at(-0.02, -0.22, 0.14).paint("paintWhite")
        m.box(0.4, 0.14, 0.46).at(-0.02, -0.14, 0.14).paint("clothMustard")
    # Flat, palm down: everything under it lies a little lower.
    arm(m, 1, "slateViolet", "skinMid", 0.58, 0.17, forward=46, bend=38, out=14)


@head_of("honora")
def honora_head(m, v):
    skull(m, "skinMid")
    for x in (-0.12, 0.12):
        m.box(0.12, 0.04, 0.03).at(x, 0.24, FRONT).paint("eye")
        m.box(0.09, 0.05, 0.02).at(x * 1.4, 0.14, FRONT).paint("blush")
    hair_cap(m, "hairGrey", 0.14, 0.3)
    m.ball(0.17, 1).at(0, 0.56, -0.12).paint("hairGrey")
    m.box(HEAD + 0.12, 0.08, 0.52).at(0, 0.42, -0.02).paint("ivoryLight")
    m.box(0.5, 0.1, 0.06).at(0, 0.46, 0.25).paint("paintWhite")


@townsperson("avis")
def avis(m, v):
    """Avis Treble: a canvas suit let down to the waist, her rod over one shoulder, and a hand up where the note is."""
    legs(m, "canvas", "brass", leg=0.2)
    m.box(0.56, 0.2, 0.4).at(0, HIP - 0.06, 0).paint("canvas")
    body(m, "clothTeal", 0.48, 0.3, belt="brass")
    for s in (-1, 1):
        # The empty sleeves, tied about her.
        m.box(0.12, 0.42, 0.1).tilt(z=s * 16).at(s * 0.1, 0.36, 0.22).paint("canvas")
    m.box(0.36, 0.12, 0.34).at(0, 1.16, 0).paint("choirGoldPale")
    high = arm(m, 1, "clothTeal", "skinDark", 0.48, 0.14, forward=128, bend=24, out=16)
    with high:
        m.box(0.16, 0.05, 0.16).at(0, -0.42, 0).paint("skinDark")
    rod = arm(m, -1, "clothTeal", "skinDark", 0.48, 0.14, forward=30, bend=100, out=6)
    with rod:
        with m.group() as pole:
            m.cylinder(0.035, 2.1, 6, top=0.015).at(0, -0.4, 0).paint("choirGold")
            m.cylinder(0.05, 0.3, 6).at(0, -0.4, 0).paint("rope")
        pole.tilt(x=116).at(0, -0.26, 0.02)


@head_of("avis")
def avis_head(m, v):
    skull(m, "skinDark")
    for x in (-0.12, 0.12):
        m.box(0.11, 0.03, 0.03).at(x, 0.27, FRONT).paint("eye")
    # Mouth open: it is a long one.
    m.box(0.13, 0.14, 0.04).at(0, 0.06, FRONT).paint("inkRed")
    m.box(0.09, 0.05, 0.05).at(0, 0.07, FRONT + 0.01).paint("wallPink")
    hair_cap(m, "hairDark", 0.12, 0.2)
    for i, (x, y) in enumerate(((-0.2, 0.52), (0, 0.6), (0.2, 0.52), (-0.1, 0.5), (0.12, 0.5))):
        m.ball(0.15, 1).at(x, y, -0.04 - 0.1 * (i > 2)).paint("hairDark")
    m.box(HEAD + 0.1, 0.07, 0.52).at(0, 0.4, 0).paint("canvasRed")


@townsperson("peregrine")
def peregrine(m, v):
    """Peregrine Stave: a scholar's gown over a fisherman's boots, a very long scroll, and one finger in the air."""
    robe(m, "inkIndigo", "choirGold", 0.62, 0.44, low=0.2)
    m.box(0.44, 0.2, 0.4).paint("bootLeatherDark")
    body(m, "inkIndigo", 0.48, 0.32)
    m.box(0.16, 0.7, 0.04).at(0, 0.56, 0.17).paint("paintWhite")
    for s in (-1, 1):
        m.box(0.08, 0.72, 0.05).at(s * 0.12, 0.54, 0.18).paint("canvasRed")
    finger = arm(m, 1, "inkIndigo", "skinLight", 0.48, 0.16, forward=60, bend=84, out=6)
    with finger:
        m.box(0.05, 0.16, 0.05).at(0, -0.5, 0.02).paint("skinLight")
    scroll = arm(m, -1, "inkIndigo", "skinLight", 0.48, 0.16, forward=36, bend=60)
    with scroll:
        m.cylinder(0.07, 0.4, 6).tilt(z=90).at(0.2, -0.36, 0.05).paint("choirGold")
    # Seven verses of it, down to the ground and along it.
    m.box(0.32, 0.84, 0.03).at(-0.33, 0.04, 0.42).paint("lampPaper")
    m.box(0.32, 0.03, 0.34).at(-0.33, 0.02, 0.58).paint("lampPaper")
    for i in range(7):
        m.box(0.22, 0.03, 0.02).at(-0.33, 0.16 + i * 0.1, 0.44).paint("inkRed" if i == 0 else "inkIndigo")


@head_of("peregrine")
def peregrine_head(m, v):
    skull(m, "skinLight")
    eyes(m, height=0.12)
    for x in (-0.13, 0.13):
        m.box(0.18, 0.03, 0.03).at(x, 0.33, FRONT + 0.02).paint("brass")
        m.box(0.18, 0.03, 0.03).at(x, 0.17, FRONT + 0.02).paint("brass")
        # He has gone red already.
        m.box(0.12, 0.08, 0.02).at(x * 1.2, 0.09, FRONT).paint("blush")
    hair_cap(m, "hairBlond", 0.08, 0.34)
    m.box(0.36, 0.14, 0.36).at(0, 0.42, 0).paint("inkIndigo")
    m.box(0.64, 0.05, 0.64).turn(45).at(0, 0.55, 0).paint("inkIndigo")
    m.box(0.04, 0.24, 0.04).at(0.36, 0.34, 0.06).paint("choirGold")


@townsperson("number-nine")
def number_nine(m, v):
    """Number Nine: a snail as high as a table, with a brass number on his house, a door, and a mat before it."""
    m.loft([
        [(-0.1, 0, -0.8), (0.1, 0, -0.8), (0.06, 0.05, -0.8), (-0.06, 0.05, -0.8)],
        [(-0.32, 0, -0.3), (0.32, 0, -0.3), (0.26, 0.24, -0.3), (-0.26, 0.24, -0.3)],
        [(-0.3, 0, 0.3), (0.3, 0, 0.3), (0.24, 0.3, 0.3), (-0.24, 0.3, 0.3)],
        [(-0.2, 0.02, 0.62), (0.2, 0.02, 0.62), (0.17, 0.5, 0.54), (-0.17, 0.5, 0.54)],
    ]).paint("dustShade")
    m.box(0.74, 0.04, 1.3).at(0, 0, -0.1).paint("skinTan")
    # His house, wound up from both sides.
    m.cylinder(0.62, 0.5, 12).tilt(z=90).at(0.25, 0.78, -0.2).paint("choirMid")
    for side in (-1, 1):
        for r, far, colour in ((0.5, 0.29, "paneTeal"), (0.36, 0.35, "choirPale"), (0.2, 0.41, "paneTeal")):
            m.cylinder(r, 0.08, 10).tilt(z=90).at(side * far + 0.04, 0.78, -0.2).paint(colour)
    # The door, a lamp that he does not light, and the 9, which he does polish.
    with m.group() as front:
        m.box(0.3, 0.44, 0.05).paint("canvasRed")
        m.box(0.38, 0.06, 0.08).at(0, 0.44, 0).paint("choirGold")
        m.box(0.05, 0.05, 0.05).at(0.09, 0.2, 0.04).paint("brass")
        for x, y, w, h in ((0, 0.86, 0.2, 0.05), (0, 0.7, 0.2, 0.05), (-0.08, 0.7, 0.05, 0.2), (0.08, 0.54, 0.05, 0.36), (0, 0.54, 0.2, 0.05)):
            m.box(w, h, 0.06).at(x, y, 0.02).paint("sunGold")
    front.turn(90).at(0.47, 0.4, -0.2)
    m.box(0.4, 0.03, 0.34).at(0.66, 0, -0.2).paint("rope")


@head_of("number-nine")
def number_nine_head(m, v):
    """Two eyes on stalks, and one brow. It hangs at the joint, so it is let down to where he has a neck."""
    low = -(HIP + 0.56) + 0.42
    m.box(0.36, 0.26, 0.26).at(0, low, 0.62).paint("dustShade")
    m.box(0.16, 0.03, 0.03).at(0, low + 0.07, 0.75).paint("inkRed")
    for s in (-1, 1):
        m.box(0.07, 0.36, 0.07).tilt(z=s * -10, x=12).at(s * 0.12, low + 0.24, 0.64).paint("dustShade")
        m.ball(0.09, 1).at(s * 0.19, low + 0.64, 0.7).paint("paintWhite")
        m.box(0.07, 0.09, 0.04).at(s * 0.19, low + 0.6, 0.78).paint("eye")
        m.box(0.13, 0.04, 0.05).tilt(z=s * 18).at(s * 0.19, low + 0.73, 0.75).paint("hairBrown")


@model("walker-catshark", "townsfolk", sits="free")
def walker_catshark(m, v):
    """A cat shark on four fins, spotted, with a collar and a bell. It faces +z."""
    m.loft([
        [(-0.02, 0.24, -0.78), (0.02, 0.24, -0.78), (0.02, 0.32, -0.78), (-0.02, 0.32, -0.78)],
        [(-0.1, 0.16, -0.36), (0.1, 0.16, -0.36), (0.07, 0.36, -0.36), (-0.07, 0.36, -0.36)],
        [(-0.17, 0.12, 0.08), (0.17, 0.12, 0.08), (0.12, 0.44, 0.08), (-0.12, 0.44, 0.08)],
        [(-0.17, 0.16, 0.4), (0.17, 0.16, 0.4), (0.13, 0.42, 0.4), (-0.13, 0.42, 0.4)],
        [(-0.08, 0.22, 0.64), (0.08, 0.22, 0.64), (0.06, 0.32, 0.64), (-0.06, 0.32, 0.64)],
    ]).paint("skinTan")
    m.box(0.22, 0.05, 0.7).at(0, 0.12, 0.08).paint("paintWhite")
    for z, high in ((-0.22, 0.2), (-0.56, 0.14)):
        m.box(0.05, high, 0.16).tilt(x=-24).at(0, 0.36 if z > -0.4 else 0.3, z).paint("bootLeather")
    m.box(0.05, 0.34, 0.12).tilt(x=-34).at(0, 0.28, -0.8).paint("bootLeather")
    for s in (-1, 1):
        for z in (0.2, -0.3):
            m.box(0.22, 0.05, 0.16).tilt(z=s * -34).at(s * 0.2, 0.09, z).paint("bootLeather")
        for x, y, z in ((0.13, 0.32, -0.02), (0.1, 0.3, -0.26), (0.15, 0.26, 0.16)):
            m.box(0.03, 0.08, 0.09).at(s * x, y, z).paint("bootLeatherDark")
        m.box(0.03, 0.07, 0.09).at(s * 0.13, 0.3, 0.46).paint("eye")
    m.box(0.36, 0.33, 0.07).at(0, 0.12, 0.28).paint("canvasRed")
    m.box(0.07, 0.08, 0.06).at(0, 0.06, 0.33).paint("choirGold")


# --- The inn, below --------------------------------------------------------------------

shell(
    "choir-cabins",
    flags(("wreckDeck", "wreckDeckDark", "wreckDeck"), 1.4),
    city_wall(glass=False, main="wreckHull", foot="wreckTar", pier="wreckDeck", every=3.5),
    stub="wreckHull",
)


@thing("choir-stern", sits="wall")
def stern(m, v):
    """The stern of a ship, let into the wall: two rows of lit windows, a carved rail, and a door where the rudder was."""
    for x, w in ((-1.72, 1.9), (1.72, 1.9)):
        m.box(w, 3.9, 0.5).at(x, 0, 0.24).paint("wreckHull")
    m.box(5.4, 1.5, 0.5).at(0, 2.5, 0.24).paint("wreckHull")
    for y in (0.7, 2.3, 3.94):
        m.box(5.7, 0.2, 0.7).at(0, y, 0.3).paint("choirGold" if y > 1 else "wreckTar")
    m.prism(5.4, 0.9, 0.5).at(0, 4.1, 0.24).paint("wreckHullTop")
    m.box(1.2, 0.36, 0.1).at(0, 4.22, 0.52).paint("paintWhite")
    m.box(0.8, 0.07, 0.04).at(0, 4.36, 0.58).paint("inkIndigo")
    # The windows of the great cabin, and of the one below it.
    for i in range(5):
        x = (i - 2) * 1.02
        m.box(0.76, 1.0, 0.1).at(x, 2.72, 0.5).paint("lampYellow").use("window")
        m.box(0.08, 1.0, 0.14).at(x, 2.72, 0.52).paint("wreckTar")
        m.box(0.76, 0.08, 0.14).at(x, 3.18, 0.52).paint("wreckTar")
    for s in (-1, 1):
        m.box(0.8, 0.8, 0.1).at(s * 1.7, 1.12, 0.5).paint("lampYellow").use("window")
        m.box(0.08, 0.8, 0.14).at(s * 1.7, 1.12, 0.52).paint("wreckTar")
        m.box(0.24, 4.0, 0.3).at(s * 2.7, 0, 0.44).paint("wreckDeck")
        # A lantern at each quarter, as she had.
        m.box(0.1, 0.1, 0.5).at(s * 2.7, 4.2, 0.6).paint("iron")
        m.box(0.26, 0.4, 0.26).at(s * 2.7, 3.86, 0.82).paint("lampPaper").use("lamp")
        m.box(0.32, 0.08, 0.32).at(s * 2.7, 4.26, 0.82).paint("choirGold")
        m.light(s * 2.7, 4.0, 0.9)
    m.box(1.3, 2.24, 0.14).at(0, 0, 0.3).paint("voidBlack")
    m.box(1.1, 2.1, 0.1).at(0, 0, 0.42).paint("wreckDeck")
    for x in (-0.28, 0, 0.28):
        m.box(0.05, 2.1, 0.13).at(x, 0, 0.42).paint("wreckTar")
    m.box(0.12, 0.12, 0.2).at(0.38, 1.0, 0.46).paint("brass")
    m.box(1.7, 0.1, 0.9).at(0, 0, 0.6).paint("wreckDeckDark")


SPREADS = (("canvasBlue", "sunGold"), ("canvasRed", "paintWhite"), ("clothGreen", "choirGoldPale"), ("clothPurple", "wallPink"))


@thing("choir-berth", 4)
def berth(m, v):
    """A captain's berth, sawn off with its own stern window over it. Its head is at -z, and its sheet is folded back."""
    cover, band = SPREADS[v]
    m.box(2.5, 0.12, 2.5).at(0, 0, 0).paint("wreckDeckDark")
    # The bit of ship behind it.
    m.box(2.5, 2.5, 0.22).at(0, 0.1, -1.1).paint("wreckHull")
    for y in (0.9, 2.5):
        m.box(2.66, 0.14, 0.32).at(0, y, -1.08).paint("choirGold")
    m.box(1.2, 1.0, 0.1).at(0, 1.26, -0.98).paint("paneBlue").use("window")
    for x in (-0.3, 0.3):
        m.box(0.07, 1.0, 0.14).at(x, 1.26, -0.96).paint("wreckTar")
    m.box(1.2, 0.07, 0.14).at(0, 1.72, -0.96).paint("wreckTar")
    m.box(1.36, 0.1, 0.18).at(0, 1.18, -0.95).paint("wreckDeck")
    # The berth: high sides, as at sea.
    m.box(1.2, 0.46, 2.04).at(-0.3, 0.1, 0).paint("wreckDeck")
    for s in (-1, 1):
        m.box(0.1, 0.72, 2.1).at(-0.3 + s * 0.6, 0.1, 0).paint("wreckTar")
    m.box(1.3, 0.62, 0.1).at(-0.3, 0.1, 1.04).paint("wreckTar")
    m.box(1.08, 0.14, 1.96).at(-0.3, 0.54, -0.02).paint("paintWhite")
    m.box(0.72, 0.14, 0.36).at(-0.3, 0.68, -0.76).paint("paintWhite")
    m.box(1.1, 0.14, 1.2).at(-0.3, 0.6, 0.36).paint(cover)
    m.box(1.11, 0.15, 0.18).at(-0.3, 0.61, -0.26).paint(band)
    m.box(0.3, 0.05, 0.3).turn(45).at(0.08, 0.76, -0.2).paint("paintWhite")
    # A sea chest, and on it what its captain left there.
    m.box(0.62, 0.4, 0.5).at(0.82, 0.1, -0.62).paint("bootLeather")
    m.box(0.66, 0.12, 0.54).at(0.82, 0.48, -0.62).paint("bootLeatherDark")
    m.box(0.12, 0.12, 0.05).at(0.82, 0.36, -0.36).paint("brass")
    if v == 0:
        m.box(0.36, 0.1, 0.26).at(0.82, 0.6, -0.62).paint("inkIndigo")
        m.box(0.12, 0.2, 0.05).at(0.82, 0.6, -0.5).paint("choirGold")
    elif v == 1:
        # Number two is in: a hat on the pillow, and a hill under the cover.
        m.ball(0.44, 1).scale(1, 0.5, 1.5).at(-0.3, 0.7, 0.3).paint(cover)
        m.box(0.62, 0.12, 0.3).at(-0.3, 0.8, -0.72).paint("clothNavy")
        m.box(0.36, 0.16, 0.24).at(-0.3, 0.9, -0.72).paint("clothNavy")
        m.box(0.12, 0.12, 0.05).at(-0.3, 0.9, -0.58).paint("choirGold")
    elif v == 2:
        m.cylinder(0.1, 0.3, 7).at(0.82, 0.6, -0.62).paint("lampSky")
        m.box(0.12, 0.06, 0.12).at(0.82, 0.9, -0.62).paint("mapleOrange")
    else:
        m.cylinder(0.14, 0.05, 8).at(0.82, 0.6, -0.62).paint("brass")
        m.cylinder(0.05, 0.16, 6).at(0.82, 0.65, -0.62).paint("paintWhite")
        m.box(0.05, 0.08, 0.05).at(0.82, 0.81, -0.62).paint("lampYellow").use("lamp")
        m.light(0.82, 0.9, -0.62)
    m.box(0.3, 0.24, 0.05).at(0.82, 1.36, -0.96).paint("paintWhite")
    for i in range(v + 1):
        m.box(0.04, 0.14, 0.03).at(0.82 + (i - v / 2) * 0.07, 1.41, -0.92).paint("inkIndigo")


# --- What the tales leave there --------------------------------------------------------


def street_lamp(m, lit):
    """A lamp of the Streets, once round and gold and now rather green, with a ladder rest across it."""
    m.lathe([(0.36, 0), (0.32, 0.16), (0.14, 0.3)], 8).paint("choirShade")
    m.cylinder(0.08, 2.3, 6).at(0, 0.2, 0).paint("choirGold" if lit else "copperGreen")
    m.box(0.8, 0.07, 0.07).at(0, 1.9, 0).paint("choirGold" if lit else "copperGreen")
    m.box(0.52, 0.08, 0.52).at(0, 2.48, 0).paint("choirGold")
    if lit:
        m.box(0.36, 0.56, 0.36).at(0, 2.56, 0).paint("lampPaper").use("flame")
    else:
        m.box(0.36, 0.56, 0.36).at(0, 2.56, 0).paint("choirDeep")
    for x in (-0.2, 0.2):
        for z in (-0.2, 0.2):
            m.box(0.06, 0.58, 0.06).at(x, 2.55, z).paint("choirGold")
    m.pyramid(0.66, 0.34, 0.66).at(0, 3.12, 0).paint("choirGold" if lit else "copperGreen")
    m.ball(0.09).at(0, 3.5, 0).paint("choirGold")
    m.stands(0.6)


@thing("choir-lamp-out")
def lamp_out(m, v):
    """Out, and with weed on it."""
    street_lamp(m, False)
    for i, (y, a) in enumerate(((0.9, 20), (1.5, 150), (2.2, 260))):
        m.box(0.12, 0.5, 0.05).turn(a).at(0.1 * math.sin(math.radians(a)), y - 0.3, 0.1 * math.cos(math.radians(a))).paint(("choirWeed", "choirWeedLight")[i % 2])


@thing("choir-lamp-lit")
def lamp_lit(m, v):
    """The same one, lit."""
    street_lamp(m, True)


@thing("choir-round-bell", sits="free")
def round_bell(m, v):
    """The note that Cyril and Cecily hold, as a bell: on a stand, and it rings of itself."""
    m.box(0.8, 0.12, 0.5).paint("choirShade")
    for s in (-1, 1):
        m.box(0.09, 1.4, 0.09).at(s * 0.34, 0.1, 0).paint("choirGold")
    m.box(0.86, 0.1, 0.12).at(0, 1.46, 0).paint("choirGold")
    m.lathe([(0.26, 0), (0.2, 0.1), (0.15, 0.32), (0.05, 0.42)], 8).at(0, 0.98, 0).paint("crownGoldLight")
    m.lathe([(0.27, 0), (0.27, 0.04)], 8).at(0, 0.98, 0).paint("choirGoldPale").use("flame")
    m.box(0.05, 0.14, 0.05).at(0, 0.88, 0).paint("iron")


# --- The round of the bells --------------------------------------------------------------


@out("bells-buoy", 2, sits="water")
def bells_buoy(m, v):
    """One of the two buoys of a gate: gold on the side of the Spire, blue on the side of the sea, and a bell in each."""
    main, band = (("choirGold", "choirWhite"), ("paneBlue", "choirWhite"))[v]
    m.lathe([(0.7, -0.4), (1.05, -0.05), (1.05, 0.3), (0.7, 0.56)], 8).paint(main)
    m.lathe([(1.08, 0.04), (1.08, 0.22)], 8).paint(band)
    for i in range(3):
        a = i / 3 * math.tau
        x, z = math.sin(a), math.cos(a)
        m.box(0.12, 2.5, 0.12).tilt(x=-12 * z, z=12 * x).at(0.64 * x, 0.46, 0.64 * z).paint(band)
    m.lathe([(0.4, 0), (0.3, 0.16), (0.2, 0.44), (0.06, 0.56)], 8).at(0, 1.5, 0).paint("choirGold")
    m.box(0.09, 0.16, 0.09).at(0, 1.36, 0).paint("iron")
    m.lathe([(0.24, 0), (0.24, 0.12)], 8).at(0, 2.86, 0).paint(main)
    # Whose side it is shows from afar, and to whoever sees no colours: one flag up, or a round one.
    if v == 0:
        m.cone(0.34, 0.8, 6).at(0, 2.98, 0).paint("choirGoldPale")
    else:
        m.cylinder(0.04, 0.5, 5).at(0, 2.96, 0).paint("iron")
        m.ball(0.36, 1).at(0, 3.36, 0).paint("paneBlue")


@out("bells-light", sits="free")
def bells_light(m, v):
    """What blinks on the gate that comes next."""
    m.ball(0.32, 1).at(0, 2.3, 0).paint("sparkWhite").use("flame")


# --- What the Second Row gives -----------------------------------------------------------


@model("hat-row", "character", sits="joint")
def hat_row(m, v):
    """A chorister's flat cap with a candle on the front of it, for the page."""
    m.lathe([(0.29, TOP - 0.05), (0.31, TOP + 0.08), (0.26, TOP + 0.15), (0.0, TOP + 0.18)], 8).paint("canvasBlue").use("tint")
    m.lathe([(0.3, TOP - 0.06), (0.3, TOP + 0.01)], 8).paint("choirGold").use("trim")
    m.cylinder(0.11, 0.03, 8).at(0, TOP + 0.09, 0.27).paint("choirGold")
    m.cylinder(0.05, 0.18, 6).at(0, TOP + 0.12, 0.27).paint("lampPaper")
    m.box(0.05, 0.09, 0.05).at(0, TOP + 0.3, 0.27).paint("lampYellow")


@prop("tuning-fork")
def tuning_fork(m, v):
    """Cyril's fork. He never needed it."""
    m.cylinder(0.035, 0.26, 6).at(0, -0.08, 0).paint("choirGold")
    m.box(0.2, 0.06, 0.05).at(0, 0.17, 0).paint("choirGold")
    for s in (-1, 1):
        m.box(0.045, 0.42, 0.05).at(s * 0.078, 0.18, 0).paint("choirGoldPale")
    m.box(0.07, 0.07, 0.07).at(0, -0.12, 0).paint("choirGold")
