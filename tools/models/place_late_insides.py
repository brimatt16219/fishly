"""
Two rooms of tasks 5.28 and 5.123.3: the Paintbox, the last ledge of the Godsdeep before
the Dormitory, and the cellar under the Moon Basin where the seven moons hang. Outlines
are in godsdeepInsides.json and moonInside.json, and what stands where in
packages/content/src/insides/paintbox.ts and moonInside.ts.
"""

import math

from insides import Room, model
from place_godsdeep_ledges import bedrock, cliff, shell, thing
from place_late_isles import disc

# --- The Paintbox --------------------------------------------------------------------------

COLOURS = ("coralRed", "coralOrange", "coralYellow", "meadow", "canvasBlue", "finViolet")
LIGHTS = ("coralPink", "mapleGold", "lampYellow", "springPale", "lampSky", "coralLavender")

shell(
    "deep-paintbox",
    bedrock(("porcelain", "ivoryCool", "paintWhite"), 2.3, 0.3),
    cliff("choirMid", "choirPale", "choirShade", "paintWhite", specks=COLOURS[:3]),
    stub="choirPale",
    under="choirShade",
    rim="paintWhite",
)


@thing("paint-jar", 6)
def paint_jar(m, v):
    """A jar as high as a door, tipped on its side by somebody small, and its paint still running out towards +z."""
    # The runnel: from its mouth to the basin.
    m.loft([[(-0.7, 0, 0.6), (0.7, 0, 0.6), (0.6, 0.1, 0.6), (-0.6, 0.1, 0.6)], [(-0.5, 0, 2.4), (0.5, 0, 2.4), (0.4, 0.07, 2.4), (-0.4, 0.07, 2.4)]]).paint(COLOURS[v])
    m.box(0.34, 0.04, 1.6).at(0.05, 0.08, 1.5).paint(LIGHTS[v])
    with m.group() as jar:
        m.lathe([(0.8, -0.2), (0.96, 0), (0.96, 1.5), (0.7, 1.8), (0.7, 2.0)], 10).paint("spongeGlass")
        m.lathe([(0.98, 0.3), (0.98, 1.1)], 10).paint(COLOURS[v])
        m.lathe([(0.8, 1.94), (0.8, 2.12)], 10).paint("woodPale")
        m.lathe([(0.56, 2.0), (0.56, 2.15)], 10).paint(COLOURS[v])
    jar.tilt(x=82).at(0, 0.86, -1.4)
    # A drip on its flank, and the lid, where it rolled to.
    m.box(0.3, 0.5, 0.1).at(0.86, 0.4, -0.2).paint(LIGHTS[v])
    m.lathe([(0.72, 0), (0.72, 0.16)], 10).at(1.5, 0, -1.2).paint("woodPale")
    m.lathe([(0.5, 0.14), (0.5, 0.2)], 10).at(1.5, 0, -1.2).paint(LIGHTS[v])
    m.stands(1.9, 2.6, z=-0.5)


@thing("paint-brush", 2)
def paint_brush(m, v):
    """A brush as long as a mast, stood in a pot to dry, its hair up."""
    a, b = ((COLOURS[4], LIGHTS[4]), (COLOURS[0], LIGHTS[0]))[v]
    m.lathe([(0.8, 0), (1.0, 0.8), (0.92, 1.2)], 9).paint("porcelain")
    m.lathe([(1.0, 0.5), (1.02, 0.7)], 9).paint(a)
    with m.group() as brush:
        m.lathe([(0.16, 0.4), (0.24, 2.4), (0.3, 4.2)], 7).paint("boxWoodLight")
        m.lathe([(0.34, 4.0), (0.4, 4.9)], 8).paint("brass")
        m.lathe([(0.4, 4.9), (0.6, 5.5), (0.44, 6.2), (0.04, 6.9)], 8).paint(a)
        m.lathe([(0.3, 6.35), (0.05, 6.98)], 8).paint(b)
    brush.tilt(z=8 if v else -8)
    m.stands(2.0)


@thing("paint-rack")
def paint_rack(m, v):
    """Eight brushes hung up to dry, by size, each with its number. The smallest is the most worn."""
    for x in (-1.7, 1.7):
        m.box(0.18, 2.6, 0.18).at(x, 0, -0.1).paint("boxWood")
    m.box(3.7, 0.18, 0.24).at(0, 2.5, -0.1).paint("boxWoodDark")
    for k in range(8):
        long = 2.1 - k * 0.22
        x = -1.45 + k * 0.42
        m.box(0.09, long * 0.6, 0.09).at(x, 2.5 - long * 0.6, 0.04).paint("boxWoodLight")
        m.box(0.13, 0.12, 0.12).at(x, 2.5 - long * 0.6 - 0.1, 0.04).paint("brass")
        m.pyramid(0.17, -long * 0.3, 0.15).at(x, 2.5 - long * 0.6 - 0.1, 0.04).paint((*COLOURS, "paintWhite", "inkIndigo")[k])
    for k in range(8):
        m.box(0.14, 0.03, 0.14).at(-1.4 + k * 0.4, 0, 0.5).paint((*COLOURS, "paintWhite", "inkIndigo")[k])
    m.stands(3.7, 0.5)


@thing("paint-dab", 3, sits="free")
def paint_dab(m, v):
    """A splash on the stone that nobody has wiped up: two colours, and what they make where they meet."""
    a, b, c = ((0, 2, 1), (2, 4, 3), (4, 0, 5))[v]
    for (x, z, r), k in zip(((-0.6, 0, 0.9), (0.6, 0.1, 0.8), (0, 0.05, 0.5)), (a, b, c)):
        m.land([(x + r * (1 + 0.16 * (i % 2)) * math.cos(i / 9 * math.tau), z + r * 0.8 * math.sin(i / 9 * math.tau)) for i in range(9)], 0.04 if k != c else 0.06, 0).paint(COLOURS[k])
    for x, z in ((1.6, 0.5), (-1.5, -0.6)):
        m.cylinder(0.16, 0.05, 6).at(x, 0, z).paint(COLOURS[a])


# --- Under the Moon Basin ---------------------------------------------------------------------

room = Room("moonInside.json", "moon-cellar", "inside-moon")
room.floor(bedrock(("nightIceDark", "nightIce", "slateViolet"), 1.7, 0.24), stub="fishSilver", under="nightDeep")
room.walls(cliff("nightViolet", "slateViolet", "nightDeep", "fishSilver", 2.4))


@model("moon-hook", "inside-moon", variants=7)
def moon_hook(m, v):
    """One of the seven on its hook: a coat stand of iron, a brass hook, and the moon hung up by its horn."""
    m.lathe([(0.5, 0), (0.16, 0.14), (0.09, 0.3), (0.08, 3.0)], 7).at(0, 0, -0.3).paint("iron")
    m.box(0.12, 0.12, 0.6).at(0, 2.94, -0.02).paint("brass")
    m.box(0.12, 0.2, 0.1).at(0, 2.94, 0.26).paint("brass")
    with m.group() as moon:
        disc(m, v + 1, 0.92, 0, 0.09, lie=False)
    moon.at(0, 1.96, 0.2)
    m.box(0.4, 0.26, 0.05).at(0, 0.62, -0.18).paint("woodPale")
    m.box(0.1 + 0.03 * v, 0.06, 0.03).at(0, 0.72, -0.14).paint("inkIndigo")
    m.light(0, 1.9, 0.28)
    m.stands(1.1, 0.9)


@model("moon-crate", "inside-moon")
def moon_crate(m, v):
    """A crate of straw, as deep as a moon is wide. FRAGILE, it says, and THIS WAY ROUND, on every side."""
    m.box(1.6, 0.1, 1.2).paint("plankDark")
    for z in (-0.6, 0.6):
        for y in (0.14, 0.44, 0.74):
            m.box(1.7, 0.24, 0.08).at(0, y, z).paint(("plank", "woodPale", "plank")[round(y * 3) % 3])
    for x in (-0.8, 0.8):
        for y in (0.14, 0.44, 0.74):
            m.box(0.08, 0.24, 1.2).at(x, y, 0).paint("plank")
    m.box(1.4, 0.7, 1.0).at(0, 0.08, 0).paint("wheat")
    for k in range(6):
        m.box(0.6, 0.06, 0.08).turn(k * 57).at(-0.4 + k * 0.16, 0.78, 0.2 * math.sin(k * 2)).paint("meadowGold")
    m.box(0.5, 0.3, 0.02).at(0.2, 0.42, 0.65).paint("paintRed")
    m.stands(1.8, 1.4)
