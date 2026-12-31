"""
What stands on Longwhile (task 5.141): the hour stones, the great lever, the clocks that disagree,
the barns of the Threshing Floor, and whatever grows. See `place_longwhile.py` for the `while...`
colours, which take on the season of the spot that a thing stands on.
"""

import math

from kit import model
from near_kit import ring
from overgrown import Faces, dice
from place_frostspire import flat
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


def shadow_way(hour):
    """Where the shadow of an upright needle falls at an hour, as `lightDirectionAt` has it in the page (`sky/dayCycle.ts`): the angle from +z over +x."""
    around = math.radians(15 + 150 * (hour - 6) / 14)
    return math.atan2(-math.cos(around), -math.sin(around))


@thing("while-flower-clock")
def flower_clock(m, v):
    """
    The face of the great sundial, laid into the meadow so that one may walk on it: twelve beds in a
    fan, from seven in the morning to seven at night, and the shadow of the needle goes from one to the next.
    """
    r = SHAPE["flowers"]["r"]
    blooms = ("coralRed", "blossomLight", "sunGold", "paintWhite", "canvasBlue", "canvasRed", "oddDusk", "coralOrange", "blossom", "ivoryLight", "canvasBlue", "sunGold")
    at = lambda rad, a: (rad * math.sin(a), rad * math.cos(a))
    cut = lambda r0, r1, h0, h1: [at(r0, shadow_way(h0)), at(r1, shadow_way(h0)), at(r1, shadow_way((h0 + h1) / 2)), at(r1, shadow_way(h1)), at(r0, shadow_way(h1))]
    flat(m, ring(3.4, 20), 0.045).paint("nightIceDark")
    flat(m, [at(1.6, shadow_way(6.1)), *[at(r + 0.5, shadow_way(6.1 + 13.8 * k / 16)) for k in range(17)], at(1.6, shadow_way(19.9))], 0.03).paint("ivoryDark")
    for i in range(14):
        hour = 6 + i
        for k in range(2):
            flat(m, cut(2.4, 4.9, hour + k / 2 + 0.03, hour + k / 2 + 0.47), 0.052).paint(("ivoryLight", "ivory", "ivoryWarm")[(i + k) % 3])
        flat(m, cut(r - 0.5, r + 0.3, hour + 0.04, hour + 0.96), 0.052).paint(("nightIce", "nightIceDark")[i % 2])
    for i in range(12):
        h0 = 7 + i
        m.land(cut(5.1, r - 0.7, h0 + 0.1, h0 + 0.9), 0.14, -0.05, 0.05).paint("peat")
        faces = Faces()
        for k in range(20):
            rad, a = 5.4 + (r - 6.4) * dice(i, k, 31), shadow_way(h0 + 0.18 + 0.64 * dice(i, k, 32))
            x, z = at(rad, a)
            high, s = 0.34 + 0.16 * dice(i, k, 33), 0.15 + 0.06 * dice(i, k, 34)
            for way in ((0.4, 0.2, 0.8), (-0.4, 0.2, -0.8)):
                faces.add(("leaves", "leavesLight")[k % 2], [(x - 0.09, 0.1, z + 0.04), (x + 0.09, 0.1, z - 0.04), (x, high, z)], way)
            faces.add(blooms[i] if k % 5 else "paintWhite", [(x - s, high, z), (x, high - 0.02, z + s), (x + s, high, z), (x, high + 0.07, z - s)], (0, 1, 0.3))
        faces.put(m, "leaves")
    # A line of gold for every hour, and pegs at its end as many as it has struck.
    for hour in range(6, 21):
        a = shadow_way(min(hour, 19.98))
        wide = 0.1 if hour % 3 else 0.17
        u, w = (math.sin(a), math.cos(a)), (math.cos(a), -math.sin(a))
        flat(m, [(u[0] * q + w[0] * e, u[1] * q + w[1] * e) for q, e in ((1.7, -wide), (r + 0.3, -wide), (r + 0.3, wide), (1.7, wide))], 0.066).paint("crownGoldLight" if hour % 3 == 0 else "crownGold")
        x, z = at(r + 0.75, a)
        m.lathe([(0.42, -0.05), (0.38, 0.3 if hour % 3 else 0.55), (0.0, 0.36 if hour % 3 else 0.72)], 7).at(x, 0, z).paint("ivoryLight" if hour % 3 else "crownGold")
    m.stands(0.4)


@thing("while-dial-needle")
def dial_needle(m, v):
    """The needle of the sundial: four sides of cream stone in courses, a blue foot, and a sun on its point. Its shadow is the hand."""
    m.lathe([(2.1, -0.05), (2.0, 0.34), (1.75, 0.42)], 12).paint("ivoryDark")
    m.lathe([(1.65, 0.4), (1.5, 0.9), (1.6, 1.0)], 12).paint("nightIce")
    m.lathe([(1.62, 1.0), (1.62, 1.12)], 12).paint("crownGold")
    square = lambda half, y: [(-half, y, -half), (half, y, -half), (half, y, half), (-half, y, half)]
    n = 9
    for i in range(n):
        y0, y1 = 1.1 + 9.2 * i / n, 1.1 + 9.2 * (i + 1) / n
        h0, h1 = 1.0 - 0.52 * i / n, 1.0 - 0.52 * (i + 1) / n
        m.loft([square(h0, y0), square(h1, y1 - 0.05)]).paint(STONE[i % 3])
        if i in (2, 5, 8):
            m.loft([square(h1 + 0.08, y1 - 0.22), square(h1 + 0.08, y1 - 0.04)]).paint("crownGold")
    m.loft([square(0.62, 10.3), square(0.62, 10.5)]).paint("nightIce")
    m.loft([square(0.5, 10.5), [(0, 11.7, 0)] * 4]).paint("crownGoldLight")
    m.ball(0.42).at(0, 11.4, 0).paint("oddGold").use("lamp")
    for k in range(8):
        a = k / 8 * math.tau
        m.box(0.14, 0.62 if k % 2 == 0 else 0.4, 0.1).tilt(z=-math.degrees(a)).at(0.5 * math.sin(a), 11.82 + 0.5 * math.cos(a), 0).paint("crownGoldLight")
    disc(m, 0, 4.2, 0.84, 0.56, 0.14, 12).paint("nightIce")
    for k in range(4):
        a = k / 4 * math.tau
        m.box(0.12, 0.3, 0.08).at(0.36 * math.sin(a), 4.05 + 0.36 * math.cos(a), 0.94).paint("crownGoldLight")
    for k, (x, z, s) in enumerate(((-1.8, 0.7, 0.4), (1.7, 1.0, 0.36), (0.3, 2.0, 0.42))):
        m.rock(s, 0.2, 1).scale(1.3, 0.7, 1).at(x, 0, z).paint(("whileTurfDeep", "whileDrift")[k % 2])
    m.stands(3.4)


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
    m.light(0, 2.3, front + 0.42)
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


@thing("while-stair", 7)
def stair(m, v):
    """The flights up to what is high, down towards +z from z = 0: broad steps, and the season on the ends of each."""
    s = list(SHAPE["stairs"].values())[v]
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


@thing("while-steps")
def steps(m, v):
    """The broad steps from the court of the tower down to a road, along +z."""
    wide, long, high = SHAPE["steps"]["half"] * 2, SHAPE["steps"]["long"], SHAPE["levels"]["court"] - LAWN
    for i in range(3):
        top, z = high * (3 - i) / 4, long * i / 3
        m.box(wide, top + 0.1, long / 3 + 0.02).at(0, -0.1, z + long / 6).paint(STONE[i])
        m.box(wide - 0.2, 0.05, 0.1).at(0, top - 0.045, z + long / 3 - 0.12).paint("crownGold")
    m.box(wide, high, 0.5).at(0, -0.02, -0.2).paint("ivoryLight")
    for side in (-1, 1):
        x = side * (wide / 2 + 0.36)
        m.box(0.72, high + 0.32, long + 0.3).at(x, -0.1, long / 2 - 0.1).paint("ivory")
        m.box(0.86, 0.16, long + 0.44).at(x, high + 0.2, long / 2 - 0.1).paint("ivoryLight")
        m.box(0.6, 0.5, 0.6).at(x, high + 0.34, long - 0.2).paint("nightIce")
        m.ball(0.34).at(x, high + 0.8, long - 0.2).paint("crownGoldLight")


@thing("while-gorge-bridge", sits="water")
def gorge_bridge(m, v):
    """The deck of the covered bridge over the gorge of autumn, along z."""
    b = SHAPE["bridges"]["gorge"]
    long, half = b["to"][1] - b["from"][1], b["half"]
    n = round(long / 0.5)
    for i in range(n):
        m.box(half * 2, 0.16, long / n - 0.04).at(0, -0.16, -long / 2 + long * (i + 0.5) / n).paint(("plank", "woodPale", "plank", "plankDark")[i % 4])


# --- What each quarter has built to the time ------------------------------------------------------------


def wedges(m, spring, r, thick, deep, count=11, x=0.0, z=0.0, colours=("ivoryLight", "ivory", "ivoryCool")):
    """A round arch of wedge stones across x, open below."""
    for i in range(count):
        a, b = math.pi * (i + 0.03) / count, math.pi * (i + 0.97) / count
        far = thick * (1.0 if i % 2 else 1.16)
        spots = lambda w: [(x - r * math.cos(a), spring + r * math.sin(a), w), (x - (r + far) * math.cos(a), spring + (r + far) * math.sin(a), w), (x - (r + far) * math.cos(b), spring + (r + far) * math.sin(b), w), (x - r * math.cos(b), spring + r * math.sin(b), w)]
        m.loft([spots(z - deep / 2), spots(z + deep / 2)]).paint(colours[i % len(colours)])


@thing("while-covered-bridge", sits="free")
def covered_bridge(m, v):
    """What stands over that deck: an arch of stone below, posts and a steep blue roof above, and a clock over each way in."""
    b = SHAPE["bridges"]["gorge"]
    long, half = b["to"][1] - b["from"][1], b["half"]
    for x in (-half - 0.1, half + 0.1):
        # The arch is drawn across x by `wedges`, so its corners are turned here to run along z.
        for i in range(9):
            a, c = math.pi * i / 9, math.pi * (i + 1) / 9
            r, y = long / 2 - 1.3, -4.2
            spots = lambda w: [(w, y + 0.9 * r * math.sin(t) * s, -r * math.cos(t) * s) for t, s in ((a, 1), (a, 1.17), (c, 1.17), (c, 1))]
            m.loft([spots(x - 0.28), spots(x + 0.28)]).paint(STONE[i % 3])
        m.box(0.44, 0.4, long).at(x, -0.5, 0).paint("nightIceDark")
        m.box(0.16, 0.14, long).at(x, 0.96, 0).paint("crownGold")
        for i in range(5):
            z = -long / 2 + 0.24 + (long - 0.48) * i / 4
            m.box(0.3, 3.0, 0.3).at(x, -0.1, z).paint("ivoryLight")
            if i < 4:
                for k in range(3):
                    m.box(0.09, 1.0, 0.09).at(x, 0, z + (k + 1) * (long - 0.48) / 16).paint("nightIce")
        m.box(0.36, 0.3, long + 0.3).at(x, 2.86, 0).paint("ivory")
    for side in (-1, 1):
        for i in range(4):
            t0, t1 = i / 4, (i + 1) / 4
            x0, y0, x1, y1 = side * (half + 0.8) * (1 - t0), 2.8 + 2.3 * t0, side * (half + 0.8) * (1 - t1), 2.8 + 2.3 * t1
            m.loft([[(x0, y0, z), (x1, y1, z), (x1, y1 + 0.12, z), (x0, y0 + 0.22, z)] for z in (-long / 2 - 0.5, long / 2 + 0.5)]).paint(("nightIce", "nightIceDark")[i % 2])
        for k in range(5):
            t = 0.12 + 0.7 * dice(k, side, 91)
            m.ball(0.44).scale(1.2, 0.3, 1.5).tilt(z=-side * 40).at(side * (half + 0.8) * (1 - t), 2.86 + 2.3 * t, -long / 2 + long * dice(k, side, 92)).paint("whileDrift")
        z = side * (long / 2 + 0.2)
        m.loft([[(-half - 0.1, 3.1, z + w), (half + 0.1, 3.1, z + w), (0, 5.0, z + w)] for w in (-0.1, 0.1)]).paint("ivoryLight")
        disc(m, 0, 3.8, z + side * 0.12, 0.52, 0.12, 12).paint("nightIce")
        for k in range(4):
            a = k / 4 * math.tau
            m.box(0.09, 0.09, 0.08).at(0.38 * math.sin(a), 3.76 + 0.38 * math.cos(a), z + side * 0.2).paint("crownGoldLight")
        m.lathe([(0.1, 0), (0.18, 0.12), (0.18, 0.34), (0.08, 0.46)], 6).at(0, 2.5, z).paint("lantern").use("lamp")
    m.box(0.24, 0.24, long + 1.2).at(0, 5.06, 0).paint("crownGold")
    m.light(0, 2.4, 0)


@thing("while-gate")
def gate(m, v):
    """
    A gate of time, over a road between two seasons and square on their line: what lies and grows on
    its one half is of the one, and on its other half of the other.
    """
    for side in (-1, 1):
        x = side * 3.5
        m.box(1.9, 0.5, 1.9).at(x, -0.1, 0).paint("ivoryDark")
        m.box(1.66, 0.3, 1.66).at(x, 0.38, 0).paint("nightIce")
        for i in range(5):
            m.box(1.44 - 0.05 * (i % 2), 0.82, 1.4 - 0.05 * (i % 2)).at(x, 0.66 + i * 0.84, 0).paint(STONE[(i + side) % 3])
        m.box(1.8, 0.24, 1.72).at(x, 4.84, 0).paint("crownGold")
        m.box(1.7, 0.3, 1.62).at(x, 5.06, 0).paint("ivoryLight")
        # An hourglass of light in each foot.
        for z in (-0.74, 0.74):
            m.lathe([(0.2, 0), (0.2, 0.1), (0.05, 0.32), (0.2, 0.54), (0.2, 0.64)], 6).at(x, 2.4, z).paint("oddGold").use("lamp")
        m.lathe([(0.36, 0), (0.26, 0.4), (0.5, 0.7), (0.0, 1.9)], 8).at(side * 4.1, 5.3, 0).paint("nightIce")
        m.ball(0.2).at(side * 4.1, 7.1, 0).paint("crownGoldLight")
    wedges(m, 5.0, 2.75, 1.0, 1.3, 13)
    m.loft([[(p, 8.55 + q, z) for p, q in ring(1.5, 16)] for z in (-0.62, 0.62)]).paint("crownGold")
    for z in (-0.66, 0.66):
        m.loft([[(p, 8.55 + q, z + w) for p, q in ring(1.28, 16)] for w in (-0.08, 0.08)]).paint("nightIce")
        out = z + math.copysign(0.12, z)
        for k in range(12):
            a = k / 12 * math.tau
            m.box(0.13, 0.26 if k % 3 == 0 else 0.14, 0.06).tilt(z=-math.degrees(a)).at(0.88 * math.sin(a), 8.55 + 0.88 * math.cos(a), out).paint("crownGoldLight")
        for turn, long in ((40, 0.6), (-70, 0.9)):
            m.box(0.11, long, 0.07).tilt(z=turn).at(0, 8.55, out).paint("ivoryLight")
    m.lathe([(0.24, 0), (0.1, 0.4), (0.0, 1.3)], 6).at(0, 10.0, 0).paint("crownGoldLight")
    # What the two seasons have laid on it: heaps on the stones, and boughs that hang into the way.
    for i in range(22):
        side = -1 if i % 2 else 1
        a = (0.14 + 1.2 * dice(i, 93)) * 1.0
        r = 3.75 + 0.3 * dice(i, 94)
        x, y, size = side * r * math.cos(a), 5.0 + r * math.sin(a), 0.42 + 0.42 * dice(i, 95)
        if abs(x) < 1.7:
            continue
        z = (dice(i, 96) - 0.5) * 1.2
        m.ball(size).scale(1.15, 0.72, 1.1).turn(i * 40).at(x, y - 0.2, z).paint(LEAF[i % 3])
        m.ball(size * 0.7).scale(1.2, 0.45, 1.1).at(x, y + size * 0.75, z).paint("whileDrift")
    for i in range(12):
        side = -1 if i % 2 else 1
        x, z = side * (2.9 + 0.9 * dice(i, 97)), (-1 if i % 4 < 2 else 1) * (0.72 + 0.2 * dice(i, 98))
        top, long = 5.2, 0.7 + 1.6 * dice(i, 99)
        m.loft([[(x + p, top, z + q) for p, q in ring(0.26, 5)], [(x + p, top - long * 0.5, z + q) for p, q in ring(0.3, 5)], [(x, top - long, z)] * 5]).paint(("whileLeaf", "whileBloomTwo", "whileLeafPale")[i % 3])
    for i in range(6):
        side = -1 if i % 2 else 1
        m.rock(0.5 + 0.2 * dice(i, 90), 0.2, 1).scale(1.3, 0.6, 1).turn(i * 50).at(side * (4.4 + 0.3 * dice(i, 89)), 0, -1.1 + 1.1 * (i // 2)).paint(("whileDrift", "whileLeafDeep", "whileTurfDeep")[i % 3])
    m.light(0, 3.2, 1.2)


@thing("while-ice-arch")
def ice_arch(m, v):
    """An arch that the wind has cut out of the ice, along x, with what hangs from it."""
    rows, n = [], 14
    for i in range(n + 1):
        a = math.pi * i / n
        x, y = -9.6 * math.cos(a), 9.4 * math.sin(a) ** 0.8 if 0 < i < n else -0.4
        thick = 1.5 - 0.62 * math.sin(a) + 0.24 * (dice(i, 101) - 0.5)
        u = (math.cos(a) * -1, math.sin(a))
        rows.append([(x + u[0] * p * thick, y + (u[1] * p * thick if 0 < i < n else 0), q * thick * 1.1) for p, q in ring(1, 7, 0.3)])
    for i in range(n):
        m.loft([rows[i], rows[i + 1]]).paint(("whileIcePale", "whileIce", "iceSheet", "whileIcePale")[i % 4])
    for i in range(2, n - 1):
        a = math.pi * i / n
        x, y = -9.6 * math.cos(a), 9.4 * math.sin(a) ** 0.8
        m.ball(0.95 + 0.4 * dice(i, 102)).scale(1.25, 0.42, 1.0).turn(i * 30).at(x * 1.05, y + 0.55, 0.1).paint("whileDrift")
        for k in range(2):
            long = 0.8 + 2.0 * dice(i, k, 103)
            z = (dice(i, k, 104) - 0.5) * 1.2
            m.loft([[(x * 0.93 + p, y - 0.5, z + q) for p, q in ring(0.24, 5)], [(x * 0.93, y - 0.5 - long, z)] * 5]).paint(("iceSheet", "whileIcePale")[k])
    for side in (-1, 1):
        for k in range(5):
            a = k / 5 * math.tau
            m.cone(0.55 + 0.3 * dice(k, side, 105), 1.4 + 1.8 * dice(k, side, 106), 5).tilt(x=9 * math.sin(a), z=-9 * math.cos(a)).at(side * 9.7 + 1.5 * math.cos(a), -0.1, 1.5 * math.sin(a)).paint(("whileIce", "whileIcePale")[k % 2])


@thing("while-carousel-stand")
def carousel_stand(m, v):
    """What the frozen carousel turns on: two steps of cream stone and a ring of blue with the twelve hours."""
    m.lathe([(5.7, -0.05), (5.7, 0.3)], 20).paint("ivoryDark")
    m.lathe([(5.3, 0.28), (5.3, 0.56)], 20).paint("ivoryLight")
    m.lathe([(5.36, 0.36), (5.36, 0.48)], 20).paint("crownGold")
    at = lambda r, a: (r * math.sin(a), r * math.cos(a))
    for i in range(24):
        a0, a1 = i / 24 * math.tau, (i + 1) / 24 * math.tau
        flat(m, [at(2.4, a0), at(4.9, a0), at(4.9, a1), at(2.4, a1)], 0.575).paint(("nightIce", "nightIceDark")[i % 2])
    for i in range(12):
        a = i / 12 * math.tau
        flat(m, [at(3.9, a), at(4.3, a - 0.05), at(4.7, a), at(4.3, a + 0.05)], 0.59).paint("crownGoldLight")
        if i % 2:
            x, z = at(5.75, a)
            m.rock(0.5 + 0.3 * dice(i, 111), 0.2, 1).scale(1.4, 0.6, 1).turn(i * 30).at(x, 0, z).paint("whileDrift")
    m.stands(10.8)


@thing("while-carousel", sits="joint")
def carousel(m, v):
    """What turns: a pillar of mirrors, eight fish of ice on poles of gold, and a striped roof with snow in its folds."""
    m.lathe([(1.3, 0.0), (1.1, 0.5), (0.9, 0.9), (0.9, 3.7), (1.2, 4.3)], 8).paint("ivory")
    for k in range(8):
        a = (k + 0.5) / 8 * math.tau
        m.box(0.44, 1.9, 0.08).turn(math.degrees(a)).at(0.86 * math.sin(a), 1.4, 0.86 * math.cos(a)).paint(("iceSheet", "oddGold")[k % 2]).use(("window", "lamp")[k % 2])
    at = lambda r, a, y: (r * math.sin(a), y, r * math.cos(a))
    faces = Faces()
    n = 16
    for i in range(n):
        a0, a1 = i / n * math.tau, (i + 1) / n * math.tau
        way = (math.sin((a0 + a1) / 2), 1.0, math.cos((a0 + a1) / 2))
        colour = ("nightIce", "ivoryLight")[i % 2]
        for (r0, y0), (r1, y1) in (((5.6, 4.3), (3.4, 5.5)), ((3.4, 5.5), (1.3, 7.3)), ((1.3, 7.3), (0.25, 8.6))):
            faces.add(colour, [at(r0, a0, y0), at(r0, a1, y0), at(r1, a1, y1), at(r1, a0, y1)], way)
        faces.add("nightIceDark", [at(5.6, a0, 4.28), at(5.6, a1, 4.28), at(1.0, a1, 4.2), at(1.0, a0, 4.2)], (0, -1, 0))
        # The hem hangs in tongues, edged with gold, with an icicle at every other.
        mid = (a0 + a1) / 2
        faces.add(("ivoryLight", "nightIce")[i % 2], [at(5.64, a0, 4.34), at(5.64, a1, 4.34), at(5.7, a1, 3.8), at(5.7, a0, 3.8)], (way[0], 0, way[2]))
        faces.add(("ivoryLight", "nightIce")[i % 2], [at(5.7, a0, 3.8), at(5.7, a1, 3.8), at(5.72, mid, 3.3)], (way[0], 0, way[2]))
        x, y, z = at(5.72, a0, 3.7)
        m.box(0.2, 0.2, 0.2).turn(math.degrees(a0)).at(x, y, z).paint("oddGold").use("lamp")
        x, y, z = at(5.5, mid, 3.4)
        m.loft([[(x + p, 4.2, z + q) for p, q in ring(0.13, 4)], [(x, 3.2 - 0.5 * dice(i, 112), z)] * 4]).paint("iceSheet")
    faces.put(m)
    m.lathe([(5.68, 4.24), (5.8, 4.34), (5.6, 4.44)], 16).paint("crownGold")
    m.lathe([(3.46, 5.42), (3.56, 5.52), (3.3, 5.62)], 16).paint("crownGold")
    m.ball(0.42).at(0, 8.4, 0).paint("crownGoldLight")
    m.cone(0.16, 1.2, 6).at(0, 9.1, 0).paint("crownGoldLight")
    for i in range(9):
        a, t = dice(i, 113) * math.tau, dice(i, 114)
        r, y = 5.2 - 1.8 * t, 4.55 + 0.95 * t
        m.ball(0.6).scale(1.3, 0.3, 1.1).turn(i * 40).at(r * math.sin(a), y - 0.1, r * math.cos(a)).paint("snowBright")
    for k in range(8):
        a, r = k / 8 * math.tau, (4.2, 3.0)[k % 2]
        x, _, z = at(r, a, 0)
        y = 1.0 + 0.5 * (k % 3) / 2
        m.cylinder(0.06, 4.3, 5).at(x, 0, z).paint("crownGoldLight")
        # It swims the way that all of it turns.
        turn = math.degrees(a) + 90
        body = (("iceSheet", "iceBlue"), ("blossomLight", "ivoryLight"), ("iceBlue", "nightIceLight"), ("oddGold", "ivoryLight"))[k % 4]
        with m.group() as fish:
            m.loft([[(0, 0, 1.15)] * 6, [(p * 0.3, q * 0.4, 0.6) for p, q in ring(1, 6)], [(p * 0.42, q * 0.6, 0.0) for p, q in ring(1, 6)], [(p * 0.26, q * 0.36, -0.7) for p, q in ring(1, 6)], [(p * 0.07, q * 0.16, -1.05) for p, q in ring(1, 6)]]).paint(body[0])
            m.loft([[(w, 0.05, -0.95), (w, 0.62, -1.6), (w, 0.0, -1.35), (w, -0.5, -1.6)] for w in (-0.05, 0.05)]).paint(body[1])
            m.loft([[(w, 0.5, 0.5), (w, 1.0, -0.1), (w, 0.5, -0.5)] for w in (-0.05, 0.05)]).paint(body[1])
            m.box(0.5, 0.12, 0.44).at(0, 0.5, 0).paint("canvasRed")
            fish.turn(turn).at(x, y + 0.4, z)


#: The five bowls of the great water clock, the highest first: how far aside, how high and how wide.
BOWLS = ((1.9, 8.3, 1.15), (-1.95, 6.7, 1.3), (2.05, 5.0, 1.45), (-2.1, 3.3, 1.6))


@thing("while-great-bowls")
def great_bowls(m, v):
    """The water clock of spring: a pillar with a clock in its head, four arms for bowls that fill and tip, and a round pool."""
    m.lathe([(4.7, -0.05), (4.6, 0.34)], 20).paint("ivoryDark")
    m.lathe([(4.2, 0.3), (4.3, 0.95), (4.5, 1.1), (3.9, 1.1), (3.8, 0.6)], 20).paint("ivoryLight")
    m.lathe([(4.34, 0.62), (4.42, 0.8)], 20).paint("nightIce")
    flat(m, ring(3.86, 20), 0.86).paint("whileIce")
    flat(m, ring(2.9, 14, 0.2), 0.872).paint("whileIcePale")
    for k in range(12):
        a = k / 12 * math.tau
        m.box(0.3, 0.2, 0.2).turn(math.degrees(a)).at(4.44 * math.sin(a), 0.6, 4.44 * math.cos(a)).paint("crownGoldLight")
    square = lambda half, y: [(-half, y, -half - 0.3), (half, y, -half - 0.3), (half, y, half - 0.3), (-half, y, half - 0.3)]
    m.loft([square(1.1, 0.2), square(1.0, 1.5)]).paint("nightIce")
    n = 8
    for i in range(n):
        y0, y1 = 1.5 + 7.6 * i / n, 1.5 + 7.6 * (i + 1) / n
        m.loft([square(0.84 - 0.03 * i, y0), square(0.82 - 0.03 * i, y1 - 0.05)]).paint(STONE[i % 3])
    for y in (1.46, 5.2, 9.0):
        m.loft([square(1.0, y), square(1.0, y + 0.2)]).paint("crownGold")
    m.loft([square(1.15, 9.2), square(1.15, 11.2)]).paint("ivoryLight")
    m.loft([square(1.36, 11.2), square(1.36, 11.44)]).paint("crownGold")
    m.loft([square(1.3, 11.44), [(0, 14.0, -0.3)] * 4]).paint("nightIce")
    m.ball(0.3).at(0, 13.8, -0.3).paint("crownGoldLight")
    m.cone(0.1, 0.9, 5).at(0, 14.3, -0.3).paint("crownGoldLight")
    for turn, (x, z) in ((0, (0, 0.9)), (90, (1.2, -0.3))):
        s, c = math.sin(math.radians(turn)), math.cos(math.radians(turn))
        put = lambda size, out, y=10.2: [(x + p * c + out * s, y + q, z + out * c - p * s) for p, q in ring(size, 14)]
        m.loft([put(0.92, -0.05), put(0.92, 0.06)]).paint("crownGold")
        m.loft([put(0.78, 0.0), put(0.78, 0.1)]).paint("oddGold").use("window")
        for k in range(12):
            a = k / 12 * math.tau
            p, q = 0.62 * math.sin(a), 0.62 * math.cos(a)
            m.box(0.1, 0.1, 0.1).at(x + p * c + 0.1 * s, 10.15 + q, z + 0.1 * c - p * s).paint("nightIceDark")
        for lean, long in ((50, 0.36), (-60, 0.52)):
            m.box(0.08, long, 0.05).tilt(z=lean).turn(turn).at(x + 0.14 * s, 10.2, z + 0.14 * c).paint("nightIceDark")
    for x, y, r in BOWLS:
        side = math.copysign(1, x)
        for z in (-0.12, 0.72):
            m.loft([[(side * 0.5, y - 1.0 + w, z - 0.12), (side * 0.5, y - 1.0 + w, z + 0.12), (x, y + w * 0.6 - 0.05, z + 0.12), (x, y + w * 0.6 - 0.05, z - 0.12)] for w in (0.0, 0.3)]).paint("nightIceDark")
        m.cylinder(0.1, 1.5, 6).tilt(x=90).at(x, y, -0.4).paint("crownGoldLight")
    for i in range(12):
        a = i / 12 * math.tau
        if i % 3:
            m.rock(0.3 + 0.24 * dice(i, 121), 0.2, 1).scale(1.3, 0.7, 1).turn(i * 50).at(4.8 * math.sin(a), 0, 4.8 * math.cos(a)).paint(("whileDrift", "whileLeaf", "whileTurfDeep")[i % 3])
    m.light(0, 10.2, 1.6)
    m.stands(8.6)


@thing("while-bowl", 4, sits="joint")
def bowl(m, v):
    """One of its bowls, on the pin that it tips about, which lies a little under its rim."""
    r = BOWLS[v][2]
    m.lathe([(0.2, -r * 0.62), (r * 0.62, -r * 0.5), (r * 0.94, -r * 0.14), (r, 0.16), (r * 1.08, 0.24), (r * 0.9, 0.24), (r * 0.82, -0.02), (r * 0.5, -r * 0.34), (0.1, -r * 0.42)], 14).paint("crownGold")
    band = Faces()
    for i in range(14):
        a0, a1 = (i + 0.5) / 14 * math.tau, (i + 1.5) / 14 * math.tau
        spot = lambda out, y, a: (out * math.cos(a), y, out * math.sin(a))
        band.add("nightIce", [spot(r * 1.0, -0.06, a0), spot(r * 1.0, -0.06, a1), spot(r * 1.05, 0.1, a1), spot(r * 1.05, 0.1, a0)], (math.cos((a0 + a1) / 2), 0, math.sin((a0 + a1) / 2)))
    band.put(m)
    m.ball(0.16).at(0, -r * 0.62 - 0.26, 0).paint("crownGoldLight")
    for z in (-1, 1):
        m.box(0.2, 0.3, 0.14).at(0, -0.12, z * r * 1.02).paint("nightIceDark")


@thing("while-bowl-water", 4, sits="joint")
def bowl_water(m, v):
    """And what is in it, which the page lets rise."""
    r = BOWLS[v][2]
    flat(m, ring(r * 0.88, 12), 0.0).paint("poolTurquoise")
    flat(m, ring(r * 0.56, 10, 0.2), 0.012).paint("poolMint")


@thing("while-pour", sits="joint")
def pour(m, v):
    """Water on its way from one bowl to the next, a metre of it, down from its lip."""
    m.loft([[(p, 0, q) for p, q in ring(0.2, 5)], [(p, -1, q) for p, q in ring(0.13, 5)]]).paint("poolMint")
    m.box(0.12, 1.0, 0.3).at(0.06, -1, 0).paint("ivoryLight")


@thing("while-pendulum-hall")
def pendulum_hall(m, v):
    """The Hall of Pendulums: ten pillars, a comb of ribs, and a narrow blue roof, open to the sky on both sides. One walks right through."""
    h = SHAPE["hall"]
    long, wide = h["long"], h["wide"]
    for i in range(round(long / 1.3) + 1):
        for k in range(5):
            x, z = -long / 2 - 0.6 + (long + 1.2) * i / round(long / 1.3), -wide / 2 + wide * k / 4
            flat(m, [(x - 0.62, z - 0.78), (x + 0.6, z - 0.78), (x + 0.6, z + 0.78), (x - 0.62, z + 0.78)], 0.05 + 0.006 * ((i + k) % 2)).paint(("ivoryLight", "nightIceLight")[(i + k) % 2])
    for side in (-1, 1):
        z = side * wide / 2
        for i in range(5):
            x = (i / 4 - 0.5) * long
            m.box(0.84, 0.4, 0.84).at(x, -0.05, z).paint("nightIce")
            m.lathe([(0.34, 0.3), (0.28, 0.6), (0.26, 3.6), (0.38, 4.0)], 8).at(x, 0, z).paint(STONE[i % 2])
            m.box(0.86, 0.2, 0.86).at(x, 3.98, z).paint("crownGold")
        m.box(long + 1.0, 0.5, 0.8).at(0, 4.16, z).paint("ivoryLight")
        m.box(long + 1.1, 0.12, 0.9).at(0, 4.64, z).paint("crownGold")
        for i in range(9):
            m.ball(0.34 + 0.24 * dice(i, side, 131)).scale(1.5, 0.45, 1.0).at((i / 8 - 0.5) * long, 4.7, z).paint(("whileDrift", "whileLeaf", "whileLeafDeep")[i % 3]).use("leaves")
    for i in range(9):
        x = (i / 8 - 0.5) * long
        for side in (-1, 1):
            spots = [(side * wide / 2, 4.6), (side * wide * 0.44, 5.9), (side * wide * 0.27, 7.1), (0, 7.8)]
            for (z0, y0), (z1, y1) in zip(spots, spots[1:]):
                m.loft([[(x + dx, y0 + dy, z0) for dx, dy in ((-0.13, 0), (0.13, 0), (0.13, 0.26), (-0.13, 0.26))], [(x + dx, y1 + dy, z1) for dx, dy in ((-0.13, 0), (0.13, 0), (0.13, 0.26), (-0.13, 0.26))]]).paint(("ivory", "crownGold")[i % 2])
    for side in (-1, 1):
        for k, (z0, y0, z1, y1) in enumerate(((1.5, 7.24, 0.8, 7.72), (0.8, 7.72, 0, 8.2))):
            m.loft([[(x, y0, side * z0), (x, y1, side * z1), (x, y1 + 0.14, side * z1), (x, y0 + 0.2, side * z0)] for x in (-long / 2 - 0.5, long / 2 + 0.5)]).paint(("nightIceDark", "nightIce")[k])
    m.box(long + 1.3, 0.24, 0.24).at(0, 8.22, 0).paint("crownGoldLight")
    for x in (-long / 2 - 0.6, long / 2 + 0.6):
        m.ball(0.3).at(x, 8.3, 0).paint("crownGoldLight")
        turned = math.copysign(1, x)
        m.loft([[(x + w, 6.5 + q * 1.0, p * 1.0) for p, q in ring(1, 14)] for w in (-0.1, 0.1)]).paint("crownGold")
        m.loft([[(x + turned * 0.12 + w, 6.5 + q * 0.84, p * 0.84) for p, q in ring(1, 14)] for w in (-0.04, 0.04)]).paint("ivoryLight").use("window")
        for k in range(12):
            a = k / 12 * math.tau
            m.box(0.08, 0.12, 0.1).at(x + turned * 0.2, 6.44 + 0.66 * math.cos(a), 0.66 * math.sin(a)).paint("nightIceDark")
    m.light(0, 4.4, 0)


@thing("while-hall-pendulum", 2, sits="joint")
def hall_pendulum(m, v):
    """One of its pendulums, hung by the top: a sun, or a moon."""
    long = 4.5
    m.box(0.1, long, 0.1).at(0, -long, 0).paint("crownGold")
    m.box(0.3, 0.16, 0.16).at(0, -long * 0.55, 0).paint("nightIce")
    face = lambda size, x: [(x, -long + q, p) for p, q in ring(size, 14)]
    m.loft([face(0.56, -0.14), face(0.66, 0), face(0.56, 0.14)]).paint(("crownGold", "ivoryLight")[v])
    for x in (-0.18, 0.18):
        m.loft([face(0.4, x - 0.03), face(0.4, x + 0.03)]).paint(("oddGold", "nightIce")[v]).use("lamp" if v == 0 else "solid")
    m.cone(0.12, 0.36, 5).tilt(x=180).at(0, -long - 0.6, 0).paint("crownGoldLight")


# --- Time everywhere ------------------------------------------------------------------------------------


@thing("while-cog", 2, sits="free")
def cog(m, v):
    """A great cog on its edge, turning about z, half of it in the ground."""
    teeth, spokes = ((14, 5), (18, 6))[v]
    metal, rim_ = (("bellBronze", "bellBronzeDark"), ("crownGoldDark", "bellBronzeDark"))[v]
    n = teeth * 2
    at = lambda r, a, z: (r * math.sin(a), r * math.cos(a), z)
    faces = Faces()
    for i in range(n):
        a0, a1 = i / n * math.tau, (i + 1) / n * math.tau
        r = 2.05 if i % 2 else 1.72
        mid = ((math.sin((a0 + a1) / 2)), math.cos((a0 + a1) / 2))
        for z, way in ((0.2, 1), (-0.2, -1)):
            faces.add(metal, [at(1.24, a0, z), at(r, a0, z), at(r, a1, z), at(1.24, a1, z)], (0, 0, way))
            faces.add("crownGold", [at(1.3, a0, z * 1.12), at(1.44, a0, z * 1.12), at(1.44, a1, z * 1.12), at(1.3, a1, z * 1.12)], (0, 0, way))
        faces.add(rim_, [at(r, a0, -0.2), at(r, a1, -0.2), at(r, a1, 0.2), at(r, a0, 0.2)], (mid[0], mid[1], 0))
        faces.add(rim_, [at(1.24, a0, -0.2), at(1.24, a1, -0.2), at(1.24, a1, 0.2), at(1.24, a0, 0.2)], (-mid[0], -mid[1], 0))
        s = 1 if i % 2 else -1
        faces.add(rim_, [at(1.72, a0, -0.2), at(2.05, a0, -0.2), at(2.05, a0, 0.2), at(1.72, a0, 0.2)], (-s * math.cos(a0), s * math.sin(a0), 0))
    faces.put(m)
    for k in range(spokes):
        a = k / spokes * math.tau
        m.box(0.24, 1.1, 0.24).tilt(z=-math.degrees(a)).at(0.2 * math.sin(a), 0.2 * math.cos(a), 0).paint(metal)
    disc(m, 0, 0, 0, 0.42, 0.56, 10).paint("nightIce")
    disc(m, 0, 0, 0, 0.2, 0.7, 8).paint("crownGoldLight")


@thing("while-face")
def face(m, v):
    """The face of a clock without hands, laid into the ground as paving."""
    at = lambda r, a: (r * math.sin(a), r * math.cos(a))
    flat(m, ring(2.7, 24), 0.05).paint("ivoryDark")
    for i in range(24):
        a0, a1 = i / 24 * math.tau, (i + 1) / 24 * math.tau
        flat(m, [at(1.7, a0 + 0.01), at(2.55, a0 + 0.01), at(2.55, a1 - 0.01), at(1.7, a1 - 0.01)], 0.06).paint(("nightIce", "nightIceDark")[i % 2])
    for i in range(12):
        a0, a1 = i / 12 * math.tau, (i + 1) / 12 * math.tau
        flat(m, [at(0.62, a0 + 0.02), at(1.6, a0 + 0.02), at(1.6, a1 - 0.02), at(0.62, a1 - 0.02)], 0.06).paint(("ivoryLight", "ivory", "ivoryWarm")[i % 3])
        s = 0.07 if i % 3 == 0 else 0.04
        flat(m, [at(1.85, a0), at(2.12, a0 - s), at(2.42, a0), at(2.12, a0 + s)], 0.07).paint("crownGoldLight")
    flat(m, ring(0.5, 10), 0.066).paint("crownGold")


@thing("while-float", 3, sits="free")
def floating(m, v):
    """A piece of the island that has come loose from its hour and hangs in the air, with what stood on it."""
    size = (2.0, 1.5, 1.2)[v]
    rows = [[(p * size * k * (0.86 + 0.28 * dice(i, j, v)), y * size, q * size * k * (0.86 + 0.28 * dice(i, j, v + 1))) for i, (p, q) in enumerate(ring(1, 9))] for j, (y, k) in enumerate(((-1.5, 0.1), (-0.95, 0.42), (-0.4, 0.8), (-0.08, 1.0)))]
    for i, (a, b) in enumerate(zip(rows, rows[1:])):
        m.loft([a, b]).paint(("ivoryDark", "ivoryCool", "ivory")[i])
    m.loft([rows[-1], [(x * 1.03, 0.1 * size, z * 1.03) for x, _, z in rows[-1]]]).paint("whileTurf")
    top = 0.1 * size
    for i in range(5):
        a = i / 5 * math.tau + v
        m.rock(0.26, 0.2, 1).scale(1.3, 0.7, 1).at(size * 0.72 * math.cos(a), top - 0.03, size * 0.72 * math.sin(a)).paint(("whileDrift", "whileTurfDeep", "whileLeaf")[i % 3])
    if v == 0:
        m.loft([[(p, top - 0.1, q) for p, q in ring(0.17, 6)], [(0.3 + p, top + 1.5, q) for p, q in ring(0.1, 6)]]).paint("post")
        for i, (x, y, z, r) in enumerate(((0.3, 1.4, 0, 0.8), (0.9, 1.6, 0.2, 0.55), (-0.3, 1.7, 0.1, 0.55), (0.3, 2.1, -0.1, 0.55))):
            m.ball(r).scale(1.05, 0.78, 1.05).turn(i * 47).at(x, top + y - 0.4, z).paint(LEAF[i % 3]).use("leaves")
    elif v == 1:
        with m.group() as piece:
            disc(m, 0, 0, 0, 0.9, 0.2, 14).paint("ivoryLight")
            marks(m, 0, 0, 0.11, 0.9)
            pointer(m, 0, 0, 0.12, 0.6, 0.06, 1.4)
            piece.tilt(x=-14, z=12).at(0, top + 0.72, 0)
    else:
        m.lathe([(0.3, 0), (0.3, 0.16), (0.2, 0.24), (0.18, 1.2), (0.3, 1.36)], 8).at(0, top - 0.02, 0).paint("ivoryLight")
        m.lathe([(0.2, 0), (0.2, 0.1), (0.05, 0.3), (0.2, 0.5), (0.2, 0.6)], 8).at(0, top + 1.34, 0).paint("oddGold").use("lamp")


@thing("while-two-tree")
def two_tree(m, v):
    """
    A very old tree on the line between two seasons, which runs through it along x: the one half of
    its crown is of the one, and the other of the other.
    """
    spine = ((0, 0, 0, 0.72), (0.1, 1.6, 0, 0.5), (0, 3.0, 0, 0.42), (0, 4.2, 0, 0.24))
    for (ax, ay, az, ar), (bx, by, bz, br) in zip(spine, spine[1:]):
        m.loft([[(ax + p, ay, az + q) for p, q in ring(ar, 9)], [(bx + p, by, bz + q) for p, q in ring(br, 9)]]).paint("post")
    for k in range(6):
        a = k / 6 * math.tau + 0.3
        m.loft([[(1.0 * math.cos(a) + p, -0.05, 1.0 * math.sin(a) + q) for p, q in ring(0.3, 5)], [(0.3 * math.cos(a) + p, 1.1, 0.3 * math.sin(a) + q) for p, q in ring(0.12, 5)]]).paint("post")
        x, z = 1.8 * math.cos(a), 1.8 * math.sin(a)
        m.loft([[(p, 2.4, q) for p, q in ring(0.2, 5)], [(x + p, 4.2, z + q) for p, q in ring(0.1, 5)]]).paint("post")
    for side in (-1, 1):
        for i, (x, y, z, r) in enumerate(((0.0, 4.4, 1.3, 1.5), (1.8, 4.0, 1.2, 1.25), (-1.8, 4.1, 1.2, 1.3), (0.6, 5.6, 1.0, 1.2), (-0.9, 5.7, 0.9, 1.1), (0.2, 3.6, 2.4, 1.05), (0.0, 6.7, 0.7, 0.85))):
            z *= side
            m.ball(r).roughen(0.07).scale(1.08, 0.78, 0.98).turn(i * 47).at(x, y - r * 0.8, z).paint(LEAF[i % 2])
            m.ball(r * 0.76).roughen(0.08).scale(1.08, 0.6, 1.0).turn(i * 31).at(x - 0.1 * r, y + r * 0.02, z).paint("whileLeafPale" if i % 3 != 1 else "whileLeaf")
        for k in range(8):
            a = side * (0.3 + 2.5 * k / 7)
            r = 1.7 + 1.2 * dice(k, side, 141)
            m.rock(0.34 + 0.24 * dice(k, side, 142), 0.2, 1).scale(1.5, 0.3, 1.1).turn(k * 71).at(r * math.cos(a), 0, r * math.sin(a)).paint(("whileDrift", "whileBloomTwo", "whileDrift")[k % 3])
    # A bench runs round the foot of it.
    for i in range(8):
        a = i / 8 * math.tau
        m.box(1.5, 0.12, 0.5).turn(math.degrees(a)).at(1.78 * math.sin(a), 0.44, 1.78 * math.cos(a)).paint(STONE[i % 3])
        m.box(0.24, 0.46, 0.3).turn(math.degrees(a)).at(1.78 * math.sin(a), 0, 1.78 * math.cos(a)).paint("nightIce")
    m.stands(4.2)


@thing("while-dune", 2)
def dune(m, v):
    """A dune with the wind still in it, and grass along its back."""
    long, wide, high = ((4.4, 2.3, 1.7), (3.6, 2.0, 1.3))[v]
    n = 12
    rows = []
    for y, k in ((-0.05, 1.0), (0.34, 0.82), (0.72, 0.52), (1.0, 0.14)):
        rows.append([(math.cos(i / n * math.tau) * long * k * (1 + 0.08 * math.sin(i * 2.3)) + 0.5 * y, y * high, math.sin(i / n * math.tau) * wide * k - 0.5 * y) for i in range(n)])
    for i, (a, b) in enumerate(zip(rows, rows[1:])):
        m.loft([a, b]).paint(("whileSandDeep", "whileSand", "whileSand")[i])
    faces = Faces()
    for k in range(22):
        t, s = dice(k, v, 151) - 0.5, dice(k, v, 152) - 0.5
        x, z = t * long * 1.1, s * wide * 0.8 - 0.3
        y = high * max(0.1, 1 - (x / long) ** 2 * 1.2 - (abs(z) / wide) * 0.9) - 0.15
        for way in ((0.4, 0.2, 0.8), (-0.4, 0.2, -0.8)):
            faces.add(("whileTurfDeep", "whileTurfPale")[k % 2], [(x - 0.1, y, z), (x + 0.1, y, z), (x + 0.3 * s, y + 0.5 + 0.4 * dice(k, 153), z)], way)
    faces.put(m, "leaves")
    m.stands(long * 1.6, wide * 1.5)


def crag(m, high, long, deep, steps, lean, seed, n=11):
    """A crag in steps, broad at the foot, with the season on every ledge and ice in its clefts. Each step is how high and how wide."""
    rows = []
    for j, (t, k) in enumerate(steps):
        row = []
        for i in range(n):
            a = i / n * math.tau
            r = k * (0.76 + 0.44 * dice(i, seed, 161)) * (1 + 0.16 * (dice(i, j // 2, 162) - 0.5))
            y = high * t + (0.13 * high * t * (dice(i, j // 2, 163) - 0.5) if j < len(steps) - 1 else 0) - 0.1 * (j == 0)
            row.append((r * long * math.cos(a) + lean * t, y, r * deep * math.sin(a)))
        rows.append(row)
    faces = Faces()
    for j, (low, up) in enumerate(zip(rows, rows[1:])):
        is_ledge = steps[j + 1][0] - steps[j][0] < 0.03
        for i in range(n):
            q, a = (i + 1) % n, (i + 0.5) / n * math.tau
            if is_ledge or j == len(steps) - 2:
                colour = ("whileDrift", "whileTurfPale")[int(dice(i, j, 164) * 2)]
            else:
                colour = ("rockLight", "rock", "ivoryShade", "whileIce", "rock", "rockLight", "whileDrift")[int(dice(i, j, 165 + seed) * 7)]
            faces.add(colour, [low[i], low[q], up[q], up[i]], (math.cos(a), 6 if is_ledge else 0.3, math.sin(a)))
    faces.put(m)


@thing("while-peak", 2)
def peak(m, v):
    """One of the horns behind the Fell, on broad feet and shoulders."""
    steps = ((0, 1.0), (0.09, 0.9), (0.1, 0.8), (0.25, 0.68), (0.26, 0.57), (0.45, 0.46), (0.46, 0.36), (0.7, 0.23), (0.71, 0.17), (0.9, 0.08), (1.0, 0.015))
    crag(m, (14.0, 16.5)[v], 7.2, 6.4, steps, (-1.7, 1.7)[v], v)
    for i in range(6):
        a = i / 6 * math.tau
        m.rock(0.9 + 0.6 * dice(i, v, 166), 0.26, 1).turn(i * 50).at(6.6 * math.cos(a), -0.1, 5.8 * math.sin(a)).paint(("rockLight", "whileDrift", "rock")[i % 3])


@thing("while-saddle")
def saddle(m, v):
    """What joins two horns to one ridge: low, long and uneven. Its length is along x."""
    crag(m, 7.4, 7.0, 4.4, ((0, 1.0), (0.2, 0.9), (0.21, 0.78), (0.52, 0.64), (0.53, 0.52), (0.84, 0.36), (1.0, 0.14)), 0.5, 5, 12)