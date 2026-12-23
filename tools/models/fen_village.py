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
    """What the boards lie on: dark in the gaps, and near enough under them to walk over."""
    m.box(width - 0.3, 0.16, length).at(0, -0.19, 0).paint("bogWood")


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
                "ivoryCool" if worn and abs(z) < 0.5 else "fenDeck" if worn or m.between(0, 1) < 0.7 else "fenWood"
            )
    m.box(5.8, 0.18, 4.2).at(0, -0.22, 0).paint("bogWood")
    posts(m, ((-2.95, -2.1), (2.95, -2.1), (-2.95, 2.1), (2.95, 2.1)), over=0.4)
    # A coil of spare rope.
    for i in range(3):
        m.cylinder(0.34 - i * 0.05, 0.08, 8).at(2.3, i * 0.08, 1.5).paint("rope")


@built("fen-pierhead", sits="water")
def fen_pierhead(m, v):
    """The pier's broad end, across the way that leads to it: 5.6 m along x and 3.6 deep."""
    for i in range(14):
        x = (i - 6.5) * 0.4
        m.box(0.345, 0.08, 3.6 + m.between(-0.08, 0.1)).at(x, -0.08, 0).paint(
            "fenDeck" if m.between(0, 1) < 0.8 else "fenWood"
        )
    m.box(5.4, 0.16, 3.3).at(0, -0.22, 0).paint("bogWood")
    posts(m, ((-2.7, -1.6), (2.7, -1.6), (-2.7, 1.7), (2.7, 1.7), (0, 1.75)), over=0.16)
    # A mooring post at each outer corner, a rope round it.
    for x in (-2.35, 2.35):
        m.cylinder(0.17, 0.62, 7).at(x, 0, 1.4).paint("bogWood")
        m.cylinder(0.23, 0.14, 7).at(x, 0.3, 1.4).paint("rope")


@built("fen-kiosk-floor", sits="water")
def fen_kiosk_floor(m, v):
    """The crossing's floor: boards laid round a middle."""
    m.box(3.4, 0.16, 3.4).at(0, -0.2, 0).paint("bogWood")
    m.box(1.1, 0.07, 1.1).at(0, -0.07, 0).paint("fenWood")
    for ring in range(4):
        r = 0.72 + ring * 0.31
        for quarter in range(4):
            with m.group() as side:
                m.box(r * 2 - 0.34, 0.07, 0.25).at(0.16, -0.07, r).paint(
                    "fenDeck" if (ring + quarter) % 3 else "fenWood"
                )
            side.turn(quarter * 90)
    for x, z in ((-1.72, -1.72), (1.72, 1.72)):
        m.box(0.18, 1.6, 0.18).at(x, -1.5, z).paint("bogWood")


@built("fen-ramp")
def fen_ramp(m, v):
    """Up from a way onto the Long Roof: 3.4 m long towards +z, rising 1.15."""
    rise, run = 1.15, 3.4
    slope = math.degrees(math.atan2(rise, run))
    m.loft([
        [(x, 0, -run / 2), (x, rise, run / 2), (x, rise - 0.16, run / 2), (x, -0.16, -run / 2)]
        for x in (-1.12, 1.12)
    ]).paint("bogWood")
    for i in range(4):
        x = (i - 1.5) * 0.58
        m.box(0.52, 0.07, math.hypot(rise, run)).tilt(x=-slope).at(x, rise / 2 - 0.02, 0).paint(
            "fenDeck" if i % 3 else "fenWood"
        )
    for i in range(6):
        z = -run / 2 + (i + 0.6) * run / 6.2
        m.box(2.3, 0.06, 0.09).tilt(x=-slope).at(0, (z + run / 2) / run * rise + 0.05, z).paint("bogWood")


def ridge(m, length, extra):
    for i in range(5):
        x = (i - 2) * 0.42
        m.box(0.37, 0.07, length - 0.03).turn(m.between(-0.8, 0.8)).at(x, -0.07, m.between(-0.03, 0.03)).paint(
            "fenDeck" if m.between(0, 1) < 0.75 else "fenWood"
        )
    m.box(2.1, 0.1, length).at(0, -0.15, 0).paint("bogWood")
    for z in extra:
        m.box(2.25, 0.06, 0.12).at(0, 0, z).paint("bogWood")
    m.box(2.6, 0.34, length).at(0, -0.46, 0).paint("thatchWet")


@built("fen-ridge-walk", 2, sits="water")
def fen_ridge_walk(m, v):
    ridge(m, 3.04, (-0.9, 0.7) if v else (-0.3, 1.2))


@built("fen-ridge-walk-half", sits="water")
def fen_ridge_walk_half(m, v):
    ridge(m, 1.54, (0.2,))


def wall_path(m, length, seed):
    """The top of the old flood wall: straight, square stones, moss along one side."""
    m.box(2.0, 1.9, length).at(0, -2.0, 0).paint("fenStoneWet")
    m.box(2.2, 0.16, length).at(0, -0.2, 0).paint("fenStone")
    count = round(length / 0.76)
    for i in range(count):
        z = -length / 2 + (i + 0.5) * length / count
        cut = 0.2 if (i + seed) % 2 else -0.3
        for a, b in ((-1.06, cut), (cut, 1.06)):
            m.box(b - a - 0.06, 0.06, length / count - 0.06).at((a + b) / 2, -0.05, z).paint(
                m.pick(("fenStoneTop", "fenStoneTop", "fenStone"))
            )
    for _ in range(round(length)):
        z = m.between(-length / 2 + 0.3, length / 2 - 0.3)
        m.box(0.36, 0.09, m.between(0.4, 0.9)).turn(m.between(-8, 8)).at(-0.98, -0.02, z).paint(
            m.pick(("fenMoss", "fenMossSun"))
        )


@built("fen-wall-path", 2, sits="water")
def fen_wall_path(m, v):
    wall_path(m, 3.04, v)


@built("fen-wall-path-half", sits="water")
def fen_wall_path_half(m, v):
    wall_path(m, 1.54, 0)


@built("fen-root-bridge", sits="water")
def fen_root_bridge(m, v):
    """
    One root of the Elder, 12 m along z, thick as a cart and trodden flat:
    from 0.7 m up at -z to 1.2 at +z, with boards let into it.
    """
    count = 9
    rings = []
    for i in range(count):
        t = i / (count - 1)
        z, top = -6.1 + 12.2 * t, 0.66 + 0.5 * t
        x = 0.16 * math.sin(t * 6.4)
        w = 1.12 + 0.12 * math.sin(t * 9 + 1)
        rings.append([
            (x - w, top - 0.02, z), (x + w, top - 0.02, z), (x + w + 0.2, top - 0.42, z),
            (x + w * 0.6, top - 1.05, z), (x - w * 0.6, top - 1.1, z), (x - w - 0.2, top - 0.46, z),
        ])
    m.loft(rings).paint("fenRootTop")
    # A second, thinner root winds along each side of it.
    for side, phase in ((-1, 0.4), (1, 2.6)):
        winding = []
        for i in range(8):
            t = i / 7
            x = side * (1.24 + 0.12 * math.sin(t * 7 + phase))
            y = 0.42 + 0.5 * t + 0.2 * math.sin(t * 8 + phase)
            r = 0.17 + 0.05 * math.sin(t * 5)
            winding.append([(x - r, y - r, -6 + 12 * t), (x + r, y - r, -6 + 12 * t), (x, y + r, -6 + 12 * t)])
        m.loft(winding).paint("fenRoot")
    for i in range(16):
        t = (i + 0.5) / 16
        if i in (4, 11):
            continue
        z = -6 + 12 * t
        m.box(1.9, 0.07, 0.42).turn(m.between(-5, 5)).at(0.16 * math.sin(t * 6.4), 0.66 + 0.5 * t - 0.03, z).paint(
            "fenDeck" if m.between(0, 1) < 0.7 else "fenWood"
        )


def paved_square(m, width, length, stone, joint, rows, columns):
    m.box(width, 0.5, length).at(0, -0.55, 0).paint(joint)
    for i in range(rows):
        for j in range(columns):
            w, d = width / columns, length / rows
            m.box(w - 0.09, 0.06, d - 0.09).at(-width / 2 + (j + 0.5) * w, -0.05 + m.between(-0.012, 0.008),
                                              -length / 2 + (i + 0.5) * d).paint(m.pick(stone))


@built("fen-yard", sits="water")
def fen_yard(m, v):
    """The bell-wright's yard: 6.4 m of old paving, moss in its joints, a low kerb round it."""
    m.box(6.4, 1.6, 6.4).at(0, -1.7, 0).paint("fenStoneWet")
    m.box(6.36, 0.12, 6.36).at(0, -0.14, 0).paint("fenMoss")
    for i in range(5):
        for j in range(5):
            if (i, j) in ((0, 4), (3, 0)):
                continue
            m.box(1.16, 0.06, 1.16).turn(m.between(-2, 2)).at(
                (i - 2) * 1.25, -0.05 + m.between(-0.01, 0.01), (j - 2) * 1.25
            ).paint(m.pick(("fenStoneTop", "fenStone", "fenStoneTop")))


@built("fen-loft", sits="water")
def fen_loft(m, v):
    """The supper loft's floor inside the torn roof, 3.8 m by 2.2, swept clean."""
    for i in range(7):
        m.box(3.78, 0.07, 0.29).at(0, -0.07, (i - 3) * 0.314).paint("fenDeck" if i % 3 else "fenWood")
    m.box(3.7, 0.5, 2.1).at(0, -0.62, 0).paint("bogWood")
    m.box(0.12, 0.2, 2.2).at(-1.86, -0.1, 0).paint("bogWood")


@built("way-end")
def way_end(m, v):
    """Where an old way stops short: two leaning posts, a cut rope, and pale boards that end in the air."""
    m.box(0.22, 1.75, 0.22).tilt(z=7).at(-1.05, -0.1, 0).paint("bogWood")
    m.box(0.22, 1.5, 0.22).tilt(z=-9, x=4).at(1.05, -0.1, 0).paint("bogWood")
    for x, y in ((-1.24, 1.36), (1.25, 1.14)):
        m.box(0.3, 0.14, 0.3).at(x, y, 0).paint("rope")
    for i, (dx, dy) in enumerate(((0.35, -0.3), (0.75, -0.62), (0.98, -0.95))):
        m.box(0.36, 0.06, 0.06).tilt(z=32 + i * 10).at(-1.24 + dx, 1.5 + dy, 0).paint("rope")
    m.box(0.07, 0.6, 0.07).at(1.24, 0.62, 0.06).paint("rope")
    for i, (x, reach) in enumerate(((-0.58, 1.15), (0.02, 0.78), (0.6, 1.0))):
        m.box(0.5, 0.07, reach).turn(m.between(-3, 3)).tilt(x=-3).at(x, 0.06, reach / 2 - 0.1).paint(
            "ghostPath" if i == 1 else "fenDeck"
        )


# --- Lamps ----------------------------------------------------------------------------


def paper_lamp(m, x, y, z, size=0.34):
    """A square paper lamp with a dark frame above and below, its top at `y`."""
    tall = size * 1.35
    m.box(size + 0.08, 0.06, size + 0.08).at(x, y - 0.06, z).paint("bogWood")
    m.box(size, tall, size).at(x, y - 0.06 - tall, z).paint("lantern").use("lamp")
    m.box(size + 0.08, 0.05, size + 0.08).at(x, y - 0.11 - tall, z).paint("bogWood")
    m.light(x, y - tall / 2, z)


@built("fen-lamp", 3, sits="water")
def fen_lamp(m, v):
    """A paper lamp hanging from a pole bent by its own weight. The lamp hangs towards +z."""
    bend = (0.0, 0.1, -0.08)[v]
    at = [(0, -1.7, 0), (bend, 1.0, -0.06), (bend * 1.6, 1.9, 0.0), (bend, 2.5, 0.2), (0, 2.7, 0.5)]
    for (ax, ay, az), (bx, by, bz) in zip(at, at[1:]):
        r = 0.055
        m.loft([
            [(ax - r, ay, az - r), (ax + r, ay, az - r), (ax + r, ay, az + r), (ax - r, ay, az + r)],
            [(bx - r, by, bz - r), (bx + r, by, bz - r), (bx + r, by, bz + r), (bx - r, by, bz + r)],
        ]).paint("bogWood")
    m.box(0.26, 0.24, 0.26).turn(20).at(0, -0.1, 0).paint("fenRoot")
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
    m.box(wide + 0.2, 0.18, 0.16).at(0, tall - 0.12, long / 2).paint("ghostPath")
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


@built("roof-mark", 5)
def roof_mark(m, v):
    """What people put on a ridge so that everybody knew whose house it was."""
    if v == 0:
        m.cylinder(0.24, 0.36, 8, top=0.34).paint("kilnBrick")
        m.cylinder(0.29, 0.05, 8).at(0, 0.32, 0).paint("peat")
        for i in range(5):
            a = i / 5 * math.tau
            x, z = 0.17 * math.cos(a), 0.17 * math.sin(a)
            m.box(0.05, 0.26, 0.05).at(x, 0.36, z).paint("fenMossSun")
            m.ball(0.09, 1).at(x, 0.58, z).paint("blossom" if i % 2 else "blossomLight")
    elif v == 1:
        for x, turn in ((-0.27, 10), (0.27, -14)):
            with m.group() as basket:
                m.lathe([(0.24, 0), (0.27, 0.35), (0.16, 0.7), (0.08, 0.92)], 7).paint("rope")
                m.lathe([(0.285, 0.3), (0.285, 0.38)], 7).paint("reedStem")
            basket.at(x, 0, 0).turn(turn).tilt(x=8)
    elif v == 3:
        # A net thrown over it to dry, with its floats.
        for i in range(7):
            m.box(0.04, 0.04, 2.0).at(-0.6 + i * 0.2, 0.2 - abs(i - 3) * 0.12, 0).paint("net")
            m.box(1.3, 0.04, 0.04).at(0, 0.08, -0.9 + i * 0.3).paint("net")
        for i in range(5):
            m.ball(0.1).at(0.66, -0.2, -0.9 + i * 0.44).paint("canvasRed" if i % 2 else "woodPale")
    elif v == 4:
        # A chimney made like a barrel. It leaks.
        m.lathe([(0.3, 0), (0.38, 0.45), (0.3, 0.95)], 9).paint("crate")
        for y in (0.12, 0.42, 0.74):
            m.lathe([(0.35 + (0.05 if y == 0.42 else 0), y), (0.36 + (0.05 if y == 0.42 else 0), y + 0.08)], 9).paint("iron")
        m.cylinder(0.24, 0.02, 9).at(0, 0.95, 0).paint("bogWood")
    else:
        with m.group() as oar:
            m.box(0.09, 0.09, 1.9).at(0, 0.2, 0).paint("woodPale")
            m.box(0.3, 0.06, 0.62).at(0, 0.21, 1.1).paint("woodPale")
            m.box(0.31, 0.07, 0.16).at(0, 0.21, 1.3).paint("paintBlue")
        oar.tilt(z=0).turn(24)
        for z in (-0.4, 0.4):
            m.box(0.26, 0.26, 0.14).at(z * 0.4, 0, z).paint("bogWood")


@built("long-roof", sits="water")
def long_roof(m, v):
    """
    Fourteen metres of thatch with nothing under it but one torn hole, on the
    side of the pool, where the supper loft is. People walk along its ridge.
    """
    eave, top, half, end = -0.42, 1.5, 3.1, 6.9
    cuts = (-end, -5.5, -1.68, 1.6, 4.4, end)

    def row(side, course, a, b, colour):
        x0, x1 = half * (1 - course / 3) + 0.08, half * (1 - (course + 1) / 3)
        y0, y1 = eave + (top - eave) * course / 3 - 0.04, eave + (top - eave) * (course + 1) / 3
        m.loft([
            [(side * x0, y0, a), (side * x0, y0, b), (side * x1, y1, b), (side * x1, y1, a)],
            [(side * x0, y0 + 0.17, a), (side * x0, y0 + 0.17, b), (side * x1, y1 + 0.13, b), (side * x1, y1 + 0.13, a)],
        ]).paint(colour)

    for side in (-1, 1):
        for i, (a, b) in enumerate(zip(cuts, cuts[1:])):
            for course in range(3):
                if side < 0 and i == 1 and course < 2:
                    continue
                row(side, course, a, b, m.pick(("thatch", "thatch", "thatchWet")))
    for z in (-end + 0.05, end - 0.05):
        m.loft([[(-half + 0.1, eave, z + d), (half - 0.1, eave, z + d), (0, top, z + d)] for d in (-0.06, 0.06)]).paint(
            "thatchWet"
        )
    # Round the hole the thatch hangs in tufts, and the rafters show.
    for z in (-5.3, -3.6, -1.9):
        m.box(0.12, 0.12, 2.3).turn(90).tilt(x=0, z=0).at(-2.0, 0.42, z).paint("bogWood")
    for z in (-4.9, -3.4, -2.2):
        m.box(0.34, 0.24, 0.4).turn(m.between(-20, 20)).at(-1.12, 0.72, z).paint("thatchWet")
    for i in range(7):
        side, z, t = m.pick((-1, 1)), m.between(-6, 6), m.between(0.1, 0.62)
        if side < 0 and -5.9 < z < -1.2:
            z = m.between(0.5, 6)
        x, y = side * half * (1 - t), eave + (top - eave) * t + 0.14
        if i < 3:
            m.ball(m.between(0.3, 0.5)).scale(1, 0.4, 1).at(x, y - 0.04, z).paint(m.pick(("fenMoss", "fenMossSun")))
        else:
            for k in range(2):
                m.box(0.13, 0.17, 0.13).turn(k * 40).at(x + m.between(-0.3, 0.3), y - 0.02, z + m.between(-0.3, 0.3)).paint(
                    "coralLavender"
                )


@built("chimney-stack", sits="water")
def chimney_stack(m, v):
    """The broad top of a drowned stack, flat enough to step across: 0.66 m over the water."""
    m.box(2.1, 2.5, 2.1).at(0, -1.84, 0).paint("fenStone")
    m.box(2.14, 0.4, 2.14).at(0, -0.1, 0).paint("fenStoneWet")
    m.box(2.2, 0.12, 2.2).at(0, 0.54, 0).paint("fenStoneTop")
    m.box(0.62, 0.06, 0.62).at(-0.62, 0.64, -0.62).paint("bogWood")
    for x, z, w, d in ((-0.62, -0.96, 0.82, 0.12), (-0.62, -0.28, 0.82, 0.12), (-0.98, -0.62, 0.12, 0.6), (-0.26, -0.62, 0.12, 0.6)):
        m.box(w, 0.16, d).at(x, 0.64, z).paint("kilnBrick")


@built("drowned-steps", sits="water")
def drowned_steps(m, v):
    """Five pale steps from the mound down into the black pool. The top of the first is at y = 0."""
    for i, colour in enumerate(("fenStoneTop", "fenStoneTop", "fenStone", "fenStoneWet", "fenStoneWet")):
        m.box(2.5 - i * 0.06, 1.0, 0.42).at(m.between(-0.03, 0.03), -1.0 - i * 0.3, -0.62 + i * 0.4).paint(colour)
    for x in (-1.35, 1.35):
        m.box(0.24, 1.62, 1.5).at(x, -1.5, -0.1).paint("fenStone")


@built("garden-wall", sits="water")
def garden_wall(m, v):
    """What is left of a garden wall. One place in it is worn, just wide enough to sit."""
    m.box(3.1, 2.2, 0.44).at(0, -1.7, 0).paint("fenStone")
    m.box(3.14, 0.36, 0.48).at(0, -0.12, 0).paint("fenStoneWet")
    for x, w, h in ((-1.05, 1.0, 0.3), (1.2, 0.75, 0.24)):
        m.box(w, h, 0.5).at(x, 0.5, 0).paint("fenStoneTop")
    m.box(0.9, 0.05, 0.46).at(0.1, 0.5, 0).paint("fenStoneTop")
    for x in (-1.2, -0.7, 1.35):
        m.box(0.5, 0.12, 0.3).turn(m.between(-8, 8)).at(x, 0.76, 0.05).paint(m.pick(("fenMoss", "fenMossSun")))


@built("sunk-lamp-base", sits="water")
def sunk_lamp_base(m, v):
    m.cylinder(0.32, 0.9, 8, top=0.27).at(0, -0.62, 0).paint("fenStoneWet")
    m.cylinder(0.36, 0.1, 8).at(0, 0.24, 0).paint("fenStone")


@built("sunk-lamp", 2)
def sunk_lamp(m, v):
    """
    A street lamp of the old village, its post under the water: a stone hood
    drawn out into a beak over the one side that is glass, towards +z.
    """
    m.cylinder(0.24, 0.08, 8).paint("bronze")
    m.box(0.42, 0.4, 0.42).at(0, 0.08, -0.02).paint("fenStone")
    m.box(0.3, 0.3, 0.06).at(0, 0.13, 0.2).paint("lantern").use("lamp" if v else "solid")
    if not v:
        m.box(0.31, 0.31, 0.05).at(0, 0.125, 0.21).paint("lanternUnlit")
    m.loft([
        [(-0.29, 0.48, -0.27), (0.29, 0.48, -0.27), (0.24, 0.48, 0.3), (0, 0.44, 0.62), (-0.24, 0.48, 0.3)],
        [(-0.12, 0.76, -0.14), (0.12, 0.76, -0.14), (0.1, 0.74, 0.08), (0, 0.6, 0.4), (-0.1, 0.74, 0.08)],
    ]).paint("fenStoneTop")
    if v:
        m.light(0, 0.3, 0.5)


@built("bell-pull-base", sits="water")
def bell_pull_base(m, v):
    m.box(0.14, 2.1, 0.14).tilt(z=5).at(0, -1.3, 0).paint("bogWood")


@built("bell-pull", 2, sits="joint")
def bell_pull(m, v):
    """A door-bell with no door: a bright bell on a hook over a little plate."""
    m.box(0.36, 0.06, 0.06).at(0.06, 0.86, 0).paint("bogWood")
    m.box(0.2, 0.24, 0.05).at(-0.1, 0.5, 0.08).paint("paintWhite")
    m.box(0.1, 0.12, 0.06).at(-0.1, 0.56, 0.09).paint("paintBlue")
    with m.group() as bell:
        m.lathe([(0.13, 0), (0.09, 0.1), (0.04, 0.17)], 7).paint("brass")
        m.box(0.03, 0.16, 0.03).at(0, -0.14, 0).paint("rope")
    bell.at(0.2, 0.66, 0).tilt(z=20 if v else 0)


# --- The living village ---------------------------------------------------------------


def bundle(m, ax, ay, az, bx, by, bz, r, colour="reedStem", sides=6):
    """A tied bundle of reed from one spot to another."""
    dx, dy, dz = bx - ax, by - ay, bz - az
    length = math.sqrt(dx * dx + dy * dy + dz * dz)
    ux, uy, uz = dx / length, dy / length, dz / length
    # Two directions square to it.
    px, py, pz = (uz, 0, -ux) if abs(uy) < 0.95 else (1, 0, 0)
    n = math.sqrt(px * px + py * py + pz * pz)
    px, py, pz = px / n, py / n, pz / n
    qx, qy, qz = uy * pz - uz * py, uz * px - ux * pz, ux * py - uy * px

    def ring(x, y, z, k):
        return [
            (x + k * (px * math.cos(a) + qx * math.sin(a)), y + k * (py * math.cos(a) + qy * math.sin(a)),
             z + k * (pz * math.cos(a) + qz * math.sin(a)))
            for a in (i / sides * math.tau for i in range(sides))
        ]

    return m.loft([ring(ax, ay, az, r), ring(bx, by, bz, r * 0.85)]).paint(colour)


@built("landing-lamp")
def landing_lamp(m, v):
    """The lamp boats are called by: raised on its pulley, it can be seen from the mist."""
    m.box(0.36, 0.24, 0.36).paint("fenStone")
    m.box(0.15, 2.5, 0.15).paint("bogWood")
    m.box(0.1, 0.1, 0.9).at(0, 2.42, 0.3).paint("bogWood")
    m.box(0.05, 0.05, 0.62).tilt(x=-42).at(0, 2.18, 0.2).paint("bogWood")
    m.box(0.035, 1.6, 0.035).at(0, 0.8, 0.12).paint("rope")
    m.cylinder(0.09, 0.08, 6).tilt(z=90).at(0.04, 2.36, 0.66).paint("brass")
    m.box(0.035, 0.18, 0.035).at(0, 2.2, 0.66).paint("rope")
    paper_lamp(m, 0, 2.22, 0.66, 0.52)


@built("umbrella-lamp")
def umbrella_lamp(m, v):
    """
    A paper umbrella three metres across on a bent pole, dimly lit from under:
    where people of the quay sit when it rains.
    """
    m.box(0.12, 3.1, 0.12).paint("bogWood")
    m.cylinder(0.5, 0.16, 8).paint("fenStone")
    ribs = 10
    for i in range(ribs):
        a0, a1 = i / ribs * math.tau, (i + 1) / ribs * math.tau
        rim = [(1.5 * math.cos(a), 2.62, 1.5 * math.sin(a)) for a in (a0, a1)]
        mid = [(0.8 * math.cos(a), 3.04, 0.8 * math.sin(a)) for a in (a0, a1)]
        lit = i % 5 == 2
        m.loft([[rim[0], rim[1], mid[1], mid[0]], [(x, y + 0.05, z) for x, y, z in (rim[0], rim[1], mid[1], mid[0])]]).paint(
            "paintWhite" if i % 2 else "canvas"
        )
        m.loft([
            [mid[0], mid[1], (0, 3.28, 0)], [(x, y + 0.05, z) for x, y, z in (mid[0], mid[1], (0, 3.28, 0))]
        ]).paint("coralLavender" if lit else "paintWhite" if i % 2 else "canvas")
    m.ball(0.09).at(0, 3.26, 0).paint("bogWood")
    paper_lamp(m, 0.34, 2.72, 0, 0.28)


@built("fen-stall")
def fen_stall(m, v):
    """Dorrit Slake's counter: a slate slab with the day's fish on it, a reed screen behind."""
    m.box(2.1, 0.78, 0.8).paint("fenWood")
    for x in (-0.7, 0, 0.7):
        m.box(0.08, 0.7, 0.84).at(x, 0.04, 0).paint("bogWood")
    m.box(2.2, 0.1, 0.94).at(0, 0.78, 0).paint("dropRock")
    for i, (x, z) in enumerate(((-0.75, 0.12), (-0.4, -0.1), (-0.1, 0.16), (0.24, -0.06))):
        with m.group() as fish:
            m.ball(0.1).scale(2.1, 0.7, 0.9).paint("fishSilver" if i % 2 else "fishBlue")
            m.box(0.12, 0.05, 0.16).at(-0.24, 0.04, 0).paint("fishSilver")
        fish.at(x, 0.88, z).turn(m.between(60, 110))
    m.box(0.42, 0.22, 0.42).at(0.78, 0.88, 0).paint("woodPale")
    m.box(0.36, 0.05, 0.36).at(0.78, 1.06, 0).paint("ice")
    for x in (-1.02, 1.02):
        m.box(0.1, 2.35, 0.1).at(x, 0, -0.42).paint("bogWood")
    for i in range(7):
        m.box(0.28, m.between(1.0, 1.25), 0.06).at(-0.9 + i * 0.3, 1.2, -0.44).paint("reedStem" if i % 2 else "thatch")
    m.box(2.36, 0.1, 1.1).tilt(x=14).at(0, 2.42, -0.06).paint("thatch")
    m.box(2.4, 0.1, 0.2).at(0, 2.28, 0.44).paint("reedStem")


@built("fen-kiosk", sits="water")
def fen_kiosk(m, v):
    """The roof over the crossing, on four posts outside the ways, its eaves over every head."""
    for x in (-1.78, 1.78):
        for z in (-1.78, 1.78):
            m.box(0.18, 4.2, 0.18).at(x, -1.2, z).paint("bogWood")
            m.box(0.3, 0.16, 0.3).at(x, 2.84, z).paint("fenRoot")
    for s in (-1, 1):
        m.box(3.9, 0.16, 0.16).at(0, 2.98, s * 1.78).paint("bogWood")
        m.box(0.16, 0.16, 3.9).at(s * 1.78, 2.98, 0).paint("bogWood")
    for i, (r0, y0, r1, y1) in enumerate(((2.15, 3.05, 1.3, 3.5), (1.38, 3.42, 0.5, 3.96))):
        for quarter in range(4):
            with m.group() as slates:
                m.loft([
                    [(-r0, y0, r0), (r0, y0, r0), (r0 - 0.14, y0, r0 - 0.16), (-r0 + 0.14, y0, r0 - 0.16)],
                    [(-r1, y1, r1), (r1, y1, r1), (r1 - 0.1, y1, r1 - 0.12), (-r1 + 0.1, y1, r1 - 0.12)],
                ]).paint("dropRock" if (i + quarter) % 2 else "fenStoneWet")
            slates.turn(quarter * 90)
    m.pyramid(1.1, 0.42, 1.1).at(0, 3.9, 0).paint("fenStoneWet")
    m.box(0.12, 0.3, 0.12).at(0, 4.2, 0).paint("bronze")
    m.box(0.04, 0.5, 0.04).at(0, 2.9, 0).paint("rope")
    paper_lamp(m, 0, 2.9, 0, 0.42)
    # The second rope hangs from the eaves towards the tower.
    m.box(0.05, 1.7, 0.05).at(0, 1.3, -1.4).paint("rope")
    m.ball(0.09).at(0, 1.18, -1.4).paint("rope")


def arch(half, tall, z, count=8):
    """The outline of a hoop of reed, standing across the way it goes along."""
    return [(half * math.cos(i / count * math.pi), tall * math.sin(i / count * math.pi) ** 0.8, z) for i in range(count + 1)]


@built("withy-hall")
def withy_hall(m, v):
    """
    Jory Withy's hall, all of reed: five hoops of bundled stems, matting
    stretched between them, and a mouth that glows in the evening.
    """
    m.loft([arch(2.35, 3.95, -3.4), arch(2.35, 3.95, 3.2)]).paint("thatch")
    for i in range(5):
        z = -3.45 + i * 1.68
        m.loft([arch(2.58, 4.25, z - 0.2), arch(2.58, 4.25, z + 0.2)]).paint("reedStem")
    for x in (-1.2, 0, 1.2):
        y = 3.95 * math.sin(math.acos(x / 2.35)) ** 0.8
        m.box(0.14, 0.14, 7).at(x, y + 0.05, -0.1).paint("thatchWet")
    # The mouth: a frame of darker bundles, light within, and a mat before it.
    m.loft([arch(1.62, 3.0, 3.44, 6), arch(1.62, 3.0, 3.6, 6)]).paint("thatchWet")
    m.loft([arch(1.25, 2.55, 3.58, 6), arch(1.25, 2.55, 3.64, 6)]).paint("windowLit").use("lamp")
    m.box(0.12, 1.7, 0.1).at(0.35, 0, 3.66).paint("fenWood")
    m.box(1.4, 0.1, 0.1).at(0, 1.05, 3.68).paint("fenWood")
    for i, x in enumerate((-0.45, -0.15, 0.6)):
        m.box(0.06, 1.5, 0.06).tilt(z=6 - i * 5).at(x, 0.3, 3.68).paint("bogWood")
    m.light(0, 1.4, 4.4)
    for x in (-1.95, 1.95):
        bundle(m, x, 0, 3.75, x * 0.9, 4.55, 3.6, 0.26, "reedStem", 7)
        m.lathe([(0.3, 0), (0.3, 0.12)], 7).at(x * 0.99, 0.9, 3.74).paint("rope")
    m.box(2.2, 0.05, 1.0).at(0, 0, 4.0).paint("thatchWet")


@built("rod-rack")
def rod_rack(m, v):
    """Six rods upright in a rack. One is tied up with red thread, and Jory will not say why."""
    for x in (-1.0, 1.0):
        m.box(0.12, 1.5, 0.12).at(x, 0, 0).paint("bogWood")
        m.box(0.14, 0.1, 0.6).at(x, 0, 0).paint("bogWood")
    for y in (0.42, 1.3):
        m.box(2.2, 0.1, 0.14).at(0, y, 0).paint("fenWood")
    colours = ("bogWood", "woodPale", "reedStem", "fenWood", "woodPale", "ghostPath")
    for i, colour in enumerate(colours):
        x = -0.85 + i * 0.34
        tall = (2.5, 2.8, 2.6, 2.35, 2.85, 2.7)[i]
        m.box(0.07, tall, 0.07).tilt(x=-3).at(x, 0.06, 0.1).paint(colour)
        m.box(0.1, 0.34, 0.1).at(x, 0.1, 0.1).paint("clothNavy" if i % 2 else "thatchWet")
        m.box(0.13, 0.12, 0.13).at(x, 0.55, 0.14).paint("brass" if i % 2 else "bronzeDark")
    m.box(0.09, 0.3, 0.09).tilt(x=-3).at(-0.17, 2.3, -0.02).paint("reedGlow").use("glow")
    for y in (0.9, 1.1, 1.65):
        m.box(0.12, 0.05, 0.12).at(0.51, y, 0.04).paint("paintRed")


@built("reed-bundle", 2)
def reed_bundle(m, v):
    if v == 0:
        for x, y in ((-0.3, 0.2), (0.3, 0.2), (0, 0.6)):
            bundle(m, x, y, -0.8, x + 0.03, y, 0.8, 0.24)
            for z in (-0.4, 0.4):
                bundle(m, x, y, z - 0.05, x, y, z + 0.05, 0.27, "rope")
    else:
        for i in range(4):
            a = i / 4 * math.tau + 0.5
            x, z = 0.34 * math.cos(a), 0.34 * math.sin(a)
            bundle(m, x, 0, z, x * 0.2, 1.55 + 0.12 * (i % 2), z * 0.2, 0.2, "reedStem" if i % 2 else "thatch")
        m.cylinder(0.38, 0.1, 8, top=0.34).at(0, 0.8, 0).paint("rope")


@built("punt", 3, sits="water")
def punt(m, v):
    """
    A long flat boat along z. The second is covered, with a lamp and a shelf:
    somebody lives in it. The third is moored outside the mist, with a slate.
    """
    def hull(inset, y0, y1):
        return [
            [(-0.4 + inset, y0, -2.1), (0.4 - inset, y0, -2.1), (0.52 - inset, y0, 0), (0.4 - inset, y0, 2.1), (-0.4 + inset, y0, 2.1), (-0.52 + inset, y0, 0)],
            [(-0.46 + inset, y1, -2.4 + inset), (0.46 - inset, y1, -2.4 + inset), (0.7 - inset, y1, 0), (0.46 - inset, y1, 2.4 - inset), (-0.46 + inset, y1, 2.4 - inset), (-0.7 + inset, y1, 0)],
        ]
    m.loft(hull(0, -0.12, 0.36)).paint("bogWood")
    m.loft(hull(0.1, 0.1, 0.365)).paint("fenRoot")
    for z in (-1.5, -0.2, 1.3):
        m.box(1.0 if abs(z) > 1 else 1.2, 0.06, 0.34).at(0, 0.34, z).paint("fenDeck")
    if v == 0:
        m.box(0.07, 0.07, 4.2).turn(4).at(0.3, 0.42, 0).paint("woodPale")
        m.box(0.34, 0.2, 0.34).at(-0.2, 0.4, 1.6).paint("thatch")
        return
    for z in (-1.1, 0.7) if v == 1 else (-0.9, 0.9):
        for x in (-0.58, 0.58):
            m.box(0.07, 1.25, 0.07).at(x, 0.3, z).paint("bogWood")
    if v == 1:
        count = 6
        rings = [
            [(0.68 * math.cos(i / count * math.pi), 1.05 + 0.55 * math.sin(i / count * math.pi), z) for i in range(count + 1)]
            for z in (-1.3, 0.9)
        ]
        m.loft(rings).paint("canvas")
        for z in (-1.3, -0.2, 0.86):
            m.loft([
                [(0.71 * math.cos(i / count * math.pi), 1.05 + 0.58 * math.sin(i / count * math.pi), z + d) for i in range(count + 1)]
                for d in (0, 0.08)
            ]).paint("fenMoss")
        m.box(1.1, 0.06, 0.24).at(0, 0.85, -1.05).paint("fenDeck")
        for x, colour in ((-0.3, "paintBlue"), (0, "paintWhite"), (0.28, "kilnBrick")):
            m.cylinder(0.07, 0.14, 6).at(x, 0.91, -1.05).paint(colour)
        m.box(0.07, 1.5, 0.07).at(0, 0.3, 1.9).paint("bogWood")
        paper_lamp(m, 0, 1.75, 1.9, 0.3)
    else:
        m.box(1.5, 0.07, 2.1).tilt(z=5).at(0, 1.55, 0).paint("canvas")
        m.box(1.52, 0.08, 0.3).tilt(z=5).at(0, 1.55, 0.4).paint("clothPurple")
        m.box(0.07, 1.75, 0.07).at(0, 0.3, 1.95).paint("bogWood")
        paper_lamp(m, 0, 2.0, 1.95, 0.42)
        with m.group() as slate:
            m.box(0.66, 0.5, 0.05).paint("fenWood")
            m.box(0.56, 0.4, 0.06).at(0, 0.05, 0.01).paint("clothNavy")
            for i, w in enumerate((0.4, 0.3, 0.36)):
                m.box(w, 0.04, 0.02).at(-0.02, 0.32 - i * 0.1, 0.05).paint("paintWhite")
        slate.at(0.62, 0.55, 0.6).turn(70)


@built("eel-trap")
def eel_trap(m, v):
    """A woven bottle of reed, lying down."""
    with m.group() as trap:
        m.lathe([(0.3, 0), (0.33, 0.25), (0.28, 0.6), (0.14, 0.85), (0.16, 1.08)], 8).paint("reedStem")
        for y, r in ((0.12, 0.34), (0.45, 0.33), (0.74, 0.24)):
            m.lathe([(r, y), (r, y + 0.07)], 8).paint("rope")
    trap.tilt(x=84).at(0, 0.29, -0.5)


@built("cutting-horse")
def cutting_horse(m, v):
    m.box(0.4, 0.1, 1.4).at(0, 0.52, 0).paint("fenWood")
    for x in (-0.24, 0.24):
        for z in (-0.52, 0.52):
            m.box(0.09, 0.56, 0.09).tilt(z=x * 24).at(x * 1.25, 0, z).paint("bogWood")
    m.box(0.66, 0.08, 0.1).at(0, 0.8, 0.3).paint("bogWood")
    m.box(0.08, 0.3, 0.1).at(0.26, 0.56, 0.3).paint("bogWood")
    for i in range(3):
        bundle(m, -0.5, 0.66 + 0.02 * i, 0.14 - i * 0.12, 0.6, 0.7, 0.2 - i * 0.14, 0.05, "reedStem", 5)


@built("bottle-kiln")
def bottle_kiln(m, v):
    """Linnet Kilner's kiln, a brick bottle with a mouth of embers towards +z."""
    m.lathe([(1.85, 0), (1.9, 0.5), (1.78, 1.5), (1.3, 2.5), (0.72, 3.3), (0.56, 4.1), (0.66, 4.6), (0.66, 4.75)], 12).paint("kilnBrick")
    for y, r in ((0.55, 1.93), (1.5, 1.82), (2.5, 1.35)):
        m.lathe([(r, y), (r, y + 0.13)], 12).paint("fenRootTop")
    m.cylinder(0.5, 0.05, 10).at(0, 4.74, 0).paint("emberMid").use("flame")
    m.box(1.3, 1.5, 0.5).at(0, 0, 1.72).paint("fenRootTop")
    m.box(1.5, 0.18, 0.6).at(0, 1.42, 1.74).paint("fenStone")
    m.box(0.8, 1.05, 0.1).at(0, 0.18, 1.95).paint("emberMid").use("flame")
    for i in range(3):
        m.box(0.86, 0.07, 0.08).at(0, 0.36 + i * 0.3, 2.0).paint("bogWood")
    m.light(0, 0.8, 2.4)
    m.box(0.9, 0.08, 0.5).at(0, 0, 2.2).paint("fenStone")


@built("mask-rack")
def mask_rack(m, v):
    """Masks drying: a row of white ovals, one of them turned to the wall."""
    for x in (-1.0, 1.0):
        m.box(0.1, 1.68, 0.1).at(x, 0, 0).paint("bogWood")
        m.box(0.1, 0.08, 0.4).at(x, 0, 0).paint("bogWood")
    for y in (0.72, 1.5):
        m.box(2.1, 0.08, 0.08).at(0, y, 0).paint("fenWood")
    for i in range(8):
        x, y = -0.78 + (i % 4) * 0.52, 1.02 if i < 4 else 0.24
        turned = i == 6
        with m.group() as mask:
            m.lathe([(0.0, -0.2), (0.15, -0.08), (0.15, 0.12), (0.0, 0.22)], 6).scale(1, 1, 0.45).paint(
                "fenWood" if turned else "paintWhite"
            )
            if not turned:
                for side in (-0.06, 0.06):
                    m.box(0.06, 0.03, 0.04).at(side, 0.02, 0.07).paint("clothNavy")
                m.box(0.05, 0.05, 0.03).at(0, -0.09, 0.07).paint("paintBlue" if i % 2 else "blossom")
        mask.at(x, y + 0.2, 0.08)


@built("mender-bench")
def mender_bench(m, v):
    m.box(1.8, 0.1, 0.8).at(0, 0.66, 0).paint("fenWood")
    for x in (-0.75, 0.75):
        m.box(0.12, 0.66, 0.66).at(x, 0, 0).paint("bogWood")
    # Bits of a white mask, joined with lines of gold.
    for x, z, w, d, turn in ((-0.5, 0.1, 0.3, 0.2, 12), (-0.2, -0.05, 0.24, 0.26, -20), (-0.34, 0.24, 0.2, 0.14, 40)):
        m.box(w, 0.06, d).turn(turn).at(x, 0.76, z).paint("paintWhite")
    m.box(0.4, 0.075, 0.03).turn(24).at(-0.36, 0.76, 0.08).paint("sunGold")
    m.box(0.3, 0.075, 0.03).turn(-50).at(-0.26, 0.76, 0.12).paint("sunGold")
    m.cylinder(0.1, 0.18, 7).at(0.35, 0.76, -0.15).paint("paintBlue")
    for i in range(4):
        m.box(0.025, 0.3, 0.025).tilt(z=-12 + i * 8).at(0.31 + i * 0.03, 0.88, -0.15).paint("woodPale")
    m.cylinder(0.09, 0.08, 7).at(0.62, 0.76, 0.12).paint("sunGold")
    m.box(0.5, 0.42, 0.4).at(0.1, 0, 0.75).paint("fenWood")


@built("mannerly-house")
def mannerly_house(m, v):
    """
    Aunt Posset's: the one whole house of the living village, cream and white
    under a red roof, its door towards +z with five bell-pulls beside it.
    """
    wide, long, tall = 4.2, 5.2, 2.5
    m.box(wide + 0.3, 0.3, long + 0.3).paint("fenStone")
    m.box(wide, tall, long).at(0, 0.2, 0).paint("wall")
    for x in (-1, 1):
        for z in (-1, 1):
            m.box(0.2, tall, 0.2).at(x * wide / 2, 0.2, z * long / 2).paint("paintWhite")
        for z in (-1.3, 1.3):
            m.box(0.1, 1.05, 1.0).at(x * (wide / 2 + 0.02), 1.05, z).paint("windowLit").use("window")
            m.box(0.12, 0.1, 1.24).at(x * (wide / 2 + 0.04), 0.96, z).paint("paintWhite")
            m.box(0.13, 1.05, 0.07).at(x * (wide / 2 + 0.03), 1.05, z).paint("paintWhite")
    for x in (-1.35, 1.35):
        m.box(0.85, 1.05, 0.1).at(x, 1.05, long / 2 + 0.02).paint("windowLit").use("window")
        m.box(0.07, 1.05, 0.13).at(x, 1.05, long / 2 + 0.03).paint("paintWhite")
        m.box(1.0, 0.24, 0.24).at(x, 0.76, long / 2 + 0.14).paint("fenWood")
        m.box(0.9, 0.16, 0.2).at(x, 0.98, long / 2 + 0.14).paint("coralLavender")
    m.box(0.94, 1.86, 0.12).at(0, 0.3, long / 2 + 0.03).paint("paintBlue")
    m.box(0.2, 0.2, 0.05).at(0, 1.6, long / 2 + 0.1).paint("windowLit").use("window")
    for i in range(5):
        m.box(0.07, 0.09, 0.07).at(0.62, 0.95 + i * 0.17, long / 2 + 0.05).paint("brass")
    m.box(1.5, 0.12, 0.7).at(0, 0.18, long / 2 + 0.45).paint("fenStoneTop")
    m.box(1.7, 0.1, 0.9).tilt(x=16).at(0, 2.36, long / 2 + 0.42).paint("roof")
    # The roof: two slopes in two courses, a ridge, and gables.
    half, ridge_y, eave = wide / 2 + 0.45, 4.3, 2.58
    for side in (-1, 1):
        for i, (t0, t1) in enumerate(((0, 0.52), (0.48, 1.0))):
            x0, x1 = half * (1 - t0), half * (1 - t1)
            y0, y1 = eave + (ridge_y - eave) * t0 + i * 0.07, eave + (ridge_y - eave) * t1 + i * 0.07
            m.loft([
                [(side * x0, y0, -3.05), (side * x0, y0, 3.05), (side * x1, y1, 3.05), (side * x1, y1, -3.05)],
                [(side * x0, y0 + 0.14, -3.05), (side * x0, y0 + 0.14, 3.05), (side * x1, y1 + 0.14, 3.05), (side * x1, y1 + 0.14, -3.05)],
            ]).paint("roof" if i else "roofDark")
    for z in (-long / 2, long / 2):
        m.loft([[(-wide / 2, 2.6, z + d), (wide / 2, 2.6, z + d), (0, 4.24, z + d)] for d in (-0.08, 0.08)]).paint("wall")
    m.cylinder(0.26, 0.06, 8).tilt(x=90).at(0, 3.2, long / 2 + 0.08).paint("windowLit").use("window")
    m.box(0.3, 0.16, 6.2).at(0, 4.38, 0).paint("roofDark")
    m.box(0.62, 1.4, 0.62).at(1.1, 3.4, -1.4).paint("kilnBrick")
    m.box(0.76, 0.14, 0.76).at(1.1, 4.76, -1.4).paint("fenStone")


@built("laid-table")
def laid_table(m, v):
    """Laid for six, every day. Nobody has ever sat down at it while anyone was looking."""
    m.box(2.2, 0.08, 1.0).at(0, 0.68, 0).paint("paintWhite")
    m.box(2.24, 0.2, 0.05).at(0, 0.54, 0.5).paint("paintWhite")
    m.box(2.24, 0.2, 0.05).at(0, 0.54, -0.5).paint("paintWhite")
    for x in (-0.9, 0.9):
        m.box(0.12, 0.68, 0.7).at(x, 0, 0).paint("fenWood")
    for x in (-0.7, 0, 0.7):
        for z in (-0.3, 0.3):
            m.cylinder(0.13, 0.03, 8).at(x, 0.76, z).paint("fishBlue")
            m.cylinder(0.08, 0.035, 6).at(x, 0.765, z).paint("paintWhite")
    m.cylinder(0.12, 0.18, 7, top=0.09).at(0.33, 0.76, 0).paint("bronze")
    m.cylinder(0.06, 0.2, 6).at(-0.36, 0.76, 0).paint("paintBlue")
    m.ball(0.1).at(-0.36, 0.94, 0).paint("coralLavender")


@built("humming-well")
def humming_well(m, v):
    """A round black mouth under a beam. One bucket always comes up wet, the other sooty."""
    m.lathe([(0.8, 0), (0.78, 0.62)], 10).paint("fenStone")
    m.lathe([(0.84, 0.6), (0.84, 0.76)], 10).paint("fenStoneTop")
    m.cylinder(0.58, 0.03, 10).at(0, 0.75, 0).paint("bogWood")
    for x in (-0.76, 0.76):
        m.box(0.14, 2.1, 0.14).at(x, 0.1, 0).paint("bogWood")
    m.box(1.8, 0.14, 0.14).at(0, 2.1, 0).paint("bogWood")
    m.cylinder(0.13, 0.9, 7).tilt(z=90).at(0.45, 1.8, 0).paint("rope")
    for x, y, colour in ((-0.26, 1.1, "fenStoneWet"), (0.28, 0.86, "bogWood")):
        m.box(0.03, 1.75 - y, 0.03).at(x, y + 0.2, 0).paint("rope")
        m.cylinder(0.15, 0.26, 7, top=0.18).at(x, y, 0).paint(colour)
    m.prism(2.0, 0.34, 0.9).turn(90).at(0, 2.2, 0).paint("thatchWet")
