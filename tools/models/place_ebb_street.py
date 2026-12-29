"""
Ebb Street (task 5.15): a terrace of pale stone with one street of a town inside it, two stairs
down, ten stone tubs, five lamps that burn under water, and the gate by which the sea goes
out twice a day. The page lays the water over it (`smallPlaces/EbbShow.ts`).

The outlines are game data in packages/content/src/places/ebbStreet.json, round the
place's own middle; what stands where is in ebbStreet.ts beside it.
"""

import json
import math
import os

from insides import slab
from kit import grow, model
from rose_terrace import bed, broad_stair, niches, quay, terrace
from townsfolk import FRONT, HEAD, arm, body, eyes, hair_cap, head_of, legs, skull, townsperson

_MAP = os.path.join(
    os.path.dirname(os.path.abspath(__file__)),
    "..", "..", "packages", "content", "src", "places", "ebbStreet.json",
)
with open(_MAP, encoding="utf-8") as _file:
    SHAPE = json.load(_file)

GROUP = "islet-ebb-street"
RIM, FLOOR, BRIM, LAWN = SHAPE["rim"], SHAPE["floor"], SHAPE["brim"], 0.95


#: Lawns on the terrace, west and east of the street and before it.
BEDS = [
    [(-20.6, 4.4), (-18.6, 4.4), (-18.6, 11.6), (-20.6, 11.6)],
    [(18.6, 4.4), (20.6, 4.4), (20.6, 11.6), (18.6, 11.6)],
    [(-20.6, -12), (-18.6, -12), (-18.6, -5.4), (-20.6, -5.4)],
    [(18.6, -12), (20.6, -12), (20.6, -5.4), (18.6, -5.4)],
    [(-15.6, 15.4), (-8.4, 15.4), (-8.4, 17.4), (-15.6, 17.4)],
    [(9.4, 15.4), (15.6, 15.4), (15.6, 17.4), (9.4, 17.4)],
]


def here(name, variants=1, sits="ground"):
    return model(name, GROUP, variants=variants, sits=sits)


def _square(box):
    (x0, x1), (z0, z1) = box["x"], box["z"]
    return [(x0, z0), (x1, z0), (x1, z1), (x0, z1)]


def _wall(m, a, b, fixed, along, face, gaps):
    """One face of the pit: courses of old stone, weed on the lower half, a dark line where the water stands."""
    rows = 3
    tall = (RIM - FLOOR) / rows
    tones = (("ivoryWet", "ivoryShade", "ivoryWet"), ("ivoryDark", "ivoryShade", "ivoryDark"), ("ivoryWarm", "ivoryDark", "ivoryLight"))
    for row in range(rows):
        u = a - (1.1 if row % 2 else 0)
        while u < b - 0.05:
            start, end = max(a, u), min(b, u + 3.2)
            u += 3.2
            mid = (start + end) / 2
            if end - start < 0.2 or any(abs(mid - g) < 1.1 for g in gaps):
                continue
            wide, deep = end - start - 0.06, m.pick((0.06, 0.1, 0.14))
            y = FLOOR + row * tall
            colour = tones[row][m.rng.randrange(3)]
            if along == "x":
                m.box(wide, tall - 0.05, deep).at(mid, y, fixed + face * deep / 2).paint(colour)
            else:
                m.box(deep, tall - 0.05, wide).at(fixed + face * deep / 2, y, mid).paint(colour)


@here("isle-ebb-street", sits="water")
def isle_ebb_street(m, v):
    """A terrace with a balustrade, where the wall that was to keep the sea out stood, and in the middle the street, paved, with its kerbs."""
    rim = [tuple(c) for c in SHAPE["land"]["rim"]]
    quay_ = [tuple(c) for c in SHAPE["land"]["quay"]]
    pit = _square(SHAPE["pit"])
    (x0, x1), (z0, z1) = SHAPE["pit"]["x"], SHAPE["pit"]["z"]
    ramp = SHAPE["ramp"]
    terrace(m, rim, pit, RIM, ramp)
    niches(m, rim, 1.9, lambda x, z: z > 17 and -9 < x < 11)
    for corners in BEDS:
        bed(m, corners, RIM)
    quay(m, quay_, LAWN)
    broad_stair(m, ramp, LAWN, RIM)
    # The four faces of the wall inside.
    _wall(m, x0, x1, z0, "x", 1, ())
    _wall(m, x0, x1, z1, "x", -1, ())
    _wall(m, z0, z1, x0, "z", 1, (1,))
    _wall(m, z0, z1, x1, "z", -1, (1, -5.5))
    # The bed: wet sand under the stones, a pavement along the houses, the street, a pavement for the tubs.
    pool = SHAPE["gatePool"]
    slab(m, grow(pit, 0.1), FLOOR - 0.05, 0.7, [_square(pool)]).paint("ivoryWet")
    slab(m, _square(pool), pool["y"] - 0.55, 0.2).paint("poolDeep")
    for z, d, colours in ((-6.1, 4.6, ("ivoryDark", "ivoryWarm", "ivoryShade")), (6.2, 5.0, ("ivoryDark", "ivoryWarm", "ivoryShade"))):
        for i in range(17):
            for k in range(2):
                x = x0 + 1 + i * 1.88
                zz = z + (k - 0.5) * d / 2
                if 10.2 < x < 15.2 and -7.9 < zz < -3.1:
                    continue
                m.box(1.8, 0.09, d / 2 - 0.08).at(x, FLOOR - 0.06, zz).paint(colours[m.rng.randrange(3)])
    for i in range(21):
        for k in range(4):
            x, z = x0 + 0.77 + i * 1.52, -2.83 + k * 1.65
            if (x < -10.9 or x > 10.9) and abs(z - 1) < 1.5:
                continue
            m.box(1.43, 0.06, 1.52).at(x + (0.3 if k % 2 else 0), FLOOR - 0.06, z).paint(m.pick(("ivoryShade", "ivoryWet", "ivoryDark", "ivoryShade")))
    # Two rails of a tram, green, with sand in them.
    for z in (-1.5, -0.4):
        m.box(21, 0.04, 0.09).at(0, FLOOR - 0.01, z).paint("verdigris")
    # Kerbs, and puddles that the sea has forgotten.
    for z in (-3.7, 3.6):
        for i in range(11):
            if -10.8 < x0 + 1.5 + i * 2.9 < 10.8 or z < 0:
                xx = x0 + 1.5 + i * 2.9
                if not (z < 0 and xx > 10):
                    m.box(2.8, 0.13, 0.22).at(xx, FLOOR - 0.04, z).paint("porcelain" if i % 2 else "ivoryLight")
    for x, z, r in ((-6.4, 2.6, 0.9), (2.4, 1.6, 1.1), (7.0, -2.4, 0.8), (-12.6, 4.2, 0.9), (12.6, 5.6, 1.0), (-1.6, -2.4, 0.6)):
        ring = [(x + r * 1.4 * math.sin(i / 9 * math.tau), z + r * 0.7 * math.cos(i / 9 * math.tau)) for i in range(9)]
        m.land(m.uneven(ring, 3, 0.1), FLOOR + 0.03, FLOOR - 0.05).paint("poolTurquoise")
    # The stairs: two flights along the street, each between posts of white stone.
    long, wide = SHAPE["stair"]["long"], SHAPE["stair"]["wide"]
    for stair in SHAPE["stairs"]:
        steps = 9
        for i in range(steps):
            out = (i + 0.5) * long / steps
            top = RIM - (RIM - FLOOR) * (i + 1) / (steps + 1)
            m.box(long / steps, top - FLOOR + 0.1, wide).at(stair["x"] + stair["to"] * out, FLOOR - 0.1, stair["z"]).paint("porcelain" if i % 2 else "ivoryLight")
        for side in (-1, 1):
            for i in range(4):
                out = 0.2 + i * 1.5
                top = RIM - (RIM - FLOOR) * min(1, out / long)
                m.box(0.12, 0.85, 0.12).at(stair["x"] + stair["to"] * out, max(FLOOR, top - 0.3), stair["z"] + side * (wide / 2 + 0.08)).paint("porcelain")


# --- The street -----------------------------------------------------------------

HOUSES = (
    ("wallYellow", "rustStoneTop", "bronze", "1"),
    ("wallPink", "rustStone", "canvasBlue", "3"),
    ("ivoryLight", "rustStoneTop", "clothTeal", "5"),
    ("lampRose", "rustStoneTop", "bronzeDark", "9"),
)
#: Numbers in a grid of three by five, for over a door.
DIGITS = {"1": "010110010010111", "3": "111001011001111", "5": "111100111001111", "7": "111001010010010", "9": "111101111001111"}


def number(m, digit, x, y, z, size=0.085):
    for i, bit in enumerate(DIGITS[digit]):
        if bit == "1":
            m.box(size, size, 0.03).at(x + (i % 3 - 1) * size, y + (4 - i // 3) * size, z).paint("paintWhite")


def shell(m, wide, wall, roof, high=2.5, deep=3.6):
    """The body of a house: wet to half its height, dry above, and a roof with rows of tiles."""
    m.box(wide, 0.5, deep).paint("ivoryWet")
    m.box(wide - 0.08, high - 0.5, deep - 0.08).at(0, 0.5, 0).paint(wall)
    m.box(wide + 0.02, 0.12, deep + 0.02).at(0, 1.3, 0).paint("porcelain")
    for x in (-wide / 2 + 0.1, wide / 2 - 0.1):
        m.box(0.22, high, 0.12).at(x, 0, deep / 2).paint("porcelain")
    with m.group() as cap:
        m.prism(deep + 0.7, 1.75, wide + 0.25).paint(roof)
    cap.turn(90).at(0, high, 0)
    half = deep / 2 + 0.35
    slope = math.degrees(math.atan2(1.75, half))
    for i in range(1, 4):
        t = i / 4
        with m.group() as row:
            m.box(wide + 0.3, 0.07, 0.12).paint("rustStone")
        row.tilt(x=slope).at(0, high + 1.75 * t, half * (1 - t))
    m.box(wide + 0.36, 0.14, 0.3).at(0, high + 1.66, 0).paint("porcelain")


def pane(m, x, y, z, w=0.8, h=0.8, lit=False):
    m.box(w + 0.16, h + 0.16, 0.06).at(x, y - 0.08, z).paint("paintWhite")
    glass = m.box(w, h, 0.08).at(x, y, z)
    glass.paint("windowLit" if lit else "poolDeep")
    if lit:
        glass.use("window")
    m.box(0.06, h, 0.1).at(x, y, z).paint("paintWhite")
    m.box(w, 0.06, 0.1).at(x, y + h / 2, z).paint("paintWhite")


@here("ebb-house", variants=4)
def ebb_house(m, v):
    """A house that has been left, with its number over the door, its curtains drawn and a tide mark."""
    wall, roof, door, digit = HOUSES[v]
    wide = 4.5
    shell(m, wide, wall, roof)
    front = 1.8
    m.box(1.0, 1.75, 0.08).at(0, 0, front).paint("woodPale")
    m.box(0.8, 1.6, 0.12).at(0, 0, front).paint(door)
    m.box(0.3, 0.06, 0.05).at(0, 0.8, front + 0.06).paint("brass")
    m.ball(0.05).at(0.28, 0.72, front + 0.1).paint("brass")
    number(m, digit, 0, 1.84, front + 0.03)
    m.box(1.0, 0.1, 0.5).at(0, 0, front + 0.28).paint("porcelain")
    for x in (-1.45, 1.45):
        pane(m, x, 0.9, front)
        m.box(1.05, 0.14, 0.24).at(x, 0.7, front + 0.12).paint("weedGrey")
        for k in range(2):
            m.box(0.16, 0.34 - 0.08 * (k % 2), 0.06).at(x - 0.32 + k * 0.32, 0.42, front + 0.2).paint("weedDark")
    # In the roof, one window over the water.
    if v in (0, 2):
        m.box(1.0, 0.9, 1.1).at(0.9 - v * 0.9, 2.75, 0.95).paint(wall)
        pane(m, 0.9 - v * 0.9, 2.95, 1.5, 0.56, 0.5, lit=v == 2)
        m.box(1.2, 0.12, 1.3).at(0.9 - v * 0.9, 3.62, 0.95).paint(roof)
    side = -1 if v % 2 else 1
    m.box(0.6, 1.4, 0.6).at(side * 1.6, 3.5, -0.5).paint("ivoryLight")
    m.box(0.74, 0.14, 0.74).at(side * 1.6, 4.85, -0.5).paint("porcelain")
    m.cylinder(0.14, 0.36, 5).at(side * 1.6, 4.95, -0.5).paint("roof")


@here("ebb-pub")
def ebb_pub(m, v):
    """Number seven, the Slack Tide: a green front, a lit window, a lamp over the door, and a sign with half a glass on it."""
    wide, front = 5.1, 1.8
    shell(m, wide, "clothGreen", "rustStoneTop", high=2.6)
    m.box(wide - 0.3, 0.42, 0.14).at(0, 2.12, front).paint("clothNavy")
    for i in range(7):
        m.box(0.18, 0.18, 0.05).at(-1.68 + i * 0.56, 2.24, front + 0.07).paint("brass")
    m.box(1.1, 1.9, 0.08).at(0, 0, front).paint("brass")
    m.box(0.9, 1.75, 0.12).at(0, 0, front).paint("paintRed")
    m.box(0.5, 0.5, 0.14).at(0, 1.05, front).paint("windowLit").use("window")
    m.ball(0.06).at(0.3, 0.8, front + 0.12).paint("brass")
    for x in (-1.65, 1.65):
        pane(m, x, 0.75, front, 1.2, 1.1, lit=True)
    # The lamp over the door.
    m.box(0.08, 0.08, 0.5).at(0, 2.02, front + 0.3).paint("iron")
    m.box(0.26, 0.32, 0.26).at(0, 1.72, front + 0.5).paint("lantern").use("flame")
    m.light(0, 1.8, front + 0.7)
    # The sign, out over the street, high enough to stand out of the water.
    m.box(0.1, 0.1, 1.5).at(2.2, 3.5, front + 0.5).paint("iron")
    m.box(0.1, 0.9, 1.0).at(2.2, 2.55, front + 0.7).paint("woodPale")
    m.box(0.13, 0.62, 0.5).at(2.2, 2.66, front + 0.7).paint("glassPale")
    m.box(0.15, 0.32, 0.5).at(2.2, 2.66, front + 0.7).paint("oddGold")
    number(m, "7", -0.95, 1.5, front + 0.03, 0.07)
    m.box(0.8, 1.7, 0.7).at(-1.7, 3.4, -0.5).paint("ivoryLight")
    m.box(0.94, 0.14, 0.84).at(-1.7, 5.05, -0.5).paint("porcelain")
    m.cylinder(0.15, 0.3, 7).at(-1.86, 5.15, -0.5).paint("roof")
    m.box(0.16, 0.05, 0.16).at(-1.86, 5.44, -0.5).paint("windowLit").use("flame")
    m.box(1.1, 0.1, 0.4).at(0, 0, front + 0.2).paint("porcelain")


def _lamp(m, lit):
    m.box(0.5, 0.94, 0.5).at(0, 3.28, 0).paint("lantern" if lit else "lampPaper").use("flame")


@here("ebb-lamp")
def ebb_lamp(m, v):
    """A street lamp as tall as the water is deep and a little more. Its light stands just over the sea, and burns low."""
    m.cylinder(0.3, 0.3, 8).paint("ivoryDark")
    m.cylinder(0.17, 0.7, 8).at(0, 0.3, 0).paint("bronze")
    m.cylinder(0.09, 2.3, 7).at(0, 1.0, 0).paint("bronzeDark")
    m.box(0.7, 0.07, 0.07).at(0, 2.9, 0).paint("bronzeDark")
    m.box(0.44, 0.09, 0.44).at(0, 3.24, 0).paint("bronzeDark")
    m.box(0.3, 0.46, 0.3).at(0, 3.33, 0).paint("lantern").use("flame")
    for x in (-0.17, 0.17):
        for z in (-0.17, 0.17):
            m.box(0.05, 0.5, 0.05).at(x, 3.32, z).paint("bronzeDark")
    m.pyramid(0.6, 0.32, 0.6).at(0, 3.8, 0).paint("bronzeDark")
    m.ball(0.07).at(0, 4.14, 0).paint("brass")
    m.box(0.36, 0.24, 0.05).at(0, 0.6, 0.18).paint("weedDark")
    m.light(0, 3.5, 0)


@here("ebb-lamp-lit", sits="free")
def ebb_lamp_lit(m, v):
    """The same light turned up: a brighter flame, with a ring of small ones round it."""
    m.box(0.4, 0.54, 0.4).at(0, 3.3, 0).paint("lampYellow").use("flame")
    for i in range(8):
        a = i / 8 * math.tau
        m.box(0.1, 0.1, 0.1).at(0.62 * math.sin(a), 3.52, 0.62 * math.cos(a)).paint("sparkWhite" if i % 2 else "lampYellow").use("flame")


@here("ebb-tub", variants=3)
def ebb_tub(m, v):
    """A stone tub with water to its brim, where there were flowers once; a plant of the sea has taken their place."""
    top = SHAPE["tub"]["y"] - FLOOR
    ring = [tuple(c) for c in SHAPE["tub"]["outline"]]
    slab(m, grow(ring, 0.28), 0.18, 0.18).paint("ivoryWet")
    slab(m, grow(ring, 0.2), top + 0.02, top - 0.1, [ring]).paint(("ivoryWarm", "ivoryLight", "ivoryWarm")[v])
    slab(m, grow(ring, 0.3), top + 0.13, 0.16, [grow(ring, 0.02)]).paint("porcelain")
    slab(m, grow(ring, 0.06), top, 0.1).paint("poolDeep")
    slab(m, [(x * 0.72, z * 0.72) for x, z in ring], top + 0.012, 0.02).paint("poolTurquoise")
    for i in range(4):
        with m.group() as mark:
            m.box(0.34, 0.24, 0.05).paint(("weedGrey", "weedDark", "fenMoss")[v])
        mark.turn(i * 90 + 20).at(1.12 * math.sin(math.radians(i * 90 + 20)), 0.24, 1.12 * math.cos(math.radians(i * 90 + 20)))
    if v == 0:
        for k, h in ((-0.3, 0.7), (0, 0.95), (0.28, 0.6)):
            m.box(0.09, h, 0.05).at(k - 0.4, top, -0.62).paint("weedDark")
    elif v == 1:
        m.ball(0.2).at(0.55, top + 0.05, -0.5).paint("coralPink")
        m.ball(0.14).at(0.75, top + 0.05, -0.2).paint("coralOrange")
    else:
        for k in range(3):
            m.cone(0.09, 0.5 - k * 0.1, 6).at(-0.6 + k * 0.2, top, -0.6 + k * 0.05).paint("coralLavender")


@here("ebb-gate")
def ebb_gate(m, v):
    """The gate of the sea, facing +z: two great posts, a wheel, a shutter of iron drawn half up, and the moon in brass on top."""
    for side in (-1, 1):
        m.box(0.9, 4.1, 0.9).at(side * 2.1, 0, 0).paint("ivoryWarm")
        m.box(1.04, 0.24, 1.04).at(side * 2.1, 4.1, 0).paint("porcelain")
        for y in (0.1, 1.0):
            m.box(0.94, 0.6, 0.94).at(side * 2.1, y, 0).paint("ivoryWet")
        m.box(0.12, 3.6, 0.2).at(side * 1.6, 0, 0.3).paint("iron")
    m.box(5.2, 0.6, 0.8).at(0, 3.6, 0).paint("porcelain")
    for i in range(6):
        m.box(0.42, 1.7, 0.12).at(-1.25 + i * 0.5, 1.5, 0.3).paint("rustStone" if i % 2 else "rustStoneDark")
    for y in (1.6, 2.4, 3.1):
        m.box(3.1, 0.12, 0.18).at(0, y, 0.34).paint("iron")
    m.box(3.0, 1.5, 0.1).at(0, 0, -0.1).paint("deepInk")
    m.cylinder(0.5, 0.1, 12).tilt(x=90).at(0, 3.9, 0.45).paint("brass")
    m.cylinder(0.38, 0.12, 12).tilt(x=90).at(0.14, 3.96, 0.47).paint("clothNavy")
    m.box(0.3, 0.9, 0.3).at(0, 4.2, 0).paint("ivoryWarm")
    m.box(1.2, 0.1, 0.1).at(0, 5.0, 0).paint("brass")


@here("ebb-postbox")
def ebb_postbox(m, v):
    """A pillar box, still red over the tide mark, with a letter that has stuck in it."""
    m.cylinder(0.36, 0.3, 9).paint("rustStoneDark")
    m.cylinder(0.32, 0.6, 9).at(0, 0.3, 0).paint("rustStone")
    m.cylinder(0.32, 0.7, 9).at(0, 0.9, 0).paint("paintRed")
    m.cylinder(0.38, 0.12, 9).at(0, 1.6, 0).paint("paintRed")
    m.cylinder(0.28, 0.1, 9, top=0.1).at(0, 1.72, 0).paint("paintRed")
    m.box(0.36, 0.08, 0.06).at(0, 1.36, 0.31).paint("deepInk")
    m.box(0.2, 0.14, 0.12).at(0.04, 1.34, 0.36).paint("paintWhite")
    m.box(0.26, 0.24, 0.04).at(0, 0.98, 0.31).paint("paintWhite")


@here("ebb-stop")
def ebb_stop(m, v):
    """The tram stop: a post with a round sign, a board of times under it, and a starfish that waits."""
    m.box(0.12, 2.5, 0.12).paint("iron")
    m.cylinder(0.42, 0.1, 10).tilt(x=90).at(0, 2.5, -0.02).paint("paintBlue")
    m.cylinder(0.3, 0.12, 10).tilt(x=90).at(0, 2.5, -0.02).paint("paintWhite")
    m.box(0.4, 0.09, 0.05).at(0, 2.46, 0.12).paint("paintBlue")
    m.box(0.5, 0.66, 0.08).at(0, 1.2, 0.08).paint("plankDark")
    m.box(0.42, 0.56, 0.1).at(0, 1.25, 0.08).paint("paintWhite")
    for i in range(3):
        m.box(0.3, 0.04, 0.03).at(0, 1.34 + i * 0.14, 0.14).paint("eye")
    for i in range(5):
        with m.group() as arm_:
            m.box(0.08, 0.22, 0.05).at(0, 0.02, 0).paint("coralOrange")
        arm_.tilt(z=i * 72).at(0.02, 0.9, 0.08)


@here("ebb-bicycle", sits="free")
def ebb_bicycle(m, v):
    """A bicycle against nothing at all, held up by weed."""
    for z in (-0.55, 0.55):
        for i in range(8):
            a = i / 8 * math.tau
            with m.group() as piece:
                m.box(0.06, 0.06, 0.27).paint("rustStoneDark")
            piece.tilt(x=math.degrees(a)).at(0, 0.36 - 0.33 * math.sin(a + math.pi / 2) , z + 0.33 * math.cos(a + math.pi / 2))
    m.box(0.06, 0.06, 0.8).at(0, 0.62, 0).paint("clothTeal")
    m.box(0.06, 0.4, 0.06).at(0, 0.4, -0.2).paint("clothTeal")
    m.box(0.14, 0.06, 0.26).at(0, 0.82, -0.24).paint("bootLeather")
    m.box(0.06, 0.5, 0.06).at(0, 0.42, 0.42).paint("clothTeal")
    m.box(0.5, 0.05, 0.06).at(0, 0.92, 0.42).paint("iron")
    m.box(0.3, 0.24, 0.24).at(0, 0.66, 0.64).paint("bogWood")
    m.box(0.1, 0.5, 0.1).at(0.02, 0, 0).paint("weedDark")


@here("ebb-weed", variants=2)
def ebb_weed(m, v):
    """Weed that the sea has laid down till it needs it again."""
    for i in range(7):
        a = i * 51 + v * 20
        with m.group() as leaf:
            m.box(0.16, 0.05, 1.0 - 0.1 * (i % 3)).at(0, 0, 0.4).paint(("weedDark", "weedGrey", "fenMoss")[(i + v) % 3])
        leaf.turn(a).at(0, i * 0.02, 0)
    m.ball(0.12).at(0.2, 0.08, 0.1).paint("rustStone")
    m.stands()


# --- Up on the wall ----------------------------------------------------------------


@here("ebb-dial")
def ebb_dial(m, v):
    """The hours of the street on a great round board: blue for the sea, and two pieces of gold for the street."""
    for x in (-0.7, 0.7):
        m.box(0.16, 2.5, 0.16).at(x, 0, -0.06).paint("porcelain")
    with m.group() as face:
        m.cylinder(1.05, 0.12, 24).paint("paintWhite")
        for i in range(24):
            hour = i + 0.5
            dry = 7 <= hour < 11 or 19 <= hour < 23
            with m.group() as slice_:
                m.box(0.24, 0.06, 0.5).at(0, 0.1, 0.66).paint("oddGold" if dry else ("paintBlue" if i % 2 else "clothNavy"))
            # Noon is up: the board is tipped to its front, and its +z becomes down.
            slice_.turn(180 - (hour - 12) * 15)
        m.cylinder(0.36, 0.18, 12).paint("brass")
    face.tilt(x=90).at(0, 1.75, 0)
    m.box(1.9, 0.12, 0.3).at(0, 2.86, 0).paint("ivoryLight")
    m.box(1.5, 0.34, 0.08).at(0, 0.2, 0).paint("ivoryLight")
    for i in range(6):
        m.box(0.14, 0.06, 0.04).at(-0.55 + i * 0.22, 0.34, 0.05).paint("eye")
    m.stands(1.7, 0.4)


@here("ebb-bell")
def ebb_bell(m, v):
    """The bell that rings before the sea comes back, under a small roof, with a rope that nobody pulls."""
    for x in (-0.55, 0.55):
        m.box(0.15, 2.3, 0.15).at(x, 0, 0).paint("porcelain")
        m.box(0.4, 0.16, 0.5).at(x, 0, 0).paint("ivoryWarm")
    m.box(1.4, 0.14, 0.2).at(0, 2.2, 0).paint("porcelain")
    m.prism(0.9, 0.42, 1.5).turn(90).at(0, 2.36, 0).paint("rustStoneTop")
    m.lathe([(0.36, 0), (0.3, 0.1), (0.24, 0.36), (0.12, 0.5), (0, 0.54)], 10).at(0, 1.55, 0).paint("brass")
    m.ball(0.08).at(0, 1.5, 0).paint("bronzeDark")
    m.box(0.04, 0.8, 0.04).at(0, 0.75, 0).paint("rope")
    m.box(0.12, 0.14, 0.12).at(0, 0.66, 0).paint("paintRed")
    m.stands(1.4, 0.4)


@here("ebb-bench")
def ebb_bench(m, v):
    """A bench that looks at the street, whether it is there or not."""
    for x in (-0.8, 0.8):
        m.box(0.1, 0.42, 0.46).at(x, 0, 0).paint("bronzeDark")
        m.box(0.1, 0.5, 0.08).at(x, 0.42, -0.24).paint("bronzeDark")
    for z in (-0.14, 0.02, 0.18):
        m.box(1.9, 0.06, 0.13).at(0, 0.42, z).paint("ivoryLight")
    for y in (0.58, 0.78):
        m.box(1.9, 0.12, 0.06).at(0, y, -0.24).paint("ivoryLight")


@here("ebb-cart")
def ebb_cart(m, v):
    """The cart of the post: red, two wheels, one sack in it."""
    m.box(1.0, 0.6, 1.3).at(0, 0.42, 0).paint("paintRed")
    m.box(1.08, 0.08, 1.38).at(0, 0.98, 0).paint("woodPale")
    for x in (-0.58, 0.58):
        m.cylinder(0.36, 0.08, 10).tilt(z=90).at(x + 0.04, 0.342, 0).paint("plankDark")
        m.cylinder(0.12, 0.12, 8).tilt(z=90).at(x + 0.06, 0.36, 0).paint("brass")
        m.box(0.07, 0.07, 1.0).at(x * 0.7, 0.62, 1.1).paint("plank")
    m.ball(0.34).at(0.1, 1.06, -0.2).paint("canvas")
    m.box(0.3, 0.05, 0.2).at(-0.2, 1.08, 0.3).paint("paintWhite")
    m.box(0.3, 0.05, 0.2).turn(30).at(0.1, 1.08, 0.42).paint("wallYellow")
    m.box(0.4, 0.26, 0.04).at(0, 0.6, 0.66).paint("brass")


# --- Its people -----------------------------------------------------------------------


@townsperson("flora-frank")
def flora_frank(m, v):
    """Flora Frank: small and upright, a blue coat with brass on it, a bag that has worn a line into her shoulder."""
    legs(m, "clothNavy", "bootLeatherDark", leg=0.18)
    body(m, "paintBlue", width=0.5, depth=0.32, belt="bootLeather")
    m.box(0.54, 0.26, 0.36).at(0, 0.5, 0).paint("paintBlue")
    for y in (0.82, 0.98, 1.12):
        m.box(0.06, 0.06, 0.03).at(0.05, y, 0.17).paint("brass")
    m.box(0.52, 0.06, 0.34).at(0, 1.16, 0).paint("paintRed")
    # The strap, and the bag at her hip.
    for y, x in ((1.1, -0.16), (0.98, -0.06), (0.86, 0.06), (0.74, 0.16)):
        m.box(0.13, 0.14, 0.02).at(x, y, 0.18).paint("bootLeather")
    m.box(0.16, 0.34, 0.42).at(0.36, 0.46, 0.04).paint("bootLeather")
    m.box(0.18, 0.12, 0.44).at(0.36, 0.7, 0.04).paint("bootLeatherLight")
    arm(m, -1, "paintBlue", "skinTan", width=0.5, forward=14, bend=30)
    hand = arm(m, 1, "paintBlue", "skinTan", width=0.5, forward=26, bend=56)
    with hand:
        m.box(0.05, 0.2, 0.28).at(0, -0.3, 0.1).paint("paintWhite")
        m.box(0.06, 0.07, 0.07).at(0, -0.2, 0.18).paint("paintRed")


@head_of("flora-frank")
def flora_frank_head(m, v):
    skull(m, "skinTan")
    eyes(m, height=0.1)
    hair_cap(m, "hairGrey", height=0.12, back=0.34)
    m.ball(0.13).at(0, 0.3, -0.3).paint("hairGrey")
    m.cylinder(0.27, 0.13, 10).at(0, 0.44, -0.01).paint("paintBlue")
    m.box(0.36, 0.04, 0.16).at(0, 0.44, 0.27).paint("clothNavy")
    m.box(0.12, 0.1, 0.03).at(0, 0.47, 0.27).paint("brass")
    m.box(0.16, 0.05, 0.03).at(0, 0.1, FRONT).paint("coralRed")


@townsperson("maggie-sounder")
def maggie_sounder(m, v):
    """Maggie Sounder: broad and slow, a green dress, sleeves rolled up, a glass in one hand and a cloth in the other."""
    legs(m, "clothGreen", "bootLeather", leg=0.2)
    m.box(0.6, 0.42, 0.44).at(0, 0.24, 0).paint("clothGreen")
    body(m, "clothGreen", width=0.58, depth=0.36, belt="bootLeatherDark")
    m.box(0.44, 0.62, 0.03).at(0, 0.36, 0.23).paint("paintWhite")
    m.box(0.3, 0.3, 0.03).at(0, 0.86, 0.19).paint("paintWhite")
    hand = arm(m, -1, "clothGreen", "skinMid", width=0.58, forward=40, bend=60)
    with hand:
        m.cylinder(0.08, 0.2, 7).at(0, -0.36, 0.06).paint("glassPale")
    hand = arm(m, 1, "clothGreen", "skinMid", width=0.58, forward=46, bend=64)
    with hand:
        m.box(0.2, 0.05, 0.24).at(0, -0.34, 0.04).paint("wallBlue")


@head_of("maggie-sounder")
def maggie_sounder_head(m, v):
    skull(m, "skinMid")
    eyes(m, height=0.08)
    hair_cap(m, "hairGinger", height=0.15, back=0.36)
    for x in (-0.24, 0.24):
        m.ball(0.12).at(x, 0.2, -0.1).paint("hairGinger")
    m.box(0.5, 0.09, 0.46).at(0, 0.4, -0.02).paint("clothMustard")
    m.box(0.18, 0.05, 0.03).at(0, 0.1, FRONT).paint("coralRed")
    for x in (-0.15, 0.15):
        m.box(0.08, 0.05, 0.02).at(x, 0.17, FRONT).paint("blush")
    m.box(HEAD * 0.2, 0.02, 0.02).at(0, 0.2, FRONT).paint("skinTan")
