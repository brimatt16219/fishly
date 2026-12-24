"""
The kit of plants, first climate (task 5.65.1): steam, for a jungle where it
rains every six minutes. Deep wet greens, leaves one can stand under, and
one colour that never belongs: crimson on the lips of the jugs, or a flower in
the dyes. Dyed `night` its greens turn violet, dyed `lime` they turn pale.

Ten plants, each in three sizes: version 0 small, 1 middling, 2 great. Their
own file, `kit-steam.glb`, comes with the first place that stands one up.
"""

import math

from kit import model
from kit_growth import blade, fin, frond, heart, limb, plate, polar, star

GROUP = "kit-steam"


def plant(name, sits="ground", variants=3):
    return model("steam-" + name, GROUP, variants=variants, sits=sits)


@plant("tree")
def tree(m, v):
    """A giant on buttress roots, its crown in flat storeys with gaps between them, so that light falls through."""
    tall, thick, wide = ((3.6, 0.2, 1.5), (6.2, 0.36, 2.5), (9.0, 0.6, 3.7))[v]
    roots = (4, 5, 6)[v]
    for i in range(roots):
        a = (i + m.between(-0.15, 0.15)) / roots
        fin(m, a, thick * m.between(3.2, 4.4), tall * m.between(0.2, 0.3), thick * 0.24, "steamRootTop" if i % 2 else "steamRoot", thick)
    bend = tall * 0.05
    limb(m, [(0, 0, 0, thick), (bend, tall * 0.4, 0, thick * 0.72), (0, tall * 0.94, bend, thick * 0.45)], "steamRoot", 6)
    storeys = ((0, 0.94, 0, 1.0), (0.62, 0.74, 0.24, 0.62), (-0.55, 0.82, -0.32, 0.66), (0.05, 0.68, -0.62, 0.5), (-0.3, 0.66, 0.6, 0.54))
    for i, (x, y, z, r) in enumerate(storeys[: (3, 4, 5)[v]]):
        top = (x * wide, y * tall, z * wide)
        if i:
            limb(m, [(0, tall * (y - 0.16), 0, thick * 0.3), (top[0] * 0.8, top[1], top[2] * 0.8, thick * 0.12)], "steamRootTop", 4)
        plate(m, star(r * wide * 0.92, 5 if v < 2 else 6, 0.78, m, 0.08, i * 0.07), 0.16 * wide * 0.4, 0.26 * wide * r, ("steamGreen", "steamBright", "steamDark")[i % 3], inner=0.6).at(*top)
    m.stands(thick * 2.1)


@plant("leaf")
def leaf(m, v):
    """Heart-shaped leaves on bent stalks. One can stand under the great one, and does when it rains."""
    size = (0.62, 1.25, 2.5)[v]
    stalks = (
        ((0.05, 0.55, 0.5), (0.4, 0.8, 0.42), (0.72, 0.4, 0.55)),
        ((0.08, 1.35, 0.95), (0.42, 1.75, 0.8), (0.76, 1.0, 0.85)),
        ((0.13, 3.5, 1.7), (0.55, 2.5, 1.55), (0.86, 1.5, 1.35)),
    )[v]
    for i, (a, high, out) in enumerate(stalks):
        s = size * (1, 0.78, 0.6)[i]
        x, _, z = polar(out, a)
        limb(m, [(0, 0, 0, 0.05 * size + 0.03), (x * 0.25, high * 0.7, z * 0.25, 0.04 * size + 0.03), (x * 0.62, high + 0.05, z * 0.62, 0.03 * size + 0.02)], "steamBright", 4, "leaves")
        with m.group() as one:
            plate(m, heart(s, count=10), 0.05 * s, 0.12 * s, ("steamGreen", "steamBright", "steamDark")[i])
            blade(m, [(0, 0.1 * s, -s * 0.3), (0, 0.15 * s, s * 0.2), (0, 0.04 * s, s * 1.1)], (0.03 * s, 0.05 * s, 0), "steamVein", 0.5)
            for side in (-1, 1) if v and i < 2 else ():
                blade(m, [(side * 0.04 * s, 0.13 * s, 0), (side * 0.6 * s, 0.03 * s, 0.36 * s)], (0.03 * s, 0), "steamVein", 0.7)
        # The tip hangs outwards.
        one.tilt(x=24).turn(90 - a * 360).at(x * 0.72, high, z * 0.72)
    m.stands(*((0,), (0.2,), (0.4,))[v])


@plant("paddle")
def paddle(m, v):
    """Long paddles in a fan, torn by the rain, on a trunk made of old leaves."""
    trunk, length, wide, count = ((0.3, 1.1, 0.2, 5), (1.2, 2.1, 0.36, 6), (2.4, 3.2, 0.52, 8))[v]
    thick = 0.09 + 0.07 * v
    m.cylinder(thick * 1.3, trunk, 6, top=thick).paint("steamRootTop")
    for i in range(count):
        a = i / count + m.between(-0.03, 0.03)
        up = (0.85, 0.5, 0.68)[i % 3]
        colour = ("steamBright", "steamGreen", "steamLime")[i % 3]
        spine, widths = [], []
        for k in range(6):
            t = k / 5
            r = length * (0.12 + 0.7 * t) * (1.25 - up * 0.6)
            y = trunk + length * up * (1.5 * t - 0.92 * t * t) - (0.1 if k == 5 else 0)
            x, _, z = polar(r, a)
            spine.append((x, y, z))
            widths.append(wide * (0.12, 0.7, 1.0, 0.72, 0.9, 0)[k])
        blade(m, spine, widths, colour, 0.35)
    if v == 2:
        # A hand of fruit under a purple bud.
        x, _, z = polar(0.5, 0.12)
        limb(m, [(x * 0.3, trunk, z * 0.3, 0.06), (x, trunk - 0.2, z, 0.05), (x * 1.1, trunk - 1.0, z * 1.1, 0.04)], "steamBright", 4)
        m.ball(0.17).scale(1, 1.5, 1).at(x * 1.1, trunk - 1.35, z * 1.1).paint("dyeMain")
        for k in range(4):
            m.box(0.12, 0.34, 0.12).tilt(x=28).turn(k * 90).at(x * 1.05, trunk - 0.75, z * 1.05).paint("steamLime")
    m.stands(*((0,), (0.34,), (0.55,))[v])


@plant("fern")
def fern(m, v):
    """A rosette of fronds with sawn edges: what most of the ground is covered with."""
    length, count, rise = ((0.75, 6, 0.5), (1.45, 7, 1.0), (2.6, 9, 1.9))[v]
    for i in range(count):
        a = (i + m.between(-0.2, 0.2)) / count
        far = length * m.between(0.85, 1.1)
        frond(m, a, far, far * 0.2, ("steamGreen", "steamBright", "steamDark")[i % 3], rise * m.between(0.8, 1.1), rise * 0.86, segments=5, saw=0.5, teeth=(0, 3, 4)[v])
    if v:
        for i in range(2):
            x, _, z = polar(0.12, i / 2 + 0.2)
            limb(m, [(x, 0, z, 0.05), (x, rise * 0.8, z, 0.05), (x * 2.4, rise * 0.95, z * 2.4, 0.07), (x * 2.2, rise * 0.75, z * 2.2, 0)], "steamLime", 4, "leaves")
    m.stands()


@plant("fan")
def fan(m, v):
    """A palm whose leaves are round pleated fans, held out flat like plates."""
    tall, size, count = ((0.5, 0.6, 3), (1.9, 0.85, 5), (4.2, 1.3, 7))[v]
    if v == 0:
        m.cylinder(0.09, tall, 5).paint("steamRootTop")
    else:
        limb(m, [(0, 0, 0, 0.1 + v * 0.05), (0.1 * v, tall * 0.5, 0, 0.09 + v * 0.03), (0, tall, 0, 0.08 + v * 0.02)], "steamRootTop", 6)
        for i in range(2 * v):
            m.cylinder(0.15 + v * 0.05, 0.08, 6).at(0.05 * v, tall * (i + 1) / (2 * v + 1.4), 0).paint("steamRoot")
    for i in range(count):
        a = (i + 0.4 * (i % 2)) / count
        x, _, z = polar(size * (1.25 if i % 2 else 0.9), a)
        y = tall + size * (0.1 if i % 2 else 0.75)
        limb(m, [(0, tall - 0.1, 0, 0.05), (x, y, z, 0.03)], "steamBright", 3, "leaves")
        with m.group() as one:
            plate(m, star(size, 5 if v else 4, 0.62), 0.05, 0.16 * size, ("steamGreen", "steamLime", "steamBright")[i % 3], inner=0.4)
        one.tilt(x=30 if i % 2 else 14).turn(90 - a * 360).at(x, y, z)
    m.stands(*((0,), (0.32,), (0.44,))[v])


@plant("roots")
def roots(m, v):
    """A curtain of hanging roots, 3 m wide, let down from a bough: a wall for a path, or a door that is shut."""
    tall = (2.3, 3.5, 5.0)[v]
    limb(m, [(-1.8, tall * 0.92, 0.05, 0.14), (-0.6, tall, 0, 0.17), (0.7, tall * 0.97, 0.06, 0.16), (1.8, tall * 0.88, 0, 0.1)], "steamRoot", 5)
    count = 9
    for i in range(count):
        x = -1.45 + i * 2.9 / (count - 1) + m.between(-0.08, 0.08)
        z = m.between(-0.16, 0.16)
        end = m.between(0.0, 0.5) if i % 3 else 0.0
        sway = m.between(-0.14, 0.14)
        limb(m, [(x, tall * 0.96, z, 0.075), (x + sway, tall * 0.5, z + 0.05, 0.05), (x, end, z, 0.065 if end == 0 else 0)],
             ("steamRoot", "steamRootTop", "steamGreen")[i % 3], 3, "leaves")
    for i in range(3 + v):
        x = -1.4 + i * 2.8 / (2 + v)
        m.ball(0.3 + 0.05 * v).scale(1.5, 0.6, 1.1).at(x, tall * 0.92, 0).paint("steamGreen" if i % 2 else "steamBright").use("leaves")
    m.stands(3.0, 0.3)


@plant("vine", sits="air")
def vine(m, v):
    """A creeper slung from one height to another over a way 4, 6 or 9 m wide, with leaves and a flower on it."""
    long = (4.0, 6.0, 9.0)[v]
    low, high = 2.85, 3.85 + 0.35 * v
    count = 5 + 2 * v
    at = lambda t: (-long / 2 + long * t, low + (high - low) * (2 * t - 1) ** 2, 0.12 * math.sin(t * 9))
    limb(m, [(*at(i / count), 0.075) for i in range(count + 1)], "steamRootTop", 4)
    for i in range(count + 2):
        t = (i + 0.6) / (count + 2)
        x, y, z = at(t)
        side = 1 if i % 2 else -1
        blade(m, [(x, y + 0.03, z), (x + 0.12, y + 0.02, z + side * 0.28), (x + 0.1, y - 0.06, z + side * 0.62)], (0.03, 0.19, 0), "steamBright" if i % 2 else "steamGreen", 0.3)
    for t in (0.33, 0.7)[: 1 + (v > 0)]:
        x, y, z = at(t)
        m.cone(0.2, 0.3, 5).tilt(x=180).at(x, y - 0.02, z).paint("dyeMain").use("leaves")
        m.box(0.08, 0.1, 0.08).at(x, y - 0.4, z).paint("dyeTrim").use("leaves")
    # It hangs over every head.
    m.stands()


@plant("hedge")
def hedge(m, v):
    """
    A thicket 4 m wide and as deep as a person is tall, whose ends fit the next one's: the sides of a path,
    for few triangles. No way through.
    """
    tall = (1.7, 2.9, 4.4)[v]
    # What stops the eye is one dark shape, narrow at the foot; the leaves hang over it on every side.
    ring = lambda k, y, d: [(x * k, y, z * d) for x, z in ((-2, -0.4), (0, -0.62), (2, -0.4), (2, 0.4), (0, 0.62), (-2, 0.4))]
    m.loft([ring(0.96, 0, 0.8), ring(1.0, tall * 0.55, 1.0), ring(0.9, tall * 0.8, 0.5)]).paint("steamDark").use("leaves")
    # Two rows down each long side, the lower one longer and darker, and a crest.
    rows = ((0.52, 0.86, 0.5, ("steamGreen", "steamDark", "steamGreen")), (0.84, 0.72, 0.42, ("steamBright", "steamGreen", "steamBright", "steamLime")))
    for side in (-1, 1):
        for row, (y, reach, drop, colours) in enumerate(rows):
            for i in range(4):
                x = -1.5 + i + (0.35 if row else -0.05) * side + m.between(-0.12, 0.12)
                high = tall * (y + m.between(-0.05, 0.05))
                z = side * 0.3
                blade(m, [
                    (x, high - 0.05, z * 0.4), (x + 0.05, high + 0.12, side * reach * 0.62),
                    (x + m.between(-0.1, 0.1), high - tall * drop, side * (reach + 0.14)),
                ], (0.2, 0.46 - 0.05 * row, 0), colours[(i + v) % len(colours)], 0.3, side=(1, 0))
    for i in range(4):
        x = -1.45 + i * 0.95 + m.between(-0.1, 0.1)
        blade(m, [(x, tall * 0.7, 0), (x + 0.05, tall * (0.98 + 0.08 * (i % 2)), 0.1), (x + 0.5, tall * (1.1 + 0.08 * (i % 2)), 0.15), (x + 0.85, tall * 0.96, 0.15)],
              (0.16, 0.26, 0.22, 0), "steamBright" if i % 2 else "steamLime", 0.4)
    m.stands(4.0, 1.1)


@plant("jug")
def jug(m, v):
    """A plant like a jug, with a lit pool in it and a lid it never shuts. The greatest are Swelter's own to build."""
    tall, wide = ((0.75, 0.2), (1.7, 0.42), (3.0, 0.8))[v]
    m.lathe([(wide * 0.35, 0), (wide * 1.0, tall * 0.22), (wide * 1.05, tall * 0.42), (wide * 0.66, tall * 0.74), (wide * 0.98, tall * 0.95)], 8 if v else 6).paint("steamLime").use("leaves")
    # The lip, turned out, and what stands in it.
    m.lathe([(wide * 1.0, tall * 0.93), (wide * 1.34, tall * 0.97), (wide * 1.3, tall * 1.03), (wide * 0.95, tall * 1.0)], 8 if v else 6).paint("jugLip").use("leaves")
    m.cylinder(wide * 0.96, tall * 0.02, 8).at(0, tall * 0.995, 0).paint("poolMint").use("glow")
    for i in range(3 if v else 0):
        a = i / 3 + 0.08
        x, _, z = polar(wide * 0.98, a)
        limb(m, [(x * 0.9, tall * 0.18, z * 0.9, wide * 0.07), (x * 1.08, tall * 0.45, z * 1.08, wide * 0.08), (x * 0.76, tall * 0.74, z * 0.76, wide * 0.05)], "steamBright", 3, "leaves")
    # The lid, up on a stalk at the back.
    limb(m, [(0, tall * 0.9, -wide * 1.1, wide * 0.12), (0, tall * 1.2, -wide * 1.25, wide * 0.1), (0, tall * 1.34, -wide * 0.9, wide * 0.08)], "steamLime", 4, "leaves")
    with m.group() as lid:
        plate(m, heart(wide * 1.1, count=8 if v else 6, long=1.0), wide * 0.08, wide * 0.2, "steamGreen")
    lid.tilt(x=-26).at(0, tall * 1.38, -wide * 0.45)
    for i in range(3 + v):
        frond(m, i / (3 + v) + 0.12, wide * 2.4, wide * 0.42, "steamGreen" if i % 2 else "steamBright", tall * 0.16, tall * 0.14, start=wide * 0.3, segments=3)
    m.stands(*((0.3,), (0.85,), (1.6,))[v])


@plant("bloom")
def bloom(m, v):
    """One great flower on a ring of leaves, in the dyes: a mark for a way, or a bed of them."""
    size, high = ((0.34, 0.42), (0.75, 0.85), (1.5, 1.5))[v]
    for i in range(5 if v else 3):
        frond(m, i / (5 if v else 3) + 0.05, size * 1.7, size * 0.36, "steamGreen" if i % 2 else "steamDark", high * 0.4, high * 0.34, segments=3)
    m.cylinder(0.05 + 0.04 * v, high, 5).paint("steamBright").use("leaves")
    for ring, (count, out, up, colour) in enumerate(((6 if v else 5, 1.0, 0.18, "dyeMain"), (4 if v else 0, 0.62, 0.5, "dyeShade"))):
        for i in range(count):
            a = (i + ring * 0.5) / count
            points = [(*polar(size * out * k, a, high + size * y),) for k, y in ((0.05, 0), (0.55, up), (1.0, up * 0.7))]
            blade(m, points, (size * 0.1, size * 0.34 * (1 - ring * 0.2), 0), colour, 0.25)
    m.ball(size * 0.24).at(0, high + size * 0.1, 0).paint("dyeTrim").use("glow")
    m.stands(*((0,), (0,), (0.3,))[v])


@plant("pad", sits="water")
def pad(m, v):
    """A leaf that floats, with its rim turned up. On the great one a frog could keep house."""
    size, count = ((0.6, 8), (1.25, 10), (2.3, 12))[v]
    cut = [(r * math.cos(a), r * math.sin(a)) for r, a in ((size * (0.18 if i == 0 else 1), (i / count) * math.tau) for i in range(count))]
    at = lambda k, y: [(x * k, y, z * k) for x, z in cut]
    # Its middle lies well over the swell, or the sea draws its foam on it.
    m.loft([at(0.94, -0.08), at(1.02, 0.2 + 0.09 * size), at(0.95, 0.2 + 0.09 * size), at(0.9, 0.2)]).paint("steamBright")
    for i in range(3 + v):
        a = (i + 1) / (4 + v)
        x, _, z = polar(size * 0.82, a)
        blade(m, [(0, 0.2, 0), (x, 0.2, z)], (0.05 * size, 0.01), "steamVein", 0.5, "solid")
    if v:
        x, _, z = polar(size * 0.62, 0.62)
        for i in range(5):
            a = i / 5
            blade(m, [(x, 0.22, z), (x + 0.2 * size * math.cos(a * math.tau), 0.18 + 0.24 * size, z + 0.2 * size * math.sin(a * math.tau))], (0.09 * size, 0), "dyeMain", 0.4)
        m.ball(0.06 * size).at(x, 0.2 + 0.08 * size, z).paint("dyeTrim")
    m.stands()
