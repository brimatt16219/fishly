"""
The festivals (tasks 5.53 and 5.124): what is laid over Lanternquay while one is on,
and what is kept from it. The pack `festival` is fetched only while one lasts. Where
everything stands is in packages/content/src/festivalDress.ts. The line of flags is
for all of them; the rest is for Shut Till June, whose people have read about beaches.
"""

import math

from aquarium import decor
from bobbers import bobber
from character import TOP, hat, back
from kit import model
from townsfolk import FRONT, HEAD, HIP, TORSO, arm, body, eyes, legs, skull

FLAGS = ("paintRed", "sunGold", "paintWhite", "fishBlue", "coralPink")


def dress(name, variants=1):
    return model(name, "festival", variants)


def fan_of(m, radius, high, low, stripes, colours):
    """A round cover in stripes, from its middle down to its edge."""
    for i in range(stripes):
        a, b = (math.tau * (i + k) / stripes for k in (0, 1))
        ends = [(math.sin(t) * radius, low, math.cos(t) * radius) for t in (a, b)]
        rise = 0.05
        m.loft([
            [(0, high, 0), *ends],
            [(0, high + rise, 0), *((x, y + rise, z) for x, y, z in ends)],
        ]).paint(colours[i % len(colours)])


@dress("bunting-line")
def bunting_line(m, v):
    """Two painted poles four metres apart with flags on a rope, and three lamps for the evening."""
    reach, high, sag = 2.0, 3.0, 0.5
    for x in (-reach, reach):
        m.cylinder(0.14, 0.1, 6).at(x, 0, 0).paint("rockDark")
        for i in range(4):
            m.cylinder(0.075, high / 4, 6).at(x, i * high / 4, 0).paint("paintWhite" if i % 2 else "paintRed")
        m.ball(0.12, 1).at(x, high - 0.04, 0).paint("sunGold")
    hang = lambda x: high - 0.1 - sag * (1 - (x / reach) ** 2)
    half = 0.03
    m.loft([
        [(x, y - half, -half), (x, y + half, -half), (x, y + half, half), (x, y - half, half)]
        for x, y in ((-reach + reach * i / 3, hang(-reach + reach * i / 3)) for i in range(7))
    ]).paint("rope")
    for i in range(10):
        x = -1.8 + i * 0.4
        y = hang(x) - 0.02
        flag = lambda z: [(x - 0.15, y, z), (x + 0.15, y, z), (x, y - 0.36, z)]
        m.loft([flag(-0.02), flag(0.02)]).paint(FLAGS[i % 5])
    for x in (-1.2, 0, 1.2):
        y = hang(x)
        m.box(0.2, 0.05, 0.2).at(x, y - 0.42, 0.04).paint("iron")
        m.box(0.18, 0.2, 0.18).at(x, y - 0.61, 0.04).paint("lantern").use("lamp")
    m.light(0, high - sag - 0.6, 0)


@dress("june-parasol", 3)
def june_parasol(m, v):
    """In the sand, leaning a little from the sun. The third was put up inside out."""
    pair = (("paintRed", "paintWhite"), ("sunGold", "paintWhite"), ("clothTeal", "paintWhite"))[v]
    with m.group() as whole:
        m.cylinder(0.05, 2.1, 6).paint("paintWhite")
        if v == 2:
            fan_of(m, 1.15, 1.75, 2.15, 10, pair)
        else:
            fan_of(m, 1.25, 2.12, 1.72, 10, pair)
        m.ball(0.08, 1).at(0, 2.12, 0).paint(pair[0])
    whole.tilt(z=8, x=4)
    m.lathe([(0.3, 0), (0.12, 0.12)], 8).paint("sand")
    m.stands()


@dress("june-chair", 3)
def june_chair(m, v):
    """A deckchair in stripes. The third fell shut on somebody, who has left."""
    pair = (("clothTeal", "paintWhite"), ("paintRed", "paintWhite"), ("sunGold", "fishBlue"))[v]
    frame = "woodPale"
    if v == 2:
        with m.group() as flat:
            for x in (-0.36, 0.36):
                m.box(0.07, 0.08, 1.3).at(x, 0.02, 0).paint(frame)
            for i in range(5):
                m.box(0.13, 0.05, 1.05).at(-0.26 + i * 0.13, 0.08, 0).paint(pair[i % 2])
            m.box(0.8, 0.08, 0.07).at(0, 0.05, 0.62).paint(frame)
            m.box(0.8, 0.08, 0.07).at(0, 0.05, -0.62).paint(frame)
        flat.turn(14)
        # One sandal, where they stood.
        m.box(0.13, 0.05, 0.3).turn(-20).at(0.7, 0.01, 0.4).paint("coralPink")
        m.stands(0.8, 1.2)
        return
    for x in (-0.38, 0.38):
        m.box(0.07, 1.5, 0.07).tilt(x=-40).at(x, 0, 0.45).paint(frame)
        m.box(0.07, 0.95, 0.07).tilt(x=48).at(x, 0, -0.42).paint(frame)
    m.box(0.84, 0.07, 0.07).at(0, 1.12, -0.5).paint(frame)
    m.box(0.84, 0.07, 0.07).at(0, 0.28, 0.42).paint(frame)
    # The cloth hangs from the bar at the back to the one in front.
    line = [(1.16, -0.5), (0.68, -0.24), (0.36, 0.06), (0.33, 0.42)]
    for i in range(5):
        x0 = -0.325 + i * 0.13
        m.loft([
            [(x0, y, z), (x0 + 0.13, y, z), (x0 + 0.13, y + 0.05, z + 0.02), (x0, y + 0.05, z + 0.02)]
            for y, z in line
        ]).paint(pair[i % 2])
    m.stands(0.9, 1.0)


@dress("june-towel", 3)
def june_towel(m, v):
    """Laid out with a ruler: a book on it, a hat, or a kipper that is sunbathing."""
    pair = (("fishBlue", "paintWhite"), ("coralPink", "paintWhite"), ("clothTeal", "sunGold"))[v]
    for i in range(7):
        m.box(0.8, 0.05, 0.24).at(0, 0.01, -0.72 + i * 0.24).paint(pair[i % 2])
    if v == 0:
        m.box(0.3, 0.07, 0.24).turn(18).at(0.1, 0.05, -0.3).paint("paintRed")
        m.box(0.26, 0.03, 0.21).turn(18).at(0.1, 0.11, -0.3).paint("paintWhite")
    elif v == 1:
        m.cylinder(0.27, 0.05, 9).at(0, 0.05, -0.45).paint("rope")
        m.cylinder(0.15, 0.15, 8).at(0, 0.09, -0.45).paint("rope")
        m.cylinder(0.158, 0.05, 8).at(0, 0.1, -0.45).paint("paintRed")
    else:
        m.ball(0.2, 1).scale(0.8, 0.4, 2).at(0, 0.04, 0).paint("bronze")
        m.loft([
            [(0, y, -0.34), (-0.16, y, -0.58), (0.16, y, -0.58)] for y in (0.08, 0.13)
        ]).paint("bronzeDark")
        for x in (-0.07, 0.07):
            m.box(0.1, 0.05, 0.08).at(x, 0.17, 0.24).paint("eye")
        m.box(0.2, 0.03, 0.04).at(0, 0.2, 0.24).paint("eye")
    m.stands(0.8, 1.6)


@dress("june-hut", 3)
def june_hut(m, v):
    """A hut to change in, on short legs, with its door shut. Each has a number: 1, 2 and 2."""
    pair = (("fishBlue", "paintWhite"), ("paintRed", "paintWhite"), ("sunGold", "paintWhite"))[v]
    wide, deep, high = 1.5, 1.4, 1.75
    for x in (-0.6, 0.6):
        for z in (-0.55, 0.55):
            m.box(0.12, 0.25, 0.12).at(x, 0, z).paint("post")
    m.box(wide, 0.08, deep).at(0, 0.22, 0).paint("plank")
    for i in range(6):
        m.box(wide / 6, high, deep - 0.1).at(-wide / 2 + wide / 12 + i * wide / 6, 0.3, 0).paint(pair[i % 2])
    m.prism(wide + 0.02, 0.62, deep - 0.08).at(0, 0.3 + high, 0).paint(pair[1])
    for side in (-1, 1):
        m.box(1.12, 0.08, deep + 0.24).tilt(z=-side * 39).at(side * 0.42, 0.3 + high + 0.24, 0).paint(pair[0])
    # The door, its number, and a step.
    m.box(0.68, 1.36, 0.06).at(0, 0.32, deep / 2 - 0.04).paint("wall")
    m.box(0.07, 0.07, 0.07).at(0.24, 0.92, deep / 2).paint("brass")
    if v == 0:
        m.box(0.07, 0.3, 0.03).at(0, 1.22, deep / 2 - 0.01).paint(pair[0])
    else:
        for x, y, w, h in ((0, 1.46, 0.2, 0.06), (0.07, 1.34, 0.06, 0.14), (0, 1.31, 0.2, 0.06), (-0.07, 1.2, 0.06, 0.14), (0, 1.17, 0.2, 0.06)):
            m.box(w, h, 0.03).at(x, y, deep / 2 - 0.01).paint(pair[0])
    m.box(0.8, 0.12, 0.34).at(0, 0, deep / 2 + 0.16).paint("plankDark")
    # A towel over the side that nobody has used.
    m.box(0.05, 0.5, 0.4).at(wide / 2 + 0.02, 1.05, 0.1).paint("coralPink")
    m.stands(wide, deep)


@dress("june-slide")
def june_slide(m, v):
    """A helter-skelter's little cousin: up the back by a ladder, and down in front into the sea. Faces +z."""
    for x in (-0.45, 0.45):
        for z in (-1.35, -0.75):
            m.box(0.11, 2.1, 0.11).at(x, 0, z).paint("paintWhite")
        m.box(0.09, 0.09, 0.7).at(x, 2.65, -1.05).paint("paintRed")
        for z in (-1.35, -0.75):
            m.box(0.08, 0.6, 0.08).at(x, 2.1, z).paint("paintRed")
    m.box(1.0, 0.1, 0.75).at(0, 2.05, -1.05).paint("plank")
    for i in range(6):
        m.box(0.8, 0.07, 0.09).at(0, 0.28 + i * 0.32, -1.44).paint("plank")
    line = [(2.1, -0.7), (1.35, 0.1), (0.7, 0.85), (0.38, 1.45), (0.34, 1.9)]
    chute = lambda x0, x1, up: [
        [(x0, y, z), (x1, y, z), (x1, y + up, z + 0.02), (x0, y + up, z + 0.02)] for y, z in line
    ]
    m.loft(chute(-0.38, 0.38, 0.07)).paint("sunGold")
    for x in (-0.44, 0.36):
        m.loft(chute(x, x + 0.08, 0.26)).paint("paintRed")
    for x in (-0.36, 0.36):
        m.box(0.09, 0.66, 0.09).at(x, 0, 0.85).paint("paintWhite")
        m.box(0.09, 0.34, 0.09).at(x, 0, 1.7).paint("paintWhite")
    # A flag, so that it can be found again.
    m.cylinder(0.035, 1.0, 5).at(-0.45, 2.7, -1.35).paint("paintWhite")
    m.loft([[(-0.42, 3.7, z), (-0.42, 3.36, z), (0.05, 3.53, z)] for z in (-1.37, -1.33)]).paint("fishBlue")
    m.stands(1.1, 3.4)


def beach_ball(m, radius, detail=12, rows=6):
    """A ball in six stripes from pole to pole, about its own middle."""
    colours = ("paintRed", "paintWhite", "sunGold", "paintWhite", "fishBlue", "paintWhite")
    for i in range(6):
        a, b = math.tau * i / 6, math.tau * (i + 1) / 6
        rings = []
        for k in range(rows + 1):
            up = math.pi * k / rows
            r, y = max(0.02, math.sin(up)) * radius, -math.cos(up) * radius
            mid = (a + b) / 2
            rings.append([
                (0, y, 0),
                (math.sin(a) * r, y, math.cos(a) * r),
                (math.sin(mid) * r, y, math.cos(mid) * r),
                (math.sin(b) * r, y, math.cos(b) * r),
            ])
        m.loft(rings).paint(colours[i])


@dress("june-ball")
def june_ball(m, v):
    """The ball, which is much too large. Nobody has said so."""
    with m.group() as ball:
        beach_ball(m, 0.85)
    ball.tilt(z=24, x=-18).at(0, 0.83, 0)
    m.stands(1.2)


@dress("june-bucket", 2)
def june_bucket(m, v):
    """A bucket and a spade, or the shape the bucket left."""
    if v == 0:
        m.cylinder(0.17, 0.32, 9, top=0.23).paint("paintRed")
        m.cylinder(0.245, 0.05, 9).at(0, 0.3, 0).paint("paintWhite")
        m.cylinder(0.2, 0.03, 9).at(0, 0.335, 0).paint("sand")
        with m.group() as spade:
            m.box(0.05, 0.5, 0.05).at(0, 0.24, 0).paint("woodPale")
            m.box(0.2, 0.05, 0.05).at(0, 0.72, 0).paint("woodPale")
            m.box(0.22, 0.3, 0.05).paint("fishBlue")
        spade.tilt(z=-16, x=8).at(0.42, -0.08, 0.06)
    else:
        m.cylinder(0.24, 0.32, 9, top=0.18).paint("lagoonSand")
        m.cylinder(0.02, 0.36, 5).at(0, 0.3, 0).paint("woodPale")
        m.loft([[(0.01, 0.66, z), (0.01, 0.48, z), (0.24, 0.57, z)] for z in (-0.015, 0.015)]).paint("paintRed")
        m.cylinder(0.17, 0.3, 9, top=0.22).tilt(z=80).at(0.62, 0.18, 0.12).paint("paintRed")
    m.stands()


@dress("june-notice")
def june_notice(m, v):
    """BEACH: SHUT TILL JUNE, which has stood here so long that people took it for the name. Somebody has hung a flag on it."""
    for x in (-0.72, 0.72):
        m.box(0.12, 1.9, 0.12).at(x, 0, 0).paint("post")
    m.box(1.7, 1.0, 0.09).at(0, 0.8, 0).paint("paintWhite")
    m.box(1.78, 0.08, 0.13).at(0, 1.8, 0).paint("plankDark")
    m.box(1.78, 0.08, 0.13).at(0, 0.74, 0).paint("plankDark")
    # Three lines of words that are only strokes at this size, the last of them in red.
    for y, words, colour in ((1.56, (0.34, 0.5), "clothNavy"), (1.33, (0.26, 0.2, 0.42), "clothNavy")):
        x = -(sum(words) + 0.09 * (len(words) - 1)) / 2
        for w in words:
            m.box(w, 0.12, 0.03).at(x + w / 2, y, 0.05).paint(colour)
            x += w + 0.09
    m.box(0.9, 0.2, 0.03).at(0, 0.98, 0.05).paint("paintRed")
    # Struck out, with a wreath of flags along the top.
    m.box(1.35, 0.08, 0.04).tilt(z=12).at(0, 1.4, 0.07).paint("paintRed")
    for i in range(5):
        x = -0.64 + i * 0.32
        m.loft([[(x - 0.13, 1.8, z), (x + 0.13, 1.8, z), (x, 1.55, z)] for z in (0.08, 0.11)]).paint(FLAGS[i])
    m.stands(1.7, 0.4)


@dress("june-cart")
def june_cart(m, v):
    """The stall: a cart for ices with an awning in stripes, and on the board what it sells. Faces +z."""
    m.box(1.9, 0.8, 0.9).at(0, 0.32, 0).paint("paintWhite")
    for i in range(5):
        m.box(0.19, 0.6, 0.03).at(-0.76 + i * 0.38, 0.42, 0.45).paint("coralPink")
    m.box(2.06, 0.08, 1.06).at(0, 1.12, 0).paint("woodPale")
    for x in (-0.68, 0.68):
        with m.group() as wheel:
            m.cylinder(0.33, 0.08, 8).paint("paintRed")
            m.cylinder(0.24, 0.1, 8).at(0, -0.01, 0).paint("paintWhite")
            m.cylinder(0.08, 0.13, 4).at(0, -0.02, 0).paint("paintRed")
        wheel.tilt(x=90).at(x, 0.305, 0.46)
    for x in (-0.92, 0.92):
        for z in (-0.42, 0.42):
            m.box(0.07, 1.25, 0.07).at(x, 1.2, z).paint("paintWhite")
    # The awning: seven stripes that slope to the front, each with a hanging end.
    for i in range(7):
        x0, x1 = -1.085 + i * 0.31, -1.085 + (i + 1) * 0.31
        colour = "paintRed" if i % 2 == 0 else "paintWhite"
        m.loft([
            [(x0, 2.62, -0.62), (x1, 2.62, -0.62), (x1, 2.32, 0.82), (x0, 2.32, 0.82)],
            [(x0, 2.68, -0.62), (x1, 2.68, -0.62), (x1, 2.38, 0.82), (x0, 2.38, 0.82)],
        ]).paint(colour)
        m.box(0.31, 0.2, 0.05).at((x0 + x1) / 2, 2.14, 0.82).paint(colour)
    # What there is: a small deckchair, the ball, and a pile of handkerchiefs, with two ices nobody asked for.
    with m.group() as ball:
        m.ball(0.2, 1).paint("paintWhite")
        m.box(0.41, 0.12, 0.12).paint("paintRed").at(0, -0.06, 0)
    ball.tilt(z=20).at(-0.66, 1.4, 0.1)
    for i, c in enumerate(("paintWhite", "fishBlue", "paintWhite")):
        m.box(0.36, 0.06, 0.3).turn(i * 7).at(-0.14, 1.2 + i * 0.06, 0.16).paint(c)
    for x, scoop in ((0.42, "coralPink"), (0.72, "poolMint")):
        m.cone(0.12, 0.3, 5).tilt(x=180).at(x, 1.5, 0.12).paint("crate")
        m.ball(0.15, 1).at(x, 1.42, 0.12).paint(scoop)
    m.box(0.16, 0.2, 0.16).at(0, 2.02, 0.3).paint("lantern").use("lamp")
    m.light(0, 1.95, 0.5)
    m.stands(2.0, 1.0)


@dress("june-attendant")
def june_attendant(m, v):
    """He has guarded this beach for eleven months: a straight back, a peaked cap, a whistle, and a medal he awarded himself."""
    legs(m, "clothNavy", "eye", leg=0.18)
    body(m, "paintWhite", width=0.52, depth=0.34, belt="clothNavy")
    neck = HIP + TORSO
    m.box(0.1, TORSO - 0.08, 0.02).at(0, HIP + 0.06, 0.18).paint("clothNavy")
    for x in (-0.24, 0.24):
        m.box(0.16, 0.06, 0.3).at(x, neck - 0.04, 0).paint("sunGold")
    # The medal, and the whistle on its string.
    m.box(0.1, 0.1, 0.03).at(0.15, neck - 0.2, 0.18).paint("paintRed")
    m.box(0.1, 0.1, 0.03).at(0.15, neck - 0.3, 0.19).paint("brass")
    m.box(0.11, 0.08, 0.06).at(-0.1, neck - 0.26, 0.2).paint("brass")
    arm(m, 1, "paintWhite", "skinMid", width=0.52, forward=4, out=6)
    # The other hand is at his cap.
    arm(m, -1, "paintWhite", "skinMid", width=0.52, forward=60, out=34, bend=104)
    with m.group() as head:
        skull(m, "skinMid")
        eyes(m, height=0.06)
        m.box(0.08, 0.12, 0.09).at(0, 0.13, FRONT + 0.03).paint("coralPink")
        m.box(0.3, 0.07, 0.07).at(0, 0.08, FRONT + 0.01).paint("hairBrown")
        for x in (-0.18, 0.18):
            m.box(0.07, 0.07, 0.06).at(x, 0.13, FRONT + 0.01).paint("hairBrown")
        m.box(HEAD + 0.02, 0.16, 0.1).at(0, 0.16, -0.18).paint("hairBrown")
        m.box(HEAD + 0.03, 0.1, 0.45).at(0, 0.4, 0).paint("clothNavy")
        m.cylinder(0.32, 0.12, 9).at(0, 0.48, 0).paint("paintWhite")
        m.box(0.4, 0.05, 0.2).at(0, 0.39, 0.29).paint("eye")
        m.box(0.11, 0.1, 0.04).at(0, 0.44, 0.23).paint("sunGold")
    head.at(0, neck, 0)
    m.stands(0.6, 0.5)


def tower(m, x, z, wide, high, colour="lagoonSand", battlements=True):
    m.cylinder(wide * 1.15, high, 7, top=wide).at(x, 0, z).paint(colour)
    if not battlements:
        return
    for i in range(4):
        a = math.tau * (i + 0.5) / 4
        m.box(0.11, 0.12, 0.11).at(x + math.sin(a) * wide * 0.85, high - 0.01, z + math.cos(a) * wide * 0.85).paint("sand")


def flag(m, x, y, z, colour, high=0.5):
    m.box(0.05, high, 0.05).at(x, y, z).paint("woodPale")
    top = y + high
    m.loft([[(x + 0.01, top, w), (x + 0.01, top - 0.2, w), (x + 0.3, top - 0.1, w)] for w in (z - 0.015, z + 0.015)]).paint(colour)


@dress("long-castle", 6)
def long_castle(m, v):
    """
    What everybody builds, in the order of its stages: a ring drawn in the sand, a
    heap, the wall, four towers, the keep, and then the whole of it with flags and lamps.
    """
    if v == 0:
        for i in range(14):
            a = math.tau * i / 14
            m.box(0.34, 0.06, 0.12).turn(90 - math.degrees(a) + 90).at(math.sin(a) * 1.55, 0, math.cos(a) * 1.15).paint("seabed")
        m.box(0.06, 0.8, 0.06).at(0, 0, 0).paint("woodPale")
        m.box(0.5, 0.3, 0.05).at(0, 0.62, 0.03).paint("paintWhite")
        m.box(0.3, 0.06, 0.03).at(0, 0.74, 0.06).paint("paintRed")
        m.stands(3.2, 2.4)
        return
    # The mound that all of it stands on.
    mound = (0.18, 0.24, 0.24, 0.24, 0.24)[v - 1]
    ring = lambda k: [(math.sin(math.tau * i / 12) * 1.65 * k, -math.cos(math.tau * i / 12) * 1.25 * k) for i in range(12)]
    m.loft([[(x, 0, z) for x, z in ring(1)], [(x, mound, z) for x, z in ring(0.9)]]).paint("sand")
    if v == 1:
        for x, z, s in ((0, 0, 0.5), (-0.6, 0.3, 0.34), (0.55, -0.2, 0.38)):
            m.ball(s, 1).scale(1.2, 0.7, 1).at(x, 0.02, z).paint("lagoonSand")
        m.stands(3.2, 2.4)
        return
    # The wall, with a gate to the front.
    for x, z, w, d in ((0, -0.82, 2.2, 0.26), (-1.1, 0, 0.26, 1.6), (1.1, 0, 0.26, 1.6), (-0.72, 0.82, 0.8, 0.26), (0.72, 0.82, 0.8, 0.26)):
        m.box(w, 0.46, d).at(x, mound - 0.02, z).paint("lagoonSand")
    m.box(0.62, 0.1, 0.24).at(0, 0.6, 0.82).paint("sand")
    if v >= 3:
        for x in (-1.1, 1.1):
            for z in (-0.82, 0.82):
                tower(m, x, z, 0.26, 1.05)
    if v >= 4:
        tower(m, 0, -0.2, 0.5, 1.5)
        m.box(0.24, 0.34, 0.06).at(0, 0.62, 0.32).paint("seabedDeep")
    if v == 5:
        tower(m, 0, -0.2, 0.28, 2.15, battlements=False)
        m.cone(0.36, 0.42, 7).at(0, 2.14, -0.2).paint("coralPink")
        flag(m, 0, 2.55, -0.2, "paintRed", 0.6)
        for i, (x, z) in enumerate(((-1.1, -0.82), (1.1, 0.82))):
            flag(m, x, 1.1, z, ("sunGold", "fishBlue")[i % 2])
        # Lamps in the gate and the keep, for the night.
        for x, y, z in ((-0.24, 0.5, 0.97), (0.24, 0.5, 0.97), (0, 1.12, 0.3)):
            m.box(0.12, 0.16, 0.1).at(x, y, z).paint("lantern").use("lamp")
        m.light(0, 0.9, 1.1)
    m.stands(3.2, 2.4)


# ------------------------------------------------------------ what is kept


@bobber("beach-ball")
def bobber_beach_ball(m, v):
    with m.group() as ball:
        beach_ball(m, 0.21, rows=4)
    ball.tilt(z=22, x=12).at(0, 0.08, 0)
    m.box(0.06, 0.05, 0.06).at(-0.08, 0.26, 0.02).paint("paintWhite")


@bobber("castle-flag")
def bobber_castle_flag(m, v):
    """The top of a tower, still holding its flag up out of the water."""
    m.cylinder(0.2, 0.2, 8, top=0.16).at(0, -0.12, 0).paint("lagoonSand")
    for i in range(4):
        a = math.radians(45 + i * 90)
        m.box(0.09, 0.09, 0.09).at(math.sin(a) * 0.13, 0.07, math.cos(a) * 0.13).paint("sand")
    m.cylinder(0.025, 0.42, 5).at(0, 0.06, 0).paint("woodPale")
    m.loft([[(0.0, 0.48, z), (0.0, 0.26, z), (0.27, 0.37, z)] for z in (-0.02, 0.02)]).paint("paintRed")


@decor("little-deckchair")
def decor_deckchair(m, v):
    """As those on the beach, for somebody the size of a crab."""
    for x in (-0.2, 0.2):
        m.box(0.05, 0.72, 0.05).tilt(x=-40).at(x, 0, 0.2).paint("woodPale")
        m.box(0.05, 0.46, 0.05).tilt(x=48).at(x, 0, -0.2).paint("woodPale")
    m.box(0.46, 0.05, 0.05).at(0, 0.53, -0.25).paint("woodPale")
    m.box(0.46, 0.05, 0.05).at(0, 0.12, 0.2).paint("woodPale")
    for i in range(3):
        x0 = -0.18 + i * 0.12
        m.loft([
            [(x0, y, z), (x0 + 0.12, y, z), (x0 + 0.12, y + 0.04, z + 0.02), (x0, y + 0.04, z + 0.02)]
            for y, z in ((0.55, -0.25), (0.3, -0.1), (0.17, 0.05), (0.15, 0.2))
        ]).paint("paintRed" if i % 2 == 0 else "paintWhite")


@decor("small-castle")
def decor_castle(m, v):
    m.lathe([(0.46, 0), (0.4, 0.08)], 10).paint("sand")
    for x, z in ((-0.24, 0.14), (0.24, 0.14)):
        m.cylinder(0.12, 0.3, 8, top=0.1).at(x, 0.06, z).paint("lagoonSand")
        m.cylinder(0.12, 0.05, 8).at(x, 0.36, z).paint("sand")
    m.box(0.36, 0.2, 0.1).at(0, 0.06, 0.16).paint("lagoonSand")
    m.box(0.12, 0.13, 0.04).at(0, 0.07, 0.21).paint("seabedDeep")
    m.cylinder(0.18, 0.52, 9, top=0.15).at(0, 0.06, -0.08).paint("lagoonSand")
    m.cylinder(0.18, 0.06, 9).at(0, 0.58, -0.08).paint("sand")
    m.cylinder(0.02, 0.3, 5).at(0, 0.62, -0.08).paint("woodPale")
    m.loft([[(0.01, 0.92, z), (0.01, 0.76, z), (0.2, 0.84, z)] for z in (-0.09, -0.07)]).paint("paintRed")


@hat("hanky")
def hat_hanky(m, v):
    """A handkerchief, a size too small, with a knot at each corner."""
    m.box(0.5, 0.07, 0.48).at(0, TOP - 0.02, 0).paint("paintWhite").use("tint")
    m.box(0.36, 0.05, 0.34).at(0, TOP + 0.04, 0).paint("paintWhite").use("tint")
    for x in (-0.25, 0.25):
        for z in (-0.24, 0.24):
            m.ball(0.075, 1).at(x, TOP - 0.03, z).paint("paintWhite").use("tint")
            m.box(0.05, 0.11, 0.05).tilt(z=-math.copysign(38, x)).at(x * 1.16, TOP - 0.02, z * 1.1).paint("paintRed").use("trim")


@back("rubberring")
def back_ring(m, v):
    """A rubber ring, blown up and never let near the water, slung over one shoulder."""
    with m.group() as ring:
        steps = 12
        for i in range(steps):
            a, b = math.tau * i / steps, math.tau * (i + 1) / steps
            part = lambda t: [
                (math.sin(t) * (0.27 + math.cos(k) * 0.085), math.cos(t) * (0.27 + math.cos(k) * 0.085), math.sin(k) * 0.085)
                for k in (math.tau * j / 6 for j in range(6))
            ]
            m.loft([part(a), part(b)]).paint("paintRed" if i % 4 < 2 else "paintWhite").use("tint" if i % 4 < 2 else "trim")
    ring.at(0, 0.26, -0.13)
    m.box(0.06, 0.4, 0.03).tilt(z=20).at(-0.06, 0.12, -0.01).paint("post")
