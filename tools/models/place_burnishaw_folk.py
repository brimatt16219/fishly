"""
The people of Burnishaw (task 5.138), made as those in townsfolk.py are: polished, buttoned up,
and each with the one tool that they are never seen without.
"""

import math

from townsfolk import FRONT, HIP, arm, beard, body, eyes, hair_cap, head_of, legs, skull, townsperson

WHITE = "pillowWhite"
GOLD = "crownGoldLight"


def cog(m, radius, thick, colour, teeth=8):
    """A cogwheel that lies flat, its middle at the origin."""
    m.cylinder(radius, thick, 10).paint(colour)
    for i in range(teeth):
        a = math.tau * i / teeth
        m.box(radius * 0.42, thick, radius * 0.42).turn(math.degrees(a)).at(math.sin(a) * radius, 0, math.cos(a) * radius).paint(colour)


def buttons(m, z, rows=(0.12, 0.27, 0.42), pairs=(-0.11, 0.11)):
    for y in rows:
        for x in pairs:
            m.box(0.06, 0.06, 0.04).at(x, HIP + y, z).paint(GOLD)


def lenses(m, y, z, wide=0.1):
    """A pair of brass goggles, pushed up or on."""
    m.box(0.56, 0.06, 0.54).at(0, y + 0.02, -0.02).paint("bootLeatherDark")
    for x in (-0.12, 0.12):
        m.box(wide * 1.6, 0.14, 0.05).at(x, y - 0.02, z).paint("crownGold")
        m.box(wide, 0.08, 0.03).at(x, y + 0.01, z + 0.03).paint("glassPale")


@townsperson("pippa-callow")
def pippa(m, v):
    """Pippa Callow, who meets the boats: a long red coat with two rows of buttons, a sash, and a brass speaking horn."""
    legs(m, "clothNavy", "bootLeatherDark", leg=0.17)
    m.lathe([(0.35, 0.36), (0.28, HIP + 0.1)], 9).paint("feltRed")
    m.lathe([(0.36, 0.36), (0.35, 0.42)], 9).paint(GOLD)
    body(m, "feltRed", width=0.52, depth=0.32, belt="bootLeatherDark")
    buttons(m, 0.17)
    m.box(0.12, 0.62, 0.36).at(0, HIP - 0.01, 0).tilt(z=36).paint(WHITE)
    arm(m, -1, "feltRed", "skinMid", width=0.54, forward=8, bend=18)
    hand = arm(m, 1, "feltRed", "skinMid", width=0.54, forward=42, bend=62)
    with hand, m.group() as horn:
        m.lathe([(0.04, 0), (0.06, 0.26), (0.17, 0.46), (0.19, 0.48)], 9).paint("crownGold")
        m.lathe([(0.2, 0.46), (0.2, 0.5)], 9).paint(GOLD)
    horn.at(0, -0.32, 0.04).tilt(x=92)


@head_of("pippa-callow")
def pippa_head(m, v):
    skull(m, "skinMid")
    eyes(m)
    hair_cap(m, "hairDark", back=0.3)
    m.ball(0.13).at(0, 0.12, -0.33).paint("hairDark")
    m.cylinder(0.28, 0.13, 10).at(0, 0.41, -0.02).paint("feltRed")
    m.cylinder(0.31, 0.06, 10).at(0, 0.53, -0.02).paint("feltRed")
    m.cylinder(0.285, 0.05, 10).at(0, 0.41, -0.02).paint(GOLD)
    m.box(0.36, 0.04, 0.17).at(0, 0.4, 0.28).paint("bootLeatherDark")
    m.box(0.1, 0.1, 0.04).at(0, 0.45, 0.27).paint(GOLD)


@townsperson("thaddeus")
def thaddeus(m, v):
    """Thaddeus Ratchet, who winds the crane: a broad man in green with his sleeves up and a key as long as his leg."""
    legs(m, "bogWood", "bootLeatherDark", leg=0.22)
    body(m, WHITE, width=0.66, depth=0.44)
    # A waistcoat, and a watch chain across all of it.
    for x in (-0.21, 0.21):
        m.box(0.25, 0.52, 0.47).at(x, HIP + 0.02, 0).paint("shoreLeafDark")
    m.box(0.68, 0.1, 0.47).at(0, HIP - 0.02, 0).paint("bootLeather")
    for i in range(5):
        m.box(0.06, 0.05, 0.03).at(-0.16 + i * 0.08, HIP + 0.24 - 0.05 * (1 - abs(i - 2) / 2), 0.245).paint(GOLD)
    arm(m, -1, WHITE, "skinDark", width=0.68, thick=0.18, forward=12, bend=22)
    hand = arm(m, 1, WHITE, "skinDark", width=0.68, thick=0.18, forward=24, bend=40)
    with hand, m.group() as key:
        m.cylinder(0.05, 0.95, 7).paint("crownGold")
        m.box(0.24, 0.2, 0.06).at(0.12, 0.02, 0).paint("crownGold")
        for s in (-1, 1):
            m.cylinder(0.17, 0.07, 9).tilt(x=90).at(s * 0.17, 1.02, 0.035).paint(GOLD)
            m.cylinder(0.08, 0.09, 7).tilt(x=90).at(s * 0.17, 1.02, 0.045).paint("iron")
    key.at(0, -0.36, 0.05).tilt(x=104)


@head_of("thaddeus")
def thaddeus_head(m, v):
    skull(m, "skinDark")
    eyes(m)
    hair_cap(m, "hairGrey", back=0.2)
    beard(m, "hairGrey")
    m.cylinder(0.3, 0.09, 10).at(0, 0.41, -0.02).paint("shoreLeafDark")
    m.lathe([(0.34, 0), (0.33, 0.07), (0.0, 0.16)], 10).at(0, 0.48, -0.02).paint("shoreLeafDark")
    m.box(0.36, 0.05, 0.16).at(0, 0.42, 0.29).paint("bootLeatherDark")
    # An ear trumpet, since she is always about to say something.
    with m.group() as trumpet:
        m.lathe([(0.02, 0), (0.04, 0.12), (0.12, 0.24)], 8).paint(GOLD)
    trumpet.at(0.28, 0.16, 0).tilt(z=-68)


@townsperson("araminta")
def araminta(m, v):
    """Araminta Spindle, who sells what comes apart: a leather apron full of tools, copper sleeves, and a rod in two halves."""
    legs(m, "clothTeal", "bootLeather", leg=0.17)
    m.lathe([(0.36, 0.2), (0.27, HIP + 0.08)], 9).paint("clothTeal")
    body(m, "clothTeal", width=0.54, depth=0.32)
    m.box(0.44, 0.9, 0.05).at(0, 0.24, 0.19).paint("bootLeather")
    m.box(0.52, 0.09, 0.38).at(0, HIP - 0.02, 0).paint("bootLeatherDark")
    for i, colour in enumerate((GOLD, "fishSilver", "feltRed", GOLD)):
        m.box(0.045, 0.2, 0.05).at(-0.16 + i * 0.105, HIP - 0.06, 0.225).paint(colour)
    m.box(0.4, 0.16, 0.06).at(0, HIP - 0.18, 0.21).paint("bootLeatherDark")
    hand = arm(m, -1, "clothTeal", "skinLight", width=0.56, forward=44, bend=52)
    with hand, m.group() as half:
        m.cylinder(0.03, 0.6, 6).at(0, -0.1, 0).paint("boxWood")
        m.cylinder(0.06, 0.1, 6).at(0, 0.44, 0).paint(GOLD)
    half.at(0, -0.34, 0.04).tilt(x=70)
    hand = arm(m, 1, "clothTeal", "skinLight", width=0.56, forward=44, bend=52)
    with hand, m.group() as gear:
        cog(m, 0.12, 0.06, "crownGold")
    gear.at(0, -0.38, 0.06).tilt(x=60)


@head_of("araminta")
def araminta_head(m, v):
    skull(m, "skinLight")
    eyes(m)
    hair_cap(m, "hairGinger", back=0.34)
    for x, y, z, r in ((-0.2, 0.46, -0.16, 0.15), (0.18, 0.48, -0.18, 0.16), (0.0, 0.52, -0.02, 0.15)):
        m.ball(r).at(x, y - r * 0.6, z).paint("hairGinger")
    lenses(m, 0.36, FRONT + 0.02)
    # Two pencils and a screwdriver live in it.
    for x, colour, lean in ((-0.12, "lampYellow", 30), (0.02, "feltRed", -14), (0.14, GOLD, -38)):
        m.box(0.04, 0.3, 0.04).at(x, 0.52, -0.14).tilt(z=lean).paint(colour)
    m.box(0.07, 0.05, 0.03).at(-0.13, 0.12, FRONT + 0.01).paint("iron")


@townsperson("bartle-tock")
def bartle(m, v):
    """Bartle Tock, who keeps the hours: thin, in a tail coat of plum, a watch in each hand that agree."""
    legs(m, "clothGrey", "bootLeatherDark", leg=0.14)
    body(m, "slateViolet", width=0.46, depth=0.28)
    m.box(0.2, 0.46, 0.04).at(0, HIP + 0.08, 0.14).paint(WHITE)
    for x in (-0.13, 0.13):
        m.box(0.17, 0.5, 0.07).at(x, HIP - 0.44, -0.14).tilt(x=-6).paint("slateViolet")
    m.box(0.16, 0.08, 0.06).at(0, HIP + 0.48, 0.16).paint("feltRed")
    for i in range(3):
        m.box(0.04, 0.04, 0.03).at(0, HIP + 0.13 + i * 0.12, 0.165).paint(GOLD)
    for side, bend in ((-1, 74), (1, 66)):
        hand = arm(m, side, "slateViolet", "skinTan", width=0.48, forward=32, bend=bend)
        with hand, m.group() as watch:
            m.cylinder(0.12, 0.05, 10).tilt(x=90).paint("crownGold")
            m.cylinder(0.09, 0.06, 10).tilt(x=90).at(0, 0, 0.012).paint(WHITE)
            m.box(0.02, 0.07, 0.02).at(0, 0, 0.066).paint("eye")
            m.box(0.05, 0.05, 0.04).at(0, 0.12, 0.02).paint(GOLD)
        watch.at(0, -0.4, 0.06).tilt(x=20)


@head_of("bartle-tock")
def bartle_head(m, v):
    skull(m, "skinTan")
    eyes(m)
    hair_cap(m, WHITE, back=0.26)
    # Two tufts that point at ten to two, and small round spectacles.
    for s in (-1, 1):
        m.box(0.24, 0.12, 0.2).at(s * 0.3, 0.3, -0.06).tilt(z=s * 34).paint(WHITE)
        m.box(0.13, 0.12, 0.03).at(s * 0.1, 0.16, FRONT + 0.02).paint(GOLD)
        m.box(0.08, 0.07, 0.03).at(s * 0.1, 0.185, FRONT + 0.03).paint("glassPale")
    m.box(0.1, 0.16, 0.05).at(0, -0.02, FRONT + 0.01).paint(WHITE)
    m.cylinder(0.3, 0.04, 10).at(0, 0.41, -0.04).paint("slateViolet")
    m.cylinder(0.21, 0.3, 10).at(0, 0.44, -0.04).paint("slateViolet")
    m.cylinder(0.215, 0.07, 10).at(0, 0.46, -0.04).paint("crownGold")


@townsperson("goodwin-latch")
def goodwin(m, v):
    """Goodwin Latch, who minds the bridge: large, in canvas blue, with a bell in one hand and a flag in the other."""
    legs(m, "bootLeather", "bootLeatherDark", leg=0.2)
    m.lathe([(0.37, 0.44), (0.32, HIP + 0.1)], 9).paint("canvasBlue")
    body(m, "canvasBlue", width=0.62, depth=0.4, belt="bootLeatherDark")
    buttons(m, 0.21, pairs=(0.0,))
    m.box(0.68, 0.14, 0.46).at(0, HIP + 0.5, 0).paint("lampYellow")
    m.box(0.13, 0.42, 0.08).at(0.14, HIP + 0.14, 0.2).tilt(z=6).paint("lampYellow")
    hand = arm(m, -1, "canvasBlue", "skinMid", width=0.64, thick=0.17, forward=30, bend=70)
    with hand, m.group() as bell:
        m.lathe([(0.15, 0), (0.12, 0.08), (0.07, 0.17), (0.0, 0.2)], 9).paint(GOLD)
        m.cylinder(0.03, 0.16, 6).at(0, 0.18, 0).paint("boxWoodDark")
    bell.at(0, -0.52, 0.06)
    hand = arm(m, 1, "canvasBlue", "skinMid", width=0.64, thick=0.17, forward=26, bend=52)
    with hand, m.group() as flag:
        m.cylinder(0.025, 1.1, 6).at(0, -0.3, 0).paint("woodPale")
        m.box(0.03, 0.3, 0.42).at(0, 0.48, 0.21).paint("leavesLight")
    flag.at(0, -0.34, 0.04).tilt(x=66)


@head_of("goodwin-latch")
def goodwin_head(m, v):
    skull(m, "skinMid")
    eyes(m)
    hair_cap(m, "hairDark", back=0.22)
    for s in (-1, 1):
        m.box(0.1, 0.24, 0.14).at(s * 0.26, 0.06, 0.1).paint("hairDark")
    m.box(0.2, 0.05, 0.04).at(0, 0.1, FRONT + 0.01).paint("hairDark")
    m.box(0.56, 0.16, 0.54).at(0, 0.38, -0.02).paint("canvasBlue")
    m.box(0.58, 0.05, 0.56).at(0, 0.38, -0.02).paint("lampYellow")
    m.box(0.4, 0.04, 0.18).at(0, 0.37, 0.3).paint("bootLeatherDark")


@townsperson("fernanda-dew")
def fernanda(m, v):
    """Fernanda Dew, who waters the palms: a long green coat, a cream apron with a deep pocket, and a copper can with a very thin spout."""
    legs(m, "clothNavy", "bootLeatherDark", leg=0.17)
    m.lathe([(0.37, 0.3), (0.27, HIP + 0.1)], 9).paint("leavesLight")
    body(m, "leavesLight", width=0.5, depth=0.32, belt="bootLeather")
    m.box(0.36, 0.72, 0.06).at(0, 0.38, 0.27).tilt(x=-7).paint(WHITE)
    m.box(0.24, 0.16, 0.05).at(0, 0.58, 0.31).paint("woodPale")
    for x in (-0.06, 0.05):
        m.box(0.05, 0.16, 0.03).at(x, 0.66, 0.34).paint("palmLeaf")
    m.box(0.44, 0.12, 0.36).at(0, HIP + 0.5, 0).paint(WHITE)
    arm(m, -1, "leavesLight", "skinDark", width=0.52, forward=14, bend=30)
    hand = arm(m, 1, "leavesLight", "skinDark", width=0.52, forward=30, bend=58)
    with hand, m.group() as can:
        m.lathe([(0.17, 0), (0.17, 0.26), (0.12, 0.32)], 9).paint("rustStone")
        m.lathe([(0.18, 0.05), (0.18, 0.09)], 9).paint(GOLD)
        m.box(0.04, 0.05, 0.42).at(0, 0.2, 0.32).tilt(x=-32).paint("rustStone")
        m.box(0.1, 0.1, 0.05).at(0, 0.33, 0.52).paint(GOLD)
        m.box(0.04, 0.04, 0.3).at(0, 0.4, -0.04).paint(GOLD)
    can.tilt(x=88).at(0, -0.36, -0.44)


@head_of("fernanda-dew")
def fernanda_head(m, v):
    skull(m, "skinDark")
    eyes(m)
    hair_cap(m, "hairDark", back=0.26)
    m.ball(0.17).at(0, 0.44, -0.16).paint("hairDark")
    # A leaf that she has forgotten there.
    m.box(0.07, 0.03, 0.3).at(0.12, 0.52, -0.06).turn(30).tilt(z=12).paint("palmLeaf")
    for x in (-0.29, 0.29):
        m.box(0.04, 0.09, 0.05).at(x, -0.04, 0.04).paint(GOLD)


@townsperson("dot-ember")
def dot(m, v):
    """Dot Ember, who is nine: an engine driver's blue overalls, a red scarf, and a slate with a great many strokes."""
    legs(m, "canvasBlue", "bootLeatherDark", leg=0.19)
    body(m, "blossomLight", width=0.5, depth=0.3)
    m.box(0.36, 0.42, 0.34).at(0, HIP - 0.04, 0).paint("canvasBlue")
    m.box(0.52, 0.16, 0.33).at(0, HIP - 0.06, 0).paint("canvasBlue")
    for x in (-0.14, 0.14):
        m.box(0.07, 0.28, 0.34).at(x, HIP + 0.3, 0).paint("canvasBlue")
        m.box(0.07, 0.07, 0.04).at(x, HIP + 0.29, 0.17).paint(GOLD)
    m.box(0.46, 0.14, 0.36).at(0, HIP + 0.5, 0).paint("feltRed")
    m.box(0.12, 0.32, 0.06).at(-0.14, HIP + 0.22, 0.2).tilt(z=8).paint("feltRed")
    arm(m, 1, "blossomLight", "skinDark", width=0.5, forward=120, bend=10)
    hand = arm(m, -1, "blossomLight", "skinDark", width=0.5, forward=30, bend=66)
    with hand, m.group() as slate:
        m.box(0.38, 0.05, 0.3).paint("woodPale")
        m.box(0.3, 0.06, 0.22).paint("iron")
        for i in range(5):
            m.box(0.025, 0.07, 0.13).at(-0.1 + i * 0.05, 0, 0).paint(WHITE)
    slate.at(0.05, -0.38, 0.06).tilt(x=64)


@head_of("dot-ember")
def dot_head(m, v):
    skull(m, "skinDark")
    eyes(m, height=0.12)
    hair_cap(m, "hairDark", back=0.2)
    for x in (-0.31, 0.31):
        m.ball(0.12).at(x, 0.16, -0.06).paint("hairDark")
        m.box(0.1, 0.06, 0.1).at(x * 0.88, 0.24, -0.06).paint("feltRed")
    # A driver's cap that is somebody else's size.
    m.cylinder(0.31, 0.14, 10).at(0, 0.38, -0.02).paint("canvasBlue")
    m.lathe([(0.36, 0), (0.35, 0.08), (0.0, 0.15)], 10).at(0, 0.5, -0.03).paint("canvasBlue")
    m.box(0.4, 0.05, 0.2).at(0, 0.37, 0.3).paint("bootLeatherDark")
    m.box(0.12, 0.09, 0.04).at(0, 0.42, 0.29).paint(GOLD)
    for x in (-0.14, 0.14):
        m.box(0.09, 0.05, 0.03).at(x, 0.12, FRONT + 0.01).paint("blush")
