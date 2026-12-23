"""
The people of the Far Isles (task 4.5), made as those in townsfolk.py are:
a body and a head for each, facing +z.
"""

import math

from townsfolk import FRONT, HIP, arm, body, eyes, hair_cap, head_of, legs, skull, townsperson


@townsperson("sorrel")
def sorrel(m, v):
    """Sorrel Panning: white cotton to the wrist against the glare, trousers rolled, a rake over one shoulder."""
    for x in (-0.12, 0.12):
        m.box(0.13, 0.34, 0.14).at(x, 0.0, 0).paint("skinTan")
        m.box(0.14, 0.07, 0.26).at(x, 0, 0.05).paint("skinTan")
        m.box(0.2, 0.26, 0.2).at(x, 0.3, 0).paint("canvasBlue")
        m.box(0.22, 0.07, 0.22).at(x, 0.29, 0).paint("paintBlue")
    body(m, "paintWhite", width=0.5, depth=0.32)
    m.lathe([(0.36, HIP - 0.12), (0.33, HIP + 0.12)], 8).paint("paintWhite")
    m.box(0.52, 0.09, 0.34).at(0, HIP + 0.05, 0).paint("coralOrange")
    m.box(0.12, 0.3, 0.05).at(-0.2, HIP - 0.2, 0.18).paint("coralOrange")
    m.box(0.02, 0.44, 0.02).at(0, HIP + 0.14, 0.17).paint("ivoryCool")
    # One finger up: listen.
    arm(m, -1, "paintWhite", "skinTan", width=0.5, thick=0.14, forward=62, bend=84, upper=0.24, lower=0.28)
    hand = arm(m, 1, "paintWhite", "skinTan", width=0.5, thick=0.14, forward=26, bend=96, upper=0.24, lower=0.28)
    with hand, m.group() as rake:
        m.cylinder(0.028, 1.9, 5).at(0, -0.6, 0).paint("woodPale")
        m.box(0.62, 0.07, 0.07).at(0, 1.27, 0).paint("woodPale")
        for x in (-0.26, -0.13, 0, 0.13, 0.26):
            m.box(0.035, 0.18, 0.035).at(x, 1.12, 0.04).paint("woodPale")
    rake.at(0, -0.28, 0.02).tilt(x=118)


@head_of("sorrel")
def sorrel_head(m, v):
    skull(m, "skinTan")
    eyes(m, height=0.13)
    hair_cap(m, "hairDark", back=0.34)
    m.box(0.14, 0.035, 0.03).at(0, 0.09, FRONT).paint("canvasRed")
    # Salt on both cheeks, and a plait down the back.
    for x in (-0.15, 0.15):
        m.box(0.07, 0.05, 0.03).at(x, 0.14, FRONT).paint("porcelain")
    for i in range(4):
        m.ball(0.075).at(0, 0.1 - i * 0.12, -0.27).paint("hairDark")
    # A hat as wide as a table, white on top and blue underneath.
    m.lathe([(0.56, 0.42), (0.58, 0.45), (0.3, 0.56)], 12).paint("paintWhite")
    m.lathe([(0.54, 0.4), (0.56, 0.42), (0.3, 0.5)], 12).paint("canvasBlue")
    m.lathe([(0.29, 0.5), (0.27, 0.72), (0.12, 0.79)], 9).paint("paintWhite")
    m.lathe([(0.295, 0.53), (0.285, 0.6)], 9).paint("coralOrange")
