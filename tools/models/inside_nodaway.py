"""
Within Nodaway (task 5.144): the Hollow, the middle of the rock that fell, with its heart asleep over
the water; and the Airing Cupboard, where dreams are pegged out between two nights.

Outlines are in packages/content/src/insides/nodawayInsides.json, and what stands where in
nodawayInsides.ts. The page has `heart-core` breathe, and the `heart-stone`s go round it.
"""

import math

from insides import THICK, Room, within
from kit import model
from near_kit import ring
from overgrown import Faces, dice, flower
from place_frostspire import flat
from place_glasswrack import tube

GROUP = "inside-nodaway"
ROCK = ("dreamRock", "dreamRockDark", "dreamRock", "dreamRockLight")


def thing(name, variants=1, sits="ground"):
    return model(name, GROUP, variants=variants, sits=sits)


def puff(m, x, y, z, r, colour, high=0.8, slot=None):
    part = m.ball(r, 1).scale(1, high, 1).turn(x * 40 + z * 17).at(x, y, z).paint(colour)
    return part.use(slot) if slot else part


def gem(m, x, z, high, wide, lean, turn, colour, y=0.0, slot=None):
    """One crystal: six-sided, thickest a little over its foot, and cut to a point."""
    dx, dz = math.sin(turn), math.cos(turn)
    rows = []
    for t, k in ((0, 0.8), (0.12, 1.0), (0.74, 0.8), (1, 0.06)):
        cx, cz = x + dx * lean * t, z + dz * lean * t
        rows.append([(cx + p * wide * k, y + high * t, cz + q * wide * k) for p, q in ring(1, 6)])
    part = m.loft(rows).paint(colour)
    return part.use(slot) if slot else part


# --- The Hollow ---------------------------------------------------------------------------------------------


def hollow_floor(m, room, outline, y, free):
    """Slabs of the rock, lighter towards the water, moss in between, and seams of light that all run to the pool."""
    for i in range(900):
        x, z = m.between(-16, 16), m.between(-15, 13.8)
        r = m.between(0.45, 1.15) if i < 300 else m.between(0.25, 0.6)
        if all(free(x + p, z + q) and within(outline, x + p, z + q) for p, q in ring(r + 0.12, 7)):
            near = math.hypot(x - 0.4, (z + 2.8) * 1.1)
            tones = ("dreamRockPale", "dreamRockLight", "dreamLilac") if near < 11 else ("dreamRock", "dreamRockLight", "dreamRock", "dreamRockDark")
            m.lathe([(r, 0), (r * 0.93, 0.05)], 7).turn(m.between(0, 60)).at(x, y - 0.045 + 0.006 * (i % 7), z).paint(tones[i % len(tones)])
    seams = Faces()
    for i in range(11):
        a = i / 11 * math.tau + 0.2
        # From the wall inwards, until the water.
        r, px, pz = 16.0, None, None
        while r > 6:
            b = a + 0.1 * math.sin(r * 1.1 + i * 2)
            x, z = 0.4 + r * math.sin(b), -2.4 + r * 0.92 * math.cos(b)
            fits = free(x, z) and within(outline, x, z)
            if fits and px is not None:
                w = 0.05 + 0.07 * dice(i, r)
                dx, dz = x - px, z - pz
                far = math.hypot(dx, dz) or 1
                ox, oz = -dz / far * w, dx / far * w
                seams.add("dreamSeam" if i % 3 else "dreamSeamHot", [(px + ox, y + 0.05, pz + oz), (px - ox, y + 0.05, pz - oz), (x - ox, y + 0.05, z - oz), (x + ox, y + 0.05, z + oz)], (0, 1, 0))
            px, pz = (x, z) if fits else (None, None)
            r -= 0.9
    seams.put(m, "flame")


def hollow_wall(m, long, high, edge):
    """The inside of the rock: swollen blocks over one another, a seam of light here and there, and crystals in the corners."""
    wide = long + THICK * 0.85
    m.box(wide, high * 0.9, THICK).at(0, 0, -THICK / 2 - 0.1).paint("dreamRockDark")
    # One broken face of rock, in large triangles that run past the corners, darker towards the top.
    rows, count, faces = 5, max(2, round(long / 1.5)), Faces()

    def at(i, k):
        d, e = dice(i, k, round(long * 7)), dice(i, k, round(long * 7) + 3)
        side = i in (0, count)
        x = -wide / 2 + wide * (i + (0 if side else 0.5 * (d - 0.5))) / count
        y = high * (k + (0.5 * (e - 0.5) if 0 < k < rows else 0)) / rows + (0.5 * d if k == rows else 0)
        return (x, y, 0.06 if side else 0.05 + 0.6 * d * (1 - 0.1 * k))

    for k in range(rows):
        for i in range(count):
            one, two, three, four = at(i, k), at(i + 1, k), at(i + 1, k + 1), at(i, k + 1)
            for n, face in enumerate(([one, two, three], [one, three, four]) if (i + k) % 2 else ([one, two, four], [two, three, four])):
                d = dice(i * 2 + n, k, round(long * 3))
                faces.add((("dreamRockLight", "dreamRock", "dreamLilacDeep"), ("dreamRock", "dreamRockLight", "dreamRock"), ("dreamRock", "dreamLilacDeep", "dreamRock"), ("dreamRock", "dreamRockDark", "dreamRock"), ("dreamRockDark", "dreamRock", "dreamRockDark"))[k][int(d * 3)], face, (0, 0.1, 1))
    faces.put(m)
    for i in range(max(1, round(long / 3))):
        d = dice(i, round(long * 5))
        x = -long / 2 + long * (i + 0.5) / max(1, round(long / 3))
        last = (x, 0.3, 0.66)
        for k in range(5):
            now = (x + 0.5 * (dice(i, k, 3) - 0.5) + 0.1 * k, 0.3 + (high - 1.2) * (k + 1) / 5 * (0.6 + 0.4 * d), 0.66 - 0.05 * k)
            tube(m, last, now, 0.05, 0.04, "dreamSeam", 4, "flame")
            last = now


_hollow = Room("nodawayInsides.json", "the-hollow", GROUP)
_hollow.floor(hollow_floor, stub="dreamRockLight", under="dreamRockDark", rim="dreamRockPale")
_hollow.walls(hollow_wall)


@thing("heart-core", sits="free")
def heart(m, v):
    """What hums in the middle of the rock: a great round crystal, rose and gold, with a lamp asleep in it. It has no face, and needs none."""
    faces, sides, rows, r = Faces(), 12, 7, 2.1
    at = lambda i, k: (
        r * math.sin(math.pi * k / rows) * math.sin((i + 0.5 * (k % 2)) / sides * math.tau),
        -r * 1.12 * math.cos(math.pi * k / rows),
        r * math.sin(math.pi * k / rows) * math.cos((i + 0.5 * (k % 2)) / sides * math.tau),
    )
    for k in range(rows):
        for i in range(sides):
            a, b, c, d = at(i, k), at(i + 1, k), at(i + 1, k + 1), at(i, k + 1)
            for face in ([a, b, c], [a, c, d]):
                mid = tuple(sum(p[q] for p in face) / 3 for q in range(3))
                if len({tuple(round(s, 3) for s in p) for p in face}) == 3:
                    faces.add(("dreamSeam", "dreamSeamHot", "dreamRose", "dreamSeamHot")[int(dice(i, k, face[1][0]) * 4)], face, mid)
    faces.put(m, "flame")
    for i in range(9):
        a, up = i * 2.4, -0.9 + 0.23 * i
        side = math.sqrt(max(0.1, 1 - (up / 1.2) ** 2))
        x, y, z = r * side * math.sin(a), r * up, r * side * math.cos(a)
        m.rock(0.42 + 0.3 * dice(i, 2), 0.2, 1).at(x, y - 0.2, z).paint(ROCK[i % 4])


@thing("heart-stone", 3, sits="free")
def stone(m, v):
    """What goes round it, as the crumbs go round the rock outside."""
    m.rock((0.34, 0.26, 0.46)[v], 0.22, 1).paint(("dreamRockLight", "dreamRockPale", "dreamRock")[v])
    m.box(0.07, 0.04, (0.34, 0.26, 0.46)[v]).turn(40 * v).at(0, (0.3, 0.24, 0.42)[v], 0).paint("dreamSeam").use("flame")


@thing("heart-crown")
def crown(m, v):
    """The back of the cave: a wall of great crystals, blue, rose and lilac, the tallest in the middle."""
    for i in range(17):
        t = i / 16 * 2 - 1
        k = dice(i, 3)
        tone = ("dreamWater", "dreamRose", "dreamLilac", "dreamMoonBlue", "dreamLilacDeep")[i % 5]
        gem(m, t * 9.4, 2.0 * t * t - 0.6 + k * 0.6, 7.0 - 4.6 * abs(t) + 1.5 * k, 0.7 - 0.24 * abs(t), 0.9 * k, t * 1.1, tone, 0, "glow" if i % 5 in (1, 3) else None)
    for i in range(12):
        x = -8 + i * 1.45
        gem(m, x, 0.9 + 0.3 * dice(i, 5), 0.7 + 0.7 * dice(i, 6), 0.16, 0.3, i * 2.0, ("dreamWaterPale", "dreamSeamHot", "dreamCloud")[i % 3], 0, "glow" if i % 3 == 1 else None)
    m.stands(18, 2)


@thing("heart-crystal", 3)
def crystal(m, v):
    """Crystals in families, with what small things grow at their feet."""
    main, pale = (("dreamWater", "dreamWaterPale"), ("dreamRose", "dreamCloud"), ("dreamLilac", "dreamMoonBlue"))[v]
    for i in range((6, 5, 7)[v]):
        a, k = i * 2.4 + v, dice(i, v, 7)
        r = 0.2 + 0.32 * i ** 0.7
        gem(m, r * math.sin(a), r * math.cos(a), (2.9, 3.6, 2.3)[v] * (1 - 0.1 * i) * (0.7 + 0.5 * k), 0.3 - 0.02 * i, 0.8 * k, a, main if i % 3 else pale, 0, "glow" if i % 3 == 1 else None)
    faces = Faces()
    for i in range(6):
        a = i * 1.05 + v
        flower(faces, 1.35 * math.sin(a), 0.22 + 0.1 * (i % 2), 1.35 * math.cos(a), 0.13, ("dreamSeamHot", "dreamCloud")[i % 2])
    faces.put(m, "glow")
    m.stands(1.5, 1.5)


@thing("heart-lamp")
def hollow_lamp(m, v):
    """A bud of the rock with a light in it, on a bent stalk."""
    tube(m, (0, 0, 0), (0.16, 1.3, 0), 0.11, 0.07, "dreamRockDark", 6)
    tube(m, (0.16, 1.3, 0), (0, 1.9, 0), 0.07, 0.05, "dreamRock", 6)
    m.lathe([(0.04, 0), (0.28, 0.24), (0.2, 0.52), (0.02, 0.72)], 8).at(0, 1.84, 0).paint("dreamSeamHot").use("lamp")
    for i in range(4):
        a = i / 4 * math.tau
        gem(m, 0.24 * math.sin(a), 0.24 * math.cos(a), 0.4, 0.09, 0.14, a, "dreamLilac")
    m.light(0, 2.1, 0)
    m.stands(0.4, 0.4)


@thing("heart-seat")
def seat(m, v):
    """A flat stone by the water with a cushion on it: whoever brought it meant to come back."""
    m.rock(0.9, 0.16, 1).scale(1.3, 0.5, 0.8).paint("dreamRockLight")
    m.box(1.7, 0.2, 0.9).at(0, 0.34, 0).paint("dreamRockPale")
    m.lathe([(0.3, 0), (0.42, 0.1), (0.3, 0.22)], 9).at(-0.3, 0.54, 0).paint("dreamRose")
    puff(m, -0.3, 0.76, 0, 0.05, "dreamSeam")
    m.cylinder(0.11, 0.2, 7).at(0.5, 0.54, 0.1).paint("dreamCloud")
    m.stands(1.8, 1.0)


@thing("heart-crumbs", 2, sits="free")
def crumbs(m, v):
    """Small stones that stopped half-way down, each with a little of the light on it."""
    for i in range((7, 5)[v]):
        a, r = i * 2.4 + v, 0.6 * math.sqrt(i)
        x, y, z = r * math.sin(a), 1.2 * (dice(i, v, 4) - 0.5), r * math.cos(a)
        m.rock(0.16 + 0.22 * dice(i, v), 0.24, 1).at(x, y, z).paint(ROCK[i % 4])
        if i % 2:
            puff(m, x + 0.3, y + 0.34, z, 0.06, "dreamSeamHot", 1, "glow")


@thing("heart-door")
def hollow_door(m, v):
    """The way out: a cleft with swollen sides, and the day in it."""
    for s in (-1, 1):
        for k in range(4):
            m.rock(0.62 - 0.07 * k, 0.16, 1).at(s * (1.25 - 0.16 * k), 0.25 + 0.86 * k, 0).paint(ROCK[(k + (s > 0)) % 4])
    m.rock(0.66, 0.16, 1).scale(1.3, 0.8, 1).at(0, 3.3, 0).paint("dreamRockLight")
    m.box(1.7, 2.9, 0.08).at(0, 0, -0.1).paint("windowLit").use("glow")
    m.box(1.9, 0.08, 1.0).at(0, 0, 0.5).paint("dreamRockPale")


# --- The Airing Cupboard ------------------------------------------------------------------------------------


def boards(m, room, outline, y, free):
    """Broad pale boards, and a round rug in the middle that somebody crocheted."""
    for i in range(11):
        x = -6.4 + (i + 0.5) * 12.8 / 11
        cut = -4.6 + 9.4 * (0.3 + 0.4 * dice(i, 2))
        for a, b in ((-4.6, cut), (cut, 4.8)):
            m.box(12.8 / 11 - 0.06, 0.08, b - a - 0.06).at(x, y - 0.06, (a + b) / 2).paint(("dreamPathPale", "dreamPath", "dreamCloudShade")[(i + (a == cut)) % 3])
    for k, tone in enumerate(("dreamRoseDeep", "dreamCloud", "dreamWater", "dreamCloud", "dreamSeam")):
        m.cylinder(1.7 - 0.34 * k, 0.03, 18).at(-0.2, y + 0.02 + 0.012 * k, 1.5).paint(tone)


def papered(m, long, high, edge):
    """Paper with small clouds on it, over white wainscot, and along the top a shelf of folded things."""
    wide = long + THICK * 0.85
    m.box(wide, high, THICK).at(0, 0, -THICK / 2).paint("dreamLilac")
    m.box(wide, 1.1, 0.1).at(0, 0, 0.04).paint("dreamCloud")
    m.box(wide, 0.12, 0.2).at(0, 1.1, 0.06).paint("dreamPathPale")
    for i in range(round(long / 0.5)):
        m.box(0.05, 0.9, 0.03).at(-long / 2 + 0.25 + i * 0.5, 0.1, 0.1).paint("dreamCloudShade")
    for i in range(round(long * 1.2)):
        x, y = -long / 2 + long * dice(i, 1, long), 1.7 + (high - 2.9) * dice(i, 2, long)
        for p, q, r in ((0, 0, 0.13), (0.15, -0.02, 0.1), (-0.14, -0.03, 0.09)):
            m.ball(r, 1).scale(1, 0.7, 0.16).at(max(-long / 2 + 0.3, min(long / 2 - 0.3, x)) + p, y + q, 0.02).paint("dreamCloud")
    m.box(wide, 0.1, 0.56).at(0, high - 0.94, 0.28).paint("dreamPathPale")
    count = round(long / 0.9)
    for i in range(count):
        x = -long / 2 + long * (i + 0.5) / count
        for k in range(1 + int(dice(i, 9, long) * 3)):
            m.box(0.6 - 0.05 * k, 0.17, 0.42).at(x, high - 0.84 + 0.18 * k, 0.28).paint(("dreamRose", "dreamCloud", "dreamWater", "dreamTurf", "dreamSeam", "dreamMoonBlue")[int(dice(i, k, 4) * 6)])


_airing = Room("nodawayInsides.json", "airing-cupboard", GROUP)
_airing.floor(boards, stub="dreamCloud", under="dreamLilacDeep")
_airing.walls(papered)


@thing("airing-line", 2, sits="air")
def line(m, v):
    """A line from wall to wall with dreams pegged on it: each a cloth with a small picture that has not finished yet."""
    half, high = (5.6, 4.2)[v], (3.4, 2.9)[v]
    sag = lambda x: high - 0.34 * (1 - (x / half) ** 2)
    steps = 12
    for i in range(steps):
        a, b = -half + 2 * half * i / steps, -half + 2 * half * (i + 1) / steps
        tube(m, (a, sag(a), 0), (b, sag(b), 0), 0.03, 0.03, "dreamCloud", 4)
    for s in (-1, 1):
        m.cylinder(0.09, high + 0.2, 7).at(s * half, 0, 0).paint("dreamPathPale")
        m.ball(0.14).at(s * half, high + 0.26, 0).paint("dreamSeam")
    shown = ("moon", "fish", "stair", "boat", "sun") if v == 0 else ("house", "star", "whale")
    for n, what in enumerate(shown):
        x = -half + 2 * half * (n + 0.5) / len(shown)
        w, tall = 0.74, 1.35 + 0.25 * dice(n, v)
        top, tone = sag(x) - 0.03, ("dreamNight", "dreamWaterPale", "dreamRose", "dreamMoonBlue", "dreamLilac")[(n + v) % 5]
        rows = [[(x + w * p * (1 - 0.05 * k), top - tall * k / 3, 0.1 * math.sin(k * 1.4 + n + p * 2) + q) for p, q in ((-1, -0.02), (1, -0.02), (1, 0.02), (-1, 0.02))] for k in range(4)]
        m.loft(rows).paint(tone)
        for s in (-1, 1):
            m.box(0.07, 0.24, 0.09).at(x + s * w * 0.8, top - 0.1, 0).paint("dreamSeam")
        y, z = top - tall * 0.5, 0.15
        bright = lambda part, colour: part.paint(colour).use("glow")
        if what == "moon":
            bright(m.ball(0.34).scale(1, 1, 0.16).at(x, y, z), "dreamMoon")
            m.ball(0.3).scale(1, 1, 0.2).at(x + 0.17, y + 0.06, z + 0.02).paint(tone)
        elif what == "sun":
            for k in range(8):
                a = k / 8 * math.tau
                bright(m.box(0.07, 0.2, 0.03).tilt(z=-math.degrees(a)).at(x + 0.4 * math.sin(a), y + 0.4 * math.cos(a) - 0.1 * math.cos(a), z), "dreamSeam")
            bright(m.ball(0.26).scale(1, 1, 0.16).at(x, y, z), "dreamSeamHot")
        elif what in ("fish", "whale"):
            long = 0.4 if what == "fish" else 0.52
            bright(m.ball(long).scale(1, 0.5, 0.12).at(x - 0.05, y, z), "dreamRoseDeep" if what == "fish" else "dreamWater")
            bright(m.cone(0.22, 0.34, 3).tilt(z=90).scale(1, 1, 0.2).at(x + long + 0.12, y, z), "dreamRoseDeep" if what == "fish" else "dreamWater")
        elif what == "stair":
            for k in range(5):
                bright(m.box(0.24, 0.1, 0.05).at(x - 0.42 + 0.2 * k, y - 0.4 + 0.16 * k, z), ("dreamCloud", "dreamSeamHot")[k % 2])
        elif what == "boat":
            bright(m.box(0.7, 0.16, 0.05).at(x, y - 0.26, z), "dreamRoseDeep")
            bright(m.cone(0.34, 0.6, 3).scale(1, 1, 0.1).at(x, y - 0.06, z), "dreamCloud")
        elif what == "house":
            bright(m.box(0.5, 0.4, 0.05).at(x, y - 0.3, z), "dreamCloud")
            bright(m.cone(0.44, 0.34, 4).turn(45).scale(1, 1, 0.1).at(x, y + 0.1, z), "dreamRoseDeep")
        else:
            for k in range(3):
                bright(m.box(0.1, 0.6, 0.04).tilt(z=60 * k).at(x - 0.3 * math.sin(math.radians(-60 * k)), y - 0.3 * math.cos(math.radians(60 * k)), z), "dreamSeamHot")


@thing("airing-boiler")
def boiler(m, v):
    """The copper that keeps it warm in here, with a pipe to the ceiling and a cloth over its tap."""
    m.cylinder(1.0, 0.2, 10).paint("dreamRockDark")
    m.lathe([(0.8, 0.2), (0.96, 0.5), (0.96, 1.9), (0.7, 2.4), (0.2, 2.6)], 12).paint("dreamSeam")
    for y in (0.62, 1.74):
        m.lathe([(0.99, y), (1.03, y + 0.06), (0.99, y + 0.12)], 12).paint("dreamRoseDeep")
    tube(m, (0, 2.5, 0), (0, 4.2, 0), 0.14, 0.14, "dreamSeam", 7)
    m.box(0.7, 0.5, 0.1).at(0, 0.5, 0.94).paint("dreamRockDark")
    m.box(0.5, 0.32, 0.1).at(0, 0.59, 0.98).paint("emberRose").use("glow")
    m.cylinder(0.16, 0.06, 9).tilt(x=90).at(0, 1.5, 1.0).paint("dreamCloud")
    m.box(0.5, 0.6, 0.05).at(0.66, 0.9, 0.8).turn(-20).paint("dreamWaterPale")
    m.stands(2, 2)


@thing("airing-shelf")
def shelf(m, v):
    """Shelves of jars, and in each something that a sleeper let go of: a bit of sky, a tune, the end of a stair."""
    m.box(2.6, 2.4, 0.1).at(0, 0, -0.24).paint("dreamPath")
    for k in range(4):
        m.box(2.6, 0.08, 0.5).at(0, 0.1 + 0.74 * k, 0).paint("dreamPathPale")
    for s in (-1, 1):
        m.box(0.1, 2.5, 0.52).at(s * 1.3, 0, 0).paint("dreamPathPale")
    for k in range(3):
        for i in range(4):
            x, y = -0.95 + i * 0.63, 0.18 + 0.74 * k
            tone = ("dreamWater", "dreamRose", "dreamSeamHot", "dreamLilac", "dreamTurf")[(i * 2 + k) % 5]
            m.lathe([(0.17, 0), (0.2, 0.08), (0.2, 0.32), (0.12, 0.4)], 7).at(x, y, 0).paint(tone).use("glow")
            m.cylinder(0.13, 0.07, 7).at(x, y + 0.4, 0).paint("dreamRoseDeep")
    m.stands(2.7, 0.7)


@thing("airing-basket", 2)
def basket(m, v):
    """Wicker, full: of clouds that still have to be folded, or of socks, all of them odd."""
    m.lathe([(0.5, 0), (0.72, 0.5), (0.78, 0.56), (0.66, 0.5)], 10).paint("dreamPath")
    m.lathe([(0.63, 0.2), (0.66, 0.26), (0.63, 0.3)], 10).paint("dreamSeam")
    for i in range(7):
        a, r = i * 2.4, 0.2 * math.sqrt(i)
        if v == 0:
            puff(m, r * math.sin(a), 0.62 + 0.1 * (i % 3), r * math.cos(a), 0.28, ("dreamCloud", "dreamCloudShade")[i % 2], 0.8)
        else:
            m.box(0.16, 0.4, 0.14).tilt(z=50 - 30 * (i % 4)).turn(i * 50).at(r * math.sin(a), 0.5, r * math.cos(a)).paint(("dreamRose", "dreamWater", "dreamSeam", "dreamTurf", "dreamLilacDeep")[i % 5])
    m.stands(1.5, 1.5)


@thing("airing-lamp")
def airing_lamp(m, v):
    """A lamp under a shade like a nightcap."""
    m.cylinder(0.32, 0.08, 9).paint("dreamRoseDeep")
    m.cylinder(0.06, 1.6, 6).at(0, 0.08, 0).paint("dreamPathPale")
    m.ball(0.16).at(0, 1.72, 0).paint("dreamSeamHot").use("lamp")
    m.lathe([(0.42, 1.62), (0.34, 1.86), (0.1, 2.3)], 9).paint("dreamWater").use("glow")
    puff(m, 0.1, 2.34, 0, 0.1, "dreamCloud")
    m.light(0, 1.7, 0)
    m.stands(0.6, 0.6)


@thing("airing-door")
def airing_door(m, v):
    """The way out: two doors of slats, half open, and the bright night between."""
    for s in (-1, 1):
        m.box(0.14, 2.9, 0.2).at(s * 1.0, 0, 0).paint("dreamCloud")
        with m.group() as leaf:
            m.box(0.86, 2.6, 0.08).at(-s * 0.43, 0, 0).paint("dreamPathPale")
            for k in range(8):
                m.box(0.66, 0.1, 0.05).at(-s * 0.43, 0.3 + 0.28 * k, 0.06).paint("dreamCloudShade")
        leaf.turn(-s * 58).at(s * 0.94, 0, 0.06)
    m.box(2.2, 0.16, 0.24).at(0, 2.9, 0).paint("dreamCloud")
    m.box(1.8, 2.8, 0.05).at(0, 0, -0.12).paint("windowLit").use("glow")


@model("nod-cupboard", "islet-nodaway")
def cupboard(m, v):
    """The cupboard as it stands on the Nod: white, two doors of slats, a pipe that steams a little, and light in the crack."""
    m.box(2.3, 0.16, 1.3).paint("dreamPath")
    m.box(2.1, 2.9, 1.1).at(0, 0.16, 0).paint("dreamCloud")
    m.box(2.4, 0.16, 1.36).at(0, 3.06, 0).paint("dreamRose")
    m.box(1.9, 0.14, 1.1).at(0, 3.22, 0).paint("dreamCloudShade")
    for s in (-1, 1):
        m.box(0.86, 2.5, 0.08).at(s * 0.47, 0.34, 0.57).paint("dreamPathPale")
        for k in range(8):
            m.box(0.66, 0.1, 0.05).at(s * 0.47, 0.56 + 0.27 * k, 0.63).paint("dreamLilac")
        m.ball(0.06).at(s * 0.12, 1.5, 0.66).paint("dreamSeam")
    m.box(0.07, 2.5, 0.06).at(0, 0.34, 0.6).paint("dreamSeamHot").use("flame")
    m.cylinder(0.14, 0.7, 7).at(0.6, 3.3, -0.2).paint("dreamSeam")
    for k, r in enumerate((0.18, 0.26, 0.2)):
        puff(m, 0.6 + 0.2 * k, 4.2 + 0.4 * k, -0.2, r, "dreamCloud", 0.8)
    m.stands(2.4, 1.4)
