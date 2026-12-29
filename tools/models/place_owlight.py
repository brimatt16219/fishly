"""
The ground of Owlight (task 5.133), the great wood: blue moss at dusk, in eight parts. A hill of
two steps in the north-west for the Perch, a bank in the east, and the Dimwater between them. The
grounds of the four old places are laid here too, in the colours of the wood, since they are one
wood now. Its outlines come from `shape_owlight.py`, and what stands where is in
packages/content/src/places/owlight. The things on it are in `place_owlight_things.py`.
"""

import math

from big_ground import box_has, lay
from kit import grow, model
from kit_growth import limb, polar
from near_kit import outline, sea_floor, shapes
from place_frostspire import blotches, flat, inside
from place_old_daylight import floor, rim
from place_simmerdown import water_bed
from place_swelter import smooth, way

SHAPE = shapes("owlight")
Y = SHAPE["levels"]
SPOTS = SHAPE["spots"]
SAND = ("snowViolet", ("slateViolet", "snowLilac", "snowViolet"))
MOSS = ("glimMoss", ("mossBlueDark", "glimMossTop", "nightIce", "mossBlueDark"))
SEA = ("tableDark", "basinDeep")
WAY = ("giantHairShade", "slateViolet")
KERB = ("bogWood", "fenRoot", "slateViolet")
#: Each step up: its colour, those of its patches, and what it stands on.
STEPS = {
    "shelf": ("tableDark", ("glimMossTop", "mossBlueDark", "nightIce"), "lawn"),
    "bank": ("nightIce", ("blanketBlueDark", "glimMossTop", "tableDark"), "lawn"),
    # Under the Perch the moss has had the sun on it for four hundred years.
    "top": ("fenMoss", ("meadowDark", "fenMossSun", "mossBlue"), "shelf"),
}
COVERED = {"lawn": ("shelf", "bank", "top"), "shelf": ("top",)}
ORCHARD, WOOD, MOTHWICK, TOADS = (shapes(one) for one in ("windfallOrchard", "overnightWood", "mothwickWood", "toadstools"))
RIVER = outline(SHAPE["river"]["outline"])
COURSE = outline(SHAPE["river"]["course"])


def ground(name):
    return model("isle-owlight-" + name, "islet-owlight-" + name, sits="water")


def at(spot, corners):
    x, z = SPOTS[spot]
    return [(px + x, pz + z) for px, pz in corners]


def by_a_stair(x, z):
    return any(math.dist((x, z), one["at"]) < 2.5 for one in SHAPE["stairs"].values())


def step(m, part, kind, many=22):
    """One shelf in one part: its moss, a lip that hangs over, and a bank of earth held up by roots."""
    colour, patches, on = STEPS[kind]
    top, foot = Y[kind], Y[on] - 0.12
    box = SHAPE["boxes"][part]
    hidden = [outline(SHAPE["edges"][one]) for one in COVERED.get(kind, ())]
    pool = grow(outline(SHAPE["pool"]), 0.8)
    for piece in SHAPE["parts"][part][kind].values():
        land = outline(piece)
        floor(m, land, top).paint(colour)
        blotches(m, land, top, patches, many, (0.9, 3.2), avoid=[*hidden, pool])
        for (ax, az), (bx, bz) in zip(land, land[1:] + land[:1]):
            mx, mz = (ax + bx) / 2, (az + bz) / 2
            on_seam = (ax == bx and ax in (box[0], box[2])) or (az == bz and az in (box[1], box[3]))
            long = math.hypot(bx - ax, bz - az)
            if on_seam or long < 0.2:
                continue
            nx, nz = (bz - az) / long, -(bx - ax) / long
            if inside(land, mx + nx * 0.3, mz + nz * 0.3):
                nx, nz = -nx, -nz
            face = lambda y, by: [(ax + nx * by, y, az + nz * by), (bx + nx * by, y, bz + nz * by), (bx - nx * 0.4, y, bz - nz * 0.4), (ax - nx * 0.4, y, az - nz * 0.4)]
            m.loft([face(foot, 0.42), face(top - 0.3, 0.02)]).paint("coatWoolDark")
            m.loft([face(top - 0.36, 0.1), face(top + 0.02, 0.18)]).paint(m.pick(patches))
            # Only what faces the viewer has its roots drawn: nobody ever sees the back of the hill.
            if by_a_stair(mx, mz) or nx + nz < -0.3:
                continue
            for i in range(max(1, round(long / 2.6))):
                t = m.between(0.1, 0.9)
                x, z = ax + (bx - ax) * t, az + (bz - az) * t
                bend = m.between(-0.7, 0.7)
                along = ((bx - ax) / long, (bz - az) / long)
                limb(m, [
                    (x - nx * 0.1, top + 0.02, z - nz * 0.1, 0.2),
                    (x + nx * 0.34 + along[0] * bend * 0.4, (top + foot) / 2, z + nz * 0.34 + along[1] * bend * 0.4, 0.17),
                    (x + nx * 0.75 + along[0] * bend, foot + 0.06, z + nz * 0.75 + along[1] * bend, 0.1),
                ], m.pick(("fenRoot", "bogWood", "fenRootTop")), 4)


def paths(m, part, key, kind, wide=1.1):
    """The ways of one shelf, a little over the edge of the part, so that they are whole where two parts meet."""
    box = SHAPE["boxes"][part]
    for points in SHAPE[key].values():
        run = []
        for spot in [*smooth([tuple(p) for p in points], 2.2), None]:
            if spot is not None and box_has(box, *spot, -2.3):
                run.append(spot)
                continue
            if len(run) > 1:
                way(m, run, wide, Y[kind], *WAY)
            run = []


def river(m, part):
    """The Dimwater: a bed that is violet at its banks and gold where the light still runs in it."""
    box, y = SHAPE["boxes"][part], Y["lawn"]
    count = len(COURSE)
    left, right = RIVER[:count], RIVER[count:][::-1]
    for i in range(count - 1):
        if not box_has(box, *COURSE[i]) and not box_has(box, *COURSE[i + 1]):
            continue
        middle = "emberGold" if i < 4 else "coralLavender" if i < 9 else "blanketBlueLight"
        for k, colour, up in ((1.0, "nightIceLight", 0.05), (0.74, "blanketBlue", 0.062), (0.4, middle, 0.074)):
            into = lambda c, p: (c[0] + (p[0] - c[0]) * k, c[1] + (p[1] - c[1]) * k)
            flat(m, [into(COURSE[i], left[i]), into(COURSE[i + 1], left[i + 1]), into(COURSE[i + 1], right[i + 1]), into(COURSE[i], right[i])], y + up).paint(colour)
    water_bed(m, RIVER, y, rim_colours=KERB, size=0.5, box=box)


def bed(m, corners, y, colours, size=0.45, ring=None):
    """Still water in a kerb: `colours` from its edge to its middle."""
    for i, colour in enumerate(colours):
        flat(m, grow(corners, -0.7 * i), y + 0.05 + i * 0.012).paint(colour)
    around = ring or grow(corners, 0.14)
    for (ax, az), (bx, bz) in zip(around, around[1:] + around[:1]):
        long = math.hypot(bx - ax, bz - az)
        if long > 0.1:
            m.box(long * 1.05, m.between(0.32, 0.44), size * m.between(0.8, 1.1)).at((ax + bx) / 2, y - 0.02, (az + bz) / 2).turn(
                math.degrees(math.atan2(-(bz - az), bx - ax))
            ).paint(m.pick(KERB))


def base(m, part, many=(12, 34), avoid=()):
    lay(m, SHAPE, part, SAND, MOSS, SEA, many=many)
    paths(m, part, "ways", "lawn", 1.2)


def trodden(m, spot, points, y=None):
    """The ways of an old place, as its own feet made them."""
    way(m, smooth(at(spot, points), 2.0), 0.8, Y["lawn"] if y is None else y, *WAY)


@ground("landing")
def landing(m, v):
    base(m, "landing", (16, 46))
    river(m, "landing")


@ground("court")
def court(m, v):
    base(m, "court", (2, 40))
    step(m, "court", "bank", 6)
    paths(m, "court", "bankWays", "bank")
    river(m, "court")


@ground("orchard")
def orchard(m, v):
    """The stream of the orchard, between its trees, and the knoll with the cottage on it."""
    base(m, "orchard", (16, 26))
    y = Y["lawn"]
    knoll = at("orchard", outline(ORCHARD["land"]["knoll"]))
    m.land(knoll, 1.65, y - 0.1, 0.6).paint("mossBlue")
    blotches(m, knoll, 1.65, ("mossBlueDark", "fenMoss"), 7, (0.8, 1.8))
    stream = at("orchard", outline(ORCHARD["stream"]))
    course = at("orchard", outline(ORCHARD["course"]))
    floor(m, stream, y + 0.05).paint("nightIceLight")
    for k, colour, up in ((0.7, "poolDeep", 0.062), (0.36, "poolTurquoise", 0.074)):
        run = smooth(course, 1.8)
        way(m, run, 1.9 * k, y + up - 0.045, colour)
    for (ax, az), (bx, bz) in zip(stream, stream[1:]):
        long = math.hypot(bx - ax, bz - az)
        m.box(long * 1.05, m.between(0.32, 0.44), 0.42).at((ax + bx) / 2, y - 0.02, (az + bz) / 2).turn(math.degrees(math.atan2(-(bz - az), bx - ax))).paint(m.pick(KERB))


@ground("mounds")
def mounds(m, v):
    """Dark soft ground like a ploughed bed, round the pond of the wood that everybody grows."""
    base(m, "mounds", (10, 20))
    x, z = SPOTS["wood"]
    for i in range(9):
        a = i / 9 * math.tau
        spot = [(x + 0.4 + math.cos(a) * 10.4 + math.cos(k / 8 * math.tau) * 2.3, z - 3 + math.sin(a) * 8.6 + math.sin(k / 8 * math.tau) * 1.7) for k in range(8)]
        if all(inside(outline(SHAPE["parts"]["mounds"]["lawn"]["wood"]), *p) for p in spot):
            flat(m, spot, Y["lawn"] + 0.024).paint(("peat", "bogWood")[i % 2])
    bed(m, at("wood", outline(WOOD["pond"]["outline"])), Y["lawn"], ("nightIceLight", "tableDark", "fenMoss"))
    trodden(m, "wood", [(18, 5), (12, 6.4), (6, 6), (0, 7), (-4.4, 3.4), (-6, -1.2)])
    trodden(m, "wood", [(0, 7), (-10, 5), (-19, 0.6)])


@ground("perch")
def perch(m, v):
    base(m, "perch", (10, 10))
    step(m, "perch", "shelf", 26)
    paths(m, "perch", "shelfWays", "shelf")
    step(m, "perch", "top", 22)
    paths(m, "perch", "topWays", "top")
    # Where the light of the Perch falls on the moss.
    x, z = SPOTS["perch"]
    for r, colour, up in ((12.5, "fenMossSun", 0.02), (9.5, "meadowGold", 0.026)):
        flat(m, [(x + math.cos(i / 14 * math.tau) * r * m.between(0.9, 1.06), z + math.sin(i / 14 * math.tau) * r * m.between(0.9, 1.06)) for i in range(14)], Y["top"] + up).paint(colour)
    bed(m, outline(SHAPE["pool"]), Y["top"], ("emberMid", "emberGold", "crownGoldLight", "emberWhite"))
    river(m, "perch")


@ground("bank")
def bank(m, v):
    base(m, "bank", (10, 28))
    step(m, "bank", "bank", 24)
    paths(m, "bank", "bankWays", "bank")


@ground("moths")
def moths(m, v):
    """The two pools between the birches, and in the north the ground where no light falls."""
    base(m, "moths", (14, 28))
    for pool, colours in ((MOTHWICK["pools"]["big"], ("nightIceLight", "nightIce", "deepWater", "nightDeep")), (MOTHWICK["pools"]["small"], ("nightIceLight", "nightIce", "deepWater"))):
        bed(m, at("mothwick", outline(pool)), Y["lawn"], colours)
    trodden(m, "mothwick", [(-13, 10), (-8, 13), (-1, 14), (4, 10), (8, 5)])
    trodden(m, "mothwick", [(4, 10), (14, 11.6), (24, 12), (33, 12)])
    x, z = SPOTS["dark"]
    for r, colour, up in ((11, "nightIceDark", 0.03), (7.4, "deepInk", 0.036)):
        spot = [(x + 2 + math.cos(i / 12 * math.tau) * r * m.between(0.85, 1.08), z - 3 + math.sin(i / 12 * math.tau) * r * 0.86 * m.between(0.9, 1.06)) for i in range(12)]
        lawn = outline(SHAPE["parts"]["moths"]["lawn"]["wood"])
        flat(m, [p if inside(lawn, *p) else (p[0], max(p[1], -91.0)) for p in spot], Y["lawn"] + up).paint(colour)


@ground("bog")
def bog(m, v):
    """The hollow that the toads let: its bed falls away to a light, and the wood stops at its rim."""
    lawns = [outline(one) for one in SHAPE["parts"]["bog"]["lawn"].values()]
    sands = [outline(one) for one in SHAPE["parts"]["bog"]["sand"].values()]
    inner = at("toads", outline(TOADS["inner"]))
    for one in sands:
        floor(m, one, Y["sand"]).paint(SAND[0])
        sea_floor(m, one, near=2.4, far=6.0, shallow=SEA[0], deep=SEA[1])
        rim(m, one, Y["sand"], -1.1, 0.0).paint(SAND[1][0])
    for one in lawns:
        floor(m, one, Y["lawn"]).paint(MOSS[0])
        rim(m, one, Y["lawn"], Y["sand"] - 0.1, 0.0).paint(MOSS[1][0])
        blotches(m, one, Y["lawn"], MOSS[1], 14, (1.1, 3.4))
    rim(m, inner, Y["lawn"], -1.5, 0.3, inward=True).paint("bogWood")
    step(m, "bog", "bank", 4)
    paths(m, "bog", "ways", "lawn", 1.2)
    x, z = SPOTS["toads"]
    circle = lambda r, count: [(x - 0.4 + r * math.cos(i / count * math.tau), z - 0.6 + r * math.sin(i / count * math.tau)) for i in range(count)]
    m.land(circle(16.2, 24), -0.9, -1.7, 0).paint("glimMoss")
    for r, y, colour in ((11.4, -0.86, "poolDeep"), (7.6, -0.82, "glimMossTop"), (4.2, -0.78, "poolTurquoise")):
        m.land(m.uneven(circle(r, 14), 9, 0.35), y, y - 0.3, 0.2).paint(colour)
    for i in range(15):
        a = i / 15 + m.between(-0.02, 0.02)
        x0, _, z0 = polar(15.4, a)
        x1, _, z1 = polar(m.between(12.6, 13.6), a + m.between(-0.02, 0.02))
        limb(m, [(x + x0, 0.97, z + z0, 0.26), (x + x0 * 0.94, 0.62, z + z0 * 0.94, 0.2), (x + x1, -0.7, z + z1, 0.1)], "fenRoot" if i % 2 else "bogWood", 5)
