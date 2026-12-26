"""
The people of Lashings (task 5.67.1), made as those in townsfolk.py are: a
body and a head for each, facing +z. They are in the town's own file and
fetched with it. One of them is a parrot.
"""

from kit import model
from kit_growth import blade, limb
from townsfolk import FRONT, HEAD, HIP, arm, beard, body, crate, eyes, hair_cap, legs, sitting, skull

GROUP = "islet-lashings"


def person(name):
    return model("townsfolk-" + name, GROUP)


def head(name):
    return model("townsfolk-" + name + "-head", GROUP, sits="joint")


# She travels (passengers.py), so she is in the file that every place has.
@model("townsfolk-wren", "townsfolk")
def wren(m, v):
    """Wren Orlop, ten, who was born here: feet wide apart, a jacket of corks, and a rope for a belt."""
    hip = 0.44
    for s in (-1, 1):
        m.box(0.16, hip - 0.08, 0.17).tilt(z=s * 9).at(s * 0.17, 0.08, 0).paint("clothNavy")
        m.box(0.16, 0.08, 0.26).at(s * 0.2, 0, 0.04).paint("skinTan")
    m.box(0.42, 0.46, 0.27).at(0, hip, 0).paint("canvas")
    for y in (hip + 0.12, hip + 0.3):
        for x in (-0.15, 0, 0.15):
            m.box(0.13, 0.15, 0.36).at(x, y, 0).paint("woodPale" if (x + y) % 0.3 > 0.1 else "barrel")
    m.box(0.45, 0.07, 0.31).at(0, hip, 0).paint("rope")
    m.box(0.07, 0.26, 0.05).at(0.14, hip - 0.2, 0.17).paint("rope")
    arm(m, 1, "canvas", "skinTan", width=0.42, neck=hip + 0.48, out=42, upper=0.16, lower=0.24, thick=0.13)
    arm(m, -1, "canvas", "skinTan", width=0.42, neck=hip + 0.48, out=38, upper=0.16, lower=0.24, thick=0.13)


@model("townsfolk-wren-head", "townsfolk", sits="joint")
def wren_head(m, v):
    skull(m, "skinTan")
    eyes(m, height=0.13, width=0.1)
    hair_cap(m, "hairGinger", back=0.3)
    for s in (-1, 1):
        # Two plaits that stand out as they do on a rolling deck.
        limb(m, [(s * 0.22, 0.24, -0.08, 0.08), (s * 0.4, 0.2, -0.1, 0.07), (s * 0.52, 0.06, -0.08, 0.05)], "hairGinger", 5)
        m.box(0.12, 0.07, 0.12).at(s * 0.46, 0.09, -0.09).paint("coralYellow")
        m.box(0.09, 0.05, 0.03).at(s * 0.16, 0.13, FRONT).paint("blush")
    m.box(0.14, 0.05, 0.03).at(0.02, 0.08, FRONT).paint("roofDark")


@person("brack")
def brack(m, v):
    """Captain Orlo Brack of the Bailers: a coat that has been wet since it was made, a bucket, and a horn for his ear."""
    legs(m, "clothGrey", "bootLeatherDark", leg=0.21)
    m.lathe([(0.42, 0.24), (0.36, 0.6), (0.31, HIP + 0.12)], 9).scale(1, 1, 0.78).paint("clothTeal")
    body(m, "clothTeal", width=0.6, depth=0.4)
    m.box(0.64, 0.12, 0.44).at(0, HIP, 0).paint("bootLeatherDark")
    m.box(0.16, 0.16, 0.05).at(0, HIP - 0.02, 0.22).paint("brass")
    for i in range(3):
        for s in (-1, 1):
            m.box(0.07, 0.07, 0.04).at(s * 0.13, 0.86 + i * 0.13, 0.2).paint("brass")
    for s in (-1, 1):
        m.box(0.22, 0.08, 0.3).at(s * 0.35, 1.2, 0).paint("brass")
    hand = arm(m, 1, "clothTeal", "skinMid", width=0.6, forward=10, bend=30)
    with hand, m.group() as pail:
        m.lathe([(0.15, 0), (0.21, 0.3)], 8).paint("fishSilver")
        m.cylinder(0.18, 0.03, 8).at(0, 0.24, 0).paint("poolTurquoise")
        limb(m, [(-0.2, 0.3, 0, 0.02), (0, 0.46, 0, 0.02), (0.2, 0.3, 0, 0.02)], "iron", 3)
    pail.at(0, -0.76, 0.06).tilt(x=40)
    horn = arm(m, -1, "clothTeal", "skinMid", width=0.6, out=30, forward=20, bend=128, upper=0.3, lower=0.34)
    with horn:
        limb(m, [(0, -0.3, 0, 0.04), (0.02, -0.42, 0.08, 0.05), (-0.1, -0.5, 0.26, 0.16)], "brass", 7)


@head("brack")
def brack_head(m, v):
    skull(m, "skinMid")
    eyes(m, y=0.26, height=0.08)
    beard(m, "paintWhite", 0.36)
    for s in (-1, 1):
        m.box(0.16, 0.06, 0.05).tilt(z=s * 12).at(s * 0.12, 0.33, FRONT).paint("paintWhite")
        m.box(0.08, 0.14, 0.12).at(s * 0.26, 0.18, 0).paint("skinMid")
    m.box(HEAD + 0.06, 0.12, 0.48).at(0, 0.42, 0).paint("clothNavy")
    m.loft([[(x, y, z) for x, y in ((-0.44, 0.5), (0.44, 0.5), (0.3, 0.74), (0, 0.84), (-0.3, 0.74))] for z in (-0.12, 0.12)]).paint("clothNavy")
    m.box(0.92, 0.05, 0.28).at(0, 0.48, 0).paint("brass")
    # Somebody has put a cork in it.
    m.cylinder(0.05, 0.08, 6).at(0, 0.8, 0).paint("woodPale")


@person("mercy")
def mercy(m, v):
    """Mercy Windlass, who has the cranes: black to the ground, gloves to the elbow, a hook on a chain, and a second cup."""
    m.lathe([(0.46, 0), (0.4, 0.3), (0.28, HIP + 0.06)], 9).paint("wreckTar")
    m.lathe([(0.47, 0.02), (0.46, 0.1)], 9).paint("roofDark")
    body(m, "wreckTar", width=0.48, depth=0.3)
    m.box(0.5, 0.1, 0.32).at(0, HIP + 0.02, 0).paint("bootLeather")
    m.box(0.2, 0.16, 0.04).at(0, 1.04, 0.15).paint("paintWhite")
    hand = arm(m, 1, "wreckTar", "bootLeather", width=0.48, forward=30, bend=70)
    with hand:
        for s in (-1, 1):
            m.cylinder(0.055, 0.1, 6).at(s * 0.07, -0.36, 0.08).paint("paintWhite" if s > 0 else "wallBlue")
    hook = arm(m, -1, "wreckTar", "bootLeather", width=0.48, forward=6, bend=12)
    with hook:
        limb(m, [(0, -0.3, 0, 0.03), (0, -0.52, 0, 0.03), (0, -0.62, 0.1, 0.04), (0, -0.7, 0.02, 0.04), (0, -0.62, -0.09, 0.03)], "iron", 5)


@head("mercy")
def mercy_head(m, v):
    skull(m, "skinDark")
    eyes(m, height=0.09)
    hair_cap(m, "hairGrey", back=0.24)
    m.ball(0.17).at(0, 0.36, -0.26).paint("hairGrey")
    # A shawl over it, against the drips.
    m.box(HEAD + 0.1, 0.09, 0.5).at(0, 0.5, -0.02).paint("wreckTar")
    for s in (-1, 1):
        m.box(0.07, 0.46, 0.42).at(s * 0.27, 0.06, -0.04).paint("wreckTar")
    m.box(0.16, 0.03, 0.03).at(0, 0.09, FRONT).paint("roofDark")


@person("tully")
def tully(m, v):
    """Tully Splice, shipwright, in more rope than clothes, with a spike to open knots and nothing to drive a nail with."""
    legs(m, "canvas", "bootLeatherLight")
    body(m, "clothMustard", width=0.52, depth=0.32, belt="rope")
    for i, (y, t) in enumerate(((0.74, 6), (0.84, -5), (0.94, 8), (1.04, -4))):
        m.box(0.58, 0.07, 0.38).tilt(z=t).at(0, y, 0).paint("rope" if i % 2 else "crateDark")
    for r in (0.2, 0.27):
        m.lathe([(r, 0), (r + 0.05, 0.06), (r, 0.12)], 8).tilt(x=78, z=8).at(-0.1, 0.98, 0.24).paint("rope")
    arm(m, 1, "clothMustard", "skinTan", width=0.52, forward=34, bend=76, upper=0.28, lower=0.28)
    hand = arm(m, -1, "clothMustard", "skinTan", width=0.52, forward=30, bend=88, upper=0.28, lower=0.28)
    with hand:
        m.cone(0.06, 0.5, 6).tilt(x=180).at(0, -0.26, 0.02).paint("ivoryLight")


@head("tully")
def tully_head(m, v):
    skull(m, "skinTan")
    eyes(m, height=0.09)
    m.box(HEAD + 0.05, 0.14, 0.47).at(0, 0.4, 0).paint("canvasBlue")
    m.box(0.12, 0.12, 0.2).at(0.2, 0.36, -0.3).paint("canvasBlue")
    m.box(0.3, 0.13, 0.06).at(0, -0.02, FRONT).paint("hairDark")
    m.box(0.1, 0.06, 0.14).at(-0.25, 0.3, 0.02).paint("woodPale")
    # The end of a cord between the teeth.
    limb(m, [(-0.1, 0.1, FRONT + 0.03, 0.025), (0.1, 0.1, FRONT + 0.05, 0.025), (0.22, -0.06, FRONT + 0.02, 0.025)], "rope", 3)


@person("nettie")
def nettie(m, v):
    """Nettie Broadbowl, cook to the living and to the dead: as wide as her pot, with a ladle for a sceptre."""
    m.lathe([(0.5, 0.06), (0.48, 0.4), (0.38, HIP + 0.1)], 9).scale(1, 1, 0.84).paint("canvasRed")
    for s in (-1, 1):
        m.box(0.2, 0.1, 0.3).at(s * 0.16, 0, 0.12).paint("bootLeatherDark")
    body(m, "canvasRed", width=0.66, depth=0.46)
    m.box(0.52, 0.94, 0.05).at(0, 0.16, 0.38).tilt(x=-6).paint("paintWhite")
    m.box(0.2, 0.22, 0.05).at(0.12, 0.42, 0.42).paint("canvasBlue")
    m.box(0.12, 0.09, 0.03).at(-0.1, 0.7, 0.36).paint("coralOrange")
    arm(m, 1, "canvasRed", "skinLight", width=0.66, out=34, bend=40, upper=0.22, lower=0.3, thick=0.19)
    hand = arm(m, -1, "canvasRed", "skinLight", width=0.66, forward=40, bend=74, upper=0.24, lower=0.28, thick=0.19)
    with hand, m.group() as ladle:
        m.box(0.05, 0.62, 0.05).at(0, 0, 0).paint("fishSilver")
        m.lathe([(0.04, 0), (0.13, 0.06), (0.15, 0.13)], 7).at(0, 0.6, 0.06).paint("fishSilver")
    ladle.at(0, -0.34, 0.02).tilt(x=66)


@head("nettie")
def nettie_head(m, v):
    m.box(0.52, 0.46, 0.44).at(0, 0.02, 0).paint("skinLight")
    eyes(m, height=0.09, apart=0.12)
    for s in (-1, 1):
        m.box(0.12, 0.09, 0.03).at(s * 0.17, 0.11, FRONT + 0.01).paint("blush")
        m.ball(0.14).at(s * 0.26, 0.18, -0.06).paint("hairBrown")
    m.box(0.24, 0.05, 0.03).at(0, 0.07, FRONT + 0.01).paint("roofDark")
    m.box(0.56, 0.12, 0.48).at(0, 0.42, 0).paint("canvas")
    m.ball(0.34).scale(1, 0.62, 0.9).at(0, 0.46, -0.02).paint("canvas")


@person("purser")
def purser(m, v):
    """The Purser, who buys fish. He is a parrot, on a perch with a ledger hung from it and his captain's chain of office round his chest."""
    m.box(0.62, 0.1, 0.62).paint("wreckDeckDark")
    limb(m, [(0, 0.1, 0, 0.07), (0, 0.98, 0, 0.06)], "wreckHullTop", 6)
    m.box(0.96, 0.08, 0.09).at(0, 0.96, 0).paint("woodPale")
    m.box(0.34, 0.42, 0.08).at(0.26, 0.48, 0.09).paint("canvasRed")
    m.box(0.28, 0.36, 0.03).at(0.26, 0.51, 0.13).paint("paintWhite")
    m.box(0.03, 0.12, 0.03).at(0.26, 0.88, 0.09).paint("rope")
    m.lathe([(0.1, 0), (0.14, 0.05)], 7).at(-0.42, 1.03, 0).paint("brass")
    # The bird himself.
    m.lathe([(0.1, 1.02), (0.21, 1.16), (0.22, 1.34), (0.14, 1.5)], 8).paint("steamBright")
    m.box(0.22, 0.22, 0.06).at(0, 1.14, 0.17).paint("coralYellow")
    for x, y in ((-0.12, 1.36), (-0.06, 1.3), (0, 1.28), (0.06, 1.3), (0.12, 1.36)):
        m.box(0.055, 0.055, 0.04).at(x, y, 0.2).paint("sunGold")
    for s in (-1, 1):
        blade(m, [(s * 0.18, 1.44, 0), (s * 0.27, 1.22, -0.04), (s * 0.16, 0.92, -0.16)], (0.08, 0.15, 0), "canvasBlue", 0.4, "solid", side=(0.3, 1))
        m.box(0.07, 0.07, 0.12).at(s * 0.08, 1.0, 0.06).paint("coralOrange")
    for x, colour in ((-0.07, "canvasRed"), (0, "coralYellow"), (0.07, "canvasBlue")):
        blade(m, [(x, 1.12, -0.12), (x * 1.6, 0.8, -0.24), (x * 2, 0.44, -0.26)], (0.05, 0.07, 0), colour, 0.4, "solid", side=(1, 0))
    m.stands(0.6)


@head("purser")
def purser_head(m, v):
    """The neck is his own, and so is the hat, which was not always."""
    m.ball(0.2, 2).scale(1, 1.05, 1.05).at(0, -0.04, 0.01).paint("steamBright")
    m.box(0.3, 0.17, 0.06).at(0, 0.1, 0.17).paint("paintWhite")
    for s in (-1, 1):
        m.box(0.07, 0.09, 0.05).at(s * 0.1, 0.14, 0.19).paint("eye")
    limb(m, [(0, 0.16, 0.16, 0.1), (0, 0.13, 0.32, 0.08), (0, 0.0, 0.36, 0.02)], "wreckTar", 5)
    m.loft([[(x, y, z) for x, y in ((-0.32, 0.31), (0.32, 0.31), (0.22, 0.48), (0, 0.55), (-0.22, 0.48))] for z in (-0.09, 0.09)]).paint("clothNavy")
    m.box(0.66, 0.04, 0.22).at(0, 0.3, 0).paint("sunGold")
    m.box(0.08, 0.08, 0.03).at(0, 0.4, 0.1).paint("paintWhite")


@person("maybury")
def maybury(m, v):
    """Captain Isolde Maybury of the Searchers, on a chest that she is looking for, with the map the wrong way up."""
    m.box(0.8, 0.3, 0.5).at(0, 0, -0.08).paint("wreckHull")
    m.box(0.84, 0.13, 0.54).at(0, 0.3, -0.08).paint("dyeShade")
    for x in (-0.3, 0.3):
        m.box(0.09, 0.44, 0.56).at(x, 0, -0.08).paint("brass")
    m.box(0.14, 0.14, 0.05).at(0, 0.22, 0.18).paint("brass")
    sitting(m, "clothGrey", "bootLeatherDark", out=0.36)
    with m.group() as top:
        body(m, "clothPurple", width=0.52, depth=0.34)
        m.box(0.12, 0.6, 0.03).at(0, HIP, 0.17).paint("paintWhite")
        m.box(0.56, 0.1, 0.38).at(0, HIP, 0).paint("bootLeather")
        for s in (-1, 1):
            m.box(0.19, 0.07, 0.26).at(s * 0.3, 1.2, 0).paint("sunGold")
        for s in (-1, 1):
            hand = arm(m, s, "clothPurple", "skinLight", width=0.52, forward=40, bend=62, upper=0.26, lower=0.3)
        with hand, m.group() as chart:
            m.box(0.72, 0.5, 0.02).paint("canvas")
            for x, y in ((-0.24, 0.32), (-0.12, 0.26), (0.0, 0.3), (0.1, 0.2)):
                m.box(0.07, 0.035, 0.03).at(x, y, 0).paint("canvasRed")
            m.box(0.12, 0.035, 0.03).tilt(z=45).at(0.24, 0.12, 0).paint("canvasRed")
            m.box(0.12, 0.035, 0.03).tilt(z=-45).at(0.16, 0.12, 0).paint("canvasRed")
        chart.at(0.34, -0.3, 0.12).tilt(x=84)
    top.at(0, -0.24, 0)


@head("maybury")
def maybury_head(m, v):
    skull(m, "skinLight")
    hair_cap(m, "paintWhite", back=0.4)
    # Glasses as thick as the bottoms of bottles, which they were.
    for s in (-1, 1):
        m.cylinder(0.115, 0.08, 8).tilt(x=90).at(s * 0.12, 0.23, FRONT).paint("wreckTar")
        m.cylinder(0.09, 0.1, 8).tilt(x=90).at(s * 0.12, 0.23, FRONT).paint("glassPale")
        m.box(0.04, 0.05, 0.02).at(s * 0.12, 0.2, FRONT + 0.1).paint("eye")
    m.box(0.14, 0.04, 0.03).at(0.02, 0.07, FRONT).paint("roofDark")
    m.box(0.62, 0.05, 0.6).at(0, 0.44, 0).paint("bootLeatherDark")
    m.lathe([(0.27, 0.46), (0.24, 0.68), (0.1, 0.74)], 8).paint("bootLeatherDark")
    blade(m, [(0.2, 0.5, 0.1), (0.42, 0.72, -0.06), (0.62, 0.66, -0.3)], (0.07, 0.14, 0), "coralRed", 0.4, "solid", side=(0.3, 1))
