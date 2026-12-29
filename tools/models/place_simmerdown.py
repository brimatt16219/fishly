"""
The ground of Simmerdown (task 5.133), the hot-spring island: wet dark stone and moss in
four steps up to a kettle, in eight parts. Its outlines come from `shape_simmerdown.py`,
and what stands where is in packages/content/src/places/simmerdown. The kettle is in
`place_kettle_rock.py`, and all else that was made for it in `place_simmerdown_things.py`.
"""

import math

from big_ground import box_has, lay, lay_ways
from kit import grow, model
from near_kit import moved, outline, ring, shapes
from place_frostspire import blotches, flat, inside
from place_old_daylight import floor, rim
from place_swelter import smooth, way

SHAPE = shapes("simmerdown")
Y = SHAPE["levels"]
SAND = ("ivoryShade", ("ashWarm", "ivoryDark", "ashLight"))
MOSS = ("fenMoss", ("mossBlueDark", "ruinMoss", "leaves", "fenMossSun"))
SEA = ("basinShallow", "basinDeep")
WAYS = {"sand": ("ashLight", "ashWarm"), "lawn": ("fenStoneTop", "fenStoneWet")}
WAY = ("fenStoneTop", "fenStoneWet")
# Each step up: its colour, those of its patches, and what it stands on.
STEPS = {
    "garden": ("ruinMoss", ("fenMoss", "ruinMossTop", "leaves", "mapleOrange"), "lawn"),
    "upper": ("fenMossSun", ("ruinMoss", "ruinMossTop", "fenMoss", "maple"), "garden"),
    "top": ("ashWarm", ("ashDark", "ashLight", "fenMoss"), "upper"),
    "knoll": ("ruinMossTop", ("ruinMoss", "fenMossSun", "leaves"), "garden"),
}
CLIFF = ("fenStone", "rockDark", "fenStoneTop", "ashDark")
KETTLE = SHAPE["kettle"]


def ground(name):
    return model("isle-simmerdown-" + name, "islet-simmerdown-" + name, sits="water")


def covered(name, x, z):
    """What lies over a step here, so that no stone and no patch is laid where nobody sees it."""
    over = {"lawn": ("garden",), "garden": ("upper", "knoll"), "upper": ("top",)}.get(name, ())
    if any(inside(outline(SHAPE["edges"][one]), x, z) for one in over):
        return True
    return math.hypot(x - KETTLE["x"], z - KETTLE["z"]) < 11.2


def step(m, part, kind, many=22):
    """One shelf of the mountain in one part: its floor, a lip of moss, and a face of laid stone."""
    colour, patches, on = STEPS[kind]
    top, foot = Y[kind], Y[on] - 0.12
    if kind == "knoll":
        foot = Y["lawn"] - 0.12
    box = SHAPE["boxes"][part]
    hidden = [outline(SHAPE["edges"][one]) for one in {"garden": ("upper", "knoll"), "upper": ("top",)}.get(kind, ())]
    waters = [grow(outline(SHAPE["river"]["outline"]), 0.8), *[grow(outline(one), 0.8) for one in SHAPE["baths"].values()]]
    for piece in SHAPE["parts"][part].get(kind, {}).values():
        land = outline(piece)
        floor(m, land, top).paint(colour)
        blotches(m, land, top, patches, many, (0.8, 3.0), avoid=[*hidden, *waters])
        for (ax, az), (bx, bz) in zip(land, land[1:] + land[:1]):
            long = math.hypot(bx - ax, bz - az)
            # A side along the edge of the part is no cliff: there the next part goes on.
            if any(abs(ax - at) < 0.05 and abs(bx - at) < 0.05 for at in (box[0], box[2])) or any(
                abs(az - at) < 0.05 and abs(bz - at) < 0.05 for at in (box[1], box[3])
            ):
                continue
            mx, mz = (ax + bx) / 2, (az + bz) / 2
            if long < 0.05 or math.hypot(mx - KETTLE["x"], mz - KETTLE["z"]) < 10.8:
                continue
            nx, nz = (bz - az) / long, -(bx - ax) / long
            if inside(land, mx + nx * 0.3, mz + nz * 0.3):
                nx, nz = -nx, -nz
            if kind == "garden" and covered("garden", mx - nx * 0.4, mz - nz * 0.4):
                continue
            out = lambda x, z, by: (x + nx * by, z + nz * by)
            low = 0.42
            (cx, cz), (dx, dz) = out(ax, az, low), out(bx, bz, low)
            m.loft([
                [(ax, top - 0.34, az), (bx, top - 0.34, bz), (bx - nx, top - 0.34, bz - nz), (ax - nx, top - 0.34, az - nz)],
                [(cx, foot, cz), (dx, foot, dz), (bx - nx, foot, bz - nz), (ax - nx, foot, az - nz)],
            ][::-1]).paint("fenStoneWet")
            (cx, cz), (dx, dz) = out(ax, az, 0.16), out(bx, bz, 0.16)
            m.loft([
                [(cx, top - 0.4, cz), (dx, top - 0.4, dz), (bx - nx * 0.5, top - 0.4, bz - nz * 0.5), (ax - nx * 0.5, top - 0.4, az - nz * 0.5)],
                [(cx, top + 0.02, cz), (dx, top + 0.02, dz), (bx - nx * 0.5, top + 0.02, bz - nz * 0.5), (ax - nx * 0.5, top + 0.02, az - nz * 0.5)],
            ]).paint(m.pick(("ruinMossTop", "ruinMoss", "ruinMoss")))
            if inside_stair(mx, mz):
                continue
            rows = max(1, round((top - foot) / 0.8))
            for i in range(rows):
                if m.between(0, 1) < 0.3:
                    continue
                t = m.between(0.2, 0.8)
                y = foot + (top - 0.4 - foot) * (i + 0.12) / rows
                lean = low * (1 - (y - foot) / (top - foot))
                m.box(min(long * 0.8, m.between(0.8, 1.7)), 0.56, 0.4).at(ax + (bx - ax) * t + nx * lean, y, az + (bz - az) * t + nz * lean).turn(
                    math.degrees(math.atan2(-(bz - az), bx - ax))
                ).paint(m.pick(CLIFF))


def inside_stair(x, z):
    return any(math.dist((x, z), one["at"]) < 2.4 for one in SHAPE["stairs"].values())


def paths(m, part, key, kind, wide=1.0):
    """The ways on one shelf: slabs of wet stone, laid close."""
    box = SHAPE["boxes"][part]
    for points in SHAPE[key].values():
        run = []
        for spot in [*smooth([tuple(p) for p in points], 1.7), None]:
            if spot is not None and box_has(box, *spot, -1.0):
                run.append(spot)
                continue
            if len(run) > 1:
                way(m, run, wide, Y[kind], *WAY)
                slabs(m, run, wide, Y[kind])
            run = []


def slabs(m, run, wide, y):
    for x, z in run:
        for side in (-1, 1):
            if m.between(0, 1) < 0.45:
                px, pz = x + side * m.between(0.1, wide * 0.55), z + m.between(-0.5, 0.5)
                flat(m, moved(ring(m.between(0.3, 0.5), 6, m.between(0, 1), 0.7), px, pz), y + 0.056).paint(m.pick(("ivoryCool", "fenStone", "fenDeck")))


def water_bed(m, edge, y, deep=("poolMint", "poolTurquoise"), rim_colours=("rockDark", "fenStone", "fenStoneTop"), size=0.62, box=None):
    """Hot water in a kerb of round stones, a hand over the ground: its bed in rings of colour, under the water of the page."""
    level = y + 0.28
    keep = (lambda x, z: box_has(box, x, z)) if box else (lambda x, z: True)
    if box is None:
        floor(m, edge, y + 0.03).paint("emberFilm")
        for by, colour in ((-0.55, deep[0]), (-1.3, deep[1])):
            flat(m, grow(edge, by), y + 0.05 - by * 0.01).paint(colour)
    around = grow(edge, 0.16)
    for (ax, az), (bx, bz) in zip(around, around[1:] + around[:1]):
        long = math.hypot(bx - ax, bz - az)
        count = max(1, round(long / (size * 1.5)))
        for i in range(count):
            t = (i + 0.5) / count
            x, z = ax + (bx - ax) * t, az + (bz - az) * t
            if keep(x, z):
                m.box(long / count * 1.04, m.between(0.36, 0.5), size * m.between(0.8, 1.1)).at(x, y - 0.02, z).turn(
                    math.degrees(math.atan2(-(bz - az), bx - ax))
                ).paint(m.pick(rim_colours))
    return level


def river(m, part):
    """The warm river, as far as it runs through a part: its bed in short lengths, so that it can be cut anywhere."""
    box, y = SHAPE["boxes"][part], Y["garden"]
    edge = outline(SHAPE["river"]["outline"])
    course = outline(SHAPE["river"]["course"])
    count = len(course)
    left, right = edge[:count], edge[count : 2 * count][::-1]
    head = edge[2 * count :]
    if box_has(box, *course[0]):
        floor(m, [left[0], *head[::-1], right[0]] if math.dist(head[-1], left[0]) < math.dist(head[0], left[0]) else [left[0], *head, right[0]], y + 0.03).paint("poolMint")
    for i in range(count - 1):
        if not box_has(box, *course[i]) and not box_has(box, *course[i + 1]):
            continue
        for k, colour, up in ((1.0, "emberFilm", 0.03), (0.8, "poolMint", 0.042), (0.5, "poolTurquoise", 0.054)):
            into = lambda c, p: (c[0] + (p[0] - c[0]) * k, c[1] + (p[1] - c[1]) * k)
            quad = [into(course[i], left[i]), into(course[i + 1], left[i + 1]), into(course[i + 1], right[i + 1]), into(course[i], right[i])]
            flat(m, quad, y + up).paint(colour)
    water_bed(m, edge, y, box=box)


def base(m, part, many=(16, 24)):
    lay(m, SHAPE, part, SAND, MOSS, SEA, many=many)
    lay_ways(m, SHAPE, part, WAYS, wide=1.25)


@ground("street")
def street(m, v):
    base(m, "street", (30, 34))
    step(m, "street", "garden", 8)
    paths(m, "street", "gardenWays", "garden")
    water_bed(m, outline(SHAPE["baths"]["house"]), Y["lawn"])


@ground("garden")
def garden(m, v):
    step(m, "garden", "garden", 40)
    step(m, "garden", "upper", 6)
    paths(m, "garden", "gardenWays", "garden")
    river(m, "garden")
    for one in ("soak", "plum", "stone"):
        water_bed(m, outline(SHAPE["baths"][one]), Y["garden"], ("poolFilm", "poolMint") if one == "soak" else ("poolMint", "poolTurquoise"))


@ground("kettle")
def kettle(m, v):
    for kind, many in (("garden", 14), ("upper", 26), ("top", 22)):
        step(m, "kettle", kind, many)
    paths(m, "kettle", "gardenWays", "garden")
    water_bed(m, outline(SHAPE["river"]["outline"]), Y["garden"], box=SHAPE["boxes"]["kettle"])
    paths(m, "kettle", "upperWays", "upper")
    paths(m, "kettle", "topWays", "top")
    water_bed(m, outline(SHAPE["baths"]["high"]), Y["upper"])


@ground("forts")
def forts(m, v):
    base(m, "forts", (14, 18))
    step(m, "forts", "garden", 10)
    step(m, "forts", "upper", 6)
    paths(m, "forts", "gardenWays", "garden", 0.8)
    river(m, "forts")
    water_bed(m, outline(SHAPE["baths"]["staff"]), Y["garden"], size=0.45)


@ground("drying")
def drying(m, v):
    base(m, "drying", (20, 30))


@ground("sands")
def sands(m, v):
    """Black and pale sand, warm from below, raked in rows. The rock that the river comes out of is at its north end."""
    base(m, "sands", (34, 8))
    step(m, "sands", "garden", 2)
    for x, z, turn, rows in ((66, 50, 20, 6), (82, 42, -10, 5), (80, 62, 40, 5), (66, 70, 60, 4)):
        a = math.radians(turn)
        for i in range(rows):
            for k in range(2):
                u, w = (k - 0.5) * 4.6, (i - rows / 2) * 0.8
                px, pz = x + u * math.cos(a) + w * math.sin(a), z - u * math.sin(a) + w * math.cos(a)
                corners = [(-2.1, -0.14), (2.1, -0.14), (2.1, 0.14), (-2.1, 0.14)]
                flat(m, [(px + cx * math.cos(a) + cz * math.sin(a), pz - cx * math.sin(a) + cz * math.cos(a)) for cx, cz in corners], Y["sand"] + 0.05).paint("ashWarm")


@ground("knoll")
def knoll(m, v):
    base(m, "knoll", (12, 16))
    step(m, "knoll", "garden", 10)
    step(m, "knoll", "knoll", 16)
    paths(m, "knoll", "gardenWays", "garden")
    x, z = SHAPE["spots"]["knoll"]
    terrace = moved(outline(SHAPE["terrace"]), x, z)
    m.land(terrace, Y["knoll"] + 0.7, Y["knoll"] - 0.05, 0.6).paint("ruinMoss")
    paths(m, "knoll", "knollWays", "knoll")


@ground("back")
def back(m, v):
    base(m, "back", (16, 26))
    step(m, "back", "garden", 16)
    step(m, "back", "upper", 14)
    paths(m, "back", "gardenWays", "garden")
    paths(m, "back", "upperWays", "upper")
