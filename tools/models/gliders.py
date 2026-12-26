"""
Gliders and what stands where they set off and come down (task 5.111). The middle of each
glider is the bar that is held in both hands: the wing is over it, its front towards +z.
From the camera's height it is the outline that tells one from another, so each has a
plain shape of its own, about three and a half metres from tip to tip.
"""

import math

from kit import model

GROUP = "gliders"


def bar(m, wide=1.0, up=0.55):
    """What is held on to, and the four cords to the wing."""
    m.box(wide, 0.06, 0.06).at(0, -0.03, 0).paint("post")
    for x in (-1, 1):
        for z in (-0.35, 0.35):
            m.box(0.03, up + 0.08, 0.03).at(x * wide * 0.42, 0, z * 0.5).paint("rope")


@model("glider-sheet", GROUP)
def sheet(m, v):
    """A bed sheet between two broom handles, full of wind, with the pegs still on it."""
    bar(m)
    for i in range(6):
        x = (i - 2.5) * 0.56
        sag = 0.34 - abs(i - 2.5) ** 2 * 0.05
        color = "paintBlue" if i in (1, 4) else "paintWhite"
        m.box(0.58, 0.05, 1.5).tilt(z=(i - 2.5) * 7).at(x, 0.5 + sag, 0).paint(color)
    for z in (-0.72, 0.72):
        m.box(3.5, 0.07, 0.07).at(0, 0.56, z).paint("woodPale")
    for x in (-1.5, -0.5, 0.5, 1.5):
        m.box(0.07, 0.18, 0.1).at(x, 0.6, 0.74).paint("paintRed")


@model("glider-washing", GROUP)
def washing(m, v):
    """The whole line came along: shirts, trousers and one odd sock on two poles."""
    bar(m)
    for z in (-0.62, 0.62):
        m.box(3.7, 0.06, 0.06).at(0, 0.62, z).paint("post")
    for x in (-1.75, 1.75):
        m.box(0.06, 0.06, 1.3).at(x, 0.62, 0).paint("post")
    # Lying flat on the wind, each pegged at the front.
    things = ((-1.25, "paintRed"), (-0.42, "clothMustard"), (0.42, "clothTeal"), (1.25, "wallPink"))
    for i, (x, color) in enumerate(things):
        if i % 2 == 0:
            m.box(0.5, 0.05, 1.05).at(x, 0.68, 0.05).paint(color)
            m.box(0.82, 0.05, 0.34).at(x, 0.69, 0.34).paint(color)
        else:
            m.box(0.6, 0.05, 0.36).at(x, 0.68, 0.42).paint(color)
            for side in (-1, 1):
                m.box(0.24, 0.05, 0.9).at(x + side * 0.18, 0.68, -0.2).paint(color)
    m.box(0.16, 0.05, 0.6).tilt(x=16).at(0, 0.58, -0.95).paint("paintWhite")
    m.box(0.16, 0.05, 0.22).tilt(x=16).at(0.08, 0.5, -1.2).paint("paintWhite")


@model("glider-kipper", GROUP)
def kipper(m, v):
    """A smoked herring, opened flat and larger than anybody remembers it."""
    bar(m)
    half = ((1.55, 0.06), (1.1, 0.5), (0.4, 0.8), (-0.4, 0.72), (-1.0, 0.34), (-1.3, 0.14))
    for side in (-1, 1):
        for (z1, w1), (z2, w2) in zip(half, half[1:]):
            inner = [(0, 0.62, z1), (side * w1, 0.8, z1), (side * w1, 0.86, z1), (0, 0.7, z1)]
            outer = [(0, 0.62, z2), (side * w2, 0.8, z2), (side * w2, 0.86, z2), (0, 0.7, z2)]
            m.loft([inner, outer]).paint("sunGold")
        # The fins are the wings.
        m.box(1.15, 0.05, 0.5).tilt(z=side * 8).turn(side * 14).at(side * 1.2, 0.88, 0.3).paint(
            "brass"
        )
        m.box(0.62, 0.05, 0.3).turn(side * 24).at(side * 0.7, 0.8, -0.85).paint("brass")
        m.box(0.22, 0.06, 0.85).turn(side * -28).at(side * 0.26, 0.72, -1.65).paint("brass")
        m.ball(0.12, 1).at(side * 0.24, 0.8, 1.16).paint("paintWhite")
        m.ball(0.07, 1).at(side * 0.24, 0.9, 1.18).paint("eye")
    m.box(0.09, 0.05, 2.5).at(0, 0.72, 0).paint("plankDark")
    for z in (0.7, 0.35, 0, -0.35, -0.7):
        m.box(0.8, 0.04, 0.05).at(0, 0.8, z).paint("plankDark")


@model("glider-moth", GROUP)
def moth(m, v):
    """One of the lamp moths, who does not seem to mind."""
    bar(m)
    m.ball(0.3, 1).scale(0.8, 0.8, 1.9).at(0, 0.72, 0).paint("mothCinder")
    m.ball(0.24, 1).at(0, 0.78, 0.66).paint("canvas")
    for side in (-1, 1):
        fore = [(0.1, 0.5), (1.3, 0.95), (1.85, 0.6), (1.5, -0.05), (0.15, -0.1)]
        hind = [(0.12, -0.05), (1.25, -0.15), (1.2, -0.85), (0.6, -1.15), (0.15, -0.5)]
        for outline, color, up in ((fore, "mothDusk", 0.82), (hind, "mothFern", 0.76)):
            ring = lambda y: [(side * x, y + x * 0.13, z) for x, z in outline]
            m.loft([ring(up), ring(up + 0.05)]).paint(color)
        m.cylinder(0.24, 0.05, 8).tilt(z=side * 7).at(side * 1.2, up + 0.2, 0.42).paint("lampPaper")
        m.cylinder(0.12, 0.05, 6).tilt(z=side * 7).at(side * 1.2, up + 0.24, 0.42).paint("inkIndigo")
        m.cylinder(0.16, 0.05, 6).tilt(z=side * 7).at(side * 0.75, up + 0.12, -0.6).paint("lampRose")
        m.box(0.05, 0.05, 0.5).turn(side * 28).at(side * 0.2, 0.94, 0.98).paint("mothCinder")


@model("glider-leaf", GROUP)
def leaf(m, v):
    """One leaf of the great tree of Swelter, held by the stalk."""
    bar(m)
    half = ((1.7, 0.03), (1.15, 0.7), (0.4, 1.35), (-0.4, 1.6), (-1.0, 1.2), (-1.35, 0.5))
    for side in (-1, 1):
        for i, ((z1, w1), (z2, w2)) in enumerate(zip(half, half[1:])):
            ring = lambda z, w: [
                (0, 0.6, z),
                (side * w, 0.6 + w * 0.22, z),
                (side * w, 0.65 + w * 0.22, z),
                (0, 0.67, z),
            ]
            m.loft([ring(z1, w1), ring(z2, w2)]).paint("steamGreen" if i % 2 else "steamBright")
        for z, w in ((0.8, 0.8), (0.1, 1.15), (-0.6, 1.15)):
            m.box(w, 0.04, 0.06).tilt(z=side * 12).turn(side * 20).at(
                side * w * 0.5, 0.7 + w * 0.1, z
            ).paint("steamVein")
    m.box(0.12, 0.08, 3.4).at(0, 0.64, -0.1).paint("steamLime")
    m.box(0.1, 0.1, 0.7).tilt(x=-24).at(0, 0.46, -1.7).paint("steamLime")


@model("glider-dinghy", GROUP)
def dinghy(m, v):
    """A rowing boat, keel up, with somebody hanging from the thwart. The oars are the wings."""
    bar(m)
    rings = ((-1.15, 0.42, 0.42), (-0.5, 0.62, 0.5), (0.5, 0.58, 0.5), (1.2, 0.3, 0.42), (1.6, 0.04, 0.3))
    for (z1, w1, h1), (z2, w2, h2) in zip(rings, rings[1:]):
        ring = lambda z, w, h: [
            (-w, 0.5, z),
            (-w * 0.6, 0.5 + h, z),
            (w * 0.6, 0.5 + h, z),
            (w, 0.5, z),
        ]
        m.loft([ring(z1, w1, h1), ring(z2, w2, h2)]).paint("paintBlue")
    m.box(0.1, 0.14, 2.6).at(0, 0.98, 0.1).paint("paintWhite")
    for side in (-1, 1):
        m.box(0.06, 0.08, 2.3).at(side * 0.62, 0.5, 0).paint("paintWhite")
        m.box(1.5, 0.07, 0.07).tilt(z=side * 5).at(side * 1.15, 0.6, 0.1).paint("woodPale")
        m.box(0.62, 0.05, 0.34).tilt(z=side * 5).at(side * 2.05, 0.68, 0.1).paint("paintRed")


@model("glider-patchwork", GROUP)
def patchwork(m, v):
    """A quilt with a square from every place that one has been down from."""
    bar(m)
    colors = (
        "paintRed",
        "wallYellow",
        "clothTeal",
        "coralPink",
        "clothGreen",
        "canvas",
        "clothPurple",
        "coralOrange",
        "wallBlue",
        "iceBlue",
        "clothMustard",
        "paintRed",
        "steamBright",
        "wallPink",
        "clothNavy",
    )
    for i, color in enumerate(colors):
        x, z = i % 5 - 2, i // 5 - 1
        up = 0.78 - abs(x) * abs(x) * 0.05
        m.box(0.68, 0.06, 0.52).tilt(z=x * 7).at(x * 0.68, up, z * 0.52).paint(color)
    for z in (-0.8, 0.8):
        m.box(3.4, 0.06, 0.06).at(0, 0.62, z).paint("post")
    # A tail of what was left over.
    for i, color in enumerate(("paintRed", "wallYellow", "clothTeal")):
        m.box(0.3, 0.04, 0.16).tilt(x=10).at(0, 0.6 - i * 0.06, -1.05 - i * 0.32).paint(color)
    m.box(0.04, 0.04, 1.0).tilt(x=10).at(0, 0.55, -1.3).paint("rope")


@model("glider-pair", GROUP)
def pair(m, v):
    """Two kites and one string between them: for whoever has a friend at the other end."""
    bar(m, 1.3)
    for side, color, dark in ((-1, "paintRed", "coralPink"), (1, "paintBlue", "iceBlue")):
        for quarter, shade in enumerate((color, dark, color, dark)):
            a = math.radians(45 + quarter * 90)
            m.box(0.72, 0.05, 0.72).turn(45).at(
                side * 1.02 + math.sin(a) * 0.72, 0.8, math.cos(a) * 0.72
            ).paint(shade)
        m.box(0.06, 0.06, 2.0).turn(0).at(side * 1.02, 0.86, 0).paint("woodPale")
        m.box(1.95, 0.06, 0.06).at(side * 1.02, 0.86, 0).paint("woodPale")
        for i in range(3):
            m.box(0.2, 0.04, 0.12).at(side * 1.02, 0.66 - i * 0.05, -1.3 - i * 0.26).paint(dark)
    m.box(1.2, 0.05, 0.05).at(0, 0.9, 0).paint("rope")
    m.ball(0.12, 1).at(0, 0.92, 0).paint("sunGold")


@model("glide-board", GROUP)
def glide_board(m, v):
    """Planks to run along, out over the drop at +z, between two flags."""
    for i, color in enumerate(("plank", "woodPale", "plank", "plankDark")):
        m.box(0.36, 0.07, 3.0).at(-0.57 + i * 0.38, 0.03, 0.5).paint(color)
    for z in (-0.7, 1.7):
        m.box(1.7, 0.08, 0.14).at(0, 0, z).paint("post")
    for i in range(3):
        m.box(0.9 - i * 0.26, 0.03, 0.16).at(0, 0.1, 0.9 + i * 0.3).paint("paintRed")
    for side in (-1, 1):
        m.cylinder(0.06, 1.9, 6).at(side * 0.95, 0, 1.2).paint("post")
        m.box(0.05, 0.3, 0.6).at(side * 0.95, 1.55, 0.88).paint("sunGold")
        m.box(0.05, 0.16, 0.24).at(side * 0.95, 1.62, 0.5).paint("sunGold")


@model("glide-mat", GROUP)
def glide_mat(m, v):
    """Straw to come down on, in rings that are seen from far up."""
    for radius, color, up in ((1.5, "wheat", 0.05), (1.05, "paintRed", 0.08), (0.6, "wheat", 0.11)):
        m.cylinder(radius, up, 14).paint(color)
    m.cylinder(0.05, 1.6, 6).at(-1.55, 0, -0.6).paint("post")
    m.box(0.05, 0.3, 0.6).at(-1.55, 1.26, -0.92).paint("sunGold")
    m.box(0.05, 0.16, 0.24).at(-1.55, 1.33, -1.3).paint("sunGold")
    for x, z, turn in ((1.4, -0.9, 20), (1.55, -0.35, 80)):
        m.box(0.6, 0.34, 0.36).turn(turn).at(x, 0, z).paint("meadowGold")
