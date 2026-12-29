"""
The people of Crookgable (task 5.133), made as those in townsfolk.py are. Nobody in the town
is who they say, so most of them are a hood first; the colour under it is how to tell one
from another. The captain of the Watch is the only one who dresses as what he is.
"""

from townsfolk import FRONT, HIP, arm, beard, body, eyes, hair_cap, head_of, legs, skull, townsperson

INK, PLUM = "nightDeep", "glimCapDark"


def cloak(m, colour, lining, width=0.56, depth=0.36, foot=0.12):
    """A cloak to the ankles, open a hand's breadth at the front."""
    w, d = width / 2, depth / 2
    m.loft([
        [(-w * 1.25, foot, -d * 1.5), (w * 1.25, foot, -d * 1.5), (w * 1.25, foot, d * 1.1), (-w * 1.25, foot, d * 1.1)],
        [(-w * 1.04, HIP + 0.6, -d * 1.1), (w * 1.04, HIP + 0.6, -d * 1.1), (w * 1.04, HIP + 0.6, d * 0.9), (-w * 1.04, HIP + 0.6, d * 0.9)],
    ]).paint(colour)
    m.loft([
        [(-0.12, foot, d * 1.12), (0.12, foot, d * 1.12), (0.12, foot, d * 1.0), (-0.12, foot, d * 1.0)],
        [(-0.05, HIP + 0.5, d * 1.0), (0.05, HIP + 0.5, d * 1.0), (0.05, HIP + 0.5, d * 0.8), (-0.05, HIP + 0.5, d * 0.8)],
    ]).paint(lining)
    m.box(width + 0.12, 0.12, depth + 0.1).at(0, HIP + 0.5, 0).paint(colour)
    m.box(0.12, 0.09, 0.05).at(0, HIP + 0.5, d + 0.06).paint("brass")


def hood(m, colour, lining, deep=0.1):
    """A hood round a head, drawn as far forward as its owner is careful."""
    m.box(0.56, 0.16, 0.54).at(0, 0.42, -0.02).paint(colour)
    m.box(0.56, 0.5, 0.14).at(0, -0.04, -0.24).paint(colour)
    for x in (-0.26, 0.26):
        m.box(0.08, 0.5, 0.48 + deep).at(x, -0.04, deep / 2 - 0.02).paint(colour)
    m.box(0.56, 0.1, 0.12 + deep).at(0, 0.42, FRONT + deep / 2).paint(lining)
    m.pyramid(0.46, 0.2, 0.44).at(0, 0.56, -0.08).paint(colour)


@townsperson("whist")
def whist(m, v):
    """Whist, who knows somebody: a plum cloak from neck to floor, and one hand out of it, for listening."""
    legs(m, INK, "wreckTar")
    body(m, INK, width=0.5, depth=0.3)
    cloak(m, PLUM, "oddRose")
    arm(m, 1, PLUM, "skinTan", forward=34, bend=100, out=-8)
    arm(m, -1, PLUM, "skinTan", forward=14, bend=30)


@head_of("whist")
def whist_head(m, v):
    skull(m, "skinTan")
    eyes(m)
    hood(m, PLUM, "oddRose", 0.14)
    m.box(0.36, 0.14, 0.05).at(0, 0.02, FRONT + 0.01).paint("oddRose")


@townsperson("rudge")
def rudge(m, v):
    """Captain Cassian Rudge of the Watch: blue and buttoned to the chin, with a ledger, a lantern and a sash."""
    legs(m, "clothNavy", "wreckTar", leg=0.21)
    body(m, "clothNavy", width=0.58, depth=0.34, belt="bootLeather")
    m.box(0.62, 0.3, 0.38).at(0, HIP - 0.2, 0).paint("clothNavy")
    for y in (0.16, 0.3, 0.44):
        m.box(0.07, 0.07, 0.03).at(0, HIP + y, 0.18).paint("brass")
    with m.group() as sash:
        m.box(0.12, 0.78, 0.38).at(0, -0.39, 0).paint("ivoryShade")
    sash.tilt(z=36).at(0, HIP + 0.32, 0)
    for x in (-0.3, 0.3):
        m.box(0.18, 0.07, 0.3).at(x, HIP + 0.56, 0).paint("brass")
    hand = arm(m, 1, "clothNavy", "skinLight", width=0.58, thick=0.17, forward=30, bend=70)
    with hand, m.group() as book:
        m.box(0.34, 0.07, 0.44).paint("inkRed")
        m.box(0.3, 0.05, 0.4).at(0.02, 0.05, 0).paint("ivoryLight")
    book.at(0, -0.36, 0.1).tilt(x=70)
    hand = arm(m, -1, "clothNavy", "skinLight", width=0.58, thick=0.17, forward=26, bend=46)
    with hand, m.group() as light:
        m.box(0.2, 0.24, 0.2).at(0, -0.3, 0).paint("lampPaper").use("lamp")
        m.box(0.24, 0.05, 0.24).at(0, -0.34, 0).paint("iron")
        m.pyramid(0.26, 0.1, 0.26).at(0, -0.06, 0).paint("iron")
    light.at(0, -0.3, 0).tilt(x=72)


@head_of("rudge")
def rudge_head(m, v):
    skull(m, "skinLight")
    eyes(m)
    m.box(0.1, 0.12, 0.08).at(0, 0.14, FRONT + 0.03).paint("blush")
    m.box(0.36, 0.07, 0.05).at(0, 0.11, FRONT + 0.02).paint("hairGinger")
    for x in (-0.24, 0.24):
        m.box(0.06, 0.3, 0.16).at(x, 0.08, 0.02).paint("hairGinger")
    m.box(0.5, 0.2, 0.48).at(0, 0.42, -0.02).paint("clothNavy")
    m.box(0.56, 0.12, 0.54).at(0, 0.6, -0.02).paint("clothNavy")
    m.box(0.46, 0.04, 0.2).at(0, 0.42, FRONT + 0.08).paint("eye")
    m.box(0.14, 0.14, 0.03).at(0, 0.48, FRONT + 0.03).paint("brass")


@townsperson("shade")
def shade(m, v):
    """Lavinia Shade, who keeps the quiet: tall, grey, straight as a rule, with nine keys at her belt."""
    m.lathe([(0.34, 0.02), (0.27, 0.4), (0.24, HIP + 0.1)], 8).paint("giantHairDark")
    body(m, "giantHairDark", width=0.46, depth=0.28, belt="stormSlateLight")
    m.box(0.3, 0.14, 0.32).at(0, HIP + 0.5, 0).paint("ivoryLight")
    m.box(0.09, 0.09, 0.03).at(0, HIP + 0.44, 0.16).paint("paneViolet")
    for i in range(5):
        m.box(0.04, 0.14 + 0.03 * (i % 2), 0.03).at(0.06 + i * 0.045, HIP - 0.16, 0.18).paint("brass" if i % 2 else "iron")
    arm(m, 1, "giantHairDark", "skinDark", width=0.46, thick=0.13, forward=26, bend=88, out=-12)
    arm(m, -1, "giantHairDark", "skinDark", width=0.46, thick=0.13, forward=26, bend=88, out=12)


@head_of("shade")
def shade_head(m, v):
    skull(m, "skinDark")
    eyes(m)
    hair_cap(m, "hairGrey", back=0.34)
    m.ball(0.15).at(0, 0.5, -0.14).paint("hairGrey")
    m.box(0.36, 0.04, 0.04).at(0, 0.505, -0.04).turn(24).paint("brass")
    for x in (-0.11, 0.11):
        m.box(0.13, 0.03, 0.03).at(x, 0.33, FRONT + 0.01).paint("hairGrey")


@townsperson("madder")
def madder(m, v):
    """Isaura Madder, dyer: rolled sleeves, an apron with every colour on it, arms purple to the elbow."""
    legs(m, "bogWood", "wreckTar", leg=0.2)
    m.lathe([(0.36, 0.22), (0.3, HIP + 0.1)], 8).paint("foundryBrickDark")
    body(m, "ivoryShade", width=0.56, depth=0.34, belt="bootLeather")
    m.box(0.46, 0.86, 0.05).at(0, 0.3, 0.2).paint("stormPlankPale")
    for x, y, size, colour in ((-0.1, 0.42, 0.14, "clothPurple"), (0.1, 0.62, 0.12, "inkRed"), (0.04, 0.36, 0.1, "clothNavy"), (-0.08, 0.86, 0.1, "paneRose")):
        m.box(size, size, 0.03).at(x, y, 0.22).paint(colour)
    arm(m, 1, "ivoryShade", "clothPurple", width=0.56, thick=0.16, forward=36, bend=40)
    hand = arm(m, -1, "ivoryShade", "clothPurple", width=0.56, thick=0.16, forward=44, bend=30)
    with hand, m.group() as pole:
        m.box(0.06, 1.5, 0.06).at(0, -0.8, 0).paint("plank")
        m.box(0.09, 0.4, 0.09).at(0, -0.8, 0).paint("clothPurple")
    pole.at(0, -0.3, 0).tilt(x=74)


@head_of("madder")
def madder_head(m, v):
    skull(m, "skinMid")
    eyes(m)
    hair_cap(m, "hairDark", back=0.24)
    m.box(0.52, 0.13, 0.5).at(0, 0.4, -0.02).paint("inkRed")
    m.box(0.2, 0.16, 0.12).at(0.12, 0.44, -0.28).paint("inkRed")
    m.box(0.09, 0.06, 0.02).at(-0.14, 0.13, FRONT + 0.005).paint("clothPurple")


@townsperson("nettle")
def nettle(m, v):
    """Aunt Nettle, who buys fish: small, wide, in three shawls, with scales in one hand and no opinion."""
    m.lathe([(0.42, 0.02), (0.4, 0.4), (0.3, HIP + 0.1)], 9).paint("steamDark")
    body(m, "shoreLeafDark", width=0.58, depth=0.38, height=0.5)
    for y, wide, colour in ((0.12, 0.72, "steamGreen"), (0.26, 0.68, "clothMustard"), (0.4, 0.6, "shoreLeafDark")):
        m.box(wide, 0.17, 0.48).at(0, HIP + y, 0).paint(colour)
    arm(m, 1, "shoreLeafDark", "skinLight", width=0.6, neck=HIP + 0.52, forward=22, bend=70)
    hand = arm(m, -1, "shoreLeafDark", "skinLight", width=0.6, neck=HIP + 0.52, forward=40, bend=60)
    with hand, m.group() as scales:
        m.box(0.03, 0.14, 0.03).at(0, -0.14, 0).paint("brass")
        m.box(0.5, 0.03, 0.03).at(0, -0.16, 0).paint("brass")
        for x, y in ((-0.23, -0.4), (0.23, -0.34)):
            m.box(0.02, 0.2, 0.02).at(x, y + 0.02, 0).paint("rope")
            m.cylinder(0.1, 0.04, 7).at(x, y, 0).paint("brass")
    scales.at(0, -0.3, 0).tilt(x=100)


@head_of("nettle")
def nettle_head(m, v):
    skull(m, "skinLight")
    eyes(m, y=0.25, height=0.07)
    hair_cap(m, "hairGrey", back=0.2)
    m.box(0.54, 0.12, 0.52).at(0, 0.42, -0.02).paint("clothMustard")
    m.box(0.54, 0.5, 0.1).at(0, -0.04, -0.24).paint("clothMustard")
    for x in (-0.25, 0.25):
        m.box(0.06, 0.4, 0.36).at(x, 0.02, -0.06).paint("clothMustard")
    for x in (-0.12, 0.12):
        m.box(0.14, 0.03, 0.02).at(x, 0.3, FRONT + 0.03).paint("iron")
        m.box(0.14, 0.03, 0.02).at(x, 0.17, FRONT + 0.03).paint("iron")


@townsperson("slatter")
def slatter(m, v):
    """Corvin Slatter, who mends roofs by night: thin, soot to the knees, a ladder's worth of rope about him."""
    legs(m, "wreckTar", "bootLeather", leg=0.17)
    body(m, "stormSlate", width=0.46, depth=0.28, belt="rope")
    with m.group() as coil:
        m.box(0.12, 0.8, 0.36).at(0, -0.4, 0).paint("rope")
    coil.tilt(z=-34).at(0, HIP + 0.34, 0)
    for x in (-0.18, 0.16):
        m.box(0.1, 0.2, 0.08).at(x, HIP - 0.12, 0.17).paint("bootLeather")
    m.box(0.3, 0.1, 0.05).at(0, HIP + 0.48, 0.16).paint("roof")
    arm(m, 1, "stormSlate", "skinMid", width=0.46, thick=0.13, forward=12, bend=24)
    hand = arm(m, -1, "stormSlate", "skinMid", width=0.46, thick=0.13, forward=34, bend=64)
    with hand, m.group() as hammer:
        m.box(0.05, 0.42, 0.05).at(0, -0.1, 0).paint("plank")
        m.box(0.26, 0.09, 0.09).at(0.03, 0.28, 0).paint("iron")
    hammer.at(0, -0.3, 0.02).tilt(x=60)


@head_of("slatter")
def slatter_head(m, v):
    skull(m, "skinMid")
    eyes(m)
    hair_cap(m, "hairDark", back=0.16)
    m.lathe([(0.3, 0.4), (0.28, 0.48), (0.1, 0.56), (0.0, 0.58)], 8).paint("wreckTar")
    m.box(0.3, 0.04, 0.16).at(0, 0.4, FRONT + 0.08).paint("wreckTar")
    m.box(0.16, 0.07, 0.02).at(0.12, 0.1, FRONT + 0.005).paint("stormSlateDeep")


@townsperson("cresset")
def cresset(m, v):
    """Jem Cresset, who lights the lamps and is ten: a coat made for somebody else, and the long pole."""
    hip = 0.42
    legs(m, "foundryBrickDark", "wreckTar", hip=hip, leg=0.15)
    body(m, "clothMustard", width=0.4, depth=0.26, hip=hip, height=0.42)
    m.box(0.46, 0.34, 0.32).at(0, hip - 0.16, 0).paint("clothMustard")
    m.box(0.46, 0.1, 0.3).at(0, hip + 0.34, 0).paint("clothPurple")
    m.box(0.12, 0.24, 0.05).at(0.12, hip + 0.12, 0.15).paint("clothPurple")
    arm(m, 1, "clothMustard", "skinTan", width=0.4, thick=0.13, neck=hip + 0.42, forward=8, bend=20, upper=0.22, lower=0.2)
    arm(m, -1, "clothMustard", "skinTan", width=0.4, thick=0.13, neck=hip + 0.42, forward=36, bend=54, upper=0.22, lower=0.2)
    m.box(0.05, 2.1, 0.05).at(-0.3, 0, 0.3).paint("plank")
    m.box(0.16, 0.05, 0.05).at(-0.24, 2.04, 0.3).paint("iron")
    m.pyramid(0.1, 0.2, 0.1).at(-0.3, 2.1, 0.3).paint("lampYellow").use("flame")


@head_of("cresset")
def cresset_head(m, v):
    m.box(0.42, 0.42, 0.4).at(0, 0.02, 0).paint("skinTan")
    eyes(m, y=0.24)
    m.box(0.46, 0.14, 0.44).at(0, 0.38, 0).paint("hairBrown")
    m.box(0.46, 0.2, 0.08).at(0, 0.24, -0.19).paint("hairBrown")
    m.box(0.5, 0.12, 0.46).at(0.02, 0.46, -0.02).paint("inkRed")
    m.box(0.34, 0.04, 0.16).at(0.02, 0.45, FRONT + 0.08).paint("inkRed")


@townsperson("fallow")
def fallow(m, v):
    """Grub Fallow, who sells bait without labels: broad and damp, with a lid on a string."""
    legs(m, "thatchWet", "bogWood", leg=0.22)
    body(m, "weedDark", width=0.64, depth=0.42, belt="rope")
    m.box(0.5, 0.72, 0.05).at(0, 0.38, 0.23).paint("bootLeatherDark")
    for x in (-0.16, 0, 0.16):
        m.cylinder(0.06, 0.14, 6).at(x, 0.72, 0.28).paint("glassGreen")
    arm(m, 1, "weedDark", "skinLight", width=0.64, thick=0.18, forward=30, bend=70)
    hand = arm(m, -1, "weedDark", "skinLight", width=0.64, thick=0.18, forward=34, bend=66)
    with hand, m.group() as jar:
        m.cylinder(0.12, 0.24, 7).paint("glassPale")
        m.cylinder(0.1, 0.12, 7).at(0, 0.02, 0).paint("oddRose")
        m.cylinder(0.13, 0.05, 7).at(0, 0.24, 0).paint("brass")
    jar.at(0, -0.36, 0.1).tilt(x=88)


@head_of("fallow")
def fallow_head(m, v):
    skull(m, "skinLight")
    eyes(m, apart=0.13)
    beard(m, "hairBrown", 0.12)
    m.box(0.54, 0.14, 0.52).at(0, 0.4, -0.01).paint("weedDark")
    m.box(0.54, 0.44, 0.1).at(0, 0.0, -0.24).paint("weedDark")
    m.box(0.2, 0.18, 0.2).at(0, 0.52, -0.1).paint("weedDark")


@townsperson("veil")
def veil(m, v):
    """Seraphine Veil, who dresses other people: long, narrow, ink and rose, a tape round her neck."""
    m.lathe([(0.42, 0.02), (0.24, 0.42), (0.21, HIP + 0.1)], 9).paint(INK)
    m.lathe([(0.43, 0.04), (0.38, 0.14)], 9).paint("oddRose")
    body(m, INK, width=0.44, depth=0.27, belt="oddRose")
    for x in (-0.12, 0.12):
        m.box(0.06, 0.44, 0.03).at(x, HIP + 0.12, 0.15).paint("lampYellow")
    m.box(0.36, 0.14, 0.34).at(0, HIP + 0.5, 0).paint("clothPurple")
    arm(m, 1, "clothPurple", "skinTan", width=0.44, thick=0.12, forward=16, bend=96, out=10)
    arm(m, -1, "clothPurple", "skinTan", width=0.44, thick=0.12, forward=8, bend=16, out=10)


@head_of("veil")
def veil_head(m, v):
    skull(m, "skinTan")
    eyes(m)
    hair_cap(m, "hairDark", back=0.42)
    m.box(0.44, 0.17, 0.04).at(0, 0.02, FRONT + 0.02).paint("oddRose")
    m.lathe([(0.5, 0.42), (0.5, 0.46), (0.26, 0.48), (0.22, 0.66), (0.0, 0.68)], 10).paint(INK)
    m.lathe([(0.27, 0.48), (0.26, 0.55)], 10).paint("oddRose")
    m.box(0.05, 0.36, 0.14).at(-0.26, 0.5, -0.06).tilt(z=20).paint("paneViolet")


@townsperson("loose")
def loose(m, v):
    """Barnaby Loose, with things from somewhere: a coat that is all pockets, held open on one side."""
    legs(m, "clothGrey", "bootLeather")
    body(m, "ivoryShade", width=0.5, depth=0.3, belt="bootLeather")
    m.box(0.56, 0.86, 0.12).at(0, 0.36, -0.14).paint("foundryBrick")
    for x in (-0.25, 0.25):
        m.box(0.14, 0.86, 0.36).at(x, 0.36, 0).paint("foundryBrick")
    with m.group() as flap:
        m.box(0.42, 0.84, 0.05).at(0.21, 0, 0).paint("foundryBrick")
        m.box(0.38, 0.8, 0.03).at(0.21, 0.02, 0.035).paint("clothPurple")
        for i, colour in enumerate(("brass", "glassPale", "brass", "paneRose", "iron", "brass")):
            m.box(0.08, 0.1, 0.04).at(0.1 + 0.2 * (i % 2), 0.12 + 0.24 * (i // 2), 0.06).paint(colour)
    flap.at(0.28, 0.36, 0.14).turn(-14)
    arm(m, 1, "foundryBrick", "skinDark", forward=30, bend=20, out=34)
    arm(m, -1, "foundryBrick", "skinDark", forward=20, bend=94, out=-6)


@head_of("loose")
def loose_head(m, v):
    skull(m, "skinDark")
    eyes(m)
    hair_cap(m, "hairDark", back=0.2)
    m.box(0.3, 0.05, 0.04).at(0, 0.1, FRONT + 0.01).paint("ivoryLight")
    m.box(0.5, 0.05, 0.48).at(0, 0.43, 0).paint("foundryBrickDark")
    m.box(0.4, 0.24, 0.38).at(0.03, 0.47, -0.02).tilt(z=-6).paint("foundryBrickDark")
    m.box(0.42, 0.06, 0.4).at(0.03, 0.48, -0.02).tilt(z=-6).paint("clothMustard")
