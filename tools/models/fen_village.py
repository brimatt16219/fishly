"""
What people have built in Mistmere Fen (task 3.2): the crooked ways of boards
the living walk on, their paper lamps, and what still stands out of the water
of the village that went under.

Decks have their walking surface at y = 0 and their posts below it, and are
placed at the height of the way. Everything that lies along something lies
along z.
"""

import math

from kit import model
from mistmere_fen import GROUP


def built(name, variants=1, sits="ground"):
    return model(name, GROUP, variants=variants, sits=sits)


# --- Ways of boards ----------------------------------------------------------------


def boards(m, width, length, pitch=0.304, missing=None, new=None, pale=None):
    """Boards laid across, along z, with a dark gap between each and the next."""
    count = round(length / pitch)
    start = -count * pitch / 2
    for i in range(count):
        if i == missing:
            continue
        z = start + (i + 0.5) * pitch
        worn = pale is not None and pale[0] <= z <= pale[1]
        colour = "woodPale" if i == new else "fenDeck" if (worn or m.between(0, 1) < 0.82) else "fenWood"
        m.box(width + m.between(-0.1, 0.06), 0.07, pitch - 0.055).turn(m.between(-1.6, 1.6)).at(
            m.between(-0.03, 0.03), -0.07, z
        ).paint(colour)


def beams(m, width, length):
    for x in (-width * 0.34, width * 0.34):
        m.box(0.16, 0.14, length).at(x, -0.21, 0).paint("bogWood")


def posts(m, spots, foot=-1.9, over=0.18):
    for x, z in spots:
        top = over + m.between(-0.06, 0.12)
        m.box(0.2, top - foot, 0.2).turn(m.between(-12, 12)).tilt(
            x=m.between(-2.5, 2.5), z=m.between(-2.5, 2.5)
        ).at(x, foot, z).paint("bogWood")


@built("fen-walk", 3, sits="water")
def fen_walk(m, v):
    boards(m, 2.1, 3.04, missing=6 if v == 1 else None, new=3 if v == 2 else None)
    beams(m, 2.1, 3.04)
    posts(m, ((-1.02, -0.9), (1.02, 0.7)) if v != 1 else ((-1.02, 0.6), (1.02, -0.8)))


@built("fen-walk-half", 2, sits="water")
def fen_walk_half(m, v):
    boards(m, 2.1, 1.52, new=2 if v == 1 else None)
    beams(m, 2.1, 1.52)
    posts(m, ((-1.02, 0.2),) if v else ((1.02, -0.2),))


@built("fen-knee", 2, sits="water")
def fen_knee(m, v):
    """Eight-sided, so that boards meet it from any way."""
    pitch = 0.3
    for i in range(9):
        z = (i - 4) * pitch
        half = min(1.3, 1.92 - abs(z))
        m.box(half * 2, 0.07, pitch - 0.055).turn(m.between(-1, 1)).at(0, -0.07, z).paint(
            "fenDeck" if m.between(0, 1) < 0.8 else "fenWood"
        )
    beams(m, 1.9, 1.9)
    posts(m, ((-1.12, -0.62), (0.62, 1.12)) if v else ((1.12, -0.62), (-0.62, 1.12)))


@built("fen-stage", sits="water")
def fen_stage(m, v):
    """Where people stand to ring: 6 m wide and 4.4 deep, the rope over its corner."""
    pitch = 0.4
    for i in range(11):
        z = (i - 5) * pitch
        # Three boards a row, broken where they please, paler where feet have worn a ring.
        cuts = [-3, m.between(-1.5, -0.8), m.between(0.8, 1.5), 3]
        for a, b in zip(cuts, cuts[1:]):
            worn = math.hypot((a + b) / 2 + 0.3, z + 0.2) < 1.7
            m.box(b - a - 0.05, 0.08, pitch - 0.06).at((a + b) / 2, -0.08, z).paint(
                "paintWhite" if worn and abs(z) < 0.5 else "fenDeck" if worn or m.between(0, 1) < 0.7 else "fenWood"
            )
    for z in (-1.6, 1.6):
        m.box(5.9, 0.16, 0.2).at(0, -0.24, z).paint("bogWood")
    posts(m, ((-2.95, -2.1), (2.95, -2.1), (-2.95, 2.1), (2.95, 2.1)), over=0.4)
    # A coil of spare rope.
    for i in range(3):
        m.cylinder(0.34 - i * 0.05, 0.08, 8).at(2.3, i * 0.08, 1.5).paint("rope")


# --- Lamps ----------------------------------------------------------------------------


def paper_lamp(m, x, y, z, size=0.34):
    """A square paper lamp with a dark frame above and below, its top at `y`."""
    tall = size * 1.35
    m.box(size + 0.08, 0.06, size + 0.08).at(x, y - 0.06, z).paint("bogWood")
    m.box(size, tall, size).at(x, y - 0.06 - tall, z).paint("lantern").use("lamp")
    m.box(size + 0.08, 0.05, size + 0.08).at(x, y - 0.11 - tall, z).paint("bogWood")
    m.light(x, y - tall / 2, z)


@built("fen-lamp", 3)
def fen_lamp(m, v):
    """A paper lamp hanging from a pole bent by its own weight. The lamp hangs towards +z."""
    bend = (0.0, 0.1, -0.08)[v]
    at = [(0, 0, 0), (bend, 1.0, -0.06), (bend * 1.6, 1.9, 0.0), (bend, 2.5, 0.2), (0, 2.7, 0.5)]
    for (ax, ay, az), (bx, by, bz) in zip(at, at[1:]):
        r = 0.055
        m.loft([
            [(ax - r, ay, az - r), (ax + r, ay, az - r), (ax + r, ay, az + r), (ax - r, ay, az + r)],
            [(bx - r, by, bz - r), (bx + r, by, bz - r), (bx + r, by, bz + r), (bx - r, by, bz + r)],
        ]).paint("bogWood")
    m.box(0.3, 0.2, 0.3).turn(20).at(0, 0, 0).paint("fenRoot")
    m.box(0.03, 0.14, 0.03).at(0, 2.56, 0.48).paint("rope")
    paper_lamp(m, 0, 2.58, 0.48, 0.4)


@built("lamp-chimney", 3, sits="water")
def lamp_chimney(m, v):
    """A chimney of a house that is not there any more, with something on it."""
    m.box(1.0, 2.7, 1.0).at(0, -1.5, 0).paint("kilnBrick")
    for y in (-0.05, 0.42, 0.86):
        m.box(1.04, 0.07, 1.04).at(0, y, 0).paint("fenRootTop")
    m.box(1.2, 0.2, 1.2).at(0, 1.12, 0).paint("kilnBrick")
    m.box(1.06, 0.34, 1.06).at(0, -0.1, 0).paint("fenStoneWet")
    if v == 0:
        m.box(0.62, 0.06, 0.62).at(0, 1.31, 0).paint("bogWood")
        paper_lamp(m, 0, 2.02, 0, 0.5)
        m.pyramid(0.76, 0.26, 0.76).at(0, 2.0, 0).paint("bogWood")
    elif v == 1:
        for i in range(9):
            a = i / 9 * math.tau
            m.box(0.95, 0.1, 0.12).turn(math.degrees(a) + 60).at(
                0.34 * math.cos(a), 1.32 + (i % 3) * 0.07, 0.34 * math.sin(a)
            ).paint("thatchWet" if i % 2 else "thatch")
    else:
        m.box(0.6, 0.05, 0.6).at(0, 1.31, 0).paint("bogWood")
        m.ball(0.26).scale(1, 0.8, 1).at(0, 1.34, 0).paint("bronzeDark")
        m.box(0.3, 0.08, 0.1).at(0.32, 1.52, 0).paint("bronzeDark")
        m.box(0.44, 0.04, 0.06).at(0, 1.86, 0).paint("bronze")


# --- The old village -------------------------------------------------------------------


@built("belfry", sits="water")
def belfry(m, v):
    """
    The tower: a stump of old stone with an arch through each side, a floor
    over it, and the bell hanging in the open between four posts, under what
    is left of a tiled cap. All of it leans to the left of the first camera.
    """
    with m.group() as tower:
        half, thick = 1.95, 0.86
        side = half - thick / 2
        for sx in (-1, 1):
            for sz in (-1, 1):
                m.box(thick, 5.0, thick).at(sx * side, -2.8, sz * side).paint("fenStone")
                m.box(thick + 0.12, 0.5, thick + 0.12).at(sx * side, -0.1, sz * side).paint("fenStoneWet")
                # The arch springs from a stone that stands out from each corner.
                m.box(0.4, 0.42, 0.7).at(sx * 0.92, 1.5, sz * side).paint("fenStoneTop")
                m.box(0.7, 0.42, 0.4).at(sx * side, 1.5, sz * 0.92).paint("fenStoneTop")
        for s in (-1, 1):
            m.box(half * 2, 0.5, 0.8).at(0, 1.9, s * side).paint("fenStone")
            m.box(0.8, 0.5, half * 2).at(s * side, 1.9, 0).paint("fenStone")
        m.box(4.2, 0.18, 4.2).at(0, 2.36, 0).paint("fenStoneTop")
        for sx, sz, tall in ((-1, -1, 2.9), (1, -1, 2.9), (-1, 1, 2.9), (1, 1, 2.9)):
            m.box(0.2, tall, 0.2).at(sx * 1.66, 2.5, sz * 1.66).paint("bogWood")
        for s in (-1, 1):
            m.box(3.9, 0.22, 0.22).at(0, 5.2, s * 1.66).paint("bogWood")
            m.box(0.22, 0.22, 3.9).at(s * 1.66, 5.2, 0).paint("bogWood")
        # The beam the bell hangs from.
        m.box(3.5, 0.26, 0.26).at(0, 4.92, 0).paint("bogWood")
        # The cap: slates in three courses, a corner of it gone and its rafters bare.
        for i, (r0, y0, r1, y1) in enumerate(((2.45, 5.3, 1.7, 5.82), (1.78, 5.74, 0.98, 6.3), (1.06, 6.22, 0.14, 6.86))):
            for quarter in range(4):
                if (i, quarter) in ((0, 1), (1, 1)):
                    continue
                with m.group() as slates:
                    m.loft([
                        [(-r0, y0, r0), (r0, y0, r0), (r0 - 0.2, y0, r0 - 0.24), (-r0 + 0.2, y0, r0 - 0.24)],
                        [(-r1, y1, r1), (r1, y1, r1), (r1 - 0.1, y1, r1 - 0.12), (-r1 + 0.1, y1, r1 - 0.12)],
                    ]).paint("dropRock" if (i + quarter) % 2 else "fenStoneWet")
                slates.turn(quarter * 90)
        for z in (-1.4, -0.5, 0.5, 1.4):
            m.box(2.3, 0.1, 0.12).tilt(z=-34).at(1.3, 5.86, z).paint("fenRoot")
        m.box(0.18, 0.42, 0.18).at(0, 6.72, 0).paint("bronze")
    tower.tilt(z=4)


@built("belfry-bell")
def belfry_bell(m, v):
    """The bell. Its origin is under its lip, and it hangs from 1.9 m over that."""
    m.lathe([(0.95, 0), (0.98, 0.1), (0.86, 0.2)], 12).paint("brass")
    m.lathe([(0.86, 0.18), (0.72, 0.46), (0.62, 0.9), (0.57, 1.22), (0.4, 1.46), (0.0, 1.54)], 12).paint("bronze")
    m.lathe([(0.7, 0.58), (0.67, 0.72)], 12).paint("bronzeDark")
    m.lathe([(0.62, 1.12), (0.6, 1.24)], 12).paint("brass")
    m.box(0.16, 0.4, 0.42).at(0, 1.5, 0).paint("bronzeDark")
    m.cylinder(0.14, 0.24, 6).at(0, -0.1, 0).paint("bronzeDark")


# --- Roofs, and the houses that were under them -------------------------------------------

WIDE, LONG = 5.4, 7.2


def roof_panels(m, eaves, ridge, colours, holes=(), lip=0.16):
    """
    A roof with its ridge along z, hipped at both ends, laid in three courses.
    `holes` names panels to leave out: (side, course, piece).
    """
    half, end, top_end = WIDE / 2, LONG / 2, LONG / 2 - 1.25
    count = 3

    def at(t):
        return half * (1 - t), end + (top_end - end) * t, eaves + (ridge - eaves) * t

    for course in range(count):
        w0, l0, y0 = at(course / count)
        w1, l1, y1 = at((course + 1) / count)
        w0, y0 = w0 + 0.1, y0 - 0.05
        pieces = 3
        for side in (-1, 1):
            for piece in range(pieces):
                if (side, course, piece) in holes:
                    continue
                a0, a1 = -l0 + 2 * l0 * piece / pieces, -l0 + 2 * l0 * (piece + 1) / pieces
                b0, b1 = -l1 + 2 * l1 * piece / pieces, -l1 + 2 * l1 * (piece + 1) / pieces
                m.loft([
                    [(side * w0, y0, a0), (side * w0, y0, a1), (side * w1, y1, b1), (side * w1, y1, b0)],
                    [(side * w0, y0 + lip, a0), (side * w0, y0 + lip, a1), (side * w1, y1 + lip * 0.8, b1), (side * w1, y1 + lip * 0.8, b0)],
                ]).paint(m.pick(colours))
        for s in (-1, 1):
            if (0, course, s) in holes:
                continue
            m.loft([
                [(-w0, y0, s * (l0 + 0.08)), (w0, y0, s * (l0 + 0.08)), (w1, y1, s * l1), (-w1, y1, s * l1)],
                [(-w0, y0 + lip, s * (l0 + 0.08)), (w0, y0 + lip, s * (l0 + 0.08)), (w1, y1 + lip * 0.8, s * l1), (-w1, y1 + lip * 0.8, s * l1)],
            ]).paint(m.pick(colours))
    return top_end


# The holes in each sunken roof, as `roof_panels` names them.
TORN = (
    ((1, 1, 1), (1, 2, 1), (-1, 0, 2)),
    ((-1, 1, 0), (-1, 2, 0), (1, 1, 2), (0, 1, 1)),
    ((1, 0, 0), (1, 1, 0), (-1, 2, 1)),
)


@built("sunk-roof", 3, sits="water")
def sunk_roof(m, v):
    """
    A roof with no house to be seen, a little askew: thatch, thatch again, and
    tiles. The same roof as `old-house`, 2.7 m lower.
    """
    tiled = v == 2
    lean = ((4, 2), (-3, -3), (3, -4))[v]
    with m.group() as roof:
        colours = ("roofBlue", "roofBlue", "dropRock") if tiled else ("thatch", "thatch", "thatchWet")
        top = roof_panels(m, -0.42, 1.36, colours, TORN[v])
        # What holds it up shows through the holes.
        for z in (-2.2, -0.75, 0.75, 2.2):
            for side in (-1, 1):
                m.box(3.1, 0.12, 0.16).tilt(z=-side * 33).at(side * 1.35, 0.28, z).paint("bogWood")
        m.box(0.34, 0.2, top * 2 + 0.5).at(0, 1.38, 0).paint("dropRock" if tiled else "thatchWet")
        for z in (-1.7, 0, 1.7):
            m.box(0.9, 0.12, 0.14).turn(m.between(-8, 8)).at(0, 1.5, z).paint("bogWood")
        for _ in range(4):
            side, z, t = m.pick((-1, 1)), m.between(-2.3, 2.3), m.between(0.15, 0.6)
            m.ball(m.between(0.3, 0.55)).scale(1, 0.4, 1).at(
                side * 2.7 * (1 - t), -0.42 + 1.78 * t + 0.06, z
            ).paint(m.pick(("fenMoss", "fenMossSun")))
    roof.tilt(*lean)


@built("old-house", 3)
def old_house(m, v):
    """
    A house as it stood before the water: pale posts, blue walls, lit windows.
    Only ever drawn as something remembered (`apps/client/src/past`): lying in
    the water upside down, or standing while the bell rings.
    """
    tiled = v == 2
    wide, long, tall = 4.5, 6.2, 2.35
    m.box(wide + 0.3, 0.18, long + 0.3).paint("ghostCloth")
    m.box(wide, tall - 0.1, long).at(0, 0.16, 0).paint("ghostWall")
    for x in (-1, 1):
        for z in (-1, 0, 1):
            m.box(0.2, tall, 0.2).at(x * wide / 2, 0.12, z * long / 2).paint("ghostPath")
    for z in (-1, 1):
        m.box(wide + 0.2, 0.18, 0.16).at(0, tall - 0.12, z * long / 2).paint("ghostPath")
    for x in (-1, 1):
        m.box(0.16, 0.18, long + 0.2).at(x * wide / 2, tall - 0.12, 0).paint("ghostPath")
        # Each window in two panes, the dark wall between them.
        for z in (-1.9, -1.2, 1.2, 1.9):
            m.box(0.1, 1.0, 0.56).at(x * (wide / 2 + 0.03), 0.95, z).paint("windowLit").use("window")
    for x in (-1.35, 1.35):
        m.box(1.0, 1.0, 0.1).at(x, 0.95, long / 2 + 0.03).paint("windowLit").use("window")
    m.box(1.0, 1.75, 0.12).at(0, 0.16, long / 2 + 0.04).paint("ghostCloth")
    colours = ("ghostCloth", "ghostCloth", "ghostWall")
    top = roof_panels(m, 2.28, 4.06, colours)
    m.box(0.34, 0.2, top * 2 + 0.5).at(0, 4.08, 0).paint("ghostPath")
    if v == 1:
        for x in (-1.1, 1.1):
            m.box(0.14, 1.95, 0.14).at(x, 0, long / 2 + 1.25).paint("ghostPath")
        m.box(2.9, 0.14, 1.7).tilt(x=12).at(0, 2.0, long / 2 + 0.75).paint("ghostCloth")
    elif tiled:
        m.box(0.6, 1.3, 0.6).at(1.2, 3.1, -1.4).paint("ghostWall")
        m.box(0.74, 0.14, 0.74).at(1.2, 4.4, -1.4).paint("ghostPath")
