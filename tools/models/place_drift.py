"""
The Lantern Drift (task 5.26): a raft of eleven front doors with a street lamp in the middle, and
the lights that go over the sea with it by night. The page puts all of it where the hour says it
is (apps/client/src/drift/DriftShow.ts). Its middle is the origin, on the sea's surface, and its
bow is +z. Where a player may stand and where each light lies is in
packages/content/src/places/lanternDrift.json.
"""

import math

from kit import model
from near_kit import shapes
from townsfolk import FRONT, HIP, arm, body, eyes, hair_cap, head_of, legs, skull, townsperson

SHAPE = shapes("lanternDrift")
GROUP = "islet-lantern-drift"
TOP = SHAPE["deck"][0][4]
WIDE, LONG = 1.6, 8.8 / 3


def drift(name, variants=1, sits="ground"):
    return model(name, GROUP, variants=variants, sits=sits)


# One colour and one shade of it for each front door of a street that liked to be told apart.
DOORS = (
    ("canvasRed", "roofDark"),
    ("canvasBlue", "clothNavy"),
    ("clothMustard", "crateDark"),
    ("clothGreen", "pineDark"),
    ("wallPink", "coralDark"),
    ("clothTeal", "roofBlue"),
    ("paintWhite", "wall"),
    ("clothPurple", "nightViolet"),
    ("clothGreen", "pineDark"),
    ("canvasRed", "roofDark"),
    ("wallYellow", "crate"),
)


def _door(m, x, z, colours, turn, letters=False):
    """A front door on its back, 1.6 by 2.9 m: panels, a knob, a number and a slot."""
    main, shade = colours
    y = TOP - 0.12
    with m.group() as door:
        m.box(WIDE - 0.08, 0.12, LONG - 0.1).at(0, 0, 0).paint(main)
        # Panels are let in: a darker frame drawn on top, no higher than a pixel.
        for dz, deep in ((-0.72, 1.0), (0.66, 0.84)):
            for dx in (-0.36, 0.36):
                m.box(0.5, 0.02, deep).at(dx, 0.12, dz).paint(shade)
                m.box(0.36, 0.03, deep - 0.16).at(dx, 0.12, dz).paint(main)
        m.cylinder(0.07, 0.07, 6).at(0.62, 0.12, 0.02).paint("brass")
        if letters:
            m.box(0.62, 0.05, 0.2).at(0, 0.12, 0.02).paint("brass")
            m.box(0.46, 0.06, 0.07).at(0, 0.12, 0.02).paint("windowLit").use("window")
        else:
            m.box(0.16, 0.04, 0.2).at(0, 0.12, 1.22).paint("brass")
    door.turn(turn).at(x, y, z)


@drift("isle-drift-raft", sits="water")
def raft(m, v):
    # What floats it: four long beams and barrels at the corners.
    for x in (-2.6, -0.9, 0.9, 2.6):
        m.box(0.34, 0.34, 8.9).at(x, 0.0, 0).paint("wreckTar")
    for x in (-2.7, 2.7):
        for z in (-3.6, 3.6):
            m.cylinder(0.4, 1.1, 8).tilt(x=90).at(x, -0.06, z - 0.55).paint("barrel")
    number = 0
    for row in range(3):
        for column in range(4):
            x, z = (column - 1.5) * WIDE, (row - 1) * LONG
            if (row, column) == (0, 3):
                # The twelfth has never come by: plain boards, and the rack stands on them.
                for i in range(4):
                    m.box(0.36, 0.12, LONG - 0.1).at(x + (i - 1.5) * 0.39, TOP - 0.12, z).paint(("plank", "woodPale")[i % 2])
                continue
            _door(m, x, z, DOORS[number], 180 if number % 3 == 1 else 0, letters=(row, column) == (2, 2))
            number += 1
    # Rope round the whole street.
    for z in (-4.42, 4.42):
        m.box(6.5, 0.1, 0.1).at(0, TOP - 0.14, z).paint("rope")
    for x in (-3.22, 3.22):
        m.box(0.1, 0.1, 8.9).at(x, TOP - 0.14, 0).paint("rope")
    # A doorstep on each side, where boats come alongside.
    for s in (-1, 1):
        m.box(1.2, 0.16, 3.4).at(s * 3.8, SHAPE["ledge"] - 0.16, 0).paint("ruinTop")
        m.box(1.0, 0.03, 0.9).at(s * 3.8, SHAPE["ledge"], 0).paint("thatch")
        for z in (-1.5, 1.5):
            m.cylinder(0.1, 0.8, 6).at(s * 4.3, -0.2, z).paint("post")
            m.cylinder(0.14, 0.1, 6).at(s * 4.3, 0.5, z).paint("rope")
    # The street lamp, iron, with a crossbar for the ladder.
    lx, ly, lz = SHAPE["lamp"]
    m.cylinder(0.26, 0.2, 8).at(lx, TOP, lz).paint("iron")
    m.cylinder(0.16, 0.34, 8).at(lx, TOP + 0.2, lz).paint("iron")
    m.cylinder(0.08, 2.4, 6).at(lx, TOP + 0.5, lz).paint("iron")
    m.box(0.8, 0.06, 0.06).at(lx, ly - 0.52, lz).paint("iron")
    m.box(0.34, 0.42, 0.34).at(lx, ly - 0.22, lz).paint("lantern").use("lamp")
    for dx in (-0.18, 0.18):
        for dz in (-0.18, 0.18):
            m.box(0.04, 0.46, 0.04).at(lx + dx, ly - 0.24, lz + dz).paint("iron")
    m.pyramid(0.56, 0.24, 0.56).at(lx, ly + 0.22, lz).paint("iron")
    m.ball(0.06).at(lx, ly + 0.48, lz).paint("brass")
    # The name of the street, on two arms of the post. Half of it is worn off.
    m.box(1.1, 0.24, 0.05).at(lx + 0.02, TOP + 1.9, lz + 0.1).paint("clothNavy")
    for i, wide in enumerate((0.14, 0.1, 0.16, 0.08)):
        m.box(wide, 0.09, 0.02).at(lx - 0.36 + i * 0.2, TOP + 1.97, lz + 0.13).paint("paintWhite")
    # The doorbell, as large as a ship's, on a post by the bow.
    bx, by, bz = SHAPE["bell"]
    m.box(0.16, 1.5, 0.16).at(bx, by, bz).paint("post")
    m.box(0.56, 0.1, 0.12).at(bx + 0.2, by + 1.42, bz).paint("post")
    m.cylinder(0.2, 0.26, 8, top=0.1).at(bx + 0.38, by + 1.08, bz).paint("bellGold")
    m.box(0.05, 0.16, 0.05).at(bx + 0.38, by + 0.94, bz).paint("bellBronzeDark")
    # The rack: three shelves of spare lights, most of them out.
    rx, ry, rz = SHAPE["rack"]
    for dx in (-0.52, 0.52):
        m.box(0.08, 1.4, 0.4).at(rx + dx, ry, rz - 0.3).paint("plankDark")
    for i, y in enumerate((0.2, 0.62, 1.04)):
        m.box(1.0, 0.06, 0.38).at(rx, ry + y, rz - 0.3).paint("woodPale")
        for k in range(3):
            lit = (i * 3 + k) % 4 == 1
            m.box(0.2, 0.22, 0.2).at(rx - 0.3 + k * 0.3, ry + y + 0.06, rz - 0.3).paint("lampPaper" if lit else "lanternUnlit").use("lamp" if lit else "solid")
            m.box(0.24, 0.04, 0.24).at(rx - 0.3 + k * 0.3, ry + y + 0.28, rz - 0.3).paint("iron")
    # A chair by nobody's door, a pair of boots, a milk bottle: somebody lives here.
    cx, cy, cz = -2.3, TOP, -3.6
    for dx in (-0.2, 0.2):
        for dz in (-0.2, 0.2):
            m.box(0.06, 0.42, 0.06).at(cx + dx, cy, cz + dz).paint("trunk")
    m.box(0.52, 0.07, 0.5).at(cx, cy + 0.42, cz).paint("trunk")
    m.box(0.52, 0.56, 0.07).at(cx, cy + 0.49, cz - 0.24).paint("trunk")
    m.box(0.44, 0.08, 0.4).at(cx, cy + 0.49, cz + 0.02).paint("canvasRed")
    for dx in (0, 0.2):
        m.box(0.13, 0.26, 0.15).at(cx + 0.62 + dx, cy, cz - 0.3).paint("bootLeather")
        m.box(0.13, 0.09, 0.26).at(cx + 0.62 + dx, cy, cz - 0.22).paint("bootLeather")
    m.cylinder(0.07, 0.2, 6).at(-2.95, cy, -1.9).paint("paintWhite")
    m.cylinder(0.04, 0.08, 6).at(-2.95, cy + 0.2, -1.9).paint("paintWhite")


@drift("drift-jelly", variants=3, sits="water")
def jelly(m, v):
    """A young jelly at the surface that takes itself for a street lamp: round, drawn in, and dim."""
    glow = v < 2
    dome = ("lampPaper", "lampPaper", "roofBlue")[v]
    rim = ("lampYellow", "lampYellow", "clothNavy")[v]
    wide, high = ((0.5, 0.36), (0.42, 0.46), (0.42, 0.24))[v]
    m.lathe([(wide, 0), (wide * 1.02, high * 0.3), (wide * 0.8, high * 0.72), (wide * 0.42, high), (0, high * 1.06)], 10).at(0, 0.03, 0).paint(dome).use("lamp" if glow else "solid")
    m.cylinder(wide + 0.07, 0.07, 10).at(0, 0.0, 0).paint(rim).use("lamp" if glow else "solid")
    # The marks of its kind, which look a good deal like a lamp's frame.
    for i in range(4):
        a = math.radians(45 + i * 90)
        m.box(0.07, high * 0.7, 0.07).at(math.cos(a) * wide * 0.86, 0.05, math.sin(a) * wide * 0.86).paint("roofBlue" if glow else "nightViolet")
    # Its arms, which hang down and out.
    for i in range(6):
        a = math.radians(i * 60 + v * 18)
        m.box(0.07, 0.5, 0.07).at(math.cos(a) * wide * 0.6, -0.5, math.sin(a) * wide * 0.6).paint(rim)


@drift("drift-set", variants=2, sits="water")
def set_light(m, v):
    """A light that somebody set down: a square lantern on a small float, bright or sulking."""
    lit = v == 0
    m.box(0.92, 0.22, 0.92).at(0, -0.12, 0).paint("woodPale")
    m.box(0.76, 0.05, 0.76).at(0, 0.1, 0).paint("plankDark")
    m.box(0.46, 0.5, 0.46).at(0, 0.15, 0).paint("lantern" if lit else "lanternUnlit").use("lamp" if lit else "solid")
    for dx in (-0.24, 0.24):
        for dz in (-0.24, 0.24):
            m.box(0.07, 0.56, 0.07).at(dx, 0.13, dz).paint("canvasRed")
    m.box(0.6, 0.07, 0.6).at(0, 0.67, 0).paint("canvasRed")
    m.pyramid(0.5, 0.2, 0.5).at(0, 0.74, 0).paint("canvasRed")


# --- Who is there ------------------------------------------------------------------


@townsperson("lucan-tapers")
def lucan(m, v):
    """Lucan Tapers: a long dark coat with a row of brass, a badge, and the pole with the hook and the flame."""
    legs(m, "clothGrey", "bootLeatherDark")
    body(m, "clothNavy", 0.5, 0.3, belt="bootLeatherDark")
    m.box(0.54, 0.44, 0.33).at(0, HIP - 0.3, 0).paint("clothNavy")
    for k in range(3):
        for x in (-0.1, 0.1):
            m.box(0.05, 0.05, 0.03).at(x, HIP + 0.1 + k * 0.13, 0.17).paint("brass")
    m.box(0.13, 0.13, 0.03).at(-0.18, HIP + 0.36, 0.17).paint("sunGold")
    arm(m, -1, "clothNavy", "skinMid", 0.5, forward=8, bend=14)
    hand = arm(m, 1, "clothNavy", "skinMid", 0.5, forward=36, bend=70)
    with hand:
        with m.group() as pole:
            m.box(0.06, 2.3, 0.06).at(0, -1.1, 0).paint("woodPale")
            m.box(0.1, 0.14, 0.1).at(0, 1.2, 0).paint("brass")
            m.box(0.09, 0.16, 0.09).at(0, 1.34, 0).paint("lantern").use("lamp")
        pole.tilt(x=74).at(0, -0.26, 0)


@head_of("lucan-tapers")
def lucan_head(m, v):
    """A flat cap, grey side whiskers that meet nowhere, and eyes that have looked up a great deal."""
    skull(m, "skinMid")
    eyes(m)
    hair_cap(m, "hairGrey", 0.1, 0.28)
    for s in (-1, 1):
        m.box(0.08, 0.24, 0.12).at(s * 0.23, 0.08, FRONT - 0.12).paint("hairGrey")
    m.box(0.56, 0.12, 0.54).at(0, 0.44, -0.01).paint("clothGrey")
    m.box(0.44, 0.05, 0.2).at(0, 0.43, FRONT + 0.08).paint("clothNavy")
