"""
The isle of the Long Way Down (task 5.17): a wood with a spring in it, where a river
begins, and a gap in the rock where the same river comes out. The outlines are in
packages/content/src/places/longWayDown.json, and what stands where in longWayDown.ts
beside it. The river between the two is in place_long_way_insides.py. The raft and the one
who keeps it are at the end.
"""

import json
import math
import os

from insides import slab, within
from kit import grow, model
from townsfolk import FRONT, HEAD, HIP, arm, body, eyes, hair_cap, head_of, legs, skull, townsperson

_MAP = os.path.join(
    os.path.dirname(os.path.abspath(__file__)),
    "..", "..", "packages", "content", "src", "places", "longWayDown.json",
)
with open(_MAP, encoding="utf-8") as _file:
    SHAPE = json.load(_file)

GROUP = "islet-long-way-down"
LAWN = 0.95


def here(name, variants=1, sits="ground"):
    return model(name, GROUP, variants=variants, sits=sits)


@here("isle-long-way-down", sits="water")
def isle(m, v):
    """Woodland, with the spring let into it, and the bed of the river's last few metres pale before the gap."""
    land = [tuple(c) for c in SHAPE["land"]]
    spring = [tuple(c) for c in SHAPE["spring"]]
    m.land(m.uneven(grow(land, 6), 6, 0.9), -1.9, -6, 5).paint("seabedDeep")
    m.land(m.uneven(grow(land, 2.6), 5, 0.5), -0.5, -1.9, 1.2).paint("seabed")
    m.land(grow(land, 0.9), 0.35, -0.6, 0.5).paint("sand")
    slab(m, grow(land, 0.05), LAWN, 0.75, [spring]).paint("grassDark")
    # The basin of the spring: a rim of stones and a clear floor.
    count = len(spring)
    wide = grow(spring, 0.5)
    for i in range(count):
        j = (i + 1) % count
        m.loft([
            [(spring[k][0], 0.0, spring[k][1]), (spring[k][0], LAWN + 0.05, spring[k][1]), (wide[k][0], LAWN + 0.05, wide[k][1]), (wide[k][0], 0.0, wide[k][1])]
            for k in (i, j)
        ]).paint("rockDark")
    m.land(grow(spring, 0.1), 0.06, -0.1).paint("poolTurquoise")
    for i in range(60):
        x, z = m.between(-27, 17), m.between(-23, 15)
        r = m.between(0.8, 2.2)
        if within(grow(spring, 2.6), x, z) or not all(within(land, x + dx * r, z + dz * r) for dx in (-1, 1) for dz in (-1, 1)):
            continue
        spots = [(x + r * math.sin(k / 7 * math.tau), z + r * math.cos(k / 7 * math.tau)) for k in range(7)]
        m.land(spots, LAWN + 0.02 + 0.01 * (i % 3), LAWN - 0.05).paint(("grass", "leaves", "fenMossSun")[i % 3])
    # A trodden way from the landing to the spring, and over to where the river comes out.
    for x, z in ((-4, 13.4), (-4.2, 10.8), (-3.8, 8), (-3.2, 5.2), (-3, 2.4), (-3.4, -0.4), (-3.8, -3.2), (-4, -5.8), (0, 3.4), (3.2, 2.6), (6.4, 1.8), (9.6, 2.4), (12.6, 3.6)):
        spots = [(x + 1.5 * math.sin(k / 7 * math.tau), z + 1.4 * math.cos(k / 7 * math.tau)) for k in range(7)]
        m.land(m.uneven(spots, 3, 0.2), LAWN + 0.06, LAWN - 0.05).paint("bootLeatherLight")
    n = len(land)
    for i in range(0, n):
        (ax, az), (bx, bz) = land[i], land[(i + 1) % n]
        for t in (0.25, 0.7):
            x, z = ax + (bx - ax) * t, az + (bz - az) * t
            if abs(x + 4) < 3 and z > 10:
                continue
            m.rock(0.5 + 0.35 * ((i * 3) % 4) / 3).at(x, 0.5, z).paint(("rock", "rockLight", "rockDark")[(i + int(t * 10)) % 3])


@here("lw-thicket")
def thicket(m, v):
    """Two willows that lean together over the start of the river. What goes in under them is gone from sight."""
    for side in (-1, 1):
        m.lathe([(0.55, 0), (0.4, 0.5), (0.34, 2.4), (0.44, 3.1)], 7).tilt(z=-side * 7).at(side * 3.0, 0, 0).paint("bootLeatherDark")
        m.ball(1.7).scale(1.2, 0.75, 1).at(side * 2.1, 3.9, 0).paint("leaves")
    m.ball(1.5).scale(1.4, 0.7, 1.1).at(0, 4.4, -0.2).paint("leavesLight")
    for i in range(17):
        x = -3.8 + i * 0.475
        long = 2.6 + 0.9 * ((i * 5) % 7) / 6 - 0.8 * (abs(x) < 1.6)
        m.box(0.3, long, 0.09).at(x, 3.9 - long, 0.9 - 0.5 * (i % 2)).paint(("springTurf", "leavesLight", "leaves")[i % 3])
    m.box(5.0, 2.6, 0.2).at(0, 0, -1.0).paint("pineDark")
    m.stands(1.0, 1.0, -3.0, 0)
    m.stands(1.0, 1.0, 3.0, 0)


@here("lw-gap", sits="water")
def gap(m, v):
    """The rock that the river comes out of: dark within, ferns over it, and a drop hanging at the top."""
    m.box(5.4, 3.4, 0.3).at(0, -0.6, -2.0).paint("voidBlack")
    for side in (-1, 1):
        for i, (r, y, z) in enumerate(((1.5, 0.4, -0.6), (1.2, 2.0, -0.9), (0.9, 0.3, 0.9))):
            m.rock(r, 0.2).scale(0.9, 1.1, 1.1).at(side * (3.4 + 0.2 * i), y, z).paint(("rock", "rockDark", "rockLight")[i])
    m.rock(1.6, 0.18).scale(2.3, 0.75, 1.1).at(0, 3.5, -0.9).paint("rock")
    m.rock(1.0, 0.18).scale(2.4, 0.6, 1.0).at(0.4, 4.4, -1.0).paint("fenMoss")
    for i in range(7):
        x = -2.1 + i * 0.7
        m.box(0.34, 0.9 + 0.35 * (i % 3), 0.08).tilt(z=(i - 3) * 5).at(x, 1.9 - 0.35 * (i % 3), 0.55).paint(("dawnFrond", "leavesLight", "dawnFrondDark")[i % 3])
    m.stands(2.6, 3.0, -3.6, 0)
    m.stands(2.6, 3.0, 3.6, 0)


@here("lw-landing")
def landing(m, v):
    """Boards down to the water where the river has ended, and a post that says so."""
    for i in range(6):
        m.box(2.6, 0.08, 0.5).at(0, 0.0, -1.5 + i * 0.56).paint(("plank", "woodPale", "plankDark")[i % 3])
    m.box(0.13, 1.7, 0.13).at(-1.5, 0, -1.2).paint("post")
    m.box(1.1, 0.5, 0.1).at(-1.5, 1.2, -1.1).paint("paintWhite")
    for i, w in enumerate((0.8, 0.5)):
        m.box(w, 0.06, 0.03).at(-1.5, 1.5 - i * 0.16, -1.03).paint("eye")
    m.stands(0, 0)


@here("lw-hut")
def hut(m, v):
    """The raftkeeper's hut: logs that were too short for a raft, turf on top, and pots on every ledge."""
    for i in range(6):
        m.box(3.4, 0.34, 2.6).at(0, i * 0.34, 0).paint(("bootLeather", "plankDark")[i % 2])
    for x in (-1.6, 1.6):
        for i in range(6):
            m.cylinder(0.17, 3.0, 6).tilt(x=90).at(x, 0.17 + i * 0.34, -1.5).paint("woodPale")
    m.prism(3.2, 1.3, 4.0).turn(90).at(0, 2.04, 0).paint("grass")
    m.prism(3.4, 1.2, 3.6).turn(90).at(0, 1.98, 0).paint("bootLeatherDark")
    m.box(0.95, 1.6, 0.1).at(-0.5, 0, 1.33).paint("roofBlue")
    m.box(0.09, 0.09, 0.06).at(-0.18, 0.8, 1.4).paint("brass")
    m.box(0.8, 0.6, 0.08).at(0.85, 0.9, 1.33).paint("windowLit").use("glow")
    m.box(0.95, 0.1, 0.3).at(0.85, 0.8, 1.42).paint("plank")
    for i, colour in enumerate(("coralRed", "coralYellow", "blossom")):
        m.cylinder(0.1, 0.16, 6, top=0.13).at(0.55 + i * 0.3, 0.9, 1.46).paint("roof")
        m.ball(0.12).at(0.55 + i * 0.3, 1.16, 1.46).paint(colour)
    m.box(0.4, 0.9, 0.4).at(1.0, 2.7, -0.5).paint("rock")
    m.light(0.85, 1.2, 1.5)
    m.stands(3.5, 2.8)


@here("lw-rafts")
def rafts(m, v):
    """Two rafts that wait, one on the other, and a mallet. By evening they are gone, and by morning they are here."""
    for tier in range(2):
        for i in range(6):
            m.cylinder(0.2, 3.4 - 0.2 * tier, 6).tilt(x=90).at(-1.1 + i * 0.44, 0.22 + tier * 0.48, -1.6).paint(("bootLeather", "bootLeatherLight", "plank")[(i + tier) % 3])
        for z in (-1.1, 1.0):
            m.box(2.8, 0.08, 0.14).at(0, 0.4 + tier * 0.48, z).paint("rope")
    m.box(0.12, 1.0, 0.12).tilt(z=24).at(1.8, 0, 0.8).paint("woodPale")
    m.box(0.5, 0.3, 0.3).tilt(z=24).at(1.4, 0.95, 0.8).paint("plankDark")
    m.stands(2.8, 3.4)


@model("line-log-raft", "islet-lines", sits="water")
def raft(m, v):
    """A raft of the Long Way Down: seven logs, two ropes, a rail to hold and a pot plant. Its deck is 0.36 m over the water."""
    for i in range(7):
        x = -1.38 + i * 0.46
        long = 3.9 + 0.3 * ((i * 3) % 4) / 3
        m.cylinder(0.24, long, 7).tilt(x=90).at(x, 0.12, -long / 2).paint(("bootLeather", "bootLeatherLight", "plank", "woodPale")[(i * 3) % 4])
        m.cylinder(0.16, 0.05, 7).tilt(x=90).at(x, 0.12, long / 2).paint("ivoryLight")
    for z in (-1.4, 1.35):
        m.box(3.3, 0.1, 0.18).at(0, 0.3, z).paint("rope")
    # The rail at the stern, with the pole through it, and the plant that goes along for company.
    for x in (-1.3, 1.3):
        m.box(0.1, 0.8, 0.1).at(x, 0.3, -1.78).paint("post")
    m.box(2.8, 0.1, 0.1).at(0, 1.05, -1.78).paint("plankDark")
    m.box(0.09, 3.0, 0.09).tilt(x=-52).at(0.6, 0.0, -2.5).paint("woodPale")
    m.cylinder(0.17, 0.26, 7, top=0.23).at(-1.2, 0.36, 1.55).paint("roof")
    for i in range(6):
        m.box(0.1, 0.5, 0.03).tilt(z=(i - 2.5) * 16).turn(i * 60).at(-1.2, 0.58, 1.55).paint(("palmLeaf", "leavesLight")[i % 2])
    m.box(0.1, 0.1, 0.1).at(-1.2, 1.08, 1.55).paint("coralPink")


@townsperson("winnow-reed")
def winnow(m, v):
    """Winnow Reed: trousers rolled to the knee, a jersey the green of the river, and a coil of rope over the shoulder."""
    legs(m, "clothNavy", "skinMid")
    for x in (-0.12, 0.12):
        m.box(0.2, 0.1, 0.22).at(x, 0.3, 0).paint("canvasBlue")
    body(m, "clothGreen", width=0.48, depth=0.3, belt="rope")
    m.box(0.52, 0.09, 0.34).at(0, 0.98, 0).paint("springPale")
    m.lathe([(0.32, 0), (0.4, 0.05), (0.32, 0.1)], 10).tilt(z=62).at(-0.16, 0.8, 0.02).paint("rope")
    arm(m, -1, "clothGreen", "skinMid", forward=16, bend=34)
    hand = arm(m, 1, "clothGreen", "skinMid", forward=30, bend=50)
    with hand:
        m.box(0.07, 1.7, 0.07).at(0, -1.2, 0.06).paint("woodPale")


@head_of("winnow-reed")
def winnow_head(m, v):
    skull(m, "skinMid")
    eyes(m)
    hair_cap(m, "hairGrey", height=0.14, back=0.36)
    # A plait down each side, and a straw hat with one buttercup in it.
    for x in (-0.26, 0.26):
        m.box(0.09, 0.34, 0.09).at(x, -0.12, 0.02).paint("hairGrey")
        m.box(0.11, 0.05, 0.11).at(x, -0.1, 0.02).paint("canvasRed")
    m.lathe([(0.46, 0), (0.44, 0.05), (0.24, 0.07), (0.2, 0.24)], 10).at(0, HEAD - 0.04, 0).paint("wheat")
    m.lathe([(0.25, 0), (0.24, 0.06)], 10).at(0, HEAD + 0.02, 0).paint("clothGreen")
    m.ball(0.07).at(0.2, HEAD + 0.1, 0.16).paint("coralYellow")
    m.box(0.16, 0.035, 0.02).at(0, 0.08, FRONT).paint("coralRed")
