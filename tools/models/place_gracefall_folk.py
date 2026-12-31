"""
The people of Gracefall (task 5.140), made as those in townsfolk.py are: five who look after
something that has long been over, each in good cloth that has been mended once too often.
"""

import math

from townsfolk import FRONT, HIP, arm, beard, body, eyes, hair_cap, head_of, legs, skull, townsperson


def tails(m, colour, lining, long=0.52, wide=0.46):
    """The two tails of a coat, behind."""
    for s in (-1, 1):
        m.loft([
            [(s * 0.02, HIP + 0.1, -0.1), (s * wide / 2, HIP + 0.1, -0.06), (s * wide / 2, HIP + 0.1, -0.18), (s * 0.02, HIP + 0.1, -0.18)],
            [(s * 0.04, HIP + 0.1 - long, -0.18), (s * 0.17, HIP + 0.16 - long, -0.16), (s * 0.17, HIP + 0.16 - long, -0.24), (s * 0.04, HIP + 0.1 - long, -0.25)],
        ]).paint(colour)
        m.box(0.05, long - 0.14, 0.03).at(s * 0.045, HIP + 0.18 - long, -0.2).tilt(x=8).paint(lining)


@townsperson("hobart-trace")
def hobart(m, v):
    """Hobart Trace, who calls the carriages: a coachman's cape with three shoulders, white gloves, and a bell that he has not rung yet."""
    legs(m, "marbleLight", "hairDark", leg=0.17)
    m.lathe([(0.34, 0.34), (0.31, HIP), (0.27, HIP + 0.3), (0.2, HIP + 0.5)], 9).paint("wineFadedDark")
    m.lathe([(0.36, 0.32), (0.35, 0.4)], 9).paint("crownGoldDark")
    for wide, y in ((0.42, 0.18), (0.38, 0.28), (0.33, 0.38)):
        m.lathe([(wide, y), (wide * 0.97, y + 0.05), (0.2, y + 0.2)], 9).at(0, HIP, 0).paint("wineFaded" if wide != 0.38 else "roseDeep")
    for y in (0.56, 0.7, 0.84):
        for x in (-0.07, 0.07):
            m.box(0.05, 0.05, 0.04).at(x, y, 0.32).paint("crownGoldLight")
    m.box(0.16, 0.12, 0.08).at(0, HIP + 0.46, 0.17).paint("ivoryLight")
    arm(m, -1, "wineFadedDark", "ivoryLight", width=0.56, forward=-14, out=4, bend=30)
    hand = arm(m, 1, "wineFadedDark", "ivoryLight", width=0.56, forward=40, out=10, bend=58)
    with hand, m.group() as bell:
        m.cylinder(0.035, 0.2, 6).at(0, 0, 0).paint("boxWoodDark")
        m.lathe([(0.03, 0.02), (0.08, -0.02), (0.1, -0.12), (0.16, -0.2), (0.16, -0.23)], 9).paint("bellGold")
        m.ball(0.035).at(0, -0.27, 0).paint("iron")
    bell.at(0, -0.34, 0.03).tilt(x=88)


@head_of("hobart-trace")
def hobart_head(m, v):
    skull(m, "skinMid")
    eyes(m, height=0.07)
    hair_cap(m, "hairGrey", back=0.16)
    # A moustache that has been waxed for the evening.
    for s in (-1, 1):
        m.box(0.14, 0.05, 0.05).at(s * 0.08, 0.12, FRONT + 0.02).tilt(z=s * 14).paint("hairGrey")
        m.box(0.05, 0.08, 0.04).at(s * 0.17, 0.14, FRONT + 0.02).paint("hairGrey")
    # A tall hat, a little dented, with a rose in its band.
    m.lathe([(0.36, 0.0), (0.36, 0.04), (0.25, 0.05), (0.25, 0.3), (0.28, 0.36), (0, 0.37)], 10).at(0, 0.38, -0.02).tilt(x=-4).paint("hairDark")
    m.lathe([(0.262, 0.05), (0.262, 0.12)], 10).at(0, 0.38, -0.02).tilt(x=-4).paint("wineFaded")
    m.ball(0.06).at(0.2, 0.42, 0.17).paint("blossom")
    m.box(0.09, 0.04, 0.05).at(0.13, 0.45, 0.2).paint("shoreLeaf")


@townsperson("mags-trowel")
def mags(m, v):
    """Mags Trowel, who takes the palace away: rolled sleeves, an apron white with lime, a brick under her arm and a trowel."""
    legs(m, "ashWarm", "bootLeatherDark", leg=0.22)
    body(m, "clothMustard", width=0.6, depth=0.36, belt="bootLeatherDark")
    m.box(0.46, 0.86, 0.05).at(0, 0.3, 0.19).paint("dustWhite")
    m.box(0.34, 0.3, 0.05).at(0, HIP + 0.16, 0.19).paint("dustShade")
    for x, y in ((-0.12, 0.42), (0.1, 0.52), (0.02, 0.36)):
        m.box(0.09, 0.07, 0.02).at(x, y, 0.22).paint("marbleLight")
    # A row of chalks, and a slate with the count on it.
    m.box(0.2, 0.24, 0.04).at(0.18, HIP - 0.2, 0.22).tilt(z=-6).paint("stormSlateDark")
    for i in range(4):
        m.box(0.02, 0.11, 0.02).at(0.12 + i * 0.035, HIP - 0.13, 0.245).paint("sparkWhite")
    hand = arm(m, -1, "clothMustard", "skinTan", width=0.6, thick=0.18, forward=20, out=6, bend=72)
    with hand:
        m.box(0.2, 0.16, 0.34).at(0.06, -0.32, 0.14).paint("foundryBrick")
        m.box(0.1, 0.09, 0.02).at(0.06, -0.285, 0.315).paint("dustWhite")
    hand = arm(m, 1, "clothMustard", "skinTan", width=0.6, thick=0.18, forward=26, out=8, bend=44)
    with hand, m.group() as trowel:
        m.cylinder(0.035, 0.16, 6).at(0, -0.04, 0).paint("boxWood")
        m.box(0.03, 0.1, 0.03).at(0, 0.12, 0).paint("iron")
        m.loft([[(-0.1, 0.2, z), (0.1, 0.2, z), (0, 0.46, z)] for z in (-0.015, 0.015)]).paint("fishSilver")
    trowel.at(0, -0.3, 0.04).tilt(x=94)


@head_of("mags-trowel")
def mags_head(m, v):
    skull(m, "skinTan")
    eyes(m)
    hair_cap(m, "hairGinger", back=0.22)
    # A cloth knotted over the hair, and a stub of chalk behind the ear.
    m.lathe([(0.3, 0), (0.3, 0.1), (0.2, 0.2), (0, 0.23)], 9).at(0, 0.34, -0.02).paint("canvasRed")
    for x, y in ((-0.12, 0.44), (0.02, 0.4), (0.15, 0.46)):
        m.box(0.05, 0.05, 0.03).at(x, y, 0.25).paint("paintWhite")
    for s in (-1, 1):
        m.box(0.13, 0.07, 0.05).at(s * 0.08, 0.46, 0.27).tilt(z=s * 26).paint("canvasRed")
    m.box(0.04, 0.04, 0.2).at(0.27, 0.28, 0.02).tilt(x=8).paint("sparkWhite")
    for x in (-0.12, 0.12):
        m.box(0.08, 0.04, 0.03).at(x, 0.14, FRONT).paint("blush")


@townsperson("linnet-shears")
def linnet(m, v):
    """Linnet Shears, who asks the hedges in: a green smock with leaves in every pocket, bare arms, long shears held shut like a bunch of flowers."""
    legs(m, "clothGrey", "bootLeather", leg=0.17)
    m.lathe([(0.34, 0.36), (0.29, HIP), (0.25, HIP + 0.3), (0.19, HIP + 0.5)], 9).paint("clothGreen")
    m.lathe([(0.355, 0.35), (0.35, 0.42)], 9).paint("shoreLeafDark")
    m.box(0.5, 0.09, 0.44).at(0, HIP - 0.02, 0).paint("rope")
    for x in (-0.16, 0.14):
        m.box(0.17, 0.16, 0.05).at(x, HIP - 0.24, 0.31).paint("shoreLeafDark")
        for i in (-1, 0, 1):
            m.box(0.05, 0.12, 0.05).at(x + i * 0.05, HIP - 0.11, 0.32).tilt(z=-i * 20).paint("leavesLight" if i else "leaves")
    arm(m, -1, "clothGreen", "skinDark", width=0.48, forward=34, bend=62)
    hand = arm(m, 1, "clothGreen", "skinDark", width=0.48, forward=34, bend=62)
    with hand, m.group() as shears:
        for s in (-1, 1):
            m.cylinder(0.026, 0.26, 6).tilt(z=s * 9).at(s * 0.03, -0.2, 0).paint("boxWood")
            m.box(0.05, 0.42, 0.03).tilt(z=-s * 3).at(s * 0.02, 0.05, 0).paint("fishSilver" if s > 0 else "iron")
        m.ball(0.03).at(0, 0.02, 0.02).paint("brass")
    shears.at(-0.1, -0.32, 0.05).tilt(x=66)


@head_of("linnet-shears")
def linnet_head(m, v):
    skull(m, "skinDark")
    eyes(m)
    hair_cap(m, "hairDark", back=0.2)
    # A cloud of dark curls, and what a hedge has given back: a leaf, a twig, a small white flower.
    for x, y, z, r in ((-0.22, 0.4, 0, 0.15), (0.22, 0.4, 0, 0.15), (0, 0.5, 0, 0.17), (-0.13, 0.46, -0.16, 0.16), (0.14, 0.46, -0.16, 0.16), (0, 0.3, -0.24, 0.16)):
        m.ball(r).at(x, y - r + 0.06, z).paint("hairDark")
    m.box(0.13, 0.03, 0.09).at(-0.2, 0.52, 0.08).tilt(z=24).paint("leavesLight")
    m.box(0.09, 0.03, 0.12).at(-0.13, 0.57, 0.06).tilt(z=-12).paint("leaves")
    m.ball(0.05).at(0.22, 0.46, 0.13).paint("blossomLight")
    m.box(0.03, 0.18, 0.03).at(0.06, 0.58, -0.05).tilt(z=-24).paint("trunk")
    for x in (-0.12, 0.12):
        m.box(0.07, 0.03, 0.03).at(x, 0.15, FRONT).paint("blush")


@townsperson("isolde-varnish")
def isolde(m, v):
    """Isolde Varnish, who mends the portraits: a long blue painter's coat with every colour on it, a palette, and a brush of three hairs."""
    legs(m, "inkIndigo", "hairDark", leg=0.15)
    m.lathe([(0.35, 0.22), (0.3, HIP), (0.25, HIP + 0.3), (0.18, HIP + 0.5)], 9).paint("canvasBlue")
    m.box(0.06, 0.8, 0.04).at(0, 0.34, 0.31).tilt(x=-7).paint("paintWhite")
    for x, y, colour in ((-0.18, 0.4, "roseDeep"), (0.16, 0.52, "sunGold"), (-0.12, 0.62, "shoreLeaf"), (0.2, 0.34, "paintWhite"), (0.12, 0.74, "roseDeep")):
        m.box(0.07, 0.07, 0.04).at(x, y, 0.3 - (y - 0.3) * 0.12).paint(colour)
    m.lathe([(0.24, 0), (0.26, 0.05), (0.19, 0.12)], 9).at(0, HIP + 0.42, 0).paint("ivoryLight")
    hand = arm(m, -1, "canvasBlue", "skinLight", width=0.46, forward=30, out=8, bend=66)
    with hand, m.group() as palette:
        m.lathe([(0, 0), (0.2, 0), (0.2, 0.035), (0, 0.035)], 9).paint("boxWood")
        for i, colour in enumerate(("roseDeep", "sunGold", "shoreLeaf", "fishBlue", "sparkWhite")):
            a = math.radians(i * 52 - 60)
            m.box(0.07, 0.03, 0.07).at(math.sin(a) * 0.12, 0.03, math.cos(a) * 0.12).paint(colour)
    palette.at(0, -0.32, 0.07).tilt(x=80)
    hand = arm(m, 1, "canvasBlue", "skinLight", width=0.46, forward=52, out=6, bend=56)
    with hand, m.group() as brush:
        m.cylinder(0.016, 0.34, 5).at(0, -0.1, 0).paint("boxWoodDark")
        m.box(0.03, 0.06, 0.03).at(0, 0.24, 0).paint("roseDeep")
    brush.at(0, -0.31, 0.03).tilt(x=80)


@head_of("isolde-varnish")
def isolde_head(m, v):
    skull(m, "skinLight")
    eyes(m)
    hair_cap(m, "hairGrey", back=0.24)
    # A knot of silver hair with two brushes through it, and round glasses pushed up.
    m.ball(0.15).at(0, 0.4, -0.18).paint("hairGrey")
    for s, colour in ((-1, "fishBlue"), (1, "roseDeep")):
        m.box(0.03, 0.42, 0.03).at(s * 0.06, 0.4, -0.18).tilt(z=s * 34).paint("boxWood")
        m.box(0.05, 0.06, 0.05).at(-s * 0.18, 0.72, -0.18).paint(colour)
    for x in (-0.11, 0.11):
        m.lathe([(0.055, 0), (0.08, 0), (0.08, 0.03), (0.055, 0.03)], 8).tilt(x=90).at(x, 0.43, FRONT).paint("brass")
    m.box(0.07, 0.025, 0.03).at(0, 0.42, FRONT + 0.01).paint("brass")
    m.box(0.09, 0.05, 0.02).at(-0.13, 0.12, FRONT).paint("fishBlue")


@townsperson("auberon-sconce")
def auberon(m, v):
    """Auberon Sconce, who lights the ballroom: a footman's tailcoat gone thin at the elbows, and a pole as long as he is with a flame at its end."""
    legs(m, "ivoryShade", "hairDark", leg=0.16)
    body(m, "inkIndigo", width=0.46, depth=0.28)
    tails(m, "inkIndigo", "crownGoldDark")
    m.box(0.2, 0.56, 0.05).at(0, HIP + 0.02, 0.14).paint("ivoryLight")
    m.box(0.2, 0.13, 0.08).at(0, HIP + 0.42, 0.15).paint("sparkWhite")
    for s in (-1, 1):
        m.box(0.05, 0.5, 0.05).at(s * 0.12, HIP + 0.06, 0.15).tilt(z=s * 4).paint("crownGoldLight")
        m.box(0.17, 0.06, 0.2).at(s * 0.25, HIP + 0.52, 0).paint("crownGold")
        m.box(0.045, 0.045, 0.04).at(s * 0.17, HIP + 0.12, 0.15).paint("crownGoldLight")
    arm(m, -1, "inkIndigo", "ivoryLight", width=0.46, forward=-20, bend=48)
    hand = arm(m, 1, "inkIndigo", "ivoryLight", width=0.46, forward=40, out=8, bend=44)
    with hand, m.group() as pole:
        m.cylinder(0.026, 1.86, 6).at(0, -0.8, 0).paint("crownGoldDark")
        m.box(0.03, 0.03, 0.16).at(0, 1.0, 0.06).paint("crownGold")
        m.lathe([(0.04, 0), (0.06, 0.05)], 7).at(0, 1.05, 0).paint("crownGold")
        m.cone(0.055, 0.19, 6).at(0, 1.1, 0).paint("lampYellow").use("lamp")
    pole.at(0, -0.3, 0.03).tilt(x=84)


@head_of("auberon-sconce")
def auberon_head(m, v):
    skull(m, "skinDark")
    eyes(m, height=0.07)
    # A powdered wig with a roll at each ear and a bow behind.
    m.lathe([(0.27, 0), (0.29, 0.1), (0.22, 0.21), (0, 0.25)], 9).at(0, 0.33, -0.03).paint("ivoryLight")
    m.box(0.46, 0.34, 0.1).at(0, 0.1, -0.2).paint("ivoryShade")
    for s in (-1, 1):
        for y in (0.13, 0.25):
            m.cylinder(0.06, 0.24, 7).tilt(x=90).at(s * 0.26, y, -0.14).paint("ivoryLight" if y > 0.2 else "ivoryShade")
        m.box(0.13, 0.08, 0.05).tilt(z=s * 22).at(s * 0.08, 0.05, -0.28).paint("wineFaded")
    beard(m, "hairGrey", 0.02)
