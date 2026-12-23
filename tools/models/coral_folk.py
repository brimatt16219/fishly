"""
The two people of Coral Steps who have to do with cups (task 5.7), made as those
in townsfolk.py are, and the cup that is given for finding the rest of them.
"""

import math

from bobbers import bobber
from townsfolk import FRONT, HEAD, HIP, arm, body, eyes, head_of, legs, skull, townsperson


@townsperson("septimus")
def septimus(m, v):
    """Septimus Rill: seventy, barefoot, trousers rolled, a net bag of cups on his hip and a hand to his ear."""
    for x in (-0.12, 0.12):
        m.box(0.13, 0.36, 0.14).at(x, 0, 0).paint("skinLight")
        m.box(0.14, 0.07, 0.26).at(x, 0, 0.05).paint("skinLight")
        m.box(0.21, 0.3, 0.21).at(x, 0.34, 0).paint("clothTeal")
        m.box(0.23, 0.08, 0.23).at(x, 0.33, 0).paint("bronzeDark")
    body(m, "ivoryLight", width=0.48, depth=0.3)
    # A waistcoat with odd buttons.
    for x in (-0.17, 0.17):
        m.box(0.16, 0.5, 0.33).at(x, HIP + 0.04, 0).paint("canvasBlue")
    for y, colour in ((0.12, "coralRed"), (0.26, "sunGold"), (0.4, "poolTurquoise")):
        m.box(0.05, 0.05, 0.03).at(0.06, HIP + y, 0.17).paint(colour)
    m.box(0.52, 0.09, 0.34).at(0, HIP - 0.02, 0).paint("rope")
    # The bag of cups.
    m.ball(0.2).scale(0.8, 1.15, 0.9).at(-0.34, 0.42, 0.06).paint("net")
    for x, y, z, colour in ((-0.42, 0.62, 0.16, "coralOrange"), (-0.3, 0.7, 0.14, "paintBlue"), (-0.4, 0.74, -0.02, "blossom")):
        m.cylinder(0.075, 0.12, 6).at(x, y, z).paint(colour)
    arm(m, -1, "ivoryLight", "skinLight", width=0.48, thick=0.14, forward=18, bend=40)
    # Behind the ear, to hear better.
    arm(m, 1, "ivoryLight", "skinLight", width=0.48, thick=0.14, forward=70, out=20, bend=112, upper=0.26, lower=0.28)


@head_of("septimus")
def septimus_head(m, v):
    skull(m, "skinLight")
    # Eyes shut: he is listening.
    for x in (-0.11, 0.11):
        m.box(0.1, 0.025, 0.03).at(x, 0.24, FRONT).paint("eye")
        m.box(0.12, 0.05, 0.05).at(x, 0.32, FRONT).paint("paintWhite")
    m.box(0.09, 0.12, 0.09).at(0, 0.13, FRONT + 0.03).paint("blush")
    m.box(0.3, 0.07, 0.06).at(0, 0.07, FRONT + 0.02).paint("paintWhite")
    for side in (-1, 1):
        m.box(0.1, 0.24, 0.3).at(side * 0.25, 0.16, -0.05).paint("paintWhite")
    m.box(HEAD, 0.24, 0.09).at(0, 0.16, -0.21).paint("paintWhite")
    # A cup for a hat, tied on.
    m.lathe([(0.12, 0.47), (0.2, 0.51), (0.24, 0.7), (0.2, 0.7)], 9).paint("porcelain")
    m.lathe([(0.225, 0.6), (0.245, 0.71), (0.2, 0.71)], 9).paint("coralOrange")
    m.box(0.12, 0.12, 0.05).at(0.27, 0.54, 0).paint("coralOrange")


@townsperson("clemency")
def clemency(m, v):
    """Clemency Glazebrook: broad, quick, sleeves up, clay to the elbow, a brush behind everything."""
    legs(m, "clothPurple", "post", leg=0.21)
    body(m, "wallPink", width=0.58, depth=0.36)
    # A long apron that has seen every glaze there is.
    m.box(0.62, 0.62, 0.4).at(0, 0.24, 0).paint("canvas")
    m.box(0.44, 0.44, 0.04).at(0, HIP + 0.1, 0.19).paint("canvas")
    for x, y, colour in ((-0.2, 0.4, "paintBlue"), (0.12, 0.32, "poolTurquoise"), (0.22, 0.6, "coralOrange"), (-0.08, 0.66, "paintBlue"), (0.02, 0.92, "paintBlue")):
        m.box(0.1, 0.1, 0.02).at(x, y, 0.205).paint(colour)
    for side in (-1, 1):
        with m.group() as shoulder:
            m.box(0.18, 0.2, 0.18).at(0, -0.2, 0).paint("wallPink")
            with m.group() as elbow:
                m.box(0.14, 0.16, 0.14).at(0, -0.16, 0).paint("skinDark")
                m.box(0.15, 0.2, 0.15).at(0, -0.34, 0).paint("ivoryDark")
            elbow.at(0, -0.2, 0).tilt(x=-58)
        shoulder.at(side * 0.38, HIP + 0.54, 0).tilt(x=-26, z=side * 7)
    # What she has in her hands, still wet.
    m.lathe([(0.07, 0), (0.12, 0.05), (0.13, 0.16)], 7).at(0, 0.84, 0.42).paint("skinTan")


@head_of("clemency")
def clemency_head(m, v):
    skull(m, "skinDark")
    eyes(m)
    for x in (-0.13, 0.13):
        m.box(0.09, 0.04, 0.03).at(x, 0.13, FRONT).paint("roof")
    m.box(0.16, 0.035, 0.03).at(0, 0.08, FRONT).paint("coralDark")
    # Grey hair piled up and kept there by three brushes.
    m.box(HEAD + 0.06, 0.16, 0.48).at(0, 0.38, -0.01).paint("hairGrey")
    m.box(HEAD + 0.04, 0.28, 0.1).at(0, 0.18, -0.2).paint("hairGrey")
    m.ball(0.2).scale(1.1, 0.9, 1).at(0, 0.48, -0.06).paint("hairGrey")
    for x, lean, colour in ((-0.14, 30, "paintBlue"), (0.02, -6, "coralOrange"), (0.16, -34, "poolTurquoise")):
        with m.group() as brush:
            m.box(0.035, 0.36, 0.035).paint("woodPale")
            m.box(0.05, 0.09, 0.05).at(0, 0.34, 0).paint(colour)
        brush.tilt(z=lean, x=-16).at(x, 0.58, -0.08)
    m.box(0.1, 0.05, 0.02).at(0.16, 0.2, FRONT + 0.01).paint("paintBlue")


@bobber("leftover-cup")
def leftover_cup(m, v):
    """The odd one out of forty: two handles, one of them mended."""
    m.lathe([(0.07, -0.13), (0.15, -0.06), (0.18, 0.1)], 9).paint("porcelain")
    m.lathe([(0.165, 0.02), (0.19, 0.11), (0.15, 0.11)], 9).paint("clothPurple")
    m.lathe([(0.128, -0.09), (0.142, -0.07)], 9).paint("sunGold")
    for side, colour in ((-1, "clothPurple"), (1, "sunGold")):
        m.box(0.09, 0.03, 0.04).at(side * 0.2, 0.05, 0).paint(colour)
        m.box(0.09, 0.03, 0.04).at(side * 0.19, -0.05, 0).paint(colour)
        m.box(0.03, 0.12, 0.04).at(side * 0.24, -0.04, 0).paint(colour)
    m.cylinder(0.145, 0.02, 9).at(0, 0.05, 0).paint("poolTurquoise")
    m.box(0.02, 0.16, 0.02).at(0, 0.06, 0).paint("woodPale")
