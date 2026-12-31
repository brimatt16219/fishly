"""
The ground of Longwhile (task 5.141), the island of hours: four quarters with a season in each, the
great dial under the tower, the Long Ice, the Fell and the Knoll. Its outlines come from
`shape_longwhile.py`, and what stands where is in packages/content/src/places/longwhile. The tower
and everything that stands on the island is in `place_longwhile_things.py`.

Whatever wears a season is painted in the `while...` colours, which look like spring here. The page
gives each of them the colour of the season that lies there (`apps/client/src/longwhile`), so that
the quarters can change places without a second model of anything. Nothing of it may cross one of the
two lines through the middle: it is cut there, or keeps off them.
"""

import math

from big_ground import box_has
from kit import grow, model
from near_kit import outline, ring, sea_floor, shapes
from overgrown import Faces, dice
from place_frostspire import flat, inside
from place_old_daylight import floor, rim
from place_quarterholm import wedge
from place_swelter import smooth

SHAPE = shapes("longwhile")
Y = SHAPE["levels"]
SAND, LAWN, ICE, KNOLL, FELL = Y["sand"], Y["lawn"], Y["ice"], Y["knoll"], Y["fell"]
STONES = ("ivoryLight", "ivory", "ivoryCool", "ivoryWarm")
QUARTERS = {"summer": (1, 1), "autumn": (-1, 1), "winter": (-1, -1), "spring": (1, -1)}
PONDS = {key: outline(one) for key, one in SHAPE["ponds"].items()}
LAKE = outline(SHAPE["lake"])
HOLES = [outline(one) for one in SHAPE["holes"]]
MIDDLE = 18.4
GLASS = SHAPE["spots"]["upturned-glass"]
#: The pans of the hourglass and its neck lie deeper than the beach that has come round it.
PANS = [[(x + GLASS[0], z + GLASS[1]) for x, z in outline(shapes("upturnedGlass")[key])] for key in ("west", "east", "neck")]


def ground(name):
    return model("isle-longwhile-" + name, "islet-longwhile-" + name, sits="water")


def pieces(part, kind):
    """The land of a part, cut along the lines between the seasons."""
    out = []
    for one in SHAPE["parts"][part].get(kind, {}).values():
        for sx, sz in QUARTERS.values():
            cut = wedge(outline(one), sx, sz)
            if len(cut) > 2:
                out.append((cut, (sx, sz)))
    return out


def along_edge(m, part, whole, rows, colours, jag=0.3):
    """The outer edge of a piece of land, only where it is an edge of the whole and not of a part."""
    box = SHAPE["boxes"][part]
    faces, count = Faces(), len(whole)
    rings = [grow(whole, out) for out, _ in rows]
    for i in range(count):
        j = (i + 1) % count
        mx, mz = (whole[i][0] + whole[j][0]) / 2, (whole[i][1] + whole[j][1]) / 2
        if not box_has(box, mx, mz):
            continue
        spot = lambda k, n: (rings[k][n][0], rows[k][1] + (dice(n, k) - 0.5) * jag * (0 < k < len(rows) - 1), rings[k][n][1])
        toward = (rings[-1][i][0] - whole[i][0], 0.25, rings[-1][i][1] - whole[i][1])
        for k, colour in enumerate(colours):
            colour = colour if isinstance(colour, str) else colour[int(dice(i, k, 5) * len(colour))]
            faces.add(colour, [spot(k, i), spot(k, j), spot(k + 1, j), spot(k + 1, i)], toward)
    faces.put(m)


def blotches(m, corners, y, colours, count, sizes, avoid=()):
    """Many small patches in loose drifts, not a few large ones: from above they are a mottled ground and no shapes."""
    xs, zs = [p[0] for p in corners], [p[1] for p in corners]
    made = tries = 0
    while made < count and tries < count * 12:
        tries += 1
        x, z = m.between(min(xs), max(xs)), m.between(min(zs), max(zs))
        lean, colour = m.between(0, math.pi), colours[made % len(colours)]
        for _ in range(4):
            size = m.between(*sizes)
            px, pz = x + m.between(-1, 1) * sizes[1] * 2.6, z + m.between(-1, 1) * sizes[1] * 2.6
            s, c = math.sin(lean), math.cos(lean)
            around = []
            for a, b in ring(1, 7, m.between(0, 1)):
                k = m.between(0.75, 1.2)
                a, b = a * size * 1.35 * k, b * size * 0.62 * k
                around.append((px + a * c - b * s, pz + a * s + b * c))
            if all(inside(corners, *p) for p in around) and not any(inside(one, *p) for one in avoid for p in [(px, pz), *around]):
                flat(m, around, y + 0.008 + (made % 5) * 0.003).paint(colour)
        made += 1


def lay(m, part, holes=(), many=40, avoid=()):
    """The beach and the lawn of a part, with the colours of the season strewn over both."""
    lines = [[(-2.4, -108), (2.4, -108), (2.4, 108), (-2.4, 108)], [(-108, -2.4), (108, -2.4), (108, 2.4), (-108, 2.4)]]
    lawns = pieces(part, "lawn")
    for beach, _ in pieces(part, "sand"):
        floor(m, beach, SAND, [hole for hole in holes if all(inside(beach, *p) for p in hole)]).paint("whileSand")
        sea_floor(m, beach, near=2.4, far=6.0, shallow="lagoonSand", deep="seabedDeep")
        blotches(m, beach, SAND, ("whileSandDeep",), many // 2, (0.3, 0.9), avoid=[one for one, _ in lawns])
    for land, _ in lawns:
        within = [hole for hole in holes if all(inside(land, *p) for p in hole)]
        floor(m, land, LAWN, within).paint("whileTurf")
        blotches(m, land, LAWN + 0.004, ("whileTurfDeep", "whileTurfPale", "whileTurfDeep", "whileTurfPale", "whileTurfPale", "whileDrift"), many, (0.35, 1.25), avoid=[*holes, *avoid, *lines])
        grass(m, land, 44, [*holes, *avoid, *lines])
    along_edge(m, part, outline(SHAPE["sand"]), ((0, SAND), (1.2, 0.1), (2.6, -1.2)), ("whileSandDeep", "seabed"))
    along_edge(m, part, outline(SHAPE["lawn"]), ((0, LAWN), (0.28, 0.72), (0.5, SAND - 0.04)), ("whileTurfDeep", "whileBank"), 0.12)


def grass(m, land, count, avoid):
    """Blades and small flowers, in tufts, so that no lawn is a sheet."""
    faces = Faces()
    xs, zs = [p[0] for p in land], [p[1] for p in land]
    for i in range(count):
        x, z = m.between(min(xs), max(xs)), m.between(min(zs), max(zs))
        if not inside(land, x, z) or any(inside(one, x, z) for one in avoid):
            continue
        for k in range(4):
            a = m.between(0, math.tau)
            r = m.between(0.05, 0.4)
            bx, bz, lean = x + r * math.cos(a), z + r * math.sin(a), m.between(-0.16, 0.16)
            high = m.between(0.2, 0.42)
            for way in ((0.5, 0.2, 0.8), (-0.5, 0.2, -0.8)):
                faces.add(("whileTurfDeep", "whileTurfPale")[k % 2], [(bx - 0.07, LAWN, bz + 0.03), (bx + 0.07, LAWN, bz - 0.03), (bx + lean, LAWN + high, bz)], way)
        if i % 3 == 0:
            s = 0.11
            faces.add(("whileBloom", "whileBloomTwo")[i % 2], [(x - s, LAWN + 0.2, z + s), (x + s, LAWN + 0.2, z + s), (x + s, LAWN + 0.26, z - s), (x - s, LAWN + 0.26, z - s)], (0, 1, 0))
    faces.put(m)


# --- Ways ------------------------------------------------------------------------------------------


PATHS = [key for key in SHAPE["ways"] if key not in ("south", "east", "north", "west")]


def trodden(m, part, y=LAWN, wide=1.55):
    """A way of the season's own: trodden earth, sand, leaves or snow, with an edge that frays."""
    box = SHAPE["boxes"][part]
    for key in PATHS:
        line = smooth([tuple(p) for p in SHAPE["ways"][key]], 1.7)
        for i in range(len(line) - 1):
            (ax, az), (bx, bz) = line[i], line[i + 1]
            if not box_has(box, (ax + bx) / 2, (az + bz) / 2) or min(abs(ax + bx), abs(az + bz)) < 4.4:
                continue
            side = lambda n: _side(line, n)
            (nx, nz), (px, pz) = side(i), side(i + 1)
            w0, w1 = wide * (0.88 + 0.26 * dice(i, 3)), wide * (0.88 + 0.26 * dice(i + 1, 3))
            e0, e1 = w0 + 0.22 + 0.34 * dice(i, 4), w1 + 0.22 + 0.34 * dice(i + 1, 4)
            flat(m, [(ax + nx * e0, az + nz * e0), (bx + px * e1, bz + pz * e1), (bx - px * e1, bz - pz * e1), (ax - nx * e0, az - nz * e0)], y + 0.026).paint("whilePathEdge")
            flat(m, [(ax + nx * w0, az + nz * w0), (bx + px * w1, bz + pz * w1), (bx - px * w1, bz - pz * w1), (ax - nx * w0, az - nz * w0)], y + 0.038).paint("whilePath")
            if i % 2 == 0:
                s = (dice(i, 6) - 0.5) * wide
                flat(m, [((ax + bx) / 2 + nx * s + a * 0.34, (az + bz) / 2 + nz * s + b * 0.24) for a, b in ring(1, 6, i)], y + 0.046).paint(("whileSandDeep", "whileDrift")[i % 4 // 2])


def _side(line, n):
    (ax, az), (bx, bz) = line[max(0, n - 1)], line[min(len(line) - 1, n + 1)]
    long = math.hypot(bx - ax, bz - az) or 1
    return (-(bz - az) / long, (bx - ax) / long)


def road(m, part, key, half=1.75):
    """
    One of the four straight roads, which are the lines between the seasons: worn paving in three
    rows, and at each side kerb stones that wear the season they stand in.
    """
    box = SHAPE["boxes"][part]
    (ax, az), (bx, bz) = SHAPE["ways"][key][0], SHAPE["ways"][key][-1]
    long = math.hypot(bx - ax, bz - az)
    ux, uz = (bx - ax) / long, (bz - az) / long
    spot = lambda s, t: (ax + ux * s - uz * t, az + uz * s + ux * t)
    n = round(long / 1.3)
    for i in range(n):
        s0, s1 = long * i / n, long * (i + 1) / n
        if not box_has(box, *spot((s0 + s1) / 2, 0)):
            continue
        flat(m, [spot(s0, -half), spot(s1, -half), spot(s1, half), spot(s0, half)], LAWN + 0.02).paint("ivoryDark")
        x = -half
        shift = 0.24 * (i % 2)
        for k, w in enumerate((1.0 + shift, 1.3 - shift, 1.2)):
            if dice(i, k, round(ax + az)) > 0.05:
                y = LAWN + 0.034 + 0.012 * dice(i, k, 7)
                flat(m, [spot(s0 + 0.05, x + 0.05), spot(s1 - 0.03, x + 0.05), spot(s1 - 0.03, x + w - 0.04), spot(s0 + 0.05, x + w - 0.04)], y).paint(STONES[int(dice(i, k, 2) * 4)])
            x += w
        for side in (-1, 1):
            x_, z_ = spot((s0 + s1) / 2, side * (half + 0.17))
            turn = math.degrees(math.atan2(ux, uz)) + 6 * (dice(i, side, 8) - 0.5)
            m.box(0.32, 0.12 + 0.07 * dice(i, side, 9), 1.16).turn(turn).at(x_, LAWN - 0.02, z_).paint(("ivoryLight", "ivoryDark", "ivoryCool")[(i + side) % 3])
            if dice(i, side, 10) > 0.62:
                x_, z_ = spot((s0 + s1) / 2 + 0.3 * (dice(i, side, 11) - 0.5), side * (half + 0.46))
                m.rock(0.24 + 0.16 * dice(i, side, 12), 0.2, 1).scale(1.3, 0.5, 1).at(x_, LAWN, z_).paint(("whileDrift", "whileTurfDeep", "whileTurfPale")[(i + side) % 3])


def pond(m, season):
    """A pond in its bank: stones, wet turf, and a bed in bands."""
    hole = PONDS[season]
    rim(m, hole, LAWN, 0.2, inward=True).paint("whileBank")
    floor(m, hole, 0.32).paint("whileBed")
    floor(m, grow(hole, -1.0), 0.33).paint("whileBedDeep")
    for i, (x, z) in enumerate(hole):
        if dice(i, 21, len(season)) > 0.3:
            m.rock(m.between(0.26, 0.46), 0.24, 1).scale(1.35, 0.7, 1).turn(i * 43).at(x, LAWN - 0.1, z).paint(("rockLight", "whileBank", "ivoryDark", "whileTurfDeep")[i % 4])
        if i % 4 == 1:
            m.rock(0.34, 0.2, 1).scale(1.2, 0.45, 0.9).at(x * 1.004, LAWN + 0.12, z * 1.004).paint("whileDrift")


# --- The parts --------------------------------------------------------------------------------------


@ground("south")
def south(m, v):
    """The landing, and the straight way up to the tower."""
    lay(m, "south", many=60)
    road(m, "south", "south")
    trodden(m, "south")


@ground("tower")
def tower(m, v):
    """The great dial that Old Punctual stands on, with a mark for every minute, and the four ponds."""
    court = ring(MIDDLE, 48)
    lay(m, "tower", list(PONDS.values()), 40, avoid=[ring(MIDDLE + 1, 24)])
    for season in PONDS:
        pond(m, season)
    for key in ("south", "east", "north", "west"):
        road(m, "tower", key)
    trodden(m, "tower")
    for sx, sz in QUARTERS.values():
        flat(m, wedge(court, sx, sz), LAWN + 0.05).paint("ivoryDark")
    at = lambda r, a: (r * math.sin(a), r * math.cos(a))
    band = lambda r0, r1, a0, a1, y: flat(m, [at(r0, a0), at(r1, a0), at(r1, a1), at(r0, a1)], y)
    # Rings of paving, each stone cut to its ring, darker where people walk.
    for r0, r1, count in ((2.6, 4.6, 14), (4.7, 6.9, 22), (7.0, 9.4, 30), (9.5, 12.0, 38)):
        for i in range(count):
            a0, a1 = (i + 0.04) / count * math.tau, (i + 0.96) / count * math.tau
            band(r0, r1 - 0.08, a0, a1, LAWN + 0.062 + 0.01 * dice(i, count)).paint(STONES[int(dice(i, count, 2) * 4)])
    # The ring of the minutes: night blue enamel between two bands of brass.
    for i in range(60):
        a0, a1 = i / 60 * math.tau, (i + 1) / 60 * math.tau
        band(12.1, 12.35, a0, a1, LAWN + 0.075).paint("brass")
        band(12.35, 15.4, a0, a1, LAWN + 0.07).paint(("nightIceDark", "nightIce")[i % 2])
        band(15.4, 15.65, a0, a1, LAWN + 0.075).paint("brass")
        band(15.72, MIDDLE - 0.1, a0 + 0.006, a1 - 0.006, LAWN + 0.064).paint(STONES[int(dice(i, 31) * 4)])
        a = i / 60 * math.tau
        if i % 5:
            band(14.4, 15.1, a - 0.008, a + 0.008, LAWN + 0.082).paint("crownGoldLight")
        else:
            s = 0.03 if i % 15 else 0.05
            flat(m, [at(12.7, a), at(13.9, a - s), at(15.1, a), at(13.9, a + s)], LAWN + 0.084).paint("oddGold" if i % 15 else "crownGoldLight")
    # Stars in the blue, each by itself.
    for i in range(34):
        a, r = dice(i, 41) * math.tau, 12.7 + 2.3 * dice(i, 42)
        if abs((a / math.tau * 12 + 0.5) % 1 - 0.5) > 0.14:
            x, z = at(r, a)
            flat(m, [(x - 0.09, z), (x, z + 0.09), (x + 0.09, z), (x, z - 0.09)], LAWN + 0.083).paint("ivoryLight")


@ground("summer")
def summer(m, v):
    """The garden of summer, and the dunes that lie against the hourglass."""
    lay(m, "summer", PANS, 54)
    trodden(m, "summer")


@ground("autumn")
def autumn(m, v):
    """The garden of autumn, down to the shore of the scales."""
    lay(m, "autumn", many=54)
    trodden(m, "autumn")


@ground("east")
def east(m, v):
    lay(m, "east", many=54)
    road(m, "east", "east")
    trodden(m, "east")


@ground("west")
def west(m, v):
    lay(m, "west", many=54)
    road(m, "west", "west")
    trodden(m, "west")


@ground("north")
def north(m, v):
    lay(m, "north", many=60)
    road(m, "north", "north")
    trodden(m, "north")


def hill(m, corners, top, seed, courses=3):
    """High ground on the island: banks of rock before one another, and the season on every ledge."""
    count = len(corners)
    cx, cz = sum(p[0] for p in corners) / count, sum(p[1] for p in corners) / count
    for land, _ in [(wedge(corners, sx, sz), 0) for sx, sz in QUARTERS.values()]:
        if len(land) > 2:
            floor(m, land, top).paint("whileTurf")
            blotches(m, land, top + 0.004, ("whileTurfDeep", "whileTurfPale", "whileDrift"), 26, (0.35, 1.2))
    high = top - LAWN
    faces = Faces()
    # Every edge in lengths of about two metres, each with its own ledge.
    edge = []
    for (ax, az), (bx, bz) in zip(corners, corners[1:] + corners[:1]):
        n = max(1, round(math.dist((ax, az), (bx, bz)) / 2.1))
        edge += [(ax + (bx - ax) * k / n, az + (bz - az) * k / n) for k in range(n)]
    n = len(edge)
    out = lambda i, far: (edge[i][0] + (edge[i][0] - cx) / math.dist(edge[i], (cx, cz)) * far, edge[i][1] + (edge[i][1] - cz) / math.dist(edge[i], (cx, cz)) * far)
    for i in range(n):
        j = (i + 1) % n
        toward = (edge[i][0] - cx, 6, edge[i][1] - cz)
        side = (edge[i][0] - cx, 0.4, edge[i][1] - cz)
        far = lambda k, e: (0.0, 0.16, 0.3, 0.75, 0.86, 1.25)[k] + 0.3 * dice(e, k, seed) * (k > 1)
        ledge = LAWN + high * (0.36 + 0.26 * dice(i // 2, seed))
        rows = (top, top - 0.3, ledge, ledge - 0.03, ledge - 0.24, LAWN - 0.05)
        colours = ("whileTurfDeep", ("rockLight", "rock", "whileBank")[int(dice(i, seed, 2) * 3)], "whileDrift" if i % 3 else "whileTurfPale", "whileTurfDeep", ("rock", "rockLight")[i % 2])
        for k, colour in enumerate(colours):
            (a, b), (c, d) = (out(i, far(k, i)), out(j, far(k, j))), (out(i, far(k + 1, i)), out(j, far(k + 1, j)))
            faces.add(colour, [(a[0], rows[k], a[1]), (b[0], rows[k], b[1]), (d[0], rows[k + 1], d[1]), (c[0], rows[k + 1], c[1])], toward if k == 2 else side)
        if i % 3 == 0:
            x, z = out(i, 1.3)
            m.rock(0.5 + 0.5 * dice(i, seed, 6), 0.26, 1).turn(i * 50).at(x, LAWN - 0.05, z).paint(("rockLight", "whileBank", "rock")[i % 9 // 3])
    faces.put(m)


@ground("winter")
def winter(m, v):
    """The Long Ice in its bank, and the Fell."""
    lay(m, "winter", [LAKE], 40, avoid=[outline(SHAPE["fell"])])
    rim(m, LAKE, LAWN, ICE - 0.1, inward=True).paint("whileBank")
    floor(m, LAKE, ICE, HOLES).paint("whileIce")
    # Bays of paler ice from the shore inward, and long cracks that wander.
    for i in range(20):
        a, r = dice(i, 51) * math.tau, 0.35 + 0.5 * dice(i, 52)
        x, z = -66 + 17 * r * math.sin(a), -44 + 13 * r * math.cos(a)
        s = 1.2 + 2.2 * dice(i, 53)
        patch = [(x + p * s * (0.7 + 0.5 * dice(i, k)), z + q * s * 0.6) for k, (p, q) in enumerate(ring(1, 8))]
        if all(inside(grow(LAKE, -0.6), *p) for p in patch) and not any(math.dist((x, z), hole[0]) < s + 2.4 for hole in HOLES):
            flat(m, patch, ICE + 0.006).paint("whileIcePale")
    for i in range(7):
        a = i / 7 * math.tau + 0.4
        x, z, turn = -66 + 14.6 * math.sin(a), -44 + 10.8 * math.cos(a), a + math.pi
        for k in range(6):
            turn += (dice(i, k, 54) - 0.5) * 1.3
            nx, nz = x + 1.5 * math.sin(turn), z + 1.5 * math.cos(turn)
            if not any(math.dist((nx, nz), (hole[0][0], hole[0][1] - 1)) < 1.9 for hole in HOLES):
                w = 0.07 * (1 - k / 7)
                flat(m, [(x - w, z + w), (nx - w, nz + w), (nx + w, nz - w), (x + w, z - w)], ICE + 0.012).paint("ivoryLight")
            x, z = nx, nz
    for hole in HOLES:
        rim(m, hole, ICE, 0.2, inward=True).paint("iceSheet")
        floor(m, hole, 0.3).paint("iceDeep")
        # The saw leaves a rim of crumbs.
        for k in range(7):
            x, z = hole[k]
            m.box(0.3, 0.1 + 0.08 * dice(k, 55), 0.22).turn(k * 47).at(x + (x - hole[0][0]) * 0.1, ICE, z + 0.1).paint(("snow", "iceSheet")[k % 2])
    for i, (x, z) in enumerate(LAKE):
        if dice(i, 56) > 0.35:
            m.rock(0.4 + 0.3 * dice(i, 57), 0.24, 1).scale(1.4, 0.6, 1).turn(i * 31).at(x, LAWN - 0.12, z).paint(("rockLight", "whileDrift", "whileBank")[i % 3])
    hill(m, outline(SHAPE["fell"]), FELL, 61)
    trodden(m, "winter")
    way_up(m, "fell", FELL)


def way_up(m, key, y):
    """Where a way goes on along the top of a hill."""
    corners = outline(SHAPE[key])
    line = smooth([tuple(p) for p in SHAPE["ways"][key][2:]], 1.7)
    for i in range(len(line) - 1):
        (ax, az), (bx, bz) = line[i], line[i + 1]
        if inside(corners, ax, az):
            (nx, nz), (px, pz) = _side(line, i), _side(line, i + 1)
            for w, up, colour in ((1.75, 0.026, "whilePathEdge"), (1.3, 0.038, "whilePath")):
                flat(m, [(ax + nx * w, az + nz * w), (bx + px * w, bz + pz * w), (bx - px * w, bz - pz * w), (ax - nx * w, az - nz * w)], y + up).paint(colour)


@ground("spring")
def spring(m, v):
    """The garden of spring about its bay, and the Knoll."""
    lay(m, "spring", many=50, avoid=[outline(SHAPE["knoll"])])
    hill(m, outline(SHAPE["knoll"]), KNOLL, 62)
    trodden(m, "spring")
    way_up(m, "knoll", KNOLL)
