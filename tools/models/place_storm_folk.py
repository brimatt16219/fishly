"""
The first ten people of the Stormcrown Isles (task 5.22), made as those in
townsfolk.py are: a body and a head for each, facing +z. One of them is a cat.
Nearly everybody wears yellow, so each has one thing that nobody else has.
"""

from townsfolk import FRONT, HEAD, HIP, arm, beard, body, eyes, hair_cap, head_of, legs, skull, townsperson


def oilskin(m, colour="lampYellow", hem="clothMustard", width=0.62, depth=0.4, low=0.34):
    """A coat to the knee, stiff as a board."""
    m.box(width, HIP - low + 0.1, depth + 0.06).at(0, low, 0).paint(colour)
    m.box(width + 0.04, 0.08, depth + 0.1).at(0, low, 0).paint(hem)
    body(m, colour, width - 0.08, depth - 0.04)
    for y in (0.8, 1.0, 1.2):
        m.box(0.08, 0.08, 0.04).at(0, y, depth / 2 + 0.0).paint("iron")


def souwester(m, colour="lampYellow", brim="clothMustard"):
    """The hat that goes with it: long behind."""
    m.box(HEAD + 0.24, 0.06, 0.7).at(0, 0.4, -0.06).paint(brim)
    m.box(HEAD + 0.08, 0.2, 0.46).at(0, 0.42, 0).paint(colour)
    m.box(HEAD - 0.08, 0.08, 0.32).at(0, 0.6, 0).paint(colour)
    m.box(HEAD + 0.1, 0.24, 0.08).tilt(x=-20).at(0, 0.18, -0.36).paint(brim)


@townsperson("hepzibah")
def hepzibah(m, v):
    """Hepzibah Knell, one arm as strong as two, with the end of a rope in it, and a tally on her belt."""
    legs(m, "clothNavy", "iron")
    m.box(0.62, 0.5, 0.42).at(0, 0.24, 0).paint("clothNavy")
    body(m, "stormSlateLight", 0.54, 0.34, belt="bootLeather")
    m.box(0.36, 0.44, 0.04).at(0, 0.84, 0.18).paint("crownGoldDark")
    strong = arm(m, 1, "stormSlateLight", "skinTan", 0.54, 0.22, forward=70, bend=60)
    with strong:
        m.box(0.07, 0.9, 0.07).at(0, -0.8, 0.0).paint("rope")
        m.box(0.13, 0.18, 0.13).at(0, -0.9, 0.0).paint("canvasRed")
    arm(m, -1, "stormSlateLight", "skinTan", 0.54, forward=10, bend=30)
    for i in range(7):
        m.box(0.03, 0.16, 0.03).at(-0.2 + i * 0.066, 0.56, 0.2).paint("crownGoldLight" if i == 6 else "paintWhite")


@head_of("hepzibah")
def hepzibah_head(m, v):
    skull(m, "skinTan")
    eyes(m, height=0.06)
    hair_cap(m, "rockLight", 0.16, 0.4)
    # A plait round her head like a rope, and wool in one ear.
    m.box(HEAD + 0.12, 0.12, 0.5).at(0, 0.44, 0).paint("moonWhite")
    m.box(0.08, 0.1, 0.1).at(0.26, 0.2, 0.02).paint("paintWhite")
    m.box(0.16, 0.04, 0.03).at(0, 0.1, FRONT).paint("inkRed")


@townsperson("constance-ells")
def constance(m, v):
    """Constance Ells: long and thin, wound about with measuring string, a pencil at the ready."""
    legs(m, "clothTeal", "bootLeather", leg=0.15)
    m.box(0.46, 0.52, 0.34).at(0, 0.3, 0).paint("clothTeal")
    body(m, "wallPink", 0.42, 0.28, belt="clothTeal")
    for i, y in enumerate((0.74, 0.92, 1.1, 1.24)):
        m.box(0.46, 0.05, 0.33).tilt(z=(12, -12)[i % 2]).at(0, y, 0).paint("rope")
    for s in (-1, 1):
        elbow = arm(m, s, "wallPink", "skinLight", 0.42, 0.12, forward=40, bend=60, out=8)
        with elbow:
            if s > 0:
                m.box(0.05, 0.4, 0.05).at(0, -0.44, 0.04).paint("sunGold")
            else:
                m.lathe([(0.13, 0), (0.16, 0.08), (0.13, 0.16)], 7).at(0, -0.46, 0.04).paint("rope")


@head_of("constance-ells")
def constance_head(m, v):
    skull(m, "skinLight")
    eyes(m)
    hair_cap(m, "hairBrown", 0.14, 0.24)
    m.box(0.26, 0.22, 0.24).at(0, 0.54, -0.06).paint("hairBrown")
    m.box(0.05, 0.05, 0.5).turn(30).at(0.04, 0.64, -0.04).paint("sunGold")
    for x in (-0.11, 0.11):
        m.box(0.17, 0.03, 0.03).at(x, 0.34, FRONT + 0.02).paint("iron")
        m.box(0.17, 0.03, 0.03).at(x, 0.18, FRONT + 0.02).paint("iron")


@townsperson("tabitha")
def tabitha(m, v):
    """Tabitha Slicker, in the best oilskins that she has ever made, and under the hem, where nobody looks, one frill."""
    legs(m, "clothNavy", "canvasBlue")
    oilskin(m, width=0.72, depth=0.46, low=0.3)
    for i in range(6):
        m.box(0.11, 0.12, 0.05).at(-0.29 + i * 0.116, 0.2, 0.24).paint(("wallPink", "paintWhite")[i % 2])
    m.box(0.12, 0.6, 0.03).tilt(z=8).at(-0.14, 0.78, 0.23).paint("wallYellow")
    m.box(0.12, 0.6, 0.03).tilt(z=-8).at(0.2, 0.78, 0.23).paint("wallYellow")
    for s in (-1, 1):
        elbow = arm(m, s, "lampYellow", "skinDark", 0.6, 0.17, forward=34, bend=56)
        with elbow:
            if s > 0:
                m.box(0.05, 0.24, 0.05).tilt(x=20).at(0, -0.46, 0.06).paint("rockLight")


@head_of("tabitha")
def tabitha_head(m, v):
    skull(m, "skinDark")
    eyes(m)
    hair_cap(m, "hairDark", 0.18, 0.3)
    for s in (-1, 1):
        m.ball(0.17, 1).at(s * 0.25, 0.44, -0.08).paint("hairDark")
    m.box(HEAD + 0.08, 0.08, 0.46).at(0, 0.44, 0.0).paint("wallPink")
    # Pins, between her lips.
    for x in (-0.05, 0.0, 0.05):
        m.box(0.02, 0.02, 0.12).at(x, 0.1, FRONT + 0.05).paint("rockLight")


@townsperson("magnus")
def magnus(m, v):
    """Magnus Squall: as broad as his awning, in a striped jersey, his hands never quite at his mouth."""
    legs(m, "clothNavy", "post", leg=0.23)
    body(m, "paintWhite", 0.76, 0.5)
    for y in (0.62, 0.86, 1.1):
        m.box(0.78, 0.1, 0.52).at(0, y, 0).paint("canvasBlue")
    m.box(0.56, 0.6, 0.05).at(0, 0.42, 0.27).paint("canvas")
    for s in (-1, 1):
        arm(m, s, "canvasBlue", "skinLight", 0.76, 0.2, forward=60, bend=70, out=4)


@head_of("magnus")
def magnus_head(m, v):
    skull(m, "skinLight")
    eyes(m)
    beard(m, "coralOrange", 0.24)
    # His mouth is open. It nearly always is.
    m.box(0.2, 0.12, 0.05).at(0, 0.06, FRONT + 0.05).paint("inkRed")
    m.box(HEAD + 0.06, 0.16, 0.48).at(0, 0.42, 0).paint("canvasRed")
    m.box(HEAD - 0.1, 0.12, 0.36).at(0, 0.56, -0.02).paint("canvasRed")
    m.ball(0.09, 1).at(0, 0.72, 0).paint("paintWhite")


@townsperson("alaric")
def alaric(m, v):
    """Alaric Tine, singed at every edge, holding a rod straight up. His other hand is in a rubber glove."""
    legs(m, "bootLeatherDark", "glassDeep", leg=0.17)
    body(m, "clothTeal", 0.48, 0.3, belt="bootLeather")
    m.box(0.5, 0.36, 0.32).at(0, 0.36, 0).paint("bootLeather")
    for x in (-0.18, -0.02, 0.14):
        m.box(0.1, 0.09, 0.33).at(x, 0.34, 0).paint("hairDark")
    up = arm(m, 1, "clothTeal", "skinTan", 0.48, forward=100, bend=80)
    with up:
        m.box(0.06, 1.5, 0.06).at(0, -0.9, 0.0).paint("woodPale")
        m.box(0.09, 0.16, 0.09).at(0, -1.02, 0.0).paint("sunGold")
    other = arm(m, -1, "clothTeal", "canvasRed", 0.48, forward=16, bend=20)
    with other:
        m.box(0.18, 0.16, 0.18).at(0, -0.4, 0).paint("canvasRed")


@head_of("alaric")
def alaric_head(m, v):
    skull(m, "skinTan")
    eyes(m, height=0.12)
    # Both of his eyebrows, of which he is proud, and hair that has been told to stand up, eleven times.
    for x in (-0.12, 0.12):
        m.box(0.15, 0.05, 0.05).tilt(z=-x * 90).at(x, 0.36, FRONT + 0.01).paint("hairDark")
    for i, (x, z, h) in enumerate(((-0.17, 0, 0.26), (-0.06, 0.08, 0.36), (0.06, -0.04, 0.42), (0.17, 0.04, 0.28), (0, -0.16, 0.34), (-0.14, -0.14, 0.24), (0.14, -0.14, 0.26))):
        m.box(0.11, h, 0.11).tilt(z=-x * 90, x=z * 60).at(x, 0.42, z).paint(("moonWhite", "rockLight")[i % 2])


@townsperson("never")
def never(m, v):
    """Never, a cat, sitting very straight on a mooring post, quite dry. No drop has a word to say to her."""
    m.cylinder(0.26, 0.34, 8).paint("post")
    m.cylinder(0.3, 0.06, 8).at(0, 0.3, 0).paint("iron")
    m.lathe([(0.17, 0), (0.2, 0.08), (0.14, 0.24), (0.1, 0.34)], 7).at(0, 0.36, -0.02).paint("stormSlateDeep")
    m.box(0.13, 0.2, 0.05).at(0, 0.42, 0.12).paint("paintWhite")
    for x in (-0.06, 0.06):
        m.box(0.07, 0.2, 0.08).at(x, 0.36, 0.13).paint("paintWhite")
    # Her tail round her feet, its tip up.
    m.box(0.3, 0.07, 0.08).at(0.14, 0.36, 0.2).paint("stormSlateDeep")
    m.box(0.07, 0.16, 0.07).at(0.28, 0.36, 0.2).paint("paintWhite")
    m.stands(0.5)


@head_of("never")
def never_head(m, v):
    m.box(0.27, 0.22, 0.24).at(0, 0, 0.03).paint("stormSlateDeep")
    m.box(0.12, 0.1, 0.05).at(0, 0, 0.16).paint("paintWhite")
    for x in (-0.09, 0.09):
        m.pyramid(0.1, 0.13, 0.08).at(x, 0.21, 0.01).paint("stormSlateDeep")
        m.box(0.06, 0.06, 0.02).at(x * 0.8, 0.11, 0.155).paint("lampYellow")
    m.box(0.04, 0.03, 0.03).at(0, 0.07, 0.19).paint("wallPink")


def grapnel(m, coat, other):
    """What the twins have in common, which is nearly all of it: a hook on a rope, and a coat of many pockets."""
    legs(m, "clothNavy", "post", leg=0.21)
    m.box(0.68, 0.5, 0.42).at(0, 0.34, 0).paint(coat)
    body(m, coat, 0.6, 0.36, belt="rope")
    for x in (-0.18, 0.18):
        m.box(0.2, 0.18, 0.05).at(x, 0.42, 0.21).paint(other)
    m.box(0.16, 0.44, 0.04).at(0, 0.82, 0.18).paint("canvas")
    hook = arm(m, 1, coat, "skinTan", 0.6, 0.18, forward=24, bend=34)
    with hook:
        m.box(0.06, 0.5, 0.06).at(0, -0.72, 0.02).paint("iron")
        for s in (-1, 1):
            m.box(0.2, 0.06, 0.06).at(s * 0.1, -0.74, 0.02).paint("iron")
            m.box(0.06, 0.16, 0.06).at(s * 0.18, -0.72, 0.02).paint("iron")


def grapnel_head(m, cap, band):
    skull(m, "skinTan")
    eyes(m)
    hair_cap(m, "hairDark", 0.1, 0.3)
    m.box(0.3, 0.07, 0.05).at(0, 0.13, FRONT + 0.02).paint("hairDark")
    m.box(HEAD + 0.06, 0.14, 0.48).at(0, 0.44, 0).paint(cap)
    m.box(HEAD + 0.08, 0.05, 0.5).at(0, 0.42, 0).paint(band)


@townsperson("rafe")
def rafe(m, v):
    """Rafe Grapnel, the honest twin, in blue, with a list."""
    grapnel(m, "canvasBlue", "clothNavy")
    left = arm(m, -1, "canvasBlue", "skinTan", 0.6, 0.18, forward=40, bend=60)
    with left:
        m.box(0.26, 0.34, 0.04).tilt(x=60).at(0, -0.4, 0.12).paint("paintWhite")


@head_of("rafe")
def rafe_head(m, v):
    grapnel_head(m, "canvasBlue", "paintWhite")


@townsperson("rolf")
def rolf(m, v):
    """Rolf Grapnel, who says that he is, in red, with somebody's candlestick in his pocket."""
    grapnel(m, "canvasRed", "roofDark")
    arm(m, -1, "canvasRed", "skinTan", 0.6, 0.18, forward=-14, bend=10)
    m.box(0.07, 0.24, 0.07).at(-0.18, 0.56, 0.21).paint("sunGold")
    m.box(0.13, 0.05, 0.1).at(-0.18, 0.78, 0.21).paint("sunGold")


@head_of("rolf")
def rolf_head(m, v):
    grapnel_head(m, "canvasRed", "sunGold")
    m.box(0.09, 0.05, 0.03).at(0.09, 0.09, FRONT + 0.02).paint("sunGold")


@townsperson("orla")
def orla(m, v):
    """Orla Cullet, in a leather apron, a blowpipe over her shoulder, and clogs that ring."""
    for s in (-1, 1):
        m.box(0.18, HIP - 0.16, 0.18).at(s * 0.13, 0.16, 0).paint("canvas")
        m.box(0.24, 0.12, 0.42).at(s * 0.13, 0.04, 0.06).paint("glassGreen")
        m.box(0.2, 0.05, 0.1).at(s * 0.13, 0, 0.18).paint("glassPale")
        m.box(0.2, 0.05, 0.1).at(s * 0.13, 0, -0.08).paint("glassPale")
    body(m, "emberPetal", 0.5, 0.32, belt="bootLeather")
    m.box(0.46, 0.84, 0.06).at(0, 0.34, 0.18).paint("bootLeather")
    m.box(0.07, 1.7, 0.07).tilt(z=-34).at(-0.42, 0.62, -0.2).paint("iron")
    m.ball(0.17, 1).at(0.56, 1.98, -0.2).paint("glassPale")
    arm(m, 1, "emberPetal", "skinDark", 0.5, forward=26, bend=40)
    arm(m, -1, "emberPetal", "skinDark", 0.5, forward=20, bend=100)


@head_of("orla")
def orla_head(m, v):
    skull(m, "skinDark")
    eyes(m)
    hair_cap(m, "hairGinger", 0.16, 0.42)
    # Goggles, pushed up.
    m.box(HEAD + 0.06, 0.07, 0.48).at(0, 0.4, 0).paint("bootLeatherDark")
    for x in (-0.11, 0.11):
        m.box(0.17, 0.14, 0.07).at(x, 0.37, FRONT + 0.03).paint("glassGreen")
    m.box(0.12, 0.05, 0.03).at(0.12, 0.14, FRONT).paint("hairDark")


@townsperson("pim")
def pim(m, v):
    """Pim, six, in oilskins that he will have grown into by the time he is nine, and good boots."""
    for s in (-1, 1):
        m.box(0.15, 0.26, 0.2).at(s * 0.1, 0, 0.02).paint("canvasRed")
    m.box(0.5, 0.26, 0.36).at(0, 0.2, 0).paint("lampYellow")
    m.box(0.54, 0.07, 0.4).at(0, 0.2, 0).paint("clothMustard")
    m.box(0.4, 0.42, 0.28).at(0, 0.44, 0).paint("lampYellow")
    for y in (0.52, 0.68):
        m.box(0.07, 0.07, 0.04).at(0, y, 0.15).paint("iron")
    # Sleeves so long that there are no hands.
    for s in (-1, 1):
        m.box(0.13, 0.46, 0.13).tilt(z=s * 16).at(s * 0.3, 0.36, 0.02).paint("lampYellow")
        m.box(0.15, 0.07, 0.15).tilt(z=s * 16).at(s * 0.32, 0.34, 0.02).paint("clothMustard")


@head_of("pim")
def pim_head(m, v):
    m.box(0.36, 0.34, 0.34).at(0, 0.01, 0).paint("skinLight")
    for x in (-0.09, 0.09):
        m.box(0.08, 0.1, 0.03).at(x, 0.15, 0.175).paint("eye")
    m.box(0.38, 0.1, 0.05).at(0, 0.27, 0.16).paint("hairGinger")
    with m.group() as hat:
        souwester(m)
    hat.scale(0.84).at(0, -0.04, 0)
