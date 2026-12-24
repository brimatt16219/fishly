"""
The people who came with the insides of Mistmere Fen and Emberjaw Caldera
(task 5.9), made as those in townsfolk.py are.
"""

from townsfolk import FRONT, HEAD, HIP, arm, body, eyes, head_of, legs, skull, townsperson


@townsperson("agnes")
def agnes(m, v):
    """Agnes Turbary: sixty, wide, unhurried, in waders to the thigh, with a turf under one arm."""
    legs(m, "bogWood", "blackSandDark", leg=0.24)
    for x in (-0.13, 0.13):
        m.box(0.27, 0.08, 0.27).at(x, 0.42, 0).paint("peat")
    body(m, "mapleOrange", width=0.6, depth=0.38)
    m.box(0.64, 0.1, 0.42).at(0, HIP - 0.02, 0).paint("trunk")
    # A waistcoat of sheepskin, wool side in.
    for x in (-0.22, 0.22):
        m.box(0.2, 0.54, 0.42).at(x, HIP + 0.05, 0).paint("fenRootTop")
        m.box(0.05, 0.5, 0.05).at(x * 0.55, HIP + 0.07, 0.2).paint("ivoryLight")
    arm(m, 1, "mapleOrange", "skinTan", width=0.6, thick=0.17, forward=16, bend=30)
    arm(m, -1, "mapleOrange", "skinTan", width=0.6, thick=0.17, forward=30, bend=70)
    m.box(0.24, 0.2, 0.44).at(-0.4, 0.78, 0.2).paint("cinderStem")
    m.box(0.25, 0.05, 0.45).at(-0.4, 0.97, 0.2).paint("fenMossSun")


@head_of("agnes")
def agnes_head(m, v):
    skull(m, "skinTan")
    eyes(m)
    m.box(0.1, 0.1, 0.08).at(0, 0.14, FRONT + 0.02).paint("skinTan")
    for x in (-0.15, 0.15):
        m.box(0.08, 0.05, 0.02).at(x, 0.13, FRONT + 0.01).paint("blush")
    # A plait, thick as a rope, and a flat cap with cotton grass in the band.
    m.box(HEAD + 0.02, 0.2, 0.1).at(0, 0.18, -0.2).paint("hairGrey")
    m.box(0.12, 0.42, 0.1).at(0.16, -0.16, -0.22).paint("hairGrey")
    m.box(0.14, 0.05, 0.12).at(0.16, -0.18, -0.22).paint("canvasRed")
    m.cylinder(0.31, 0.1, 9).at(0, 0.42, 0.03).paint("fenMoss")
    m.box(0.34, 0.05, 0.2).at(0, 0.41, 0.27).paint("fenMoss")
    for x, tall in ((-0.2, 0.2), (-0.26, 0.14)):
        m.box(0.02, tall, 0.02).at(x, 0.48, 0.1).paint("reedStem")
        m.ball(0.055).at(x, 0.46 + tall, 0.1).paint("cloudWhite")


@townsperson("winifred")
def winifred(m, v):
    """Winifred Lobb: seventy, upright, in soft shoes and a quilted coat, a fork in one hand, a cloth in the other."""
    for x in (-0.12, 0.12):
        m.box(0.2, 0.13, 0.32).at(x, 0, 0.05).paint("blossom")
    m.lathe([(0.36, 0.1), (0.33, 0.44), (0.27, HIP + 0.08)], 9).paint("clothTeal")
    body(m, "clothTeal", width=0.5, depth=0.34)
    for y in (0.1, 0.26, 0.42):
        m.box(0.52, 0.03, 0.36).at(0, HIP + y, 0).paint("poolMint")
    m.box(0.24, 0.12, 0.38).at(0, HIP + 0.52, 0).paint("ivoryLight")
    arm(m, 1, "clothTeal", "skinLight", width=0.5, thick=0.15, forward=30, bend=80)
    m.box(0.3, 0.2, 0.06).at(0.32, 0.78, 0.36).paint("paintWhite")
    hand = arm(m, -1, "clothTeal", "skinLight", width=0.5, thick=0.15, forward=26, bend=104)
    with hand, m.group() as fork:
        m.box(0.05, 0.3, 0.05).at(0, 0, 0).paint("iron")
        m.box(0.18, 0.05, 0.05).at(0, 0.3, 0).paint("fishSilver")
        for x in (-0.07, 0.07):
            m.box(0.045, 0.42, 0.05).at(x, 0.32, 0).paint("fishSilver")
    fork.at(0, -0.24, 0.05).tilt(x=78)


@head_of("winifred")
def winifred_head(m, v):
    skull(m, "skinLight")
    eyes(m, height=0.08)
    for x in (-0.12, 0.12):
        m.box(0.17, 0.15, 0.02).at(x, 0.16, FRONT + 0.02).paint("spiritPale")
        m.box(0.12, 0.04, 0.05).at(x, 0.33, FRONT).paint("hairGrey")
    m.box(0.08, 0.1, 0.09).at(0, 0.12, FRONT + 0.03).paint("blush")
    m.box(HEAD + 0.05, 0.3, 0.12).at(0, 0.14, -0.2).paint("hairGrey")
    m.box(HEAD + 0.05, 0.12, 0.46).at(0, 0.4, 0).paint("hairGrey")
    m.ball(0.17).at(0, 0.46, -0.08).paint("hairGrey")
    # Muffs over both ears: she knows what a loud noise does.
    for side in (-1, 1):
        m.cylinder(0.14, 0.09, 9).tilt(z=-side * 90).at(side * 0.24, 0.22, 0).paint("canvasRed")
    m.box(HEAD + 0.12, 0.05, 0.1).at(0, 0.52, 0.02).paint("iron")


@townsperson("solomon")
def solomon(m, v):
    """Solomon Winks: tall, stooped, in a night shirt to the shin and a long coat over it, writing."""
    for x in (-0.11, 0.11):
        m.box(0.15, 0.2, 0.15).at(x, 0, 0).paint("skinDark")
        m.box(0.2, 0.1, 0.32).at(x, 0, 0.05).paint("canvasRed")
    m.lathe([(0.32, 0.18), (0.29, 0.5), (0.24, HIP + 0.1)], 8).paint("ivoryLight")
    body(m, "ivoryLight", width=0.46, depth=0.3)
    for x in (-0.2, 0.2):
        m.box(0.14, 0.94, 0.36).at(x, 0.3, -0.02).paint("inkIndigo")
    m.box(0.52, 0.12, 0.36).at(0, HIP + 0.56, -0.02).paint("inkIndigo")
    arm(m, 1, "inkIndigo", "skinDark", width=0.5, thick=0.15, forward=34, bend=76)
    arm(m, -1, "inkIndigo", "skinDark", width=0.5, thick=0.15, forward=40, bend=86)
    m.box(0.44, 0.05, 0.32).tilt(x=24).at(0.04, 0.96, 0.4).paint("trunk")
    m.box(0.38, 0.03, 0.27).tilt(x=24).at(0.04, 1.0, 0.41).paint("lampPaper")
    for i, colour in enumerate(("canvasBlue", "ivoryLight", "coralOrange")):
        m.box(0.08, 0.02, 0.18).tilt(x=24).at(-0.07 + i * 0.1, 1.03, 0.42).paint(colour)


@head_of("solomon")
def solomon_head(m, v):
    skull(m, "skinDark")
    # Half asleep himself.
    for x in (-0.11, 0.11):
        m.box(0.1, 0.045, 0.03).at(x, 0.2, FRONT).paint("eye")
        m.box(0.13, 0.05, 0.04).at(x, 0.245, FRONT).paint("skinDark")
    m.box(0.08, 0.13, 0.08).at(0, 0.12, FRONT + 0.03).paint("skinDark")
    m.box(0.26, 0.1, 0.06).at(0, 0.02, FRONT + 0.01).paint("hairGrey")
    # A night cap with a star at its end.
    m.lathe([(0.29, 0.4), (0.27, 0.54), (0.16, 0.72)], 8).paint("inkIndigo")
    m.lathe([(0.3, 0.39), (0.3, 0.47)], 8).paint("ivoryLight")
    m.loft([[(-0.12, 0.66, -0.1), (0.12, 0.66, -0.1), (0.0, 0.76, 0.1)], [(0.3, 0.74, -0.12), (0.34, 0.6, -0.12), (0.3, 0.64, 0.04)], [(0.44, 0.4, -0.04)] * 3]).paint("inkIndigo")
    m.ball(0.08).at(0.45, 0.28, -0.04).paint("sunGold")
