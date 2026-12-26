"""
The clams of Coral Steps and what is made of their pearls, and the net that is thrown over
a school of fish (task 5.121). Where the clams lie is in packages/content/src/clams.ts.
"""

import math

from aquarium import decor
from bobbers import bobber
from kit import model

#: Pearls as the parts are coloured (clams.ts): the shine, the pearl and its dark side.
PEARLS = ("ivoryLight", "sand", "coralLavender", "poolMint", "fishSilver", "clothNavy", "paintWhite")


def fluted(m, wide, tall, deep, folds, dark, light, lip=None, plain=False):
    """
    Half of a clam, lying, its hinge along x at z = 0 and its lip out at +z: folds side by
    side, the middle ones the longest, each domed. The hollow is below, so a lower half is
    this one turned over.
    """
    for i in range(folds):
        u = (i + 0.5) / folds * 2 - 1
        long = deep * math.sqrt(max(0.12, 1 - u * u * 0.8))
        w = wide / folds
        x = u * wide / 2
        ridge = tall * (1 - 0.45 * u * u)
        rings = [
            [(x - w * 0.36, 0, 0), (x + w * 0.36, 0, 0), (x + w * 0.3, ridge * 0.45, 0.02), (x - w * 0.3, ridge * 0.45, 0.02)],
            [(x - w * 0.5, 0, long * 0.4), (x + w * 0.5, 0, long * 0.4), (x + w * 0.4, ridge, long * 0.42), (x - w * 0.4, ridge, long * 0.42)],
            [(x - w * 0.54, 0, long * 0.8), (x + w * 0.54, 0, long * 0.8), (x + w * 0.42, ridge * 0.7, long * 0.8), (x - w * 0.42, ridge * 0.7, long * 0.8)],
            [(x - w * 0.5, 0, long), (x + w * 0.5, 0, long), (x + w * 0.3, ridge * 0.18, long), (x - w * 0.3, ridge * 0.18, long)],
        ]
        if plain:
            del rings[2]
        m.loft(rings).paint(light if i % 2 else dark)
        if lip:
            m.box(w * 0.96, 0.05, 0.1).at(x, -0.03, long - 0.07).paint(lip)


@model("clam-bed", "shore", variants=2, sits="free")
def clam_bed(m, v):
    """
    The lower half of a clam that yawns, its hinge at the back, looking to +z, with its soft
    mantle and its tongue. 0 with a pearl on the tongue, 1 with none left today.
    """
    with m.group() as under:
        fluted(m, 1.5, 0.34, 1.1, 7, "ivoryDark", "ivory")
    under.scale(1, -1, 1).at(0, 0.36, -0.5)
    # The mantle: a bright rim round a paler bed.
    for i in range(9):
        a = math.radians(-80 + i * 20)
        x, z = 0.6 * math.sin(a), 0.42 * math.cos(a) - 0.02
        m.ball(0.13).scale(1.1, 0.55, 0.9).turn(math.degrees(a)).at(x, 0.32, z).paint("coralMagenta" if i % 2 else "coralLavender")
    m.cylinder(0.56, 0.08, 10).scale(1, 1, 0.72).at(0, 0.3, -0.06).paint("coralPink")
    m.ball(0.24).scale(1.25, 0.42, 1).at(0, 0.36, 0.04).paint("blossomLight")
    if v == 0:
        m.ball(0.15, 2).at(0, 0.42, 0.06).paint("paintWhite").use("flame")
        m.box(0.05, 0.05, 0.05).at(-0.05, 0.66, 0.1).paint("ivoryLight").use("flame")
    # The stone it holds on to.
    m.rock(0.5, 0.18).scale(1.5, 0.5, 1.1).at(0.1, -0.22, -0.1).paint("rockDark")
    m.stands(1.3, 1.0)


@model("clam-lid", "shore", sits="joint")
def clam_lid(m, v):
    """The upper half, whose hinge is its origin: the page turns it about x."""
    fluted(m, 1.54, 0.36, 1.12, 7, "ivory", "ivoryLight", lip="coralMagenta")
    for x, z in ((-0.3, 0.42), (0.34, 0.36)):
        m.ball(0.09).scale(1.2, 0.6, 1).at(x, 0.3, z).paint("coralOrange")


@model("net-thrown", "shore", sits="free")
def net_thrown(m, v):
    """
    A round net as it comes down on the water, spread, 2 m to its edge: threads out from the
    middle and round about, and a leaden bead at the end of each. The page draws it in.
    """
    spokes = 8
    for i in range(spokes):
        a = i / spokes * math.tau
        for r0, r1, y0, y1 in ((0.0, 0.7, 0.36, 0.3), (0.7, 1.4, 0.3, 0.17), (1.4, 2.0, 0.17, 0.02)):
            long = math.hypot(r1 - r0, y1 - y0)
            with m.group() as thread:
                m.box(0.05, 0.04, long).tilt(x=math.degrees(math.atan2(y0 - y1, r1 - r0))).paint("canvas")
            mid = (r0 + r1) / 2
            thread.turn(math.degrees(a)).at(mid * math.sin(a), (y0 + y1) / 2, mid * math.cos(a))
        m.box(0.13, 0.12, 0.13).turn(math.degrees(a)).at(2.02 * math.sin(a), -0.04, 2.02 * math.cos(a)).paint("paintRed" if i % 3 == 0 else "woodPale")
        half = (i + 0.5) / spokes * math.tau
        for r, y in ((1.2, 0.2), (2.0, 0.01)):
            m.box(2 * r * math.sin(math.pi / spokes), 0.04, 0.05).turn(math.degrees(half)).at(
                r * math.cos(math.pi / spokes) * math.sin(half), y, r * math.cos(math.pi / spokes) * math.cos(half)
            ).paint("rope")


def pearl(m, r, x, y, z, color, lit=True):
    ball = m.ball(r, 2 if r > 0.1 else 1).at(x, y, z).paint(color)
    if lit:
        ball.use("flame")


@bobber("tide-lantern")
def tide_lantern(m, v):
    """A moon pearl in half a shell, with the other half for its hood."""
    m.lathe([(0.04, -0.14), (0.15, -0.07), (0.19, 0.03)], 9).paint("coralPink")
    for i in range(9):
        a = i / 9 * math.tau
        m.box(0.07, 0.05, 0.05).turn(math.degrees(a)).at(0.19 * math.sin(a), 0.02, 0.19 * math.cos(a)).paint("ivoryLight")
    pearl(m, 0.125, 0, 0.0, 0, "paintWhite")
    with m.group() as hood:
        fluted(m, 0.4, 0.1, 0.32, 5, "ivory", "coralPink")
    hood.tilt(x=-62).at(0, 0.03, -0.17)
    m.cylinder(0.02, 0.12, 5).at(0, 0.27, -0.06).paint("brass")
    m.ball(0.04).at(0, 0.36, -0.06).paint("coralMagenta")


@decor("yawning-row")
def yawning_row(m, v):
    """Three small clams in a row, each a little wider awake than the last."""
    m.rock(0.34, 0.16).scale(1.9, 0.32, 0.9).at(0, -0.06, 0).paint("rockDark")
    for x, size, open_, color in ((-0.5, 0.4, 14, "sand"), (-0.05, 0.5, 40, "ivoryLight"), (0.5, 0.62, 66, "coralLavender")):
        with m.group() as one:
            with m.group() as low:
                fluted(m, 1.0, 0.26, 0.8, 3, "ivoryDark", "ivory", plain=True)
            low.scale(1, -1, 1).at(0, 0.24, -0.4)
            m.cylinder(0.36, 0.05, 6).at(0, 0.22, -0.02).paint("coralPink")
            m.ball(0.16).at(0, 0.28, 0.04).paint(color).use("flame")
            with m.group() as top:
                fluted(m, 1.0, 0.28, 0.8, 3, "ivory", "ivoryLight", plain=True)
            top.tilt(x=-open_).at(0, 0.26, -0.4)
        one.scale(size).at(x, 0.05, 0.04)


@decor("night-shell")
def night_shell(m, v):
    """A dark fan of a shell that stands on edge, with a moon pearl before it, and it lights the floor."""
    m.lathe([(0.4, 0), (0.34, 0.08), (0.2, 0.12)], 9).paint("clothNavy")
    with m.group() as fan:
        fluted(m, 1.05, 0.16, 0.86, 9, "clothNavy", "coralLavender")
    fan.tilt(x=-82).at(0, 0.08, -0.12)
    pearl(m, 0.19, 0, 0.12, 0.08, "paintWhite")
    for x, z, color in ((-0.24, 0.18, "poolMint"), (0.25, 0.16, "coralPink"), (0.12, 0.29, "sand")):
        pearl(m, 0.06, x, 0.06, z, color)


@decor("evening-string")
def evening_string(m, v):
    """All kinds of pearl on one string, hung between two posts of coral. Six of them, and the moon in the middle."""
    for side in (-1, 1):
        m.cylinder(0.09, 0.95, 6, top=0.06).at(side * 0.52, 0, 0).paint("coralPink")
        for y, lean, far in ((0.5, 48, 1), (0.72, 40, -1)):
            m.cylinder(0.045, 0.26, 5, top=0.03).tilt(z=-side * lean * far).at(side * 0.52, y, 0).paint("coralMagenta")
        m.ball(0.1).at(side * 0.52, 0.88, 0).paint("coralYellow")
        m.rock(0.2, 0.2).scale(1.2, 0.6, 1).at(side * 0.52, -0.05, 0).paint("rockDark")
    order = (0, 1, 2, 6, 5, 3, 4)
    spots = []
    for i in range(7):
        u = i / 6 * 2 - 1
        spots.append((u * 0.42, 0.46 + 0.36 * u * u))
    ends = [(-0.52, 0.9), *spots, (0.52, 0.9)]
    for (x0, y0), (x1, y1) in zip(ends, ends[1:]):
        long = math.hypot(x1 - x0, y1 - y0)
        with m.group() as piece:
            m.box(long, 0.025, 0.025).paint("rope")
        piece.tilt(z=math.degrees(math.atan2(y1 - y0, x1 - x0))).at((x0 + x1) / 2, (y0 + y1) / 2, 0)
    for i, (x, y) in enumerate(spots):
        r = 0.12 if i == 3 else 0.075
        pearl(m, r, x, y - r, 0, PEARLS[order[i]])
