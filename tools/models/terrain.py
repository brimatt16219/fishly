"""
The ground itself. Each piece of land is a model like any other, so an island
is built the same way as a barrel.

The demo island, Lanternquay's first corner, comes in two pieces so that the
game can tell beach from grass: `isle-shore` is the sand, the rocky headland
and the sea floor, with its origin at the sea's surface; `isle-green` is the
grass, and stands on the sand, 0.5 m above the sea.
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
    _LAND = {
        name: [tuple(corner) for corner in outline]
        for name, outline in json.load(_file)["land"].items()
    }

SAND = _LAND["sand"]
HEADLAND = _LAND["headland"]
LAWN = _LAND["lawn"]
TERRACE = _LAND["terrace"]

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
