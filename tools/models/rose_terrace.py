"""
What Ebb Street and The Lowering share with the rest of Rosewater (task 5.137): a high terrace of
pale stone, beds with a white kerb, and the broad stair that goes up to it from a landing. The white
edge with its balustrade, the blind arches with roses in the wall and the two rails of the stair are
pieces of their own, drawn many times: `places/rosewater/terrace.ts` says where each stands.
"""

import math

from insides import slab
from kit import grow, model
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
    # The white edge at the head of the stair: everywhere else it is part of `rose-parapet`.
    z = max(zs)
    m.box(GAP * 2 + 0.2, 0.22, 0.7).at(ramp["x"], top - 0.16, z + 0.18).paint("porcelain")
    # Paler stone round the brink of the pit.
    (x0, z0), (x1, z1) = pit[0], pit[2]
    for a, b, c, d in ((x0 - 0.8, z0 - 0.8, x1 + 0.8, z0), (x0 - 0.8, z1, x1 + 0.8, z1 + 0.8), (x0 - 0.8, z0, x0, z1), (x1, z0, x1 + 0.8, z1)):
        flat(m, [(a, b), (a, d), (c, d), (c, b)], top + 0.03).paint("porcelain")


def piece(name, variants=1):
    return model(name, "islet-rosewater-terrace", variants=variants, sits="ground")


@piece("rose-parapet", variants=3)
def parapet(m, v):
    """2.4 m of the white edge with three balusters on it, its middle on the brink and +z the way out. The second is the post at an end, the third a short piece of 1.5 m."""
    if v != 1:
        long = 2.47 if v == 0 else 1.5
        m.box(long, 0.22, 0.7).at(0, 0, 0.18).paint("porcelain")
        m.box(long, 0.13, 0.3).at(0, 0.88, 0.2).paint(PALE)
        for x in (-0.6, 0, 0.6) if v == 0 else (-0.05, 0.4):
            m.box(0.15, 0.66, 0.15).at(x, 0.22, 0.2).paint("ivoryLight")
    m.box(0.32, 0.86, 0.32).at((-1.2, 0, -0.6)[v], 0.22, 0.2).paint(PALE)
    if v == 1:
        m.box(0.32, 0.22, 0.32).at(0, 0, 0.2).paint(PALE)
    m.stands()


@piece("rose-niche", variants=4)
def niche(m, v):
    """A blind arch in the wall of a terrace, rose or pink; the last two with a climbing rose before them."""
    arch(m, 0, 0, 0, 1.9, 1.9, 0.08).paint("ivoryLight")
    arch(m, 0, 0, 0.04, 1.5, 1.66, 0.07).paint(("lampRose", "wallPink")[v % 2])
    if v > 1:
        climber(m, -1.1, 0.1, 0.1, 2.2, 0.8, v % 2)
    m.stands()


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
    """Broad steps that open like a fan towards their foot. `rose-stair-rail` goes at both sides."""
    x, zs, ze, half = ramp["x"], ramp["from"], ramp["to"], ramp["width"] / 2
    wide = lambda t: half + 0.16 + 0.75 * (1 - t) ** 2
    for i in range(steps):
        t, u = i / steps, (i + 1) / steps
        y = low + (top - low) * (i + 0.5) / steps
        a, b, w = zs + (ze - zs) * t, zs + (ze - zs) * u, wide(t)
        bow = 0.2 * (1 - t)
        face = [(x - w, a), (x - w * 0.5, a + bow), (x, a + bow * 1.4), (x + w * 0.5, a + bow), (x + w, a), (x + w, b - 0.1), (x - w, b - 0.1)]
        m.land(face, y, 0.3).paint(("porcelain", "ivoryLight")[i % 2])


@piece("rose-stair-rail")
def stair_rail(m, v):
    """The two balustrades of the broad stair, opening towards its foot at z = 0; its head is 4.4 m towards -z and 2.45 m up."""
    half, rise, run = 1.5, 2.45, 4.4
    for s in (-1, 1):
        cuts = [i / 5 for i in range(6)]
        at = lambda t: (s * (half + 0.28 + 0.75 * (1 - t) ** 2), rise * t, -run * t)
        for t, u in zip(cuts, cuts[1:]):
            for h0, h1, w, colour in ((-0.5, 0.16, 0.16, "ivoryLight"), (0.68, 0.84, 0.18, PALE)):
                m.loft([[(px - w, max(-0.15, py + h0), pz), (px + w, max(-0.15, py + h0), pz), (px + w, py + h1, pz), (px - w, py + h1, pz)] for px, py, pz in (at(t), at(u))]).paint(colour)
            for k in (t, (t + u) / 2) if t else (u / 2,):
                px, py, pz = at(k)
                m.box(0.15, 0.66, 0.15).at(px, py + 0.08, pz).paint("ivoryLight")
        for t in (0, 1):
            px, py, pz = at(t)
            m.box(0.46, 1.1, 0.46).at(px, py - 0.02, pz).paint(PALE)
            m.lathe([(0.14, 0), (0.27, 0.24), (0, 0.55)], 5).at(px, py + 1.08, pz).paint("ivoryLight")
    m.stands()
