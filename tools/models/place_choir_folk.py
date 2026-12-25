"""
The first eleven people of the Sunken Choir (task 5.25), made as those in
townsfolk.py are: a body and a head for each, facing +z. Above they are dressed
against damp, and below in blue and gold. One of them is of stone.
"""

import math

from townsfolk import FRONT, HEAD, HIP, arm, beard, body, eyes, hair_cap, head_of, legs, skull, townsperson


def robe(m, colour, hem, width=0.62, depth=0.44, low=0.1):
    """To the floor, in folds, with a band along the foot of it."""
    m.lathe([(0.4, low), (0.36, 0.5), (0.28, HIP + 0.3)], 8).scale(width / 0.72, 1, depth / 0.72).paint(colour)
    m.lathe([(0.41, low), (0.4, low + 0.1)], 8).scale(width / 0.7, 1, depth / 0.7).paint(hem)
    for x in (-0.12, 0.12):
        m.box(0.18, 0.1, 0.26).at(x, 0, 0.05).paint("bootLeatherDark")


@townsperson("compline")
def compline(m, v):
    """Keeper Compline, with a pillow under one arm and a string in the other hand, held up against the sound."""
    robe(m, "clothNavy", "choirGold")
    body(m, "clothNavy", 0.5, 0.3, belt="choirGold")
    m.box(0.54, 0.16, 0.36).at(0, 1.12, 0).paint("choirPale")
    hold = arm(m, 1, "clothNavy", "skinMid", 0.5, forward=24, bend=70)
    with hold:
        m.box(0.44, 0.3, 0.16).at(-0.06, -0.42, 0.12).paint("paintWhite")
        m.box(0.46, 0.06, 0.17).at(-0.06, -0.3, 0.12).paint("wallPink")
    up = arm(m, -1, "clothNavy", "skinMid", 0.5, forward=80, bend=40)
    with up:
        m.box(0.02, 0.7, 0.02).at(0, -0.76, 0.02).paint("choirGoldPale")
        m.box(0.07, 0.1, 0.07).at(0, -0.84, 0.02).paint("choirGold")


@head_of("compline")
def compline_head(m, v):
    skull(m, "skinMid")
    eyes(m, height=0.05)
    hair_cap(m, "hairGrey", 0.14, 0.34)
    m.box(HEAD + 0.12, 0.14, 0.52).at(0, 0.42, -0.02).paint("clothNavy")
    m.box(0.3, 0.2, 0.3).at(0, 0.54, -0.08).paint("clothNavy")
    m.box(HEAD + 0.13, 0.05, 0.53).at(0, 0.42, -0.02).paint("choirGold")


@townsperson("brasse")
def brasse(m, v):
    """Leopold Brasse: a great deal of him, in velvet, with a tape about his neck and a hand on his heart."""
    legs(m, "clothPurple", "bootLeather", leg=0.21)
    body(m, "clothPurple", 0.76, 0.52, belt="brass")
    m.box(0.3, 0.6, 0.04).at(0, 0.6, 0.27).paint("paintWhite")
    for y in (0.76, 0.94, 1.1):
        m.box(0.07, 0.07, 0.04).at(0, y, 0.3).paint("brass")
    for s in (-1, 1):
        m.box(0.08, 0.62, 0.04).at(s * 0.2, 0.6, 0.28).paint("sunGold")
    arm(m, 1, "clothPurple", "skinLight", 0.76, 0.19, forward=62, bend=100, out=-16)
    arm(m, -1, "clothPurple", "skinLight", 0.76, 0.19, forward=50, out=40, bend=20)


@head_of("brasse")
def brasse_head(m, v):
    skull(m, "skinLight")
    eyes(m, y=0.29)
    hair_cap(m, "hairBrown", 0.16, 0.2)
    m.box(0.42, 0.08, 0.06).at(0, 0.12, FRONT + 0.03).paint("hairBrown")
    for s in (-1, 1):
        m.box(0.12, 0.06, 0.05).tilt(z=s * 34).at(s * 0.25, 0.17, FRONT + 0.03).paint("hairBrown")
        m.box(0.09, 0.05, 0.03).at(s * 0.17, 0.13, FRONT).paint("blush")
    m.box(HEAD + 0.1, 0.1, 0.5).tilt(z=8).at(0.04, 0.46, 0).paint("canvasRed")


@townsperson("gasp")
def gasp(m, v):
    """Augustin Gasp, long and thin, with a jar on every loop of his belt and one held up to the light."""
    legs(m, "stormSlateDark", "bootLeatherDark", leg=0.15)
    body(m, "clothTeal", 0.42, 0.28, belt="bootLeather")
    for i in range(4):
        x = -0.21 + i * 0.14
        m.box(0.11, 0.18, 0.1).at(x, 0.44, 0.17).paint("lampSky")
        m.box(0.12, 0.05, 0.11).at(x, 0.6, 0.17).paint(("choirWeedLight", "sunGold", "mapleOrange", "choirPale")[i])
    held = arm(m, 1, "clothTeal", "skinDark", 0.42, 0.13, forward=110, bend=30)
    with held:
        m.box(0.16, 0.22, 0.16).at(0, -0.56, 0.04).paint("lampSky")
        m.box(0.12, 0.05, 0.12).at(0, -0.6, 0.04).paint("rope")
    arm(m, -1, "clothTeal", "skinDark", 0.42, 0.13, forward=6, bend=20)


@head_of("gasp")
def gasp_head(m, v):
    skull(m, "skinDark")
    eyes(m, height=0.12)
    hair_cap(m, "hairGrey", 0.1, 0.16)
    # He breathes in, and his cheeks show it.
    for s in (-1, 1):
        m.box(0.12, 0.14, 0.08).at(s * 0.18, 0.05, FRONT).paint("skinTan")
    m.box(0.09, 0.09, 0.04).at(0, 0.06, FRONT + 0.02).paint("inkRed")
    m.box(HEAD + 0.12, 0.05, 0.5).at(0, 0.46, 0).paint("copperGreen")
    m.lathe([(0.24, 0), (0.18, 0.26), (0.0, 0.34)], 8).at(0, 0.5, 0).paint("copperGreen")


@townsperson("margery")
def margery(m, v):
    """Margery Thwaite with her coat done up, and both bags in her hands. They have been there for eleven years."""
    legs(m, "bootStitch", "bootLeather", leg=0.17)
    m.box(0.58, 0.7, 0.42).at(0, 0.3, 0).paint("canvasRed")
    body(m, "canvasRed", 0.54, 0.36)
    m.box(0.6, 0.12, 0.44).at(0, 0.3, 0).paint("roofDark")
    m.box(0.36, 0.14, 0.42).at(0, 1.16, 0).paint("paintWhite")
    for y in (0.5, 0.72, 0.94):
        m.box(0.07, 0.07, 0.03).at(0, y, 0.21).paint("brass")
    for s in (-1, 1):
        hand = arm(m, s, "canvasRed", "skinLight", 0.54, forward=4, out=10)
        with hand:
            m.box(0.2, 0.34, 0.5).at(s * 0.02, -0.74, 0).paint(("bootLeather", "clothTeal")[s > 0])
            m.box(0.22, 0.06, 0.52).at(s * 0.02, -0.58, 0).paint("bootLeatherDark")


@head_of("margery")
def margery_head(m, v):
    skull(m, "skinLight")
    eyes(m, height=0.08)
    hair_cap(m, "hairGrey", 0.18, 0.3)
    m.box(HEAD + 0.14, 0.05, 0.54).at(0, 0.44, 0).paint("roofDark")
    m.box(0.34, 0.16, 0.34).at(0, 0.48, 0).paint("canvasRed")
    m.box(0.08, 0.3, 0.05).tilt(z=-24).at(0.2, 0.5, 0.1).paint("paintWhite")
    # Her head is already turned to the verse.
    m.box(0.12, 0.03, 0.03).at(0.02, 0.1, FRONT).paint("inkRed")


@townsperson("keel")
def keel(m, v):
    """Drusilla Keel: an apron to her chin, sleeves up, and both hands held as if around something small."""
    legs(m, "canvasBlue", "bootLeatherDark")
    body(m, "choirPale", 0.56, 0.34)
    m.box(0.5, 0.86, 0.05).at(0, 0.36, 0.19).paint("canvasBlue")
    m.box(0.3, 0.2, 0.05).at(0, 1.02, 0.19).paint("canvasBlue")
    for s in (-1, 1):
        m.box(0.12, 0.12, 0.04).at(s * 0.12, 0.6, 0.23).paint("fishSilver")
        arm(m, s, "choirPale", "skinTan", 0.56, 0.17, forward=58, bend=48, out=-10)


@head_of("keel")
def keel_head(m, v):
    skull(m, "skinTan")
    eyes(m, y=0.28, height=0.13)
    # Her brows go up in the middle.
    for s in (-1, 1):
        m.box(0.12, 0.03, 0.03).tilt(z=s * -20).at(s * 0.12, 0.33, FRONT + 0.01).paint("hairDark")
    hair_cap(m, "hairDark", 0.16, 0.24)
    m.box(HEAD + 0.08, 0.12, 0.46).at(0, 0.42, 0).paint("sunGold")
    m.box(0.2, 0.18, 0.14).at(0.1, 0.5, 0.12).paint("sunGold")


@townsperson("stopp")
def stopp(m, v):
    """Ludovic Stopp: narrow, buttoned to the neck, with four tuning forks in his pocket and one in his hand."""
    legs(m, "voidBlack", "hairDark", leg=0.16)
    body(m, "choirDeep", 0.44, 0.28)
    m.box(0.46, 0.4, 0.3).at(0, 0.36, -0.01).paint("choirDeep")
    for y in (0.6, 0.76, 0.92, 1.08):
        m.box(0.05, 0.05, 0.03).at(0, y, 0.15).paint("choirGold")
    for i in range(4):
        m.box(0.03, 0.16, 0.03).at(0.08 + i * 0.04, 0.94, 0.16).paint("choirGoldPale")
    fork = arm(m, -1, "choirDeep", "skinLight", 0.44, 0.13, forward=96, bend=60)
    with fork:
        m.box(0.04, 0.2, 0.04).at(0, -0.56, 0.02).paint("choirGoldPale")
        for s in (-1, 1):
            m.box(0.03, 0.22, 0.03).at(s * 0.05, -0.76, 0.02).paint("choirGoldPale")
    arm(m, 1, "choirDeep", "skinLight", 0.44, 0.13, forward=8, bend=80)


@head_of("stopp")
def stopp_head(m, v):
    skull(m, "skinLight")
    eyes(m, height=0.05)
    hair_cap(m, "hairDark", 0.1, 0.18)
    m.box(0.5, 0.05, 0.12).at(0, 0.42, FRONT - 0.03).paint("hairDark")
    # One ear is nearer to you than the other, always.
    m.box(0.06, 0.2, 0.16).at(0.27, 0.12, 0).paint("skinMid")
    m.box(0.05, 0.12, 0.1).at(-0.26, 0.16, 0).paint("skinMid")
    m.box(0.14, 0.03, 0.03).tilt(z=8).at(0, 0.08, FRONT).paint("inkRed")


@townsperson("mopp")
def mopp(m, v):
    """Eustace Mopp, old and bent, in a verger's gown, with a broom that is down to its last straws."""
    robe(m, "clothPurple", "paneAmber", 0.6, 0.46)
    body(m, "clothPurple", 0.5, 0.32)
    m.box(0.14, 0.8, 0.04).at(0, 0.44, 0.2).paint("choirWhite")
    for s in (-1, 1):
        hand = arm(m, s, "clothPurple", "skinTan", 0.5, forward=46, bend=34)
        if s > 0:
            with hand:
                with m.group() as broom:
                    m.box(0.06, 1.5, 0.06).at(0, -0.9, 0).paint("woodPale")
                    m.box(0.36, 0.2, 0.12).at(0, -1.06, 0).paint("thatch")
                broom.tilt(x=80).at(0, -0.24, 0)


@head_of("mopp")
def mopp_head(m, v):
    skull(m, "skinTan")
    eyes(m, height=0.06)
    beard(m, "hairGrey", 0.34)
    for s in (-1, 1):
        m.box(0.12, 0.18, 0.3).at(s * 0.25, 0.18, -0.06).paint("hairGrey")
        m.box(0.14, 0.05, 0.05).at(s * 0.11, 0.31, FRONT + 0.02).paint("hairGrey")


def chorister(m, trim):
    robe(m, "choirWhite", trim, 0.56, 0.42)
    body(m, "choirWhite", 0.46, 0.3)
    m.box(0.5, 0.12, 0.34).at(0, 1.14, 0).paint(trim)
    for s in (-1, 1):
        hand = arm(m, s, "choirWhite", "skinMid", 0.46, forward=48, bend=62, out=-8)
        if s > 0:
            with hand:
                m.box(0.3, 0.05, 0.26).tilt(x=-20).at(-0.1, -0.42, 0.06).paint(trim)


@townsperson("cecily")
def cecily(m, v):
    """Cecily Round, in white with a rose band, her book open at the only note she needs."""
    chorister(m, "paneRose")


@head_of("cecily")
def cecily_head(m, v):
    skull(m, "skinMid")
    eyes(m)
    hair_cap(m, "hairGinger", 0.16, 0.3)
    for s in (-1, 1):
        m.ball(0.15, 1).at(s * 0.3, 0.28, -0.04).paint("hairGinger")
        m.box(0.08, 0.05, 0.03).at(s * 0.16, 0.13, FRONT).paint("blush")
    m.box(0.14, 0.14, 0.04).at(0, 0.03, FRONT).paint("inkRed")


@townsperson("cyril")
def cyril(m, v):
    """Cyril Round, in white with a blue band. He breathes in as she breathes out."""
    chorister(m, "paneBlue")


@head_of("cyril")
def cyril_head(m, v):
    skull(m, "skinMid")
    eyes(m, height=0.04)
    hair_cap(m, "hairGinger", 0.14, 0.16)
    m.box(0.3, 0.12, 0.3).tilt(z=12).at(0.05, 0.5, 0).paint("hairGinger")
    m.box(0.18, 0.17, 0.04).at(0, 0.01, FRONT).paint("inkRed")
    m.box(0.12, 0.05, 0.05).at(0, 0.12, FRONT).paint("paintWhite")


@townsperson("third-voice")
def third_voice(m, v):
    """The Third Voice: of stone like all the others, and smaller, with its hands folded and its shoulders up."""
    m.box(0.78, 0.14, 0.78).paint("choirShade")
    m.box(0.68, 0.06, 0.68).at(0, 0.14, 0).paint("choirGold")
    m.lathe([(0.36, 0.2), (0.3, 0.6), (0.24, 1.0), (0.28, 1.2), (0.16, 1.3)], 8).paint("choirWhite")
    for i in range(6):
        a = i / 6 * math.tau
        m.box(0.07, 0.7, 0.07).at(0.32 * math.sin(a), 0.2, 0.32 * math.cos(a)).paint("choirPale")
    for s in (-1, 1):
        m.box(0.16, 0.5, 0.18).tilt(x=-40, z=s * 20).at(s * 0.27, 0.8, 0.02).paint("choirPale")
    m.box(0.26, 0.16, 0.16).at(0, 0.74, 0.28).paint("choirWhite")
    m.box(0.24, 0.05, 0.2).at(0.1, 1.2, 0.1).paint("choirWeedLight")


@head_of("third-voice")
def third_voice_head(m, v):
    skull(m, "choirWhite")
    eyes(m, y=0.22, height=0.04)
    m.box(HEAD + 0.08, 0.3, 0.5).at(0, 0.24, -0.05).paint("choirPale")
    m.box(0.1, 0.03, 0.03).at(0, 0.07, FRONT).paint("choirDeep")
    m.lathe([(0.32, 0), (0.32, 0.06)], 8).at(0, 0.56, -0.04).paint("choirGold")


@townsperson("gervase")
def gervase(m, v):
    """Gervase Clapp: a scorched apron, a hammer, and bells for buttons, not one of which he will let ring."""
    legs(m, "clothGrey", "post", leg=0.22)
    body(m, "foundryBrick", 0.64, 0.4, belt="bootLeather")
    m.box(0.56, 0.9, 0.05).at(0, 0.28, 0.23).paint("bootLeather")
    m.box(0.3, 0.2, 0.06).at(0.08, 0.5, 0.24).paint("voidBlack")
    for x in (-0.2, 0, 0.2):
        m.lathe([(0.06, 0), (0.05, 0.05), (0.02, 0.09)], 6).at(x, 1.08, 0.28).paint("choirGoldPale")
    hand = arm(m, -1, "foundryBrick", "skinDark", 0.64, 0.2, forward=20, bend=30)
    with hand:
        m.box(0.06, 0.5, 0.06).at(0, -0.62, 0.06).paint("woodPale")
        m.box(0.26, 0.16, 0.16).at(0, -0.7, 0.06).paint("iron")
    arm(m, 1, "foundryBrick", "skinDark", 0.64, 0.2, forward=90, bend=80, out=-6)


@head_of("gervase")
def gervase_head(m, v):
    skull(m, "skinDark")
    eyes(m, height=0.07)
    m.box(0.5, 0.2, 0.1).at(0, 0.0, FRONT - 0.02).paint("hairDark")
    m.box(0.24, 0.05, 0.05).at(0, 0.15, FRONT + 0.03).paint("hairDark")
    m.box(HEAD + 0.06, 0.1, 0.46).at(0, 0.4, 0).paint("canvasRed")
    m.box(0.12, 0.1, 0.12).at(0.24, 0.36, -0.2).paint("canvasRed")
    # His hand stands behind his ear, so there is something to hold it to.
    m.box(0.07, 0.2, 0.18).at(0.27, 0.14, 0).paint("skinTan")
