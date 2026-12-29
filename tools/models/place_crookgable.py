"""
The ground of Crookgable (task 5.133), the thieves' city: a town in four storeys that climbs
to the north, in seven parts. A street's southern edge is the row of houses below it, and
their flat roofs are its pavement; so what is laid here is paving, roofs in rows, the walls
under them and the stairs between. Its outlines come from `shape_crookgable.py`, and what
stands where is in packages/content/src/places/crookgable. The houses are in
`place_crookgable_things.py`.
"""

import math

from big_ground import box_has, lay_ways
from kit import grow, model
from near_kit import outline, sea_floor, shapes
from place_frostspire import blotches, flat, inside
from place_old_daylight import floor, rim

SHAPE = shapes("crookgable")
Y = SHAPE["levels"]
#: The streets that lie on roofs, and what each of them stands on.
BELOW = {"upper": "lawn", "slates": "upper", "crown": "slates"}
#: The paving of each height, and the odd stones in it. It gets paler towards the top.
PAVING = {
    "lawn": ("ruinDark", ("stormSlateDark", "foundryBrickDark", "fenStoneWet")),
    "upper": ("stormSlateDark", ("ruinDark", "giantHairDark", "stormSlate")),
    "slates": ("stormSlate", ("slateViolet", "stormSlateDark", "stormSlateLight")),
    "crown": ("stormSlateLight", ("slateViolet", "stormSlateTop", "stormSlate")),
}
#: A roof one walks on: its boards or tiles, and the seams of them.
ROOFS = (
    ("foundryBrick", "foundryBrickDark"),
    ("stormPlank", "stormPlankDark"),
    ("roofDark", "foundryBrickDark"),
    ("giantHairDark", "finViolet"),
)
WALL = ("stormPlankDark", "foundryBrickDark")
WAYS = {"sand": ("ruinDark", "stormSlateDark"), "lawn": ("stormSlateLight", "stormSlate")}
CISTERN = outline(SHAPE["cistern"]["outline"])
#: How far back a roof goes before the street behind it begins, and how wide one house is.
DEEP, FRONT = 4.6, 8


def ground(name):
    return model("isle-crookgable-" + name, "islet-crookgable-" + name, sits="water")


def rows():
    """The houses that a street stands on, as `rowsIn` of places/crookgable/shape.ts counts them."""
    for name in BELOW:
        corners = outline(SHAPE["streets"][name])
        for i, (ax, az) in enumerate(corners):
            bx, bz = corners[(i + 1) % len(corners)]
            if az != bz or bx - ax < 4:
                continue
            # A tongue that runs out over the town is roof all the way back.
            tongue = min(az - corners[i - 1][1], az - corners[(i + 2) % len(corners)][1]) >= 8
            stairs = sorted(
                (f["at"] - f["half"], f["at"] + f["half"])
                for f in SHAPE["flights"].values()
                if f["along"] == "z" and f["top"] == az and ax <= f["at"] <= bx
            )
            start = ax
            for a, b in [*stairs, (bx, bx)]:
                long = a - start
                count = max(1, round(long / FRONT))
                if long > 2:
                    for k in range(count):
                        yield name, start + long * (k + 0.5) / count, az, long / count, 11 if tongue else DEEP
                start = b


def roofs(m, part):
    """The roofs along the south edge of each street, one to a house, no two neighbours alike."""
    for i, (name, x, z, wide, deep) in enumerate(rows()):
        if not box_has(SHAPE["boxes"][part], x, z - 0.01):
            continue
        main, seam = ROOFS[(i * 3 + round(x)) % len(ROOFS)]
        y, w = Y[name], wide / 2 - 0.12
        flat(m, [(x - w, z - deep), (x - w, z - 0.1), (x + w, z - 0.1), (x + w, z - deep)], y + 0.02).paint(main)
        if i % 2:
            for k in range(1, int(wide / 0.95)):
                sx = x - w + k * 0.95
                flat(m, [(sx, z - deep), (sx, z - 0.1), (sx + 0.1, z - 0.1), (sx + 0.1, z - deep)], y + 0.03).paint(seam)
        else:
            for k in range(1, int(deep / 0.8)):
                sz = z - k * 0.8
                flat(m, [(x - w, sz - 0.1), (x - w, sz), (x + w, sz), (x + w, sz - 0.1)], y + 0.03).paint(seam)


def side_roofs(m, part):
    """The same along the east and the west edges, a hair lower, so that the corners belong to the south."""
    for name in BELOW:
        corners = outline(SHAPE["streets"][name])
        for (ax, az), (bx, bz) in zip(corners, corners[1:] + corners[:1]):
            long = abs(bz - az)
            if ax != bx or long < FRONT - 0.8:
                continue
            into = -1 if az > bz else 1
            for k in range(max(1, round(long / FRONT))):
                each = long / max(1, round(long / FRONT))
                z = min(az, bz) + each * (k + 0.5)
                if not box_has(SHAPE["boxes"][part], ax + into * 0.01, z):
                    continue
                main, seam = ROOFS[(k * 3 + round(abs(ax))) % len(ROOFS)]
                low, high = sorted((ax + into * 0.1, ax + into * 3.4))
                flat(m, [(low, z - each / 2 + 0.12), (low, z + each / 2 - 0.12), (high, z + each / 2 - 0.12), (high, z - each / 2 + 0.12)], Y[name] + 0.012).paint(main)
                for j in range(1, 4):
                    x = low + (high - low) * j / 4
                    flat(m, [(x, z - each / 2 + 0.12), (x, z + each / 2 - 0.12), (x + 0.1, z + each / 2 - 0.12), (x + 0.1, z - each / 2 + 0.12)], Y[name] + 0.017).paint(seam)


def flight(m, name, seen=True):
    """One stair between two streets: worn treads on a block of stone, with a kerb down each side."""
    one = SHAPE["flights"][name]
    at, half, top, foot, low, high = (one[k] for k in ("at", "half", "top", "foot", "from", "to"))
    steps = 10
    way = 1 if foot > top else -1
    each = abs(foot - top) / steps
    turned = one["along"] == "x"

    def put(shape, along, y, across=0.0):
        shape.at(along if turned else at + across, y, at + across if turned else along)
        return shape

    def bar(long, tall, wide):
        return m.box(long, tall, wide) if turned else m.box(wide, tall, long)

    for i in range(steps):
        y = high - (high - low) * (i + 0.5) / steps
        along = top + way * each * (i + 0.5)
        put(bar(each + 0.02, y - low + 0.15, half * 2), along, low - 0.15).paint("stormSlateDark")
        put(bar(each * 0.8, 0.05, half * 1.9 - 0.2 * (i % 2)), along + way * each * 0.08, y - 0.02).paint(
            ("stormSlateLight", "stormSlateTop", "ruinStone")[i % 3]
        )
    for side in (-1, 1):
        for i in range(4):
            y = high - (high - low) * (i + 0.5) / 4
            along = top + way * each * steps * (i + 0.5) / 4
            put(bar(each * steps / 4 + 0.02, y - low + 0.5, 0.3), along, low - 0.15, side * (half + 0.12)).paint("foundryBrickDark")
            put(bar(each * steps / 4 + 0.06, 0.1, 0.42), along, y + 0.35, side * (half + 0.12)).paint("stormSlate")


def city(m, part, many=(10, 34)):
    """One part of the town: its shore, and each of its streets with the wall that holds it up."""
    cut = SHAPE["parts"][part]
    streets = {name: [outline(one) for one in cut[name].values()] for name in ("lawn", *BELOW)}
    for corners in cut["sand"].values():
        shore = outline(corners)
        floor(m, shore, Y["sand"]).paint("stormSlateDark")
        rim(m, shore, Y["sand"], -1.1, 1.2).paint("stormSlateDeep")
        sea_floor(m, shore, near=2.4, far=6.0, shallow="stormShallow", deep="basinDeep")
        blotches(m, shore, Y["sand"], ("ruinDark", "bogWood", "stormSlate"), many[0], (0.7, 1.8), avoid=streets["lawn"])
    order = list(streets)
    tiled = [
        [(x - w / 2, z - deep), (x + w / 2, z - deep), (x + w / 2, z), (x - w / 2, z)] for _, x, z, w, deep in rows()
    ]
    for i, name in enumerate(order):
        # What is built over is not paved.
        above = [corners for later in order[i + 1 :] for corners in streets[later]]
        main, odd = PAVING[name]
        for corners in streets[name]:
            holes = [CISTERN] if name == "slates" and all(inside(corners, *p) for p in CISTERN) else []
            floor(m, corners, Y[name], holes).paint(main)
            foot = Y["sand"] - 0.1 if name == "lawn" else Y[BELOW[name]] - 0.1
            rim(m, corners, Y[name], foot, 0.3 if name == "lawn" else 0).paint("stormSlateDeep" if name == "lawn" else WALL[i % 2])
            blotches(m, corners, Y[name], odd, many[1] if name == "lawn" else many[1] * 2 // 3, (0.8, 2.6), avoid=[*above, *holes, *(tiled if name != "lawn" else [])])
    lay_ways(m, SHAPE, part, WAYS)
    side_roofs(m, part)
    roofs(m, part)
    for name, one in SHAPE["flights"].items():
        x, z = (one["at"], one["top"]) if one["along"] == "z" else (one["top"], one["at"])
        if box_has(SHAPE["boxes"][part], x, z - 0.01):
            flight(m, name)


@ground("quay")
def quay(m, v):
    """Lookaway Quay: a kerb of long stones where the boats lie, with a ring in every other one."""
    city(m, "quay", (14, 40))
    for i in range(9):
        x = -14 + i * 3.0
        z = 57.4 + 0.08 * (x + 2) ** 2 / 8 if x < -8 else 57.4 + max(0, x - 6) * 0.2
        m.box(2.8, 0.16, 0.7).at(x, Y["lawn"] - 0.03, min(z, 58.6)).turn(-8 if x > 6 else 0).paint(("stormSlateTop", "stormSlateLight")[i % 2])


@ground("evening")
def evening(m, v):
    city(m, "evening", (18, 40))


@ground("lanes")
def lanes(m, v):
    """Elbow Lanes and the street over them, with a gutter down the middle of the lowest lane."""
    city(m, "lanes", (2, 44))
    for i in range(12):
        flat(m, [(-14 + i * 3.4, 24.2), (-14 + i * 3.4, 24.5), (-11 + i * 3.4, 24.5), (-11 + i * 3.4, 24.2)], Y["lawn"] + 0.035).paint("inkIndigo")


@ground("slates")
def slates(m, v):
    """The roofs, and the cistern that holds the town's rain: dark, deep, and with something in it."""
    city(m, "slates", (2, 40))
    water = SHAPE["cistern"]["y"]
    rim(m, CISTERN, Y["slates"], water - 0.2, inward=True).paint("stormSlateDeep")
    for by, up, colour in ((0, 0, "choirMid"), (-0.5, 0.01, "deepStone"), (-1.2, 0.02, "deepStoneDark"), (-2.0, 0.03, "inkDark")):
        flat(m, grow(CISTERN, by) if by else CISTERN, water + up).paint(colour)


@ground("vats")
def vats(m, v):
    """The Vats: whatever is spilt here stays, so the ground has every colour that was ever in fashion."""
    city(m, "vats", (16, 24))
    for i, (x, z, size) in enumerate(((-82, -4.6, 1.5), (-70, -3.4, 1.3), (-79, -16, 1.6), (-72.6, -22, 1.2), (-84, -23, 1.0), (-76, -9.4, 0.9), (-88, -14, 1.1))):
        points = m.uneven([(x + size * math.sin(a / 9 * math.tau), z + size * 0.62 * math.cos(a / 9 * math.tau)) for a in range(9)], 9, 0.18)
        flat(m, points, Y["lawn"] + 0.05).paint(("glimCap", "inkRed", "clothPurple", "paneViolet")[i % 4])
        flat(m, grow(points, -size * 0.4), Y["lawn"] + 0.06).paint(("paneViolet", "paneRose", "glimCap", "oddDusk")[i % 4])


@ground("stack")
def stack(m, v):
    city(m, "stack", (18, 36))


@ground("story")
def story(m, v):
    city(m, "story", (14, 40))
