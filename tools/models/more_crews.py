"""
What the Kettle Round, the Night Gardeners and the Quiet Survey give (task 5.118.3): a hat
each at the second rank, for the page of whoever wears it, and a thing in the hand at the
fourth. A hat sits on the crown (`TOP`) with its origin at the neck; a thing hangs from the
fist, as those of the crews of Lashings do.
"""

import math

from character import TOP
from kit import model
from place_lashings_crews import prop


@model("hat-cosy", "character", sits="joint")
def hat_cosy(m, v):
    """A knitted tea cosy, a hole at the side where the spout went, a bobble on top."""
    m.lathe([(0.31, TOP - 0.12), (0.34, TOP + 0.02), (0.29, TOP + 0.16), (0.12, TOP + 0.26), (0.0, TOP + 0.27)], 9).paint("canvasRed").use("tint")
    for y, r in ((TOP - 0.1, 0.33), (TOP + 0.05, 0.345)):
        m.lathe([(r, y), (r, y + 0.055)], 9).paint("canvas").use("trim")
    m.box(0.05, 0.13, 0.13).at(0.31, TOP - 0.04, 0.05).paint("voidBlack")
    m.box(0.04, 0.04, 0.16).at(-0.35, TOP + 0.05, 0).paint("canvasRed").use("tint")
    m.box(0.04, 0.16, 0.04).at(-0.35, TOP - 0.07, 0.07).paint("canvasRed").use("tint")
    m.ball(0.09, 1).at(0, TOP + 0.24, 0).paint("canvas").use("trim")


@model("hat-flowerpot", "character", sits="joint")
def hat_flowerpot(m, v):
    """A flower pot the right way up, with earth in it, and one seed that has begun."""
    m.lathe([(0.25, TOP - 0.05), (0.31, TOP + 0.2)], 9).paint("kilnBrick").use("tint")
    m.lathe([(0.35, TOP + 0.17), (0.35, TOP + 0.27), (0.29, TOP + 0.27), (0.28, TOP + 0.21)], 9).paint("kilnBrick").use("trim")
    m.cylinder(0.29, 0.03, 9).at(0, TOP + 0.2, 0).paint("peat")
    m.cylinder(0.02, 0.2, 5).at(0, TOP + 0.22, 0).paint("leavesLight")
    for s in (-1, 1):
        m.box(0.13, 0.03, 0.07).tilt(z=s * -24).at(s * 0.07, TOP + 0.4, 0).paint("leavesLight")


@model("hat-ferns", "character", sits="joint")
def hat_ferns(m, v):
    """A cloth hat with so many ferns stuck in its band that one has to know that it is a hat."""
    m.lathe([(0.29, TOP - 0.05), (0.26, TOP + 0.12), (0.0, TOP + 0.17)], 8).paint("clothGreen").use("tint")
    m.lathe([(0.44, TOP - 0.08), (0.44, TOP - 0.04), (0.28, TOP - 0.02)], 9).paint("clothGreen").use("tint")
    m.lathe([(0.3, TOP - 0.02), (0.295, TOP + 0.05)], 8).paint("woodPale").use("trim")
    for i in range(7):
        a = i * math.tau / 7 + 0.3
        for k in range(3):
            r = 0.27 + k * 0.08
            m.box(0.15 - k * 0.035, 0.03, 0.11).turn(math.degrees(a)).at(math.sin(a) * r, TOP + 0.13 + k * 0.045 - (k == 2) * 0.05, math.cos(a) * r).paint(("dawnFrondDark", "dawnFrond")[k % 2])


@prop("hot-kettle")
def hot_kettle(m, v):
    """A round copper kettle, held by the bow, its spout to the front."""
    m.lathe([(0.09, -0.36), (0.16, -0.3), (0.17, -0.2), (0.1, -0.11), (0.0, -0.1)], 9).paint("wetCopper")
    m.lathe([(0.165, -0.37), (0.165, -0.33)], 9).paint("wetCopperDark")
    m.ball(0.03, 1).at(0, -0.1, 0).paint("brass")
    m.box(0.05, 0.05, 0.17).tilt(x=-38).at(0, -0.27, 0.19).paint("wetCopper")
    m.box(0.06, 0.04, 0.05).at(0, -0.15, 0.29).paint("brass")
    for z in (-0.12, 0.12):
        m.box(0.025, 0.17, 0.025).tilt(x=-22 if z > 0 else 22).at(0, -0.17, z).paint("iron")
    m.box(0.035, 0.035, 0.2).at(0, -0.02, 0).paint("bootLeather")


@prop("watering-can")
def watering_can(m, v):
    """A tin can with a long spout and a rose on it as wide as a face."""
    m.cylinder(0.14, 0.26, 9).at(0, -0.38, 0).paint("poolTurquoise")
    m.cylinder(0.15, 0.035, 9).at(0, -0.15, 0).paint("fishSilver")
    m.cylinder(0.15, 0.03, 9).at(0, -0.39, 0).paint("fishSilver")
    m.box(0.045, 0.045, 0.42).tilt(x=-32).at(0, -0.24, 0.32).paint("poolTurquoise")
    m.cone(0.1, 0.09, 9).tilt(x=-122).at(0, -0.09, 0.56).paint("fishSilver")
    for z in (-0.12, 0.12):
        m.box(0.03, 0.17, 0.03).at(0, -0.14, z).paint("fishSilver")
    m.box(0.035, 0.035, 0.27).at(0, 0.0, 0).paint("fishSilver")


@prop("survey-flag")
def survey_flag(m, v):
    """The first small flag of the survey, on a stick with marks cut in it."""
    m.cylinder(0.022, 0.78, 6).at(0, -0.42, 0).paint("woodPale")
    for y in (-0.34, -0.24, -0.14):
        m.cylinder(0.027, 0.025, 6).at(0, y, 0).paint("inkRed")
    m.loft([
        [(0.01, 0.1, -0.012), (0.01, 0.1, 0.012), (0.01, 0.34, 0.012), (0.01, 0.34, -0.012)],
        [(0.34, 0.19, -0.012), (0.34, 0.19, 0.012), (0.34, 0.25, 0.012), (0.34, 0.25, -0.012)],
    ]).paint("tentOrange")
    m.ball(0.035, 1).at(0, 0.34, 0).paint("brass")
