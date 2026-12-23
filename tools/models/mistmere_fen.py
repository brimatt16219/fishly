"""
The ground of Mistmere Fen (task 3.2): six banks of peat and old stone round a
drowned village, and the bed of the mere, which draws the village's streets
under the water.

Like Coral Steps', everything only this island has goes in a group of its own,
`islet-mistmere-fen`, which the page loads when a player sails near. The
outlines are game data in packages/content/src/maps/mistmereFen.json, round
the island's own middle, and what stands where is in mistmereFen.ts beside it.

The first camera looks towards (-x, -z), so a thing that faces the player on
arrival is turned 45 degrees.
"""

import json
import math
import os

import bmesh

from kit import grow, model, to_blender

_MAP = os.path.join(
    os.path.dirname(os.path.abspath(__file__)),
    "..", "..", "packages", "content", "src", "maps", "mistmereFen.json",
)
with open(_MAP, encoding="utf-8") as _file:
    SHAPE = json.load(_file)

GROUP = "islet-mistmere-fen"
LOW = 0.6
MOUND = 1.2


def outline_of(name):
    return [tuple(corner) for corner in SHAPE["land"][name]]


def inside(outline, x, z):
    within = False
    for (xi, zi), (xj, zj) in zip(outline, outline[-1:] + outline[:-1]):
        if (zi > z) != (zj > z) and x < (xj - xi) * (z - zi) / (zj - zi) + xi:
            within = not within
    return within


def circle(cx, cz, r, sides=16):
    return [
        (cx + r * math.cos((i + 0.5) / sides * math.tau), cz + r * math.sin((i + 0.5) / sides * math.tau))
        for i in range(sides)
    ]


def plate(m, outline, holes, top, foot):
    """A flat piece of the bed with holes in it, and a side round every edge."""
    bm = bmesh.new()
    edges = []
    for loop in [outline, *holes]:
        upper = [bm.verts.new(to_blender(x, top, z)) for x, z in loop]
        lower = [bm.verts.new(to_blender(x, foot, z)) for x, z in loop]
        for i in range(len(loop)):
            j = (i + 1) % len(loop)
            edges.append(bm.edges.new((upper[i], upper[j])))
            bm.faces.new((upper[i], upper[j], lower[j], lower[i]))
    bmesh.ops.triangle_fill(bm, edges=edges, use_beauty=True)
    return m._add(bm)


def strip(ax, az, bx, bz, wide):
    """The outline of a straight street."""
    length = math.hypot(bx - ax, bz - az)
    nx, nz = -(bz - az) / length * wide / 2, (bx - ax) / length * wide / 2
    return [(ax + nx, az + nz), (bx + nx, bz + nz), (bx - nx, bz - nz), (ax - nx, az - nz)]


def bank(m, name, top, colours):
    """
    A bank of the fen: dry on top, a dark wet band where the water laps, and
    shallows as wide as anybody can wade before the floor falls away.
    """
    peat, wet, moss = colours
    raw = outline_of(name)
    edge = m.uneven(raw, 2.6, 0.16)
    m.loft([
        [(x, -1.7, z) for x, z in grow(edge, 2.1)],
        [(x, -0.45, z) for x, z in grow(edge, 1.2)],
        [(x, 0.02, z) for x, z in grow(edge, 0.12)],
        [(x, min(0.42, top - 0.15), z) for x, z in grow(edge, -0.06)],
    ]).paint(wet)
    m.loft([
        [(x, min(0.42, top - 0.15) - 0.06, z) for x, z in grow(edge, 0.0)],
        [(x, top - 0.02, z) for x, z in grow(edge, -0.2)],
    ]).paint(moss)
    m.loft([
        [(x, top - 0.12, z) for x, z in grow(edge, -0.42)],
        [(x, top, z) for x, z in grow(edge, -0.5)],
    ]).paint(peat)
    return edge


def moss(m, name, top, count, ways=()):
    """Cushions of moss on the peat, thickest along the edges, off the trodden ways."""
    outline = outline_of(name)
    xs, zs = [x for x, _ in outline], [z for _, z in outline]
    inner = grow(outline, -0.9)
    done, tries = 0, 0
    while done < count and tries < count * 30:
        tries += 1
        x, z = m.between(min(xs), max(xs)), m.between(min(zs), max(zs))
        if not inside(inner, x, z) or any(inside(way, x, z) for way in ways):
            continue
        r = m.between(0.7, 1.9)
        blob = [(px, pz) for px, pz in m.uneven(circle(x, z, r, 8), 9, r * 0.24)]
        if not all(inside(grow(outline, -0.45), px, pz) for px, pz in blob):
            continue
        sunny = m.between(0, 1) < 0.4
        m.land(blob, top + 0.035, top - 0.04, 0.12).paint("fenMossSun" if sunny else "fenMoss")
        done += 1


def paving(m, area, top, turn, long, deep, gap, colours, missing=0.12, avoid=()):
    """Old flat stones laid in rows across an area, some of them gone."""
    a = math.radians(turn)
    cx = sum(x for x, _ in area) / len(area)
    cz = sum(z for _, z in area) / len(area)
    reach = max(math.hypot(x - cx, z - cz) for x, z in area)
    for row in range(-int(reach / deep) - 1, int(reach / deep) + 2):
        for column in range(-int(reach / long) - 1, int(reach / long) + 2):
            u = column * long + (long / 2 if row % 2 else 0)
            w = row * deep
            x = cx + u * math.cos(a) + w * math.sin(a)
            z = cz - u * math.sin(a) + w * math.cos(a)
            if not inside(area, x, z) or any(inside(out, x, z) for out in avoid):
                continue
            if m.between(0, 1) < missing:
                continue
            m.box(long - gap, 0.06, deep - gap).turn(turn + m.between(-2, 2)).at(
                x, top - 0.02 + m.between(-0.008, 0.012), z
            ).paint(m.pick(colours))


# Where people walk on Dryfoot Quay: from the pier past the stall to the jetty and the bridge.
QUAY_WAYS = (
    [(36.4, 26.4), (33.2, 28), (29.8, 23.2), (26, 24), (25.6, 20.6), (27.8, 16), (29.8, 17.4), (31.4, 21.6)],
    [(29.6, 17.6), (33.6, 12.2), (39.6, 13), (39, 15.2), (35.2, 14.6), (31.4, 19.4)],
)


@model("isle-mistmere-fen-ground", GROUP, sits="water")
def isle_mistmere_fen_ground(m, v):
    peaty = ("peat", "fenStoneWet", "fenMoss")
    for name in ("quay", "reedbank", "elder", "kiln", "farbank"):
        bank(m, name, LOW, peaty)
    for way in QUAY_WAYS:
        paving(m, way, LOW, 45, 1.45, 0.95, 0.1, ("fenStone", "fenStoneTop", "fenStone"), 0.08)
    moss(m, "quay", LOW, 11, QUAY_WAYS)
    moss(m, "reedbank", LOW, 12)
    moss(m, "elder", LOW, 15)
    moss(m, "kiln", LOW, 11)
    moss(m, "farbank", LOW, 9)

    # The Quiet Mound is the one pale place: stone all over, laid in rings.
    bank(m, "mound", MOUND, ("fenStoneTop", "fenStoneWet", "fenStone"))
    clear = grow(outline_of("mound"), -0.75)
    middle = (2.4, 2.4)
    m.cylinder(0.95, 0.05, 10).at(middle[0], MOUND - 0.01, middle[1]).paint("moonWhite")
    for ring, (r0, r1, count) in enumerate(((1.05, 2.3, 10), (2.4, 3.8, 15), (3.9, 5.4, 20), (5.5, 7.1, 26))):
        for i in range(count):
            a0, a1 = (i + 0.03) / count * math.tau, (i + 0.97) / count * math.tau
            corners = [
                (middle[0] + r * math.cos(a), middle[1] + r * math.sin(a))
                for r, a in ((r0, a0), (r1, a0), (r1, a1), (r0, a1))
            ]
            if not all(inside(clear, x, z) for x, z in corners):
                continue
            # One slab is gone, and the hole is full of clear water.
            if ring == 1 and i == 4:
                m.land(corners, MOUND + 0.012, MOUND - 0.05).paint("fenStoneWet")
                continue
            m.land(corners, MOUND + 0.035 + m.between(-0.01, 0.01), MOUND - 0.05).paint(
                m.pick(("fenStoneTop", "fenStoneTop", "fenStone", "moonWhite") if ring % 2 else
                       ("fenStoneTop", "fenStone", "fenStoneTop"))
            )
    for x, z, r in ((-3.4, 6.4, 0.8), (8.9, 1.6, 0.9), (1.4, 9.2, 0.7), (5.9, -3.6, 0.8), (-4.2, 1.2, 0.7)):
        m.land(m.uneven(circle(x, z, r, 7), 9, 0.14), MOUND + 0.06, MOUND - 0.04, 0.1).paint("fenMoss")


@model("isle-mistmere-fen-bed", GROUP, sits="water")
def isle_mistmere_fen_bed(m, v):
    """
    The drowned village. The water takes its colour from its depth, so what is
    built high here is pale from above: straight streets and house plots on
    dark teal, garden walls, and the two bowls with nothing in them at all.
    """
    bed = SHAPE["bed"]
    green, basin = bed["green"], bed["basin"]
    pool = circle(*green["at"], green["radius"], 20)
    shelf = [tuple(c) for c in bed["shelf"]]
    plate(m, shelf, [pool], -1.6, -4.2).paint("fenStoneWet")
    # The bowl round the tower steps down once before it is only dark.
    plate(m, grow(pool, 0.4), [grow(pool, -2.2)], -2.3, -5).paint("dropRock")
    for street in bed["streets"]:
        outline = strip(*street["from"], *street["to"], street["wide"])
        deep = -street["deep"]
        m.land(outline, deep, -2.2, 0.25).paint("fenStoneTop")
        # A kerb along both sides, just proud of the paving.
        (ax, az), (bx, bz), (cx, cz), (dx, dz) = outline
        for (px, pz), (qx, qz) in (((ax, az), (bx, bz)), ((dx, dz), (cx, cz))):
            m.land(strip(px, pz, qx, qz, 0.35), deep + 0.16, deep - 0.3).paint("moonWhite")
    court = bed["court"]
    m.box(court["wide"], 1.4, court["long"]).turn(court["turn"]).at(
        court["at"][0], -court["deep"] - 1.4, court["at"][1]
    ).paint("fenStoneTop")
    # Where each house stood: its floor, a doorstep, and a yard wall with a gap for the gate.
    for x, z, turn in bed["plots"]:
        with m.group() as plot:
            m.box(5.8, 1.0, 7.6).at(0, -2.0, 0).paint("fenStone")
            m.box(1.6, 0.9, 0.8).at(0, -1.75, 4.1).paint("fenStoneTop")
            for wx, wz, ww, wd in ((-4.4, 1.2, 0.35, 8.6), (4.4, 1.2, 0.35, 8.6), (-3, 5.6, 3.1, 0.35), (3, 5.6, 3.1, 0.35)):
                m.box(ww, 1.1, wd).at(wx, -1.75, wz).paint("fenStoneTop")
            for wx in (-1.3, 1.3):
                m.box(0.5, 1.35, 0.5).at(wx, -1.75, 5.6).paint("moonWhite")
        plot.at(x, 0, z).turn(turn)
    # Tops of garden walls along both edges of the way in.
    lane = [tuple(c) for c in SHAPE["lane"]]
    for i, ((ax, az), (bx, bz)) in enumerate(zip(lane, lane[1:] + lane[:1])):
        length = math.hypot(bx - ax, bz - az)
        if length < 6 or 9 < i < 11:
            continue
        for k in range(int(length / 3.4)):
            if m.between(0, 1) < 0.35:
                continue
            t = (k + 0.5) * 3.4 / length
            m.box(m.between(1.8, 3), 1.6, 0.45).turn(
                -math.degrees(math.atan2(bz - az, bx - ax)) + m.between(-5, 5)
            ).at(ax + (bx - ax) * t, -2.5, az + (bz - az) * t).paint("fenStoneTop")
