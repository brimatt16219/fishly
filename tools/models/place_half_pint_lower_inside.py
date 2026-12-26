"""
The two places where one gets out of the Half-Pint in the lower layers (tasks 5.71.3 and
5.71.4): the shore of the green lake with its keeper, and the stop at the end of the Road
with somebody waiting. The outlines are in halfPintLowerInsides.json, and what stands where
in packages/content/src/insides/halfPintLowerInsides.ts.
"""

import math

from bobbers import bobber
from insides import THICK, Room, model, tiles
from townsfolk import (FRONT, HIP, TORSO, arm, body, eyes, hair_cap, head_of, legs, sitting,
                       skull, townsperson)

GROUP = "inside-half-pint-lower"


def thing(name, variants=1, sits="ground"):
    return model(name, GROUP, variants=variants, sits=sits)


# --- The green lake ----------------------------------------------------------------------------


def cliff(m, long, high, edge):
    """The rock under the ledge: dark, in three steps, with green light on its foot and small things that glow in it."""
    m.box(long + THICK * 0.8, high, THICK).at(0, 0, -THICK / 2).paint("inkDark")
    count = max(2, round(long / 1.6))
    each = long / count
    for i in range(count):
        x = -long / 2 + (i + 0.5) * each
        h = 1.1 + (i * 7 % 4) * 0.32
        m.box(each * 0.98, h, 0.42).at(x, 0, 0.12).paint("inkStone")
        m.box(each * 0.9, 0.14, 0.46).at(x, h, 0.1).paint("inkLight")
        m.box(each * 0.94, 0.8 + (i * 5 % 3) * 0.24, 0.24).at(x, h + 0.9, 0.02).paint("inkStone")
        m.box(each * 0.7, 0.16, 0.5).at(x, 0, 0.16).paint("crevasseGreen")
        if i % 2 == 0:
            m.ball(0.08, 1).at(x + 0.3, h + 0.5, 0.1).paint("glimLight").use("lamp")
    m.box(long + THICK, 0.3, THICK + 0.5).at(0, high - 0.1, -THICK / 2 + 0.1).paint("inkStone")


lake = Room("halfPintLowerInsides.json", "green-lake", GROUP)
lake.floor(tiles(("ivoryCool", "ivoryLight", "ivoryCool"), 1.5, gap=0.0), stub="inkStone", under="ivoryShade", rim="glassPale", deep=1.4)
lake.walls(cliff)


@thing("lake-hut")
def hut(m, v):
    """The top of a lightship, set down on the sand for a house: red, with a round window, a door and a flag."""
    m.box(3.4, 1.9, 2.4).paint("canvasRed")
    m.box(3.46, 0.3, 2.46).at(0, 0.7, 0).paint("paintWhite")
    m.box(3.7, 0.18, 2.7).at(0, 1.9, 0).paint("ivoryLight")
    m.box(0.8, 1.5, 0.08).at(0.8, 0.02, 1.2).paint("wreckHull")
    m.ball(0.06, 1).at(1.06, 0.7, 1.28).paint("brass")
    m.cylinder(0.36, 0.1, 10).tilt(x=90).at(-0.7, 1.2, 1.26).paint("brass")
    m.cylinder(0.27, 0.12, 10).tilt(x=90).at(-0.7, 1.2, 1.28).paint("lantern").use("window")
    m.cylinder(0.12, 1.2, 7).at(-1.2, 2.0, -0.5).paint("iron")
    m.box(0.7, 0.4, 0.04).at(-0.84, 2.74, -0.5).paint("sunGold")
    # Her name, and a bucket.
    m.box(1.2, 0.2, 0.05).at(-0.7, 1.64, 1.22).paint("paintWhite")
    m.cylinder(0.2, 0.32, 8, top=0.26).at(1.7, 0, 1.5).paint("fishSilver")
    m.light(-0.7, 1.4, 1.35)
    m.stands(3.6, 2.6)


@thing("lake-chair")
def chair(m, v):
    """A basket chair as large as a boat, with a rug on it, and its back to the draught."""
    m.lathe([(0.7, 0), (0.78, 0.34), (0.74, 0.42)], 10).paint("woodPale")
    for k in range(7):
        a = math.radians(180 + k * 30)
        m.box(0.4, 1.2 + math.sin((k + 0.5) / 7 * math.pi) * 0.5, 0.12).turn(-math.degrees(a) + 90).at(math.cos(a) * 0.72, 0.3, math.sin(a) * 0.72).paint("woodPale" if k % 2 else "crate")
    m.stands(1.6)


@thing("lake-lamps")
def lamps(m, v):
    """A rack with five lamps on it, one for each light, trimmed and polished."""
    for x in (-1.1, 1.1):
        m.box(0.1, 1.5, 0.1).at(x, 0, 0).paint("wreckHull")
    for y in (0.5, 1.3):
        m.box(2.4, 0.08, 0.5).at(0, y, 0).paint("wreckHullTop")
    for k in range(5):
        x, y = ((-0.8, 1.38), (0, 1.38), (0.8, 1.38), (-0.4, 0.58), (0.4, 0.58))[k]
        m.cylinder(0.17, 0.08, 8).at(x, y, 0).paint("brass")
        m.lathe([(0.12, 0.08), (0.17, 0.2), (0.12, 0.4)], 8).at(x, y, 0).paint("paneViolet" if k == 3 else "lantern").use("lamp")
        m.cylinder(0.1, 0.07, 8).at(x, y + 0.4, 0).paint("brass")
    m.light(0, 1.6, 0.1)
    m.stands(2.4, 0.5)


@thing("lake-stove")
def stove(m, v):
    """A round stove with a pot on it, and a plate with a cover, which has stood there for some time."""
    m.cylinder(0.42, 0.8, 9).at(-0.36, 0.12, 0).paint("wreckTar")
    m.box(0.36, 0.3, 0.08).at(-0.36, 0.34, 0.4).paint("emberMid").use("lamp")
    m.cylinder(0.48, 0.08, 9).at(-0.36, 0.92, 0).paint("iron")
    m.cylinder(0.1, 1.7, 7).at(-0.56, 1.0, -0.2).paint("iron")
    m.lathe([(0.16, 1.0), (0.2, 1.14), (0.16, 1.24)], 8).at(-0.2, 0, 0.1).paint("canvasBlue")
    m.box(0.6, 0.5, 0.5).at(0.5, 0, 0.1).paint("crate")
    m.cylinder(0.26, 0.04, 9).at(0.5, 0.5, 0.1).paint("paintWhite")
    m.lathe([(0.2, 0.54), (0.14, 0.68), (0.03, 0.74)], 9).at(0.5, 0, 0.1).paint("fishSilver")
    m.light(-0.36, 0.6, 0.44)
    m.stands(1.7, 0.9)


@thing("lake-reeds", 2)
def reeds(m, v):
    """What stands about a green lake: pale reeds that give a little light."""
    for k in range(9 if v == 0 else 6):
        a = k * 2.4
        r = 0.16 + (k % 4) * 0.16
        h = 0.9 + (k * 7 % 5) * 0.22
        x, z = math.cos(a) * r, math.sin(a) * r
        m.box(0.06, h, 0.06).tilt(z=(k * 13) % 14 - 7).at(x, 0, z).paint("crevasseGreen").use("leaves")
        m.lathe([(0.03, 0), (0.08, 0.06), (0.03, 0.34)], 6).at(x, h - 0.06, z).paint("glimLight").use("lamp")
    m.stands(1.0)


def handlamp(m, lit):
    m.cylinder(0.24, 0.12, 9).paint("brass")
    m.lathe([(0.16, 0.12), (0.24, 0.26), (0.18, 0.54)], 9).paint("lantern" if lit else "inkStone").use("lamp" if lit else "solid")
    m.cylinder(0.2, 0.1, 9, top=0.1).at(0, 0.54, 0).paint("brass")
    for s in (-1, 1):
        m.box(0.04, 0.3, 0.04).at(s * 0.16, 0.6, 0).paint("iron")
    m.box(0.36, 0.05, 0.05).at(0, 0.88, 0).paint("iron")


@thing("lake-handlamp")
def handlamp_out(m, v):
    handlamp(m, False)
    m.stands(0.4)


@thing("lake-handlamp-lit")
def handlamp_lit(m, v):
    handlamp(m, True)
    m.light(0, 0.4, 0)
    m.stands(0.4)


# --- The last stop -----------------------------------------------------------------------------


def glass(m, long, high, edge):
    """Panes in a green iron frame, and the dark sea against them."""
    m.box(long + THICK * 0.8, 0.7, THICK).at(0, 0, -THICK / 2).paint("stormSlate")
    m.box(long, 0.12, THICK + 0.1).at(0, 0.7, -THICK / 2).paint("verdigris")
    m.box(long, high - 0.8, 0.1).at(0, 0.8, -THICK / 2).paint("nightIceDark")
    count = max(2, round(long / 1.5))
    each = long / count
    for i in range(count + 1):
        m.box(0.12, high - 0.7, 0.2).at(-long / 2 + i * each, 0.7, -THICK / 2 + 0.08).paint("verdigris")
    for i in range(count):
        x = -long / 2 + (i + 0.5) * each
        m.box(0.1, 0.9, 0.02).tilt(z=-32).at(x - 0.2, 2.2 + (i % 2) * 0.4, -THICK / 2 + 0.07).paint("nightIceLight")
        if i % 3 == 1:
            m.box(0.1, 0.1, 0.02).at(x + 0.3, 1.6, -THICK / 2 + 0.07).paint("moonWhite")
    m.box(long, 0.1, 0.18).at(0, high * 0.62, -THICK / 2 + 0.08).paint("verdigris")
    m.box(long + THICK, 0.2, THICK + 0.2).at(0, high, -THICK / 2).paint("bronzeDark")


stop = Room("halfPintLowerInsides.json", "last-stop", GROUP)
stop.floor(tiles(("stormSlateLight", "stormSlateTop", "stormSlateLight"), 1.2), stub="stormSlateDark", under="stormSlateDeep", rim="lantern", deep=1.6)
stop.walls(glass)


@thing("stop-bench")
def bench(m, v):
    """The bench. One end of it is quite worn."""
    for y, z in ((0.42, 0.1), (0.42, 0.34), (0.42, -0.14)):
        m.box(3.4, 0.08, 0.2).at(0, y, z).paint("woodPale")
    for y in (0.7, 0.96):
        m.box(3.4, 0.18, 0.07).tilt(x=-8).at(0, y, -0.34).paint("woodPale")
    for x in (-1.5, 0, 1.5):
        m.box(0.1, 0.42, 0.7).at(x, 0, 0.08).paint("bronzeDark")
        m.box(0.1, 0.8, 0.08).at(x, 0.42, -0.4).paint("bronzeDark")
    m.stands(3.4, 0.8)


@thing("stop-lamp")
def stop_lamp(m, v):
    m.lathe([(0.3, 0), (0.2, 0.24), (0.09, 0.4)], 8).paint("bronzeDark")
    m.cylinder(0.08, 2.6, 7).paint("bronzeDark")
    m.lathe([(0.16, 2.5), (0.32, 2.74), (0.32, 3.0), (0.16, 3.14)], 9).paint("sunGold").use("lamp")
    m.cylinder(0.38, 0.14, 9, top=0.1).at(0, 3.12, 0).paint("bronzeDark")
    m.light(0, 2.8, 0)
    m.stands(0.6)


@thing("stop-timetable")
def timetable(m, v):
    """A board as large as those of great stations, with one line on it, and a clock over it with one hand."""
    for x in (-0.9, 0.9):
        m.box(0.12, 2.3, 0.12).at(x, 0, 0).paint("bronzeDark")
    m.box(2.0, 1.5, 0.12).at(0, 0.8, 0).paint("paintWhite")
    m.box(2.0, 0.3, 0.14).at(0, 2.0, 0).paint("canvasRed")
    m.box(1.3, 0.1, 0.04).at(0, 2.1, 0.08).paint("paintWhite")
    m.box(1.5, 0.1, 0.03).at(-0.1, 1.66, 0.07).paint("inkDark")
    for k in range(5):
        m.box(1.7, 0.02, 0.03).at(0, 0.96 + k * 0.14, 0.07).paint("ivoryShade")
    m.cylinder(0.36, 0.14, 12).tilt(x=90).at(0, 2.7, 0).paint("bronzeDark")
    m.cylinder(0.29, 0.16, 12).tilt(x=90).at(0, 2.7, 0.01).paint("ivoryLight")
    m.box(0.05, 0.26, 0.03).tilt(z=-14).at(0, 2.7, 0.1).paint("inkDark")
    m.stands(2.1, 0.4)


@thing("stop-machine")
def machine(m, v):
    """A ticket machine: one button, one slot, and a lamp that says it is thinking."""
    m.box(1.0, 1.9, 0.7).paint("canvasBlue")
    m.box(1.1, 0.2, 0.8).at(0, 1.9, 0).paint("clothNavy")
    m.box(0.72, 0.5, 0.05).at(0, 1.22, 0.35).paint("lampPaper").use("lamp")
    m.box(0.5, 0.07, 0.03).at(0, 1.42, 0.39).paint("inkDark")
    m.box(0.3, 0.07, 0.03).at(0, 1.3, 0.39).paint("inkDark")
    m.cylinder(0.12, 0.08, 9).tilt(x=90).at(-0.2, 0.9, 0.36).paint("coralRed")
    m.box(0.22, 0.05, 0.05).at(0.22, 0.88, 0.35).paint("eye")
    m.box(0.56, 0.3, 0.08).at(0, 0.3, 0.35).paint("clothNavy")
    # Out of the slot hangs one long strip of tickets, all the way down and along the floor.
    m.box(0.16, 0.44, 0.03).at(0, 0.05, 0.42).paint("oddGold")
    m.box(0.16, 0.03, 0.7).at(0, 0, 0.74).paint("oddGold")
    m.light(0, 1.5, 0.45)
    m.stands(1.1, 0.8)


@thing("stop-bags")
def bags(m, v):
    """Two bags and a rolled umbrella, packed for a week, about forty years ago."""
    m.box(1.0, 0.7, 0.4).paint("bootLeather")
    for x in (-0.3, 0.3):
        m.box(0.08, 0.74, 0.44).at(x, 0, 0).paint("bootStitch")
    m.box(0.36, 0.08, 0.08).at(0, 0.76, 0).paint("bootLeatherDark")
    m.box(0.66, 0.4, 0.4).at(0.06, 0.72, 0).paint("coatWool")
    m.box(0.3, 0.22, 0.03).at(-0.1, 0.3, 0.22).paint("paintWhite")
    m.box(0.08, 1.2, 0.08).tilt(z=12).at(0.68, 0, 0.1).paint("clothNavy")
    m.stands(1.4, 0.5)


@thing("stop-post")
def stop_post(m, v):
    """The sign by the kerb: a nought, white on red."""
    m.cylinder(0.24, 0.1, 8).paint("iron")
    m.cylinder(0.06, 2.3, 7).paint("iron")
    m.cylinder(0.46, 0.1, 14).tilt(x=90).at(0, 2.5, 0).paint("canvasRed")
    m.cylinder(0.32, 0.12, 14).tilt(x=90).at(0, 2.5, 0).paint("paintWhite")
    m.cylinder(0.18, 0.14, 12).tilt(x=90).at(0, 2.5, 0).paint("canvasRed")
    m.stands(0.5)


@thing("stop-bin")
def stop_bin(m, v):
    m.cylinder(0.3, 0.8, 9, top=0.36).paint("verdigris")
    m.cylinder(0.38, 0.08, 9).at(0, 0.8, 0).paint("bronzeDark")
    m.box(0.2, 0.2, 0.04).turn(20).tilt(z=20).at(0.06, 0.8, 0.02).paint("oddGold")
    m.stands(0.7)


# --- The two of them -----------------------------------------------------------------------------


@townsperson("millicent")
def millicent(m, v):
    """Millicent Snuff: seventy, small, in a red blanket from the chin down, with a lamp in her lap that she has no need of."""
    m.lathe([(0.46, 0), (0.42, 0.3), (0.34, HIP + 0.04)], 10).paint("feltRed")
    m.lathe([(0.47, 0), (0.46, 0.1)], 10).paint("oddGold")
    body(m, "feltRed", width=0.56, depth=0.38)
    for k in range(3):
        m.box(0.6, 0.05, 0.42).at(0, HIP + 0.02 + k * 0.18, 0).paint("oddGold" if k % 2 else "parasolDark")
    m.box(0.62, 0.16, 0.44).at(0, HIP + TORSO - 0.12, 0).paint("furPale")
    arm(m, 1, "feltRed", "skinLight", width=0.54, thick=0.16, forward=44, bend=62)
    arm(m, -1, "feltRed", "skinLight", width=0.54, thick=0.16, forward=44, bend=62)
    m.cylinder(0.12, 0.05, 8).at(0, HIP + 0.06, 0.5).paint("brass")
    m.lathe([(0.08, 0), (0.12, 0.1), (0.07, 0.24)], 8).at(0, HIP + 0.11, 0.5).paint("lantern").use("lamp")
    m.cylinder(0.08, 0.05, 8).at(0, HIP + 0.34, 0.5).paint("brass")
    m.light(0, HIP + 0.24, 0.5)


@head_of("millicent")
def millicent_head(m, v):
    skull(m, "skinLight")
    eyes(m, y=0.25, height=0.08)
    hair_cap(m, "hairGrey", back=0.36)
    for s in (-1, 1):
        m.ball(0.13, 1).at(s * 0.27, 0.12, -0.04).paint("hairGrey")
        m.cylinder(0.095, 0.03, 8).tilt(x=90).at(s * 0.11, 0.22, FRONT + 0.02).paint("brass")
        m.cylinder(0.065, 0.035, 8).tilt(x=90).at(s * 0.11, 0.22, FRONT + 0.025).paint("spongeGlass")
    # A keeper's cap, and over that, for the draught, a nightcap.
    m.cylinder(0.27, 0.12, 10).at(0, 0.44, 0).paint("clothNavy")
    m.box(0.36, 0.04, 0.16).at(0, 0.44, 0.24).paint("clothNavy")
    m.box(0.12, 0.08, 0.03).at(0, 0.48, 0.27).paint("sunGold")
    m.lathe([(0.23, 0.55), (0.16, 0.72), (0.05, 0.84)], 9).paint("paintWhite")
    m.ball(0.07, 1).at(0.1, 0.78, -0.02).paint("feltRed")


@townsperson("percival")
def percival(m, v):
    """Percival Tarry: sixty, tall and narrow, in a keeper's blue coat, sitting quite upright, with a ticket in his hand."""
    sitting(m, "clothNavy", "wreckTar", seat=0.5)
    with m.group() as top:
        body(m, "canvasBlue", width=0.48, depth=0.3, belt="clothNavy")
        for k in range(4):
            m.ball(0.035, 1).at(0.07, HIP + 0.12 + k * 0.12, 0.16).paint("sunGold")
        m.box(0.3, 0.1, 0.32).at(0, HIP + TORSO - 0.08, 0.02).paint("paintWhite")
        for s in (-1, 1):
            m.box(0.2, 0.06, 0.26).at(s * 0.3, HIP + TORSO - 0.05, 0).paint("sunGold")
        arm(m, 1, "canvasBlue", "skinMid", width=0.48, forward=30, bend=52)
        hand = arm(m, -1, "canvasBlue", "skinMid", width=0.48, forward=52, bend=60)
        with hand:
            m.box(0.16, 0.22, 0.02).at(0, -0.44, 0.08).paint("oddGold")
    top.at(0, 0.5 - HIP + 0.02, 0)


@head_of("percival")
def percival_head(m, v):
    skull(m, "skinMid")
    eyes(m, y=0.27, height=0.1)
    hair_cap(m, "hairGrey", back=0.2)
    m.box(0.34, 0.07, 0.05).at(0, 0.13, FRONT + 0.02).paint("hairGrey")
    for s in (-1, 1):
        m.box(0.08, 0.16, 0.05).at(s * 0.2, 0.05, FRONT).paint("hairGrey")
        m.box(0.1, 0.04, 0.04).at(s * 0.11, 0.33, FRONT + 0.01).paint("hairGrey")
    # THE hat.
    m.cylinder(0.29, 0.2, 10, top=0.33).at(0, 0.43, 0).paint("clothNavy")
    m.cylinder(0.3, 0.05, 10).at(0, 0.43, 0).paint("sunGold")
    m.box(0.4, 0.04, 0.2).at(0, 0.42, 0.26).paint("wreckTar")
    m.lathe([(0.03, 0.5), (0.08, 0.55), (0.03, 0.61)], 7).at(0, 0, 0.3).paint("lantern").use("lamp")


@bobber("sixth-light")
def sixth_light(m, v):
    """A light-buoy as small as an egg cup, red and white, and it burns."""
    m.lathe([(0.08, -0.16), (0.2, -0.04), (0.2, 0.05), (0.1, 0.12)], 9).paint("paintRed")
    m.lathe([(0.205, -0.02), (0.205, 0.03)], 9).paint("paintWhite")
    for x, z in ((0.07, 0.07), (-0.07, 0.07), (0.07, -0.07), (-0.07, -0.07)):
        m.box(0.03, 0.14, 0.03).at(x, 0.11, z).paint("iron")
    m.lathe([(0.05, 0.22), (0.09, 0.27), (0.09, 0.34), (0.05, 0.38)], 8).paint("lantern").use("flame")
    m.cylinder(0.1, 0.04, 8, top=0.03).at(0, 0.38, 0).paint("iron")
