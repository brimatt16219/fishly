"""
The rods of Lashings (task 5.67.5), by the rule for shapes at the top of rods.py: four hooks on a
pole, a pole that has parted in eleven places, and seven things that were never a rod.
"""

import math

from rods import BUTT, TIP, around, bent, grip, plate, reel, ring_on, rod, shaft, stick


@rod("grabble-rod")
def grabble_rod(m, v):
    """A boat hook that would not leave it at one: four iron claws at its end, spread out and turned back."""
    shaft(m, 0.075, 0.055, ["iron", "crateDark", "iron", "crate"], pieces=4, sides=6)
    for z in (0.42, 0.86, 1.28):
        ring_on(m, z, "brass", 0.095, 0.06)
    # The claws: each goes out, up and back in, and its point is bright.
    for side in (-1, 1):
        bent(m, [(1.42, side * 0.03), (1.36, side * 0.24), (1.5, side * 0.4), (1.68, side * 0.38)], "iron", 0.062, 0.042, 5)
        stick(m, (1.68, side * 0.38), (1.78, side * 0.24), "ice", 0.046, 0.02)
        m.loft([
            [(side * 0.02, -0.05, 1.4), (side * 0.02, 0.05, 1.4), (side * 0.02, 0.0, 1.5)],
            [(side * 0.3, -0.04, 1.46), (side * 0.3, 0.04, 1.46), (side * 0.27, 0.0, 1.54)],
            [(side * 0.3, -0.02, 1.74), (side * 0.3, 0.02, 1.74), (side * 0.25, 0.0, 1.74)],
        ]).paint("iron")
    ring_on(m, 1.42, "canvasRed", 0.11, 0.09)
    # What it brought up last is still on it.
    bent(m, [(1.5, -0.36), (1.32, -0.44), (1.16, -0.4), (1.02, -0.46)], "hallMoss", 0.045, 0.03, 4)
    plate(m, around(1.24, 0.27, 0.075, 7), "sunGold", 0.05).use("flame")
    stick(m, (1.4, 0.22), (1.3, 0.26), "canvas", 0.024)
    grip(m, "bootLeather", 0.07)
    ring_on(m, 0.1, "brass", 0.09, 0.05)
    reel(m, "iron", "brass", 0.115, 0.22, -0.16)


@rod("long-splice-rod")
def long_splice_rod(m, v):
    """Pale poles laid past each other's ends and bound where they meet, none of them quite in line."""
    at = [(0.12, 0.0), (0.5, 0.045), (0.86, -0.035), (1.2, 0.04), (1.54, -0.02), (TIP, 0.0)]
    for i, ((z0, y0), (z1, y1)) in enumerate(zip(at, at[1:])):
        stick(m, (z0 - 0.05, y0 - 0.022), (min(TIP, z1 + 0.07), y1 + 0.022), ("woodPale", "crate")[i % 2], 0.062 - i * 0.004, 0.05 - i * 0.004)
    for i, (z, y) in enumerate(at[1:-1]):
        for k in range(3):
            ring_on(m, z - 0.045 + k * 0.045, ("canvasRed", "canvas", "canvasRed")[k], 0.088 - i * 0.005, 0.034, 5)
        # The two ends of the binding stand off, as they do.
        stick(m, (z + 0.04, y), (z + 0.15, y + (0.25 if i % 2 else -0.25)), "canvas", 0.042)
    # What is left of the line, in a coil that hangs from the second splice.
    coil = around(0.98, -0.27, 0.17, 7)
    for a, b in zip(coil, coil[1:] + coil[:1]):
        stick(m, a, b, "canvas", 0.046)
    stick(m, (0.98, -0.04), (0.98, -0.12), "canvasRed", 0.04)
    # An eye at the end, which is how one knows a splice.
    for a, b in zip(around(1.66, 0.13, 0.085, 6), around(1.66, 0.13, 0.085, 6)[1:] + around(1.66, 0.13, 0.085, 6)[:1]):
        stick(m, a, b, "canvas", 0.034)
    grip(m, "canvas", 0.058)
    ring_on(m, 0.1, "canvasRed", 0.075, 0.05)
    reel(m, "crateDark", "canvas")


@rod("jury-rig-rod")
def jury_rig_rod(m, v):
    """From the hand up: a wooden leg, a pump handle, an oar, a ladle, a spyglass, a stick that points, and the rope of a bell."""
    # The spare leg, foot down, is the butt.
    stick(m, (BUTT - 0.12, 0.0), (-0.2, 0.0), "woodPale", 0.05, 0.066)
    stick(m, (-0.2, 0.0), (0.06, 0.0), "woodPale", 0.066, 0.12)
    ring_on(m, BUTT - 0.1, "iron", 0.066, 0.05)
    ring_on(m, 0.08, "brass", 0.13, 0.05)
    # The pump handle, red, with its crook.
    stick(m, (0.06, 0.0), (0.72, 0.03), "canvasRed", 0.066, 0.056)
    bent(m, [(0.56, 0.03), (0.58, 0.2), (0.46, 0.3)], "canvasRed", 0.054, 0.05)
    m.ball(0.06, 1).at(0, 0.31, 0.43).paint("iron")
    # The oar, its blade across.
    stick(m, (0.6, -0.04), (1.42, -0.03), "crate", 0.05)
    plate(m, [(0.78, -0.02), (0.88, -0.22), (1.24, -0.24), (1.32, -0.04)], "clothTeal", 0.06)
    plate(m, [(0.98, -0.21), (0.98, -0.09), (1.08, -0.08), (1.08, -0.22)], "canvas", 0.075)
    # The ladle, for soup, bowl to the front.
    stick(m, (0.92, 0.04), (1.4, 0.2), "ice", 0.036)
    m.lathe([(0.02, -0.08), (0.1, -0.05), (0.125, 0.04), (0.1, 0.045)], 8).at(0, 0.27, 1.43).paint("ice")
    # The spyglass, two draws of brass, with a light in it.
    stick(m, (1.24, -0.02), (1.52, 0.0), "brass", 0.082, 0.082)
    stick(m, (1.5, 0.0), (1.7, 0.0), "sunGold", 0.062, 0.062)
    m.ball(0.056, 1).at(0, 0.0, 1.71).paint("sparkAqua").use("flame")
    # The stick that points, and what points.
    stick(m, (1.6, 0.02), (TIP, 0.0), "crateDark", 0.036, 0.028)
    # The bell rope, wound round the lot, and the bell it still has.
    for z, wide in ((0.32, 0.09), (0.66, 0.1), (0.72, 0.1), (1.3, 0.11), (1.36, 0.11)):
        ring_on(m, z, "canvas", wide, 0.045)
    bent(m, [(1.36, -0.08), (1.42, -0.24), (1.36, -0.34)], "canvas", 0.03, 0.03, 4)
    m.lathe([(0.1, 0), (0.07, 0.05), (0.055, 0.12), (0.02, 0.15)], 7).at(0, -0.34, 1.2).paint("sunGold").use("flame")
    reel(m, "brass", "canvasRed", 0.11, 0.2, -0.15)
