"""
Turnturtle (task 5.117.3): a brown hill on a bank of sand that everybody takes
for a turtle, and that is a rowing boat, bottom up. Her outlines are in
packages/content/src/places/turnturtle.json, and what stands where in
turnturtle.ts beside it.

The boat is made about what she turns on: her origin lies on her keel's line,
at the height of `axis`. `isle-turtle-hull` is written bottom up, as she lies.
What is inside her (`isle-turtle-inside`) is written right way up, and the page
puts it into the hull upside down, so that both come round together.
"""

import json
import math
import os

from inside_caves import BARK, BARK_TOP, BUD, great_root, smooth, stern_lamp, boat_bung, great_rope, rudder_iron, tube
from kit import grow, model
from overgrown import GREENS, ROSES, Faces, dice, flower
from townsfolk import FRONT, HIP, arm, body, eyes, hair_cap, head_of, legs, skull, townsperson

_MAP = os.path.join(
    os.path.dirname(os.path.abspath(__file__)),
    "..", "..", "packages", "content", "src", "places", "turnturtle.json",
)
with open(_MAP, encoding="utf-8") as _file:
    SHAPE = json.load(_file)

GROUP = "islet-turnturtle"
KEEL = SHAPE["keel"]
Z, HALF, TALL, FOOT, AXIS, FLOOR = (KEEL[k] for k in ("z", "half", "tall", "foot", "axis", "floor"))
#: Where the hull ends towards the bow, which is a piece of its own.
BREAK = -21.4
NOTCH = (SHAPE["gangway"]["x"] - 1.25, SHAPE["gangway"]["x"] + 1.25)
STRAKES = 8


def here(name, variants=1, sits="ground"):
    return model(name, GROUP, variants=variants, sits=sits)


def beam(x):
    """Half her width at a spot along her."""
    rows = SHAPE["beam"]
    for (ax, a), (bx, b) in zip(rows, rows[1:]):
        if x <= bx:
            return a + (b - a) * max(0.0, (x - ax) / (bx - ax))
    return rows[-1][1]


def tall(x):
    """How far her keel stands over her edge: a little less towards either end."""
    t = (x + HALF) / (2 * HALF)
    return TALL * (0.74 + 0.26 * math.sin(min(1, max(0, 0.12 + t * 0.78)) * math.pi))


def skin(x, u, out=0.0):
    """A spot of her side, bottom up: `u` from 0 at the keel to 1 at her edge. Height and way out from the keel."""
    return FOOT - AXIS + tall(x) * (1 - u * u) + out, beam(x) * u


@here("isle-turnturtle", sits="water")
def ground(m, v):
    """The bank she lies on: a rim of wet sand all round her, and the beach on the near side."""
    hull = [tuple(c) for c in SHAPE["hull"]]
    sand = [tuple(c) for c in SHAPE["sand"]]
    m.land(m.uneven(grow(hull, 4.5), 9, 0.6), -1.5, -5, 5).paint("seabed")
    m.land(m.uneven(grow(hull, 1.1), 7, 0.25), 0.18, -1.4, 2.4).paint("lagoonSand")
    m.land(m.uneven(grow(sand, 0.8), 6, 0.2), 0.16, -1.4, 2.6).paint("lagoonSand")
    m.land(m.uneven(sand, 5, 0.12), 0.5, 0.0, 0.7).paint("sand")
    # Where feet in soft shoes have gone, over and over.
    for x, z, r in ((2, 15.4, 1.3), (3.4, 13.2, 1.1), (1.2, 10.8, 1.2), (-3.8, 10, 1.1), (-7.4, 9.7, 1.0), (7.8, 10, 1.1), (12, 9.2, 1.0)):
        ring = [(x + r * math.cos(k / 8 * math.tau), z + r * 0.7 * math.sin(k / 8 * math.tau)) for k in range(8)]
        m.land(m.uneven(ring, 9, 0.16), 0.52, 0.4, 0.05).paint("lagoonSand")


def strake(m, i, side, x0, x1, colour, pieces):
    """One plank of her side, lapped over the next one down."""
    u0, u1 = (i / STRAKES) ** 0.92, ((i + 1) / STRAKES) ** 0.92
    rings = []
    for k in range(pieces + 1):
        x = x0 + (x1 - x0) * k / pieces
        (ya, za), (yb, zb) = skin(x, u0, 0.02), skin(x, min(1.0, u1 + 0.018), 0.13)
        rings.append([(x, ya, side * za), (x, yb, side * zb), (x, yb - 0.22, side * (zb - 0.05)), (x, ya - 0.2, side * max(0, za - 0.04))])
    m.loft(rings).paint(colour)


LETTERS = {
    "H": ("#.#", "#.#", "###", "#.#", "#.#"),
    "O": ("###", "#.#", "#.#", "#.#", "###"),
    "M": ("#.#", "###", "###", "#.#", "#.#"),
    "E": ("###", "#..", "##.", "#..", "###"),
    "B": ("##.", "#.#", "##.", "#.#", "##."),
    "Y": ("#.#", "#.#", ".#.", ".#.", ".#."),
    "D": ("##.", "#.#", "#.#", "#.#", "##."),
    "A": (".#.", "#.#", "###", "#.#", "#.#"),
    "R": ("##.", "#.#", "##.", "#.#", "#.#"),
    "K": ("#.#", "##.", "#..", "##.", "#.#"),
}


@here("isle-turtle-hull", sits="free")
def hull(m, v):
    """Her planks, bottom up: a hill of eight broad steps to a side, with grass on the crown and barnacles at the hem."""
    woods = ("stormPlank", "fenWood", "stormPlankDark", "stormPlank", "fenRootTop", "stormPlankDark", "stormPlank", "fenWood")
    for side in (-1, 1):
        for i in range(STRAKES):
            if i == STRAKES - 1 and side == 1:
                strake(m, i, side, BREAK, NOTCH[0], woods[i], 5)
                strake(m, i, side, NOTCH[1], HALF, woods[i], 9)
            else:
                strake(m, i, side, BREAK + m.between(-0.5, 0.4), HALF, woods[(i + (side < 0)) % 8], 13)
        # The rail along her edge.
        runs = ((BREAK, NOTCH[0]), (NOTCH[1], HALF)) if side == 1 else ((BREAK, HALF),)
        for x0, x1 in runs:
            rings = []
            count = 9
            for k in range(count + 1):
                x = x0 + (x1 - x0) * k / count
                y, z = skin(x, 1.0)
                rings.append([(x, y - 0.12, side * (z - 0.3)), (x, y - 0.12, side * (z + 0.12)), (x, y + 0.14, side * (z + 0.12)), (x, y + 0.14, side * (z - 0.3))])
            m.loft(rings).paint("stormPlankPale")
    # Her keel, a ridge to sit on.
    rings = []
    for k in range(12):
        x = BREAK + 0.6 + (HALF - BREAK - 1.2) * k / 11
        y, _ = skin(x, 0)
        rings.append([(x, y - 0.2, -0.26), (x, y - 0.2, 0.26), (x, y + 0.24, 0.2), (x, y + 0.24, -0.2)])
    m.loft(rings).paint("stormPlankDark")
    # The stern: as steep as a wall, and a name on it that stands on its head.
    face = []
    for k in range(-8, 9):
        y, z = skin(HALF, abs(k) / 8)
        face.append((y, math.copysign(z, k)))
    m.loft([[(HALF - 0.35, y - 0.02, z) for y, z in face], [(HALF - 0.05, y - 0.02, z) for y, z in face]]).paint("stormPlankDark")
    text, dot = "HOME BY DARK", 0.21
    wide = (len(text) * 4 - 1) * dot
    for n, letter in enumerate(text):
        for row, line in enumerate(LETTERS.get(letter, ())):
            for column, mark in enumerate(line):
                if mark != "#":
                    continue
                along = -wide / 2 + (n * 4 + column + 0.5) * dot
                up = 0.95 - row * dot
                m.box(0.06, dot * 1.02, dot * 1.02).at(HALF - 0.03, -up, along).paint("canvas")
    # Weed over the letters, but not over all of them.
    for z, h in ((-4.3, 0.7), (-1.6, 0.5), (0.9, 0.8), (3.8, 0.6)):
        m.box(0.07, h, 0.34).at(HALF + 0.0, -0.75, z).paint("weedDark")
    # What has grown on her: grass over the crown, in patches, thicker towards the bow; moss lower down.
    for x, u, r, colour in (
        (-17, 0.1, 1.7, "meadow"), (-13.2, -0.16, 1.9, "grass"), (-9.6, 0.12, 2.2, "meadow"), (-5, -0.12, 2.3, "grass"),
        (-0.6, 0.14, 2.0, "meadow"), (4.2, -0.1, 2.2, "grass"), (9, 0.12, 1.9, "meadow"), (13.6, -0.14, 1.8, "grass"), (18.4, 0.08, 1.6, "meadow"),
        (-11, 0.56, 1.0, "fenMoss"), (2.4, 0.6, 1.1, "fenMoss"), (12.4, 0.55, 1.0, "fenMossSun"), (-3, -0.58, 1.1, "fenMoss"), (8, -0.6, 1.0, "fenMoss"), (19, 0.6, 0.9, "fenMoss"),
    ):
        count = 9
        ring = []
        for k in range(count):
            a = k / count * math.tau
            px, pz = x + r * 1.25 * math.cos(a) * m.between(0.85, 1.12), u * beam(x) + r * math.sin(a) * m.between(0.85, 1.12)
            ring.append((px, min(0.99, abs(pz) / beam(px)), pz))
        m.loft([[(px, skin(px, s)[0] + lift, pz) for px, s, pz in ring] for lift in (-0.1, 0.19)]).paint(colour)
    # The roses of the palace have found her too: over her crown, and down the side that is looked at.
    faces = Faces()
    for k in range(30):
        x, u = -18 + 36 * dice(k, 1), 0.02 + 0.7 * dice(k, 2) ** 1.6
        side = 1 if k % 4 else -1
        if u > 0.62 and NOTCH[0] - 2 < x < NOTCH[1] + 2:
            continue
        y, z = skin(x, u, 0.1)
        size = 0.4 + 0.4 * dice(k, 3)
        m.rock(size, 0.22, 0).at(x, y - size * 0.5, side * z).paint(GREENS[k % 3])
        for q in range(4):
            b = q * 1.7 + k
            flower(faces, x + size * 0.8 * math.sin(b), y + size * 0.5, side * z + size * 0.8 * math.cos(b), 0.17, ROSES[(k // 3) % 7 if q else (k + 2) % 7], (0.1, 1, 0.5 * side))
    faces.put(m)
    for k in range(26):
        x, side = m.between(BREAK + 1, HALF - 1), m.pick((-1, 1))
        u = m.between(0.82, 0.96)
        if side == 1 and NOTCH[0] - 0.6 < x < NOTCH[1] + 0.6:
            continue
        y, z = skin(x, u, 0.08)
        m.cone(m.between(0.13, 0.24), 0.2, 5).tilt(x=side * 40).at(x, y, side * z).paint("ivoryLight" if k % 3 else "boneOldShade")


@here("isle-turtle-bow", sits="free")
def bow(m, v):
    """Her bow, as blue as the day it was painted: there once somebody has set it in."""
    ends = (BREAK + 0.3, -23.0, -24.2, -25.3)
    for low, high, colour in ((0.0, 0.5, "roofBlue"), (0.5, 0.8, "canvas"), (0.8, 1.0, "roofBlue")):
        for side in (-1, 1):
            rings = []
            for x in ends:
                w = max(0.06, beam(max(-HALF, x)) * (1.0 if x > -24 else 0.8))
                y = lambda u, x=x: FOOT - AXIS + tall(x) * (1 - u * u)
                rings.append([(x, y(low) + 0.05, side * w * low), (x, y(high) + 0.05, side * w * high), (x, y(high) - 0.24, side * max(0, w * high - 0.14)), (x, y(low) - 0.24, side * max(0, w * low - 0.1))])
            m.loft(rings).paint(colour)
    # Her stem.
    m.loft([[(x - 0.16, y, -0.16), (x + 0.24, y, -0.16), (x + 0.24, y, 0.16), (x - 0.16, y, 0.16)] for x, y in ((-25.4, FOOT - AXIS - 0.5), (-25.2, 1.0), (-24.4, FOOT - AXIS + tall(-25) + 0.1))]).paint("woodPale")


def floor_half(x):
    """Half the width of her floor, inside her sides."""
    k = tall(x)
    risen = (2 * AXIS - FLOOR - FOOT) / k
    return beam(x) * math.sqrt(max(0.02, 1 - risen)) - 0.12


WELL = [(x, z - Z) for x, z in SHAPE["well"]]
WELL_X, WELL_Z = max(x for x, _ in WELL), max(z for _, z in WELL)


@here("isle-turtle-inside", sits="free")
def inside(m, v):
    """Inside her, right way up: a floor of boards, eight benches, ribs, a well with a rim, and what goes with a boat."""
    y = FLOOR - AXIS
    low, high = BREAK + 0.5, HALF - 0.9
    wide = 0.62
    for r in range(-14, 15):
        z = r * wide
        # As far along as the boards have room between her sides.
        xs = [low + (high - low) * i / 60 for i in range(61)]
        fits = [x for x in xs if floor_half(x) > abs(z) + wide / 2]
        if len(fits) < 4:
            continue
        x0, x1 = fits[0], fits[-1]
        cut = WELL_X * math.sqrt(1 - (z / WELL_Z) ** 2) if abs(z) < WELL_Z else 0
        runs = ((x0, -cut - 0.1), (cut + 0.1, x1)) if cut else ((x0, x1),)
        for a, b in runs:
            if b - a > 0.4:
                m.box(b - a, 0.16, wide - 0.05).at((a + b) / 2, y - 0.16 + 0.012 * (r % 2), z).paint(("wreckDeck", "wreckDeckDark", "plank")[r % 3])
    # Dark under the boards, so that nothing shows between them.
    ends = [low + (high - low) * i / 10 for i in range(11)]
    for a, b in zip(ends, ends[1:]):
        if b < -WELL_X or a > WELL_X:
            m.loft([[(x, y - 0.14, -floor_half(x)), (x, y - 0.14, floor_half(x)), (x, y - 0.3, floor_half(x) - 0.1), (x, y - 0.3, 0.1 - floor_half(x))] for x in (a, b)]).paint("wreckTar")
    # The well: a rim to lean on, and its sides.
    rim = grow(WELL, 0.34) if len(WELL) else WELL
    for i in range(len(WELL)):
        j = (i + 1) % len(WELL)
        m.loft([[(p[0], h, p[1]) for p in (WELL[i], rim[i], rim[j], WELL[j])] for h in (y - 1.1, y + 0.3)]).paint("woodPale" if i % 2 else "plank")
    # Over the sand that she lies on, which would show through the water.
    m.land(WELL, y - 0.55, y - 1.1).paint("glassDeep")
    # Ribs up her sides.
    for x in (-18, -14.1, -10.8, -4.8, -0.6, 3.6, 9.3, 13.1, 16.9, 21):
        for side in (-1, 1):
            if side == -1 and NOTCH[0] - 0.4 < x < NOTCH[1] + 0.4:
                continue
            path = []
            for u in (0.8, 0.9, 1.0):
                hy, hz = skin(x, u)
                path.append((x, -hy + 0.26, side * (hz - 0.2)))
            m.loft([[(x - 0.14, py, pz - 0.1), (x + 0.14, py, pz - 0.1), (x + 0.14, py, pz + 0.12), (x - 0.14, py, pz + 0.12)] for x, py, pz in path]).paint("wreckHullTop")
    # Eight benches. Seven are worn in the middle, where eight have sat; the one in the bow has had nobody.
    for n, x in enumerate(SHAPE["benches"]):
        half = floor_half(x) + 0.35
        top = y + 0.5
        m.box(1.0, 0.16, half * 2).at(x, top - 0.16, 0).paint("plankDark" if n else "crate")
        for z in (-half * 0.55, half * 0.55):
            m.box(0.3, 0.36, 0.3).at(x, y, z).paint("wreckHullTop")
        if n:
            seat = 0.62 + 0.13 * n
            m.box(0.8, 0.03, seat * 2).at(x, top - 0.005, (-1) ** n * 0.4).paint("woodPale")
            m.box(0.5, 0.036, seat * 1.3).at(x, top - 0.005, (-1) ** n * 0.4).paint("canvas")
    # Under the eighth: a chest.
    m.box(0.7, 0.34, 1.1).at(SHAPE["benches"][0] + 0.32, y, 0).paint("roofBlue")
    m.box(0.74, 0.06, 1.14).at(SHAPE["benches"][0] + 0.32, y + 0.26, 0).paint("brass")
    # Oars, shipped along either side.
    for side in (-1, 1):
        for x in (13.4, -13.2) if side == 1 else (13.4,):
            z = side * (floor_half(x) - 0.55)
            m.cylinder(0.11, 9.4, 6).tilt(z=90).at(x + 4.7, y + 0.6, z).paint("woodPale")
            m.box(2.0, 0.08, 0.5).at(x - 5, y + 0.56, z).paint("canvasRed")
    # The bung in its hole, and the rope by the bow.
    m.cylinder(0.34, 0.1, 9).at(21.4, y - 0.02, 1.4).paint("coralPink")
    m.cylinder(0.12, 0.2, 7).at(21.4, y, 1.4).paint("ivoryLight")
    for k in range(3):
        m.lathe([(0.72 - k * 0.1, 0), (0.84 - k * 0.1, 0.09), (0.72 - k * 0.1, 0.18)], 10).at(-16.6, y + k * 0.15, 1.9).paint("rope")
    # The stern lamp on its iron.
    top = -skin(HALF, 1.0)[0]
    m.box(0.16, 1.5, 0.16).at(HALF - 0.75, top - 0.5, 0).paint("bronzeDark")
    with m.group() as lamp:
        stern_lamp(m, 0)
    lamp.at(HALF - 0.75, top + 1.0, 0)
    m.light(HALF - 1.2, top + 1.5, 0)


@here("turtle-gangway", sits="free")
def gangway(m, v):
    """Boards with cleats, up through the notch in her side and down to her floor. Written as it lies, round the place's middle at z = 0."""
    x = 0
    side = beam(SHAPE["gangway"]["x"])
    # In the sand, over the notch, at her floor.
    path = [(Z + side + 2.4, 0.46), (Z + side + 0.5, 1.72), (Z + side - 0.7, 1.98), (Z + side - 1.8, 1.66), (Z + side * 0.62, FLOOR + 0.02)]
    fine = []
    for (az, ay), (bz, by) in zip(path, path[1:]):
        for k in range(3):
            t = k / 3
            fine.append((az + (bz - az) * t, ay + (by - ay) * t))
    fine.append(path[-1])
    for i, ((az, ay), (bz, by)) in enumerate(zip(fine, fine[1:])):
        m.loft([[(x - 0.95, y - 0.12, z), (x + 0.95, y - 0.12, z), (x + 0.95, y, z), (x - 0.95, y, z)] for z, y in ((az, ay), (bz + 0.03, by))]).paint(("plank", "crate")[i % 2])
        m.box(1.7, 0.05, 0.08).at(x, (ay + by) / 2 - 0.01, (az + bz) / 2).paint("plankDark")
    for s in (-1, 1):
        for z, y in (path[1], path[3]):
            m.cylinder(0.06, 0.9, 5).at(x + s * 0.98, y - 0.1, z).paint("post")
        m.loft([[(x + s * 0.98 + dx, y + 0.74 + dy, z) for dx, dy in ((-0.04, 0), (0.04, 0), (0, 0.07))] for z, y in path[1:4]]).paint("rope")


@here("turtle-oar", sits="free")
def oar(m, v):
    """The grip of one of her oars, sticking out from under her into the sand. Its origin is where it goes under; it leans out to +z."""
    with m.group() as shaft:
        m.cylinder(0.1, 2.0, 7).paint("woodPale")
        m.cylinder(0.13, 0.5, 7).at(0, 1.6, 0).paint("bootLeather")
        m.ball(0.14).at(0, 2.04, 0).paint("woodPale")
    shaft.tilt(x=52).at(0, -0.1, -0.4)


@here("isle-turtle-belt", sits="free")
def belt(m, v):
    """The end of the great root, over the bow of the hill and down on the far side. Written round the place's middle."""
    path = [(-21.3, 0.2, 7.2, 0.5), (-21.0, 1.1, 3.6, 0.52)]
    for u in (0.75, 0.4, 0.0, -0.4, -0.75):
        y, z = skin(-20.6, abs(u), 0.35)
        path.append((-20.6, y + AXIS, Z + math.copysign(z, u) if u else Z, 0.5 - 0.1 * (u < 0)))
    path += [(-20.8, 0.8, Z - 5.4, 0.34), (-21.0, -0.8, Z - 7.0, 0.2)]
    great_root(m, path, 7)
    m.stands(0)


@here("turtle-root")
def root(m, v):
    """Where the root comes up out of the sand, with a loop of it that anybody can put a hand on."""
    tube(m, smooth([(-1.6, 0.14, 2.4, 0.3), (-0.9, 0.34, 1.5, 0.46), (-0.2, 0.55, 0.6, 0.5), (0.1, 0.32, -0.2, 0.48)], 3), BARK, 8)
    tube(m, smooth([(-0.9, 0.52, 1.5, 0.34), (-0.2, 0.77, 0.6, 0.36), (0.05, 0.5, 0.0, 0.34)], 3), BARK_TOP, 6)
    for x, z in ((-0.6, 1.2), (-0.25, 0.75), (0.0, 0.4)):
        m.cone(0.09, 0.34, 4).tilt(x=-30).at(x, 0.85, z).paint(BUD).use("glow")
    m.stands(1.4, 1.8, -0.4, 0.8)


@here("turtle-head", sits="water")
def turtle_head(m, v):
    """A rock off the bow with a crack in it that looks for all the world like an eye that is shut."""
    m.rock(2.6, 0.1, 2).scale(1.1, 0.95, 0.86).at(0, -0.5, 0).paint("fenWood")
    m.rock(1.9, 0.12, 2).scale(1.1, 0.7, 0.9).at(-1.7, -0.4, 0.1).paint("stormPlank")
    for side in (-1, 1):
        with m.group() as lid:
            m.box(0.9, 0.13, 0.1).tilt(z=-8).paint("eye")
            for k in (-1, 0, 1):
                m.box(0.07, 0.2, 0.08).at(k * 0.3, -0.17 - 0.03 * k, 0).paint("eye")
        lid.turn(0 if side == 1 else 180).at(-0.5, 1.15, side * 1.98)
    for x, y, z, r in ((0.6, 1.62, 0.3, 0.7), (-0.4, 1.7, -0.5, 0.5)):
        m.ball(r).scale(1.2, 0.3, 1).at(x, y, z).paint("fenMoss")


@here("turtle-foot", sits="water")
def turtle_foot(m, v):
    """A flat rock, half under, with three knuckles. Nobody has ever seen it move."""
    m.rock(2.0, 0.12, 2).scale(0.8, 0.42, 1.35).at(0, -0.3, 0).paint("fenWood")
    for x in (-0.8, 0, 0.8):
        m.rock(0.5, 0.12).scale(0.9, 0.7, 1.3).at(x, -0.1, 2.1 - abs(x) * 0.4).paint("stormPlank")


@here("turtle-piece", 5)
def piece(m, v):
    """What a player has had out of the caves, washed up on the sand beside her: lamp, bung, rope, iron, bow."""
    if v == 0:
        with m.group() as lamp:
            stern_lamp(m, 0)
        lamp.tilt(z=14).at(0, 0.12, 0)
    elif v == 1:
        with m.group() as bung:
            boat_bung(m, 0)
        bung.at(0, 0.24, 0)
    elif v == 2:
        for k in range(4):
            m.lathe([(0.7 - k * 0.09, 0), (0.86 - k * 0.09, 0.1), (0.7 - k * 0.09, 0.2)], 10).at(0.04 * k, k * 0.17, 0).paint("rope" if k % 2 else "thatch")
    elif v == 3:
        with m.group() as iron:
            rudder_iron(m, 0)
        iron.turn(20).at(0, 0.24, 0)
    else:
        for low, high, colour in ((0.0, 0.5, "roofBlue"), (0.5, 0.8, "canvas"), (0.8, 1.0, "roofBlue")):
            for s in (-1, 1):
                m.loft([[(x, h * low, s * w * low), (x, h * high, s * w * high), (x, h * high, s * max(0, w * high - 0.1)), (x, h * low + 0.02, s * max(0, w * low - 0.1))] for x, w, h in ((1.1, 1.0, 1.3), (0.1, 0.8, 1.35), (-0.9, 0.4, 1.45), (-1.5, 0.05, 1.6))]).paint(colour)
    m.stands(0)


@here("hush-hut")
def hush_hut(m, v):
    """Blythe's hut: walls of blankets on a frame, a quilt for a roof, and a door that shuts against a cushion."""
    m.box(3.6, 0.2, 3.0).paint("fenWood")
    m.box(3.2, 1.9, 2.6).bevel(0.12).at(0, 0.18, 0).paint("dustWhite")
    for i in range(5):
        m.box(0.42, 1.8, 0.06).at(-1.34 + i * 0.67, 0.2, 1.31).paint(("coralLavender", "wallBlue")[i % 2])
    for z in (-0.9, 0, 0.9):
        m.box(0.06, 1.8, 0.5).at(1.62, 0.2, z).paint("wallPink")
    m.box(0.86, 1.5, 0.1).at(-0.5, 0.2, 1.36).paint("feltBlue")
    m.box(1.0, 0.24, 0.2).bevel(0.07).at(-0.5, 0.2, 1.5).paint("canvasRed")
    m.box(0.6, 0.5, 0.08).at(0.75, 0.95, 1.35).paint("windowLit").use("window")
    # The quilt, in squares, hanging over all four sides.
    for i in range(5):
        for j in range(4):
            x, z = -1.6 + i * 0.8, -1.2 + j * 0.8
            y = 2.72 - abs(x) * 0.34
            m.box(0.82, 0.2, 0.82).tilt(z=math.copysign(18, -x) if x else 0).at(x, y - 0.1, z).paint(("blossom", "wallYellow", "wallBlue", "hallLeafLight", "coralLavender")[(i * 2 + j * 3) % 5])
    # A chimney with a woollen hat on.
    m.box(0.36, 0.8, 0.36).at(1.0, 2.2, -0.7).paint("gardenWall")
    m.lathe([(0.3, 0), (0.28, 0.24), (0, 0.44)], 8).at(1.0, 2.96, -0.7).paint("canvasRed")
    m.ball(0.1).at(1.0, 3.36, -0.7).paint("paintWhite")
    m.light(0.75, 1.3, 1.55)


@here("hush-bell")
def hush_bell(m, v):
    """The landing bell, in a tea cosy. It says "mff"."""
    for x in (-0.55, 0.55):
        m.box(0.12, 1.7, 0.12).at(x, 0, 0).paint("post")
    m.box(1.4, 0.12, 0.16).at(0, 1.66, 0).paint("post")
    m.lathe([(0.4, 0.0), (0.42, 0.2), (0.32, 0.5), (0, 0.68)], 9).at(0, 0.98, 0).paint("clothMustard")
    for y, r in ((0.08, 0.43), (0.3, 0.4)):
        m.lathe([(r, 0), (r - 0.02, 0.09)], 9).at(0, 0.98 + y, 0).paint("canvasRed")
    m.ball(0.1).at(0, 1.56, 0).paint("paintWhite")
    m.box(0.05, 0.42, 0.05).at(0, 0.6, 0).paint("rope")
    m.ball(0.09).at(0, 0.5, 0).paint("dustWhite")


@here("hush-sign", 2)
def hush_sign(m, v):
    """A finger to a pair of lips, for those who cannot read; and the soles of two feet, crossed out."""
    m.box(0.12, 1.35, 0.12).paint("post")
    m.box(1.0, 0.86, 0.1).at(0, 0.9, 0.04).paint("woodPale")
    m.box(0.88, 0.74, 0.12).at(0, 0.96, 0.04).paint("canvas")
    if v == 0:
        m.box(0.5, 0.12, 0.05).at(0, 1.2, 0.1).paint("paintRed")
        m.box(0.36, 0.06, 0.06).at(0, 1.15, 0.1).paint("paintRed")
        m.box(0.13, 0.5, 0.07).at(0, 1.02, 0.12).paint("skinMid")
        m.box(0.36, 0.13, 0.07).at(0.06, 0.98, 0.12).paint("skinMid")
    else:
        for x in (-0.18, 0.18):
            m.box(0.17, 0.3, 0.05).at(x, 1.24, 0.1).paint("eye")
            m.box(0.14, 0.16, 0.05).at(x, 1.02, 0.1).paint("eye")
        m.box(0.09, 0.9, 0.06).tilt(z=50).at(0.34, 1.05, 0.13).paint("paintRed")


@here("slipper-rack")
def slipper_rack(m, v):
    """Felt slippers for visitors, in every size but yours."""
    for x in (-0.85, 0.85):
        m.box(0.1, 1.05, 0.5).at(x, 0, 0).paint("plankDark")
    for y in (0.22, 0.62, 1.0):
        m.box(1.8, 0.07, 0.52).at(0, y, 0).paint("plank")
    colours = ("feltRed", "feltBlue", "clothMustard", "clothGreen", "coralLavender")
    k = 0
    for y in (0.29, 0.69):
        for x in (-0.6, -0.2, 0.22, 0.6):
            size = 0.8 + 0.12 * (k * 3 % 4)
            for dx in (-0.075, 0.075):
                m.box(0.12 * size, 0.09, 0.32 * size).at(x + dx, y, 0.05).paint(colours[k % 5])
                m.box(0.13 * size, 0.13, 0.17 * size).at(x + dx, y, 0.13).paint(colours[k % 5])
            k += 1
    # One pair for somebody very large.
    for dx in (-0.26, 0.26):
        m.box(0.36, 0.2, 0.8).at(dx, 1.07, 0.1).paint("canvasRed")
        m.box(0.38, 0.32, 0.4).bevel(0.08).at(dx, 1.07, 0.3).paint("canvasRed")


@model("home-lamp", "props", sits="free")
def home_lamp(m, v):
    """A lamp for the stern of one's own boat, on a bent iron. Its foot is at the origin; it hangs out to -z."""
    tube(m, [(0, 0, 0, 0.045), (0, 0.7, 0, 0.045), (0, 1.0, -0.12, 0.04), (0, 1.05, -0.36, 0.036)], "bronzeDark", 5)
    m.lathe([(0.0, 0.42), (0.16, 0.32), (0.17, 0.28), (0.12, 0.27)], 7).at(0, 0.58, -0.36).paint("bronze")
    m.lathe([(0.12, 0.04), (0.14, 0.14), (0.1, 0.28)], 7).at(0, 0.58, -0.36).paint("lantern").use("flame")
    m.cylinder(0.15, 0.05, 7).at(0, 0.58, -0.36).paint("bronzeDark")
    m.light(0, 0.75, -0.36)


# --- Who keeps it quiet ---------------------------------------------------------------


@townsperson("blythe")
def blythe(m, v):
    """Blythe Shush: a dressing gown over everything, slippers as large as loaves, one finger up."""
    legs(m, "dustWhite", "canvasRed", leg=0.16)
    for x in (-0.12, 0.12):
        m.box(0.22, 0.13, 0.4).bevel(0.04).at(x, 0, 0.08).paint("canvasRed")
        m.ball(0.07).at(x, 0.1, 0.24).paint("paintWhite")
    m.lathe([(0.36, 0.2), (0.31, 0.5), (0.26, HIP + 0.1)], 9).paint("coralLavender")
    body(m, "coralLavender", width=0.48, depth=0.3)
    m.box(0.14, 0.6, 0.02).at(0, HIP - 0.06, 0.155).paint("dustWhite")
    m.box(0.5, 0.09, 0.32).at(0, HIP + 0.04, 0).paint("clothMustard")
    m.box(0.06, 0.3, 0.04).at(0.12, HIP - 0.2, 0.17).paint("clothMustard")
    # One finger to where the lips are, and the other hand flat: down, down.
    arm(m, 1, "coralLavender", "skinLight", width=0.48, thick=0.14, forward=66, bend=104, upper=0.22, lower=0.26)
    arm(m, -1, "coralLavender", "skinLight", width=0.48, thick=0.14, out=24, forward=30, bend=40, upper=0.22, lower=0.26)


@head_of("blythe")
def blythe_head(m, v):
    skull(m, "skinLight")
    eyes(m, height=0.05)
    hair_cap(m, "hairGrey", back=0.3)
    m.box(0.08, 0.05, 0.03).at(0, 0.09, FRONT).paint("coralRed")
    # Curlers, and wool in both ears.
    for x in (-0.18, 0, 0.18):
        m.cylinder(0.065, 0.15, 7).tilt(z=90).at(x + 0.075, 0.46, 0.08).paint("blossom")
        m.cylinder(0.065, 0.15, 7).tilt(z=90).at(x + 0.075, 0.46, -0.1).paint("wallBlue")
    for x in (-0.24, 0.24):
        m.ball(0.075).at(x, 0.17, 0).paint("paintWhite")
