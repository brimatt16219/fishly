"""
The people of Frostspire Reach (task 5.19), made as those in townsfolk.py are:
a body and a head for each, facing +z.
"""

from townsfolk import FRONT, HEAD, HIP, arm, beard, body, eyes, hair_cap, head_of, legs, skull, townsperson


def ruff(m, colour="furPale", wide=0.6, deep=0.44, y=None):
    """The fur round a hood or a collar."""
    m.box(wide, 0.14, deep).at(0, HIP + 0.5 if y is None else y, 0).paint(colour)


def coat(m, colour, hem="furPale", wide=0.62, deep=0.42):
    """A long felt coat to the knee, closed with toggles."""
    m.lathe([(wide * 0.62, 0.3), (wide * 0.56, 0.5), (wide * 0.5, HIP + 0.1)], 8).scale(1, 1, 0.76).paint(colour)
    m.lathe([(wide * 0.65, 0.26), (wide * 0.65, 0.36)], 8).scale(1, 1, 0.76).paint(hem)
    body(m, colour, width=wide - 0.06, depth=deep - 0.06)
    for i in range(3):
        m.box(0.16, 0.05, 0.03).at(0, 0.66 + i * 0.18, deep / 2 - 0.015).paint("bootLeatherLight")


@townsperson("ottmar")
def ottmar(m, v):
    """Ottmar Lasting, cobbler and mayor: a leather apron, a chain of office, and a boot in his hand."""
    legs(m, "clothNavy", "bootLeather")
    body(m, "canvas", width=0.58, depth=0.36)
    m.box(0.5, 0.96, 0.05).at(0, 0.24, 0.2).paint("bootLeatherLight")
    m.box(0.3, 0.2, 0.05).at(0, 0.5, 0.23).paint("bootLeather")
    for x in (-0.18, -0.09, 0, 0.09, 0.18):
        m.box(0.08, 0.08, 0.04).at(x, 1.02 - 0.12 * (1 - abs(x) / 0.18), 0.22).paint("sunGold")
    m.cylinder(0.1, 0.05, 8).tilt(x=90).at(0, 0.8, 0.23).paint("sunGold")
    arm(m, 1, "canvas", "skinLight", width=0.58, forward=24, bend=80, upper=0.26, lower=0.28)
    hand = arm(m, -1, "canvas", "skinLight", width=0.58, forward=28, bend=84, upper=0.26, lower=0.28)
    with hand, m.group() as boot:
        m.box(0.17, 0.34, 0.18).at(0, 0, 0).paint("feltRed")
        m.box(0.17, 0.14, 0.36).at(0, 0, 0.08).paint("feltRed")
        m.box(0.2, 0.05, 0.4).at(0, -0.04, 0.08).paint("eye")
    boot.at(0, -0.36, 0.06).tilt(x=84)


@head_of("ottmar")
def ottmar_head(m, v):
    skull(m, "skinLight")
    eyes(m, height=0.08)
    m.box(HEAD + 0.04, 0.14, 0.12).at(0, 0.24, -0.2).paint("hairGrey")
    for s in (-1, 1):
        m.box(0.1, 0.2, 0.26).at(s * 0.25, 0.2, -0.06).paint("hairGrey")
        m.cylinder(0.085, 0.03, 8).tilt(x=90).at(s * 0.11, 0.24, FRONT + 0.03).paint("brass")
        m.box(0.13, 0.04, 0.03).tilt(z=s * -14).at(s * 0.11, 0.36, FRONT).paint("hairGrey")
    m.box(0.34, 0.09, 0.07).at(0, 0.1, FRONT).paint("hairGrey")
    # Three nails in the corner of his mouth.
    for i in range(3):
        m.box(0.02, 0.02, 0.12).at(0.06 + i * 0.03, 0.07, FRONT + 0.06).paint("fishSilver")


@townsperson("sunniva")
def sunniva(m, v):
    """Sunniva Prill, who sells coats in a summer shirt, with a paper fan."""
    legs(m, "clothTeal", "bootLeather")
    m.lathe([(0.42, 0.4), (0.3, HIP + 0.08)], 9).paint("clothMustard")
    body(m, "wallYellow", width=0.52, depth=0.32, belt="feltRed")
    for x, y in ((-0.14, 0.86), (0.1, 0.96), (0.0, 0.76)):
        m.box(0.08, 0.08, 0.02).at(x, y, 0.165).paint("coralRed")
    arm(m, 1, "wallYellow", "skinTan", width=0.52, out=24, upper=0.16, lower=0.42)
    hand = arm(m, -1, "wallYellow", "skinTan", width=0.52, forward=36, bend=96, upper=0.18, lower=0.38)
    with hand:
        for k in range(5):
            m.box(0.07, 0.36, 0.03).tilt(z=(k - 2) * 20).at((k - 2) * 0.05, -0.76, 0.02).paint("canvas" if k % 2 else "coralPink")
    m.box(0.12, 0.8, 0.3).at(-0.42, 0.5, -0.1).paint("furPale")


@head_of("sunniva")
def sunniva_head(m, v):
    skull(m, "skinTan")
    eyes(m, height=0.11)
    hair_cap(m, "hairDark", back=0.2)
    m.ball(0.17).at(0.05, 0.5, -0.08).paint("hairDark")
    m.box(0.3, 0.05, 0.05).tilt(z=20).at(0.05, 0.64, 0.02).paint("coralPink")
    for x in (-0.15, 0.15):
        m.box(0.1, 0.06, 0.03).at(x, 0.13, FRONT).paint("coralPink")
    m.box(0.16, 0.05, 0.03).at(0, 0.08, FRONT).paint("coralRed")


@townsperson("halvard")
def halvard(m, v):
    """Halvard Brim, under a hat as wide as his shoulders, with an unstrung rod."""
    legs(m, "clothGrey", "iron")
    coat(m, "clothGreen", "furShade")
    arm(m, 1, "clothGreen", "bootLeather", forward=8, bend=30)
    hand = arm(m, -1, "clothGreen", "bootLeather", forward=18, bend=60)
    with hand, m.group() as rod:
        for i, colour in enumerate(("feltRed", "iceSheet", "iceBlue", "iceSheet")):
            m.box(0.08 - i * 0.01, 0.46, 0.08 - i * 0.01).at(0, -0.4 + i * 0.44, 0).paint(colour)
    rod.at(0, -0.28, 0).tilt(x=74)


@head_of("halvard")
def halvard_head(m, v):
    skull(m, "skinMid")
    eyes(m, y=0.24, height=0.07)
    beard(m, "hairGinger", 0.24)
    m.cylinder(0.56, 0.06, 12).at(0, 0.4, 0).paint("post")
    m.cylinder(0.28, 0.24, 10, top=0.24).at(0, 0.44, 0).paint("post")
    m.cylinder(0.29, 0.08, 10).at(0, 0.45, 0).paint("sunGold")
    m.ball(0.3).scale(1.5, 0.3, 1.5).at(0, 0.64, 0).paint("snow")


@townsperson("runa")
def runa(m, v):
    """Runa Fennick, fish buyer: oilskin over wool, gutting gloves, a fish as stiff as a board."""
    legs(m, "clothNavy", "wallYellow")
    coat(m, "clothMustard", "clothNavy", wide=0.66)
    m.box(0.68, 0.12, 0.44).at(0, HIP + 0.02, 0).paint("clothNavy")
    arm(m, 1, "clothMustard", "clothTeal", width=0.6, forward=14, bend=100)
    hand = arm(m, -1, "clothMustard", "clothTeal", width=0.6, forward=30, bend=84)
    with hand, m.group() as fish:
        m.loft([[(0, 0, 0)] * 6, [(0.05 * c, 0.24, 0.14 * s) for c, s in ((1, 0), (0.5, 0.9), (-0.5, 0.9), (-1, 0), (-0.5, -0.9), (0.5, -0.9))], [(0.04 * c, 0.6, 0.08 * s) for c, s in ((1, 0), (0.5, 0.9), (-0.5, 0.9), (-1, 0), (-0.5, -0.9), (0.5, -0.9))]]).paint("iceBlue")
        m.box(0.03, 0.14, 0.26).at(0, 0.6, 0).paint("iceDeep")
        m.box(0.12, 0.04, 0.04).at(0, 0.12, 0.05).paint("eye")
    fish.at(0, -0.4, 0.05).tilt(x=60)


@head_of("runa")
def runa_head(m, v):
    skull(m, "skinDark")
    eyes(m, height=0.08)
    m.box(HEAD + 0.08, 0.2, 0.5).at(0, 0.38, 0).paint("feltRed")
    m.box(HEAD + 0.1, 0.1, 0.52).at(0, 0.36, 0).paint("furPale")
    m.ball(0.11).at(0, 0.56, 0).paint("furPale")
    for s in (-1, 1):
        m.box(0.11, 0.5, 0.11).at(s * 0.23, -0.16, 0.1).paint("hairGrey")
        m.box(0.13, 0.06, 0.13).at(s * 0.23, -0.12, 0.1).paint("feltRed")
    m.box(0.2, 0.03, 0.03).at(0, 0.09, FRONT).paint("roofDark")


@townsperson("eskil")
def eskil(m, v):
    """Eskil, who is seven: more scarf than boy, and a piece of chalk."""
    hip = 0.36
    legs(m, "clothNavy", "bootLeatherLight", hip=hip, leg=0.16)
    m.box(0.5, 0.46, 0.36).at(0, hip - 0.08, 0).paint("feltBlue")
    m.box(0.54, 0.1, 0.4).at(0, hip - 0.12, 0).paint("furPale")
    for i, y in enumerate((0.66, 0.74)):
        m.box(0.46, 0.1, 0.42).at(0, y - 0.06, 0).paint("canvasRed" if i else "canvas")
    m.box(0.14, 0.5, 0.06).at(0.12, 0.2, 0.22).paint("canvasRed")
    m.box(0.15, 0.08, 0.07).at(0.12, 0.3, 0.22).paint("canvas")
    neck = hip + 0.36
    arm(m, 1, "feltBlue", "feltRed", width=0.5, neck=neck, out=30, upper=0.2, lower=0.16)
    hand = arm(m, -1, "feltBlue", "feltRed", width=0.5, neck=neck, forward=60, bend=70, upper=0.2, lower=0.16)
    with hand:
        m.box(0.06, 0.16, 0.06).at(0, -0.3, 0).paint("paintWhite")


@head_of("eskil")
def eskil_head(m, v):
    skull(m, "skinLight")
    eyes(m, height=0.13, width=0.1)
    hair_cap(m, "hairBlond", back=0.14)
    m.box(HEAD + 0.08, 0.16, 0.5).at(0, 0.42, 0).paint("canvasRed")
    m.box(HEAD + 0.1, 0.08, 0.52).at(0, 0.38, 0).paint("canvas")
    m.ball(0.12).at(0, 0.58, 0).paint("canvas")
    for x in (-0.16, 0.16):
        m.box(0.1, 0.07, 0.03).at(x, 0.12, FRONT).paint("coralPink")
    m.box(0.1, 0.09, 0.03).at(0, 0.06, FRONT).paint("roofDark")


@townsperson("wenke")
def wenke(m, v):
    """Wenke Strand, first hut: a red anorak, a coil of rope, and two mugs."""
    legs(m, "clothGrey", "bootLeather")
    coat(m, "feltRed")
    ruff(m)
    m.lathe([(0.16, 0.62), (0.22, 0.72), (0.16, 0.82)], 9).scale(1, 1.6, 0.6).at(0.26, -0.4, 0.14).paint("rope")
    for s in (-1, 1):
        hand = arm(m, s, "feltRed", "clothNavy", forward=22, bend=78, upper=0.26, lower=0.26)
        with hand:
            m.cylinder(0.08, 0.15, 7).tilt(x=100).at(0, -0.32, 0.03).paint("canvas" if s > 0 else "feltBlue")


@head_of("wenke")
def wenke_head(m, v):
    skull(m, "skinMid")
    eyes(m, height=0.09)
    hair_cap(m, "hairBrown", back=0.26)
    m.box(HEAD + 0.06, 0.08, 0.49).at(0, 0.36, 0).paint("clothMustard")
    for s in (-1, 1):
        m.cylinder(0.1, 0.05, 8).tilt(x=90).at(s * 0.12, 0.42, FRONT + 0.04).paint("iceBlue")
    m.box(0.14, 0.05, 0.03).at(0, 0.09, FRONT).paint("roof")
    m.box(0.1, 0.44, 0.1).at(-0.2, -0.14, -0.2).paint("hairBrown")


@townsperson("anselm")
def anselm(m, v):
    """Anselm Crook, second hut: thin, very tall, wrapped in a blanket."""
    hip = 0.8
    legs(m, "clothNavy", "bootLeather", hip=hip, leg=0.16)
    m.lathe([(0.36, 0.4), (0.32, 0.9), (0.3, 1.3), (0.2, 1.42)], 8).scale(1, 1, 0.8).paint("feltBlue")
    for y in (0.6, 0.9, 1.2):
        m.lathe([(0.372 - y * 0.05, y - 0.03), (0.372 - y * 0.05, y + 0.05)], 8).scale(1, 1, 0.8).paint("canvas")
    hand = arm(m, -1, "feltBlue", "skinLight", width=0.42, neck=1.4, forward=40, bend=60, upper=0.24, lower=0.24)
    with hand:
        m.box(0.06, 1.6, 0.06).at(0, -1.2, 0).tilt(x=-100).paint("woodPale")


@head_of("anselm")
def anselm_head(m, v):
    skull(m, "skinLight")
    eyes(m, y=0.25, height=0.1, width=0.07)
    hair_cap(m, "hairDark", back=0.12)
    m.box(0.08, 0.14, 0.12).at(0, 0.13, FRONT + 0.03).paint("blush")
    m.box(0.3, 0.05, 0.04).at(0, 0.1, FRONT).paint("hairDark")
    m.box(HEAD + 0.08, 0.14, 0.5).at(0, 0.42, 0).paint("furShade")
    for s in (-1, 1):
        m.box(0.08, 0.34, 0.22).at(s * 0.27, 0.12, 0).paint("furShade")


@townsperson("tove")
def tove(m, v):
    """Tove Latch, third hut: small and square, a spyglass always at the ready, skis on her back."""
    legs(m, "bootLeather", "eye")
    coat(m, "tentOrange", "clothNavy", wide=0.68)
    ruff(m, "clothNavy", 0.62)
    for x, lean in ((-0.12, 8), (0.12, -8)):
        m.box(0.1, 1.9, 0.05).tilt(z=lean).at(x, 0.2, -0.28).paint("woodPale")
    arm(m, 1, "tentOrange", "clothNavy", width=0.62, out=10, bend=30)
    hand = arm(m, -1, "tentOrange", "clothNavy", width=0.62, forward=60, bend=74)
    with hand, m.group() as glass:
        m.cylinder(0.07, 0.24, 7).paint("brass")
        m.cylinder(0.09, 0.2, 7).at(0, 0.22, 0).paint("post")
    glass.tilt(x=20).at(0, -0.38, 0)


@head_of("tove")
def tove_head(m, v):
    skull(m, "skinTan")
    eyes(m, height=0.09)
    m.box(0.13, 0.03, 0.03).at(-0.11, 0.33, FRONT).paint("hairGrey")
    m.box(HEAD + 0.12, 0.24, 0.52).at(0, 0.34, -0.02).paint("tentOrange")
    m.box(HEAD + 0.14, 0.09, 0.54).at(0, 0.32, -0.02).paint("clothNavy")
    for s in (-1, 1):
        m.box(0.1, 0.34, 0.12).at(s * 0.24, -0.04, 0.1).paint("hairGrey")
    m.box(0.16, 0.04, 0.03).at(0.02, 0.09, FRONT).paint("roof")


@townsperson("dagny")
def dagny(m, v):
    """Dagny Ringe, who taps the ice with a little hammer and holds a horn to it."""
    legs(m, "clothPurple", "bootLeather")
    coat(m, "clothPurple", "iceSheet")
    m.box(0.13, 0.7, 0.34).tilt(z=-24).at(0.02, 0.6, 0.05).paint("bootLeatherLight")
    m.box(0.26, 0.26, 0.16).at(0.32, 0.5, 0).paint("bootLeatherLight")
    hand = arm(m, 1, "clothPurple", "skinDark", forward=38, bend=76)
    with hand:
        m.box(0.05, 0.3, 0.05).at(0, -0.5, 0).paint("woodPale")
        m.box(0.2, 0.08, 0.08).at(0, -0.54, 0).paint("fishSilver")
    hand = arm(m, -1, "clothPurple", "skinDark", forward=70, bend=80)
    with hand:
        m.lathe([(0.04, 0), (0.07, 0.2), (0.18, 0.36)], 8).tilt(x=160).at(0, -0.24, 0).paint("brass")


@head_of("dagny")
def dagny_head(m, v):
    skull(m, "skinDark")
    # Closed: she is listening.
    for x in (-0.11, 0.11):
        m.box(0.11, 0.03, 0.03).at(x, 0.23, FRONT).paint("eye")
    hair_cap(m, "hairDark", back=0.3)
    m.box(HEAD + 0.06, 0.1, 0.5).at(0, 0.34, 0).paint("iceSheet")
    for s in (-1, 1):
        m.cylinder(0.12, 0.08, 8).tilt(z=90).at(s * 0.24 + 0.04, 0.24, 0).paint("furPale")
    m.box(0.08, 0.04, 0.03).at(0, 0.1, FRONT).paint("roof")


@townsperson("perrin")
def perrin(m, v):
    """
    Perrin Thole, in ice up to the chest. It has a hat of snow on it when nobody
    is by; the page lifts the upper block away while somebody stays with him.
    """
    legs(m, "clothNavy", "bootLeather")
    body(m, "sunGold", width=0.54, depth=0.34, belt="feltRed")
    ruff(m, "furPale", 0.58, 0.4)
    # One arm up: he had been about to wave.
    hand = arm(m, 1, "sunGold", "feltRed", width=0.54, out=150, upper=0.28, lower=0.26)
    with hand:
        m.box(0.17, 0.16, 0.17).at(0, -0.36, 0).paint("feltRed")
    arm(m, -1, "sunGold", "feltRed", width=0.54, out=8, upper=0.28, lower=0.26)
    # The ice that stays.
    for x, z, high, wide, turn, colour in ((-0.44, 0.1, 0.7, 0.5, 12, "iceBlue"), (0.42, 0.08, 0.56, 0.52, -14, "iceSheet"), (0.0, 0.4, 0.42, 0.7, 6, "ice"), (0.04, -0.32, 0.9, 0.8, -6, "iceBlue")):
        m.box(wide, high, 0.34).tilt(z=turn * 0.4).turn(turn).at(x, 0, z).paint(colour)
    m.ball(0.5).scale(1.7, 0.24, 1.3).at(0, 0, 0.1).paint("snow")


@head_of("perrin")
def perrin_head(m, v):
    skull(m, "skinMid")
    eyes(m, height=0.12, width=0.1)
    hair_cap(m, "hairGinger", back=0.16)
    m.box(HEAD + 0.06, 0.1, 0.5).at(0, 0.44, 0).paint("snow")
    for x, long in ((-0.16, 0.16), (0.0, 0.1), (0.14, 0.2)):
        m.cone(0.035, long, 4).tilt(x=180).at(x, 0.12, FRONT + 0.02).paint("ice")
    m.box(0.22, 0.1, 0.03).at(0, 0.07, FRONT).paint("roofDark")
    m.box(0.2, 0.03, 0.04).at(0, 0.14, FRONT).paint("paintWhite")


@townsperson("ivar")
def ivar(m, v):
    """Ivar Combe, bone carver: white with dust to the elbows, a comb behind each ear."""
    legs(m, "clothTeal", "boneOldDark")
    body(m, "clothTeal", width=0.6, depth=0.36)
    m.box(0.54, 0.9, 0.05).at(0, 0.3, 0.2).paint("ivoryLight")
    for x in (-0.16, 0, 0.16):
        m.box(0.09, 0.26, 0.05).at(x, 0.62, 0.23).paint("boneOldShade")
        m.box(0.04, 0.2, 0.04).at(x, 0.8, 0.24).paint("fishSilver")
    hand = arm(m, 1, "clothTeal", "ivoryLight", width=0.6, thick=0.18, forward=30, bend=86)
    with hand:
        m.box(0.3, 0.1, 0.05).at(0, -0.44, 0.04).paint("ivoryLight")
        for k in range(4):
            m.box(0.04, 0.14, 0.05).at(-0.11 + k * 0.075, -0.56, 0.04).paint("ivoryLight")
    hand = arm(m, -1, "clothTeal", "ivoryLight", width=0.6, thick=0.18, forward=36, bend=70)
    with hand:
        m.box(0.05, 0.34, 0.05).at(0, -0.56, 0).paint("woodPale")


@head_of("ivar")
def ivar_head(m, v):
    skull(m, "skinTan")
    eyes(m, y=0.26, height=0.09)
    beard(m, "ivoryLight", 0.32)
    m.box(HEAD + 0.05, 0.12, 0.48).at(0, 0.42, 0).paint("marrowDeep")
    for s in (-1, 1):
        for k in range(4):
            m.box(0.05, 0.2, 0.04).at(s * 0.27, 0.32, -0.1 + k * 0.07).paint("boneOld")
        m.box(0.06, 0.06, 0.3).at(s * 0.27, 0.48, 0.0).paint("boneOld")


@townsperson("solveig")
def solveig(m, v):
    """Solveig Tansy, gardener, barefoot, with a watering can and an orange."""
    for x in (-0.12, 0.12):
        m.box(0.14, 0.4, 0.14).at(x, 0, 0).paint("skinLight")
        m.box(0.14, 0.07, 0.22).at(x, 0, 0.04).paint("skinLight")
    m.lathe([(0.42, 0.34), (0.36, 0.5), (0.26, HIP + 0.1)], 9).paint("hallMoss")
    body(m, "blossomLight", width=0.5, depth=0.3, belt="hallLeaf")
    for x, y in ((-0.3, 0.44), (0.28, 0.42), (0.0, 0.4)):
        m.box(0.1, 0.1, 0.03).at(x, y, 0.34 - abs(x) * 0.6).paint("coralYellow")
    hand = arm(m, 1, "blossomLight", "skinLight", forward=20, bend=40, upper=0.16, lower=0.4)
    with hand, m.group() as can:
        m.cylinder(0.15, 0.24, 8).paint("clothTeal")
        m.box(0.34, 0.05, 0.05).tilt(z=30).at(0.24, 0.1, 0).paint("clothTeal")
    can.tilt(x=60).at(0, -0.62, 0)
    hand = arm(m, -1, "blossomLight", "skinLight", forward=30, bend=92, upper=0.16, lower=0.36)
    with hand:
        m.ball(0.1).at(0, -0.52, 0).paint("coralOrange")


@head_of("solveig")
def solveig_head(m, v):
    skull(m, "skinLight")
    eyes(m, height=0.1)
    hair_cap(m, "hairBlond", back=0.42)
    m.box(0.13, 0.6, 0.11).at(0.2, -0.24, -0.2).paint("hairBlond")
    for x, y, z, colour in ((-0.2, 0.52, 0.16, "blossom"), (0.0, 0.55, 0.2, "coralYellow"), (0.19, 0.52, 0.14, "blossom"), (0.24, 0.5, -0.06, "hallLeafLight"), (-0.24, 0.5, -0.04, "hallLeafLight")):
        m.box(0.13, 0.1, 0.11).at(x, y - 0.05, z).paint(colour)
    for x in (-0.15, 0.15):
        m.box(0.09, 0.06, 0.03).at(x, 0.13, FRONT).paint("blossom")
    m.box(0.14, 0.05, 0.03).at(0, 0.08, FRONT).paint("coralRed")


@townsperson("hjalmar")
def hjalmar(m, v):
    """Old Hjalmar Vane, with snow on his shoulders, a stick, and an unlit lamp on his belt."""
    legs(m, "boneOldDark", "bootLeatherDark")
    coat(m, "slateViolet", "furShade", wide=0.68)
    ruff(m, "furPale", 0.66, 0.5)
    m.box(0.6, 0.09, 0.34).at(0, HIP + 0.6, -0.03).paint("snow")
    m.box(0.16, 0.22, 0.16).at(0.38, 0.52, 0.06).paint("lanternUnlit")
    m.box(0.05, 0.1, 0.05).at(0.38, 0.74, 0.06).paint("brass")
    arm(m, 1, "slateViolet", "bootLeather", width=0.62, bend=20)
    hand = arm(m, -1, "slateViolet", "bootLeather", width=0.62, forward=30, bend=50)
    with hand:
        m.box(0.08, 1.5, 0.08).tilt(x=-82).at(0, -0.3, -0.5).paint("trunk")


@head_of("hjalmar")
def hjalmar_head(m, v):
    skull(m, "skinLight")
    eyes(m, y=0.25, height=0.06)
    beard(m, "paintWhite", 0.46)
    m.box(0.3, 0.05, 0.05).at(0, 0.33, FRONT + 0.01).paint("paintWhite")
    m.box(HEAD + 0.12, 0.18, 0.54).at(0, 0.4, 0).paint("furShade")
    m.box(HEAD + 0.06, 0.1, 0.48).at(0, 0.54, 0).paint("slateViolet")
    m.box(HEAD + 0.02, 0.06, 0.44).at(0, 0.62, 0).paint("snow")
