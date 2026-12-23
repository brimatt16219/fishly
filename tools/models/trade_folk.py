"""
The people of Stopclock, the Weighhouse and Raftmarket (task 4.6), made as
those in townsfolk.py are: a body and a head for each, facing +z.
"""

import math

from townsfolk import FRONT, HEAD, HIP, arm, body, eyes, hair_cap, head_of, legs, skull, townsperson

# --- Ottilie Tarry, who minds the clock --------------------------------------------------------


@townsperson("ottilie")
def ottilie(m, v):
    """Ottilie Tarry: a long quilted housecoat hung with watches, slippers, a very small screwdriver."""
    for x in (-0.12, 0.12):
        m.box(0.18, 0.11, 0.32).at(x, 0, 0.05).paint("coralPink")
        m.ball(0.06).at(x, 0.1, 0.18).paint("paintWhite")
    m.lathe([(0.4, 0.1), (0.36, 0.4), (0.27, HIP + 0.1)], 9).paint("clothPurple")
    m.lathe([(0.42, 0.08), (0.41, 0.18)], 9).paint("coralLavender")
    body(m, "clothPurple", width=0.5, depth=0.32)
    m.box(0.16, 1.02, 0.05).at(0, 0.2, 0.17).tilt(x=-6).paint("coralLavender")
    # Watches pinned down both sides, all of them running and none of them right.
    for x, y in ((-0.17, 1.02), (-0.18, 0.86), (0.17, 1.02), (0.18, 0.84), (-0.2, 0.6), (0.21, 0.56)):
        m.cylinder(0.055, 0.03, 8).tilt(x=90).at(x, y, 0.17 + (0.05 if y < 0.7 else 0)).paint("sunGold")
        m.cylinder(0.036, 0.02, 8).tilt(x=90).at(x, y, 0.2 + (0.05 if y < 0.7 else 0)).paint("porcelain")
    arm(m, 1, "clothPurple", "skinMid", width=0.5, thick=0.16, forward=26, bend=84, upper=0.26, lower=0.32)
    hand = arm(m, -1, "clothPurple", "skinMid", width=0.5, thick=0.16, forward=40, bend=70, upper=0.26, lower=0.32)
    with hand, m.group() as tool:
        m.cylinder(0.03, 0.12, 6).paint("canvasRed")
        m.cylinder(0.014, 0.18, 5).at(0, 0.12, 0).paint("fishSilver")
    tool.at(0, -0.34, 0.05).tilt(x=70)


@head_of("ottilie")
def ottilie_head(m, v):
    skull(m, "skinMid")
    eyes(m, height=0.08)
    # White hair in two coils over the ears, like springs, and a pencil through one.
    hair_cap(m, "hairGrey", back=0.28)
    for side in (-1, 1):
        for i, r in enumerate((0.15, 0.11, 0.06)):
            m.cylinder(r, 0.06, 9).tilt(z=90).at(side * (0.23 + i * 0.04) + 0.03, 0.24, 0.0).paint("hairGrey" if i % 2 == 0 else "ivoryShade")
    m.box(0.03, 0.03, 0.4).at(0.28, 0.34, 0).tilt(x=20).paint("coralYellow")
    # A watchmaker's glass, pushed up on the brow.
    m.box(HEAD + 0.05, 0.05, 0.44).at(0, 0.38, 0).paint("door")
    m.cylinder(0.075, 0.12, 8).tilt(x=90).at(0.1, 0.42, FRONT).paint("brass")
    m.cylinder(0.05, 0.02, 8).tilt(x=90).at(0.1, 0.42, FRONT + 0.12).paint("poolMint")
    for x in (-0.13, 0.13):
        m.box(0.09, 0.05, 0.03).at(x, 0.14, FRONT).paint("blush")


# --- Hester Scruple, who weighs ----------------------------------------------------------------


@townsperson("hester")
def hester(m, v):
    """Hester Scruple, weighmaster: tall, buttoned to the chin, a chain with a brass fish on it, a hand scale held level."""
    legs(m, "clothGrey", "hairDark", hip=HIP)
    m.lathe([(0.32, 0.26), (0.27, 0.6), (0.25, HIP + 0.1)], 8).paint("clothTeal")
    body(m, "clothTeal", width=0.46, depth=0.3, height=0.62)
    m.box(0.12, 0.98, 0.03).at(0, 0.3, 0.16).tilt(x=-5).paint("clothNavy")
    for i in range(6):
        m.box(0.04, 0.04, 0.03).at(0, 0.62 + i * 0.12, 0.175).paint("brass")
    m.box(0.3, 0.12, 0.26).at(0, HIP + 0.56, 0).paint("canvas")
    # The chain of her office.
    for x, y in ((-0.18, 1.14), (-0.14, 1.02), (-0.07, 0.94), (0.07, 0.94), (0.14, 1.02), (0.18, 1.14)):
        m.box(0.06, 0.06, 0.04).at(x, y, 0.16).paint("sunGold")
    m.loft([[(-0.09, 0.86, 0.19)] * 4, [(0, 0.8, 0.2), (0, 0.92, 0.2), (0, 0.92, 0.17), (0, 0.8, 0.17)], [(0.07, 0.86, 0.19)] * 4]).paint("sunGold")
    arm(m, 1, "clothTeal", "skinDark", width=0.46, thick=0.14, forward=-10, bend=30)
    hand = arm(m, -1, "clothTeal", "skinDark", width=0.46, thick=0.14, forward=52, bend=46, upper=0.28, lower=0.3)
    with hand, m.group() as scale:
        m.box(0.5, 0.03, 0.03).paint("brass")
        m.box(0.03, 0.12, 0.03).paint("sunGold")
        for side in (-1, 1):
            m.box(0.015, 0.2, 0.015).at(side * 0.24, -0.2, 0).paint("brass")
            m.cylinder(0.06, 0.04, 8, top=0.11).at(side * 0.24, -0.24, 0).paint("sunGold")
    # Level, whatever the arm does.
    scale.at(0, -0.36, 0.0).tilt(x=98)


@head_of("hester")
def hester_head(m, v):
    skull(m, "skinDark")
    eyes(m, y=0.27, height=0.06)
    for x in (-0.12, 0.12):
        m.box(0.13, 0.03, 0.03).at(x, 0.32, FRONT + 0.01).paint("hairDark")
    m.box(0.16, 0.03, 0.03).at(0, 0.1, FRONT).paint("coralDark")
    # Hair drawn up into a flat round hat like the lid of a pan, exactly level.
    hair_cap(m, "hairDark", back=0.22)
    m.box(0.2, 0.16, 0.14).at(0, 0.34, -0.26).paint("hairDark")
    m.cylinder(0.34, 0.07, 12).at(0, 0.5, 0).paint("clothNavy")
    m.cylinder(0.35, 0.03, 12).at(0, 0.5, 0).paint("sunGold")
    m.cylinder(0.07, 0.08, 8).at(0, 0.57, 0).paint("sunGold")
    for x in (-0.24, 0.24):
        m.box(0.03, 0.12, 0.05).at(x, 0.06, 0.06).paint("sunGold")


# --- Dilly Haggerty, bait ----------------------------------------------------------------------


@townsperson("dilly")
def dilly(m, v):
    """Dilly Haggerty: round, quick, six jars on her belt with something moving in every one."""
    for x in (-0.13, 0.13):
        m.box(0.2, 0.24, 0.2).at(x, 0, 0).paint("coralYellow")
        m.box(0.21, 0.1, 0.3).at(x, 0, 0.05).paint("coralYellow")
    m.lathe([(0.4, 0.22), (0.4, 0.5), (0.34, HIP + 0.12)], 9).paint("canvasBlue")
    body(m, "canvasRed", width=0.58, depth=0.4)
    for x in (-0.18, 0, 0.18):
        m.box(0.07, 0.56, 0.42).at(x, HIP + 0.05, 0).paint("canvas")
    for i in range(6):
        a = math.radians(-65 + i * 26)
        m.cylinder(0.065, 0.14, 7).at(0.36 * math.sin(a), HIP - 0.02, 0.32 * math.cos(a)).paint(("poolMint", "poolTurquoise", "reedGlow", "poolMint", "coralPink", "poolTurquoise")[i])
        m.cylinder(0.05, 0.04, 7).at(0.36 * math.sin(a), HIP + 0.12, 0.32 * math.cos(a)).paint("crate")
    # One hand cupped and held out, with a worm in it that is doing its best.
    hand = arm(m, 1, "canvasRed", "skinLight", width=0.58, thick=0.18, forward=46, bend=48, upper=0.2, lower=0.34)
    with hand, m.group() as worm:
        for i in range(4):
            m.box(0.05, 0.06, 0.05).at(0.03 * (-1) ** i, 0.02 + i * 0.045, 0).paint("coralPink")
    worm.at(0, -0.37, 0.08).tilt(x=94)
    arm(m, -1, "canvasRed", "skinLight", width=0.58, thick=0.18, out=30, forward=10, bend=70, upper=0.2, lower=0.34)


@head_of("dilly")
def dilly_head(m, v):
    skull(m, "skinLight")
    eyes(m, height=0.12)
    for x in (-0.14, 0.14):
        m.box(0.11, 0.08, 0.03).at(x, 0.1, FRONT).paint("blush")
    m.box(0.2, 0.05, 0.03).at(0, 0.07, FRONT).paint("coralRed")
    # Ginger curls out from under a straw hat with hooks and flies all round its band.
    for a in range(0, 360, 40):
        m.ball(0.1, 1).at(0.25 * math.sin(math.radians(a)), 0.2, 0.22 * math.cos(math.radians(a)) - 0.06 if math.cos(math.radians(a)) < 0.4 else -0.2).paint("hairGinger")
    m.lathe([(0.46, 0.4), (0.42, 0.47), (0.26, 0.47)], 11).paint("rope")
    m.lathe([(0.27, 0.45), (0.25, 0.66), (0.16, 0.7)], 9).paint("woodPale")
    m.lathe([(0.28, 0.48), (0.272, 0.55)], 9).paint("clothTeal")
    for i, colour in enumerate(("coralRed", "sunGold", "poolTurquoise", "coralMagenta", "sunGold")):
        a = math.radians(-60 + i * 30)
        m.box(0.05, 0.1, 0.05).at(0.28 * math.sin(a), 0.5, 0.28 * math.cos(a)).tilt(z=20 * (-1) ** i).paint(colour)


# --- Juno Truck, bobbers -----------------------------------------------------------------------


@townsperson("juno")
def juno(m, v):
    """Juno Truck: long coat lined with bobbers, held open to show you."""
    legs(m, "clothGrey", "door")
    body(m, "ivoryLight", width=0.46, depth=0.28, belt="door")
    # The coat, open down the front, its two halves held wide.
    m.box(0.54, 0.62, 0.1).at(0, HIP, -0.14).paint("clothMustard")
    m.lathe([(0.36, 0.2), (0.3, HIP + 0.02)], 8).at(0, 0, -0.08).paint("clothMustard")
    m.box(0.2, 0.62, 0.4).at(0, 0.18, 0.2).paint("clothGrey")
    for side in (-1, 1):
        with m.group() as half:
            m.box(0.34, 0.94, 0.05).at(side * 0.17, 0, 0).paint("clothMustard")
            m.box(0.29, 0.86, 0.02).at(side * 0.17, 0.04, 0.03).paint("canvasRed")
            for i in range(6):
                x, y = side * (0.1 + (i % 2) * 0.14), 0.14 + (i // 2) * 0.27
                m.ball(0.05).at(x, y, 0.06).paint(("coralRed", "paintWhite", "canvasBlue", "sunGold", "poolMint", "coralPink")[(i + (side > 0) * 3) % 6])
                if i % 2:
                    m.box(0.02, 0.1, 0.02).at(x, y + 0.07, 0.06).paint("iron")
        half.turn(side * -28).at(side * 0.25, 0.3, 0.0)
        arm(m, side, "clothMustard", "skinTan", width=0.46, thick=0.15, out=38, forward=16, bend=34)


@head_of("juno")
def juno_head(m, v):
    skull(m, "skinTan")
    eyes(m, y=0.27, height=0.08)
    m.box(0.12, 0.03, 0.03).at(0.13, 0.33, FRONT + 0.01).tilt(z=-14).paint("hairDark")
    m.box(0.12, 0.03, 0.03).at(-0.12, 0.3, FRONT + 0.01).paint("hairDark")
    m.box(0.18, 0.04, 0.03).at(0.03, 0.1, FRONT).tilt(z=-8).paint("coralDark")
    # Black hair in one long plait over the shoulder, a red scarf, and a gold tooth of a ring.
    hair_cap(m, "hairDark", back=0.36)
    for i in range(5):
        m.ball(0.075 - i * 0.006, 1).at(0.24 + 0.01 * i, 0.06 - i * 0.12, 0.06 + i * 0.02).paint("hairDark")
    m.box(0.09, 0.05, 0.09).at(0.28, -0.5, 0.14).paint("coralRed")
    m.box(HEAD + 0.07, 0.13, 0.49).at(0, 0.38, -0.01).paint("coralRed")
    m.box(0.2, 0.1, 0.08).at(-0.2, 0.36, -0.26).tilt(z=30).paint("coralRed")
    m.cylinder(0.05, 0.03, 8).tilt(z=90).at(-0.24, 0.1, 0.06).paint("sunGold")


# --- Osric Lash, who tied it all together -------------------------------------------------------


@townsperson("osric")
def osric(m, v):
    """Osric Lash: very large, very gentle, coils of rope from shoulder to hip, a small knot in his fingers."""
    legs(m, "clothNavy", "post", leg=0.25)
    body(m, "clothGreen", width=0.74, depth=0.44, belt="door")
    for i in range(3):
        with m.group() as coil:
            for k in range(7):
                t = k / 6
                m.box(0.13, 0.17, 0.5).tilt(z=-42).at(-0.36 + 0.7 * t, HIP - 0.06 + 0.62 * t + i * 0.09, 0).paint("rope" if (i + k) % 2 else "thatch")
        coil.at(0, -0.02, 0)
    for side, forward, bend in ((1, 34, 74), (-1, 34, 74)):
        hand = arm(m, side, "clothGreen", "skinDark", width=0.74, thick=0.22, forward=forward, bend=bend, upper=0.26, lower=0.38)
        if side < 0:
            with hand, m.group() as knot:
                m.ball(0.09, 1).paint("canvasRed")
                m.box(0.36, 0.05, 0.05).at(0.14, 0.06, 0).paint("canvasRed")
            knot.at(0.14, -0.46, 0.04)


@head_of("osric")
def osric_head(m, v):
    skull(m, "skinDark")
    eyes(m, y=0.28, height=0.07)
    for x in (-0.12, 0.12):
        m.box(0.12, 0.04, 0.03).at(x, 0.33, FRONT + 0.01).paint("hairDark")
    # A beard tied off in three neat knots, and a small knitted cap.
    m.box(0.44, 0.16, 0.1).at(0, 0.02, FRONT - 0.02).paint("hairDark")
    for i, x in enumerate((-0.14, 0, 0.14)):
        m.box(0.1, 0.16 + 0.05 * (i == 1), 0.09).at(x, -0.1 - 0.05 * (i == 1), FRONT).paint("hairDark")
        m.box(0.12, 0.04, 0.11).at(x, -0.06, FRONT).paint("canvasRed")
    m.box(0.12, 0.12, 0.08).at(0, 0.17, FRONT + 0.02).paint("skinDark")
    m.lathe([(0.29, 0.4), (0.27, 0.52), (0.12, 0.58)], 9).paint("canvasBlue")
    m.lathe([(0.3, 0.38), (0.3, 0.45)], 9).paint("canvas")
