"""
Kettle Rock (task 4.2): a kettle of black stone as wide as a house, half sunk
in the sea, and the hut of a smith who has retired. Its outlines are in
packages/content/src/places/kettleRock.json and where everything stands is in
kettleRock.ts beside it. What boils and steams is the page's
(apps/client/src/isles/Kettle.ts).
"""

import math

from kit import grow, model
from near_kit import outline, ring, sea_floor, shapes

_SHAPE = shapes("kettleRock")
GROUP = "islet-kettle-rock"
ROCK = 0.6
OUTER, INNER = _SHAPE["kettle"]["outer"], _SHAPE["kettle"]["inner"]
# The ledge and the water over the foot of the kettle, which stands on the rock.
LEDGE, WATER = 0.9, 0.76


def kettle(name, variants=1, sits="ground"):
    return model(name, GROUP, variants=variants, sits=sits)


def hoop(m, near, far, low, high, sides, colours, spread=0.0, turn=0.0):
    """A ring of blocks from one radius to another, each with its own colour."""
    for i in range(sides):
        a, b = turn + i / sides * math.tau, turn + (i + 1) / sides * math.tau
        spot = lambda r, angle, y: (r * math.cos(angle), y, r * math.sin(angle))
        m.loft(
            [
                [spot(near, a, low), spot(near, b, low), spot(far + spread, b, low), spot(far + spread, a, low)],
                [spot(near, a, high), spot(near, b, high), spot(far, b, high), spot(far, a, high)],
            ]
        ).paint(colours[i % len(colours)])


@kettle("isle-kettle-rock", sits="water")
def isle_kettle_rock(m, v):
    rock = m.uneven(outline(_SHAPE["land"]["rock"]), 2.0, 0.24)
    m.land(grow(rock, 0.5), 0.2, -1.4, 0.9).paint("belowRock")
    m.land(rock, ROCK, 0.1, 0.25).paint("clothGrey")
    # Where the ash has blown, and where feet have worn it pale.
    for x, z, across, deep, colour in (
        (-8.4, 3.4, 3.4, 2.4, "rockDark"), (1.8, 5.4, 4.2, 1.2, "rockDark"), (-3.4, 2.8, 2.4, 1.4, "rockDark"),
        (-7.6, -5.4, 3.0, 2.0, "iron"), (7.4, 2.4, 2.6, 2.0, "iron"),
    ):
        patch = m.uneven([(x + px * across, z + pz * deep) for px, pz in ring(1, 9)], 9, 0.22)
        m.land(patch, ROCK + 0.02, ROCK - 0.1, 0.08).paint(colour)
    sea_floor(m, rock, 1.8, 4, "dropRock", "dropRock")


@kettle("isle-kettle-body")
def isle_kettle_body(m, v):
    """The kettle: a round black side, a ledge to walk, and the pool in bands of colour as a hot spring has them."""
    turn = math.pi / 20
    hoop(m, INNER, OUTER + 0.1, 0.0, LEDGE, 20, ("clothGrey", "iron"), spread=0.75, turn=turn)
    # The ledge is worn paler, and a rim of copper runs round its outer edge.
    hoop(m, INNER + 0.32, OUTER - 0.22, LEDGE - 0.05, LEDGE + 0.02, 20, ("rockDark", "rockDark", "dropRock"), turn=turn)
    hoop(m, OUTER - 0.2, OUTER + 0.12, LEDGE - 0.12, LEDGE + 0.05, 20, ("kilnBrick",), turn=turn)
    # Lime, left where the water has been, and the water's own colours.
    hoop(m, INNER - 0.02, INNER + 0.32, LEDGE - 0.4, LEDGE + 0.04, 16, ("ivoryLight", "moonWhite", "ivoryLight"), turn=math.pi / 16)
    for radius, y, colour in (
        (INNER, WATER - 0.05, "emberFilm"), (3.75, WATER - 0.04, "emberMid"), (3.1, WATER - 0.032, "poolMint"),
        (2.5, WATER - 0.024, "poolTurquoise"), (1.55, WATER - 0.016, "poolDeep"),
    ):
        m.land(m.uneven(ring(radius, 16, math.pi / 16), 9, 0.0 if radius == INNER else 0.16), y, y - 0.3).paint(colour)
    # Something under it keeps it hot: light in the cracks round its foot.
    for i in range(9):
        a = 0.35 + i * 0.7
        r = OUTER + 0.74
        m.box(0.62 if i % 2 else 0.4, 0.09, 0.2).at(r * math.cos(a), 0.0, r * math.sin(a)).turn(90 - math.degrees(a)).paint(
            "coralOrange"
        ).use("flame")


@kettle("kettle-steps")
def kettle_steps(m, v):
    """Up onto the ledge, its top at the back."""
    for i in range(4):
        high = LEDGE - i * 0.22
        m.box(2.3, high, 0.5).at(0, 0, 0.05 + i * 0.45).paint("rockDark" if i % 2 else "dropRock")
    for x in (-1.25, 1.25):
        m.box(0.24, 0.6, 1.7).at(x, 0, 0.7).paint("iron")
        m.box(0.3, 0.12, 1.76).at(x, 0.58, 0.7).paint("kilnBrick")


@kettle("kettle-handle", sits="ground")
def kettle_handle(m, v):
    """The handle, over the whole of it, with a wooden grip nobody has the hand for."""
    across, high = 6.86, 5.3
    pieces = 16
    at = lambda k: (-across * math.cos(k / pieces * math.pi), high * math.sin(k / pieces * math.pi))
    for i in range(pieces):
        (x0, y0), (x1, y1) = at(i), at(i + 1)
        long = math.hypot(x1 - x0, y1 - y0) + 0.16
        lean = math.degrees(math.atan2(x1 - x0, y1 - y0))
        grip = 5 <= i <= 10
        wide = 0.86 if grip else 0.56
        m.box(wide, long, wide).tilt(z=-lean).at(x0, y0 + 0.02, 0).paint(
            ("plankDark" if i % 2 else "barrel") if grip else ("iron" if i % 3 else "clothGrey")
        )
    for i in (5, 11):
        x, y = at(i)
        m.ball(0.62, 1).at(x, y - 0.62, 0).paint("kilnBrick")
    for side in (-1, 1):
        m.box(1.25, 0.5, 1.25).at(side * across, 0, 0).paint("clothGrey")
        m.box(1.0, 0.8, 1.0).at(side * across, 0, 0).paint("iron")


@kettle("kettle-spout")
def kettle_spout(m, v):
    """The spout, reaching out over the sea along +z, limed white where the steam leaves it."""
    sides = 9
    line = ((0.0, -0.9, 1.2, 0), (0.55, 0.5, 1.02, 22), (1.5, 1.75, 0.82, 40), (2.6, 2.8, 0.68, 52), (3.35, 3.7, 0.6, 62))
    rings = []
    for y, z, r, lean in line:
        tilt = math.radians(lean)
        rings.append(
            [
                (
                    r * math.cos(k / sides * math.tau),
                    y + r * math.sin(k / sides * math.tau) * math.cos(tilt * 0.6),
                    z - r * math.sin(k / sides * math.tau) * math.sin(tilt * 0.6),
                )
                for k in range(sides)
            ]
        )
    for i, colour in enumerate(("clothGrey", "iron", "clothGrey", "iron")):
        m.loft([rings[i], rings[i + 1]]).paint(colour).cut_below(-0.12)
    # Its lip, and the dark inside.
    with m.group() as lip:
        m.cylinder(0.78, 0.26, sides).paint("kilnBrick")
        m.cylinder(0.72, 0.05, sides).at(0, 0.24, 0).paint("ivoryLight")
        m.cylinder(0.46, 0.05, sides).at(0, 0.27, 0).paint("eye")
    lip.at(0, 3.3, 3.62).tilt(x=52)


@kettle("kettle-lid")
def kettle_lid(m, v):
    """The lid, taken off long ago and leaned on a stone."""
    m.rock(0.75).at(-0.5, 0, -1.2).paint("iron")
    with m.group() as lid:
        m.lathe([(1.9, 0), (1.95, 0.18), (1.5, 0.42), (0.6, 0.58)], 14).paint("clothGrey")
        m.lathe([(1.97, 0.05), (1.98, 0.16)], 14).paint("kilnBrick")
        m.lathe([(0.22, 0.55), (0.42, 0.75), (0.42, 0.95), (0.2, 1.08)], 8).paint("barrel")
    lid.at(0, 0.52, 0.1).tilt(x=20)


@kettle("smith-hut")
def smith_hut(m, v):
    """One room, thick walls, a red door, and a chimney that is only for supper now."""
    m.box(4.3, 0.18, 3.4).paint("rockDark")
    m.box(4.0, 2.2, 3.0).at(0, 0.1, 0).paint("wall")
    for x in (-1.95, 1.95):
        for y in (0.1, 0.75, 1.4):
            m.box(0.36, 0.42, 0.42).at(x, y, 1.42).paint("rockDark" if y != 0.75 else "rockLight")
    m.box(1.05, 1.75, 0.1).at(-0.55, 0.18, 1.53).paint("post")
    m.box(0.86, 1.64, 0.12).at(-0.55, 0.18, 1.55).paint("paintRed")
    m.box(0.08, 0.12, 0.06).at(-0.24, 0.92, 1.64).paint("brass")
    m.box(1.2, 0.12, 0.5).at(-0.55, 0.1, 1.8).paint("rockLight")
    m.box(0.8, 0.7, 0.06).at(1.05, 0.95, 1.53).paint("window").use("window")
    m.box(0.95, 0.1, 0.24).at(1.05, 0.83, 1.6).paint("woodPale")
    m.box(0.06, 0.7, 0.08).at(1.05, 0.95, 1.55).paint("woodPale")
    # Slates, and a chimney with a kettle's worth of smoke marks.
    m.prism(3.7, 1.5, 4.7).turn(90).at(0, 2.25, 0).paint("bogWood")
    m.prism(3.2, 1.42, 4.3).turn(90).at(0, 2.42, 0).paint("roofDark")
    m.box(0.8, 1.7, 0.8).at(1.3, 2.7, -0.5).paint("kilnBrick")
    m.box(0.94, 0.16, 0.94).at(1.3, 4.3, -0.5).paint("rockDark")
    # Over the door a rod on two nails: black iron with a hook at its end.
    m.box(1.9, 0.09, 0.09).at(-0.3, 2.04, 1.62).paint("iron")
    m.box(0.09, 0.3, 0.09).at(0.62, 1.86, 1.62).paint("iron")
    m.box(0.26, 0.09, 0.09).at(0.5, 1.8, 1.62).paint("coralOrange")
    # A lamp by the door.
    m.box(0.24, 0.32, 0.24).at(-1.42, 1.5, 1.74).paint("lantern").use("lamp")
    m.box(0.3, 0.06, 0.3).at(-1.42, 1.82, 1.74).paint("iron")
    m.light(-1.42, 1.6, 1.95)


def _geranium(m, x, y, z, size=1.0):
    m.ball(0.3 * size, 1).scale(1.15, 0.8, 1.15).at(x, y, z).paint("leaves").use("leaves")
    for i in range(4):
        a = i * 1.7 + x
        m.ball(0.13 * size, 1).at(x + 0.22 * size * math.cos(a), y + 0.3 * size, z + 0.22 * size * math.sin(a)).paint(
            "coralRed" if i % 3 else "coralPink"
        ).use("leaves")


@kettle("cold-forge")
def cold_forge(m, v):
    """The forge, out for good, with flowers where the fire was."""
    m.box(2.0, 0.85, 1.4).paint("kilnBrick")
    m.box(2.15, 0.14, 1.55).at(0, 0.82, 0).paint("rockDark")
    m.box(1.4, 0.1, 0.9).at(0, 0.95, 0.05).paint("peat")
    for x, z in ((-0.42, 0.1), (0.1, 0.2), (0.5, -0.05)):
        _geranium(m, x, 0.98, z)
    # The hood, on two posts, up to a chimney with a gull's nest in it.
    for x in (-0.9, 0.9):
        m.box(0.12, 1.1, 0.12).at(x, 0.95, -0.55).paint("iron")
    m.loft([[(-1.0, 2.0, -0.7), (1.0, 2.0, -0.7), (1.0, 2.0, 0.5), (-1.0, 2.0, 0.5)], [(-0.3, 2.8, -0.5), (0.3, 2.8, -0.5), (0.3, 2.8, 0.1), (-0.3, 2.8, 0.1)]]).paint("iron")
    m.box(0.54, 0.7, 0.54).at(0, 2.75, -0.2).paint("clothGrey")
    m.cylinder(0.42, 0.16, 7, top=0.5).at(0, 3.4, -0.2).paint("thatch")
    # Its bellows, hung up.
    m.box(0.14, 0.66, 0.5).at(1.1, 0.2, 0.1).paint("door")


@kettle("anvil-table")
def anvil_table(m, v):
    """An anvil laid for tea."""
    m.cylinder(0.42, 0.5, 8, top=0.38).paint("trunk")
    m.box(0.44, 0.2, 0.34).at(0, 0.5, 0).paint("iron")
    m.box(1.0, 0.2, 0.42).at(0.04, 0.7, 0).paint("iron")
    m.pyramid(0.4, 0.5, 0.36).tilt(z=-90).at(0.54, 0.8, 0).paint("clothGrey")
    m.box(0.6, 0.03, 0.46).at(-0.1, 0.9, 0).turn(6).paint("canvas")
    # A small kettle, which is quite enough, and one cup.
    m.lathe([(0.12, 0), (0.17, 0.08), (0.13, 0.2), (0.05, 0.25)], 8).at(-0.2, 0.93, 0).paint("coralRed")
    m.box(0.04, 0.05, 0.16).at(-0.2, 1.05, 0.2).tilt(x=-30).paint("coralRed")
    m.box(0.2, 0.03, 0.03).at(-0.2, 1.24, 0).paint("iron")
    m.cylinder(0.06, 0.1, 6).at(0.14, 0.93, 0.08).paint("paintWhite")


@kettle("tea-crate")
def tea_crate(m, v):
    """A seat that began as a crate of tea."""
    m.box(0.8, 0.5, 0.7).paint("crate")
    for x in (-0.36, 0.36):
        m.box(0.08, 0.52, 0.74).at(x, 0, 0).paint("crateDark")
    m.box(0.7, 0.1, 0.6).at(0, 0.5, 0).paint("canvasRed")


@kettle("geranium-pot", 3)
def geranium_pot(m, v):
    if v == 1:
        # An old bucket.
        m.cylinder(0.24, 0.42, 8, top=0.3).paint("iron")
        m.cylinder(0.32, 0.05, 8).at(0, 0.38, 0).paint("fishSilver")
    else:
        m.cylinder(0.22, 0.36, 8, top=0.3).paint("kilnBrick")
        m.cylinder(0.33, 0.09, 8).at(0, 0.32, 0).paint("canvasRed" if v else "kilnBrick")
    _geranium(m, 0, 0.4, 0, (1.05, 1.2, 0.95)[v])


@kettle("black-stones", 2)
def black_stones(m, v):
    """What the sea has broken off."""
    for x, z, size, colour in (
        ((0, 0, 0.75, "clothGrey"), (0.8, 0.4, 0.45, "iron"), (-0.6, 0.6, 0.35, "clothGrey")),
        ((0, 0, 0.55, "iron"), (-0.7, 0.2, 0.6, "clothGrey"), (0.4, 0.6, 0.3, "rockDark")),
    )[v]:
        m.rock(size, 0.28).at(x, 0, z).turn(m.between(0, 180)).paint(colour)
