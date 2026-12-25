"""
The ground of the Stormcrown Isles (task 5.22): somebody's crown fell into the
sea, still spinning, and five isles are caught between its points.

- Lee Harbour, behind a piece of the crown's own rim: slate, broken by gold
- the Terraces, two isles in broad steps with basins on them: slate and foam
- the Kiln Isle: black sand and glass
- the Eye: a green island, the only one there is

Outlines and heights are in packages/content/src/places/stormcrown.json, and
what stands where in the folder `stormcrown` beside it. A basin is a rim laid
on its step, with its bed painted here; the page draws its water.
`place_storm_things.py` has what stands on the ground.
"""

import math

from kit import model
from near_kit import outline, sea_floor, shapes
from place_frostspire import blotches, flat, foot_shade, fronts, inside, patch
from place_swelter import masonry, smooth, way

SHAPE = shapes("stormcrown")
Y = SHAPE["levels"]
GROUP = "islet-stormcrown-isles"
SLATE = ("stormSlate", "stormSlateDark", "stormSlateTop")


def ground(name, part):
    return model("isle-stormcrown-" + name, GROUP + "-" + part, sits="water")


def shaped(*names):
    found = SHAPE
    for name in names:
        found = found[name]
    return outline(found)


def ways(part):
    return [[tuple(p) for p in line] for line in SHAPE["ways"][part]]


def skirt(m, corners, top, colour="stormSlateDark", foot=-1.2):
    """The lowest step of an isle with the sea's floor round it."""
    edge = m.uneven(corners, 4.2, 0.22)
    m.land(edge, top, foot, 1.3).paint(colour)
    sea_floor(m, edge, shallow="stormShallow", deep="stormSea")
    # Foam that never quite leaves the foot of it.
    for (ax, az), (bx, bz), (nx, nz), long in fronts(corners):
        for i in range(max(1, round(long / 4))):
            if m.between(0, 1) < 0.4:
                continue
            t = (i + 0.5) / max(1, round(long / 4))
            x, z = ax + (bx - ax) * t + nx * 1.5, az + (bz - az) * t + nz * 1.5
            patch(m, x, z, m.between(0.9, 1.7), 0.32, 0.0, "stormFoam", math.degrees(math.atan2(nx, nz)), 7)


def slabs(m, corners, y, count, avoid=(), size=(1.3, 2.7)):
    """Slate splits straight: flat four-sided plates laid about on a step, all more or less one way."""
    xs, zs = [p[0] for p in corners], [p[1] for p in corners]
    made = tries = 0
    while made < count and tries < count * 24:
        tries += 1
        x, z = m.between(min(xs) + 1.5, max(xs) - 1.5), m.between(min(zs) + 1, max(zs) - 1)
        w, d = m.between(*size), m.between(0.7, 1.5)
        lean = math.radians(m.between(-14, 14))
        points = []
        for u, v in ((-w, -d), (w, -d * 0.8), (w * 0.9, d), (-w * 0.94, d * 0.86)):
            points.append((x + u * math.cos(lean) + v * math.sin(lean), z - u * math.sin(lean) + v * math.cos(lean)))
        if not all(inside(corners, *p) for p in points) or any(inside(a, *p) for a in avoid for p in points):
            continue
        flat(m, points, y + 0.012 + (made % 3) * 0.005).paint(("stormSlateTop", "stormSlateDark", "stormSlateLight")[made % 3])
        made += 1


def riser(m, corners, top, foot, only=None):
    """The seen sides of a step: slate in thin courses."""
    masonry(m, corners, top, foot, only, SLATE, course=0.5, long=4.6)


def basin(m, one, level):
    """A ring of set stones with a bed in it, painted deeper towards the middle."""
    corners = outline(one["outline"])
    mid = (one["x"], one["z"])
    shrink = lambda k: [(mid[0] + (x - mid[0]) * k, mid[1] + (z - mid[1]) * k) for x, z in corners]
    great = level > Y["three"] + 0.1
    m.land(shrink(1.03), level + 0.05, level - 0.1).paint("basinShallow")
    m.land(shrink(0.8), level + 0.07, level - 0.1).paint("basinBed")
    m.land(shrink(0.5), level + 0.09, level - 0.1).paint("basinDeep")
    count = len(corners)
    for i in range(count):
        (ax, az), (bx, bz) = corners[i], corners[(i + 1) % count]
        long = math.hypot(bx - ax, bz - az)
        face = math.degrees(math.atan2(bx - ax, bz - az))
        x, z = (ax + bx) / 2, (az + bz) / 2
        out = math.hypot(x - mid[0], z - mid[1])
        x, z = x + (x - mid[0]) / out * 0.2, z + (z - mid[1]) / out * 0.2
        high = m.between(0.34, 0.46) + (0.1 if great else 0)
        m.box(0.56, high, long + 0.12).turn(face).at(x, level - 0.03, z).paint(
            "crownGoldDark" if great and i % 4 == 0 else ("stormSlateLight", "stormSlateTop")[i % 2]
        )


def basins(m, isle, steps):
    for one in SHAPE["basins"]:
        if one["id"][0] == isle and one["step"] in steps:
            basin(m, one, Y[one["step"]])


def holes(isle):
    return [outline(one["outline"]) for one in SHAPE["basins"] if one["id"][0] == isle]


# --- Lee Harbour --------------------------------------------------------------


@ground("harbour", "harbour")
def harbour(m, v):
    quay, town = shaped("quay"), shaped("town")
    skirt(m, quay, Y["quay"])
    skirt(m, town, 0.5)
    m.land(town, Y["town"], 0.2, 0.2).paint("stormSlate")
    south = lambda p, q: abs(p[1] - 148) < 0.1 and abs(q[1] - 148) < 0.1
    riser(m, town, Y["town"] - 0.02, Y["quay"], south)
    riser(m, town, Y["town"] - 0.05, 0.3, lambda p, q: not south(p, q))
    slabs(m, quay, Y["quay"], 26)
    slabs(m, town, Y["town"], 74)
    blotches(m, town, Y["town"], ("stormMoss", "stormSlateDark", "stormMoss"), 22, (0.8, 2.6))
    # The square, laid properly, and the lines that people go along from hook to hook.
    patch(m, 2, 131, 13, 8.4, Y["town"] + 0.012, "stormSlateLight", corners=14, rough=0.06)
    patch(m, 2, 131, 6.4, 4, Y["town"] + 0.026, "stormSlateTop", corners=12, rough=0.05)
    for points in ways("harbour")[:4]:
        way(m, smooth(points), 1.1, Y["quay"] if points[0][1] > 148 and points[-1][1] > 148 else Y["town"], "stormSlateLight", "stormSlateDark")
    for x in range(-40, 38, 7):
        m.cylinder(0.24, 0.5, 6).at(x, Y["quay"], 159.0 if -30 < x < 34 else 157.6).paint("iron")


@ground("harbour-wall", "harbour")
def harbour_wall(m, v):
    """The rim of the crown, lying in the sea: beaten gold, a bead along its edge, and wet copper where it has been rubbed."""
    wall = shaped("wall")
    top = Y["town"]
    m.land(wall, top, -1.4, 0.5).paint("crownGoldDark")
    count = len(wall) // 2
    inner, outer = wall[1 : count + 1], wall[count + 1 :][::-1]
    pairs = list(zip(inner, outer))
    mix = lambda p, q, t: (p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t)
    for i, ((a, b), (c, d)) in enumerate(zip(pairs, pairs[1:])):
        for k in range(2):
            p, q = mix(a, c, k / 2), mix(b, d, k / 2)
            r, s = mix(a, c, (k + 1) / 2), mix(b, d, (k + 1) / 2)
            even = (i * 2 + k) % 2
            flat(m, [mix(p, q, 0.12), mix(r, s, 0.12), mix(r, s, 0.88), mix(p, q, 0.88)], top + 0.015).paint("crownGold" if even else "crownGoldPale")
            # A seam across, and the bead on both edges.
            m.box(0.3, 0.07, math.hypot(q[0] - p[0], q[1] - p[1]) * 0.86).turn(math.degrees(math.atan2(q[0] - p[0], q[1] - p[1]))).at((p[0] + q[0]) / 2, top, (p[1] + q[1]) / 2).paint("wetCopper")
            for near, far, share in ((p, r, 0.0), (q, s, 0.0)):
                x, z = mix(near, far, 0.5)
                m.ball(0.42, 1).scale(1.3, 0.8, 1.3).at(x, top + 0.02, z).paint("crownGoldLight")
    # What is left of a stone it carried once: an empty setting, green with the sea.
    m.lathe([(1.5, 0), (1.7, 0.3), (1.35, 0.46)], 10).at(-34.6, top - 0.1, 177.4).paint("wetCopper")
    m.cylinder(1.2, 0.02, 10).at(-34.6, top + 0.37, 177.4).paint("copperGreen")


# --- The Terraces -------------------------------------------------------------


def stepped(m, isle, names, avoid, moss):
    """The lowest step with its skirt, and each of the others on top of the one before."""
    for i, name in enumerate(names):
        corners, top = shaped(isle, name), Y[name]
        skirt(m, corners, top if i == 0 else min(top - 1, 0.6))
        if i:
            m.land(corners, top, 0.1, 0.12).paint(("stormSlate", "stormSlateDark")[i % 2])
            low = Y[names[i - 1]]
            riser(m, corners, top - 0.02, low - 0.05)
            foot_shade(m, corners, low, "stormSlateDeep", 0.8)
        slabs(m, corners, top, 34, avoid)
        blotches(m, corners, top, moss, 8, (0.7, 2.2), avoid)


@ground("terraces", "terraces")
def terraces(m, v):
    avoid = holes("a")
    stepped(m, "a", ["one", "two"], avoid, ("stormMoss", "stormFoam"))
    basins(m, "a", ("one", "two"))
    way(m, smooth(ways("terraces")[0]), 1, Y["two"], "stormSlateLight", "stormSlateDark")
    way(m, smooth(ways("terraces")[2]), 1, Y["two"], "stormSlateLight", "stormSlateDark")


@ground("terraces-high", "terraces")
def terraces_high(m, v):
    avoid = holes("a")
    three, four = shaped("a", "three"), shaped("a", "four")
    skirt(m, three, 0.6)
    skirt(m, four, 0.6)
    m.land(three, Y["three"], 0.1, 0.12).paint("stormSlate")
    m.land(four, Y["four"], 0.1, 0.12).paint("stormSlateDark")
    riser(m, three, Y["three"] - 0.02, Y["two"] - 0.05)
    riser(m, four, Y["four"] - 0.02, Y["three"] - 0.05)
    foot_shade(m, three, Y["two"], "stormSlateDeep", 0.8)
    foot_shade(m, four, Y["three"], "stormSlateDeep", 0.8)
    for corners, top in ((three, Y["three"]), (four, Y["four"])):
        slabs(m, corners, top, 36, avoid)
        blotches(m, corners, top, ("stormMoss", "stormMossLight"), 12, (0.8, 2.4), avoid)
    basins(m, "a", ("three", "four"))
    way(m, smooth(ways("terraces")[3]), 1, Y["three"], "stormSlateLight", "stormSlateDark")


@ground("high", "high")
def high(m, v):
    avoid = holes("b")
    stepped(m, "b", ["three"], avoid, ("stormMoss", "stormFoam"))
    riser(m, shaped("b", "three"), Y["three"] - 0.05, 0.2)
    basins(m, "b", ("three",))


@ground("high-high", "high")
def high_high(m, v):
    avoid = holes("b")
    four, five = shaped("b", "four"), shaped("b", "five")
    skirt(m, four, 0.6)
    skirt(m, five, 0.6)
    m.land(four, Y["four"], 0.1, 0.12).paint("stormSlateDark")
    m.land(five, Y["five"], 0.1, 0.12).paint("stormSlate")
    riser(m, four, Y["four"] - 0.02, Y["three"] - 0.05)
    riser(m, five, Y["five"] - 0.02, Y["four"] - 0.05)
    foot_shade(m, four, Y["three"], "stormSlateDeep", 0.8)
    foot_shade(m, five, Y["four"], "stormSlateDeep", 0.8)
    for corners, top in ((four, Y["four"]), (five, Y["five"])):
        slabs(m, corners, top, 34, avoid)
        blotches(m, corners, top, ("stormMoss", "stormMossLight"), 12, (0.8, 2.4), avoid)
    basins(m, "b", ("four", "five"))
    way(m, smooth(ways("high")[2]), 1, Y["five"], "stormSlateLight", "stormSlateDark")


# --- The Kiln Isle ------------------------------------------------------------


@ground("kiln", "kiln")
def kiln(m, v):
    top, strand = shaped("kiln", "top"), shaped("kiln", "strand")
    pool = outline(SHAPE["glassPool"]["outline"])
    skirt(m, strand, Y["strand"], "blackSandDark")
    skirt(m, top, 0.7, "blackSandDark")
    m.land(top, Y["kiln"], 0.3, 0.5).paint("blackSand")
    m.land(strand, Y["strand"] + 0.01, 0.6, 0.1).paint("blackSand")
    masonry(m, top, Y["kiln"] - 0.04, Y["strand"] - 0.1, lambda p, q: abs(p[1] + 112) < 0.1 and abs(q[1] + 112) < 0.1, ("blackSandDark", "blackSandLight", "glassDeep"), course=0.5, long=2.6)
    foot_shade(m, top, Y["strand"] + 0.01, "blackSandDark", 0.9)
    blotches(m, top, Y["kiln"], ("blackSandLight", "blackSandDark", "blackSandLight"), 46, (1.2, 4), [pool])
    blotches(m, strand, Y["strand"] + 0.01, ("blackSandLight", "blackSandDark"), 16, (1, 2.8))
    # Sand that has run together: panes of it, round the pool and wherever a tree stands.
    for i, (x, z, across) in enumerate(((-16, -140, 3), (30, -138, 2.8), (6, -163, 2.6), (-28, -122, 2.4), (34, -121, 2.4), (-4, -146, 2), (22, -150, 1.8), (-34, -150, 1.6))):
        patch(m, x, z, across, across * 0.72, Y["kiln"] + 0.03, "glassDeep", i * 31, 8, 0.24)
        patch(m, x + 0.2, z - 0.2, across * 0.55, across * 0.38, Y["kiln"] + 0.05, "glassGreen", i * 31, 7, 0.24)
    mid = (SHAPE["glassPool"]["x"], SHAPE["glassPool"]["z"])
    shrink = lambda k: [(mid[0] + (x - mid[0]) * k, mid[1] + (z - mid[1]) * k) for x, z in pool]
    level = Y["kiln"]
    m.land(shrink(1.16), level + 0.05, level - 0.1).paint("glassDeep")
    m.land(shrink(1.03), level + 0.08, level - 0.1).paint("glassGreen")
    m.land(shrink(0.82), level + 0.1, level - 0.1).paint("basinBed")
    m.land(shrink(0.52), level + 0.12, level - 0.1).paint("basinDeep")
    count = len(pool)
    for i, (x, z) in enumerate(pool):
        nx, nz = pool[(i + 1) % count]
        face = math.degrees(math.atan2(nx - x, nz - z))
        m.box(0.5, m.between(0.3, 0.5), math.hypot(nx - x, nz - z) * 0.96).turn(face).at((x + nx) / 2, level - 0.02, (z + nz) / 2).paint(("glassPale", "glassGreen")[i % 2])
    for points in ways("kiln"):
        low = points[0][1] > -112 and points[-1][1] > -112 and points[0][0] > -30
        way(m, smooth(points), 0.95, Y["strand"] + 0.01 if low else Y["kiln"], "blackSandLight", "blackSandDark")


# --- The Eye ------------------------------------------------------------------


@ground("eye", "eye")
def eye(m, v):
    """The one green place. The grass is long, since nobody has ever thought that it would last."""
    corners = shaped("eye")
    beach = m.uneven([(x * 1.16, -24 + (z + 24) * 1.18) for x, z in corners], 3, 0.25)
    m.land(beach, 0.5, -1, 1.8).paint("sand")
    sea_floor(m, beach, shallow="lagoonSand", deep="poolTurquoise")
    m.land(corners, Y["eye"], 0.2, 1.1).paint("grass")
    blotches(m, corners, Y["eye"], ("grassDark", "bluffGrassSun", "bluffGrass"), 22, (0.8, 2.6))
    way(m, smooth(ways("eye")[0], 1.4), 0.7, Y["eye"], "bluffGrassSun", "grassDark")
    for i in range(34):
        x, z = m.between(-12, 12), m.between(-34, -14)
        if not inside(corners, x * 1.1, -24 + (z + 24) * 1.1):
            continue
        m.box(0.1, m.between(0.12, 0.2), 0.1).at(x, Y["eye"], z).paint(m.pick(("paintWhite", "sunGold", "wallPink")))
    # A row dug for cabbages.
    for i in range(3):
        flat(m, [(-9.4, -19 - i * 1.2), (-5, -18.6 - i * 1.2), (-5, -19.4 - i * 1.2), (-9.4, -19.8 - i * 1.2)], Y["eye"] + 0.05).paint("leafLitterDark")
