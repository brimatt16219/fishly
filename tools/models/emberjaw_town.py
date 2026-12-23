"""
What stands on Emberjaw Caldera (task 4.8): the giant's teeth, which people
live in, the forge town on his tongue, and what grows on him. Its ground is in
emberjaw.py, which says how the island lies.

What burns is `flame`, and shows its colour by day as well; what is lit at dusk
is `lamp` and `window`.
"""

import math

from emberjaw import FACE, GUM, GUM_DARK, SKIN, SKIN_DARK, SKIN_SIDE, ember


def _crown(m, width, depth, height, colour, foot=0.82, top=0.94, corner=0.3):
    """A tooth standing on its root: an eight-cornered block that swells in the middle, its base at y = 0."""
    def corners(share, y):
        w, d, c = width / 2 * share, depth / 2 * share, corner * share
        return [(-w + c, y, -d), (w - c, y, -d), (w, y, -d + c), (w, y, d - c), (w - c, y, d), (-w + c, y, d), (-w, y, d - c), (-w, y, -d + c)]
    m.loft([corners(foot, -0.15), corners(1.0, height * 0.4), corners(1.0, height * 0.72), corners(top, height)]).paint(colour)


def _gum(m, width, depth):
    m.lathe([(0.62, -0.1), (0.6, 0.12), (0.5, 0.24)], 8).scale(width, 1, depth).paint(GUM)


def _door(m, x, y, z, colour):
    m.box(0.92, 1.5, 0.08).at(x, y, z).paint("trunk")
    m.box(0.72, 1.38, 0.1).at(x, y, z + 0.02).paint(colour)
    m.box(0.08, 0.1, 0.05).at(x + 0.22, y + 0.66, z + 0.09).paint("brass")


def _window(m, x, y, z, size=0.5):
    m.box(size + 0.2, size + 0.2, 0.08).at(x, y - 0.1, z).paint("trunk")
    m.box(size, size, 0.06).at(x, y, z + 0.04).paint("window").use("window")
    m.box(0.07, size, 0.05).at(x, y, z + 0.08).paint("trunk")


@ember("lower-tooth", 4)
def lower_tooth(m, v):
    """Teeth nobody lives in: two for biting, one behind them, and a worn back one."""
    width, depth, height, colour = (
        (2.0, 1.3, 1.65, "ivoryLight"), (1.9, 1.3, 1.45, "ivory"), (2.3, 1.7, 1.75, "ivoryWarm"), (3.1, 2.5, 1.7, "ivory"),
    )[v]
    _gum(m, width, depth)
    _crown(m, width, depth, height, colour)
    if v == 1:
        # Chipped, on something he should not have bitten.
        m.pyramid(0.6, 0.4, 0.5).at(0.6, height - 0.12, 0.3).turn(20).paint("ivoryShade")
    if v >= 2:
        for x in (-0.24, 0.24):
            m.box(width * 0.34, 0.2, depth * 0.5).at(x * width, height - 0.06, 0).bevel(0.07).paint("ivoryLight")
    m.box(width * 0.5, 0.3, 0.05).at(0, 0.42, depth / 2 - 0.02).paint("ivoryShade" if v % 2 else "ivoryWarm")


@ember("tooth-home", 4)
def tooth_home(m, v):
    """A hollow back tooth with somebody's front door in it."""
    width, depth, height = 3.2, 2.7, 2.75
    _gum(m, width, depth)
    _crown(m, width, depth, height, ("ivoryLight", "ivoryWarm", "ivory", "ivoryWarm")[v], corner=0.42)
    front = depth / 2
    _door(m, (-0.55, 0.55, 0.0, -0.6)[v], 0.05, front - 0.02, ("paintRed", "clothTeal", "clothMustard", "roofBlue")[v])
    if v == 2:
        for x in (-1.0, 1.0):
            _window(m, x, 0.95, front - 0.03, 0.42)
    else:
        _window(m, (0.72, -0.72, 0, 0.7)[v], 0.85, front - 0.02, 0.56)
    _window(m, (0.72, -0.72, 0, 0.7)[v], 1.95, front - 0.06, 0.36)
    # The step, and the cusps on top with what people have put between them.
    m.box(1.1, 0.12, 0.5).at((-0.55, 0.55, 0.0, -0.6)[v], 0, front + 0.25).paint("rockDark")
    for x in (-0.86, 0.86):
        for z in (-0.68, 0.62):
            m.box(1.0, 0.34, 0.86).at(x, height - 0.1, z).bevel(0.13).paint("ivoryLight")
    if v == 0:
        m.box(0.5, 1.3, 0.5).at(0.5, height, -0.4).paint("kilnBrick")
        m.box(0.62, 0.14, 0.62).at(0.5, height + 1.24, -0.4).paint("iron")
    elif v == 1:
        for x, z, colour in ((-0.5, 0.1, "coralOrange"), (0.1, 0.2, "coralYellow"), (0.6, -0.1, "coralOrange")):
            m.ball(0.26, 1).scale(1, 0.8, 1).at(x, height + 0.14, z).paint("leaves").use("leaves")
            m.ball(0.12, 1).at(x + 0.05, height + 0.46, z + 0.1).paint(colour).use("leaves")
    elif v == 2:
        m.loft([[(-1.0, 1.72, front), (1.0, 1.72, front), (1.0, 1.66, front), (-1.0, 1.66, front)],
                [(-1.1, 1.42, front + 0.75), (1.1, 1.42, front + 0.75), (1.1, 1.36, front + 0.75), (-1.1, 1.36, front + 0.75)]]).paint("canvasRed")
        m.box(0.44, 0.9, 0.44).at(-0.6, height, -0.5).paint("iron")
        m.cylinder(0.32, 0.12, 7).at(-0.6, height + 0.9, -0.5).paint("rockDark")
    else:
        # A chair up there, for whoever likes the heat in the evening.
        m.box(0.46, 0.08, 0.46).at(0.2, height + 0.42, 0.1).paint("plank")
        m.box(0.46, 0.5, 0.08).at(0.2, height + 0.46, -0.12).paint("plankDark")
        for x in (0.02, 0.38):
            m.box(0.07, 0.5, 0.07).at(x, height, 0.28).paint("plankDark")


@ember("upper-tooth", 6, sits="ground")
def upper_tooth(m, v):
    """
    A tooth hanging out of the upper gum, its back to the wall at z = 0 and the
    lava at y = 0. Some are lived in: one gets to those by ladder.
    """
    width, low, colour = (
        (3.2, 0.2, "ivoryLight"), (3.2, 0.3, "ivoryLight"), (2.9, 0.62, "ivoryWarm"), (2.8, 0.5, "ivory"),
        (2.4, -0.1, "ivoryLight"), (2.2, 0.9, "ivoryWarm"),
    )[v]
    def slab(share, y, deep):
        w = width / 2 * share
        return [(-w, y, 0.0), (w, y, 0.0), (w, y, deep - 0.4), (w - 0.35, y, deep), (-w + 0.35, y, deep), (-w, y, deep - 0.4)]
    if v == 4:
        m.loft([slab(0.24, low, 0.9), slab(0.6, low + 0.6, 1.4), slab(1.0, 1.9, 1.8), slab(0.92, 3.2, 1.6)]).paint(colour)
    else:
        m.loft([slab(0.84, low, 1.35), slab(0.98, low + 0.28, 1.62), slab(1.0, 1.9, 1.7), slab(0.92, 3.2, 1.5)]).paint(colour)
        m.box(width * 0.74, 0.16, 0.1).at(0, low + 0.02, 1.32).paint("ivoryShade")
    # The root behind it goes on down the wall into the lava.
    m.box(width * 0.6, 1.2, 0.12).at(0, -0.1, 0.02).paint(SKIN_DARK)
    # The gum it grows from, in an arch.
    m.loft([[(-width * 0.52, 2.72, 1.5), (width * 0.52, 2.72, 1.5), (width * 0.52, 2.72, 0), (-width * 0.52, 2.72, 0)],
            [(-width * 0.44, 3.0, 1.78), (width * 0.44, 3.0, 1.78), (width * 0.5, 3.0, 0), (-width * 0.5, 3.0, 0)],
            [(-width * 0.5, 3.5, 1.6), (width * 0.5, 3.5, 1.6), (width * 0.5, 3.5, 0), (-width * 0.5, 3.5, 0)]]).paint(GUM)
    if v in (1, 3):
        _window(m, -0.62 if v == 1 else 0.0, 1.5, 1.66, 0.52)
        if v == 1:
            _window(m, 0.62, 1.5, 1.66, 0.52)
            m.box(2.2, 0.1, 0.5).at(0, 1.18, 1.9).paint("plankDark")
            for x in (-0.7, 0.0, 0.7):
                m.ball(0.17, 1).scale(1.2, 0.8, 1).at(x, 1.26, 1.95).paint("leaves" if x else "coralOrange").use("leaves")
        else:
            # A rope ladder down from the lip.
            for i in range(6):
                m.box(0.5, 0.07, 0.07).at(0.95, 1.2 + i * 0.36, 1.78).paint("plank")
            for x in (0.7, 1.2):
                m.box(0.05, 2.2, 0.05).at(x, 1.1, 1.78).paint("rope")


# --- The square on the tongue -----------------------------------------------------


@ember("maw-forge")
def maw_forge(m, v):
    """The town's forge, its back door open on the throat. Its fire is the giant's."""
    m.box(4.8, 0.3, 3.0).paint("rockDark")
    for x in (-1.95, 1.95):
        m.box(0.9, 2.3, 2.5).at(x, 0.2, -0.1).paint("kilnBrick")
        m.box(1.0, 0.2, 2.6).at(x, 1.1, -0.1).paint("iron")
    m.box(3.2, 2.3, 0.4).at(0, 0.2, -1.2).paint("roofDark")
    # The fire bed, white in the middle.
    m.box(3.0, 0.75, 1.9).at(0, 0.2, -0.1).paint("iron")
    m.box(2.7, 0.14, 1.6).at(0, 0.92, -0.1).paint("coralOrange").use("flame")
    m.box(1.6, 0.1, 0.9).at(-0.1, 1.03, -0.15).paint("coralYellow").use("flame")
    m.box(1.9, 0.34, 0.06).at(0, 0.36, 0.86).paint("coralOrange").use("flame")
    for x in (-0.6, 0, 0.6):
        m.box(0.09, 0.4, 0.08).at(x, 0.33, 0.88).paint("iron")
    # The hood, a chimney bent like a thumb, and the smith's mark.
    m.loft([[(-2.4, 2.45, 1.2), (2.4, 2.45, 1.2), (2.4, 2.45, -1.4), (-2.4, 2.45, -1.4)],
            [(-1.0, 3.7, 0.2), (0.6, 3.7, 0.2), (0.6, 3.7, -1.1), (-1.0, 3.7, -1.1)]]).paint("iron")
    m.box(5.0, 0.2, 2.8).at(0, 2.35, -0.1).paint("brass")
    m.box(1.3, 1.5, 1.1).at(-0.2, 3.6, -0.45).paint("kilnBrick")
    m.box(1.5, 0.22, 1.3).at(-0.2, 5.0, -0.45).paint("iron")
    m.box(0.9, 0.12, 0.7).at(-0.2, 5.18, -0.45).paint("coralOrange").use("flame")
    m.box(0.7, 0.7, 0.08).at(-0.1, 2.75, 0.95).tilt(x=-32).paint("brass")
    # Tongs, hammers and a bellows down the side.
    for i, x in enumerate((-2.25, -1.95, -1.65)):
        m.box(0.08, 0.8, 0.08).at(x, 0.95, 1.2).tilt(z=(i - 1) * 4).paint("clothGrey")
        m.box(0.26, 0.16, 0.14).at(x, 1.7, 1.2).paint("rockLight" if i % 2 else "iron")
    with m.group() as bellows:
        m.loft([[(-0.6, 0, -0.45), (0.6, 0, -0.45), (0.6, 0, 0.45), (-0.6, 0, 0.45)], [(-0.5, 0.5, -0.4), (0.7, 0.75, -0.4), (0.7, 0.75, 0.4), (-0.5, 0.5, 0.4)]]).paint("door")
        m.box(1.2, 0.08, 0.9).at(0.05, 0, 0).paint("plankDark")
    bellows.at(1.95, 0.3, 1.35).turn(90)
    m.light(0, 1.6, 1.5)


@ember("lullaby-anvil", 4)
def lullaby_anvil(m, v):
    """
    One of the four anvils of the lullaby, the largest the lowest note. Each has
    a band of its own colour and as many studs as its place in the scale.
    """
    size = (1.3, 1.12, 0.96, 0.82)[v]
    colour = ("roofBlue", "bronze", "sunGold", "canvasRed")[v]
    m.cylinder(0.78 * size, 0.42, 8, top=0.7 * size).paint("rockDark")
    m.lathe([(0.81 * size, 0.12), (0.8 * size, 0.3)], 8).paint(colour)
    m.box(0.8 * size, 0.18, 0.6 * size).at(0, 0.42, 0).paint("iron")
    m.box(0.5 * size, 0.3 * size, 0.4 * size).at(0, 0.58, 0).paint("clothGrey")
    top = 0.58 + 0.3 * size
    m.box(1.36 * size, 0.34 * size, 0.56 * size).at(0.06, top, 0).paint("iron")
    m.pyramid(0.34 * size, 0.62 * size, 0.5 * size).tilt(z=-90).at(0.72 * size, top + 0.17 * size, 0).paint("clothGrey")
    m.box(1.2 * size, 0.05, 0.42 * size).at(0.04, top + 0.34 * size, 0).paint("rockLight")
    for i in range(v + 1):
        m.box(0.13, 0.13, 0.06).at((i - v / 2) * 0.2, top + 0.09 * size, 0.29 * size).paint(colour)


@ember("rod-front")
def rod_front(m, v):
    """Ysolt's shop front: a counter with moulds on it, and her five rods on their pegs beside one that is still cooling."""
    m.box(3.3, 0.85, 0.8).at(0, 0, 0.35).paint("kilnBrick")
    m.box(3.5, 0.12, 1.0).at(0, 0.85, 0.35).paint("plankDark")
    m.box(3.3, 2.3, 0.18).at(0, 0, -0.55).paint("bogWood")
    for x in (-1.62, 1.62):
        m.box(0.18, 2.6, 0.18).at(x, 0, -0.5).paint("post")
        m.box(0.14, 2.35, 0.14).at(x, 0, 0.75).paint("post")
    # Straw, a fuse, a toothpick, the one still in its mould, a cradle's rail, and the dearest.
    hung = ("hairBlond", "canvasRed", "ivoryLight", "coralOrange", "clothNavy", "clothPurple")
    ends = ("sunGold", "coralYellow", "ivoryWarm", "coralOrange", "brass", "canvasBlue")
    for i in range(6):
        x = -1.25 + i * 0.5
        m.box(0.1, 0.1, 0.16).at(x, 2.0, -0.42).paint("brass")
        m.box(0.08, 0.6, 0.05).at(x, 1.02, -0.44).paint(hung[i]).use("flame" if i == 3 else "solid")
        m.box(0.07, 0.42, 0.05).at(x, 1.62, -0.44).paint(ends[i]).use("flame" if i in (1, 3) else "solid")
    # Moulds of sand, long and thin.
    for i, x in enumerate((-1.0, 0.05, 1.05)):
        m.box(0.85, 0.1, 0.34).at(x, 0.97, 0.4).turn((i - 1) * 6).paint("sand")
        m.box(0.7, 0.04, 0.08).at(x, 1.05, 0.4).turn((i - 1) * 6).paint("coralOrange" if i == 1 else "peat").use("flame" if i == 1 else "solid")
    # The awning, and a hook for a sign.
    for i in range(6):
        x = -1.45 + i * 0.58
        m.loft([[(x - 0.29, 2.62, -0.6), (x + 0.29, 2.62, -0.6), (x + 0.29, 2.56, -0.6), (x - 0.29, 2.56, -0.6)],
                [(x - 0.29, 2.2, 0.95), (x + 0.29, 2.2, 0.95), (x + 0.29, 2.06, 0.95), (x - 0.29, 2.06, 0.95)]]).paint("roofBlue" if i % 2 else "canvas")
    m.box(0.12, 0.5, 0.1).at(0.1, 2.75, 0.0).paint("iron")
    m.box(0.4, 0.1, 0.1).at(-0.05, 2.7, 0.0).paint("iron")
    m.box(0.1, 0.24, 0.1).at(-0.2, 2.72, 0.0).paint("iron")


@ember("smoke-stall")
def smoke_stall(m, v):
    """Maud's counter, with a line of fish hung in the giant's breath."""
    m.box(3.0, 0.85, 0.8).at(0, 0, 0.45).paint("plank")
    m.box(3.2, 0.12, 1.0).at(0, 0.85, 0.45).paint("woodPale")
    for x in (-0.95, -0.2, 0.5):
        m.box(0.6, 0.08, 0.5).at(x, 0.97, 0.5).paint("crate")
        m.box(0.44, 0.08, 0.14).at(x, 1.04, 0.42).turn(8).paint("fishSilver")
        m.box(0.44, 0.08, 0.14).at(x, 1.04, 0.6).turn(-6).paint("emberMid")
    # The rack behind, over a tray of coals.
    for x in (-1.5, 1.5):
        m.box(0.14, 2.7, 0.14).at(x, 0, -0.75).paint("post")
        m.box(0.12, 2.5, 0.12).at(x, 0, 0.85).paint("post")
    for y in (1.62, 2.3):
        m.box(3.0, 0.07, 0.07).at(0, y, -0.72).paint("iron")
        for i in range(6):
            x = -1.2 + i * 0.48
            colour = ("emberMid", "bronze", "kilnBrick")[(i + int(y)) % 3]
            m.box(0.13, 0.36, 0.2).at(x, y - 0.52, -0.72).paint(colour)
            m.pyramid(0.15, 0.2, 0.26).at(x, y - 0.2, -0.72).paint(colour)
    m.box(2.6, 0.4, 0.6).at(0, 0, -0.75).paint("iron")
    m.box(2.4, 0.08, 0.44).at(0, 0.38, -0.75).paint("coralOrange").use("flame")
    # An awning striped like bacon.
    for i in range(6):
        x = -1.4 + i * 0.56
        m.loft([[(x - 0.28, 2.86, -1.0), (x + 0.28, 2.86, -1.0), (x + 0.28, 2.8, -1.0), (x - 0.28, 2.8, -1.0)],
                [(x - 0.28, 2.42, 1.05), (x + 0.28, 2.42, 1.05), (x + 0.28, 2.28, 1.05), (x - 0.28, 2.28, 1.05)]]).paint("canvasRed" if i % 2 else "wallPink")


@ember("ember-lamp")
def ember_lamp(m, v):
    """A cage on a bent iron post with one of the giant's coals in it."""
    m.lathe([(0.3, 0), (0.22, 0.16)], 6).paint("rockDark")
    m.box(0.12, 1.75, 0.12).at(0, 0.1, 0).paint("iron")
    m.box(0.12, 0.12, 0.5).at(0, 1.8, 0.2).paint("iron")
    m.ball(0.17, 1).at(0, 1.33, 0.4).paint("coralOrange").use("flame")
    m.box(0.12, 0.12, 0.12).at(0, 1.44, 0.4).paint("coralYellow").use("flame")
    for x, z in ((-0.17, 0.23), (0.17, 0.23), (-0.17, 0.57), (0.17, 0.57)):
        m.box(0.05, 0.44, 0.05).at(x, 1.28, z).paint("iron")
    m.box(0.44, 0.06, 0.44).at(0, 1.26, 0.4).paint("iron")
    m.pyramid(0.5, 0.2, 0.5).at(0, 1.7, 0.4).paint("iron")
    m.light(0, 1.6, 0.45)


@ember("quench-trough")
def quench_trough(m, v):
    """Sea water, carried up by hand, for putting hot things in."""
    m.box(2.0, 0.6, 0.9).paint("plankDark")
    m.box(1.76, 0.05, 0.66).at(0, 0.58, 0).paint("poolTurquoise")
    for x in (-0.8, 0.8):
        m.box(0.12, 0.66, 0.96).at(x, 0, 0).paint("iron")
    m.box(0.1, 0.9, 0.1).at(0.4, 0.4, 0.1).tilt(z=24).paint("coralOrange").use("flame")


@ember("coal-heap", 2)
def coal_heap(m, v):
    for i in range(7 if v else 9):
        a, r = i * 2.4, 0.16 * i ** 0.75
        m.rock(m.between(0.3, 0.46), 0.25).at(r * 1.7 * math.cos(a), 0.34 - r * 0.42 if r < 0.7 else 0, r * 1.4 * math.sin(a)).paint(
            "eye" if i % 3 else "belowRock"
        )
    m.rock(0.2, 0.2).at(0.2, 0.5, 0.42).paint("coralOrange").use("flame")
    if v:
        m.box(0.07, 1.2, 0.07).at(-0.5, 0.1, 0.2).tilt(z=16).paint("trunk")
        m.box(0.34, 0.4, 0.06).at(-0.5, 0, 0.2).tilt(z=16).paint("iron")


@ember("ingot-stack")
def ingot_stack(m, v):
    for y, row in enumerate(((-0.34, 0, 0.34), (-0.17, 0.17), (0,))):
        for x in row:
            m.loft([[(x - 0.16, y * 0.19, -0.42), (x + 0.16, y * 0.19, -0.42), (x + 0.16, y * 0.19, 0.42), (x - 0.16, y * 0.19, 0.42)],
                    [(x - 0.11, y * 0.19 + 0.18, -0.37), (x + 0.11, y * 0.19 + 0.18, -0.37), (x + 0.11, y * 0.19 + 0.18, 0.37), (x - 0.11, y * 0.19 + 0.18, 0.37)]]).paint(
                "coralOrange" if y == 2 else ("rockLight" if (x > 0) else "rock")
            ).use("flame" if y == 2 else "solid")


@ember("ladle-crane")
def ladle_crane(m, v):
    """A crane that swings a ladle out over the throat."""
    m.cylinder(0.5, 0.3, 8).paint("rockDark")
    m.box(0.26, 3.0, 0.26).at(0, 0.2, 0).paint("post")
    m.box(0.2, 0.2, 3.6).at(0, 3.0, -1.3).paint("post")
    m.box(0.14, 1.5, 0.14).at(0, 2.0, -0.1).tilt(x=-45).paint("plankDark")
    m.box(0.5, 0.5, 0.5).at(0, 2.9, 0.6).paint("rockDark")
    for i in range(3):
        m.box(0.08, 0.24, 0.08).at(0, 2.2 + i * 0.28, -2.7).paint("iron")
    m.box(0.8, 0.08, 0.1).at(0, 2.16, -2.7).paint("iron")
    m.lathe([(0.3, 1.45), (0.44, 1.7), (0.46, 2.1)], 9).at(0, 0, -2.7).paint("clothGrey")
    m.lathe([(0.38, 2.08), (0.38, 2.13)], 9).at(0, 0, -2.7).paint("coralYellow").use("flame")
    # The wheel that lets it down.
    m.lathe([(0.34, 0), (0.34, 0.1)], 9).tilt(z=90).at(0.24, 1.3, 0).paint("brass")
    m.box(0.3, 0.07, 0.07).at(0.4, 1.5, 0).paint("trunk")


# --- On the jaw, the shore and the face ----------------------------------------------


@ember("tooth-ladder")
def tooth_ladder(m, v):
    """Dilly's ladder against a front tooth, and a pail of powder."""
    with m.group() as ladder:
        for x in (-0.3, 0.3):
            m.box(0.09, 2.3, 0.09).at(x, 0, 0).paint("plank")
        for i in range(6):
            m.box(0.6, 0.07, 0.08).at(0, 0.25 + i * 0.36, 0).paint("woodPale")
    ladder.at(0, 0, 0.4).tilt(x=-20)
    m.cylinder(0.2, 0.34, 7, top=0.25).at(0.75, 0, 0.3).paint("canvasBlue")
    m.cylinder(0.22, 0.05, 7).at(0.75, 0.3, 0.3).paint("paintWhite")


@ember("brush-rack")
def brush_rack(m, v):
    """The town's toothbrush, three metres long, on its trestle."""
    for x in (-1.0, 0.9):
        for z in (-0.3, 0.3):
            m.box(0.1, 0.9, 0.1).at(x, 0, z).tilt(x=-20 if z > 0 else 20).paint("post")
        m.box(0.12, 0.1, 0.5).at(x, 0.72, 0).paint("post")
    m.box(3.2, 0.16, 0.24).at(-0.1, 0.82, 0).paint("canvasBlue")
    m.box(0.95, 0.2, 0.36).at(1.4, 0.8, 0).paint("paintBlue")
    for i in range(5):
        m.box(0.14, 0.36, 0.32).at(1.02 + i * 0.19, 1.0, 0).paint("paintWhite" if i % 2 else "ivoryLight")


@ember("washing-pole")
def washing_pole(m, v):
    """Washing, dry before it is hung."""
    for x in (-1.6, 1.6):
        m.box(0.12, 2.1, 0.12).at(x, 0, 0).paint("post")
        m.box(0.3, 0.1, 0.3).at(x, 0, 0).paint("rockDark")
    m.box(3.2, 0.05, 0.05).at(0, 1.96, 0).paint("rope")
    for x, w, h, colour in ((-1.15, 0.5, 0.8, "wallYellow"), (-0.5, 0.6, 0.6, "canvasBlue"), (0.2, 0.42, 0.95, "paintWhite"), (0.75, 0.34, 0.5, "canvasRed"), (1.2, 0.34, 0.5, "canvasRed")):
        m.box(w, h, 0.06).at(x, 1.97 - h, 0).tilt(x=4).paint(colour).use("leaves")


@ember("chin-bristle", 3)
def chin_bristle(m, v):
    """Stubble: black spikes as tall as a person, leaning as he last turned over."""
    for x, z, high, lean in (
        ((0, 0, 2.3, 8), (0.55, 0.3, 1.5, 14), (-0.5, 0.35, 1.1, -6)),
        ((0, 0, 1.8, -8), (-0.55, -0.2, 2.5, 5), (0.5, 0.4, 0.9, 16)),
        ((0, 0, 1.5, 10), (0.6, -0.2, 1.9, 4), (-0.4, 0.4, 1.2, -12), (0.1, 0.6, 0.7, 6)),
    )[v]:
        m.lathe([(0.17, 0), (0.13, high * 0.5), (0.02, high)], 5).tilt(x=-lean * 0.5, z=lean).at(x, -0.05, z).paint(
            SKIN_DARK if high > 1.4 else "eye"
        )
        m.lathe([(0.3, 0), (0.18, 0.12)], 6).at(x, 0, z).paint(SKIN_SIDE)


@ember("slag-stones", 3)
def slag_stones(m, v):
    for i, (x, z, size) in enumerate(
        (((0, 0, 0.7), (0.7, 0.4, 0.42)), ((0, 0, 0.5), (-0.6, 0.3, 0.6), (0.4, 0.6, 0.3)), ((0, 0, 0.85), (-0.7, 0.5, 0.36)))[v]
    ):
        m.rock(size, 0.28).at(x, 0, z).turn(m.between(0, 180)).paint(("belowRock", "clothGrey", "bogWood")[(i + v) % 3])
    if v == 0:
        m.box(0.5, 0.08, 0.1).at(0.1, 0.34, 0.5).turn(20).tilt(x=30).paint("coralOrange").use("flame")


@ember("cinders", 3)
def cinders(m, v):
    """Small stuff underfoot."""
    for i in range(4 + v):
        a = i * 2.2 + v
        r = 0.16 + i * 0.09
        m.rock(m.between(0.09, 0.17), 0.3).at(r * math.cos(a), 0, r * math.sin(a)).paint(
            m.pick(("belowRock", "rockDark", "eye", "clothGrey"))
        )
    if v == 1:
        m.rock(0.09, 0.2).at(0, 0, 0).paint("coralOrange").use("flame")


@ember("ash-bloom", 3)
def ash_bloom(m, v):
    """Flowers that grow in warm ash, and shine a little after dark."""
    for i in range((4, 5, 3)[v]):
        a = i * 2.4 + v
        r = 0.12 + 0.13 * i
        x, z, high = r * math.cos(a), r * math.sin(a), m.between(0.28, 0.55)
        m.box(0.06, high, 0.06).at(x, 0, z).paint("fenMoss").use("leaves")
        m.lathe([(0.03, 0), (0.17, 0.11), (0.07, 0.2)], 6).at(x, high - 0.04, z).paint(
            ("coralYellow", "coralOrange", "blossomLight")[(i + v) % 3]
        ).use("glow")
    m.ball(0.26, 1).scale(1.5, 0.45, 1.4).at(0, -0.02, 0).paint("fenMoss").use("leaves")


@ember("steam-vent", 2)
def steam_vent(m, v):
    """A pore. The page lets the steam out of it."""
    m.lathe([(0.62, 0), (0.46, 0.2), (0.3, 0.2), (0.24, 0.05)], 8).paint(SKIN_SIDE if v else SKIN_DARK)
    m.lathe([(0.26, 0.04), (0.26, 0.1)], 8).paint("eye")
    for a in (0.4, 2.2, 4.3):
        m.rock(0.16, 0.2).at(0.62 * math.cos(a), 0, 0.62 * math.sin(a)).paint("coralYellow" if v else "wallYellow")


@ember("slag-hut", 2)
def slag_hut(m, v):
    """A low house of slag blocks with a roof of iron sheets, its door at +z."""
    wall = ("clothGrey", "rockDark")[v]
    m.box(3.8, 0.16, 3.2).paint("belowRock")
    m.box(3.5, 2.0, 2.8).at(0, 0.1, 0).paint(wall)
    for x in (-1.72, 1.72):
        for y in (0.1, 0.7, 1.3):
            m.box(0.36, 0.42, 0.4).at(x, y, 1.34).paint("iron" if y != 0.7 else "rock")
    m.box(1.0, 1.62, 0.1).at(-0.6, 0.16, 1.42).paint("trunk")
    m.box(0.8, 1.5, 0.12).at(-0.6, 0.16, 1.44).paint(("coralOrange", "bronze")[v])
    m.box(0.8, 0.66, 0.08).at(0.8, 0.9, 1.42).paint("window").use("window")
    m.box(0.96, 0.1, 0.22).at(0.8, 0.78, 1.5).paint("post")
    m.box(0.07, 0.66, 0.08).at(0.8, 0.9, 1.46).paint("post")
    # Iron sheets, lapped, one of them newer than the rest.
    for i in range(4):
        x = -1.5 + i
        colour = ("kilnBrick", "roofDark", "kilnBrick", "rockLight")[(i + v) % 4]
        for side in (-1, 1):
            m.box(1.04, 0.1, 2.0).tilt(x=side * 28).at(x, 2.52, side * 0.86).paint(colour)
    for x in (-1.72, 1.72):
        m.prism(2.9, 0.85, 0.12).turn(90).at(x, 2.05, 0).paint(wall)
    m.box(4.1, 0.14, 0.3).at(0, 2.94, 0).paint("iron")
    m.box(0.5, 1.2, 0.5).at(1.0, 2.6, -0.6).paint("kilnBrick")
    m.box(0.62, 0.12, 0.62).at(1.0, 3.76, -0.6).paint("iron")
    # A coal in a cage by the door.
    m.box(0.22, 0.3, 0.22).at(-1.3, 1.36, 1.58).paint("lantern").use("lamp")
    m.box(0.3, 0.07, 0.3).at(-1.3, 1.66, 1.58).paint("iron")
    m.light(-1.3, 1.5, 1.7)
    if v:
        m.cylinder(0.3, 0.5, 7, top=0.36).at(1.5, 0.1, 1.8).paint("iron")
        m.ball(0.3, 1).at(1.5, 0.5, 1.8).paint("fenMoss").use("leaves")


@ember("eye-socket", 2)
def eye_socket(m, v):
    """
    One of his eyes: a rim of skin, and the eye itself, which burns. The page
    lays the lid over it (`sleeper-lid`) and lifts it when he stirs.
    """
    m.lathe([(1.0, 0.0), (0.96, 0.4), (0.86, 0.62), (0.76, 0.5)], 16).scale(6.0, 1, 4.1).paint(SKIN_SIDE)
    m.lathe([(1.0, 0), (0.93, 0.9), (0.72, 1.45), (0.4, 1.76), (0.0, 1.84)], 14).scale(4.8, 1, 3.15).paint("coralYellow").use("flame")
    # The iris and the slit in it, looking at whoever stands before him.
    side = 0.5 if v == 0 else -0.5
    with m.group() as iris:
        m.lathe([(1.5, 0), (1.4, 0.14)], 12).paint("coralOrange").use("flame")
        m.lathe([(1.12, 0.12), (1.05, 0.18)], 12).paint("paintRed").use("flame")
        m.lathe([(1.0, 0.16), (0.9, 0.24)], 8).scale(0.3, 1, 1.35).paint("eye")
    iris.at(side, 1.06, 1.72).tilt(x=44)


@ember("sleeper-lid")
def sleeper_lid(m, v):
    """The lid of an eye, its hinge at the origin. It comes down towards +z, and its lashes hang over the lower rim."""
    def arch(z, high, half):
        return [(half * math.cos(i / 10 * math.pi), high * math.sin(i / 10 * math.pi), z) for i in range(11)]
    rings = [arch(z, high, half) for z, high, half in (
        (0.0, 0.6, 2.7), (0.9, 1.9, 4.3), (2.2, 2.5, 5.1), (3.6, 2.66, 5.25), (5.2, 2.5, 5.0), (6.5, 1.75, 4.2), (7.1, 0.75, 3.1),
    )]
    m.loft(rings).paint(SKIN)
    m.loft([arch(z, high, half) for z, high, half in ((1.3, 2.22, 4.72), (1.75, 2.44, 4.95), (2.15, 2.56, 5.12))]).paint(SKIN_SIDE)
    for i in range(11):
        t = i / 10 * 2 - 1
        x, z = 4.5 * t, 7.0 - 2.5 * t * t
        long = 2.3 - 0.6 * abs(t)
        m.lathe([(0.26, 0), (0.17, long * 0.5), (0.02, long)], 5).tilt(x=112, z=-t * 38).at(x, 1.15, z - 0.3).paint("eye")


@ember("giant-brow", 2)
def giant_brow(m, v):
    """An eyebrow: a hedge of black heather, higher towards the middle of his face."""
    side = 1 if v == 0 else -1
    for i in range(12):
        t = i / 11
        x = side * (-5.4 + 10.8 * t)
        z = 1.0 - 2.1 * math.sin(min(1.0, t * 1.25) * math.pi * 0.62)
        size = 0.95 + 0.5 * math.sin((0.25 + 0.7 * t) * math.pi)
        m.ball(0.72 * size, 1).roughen(0.12).scale(1.15, 0.95, 0.85).at(x, -0.05, z).turn(i * 40).paint("bogWood" if i % 2 else "eye").use("leaves")
        m.cone(0.3, 1.15 * size, 5).tilt(z=-side * 24, x=-8).at(x, 0.5 * size, z).paint("eye" if i % 2 else "bogWood").use("leaves")
        if i % 4 == 1:
            m.ball(0.14, 1).at(x, 1.05 * size, z + 0.42).paint("coralOrange").use("glow")


@ember("giant-ear", 2)
def giant_ear(m, v):
    """An ear, seen from before him, standing out from the side of his head: the left one, then the right."""
    side = -1 if v == 0 else 1
    def shell(share, z, low=0.0):
        points = ((-1.5, 0.4), (0.4, 0.0), (1.7, 1.0), (2.3, 2.8), (2.6, 4.8), (1.7, 6.3), (0.1, 6.5), (-1.4, 5.4), (-2.0, 3.0))
        return [(side * (x - 0.3) * share, 4.0 + (y - 3.1) * share + low, z) for x, y in points]
    m.loft([shell(0.86, -1.0), shell(1.0, 0.0), shell(0.94, 0.6)]).paint(SKIN)
    m.loft([shell(0.74, 0.5), shell(0.7, 0.7)]).paint(SKIN_SIDE)
    m.loft([shell(0.42, 0.64, -0.3), shell(0.36, 0.8, -0.3)]).paint(SKIN_DARK)
    # Somebody has hung a ring in it, a ship's by the size.
    m.lathe([(0.5, 0), (0.64, 0.12), (0.5, 0.24)], 10).tilt(x=90).at(side * 0.4, 0.62, 0.5).paint("brass")


@ember("giant-fingers", 2)
def giant_fingers(m, v):
    """
    The four fingers of one hand, hooked over the hem of the beach: he has pulled
    it up to his chin like a blanket. The tips point to +z and go into the sea.
    """
    side = -1 if v == 0 else 1
    # From the outside of the hand in: how far along x, how far the tip reaches, how thick.
    for x, reach, thick, turn in ((3.9, 2.2, 0.86, 9), (1.4, 3.2, 1.05, 3), (-1.2, 3.5, 1.1, -2), (-3.8, 2.9, 1.04, -8)):
        def ring_at(z, y, r):
            return [(r * math.cos(k / 8 * math.tau) * 1.06, y + r * math.sin(k / 8 * math.tau) * 0.92, z) for k in range(8)]
        with m.group() as finger:
            m.loft([ring_at(-2.9, 0.35, thick * 0.92), ring_at(-1.7, 0.95, thick), ring_at(-0.4, 1.25, thick * 1.06),
                    ring_at(0.9, 1.0, thick), ring_at(reach - 0.8, 0.25, thick * 0.94), ring_at(reach, -0.3, thick * 0.62)]).paint(SKIN).cut_below(-0.18)
            # The folds over the joint, and a nail that nobody has cut in an age.
            for z, y in ((-0.7, 1.22 + thick * 0.92), (-0.1, 1.22 + thick * 0.94)):
                m.box(thick * 1.1, 0.12, 0.2).at(0, y, z).paint(SKIN_SIDE)
            with m.group() as nail:
                m.box(thick * 1.24, 0.16, 1.3).paint("ivoryShade")
                m.box(thick * 1.06, 0.06, 0.3).at(0, 0.14, 0.42).paint("ivoryWarm")
            nail.at(0, 0.62 + thick * 0.62, reach - 0.75).tilt(x=33)
        finger.at(side * x, 0, 0).turn(side * turn)


@ember("basalt-curl", 3)
def basalt_curl(m, v):
    """A lock of his hair: columns of basalt, swept back."""
    for x, z, high, wide in (
        ((-1.9, 0.9, 2.0, 1.0), (-0.6, 0.2, 3.0, 1.15), (0.9, 0.5, 2.4, 1.05), (2.1, -0.4, 3.3, 1.1), (0.2, -1.5, 4.0, 1.2)),
        ((-2.0, -0.2, 3.0, 1.1), (-0.8, 0.9, 1.8, 0.95), (0.5, 0.1, 3.6, 1.2), (1.8, 0.8, 2.2, 1.0), (1.2, -1.4, 4.3, 1.15)),
        ((-1.6, 0.6, 2.6, 1.05), (-0.2, -0.5, 3.9, 1.2), (1.0, 0.9, 1.7, 0.95), (2.0, 0.0, 2.9, 1.1), (-1.4, -1.3, 3.4, 1.1)),
    )[v]:
        with m.group() as column:
            m.lathe([(wide * 0.62, 0), (wide * 0.6, high)], 6).paint(m.pick(("belowRock", "clothGrey", "iron", "bogWood")))
            m.lathe([(wide * 0.6, high), (wide * 0.52, high + 0.08)], 6).paint("rockDark")
        column.at(x, 0.2, z).tilt(x=-20 - high * 2.4)


@ember("sleep-shrine")
def sleep_shrine(m, v):
    """The shrine between his brows: a stone pillow with a bowl on it, under a nightcap on four posts."""
    for y, w, d, colour in ((0, 4.0, 3.4, "rockDark"), (0.2, 3.4, 2.8, "rock")):
        m.box(w, 0.2, d).at(0, y, 0).paint(colour)
    m.box(2.0, 0.62, 1.3).at(0, 0.4, -0.2).bevel(0.2).paint("ivoryLight")
    for x in (-0.95, 0.95):
        for z in (-0.75, 0.35):
            m.ball(0.13, 1).at(x, 0.5, z).paint("sunGold")
    m.lathe([(0.24, 1.0), (0.5, 1.2), (0.54, 1.34)], 10).at(0, 0, -0.2).paint("bronze")
    m.lathe([(0.44, 1.32), (0.36, 1.42)], 8).at(0, 0, -0.2).paint("coralOrange").use("flame")
    m.lathe([(0.2, 1.4), (0.14, 1.62), (0.0, 1.9)], 6).at(0, 0, -0.2).paint("coralYellow").use("flame")
    for x in (-1.45, 1.45):
        for z in (-1.15, 1.15):
            m.box(0.2, 2.5, 0.2).at(x, 0.4, z).paint("post")
    # The nightcap, its end fallen over to one side with a bell on it.
    m.box(3.5, 0.34, 2.9).at(0, 2.75, 0).bevel(0.1).paint("ivoryLight")
    square = lambda w, d, y, x=0.0: [(x - w, y, -d), (x + w, y, -d), (x + w, y, d), (x - w, y, d)]
    m.loft([square(1.6, 1.3, 3.05), square(1.15, 0.95, 3.7, 0.15), square(0.75, 0.6, 4.3, 0.45)]).paint("roofBlue")
    m.loft([square(0.75, 0.6, 4.3, 0.45), square(0.42, 0.36, 4.7, 1.0), square(0.24, 0.22, 4.55, 1.6), square(0.14, 0.14, 3.95, 2.05)]).paint("canvasBlue")
    m.ball(0.3, 1).at(2.08, 3.45, 0).paint("sunGold")
    m.light(0, 1.9, 0.6)


@ember("wish-hammers")
def wish_hammers(m, v):
    """A rail of little hammers. Whoever wishes the town a quiet night hangs one."""
    for x in (-1.3, 1.3):
        m.box(0.16, 1.9, 0.16).at(x, 0, 0).paint("post")
    m.box(3.0, 0.14, 0.16).at(0, 1.8, 0).paint("canvasRed")
    m.box(2.7, 0.1, 0.12).at(0, 1.15, 0).paint("post")
    for row, y in enumerate((1.8, 1.15)):
        for i in range(6):
            x = -1.05 + i * 0.42
            m.box(0.05, 0.36, 0.05).at(x, y - 0.36, 0.05).paint("woodPale")
            m.box(0.2, 0.12, 0.12).at(x, y - 0.46, 0.05).paint(("rockLight", "brass", "bronze", "iron")[(i + row) % 4])
