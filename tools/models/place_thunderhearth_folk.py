"""
The people of Thunderhearth (task 5.142), made as those in townsfolk.py are: four who have lived under
a storm for so long that each of them wears some copper, and none of them looks up any more.
"""

import math

from townsfolk import FRONT, HIP, arm, body, eyes, hair_cap, head_of, legs, skull, townsperson


@townsperson("garnet-bellweather")
def garnet(m, v):
    """Garnet Bellweather, who sells what will not burn: a leather apron to the ground, thick gloves, and tongs as long as an arm."""
    legs(m, "bootLeatherDark", "iron", leg=0.21)
    body(m, "coralRed", width=0.6, depth=0.37, belt="bootLeatherDark")
    m.box(0.5, 0.7, 0.06).at(0, 0.1, 0.21).paint("bootLeather")
    m.box(0.34, 0.3, 0.05).at(0, HIP + 0.16, 0.2).paint("bootLeather")
    m.box(0.2, 0.13, 0.04).at(0.1, 0.4, 0.25).paint("bootLeatherLight")
    m.lathe([(0.23, HIP + 0.5), (0.26, HIP + 0.56), (0.2, HIP + 0.62)], 8).paint("emberGold")
    arm(m, -1, "coralRed", "iron", width=0.6, thick=0.18, forward=24, out=16, bend=72)
    hand = arm(m, 1, "coralRed", "iron", width=0.6, thick=0.18, forward=46, out=8, bend=40)
    with hand, m.group() as tongs:
        for s in (-1, 1):
            m.box(0.04, 0.62, 0.05).tilt(z=s * 5).at(s * 0.03, -0.1, 0).paint("wetCopper")
            m.box(0.04, 0.26, 0.05).tilt(z=s * -16).at(s * 0.075, 0.5, 0).paint("wetCopperDark")
        m.ball(0.075).at(0, 0.66, 0).paint("lavaOrange").use("glow")
    tongs.at(0, -0.32, 0.05).tilt(x=96)


@head_of("garnet-bellweather")
def garnet_head(m, v):
    skull(m, "skinDark")
    eyes(m)
    hair_cap(m, "hairDark", back=0.3)
    for i in range(5):
        a = (i - 2) * 0.5
        m.ball(0.14).at(math.sin(a) * 0.26, 0.42 + math.cos(a) * 0.06, -0.14).paint("hairDark")
    # Goggles of green glass, pushed up, on a band of copper.
    m.lathe([(0.29, 0), (0.29, 0.07)], 10).at(0, 0.36, -0.02).paint("wetCopper")
    for s in (-1, 1):
        m.cylinder(0.085, 0.07, 8).tilt(x=78).at(s * 0.105, 0.38, FRONT - 0.02).paint("wetCopperDark")
        m.cylinder(0.06, 0.03, 8).tilt(x=78).at(s * 0.105, 0.39, FRONT + 0.05).paint("glassGreen")
        m.ball(0.035).at(s * 0.29, 0.12, 0.02).paint("crownGold")


@townsperson("phineas-strike")
def phineas(m, v):
    """Phineas Strike, who counts them: thin, in a long plum coat with chalk on it, a thick book on the arm and a pencil in the hand."""
    legs(m, "flintStoneDark", "bootLeatherDark", leg=0.16)
    m.lathe([(0.32, 0.22), (0.26, HIP), (0.24, HIP + 0.3), (0.18, HIP + 0.5)], 9).paint("wineFaded")
    m.lathe([(0.33, 0.21), (0.325, 0.28)], 9).paint("wineFadedDark")
    m.box(0.12, 0.62, 0.05).at(0, 0.42, 0.25).tilt(x=8).paint("ashLight")
    for i in range(4):
        m.ball(0.026).at(0, 0.5 + i * 0.13, 0.275 - i * 0.018).paint("crownGold")
    # Rows of five on his own coat, from a night when the book was full.
    for i in range(4):
        m.box(0.018, 0.13, 0.02).at(-0.21 + i * 0.035, 0.36, 0.25).paint("sparkWhite")
    m.box(0.16, 0.018, 0.02).tilt(z=24).at(-0.16, 0.42, 0.262).paint("sparkWhite")
    hand = arm(m, -1, "wineFaded", "skinLight", width=0.46, forward=34, out=6, bend=86)
    with hand, m.group() as book:
        for s in (-1, 1):
            m.box(0.24, 0.03, 0.32).tilt(z=s * -12).at(s * 0.12, 0, 0).paint("feltBlue")
            m.box(0.21, 0.05, 0.29).tilt(z=s * -10).at(s * 0.115, 0.025, 0).paint("sparkWhite")
        for i in range(3):
            m.box(0.13, 0.012, 0.03).at(0.12, 0.09, -0.08 + i * 0.08).paint("inkIndigo")
    book.at(0.02, -0.34, 0.1).tilt(x=84)
    hand = arm(m, 1, "wineFaded", "skinLight", width=0.46, forward=52, out=4, bend=62)
    with hand:
        m.cylinder(0.02, 0.24, 5).tilt(x=40).at(0, -0.36, 0.06).paint("emberGold")


@head_of("phineas-strike")
def phineas_head(m, v):
    skull(m, "skinLight")
    eyes(m, height=0.12)
    m.box(0.09, 0.05, 0.05).at(0, 0.17, FRONT + 0.01).paint("skinLight")
    # Hair that has stood on end for sixty years.
    for i in range(13):
        a = i / 13 * math.tau
        m.cone(0.08, 0.32 + 0.1 * (i % 3), 4).tilt(x=math.cos(a) * 34, z=-math.sin(a) * 34).at(math.sin(a) * 0.17, 0.4, math.cos(a) * 0.15 - 0.05).paint("sparkWhite" if i % 2 else "hairGrey")
    m.cone(0.09, 0.42, 4).at(0, 0.44, -0.04).paint("hairGrey")
    for s in (-1, 1):
        m.lathe([(0.075, 0), (0.09, 0), (0.09, 0.02), (0.075, 0.02)], 8).tilt(x=90).at(s * 0.11, 0.3, FRONT + 0.03).paint("crownGold")
        m.box(0.12, 0.035, 0.04).tilt(z=s * 14).at(s * 0.12, 0.42, FRONT).paint("hairGrey")


@townsperson("persis-tyne")
def persis(m, v):
    """Persis Tyne, who has the rafts: bare arms, a sash of ember gold, short trousers of sailcloth and a pole with a hook on it."""
    legs(m, "ashLight", "bootLeather", leg=0.2)
    m.lathe([(0.31, 0.3), (0.32, HIP + 0.04), (0.25, HIP + 0.1)], 9).paint("ashLight")
    body(m, "glassGreen", width=0.52, depth=0.32)
    m.box(0.55, 0.13, 0.36).at(0, HIP + 0.02, 0).paint("emberGold")
    m.box(0.13, 0.34, 0.05).at(-0.2, HIP - 0.26, 0.19).tilt(z=-7).paint("emberGold")
    m.box(0.1, 0.62, 0.05).tilt(z=-34).at(-0.16, HIP + 0.06, 0.17).paint("bootLeather")
    arm(m, -1, "skinTan", "skinTan", width=0.52, thick=0.15, forward=12, out=30, bend=84)
    hand = arm(m, 1, "skinTan", "skinTan", width=0.52, thick=0.15, forward=58, out=14, bend=24)
    with hand, m.group() as pole:
        m.cylinder(0.035, 2.1, 6).at(0, -0.9, 0).paint("boxWoodDark")
        m.cone(0.05, 0.2, 5).at(0, 1.18, 0).paint("wetCopper")
        m.box(0.2, 0.05, 0.05).tilt(z=30).at(0.09, 1.1, 0).paint("wetCopper")
        m.lathe([(0.045, 0.7), (0.05, 0.86)], 6).paint("coralRed")
    pole.at(0, -0.3, 0.06).tilt(x=84)


@head_of("persis-tyne")
def persis_head(m, v):
    skull(m, "skinTan")
    eyes(m)
    hair_cap(m, "hairGinger", back=0.26)
    # A thick plait over one shoulder, and a cloth round the brow.
    for i in range(5):
        m.ball(0.1 - i * 0.011).at(-0.25 - i * 0.012, 0.16 - i * 0.12, 0.06 + i * 0.045).paint("hairGinger" if i < 4 else "emberGold")
    m.lathe([(0.3, 0), (0.305, 0.09)], 10).at(0, 0.36, -0.02).paint("coralRed")
    m.box(0.09, 0.24, 0.04).tilt(z=-24).at(0.3, 0.2, -0.12).paint("coralRed")
    for s in (-1, 1):
        m.box(0.08, 0.04, 0.03).at(s * 0.13, 0.14, FRONT).paint("blush")


@townsperson("emmeline-rodd")
def emmeline(m, v):
    """Emmeline Rodd, who minds the great rod: small and upright, a coat of oilcloth down to rubber boots, a cup of tea, and a crank."""
    legs(m, "glassDeep", "bootLeatherDark", leg=0.2)
    m.lathe([(0.38, 0.22), (0.31, HIP), (0.27, HIP + 0.3), (0.2, HIP + 0.48)], 9).paint("wheat")
    m.lathe([(0.39, 0.21), (0.385, 0.28)], 9).paint("verdigris")
    m.lathe([(0.3, HIP + 0.36), (0.22, HIP + 0.52)], 9).paint("verdigris")
    for i in range(3):
        m.box(0.12, 0.035, 0.03).at(0, 0.42 + i * 0.17, 0.32 - i * 0.03).paint("wetCopper")
    hand = arm(m, -1, "wheat", "skinMid", width=0.5, forward=30, out=6, bend=80)
    with hand, m.group() as cup:
        m.lathe([(0.05, 0), (0.085, 0.06), (0.09, 0.12)], 8).paint("porcelain")
        m.cylinder(0.07, 0.012, 8).at(0, 0.1, 0).paint("bootLeather")
        m.lathe([(0.12, -0.015), (0.12, 0.0)], 8).paint("porcelain")
    cup.at(0, -0.32, 0.1).tilt(x=88)
    hand = arm(m, 1, "wheat", "skinMid", width=0.5, forward=14, out=10, bend=30)
    with hand, m.group() as crank:
        m.cylinder(0.03, 0.4, 6).paint("wetCopper")
        m.box(0.22, 0.05, 0.05).at(0.09, 0.38, 0).paint("wetCopper")
        m.cylinder(0.035, 0.16, 6).at(0.18, 0.4, 0).paint("canvasRed")
    crank.at(0, -0.36, 0.02).tilt(x=150)


@head_of("emmeline-rodd")
def emmeline_head(m, v):
    skull(m, "skinMid")
    eyes(m)
    hair_cap(m, "hairGrey", back=0.24)
    m.ball(0.13).at(0, 0.14, -0.27).paint("hairGrey")
    # A rain hat with a very small rod of copper on it, just in case.
    m.lathe([(0.44, 0.02), (0.43, 0.06), (0.29, 0.13), (0.24, 0.27), (0, 0.31)], 10).at(0, 0.36, -0.02).tilt(x=-5).paint("wheat")
    m.lathe([(0.295, 0.13), (0.28, 0.19)], 10).at(0, 0.36, -0.02).tilt(x=-5).paint("verdigris")
    m.cylinder(0.018, 0.36, 5).at(0, 0.64, -0.02).paint("wetCopper")
    m.ball(0.045).at(0, 0.98, -0.02).paint("glassPale")
    for s in (-1, 1):
        m.box(0.08, 0.04, 0.03).at(s * 0.13, 0.14, FRONT).paint("blush")
