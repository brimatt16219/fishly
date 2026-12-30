"""
The people of Rosewater (task 5.137), made as those in townsfolk.py are: well dressed, in the
faded colours of their houses, and never in a hurry.
"""

import math

from townsfolk import FRONT, HIP, arm, beard, body, eyes, hair_cap, head_of, legs, skull, townsperson

WHITE = "pillowWhite"


def rose(m, x, y, z, size=0.08, colour="coralPink"):
    m.lathe([(size * 0.6, 0), (size, size * 0.6), (size * 0.5, size * 1.2)], 6).at(x, y, z).paint(colour)
    m.box(size * 0.6, size * 0.4, size * 0.6).at(x, y + size, z).paint("blossomLight")


def skirt(m, colour, hem, foot=0.12, wide=0.38):
    m.lathe([(wide, foot), (wide * 0.9, foot + 0.12), (0.26, HIP + 0.08)], 10).paint(colour)
    m.lathe([(wide * 1.03, foot), (wide * 0.99, foot + 0.08)], 10).paint(hem)


def boater(m, band, brim=0.36):
    m.cylinder(brim, 0.05, 12).at(0, 0.42, -0.02).paint("thatch")
    m.cylinder(0.25, 0.16, 12).at(0, 0.46, -0.02).paint("sunGold")
    m.cylinder(0.26, 0.07, 12).at(0, 0.47, -0.02).paint(band)


@townsperson("jessamy")
def jessamy(m, v):
    """Jessamy Wake, who has the boats: a striped jersey, a red sash, a boater, and an oar taller than anybody."""
    legs(m, "clothNavy", "bootLeatherDark", leg=0.17)
    body(m, WHITE, width=0.52, depth=0.3)
    for i in range(4):
        m.box(0.54, 0.06, 0.32).at(0, HIP + 0.1 + i * 0.125, 0).paint("canvasBlue")
    m.box(0.56, 0.12, 0.34).at(0, HIP - 0.02, 0).paint("feltRed")
    m.box(0.1, 0.3, 0.05).at(-0.2, HIP - 0.26, 0.17).tilt(z=6).paint("feltRed")
    arm(m, -1, WHITE, "skinTan", width=0.54, forward=14, bend=30)
    hand = arm(m, 1, WHITE, "skinTan", width=0.54, forward=36, bend=44)
    with hand, m.group() as oar:
        m.cylinder(0.035, 2.3, 6).at(0, -0.6, 0).paint("woodPale")
        m.box(0.2, 0.55, 0.04).at(0, -0.8, 0).paint("canvasBlue")
        m.box(0.2, 0.08, 0.05).at(0, -0.37, 0).paint(WHITE)
    oar.at(0, -0.34, 0.03).tilt(x=80)


@head_of("jessamy")
def jessamy_head(m, v):
    skull(m, "skinTan")
    eyes(m)
    hair_cap(m, "hairDark", back=0.34)
    boater(m, "feltRed")
    m.box(0.06, 0.22, 0.03).at(0.2, 0.32, -0.24).tilt(x=16).paint("feltRed")
    m.box(0.14, 0.04, 0.03).at(0, 0.09, FRONT + 0.01).paint("blush")


@townsperson("ambrosine")
def ambrosine(m, v):
    """Ambrosine Vesper, who keeps the Evenglass: a long coat the colour of dusk, a ring of keys and a lit taper."""
    legs(m, "slateViolet", "bootLeatherDark", leg=0.16)
    skirt(m, "slateViolet", "crownGoldLight", 0.16, 0.36)
    body(m, "slateViolet", width=0.5, depth=0.3, belt="crownGoldDark")
    for y in (0.12, 0.26, 0.4):
        m.box(0.06, 0.06, 0.04).at(0, HIP + y, 0.16).paint("crownGoldLight")
    m.box(0.58, 0.14, 0.38).at(0, HIP + 0.5, 0).paint("oddRose")
    for i in range(3):
        m.box(0.04, 0.18, 0.03).at(-0.2 + i * 0.05, HIP - 0.18, 0.2).paint("crownGold")
    arm(m, -1, "slateViolet", "skinDark", width=0.5, forward=10, bend=24)
    hand = arm(m, 1, "slateViolet", "skinDark", width=0.5, forward=40, bend=64)
    with hand, m.group() as taper:
        m.cylinder(0.025, 0.75, 6).at(0, -0.2, 0).paint("brass")
        m.box(0.09, 0.06, 0.09).at(0, 0.55, 0).paint("crownGold")
        m.cone(0.06, 0.17, 6).at(0, 0.61, 0).paint("lampRose").use("lamp")
    taper.at(0, -0.34, 0.04).tilt(x=100)


@head_of("ambrosine")
def ambrosine_head(m, v):
    skull(m, "skinDark")
    eyes(m)
    hair_cap(m, "hairGrey", back=0.4)
    # Put up high, with a comb of rose glass in it.
    m.ball(0.2).at(0, 0.5, -0.14).paint("hairGrey")
    m.box(0.3, 0.1, 0.05).at(0, 0.6, 0.0).tilt(x=-20).paint("paneRose").use("glow")
    for x in (-0.27, 0.27):
        m.box(0.03, 0.1, 0.04).at(x, 0.08, 0.02).paint("crownGoldLight")


@townsperson("corisande")
def corisande(m, v):
    """Corisande Blow, who blows glass: a leather apron, sleeves rolled up, and a pipe with something rose at its end."""
    legs(m, "clothTeal", "bootLeather", leg=0.18)
    body(m, "blossomLight", width=0.56, depth=0.33)
    m.box(0.46, 0.92, 0.05).at(0, 0.22, 0.19).paint("bootLeather")
    m.box(0.5, 0.07, 0.36).at(0, HIP + 0.02, 0).paint("bootLeatherDark")
    m.box(0.2, 0.14, 0.06).at(0, HIP - 0.16, 0.21).paint("bootLeatherDark")
    arm(m, -1, "blossomLight", "skinMid", width=0.56, forward=44, bend=40)
    hand = arm(m, 1, "blossomLight", "skinMid", width=0.56, forward=48, bend=40)
    with hand, m.group() as pipe:
        m.cylinder(0.028, 1.25, 6).at(0, -0.35, 0).paint("iron")
        m.lathe([(0.03, 0), (0.13, 0.08), (0.17, 0.2), (0.1, 0.34), (0.0, 0.38)], 9).at(0, 0.88, 0).paint("paneRose").use("glow")
    pipe.at(0, -0.34, 0.04).tilt(x=70)


@head_of("corisande")
def corisande_head(m, v):
    skull(m, "skinMid")
    eyes(m)
    hair_cap(m, "hairGinger", back=0.26)
    m.box(0.56, 0.1, 0.54).at(0, 0.38, -0.02).paint("canvasBlue")
    m.box(0.26, 0.1, 0.12).at(0, 0.44, 0.18).tilt(x=-14).paint("canvasBlue")
    for x in (-0.12, 0.12):
        m.box(0.16, 0.11, 0.05).at(x, 0.37, FRONT + 0.03).paint("glassPale")
    m.box(0.08, 0.05, 0.03).at(0.14, 0.13, FRONT + 0.01).paint("iron")


@townsperson("philomel")
def philomel(m, v):
    """Philomel Arbour, who gardens by boat: a wide green smock, bare arms, and a basket of cuttings."""
    legs(m, "bogWood", "shoreLeafDark", leg=0.18)
    skirt(m, "leavesLight", "shoreLeafDark", 0.34, 0.4)
    body(m, "leavesLight", width=0.56, depth=0.36)
    m.box(0.34, 0.4, 0.05).at(0, HIP + 0.08, 0.19).paint(WHITE)
    rose(m, -0.18, HIP + 0.42, 0.2)
    arm(m, 1, "leavesLight", "skinTan", width=0.58, thick=0.16, forward=24, bend=30)
    hand = arm(m, -1, "leavesLight", "skinTan", width=0.58, thick=0.16, forward=34, bend=62)
    with hand, m.group() as basket:
        m.lathe([(0.2, 0), (0.27, 0.2), (0.29, 0.22)], 9).paint("thatch")
        for x, z, colour in ((-0.1, 0.06, "coralPink"), (0.11, 0.05, "blossomLight"), (0.0, -0.1, "coralLavender"), (0.03, 0.14, "blossom")):
            m.box(0.03, 0.2, 0.03).at(x, 0.1, z).paint("shoreLeafDark")
            rose(m, x, 0.28, z, 0.09, colour)
    basket.at(0.06, -0.36, 0.12).tilt(x=94)


@head_of("philomel")
def philomel_head(m, v):
    skull(m, "skinTan")
    eyes(m)
    hair_cap(m, "hairGrey", back=0.24)
    beard(m, "hairGrey")
    m.cylinder(0.44, 0.05, 12).at(0, 0.41, -0.02).paint("thatch")
    m.lathe([(0.25, 0), (0.2, 0.17), (0.0, 0.2)], 10).at(0, 0.45, -0.02).paint("thatch")
    for i in range(7):
        a = math.tau * i / 7
        rose(m, math.sin(a) * 0.27, 0.45, math.cos(a) * 0.27 - 0.02, 0.06, ("coralPink", "blossomLight", "coralLavender")[i % 3])


@townsperson("coralie")
def coralie(m, v):
    """Coralie Ripple, who is eight: a yellow raincoat to the knee, and boots that are the whole point."""
    legs(m, "canvasBlue", "feltRed", leg=0.2)
    for x in (-0.12, 0.12):
        m.box(0.23, 0.34, 0.27).at(x, 0, 0.01).paint("feltRed")
        m.box(0.25, 0.06, 0.29).at(x, 0.32, 0.01).paint(WHITE)
    m.lathe([(0.38, 0.42), (0.27, HIP + 0.1)], 9).paint("lampYellow")
    body(m, "lampYellow", width=0.52, depth=0.32)
    for y in (0.1, 0.28):
        m.box(0.07, 0.07, 0.04).at(0, HIP + y, 0.17).paint("woodPale")
    m.box(0.5, 0.12, 0.36).at(0, HIP + 0.5, 0).paint("sunGold")
    arm(m, 1, "lampYellow", "skinLight", width=0.52, forward=10, bend=16)
    hand = arm(m, -1, "lampYellow", "skinLight", width=0.52, forward=58, bend=20)
    with hand, m.group() as boat:
        m.loft([[(-0.09, 0, -0.2), (0.09, 0, -0.2), (0.0, 0, 0.24)], [(-0.14, 0.1, -0.26), (0.14, 0.1, -0.26), (0.0, 0.12, 0.34)]]).paint(WHITE)
        m.pyramid(0.16, 0.22, 0.2).at(0, 0.09, -0.02).paint(WHITE)
    boat.at(0, -0.34, 0.1).tilt(x=80)


@head_of("coralie")
def coralie_head(m, v):
    skull(m, "skinLight")
    eyes(m, height=0.12)
    hair_cap(m, "hairDark", back=0.2)
    m.box(0.58, 0.18, 0.56).at(0, 0.38, -0.03).paint("lampYellow")
    m.box(0.62, 0.05, 0.2).at(0, 0.37, 0.28).paint("sunGold")
    for x in (-0.31, 0.31):
        m.box(0.1, 0.26, 0.1).at(x, 0.06, 0.02).paint("hairDark")
        m.box(0.12, 0.06, 0.12).at(x, 0.3, 0.02).paint("feltRed")
    for x in (-0.14, 0.14):
        m.box(0.09, 0.05, 0.03).at(x, 0.12, FRONT + 0.01).paint("blush")


@townsperson("hector")
def hector(m, v):
    """Hector Boom, who fires the evening gun: a red coat with gold on its shoulders, and a lemon in one hand."""
    legs(m, WHITE, "bootLeatherDark", leg=0.2)
    m.lathe([(0.36, 0.46), (0.31, HIP + 0.1)], 9).paint("feltRed")
    body(m, "feltRed", width=0.62, depth=0.42, belt=WHITE)
    m.box(0.12, 0.13, 0.04).at(0, HIP - 0.02, 0.22).paint("crownGoldLight")
    for i in range(3):
        m.box(0.34, 0.045, 0.03).at(0, HIP + 0.16 + i * 0.13, 0.22).paint("crownGoldLight")
    for x in (-0.33, 0.33):
        m.box(0.2, 0.07, 0.32).at(x, HIP + 0.56, 0).paint("crownGoldLight")
    arm(m, -1, "feltRed", "skinMid", width=0.64, thick=0.17, forward=8, bend=16)
    hand = arm(m, 1, "feltRed", "skinMid", width=0.64, thick=0.17, forward=30, bend=76)
    with hand, m.group() as lemon:
        m.ball(0.1).scale(1, 0.9, 1.3).paint("lampYellow")
        m.box(0.09, 0.03, 0.12).at(0.08, 0.12, 0).paint("leavesLight")
    lemon.at(0, -0.42, 0.06)


@head_of("hector")
def hector_head(m, v):
    skull(m, "skinMid")
    eyes(m)
    hair_cap(m, WHITE, back=0.2)
    # A moustache one could hang a coat on, and a tall blue hat.
    for s in (-1, 1):
        m.box(0.24, 0.09, 0.08).at(s * 0.13, 0.1, FRONT + 0.03).tilt(z=s * 12).paint(WHITE)
        m.box(0.09, 0.13, 0.07).at(s * 0.27, 0.15, FRONT + 0.02).paint(WHITE)
    m.box(0.56, 0.08, 0.54).at(0, 0.4, -0.02).paint("crownGoldLight")
    m.cylinder(0.27, 0.32, 10).at(0, 0.46, -0.02).paint("clothNavy")
    m.box(0.34, 0.05, 0.16).at(0, 0.4, 0.3).paint("bootLeatherDark")
    m.box(0.12, 0.14, 0.04).at(0, 0.54, 0.25).paint("crownGold")
    m.box(0.07, 0.2, 0.07).at(0, 0.76, 0.12).paint("feltRed")
