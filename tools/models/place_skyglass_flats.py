"""
Skyglass Flats (task 4.5): a white salt pan under a hand of still water. Its
outlines are in packages/content/src/places/skyglassFlats.json and where
everything stands is in skyglassFlats.ts beside it. The water itself, which
mirrors the sky, is drawn by the page (apps/client/src/skyglass), so what lies
under it is one plain bed: what is made here is what stands out of it.
"""

import math

from kit import grow, model
from near_kit import outline, ring, sea_floor, shapes

_SHAPE = shapes("skyglassFlats")
GROUP = "islet-skyglass-flats"
WATER, BED, RIM, BOARDS = 0.2, -0.02, 0.36, 0.5
BLEACHED = ("ivoryLight", "ivory", "ivoryWarm")


def flats(name, variants=1, sits="ground"):
    return model(name, GROUP, variants=variants, sits=sits)


def band(m, inner, outer, y_in, y_out, foot, colours):
    """A ring of ground between two outlines of as many corners, sloping from the one to the other."""
    count = len(inner)
    for i in range(count):
        a, b, c, d = inner[i], inner[(i + 1) % count], outer[(i + 1) % count], outer[i]
        m.loft(
            [
                [(a[0], foot, a[1]), (b[0], foot, b[1]), (c[0], foot, c[1]), (d[0], foot, d[1])],
                [(a[0], y_in, a[1]), (b[0], y_in, b[1]), (c[0], y_out, c[1]), (d[0], y_out, d[1])],
            ]
        ).paint(colours[i % len(colours)])


def plate(m, x, z, size, y, colour, sides=6, turn=0.0, high=0.1):
    """One cracked tile of dry salt, with an edge that has curled up."""
    corners = [(x + cx, z + cz) for cx, cz in m.uneven(ring(size, sides, turn), 9, size * 0.12)]
    m.land(corners, y + high, y - 0.26, 0.05).paint(colour)
    m.land(grow(corners, -size * 0.16), y + high * 0.55, y - 0.2).paint("porcelain")
    return corners


@flats("isle-skyglass-flats", sits="water")
def isle_skyglass_flats(m, v):
    land, pan = outline(_SHAPE["land"]["salt"]), outline(_SHAPE["pan"])
    # Its foot, under the bed everywhere: the banks below hide the edge.
    m.land(grow(land, 0.7), BED - 0.1, -1.6, 1.2).paint("ivoryShade")
    # The bed, seen only where the water has not reached it.
    m.land(grow(pan, 0.8), BED, -0.8).paint("ivoryLight")
    # The rim: down to the water in two pale steps, so the shore is a line and not a wall.
    inner = grow(pan, 0.35)
    count = 44
    around = lambda radius_of: [radius_of(i / count * math.tau) for i in range(count)]

    def at(corners, angle):
        """The corner of an outline nearest an angle, moved onto it."""
        best = min(corners, key=lambda c: abs(math.atan2(math.sin(math.atan2(c[0], c[1]) - angle), math.cos(math.atan2(c[0], c[1]) - angle))))
        r = math.hypot(*best)
        return (r * math.sin(angle), r * math.cos(angle))

    lines = [around(lambda a, o=o: at(o, a)) for o in (grow(pan, -0.5), inner, grow(land, -1.6), land)]
    band(m, lines[0], lines[1], BED, WATER + 0.05, -0.8, ("porcelain", "ivoryLight"))
    band(m, lines[1], lines[2], WATER + 0.05, RIM, -0.8, ("ivoryLight", "porcelain", "ivoryLight"))
    bank = around(lambda a: at(grow(land, 0.45), a))
    band(m, lines[3], bank, RIM - 0.02, BED - 0.04, -0.8, ("ivoryCool", "ivoryShade", "ivoryCool"))
    band(m, lines[2], lines[3], RIM, RIM - 0.02, -0.8, ("porcelain", "ivoryLight", "ivoryLight", "porcelain"))
    # The salt dries in six-sided tiles, all the way round.
    for i in range(72):
        a = i / 72 * math.tau + m.between(-0.02, 0.02)
        r = m.between(32.3, 33.7)
        if abs(math.sin(a) * r) < 2.2 and math.cos(a) > 0:
            continue
        plate(m, r * math.sin(a), r * math.cos(a), m.between(0.45, 0.85), RIM - 0.04, "ivoryCool" if i % 3 else "ivoryDark", 6, m.between(0, 1), 0.08)
    sea_floor(m, land, 2.4, 6, "lagoonSand", "seabed")


@flats("salt-crust", 3, sits="water")
def salt_crust(m, v):
    """Tiles of salt that stand just out of the water, far out on the flat."""
    for i, (x, z, size) in enumerate(
        (
            ((0, 0, 0.9), (1.5, 0.5, 0.7), (0.4, 1.5, 0.6), (-1.4, 0.5, 0.75), (-0.5, -1.4, 0.55)),
            ((0, 0, 0.8), (-1.3, -0.5, 0.6), (0.6, -1.3, 0.65), (1.4, 0.4, 0.45)),
            ((0, 0, 1.0), (1.6, -0.3, 0.6), (-0.7, 1.5, 0.7), (-1.6, -0.2, 0.5), (0.8, -1.5, 0.5), (0.9, 1.4, 0.4)),
        )[v]
    ):
        plate(m, x, z, size, WATER, "ivoryCool" if i % 2 else "ivoryLight", 6, i * 0.7, 0.07)


@flats("salt-heap", 3, sits="water")
def salt_heap(m, v):
    """Salt raked up to dry: a clean white cone, its foot in the water."""
    r, h = ((1.35, 1.35), (1.05, 1.0), (0.8, 0.72))[v]
    sides = 9
    m.lathe([(r * 1.12, -0.05), (r * 1.02, WATER + 0.12), (r * 0.62, h * 0.56), (r * 0.2, h * 0.94), (0, h)], sides).paint("porcelain")
    # Its own shade on the far side, and the raker's last strokes.
    for i in range(5):
        a = -2.4 + i * 0.32
        m.pyramid(0.34, h * 0.62, 0.1).at(r * 0.66 * math.sin(a), WATER, r * 0.66 * math.cos(a)).turn(math.degrees(a)).tilt(x=-38).paint("porcelainShade")
    for i in range(7):
        a = i * 0.9 + v
        m.rock(0.12).at(r * 1.18 * math.sin(a), WATER - 0.05, r * 1.18 * math.cos(a)).paint("ivoryLight")
    if v == 1:
        # A rake left standing in it.
        with m.group() as rake:
            m.cylinder(0.035, 1.5, 5).paint("fenWood")
            m.box(0.6, 0.07, 0.07).at(0, 1.45, 0).paint("fenWood")
            for x in (-0.24, -0.08, 0.08, 0.24):
                m.box(0.04, 0.16, 0.04).at(x, 1.32, 0.03).paint("fenWood")
        rake.at(0.25, h * 0.5, 0.35).tilt(x=24, z=-14)


@flats("salt-walk", 2, sits="water")
def salt_walk(m, v):
    """Three metres of bleached boards, low over the water on short legs."""
    for i in range(6):
        z = -1.25 + i * 0.5
        m.box(2.0 + (0.12 if (i + v) % 3 == 0 else 0), 0.09, 0.44).at(0.03 * ((i + v) % 2), BOARDS - 0.09, z).turn(
            (-1.5, 1.2, 0, 0.8, -0.6, 1.6)[(i + v) % 6]
        ).paint(BLEACHED[(i * 2 + v) % 3])
    for x in (-0.8, 0.8):
        m.box(0.12, 0.12, 3.0).at(x, BOARDS - 0.2, 0).paint("fenWood")
        for z in (-1.0, 1.0):
            m.box(0.14, 0.7, 0.14).at(x, BOARDS - 0.85, z).paint("fenDeck")
            m.box(0.2, 0.05, 0.2).at(x, WATER - 0.01, z).paint("porcelain")


@flats("salt-deck", sits="water")
def salt_deck(m, v):
    """The square of boards at the end of the walk."""
    half = 2.6
    for i in range(10):
        m.box(half * 2 + (0.1 if i % 3 == 1 else 0), 0.09, 0.48).at(0.02 * (i % 2), BOARDS - 0.09, -half + 0.26 + i * 0.52).turn(
            (0.5, -0.4, 0.2, 0.6)[i % 4]
        ).paint(BLEACHED[(i * 2) % 3])
    for x in (-2.2, 0, 2.2):
        m.box(0.14, 0.13, half * 2).at(x, BOARDS - 0.21, 0).paint("fenWood")
        for z in (-2.2, 2.2):
            m.box(0.17, 0.75, 0.17).at(x, BOARDS - 0.9, z).paint("fenDeck")
            m.box(0.24, 0.05, 0.24).at(x, WATER - 0.01, z).paint("porcelain")
    # What a raker needs: two sacks, a bucket and a flask.
    for x, z, turn in ((-2.0, -1.9, 10), (-1.45, -2.05, 60)):
        m.lathe([(0.24, 0), (0.28, 0.2), (0.2, 0.42), (0.1, 0.5), (0.15, 0.58)], 7).at(x, BOARDS, z).turn(turn).paint("canvas")
        m.cylinder(0.125, 0.05, 7).at(x, BOARDS + 0.47, z).paint("canvasBlue")
    m.cylinder(0.16, 0.26, 8, top=0.19).at(2.15, BOARDS, 1.9).paint("iron")
    m.cylinder(0.17, 0.03, 8).at(2.15, BOARDS + 0.22, 1.9).paint("porcelain")


@flats("salt-lamp", sits="water")
def salt_lamp(m, v):
    """A tall thin lamp on one leg in the water, with a second one hanging under it by night."""
    m.lathe([(0.24, 0.1), (0.2, WATER + 0.1), (0.1, WATER + 0.2)], 7).paint("porcelain")
    m.box(0.1, 2.7, 0.1).at(0, -0.1, 0).paint("ivoryWarm")
    m.box(0.62, 0.08, 0.08).at(0.22, 2.5, 0).paint("ivoryWarm")
    m.box(0.06, 0.34, 0.06).at(0.16, 2.24, 0).tilt(z=-42).paint("fenWood")
    m.box(0.02, 0.16, 0.02).at(0.46, 2.36, 0).paint("iron")
    m.box(0.22, 0.3, 0.22).at(0.46, 2.04, 0).paint("lantern").use("lamp")
    m.pyramid(0.34, 0.14, 0.34).at(0.46, 2.33, 0).paint("canvasBlue")
    m.box(0.28, 0.05, 0.28).at(0.46, 2.0, 0).paint("canvasBlue")
    m.light(0.46, 2.15, 0)


@flats("salt-hut", sits="water")
def salt_hut(m, v):
    """The raker's hut on stilts: whitewash, a blue door, a roof of boards, and salt in every corner."""
    floor = 0.72
    for x in (-1.2, 1.2):
        for z in (-0.95, 0.95):
            m.box(0.16, floor + 0.2, 0.16).at(x, -0.1, z).paint("fenDeck")
            m.box(0.24, 0.05, 0.24).at(x, WATER - 0.01, z).paint("porcelain")
    m.box(2.9, 0.12, 2.4).at(0, floor - 0.06, 0).paint("ivoryDark")
    m.box(2.4, 1.6, 1.9).at(0, floor + 0.06, -0.1).paint("paintWhite")
    for y in (0.5, 1.0):
        m.box(2.43, 0.04, 1.93).at(0, floor + y, -0.1).paint("ivoryCool")
    m.prism(2.2, 0.95, 2.8).at(0, floor + 1.62, -0.1).turn(90).paint("paintWhite")
    for side in (-1, 1):
        for i in range(4):
            m.box(0.72, 0.07, 1.42).at(-1.08 + i * 0.72, floor + 1.6, side * 0.62 - 0.1).tilt(x=side * 40).at(
                -1.08 + i * 0.72, floor + 2.06, side * 0.58 - 0.1
            ).paint(("paintBlue", "canvasBlue")[i % 2])
    m.box(0.7, 1.2, 0.08).at(-0.5, floor + 0.08, 0.88).paint("paintBlue")
    m.box(0.06, 0.06, 0.06).at(-0.26, floor + 0.65, 0.94).paint("brass")
    m.box(0.62, 0.5, 0.06).at(0.6, floor + 0.7, 0.87).paint("window").use("window")
    m.box(0.74, 0.07, 0.12).at(0.6, floor + 0.62, 0.89).paint("ivoryWarm")
    m.cylinder(0.13, 0.7, 6).at(0.85, floor + 2.0, -0.5).paint("iron")
    m.cone(0.2, 0.14, 6).at(0.85, floor + 2.72, -0.5).paint("iron")
    # Boards up to the door, and one good chair indoors for bad days.
    for i in range(2):
        m.box(0.9, 0.08, 0.34).at(-0.5, floor - 0.28 - i * 0.2 + 0.2, 1.35 + i * 0.3).paint("ivoryWarm")


@flats("salt-sledge")
def salt_sledge(m, v):
    """A sledge heaped with salt, which slides on the wet pan as on ice."""
    for x in (-0.42, 0.42):
        m.box(0.09, 0.12, 1.9).at(x, 0, 0).paint("fenWood")
        m.box(0.09, 0.12, 0.4).at(x, 0.08, 1.05).tilt(x=-34).paint("fenWood")
    for i in range(4):
        m.box(1.05, 0.07, 0.34).at(0, 0.14, -0.66 + i * 0.42).paint(BLEACHED[i % 3])
    m.lathe([(0.52, 0.2), (0.46, 0.36), (0.2, 0.62), (0, 0.7)], 8).scale(0.95, 1, 1.35).at(0, 0, -0.05).paint("porcelain")
    m.box(0.03, 0.03, 0.9).at(0, 0.24, 1.5).tilt(x=8).paint("rope")


@flats("salt-wader", 2, sits="water")
def salt_wader(m, v):
    """A tall pale bird on one leg or two, which has all day."""
    for x in ((-0.07, 0.07) if v else (0.0,)):
        m.box(0.035, 1.0, 0.035).at(x, -0.1, 0).paint("coralPink")
    if not v:
        m.box(0.035, 0.3, 0.035).at(0.05, 0.62, -0.08).tilt(x=60).paint("coralPink")
    m.ball(0.24, 1).scale(0.78, 0.72, 1.35).at(0, 0.86, -0.04).paint("blossomLight")
    m.pyramid(0.2, 0.4, 0.12).tilt(x=-108).at(0, 1.04, -0.26).paint("coralPink")
    for x in (-0.17, 0.17):
        m.ball(0.17, 1).scale(0.3, 0.7, 1.5).at(x, 0.94, -0.08).paint("blossom")
    if v:
        # Its head down, looking for something in the sky at its feet.
        for y, z in ((1.02, 0.28), (0.86, 0.42), (0.66, 0.5), (0.48, 0.52)):
            m.box(0.075, 0.22, 0.075).at(0, y - 0.05, z).tilt(x=24 if y > 0.8 else 4).paint("blossomLight")
        m.ball(0.085, 1).at(0, 0.38, 0.54).paint("blossomLight")
        m.pyramid(0.06, 0.2, 0.06).tilt(x=172).at(0, 0.42, 0.62).paint("clothNavy")
    else:
        for y, z in ((1.12, 0.26), (1.28, 0.32), (1.44, 0.32), (1.58, 0.27)):
            m.box(0.075, 0.2, 0.075).at(0, y - 0.04, z).tilt(x=12 if y < 1.3 else -6).paint("blossomLight")
        m.ball(0.09, 1).at(0, 1.7, 0.27).paint("blossomLight")
        m.pyramid(0.06, 0.22, 0.06).tilt(x=112).at(0, 1.8, 0.35).paint("clothNavy")


@flats("sky-chair", sits="water")
def sky_chair(m, v):
    """A kitchen chair, painted white once, a long way from any kitchen."""
    for x in (-0.24, 0.24):
        m.box(0.07, 0.72, 0.07).at(x, -0.06, 0.22).paint("paintWhite")
        m.box(0.07, 1.4, 0.07).at(x, -0.06, -0.24).paint("paintWhite")
    m.box(0.6, 0.07, 0.6).at(0, 0.62, 0).paint("paintWhite")
    for y in (0.92, 1.14):
        m.box(0.5, 0.13, 0.05).at(0, y, -0.24).paint("paintWhite" if y > 1 else "ivoryCool")
    m.box(0.52, 0.05, 0.05).at(0, 0.36, 0.22).paint("ivoryCool")
    # A small bag tied under the seat, and a blue ribbon on the back.
    m.lathe([(0.03, 0.62), (0.1, 0.52), (0.08, 0.4), (0, 0.37)], 6).paint("canvasRed")
    m.box(0.1, 0.09, 0.09).at(0.24, 1.2, -0.24).paint("canvasBlue")
    m.box(0.04, 0.3, 0.03).at(0.3, 0.94, -0.22).tilt(z=-14).paint("canvasBlue")
