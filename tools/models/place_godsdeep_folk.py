"""
The first eight people of the Godsdeep (task 5.27), made as those in townsfolk.py are: a
body and a head for each, facing +z. In Soundings one dresses warmly, in rope, tar and
brass; below there is one, and he is a crab.
"""

import math

from place_choir_folk import robe
from townsfolk import FRONT, HEAD, arm, beard, body, eyes, hair_cap, head_of, legs, sitting, crate, skull, townsperson


@townsperson("nought")
def nought(m, v):
    """Clement Nought: a long grey coat, ink to the elbows, a ruler in one hand and a pencil in the other."""
    legs(m, "clothGrey", "bootLeatherDark", leg=0.15)
    body(m, "clothGrey", 0.44, 0.28)
    m.box(0.48, 0.5, 0.32).at(0, 0.24, -0.01).paint("clothGrey")
    m.box(0.16, 0.5, 0.03).at(0, 0.66, 0.15).paint("paintWhite")
    m.box(0.08, 0.3, 0.03).at(0, 0.8, 0.17).paint("canvasRed")
    ruler = arm(m, 1, "clothGrey", "clothNavy", 0.44, 0.13, forward=40, bend=60)
    with ruler:
        m.box(0.05, 0.05, 0.6).at(0, -0.32, 0.1).paint("sunGold")
    pencil = arm(m, -1, "clothGrey", "clothNavy", 0.44, 0.13, forward=66, bend=40)
    with pencil:
        m.box(0.04, 0.24, 0.04).at(0, -0.4, 0.06).paint("mapleOrange")


@head_of("nought")
def nought_head(m, v):
    skull(m, "skinLight")
    eyes(m, height=0.08)
    hair_cap(m, "hairDark", 0.1, 0.2)
    # Round spectacles, and a second pencil that he has been looking for since Tuesday.
    for s in (-1, 1):
        m.box(0.18, 0.02, 0.03).at(s * 0.11, 0.33, FRONT + 0.02).paint("brass")
        m.box(0.18, 0.02, 0.03).at(s * 0.11, 0.17, FRONT + 0.02).paint("brass")
    m.box(0.5, 0.03, 0.03).at(0, 0.27, FRONT + 0.02).paint("brass")
    m.box(0.04, 0.04, 0.34).tilt(x=8).at(0.26, 0.32, 0.02).paint("mapleOrange")
    m.box(0.12, 0.03, 0.03).at(0, 0.1, FRONT).paint("inkRed")


@townsperson("bight")
def bight(m, v):
    """Ezra Bight, broad, with a coil over his shoulder and a knot that he is not quite pleased with."""
    legs(m, "canvasBlue", "bootLeather", leg=0.21)
    body(m, "clothNavy", 0.62, 0.38, belt="rope")
    for y in (0.72, 0.86, 1.0):
        m.box(0.64, 0.06, 0.4).at(0, y, 0).paint("paintWhite")
    for k in range(3):
        m.box(0.14, 0.86, 0.06).tilt(z=34).at(0.24 - k * 0.05, 0.46 + k * 0.04, 0.21 + k * 0.02).paint(("rope", "canvas", "rope")[k])
    for s in (-1, 1):
        hand = arm(m, s, "clothNavy", "skinDark", 0.62, 0.19, forward=52, bend=46, out=-14)
        if s > 0:
            with hand:
                m.box(0.26, 0.16, 0.16).at(-0.12, -0.38, 0.06).paint("rope")
                m.box(0.06, 0.4, 0.06).at(-0.16, -0.76, 0.06).paint("rope")


@head_of("bight")
def bight_head(m, v):
    skull(m, "skinDark")
    eyes(m, height=0.08)
    beard(m, "hairGrey", 0.16)
    m.box(HEAD + 0.06, 0.18, 0.48).at(0, 0.38, 0).paint("canvasRed")
    m.box(HEAD + 0.1, 0.08, 0.52).at(0, 0.36, 0).paint("roofDark")
    m.ball(0.08, 1).at(0, 0.54, 0).paint("paintWhite")


@townsperson("rivett")
def rivett(m, v):
    """Dorothea Rivett: a leather apron with a hundred pockets, a hammer, and one rivet held up to the light."""
    legs(m, "clothTeal", "bootLeatherDark", leg=0.18)
    body(m, "canvasRed", 0.54, 0.34, belt="bootLeatherDark")
    m.box(0.48, 0.92, 0.05).at(0, 0.26, 0.19).paint("bootLeatherLight")
    for x in (-0.14, 0.02, 0.17):
        for y in (0.42, 0.62):
            m.box(0.12, 0.13, 0.04).at(x, y, 0.23).paint("bootLeather")
            m.box(0.04, 0.05, 0.04).at(x, y + 0.12, 0.24).paint("brass")
    hammer = arm(m, 1, "canvasRed", "skinMid", 0.54, 0.17, forward=12, bend=20)
    with hammer:
        m.box(0.05, 0.42, 0.05).at(0, -0.62, 0.05).paint("woodPale")
        m.box(0.12, 0.12, 0.3).at(0, -0.68, 0.05).paint("iron")
    up = arm(m, -1, "canvasRed", "skinMid", 0.54, 0.17, forward=104, bend=40)
    with up:
        m.box(0.07, 0.1, 0.07).at(0, -0.42, 0.02).paint("choirGoldPale")


@head_of("rivett")
def rivett_head(m, v):
    skull(m, "skinMid")
    eyes(m)
    hair_cap(m, "hairGinger", 0.16, 0.2)
    m.ball(0.18, 1).at(0, 0.46, -0.16).paint("hairGinger")
    # Goggles, pushed up.
    m.box(HEAD + 0.08, 0.06, 0.5).at(0, 0.38, 0).paint("bootLeatherDark")
    for s in (-1, 1):
        m.cylinder(0.09, 0.08, 7).tilt(x=90).at(s * 0.12, 0.42, FRONT).paint("brass")
        m.cylinder(0.06, 0.1, 7).tilt(x=90).at(s * 0.12, 0.42, FRONT).paint("lampSky")
    m.box(0.2, 0.05, 0.03).at(0, 0.09, FRONT).paint("inkRed")


@townsperson("plumb")
def plumb(m, v):
    """Selwyn Plumb, as upright as a post, with a plumb line held out before him. It hangs. So does he."""
    legs(m, "bootStitch", "bootLeather", leg=0.15)
    body(m, "clothGreen", 0.42, 0.28, belt="brass")
    m.box(0.46, 0.34, 0.31).at(0, 0.38, 0).paint("clothGreen")
    for y in (0.7, 0.86, 1.02):
        m.box(0.05, 0.05, 0.03).at(0, y, 0.15).paint("brass")
    held = arm(m, -1, "clothGreen", "skinTan", 0.42, 0.13, forward=90)
    with held:
        with m.group() as line:
            m.box(0.03, 0.62, 0.03).at(0, -0.62, 0).paint("paintWhite")
            m.lathe([(0.01, 0), (0.08, 0.12), (0.06, 0.22)], 6).at(0, -0.82, 0).paint("brass")
        line.tilt(x=90).at(0, -0.3, 0)
    arm(m, 1, "clothGreen", "skinTan", 0.42, 0.13, forward=-10, bend=30)


@head_of("plumb")
def plumb_head(m, v):
    skull(m, "skinTan")
    # One eye shut, as one does to see whether a thing is straight.
    m.box(0.09, 0.11, 0.03).at(0.11, 0.2, FRONT).paint("eye")
    m.box(0.13, 0.03, 0.03).at(-0.11, 0.24, FRONT).paint("eye")
    hair_cap(m, "hairGrey", 0.12, 0.18)
    m.box(0.34, 0.05, 0.05).at(0, 0.13, FRONT + 0.02).paint("hairGrey")
    m.box(0.36, 0.42, 0.34).at(0, 0.5, -0.02).paint("clothGreen")
    m.box(HEAD + 0.18, 0.05, 0.56).at(0, 0.48, 0).paint("clothGreen")
    m.box(0.38, 0.08, 0.36).at(0, 0.54, -0.02).paint("brass")


@townsperson("weigh")
def weigh(m, v):
    """Griselda Weigh, round and soft-footed, one finger to her lips and a fish asleep on her arm."""
    robe(m, "clothPurple", "wallPink", 0.68, 0.52)
    body(m, "clothPurple", 0.58, 0.4)
    m.box(0.52, 0.7, 0.05).at(0, 0.3, 0.24).paint("paintWhite")
    m.box(0.7, 0.16, 0.46).at(0, 1.1, 0).paint("wallPink")
    hold = arm(m, 1, "clothPurple", "skinLight", 0.58, 0.17, forward=30, bend=80)
    with hold:
        m.box(0.52, 0.16, 0.2).turn(8).at(-0.16, -0.4, 0.12).paint("fishBlue")
        m.box(0.12, 0.22, 0.06).at(0.16, -0.43, 0.12).paint("fishSilver")
    hush = arm(m, -1, "clothPurple", "skinLight", 0.58, 0.17, forward=80, bend=96, out=-24)
    with hush:
        m.box(0.05, 0.16, 0.05).at(0, -0.42, 0).paint("skinLight")


@head_of("weigh")
def weigh_head(m, v):
    skull(m, "skinLight")
    eyes(m, y=0.28, height=0.11)
    hair_cap(m, "hairBlond", 0.16, 0.28)
    for s in (-1, 1):
        m.box(0.1, 0.05, 0.03).at(s * 0.17, 0.13, FRONT).paint("blush")
    m.box(0.07, 0.05, 0.03).at(0, 0.08, FRONT).paint("inkRed")
    m.box(HEAD + 0.14, 0.16, 0.54).at(0, 0.42, -0.02).paint("paintWhite")
    m.box(0.36, 0.14, 0.36).at(0, 0.56, -0.04).paint("wallPink")


@townsperson("weir")
def weir(m, v):
    """Abner Weir on a box, in the neck-ring of a suit that he never quite took off, with a mug."""
    crate(m)
    sitting(m, "canvas", "bootLeatherDark", leg=0.2)
    with m.group() as rest:
        body(m, "canvas", 0.58, 0.38, hip=0.42, belt="wetCopper")
        m.lathe([(0.38, 0), (0.3, 0.12)], 8).at(0, 0.94, 0).paint("wetCopper")
        for i in range(6):
            a = i / 6 * math.tau
            m.box(0.05, 0.06, 0.05).at(0.33 * math.cos(a), 1.0, 0.33 * math.sin(a)).paint("choirGoldPale")
        mug = arm(m, 1, "canvas", "skinMid", 0.58, 0.18, neck=1.0, forward=46, bend=50)
        with mug:
            m.cylinder(0.09, 0.18, 7).at(-0.02, -0.4, 0.12).paint("woodPale")
            m.cylinder(0.08, 0.04, 7).at(-0.02, -0.23, 0.12).paint("paintWhite")
        # So wide was the ear.
        arm(m, -1, "canvas", "skinMid", 0.58, 0.18, neck=1.0, forward=30, out=66)
    rest.at(0, 0, 0)


@head_of("weir")
def weir_head(m, v):
    skull(m, "skinMid")
    eyes(m, height=0.12)
    beard(m, "hairGrey", 0.3)
    hair_cap(m, "hairGrey", 0.08, 0.24)
    m.box(0.12, 0.07, 0.04).at(0, 0.18, FRONT + 0.02).paint("blush")


@townsperson("sotto")
def sotto(m, v):
    """Keeper Sotto, in felt from head to foot, with felt on the soles as well, and a small bell with no clapper."""
    robe(m, "blanketBlueDark", "canvas", 0.6, 0.44)
    body(m, "blanketBlueDark", 0.48, 0.3, belt="canvas")
    m.box(0.56, 0.18, 0.4).at(0, 1.1, 0).paint("blanketBlueLight")
    m.box(0.14, 0.7, 0.05).at(-0.1, 0.5, 0.18).paint("blanketBlueLight")
    bell = arm(m, 1, "blanketBlueDark", "skinDark", 0.48, 0.15, forward=60, bend=40)
    with bell:
        m.lathe([(0.1, 0), (0.08, 0.08), (0.03, 0.16)], 7).at(0, -0.48, 0.04).paint("choirGold")
    arm(m, -1, "blanketBlueDark", "skinDark", 0.48, 0.15, forward=96, bend=20)


@head_of("sotto")
def sotto_head(m, v):
    skull(m, "skinDark")
    eyes(m, y=0.26, height=0.05)
    m.box(HEAD + 0.1, 0.34, 0.52).at(0, 0.3, -0.05).paint("blanketBlueLight")
    m.box(HEAD - 0.04, 0.16, 0.04).at(0, 0.27, FRONT + 0.01).paint("skinDark")
    # Over both ears a pad as thick as a pillow, against other people.
    for s in (-1, 1):
        m.cylinder(0.15, 0.12, 8).tilt(z=90).at(s * 0.26 + 0.06, 0.24, 0).paint("canvas")
    m.box(HEAD + 0.16, 0.05, 0.1).at(0, 0.62, 0).paint("canvas")
    eyes(m, y=0.35, height=0.05)
    m.box(0.12, 0.03, 0.03).at(0, 0.1, FRONT).paint("inkRed")


@townsperson("nip")
def nip(m, v):
    """Old Nip: a crab the size of a stove, with moss on his back, a watch-chain, and a brush in one claw."""
    m.lathe([(0.4, 0.3), (0.74, 0.46), (0.8, 0.66), (0.5, 0.92), (0.2, 0.98)], 9).paint("coralRed")
    m.lathe([(0.82, 0.56), (0.82, 0.66)], 9).paint("coralOrange")
    m.box(0.8, 0.14, 0.4).at(0, 0.36, 0.5).paint("ivoryLight")
    for i, (x, z) in enumerate(((-0.3, -0.24), (0.24, -0.3), (0.36, 0.06), (-0.42, 0.1))):
        m.ball(0.14, 1).at(x, 0.76, z).paint(("fenMoss", "fenMossSun", "paintWhite", "fenMoss")[i])
    for s in (-1, 1):
        for k in range(4):
            z = -0.5 + k * 0.28
            m.box(0.5, 0.12, 0.12).tilt(z=s * 26).at(s * 0.86, 0.52, z).paint("coralOrange")
            m.box(0.1, 0.62, 0.1).tilt(z=s * 14).at(s * 1.16, 0, z).paint("coralRed")
        # Claws, folded before him like hands.
        m.box(0.2, 0.2, 0.5).turn(s * -28).at(s * 0.62, 0.42, 0.72).paint("coralOrange")
        big = 1.25 if s > 0 else 1.0
        m.box(0.36 * big, 0.3 * big, 0.36 * big).at(s * 0.44, 0.34, 1.0).paint("coralRed")
        m.box(0.12 * big, 0.12, 0.3 * big).at(s * 0.32, 0.5, 1.24).paint("ivoryLight")
        m.box(0.12 * big, 0.12, 0.3 * big).at(s * 0.54, 0.4, 1.24).paint("ivoryLight")
    # The brush, and a chain across him with nothing on the end of it.
    m.box(0.07, 0.07, 0.6).at(-0.44, 0.62, 1.24).paint("woodPale")
    m.box(0.16, 0.16, 0.3).at(-0.44, 0.5, 1.6).paint("thatch")
    for k in range(5):
        m.box(0.09, 0.06, 0.05).at(-0.26 + k * 0.13, 0.5 - 0.04 * (k % 4 != 0), 0.74).paint("choirGold")


@head_of("nip")
def nip_head(m, v):
    """Two eyes on stalks, half shut, each under a brow of its own, and a very small hat."""
    m.box(0.36, 0.1, 0.24).at(0, -0.04, 0.24).paint("coralRed")
    for s in (-1, 1):
        m.box(0.08, 0.26, 0.08).at(s * 0.15, 0, 0.28).paint("coralOrange")
        m.ball(0.12, 1).at(s * 0.15, 0.22, 0.28).paint("paintWhite")
        m.box(0.09, 0.1, 0.04).at(s * 0.15, 0.27, 0.39).paint("eye")
        m.box(0.24, 0.07, 0.2).at(s * 0.15, 0.38, 0.28).paint("coralRed")
        m.box(0.24, 0.06, 0.08).tilt(z=s * -14).at(s * 0.17, 0.46, 0.34).paint("hairGrey")
    m.lathe([(0.2, 0), (0.2, 0.04), (0.12, 0.05), (0.11, 0.2)], 8).at(0, 0.44, 0.14).paint("coatWoolDark")
    for s in (-1, 1):
        m.box(0.04, 0.03, 0.34).turn(s * 30).at(s * 0.14, 0.04, 0.54).paint("hairGrey")
