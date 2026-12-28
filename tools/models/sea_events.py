"""
What a whole sea shares now and then (task 5.108). The long table on Lanternquay always
stands. The cake on it, the pole of a tiny festival and the parts of the one that fell over
are in the pack `festival`, which is fetched only when there is one to see. Where they
stand is in packages/content/src/seaEvents.ts.
"""

import math

from kit import model

FLAGS = ("paintRed", "sunGold", "paintWhite", "fishBlue", "coralPink")


@model("cake-table", "props")
def cake_table(m, v):
    """A long table on two trestles, with a cloth over its middle, a jug, and a board and knife."""
    for x in (-0.72, 0.72):
        for lean in (-1, 1):
            m.box(0.09, 0.7, 0.09).at(x, 0, lean * 0.24).paint("post")
        m.box(0.08, 0.07, 0.5).at(x, 0.3, 0).paint("post")
    m.box(2.0, 0.07, 0.86).at(0, 0.68, 0).paint("woodPale")
    m.box(1.1, 0.02, 0.9).at(0, 0.74, 0).paint("ivoryLight")
    for z in (-0.45, 0.45):
        m.box(1.1, 0.2, 0.02).at(0, 0.56, z).paint("ivoryLight")
        for i in range(4):
            m.box(0.12, 0.05, 0.024).at(-0.42 + i * 0.28, 0.58, z).paint("paintRed")
    m.lathe([(0.09, 0), (0.12, 0.1), (0.07, 0.2), (0.09, 0.26)], 7).at(-0.78, 0.75, 0.16).paint("paintBlue")
    m.box(0.32, 0.02, 0.22).at(0.78, 0.75, -0.1).turn(14).paint("post")
    m.box(0.05, 0.015, 0.2).at(0.8, 0.77, -0.1).turn(40).paint("rockLight")


def little_fish(m, x, y, z, turn, color):
    """A fish of icing that stands on its tail."""
    with m.group() as g:
        m.ball(0.075, 1).at(0, 0.05, 0).scale(0.62, 1.5, 0.5).paint(color)
        m.prism(0.13, 0.08, 0.04).at(0, 0, 0).paint(color)
    g.at(x, y, z).turn(turn)


@model("shared-cake", "festival", 5)
def shared_cake(m, v):
    """From a dish with a first layer to a cake of four layers. The last is done, with fish of icing, and cut."""
    m.lathe([(0.2, 0), (0.44, 0.04), (0.46, 0.07)], 10).paint("paintBlue")
    layers = (
        (0.38, "woodPale", "ivoryLight"),
        (0.31, "coralPink", "paintWhite"),
        (0.24, "woodPale", "ivoryLight"),
        (0.16, "coralPink", "paintWhite"),
    )
    y = 0.07
    for i in range(min(4, v + 1)):
        r, dough, icing = layers[i]
        m.cylinder(r, 0.15, 10).at(0, y, 0).paint(dough)
        m.cylinder(r + 0.015, 0.05, 10, top=r - 0.02).at(0, y + 0.14, 0).paint(icing)
        y += 0.18
    if v < 3:
        return
    little_fish(m, 0, y, 0, 30, "sunGold")
    if v == 4:
        for t, color in ((0.5, "fishBlue"), (2.6, "paintRed"), (4.7, "fishBlue")):
            little_fish(m, math.sin(t) * 0.31, 0.25, math.cos(t) * 0.31, math.degrees(t), color)
        # The first slice, on a plate beside it.
        m.cylinder(0.16, 0.025, 8).at(0.66, 0, 0.12).paint("paintWhite")
        m.prism(0.16, 0.13, 0.2).at(0.66, 0.025, 0.12).turn(30).paint("coralPink")


def pole(m, tall):
    """The striped pole on its foot."""
    m.cylinder(0.34, 0.12, 8, top=0.28).paint("post")
    m.cylinder(0.12, 0.12, 6).at(0, 0.12, 0).paint("iron")
    for i in range(6):
        m.cylinder(0.07, tall / 6, 6).at(0, 0.12 + i * tall / 6, 0).paint("paintRed" if i % 2 else "paintWhite")


@model("tiny-pole", "festival", 7)
def tiny_pole(m, v):
    """The pole of a tiny festival: broken, or up, with none to all five of its lamps lit."""
    tall = 2.7
    if v == 0:
        with m.group() as g:
            pole(m, tall)
        g.tilt(z=13)
        # One flag was left on.
        m.box(0.3, 0.2, 0.025).at(-0.55, 1.7, 0).tilt(z=20).paint("coralPink")
        m.box(0.7, 0.05, 0.12).at(0.5, 0, 0.4).turn(25).paint("woodPale")
        return
    pole(m, tall)
    top = 0.12 + tall
    m.ball(0.13, 1).at(0, top - 0.03, 0).paint("sunGold")
    m.lathe([(0.5, 0), (0.54, 0.04), (0.5, 0.08)], 10).at(0, top - 0.55, 0).paint("woodPale")
    for i in range(5):
        t = math.tau * i / 5
        x, z = math.sin(t), math.cos(t)
        # A flag from the knob down to the ring, and a lamp under it.
        flag = [(0.1, top), (0.46, top - 0.42), (0.2, top - 0.46)]
        side = (z * 0.015, -x * 0.015)
        m.loft([
            [(x * r + s * side[0], y, z * r + s * side[1]) for r, y in flag] for s in (-1, 1)
        ]).paint(FLAGS[i])
        m.box(0.14, 0.04, 0.14).at(x * 0.52, top - 0.62, z * 0.52).paint("iron")
        glass = m.box(0.15, 0.17, 0.15).at(x * 0.52, top - 0.79, z * 0.52)
        if i < v - 1:
            glass.paint("lantern").use("lamp")
        else:
            glass.paint("rockLight")
    # A drum at its foot, for whoever feels like it.
    m.cylinder(0.2, 0.26, 8).at(0.52, 0, 0.18).paint("paintBlue")
    m.cylinder(0.21, 0.04, 8).at(0.52, 0.26, 0.18).paint("ivoryLight")


@model("tiny-part", "festival", 4)
def tiny_part(m, v):
    """What fell off the broken one: its flags, its lamps, its drum and its gold knob."""
    if v == 0:
        m.lathe([(0.2, 0), (0.27, 0.05), (0.2, 0.1)], 8).paint("rope")
        for i in range(5):
            t = math.tau * i / 5
            m.prism(0.24, 0.05, 0.26).at(
                math.sin(t) * 0.3, 0.03 + (i % 2) * 0.04, math.cos(t) * 0.3
            ).turn(math.degrees(t)).paint(FLAGS[i])
    elif v == 1:
        for x, z, turn in ((-0.2, 0.05, 10), (0.14, 0.16, 40), (0.05, -0.18, 70)):
            m.box(0.2, 0.22, 0.2).at(x, 0, z).turn(turn).paint("lantern").use("lamp")
            m.box(0.23, 0.05, 0.23).at(x, 0.22, z).turn(turn).paint("iron")
    elif v == 2:
        m.cylinder(0.27, 0.32, 9).paint("paintBlue")
        for y in (0, 0.3):
            m.cylinder(0.29, 0.05, 9).at(0, y, 0).paint("sunGold")
        m.cylinder(0.25, 0.02, 9).at(0, 0.35, 0).paint("ivoryLight")
        m.box(0.42, 0.035, 0.035).at(0, 0.37, 0.03).turn(35).paint("woodPale")
    else:
        m.cylinder(0.11, 0.1, 6).paint("iron")
        m.ball(0.2, 1).at(0, 0.08, 0).paint("sunGold")
