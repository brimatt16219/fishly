"""
The people of the small places round Emberjaw Caldera (task 4.12), made as
those in townsfolk.py are: a body and a head for each, facing +z.
"""

import math

from townsfolk import FRONT, HEAD, HIP, TORSO, arm, body, eyes, hair_cap, head_of, legs, skull, townsperson

# --- Lettice Gaffer, who blows glass on Glasswrack ----------------------------------------------


@townsperson("lettice")
def lettice(m, v):
    """Lettice Gaffer: a long scorched apron, one sleeve rolled, her pipe with a gather glowing on it."""
    legs(m, "clothNavy", "door", leg=0.21)
    body(m, "clothTeal", width=0.54, depth=0.34, belt="trunk")
    m.box(0.46, 0.98, 0.05).at(0, 0.2, 0.19).paint("ivoryDark")
    m.box(0.3, 0.3, 0.05).at(0, 0.98, 0.18).paint("ivoryDark")
    for x, y in ((-0.12, 0.4), (0.13, 0.56), (0.02, 0.3)):
        m.box(0.08, 0.07, 0.02).at(x, y, 0.22).paint("trunk")
    # Beads of her own round her neck, no two alike.
    for i, colour in enumerate(("coralPink", "sunGold", "poolTurquoise", "coralLavender", "glassGreen")):
        a = math.radians(-50 + i * 25)
        m.box(0.07, 0.07, 0.06).at(0.2 * math.sin(a), HIP + TORSO - 0.08 - 0.07 * math.cos(a), 0.18).paint(colour)
    arm(m, 1, "clothTeal", "clothTeal", width=0.54, thick=0.17, forward=34, bend=66)
    hand = arm(m, -1, "skinTan", "skinTan", width=0.54, thick=0.16, forward=26, bend=60, out=4)
    with hand, m.group() as pipe:
        m.box(0.05, 1.5, 0.05).at(0, -0.5, 0).paint("fishSilver")
        m.box(0.08, 0.3, 0.08).at(0, 0.5, 0).paint("trunk")
        m.ball(0.17, 2).at(0, -0.82, 0).paint("coralOrange").use("flame")
        m.box(0.06, 0.06, 0.03).at(-0.05, -0.62, 0.14).paint("sparkWhite").use("flame")
    pipe.at(0, -0.3, 0.02).tilt(x=52)


@head_of("lettice")
def lettice_head(m, v):
    skull(m, "skinTan")
    eyes(m, height=0.09)
    # Cheeks that forty years of blowing have made round.
    for x in (-0.17, 0.17):
        m.box(0.12, 0.13, 0.08).at(x, 0.08, FRONT - 0.01).paint("blush")
    m.box(0.08, 0.05, 0.03).at(0, 0.1, FRONT).paint("skinDark")
    hair_cap(m, "hairGinger", back=0.36)
    m.ball(0.17, 1).at(0, 0.5, -0.12).paint("hairGinger")
    m.box(0.42, 0.04, 0.04).tilt(z=14).at(0, 0.62, -0.1).paint("glassPale")
    # Goggles, pushed up, green.
    m.box(0.5, 0.05, 0.46).at(0, 0.42, 0).paint("door")
    for x in (-0.11, 0.11):
        m.cylinder(0.085, 0.07, 8).tilt(x=80).at(x, 0.44, 0.2).paint("glassDeep")


# --- Fennimore Tilth, who keeps Cinderbloom Beds ------------------------------------------------


@townsperson("fennimore")
def fennimore(m, v):
    """Fennimore Tilth: thin and stooped, a coat with a pocket for every seed, gloves too big for him, a long rake."""
    legs(m, "bogWood", "eye", leg=0.17)
    m.lathe([(0.36, 0.22), (0.3, 0.6), (0.25, HIP + 0.1)], 8).paint("cinderLeaf")
    body(m, "cinderLeaf", width=0.46, depth=0.3, belt="rope")
    for x, y, colour in ((-0.13, 0.84, "emberGold"), (0.12, 0.88, "emberRose"), (0.13, 0.5, "emberPetal"), (-0.14, 0.46, "coralYellow")):
        m.box(0.15, 0.13, 0.04).at(x, y, 0.17 if y > 0.7 else 0.26).paint("ashDark")
        m.box(0.05, 0.08, 0.04).at(x, y + 0.11, 0.17 if y > 0.7 else 0.26).paint(colour).use("glow")
    m.box(0.4, 0.13, 0.36).at(0, HIP + 0.54, 0).paint("clothMustard")
    arm(m, 1, "cinderLeaf", "ivoryDark", width=0.46, thick=0.15, forward=18, bend=50)
    hand = arm(m, -1, "cinderLeaf", "ivoryDark", width=0.46, thick=0.15, forward=28, bend=62, out=8)
    with hand, m.group() as rake:
        m.box(0.05, 2.0, 0.05).at(0, -0.95, 0).paint("woodPale")
        m.box(0.5, 0.07, 0.07).at(0, 1.02, 0).paint("iron")
        for x in (-0.2, -0.07, 0.07, 0.2):
            m.box(0.05, 0.05, 0.16).at(x, 1.03, 0.08).paint("iron")
    rake.at(0, -0.3, 0.02).tilt(x=90)


@head_of("fennimore")
def fennimore_head(m, v):
    skull(m, "skinLight")
    eyes(m, y=0.26, height=0.07)
    for x in (-0.12, 0.12):
        m.box(0.13, 0.05, 0.05).at(x, 0.31, FRONT + 0.01).tilt(z=-12 if x > 0 else 12).paint("hairGrey")
    m.box(0.09, 0.14, 0.1).at(0, 0.12, FRONT + 0.03).paint("blush")
    m.box(0.12, 0.3, 0.08).at(0, -0.16, FRONT).paint("hairGrey")
    m.box(0.22, 0.1, 0.07).at(0, 0.0, FRONT).paint("hairGrey")
    # Ash on the brim of his hat, and a flower that has taken root in it.
    m.lathe([(0.46, 0.42), (0.44, 0.48)], 10).paint("bogWood")
    m.lathe([(0.27, 0.46), (0.24, 0.66), (0.16, 0.7)], 8).paint("bogWood")
    m.lathe([(0.4, 0.475), (0.3, 0.51)], 9).paint("ashLight")
    m.box(0.05, 0.22, 0.05).at(0.12, 0.66, 0.05).tilt(z=-10).paint("cinderStem")
    m.lathe([(0.03, 0), (0.12, 0.08), (0.09, 0.14)], 6).at(0.16, 0.86, 0.05).paint("emberPetal").use("glow")
    m.ball(0.045, 1).at(0.16, 0.92, 0.05).paint("emberWhite").use("flame")


# --- Swithin Spool, who makes kites --------------------------------------------------------------


@townsperson("swithin")
def swithin(m, v):
    """Swithin Spool: a coat blown out to one side for good, string round one arm, leaning back against the pull of her."""
    with m.group() as lean:
        legs(m, "clothMustard", "trunk", leg=0.17)
        body(m, "paintBlue", width=0.48, depth=0.3, belt="trunk")
        m.box(0.2, 0.52, 0.3).tilt(z=-32).at(0.2, 0.36, -0.03).paint("paintBlue").use("leaves")
        m.box(0.18, 0.46, 0.28).tilt(z=-24).at(-0.12, 0.34, -0.05).paint("canvasBlue").use("leaves")
        m.box(0.42, 0.12, 0.36).at(0, HIP + 0.54, 0).paint("sunGold")
        m.box(0.66, 0.13, 0.06).tilt(z=10).at(0.5, HIP + 0.5, -0.12).paint("sunGold").use("leaves")
        hand = arm(m, 1, "paintBlue", "skinDark", width=0.48, thick=0.15, forward=70, bend=40)
        with hand:
            m.cylinder(0.15, 0.2, 8).at(0, -0.24, 0).paint("canvas")
            m.cylinder(0.16, 0.06, 8).at(0, -0.18, 0).paint("canvasRed")
        arm(m, -1, "paintBlue", "skinDark", width=0.48, thick=0.15, forward=24, bend=70)
    # Heels in, and his weight against hers. The neck stays over the spot he has always stood on.
    lean.at(0, 0, 0.27).tilt(x=-12)


@head_of("swithin")
def swithin_head(m, v):
    with m.group() as head:
        skull(m, "skinDark")
        eyes(m, y=0.3, height=0.1)
        m.box(0.18, 0.05, 0.03).at(0, 0.12, FRONT).paint("paintWhite")
        # Hair that has given in to the wind.
        m.box(HEAD + 0.03, 0.14, 0.46).at(0.02, HEAD - 0.06, 0).paint("hairDark")
        for z, long in ((0.12, 0.24), (-0.02, 0.32), (-0.16, 0.26)):
            m.box(long, 0.1, 0.12).tilt(z=-16).at(0.26, HEAD + 0.02, z).paint("hairDark").use("leaves")
        m.box(0.05, 0.2, 0.36).at(-0.245, 0.3, -0.04).paint("hairDark")
    head.tilt(x=-14)
    m.box(0.03, 0.34, 0.03).at(-0.22, 0.3, 0.12).tilt(z=20).paint("reedStem")


# --- Dorcas Mangle, who does everybody's washing ---------------------------------------------------


@townsperson("dorcas")
def dorcas(m, v):
    """Dorcas Mangle: sleeves up, arms like bollards, pegs along her apron and a sheet over one shoulder."""
    m.lathe([(0.46, 0.06), (0.4, 0.5), (0.31, HIP + 0.08)], 9).paint("canvasBlue")
    for x in (-0.12, 0.12):
        m.box(0.18, 0.08, 0.28).at(x, 0, 0.1).paint("trunk")
    body(m, "coralPink", width=0.6, depth=0.38, belt="paintWhite")
    m.box(0.48, 0.62, 0.05).at(0, 0.12, 0.4).tilt(x=-14).paint("paintWhite")
    for i in range(4):
        m.box(0.05, 0.12, 0.05).at(-0.16 + i * 0.11, HIP + 0.02, 0.23).paint("crate")
    arm(m, 1, "coralPink", "skinMid", width=0.6, thick=0.2, forward=14, bend=84, out=6, upper=0.24, lower=0.32)
    arm(m, -1, "coralPink", "skinMid", width=0.6, thick=0.2, forward=14, bend=84, out=6, upper=0.24, lower=0.32)
    with m.group() as sheet:
        m.box(0.3, 0.1, 0.5).at(0, 0, 0).paint("paintWhite")
        m.box(0.3, 0.44, 0.08).at(0, -0.4, 0.24).paint("paintWhite")
        m.box(0.3, 0.6, 0.08).at(0, -0.56, -0.24).paint("paintWhite")
        m.box(0.31, 0.06, 0.09).at(0, -0.36, 0.245).paint("paintBlue")
    sheet.at(0.18, HIP + TORSO, 0)


@head_of("dorcas")
def dorcas_head(m, v):
    skull(m, "skinMid")
    eyes(m, y=0.26, height=0.09)
    for x in (-0.15, 0.15):
        m.box(0.09, 0.07, 0.03).at(x, 0.13, FRONT).paint("blush")
    m.box(0.16, 0.05, 0.03).at(0, 0.08, FRONT).paint("skinDark")
    hair_cap(m, "hairGrey", back=0.24)
    # A scarf knotted at the front, and a peg nobody has told her about.
    m.lathe([(0.29, 0.36), (0.3, 0.46), (0.2, 0.56)], 8).paint("canvasRed")
    for side in (-1, 1):
        m.box(0.16, 0.08, 0.06).tilt(z=side * 28).at(side * 0.08, 0.47, 0.28).paint("canvasRed")
    m.box(0.05, 0.14, 0.05).at(-0.2, 0.44, 0.2).tilt(z=14).paint("crate")
