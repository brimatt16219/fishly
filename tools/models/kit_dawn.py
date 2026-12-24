"""
The kit of plants, second climate (task 5.65.1): the world before ours. Rust
and olive, everything a fern or a scale or a spiral, stiff and upright, with
no flower and no broad leaf anywhere. Dyed `stone` a plant is grey from top to
bottom: the wood of ferns outside the light, which can be green for a night.

Eight plants, each in three sizes: version 0 small, 1 middling, 2 great.
"""

import math

from kit import model
from kit_growth import blade, frond, limb, polar

GROUP = "kit-dawn"
LEAVES = ("dawnFrond", "dawnRust", "dawnFrondDark")


def plant(name, sits="ground", variants=3):
    return model("dawn-" + name, GROUP, variants=variants, sits=sits)


def scales(m, y0, y1, r0, r1, colour, rings, x=0.0):
    """The shoulders that fallen leaves have left round a trunk, each ring standing out a little at its top."""
    for i in range(rings):
        t0, t1 = i / rings, (i + 1) / rings
        a, b = r0 + (r1 - r0) * t0, r0 + (r1 - r0) * t1
        m.lathe([(a * 0.92, y0 + (y1 - y0) * t0), (b * 1.16, y0 + (y1 - y0) * t1)], 6).at(x, 0, 0).turn(i * 30).paint(colour[i % len(colour)])


@plant("treefern")
def treefern(m, v):
    """A fern on a trunk, up to three times a player's height."""
    tall, length, count, rings = ((1.5, 1.3, 6, 2), (3.0, 2.3, 8, 3), (5.2, 3.4, 9, 3))[v]
    scales(m, 0, tall, 0.16 + 0.1 * v, 0.1 + 0.06 * v, ("dawnTrunk", "dawnTrunkTop"), rings)
    for i in range(count):
        a = (i + m.between(-0.15, 0.15)) / count
        frond(m, a, length * m.between(0.9, 1.08), length * 0.2, LEAVES[(i * 2) % 3 if i % 4 else 0], length * 0.34, length * 0.52, base=(0, tall - 0.08, 0), segments=4 if v else 3, saw=0.55, teeth=(0, 3, 4)[v])
    # What is still rolled up, in the middle.
    for i in range(v > 0):
        x, _, z = polar(0.12, i / 2 + 0.1)
        curl(m, x, tall - 0.1, z, length * 0.32, 0.055 + 0.03 * v, i / 2 + 0.1, steps=6)
    m.stands(*((0.3,), (0.5,), (0.72,))[v])


def curl(m, x, y, z, high, thick, a, colour="dawnFrond", tip="dawnRust", turns=1.25, steps=8, sides=4):
    """A frond still rolled up: a stem that ends in a snail."""
    c, s = math.cos(a * math.tau), math.sin(a * math.tau)
    points = [(x, y, z, thick)]
    r = high * 0.24
    centre = (r * 1.0, high * 0.78)
    for i in range(steps + 1):
        t = i / steps
        angle = math.pi - t * turns * math.tau
        k = r * (1 - 0.8 * t)
        out, up = centre[0] + k * math.cos(angle), centre[1] + k * math.sin(angle)
        points.append((x + c * out, y + up, z + s * out, thick * (1.05 - 0.35 * t)))
    limb(m, points[:5], colour, sides, "leaves")
    limb(m, points[4:], tip, sides, "leaves")


@plant("curl")
def curls(m, v):
    """Fronds still rolled up, standing by themselves: snails on stalks, the greatest higher than a door."""
    high, thick = ((0.9, 0.07), (2.0, 0.13), (3.9, 0.24))[v]
    for i, (a, k, out) in enumerate(((0.06, 1.0, 0.0), (0.42, 0.72, 0.16), (0.75, 0.5, 0.2))):
        x, _, z = polar(high * out, a)
        curl(m, x, -0.05, z, high * k, thick * (0.6 + 0.4 * k), a, ("dawnFrond", "dawnFrondDark", "dawnFrond")[i], steps=8 if v else 6, sides=4 if v else 3)
    for i in range(3 if v else 0):
        frond(m, i / 3 + 0.22, high * 0.45, high * 0.075, "dawnRust" if i % 2 else "dawnFrondDark", high * 0.12, high * 0.1, segments=4, saw=0.5)
    m.stands(*((0,), (0.35,), (0.7,))[v])


@plant("fern")
def fern(m, v):
    """Ground fern, stiffer and redder than that of the steam, its fronds straight and cut deep."""
    length, count = ((0.8, 6), (1.6, 8), (2.8, 10))[v]
    for i in range(count):
        a = (i + m.between(-0.2, 0.2)) / count
        inner = i % 2
        frond(m, a, length * (0.7 if inner else 1), length * 0.19, ("dawnFrondDark" if inner else LEAVES[(i // 2) % 3 % 2]), length * (0.62 if inner else 0.42), length * (0.4 if inner else 0.34), segments=4, saw=0.6, ridge=0.2, teeth=(0, 3, 4)[v])
    m.stands()


@plant("rush")
def rush(m, v):
    """Stalks in joints, with a wheel of needles at each: they stand like a crowd of chimney brushes."""
    tall, count, thick = ((1.3, 2, 0.05), (2.7, 4, 0.08), (5.2, 4, 0.14))[v]
    for i in range(count):
        x, _, z = polar((0.16 + 0.15 * v) * (i > 0), i / count + 0.1)
        high = tall * (1, 0.76, 0.88, 0.6)[i]
        joints = 4 if v else 3
        limb(m, [(x, 0, z, thick), (x, high, z, thick * 0.5)], "dawnFrond", 5, "leaves")
        for k in range(1, joints + 1):
            y = high * k / (joints + 0.35)
            wide = (0.42 + 0.2 * v) * (1.15 - 0.17 * k) * (0.8 if i else 1)
            # The wheel: a flat star, its needles turned up.
            ring = [(wide * (1 if j % 2 else 0.3) * math.cos(j / 10 * math.tau + k), wide * (1 if j % 2 else 0.3) * math.sin(j / 10 * math.tau + k)) for j in range(10)]
            m.loft([[(x, y - 0.02, z)] * 10, [(x + a, y + wide * (0.5 if j % 2 else 0.1), z + b) for j, (a, b) in enumerate(ring)], [(x, y + 0.1, z)] * 10]).paint("dawnFrondDark" if k % 2 else "dawnFrond").use("leaves")
        m.cone(thick * 1.9, thick * 4.2, 5).at(x, high * 0.97, z).paint("dawnRust").use("leaves")
    m.stands(*((0,), (0.4,), (0.75,))[v])


@plant("cycad")
def cycad(m, v):
    """A barrel in armour under a stiff crown, with one golden cone in the middle as large as a person's head, or as a person."""
    tall, fat, length, count = ((0.3, 0.2, 0.85, 8), (0.8, 0.38, 1.5, 9), (1.8, 0.62, 2.4, 11))[v]
    scales(m, 0, tall, fat * 1.1, fat * 0.8, ("dawnTrunk", "dawnTrunkTop"), 2 + v)
    for i in range(count):
        a = (i + m.between(-0.1, 0.1)) / count
        up = 0.62 if i % 2 else 0.34
        x1, _, z1 = polar(length * 0.55, a)
        x2, _, z2 = polar(length, a)
        blade(m, [(0, tall - 0.05, 0), (x1, tall + length * up, z1), (x2, tall + length * (up * 0.95), z2)], (length * 0.05, length * 0.13, 0), "dawnFrondDark" if i % 2 else "dawnFrond", 0.45)
    m.lathe([(fat * 0.42, tall - 0.05), (fat * 0.62, tall + fat * 0.6), (fat * 0.4, tall + fat * 1.6), (0, tall + fat * 2.1)], 6).paint("dawnCone")
    m.stands(*((0,), (0.8,), (1.3,))[v])


@plant("scale")
def scale(m, v):
    """A scale tree: a bare pole in a pattern of lozenges that forks, and forks again, into tufts."""
    tall, thick = ((2.6, 0.12), (5.0, 0.24), (8.6, 0.42))[v]
    scales(m, 0, tall * 0.62, thick * 1.15, thick * 0.75, ("dawnTrunkTop", "dawnTrunk"), 3 + 2 * v)
    m.cylinder(thick * 1.9, tall * 0.05, 7, top=thick * 1.15).paint("dawnTrunk")
    fork = tall * 0.61
    for i in range(2 + (v > 0)):
        a = i / (2 + (v > 0)) + 0.07
        x1, _, z1 = polar(tall * 0.1, a)
        limb(m, [(0, fork, 0, thick * 0.7), (x1, tall * 0.76, z1, thick * 0.45)], "dawnTrunkTop", 5)
        for side in (-1, 1):
            x2, _, z2 = polar(tall * 0.17, a + side * 0.09)
            y2 = tall * (0.92 if side > 0 else 0.86)
            limb(m, [(x1, tall * 0.75, z1, thick * 0.42), (x2, y2, z2, thick * 0.28)], "dawnTrunk", 4)
            # A tuft of long needles, as one spiky shape.
            wide = tall * 0.085 + 0.12
            m.loft([
                [(x2, y2 - wide * 0.7, z2)] * 10,
                [(x2 + wide * (1.3 if j % 2 else 0.42) * math.cos(j / 10 * math.tau), y2 + (wide * (1.25 if j % 4 == 1 else 0.55) if j % 2 else 0), z2 + wide * (1.3 if j % 2 else 0.42) * math.sin(j / 10 * math.tau)) for j in range(10)],
                [(x2, y2 + wide * 0.7, z2)] * 10,
            ]).paint(("dawnFrond", "dawnRust")[(i + (side > 0)) % 2]).use("leaves")
    m.stands(*((0.3,), (0.6,), (1.0,))[v])


@plant("cushion")
def cushion(m, v):
    """Moss in cushions, with small red cups on stalks: what lies between the ferns."""
    size = (0.4, 0.8, 1.5)[v]
    for i in range(3 + v):
        a = i / (3 + v)
        x, _, z = polar(size * (0 if i == 0 else 0.75), a)
        s = size * (1 if i == 0 else m.between(0.5, 0.7))
        m.ball(s * 0.62).cut_below(s * 0.52).scale(1.15, 0.62, 1).at(x, -s * 0.36, z).paint("dawnFrondDark" if i % 2 else "dawnFrond")
    for i in range(4 + v):
        x, _, z = polar(size * m.between(0.15, 0.7), i / (4 + v) + 0.06)
        high = size * m.between(0.55, 0.85)
        limb(m, [(x, 0, z, 0.035), (x, high, z, 0.035)], "dawnTrunkTop", 3, "leaves")
        m.cone(0.07 + 0.05 * size, 0.1 + 0.07 * size, 5).tilt(x=180).at(x, high + 0.1 + 0.07 * size, z).paint("dawnRust").use("leaves")
    m.stands()


@plant("log")
def log(m, v):
    """A trunk that fell before there were axes, hollow, with ferns that have moved in. One can step over the small one."""
    long, thick = ((1.6, 0.18), (3.6, 0.42), (6.4, 0.82))[v]
    sides = 7
    ring = lambda z, r: [(r * math.cos((k + 0.5) / sides * math.tau), thick + r * math.sin((k + 0.5) / sides * math.tau) - thick * 0.12, z) for k in range(sides)]
    # Its skin with a hollow in each end.
    m.loft([[(0, thick * 0.9, -long * 0.38)] * sides, ring(-long / 2 + 0.02, thick * 0.72), ring(-long / 2, thick), ring(-long * 0.12, thick * 1.04), ring(long * 0.2, thick * 0.94), ring(long / 2, thick * 0.98), ring(long / 2 - 0.02, thick * 0.7), [(0, thick * 0.9, long * 0.38)] * sides]).cut_below(0).paint("dawnTrunk")
    for i in range(3):
        z = -long * 0.34 + i * long * 0.3
        m.lathe([(thick * 1.09, 0), (thick * 1.07, thick * 0.3)], sides).tilt(x=90).at(0, thick * 0.88, z).paint("dawnTrunkTop")
    m.ball(thick * 0.9).scale(1.1, 0.35, 1.9).at(-thick * 0.1, thick * 1.55, long * 0.12).paint("dawnFrondDark")
    for i in range(3 + v):
        frond(m, i / (3 + v) + 0.1, thick * 1.5 + 0.3, thick * 0.26 + 0.05, LEAVES[i % 3], thick * 0.8 + 0.2, thick * 0.7, base=(0, thick * 1.7, -long * 0.2), segments=4, saw=0.5)
    m.stands(*((0,), (0.84, 3.6), (1.6, 6.4))[v])
