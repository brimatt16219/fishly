"""
The kit of plants, fourth climate (task 5.65.1): bare shores in sun and wind.
Straw, grey-blue and bleached wood, few leaves and all of them narrow, stiff
or thick, and everything leans the same way: towards +x, before the wind.

Six plants, each in three sizes: version 0 small, 1 middling, 2 great.
"""

import math

from kit import model
from kit_growth import blade, frond, limb, polar

GROUP = "kit-shore"


def plant(name, sits="ground", variants=3):
    return model("shore-" + name, GROUP, variants=variants, sits=sits)


@plant("palm")
def palm(m, v):
    """The palm of an islet with nobody else on it: a long bow of a trunk, and a mop blown to one side."""
    tall, lean, length, thick = ((1.7, 0.7, 1.3, 0.12), (3.8, 1.9, 1.9, 0.17), (6.6, 3.4, 2.7, 0.24))[v]
    at = lambda t: (lean * t ** 1.8, tall * math.sin(t * 1.35) / math.sin(1.35), 0)
    parts = 3 + v
    for i in range(parts):
        (x0, y0, _), (x1, y1, _) = at(i / parts), at((i + 1) / parts)
        r = thick * (1.25 - 0.55 * i / parts)
        limb(m, [(x0, y0, 0, r), (x1, y1 + 0.03, 0, r * 1.02)], "shoreTrunkDark" if i % 2 else "shoreTrunk", 6)
    x, y, _ = at(1)
    count = 9 if v else 7
    for i in range(count):
        a = i / count + m.between(-0.02, 0.02)
        with_wind = math.cos(a * math.tau)
        far = length * (1 + 0.22 * with_wind)
        frond(m, a, far, 0.2 + 0.05 * v, ("shoreLeaf", "shoreLeafDark", "palmLeaf")[i % 3], length * (0.28 - 0.1 * with_wind), length * (0.75 - 0.2 * with_wind), base=(x, y, 0), segments=5 if v else 3, saw=0.4, start=0.0)
    for i in range(3):
        cx, _, cz = polar(thick * 1.3, i / 3)
        m.ball(0.12 + 0.03 * v).at(x + cx, y - 0.32 - 0.04 * v, cz).paint("dyeMain" if i == 0 and v else "shoreTrunkDark")
    m.stands(*((0.3,), (0.42,), (0.6,))[v])


@plant("stilts")
def stilts(m, v):
    """A tree on tiptoe: it stands on a cone of props, and carries its leaves in screws."""
    tall, foot, thick, length = ((1.3, 0.4, 0.07, 0.75), (2.8, 0.85, 0.12, 1.2), (4.8, 1.5, 0.19, 1.75))[v]
    knee = tall * 0.42
    for i in range(6):
        x, _, z = polar(foot * m.between(0.85, 1.1), i / 6)
        limb(m, [(x, 0, z, thick * 0.6), (x * 0.2, knee, z * 0.2, thick * 0.7)], "shoreTrunk" if i % 2 else "shoreTrunkDark", 4)
    limb(m, [(0, knee * 0.85, 0, thick), (0.1 * tall, tall * 0.8, 0, thick * 0.8)], "shoreTrunkDark", 5)
    heads = (((0.16, 1.0, 0.0),), ((0.3, 1.0, 0.1), (-0.05, 0.92, -0.2)), ((0.32, 1.0, 0.14), (-0.08, 0.95, -0.22), (0.1, 0.84, 0.3)))[v]
    for h, (hx, hy, hz) in enumerate(heads):
        top = (hx * tall * 0.75, hy * tall, hz * tall * 0.75)
        limb(m, [(0.1 * tall, tall * 0.76, 0, thick * 0.75), (*top, thick * 0.55)], "shoreTrunk", 4)
        for i in range(7):
            a = i / 7 + h * 0.1
            up = 0.55 if i % 2 else 0.2
            x1, _, z1 = polar(length * 0.5, a)
            x2, _, z2 = polar(length * 0.95, a + 0.05)
            blade(m, [top, (top[0] + x1, top[1] + length * up, top[2] + z1), (top[0] + x2, top[1] + length * (up - 0.45), top[2] + z2)], (0.05, 0.08 + 0.03 * v, 0), ("shoreLeafDark", "shoreLeaf")[i % 2], 0.5)
    if v:
        m.ball(0.22 + 0.05 * v).at(heads[0][0] * tall * 0.75, tall * 0.86, heads[0][2] * tall * 0.75 + 0.2).paint("coralOrange")
    m.stands(*((0,), (1.0,), (1.9,))[v])


@plant("agave")
def agave(m, v):
    """Thick grey-blue swords in a star, each with a dark point. The great one has flowered, once, and stands under its own mast."""
    length, count = ((0.5, 7), (1.05, 9), (1.8, 11))[v]
    for i in range(count):
        a = i / count
        up = (0.42, 0.85, 0.62)[i % 3]
        out = (1.0, 0.55, 0.8)[i % 3]
        p = lambda k, y: polar(length * out * k, a, length * y)
        blade(m, [p(0.05, 0), p(0.5, up * 0.5), p(0.92, up)], (length * 0.09, length * 0.16, length * 0.05), "shoreBlue" if i % 2 else "shoreBlueDark", 0.35, "solid")
        blade(m, [p(0.9, up * 0.98), p(1.08, up * 1.2)], (length * 0.05, 0), "shoreTrunkDark", 0.4, "solid")
    if v == 2:
        limb(m, [(0, 0, 0, 0.12), (0.12, 2.6, 0, 0.09), (0.4, 4.6, 0, 0.05)], "shoreLeafDark", 5)
        for i in range(6):
            y = 2.7 + i * 0.34
            x, _, z = polar(0.75 - i * 0.09, i * 0.38)
            cx = 0.14 + i * 0.045
            limb(m, [(cx, y, 0, 0.04), (cx + x, y + 0.2, z, 0.03)], "shoreLeafDark", 3)
            m.ball(0.2).scale(1.4, 0.55, 1.4).at(cx + x, y + 0.12, z).paint("dyeMain")
    m.stands(*((0,), (0.9,), (1.5,))[v])


@plant("grape")
def grape(m, v):
    """A bush of round leaves like coins, pressed flat by the wind and longer behind than before."""
    size = (0.42, 0.95, 1.8)[v]
    limb(m, [(-size * 0.55, 0, 0, 0.05 + 0.05 * v), (-size * 0.1, size * 0.45, 0, 0.04 + 0.04 * v), (size * 0.9, size * 0.72, 0, 0.03 + 0.02 * v)], "shoreTrunk", 4)
    limb(m, [(-size * 0.4, 0, size * 0.2, 0.04 + 0.04 * v), (size * 0.4, size * 0.5, size * 0.4, 0.03 + 0.02 * v)], "shoreTrunkDark", 4)
    # A wedge: low before the wind, high behind.
    m.loft([
        [(-size * 0.8, size * 0.12, 0)] * 6,
        [(size * 0.1, size * y, size * z) for y, z in ((0.3, -0.5), (0.58, -0.42), (0.74, 0.0), (0.58, 0.42), (0.3, 0.5), (0.24, 0))],
        [(size * 1.15, size * y, size * z) for y, z in ((0.5, -0.44), (0.76, -0.34), (0.92, 0.0), (0.76, 0.34), (0.5, 0.44), (0.42, 0))],
        [(size * 1.5, size * 0.7, 0)] * 6,
    ]).paint("shoreLeafDark").use("leaves")
    count = (9, 16, 22)[v]
    for i in range(count):
        t = (i + 0.5) / count
        x = size * (-0.55 + 1.9 * t)
        z = size * 0.62 * math.sin(i * 2.4) * (0.4 + 0.6 * min(1, t * 2))
        y = size * (0.2 + 0.72 * min(1, t * 1.5)) * (1.02 - 0.9 * (z / size) ** 2)
        s = size * 0.2
        m.cylinder(s, 0.05, 6).tilt(x=62 * z / (size * 0.62), z=20).at(x, y, z).turn(i * 17).paint(("shoreLeaf", "shoreBlue", "shoreLeaf", "canvasRed")[i % 4 if i % 5 else 0]).use("leaves")
    m.stands(*((0,), (0.8, 0.5), (1.5, 1.0))[v])


@plant("grass")
def grass(m, v):
    """Dune grass, combed over by the wind, with seed on it."""
    tall, count = ((0.45, 6), (0.95, 9), (1.8, 12))[v]
    for i in range(count):
        x, _, z = polar(tall * 0.2 * (0.3 + (i % 3) * 0.4), i / count * 2.4)
        high = tall * m.between(0.7, 1.05)
        far = tall * m.between(0.45, 0.8)
        colour = ("shoreDry", "shoreLeaf", "shoreLeafDark")[i % 3]
        blade(m, [(x, 0, z), (x + far * 0.3, high * 0.72, z), (x + far, high, z)], (0.045 + 0.015 * v, 0.07 + 0.025 * v, 0), colour, 0.6)
        if i % 3 == 0:
            blade(m, [(x + far * 0.55, high * 0.86, z), (x + far * 0.95, high * 1.04, z), (x + far * 1.4, high * 0.96, z)], (0.02, 0.07 + 0.03 * v, 0), "shoreTrunk", 0.8)
    m.stands()


@plant("snag")
def snag(m, v):
    """What is left of a tree: silver wood, no leaf, all its arms on one side. Gulls like them."""
    tall, thick = ((1.1, 0.09), (2.6, 0.18), (4.8, 0.32))[v]
    limb(m, [(0, 0, 0, thick * 1.5), (tall * 0.06, tall * 0.35, 0, thick), (tall * 0.26, tall * 0.72, 0.05, thick * 0.65), (tall * 0.62, tall, 0, 0)], "ivoryDark", 5)
    for i in range(3 + v):
        t = 0.34 + 0.13 * i
        x0 = tall * 0.06 + tall * 0.2 * max(0, (t - 0.35) / 0.37)
        side = 1 if i % 2 else -1
        far = tall * (0.42 - 0.05 * i)
        limb(m, [(x0, tall * t, 0, thick * 0.5), (x0 + far * 0.55, tall * (t + 0.1), side * far * 0.4, thick * 0.3), (x0 + far, tall * (t + 0.26), side * far * 0.5, 0)], "ivoryCool" if i % 2 else "ivoryDark", 4)
    for i in range(3):
        x, _, z = polar(thick * 4, i / 3 + 0.3)
        limb(m, [(0, thick, 0, thick * 0.7), (x, 0.0, z, thick * 0.15)], "ivoryShade", 4)
    m.stands(*((0.2,), (0.4,), (0.7,))[v])
