"""
Stopclock (task 4.6): the top of a clock tower that lay down in the sea and
looks at the sky. Its face is a ring of white enamel to walk on, with still
water where the middle was, and its belfry sticks out behind twelve.

Everything on the dial is laid out as a clock is, twelve at -z and three at +x,
and then turned by 45 degrees, so that it reads upright on the screen of the
first camera. Its outlines are in packages/content/src/places/stopclock.json.
The hands and the wheels under the water are the page's to turn
(apps/client/src/isles/ClockFace.ts).
"""

import math

from kit import model
from near_kit import ring, shapes
from place_kettle_rock import hoop
from rods import grip, reel, ring_on, rod, shaft

_SHAPE = shapes("stopclock")
GROUP = "islet-stopclock"
FACE = 0.6
OUTER, INNER = _SHAPE["dial"]["outer"], _SHAPE["dial"]["inner"]
HALF, BACK = _SHAPE["dial"]["half"], _SHAPE["dial"]["back"]
NUMERALS = ("XII", "I", "II", "III", "IIII", "V", "VI", "VII", "VIII", "IX", "X", "XI")


def clock(name, variants=1, sits="ground"):
    return model(name, GROUP, variants=variants, sits=sits)


def _numeral(m, text, radius, angle, high=1.15):
    """A number painted on the enamel, its foot to the middle as on any clock."""
    wide = {"I": 0.3, "V": 0.72, "X": 0.72}
    across = sum(wide[c] for c in text)
    with m.group() as whole:
        x = -across / 2
        for c in text:
            mid = x + wide[c] / 2
            if c == "I":
                m.box(0.16, 0.035, high).at(mid, FACE + 0.01, 0).paint("inkIndigo")
            elif c == "V":
                m.box(0.17, 0.035, high).turn(-14).at(mid - 0.15, FACE + 0.01, 0).paint("inkIndigo")
                m.box(0.09, 0.034, high).turn(14).at(mid + 0.15, FACE + 0.01, 0).paint("inkIndigo")
            else:
                m.box(0.17, 0.035, high * 1.04).turn(26).at(mid, FACE + 0.01, 0).paint("inkIndigo")
                m.box(0.09, 0.036, high * 1.04).turn(-26).at(mid, FACE + 0.01, 0).paint("inkIndigo")
            x += wide[c]
        for z in (-high / 2, high / 2):
            m.box(across - 0.04, 0.03, 0.08).at(0, FACE + 0.01, z).paint("inkIndigo")
    whole.turn(-angle).at(radius * math.sin(math.radians(angle)), 0, -radius * math.cos(math.radians(angle)))


@clock("isle-stopclock", sits="water")
def isle_stopclock(m, v):
    # The stone of the tower, going down out of sight, and what it lay down on.
    m.land(m.uneven(ring(10.4, 20), 9, 0.4), -2.2, -5.5, 2.5).paint("dropRock")
    m.land(m.uneven(ring(17.0, 18), 9, 0.8), -4.6, -7.5, 8).paint("dropRock")
    with m.group() as dial:
        at = math.pi / 48
        # The drum of the tower's end: two courses of pale stone and a moulding.
        hoop(m, INNER - 0.1, OUTER + 0.1, -2.4, -0.25, 24, ("ivoryWet", "ivoryShade"), spread=0.25, turn=at)
        hoop(m, INNER - 0.1, OUTER + 0.02, -0.3, FACE - 0.12, 24, ("ivoryCool", "ivoryWarm", "ivory"), turn=at)
        # The enamel, in segments, with a hairline between them, and a chip or two.
        hoop(m, INNER + 0.22, OUTER - 0.3, FACE - 0.14, FACE, 48, ("porcelain",), turn=math.pi / 48)
        # Its rims, of brass gone green in places.
        hoop(m, OUTER - 0.36, OUTER + 0.14, FACE - 0.3, FACE + 0.13, 48, ("brass", "brass", "bronze", "brass", "sunGold"), turn=math.pi / 48)
        hoop(m, INNER - 0.06, INNER + 0.28, FACE - 0.6, FACE + 0.09, 40, ("brass", "sunGold", "brass", "bronze"), turn=math.pi / 40)
        # A mark for every minute, and a brass stud for every fifth.
        for i in range(60):
            a = i / 60 * math.tau
            r = OUTER - 0.62
            if i % 5 == 0:
                m.cylinder(0.13, 0.06, 6).at(r * math.sin(a), FACE - 0.01, -r * math.cos(a)).paint("sunGold")
            else:
                m.box(0.07, 0.03, 0.26).turn(-i * 6).at(r * math.sin(a), FACE - 0.005, -r * math.cos(a)).paint("inkIndigo")
        for i, text in enumerate(NUMERALS):
            _numeral(m, text, 7.05, i * 30)
        # Where the enamel has gone, stone shows, and something grows.
        for angle, r, size in ((52, 7.9, 0.5), (137, 6.2, 0.42), (222, 7.7, 0.55), (287, 6.1, 0.4)):
            a = math.radians(angle)
            chip = m.uneven([(r * math.sin(a) + size * px, -r * math.cos(a) + size * pz) for px, pz in ring(1, 7, angle)], 9, 0.1)
            m.land(chip, FACE + 0.012, FACE - 0.1).paint("ivoryShade")
            m.ball(0.17, 1).scale(1.3, 0.6, 1).at(r * math.sin(a), FACE - 0.04, -r * math.cos(a) + 0.1).paint("fenMossSun").use("leaves")
        # The side of the belfry, which is a floor now: courses of stone, and a sill round it.
        z0, z1 = -BACK, -math.sqrt(OUTER * OUTER - HALF * HALF)
        m.box(HALF * 2 + 0.24, 3.2, z1 - z0 + 0.9).at(0, FACE - 3.32, (z0 + z1) / 2 + 0.33).paint("ivoryShade")
        for i in range(4):
            deep = (BACK - OUTER) / 4 + 0.02
            for k in range(5):
                wide = HALF * 2 / 5
                m.box(wide - 0.06, 0.2, deep - 0.05).at(
                    -HALF + wide * (k + 0.5) + (0.24 if i % 2 else -0.24) * (0 < k < 4), FACE - 0.2, -OUTER - deep * (i + 0.5) + 0.02
                ).paint(("ivoryLight", "ivoryWarm", "ivory", "ivoryCool")[(i * 3 + k * 2) % 4])
        for side in (-1, 1):
            m.box(0.34, 0.24, BACK - 7.2).at(side * (HALF - 0.06), FACE - 0.02, -(BACK + 7.2) / 2).paint("ivoryCool")
        # Its two tall windows, that look down into the dark: you walk over the louvres.
        for side in (-1, 1):
            m.box(1.5, 0.04, 1.9).at(side * 3.1, FACE - 0.005, -11.0).paint("inkIndigo")
            for i in range(5):
                m.box(1.4, 0.07, 0.16).at(side * 3.1, FACE - 0.005, -11.76 + i * 0.38).paint("bronze" if i % 2 else "bronzeDark")
        # The dome beyond it, on its side in the sea, and the spire with its cock.
        rings = []
        sides = 14
        for z, r in ((-BACK, 4.3), (-BACK - 0.5, 4.5), (-BACK - 1.3, 4.1), (-BACK - 2.2, 3.1), (-BACK - 2.9, 1.7), (-BACK - 3.15, 0.5)):
            rings.append([(r * math.cos((k + 0.5) / sides * math.tau), -0.9 + r * 0.92 * math.sin((k + 0.5) / sides * math.tau), z) for k in range(sides)])
        for i, (a, b) in enumerate(zip(rings, rings[1:])):
            m.loft([a, b]).paint("ivoryWarm" if i == 0 else ("bronze" if i % 2 else "bronzeDark"))
        for i in range(3):
            m.cylinder(0.34 - i * 0.09, 0.55, 7, top=0.27 - i * 0.09).tilt(x=-62).at(0, 0.7 + i * 0.24, -BACK - 2.5 - i * 0.44).paint("brass" if i % 2 else "sunGold")
    dial.turn(45)


@clock("clock-post")
def clock_post(m, v):
    """What the hands turn on, in the middle of the water: a brass post with a rose on it."""
    m.lathe([(0.75, -0.2), (0.6, 0.2), (0.42, 0.5), (0.42, 1.0)], 10).paint("bronzeDark")
    m.lathe([(0.52, 0.66), (0.52, 0.78)], 10).paint("sunGold")
    m.cylinder(0.24, 0.4, 8).at(0, 1.0, 0).paint("brass")
    m.ball(0.2, 1).at(0, 1.32, 0).paint("sunGold")


@clock("clock-hand", variants=2)
def clock_hand(m, v):
    """The short hand and the long one, lying out from the post to -z, over the water."""
    long, wide = ((5.1, 0.5), (7.6, 0.34))[v]
    y = (0.68, 0.84)[v]
    m.cylinder(0.5, 0.12, 12).at(0, y, 0).paint("clothNavy")
    m.box(wide, 0.12, long * 0.62).at(0, y, -long * 0.31 - 0.3).paint("clothNavy")
    m.box(wide * 0.36, 0.14, long * 0.6).at(0, y, -long * 0.31 - 0.3).paint("inkIndigo")
    # Its tail, and the pierced part near the end, like a leaf.
    m.box(wide * 0.9, 0.12, 1.1).at(0, y, 0.9).paint("clothNavy")
    m.cylinder(0.3, 0.12, 8).at(0, y, 1.5).paint("clothNavy")
    z = -long * 0.62 - 0.3
    size = 0.62 if v == 0 else 0.42
    for side in (-1, 1):
        m.loft([[(0, y, z + 0.1)] * 4, [(side * size, y, z - size), (side * size, y + 0.12, z - size), (side * size * 0.5, y + 0.12, z - size), (side * size * 0.5, y, z - size)], [(0, y, z - size * 2.1)] * 4]).paint("clothNavy")
    m.cylinder(size * 0.42, 0.14, 8).at(0, y, z - size).paint("sunGold")
    m.loft([[(-wide * 0.6, y, z - size * 1.9), (wide * 0.6, y, z - size * 1.9), (wide * 0.6, y + 0.12, z - size * 1.9), (-wide * 0.6, y + 0.12, z - size * 1.9)], [(0, y + 0.06, -long)] * 4]).paint("clothNavy")


@clock("clock-cog", variants=3, sits="water")
def clock_cog(m, v):
    """A wheel of the works, lying under the water: great, middling and small."""
    radius, teeth, spokes = ((2.5, 20, 5), (1.55, 14, 4), (0.95, 10, 4))[v]
    colour, light = (("bronzeDark", "bronze"), ("brass", "sunGold"), ("bronze", "brass"))[v]
    y = -0.24
    hoop(m, radius - 0.42, radius, y, y + 0.16, teeth, (colour, light), turn=0)
    for i in range(teeth):
        a = (i + 0.5) / teeth * math.tau
        m.box(0.2, 0.15, 0.3).turn(-math.degrees(a) + 90).at((radius + 0.1) * math.cos(a), y, (radius + 0.1) * math.sin(a)).paint(light if i % 2 else colour)
    for i in range(spokes):
        m.box(0.2, 0.13, radius - 0.2).turn(i * 360 / spokes).at(
            (radius - 0.2) / 2 * math.sin(i / spokes * math.tau), y + 0.01, (radius - 0.2) / 2 * math.cos(i / spokes * math.tau)
        ).paint(colour)
    m.cylinder(0.34, 0.3, 9).at(0, y, 0).paint(light)
    m.cylinder(0.12, 0.42, 7).at(0, y, 0).paint("clothNavy")


@clock("clock-crank")
def clock_crank(m, v):
    """The setting wheel: a brass wheel as high as a person, on a frame, with a handle and a little dial of its own."""
    m.box(1.9, 0.16, 1.2).paint("post")
    for x in (-0.7, 0.7):
        m.box(0.2, 1.5, 0.24).at(x, 0.1, -0.1).paint("clothNavy")
        m.box(0.26, 0.12, 0.9).at(x, 0.12, 0).paint("clothNavy")
    m.box(1.7, 0.2, 0.3).at(0, 1.5, -0.1).paint("clothNavy")
    with m.group() as wheel:
        for i in range(12):
            a, b = i / 12 * math.tau, (i + 1) / 12 * math.tau
            corner = lambda angle, r, y: (r * math.cos(angle), y, r * math.sin(angle))
            m.loft([[corner(a, 0.6, 0), corner(b, 0.6, 0), corner(b, 0.76, 0), corner(a, 0.76, 0)], [corner(a, 0.6, 0.13), corner(b, 0.6, 0.13), corner(b, 0.76, 0.13), corner(a, 0.76, 0.13)]]).paint("sunGold" if i % 2 else "brass")
            m.box(0.14, 0.12, 0.12).turn(-math.degrees((a + b) / 2)).at(0.8 * math.cos((a + b) / 2), 0, 0.8 * math.sin((a + b) / 2)).paint("brass")
        for i in range(3):
            m.box(1.3, 0.09, 0.12).turn(i * 60).at(0, 0.02, 0).paint("brass")
        m.cylinder(0.16, 0.2, 8).paint("sunGold")
        m.cylinder(0.06, 0.34, 6).at(0.46, 0.1, 0.3).paint("canvasRed")
    wheel.tilt(x=90).at(0, 0.92, 0.12)
    # The dial over it that says what the big one will.
    with m.group() as dial:
        m.cylinder(0.34, 0.08, 12).paint("brass")
        m.cylinder(0.28, 0.03, 12).at(0, 0.07, 0).paint("porcelain")
        m.box(0.05, 0.03, 0.22).at(0, 0.1, -0.09).paint("inkIndigo")
        m.box(0.17, 0.03, 0.05).at(0.07, 0.1, 0).paint("inkIndigo")
    dial.tilt(x=70).at(0, 1.84, 0.0)


@clock("clock-bell")
def clock_bell(m, v):
    """The hour bell, on its side where it rolled to, with a cushion and a book in its mouth."""
    with m.group() as bell:
        for (r0, y0), (r1, y1), colour in (
            ((1.12, 0.0), (0.98, 0.22), "bronze"), ((0.98, 0.22), (0.78, 0.9), "bronzeDark"), ((0.78, 0.9), (0.68, 1.35), "bronze"), ((0.68, 1.35), (0.3, 1.62), "bronzeDark"),
        ):
            m.lathe([(r0, y0), (r1, y1)], 12).paint(colour)
        m.lathe([(1.0, 0.24), (0.99, 0.32)], 12).paint("brass")
        m.cylinder(0.9, 0.03, 12).at(0, -0.02, 0).paint("voidBlack")
        m.box(0.3, 0.34, 0.16).at(0, 1.58, 0).paint("bronze")
    bell.tilt(x=82).at(0, 0.98, -0.5)
    m.box(1.0, 0.18, 0.55).at(0, 0, 0.62).paint("canvasRed")
    m.box(0.34, 0.07, 0.26).at(0.2, 0.18, 0.66).turn(18).paint("canvasBlue")
    for side in (-1, 1):
        m.rock(0.3).at(side * 0.9, 0, -0.2).paint("ivoryShade")


@clock("clock-shelf")
def clock_shelf(m, v):
    """A table of clocks in for mending. No two agree."""
    m.box(2.1, 0.08, 0.8).at(0, 0.66, 0).paint("woodPale")
    for x in (-0.94, 0.94):
        for z in (-0.3, 0.3):
            m.box(0.1, 0.66, 0.1).at(x, 0, z).paint("plankDark")
    m.box(1.9, 0.06, 0.6).at(0, 0.2, 0).paint("plankDark")

    def face(x, y, z, r, turn):
        with m.group() as dial:
            m.cylinder(r, 0.05, 10).paint("porcelain")
            m.box(0.03, 0.03, r * 0.8).turn(turn).at(math.sin(math.radians(turn)) * r * 0.4, 0.04, math.cos(math.radians(turn)) * r * 0.4).paint("eye")
            m.box(0.03, 0.03, r * 0.55).turn(turn * 2.3).at(math.sin(math.radians(turn * 2.3)) * r * 0.27, 0.04, math.cos(math.radians(turn * 2.3)) * r * 0.27).paint("eye")
        dial.tilt(x=90).at(x, y, z)

    # An alarm clock, a carriage clock, a round one, and a wooden house for a cuckoo.
    m.cylinder(0.19, 0.14, 10).tilt(x=90).at(-0.76, 0.98, 0.0).paint("coralRed")
    face(-0.76, 0.98, 0.14, 0.16, 40)
    for x in (-0.86, -0.66):
        m.ball(0.07).at(x, 1.13, 0.06).paint("brass")
        m.box(0.04, 0.08, 0.04).at(x, 0.74, 0.06).paint("brass")
    m.box(0.36, 0.44, 0.24).at(-0.24, 0.74, 0).paint("brass")
    m.box(0.2, 0.05, 0.05).at(-0.24, 1.2, 0).paint("sunGold")
    face(-0.24, 0.98, 0.12, 0.13, 150)
    with m.group() as house:
        m.box(0.44, 0.44, 0.3).paint("trunk")
        m.prism(0.62, 0.26, 0.4).at(0, 0.42, 0).paint("canvasRed")
        m.box(0.14, 0.13, 0.03).at(0, 0.34, 0.16).paint("eye")
        m.box(0.08, 0.08, 0.14).at(0, 0.36, 0.2).paint("coralYellow")
    house.at(0.36, 0.74, 0)
    face(0.36, 0.92, 0.16, 0.12, 260)
    m.lathe([(0.13, 0), (0.1, 0.04), (0.1, 0.16)], 8).at(0.84, 0.74, 0.14).paint("canvasBlue")
    m.box(0.3, 0.02, 0.1).at(0.74, 0.74, -0.2).turn(30).paint("iron")


@clock("tall-clock")
def tall_clock(m, v):
    """A long-case clock that somebody stood up straight again, facing the sea."""
    m.box(0.74, 0.3, 0.5).paint("trunk")
    m.box(0.58, 1.3, 0.4).at(0, 0.3, 0).paint("door")
    m.box(0.36, 0.95, 0.04).at(0, 0.46, 0.2).paint("windowLit").use("window")
    m.box(0.05, 0.6, 0.03).at(0.05, 0.66, 0.225).tilt(z=8).paint("brass")
    m.cylinder(0.11, 0.04, 8).tilt(x=90).at(0.1, 0.62, 0.225).paint("sunGold")
    m.box(0.78, 0.7, 0.5).at(0, 1.6, 0).paint("trunk")
    m.prism(0.92, 0.3, 0.56).at(0, 2.3, 0).paint("door")
    m.ball(0.1).at(0, 2.55, 0).paint("sunGold")
    with m.group() as dial:
        m.cylinder(0.28, 0.05, 12).paint("porcelain")
        m.box(0.04, 0.03, 0.2).at(0, 0.04, -0.08).paint("eye")
        m.box(0.04, 0.03, 0.24).turn(120).at(0.08, 0.04, 0.05).paint("eye")
    dial.tilt(x=90).at(0, 1.96, 0.25)
    m.light(0, 1.0, 0.24)


# --- What was lost off it, where it washed up -----------------------------------------------------


@model("lost-hour-hand", "quests")
def lost_hour_hand(m, v):
    """The short hand, stuck upright in the sand like a spear."""
    m.lathe([(0.62, 0), (0.42, 0.1), (0.2, 0.16)], 9).paint("sand")
    with m.group() as hand:
        m.box(0.24, 1.7, 0.1).paint("clothNavy")
        m.box(0.1, 1.6, 0.13).paint("inkIndigo")
        for side in (-1, 1):
            m.box(0.12, 0.62, 0.1).tilt(z=side * 38).at(side * 0.02, 1.6, 0).paint("clothNavy")
        m.cylinder(0.15, 0.14, 8).tilt(x=90).at(0, 1.84, -0.07).paint("sunGold")
        m.pyramid(0.26, 0.42, 0.1).at(0, 2.0, 0).paint("clothNavy")
    hand.tilt(z=12, x=-6)
    m.box(0.5, 0.06, 0.1).at(-0.14, 0.95, 0.06).paint("fenMoss")


@model("lost-minute-hand", "quests")
def lost_minute_hand(m, v):
    """The long hand, laid across two stones for somebody to dry their boots on."""
    for x in (-0.95, 0.95):
        m.rock(0.36).at(x, 0, 0).paint("clothGrey")
    m.box(2.7, 0.1, 0.2).at(0, 0.34, 0).paint("clothNavy")
    m.box(2.5, 0.13, 0.08).at(0, 0.335, 0).paint("inkIndigo")
    m.cylinder(0.2, 0.12, 8).at(1.25, 0.33, 0).paint("clothNavy")
    m.cylinder(0.13, 0.15, 8).at(-1.0, 0.33, 0).paint("sunGold")
    m.pyramid(0.2, 0.5, 0.1).tilt(z=90).at(-1.3, 0.39, 0).paint("clothNavy")
    for x in (-0.2, 0.24):
        m.box(0.2, 0.3, 0.2).at(x, 0.44, 0).paint("door")
        m.box(0.2, 0.12, 0.34).at(x, 0.44, 0.07).paint("trunk")


@model("lost-clock-key", "quests")
def lost_clock_key(m, v):
    """The winding key, as long as an arm, propped on a stone among the flowers."""
    m.rock(0.42).at(-0.1, 0, -0.24).paint("rockLight")
    with m.group() as key:
        m.cylinder(0.07, 0.95, 7).paint("brass")
        m.box(0.2, 0.22, 0.14).at(0, -0.02, 0).paint("brass")
        for side in (-1, 1):
            m.cylinder(0.24, 0.09, 9).tilt(x=90).at(side * 0.22, 1.08, -0.045).paint("sunGold")
            m.cylinder(0.11, 0.1, 8).tilt(x=90).at(side * 0.22, 1.08, -0.05).paint("grassDark")
    key.tilt(x=-32).at(0, 0.04, 0.34)


# --- What Stopclock gives to keep ---------------------------------------------------------------


@model("bobber-cuckoo", "bobbers", variants=2, sits="water")
def cuckoo(m, v):
    """A cuckoo clock on a cork. From a bite on, the door is open and the bird is out."""
    m.cylinder(0.24, 0.12, 9).at(0, -0.1, 0).paint("crate")
    m.box(0.3, 0.3, 0.22).at(0, 0.02, 0).paint("trunk")
    m.prism(0.46, 0.2, 0.32).at(0, 0.3, 0).paint("canvasRed")
    m.cylinder(0.085, 0.03, 8).tilt(x=90).at(0, 0.12, 0.11).paint("porcelain")
    m.box(0.02, 0.07, 0.02).at(0, 0.12, 0.15).paint("eye")
    for x in (-0.09, 0.09):
        m.box(0.03, 0.12, 0.03).at(x, -0.08, 0.13).paint("sunGold")
    if v == 0:
        m.box(0.11, 0.1, 0.03).at(0, 0.24, 0.12).paint("woodPale")
    else:
        m.box(0.11, 0.1, 0.02).at(0, 0.24, 0.11).paint("eye")
        m.box(0.05, 0.03, 0.16).at(0, 0.24, 0.18).paint("brass")
        m.box(0.11, 0.11, 0.12).at(0, 0.27, 0.28).paint("coralYellow")
        m.box(0.05, 0.04, 0.07).at(0, 0.3, 0.37).paint("coralOrange")
        m.box(0.03, 0.06, 0.03).at(0, 0.38, 0.27).paint("coralRed")


@rod("pendulum-rod")
def pendulum_rod(m, v):
    """A pendulum somebody has turned the right way up: a slim rod of brass and dark wood, its bob for a reel."""
    shaft(m, 0.054, 0.042, ["door", "brass", "door", "door"], pieces=8)
    grip(m, "clothNavy", 0.066)
    ring_on(m, 0.13, "sunGold", 0.082, 0.06)
    # The bob, broad and round, hung where the reel is.
    with m.group() as bob:
        m.lathe([(0.02, -0.07), (0.16, -0.03), (0.19, 0.0), (0.16, 0.03), (0.02, 0.07)], 12).paint("sunGold")
        m.cylinder(0.07, 0.17, 8).at(0, -0.085, 0).paint("brass")
    bob.tilt(z=90).at(0, -0.21, 0.3)
    m.box(0.04, 0.2, 0.05).at(0, -0.16, 0.3).paint("brass")
    # A small white dial at the hand, stopped at ten past ten.
    with m.group() as dial:
        m.cylinder(0.1, 0.04, 10).paint("brass")
        m.cylinder(0.08, 0.02, 10).at(0, 0.035, 0).paint("porcelain")
        for turn in (-55, 55):
            m.box(0.018, 0.015, 0.06).turn(-turn).at(0.026 * (1 if turn > 0 else -1), 0.05, 0.02).paint("eye")
    dial.at(0, 0.06, 0.0)
    for z in (0.78, 1.18, 1.55):
        ring_on(m, z, "sunGold", 0.062, 0.05)
    reel(m, "brass", "door", 0.05, 0.3, -0.21)
