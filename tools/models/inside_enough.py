"""
Enough (task 5.123.2), the island where all is gold: the ground, the haze round it, the house, the
scales, the cow, and the one square of earth under glass. With them its crabs, Lionel Plenty, and
the bank of haze in the open sea that one goes in by.

The outlines are game data in packages/content/src/insides/enoughInside.json; what stands where is
in enoughInside.ts beside it. Everything here is gold but what is meant to be seen at once: the
earth, a brown patch on the cow, and the owner's darned elbow.
"""

import json
import math
import os

from insides import DATA, Room
from kit import grow, model
from townsfolk import FRONT, arm, beard, body, eyes, hair_cap, head_of, legs, skull, townsperson

with open(os.path.join(DATA, "enoughInside.json"), encoding="utf-8") as _file:
    ROOM = json.load(_file)["rooms"]["enough"]

ENOUGH = "inside-enough"
GOLD, LIGHT, PALE, DARK = "crownGold", "sunGold", "choirGoldPale", "crownGoldDark"


@model("inside-enough", ENOUGH, sits="water")
def enough_ground(m, v):
    """Turf like a gold plate, a rim of darker gold, and a jetty of gold planks that nobody has ever needed to mend."""
    isle = ROOM["raised"]["isle"]
    edge, y = [tuple(p) for p in isle["outline"]], isle["y"]
    m.land(grow(edge, 2.8), -1.3, -1.6, 1).paint(DARK)
    m.land(m.uneven(grow(edge, 1.0), 4, 0.3), -0.1, -1.6, 0.8).paint(DARK)
    m.land(grow(edge, 0.5), y - 0.34, -1).paint(GOLD)
    m.land(grow(edge, 0.42), y, y - 0.36).paint(LIGHT)
    # Swathes, as he mows them.
    for i in range(9):
        z = -16 + i * 3
        half = max(2.0, math.sqrt(max(1.0, 17.0**2 - (z + 4) ** 2)) - 3.2)
        m.box(half * 2, 0.03, 1.35).at(0, y, z).paint("oddGold" if i % 2 else "bellGold")
    # A path of coins as large as plates, from the jetty to the door and round to the back.
    for x, z in ((0, 8.4), (0.3, 6.8), (0, 5.2), (-0.5, 3.6), (-1.2, 2), (-2.2, 0.4), (-3.4, -1.4), (-4.6, -3.2), (-5.2, -5), (2.8, 4.6), (0.6, -6.6), (1.2, -8.6), (2.2, -10.4), (5.2, -11.6)):
        m.cylinder(0.52, 0.07, 9).at(x, y, z).paint(DARK)
        m.cylinder(0.4, 0.1, 9).at(x, y, z).paint(PALE)
    top = ROOM["raised"]["jetty"]["y"]
    for i in range(12):
        m.box(2.7, 0.14, 0.66).at(0, top - 0.14, 9.9 + i * 0.72).paint((GOLD, "bellGold")[i % 2])
    for x in (-1.35, 1.35):
        for z in (11.4, 14.4, 17.6):
            m.cylinder(0.15, 2.7, 6).at(x, -1.6, z).paint(DARK)
            m.ball(0.17).at(x, 1.02, z).paint(PALE)


def _bank(m, long, edge):
    """Haze: rolls of it, one before another, in three flat golds."""
    n = max(3, round(long / 3.4))
    for i in range(n):
        x = -long / 2 + (i + 0.5) * long / n
        r = 1.9 + 0.4 * ((i * 7 + int(edge.x)) % 3)
        m.lathe([(r * 0.85, -0.6), (r, 0.3), (r * 0.9, 1.3), (r * 0.5, 2.1), (0, 2.4)], 7).at(x, 0, -0.5 - 0.5 * (i % 2)).paint(("lampPaper", "oddGold")[(i + int(edge.z)) % 2])
    m.box(long * 1.06, 4.0, 0.4).at(0, -0.6, -2.6).paint(PALE)


Room("enoughInside.json", "enough", ENOUGH).walls(lambda m, long, high, edge: _bank(m, long, edge))


@model("enough-house", ENOUGH)
def enough_house(m, v):
    """A cottage in solid gold, with a gold rose up one side, and one curtain at the window that is only cloth."""
    m.box(5.0, 0.32, 4.2).paint(DARK)
    m.box(4.7, 2.7, 3.9).at(0, 0.32, 0).paint(LIGHT)
    for x in (-2.3, 2.3):
        m.box(0.26, 2.7, 4.04).at(x, 0.32, 0).paint(GOLD)
    m.prism(5.7, 2.1, 4.7).at(0, 3.0, 0).paint(DARK)
    m.prism(4.7, 1.8, 0.12).at(0, 3.02, 1.94).paint(LIGHT)
    for i in range(4):
        m.box(0.14, 0.1, 4.76).tilt(z=36 if i < 2 else -36).at((-2.0, -1.0, 1.0, 2.0)[i], (3.62, 4.36, 4.36, 3.62)[i], 0).paint(GOLD)
    # The door, with a knocker on it as large as a plate.
    m.box(1.24, 2.1, 0.14).at(-1.0, 0.32, 1.95).paint(DARK)
    m.box(1.0, 1.94, 0.16).at(-1.0, 0.32, 1.97).paint("bellGold")
    m.cylinder(0.19, 0.06, 8).tilt(x=90).at(-1.0, 1.5, 2.06).paint(PALE)
    m.box(1.5, 0.16, 0.8).at(-1.0, 0.0, 2.4).paint(GOLD)
    # The window, and a blue check curtain that he brought with him.
    m.box(1.3, 1.16, 0.1).at(1.1, 1.14, 1.95).paint(DARK)
    m.box(1.06, 0.92, 0.12).at(1.1, 1.26, 1.96).paint("windowLit").use("window")
    for x in (0.72, 1.48):
        m.box(0.3, 0.92, 0.05).at(x, 1.26, 2.03).paint("canvasBlue")
    m.box(1.4, 0.12, 0.3).at(1.1, 1.06, 2.06).paint(PALE)
    m.box(0.8, 1.5, 0.8).at(1.5, 3.7, -0.8).paint(GOLD)
    m.box(1.0, 0.2, 1.0).at(1.5, 5.16, -0.8).paint(PALE)
    for i in range(7):
        m.ball(0.2).at(2.44, 0.7 + i * 0.36, 0.9 + 0.3 * math.sin(i * 1.7)).paint((PALE, "bellGold")[i % 2])
    m.stands(5.0, 4.2)


@model("enough-scales", ENOUGH)
def enough_scales(m, v):
    """Scales as tall as a man: a heap of gold coins up in the air on one side, and an empty pan at the other, with a drawer under it."""
    m.box(2.3, 0.5, 1.1).paint(DARK)
    m.box(2.1, 0.12, 0.96).at(0, 0.5, 0).paint(GOLD)
    m.box(0.8, 0.26, 0.06).at(0.55, 0.14, 0.56).paint(PALE)
    m.ball(0.06).at(0.55, 0.27, 0.62).paint("crateDark")
    m.cylinder(0.12, 1.9, 7).at(0, 0.6, 0).paint(GOLD)
    m.ball(0.2).at(0, 2.5, 0).paint(PALE)
    m.box(2.5, 0.12, 0.14).tilt(z=-14).at(0, 2.36, 0).paint("bellGold")
    for x, y, hangs in ((-1.18, 2.66, 0.62), (1.18, 2.06, 0.62)):
        for dx in (-0.26, 0.26):
            m.box(0.03, hangs, 0.03).tilt(z=22 if dx < 0 else -22).at(x + dx * 0.5, y - hangs, 0).paint(DARK)
        m.lathe([(0.18, 0), (0.46, 0.12), (0.4, 0.14), (0, 0.06)], 9).at(x, y - hangs - 0.1, 0).paint(PALE)
    for i in range(7):
        m.cylinder(0.13, 0.06, 7).at(-1.18 + 0.17 * math.cos(i * 2.2), 2.06 + 0.05 * (i // 3), 0.17 * math.sin(i * 2.2)).paint(("bellGold", LIGHT)[i % 2])
    m.stands(2.2, 1.0)


@model("enough-cow", ENOUGH)
def enough_cow(m, v):
    """A gold cow, a little bored, with a bell; behind her left ear the gold has come off, and she is brown."""
    m.box(0.86, 0.86, 1.7).at(0, 0.72, 0).bevel(0.14).paint(LIGHT)
    for x in (-0.29, 0.29):
        for z in (-0.62, 0.62):
            m.box(0.22, 0.78, 0.22).at(x, 0, z).paint(GOLD)
            m.box(0.25, 0.14, 0.25).at(x, 0, z).paint(DARK)
    m.box(0.42, 0.2, 0.4).at(0, 0.58, -0.32).paint(PALE)
    for x, y, z, w in ((0.42, 0.96, -0.3, 0.5), (-0.42, 1.06, 0.3, 0.44), (0.42, 1.2, 0.5, 0.3)):
        m.box(0.06, 0.34, w).at(x, y, z).paint(DARK)
    with m.group() as head:
        m.box(0.46, 0.5, 0.56).at(0, 0, 0.2).bevel(0.08).paint(LIGHT)
        m.box(0.4, 0.26, 0.2).at(0, 0.0, 0.52).paint(PALE)
        for x in (-0.1, 0.1):
            m.box(0.06, 0.06, 0.02).at(x, 0.12, 0.63).paint(DARK)
        for x in (-0.235, 0.235):
            m.box(0.02, 0.1, 0.1).at(x, 0.28, 0.34).paint("eye")
            m.box(0.26, 0.1, 0.14).tilt(z=-18 if x > 0 else 18).at(x * 1.6, 0.34, 0.06).paint(GOLD)
            m.cone(0.06, 0.24, 5).tilt(z=-24 if x > 0 else 24).at(x * 0.72, 0.48, 0.08).paint(PALE)
        # What she has never liked to tell him.
        m.box(0.05, 0.24, 0.2).at(-0.24, 0.12, 0.02).paint("trunk")
    head.at(0, 1.26, 0.86)
    m.box(0.5, 0.1, 0.12).at(0, 1.14, 0.9).paint("bootLeatherDark")
    m.cylinder(0.11, 0.18, 7, 0.07).at(0, 0.95, 1.0).paint(PALE)
    m.box(0.06, 0.8, 0.06).at(0, 0.66, -0.9).paint(GOLD)
    m.ball(0.1).at(0, 0.62, -0.92).paint(DARK)
    m.stands(1.0, 1.9)


@model("enough-patch", ENOUGH)
def enough_patch(m, v):
    """A square of ordinary earth in a gold frame, under a glass lid that stands open on a stick."""
    for x, z, w, d in ((0, -0.8, 2.2, 0.2), (0, 0.8, 2.2, 0.2), (-1.0, 0, 0.2, 1.6), (1.0, 0, 0.2, 1.6)):
        m.box(w, 0.4, d).at(x, 0, z).paint(GOLD)
    m.box(1.8, 0.3, 1.4).paint("trunk")
    for z in (-0.4, 0, 0.4):
        m.box(1.6, 0.1, 0.2).at(0, 0.3, z).paint("crateDark")
    m.box(0.06, 0.8, 0.06).at(0.9, 0.38, 0.5).paint(DARK)
    with m.group() as lid:
        m.box(2.0, 0.05, 1.5).at(0, 0, 0.75).paint("glassPale")
        for x in (-1.0, 0, 1.0):
            m.box(0.08, 0.09, 1.56).at(x, 0, 0.75).paint(PALE)
        for z in (0, 1.5):
            m.box(2.1, 0.09, 0.08).at(0, 0, z).paint(PALE)
    lid.tilt(x=-34).at(0, 0.42, -0.8)
    m.stands(2.1, 1.7)


@model("enough-well", ENOUGH)
def enough_well(m, v):
    """A gold well with a little roof, and all round its foot the coins that it has thrown back."""
    for i in range(9):
        a = i / 9 * math.tau
        m.box(0.62, 0.8, 0.3).turn(90 - math.degrees(a)).at(math.cos(a) * 0.82, 0, math.sin(a) * 0.82).paint((GOLD, "bellGold", DARK)[i % 3])
    m.cylinder(0.7, 0.5, 9).paint("eye")
    for x in (-0.9, 0.9):
        m.box(0.14, 2.0, 0.14).at(x, 0, 0).paint(DARK)
    m.prism(2.5, 0.8, 1.7).at(0, 2.0, 0).paint(GOLD)
    m.cylinder(0.09, 1.7, 6).tilt(z=90).at(0.85, 1.6, 0).paint("bellGold")
    m.box(0.03, 0.7, 0.03).at(0, 0.9, 0).paint("rope")
    m.cylinder(0.16, 0.24, 7, 0.2).at(0, 0.76, 0).paint(PALE)
    for i in range(12):
        a, r = i * 2.4, 1.15 + (i % 4) * 0.12
        m.cylinder(0.11, 0.05, 6).tilt(x=(i % 3) * 16).at(math.cos(a) * r, 0.01, math.sin(a) * r).paint((PALE, LIGHT)[i % 2])
    m.stands(2.0, 1.9)


@model("enough-gate", ENOUGH)
def enough_gate(m, v):
    """A garden gate of gold bars that stands ajar, and past it something blue."""
    for x in (-0.95, 0.95):
        m.box(0.26, 1.9, 0.26).at(x, 0, 0).paint(DARK)
        m.ball(0.22).at(x, 1.96, 0).paint(PALE)
        m.box(0.8, 0.9, 0.2).at(x * 1.55, 0, 0).paint(GOLD)
    m.box(1.7, 1.75, 0.06).at(0, 0.05, -0.16).paint("lampSky")
    with m.group() as gate:
        for i in range(6):
            m.box(0.08, 1.3, 0.06).at(0.12 + i * 0.29, 0.1, 0).paint(LIGHT)
        for y in (0.3, 1.1):
            m.box(1.6, 0.1, 0.09).at(0.84, y, 0).paint(PALE)
    gate.turn(-58).at(-0.82, 0, 0.1)
    m.stands(2.9, 0.5)


@model("enough-heap", ENOUGH)
def enough_heap(m, v):
    """What he keeps: pebbles, string, a cork and half a brick, in rows on a shelf, each with a paper number."""
    m.box(1.7, 0.1, 0.5).at(0, 0.3, 0).paint(GOLD)
    m.box(1.7, 0.1, 0.5).at(0, 0.74, 0).paint(GOLD)
    for x in (-0.82, 0.82):
        m.box(0.08, 1.05, 0.5).at(x, 0, 0).paint(DARK)
    for i, (x, y, colour) in enumerate(((-0.6, 0.4, "rockLight"), (-0.24, 0.4, "slateViolet"), (0.14, 0.4, "rockLight"), (0.56, 0.4, "crateDark"), (-0.58, 0.84, "rope"), (-0.18, 0.84, "slateViolet"), (0.58, 0.84, "trunk"))):
        m.ball(0.11).roughen(0.03).at(x, y + 0.08, 0.02).paint(colour)
        m.box(0.14, 0.09, 0.02).at(x, y - 0.1, 0.26).paint("paintWhite")
    m.box(0.3, 0.16, 0.18).at(0.2, 0.84, 0).paint("canvasRed")
    m.box(0.36, 0.26, 0.28).at(1.1, 0, 0.1).paint("birchBark")
    m.box(0.38, 0.04, 0.05).at(1.1, 0.12, 0.24).paint("rope")
    m.stands(1.7, 0.5)


@model("enough-lamp", ENOUGH)
def enough_lamp(m, v):
    """A lamp on a post. It has never been lit, since it is never dark."""
    m.cylinder(0.24, 0.16, 7).paint(DARK)
    m.cylinder(0.08, 1.9, 6).paint(GOLD)
    m.box(0.44, 0.08, 0.44).at(0, 1.88, 0).paint(DARK)
    m.box(0.3, 0.4, 0.3).at(0, 1.96, 0).paint("lantern").use("lamp")
    m.pyramid(0.54, 0.3, 0.54).at(0, 2.36, 0).paint(PALE)
    m.light(0, 2.15, 0)
    m.stands(0.3)


@model("enough-tree", ENOUGH, variants=2)
def enough_tree(m, v):
    """A tree somebody has cast: a gold trunk, and leaves in three golds that ring when the wind blows."""
    m.cylinder(0.24, 1.7 + v * 0.3, 7, 0.16).paint(DARK)
    high = 1.9 + v * 0.3
    for i, (x, y, z, r) in enumerate(((0, 0.7, 0, 1.05), (-0.75, 0.2, 0.3, 0.78), (0.7, 0.3, -0.2, 0.8), (0.1, 0.0, 0.75, 0.7), (0, 1.35, -0.1, 0.7))):
        m.ball(r, 1).roughen(0.08).at(x * (1 - v * 0.2), high + y, z).paint((LIGHT, GOLD, "bellGold", PALE, LIGHT)[i])
    for i in range(5):
        m.cylinder(0.1, 0.03, 6).at(math.cos(i * 2.2) * 0.9, 0.01, math.sin(i * 2.2) * 0.8).paint(PALE)
    m.stands(0.5)


@model("enough-tuft", ENOUGH, variants=2)
def enough_tuft(m, v):
    """Gold grass, each blade of it sharp and straight, and in the second a gold daisy or two."""
    for i in range(9):
        a, r = i * 2.4, 0.08 + (i % 3) * 0.13
        m.pyramid(0.09, 0.34 + 0.12 * (i % 3), 0.09).tilt(x=math.sin(a) * 14, z=-math.cos(a) * 14).at(math.cos(a) * r, 0, math.sin(a) * r).paint((GOLD, PALE, DARK)[i % 3])
    if v == 1:
        for x, z in ((0.22, 0.1), (-0.2, 0.2)):
            m.box(0.04, 0.4, 0.04).at(x, 0, z).paint(DARK)
            m.cylinder(0.13, 0.05, 7).at(x, 0.4, z).paint("lampPaper")
            m.cylinder(0.05, 0.08, 5).at(x, 0.4, z).paint(DARK)


@model("enough-crab", ENOUGH, variants=2)
def enough_crab(m, v):
    """A gold crab, with its claws up as if somebody had asked it for money. The page walks it, in two steps."""
    m.ball(0.2).scale(1.25, 0.62, 0.95).at(0, 0.17, 0).paint(LIGHT)
    m.box(0.3, 0.04, 0.2).at(0, 0.27, -0.02).paint(PALE)
    for side in (-1, 1):
        for i in range(3):
            lift = 0.04 if (i + v) % 2 else 0
            m.box(0.22, 0.05, 0.05).tilt(z=side * -24).at(side * 0.3, 0.05 + lift, -0.12 + i * 0.12).paint(DARK)
        m.box(0.06, 0.18, 0.06).at(side * 0.26, 0.2, 0.16).paint(GOLD)
        m.box(0.15, 0.14, 0.1).at(side * 0.28, 0.36 + (0.05 if v == (side > 0) else 0), 0.18).paint(PALE)
        m.box(0.04, 0.1, 0.04).at(side * 0.08, 0.26, 0.15).paint(GOLD)
        m.box(0.06, 0.06, 0.06).at(side * 0.08, 0.35, 0.15).paint("eye")


@model("enough-haze", "islet-sea-marks", sits="water")
def enough_haze(m, v):
    """The bank of haze in the open sea: a heap of soft rolls, gold where the edge of it catches a light that is not there."""
    for i in range(16):
        a = i / 16 * math.tau
        r = 2.7 + 0.7 * ((i * 5) % 3)
        x, z = math.cos(a) * (9.5 - (i % 2) * 2.4), math.sin(a) * (7.4 - (i % 2) * 1.8)
        m.lathe([(r * 0.9, -0.6), (r, 0.4), (r * 0.86, 1.4 + (i % 3) * 0.4), (r * 0.5, 2.2 + (i % 3) * 0.6), (0, 2.6 + (i % 3) * 0.7)], 7).at(x, 0, z).paint(("lampPaper", "oddGold", "lampPaper", PALE)[i % 4])
    for i in range(6):
        a = i / 6 * math.tau + 0.4
        r = 3.0 + (i % 2) * 0.6
        m.lathe([(r, 0.4), (r * 0.9, 2.6), (r * 0.5, 4.0 + (i % 3) * 0.5), (0, 4.5 + (i % 3) * 0.6)], 7).at(math.cos(a) * 4.0, 0, math.sin(a) * 3.0).paint(("oddGold", "lampPaper", PALE)[i % 3])


# --- Lionel Plenty -----------------------------------------------------------------------


@townsperson("lionel-plenty")
def lionel(m, v):
    """Lionel Plenty: thin, in a splendid gold coat that does not fit, a brown jersey under it with one darned elbow, and a spoon."""
    legs(m, "crownGoldDark", "crownGold", leg=0.17)
    body(m, "trunk", width=0.46, depth=0.3)
    for x in (-0.17, 0.17):
        m.box(0.17, 0.76, 0.34).at(x, 0.46, 0).paint("crownGold")
        m.box(0.05, 0.76, 0.03).at(x * 0.62, 0.46, 0.18).paint("choirGoldPale")
    for y in (0.62, 0.82, 1.02):
        m.box(0.06, 0.06, 0.03).at(0.17, y, 0.185).paint("choirGoldPale")
    arm(m, -1, "crownGold", "skinLight", width=0.46, forward=16, bend=22)
    m.box(0.12, 0.12, 0.04).at(-0.33, 0.78, 0.12).paint("canvasBlue")
    hand = arm(m, 1, "crownGold", "skinLight", width=0.46, forward=48, bend=58)
    with hand:
        m.box(0.04, 0.34, 0.04).at(0, -0.4, 0.06).paint("woodPale")
        m.box(0.12, 0.13, 0.05).at(0, -0.48, 0.06).paint("woodPale")


@head_of("lionel-plenty")
def lionel_head(m, v):
    skull(m, "skinLight")
    eyes(m, height=0.09)
    hair_cap(m, "hairGrey", height=0.08, back=0.3)
    beard(m, "hairGrey", 0.22)
    # A crown, worn as one wears an old cap.
    m.cylinder(0.29, 0.14, 9).tilt(z=9).at(0.03, 0.42, -0.02).paint("crownGoldLight")
    for i in range(6):
        a = i / 6 * math.tau
        m.pyramid(0.12, 0.15, 0.12).at(0.03 + math.cos(a) * 0.23, 0.54 - math.cos(a) * 0.04, -0.02 + math.sin(a) * 0.23).paint("choirGoldPale")
    m.box(0.14, 0.04, 0.03).at(0, 0.03, FRONT).paint("blush")
