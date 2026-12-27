"""
The river of the Long Way Down (task 5.17), seven rooms of it. The outlines are in
packages/content/src/insides/longWayInsides.json, and what stands where in
longWayInsides.ts beside it. The isle is in place_long_way_down.py.

But for the Short Dark they are out of doors and have no walls: the ground and the water
go on past what any picture shows, so that the river comes from somewhere.
"""

import math

from insides import THICK, Room, slab, within
from kit import grow, model

GROUP = "inside-long-way"
FILE = "longWayInsides.json"
FAR_X, FAR_Z = 64, 48


def river(name, variants=1, sits="ground"):
    return model(name, GROUP, variants=variants, sits=sits)


def near_stream(room, x, z):
    """Metres to the middle of the stream."""
    ways = room.shape["ways"]
    return min(math.hypot(px - x, pz - z) for way in ways.values() for px, pz in way)


def ground(name, turf, patches, rim, bed, tufts, tuft_high=0.3, stones=None, most=280):
    """The two banks: turf with lighter and darker patches in it, a rim of `rim` at the water, and small growth."""
    room = Room(FILE, name, GROUP)

    @model("inside-" + name, GROUP, sits="water")
    def shell(m, v):
        y, pool = room.pools["river"]
        whole = [(-FAR_X, -FAR_Z), (FAR_X, -FAR_Z), (FAR_X, FAR_Z), (-FAR_X, FAR_Z)]
        slab(m, whole, room.y, 0.5, [pool]).paint(turf)
        # The bank goes down under the water in two steps, of earth and of what lies there.
        count = len(pool)
        for outer, inner, top, low, colour in ((0.7, 0.1, room.y + 0.05, room.y + 0.05, rim), (0.15, -0.05, room.y + 0.05, 0.1, rim), (0.05, -0.7, 0.12, -0.3, bed)):
            a_line, b_line = grow(pool, outer), grow(pool, inner)
            for i in range(count):
                j = (i + 1) % count
                if min(abs(pool[i][0]), abs(pool[j][0])) > 61:
                    continue
                m.loft([
                    [
                        (a_line[k][0], top - 0.12, a_line[k][1]),
                        (a_line[k][0], top, a_line[k][1]),
                        (b_line[k][0], low, b_line[k][1]),
                        (b_line[k][0], low - 0.12, b_line[k][1]),
                    ]
                    for k in (i, j)
                ]).paint(colour)
        placed = 0
        for i in range(900):
            if placed >= most:
                break
            x, z = m.between(-58, 58), m.between(-44, 44)
            away = near_stream(room, x, z) if abs(x) < 25 else 99
            if within(grow(pool, 1.2), x, z):
                continue
            placed += 1
            if i % 4 == 0 and not within(grow(pool, 3.2), x, z):
                r = m.between(1.2, 3.0)
                spots = [(x + r * math.sin(k / 7 * math.tau), z + r * 0.8 * math.cos(k / 7 * math.tau)) for k in range(7)]
                m.land(spots, room.y + 0.02 + 0.01 * (i % 3), room.y - 0.05).paint(patches[i % len(patches)])
            elif stones and away < 8 and i % 3 == 0:
                m.rock(m.between(0.2, 0.5)).at(x, room.y + 0.05, z).paint(m.pick(stones))
            else:
                h = tuft_high * m.between(0.6, 1.3)
                m.cone(0.24, h * 1.7, 4).turn(m.between(0, 90)).at(x, room.y, z).paint(m.pick(tufts))

    return room


ground("river-trickle", "grass", ("grassDark", "leaves", "fenMossSun"), "bootLeather", "rockDark", ("grassDark", "leavesLight", "pine"), stones=("rock", "rockLight"))
ground("river-reeds", "meadowDark", ("springTurfDark", "reedStem", "meadow"), "peat", "bogWood", ("reedStem", "reedGlow", "meadowGold"), 0.7)
ground("river-chatter", "bluffGrass", ("rockLight", "rock", "bluffGrassSun"), "rockDark", "rock", ("bluffGrassSun", "bluffGrass"), 0.25, ("rock", "rockLight", "rockDark"))
ground("river-broad", "grassDark", ("leaves", "grass", "fenMoss"), "peat", "rockDark", ("leavesLight", "grass", "pine"))
ground("river-meadow", "springTurf", ("meadow", "springPale", "springTurfDark"), "bootLeather", "seabed", ("coralYellow", "sunGold", "springPale"), 0.32, most=330)
ground("river-mouth", "sand", ("lagoonSand", "ivoryLight", "seabed"), "seabed", "seabedDeep", ("shoreDry", "shoreLeaf"), 0.45, ("rock", "rockLight", "ivoryLight"))


# --- The Short Dark ---------------------------------------------------------------

_dark = Room(FILE, "river-dark", GROUP)


def damp(m, room, outline, y, free):
    """Trodden earth, with pale roots across it."""
    for i in range(70):
        x, z = m.between(-23, 23), m.between(-16, 16)
        r = m.between(0.6, 1.6)
        if not all(free(x + dx * r, z + dz * r) and within(outline, x + dx * r, z + dz * r) for dx in (-1, 0, 1) for dz in (-1, 0, 1)):
            continue
        spots = [(x + r * math.sin(k / 6 * math.tau), z + r * math.cos(k / 6 * math.tau)) for k in range(6)]
        m.land(spots, y, y - 0.08).paint(("hallMoss", "inkIndigo", "slateViolet", "nightDeep")[i % 4])


def cave(m, long, high, edge):
    """Rock in slabs, leaning. Where the river comes in and goes out it is only darker."""
    wide = long + THICK * 0.8
    m.box(wide, high, THICK).at(0, 0, -THICK / 2).paint("nightDeep")
    ends = abs(edge.x) > 23
    gap = {True: 2.0, False: 0.0}[edge.x < 0]
    n = max(2, round(long / 2.3))
    for i in range(n):
        x = -long / 2 + (i + 0.5) * long / n
        z = edge.z - x if edge.x > 0 else edge.z + x
        if ends and abs((-z if edge.x > 0 else z) - gap) < 5.2:
            continue
        h = high * (0.55 + 0.42 * ((i * 5) % 7) / 6)
        m.box(long / n * 0.94, h, 0.5 + 0.3 * (i % 3)).tilt(z=(i % 5 - 2) * 2.0).at(x, -0.1, 0.1).paint(("slateViolet", "inkIndigo", "mothDusk")[(i * 2) % 3])
        if i % 3 == 1:
            m.cone(0.3, 1.1, 5).tilt(x=180).at(x, high - 0.1, 0.5).paint("slateViolet")
    if ends:
        m.box(9.6, 3.6, 0.2).at(-gap, 0, 0.02).paint("voidBlack")


_dark.floor(damp, stub="slateViolet", under="nightDeep", rim="inkIndigo")
_dark.walls(cave)


# --- What stands on the banks -------------------------------------------------------


@river("lw-fork", variants=2)
def fork(m, v):
    """The post where it parts: two arrows, each with a picture of what one gets. 0 is reeds and stones, 1 a dark and a flower."""
    m.box(0.2, 2.5, 0.2).paint("post")
    m.box(0.34, 0.12, 0.34).at(0, 2.5, 0).paint("roofBlue")
    for side in (-1, 1):
        # North is left as one comes, and south is right.
        with m.group() as arrow:
            m.box(1.5, 0.52, 0.1).at(0.9, 0, 0).paint("paintWhite")
            m.prism(0.52, 0.34, 0.1).tilt(z=-90).at(1.65, 0.26, 0).paint("paintWhite")
            m.box(1.5, 0.07, 0.12).at(0.9, -0.03, 0).paint("canvasRed")
            m.box(1.5, 0.07, 0.12).at(0.9, 0.48, 0).paint("canvasRed")
            if v == 0 and side < 0:
                for k in range(4):
                    m.box(0.05, 0.3, 0.05).at(0.6 + k * 0.2, 0.09, 0.06).paint("palmLeaf")
            elif v == 0:
                for k in range(3):
                    m.ball(0.12).at(0.6 + k * 0.28, 0.2, 0.06).paint("rockDark")
            elif side < 0:
                m.box(0.5, 0.3, 0.05).at(0.9, 0.1, 0.05).paint("voidBlack")
                for x in (0.78, 1.0):
                    m.box(0.07, 0.07, 0.03).at(x, 0.22, 0.09).paint("lantern")
            else:
                for x, y in ((0.9, 0.24), (0.76, 0.16), (1.04, 0.16), (0.82, 0.34), (0.98, 0.34)):
                    m.box(0.13, 0.13, 0.05).at(x, y - 0.05, 0.06).paint("coralYellow")
        arrow.turn(38 if side < 0 else -38).at(0, 1.25 + (0.62 if side < 0 else 0), 0)
    m.stands(0.3, 0.3)


@river("lw-reeds", variants=3)
def reeds(m, v):
    """Reeds, taller than whoever sits on a raft, with heads like small brown cigars."""
    for i in range(13):
        a, r = m.between(0, math.tau), m.between(0.1, 0.95)
        x, z = r * math.sin(a), r * 0.8 * math.cos(a)
        h = m.between(1.3, 2.3) + 0.15 * v
        lean = m.between(-7, 7)
        m.box(0.07, h, 0.07).tilt(z=lean).at(x, 0, z).paint(("reedStem", "meadowDark", "reedGlow")[i % 3])
        if i % 2 == 0:
            m.cylinder(0.085, 0.4, 6).tilt(z=lean).at(x - math.sin(math.radians(lean)) * h, h - 0.12, z).paint(("bootLeatherDark", "mapleOrange")[(i + v) % 4 == 0])
        else:
            m.box(0.16, 0.9, 0.03).tilt(z=lean * 3).turn(m.between(0, 180)).at(x, 0.2, z).paint("springTurfDark")
    m.stands(0, 0)


@river("lw-stones", variants=3)
def stones(m, v):
    """Round stones that the river has been turning over for a while, with orange lichen on one."""
    for i in range(4 + v):
        r = (0.62, 0.45, 0.34, 0.3, 0.24, 0.2)[i]
        a = i * 2.1 + v
        x, z = (0.75 * math.sin(a), 0.6 * math.cos(a)) if i else (0, 0)
        m.rock(r, 0.12).scale(1.2, 0.75, 1).at(x, -0.08 * r, z).paint(("rock", "rockLight", "rockDark")[(i + v) % 3])
    m.box(0.34, 0.04, 0.26).turn(20).at(0.05, 0.56, 0).paint("mapleOrange")
    m.stands(1.2, 1.0)


@river("lw-buttercups", variants=3)
def buttercups(m, v):
    """A cushion of buttercups."""
    m.lathe([(0.8, 0), (0.66, 0.16), (0.2, 0.26)], 7).scale(1.2, 1, 0.9).paint("springTurfDark")
    for i in range(13):
        a, r = m.between(0, math.tau), m.between(0.05, 0.85)
        x, z = 1.15 * r * math.sin(a), 0.85 * r * math.cos(a)
        h = m.between(0.24, 0.55)
        m.box(0.03, h, 0.03).at(x, 0.05, z).paint("palmLeaf")
        m.lathe([(0.03, 0), (0.12, 0.09), (0.05, 0.07)], 5).at(x, h, z).paint(("coralYellow", "sunGold", "windowLit")[(i + v) % 3])
    m.stands(0, 0)


@river("lw-mill")
def mill(m, v):
    """The mill with nobody in it. The wheel stands in the river, and the door is still painted every spring."""
    m.box(4.2, 2.6, 3.0).at(0, 0, -1.2).paint("gardenWall")
    m.box(4.5, 0.4, 3.3).at(0, 0, -1.2).paint("rock")
    for x in (-2.0, 0, 2.0):
        m.box(0.2, 2.4, 0.14).at(x, 0.3, 0.32).paint("plankDark")
    m.box(4.2, 0.18, 0.14).at(0, 2.4, 0.32).paint("plankDark")
    m.prism(3.8, 1.9, 5.0).turn(90).at(0, 2.6, -1.2).paint("roof")
    m.box(5.1, 0.14, 0.3).at(0, 4.42, -1.2).paint("roofDark")
    for y in (3.0, 3.7):
        m.box(5.06, 0.08, 0.1).at(0, y, 0.62 - (y - 2.6)).paint("roofDark")
    m.box(1.0, 1.8, 0.12).at(-1.0, 0.2, 0.34).paint("canvasRed")
    m.box(0.1, 0.1, 0.06).at(-0.66, 1.0, 0.42).paint("brass")
    # The lines that are chalked on it, five to a bundle.
    for k in range(3):
        for i in range(4):
            m.box(0.03, 0.2, 0.02).at(-1.36 + k * 0.28 + i * 0.05, 1.5, 0.41).paint("paintWhite")
    m.box(0.8, 0.8, 0.1).at(1.1, 1.1, 0.34).paint("fishBlue")
    m.box(0.06, 0.8, 0.12).at(1.1, 1.1, 0.35).paint("paintWhite")
    m.box(0.8, 0.06, 0.12).at(1.1, 1.47, 0.35).paint("paintWhite")
    with m.group() as wheel:
        for i in range(8):
            a = i / 8 * 360
            m.box(0.12, 1.7, 0.1).tilt(z=a).paint("plank")
            r = math.radians(a)
            m.box(1.34, 0.16, 0.7).tilt(z=a).at(-1.62 * math.sin(r), 1.62 * math.cos(r), 0).paint("plankDark")
        m.cylinder(0.24, 0.8, 8).tilt(x=90).at(0, 0, -0.4).paint("iron")
    wheel.at(3.1, 1.6, 0.6)
    m.box(1.6, 0.2, 0.2).at(2.6, 1.5, -0.2).paint("post")
    m.stands(4.4, 3.2, 0, -1.2)
