"""
Who lives in the camp of Old Daylight (task 5.69.1): Hannibal Chayne, who came for a
week; Faith Quillon, who weighs fish on a blanket; Mabel Canvas, who keeps the long
tent. Built as those of `townsfolk.py` are.
"""

from town_folk import folded, skirt
from townsfolk import FRONT, HEAD, HIP, arm, beard, body, eyes, hair_cap, head_of, legs, skull, townsperson


def slippers(m, colour):
    """Felt ones: nobody on this island wears a heel."""
    for s in (-1, 1):
        m.box(0.23, 0.12, 0.34).at(s * 0.125, 0, 0.06).paint(colour)


@townsperson("hannibal")
def hannibal(m, v):
    """A long coat with forty years of pockets, a staff in red and white, and a roll of paper that is still page one."""
    legs(m, "bootLeatherDark", "clothTeal")
    slippers(m, "clothTeal")
    body(m, "gardenWall", width=0.54, depth=0.34, belt="bootLeather")
    m.box(0.58, 0.44, 0.38).at(0, 0.32, 0).paint("gardenWall")
    m.box(0.16, 0.56, 0.04).at(0, HIP + 0.02, 0.18).paint("canvas")
    for x, y in ((-0.17, 0.44), (0.17, 0.44), (-0.17, 0.98), (0.17, 0.98)):
        m.box(0.17, 0.15, 0.04).at(x, y, 0.2).paint("gardenWallTop")
        m.box(0.04, 0.12, 0.02).at(x + 0.03, y + 0.1, 0.22).paint("woodPale")
    hand = arm(m, 1, "gardenWall", "skinMid", width=0.54, forward=20, bend=62)
    with hand, m.group() as staff:
        for i in range(8):
            m.box(0.08, 0.26, 0.08).at(0, -0.9 + i * 0.26, 0).paint(("paintWhite", "canvasRed")[i % 2])
    staff.at(0, -0.3, 0.04).tilt(x=82)
    hand = arm(m, -1, "gardenWall", "skinMid", width=0.54, forward=8, bend=80)
    with hand:
        m.cylinder(0.07, 0.66, 7).tilt(z=90).at(0.3, -0.34, 0.06).paint("paintWhite")
        m.box(0.06, 0.16, 0.16).at(0, -0.4, 0.06).paint("canvasRed")


@head_of("hannibal")
def hannibal_head(m, v):
    skull(m, "skinMid")
    eyes(m)
    hair_cap(m, "hairGrey", back=0.24)
    beard(m, "hairGrey", 0.3)
    # Round glasses, and a hat with a dent where something small likes to sit.
    for x in (-0.11, 0.11):
        m.box(0.15, 0.03, 0.03).at(x, 0.32, FRONT + 0.02).paint("brass")
        m.box(0.15, 0.03, 0.03).at(x, 0.18, FRONT + 0.02).paint("brass")
    m.box(HEAD + 0.36, 0.06, 0.78).at(0, 0.46, 0).paint("dawnTrunkTop")
    m.box(HEAD + 0.02, 0.2, 0.44).at(0, 0.5, 0).paint("dawnTrunkTop")
    m.box(HEAD + 0.04, 0.07, 0.46).at(0, 0.51, 0).paint("canvasRed")
    m.box(0.22, 0.05, 0.2).at(0, 0.68, 0).paint("dawnTrunk")


@townsperson("faith")
def faith(m, v):
    """The buyer, with scales whose pans are lined with felt and a folded blanket over one arm."""
    legs(m, "clothNavy", "feltRed")
    slippers(m, "feltRed")
    body(m, "mossBlue", width=0.5, depth=0.32, belt="bootLeather")
    skirt(m, "mossBlueDark", hem=0.26, wide=0.54, deep=0.4, apron="canvas")
    hand = arm(m, 1, "mossBlue", "skinDark", forward=70, bend=26)
    with hand:
        m.box(0.6, 0.05, 0.05).at(0, -0.36, 0).paint("brass")
        for x in (-0.28, 0.28):
            m.box(0.02, 0.02, 0.26).at(x, -0.35, 0.14).paint("rope")
            m.box(0.24, 0.24, 0.05).at(x, -0.47, 0.28).paint("feltRed")
    arm(m, -1, "mossBlue", "skinDark", forward=16, bend=74)
    with m.group() as pile:
        folded(m, ("canvasBlue", "canvas", "canvasBlue"), wide=0.36, deep=0.3)
    pile.at(-0.3, 0.86, 0.34)


@head_of("faith")
def faith_head(m, v):
    skull(m, "skinDark")
    eyes(m)
    hair_cap(m, "hairDark", back=0.2)
    for x, y in ((-0.2, 0.52), (0.0, 0.58), (0.2, 0.52)):
        m.ball(0.17).at(x, y, -0.06).paint("hairDark")
    m.box(HEAD + 0.08, 0.1, 0.48).at(0, 0.4, 0).paint("sunGold")
    m.box(0.1, 0.03, 0.03).at(0, 0.1, FRONT).paint("coralDark")


@townsperson("mabel")
def mabel(m, v):
    """The innkeeper: a dress cut from a tent, its pegs at the hem, and a lamp turned low."""
    skirt(m, "canvas", hem=0.1, wide=0.68, deep=0.5)
    body(m, "canvas", width=0.56, depth=0.38, belt="rope")
    for x in (-0.24, 0.0, 0.24):
        m.box(0.03, 0.62, 0.02).at(x, 0.12, 0.26).paint("furShade")
        m.box(0.06, 0.14, 0.05).at(x, 0.02, 0.28).paint("woodPale")
    m.box(0.2, 0.2, 0.03).at(0.14, 0.44, 0.26).paint("clothMustard")
    slippers(m, "wallPink")
    arm(m, 1, "canvas", "skinLight", width=0.56, forward=18, bend=64)
    hand = arm(m, -1, "canvas", "skinLight", width=0.56, forward=58, bend=34)
    with hand:
        m.box(0.2, 0.2, 0.26).at(0, -0.42, 0.2).use("lamp").paint("lampPaper")
        m.box(0.24, 0.24, 0.05).at(0, -0.44, 0.33).paint("iron")
        m.box(0.24, 0.24, 0.05).at(0, -0.44, 0.05).paint("iron")


@head_of("mabel")
def mabel_head(m, v):
    skull(m, "skinLight")
    eyes(m)
    for x in (-0.16, 0.16):
        m.box(0.09, 0.06, 0.02).at(x, 0.12, FRONT + 0.01).paint("blush")
    hair_cap(m, "hairGrey", back=0.36)
    m.ball(0.2).at(0, 0.6, -0.12).paint("hairGrey")
    m.box(0.36, 0.05, 0.05).turn(24).at(0, 0.62, -0.1).paint("woodPale")
