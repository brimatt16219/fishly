"""
The Plughole (task 5.26): a ring of black rock at sea with a whirl in the middle of it, the
three landings beside the wall of falling water, and the bed under them, which is dry only
while the plug is out. The outlines are in packages/content/src/places/plughole.json and
insides/plugholeInsides.json, and what stands where in the files beside them. The page turns
the whirl, hangs the links of the chain and lets the water down (smallPlaces/UndertowShow.ts).
"""

import json
import math
import os

from insides import Room, plain, slab, tiles, within
from kit import grow, model
from townsfolk import FRONT, HIP, arm, body, eyes, hair_cap, head_of, legs, skull, townsperson

_MAP = os.path.join(
    os.path.dirname(os.path.abspath(__file__)),
    "..", "..", "packages", "content", "src", "places", "plughole.json",
)
with open(_MAP, encoding="utf-8") as _file:
    SHAPE = json.load(_file)

GROUP = "islet-plughole"
INSIDE = "inside-plughole"
FILE = "plugholeInsides.json"
LAWN = 0.95


def here(name, variants=1, sits="ground"):
    return model(name, GROUP, variants=variants, sits=sits)


def below(name, variants=1, sits="ground"):
    return model(name, INSIDE, variants=variants, sits=sits)


def ring(radius, x=0.0, z=0.0, count=20, start=0.0, end=math.tau):
    return [
        (x + radius * math.sin(start + (end - start) * k / count), z + radius * math.cos(start + (end - start) * k / count))
        for k in range(count)
    ]


# --- From above --------------------------------------------------------------------


@here("isle-plughole", sits="water")
def isle(m, v):
    """Black rock in two steps round a hole, paved along its brink, with weed where the sea comes over."""
    land = [tuple(c) for c in SHAPE["land"]]
    hx, hz, hr = SHAPE["hole"]["x"], SHAPE["hole"]["z"], SHAPE["hole"]["radius"]
    hole = ring(hr, hx, hz)
    m.land(m.uneven(grow(land, 5), 7, 0.8), -3.4, -7, 4).paint("seabedDeep")
    slab(m, grow(land, 0.9), 0.32, 3.8, [hole]).paint("rockDark")
    slab(m, grow(land, 0.05), LAWN, 0.9, [hole]).paint("dropRock")
    # Round the brink somebody has laid white tiles, as round a bath.
    n = 0
    for radius, wide in ((hr + 0.55, 0.9), (hr + 1.55, 0.9)):
        count = round(math.tau * radius / 1.05)
        for k in range(count):
            a = k / count * math.tau
            x, z = hx + radius * math.sin(a), hz + radius * math.cos(a)
            n += 1
            if not within(land, x * 1.02, z * 1.02) or n % 11 == 4:
                continue
            m.box(0.94, 0.1, wide - 0.08).turn(math.degrees(a)).at(x, LAWN - 0.03, z).paint(("porcelain", "porcelainShade", "porcelain", "ivoryWarm")[n % 4])
    # Flat slabs to walk on, from the dock to the stair and round the hole.
    for i in range(60):
        x, z = m.between(-22, 21), m.between(-16, 14.6)
        if math.hypot(x - hx, z - hz) < hr + 3 or not all(within(land, x + dx, z + dz) for dx in (-1.1, 1.1) for dz in (-1.1, 1.1)):
            continue
        r = m.between(0.6, 1.1)
        m.land(ring(r, x, z, 6, m.between(0, 1), m.between(0, 1) + math.tau), LAWN + 0.03 + 0.01 * (i % 3), LAWN - 0.05).paint(("rock", "rockDark", "mossBlueDark", "weedDark")[i % 4])
    # Teeth of rock at the back, for the wind.
    for i, (x, z, s) in enumerate(((-15.4, -9, 1.5), (-11, -13, 1.9), (-4, -15.6, 1.4), (4.6, -15.4, 1.8), (11.6, -12.4, 1.5), (16.6, -8, 1.2), (-19.6, -4.6, 1.2), (19.4, 0.2, 0.9))):
        m.rock(s, 0.3).scale(1, 1.3, 1).at(x, LAWN + 0.3 * s, z).paint(("dropRock", "rockDark")[i % 2])
        m.rock(s * 0.6, 0.3).at(x + s, LAWN + 0.1, z + 0.4).paint("rockDark")
    # The sea comes over the rim in threads. What is below them is drawn by steps: the deeper, the darker.
    for k in range(18):
        a = k / 18 * math.tau
        m.box(0.7 + 0.5 * (k % 3), 0.72, 0.14).turn(math.degrees(a)).at(hx + (hr - 0.06) * math.sin(a), 0.2, hz + (hr - 0.06) * math.cos(a)).paint("choirFoam" if k % 2 else "poolTurquoise")
    for radius, y, colour in ((hr, 0.3, "poolTurquoise"), (hr * 0.8, 0.34, "deepWater"), (hr * 0.58, 0.38, "deepInk"), (hr * 0.34, 0.42, "voidBlack")):
        m.land(ring(radius, hx, hz), y, y - 0.3).paint(colour)


@here("plug-whirl", sits="water")
def whirl(m, v):
    """Three arms of foam that run round and in. The page turns them."""
    for arm_ in range(3):
        for k in range(12):
            a = arm_ * math.tau / 3 + k * 0.3
            r = 7.9 - k * 0.5
            m.box(1.9 - k * 0.09, 0.05, 0.46 - k * 0.025).turn(math.degrees(a) + 8).at(r * math.sin(a), -0.03 + 0.006 * (k % 2), r * math.cos(a)).paint(("choirWhite", "choirFoam")[k % 2])


@here("plug-stairhead")
def stairhead(m, v):
    """The way down: a low house of black stone with a tiled front, and a tap over its door for a sign."""
    m.box(2.6, 2.3, 2.2).at(0, 0, -0.7).paint("dropRock")
    m.box(1.3, 2.0, 0.16).at(0, 0, 0.42).paint("voidBlack")
    for i in range(3):
        m.box(1.24, 0.12, 0.3).at(0, 0.02 + i * 0.02, 0.62 + i * 0.02 - 0.2 * i).paint("porcelainShade")
    for x in (-0.9, 0.9):
        for k in range(4):
            m.box(0.46, 0.5, 0.36).at(x, k * 0.54, 0.4).paint(("porcelain", "porcelainShade")[k % 2])
    m.box(2.5, 0.36, 0.5).at(0, 2.14, 0.36).paint("porcelain")
    m.box(2.8, 0.2, 2.4).at(0, 2.42, -0.6).paint("rockDark")
    # The tap. It has never been turned on. It is on.
    m.box(0.2, 0.56, 0.2).at(0, 2.6, 0.2).paint("brass")
    m.box(0.2, 0.2, 0.7).at(0, 3.06, 0.5).paint("brass")
    m.box(0.2, 0.3, 0.2).at(0, 2.8, 0.78).paint("brass")
    m.box(0.62, 0.1, 0.14).at(0, 3.32, 0.24).paint("canvasRed")
    m.box(0.1, 0.12, 0.1).at(0, 3.24, 0.24).paint("brass")


@here("plug-notice")
def notice(m, v):
    """A board by the dock, with a drawing of a plug and a line through it."""
    for x in (-0.6, 0.6):
        m.box(0.12, 1.7, 0.12).at(x, 0, 0).paint("post")
    m.box(1.6, 0.96, 0.1).at(0, 0.8, 0.04).paint("paintWhite")
    m.box(1.7, 0.1, 0.16).at(0, 1.76, 0.04).paint("post")
    m.box(0.5, 0.2, 0.03).at(-0.32, 1.02, 0.1).paint("voidBlack")
    m.box(0.3, 0.12, 0.03).at(-0.32, 1.22, 0.1).paint("voidBlack")
    m.box(0.74, 0.08, 0.03).tilt(z=38).at(-0.32, 1.18, 0.13).paint("canvasRed")
    for i in range(3):
        m.box((0.5, 0.42, 0.3)[i], 0.06, 0.03).at(0.4, 1.4 - i * 0.18, 0.1).paint("inkIndigo")


@here("plug-rail")
def rail(m, v):
    """Brass rail along a brink, 3 m, and polished where people lean on it."""
    for x in (-1.5, 0, 1.5):
        m.box(0.12, 0.96, 0.12).at(x, 0, 0).paint("bronzeDark")
        m.ball(0.1, 1).at(x, 1.02, 0).paint("brass")
    for y, colour in ((0.5, "bronze"), (0.88, "brass")):
        m.box(3.0, 0.08, 0.08).at(0, y, 0).paint(colour)


# --- The landings ------------------------------------------------------------------


def bath(main, shade, foot, cap):
    """White tiles over black rock, some of them gone, and a line of blue ones at the height of a tide."""

    def face(m, long, high, edge):
        wide = long + 0.3
        m.box(wide, high, 0.36).at(0, 0, -0.18).paint("dropRock")
        m.box(wide, 0.16, 0.5).at(0, high, -0.18).paint(cap)
        columns = max(1, round(long / 1.7))
        each = long / columns
        for i in range(columns):
            for j in range(4):
                k = (i * 5 + j * 7 + edge.way * 3 + (i * j) % 4) % 9
                if j == 3 and k % 2 or k == 4 and j:
                    continue
                colour = foot if j == 2 else (main, shade, main)[k % 3]
                m.box(each - 0.1, 1.5, 0.08).at(-long / 2 + (i + 0.5) * each, 0.04 + j * 1.6, 0.03).paint(colour)
        for i in range(max(1, round(long / 4))):
            x = -long / 2 + (i + 0.5) * long / max(1, round(long / 4))
            m.rock(0.7, 0.3, 1).scale(1.4, 0.8, 0.4).at(x, high - 1.4, 0.05).paint("rockDark")

    return face


bowl = Room(FILE, "plughole-bowl", INSIDE)
bowl.floor(tiles(("porcelain", "porcelainShade", "ivoryWarm", "porcelain", "choirPale"), 1.3), stub="porcelainShade", under="dropRock", rim="porcelain", deep=1.3)
bowl.walls(bath("porcelain", "porcelainShade", "fishBlue", "rockDark"))


@below("plug-steps", sits="water")
def steps(m, v):
    """Three wide steps, 3 m across, up 1.05 m from +z to -z, with a blue tile on the nose of each."""
    m.box(3.0, 0.1, 1.35).at(0, -0.08, 0).paint("dropRock")
    for k in range(3):
        deep = 1.35 - 0.45 * k
        z = -0.675 + deep / 2
        m.box(3.0, 0.35, deep).at(0, 0.35 * k, z).paint(("porcelain", "porcelainShade", "porcelain")[k])
        m.box(3.0, 0.08, 0.08).at(0, 0.35 * k + 0.27, z + deep / 2 - 0.03).paint("fishBlue")


@below("plug-rib", variants=2, sits="water")
def rib(m, v):
    """Black rock that stands out of the wall and parts one fall from the next."""
    high = (3.3, 2.4)[v]
    m.land(m.uneven([(-0.55, 3.4), (0.55, 3.4), (0.7, 0), (0.9, -3.6), (-0.9, -3.6), (-0.7, 0)], 1.6, 0.12), high, -0.6, 0.15).paint("dropRock")
    m.land([(-0.42, 3.1), (0.42, 3.1), (0.6, -3.5), (-0.6, -3.5)], high + 0.16, high - 0.1).paint("rockDark")
    m.land([(-0.8, -1.6), (0.8, -1.6), (1.0, -3.6), (-1.0, -3.6)], high + 2.4, high - 0.1, 0.1).paint("dropRock")
    m.land([(-0.6, -2.4), (0.6, -2.4), (0.8, -3.6), (-0.8, -3.6)], high + 4.6, high + 2.2, 0.1).paint("rockDark")
    for i in range(4):
        m.box(0.3, 0.05, 0.5).at((-0.2, 0.2, 0.0, -0.1)[i], high + 0.17, 2.4 - i * 1.1).paint(("weedDark", "mossBlue")[i % 2])


@below("plug-stair-up")
def stair_up(m, v):
    """The foot of the stair to the sea: five steps going up into a tiled arch, and daylight in it."""
    m.box(2.4, 2.8, 1.2).at(0, 0, -1.0).paint("dropRock")
    m.box(1.4, 2.2, 0.1).at(0, 0.1, -0.38).paint("windowLit")
    for i in range(5):
        m.box(1.4, 0.24 * (i + 1), 0.24).at(0, 0, 0.6 - i * 0.24).paint(("porcelain", "porcelainShade")[i % 2])
    for x in (-0.95, 0.95):
        for k in range(4):
            m.box(0.5, 0.56, 0.44).at(x, k * 0.6, -0.3).paint(("fishBlue", "porcelain")[k % 2])
    m.box(2.5, 0.44, 0.5).at(0, 2.4, -0.3).paint("porcelain")
    m.light(0, 1.7, 0.2)


@below("plug-stair-down")
def stair_down(m, v):
    """The last stair: a hatch in a curb of tiles, with a rail on either side, and steps going down in it."""
    m.box(2.4, 0.3, 0.3).at(0, 0, -1.35).paint("porcelain")
    for x in (-1.05, 1.05):
        m.box(0.3, 0.3, 2.7).at(x, 0, 0).paint("porcelain")
        for z in (-1.2, 1.2):
            m.box(0.12, 1.1, 0.12).at(x, 0, z).paint("bronzeDark")
        m.box(0.09, 0.09, 2.5).at(x, 1.02, 0).paint("brass")
    m.box(1.8, 0.05, 2.6).at(0, 0.0, 0).paint("voidBlack")
    for i in range(4):
        m.box(1.8, 0.05, 0.42).at(0, 0.18 - i * 0.04, 1.1 - i * 0.6).paint(("porcelain", "porcelainShade", "choirShade", "choirDeep")[i])


@below("plug-stair-water", sits="water")
def stair_water(m, v):
    """What stands over it while the plug is in."""
    m.box(1.8, 0.06, 2.6).at(0, -0.04, 0).paint("poolTurquoise")
    for i in range(3):
        m.box(0.6, 0.02, 0.12).at((-0.4, 0.3, -0.1)[i], 0.03, -0.8 + i * 0.8).paint("choirFoam")


@below("plug-post")
def post(m, v):
    """The gallows of the chain: a stout post, an arm over the water, and a wheel with a groove in it."""
    m.box(0.7, 0.3, 0.7).at(0, 0, 0).paint("dropRock")
    m.box(0.3, 3.3, 0.3).at(0, 0.2, 0).paint("bronzeDark")
    m.box(0.24, 0.24, 2.6).at(0, 3.3, -0.5).paint("bronze")
    m.box(0.16, 1.5, 0.16).tilt(x=-42).at(0, 2.3, -0.1).paint("bronze")
    m.cylinder(0.36, 0.2, 10).tilt(z=90).at(0.32, 3.36, 0.62).paint("brass")
    m.cylinder(0.12, 0.3, 6).tilt(z=90).at(0.36, 3.36, 0.62).paint("bronzeDark")
    # It goes from the wheel back over the arm and down into the falls.
    for i in range(7):
        m.box(0.14, 0.1, 0.24).at(0.22, 3.62 - 0.02 * i, 0.36 - i * 0.36).paint(("bronze", "bronzeDark")[i % 2])
    for i in range(6):
        m.box((0.14, 0.08)[i % 2], 0.4, (0.08, 0.14)[i % 2]).at(0.22, 3.1 - i * 0.42, -1.96).paint(("bronze", "bronzeDark")[i % 2])
    m.stands(0.7)


@below("plug-link", sits="water")
def link(m, v):
    """One link of it, 0.36 m, hung by its top."""
    for x in (-0.09, 0.09):
        m.box(0.06, 0.36, 0.08).at(x, -0.36, 0).paint("brass")
    for y in (-0.4, -0.04):
        m.box(0.24, 0.07, 0.08).at(0, y, 0).paint("sunGold")


@below("plug-ring", sits="water")
def pull_ring(m, v):
    """The ring at the end of it, as wide as a plate, hung by its top."""
    for k in range(10):
        a = k / 10 * math.tau
        m.box(0.2, 0.1, 0.1).tilt(z=-math.degrees(a)).at(0.28 * math.sin(a), -0.34 + 0.28 * math.cos(a), 0).paint(("sunGold", "brass")[k % 2])


@below("plug-desk")
def desk(m, v):
    """Odile Bung's desk: a slate on legs, a list held down by a stone, and one very old plug under glass."""
    for x in (-0.8, 0.8):
        for z in (-0.3, 0.3):
            m.box(0.12, 0.9, 0.12).at(x, 0, z).paint("plankDark")
    m.box(2.0, 0.12, 0.9).at(0, 0.88, 0).paint("plank")
    m.box(0.6, 0.02, 0.7).turn(8).at(-0.5, 1.0, 0.02).paint("paintWhite")
    for i in range(5):
        m.box(0.4, 0.02, 0.04).turn(8).at(-0.5, 1.01, -0.2 + i * 0.1).paint("canvasRed" if i == 2 else "inkIndigo")
    m.rock(0.1).at(-0.3, 1.05, -0.24).paint("rockLight")
    m.cylinder(0.24, 0.08, 9).at(0.5, 1.0, 0).paint("woodPale")
    m.cylinder(0.12, 0.14, 8, 0.16).at(0.5, 1.08, 0).paint("voidBlack")
    m.box(0.05, 0.1, 0.05).at(0.5, 1.22, 0).paint("brass")
    m.box(0.34, 0.5, 0.26).at(0, 0.02, 0.1).paint("crate")
    for x in (0.02, 0.14):
        m.box(0.06, 0.32, 0.05).at(x, 0.4, 0.14).paint("paintWhite")


@below("plug-sign")
def sign(m, v):
    """A finger post: one way up, and the other three down."""
    m.box(0.14, 2.0, 0.14).at(0, 0, 0).paint("post")
    for i, (turn, colour) in enumerate(((150, "porcelain"), (-20, "fishBlue"), (-26, "poolTurquoise"), (-14, "deepWater"))):
        with m.group() as finger:
            m.box(0.8, 0.22, 0.06).at(0.4, 0, 0).paint(colour)
            m.box(0.16, 0.12, 0.06).at(0.86, 0.05, 0).paint(colour)
        finger.turn(turn).at(0, 1.72 - i * 0.28, 0.05)


# --- The bed ------------------------------------------------------------------------

bed = Room(FILE, "plughole-bed", INSIDE)
bed.floor(tiles(("choirWet", "choirWetDark", "porcelainShade", "choirWetGreen"), 1.4), stub="porcelainShade", under="dropRock", rim="choirWetGreen", deep=0.9)
bed.walls(bath("porcelainShade", "choirMid", "choirWetGreen", "rockDark"))


@below("plug-drain")
def drain(m, v):
    """The hole itself: a brass ring as wide as a table with letters round it, and nothing at all in the middle."""
    m.lathe([(1.5, 0), (1.5, 0.16), (1.3, 0.2), (0.98, 0.2), (0.98, 0.02)], 16).at(0, 0, 0).paint("brass")
    m.cylinder(1.0, 0.05, 16).at(0, 0.02, 0).paint("voidBlack")
    for k in range(20):
        a = k / 20 * math.tau
        if k % 7 == 6:
            continue
        m.box(0.12, 0.03, (0.2, 0.14)[k % 2]).turn(math.degrees(a)).at(1.15 * math.sin(a), 0.2, 1.15 * math.cos(a)).paint("bronzeDark")
    for k in range(4):
        m.box(0.07, 0.05, 1.9).turn(k * 45).at(0, 0.09, 0).paint("bronze")
    m.stands(1.5)


@below("plug-itself")
def itself(m, v):
    """The plug, out of its hole and on its side: black rubber, taller than a person, with a ring and a bit of chain."""
    with m.group() as lies:
        m.lathe([(0.8, 0), (1.0, 0.7), (1.06, 1.0), (1.3, 1.02), (1.3, 1.24), (0.0, 1.3)], 14).at(0, 0, 0).paint("deepInk")
        m.cylinder(1.06, 0.06, 14).at(0, 1.25, 0).paint("wreckTar")
        m.box(0.34, 0.14, 0.34).at(0, 1.3, 0).paint("bronzeDark")
        for k in range(8):
            a = k / 8 * math.tau
            m.box(0.26, 0.1, 0.1).tilt(z=-math.degrees(a)).at(0.3 * math.sin(a), 1.74 + 0.3 * math.cos(a), 0).paint("brass")
    lies.tilt(z=-74).at(-0.6, 0.96, 0)
    for i in range(6):
        m.box(0.34, 0.1, 0.16).turn((i % 2) * 40 + i * 14).at(1.3 + 0.24 * i, 0.0, 0.2 + 0.1 * i * i / 3).paint(("bronze", "brass")[i % 2])
    m.stands(2.0, 1.8)


@below("plug-stair-foot")
def stair_foot(m, v):
    """The foot of the last stair, wet to the top."""
    m.box(2.2, 2.9, 0.9).at(0, 0, -1.0).paint("dropRock")
    m.box(1.5, 2.3, 0.1).at(0, 0.1, -0.52).paint("choirDeep")
    for i in range(6):
        m.box(1.5, 0.26 * (i + 1), 0.24).at(0, 0, 0.8 - i * 0.24).paint(("porcelainShade", "choirWet", "choirWetGreen")[i % 3])
    for x in (-0.92, 0.92):
        m.box(0.34, 2.5, 0.4).at(x, 0, -0.4).paint("porcelainShade")
    m.box(2.2, 0.36, 0.5).at(0, 2.4, -0.4).paint("porcelain")


@below("plug-lost", variants=3)
def lost(m, v):
    """What went down it: a duck, a boot full of spoons, and a heap of rings, soap and one small soldier."""
    if v == 0:
        m.ball(0.62, 1).scale(1.2, 0.8, 1).at(0, 0.0, 0).paint("sunGold")
        m.ball(0.4, 1).at(0.52, 0.72, 0).paint("sunGold")
        m.box(0.34, 0.12, 0.3).at(0.94, 1.0, 0).paint("coralOrange")
        for z in (-0.3, 0.3):
            m.box(0.1, 0.12, 0.06).at(0.76, 1.2, z * 0.85).paint("eye")
        m.cone(0.3, 0.5, 5).tilt(z=50).at(-0.7, 0.46, 0).paint("sunGold")
        m.stands(1.3, 1.0)
    elif v == 1:
        m.box(0.6, 0.4, 1.3).at(0, 0, 0.2).paint("bootLeather")
        m.box(0.58, 1.1, 0.6).at(0, 0.2, -0.2).paint("bootLeather")
        m.box(0.64, 0.14, 1.36).at(0, 0, 0.2).paint("bootLeatherDark")
        for i in range(5):
            m.box(0.07, 0.6, 0.05).tilt(z=(i - 2) * 9).at((i - 2) * 0.1, 1.2, -0.2 + 0.05 * (i % 2)).paint("fishSilver")
            m.ball(0.12, 1).scale(1, 1.3, 0.5).at((i - 2) * 0.2, 1.86, -0.2 + 0.05 * (i % 2)).paint("fishSilver")
        m.stands(0.8, 1.4)
    else:
        m.lathe([(0.9, 0), (0.7, 0.24), (0.3, 0.36)], 9).at(0, 0, 0).paint("choirWetGreen")
        m.box(0.6, 0.24, 0.4).turn(24).tilt(z=10).at(0.36, 0.26, 0.3).paint("blossomLight")
        for i in range(7):
            m.box(0.16, 0.05, 0.16).turn(i * 27).at(-0.4 + 0.16 * i, 0.3 - 0.02 * abs(i - 3), -0.2 + 0.3 * (i % 2)).paint(("sunGold", "fishSilver", "brass")[i % 3])
        m.box(0.1, 0.24, 0.08).at(-0.2, 0.34, 0.1).paint("canvasRed")
        m.box(0.09, 0.1, 0.08).at(-0.2, 0.58, 0.1).paint("skinLight")
        m.box(0.1, 0.12, 0.09).at(-0.2, 0.68, 0.1).paint("voidBlack")
        m.stands(1.2)


# --- Who minds it ---------------------------------------------------------------------


@townsperson("odile-bung")
def odile(m, v):
    """Odile Bung, who minds the plug: a yellow oilskin apron, sleeves rolled up, a plunger on her shoulder."""
    legs(m, "clothNavy", "canvasRed")
    body(m, "paintWhite", 0.54, 0.32, belt="bronzeDark")
    m.box(0.44, 0.62, 0.05).at(0, HIP - 0.16, 0.18).paint("sunGold")
    m.box(0.36, 0.06, 0.06).at(0, HIP + 0.44, 0.18).paint("bronzeDark")
    m.box(0.12, 0.05, 0.03).at(0.1, HIP + 0.14, 0.22).paint("fishBlue")
    arm(m, -1, "paintWhite", "skinMid", 0.54, forward=14, bend=30)
    hand = arm(m, 1, "paintWhite", "skinMid", 0.54, forward=30, bend=100)
    with hand:
        with m.group() as plunger:
            m.box(0.06, 1.1, 0.06).at(0, -0.3, 0).paint("woodPale")
            m.cylinder(0.2, 0.2, 8, 0.1).at(0, 0.72, 0).paint("canvasRed")
        plunger.tilt(x=70).at(0, -0.26, 0)


@head_of("odile-bung")
def odile_head(m, v):
    """Grey hair up in a knot through which goes a spanner, and a nose that runs in the family."""
    skull(m, "skinMid")
    eyes(m)
    hair_cap(m, "hairGrey", 0.14, 0.24)
    m.ball(0.17, 1).at(0, 0.62, -0.08).paint("hairGrey")
    m.box(0.62, 0.06, 0.06).tilt(z=14).at(0, 0.6, -0.08).paint("fishSilver")
    m.box(0.13, 0.13, 0.13).at(0, 0.16, FRONT + 0.05).paint("skinMid")
    m.box(0.16, 0.03, 0.03).at(0, 0.07, FRONT).paint("inkRed")
