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
    m.light(0, 0.8, 0)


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


@first("root-first", sits="free")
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

# --- The Borrowed Light, under Coral Steps ------------------------------------------

TWO = "inside-borrowed-light"
#: The four that lend, and a darker and a paler of each.
HUES = (
    ("coralPink", "coralRed", "blossomLight"),
    ("coralYellow", "coralOrange", "emberWhite"),
    ("reedGlow", "poolMint", "glassWhite"),
    ("wisp", "canvasBlue", "moonlight"),
)


def second(name, variants=1, sits="ground"):
    return model(name, TWO, variants=variants, sits=sits)


hollow = Room(FILE, "borrowed-light", TWO)
hollow.floor(
    slabs(("rockDark", "rock", "fenStoneWet", "rockDark"), 84, 0.5, 1.3),
    stub="rockDark",
    under="iron",
    rim="rockLight",
)
hollow.walls(rock("rockDark", "rock", "iron"))


@model("light-door", "islet-coral-steps")
def light_door(m, v):
    """The way down, in the riser: a round hole behind a slab, a niche for a rod over it, a grey coral to each side."""
    m.box(2.5, 0.2, 1.3).at(0, 0, 0.1).paint("ivoryShade")
    m.box(2.2, 2.2, 0.7).bevel(0.12).at(0, 0.1, -0.12).paint("ivoryDark")
    m.cylinder(0.78, 0.1, 14).tilt(x=90).at(0, 0.98, 0.22).paint("ivoryShade")
    m.cylinder(0.66, 0.1, 14).tilt(x=90).at(0, 0.98, 0.26).paint("belowRock")
    # Its colours are seen from here, as four specks far down.
    for i, (x, y) in enumerate(((-0.24, 0.9), (0.02, 1.2), (0.26, 0.96), (0.04, 0.72))):
        m.box(0.12, 0.12, 0.04).turn(0).at(x, y, 0.37).paint(HUES[i][0]).use("glow")
    # The niche, the length of a rod, and the mark of the stall over it.
    m.box(1.9, 0.26, 0.1).at(0, 1.86, 0.22).paint("ivoryLight")
    m.box(1.7, 0.12, 0.06).at(0, 1.93, 0.26).paint("belowRock")
    m.box(0.3, 0.22, 0.12).at(0, 2.2, 0.1).paint("bronze")
    for side in (-1, 1):
        for i in range(3):
            a = (i - 1) * 24
            m.cylinder(0.075, 0.6 + 0.12 * (i % 2), 5, top=0.05).tilt(z=a * side).at(side * 1.2 + (i - 1) * 0.08, 0.15, 0.38).paint("rockLight" if i % 2 else "rock")


@second("light-mat")
def light_mat(m, v):
    """The mat before the way out, and a white line of day."""
    m.box(1.7, 0.02, 0.5).at(0, 0, 0.42).paint("sparkWhite")
    m.box(1.4, 0.05, 0.75).paint("clothTeal")
    m.box(1.1, 0.055, 0.45).paint("poolMint")


@second("lending-coral", 4)
def lending_coral(m, v):
    """One of the four that lend: each its own shape, so that nobody has to tell them by their colour."""
    main, dark, pale = HUES[v]
    m.rock(0.72, 0.2).scale(1.15, 0.62, 1.05).paint("rockDark")
    if v == 0:
        # Rose: a fan, all one way.
        for i in range(7):
            a = -60 + i * 20
            tall = 1.75 - abs(i - 3) * 0.22
            m.cylinder(0.08, tall, 5, top=0.05).tilt(z=a).at(0, 0.3, 0).paint(dark if i % 2 else main).use("glow")
            r = math.radians(a)
            m.ball(0.15).at(-math.sin(r) * tall, 0.3 + math.cos(r) * tall - 0.12, 0).paint(pale).use("glow")
        for h in (0.75, 1.15):
            ring = [(-math.sin(math.radians(a)) * h, 0.3 + math.cos(math.radians(a)) * h, 0, 0.045) for a in range(-56, 57, 14)]
            tube(m, ring, main, 5).use("glow")
    elif v == 1:
        # Gold: a round brain of it, with its furrows.
        m.ball(0.85, 2).scale(1, 0.95, 1).at(0, 0.1, 0).paint(dark).use("glow")
        for i in range(5):
            a = i / 5 * math.pi
            ring = [(0.88 * math.sin(t) * math.cos(a), 0.92 + 0.84 * math.cos(t), 0.88 * math.sin(t) * math.sin(a), 0.07) for t in (j / 8 * math.pi - math.pi / 2 for j in range(9))]
            tube(m, ring, pale if i % 2 else main, 5).use("glow")
    elif v == 2:
        # Green: pipes, open at the top, tall and short.
        for i, (x, z, tall, r) in enumerate(((0, 0, 1.9, 0.2), (-0.38, 0.16, 1.35, 0.17), (0.36, 0.2, 1.5, 0.18), (0.12, -0.36, 1.1, 0.16), (-0.26, -0.3, 1.6, 0.15), (0.46, -0.18, 0.85, 0.14))):
            m.lathe([(r * 0.7, 0), (r, tall * 0.9), (r * 1.2, tall)], 7).at(x, 0.25, z).paint(main if i % 2 else dark).use("glow")
            m.cylinder(r * 0.75, 0.04, 7).at(x, 0.25 + tall, z).paint(pale).use("glow")
    else:
        # Blue: antlers, forked twice.
        for i in range(5):
            a = i / 5 * math.tau
            x, z = math.cos(a), math.sin(a)
            tube(m, [(0, 0.2, 0, 0.13), (x * 0.4, 0.8, z * 0.4, 0.11), (x * 0.66, 1.3, z * 0.66, 0.08)], dark, 5).use("glow")
            for k in (-0.5, 0.5):
                cx, cz = math.cos(a + k), math.sin(a + k)
                tube(m, [(x * 0.66, 1.25, z * 0.66, 0.08), (x * 0.6 + cx * 0.3, 1.65, z * 0.6 + cz * 0.3, 0.06), (x * 0.6 + cx * 0.36, 1.95, z * 0.6 + cz * 0.36, 0.03)], main if k > 0 else pale, 5).use("glow")
    m.stands(1.3)


@second("coral-tuft", 4)
def coral_tuft(m, v):
    """Low corals round the pool, of two colours each."""
    for i in range(9):
        a = i / 9 * math.tau + v
        r = 0.18 + 0.34 * ((i * 5 + v) % 4) / 3
        x, z = r * math.cos(a), r * math.sin(a)
        main, dark, pale = HUES[(v + (i % 3 == 0)) % 4]
        kind = (i + v) % 3
        if kind == 0:
            m.cylinder(0.05, 0.4 + 0.1 * (i % 3), 5, top=0.035).tilt(x=14 * math.sin(a), z=-14 * math.cos(a)).at(x, 0, z).paint(main).use("glow")
            m.ball(0.075).at(x * 1.35, 0.38 + 0.1 * (i % 3), z * 1.35).paint(pale).use("glow")
        elif kind == 1:
            m.ball(0.17).scale(1, 0.75, 1).at(x, -0.02, z).paint(dark).use("glow")
        else:
            m.lathe([(0.05, 0), (0.09, 0.22), (0.13, 0.27)], 6).at(x, 0, z).paint(main).use("glow")
    m.rock(0.3, 0.2).scale(1.3, 0.4, 1.1).paint("rock")


@second("dull-stones", 2)
def dull_stones(m, v):
    """Grey stones, with a grey coral on them that has lent its colour to somebody and is waiting."""
    for x, z, r in (((0, 0, 0.7), (0.72, 0.3, 0.42), (-0.5, 0.52, 0.34)), ((0, 0, 0.55), (-0.7, 0.1, 0.6), (0.5, -0.4, 0.3)))[v]:
        m.rock(r, 0.24).paint("rockDark" if r > 0.5 else "rock")
    for i in range(4):
        a = i / 4 * math.tau + 0.4
        m.cylinder(0.06, 0.55, 5, top=0.04).tilt(x=24 * math.sin(a), z=-24 * math.cos(a)).at(0.05 * math.cos(a), 1.0 if v == 0 else 0.78, 0.05 * math.sin(a)).paint("rockLight")


@second("root-borrowed", sits="free")
def root_borrowed(m, v):
    """The root under Coral Steps: along the back, low, and out to the north-west. An arm of it holds the bung."""
    great_root(
        m,
        [
            (7.0, 2.9, -6.9, 0.6),
            (5.6, 1.6, -7.4, 0.62),
            (3.2, 0.5, -7.6, 0.62),
            (0.2, 0.3, -7.7, 0.6),
            (-2.8, 0.25, -7.6, 0.6),
            (-5.4, 0.2, -6.9, 0.58),
            (-7.6, 0.1, -5.8, 0.56),
            (-9.0, 0.0, -4.8, 0.54),
        ],
        11,
    )
    tube(
        m,
        smooth([(-8.0, 0.2, -5.2, 0.34), (-9.0, 0.12, -3.2, 0.28), (-9.2, 0.1, -0.6, 0.26), (-9.1, 0.1, 2.0, 0.24), (-8.2, 0.12, 4.0, 0.22), (-7.2, 0.3, 4.9, 0.2), (-6.3, 0.9, 5.0, 0.17), (-5.6, 1.2, 4.4, 0.14), (-5.6, 1.0, 3.6, 0.11), (-6.2, 0.6, 3.3, 0.08)]),
        BARK_TOP,
        6,
    )


@second("boat-bung", sits="free")
def boat_bung(m, v):
    """The bung out of the bottom of the great boat: cork, a bronze ring in it, and a chain that goes nowhere now."""
    with m.group() as bung:
        m.lathe([(0.62, 0), (0.78, 0.75), (0.74, 0.85)], 12).paint("bootLeatherLight")
        m.lathe([(0.7, 0.3), (0.715, 0.4), (0.7, 0.42)], 12).paint("bootLeatherDark")
        for i in range(7):
            a = i * 2.4
            m.box(0.12, 0.02, 0.09).at(0.45 * math.cos(a), 0.85, 0.45 * math.sin(a)).paint("bootLeatherDark")
        m.cylinder(0.24, 0.06, 8).at(0, 0.85, 0).paint("bronzeDark")
        tube(m, [(0.24 * math.cos(t), 1.1 + 0.24 * math.sin(t), 0, 0.045) for t in (j / 10 * math.tau for j in range(11))], "bronze", 5)
    bung.tilt(x=24)
    for i in range(6):
        m.box(0.16, 0.07, 0.1).turn(40 if i % 2 else -40).at(0.3 + i * 0.15, 0.02, 0.95 + (i % 3) * 0.05).paint("bronzeDark" if i % 2 else "bronze")


# --- The Cuttings, under Mistmere Fen ------------------------------------------------

THREE = "inside-the-cuttings"
PEAT = ("wreckTar", "bogWood", "cinderStem", "peat")


def third(name, variants=1, sits="ground"):
    return model(name, THREE, variants=variants, sits=sits)


def cut_turf(m, long, high, deep, seed, foot=0.0):
    """A standing piece of peat with the marks of the spade in it, in three courses, and heather roots over the top."""
    m.box(long, high, deep * 0.8).at(0, foot, 0).paint("wreckTar")
    courses = 3
    each = high / courses
    for j in range(courses):
        count = max(2, round(long / 0.72))
        wide = long / count
        for side in (-1, 1):
            for i in range(count):
                k = (i * 7 + j * 5 + seed * 3 + side) % 5
                x = -long / 2 + (i + 0.5) * wide + (0.12 if j % 2 else -0.06)
                x = max(-long / 2 + wide * 0.42, min(long / 2 - wide * 0.42, x))
                m.box(wide - 0.05, each - 0.04, 0.16).at(x, foot + j * each, side * (deep * 0.4 + 0.02 * (k - 2))).paint(PEAT[(k + j) % 4])
    m.box(long + 0.04, 0.1, deep * 0.94).at(0, foot + high - 0.02, 0).paint("peat")


cuts = Room(FILE, "the-cuttings", THREE)


def trodden(m, room, outline, y, free):
    """Trodden peat, with a plank here and there over the wet of it."""
    slabs(("bogWood", "peat", "cinderStem", "bogWood"), 230, 0.5, 1.25, 0.012)(m, room, outline, y, free)


cuts.floor(trodden, stub="wreckTar", under="wreckTar", rim="peat")


def dug(m, long, high, edge):
    """The side of the dig: courses of peat, each set back a little from the last."""
    m.box(long + THICK * 0.9, high, THICK).at(0, 0, -THICK / 2).paint("wreckTar")
    for j in range(4):
        count = round(long / 1.5)
        each = long / count
        for i in range(count):
            k = (i * 7 + j * 3 + edge.way) % 5
            m.box(each - 0.05, high / 4 - 0.05, 0.22).at(-long / 2 + (i + 0.5) * each, j * high / 4, 0.14 - j * 0.03 + 0.02 * k).paint(PEAT[(k + j) % 4])
    m.box(long + THICK, 0.14, THICK + 0.3).at(0, high, -0.04).paint("fenMoss")


cuts.walls(dug)


@model("cut-door", "islet-mistmere-fen")
def cut_door(m, v):
    """The way down, to +z: a square hole in the side of the moss under a lintel of bog oak, grown over but for a slit."""
    m.box(2.7, 1.7, 1.2).bevel(0.14).at(0, 0, -0.35).paint("bogWood")
    m.box(2.9, 0.22, 1.5).at(0, 1.62, -0.25).paint("fenMoss")
    for x, w in ((-0.9, 0.7), (0.2, 0.9), (1.0, 0.5)):
        m.ball(w * 0.5).scale(1.1, 0.4, 0.9).at(x, 1.76, -0.15).paint("fenMossSun")
    for side in (-1, 1):
        m.box(0.28, 1.5, 0.3).at(side * 0.92, 0, 0.3).paint("fenWood")
    m.box(2.3, 0.3, 0.36).at(0, 1.42, 0.32).paint("fenWood")
    m.box(1.56, 1.42, 0.1).at(0, 0, 0.26).paint("wreckTar")
    # The slit, on a slant, and light a long way down.
    with m.group() as slit:
        m.box(0.13, 1.44, 0.05).at(0, -0.72, 0).paint("sunGold").use("lamp")
    slit.tilt(z=26).at(0, 0.74, 0.34)
    for i in range(7):
        m.cylinder(0.022, 0.42 + 0.1 * (i % 3), 4, top=0.01).tilt(x=170, z=(i - 3) * 5).at(-0.72 + i * 0.24, 1.44, 0.46).paint("fenRootTop" if i % 2 else "fenMoss")
    # A turf spade, left standing.
    with m.group() as spade:
        m.cylinder(0.035, 1.2, 5).at(0, 0.3, 0).paint("woodPale")
        m.box(0.26, 0.36, 0.04).paint("iron")
        m.box(0.24, 0.06, 0.06).at(0, 1.48, 0).paint("woodPale")
    spade.tilt(x=-12).at(1.3, 0, 0.75)


@third("cut-mat")
def cut_mat(m, v):
    """Heather before the way out, and a grey line of day."""
    m.box(1.7, 0.02, 0.5).at(0, 0, 0.42).paint("moonWhite").use("flame")
    m.box(1.4, 0.05, 0.75).paint("fenMoss")
    m.box(1.0, 0.055, 0.4).paint("fenMossSun")


@third("peat-bank", 3)
def peat_bank(m, v):
    """What was left standing between two cuts, along x: chest high, so that one sees over it but not where it leads."""
    cut_turf(m, 5.0, (0.98, 1.06, 0.92)[v], 1.05, v)
    for i in range(3):
        x = -1.7 + i * 1.7 + 0.3 * v
        m.ball(0.3).scale(1.3, 0.35, 0.9).at(x, (0.98, 1.06, 0.92)[v], 0.1 * (i - 1)).paint("peat" if i % 2 else "fenMoss")


@third("foxfire", 3)
def foxfire(m, v):
    """Pale mushrooms that shine by themselves, on a rotten root at the foot of a bank."""
    m.cylinder(0.09, 0.9, 6, top=0.06).tilt(z=90).turn(12 * v).at(0.42, 0.05, 0.03).paint("fenRoot")
    caps = (
        ((0, 0, 0.17, 0.24), (0.26, 0.08, 0.12, 0.16), (-0.28, -0.04, 0.13, 0.2), (0.1, -0.16, 0.08, 0.12)),
        ((-0.14, 0.05, 0.15, 0.2), (0.16, -0.05, 0.19, 0.3), (0.38, 0.1, 0.1, 0.13)),
        ((0, 0.04, 0.2, 0.18), (-0.3, 0.02, 0.1, 0.26), (0.28, -0.06, 0.13, 0.2), (0.44, 0.08, 0.08, 0.12), (-0.12, -0.14, 0.09, 0.14)),
    )[v]
    for x, z, r, h in caps:
        m.cylinder(0.03, h, 5).at(x, 0.02, z).paint("poolFilm")
        m.lathe([(r, 0), (r * 0.8, r * 0.4), (0, r * 0.62)], 7).at(x, h, z).paint("reedGlow").use("glow")
        m.cylinder(r * 0.9, 0.02, 7).at(x, h - 0.02, z).paint("glassWhite").use("glow")
    m.cylinder(0.5, 0.012, 9).paint("poolFilm").use("glow") if v == 1 else None
    m.stands(0)


@third("lamp-hook")
def lamp_hook(m, v):
    """A post of bog oak with an iron hook, at a corner: somebody always meant to leave a lamp here."""
    m.cylinder(0.11, 1.75, 6, top=0.09).paint("fenWood")
    m.rock(0.24, 0.2).paint("peat")
    m.box(0.36, 0.05, 0.05).at(0.16, 1.6, 0).paint("iron")
    m.box(0.05, 0.12, 0.05).at(0.32, 1.5, 0).paint("iron")
    m.stands(0.3)


@third("cutting-lamp", sits="free")
def cutting_lamp(m, v):
    """The lamp one carries, and leaves: horn and tin, its ring at the origin."""
    m.box(0.03, 0.12, 0.03).at(0, -0.12, 0).paint("iron")
    m.lathe([(0.17, -0.2), (0.1, -0.13), (0, -0.1)], 7).paint("brass")
    m.lathe([(0.13, -0.48), (0.14, -0.2)], 7).paint("lantern").use("flame")
    m.lathe([(0.17, -0.54), (0.16, -0.47)], 7).paint("brass")
    for i in range(3):
        a = i / 3 * math.tau
        m.box(0.03, 0.3, 0.03).at(0.145 * math.cos(a), -0.48, 0.145 * math.sin(a)).paint("iron")


@third("rope-knot")
def rope_knot(m, v):
    """A stake driven into the peat with a rope as thick as a leg made fast to it, and pulled as tight as a string."""
    m.cylinder(0.2, 1.1, 7, top=0.17).tilt(x=8).paint("trunk")
    for i in range(3):
        m.lathe([(0.27, 0), (0.33, 0.07), (0.27, 0.15)], 9).at(0, 0.35 + i * 0.15, 0.05).paint("rope" if i % 2 else "bootStitch")
    tube(m, [(0.2, 0.55, 0.1, 0.1), (0.7, 0.5, 0.35, 0.1), (1.3, 0.3, 0.55, 0.1), (1.9, 0.06, 0.62, 0.1)], "rope", 6)
    tube(m, [(-0.2, 0.4, 0.16, 0.09), (-0.36, 0.16, 0.36, 0.09), (-0.22, 0.06, 0.62, 0.08), (0.1, 0.06, 0.66, 0.06)], "bootStitch", 6)
    m.stands(0.5)


@third("great-rope", sits="free")
def great_rope(m, v):
    """The rope of the great boat, wound round the root as often as it would go."""
    for i in range(7):
        z = -1.0 + i * 0.32
        ring = [(0.66 * math.cos(t), 0.42 + 0.62 * math.sin(t), z + 0.05 * math.sin(t * 2), 0.13) for t in (j / 9 * math.tau for j in range(10))]
        tube(m, ring, ("rope", "bootStitch")[i % 2], 6)
    tube(m, [(-0.62, 0.3, 1.0, 0.13), (-0.95, 0.12, 1.3, 0.13), (-1.05, 0.1, 0.7, 0.12), (-0.95, 0.1, 0.1, 0.1)], "rope", 6)
    m.stands(0)


@third("root-cuttings", sits="free")
def root_cuttings(m, v):
    """The root in the heart of the Cuttings: up out of the peat, past the water, and off to the east over one's head."""
    great_root(
        m,
        [
            (13.4, -0.4, -3.2, 0.5),
            (13.45, 0.2, -4.6, 0.54),
            (13.3, 0.42, -6.4, 0.54),
            (13.4, 0.5, -8.0, 0.52),
            (14.0, 1.3, -9.2, 0.5),
            (15.2, 2.2, -10.0, 0.48),
            (16.8, 2.5, -10.4, 0.46),
            (18.3, 2.4, -10.6, 0.44),
        ],
        10,
    )
    # The spade that somebody bent on it.
    with m.group() as spade:
        m.cylinder(0.035, 0.9, 5).at(0, 0.3, 0).paint("woodPale")
        m.box(0.26, 0.2, 0.04).at(0, 0.14, 0).paint("iron")
        m.box(0.24, 0.18, 0.04).tilt(x=70).at(0, 0.02, 0.02).paint("rockDark")
    spade.tilt(z=-20).turn(30).at(12.6, 0, -4.4)


@third("turf-barrow")
def turf_barrow(m, v):
    """A barrow with the last load on it."""
    m.box(1.1, 0.1, 0.7).at(0, 0.42, 0).paint("fenWood")
    for z in (-0.33, 0.33):
        m.box(1.9, 0.08, 0.08).at(-0.3, 0.36, z).paint("woodPale")
        m.box(0.08, 0.36, 0.08).at(-0.42, 0, z).paint("fenWood")
    m.cylinder(0.26, 0.1, 9).tilt(x=90).at(0.72, 0.26, -0.05).paint("iron")
    for i in range(5):
        m.box(0.4, 0.17, 0.24).turn(i * 13).at(-0.3 + (i % 3) * 0.32, 0.52 + (i // 3) * 0.17, -0.12 + (i % 2) * 0.22).paint(PEAT[i % 4])


@third("peat-heap")
def peat_heap(m, v):
    """Peats set up to dry against each other, by somebody who thought it was drier down here."""
    for i in range(10):
        a = i / 10 * math.tau
        m.box(0.24, 0.6, 0.15).tilt(x=20 * math.sin(a), z=-20 * math.cos(a)).turn(0).at(0.5 * math.cos(a), 0, 0.5 * math.sin(a)).paint(PEAT[i % 4])
    for i in range(5):
        a = i / 5 * math.tau
        m.box(0.24, 0.5, 0.15).tilt(x=16 * math.sin(a), z=-16 * math.cos(a)).at(0.24 * math.cos(a), 0.45, 0.24 * math.sin(a)).paint(PEAT[(i + 1) % 4])


# --- The Springs, under Emberjaw Caldera ----------------------------------------------

FOUR = "inside-the-springs"


def fourth(name, variants=1, sits="ground"):
    return model(name, FOUR, variants=variants, sits=sits)


def coil(m, turns, radius, high, thick, colour, light, waist=0.0):
    """A bed spring of iron as thick as an arm: up it goes, round and round."""
    count = turns * 9
    ring = []
    for i in range(count + 1):
        t = i / count
        a = t * turns * math.tau
        r = radius * (1 - waist * math.sin(t * math.pi))
        ring.append((r * math.cos(a), thick + t * (high - thick * 2), r * math.sin(a), thick))
    tube(m, ring, colour, 5)
    # The light along its upper side.
    tube(m, [(x, y + thick * 0.62, z, thick * 0.5) for x, y, z, _ in ring], light, 4)
    for y in (thick * 0.4, high - thick * 1.4):
        tube(m, [(radius * math.cos(k / 10 * math.tau), y + thick, radius * math.sin(k / 10 * math.tau), thick * 1.1) for k in range(11)], colour, 5)


bed = Room(FILE, "the-springs", FOUR)
bed.floor(
    slabs(("rustStone", "rustStoneDark", "rustStoneTop", "rustStone"), 110, 0.5, 1.35),
    stub="rustStoneDark",
    under="rustStoneDark",
    rim="rustStoneTop",
    deep=1.7,
)


def ticking(m, long, high, edge):
    """The side of the mattress from within: striped cloth, quilted, with a button wherever a stitch goes through."""
    wide = long + THICK * 0.9
    m.box(wide, high, THICK).at(0, 0, -THICK / 2).paint("rustStoneDark")
    count = max(3, round(long / 0.86))
    each = long / count
    for i in range(count):
        x = -long / 2 + (i + 0.5) * each
        colour = ("roof", "rustStone", "dustWhite", "rustStone")[(i + edge.way) % 4]
        for j in range(3):
            y = j * high / 3
            # Each piece of the quilting stands out in its middle.
            m.loft(
                [
                    [(x - each / 2, y, 0.02), (x + each / 2, y, 0.02), (x + each / 2, y + high / 3, 0.02), (x - each / 2, y + high / 3, 0.02)],
                    [(x - each * 0.3, y + high * 0.07, 0.24), (x + each * 0.3, y + high * 0.07, 0.24), (x + each * 0.3, y + high * 0.26, 0.24), (x - each * 0.3, y + high * 0.26, 0.24)],
                ]
            ).paint(colour)
    for i in range(0, count + 1, 2):
        for j in (1, 2):
            m.cylinder(0.13, 0.12, 7).tilt(x=90).at(max(-long / 2 + 0.2, min(long / 2 - 0.2, -long / 2 + i * each)), j * high / 3, 0.02).paint("brass")
    m.box(wide, 0.24, THICK + 0.24).at(0, high, -0.06).paint("dustShade")


bed.walls(ticking)


@model("spring-door", "islet-emberjaw-caldera")
def spring_door(m, v):
    """The hem of the mattress, to +z, where it comes out from under him: striped, piped, a seam half undone, one spring out."""
    m.loft([[(x, 0, -0.7), (x, 0, 0.45), (x, 0.5, 0.72), (x, 1.25, 0.72), (x, 1.75, 0.4), (x, 1.75, -0.7)] for x in (-1.75, 1.75)]).paint("dustShade")
    for i in range(6):
        x = -1.46 + i * 0.585
        m.loft([[(x + dx, 0.02, 0.47), (x + dx, 0.5, 0.75), (x + dx, 1.25, 0.75), (x + dx, 1.76, 0.42), (x + dx, 1.7, 0.3), (x + dx, 0.04, 0.3)] for dx in (-0.14, 0.14)]).paint("roof" if i % 2 else "rustStone")
    for y, z in ((0.08, 0.5), (1.74, 0.44)):
        m.cylinder(0.09, 3.6, 7).tilt(z=90).at(1.8, y, z).paint("dustWhite")
    # The slit in the seam, what glows in it, and the stitches that still hold.
    with m.group() as slit:
        m.lathe([(0.0, -0.62), (0.2, -0.3), (0.26, 0), (0.2, 0.3), (0.0, 0.62)], 8).scale(1, 1, 0.3).paint("wreckTar")
        m.lathe([(0.0, -0.4), (0.09, -0.15), (0.11, 0.05), (0.0, 0.42)], 6).scale(1, 1, 0.5).at(0, 0, 0.05).paint("poolTurquoise").use("lamp")
        for k in (-1, 1):
            m.box(0.5, 0.05, 0.05).tilt(z=12 * k).at(0, 0.42 * k - 0.02, 0.1).paint("bootStitch")
    slit.at(-0.1, 0.88, 0.76)
    with m.group() as loose:
        ring = [(0.24 * math.cos(t), 0.05 + 0.044 * k, 0.24 * math.sin(t), 0.05) for k, t in ((k, k / 7 * math.tau) for k in range(19))]
        tube(m, ring, "iron", 4)
    loose.tilt(x=50, z=-20).at(1.1, 0.9, 0.7)
    m.cylinder(0.14, 0.1, 8).tilt(x=90).at(-1.15, 0.9, 0.72).paint("brass")


@fourth("spring-mat")
def spring_mat(m, v):
    """A pillow case before the way out, and the light of day in the seam."""
    m.box(1.7, 0.02, 0.5).at(0, 0, 0.42).paint("sparkWhite").use("flame")
    m.box(1.4, 0.05, 0.75).paint("dustWhite")
    for x in (-0.5, 0, 0.5):
        m.box(0.14, 0.055, 0.75).at(x, 0, 0).paint("canvasRed")


@fourth("spring-tower", 3)
def spring_tower(m, v):
    """One of the great springs of his bed, with a cup of iron over it."""
    high = (4.3, 5.0, 3.7)[v]
    m.cylinder(0.95, 0.12, 12).paint("rustStoneDark")
    coil(m, (4, 5, 4)[v], 0.66, high, 0.11, ("rustStone", "rustStoneDark", "rustStone")[v], "rustStoneTop", 0.16)
    m.cylinder(0.86, 0.16, 12).at(0, high, 0).paint("iron")
    m.cylinder(0.6, 0.14, 10).at(0, high + 0.14, 0).paint("dustShade")


@fourth("spring-coil")
def spring_coil(m, v):
    """A smaller one, which goes up and down with him. Its foot is at the origin."""
    coil(m, 4, 0.46, 1.9, 0.085, "iron", "rockLight", 0.12)
    m.cylinder(0.56, 0.1, 10).at(0, 1.86, 0).paint("rustStoneTop")


@fourth("spring-tuft", 2)
def spring_tuft(m, v):
    """Horsehair and wadding that has come out of the bed, with a small spring in it that nobody missed."""
    for x, z, r in (((0, 0, 0.52), (0.5, 0.2, 0.34), (-0.4, 0.3, 0.38), (0.1, -0.42, 0.32)), ((0, 0, 0.44), (-0.46, -0.1, 0.4), (0.4, -0.22, 0.3)))[v]:
        m.ball(r).scale(1.15, 0.62, 1).at(x, -0.06, z).paint("dustWhite" if r > 0.4 else "dustShade")
    with m.group() as small:
        coil(m, 3, 0.16, 0.6, 0.035, "iron", "rockLight")
    small.tilt(x=20, z=-24).at(0.1, 0.35, 0.1)


@fourth("lost-in-bed", 2)
def lost_in_bed(m, v):
    """What one finds in every bed. A biscuit as wide as a table, with a bite out of it; one sock, folded."""
    if v == 0:
        m.cylinder(0.85, 0.2, 14).paint("crate")
        m.cylinder(0.78, 0.05, 14).at(0, 0.19, 0).paint("woodPale")
        for i in range(7):
            a = i / 7 * math.tau
            m.cylinder(0.06, 0.03, 6).at(0.5 * math.cos(a), 0.235, 0.5 * math.sin(a)).paint("crateDark")
        for i in range(3):
            m.ball(0.2).scale(1, 0.7, 1).at(0.86 - i * 0.05, -0.02, -0.4 + i * 0.36).paint("rustStoneDark")
        for i in range(5):
            m.box(0.1, 0.07, 0.09).turn(i * 31).at(1.1 + 0.1 * (i % 3), 0, -0.5 + i * 0.24).paint("woodPale")
    else:
        m.box(1.5, 0.24, 0.7).bevel(0.09).paint("feltBlue")
        m.box(0.7, 0.22, 0.66).bevel(0.08).at(-0.36, 0.22, 0.02).paint("feltBlue")
        for x in (-0.6, -0.4, -0.2):
            m.box(0.09, 0.235, 0.68).at(x, 0.22, 0.02).paint("dustWhite")
        m.ball(0.22).scale(1, 0.7, 1.2).at(0.68, 0.06, 0).paint("canvasRed")


@fourth("spring-bed", 2, sits="water")
def spring_bed(m, v):
    """The bottom of one of the pools, in terraces of rust that show as the water sinks. Its origin is a metre under the floor of the room."""
    outline = bed.pools["left" if v == 0 else "right"][1]
    cx, cz = sum(x for x, _ in outline) / len(outline), sum(z for _, z in outline) / len(outline)
    at = lambda k, s: (cx + (outline[k][0] - cx) * s, cz + (outline[k][1] - cz) * s)
    count = len(outline)
    m.land([at(k, 1.03) for k in range(count)], -0.72, -0.95).paint("rustStoneDark")
    for outer, inner, top, colour in ((1.02, 0.86, 0.38, "rustStoneTop"), (0.92, 0.66, -0.05, "rustStone"), (0.72, 0.44, -0.42, "kilnBrick")):
        for i in range(count):
            j = (i + 1) % count
            m.land([at(i, outer), at(j, outer), at(j, inner), at(i, inner)], top, -0.8).paint(colour)
    m.stands(0)


@fourth("chain-post", sits="water")
def chain_post(m, v):
    """A post with a pulley at the edge of the pool, and a chain over it that goes down to something heavy."""
    for x in (-0.3, 0.3):
        m.box(0.16, 1.25, 0.2).at(x, 0, 0).paint("iron")
    m.box(0.9, 0.14, 0.34).at(0, 1.2, 0).paint("rockDark")
    m.cylinder(0.26, 0.16, 10).tilt(z=90).at(0.08, 0.92, 0).paint("brass")
    # Up from the hand, over the wheel, and away down into the water.
    links = [(0, 0.2 + i * 0.17, 0.42 - i * 0.03) for i in range(5)] + [(0, 1.0 - i * 0.18, -0.32 - i * 0.26) for i in range(13)]
    for i, (x, y, z) in enumerate(links):
        m.box(0.13 if i % 2 else 0.06, 0.15, 0.06 if i % 2 else 0.13).tilt(x=0 if i < 5 else 52).at(x, y - 0.08, z).paint("rockLight" if i % 2 else "rock")
    m.box(0.34, 0.07, 0.07).at(0, 0.16, 0.44).paint("woodPale")
    m.stands(0.9, 0.5)


@fourth("rudder-iron", sits="free")
def rudder_iron(m, v):
    """The iron that a great rudder hung by: a long pin and two arms, rust and weed on it, and a ring for a chain."""
    m.cylinder(0.17, 2.9, 8).tilt(z=90).at(1.45, 0.3, 0).paint("bronzeDark")
    for x in (-0.85, 0.75):
        m.box(0.36, 0.2, 1.3).at(x, 0.2, -0.45).paint("bronze")
        m.cylinder(0.3, 0.38, 9).tilt(z=90).at(x + 0.19, 0.3, 0).paint("bronze")
        for z in (-0.5, -0.85):
            m.cylinder(0.06, 0.06, 6).at(x, 0.4, z).paint("bronzeDark")
    tube(m, [(1.55 + 0.2 * math.cos(t), 0.34 + 0.2 * math.sin(t), 0, 0.05) for t in (j / 9 * math.tau for j in range(10))], "rockLight", 5)
    # The root has it round the middle.
    tube(m, [(-0.3, -0.2, 0.6, 0.12), (-0.22, 0.3, 0.42, 0.13), (-0.12, 0.62, 0.05, 0.12), (0.0, 0.42, -0.36, 0.11), (0.1, 0.0, -0.6, 0.1)], BARK_TOP, 6)
    m.stands(0)


@fourth("root-springs", sits="free")
def root_springs(m, v):
    """The root under the Caldera: along his left side, through the middle of a spring, and out to the north-west."""
    great_root(
        m,
        [
            (-12.35, 0.1, 4.6, 0.5),
            (-12.15, 0.2, 3.4, 0.54),
            (-12.0, 0.25, 1.8, 0.56),
            (-12.0, 0.25, -0.2, 0.56),
            (-12.05, 0.3, -2.2, 0.54),
            (-12.35, 0.45, -3.8, 0.52),
            (-12.8, 0.7, -4.9, 0.5),
        ],
        10,
    )
    with m.group() as ring:
        turns = [(0.78 * math.cos(t), 0.08 + 0.057 * k, 0.78 * math.sin(t), 0.08) for k, t in ((k, k / 9 * math.tau) for k in range(28))]
        tube(m, turns, "rustStone", 5)
    ring.tilt(x=90).at(-12.0, 0.28, -0.6)
