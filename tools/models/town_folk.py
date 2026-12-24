"""
The people of task 5.115.1, made as those in townsfolk.py are: the keepers of the
seven inns, and on Lanternquay the postman, the one who knows it all and the
harbourmaster, who is not in.
"""

import math

from townsfolk import FRONT, HEAD, HIP, arm, beard, body, eyes, hair_cap, head_of, legs, sitting, skull, townsperson


def skirt(m, colour, hem=0.12, wide=0.56, deep=0.42, apron=None):
    """A long skirt from the waist to a hand over the ground, with an apron if there is one."""
    m.box(wide, HIP - hem + 0.02, deep).at(0, hem, 0).paint(colour)
    if apron:
        m.box(wide - 0.14, HIP - hem - 0.08, 0.04).at(0, hem + 0.06, deep / 2 + 0.01).paint(apron)


def folded(m, colours, wide=0.36, deep=0.3, high=0.09):
    """A pile of folded cloth, from its foot up."""
    for i, colour in enumerate(colours):
        m.box(wide - (i % 2) * 0.03, high, deep).at(0, i * high, 0).paint(colour)


# --- The innkeeper of Lanternquay ------------------------------------------------


@townsperson("bettany")
def bettany(m, v):
    """Bettany Cope: broad and soft, sleeves rolled, a pile of blankets on one arm and one more on that."""
    legs(m, "canvas", "paintRed", leg=0.2)
    skirt(m, "clothNavy", wide=0.64, deep=0.46, apron="paintWhite")
    body(m, "wallBlue", width=0.56, depth=0.38, belt="paintWhite")
    m.box(0.36, 0.34, 0.04).at(0, HIP + 0.1, 0.2).paint("paintWhite")
    # Pegs along the bib, for the ones that must be aired.
    for x in (-0.12, 0.0, 0.12):
        m.box(0.04, 0.11, 0.05).at(x, HIP + 0.36, 0.21).paint("woodPale")
    arm(m, 1, "wallBlue", "skinMid", width=0.56, forward=36, bend=54)
    arm(m, -1, "wallBlue", "skinMid", width=0.56, forward=36, bend=54)
    with m.group() as pile:
        folded(m, ("canvasBlue", "paintWhite", "roofBlue", "clothMustard"), wide=0.6, deep=0.34)
        m.box(0.62, 0.07, 0.1).at(0, 0.28, 0.13).paint("sunGold")
    pile.at(0, 0.82, 0.37)


@head_of("bettany")
def bettany_head(m, v):
    skull(m, "skinMid")
    eyes(m)
    for x in (-0.15, 0.15):
        m.box(0.09, 0.06, 0.02).at(x, 0.12, FRONT + 0.01).paint("blush")
    m.box(0.12, 0.03, 0.03).at(0, 0.09, FRONT).paint("coralDark")
    hair_cap(m, "hairGinger")
    # A nightcap by day, to be ready.
    m.box(HEAD + 0.08, 0.12, 0.5).at(0, 0.42, 0).paint("paintWhite")
    m.lathe([(0.27, 0.5), (0.2, 0.66), (0.1, 0.78)], 8).paint("canvasBlue")
    m.box(0.12, 0.12, 0.26).tilt(x=-30).at(0.05, 0.68, -0.14).paint("canvasBlue")
    m.ball(0.08).at(0.06, 0.56, -0.34).paint("sunGold")


# --- The postman --------------------------------------------------------------------


@townsperson("linus")
def linus(m, v):
    """Linus Dockett: thin and upright, brass buttons, a bag that is always for others, one letter in his hand."""
    legs(m, "clothNavy", "voidBlack", leg=0.17)
    m.box(0.38, 0.05, 0.05).at(0, 0.24, 0.1).paint("canvasRed")
    body(m, "canvasBlue", width=0.46, depth=0.3, belt="post")
    m.box(0.5, 0.2, 0.34).at(0, HIP - 0.16, 0).paint("canvasBlue")
    m.box(0.09, 0.56, 0.02).at(0, HIP + 0.02, 0.155).paint("canvasRed")
    for y in (0.1, 0.24, 0.38):
        for x in (-0.1, 0.1):
            m.box(0.05, 0.05, 0.03).at(x, HIP + y, 0.155).paint("sunGold")
    # The bag on its strap, with corners looking out.
    m.box(0.07, 0.78, 0.02).tilt(z=32).at(0.2, HIP - 0.02, 0.17).paint("post")
    m.box(0.18, 0.36, 0.42).at(-0.36, 0.44, 0.02).paint("door")
    m.box(0.2, 0.16, 0.44).at(-0.36, 0.68, 0.02).paint("post")
    for z, lean in ((-0.08, 10), (0.04, -8), (0.14, 4)):
        m.box(0.03, 0.2, 0.15).tilt(z=lean).at(-0.35, 0.76, z).paint("paintWhite")
    arm(m, -1, "canvasBlue", "skinTan", width=0.46, thick=0.13, forward=4, out=16, bend=20)
    hand = arm(m, 1, "canvasBlue", "skinTan", width=0.46, thick=0.13, forward=34, bend=66)
    with hand, m.group() as letter:
        m.box(0.26, 0.18, 0.02).paint("paintWhite")
        m.box(0.06, 0.05, 0.025).at(0.08, 0.11, 0.002).paint("paintRed")
    letter.at(0, -0.42, 0.04).tilt(x=100)


@head_of("linus")
def linus_head(m, v):
    skull(m, "skinTan")
    eyes(m, y=0.25)
    m.box(0.07, 0.1, 0.08).at(0, 0.14, FRONT + 0.03).paint("skinTan")
    # A long grey moustache that goes down at the ends, as he does.
    m.box(0.26, 0.05, 0.05).at(0, 0.1, FRONT + 0.02).paint("hairGrey")
    for x in (-0.13, 0.13):
        m.box(0.06, 0.13, 0.05).at(x, 0.0, FRONT + 0.02).paint("hairGrey")
    m.box(HEAD + 0.03, 0.2, 0.1).at(0, 0.14, -0.19).paint("hairGrey")
    m.box(HEAD + 0.08, 0.16, 0.5).at(0, 0.4, 0).paint("canvasBlue")
    m.cylinder(0.3, 0.06, 9).at(0, 0.55, 0).paint("canvasBlue")
    m.box(HEAD + 0.09, 0.06, 0.51).at(0, 0.41, 0).paint("canvasRed")
    m.box(0.42, 0.04, 0.2).at(0, 0.39, 0.32).paint("voidBlack")
    m.box(0.11, 0.09, 0.03).at(0, 0.47, 0.26).paint("sunGold")


# --- The one who knows it all ---------------------------------------------------------


@townsperson("octavia")
def octavia(m, v):
    """Octavia Bunting: on a folding chair she has brought for it, a stack of books beside her, hands in her lap."""
    # The chair, striped, a little too low for her.
    for x in (-0.25, 0.25):
        m.box(0.05, 0.94, 0.05).tilt(x=-12).at(x, 0, -0.16).paint("woodPale")
        m.box(0.05, 0.62, 0.05).tilt(x=38).at(x, 0, -0.2).paint("woodPale")
    m.box(0.54, 0.05, 0.42).at(0, 0.38, -0.04).paint("canvasRed")
    for x in (-0.15, 0.15):
        m.box(0.1, 0.055, 0.43).at(x, 0.38, -0.04).paint("canvas")
    m.box(0.54, 0.26, 0.04).tilt(x=-12).at(0, 0.66, -0.31).paint("canvasRed")
    sitting(m, "clothPurple", "post", leg=0.19)
    m.box(0.52, 0.22, 0.5).at(0, 0.42, 0.14).paint("clothPurple")
    m.box(0.5, 0.3, 0.12).at(0, 0.16, 0.36).paint("clothPurple")
    with m.group() as top:
        body(m, "clothPurple", width=0.48, depth=0.32)
        m.box(0.5, 0.1, 0.34).at(0, HIP + 0.44, 0).paint("clothMustard")
        # Beads, and a pencil behind nothing in particular.
        for i in range(5):
            m.ball(0.035).at(-0.12 + i * 0.06, HIP + 0.34 - 0.03 * (2 - abs(i - 2)), 0.17).paint("sunGold")
        arm(m, 1, "clothPurple", "skinDark", width=0.48, thick=0.14, forward=30, bend=52)
        arm(m, -1, "clothPurple", "skinDark", width=0.48, thick=0.14, forward=30, bend=52)
        m.box(0.32, 0.05, 0.24).at(0, HIP + 0.05, 0.36).paint("paintWhite")
        m.box(0.02, 0.055, 0.25).at(0, HIP + 0.05, 0.36).paint("inkIndigo")
    top.at(0, -0.24, 0)
    # What she knows already.
    for i, colour in enumerate(("roofDark", "clothTeal", "clothMustard", "clothNavy", "canvasRed", "pine")):
        m.box(0.36, 0.09, 0.27).turn((i * 37) % 25 - 12).at(0.56, i * 0.09, 0.02).paint(colour)
        m.box(0.34, 0.05, 0.28).turn((i * 37) % 25 - 12).at(0.56, i * 0.09 + 0.02, 0.025).paint("paintWhite")
    m.stands(0.8, 0.8)


@head_of("octavia")
def octavia_head(m, v):
    skull(m, "skinDark")
    eyes(m)
    # Large round glasses.
    for x in (-0.115, 0.115):
        m.cylinder(0.105, 0.03, 9).tilt(x=90).at(x, 0.24, FRONT).paint("sunGold")
        m.cylinder(0.08, 0.035, 9).tilt(x=90).at(x, 0.24, FRONT + 0.005).paint("ice")
        m.box(0.05, 0.08, 0.03).at(x, 0.2, FRONT + 0.03).paint("eye")
    m.box(0.07, 0.025, 0.03).at(0, 0.24, FRONT + 0.02).paint("sunGold")
    m.box(0.1, 0.03, 0.03).at(0, 0.08, FRONT).paint("coralDark")
    # White hair piled up as high as it goes, with a pencil through it.
    hair_cap(m, "hairGrey", back=0.24)
    m.ball(0.23).scale(1.05, 1, 0.95).at(0, 0.44, -0.03).paint("hairGrey")
    m.ball(0.14).at(0, 0.8, -0.04).paint("hairGrey")
    m.box(0.62, 0.035, 0.035).tilt(z=16).at(0, 0.8, 0.02).paint("coralOrange")
    m.box(0.07, 0.037, 0.037).tilt(z=16).at(-0.31, 0.71, 0.02).paint("voidBlack")


# --- The harbourmaster, who is not in ----------------------------------------------------


@townsperson("cuthbert")
def cuthbert(m, v):
    """Cuthbert Pell: a large man making himself small against his own back wall, a rubber stamp in his fist."""
    legs(m, "clothNavy", "voidBlack", leg=0.22)
    body(m, "clothNavy", width=0.62, depth=0.44)
    m.box(0.66, 0.24, 0.48).at(0, HIP - 0.2, 0).paint("clothNavy")
    m.box(0.67, 0.05, 0.49).at(0, HIP - 0.21, 0).paint("sunGold")
    m.box(0.2, 0.5, 0.02).at(0, HIP + 0.06, 0.225).paint("paintWhite")
    for y in (0.08, 0.22, 0.36):
        for x in (-0.15, 0.15):
            m.box(0.05, 0.05, 0.03).at(x, HIP + y, 0.225).paint("sunGold")
    # Shoulder boards, a chain, and the key of a harbour that has no gate.
    for x in (-0.3, 0.3):
        m.box(0.22, 0.05, 0.3).at(x, HIP + 0.58, 0).paint("sunGold")
    m.box(0.42, 0.04, 0.03).tilt(z=-14).at(0, HIP + 0.3, 0.24).paint("brass")
    m.box(0.05, 0.16, 0.03).at(0.24, HIP + 0.1, 0.24).paint("brass")
    # Both arms up before him, as one holds on to a ledge.
    arm(m, 1, "clothNavy", "skinLight", width=0.62, thick=0.17, forward=48, bend=84)
    hand = arm(m, -1, "clothNavy", "skinLight", width=0.62, thick=0.17, forward=40, bend=92)
    with hand, m.group() as stamp:
        m.cylinder(0.04, 0.12, 6).at(0, 0.05, 0).paint("trunk")
        m.box(0.16, 0.06, 0.12).paint("canvasRed")
    stamp.at(0, -0.4, 0).tilt(x=120)


@head_of("cuthbert")
def cuthbert_head(m, v):
    skull(m, "skinLight")
    eyes(m, y=0.28, height=0.12)
    # Eyebrows as high as they go.
    for x, lean in ((-0.12, -16), (0.12, 16)):
        m.box(0.13, 0.04, 0.04).tilt(z=lean).at(x, 0.36, FRONT).paint("hairBrown")
    m.box(0.09, 0.08, 0.08).at(0, 0.15, FRONT + 0.03).paint("blush")
    for side in (-1, 1):
        m.box(0.09, 0.26, 0.2).at(side * 0.225, 0.03, 0.06).paint("hairBrown")
    m.box(HEAD + 0.02, 0.2, 0.1).at(0, 0.16, -0.19).paint("hairBrown")
    m.cylinder(0.33, 0.1, 10).at(0, 0.5, 0).paint("paintWhite")
    m.box(HEAD + 0.06, 0.12, 0.48).at(0, 0.41, 0).paint("clothNavy")
    m.box(0.42, 0.04, 0.2).at(0, 0.4, 0.31).paint("voidBlack")
    m.box(0.12, 0.13, 0.03).at(0, 0.46, 0.27).paint("sunGold")


# --- The keepers of the other inns ----------------------------------------------------------


@townsperson("ondine")
def ondine(m, v):
    """Ondine Pottle: narrow and quick, a bath towel round her like a shawl, a marble held up to the light."""
    legs(m, "skinTan", "coralPink", leg=0.16)
    skirt(m, "ivoryLight", hem=0.26, wide=0.5, deep=0.36)
    m.box(0.51, 0.06, 0.37).at(0, 0.27, 0).paint("poolTurquoise")
    body(m, "ivoryLight", width=0.44, depth=0.28, belt="poolTurquoise")
    m.box(0.62, 0.2, 0.4).at(0, HIP + 0.42, 0).paint("coralPink")
    m.box(0.63, 0.05, 0.41).at(0, HIP + 0.46, 0).paint("blossomLight")
    m.box(0.16, 0.44, 0.05).tilt(z=8).at(-0.14, HIP + 0.02, 0.19).paint("coralPink")
    # A plug on a chain at her belt.
    m.box(0.025, 0.2, 0.025).at(0.18, HIP - 0.18, 0.2).paint("brass")
    m.cylinder(0.06, 0.05, 7).at(0.18, HIP - 0.24, 0.2).paint("voidBlack")
    arm(m, -1, "ivoryLight", "skinTan", width=0.44, thick=0.13, forward=6, out=22, bend=70)
    hand = arm(m, 1, "ivoryLight", "skinTan", width=0.44, thick=0.13, forward=62, bend=72)
    with hand:
        m.ball(0.065).at(0, -0.44, 0).paint("poolTurquoise")


@head_of("ondine")
def ondine_head(m, v):
    skull(m, "skinTan")
    eyes(m)
    m.box(0.1, 0.03, 0.03).at(0.02, 0.09, FRONT).paint("coralDark")
    # Hair in a towel, wound up like a shell.
    m.box(HEAD + 0.06, 0.16, 0.48).at(0, 0.38, 0).paint("blossomLight")
    m.lathe([(0.27, 0.5), (0.24, 0.62), (0.15, 0.72)], 8).paint("coralPink")
    m.lathe([(0.17, 0.7), (0.13, 0.82), (0.0, 0.88)], 8).at(0.05, 0, -0.02).paint("blossomLight")
    m.box(0.06, 0.2, 0.06).at(-0.24, 0.16, 0.08).paint("hairDark")
    for side in (-1, 1):
        m.ball(0.04).at(side * 0.25, 0.1, 0.04).paint("coralYellow")


@townsperson("isolde")
def isolde(m, v):
    """Isolde Rushlight: tall in a dry cloak, a folded sheet over one arm, the other hand out, palm up, to be sure."""
    legs(m, "clothGrey", "bogWood", leg=0.17)
    m.lathe([(0.4, 0.08), (0.36, 0.5), (0.24, 1.2)], 8).scale(1, 1, 0.8).paint("clothTeal")
    m.lathe([(0.41, 0.08), (0.4, 0.16)], 8).scale(1, 1, 0.8).paint("fenMossSun")
    body(m, "clothTeal", width=0.42, depth=0.28)
    m.box(0.12, 0.5, 0.03).at(0, HIP + 0.02, 0.25).paint("ivoryLight")
    m.box(0.12, 0.09, 0.05).at(0, HIP + 0.48, 0.2).paint("brass")
    arm(m, 1, "clothTeal", "skinLight", width=0.46, thick=0.14, forward=38, bend=56)
    m.box(0.12, 0.52, 0.36).at(0.33, 0.52, 0.34).paint("paintWhite")
    m.box(0.13, 0.05, 0.37).at(0.33, 0.6, 0.34).paint("wallBlue")
    hand = arm(m, -1, "clothTeal", "skinLight", width=0.46, thick=0.14, forward=44, out=14, bend=48)
    with hand:
        m.box(0.15, 0.04, 0.14).at(0, -0.36, -0.03).paint("skinLight")


@head_of("isolde")
def isolde_head(m, v):
    skull(m, "skinLight")
    eyes(m, y=0.26)
    m.box(0.09, 0.03, 0.03).at(0, 0.09, FRONT).paint("coralDark")
    for x in (-0.25, 0.25):
        m.box(0.07, 0.46, 0.3).at(x, 0.0, -0.02).paint("hairDark")
    hair_cap(m, "hairDark", back=0.5)
    m.box(0.4, 0.07, 0.05).at(0, 0.38, FRONT).paint("hairDark")
    # A rush candle in a holder on her head, unlit: she does not need it, and likes to have it by her.
    m.cylinder(0.12, 0.04, 8).at(0, 0.54, 0).paint("brass")
    m.cylinder(0.03, 0.18, 6).at(0, 0.58, 0).paint("reedStem")
    m.box(0.03, 0.05, 0.03).at(0, 0.76, 0).paint("sunGold").use("lamp")


@townsperson("dulcie")
def dulcie(m, v):
    """Dulcie Warmington: rosy, in short sleeves, and over her arms, held out, the second blanket."""
    legs(m, "bronzeDark", "post", leg=0.19)
    skirt(m, "emberDeep", hem=0.2, wide=0.6, deep=0.42, apron="ivoryWarm")
    body(m, "emberFilm", width=0.52, depth=0.34, belt="emberDeep")
    for x in (-0.15, 0.15):
        m.box(0.07, 0.5, 0.36).at(x, HIP + 0.1, 0).paint("emberDeep")
    for side in (-1, 1):
        arm(m, side, "emberFilm", "skinMid", width=0.52, thick=0.15, forward=42, bend=48, upper=0.26)
    with m.group() as blanket:
        m.box(0.8, 0.1, 0.4).paint("coralRed")
        m.box(0.76, 0.1, 0.38).at(0, 0.1, 0).paint("coralPink")
        m.box(0.1, 0.22, 0.42).at(-0.18, 0, 0).paint("sunGold")
        # A corner that hangs down, so that one can feel it.
        m.box(0.3, 0.34, 0.06).at(0.2, -0.3, 0.19).paint("coralRed")
        for i in range(3):
            m.box(0.05, 0.07, 0.05).at(0.1 + i * 0.1, -0.36, 0.19).paint("sunGold")
    blanket.at(0, 0.92, 0.42)


@head_of("dulcie")
def dulcie_head(m, v):
    skull(m, "skinMid")
    eyes(m, y=0.28)
    for x in (-0.15, 0.15):
        m.box(0.11, 0.07, 0.02).at(x, 0.12, FRONT + 0.01).paint("coralPink")
    m.box(0.16, 0.04, 0.03).at(0, 0.09, FRONT).paint("coralDark")
    hair_cap(m, "hairBrown")
    for x, y, z in ((-0.2, 0.44, 0.1), (0.2, 0.44, 0.1), (0, 0.5, 0.12), (-0.14, 0.5, -0.1), (0.14, 0.5, -0.1)):
        m.ball(0.1).at(x, y - 0.06, z).paint("hairBrown")
    m.box(HEAD + 0.07, 0.07, 0.48).at(0, 0.37, 0).paint("emberDeep")
    m.box(0.18, 0.11, 0.05).at(0.12, 0.38, FRONT + 0.05).paint("sunGold")


@townsperson("ingrith")
def ingrith(m, v):
    """Ingrith Eider: small and round in down, a candle in one hand and a tally of toes in the other."""
    legs(m, "bootLeatherDark", "bootLeather", leg=0.22)
    m.box(0.52, 0.1, 0.4).at(0, 0.36, 0).paint("furPale")
    m.box(0.66, 0.4, 0.52).bevel(0.06).at(0, 0.44, 0).paint("feltBlue")
    m.box(0.62, 0.44, 0.48).bevel(0.06).at(0, 0.8, 0).paint("feltBlue")
    m.box(0.68, 0.07, 0.54).at(0, 0.8, 0).paint("feltRed")
    m.box(0.12, 0.78, 0.04).at(0, 0.46, 0.25).paint("furPale")
    m.box(0.56, 0.15, 0.46).at(0, 1.15, 0).paint("furPale")
    left = arm(m, 1, "feltBlue", "feltRed", width=0.6, thick=0.18, forward=40, bend=60)
    with left, m.group() as light:
        m.cylinder(0.1, 0.03, 8).paint("brass")
        m.cylinder(0.035, 0.16, 6).at(0, 0.03, 0).paint("paintWhite")
        m.box(0.045, 0.09, 0.045).at(0, 0.19, 0).paint("lantern").use("flame")
    light.at(0, -0.36, 0.06).tilt(x=100)
    right = arm(m, -1, "feltBlue", "feltRed", width=0.6, thick=0.18, forward=36, bend=70)
    with right, m.group() as slate:
        m.box(0.36, 0.44, 0.04).paint("woodPale")
        m.box(0.3, 0.38, 0.045).at(0, 0.03, 0.002).paint("voidBlack")
        for row in range(3):
            for i in range(5):
                m.box(0.018, 0.08, 0.012).at(-0.1 + i * 0.05, 0.07 + row * 0.11, 0.03).paint("paintWhite")
        # And one over.
        m.box(0.018, 0.08, 0.012).at(0.12, 0.07, 0.03).paint("paintRed")
    slate.at(0, -0.42, 0.06).tilt(x=84)


@head_of("ingrith")
def ingrith_head(m, v):
    skull(m, "skinLight")
    eyes(m, height=0.08)
    for x in (-0.15, 0.15):
        m.box(0.1, 0.07, 0.02).at(x, 0.12, FRONT + 0.01).paint("blush")
    m.box(0.08, 0.03, 0.03).at(0, 0.09, FRONT).paint("coralDark")
    for side in (-1, 1):
        m.box(0.09, 0.4, 0.1).at(side * 0.25, -0.14, 0.06).paint("hairBlond")
        m.box(0.1, 0.05, 0.11).at(side * 0.25, -0.12, 0.06).paint("feltRed")
    # A hat of down, with a feather that got away.
    m.box(HEAD + 0.12, 0.16, 0.54).at(0, 0.36, 0).paint("furPale")
    m.lathe([(0.28, 0.5), (0.24, 0.64), (0.0, 0.76)], 8).paint("feltRed")
    m.box(0.05, 0.22, 0.02).tilt(z=-24).at(0.2, 0.52, 0.12).paint("snow")


@townsperson("philadelphia")
def philadelphia(m, v):
    """Philadelphia Cott: long arms, a striped jersey, wide trousers, a coil of hammock rope on her shoulder."""
    legs(m, "canvas", "wreckTar", leg=0.24)
    body(m, "paintWhite", width=0.48, depth=0.3, belt="wreckTar")
    for y in (0.16, 0.3, 0.44):
        m.box(0.49, 0.06, 0.31).at(0, HIP + y, 0).paint("clothNavy")
    # The coil, over one shoulder and under the other arm.
    for i in range(10):
        a = i / 10 * math.tau
        m.box(0.09, 0.15, 0.09).tilt(z=math.degrees(a)).at(
            0.02 + math.sin(a) * 0.29, HIP + 0.24 - math.cos(a) * 0.32, 0.19
        ).paint(("rope", "crate")[i % 2])
    arm(m, 1, "paintWhite", "skinDark", width=0.48, thick=0.13, forward=66, bend=20, lower=0.36)
    arm(m, -1, "paintWhite", "skinDark", width=0.48, thick=0.13, forward=12, out=10, bend=36, lower=0.36)


@head_of("philadelphia")
def philadelphia_head(m, v):
    skull(m, "skinDark")
    # Half asleep herself, with all that rocking.
    for x in (-0.11, 0.11):
        m.box(0.11, 0.035, 0.03).at(x, 0.24, FRONT).paint("eye")
        m.box(0.12, 0.05, 0.035).at(x, 0.27, FRONT).paint("skinDark")
    m.box(0.12, 0.03, 0.03).at(0, 0.09, FRONT).paint("coralDark")
    hair_cap(m, "hairDark", back=0.2)
    for i, (x, z) in enumerate(((-0.16, -0.24), (0, -0.27), (0.16, -0.24))):
        m.box(0.08, 0.5, 0.08).at(x, -0.18, z).paint("hairDark")
        m.box(0.09, 0.06, 0.09).at(x, -0.12, z).paint("clothMustard")
    m.box(HEAD + 0.07, 0.13, 0.49).at(0, 0.4, 0).paint("canvasRed")
    m.ball(0.2).scale(1.2, 0.6, 1.1).at(0, 0.44, 0).paint("canvasRed")
    m.box(0.1, 0.24, 0.05).tilt(z=20).at(0.25, 0.22, -0.16).paint("canvasRed")
    m.cylinder(0.05, 0.03, 7).tilt(z=90).at(-0.26, 0.1, 0.02).paint("sunGold")


@townsperson("leocadia")
def leocadia(m, v):
    """Leocadia Damp: in an oilskin apron and bare feet, a bucket in each hand and a jug at her belt."""
    legs(m, "clothGreen", "skinTan", leg=0.18)
    skirt(m, "clothGreen", hem=0.3, wide=0.54, deep=0.38, apron="sunGold")
    body(m, "steamLime", width=0.48, depth=0.32, belt="clothGreen")
    m.box(0.34, 0.36, 0.04).at(0, HIP + 0.06, 0.17).paint("sunGold")
    for side, colour in ((1, "bronze"), (-1, "canvasRed")):
        hand = arm(m, side, "steamLime", "skinTan", width=0.48, thick=0.14, forward=6, out=14, bend=6)
        with hand, m.group() as bucket:
            m.box(0.24, 0.025, 0.025).at(0, 0, 0).paint("iron")
            for x in (-0.13, 0.13):
                m.box(0.02, 0.15, 0.02).at(x, -0.14, 0).paint("iron")
            m.lathe([(0.11, -0.4), (0.16, -0.12)], 8).paint(colour)
            m.cylinder(0.13, 0.02, 8).at(0, -0.17, 0).paint("poolTurquoise")
        bucket.at(0, -0.3, 0).tilt(z=side * -14, x=12)


@head_of("leocadia")
def leocadia_head(m, v):
    skull(m, "skinTan")
    eyes(m)
    m.box(0.13, 0.035, 0.03).at(0, 0.09, FRONT).paint("coralDark")
    hair_cap(m, "hairDark", back=0.36)
    m.box(0.42, 0.08, 0.05).at(0, 0.38, FRONT).paint("hairDark")
    # A leaf for a hat, that runs off at the back, and one drop that has not made up its mind.
    for i, (wide, z) in enumerate(((0.42, 0.34), (0.74, 0.12), (0.76, -0.14), (0.44, -0.38))):
        m.box(wide, 0.045, 0.28).tilt(x=-7 + (i - 1.5) * -9).at(0, 0.52 - abs(z) * 0.12, z).paint(("steamBright", "steamGreen")[i % 2])
    m.box(0.06, 0.06, 0.94).at(0, 0.55, -0.02).paint("steamVein")
    m.ball(0.035).at(0, 0.4, -0.54).paint("poolTurquoise")
