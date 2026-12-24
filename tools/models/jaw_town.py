"""
What Emberjaw Caldera was filled with (task 5.115.3): its postman, a man of rocks
who knows it all, and a woman who sells plugs for the ears; a crate that nobody
fetched; what the people who go about their day there carry; and what Maud
Kippering gives whoever has brought her enough fish.
"""

from aquarium import decor
from bobbers import bobber
from character import TOP, hat
from kit import model
from town import thing
from townsfolk import FRONT, HEAD, HIP, arm, beard, body, eyes, hair_cap, head_of, legs, skull, townsperson


# --- The postman, by the mailbox ---------------------------------------------------------


@townsperson("fergus")
def fergus(m, v):
    """Fergus Flint: singed at the edges, in one large oven glove, holding a smoking tin bag well away from himself."""
    legs(m, "clothGrey", "bootLeatherDark")
    for x in (-0.125, 0.125):
        m.box(0.21, 0.08, 0.21).at(x, 0.2, 0).paint("voidBlack")
    body(m, "coralOrange", width=0.5, depth=0.32, belt="bootLeatherDark")
    m.box(0.52, 0.06, 0.34).at(0, HIP - 0.04, 0).paint("voidBlack")
    m.box(0.09, 0.56, 0.02).at(0.0, HIP + 0.04, 0.165).paint("sunGold")
    for y in (0.16, 0.32, 0.46):
        m.box(0.06, 0.05, 0.03).at(0, HIP + y, 0.172).paint("brass")
    arm(m, 1, "coralOrange", "skinLight", width=0.5, forward=8, out=10, bend=20)
    hand = arm(m, -1, "coralOrange", "feltRed", width=0.5, forward=64, bend=16)
    with hand:
        m.box(0.22, 0.24, 0.2).at(0, -0.4, 0).paint("feltRed")
    # The bag: riveted, with a lid that does not quite shut, and what is left of a letter.
    x, z = -0.33, 0.66
    m.box(0.05, 0.12, 0.05).at(x, 0.8, z).paint("iron")
    m.box(0.5, 0.4, 0.28).bevel(0.03).at(x, 0.36, z).paint("fishSilver")
    m.box(0.54, 0.08, 0.32).tilt(x=-7).at(x, 0.76, z).paint("iron")
    for k in (-0.2, 0.2):
        for y in (0.42, 0.66):
            m.box(0.05, 0.05, 0.03).at(x + k, y, z + 0.14).paint("ashDark")
    m.box(0.2, 0.03, 0.16).at(x + 0.04, 0.73, z + 0.14).paint("mapleGold")
    m.box(0.09, 0.034, 0.17).at(x + 0.12, 0.728, z + 0.145).paint("bootLeatherDark")
    for i, (dx, y) in enumerate(((0.16, 0.86), (0.08, 1.02), (0.17, 1.2))):
        m.ball(0.07 - i * 0.012).at(x + dx, y, z + 0.02).paint("ashLight")
    m.stands(1.0, 1.0, x=-0.1, z=0.24)


@head_of("fergus")
def fergus_head(m, v):
    skull(m, "skinLight")
    eyes(m, y=0.28, height=0.11)
    # One brow that is left, and soot.
    m.box(0.12, 0.03, 0.02).at(0.12, 0.37, FRONT + 0.005).paint("voidBlack")
    m.box(0.12, 0.07, 0.02).at(-0.13, 0.12, FRONT + 0.005).paint("ashDark")
    m.box(0.08, 0.05, 0.02).at(0.02, 0.08, FRONT + 0.005).paint("coralDark")
    hair_cap(m, "hairGinger", back=0.2)
    m.box(HEAD + 0.08, 0.13, 0.5).at(0, 0.44, 0).paint("coralOrange")
    m.box(0.42, 0.04, 0.2).at(0, 0.43, 0.3).paint("voidBlack")
    m.box(0.12, 0.1, 0.03).at(0, 0.46, 0.255).paint("sunGold")
    # What sticks out at the top has been on fire.
    for i, x in enumerate((-0.16, -0.03, 0.12)):
        m.cone(0.05, 0.16, 4).tilt(z=(12, -6, -20)[i]).at(x, 0.56, -0.05).paint("voidBlack")


# --- The one who knows it all, on the lip --------------------------------------------------


@townsperson("ignatius")
def ignatius(m, v):
    """Ignatius Shale: short trousers, a waistcoat that is all pockets with a stone in each, and a very small hammer."""
    for x in (-0.13, 0.13):
        m.box(0.15, 0.36, 0.15).at(x, 0.08, 0).paint("skinMid")
        m.box(0.2, 0.18, 0.2).at(x, 0.04, 0).paint("canvas")
        m.box(0.21, 0.1, 0.3).at(x, 0, 0.04).paint("bootLeather")
        m.box(0.22, 0.26, 0.22).at(x, 0.42, 0).paint("clothMustard")
    body(m, "wall", width=0.56, depth=0.38, belt="bootLeather")
    for side in (-1, 1):
        m.box(0.23, 0.5, 0.4).at(side * 0.18, HIP + 0.08, 0).paint("clothGreen")
        for y, colour in ((0.12, "rockLight"), (0.34, "kilnBrick")):
            m.box(0.16, 0.13, 0.05).at(side * 0.18, HIP + y, 0.205).paint("pine")
            m.ball(0.06).at(side * 0.18, HIP + y + 0.08, 0.215).paint(colour if side > 0 else "ivoryLight")
    m.box(0.46, 0.44, 0.22).at(0, HIP + 0.08, -0.28).paint("canvas")
    m.box(0.52, 0.17, 0.17).at(0, HIP + 0.52, -0.28).paint("canvasRed")
    # He has a stone at eye level, and the hammer ready for its opinion.
    hand = arm(m, 1, "wall", "skinMid", width=0.56, forward=58, bend=74)
    with hand:
        m.ball(0.11).at(0, -0.48, 0.02).paint("ivoryLight")
        m.box(0.07, 0.03, 0.05).at(0.02, -0.36, 0.1).paint("paintWhite")
    tool = arm(m, -1, "wall", "skinMid", width=0.56, forward=26, bend=66)
    with tool, m.group() as hammer:
        m.cylinder(0.025, 0.36, 5).at(0, -0.08, 0).paint("woodPale")
        m.box(0.06, 0.07, 0.22).at(0, 0.24, 0).paint("iron")
    hammer.at(0, -0.3, 0).tilt(x=84)
    m.stands(0.8, 0.8)


@head_of("ignatius")
def ignatius_head(m, v):
    skull(m, "skinMid")
    eyes(m, y=0.27, height=0.07)
    beard(m, "hairGrey", length=0.16)
    for side in (-1, 1):
        m.box(0.16, 0.05, 0.05).tilt(z=side * -14).at(side * 0.12, 0.32, FRONT + 0.01).paint("hairGrey")
        m.box(0.06, 0.2, 0.3).at(side * 0.25, 0.18, -0.04).paint("hairGrey")
    m.box(HEAD + 0.04, 0.24, 0.08).at(0, 0.18, -0.21).paint("hairGrey")
    # A hard hat with a lamp on it, in case the hill should have an inside.
    m.lathe([(0.34, 0.38), (0.34, 0.42), (0.28, 0.44), (0.24, 0.58), (0.12, 0.66), (0.0, 0.67)], 9).paint("coralYellow")
    m.box(0.15, 0.15, 0.08).at(0, 0.46, 0.27).paint("iron")
    m.box(0.1, 0.1, 0.03).at(0, 0.485, 0.32).paint("lantern")


# --- The one who sells quiet ----------------------------------------------------------------


@townsperson("minna")
def minna(m, v):
    """Minna Clinker, with a tray at her waist: wax, wool and corks, in rows, and a small bell that she cannot hear."""
    for x in (-0.12, 0.12):
        m.box(0.2, 0.1, 0.27).at(x, 0, 0.04).paint("bootLeather")
    m.lathe([(0.36, 0.08), (0.31, 0.4), (0.25, HIP + 0.04)], 8).paint("clothTeal")
    m.lathe([(0.365, 0.08), (0.355, 0.17)], 8).paint("furPale")
    body(m, "clothTeal", width=0.48, depth=0.3)
    m.box(0.34, 0.5, 0.02).at(0, HIP + 0.02, 0.16).paint("furPale")
    for side in (-1, 1):
        m.box(0.05, 0.56, 0.02).at(side * 0.19, HIP + 0.04, 0.165).paint("post")
        arm(m, side, "clothTeal", "skinDark", width=0.48, forward=34, bend=58)
    m.box(0.86, 0.06, 0.42).at(0, HIP + 0.12, 0.42).paint("crate")
    for z in (0.23, 0.62):
        m.box(0.88, 0.1, 0.03).at(0, HIP + 0.13, z).paint("crateDark")
    for i in range(4):
        x = -0.31 + i * 0.15
        m.ball(0.05).at(x, HIP + 0.18, 0.32).paint(("furPale", "blush", "furPale", "coralLavender")[i])
        m.cylinder(0.045, 0.1, 6, top=0.035).at(x, HIP + 0.18, 0.44).paint("woodPale")
        m.box(0.07, 0.06, 0.07).at(x, HIP + 0.18, 0.55).paint("sunGold")
    m.lathe([(0.08, 0), (0.06, 0.09), (0.02, 0.12)], 7).at(0.34, HIP + 0.18, 0.42).paint("brass")
    m.stands(0.9, 0.9, z=0.14)


@head_of("minna")
def minna_head(m, v):
    skull(m, "skinDark")
    eyes(m, y=0.27)
    # She smiles at everybody, to be on the safe side.
    m.box(0.18, 0.04, 0.02).at(0, 0.08, FRONT + 0.005).paint("paintWhite")
    hair_cap(m, "hairDark", back=0.3)
    m.ball(0.17).at(0, 0.5, -0.12).paint("hairDark")
    m.box(HEAD + 0.07, 0.08, 0.48).at(0, 0.42, 0).paint("feltRed")
    # A cork in each ear, a tuft of wool round it, and a spare.
    for side in (-1, 1):
        m.ball(0.1).at(side * 0.27, 0.12, 0).paint("furPale")
        m.box(0.14, 0.11, 0.11).at(side * 0.38, 0.165, 0).paint("woodPale")
    m.cylinder(0.045, 0.1, 6).at(0.14, 0.56, 0.12).paint("woodPale")


# --- What an errand has one find ---------------------------------------------------------------


def straw_crate(m):
    m.box(1.0, 0.56, 0.74).at(0, 0, 0).paint("crateDark")
    for y in (0.03, 0.22, 0.41):
        m.box(1.04, 0.13, 0.78).at(0, y, 0).paint("crate")
    m.box(0.42, 0.24, 0.02).at(-0.18, 0.16, 0.4).paint("iceBlue")
    m.box(0.92, 0.04, 0.66).at(0, 0.55, 0).paint("wheat")
    # The lid, off and leaning.
    m.box(1.0, 0.72, 0.06).tilt(x=22).at(0.1, 0.0, -0.7).paint("crate")
    for i in range(7):
        m.box(0.24, 0.02, 0.03).turn(i * 51).at(-0.6 + i * 0.2, 0.0, 0.52 + (i % 3) * 0.08).paint("wheat")


def half_a_snowman(m):
    m.ball(0.27, 2).at(0, 0.44, 0).paint("snow")
    m.ball(0.17, 2).at(0, 0.86, 0).paint("snow")
    for x in (-0.06, 0.06):
        m.box(0.04, 0.05, 0.03).at(x, 1.05, 0.15).paint("eye")
    m.box(0.05, 0.05, 0.16).at(0, 1.0, 0.22).paint("coralOrange")


@model("snow-crate", "quests")
def snow_crate(m, v):
    """A crate from the north, its lid off, with half of somebody in it."""
    straw_crate(m)
    half_a_snowman(m)
    m.box(0.08, 0.02, 0.03).at(0, 0.95, 0.16).paint("eye")


@model("snow-crate-warm", "quests")
def snow_crate_warm(m, v):
    """The same, tucked in up to the chin."""
    straw_crate(m)
    half_a_snowman(m)
    m.lathe([(0.42, 0.5), (0.36, 0.7), (0.24, 0.88), (0.2, 0.92)], 9).paint("coralOrange")
    for r, y in ((0.4, 0.6), (0.31, 0.78)):
        m.lathe([(r + 0.012, y), (r - 0.018, y + 0.06)], 9).paint("coralYellow")
    m.box(0.12, 0.02, 0.03).at(0, 0.95, 0.16).paint("coralDark")


# --- What people carry ------------------------------------------------------------------------------


@thing("ladder", sits="free")
def walker_ladder(m, v):
    """A long ladder on a shoulder, from the one before to the one behind: along z, its front end over whoever has it."""
    for x in (-0.17, 0.17):
        m.box(0.07, 0.1, 3.7).at(x, 0, -1.3).paint("woodPale")
    for i in range(9):
        m.box(0.34, 0.05, 0.06).at(0, 0.02, 0.34 - i * 0.41).paint("plank")
    m.box(0.4, 0.12, 0.1).at(0, -0.01, 0.52).paint("canvasRed")


@thing("stones")
def walker_stones(m, v):
    """A tray of stones, still hot: they go under pots and into beds."""
    m.box(0.72, 0.06, 0.44).at(0, -0.02, 0.14).paint("iron")
    for z in (-0.07, 0.35):
        m.box(0.74, 0.1, 0.03).at(0, -0.02, z).paint("ashDark")
    for x, z, colour in ((-0.22, 0.04, "emberMid"), (0.02, 0.06, "rockDark"), (0.24, 0.05, "emberGold"), (-0.1, 0.24, "rockDark"), (0.14, 0.25, "emberMid")):
        m.ball(0.1).scale(1.1, 0.75, 1).at(x, 0.03, z).paint(colour)
    for x, y in ((-0.2, 0.26), (0.2, 0.34)):
        m.ball(0.045).at(x, y, 0.1).paint("ashLight")


# --- What Maud Kippering gives, which is not for sale ------------------------------------------------


@bobber("smoked-cork")
def smoked_cork(m, v):
    """A cork that has hung over her fire since spring, with a curl of smoke that has set."""
    m.cylinder(0.12, 0.24, 8, top=0.14).at(0, -0.12, 0).paint("bootLeather")
    m.lathe([(0.135, 0.02), (0.14, 0.07)], 8).paint("coralOrange")
    for i, (x, y) in enumerate(((0.0, 0.12), (0.05, 0.19), (0.01, 0.26))):
        m.ball(0.05 - i * 0.008).at(x, y, 0).paint("ashLight")


@decor("kipper-line")
def kipper_line(m, v):
    """Four kippers on a line between two posts. In an aquarium it is mostly a warning."""
    for x in (-0.6, 0.6):
        m.cylinder(0.05, 1.0, 6).at(x, 0, 0).paint("post")
        m.lathe([(0.16, 0), (0.12, 0.07)], 7).at(x, 0, 0).paint("rockDark")
    m.box(1.24, 0.03, 0.03).at(0, 0.92, 0).paint("rope")
    for i in range(4):
        x = -0.39 + i * 0.26
        m.lathe([(0.0, 0.3), (0.09, 0.5), (0.08, 0.72), (0.0, 0.86)], 6).scale(1, 1, 0.4).at(x, 0.05, 0).paint(("mapleGold", "bronze")[i % 2])
        m.box(0.14, 0.09, 0.03).at(x, 0.28, 0).paint("bootLeather")
        m.box(0.03, 0.03, 0.05).at(x, 0.8, 0.02).paint("eye")


@hat("chimneypot")
def hat_chimneypot(m, v):
    """A chimney pot with a small cowl. It draws very well."""
    m.lathe([(0.3, 0), (0.3, 0.07), (0.21, 0.1), (0.18, 0.31), (0.22, 0.33), (0.22, 0.38), (0.0, 0.39)], 9).at(0, TOP - 0.04, 0).paint("canvasRed").use("tint")
    m.lathe([(0.225, 0.12), (0.215, 0.18)], 9).at(0, TOP - 0.04, 0).paint("woodPale").use("trim")
    for x, y, r in ((0.02, 0.4, 0.08), (0.1, 0.53, 0.06), (0.05, 0.65, 0.045)):
        m.ball(r).at(x, TOP + y - 0.04, 0).paint("ashLight")
