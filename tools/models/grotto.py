"""
The altar's grotto (task 3.9): a cave the tide cut under Tidelight Knoll.

Like a room of the aquarium hall it is a floor and four walls apart from each
other, so that the page can leave out the walls between the camera and the
room. A wall's inner face is at z = 0 and faces +z. How large the floor is and
where each thing stands is game data, in packages/content/src/altar.ts.
"""

import math

from kit import model

GROUP = "grotto"
WIDE = 12.0
HEIGHT = 3.6
HALF = WIDE / 2


def piece(name, variants=1, sits="ground"):
    return model(name, GROUP, variants=variants, sits=sits)


@piece("grotto-floor")
def grotto_floor(m, v):
    """Rock worn smooth, darker where the water still comes, with a path of flags to the stone."""
    m.box(WIDE + 0.8, 0.56, WIDE + 0.8).at(0, -0.6, 0).paint("fenStoneWet")
    m.land(m.uneven([(-5.9, -5.9), (5.9, -5.9), (5.9, 5.9), (-5.9, 5.9)], 3, 0.0), 0, -0.04).paint("dropRock")
    for i in range(22):
        x, z = m.between(-5.3, 5.3), m.between(-5.3, 5.3)
        r = m.between(0.45, 1.05)
        patch = [
            (r * math.cos(a) * m.between(0.7, 1.2), r * 0.7 * math.sin(a) * m.between(0.7, 1.2))
            for a in (k / 6 * math.tau for k in range(6))
        ]
        m.land(patch, 0.012 + 0.001 * i, 0).at(x, 0, z).paint(m.pick(("fenStoneWet", "rockDark", "fenStone")))
    # Flagstones from the foot of the steps to the stone, none quite straight.
    for i in range(7):
        w = 1.25 + 0.2 * (i % 2)
        m.box(w, 0.045, 0.82).turn((-6, 5, -3, 7, -5, 4, -2)[i]).at(
            (0.08, -0.12, 0.1, -0.05, 0.12, -0.1, 0.03)[i], 0, 4.3 - i * 0.98
        ).paint("fenStoneTop" if i % 3 else "rockLight")
    # What the tide left.
    for x, z, color in ((-1.9, 3.2, "coralPink"), (4.6, 2.6, "ivoryLight"), (2.4, -3.6, "ivoryLight")):
        m.cone(0.1, 0.09, 6).at(x, 0.02, z).paint(color)


def wall(m, openings=()):
    """Tide-cut rock in bands, each standing back from the one below, with a line where the water stood."""
    bands = (
        # From, to, how far it comes into the room, colour.
        (0.0, 0.7, 0.42, "fenStoneWet"),
        (0.7, 0.86, 0.36, "poolDeep"),
        (0.86, 1.7, 0.26, "dropRock"),
        (1.7, 2.7, 0.12, "fenStone"),
        (2.7, HEIGHT, 0.3, "dropRock"),
    )
    spans, at = [], -HALF - 0.4
    for a, b in openings:
        spans.append((at, a))
        at = b
    spans.append((at, HALF + 0.4))
    for a, b in spans:
        count = max(1, round((b - a) / 1.3))
        for y0, y1, out, color in bands:
            front = [
                (a + (b - a) * i / count, out + m.between(-0.12, 0.14)) for i in range(count + 1)
            ]
            outline = [(b, -0.4), (a, -0.4), *front]
            m.loft([[(x, y0, z) for x, z in outline], [(x, y1, z * 0.94) for x, z in outline]]).paint(color)
    # A rough edge over the top.
    for i in range(9):
        x = -HALF + 0.7 + i * 1.33
        m.rock(m.between(0.4, 0.62)).at(x, HEIGHT - 0.22, -0.1).paint("fenStoneWet" if i % 2 else "dropRock")


def drips(m, places):
    """Stone that dripped down from the ledge."""
    for x, long in places:
        m.lathe([(0.02, 0), (0.09, long * 0.6), (0.17, long)], 6).at(x, 2.85 - long, 0.34).paint("fenStoneTop")


def niche(m, x, y):
    """A candle in a hollow of the wall."""
    m.box(0.56, 0.62, 0.1).at(x, y, 0.2).paint("eye")
    m.box(0.62, 0.09, 0.34).at(x, y - 0.06, 0.2).paint("fenStoneTop")
    m.cylinder(0.09, 0.2, 6).at(x, y + 0.03, 0.27).paint("ivoryLight")
    m.cone(0.06, 0.17, 5).at(x, y + 0.23, 0.27).paint("lantern").use("flame")
    m.light(x, y + 0.4, 0.7)


@piece("grotto-back", sits="wall")
def grotto_back(m, v):
    wall(m)
    drips(m, ((-4.2, 0.7), (-3.7, 0.45), (3.3, 0.8), (4.7, 0.5)))
    # Behind the stone somebody cut a great fish, and the tide has nearly rubbed it out.
    for i in range(7):
        t = i / 6
        x = -1.7 + 3.0 * t
        high = 0.55 * math.sin(math.pi * (0.12 + 0.86 * t)) + 0.05
        m.box(0.46, high * 2, 0.1).at(x, 2.05 - high, 0.17).paint("poolTurquoise" if i % 2 else "sparkAqua").use("lamp")
    for lean in (-1, 1):
        m.box(0.2, 0.75, 0.1).tilt(z=90 + lean * 48).at(-1.75, 2.05, 0.17).paint("poolTurquoise").use("lamp")
    m.box(0.13, 0.13, 0.08).at(0.95, 2.1, 0.24).paint("eye")
    m.light(0, 2.1, 0.7)


@piece("grotto-left", sits="wall")
def grotto_left(m, v):
    wall(m)
    drips(m, ((-3.0, 0.5), (2.2, 0.75), (2.7, 0.4)))
    niche(m, 0.4, 1.4)
    niche(m, -4.2, 1.2)


@piece("grotto-right", sits="wall")
def grotto_right(m, v):
    wall(m)
    drips(m, ((-4.4, 0.6), (3.6, 0.55)))
    niche(m, -2.2, 1.25)
    niche(m, 3.2, 1.45)


@piece("grotto-front", sits="wall")
def grotto_front(m, v):
    """The foot of the steps, with a little of the evening coming down them."""
    wall(m, openings=((-0.95, 0.95),))
    m.box(1.9, 0.05, 0.4).at(0, 0, -0.2).paint("rockLight")
    for i in range(4):
        m.box(1.9, 0.26 + i * 0.28, 0.32).at(0, 0, -0.24 - i * 0.1).paint(
            ("rockLight", "fenStoneTop", "fenStone", "ghostWall")[i]
        )
    m.box(1.9, 1.7, 0.1).at(0, 1.1, -0.62).paint("ghostCloth")
    m.box(2.2, 0.9, 0.7).at(0, 2.7, -0.05).paint("fenStone")
    for side in (-1, 1):
        m.box(0.26, 2.7, 0.62).at(side * 1.05, 0, 0.05).paint("fenStoneTop")


@piece("altar-stone")
def altar_stone(m, v):
    """
    A slab on a squat foot, with waves cut round its edge and a hollow in the
    top the shape of a fish. The hollow is a model of its own, so that it can
    be dark while the stone sleeps.
    """
    m.land([(-0.8, -0.42), (0.8, -0.42), (0.8, 0.42), (-0.8, 0.42)], 0.34, 0, 0.12).paint("fenStoneWet")
    m.box(1.3, 0.3, 0.6).at(0, 0.3, 0).paint("dropRock")
    top = [(-1.1, -0.5), (-0.9, -0.68), (0.9, -0.68), (1.1, -0.5), (1.1, 0.5), (0.9, 0.68), (-0.9, 0.68), (-1.1, 0.5)]
    m.land(top, 0.86, 0.58, -0.08).paint("fenStoneTop")
    for i in range(7):
        x = -0.84 + i * 0.28
        m.box(0.2, 0.1, 0.05).tilt(z=24 if i % 2 else -24).at(x, 0.67, 0.67).paint("poolDeep")
    # Wax that ran and set.
    for x, z, h in ((-0.86, -0.42, 0.2), (0.86, -0.4, 0.28), (0.72, -0.5, 0.14)):
        m.cylinder(0.075, h, 6).at(x, 0.86, z).paint("ivoryLight")
        m.cone(0.05, 0.14, 5).at(x, 0.86 + h, z).paint("lantern").use("flame")
    m.light(0, 1.2, 0.2)


FISH = [(-0.42, 0.0), (-0.2, -0.2), (0.12, -0.24), (0.4, -0.1), (0.5, 0.02), (0.38, 0.14), (0.1, 0.24), (-0.2, 0.18)]
TAIL = [(-0.34, 0.0), (-0.62, -0.22), (-0.55, 0.0), (-0.62, 0.22)]


@piece("altar-hollow", variants=2)
def altar_hollow(m, v):
    """The hollow in the top of the stone, which it lies on at 0.85 m: asleep, and awake."""
    color = "sparkAqua" if v else "dropRock"
    for outline, lift in ((FISH, 0.0), (TAIL, 0.002)):
        part = m.land(outline, 0.025 + lift, 0).at(0, 0, 0.06).paint(color)
        if v:
            part.use("flame")
    m.box(0.07, 0.01, 0.07).at(0.32, 0.028, 0.02).paint("fenStoneWet")


@piece("relic-shelf")
def relic_shelf(m, v):
    """Driftwood boards with rows of small clay fish, no two alike, and one gap."""
    for side in (-1, 1):
        m.box(0.12, 1.75, 0.34).tilt(z=side * 2).at(side * 0.84, 0, -0.08).paint("fenWood")
    n = 0
    for row, y in enumerate((0.3, 0.86, 1.42)):
        m.box(1.86, 0.08, 0.46).tilt(z=(1, -1.5, 1)[row]).at(0, y, -0.04).paint("thatch")
        for i in range(5):
            n += 1
            if (row, i) == (1, 3):
                continue
            x = -0.62 + i * 0.31
            color = ("roof", "woodPale", "kilnBrick", "ivoryDark", "skinTan")[n * 3 % 5]
            size = m.between(0.8, 1.15)
            m.cone(0.11 * size, 0.24 * size, 5).tilt(z=78).at(x + 0.13 * size, y + 0.16, 0.03).paint(color)
            m.box(0.05, 0.16 * size, 0.06).tilt(z=20).at(x - 0.13 * size, y + 0.1, 0.03).paint(color)
            m.box(0.045, 0.045, 0.04).at(x + 0.06, y + 0.17 * size, 0.09).paint("eye")


@piece("grotto-pool")
def grotto_pool(m, v):
    """A pool with a rim of stones, lit from below by who knows what."""
    ring = [(1.12 * math.cos(a), 1.5 * math.sin(a)) for a in (i / 10 * math.tau for i in range(10))]
    m.land(ring, 0.05, 0, 0.05).paint("poolDeep").use("lamp")
    m.land([(x * 0.62, z * 0.62) for x, z in ring], 0.06, 0.04).paint("poolTurquoise").use("flame")
    m.land([(x * 0.26 - 0.1, z * 0.22 + 0.2) for x, z in ring], 0.07, 0.05).paint("sparkAqua").use("flame")
    for i in range(12):
        a = i / 12 * math.tau
        m.rock(m.between(0.26, 0.38)).at(1.2 * math.cos(a), 0, 1.6 * math.sin(a)).turn(i * 47).paint(
            ("fenStone", "fenStoneTop", "dropRock")[i % 3]
        )
    m.light(0, 0.2, 0)


@piece("grotto-candles")
def grotto_candles(m, v):
    """Five candles of different heights in their own wax."""
    m.land([(-0.42, -0.1), (-0.1, -0.34), (0.34, -0.26), (0.44, 0.12), (0.08, 0.34), (-0.32, 0.24)], 0.06, 0, 0.05).paint("ivory")
    for x, z, h, r in ((-0.2, 0.06, 0.34, 0.09), (0.02, -0.14, 0.62, 0.1), (0.22, 0.02, 0.44, 0.09), (0.0, 0.16, 0.2, 0.08), (0.28, -0.14, 0.26, 0.08)):
        m.cylinder(r, h, 6, top=r * 0.9).at(x, 0.05, z).paint("ivoryLight")
        m.cone(0.06, 0.17, 5).at(x, 0.05 + h, z).paint("lantern").use("flame")
    m.light(0, 0.8, 0)


# What a relic looks like as it sinks into the stone, in the order of the game data.
CLAYS = (("kilnBrick", "roof"), ("fishSilver", "ice"), ("ivoryLight", "clothNavy"), ("sunGold", "sparkWhite"), ("duskPage", "inkIndigo"))


@piece("relic", variants=5)
def relic(m, v):
    """A small old figure of a fish, larger than life so that it can be seen."""
    main, other = CLAYS[v]
    side = [(-0.3, 0), (-0.14, -0.14), (0.1, -0.17), (0.3, -0.06), (0.34, 0.02), (0.26, 0.1), (0.06, 0.17), (-0.14, 0.13)]
    m.land([(x, z) for x, z in side], 0.13, 0, 0.02).paint(main)
    m.land([(-0.24, 0), (-0.45, -0.17), (-0.4, 0), (-0.45, 0.17)], 0.11, 0.01).paint(other)
    if v == 2:
        m.land([(x, max(z, 0)) for x, z in side], 0.135, 0.01).paint(other)
    m.box(0.07, 0.02, 0.07).at(0.2, 0.13, -0.02).paint("clothPurple" if v == 3 else "eye")
    m.box(0.04, 0.02, 0.18).at(0.02, 0.13, 0).paint(other)
    if v == 4:
        # Lines in ink from head to tail, and the last of them breaks off.
        for i, long in enumerate((0.3, 0.26, 0.12)):
            m.box(long, 0.015, 0.02).at(-0.2 + long / 2, 0.135, -0.07 + i * 0.07).paint(other)
        m.ball(0.035).at(-0.02, 0.15, 0.07).paint("paneViolet").use("glow")
