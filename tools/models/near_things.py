"""
What the Near Isles give to keep (task 4.2): bobbers and a rod, made as those
in bobbers.py and rods.py are.
"""

import math

from kit import model
from rods import bent, grip, length, plate, reel, ring_on, rod, shaft, stick


@model("bobber-little-brolly", "bobbers", variants=2, sits="water")
def little_brolly(m, v):
    """A paper umbrella standing in the water on its handle. From a bite on it is shut, tight."""
    m.ball(0.12, 1).scale(1, 0.8, 1).at(0, -0.16, 0).paint("crate")
    if v == 0:
        m.cylinder(0.025, 0.42, 5).at(0, 0.02, 0).paint("woodPale")
        for i in range(8):
            a, b = i / 8 * math.tau, (i + 1) / 8 * math.tau
            corner = lambda angle, r, y: (r * math.cos(angle), y, r * math.sin(angle))
            m.loft(
                [
                    [corner(a, 0.3, 0.26), corner(b, 0.3, 0.26), corner(b, 0.28, 0.22), corner(a, 0.28, 0.22)],
                    [(0, 0.42, 0)] * 4,
                ]
            ).paint("canvasRed" if i % 2 else "canvas")
        m.ball(0.04).at(0, 0.41, 0).paint("sunGold")
    else:
        m.lathe([(0.03, 0.0), (0.12, 0.1), (0.08, 0.3), (0.02, 0.46)], 8).paint("canvasRed")
        m.lathe([(0.1, 0.13), (0.115, 0.19), (0.1, 0.23)], 8).paint("canvas")
        m.ball(0.04).at(0, 0.44, 0).paint("sunGold")


@model("bobber-candle-stub", "bobbers", variants=2, sits="water")
def candle_stub(m, v):
    """What is left of a candle in a saucer. From a bite on it is out, and smokes."""
    m.lathe([(0.1, -0.12), (0.26, -0.04), (0.3, 0.05), (0.27, 0.06)], 10).paint("canvasBlue")
    m.box(0.05, 0.05, 0.16).at(0, 0.0, -0.34).paint("canvasBlue")
    m.lathe([(0.17, 0.0), (0.16, 0.2), (0.12, 0.24)], 8).paint("ivoryLight")
    for a, long in ((0.4, 0.14), (2.2, 0.18), (4.1, 0.11)):
        m.box(0.06, long, 0.06).at(0.16 * math.cos(a), 0.2 - long, 0.16 * math.sin(a)).paint("ivory")
    m.box(0.03, 0.1, 0.03).at(0, 0.22, 0).tilt(z=0 if v == 0 else 24).paint("eye")
    if v == 0:
        m.lathe([(0.02, 0.0), (0.06, 0.07), (0.0, 0.2)], 6).at(0, 0.29, 0).paint("lantern").use("flame")
        m.lathe([(0.01, 0.0), (0.03, 0.04), (0.0, 0.1)], 5).at(0, 0.3, 0.03).paint("sparkWhite").use("flame")
    else:
        for x, y, size in ((0.03, 0.34, 0.035), (0.0, 0.42, 0.045), (0.05, 0.52, 0.05)):
            m.ball(size).at(x, y, 0).paint("fishSilver")


@rod("pothook-rod")
def pothook(m, v):
    """A pot-hook of black iron drawn out into a rod, its notches still there, its end still red, and the kettle."""
    shaft(m, 0.062, 0.05, ["iron", "clothGrey"], z1=1.66, pieces=5, sides=5)
    grip(m, "door", 0.075)
    ring_on(m, 0.12, "kilnBrick", 0.095, 0.07)
    # The notches a kettle was hung by, higher or lower over the fire.
    for i in range(4):
        z = 0.42 + i * 0.17
        plate(m, [(z, 0.03), (z + 0.17, 0.03), (z + 0.03, 0.2)], "clothGrey" if i % 2 else "iron", 0.09)
    # The crook at the butt that went over the bar.
    bent(m, [(-0.26, 0), (-0.4, 0.08), (-0.42, 0.22), (-0.32, 0.31), (-0.2, 0.28)], "iron", 0.06)
    # The kettle, which nobody has had the heart to take off.
    stick(m, (1.26, 0), (1.26, -0.12), "iron", 0.048)
    m.lathe([(0.1, 0), (0.18, 0.06), (0.18, 0.16), (0.09, 0.25)], 8).at(0, -0.44, 1.26).paint("brass")
    m.ball(0.04).at(0, -0.2, 1.26).paint("door")
    stick(m, (1.4, -0.34), (1.56, -0.2), "brass", 0.056, 0.046)
    # Still warm at the far end.
    length(m, 0.058, 0.05, 1.64, 1.8, "canvasRed", 5)
    length(m, 0.056, 0.046, 1.78, 1.9, "coralOrange", 5)
    reel(m, "kilnBrick", "brass", 0.11, 0.22, -0.14)
