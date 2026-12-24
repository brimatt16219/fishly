"""
The people of Swelter (task 5.66.1), made as those in townsfolk.py are: a body
and a head for each, facing +z. The mayor is a toucan.
"""

import math

from townsfolk import FRONT, HEAD, HIP, arm, body, eyes, hair_cap, head_of, legs, skull, townsperson


@townsperson("tuppence")
def tuppence(m, v):
    """Mayor Tuppence, a toucan, on the arm of a post with a brass plate. A chain of office, twice round."""
    m.cylinder(0.3, 0.12, 8).paint("ruinDark")
    m.cylinder(0.09, 1.0, 6).at(0, 0.1, 0).paint("bogWood")
    m.box(0.86, 0.1, 0.12).at(0, 1.0, 0).paint("bogWood")
    m.box(0.3, 0.18, 0.04).at(0, 0.6, 0.1).paint("brass")
    with m.group() as bird:
        # What stands on it: black, with a white front.
        m.lathe([(0.1, 0), (0.24, 0.12), (0.27, 0.32), (0.2, 0.56), (0.14, 0.62)], 8).scale(1, 1, 1.1).at(0, 1.3, -0.02).paint("hairDark")
        m.box(0.26, 0.32, 0.06).at(0, 1.5, 0.22).paint("paintWhite")
        for s in (-1, 1):
            m.box(0.07, 0.36, 0.3).tilt(x=14).at(s * 0.25, 1.4, -0.05).paint("eye")
            m.box(0.07, 0.1, 0.12).at(s * 0.1, 1.24, 0.06).paint("skinTan")
        m.box(0.2, 0.44, 0.06).tilt(x=16).at(0, 0.94, -0.26).paint("hairDark")
        for x in (-0.12, -0.04, 0.04, 0.12):
            m.box(0.07, 0.07, 0.05).at(x, 1.52 - 0.07 * (1 - abs(x) / 0.12), 0.26).paint("sunGold")
    bird.at(0, -0.2, 0)
    m.stands(0.6)


@head_of("tuppence")
def tuppence_head(m, v):
    m.box(0.34, 0.32, 0.34).at(0, 0, 0).paint("hairDark")
    m.box(0.3, 0.16, 0.04).at(0, 0, 0.17).paint("paintWhite")
    for s in (-1, 1):
        m.box(0.05, 0.16, 0.16).at(s * 0.17, 0.13, 0.05).paint("steamLime")
        m.box(0.05, 0.08, 0.08).at(s * 0.19, 0.17, 0.05).paint("eye")
    # The beak: most of the mayor.
    m.box(0.17, 0.2, 0.3).at(0, 0.06, 0.3).paint("coralOrange")
    m.box(0.15, 0.17, 0.2).at(0, 0.06, 0.52).paint("coralYellow")
    m.box(0.12, 0.13, 0.12).at(0, 0.03, 0.66).paint("parasolRed")
    m.box(0.18, 0.03, 0.46).at(0, 0.12, 0.4).paint("eye")
    # A very small hat, for rain.
    m.cylinder(0.2, 0.03, 8).at(0, 0.32, -0.02).paint("parasolDark")
    m.cylinder(0.11, 0.12, 8).at(0, 0.34, -0.02).paint("parasolRed")


@townsperson("henna")
def henna(m, v):
    """Henna Gusset, on an upturned tub, with the same umbrella across her knees that she has mended for thirty years."""
    m.lathe([(0.34, 0), (0.28, 0.42)], 8).paint("barrel")
    m.box(0.52, 0.3, 0.3).at(0, 0.36, 0.05).paint("clothTeal")
    for s in (-1, 1):
        m.box(0.2, 0.2, 0.5).at(s * 0.13, 0.42, 0.3).paint("clothTeal")
        m.box(0.18, 0.42, 0.18).at(s * 0.13, 0.08, 0.48).paint("clothTeal")
        m.box(0.2, 0.1, 0.28).at(s * 0.13, 0, 0.52).paint("wallYellow")
    m.box(0.5, 0.6, 0.3).at(0, 0.56, 0).paint("wallPink")
    m.box(0.36, 0.44, 0.04).at(0, 0.5, 0.17).paint("canvas")
    for s in (-1, 1):
        hand = arm(m, s, "wallPink", "skinDark", neck=1.16, forward=34, bend=62, upper=0.26, lower=0.28)
    with hand:
        m.box(0.02, 0.2, 0.02).at(0, -0.4, 0.02).paint("fishSilver")
    # The umbrella, half of it patches.
    with m.group() as one:
        for i, colour in enumerate(("parasolRed", "wallYellow", "parasolRed", "paintBlue", "parasolDark", "canvas")):
            a, b = i / 6, (i + 1) / 6
            p = lambda t, r=0.5: (r * math.cos(t * math.tau), 0, r * math.sin(t * math.tau))
            m.loft([[p(a), p((a + b) / 2, 0.44), p(b)], [(0, 0.24, 0)] * 3]).paint(colour)
        m.cylinder(0.025, 0.7, 4).at(0, -0.5, 0).paint("woodPale")
    one.tilt(x=74, z=16).at(0.04, 0.78, 0.46)
    m.stands(0.9, 0.9, 0, 0.1)


@head_of("henna")
def henna_head(m, v):
    skull(m, "skinDark")
    eyes(m, height=0.08)
    hair_cap(m, "hairGrey", back=0.24)
    m.ball(0.2).at(0, 0.5, -0.14).paint("hairGrey")
    m.box(0.03, 0.4, 0.03).tilt(z=60).at(0.16, 0.5, -0.12).paint("fishSilver")
    for s in (-1, 1):
        m.cylinder(0.09, 0.03, 8).tilt(x=90).at(s * 0.11, 0.22, FRONT + 0.03).paint("brass")
    m.box(0.14, 0.03, 0.03).at(0, 0.09, FRONT).paint("roofDark")
    # Three pins in her mouth.
    for i in range(3):
        m.box(0.016, 0.016, 0.12).at(0.02 + i * 0.03, 0.08, FRONT + 0.05).paint("fishSilver")


@townsperson("leopold")
def leopold(m, v):
    """Leopold Sodden, fish buyer: a leather apron dark with wet, bare feet, and a scale held at arm's length."""
    legs(m, "clothNavy", "skinMid")
    body(m, "wallBlue", width=0.6, depth=0.36)
    m.box(0.52, 0.94, 0.05).at(0, 0.22, 0.2).paint("bootLeatherDark")
    m.box(0.54, 0.1, 0.38).at(0, HIP + 0.02, 0).paint("bootLeather")
    arm(m, 1, "wallBlue", "skinMid", width=0.6, out=26, bend=20, upper=0.24, lower=0.32)
    hand = arm(m, -1, "wallBlue", "skinMid", width=0.6, forward=58, bend=34, upper=0.24, lower=0.32)
    with hand, m.group() as scale:
        m.box(0.03, 0.2, 0.03).at(0, -0.2, 0).paint("iron")
        m.cylinder(0.15, 0.06, 9).tilt(x=90).at(0, -0.3, 0).paint("brass")
        m.box(0.03, 0.26, 0.03).at(0, -0.6, 0).paint("iron")
        m.box(0.12, 0.34, 0.06).at(0, -0.94, 0).paint("fishSilver")
        m.box(0.2, 0.08, 0.05).at(0, -1.0, 0).paint("fishBlue")
    scale.at(0, -0.34, 0).tilt(x=90)


@head_of("leopold")
def leopold_head(m, v):
    skull(m, "skinMid")
    eyes(m, y=0.25, height=0.09)
    # A moustache that has given up, and a hat that is a leaf.
    m.box(0.36, 0.09, 0.07).at(0, 0.11, FRONT).paint("hairDark")
    for s in (-1, 1):
        m.box(0.08, 0.2, 0.07).at(s * 0.17, -0.04, FRONT).paint("hairDark")
    m.cylinder(0.46, 0.05, 9).at(0, 0.42, 0).paint("steamGreen")
    m.cone(0.36, 0.22, 9).at(0, 0.46, 0).paint("steamBright")
    m.box(0.05, 0.03, 0.86).at(0, 0.48, 0.0).paint("steamVein")
    m.box(0.05, 0.12, 0.05).at(0.3, 0.3, 0.34).paint("poolMint")


@townsperson("cosima")
def cosima(m, v):
    """Cosima Recto, scholar: a long oilskin, a satchel of paper, and a pencil that writes under water."""
    legs(m, "clothGrey", "iron")
    m.lathe([(0.4, 0.22), (0.3, HIP + 0.08)], 8).scale(1, 1, 0.74).paint("canvasBlue")
    body(m, "canvasBlue", width=0.52, depth=0.34)
    for i in range(4):
        m.box(0.06, 0.06, 0.03).at(0, 0.6 + i * 0.16, 0.18).paint("brass")
    m.box(0.12, 0.74, 0.4).tilt(z=-32).at(-0.06, 0.62, 0).paint("bootLeatherLight")
    m.box(0.16, 0.36, 0.42).at(0.36, 0.44, -0.04).paint("bootLeather")
    m.box(0.12, 0.12, 0.34).at(0.36, 0.78, -0.04).paint("paintWhite")
    hand = arm(m, 1, "canvasBlue", "skinLight", width=0.52, forward=36, bend=86)
    with hand:
        m.box(0.34, 0.03, 0.44).at(0.08, -0.36, 0.0).tilt(x=84).paint("paintWhite")
    hand = arm(m, -1, "canvasBlue", "skinLight", width=0.52, forward=44, bend=84)
    with hand:
        m.box(0.03, 0.26, 0.03).at(0, -0.42, 0).paint("coralYellow")


@head_of("cosima")
def cosima_head(m, v):
    skull(m, "skinLight")
    eyes(m, height=0.12)
    hair_cap(m, "hairGinger", back=0.16)
    for s in (-1, 1):
        m.box(0.1, 0.34, 0.12).at(s * 0.23, -0.06, -0.04).paint("hairGinger")
    # The hood of the oilskin, thrown back so as to look up.
    m.box(HEAD + 0.12, 0.3, 0.16).at(0, -0.02, -0.26).paint("canvasBlue")
    m.box(0.22, 0.05, 0.04).tilt(z=10).at(0, 0.36, FRONT).paint("hairGinger")
    m.box(0.1, 0.06, 0.03).at(0, 0.09, FRONT).paint("roofDark")
