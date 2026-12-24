"""
The kit ground (tasks 5.65.1 and 5.65.2): four small isles, one for each
climate of plants, and the sea floor under a street of wrecks, to look at the
kits on in the game. No player ever sees it. Its outlines are in
packages/content/src/places/kitGround.json and what stands on it in
kitGround.ts beside it.
"""

import math

from kit import grow, model
from near_kit import outline, sea_floor, shapes

_SHAPE = shapes("kitGround")
SAND, GROUND, RAISED = _SHAPE["sand"], _SHAPE["ground"], _SHAPE["raised"]
# What each is made of: its shore, its ground, what lies on that in patches, and its way.
COLOURS = {
    "steam": ("peat", "mossBlueDark", ("mossBlue", "steamDark"), "leafLitterDark"),
    "dawn": ("ashDark", "fenMoss", ("dawnFrondDark", "leafLitterDark"), "leafLitter"),
    "glim": ("belowRock", "glimMoss", ("inkIndigo", "serpentMid"), "glimMossTop"),
    "shore": ("lagoonSand", "sand", ("lagoonSand", "shoreDry"), "ivoryWarm"),
}


def patch(m, x, z, rx, rz, y, colour):
    corners = [(x + rx * math.cos(i / 9 * math.tau) * m.between(0.8, 1.1), z + rz * math.sin(i / 9 * math.tau) * m.between(0.8, 1.1)) for i in range(9)]
    m.land(corners, y + 0.012, y - 0.1, 0).paint(colour)


def isle(name):
    shape = _SHAPE["isles"][name]
    shore, ground, patches, way = COLOURS[name]

    @model("isle-kit-ground-" + name, "islet-kit-ground-" + name, sits="water")
    def build(m, v):
        x0 = shape["x"]
        with m.group() as whole:
            edge = outline(shape["shore"])
            m.land(edge, SAND, -1.1, 2.0).paint(shore)
            sea_floor(m, edge)
            m.land(outline(shape["top"]), GROUND, SAND - 0.1, 0.5).paint(ground)
            for i, (x, z, rx, rz) in enumerate(((-9, 7, 4.2, 3.4), (5, -9, 5, 3), (9, 8, 3.6, 3.2), (-8, -8, 4, 3.2), (0, 8.5, 3.4, 2.6))):
                patch(m, x, z, rx, rz, GROUND, patches[i % 2])
            # The way through, from one isle to the next.
            m.land([(-14.6, -1.3), (-5, -1.7), (5, -1.2), (14.6, -1.4), (14.6, 1.4), (4, 1.3), (-6, 1.8), (-14.6, 1.3)], GROUND + 0.02, GROUND - 0.1, 0).paint(way)
            if name == "dawn":
                # Where the light ends: ash from there on, and the line itself.
                m.land([(1.6, -13.6), (12.6, -12.6), (14.4, -3), (14.6, 6), (11.6, 12.8), (2.6, 13.4), (3.2, 5), (2.2, -4)], GROUND + 0.03, GROUND - 0.1, 0).paint("ashWarm")
                line = [(1.6, -13.6), (2.2, -4), (3.2, 5), (2.6, 13.4)]
                m.land(line + [(x + 0.22, z) for x, z in reversed(line)], GROUND + 0.05, GROUND - 0.1, 0).paint("sunGold")
            if "raised" in shape:
                m.land(outline(shape["raised"]), RAISED, GROUND - 0.1, 0.05).paint("rustStoneDark")
                m.land(grow(outline(shape["raised"]), -0.05), RAISED + 0.01, RAISED - 0.1, 0).paint("mossBlueDark")
                patch(m, -2, -9.5, 6.4, 3.6, RAISED + 0.01, "leafLitterDark")
            if "pool" in shape:
                pool = outline(shape["pool"])
                m.land(grow(pool, 0.5), GROUND + 0.04, GROUND - 0.1, 0.2).paint("belowRock")
                m.land(pool, GROUND + 0.05, GROUND - 0.1, 0).paint("inkIndigo")
                m.land(grow(pool, -1.2), GROUND + 0.06, GROUND - 0.1, 0).paint("serpentDeep")
        whole.at(x0, 0, 0)


for _name in _SHAPE["isles"]:
    isle(_name)


@model("isle-kit-ground-wrecks", "islet-kit-ground-wrecks", sits="water")
def wrecks(m, v):
    """The bed of a dark harbour. A post marks its middle at the surface."""
    ring = [(80 + 19 * math.cos(i / 16 * math.tau), 18 * math.sin(i / 16 * math.tau)) for i in range(16)]
    m.land(ring, -2.4, -4.5, 4).paint("weedDark")
    m.land(grow(ring, 3), -4.5, -6.5, 8).paint("seabedDeep")
    m.cylinder(0.12, 2.6, 5).at(80, -2.4, 17.5).paint("wreckTar")
