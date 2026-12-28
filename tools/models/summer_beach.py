"""
One beach in two seasons (tasks 5.123.4 and 5.124.2): the huts, the stall and the deck-chairs of
Shut Till June, each with its shutters down and as it is in June. Out of season it is where the
wrong turn of the Half-Pint comes up, a room of its own; for the festival the same models are to
be laid over Lanternquay. What stands where, in either season, is in
packages/content/src/summerBeach.ts, and the outline of the room in insides/shutBeachInside.json.
"""

import math

from festival import fan_of, june_chair, june_hut
from insides import THICK, Room, model
from townsfolk import FRONT, HEAD, HIP, TORSO, arm, body, eyes, head_of, legs, skull, townsperson

GROUP = "inside-shut-beach"
FRAME = "woodPale"


def beach(name, variants=1):
    return model(name, GROUP, variants=variants)


# --- The room: sand, a sea wall behind it, and nothing before it but the sea --------------------


def sand(m, room, outline, y, free):
    """Raked every morning, in lines, for nobody."""
    # Down to where the sea begins and no further: a slab over the whole floor would bury the water.
    shore = room.pools["sea"][1][:6]
    m.land(outline[:2] + shore[::-1], y, y - 0.3).paint("sand")
    for i in range(11):
        z = -8.2 + i * 1.02
        for x0 in range(-13, 14, 2):
            x = x0 + (i % 2) * 0.9
            if free(x - 0.7, z) and free(x + 0.7, z + 0.2) and abs(x) < 13:
                m.box(1.35, 0.03, 0.1).at(x, y, z + math.sin(x * 0.7) * 0.12).paint("lagoonSand")


def sea_wall(m, long, high, edge):
    """Low, white and pale blue, with a rail on it, a lamp that is out, and flags that are rolled up."""
    m.box(long + THICK, high * 0.62, THICK).at(0, 0, -THICK / 2).paint("ivoryLight")
    m.box(long + THICK, 0.24, 0.1).at(0, high * 0.3, 0.03).paint("paintBlue")
    m.box(long + THICK, 0.16, THICK + 0.24).at(0, high * 0.62, -THICK / 2).paint("ivoryWarm")
    count = max(2, round(long / 2))
    for i in range(count + 1):
        x = -long / 2 + 0.1 + i * (long - 0.2) / count
        m.box(0.12, 0.7, 0.12).at(x, high * 0.62 + 0.16, -0.2).paint("paintWhite")
    m.box(long, 0.1, 0.12).at(0, high * 0.62 + 0.84, -0.2).paint("clothTeal")
    # Sand has been blown up against its foot.
    for i in range(round(long / 3)):
        m.lathe([(0.8, 0), (0.5, 0.2), (0.05, 0.36)], 7).scale(1.5, 1, 0.6).at(-long / 2 + 1.6 + i * 3, 0, 0.1).paint("sand")


room = Room("shutBeachInside.json", "shut-beach", GROUP)
room.floor(sand, stub="ivoryLight", under="ivoryWarm", rim="lagoonSand", deep=0.9)
room.walls(sea_wall)


# --- What is shut, and in June is not --------------------------------------------------------


@beach("beach-hut", 6)
def hut(m, v):
    """The huts of the festival, 1, 2 and 2: with boards across the door, or with it open and a towel out."""
    which, is_open = v % 3, v >= 3
    june_hut(m, which)
    if not is_open:
        for y, turn in ((0.62, 9), (1.12, -8)):
            m.box(1.24, 0.17, 0.07).tilt(z=turn).at(0, y, 0.74).paint(FRAME)
            for s in (-1, 1):
                m.box(0.07, 0.07, 0.04).at(s * 0.48, y + 0.05 + s * math.sin(math.radians(turn)) * 0.48, 0.79).paint("iron")
        return
    m.box(0.66, 1.34, 0.05).at(0, 0.33, 0.68).paint("deepInk")
    m.box(0.06, 1.36, 0.66).turn(18).at(-0.42, 0.32, 1.0).paint("wall")
    m.box(0.36, 0.05, 0.3).at(0.02, 0.36, 0.62).paint("coralPink")


@beach("beach-stall", 2)
def stall(m, v):
    """The stall for ices: with its shutter down and a chain on it, or up, with an awning and three kinds."""
    m.box(3.2, 1.1, 1.7).paint("paintWhite")
    for i in range(8):
        m.box(0.2, 0.86, 0.05).at(-1.4 + i * 0.4, 0.12, 0.85).paint("clothTeal")
    m.box(3.4, 0.1, 1.95).at(0, 1.1, 0.02).paint(FRAME)
    for x in (-1.54, 1.54):
        for z in (-0.78, 0.78):
            m.box(0.14, 1.3, 0.14).at(x, 1.18, z).paint("paintWhite")
    m.box(3.2, 1.3, 0.1).at(0, 1.18, -0.78).paint("wallBlue")
    m.prism(3.7, 0.7, 2.1).at(0, 2.46, 0).paint("canvasRed")
    # An ice as tall as a child, on the ridge.
    m.cone(0.3, 0.8, 7).tilt(x=180).at(0, 3.9, 0).paint("crate")
    m.ball(0.36, 1).at(0, 3.8, 0).paint("coralPink")
    if v == 0:
        for i in range(7):
            m.box(2.96, 0.17, 0.08).at(0, 1.2 + i * 0.18, 0.8).paint("ivoryDark" if i % 2 else "ivoryLight")
        m.box(3.0, 0.08, 0.06).tilt(z=20).at(0, 1.7, 0.88).paint("iron")
        m.box(3.0, 0.08, 0.06).tilt(z=-20).at(0, 1.7, 0.9).paint("iron")
        m.box(0.3, 0.3, 0.12).at(0, 1.6, 0.94).paint("brass")
        m.box(0.94, 0.4, 0.05).tilt(z=-5).at(-0.86, 1.24, 0.92).paint("paintWhite")
        m.box(0.7, 0.1, 0.03).tilt(z=-5).at(-0.86, 1.4, 0.96).paint("paintRed")
        m.stands(3.4, 1.9)
        return
    for i in range(8):
        x = -1.61 + i * 0.46
        m.loft([
            [(x, 2.4, 0.8), (x + 0.46, 2.4, 0.8), (x + 0.46, 2.05, 1.7), (x, 2.05, 1.7)],
            [(x, 2.47, 0.8), (x + 0.46, 2.47, 0.8), (x + 0.46, 2.12, 1.7), (x, 2.12, 1.7)],
        ]).paint("paintRed" if i % 2 else "paintWhite")
    for x, scoop in ((-0.8, "coralPink"), (0, "poolMint"), (0.8, "sunGold")):
        m.cylinder(0.24, 0.24, 8).at(x, 1.2, 0.3).paint("fishSilver")
        m.ball(0.22, 1).at(x, 1.36, 0.3).paint(scoop)
    m.box(0.2, 0.24, 0.2).at(1.2, 1.9, 0.5).paint("lantern").use("lamp")
    m.light(1.2, 1.9, 0.7)
    m.stands(3.4, 1.9)


@beach("beach-chairs", 2)
def chairs(m, v):
    """Deck-chairs, folded and stacked, tied up with a rope: twenty in each, and somebody has counted."""
    pairs = (("clothTeal", "paintWhite"), ("paintRed", "paintWhite"), ("sunGold", "fishBlue"))
    for k in range(7 - v):
        pair = pairs[(k + v) % 3]
        with m.group() as one:
            for x in (-0.44, 0.44):
                m.box(0.09, 0.09, 1.5).at(x, 0, 0).paint(FRAME)
            for i in range(4):
                m.box(0.2, 0.08, 1.24).at(-0.3 + i * 0.2, 0.03, 0).paint(pair[i % 2])
        one.turn((k * 7 % 5 - 2) * 2.4).at(0, k * 0.17, 0)
    top = (7 - v) * 0.17
    for s in (-1, 1):
        m.box(1.12, top + 0.06, 0.07).at(0, 0, s * 0.42).paint("rope")
    m.box(0.3, 0.1, 0.2).at(0.1, top + 0.02, 0.42).paint("rope")
    m.box(0.5, 0.04, 0.34).turn(12).at(-0.1, top + 0.02, -0.1).paint("paintWhite")
    m.stands(1.1, 1.6)


@beach("beach-parasols")
def parasols(m, v):
    """The parasols, furled, in a barrel."""
    m.cylinder(0.42, 0.8, 9, top=0.5).paint("barrel")
    m.lathe([(0.47, 0.24), (0.5, 0.32), (0.47, 0.4)], 9).paint("iron")
    for k, (x, z, colour) in enumerate(((-0.2, -0.14, "paintRed"), (0.2, -0.1, "sunGold"), (0.02, 0.2, "clothTeal"), (0.1, -0.26, "fishBlue"))):
        with m.group() as one:
            m.cylinder(0.05, 2.3, 5).paint("paintWhite")
            m.lathe([(0.07, 0.9), (0.18, 1.1), (0.06, 2.2)], 6).paint(colour)
            m.box(0.38, 0.07, 0.38).at(0, 1.3, 0).paint("paintWhite")
        one.tilt(x=z * 34, z=-x * 40).at(x, 0.1, z)
    m.stands(1.0)


@beach("beach-chair", 3)
def chair(m, v):
    """A deck-chair that is set out. The first has been oiled every day, and nobody may know."""
    june_chair(m, 0 if v == 0 else 1)
    if v == 0:
        m.box(0.5, 0.12, 0.26).at(0, 1.08, -0.42).paint("paintWhite")
        m.cylinder(0.08, 0.2, 7).at(0.68, 0, 0.1).paint("brass")
        m.cylinder(0.02, 0.14, 4).tilt(z=-30).at(0.68, 0.2, 0.1).paint("brass")


@beach("beach-parasol", 2)
def parasol(m, v):
    """One that is up, and looks as if it would never come down."""
    pair = (("clothTeal", "paintWhite"), ("paintRed", "paintWhite"))[v]
    m.cylinder(0.06, 2.3, 6).paint("paintWhite")
    fan_of(m, 1.4, 2.34, 1.86, 10, pair)
    m.ball(0.09, 1).at(0, 2.36, 0).paint(pair[0])
    m.lathe([(0.34, 0), (0.12, 0.14)], 8).paint("sand")
    m.stands(0.4)


@beach("beach-boats", 2)
def boats(m, v):
    """The pedal boat, shaped like a swan: under a sheet with its neck out, or in all its glory."""
    for s in (-1, 1):
        m.loft([[(s * 0.55 - 0.26, 0, z), (s * 0.55 + 0.26, 0, z), (s * 0.55 + 0.3 * w, 0.5, z), (s * 0.55 - 0.3 * w, 0.5, z)] for z, w in ((-1.4, 0.7), (0.9, 1), (1.5, 0.3))]).paint("paintWhite")
    m.box(1.5, 0.12, 2.2).at(0, 0.48, -0.2).paint("clothTeal")
    neck = [(0, 0.5, 1.0), (0, 1.1, 1.36), (0, 1.7, 1.2), (0, 2.1, 1.3)]
    m.loft([[(x - r, y, z), (x, y, z + r), (x + r, y, z), (x, y, z - r)] for (x, y, z), r in zip(neck, (0.3, 0.22, 0.17, 0.2))]).paint("paintWhite")
    m.box(0.32, 0.32, 0.5).at(0, 2.02, 1.4).paint("paintWhite")
    m.box(0.2, 0.12, 0.3).at(0, 2.06, 1.74).paint("coralOrange")
    for s in (-1, 1):
        # Asleep, or wide awake.
        m.box(0.03, 0.05 if v == 0 else 0.12, 0.12).at(s * 0.17, 2.2, 1.5).paint("eye")
    if v == 0:
        m.loft([
            [(-1.0, 0.2, -1.5), (1.0, 0.2, -1.5), (1.0, 0.2, 1.0), (-1.0, 0.2, 1.0)],
            [(-0.95, 0.75, -1.4), (0.95, 0.75, -1.4), (0.95, 0.75, 0.8), (-0.95, 0.75, 0.8)],
            [(-0.4, 1.25, -0.9), (0.4, 1.25, -0.9), (0.4, 1.15, 0.4), (-0.4, 1.15, 0.4)],
        ]).paint("canvas")
        m.box(2.06, 0.07, 0.07).at(0, 0.6, -0.4).paint("rope")
        for s in (-1, 1):
            m.box(0.3, 0.12, 0.2).at(s * 1.1, 0, -0.4).paint("rockLight")
    else:
        for s in (-1, 1):
            m.box(0.6, 0.5, 0.5).at(s * 0.36, 0.58, -0.7).paint("paintRed")
            m.loft([[(s * 0.8, 0.5, -1.3), (s * 0.8, 1.2, -1.5), (s * 0.86, 0.5, -1.3)], [(s * 0.8, 0.5, 0.5), (s * 0.8, 0.7, 0.5), (s * 0.86, 0.5, 0.5)]]).paint("paintWhite")
    m.stands(1.8, 3.0)


@beach("beach-notice", 3)
def notice(m, v):
    """The three notices, each painted by the same hand: a square one, a tall one, and an arrow at the sea."""
    if v == 2:
        m.box(0.13, 1.9, 0.13).paint("post")
        m.box(1.5, 0.72, 0.09).at(0, 1.1, 0.04).paint("paintWhite")
        for y, words in ((1.52, (0.3, 0.42)), (1.28, (0.2, 0.3, 0.4))):
            x = -(sum(words) + 0.1 * (len(words) - 1)) / 2
            for w in words:
                m.box(w, 0.12, 0.03).at(x + w / 2, y, 0.09).paint("clothNavy")
                x += w + 0.1
        m.box(0.7, 0.12, 0.09).at(0.1, 0.76, 0.05).paint("paintRed")
        m.loft([[(0.42, 0.62, z), (0.42, 1.02, z), (0.76, 0.82, z)] for z in (0.02, 0.1)]).paint("paintRed")
        m.stands(1.3, 0.4)
        return
    wide, high = ((1.9, 1.05), (1.15, 1.6))[v]
    for s in (-1, 1):
        m.box(0.13, 0.6 + high, 0.13).at(s * (wide / 2 - 0.12), 0, 0).paint("post")
    m.box(wide, high, 0.09).at(0, 0.55, 0.05).paint("paintWhite")
    m.box(wide + 0.1, 0.09, 0.14).at(0, 0.55 + high, 0.04).paint("paintRed")
    m.box(wide + 0.1, 0.09, 0.14).at(0, 0.5, 0.04).paint("paintRed")
    rows = ((1.28, (0.5, 0.62), "paintRed"), (1.02, (0.34, 0.5), "clothNavy"), (0.76, (0.2, 0.24, 0.3), "clothNavy")) if v == 0 else (
        (1.82, (0.24, 0.5), "clothNavy"), (1.46, (0.24, 0.42), "clothNavy"), (1.1, (0.24, 0.56), "clothNavy"), (0.76, (0.6,), "paintRed"))
    for y, words, colour in rows:
        x = -(sum(words) + 0.1 * (len(words) - 1)) / 2
        for w in words:
            m.box(w, 0.15, 0.03).at(x + w / 2, y, 0.1).paint(colour)
            x += w + 0.1
    m.stands(wide, 0.4)


@beach("beach-gull")
def gull(m, v):
    """A gull that has come for the ices, eleven months early, and has brought its own spoon."""
    m.ball(0.3, 1).scale(0.8, 0.8, 1.3).at(0, 0.2, 0).paint("paintWhite")
    m.box(0.34, 0.12, 0.6).at(0, 0.5, -0.12).paint("clothGrey")
    m.ball(0.19, 1).at(0, 0.58, 0.28).paint("paintWhite")
    m.box(0.1, 0.08, 0.24).at(0, 0.72, 0.5).paint("sunGold")
    for s in (-1, 1):
        m.box(0.05, 0.07, 0.05).at(s * 0.12, 0.82, 0.42).paint("eye")
        m.box(0.05, 0.24, 0.05).at(s * 0.1, 0, 0).paint("coralOrange")
    m.box(0.06, 0.04, 0.5).turn(24).at(0.4, 0.02, 0.3).paint("fishSilver")
    m.box(0.16, 0.05, 0.2).turn(24).at(0.5, 0.02, 0.56).paint("fishSilver")
    m.stands(0.5, 0.7)


# --- He who keeps it shut ------------------------------------------------------------------


@townsperson("desmond")
def desmond(m, v):
    """Desmond Flagg, beach attendant: white tunic, navy shorts, socks pulled up, a rolled-up flag under one arm."""
    legs(m, "skinMid", "eye", leg=0.18)
    m.box(0.52, 0.34, 0.36).at(0, HIP - 0.26, 0).paint("clothNavy")
    for s in (-1, 1):
        m.box(0.2, 0.3, 0.2).at(s * 0.12, 0.1, 0).paint("paintWhite")
        m.box(0.21, 0.05, 0.21).at(s * 0.12, 0.34, 0).paint("canvasRed")
    body(m, "paintWhite", width=0.54, depth=0.34, belt="clothNavy")
    neck = HIP + TORSO
    m.box(0.1, TORSO - 0.08, 0.02).at(0, HIP + 0.06, 0.18).paint("clothTeal")
    for x in (-0.25, 0.25):
        m.box(0.16, 0.06, 0.3).at(x, neck - 0.04, 0).paint("sunGold")
    # The medal is for keeping it shut. He has awarded it to himself, with a short speech.
    m.box(0.11, 0.11, 0.03).at(0.15, neck - 0.2, 0.18).paint("paintRed")
    m.box(0.11, 0.11, 0.04).at(0.15, neck - 0.32, 0.19).paint("brass")
    m.box(0.11, 0.08, 0.06).at(-0.1, neck - 0.26, 0.2).paint("brass")
    arm(m, 1, "paintWhite", "skinMid", width=0.54, forward=24, bend=70)
    with m.group() as rolled:
        m.cylinder(0.04, 1.3, 5).paint(FRAME)
        m.cylinder(0.1, 0.8, 7).at(0, 0.42, 0).paint("canvasRed")
    rolled.tilt(x=74).at(0.36, HIP + 0.3, -0.5)
    # The other hand is up: that is far enough.
    arm(m, -1, "paintWhite", "skinMid", width=0.54, forward=78, out=6, bend=8)


@head_of("desmond")
def desmond_head(m, v):
    skull(m, "skinMid")
    eyes(m, y=0.26, height=0.07)
    m.box(0.1, 0.12, 0.09).at(0, 0.13, FRONT + 0.03).paint("coralPink")
    m.box(0.34, 0.07, 0.07).at(0, 0.07, FRONT + 0.01).paint("hairGrey")
    for x in (-0.19, 0.19):
        m.box(0.08, 0.1, 0.06).at(x, 0.09, FRONT + 0.01).paint("hairGrey")
    m.box(HEAD + 0.02, 0.18, 0.1).at(0, 0.16, -0.18).paint("hairGrey")
    m.box(HEAD + 0.03, 0.1, 0.45).at(0, 0.4, 0).paint("clothNavy")
    m.cylinder(0.33, 0.13, 9).at(0, 0.48, 0).paint("paintWhite")
    m.box(0.42, 0.05, 0.22).at(0, 0.39, 0.3).paint("eye")
    m.box(0.12, 0.11, 0.04).at(0, 0.44, 0.24).paint("sunGold")
