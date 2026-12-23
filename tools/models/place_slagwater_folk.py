"""
Crispin Scaldwell of Slagwater Cut and what is given there (task 4.11), made as
the people in townsfolk.py and the bobbers in bobbers.py are.
"""

import math

from kit import model
from townsfolk import FRONT, HIP, arm, body, eyes, hair_cap, head_of, legs, skull, townsperson


@townsperson("crispin")
def crispin(m, v):
    """Crispin Scaldwell: half of him dressed for the heat and half for the spray, a scorched pole in one hand."""
    legs(m, "clothNavy", "post")
    # One boot of leather with a brass toe, one of rubber.
    m.box(0.22, 0.34, 0.24).at(-0.125, 0, 0.02).paint("door")
    m.box(0.23, 0.09, 0.12).at(-0.125, 0, 0.14).paint("brass")
    m.box(0.22, 0.4, 0.24).at(0.125, 0, 0.02).paint("canvasBlue")
    m.box(0.24, 0.06, 0.26).at(0.125, 0.38, 0.02).paint("paintWhite")
    body(m, "canvasBlue", width=0.54, depth=0.34)
    # The hot side of the coat is a leather apron, burnt along the hem.
    m.box(0.29, 0.62, 0.37).at(-0.135, HIP - 0.02, 0).paint("freckle")
    m.box(0.31, 0.44, 0.39).at(-0.135, 0.3, 0).paint("freckle")
    m.box(0.31, 0.07, 0.4).at(-0.135, 0.28, 0).paint("eye")
    m.box(0.29, 0.34, 0.37).at(0.14, 0.36, 0).paint("canvasBlue")
    m.box(0.57, 0.08, 0.4).at(0, HIP + 0.02, 0).paint("post")
    m.box(0.14, 0.12, 0.04).at(0.02, HIP, 0.2).paint("brass")
    for y in (0.86, 1.02, 1.16):
        m.box(0.06, 0.06, 0.03).at(0.05, y, 0.18).paint("sunGold")
    hand = arm(m, -1, "freckle", "post", width=0.54, thick=0.17, forward=16, bend=74)
    with hand, m.group() as pole:
        m.cylinder(0.036, 2.1, 6).at(0, -0.9, 0).paint("woodPale")
        m.cylinder(0.046, 0.3, 6).at(0, -0.95, 0).paint("eye")
        m.cylinder(0.044, 0.09, 6).at(0, -0.98, 0).paint("coralOrange").use("flame")
    pole.at(0, -0.3, 0.02).tilt(x=90)
    arm(m, 1, "canvasBlue", "skinLight", width=0.54, thick=0.16, forward=8, bend=20, out=6)


@head_of("crispin")
def crispin_head(m, v):
    skull(m, "skinLight")
    eyes(m, height=0.11)
    hair_cap(m, "hairGinger", back=0.24)
    # Pink down the side that faces the lava, and no eyebrow on that side.
    m.box(0.14, 0.3, 0.03).at(-0.16, 0.06, FRONT - 0.005).paint("blush")
    m.box(0.04, 0.3, 0.3).at(-0.232, 0.06, 0.04).paint("blush")
    m.box(0.1, 0.035, 0.04).at(0.11, 0.34, FRONT).paint("hairGinger")
    m.box(0.14, 0.035, 0.03).at(0.02, 0.1, FRONT).paint("canvasRed")
    # Goggles pushed up, over a sou'wester that has been turned the wrong way round.
    m.lathe([(0.36, 0.42), (0.31, 0.5), (0.26, 0.66), (0.14, 0.74)], 9).paint("coralYellow")
    m.box(0.5, 0.05, 0.26).at(0, 0.4, 0.26).tilt(x=16).paint("coralYellow")
    for x in (-0.11, 0.11):
        m.cylinder(0.09, 0.07, 8).tilt(x=74).at(x, 0.52, 0.27).paint("brass")
        m.cylinder(0.06, 0.08, 8).tilt(x=74).at(x, 0.52, 0.275).paint("serpentSheen")
    m.box(0.54, 0.05, 0.5).at(0, 0.5, 0).paint("post")


@model("bobber-slag-cork", "bobbers", variants=2, sits="water")
def slag_cork(m, v):
    """A lump of slag full of holes. At a bite it remembers what it was, and glows out of every one of them."""
    hot = v == 1
    m.ball(0.27, 2).roughen(0.08).scale(1.05, 0.95, 1.05).at(0, -0.14, 0).paint("clothGrey" if not hot else "roofDark")
    m.ball(0.15, 1).roughen(0.12).at(0.15, 0.1, 0.06).paint("iron" if not hot else "paintRed")
    for i in range(9):
        a = i * 2.4
        y = 0.02 + 0.05 * (i % 5)
        r = 0.27 * math.sqrt(max(0.1, 1 - ((y - 0.11) / 0.28) ** 2))
        hole = m.box(0.1, 0.09, 0.05).turn(90 - math.degrees(a)).at(r * math.cos(a), y, r * math.sin(a))
        hole.paint("coralYellow" if hot else "eye").use("flame" if hot else "solid")
    m.box(0.07, 0.12, 0.07).at(0, 0.36, 0).paint("brass")
    m.lathe([(0.06, 0.46), (0.06, 0.5)], 6).paint("brass")
