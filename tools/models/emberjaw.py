"""
The ground of Emberjaw Caldera (task 4.8): a fire giant asleep on his back in
the sea, his mouth open. The shore lies under his chin, a ring of jaw goes
round the mouth, his tongue is the town's square, and his face is a plateau
with a nose to climb, two shut eyes and hair of basalt.

Everything only this island has goes in the group `islet-emberjaw-caldera`,
which the page loads when a player sails near. The outlines are game data in
packages/content/src/maps/emberjawCaldera.json and what stands where is in
emberjawCaldera.ts beside it. All of it is made as the first camera sees him,
with his chin at +z, and turned by 45 degrees where it is placed.

The lava is the page's (apps/client/src/water/Lava.ts), and so are the lids of
his eyes, the smoke of his breath and the embers (apps/client/src/caldera).
"""

import json
import math
import os

import bmesh

from kit import grow, model, to_blender
from near_kit import ring, sea_floor

_MAP = os.path.join(
    os.path.dirname(os.path.abspath(__file__)),
    "..", "..", "packages", "content", "src", "maps", "emberjawCaldera.json",
)
with open(_MAP, encoding="utf-8") as _file:
    SHAPE = json.load(_file)

GROUP = "islet-emberjaw-caldera"
SAND, JAW, TONGUE, FACE, NOSE, LAVA = 0.5, 2.2, 1.7, 4.8, 8.0, 1.2
SKIN, SKIN_SIDE, SKIN_DARK = "fenRootTop", "fenRoot", "bogWood"
GUM, GUM_DARK = "kilnBrick", "roofDark"


def ember(name, variants=1, sits="ground"):
    return model(name, GROUP, variants=variants, sits=sits)


def outline_of(name):
    return [tuple(corner) for corner in SHAPE["land"][name]]


MOUTH = [tuple(corner) for corner in SHAPE["mouth"]]


def area_of(outline):
    return sum(x0 * z1 - x1 * z0 for (x0, z0), (x1, z1) in zip(outline, outline[1:] + outline[:1])) / 2


def inside(outline, x, z):
    within = False
    for (xi, zi), (xj, zj) in zip(outline, outline[-1:] + outline[:-1]):
        if (zi > z) != (zj > z) and x < (xj - xi) * (z - zi) / (zj - zi) + xi:
            within = not within
    return within


def plate(m, outline, hole, top, foot, spread=0.0, hole_spread=0.0):
    """
    A slab of ground with a hole in it. Its outer side leans outward and the
    side of the hole inward, each by its own spread at the foot.
    """
    bm = bmesh.new()
    loops = []
    for corners, lean in ((outline, spread), (hole, -hole_spread)):
        above = [bm.verts.new(to_blender(x, top, z)) for x, z in corners]
        below = [bm.verts.new(to_blender(x, foot, z)) for x, z in grow(corners, lean)]
        loops.append((above, below))
    edges = []
    for above, below in loops:
        count = len(above)
        for i in range(count):
            j = (i + 1) % count
            bm.faces.new((above[i], above[j], below[j], below[i]))
            edges.append(bm.edges.get((above[i], above[j])))
    bmesh.ops.triangle_fill(bm, edges=edges, use_beauty=True)
    part = m._add(bm)
    bm.faces.ensure_lookup_table()
    if sum(face.normal.z * face.calc_area() for face in bm.faces) < 0:
        bmesh.ops.reverse_faces(bm, faces=bm.faces[:])
    return part


def band(m, outline, rows):
    """A strip following an outline, such as a rim: its cross-section as (outward, height), from the outside in."""
    bm = bmesh.new()
    loops = [[bm.verts.new(to_blender(x, y, z)) for x, z in grow(outline, out)] for out, y in rows]
    count = len(outline)
    for a, b in zip(loops, loops[1:]):
        for i in range(count):
            j = (i + 1) % count
            bm.faces.new((a[i], a[j], b[j], b[i]))
    part = m._add(bm)
    bm.faces.ensure_lookup_table()
    if sum(face.normal.z * face.calc_area() for face in bm.faces) < 0:
        bmesh.ops.reverse_faces(bm, faces=bm.faces[:])
    return part


def ridge(m, points, width, height, colour, y, slot="solid", sink=0.3):
    """A low roll of ground along a line of (x, z) points, or a crack if it is flat."""
    for (ax, az), (bx, bz) in zip(points, points[1:]):
        long = math.hypot(bx - ax, bz - az) + width * 0.35
        turn = math.degrees(math.atan2(-(bz - az), bx - ax))
        m.loft(
            [
                [(-long / 2, -sink, -width / 2), (long / 2, -sink, -width / 2), (long / 2, -sink, width / 2), (-long / 2, -sink, width / 2)],
                [(-long / 2, height, -width / 5), (long / 2, height, -width / 5), (long / 2, height, width / 5), (-long / 2, height, width / 5)],
            ]
        ).turn(turn).at((ax + bx) / 2, y, (az + bz) / 2).paint(colour).use(slot)


def crack(m, points, y, width=0.16):
    """A crack in his skin with the fire showing: dark at its edges, and never straight for long."""
    points = [points[0], *m.uneven(points[1:-1], 9, 0.3), points[-1]] if len(points) > 3 else list(points)
    broken = []
    for (ax, az), (bx, bz) in zip(points, points[1:]):
        off = m.between(0.18, 0.4) * m.pick((-1, 1))
        long = math.hypot(bx - ax, bz - az) or 1
        broken += [(ax, az), ((ax + bx) / 2 - (bz - az) / long * off, (az + bz) / 2 + (bx - ax) / long * off)]
    points = [*broken, points[-1]]
    for (ax, az), (bx, bz) in zip(points, points[1:]):
        long = math.hypot(bx - ax, bz - az) + width
        turn = math.degrees(math.atan2(-(bz - az), bx - ax))
        at = ((ax + bx) / 2, (az + bz) / 2)
        m.box(long + 0.12, 0.03, width + 0.3).turn(turn).at(at[0], y, at[1]).paint(SKIN_DARK)
        m.box(long, 0.05, width).turn(turn).at(at[0], y, at[1]).paint("coralOrange").use("flame")


@ember("isle-emberjaw-shore", sits="water")
def isle_emberjaw_shore(m, v):
    """Black sand under his chin, and the sea floor falling away round all of him."""
    shore = m.uneven(outline_of("shore"), 2.4, 0.3)
    m.land(grow(shore, 0.5), 0.14, -1.2, 2.2).paint("belowRock")
    m.land(shore, SAND, 0.0, 0.6).paint("iron")
    for x, z, across, deep, colour in (
        (-8, 37, 7, 2.6, "rockDark"), (12, 35, 5, 2, "rockDark"), (-24, 31, 4.5, 3, "rockDark"),
        (27, 24, 2.8, 4.5, "rockDark"), (-31.6, 20, 2.2, 4.5, "rockDark"), (1, 39.5, 5, 1.4, "rock"),
        (-17, 36, 3, 1.6, "belowRock"), (20, 31.4, 3, 1.6, "belowRock"), (-29.6, 26.4, 2, 1.8, "belowRock"),
    ):
        patch = m.uneven([(x + px * across, z + pz * deep) for px, pz in ring(1, 9)], 9, 0.3)
        m.land(patch, SAND + 0.02, SAND - 0.1, 0.08).paint(colour)
    # Where the giant himself goes down into the water.
    face = m.uneven(outline_of("face"), 4, 0.3)
    m.land(grow(face, 1.6), 0.3, -2.4, 1.4).paint(SKIN_DARK)
    sea_floor(m, face, 3.0, 5, "dropRock", "belowRock")
    m.land(grow(shore, 1.6), -1.12, -2.6, 4.2).paint("dropRock")
    m.land(grow(shore, 6), -2.62, -6.5, 8).paint("belowRock")


@ember("isle-emberjaw-jaw", sits="water")
def isle_emberjaw_jaw(m, v):
    """The jaw round the open mouth, its gums, and the tongue."""
    jaw = m.uneven(outline_of("jaw"), 4.2, 0.18)
    plate(m, grow(jaw, 0.12), grow(MOUTH, 0.3), JAW - 0.3, -0.8, 1.5, 0.5).paint(SKIN_SIDE)
    plate(m, grow(jaw, -0.25), grow(MOUTH, 0.9), JAW, JAW - 0.34, 0.1, 0.0).paint(SKIN)
    # The gums, and the line where the lava keeps them hot.
    band(m, MOUTH, ((1.7, JAW - 0.05), (1.35, JAW + 0.16), (0.5, JAW + 0.16), (0.05, JAW - 0.14), (-0.05, LAVA - 0.3))).paint(GUM)
    band(m, MOUTH, ((0.06, LAVA + 0.4), (-0.1, LAVA + 0.36), (-0.16, LAVA - 0.2))).paint("coralOrange").use("flame")
    # The tongue: dark at the sides, worn pale on top, with its furrow down the middle.
    tongue = m.uneven(outline_of("tongue"), 2.6, 0.12)
    m.land(grow(tongue, 0.05), TONGUE - 0.22, 0.6, 0.4).paint(GUM_DARK)
    band(m, tongue, ((0.42, LAVA - 0.2), (0.34, LAVA + 0.12), (0.12, LAVA + 0.14))).paint("coralOrange").use("flame")
    m.land(grow(tongue, -0.28), TONGUE, TONGUE - 0.26, 0.12).paint(GUM)
    for i in range(7):
        m.box(0.34, 0.04, 1.5).at(m.between(-0.12, 0.12), TONGUE - 0.02, 3.6 + i * 1.9).turn(m.between(-7, 7)).paint(GUM_DARK)
    # His taste buds, along the rim where nobody trips over them.
    rim = grow(outline_of("tongue"), -0.75)
    for (ax, az), (bx, bz) in zip(rim, rim[1:] + rim[:1]):
        for t in (0.2, 0.7):
            x, z = ax + (bx - ax) * t, az + (bz - az) * t
            if abs(x) < 2 and z > 14:
                continue
            size = m.between(0.22, 0.34)
            m.lathe([(size, 0), (size * 0.8, 0.09), (0, 0.13)], 6).at(x, TONGUE - 0.02, z).paint("blush")
    # The square: slabs of slag laid in a ring round where Barnaby stands.
    for radius, count in ((1.5, 7), (2.7, 12), (3.9, 17)):
        for i in range(count):
            a = (i + (radius * 0.31)) / count * math.tau
            x, z = radius * 1.35 * math.cos(a), 10.4 + radius * math.sin(a) * 0.86
            if m.between(0, 1) < 0.1 or not inside(rim, x, z):
                continue
            m.box(m.between(0.85, 1.15), 0.05, m.between(0.7, 0.9)).at(x, TONGUE - 0.01, z).turn(
                -math.degrees(a) + 90 + m.between(-8, 8)
            ).paint(m.pick(("rockDark", "iron", "rockDark", "rock")))


@ember("isle-emberjaw-face", sits="water")
def isle_emberjaw_face(m, v):
    """His face: a plateau with a lip rolled over the teeth, and the nose, which can be walked up."""
    face = m.uneven(outline_of("face"), 4.4, 0.16)
    m.land(grow(face, 0.05), FACE - 0.4, -0.8, 1.5).paint(SKIN_SIDE)
    m.land(grow(face, -0.22), FACE, FACE - 0.42, 0.2).paint(SKIN)
    # A darker course where the damp climbs, and the gum that the upper teeth hang from.
    m.land(grow(face, 0.5), 1.0, -0.8, 0.9).paint(SKIN_DARK)
    edge = [corner for corner in outline_of("face") if corner[1] > -10.61 and abs(corner[0]) < 19]
    m.loft(
        [
            [(x, y + (0.16 if abs(x) in (6, 11.6) else 0), z + out) for y, out in (
                (3.0, -0.1), (3.1, 0.75), (4.2, 0.95), (4.95, 0.4), (5.2, -0.6), (4.7, -1.5), (3.2, -1.3))]
            for x, z in edge
        ]
    ).paint(GUM)
    # The bow of the lip, under the nose.
    m.ball(1.0, 1).scale(2.4, 0.42, 0.8).at(0, FACE - 0.1, -11.2).paint(GUM_DARK)
    # The nose: its ridge climbs from between the eyes to the tip.
    line = ((-26.2, 2.0, 0.0), (-25.2, 2.1, 0.08), (-20.6, 3.2, 1.45), (-15.4, 4.5, 3.0), (-13.4, 4.1, 3.2), (-12.4, 3.6, 3.2))
    rings = []
    for z, half, high in line:
        top = FACE + high
        rings.append(
            [(-half - 0.55, FACE - 0.3, z), (-half - 0.02, max(FACE - 0.1, top - 0.5), z), (-half + 0.4, top, z),
             (half - 0.4, top, z), (half + 0.02, max(FACE - 0.1, top - 0.5), z), (half + 0.55, FACE - 0.3, z)]
        )
    m.loft(rings).paint(SKIN)
    for side in (-1, 1):
        # A wing of the nose, and the nostril his breath comes out of, lit from inside.
        m.ball(1.5, 2).scale(1.05, 0.85, 1.25).at(side * 4.1, FACE - 0.5, -14.0).paint(SKIN)
        with m.group() as nostril:
            m.lathe([(1.0, 0), (1.0, 0.12)], 10).paint(SKIN_DARK)
            m.lathe([(0.8, 0.1), (0.8, 0.17)], 10).paint("eye")
            m.lathe([(0.5, 0.16), (0.5, 0.21)], 8).at(0, 0, 0.16).paint("coralOrange").use("flame")
        nostril.at(side * 1.95, FACE + 1.05, -12.46).tilt(x=90)
        # From the nose to the corner of the mouth, as on anybody who has smiled a lot.
        ridge(m, [(side * 6.0, -14.6), (side * 9.4, -12.6), (side * 13.4, -11.9), (side * 18.6, -12.3)], 1.0, 0.32, SKIN_SIDE, FACE)
        # Bags under his eyes. He has slept long, but he has never slept well.
        ridge(m, [(side * 6.6, -23.0), (side * 9.6, -21.5), (side * 13, -21.1), (side * 16.6, -21.9), (side * 18.6, -23.6)], 0.95, 0.26, SKIN_SIDE, FACE)
        ridge(m, [(side * 20.2, -25.4), (side * 22.4, -24.4)], 0.55, 0.2, SKIN_SIDE, FACE)
        ridge(m, [(side * 20.4, -27.2), (side * 22.8, -27.4)], 0.55, 0.2, SKIN_SIDE, FACE)
    # Wrinkles across the brow.
    for z, half in ((-37.6, 12), (-39.4, 9)):
        ridge(m, [(-half, z + 1.0), (-half * 0.45, z - 0.1), (half * 0.45, z - 0.1), (half, z + 1.0)], 0.8, 0.22, SKIN_SIDE, FACE)


def _paving(m, points, y, wide=1.5):
    """Slabs of slag along a way."""
    for (ax, az), (bx, bz) in zip(points, points[1:]):
        length = math.hypot(bx - ax, bz - az)
        count = max(1, round(length / 0.95))
        for i in range(count):
            t = (i + 0.5) / count
            x, z = ax + (bx - ax) * t, az + (bz - az) * t
            m.box(m.between(0.8, wide), 0.05, m.between(0.6, 0.8)).at(
                x + m.between(-0.22, 0.22), y - 0.01, z + m.between(-0.1, 0.1)
            ).turn(math.degrees(math.atan2(bx - ax, bz - az)) + m.between(-9, 9)).paint(
                m.pick(("rockDark", "iron", "rockDark"))
            )


@ember("isle-emberjaw-skin")
def isle_emberjaw_skin(m, v):
    """What lies flat on him: ways of slag slabs, drifts of ash, freckles, and cracks with the fire in them."""
    with m.group() as all_of_it:
        for x, z, across, deep, y, colour in (
            (-25.6, 6, 3.2, 5, JAW, "rockDark"), (25.8, 5, 3.0, 5.4, JAW, "rockDark"), (-15, 25, 4, 1.8, JAW, SKIN_SIDE),
            (13.6, 25.6, 4, 1.6, JAW, "rockDark"), (0, 25.6, 5, 2.6, JAW, SKIN_SIDE),
            (-20.6, -18.6, 6.4, 3.9, FACE, GUM), (20.6, -18.6, 6.4, 3.9, FACE, GUM),
            (0, -34, 6.4, 4.2, FACE, SKIN_SIDE), (-27.4, -29, 3, 4, FACE, "rockDark"), (27.2, -30, 3, 4, FACE, "rockDark"),
            (-17, -36.6, 5, 2, FACE, "rockDark"), (17.2, -36.4, 5, 2, FACE, "rockDark"),
        ):
            patch = m.uneven([(x + px * across, z + pz * deep) for px, pz in ring(1, 10)], 9, 0.45)
            m.land(patch, y + 0.015, y - 0.1, 0.1).paint(colour)
        # Freckles over the nose and the cheeks.
        for side in (-1, 1):
            for x, z, r in ((7.4, -17.4, 0.4), (9.2, -18.6, 0.28), (8.6, -16.0, 0.24), (11.4, -17.6, 0.36), (12.8, -19.2, 0.26),
                            (14.2, -16.8, 0.3), (10.4, -20.0, 0.22), (16.2, -18.6, 0.24)):
                m.lathe([(r, 0), (r, 0.03)], 7).at(side * x, FACE, z).paint(SKIN_DARK)
        # From the chin through the gate, round the teeth, up the cheeks and to the shrine.
        _paving(m, [(0, 30.4), (0, 21.2)], JAW, 1.6)
        for side in (-1, 1):
            _paving(m, [(side * 1.2, 24.6), (side * 9.6, 24.2), (side * 16.6, 20.2), (side * 21.8, 13.8), (side * 24, 7), (side * 24.6, 0), (side * 25.2, -5)], JAW, 1.3)
            _paving(m, [(side * 25.2, -11.6), (side * 22, -13.6), (side * 12, -13.7), (side * 8.4, -16.4), (side * 6.4, -20), (side * 4.4, -26.6), (side * 1.4, -28.4)], FACE, 1.2)
        _paving(m, [(0, -27), (0, -31.6)], FACE, 1.4)
        # Cracks, wide where he is thin.
        for line, y in (
            ([(-19, -12.8), (-20.6, -16), (-19.6, -18), (-22.4, -20.6)], FACE), ([(24.4, -14.6), (26, -17.4), (24.6, -19.4)], FACE),
            ([(-6.4, -27.6), (-7.2, -30), (-6, -31.4)], FACE), ([(5.8, -38), (8, -39.6), (7.4, -41)], FACE),
            ([(-29.4, -23), (-28, -25), (-29.8, -27.4), (-28.6, -30)], FACE), ([(18, -34.6), (20.4, -33.4), (22.6, -35)], FACE),
            ([(-27.2, 1), (-26, -1.6), (-27.8, -4)], JAW), ([(28.4, -2), (27, -4.4), (28.6, -6.6)], JAW),
            ([(-22.6, 17.4), (-20.8, 19), (-21.4, 21)], JAW), ([(12, 28), (14.6, 26.8), (16.4, 27)], JAW),
            ([(-4.6, 26.6), (-6.4, 25.6), (-8, 26.4)], JAW), ([(26.6, 9.6), (25.4, 11.4), (26.4, 13.6)], JAW),
            ([(-20, 30.6), (-22.6, 31), (-24, 33)], SAND), ([(14, 33.4), (16.6, 34.6), (18.6, 33.8)], SAND),
        ):
            crack(m, line, y + 0.01)
    # Its origin is the sand of the shore, the lowest that any of it lies on.
    all_of_it.at(0, -SAND, 0)


# --- Ways up and across ----------------------------------------------------------


def _flight(m, rise, count, width):
    """Steps climbing towards -z, their top at z = 0, between two banks of his skin."""
    tread = 0.36
    each = rise / count
    for i in range(count):
        m.box(width, each * (count - i), tread).at(0, 0, tread * (i + 0.5)).paint("rockDark" if i % 2 else "rock")
    run = tread * count
    for side in (-1, 1):
        x = side * (width / 2 + 0.2)
        m.loft(
            [
                [(x + dx, 0, -0.1), (x + dx, 0, run + 0.1), (x + dx, 0.36, run + 0.1), (x + dx, rise + 0.3, -0.1)]
                for dx in (-0.2, 0.2)
            ]
        ).paint(SKIN_SIDE)
        m.box(0.5, 0.7, 0.5).at(x, 0, run + 0.2).paint(SKIN_DARK)
        m.box(0.26, 0.2, 0.26).at(x, 0.7, run + 0.2).paint("coralOrange").use("flame")


@ember("chin-stair")
def chin_stair(m, v):
    """From the shore up his chin to the gate: 1.7 m."""
    _flight(m, JAW - SAND, 9, 3.0)


@ember("cheek-stair")
def cheek_stair(m, v):
    """By the corner of his mouth, from the jaw up to the face: 2.6 m."""
    _flight(m, FACE - JAW, 13, 2.4)


@ember("chain-bridge")
def chain_bridge(m, v):
    """Iron plates on chains, from the gum of the missing tooth down to the tip of the tongue."""
    rise = JAW - TONGUE + 0.12
    for i in range(9):
        t = (i + 0.5) / 9
        m.box(2.6, 0.1, 0.42).at(0, 0.02 + rise * t - 0.05, -2.1 + 4.2 * t).paint("iron" if i % 2 else "clothGrey")
    for side in (-1, 1):
        x = side * 1.36
        for z, y in ((-2.1, 0.0), (2.1, rise)):
            m.box(0.22, 1.0, 0.22).at(x, y - 0.1, z).paint("iron")
            m.box(0.28, 0.12, 0.28).at(x, y + 0.86, z).paint("brass")
        for i in range(7):
            t = (i + 0.5) / 7
            sag = 0.34 * (1 - (2 * t - 1) ** 2)
            m.box(0.1, 0.12, 0.5).at(x, 0.72 + rise * t - sag, -2.1 + 4.2 * t).paint("rockDark" if i % 2 else "iron")
