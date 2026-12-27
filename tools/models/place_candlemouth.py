"""
Candlemouth from outside (task 5.13): a cliff at sea that drips, with candles as tall as
houses on its top, a landing before it and a slit that a boat goes into. The outlines are
in packages/content/src/places/candlemouth.json, and what stands where in candlemouth.ts
beside it. What is behind the slit is in place_candle_insides.py. Its two people are at
the end of this file.
"""

import json
import math
import os

from kit import grow, model
from place_candle_insides import flame, ring, run
from townsfolk import FRONT, HEAD, HIP, arm, body, eyes, hair_cap, head_of, legs, skull, townsperson

_MAP = os.path.join(
    os.path.dirname(os.path.abspath(__file__)),
    "..", "..", "packages", "content", "src", "places", "candlemouth.json",
)
with open(_MAP, encoding="utf-8") as _file:
    SHAPE = json.load(_file)

GROUP = "islet-candlemouth"
#: The height of the ground, as everywhere (maps/rows.ts).
LAWN = 0.95


def here(name, variants=1, sits="ground"):
    return model(name, GROUP, variants=variants, sits=sits)


def whole():
    """The outline without the slit cut into it."""
    land = [tuple(c) for c in SHAPE["land"]]
    return [land[0]] + land[3:]


@here("isle-candlemouth", sits="water")
def isle(m, v):
    """Its ground: brown rock, and over the edge of it on every side wax, down to the water and into it."""
    land = [tuple(c) for c in SHAPE["land"]]
    outer = whole()
    m.land(m.uneven(grow(outer, 5), 7, 0.8), -1.9, -6, 5).paint("seabedDeep")
    m.land(grow(land, 0.25), LAWN - 0.3, -1.9, 0.0).paint("bootLeatherDark")
    m.land(grow(land, 0.05), LAWN, LAWN - 0.45, 0.1).paint("kilnBrick")
    # Trodden wax before the door, and a path to the landing.
    for x, z, r in ((4, 3.2, 2.6), (6, 6, 2.4), (8, 9, 2.4), (-3.6, 9.4, 2.0), (13.4, 5.8, 2.6), (0, 7, 2.2)):
        m.land(m.uneven([(p[0], p[2]) for p in ring(r, 0, 9, x, z)], 3, 0.25), LAWN + 0.03, LAWN - 0.1, 0.06).paint("boneOldShade")
    count = len(outer)
    for i in range(count):
        (ax, az), (bx, bz) = outer[i], outer[(i + 1) % count]
        long = math.hypot(bx - ax, bz - az)
        if long < 6 and i == 0:
            continue
        n = max(1, int(long / 2.1))
        for k in range(n):
            t = (k + 0.5) / n
            x, z = ax + (bx - ax) * t, az + (bz - az) * t
            m.lathe([(0.3, LAWN), (0.6, 0.3), (0.72, -0.3), (0.3, -1.0)], 6).at(x, 0, z).paint(("lampPaper", "boneOld", "ivoryLight")[(k + i) % 3])


def ragged(points, high, waist, colours, m, every=2.4):
    """A face of rock with wax hung over it, along a line of points that has the open to its left."""
    for i, ((ax, az), (bx, bz)) in enumerate(zip(points, points[1:])):
        long = math.hypot(bx - ax, bz - az)
        n = max(1, round(long / every))
        for k in range(n):
            t = (k + 0.5) / n
            x, z = ax + (bx - ax) * t, az + (bz - az) * t
            s = (k * 3 + i * 5) % 7
            long_run = high * (0.35 + 0.55 * s / 6)
            r = 0.55 + 0.2 * (s % 3)
            m.lathe([(r * 0.9, high + 0.25), (r, high - long_run * 0.6), (r * 1.2, high - long_run * 0.9), (r * 0.4, high - long_run)], 5).at(x, waist, z).paint(colours[(k + i) % len(colours)])


@here("isle-candlemouth-cliff", sits="water")
def cliff(m, v):
    """The cliff: two steps of dark rock under a thick pale cap that has run down all of it, great candles above, and the slit, black."""
    foot = [tuple(c) for c in SHAPE["foot"]]
    land = [tuple(c) for c in SHAPE["land"]]
    # East of the slit the cliff stands back behind the landing; west of it, it goes down into the sea.
    east = foot + land[land.index((22, 9)) + 1 : land.index((-12, -30)) + 1] + [(-9.4, -2.4)]
    west = [(-14.6, 13.0), (-14.6, -2.4), (-12, -30)] + land[land.index((-12, -30)) + 1 :]
    for part, foot_y in ((east, 0.4), (west, -1.6)):
        inner = grow(part, -0.25)
        m.land(inner, 4.6, foot_y, 0.2).paint("bootLeatherDark")
        m.land(grow(part, -1.3), 7.0, 4.4, 0.8).paint("kilnBrick")
        m.land(grow(part, -0.9), 7.9, 6.9, -0.4).paint("boneOld")
        m.land(grow(part, -1.6), 8.3, 7.8, 0.4).paint("lampPaper")
    # Over the slit the two have met.
    m.box(6.4, 2.6, 24).at(-12, 5.7, -10.6).paint("boneOld")
    m.box(6.0, 0.7, 23).at(-12, 7.62, -10.4).paint("lampPaper")
    m.box(5.2, 7.3, 0.4).at(-12, -1.6, -2.6).paint("voidBlack")
    for i in range(8):
        run(m, -14.3 + i * 0.66, 1.5, 6.4, 1.0 + 1.0 * ((i * 3) % 5) / 4, 0.7, ("lampPaper", "ivoryLight", "boneOld")[i % 3], 6)
    # A light far in, so that one sees that it goes on.
    for x, y, r in ((-12, 1.5, 0.36), (-10.9, 2.4, 0.2), (-13.1, 2.2, 0.22)):
        m.lathe([(0.02, -r), (r, 0), (0.02, r * 1.6)], 6).at(x, y, -2.2).paint("windowLit").use("flame")
    wax = ("lampPaper", "boneOld", "ivoryLight", "emberWhite")
    ragged(foot, 7.6, 0, wax, m)
    ragged([(-14.6, 4), (-14.6, 13.2), (-21, 12.8), (-29, 7.9), (-33.8, -2)], 7.6, 0, wax, m, 2.8)
    ragged([(-9.4, -1), (-9.4, 4), (-9.2, 13.0)], 7.6, 0, wax, m, 2.6)
    ragged([(28.7, 1.8), (31.6, -8)], 7.6, 0, wax, m, 3)
    # The candles on its top. The middle one is lit, and has been for as long as there are charts.
    for i, (x, z, r, high) in enumerate((
        (3, -11, 2.7, 9.5), (-20, -8, 2.2, 6.5), (13, -8, 2.0, 5.2), (20, -13, 1.6, 7.0), (-4, -19, 1.9, 6.0), (-25, 2, 1.5, 3.8),
        (8.6, -4.4, 1.0, 2.4), (-17.6, 3.6, 1.0, 2.2), (24.6, -4, 1.1, 3.0),
    )):
        m.lathe([(r * 1.5, 7.8), (r * 1.1, 8.6), (r, 8 + high - 0.6), (r * 1.14, 8 + high - 0.2), (r * 0.9, 8 + high), (r * 0.3, 8 + high - 0.3)], 10).at(x, 0, z).paint(("ivoryLight", "lampPaper", "blossomLight", "boneOld")[i % 4])
        for k in range(7):
            a = k / 7 * math.tau + i
            run(m, x + r * 0.98 * math.sin(a), z + r * 0.98 * math.cos(a), 8 + high - 0.1, high * (0.3 + 0.5 * ((k * 3 + i) % 5) / 4), r * 0.5, ("lampPaper", "ivoryLight", "emberWhite")[k % 3])
        m.box(0.2, 0.9, 0.2).tilt(z=6).at(x, 8 + high - 0.3, z).paint("eye")
        if i in (0, 2, 4):
            flame(m, 8 + high, 2.6 if i else 4.2, x, z)
            m.light(x, 9.6 + high, z)


@here("cm-door")
def door(m, v):
    """The small door, for whoever comes without a boat. The wax has been cut away round it, often."""
    m.box(2.5, 2.9, 0.5).at(0, 0, -0.4).paint("boneOldShade")
    m.box(1.6, 2.3, 0.2).at(0, 0, -0.1).paint("roofBlue")
    for x in (-0.5, 0, 0.5):
        m.box(0.06, 2.2, 0.04).at(x, 0, 0.02).paint("canvasBlue")
    m.cylinder(0.09, 0.08, 8).tilt(x=90).at(0.52, 1.05, 0.02).paint("brass")
    for i in range(6):
        run(m, -1.15 + i * 0.46, 0.0, 3.0, 0.5 + 0.9 * ((i * 5) % 4) / 3, 0.34, ("lampPaper", "ivoryLight")[i % 2])
    m.box(2.7, 0.3, 0.7).at(0, 2.8, -0.3).paint("lampPaper")
    m.box(1.8, 0.1, 0.7).at(0, 0, 0.3).paint("boneOld")
    m.box(0.26, 0.34, 0.26).at(1.4, 1.8, 0.1).paint("lantern").use("lamp")
    m.box(0.34, 0.08, 0.34).at(1.4, 2.14, 0.1).paint("brass")
    m.light(1.4, 1.95, 0.3)


@here("cm-sign")
def sign(m, v):
    """The sign by the slit: a boat, a rule beside it, and a candle for whoever cannot read either."""
    m.box(0.14, 2.0, 0.14).paint("post")
    m.box(2.0, 1.1, 0.12).at(0, 1.0, 0.1).paint("paintWhite")
    m.box(2.2, 0.1, 0.16).at(0, 2.08, 0.1).paint("roofBlue")
    m.box(2.2, 0.1, 0.16).at(0, 0.96, 0.1).paint("roofBlue")
    m.box(0.9, 0.16, 0.04).at(-0.3, 1.3, 0.18).paint("canvasRed")
    m.box(0.64, 0.1, 0.04).at(-0.3, 1.2, 0.18).paint("canvasRed")
    m.box(0.05, 0.36, 0.04).at(-0.3, 1.46, 0.18).paint("canvasRed")
    m.box(1.1, 0.04, 0.04).at(-0.3, 1.1, 0.18).paint("eye")
    for x in (-0.85, 0.25):
        m.box(0.04, 0.16, 0.04).at(x, 1.04, 0.18).paint("eye")
    m.box(0.16, 0.5, 0.04).at(0.68, 1.16, 0.18).paint("coralYellow")
    m.box(0.1, 0.16, 0.04).at(0.68, 1.7, 0.18).paint("canvasRed")
    m.cylinder(0.14, 0.3, 7, top=0.12).at(0.8, 2.18, 0.1).paint("lampPaper")
    flame(m, 2.48, 0.8, 0.8, 0.1)
    m.stands(0.3, 0.3)


@here("cm-lamp")
def lamp(m, v):
    """A candle as tall as a person, in an iron cup, burning day and night. It is brought a new one when it asks."""
    m.lathe([(0.36, 0), (0.3, 0.12), (0.1, 0.2)], 8).paint("iron")
    m.box(0.1, 1.1, 0.1).at(0, 0.1, 0).paint("iron")
    m.lathe([(0.1, 1.1), (0.34, 1.24), (0.34, 1.32)], 8).paint("iron")
    m.cylinder(0.2, 1.0, 8, top=0.18).at(0, 1.28, 0).paint("lampPaper")
    for i in range(5):
        a = i / 5 * math.tau
        run(m, 0.2 * math.sin(a), 0.2 * math.cos(a), 2.3, 0.4 + 0.5 * ((i * 2) % 5) / 4, 0.14, "ivoryLight")
    flame(m, 2.26, 1.2)
    m.light(0, 2.7, 0)
    m.stands(0.5, 0.5)


@here("cm-vat")
def vat(m, v):
    """The vat, over a small fire: yesterday's wall, coming to its senses."""
    m.lathe([(0.9, 0.3), (1.0, 0.5), (1.0, 1.15), (0.9, 1.2)], 10).paint("iron")
    m.cylinder(0.88, 0.06, 10).at(0, 1.1, 0).paint("windowLit").use("glow")
    for i in range(4):
        a = i / 4 * math.tau + 0.4
        m.box(0.16, 0.42, 0.16).at(0.76 * math.sin(a), 0, 0.76 * math.cos(a)).paint("clothGrey")
    for i in range(4):
        m.cylinder(0.08, 1.1, 6).tilt(z=90).turn(i * 45).at(0.4 * math.cos(i * 0.8), 0.1, -0.4 * math.sin(i * 0.8)).paint("plankDark")
    m.lathe([(0.3, 0.06), (0.36, 0.2), (0.0, 0.5)], 7).paint("emberPetal").use("flame")
    m.box(0.07, 1.5, 0.07).tilt(z=-24, x=10).at(0.3, 1.0, 0.1).paint("woodPale")
    run(m, 0.96, 0.3, 1.2, 0.7, 0.3, "lampPaper")
    run(m, 0.5, 0.86, 1.2, 0.5, 0.26, "ivoryLight")
    m.light(0, 1.6, 0)
    m.stands(2.0, 2.0)


@here("cm-dips")
def dips(m, v):
    """A rack of dips, hung by their wicks to set: every one of them is somebody's evening."""
    for x in (-1.3, 1.3):
        m.box(0.12, 1.9, 0.12).at(x, 0, 0).paint("plankDark")
        m.box(0.12, 0.1, 0.9).at(x, 0, 0).paint("plankDark")
    for y, z in ((1.84, 0), (1.5, 0.24)):
        m.box(2.8, 0.08, 0.08).at(0, y, z).paint("plank")
        for i in range(8):
            x = -0.98 + i * 0.28
            m.box(0.02, 0.14, 0.02).at(x, y - 0.12, z).paint("eye")
            m.cylinder(0.05, 0.56, 6, top=0.035).at(x, y - 0.68, z).paint(("lampPaper", "blossom", "lampSky", "birchLeafPale")[(i + (z > 0)) % 4])
    m.stands(2.7, 0.6)


@here("cm-stub", variants=2)
def stub(m, v):
    """A stump as high as a person's hip, and its puddle."""
    m.lathe([(0.85, 0), (0.7, 0.08), (0.5, 0.14)], 9).paint("boneOld")
    m.lathe([(0.5, 0), (0.44, 0.9 + 0.35 * v), (0.52, 1.05 + 0.35 * v), (0.3, 1.0 + 0.35 * v)], 9).paint("ivoryLight" if v else "lampPaper")
    for i in range(6):
        a = i / 6 * math.tau
        run(m, 0.46 * math.sin(a), 0.46 * math.cos(a), 1.05 + 0.35 * v, 0.4 + 0.5 * ((i * 5) % 6) / 5, 0.22, "emberWhite" if i % 2 else "boneOld")
    flame(m, 1.0 + 0.35 * v, 1.2)
    m.light(0, 1.7 + 0.35 * v, 0)
    m.stands(0.95, 0.95)


# --- Who is in it ----------------------------------------------------------------------


@townsperson("petronel")
def petronel(m, v):
    """Petronel Dripping: a leather apron stiff with fifty colours of drips, sleeves pinned well up, a scraper through her belt."""
    m.lathe([(0.36, 0), (0.34, 0.1), (0.25, HIP + 0.06)], 9).paint("clothNavy")
    body(m, "clothMustard", width=0.5, depth=0.32, belt="bootLeatherDark")
    m.box(0.44, 0.96, 0.05).at(0, 0.2, 0.24).paint("bootLeatherLight")
    m.box(0.3, 0.3, 0.04).at(0, 1.0, 0.19).paint("bootLeatherLight")
    for i, colour in enumerate(("paintWhite", "canvasRed", "lampSky", "coralYellow", "palmLeaf", "blossom", "paintWhite")):
        m.box(0.05, 0.1 + 0.07 * ((i * 3) % 4), 0.03).at(-0.17 + i * 0.057, 0.36 + 0.09 * ((i * 5) % 6), 0.27).paint(colour)
    m.box(0.06, 0.4, 0.05).tilt(z=20).at(0.27, 0.5, 0.12).paint("woodPale")
    m.box(0.16, 0.1, 0.05).tilt(z=20).at(0.35, 0.46, 0.12).paint("iron")
    arm(m, 1, "clothMustard", "skinTan", forward=12, bend=30)
    hand = arm(m, -1, "clothMustard", "skinTan", forward=36, bend=60)
    with hand:
        for x in (-0.06, 0.02, 0.1):
            m.cylinder(0.035, 0.36, 6).at(x, -0.66, 0.04).paint("lampPaper")


@head_of("petronel")
def petronel_head(m, v):
    skull(m, "skinTan")
    eyes(m)
    hair_cap(m, "hairGinger", height=0.14, back=0.34)
    # A scarf round it all, that was blue; two dips behind her ear; and one drip on her nose.
    m.box(HEAD + 0.07, 0.13, 0.5).at(0, 0.4, -0.02).paint("canvasBlue")
    m.box(0.2, 0.16, 0.12).at(0.12, 0.44, -0.3).paint("canvasBlue")
    m.ball(0.16).at(0, 0.44, -0.16).paint("hairGinger")
    for i in range(2):
        m.cylinder(0.03, 0.34, 6).tilt(x=70).at(-0.27, 0.3 + i * 0.07, -0.2).paint(("lampPaper", "coralPink")[i])
    m.box(0.07, 0.08, 0.05).at(0, 0.16, FRONT + 0.01).paint("lampPaper")
    m.box(0.16, 0.035, 0.02).at(0, 0.08, FRONT).paint("coralRed")


@townsperson("brother-gutter")
def brother_gutter(m, v):
    """Brother Gutter: a brown habit down to the ground, wax to the knees where it reached him, and his hands in his sleeves."""
    m.lathe([(0.46, 0), (0.42, 0.12), (0.28, HIP + 0.06)], 9).paint("bootLeather")
    m.lathe([(0.58, 0), (0.5, 0.1), (0.42, 0.34)], 9).paint("lampPaper")
    for i in range(6):
        a = i / 6 * math.tau
        run(m, 0.42 * math.sin(a), 0.42 * math.cos(a), 0.6, 0.4 + 0.1 * (i % 2), 0.2, "ivoryLight")
    body(m, "bootLeather", width=0.5, depth=0.34)
    m.box(0.52, 0.07, 0.36).at(0, HIP + 0.02, 0).paint("rope")
    m.box(0.05, 0.44, 0.05).at(0.12, HIP - 0.38, 0.27).paint("rope")
    m.box(0.56, 0.16, 0.42).at(0, 1.08, -0.02).paint("bootLeatherDark")
    for side in (-1, 1):
        arm(m, side, "bootLeather", "skinLight", width=0.52, thick=0.18, forward=34, bend=58)
    m.box(0.42, 0.18, 0.2).at(0, 0.72, 0.34).paint("bootLeather")


@head_of("brother-gutter")
def brother_gutter_head(m, v):
    skull(m, "skinLight")
    eyes(m, height=0.05)
    # A ring of white hair, and on the bare middle of it a small stump. He says that he does not know about it.
    m.box(HEAD + 0.05, 0.12, 0.46).at(0, 0.3, -0.03).paint("paintWhite")
    m.cylinder(0.11, 0.05, 8).at(0, HEAD - 0.01, 0).paint("ivoryLight")
    m.cylinder(0.07, 0.16, 7).at(0, HEAD, 0).paint("lampPaper")
    m.box(0.03, 0.08, 0.03).at(0, HEAD + 0.15, 0).paint("eye")
    m.box(0.3, 0.2, 0.08).at(0, 0.0, FRONT).paint("paintWhite")
    m.box(0.1, 0.03, 0.02).at(0, 0.12, FRONT + 0.04).paint("blush")
    for x in (-0.12, 0.12):
        m.box(0.12, 0.035, 0.03).at(x, 0.37, FRONT).paint("paintWhite")
