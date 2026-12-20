"""
The ground itself. Each piece of land is a model like any other, so an island
is built the same way as a barrel.

The demo island, Lanternquay's first corner, comes in two pieces so that the
game can tell beach from grass: `isle-shore` is the sand, the rocky headland
and the sea floor, with its origin at the sea's surface; `isle-green` is the
grass, and stands on the sand, 0.5 m above the sea.
"""

from kit import grow, model

# Outlines are (x, z) corners. The dock leaves the island at x = 2, towards +z.
SAND = [
    (-2, -11.5), (3, -11), (7.5, -9), (10, -5.5), (10.5, -1), (9.5, 3.5), (7.8, 6.2),
    (5.6, 7.3), (-1.6, 7.3), (-3, 8.8), (-6, 8.5), (-8.6, 6.4), (-11.5, 2), (-12, -3),
    (-10, -7.5), (-6.5, -10.5),
]  # fmt: skip
HEADLAND = [(7.6, -9.6), (11, -10.8), (13.8, -8.6), (14, -5.4), (11.6, -3.6), (8.4, -5.2)]
LAWN = [
    (-2, -9.6), (3, -9.1), (6.4, -7.2), (8.2, -4.2), (8.6, 0), (7.7, 3.4), (5.6, 5.6),
    (2, 6.2), (-1.6, 6.1), (-4.6, 6.0), (-7, 4), (-9.2, 1), (-9.8, -3), (-8, -6.5),
    (-5.5, -8.8),
]  # fmt: skip
TERRACE = [
    (-8.2, -5.4), (-6, -7.6), (-2.4, -7.8), (0.3, -6), (0.5, -2.4), (-1.5, -0.5),
    (-5.3, -0.4), (-8, -1.8),
]  # fmt: skip

SAND_TOP = 0.5


@model("isle-shore", "terrain", sits="water")
def isle_shore(m, v):
    sand = m.uneven(SAND, 2.6, 0.3)
    m.land(sand, SAND_TOP, -1.1, 2.4).paint("sand")
    # The sea floor falls away in two more steps, so the water shows bands of depth.
    m.land(grow(sand, 2.3), -1.1, -2.5, 7.5).paint("seabed")
    m.land(grow(sand, 9.6), -2.5, -6.5, 14).paint("seabedDeep")
    # A rocky headland for the lighthouse.
    rock = m.uneven(HEADLAND, 2.2, 0.35)
    m.land(grow(rock, 0.9), 0.75, -1.3, 0.8).paint("rockDark")
    m.land(rock, 1.3, 0.7, 0.35).paint("rock")


@model("isle-green", "terrain")
def isle_green(m, v):
    lawn = m.uneven(LAWN, 2.4, 0.25)
    m.land(lawn, 0.45, 0, 0.45).paint("grass")
    # A raised terrace at the back, 0.7 m above the lawn.
    m.land(m.uneven(TERRACE, 2.4, 0.2), 1.15, 0.4, 0.5).paint("grassDark")
