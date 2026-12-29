"""
What Ebb Street and The Lowering share with the rest of Rosewater (task 5.137): a high terrace of
pale stone with a white edge and a balustrade round it, blind arches with roses in its wall, beds
with a white kerb, and the broad stair that goes up to it from a landing.
"""

import math

from insides import slab
from kit import grow
from place_frostspire import flat, inside
from place_old_daylight import floor, rim as side
from place_rosewater_things import PALE, arch, climber

GAP = 1.75


def _edges(corners):
    return zip(corners, corners[1:] + corners[:1])


def _out(corners, a, b):
    """How an edge lies: its length, its turn about the upright axis, and the way out of the outline."""
    long = math.dist(a, b)
    nx, nz = -(b[1] - a[1]) / long, (b[0] - a[0]) / long
    mx, mz = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2
    if inside(corners, mx + nx * 0.05, mz + nz * 0.05):
        nx, nz = -nx, -nz
    return long, math.degrees(math.atan2(nx, nz)), nx, nz


def terrace(m, corners, pit, top, ramp):
    """The body of it down to the bed of the sea, its floor with the pit left open, and its paving."""
    m.land(m.uneven(grow(corners, 4.2), 7, 0.9), -1.8, -6, 6).paint("seabedDeep")
    side(m, grow(corners, 0.3), 0.34, -0.12, 0.05).paint("ivoryWet")
    side(m, grow(corners, 0.35), -0.12, -2.8, 0.7).paint("ivoryWet")
    slab(m, grow(corners, 0.3), top - 0.3, top - 0.64, [grow(pit, 0.2)]).paint("ivoryDark")
    slab(m, grow(corners, 0.42), 0.62, 0.28, [grow(pit, 0.2)]).paint("ivoryLight")
    slab(m, grow(corners, 0.3), top, 0.32, [pit]).paint("ivoryWarm")
    # A quiet pattern of slabs, as on the quays.
    xs, zs = [p[0] for p in corners], [p[1] for p in corners]
    hole = grow(pit, 0.8)
    z, row = min(zs) + 0.9, 0
    while z < max(zs) - 0.8:
        x = min(xs) + (1.3 if row % 2 else 0.4)
        while x < max(xs) - 0.8:
            ring = [(x - 1.1, z - 0.55), (x - 1.1, z + 0.55), (x + 1.1, z + 0.55), (x + 1.1, z - 0.55)]
            if m.rng.random() < 0.3 and all(inside(corners, *p) and not inside(hole, *p) for p in ring):
                flat(m, ring, top + 0.015).paint(m.pick(("ivoryDark", "ivoryLight", "ivoryLight")))
            x += 2.5
        z += 1.25
        row += 1
    # The white edge, and the balustrade on it, but where the stair comes up.
    for a, b in _edges(corners):
        long, turn, nx, nz = _out(corners, a, b)
        count = max(1, round(long / 2.4))
        for i in range(count):
            t = (i + 0.5) / count
            x, z = a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t
            m.box(long / count + 0.06, 0.22, 0.7).turn(turn).at(x + nx * 0.18, top - 0.16, z + nz * 0.18).paint(("porcelain", "ivoryLight")[i % 2])
        balustrade(m, a, b, top + 0.06, lambda x, z: abs(x - ramp["x"]) < GAP and z > 16, (nx * 0.2, nz * 0.2))
    # Paler stone round the brink of the pit.
    (x0, z0), (x1, z1) = pit[0], pit[2]
    for a, b, c, d in ((x0 - 0.8, z0 - 0.8, x1 + 0.8, z0), (x0 - 0.8, z1, x1 + 0.8, z1 + 0.8), (x0 - 0.8, z0, x0, z1), (x1, z0, x1 + 0.8, z1)):
        flat(m, [(a, b), (a, d), (c, d), (c, b)], top + 0.03).paint("porcelain")


def balustrade(m, a, b, y, skip=lambda x, z: False, off=(0, 0)):
    long = math.dist(a, b)
    count = max(1, round(long / 0.72))
    turn = -math.degrees(math.atan2(b[1] - a[1], b[0] - a[0]))
    at = lambda t: (a[0] + (b[0] - a[0]) * t + off[0], a[1] + (b[1] - a[1]) * t + off[1])
    run = None
    for i in range(count + 1):
        open_ = i == count or skip(*at((i + 0.5) / count))
        if not open_ and run is None:
            run = i
        if open_ and run is not None:
            x, z = at((run + i) / 2 / count)
            m.box(long * (i - run) / count + 0.1, 0.13, 0.3).turn(turn).at(x, y + 0.66, z).paint(PALE)
            for end in (run, i):
                px, pz = at(end / count)
                m.box(0.32, 0.86, 0.32).turn(turn).at(px, y, pz).paint(PALE)
            run = None
        if not open_:
            x, z = at((i + 0.5) / count)
            m.box(0.15, 0.66, 0.15).turn(turn).at(x, y, z).paint("ivoryLight")


def niches(m, corners, high, skip=lambda x, z: False, every=3.2):
    """Blind arches in the wall that one sees, to the south and the east, with a climbing rose before every third."""
    n = 0
    for a, b in _edges(corners):
        long, turn, nx, nz = _out(corners, a, b)
        if nx < -0.3 or nz < -0.3 or long < 2:
            continue
        count = max(1, round(long / every))
        for i in range(count):
            t = (i + 0.5) / count
            x, z = a[0] + (b[0] - a[0]) * t + nx * 0.3, a[1] + (b[1] - a[1]) * t + nz * 0.3
            n += 1
            if skip(x, z):
                continue
            with m.group() as one:
                arch(m, 0, 0, 0, 1.9, high, 0.08).paint("ivoryLight")
                arch(m, 0, 0, 0.04, 1.5, high - 0.24, 0.07).paint(("lampRose", "wallPink")[n % 2])
                if n % 3 == 1:
                    climber(m, -1.1, 0.1, 0.1, high + 0.3, 0.8, n % 2)
            one.turn(turn).at(x, 0.62, z)


def bed(m, corners, y):
    """A lawn with a white kerb."""
    floor(m, corners, y + 0.09).paint("bluffGrass")
    side(m, corners, y + 0.09, y - 0.02).paint("porcelain")


def quay(m, corners, y):
    m.land(grow(corners, 1.0), -2.8, -5.5, 5).paint("seabedDeep")
    floor(m, corners, y).paint("ivoryWarm")
    side(m, corners, y, 0.34).paint("ivoryDark")
    side(m, corners, 0.34, -0.12, 0.05).paint("ivoryWet")
    side(m, grow(corners, 0.05), -0.12, -2.8, 0.7).paint("ivoryWet")
    for a, b in _edges(corners):
        long, turn, nx, nz = _out(corners, a, b)
        count = max(1, round(long / 2.6))
        for i in range(count):
            t = (i + 0.5) / count
            m.box(long / count - 0.06, 0.14, 0.62).turn(turn).at(a[0] + (b[0] - a[0]) * t - nx * 0.28, y - 0.05, a[1] + (b[1] - a[1]) * t - nz * 0.28).paint(("ivoryLight", "porcelain", "ivoryDark")[i % 3])


def broad_stair(m, ramp, low, top, steps=11):
    """Broad steps that open like a fan towards their foot, between two balustrades that open with them."""
    x, zs, ze, half = ramp["x"], ramp["from"], ramp["to"], ramp["width"] / 2
    wide = lambda t: half + 0.16 + 0.75 * (1 - t) ** 2
    for i in range(steps):
        t, u = i / steps, (i + 1) / steps
        y = low + (top - low) * (i + 0.5) / steps
        a, b, w = zs + (ze - zs) * t, zs + (ze - zs) * u, wide(t)
        bow = 0.2 * (1 - t)
        face = [(x - w, a), (x - w * 0.5, a + bow), (x, a + bow * 1.4), (x + w * 0.5, a + bow), (x + w, a), (x + w, b - 0.1), (x - w, b - 0.1)]
        m.land(face, y, 0.3).paint(("porcelain", "ivoryLight")[i % 2])
    for s in (-1, 1):
        cuts = [i / 5 for i in range(6)]
        at = lambda t: (x + s * (wide(t) + 0.12), low + (top - low) * t, zs + (ze - zs) * t)
        for t, u in zip(cuts, cuts[1:]):
            rings = []
            for k in (t, u):
                px, py, pz = at(k)
                rings.append((px, py, pz))
            for h0, h1, w, colour in ((-0.5, 0.16, 0.16, "ivoryLight"), (0.68, 0.84, 0.18, PALE)):
                m.loft([[(px - w, py + h0, pz), (px + w, py + h0, pz), (px + w, py + h1, pz), (px - w, py + h1, pz)] for px, py, pz in rings]).paint(colour)
            for k in (t, (t + u) / 2):
                px, py, pz = at(k)
                m.box(0.15, 0.66, 0.15).at(px, py + 0.08, pz).paint("ivoryLight")
        for t in (0, 1):
            px, py, pz = at(t)
            m.box(0.46, 1.1, 0.46).at(px, py - 0.02, pz).paint(PALE)
            m.lathe([(0.14, 0), (0.27, 0.24), (0, 0.55)], 7).at(px, py + 1.08, pz).paint("ivoryLight")
