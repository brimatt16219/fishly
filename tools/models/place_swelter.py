"""
The ground of Swelter (task 5.66.1): a dry island on which somebody built a
temple to ask for rain, and asked too well. In six parts, each with a colour
that rules it and one that breaks it:

- the town under its leaf: deep green, broken by the red of umbrellas
- the Tangle: emerald, broken by one blue flower that marks the way
- the Pitchers, four shelves of old stone: lime, broken by crimson lips
- the Asking, the court of the temple: rust stone, broken by turquoise water
- the Night Bed: violet, broken by white
- the Dry Yard: chalk, broken by one green shoot

Its outlines are in packages/content/src/places/swelter.json and what stands
where in the folder `swelter` beside it. The river comes out of the temple's
pool as clear as glass, falls from shelf to shelf, and is brown as tea by the
time it reaches the sea. Its bed is painted here; what moves on it is the page's.
`place_swelter_things.py` has what stands on the ground.
"""

import math

from kit import grow, model
from near_kit import outline, sea_floor, shapes
from place_frostspire import blotches, flat, foot_shade, fronts, patch

SHAPE = shapes("swelter")
Y = SHAPE["levels"]
WATER = SHAPE["waters"]
# The middle of every path, by the part it is in.
WAYS = {part: [[tuple(p) for p in line] for line in lines] for part, lines in SHAPE["ways"].items()}
GROUP = "islet-swelter"


def ground(name):
    return model("isle-swelter-" + name, GROUP + "-" + name.split("-")[0], sits="water")


def shaped(name):
    return outline(SHAPE[name])


def way(m, points, wide, y, colour, edge=None):
    """A trodden path: one strip along a line, wider and narrower as it goes, with a darker edge."""
    left, right = [], []
    for i, (x, z) in enumerate(points):
        ax, az = points[max(0, i - 1)]
        bx, bz = points[min(len(points) - 1, i + 1)]
        long = math.hypot(bx - ax, bz - az) or 1
        nx, nz = -(bz - az) / long, (bx - ax) / long
        w = wide * m.between(0.82, 1.12)
        left.append((x + nx * w, z + nz * w))
        right.append((x - nx * w, z - nz * w))
    for i in range(len(points) - 1):
        if edge:
            wider = lambda p, q, k=1.28: (q[0] + (p[0] - q[0]) * k, q[1] + (p[1] - q[1]) * k)
            a, b, c, d = left[i], left[i + 1], right[i + 1], right[i]
            flat(m, [wider(a, d), wider(b, c), wider(c, b), wider(d, a)], y + 0.03).paint(edge)
        flat(m, [left[i], left[i + 1], right[i + 1], right[i]], y + 0.045).paint(colour)


def smooth(points, every=2.4):
    """A line through some spots, bent softly."""
    out = []
    count = len(points)
    for i in range(count - 1):
        p0, p1, p2, p3 = (points[max(0, min(count - 1, i + k))] for k in (-1, 0, 1, 2))
        steps = max(1, round(math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / every))
        for s in range(steps):
            t = s / steps
            out.append(tuple(
                0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3)
                for a, b, c, d in zip(p0, p1, p2, p3)
            ))
    out.append(points[-1])
    return out


def masonry(m, corners, top, foot, only=None, colours=("rustStone", "rustStoneDark", "rustStoneTop"), course=0.8, long=2.3):
    """
    The seen sides of raised ground, faced with old stone in courses: some
    pushed out, some gone. `only` picks the edges by their two ends.
    """
    count_y = max(1, round((top - foot) / course))
    high = (top - foot) / count_y
    for (ax, az), (bx, bz), (nx, nz), length in fronts(corners):
        if only and not only((ax, az), (bx, bz)):
            continue
        count = max(1, round(length / long))
        face = math.degrees(math.atan2(nx, nz))
        for row in range(count_y):
            for i in range(count):
                if m.between(0, 1) < 0.1:
                    continue
                t = (i + 0.5 + (0.24 if row % 2 else -0.04)) / count
                t = min(1 - 0.4 / count, max(0.4 / count, t))
                out = m.between(-0.02, 0.16)
                wide = length / count * m.between(0.82, 0.97)
                colour = colours[2] if m.between(0, 1) < 0.16 else colours[(i + row) % 2]
                m.box(wide, high * 0.94, 0.34).turn(face).at(
                    ax + (bx - ax) * t + nx * out, foot + row * high, az + (bz - az) * t + nz * out
                ).paint(colour)


def cliff(m, corners, top, foot, only=None):
    """The seen sides of high ground above the sea: stone standing in tall slabs before one another, moss on their heads."""
    high = top - foot
    for (ax, az), (bx, bz), (nx, nz), length in fronts(corners):
        if only and not only((ax, az), (bx, bz)):
            continue
        count = max(1, round(length / 2.7))
        for i in range(count):
            t = (i + 0.5 + m.between(-0.2, 0.2)) / count
            x, z = ax + (bx - ax) * t, az + (bz - az) * t
            face = math.degrees(math.atan2(nx, nz)) + m.between(-14, 14)
            for k, (share, out) in enumerate(((m.between(0.72, 0.95), 0.25), (m.between(0.3, 0.6), 0.95))):
                wide = length / count * m.between(0.6, 1.05)
                tall = high * share
                sx, sz = x + nx * out + m.between(-0.5, 0.5), z + nz * out
                m.box(wide, tall, 1.0).turn(face).at(sx, foot, sz).paint(("rustStoneDark", "rustStone", "peat")[(i + k) % 3])
                if (i + k) % 2 == 0:
                    m.box(wide * 0.9, 0.2, 1.06).turn(face).at(sx, foot + tall - 0.04, sz).paint("ruinMoss" if k else "ruinMossTop")


def bed(m, shape, y, colours, rims=(0.0, 0.7, 1.6)):
    """The bed of a reach of the river, in bands of depth, a hand below its water. Its ends stay where the falls are."""
    course = shape["course"]
    count = len(course)
    corners = outline(shape["outline"])
    lefts, rights = corners[:count], corners[count:][::-1]
    for band, (inward, colour) in enumerate(zip(rims, colours)):
        ring_l, ring_r = [], []
        for (lx, lz), (rx, rz) in zip(lefts, rights):
            wide = math.hypot(rx - lx, rz - lz)
            k = min(0.46, inward / wide)
            ring_l.append((lx + (rx - lx) * k, lz + (rz - lz) * k))
            ring_r.append((rx - (rx - lx) * k, rz - (rz - lz) * k))
        m.land(ring_l + ring_r[::-1], y - 0.2 + band * 0.02, y - 0.9, 0).paint(colour)


def shore(m, corners, y=None, colour="leafLitterDark"):
    edge = m.uneven(corners, 3.4, 0.3)
    m.land(edge, Y["sand"] if y is None else y, -1.1, 2.2).paint(colour)
    sea_floor(m, edge, shallow="riverTeaLight", deep="riverTea")


# --- The town -----------------------------------------------------------------


@ground("town")
def town(m, v):
    shore(m, shaped("townSand"))
    m.land(shaped("town"), Y["town"], -0.2, 0.25).paint("mossBlueDark")
    m.land(shaped("townEast"), Y["town"], -0.2, 0.25).paint("mossBlueDark")
    river = SHAPE["river"]["town"]
    bed(m, river, WATER["town"], ("leafLitterDark", "riverTea", "riverTeaDeep"))
    blotches(m, shaped("town"), Y["town"], ("steamDark", "mossBlue", "peat"), 34, (1.4, 4.2), avoid=())
    blotches(m, shaped("townEast"), Y["town"], ("steamDark", "mossBlue"), 9, (1.2, 3))
    # The square: trodden earth, and boards laid where it never dries.
    patch(m, -8, 79, 9.6, 7.6, Y["town"] + 0.012, "leafLitterDark", corners=13, rough=0.08)
    for points in WAYS["town"]:
        way(m, smooth(points), 1.35, Y["town"], "leafLitter", "leafLitterDark")
    # What the river has worn away stands dark along it.
    for side in (river["outline"][:11], river["outline"][11:]):
        for x, z in side[1:-1]:
            if m.between(0, 1) < 0.7:
                m.rock(m.between(0.3, 0.55)).scale(1.5, 0.7, 1).turn(m.between(0, 180)).at(x + m.between(-0.3, 0.3), WATER["town"] - 0.2, z).paint(m.pick(("rockDark", "ruinDark", "peat")))


# --- The Tangle ---------------------------------------------------------------


CLEARINGS = ((-33, 38, 4.2, 3.2), (16, 38.6, 4, 3), (20, 2.6, 4.4, 3), (-32, 4, 4, 3.2), (-1, 22, 3.6, 3), (52, 30, 4, 3.4), (-10, -4.4, 3.6, 2.2), (-26, 21, 2.8, 2.2), (46, 20, 3.4, 2.8), (-14, 33, 3, 2.4))


@ground("tangle")
def tangle(m, v):
    # They are drawn in a file of their own, which needs this one first.
    from place_swelter_pour import basin, round_basin

    m.land(round_basin(shaped("tangleWest")), Y["low"], -0.6, 0).paint("steamDark")
    m.land(shaped("tangleEast"), Y["low"], -0.6, 0).paint("steamDark")
    basin(m)
    bed(m, SHAPE["river"]["low"], WATER["low"], ("leafLitterDark", "riverTea", "bronzeDark"))
    west, east = shaped("tangleWest"), shaped("tangleEast")
    blotches(m, west, Y["low"], ("mossBlueDark", "steamGreen", "mossBlueDark"), 44, (1.4, 4.4), avoid=[shaped("basin")])
    blotches(m, east, Y["low"], ("mossBlueDark", "steamGreen"), 10, (1.2, 3.4))
    for x, z, across, deep in CLEARINGS:
        patch(m, x, z, across, deep, Y["low"] + 0.014, "leafLitterDark", m.between(-20, 20), 11, 0.1)
    for points in WAYS["tangle"]:
        way(m, smooth(points), 1.15, Y["low"], "leafLitter", "leafLitterDark")
    # Where it steps down to the town.
    at_town = lambda a, b: abs(a[1] - 48) < 0.05 and abs(b[1] - 48) < 0.05
    for name in ("tangleWest", "tangleEast"):
        masonry(m, shaped(name), Y["low"] - 0.02, Y["town"] - 0.1, at_town, course=0.55)


# --- The Pitchers -------------------------------------------------------------


SHELVES = ("one", "two", "three", "four")


@ground("jugs")
def jugs(m, v):
    """Each shelf is a slab under the next, with the river's channel left open between its two halves."""
    below = {"one": -1.2, "two": Y["one"] - 0.6, "three": Y["two"] - 0.6, "four": Y["three"] - 0.6}
    for name in SHELVES:
        m.land(outline(SHAPE["shelves"][name]), Y[name], below[name], 0).paint("ruinMoss")
        m.land(outline(SHAPE["east"][name]), Y[name], -1.2, 0).paint("ruinMoss")
        clear = {"four": ("poolTurquoise", "poolDeep"), "three": ("bronze", "poolDeep"), "two": ("bronze", "bronzeDark"), "one": ("riverTea", "bronzeDark")}[name]
        bed(m, SHAPE["river"][name], WATER[name], ("rustStoneDark", *clear), (0, 0.5, 1.4))
    m.land([(-44.6, -53), (-41.5, -52), (-41.5, -8), (-43, -8)], 1.4, -1.6, 1.6).paint("rustStoneDark")
    sea_floor(m, [(-44, -54), (-40, -54), (-40, -8), (-44, -8)], shallow="riverTeaLight", deep="riverTea")
    for name in SHELVES:
        west = outline(SHAPE["shelves"][name])
        blotches(m, west, Y[name], ("ruinMossTop", "steamGreen", "ruinMossTop"), 18, (0.9, 2.6))
        # Trodden along its middle, from the stairs that come up to those that go on.
        for points in WAYS[name]:
            way(m, smooth(points, 1.8), 1.05, Y[name], "leafLitter", "leafLitterDark")


@ground("jugs-high")
def jugs_high(m, v):
    for index, name in enumerate(SHELVES):
        foot = (Y["low"], Y["one"], Y["two"], Y["three"])[index]
        edge = SHAPE["edges"][4 - index]
        front = lambda a, b, edge=edge: max(abs(a[1] - edge), abs(b[1] - edge)) < 2.6 and max(a[0], b[0]) < 41 and abs(a[0] - b[0]) > 0.6
        masonry(m, outline(SHAPE["shelves"][name]), Y[name] - 0.03, foot - 0.05, front)
        right = lambda a, b, edge=edge: abs(a[1] - edge) < 0.1 and abs(b[1] - edge) < 0.1
        masonry(m, outline(SHAPE["east"][name]), Y[name] - 0.03, foot - 0.05, right)
        # Its shoulder over the Dry Yard.
        if index:
            m.box(0.1, 0.1, 0.1).at(61, Y[name] - 0.2, edge - 2).paint("rustStone")
    for name in SHELVES:
        cliff(m, outline(SHAPE["east"][name]), Y[name], -0.3, lambda a, b: min(a[0], b[0]) > 60)


# --- The Asking ---------------------------------------------------------------


def split_court():
    """The court with its water cut out of it: down the left bank of the pool and up the right one."""
    pool = shaped("pool")
    left = next(i for i, p in enumerate(pool) if p == (40, -52))
    right = next(i for i, p in enumerate(pool) if p == (47, -52))
    bank = pool[left:] + pool[: right + 1]  # From the left mouth, round the pool's head, to the right mouth.
    court = shaped("court")
    a = next(i for i, p in enumerate(court) if p == (47, -52))
    b = next(i for i, p in enumerate(court) if p == (40, -52))
    return court[a:] + court[: b + 1] + bank[1:-1]


@ground("asking")
def asking(m, v):
    whole = split_court()
    m.land(whole, Y["court"], Y["court"] - 1.6, 0).paint("rustStone")
    m.land(grow(shaped("court"), -0.02), Y["court"] - 1.5, -1.4, 1.6).paint("rustStoneDark")
    sea_floor(m, shaped("court"), shallow="riverTeaLight", deep="riverTea")
    pool = shaped("pool")
    for inward, colour in ((0.0, "rustStoneDark"), (0.5, "poolMint"), (1.2, "poolTurquoise"), (2.4, "poolDeep")):
        ring = grow(pool, -inward) if inward < 1 else [
            (x + (cx - x) * min(0.62, inward / 6), z + (cz - z) * min(0.62, inward / 6))
            for x, z in pool
            for cx, cz in [min(SHAPE["courtCourse"], key=lambda c: (c[0] - x) ** 2 + (c[1] - z) ** 2)]
        ]
        m.land(ring, WATER["court"] - 0.2 + inward * 0.02, WATER["court"] - 0.9, 0).paint(colour)
    # Great floor stones, some lifted, and moss in from the edges.
    for i in range(150):
        x, z = m.between(-54, 58), m.between(-114, -54)
        size = m.between(1.2, 2.6)
        around = [(x + a * size, z + b * size) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
        if not all(_in(whole, *p) for p in around):
            continue
        flat(m, [(x + a * size * 0.94, z + b * size * 0.6) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))], Y["court"] + 0.012 + (i % 5) * 0.003).paint(("rustStoneTop", "rustStone", "leafLitterDark")[i % 3] if i % 7 else "rustStoneDark")
    blotches(m, whole, Y["court"], ("ruinMoss", "mossBlueDark", "ruinMossTop"), 26, (1, 3.4))
    for points in WAYS["asking"]:
        way(m, smooth(points), 1.4, Y["court"], "rustStoneTop", "rustStoneDark")


def _in(corners, x, z):
    within = False
    for (xi, zi), (xj, zj) in zip(corners, corners[-1:] + corners[:-1]):
        if (zi > z) != (zj > z) and x < (xj - xi) * (z - zi) / (zj - zi) + xi:
            within = not within
    return within


@ground("asking-high")
def asking_high(m, v):
    court = shaped("court")
    front = lambda a, b: abs(a[1] + 52) < 0.1 and abs(b[1] + 52) < 0.1 and not (39 < min(a[0], b[0]) < 47 and max(a[0], b[0]) < 48)
    masonry(m, court, Y["court"] - 0.03, Y["four"] - 0.05, front)
    cliff(m, court, Y["court"], -0.6, lambda a, b: min(a[0], b[0]) > 47.5)
    # The far bank's own front, over the last shelf.


# --- The Night Bed ------------------------------------------------------------


@ground("night")
def night(m, v):
    shore(m, shaped("nightSand"))
    m.land(shaped("night"), Y["low"], -0.4, 0.7).paint("glimMoss")
    blotches(m, shaped("night"), Y["low"], ("inkIndigo", "steamDark", "mossBlueDark"), 26, (1.4, 4))
    bed_at = SHAPE["bed"]
    patch(m, bed_at["x"], bed_at["z"], 14.4, 13.6, Y["low"] + 0.012, "nightDeep", corners=18, rough=0.05)
    patch(m, bed_at["x"], bed_at["z"], 9.4, 8.4, Y["low"] + 0.03, "inkIndigo", corners=15, rough=0.08)
    from place_swelter_pour import neck

    neck(m)
    way(m, smooth(WAYS["night"][0]), 1.15, Y["low"], "glimMossTop", "inkIndigo")
    # The path goes once round between the beds.
    ring = [(bed_at["x"] + 7.6 * math.cos(i / 16 * math.tau), bed_at["z"] + 7 * math.sin(i / 16 * math.tau)) for i in range(17)]
    way(m, ring, 0.95, Y["low"], "glimMossTop", None)


# --- The Dry Yard -------------------------------------------------------------


@ground("dry")
def dry(m, v):
    shore(m, shaped("drySand"), colour="lagoonSand")
    m.land(shaped("dry"), Y["low"], -0.4, 0.7).paint("steamDark")
    yard = SHAPE["yard"]
    x, z = yard["x"], yard["z"]
    blotches(m, shaped("dry"), Y["low"], ("mossBlueDark", "ruinMoss", "meadowDark"), 18, (1.4, 4))
    # Green, then straw, then dust: as if somebody had put a lid over it.
    patch(m, x, z, 17.4, 16, Y["low"] + 0.01, "meadowDark", corners=20, rough=0.04)
    patch(m, x, z, 15, 14, Y["low"] + 0.03, "wheat", corners=20, rough=0.03)
    patch(m, x, z, 13.2, 12.6, Y["low"] + 0.05, "dustShade", corners=22, rough=0.015)
    patch(m, x, z, 12.4, 11.8, Y["low"] + 0.07, "dustWhite", corners=22, rough=0.015)
    # What the ground does that has never been wet.
    for i in range(26):
        a, r = m.between(0, math.tau), m.between(1.5, 11)
        cx, cz = x + r * math.cos(a), z + r * math.sin(a) * 0.95
        long, turn = m.between(0.6, 1.8), m.between(0, math.pi)
        dx, dz = math.cos(turn) * long, math.sin(turn) * long
        flat(m, [(cx - dx, cz - dz), (cx + dz * 0.05, cz - dx * 0.05), (cx + dx, cz + dz), (cx - dz * 0.05, cz + dx * 0.05)], Y["low"] + 0.1).paint("dustShade")
    way(m, smooth(WAYS["dry"][0]), 1.15, Y["low"], "leafLitter", "leafLitterDark")
