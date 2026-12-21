"""
The ground itself. Each piece of land is a model like any other, so an island
is built the same way as a barrel.

Lanternquay comes in three pieces so that the game can tell beach from grass:
`isle-shore` is the sand and the sea floor, with its origin at the sea's
surface; `isle-cliffs` is the cliff in the north-east corner, where the
lighthouse stands; `isle-green` is the grass, and stands on the sand, 0.5 m
above the sea.
"""

import json
import os

from kit import grow, model

# The outlines of the land are game data, so the room's map of where players
# may walk and the ground Blender builds are one and the same. They are
# (x, z) corners. The dock leaves the island at x = 2, towards +z.
_MAP = os.path.join(
    os.path.dirname(os.path.abspath(__file__)),
    "..", "..", "packages", "content", "src", "maps", "lanternquay.json",
)
with open(_MAP, encoding="utf-8") as _file:
    _SHAPE = json.load(_file)
_LAND = {
    name: [tuple(corner) for corner in outline] for name, outline in _SHAPE["land"].items()
}

SAND = _LAND["sand"]
# The coast without the stream, which the sea floor follows.
SHELF = [tuple(corner) for corner in _SHAPE["shelf"]]
LAWN = _LAND["lawn"]
TERRACE = _LAND["terrace"]
CLIFFS = [_LAND["cliff"]]
# The top of the cliffs, 1.4 m above the grass.
CLIFF_TOP = 2.35

SAND_TOP = 0.5


@model("isle-shore", "terrain", sits="water")
def isle_shore(m, v):
    m.land(m.uneven(SAND, 2.6, 0.3), SAND_TOP, -1.1, 2.4).paint("sand")
    # The sea floor falls away in two more steps, so the water shows bands of
    # depth. It follows the coast without the stream, whose bed is the first step.
    shelf = m.uneven(SHELF, 2.6, 0.3)
    m.land(grow(shelf, 2.3), -1.1, -2.5, 7.5).paint("seabed")
    m.land(grow(shelf, 9.6), -2.5, -6.5, 14).paint("seabedDeep")


@model("isle-cliffs", "terrain", sits="water")
def isle_cliffs(m, v):
    # The cliff: dark rock at the waterline, grey faces and a grassy
    # top. Their edges stay close to the outline, where the walls are. They
    # are a model of their own because they cast shadows and the flat shore
    # does not: the shore would only shade itself, over the whole island.
    for outline in CLIFFS:
        cliff = m.uneven(outline, 2.2, 0.12)
        m.land(grow(cliff, 0.9), 0.75, -1.3, 0.8).paint("rockDark")
        m.land(cliff, CLIFF_TOP - 0.1, 0.6, 0.35).paint("rock")
        m.land(grow(cliff, -0.3), CLIFF_TOP, CLIFF_TOP - 0.2, 0.2).paint("grassDark")


@model("isle-green", "terrain")
def isle_green(m, v):
    lawn = m.uneven(LAWN, 2.4, 0.25)
    m.land(lawn, 0.45, 0, 0.45).paint("grass")
    # A raised terrace at the back, 0.7 m above the lawn.
    m.land(m.uneven(TERRACE, 2.4, 0.2), 1.15, 0.4, 0.5).paint("grassDark")
