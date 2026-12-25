"""
The tidy flat behind the door on Gullwing Bar (task 5.116.2). The outline is in
packages/content/src/insides/tidyFlat.json, and what stands where in tidyFlat.ts
beside it. Grey lilac all over, everything at right angles, and nothing that
could make a sound without a cushion on it.
"""

from insides import Room, boards, model, plain

GROUP = "inside-flat"


def here(name, variants=1, sits="ground"):
    return model(name, GROUP, variants=variants, sits=sits)


room = Room("tidyFlat.json", "tidy-flat", GROUP)
# Carpet, in strips laid edge on edge.
room.floor(boards(("clothGrey", "clothPurple", "clothGrey"), wide=0.9, gap=0.0), stub="paintWhite", under="post")
room.walls(plain("dustShade", "clothGrey", "paintWhite", foot_high=0.9))


@model("bar-door", "props")
def bar_door(m, v):
    """A front door in its frame, on bare sand, with a step, a mat and a brass plate. There is no house to it."""
    m.box(1.9, 0.14, 1.0).at(0, 0, 0.2).paint("rockLight")
    m.box(0.8, 0.04, 0.42).at(0, 0.14, 0.42).paint("clothPurple")
    for x in (-0.66, 0.66):
        m.box(0.2, 2.4, 0.3).at(x, 0.1, 0).paint("paintWhite")
        m.box(0.28, 0.24, 0.38).at(x, 0.12, 0).paint("dustShade")
    m.box(1.72, 0.22, 0.4).at(0, 2.46, 0).paint("paintWhite")
    m.prism(1.8, 0.34, 0.44).at(0, 2.68, 0).paint("clothGrey")
    m.box(1.14, 2.3, 0.12).at(0, 0.16, 0).paint("clothPurple")
    for x in (-0.27, 0.27):
        for y, h in ((0.34, 0.66), (1.2, 0.5)):
            for z in (-0.07, 0.07):
                m.box(0.36, h, 0.03).at(x, y, z).paint("inkIndigo")
    m.box(0.74, 0.3, 0.14).at(0, 1.96, 0).paint("windowLit").use("window")
    m.box(0.05, 0.3, 0.16).at(0, 1.96, 0).paint("paintWhite")
    # The knocker has a sock on it.
    m.ball(0.09, 1).at(0, 1.62, 0.12).paint("paintWhite")
    m.ball(0.06, 1).at(0.44, 1.08, 0.12).paint("brass")
    m.box(0.26, 0.12, 0.02).at(-0.02, 1.78, 0.07).paint("brass")
    # One pint, and an umbrella that nobody has taken in.
    m.lathe([(0.07, 0), (0.07, 0.18), (0.035, 0.25), (0.04, 0.3)], 7).at(0.72, 0.14, 0.52).paint("paintWhite")
    m.stands(1.7, 0.7)


@here("flat-hat-stand")
def hat_stand(m, v):
    """The hat stand: a tall post with six arms, one grey coat, one hat, and more hope than that."""
    m.lathe([(0.34, 0), (0.28, 0.08), (0.08, 0.16)], 8).paint("bootLeatherDark")
    m.cylinder(0.055, 1.9, 7).at(0, 0.1, 0).paint("bootLeatherDark")
    m.ball(0.09, 1).at(0, 2.0, 0).paint("bootLeather")
    for turn in range(0, 360, 60):
        with m.group() as hook:
            m.box(0.05, 0.05, 0.3).tilt(x=-30).at(0, 1.72, 0.16).paint("bootLeather")
            m.ball(0.045, 0).at(0, 1.88, 0.3).paint("brass")
        hook.turn(turn)
    # It holds out its coat like somebody listening.
    m.box(0.44, 1.0, 0.16).at(0, 0.7, 0.26).paint("clothGrey")
    m.box(0.14, 0.7, 0.14).at(-0.28, 0.9, 0.24).paint("clothGrey")
    m.box(0.14, 0.7, 0.14).at(0.28, 0.9, 0.24).paint("clothGrey")
    m.box(0.03, 0.9, 0.02).at(0, 0.74, 0.345).paint("inkIndigo")
    m.cylinder(0.24, 0.04, 9).at(0, 1.98, 0.02).paint("inkIndigo")
    m.lathe([(0.15, 0), (0.16, 0.14), (0.12, 0.19)], 8).at(0, 2.02, 0.02).paint("inkIndigo")


@here("flat-umbrellas")
def umbrellas(m, v):
    """An umbrella stand with four grey umbrellas in it, sorted by length, each with a cork on its tip."""
    m.box(0.8, 0.56, 0.36).paint("clothPurple")
    m.box(0.86, 0.07, 0.42).at(0, 0.54, 0).paint("bootLeatherDark")
    for i, x in enumerate((-0.27, -0.09, 0.09, 0.27)):
        high = 0.5 + i * 0.1
        m.lathe([(0.07, 0), (0.05, high * 0.7), (0.02, high)], 6).at(x, 0.52, 0).paint(("clothGrey", "slateViolet")[i % 2])
        m.box(0.035, 0.14, 0.035).at(x, 0.5 + high, 0).paint("bootLeather")
        m.box(0.035, 0.035, 0.12).at(x, 0.62 + high, 0.04).paint("bootLeather")


@here("flat-clocks")
def clocks(m, v):
    """A sideboard with eight tea cosies in a row, each a little different. Something with corners is under every one."""
    m.box(3.0, 0.76, 0.5).at(0, 0.08, 0).paint("bootLeather")
    m.box(3.1, 0.07, 0.58).at(0, 0.84, 0).paint("bootLeatherDark")
    m.box(2.9, 0.08, 0.44).paint("bootLeatherDark")
    for x in (-1.05, -0.35, 0.35, 1.05):
        m.box(0.62, 0.56, 0.03).at(x, 0.18, 0.25).paint("bootLeatherLight")
        m.box(0.08, 0.06, 0.04).at(x, 0.5, 0.275).paint("brass")
    colours = ("feltBlue", "clothPurple", "ivoryWarm", "clothGreen", "wallPink", "clothMustard", "clothGrey", "canvasBlue")
    for i, colour in enumerate(colours):
        x = -1.3 + i * 0.371
        high = 0.3 + (i * 5 % 4) * 0.05
        m.lathe([(0.17, 0), (0.175, high * 0.55), (0.08, high)], 5).at(x, 0.91, 0).paint(colour)
        m.box(0.31, 0.06, 0.31).at(x, 0.91, 0).paint("paintWhite")
        m.ball(0.05, 0).at(x, 0.93 + high, 0).paint("paintWhite")
    m.stands(3.1, 0.6)


@here("flat-bed")
def bed(m, v):
    """A bed made so tightly that it has edges. Beside it a jar of wool, and slippers side by side."""
    m.box(1.3, 0.3, 2.2).at(0, 0.1, 0).paint("bootLeatherDark")
    m.box(1.4, 1.0, 0.1).at(0, 0, -1.1).paint("bootLeather")
    m.box(1.4, 0.56, 0.1).at(0, 0, 1.1).paint("bootLeather")
    m.box(1.24, 0.2, 2.1).at(0, 0.4, 0).paint("paintWhite")
    m.box(1.3, 0.2, 1.5).at(0, 0.42, 0.28).paint("dustShade")
    m.box(1.31, 0.21, 0.2).at(0, 0.42, -0.4).paint("paintWhite")
    m.box(0.86, 0.15, 0.42).at(0, 0.6, -0.78).paint("paintWhite")
    m.box(0.4, 0.5, 0.36).at(0.94, 0, -0.84).paint("bootLeather")
    m.cylinder(0.09, 0.2, 8).at(0.94, 0.5, -0.84).paint("glassPale")
    m.ball(0.08, 0).at(0.94, 0.62, -0.84).paint("paintWhite")
    for x in (0.86, 1.02):
        m.box(0.13, 0.09, 0.3).at(x, 0, -0.2).paint("clothPurple")


@here("flat-desk")
def desk(m, v):
    """A desk with a neat pile of envelopes, a ruler laid along it, a stick of red wax and a lamp turned low."""
    for x in (-0.62, 0.62):
        m.box(0.4, 0.74, 0.64).at(x, 0, 0).paint("bootLeather")
        for y in (0.1, 0.32, 0.54):
            m.box(0.32, 0.16, 0.03).at(x, y, 0.32).paint("bootLeatherLight")
            m.box(0.07, 0.04, 0.04).at(x, y + 0.06, 0.34).paint("brass")
    m.box(1.74, 0.08, 0.76).at(0, 0.74, 0).paint("bootLeatherDark")
    for i in range(5):
        m.box(0.36, 0.045, 0.24).at(-0.1, 0.82 + i * 0.05, 0.06).paint(("paintWhite", "ivoryLight")[i % 2])
    m.box(0.09, 0.02, 0.09).at(-0.1, 1.065, 0.06).paint("inkRed")
    m.box(0.36, 0.03, 0.24).at(0.34, 0.82, 0.06).paint("paintWhite")
    m.box(0.09, 0.02, 0.09).at(0.34, 0.85, 0.06).paint("inkRed")
    m.box(0.9, 0.02, 0.06).at(0.1, 0.82, 0.28).paint("sunGold")
    m.box(0.05, 0.05, 0.2).at(-0.42, 0.82, 0.12).paint("inkRed")
    m.cylinder(0.11, 0.04, 8).at(-0.62, 0.82, -0.12).paint("brass")
    m.cylinder(0.025, 0.3, 5).at(-0.62, 0.86, -0.12).paint("brass")
    m.lathe([(0.2, 0), (0.1, 0.18)], 8).at(-0.62, 1.12, -0.12).paint("lampPaper").use("lamp")
    m.light(-0.62, 1.2, -0.08)
    # The chair, pushed in, with a felt slipper on each foot of it.
    for x in (-0.17, 0.17):
        for z in (0.5, 0.82):
            m.box(0.05, 0.42, 0.05).at(x, 0.04, z).paint("bootLeatherDark")
            m.box(0.09, 0.07, 0.09).at(x, 0, z).paint("feltRed")
    m.box(0.44, 0.07, 0.42).at(0, 0.44, 0.66).paint("clothPurple")
    m.box(0.44, 0.5, 0.06).at(0, 0.5, 0.86).paint("bootLeatherDark")
    m.stands(1.8, 0.9)


@here("flat-armchair")
def armchair(m, v):
    """An armchair turned to a window, with a dent in it. This is where the nights were spent."""
    m.box(1.0, 0.34, 0.9).at(0, 0.1, 0).paint("clothPurple")
    m.box(0.62, 0.14, 0.62).at(0, 0.42, 0.1).paint("slateViolet")
    m.box(1.0, 0.86, 0.22).at(0, 0.3, -0.38).paint("clothPurple")
    m.box(0.66, 0.5, 0.08).at(0, 0.56, -0.25).paint("slateViolet")
    for x in (-0.42, 0.42):
        m.box(0.2, 0.36, 0.86).at(x, 0.38, 0.0).paint("clothPurple")
        m.box(0.09, 0.1, 0.09).at(x, 0, 0.36).paint("bootLeatherDark")
        m.box(0.09, 0.1, 0.09).at(x, 0, -0.4).paint("bootLeatherDark")
    m.box(0.3, 0.05, 0.3).at(-0.42, 0.74, 0.1).paint("paintWhite")
    m.box(0.6, 0.1, 0.5).turn(6).at(0.06, 0.55, 0.16).paint("dustShade")


@here("flat-mat")
def mat(m, v):
    """The mat inside the door, brushed all one way."""
    m.box(1.3, 0.03, 0.62).paint("inkIndigo")
    m.box(1.14, 0.035, 0.46).paint("clothPurple")


@here("flat-cushions", 2, sits="wall")
def cushions(m, v):
    """Cushions nailed to the wall from one end to the other, in rows, each with a button in its middle."""
    wide = (5, 3)[v]
    for row in range(3):
        for k in range(wide):
            x = (k - (wide - 1) / 2) * 0.78
            y = 1.0 + row * 0.62
            colour = ("ivoryWarm", "dustWhite", "slateViolet", "clothGrey")[(k + row * 2 + v) % 4]
            m.box(0.72, 0.56, 0.12).at(x, y, 0.06).paint(colour)
            m.box(0.5, 0.36, 0.1).at(x, y + 0.1, 0.12).paint(colour)
            m.box(0.07, 0.07, 0.03).at(x, y + 0.25, 0.175).paint("clothPurple")


#: What each window looks out on: sky, what lies under it, and the one thing there. Places that might be quiet.
VIEWS = (
    ("nightPetal", "sand", "ivoryDark"),       # Dunes, and a gate in them.
    ("cloudBlue", "cloudWhite", "bluffRock"),  # A stone above the clouds.
    ("nightDeep", "nightIceLight", "moonWhite"),  # Ice, and a moon.
    ("coralPink", "lagoonSand", "bronze"),     # A town of clay in the evening.
    ("clothGreen", "fenMoss", "ghostPath"),    # A wood where nobody has walked.
    ("inkIndigo", "voidBlack", "lantern"),     # Nothing at all, and one lamp, far down.
)


@here("flat-window", 6, sits="wall")
def window(m, v):
    """One of the six windows, two panes thick, with curtains of felt. Each looks out on somewhere else."""
    sky, ground, there = VIEWS[v]
    m.box(1.3, 1.5, 0.1).at(0, 1.0, 0).paint("paintWhite")
    m.box(1.1, 0.8, 0.04).at(0, 1.58, 0.05).paint(sky)
    m.box(1.1, 0.5, 0.05).at(0, 1.1, 0.05).paint(ground)
    if v == 0:
        for x in (0.1, 0.34):
            m.box(0.07, 0.34, 0.03).at(x, 1.54, 0.08).paint(there)
        m.box(0.36, 0.07, 0.03).at(0.22, 1.86, 0.08).paint(there)
    elif v == 1:
        m.box(0.16, 0.5, 0.03).at(-0.2, 1.52, 0.08).paint(there)
        m.box(0.3, 0.12, 0.03).at(-0.2, 1.96, 0.08).paint(there)
    elif v == 2:
        m.box(0.2, 0.2, 0.03).at(0.24, 1.98, 0.08).paint(there)
    elif v == 3:
        for x, h in ((-0.3, 0.3), (-0.08, 0.46), (0.14, 0.24), (0.34, 0.36)):
            m.box(0.18, h, 0.03).at(x, 1.56, 0.08).paint(there)
    elif v == 4:
        for x in (-0.36, -0.12, 0.16, 0.38):
            m.box(0.08, 0.76, 0.03).at(x, 1.54, 0.08).paint("trunk")
        m.box(0.1, 0.16, 0.035).at(0.02, 1.54, 0.08).paint(there)
    else:
        m.box(0.07, 0.07, 0.03).at(0.1, 1.24, 0.09).paint(there).use("flame")
    m.box(0.06, 1.32, 0.05).at(0, 1.08, 0.09).paint("paintWhite")
    m.box(1.16, 0.06, 0.05).at(0, 1.66, 0.09).paint("paintWhite")
    m.box(1.5, 0.09, 0.22).at(0, 0.94, 0.1).paint("paintWhite")
    for s in (-1, 1):
        for k in range(2):
            m.box(0.15, 1.66, 0.09).at(s * (0.78 - k * 0.14), 0.96, 0.1 + (k % 2) * 0.03).paint(("clothPurple", "slateViolet")[k])
    m.box(1.86, 0.06, 0.06).at(0, 2.6, 0.14).paint("brass")
