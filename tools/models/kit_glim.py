"""
The kit of plants, third climate (task 5.65.1): glim, for places without a
sun: a bog of mushrooms, a garden that opens at night, a cave. Violet caps on
pale stems over blue moss, everything round, and lights that breathe after
dusk. Dyed `ember` its caps are red and orange.

Six plants, each in three sizes: version 0 small, 1 middling, 2 great.
"""

import math

from kit import model
from kit_growth import blade, frond, limb, polar

GROUP = "kit-glim"


def plant(name, sits="ground", variants=3):
    return model("glim-" + name, GROUP, variants=variants, sits=sits)


def cap(m, x, y, z, r, high, colour="glimCap", sides=9, spots=4, lean=0.0, gills=True):
    """A mushroom's cap from its rim at height `y`: a dome over pale gills, with spots that glow."""
    with m.group() as one:
        m.lathe([(r * 0.94, -high * 0.12), (r, 0), (r * 0.86, high * 0.5), (r * 0.46, high * 0.92), (0, high)], sides).paint(colour)
        if gills:
            m.lathe([(r * 0.16, -high * 0.02), (r * 0.9, -high * 0.17), (r * 0.9, -high * 0.08)], sides).paint("glimGill")
        for i in range(spots):
            a, k = i / spots + 0.09, (0.62, 0.8)[i % 2]
            sx, _, sz = polar(r * k, a)
            size = r * (0.17 if i % 2 else 0.23)
            m.cylinder(size, size * 0.55, 5, top=size * 0.6).tilt(x=40 * k * math.sin(a * math.tau), z=-40 * k * math.cos(a * math.tau)).at(sx, high * (0.9 - 0.62 * k * k), sz).paint("glimLight").use("glow")
    return one.tilt(z=lean).at(x, y, z)


@plant("cap")
def caps(m, v):
    """The mushroom everybody draws. The great one is a roof: its rim is over a player's head."""
    tall, r, stem = ((0.55, 0.42, 0.09), (1.5, 1.05, 0.2), (3.4, 2.5, 0.42))[v]
    limb(m, [(0, 0, 0, stem * 1.35), (stem * 0.7, tall * 0.5, 0, stem * 0.85), (0, tall, 0, stem)], "glimStem", 6)
    if v:
        m.lathe([(stem * 1.9, tall * 0.62), (stem * 1.05, tall * 0.74)], 7).paint("glimGill")
    cap(m, 0, tall * 0.92, 0, r, r * 0.6, sides=(6, 8, 10)[v], spots=(2, 5, 7)[v], lean=5)
    for i in range(1 + (v > 0)):
        x, _, z = polar(r * (0.62, 0.8)[i], (0.1, 0.42)[i])
        k = (0.42, 0.3)[i] * (0.62 if v == 2 else 1)
        limb(m, [(x * 0.8, 0, z * 0.8, stem * k * 1.3), (x, tall * k, z, stem * k)], "glimStem", 5)
        cap(m, x, tall * k * 0.94, z, r * k, r * k * 0.7, "glimCapDark", 6, 2 if v else 0, lean=-8, gills=v > 0)
    m.stands(*((0,), (0.45,), (1.0,))[v])


@plant("bells")
def bells(m, v):
    """Stems that bow under a row of bells, each with a light in it."""
    high, count, size = ((0.8, 2, 0.12), (1.9, 2, 0.24), (3.6, 3, 0.4))[v]
    for i in range(count):
        a = i / count + 0.08
        at = lambda t: (*polar(high * 0.62 * t ** 1.4, a, high * (1.0 - 0.22 * i) * math.sin(min(1, t * 1.15) * math.pi * 0.62) * 1.05), 0.03 + size * 0.2 * (1 - t))
        limb(m, [at(k / 3) for k in range(4)], "glimMossTop", 3, "leaves")
        for k in range(3 if v else 2):
            x, y, z, _ = at(((0.55, 0.78, 1.0) if v else (0.66, 1.0))[k])
            s = size * (0.8, 1.0, 1.15)[k]
            m.lathe([(s * 1.15, -s * 1.7), (s * 0.85, -s * 0.9), (s * 0.3, 0)], 6 if v else 5).at(x, y - 0.02, z).paint("glimCap" if k % 2 else "glimCapDark").use("leaves")
            m.lathe([(s * 1.05, -s * 1.95), (s * 1.24, -s * 1.7)], 6 if v else 5).at(x, y - 0.02, z).paint("glimLight").use("glow")
    for i in range(4 if v else 2):
        frond(m, i / 4 + 0.2, high * 0.42, high * 0.09, "glimMoss" if i % 2 else "glimMossTop", high * 0.16, high * 0.14, segments=3)
    m.stands(*((0,), (0.3,), (0.5,))[v])


@plant("shelves")
def shelves(m, v):
    """A dead stump with shelves on it, like a stair for somebody small."""
    tall, r = ((0.7, 0.22), (1.8, 0.45), (3.8, 0.8))[v]
    rough = lambda y, k: [(r * k * (1.12 if i % 2 else 0.92) * math.cos(i / 7 * math.tau), y + (tall * 0.12 * ((i * 3) % 4) / 3 if y > tall * 0.8 else 0), r * k * (1.12 if i % 2 else 0.92) * math.sin(i / 7 * math.tau)) for i in range(7)]
    m.loft([rough(0, 1.4), rough(tall * 0.2, 1.0), rough(tall * 0.88, 0.85)]).paint("glimMoss")
    m.cylinder(r * 0.6, 0.06, 6).at(0, tall * 0.92, 0).paint("glimCapDark")
    for i in range(4 + v if v else 3):
        t = (i + 0.7) / (4.6 + v if v else 3.6)
        a = i * 0.31 + 0.03
        x, _, z = polar(r * 0.85, a)
        s = r * (1.0 - 0.35 * t)
        m.lathe([(s * 0.75, -s * 0.24), (s, 0), (s * 0.6, s * 0.2)], 7).at(x, tall * t, z).paint("glimCap" if i % 2 else "glimGill")
        m.lathe([(s * 1.03, -s * 0.03), (s * 1.03, s * 0.05)], 7).at(x, tall * t, z).paint("glimLight").use("glow")
    m.ball(r * 0.8).scale(1.4, 0.4, 1.2).at(-r * 0.7, -0.05, r * 0.7).paint("glimMossTop")
    m.stands(*((0.4,), (0.95,), (1.8,))[v])


@plant("puffs")
def puffs(m, v):
    """Puffballs in a heap, one of them open at the top and lit from within."""
    size = (0.26, 0.55, 1.1)[v]
    for i, (x, z, k) in enumerate(((0, 0, 1.0), (1.25, 0.35, 0.66), (-1.0, 0.7, 0.74), (0.25, 1.2, 0.46), (-0.5, -1.1, 0.5))[: 5 if v else 3]):
        s = size * k
        m.lathe([(s * 0.5, 0), (s, s * 0.62), (s * 0.9, s * 1.2), (s * 0.34, s * 1.62)], 7).at(x * size, -0.02, z * size).turn(i * 20).paint(("glimGill", "glimStem", "glimGill", "glimCap", "glimStem")[i])
        if i < 3:
            m.cone(s * 0.32, s * 0.24, 6).at(x * size, s * 1.58, z * size).paint("glimLight").use("glow")
        else:
            m.cone(s * 0.32, s * 0.16, 5).at(x * size, s * 1.58, z * size).paint("glimCapDark")
    m.stands(*((0,), (1.1,), (2.2,))[v])


@plant("wands")
def wands(m, v):
    """Tall stems with a lit club at the end, at the edge of black water."""
    tall, count = ((0.8, 4), (1.7, 5), (3.2, 6))[v]
    for i in range(count):
        x, _, z = polar(0.1 + tall * 0.12 * (i > 0), i / count + 0.05)
        high = tall * (1, 0.74, 0.9, 0.62, 0.82, 0.7)[i]
        k = 1 + 0.12 * (i > 0)
        limb(m, [(x, 0, z, 0.04 + 0.012 * v), (x * k, high, z * k, 0.03 + 0.008 * v)], "glimMossTop", 3, "leaves")
        r = 0.05 + 0.03 * v
        m.lathe([(r * 0.5, high * 0.72), (r, high * 0.78), (r, high * 0.96), (0, high * 1.05)], 5).at(x * k, 0, z * k).paint("glimLight" if i % 2 == 0 else "glimCapDark").use("glow" if i % 2 == 0 else "leaves")
    for i in range(4):
        x, _, z = polar(tall * 0.32, i / 4 + 0.12)
        blade(m, [(x * 0.2, 0, z * 0.2), (x * 0.6, tall * 0.42, z * 0.6), (x * 1.3, tall * 0.5, z * 1.3)], (0.04, 0.06 + 0.03 * v, 0), "glimMoss" if i % 2 else "glimMossTop", 0.5)
    m.stands()


@plant("comb")
def comb(m, v):
    """A tall cap full of cells, like a honeycomb somebody pulled upwards."""
    tall, r = ((0.75, 0.2), (1.8, 0.46), (4.0, 0.95))[v]
    m.lathe([(r * 0.62, 0), (r * 0.42, tall * 0.22), (r * 0.46, tall * 0.36)], 7).paint("glimStem")
    m.lathe([(r * 0.5, tall * 0.28), (r, tall * 0.36), (r * 0.95, tall * 0.58), (r * 0.55, tall * 0.88), (0, tall)], 8).paint("glimCapDark")
    for row, (y, k) in enumerate(((0.42, 1.0), (0.57, 0.93), (0.72, 0.76))[: 3 if v else 1]):
        count = 5
        for i in range(count):
            a = (i + 0.5 * (row % 2)) / count
            x, _, z = polar(r * k * 0.95, a)
            with m.group() as cell:
                m.cylinder(r * 0.27 * k, r * 0.16, 5, top=r * 0.2 * k).tilt(x=90).paint("glimCap")
                m.cylinder(r * 0.15 * k, r * 0.2, 3).tilt(x=90).paint("glimLight" if (i + row) % 3 == 0 else "glimCapDark").use("glow" if (i + row) % 3 == 0 else "solid")
            cell.turn(90 - a * 360).at(x, tall * y, z)
    for i in range(3):
        frond(m, i / 3 + 0.1, r * 2.2, r * 0.5, "glimMoss" if i % 2 else "glimMossTop", r * 0.5, r * 0.45, segments=3)
    m.stands(*((0,), (0.8,), (1.4,))[v])
