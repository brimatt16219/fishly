"""
The people of Nodaway (task 5.144), made as those in townsfolk.py are. All of them are dressed for bed,
and none of them has gone.
"""

import math

from place_duskquill_folk import gown, spectacles
from place_glasswrack import tube
from townsfolk import FRONT, HIP, arm, body, eyes, hair_cap, head_of, legs, skull, townsperson


def slippers(m, colour, ears=False):
    for s in (-1, 1):
        m.box(0.2, 0.12, 0.32).at(s * 0.125, 0, 0.05).paint(colour)
        m.ball(0.06).at(s * 0.125, 0.11, 0.17).paint("dreamCloud")
        if ears:
            for k in (-1, 1):
                m.box(0.035, 0.1, 0.03).at(s * 0.125 + k * 0.05, 0.11, 0.1).paint("dreamCloud")


@townsperson("barnaby-nodd")
def barnaby(m, v):
    """Barnaby Nodd, the watchman: a striped nightshirt under a blue dressing gown, a bell without a clapper, and a lamp turned low."""
    legs(m, "dreamCloud", "dreamRoseDeep", leg=0.16)
    slippers(m, "dreamRoseDeep")
    gown(m, "clothNavy", "dreamSeam", wide=0.37, low=0.16)
    for i in range(4):
        m.box(0.2, 0.05, 0.03).at(0, 0.3 + i * 0.14, 0.33 - i * 0.035).paint(("dreamCloud", "dreamWater")[i % 2])
    hand = arm(m, -1, "clothNavy", "skinMid", width=0.5, forward=34, out=10, bend=56)
    with hand:
        m.lathe([(0.03, 0), (0.1, 0.03), (0.14, 0.18), (0.16, 0.2)], 9).tilt(x=180).at(0, -0.34, 0.02).paint("dreamSeam")
        m.box(0.05, 0.12, 0.05).at(0, -0.38, 0.02).paint("bootLeather")
    hand = arm(m, 1, "clothNavy", "skinMid", width=0.5, forward=24, out=14, bend=60)
    with hand, m.group() as lamp:
        m.box(0.15, 0.03, 0.15).paint("dreamRockDark")
        m.lathe([(0.06, 0.03), (0.09, 0.1), (0.05, 0.2)], 7).paint("dreamSeamHot").use("lamp")
        m.box(0.13, 0.03, 0.13).at(0, 0.2, 0).paint("dreamRockDark")
    lamp.at(0, -0.62, 0.05).tilt(x=84)


@head_of("barnaby-nodd")
def barnaby_head(m, v):
    skull(m, "skinMid")
    eyes(m, height=0.06)
    for s in (-1, 1):
        m.box(0.13, 0.035, 0.03).at(s * 0.11, 0.33, FRONT + 0.01).paint("hairGrey")
        m.box(0.18, 0.07, 0.06).tilt(z=s * 10).at(s * 0.09, 0.1, FRONT + 0.02).paint("hairGrey")
        m.box(0.06, 0.2, 0.3).at(s * 0.25, 0.16, -0.04).paint("hairGrey")
    m.lathe([(0.29, 0.38), (0.3, 0.45), (0.25, 0.56), (0.16, 0.68)], 10).paint("dreamWater")
    m.lathe([(0.3, 0.36), (0.33, 0.4), (0.3, 0.45)], 10).paint("dreamCloud")
    m.loft([[(x * 0.15, 0.64, z * 0.15) for x, z in ((1, 1), (-1, 1), (-1, -1), (1, -1))], [(0.3 + x * 0.03, 0.5, -0.05 + z * 0.03) for x, z in ((1, 1), (-1, 1), (-1, -1), (1, -1))]]).paint("dreamWater")
    m.ball(0.075).at(0.34, 0.43, -0.05).paint("dreamCloud")


@townsperson("ottoline-quilt")
def ottoline(m, v):
    """Ottoline Quilt: a skirt of many patches, a cushion of pins on the wrist, a needle as long as an arm, and thread in two colours."""
    legs(m, "dreamLilacDeep", "bootLeather", leg=0.16)
    sides, wide, low = 10, (0.45, 0.36, 0.25), (0.12, 0.4, HIP + 0.04)
    tones = ("dreamRose", "dreamWater", "dreamSeam", "dreamTurf", "dreamLilac", "dreamCloud")
    for k in range(2):
        for i in range(sides):
            a, b = i / sides * math.tau, (i + 1) / sides * math.tau
            m.loft([
                [(wide[k] * math.sin(t), low[k], wide[k] * math.cos(t)) for t in (a, b)] + [(wide[k] * 0.8 * math.sin(t), low[k], wide[k] * 0.8 * math.cos(t)) for t in (b, a)],
                [(wide[k + 1] * math.sin(t), low[k + 1], wide[k + 1] * math.cos(t)) for t in (a, b)] + [(wide[k + 1] * 0.8 * math.sin(t), low[k + 1], wide[k + 1] * 0.8 * math.cos(t)) for t in (b, a)],
            ]).paint(tones[(i * 5 + k * 3) % 6])
    body(m, "dreamLilacDeep", width=0.42, depth=0.28, height=0.54, belt="dreamSeam")
    m.box(0.3, 0.3, 0.05).at(0, HIP + 0.1, 0.16).paint("dreamCloud")
    hand = arm(m, -1, "dreamLilacDeep", "skinTan", width=0.48, forward=36, out=12, bend=70)
    with hand:
        m.ball(0.1).at(0, -0.34, 0.06).paint("coralRed")
        for i in range(4):
            m.ball(0.02).at(0.05 * (i - 1.5), -0.33, 0.16).paint("dreamSeamHot")
    hand = arm(m, 1, "dreamLilacDeep", "skinTan", width=0.48, forward=64, out=14, bend=40)
    with hand:
        m.cylinder(0.018, 0.8, 5).tilt(x=70).at(0, -0.42, -0.18).paint("sparkWhite")
        m.box(0.02, 0.5, 0.02).at(0, -0.84, 0.0).paint("dreamRoseDeep")


@head_of("ottoline-quilt")
def ottoline_head(m, v):
    skull(m, "skinTan")
    eyes(m)
    spectacles(m, "dreamSeam")
    hair_cap(m, "hairGinger", back=0.34)
    for s in (-1, 1):
        for k in range(3):
            m.ball(0.1 - 0.014 * k).at(s * 0.3, 0.34 - k * 0.13, -0.05).paint("hairGinger")
        m.box(0.1, 0.05, 0.1).at(s * 0.3, -0.02, -0.05).paint("dreamWater")
    m.lathe([(0.1, 0.5), (0.1, 0.62), (0.06, 0.62)], 8).paint("dreamRose")
    for y in (0.5, 0.62):
        m.cylinder(0.13, 0.03, 8).at(0, y, 0).paint("dreamPathPale")


@townsperson("ambrose-tally")
def ambrose(m, v):
    """Ambrose Tally: woollen from top to toe, a crook to lean on while he drops off, and a slate that gets to forty."""
    legs(m, "dreamPath", "dreamRoseDeep", leg=0.18)
    slippers(m, "dreamCloudShade", ears=True)
    m.lathe([(0.34, 0.34), (0.37, 0.5), (0.32, HIP + 0.24), (0.22, HIP + 0.54)], 10).paint("dreamTurfDeep")
    for k in range(3):
        y = 0.44 + k * 0.22
        for i in range(6):
            a = i / 6 * math.tau + k * 0.5
            r = 0.35 - 0.04 * k
            m.ball(0.055, 0).at(r * math.sin(a), y, r * math.cos(a)).paint("dreamTurfPale")
    hand = arm(m, -1, "dreamTurfDeep", "skinLight", width=0.56, forward=40, out=10, bend=62)
    with hand:
        m.box(0.34, 0.03, 0.26).at(0, -0.38, 0.05).paint("dreamNight")
        for i in range(8):
            m.box(0.012, 0.01, 0.15).at(-0.13 + i * 0.036, -0.385, 0.05).paint("dreamCloud")
    arm(m, 1, "dreamTurfDeep", "skinLight", width=0.56, forward=36, out=16, bend=46)
    m.cylinder(0.028, 1.42, 6).at(0.42, 0, 0.42).paint("dreamPathPale")
    hook = [(0.42, 1.4, 0.42), (0.44, 1.56, 0.42), (0.55, 1.62, 0.42), (0.64, 1.52, 0.42)]
    for a, b in zip(hook, hook[1:]):
        tube(m, a, b, 0.03, 0.028, "dreamPathPale", 5)


@head_of("ambrose-tally")
def ambrose_head(m, v):
    skull(m, "skinLight")
    # Hardly open.
    for x in (-0.11, 0.11):
        m.box(0.1, 0.03, 0.03).at(x, 0.23, FRONT).paint("eye")
    m.box(0.12, 0.05, 0.03).at(0, 0.08, FRONT).paint("blush")
    for i in range(12):
        a = i / 12 * math.tau
        m.ball(0.1).at(0.22 * math.sin(a), 0.44 + 0.03 * (i % 2), 0.2 * math.cos(a) - 0.02).paint(("dreamCloud", "dreamCloudShade")[i % 2])
    m.ball(0.2).at(0, 0.5, -0.02).paint("dreamCloud")
    m.box(0.3, 0.14, 0.07).at(0, 0.0, FRONT - 0.01).paint("hairGrey")


@townsperson("fenella-updraft")
def fenella(m, v):
    """Fenella Updraft: short and quick, goggles, a scarf that has not come down yet, and springs on her boots that she does not need."""
    legs(m, "dreamWater", "bootLeather", leg=0.18)
    for s in (-1, 1):
        for k in range(2):
            m.lathe([(0.1, 0), (0.115, 0.02), (0.1, 0.04)], 8).at(s * 0.125, 0.02 + k * 0.06, 0.02).paint("dreamSeam")
    body(m, "dreamRoseDeep", width=0.46, belt="bootLeather")
    m.box(0.38, 0.1, 0.05).at(0, HIP + 0.3, 0.16).paint("dreamCloud")
    m.lathe([(0.19, HIP + 0.52), (0.22, HIP + 0.58), (0.17, HIP + 0.66)], 9).paint("dreamSeam")
    last = (0.12, HIP + 0.58, -0.16)
    for k in range(4):
        now = (0.2 + k * 0.1, HIP + 0.7 + k * 0.13, -0.28 - k * 0.05)
        m.loft([[(p[0], p[1] - 0.07, p[2]), (p[0] + 0.02, p[1] + 0.07, p[2]), (p[0] + 0.02, p[1] + 0.07, p[2] - 0.03), (p[0], p[1] - 0.07, p[2] - 0.03)] for p in (last, now)]).paint(("dreamSeam", "dreamCloud")[k % 2])
        last = now
    arm(m, -1, "dreamRoseDeep", "skinDark", width=0.5, forward=-10, out=52, bend=20)
    arm(m, 1, "dreamRoseDeep", "skinDark", width=0.5, forward=14, out=48, bend=30)


@head_of("fenella-updraft")
def fenella_head(m, v):
    skull(m, "skinDark")
    eyes(m, height=0.12)
    hair_cap(m, "hairDark", back=0.2)
    # It stands up by itself.
    for i in range(7):
        a = (i - 3) * 0.34
        m.box(0.09, 0.3, 0.1).tilt(z=-math.degrees(a) * 0.7).at(0.2 * math.sin(a), 0.5, -0.04).paint("hairDark")
    for s in (-1, 1):
        m.cylinder(0.085, 0.06, 9).tilt(x=90).at(s * 0.11, 0.44, FRONT - 0.02).paint("dreamSeam")
        m.cylinder(0.06, 0.07, 9).tilt(x=90).at(s * 0.11, 0.44, FRONT - 0.015).paint("dreamWaterPale")
    m.box(0.5, 0.06, 0.44).at(0, 0.41, -0.01).paint("bootLeather")
