"""
The people of the small places, built as all townsfolk are (`townsfolk.py`),
and the bobbers and rods that come from there.
"""

from bobbers import bobber
from kit import model
from townsfolk import FRONT, HEAD, HIP, TORSO, arm, body, eyes, hair_cap, head_of, legs, skull, townsperson


# --- Windfall Orchard ---------------------------------------------------------


@townsperson("damaris")
def damaris(m, v):
    """Damaris Pomeroy, orchard keeper: a long green skirt, sleeves rolled up, her apron full of apples."""
    m.lathe([(0.34, 0.1), (0.3, 0.45), (0.25, HIP + 0.06)], 9).paint("clothGreen")
    for x in (-0.12, 0.12):
        m.box(0.17, 0.12, 0.3).at(x, 0, 0.06).paint("trunk")
    body(m, "canvas", width=0.54, depth=0.32, belt="crateDark")
    m.box(0.16, 0.56, 0.34).at(-0.2, HIP + 0.05, 0).paint("clothMustard")
    m.box(0.16, 0.56, 0.34).at(0.2, HIP + 0.05, 0).paint("clothMustard")
    # The apron, gathered up in front with what fell this morning.
    m.box(0.46, 0.3, 0.05).at(0, 0.32, 0.27).paint("canvas")
    m.box(0.5, 0.16, 0.24).at(0, 0.62, 0.27).paint("canvas")
    for x, colour in ((-0.15, "paintRed"), (0.01, "coralYellow"), (0.16, "paintRed")):
        m.ball(0.1).at(x, 0.7, 0.29).paint(colour)
    for side in (-1, 1):
        arm(m, side, "canvas", "skinTan", width=0.54, forward=24, bend=62, out=-4)
    # A long pruning hook across her back.
    with m.group() as hook:
        m.cylinder(0.03, 1.5, 5).paint("woodPale")
        m.box(0.26, 0.07, 0.04).at(0.1, 1.46, 0).paint("iron")
    hook.at(-0.42, 0.35, -0.24).tilt(z=-28)


@head_of("damaris")
def damaris_head(m, v):
    skull(m, "skinTan")
    eyes(m, height=0.08)
    hair_cap(m, "hairGrey", back=0.26)
    # Hair pinned up in a coil, with a sprig still in it.
    m.cylinder(0.17, 0.16, 8, top=0.12).at(0, 0.52, -0.06).paint("hairGrey")
    m.box(0.16, 0.06, 0.08).at(0.2, 0.52, 0.06).turn(30).paint("leavesLight")
    m.box(0.1, 0.06, 0.14).at(0.24, 0.55, 0.0).paint("palmLeaf")
    m.ball(0.06).at(0.14, 0.54, 0.12).paint("paintRed")
    for x in (-0.15, 0.15):
        m.box(0.09, 0.05, 0.03).at(x, 0.14, FRONT).paint("blush")
    m.box(0.12, 0.03, 0.03).at(0, 0.09, FRONT).paint("freckle")


TIB_HIP = 0.42


@townsperson("tib")
def tib(m, v):
    """Tib, a child: a grown-up's waistcoat, one boot, an apple in the hand and another in the pocket."""
    for side in (-1, 1):
        m.box(0.16, TIB_HIP - 0.16, 0.16).at(side * 0.1, 0.16, 0).paint("crateDark")
        m.box(0.12, 0.16, 0.12).at(side * 0.1, 0, 0).paint("skinDark")
    m.box(0.19, 0.24, 0.26).at(0.1, 0, 0.03).paint("trunk")
    m.box(0.13, 0.05, 0.2).at(-0.1, 0, 0.04).paint("skinDark")
    m.box(0.4, 0.42, 0.26).at(0, TIB_HIP, 0).paint("wallBlue")
    for x in (-0.16, 0.16):
        m.box(0.15, 0.56, 0.31).at(x, TIB_HIP - 0.13, 0).paint("canvasRed")
    m.box(0.42, 0.5, 0.05).at(0, TIB_HIP - 0.1, -0.14).paint("canvasRed")
    m.ball(0.08).at(-0.16, 0.42, 0.17).paint("coralYellow")
    arm(m, -1, "wallBlue", "skinDark", width=0.4, thick=0.13, neck=0.84, out=24, upper=0.2, lower=0.2)
    hand = arm(m, 1, "wallBlue", "skinDark", width=0.4, thick=0.13, neck=0.84, forward=62, bend=78, upper=0.2, lower=0.2)
    with hand:
        m.ball(0.1).at(0, -0.36, 0.02).paint("paintRed")


@head_of("tib")
def tib_head(m, v):
    skull(m, "skinDark")
    eyes(m, height=0.13, width=0.1, y=0.27)
    hair_cap(m, "hairDark", height=0.15, back=0.2)
    for x, y, z in ((-0.17, 0.52, 0.1), (0.02, 0.56, 0.06), (0.18, 0.5, 0.1), (-0.06, 0.53, -0.12), (0.14, 0.53, -0.1)):
        m.ball(0.1).at(x, y - 0.04, z).paint("hairDark")
    # A leaf that has been there all day, and juice down the chin.
    m.box(0.16, 0.03, 0.09).at(0.05, 0.66, 0.05).turn(35).paint("coralOrange")
    m.box(0.14, 0.05, 0.03).at(0, 0.08, FRONT).paint("coralRed")


@bobber("bitten-apple")
def bitten_apple(m, v):
    m.ball(0.19, 2).scale(1.05, 0.95, 1).at(0, -0.14, 0).paint("paintRed")
    # The bites, on the side towards whoever holds the rod.
    m.ball(0.11).at(0.13, 0.0, 0.1).paint("canvas")
    m.ball(0.08).at(0.16, 0.13, 0.02).paint("canvas")
    m.box(0.035, 0.12, 0.035).at(0, 0.2, 0).tilt(z=-14).paint("trunk")
    m.box(0.13, 0.03, 0.07).at(0.08, 0.28, 0).paint("palmLeaf")
