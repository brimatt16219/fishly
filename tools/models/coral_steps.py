"""
The ground of Coral Steps (task 2.10): a stair made for a sleeping god, fallen
against the sea.

Like an islet's, everything only this island has goes in a group of its own,
`islet-coral-steps`, which the page loads when a player sails near. The ground
is four models: the beach and sea floor; the stair, which casts shadows; the
pools that lie on it; and the grass that has taken hold near the top.

The outlines are game data in packages/content/src/maps/coralSteps.json, round
the island's own middle, and what stands where is in coralSteps.ts beside it.
The stair climbs towards -z, and boats land on the +z side.
"""

import json
import math
import os

import bmesh

from kit import grow, model, to_blender

_MAP = os.path.join(
    os.path.dirname(os.path.abspath(__file__)),
    "..", "..", "packages", "content", "src", "maps", "coralSteps.json",
)
with open(_MAP, encoding="utf-8") as _file:
    SHAPE = json.load(_file)

GROUP = "islet-coral-steps"
SAND_TOP = 0.5
# The top of each step, in metres above the sea.
TOPS = {"step1": 2.2, "step2": 4.8, "step3": 7.4, "summit": 10.0}
BELOW = {"step1": -1.4, "step2": 2.2, "step3": 4.8, "summit": 7.4}
# The pools and the grass have their origin on the first step.
FIRST = TOPS["step1"]
# How far a pool's rim stands above its step.
RIM = 0.34


def outline_of(name):
    return [tuple(corner) for corner in SHAPE["land"][name]]


def inside(outline, x, z):
    within = False
    for (xi, zi), (xj, zj) in zip(outline, outline[-1:] + outline[:-1]):
        if (zi > z) != (zj > z) and x < (xj - xi) * (z - zi) / (zj - zi) + xi:
            within = not within
    return within


def ring(m, outline, rows):
    """
    A band following an outline, such as a rim. `rows` lists its cross-section
    from the outer foot over the top to the inner foot, as (outward, height).
    """
    bm = bmesh.new()
    loops = [
        [bm.verts.new(to_blender(x, y, z)) for x, z in grow(outline, out)] for out, y in rows
    ]
    count = len(outline)
    for a, b in zip(loops, loops[1:]):
        for i in range(count):
            j = (i + 1) % count
            bm.faces.new((a[i], a[j], b[j], b[i]))
    part = m._add(bm)
    # An open band has no inside for Blender to judge by: turn it so its top faces up.
    bm.faces.ensure_lookup_table()
    up = sum(face.normal.z * face.calc_area() for face in bm.faces)
    if up < 0:
        bmesh.ops.reverse_faces(bm, faces=bm.faces[:])
    return part


def ellipse(cx, cz, rx, rz, sides=18):
    return [
        (cx + rx * math.cos(i / sides * math.tau), cz + rz * math.sin(i / sides * math.tau))
        for i in range(sides)
    ]


@model("isle-coral-steps-shore", GROUP, sits="water")
def isle_coral_steps_shore(m, v):
    for name in ("sand", "cove"):
        m.land(m.uneven(outline_of(name), 2.4, 0.28), SAND_TOP, -1.0, 2.2).paint("lagoonSand")
    # A pale, shallow lagoon, bright from above, with paler rings of bare sand
    # round where the corals stand. Past it the floor falls away twice.
    # A ledge just under the water, from the beach past the falls to the cove.
    m.land([(-2, 13.2), (15, 13.2), (15.4, 15.6), (11, 15.9), (5, 15.8), (-1, 16.4)], -0.24, -1.1, 0.5).paint("lagoonSand")
    lagoon = m.uneven([tuple(c) for c in SHAPE["lagoon"]], 3.0, 0.5)
    m.land(lagoon, -1.05, -2.4, 2.4).paint("lagoonSand")
    shelf = m.uneven([tuple(c) for c in SHAPE["shelf"]], 4.0, 0.8)
    m.land(shelf, -2.4, -6.5, 8).paint("seabed")
    # Behind the stair a narrow foot of rock, and none at all at the drop-off.
    back = [(-45, 0), (-42, -12), (-36, -22), (-28, -32), (-18, -37), (-6, -40), (9, -41), (25, -37),
            (24, -30), (0, -20), (-30, -2)]
    m.land(m.uneven(back, 3.0, 0.4), -1.6, -5.5, 5).paint("seabedDeep")


def _wall_marks(m, outline, top, foot, every, rng_low=0.35):
    """Upright joints down a riser, so it reads as blocks far bigger than a person."""
    for (ax, az), (bx, bz) in zip(outline, outline[1:] + outline[:1]):
        length = math.hypot(bx - ax, bz - az)
        dx, dz = (bx - ax) / length, (bz - az) / length
        count = int(length / every)
        for i in range(count):
            t = (i + 0.5 + m.between(-0.25, 0.25)) / count * length
            x, z = ax + dx * t, az + dz * t
            m.box(0.12, top - foot - 0.3, 0.16).turn(-math.degrees(math.atan2(dz, dx))).at(
                x, foot, z
            ).paint("ivoryShade")


@model("isle-coral-steps-stair", GROUP, sits="water")
def isle_coral_steps_stair(m, v):
    for name in ("step1", "step2", "step3", "summit"):
        top, foot = TOPS[name], BELOW[name]
        raw = outline_of(name)
        edge = m.uneven(raw, 2.8, 0.1)
        # The riser, then a pale worn lip standing a little proud of it.
        m.land(edge, top - 0.36, foot, 0.12).paint("ivoryDark")
        m.land(grow(edge, 0.24), top - 0.08, top - 0.42, -0.02).paint("ivoryLight")
        m.land(grow(edge, -0.4), top, top - 0.2, 0).paint("ivory")
        # A course of darker stone where a riser meets the step below, stained by damp.
        if name != "step1":
            m.land(grow(edge, 0.16), foot + 0.34, foot - 0.05, 0.1).paint("ivoryShade")
        _wall_marks(m, raw, top - 0.05, max(foot, 0.3), 9)
    # The first step stands in the sea: a wet band, and dark rock under it.
    wet = m.uneven(outline_of("step1"), 2.8, 0.12)
    m.land(grow(wet, 0.22), 0.42, -1.4, 0.35).paint("ivoryWet")
    m.land(grow(wet, 0.5), -0.55, -3.2, 1.1).paint("dropRock")
    # Where the lowest step broke off, more of the stair goes down into the dark.
    for x, z, w, d, y, turn, colour in (
        (43.5, 19.5, 6.5, 5.0, -0.75, 14, "ivoryWet"),
        (49.6, 14.0, 5.5, 6.5, -1.5, -20, "ivoryWet"),
        (47.0, 25.0, 6.0, 5.0, -2.6, 32, "dropRock"),
        (53.5, 20.0, 5.0, 5.5, -3.6, 8, "dropRock"),
        (51.5, 5.0, 5.0, 7.5, -2.4, -8, "dropRock"),
    ):
        m.box(w, 3.2, d).turn(turn).tilt(x=m.between(-6, 6), z=m.between(-6, 6)).at(
            x, y - 3.2, z
        ).paint(colour)


@model("isle-coral-steps-slabs", GROUP)
def isle_coral_steps_slabs(m, v):
    """
    The slabs the treads are laid in, each four metres long and a shade of its
    own, with some missing: a floor made for feet much bigger than ours.
    """
    areas = {name: outline_of(name) for name in TOPS}
    above = {"step1": "step2", "step2": "step3", "step3": "summit", "summit": None}
    pools = [[tuple(c) for c in pool["outline"]] for pool in SHAPE["pools"].values()]
    long, deep = 4.0, 2.5
    for name in TOPS:
        top = TOPS[name] - FIRST
        upper = grow(areas[above[name]], 0.35) if above[name] else None
        wide = grow(areas[name], -0.75)
        greens = [outline for step, outline in GREENS if step == name]
        shut = [upper] if upper else []
        shut += [grow(pool, 0.7) for pool in pools] + greens

        def clear(x, z):
            return inside(wide, x, z) and not any(inside(outline, x, z) for outline in shut)

        for row in range(-16, 10):
            z = row * deep + 0.4
            shift = long / 2 if row % 2 else 0
            for column in range(-12, 13):
                x = column * long + shift
                spots = [(x + i * long / 4, z + k * deep / 2.05) for i in (-1.96, -1, 0, 1, 1.96) for k in (-1, 0, 1)]
                if m.between(0, 1) < 0.24 or not all(clear(*spot) for spot in spots):
                    continue
                m.box(long - 0.14, 0.05, deep - 0.14).at(x, top - 0.02, z).paint(
                    m.pick(("ivoryWarm", "ivoryCool", "ivoryWarm", "ivoryLight", "ivoryCool"))
                )


@model("isle-coral-steps-pools", GROUP, sits="ground")
def isle_coral_steps_pools(m, v):
    """
    Every pool, with a bed painted in bands of depth. The page lays the water
    over them, 0.22 m above the step.
    """
    for name, pool in SHAPE["pools"].items():
        top = TOPS[pool["level"]] - FIRST
        outline = [tuple(c) for c in pool["outline"]]
        bands = (
            ("emberFilm", "emberMid", "emberMid", "emberDeep")
            if name == "ember"
            else ("poolFilm", "poolMint", "poolTurquoise", "poolDeep")
        )
        m.land(grow(outline, 0.05), top + 0.05, top - 0.1, 0).paint(bands[0])
        for cx, cz, rx, rz in pool["basins"]:
            for i, inset in enumerate((0.45, 0.95, 1.55)):
                if rz - inset < 0.3:
                    break
                m.land(
                    m.uneven(ellipse(cx, cz, rx - inset, rz - inset), 9, 0.1),
                    top + 0.06 + i * 0.012, top - 0.05, 0,
                ).paint(bands[i + 1])
        # The heel is worn down into the stone; the rest have grown up out of it.
        if name == "heel":
            ring(m, outline, ((0.42, top + 0.03), (0.3, top + 0.14), (0.06, top + 0.14),
                              (0.0, top + 0.03))).paint("ivoryDark")
            continue
        ring(m, outline, ((0.62, top), (0.5, top + 0.16), (0.36, top + 0.17))).paint(
            "coralOrange" if name == "ember" else "ivoryDark"
        )
        ring(m, outline, ((0.38, top + 0.1), (0.3, top + RIM), (0.05, top + RIM),
                          (-0.04, top + 0.04))).paint(
            "emberFilm" if name == "ember" else "ivoryLight"
        )
    top = 0
    for x, z, r in SHAPE["toes"]:
        m.cylinder(r + 0.22, 0.13, 10).at(x, top, z).paint("ivoryDark")
        m.cylinder(r, 0.02, 10).at(x, top + 0.13, z).paint("poolMint")
        m.cylinder(r * 0.6, 0.02, 9).at(x, top + 0.14, z).paint("poolTurquoise")


GREENS = (
    # The top is mostly grass; lower down it creeps in at the back and the corners.
    ("summit", [(-18.6, -22), (-17, -21), (-10.4, -20.7), (-3, -21.4), (-0.9, -23), (-0.6, -26.6),
                (-5, -27.4), (-15.6, -25)]),
    ("summit", [(12.9, -21), (18.8, -21.2), (21, -22.8), (18.8, -25.2), (12, -26.8), (9.6, -26.4)]),
    ("step3", [(-19, -12.6), (-14.4, -12.4), (-13, -15), (-15, -18.4), (-19.4, -18.2), (-20.6, -15.6)]),
    ("step3", [(17, -12), (25.6, -12.2), (28, -15.2), (26.4, -20), (24, -20.6), (23, -18.4), (17, -17.8)]),
    ("step3", [(-14, -29), (-6, -30), (8, -30.4), (18, -27.8), (20, -26.6), (8, -29.2), (-5, -29),
               (-16, -26.6)]),
    ("step2", [(-36.6, -4), (-34.4, -10), (-31.4, -17), (-29, -16.4), (-29.8, -10.6), (-34, -8)]),
    ("step2", [(31, -5), (35.4, -5.4), (34.6, -12), (35, -17.4), (31.4, -22), (30.4, -18), (31, -12)]),
    ("step2", [(16.6, -3), (20.4, -4), (24, -7), (20, -8.6), (15.6, -7.6)]),
    ("step1", [(-42.8, 0), (-40.4, -9), (-35.8, -18.6), (-34.4, -17), (-38.4, -7.4), (-39.6, 1.6),
               (-41.6, 4)]),
    ("step1", [(38.4, -5), (43, -4), (44, -11), (40, -18.6), (38, -17.6)]),
)


@model("isle-coral-steps-green", GROUP)
def isle_coral_steps_green(m, v):
    for i, (name, outline) in enumerate(GREENS):
        top = TOPS[name] - FIRST
        patch = m.uneven(outline, 1.6, 0.25)
        m.land(grow(patch, 0.3), top + 0.05, top - 0.05, 0.1).paint("grassDark")
        m.land(patch, top + 0.12, top, 0.15).paint("grass")
