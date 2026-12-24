"""
The High Moss of Mistmere Fen (task 5.9): a bog that has grown up higher than
the mere round it, cut back by peat cutters into three great steps, with a
black pool on its top. Outlines are in packages/content/src/maps/highMoss.json
and what stands where in highMoss.ts beside it, both as the first camera sees
them, so that x is to the right and z towards it; the game turns all of it.

The cut faces are what one sees of its height: dark peat in layers, the marks
of the spade down them, and a lip of living moss, red and gold and green.
"""

import json
import math
import os

from kit import grow, model
from mistmere_fen import GROUP, inside

_MAP = os.path.join(
    os.path.dirname(os.path.abspath(__file__)),
    "..", "..", "packages", "content", "src", "maps", "highMoss.json",
)
with open(_MAP, encoding="utf-8") as _file:
    SHAPE = json.load(_file)

FOOT, LOW, MIDDLE, TOP = 0.6, 2.1, 4.0, 5.9
WIDE = 2.4
MOSSES = ("fenMoss", "fenMossSun", "maple", "mapleOrange", "meadowGold", "fenMoss")


def moss(name, variants=1, sits="ground"):
    return model(name, GROUP, variants=variants, sits=sits)


def line(name):
    return [tuple(p) for p in SHAPE[name]]


def at_steps(x, z, more=0.0):
    return any(abs(x - s["x"]) < WIDE / 2 + more and s["z"] - 1 < z < s["z"] + s["run"] + 0.5 for s in SHAPE["steps"])


def cut(m, outline, top, foot, dark=True):
    """One step of the bog: its face in layers, each a little proud of the next, and a lip of moss."""
    layers = (("bogWood", 0.0, 0.1), ("cinderStem", 0.3, 0.02), ("peat", 0.55, 0.07), ("bogWood", 0.8, 0.0))
    high = top - foot
    for i, (colour, share, out) in enumerate(layers):
        until = layers[i + 1][1] if i + 1 < len(layers) else 1.0
        m.land(grow(outline, out - 0.12), foot + high * until - (0.02 if until == 1 else 0), foot + high * share - 0.02, 0.02).paint(colour)
    # The living lip, thick, hanging a little over the cut.
    lip = m.uneven(outline, 1.5, 0.1)
    m.loft([
        [(x, top - 0.34, z) for x, z in grow(lip, 0.02)],
        [(x, top - 0.12, z) for x, z in grow(lip, 0.13)],
        [(x, top, z) for x, z in grow(lip, -0.1)],
    ]).paint("fenMoss")


def spade_marks(m, outline, top, foot):
    """Straight cuts down the faces that look at the camera."""
    for (ax, az), (bx, bz) in zip(outline, outline[1:] + outline[:1]):
        long = math.hypot(bx - ax, bz - az)
        turn = -math.degrees(math.atan2(bz - az, bx - ax))
        for i in range(int(long / 1.1)):
            t = (i + 0.5) * 1.1 / long
            x, z = ax + (bx - ax) * t, az + (bz - az) * t
            if z < -6 or at_steps(x, z, -0.1):
                continue
            tall = m.between(0.35, 0.8) * (top - foot)
            m.box(0.05, tall, 0.14).turn(turn).at(x, foot + m.between(0.05, 0.2), z).paint("bogWood" if i % 3 else "blackSandDark")


def cushions(m, outline, top, count, clear=()):
    """Cushions of moss, each its own colour, thickest where nobody walks."""
    xs, zs = [x for x, _ in outline], [z for _, z in outline]
    inner = grow(outline, -0.55)
    done = tries = 0
    while done < count and tries < count * 40:
        tries += 1
        x, z = m.between(min(xs), max(xs)), m.between(min(zs), max(zs))
        if not inside(inner, x, z) or any(inside(c, x, z) for c in clear) or at_steps(x, z, 0.4):
            continue
        r = m.between(0.45, 1.35)
        ring = [(x + r * math.cos(i / 8 * math.tau) * 1.15, z + r * math.sin(i / 8 * math.tau)) for i in range(8)]
        ring = m.uneven(ring, 9, r * 0.2)
        if not all(inside(grow(outline, -0.2), px, pz) and not any(inside(c, px, pz) for c in clear) for px, pz in ring):
            continue
        colour = m.pick(MOSSES)
        m.land(ring, top + 0.05, top - 0.04, 0.1).paint(colour)
        if r > 0.9:
            m.land(grow(ring, -r * 0.42), top + 0.1, top, 0.08).paint(m.pick(("fenMossSun", "meadowGold", "mapleOrange")))
        done += 1


def path(points, wide):
    """The outline of a trodden way through these points."""
    left, right = [], []
    for i, (x, z) in enumerate(points):
        ax, az = points[max(0, i - 1)]
        bx, bz = points[min(len(points) - 1, i + 1)]
        long = math.hypot(bx - ax, bz - az) or 1
        nx, nz = -(bz - az) / long * wide / 2, (bx - ax) / long * wide / 2
        left.append((x + nx, z + nz))
        right.append((x - nx, z - nz))
    return left + right[::-1]


@moss("isle-mistmere-fen-moss", sits="water")
def isle_moss(m, v):
    foot, low, middle, top, eye = (line(n) for n in ("foot", "low", "middle", "top", "eye"))
    # The foot, as every bank of the Fen has: a wet band, and shallows to wade in.
    edge = m.uneven(foot, 2.6, 0.16)
    m.loft([
        [(x, -1.7, z) for x, z in grow(edge, 2.1)],
        [(x, -0.45, z) for x, z in grow(edge, 1.2)],
        [(x, 0.02, z) for x, z in grow(edge, 0.12)],
        [(x, 0.42, z) for x, z in grow(edge, -0.06)],
    ]).paint("fenStoneWet")
    m.loft([[(x, 0.36, z) for x, z in edge], [(x, FOOT - 0.02, z) for x, z in grow(edge, -0.2)]]).paint("fenMoss")
    m.loft([[(x, FOOT - 0.12, z) for x, z in grow(edge, -0.42)], [(x, FOOT, z) for x, z in grow(edge, -0.5)]]).paint("peat")

    cut(m, low, LOW, FOOT - 0.1)
    cut(m, middle, MIDDLE, LOW - 0.1)
    # The top has a hole in it for its pool, so it is laid in a ring of pieces round that.
    cut(m, top, TOP - 0.36, MIDDLE - 0.1)
    from insides import slab
    slab(m, grow(top, -0.04), TOP - 0.02, 0.4, [eye]).paint("fenMoss")
    for outline, y, base in ((low, LOW, FOOT), (middle, MIDDLE, LOW), (top, TOP, MIDDLE)):
        spade_marks(m, outline, y - 0.3, base)
    # The rim of the pool: wet black peat, then a ring of the reddest moss there is.
    wide = grow(eye, 0.5)
    count = len(eye)
    for i in range(count):
        j = (i + 1) % count
        m.loft([[(eye[k][0], TOP - 0.7, eye[k][1]), (eye[k][0], TOP + 0.03, eye[k][1]),
                 (wide[k][0], TOP + 0.05, wide[k][1]), (wide[k][0], TOP - 0.7, wide[k][1])] for k in (i, j)]).paint(
            ("maple", "inkRed", "mapleOrange")[i % 3])



@moss("isle-mistmere-fen-cushions", sits="water")
def isle_cushions(m, v):
    """What grows on it, and where feet and spades have been."""
    foot, low, middle, top, eye = (line(n) for n in ("foot", "low", "middle", "top", "eye"))
    m.box(0.2, 0.3, 0.2).at(-46, -0.2, 0).paint("peat")
    # Peat laid bare on the step that is being cut, and where feet go.
    m.land([(-57, 4.4), (-52, 5.2), (-44, 5.9), (-38, 5.4), (-34.6, 4), (-33, 6.2), (-37, 8.2), (-44, 9.4), (-52, 8.2), (-57.6, 5.6)],
           LOW + 0.012, LOW - 0.1).paint("cinderStem")
    for i in range(16):
        x = -56 + i * 1.35
        z = 5.6 + 0.9 * math.sin(i * 0.5) + m.between(-0.3, 0.3)
        m.box(m.between(0.8, 1.2), 0.03, m.between(0.3, 0.5)).turn(m.between(-8, 8)).at(x, LOW + 0.01, z).paint(m.pick(("bogWood", "peat")))
    trodden = (
        (FOOT, [(-28, 10.2), (-32, 11.2), (-37.5, 12.8)]),
        (MIDDLE, [(-54, 1.4), (-52, 0.9), (-46, 2.2), (-41, 1.6), (-38.6, 0.6)]),
        (TOP, [(-38.5, -3.6), (-39.6, -5.4), (-43, -5.2), (-48, -4.6), (-54, -6), (-55.4, -9.4), (-53, -12.8), (-47, -13.3), (-41, -12)]),
    )
    for y, points in trodden:
        m.land(m.uneven(path(points, 1.5), 1.6, 0.1), y + 0.014, y - 0.08).paint("peat")
    clear = lambda y: [path(points, 1.7) for level, points in trodden if level == y]
    cushions(m, foot, FOOT, 26, [low, *clear(FOOT)])
    cushions(m, low, LOW, 15, [middle, [(-58, 4.2), (-33, 3.8), (-33, 8.4), (-58, 6.6)]])
    cushions(m, middle, MIDDLE, 26, [top, *clear(MIDDLE)])
    cushions(m, top, TOP, 40, [grow(eye, 0.6), *clear(TOP)])


@moss("turf-steps", 2, sits="water")
def turf_steps(m, v):
    """Steps cut in the peat and held by logs, up towards -z from z = run to z = 0."""
    rise, run, count = ((1.5, 2.4, 5), (1.9, 3.0, 6))[v]
    for i in range(count):
        y = rise * (i + 1) / count
        z = run - run * (i + 0.5) / count
        m.box(WIDE, y + 0.5, run / count + 0.02).at(0, -0.5, z).paint("cinderStem" if i % 2 else "peat")
        with m.group() as log:
            m.cylinder(0.09, WIDE + 0.1, 6).tilt(z=90).at((WIDE + 0.1) / 2, 0, 0)
        log.at(0, y - 0.05, z + run / count / 2 - 0.03)
        m.parts[-1].paint("fenRootTop")
    for side in (-1, 1):
        m.land([(side * 1.18, -0.1), (side * 1.18, run + 0.1), (side * 1.62, run + 0.2), (side * 1.62, -0.1)][:: side],
               0.35, -0.5, 0.05).paint("fenMoss")
        for i in range(2):
            m.box(0.13, 0.9, 0.13).tilt(z=side * 3).at(side * 1.3, rise * (0.25 + i * 0.6), run * (0.75 - i * 0.6)).paint("bogWood")
        m.loft([[(side * 1.3 - 0.03, rise * 0.25 + 0.86, run * 0.75), (side * 1.3 + 0.03, rise * 0.25 + 0.86, run * 0.75), (side * 1.3, rise * 0.25 + 0.92, run * 0.75)],
                [(side * 1.3 - 0.03, rise * 0.85 + 0.86, run * 0.15), (side * 1.3 + 0.03, rise * 0.85 + 0.86, run * 0.15), (side * 1.3, rise * 0.85 + 0.92, run * 0.15)]]).paint("rope")


@moss("peat-stack", 2)
def peat_stack(m, v):
    """Turves set up to dry, on edge, with the wind let through: a long rick, and a round one."""
    if v == 0:
        for layer in range(5):
            long = 2.5 - layer * 0.28
            for i in range(int(long / 0.42)):
                for side in (-1, 1):
                    m.box(0.32, 0.2, 0.46).turn(m.between(-6, 6)).at(-long / 2 + (i + 0.5) * 0.42, layer * 0.2, side * (0.34 - layer * 0.06)).paint(
                        m.pick(("bogWood", "cinderStem", "peat")))
        m.box(1.4, 0.1, 0.5).at(0, 1.0, 0).paint("fenMossSun")
        return
    for layer in range(6):
        r = 0.78 - layer * 0.11
        count = max(4, int(r * 12))
        for i in range(count):
            a = (i + layer * 0.5) / count * math.tau
            m.box(0.2, 0.22, 0.4).turn(-math.degrees(a) + 90).at(r * math.cos(a), layer * 0.21, r * math.sin(a)).paint(
                m.pick(("bogWood", "cinderStem", "peat")))
    m.ball(0.3).scale(1, 0.4, 1).at(0, 1.26, 0).paint("fenMoss")


@moss("turf-spade")
def turf_spade(m, v):
    """The spade with a wing to its blade, standing in the cut where she left it, a turf half out."""
    m.box(0.5, 0.26, 0.4).turn(8).at(0.1, 0, 0.3).paint("bogWood")
    m.box(0.46, 0.2, 0.36).turn(-14).at(0.72, 0, 0.45).paint("cinderStem")
    with m.group() as spade:
        m.cylinder(0.045, 1.3, 6).at(0, 0.35, 0).paint("woodPale")
        m.box(0.34, 0.07, 0.07).at(0, 1.62, 0).paint("woodPale")
        m.box(0.24, 0.42, 0.05).paint("iron")
        m.box(0.05, 0.36, 0.2).at(0.12, 0.02, 0.1).paint("iron")
    spade.tilt(x=-14).at(-0.2, 0.02, 0)


@moss("turf-sled")
def turf_sled(m, v):
    """A sledge on wooden runners, half loaded, for ground that would swallow a wheel."""
    for x in (-0.55, 0.55):
        m.loft([[(x - 0.06, y, z), (x + 0.06, y, z), (x + 0.06, y + 0.14, z), (x - 0.06, y + 0.14, z)]
                for y, z in ((0.34, -1.35), (0.02, -0.95), (0.0, 0), (0.0, 1.1))]).paint("fenRootTop")
    for i in range(6):
        m.box(1.25, 0.07, 0.26).at(0, 0.24, -0.85 + i * 0.36).paint("fenDeck" if i % 2 else "fenWood")
    for x in (-0.55, 0.55):
        for z in (-0.8, 0.9):
            m.box(0.08, 0.5, 0.08).at(x, 0.2, z).paint("bogWood")
    for i in range(9):
        m.box(0.36, 0.2, 0.24).turn(m.between(-14, 14)).at(-0.3 + (i % 3) * 0.3, 0.3 + (i // 6) * 0.2, 0.1 + (i // 3 % 2) * 0.42).paint(
            m.pick(("bogWood", "cinderStem", "peat")))
    m.cylinder(0.12, 0.1, 7).at(0, 0.31, -0.6).paint("rope")


@moss("turf-hut")
def turf_hut(m, v):
    """Agnes's hut: walls of turf, a roof that is still growing, one yellow window and a door."""
    wide, deep = 3.4, 2.4
    m.loft([
        [(-wide / 2 - 0.3, 0, -deep / 2 - 0.2), (wide / 2 + 0.3, 0, -deep / 2 - 0.2), (wide / 2 + 0.3, 0, deep / 2), (-wide / 2 - 0.3, 0, deep / 2)],
        [(-wide / 2, 1.5, -deep / 2), (wide / 2, 1.5, -deep / 2), (wide / 2, 1.5, deep / 2 - 0.1), (-wide / 2, 1.5, deep / 2 - 0.1)],
    ]).paint("cinderStem")
    for i in range(3):
        for k in range(8):
            m.box(0.4, 0.05, 0.05).at(-wide / 2 + 0.2 + k * 0.43, 0.3 + i * 0.42, deep / 2 + 0.02 - i * 0.03).paint("bogWood")
    m.loft([[(-wide / 2 - 0.35, 1.36, z), (wide / 2 + 0.35, 1.36, z), (wide / 2 * 0.72, 2.45, z * 0.7), (-wide / 2 * 0.72, 2.45, z * 0.7)] for z in (-deep / 2 - 0.35, deep / 2 + 0.35)]).paint("fenMoss")
    for x, z, r, c in ((-0.9, 0.7, 0.5, "fenMossSun"), (0.5, 0.9, 0.42, "mapleOrange"), (1.2, 0.5, 0.36, "fenMossSun"), (-0.2, 0.2, 0.55, "meadowGold"), (0.8, -0.2, 0.5, "fenMossSun")):
        m.ball(r).scale(1, 0.34, 1).at(x, 1.72 + (0.9 - abs(z)) * 0.55, z * 0.9).paint(c)
    m.box(0.86, 1.36, 0.1).at(-0.75, 0, deep / 2 + 0.06).paint("fenWood")
    m.box(1.02, 0.12, 0.16).at(-0.75, 1.34, deep / 2 + 0.06).paint("fenRootTop")
    m.box(0.08, 0.08, 0.06).at(-0.45, 0.7, deep / 2 + 0.13).paint("iron")
    m.box(0.8, 0.62, 0.1).at(0.75, 0.55, deep / 2 + 0.03).paint("windowLit").use("window")
    m.box(0.06, 0.62, 0.12).at(0.75, 0.55, deep / 2 + 0.05).paint("fenRootTop")
    m.box(0.8, 0.06, 0.12).at(0.75, 0.83, deep / 2 + 0.05).paint("fenRootTop")
    m.light(0.75, 0.9, deep / 2 + 0.3)
    m.cylinder(0.2, 0.7, 7).at(1.0, 2.2, -0.3).paint("fenStone")
    m.cylinder(0.24, 0.1, 7).at(1.0, 2.86, -0.3).paint("fenStoneWet")


@moss("bog-pine", 2)
def bog_pine(m, v):
    """A stump out of the peat, older than anybody: silver on top, black at the foot, its roots in the air."""
    m.lathe([(0.42, -0.1), (0.3, 0.3), (0.26, 0.62), (0.3, 0.66)], 7).paint("fenDeck")
    m.lathe([(0.46, -0.1), (0.36, 0.2)], 7).paint("bogWood")
    for i in range(6 + v):
        a = i / (6 + v) * math.tau + 0.3
        long = m.between(0.8, 1.5)
        lift = m.between(0.0, 0.5)
        m.loft([
            [(0.2 * math.cos(a) - 0.1, 0.0, 0.2 * math.sin(a)), (0.2 * math.cos(a) + 0.1, 0.0, 0.2 * math.sin(a)), (0.2 * math.cos(a), 0.3, 0.2 * math.sin(a))],
            [(long * 0.6 * math.cos(a) - 0.06, lift * 0.5, long * 0.6 * math.sin(a)), (long * 0.6 * math.cos(a) + 0.06, lift * 0.5, long * 0.6 * math.sin(a)), (long * 0.6 * math.cos(a), lift * 0.5 + 0.16, long * 0.6 * math.sin(a))],
            [(long * math.cos(a), lift, long * math.sin(a))] * 3,
        ]).paint("fenDeck" if i % 2 else "fenWood")
    if v:
        m.loft([[(-0.12, 0.6, -0.1), (0.12, 0.6, -0.1), (0, 0.6, 0.12)], [(0.2, 1.5, -0.06), (0.36, 1.5, -0.06), (0.28, 1.5, 0.08)], [(0.7, 2.1, 0)] * 3]).paint("fenDeck")
        m.loft([[(0.2, 1.3, -0.05), (0.3, 1.3, -0.05), (0.25, 1.4, 0.05)], [(-0.3, 1.9, 0.1)] * 3]).paint("fenWood")


@moss("cotton-grass", 3)
def cotton_grass(m, v):
    """White tufts on thin stems: what one sees of the Moss from far off, and by night."""
    count = (7, 9, 6)[v]
    for i in range(count):
        a = i * 2.4 + v
        r = 0.1 + 0.42 * math.sqrt(i / count)
        x, z = r * math.cos(a), r * math.sin(a)
        tall = m.between(0.42, 0.78)
        m.box(0.03, tall, 0.03).tilt(x=m.between(-6, 6), z=m.between(-6, 6)).at(x, 0, z).paint("reedStem").use("leaves")
        m.ball(m.between(0.085, 0.125)).scale(1, 1.15, 1).at(x, tall - 0.05, z).paint("cloudWhite" if i % 3 else "ivoryLight").use("leaves")
    for i in range(5):
        a = i / 5 * math.tau
        m.box(0.03, 0.3, 0.03).tilt(x=24 * math.sin(a), z=-24 * math.cos(a)).at(0.12 * math.cos(a), 0, 0.12 * math.sin(a)).paint("fenMossSun").use("leaves")


@moss("sundew", 3)
def sundew(m, v):
    """Flat red rosettes, each finger with a bright drop at its end."""
    for k in range(3):
        cx, cz = 0.3 * math.cos(k * 2.1 + v), 0.3 * math.sin(k * 2.1 + v)
        m.box(0.1, 0.08, 0.1).at(cx, 0, cz).paint("fenMoss")
        for i in range(5):
            a = i / 5 * math.tau + k
            m.box(0.24, 0.03, 0.07).turn(-math.degrees(a)).at(cx + 0.14 * math.cos(a), 0.06, cz + 0.14 * math.sin(a)).paint("maple" if i % 2 else "inkRed")
            m.box(0.05, 0.05, 0.05).at(cx + 0.28 * math.cos(a), 0.08, cz + 0.28 * math.sin(a)).paint("sparkWhite").use("glow")


@moss("moss-lamp", 2)
def moss_lamp(m, v):
    """One of the eight lamps they carried up, set down on a stone. The second is lit."""
    m.box(0.52, 0.34, 0.52).bevel(0.06).at(0, 0, 0).paint("fenStoneTop")
    m.box(0.36, 0.05, 0.36).at(0, 0.34, 0).paint("bogWood")
    glass = m.box(0.27, 0.36, 0.27).at(0, 0.39, 0)
    if v:
        glass.paint("lantern").use("flame")
        m.box(0.12, 0.2, 0.285).at(0, 0.44, 0).paint("sparkWhite").use("flame")
    else:
        glass.paint("lanternUnlit")
    for x in (-0.14, 0.14):
        for z in (-0.14, 0.14):
            m.box(0.04, 0.38, 0.04).at(x, 0.38, z).paint("bogWood")
    m.pyramid(0.42, 0.18, 0.42).at(0, 0.75, 0).paint("bogWood")
    m.box(0.03, 0.12, 0.03).at(0, 0.9, 0).paint("iron")


@moss("larder-mouth")
def larder_mouth(m, v):
    """A low hole in the face of the peat, its frame of black oak, the moss round it far too bright."""
    m.box(1.5, 1.1, 0.5).at(0, 0, -0.3).paint("blackSandDark")
    for x in (-0.62, 0.62):
        m.box(0.2, 1.05, 0.34).at(x, 0, 0).paint("fenRoot")
    m.box(1.6, 0.2, 0.36).at(0, 1.02, 0).paint("fenRoot")
    for x, y, r in ((-0.8, 0.9, 0.24), (0.82, 0.7, 0.2), (-0.86, 0.3, 0.17), (0.5, 1.22, 0.22), (-0.3, 1.22, 0.18)):
        m.ball(r).at(x, y - r, 0.06).paint("birchLeaf").use("glow")
    m.box(0.7, 0.5, 0.05).at(0.05, 0.1, -0.03).paint("cinderStem")
