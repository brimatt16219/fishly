"""
Eight townsfolk who are not people (task 5.76), each with whatever they stand or sit on, and
three plain things that a rod may lean in out in the world (task 5.46). Who they are is in
`packages/content/src/otherFolk.ts`, and `neck` there is where each head sits.
"""

import math

from kit import model
from kit_growth import limb
from townsfolk import head_of, townsperson


def eye(m, x, y, z, size=0.07):
    """One on each side: a dark bead with a light in it."""
    for s in (-1, 1):
        m.box(0.03, size, size).at(s * x, y, z).paint("eye")
        m.box(0.035, size * 0.4, size * 0.4).at(s * x, y + size * 0.5, z + size * 0.2).paint("sparkWhite")


# --- Ferdinand Satchel, a pelican ------------------------------------------------------------


@townsperson("satchel")
def satchel(m, v):
    # A luggage trolley, with nobody's things on it, and him in front of them.
    m.box(0.9, 0.08, 0.56).at(0, 0.1, -0.1).paint("plank")
    for x in (-0.36, 0.36):
        m.cylinder(0.09, 0.05, 8).tilt(z=90).at(x + 0.02, 0.09, 0.14).paint("iron")
        m.cylinder(0.09, 0.05, 8).tilt(z=90).at(x + 0.02, 0.09, -0.32).paint("iron")
    m.box(0.36, 0.3, 0.2).at(-0.24, 0.18, -0.26).paint("bootLeather")
    m.box(0.38, 0.05, 0.21).at(-0.24, 0.3, -0.26).paint("bootLeatherDark")
    m.box(0.26, 0.22, 0.2).at(0.26, 0.18, -0.26).turn(9).paint("clothTeal")
    m.box(0.1, 0.09, 0.02).at(-0.16, 0.24, -0.15).tilt(z=10).paint("paintWhite")
    for s in (-1, 1):
        m.box(0.15, 0.03, 0.2).at(s * 0.11, 0.18, 0.12).paint("coralOrange")
        m.box(0.05, 0.14, 0.05).at(s * 0.11, 0.2, 0.06).paint("coralOrange")
    m.ball(0.27, 2).scale(0.95, 0.95, 1.1).at(0, 0.27, 0.0).paint("paintWhite")
    for s in (-1, 1):
        m.loft([
            [(s * 0.22, 0.68, 0.12), (s * 0.29, 0.54, 0.12), (s * 0.22, 0.4, 0.1)],
            [(s * 0.24, 0.66, -0.14), (s * 0.31, 0.52, -0.14), (s * 0.24, 0.4, -0.12)],
            [(s * 0.08, 0.56, -0.42), (s * 0.12, 0.52, -0.42), (s * 0.08, 0.48, -0.42)],
        ]).paint("dustShade")
    limb(m, [(0, 0.62, 0.06, 0.13), (0, 0.76, 0.12, 0.1), (0, 0.9, 0.04, 0.09)], "paintWhite", 6)
    m.box(0.3, 0.05, 0.26).at(0, 0.66, 0.07).paint("clothNavy")


@head_of("satchel")
def satchel_head(m, v):
    m.ball(0.16, 2).at(0, -0.04, 0).paint("paintWhite")
    eye(m, 0.145, 0.12, 0.05)
    # The bill, and the bag under it with something square in it.
    m.loft([
        [(-0.07, 0.12, 0.12), (0.07, 0.12, 0.12), (0.07, 0.06, 0.12), (-0.07, 0.06, 0.12)],
        [(-0.05, 0.07, 0.4), (0.05, 0.07, 0.4), (0.05, 0.02, 0.4), (-0.05, 0.02, 0.4)],
        [(-0.03, 0.02, 0.6), (0.03, 0.02, 0.6), (0.03, -0.04, 0.6), (-0.03, -0.04, 0.6)],
    ]).paint("coralYellow")
    m.loft([
        [(-0.07, 0.06, 0.11), (0.07, 0.06, 0.11), (0.05, -0.04, 0.11), (-0.05, -0.04, 0.11)],
        [(-0.1, 0.04, 0.26), (0.1, 0.04, 0.26), (0.09, -0.22, 0.24), (-0.09, -0.22, 0.24)],
        [(-0.05, 0.02, 0.44), (0.05, 0.02, 0.44), (0.05, -0.12, 0.42), (-0.05, -0.12, 0.42)],
        [(0, -0.03, 0.57), (0, -0.03, 0.57), (0, -0.03, 0.57), (0, -0.03, 0.57)],
    ]).paint("coralOrange")
    # The handle of the umbrella has come out at the side.
    limb(m, [(0.09, 0.0, 0.3, 0.018), (0.2, 0.05, 0.31, 0.018), (0.25, 0.01, 0.31, 0.018), (0.22, -0.05, 0.31, 0.018)], "door", 4)
    m.cylinder(0.17, 0.08, 8, top=0.18).at(0, 0.25, -0.01).paint("clothNavy")
    m.box(0.2, 0.02, 0.1).at(0, 0.25, 0.17).paint("eye")
    m.box(0.08, 0.06, 0.02).at(0, 0.27, 0.17).paint("sunGold")


# --- A heron, who is a reed --------------------------------------------------------------------


@townsperson("a-reed")
def a_reed(m, v):
    # A patch of true ones, so that it is hard to tell.
    m.cylinder(0.42, 0.04, 9, top=0.34).paint("peat")
    for i, (x, z, h, lean) in enumerate([(-0.3, -0.12, 1.3, 4), (-0.2, -0.26, 1.55, -3), (0.24, -0.24, 1.4, 5), (0.33, -0.02, 1.1, -5), (-0.34, 0.12, 0.9, 7), (0.05, -0.33, 1.2, 0)]):
        with m.group() as reed:
            m.box(0.03, h, 0.03).paint("reedStem")
            if i % 2 == 0:
                m.box(0.07, 0.2, 0.07).at(0, h - 0.12, 0).paint("bogWood")
        reed.tilt(z=lean).at(x, 0.02, z)
    # One leg, and the other tucked up.
    limb(m, [(0.02, 0.03, 0.04, 0.02), (0.02, 0.34, 0.0, 0.024), (0.0, 0.62, 0.03, 0.03)], "reedStem", 4)
    for a in (-32, 0, 32):
        m.box(0.03, 0.02, 0.16).at(0, 0, 0.08).turn(a).at(0.02 + math.sin(math.radians(a)) * 0.08, 0.04, 0.05 + math.cos(math.radians(a)) * 0.08).paint("reedStem")
    limb(m, [(0.07, 0.6, 0.02, 0.026), (0.08, 0.46, 0.14, 0.02), (0.06, 0.52, -0.02, 0.015)], "reedStem", 4)
    # The body: narrow, upright, and holding its breath.
    m.lathe([(0.03, 0.54), (0.15, 0.66), (0.17, 0.82), (0.1, 1.0), (0.06, 1.1)], 7).scale(0.9, 1, 1.15).paint("fenStoneTop")
    for s in (-1, 1):
        m.loft([
            [(s * 0.12, 0.98, 0.02), (s * 0.17, 0.92, -0.04), (s * 0.12, 0.9, -0.1)],
            [(s * 0.15, 0.78, 0.04), (s * 0.2, 0.74, -0.06), (s * 0.14, 0.72, -0.16)],
            [(s * 0.05, 0.46, -0.2), (s * 0.07, 0.45, -0.22), (s * 0.04, 0.44, -0.24)],
        ]).paint("fenStoneWet")
    for i in range(3):
        m.box(0.03, 0.16, 0.02).at(-0.05 + i * 0.05, 0.62 + (i % 2) * 0.05, 0.17).paint("snow")


@head_of("a-reed")
def a_reed_head(m, v):
    # The neck comes with it: straight up, as a stem goes.
    limb(m, [(0, -0.06, 0.02, 0.06), (0, 0.14, 0.07, 0.045), (0, 0.34, 0.02, 0.045)], "fenStoneTop", 6)
    for i in range(3):
        m.box(0.025, 0.08, 0.02).at(0, 0.02 + i * 0.1, 0.1 - abs(i - 1) * 0.02).paint("eye")
    m.ball(0.085, 2).scale(0.9, 0.9, 1.25).at(0, 0.32, 0.03).paint("snow")
    eye(m, 0.075, 0.38, 0.07, 0.045)
    m.box(0.1, 0.03, 0.2).at(0, 0.455, -0.02).paint("eye")
    limb(m, [(0, 0.44, -0.08, 0.018), (0, 0.4, -0.22, 0.012), (0, 0.34, -0.32, 0.0)], "eye", 3)
    limb(m, [(0, 0.4, 0.11, 0.035), (0, 0.39, 0.26, 0.022), (0, 0.38, 0.42, 0.0)], "coralYellow", 4)
    # A leaf of reed tied on top. It is the only thing that gives it away.
    limb(m, [(0, 0.46, 0.0, 0.02), (0.05, 0.62, -0.03, 0.018), (0.14, 0.72, -0.05, 0.0)], "reedStem", 3)
    limb(m, [(0, 0.46, 0.0, 0.02), (-0.03, 0.6, 0.0, 0.016), (-0.1, 0.66, 0.02, 0.0)], "fenMossSun", 3)


# --- Auntie Singe, a salamander ------------------------------------------------------------------


@townsperson("singe")
def singe(m, v):
    # A kitchen chair with its back to where the draught comes from, and a bucket of coals.
    for x in (-0.2, 0.2):
        for z in (-0.18, 0.2):
            m.box(0.05, 0.26, 0.05).at(x, 0, z).paint("cinderStem")
        m.box(0.05, 0.62, 0.05).at(x, 0.26, -0.2).paint("cinderStem")
    m.box(0.5, 0.05, 0.46).at(0, 0.26, 0).paint("cinderLeaf")
    for y in (0.5, 0.7):
        m.box(0.4, 0.07, 0.03).at(0, y, -0.2).paint("cinderLeaf")
    m.cylinder(0.13, 0.2, 8, top=0.17).at(0.42, 0, 0.16).paint("iron")
    m.cylinder(0.14, 0.05, 7, top=0.09).at(0.42, 0.18, 0.16).paint("emberPetal").use("glow")
    # Herself, and most of her is shawl.
    m.lathe([(0.2, 0.3), (0.2, 0.42), (0.13, 0.58), (0.08, 0.62)], 8).paint("emberPetal")
    m.lathe([(0.27, 0.34), (0.25, 0.46), (0.17, 0.6), (0.12, 0.66)], 9).paint("coatWool")
    m.lathe([(0.285, 0.32), (0.275, 0.38)], 9).paint("coatWoolLight")
    m.box(0.09, 0.09, 0.04).at(0, 0.5, 0.2).tilt(z=45).paint("sunGold")
    for s in (-1, 1):
        limb(m, [(s * 0.1, 0.33, 0.12, 0.06), (s * 0.12, 0.33, 0.3, 0.05), (s * 0.12, 0.08, 0.36, 0.045)], "emberPetal", 5)
        m.box(0.12, 0.09, 0.2).at(s * 0.12, 0, 0.4).paint("coatWoolLight")
        m.box(0.13, 0.04, 0.1).at(s * 0.12, 0.09, 0.34).paint("furPale")
        limb(m, [(s * 0.2, 0.5, 0.1, 0.05), (s * 0.17, 0.42, 0.26, 0.045), (s * 0.04, 0.45, 0.28, 0.04)], "emberPetal", 5)
    limb(m, [(0, 0.34, -0.12, 0.09), (-0.24, 0.3, -0.24, 0.07), (-0.42, 0.12, -0.12, 0.05), (-0.5, 0.05, 0.12, 0.02), (-0.44, 0.06, 0.26, 0.0)], "emberPetal", 6)
    for x, y, z in ((-0.24, 0.36, -0.22), (-0.4, 0.17, -0.1)):
        m.box(0.07, 0.04, 0.07).at(x, y, z).paint("emberGold")


@head_of("singe")
def singe_head(m, v):
    m.loft([
        [(-0.13, 0.18, -0.12), (0.13, 0.18, -0.12), (0.12, 0.0, -0.1), (-0.12, 0.0, -0.1)],
        [(-0.19, 0.22, 0.02), (0.19, 0.22, 0.02), (0.18, 0.0, 0.03), (-0.18, 0.0, 0.03)],
        [(-0.17, 0.16, 0.2), (0.17, 0.16, 0.2), (0.16, 0.02, 0.2), (-0.16, 0.02, 0.2)],
        [(-0.09, 0.11, 0.29), (0.09, 0.11, 0.29), (0.09, 0.04, 0.29), (-0.09, 0.04, 0.29)],
    ]).paint("emberPetal")
    m.box(0.33, 0.025, 0.2).at(0, 0.055, 0.12).paint("cinderStem")
    for s in (-1, 1):
        m.ball(0.065).at(s * 0.12, 0.17, 0.08).paint("emberGold")
        m.box(0.03, 0.06, 0.06).at(s * 0.17, 0.21, 0.1).paint("eye")
        m.box(0.07, 0.03, 0.07).at(s * 0.06, 0.21, -0.04).paint("emberGold")
    # A headscarf with a knot under the chin.
    m.loft([
        [(-0.17, 0.02, -0.15), (-0.17, 0.2, -0.15), (0, 0.3, -0.15), (0.17, 0.2, -0.15), (0.17, 0.02, -0.15)],
        [(-0.22, -0.02, 0.03), (-0.22, 0.24, 0.03), (0, 0.33, 0.03), (0.22, 0.24, 0.03), (0.22, -0.02, 0.03)],
    ]).paint("clothMustard")
    for x, y in ((-0.12, 0.26), (0.06, 0.29), (0.17, 0.12)):
        m.box(0.05, 0.05, 0.03).at(x, y, 0.025).paint("paintWhite")
    m.box(0.12, 0.06, 0.07).at(0, -0.05, 0.12).paint("clothMustard")


# --- Verso, a bat -----------------------------------------------------------------------------------


@townsperson("verso")
def verso(m, v):
    # A stand for a coat, by the door, that somebody has moved into.
    m.cylinder(0.24, 0.05, 8).paint("wreckTar")
    m.cylinder(0.035, 1.72, 6).at(-0.26, 0.03, -0.1).paint("iron")
    m.box(0.42, 0.05, 0.05).at(-0.07, 1.72, -0.1).paint("iron")
    limb(m, [(0.12, 1.74, -0.1, 0.022), (0.12, 1.66, 0.02, 0.022), (0.0, 1.64, 0.05, 0.02)], "iron", 4)
    m.box(0.4, 0.04, 0.05).at(0, 1.6, 0.0).paint("iron")
    # Feet up, wings folded round as a coat is, and a collar at the bottom of it all.
    for s in (-1, 1):
        m.box(0.05, 0.16, 0.05).at(s * 0.07, 1.48, 0).paint("cinderStem")
        m.box(0.07, 0.05, 0.1).at(s * 0.07, 1.6, 0.01).paint("cinderStem")
    m.lathe([(0.09, 0.98), (0.15, 1.08), (0.16, 1.28), (0.08, 1.5)], 8).paint("coatWoolLight")
    for s in (-1, 1):
        m.loft([
            [(s * 0.03, 1.48, 0.1), (s * 0.12, 1.5, 0.02), (s * 0.05, 1.48, -0.1)],
            [(s * 0.02, 1.26, 0.2), (s * 0.23, 1.28, 0.03), (s * 0.04, 1.26, -0.18)],
            [(s * 0.04, 1.06, 0.19), (s * 0.2, 1.02, 0.03), (s * 0.04, 1.06, -0.17)],
            [(s * 0.14, 0.94, 0.1), (s * 0.17, 0.92, 0.03), (s * 0.13, 0.94, -0.05)],
        ]).paint("coatWoolDark")
        limb(m, [(s * 0.1, 1.5, 0.06, 0.018), (s * 0.15, 1.24, 0.16, 0.018), (s * 0.17, 0.95, 0.07, 0.0)], "coatWool", 4)
    m.box(0.08, 0.08, 0.02).at(0, 1.14, 0.2).tilt(z=45).paint("parasolRed")


@head_of("verso")
def verso_head(m, v):
    # Upside down: the chin is at the neck, and the ears are the lowest thing about him.
    m.ball(0.15, 2).at(0, -0.29, 0.02).paint("coatWoolLight")
    m.box(0.13, 0.09, 0.08).at(0, -0.12, 0.13).paint("coatWool")
    m.box(0.05, 0.04, 0.04).at(0, -0.13, 0.17).paint("blush")
    m.box(0.09, 0.02, 0.03).at(0, -0.075, 0.155).paint("eye")
    for s in (-1, 1):
        m.box(0.02, 0.03, 0.02).at(s * 0.03, -0.09, 0.17).paint("sparkWhite")
        m.box(0.06, 0.075, 0.03).at(s * 0.075, -0.225, 0.145).paint("eye")
        m.box(0.025, 0.03, 0.03).at(s * 0.085, -0.195, 0.155).paint("sparkWhite")
        m.loft([
            [(s * 0.03, -0.24, -0.02), (s * 0.15, -0.2, -0.02), (s * 0.13, -0.2, 0.05), (s * 0.05, -0.24, 0.06)],
            [(s * 0.07, -0.42, -0.02), (s * 0.23, -0.36, -0.02), (s * 0.19, -0.36, 0.04), (s * 0.09, -0.42, 0.04)],
            [(s * 0.2, -0.54, 0.0), (s * 0.2, -0.54, 0.0), (s * 0.2, -0.54, 0.0), (s * 0.2, -0.54, 0.0)],
        ]).paint("coatWoolDark")
        m.box(0.06, 0.13, 0.02).at(s * 0.13, -0.42, 0.055).tilt(z=s * 22).paint("blush")


# --- Mr Stickley, a limpet ----------------------------------------------------------------------------


@townsperson("stickley")
def stickley(m, v):
    # The rock, the ring in it that is his, a mat, and a letter that he has not opened.
    m.rock(0.62, 0.16, 2).scale(1.05, 0.55, 0.9).paint("rockDark")
    m.cylinder(0.36, 0.05, 11, top=0.33).at(0, 0.34, 0).paint("rockLight")
    m.box(0.3, 0.02, 0.2).at(0.1, 0.0, 0.62).turn(6).paint("net")
    m.box(0.24, 0.025, 0.05).at(0.1, 0.0, 0.62).turn(6).paint("rope")
    m.box(0.17, 0.02, 0.12).at(-0.3, 0.27, 0.42).tilt(x=26).turn(-18).paint("paintWhite")
    m.box(0.05, 0.02, 0.05).at(-0.29, 0.285, 0.42).tilt(x=26).turn(-18).paint("parasolRed")
    # What there is of him under the shell.
    m.cylinder(0.29, 0.14, 10, top=0.24).at(0, 0.38, 0).paint("skinMid")
    m.box(0.07, 0.3, 0.07).at(0.46, 0.1, -0.12).paint("post")
    m.box(0.24, 0.13, 0.03).at(0.46, 0.38, -0.09).tilt(z=-6).paint("plank")
    m.box(0.15, 0.03, 0.02).at(0.46, 0.43, -0.07).tilt(z=-6).paint("eye")


@head_of("stickley")
def stickley_head(m, v):
    # The shell is his hat, and he has it on.
    ribs = [[(math.cos(i / 14 * math.tau) * r * (1.0 if i % 2 else 0.86), y, math.sin(i / 14 * math.tau) * r * (1.0 if i % 2 else 0.86) + z) for i in range(14)] for r, y, z in ((0.42, 0.1, 0.0), (0.33, 0.24, -0.01), (0.19, 0.4, -0.03), (0.05, 0.5, -0.05))]
    m.loft(ribs).paint("ruinTop")
    m.lathe([(0.2, 0.37), (0.12, 0.46)], 9).at(0, 0, -0.03).paint("ruinStone")
    m.cylinder(0.27, 0.1, 10, top=0.25).at(0, 0.02, 0.02).paint("skinMid")
    for s in (-1, 1):
        limb(m, [(s * 0.1, 0.05, 0.22, 0.035), (s * 0.13, 0.08, 0.36, 0.03), (s * 0.14, 0.14, 0.42, 0.03)], "skinMid", 5)
        m.ball(0.055).at(s * 0.14, 0.12, 0.43).paint("paintWhite")
        m.box(0.045, 0.06, 0.03).at(s * 0.14, 0.14, 0.48).paint("eye")
        m.box(0.12, 0.035, 0.05).at(s * 0.14, 0.225, 0.43).tilt(z=s * -16).paint("hairGrey")
    m.box(0.14, 0.025, 0.03).at(0, 0.02, 0.29).paint("skinDark")
    # A tuft of weed and one barnacle, who pays.
    limb(m, [(0.16, 0.4, 0.02, 0.03), (0.28, 0.46, 0.03, 0.025), (0.34, 0.4, 0.06, 0.0)], "weedDark", 4)
    m.cone(0.06, 0.09, 6).at(-0.2, 0.31, 0.12).paint("paintWhite")


# --- Augustin Tapper, a woodpecker -------------------------------------------------------------------------


@townsperson("tapper")
def tapper(m, v):
    # A stump of copper with a great many small dents, and a bottle of something on it.
    m.cylinder(0.33, 0.56, 9, top=0.27).paint("wetCopper")
    m.cylinder(0.275, 0.03, 9).at(0, 0.56, 0).paint("copperGreen")
    for a, y in ((0, 0.4), (22, 0.3), (-28, 0.34), (40, 0.44), (8, 0.2), (-14, 0.14)):
        r = math.radians(a)
        m.box(0.045, 0.045, 0.03).turn(a).at(math.sin(r) * 0.29, y, math.cos(r) * 0.29).paint("wetCopperDark")
    m.cylinder(0.05, 0.13, 6, top=0.045).at(0.19, 0.58, 0.04).paint("glassGreen")
    m.cylinder(0.025, 0.05, 5).at(0.19, 0.71, 0.04).paint("woodPale")
    # Him: upright, on his tail, with a blanket.
    for s in (-1, 1):
        m.box(0.06, 0.03, 0.11).at(s * 0.06, 0.59, 0.06).paint("fishSilver")
    m.lathe([(0.05, 0.58), (0.13, 0.68), (0.15, 0.82), (0.11, 0.96), (0.08, 1.04)], 8).paint("clothGreen")
    m.lathe([(0.03, 0.64), (0.1, 0.72), (0.11, 0.84), (0.06, 0.96)], 7).at(0, 0, 0.055).paint("dawnCone")
    limb(m, [(0, 0.68, -0.1, 0.06), (0, 0.6, -0.2, 0.04), (0, 0.5, -0.27, 0.01)], "hairDark", 4)
    for s in (-1, 1):
        m.loft([
            [(s * 0.11, 0.96, 0.05), (s * 0.16, 0.9, 0.0), (s * 0.11, 0.94, -0.07)],
            [(s * 0.14, 0.8, 0.06), (s * 0.19, 0.78, -0.01), (s * 0.12, 0.78, -0.12)],
            [(s * 0.04, 0.6, -0.15), (s * 0.06, 0.59, -0.17), (s * 0.03, 0.59, -0.18)],
        ]).paint("pine")
    m.lathe([(0.19, 0.86), (0.18, 0.95), (0.1, 1.04)], 8).paint("canvasBlue")
    m.lathe([(0.195, 0.84), (0.19, 0.88)], 8).paint("paintWhite")


@head_of("tapper")
def tapper_head(m, v):
    m.ball(0.14, 2).at(0, -0.03, 0).paint("clothGreen")
    m.box(0.2, 0.06, 0.1).at(0, 0.02, 0.09).paint("eye")
    # Eyes half shut, and a band round it with a cold flannel under.
    for s in (-1, 1):
        m.box(0.03, 0.06, 0.06).at(s * 0.125, 0.09, 0.06).paint("sparkWhite")
        m.box(0.035, 0.03, 0.04).at(s * 0.128, 0.09, 0.07).paint("eye")
        m.box(0.035, 0.03, 0.07).at(s * 0.127, 0.125, 0.06).paint("clothGreen")
    m.lathe([(0.145, 0.15), (0.14, 0.2)], 9).paint("paintWhite")
    m.box(0.16, 0.07, 0.06).at(0, 0.17, 0.09).tilt(x=-24).paint("lampSky")
    limb(m, [(0, 0.07, 0.12, 0.04), (0, 0.06, 0.26, 0.028), (0, 0.05, 0.4, 0.0)], "fishSilver", 4)
    # The crest, which will not lie down.
    for a, h in ((-12, 0.12), (4, 0.16), (20, 0.13)):
        m.pyramid(0.06, h, 0.07).tilt(x=-a).at(0, 0.21, -0.02 - a * 0.003).paint("parasolRed")
    m.box(0.09, 0.05, 0.14).at(0, 0.2, -0.02).paint("parasolRed")


# --- Juniper Skerry, an otter --------------------------------------------------------------------------------


@townsperson("juniper")
def juniper(m, v):
    # A mat, a box with a cloth on it, a cushion, and on the cushion the stone.
    m.box(1.24, 0.02, 0.86).at(0.18, 0, 0.12).paint("canvasRed")
    m.box(1.12, 0.025, 0.74).at(0.18, 0, 0.12).paint("canvas")
    m.box(0.4, 0.3, 0.3).at(0.46, 0.02, 0.32).turn(-8).paint("crate")
    m.box(0.44, 0.03, 0.34).at(0.46, 0.32, 0.32).turn(-8).paint("clothPurple")
    m.box(0.44, 0.12, 0.02).at(0.44, 0.21, 0.49).turn(-8).paint("clothPurple")
    m.box(0.22, 0.05, 0.2).at(0.46, 0.35, 0.32).turn(-8).paint("clothMustard")
    m.ball(0.075, 2).scale(1.2, 0.72, 0.95).at(0.46, 0.385, 0.32).paint("rock")
    m.box(0.08, 0.02, 0.05).at(0.47, 0.485, 0.33).paint("rockLight")
    # Himself: a long back, a pale front, and paws together.
    m.lathe([(0.17, 0.02), (0.2, 0.14), (0.17, 0.36), (0.14, 0.56), (0.09, 0.72)], 9).at(0, 0, 0).paint("trunk")
    m.lathe([(0.1, 0.06), (0.13, 0.18), (0.11, 0.38), (0.09, 0.56), (0.05, 0.68)], 8).at(0, 0, 0.075).paint("ivoryDark")
    limb(m, [(0, 0.08, -0.14, 0.09), (-0.16, 0.05, -0.32, 0.06), (-0.38, 0.05, -0.3, 0.03), (-0.5, 0.05, -0.16, 0.0)], "trunk", 6)
    for s in (-1, 1):
        m.box(0.11, 0.05, 0.2).at(s * 0.12, 0.02, 0.18).turn(s * 14).paint("post")
        limb(m, [(s * 0.13, 0.54, 0.04, 0.05), (s * 0.14, 0.42, 0.18, 0.045), (s * 0.04, 0.42, 0.24, 0.04)], "trunk", 5)
    m.box(0.13, 0.07, 0.07).at(0, 0.39, 0.23).paint("post")
    # A bag of a waistcoat, for looks: he has a pocket.
    m.lathe([(0.185, 0.3), (0.16, 0.5), (0.15, 0.54)], 9).at(0, 0, -0.012).paint("clothTeal")


@head_of("juniper")
def juniper_head(m, v):
    m.ball(0.17, 2).scale(1, 0.84, 1).at(0, -0.04, 0).paint("trunk")
    m.ball(0.09, 1).scale(1.25, 0.8, 1).at(0, 0.0, 0.12).paint("ivoryDark")
    m.box(0.07, 0.045, 0.05).at(0, 0.09, 0.2).paint("eye")
    m.box(0.09, 0.015, 0.03).at(0, 0.025, 0.215).paint("post")
    for s in (-1, 1):
        m.box(0.045, 0.055, 0.03).at(s * 0.095, 0.13, 0.125).paint("eye")
        m.box(0.02, 0.02, 0.03).at(s * 0.085, 0.16, 0.13).paint("sparkWhite")
        m.box(0.06, 0.06, 0.04).at(s * 0.145, 0.17, -0.02).paint("post")
        for y in (0.05, 0.08):
            m.box(0.15, 0.012, 0.012).at(s * 0.17, y, 0.15).tilt(z=s * (y - 0.065) * 500).paint("paintWhite")
    m.cylinder(0.13, 0.04, 8).at(0.02, 0.23, -0.02).tilt(z=-6).paint("clothPurple")
    m.box(0.05, 0.07, 0.02).at(0.08, 0.25, 0.1).tilt(z=-8).paint("sunGold")


# --- Old Mundy Delve, a mole ------------------------------------------------------------------------------------


@townsperson("delve")
def delve(m, v):
    # His hole, with what came out of it all round, and a front door laid flat.
    for i in range(9):
        a = math.radians(i * 40 + 12)
        m.rock(0.2 + (i % 3) * 0.035, 0.2).at(math.sin(a) * 0.44, 0, math.cos(a) * 0.4).paint("peat" if i % 2 else "bogWood")
    m.cylinder(0.34, 0.09, 10).paint("belowRock")
    m.box(0.36, 0.05, 0.5).at(-0.62, 0.02, 0.28).turn(24).tilt(x=-8).paint("door")
    m.ball(0.035).at(-0.56, 0.07, 0.14).paint("brass")
    # Up to the waist in it, in a waistcoat gone at the elbows, with a lamp he has no use for.
    m.lathe([(0.23, 0.04), (0.25, 0.2), (0.21, 0.42), (0.13, 0.58), (0.08, 0.62)], 9).paint("hairDark")
    m.lathe([(0.255, 0.1), (0.265, 0.22), (0.225, 0.42)], 9).paint("riverTea")
    m.box(0.13, 0.36, 0.03).at(0, 0.12, 0.245).tilt(x=-6).paint("hairDark")
    for y in (0.16, 0.26):
        m.box(0.04, 0.04, 0.03).at(0.1, y, 0.25).paint("brass")
    for s in (-1, 1):
        limb(m, [(s * 0.2, 0.44, 0.04, 0.07), (s * 0.34, 0.32, 0.18, 0.065), (s * 0.34, 0.26, 0.34, 0.07)], "hairDark", 5)
        m.box(0.2, 0.06, 0.17).at(s * 0.35, 0.21, 0.42).turn(s * -12).paint("blush")
        for i in range(4):
            m.box(0.03, 0.04, 0.09).at(s * 0.35 - 0.075 + i * 0.05, 0.215, 0.53).paint("ivoryLight")
    m.box(0.03, 0.5, 0.03).at(0.52, 0, 0.3).paint("post")
    m.box(0.12, 0.14, 0.12).at(0.52, 0.5, 0.3).paint("iron")
    m.box(0.08, 0.08, 0.13).at(0.52, 0.53, 0.3).paint("lanternUnlit")


@head_of("delve")
def delve_head(m, v):
    m.ball(0.19, 2).scale(1, 0.9, 1).at(0, -0.05, 0).paint("hairDark")
    limb(m, [(0, 0.1, 0.12, 0.11), (0, 0.09, 0.26, 0.065), (0, 0.11, 0.33, 0.04)], "hairBrown", 6)
    m.ball(0.05).at(0, 0.07, 0.34).paint("coralPink")
    for s in (-1, 1):
        # Two very small eyes behind two very thick glasses.
        m.cylinder(0.062, 0.02, 8).tilt(x=90).at(s * 0.085, 0.17, 0.175).paint("brass")
        m.cylinder(0.046, 0.025, 8).tilt(x=90).at(s * 0.085, 0.17, 0.178).paint("lampSky")
        m.box(0.02, 0.02, 0.02).at(s * 0.085, 0.16, 0.195).paint("eye")
        for y in (0.06, 0.09):
            m.box(0.13, 0.012, 0.012).at(s * 0.12, y, 0.27).tilt(z=s * (y - 0.075) * 600).paint("hairGrey")
        m.box(0.09, 0.03, 0.04).at(s * 0.085, 0.24, 0.15).tilt(z=s * -14).paint("hairGrey")
    m.box(0.05, 0.02, 0.02).at(0, 0.165, 0.185).paint("brass")
    # A cap, and a crumb of the island on it.
    m.cylinder(0.17, 0.07, 9, top=0.15).at(0, 0.26, -0.03).paint("riverTeaDeep")
    m.box(0.2, 0.025, 0.12).at(0, 0.26, 0.13).tilt(x=8).paint("riverTeaDeep")
    m.rock(0.06).at(-0.05, 0.33, -0.05).paint("peat")


# --- What a rod leans in, out in the world --------------------------------------------------------------------------
# The rod itself is the game's own model, stood at the middle and leaning back over -z.


@model("rod-rest-stones", "townsfolk")
def rod_rest_stones(m, v):
    """A ring of stones that somebody put round its foot, so that it would still be here."""
    for i in range(6):
        a = math.radians(i * 60 + 15)
        m.rock(0.15 + (i % 2) * 0.03, 0.2).at(math.sin(a) * 0.23, 0, math.cos(a) * 0.23).paint("rock" if i % 3 else "rockLight")
    m.rock(0.16).at(0, 0.02, -0.05).paint("rockDark")


@model("rod-rest-fork", "townsfolk")
def rod_rest_fork(m, v):
    """A forked stick, pushed into the ground."""
    limb(m, [(0, 0, -0.13, 0.045), (0.02, 0.4, -0.15, 0.04), (0, 0.72, -0.2, 0.036)], "trunk", 5)
    for s in (-1, 1):
        limb(m, [(0, 0.68, -0.19, 0.034), (s * 0.11, 0.84, -0.22, 0.028), (s * 0.14, 1.0, -0.22, 0.0)], "trunk", 4)
    for i in range(4):
        a = math.radians(i * 90 + 30)
        m.rock(0.09).at(math.sin(a) * 0.14, 0, math.cos(a) * 0.14 - 0.06).paint("rockDark" if i % 2 else "rock")


@model("rod-rest-stand", "townsfolk")
def rod_rest_stand(m, v):
    """A small iron stand with a card on it that nobody can read any more."""
    m.box(0.5, 0.05, 0.32).at(0, 0, -0.06).paint("plankDark")
    for s in (-1, 1):
        m.box(0.045, 0.82, 0.045).at(s * 0.18, 0.05, -0.18).paint("iron")
    m.box(0.42, 0.045, 0.05).at(0, 0.74, -0.18).paint("iron")
    m.box(0.1, 0.05, 0.09).at(0, 0.73, -0.15).paint("brass")
    m.box(0.22, 0.13, 0.02).at(0, 0.09, 0.09).tilt(x=-20).paint("paintWhite")
    m.box(0.14, 0.025, 0.02).at(0, 0.14, 0.1).tilt(x=-20).paint("fishSilver")
