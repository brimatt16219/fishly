"""
The four rods that somebody in an old town gives for passing their trial at the reel (task 5.119.1).
Data: `packages/content/src/trials.ts`. The rule for shapes stands in `rods.py`: one rod, one thing.
"""

import math

from rods import TIP, around, bent, grip, plate, reel, ring_on, rod, round_plate, shaft, stick


@rod("latelight-rod")
def latelight(m, v):
    """
    A candle in its saucer, as one leaves on the stairs for whoever is late: a wide dish with a ring to
    carry it by, a stump of a candle, and a flame that leans back as if somebody had just gone by.
    """
    shaft(m, 0.058, 0.042, ["shoreTrunk", "plankDark"], sides=5)
    grip(m, "canvasBlue")
    ring_on(m, -0.28, "brass", 0.07, 0.06)
    reel(m, "brass", "canvasBlue")
    ring_on(m, 0.7, "brass", 0.062)
    # The dish, its rim turned up at both ends, and the ring behind it.
    plate(m, [(1.0, 0.13), (1.08, 0.05), (1.5, 0.05), (1.58, 0.13), (1.52, 0.14), (1.47, 0.1), (1.11, 0.1), (1.06, 0.14)], "brass", 0.3)
    bent(m, [(1.03, 0.1), (0.88, 0.2), (0.78, 0.12), (0.84, 0.0), (0.98, 0.04)], "brass", 0.042)
    m.cylinder(0.085, 0.2, 7).at(0, 0.09, 1.29).paint("wallYellow")
    # Wax that ran down one side.
    m.box(0.07, 0.12, 0.06).at(0, 0.12, 1.385).paint("paintWhite")
    m.lathe([(0.045, 0.0), (0.085, 0.07), (0.05, 0.15), (0.0, 0.21)], 6).at(0, 0.285, 1.28).paint("lantern").use("flame")


@rod("eighth-cup-rod")
def eighth_cup(m, v):
    """
    The last of eight cups, on a pole: a deep teacup as wide as a hand is long, tipped back a little so as not
    to spill, with its ear toward the hand, a blue band, and a corner broken out of the rim.
    """
    shaft(m, 0.058, 0.044, ["woodPale", "coralOrange"], sides=5)
    grip(m, "clothTeal")
    ring_on(m, -0.28, "porcelainShade", 0.07, 0.06)
    reel(m, "coralRed", "porcelain")
    lean = 8
    with m.group() as cup:
        # Below the shaft its round belly, above it the wide rim.
        m.lathe([(0.1, -0.24), (0.13, -0.2), (0.2, -0.1), (0.235, 0.04), (0.25, 0.2)], 10).paint("porcelain")
        m.lathe([(0.248, 0.06), (0.256, 0.13)], 10).paint("poolTurquoise")
        m.cylinder(0.205, 0.02, 10).at(0, 0.15, 0).paint("poolDeep")
        m.cylinder(0.13, 0.05, 8).at(0, -0.29, 0).paint("porcelainShade")
    cup.tilt(x=-lean).at(0, 0.03, 1.36)
    bent(m, [(1.13, 0.17), (0.98, 0.2), (0.9, 0.09), (0.95, -0.05), (1.14, -0.08)], "porcelain", 0.045)
    # What it drinks: a fin over the rim.
    plate(m, [(1.28, 0.18), (1.3, 0.34), (1.4, 0.3), (1.46, 0.2)], "coralOrange", 0.08)


@rod("borrowed-reed-rod")
def borrowed_reed(m, v):
    """
    A reed out of the Fen, pulled up and lent: a fat brown bulrush in the last half, two long leaves that
    leave it low down and bow over, one to each side, and a root still wet at the end one holds.
    """
    shaft(m, 0.06, 0.044, ["reedStem", "fenMossSun"], sides=5)
    grip(m, "fenMoss", 0.058)
    # The root, and what still hangs from it.
    for z, y in ((-0.44, -0.1), (-0.46, 0.06), (-0.36, -0.2)):
        stick(m, (-0.24, 0.0), (z, y), "fenRootTop", 0.05, 0.036)
    m.lathe([(0.06, 0.0), (0.12, 0.05), (0.12, 0.34), (0.06, 0.4)], 7).tilt(x=90).at(0, 0, 1.24).paint("dawnRustDark")
    # Leaves: flat, up and then over, and each to its own side.
    for x, points in (
        (0.05, [(0.42, 0.0), (0.66, 0.24), (0.94, 0.38), (1.22, 0.36), (1.44, 0.2)]),
        (-0.05, [(0.6, 0.0), (0.78, -0.2), (1.0, -0.31), (1.22, -0.3), (1.38, -0.2)]),
    ):
        for i, (a, b) in enumerate(zip(points, points[1:])):
            fat = (0.065, 0.075, 0.06, 0.03)[i]
            thin = (0.075, 0.06, 0.03, 0.012)[i]
            plate(m, [(a[0], a[1] - fat), (b[0], b[1] - thin), (b[0], b[1] + thin), (a[0], a[1] + fat)], ("fenMossSun", "fenMoss")[i % 2], 0.07, x)
    # A lamp's worth of light that is not its own.
    m.ball(0.05).at(0, 0.0, 1.71).paint("reedGlow").use("lamp")
    ring_on(m, 0.3, "ghostCloth", 0.085, 0.09)


@rod("snooze-rod")
def snooze(m, v):
    """
    An alarm clock on a pole: a round face with its hands at five to, a bell on each shoulder, two feet, and
    between the bells the little hammer that has put bigger things to sleep.
    """
    shaft(m, 0.062, 0.046, ["blackSand", "bronzeDark"], sides=5)
    grip(m, "bootLeatherDark", 0.062)
    ring_on(m, -0.28, "bronze", 0.078, 0.07)
    reel(m, "bronzeDark", "sunGold", 0.11)
    ring_on(m, 0.72, "bronze", 0.075)
    at = 1.32
    round_plate(m, at, 0.0, 0.235, "bronze", 0.16, 12)
    round_plate(m, at, 0.0, 0.175, "ivoryLight", 0.2, 12)
    # Five to: the short hand nearly up, the long one a little behind it.
    stick(m, (at, 0.0), (at - 0.06, 0.13), "eye", 0.028, x0=0.1, x1=0.1)
    stick(m, (at, 0.0), (at - 0.06, 0.13), "eye", 0.028, x0=-0.1, x1=-0.1)
    stick(m, (at, 0.0), (at + 0.09, 0.02), "paintRed", 0.028, x0=0.1, x1=0.1)
    stick(m, (at, 0.0), (at + 0.09, 0.02), "paintRed", 0.028, x0=-0.1, x1=-0.1)
    for side in (-1, 1):
        # Half a bell, leaning out.
        plate(m, [(at + side * z, y) for z, y in ((0.08, 0.27), (0.29, 0.15), (0.31, 0.29), (0.2, 0.36))], "sunGold", 0.15)
        stick(m, (at + side * 0.14, -0.18), (at + side * 0.22, -0.33), "bronzeDark", 0.048, 0.04)
    stick(m, (at, 0.2), (at, 0.42), "iron", 0.04)
    m.box(0.11, 0.09, 0.17).at(0, 0.38, at).paint("emberGold").use("lamp")
