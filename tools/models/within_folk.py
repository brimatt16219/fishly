"""
The people who came with the insides of Mistmere Fen and Emberjaw Caldera
(task 5.9), made as those in townsfolk.py are.
"""

from townsfolk import FRONT, HEAD, HIP, arm, body, eyes, head_of, legs, skull, townsperson


@townsperson("agnes")
def agnes(m, v):
    """Agnes Turbary: sixty, wide, unhurried, in waders to the thigh, with a turf under one arm."""
    legs(m, "bogWood", "blackSandDark", leg=0.24)
    for x in (-0.13, 0.13):
        m.box(0.27, 0.08, 0.27).at(x, 0.42, 0).paint("peat")
    body(m, "mapleOrange", width=0.6, depth=0.38)
    m.box(0.64, 0.1, 0.42).at(0, HIP - 0.02, 0).paint("trunk")
    # A waistcoat of sheepskin, wool side in.
    for x in (-0.22, 0.22):
        m.box(0.2, 0.54, 0.42).at(x, HIP + 0.05, 0).paint("fenRootTop")
        m.box(0.05, 0.5, 0.05).at(x * 0.55, HIP + 0.07, 0.2).paint("ivoryLight")
    arm(m, 1, "mapleOrange", "skinTan", width=0.6, thick=0.17, forward=16, bend=30)
    arm(m, -1, "mapleOrange", "skinTan", width=0.6, thick=0.17, forward=30, bend=70)
    m.box(0.24, 0.2, 0.44).at(-0.4, 0.78, 0.2).paint("cinderStem")
    m.box(0.25, 0.05, 0.45).at(-0.4, 0.97, 0.2).paint("fenMossSun")


@head_of("agnes")
def agnes_head(m, v):
    skull(m, "skinTan")
    eyes(m)
    m.box(0.1, 0.1, 0.08).at(0, 0.14, FRONT + 0.02).paint("skinTan")
    for x in (-0.15, 0.15):
        m.box(0.08, 0.05, 0.02).at(x, 0.13, FRONT + 0.01).paint("blush")
    # A plait, thick as a rope, and a flat cap with cotton grass in the band.
    m.box(HEAD + 0.02, 0.2, 0.1).at(0, 0.18, -0.2).paint("hairGrey")
    m.box(0.12, 0.42, 0.1).at(0.16, -0.16, -0.22).paint("hairGrey")
    m.box(0.14, 0.05, 0.12).at(0.16, -0.18, -0.22).paint("canvasRed")
    m.cylinder(0.31, 0.1, 9).at(0, 0.42, 0.03).paint("fenMoss")
    m.box(0.34, 0.05, 0.2).at(0, 0.41, 0.27).paint("fenMoss")
    for x, tall in ((-0.2, 0.2), (-0.26, 0.14)):
        m.box(0.02, tall, 0.02).at(x, 0.48, 0.1).paint("reedStem")
        m.ball(0.055).at(x, 0.46 + tall, 0.1).paint("cloudWhite")
