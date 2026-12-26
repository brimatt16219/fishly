"""
The Rest of Winter (task 5.73.5): the hollow behind Quarterholm's snowbank, where it is
always the same evening, with a cabin, a pool under plates of ice, and a cupboard full
of summer. The outlines are in packages/content/src/insides/restOfWinter.json, and what
stands where in restOfWinter.ts beside it.
"""

import math

from bobbers import bobber
from inside_caves import slabs
from insides import Room, THICK, boards, within
from kit import model
from townsfolk import FRONT, arm, beard, body, eyes, hair_cap, head_of, legs, skull, townsperson

GROUP = "inside-rest-of-winter"


def rest(name, variants=1, sits="ground"):
    return model(name, GROUP, variants=variants, sits=sits)


def evening(m, long, high, edge):
    """An evening for a wall: dark blue over darker, a few stars in it, the tops of firs, and a bank of snow along its foot."""
    wide = long + THICK * 0.9
    m.box(wide, high, THICK).at(0, 0, -THICK / 2).paint("nightIceDark")
    m.box(wide, high * 0.44, 0.05).at(0, 0, 0.02).paint("nightIce")
    for i in range(int(long * 0.8)):
        x, y = m.between(-long / 2 + 0.2, long / 2 - 0.2), m.between(high * 0.55, high - 0.3)
        m.box(0.07, 0.07, 0.04).at(x, y, 0.02).paint(m.pick(("moonlight", "oddGold", "finEdge"))).use("glow")
    count = max(2, round(long / 0.95))
    for i in range(count):
        x = -long / 2 + (i + 0.5) * long / count
        h = m.between(1.3, 2.5)
        m.loft([[(x - 0.55, 0.3, 0.05), (x + 0.55, 0.3, 0.05), (x + 0.55, 0.3, 0.1), (x - 0.55, 0.3, 0.1)], [(x, h, 0.06), (x, h, 0.06), (x, h, 0.08), (x, h, 0.08)]]).paint("serpentDeep" if i % 2 else "pineDark")
    each = long / max(1, round(long / 2.3))
    for i in range(max(1, round(long / 2.3))):
        x = -long / 2 + (i + 0.5) * each
        h = 0.5 + 0.22 * ((i * 2 + edge.way) % 3)
        m.loft([[(x - each / 2, 0, -0.1), (x + each / 2, 0, -0.1), (x + each / 2, 0, 0.9), (x - each / 2, 0, 0.9)], [(x - each / 2, h, -0.1), (x + each / 2, h, -0.1), (x + each * 0.36, h, 0.34), (x - each * 0.36, h, 0.34)]]).paint("snow" if i % 2 else "snowShade")
    m.box(wide, 0.14, THICK + 0.1).at(0, high, -THICK / 2).paint("snowViolet")


def logs(m, long, high, edge):
    """Round logs, one on another, with moss pushed in between."""
    wide = long + THICK * 0.8
    m.box(wide, high, THICK).at(0, 0, -THICK / 2).paint("wreckHull")
    for i in range(int(high / 0.4)):
        m.box(long, 0.32, 0.12).at(0, 0.04 + i * 0.4, 0.05).paint("bootLeather" if i % 2 else "plankDark")
    m.box(wide, 0.14, THICK + 0.1).at(0, high, -THICK / 2).paint("snow")


def june(m, long, high, edge):
    """A wall of June: sky down to a line of wheat, and each ear of it painted with care."""
    wide = long + THICK * 0.8
    m.box(wide, high, THICK).at(0, 0, -THICK / 2).paint("cloudBlue")
    m.box(wide, 1.0, 0.04).at(0, 0, 0.02).paint("meadowGold")
    for i in range(round(long / 0.4)):
        x = -long / 2 + 0.2 + i * 0.4
        h = 1.0 + 0.16 * ((i * 5) % 4)
        m.box(0.08, h, 0.05).at(x, 0, 0.05).paint("wheat")
        m.box(0.16, 0.3, 0.07).at(x, h, 0.05).paint("sunGold")
    m.box(wide, 0.12, THICK + 0.1).at(0, high, -THICK / 2).paint("wheat")


_hollow = Room("restOfWinter.json", "winter-hollow", GROUP)
_hollow.floor(slabs(("snow", "snowShade", "snow", "snowLilac"), 105, 1.2, 2.8, 0.018), stub="snowShade", under="snowShade", rim="snowViolet")
_hollow.walls(evening)
_cabin = Room("restOfWinter.json", "winter-cabin", GROUP)
_cabin.floor(boards(("plank", "wreckDeckDark", "plankDark", "plank"), 0.44), stub="wreckHull", under="wreckTar")
_cabin.walls(logs)
_summer = Room("restOfWinter.json", "rest-of-summer", GROUP)
_summer.floor(slabs(("springTurf", "meadow", "springTurfDark", "springPale"), 60, 0.5, 1.2), stub="meadowGold", under="meadowDark")
_summer.walls(june)


# --- The pool, frozen --------------------------------------------------------------

_POOL = _hollow.pools["black"][1]


def _clipped(x0, x1, z0, z1):
    """What of the pool lies within a square: its outline cut at each of the four sides."""
    ring = list(_POOL)
    for axis, limit, keep in ((0, x0, 1), (0, x1, -1), (1, z0, 1), (1, z1, -1)):
        out = []
        for a, b in zip(ring, ring[1:] + ring[:1]):
            ina, inb = (a[axis] - limit) * keep >= 0, (b[axis] - limit) * keep >= 0
            if ina:
                out.append(a)
            if ina != inb:
                t = (limit - a[axis]) / (b[axis] - a[axis])
                out.append((a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t))
        ring = out
    return ring


@model("rest-ice", GROUP, variants=6, sits="free")
def rest_ice(m, v):
    """A plate of ice, where it lies: 0 to 2 over the black pool, 3 to 5 under the lights, each to its band and third."""
    z0, z1 = ((-7, -2.2), (-13, -7))[v // 3]
    x0, x1 = ((-12.5, -3.6), (-3.6, 4), (4, 11))[v % 3]
    ring = _clipped(x0 + 0.05, x1 - 0.05, z0 + 0.05, z1 - 0.05)
    m.land(ring, 0.7, 0.5).paint(("iceDeep", "nightIceLight")[v // 3])
    xs, zs = [p[0] for p in ring], [p[1] for p in ring]
    for i in range(9):
        x, z, r = m.between(min(xs), max(xs)), m.between(min(zs), max(zs)), m.between(0.4, 1.1)
        patch = [(x + r * math.sin(k / 6 * math.tau) * 1.4, z + r * math.cos(k / 6 * math.tau)) for k in range(6)]
        if all(within(ring, px, pz) for px, pz in patch):
            m.land(patch, 0.72, 0.68).paint(m.pick(("iceBlue", "snowViolet", "snow")))
    # The writing of skates, and a crack or two.
    for i in range(5):
        x, z = m.between(min(xs) + 1, max(xs) - 1), m.between(min(zs) + 0.6, max(zs) - 0.6)
        if within(ring, x, z):
            m.box(m.between(0.8, 1.7), 0.02, 0.05).turn(m.between(0, 180)).at(x, 0.71, z).paint("moonlight")
    m.stands()


# --- Out in the evening ------------------------------------------------------------------


@model("snow-gap", "islet-quarterholm")
def snow_gap(m, v):
    """A bank of snow with a gap in it, to +z, and in the gap an evening that is not the one outside."""
    m.lathe([(2.3, -0.1), (2.1, 0.8), (1.3, 1.6), (0, 1.9)], 12).scale(1, 1, 0.7).at(0, 0, -0.5).paint("snow")
    m.lathe([(1.5, 1.2), (0.8, 1.7), (0, 1.98)], 9).scale(1, 1, 0.7).at(-0.3, 0, -0.5).paint("paintWhite")
    for x, z, r in ((-1.9, 0.5, 0.7), (1.9, 0.4, 0.8), (1.2, 0.9, 0.45), (-1.3, 0.9, 0.4)):
        m.rock(r, 0.14).at(x, 0, z).paint("snowShade" if r < 0.6 else "snow")
    m.loft([[(-0.8, 0, 0.78), (0.8, 0, 0.78), (0.56, 1.24, 0.6), (-0.5, 1.3, 0.6)], [(-0.8, 0, 1.0), (0.8, 0, 1.0), (0.56, 1.24, 0.82), (-0.5, 1.3, 0.82)]]).paint("snowViolet")
    m.loft([[(-0.6, 0, 0.98), (0.6, 0, 0.98), (0.4, 1.04, 0.84), (-0.36, 1.08, 0.84)], [(-0.6, 0, 1.03), (0.6, 0, 1.03), (0.4, 1.04, 0.89), (-0.36, 1.08, 0.89)]]).paint("nightIceDark")
    for x, y in ((-0.2, 0.8), (0.16, 0.92), (0.05, 0.6)):
        m.box(0.05, 0.05, 0.04).at(x, y, 0.98).paint("moonlight").use("glow")
    m.box(0.16, 0.12, 0.04).at(-0.1, 0.14, 1.04).paint("windowLit").use("flame")
    m.stands(3.6, 1.8, 0, -0.2)


@rest("rest-fir", variants=3)
def rest_fir(m, v):
    """A fir with the snow still on it, and a small one that is only a hat."""
    high, wide, tiers = ((1.7, 0.85, 3), (3.9, 1.35, 4), (5.0, 1.6, 5))[v]
    m.cylinder(0.12 + 0.05 * v, 0.7, 6).paint("trunk")
    for i in range(tiers):
        t = i / tiers
        y, r = 0.4 + t * (high - 0.6), wide * (1 - t * 0.8)
        h = high / tiers * 1.25
        m.lathe([(r, y), (r * 0.94, y + 0.08), (0.05, y + h)], 8).turn(i * 23).paint("pineDark" if i % 2 else "pine")
        m.lathe([(r * 0.8, y + h * 0.2), (r * 0.62, y + h * 0.42), (0.02, y + h * 1.04)], 7).turn(i * 23 + 10).at(-0.05, 0, 0.03).paint("snow" if i % 2 else "snowShade")
    m.stands(0.5 + 0.12 * v)


@rest("rest-cabin")
def rest_cabin(m, v):
    """The cabin, its door and its porch to +z: logs, a window lit, a roof of snow, smoke that has all evening."""
    m.box(4.6, 2.1, 4.0).at(0, 0, -0.4).paint("wreckHull")
    for i in range(5):
        for z, d in ((1.62, 0.1), (-2.42, 0.1)):
            m.box(4.8, 0.32, d).at(0, 0.05 + i * 0.41, z).paint("bootLeather" if i % 2 else "plankDark")
        for x in (-2.32, 2.32):
            m.box(0.1, 0.32, 4.2).at(x, 0.05 + i * 0.41, -0.4).paint("plankDark" if i % 2 else "bootLeather")
    m.prism(5.4, 1.5, 5.2).at(0, 2.1, -0.1).paint("wreckHull")
    for side in (-1, 1):
        m.loft([[(side * 2.95, 2.0, z), (side * 2.95, 2.3, z), (0, 3.9, z), (0, 3.55, z)] for z in (-2.9, 2.7)]).paint("snow")
        m.loft([[(side * 3.0, 1.92, z), (side * 3.0, 2.1, z), (side * 2.0, 2.66, z), (side * 2.0, 2.5, z)] for z in (-2.95, 2.75)]).paint("snowShade")
    m.box(1.0, 1.7, 0.1).at(0, 0, 1.68).paint("paintRed")
    m.box(1.2, 0.12, 0.14).at(0, 1.7, 1.7).paint("woodPale")
    m.ball(0.06).at(0.34, 0.8, 1.76).paint("brass")
    m.box(0.8, 0.7, 0.08).at(-1.4, 0.8, 1.68).paint("windowLit").use("window")
    m.box(0.8, 0.7, 0.08).at(1.4, 0.8, 1.68).paint("windowLit").use("window")
    for x in (-1.4, 1.4):
        m.box(0.06, 0.7, 0.1).at(x, 0.8, 1.7).paint("woodPale")
        m.box(0.9, 0.1, 0.2).at(x, 0.72, 1.74).paint("snow")
    m.box(4.8, 0.14, 1.3).at(0, 0, 2.2).paint("plank")
    for x in (-2.2, 2.2):
        m.box(0.16, 2.1, 0.16).at(x, 0, 2.6).paint("plankDark")
    m.box(0.8, 2.0, 0.8).at(-1.3, 2.3, -1.4).paint("ruinStone")
    m.box(1.0, 0.16, 1.0).at(-1.3, 4.2, -1.4).paint("snow")
    m.light(0, 1.4, 2.6)
    m.stands(4.8, 4.2, 0, -0.4)


@rest("rest-woodpile")
def rest_woodpile(m, v):
    """Wood for one evening, which has turned out to be a good deal: split logs under a cap of snow, an axe in the block."""
    for row in range(3):
        for i in range(6 - row % 2):
            x = -1.05 + (row % 2) * 0.2 + i * 0.42
            m.cylinder(0.2, 1.1, 5).tilt(x=90).at(x, 0.2 + row * 0.36, -0.55).paint(("trunk", "plankDark", "bootLeather")[(i + row) % 3])
            m.cylinder(0.15, 0.03, 5).tilt(x=90).at(x, 0.2 + row * 0.36, 0.55).paint("woodPale")
    m.box(2.7, 0.18, 1.2).at(0, 1.1, 0).paint("snow")
    m.box(1.7, 0.12, 0.9).at(-0.2, 1.26, 0).paint("paintWhite")
    m.cylinder(0.34, 0.5, 8).at(1.8, 0, 0.5).paint("trunk")
    m.cylinder(0.3, 0.02, 8).at(1.8, 0.5, 0.5).paint("woodPale")
    with m.group() as axe:
        m.box(0.06, 0.8, 0.06).paint("woodPale")
        m.box(0.06, 0.18, 0.3).at(0, 0, 0.08).paint("iron")
    axe.tilt(z=-34).at(1.8, 0.48, 0.5)
    m.stands(3.0, 1.2, 0.2, 0)


@rest("rest-lantern")
def rest_lantern(m, v):
    """A post in the snow with a lantern on it, lit since about a quarter to nine."""
    m.lathe([(0.5, 0), (0.3, 0.18), (0, 0.24)], 8).paint("snow")
    m.box(0.12, 2.0, 0.12).paint("plankDark")
    m.box(0.6, 0.1, 0.1).at(0.2, 1.9, 0).paint("plankDark")
    m.box(0.26, 0.34, 0.26).at(0.42, 1.46, 0).paint("lantern").use("lamp")
    m.box(0.34, 0.07, 0.34).at(0.42, 1.8, 0).paint("iron")
    m.box(0.3, 0.05, 0.3).at(0.42, 1.42, 0).paint("iron")
    m.box(0.36, 0.08, 0.36).at(0.42, 1.86, 0).paint("snow")
    m.light(0.42, 1.6, 0)


@rest("rest-sledge")
def rest_sledge(m, v):
    """A sledge for two, with one scarf."""
    for x in (-0.32, 0.32):
        m.box(0.07, 0.1, 1.7).paint("paintRed").at(x, 0, 0)
        with m.group() as horn:
            m.box(0.07, 0.4, 0.1).paint("paintRed")
        horn.tilt(x=-24).at(x, 0.05, 0.84)
        for z in (-0.5, 0.4):
            m.box(0.07, 0.26, 0.07).at(x, 0.08, z).paint("plank")
    for i in range(4):
        m.box(0.18, 0.06, 1.5).at(-0.3 + i * 0.2, 0.34, 0).paint("woodPale")
    m.box(0.7, 0.05, 0.2).at(0.05, 0.4, -0.3).paint("clothTeal")
    m.box(0.18, 0.4, 0.05).at(0.42, 0.02, -0.3).paint("clothTeal")


@rest("rest-drift", variants=2)
def rest_drift(m, v):
    """Snow that nobody has walked on."""
    r = (1.5, 1.0)[v]
    m.lathe([(r, -0.05), (r * 0.8, 0.26), (r * 0.4, 0.5), (0, 0.56)], 9).scale(1.3, 1, 0.8).paint("snow")
    m.lathe([(r * 0.55, 0.34), (r * 0.3, 0.54), (0, 0.6)], 8).scale(1.3, 1, 0.8).at(-0.1, 0, -0.08).paint("paintWhite")


@rest("rest-camera")
def rest_camera(m, v):
    """A camera with a bellows on three legs, a cloth over the back of it, pointed at the pool (+z)."""
    for a in (0, 120, 240):
        with m.group() as leg:
            m.box(0.06, 1.3, 0.06).paint("woodPale")
        t = math.radians(a)
        leg.tilt(x=-15).turn(a).at(0.34 * math.sin(t), 0, 0.34 * math.cos(t))
    m.box(0.5, 0.46, 0.2).at(0, 1.24, -0.12).paint("bootLeather")
    for i in range(3):
        m.box(0.42 - i * 0.05, 0.38 - i * 0.05, 0.08).at(0, 1.28 + i * 0.025, 0.02 + i * 0.09).paint("clothPurple" if i % 2 else "eye")
    m.cylinder(0.1, 0.12, 8).tilt(x=90).at(0, 1.47, 0.26).paint("brass")
    m.box(0.56, 0.5, 0.16).at(0, 1.22, -0.28).paint("clothNavy")
    m.box(0.56, 0.06, 0.34).at(0, 1.7, -0.18).paint("clothNavy")


@rest("rest-summer-door")
def rest_summer_door(m, v):
    """A small yellow door in the snow, to +z, no taller than a cupboard's, with warm light under it and one daisy."""
    m.lathe([(1.5, -0.1), (1.3, 0.8), (0.7, 1.5), (0, 1.7)], 10).scale(1, 1, 0.7).at(0, 0, -0.5).paint("snow")
    m.box(1.3, 1.4, 0.2).at(0, 0, 0.42).paint("woodPale")
    m.box(1.0, 1.2, 0.12).at(0, 0.06, 0.5).paint("sunGold")
    for x in (-0.25, 0.25):
        m.box(0.36, 0.46, 0.04).at(x, 0.14, 0.57).paint("coralYellow")
        m.box(0.36, 0.36, 0.04).at(x, 0.74, 0.57).paint("coralYellow")
    m.box(1.0, 0.06, 0.06).at(0, 0, 0.56).paint("windowLit").use("flame")
    m.ball(0.05).at(0.38, 0.62, 0.6).paint("brass")
    m.land([(-0.7, 0.6), (0.7, 0.6), (0.5, 1.2), (-0.5, 1.2)], 0.05, -0.05, 0.08).paint("springTurf")
    m.box(0.04, 0.24, 0.04).at(0.5, 0, 0.95).paint("palmLeaf")
    m.cylinder(0.1, 0.04, 7).at(0.5, 0.24, 0.95).paint("paintWhite")
    m.cylinder(0.05, 0.06, 6).at(0.5, 0.24, 0.95).paint("sunGold")
    m.light(0, 0.4, 1.0)
    m.stands(1.8, 1.4, 0, -0.1)


@rest("rest-mat")
def rest_mat(m, v):
    """A mat of rushes, trodden flat."""
    m.box(1.4, 0.05, 0.8).paint("thatch")
    for i in range(4):
        m.box(0.12, 0.03, 0.8).at(-0.5 + i * 0.33, 0.04, 0).paint("rope")
    m.stands()


# --- In the cabin -----------------------------------------------------------------------------


@rest("rest-stove")
def rest_stove(m, v):
    """The stove: iron, on bent legs, a kettle on it, its door open. The page puts the fire in."""
    for x in (-0.42, 0.42):
        for z in (-0.3, 0.3):
            m.box(0.1, 0.26, 0.1).at(x, 0, z).paint("iron")
    m.box(1.1, 0.9, 0.86).at(0, 0.24, 0).paint("clothGrey").bevel(0.05)
    m.box(1.24, 0.1, 1.0).at(0, 1.12, 0).paint("iron")
    m.box(0.7, 0.5, 0.06).at(0, 0.44, 0.43).paint("wreckTar")
    m.box(0.8, 0.07, 0.09).at(0, 0.36, 0.44).paint("brass")
    m.box(0.8, 0.07, 0.09).at(0, 0.94, 0.44).paint("brass")
    m.box(0.06, 0.52, 0.5).at(-0.44, 0.42, 0.66).paint("iron")
    m.cylinder(0.16, 2.2, 8).at(0.2, 1.2, -0.2).paint("iron")
    m.lathe([(0.19, 0), (0.22, 0.1), (0.12, 0.24), (0, 0.27)], 9).at(-0.26, 1.22, 0.1).paint("clothTeal")
    m.box(0.2, 0.05, 0.05).tilt(z=30).at(-0.5, 1.34, 0.1).paint("clothTeal")
    m.light(0, 0.8, 0.88)


@rest("rest-fire", sits="water")
def rest_fire(m, v):
    """What burns in the stove, on three logs."""
    for x in (-0.18, 0.0, 0.18):
        m.cylinder(0.07, 0.3, 6).tilt(x=90).at(x, 0.06, 0).paint("trunk")
    m.box(0.62, 0.1, 0.1).at(0, 0, 0.04).paint("emberPetal").use("flame")
    for x, h in ((-0.2, 0.28), (0.0, 0.42), (0.2, 0.24)):
        m.cone(0.11, h, 5).at(x, 0.06, 0.06).paint("emberGold").use("flame")


@rest("rest-armchair", sits="free")
def rest_armchair(m, v):
    """An armchair with somebody's shape in it."""
    m.box(1.1, 0.42, 1.0).at(0, 0.08, 0).paint("clothGreen")
    m.box(1.1, 0.9, 0.26).at(0, 0.4, -0.42).paint("clothGreen")
    for x in (-0.5, 0.5):
        m.box(0.24, 0.66, 1.0).at(x, 0.08, 0.02).paint("steamDark")
    m.box(0.72, 0.1, 0.7).at(0, 0.48, 0.1).paint("mapleOrange")
    m.box(0.7, 0.4, 0.08).at(0.05, 0.7, -0.26).paint("canvasRed")


@rest("rest-window", sits="wall")
def rest_window(m, v):
    """A window with the evening in it, a star, and frost in the corners."""
    m.box(1.5, 1.2, 0.08).at(0, 1.1, 0.02).paint("woodPale")
    m.box(1.3, 1.0, 0.06).at(0, 1.2, 0.05).paint("nightIceDark")
    m.box(1.3, 0.3, 0.07).at(0, 1.2, 0.05).paint("snowViolet")
    for x, y in ((-0.4, 1.9), (0.3, 2.0), (0.5, 1.7)):
        m.box(0.06, 0.06, 0.05).at(x, y, 0.08).paint("moonlight").use("glow")
    m.box(0.07, 1.0, 0.08).at(0, 1.2, 0.08).paint("woodPale")
    m.box(1.3, 0.07, 0.08).at(0, 1.68, 0.08).paint("woodPale")
    m.box(1.6, 0.08, 0.24).at(0, 1.06, 0.12).paint("woodPale")


@rest("rest-poster", sits="wall")
def rest_poster(m, v):
    """A poster of a town in the snow, with a tree in its middle: Come for the Evening."""
    m.box(1.2, 1.5, 0.04).at(0, 0.9, 0.05).paint("canvas")
    m.box(1.06, 1.0, 0.03).at(0, 1.3, 0.08).paint("nightIceLight")
    m.box(1.06, 0.3, 0.03).at(0, 1.3, 0.095).paint("snow")
    for x, h, c in ((-0.36, 0.3, "paintRed"), (0.34, 0.38, "wallYellow"), (0.14, 0.24, "roofBlue")):
        m.box(0.2, h, 0.03).at(x, 1.42, 0.11).paint(c)
        m.box(0.26, 0.07, 0.03).at(x, 1.42 + h, 0.115).paint("snow")
    m.loft([[(-0.24, 1.42, 0.12), (0.06, 1.42, 0.12), (-0.09, 1.95, 0.12)], [(-0.24, 1.42, 0.15), (0.06, 1.42, 0.15), (-0.09, 1.95, 0.15)]]).paint("pine")
    m.box(0.07, 0.07, 0.03).at(-0.09, 1.94, 0.14).paint("sunGold")
    for i, w in enumerate((0.8, 0.5)):
        m.box(w, 0.07, 0.03).at(0, 1.12 - i * 0.12, 0.08).paint("inkIndigo")


@rest("rest-clock", sits="wall")
def rest_clock(m, v):
    """A clock on the wall, at ten to nine, with a pendulum that does not bother."""
    m.box(0.56, 0.9, 0.16).at(0, 1.2, 0.08).paint("bootLeather")
    m.prism(0.7, 0.24, 0.2).at(0, 2.1, 0.08).paint("bootLeather")
    m.cylinder(0.22, 0.05, 10).tilt(x=90).at(0, 1.84, 0.13).paint("porcelain")
    for length, angle in ((0.18, 60), (0.12, 95)):
        with m.group() as hand:
            m.box(0.03, length, 0.03).paint("eye")
        hand.tilt(z=angle).at(0, 1.84, 0.2)
    m.box(0.03, 0.3, 0.03).at(0, 1.3, 0.17).paint("brass")
    m.cylinder(0.07, 0.03, 7).tilt(x=90).at(0, 1.32, 0.16).paint("brass")


# --- In the cupboard ----------------------------------------------------------------------------


@rest("rest-deckchair")
def rest_deckchair(m, v):
    """A deckchair in stripes, with a note pinned to it."""
    for x in (-0.4, 0.4):
        with m.group() as back:
            m.box(0.07, 1.5, 0.07).paint("woodPale")
        back.tilt(x=-34).at(x, 0, 0.44)
        with m.group() as front:
            m.box(0.07, 0.95, 0.07).paint("woodPale")
        front.tilt(x=52).at(x, 0, -0.5)
    for i in range(5):
        with m.group() as strip:
            m.box(0.15, 1.2, 0.04).paint("coralOrange" if i % 2 else "paintWhite")
        strip.tilt(x=-37).at(-0.3 + i * 0.15, 0.24, 0.32)
    with m.group() as note:
        m.box(0.22, 0.26, 0.03).paint("canvas")
    note.tilt(x=-37).at(0.12, 0.95, -0.17)


@rest("rest-hay")
def rest_hay(m, v):
    """A cock of hay with a poppy in it."""
    m.lathe([(0.7, 0), (0.74, 0.3), (0.46, 0.9), (0, 1.15)], 9).paint("wheat")
    m.lathe([(0.75, 0.24), (0.62, 0.56), (0.5, 0.62)], 9).paint("meadowGold")
    m.box(0.04, 0.4, 0.04).at(0.4, 0.6, 0.34).paint("palmLeaf")
    m.lathe([(0.04, 0), (0.12, 0.08), (0.1, 0.12)], 6).at(0.4, 1.0, 0.34).paint("paintRed")


@rest("rest-lemonade")
def rest_lemonade(m, v):
    """A crate with half a jug of lemonade and one glass on it."""
    m.box(0.62, 0.5, 0.5).paint("crate")
    for y in (0.06, 0.32):
        m.box(0.66, 0.12, 0.54).at(0, y, 0).paint("woodPale")
    m.cylinder(0.13, 0.16, 8).at(-0.12, 0.5, 0).paint("coralYellow")
    m.cylinder(0.13, 0.16, 8).at(-0.12, 0.66, 0).paint("glassWhite")
    m.box(0.05, 0.2, 0.05).at(-0.29, 0.56, 0).paint("glassWhite")
    m.cylinder(0.07, 0.14, 7).at(0.16, 0.5, 0.06).paint("coralYellow")


@rest("rest-sky", sits="wall")
def rest_sky(m, v):
    """On the end wall, a square of sky with a sun in it, and a nail that it hangs from."""
    m.box(3.0, 1.7, 0.08).at(0, 0.95, 0.06).paint("woodPale")
    m.box(2.8, 1.5, 0.06).at(0, 1.05, 0.09).paint("lampSky")
    m.box(2.8, 0.7, 0.03).at(0, 1.05, 0.13).paint("cloudBlue")
    m.cylinder(0.3, 0.04, 10).tilt(x=90).at(0.7, 2.0, 0.11).paint("sunGold").use("glow")
    for x, y, w in ((-0.7, 1.9, 0.9), (-0.4, 2.04, 0.5), (0.2, 1.5, 0.7)):
        m.box(w, 0.14, 0.05).at(x, y, 0.12).paint("paintWhite")
    m.light(0.4, 1.9, 0.14)


# --- Its people -----------------------------------------------------------------------------------


@townsperson("sleet")
def sleet(m, v):
    """Anders Sleet: a jumper with one star on it, a blanket over his shoulders, a mug, his best shoes."""
    legs(m, "clothNavy", "eye", leg=0.2)
    body(m, "feltRed", width=0.54, depth=0.34)
    m.box(0.18, 0.18, 0.02).at(0, 0.9, 0.175).paint("snow")
    m.box(0.26, 0.06, 0.02).at(0, 0.96, 0.18).paint("snow")
    for y in (0.7, 1.12):
        m.box(0.55, 0.05, 0.35).at(0, y, 0).paint("paintWhite")
    m.box(0.76, 0.52, 0.14).at(0, 0.8, -0.2).paint("mapleGold")
    for i in range(3):
        m.box(0.77, 0.07, 0.15).at(0, 0.86 + i * 0.16, -0.2).paint("clothGreen")
    m.box(0.8, 0.12, 0.4).at(0, 1.18, -0.04).paint("mapleGold")
    arm(m, -1, "feltRed", "skinLight", width=0.54, forward=10, bend=60)
    hand = arm(m, 1, "feltRed", "skinLight", width=0.54, forward=28, bend=78)
    with hand:
        m.cylinder(0.09, 0.16, 8).at(0, -0.36, 0.08).paint("paintBlue")


@head_of("sleet")
def sleet_head(m, v):
    skull(m, "skinLight")
    eyes(m, height=0.07)
    hair_cap(m, "hairBlond", height=0.12, back=0.3)
    beard(m, "hairBlond", 0.24)
    m.box(0.1, 0.09, 0.08).at(0, 0.18, FRONT + 0.02).paint("blush")
    # The hat of somebody who was about to leave.
    m.lathe([(0.29, 0), (0.28, 0.16), (0.12, 0.32), (0, 0.34)], 9).at(0, 0.44, 0).paint("feltBlue")
    m.lathe([(0.31, 0), (0.31, 0.1)], 9).at(0, 0.42, 0).paint("snow")
    m.ball(0.08).at(0, 0.76, 0).paint("snow")


@townsperson("pinder")
def pinder(m, v):
    """Miss Pinder: a long coat buttoned to the chin, a muff, a bag of plates, one hand up for everybody to hold still."""
    legs(m, "clothGrey", "bootLeatherDark", leg=0.16)
    m.lathe([(0.34, 0.2), (0.28, 0.6), (0.23, 0.8)], 9).paint("clothPurple")
    body(m, "clothPurple", width=0.46, depth=0.28)
    for y in (0.72, 0.88, 1.04):
        m.box(0.06, 0.06, 0.03).at(0, y, 0.15).paint("brass")
    m.box(0.36, 0.14, 0.34).at(0, 1.16, 0).paint("furPale")
    m.lathe([(0.36, 0.2), (0.36, 0.3)], 9).paint("furPale")
    with m.group() as bag:
        m.box(0.16, 0.3, 0.36).paint("bootLeather")
        m.box(0.18, 0.1, 0.38).at(0, 0.22, 0).paint("bootLeatherLight")
    bag.at(-0.36, 0.56, 0)
    arm(m, -1, "clothPurple", "furPale", width=0.46, thick=0.14, forward=6, bend=20)
    arm(m, 1, "clothPurple", "furPale", width=0.46, thick=0.14, forward=70, bend=70)


@head_of("pinder")
def pinder_head(m, v):
    skull(m, "skinMid")
    eyes(m, height=0.1)
    hair_cap(m, "hairDark", height=0.13, back=0.36)
    m.cylinder(0.12, 0.03, 9).tilt(x=90).at(0.11, 0.25, FRONT - 0.005).paint("brass")
    m.box(0.09, 0.1, 0.03).at(0.11, 0.18, FRONT + 0.02).paint("eye")
    m.lathe([(0.32, 0), (0.3, 0.12), (0.22, 0.2), (0, 0.22)], 10).at(0, 0.42, -0.02).paint("furPale")
    m.box(0.12, 0.03, 0.03).at(0, 0.09, FRONT).paint("inkRed")
    for x in (-0.25, 0.25):
        m.box(0.08, 0.16, 0.2).at(x, 0.2, 0).paint("furPale")


@bobber("globe-of-snow")
def globe_of_snow(m, v):
    """A globe with an evening in it: a hill, one fir, a lit window, and what comes down over them."""
    m.cylinder(0.12, 0.09, 8, top=0.14).at(0, -0.12, 0).paint("bootLeather")
    m.ball(0.17, 2).at(0, -0.04, 0).paint("nightIceLight")
    m.lathe([(0.175, 0.02), (0.176, 0.08), (0.14, 0.12)], 9).paint("snow")
    for side in (0, 180):
        with m.group() as view:
            m.loft([[(-0.05, 0.1, 0.165), (0.05, 0.1, 0.165), (0, 0.24, 0.14)], [(-0.05, 0.1, 0.185), (0.05, 0.1, 0.185), (0, 0.24, 0.16)]]).paint("pine")
            m.box(0.045, 0.045, 0.03).at(0.09, 0.1, 0.145).paint("windowLit").use("flame")
        view.turn(side)
    for x, y, z in ((0.05, 0.27, 0.07), (-0.07, 0.24, 0.1), (0.0, 0.29, -0.06)):
        m.box(0.03, 0.03, 0.03).at(x, y, z).paint("paintWhite")
