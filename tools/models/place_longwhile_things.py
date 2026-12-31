"""
What stands on Longwhile (task 5.141): the hour stones, the great lever, the clocks that disagree,
the barns of the Threshing Floor, and whatever grows. See `place_longwhile.py` for the `while...`
colours, which take on the season of the spot that a thing stands on.
"""

import math

from kit import model
from near_kit import ring
from overgrown import Faces, dice
from place_longwhile import LAWN, SHAPE

STONE = ("ivoryLight", "ivory", "ivoryCool", "ivoryDark")
LEAF = ("whileLeafDeep", "whileLeaf", "whileLeafPale")


def thing(name, variants=1, sits="ground", group="islet-longwhile"):
    return model(name, group, variants, sits)


def disc(m, x, y, z, size, deep, sides=16, tilt=0.0):
    """A round plate that stands up and looks towards +z, leaning back by `tilt` degrees."""
    s, c = math.sin(math.radians(tilt)), math.cos(math.radians(tilt))
    turn = lambda p, q, w: (x + p, y + q * c + w * s, z - q * s + w * c)
    return m.loft([[turn(p, q, w) for p, q in ring(size, sides)] for w in (-deep / 2, deep / 2)])


def marks(m, x, y, z, size, count=12, colour="nightIceDark", tilt=0.0, wide=0.06):
    faces = Faces()
    s, c = math.sin(math.radians(tilt)), math.cos(math.radians(tilt))
    turn = lambda r, a: (x + r * math.sin(a), y + r * math.cos(a) * c, z - r * math.cos(a) * s)
    for i in range(count):
        a, w = i / count * math.tau, wide / size
        faces.add(colour, [turn(size * 0.74, a - w), turn(size * 0.93, a - w), turn(size * 0.93, a + w), turn(size * 0.74, a + w)], (0, s, c))
    faces.put(m)


def pointer(m, x, y, z, long, wide, hour, colour="nightIceDark", tilt=0.0):
    """A hand of a clock that nobody moves."""
    a = hour / 12 * math.tau
    s, c = math.sin(math.radians(tilt)), math.cos(math.radians(tilt))
    turn = lambda p, q: (x + p, y + q * c, z - q * s)
    u, w = (math.sin(a), math.cos(a)), (math.cos(a), -math.sin(a))
    faces = Faces()
    faces.add(colour, [turn(-w[0] * wide, -w[1] * wide), turn(u[0] * long, u[1] * long), turn(w[0] * wide, w[1] * wide)], (0, s, c))
    faces.put(m)


# --- What grows ------------------------------------------------------------------------------------


@thing("while-tree", 4)
def tree(m, v):
    """
    The trees of all four quarters: a broad one, one that the wind has leant, a tall one in storeys,
    and a pair. In spring they are in flower, in winter under snow, and never bare.
    """
    crowns = (
        (((0, 0, 0, 0.36), (0.12, 1.5, 0, 0.26), (0, 2.9, 0, 0.17)), ((0, 2.5, 0, 1.55), (1.35, 2.35, 0.35, 1.1), (-1.35, 2.5, -0.1, 1.15), (0.25, 2.2, 1.2, 1.0), (-0.3, 3.7, -0.2, 1.05), (0.75, 3.35, 0.35, 0.85))),
        (((0, 0, 0, 0.3), (0.5, 1.4, 0, 0.22), (1.3, 2.5, 0, 0.14)), ((1.2, 2.3, 0, 1.25), (2.3, 2.5, 0.2, 0.85), (0.2, 2.75, -0.1, 0.8), (1.5, 2.0, 0.9, 0.75), (1.5, 3.3, -0.1, 0.8))),
        (((0, 0, 0, 0.3), (0, 2.4, 0, 0.2), (0.1, 4.4, 0, 0.1)), ((0, 1.5, 0, 1.35), (0.15, 2.75, 0.1, 1.1), (0.05, 3.9, 0, 0.85), (0.1, 4.85, 0, 0.55))),
        (((0, 0, 0, 0.26), (-0.5, 1.4, 0.1, 0.2), (-0.8, 2.6, 0.1, 0.13)), ((-0.9, 2.2, 0.1, 1.2), (-1.7, 2.2, 0.3, 0.75), (-0.8, 3.2, 0, 0.8), (1.1, 1.6, -0.3, 0.95), (1.5, 2.2, -0.2, 0.65))),
    )[v]
    trunk, balls = crowns
    for (ax, ay, az, ar), (bx, by, bz, br) in zip(trunk, trunk[1:]):
        m.loft([[(ax + p, ay, az + q) for p, q in ring(ar, 7)], [(bx + p, by, bz + q) for p, q in ring(br, 7)]]).paint("post")
    if v == 3:
        m.loft([[(p, 0.2, q) for p, q in ring(0.16, 6)], [(1.1 + p, 2.0, -0.3 + q) for p, q in ring(0.1, 6)]]).paint("post")
    for k in range(3):
        a = k * 2.1 + v
        m.loft([[(0.34 * math.cos(a) + p, -0.02, 0.34 * math.sin(a) + q) for p, q in ring(0.2, 5)], [(0.12 * math.cos(a) + p, 0.55, 0.12 * math.sin(a) + q) for p, q in ring(0.06, 5)]]).paint("post")
    faces = Faces()
    for i, (x, y, z, r) in enumerate(balls):
        # A dark ball with a lighter cap on it: from above that is a crown with light on it.
        m.ball(r).roughen(0.07).scale(1.06, 0.8, 1.06).turn(i * 47 + v * 20).at(x, y - 0.2, z).paint(LEAF[i % 2]).use("leaves")
        m.ball(r * 0.76).roughen(0.08).scale(1.08, 0.62, 1.08).turn(i * 31).at(x - 0.08 * r, y + r * 0.62, z - 0.12 * r).paint("whileLeafPale" if i % 3 != 1 else "whileLeaf").use("leaves")
        for k in range(5):
            a, up = dice(i, k, v) * math.tau, 0.3 + 0.8 * dice(k, i, v)
            px, py, pz = x + r * math.cos(a) * 0.98, y - 0.2 + r * up, z + r * math.sin(a) * 0.98
            s = 0.15 + 0.1 * dice(k, i, 4)
            faces.add(("whileBloom", "whileBloomTwo", "whileLeafPale")[k % 3], [(px - s, py, pz + s * 0.5), (px + s * 0.3, py - s, pz + s * 0.6), (px + s, py + s * 0.2, pz), (px, py + s, pz - s * 0.4)], (math.cos(a), 0.7, math.sin(a)))
    faces.put(m, "leaves")
    # What has come down lies round the foot.
    for k in range(5):
        a, r = dice(k, v, 7) * math.tau, 0.8 + 1.1 * dice(k, v, 8)
        m.rock(0.3 + 0.22 * dice(k, v, 9), 0.2, 1).scale(1.5, 0.24, 1.1).turn(k * 71).at(r * math.cos(a), 0, r * math.sin(a)).paint("whileDrift")


@thing("while-bush", 3)
def bush(m, v):
    for i, (x, z, r) in enumerate((((0, 0, 0.62), (0.56, 0.16, 0.42), (-0.5, 0.2, 0.44)), ((0, 0, 0.5), (0.4, -0.2, 0.36)), ((0, 0, 0.74), (0.5, 0.42, 0.42), (-0.56, -0.1, 0.5), (0.1, -0.5, 0.4)))[v]):
        m.rock(r, 0.16, 1).scale(1.05, 0.95, 1.05).turn(i * 53).at(x, 0, z).paint(LEAF[i % 2]).use("leaves")
        m.rock(r * 0.72, 0.16, 1).scale(1.05, 0.6, 1.05).turn(i * 37).at(x - 0.04, r * 0.52, z - 0.05).paint("whileLeafPale").use("leaves")
    faces = Faces()
    for k in range(6 + v * 2):
        a, r = dice(k, v, 11) * math.tau, 0.3 + 0.4 * dice(k, v, 12)
        x, z, s = r * math.cos(a), r * math.sin(a), 0.1
        faces.add(("whileBloom", "whileBloomTwo")[k % 2], [(x - s, 0.6, z + s), (x + s, 0.6, z + s), (x + s, 0.72, z - s), (x - s, 0.72, z - s)], (0, 1, 0.4))
    faces.put(m, "leaves")


@thing("while-meadow", 4)
def meadow(m, v):
    """A handful of whatever is out: blades with heads on them."""
    faces = Faces()
    for k in range(9 + v):
        a, r = k * 2.4 + v, 0.12 + 0.55 * dice(k, v, 14)
        x, z, high, lean = r * math.cos(a), r * math.sin(a), 0.34 + 0.4 * dice(k, v, 15), 0.2 * (dice(k, v, 16) - 0.5)
        for way in ((0.4, 0.2, 0.8), (-0.4, 0.2, -0.8)):
            faces.add(("whileTurfDeep", "whileTurfPale", "whileTurfDeep")[k % 3], [(x - 0.07, 0, z + 0.03), (x + 0.07, 0, z - 0.03), (x + lean, high, z)], way)
        if k % 2 == 0:
            s, c = 0.12 + 0.05 * dice(k, v, 17), ("whileBloom", "whileBloomTwo", "whileLeafPale")[(k // 2 + v) % 3]
            q = [(x + lean - s, high, z), (x + lean, high - 0.03, z + s), (x + lean + s, high, z), (x + lean, high + 0.08, z - s)]
            faces.add(c, q, (0, 1, 0.3))
    faces.put(m, "leaves")
    m.stands()


@thing("while-drift", 3)
def drift(m, v):
    """Petals, cut hay, leaves or snow, blown together."""
    for i, (x, z, w, d) in enumerate((((0, 0, 0.9, 0.6), (0.7, 0.25, 0.55, 0.42)), ((0, 0, 0.7, 0.5),), ((0, 0, 1.1, 0.55), (-0.8, 0.3, 0.6, 0.4), (0.7, -0.3, 0.5, 0.4)))[v]):
        m.lathe([(1, 0), (0.78, 0.13), (0.4, 0.23), (0.0, 0.26)], 9).roughen(0.05).scale(w, 1, d).turn(i * 40 + v * 25).at(x, -0.01, z).paint("whileDrift")
    for k in range(7):
        a, r = k * 0.9 + v, 0.75 + 0.6 * dice(k, v, 18)
        m.box(0.16, 0.05, 0.13).turn(k * 47).at(r * math.cos(a), 0, r * math.sin(a) * 0.7).paint(("whileDrift", "whileBloomTwo", "whileLeafPale")[k % 3])
    m.stands()


# --- The round way and the roads ----------------------------------------------------------------------


@thing("while-stone", 12)
def hour_stone(m, v):
    """One of twelve: a leaning stone as tall as two people, with its hour in brass pegs and a ring cut in it."""
    hour = v + 1
    tall, wide = 3.0 + 0.7 * dice(v, 21), 1.0 + 0.2 * dice(v, 22)
    lean = 0.22 * (dice(v, 23) - 0.5)
    rows = [[(x * wide * k + lean * y, y, z * 0.42 * k) for x, z in ((-1, -0.7), (-0.8, 1), (0.8, 1), (1, -0.7), (0.4, -1), (-0.5, -1))] for y, k in ((-0.15, 1.08), (tall * 0.4, 1.0), (tall * 0.8, 0.84), (tall, 0.56 + 0.2 * dice(v, 24)))]
    m.loft(rows).paint(("ivoryCool", "marbleLight", "ivory")[v % 3])
    cx, cy = lean * tall * 0.62, tall * 0.62
    disc(m, cx, cy, 0.4, 0.62, 0.12, 14).paint("ivoryDark")
    disc(m, cx, cy, 0.43, 0.5, 0.12, 14).paint("nightIceDark")
    for i in range(hour):
        a = (i + 1) / 12 * math.tau
        m.box(0.13, 0.13, 0.08).at(cx + 0.38 * math.sin(a), cy + 0.38 * math.cos(a) - 0.06, 0.5).paint("crownGoldLight")
    m.ball(0.09).at(cx, cy - 0.09, 0.5).paint("crownGoldLight")
    # Moss or snow on its head, and what has gathered at its foot.
    m.lathe([(0.62 * wide, 0), (0.5 * wide, 0.12), (0, 0.22)], 8).scale(1, 1, 0.6).at(lean * tall, tall - 0.05, 0).paint("whileDrift")
    for i, (x, z, r) in enumerate(((-0.9, 0.5, 0.36), (0.8, 0.6, 0.3), (0.2, -0.7, 0.34))):
        m.rock(r, 0.2, 1).scale(1.3, 0.7, 1).turn(i * 60 + v * 13).at(x, 0, z).paint(("whileTurfDeep", "whileDrift", "whileBank")[(i + v) % 3])
    m.stands(2.2, 1.0)


@thing("while-lamp")
def lamp(m, v):
    """An hourglass of light on a stem of brass and blue."""
    m.lathe([(0.34, 0), (0.3, 0.2), (0.14, 0.34)], 8).paint("ivoryDark")
    m.cylinder(0.075, 2.2, 6).at(0, 0.3, 0).paint("nightIceDark")
    for y in (0.95, 1.7):
        m.cylinder(0.12, 0.09, 6).at(0, y, 0).paint("brass")
    m.cylinder(0.3, 0.09, 8).at(0, 2.46, 0).paint("brass")
    m.lathe([(0.24, 0), (0.24, 0.12), (0.06, 0.36), (0.24, 0.6), (0.24, 0.72)], 8).at(0, 2.54, 0).paint("oddGold").use("lamp")
    m.cylinder(0.3, 0.09, 8).at(0, 3.24, 0).paint("brass")
    for k in range(4):
        a = (k + 0.5) / 4 * math.tau
        m.cylinder(0.03, 0.76, 4).at(0.27 * math.cos(a), 2.5, 0.27 * math.sin(a)).paint("crownGoldDark")
    m.cone(0.2, 0.3, 8).at(0, 3.32, 0).paint("nightIce")
    m.light(0, 2.9, 0)
    m.stands(0.5)


@thing("while-bench")
def bench(m, v):
    """A half ring of stone with a back of brass, to wait on for the hour. It faces +z."""
    for i in range(5):
        a = math.radians(-50 + i * 25)
        x, z = 2.0 * math.sin(a), 1.2 - 2.0 * math.cos(a)
        m.box(0.96, 0.14, 0.62).turn(-math.degrees(a)).at(x, 0.42, z).paint(STONE[i % 3])
        if i % 2 == 0:
            m.box(0.4, 0.42, 0.42).turn(-math.degrees(a)).at(x, 0, z).paint("ivoryDark")
        bx, bz = 2.28 * math.sin(a), 1.2 - 2.28 * math.cos(a)
        m.box(1.04, 0.1, 0.08).turn(-math.degrees(a)).at(bx, 0.98, bz).paint("brass")
        m.box(0.07, 0.5, 0.07).at(bx, 0.5, bz).paint("nightIceDark")
    m.stands(3.6, 1.4, 0, -0.3)


# --- Lever and doors ---------------------------------------------------------------------------------------


@thing("while-lever")
def lever(m, v):
    """Where the great lever stands: a drum of stone with a slot, and a small dial of the four quarters."""
    m.lathe([(1.35, 0), (1.35, 0.3), (1.15, 0.42)], 12).paint("ivoryDark")
    m.lathe([(1.0, 0.4), (0.95, 0.86), (1.08, 0.98)], 12).paint("ivoryLight")
    m.lathe([(1.02, 0.98), (1.02, 1.06)], 12).paint("nightIceDark")
    faces = Faces()
    for q, colour in enumerate(("blossom", "sunGold", "maple", "iceSheet")):
        for k in range(3):
            a, b = (q + k / 3) / 4 * math.tau, (q + (k + 1) / 3) / 4 * math.tau
            at = lambda r, t: (r * math.sin(t), 1.075, r * math.cos(t))
            faces.add(colour, [at(0.52, a), at(0.9, a), at(0.9, b), at(0.52, b)], (0, 1, 0))
    faces.put(m)
    for x in (-0.24, 0.24):
        m.box(0.16, 0.5, 0.7).at(x, 1.04, 0).paint("brass")
    m.stands(2.3)


@thing("while-lever-arm", sits="joint")
def lever_arm(m, v):
    """Its arm, up from the pin that it turns about."""
    m.box(0.16, 2.5, 0.16).at(0, -0.1, 0).paint("nightIceDark")
    for y in (0.7, 1.5):
        m.box(0.24, 0.12, 0.24).at(0, y, 0).paint("brass")
    m.cylinder(0.13, 0.7, 8).at(0, 2.2, 0).paint("canvasRed")
    m.ball(0.2).at(0, 2.8, 0).paint("crownGoldLight")
    m.cylinder(0.14, 0.4, 8).tilt(z=90).at(0.2, 0, 0).paint("brass")


def leg_door(m, wide, tall):
    arch = lambda grow, z: [(-wide / 2 - grow, 0, z), (wide / 2 + grow, 0, z)] + [((wide / 2 + grow) * math.cos(i / 6 * math.pi), tall + (wide / 2 + grow) * math.sin(i / 6 * math.pi), z) for i in range(7)]
    return arch


@thing("while-works-door", sits="wall")
def works_door(m, v):
    """The door into the Works, in a leg of the tower: small, blue, with a cog for a knocker."""
    arch = leg_door(m, 1.3, 1.6)
    m.loft([arch(0.3, -0.3), arch(0.3, 0.12)]).paint("ivoryDark")
    m.loft([arch(0.16, -0.2), arch(0.16, 0.2)]).paint("brass")
    m.loft([arch(0.0, -0.1), arch(0.0, 0.25)]).paint("nightIce")
    for x in (-0.36, 0, 0.36):
        m.box(0.05, 1.9, 0.04).at(x, 0.05, 0.26).paint("nightIceDark")
    for i in range(8):
        a = i / 8 * math.tau
        m.box(0.12, 0.12, 0.06).at(0.3 * math.sin(a), 1.34 + 0.3 * math.cos(a), 0.29).paint("crownGoldLight")
    disc(m, 0, 1.4, 0.3, 0.27, 0.08, 10).paint("crownGold")
    m.box(1.9, 0.12, 0.7).at(0, 0, 0.45).paint("ivoryLight")
    for x in (-0.85, 0.85):
        m.lathe([(0.1, 0), (0.17, 0.12), (0.17, 0.34), (0.08, 0.46)], 6).at(x, 1.75, 0.3).paint("lantern").use("lamp")
    m.light(0, 2.0, 0.8)


@thing("while-noon-door", sits="wall")
def noon_door(m, v):
    """The place of the other door: twelve pegs round a wall that is only a wall, most of the day."""
    arch = leg_door(m, 1.3, 1.6)
    m.loft([arch(0.24, -0.3), arch(0.24, 0.1)]).paint("ivoryDark")
    m.loft([arch(0.06, -0.2), arch(0.06, 0.14)]).paint("ivoryCool")
    for i in range(13):
        a = math.pi * (1 - i / 12)
        m.box(0.13, 0.13, 0.08).at(0.76 * math.cos(a), 1.55 + 0.76 * math.sin(a), 0.14).paint("brass" if i != 12 else "maple")
    m.box(1.7, 0.1, 0.6).at(0, 0, 0.4).paint("ivoryDark")


@thing("while-noon-leaf", sits="wall")
def noon_leaf(m, v):
    """And what is there when it is there: a doorway full of violet light."""
    arch = leg_door(m, 1.3, 1.6)
    m.loft([arch(0.0, 0.1), arch(0.0, 0.2)]).paint("oddDusk")
    m.loft([[(x * 0.7, y * 0.86 + 0.1, z) for x, y, z in arch(0.0, w)] for w in (0.15, 0.24)]).paint("oddRose").use("lamp")
    m.loft([[(x * 0.4, y * 0.7 + 0.2, z) for x, y, z in arch(0.0, w)] for w in (0.2, 0.28)]).paint("oddGold").use("lamp")


# --- The other clocks ------------------------------------------------------------------------------------------


@thing("while-flower-clock")
def flower_clock(m, v):
    """Twelve beds in a ring about a low mound. Each has its own flower, and the poppies have come up between two hours."""
    r = SHAPE["flowers"]["r"]
    blooms = ("coralRed", "blossomLight", "sunGold", "paintWhite", "clothNavy", "canvasRed", "oddDusk", "mapleOrange", "blossom", "ivoryLight", "canvasBlue", "sunGold")
    at = lambda rad, a: (rad * math.sin(a), rad * math.cos(a))
    for i in range(12):
        a0, a1 = (i - 0.42) / 12 * math.tau, (i + 0.42) / 12 * math.tau
        edge = [at(2.2, a0), at(r - 0.5, a0), at(r - 0.3, (a0 + a1) / 2), at(r - 0.5, a1), at(2.2, a1)]
        m.land(edge, 0.26, -0.05, 0.12).paint("ivoryDark")
        inner = [at(2.5, a0 * 0.92 + a1 * 0.08), at(r - 0.8, a0 * 0.95 + a1 * 0.05), at(r - 0.62, (a0 + a1) / 2), at(r - 0.8, a1 * 0.95 + a0 * 0.05), at(2.5, a1 * 0.92 + a0 * 0.08)]
        m.land(inner, 0.32, 0.1, 0).paint("peat")
        faces = Faces()
        for k in range(22):
            rad, a = 2.75 + (r - 3.8) * dice(i, k, 31), a0 + (a1 - a0) * (0.14 + 0.72 * dice(i, k, 32))
            x, z = at(rad, a)
            high, s = 0.55 + 0.22 * dice(i, k, 33), 0.13 + 0.05 * dice(i, k, 34)
            for way in ((0.4, 0.2, 0.8), (-0.4, 0.2, -0.8)):
                faces.add(("leaves", "leavesLight")[k % 2], [(x - 0.09, 0.3, z + 0.04), (x + 0.09, 0.3, z - 0.04), (x, high, z)], way)
            faces.add(blooms[i] if k % 5 else "paintWhite", [(x - s, high, z), (x, high - 0.02, z + s), (x + s, high, z), (x, high + 0.07, z - s)], (0, 1, 0.3))
        faces.put(m, "leaves")
    m.lathe([(2.1, -0.05), (2.0, 0.3), (1.5, 0.52), (0.0, 0.66)], 16).paint("leaves")
    m.lathe([(0.5, 0.5), (0.5, 0.85), (0.3, 0.95)], 10).paint("brass")
    m.stands(r * 2 - 0.6)


@thing("while-flower-hand", 2, sits="joint")
def flower_hand(m, v):
    """The hands of the flower clock, clipped out of box. They point towards -z."""
    long, wide = ((3.4, 0.34), (5.0, 0.26))[v]
    m.loft([[(-wide, y, 0.7), (wide, y, 0.7), (wide * 0.7, y, -long * 0.8), (0, y, -long), (-wide * 0.7, y, -long * 0.8)] for y in (0, 0.24)]).paint("hallLeaf")
    m.loft([[(-wide * 0.6, y, 0.5), (wide * 0.6, y, 0.5), (0, y, -long * 0.9)] for y in (0.2, 0.32)]).paint("hallLeafLight")


@thing("while-water-clock")
def water_clock(m, v):
    """Seven bowls, one over another. The last is full when an hour has gone, or when somebody has emptied his boots in it."""
    m.land([(-2.6, -1.2), (2.6, -1.2), (2.6, 1.2), (-2.6, 1.2)], 0.24, -0.1, 0.2).paint("ivoryDark")
    m.loft([[(-1.9, 0.2, -0.9), (1.9, 0.2, -0.9), (1.9, 0.2, -0.3), (-1.9, 0.2, -0.3)], [(-1.3, 4.6, -0.8), (1.3, 4.6, -0.8), (1.3, 4.6, -0.4), (-1.3, 4.6, -0.4)]]).paint("ivory")
    m.loft([[(-1.75, 4.6, -1.0), (1.75, 4.6, -1.0), (1.75, 4.6, -0.1), (-1.75, 4.6, -0.1)], [(0.0, 5.6, -0.9), (0.02, 5.6, -0.9), (0.02, 5.6, -0.2), (0, 5.6, -0.2)]]).paint("nightIce")
    for i in range(6):
        x, y = (-0.8 if i % 2 else 0.8) * (1 + i * 0.05), 4.1 - i * 0.62
        m.lathe([(0.16, 0), (0.42, 0.16), (0.5, 0.34), (0.42, 0.34), (0.3, 0.2)], 9).at(x, y - 0.3, 0.12).paint("bronze")
        m.lathe([(0.41, 0.0), (0.41, 0.03)], 9).at(x, y - 0.02, 0.12).paint("poolTurquoise")
        m.box(0.12, 0.62, 0.07).at(x * 0.52, y - 0.66, 0.2).paint("poolFilm")
    m.lathe([(1.0, 0), (1.35, 0.3), (1.4, 0.62), (1.2, 0.62), (1.1, 0.4)], 12).at(0, 0.2, 0.5).paint("bronzeDark")
    m.lathe([(1.2, 0), (1.2, 0.03)], 12).at(0, 0.7, 0.5).paint("poolTurquoise")
    disc(m, 0, 3.0, -0.26, 0.62, 0.12, 14).paint("ivoryLight")
    marks(m, 0, 3.0, -0.19, 0.62)
    pointer(m, 0, 3.0, -0.18, 0.4, 0.05, 4.4)
    pointer(m, 0, 3.0, -0.17, 0.52, 0.04, 8.1)
    for x, z, s in ((-2.1, 0.9, 0.4), (2.2, 0.7, 0.34), (2.0, -0.9, 0.44)):
        m.rock(s, 0.2, 1).at(x, 0.1, z).paint("whileDrift")
    m.stands(5.0, 2.3)


@thing("while-ice-dial")
def ice_dial(m, v):
    """A sundial of ice on the top of winter, which has been slow since the sun first saw it."""
    m.lathe([(2.9, -0.05), (2.8, 0.3), (2.5, 0.36)], 14).paint("snowShade")
    m.lathe([(2.4, 0.3), (2.2, 0.66), (2.3, 0.78)], 14).paint("iceSheet")
    m.lathe([(2.1, 0.78), (2.1, 0.82)], 14).paint("iceBlue")
    faces = Faces()
    for i in range(12):
        a = i / 12 * math.tau
        at = lambda r, t: (r * math.sin(t), 0.84, r * math.cos(t))
        faces.add("nightIce", [at(1.5, a - 0.03), at(2.0, a - 0.05), at(2.0, a + 0.05), at(1.5, a + 0.03)], (0, 1, 0))
    faces.put(m)
    m.loft([[(x, y, z) for y, z in ((0.8, 1.3), (0.8, -1.4), (3.6, -1.5))] for x in (-0.13, 0.13)]).paint("iceBlue")
    m.loft([[(x, y, z) for y, z in ((0.8, 0.9), (0.8, -1.0), (2.8, -1.2))] for x in (-0.17, 0.17)]).paint("iceSheet")
    for k in range(6):
        a = k / 6 * math.tau + 0.4
        m.cone(0.3 + 0.1 * (k % 2), 1.0 + 0.8 * dice(k, 41), 5).tilt(x=8 * math.sin(a), z=-8 * math.cos(a)).at(3.1 * math.cos(a), -0.05, 3.1 * math.sin(a)).paint(("iceSheet", "iceBlue")[k % 2])
    m.stands(5.4)


@thing("while-cuckoo-house")
def cuckoo_house(m, v):
    """A cuckoo clock that somebody lives in: steep eaves with carved leaves, a face under the gable, a small door above the large one, and two fir cones on chains."""
    m.box(6.4, 0.5, 5.4).at(0, -0.1, 0).paint("rockLight")
    m.box(5.8, 3.5, 4.8).at(0, 0.35, 0).paint("woodPale")
    for x in (-2.8, -1.2, 1.2, 2.8):
        m.box(0.24, 3.5, 0.2).at(x, 0.35, 2.42).paint("plankDark")
    for y in (0.4, 2.2, 3.6):
        m.box(5.9, 0.2, 0.2).at(0, y, 2.43).paint("plankDark")
        for x in (-2.93, 2.93):
            m.box(0.2, 0.2, 4.9).at(x, y, 0).paint("plankDark")
    m.loft([[(-2.9, 3.8, z), (2.9, 3.8, z), (0, 7.3, z)] for z in (-2.4, 2.4)]).paint("woodPale")
    # The roof in rows of shingles, with what the season has laid on it.
    for side in (-1, 1):
        for i in range(6):
            t0, t1 = i / 6, (i + 1) / 6
            x0, y0, x1, y1 = side * 3.9 * (1 - t0), 2.95 + 4.85 * t0, side * 3.9 * (1 - t1), 2.95 + 4.85 * t1
            m.loft([[(x0, y0 - 0.05, z), (x1, y1 - 0.05, z), (x1, y1 + 0.1, z), (x0, y0 + 0.24, z)] for z in (-3.1, 3.1)]).paint(("nightIce", "nightIceDark")[i % 2])
        for k in range(5):
            t = 0.15 + 0.7 * dice(k, side, 43)
            m.ball(0.55 + 0.3 * dice(k, side, 44)).scale(1.2, 0.34, 1.3).tilt(z=-side * 51).at(side * (3.9 * (1 - t) + 0.12), 2.95 + 4.85 * t + 0.02, -2.4 + 4.8 * dice(k, side, 45)).paint("whileDrift")
        # Leaves of wood along the front of the eaves.
        for k in range(7):
            t = (k + 0.5) / 7
            x, y = side * 3.9 * (1 - t), 2.85 + 4.85 * t
            m.loft([[(x + p, y + q, z) for p, q in ((-0.34, 0), (0, -0.52), (0.34, 0), (0, 0.4))] for z in (3.02, 3.2)]).paint(("whileLeaf", "whileLeafDeep")[k % 2])
    m.box(0.3, 0.3, 6.5).at(0, 7.68, 0).paint("brass")
    # A bird of wood on the ridge.
    m.ball(0.34).scale(1, 0.9, 1.4).at(0, 7.9, 2.9).paint("canvasBlue")
    m.cone(0.1, 0.3, 5).tilt(x=90).at(0, 8.26, 3.3).paint("sunGold")
    disc(m, 0, 4.5, 2.46, 1.1, 0.2, 18).paint("brass")
    disc(m, 0, 4.5, 2.52, 0.95, 0.2, 18).paint("ivoryLight").use("window")
    marks(m, 0, 4.5, 2.64, 0.95)
    pointer(m, 0, 4.5, 2.66, 0.55, 0.07, 3.05)
    pointer(m, 0, 4.5, 2.67, 0.8, 0.05, 0.3)
    # The small door, and the large one.
    m.box(1.0, 1.0, 0.16).at(0, 5.7, 2.36).paint("plankDark")
    m.box(0.76, 0.8, 0.2).at(0, 5.78, 2.38).paint("canvasRed")
    m.box(1.7, 2.5, 0.16).at(0, 0.35, 2.42).paint("plankDark")
    m.box(1.3, 2.2, 0.2).at(0, 0.38, 2.44).paint("canvasRed")
    m.ball(0.08).at(0.44, 1.3, 2.58).paint("brass")
    for x in (-2.0, 2.0):
        m.box(1.1, 1.1, 0.16).at(x, 1.5, 2.44).paint("plankDark")
        m.box(0.86, 0.86, 0.2).at(x, 1.62, 2.46).paint("windowLit").use("window")
        m.box(0.86, 0.08, 0.06).at(x, 2.0, 2.58).paint("plankDark")
        m.box(1.3, 0.3, 0.4).at(x, 1.15, 2.62).paint("plankDark")
        for k in range(4):
            m.rock(0.2, 0.2, 1).at(x - 0.45 + k * 0.3, 1.42, 2.66).paint(("whileBloomTwo", "whileBloom", "whileLeafDeep")[k % 3])
    for x, drop in ((-1.0, 1.6), (1.0, 0.8)):
        m.box(0.05, drop + 0.4, 0.05).at(x, 3.6 - drop, 2.7).paint("brass")
        m.lathe([(0.0, 0), (0.18, 0.2), (0.2, 0.5), (0.1, 0.8)], 7).at(x, 2.9 - drop, 2.7).paint("bronzeDark")
    m.box(2.2, 0.16, 1.0).at(0, 0, 3.1).paint("ivoryDark")
    m.light(0, 2.6, 3.2)
    m.stands(6.4, 5.6, 0, 0.1)


# --- The Threshing Floor -----------------------------------------------------------------------------------------


@thing("while-barn", 3)
def barn(m, v):
    """The three barns: one open for the shop, one shut, and one with a wheel on its gable that turns nothing."""
    wide, deep, high = ((7.4, 5.4, 3.0), (5.8, 5.0, 2.7), (6.6, 5.0, 3.2))[v]
    body, dark = (("canvasRed", "plankDark"), ("plank", "post"), ("woodPale", "plankDark"))[v]
    m.box(wide + 0.3, 0.4, deep + 0.3).at(0, -0.1, 0).paint("rockLight")
    m.box(wide, high, deep).at(0, 0.25, 0).paint(body)
    n = round(wide / 0.8)
    for i in range(n + 1):
        m.box(0.1, high, 0.08).at(-wide / 2 + wide * i / n, 0.25, deep / 2 + 0.02).paint(dark)
    # A roof with a knee in it, as barns have.
    knee, top = high + 1.6, high + 2.7
    shape = lambda z: [(-wide / 2, high + 0.2, z), (wide / 2, high + 0.2, z), (wide * 0.3, knee, z), (0, top, z), (-wide * 0.3, knee, z)]
    m.loft([shape(-deep / 2), shape(deep / 2)]).paint(body)
    for side in (-1, 1):
        for (x0, y0), (x1, y1), rows in (((wide / 2 + 0.4, high - 0.15), (wide * 0.3, knee), 3), ((wide * 0.3, knee), (0, top), 2)):
            for i in range(rows):
                a, b = i / rows, (i + 1) / rows
                p, q = (x0 + (x1 - x0) * a, y0 + (y1 - y0) * a), (x0 + (x1 - x0) * b, y0 + (y1 - y0) * b)
                m.loft([[(side * p[0], p[1], z), (side * q[0], q[1], z), (side * q[0], q[1] + 0.14, z), (side * p[0], p[1] + 0.24, z)] for z in (-deep / 2 - 0.5, deep / 2 + 0.5)]).paint(("nightIceLight", "nightIce")[i % 2] if v != 1 else ("wheat", "leafLitter")[i % 2])
        for k in range(4):
            x = side * wide * (0.12 + 0.3 * dice(k, v, 51))
            y = top - (top - knee) * abs(x) / (wide * 0.3) if abs(x) < wide * 0.3 else knee - (knee - high) * (abs(x) - wide * 0.3) / (wide * 0.2)
            m.ball(0.5).scale(1.2, 0.3, 1.4).tilt(z=-side * 30).at(x, y, -deep / 2 + deep * dice(k, v, 52)).paint("whileDrift")
    front = deep / 2 + 0.05
    if v == 0:
        # Its doors stand open, and a counter lies across them.
        m.box(3.4, 2.7, 0.1).at(0, 0.25, front).paint("dawnTrunk")
        for side in (-1, 1):
            m.box(1.6, 2.7, 0.12).turn(side * 62).at(side * 2.15, 0.25, front + 0.72).paint("plankDark")
            m.box(0.16, 2.9, 0.16).at(side * 1.75, 0.25, front).paint("ivoryLight")
        m.box(3.6, 0.2, 0.2).at(0, 2.95, front).paint("ivoryLight")
        m.box(2.9, 0.9, 0.7).at(0, 0.2, front + 0.6).paint("plank")
        m.box(3.1, 0.12, 0.9).at(0, 1.1, front + 0.6).paint("woodPale")
        for i, (x, c) in enumerate(((-1.1, "canvasBlue"), (-0.5, "sunGold"), (0.3, "coralRed"), (0.9, "ivoryLight"))):
            m.box(0.36, 0.3 + 0.1 * (i % 2), 0.36).turn(i * 20).at(x, 1.2, front + 0.6).paint(c)
    else:
        m.box(2.4, 2.4, 0.12).at(0, 0.25, front).paint(dark)
        for side in (-1, 1):
            m.box(1.1, 2.2, 0.16).at(side * 0.58, 0.3, front + 0.02).paint("canvasRed" if v == 2 else "woodPale")
            m.box(0.14, 2.5, 0.06).tilt(z=side * 26).at(side * 0.58 + side * 0.5, 0.35, front + 0.12).paint("ivoryLight")
    disc(m, 0, knee - 0.2, front, 0.62 if v != 2 else 1.05, 0.14, 14).paint("ivoryLight").use("window")
    if v == 2:
        for k in range(8):
            m.box(0.12, 1.0, 0.1).tilt(z=k * 45).at(0, knee - 0.2, front + 0.12).paint("brass")
    for x in (-wide / 2 + 0.5, wide / 2 - 0.5):
        m.lathe([(0.1, 0), (0.18, 0.12), (0.18, 0.34), (0.08, 0.46)], 6).at(x, 1.9, front + 0.16).paint("lantern").use("lamp")
    m.light(0, 2.3, front + 1.2)
    m.stands(wide + 0.3, deep + 0.3)


@thing("while-stall")
def stall(m, v):
    """The fish stall of the island: a table with scales under an awning in the four colours."""
    for x in (-1.7, 1.7):
        for z, h in ((-0.8, 2.9), (0.8, 2.4)):
            m.box(0.13, h, 0.13).at(x, 0, z).paint("post")
    for i in range(8):
        x0, x1 = -2.0 + i * 0.5, -1.5 + i * 0.5
        colour = ("blossom", "sunGold", "mapleOrange", "iceSheet")[i % 4]
        m.loft([[(x, 3.02, -1.0), (x, 2.46, 1.15), (x, 2.38, 1.15), (x, 2.94, -1.0)] for x in (x0, x1)]).paint(colour)
        m.loft([[(x0, 2.44, z), (x1, 2.44, z), ((x0 + x1) / 2, 2.1, z)] for z in (1.12, 1.18)]).paint(colour)
    m.box(3.5, 0.86, 1.1).at(0, 0, 0.1).paint("plank")
    m.box(3.8, 0.12, 1.4).at(0, 0.86, 0.1).paint("woodPale")
    m.box(1.4, 0.1, 0.9).at(-0.9, 0.98, 0.15).paint("iceSheet")
    for i in range(4):
        m.ball(0.17).scale(1.9, 0.6, 0.8).turn(20 + i * 8).at(-1.35 + i * 0.32, 1.06, 0.1 + 0.16 * (i % 2)).paint(("fishSilver", "coralRed", "canvasBlue", "sunGold")[i])
    m.cylinder(0.05, 0.8, 6).at(0.9, 0.98, 0).paint("brass")
    m.box(1.0, 0.06, 0.06).tilt(z=8).at(0.9, 1.74, 0).paint("brass")
    for x, y in ((0.45, 1.34), (1.35, 1.46)):
        m.lathe([(0.08, 0), (0.25, 0.08), (0.27, 0.13)], 8).at(x, y, 0).paint("brass")
    m.stands(3.8, 1.6)


@thing("while-sheaf", 2)
def sheaf(m, v):
    """Corn that was cut in one season and tied in the next."""
    for i, (x, z, s) in enumerate((((0, 0, 1.0), (0.85, 0.2, 0.86), (0.35, -0.7, 0.9)), ((0, 0, 1.0),))[v]):
        m.lathe([(0.42, 0), (0.24, 0.62), (0.26, 0.74), (0.52, 1.36), (0.3, 1.44)], 9).scale(s).turn(i * 30).at(x, 0, z).paint("wheat")
        m.lathe([(0.27, 0.6), (0.29, 0.68), (0.27, 0.78)], 9).scale(s).at(x, 0, z).paint("rope")
        for k in range(8):
            a = k / 8 * math.tau
            m.box(0.12, 0.34, 0.12).tilt(x=22 * math.sin(a), z=-22 * math.cos(a)).at(x + 0.36 * s * math.cos(a), 1.24 * s, z + 0.36 * s * math.sin(a)).paint(("sunGold", "meadowGold")[k % 2])
    m.stands(1.0)


@thing("while-mark")
def mark(m, v):
    """A short pole with a rag, a saw and a stool: here somebody has cut a hole in the ice."""
    m.cylinder(0.07, 1.7, 6).paint("post")
    m.loft([[(0, y, z) for y, z in ((1.6, 0.03), (1.2, 0.03), (1.36, 0.03))], [(0.6, y, 0.05) for y in (1.5, 1.24, 1.36)]]).paint("canvasRed")
    m.cylinder(0.26, 0.36, 7).at(0.55, 0, 0.35).paint("plank")
    m.box(0.06, 0.8, 0.22).tilt(z=24).at(-0.32, 0, 0.1).paint("iron")
    m.box(0.12, 0.2, 0.3).tilt(z=24).at(-0.64, 0.72, 0.1).paint("canvasRed")
    m.stands(0.5)


@thing("while-ice-lid", 5)
def ice_lid(m, v):
    """What lies in each of the five holes until somebody saws: ice of the same kind, with an old cut round it."""
    corners = [tuple(p) for p in SHAPE["holes"][v]]
    mx, mz = sum(p[0] for p in corners) / len(corners), sum(p[1] for p in corners) / len(corners)
    round_ = lambda s, y: [((x - mx) * s, y, (z - mz) * s) for x, z in corners]
    m.loft([round_(1.0, -0.2), round_(1.0, 0.0)]).paint("iceSheet")
    m.loft([round_(0.93, -0.1), round_(0.93, 0.008)]).paint("whileIcePale")
    m.loft([round_(0.62, -0.1), round_(0.62, 0.014)]).paint("whileIce")
    for k in range(3):
        a = k * 2.1 + v
        m.box(0.07, 0.01, 0.9).turn(math.degrees(a)).at(0.35 * math.sin(a), 0.012, 0.35 * math.cos(a)).paint("ivoryLight")


# --- What one walks on ---------------------------------------------------------------------------------------------


@thing("while-stair", 2)
def stair(m, v):
    """The two flights, down towards +z from z = 0: broad steps, and the season on the ends of each."""
    s = SHAPE["stairs"][("fell", "knoll")[v]]
    wide, long, high = s["half"] * 2, s["long"], s["from"] - s["to"]
    n = round(high / 0.34)
    for i in range(n):
        top = high - high * (i + 1) / (n + 1)
        deep = min(top + 0.3, 1.2)
        z = long * (i + 0.5) / n
        m.box(wide, deep, long / n + 0.02).at(0, top - deep, z).paint(STONE[(i * 3 + v) % 4])
        for side in (-1, 1):
            if dice(i, side, 61) > 0.25:
                m.rock(0.3 + 0.16 * dice(i, side, 62), 0.2, 1).scale(1.2, 0.5, 1).at(side * (wide / 2 - 0.12), top, z).paint(("whileDrift", "whileTurfPale")[i % 2])
    for side in (-1, 1):
        x = side * (wide / 2 + 0.3)
        m.loft([[(x + dx, y, z) for y, z in ((-0.3, -0.05), (high + 0.42, -0.05), (0.5, long), (-0.3, long))] for dx in (-0.26, 0.26)]).paint("ivory")
        m.loft([[(x + dx, y + dy, z) for dx, dy in ((-0.34, 0), (0.34, 0), (0.34, 0.16), (-0.34, 0.16))] for y, z in ((high + 0.42, -0.05), (0.5, long + 0.05))]).paint("ivoryLight")
        m.box(0.8, 1.0, 0.8).at(x, -0.1, long).paint("ivoryDark")
        m.ball(0.34).at(x, 0.86, long).paint("crownGold")


@thing("while-bridge", sits="water")
def bridge(m, v):
    """The arm of a clock laid over the bay of spring, along z, from the lawn down to Stopclock."""
    b = SHAPE["bridges"]["stopclock"]
    long, half = b["to"][0] - b["from"][0], b["half"]
    y0, y1 = b["high"]
    n = round(long / 0.9)
    # It is laid turned by 90 degrees, so that its +z lies towards +x.
    for i in range(n):
        t = (i + 0.5) / n
        y = y0 + (y1 - y0) * t
        m.box(half * 2, 0.16, long / n - 0.05).at(0, y - 0.14, -long / 2 + long * t).paint(("plank", "woodPale", "plank", "plankDark")[i % 4])
    for side in (-1, 1):
        x = side * (half + 0.08)
        rail = lambda up, thick: [[(x + dx, y + up + dy, z) for dx, dy in ((-thick, -thick), (thick, -thick), (thick, thick), (-thick, thick))] for y, z in ((y0, -long / 2), (y1, long / 2))]
        m.loft(rail(-0.1, 0.13)).paint("nightIceDark")
        m.loft(rail(0.86, 0.06)).paint("brass")
        for i in range(7):
            t = i / 6
            y, z = y0 + (y1 - y0) * t, -long / 2 + 0.1 + (long - 0.2) * t
            m.box(0.14, 1.1 if i % 3 == 0 else 0.94, 0.14).at(x, y - 0.08, z).paint("nightIceDark")
            if i % 3 == 0:
                m.ball(0.16).at(x, y + 0.98, z).paint("crownGoldLight")
            if i in (1, 3, 5):
                m.cylinder(0.16, y + 1.3, 6).at(x, -1.4, z).paint("post")
