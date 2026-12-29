"""
The people of Owlight (task 5.133), made as those in townsfolk.py are. All of them are dressed for
bed, and have been for four hundred years, but for one, who is not from here and has put on her best.
"""

import math

from townsfolk import FRONT, HIP, arm, beard, body, eyes, hair_cap, head_of, legs, skull, townsperson

WHITE, SHADE = "pillowWhite", "pillowShade"


def nightshirt(m, colour, trim, foot=0.24, wide=0.36):
    m.lathe([(wide, foot), (wide * 0.92, foot + 0.05), (wide * 0.76, HIP + 0.1)], 9).paint(colour)
    m.lathe([(wide * 1.03, foot), (wide * 1.0, foot + 0.09)], 9).paint(trim)


def cap_on(m, colour, band, side=1):
    """A nightcap, over to one side, with its ball."""
    m.box(0.56, 0.12, 0.54).at(0, 0.4, -0.02).paint(band)
    m.box(0.5, 0.16, 0.48).at(0, 0.5, -0.03).paint(colour)
    m.box(0.36, 0.15, 0.34).at(side * 0.08, 0.64, -0.05).tilt(z=-side * 16).paint(colour)
    m.box(0.22, 0.24, 0.2).at(side * 0.26, 0.58, -0.05).tilt(z=-side * 60).paint(colour)
    m.ball(0.09).at(side * 0.4, 0.44, -0.04).paint(WHITE)


@townsperson("nodd")
def nodd(m, v):
    """Lettice Nodd, who minds the landing: a striped nightgown, a shawl, and a candle in a saucer."""
    legs(m, "skinLight", "oddRose", leg=0.16)
    nightshirt(m, WHITE, "blanketBlue")
    body(m, WHITE, width=0.52, depth=0.32)
    m.box(0.62, 0.26, 0.42).at(0, HIP + 0.36, 0).paint("oddRose")
    m.pyramid(0.4, 0.28, 0.1).tilt(x=180).at(0, HIP + 0.38, 0.2).paint("oddRose")
    arm(m, 1, WHITE, "skinLight", width=0.54, forward=18, bend=30)
    hand = arm(m, -1, WHITE, "skinLight", width=0.54, forward=40, bend=56)
    with hand, m.group() as candle:
        m.cylinder(0.15, 0.04, 8).paint("brass")
        m.cylinder(0.045, 0.2, 6).at(0, 0.03, 0).paint("ivoryLight")
        m.cone(0.05, 0.13, 5).at(0, 0.23, 0).paint("emberGold").use("lamp")
    candle.at(0, -0.34, 0.06).tilt(x=96)


@head_of("nodd")
def nodd_head(m, v):
    skull(m, "skinLight")
    eyes(m)
    hair_cap(m, "hairGrey", back=0.3)
    cap_on(m, WHITE, "blanketBlue")
    for x in (-0.13, 0.13):
        m.box(0.09, 0.05, 0.03).at(x, 0.12, FRONT + 0.01).paint("blush")


@townsperson("eiderdown")
def eiderdown(m, v):
    """Mungo Eiderdown: round, in three waistcoats made of quilt, with a tape about his neck and a pillow under his arm."""
    legs(m, "clothNavy", "bootLeatherDark", leg=0.2)
    body(m, "blanketBlue", width=0.66, depth=0.46)
    m.lathe([(0.3, HIP - 0.12), (0.42, HIP + 0.08), (0.36, HIP + 0.36)], 9).paint("blanketBlue")
    for i in range(4):
        m.box(0.14, 0.14, 0.04).at((-0.13, 0.13)[i % 2], HIP + 0.02 + 0.2 * (i // 2), 0.4 - 0.05 * (i // 2)).turn(0).tilt(z=45).paint(("crownGoldPale", "oddRose")[(i + i // 2) % 2])
    m.box(0.07, 0.5, 0.04).at(-0.2, HIP + 0.1, 0.27).paint("lampYellow")
    m.box(0.07, 0.4, 0.04).at(0.2, HIP + 0.2, 0.27).paint("lampYellow")
    arm(m, 1, "pillowWhite", "skinTan", width=0.66, thick=0.17, forward=30, bend=40)
    hand = arm(m, -1, "pillowWhite", "skinTan", width=0.66, thick=0.17, forward=24, bend=70)
    with hand, m.group() as pillow:
        m.box(0.5, 0.2, 0.36).bevel(0.05).paint(WHITE)
    pillow.at(0.1, -0.3, 0.04).tilt(x=70)


@head_of("eiderdown")
def eiderdown_head(m, v):
    skull(m, "skinTan")
    eyes(m)
    hair_cap(m, "hairGinger", back=0.2)
    m.box(0.34, 0.08, 0.06).at(0, 0.1, FRONT + 0.02).paint("hairGinger")
    # A sleeping mask, pushed up, since one never knows.
    m.box(0.52, 0.04, 0.5).at(0, 0.36, 0).paint("nightDeep")
    m.box(0.4, 0.13, 0.05).at(0, 0.33, FRONT + 0.03).paint("nightViolet")


@townsperson("amabel")
def amabel(m, v):
    """Amabel Wick, who sits with the sun: a gold gown gone pale on one side, and dark glasses, for work."""
    legs(m, "skinDark", "crownGoldDark", leg=0.16)
    nightshirt(m, "crownGoldPale", "emberMid", 0.14, 0.38)
    body(m, "crownGoldPale", width=0.5, depth=0.3, belt="tentOrangeDark")
    m.box(0.54, 0.12, 0.36).at(0, HIP + 0.5, 0).paint("emberMid")
    hand = arm(m, 1, "crownGoldPale", "skinDark", width=0.5, thick=0.14, forward=40, bend=70)
    with hand, m.group() as book:
        m.box(0.3, 0.05, 0.36).paint("inkRed")
        m.box(0.26, 0.04, 0.32).at(0, 0.04, 0).paint("ivoryLight")
    book.at(0, -0.34, 0.06).tilt(x=74)
    arm(m, -1, "crownGoldPale", "skinDark", width=0.5, thick=0.14, forward=12, bend=20)


@head_of("amabel")
def amabel_head(m, v):
    skull(m, "skinDark")
    eyes(m)
    hair_cap(m, "hairDark", back=0.4)
    m.ball(0.17).at(0, 0.58, -0.08).paint("hairDark")
    m.box(0.4, 0.06, 0.4).at(0, 0.47, -0.05).paint("emberGold")
    for x in (-0.12, 0.12):
        m.box(0.17, 0.12, 0.04).at(x, 0.36, FRONT + 0.02).paint("eye")


@townsperson("hoole")
def hoole(m, v):
    """Josiah Hoole, who counts the owls: a long brown coat with feathers on it, a slate, and a small owl that thinks him a post."""
    legs(m, "bogWood", "wreckTar", leg=0.18)
    m.lathe([(0.34, 0.2), (0.28, HIP + 0.1)], 8).paint("boxWoodDark")
    body(m, "boxWoodDark", width=0.52, depth=0.32, belt="bogWood")
    for i in range(5):
        m.box(0.12, 0.16, 0.04).at((i - 2) * 0.12, HIP + 0.32 - 0.05 * (i % 2), 0.19).paint(("boxWoodLight", "boxWood")[i % 2])
    m.box(0.6, 0.12, 0.38).at(0, HIP + 0.5, 0).paint("boxWood")
    # Upon his shoulder.
    m.lathe([(0.09, 0), (0.12, 0.12), (0.1, 0.26), (0.0, 0.32)], 7).at(-0.33, HIP + 0.6, 0.02).paint("ivoryShade")
    for x in (-0.375, -0.285):
        m.box(0.05, 0.05, 0.03).at(x, HIP + 0.8, 0.12).paint("lampYellow")
    hand = arm(m, 1, "boxWoodDark", "skinMid", width=0.52, forward=34, bend=64)
    with hand, m.group() as slate:
        m.box(0.34, 0.04, 0.44).paint("boxWoodLight")
        m.box(0.28, 0.04, 0.38).at(0, 0.02, 0).paint("stormSlateDeep")
    slate.at(0, -0.34, 0.08).tilt(x=74)
    arm(m, -1, "boxWoodDark", "skinMid", width=0.52, forward=16, bend=40)


@head_of("hoole")
def hoole_head(m, v):
    skull(m, "skinMid")
    eyes(m)
    beard(m, "hairGrey")
    m.box(0.54, 0.1, 0.52).at(0, 0.42, -0.02).paint("bogWood")
    m.lathe([(0.27, 0.5), (0.24, 0.66), (0.0, 0.72)], 8).paint("boxWoodDark")
    for x in (-0.2, 0.2):
        m.pyramid(0.12, 0.2, 0.1).at(x, 0.62, 0).tilt(z=-14 if x > 0 else 14).paint("boxWood")
    for x in (-0.11, 0.11):
        m.box(0.15, 0.05, 0.05).at(x, 0.36, FRONT + 0.01).tilt(z=14 if x > 0 else -14).paint("hairGrey")


@townsperson("mim")
def mim(m, v):
    """Mim, seven and not tired: a nightshirt with stars on it, one slipper, and a bear held by the ear."""
    legs(m, "skinTan", "oddRose", leg=0.15)
    nightshirt(m, "blanketBlueLight", WHITE, 0.3, 0.32)
    body(m, "blanketBlueLight", width=0.44, depth=0.28)
    for x, y in ((-0.1, 0.52), (0.12, 0.66), (0.0, 0.4), (-0.08, 0.92), (0.1, 1.06)):
        m.box(0.08, 0.08, 0.03).at(x, y, 0.2 if y > 0.8 else 0.3).tilt(z=45).paint("lampYellow")
    arm(m, 1, "blanketBlueLight", "skinTan", width=0.44, thick=0.13, forward=6, bend=10)
    hand = arm(m, -1, "blanketBlueLight", "skinTan", width=0.44, thick=0.13, forward=8, bend=8)
    with hand, m.group() as bear:
        m.box(0.2, 0.2, 0.14).at(0, -0.62, 0).paint("boxWoodLight")
        m.box(0.17, 0.15, 0.14).at(0, -0.44, 0).paint("boxWoodLight")
        for x in (-0.08, 0.08):
            m.box(0.06, 0.07, 0.05).at(x, -0.31, 0).paint("boxWood")
            m.box(0.07, 0.14, 0.07).at(x, -0.72, 0).paint("boxWood")
    bear.at(0, -0.12, 0)


@head_of("mim")
def mim_head(m, v):
    skull(m, "skinTan")
    eyes(m)
    hair_cap(m, "hairBrown", back=0.26)
    for x in (-0.26, 0.24):
        m.box(0.14, 0.12, 0.14).at(x, 0.4, -0.12).turn(30).paint("hairBrown")
    m.box(0.12, 0.05, 0.03).at(0, 0.07, FRONT + 0.01).paint("coralDark")


@townsperson("the-night")
def the_night(m, v):
    """The Night: tall, with a gown that has no end at the back and small stars in it, and her hands folded, since she does not know where to put them."""
    m.lathe([(0.66, 0), (0.5, 0.22), (0.34, 0.8), (0.25, HIP + 0.3)], 10).paint("nightDeep")
    m.loft([[(-0.6, 0, -0.3), (0.6, 0, -0.3), (0.6, 0.05, -0.3), (-0.6, 0.05, -0.3)], [(-0.34, 0, -1.5), (0.3, 0, -1.5), (0.3, 0.03, -1.5), (-0.34, 0.03, -1.5)]]).paint("nightIceDark")
    body(m, "nightDeep", width=0.46, depth=0.28)
    for i in range(14):
        a, y = i * 0.137, 0.1 + 0.075 * i
        r = 0.62 - 0.3 * min(1, y / 0.8) + 0.03
        m.box(0.06, 0.06, 0.03).turn(math.degrees(a * math.tau)).at(r * math.sin(a * math.tau), y, r * math.cos(a * math.tau)).paint(("moonWhite", "lampSky")[i % 2]).use("glow")
    m.box(0.56, 0.14, 0.4).at(0, HIP + 0.48, 0).paint("nightIce")
    arm(m, 1, "nightDeep", "finEdge", width=0.46, thick=0.13, forward=26, bend=88, out=-14)
    arm(m, -1, "nightDeep", "finEdge", width=0.46, thick=0.13, forward=26, bend=88, out=14)


@head_of("the-night")
def the_night_head(m, v):
    skull(m, "finEdge")
    eyes(m)
    hair_cap(m, "deepInk", back=0.5)
    for x in (-0.26, 0.26):
        m.box(0.12, 0.6, 0.2).at(x, -0.2, -0.08).paint("deepInk")
    m.box(0.5, 0.7, 0.14).at(0, -0.3, -0.26).paint("deepInk")
    # A thin moon, worn like a comb.
    for i in range(5):
        a = math.radians(-60 + i * 30)
        m.box(0.12, 0.05, 0.05).tilt(z=math.degrees(a) * -1).at(0.24 * math.sin(a), 0.46 + 0.22 * math.cos(a), 0.02).paint("moonWhite").use("glow")
    for x in (-0.13, 0.13):
        m.box(0.08, 0.04, 0.03).at(x, 0.13, FRONT + 0.01).paint("coralLavender")
