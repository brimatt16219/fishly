"""
The pennant where a great one was landed (task 5.54), and the rod that takes a
flower of Cinderbloom (task 5.61).
"""

from kit import model
from rods import BUTT, TIP, around, bent, grip, plate, reel, ring_on, stick

# The flag for each kind, in the order of `PENNANT` in the game data: gold, violet, and all colours.
FLAGS = (("sunGold",) * 4, ("nightViolet", "nightPetal") * 2, ("coralRed", "sunGold", "poolMint", "nightPetal"))


@model("pennant", "props", variants=3, sits="water")
def pennant(m, v):
    """A small white float with a tall pole, and a long flag with a fish's tail."""
    m.lathe([(0.12, -0.24), (0.3, -0.08), (0.32, 0.06), (0.16, 0.24)], 8).paint("paintWhite")
    m.lathe([(0.325, -0.02), (0.335, 0.04), (0.3, 0.11)], 8).paint(FLAGS[v][0])
    m.cylinder(0.04, 1.75, 5).at(0, 0.2, 0).paint("post")
    m.ball(0.08, 1).at(0, 1.98, 0).paint("sunGold")
    # Four stretches, each a little lower and to the other side, as in a light wind.
    tall = (0.5, 0.42, 0.34, 0.26)
    for i, high in enumerate(tall):
        m.box(0.26, high, 0.06).at(0.16 + i * 0.25, 1.62 - i * 0.03 - high / 2 + 0.05, (0.0, 0.05, 0.0, -0.05)[i]).paint(FLAGS[v][i])
    for side in (0.0, 0.17):
        m.box(0.18, 0.11, 0.05).at(1.09, 1.4 + side, -0.05).paint(FLAGS[v][3])


# Its places along the vine: (z, y), and which side of the rod.
BUDS = ((0.62, 0.14), (0.86, -0.13), (1.1, 0.14), (1.34, -0.12))


def bloom(m, kind):
    """The flower at the end of it, larger than on its bed, seen from its side."""
    if kind == 1:
        # Sootpoppy: a cup.
        plate(m, [(1.42, 0.05), (1.36, 0.26), (1.46, 0.4), (1.52, 0.3), (1.58, 0.42), (1.64, 0.3), (1.72, 0.38), (1.78, 0.24), (1.7, 0.05)], "emberPetal", 0.2).use("flame")
        plate(m, [(1.48, 0.08), (1.57, 0.24), (1.66, 0.08)], "emberWhite", 0.26).use("flame")
    elif kind == 2:
        # Wickbell: a bell that hangs under the tip.
        stick(m, (1.56, 0.02), (1.56, -0.1), "steamGreen", 0.03)
        plate(m, [(1.5, -0.08), (1.4, -0.31), (1.34, -0.37), (1.78, -0.37), (1.72, -0.31), (1.62, -0.08)], "emberRose", 0.24).use("flame")
        plate(m, [(1.5, -0.35), (1.56, -0.48), (1.62, -0.35)], "emberWhite", 0.12).use("flame")
    elif kind == 3:
        # Cinderposy: three small ones, one behind another.
        for i, z in enumerate((1.34, 1.52, 1.7)):
            r = 0.15 - i * 0.025
            plate(m, around(z, 0.17, r, 5, 90), ("coralRed", "emberGold", "coralRed")[i], 0.18).use("flame")
            plate(m, around(z, 0.17, r * 0.45, 4), ("emberGold", "coralRed", "emberGold")[i], 0.24).use("flame")
    elif kind == 4:
        # Kindlecrown: a crown of points round a white heart.
        for i in range(7):
            start = i * 360 / 7
            tip = around(1.56, 0.12, 0.34, 7, 0)[i]
            a, b = around(1.56, 0.12, 0.17, 1, start - 24, start + 24)
            plate(m, [a, tip, b], ("coralOrange", "coralYellow")[i % 2], 0.12).use("flame")
        plate(m, around(1.56, 0.12, 0.17, 7), "coralOrange", 0.16).use("flame")
        plate(m, around(1.56, 0.12, 0.09, 5), "emberWhite", 0.24).use("flame")


@model("cutting-rod", "rods", variants=5, sits="joint")
def cutting_rod(m, v):
    """A vine of the Night Bed, still growing: buds all along it, and at its end the flower it was given, or none."""
    way = [(0.1, 0.0), (0.42, 0.035), (0.74, -0.03), (1.06, 0.035), (1.38, -0.02), (TIP - 0.001, 0.0)]
    bent(m, way, ["steamGreen", "glimMoss"], 0.062, 0.036, 5)
    # A thinner one has wound itself round it.
    twine = [(0.3 + i * 0.16, 0.085 * (1 if i % 2 else -1)) for i in range(7)]
    bent(m, twine, "nightViolet", 0.024, 0.02, 3)
    for i, (z, y) in enumerate(BUDS):
        up = 1 if y > 0 else -1
        plate(m, [(z - 0.13, y * 0.4), (z - 0.05, y + up * 0.1), (z + 0.06, y * 0.5)], "glimMoss", 0.05)
        plate(m, [(z, y * 0.4), (z - 0.02, y + up * 0.05), (z + 0.05, y + up * 0.14), (z + 0.1, y + up * 0.03)], "nightPetal", 0.09)
    bloom(m, v)
    # Earth in a cloth about the foot of it, tied.
    grip(m, "canvas", 0.075)
    ring_on(m, 0.13, "sunGold", 0.085, 0.05)
    m.ball(0.1, 1).at(0, 0, BUTT + 0.02).paint("canvas")
    reel(m, "nightViolet", "emberGold")
