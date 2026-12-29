"""
What stands in Crookgable (task 5.133): houses that lean on one another so that none of them
has to stand up, and the fronts of those that its streets lie on. Each storey is wider than the
one below it and turned a little further, the roofs are steep, and the smoke has a colour.
Lamps are purple or red, and which means what is nobody's business. Over all of it stands the
Tall Story, which is nine houses on top of each other, with one lamp in the highest window.
"""

import math

from kit import model
from kit_growth import blade, limb
from near_kit import ring

WOOD, DARK = "stormPlankDark", "bogWood"
#: Plaster, and the wood in it.
WALLS = ("stormPlankPale", "foundryBrick", "slateViolet", "bluffRockDark", "stormSlateLight")
TILES = ("giantHairDark", "roofDark", "glimCapDark", "stormSlateDeep", "foundryBrickDark")
PURPLE, RED = "paneViolet", "paneRose"
#: How high the wall is under each kind of street: the first, and those over it.
UNDER = (3.25, 3.4)


def of(part, name, variants=1, sits="ground"):
    return model("gable-" + name, "islet-crookgable-" + part, variants=variants, sits=sits)


def window(m, x, y, z, wide=0.7, high=0.9, lit=True, bars=True):
    """A small window that faces +z, a hand's breadth proud of its wall."""
    m.box(wide + 0.2, high + 0.2, 0.08).at(x, y - 0.1, z + 0.02).paint(DARK)
    pane = m.box(wide, high, 0.06).at(x, y, z + 0.06).paint("windowLit" if lit else "stormSlateDeep")
    if lit:
        pane.use("window")
    if bars:
        m.box(0.07, high, 0.04).at(x, y, z + 0.1).paint(DARK)
        m.box(wide, 0.07, 0.04).at(x, y + high * 0.5, z + 0.1).paint(DARK)


def side_window(m, x, y, z, wide=0.7, high=0.9, lit=True):
    """A window in a side wall. The game is looked at from a corner, so a side is as much seen as a front."""
    with m.group() as pane:
        window(m, 0, 0, 0, wide, high, lit)
    pane.turn(90 if x > 0 else -90).at(x, y, z)


def shutters(m, x, y, z, wide=0.7, high=0.9, colour="glimCapDark"):
    m.box(wide + 0.16, high + 0.1, 0.08).at(x, y - 0.05, z + 0.03).paint(colour)
    m.box(0.05, high + 0.1, 0.04).at(x, y - 0.05, z + 0.08).paint(DARK)
    for up in (0.18, high - 0.24):
        m.box(wide + 0.06, 0.07, 0.04).at(x, y + up, z + 0.08).paint("iron")


def door(m, x, y, z, colour="foundryBrickDark", wide=1.0, high=1.9):
    m.box(wide + 0.3, high + 0.18, 0.12).at(x, y, z + 0.03).paint(DARK)
    m.box(wide, high, 0.08).at(x, y, z + 0.09).paint(colour)
    m.box(wide * 0.84, 0.08, 0.04).at(x, y + high * 0.3, z + 0.14).paint("iron")
    m.box(wide * 0.84, 0.08, 0.04).at(x, y + high * 0.76, z + 0.14).paint("iron")
    m.box(0.09, 0.09, 0.06).at(x + wide * 0.34, y + high * 0.5, z + 0.15).paint("brass")
    m.box(wide + 0.4, 0.14, 0.4).at(x, y, z + 0.2).paint("stormSlateLight")


def beams(m, x0, x1, y0, y1, z, colour=DARK, count=3, cross=True):
    """The timber in a wall that faces +z."""
    for y in (y0, y1 - 0.16):
        m.box(x1 - x0, 0.16, 0.1).at((x0 + x1) / 2, y, z + 0.03).paint(colour)
    for i in range(count + 1):
        m.box(0.16, y1 - y0, 0.1).at(x0 + 0.08 + (x1 - x0 - 0.16) * i / count, y0, z + 0.03).paint(colour)
    if cross:
        long, tall = (x1 - x0) / count, y1 - y0
        with m.group() as slope:
            m.box(0.13, math.hypot(long, tall) * 0.94, 0.08).at(0, -math.hypot(long, tall) * 0.47, 0).paint(colour)
        slope.tilt(z=-math.degrees(math.atan2(long, tall))).at(x0 + long / 2, (y0 + y1) / 2, z + 0.03)


def glow(m, x, y, z, colour=PURPLE, size=0.34, light=True):
    """A lamp of coloured glass, hung by its top."""
    m.box(size * 0.7, size * 0.2, size * 0.7).at(x, y - size * 1.5, z).paint("iron")
    m.box(size, size * 1.2, size).at(x, y - size * 1.35, z).paint(colour).use("lamp")
    m.pyramid(size * 1.5, size * 0.55, size * 1.5).at(x, y - size * 0.2, z).paint("iron")
    for a in (-1, 1):
        m.box(size * 0.12, size * 1.2, size * 0.12).at(x + a * size * 0.46, y - size * 1.35, z + size * 0.46).paint("iron")
    if light:
        m.light(x, y - size * 0.8, z)


def smoke(m, x, y, z, colour="glimCap"):
    """Smoke that has been given a colour for a reason. It leans the way the wind does."""
    for dx, up, r in ((0.05, 0.1, 0.2), (0.3, 0.42, 0.3), (0.78, 0.86, 0.38), (1.4, 1.2, 0.3)):
        m.ball(r).scale(1.2, 0.85, 1).at(x + dx, y + up, z).turn(dx * 90).paint(colour).use("leaves")


def stack_of(m, x, y, z, high=1.6, size=0.62, smoky=None):
    """A chimney that was straight when it was drawn."""
    for i in range(3):
        m.box(size, high / 3 + 0.02, size).at(x + 0.06 * math.sin(i * 2.1), y + high / 3 * i, z + 0.04 * i).turn(i * 7).paint(
            ("foundryBrick", "foundryBrickDark")[i % 2]
        )
    m.box(size + 0.2, 0.14, size + 0.2).at(x + 0.02, y + high, z + 0.06).turn(10).paint("stormSlateDark")
    m.cylinder(size * 0.26, 0.34, 6, top=size * 0.2).at(x + 0.02, y + high + 0.14, z + 0.06).paint("roof")
    if smoky:
        smoke(m, x + 0.02, y + high + 0.42, z + 0.06, smoky)


def roof(m, wide, high, deep, colour, y, over=0.35, gable=None):
    """A steep roof, its gable to the front and its ridge out of true, with a few tiles that are not its own."""
    w, d = wide / 2 + over, deep / 2 + over
    lean = wide * 0.07
    m.loft([
        [(-w, y - 0.12, z), (w, y - 0.12, z), (w * 0.42 + lean, y + high * 0.62, z), (lean, y + high, z), (lean - w * 0.42, y + high * 0.62, z)]
        for z in (-d, d)
    ]).paint(colour)
    # Its gable end, inside the edge of the tiles.
    m.loft([
        [(-w * 0.8, y, z), (w * 0.8, y, z), (lean + 0.04, y + high * 0.84, z), (lean - 0.04, y + high * 0.84, z)]
        for z in (d - 0.02, d + 0.05)
    ]).paint(gable or "stormPlankPale")
    m.box(0.12, high * 0.8, 0.07).at(lean, y, d + 0.05).paint(DARK)
    m.box(w * 1.0, 0.12, 0.07).at(lean * 0.5, y + high * 0.4, d + 0.05).paint(DARK)
    for i in range(4):
        side = 1 if i % 2 else -1
        with m.group() as tile:
            m.box(0.5, 0.06, 0.4).paint(("stormSlate", "slateViolet", "stormSlateLight")[i % 3])
        tile.tilt(z=side * -math.degrees(math.atan2(high * 0.62, w * 0.58))).at(
            side * w * 0.72 + lean * 0.4, y + high * 0.31, (-0.6 + 0.4 * i) * d * 0.7
        )


# --- The rows that the streets lie on --------------------------------------------------


@of("lanes", "front", 8)
def front(m, v):
    """
    One house of a row whose roof is somebody's street: only its front, for the rest is under
    their feet. The first four are as high as the lowest row, the others a hand higher.
    """
    high, kind = UNDER[v // 4], v % 4
    wall, wood = WALLS[(v * 2 + 1) % 5], (DARK, WOOD)[v % 2]
    wide = 7.24
    m.box(wide, high, 0.3).at(0, 0, 0.02).paint(wall)
    m.box(wide, 0.6, 0.12).at(0, 0, 0.2).paint("stormSlateDark")
    # An upper floor that comes out over the lane, on brackets.
    m.box(wide, high - 1.95, 0.2).at(0, 1.95, 0.24).paint(WALLS[(v * 2 + 3) % 5])
    beams(m, -wide / 2, wide / 2, 1.95, high, 0.34, wood, 5, cross=False)
    for x in (-3.4, -1.1, 1.2, 3.4):
        m.box(0.16, 0.34, 0.24).at(x, 1.64, 0.26).paint(wood)
    # The gutter, which is also the kerb of the street above. It has been trodden on.
    m.box(wide, 0.16, 0.62).at(0, high, 0.12).paint("stormSlateDark")
    m.box(wide - 0.3, 0.1, 0.16).at(0, high + 0.16, 0.36).turn(0.6 if v % 2 else -0.6).paint("foundryBrickDark")
    if kind == 0:
        door(m, -2.2, 0, 0.17, "glimCapDark")
        window(m, 0.3, 0.86, 0.17)
        shutters(m, 2.5, 0.86, 0.17, colour="foundryBrickDark")
        for x in (-2.1, 2.2):
            window(m, x, 2.3, 0.36, 0.8, 0.6)
        glow(m, -0.95, 2.0, 0.62, RED if v > 3 else PURPLE, 0.28)
    elif kind == 1:
        # A shop that is shut, and has been for as long as anybody will say.
        m.box(3.0, 1.2, 0.08).at(-1.4, 0.6, 0.2).paint("glimCapDark")
        for i in range(5):
            m.box(0.05, 1.2, 0.04).at(-2.6 + i * 0.6, 0.6, 0.25).paint(DARK)
        m.loft([[(-3.0, 1.9, 0.2), (0.2, 1.9, 0.2), (0.2, 1.84, 0.2), (-3.0, 1.84, 0.2)], [(-3.0, 1.5, 0.95), (0.2, 1.56, 0.95), (0.2, 1.5, 0.95), (-3.0, 1.44, 0.95)]]).paint("inkRed")
        door(m, 1.9, 0, 0.17, "clothNavy")
        window(m, -1.2, 2.3, 0.36, 0.8, 0.6)
        shutters(m, 1.3, 2.3, 0.36, 0.8, 0.6, "clothPurple")
    elif kind == 2:
        # An arch with a stair in it that goes down, and a grille over that.
        m.box(1.9, 1.7, 0.1).at(-1.7, 0, 0.17).paint("eye")
        for i in range(4):
            m.box(0.07, 1.7, 0.06).at(-2.4 + i * 0.46, 0, 0.24).paint("iron")
        for x in (-2.78, -0.62):
            m.box(0.28, 1.86, 0.2).at(x, 0, 0.2).paint("stormSlateLight")
        m.box(2.5, 0.26, 0.22).at(-1.7, 1.66, 0.2).paint("stormSlateLight")
        window(m, 1.0, 0.9, 0.17, 0.6, 0.7)
        window(m, 2.4, 0.9, 0.17, 0.6, 0.7, lit=False)
        for x in (-2.2, 0.1, 2.4):
            window(m, x, 2.3, 0.36, 0.6, 0.6, lit=x < 1)
    else:
        door(m, 0.2, 0, 0.17, "inkRed", 1.3)
        for x in (-2.4, 2.6):
            window(m, x, 0.8, 0.17, 0.9, 0.9)
        shutters(m, -2.3, 2.3, 0.36, 0.8, 0.6, "stormSlateDeep")
        window(m, 0.1, 2.3, 0.36, 0.8, 0.6)
        shutters(m, 2.4, 2.3, 0.36, 0.8, 0.6, "stormSlateDeep")
        # A pipe that comes down the whole of it, and is climbed.
        for y in range(3):
            m.box(0.16, high / 3 + 0.02, 0.16).at(3.3 + 0.05 * (y % 2), y * high / 3, 0.5).paint("verdigris")
    m.stands()


@of("lanes", "front-slim", 4)
def front_slim(m, v):
    """A house one window wide, for where the street above turns a corner. The first two are low, the others a hand higher."""
    high, wide = UNDER[v // 2], 3.6
    m.box(wide, high, 0.3).at(0, 0, 0.02).paint(WALLS[(v + 2) % 5])
    m.box(wide, 0.6, 0.12).at(0, 0, 0.2).paint("stormSlateDark")
    m.box(wide, high - 1.95, 0.2).at(0, 1.95, 0.24).paint(WALLS[(v * 2 + 1) % 5])
    beams(m, -wide / 2, wide / 2, 1.95, high, 0.34, DARK, 3, cross=False)
    if v % 2:
        door(m, -0.6, 0, 0.17, "clothPurple", 0.9)
        window(m, 0.95, 0.9, 0.17, 0.6, 0.8)
        shutters(m, 0.1, 2.3, 0.36, 0.9, 0.6, "inkRed")
    else:
        # Boxes that were put down for a moment, once.
        window(m, -0.8, 0.9, 0.17, 0.7, 0.8, lit=False)
        m.box(0.8, 0.7, 0.6).at(0.9, 0, 0.55).turn(8).paint(WOOD)
        m.box(0.6, 0.5, 0.5).at(0.8, 0.7, 0.5).turn(-14).paint("stormPlank")
        for x in (-0.8, 0.8):
            window(m, x, 2.3, 0.36, 0.6, 0.6)
    m.box(wide, 0.16, 0.62).at(0, high, 0.12).paint("stormSlateDark")
    m.stands()


@of("lanes", "chimney", 3)
def chimney(m, v):
    """What comes up through the pavement of a street that is a roof."""
    stack_of(m, 0, -0.05, 0, (1.3, 1.7, 1.0)[v], 0.7, ("glimCap", None, "inkRed")[v])
    if v == 1:
        m.cylinder(0.12, 0.8, 6).at(0.42, -0.05, 0.1).paint("iron")
        m.cone(0.24, 0.2, 6).at(0.42, 0.78, 0.1).paint("iron")
    m.stands(1.0)


@of("lanes", "gate")
def gate(m, v):
    """
    The front with no window in it. There is a door, if one knows where to put a thumb, and
    one red lamp over it, by which a purple thumb can be seen.
    """
    high, wide, mid = UNDER[0], 7.5, 1.1
    m.box(wide, high, 0.34).at(mid, 0, 0.02).paint("stormSlateDark")
    for i in range(16):
        m.box(m.between(0.7, 1.1), 0.34, 0.06).at(mid - 3 + (i % 5) * 1.5, 0.2 + (i // 5) * 0.84, 0.2).paint(
            ("stormSlate", "stormSlateDeep", "giantHairDark")[i % 3]
        )
    # Three windows, bricked up long ago.
    for x in (-1.6, 2.7, 4.1):
        m.box(0.9, 1.0, 0.07).at(x, 1.7, 0.2).paint("foundryBrickDark")
        m.box(1.1, 0.14, 0.14).at(x, 1.58, 0.22).paint("stormSlateLight")
    # The door: planks as dark as the wall, and in the middle of it a thumb's worth of purple.
    for x in (-0.95, 0.95):
        m.box(0.3, 2.3, 0.3).at(x, 0, 0.26).paint("stormSlateDeep")
    m.box(2.2, 0.3, 0.32).at(0, 2.3, 0.26).paint("stormSlateDeep")
    m.box(1.6, 2.3, 0.08).at(0, 0, 0.22).paint("nightDeep")
    for x in (-0.4, 0.0, 0.4):
        m.box(0.05, 2.3, 0.04).at(x, 0, 0.27).paint("eye")
    m.box(0.34, 0.34, 0.05).at(0.0, 1.2, 0.29).paint("iron")
    m.box(0.14, 0.18, 0.05).at(0.0, 1.28, 0.32).paint(PURPLE).use("lamp")
    m.box(1.7, 0.14, 0.5).at(0, 0, 0.4).paint("stormSlateLight")
    m.box(0.08, 0.08, 0.8).at(0, 2.86, 0.55).paint("iron")
    glow(m, 0, 2.86, 0.86, RED, 0.36)
    m.box(wide, 0.16, 0.62).at(mid, high, 0.12).paint("stormSlateDark")
    m.stands()


# --- Houses that stand by themselves ----------------------------------------------------

#: Half its width and depth on the ground, and how high each of its storeys is.
HOUSES = (
    ((3.4, 2.6), (2.5, 2.3)),
    ((3.0, 2.4), (2.4, 2.2, 1.9)),
    ((3.6, 2.6), (2.6, 2.2)),
    ((3.0, 2.8), (2.3, 2.1, 2.0)),
    ((3.4, 2.4), (2.5, 2.0)),
)


@of("quay", "house", 5)
def house(m, v):
    """
    A house that was given another floor whenever somebody needed to be out of sight. Each
    juts out over the one below and has turned a little on it.
    """
    (half, deep), floors = HOUSES[v]
    y = 0.0
    m.box(half * 2 - 0.1, 0.5, deep * 2 - 0.1).paint("stormSlateDark")
    for i, high in enumerate(floors):
        w, d = half - 0.28 + 0.2 * i, deep - 0.28 + 0.14 * i
        with m.group() as storey:
            m.box(w * 2, high, d * 2).paint(WALLS[(v + i * 2) % 5])
            beams(m, -w, w, 0.02 if i else 0.5, high, d, (DARK, WOOD)[(v + i) % 2], 4, cross=i > 0)
            for side in (-1, 1):
                m.box(0.1, 0.16, d * 2).at(side * w, high - 0.16, 0).paint(DARK)
                for z in (-d + 0.1, 0.0, d - 0.1):
                    m.box(0.12, high, 0.16).at(side * w, 0, z).paint(DARK)
                for z in (-d * 0.5, d * 0.5):
                    if (v * 2 + i + (z > 0) + (side > 0)) % 3:
                        side_window(m, side * w, high * 0.3 + (0.2 if i == 0 else 0), z, 0.7, 0.8, lit=(v + i + (z > 0)) % 4 > 0)
            if i == 0:
                at = (-1.5, 0.9, 1.6, -0.6, -1.7)[v]
                door(m, at, 0, d, ("inkRed", "clothNavy", "glimCapDark", "foundryBrickDark", "steamDark")[v])
                window(m, at + (1.9 if at < 0 else -1.9), 1.0, d, 0.8, 0.8)
            else:
                for k, x in enumerate((-w * 0.56, w * 0.5)):
                    if (v + i + k) % 3 == 1:
                        shutters(m, x, high * 0.3, d, 0.8, 0.9, ("clothPurple", "inkRed", "stormSlateDeep")[v % 3])
                    else:
                        window(m, x, high * 0.3, d, 0.8, 0.9)
                for x in (-w + 0.2, 0, w - 0.2):
                    m.box(0.18, 0.3, 0.3).at(x, -0.26, d - 0.12).paint(DARK)
        storey.at((0, 0.12, -0.1)[i], y, 0.06 * i).turn((0, 2.4, -3.4)[i] * (1 if v % 2 else -1))
        y += high
    top = half - 0.28 + 0.2 * len(floors)
    with m.group() as cap:
        roof(m, top * 2, (2.5, 2.9, 2.2, 3.1, 2.6)[v], (deep - 0.1) * 2, TILES[v], 0, gable=WALLS[(v + 1) % 5])
        window(m, top * 0.12, 0.5, deep + 0.34, 0.6, 0.7, bars=False)
    cap.at(0.05, y, 0.05).turn(2 if v % 2 else -2)
    stack_of(m, (-1, 1)[v % 2] * half * 0.52, y + 0.7, -deep * 0.3, 1.9, 0.6, ("glimCap", None, None, "inkRed", None)[v])
    if v in (1, 4):
        # A plank to next door. One end of it is nailed down.
        m.box(1.6, 0.1, 0.5).at(half * 0.9, y + 0.02, deep * 0.2).tilt(z=3).paint(WOOD)
    m.stands(half * 2, deep * 2)


@of("quay", "slim", 3)
def slim(m, v):
    """
    A house in a gap where there was no room for one: as wide as a bed is long, and as high as
    it had to be. It leans, but on nobody in particular.
    """
    half, deep = 1.75, 2.05
    floors = ((2.5, 2.2, 2.1), (2.4, 2.1, 2.0, 1.9), (2.6, 2.3))[v]
    y = 0.0
    m.box(half * 2 + 0.1, 0.5, deep * 2 + 0.1).paint("stormSlateDark")
    for i, high in enumerate(floors):
        w, d = half + 0.13 * i, deep + 0.08 * i
        with m.group() as storey:
            m.box(w * 2, high, d * 2).paint(WALLS[(v * 2 + i * 3 + 1) % 5])
            beams(m, -w, w, 0.02 if i else 0.5, high, d, (WOOD, DARK)[(v + i) % 2], 2, cross=i == 1)
            for side in (-1, 1):
                m.box(0.1, 0.16, d * 2).at(side * w, high - 0.16, 0).paint(DARK)
                for z in (-d + 0.1, d - 0.1):
                    m.box(0.1, high, 0.16).at(side * w, 0, z).paint(DARK)
                if i or v == 1:
                    side_window(m, side * w, high * 0.3 + (0.2 if i == 0 else 0), (0.4, -0.5)[(i + v) % 2], 0.7, 0.8)
            if i == 0:
                door(m, (-0.7, 0.6, 0)[v], 0, d, ("clothPurple", "inkRed", "clothNavy")[v], 0.9)
            elif (v + i) % 3 == 2:
                shutters(m, 0.1, high * 0.28, d, 0.9, 0.9, ("inkRed", "clothPurple", "stormSlateDeep")[v])
            else:
                for x in (-0.75, 0.75):
                    window(m, x, high * 0.28, d, 0.6, 0.9)
        storey.at(0.14 * i * (1 if v % 2 else -1), y, 0.05 * i).turn((0, -3, 4, -5)[i]).tilt(z=(0, 0.8, -0.8)[v] * i)
        y += high
    lean = 0.14 * len(floors) * (1 if v % 2 else -1)
    with m.group() as cap:
        roof(m, half * 2 + 0.7, (2.9, 2.4, 3.4)[v], deep * 2 + 0.4, TILES[(v * 2 + 1) % 5], 0, 0.3, WALLS[(v + 2) % 5])
        window(m, 0.2, 0.4, deep + 0.56, 0.5, 0.7, bars=False)
    cap.at(lean, y, 0.1).turn((3, -4, 2)[v])
    if v != 1:
        stack_of(m, lean + (0.9, 0, -0.9)[v], y + 0.6, -0.7, 2.1, 0.5, (None, None, "glimCap")[v])
    if v == 1:
        # What was thrown out of the top window has caught on the one below. It has been there since.
        m.box(0.7, 0.9, 0.05).at(0.8, y - 1.9, deep + 0.5).paint("inkRed").use("leaves")
        m.box(0.06, 0.06, 0.9).at(0.8, y - 1.0, deep + 0.3).paint(DARK)
    m.stands(half * 2 + 0.3, deep * 2 + 0.3)


@of("lanes", "bridge", 2)
def bridge(m, v):
    """
    A room over a lane, from one house to the next, for whoever lives in both under two names.
    One walks under it: its floor is higher than a hat.
    """
    long, low = 6.4, 2.95
    for x in (-long / 2 + 0.15, long / 2 - 0.15):
        for z in (-0.95, 0.95):
            m.box(0.22, low, 0.22).at(x, 0, z).paint(DARK)
        limb(m, [(x, low - 1.0, 0.95, 0.08), (x * 0.66, low + 0.05, 0.95, 0.08)], DARK, 4)
    m.box(long, 0.2, 2.4).at(0, low, 0).paint(DARK)
    with m.group() as rooms:
        m.box(long - 0.1, 1.9, 2.2).paint(WALLS[(1, 2)[v]])
        beams(m, -long / 2, long / 2, 0, 1.9, 1.1, (DARK, WOOD)[v], 4)
        for i, x in enumerate((-2.1, 0.0, 2.1)):
            (shutters if i == v * 2 else window)(m, x, 0.55, 1.1, 0.8, 0.8)
    rooms.at(0, low + 0.2, 0).tilt(z=(1.2, -1.4)[v])
    w = long / 2 + 0.2
    m.loft([
        [(x, low + 2.05, -1.5), (x, low + 2.05, 1.5), (x, low + 3.1 + up, 0.1), (x, low + 3.1 + up, -0.1)]
        for x, up in ((-w, 0.0), (0.0, -0.22), (w, 0.1))
    ]).paint(TILES[(1, 2)[v]])
    glow(m, (-0.9, 0.9)[v], low, 0.9, (RED, PURPLE)[v], 0.36)
    m.stands()


@of("lanes", "steps")
def steps(m, v):
    """A stair up to a door that was bricked up. The stair is still swept."""
    for i in range(6):
        m.box(0.52, 0.36 * (i + 1), 1.3).at(-1.5 + i * 0.5, 0, 0).paint(("stormSlateDark", "stormSlate")[i % 2])
        m.box(0.5, 0.05, 1.2).at(-1.5 + i * 0.5, 0.36 * (i + 1) - 0.02, 0).paint("stormSlateLight")
    m.box(1.5, 2.16, 1.3).at(1.9, 0, 0).paint("stormSlateDark")
    m.box(1.5, 0.06, 1.3).at(1.9, 2.16, 0).paint("stormSlateLight")
    m.box(1.6, 5.0, 0.3).at(1.9, 0, -0.78).paint("foundryBrick")
    m.box(1.0, 1.9, 0.08).at(1.9, 2.2, -0.62).paint("foundryBrickDark")
    m.box(1.3, 0.16, 0.14).at(1.9, 4.1, -0.6).paint("stormSlateLight")
    m.box(1.9, 0.16, 0.6).at(1.9, 5.0, -0.78).paint("stormSlateDark")
    m.box(0.06, 0.9, 0.06).at(2.6, 2.2, 0.6).paint("iron")
    m.box(1.5, 0.05, 0.05).at(1.9, 3.05, 0.6).paint("iron")
    glow(m, 1.05, 3.3, -0.4, PURPLE, 0.28, light=False)
    m.box(0.1, 0.9, 0.1).at(0.4, 0.0, 0.74).tilt(x=8, z=20).paint("woodPale")
    m.stands(4.6, 1.6, 0.5, -0.1)


@of("lanes", "line", 2, sits="air")
def line_over(m, v):
    """A line of washing from window to window, over a lane. Nobody has ever been seen to take it in."""
    long = 5.6
    for x in (-long / 2, long / 2):
        m.box(0.1, 0.1, 0.5).at(x, 4.5, 0).paint(DARK)
    limb(m, [(-long / 2, 4.55, 0.2, 0.025), (0, 4.2, 0.2, 0.025), (long / 2, 4.55, 0.2, 0.025)], "rope", 3)
    cloths = ("nightDeep", "clothPurple", "ivoryShade", "inkRed", "stormSlateDeep")
    for i in range(6):
        x = -2.2 + i * 0.86
        wide, tall = 0.36 + 0.24 * ((i + v) % 2), 0.6 + 0.2 * ((i * 2 + v) % 3)
        m.box(wide, tall, 0.05).at(x, 4.24 + 0.05 * x * x - tall, 0.2).paint(cloths[(i * 2 + v) % 5]).use("leaves")
    m.stands()


@of("quay", "watch-box")
def watch_box(m, v):
    """The box of the Watch, on the quay: striped, upright, and faced the wrong way since it was built."""
    m.box(3.2, 0.2, 2.8).paint("stormSlateLight")
    m.box(2.5, 2.5, 2.1).at(0, 0.2, 0).paint("clothNavy")
    for i in range(3):
        m.box(0.42, 2.5, 0.06).at(-0.84 + i * 0.84, 0.2, 1.06).paint("ivoryShade")
    m.box(1.0, 1.9, 0.08).at(0, 0.2, 1.1).paint("eye")
    m.box(0.5, 0.5, 0.06).at(-0.86, 1.5, 1.1).paint("windowLit").use("window")
    m.box(2.9, 0.18, 2.5).at(0, 2.7, 0).paint("clothNavy")
    m.pyramid(2.8, 1.3, 2.4).at(0, 2.88, 0).paint("stormSlateDeep")
    m.ball(0.14).at(0, 4.1, 0).paint("brass")
    # A lamp with a clear light: the only one in the town, and it is the Watch's.
    m.box(0.07, 0.07, 0.7).at(1.0, 2.5, 1.4).paint("iron")
    glow(m, 1.0, 2.5, 1.66, "lampPaper", 0.32)
    # The bill that asks for somebody: a hood, and nothing in it.
    m.box(0.62, 0.8, 0.04).at(1.27, 1.0, 0.3).turn(90).paint("lampPaper")
    m.box(0.3, 0.36, 0.05).at(1.29, 1.24, 0.3).turn(90).paint("nightDeep")
    m.box(0.16, 0.2, 0.05).at(1.31, 1.28, 0.3).turn(90).paint("eye")
    # The box for complaints, nailed to its back.
    m.box(0.5, 0.42, 0.3).at(-1.3, 0.9, -0.6).turn(90).paint("inkRed")
    m.box(0.3, 0.05, 0.05).at(-1.46, 1.2, -0.6).turn(90).paint("eye")
    m.stands(3.2, 2.8)


@of("quay", "tavern")
def tavern(m, v):
    """
    The tavern on the mole: long, low and warm, with a red lamp at its door, a gallery over
    it, and as many ways out as it has guests. Its front is +z.
    """
    m.box(12, 0.5, 8.6).paint("stormSlateDark")
    m.box(11.6, 2.9, 8.2).at(0, 0, 0).paint("foundryBrick")
    beams(m, -5.8, 5.8, 0.5, 2.9, 4.1, DARK, 7, cross=False)
    for side in (-1, 1):
        for z in (-2.4, 0.2, 2.6):
            side_window(m, side * 5.8, 1.0, z, 1.0, 1.0)
            side_window(m, side * 5.95, 3.6, z, 0.8, 0.9, lit=z != 0.2)
            m.box(0.12, 5.0, 0.18).at(side * 5.9, 0.4, z - 1.3).paint(DARK)
    door(m, 0, 0, 4.1, "inkRed", 1.5, 2.1)
    for x in (-4.6, -2.6, 2.6, 4.6):
        window(m, x, 1.0, 4.1, 1.1, 1.1)
    with m.group() as upper:
        m.box(11.9, 2.3, 7.6).paint("stormPlankPale")
        beams(m, -5.95, 5.95, 0, 2.3, 3.8, DARK, 8)
        for i, x in enumerate((-4.4, -1.5, 1.5, 4.4)):
            (window if i != 2 else shutters)(m, x, 0.7, 3.8, 0.9, 1.0)
    upper.at(0, 2.9, 0.1).turn(-0.8)
    # The gallery along the front, for whoever would rather see than be seen.
    m.box(12, 0.14, 1.0).at(0, 2.86, 4.5).paint(WOOD)
    m.box(12, 0.1, 0.1).at(0, 3.62, 4.94).paint(DARK)
    for i in range(13):
        m.box(0.08, 0.7, 0.08).at(-5.9 + i * 0.983, 2.96, 4.94).paint(DARK)
    for x in (-5.8, -1.3, 1.3, 5.8):
        m.box(0.2, 2.86, 0.2).at(x, 0, 4.86).paint(DARK)
    # Three gables to the front, none as high as its neighbour.
    for x, wide, high, colour in ((-3.9, 4.2, 2.5, "roofDark"), (0.1, 4.6, 3.3, "giantHairDark"), (4.1, 4.0, 2.2, "foundryBrickDark")):
        with m.group() as cap:
            roof(m, wide, high, 7.4, colour, 0, 0.2)
            window(m, 0.2, 0.6, 3.95, 0.7, 0.8, bars=False)
        cap.at(x, 5.2, 0.1)
    stack_of(m, -5.0, 5.6, -1.4, 2.4, 0.9, "inkRed")
    stack_of(m, 2.2, 6.2, -2.2, 1.9, 0.7)
    # Its sign: a hushed mouth, one finger over it.
    m.box(0.1, 0.1, 1.2).at(1.9, 3.5, 5.3).paint("iron")
    m.box(0.1, 1.1, 1.0).at(1.9, 2.3, 5.4).paint("inkRed")
    for side in (-1, 1):
        m.box(0.04, 0.16, 0.6).at(1.9 + side * 0.06, 2.72, 5.4).paint("oddRose")
        m.box(0.04, 0.7, 0.14).at(1.9 + side * 0.09, 2.44, 5.42).paint("ivoryLight")
    glow(m, -1.7, 2.7, 5.1, RED, 0.42)
    glow(m, 5.5, 2.7, 5.1, PURPLE, 0.36)
    m.stands(12, 8.8)


# --- Up on the roofs, and along the lanes ------------------------------------------------


@of("lanes", "lamp", 2)
def lamp(m, v):
    """A lamp on a crook. Purple: stay in. Red: come out. That is all anybody will tell you."""
    lean = (0.1, -0.14)[v]
    limb(m, [(0, 0, 0, 0.12), (lean, 1.5, 0, 0.09), (lean * 0.4, 2.7, 0, 0.08), (lean + 0.3, 3.2, 0, 0.06), (0.75, 3.1, 0, 0.05)], "iron", 5)
    m.cylinder(0.24, 0.2, 6).paint("stormSlateDeep")
    m.box(0.05, 0.2, 0.05).at(0.74, 2.94, 0).paint("iron")
    glow(m, 0.74, 2.96, 0, (PURPLE, RED)[v], 0.4)
    m.stands(0.4)


@of("lanes", "washing")
def washing(m, v):
    """A line of washing. All of it is black, or was somebody else's."""
    for x in (-2.4, 2.4):
        m.box(0.12, 2.5, 0.12).at(x, 0, 0).tilt(z=-3 if x < 0 else 3).paint(DARK)
        m.box(0.6, 0.08, 0.08).at(x, 2.3, 0).paint(DARK)
    m.box(4.8, 0.03, 0.03).at(0, 2.32, 0).paint("rope")
    for i, (x, wide, long, colour) in enumerate(((-1.8, 0.7, 1.0, "nightDeep"), (-1.0, 0.34, 0.8, "stormSlateDeep"), (-0.4, 0.6, 1.3, "clothPurple"), (0.5, 0.8, 0.9, "inkRed"), (1.3, 0.3, 0.6, "ivoryShade"), (1.8, 0.5, 1.1, "nightDeep"))):
        m.box(wide, long, 0.05).at(x, 2.32 - long, 0.02 * (i % 2)).paint(colour).use("leaves")
    m.stands(5.0, 0.3)


@of("lanes", "plank", sits="free")
def plank(m, v):
    """Four boards over five metres of nothing, with a rope to hold that comes away in the hand."""
    for i in range(4):
        m.box(0.4, 0.09, 5.3).at(-0.66 + i * 0.44, 0.0 + 0.012 * (i % 2), 0).turn((0.5, -0.4, 0.3, -0.6)[i]).paint((WOOD, "stormPlank")[i % 2])
    for z in (-2.5, 2.5):
        for x in (-0.95, 0.95):
            m.box(0.12, 1.1, 0.12).at(x, 0, z).paint(DARK)
    for x in (-0.95, 0.95):
        limb(m, [(x, 1.0, -2.5, 0.035), (x, 0.7, 0, 0.035), (x, 1.0, 2.5, 0.035)], "rope", 4)
    # The arch that it does not rest on any more.
    for z in (-1.5, 0, 1.5):
        m.box(1.86, 0.5, 0.2).at(0, -0.9, z).paint(DARK)
    m.stands()


@of("lanes", "weathercock")
def weathercock(m, v):
    """A cock on a pole. It points where the Watch is, and has never been wrong about the wind either."""
    m.box(0.36, 0.3, 0.36).paint("stormSlateDark")
    m.cylinder(0.05, 2.4, 5).at(0, 0.2, 0).paint("iron")
    m.box(1.0, 0.05, 0.05).at(0, 1.8, 0).paint("iron")
    m.box(0.05, 0.05, 1.0).at(0, 1.8, 0).paint("iron")
    m.ball(0.1).at(0, 2.3, 0).paint("brass")
    for outline, colour in (
        ([(-0.3, 2.6), (0.16, 2.56), (0.36, 2.86), (0.3, 3.04), (0.04, 2.86), (-0.24, 2.94)], "brass"),
        ([(-0.24, 2.7), (-0.2, 2.94), (-0.42, 3.24), (-0.66, 3.06), (-0.56, 2.8)], "crownGoldDark"),
    ):
        m.loft([[(x, y, z) for x, y in outline] for z in (-0.035, 0.035)]).paint(colour)
    m.box(0.16, 0.12, 0.06).at(0.3, 3.03, 0).paint("canvasRed")
    m.box(0.14, 0.07, 0.05).at(0.44, 2.92, 0).paint("lampYellow")
    m.stands(0.4)


@of("lanes", "roof-garden")
def roof_garden(m, v):
    """A trough of beans on canes, and a cabbage or two. What is under them is not beans."""
    m.box(3.2, 0.5, 1.2).paint(WOOD)
    m.box(3.0, 0.05, 1.0).at(0, 0.48, 0).paint("peat")
    for x in (-1.5, 0, 1.5):
        m.box(0.12, 0.56, 1.24).at(x, 0, 0).paint(DARK)
    for i in range(4):
        x = -1.2 + i * 0.5
        limb(m, [(x, 0.5, -0.2, 0.03), (x + 0.1, 2.0, 0.1, 0.02)], "reedStem", 4)
        for y in (0.8, 1.2, 1.6):
            m.ball(0.2).scale(1, 0.7, 0.8).at(x + 0.04 * y + 0.08 * (-1) ** i, y, 0.02 * y).paint(("shoreLeafDark", "shoreLeaf")[int(y * 5 + i) % 2]).use("leaves")
        m.box(0.05, 0.3, 0.05).at(x + 0.16, 0.9, 0.12).paint("clothPurple")
    for x in (0.86, 1.28):
        for a in range(5):
            t = a / 5 * math.tau
            blade(m, [(x, 0.5, 0.1), (x + 0.14 * math.sin(t), 0.66, 0.1 + 0.14 * math.cos(t)), (x + 0.24 * math.sin(t), 0.6, 0.1 + 0.24 * math.cos(t))], [0.1, 0.14, 0], "shoreBlue", 0.2)
    m.stands(3.2, 1.2)


@of("lanes", "stall", 2)
def stall(m, v):
    """A board on two barrels under a black cloth. It can be a roof again in the time it takes to cough."""
    cloth, lit = (("nightDeep", PURPLE), ("inkRed", RED))[v]
    for x in (-1.0, 1.0):
        m.lathe([(0.28, 0), (0.34, 0.4), (0.28, 0.8)], 8).at(x, 0, 0.1).paint("wreckHull")
        m.cylinder(0.33, 0.06, 8).at(x, 0.2, 0.1).paint("iron")
    m.box(2.8, 0.1, 0.9).at(0, 0.8, 0.12).paint(WOOD)
    for x in (-1.3, 1.3):
        m.box(0.1, 2.4, 0.1).at(x, 0, -0.5).paint(DARK)
        m.box(0.1, 2.0, 0.1).at(x, 0, 0.55).paint(DARK)
    m.loft([[(-1.45, 2.4, -0.6), (1.45, 2.36, -0.6), (1.45, 2.44, -0.6), (-1.45, 2.48, -0.6)], [(-1.45, 1.96, 0.7), (1.45, 2.0, 0.7), (1.45, 2.08, 0.7), (-1.45, 2.04, 0.7)]]).paint(cloth)
    for i in range(5):
        m.box(0.5, 0.2, 0.04).at(-1.16 + i * 0.58, 1.8 + 0.03 * (i % 2), 0.7).paint((cloth, "stormSlateDeep")[i % 2])
    # What is on it. Turned so that nobody can read it.
    for i, (x, colour) in enumerate(((-1.0, "glassGreen"), (-0.7, "brass"), (0.3, "clothPurple"), (0.6, "oddRose"), (1.0, "glassPale"))):
        if (i + v) % 2:
            m.lathe([(0.09, 0), (0.09, 0.2), (0.04, 0.3)], 6).at(x, 0.9, 0.2).paint(colour)
        else:
            m.box(0.26, 0.18, 0.22).at(x, 0.9, 0.16).turn(20 * i).paint(colour)
    glow(m, (-0.8, 0.8)[v], 1.98, 0.3, lit, 0.26)
    m.stands(2.8, 1.2)


@of("slates", "cistern")
def cistern(m, v):
    """The rim of the roof cistern, the pipe that fills it, and a board that says how deep. It lies."""
    count = 12
    points = [(4.75 * math.sin(i / count * math.tau), 3.95 * math.cos(i / count * math.tau)) for i in range(count)]
    for i, ((ax, az), (bx, bz)) in enumerate(zip(points, points[1:] + points[:1])):
        long = math.hypot(bx - ax, bz - az)
        m.box(long + 0.1, 0.3, 0.5).at((ax + bx) / 2, 0, (az + bz) / 2).turn(math.degrees(math.atan2(-(bz - az), bx - ax))).paint(
            ("stormSlateLight", "stormSlateTop")[i % 2]
        )
    limb(m, [(-4.6, 0, -3.4, 0.16), (-4.5, 1.7, -3.2, 0.16), (-3.4, 1.9, -2.6, 0.15), (-2.8, 1.5, -2.2, 0.14)], "verdigris", 6)
    m.box(0.1, 1.5, 0.1).at(4.6, 0, -2.6).paint(DARK)
    m.box(0.9, 0.5, 0.08).at(4.6, 1.1, -2.54).tilt(z=5).paint(WOOD)
    m.box(0.5, 0.08, 0.04).at(4.6, 1.32, -2.48).tilt(z=5).paint("ivoryShade")
    m.stands()


@of("slates", "slates")
def slate_pile(m, v):
    """What Corvin Slatter works from: slates by the dozen, a hammer, and shoes, all of them left ones."""
    for x, count in ((-0.5, 7), (0.1, 5)):
        for i in range(count):
            m.box(0.52, 0.07, 0.8).at(x + 0.02 * (i % 3), i * 0.08, -0.05).turn(4 * (i % 3) - 4).paint(("stormSlate", "slateViolet", "stormSlateLight")[i % 3])
    m.box(0.5, 0.4, 0.5).at(0.62, 0, 0.1).paint(WOOD)
    for i, (x, z, turn, colour) in enumerate(((0.54, 0.0, 10, "wreckTar"), (0.72, 0.16, 70, "foundryBrick"), (0.55, 0.28, -40, "clothNavy"), (0.3, 0.48, 20, "bogWood"))):
        y = 0.4 if i < 3 else 0
        with m.group() as shoe:
            m.box(0.12, 0.1, 0.3).paint(colour)
            m.box(0.12, 0.2, 0.12).at(0, 0, -0.08).paint(colour)
        shoe.at(x, y, z).turn(turn)
    m.box(0.05, 0.05, 0.5).at(-0.5, 0.58, 0).turn(30).paint("plank")
    m.box(0.2, 0.1, 0.1).at(-0.38, 0.57, 0.2).turn(30).paint("iron")
    m.stands(1.8, 1.2)


# --- The Vats ------------------------------------------------------------------------------


@of("vats", "vat", 3)
def vat(m, v):
    """A vat of dye as wide as a room, and its steam, which is the same colour and gets about."""
    colour, bright = (("clothPurple", PURPLE), ("inkRed", RED), ("nightDeep", "nightViolet"))[v]
    m.lathe([(1.7, 0), (1.95, 0.5), (1.95, 1.0), (1.8, 1.5)], 12).paint("wreckHull")
    for y, r in ((0.2, 1.86), (1.16, 1.96)):
        m.cylinder(r, 0.14, 12).at(0, y, 0).paint("iron")
    m.cylinder(1.68, 0.03, 12).at(0, 1.5, 0).paint(colour)
    m.cylinder(1.1, 0.03, 10).at(0.2, 1.525, 0.1).paint(bright).use("glow")
    for i in range(3):
        a = i * 2.1 + v
        m.ball(0.16).at(0.8 * math.sin(a), 1.44, 0.8 * math.cos(a)).paint(bright)
    # A pole over it with a cloth half out.
    for x in (-1.75, 1.75):
        m.box(0.12, 2.9, 0.12).at(x, 0, -0.5).paint(DARK)
    m.box(3.7, 0.1, 0.1).at(0, 2.8, -0.5).paint(DARK)
    for x, long in ((-0.8, 1.2), (0.1, 1.0), (0.9, 1.25)):
        m.box(0.7, long, 0.05).at(x, 2.8 - long, -0.5).paint(colour if x < 0.5 else bright)
    m.box(0.6, 0.5, 0.6).at(1.3, 0, 1.6).paint(WOOD)
    m.light(0, 1.9, 0)
    m.stands(4, 4)


@model("gable-parcel", "quests")
def parcel(m, v):
    """A parcel nobody is to ask about. It is leaking."""
    m.box(0.56, 0.36, 0.42).paint("lampPaper")
    m.box(0.58, 0.38, 0.05).paint("rope")
    m.box(0.05, 0.38, 0.44).paint("rope")
    m.box(0.16, 0.06, 0.06).at(0, 0.38, 0).turn(40).paint("rope")
    m.box(0.12, 0.12, 0.03).at(0.16, 0.12, 0.21).paint("inkRed")
    m.land([(0.2, 0.1), (0.5, 0.16), (0.44, 0.44), (0.1, 0.4)], 0.025, 0.0).paint("paneViolet")


# --- The Tall Story --------------------------------------------------------------------------


@of("story", "tall-story")
def tall_story(m, v):
    """
    Nine houses, one on top of the other. Each was built by somebody who wanted to see over
    the last, and no two of them agree which way is up. In the window at the very top there is
    a lamp, and there is no stair to it.
    """
    y = 0.0
    m.box(14.8, 0.8, 12).paint("stormSlateDark")
    # Width, depth, height, aside, turn and lean of each, from the ground.
    storeys = (
        (13.6, 10.8, 3.6, 0, 0, 0),
        (12.2, 9.6, 3.0, 0.7, 4, 0),
        (12.8, 9.0, 2.6, -0.7, -5, 1.5),
        (9.8, 7.8, 3.2, 0.8, 7, -2),
        (10.6, 7.2, 2.4, 1.7, -4, 2.5),
        (7.8, 6.4, 2.8, 0.5, 9, -3),
        (8.4, 5.8, 2.2, -0.9, -7, 2),
        (5.6, 4.8, 2.6, -0.8, 6, -3.5),
        (4.2, 3.8, 2.4, 0.1, -9, 4),
    )
    for i, (wide, deep, high, aside, turn, lean) in enumerate(storeys):
        w, d = wide / 2, deep / 2
        with m.group() as one:
            m.box(wide, high, deep).paint(WALLS[(i * 3 + 1) % 5])
            beams(m, -w, w, 0, high, d, (DARK, WOOD)[i % 2], max(3, round(wide / 1.7)), cross=i % 2 == 1)
            for side in (-1, 1):
                m.box(0.12, high, 0.2).at(side * w, 0, d * 0.3).paint(DARK)
                m.box(0.12, 0.18, deep).at(side * w, high - 0.18, 0).paint(DARK)
                spots = max(1, round(deep / 2.8))
                for k in range(spots + 1):
                    m.box(0.12, high, 0.16).at(side * w, 0, -d + 0.1 + (deep - 0.2) * k / spots).paint(DARK)
                    if k < spots and i < 8 and (i * 2 + k + (side > 0)) % 4 and not (i == 4 and side > 0 and k == 1):
                        side_window(m, side * w, high * 0.28 + (0.3 if i == 0 else 0), -d + deep * (k + 0.5) / spots, 0.8, 1.0, lit=(i + k) % 5 != 3)
            # A skirt of tiles where the next one was put on without asking.
            m.loft([
                [(-w - 0.5, high - 0.05, -d - 0.4), (w + 0.5, high - 0.05, -d - 0.4), (w + 0.5, high - 0.05, d + 0.5), (-w - 0.5, high - 0.05, d + 0.5)],
                [(-w * 0.8, high + 0.55, -d * 0.8), (w * 0.8, high + 0.55, -d * 0.8), (w * 0.8, high + 0.55, d * 0.8), (-w * 0.8, high + 0.55, d * 0.8)],
            ]).paint(TILES[(i * 2 + 1) % 5])
            if i == 0:
                door(m, 0, 0.1, d, "nightDeep", 1.7, 2.3)
                for x in (-5.0, -2.9, 2.9, 5.0):
                    window(m, x, 1.2, d, 1.0, 1.3)
            elif i < 8:
                count = max(2, round(wide / 2.6))
                for k in range(count):
                    x = -w + wide * (k + 0.5) / count
                    if i == 6 and k == 2:
                        continue
                    if (i * 5 + k * 3) % 4 == 1:
                        shutters(m, x, high * 0.28, d, 0.9, 1.0, ("clothPurple", "inkRed", "stormSlateDeep")[(i + k) % 3])
                    elif (i + k) % 5 != 4:
                        window(m, x, high * 0.28, d, 0.9, 1.0)
            if i in (2, 4, 6):
                # A balcony, a chimney out of the side, or both.
                side = 1 if i == 4 else -1
                m.box(1.4, 0.12, 1.2).at(side * (w - 1.0), 0.3, d + 0.6).paint(WOOD)
                m.box(1.4, 0.08, 0.08).at(side * (w - 1.0), 1.0, d + 1.14).paint(DARK)
                for x in (-0.65, 0, 0.65):
                    m.box(0.07, 0.7, 0.07).at(side * (w - 1.0) + x, 0.36, d + 1.14).paint(DARK)
                limb(m, [(-side * w, high * 0.4, 0, 0.26), (-side * (w + 0.8), high * 0.5, 0, 0.24), (-side * (w + 0.9), high + 1.6, 0, 0.2)], "iron", 6)
            if i in (1, 3, 5):
                # Its own gable, which was the front of a roof until somebody built on that. The next house has it in the ribs.
                gx, gw = (w * 0.46, 3.4 - i * 0.22) if i % 4 == 1 else (-w * 0.44, 3.2 - i * 0.2)
                with m.group() as gable:
                    roof(m, gw, gw * 0.72, 1.5, TILES[(i * 2 + 1) % 5], 0, 0.28, WALLS[(i + 3) % 5])
                    window(m, gw * 0.07, 0.3, 1.0, 0.6, 0.7, bars=False)
                gable.at(gx, high + 0.02, d - 0.35)
            if i == 4:
                # A room that did not fit, so it hangs outside, and a door beside it that opens on the air.
                m.box(2.0, 1.7, 1.2).at(w + 0.6, 0.45, 0.8).paint(WALLS[0])
                m.box(1.3, 0.14, 1.4).at(w + 0.85, 0.32, 0.8).paint(DARK)
                window(m, w + 0.75, 0.9, 1.4, 0.7, 0.8)
                m.pyramid(2.4, 1.1, 1.7).at(w + 0.6, 2.15, 0.8).paint(TILES[4])
                limb(m, [(w - 0.1, -1.2, 0.9, 0.12), (w + 1.3, 0.35, 0.9, 0.12)], DARK, 4)
            if i == 6:
                door(m, w * 0.62, 0.1, d, "inkRed", 0.8, 1.6)
        one.at(aside, y, 0).turn(turn).tilt(z=lean)
        y += high
    # The top window: the lamp fills all of it, and can be seen from the next island.
    with m.group() as top:
        m.box(1.9, 1.7, 0.1).at(0, 0.5, 1.92).paint(DARK)
        m.box(1.6, 1.4, 0.1).at(0, 0.65, 1.98).paint(RED).use("lamp")
        m.box(0.1, 1.4, 0.05).at(0, 0.65, 2.04).paint(DARK)
        # And out of its two sides, so that it burns towards every shore but one.
        for side in (-1, 1):
            m.box(0.1, 1.5, 1.7).at(side * 2.12, 0.55, 0).paint(DARK)
            m.box(0.1, 1.2, 1.4).at(side * 2.17, 0.7, 0).paint(RED).use("lamp")
        roof(m, 4.4, 3.6, 4.0, "glimCapDark", 2.5, 0.5, "stormPlankPale")
        m.cylinder(0.05, 1.6, 5).at(0.3, 5.9, 0).paint("iron")
        m.ball(0.16).at(0.3, 7.3, 0).paint("brass")
        m.light(0, 1.4, 2.2)
    top.at(0.1, y - 2.4, 0).turn(-9).tilt(z=4)
    # Its props: whoever lives next to it has put a beam against it, to be on the safe side.
    limb(m, [(-7.2, 0, 4.6, 0.22), (-5.6, 9.8, 3.2, 0.2)], DARK, 5)
    limb(m, [(7.2, 0, 4.4, 0.22), (5.8, 12.0, 2.6, 0.2)], DARK, 5)
    # Ladders from one balcony to the next, for whoever may not use the stairs, and lamps where one would trip.
    for x, low, high, z in ((-5.2, 6.7, 12.5, 5.5), (4.7, 15.0, 20.2, 4.5)):
        for side in (-0.26, 0.26):
            limb(m, [(x + side, low, z, 0.05), (x + side + 0.5, high, z - 1.1, 0.05)], "woodPale", 4)
        for k in range(int((high - low) / 0.6)):
            t = (k + 0.5) * 0.6 / (high - low)
            m.box(0.56, 0.07, 0.07).at(x + 0.5 * t, low + (high - low) * t, z - 1.1 * t).paint("woodPale")
    # Its washing goes from the fifth house to a pole, and has been up there longer than the sixth.
    limb(m, [(-3.6, 15.4, 4.0, 0.03), (-6.0, 13.9, 4.4, 0.03), (-8.2, 14.2, 4.6, 0.03)], "rope", 3)
    limb(m, [(-5.6, 9.6, 3.6, 0.1), (-8.2, 14.4, 4.6, 0.08)], DARK, 4)
    for k, (x, up, colour) in enumerate(((-4.6, 14.8, "inkRed"), (-5.5, 14.1, "ivoryShade"), (-6.5, 13.9, "nightDeep"), (-7.4, 14.0, "clothPurple"))):
        m.box(0.6, 0.8 + 0.2 * (k % 2), 0.05).at(x, up - 0.95 - 0.2 * (k % 2), 4.3).paint(colour).use("leaves")
    for x, up, z, colour in ((5.9, 9.3, 5.4, PURPLE), (-4.0, 19.0, 4.2, RED), (3.9, 21.6, 3.7, PURPLE)):
        m.box(0.07, 0.07, 1.0).at(x, up, z - 0.45).paint("iron")
        glow(m, x, up, z, colour, 0.42, light=False)
    smoke(m, 6.9, 10.9, 0, "glimCap")
    smoke(m, -4.4, 16.4, 0, "glimCap")
    smoke(m, 4.1, 21.5, 0, "inkRed")
    glow(m, 1.6, 3.2, 6.2, PURPLE, 0.44)
    m.stands(14.8, 12)


__all__ = ["DARK", "PURPLE", "RED", "WALLS", "WOOD", "glow", "of", "ring", "window"]
