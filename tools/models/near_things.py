"""
What the Near Isles give to keep (task 4.2): bobbers and a rod, made as those
in bobbers.py and rods.py are.
"""

import math

from kit import model
from rods import grip, length, reel, ring_on, rod, shaft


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


@rod("pothook-rod")
def pothook(m, v):
    """A pot-hook of black iron drawn out into a rod, its notches still there, its end still red."""
    shaft(m, 0.066, 0.05, ["iron", "clothGrey", "iron"], pieces=6)
    grip(m, "door", 0.075)
    ring_on(m, 0.12, "kilnBrick", 0.095, 0.07)
    # The notches a kettle was hung by, higher or lower over the fire.
    for i in range(5):
        z = 0.42 + i * 0.17
        m.pyramid(0.07, 0.13, 0.12).at(0, 0.05, z).tilt(x=-28).paint("clothGrey" if i % 2 else "iron")
    # The crook at the butt that went over the bar.
    for x, y, z in ((0, 0.0, -0.3), (0, 0.08, -0.38), (0, 0.18, -0.4), (0, 0.27, -0.34), (0, 0.3, -0.24)):
        m.box(0.09, 0.12, 0.12).at(x, y - 0.06, z).paint("iron")
    # Still warm at the far end.
    length(m, 0.058, 0.05, 1.62, 1.8, "canvasRed")
    length(m, 0.056, 0.046, 1.78, 1.9, "coralOrange")
    reel(m, "kilnBrick", "brass", 0.125, 0.24, -0.16)
