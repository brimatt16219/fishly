"""
The people of Emberjaw Caldera (task 4.8), made as those in townsfolk.py are:
a body and a head for each, facing +z.
"""

from townsfolk import FRONT, HEAD, HIP, arm, beard, body, eyes, hair_cap, head_of, legs, skull, townsperson

# --- Tam Wicket, on the dock, with a tooth that is nearly out ----------------------------------


@townsperson("tam")
def tam(m, v):
    """Tam Wicket: a child in a grown-up's fireproof coat, with half a rod."""
    hip = 0.42
    legs(m, "clothMustard", "eye", hip=hip, leg=0.16)
    m.box(0.46, 0.5, 0.3).at(0, hip - 0.1, 0).paint("canvasRed")
    m.box(0.52, 0.14, 0.34).at(0, hip - 0.16, 0).paint("canvasRed")
    m.box(0.06, 0.46, 0.03).at(0, hip - 0.08, 0.16).paint("ivoryLight")
    m.box(0.5, 0.08, 0.32).at(0, hip + 0.06, 0).paint("post")
    neck = hip + 0.4
    # The sleeves are far too long.
    arm(m, 1, "canvasRed", "canvasRed", width=0.46, neck=neck, out=12, upper=0.2, lower=0.26)
    hand = arm(m, -1, "canvasRed", "canvasRed", width=0.46, neck=neck, forward=16, bend=70, upper=0.2, lower=0.24)
    with hand, m.group() as rod:
        # What the lava left of it, black at the end.
        m.box(0.06, 0.66, 0.06).at(0, -0.24, 0).paint("plank")
        m.box(0.07, 0.16, 0.07).at(0, 0.4, 0).paint("eye")
        m.box(0.05, 0.05, 0.05).at(0, 0.56, 0).paint("coralOrange")
    rod.at(0, -0.22, 0.03).tilt(x=78)


@head_of("tam")
def tam_head(m, v):
    skull(m, "skinMid")
    eyes(m, height=0.12)
    hair_cap(m, "hairGinger", back=0.2)
    for x, y in ((-0.08, 0.56), (0.1, 0.58), (0.0, 0.6)):
        m.box(0.12, 0.12, 0.14).at(x, y - 0.06, 0.02).turn(x * 200).paint("hairGinger")
    # A wide grin with a gap in it.
    m.box(0.24, 0.09, 0.03).at(0, 0.09, FRONT).paint("paintRed")
    m.box(0.07, 0.05, 0.03).at(-0.07, 0.13, FRONT + 0.01).paint("paintWhite")
    m.box(0.06, 0.05, 0.03).at(0.08, 0.13, FRONT + 0.01).paint("paintWhite")
    for x in (-0.15, 0.15):
        m.box(0.05, 0.03, 0.02).at(x, 0.19, FRONT + 0.01).paint("freckle")


# --- Maud Kippering, who smokes fish over somebody's breath --------------------------------------


@townsperson("maud")
def maud(m, v):
    """Maud Kippering: round, rolled sleeves, a striped apron, a fish by its tail."""
    for x in (-0.13, 0.13):
        m.box(0.2, 0.12, 0.28).at(x, 0, 0.04).paint("trunk")
    m.lathe([(0.42, 0.08), (0.38, 0.4), (0.33, HIP + 0.06)], 9).paint("clothPurple")
    body(m, "wallPink", width=0.62, depth=0.4)
    for i in range(5):
        m.box(0.1, 0.92, 0.03).at(-0.2 + i * 0.1, 0.24, 0.35 - 0.02 * abs(i - 2)).tilt(x=-7).paint("canvasRed" if i % 2 else "paintWhite")
    m.box(0.64, 0.1, 0.42).at(0, HIP, 0).paint("canvasRed")
    arm(m, 1, "wallPink", "skinLight", width=0.62, thick=0.18, forward=8, bend=96, upper=0.24, lower=0.3)
    hand = arm(m, -1, "wallPink", "skinLight", width=0.62, thick=0.18, forward=26, bend=64, upper=0.24, lower=0.32)
    with hand, m.group() as fish:
        m.lathe([(0.03, 0), (0.13, 0.18), (0.1, 0.44), (0.03, 0.54), (0.12, 0.66)], 6).scale(0.6, 1, 1.1).at(0, -0.66, 0).paint("emberMid")
        m.box(0.05, 0.05, 0.05).at(0.06, -0.56, 0.08).paint("eye")
    fish.at(0, -0.3, 0.02).tilt(x=90)


@head_of("maud")
def maud_head(m, v):
    skull(m, "skinLight")
    eyes(m, height=0.08)
    hair_cap(m, "hairGrey", back=0.2)
    m.box(0.24, 0.22, 0.2).at(0, 0.5, -0.12).paint("hairGrey")
    m.box(HEAD + 0.07, 0.1, 0.49).at(0, 0.41, 0).paint("canvasRed")
    m.box(0.16, 0.12, 0.05).at(0.1, 0.47, 0.22).turn(12).paint("canvasRed")
    for x in (-0.14, 0.14):
        m.box(0.1, 0.07, 0.03).at(x, 0.13, FRONT).paint("blush")
    m.box(0.14, 0.04, 0.03).at(0, 0.08, FRONT).paint("coralRed")


# --- Ysolt Hammerlow, whose steel will not cool ---------------------------------------------------


@townsperson("ysolt")
def ysolt(m, v):
    """Ysolt Hammerlow, smith: tall, one bare arm, one in a glove to the shoulder, a hammer on hers."""
    legs(m, "clothNavy", "eye", leg=0.22)
    body(m, "clothNavy", width=0.6, depth=0.36, belt="brass")
    m.box(0.52, 0.92, 0.05).at(0, 0.28, 0.2).paint("post")
    m.box(0.3, 0.3, 0.05).at(0, 1.0, 0.21).paint("post")
    for x, y in ((-0.12, 0.5), (0.1, 0.72)):
        m.box(0.07, 0.05, 0.02).at(x, y, 0.23).paint("coralOrange")
    # The glove, plated.
    glove = arm(m, 1, "door", "door", width=0.6, thick=0.21, out=9, forward=6, bend=22)
    with glove:
        for y in (-0.08, -0.2):
            m.box(0.24, 0.06, 0.24).at(0, y, 0).paint("rockLight")
    hand = arm(m, -1, "skinDark", "skinDark", width=0.6, thick=0.18, forward=34, bend=118, upper=0.3, lower=0.28)
    with hand, m.group() as hammer:
        m.box(0.07, 0.9, 0.07).at(0, -0.12, 0).paint("woodPale")
        m.box(0.44, 0.24, 0.24).at(0, 0.7, 0).paint("clothGrey")
        m.box(0.46, 0.08, 0.26).at(0, 0.78, 0).paint("brass")
    hammer.at(0, -0.28, 0.0).tilt(x=108)


@head_of("ysolt")
def ysolt_head(m, v):
    skull(m, "skinDark")
    eyes(m, y=0.27, height=0.08)
    hair_cap(m, "hairDark", back=0.14)
    # One thick plait, and goggles pushed up.
    for i in range(4):
        m.box(0.15 - i * 0.015, 0.16, 0.13).at(0.12, 0.24 - i * 0.15, -0.27).paint("hairDark")
    m.box(0.09, 0.08, 0.1).at(0.12, -0.34, -0.27).paint("coralOrange")
    m.box(HEAD + 0.07, 0.07, 0.49).at(0, 0.38, 0).paint("post")
    for x in (-0.11, 0.11):
        m.cylinder(0.09, 0.07, 8).tilt(x=90).at(x, 0.42, FRONT + 0.02).paint("brass")
        m.cylinder(0.06, 0.09, 8).tilt(x=90).at(x, 0.42, FRONT + 0.02).paint("poolDeep")
    m.box(0.12, 0.03, 0.03).at(0, 0.11, FRONT).paint("trunk")


# --- Barnaby Thrum, who keeps the lullaby ---------------------------------------------------------------


@townsperson("barnaby")
def barnaby(m, v):
    """Barnaby Thrum: thin, a long quiet coat, felt slippers, a small hammer held like a baton."""
    legs(m, "clothGrey", "canvasBlue", leg=0.17)
    for x in (-0.12, 0.12):
        m.box(0.21, 0.13, 0.32).at(x, 0, 0.05).paint("canvasBlue")
    m.lathe([(0.34, 0.2), (0.3, 0.6), (0.25, HIP + 0.1)], 8).paint("inkIndigo")
    body(m, "inkIndigo", width=0.46, depth=0.28)
    m.box(0.16, 0.5, 0.03).at(0, HIP + 0.06, 0.14).paint("ivoryLight")
    for i in range(4):
        # Four buttons, one for each anvil.
        m.box(0.06, 0.06, 0.03).at(0.12, HIP + 0.08 + i * 0.13, 0.15).paint(("roofBlue", "bronze", "sunGold", "canvasRed")[i])
    arm(m, 1, "inkIndigo", "skinTan", width=0.46, thick=0.13, forward=30, bend=84)
    hand = arm(m, -1, "inkIndigo", "skinTan", width=0.46, thick=0.13, forward=44, bend=88, out=8)
    with hand, m.group() as baton:
        m.box(0.045, 0.6, 0.045).at(0, -0.05, 0).paint("woodPale")
        m.box(0.18, 0.1, 0.1).at(0, 0.5, 0).paint("brass")
    baton.at(0, -0.3, 0.02).tilt(x=60)


@head_of("barnaby")
def barnaby_head(m, v):
    skull(m, "skinTan")
    # His eyes are shut: he is listening.
    for x in (-0.11, 0.11):
        m.box(0.12, 0.03, 0.03).at(x, 0.24, FRONT).paint("eye")
        m.box(0.14, 0.04, 0.03).at(x, 0.33, FRONT).tilt(z=-8 if x > 0 else 8).paint("hairGrey")
    m.box(0.09, 0.14, 0.09).at(0, 0.15, FRONT + 0.02).paint("skinTan")
    # Hair in two tufts over the ears, and a nightcap with its end over one shoulder.
    for side in (-1, 1):
        m.box(0.12, 0.2, 0.26).at(side * 0.27, 0.16, -0.04).paint("hairGrey")
    m.box(HEAD + 0.07, 0.12, 0.5).at(0, 0.38, 0).paint("ivoryLight")
    m.box(HEAD, 0.16, 0.42).at(0.01, 0.5, -0.01).paint("roofBlue")
    m.box(0.3, 0.14, 0.3).at(0.12, 0.62, -0.04).paint("roofBlue")
    m.box(0.16, 0.36, 0.16).at(0.32, 0.36, -0.08).tilt(z=-14).paint("roofBlue")
    m.ball(0.08).at(0.38, 0.24, -0.08).paint("sunGold")


# --- Posy Brushett, with thirty teeth to do ------------------------------------------------------------


@townsperson("posy")
def posy(m, v):
    """Posy Brushett, tooth warden: a white overall, a sash, and a brush as tall as she is."""
    legs(m, "paintWhite", "paintBlue", leg=0.2)
    body(m, "paintWhite", width=0.52, depth=0.32, belt="canvasBlue")
    m.box(0.12, 0.78, 0.03).at(0, HIP + 0.0, 0.17).tilt(z=32).paint("poolMint")
    m.box(0.14, 0.14, 0.03).at(0.14, HIP + 0.36, 0.17).paint("ivoryLight")
    arm(m, 1, "paintWhite", "skinMid", width=0.52, out=30, bend=-70, upper=0.26, lower=0.28)
    hand = arm(m, -1, "paintWhite", "skinMid", width=0.52, forward=30, bend=60)
    with hand, m.group() as brush:
        m.box(0.08, 1.8, 0.08).at(0, -0.76, 0).paint("canvasBlue")
        m.box(0.12, 0.44, 0.14).at(0, 0.9, 0).paint("paintBlue")
        for i in range(3):
            m.box(0.1, 0.11, 0.2).at(0, 0.92 + i * 0.14, 0.14).paint("ivoryLight" if i % 2 else "paintWhite")
    brush.at(0, -0.3, 0.03).tilt(x=90)


@head_of("posy")
def posy_head(m, v):
    skull(m, "skinMid")
    eyes(m, height=0.11)
    hair_cap(m, "hairBlond", back=0.22)
    for side in (-1, 1):
        m.ball(0.14).at(side * 0.3, 0.16, -0.04).paint("hairBlond")
        m.box(0.06, 0.06, 0.06).at(side * 0.27, 0.3, -0.02).paint("canvasBlue")
    # The brightest teeth on the island, his included.
    m.box(0.22, 0.08, 0.03).at(0, 0.09, FRONT).paint("paintWhite")
    m.box(0.26, 0.03, 0.02).at(0, 0.17, FRONT).paint("coralRed")
    m.box(HEAD + 0.02, 0.1, 0.3).at(0, 0.5, 0.04).paint("paintWhite")
    m.box(0.12, 0.12, 0.04).at(0, 0.5, 0.2).paint("poolMint")


# --- Keeper Amity, who tucks him in -----------------------------------------------------------------------


@townsperson("amity")
def amity(m, v):
    """Keeper Amity: a quilted robe like a blanket, a candle in a jar, a finger to the lips."""
    m.lathe([(0.42, 0), (0.38, 0.4), (0.3, HIP + 0.1)], 9).paint("clothPurple")
    m.lathe([(0.44, 0.0), (0.43, 0.12)], 9).paint("sunGold")
    body(m, "clothPurple", width=0.52, depth=0.34)
    # Quilting: squares sewn on, no two alike.
    for x, y, z, colour in ((-0.14, 0.24, 0.36, "coralLavender"), (0.12, 0.3, 0.36, "blush"), (0.0, 0.52, 0.32, "wallYellow"),
                            (-0.13, 0.84, 0.17, "blush"), (0.13, 0.96, 0.17, "coralLavender")):
        m.box(0.17, 0.17, 0.05).at(x, y, z).tilt(x=-8 if z > 0.2 else 0).paint(colour)
    m.box(0.56, 0.14, 0.4).at(0, HIP + 0.5, 0).paint("ivoryLight")
    # One hand to the lips.
    arm(m, 1, "clothPurple", "skinDark", width=0.52, forward=52, bend=104, out=-16, upper=0.26, lower=0.3)
    hand = arm(m, -1, "clothPurple", "skinDark", width=0.52, forward=30, bend=60)
    with hand, m.group() as jar:
        m.cylinder(0.12, 0.2, 8).at(0, -0.06, 0).paint("poolFilm")
        m.box(0.08, 0.12, 0.08).at(0, 0.02, 0).paint("coralOrange").use("flame")
        m.cylinder(0.13, 0.04, 8).at(0, 0.14, 0).paint("brass")
    jar.at(0, -0.32, 0.02).tilt(x=90)


@head_of("amity")
def amity_head(m, v):
    skull(m, "skinDark")
    eyes(m, y=0.26, height=0.07)
    # Close grey curls, and a wreath of ash-blooms.
    m.box(HEAD + 0.05, 0.18, 0.47).at(0, 0.4, 0).paint("hairGrey")
    m.box(HEAD + 0.05, 0.3, 0.1).at(0, 0.14, -0.2).paint("hairGrey")
    for i, x in enumerate((-0.2, -0.07, 0.07, 0.2)):
        m.ball(0.08).at(x, 0.44, 0.2 - 0.04 * (i in (0, 3))).paint("coralYellow" if i % 2 else "coralOrange")
    m.box(0.1, 0.03, 0.03).at(0, 0.1, FRONT).paint("trunk")
