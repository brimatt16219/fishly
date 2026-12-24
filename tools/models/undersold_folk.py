"""
Who keeps the stalls of Undersold (task 5.72.1), four people and three who are
not, and what they sell that nobody else has: three rods, two bobbers, six
things to wear and eight for a tank. The market itself is in undersold.py.
"""

import math

from aquarium import bracket, decor, slab
from bobbers import bobber
from kit import model
from character import CHEST, back, cloth, glasses, hat, neck, second, straps, TOP
from character import FRONT as FACE
from rods import (
    BUTT,
    TIP,
    around,
    bent,
    grip,
    length,
    plate,
    reel,
    ring_on,
    rod,
    round_plate,
    shaft,
    stick,
)
from townsfolk import FRONT, HEAD, HIP, arm, body, eyes, head_of, legs, skull, townsperson

# --- People ------------------------------------------------------------------------------


@townsperson("ephraim")
def ephraim(m, v):
    """Ephraim Latch: seventy, very tall and narrow, in a long green porter's coat with a row of keys, a cloth in one hand."""
    legs(m, "clothGrey", "bogWood", leg=0.17)
    body(m, "pineDark", width=0.44, depth=0.28)
    for x in (-0.13, 0.13):
        m.box(0.2, 0.44, 0.32).at(x, 0.26, 0).paint("pineDark")
    m.box(0.46, 0.08, 0.3).at(0, HIP + 0.02, 0).paint("bogWood")
    for y in (0.16, 0.3, 0.44):
        for x in (-0.08, 0.08):
            m.box(0.05, 0.05, 0.03).at(x, HIP + y, 0.15).paint("sunGold")
    for i, x in enumerate((-0.16, -0.08, 0.0, 0.08, 0.16)):
        m.box(0.035, 0.1 + 0.03 * (i % 2), 0.03).at(x, HIP - 0.12, 0.17).paint("sunGold")
    arm(m, 1, "pineDark", "skinLight", width=0.44, thick=0.13, forward=14, bend=34)
    arm(m, -1, "pineDark", "skinLight", width=0.44, thick=0.13, forward=34, bend=70)
    m.box(0.22, 0.05, 0.2).at(-0.3, 0.92, 0.36).paint("ivoryLight")
    m.box(0.16, 0.18, 0.04).at(-0.3, 0.76, 0.42).paint("ivoryLight")


@head_of("ephraim")
def ephraim_head(m, v):
    skull(m, "skinLight")
    m.box(0.4, 0.12, 0.38).at(0, 0.44, 0).paint("skinLight")
    eyes(m, y=0.3, height=0.07)
    for x in (-0.12, 0.12):
        m.box(0.13, 0.04, 0.05).at(x, 0.35, FRONT).paint("hairGrey")
        m.box(0.05, 0.24, 0.24).at(x * 2, 0.1, 0.0).paint("hairGrey")
    m.box(0.07, 0.16, 0.12).at(0, 0.12, FRONT + 0.04).paint("skinLight")
    # An ear trumpet, for the second knock.
    m.lathe([(0.03, 0), (0.05, 0.12), (0.14, 0.3)], 8).tilt(z=72).at(-0.23, 0.24, 0.03).paint("brass")
    m.box(0.18, 0.04, 0.03).at(0, 0.07, FRONT).paint("blush")


@townsperson("flannel")
def flannel(m, v):
    """Mr Flannel, a moth as tall as a boy, in a waistcoat with a watch chain. His wings are folded behind him like a coat."""
    for x in (-0.09, 0.09):
        m.box(0.08, 0.42, 0.08).at(x, 0, 0).paint("fenRootTop")
        m.box(0.12, 0.06, 0.18).at(x, 0, 0.05).paint("bogWood")
    m.lathe([(0.12, 0.36), (0.23, 0.5), (0.25, 0.8), (0.19, 1.14)], 9).scale(1, 1, 0.86).paint("ivoryDark")
    # The waistcoat, and all it takes to look like business.
    m.lathe([(0.235, 0.52), (0.265, 0.8), (0.21, 1.1)], 9).scale(1, 1, 0.88).at(0, 0, -0.005).paint("clothPurple")
    m.box(0.13, 0.52, 0.04).at(0, 0.6, 0.21).paint("ivoryLight")
    for y in (0.68, 0.82, 0.96):
        m.box(0.045, 0.045, 0.03).at(0.09, y, 0.225).paint("sunGold")
    m.box(0.18, 0.03, 0.03).tilt(z=14).at(-0.1, 0.72, 0.235).paint("sunGold")
    m.box(0.16, 0.08, 0.05).at(0, 1.08, 0.2).paint("inkRed")
    # Wings: two broad ones, each with an eye on it.
    for side in (-1, 1):
        m.loft([[(side * 0.05, 1.12, -0.16), (side * 0.3, 1.06, -0.13), (side * 0.3, 1.06, -0.18), (side * 0.05, 1.12, -0.21)],
                [(side * 0.04, 0.7, -0.24), (side * 0.52, 0.62, -0.17), (side * 0.52, 0.62, -0.22), (side * 0.04, 0.7, -0.29)],
                [(side * 0.1, 0.12, -0.3), (side * 0.44, 0.14, -0.24), (side * 0.44, 0.14, -0.28), (side * 0.1, 0.12, -0.34)]]).paint("mothDusk")
        m.cylinder(0.1, 0.03, 8).tilt(x=90).at(side * 0.42, 0.56, -0.13).paint("lampPaper")
        m.cylinder(0.05, 0.035, 7).tilt(x=90).at(side * 0.42, 0.56, -0.12).paint("bogWood")
        # Two thin arms, the lower pair clasped as a shopkeeper's are.
        m.box(0.07, 0.36, 0.07).tilt(z=side * 10, x=-20).at(side * 0.24, 0.72, 0.04).paint("ivoryDark")
        m.box(0.06, 0.06, 0.26).turn(-side * 34).at(side * 0.17, 0.72, 0.24).paint("ivoryDark")


@head_of("flannel")
def flannel_head(m, v):
    m.ball(0.24, 2).at(0, 0.0, 0).paint("ivoryLight")
    # A ruff of fur, very well brushed.
    m.lathe([(0.24, -0.05), (0.3, 0.02), (0.2, 0.1)], 10).paint("ivory")
    for x in (-0.13, 0.13):
        m.ball(0.12, 2).at(x, 0.14, 0.13).paint("eye")
        m.box(0.045, 0.045, 0.03).at(x + 0.03, 0.29, 0.23).paint("sparkWhite")
    for side in (-1, 1):
        # Feelers like two ferns.
        for i in range(4):
            t = i / 3
            m.box(0.05, 0.13, 0.05).tilt(z=-side * (18 + 22 * i)).at(side * (0.08 + 0.09 * i), 0.44 + 0.09 * i - 0.02 * i * i, 0.05).paint("fenRootTop")
            m.box(0.16 - 0.03 * i, 0.03, 0.05).tilt(z=-side * 16).at(side * (0.1 + 0.1 * i), 0.48 + 0.085 * i - 0.02 * i * i, 0.05).paint("fenRootTop")
    m.box(0.08, 0.05, 0.06).at(0, 0.08, 0.24).paint("blush")


@townsperson("verity")
def verity(m, v):
    """Verity Fold: sixty, straight-backed, in five shawls and a gown to the floor, one hand held out to feel what one has on."""
    m.lathe([(0.4, 0), (0.38, 0.1), (0.27, HIP + 0.06)], 10).paint("coralDark")
    m.cylinder(0.41, 0.07, 10).at(0, 0.02, 0).paint("sunGold")
    body(m, "coralDark", width=0.48, depth=0.3)
    for i, (y, c, w) in enumerate(((0.12, "clothPurple", 0.58), (0.26, "coralMagenta", 0.62), (0.4, "poolMint", 0.6))):
        m.loft([[(-w / 2, HIP + y + 0.16, 0.18), (w / 2, HIP + y + 0.16, 0.18), (w / 2, HIP + y + 0.16, -0.18), (-w / 2, HIP + y + 0.16, -0.18)],
                [(-w / 2 - 0.03, HIP + y + 0.03, 0.2), (w / 2 + 0.03, HIP + y - 0.02, 0.2), (w / 2 + 0.03, HIP + y - 0.02, -0.2), (-w / 2 - 0.03, HIP + y + 0.03, -0.2)]]).paint(c)
    m.box(0.14, 0.14, 0.05).at(0, HIP + 0.42, 0.2).paint("sunGold")
    arm(m, 1, "clothPurple", "skinTan", width=0.54, thick=0.14, forward=10, bend=20)
    arm(m, -1, "clothPurple", "skinTan", width=0.54, thick=0.14, forward=46, bend=44)
    # A tape measure over one shoulder, for the look of it.
    m.box(0.06, 0.5, 0.03).at(0.16, HIP + 0.1, 0.225).paint("coralYellow")


@head_of("verity")
def verity_head(m, v):
    skull(m, "skinTan")
    for x in (-0.11, 0.11):
        m.cylinder(0.12, 0.04, 9).tilt(x=90).at(x, 0.25, FRONT + 0.04).paint("bogWood")
        m.cylinder(0.09, 0.05, 9).tilt(x=90).at(x, 0.25, FRONT + 0.05).paint("ghostPath")
    m.box(0.07, 0.1, 0.07).at(0, 0.11, FRONT + 0.02).paint("skinTan")
    m.box(0.16, 0.04, 0.03).at(0, 0.07, FRONT).paint("coralRed")
    m.box(HEAD + 0.05, 0.3, 0.12).at(0, 0.2, -0.2).paint("hairGrey")
    m.box(HEAD + 0.05, 0.1, 0.46).at(0, 0.42, 0).paint("hairGrey")
    # Two hats, since she could not decide, and a pin through both.
    m.cylinder(0.36, 0.05, 10).at(0, 0.5, 0).paint("clothPurple")
    m.cylinder(0.22, 0.16, 10).at(0, 0.54, 0).paint("clothPurple")
    m.cylinder(0.24, 0.04, 10).tilt(z=-12).at(0.03, 0.7, 0).paint("coralMagenta")
    m.cylinder(0.14, 0.14, 9).tilt(z=-12).at(0.04, 0.73, 0).paint("coralMagenta")
    m.box(0.6, 0.03, 0.03).tilt(z=-20).at(0.02, 0.66, 0.1).paint("sunGold")


@townsperson("dab")
def dab(m, v):
    """Dab: eight, in a coat meant for somebody of twenty, both sleeves turned up four times, a bell in one hand."""
    hip = 0.42
    legs(m, "canvasBlue", "roofDark", hip=hip, leg=0.16)
    body(m, "clothMustard", width=0.46, depth=0.32, hip=hip, height=0.44)
    m.lathe([(0.32, 0.14), (0.28, hip + 0.1)], 8).paint("clothMustard")
    m.box(0.1, 0.5, 0.05).at(0, hip - 0.12, 0.165).paint("woodPale")
    for y in (0.0, 0.14, 0.28):
        m.box(0.05, 0.05, 0.03).at(0.08, hip + y, 0.18).paint("bogWood")
    for side, forward, bend in ((1, 60, 60), (-1, 10, 24)):
        hand = arm(m, side, "clothMustard", "skinMid", width=0.44, thick=0.15, neck=hip + 0.44, forward=forward, bend=bend, upper=0.2, lower=0.2)
        with hand:
            m.box(0.19, 0.07, 0.19).at(0, -0.12, 0).paint("woodPale")
            if side == 1:
                m.lathe([(0.1, -0.36), (0.07, -0.26), (0.02, -0.22)], 7).paint("sunGold")


@head_of("dab")
def dab_head(m, v):
    skull(m, "skinMid")
    eyes(m, height=0.12)
    m.box(0.2, 0.07, 0.03).at(0, 0.09, FRONT).paint("eye")
    m.box(0.12, 0.035, 0.035).at(0, 0.125, FRONT + 0.004).paint("ivoryLight")
    for x in (-0.17, -0.12, 0.12, 0.17):
        m.box(0.03, 0.03, 0.02).at(x, 0.15 + 0.03 * (abs(x) > 0.15), FRONT + 0.01).paint("freckle")
    m.box(HEAD + 0.03, 0.18, 0.44).at(0, 0.34, -0.02).paint("hairGinger")
    m.box(HEAD + 0.03, 0.26, 0.08).at(0, 0.12, -0.21).paint("hairGinger")
    # A paper hat, with the news on it.
    m.loft([[(-0.3, 0.48, 0.14), (0.3, 0.48, 0.14), (0.3, 0.48, -0.14), (-0.3, 0.48, -0.14)],
            [(-0.04, 0.78, 0.02), (0.04, 0.78, 0.02), (0.04, 0.78, -0.02), (-0.04, 0.78, -0.02)]]).paint("lampPaper")
    m.box(0.3, 0.04, 0.03).tilt(x=-22).at(0, 0.54, 0.13).paint("inkIndigo")
    m.box(0.18, 0.035, 0.03).tilt(x=-22).at(0, 0.62, 0.1).paint("inkIndigo")


@townsperson("hob")
def hob(m, v):
    """Hob Lidgate: fifty, round, in an apron with nine pockets and a lid in every one, a jar under his arm."""
    legs(m, "clothGrey", "bogWood", leg=0.22)
    body(m, "canvasBlue", width=0.6, depth=0.4)
    m.lathe([(0.3, 0), (0.36, 0.2), (0.3, 0.44)], 10).scale(1, 1, 0.8).at(0, HIP - 0.02, 0.02).paint("canvasBlue")
    m.box(0.5, 0.76, 0.05).at(0, 0.34, 0.29).paint("ivoryLight")
    for x in (-0.15, 0.0, 0.15):
        for y in (0.44, 0.66, 0.88):
            m.box(0.12, 0.13, 0.03).at(x, y, 0.32).paint("ivoryDark")
            m.cylinder(0.05, 0.02, 7).tilt(x=78).at(x, y + 0.13, 0.33).paint("canvasRed" if (x > 0) != (y > 0.6) else "sunGold")
    arm(m, 1, "canvasBlue", "skinMid", width=0.62, thick=0.17, forward=24, bend=78)
    arm(m, -1, "canvasBlue", "skinMid", width=0.62, thick=0.17, forward=40, bend=60)
    m.lathe([(0.12, 0), (0.15, 0.05), (0.15, 0.24), (0.11, 0.3)], 8).at(0.36, 0.86, 0.3).paint("poolMint")
    m.cylinder(0.13, 0.05, 8).at(0.36, 1.16, 0.3).paint("canvasRed")


@head_of("hob")
def hob_head(m, v):
    skull(m, "skinMid")
    m.box(0.09, 0.1, 0.03).at(-0.11, 0.22, FRONT).paint("eye")
    m.box(0.09, 0.1, 0.03).at(0.11, 0.22, FRONT).paint("eye")
    # One eyebrow. The other went with the thunder.
    m.box(0.15, 0.05, 0.05).tilt(z=8).at(-0.12, 0.36, FRONT + 0.01).paint("hairBrown")
    m.ball(0.075).at(0, 0.11, FRONT + 0.05).paint("blush")
    m.box(0.3, 0.07, 0.05).at(0, 0.07, FRONT + 0.02).paint("hairBrown")
    for side in (-1, 1):
        m.box(0.06, 0.2, 0.26).at(side * 0.25, 0.2, -0.04).paint("hairBrown")
    m.box(HEAD + 0.02, 0.2, 0.08).at(0, 0.18, -0.21).paint("hairBrown")
    # A jar's lid for a cap.
    m.cylinder(0.25, 0.13, 10).at(0, 0.47, 0).paint("canvasRed")
    m.cylinder(0.27, 0.05, 10).at(0, 0.46, 0).paint("ivoryLight")


@townsperson("mire")
def mire(m, v):
    """Mrs Mire, a toad in a bonnet and a knitted shawl, who has not got up since Tuesday."""
    m.lathe([(0.42, 0), (0.5, 0.18), (0.44, 0.5), (0.28, 0.86)], 10).scale(1, 1, 0.92).paint("fenMoss")
    m.lathe([(0.3, 0.02), (0.36, 0.2), (0.3, 0.5)], 9).scale(1, 1, 0.6).at(0, 0, 0.24).paint("reedStem")
    for side in (-1, 1):
        # Feet out to both sides, and hands folded over what she has eaten.
        m.box(0.26, 0.09, 0.44).turn(side * 26).at(side * 0.42, 0, 0.26).paint("fenMossSun")
        for k in (-1, 0, 1):
            m.box(0.07, 0.07, 0.14).turn(side * 26 + k * 16).at(side * (0.54 + 0.04 * k * side), 0, 0.5 - 0.03 * abs(k)).paint("fenMossSun")
        m.box(0.13, 0.13, 0.36).turn(-side * 50).tilt(x=8).at(side * 0.26, 0.36, 0.42).paint("fenMossSun")
    for x, y, z in ((-0.4, 0.3, 0.1), (0.42, 0.42, -0.04), (0.36, 0.2, -0.2), (-0.36, 0.46, -0.16)):
        m.ball(0.055).at(x, y, z).paint("fenMossSun")
    # The shawl, in the colours of whatever wool there was.
    for i, (r, y, c) in enumerate(((0.47, 0.5, "inkRed"), (0.42, 0.6, "clothMustard"), (0.36, 0.7, "inkRed"))):
        m.lathe([(r, y), (r - 0.05, y + 0.12)], 10).scale(1, 1, 0.94).paint(c)
    m.box(0.12, 0.12, 0.06).at(0, 0.62, 0.38).paint("sunGold")


@head_of("mire")
def mire_head(m, v):
    m.lathe([(0.24, -0.1), (0.38, 0.02), (0.37, 0.16), (0.24, 0.27)], 10).scale(1, 1, 0.86).paint("fenMoss")
    m.box(0.6, 0.045, 0.05).at(0, 0.03, 0.3).paint("fenRoot")
    m.lathe([(0.24, -0.1), (0.37, 0.02)], 10).scale(1, 1, 0.86).at(0, 0, 0.01).paint("reedStem")
    for x in (-0.19, 0.19):
        m.ball(0.12, 1).at(x, 0.19, 0.1).paint("fenMossSun")
        m.box(0.13, 0.1, 0.04).at(x, 0.26, 0.2).paint("coralYellow")
        m.box(0.09, 0.04, 0.05).at(x, 0.29, 0.21).paint("eye")
        m.box(0.15, 0.04, 0.06).at(x, 0.35, 0.2).paint("fenMoss")
    # The bonnet, with a brim like a harbour wall.
    m.lathe([(0.4, 0), (0.36, 0.12), (0.3, 0.3)], 11).tilt(x=-58).at(0, 0.22, -0.02).paint("ivoryLight")
    m.ball(0.28, 1).at(0, 0.12, -0.26).paint("ivoryLight")
    m.lathe([(0.43, 0), (0.42, 0.05)], 11).tilt(x=-58).at(0, 0.215, -0.005).paint("canvasBlue")
    m.box(0.16, 0.1, 0.06).at(0.3, 0.04, 0.24).paint("canvasBlue")


@townsperson("moult")
def moult(m, v):
    """Sexton Moult, a cormorant as tall as a table and a hat, in a black coat with a white band, his wings behind his back."""
    for x in (-0.12, 0.12):
        m.box(0.07, 0.24, 0.07).at(x, 0, 0).paint("clothMustard")
        for k in (-1, 0, 1):
            m.box(0.05, 0.04, 0.24).turn(k * 24).at(x + k * 0.05, 0, 0.09).paint("clothMustard")
    m.lathe([(0.12, 0.2), (0.27, 0.36), (0.27, 0.62), (0.13, 0.98)], 9).scale(1, 1, 1.05).paint("blackSand")
    m.loft([[(-0.12, 0.44, -0.2), (0.12, 0.44, -0.2), (0.12, 0.34, -0.16), (-0.12, 0.34, -0.16)],
            [(-0.16, 0.12, -0.5), (0.16, 0.12, -0.5), (0.16, 0.06, -0.44), (-0.16, 0.06, -0.44)]]).paint("blackSandDark")
    for side in (-1, 1):
        # Wings folded, with a green light on them.
        m.loft([[(side * 0.2, 0.86, 0.06), (side * 0.24, 0.86, -0.14), (side * 0.3, 0.8, -0.1), (side * 0.28, 0.8, 0.08)],
                [(side * 0.27, 0.5, 0.1), (side * 0.26, 0.46, -0.24), (side * 0.36, 0.44, -0.2), (side * 0.35, 0.5, 0.08)],
                [(side * 0.18, 0.26, -0.24), (side * 0.12, 0.24, -0.34), (side * 0.2, 0.22, -0.34), (side * 0.24, 0.26, -0.24)]]).paint("serpentDeep")
        m.box(0.03, 0.26, 0.12).tilt(x=-20).at(side * 0.345, 0.48, -0.06).paint("bronzeDark")
    m.box(0.26, 0.09, 0.22).at(0, 0.92, 0.02).paint("ivoryLight")
    m.box(0.09, 0.18, 0.03).at(0, 0.78, 0.2).paint("ivoryLight")
    # A notebook under one wing, much bitten.
    m.box(0.06, 0.22, 0.18).at(0.38, 0.42, 0.06).paint("inkRed")
    m.box(0.065, 0.18, 0.15).at(0.375, 0.44, 0.075).paint("lampPaper")


@head_of("moult")
def moult_head(m, v):
    m.lathe([(0.12, -0.08), (0.11, 0.14), (0.14, 0.24)], 8).paint("blackSand")
    m.ball(0.17, 2).scale(0.9, 0.86, 1.1).at(0, 0.18, 0.04).paint("blackSand")
    m.box(0.2, 0.09, 0.12).at(0, 0.2, 0.14).paint("clothMustard")
    m.loft([[(-0.06, 0.24, 0.18), (0.06, 0.24, 0.18), (0.06, 0.34, 0.18), (-0.06, 0.34, 0.18)],
            [(-0.04, 0.25, 0.46), (0.04, 0.25, 0.46), (0.04, 0.31, 0.46), (-0.04, 0.31, 0.46)]]).paint("ivoryDark")
    m.box(0.07, 0.12, 0.06).at(0, 0.18, 0.46).paint("ivoryDark")
    for x in (-0.13, 0.13):
        m.box(0.03, 0.08, 0.08).at(x, 0.3, 0.12).paint("poolMint")
        m.box(0.035, 0.05, 0.05).at(x * 1.02, 0.315, 0.13).paint("eye")
    # A sexton's hat, with a ribbon down behind.
    m.cylinder(0.26, 0.04, 10).at(0, 0.43, 0.0).paint("blackSandDark")
    m.cylinder(0.15, 0.28, 10, top=0.16).at(0, 0.46, 0.0).paint("blackSandDark")
    m.cylinder(0.16, 0.06, 10).at(0, 0.47, 0.0).paint("clothPurple")
    m.box(0.08, 0.3, 0.03).tilt(x=-10).at(0, 0.16, -0.24).paint("clothPurple")


# --- Things to wear -------------------------------------------------------------------------


@hat("hatonhat")
def hat_hatonhat(m, v):
    """A hat, and on it a smaller hat, for the hat."""
    cloth(m.cylinder(0.36, 0.05, 10).at(0, TOP - 0.01, 0), "clothPurple")
    cloth(m.cylinder(0.24, 0.2, 10, top=0.22).at(0, TOP + 0.03, 0), "clothPurple")
    second(m.cylinder(0.25, 0.06, 10).at(0, TOP + 0.04, 0), "coralYellow")
    second(m.cylinder(0.2, 0.04, 9).tilt(z=-9).at(0.02, TOP + 0.23, 0), "coralYellow")
    second(m.cylinder(0.12, 0.15, 9).tilt(z=-9).at(0.03, TOP + 0.26, 0), "coralYellow")
    cloth(m.cylinder(0.13, 0.04, 9).tilt(z=-9).at(0.03, TOP + 0.27, 0), "clothPurple")
    m.box(0.05, 0.12, 0.05).tilt(z=-9).at(0.06, TOP + 0.41, 0).paint("sunGold")


@hat("awning")
def hat_awning(m, v):
    """The striped awning of a stall, a small one, with its scalloped edge over the eyes and a lamp at a corner."""
    for i in range(6):
        x = -0.3 + i * 0.12
        part = m.loft([[(x - 0.062, TOP + 0.2, -0.24), (x + 0.062, TOP + 0.2, -0.24), (x + 0.062, TOP + 0.14, -0.24), (x - 0.062, TOP + 0.14, -0.24)],
                       [(x - 0.062, TOP + 0.05, 0.38), (x + 0.062, TOP + 0.05, 0.38), (x + 0.062, TOP - 0.01, 0.38), (x - 0.062, TOP - 0.01, 0.38)]])
        hem = m.box(0.11, 0.1 + 0.02 * (i % 2), 0.03).at(x, TOP - 0.09, 0.375)
        for one in (part, hem):
            cloth(one, "canvasRed") if i % 2 else second(one, "ivoryLight")
    for x in (-0.27, 0.27):
        m.box(0.045, 0.2, 0.045).at(x, TOP - 0.03, -0.2).paint("woodPale")
    m.box(0.1, 0.12, 0.1).at(0.36, TOP - 0.16, 0.34).paint("lantern").use("flame")
    m.box(0.12, 0.03, 0.12).at(0.36, TOP - 0.04, 0.34).paint("iron")


@glasses("stareyes")
def glasses_stareyes(m, v):
    """Spectacles with somebody else's eyes painted on the glass, very wide open."""
    for side in (-1, 1):
        cloth(m.cylinder(0.125, 0.04, 9).tilt(x=90).at(side * 0.115, 0.25, FACE + 0.04), "eye")
        m.cylinder(0.1, 0.05, 9).tilt(x=90).at(side * 0.115, 0.25, FACE + 0.05).paint("ivoryLight")
        m.box(0.07, 0.08, 0.03).at(side * 0.115 + 0.02, 0.2, FACE + 0.095).paint("eye")
        cloth(m.box(0.03, 0.04, 0.24).at(side * 0.24, 0.24, FACE - 0.1), "eye")
    cloth(m.box(0.06, 0.035, 0.04).at(0, 0.24, FACE + 0.03), "eye")


@neck("somemedal")
def neck_somemedal(m, v):
    """A medal as large as a saucer, for something. A bow of ribbon, and the ribbon's ends."""
    for side in (-1, 1):
        cloth(m.box(0.13, 0.1, 0.04).tilt(z=side * 18).at(side * 0.09, 0.42, CHEST + 0.03), "canvasRed")
        cloth(m.box(0.07, 0.2, 0.03).tilt(z=side * 14).at(side * 0.07, 0.24, CHEST + 0.015), "canvasRed")
    cloth(m.box(0.07, 0.09, 0.055).at(0, 0.42, CHEST + 0.035), "canvasRed")
    m.cylinder(0.15, 0.04, 10).tilt(x=90).at(0, 0.24, CHEST + 0.03).paint("sunGold")
    m.cylinder(0.105, 0.05, 10).tilt(x=90).at(0, 0.24, CHEST + 0.035).paint("brass")
    # What it is for is a question.
    for x, y, w, h in ((0, 0.29, 0.1, 0.03), (0.035, 0.26, 0.03, 0.04), (0, 0.235, 0.05, 0.03), (0, 0.18, 0.03, 0.03)):
        m.box(w, h, 0.03).at(x, y, CHEST + 0.075).paint("sparkWhite")


@back("owndoor")
def back_owndoor(m, v):
    """One's own front door, for whoever does not care for other people's."""
    m.box(0.56, 0.86, 0.06).at(0, -0.16, -0.1).paint("paintBlue").use("tint")
    m.box(0.66, 0.08, 0.1).at(0, 0.7, -0.1).paint("ivoryLight")
    for x in (-0.3, 0.3):
        m.box(0.07, 0.9, 0.09).at(x, -0.18, -0.1).paint("ivoryLight")
    m.box(0.7, 0.05, 0.16).at(0, -0.22, -0.12).paint("rockLight")
    for x in (-0.13, 0.13):
        m.box(0.17, 0.24, 0.03).at(x, -0.06, -0.14).paint("canvasBlue").use("trim")
        m.box(0.17, 0.24, 0.03).at(x, 0.34, -0.14).paint("lantern").use("lamp")
    m.box(0.07, 0.07, 0.06).at(0.2, 0.22, -0.16).paint("sunGold")
    m.box(0.16, 0.035, 0.035).at(0, 0.25, -0.15).paint("sunGold")
    straps(m)


@back("spareshadow")
def back_spareshadow(m, v):
    """Somebody's shadow, cut out and worn like a cape: it has a hat on, and one hand up to wave."""
    z = -0.09
    m.box(0.4, 0.62, 0.03).at(0, -0.1, z).paint("blackSandDark").use("tint")
    for side in (-1, 1):
        m.box(0.16, 0.5, 0.03).at(side * 0.11, -0.58, z).paint("blackSandDark").use("tint")
    m.box(0.34, 0.3, 0.03).at(0, 0.54, z).paint("blackSandDark").use("tint")
    m.box(0.56, 0.05, 0.035).at(0, 0.8, z).paint("blackSandDark").use("tint")
    m.box(0.3, 0.2, 0.03).at(0, 0.83, z).paint("blackSandDark").use("tint")
    m.box(0.1, 0.42, 0.03).tilt(z=26).at(-0.2, 0.0, z).paint("blackSandDark").use("tint")
    m.box(0.1, 0.5, 0.03).tilt(z=-34).at(0.2, 0.42, z).paint("blackSandDark").use("tint")
    m.box(0.13, 0.13, 0.035).at(0.49, 0.82, z).paint("blackSandDark").use("tint")
    # Two pins, and it did not care for them.
    for x in (-0.14, 0.14):
        m.box(0.06, 0.06, 0.05).at(x, 0.46, z - 0.02).paint("sunGold")


# --- Things for a tank --------------------------------------------------------------------------


def jar(m, r=0.26, high=0.62, glass="ice", lid="canvasRed"):
    """A jar one sees into: a ring at its foot and its neck, ribs of light between, and a lid with a cloth on it."""
    m.cylinder(r + 0.02, 0.05, 9).paint(glass)
    for i in range(6):
        a = i / 6 * math.tau + 0.4
        m.box(0.035, high - 0.05, 0.035).at(r * math.cos(a), 0.04, r * math.sin(a)).paint(glass)
    m.cylinder(r * 0.98, 0.05, 9).at(0, high - 0.05, 0).paint(glass)
    m.cylinder(r * 1.06, 0.1, 9).at(0, high, 0).paint(lid)
    m.cylinder(r * 1.12, 0.04, 9).at(0, high, 0).paint("ivoryLight")


@decor("jar-of-rain")
def jar_of_rain(m, v):
    jar(m, 0.28, 0.72, lid="canvasBlue")
    for x, z, r in ((-0.1, 0, 0.11), (0.08, 0.05, 0.13), (0.04, -0.1, 0.1)):
        m.ball(r, 1).scale(1, 0.7, 1).at(x, 0.52, z).paint("fishSilver")
    for i, (x, z) in enumerate(((-0.14, 0.05), (-0.02, 0.12), (0.12, 0.04), (0.04, -0.1), (-0.08, -0.12))):
        m.box(0.03, 0.12, 0.03).at(x, 0.2 + 0.09 * (i % 3), z).paint("sparkAqua").use("flame")
    m.cylinder(0.25, 0.08, 9).at(0, 0.05, 0).paint("poolTurquoise")
    m.box(0.12, 0.05, 0.12).at(0.06, 0.13, 0.06).paint("canvasRed")


@decor("somebodys-laugh")
def somebodys_laugh(m, v):
    """There is a mouth in it, and it has just thought of the end again."""
    jar(m, 0.28, 0.66, lid="coralOrange")
    m.ball(0.2, 1).scale(1, 0.9, 0.7).at(0, 0.16, 0).paint("coralPink")
    m.box(0.28, 0.13, 0.08).at(0, 0.24, 0.13).paint("eye")
    m.box(0.26, 0.045, 0.09).at(0, 0.33, 0.135).paint("sparkWhite")
    m.box(0.13, 0.05, 0.09).at(0.02, 0.245, 0.14).paint("coralRed")
    for x in (-0.09, 0.09):
        m.box(0.08, 0.03, 0.05).tilt(z=x * 160).at(x, 0.45, 0.12).paint("eye")
    for x, y, turn in ((0.4, 0.5, -30), (0.46, 0.3, 0), (-0.4, 0.5, 30)):
        m.box(0.14, 0.035, 0.035).tilt(z=turn).at(x, y, 0.1).paint("coralYellow")


@decor("last-tuesday")
def last_tuesday(m, v):
    """The whole of a Tuesday: a harbour at about four, and the sun not quite down yet."""
    m.cylinder(0.36, 0.08, 10).paint("door")
    m.cylinder(0.33, 0.05, 10).at(0, 0.08, 0).paint("poolTurquoise")
    slab(m, -0.24, -0.26, 0.1, -0.06, 0.12, 0.2).paint("sand")
    for x, c, r in ((-0.16, "wallYellow", "roof"), (0.0, "wallPink", "roofBlue")):
        m.box(0.13, 0.15, 0.13).at(x, 0.2, -0.16).paint(c)
        m.prism(0.17, 0.09, 0.16).at(x, 0.35, -0.16).paint(r)
        m.box(0.04, 0.05, 0.02).at(x, 0.26, -0.09).paint("windowLit").use("lamp")
    slab(m, 0.08, -0.04, 0.14, 0.2, 0.16, 0.19).paint("plank")
    m.box(0.08, 0.05, 0.14).at(-0.08, 0.13, 0.12).paint("canvasRed")
    m.box(0.02, 0.16, 0.02).at(-0.08, 0.17, 0.12).paint("post")
    m.pyramid(0.03, 0.13, 0.12).at(-0.08, 0.19, 0.1).paint("ivoryLight")
    m.ball(0.075, 1).at(0.2, 0.36, -0.12).paint("coralOrange").use("flame")
    for i in range(5):
        a = i / 5 * math.tau + 0.2
        m.box(0.03, 0.44, 0.03).at(0.33 * math.cos(a), 0.12, 0.33 * math.sin(a)).paint("ice")
    m.lathe([(0.34, 0.55), (0.24, 0.72), (0.1, 0.78)], 9).paint("ice")
    m.cylinder(0.12, 0.08, 9).at(0, 0.77, 0).paint("sunGold")


@decor("kept-echo")
def kept_echo(m, v):
    """An ear trumpet in an ear trumpet in an ear trumpet, on a stand. What goes in comes out, a little later each time."""
    m.cylinder(0.3, 0.07, 9).paint("clothPurple")
    m.cylinder(0.06, 0.3, 7).at(0, 0.06, -0.06).paint("sunGold")
    for i, (r, z, c) in enumerate(((0.42, 0.2, "sunGold"), (0.3, 0.24, "coralPink"), (0.19, 0.28, "lampPaper"))):
        m.lathe([(0.05, 0), (r * 0.42, 0.3), (r, 0.42 + i * 0.03), (r * 0.92, 0.44 + i * 0.03)], 10).tilt(x=78).at(0, 0.56, -0.26 + i * 0.05).paint(c)
    m.ball(0.075, 1).at(0, 0.56, 0.26).paint("sparkWhite").use("flame")
    for a in (-34, 34):
        m.box(0.06, 0.3, 0.06).tilt(x=a).at(0, 0.0, -0.06).paint("brass")


@decor("kitchen-window")
def kitchen_window(m, v):
    """Somebody is still up. There is a pie on the sill."""
    bracket(m, metal="post")
    m.box(0.5, 0.46, 0.07).at(0, 0.12, 0.5).paint("ivoryLight")
    m.box(0.41, 0.36, 0.09).at(0, 0.18, 0.5).paint("windowLit").use("flame")
    m.box(0.04, 0.38, 0.11).at(0, 0.17, 0.5).paint("ivoryLight")
    m.box(0.42, 0.04, 0.11).at(0, 0.35, 0.5).paint("ivoryLight")
    m.box(0.6, 0.05, 0.2).at(0, 0.1, 0.56).paint("post")
    for side in (-1, 1):
        m.box(0.12, 0.34, 0.03).tilt(z=side * 8).at(side * 0.16, 0.2, 0.56).paint("canvasRed")
    m.cylinder(0.09, 0.05, 8).at(-0.06, 0.15, 0.62).paint("emberMid")


@decor("retired-firefly")
def retired_firefly(m, v):
    """In a very small armchair, with its feet up. It still does a little, for friends."""
    bracket(m, metal="fenRoot")
    m.box(0.34, 0.06, 0.3).at(0, 0.18, 0.5).paint("roofDark")
    m.box(0.34, 0.24, 0.08).at(0, 0.24, 0.37).paint("roofDark")
    for x in (-0.17, 0.17):
        m.box(0.07, 0.14, 0.3).at(x, 0.24, 0.5).paint("canvasRed")
    m.ball(0.12, 1).scale(1, 0.9, 1.3).at(0, 0.22, 0.52).paint("palmLeaf").use("flame")
    m.ball(0.08, 1).at(0, 0.38, 0.44).paint("bogWood")
    for x in (-0.04, 0.04):
        m.box(0.02, 0.12, 0.02).tilt(z=-x * 500).at(x, 0.52, 0.44).paint("bogWood")
    m.box(0.13, 0.03, 0.03).at(0, 0.46, 0.51).paint("sunGold")


@decor("cats-eye")
def cats_eye(m, v):
    """It is not looking at the fish. It is only facing them."""
    bracket(m, metal="blackSand")
    m.loft([[(-0.3, 0.34, 0.5), (0, 0.54, 0.5), (0.3, 0.34, 0.5), (0, 0.14, 0.5)],
            [(-0.26, 0.34, 0.6), (0, 0.51, 0.62), (0.26, 0.34, 0.6), (0, 0.17, 0.62)]]).paint("blackSand")
    m.loft([[(-0.22, 0.34, 0.6), (0, 0.48, 0.6), (0.22, 0.34, 0.6), (0, 0.2, 0.6)],
            [(-0.17, 0.34, 0.66), (0, 0.45, 0.67), (0.17, 0.34, 0.66), (0, 0.23, 0.67)]]).paint("coralYellow").use("flame")
    m.loft([[(-0.035, 0.34, 0.65), (0, 0.45, 0.65), (0.035, 0.34, 0.65), (0, 0.23, 0.65)],
            [(-0.03, 0.34, 0.7), (0, 0.42, 0.7), (0.03, 0.34, 0.7), (0, 0.26, 0.7)]]).paint("eye")


@decor("spare-moon")
def spare_moon(m, v):
    """Full, and only a little used. Somebody has mended it with a plaster."""
    bracket(m, reach=0.56, metal="clothNavy")
    m.ball(0.27, 2).at(0, 0.04, 0.52).paint("moonWhite").use("flame")
    for x, y, z, r in ((-0.1, 0.4, 0.74, 0.07), (0.12, 0.26, 0.76, 0.05), (0.02, 0.14, 0.74, 0.06)):
        m.ball(r, 1).scale(1, 1, 0.4).at(x, y - r, z).paint("ghostPath")
    for turn in (40, -40):
        m.box(0.2, 0.06, 0.04).tilt(z=turn).at(0.1, 0.4, 0.72).paint("lampRose")
    m.box(0.04, 0.14, 0.04).at(0, 0.56, 0.52).paint("rope")


# --- Bobbers --------------------------------------------------------------------------------------


@model("bobber-knock-knock", "bobbers", variants=2, sits="water")
def knock_knock(m, v):
    """A front door on a step. At a bite it is ajar, and there is a light on."""
    m.box(0.36, 0.1, 0.24).at(0, -0.08, 0).paint("rockLight")
    m.box(0.32, 0.46, 0.07).at(0, 0.02, -0.02).paint("ivoryLight")
    if v == 0:
        m.box(0.23, 0.39, 0.07).at(0, 0.02, 0.02).paint("canvasRed")
        m.box(0.08, 0.08, 0.05).at(0, 0.22, 0.05).paint("sunGold")
    else:
        m.box(0.23, 0.39, 0.07).at(0, 0.02, 0.0).paint("lantern").use("flame")
        m.box(0.06, 0.39, 0.2).at(-0.14, 0.02, 0.12).paint("canvasRed")
    m.prism(0.42, 0.12, 0.2).at(0, 0.46, 0).paint("clothNavy")
    m.cylinder(0.02, 0.08, 5).at(0, 0.55, 0).paint("eye")


@bobber("spare-hole")
def spare_hole(m, v):
    """A hole, and round it just enough of something to hold it by."""
    m.lathe([(0.27, -0.05), (0.3, 0.02), (0.24, 0.07)], 10).paint("clothPurple")
    m.cylinder(0.225, 0.05, 10).at(0, 0.035, 0).paint("voidBlack")
    m.cylinder(0.11, 0.02, 8).at(0.03, 0.08, -0.02).paint("serpentDeep")
    m.box(0.05, 0.02, 0.05).at(-0.09, 0.085, 0.06).paint("sparkWhite").use("flame")
    m.box(0.035, 0.24, 0.035).at(0, 0.05, -0.25).paint("coralLavender")


# --- Rods -------------------------------------------------------------------------------------------


@rod("nightjar-rod")
def nightjar(m, v):
    """A nightjar asleep along the rod, as they sit along a bough, with its great mouth to the fore and its tail in the air."""
    shaft(m, 0.056, 0.042, ["fenRoot", "bogWood"], pieces=6, sides=5)
    grip(m, "bogWood", 0.056)
    body_of = [(0.74, 0.03), (0.86, 0.2), (1.08, 0.33), (1.34, 0.36), (1.52, 0.3), (1.6, 0.17), (1.52, 0.05)]
    plate(m, body_of, "fenRootTop", 0.15)
    plate(m, [(0.9, 0.1), (0.98, 0.22), (1.2, 0.27), (1.32, 0.18), (1.12, 0.09)], "thatchWet", 0.2)
    # Its tail, cocked, and the end of a wing.
    plate(m, [(0.8, 0.1), (0.48, 0.42), (0.6, 0.47), (0.92, 0.22)], "thatchWet", 0.1)
    plate(m, [(0.84, 0.07), (0.56, 0.17), (0.66, 0.24), (0.94, 0.17)], "fenRootTop", 0.18)
    # The mouth goes on past where a mouth should stop.
    plate(m, [(1.52, 0.12), (1.76, 0.24), (1.66, 0.3), (1.5, 0.24)], "bogWood", 0.12)
    plate(m, [(1.5, 0.07), (1.76, 0.08), (1.62, 0.16), (1.5, 0.14)], "coralPink", 0.13)
    for x in (-0.09, 0.09):
        m.box(0.04, 0.09, 0.1).at(x, 0.23, 1.42).paint("lantern").use("flame")
    for z in (1.02, 1.2):
        m.box(0.17, 0.04, 0.05).at(0, 0.29, z).paint("ivoryLight")
    ring_on(m, 0.42, "lampPaper", 0.07, 0.05)
    reel(m, "thatchWet", "ivoryLight", 0.1, 0.2, -0.125)


@rod("second-knock-rod")
def second_knock(m, v):
    """A door knocker: a plate, a brass face, and under it a ring as wide as a dinner plate that swings."""
    shaft(m, 0.06, 0.044, ["pineDark", "leaves"], pieces=6, sides=5)
    grip(m, "bogWood", 0.06)
    # The door it was on came along, as far as a panel of it.
    plate(m, [(0.86, 0.02), (0.86, 0.3), (1.0, 0.42), (1.24, 0.42), (1.38, 0.3), (1.38, 0.02)], "roofDark", 0.1)
    round_plate(m, 1.12, 0.17, 0.17, "sunGold", 0.17, 10)
    for x in (-0.09, 0.09):
        for z in (1.05, 1.19):
            m.box(0.03, 0.05, 0.05).at(x, 0.2, z).paint("eye")
        m.box(0.03, 0.035, 0.14).at(x, 0.1, 1.12).paint("eye")
    points = around(1.12, -0.17, 0.27, 10)
    bent(m, points + points[:1], ["sunGold", "brass"], 0.05, 0.05)
    m.box(0.12, 0.1, 0.12).at(0, -0.49, 1.12).paint("sunGold")
    for z in (0.44, 0.62):
        ring_on(m, z, "sunGold", 0.075, 0.06)
    reel(m, "brass", "roofDark", 0.11, 0.2, -0.135)


@rod("say-again-rod")
def say_again(m, v):
    """A great turret shell with its mouth forward and up, that says everything twice."""
    shaft(m, 0.058, 0.044, ["ivoryWarm", "blossomLight", "coralLavender"], pieces=6, sides=5)
    grip(m, "clothPurple", 0.058)
    # Five whorls, each larger than the last, along the rod.
    for i, (z, r) in enumerate(((0.5, 0.08), (0.64, 0.12), (0.82, 0.17), (1.04, 0.23), (1.3, 0.3))):
        round_plate(m, z, 0.04 + r * 0.42, r, ("coralLavender", "blossom")[i % 2], 0.1 + r * 0.36, 9)
        m.box(0.12 + r * 0.38, 0.05, 0.05).at(0, 0.02 + r * 1.36, z).paint("ivoryLight")
    # The mouth: a flare with a light a long way in.
    plate(m, [(1.4, 0.0), (1.42, 0.42), (1.66, 0.5), (1.72, 0.3), (1.62, 0.06)], "blossomLight", 0.2)
    plate(m, [(1.48, 0.12), (1.5, 0.36), (1.62, 0.4), (1.64, 0.26), (1.58, 0.13)], "coralMagenta", 0.22)
    for x in (-0.115, 0.115):
        m.box(0.02, 0.09, 0.09).at(x, 0.2, 1.56).paint("sparkWhite").use("flame")
    # What it has just said, going off behind it.
    stick(m, (0.36, -0.1), (0.48, -0.3), "coralLavender", 0.05, 0.046)
    reel(m, "coralLavender", "ivoryLight", 0.11, 0.2, -0.135)
    m.ball(0.075, 1).at(0, -0.075, BUTT - 0.04).paint("sparkWhite").use("flame")
