"""
Seven Alone (tasks 5.73.1 and 5.140): the follies of a palace's water garden, long
drowned but for seven round islets of stone in a ring, a castaway to each.
Crates and lamps are from the kits; here are the
ground, what stands only here, the planks that the seven lay to each other,
the raft with the supper, the boat that nobody mentions, and the seven.

The outlines are game data in packages/content/src/places/sevenAlone.json,
round the place's own middle; what stands where is in sevenAlone.ts beside it.
"""

import json
import math
import os

from bobbers import bobber
from kit import grow, model
from overgrown import GREENS, PALE, ROSES, SHADE, STONE, SUNNY, WARM, WET, Faces, dice, flower, ivy, limb
from townsfolk import (
    FRONT,
    HEAD,
    HIP,
    SEAT,
    arm,
    beard,
    body,
    eyes,
    hair_cap,
    legs,
    sitting,
    skull,
)

_MAP = os.path.join(
    os.path.dirname(os.path.abspath(__file__)),
    "..", "..", "packages", "content", "src", "places", "sevenAlone.json",
)
with open(_MAP, encoding="utf-8") as _file:
    SHAPE = json.load(_file)

GROUP = "islet-seven-alone"
SAND = 0.5
RAFT = SHAPE["raft"]


def _corners(name):
    return [tuple(c) for c in SHAPE["land"][name]]


def _ring(cx, cz, r, sides=12, begin=0.0):
    return [
        (cx + r * math.sin(begin + i / sides * math.tau), cz + r * math.cos(begin + i / sides * math.tau))
        for i in range(sides)
    ]


@model("isle-seven-alone", GROUP, sits="water")
def isle_seven_alone(m, v):
    """Seven islets of stone, each two steps up out of the water, over the drowned floor of a garden."""
    m.land(m.uneven(_ring(0, 0, 30, 20), 5, 1.0), -2.9, -6.5, 8).paint("seabedDeep")
    m.land(m.uneven(_ring(0, 0, 26, 20), 5, 0.8), -1.9, -3.2, 3).paint("basinShallow")
    # The walks of that garden can still be made out: seven of them, to a round place in the middle.
    for i in range(7):
        x, z = SHAPE["rocks"][i]["x"], SHAPE["rocks"][i]["z"]
        far = math.hypot(x, z)
        for k in range(5):
            if dice(i, k, 1) < 0.25:
                continue
            q = 4.6 + k * 2.3
            m.box(2.0, 0.12, 1.9).turn(math.degrees(math.atan2(x, z)) + 5 * (dice(i, k) - 0.5)).at(x / far * q, -1.94, z / far * q).paint((STONE, SHADE, PALE)[(i + k) % 3])
    m.land(_ring(0, 0, 4.0, 16), -1.76, -2.2, 0.3).paint(SHADE)
    faces = Faces()
    for i, rock in enumerate(SHAPE["rocks"]):
        x, z, r = rock["x"], rock["z"], rock["r"]
        shore = _corners("rock{:d}".format(i + 1))
        # The foot in the water, a step, the kerb, and paving with a lawn let into it.
        m.land(grow(shore, 2.2), -0.95, -2.1, 0.5).paint(WET)
        m.land(grow(shore, 1.1), -0.4, -1.1, 0.16).paint(SHADE)
        m.land(grow(shore, 0.55), 0.12, -0.5, 0.06).paint(STONE)
        m.land(shore, SAND, 0.1, 0.05).paint(WARM)
        m.land(grow(shore, -0.55), SAND + 0.02, SAND - 0.2, 0.02).paint(PALE)
        far = math.hypot(x, z)
        ox, oz = x / far, z / far
        m.land(m.uneven(_ring(x + ox * r * 0.3, z + oz * r * 0.3, r * 0.6, 11), 2, 0.2), SAND + 0.05, SAND - 0.2, 0.1).paint("springTurfDark")
        m.land(m.uneven(_ring(x + ox * r * 0.4, z + oz * r * 0.4, r * 0.4, 9), 2, 0.2), SAND + 0.085, SAND - 0.2, 0.08).paint("bluffGrass")
        for k in range(5):
            a = i * 1.7 + k * 1.3
            m.box(1.1, 0.03, 0.7).turn(math.degrees(a)).at(x + math.sin(a) * r * 0.68, SAND + 0.012, z + math.cos(a) * r * 0.68).paint((STONE, SHADE, WARM)[k % 3])
        # Ivy and roses hang over the kerb into the water.
        for k in range(4):
            a = i * 0.9 + k * 1.6
            ivy(m, x + math.sin(a) * (r - 0.05), SAND + 0.06, z + math.cos(a) * (r - 0.05), math.degrees(a), 1.9, 0.75, i * 4 + k, 4, 0.12)
        for k in range(3):
            a = i * 2.3 + k * 2.2
            q = r + 1.0 + 0.9 * dice(i, k)
            m.box(0.8, 0.5, 0.6).tilt(x=16, z=8).turn(math.degrees(a)).at(x + math.cos(a) * q, -0.4, z + math.sin(a) * q).paint((SHADE, STONE)[k % 2])
    faces.put(m)
    for i in range(14):
        a, q = i * 2.4, 5 + i * 1.15
        m.land(_ring(math.cos(a) * q, math.sin(a) * q, m.between(0.6, 1.4), 7), -1.7, -2.1, 0.2).paint(m.pick(("fenMoss", "poolDeep", "hallMoss")))


@model("folly-green", GROUP, variants=3)
def folly_green(m, v):
    """What grows on an islet, 4 m high or more, for a string of lights to be tied to: a willow, a pillar and an arch, both full of roses."""
    if v == 0:
        limb(m, [(0, -0.1, 0, 0.34), (0.16, 1.4, 0.05, 0.26), (0.0, 2.8, 0.1, 0.22), (0.1, 3.9, 0, 0.14)], 6, "bogWood")
        for i in range(5):
            a = i * 1.257
            m.rock(1.05, 0.2, 1).scale(1, 0.62, 1).at(0.95 * math.sin(a), 3.3 + 0.3 * (i % 2), 0.95 * math.cos(a)).paint(("birchLeaf", "hallLeafLight", "meadow")[i % 3]).use("leaves")
        m.rock(1.0, 0.2, 1).scale(1, 0.6, 1).at(0, 4.1, 0).paint("birchLeafPale").use("leaves")
        for i in range(8):
            a = i / 8 * math.tau
            willow = Faces()
            for k in range(4):
                b = a + (k - 1.5) * 0.17
                long, far = 1.9 + 1.1 * dice(i, k), 1.75 + 0.25 * dice(k, i)
                s, c = math.sin(b), math.cos(b)
                w = 0.2
                top = [(s * (far - 0.5) - c * w, 3.9, c * (far - 0.5) + s * w), (s * (far - 0.5) + c * w, 3.9, c * (far - 0.5) - s * w)]
                mid = [(s * far + c * w, 3.3, c * far - s * w), (s * far - c * w, 3.3, c * far + s * w)]
                tip = (s * (far + 0.05), 3.9 - long, c * (far + 0.05))
                colour = ("birchLeaf", "hallLeafLight", "birchLeafPale", "meadow")[(i + k) % 4]
                for way in ((s, 0.1, c), (-s, -0.1, -c)):
                    willow.add(colour, top + mid, way)
                    willow.add(colour, [mid[1], mid[0], tip], way)
            willow.put(m, "leaves")
        m.stands(0.6, 0.6)
        return
    if v == 1:
        m.box(1.1, 0.24, 1.1).paint(STONE)
        for k in range(3):
            m.cylinder(0.42 - 0.03 * k, 1.12, 10).at(0, 0.24 + k * 1.15, 0).paint((PALE, WARM, STONE)[k])
        m.box(1.05, 0.2, 1.05).turn(8).at(0, 3.68, 0).paint(WARM)
        for i in range(6):
            a = i * 1.05
            ivy(m, 0.4 * math.sin(a), 3.7 - 0.5 * (i % 3), 0.4 * math.cos(a), math.degrees(a), 0.8, 2.9, i, 6, 0.05)
        for i in range(4):
            m.rock(0.42, 0.22, 0).at(0.3 * math.sin(i * 1.6), 3.8, 0.3 * math.cos(i * 1.6)).paint(SUNNY[i % 3])
        m.stands(0.9, 0.9)
    else:
        for s in (-1, 1):
            m.box(0.36, 2.7, 0.36).at(s * 1.05, 0, 0).paint(PALE)
            m.box(0.5, 0.16, 0.5).at(s * 1.05, 2.7, 0).paint(WARM)
            for turn in (0, 180):
                ivy(m, s * 1.05, 2.8, 0.18 if turn == 0 else -0.18, turn, 0.8, 2.6, s * 3 + turn, 6, 0.04)
        for i in range(9):
            a = math.radians(-88 + i * 22)
            m.rock(0.42, 0.22, 0).at(1.1 * math.sin(a), 2.5 + 1.15 * math.cos(a), 0).paint((GREENS + SUNNY)[i % 6])
        m.stands(2.6, 0.5)
    faces = Faces()
    for i in range(18):
        a = i * 2.4
        if v == 1:
            spot = (0.55 * math.sin(a), 3.95 + 0.25 * dice(i, 3), 0.55 * math.cos(a))
        else:
            b = math.radians(-88 + 176 * i / 17)
            spot = (1.35 * math.sin(b), 2.85 + 1.35 * math.cos(b), 0.34 * (-1) ** i)
        flower(faces, *spot, 0.17, ROSES[i % 7], (0.2 * math.sin(a), 0.8, 0.8 * (-1) ** i))
    faces.put(m)


@model("folly-drowned", GROUP, variants=3, sits="water")
def folly_drowned(m, v):
    """What of the garden's follies still looks out of the sea: a cupola on its pillars, a row of three with a beam over them, and an urn on a column."""
    if v == 0:
        for i in range(6):
            a = i / 6 * math.tau
            x, z = 2.0 * math.sin(a), 2.0 * math.cos(a)
            m.cylinder(0.26, 4.0, 8, 0.22).at(x, -1.7, z).paint((PALE, STONE)[i % 2])
            m.cylinder(0.28, 0.5, 8).at(x, -0.3, z).paint(WET)
        m.cylinder(2.5, 0.4, 14).at(0, 2.2, 0).paint(WARM)
        faces = Faces()
        for i in range(14):
            for k in range(4):
                if off_front(i) and k < 3:
                    continue
                p = [cup(i, k), cup(i + 1, k), cup(i + 1, k + 1), cup(i, k + 1)]
                mid = (i + 0.5) / 14 * math.tau
                faces.add(("copperGreen", "bronze", "verdigris")[(i + k) % 3], p, (math.sin(mid), 0.6, math.cos(mid)))
                faces.add("inkIndigo", p, (-math.sin(mid), -0.6, -math.cos(mid)))
        faces.put(m)
        m.ball(0.24).at(0, 4.5, 0).paint("crownGold")
        for i in range(4):
            a = 0.5 + i * 1.5
            ivy(m, 2.4 * math.sin(a), 2.65, 2.4 * math.cos(a), math.degrees(a), 2.2, 2.4, i, 7, 0.12)
    elif v == 1:
        for i in range(3):
            m.cylinder(0.36, (4.4, 4.4, 2.6)[i], 9, 0.3).at(-2.6 + i * 2.6, -1.8, 0).paint((WARM, PALE, STONE)[i])
            m.cylinder(0.38, 0.5, 9).at(-2.6 + i * 2.6, -0.3, 0).paint(WET)
        m.box(3.8, 0.5, 0.8).at(-1.3, 2.6, 0).paint(PALE)
        m.box(4.0, 0.2, 1.0).at(-1.3, 3.1, 0).paint(WARM)
        for i, x in enumerate((-2.2, -0.4)):
            ivy(m, x, 3.2, 0.42, 0, 1.7, 2.6, i + 4, 7, 0.08)
        ivy(m, 2.6, 0.9, 0.32, 0, 0.8, 1.0, 7, 4, 0.04)
    else:
        m.cylinder(0.5, 3.6, 10, 0.42).at(0, -1.8, 0).paint(PALE)
        m.cylinder(0.53, 0.5, 10).at(0, -0.3, 0).paint(WET)
        m.box(1.3, 0.24, 1.3).at(0, 1.8, 0).paint(WARM)
        m.lathe([(0.3, 0), (0.18, 0.24), (0.6, 0.7), (0.7, 1.1), (0.55, 1.2), (0, 1.2)], 10).at(0, 2.04, 0).paint(STONE)
        for i in range(4):
            a = i * 1.6
            m.rock(0.42, 0.22, 0).at(0.3 * math.sin(a), 3.1, 0.3 * math.cos(a)).paint(SUNNY[i % 3])
            ivy(m, 0.62 * math.sin(a), 3.25, 0.62 * math.cos(a), math.degrees(a), 0.9, 1.9, i + 9, 5, 0.06)
    m.stands()


def off_front(i):
    """Whether this part of the small cupola has fallen in: the side towards the sea."""
    return i % 14 in (0, 1, 2)


def cup(i, k):
    a, t = i / 14 * math.tau, k / 4 * math.pi / 2
    return (2.4 * math.cos(t) * math.sin(a), 2.6 + 1.9 * math.sin(t), 2.4 * math.cos(t) * math.cos(a))


# --- The post ------------------------------------------------------------------


@model("seven-net", GROUP, variants=7, sits="water")
def seven_net(m, v):
    """A hoop with a net in it on a pole in the shallows, towards the rock before, and a flag with so many notches."""
    cloth = ("canvasRed", "clothMustard", "clothTeal", "coralPink", "clothNavy", "paintRed", "clothPurple")[v]
    m.cylinder(0.09, 2.5, 6, top=0.06).at(0, -1.3, 0).paint("shoreTrunk")
    m.cylinder(0.12, 0.3, 6).at(0, -0.2, 0).paint("fenRoot")
    # The hoop lies flat, a hand over the water, with its net in the water.
    sides = 10
    for i in range(sides):
        a = (i + 0.5) / sides * math.tau
        long = 2 * 0.62 * math.sin(math.pi / sides) + 0.05
        m.box(long, 0.08, 0.08).turn(-math.degrees(a) + 90).at(0.72 + math.cos(a) * 0.62, 0.3, math.sin(a) * 0.62).paint("woodPale")
    for i in range(5):
        a = i / 5 * math.pi
        with m.group() as cord:
            m.box(1.2, 0.03, 0.03).paint("rope")
        cord.turn(math.degrees(a)).at(0.72, 0.1 - 0.02 * (i % 2), 0)
    m.box(0.3, 0.07, 0.07).at(0.1, 0.3, 0).paint("rope")
    with m.group() as flag:
        m.box(0.62, 0.4, 0.04).at(0.33, 0, 0).paint(cloth)
        m.box(0.62, 0.09, 0.05).at(0.33, 0.15, 0).paint("canvas")
    flag.at(0.03, 0.78, 0).tilt(z=-4)
    m.ball(0.09).at(0, 1.18, 0).paint("brass")


# --- What they lay to each other ----------------------------------------------

BOARDS = ("plank", "woodPale", "crate", "plankDark", "shoreTrunk", "plank", "crateDark")


def _way(m, long, wide, odd):
    """Boards laid along z end to end on two spars, none of them bought."""
    rows = round(long / 0.52)
    step = long / rows
    for i in range(rows):
        z = -long / 2 + (i + 0.5) * step
        w = wide * (0.88 + 0.16 * ((i * 7 + odd) % 5) / 4)
        m.box(w, 0.1, step - 0.07).turn(((i * 5 + odd) % 3 - 1) * 1.6).at(((i * 3 + odd) % 3 - 1) * 0.05, -0.1, z).paint(BOARDS[(i * 3 + odd) % len(BOARDS)])
    for x in (-wide * 0.32, wide * 0.32):
        m.box(0.13, 0.15, long - 0.3).at(x, -0.26, 0).paint("trunk")
    # What it stands on: a pair of legs every three metres, and a cask under the middle.
    for i in range(3):
        z = (i - 1) * long * 0.29
        for x in (-wide * 0.4, wide * 0.4):
            m.cylinder(0.07, 2.0, 5).tilt(z=6 if x > 0 else -6).at(x * 1.25, -2.05, z).paint("shoreTrunkDark")


@model("seven-planks", GROUP, variants=3, sits="water")
def seven_planks(m, v):
    """
    The way from one rock to the next, along z, with its top at the origin: boards, and among them
    a door, an oar and half a table, a card table, a sledge.
    """
    _way(m, 11.0, 1.15, v)
    if v == 0:
        m.box(1.1, 0.06, 2.0).turn(3).at(0, 0, 1.6).paint("door")
        m.box(0.76, 0.03, 0.66).turn(3).at(0.02, 0.05, 1.1).paint("crateDark")
        m.box(0.76, 0.03, 0.66).turn(3).at(-0.02, 0.05, 2.1).paint("crateDark")
        m.ball(0.06).at(0.42, 0.04, 1.6).paint("brass")
    elif v == 1:
        m.box(0.14, 0.05, 2.6).turn(-7).at(-0.32, 0, -1.4).paint("woodPale")
        m.box(0.3, 0.05, 0.7).turn(-7).at(-0.14, 0, -2.9).paint("canvasRed")
        m.cylinder(0.56, 0.05, 12).at(0.02, 0, 2.6).paint("barrel")
        m.cylinder(0.42, 0.07, 12).at(0.02, 0, 2.6).paint("clothGreen")
    else:
        m.box(1.0, 0.05, 1.5).turn(-4).at(0, 0, -0.4).paint("wallBlue")
        m.box(0.5, 0.06, 0.5).turn(-4).at(0, 0.01, -0.7).paint("window")
        m.box(0.42, 0.06, 0.42).turn(8).at(0.12, 0, 3.2).paint("clothMustard")


@model("seven-spoke", GROUP, sits="water")
def seven_spoke(m, v):
    """The long way from a rock out to the raft, along z. A rope beside it, for later in the evening."""
    long = 13.6
    _way(m, long, 1.1, 1)
    for i in range(4):
        z = -long / 2 + 1.4 + i * (long - 2.8) / 3
        m.cylinder(0.05, 1.05, 5).at(0.64, -0.1, z).paint("shoreTrunk")
    for i in range(3):
        z = -long / 2 + 1.4 + (i + 0.5) * (long - 2.8) / 3
        m.box(0.05, 0.05, (long - 2.8) / 3).at(0.64, 0.74, z).paint("rope")


@model("seven-raft", GROUP, sits="water")
def seven_raft(m, v):
    """The raft in the middle: seven people's boards, on casks. Its top is at the origin."""
    half = RAFT / 2
    rows = 9
    step = RAFT / rows
    for i in range(rows):
        z = -half + (i + 0.5) * step
        cut = (0.3, 0.62, 0.45, 0.7)[i % 4] * RAFT - half
        for a, b in ((-half, cut), (cut, half)):
            m.box(b - a - 0.05, 0.12, step - 0.05).at((a + b) / 2, -0.12, z).paint(BOARDS[(i * 5 + (2 if a > -half else 0)) % len(BOARDS)])
    for x in (-half + 0.4, 0, half - 0.4):
        m.box(0.3, 0.22, RAFT).at(x, -0.34, 0).paint("trunk")
    for x in (-half + 0.6, half - 0.6):
        for z in (-half + 0.9, half - 0.9):
            m.cylinder(0.36, 1.3, 7).tilt(x=90).at(x, -0.62, z - 0.55).paint("barrel")
    # A rug that had been somebody's sail.
    m.cylinder(1.95, 0.02, 12).at(0, 0, 0).paint("canvas")
    m.cylinder(1.72, 0.03, 12).at(0, 0, 0).paint("canvasRed")
    m.cylinder(1.5, 0.04, 12).at(0, 0, 0).paint("canvas")


@model("seven-table", GROUP)
def seven_table(m, v):
    """The supper: a round table made of a hatch, laid for seven, with an eighth plate that nobody mentions."""
    m.cylinder(0.3, 0.6, 7).paint("barrel")
    m.cylinder(1.36, 0.19, 12, top=1.3).at(0, 0.54, 0).paint("canvas")
    # The plates, none like another, and cups.
    plates = ("paintWhite", "wallBlue", "clothMustard", "wallPink", "paintWhite", "poolMint", "coralYellow", "paintWhite")
    for i, colour in enumerate(plates):
        a = i / 8 * math.tau
        x, z = math.sin(a) * 1.0, math.cos(a) * 1.0
        m.cylinder(0.15, 0.03, 6).at(x, 0.73, z).paint(colour)
        if i != 7:
            m.box(0.17, 0.07, 0.09).turn(i * 40).at(x, 0.74, z).paint(("fishSilver", "coralOrange")[i % 2])
        m.box(0.08, 0.11, 0.08).at(math.sin(a + 0.3) * 1.06, 0.73, math.cos(a + 0.3) * 1.06).paint(("brass", "paintBlue", "paintRed")[i % 3])
    # The fish of the evening, bread, and a pudding with one candle.
    m.box(1.0, 0.04, 0.44).turn(24).at(0, 0.73, 0.1).paint("crateDark")
    m.ball(0.17).scale(2.5, 0.85, 0.8).turn(24).at(0, 0.75, 0.1).paint("fishBlue")
    m.box(0.16, 0.05, 0.3).turn(24).at(0.44, 0.84, -0.1).paint("fishSilver")
    m.ball(0.14).scale(1.4, 0.8, 1).at(-0.52, 0.73, -0.34).paint("crate")
    m.lathe([(0.2, 0), (0.17, 0.12), (0, 0.22)], 7).at(0.26, 0.73, -0.44).paint("trunk")
    m.box(0.04, 0.14, 0.04).at(0.26, 0.93, -0.44).paint("canvas")
    m.box(0.05, 0.08, 0.05).at(0.26, 1.07, -0.44).paint("windowLit").use("flame")
    for x, z in ((-0.3, 0.5), (0.5, 0.42)):
        m.box(0.15, 0.04, 0.15).at(x, 0.73, z).paint("brass")
        m.cylinder(0.055, 0.17, 6).at(x, 0.78, z).paint("lampPaper").use("lamp")
    m.light(0, 1.1, 0)


@model("seven-mast", GROUP)
def seven_mast(m, v):
    """The mast the lights are strung from: a boat-hook, a broom and an oar, tied into one."""
    m.cylinder(0.1, 2.2, 6).paint("shoreTrunk")
    m.cylinder(0.08, 1.9, 6).at(0.05, 1.9, 0).paint("woodPale")
    m.cylinder(0.06, 1.3, 6).at(0.0, 3.6, 0).paint("plank")
    for y in (1.95, 3.65):
        m.box(0.26, 0.22, 0.26).at(0.03, y, 0).paint("rope")
    m.box(0.3, 0.5, 0.06).at(0, 4.7, 0).paint("canvasRed")
    m.stands(0.24)


LIGHTS = ("lampPaper", "lampRose", "lampSky", "lantern")


@model("seven-lights", GROUP, variants=2, sits="air")
def seven_lights(m, v):
    """
    A string of paper lanterns, from the top of the mast out along +z to a palm: 22 m. Its origin is at the
    foot of the mast.
    """
    long, high, low = 22.0, 4.6, 3.9
    at = lambda t: (0.0, high + (low - high) * t - math.sin(t * math.pi) * 1.05, long * t)
    pieces = 11
    for i in range(pieces):
        (_, y0, z0), (_, y1, z1) = at(i / pieces), at((i + 1) / pieces)
        length = math.hypot(y1 - y0, z1 - z0)
        with m.group() as cord:
            m.box(0.045, 0.045, length + 0.03).at(0, -0.02, length / 2).paint("rope")
        cord.tilt(x=-math.degrees(math.atan2(y1 - y0, z1 - z0))).at(0, y0, z0)
    for i in range(9):
        _, y, z = at((i + 0.6) / 9.4)
        colour = LIGHTS[(i + v * 2) % len(LIGHTS)]
        m.box(0.05, 0.1, 0.05).at(0, y - 0.1, z).paint("eye")
        if (i + v) % 2:
            m.lathe([(0.08, 0), (0.18, 0.15), (0.08, 0.29)], 6).at(0, y - 0.39, z).paint(colour).use("lamp")
        else:
            m.box(0.22, 0.27, 0.22).at(0, y - 0.37, z).paint(colour).use("lamp")
            m.box(0.25, 0.04, 0.25).at(0, y - 0.11, z).paint("crateDark")


# --- What each has made of it ---------------------------------------------------


@model("seven-lean-to", GROUP, variants=2)
def seven_lean_to(m, v):
    """A roof of branches on sticks, and what one lies on under it. Version 1 has a curtain."""
    for x in (-0.8, 0.8):
        m.cylinder(0.055, 1.55, 5).tilt(x=-3).at(x, 0, 0.55).paint("shoreTrunk")
        m.cylinder(0.05, 0.75, 5).at(x, 0, -0.7).paint("shoreTrunkDark")
    with m.group() as roof:
        for i in range(6):
            x = -0.95 + i * 0.38
            m.box(0.42, 0.06, 1.85).turn((i % 3 - 1) * 5).at(x, 0.02 * (i % 2), 0).paint(("fenMoss", "hallLeaf", "shoreLeafDark")[i % 3])
            m.box(0.05, 0.07, 1.9).turn((i % 3 - 1) * 5).at(x, 0.03, 0).paint("shoreTrunk")
    roof.tilt(x=-32).at(0, 1.14, 0)
    m.box(1.4, 0.12, 0.72).at(0, 0, -0.12).paint("shoreDry")
    m.box(1.0, 0.07, 0.66).at(0.16, 0.12, -0.12).paint("clothTeal" if v == 0 else "clothPurple")
    m.box(0.3, 0.12, 0.5).at(-0.5, 0.12, -0.12).paint("canvas")
    if v:
        for i in range(5):
            m.box(0.2, 1.2 - 0.12 * (i % 2), 0.04).at(-0.72 + i * 0.26, 0.24 + 0.12 * (i % 2), 0.62).paint(("coralPink", "canvas")[i % 2])
    m.stands(1.7, 1.1)


# Each letter on a grid of three by five, a stone for each mark.
LETTERS = {
    "P": ("111", "101", "111", "100", "100"),
    "E": ("111", "100", "110", "100", "111"),
    "R": ("110", "101", "110", "101", "101"),
    "H": ("101", "101", "111", "101", "101"),
    "A": ("111", "101", "111", "101", "101"),
    "S": ("111", "100", "111", "001", "111"),
}


@model("seven-perhaps", GROUP)
def seven_perhaps(m, v):
    """What Wilfred wrote on the sand for passing ships, in white stones."""
    size = 0.155
    x = -(7 * 4 - 1) * size / 2
    for n, letter in enumerate("PERHAPS"):
        for row, line in enumerate(LETTERS[letter]):
            # Long stones where a row runs on, to be done by noon.
            runs = {"111": ((1, 3),), "110": ((0.5, 2),), "101": ((0, 1), (2, 1)), "100": ((0, 1),), "001": ((2, 1),)}[line]
            for col, long in runs:
                m.box(size * (long - 0.06), 0.07, size * 0.94).at(x + (n * 4 + col) * size, 0, (row - 2) * size * 1.15).paint("paintWhite" if (row + n) % 4 else "rockLight")
    m.stands()


@model("seven-screen", GROUP, variants=2)
def seven_screen(m, v):
    """Palm leaves stood up in the sand, side by side, to have nothing behind them."""
    for i in range(6):
        x = -1.05 + i * 0.42
        high = 1.7 + 0.35 * ((i * 5 + v) % 3) / 2
        lean = ((i * 7 + v * 3) % 5 - 2) * 4
        with m.group() as leaf:
            m.cylinder(0.04, high, 4).paint("shoreTrunk")
            for k in range(5):
                y = 0.3 + k * (high - 0.4) / 5
                wide = 0.62 * (1 - 0.13 * k)
                m.box(wide, 0.26, 0.05).at(0, y, 0.02).tilt(z=8 if k % 2 else -8).paint(("palmLeaf", "shoreLeafDark", "leavesLight")[(i + k) % 3])
        leaf.tilt(z=lean, x=-4).at(x, 0, 0.06 * (i % 2))


@model("seven-fort", GROUP)
def seven_fort(m, v):
    """A sand castle with a flag of a sock, and a hole just the size for hiding a foot."""
    m.lathe([(0.72, 0), (0.62, 0.34)], 8).paint("lagoonSand")
    for i in range(4):
        a = i / 4 * math.tau + 0.4
        x, z = math.cos(a) * 0.56, math.sin(a) * 0.56
        m.cylinder(0.19, 0.5, 7, top=0.16).at(x, 0, z).paint("sand")
        m.cone(0.19, 0.18, 7).at(x, 0.5, z).paint("lagoonSand")
    m.cylinder(0.26, 0.72, 7, top=0.2).paint("sand")
    m.cylinder(0.025, 0.6, 4).at(0, 0.7, 0).paint("woodPale")
    m.box(0.26, 0.13, 0.03).at(0.14, 1.14, 0).paint("canvasRed")
    m.box(0.1, 0.2, 0.03).at(0.24, 0.98, 0).paint("canvasRed")
    m.box(0.24, 0.2, 0.1).at(0, 0, 0.68).paint("crateDark")


@model("seven-boat", GROUP, sits="water")
def seven_boat(m, v):
    """The boat they all came in: sound, seven seats with a name on each, seven oars. Her bow is at +z."""
    # The hull, from stern to bow: how far along, half how wide, how high the rail.
    rings = ((-2.9, 0.62, 0.52), (-1.8, 0.92, 0.46), (0, 1.02, 0.44), (1.6, 0.8, 0.5), (2.6, 0.36, 0.64), (3.0, 0.04, 0.74))
    keel = -0.34
    m.loft([[(-w, y, z), (-w * 0.72, keel, z), (w * 0.72, keel, z), (w, y, z)] for z, w, y in rings]).paint("canvasBlue")
    m.loft([[(-w * 0.86, y - 0.05, z * 0.97), (-w * 0.6, y - 0.12, z * 0.97), (w * 0.6, y - 0.12, z * 0.97), (w * 0.86, y - 0.05, z * 0.97)] for z, w, y in rings[:-1]]).at(0, 0.06, 0).paint("woodPale")
    for (z0, w0, y0), (z1, w1, y1) in zip(rings, rings[1:]):
        long = math.hypot(z1 - z0, w1 - w0)
        for side in (-1, 1):
            with m.group() as rail:
                m.box(0.1, 0.09, long + 0.04).at(0, 0, long / 2).paint("canvas")
            rail.turn(math.degrees(math.atan2(side * (w1 - w0), z1 - z0))).at(side * w0, (y0 + y1) / 2 - 0.02, z0)
    for i in range(7):
        z = -2.35 + i * 0.68
        w = 0.78 if i < 5 else 0.55
        m.box(w * 1.9, 0.06, 0.26).at(0, 0.44, z).paint("plank")
        m.box(0.34, 0.02, 0.12).at(0, 0.5, z).paint("canvas")
    for i in range(7):
        m.box(0.06, 0.05, 2.5).turn(4 - i * 1.4).at(-0.34 + i * 0.11, 0.53 + 0.05 * (i % 2), -0.4 + 0.1 * (i % 3)).paint("crate")
        m.box(0.13, 0.04, 0.42).turn(4 - i * 1.4).at(-0.34 + i * 0.11 + 0.09, 0.54 + 0.05 * (i % 2), 1.0 + 0.1 * (i % 3)).paint("canvasRed")


# --- The seven ------------------------------------------------------------------


def castaway(name):
    return model("townsfolk-" + name, GROUP)


def face(name):
    return model("townsfolk-" + name + "-head", GROUP, sits="joint")


def _rags(m, colour, width=0.5, hip=HIP):
    """The hem that eleven months leave: ends of cloth round the hip, none as long as the next."""
    for i in range(5):
        m.box(0.11, 0.12 + 0.07 * ((i * 3) % 3), 0.32).at(-width / 2 + 0.05 + i * (width - 0.1) / 4, hip - 0.1 - 0.05 * ((i * 3) % 3), 0).paint(colour)


@castaway("wilfred")
def wilfred(m, v):
    """Wilfred Quayle: a good coat with one sleeve, bare feet, a bow tie, and a letter held out as if it were nothing."""
    legs(m, "clothGrey", "skinLight")
    body(m, "paintWhite")
    for x in (-0.19, 0.19):
        m.box(0.15, 0.74, 0.35).at(x, HIP - 0.18, 0).paint("clothNavy")
    m.box(0.52, 0.74, 0.07).at(0, HIP - 0.18, -0.15).paint("clothNavy")
    m.box(0.2, 0.08, 0.05).at(0, 1.16, 0.17).paint("paintRed")
    m.box(0.06, 0.06, 0.06).at(0, 1.17, 0.18).paint("inkRed")
    arm(m, -1, "clothNavy", "skinLight", forward=14, bend=50)
    hand = arm(m, 1, "paintWhite", "skinLight", forward=44, bend=44)
    with hand:
        m.box(0.3, 0.2, 0.03).at(0, -0.44, 0.04).paint("canvas")
        m.box(0.06, 0.06, 0.035).at(0, -0.37, 0.045).paint("paintRed")


@face("wilfred")
def wilfred_head(m, v):
    skull(m, "skinLight")
    eyes(m, height=0.09)
    # Hair parted with care in the middle, and a beard that he has not been asked about.
    for x in (-0.14, 0.14):
        m.box(0.25, 0.11, 0.48).at(x, 0.45, 0).tilt(z=-6 if x > 0 else 6).paint("hairBrown")
        m.box(0.06, 0.2, 0.36).at(x * 1.75, 0.3, -0.04).paint("hairBrown")
    m.box(HEAD + 0.02, 0.3, 0.08).at(0, 0.2, -0.21).paint("hairBrown")
    beard(m, "hairBrown", length=0.18)


@castaway("constance")
def constance(m, v):
    """Constance Merle: a concert gown the colour of coral, cut off at the knee, shells for a necklace, one hand out."""
    legs(m, "skinDark", "skinDark", leg=0.16)
    m.lathe([(0.42, 0.42), (0.36, 0.6), (0.25, HIP + 0.1)], 9).paint("coralRed")
    for i in range(7):
        a = i / 7 * math.tau
        m.box(0.2, 0.14 + 0.05 * (i % 2), 0.05).turn(90 - math.degrees(a)).at(math.cos(a) * 0.38, 0.32, math.sin(a) * 0.38).paint("coralRed")
    body(m, "coralRed", width=0.46, depth=0.28)
    m.box(0.48, 0.1, 0.3).at(0, HIP + 0.02, 0).paint("sunGold")
    for i in range(5):
        x = (i - 2) * 0.09
        m.ball(0.045).at(x, 1.13 - 0.05 * (2 - abs(i - 2)), 0.16).paint(("paintWhite", "coralPink")[i % 2])
    arm(m, -1, "skinDark", "skinDark", width=0.46, thick=0.13, forward=18, bend=104)
    arm(m, 1, "skinDark", "skinDark", width=0.46, thick=0.13, forward=58, bend=14, out=26)


@face("constance")
def constance_head(m, v):
    skull(m, "skinDark")
    # Eyes shut: it is the high part.
    for x in (-0.11, 0.11):
        m.box(0.12, 0.03, 0.03).at(x, 0.24, FRONT).paint("eye")
    m.box(0.12, 0.13, 0.03).at(0, 0.05, FRONT).paint("inkRed")
    hair_cap(m, "hairDark", back=0.2)
    m.ball(0.2).at(0, 0.44, -0.12).paint("hairDark")
    m.ball(0.13).at(0.02, 0.72, -0.14).paint("hairDark")
    m.box(0.2, 0.05, 0.2).at(0.2, 0.46, 0.1).turn(20).paint("coralYellow")
    m.ball(0.06).at(0.2, 0.48, 0.1).paint("coralOrange")


@castaway("jorum")
def jorum(m, v):
    """Jorum Pike, on his last cask but one: broad, a striped shirt, his foot keeping time."""
    m.cylinder(0.3, SEAT, 9, top=0.3).at(0, 0, -0.06).paint("barrel")
    for y in (0.06, 0.3):
        m.cylinder(0.32, 0.05, 9).at(0, y, -0.06).paint("iron")
    sitting(m, "clothNavy", "skinTan", leg=0.21, bare="skinTan")
    with m.group() as rest:
        body(m, "canvas", width=0.66, depth=0.4)
        for y in (0.08, 0.24, 0.4):
            m.box(0.67, 0.08, 0.41).at(0, HIP + y, 0).paint("canvasBlue")
        arm(m, -1, "canvas", "skinTan", width=0.66, thick=0.19, forward=30, bend=40)
        hand = arm(m, 1, "canvas", "skinTan", width=0.66, thick=0.19, forward=34, bend=62)
        with hand:
            m.box(0.2, 0.1, 0.16).at(0, -0.4, 0.02).paint("crate")
    rest.at(0, SEAT - HIP, 0)


@face("jorum")
def jorum_head(m, v):
    skull(m, "skinTan")
    for x in (-0.11, 0.11):
        m.box(0.1, 0.035, 0.03).at(x, 0.25, FRONT).paint("eye")
        m.box(0.13, 0.05, 0.04).at(x, 0.32, FRONT).paint("hairGrey")
    beard(m, "hairGrey", length=0.42)
    m.box(0.34, 0.2, 0.07).at(0, -0.34, FRONT - 0.01).paint("hairGrey")
    # A knotted handkerchief against the sun.
    m.box(HEAD + 0.05, 0.09, 0.47).at(0, 0.42, 0).paint("paintRed")
    for x in (-0.25, 0.25):
        m.ball(0.06).at(x, 0.44, 0.2).paint("paintRed")
        m.ball(0.06).at(x, 0.44, -0.2).paint("paintRed")


@castaway("dilys")
def dilys(m, v):
    """Dilys Ounce: small and upright, a dress of old curtain with its rings still on, a cup and a saucer."""
    m.lathe([(0.36, 0.1), (0.31, 0.45), (0.23, HIP + 0.06)], 9).paint("wallYellow")
    for i in range(6):
        a = i / 6 * math.tau
        m.box(0.12, 0.42, 0.04).turn(90 - math.degrees(a)).at(math.cos(a) * 0.31, 0.14, math.sin(a) * 0.31).paint("clothGreen")
    for x in (-0.1, 0.1):
        m.box(0.14, 0.1, 0.24).at(x, 0, 0.06).paint("skinMid")
    body(m, "wallYellow", width=0.42, depth=0.26, belt="clothGreen")
    for x in (-0.15, -0.05, 0.05, 0.15):
        m.ball(0.035).at(x, 1.2, 0.13).paint("brass")
    hand = arm(m, -1, "wallYellow", "skinMid", width=0.42, thick=0.12, forward=30, bend=70)
    with hand:
        m.cylinder(0.12, 0.03, 8).tilt(x=100).at(0, -0.34, 0.06).paint("paintWhite")
    hand = arm(m, 1, "wallYellow", "skinMid", width=0.42, thick=0.12, forward=46, bend=74)
    with hand:
        m.cylinder(0.07, 0.1, 7).tilt(x=100).at(0, -0.36, 0.1).paint("paintWhite")


@face("dilys")
def dilys_head(m, v):
    skull(m, "skinMid")
    eyes(m, height=0.1)
    hair_cap(m, "hairBlond", back=0.24)
    for x in (-0.25, 0.25):
        m.ball(0.12).at(x, 0.1, -0.02).paint("hairBlond")
    # Her hat, for company: a straw bowl with a flower that has been watered.
    m.cylinder(0.38, 0.05, 10, top=0.36).at(0, 0.46, 0).paint("shoreDry")
    m.cylinder(0.24, 0.16, 9, top=0.2).at(0, 0.5, 0).paint("shoreDry")
    m.cylinder(0.25, 0.05, 9).at(0, 0.51, 0).paint("clothGreen")
    m.ball(0.07).at(0.2, 0.54, 0.14).paint("coralPink")


@castaway("ferris")
def ferris(m, v):
    """Captain Booth: a coat with all its buttons and no trousers to speak of, very straight, a hand at the salute."""
    legs(m, "skinLight", "eye", leg=0.18)
    m.box(0.46, 0.2, 0.28).at(0, 0.5, 0).paint("canvas")
    body(m, "clothNavy", width=0.54, depth=0.32, belt="iron")
    m.box(0.56, 0.3, 0.36).at(0, HIP - 0.24, 0).paint("clothNavy")
    m.box(0.12, 0.5, 0.02).at(0, HIP + 0.08, 0.165).paint("paintWhite")
    for y in (0.12, 0.26, 0.4):
        for x in (-0.13, 0.13):
            m.box(0.05, 0.05, 0.03).at(x, HIP + y, 0.17).paint("brass")
    for x in (-0.3, 0.3):
        m.box(0.18, 0.05, 0.24).at(x, 1.24, 0).paint("sunGold")
    arm(m, -1, "clothNavy", "skinLight", width=0.54, thick=0.16)
    # The salute: up and out, the forearm back to the brow.
    with m.group() as salute:
        m.box(0.16, 0.32, 0.16).at(0, -0.32, 0).paint("clothNavy")
        with m.group() as fore:
            m.box(0.14, 0.34, 0.14).at(0, -0.34, 0).paint("clothNavy")
            m.box(0.12, 0.16, 0.05).at(0, -0.48, 0).paint("skinLight")
        fore.at(0, -0.31, 0).tilt(x=-28, z=-142)
    salute.at(0.33, 1.2, 0.02).tilt(z=78, x=-18)


@face("ferris")
def ferris_head(m, v):
    skull(m, "skinLight")
    eyes(m, height=0.08)
    m.box(0.36, 0.06, 0.05).at(0, 0.31, FRONT).paint("hairGinger")
    # Whiskers that meet nowhere, and a hat of folded newspaper with a gold band.
    for x in (-0.23, 0.23):
        m.box(0.09, 0.32, 0.26).at(x, -0.02, 0.07).paint("hairGinger")
        m.box(0.12, 0.12, 0.08).at(x * 0.8, 0.04, FRONT).paint("hairGinger")
    m.box(HEAD + 0.03, 0.2, 0.08).at(0, 0.2, -0.21).paint("hairGinger")
    m.prism(0.86, 0.36, 0.3).at(0, 0.42, 0).paint("canvas")
    m.box(0.88, 0.07, 0.34).at(0, 0.42, 0).paint("sunGold")
    for y, w in ((0.53, 0.34), (0.61, 0.2)):
        m.box(w, 0.02, 0.31).at(0.02, y, 0).paint("iron")


NIB_HIP = 0.4


@castaway("nib")
def nib(m, v):
    """Nib, a child: a barrel hoop of leaves for a costume, a bucket's lid for a shield, and both feet turned in."""
    for side in (-1, 1):
        m.box(0.13, NIB_HIP, 0.13).turn(-side * 16).at(side * 0.1, 0, 0).paint("skinTan")
        m.box(0.13, 0.05, 0.2).turn(-side * 16).at(side * 0.09, 0, 0.05).paint("skinTan")
    m.box(0.38, 0.42, 0.26).at(0, NIB_HIP, 0).paint("clothMustard")
    for i in range(8):
        a = i / 8 * math.tau
        with m.group() as leaf:
            m.box(0.17, 0.5, 0.05).at(0, 0, 0).paint(("palmLeaf", "leavesLight", "shoreLeafDark")[i % 3])
        leaf.tilt(x=-14).turn(90 - math.degrees(a)).at(math.cos(a) * 0.27, 0.22, math.sin(a) * 0.24)
    arm(m, -1, "clothMustard", "skinTan", width=0.38, thick=0.12, neck=0.82, out=20, upper=0.2, lower=0.2)
    hand = arm(m, 1, "clothMustard", "skinTan", width=0.38, thick=0.12, neck=0.82, forward=74, bend=66, upper=0.2, lower=0.2)
    with hand:
        m.cylinder(0.05, 0.05, 6).at(0, -0.26, 0.02).paint("skinTan")


@face("nib")
def nib_head(m, v):
    skull(m, "skinTan")
    eyes(m, height=0.13, width=0.1, y=0.27)
    hair_cap(m, "hairGinger", height=0.14, back=0.24)
    # Three leaves stuck in a band: perfectly hidden.
    m.box(HEAD + 0.06, 0.07, 0.48).at(0, 0.38, 0).paint("rope")
    for x, lean in ((-0.15, 18), (0.0, -4), (0.15, -22)):
        m.box(0.15, 0.4, 0.05).tilt(z=lean).at(x, 0.4, 0.02).paint(("palmLeaf", "leavesLight")[x == 0.0])
    for x in (-0.14, 0.14):
        m.box(0.1, 0.04, 0.03).at(x, 0.13, FRONT).paint("shoreTrunkDark")
    m.box(0.16, 0.04, 0.03).at(0, 0.08, FRONT).paint("inkRed")


@castaway("ignace")
def ignace(m, v):
    """Professor Holm: long and stooped, a waistcoat over a bathing suit, a slate with NO on it."""
    legs(m, "skinMid", "bootLeather", leg=0.16)
    m.box(0.42, 0.26, 0.26).at(0, 0.42, 0).paint("canvasRed")
    body(m, "canvasRed", width=0.46, depth=0.28)
    for y in (0.05, 0.25, 0.45):
        m.box(0.47, 0.08, 0.29).at(0, HIP + y, 0).paint("canvas")
    for x in (-0.18, 0.18):
        m.box(0.13, 0.54, 0.32).at(x, HIP + 0.04, 0).paint("clothGrey")
    m.box(0.48, 0.54, 0.05).at(0, HIP + 0.04, -0.15).paint("clothGrey")
    m.box(0.22, 0.03, 0.03).at(0.1, HIP + 0.2, 0.17).paint("brass")
    hand = arm(m, -1, "canvasRed", "skinMid", width=0.46, thick=0.12, forward=36, bend=66)
    with hand:
        with m.group() as slate:
            m.box(0.36, 0.28, 0.03).paint("crateDark")
            m.box(0.31, 0.23, 0.035).at(0, 0.025, 0.002).paint("iron")
            # NO.
            for x, y in ((-0.11, 0.06), (-0.11, 0.1), (-0.11, 0.14), (-0.075, 0.12), (-0.04, 0.08), (-0.01, 0.06), (-0.01, 0.1), (-0.01, 0.14)):
                m.box(0.03, 0.045, 0.02).at(x, y, 0.022).paint("paintWhite")
            for x, y, w, h in ((0.04, 0.06, 0.03, 0.12), (0.12, 0.06, 0.03, 0.12), (0.08, 0.06, 0.08, 0.03), (0.08, 0.155, 0.08, 0.03)):
                m.box(w, h, 0.02).at(x, y, 0.022).paint("paintWhite")
        slate.tilt(x=96).at(0.06, -0.34, 0.1)
    hand = arm(m, 1, "canvasRed", "skinMid", width=0.46, thick=0.12, forward=26, bend=88)
    with hand:
        m.box(0.03, 0.03, 0.16).at(0, -0.36, 0.06).paint("paintWhite")


@face("ignace")
def ignace_head(m, v):
    skull(m, "skinMid")
    eyes(m, height=0.07)
    # Spectacles with one glass, wild hair at the sides and none on the top.
    for x in (-0.11, 0.11):
        m.box(0.17, 0.025, 0.03).at(x, 0.31, FRONT + 0.02).paint("brass")
        m.box(0.17, 0.025, 0.03).at(x, 0.18, FRONT + 0.02).paint("brass")
    m.box(0.14, 0.11, 0.015).at(0.11, 0.2, FRONT + 0.025).paint("wallBlue")
    for x in (-0.27, 0.27):
        m.ball(0.12).at(x, 0.2, -0.05).paint("hairGrey")
        m.ball(0.1).at(x * 1.1, 0.33, -0.12).paint("hairGrey")
        m.ball(0.08).at(x * 1.15, 0.12, 0.06).paint("hairGrey")
    m.box(0.44, 0.2, 0.08).at(0, 0.12, -0.21).paint("hairGrey")
    m.box(0.1, 0.12, 0.05).at(0, -0.02, FRONT).paint("hairGrey")
    m.box(0.05, 0.05, 0.2).at(0.24, 0.32, 0.12).paint("coralYellow")


@bobber("sealed-letter")
def sealed_letter(m, v):
    """A folded letter on a cork, its wax unbroken."""
    m.cylinder(0.12, 0.16, 7, top=0.1).at(0, -0.16, 0).paint("crate")
    with m.group() as letter:
        m.box(0.38, 0.26, 0.05).paint("canvas")
        with m.group() as flap:
            m.prism(0.36, 0.15, 0.056).paint("paintWhite")
        flap.tilt(z=180).at(0, 0.26, 0)
        m.cylinder(0.055, 0.07, 7).tilt(x=90).at(0, 0.13, -0.035).paint("paintRed")
    letter.tilt(z=-7, x=-6).at(0, 0.0, 0)
