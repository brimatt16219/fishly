"""
Phyllida Rales of the Bellows and the rod she gives (task 4.11), made as the
people in townsfolk.py and the rods in rods.py are.
"""

import math

from rods import grip, length, reel, ring_on, rod, shaft
from townsfolk import FRONT, HIP, arm, body, eyes, hair_cap, head_of, legs, skull, townsperson


@townsperson("phyllida")
def phyllida(m, v):
    """Phyllida Rales, chest doctor: a white coat scorched at the hem, a bag, and an ear trumpet as long as her arm."""
    legs(m, "clothTeal", "door")
    body(m, "porcelain", width=0.5, depth=0.32)
    m.box(0.54, 0.46, 0.36).at(0, 0.28, 0).paint("porcelain")
    m.box(0.55, 0.07, 0.37).at(0, 0.26, 0).paint("freckle")
    m.box(0.16, 0.9, 0.03).at(0, 0.34, 0.175).paint("clothTeal")
    for x in (-0.13, 0.13):
        m.box(0.09, 0.34, 0.03).at(x, 0.9, 0.17).tilt(z=(8 if x < 0 else -8)).paint("ivoryLight")
    for y in (0.5, 0.68):
        m.box(0.05, 0.05, 0.03).at(0.12, y, 0.19).paint("brass")
    # A row of spoons and a thermometer in the pocket. The thermometer has given up.
    m.box(0.16, 0.14, 0.03).at(-0.16, 0.66, 0.18).paint("ivoryShade")
    for x in (-0.2, -0.15):
        m.box(0.03, 0.14, 0.03).at(x, 0.76, 0.19).paint("rockLight")
    m.box(0.03, 0.16, 0.03).at(-0.1, 0.76, 0.19).paint("canvasRed")
    hand = arm(m, -1, "porcelain", "skinDark", width=0.5, thick=0.15, forward=6, bend=78, upper=0.28, lower=0.28)
    with hand, m.group() as trumpet:
        m.lathe([(0.045, -0.22), (0.055, 0.1), (0.09, 0.34), (0.2, 0.56), (0.23, 0.6)], 9).paint("brass")
        m.lathe([(0.17, 0.56), (0.17, 0.62)], 9).paint("eye")
        m.lathe([(0.068, 0.1), (0.078, 0.18)], 9).paint("canvasRed")
    trumpet.at(0, -0.28, 0.02).tilt(x=112, z=10)
    low = arm(m, 1, "porcelain", "skinDark", width=0.5, thick=0.15, forward=4, bend=8, upper=0.28, lower=0.28)
    with low, m.group() as bag:
        m.box(0.2, 0.3, 0.42).at(0, -0.36, 0).paint("door")
        m.box(0.22, 0.05, 0.44).at(0, -0.1, 0).paint("brass")
        m.box(0.05, 0.1, 0.2).at(0, -0.06, 0).paint("post")
        m.box(0.22, 0.06, 0.18).at(0.005, -0.25, 0).paint("ivoryLight")
    bag.at(0, -0.26, 0)


@head_of("phyllida")
def phyllida_head(m, v):
    skull(m, "skinDark")
    eyes(m, height=0.09)
    hair_cap(m, "hairGrey", back=0.2)
    # Her hair is up, and has a pencil through it, and another.
    m.ball(0.2, 1).at(0, 0.44, -0.12).paint("hairGrey")
    m.box(0.52, 0.035, 0.035).at(0, 0.6, -0.12).tilt(z=14).paint("coralYellow")
    m.box(0.48, 0.035, 0.035).at(0, 0.56, -0.1).tilt(z=-20).paint("canvasRed")
    # Half-moon glasses, low on the nose.
    for x in (-0.11, 0.11):
        m.box(0.14, 0.08, 0.03).at(x, 0.15, FRONT + 0.02).paint("spiritPale")
        m.box(0.16, 0.025, 0.035).at(x, 0.225, FRONT + 0.02).paint("brass")
    m.box(0.07, 0.025, 0.035).at(0, 0.2, FRONT + 0.03).paint("brass")
    m.box(0.12, 0.03, 0.03).at(0, 0.08, FRONT).paint("coralDark")
    # A band with a little round mirror to it.
    m.box(0.5, 0.05, 0.47).at(0, 0.36, 0).paint("clothTeal")
    m.cylinder(0.09, 0.04, 9).tilt(x=90).at(0, 0.4, FRONT + 0.03).paint("moonlight")


@rod("held-breath-rod")
def held_breath(m, v):
    """What she poked the fire with: iron, with a small pair of bellows for a butt, and pleats up the shaft."""
    shaft(m, 0.07, 0.05, ["iron", "bogWood", "iron"], pieces=6)
    grip(m, "freckle", 0.08)
    # The bellows, one board over the other, and their brass nose.
    for y, colour in ((0.11, "plankDark"), (-0.13, "plankDark")):
        m.loft([[(-0.05, y - 0.02, -0.02), (0.05, y - 0.02, -0.02), (0.05, y + 0.02, -0.02), (-0.05, y + 0.02, -0.02)],
                [(-0.16, y - 0.02, -0.26), (0.16, y - 0.02, -0.26), (0.16, y + 0.02, -0.26), (-0.16, y + 0.02, -0.26)],
                [(-0.1, y - 0.02, -0.46), (0.1, y - 0.02, -0.46), (0.1, y + 0.02, -0.46), (-0.1, y + 0.02, -0.46)]]).paint(colour)
    for i, y in enumerate((-0.08, -0.03, 0.02, 0.07)):
        wide = 0.13 if i % 2 else 0.1
        m.box(wide * 2, 0.045, 0.34).at(0, y, -0.26).paint("canvasRed" if i % 2 else "roofDark")
    ring_on(m, 0.16, "brass", 0.1, 0.08)
    # Pleats up the shaft, each a little smaller.
    for i in range(5):
        z = 0.44 + i * 0.12
        r = 0.115 - i * 0.008
        length(m, 0.07, r, z - 0.05, z, "canvasRed")
        length(m, r, 0.07, z, z + 0.05, "roofDark")
    ring_on(m, 1.08, "brass", 0.08, 0.06)
    ring_on(m, 1.46, "brass", 0.068, 0.04)
    # The end still glows, and dims, and glows.
    length(m, 0.06, 0.056, 1.66, 1.8, "canvasRed")
    length(m, 0.058, 0.048, 1.78, 1.9, "coralOrange")
    reel(m, "door", "brass", 0.125, 0.27, -0.17)
