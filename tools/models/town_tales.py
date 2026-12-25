"""
What the tales of three old towns leave about, and the parcel that nobody can deliver (tasks 5.117.1, 5.117.5).
Data: `packages/content/src/townTales.ts`. The front of each is towards +z.
"""

import math

from kit import model

GROUP = "quests"


def dial(m, radius, thick, y, numbers, face="paintWhite", mark="inkIndigo"):
    """The face of a clock that stands upright and looks to +z, its middle at `y`, twelve marks round it."""
    m.cylinder(radius, thick, 14).tilt(x=90).at(0, y, 0).paint(face)
    for i in range(12):
        a = i / 12 * math.tau
        size = numbers * (1.7 if i % 3 == 0 else 1)
        # A flat face with a point behind it, inside the dial: half the triangles of a box.
        w = numbers / 2
        m.loft([[(-w, 0, 0.03), (w, 0, 0.03), (w, size, 0.03), (-w, size, 0.03)], [(0, size / 2, -0.03)] * 4]).tilt(
            z=math.degrees(-a)
        ).at(math.sin(a) * radius * 0.8, y + math.cos(a) * radius * 0.8 - size / 2, thick + 0.01).paint(mark)


def hand(m, y, z, long, wide, clockwise, colour):
    """A hand of such a clock, so many degrees round from the top."""
    with m.group() as arm:
        m.box(wide, long, 0.04).paint(colour)
        m.pyramid(wide * 2, wide * 2.4, 0.04).at(0, long, 0).paint(colour)
    arm.tilt(z=-clockwise).at(0, y, z)


# ---------------------------------------------------------------- what rolled into the corner


@model("rolled-cup", GROUP)
def rolled_cup(m, v):
    """A cup of tea that has come a long way without spilling, upright on its saucer."""
    m.lathe([(0.14, 0.0), (0.32, 0.07), (0.3, 0.09), (0.12, 0.05)], 10).paint("porcelainShade")
    m.lathe([(0.1, 0.05), (0.19, 0.17), (0.23, 0.36), (0.2, 0.36), (0.18, 0.3)], 10).paint("porcelain")
    m.lathe([(0.222, 0.24), (0.236, 0.3)], 10).paint("roofBlue")
    m.cylinder(0.195, 0.02, 10).at(0, 0.3, 0).paint("barrel")
    for y, x in ((0.14, 0.25), (0.28, 0.27)):
        m.box(0.12, 0.05, 0.06).at(x, y, 0).paint("porcelain")
    m.box(0.05, 0.19, 0.06).at(0.32, 0.14, 0).paint("porcelain")


@model("rolled-melon", GROUP)
def rolled_melon(m, v):
    """A striped melon with a bite out of it, towards +z."""
    with m.group() as fruit:
        # Two of the same roundness, turned against each other: the edges of the pale one are its stripes.
        round_ = [(0.1, -0.43), (0.27, -0.33), (0.37, -0.13), (0.37, 0.13), (0.27, 0.33), (0.1, 0.43)]
        m.lathe(round_, 8).paint("steamGreen")
        m.lathe(round_, 8).turn(22.5).paint("leavesLight")
        m.cylinder(0.04, 0.1, 5).at(0, 0.42, 0).paint("post")
    fruit.tilt(z=78).at(0, 0.38, 0)
    # The bite: red, with a pale rim and three seeds.
    m.ball(0.2, 1).at(0.02, 0.36, 0.2).paint("birchLeafPale")
    m.ball(0.17, 1).at(0.02, 0.4, 0.26).paint("coralRed")
    for x, y in ((-0.05, 0.47), (0.08, 0.5), (0.03, 0.4)):
        m.box(0.035, 0.05, 0.03).at(x, y, 0.42).paint("eye")


@model("rolled-spool", GROUP)
def rolled_spool(m, v):
    """A large spool of red thread on its side, with the thread going off behind it."""
    for z in (-0.24, 0.18):
        m.cylinder(0.26, 0.06, 10).tilt(x=90).at(0, 0.26, z).paint("woodPale")
    m.cylinder(0.2, 0.36, 10).tilt(x=90).at(0, 0.26, -0.18).paint("canvasRed")
    m.cylinder(0.07, 0.02, 6).tilt(x=90).at(0, 0.26, 0.24).paint("trunk")
    m.box(0.03, 0.03, 0.9).turn(-62).at(-0.4, 0.05, -0.19).paint("canvasRed")


@model("rolled-plane", GROUP)
def rolled_plane(m, v):
    """A joiner's plane, its handle behind and a curl of the beach before it."""
    m.box(0.24, 0.16, 0.8).at(0, 0, 0).paint("woodPale")
    m.box(0.26, 0.04, 0.82).at(0, 0, 0).paint("iron")
    m.box(0.16, 0.24, 0.05).tilt(x=-32).at(0, 0.1, 0.06).paint("clothGrey")
    m.box(0.07, 0.2, 0.1).tilt(x=16).at(0, 0.15, -0.26).paint("plankDark")
    m.ball(0.08, 1).at(0, 0.22, 0.28).paint("plankDark")
    m.lathe([(0.12, 0.0), (0.14, 0.05), (0.1, 0.1)], 7).tilt(z=90).at(0.06, 0.13, 0.52).paint("sand")


@model("rolled-button", GROUP)
def rolled_button(m, v):
    """A button as wide as a plate, propped on its own thread."""
    with m.group() as button:
        m.cylinder(0.4, 0.07, 12).paint("clothMustard")
        m.lathe([(0.42, 0.0), (0.42, 0.1), (0.34, 0.12), (0.32, 0.07)], 12).paint("sunGold")
        for x in (-0.1, 0.1):
            for z in (-0.1, 0.1):
                m.cylinder(0.05, 0.02, 6).at(x, 0.065, z).paint("trunk")
        m.box(0.26, 0.03, 0.04).turn(45).at(0, 0.08, 0).paint("canvasBlue")
    button.tilt(x=38).at(0, 0.27, -0.06)
    m.box(0.36, 0.09, 0.18).turn(20).at(0.02, 0, -0.16).paint("canvasBlue")


# ---------------------------------------------------------------- the sheet of paper


@model("great-sheet", GROUP)
def great_sheet(m, v):
    """
    A sheet of paper as large as a sail, spread to dry on the sand with a stone on each corner. The sea is
    painted on it, and leans to one side; the old folds show through as lines.
    """
    wide, deep = 3.7, 2.7
    m.box(wide, 0.04, deep).paint("ivoryLight")
    m.box(wide - 0.3, 0.02, deep - 0.3).at(0, 0.035, 0).paint("cloudBlue")
    # The painted sea, higher at one end than at the other, and a boat that slides down it.
    with m.group() as sea:
        m.box(3.15, 0.02, 0.62).at(0, 0, 0.34).paint("canvasBlue")
        m.box(3.15, 0.02, 0.44).at(0, 0.004, 0.68).paint("roofBlue")
        for i in range(7):
            m.box(0.28, 0.02, 0.07).turn(18 if i % 2 else -18).at(-1.32 + i * 0.44, 0.012, 0.06 + (i % 2) * 0.05).paint("paintWhite")
        m.box(0.62, 0.02, 0.17).at(0.62, 0.02, -0.12).paint("canvasRed")
        m.box(0.05, 0.02, 0.62).at(0.6, 0.02, -0.48).paint("post")
        m.box(0.36, 0.02, 0.4).at(0.8, 0.02, -0.5).paint("paintWhite")
    sea.turn(10).at(0, 0.05, 0.12)
    m.cylinder(0.24, 0.02, 9).at(-1.1, 0.06, -0.72).paint("sunGold")
    # Eight folds make sixteen fields and more: these are the ones that show.
    for x in (-wide / 4, 0, wide / 4):
        m.box(0.035, 0.02, deep).at(x, 0.075, 0).paint("ivoryDark")
    m.box(wide, 0.02, 0.035).at(0, 0.075, 0).paint("ivoryDark")
    for x, z, size in ((-1, -1, 0.2), (1, -1, 0.16), (1, 1, 0.21), (-1, 1, 0.17)):
        m.ball(size, 1).at(x * (wide / 2 - 0.14), 0.08, z * (deep / 2 - 0.14)).paint("rock")
    m.cylinder(0.12, 0.2, 8).at(2.1, 0, 0.7).paint("clothTeal")
    m.box(0.05, 0.42, 0.05).tilt(z=-18).at(2.1, 0.1, 0.7).paint("woodPale")


@model("folded-list", GROUP)
def folded_list(m, v):
    """The same sheet, folded eight times: thick, square, with a blue edge where the sea was, under a stair."""
    for i in range(4):
        m.box(0.92 - (i % 2) * 0.03, 0.055, 0.6).at((i % 2) * 0.01, i * 0.06, 0).paint(
            "ivoryLight" if i % 2 == 0 else "canvasBlue"
        )
    m.box(0.4, 0.012, 0.05).at(-0.1, 0.235, 0.12).paint("inkIndigo")
    m.box(0.26, 0.012, 0.05).at(-0.17, 0.235, 0.22).paint("inkIndigo")
    m.box(0.09, 0.012, 0.09).at(0.3, 0.235, 0.17).paint("inkRed")


# ---------------------------------------------------------------- the clocks


@model("wrong-clock", GROUP)
def wrong_clock(m, v):
    """A clock on a post, as towns have them, with a card hung under it that explains."""
    m.box(0.36, 0.12, 0.36).paint("rockDark")
    m.box(0.13, 1.5, 0.13).at(0, 0.1, 0).paint("iron")
    with m.group() as head:
        m.cylinder(0.44, 0.2, 14).tilt(x=90).at(0, 0, -0.1).paint("bronzeDark")
        with m.group() as front:
            dial(m, 0.36, 0.04, 0, 0.045)
            hand(m, 0, 0.06, 0.13, 0.045, 60, "eye")
            hand(m, 0, 0.06, 0.2, 0.035, -20, "eye")
        front.at(0, 0, 0.09)
        m.pyramid(0.6, 0.26, 0.36).at(0, 0.4, 0).paint("canvasRed")
    head.at(0, 1.9, 0)
    m.box(0.34, 0.2, 0.03).tilt(z=6).at(0, 1.12, 0.1).paint("paintWhite")
    m.box(0.22, 0.03, 0.02).tilt(z=6).at(0, 1.22, 0.115).paint("inkIndigo")


@model("spindle-hand-base", GROUP)
def spindle_hand_base(m, v):
    """The end of a spindle as thick as a mill's, with eight studs round it. The gold one is where a hand begins."""
    m.lathe([(0.62, 0), (0.6, 0.3), (0.52, 0.5), (0.56, 0.56), (0.5, 0.6)], 8).turn(22.5).paint("bronzeDark")
    m.cylinder(0.48, 0.03, 8).turn(22.5).at(0, 0.585, 0).paint("ivoryLight")
    for i in range(8):
        a = i / 8 * math.tau
        first = i == 0
        size = 0.12 if first else 0.08
        m.box(size, 0.07, size).turn(math.degrees(a)).at(math.sin(a) * 0.54, 0.56, math.cos(a) * 0.54).paint(
            "sunGold" if first else "iron"
        )


@model("spindle-hand", GROUP, 2)
def spindle_hand(m, v):
    """A hand of the great clock, which points to +z. The second is as it lies once it is right."""
    colour = "sunGold" if v else "canvasRed"
    m.box(0.13, 0.07, 0.62).at(0, 0.02, 0.18).paint(colour).use("lamp" if v else "solid")
    with m.group() as point:
        m.box(0.24, 0.07, 0.24).turn(45).paint(colour).use("lamp" if v else "solid")
    point.at(0, 0.02, 0.5)
    m.cylinder(0.13, 0.13, 8).paint("brass")
    m.ball(0.07, 1).at(0, 0.15, 0).paint("brass")
    m.box(0.16, 0.07, 0.16).at(0, 0.02, -0.2).paint("brass")


@model("town-clock", GROUP)
def town_clock(m, v):
    """
    The clock that Emberjaw put under his ear, in case he woke: twice as tall as a person, with two bells for
    ears, a hammer held between them, and its hands at a minute to. It has slag on its feet.
    """
    for x in (-0.72, 0.72):
        m.cylinder(0.14, 0.72, 6, 0.2).tilt(z=-x * 24).at(x * 1.25, 0, 0).paint("brass")
        m.ball(0.24, 1).at(x * 1.28, 0.08, 0).paint("rockDark")
    m.cylinder(1.3, 0.9, 14).tilt(x=90).at(0, 1.72, -0.45).paint("canvasRed")
    m.cylinder(1.38, 0.16, 14).tilt(x=90).at(0, 1.72, 0.36).paint("brass")
    with m.group() as front:
        dial(m, 1.18, 0.06, 0, 0.12)
        hand(m, 0, 0.1, 0.46, 0.13, -1, "eye")
        hand(m, 0, 0.13, 0.74, 0.09, -7, "eye")
        hand(m, 0, 0.16, 0.5, 0.05, 128, "paintRed")
        m.cylinder(0.13, 0.12, 6).tilt(x=90).at(0, 0, 0.1).paint("brass")
    front.at(0, 1.72, 0.48)
    for x in (-1, 1):
        with m.group() as bell:
            m.box(0.11, 0.3, 0.11).paint("iron")
            m.lathe([(0.52, 0.22), (0.5, 0.36), (0.34, 0.58), (0.0, 0.68)], 8).paint("sunGold")
            m.ball(0.09, 1).at(0, 0.62, 0).paint("brass")
        bell.tilt(z=-x * 32).at(x * 0.68, 2.8, 0)
    m.box(0.09, 0.62, 0.09).at(0, 2.95, 0).paint("iron")
    m.box(0.36, 0.2, 0.2).at(0, 3.5, 0).paint("iron")
    # The label, on its string.
    m.box(0.03, 0.5, 0.03).tilt(z=-16).at(1.22, 0.72, 0.42).paint("rope")
    m.box(0.5, 0.3, 0.04).tilt(z=-8).at(1.2, 0.44, 0.44).paint("ivoryLight")
    m.box(0.32, 0.04, 0.02).tilt(z=-8).at(1.2, 0.6, 0.47).paint("inkRed")


# ---------------------------------------------------------------- the parcel


@model("stamped-parcel", GROUP)
def stamped_parcel(m, v):
    """A parcel with eight stamps on it, one of them a foot, and a small lamp left on beside it."""
    m.box(0.62, 0.42, 0.46).paint("crate")
    m.box(0.64, 0.44, 0.05).at(0, -0.01, 0.02).paint("rope")
    m.box(0.05, 0.44, 0.48).at(-0.06, -0.01, 0).paint("rope")
    for x in (-0.13, 0.02):
        m.box(0.14, 0.05, 0.07).turn(x * 260).at(x, 0.42, 0.02).paint("rope")
    top = ((-0.22, -0.13, "paintRed"), (0.1, -0.13, "paintBlue"), (0.23, -0.12, "clothGreen"), (0.2, 0.15, "clothPurple"))
    for x, z, colour in top:
        m.box(0.1, 0.012, 0.12).turn(x * 40).at(x, 0.425, z).paint("paintWhite")
        m.box(0.07, 0.012, 0.08).turn(x * 40).at(x, 0.432, z).paint(colour)
    for x, y, colour in ((-0.23, 0.26, "clothTeal"), (0.07, 0.27, "sunGold"), (0.22, 0.25, "canvasRed")):
        m.box(0.1, 0.12, 0.012).at(x, y, 0.235).paint("paintWhite")
        m.box(0.07, 0.08, 0.012).at(x, y + 0.02, 0.242).paint(colour)
    # The one of the gull: three toes.
    for turn in (-32, 0, 32):
        m.box(0.02, 0.1, 0.012).tilt(z=turn).at(0.15, 0.08, 0.235).paint("eye")
    m.cylinder(0.1, 0.05, 7).at(0.48, 0, 0.12).paint("iron")
    m.cylinder(0.075, 0.18, 7).at(0.48, 0.05, 0.12).paint("lantern").use("lamp")
    m.pyramid(0.22, 0.12, 0.22).at(0.48, 0.23, 0.12).paint("iron")
