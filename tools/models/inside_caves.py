"""
The caves under the old islands (task 5.117.2), and the one great root that
grows through all of them. Outlines are in
packages/content/src/insides/caveInsides.json, and what stands where in
caveInsides.ts beside it. Each cave is in a file of its own.
"""

import math

from insides import Room, THICK, model, within
from kit import grow

FILE = "caveInsides.json"
BARK, BARK_TOP, BUD = "steamRoot", "steamRootTop", "reedGlow"


def slabs(colours, count=70, low=0.5, high=1.4, lift=0.02):
    """A cave's floor: worn flat stones, each a little over the next, no two alike."""

    def lay(m, room, outline, y, free):
        xs, zs = [x for x, _ in outline], [z for _, z in outline]
        done = tries = 0
        while done < count and tries < count * 40:
            tries += 1
            x, z = m.between(min(xs), max(xs)), m.between(min(zs), max(zs))
            r = m.between(low, high)
            ring = [(x + r * math.cos(i / 7 * math.tau), z + r * 0.85 * math.sin(i / 7 * math.tau)) for i in range(7)]
            ring = m.uneven(ring, 9, r * 0.14)
            if not all(within(outline, px, pz) and free(px, pz) for px, pz in ring):
                continue
            m.land(ring, y - 0.02 + lift * (done % 4), y - 0.08, 0.05).paint(colours[done % len(colours)])
            done += 1

    return lay


def rock(main, light, dark, seam=None):
    """A wall of cave: blocks that lean out by turns, higher in some places than in others."""

    def face(m, long, high, edge):
        wide = long + THICK * 0.9
        m.box(wide, high * 0.86, THICK).at(0, 0, -THICK / 2).paint(dark)
        columns = max(2, round(long / 1.25))
        each = long / columns
        for i in range(columns):
            x = -long / 2 + (i + 0.5) * each
            y = 0.0
            row = 0
            top = high * m.between(0.82, 1.06)
            while y < top - 0.1:
                tall = min(top - y, m.between(0.7, 1.35))
                out = 0.12 + 0.2 * ((i * 3 + row * 5 + edge.way) % 4) / 3
                colour = (main, light, main, dark)[(i + row * 2 + edge.way) % 4]
                m.box(each + 0.06, tall - 0.03, 0.34).bevel(0.07).at(x, y, out - 0.17).paint(colour)
                y += tall
                row += 1
            if seam and (i + edge.way) % 3 == 0:
                m.box(each * 0.7, 0.06, 0.05).turn(0).at(x, high * 0.42, 0.33).paint(seam)

    return face


def tube(m, path, colour, sides=7):
    """A round thing along a path of (x, y, z, radius)."""
    rings = []
    for i, (x, y, z, r) in enumerate(path):
        ax, ay, az, _ = path[max(0, i - 1)]
        bx, by, bz, _ = path[min(len(path) - 1, i + 1)]
        dx, dy, dz = bx - ax, by - ay, bz - az
        n = math.sqrt(dx * dx + dy * dy + dz * dz) or 1.0
        dx, dy, dz = dx / n, dy / n, dz / n
        # Across it, level with the floor, and then up from both.
        flat = math.hypot(dx, dz)
        sx, sz = (dz / flat, -dx / flat) if flat > 1e-4 else (1.0, 0.0)
        ux, uy, uz = -sz * dy, sz * dx - sx * dz, sx * dy
        if uy < 0:
            ux, uy, uz = -ux, -uy, -uz
        rings.append(
            [
                (
                    x + r * (sx * math.cos(a) + ux * math.sin(a)),
                    y + r * (uy * math.sin(a)),
                    z + r * (sz * math.cos(a) + uz * math.sin(a)),
                )
                for a in ((k + 0.5) / sides * math.tau for k in range(sides))
            ]
        )
    return m.loft(rings).paint(colour)


def smooth(path, steps=3):
    """The same path with more corners in it, rounded off."""
    out = []
    for i in range(len(path) - 1):
        p0, p1 = path[max(0, i - 1)], path[i]
        p2, p3 = path[i + 1], path[min(len(path) - 1, i + 2)]
        for s in range(steps):
            t = s / steps
            out.append(
                tuple(
                    0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t**3)
                    for a, b, c, d in zip(p0, p1, p2, p3)
                )
            )
    out.append(tuple(path[-1]))
    return out


def great_root(m, path, buds=9):
    """
    A stretch of the great root, from where it comes in to where it goes out.
    Its bark is lighter along the top, small roots leave it all one way, and
    the pale buds on it stand closer together towards the way out: it points.
    """
    way = smooth(path)
    tube(m, way, BARK, 8)
    tube(m, [(x, y + r * 0.42, z, r * 0.72) for x, y, z, r in way], BARK_TOP, 6)
    count = len(way)
    for i in range(1, count - 1):
        x, y, z, r = way[i]
        nx, _, nz, _ = way[i + 1]
        dx, dz = nx - x, nz - z
        n = math.hypot(dx, dz) or 1.0
        dx, dz = dx / n, dz / n
        if i % 3 == 1:
            side = 1 if i % 2 else -1
            sx, sz = dz * side, -dx * side
            tube(
                m,
                [
                    (x + sx * r * 0.5, y, z + sz * r * 0.5, r * 0.36),
                    (x + sx * (r + 0.25) + dx * 0.35, y - r * 0.35, z + sz * (r + 0.25) + dz * 0.35, r * 0.24),
                    (x + sx * (r + 0.4) + dx * 1.0, y - r * 0.75, z + sz * (r + 0.4) + dz * 1.0, 0.03),
                ],
                BARK,
                5,
            )
        # A knuckle now and then.
        if i % 5 == 3:
            m.ball(r * 1.05).scale(1, 0.8, 1).at(x, y - r * 0.8, z).paint(BARK_TOP)
    for k in range(buds):
        # Closer together the nearer the end is.
        t = 1 - (1 - (k + 0.5) / buds) ** 1.7
        i = min(count - 1, int(t * count))
        x, y, z, r = way[i]
        s = 0.07 + 0.05 * t
        side = (k % 3 - 1) * 0.35
        ax, _, az, _ = way[max(0, i - 1)]
        bx, _, bz, _ = way[min(count - 1, i + 1)]
        # A pointed shoot, leaning the way the root goes.
        m.cone(s, s * 4.2, 4).tilt(x=58).turn(math.degrees(math.atan2(bx - ax, bz - az))).at(
            x + side * r, y + r * 0.95, z
        ).paint(BUD).use("glow")


# --- The First Rods, under Lanternquay ------------------------------------------------

ONE = "inside-first-rods"


def first(name, variants=1, sits="ground"):
    return model(name, ONE, variants=variants, sits=sits)


crypt = Room(FILE, "first-rods", ONE)
crypt.floor(
    slabs(("bluffRock", "gardenWall", "bluffRockDark", "gardenWallTop"), 78, 0.45, 1.15),
    stub="bluffRockDark",
    under="ruinDark",
    rim="gardenWallTop",
)
crypt.walls(rock("bluffRockDark", "bluffRock", "ruinDark"))


@model("rods-door", "props")
def rods_door(m, v):
    """
    The way down, to +z: a low hump of old quay stone with a round-topped slab
    in it, a slot in the slab as long as a rod, and candle light in the slot.
    """
    m.land([(-1.35, -1.0), (1.35, -1.0), (1.55, 0.85), (-1.55, 0.85)], 0.3, 0, 0.12).paint("rockDark")
    m.box(2.5, 1.35, 1.7).bevel(0.16).at(0, 0.22, -0.05).paint("rock")
    m.box(2.0, 0.42, 1.4).bevel(0.14).at(0, 1.45, -0.1).paint("rockDark")
    for x, y, w in ((-0.95, 0.4, 0.4), (0.98, 0.75, 0.34), (-0.98, 1.05, 0.3), (0.95, 0.28, 0.42)):
        m.box(w, 0.32, 0.08).bevel(0.03).at(x, y, 0.82).paint("rockLight")
    # The slab: paler, a little ajar, with the slot across it from corner to corner.
    m.box(1.3, 1.1, 0.16).at(0, 0.26, 0.84).paint("ivoryShade")
    m.cylinder(0.65, 0.16, 12).tilt(x=90).at(0, 1.36, 0.84).paint("ivoryShade")
    with m.group() as slot:
        m.box(0.1, 1.5, 0.05).at(0, -0.75, 0).paint("sunGold").use("lamp")
        m.box(0.2, 0.2, 0.05).at(0, -0.72, 0.005).paint("sunGold").use("lamp")
    slot.tilt(z=-34).at(0, 0.98, 1.02)
    # A driftwood rod, leaned there by the last who came.
    with m.group() as rod:
        m.cylinder(0.035, 1.9, 5, top=0.015).paint("woodPale")
        m.box(0.09, 0.3, 0.09).at(0, 0.1, 0).paint("plankDark")
    rod.tilt(x=-18, z=8).at(1.12, 0.05, 1.45)
    # Two stubs of candle, and the green of the ground over its top.
    for x, h in ((-1.05, 0.16), (-0.86, 0.1)):
        m.cylinder(0.07, h, 6).at(x, 0.3, 1.0 if h > 0.12 else 1.08).paint("canvas")
        m.lathe([(0.03, 0), (0.045, 0.05), (0, 0.14)], 5).at(x, 0.3 + h, 1.0 if h > 0.12 else 1.08).paint("lantern").use("flame")
    m.light(-0.95, 0.6, 1.15)
    for x, z, r in ((-0.6, -0.5, 0.5), (0.4, -0.35, 0.6), (0.0, -0.75, 0.45)):
        m.ball(r).scale(1, 0.4, 0.9).at(x, 1.68, z).paint("grassDark" if r > 0.5 else "grass")


@first("cave-mat", 2)
def cave_mat(m, v):
    """A mat before the way out in the near wall, and the daylight that comes in there."""
    m.box(1.7, 0.02, 0.5).at(0, 0, 0.42).paint("sparkWhite")
    m.box(1.4, 0.05, 0.75).paint("rope")
    for i in range(3):
        m.box(1.3, 0.055, 0.08).at(0, 0, -0.22 + i * 0.22).paint("thatch")


@first("rod-bier", 2)
def rod_bier(m, v):
    """A stone shelf with first rods laid on it side by side, each with its tag."""
    m.box(2.3, 0.62, 0.78).bevel(0.05).at(0, 0, 0).paint("bluffRockDark")
    m.box(2.45, 0.14, 0.92).bevel(0.03).at(0, 0.6, 0).paint("gardenWallTop")
    woods = ("woodPale", "plankDark", "woodPale", "trunk", "crate")
    for i in range(5 if v == 0 else 4):
        z = -0.32 + i * 0.155
        with m.group() as rod:
            m.cylinder(0.035, 2.1 - (i * 7 % 3) * 0.16, 5, top=0.014).paint(woods[(i + v) % 5])
            m.box(0.08, 0.26, 0.08).at(0, 0.08, 0).paint("bootLeather" if i % 2 else "plankDark")
        rod.tilt(z=-90 if (i + v) % 3 else 90).turn((i * 5 % 4 - 1.5) * 1.6).at(-1.05 if (i + v) % 3 else 1.05, 0.79, z)
        m.box(0.12, 0.02, 0.1).at(-0.5 + (i * 3 % 5) * 0.28, 0.83, z).paint("paintWhite")
    if v == 0:
        # Somebody's cork float, set down with it.
        m.ball(0.09).at(0.72, 0.76, 0.34).paint("paintRed")
    else:
        m.box(0.3, 0.06, 0.22).at(0.6, 0.74, 0.28).paint("canvasBlue")
        m.box(0.24, 0.07, 0.17).at(0.6, 0.75, 0.28).paint("paintWhite")


@first("rod-sheaf", 2)
def rod_sheaf(m, v):
    """As many first rods as stand in one big jar, thin ends up, and a ribbon or two."""
    m.lathe([(0.34, 0), (0.46, 0.2), (0.44, 0.52), (0.32, 0.66), (0.38, 0.74)], 9).paint("kilnBrick" if v == 0 else "bluffRock")
    m.lathe([(0.47, 0.26), (0.465, 0.36)], 9).paint("bootStitch")
    woods = ("woodPale", "plankDark", "trunk", "crate", "woodPale", "post", "thatch")
    for i in range(11):
        a = i / 11 * math.tau
        lean = 6 + (i * 5 % 4) * 4
        tall = 1.9 + (i * 7 % 5) * 0.17
        with m.group() as rod:
            m.cylinder(0.034, tall, 5, top=0.012).paint(woods[i % 7])
            m.box(0.03, 0.05, 0.03).at(0, tall, 0).paint("iron")
        rod.tilt(x=lean * math.sin(a), z=-lean * math.cos(a)).at(0.14 * math.cos(a), 0.3, 0.14 * math.sin(a))
        if i in (2, 6, 9):
            r = math.radians(lean)
            up = 1.35
            m.box(0.07, 0.24, 0.03).at(0.14 * math.cos(a) + up * math.sin(r) * math.cos(a), 0.3 + up * math.cos(r), 0.14 * math.sin(a) + up * math.sin(r) * math.sin(a)).paint(("canvasRed", "canvasBlue", "sunGold")[i % 3])


@first("cave-candles", 3)
def cave_candles(m, v):
    """Candles in their own wax, some down to nothing."""
    sets = (
        ((0, 0, 0.62), (0.24, 0.1, 0.38), (-0.2, 0.16, 0.26), (0.05, -0.24, 0.46)),
        ((0, 0, 0.42), (-0.24, -0.05, 0.6), (0.2, -0.14, 0.24)),
        ((0, 0, 0.34), (0.22, 0.06, 0.52), (0.02, 0.26, 0.2), (-0.24, 0.0, 0.3), (-0.08, -0.24, 0.62)),
    )[v]
    m.lathe([(0.52, 0), (0.44, 0.07), (0.3, 0.1)], 9).paint("canvas")
    for x, z, h in sets:
        m.cylinder(0.09, h, 7, top=0.08).at(x, 0.04, z).paint("bootStitch" if h < 0.4 else "canvas")
        m.box(0.06, h * 0.5, 0.05).at(x + 0.08, h * 0.45, z).paint("paintWhite")
        m.lathe([(0.03, 0), (0.055, 0.06), (0.0, 0.19)], 5).at(x, 0.05 + h, z).paint("lantern").use("flame")
        m.lathe([(0.018, 0.01), (0.03, 0.05), (0.0, 0.11)], 5).at(x, 0.05 + h, z).paint("sparkWhite").use("flame")
    m.light(0, 0.95, 0)


@first("rod-guestbook")
def rod_guestbook(m, v):
    """A book on a stand, open, a pencil on a string: whoever leaves a rod writes why."""
    m.box(0.62, 0.1, 0.5).paint("bluffRockDark")
    m.cylinder(0.09, 0.86, 6).at(0, 0.08, 0).paint("trunk")
    with m.group() as top:
        m.box(0.98, 0.06, 0.66).paint("plankDark")
        for side in (-1, 1):
            m.box(0.42, 0.05, 0.54).at(side * 0.215, 0.06, 0).paint("canvas")
            for i in range(4):
                m.box(0.3, 0.012, 0.03).at(side * 0.215, 0.11, -0.18 + i * 0.11).paint("ruinDark")
    top.tilt(x=24).at(0, 0.92, 0)
    m.box(0.03, 0.34, 0.03).at(0.46, 0.62, 0.22).paint("rope")
    m.box(0.04, 0.2, 0.04).at(0.46, 0.44, 0.22).paint("sunGold")


@first("root-first")
def root_first(m, v):
    """The root in the cave of the first rods: in at the back, round the water, and out to the south."""
    great_root(
        m,
        [
            (2.9, 3.4, -7.3, 0.62),
            (4.0, 2.3, -6.5, 0.66),
            (5.6, 0.7, -5.2, 0.68),
            (7.2, 0.25, -3.6, 0.66),
            (7.65, 0.2, -1.2, 0.64),
            (7.45, 0.15, 1.2, 0.62),
            (6.9, 0.15, 3.4, 0.62),
            (6.1, 0.05, 5.4, 0.6),
            (5.6, -0.1, 6.6, 0.58),
        ],
    )
    # The arm that holds the lamp, curled round where its ring was.
    tube(m, smooth([(7.4, 0.5, -1.7, 0.3), (7.3, 1.5, -1.8, 0.24), (6.8, 2.15, -1.6, 0.18), (6.3, 2.2, -1.4, 0.13), (6.1, 1.95, -1.3, 0.07)]), BARK_TOP, 6)


@first("stern-lamp", sits="free")
def stern_lamp(m, v):
    """The stern lamp of a boat many times too large for anybody here. Its flame is blue."""
    m.box(0.09, 0.3, 0.09).at(0, 0.86, 0).paint("bronzeDark")
    m.lathe([(0.0, 0.9), (0.16, 0.84), (0.44, 0.66), (0.46, 0.6), (0.36, 0.58)], 8).paint("bronze")
    for i in range(4):
        a = math.radians(45 + i * 90)
        m.box(0.06, 0.62, 0.06).at(0.34 * math.cos(a), 0.0, 0.34 * math.sin(a)).paint("bronzeDark")
    m.lathe([(0.38, -0.08), (0.44, 0.0), (0.4, 0.05)], 8).paint("bronze")
    m.lathe([(0.12, 0.04), (0.2, 0.2), (0.12, 0.42), (0.0, 0.62)], 7).paint("marrowBlue").use("flame")
    m.lathe([(0.06, 0.06), (0.1, 0.16), (0.0, 0.36)], 6).paint("moonlight").use("flame")
