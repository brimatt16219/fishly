"""
What people have built on Coral Steps (task 2.10), and what the god who
slept there left lying about.

The god's things are far too big: a sandal buckle people walk through, a jug
the spring still runs from, a marble, a pillow. The people's things are small
and bright beside them. Homes are cut into the risers, so a home here is only
its front, whose back is against the wall at z = 0.
"""

import math

from coral_steps import GROUP
from kit import model


def built(name, variants=1, sits="ground"):
    return model(name, GROUP, variants=variants, sits=sits)


# --- Getting about ----------------------------------------------------------------


def _flight(m, rise, count):
    """Steps climbing towards -z, their top at z = 0 and `rise` metres up."""
    tread, width = 0.36, 2.4
    each = rise / count
    for i in range(count):
        m.box(width, each * (count - i), tread).at(0, 0, tread * (i + 0.5)).paint(
            "ivory" if i % 2 else "ivoryLight"
        )
    run = tread * count
    # A sloping side wall each side, and a round-topped post at its foot.
    for side in (-1, 1):
        x = side * (width / 2 + 0.17)
        m.loft(
            [
                [(x + dx, 0, -0.1), (x + dx, 0, run + 0.1), (x + dx, 0.42, run + 0.1), (x + dx, rise + 0.4, -0.1)]
                for dx in (-0.17, 0.17)
            ]
        ).paint("ivoryDark")
        m.box(0.48, 0.85, 0.48).at(x, 0, run + 0.2).paint("ivory")
        m.ball(0.22).at(x, 0.8, run + 0.2).paint("coralPink" if side < 0 else "coralOrange")


@built("stair-flight-low")
def stair_flight_low(m, v):
    """From the beach to the first step: 1.7 m."""
    _flight(m, 1.7, 9)


@built("stair-flight")
def stair_flight(m, v):
    """From one step to the next: 2.6 m."""
    _flight(m, 2.6, 13)


@built("pool-bridge")
def pool_bridge(m, v):
    """
    A little humped bridge along x over the channel between two pools, 3.4 m
    long and 1.45 m wide, its middle 0.62 m up.
    """
    for i in range(7):
        x = -1.5 + i * 0.5
        y = 0.62 - 0.052 * (i - 3) ** 2
        m.box(0.48, 0.16, 1.45).at(x, y - 0.16, 0).paint("clothTeal" if i % 2 else "bronze")
    for z in (-0.72, 0.72):
        for i in range(5):
            x = -1.5 + i * 0.75
            m.box(0.09, 0.5, 0.09).at(x, 0.62 - 0.052 * ((x / 0.5)) ** 2 - 0.1, z).paint("coralRed")
        for x, tilt in ((-0.76, 13), (0.76, -13)):
            m.box(1.6, 0.08, 0.1).tilt(z=tilt).at(x, 0.83, z).paint("coralRed")


# --- Homes in the risers ------------------------------------------------------------


@built("stair-home", 4, sits="wall")
def stair_home(m, v):
    """The front of a home cut into a riser: 3.6 m wide and 2.5 m tall."""
    wall, door, cloth, bloom = (
        ("paintWhite", "paintBlue", "coralOrange", "coralMagenta"),
        ("wallPink", "clothTeal", "coralYellow", "paintWhite"),
        ("wallBlue", "coralRed", "paintWhite", "coralYellow"),
        ("wallYellow", "clothPurple", "coralPink", "blossomLight"),
    )[v]
    flip = -1 if v % 2 else 1
    m.box(3.6, 2.35, 0.3).at(0, 0, 0.05).paint(wall)
    m.box(3.8, 0.2, 0.44).at(0, 2.35, 0.1).paint("ivoryLight")
    m.box(3.7, 0.24, 0.42).at(0, 0, 0.08).paint("ivoryShade")
    # An arched door with a step, a round window over it and a lamp beside it.
    dx = -0.85 * flip
    m.box(1.15, 1.6, 0.12).at(dx, 0.1, 0.2).paint("ivoryLight")
    m.cylinder(0.575, 0.12, 10).tilt(x=90).at(dx, 1.68, 0.14).paint("ivoryLight")
    m.box(0.86, 1.55, 0.12).at(dx, 0.1, 0.24).paint(door)
    m.cylinder(0.43, 0.12, 10).tilt(x=90).at(dx, 1.65, 0.18).paint(door)
    m.box(0.3, 0.2, 0.06).at(dx, 1.62, 0.3).paint("window").use("window")
    m.ball(0.05).at(dx + 0.28 * flip, 0.85, 0.36).paint("brass")
    m.box(1.3, 0.14, 0.7).at(dx, 0, 0.5).paint("ivory")
    m.box(0.08, 0.08, 0.34).at(dx + 0.78 * flip, 1.72, 0.32).paint("iron")
    m.box(0.2, 0.28, 0.2).at(dx + 0.78 * flip, 1.42, 0.46).paint("lantern").use("lamp")
    m.light(dx + 0.78 * flip, 1.55, 0.5)
    # A window with shutters and a box of flowers, under a striped awning.
    wx = 0.85 * flip
    m.box(0.84, 0.8, 0.1).at(wx, 0.95, 0.17).paint("ivoryLight")
    m.box(0.66, 0.62, 0.1).at(wx, 1.04, 0.2).paint("window").use("window")
    m.box(0.05, 0.62, 0.06).at(wx, 1.04, 0.24).paint("ivoryLight")
    for side in (-1, 1):
        m.box(0.3, 0.78, 0.07).at(wx + side * 0.58, 0.96, 0.2).paint(door)
    m.box(1.0, 0.2, 0.28).at(wx, 0.7, 0.32).paint("crateDark")
    for i in range(4):
        m.ball(0.13).at(wx - 0.36 + i * 0.24, 0.82, 0.34).paint(("leavesLight", bloom)[i % 2]).use("leaves")
    with m.group() as awning:
        for i in range(5):
            m.box(0.3, 0.05, 0.85).at(-0.6 + i * 0.3, 0, 0.42).paint(cloth if i % 2 == 0 else "ivoryLight")
    awning.tilt(x=24).at(wx, 2.12, 0.18)


@built("stair-window", 3, sits="wall")
def stair_window(m, v):
    """A lone window in a riser, with something growing out of it. Its sill is 1 m up."""
    door, bloom = (("paintBlue", "coralMagenta"), ("coralOrange", "paintWhite"), ("clothTeal", "coralYellow"))[v]
    m.box(1.0, 1.0, 0.16).at(0, 0.9, 0.02).paint("ivoryLight")
    m.box(0.74, 0.74, 0.12).at(0, 1.03, 0.08).paint("window").use("window")
    m.box(0.05, 0.74, 0.06).at(0, 1.03, 0.14).paint("ivoryLight")
    m.box(0.74, 0.05, 0.06).at(0, 1.38, 0.14).paint("ivoryLight")
    for side in (-1, 1):
        m.box(0.38, 0.86, 0.07).at(side * 0.7, 0.97, 0.1).paint(door)
    m.box(1.1, 0.2, 0.3).at(0, 0.72, 0.2).paint("crateDark")
    for i in range(5):
        x = -0.42 + i * 0.21
        m.ball(0.14).at(x, 0.84, 0.24).paint(("leavesLight", bloom)[i % 2]).use("leaves")
        if i % 2 == 0:
            m.box(0.1, 0.3 + 0.05 * i, 0.08).at(x, 0.42, 0.34).paint("leaves").use("leaves")


@built("stair-pipe")
def stair_pipe(m, v):
    """A chimney pot standing on the step above a home, breathing nothing, with a hat."""
    m.cylinder(0.24, 0.5, 8, top=0.18).paint("coralOrange")
    m.cylinder(0.26, 0.1, 8).at(0, 0.46, 0).paint("roof")
    for x in (-0.13, 0.13):
        m.box(0.05, 0.18, 0.05).at(x, 0.54, 0).paint("iron")
    m.cone(0.3, 0.2, 8).at(0, 0.7, 0).paint("bronze")


# --- Trade and work ---------------------------------------------------------------------


@built("step-stall", 3)
def step_stall(m, v):
    """A market stall under a striped cloth: fish, rods, and coral and shells."""
    stripe = ("paintBlue", "coralRed", "clothTeal")[v]
    for x in (-1.35, 1.35):
        m.box(0.12, 2.15, 0.12).at(x, 0, 0.55).paint("woodPale")
        m.box(0.12, 2.55, 0.12).at(x, 0, -0.65).paint("woodPale")
    m.box(2.7, 0.75, 0.75).at(0, 0, 0.3).paint("crate")
    m.box(2.9, 0.1, 0.95).at(0, 0.75, 0.3).paint("ivoryLight")
    for i in range(5):
        m.box(0.28, 0.46, 0.05).at(-1.12 + i * 0.56, 0.22, 0.69).paint(stripe if i % 2 == 0 else "ivoryLight")
    with m.group() as cloth:
        for i in range(7):
            m.box(0.45, 0.07, 1.75).at(-1.35 + i * 0.45, 0, 0).paint(stripe if i % 2 == 0 else "ivoryLight")
            m.box(0.45, 0.2, 0.06).at(-1.35 + i * 0.45, -0.17, 0.88).paint("ivoryLight" if i % 2 == 0 else stripe)
    cloth.tilt(x=17).at(0, 2.42, 0.0)
    if v == 0:
        for i, colour in enumerate(("poolTurquoise", "coralYellow", "fishSilver", "coralPink", "fishBlue")):
            m.ball(0.13).scale(0.9, 0.6, 2.0).at(-0.95 + i * 0.42, 0.84, 0.32).paint(colour)
        m.cylinder(0.2, 0.05, 8).at(1.08, 1.06, 0.3).paint("brass")
        m.box(0.06, 0.22, 0.06).at(1.08, 0.85, 0.3).paint("iron")
    elif v == 1:
        for i, colour in enumerate(("coralRed", "bronze", "sunGold", "coralLavender")):
            m.cylinder(0.035, 2.0, 5, top=0.015).tilt(z=78).at(0.95, 0.9 + (i % 2) * 0.02, 0.05 + i * 0.16).paint(colour)
            m.cylinder(0.05, 0.4, 5).tilt(z=78).at(0.95, 0.89, 0.05 + i * 0.16).paint("barrel")
        for i in range(4):
            m.cylinder(0.04, 1.9, 5, top=0.02).tilt(x=-7).at(-1.0 + i * 0.3, 0, -0.45).paint(("bronze", "coralOrange", "woodPale", "paintBlue")[i])
    else:
        for i, colour in enumerate(("coralPink", "coralLavender", "poolMint", "coralYellow")):
            x = -0.95 + i * 0.6
            m.cylinder(0.16, 0.14, 7, top=0.2).at(x, 0.85, 0.3).paint("coralOrange")
            for k in range(3):
                m.cylinder(0.05, 0.28, 5, top=0.035).tilt(z=(k - 1) * 28).at(x + (k - 1) * 0.05, 0.98, 0.3).paint(colour)


@built("nursery-rack", 2)
def nursery_rack(m, v):
    """The coral gardener's work: cuttings growing on a table of rods."""
    for x in (-0.95, 0.95):
        for z in (-0.4, 0.4):
            m.box(0.08, 0.72, 0.08).at(x, 0, z).paint("bronze")
    for z in (-0.4, 0, 0.4):
        m.box(2.1, 0.07, 0.07).at(0, 0.7, z).paint("bronzeDark")
    for x in (-0.95, 0, 0.95):
        m.box(0.07, 0.07, 0.9).at(x, 0.7, 0).paint("bronzeDark")
    colours = (("coralPink", "coralOrange", "coralLavender"), ("coralYellow", "poolMint", "coralMagenta"))[v]
    for i in range(4):
        for k, z in enumerate((-0.4, 0, 0.4)):
            x = -0.78 + i * 0.52
            colour = colours[(i + k) % 3]
            m.box(0.15, 0.05, 0.15).at(x, 0.77, z).paint("ivory")
            if (i + k) % 2:
                m.ball(0.12).scale(1, 0.8, 1).at(x, 0.8, z).paint(colour)
            else:
                m.cylinder(0.045, m.between(0.2, 0.34), 5, top=0.03).tilt(z=14).at(x, 0.8, z).paint(colour)
                m.cylinder(0.045, m.between(0.14, 0.24), 5, top=0.03).tilt(z=-24).at(x, 0.8, z).paint(colour)


@built("easel")
def easel(m, v):
    """A painter's easel with the sea half finished on it, facing +z."""
    for x in (-0.36, 0.36):
        m.box(0.06, 1.75, 0.06).tilt(z=6 if x > 0 else -6).at(x, 0, 0.1).paint("woodPale")
    m.box(0.06, 1.7, 0.06).tilt(x=20).at(0, 0, -0.5).paint("woodPale")
    m.box(1.0, 0.07, 0.16).at(0, 0.72, 0.16).paint("crate")
    m.box(1.1, 0.8, 0.05).at(0, 0.79, 0.16).paint("ivoryLight")
    m.box(1.0, 0.26, 0.03).at(0, 0.84, 0.2).paint("poolDeep")
    m.box(1.0, 0.14, 0.03).at(0, 1.1, 0.2).paint("poolTurquoise")
    m.box(1.0, 0.28, 0.03).at(0, 1.24, 0.2).paint("blossom")
    m.box(0.18, 0.18, 0.03).at(0.24, 1.26, 0.22).paint("sunGold")
    m.box(0.3, 0.2, 0.03).at(-0.28, 1.02, 0.22).paint("ivoryDark")
    m.box(0.3, 0.42, 0.3).at(0.85, 0, 0.15).paint("crateDark")
    for i, colour in enumerate(("coralRed", "sunGold", "paintBlue")):
        m.cylinder(0.05, 0.1, 5).at(0.77 + i * 0.09, 0.42, 0.12 + (i % 2) * 0.09).paint(colour)


@built("rope-lift")
def rope_lift(m, v):
    """A crane that swings baskets of fish up a step, its arm over +z."""
    m.box(1.3, 0.2, 1.3).paint("plankDark")
    m.box(0.24, 2.9, 0.24).at(0, 0.2, 0).paint("woodPale")
    with m.group() as arm:
        m.box(0.18, 0.18, 2.9).at(0, 0, 0.85).paint("woodPale")
    arm.tilt(x=-14).at(0, 2.7, 0)
    m.box(0.12, 1.4, 0.12).tilt(x=48).at(0, 1.75, 0.1).paint("crate")
    m.cylinder(0.18, 0.1, 8).tilt(z=90).at(0.05, 3.2, 2.1).paint("bronze")
    m.box(0.04, 2.0, 0.04).at(0, 1.25, 2.12).paint("rope")
    m.cylinder(0.32, 0.4, 8, top=0.4).at(0, 0.75, 2.12).paint("crate")
    for x, colour in ((-0.13, "coralPink"), (0.12, "poolTurquoise")):
        m.ball(0.14).scale(1, 0.8, 1.5).at(x, 1.02, 2.12).paint(colour)
    m.cylinder(0.22, 0.5, 8).tilt(z=90).at(0.25, 1.0, -0.2).paint("rope")


@built("amphora", 3)
def amphora(m, v):
    """Clay jars: one alone, a pair, and one lying broken with a crab's worth of shade in it."""
    def jar(colour, band):
        m.lathe([(0.14, 0), (0.34, 0.35), (0.36, 0.6), (0.16, 0.92), (0.14, 1.05), (0.22, 1.12)], 8).paint(colour)
        m.cylinder(0.365, 0.12, 8).at(0, 0.5, 0).paint(band)
        m.cylinder(0.14, 0.02, 8).at(0, 1.12, 0).paint("coralDark")
        for x in (-0.27, 0.27):
            m.box(0.06, 0.34, 0.09).tilt(z=16 if x > 0 else -16).at(x, 0.72, 0).paint(band)

    if v < 2:
        jar("coralOrange", "ivoryLight")
    if v == 1:
        with m.group() as second:
            jar("paintBlue", "sunGold")
        second.scale(0.78).at(0.72, 0, 0.22)
    if v == 2:
        with m.group() as fallen:
            jar("coralRed", "ivoryLight")
        fallen.tilt(z=84).at(0.5, 0.33, 0)
        m.box(0.24, 0.05, 0.2).at(-0.75, 0, 0.35).turn(30).paint("coralRed")
        m.box(0.16, 0.05, 0.16).at(-0.5, 0, -0.35).turn(70).paint("ivoryLight")


@built("parasol-table", 2)
def parasol_table(m, v):
    """A small table under a parasol, with two stools."""
    a, b = (("coralYellow", "ivoryLight"), ("coralPink", "ivoryLight"))[v]
    m.cylinder(0.55, 0.07, 10).at(0, 0.7, 0).paint("ivoryLight")
    m.cylinder(0.07, 2.4, 6).paint("woodPale")
    for i in range(8):
        a0, a1 = i / 8 * math.tau, (i + 1) / 8 * math.tau
        rim = lambda t, y: (math.cos(t) * 1.45, y, math.sin(t) * 1.45)
        m.loft([[rim(a0, 1.95), rim(a1, 1.95), rim(a1, 2.02)], [(0, 2.5, 0), (0.01, 2.5, 0.01), (0, 2.56, 0)]]).paint(a if i % 2 else b)
    for x in (-0.95, 0.95):
        m.cylinder(0.24, 0.42, 7, top=0.27).at(x, 0, 0.2).paint("clothTeal")
    m.cylinder(0.07, 0.14, 6).at(0.24, 0.77, 0.1).paint("coralRed")
    m.cylinder(0.12, 0.04, 7).at(-0.2, 0.77, -0.1).paint("poolTurquoise")


@built("lamp-string", 1)
def lamp_string(m, v):
    """A string of paper lamps between two poles, 5 m apart along x."""
    for x in (-2.5, 2.5):
        m.cylinder(0.07, 2.9, 6, top=0.05).at(x, 0, 0).paint("woodPale")
        m.ball(0.1).at(x, 2.85, 0).paint("coralRed")
    points = [(-2.5 + i * 0.5, 2.8 - 0.55 * (1 - ((i - 5) / 5) ** 2)) for i in range(11)]
    for (x0, y0), (x1, y1) in zip(points, points[1:]):
        m.box(0.53, 0.03, 0.03).tilt(z=math.degrees(math.atan2(y1 - y0, x1 - x0))).at((x0 + x1) / 2, (y0 + y1) / 2, 0).paint("rope")
    for i, colour in ((2, "coralPink"), (5, "lantern"), (8, "poolMint")):
        x, y = points[i]
        m.box(0.1, 0.05, 0.1).at(x, y - 0.06, 0).paint("iron")
        m.ball(0.17).at(x, y - 0.4, 0).paint("lantern").use("lamp")
        m.box(0.2, 0.05, 0.2).at(x, y - 0.44, 0).paint(colour)
    m.light(0, points[5][1] - 0.25, 0)


@built("stone-lantern", 2)
def stone_lantern(m, v):
    """A stone lantern that people light; coral has started on one of them."""
    m.cylinder(0.36, 0.18, 8, top=0.3).paint("ivoryDark")
    m.cylinder(0.14, 0.72, 7).at(0, 0.18, 0).paint("ivory")
    m.cylinder(0.24, 0.12, 8, top=0.34).at(0, 0.88, 0).paint("ivoryLight")
    m.box(0.34, 0.34, 0.34).at(0, 1.0, 0).paint("lantern").use("lamp")
    for x in (-0.18, 0.18):
        for z in (-0.18, 0.18):
            m.box(0.08, 0.34, 0.08).at(x, 1.0, z).paint("ivory")
    m.cylinder(0.44, 0.1, 8, top=0.4).at(0, 1.34, 0).paint("ivoryLight")
    m.cone(0.34, 0.26, 8).at(0, 1.44, 0).paint("bronze")
    m.light(0, 1.2, 0)
    if v:
        for a, y, r in ((0.4, 0.05, 0.16), (1.3, 0.1, 0.12), (0.8, 0.3, 0.11), (2.4, 0.0, 0.14)):
            m.ball(r).at(math.cos(a) * 0.3, y, math.sin(a) * 0.3).paint("coralPink" if r > 0.12 else "coralMagenta")


@built("reef-marker", sits="water")
def reef_marker(m, v):
    """A bell on a float: past here there is no floor."""
    m.cylinder(0.75, 0.55, 8, top=0.62).at(0, -0.25, 0).paint("coralRed")
    m.cylinder(0.76, 0.14, 8).at(0, 0.0, 0).paint("ivoryLight")
    for i in range(3):
        a = i / 3 * math.tau
        m.box(0.09, 1.55, 0.09).tilt(x=-14).turn(math.degrees(a)).at(math.sin(a) * 0.5, 0.25, math.cos(a) * 0.5).paint("iron")
    m.lathe([(0.26, 0), (0.22, 0.1), (0.14, 0.3), (0.05, 0.36)], 8).at(0, 0.95, 0).paint("brass")
    m.box(0.3, 0.32, 0.3).at(0, 1.68, 0).paint("lantern").use("lamp")
    m.cone(0.3, 0.2, 6).at(0, 2.0, 0).paint("coralRed")
    m.light(0, 1.85, 0)


# --- What the god left ---------------------------------------------------------------------


@built("god-buckle")
def god_buckle(m, v):
    """
    A buckle off a sandal strap, bronze gone green, standing in the sand. The
    opening is 3 m wide and 3.4 m tall: people walk through it.
    """
    for x in (-1.85, 1.85):
        m.box(0.7, 3.5, 0.6).at(x, -0.1, 0).paint("bronze")
        m.box(0.76, 0.36, 0.66).at(x, 0.5, 0).paint("bronzeDark")
        m.box(0.76, 0.24, 0.66).at(x, 2.5, 0).paint("sunGold")
        m.box(0.5, 0.7, 0.62).tilt(z=45 if x < 0 else -45).at(x * 0.92, 3.25, 0).paint("bronze")
    m.box(3.3, 0.66, 0.6).at(0, 3.45, 0).paint("bronze")
    m.box(1.0, 0.72, 0.7).at(0, 3.42, 0).paint("sunGold")
    m.ball(0.26).scale(1, 1, 0.6).at(0, 3.52, 0.35).paint("coralRed")
    # Its pin, swung up out of the way long ago.
    m.box(0.26, 1.9, 0.26).tilt(z=62).at(-1.6, 3.9, 0).paint("bronzeDark")
    for x, y, r, colour in ((-2.15, 0, 0.42, "coralPink"), (-1.6, 0, 0.3, "coralOrange"), (2.2, 0, 0.36, "coralLavender"),
                            (2.1, 1.0, 0.24, "coralPink"), (1.7, 0, 0.28, "coralMagenta"), (-2.15, 1.5, 0.22, "coralYellow")):
        m.ball(r).scale(1, 0.75, 1).at(x, y - r * 0.2, 0.3).paint(colour)
    for x in (-1.2, -0.7, 0.6, 1.1):
        m.box(0.14, m.between(0.35, 0.8), 0.1).at(x, 2.9, 0.3).paint("leaves").use("leaves")


@built("god-jug")
def god_jug(m, v):
    """
    A jug as big as a house, on its side. The spring that fills every pool
    runs out of its mouth, which points to +z at 0.9 m up.
    """
    with m.group() as jug:
        m.lathe([(0.7, 0), (1.5, 0.7), (1.75, 1.6), (1.45, 2.6), (0.8, 3.2), (0.72, 3.8), (1.05, 4.15)], 10).paint("ivoryLight")
        m.lathe([(1.74, 0), (1.76, 0.5)], 10).at(0, 1.3, 0).paint("paintBlue")
        m.lathe([(1.58, 0), (1.42, 0.26)], 10).at(0, 2.32, 0).paint("sunGold")
        m.cylinder(0.86, 0.04, 10).at(0, 4.14, 0).paint("poolTurquoise")
        for y, z, long, tilt in ((2.2, 1.75, 1.3, -18), (3.35, 1.25, 1.0, 48)):
            m.box(0.36, long, 0.3).tilt(x=tilt).at(0, y, -z).paint("ivoryLight")
    jug.tilt(x=80).at(0, 1.55, -3.4)
    for x, z, r, colour in ((-1.5, -2.2, 0.5, "coralPink"), (1.5, -1.8, 0.45, "coralOrange"), (-1.0, -0.6, 0.32, "coralLavender"), (1.0, -0.4, 0.3, "coralYellow")):
        m.ball(r).scale(1.2, 0.7, 1).at(x, -0.1, z).paint(colour)
    m.rock(0.7).at(-1.7, 0, -3.0).paint("ivoryShade")
    m.rock(0.6).at(1.7, 0, -3.0).paint("ivoryShade")


@built("god-marble")
def god_marble(m, v):
    """A marble the god rolled down the stair and never came for: glass, with a twist of colour."""
    m.cylinder(1.5, 0.12, 12, top=1.4).paint("ivoryDark")
    m.ball(1.55, 2).at(0, 0.04, 0).paint("poolTurquoise")
    for i in range(9):
        t = i / 8
        y = 0.25 + t * 2.7
        r = math.sqrt(max(0.05, 1.55**2 - (y - 1.59) ** 2)) * 0.97
        a = 0.3 + t * 3.0
        m.box(0.55, 0.42, 0.16).turn(math.degrees(a)).at(math.sin(a) * r, y - 0.2, math.cos(a) * r).paint(
            "coralPink" if i % 2 else "coralYellow"
        )


@built("god-pillow")
def god_pillow(m, v):
    """The stone pillow at the top, with the dent of a head still in it, and grass on the seams."""
    m.loft(
        [
            [(-2.9, 0, -1.3), (2.9, 0, -1.3), (2.9, 0, 1.3), (-2.9, 0, 1.3)],
            [(-3.25, 0.5, -1.6), (3.25, 0.5, -1.6), (3.25, 0.5, 1.6), (-3.25, 0.5, 1.6)],
            [(-2.7, 1.05, -1.2), (2.7, 1.05, -1.2), (2.7, 1.05, 1.2), (-2.7, 1.05, 1.2)],
        ]
    ).paint("ivoryLight")
    m.cylinder(1.15, 0.05, 12).scale(1.25, 1, 0.8).at(0, 1.03, 0).paint("ivoryDark")
    m.cylinder(0.75, 0.05, 12).scale(1.25, 1, 0.8).at(0, 1.05, 0).paint("ivoryShade")
    for x in (-3.15, 3.15):
        for z in (-1.5, 1.5):
            m.ball(0.3).at(x, 0.2, z).paint("sunGold")
            m.box(0.16, 0.42, 0.16).at(x * 1.04, 0, z * 1.06).paint("bronze")
    for x in (-2.2, -0.6, 1.0, 2.3):
        m.ball(0.2).scale(1.6, 0.6, 1).at(x, 0, 1.62).paint("leavesLight").use("leaves")


@built("god-baluster", 2)
def god_baluster(m, v):
    """A baluster from the god's banister: one still standing, one fallen."""
    with m.group() as post:
        m.box(1.7, 0.5, 1.7).paint("ivoryDark")
        m.lathe([(0.62, 0.5), (0.85, 0.9), (0.95, 1.6), (0.6, 2.5), (0.42, 3.3), (0.55, 3.8), (0.72, 4.0)], 10).paint("ivoryLight")
        m.cylinder(0.98, 0.2, 10).at(0, 1.45, 0).paint("ivory")
        m.box(1.5, 0.45, 1.5).at(0, 4.0, 0).paint("ivoryDark")
    if v:
        post.tilt(z=90).at(2.2, 0.75, 0)
        for x, z, r, colour in ((-1.6, 0.8, 0.3, "coralPink"), (0.4, 0.95, 0.36, "coralOrange"), (1.5, 0.8, 0.26, "coralYellow")):
            m.ball(r).scale(1.2, 0.7, 1).at(x, -0.05, z).paint(colour)
    else:
        m.ball(0.5).scale(1.4, 0.4, 1.4).at(0, 4.38, 0).paint("leavesLight").use("leaves")
        for i in range(4):
            a = i * 1.6 + 0.4
            m.box(0.16, 0.9 + 0.3 * (i % 2), 0.12).at(math.cos(a) * 0.72, 3.4 - 0.3 * (i % 2), math.sin(a) * 0.72).paint("leaves").use("leaves")


@built("step-relief", 3, sits="wall")
def step_relief(m, v):
    """
    A carving on a riser, 4.4 m wide and 2.1 m tall, its back at z = 0: a
    sleeping face under the moon, a fish leaping for it, and a row of toes.
    """
    m.box(4.4, 2.1, 0.12).at(0, 0.2, 0).paint("ivoryShade")
    for y in (0.14, 2.2):
        m.box(4.6, 0.16, 0.24).at(0, y, 0).paint("ivoryLight")
    for i in range(5):
        with m.group() as wave:
            m.box(0.5, 0.16, 0.1).tilt(z=24).at(-0.2, 0, 0).paint("poolTurquoise")
            m.box(0.4, 0.16, 0.1).tilt(z=-32).at(0.2, 0.0, 0).paint("poolMint")
        wave.at(-1.75 + i * 0.88, 0.4, 0.12)
    if v == 0:
        m.cylinder(0.6, 0.12, 12).tilt(x=90).at(-0.5, 1.35, 0.05).paint("ivoryLight")
        m.box(0.2, 0.3, 0.12).at(-0.5, 1.15, 0.12).paint("ivory")
        for x in (-0.76, -0.24):
            m.box(0.3, 0.07, 0.06).at(x, 1.42, 0.16).paint("coralDark")
        m.box(0.26, 0.07, 0.06).at(-0.5, 0.98, 0.16).paint("coralRed")
        m.cylinder(0.4, 0.1, 10).tilt(x=90).at(1.25, 1.6, 0.04).paint("sunGold")
        m.cylinder(0.32, 0.12, 10).tilt(x=90).at(1.42, 1.68, 0.05).paint("ivoryShade")
    elif v == 1:
        # A fish rising to the moon.
        m.cylinder(0.46, 0.1, 12).tilt(x=90).at(1.2, 1.5, 0.04).paint("sunGold")
        fish = lambda grow_by, z: [
            (x * grow_by, y * grow_by, z)
            for x, y in ((0.85, 0), (0.5, 0.32), (-0.1, 0.38), (-0.6, 0.1), (-1.05, 0.4), (-0.95, 0), (-1.05, -0.4), (-0.6, -0.1), (-0.1, -0.34), (0.5, -0.26))
        ]
        with m.group() as leaping:
            m.loft([fish(1, 0), fish(0.94, 0.14)]).paint("ivoryLight")
            m.loft([fish(0.62, 0.1), fish(0.58, 0.17)]).paint("ivory")
            m.box(0.12, 0.12, 0.05).at(0.52, 0.02, 0.14).paint("coralDark")
        leaping.tilt(z=-22).at(-0.7, 1.32, 0.06)
        for x, y in ((0.35, 2.0), (-1.75, 1.95), (1.85, 0.95)):
            m.box(0.14, 0.14, 0.06).tilt(z=45).at(x, y, 0.1).paint("sunGold")
    else:
        for i in range(5):
            r = (0.36, 0.27, 0.25, 0.23, 0.2)[i]
            x = -1.35 + i * 0.66
            m.box(r * 1.7, 0.75, 0.12).at(x, 0.75, 0.05).paint("ivory")
            m.cylinder(r, 0.14, 9).tilt(x=90).at(x, 1.5, 0.05).paint("ivoryLight")
            m.box(r * 0.9, r * 0.6, 0.05).at(x, 1.55, 0.17).paint("blossomLight")


@built("dream-shrine")
def dream_shrine(m, v):
    """
    The keeper's shrine at the top: a round floor, four slim pillars, and a
    ring of bronze with the sun asleep inside it. Open to +z.
    """
    m.cylinder(2.4, 0.18, 10, top=2.3).paint("ivoryDark")
    m.cylinder(2.0, 0.16, 10, top=1.95).at(0, 0.18, 0).paint("ivoryLight")
    for x, z in ((-1.55, 0.4), (1.55, 0.4), (-1.05, -1.3), (1.05, -1.3)):
        m.box(0.4, 0.16, 0.4).at(x, 0.34, z).paint("coralPink")
        m.cylinder(0.14, 2.3, 6).at(x, 0.5, z).paint("ivoryLight")
        m.box(0.44, 0.16, 0.44).at(x, 2.8, z).paint("sunGold")
    m.box(2.6, 0.14, 0.3).at(0, 2.96, -1.3).paint("ivory")
    for x in (-1.3, 1.3):
        m.box(0.3, 0.14, 2.0).turn(16 if x > 0 else -16).at(x, 2.96, -0.45).paint("ivory")
    # The sleeping sun in its ring.
    for i in range(8):
        a = i / 8 * math.tau
        m.box(0.74, 0.16, 0.16).tilt(z=math.degrees(a) + 90).at(math.cos(a) * 0.86, 1.75 + math.sin(a) * 0.86, -0.75).paint("bronze")
        if i % 2 == 0:
            m.pyramid(0.2, 0.34, 0.12).tilt(z=90 - math.degrees(a)).at(
                math.cos(a) * 0.5, 1.75 + math.sin(a) * 0.5, -0.75
            ).paint("sunGold")
    m.cylinder(0.5, 0.16, 10).tilt(x=90).at(0, 1.75, -0.83).paint("lantern").use("lamp")
    for x in (-0.19, 0.19):
        m.box(0.22, 0.06, 0.05).at(x, 1.74, -0.65).paint("coralDark")
    m.box(0.16, 0.05, 0.05).at(0, 1.5, -0.65).paint("coralRed")
    m.light(0, 1.75, -0.4)
    m.box(1.1, 0.5, 0.6).at(0, 0.34, -0.75).paint("ivory")
    # Bowls of petals and little boats people leave with a wish in them.
    m.cylinder(0.22, 0.12, 6, top=0.3).at(-0.7, 0.34, 0.6).paint("bronze")
    m.cylinder(0.24, 0.03, 6).at(-0.7, 0.45, 0.6).paint("blossom")
    for x, z, colour in ((0.5, 0.75, "coralRed"), (0.85, 0.35, "paintBlue")):
        m.box(0.36, 0.1, 0.18).at(x, 0.34, z).paint(colour)
        m.box(0.03, 0.26, 0.03).at(x, 0.44, z).paint("woodPale")
        m.box(0.2, 0.16, 0.02).at(x + 0.08, 0.5, z).paint("ivoryLight")


@built("wish-ribbons")
def wish_ribbons(m, v):
    """A rail with ribbons tied to it, for dreams people would like back."""
    for x in (-1.2, 1.2):
        m.box(0.12, 1.3, 0.12).at(x, 0, 0).paint("bronze")
        m.ball(0.1).at(x, 1.26, 0).paint("sunGold")
    for y in (0.55, 1.1):
        m.box(2.4, 0.07, 0.07).at(0, y, 0).paint("bronzeDark")
    colours = ("coralPink", "ivoryLight", "poolTurquoise", "coralYellow", "coralLavender")
    for i in range(10):
        x = -1.05 + i * 0.235
        m.box(0.1, m.between(0.3, 0.55), 0.04).tilt(x=m.between(4, 16)).at(x, 0.62, 0.04).paint(colours[i % 5]).use("leaves")
