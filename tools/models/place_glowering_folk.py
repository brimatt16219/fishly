"""
The people of Glowering (task 5.143), made as those in townsfolk.py are: five who live by the light of the
rock, and have stopped thinking of it as anything out of the ordinary.
"""

import math

from townsfolk import FRONT, HIP, arm, body, eyes, hair_cap, head_of, legs, skull, townsperson


def shine(m, x, y, z, long, colours, thick=0.045, tilt=(0, 0)):
    """A small crystal that somebody wears."""
    with m.group() as one:
        m.cylinder(thick, long * 0.7, 5).paint(colours[0]).use("glow")
        m.cone(thick, long * 0.3, 5).at(0, long * 0.7, 0).paint(colours[1]).use("glow")
    one.tilt(*tilt).at(x, y, z)


@townsperson("wendeline-murk")
def wendeline(m, v):
    """Wendeline Murk, who sells everything but lamps: a wide coat of dark plum with pockets that shine, and a ladle of small crystals."""
    legs(m, "glSlate", "bootLeatherDark", leg=0.2)
    m.lathe([(0.42, 0.2), (0.36, HIP), (0.3, HIP + 0.3), (0.2, HIP + 0.5)], 9).paint("glSlateLight")
    m.lathe([(0.43, 0.19), (0.425, 0.27)], 9).paint("glRockPale")
    for s in (-1, 1):
        m.box(0.2, 0.2, 0.06).at(s * 0.18, 0.4, 0.33).tilt(x=-6).paint("glSlate")
        shine(m, s * 0.14, 0.56, 0.34, 0.16, ("glowTeal", "glowTealPale") if s > 0 else ("glowRose", "glowRosePale"), tilt=(0, s * -12))
        shine(m, s * 0.23, 0.55, 0.33, 0.12, ("glowAmber", "glowAmberPale"), tilt=(0, s * -24))
    m.lathe([(0.24, HIP + 0.44), (0.27, HIP + 0.52), (0.2, HIP + 0.6)], 9).paint("glowMagentaDeep")
    arm(m, -1, "glSlateLight", "skinDark", width=0.54, thick=0.17, forward=8, out=26, bend=92)
    hand = arm(m, 1, "glSlateLight", "skinDark", width=0.54, thick=0.17, forward=48, out=8, bend=40)
    with hand, m.group() as ladle:
        m.cylinder(0.022, 0.5, 5).paint("wetCopper")
        m.lathe([(0.05, 0), (0.12, 0.05), (0.13, 0.12)], 8).at(0, 0.48, 0).paint("wetCopper")
        for i in range(3):
            m.ball(0.05).at(0.05 * math.sin(i * 2.1), 0.56, 0.05 * math.cos(i * 2.1)).paint(("glowIcePale", "glowViolet", "glowLime")[i]).use("glow")
    ladle.at(0, -0.34, 0.04).tilt(x=64)


@head_of("wendeline-murk")
def wendeline_head(m, v):
    skull(m, "skinDark")
    eyes(m)
    hair_cap(m, "hairDark", back=0.26)
    # A tall knot of hair with three crystals through it.
    m.lathe([(0.2, 0), (0.17, 0.14), (0.2, 0.24), (0.08, 0.38), (0, 0.4)], 9).at(0, 0.44, -0.08).paint("hairDark")
    for i, colours in enumerate((("glowTeal", "glowTealPale"), ("glowViolet", "glowVioletPale"), ("glowRose", "glowRosePale"))):
        shine(m, (i - 1) * 0.06, 0.6, -0.08, 0.34, colours, 0.028, (0, (i - 1) * -48))
    for s in (-1, 1):
        shine(m, s * 0.29, 0.03, 0.02, 0.13, ("glowIce", "glowIcePale"), 0.03)


@townsperson("orson-truckle")
def orson(m, v):
    """Orson Truckle, who keeps the points: a round man in a waistcoat with two watches, one glove, and a flag of two colours rolled up."""
    legs(m, "glWarmLight", "bootLeatherDark", leg=0.22)
    body(m, "glPathPale", width=0.62, depth=0.42)
    m.lathe([(0.37, HIP - 0.06), (0.4, HIP + 0.14), (0.3, HIP + 0.42)], 10).paint("glowCoralDeep")
    m.box(0.09, 0.42, 0.05).at(0, HIP, 0.38).paint("glPathPale")
    for s in (-1, 1):
        m.cylinder(0.055, 0.03, 8).tilt(x=84).at(s * 0.15, HIP + 0.1, 0.37).paint("crownGold")
        m.cylinder(0.04, 0.035, 8).tilt(x=84).at(s * 0.15, HIP + 0.1, 0.372).paint("sparkWhite")
        m.box(0.13, 0.02, 0.02).tilt(z=s * 20).at(s * 0.08, HIP + 0.17, 0.375).paint("crownGoldLight")
    arm(m, -1, "glPathPale", "skinLight", width=0.6, thick=0.17, forward=14, out=16, bend=30)
    hand = arm(m, 1, "glPathPale", "bootLeather", width=0.6, thick=0.17, forward=40, out=10, bend=56)
    with hand, m.group() as flag:
        m.cylinder(0.025, 0.9, 5).at(0, -0.3, 0).paint("glPath")
        m.cylinder(0.07, 0.24, 7).at(0, 0.34, 0).paint("glowAmber")
        m.cylinder(0.07, 0.2, 7).at(0, 0.12, 0).paint("glowIceDeep")
    flag.at(0, -0.34, 0.06).tilt(x=70)


@head_of("orson-truckle")
def orson_head(m, v):
    skull(m, "skinLight")
    eyes(m)
    m.box(0.1, 0.07, 0.06).at(0, 0.17, FRONT + 0.01).paint("blush")
    for s in (-1, 1):
        # Moustaches that point two ways: he has never decided on one.
        m.box(0.2, 0.06, 0.06).tilt(z=s * 24).at(s * 0.11, 0.1 + (0.03 if s > 0 else -0.02), FRONT + 0.02).paint("hairGrey")
        m.box(0.13, 0.04, 0.04).tilt(z=s * (18 if s > 0 else -14)).at(s * 0.12, 0.41, FRONT).paint("hairGrey")
        m.ball(0.1).at(s * 0.26, 0.24, -0.08).paint("hairGrey")
    m.lathe([(0.32, 0.4), (0.33, 0.46), (0.3, 0.58), (0, 0.6)], 10).at(0, 0, -0.02).paint("glRock")
    m.lathe([(0.335, 0.43), (0.335, 0.48)], 10).at(0, 0, -0.02).paint("wetCopper")
    m.box(0.36, 0.03, 0.2).at(0, 0.4, 0.3).paint("glRockDark")
    m.ball(0.05).at(0, 0.5, 0.31).paint("glowAmberPale").use("glow")


@townsperson("primrose-greenaway")
def primrose(m, v):
    """Primrose Greenaway, who does not weed: sleeves rolled up, an apron with moss in its hem that shines, and a can that she waters nothing with."""
    legs(m, "glFernLight", "bootLeather", leg=0.18)
    m.lathe([(0.36, 0.26), (0.3, HIP), (0.24, HIP + 0.12)], 9).paint("glowRoseDeep")
    body(m, "glSandLight", width=0.48, depth=0.3)
    m.box(0.36, 0.46, 0.05).at(0, 0.3, 0.27).tilt(x=-7).paint("glLitLimeNear")
    for i in range(6):
        m.ball(0.035).at(-0.17 + i * 0.068, 0.29, 0.31).paint(("glowLime", "glowRosePale", "glowLimePale")[i % 3]).use("glow")
    arm(m, -1, "skinMid", "skinMid", width=0.48, thick=0.14, forward=10, out=24, bend=70)
    hand = arm(m, 1, "skinMid", "skinMid", width=0.48, thick=0.14, forward=26, out=8, bend=18)
    with hand, m.group() as can:
        m.lathe([(0.13, 0), (0.13, 0.22), (0.1, 0.24)], 9).paint("wetCopper")
        m.box(0.05, 0.05, 0.34).tilt(x=-38).at(0, 0.12, 0.22).paint("wetCopper")
        m.cone(0.07, 0.08, 7).tilt(x=60).at(0, 0.24, 0.38).paint("wetCopperDark")
        m.box(0.04, 0.18, 0.04).at(0, 0.22, -0.02).paint("wetCopperDark")
    can.at(0, -0.66, 0.02)


@head_of("primrose-greenaway")
def primrose_head(m, v):
    skull(m, "skinMid")
    eyes(m)
    hair_cap(m, "hairGinger", back=0.32)
    for s in (-1, 1):
        for i in range(4):
            m.ball(0.1 - 0.014 * i).at(s * (0.27 + 0.02 * i), 0.24 - 0.13 * i, -0.06 + 0.03 * i).paint("hairGinger")
        m.box(0.08, 0.04, 0.03).at(s * 0.13, 0.14, FRONT).paint("blush")
    # Something has taken root there, and she lets it.
    for i in range(5):
        a = i / 5 * math.tau
        m.cone(0.045, 0.2, 4).tilt(x=math.cos(a) * 40, z=-math.sin(a) * 40).at(0.14 + 0.03 * math.sin(a), 0.47, 0.04 + 0.03 * math.cos(a)).paint(("glowRose", "glowRosePale")[i % 2]).use("glow")
    m.ball(0.04).at(0.14, 0.5, 0.04).paint("glowAmberPale").use("glow")


@townsperson("cosmo-penhallow")
def cosmo(m, v):
    """Cosmo Penhallow, who listens to both sides: very long and thin, in a robe that is violet to the left and green to the right, with an ear trumpet."""
    legs(m, "glSlate", "bootLeatherDark", leg=0.15)
    for s, colour, edge in ((-1, "glowVioletDeep", "glowViolet"), (1, "glowDawnDeep", "glowDawn")):
        m.loft([[(s * 0.01, y, r * 0.8), (s * r, y, r * 0.5), (s * r, y, -r * 0.5), (s * 0.01, y, -r * 0.8)] for y, r in ((0.12, 0.34), (HIP, 0.28), (HIP + 0.36, 0.25), (HIP + 0.52, 0.16))]).paint(colour)
        m.box(0.04, 0.7, 0.03).at(s * 0.05, 0.2, 0.25).tilt(x=5).paint(edge)
    m.lathe([(0.17, HIP + 0.46), (0.21, HIP + 0.54), (0.15, HIP + 0.6)], 9).paint("glPathPale")
    arm(m, -1, "glowVioletDeep", "skinTan", width=0.46, thick=0.13, forward=18, out=6, bend=70)
    hand = arm(m, 1, "glowDawnDeep", "skinTan", width=0.46, thick=0.13, forward=74, out=16, bend=92)
    with hand, m.group() as horn:
        m.lathe([(0.03, 0), (0.04, 0.2), (0.09, 0.34), (0.17, 0.42)], 9).paint("wetCopper")
        m.lathe([(0.15, 0.41), (0, 0.32)], 9).paint("wetCopperDark")
    horn.at(0.02, -0.32, 0.0).tilt(x=20, z=-30)


@head_of("cosmo-penhallow")
def cosmo_head(m, v):
    skull(m, "skinTan")
    eyes(m, height=0.05)
    m.box(0.08, 0.06, 0.05).at(0, 0.16, FRONT + 0.01).paint("skinTan")
    m.lathe([(0.27, 0.12), (0.28, 0.28), (0.2, 0.34)], 10).at(0, 0, -0.16).paint("sparkWhite")
    # A beard to the belt, plaited in two, one for each of them.
    for s in (-1, 1):
        for i in range(5):
            m.ball(0.085 - 0.01 * i).at(s * (0.09 + 0.015 * i), 0.02 - 0.12 * i, FRONT - 0.02 + 0.015 * i).paint("sparkWhite")
        shine(m, s * 0.16, -0.64, FRONT + 0.05, 0.14, ("glowViolet", "glowVioletPale") if s < 0 else ("glowDawn", "glowDawnPale"), 0.035)
        m.ball(0.075).at(s * 0.3, 0.2, 0).paint("skinTan")


@townsperson("idony-bray")
def idony(m, v):
    """Idony Bray, who has the rafts: a boatman's cloak the colour of deep water, wet at the hem and shining there, and a pole with a light at its foot."""
    legs(m, "glDeepLight", "bootLeatherDark", leg=0.2)
    body(m, "glLitTealNear", width=0.52, depth=0.32, belt="rope")
    m.lathe([(0.46, 0.3), (0.38, HIP), (0.3, HIP + 0.36), (0.2, HIP + 0.54)], 9).scale(1, 1, 0.9).at(0, 0, -0.06).paint("glLitInkNear")
    for i in range(10):
        a = math.pi + (i - 4.5) * 0.36
        m.box(0.16, 0.05, 0.04).turn(math.degrees(a)).at(0.455 * math.sin(a), 0.32, 0.41 * math.cos(a) - 0.06).paint(("glowTeal", "glowTealPale")[i % 2]).use("glow")
    arm(m, -1, "glLitInkNear", "skinDark", width=0.52, thick=0.16, forward=16, out=20, bend=60)
    hand = arm(m, 1, "glLitInkNear", "skinDark", width=0.52, thick=0.16, forward=56, out=12, bend=26)
    with hand, m.group() as pole:
        m.cylinder(0.033, 2.0, 6).at(0, -0.8, 0).paint("glPath")
        m.lathe([(0.05, 0), (0.05, 0.12)], 6).at(0, 1.12, 0).paint("wetCopper")
        shine(m, 0, 1.2, 0, 0.26, ("glowTeal", "glowTealPale"), 0.06)
    pole.at(0, -0.3, 0.06).tilt(x=84)


@head_of("idony-bray")
def idony_head(m, v):
    skull(m, "skinDark")
    eyes(m)
    hair_cap(m, "hairGrey", back=0.2)
    m.lathe([(0.3, 0.06), (0.32, 0.26), (0.31, 0.42), (0.16, 0.56), (0, 0.58)], 10).at(0, 0.02, -0.16).paint("glLitInkNear")
    m.box(0.62, 0.09, 0.14).at(0, 0.44, 0.16).paint("glLitInk")
    for s in (-1, 1):
        m.box(0.08, 0.04, 0.03).at(s * 0.13, 0.14, FRONT).paint("blush")
        for i in range(3):
            m.ball(0.075).at(s * 0.24, 0.16 - i * 0.13, 0.1 + 0.02 * i).paint("hairGrey")
