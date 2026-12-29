"""
The people of Simmerdown's village (task 5.133), made as those in townsfolk.py are: in
robes and wooden slippers, with a towel about them somewhere, and in no hurry.
"""

from townsfolk import FRONT, HEAD, HIP, arm, beard, body, eyes, hair_cap, head_of, skull, townsperson

SOLE = "stormPlankPale"


def slippered(m, skin):
    """Two bare shins on wooden slippers, each on two teeth."""
    for x in (-0.12, 0.12):
        m.box(0.13, 0.34, 0.13).at(x, 0.1, 0).paint(skin)
        m.box(0.17, 0.05, 0.34).at(x, 0.07, 0.04).paint(SOLE)
        for z in (-0.06, 0.12):
            m.box(0.17, 0.07, 0.06).at(x, 0, z).paint("plankDark")
        m.box(0.18, 0.05, 0.07).at(x, 0.12, 0.1).paint("canvasRed")


def robe(m, colour, edge, sash, width=0.54, depth=0.36, hem=0.26):
    """A robe to the shin, crossed over in front, with a broad sash."""
    m.loft([
        [(-width * 0.6, hem, -depth * 0.62), (width * 0.6, hem, -depth * 0.62), (width * 0.6, hem, depth * 0.62), (-width * 0.6, hem, depth * 0.62)],
        [(-width / 2, HIP + 0.06, -depth / 2), (width / 2, HIP + 0.06, -depth / 2), (width / 2, HIP + 0.06, depth / 2), (-width / 2, HIP + 0.06, depth / 2)],
    ]).paint(colour)
    body(m, colour, width=width, depth=depth)
    front = depth / 2 + 0.012
    m.box(0.08, HIP - hem, 0.03).at(0.08, hem, front + 0.03).paint(edge)
    for side in (-1, 1):
        m.box(0.08, 0.42, 0.03).tilt(z=side * 24).at(side * 0.11, HIP + 0.22, front).paint(edge)
    m.box(width + 0.05, 0.17, depth + 0.05).at(0, HIP + 0.06, 0).paint(sash)


@townsperson("bettina")
def bettina(m, v):
    """Bettina Dunk, keeper of the baths: a navy robe, a red sash with the keys on it, and a dipper."""
    slippered(m, "skinMid")
    robe(m, "clothNavy", "porcelain", "parasolRed", width=0.62, depth=0.42)
    for i, x in enumerate((0.16, 0.22, 0.28)):
        m.box(0.04, 0.16 + 0.03 * (i % 2), 0.03).at(x, HIP - 0.1, 0.25).paint("brass")
    arm(m, 1, "clothNavy", "skinMid", width=0.62, thick=0.19, forward=20, bend=74)
    hand = arm(m, -1, "clothNavy", "skinMid", width=0.62, thick=0.19, forward=26, bend=50)
    with hand, m.group() as dipper:
        m.box(0.05, 0.9, 0.05).at(0, -0.3, 0).paint("woodPale")
        m.cylinder(0.13, 0.17, 8, top=0.15).at(0, 0.58, 0.1).paint("woodPale")
        m.cylinder(0.155, 0.04, 8).at(0, 0.62, 0.1).paint("wetCopper")
    dipper.at(0, -0.34, 0.04).tilt(x=52)


@head_of("bettina")
def bettina_head(m, v):
    skull(m, "skinMid")
    eyes(m, y=0.28, height=0.08)
    m.box(0.14, 0.03, 0.03).at(0, 0.11, FRONT).paint("canvasRed")
    hair_cap(m, "hairGrey", height=0.14, back=0.26)
    # A bun, with two sticks through it, and the towel folded in three on top.
    m.ball(0.15).at(0, 0.36, -0.26).paint("hairGrey")
    for s in (-1, 1):
        m.box(0.46, 0.035, 0.035).tilt(z=s * 24).at(0, 0.44, -0.27).paint("parasolRed")
    m.box(0.36, 0.13, 0.3).at(0, HEAD + 0.07, 0.02).paint("porcelain")
    m.box(0.37, 0.04, 0.31).at(0, HEAD + 0.11, 0.02).paint("canvasBlue")


@townsperson("sidony")
def sidony(m, v):
    """Sidony Clogg: thin, an apron over a striped robe, a tape round the neck, slippers under one arm."""
    slippered(m, "skinLight")
    robe(m, "clothTeal", "porcelain", "plankDark", width=0.46, depth=0.3)
    for x in (-0.16, 0.16):
        m.box(0.04, 0.44, 0.31).at(x, HIP + 0.22, 0).paint("porcelain")
    m.box(0.36, 0.44, 0.04).at(0, HIP - 0.32, 0.22).paint("wheat")
    for x in (-0.13, 0.13):
        m.box(0.05, 0.4, 0.03).at(x, HIP + 0.18, 0.18).paint("mapleGold")
    arm(m, 1, "clothTeal", "skinLight", width=0.46, thick=0.14, forward=34, bend=82, out=-10)
    for k, x in enumerate((0.16, 0.3)):
        m.box(0.12, 0.07, 0.34).at(x, HIP + 0.2 + 0.05 * k, 0.32).paint("parasolRed" if k else "canvasBlue")
    arm(m, -1, "clothTeal", "skinLight", width=0.46, thick=0.14, forward=8, bend=30, out=8)


@head_of("sidony")
def sidony_head(m, v):
    skull(m, "skinLight")
    eyes(m, y=0.27)
    for x in (-0.11, 0.11):
        m.box(0.16, 0.02, 0.03).at(x, 0.3, FRONT + 0.02).paint("brass")
        m.box(0.16, 0.02, 0.03).at(x, 0.17, FRONT + 0.02).paint("brass")
    m.box(0.3, 0.05, 0.05).at(0, 0.11, FRONT + 0.01).paint("hairDark")
    hair_cap(m, "hairDark", height=0.1, back=0.2)
    m.box(0.24, 0.1, 0.12).at(0.1, HEAD + 0.05, 0.14).paint("hairDark")


@townsperson("gerda")
def gerda(m, v):
    """Gerda Wringe, laundress: sleeves up, a stack of towels to the chin, pegs all along the sash."""
    slippered(m, "skinDark")
    robe(m, "parasolDark", "porcelain", "wheat", width=0.6, depth=0.4)
    for i in range(6):
        m.box(0.035, 0.12, 0.03).at(-0.24 + i * 0.095, HIP + 0.05, 0.24).paint("woodPale")
    for side in (-1, 1):
        arm(m, side, "parasolDark", "skinDark", width=0.6, thick=0.19, forward=30, bend=66, out=-6 * side, upper=0.22, lower=0.36)
    for k in range(5):
        m.box(0.5 - 0.03 * (k % 2), 0.09, 0.32).at(0.02 * (k % 3), HIP + 0.02 + k * 0.095, 0.42).paint("porcelain" if k % 2 == 0 else ("lampSky", "lampRose")[k // 2 % 2])


@head_of("gerda")
def gerda_head(m, v):
    skull(m, "skinDark")
    eyes(m)
    m.box(0.16, 0.03, 0.03).at(0, 0.12, FRONT).paint("canvasRed")
    # A cloth tied over the hair, with its two ends up.
    m.box(HEAD + 0.06, 0.15, 0.48).at(0, HEAD - 0.07, 0).paint("lampRose")
    m.box(HEAD + 0.02, 0.3, 0.08).at(0, 0.14, -0.21).paint("hairDark")
    for s in (-1, 1):
        m.box(0.09, 0.18, 0.06).tilt(z=s * -26).at(s * 0.07, HEAD + 0.05, 0.16).paint("lampRose")


@townsperson("wendell")
def wendell(m, v):
    """Wendell Tarry: a guest's robe over travelling trousers, one bag, and a bird's nest in it."""
    slippered(m, "skinLight")
    robe(m, "porcelain", "canvasBlue", "canvasBlue", width=0.56, depth=0.38)
    arm(m, 1, "porcelain", "skinLight", width=0.56, thick=0.17, forward=14, bend=88)
    m.cylinder(0.07, 0.11, 7).at(0.24, HIP + 0.26, 0.4).paint("clothTeal")
    arm(m, -1, "porcelain", "skinLight", width=0.56, thick=0.17, forward=4, bend=8)
    # The bag, on the ground beside him, open at the top.
    m.box(0.3, 0.42, 0.56).at(-0.56, 0, 0.06).paint("bootLeather")
    for z in (-0.12, 0.24):
        m.box(0.32, 0.43, 0.05).at(-0.56, 0, z).paint("brass")
    m.cylinder(0.17, 0.1, 8).at(-0.56, 0.42, 0.06).paint("wheat")
    m.ball(0.1).scale(1, 0.9, 1.3).at(-0.56, 0.47, 0.06).paint("clothGrey")
    m.box(0.05, 0.04, 0.08).at(-0.56, 0.55, 0.2).paint("mapleGold")


@head_of("wendell")
def wendell_head(m, v):
    skull(m, "skinLight")
    eyes(m, y=0.26, height=0.05)
    m.box(0.13, 0.1, 0.07).at(0, 0.14, FRONT + 0.01).paint("blush")
    m.box(0.2, 0.03, 0.03).at(0, 0.08, FRONT).paint("canvasRed")
    beard(m, "hairGinger", length=0.1)
    hair_cap(m, "hairGinger", height=0.08, back=0.22)
    m.box(0.4, 0.12, 0.34).at(0, HEAD + 0.05, 0).paint("cloudWhite")
    m.box(0.41, 0.04, 0.35).at(0, HEAD + 0.09, 0).paint("parasolRed")
    m.box(0.12, 0.2, 0.05).at(0.17, HEAD - 0.12, 0.2).paint("cloudWhite")
