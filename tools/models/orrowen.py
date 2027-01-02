"""
Orrowen, the Hart Under the Ice (task 5.20): the head of a stag and a body that
goes on as a fish's does. It is made in the pieces the page stands it up with
(apps/client/src/boss/Hart.ts), beside what it leaves on the ice and what
players keep of it.

Every piece hangs on its own joint, in metres as it is drawn. The head's joint
is where it meets the neck, its face at +z; the antlers' is the crown between
the ears; the chest stands in the water, whose surface is y = 0, and looks at
+z; a foreleg hangs on the shoulder. Most of it is never seen but as a shape
under the floor, which the page draws flat.

Its hide is the dark of deep ice, its mane is snow, and nothing on it is warm
but its eyes and the one light in its chest.
"""

import math

from aquarium import decor
from kit import model
from rods import BUTT, TIP, grip, length, reel, ring_on, rod, shaft, stick

GROUP = "orrowen"


def piece(name, variants=1, sits="joint"):
    return model(name, GROUP, variants=variants, sits=sits)


# --- Tools --------------------------------------------------------------------------------


def sub(a, b):
    return (a[0] - b[0], a[1] - b[1], a[2] - b[2])


def cross(a, b):
    return (a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0])


def unit(a):
    n = math.sqrt(sum(c * c for c in a)) or 1.0
    return tuple(c / n for c in a)


def tube(m, points, radii, sides=5, colour="snow", slot="solid", flat=1.0):
    """A limb along a line of points, round it so thick at each. `flat` squashes it from front to back."""
    rings = []
    n = len(points)
    for i, p in enumerate(points):
        ahead = unit(sub(points[min(n - 1, i + 1)], points[max(0, i - 1)]))
        side = unit(cross(ahead, (0.0, 0.0, 1.0) if abs(ahead[2]) < 0.9 else (0.0, 1.0, 0.0)))
        up = cross(side, ahead)
        r = radii[i]
        if r <= 0.001:
            rings.append([p] * sides)
            continue
        ring = []
        for k in range(sides):
            a = (k + 0.5) / sides * math.tau
            c, s = math.cos(a) * r, math.sin(a) * r * flat
            ring.append(tuple(p[j] + side[j] * c + up[j] * s for j in range(3)))
        rings.append(ring)
    return m.loft(rings).paint(colour).use(slot)


def spike(m, foot, tip, r, colour="iceSheet", slot="solid", sides=4):
    return tube(m, [foot, tip], [r, 0.0], sides, colour, slot)


def tined(m, points, radii, colour, tip="marrowGlow", sides=5):
    """A tine: ice, and the last of it lit."""
    a, b = points[-2], points[-1]
    cut = tuple(a[j] + (b[j] - a[j]) * 0.5 for j in range(3))
    r = radii[-1]
    tube(m, points[:-1] + [cut], radii[:-1] + [r], sides, colour)
    spike(m, cut, b, r * 1.02, tip, "flame", 4)


# --- The antlers ----------------------------------------------------------------------------

BEAM = [(0.22, -0.1, 0.0), (0.85, 0.95, -0.55), (1.85, 1.85, -0.95), (2.95, 2.65, -0.85), (3.7, 3.7, -0.45), (3.75, 4.85, 0.05), (3.2, 5.9, 0.5)]
BEAM_R = [0.3, 0.27, 0.24, 0.21, 0.17, 0.13, 0.09]
# From the beam: brow, bez, back, crown outer, crown inner, fork.
TINES = [
    ([BEAM[1], (1.15, 1.35, 0.55), (1.05, 2.1, 1.35)], [0.19, 0.15, 0.09]),
    ([BEAM[2], (2.3, 2.75, -0.15), (2.2, 3.75, 0.45)], [0.17, 0.13, 0.08]),
    ([BEAM[3], (4.1, 2.85, -1.35), (5.15, 3.6, -1.5)], [0.16, 0.13, 0.08]),
    ([BEAM[4], (4.75, 4.3, -0.4), (5.45, 5.35, -0.1)], [0.14, 0.12, 0.08]),
    ([BEAM[4], (2.85, 4.45, -0.15), (2.45, 5.4, 0.2)], [0.13, 0.11, 0.07]),
    ([BEAM[5], (4.35, 5.65, 0.1), (4.45, 6.55, 0.35)], [0.12, 0.1, 0.07]),
    ([BEAM[3], (2.35, 3.35, -0.35), (1.65, 4.3, 0.0)], [0.14, 0.12, 0.08]),
    ([(4.75, 4.3, -0.4), (5.6, 4.35, -0.75), (6.1, 4.95, -0.8)], [0.12, 0.1, 0.07]),
]


@piece("orrowen-antlers")
def antlers(m, v):
    """As wide as a house, white as birches in rime, each tip with a small cold light."""
    for s in (-1, 1):
        with m.group() as side:
            tined(m, BEAM, BEAM_R, "snow", sides=6)
            for i, (points, radii) in enumerate(TINES):
                tined(m, points, radii, "iceSheet" if i % 2 else "snow")
            # Knots at the foot, and icicles under the beams.
            m.lathe([(0.42, -0.1), (0.46, 0.06), (0.3, 0.2)], 6).tilt(z=-30).at(0.3, -0.06, 0).paint("iceBlue")
            for (x, y, z), long in (((1.4, 1.2, -0.75), 0.6), ((2.4, 2.05, -0.9), 0.85), ((3.3, 2.95, -0.7), 0.6), ((4.0, 2.6, -1.3), 0.5), ((4.6, 3.95, -0.4), 0.45)):
                spike(m, (x, y, z), (x, y - long, z), 0.09, "iceBlue")
        side.scale(s, 1, 1)


# --- The head -------------------------------------------------------------------------------


def ring8(z, half, top, foot, brow=0.62):
    """An eight-cornered slice of the head, flat on top and narrow below."""
    mid = (top + foot) / 2
    return [
        (-half * brow, top, z), (half * brow, top, z), (half, mid + (top - mid) * 0.45, z), (half * 0.96, mid - (mid - foot) * 0.35, z),
        (half * 0.5, foot, z), (-half * 0.5, foot, z), (-half * 0.96, mid - (mid - foot) * 0.35, z), (-half, mid + (top - mid) * 0.45, z),
    ]


@piece("orrowen-head")
def head(m, v):
    """A stag's, longer than a boat, the hide like night under ice and a white blaze down it."""
    slices = [(-0.8, 0.66, 0.72, -0.85), (-0.2, 0.78, 0.95, -0.72), (0.4, 0.74, 0.88, -0.5), (0.9, 0.5, 0.6, -0.46), (1.5, 0.37, 0.4, -0.42), (2.05, 0.35, 0.24, -0.42)]
    m.loft([ring8(*one) for one in slices]).paint("nightIce")
    m.loft([ring8(2.05, 0.38, 0.26, -0.44), ring8(2.4, 0.36, 0.14, -0.4), ring8(2.55, 0.22, 0.0, -0.3)]).paint("iceBlack")
    # The jaw, a little open, with breath behind the teeth.
    m.loft([ring8(0.5, 0.42, -0.5, -0.78), ring8(1.5, 0.26, -0.5, -0.72), ring8(2.2, 0.2, -0.52, -0.66)]).paint("nightIceDark")
    m.box(0.36, 0.09, 1.1).at(0, -0.56, 1.5).paint("marrowGlow").use("flame")
    # The blaze: snow that has lain there since he was a calf.
    blaze = [(-0.1, 0.2, 0.97), (0.42, 0.36, 0.9), (0.92, 0.26, 0.63), (1.5, 0.2, 0.43), (2.1, 0.25, 0.27)]
    m.loft([[(-w, y - 0.12, z), (w, y - 0.12, z), (w * 0.8, y + 0.07, z), (-w * 0.8, y + 0.07, z)] for z, w, y in blaze]).paint("snow")
    for s in (-1, 1):
        with m.group() as side:
            # A brow that throws a shadow, and an eye like a lamp in a window.
            m.loft([[(0.42, 0.62, 0.95), (0.78, 0.5, 0.72), (0.86, 0.62, 0.2), (0.5, 0.9, 0.2)], [(0.44, 0.76, 0.98), (0.84, 0.62, 0.74), (0.9, 0.76, 0.18), (0.52, 1.0, 0.18)]]).paint("iceDeep")
            m.loft([[(0.52, 0.18, 0.95), (0.76, 0.16, 0.6), (0.78, 0.52, 0.5), (0.54, 0.5, 0.92)], [(0.6, 0.18, 1.0), (0.84, 0.16, 0.62), (0.85, 0.5, 0.52), (0.61, 0.48, 0.96)]]).paint("voidBlack")
            m.loft([[(0.62, 0.24, 0.96), (0.8, 0.22, 0.66), (0.81, 0.42, 0.6), (0.63, 0.42, 0.93)], [(0.68, 0.25, 0.99), (0.88, 0.24, 0.68), (0.88, 0.4, 0.62), (0.69, 0.4, 0.96)]]).paint("lantern").use("flame")
            # Cheek, nostril, and an ear that hears everything on the lake.
            m.loft([[(0.6, -0.1, 0.85), (0.72, -0.15, -0.1), (0.62, -0.62, 0.0), (0.46, -0.46, 0.8)], [(0.68, -0.14, 0.7), (0.84, -0.18, 0.0), (0.72, -0.56, 0.1), (0.56, -0.44, 0.7)]]).paint("iceDeep")
            m.box(0.12, 0.12, 0.16).at(0.27, -0.04, 2.42).paint("marrowGlow").use("flame")
            m.loft([[(0.62, 0.62, -0.32), (0.72, 0.84, -0.22), (0.6, 0.86, -0.5)], [(1.35, 0.78, -0.45), (1.42, 1.18, -0.3), (1.3, 1.02, -0.72)], [(2.05, 1.05, -0.75)] * 3]).paint("nightIceLight")
            m.loft([[(0.8, 0.72, -0.2), (0.86, 0.86, -0.16), (0.84, 0.74, -0.26)], [(1.36, 0.88, -0.3), (1.42, 1.1, -0.24), (1.36, 0.94, -0.42)], [(1.9, 1.04, -0.62)] * 3]).paint("snow")
            # The beard.
            for z, long in ((0.7, 0.75), (1.05, 0.55), (0.35, 0.95)):
                spike(m, (0.2, -0.68, z), (0.24, -0.68 - long, z - 0.12), 0.13, "iceSheet")
        side.scale(s, 1, 1)
    spike(m, (0, -0.68, 0.55), (0, -1.95, 0.35), 0.17, "snow")
    # Snow between the antlers, and a forelock of it.
    m.ball(0.42, 1).scale(1.25, 0.6, 1.0).at(0, 0.72, -0.25).paint("snow")
    for x, tall in ((-0.24, 0.5), (0.0, 0.75), (0.24, 0.5)):
        spike(m, (x, 0.95, 0.05), (x * 1.6, 0.95 + tall, 0.35), 0.13, "iceSheet")


# --- The neck, the chest and the forelegs ------------------------------------------------------


@piece("orrowen-neck", 2)
def neck(m, v):
    """One length of it, along z with the head's end at +z. Snow hangs from it in a mane."""
    ring = lambda z, w, h: [(w * math.cos((i + 0.5) / 8 * math.tau), h * math.sin((i + 0.5) / 8 * math.tau), z) for i in range(8)]
    m.loft([ring(-0.62, 0.9, 1.0), ring(0.0, 0.86, 0.96), ring(0.62, 0.78, 0.88)]).paint("nightIce" if v else "nightIceDark")
    # Five locks to a side, longest at the throat, each lying over the next.
    for s in (-1, 1):
        for i, (deg, long, wide, colour) in enumerate(((-86, 1.5, 0.34, "snow"), (-58, 1.25, 0.34, "iceSheet"), (-28, 0.95, 0.34, "snow"), (4, 0.7, 0.3, "iceBlue"), (72, 0.75, 0.24, "iceSheet"))):
            a = math.radians(deg + (7 if v else -4))
            x, y = math.cos(a) * 0.86, math.sin(a) * 0.94
            dx, dy = math.cos(a) * 0.35, (math.sin(a) * 0.35 - 0.75) if deg < 60 else math.sin(a) * 0.75
            z = 0.36 - (i % 2) * 0.22
            m.loft([[(s * (x - 0.06), y, z - wide), (s * (x + 0.08), y, z), (s * (x - 0.06), y, z + wide * 0.7), (s * (x - 0.16), y, z)],
                    [(s * (x + dx * long * 0.6), y + dy * long * 0.55, z - wide * 0.9 - 0.12), (s * (x + dx * long * 0.6 + 0.09), y + dy * long * 0.55, z - 0.1), (s * (x + dx * long * 0.6), y + dy * long * 0.55, z + wide * 0.3), (s * (x + dx * long * 0.6 - 0.1), y + dy * long * 0.55, z - 0.1)],
                    [(s * (x + dx * long), y + dy * long, z - 0.45)] * 4]).paint(colour)


@piece("orrowen-chest")
def chest(m, v):
    """It rises out of the water like the bow of a ship, and through its ribs one sees the light."""
    ring = lambda y, w, d, z=0.0: [(w * math.cos((i + 0.5) / 10 * math.tau), y, z + d * math.sin((i + 0.5) / 10 * math.tau)) for i in range(10)]
    m.loft([ring(-2.2, 1.7, 1.5, -0.4), ring(-0.2, 2.1, 1.8, -0.2), ring(1.3, 2.2, 1.85), ring(2.6, 1.75, 1.55, 0.05), ring(3.6, 1.15, 1.1, 0.1), ring(4.3, 0.85, 0.85, 0.15)]).paint("nightIceDark")
    # The hollow, and the ribs over it.
    m.loft([[(-1.15, 0.1, 1.2), (1.15, 0.1, 1.2), (0.8, 2.7, 1.1), (-0.8, 2.7, 1.1)], [(-1.0, 0.25, 1.92), (1.0, 0.25, 1.92), (0.62, 2.45, 1.68), (-0.62, 2.45, 1.68)]]).paint("voidBlack")
    for i in range(5):
        y = 0.35 + i * 0.5
        out = 2.28 - i * 0.1
        half = 1.28 - i * 0.13
        for s in (-1, 1):
            tube(m, [(s * (half + 0.42), y - 0.28, 1.2 - i * 0.05), (s * half, y, out - 0.32), (s * half * 0.52, y + 0.2, out), (s * 0.12, y + 0.26, out + 0.06)], [0.15, 0.16, 0.14, 0.1], 4, "ice" if i % 2 else "iceSheet")
    tube(m, [(0, 0.3, 2.34), (0, 1.5, 2.26), (0, 2.75, 1.9)], [0.12, 0.13, 0.16], 4, "snow")
    # A mantle of snow over the shoulders, in long locks.
    for k in range(9):
        for s in (-1, 1):
            # From the edge of the ribs round to the back, and none before the light.
            back = k / 8
            top = 3.05 + back * 0.4
            long = 1.9 - back * 0.5 + (k % 2) * 0.35
            x, z = math.cos(math.radians(38 - k * 15.5)) * 1.5 * s, 0.1 + math.sin(math.radians(38 - k * 15.5)) * 1.4
            nx, nz = x / 1.5, (z - 0.1) / 1.4
            tx, tz = -nz, nx
            w = 0.36
            m.loft([[(x * 0.8 - tx * w, top + 0.35, z * 0.8 - tz * w), (x * 0.8 + tx * w, top + 0.35, z * 0.8 + tz * w), (x * 1.05 + tx * w, top, z * 1.05 + tz * w), (x * 1.05 - tx * w, top, z * 1.05 - tz * w)],
                    [(x * 1.22 - tx * w * 0.9, top - long * 0.5, z * 1.22 - tz * w * 0.9), (x * 1.22 + tx * w * 0.9, top - long * 0.5, z * 1.22 + tz * w * 0.9), (x * 1.45 + tx * w * 0.8, top - long * 0.55, z * 1.45 + tz * w * 0.8), (x * 1.45 - tx * w * 0.8, top - long * 0.55, z * 1.45 - tz * w * 0.8)],
                    [(x * 1.52, top - long, z * 1.52)] * 4]).paint(("snow", "iceSheet", "snow", "iceBlue")[k % 4])
    # Where it leaves the water its hide has frozen into scales.
    for i in range(10):
        a = (i + 0.5) / 10 * math.tau
        if math.sin(a) > 0.75:
            continue
        with m.group() as scale:
            m.loft([[(-0.5, 0.9, 0.02), (0.5, 0.9, 0.02), (0.5, 0.9, 0.14), (-0.5, 0.9, 0.14)], [(-0.42, 0.2, 0.1), (0.42, 0.2, 0.1), (0.42, 0.2, 0.26), (-0.42, 0.2, 0.26)], [(0, -0.25, 0.12)] * 4]).paint("iceDeep" if i % 2 else "nightIceLight")
        scale.turn(90 - math.degrees(a)).at(math.cos(a) * 2.02, 0.0, -0.15 + math.sin(a) * 1.76)


@piece("orrowen-heart")
def heart(m, v):
    """The one light: a lantern flame as tall as a child, gone round with small sparks."""
    m.lathe([(0.0, -0.62), (0.42, -0.36), (0.58, 0.02), (0.42, 0.42), (0.14, 0.82), (0.0, 1.05)], 8).paint("lantern").use("flame")
    m.lathe([(0.0, -0.4), (0.34, -0.12), (0.36, 0.14), (0.0, 0.62)], 6).scale(1, 1, 1.75).at(0, 0, 0).paint("sparkWhite").use("flame")
    for i in range(5):
        a = i / 5 * math.tau
        m.box(0.16, 0.16, 0.16).tilt(z=45).at(math.cos(a) * 0.86, 0.1 + math.sin(a) * 0.78, 0.2).paint("windowLit").use("flame")


@piece("orrowen-leg", 2)
def leg(m, v):
    """A foreleg from the shoulder, bent over the edge of the ice, with a hoof like the foot of a lamp post."""
    s = -1 if v else 1
    with m.group() as whole:
        tube(m, [(-0.2, 0.3, -0.5), (0.35, 0.45, 0.6), (0.6, 0.75, 1.9)], [0.72, 0.62, 0.4], 6, "nightIce")
        tube(m, [(0.6, 0.8, 1.85), (0.55, -0.1, 2.75), (0.4, -1.0, 3.3)], [0.4, 0.27, 0.26], 6, "iceDeep")
        m.ball(0.42, 1).at(0.6, 0.36, 1.92).paint("nightIceLight")
        tube(m, [(0.4, -0.95, 3.3), (0.38, -1.42, 3.55)], [0.3, 0.44], 6, "voidBlack")
        # Feathers of ice over the hoof, and a ruff at the elbow.
        for k in range(5):
            a = math.radians(-70 + k * 62)
            x, z = math.sin(a) * 0.32, math.cos(a) * 0.32
            spike(m, (0.42 + x * 0.6, -0.62, 3.2 + z * 0.6), (0.42 + x * 1.9, -1.3, 3.35 + z * 1.7), 0.17, "snow" if k % 2 else "iceSheet")
        for k, long in enumerate((0.9, 1.2, 0.8)):
            spike(m, (0.1 + k * 0.2, 0.35, 0.3 + k * 0.45), (0.25 + k * 0.2, 0.35 - long, 0.1 + k * 0.45), 0.26, ("snow", "iceSheet", "snow")[k])
    whole.scale(s, 1, 1)


@piece("orrowen-tail")
def tail(m, v):
    """What comes up on the far side of the lake, and belongs to the same animal."""
    tube(m, [(0, -2.0, 0), (0, 0.4, 0.1), (0, 2.0, 0.3)], [0.85, 0.6, 0.3], 7, "nightIce")
    for lean, long, wide, colour in ((-66, 2.7, 0.5, "iceBlue"), (-36, 3.5, 0.55, "iceSheet"), (-9, 2.8, 0.5, "snow"), (9, 2.8, 0.5, "iceBlue"), (36, 3.5, 0.55, "iceSheet"), (66, 2.7, 0.5, "snow")):
        with m.group() as fin:
            flat = lambda y, w: [(-w, y, -0.07), (w, y, -0.07), (w, y, 0.07), (-w, y, 0.07)]
            m.loft([flat(0, 0.16), flat(long * 0.62, wide), [(0, long, 0)] * 4]).paint(colour)
            m.box(0.09, long * 0.8, 0.2).at(0, 0.1, 0).paint("nightIceLight")
        fin.tilt(z=lean).at(0, 1.75, 0.3)


# --- What it leaves on the ice ---------------------------------------------------------------


def broken(m, radius, count, tall, seed=0):
    """Slabs of the floor pushed up round something that came through it."""
    for i in range(count):
        a = (i + 0.3 * math.sin(i * 2.7 + seed)) / count * math.tau
        r = radius * (0.9 + 0.2 * math.sin(i * 5.1 + seed))
        w, h = 0.55 + 0.2 * math.sin(i * 3.3), tall * (0.8 + 0.35 * math.sin(i * 1.9 + seed))
        with m.group() as slab:
            m.loft([[(-w / 2, 0, -0.1), (w / 2, 0, -0.1), (w / 2, 0, 0.1), (-w / 2, 0, 0.1)], [(-w * 0.34, h, -0.08), (w * 0.2, h * 1.15, -0.08), (w * 0.2, h * 1.15, 0.08), (-w * 0.34, h, 0.08)]]).paint("iceSheet" if i % 2 else "iceBlue")
        slab.tilt(x=38).turn(math.degrees(a)).at(math.sin(a) * r, -0.05, math.cos(a) * r)


@piece("orrowen-tree", 4, "ground")
def tree(m, v):
    """One of the wood: a branch of antler as tall as a house door and more, that broke up through the floor and stayed."""
    turn = (0, 1, -1, 0.4)[v]
    tall = (3.6, 4.1, 3.3, 3.9)[v]
    k = tall / 3.9
    trunk = [(0, -0.15, 0), (0.12 * turn, 0.9 * k, 0.05), (-0.2 * turn + 0.1, 1.8 * k, 0), (0.15 + 0.3 * turn, 2.8 * k, 0.1), (0.5 * turn + 0.1, 3.9 * k, 0)]
    tined(m, trunk, [0.34, 0.27, 0.2, 0.14, 0.09], "snow", sides=6)
    arms = (((1, 1), (1.0, 1.35, 0.25), (1.35, 2.35, 0.4)), ((2, -1), (0.95, 2.2, -0.2), (1.15, 3.2, -0.1)), ((3, 1), (0.8, 3.15, 0.15), (0.95, 3.85, 0.2)), ((1, -1), (0.75, 1.2, 0.5), (1.0, 1.95, 0.85)))
    for i, ((at, side), mid, end) in enumerate(arms[: 4 if v != 2 else 3]):
        s = side if v % 2 == 0 else -side
        foot = trunk[at]
        tined(m, [foot, (foot[0] + s * mid[0] * 0.8, mid[1] * k, mid[2]), (foot[0] + s * end[0], end[1] * k, end[2])], [0.18, 0.13, 0.08], "iceSheet" if i % 2 else "snow", sides=4)
        if i < 3:
            x = foot[0] + s * mid[0] * 0.8
            spike(m, (x, mid[1] * k, mid[2]), (x, mid[1] * k - 0.5, mid[2]), 0.1, "iceBlue")
    broken(m, 0.55, 7, 0.55, v)


@piece("orrowen-tines", 2, "ground")
def tines(m, v):
    """The points of its antlers, coming up all at once under somebody's feet."""
    for i in range(9):
        a = i * 2.39996 + v
        r = 0.0 if i == 0 else 0.45 + (i % 4) * 0.36
        x, z = math.sin(a) * r, math.cos(a) * r
        tall = 2.5 - r * 0.9 + (i % 3) * 0.25
        foot, mid, tip = (x, -0.1, z), (x * 1.08, tall * 0.6, z * 1.08), (x * 1.25, tall, z * 1.25)
        tube(m, [foot, mid], [0.2, 0.13], 5, "snow" if i % 2 else "iceSheet")
        spike(m, mid, tip, 0.13, "marrowGlow", "flame", 5)
    broken(m, 1.55, 9, 0.5, v)


@piece("orrowen-shard", 4, "ground")
def shard(m, v):
    """A piece of the floor: it flies, or floats about where a plate has gone."""
    outline = (((-0.6, -0.3), (0.3, -0.5), (0.7, 0.1), (0.1, 0.55), (-0.5, 0.35)), ((-0.35, -0.55), (0.4, -0.3), (0.3, 0.45), (-0.3, 0.4)), ((-0.8, -0.2), (-0.1, -0.45), (0.75, -0.25), (0.6, 0.3), (-0.45, 0.4)), ((-0.3, -0.3), (0.35, -0.2), (0.05, 0.4)))[v]
    m.loft([[(x * 0.92, 0, z * 0.92) for x, z in outline], [(x, 0.17, z) for x, z in outline]]).paint("iceBlue")
    m.loft([[(x, 0.16, z) for x, z in outline], [(x * 0.94, 0.22, z * 0.94) for x, z in outline]]).paint("snow")


@piece("orrowen-ridge", 3, "ground")
def ridge(m, v):
    """The edge of the floor it takes: ice pushed up in a low ring, that anybody steps over."""
    for i in range(5):
        x = -1.35 + i * 0.68
        tall = 0.34 + 0.2 * math.sin(i * 2.1 + v * 1.7)
        with m.group() as one:
            m.pyramid(0.6, tall + 0.18, 0.34).paint(("iceSheet", "snow", "iceBlue")[(i + v) % 3])
        one.tilt(x=(-24, 18, -10, 26, -16)[i], z=(i * 37 + v * 20) % 30 - 15).at(x, -0.04, 0.1 * math.sin(i * 1.7 + v))
    if v == 1:
        m.box(0.12, 0.3, 0.12).tilt(z=8).at(0.35, 0.05, 0.05).paint("marrowGlow").use("flame")


@piece("orrowen-lamp")
def lamp(m, v):
    """The light of somebody's lantern, as it hangs in the antlers at the end. Its origin is the hook."""
    m.box(0.05, 0.3, 0.05).at(0, -0.3, 0).paint("iron")
    m.box(0.36, 0.06, 0.36).at(0, -0.36, 0).paint("iron")
    m.box(0.3, 0.42, 0.3).at(0, -0.78, 0).paint("lantern").use("flame")
    m.box(0.36, 0.06, 0.36).at(0, -0.84, 0).paint("iron")


# --- What players keep ------------------------------------------------------------------------


@rod("orrowen-rod")
def listening_bough(m, v):
    """A tine of antler for a shaft, with buds of ice on it, and one small lamp hung where the hand is."""
    shaft(m, 0.064, 0.045, ["snow", "iceSheet", "snow", "ice", "snow", "iceSheet", "snow"], pieces=7, sides=5)
    # Two short tines that look ahead, and buds along the rest.
    for s, z, long in ((1, 0.5, 0.34), (-1, 0.86, 0.28), (1, 1.2, 0.2)):
        tube(m, [(0, 0.02, z), (s * long * 0.55, 0.12, z + long * 0.35), (s * long * 0.7, 0.24, z + long * 0.9)], [0.045, 0.038, 0.03], 4, "iceSheet")
        spike(m, (s * long * 0.7, 0.24, z + long * 0.9), (s * long * 0.6, 0.34, z + long * 1.35), 0.034, "marrowGlow", "flame")
    for i, z in enumerate((0.34, 0.7, 1.04, 1.4, 1.62)):
        m.box(0.07, 0.07, 0.07).at((-0.05, 0.05)[i % 2], 0.03, z).paint("springPale" if i % 2 else "marrowGlow").use("flame")
    # The crown of the antler, seen from either side: it forks as the old bull's does, and its points are lit.
    for side, z, long in ((1, 1.02, 1.0), (-1, 1.16, 0.85)):
        knee, top = (z + 0.16, side * 0.2 * long), (z + 0.2, side * 0.44 * long)
        stick(m, (z, 0), knee, "snow", 0.062, 0.055)
        stick(m, knee, top, "iceSheet", 0.055, 0.046)
        stick(m, knee, (z + 0.46, side * 0.34 * long), "iceSheet", 0.05, 0.046)
        stick(m, (z + 0.07, side * 0.09 * long), (z - 0.1, side * 0.3 * long), "snow", 0.05, 0.046)
        for pz, py in (top, (z + 0.48, side * 0.35 * long), (z - 0.11, side * 0.31 * long)):
            m.box(0.1, 0.1, 0.1).at(0, py - 0.05, pz).paint("marrowGlow").use("glow")
    grip(m, "nightIce", 0.062)
    for z in (-0.2, 0.02):
        ring_on(m, z, "snow", 0.074, 0.05)
    m.lathe([(0.1, 0), (0.12, 0.05), (0.05, 0.1)], 6).tilt(x=-90).at(0, 0, BUTT + 0.08).paint("iceBlue")
    # The lamp, in a cage of two ribs.
    m.ball(0.1, 1).at(0, -0.29, 0.24).paint("lantern").use("glow")
    for x in (-0.11, 0.11):
        m.box(0.03, 0.2, 0.05).at(x, -0.28, 0.24).paint("iceSheet")
    m.box(0.25, 0.035, 0.07).at(0, -0.09, 0.24).paint("nightIceLight")
    m.box(0.25, 0.035, 0.07).at(0, -0.3, 0.24).paint("nightIceLight")
    m.ball(0.04, 1).at(0, -0.045, TIP - 0.04).paint("marrowGlow").use("flame")


@model("bobber-lit-antlers", "bobbers", variants=2, sits="water")
def lit_antlers(m, v):
    """A small dark head at rest with its chin on the water. From a bite on it looks up, and a lamp hangs lit in its antlers."""
    m.lathe([(0.0, -0.16), (0.17, -0.06), (0.19, 0.04), (0.0, 0.1)], 8).paint("iceDeep")
    lift = 0.12 if v else 0.0
    with m.group() as face:
        m.loft([[(-0.11, -0.09, -0.12), (0.11, -0.09, -0.12), (0.11, 0.11, -0.12), (-0.11, 0.11, -0.12)], [(-0.1, -0.08, 0.06), (0.1, -0.08, 0.06), (0.09, 0.08, 0.06), (-0.09, 0.08, 0.06)], [(-0.06, -0.07, 0.24), (0.06, -0.07, 0.24), (0.05, 0.02, 0.24), (-0.05, 0.02, 0.24)]]).paint("nightIce")
        m.box(0.07, 0.03, 0.3).at(0, 0.055, 0.05).paint("snow")
        for s in (-1, 1):
            m.box(0.04, 0.05, 0.05).at(s * 0.095, 0.02, 0.05).paint("lantern").use("flame" if v else "solid")
            tube(m, [(s * 0.05, 0.1, -0.08), (s * 0.2, 0.26, -0.12), (s * 0.24, 0.46, -0.08)], [0.036, 0.034, 0.03], 4, "snow")
            tube(m, [(s * 0.2, 0.26, -0.12), (s * 0.34, 0.36, -0.1)], [0.032, 0.028], 4, "iceSheet")
            tube(m, [(s * 0.14, 0.2, -0.1), (s * 0.12, 0.36, 0.02)], [0.032, 0.026], 4, "iceSheet")
        if v:
            m.box(0.09, 0.11, 0.09).at(0, 0.24, -0.08).paint("lantern").use("flame")
            m.box(0.3, 0.03, 0.03).at(0, 0.35, -0.08).paint("iron")
    face.tilt(x=-28 if v else 8).at(0, 0.12 + lift, 0)


@decor("hart-under-glass")
def hart_under_glass(m, v):
    """Orrowen as one first sees it: a pane of ice, two antlers through it, and below it the light, which shines out at the foot."""
    m.lathe([(0.78, 0), (0.84, 0.1), (0.7, 0.16)], 9).paint("nightIceDark")
    m.lathe([(0.0, 0.14), (0.24, 0.18), (0.3, 0.32), (0.18, 0.46), (0.0, 0.52)], 8).paint("lantern").use("flame")
    for i in range(6):
        a = (i + 0.5) / 6 * math.tau
        tube(m, [(math.sin(a) * 0.62, 0.14, math.cos(a) * 0.62), (math.sin(a) * 0.5, 0.4, math.cos(a) * 0.5), (math.sin(a) * 0.66, 0.66, math.cos(a) * 0.66)], [0.05, 0.045, 0.05], 4, "iceSheet")
    m.lathe([(0.74, 0.62), (0.8, 0.68), (0.72, 0.74)], 9).paint("iceBlue")
    m.lathe([(0.6, 0.735), (0.6, 0.76)], 9).paint("snow")
    with m.group() as small:
        for s in (-1, 1):
            with m.group() as side:
                tube(m, BEAM, [r * 1.5 for r in BEAM_R], 4, "snow")
                for points, radii in TINES[:4]:
                    tube(m, points, [r * 1.5 for r in radii], 4, "iceSheet")
            side.scale(s, 1, 1)
    small.scale(0.13).at(0, 0.74, 0)
    m.ball(0.12, 1).scale(1.1, 0.5, 0.9).at(0, 0.72, 0).paint("nightIce")


@decor("winter-wood")
def winter_wood(m, v):
    """Five small trees of antler on a bank of snow, and a hole that somebody sawed between them."""
    m.lathe([(0.86, 0), (0.8, 0.12), (0.5, 0.2)], 9).paint("snow")
    m.lathe([(0.2, 0.19), (0.2, 0.215)], 8).at(0.1, 0, 0.34).paint("iceBlack")
    for i, (x, z, tall) in enumerate(((-0.45, -0.2, 0.85), (0.02, -0.42, 1.1), (0.46, -0.14, 0.75), (-0.2, 0.2, 0.55), (0.56, 0.3, 0.45))):
        tube(m, [(x, 0.12, z), (x + 0.04, tall * 0.55, z), (x - 0.03, tall, z)], [0.055, 0.045, 0.035], 4, "iceSheet" if i % 2 else "ice")
        for s in (-1, 1):
            tube(m, [(x + 0.02, tall * (0.42 + 0.12 * s), z), (x + s * 0.17, tall * (0.66 + 0.1 * s), z + 0.05), (x + s * 0.2, tall * (0.86 + 0.1 * s), z + 0.05)], [0.04, 0.035, 0.03], 4, "snow")
        m.ball(0.035, 1).at(x - 0.03, tall - 0.02, z).paint("marrowGlow").use("flame")
