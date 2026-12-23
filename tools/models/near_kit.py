"""
What the scripts of the small places near home share (task 4.2): reading a
place's outlines, the sea floor round it, and laying things out along the
screen of the first camera, which looks from +x and +z.
"""

import json
import math
import os

from kit import grow

_PLACES = os.path.join(
    os.path.dirname(os.path.abspath(__file__)), "..", "..", "packages", "content", "src", "places"
)


def shapes(name):
    """The outlines of a place, as its file in packages/content/src/places has them."""
    with open(os.path.join(_PLACES, name + ".json"), encoding="utf-8") as file:
        return json.load(file)


def outline(corners):
    return [tuple(corner) for corner in corners]


def sea_floor(m, edge, near=2.0, far=6.0, shallow="seabed", deep="seabedDeep"):
    """The bottom falling away round an islet, so the water shows bands of depth."""
    m.land(grow(edge, near), -1.1, -2.6, 4.5).paint(shallow)
    m.land(grow(edge, near + far), -2.6, -6.5, 9).paint(deep)


def ring(radius, count, turn=0.0, squash=1.0):
    """Corners round a circle, as an outline."""
    return [
        (
            radius * math.cos(turn + i / count * math.tau),
            radius * squash * math.sin(turn + i / count * math.tau),
        )
        for i in range(count)
    ]


def moved(corners, x, z, scale=1.0):
    return [(x + cx * scale, z + cz * scale) for cx, cz in corners]
