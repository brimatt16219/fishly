"""
What grows in Mistmere Fen (task 3.2). Reeds stand in the water: their stems
sway, and the tips of the candlereeds breathe with a light of their own.
"""

import math

from kit import model
from mistmere_fen import GROUP


def grown(name, variants=1, sits="water"):
    return model(name, GROUP, variants=variants, sits=sits)


def spike(m, x, z, foot, tx, tz, tall, thick, colour, slot="leaves"):
    """A three-sided blade from one spot up to a point: four triangles."""
    ring = [
        (x + thick * math.cos(k / 3 * math.tau + 0.5), foot, z + thick * math.sin(k / 3 * math.tau + 0.5))
        for k in range(3)
    ]
    return m.loft([ring, [(tx, tall, tz)] * 3]).paint(colour).use(slot)


@grown("candlereed", 4)
def candlereed(m, v):
    """Four or five stems with dark plumes; the last two versions carry one that is lit."""
    count = (4, 5, 4, 5)[v]
    for i in range(count):
        a = math.radians((i + m.between(-0.2, 0.2)) / count * 360)
        r, lean = m.between(0.1, 0.42), m.between(0.02, 0.16)
        x, z = r * math.cos(a), r * math.sin(a)
        lit = v >= 2 and i == 0
        tall = (1.45 if lit else m.between(0.85, 1.45)) * (1.1 if v % 2 else 0.95)
        tx, tz = x + lean * math.cos(a), z + lean * math.sin(a)
        spike(m, x, z, -0.5, tx, tz, tall, 0.06, "reedStem" if i % 2 or lit else "thatchWet")
        px, pz = x + (tx - x) * 0.7, z + (tz - z) * 0.7
        if lit:
            m.loft([
                [(px + 0.075 * c, y, pz + 0.075 * d) for c, d in ((1, 0), (-0.5, 0.87), (-0.5, -0.87))]
                for y in (tall * 0.68, tall + 0.05)
            ]).paint("reedGlow").use("glow")
        else:
            spike(m, px, pz, tall * 0.72, tx, tz, tall + 0.12, 0.09, "fenRoot")


def limb(m, points, colour, sides=5, use=None):
    """A root or a branch through (x, y, z, thickness), flat-sided."""
    rings = []
    for i, (x, y, z, r) in enumerate(points):
        ax, ay, az, _ = points[max(0, i - 1)]
        bx, by, bz, _ = points[min(len(points) - 1, i + 1)]
        dx, dy, dz = bx - ax, by - ay, bz - az
        n = math.sqrt(dx * dx + dy * dy + dz * dz) or 1
        dx, dy, dz = dx / n, dy / n, dz / n
        px, pz = (dz, -dx) if abs(dy) < 0.97 else (1, 0)
        k = math.hypot(px, pz) or 1
        px, pz = px / k, pz / k
        qx, qy, qz = dy * pz, dz * px - dx * pz, -dy * px
        rings.append([
            (x + r * (px * math.cos(a) + qx * math.sin(a)), y + r * qy * math.sin(a), z + r * (pz * math.cos(a) + qz * math.sin(a)))
            for a in ((j / sides) * math.tau for j in range(sides))
        ])
    part = m.loft(rings).paint(colour)
    return part.use(use) if use else part


@grown("elder-roots", sits="ground")
def elder_roots(m, v):
    """
    The Elder: a tree standing on its own roots, nine of them, with room for
    people to walk about between them.
    """
    count = 9
    for i in range(count):
        a = (i + m.between(-0.18, 0.18)) / count * math.tau
        reach = m.between(3.6, 4.3)
        knee, high = reach * m.between(0.66, 0.78), m.between(1.9, 2.5)
        c, s = math.cos(a), math.sin(a)
        limb(m, [
            (c * reach, 0.03, s * reach, 0.2),
            (c * reach * 0.93, 0.6, s * reach * 0.93, 0.27),
            (c * knee, high, s * knee, 0.3),
            (c * 1.2, 3.5, s * 1.2, 0.42),
            (c * 0.35, 4.5, s * 0.35, 0.6),
        ], "fenRoot" if i % 2 else "fenRootTop")
    limb(m, [(0, 3.4, 0, 0.95), (0.05, 4.5, 0, 0.78), (-0.1, 6.0, 0.1, 0.62), (0, 7.4, 0, 0.4)], "fenRoot", 7)
    for i in range(5):
        a = i / 5 * math.tau + 0.4
        limb(m, [(0, 5.4 + i * 0.2, 0, 0.3), (1.6 * math.cos(a), 6.5, 1.6 * math.sin(a), 0.2),
                 (3.1 * math.cos(a), 7.1, 3.1 * math.sin(a), 0.1)], "fenRootTop", 4)
    for a, r in ((0.8, 3.4),):
        m.ball(0.42).scale(1, 0.35, 1).at(r * math.cos(a), 0, r * math.sin(a)).paint("fenMoss")


@grown("elder-crown", sits="air")
def elder_crown(m, v):
    """Its crown, sparse, so that whoever stands under it can be seen: hung a good way over every head."""
    spots = ((0, 8.1, 0, 1.5), (2.3, 7.3, 0.7, 1.25), (0.4, 7.3, 2.6, 1.2), (-2.2, 7.4, 1.3, 1.3), (-1.7, 7.2, -2.0, 1.2),
             (1.1, 7.2, -2.5, 1.25), (3.5, 6.7, -1.4, 0.85), (-3.6, 6.7, -0.5, 0.85), (2.4, 6.6, 3.0, 0.8))
    for i, (x, y, z, r) in enumerate(spots):
        m.ball(r).scale(1, 0.46, 1).roughen(0.12).at(x, y, z).paint("fenMossSun" if i % 3 == 0 else "fenMoss").use("leaves")
    # Old man's beard hanging from the edges.
    for i in range(12):
        a = i / 12 * math.tau
        r = 3.0 + (i % 3) * 0.55
        long = m.between(0.7, 1.5)
        x, z = r * math.cos(a), r * math.sin(a)
        m.loft([[(x - 0.12, 7.0, z), (x + 0.12, 7.0, z), (x, 7.0, z + 0.14)], [(x, 7.0 - long, z)] * 3]).paint(
            "fenMossSun" if i % 2 else "reedStem"
        ).use("leaves")


@grown("great-tree", 2)
def great_tree(m, v):
    """A dark hump of a tree on its knees in the water, for the edges of the picture."""
    for i in range(6):
        a = i / 6 * math.tau + v * 0.5
        r = m.between(1.7, 2.4)
        limb(m, [(r * math.cos(a), -0.5, r * math.sin(a), 0.22), (r * 0.6 * math.cos(a), 1.2, r * 0.6 * math.sin(a), 0.26),
                 (0.2 * math.cos(a), 2.6, 0.2 * math.sin(a), 0.4)], "fenRoot", 4)
    limb(m, [(0, 2.2, 0, 0.6), (0.1, 4.6, 0, 0.42)], "fenRoot", 6)
    spots = ((0, 4.9, 0, 1.9), (1.5, 4.2, 0.8, 1.2), (-1.3, 4.3, 0.9, 1.3), (0.3, 4.1, -1.5, 1.25)) if v == 0 else (
        (0.2, 5.2, 0, 1.6), (-1.5, 4.5, -0.6, 1.3), (1.3, 4.4, -0.9, 1.2), (0.4, 4.3, 1.5, 1.2))
    for i, (x, y, z, r) in enumerate(spots):
        m.ball(r).scale(1, 0.62, 1).roughen(0.14).at(x, y, z).paint("pineDark" if i % 2 == 0 else "fenMoss").use("leaves")


@grown("root-arch", 2)
def root_arch(m, v):
    """A root as thick as a person, out of the water and back into it."""
    points = []
    for i in range(8):
        t = i / 7
        points.append((-3.5 + 7 * t, -1.0 + (5.0 if v == 0 else 4.2) * math.sin(math.pi * t) ** 0.85,
                       0.35 * math.sin(t * 5 + v), 0.42 + 0.22 * abs(t - 0.5) * 2))
    limb(m, points, "fenRootTop", 6)
    limb(m, [(x * 0.92, y - 0.35, z + 0.55 * math.sin(i * 1.3), r * 0.42) for i, (x, y, z, r) in enumerate(points)], "fenRoot", 4)
    for i in (2, 3, 4, 5):
        x, y, z, r = points[i]
        m.ball(0.45).scale(1.2, 0.4, 1).at(x, y + r * 0.6, z).paint("fenMossSun" if i % 2 else "fenMoss")
    for i in range(3):
        x, y, z, r = points[2 + i]
        m.loft([[(x - 0.1, y - 0.2, z), (x + 0.1, y - 0.2, z), (x, y - 0.2, z + 0.12)], [(x, y - 1.3, z)] * 3]).paint("fenMoss").use("leaves")


@grown("root-knee", 3)
def root_knee(m, v):
    for i in range(2 + v % 2):
        x, z = m.between(-0.45, 0.45), m.between(-0.45, 0.45)
        tall = m.between(0.5, 1.2)
        m.lathe([(0.2, -0.6), (0.15, tall * 0.7), (0.0, tall)], 5).at(x, 0, z).paint("fenRoot" if i % 2 else "fenRootTop")


@grown("bleached-tree", 2)
def bleached_tree(m, v):
    """A dead tree, white and bare, two great forks."""
    tall = 4.6 if v == 0 else 3.9
    limb(m, [(0, -0.8, 0, 0.34), (0.15, 1.0, 0.05, 0.26), (0.05, 2.1, 0, 0.22)], "ivoryCool", 5)
    for i, (dx, dz, top) in enumerate(((1.1, 0.3, tall), (-1.0, -0.4, tall - 0.5), (0.2, 0.9, tall - 1.3))):
        limb(m, [(0.05, 1.9, 0, 0.18), (dx * 0.6, 2.9, dz * 0.6, 0.13), (dx, top, dz, 0.04)], "ivoryCool" if i else "ivoryDark", 4)
        limb(m, [(dx * 0.6, 2.9, dz * 0.6, 0.09), (dx * 1.35, 3.4, dz * 1.6 + 0.2, 0.03)], "ivoryCool", 3)


@grown("lily-pads", 3)
def lily_pads(m, v):
    """Flat leaves lying on the water, one flower to a group."""
    count = 5 + v
    for i in range(count):
        a = (i + m.between(-0.2, 0.2)) / count * math.tau
        r = m.between(0.25, 0.75)
        size = m.between(0.16, 0.3)
        x, z = r * math.cos(a), r * math.sin(a)
        gap = m.between(0, math.tau)
        leaf = [(x + size * math.cos(gap + 0.35 + k / 6 * 5.6), z + size * math.sin(gap + 0.35 + k / 6 * 5.6)) for k in range(7)] + [(x, z)]
        m.land(leaf, 0.17, 0.13).paint("fenMossSun" if i % 3 == 0 else "fenMoss")
    spike(m, 0, 0, -0.4, 0, 0, 0.15, 0.05, "reedStem", "solid")
    if v != 1:
        m.lathe([(0.05, 0.16), (0.13, 0.26), (0.0, 0.2)], 6).at(0.1, 0, 0.05).paint("blossomLight")


@grown("sedge", 3, sits="ground")
def sedge(m, v):
    for i in range(5):
        a = (i + m.between(-0.3, 0.3)) / 5 * math.tau
        r, tall = m.between(0.04, 0.16), m.between(0.26, 0.5)
        x, z = r * math.cos(a), r * math.sin(a)
        spike(m, x, z, 0, x * 2.6, z * 2.6, tall, 0.05, "fenMoss" if i % 2 else "reedStem")


@grown("marsh-iris", 2, sits="ground")
def marsh_iris(m, v):
    for i in range(4):
        a = i / 4 * math.tau + v
        x, z = 0.1 * math.cos(a), 0.1 * math.sin(a)
        spike(m, x, z, 0, x * 2.2, z * 2.2, 0.55, 0.05, "reedStem")
    for x, z, tall in ((0.05, 0.02, 0.62), (-0.1, 0.08, 0.5))[: 2 - v % 2]:
        spike(m, x, z, 0, x, z, tall, 0.03, "reedStem")
        m.lathe([(0.0, 0), (0.1, 0.07), (0.05, 0.14), (0.0, 0.2)], 5).at(x, tall - 0.06, z).paint("coralLavender").use("leaves")


@grown("tussock", 3)
def tussock(m, v):
    m.ball(0.62 + v * 0.08).scale(1, 0.42, 1).roughen(0.1).at(0, -0.24, 0).paint("peat")
    m.ball(0.5).scale(1, 0.36, 1).at(0.05, -0.02, 0).paint("fenMoss" if v % 2 else "fenMossSun")
    for i in range(6):
        a = i / 6 * math.tau
        x, z = 0.18 * math.cos(a), 0.18 * math.sin(a)
        spike(m, x, z, 0.2, x * 2.8, z * 2.8, m.between(0.6, 0.95), 0.05, "reedStem")


@grown("reed-mat")
def reed_mat(m, v):
    """A long floating mat of reeds, the hedge along the way in: 7 m along z."""
    m.land(m.uneven([(-1.2, -3.2), (1.1, -3.4), (1.6, 0), (1.2, 3.3), (-1.0, 3.4), (-1.6, 0.4)], 2.4, 0.2), 0.22, -0.4, 0.2).paint("peat")
    m.land(m.uneven([(-0.7, -2.6), (0.7, -2.7), (1.0, 0), (0.7, 2.6), (-0.6, 2.7), (-1.0, 0.3)], 2.6, 0.2), 0.3, 0.1, 0.1).paint("fenMoss")
    for i in range(34):
        z = m.between(-3.1, 3.1)
        x = m.between(-1.15, 1.15) * (1 - abs(z) / 9)
        tall = m.between(1.2, 2.2)
        lean = m.between(-0.15, 0.15)
        spike(m, x, z, 0.1, x + lean, z + lean * 0.6, tall, 0.06, "reedStem" if i % 2 else "thatchWet")
        if i % 2:
            spike(m, x + lean * 0.7, z + lean * 0.4, tall * 0.74, x + lean, z + lean * 0.6, tall + 0.1, 0.09, "fenRoot")
