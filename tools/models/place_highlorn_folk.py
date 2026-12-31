"""
The people of Highlorn (task 5.139), made as those in townsfolk.py are: in wool of the colours of
stone, wrapped up to the chin, each with one thing of a warmer colour.
"""

import math

from townsfolk import FRONT, HEAD, HIP, arm, beard, body, eyes, hair_cap, head_of, legs, skull, townsperson


def cloak(m, colour, hem, wide=0.36, low=0.24, high=HIP + 0.44):
    """A cloak to the shins, in one piece, with a hem."""
    m.lathe([(wide, low), (wide * 0.93, low + 0.3), (wide * 0.74, high - 0.12), (0.2, high)], 9).paint(colour)
    m.lathe([(wide + 0.02, low - 0.02), (wide + 0.01, low + 0.07)], 9).paint(hem)


def scarf(m, colour, tail=0.3):
    """Twice round the neck, and one end that hangs."""
    m.lathe([(0.23, 0), (0.27, 0.06), (0.2, 0.16)], 9).at(0, HIP + 0.44, 0).paint(colour)
    m.box(0.13, tail, 0.05).at(0.14, HIP + 0.48 - tail, 0.2).tilt(z=5).paint(colour)


@townsperson("maren-skerry")
def maren(m, v):
    """Maren Skerry, who rows people over: tarred trousers up to the ribs, a mustard scarf, and an oar as tall as a door."""
    legs(m, "stormSlateDark", "bootLeatherDark", leg=0.2)
    body(m, "stormSlateLight", width=0.52, depth=0.31)
    m.box(0.54, 0.34, 0.33).at(0, HIP - 0.02, 0).paint("stormSlateDark")
    for x in (-0.16, 0.16):
        m.box(0.08, 0.24, 0.34).at(x, HIP + 0.3, 0).paint("stormSlateDark")
    scarf(m, "clothMustard", 0.36)
    arm(m, -1, "stormSlateLight", "skinTan", width=0.54, forward=10, bend=20)
    hand = arm(m, 1, "stormSlateLight", "skinTan", width=0.54, forward=36, out=14, bend=40)
    with hand, m.group() as oar:
        m.cylinder(0.035, 1.75, 6).at(0, -0.75, 0).paint("boxWoodLight")
        m.box(0.2, 0.5, 0.05).at(0, 0.95, 0).paint("boxWood")
        m.box(0.22, 0.07, 0.06).at(0, 1.38, 0).paint("clothMustard")
    oar.at(0, -0.32, 0.04).tilt(x=76)


@head_of("maren-skerry")
def maren_head(m, v):
    skull(m, "skinTan")
    eyes(m)
    hair_cap(m, "hairDark", back=0.22)
    # A knitted cap, turned up, and one plait over the shoulder.
    m.lathe([(0.29, 0), (0.29, 0.13), (0.24, 0.2), (0.0, 0.32)], 9).at(0, 0.34, -0.02).paint("feltBlue")
    m.lathe([(0.31, 0), (0.31, 0.1)], 9).at(0, 0.33, -0.02).paint("clothGrey")
    for i in range(3):
        m.ball(0.075 - i * 0.012).at(-0.27, -0.02 - i * 0.12, 0.05).paint("hairDark")


@townsperson("ingrith-fell")
def ingrith(m, v):
    """Ingrith Fell, who rings at dusk: a long grey cloak, a red shawl that she has put on for years, and a lamp in her hand."""
    legs(m, "clothGrey", "bootLeatherDark", leg=0.15)
    cloak(m, "stormSlate", "snowShade")
    m.lathe([(0.35, HIP + 0.14), (0.29, HIP + 0.36), (0.19, HIP + 0.5)], 9).paint("rustStone")
    m.loft([[(-0.2, HIP + 0.2, 0.3), (0.2, HIP + 0.2, 0.3), (0, HIP + 0.02, 0.33)], [(-0.2, HIP + 0.2, 0.24), (0.2, HIP + 0.2, 0.24), (0, HIP + 0.02, 0.27)]]).paint("rustStone")
    m.box(0.09, 0.09, 0.05).at(0, HIP + 0.32, 0.27).turn(0).paint("bellGold")
    arm(m, -1, "stormSlate", "skinLight", width=0.46, forward=22, bend=30)
    hand = arm(m, 1, "stormSlate", "skinLight", width=0.46, forward=44, out=8, bend=42)
    with hand, m.group() as light:
        m.box(0.04, 0.1, 0.04).at(0, -0.06, 0).paint("iron")
        m.lathe([(0.03, -0.06), (0.12, -0.12), (0.12, -0.15)], 6).paint("iron")
        m.lathe([(0.09, -0.36), (0.1, -0.15)], 6).paint("lantern").use("glow")
        m.lathe([(0.12, -0.4), (0.12, -0.35)], 6).paint("iron")
    light.at(0, -0.31, 0.02).tilt(x=86)


@head_of("ingrith-fell")
def ingrith_head(m, v):
    skull(m, "skinLight")
    eyes(m, height=0.08)
    hair_cap(m, "snow", back=0.32)
    # White hair in one plait, wound round like a crown.
    for i in range(9):
        a = math.tau * i / 9
        m.ball(0.075).at(math.sin(a) * 0.24, 0.4 + (0.02 if i % 2 else 0), math.cos(a) * 0.21 - 0.02).paint("snowShade" if i % 2 else "snow")
    for x in (-0.11, 0.11):
        m.box(0.12, 0.03, 0.03).at(x, 0.31, FRONT + 0.01).paint("snowShade")


@townsperson("eamon-stillwell")
def eamon(m, v):
    """Eamon Stillwell, who lives by the water: a brown coat of felt that has grown too large, a stick, and slippers."""
    legs(m, "bogWood", "feltRed", leg=0.17)
    m.lathe([(0.35, 0.42), (0.31, HIP), (0.29, HIP + 0.4), (0.2, HIP + 0.5)], 9).paint("rustStoneDark")
    m.box(0.07, 0.72, 0.05).at(0, HIP - 0.24, 0.31).tilt(x=-6).paint("bogWood")
    scarf(m, "coatWoolLight", 0.2)
    for i in range(3):
        m.box(0.06, 0.06, 0.05).at(0.08, HIP - 0.05 + i * 0.14, 0.32 - i * 0.012).paint("boneOld")
    arm(m, -1, "rustStoneDark", "skinLight", width=0.52, forward=14, bend=30)
    hand = arm(m, 1, "rustStoneDark", "skinLight", width=0.52, forward=30, bend=26)
    with hand, m.group() as staff:
        m.cylinder(0.035, 0.82, 6).at(0, -0.62, 0).paint("boxWoodDark")
        m.box(0.06, 0.06, 0.2).at(0, 0.16, -0.04).paint("boxWoodDark")
    staff.at(0, -0.3, 0.04).tilt(x=56)


@head_of("eamon-stillwell")
def eamon_head(m, v):
    skull(m, "skinLight")
    eyes(m, height=0.08)
    beard(m, "snow", 0.24)
    for side in (-1, 1):
        m.box(0.08, 0.2, 0.28).at(side * 0.25, 0.2, -0.05).paint("snow")
    # A cap with flaps over the ears, so that one hears still less.
    m.lathe([(0.3, 0), (0.29, 0.12), (0.18, 0.2), (0, 0.22)], 9).at(0, 0.37, -0.02).paint("rustStone")
    m.box(0.5, 0.1, 0.07).at(0, 0.36, 0.22).paint("coatWoolLight")
    for side in (-1, 1):
        m.box(0.06, 0.24, 0.17).at(side * 0.29, 0.14, 0.0).paint("coatWoolLight")


@townsperson("rurik-stane")
def rurik(m, v):
    """Rurik Stane, who lays walls: as broad as a door, a leather apron, sleeves rolled up, and a round stone on the arm like a child."""
    legs(m, "stormSlateDark", "bootLeatherDark", leg=0.24)
    body(m, "clothGrey", width=0.64, depth=0.38, belt="bootLeatherDark")
    m.box(0.46, 0.76, 0.05).at(0, HIP - 0.32, 0.2).paint("bootLeatherLight")
    m.box(0.3, 0.06, 0.06).at(0, HIP + 0.42, 0.2).paint("bootLeather")
    # Chisels in the pocket.
    m.box(0.26, 0.14, 0.05).at(0, HIP - 0.02, 0.235).paint("bootLeather")
    for x, tall in ((-0.07, 0.12), (0.0, 0.17), (0.08, 0.1)):
        m.box(0.035, tall, 0.03).at(x, HIP + 0.1, 0.24).paint("fishSilver")
    hand = arm(m, 1, "clothGrey", "skinMid", width=0.64, thick=0.2, forward=34, bend=66)
    with hand:
        m.ball(0.17).at(-0.1, -0.44, 0.09).paint("rockLight")
        m.box(0.08, 0.03, 0.05).at(-0.1, -0.28, 0.17).paint("snow")
    hand = arm(m, -1, "clothGrey", "skinMid", width=0.64, thick=0.2, forward=12, bend=24)
    with hand, m.group() as mallet:
        m.cylinder(0.035, 0.34, 6).at(0, -0.1, 0).paint("boxWood")
        m.box(0.14, 0.15, 0.24).at(0, 0.22, 0).paint("boxWoodDark")
    mallet.at(0, -0.3, 0.02).tilt(x=100)


@head_of("rurik-stane")
def rurik_head(m, v):
    skull(m, "skinMid")
    eyes(m)
    hair_cap(m, "hairGinger", back=0.26, height=0.1)
    beard(m, "hairGinger", 0.3)
    # Two plaits in the beard, each with a small stone, and dust of stone on the brow.
    for x in (-0.09, 0.09):
        m.box(0.08, 0.14, 0.07).at(x, -0.25, FRONT + 0.01).paint("hairGinger")
        m.box(0.09, 0.05, 0.08).at(x, -0.24, FRONT + 0.012).paint("rockLight")
    m.box(HEAD + 0.05, 0.07, 0.47).at(0, 0.36, 0).paint("bootLeather")


@townsperson("sigrun-hale")
def sigrun(m, v):
    """Sigrun Hale, who watches the eagles: thin and tall, a hood of white wool, a glove up to the elbow and a long brass glass."""
    legs(m, "snowShade", "bootLeather", leg=0.14)
    body(m, "stormSlateLight", width=0.42, depth=0.27, belt="bootLeather")
    m.lathe([(0.33, HIP - 0.2), (0.28, HIP + 0.1), (0.26, HIP + 0.4), (0.18, HIP + 0.52)], 8).paint("furPale")
    m.lathe([(0.34, HIP - 0.24), (0.34, HIP - 0.15)], 8).paint("furShade")
    # Two feathers at the belt.
    for x, t in ((-0.2, 14), (-0.13, 5)):
        m.box(0.05, 0.28, 0.03).at(x, HIP - 0.22, 0.29).tilt(z=t).paint("boxWoodDark")
        m.box(0.05, 0.08, 0.035).at(x, HIP - 0.22, 0.29).tilt(z=t).paint("snow")
    hand = arm(m, -1, "bootLeatherLight", "bootLeather", width=0.44, thick=0.18, forward=28, out=20, bend=64)
    hand = arm(m, 1, "furPale", "skinDark", width=0.44, forward=40, bend=74)
    with hand, m.group() as glass:
        for r, a, colour in ((0.05, 0.0, "crownGoldDark"), (0.06, 0.18, "crownGold"), (0.075, 0.36, "crownGoldLight")):
            m.cylinder(r, 0.2, 8).at(0, a, 0).paint(colour)
    glass.at(0, -0.3, 0.02).tilt(x=8)


@head_of("sigrun-hale")
def sigrun_head(m, v):
    skull(m, "skinDark")
    eyes(m)
    m.box(HEAD + 0.02, 0.1, 0.1).at(0, 0.36, 0.17).paint("hairDark")
    # The hood, with a rim of fur.
    m.box(HEAD + 0.13, HEAD + 0.12, 0.36).at(0, 0.02, -0.07).bevel(0.07).paint("furPale")
    m.box(HEAD + 0.15, 0.1, 0.14).at(0, HEAD + 0.06, 0.14).paint("furShade")
    for side in (-1, 1):
        m.box(0.09, HEAD, 0.14).at(side * 0.28, 0.05, 0.14).paint("furShade")
