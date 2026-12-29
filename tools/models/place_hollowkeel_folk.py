"""
The people of Hollowkeel (task 5.133), made as those in townsfolk.py are. Four of
them went down with the ship and have not let it spoil their day: the captain and the
mate are bones by now, the landlady and the lookout only pale. Three are alive.
"""

from townsfolk import FRONT, HIP, arm, beard, body, eyes, hair_cap, head_of, legs, skull, townsperson

BONE, SHADE = "boneOld", "boneOldShade"


def bone_legs(m, boots=True):
    for x in (-0.12, 0.12):
        m.box(0.1, 0.5, 0.1).at(x, 0.08, 0).paint(BONE)
        m.box(0.15, 0.1, 0.13).at(x, 0.34, 0).paint(SHADE)
        if boots:
            m.box(0.2, 0.3, 0.2).at(x, 0, 0).paint("wreckTar")
            m.box(0.2, 0.1, 0.3).at(x, 0, 0.05).paint("wreckTar")
        else:
            m.box(0.12, 0.08, 0.28).at(x, 0, 0.06).paint(SHADE)


def bare_skull(m):
    """A skull with a jaw of its own, and a green light where it looks out."""
    m.box(0.44, 0.34, 0.42).at(0, 0.14, 0).paint(BONE)
    m.box(0.3, 0.12, 0.34).at(0, 0.02, 0.03).paint(SHADE)
    for x in (-0.11, 0.11):
        m.box(0.13, 0.13, 0.03).at(x, 0.21, FRONT).paint("eye")
        m.box(0.05, 0.05, 0.03).at(x, 0.25, FRONT + 0.012).paint("reedGlow").use("lamp")
    m.box(0.06, 0.07, 0.03).at(0, 0.145, FRONT).paint("eye")
    for x in (-0.09, -0.03, 0.03, 0.09):
        m.box(0.04, 0.06, 0.03).at(x, 0.075, FRONT).paint("ivoryLight")


@townsperson("stroud")
def stroud(m, v):
    """Captain Marguerite Stroud: a long blue coat with room in it, a sash, and one sleeve pinned up."""
    bone_legs(m)
    m.lathe([(0.4, 0.24), (0.34, 0.6), (0.29, HIP + 0.1)], 8).paint("clothNavy")
    body(m, "clothNavy", width=0.54, depth=0.32, belt="canvasRed")
    # Open down the front, on her ribs.
    m.box(0.2, 0.46, 0.03).at(0, HIP + 0.14, 0.16).paint("eye")
    for y in (0.2, 0.31, 0.42):
        m.box(0.2, 0.05, 0.03).at(0, HIP + y, 0.18).paint(BONE)
    for x in (-0.15, 0.15):
        m.box(0.06, 0.54, 0.03).at(x, HIP + 0.08, 0.165).paint("brass")
        m.box(0.2, 0.08, 0.34).at(x * 1.8, HIP + 0.53, 0).paint("brass")
    arm(m, 1, "clothNavy", BONE, width=0.54, thick=0.16, forward=24, bend=70)
    hand = arm(m, -1, "clothNavy", BONE, width=0.54, thick=0.16, forward=10, bend=20)
    with hand, m.group() as stick:
        m.box(0.05, 0.86, 0.05).at(0, -0.5, 0).paint("wreckHull")
        m.box(0.12, 0.08, 0.12).at(0, 0.36, 0).paint("brass")
    stick.at(0, -0.3, 0.02).tilt(x=28)


@head_of("stroud")
def stroud_head(m, v):
    bare_skull(m)
    m.box(0.5, 0.36, 0.08).at(0, 0.06, -0.22).paint("hairGrey")
    for x in (-0.25, 0.25):
        m.box(0.05, 0.4, 0.2).at(x, 0.02, -0.12).paint("hairGrey")
    m.loft([[(-0.46, 0.46, -0.1), (0.46, 0.46, -0.1), (0.2, 0.46, 0.32), (-0.2, 0.46, 0.32)], [(-0.4, 0.62, -0.12), (0.4, 0.62, -0.12), (0.1, 0.8, 0.2), (-0.1, 0.8, 0.2)]]).paint("clothNavy")
    m.box(0.72, 0.05, 0.04).at(0, 0.6, -0.12).paint("brass")
    m.box(0.12, 0.12, 0.03).at(0, 0.56, 0.3).paint("reedGlow")
    m.box(0.07, 0.4, 0.12).at(-0.3, 0.6, -0.1).tilt(z=24).paint("canvasRed")


@townsperson("crake")
def crake(m, v):
    """Ignatius Crake, mate: a striped jersey over nothing much, arms folded, for these ninety years."""
    bone_legs(m, boots=False)
    for x in (-0.12, 0.12):
        m.box(0.2, 0.34, 0.2).at(x, 0.28, 0).paint("thatchWet")
    body(m, "fenStoneTop", width=0.5, depth=0.28, belt="rope")
    for y in (0.16, 0.3, 0.44):
        m.box(0.51, 0.07, 0.29).at(0, HIP + y, 0).paint("canvasBlue")
    arm(m, 1, "fenStoneTop", BONE, width=0.5, thick=0.14, forward=42, bend=78, out=-14)
    arm(m, -1, "fenStoneTop", BONE, width=0.5, thick=0.14, forward=50, bend=74, out=14)
    m.box(0.3, 0.12, 0.05).at(0, HIP + 0.44, 0.17).paint("canvasRed")


@head_of("crake")
def crake_head(m, v):
    bare_skull(m)
    m.lathe([(0.27, 0.42), (0.28, 0.5), (0.2, 0.64), (0.0, 0.7)], 8).paint("canvasRed")
    m.box(0.16, 0.07, 0.1).at(-0.26, 0.42, -0.12).paint("canvasRed")
    # A pipe, lit. The smoke comes out where it can.
    m.box(0.04, 0.04, 0.22).at(0.12, 0.08, FRONT + 0.1).paint("bogWood")
    m.box(0.09, 0.12, 0.09).at(0.12, 0.07, FRONT + 0.22).paint("bogWood")
    m.box(0.06, 0.03, 0.06).at(0.12, 0.185, FRONT + 0.22).paint("reedGlow").use("lamp")


@townsperson("nessa")
def nessa(m, v):
    """Nessa Grout, landlady: broad, pale to the hem, where she stops. A cloth over one shoulder."""
    m.lathe([(0.12, 0.0), (0.34, 0.2), (0.42, 0.42), (0.33, HIP + 0.1)], 9).paint("spiritPale")
    m.lathe([(0.35, 0.24), (0.43, 0.4), (0.4, 0.48)], 9).paint("ghostPath")
    body(m, "ghostPath", width=0.62, depth=0.38, belt="ghostWall")
    m.box(0.4, 0.62, 0.05).at(0, HIP - 0.2, 0.21).paint("moonlight")
    m.box(0.16, 0.36, 0.42).at(0.24, HIP + 0.28, 0).paint("moonlight")
    arm(m, 1, "ghostPath", "spiritPale", width=0.62, thick=0.17, forward=24, bend=82)
    hand = arm(m, -1, "ghostPath", "spiritPale", width=0.62, thick=0.17, forward=20, bend=86)
    with hand, m.group() as mug:
        m.cylinder(0.12, 0.24, 8).paint("wreckHullTop")
        m.cylinder(0.125, 0.04, 8).at(0, 0.05, 0).paint("iron")
        m.cylinder(0.1, 0.06, 8).at(0, 0.22, 0).paint("moonlight")
    mug.at(0, -0.36, 0.1).tilt(x=90)


@head_of("nessa")
def nessa_head(m, v):
    skull(m, "spiritPale")
    eyes(m)
    hair_cap(m, "ghostWall", back=0.34)
    m.ball(0.17).at(0, 0.5, -0.06).paint("ghostWall")
    m.box(0.2, 0.04, 0.03).at(0, 0.1, FRONT).paint("ghostCloth")
    for x in (-0.14, 0.14):
        m.box(0.09, 0.05, 0.03).at(x, 0.15, FRONT).paint("paneRose" if x > 0 else "paneRose")


@townsperson("wilmot")
def wilmot(m, v):
    """Wilmot Peek, lookout, fifteen for ninety years: thin, pale, and a spyglass longer than his arm."""
    m.lathe([(0.08, 0.0), (0.2, 0.18), (0.26, 0.4), (0.22, HIP + 0.05)], 8).paint("spiritPale")
    body(m, "ghostPath", width=0.42, depth=0.26, belt="rope")
    m.box(0.14, 0.4, 0.03).at(0, HIP + 0.12, 0.13).paint("moonlight")
    arm(m, 1, "ghostPath", "spiritPale", width=0.42, thick=0.13, forward=12, bend=30)
    hand = arm(m, -1, "ghostPath", "spiritPale", width=0.42, thick=0.13, forward=60, bend=70)
    with hand, m.group() as glass:
        m.cylinder(0.05, 0.4, 7, top=0.06).paint("brass")
        m.cylinder(0.07, 0.36, 7, top=0.08).at(0, 0.38, 0).paint("wreckHull")
    glass.at(0, -0.3, 0).tilt(x=100)


@head_of("wilmot")
def wilmot_head(m, v):
    skull(m, "spiritPale")
    eyes(m, height=0.13)
    hair_cap(m, "fenStoneTop", height=0.16)
    m.box(0.12, 0.2, 0.05).at(0.12, 0.34, FRONT).tilt(z=-14).paint("fenStoneTop")
    m.box(0.52, 0.09, 0.48).at(0, 0.44, 0).paint("canvasBlue")
    m.box(0.09, 0.3, 0.05).at(-0.18, 0.2, -0.26).paint("canvasBlue")


@townsperson("harrow")
def harrow(m, v):
    """Moll Harrow, sexton: alive, tall, earth to the elbow, leaning on a spade."""
    legs(m, "peat", "bootLeatherDark", leg=0.18)
    m.lathe([(0.36, 0.34), (0.3, 0.6), (0.27, HIP + 0.1)], 8).paint("clothGrey")
    body(m, "clothGrey", width=0.5, depth=0.3, belt="bootLeather")
    m.box(0.5, 0.12, 0.34).at(0, HIP + 0.5, 0).paint("clothGreen")
    m.box(0.16, 0.36, 0.05).at(-0.1, HIP + 0.2, 0.17).paint("clothGreen")
    arm(m, 1, "clothGrey", "riverTeaDeep", width=0.5, forward=16, bend=30)
    hand = arm(m, -1, "clothGrey", "riverTeaDeep", width=0.5, forward=44, bend=30)
    with hand, m.group() as spade:
        m.box(0.06, 0.98, 0.06).at(0, -0.68, 0).paint("woodPale")
        m.box(0.26, 0.06, 0.06).at(0, 0.28, 0).paint("woodPale")
        m.box(0.28, 0.36, 0.05).at(0, -0.92, 0).paint("iron")
    spade.at(0, -0.28, 0).tilt(x=74)


@head_of("harrow")
def harrow_head(m, v):
    skull(m, "skinTan")
    eyes(m, height=0.08)
    hair_cap(m, "hairDark", back=0.42)
    m.box(0.22, 0.04, 0.03).at(0, 0.1, FRONT).paint("skinDark")
    m.lathe([(0.42, 0.44), (0.4, 0.5), (0.25, 0.5)], 9).paint("wreckTar")
    m.lathe([(0.25, 0.48), (0.22, 0.78), (0.2, 0.8)], 8).paint("wreckTar")
    m.lathe([(0.26, 0.5), (0.25, 0.58)], 8).paint("clothGreen")


@townsperson("dabney")
def dabney(m, v):
    """Dabney Wrackley, outfitter: round, delighted, wearing some of everything the tide has brought."""
    legs(m, "clothMustard", "wreckTar", leg=0.22)
    body(m, "clothPurple", width=0.66, depth=0.42, belt="brass")
    m.box(0.2, 0.56, 0.04).at(0, HIP + 0.06, 0.21).paint("ivoryLight")
    for x in (-0.22, 0.22):
        m.box(0.14, 0.52, 0.04).at(x, HIP + 0.06, 0.215).paint("canvasRed" if x > 0 else "clothTeal")
    m.box(0.46, 0.12, 0.4).at(0, HIP + 0.52, 0).paint("boneOld")
    arm(m, 1, "clothPurple", "skinDark", width=0.66, thick=0.18, forward=30, bend=56, out=22)
    arm(m, -1, "clothPurple", "skinDark", width=0.66, thick=0.18, forward=30, bend=56, out=-22)


@head_of("dabney")
def dabney_head(m, v):
    skull(m, "skinDark")
    eyes(m)
    beard(m, "hairDark", 0.1)
    # Three hats, one on the other: he is minding two of them.
    m.lathe([(0.4, 0.42), (0.38, 0.48), (0.26, 0.48)], 9).paint("clothTeal")
    m.lathe([(0.26, 0.46), (0.24, 0.6)], 8).paint("clothTeal")
    m.lathe([(0.32, 0.6), (0.3, 0.65), (0.2, 0.65)], 9).paint("canvasRed")
    m.lathe([(0.2, 0.64), (0.18, 0.76)], 8).paint("canvasRed")
    m.lathe([(0.22, 0.76), (0.2, 0.8), (0.12, 0.92), (0, 0.94)], 8).paint("brass")


@townsperson("jonty")
def jonty(m, v):
    """Jonty Spile, who has a map: sand all over, braces, a shovel on one shoulder."""
    legs(m, "thatch", "bootLeather")
    body(m, "canvas", width=0.48, depth=0.3, belt="bootLeatherDark")
    for x in (-0.13, 0.13):
        m.box(0.06, 0.6, 0.32).at(x, HIP, 0).paint("canvasRed")
    hand = arm(m, 1, "canvas", "skinLight", width=0.48, forward=34, bend=66)
    with hand, m.group() as chart:
        m.box(0.44, 0.03, 0.34).paint("ivoryLight")
        m.box(0.08, 0.035, 0.08).at(0.08, 0.002, 0.04).paint("canvasRed")
    chart.at(-0.12, -0.32, 0.12).tilt(x=70)
    arm(m, -1, "canvas", "skinLight", width=0.48, forward=18, bend=110)
    with m.group() as shovel:
        m.box(0.05, 1.3, 0.05).paint("woodPale")
        m.box(0.26, 0.34, 0.05).at(0, 1.28, 0).paint("iron")
    shovel.at(-0.3, 0.78, 0.2).tilt(x=-34)


@head_of("jonty")
def jonty_head(m, v):
    skull(m, "skinLight")
    eyes(m)
    hair_cap(m, "hairGinger")
    m.box(0.1, 0.06, 0.03).at(0, 0.17, FRONT + 0.01).paint("blush")
    m.box(0.18, 0.04, 0.03).at(0.02, 0.09, FRONT).paint("skinTan")
    m.lathe([(0.38, 0.44), (0.34, 0.49), (0.24, 0.5)], 9).paint("rope")
    m.lathe([(0.25, 0.48), (0.2, 0.62), (0, 0.66)], 8).paint("rope")
