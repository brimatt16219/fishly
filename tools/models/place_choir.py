"""
The Sunken Choir above water (task 5.25): one white spire, up to its bell in the
sea. Marble with blue in its shade, gold wherever the sound comes out, and weed
as far up as the spring tides go. Outlines are in
packages/content/src/places/sunkenChoir.json, and what stands where in
`choir/index.ts` beside it. What lies below is in `place_choir_city.py`.
"""

import math

from kit import model
from near_kit import outline, sea_floor, shapes
from place_frostspire import blotches, flat, inside, patch
from place_storm_things import chain

SHAPE = shapes("sunkenChoir")
Y = SHAPE["levels"]
# With the rock itself: the rooms below fetch the file of the place they are under.
GROUP = "islet-sunken-choir"
PANES = ("paneRose", "paneAmber", "paneBlue", "paneTeal", "paneViolet")


def thing(name, variants=1, sits="ground"):
    return model(name, GROUP, variants, sits=sits)


def spire(name, sits="ground"):
    """The three pieces of the Spire itself, of which there is one."""
    return model(name, "islet-sunken-choir", sits=sits)


# --- The rock -------------------------------------------------------------------


def slabs(m, corners, y, size, colours, avoid=()):
    """Great square flags, with their joints left open to the darker stone under them."""
    xs, zs = [p[0] for p in corners], [p[1] for p in corners]
    i = 0
    x = min(xs) + size / 2
    while x < max(xs):
        z = min(zs) + size / 2 + (i % 2) * size / 2
        j = 0
        while z < max(zs):
            half = size / 2 - 0.06
            points = [(x + a * half, z + b * half) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
            if all(inside(corners, *p) for p in points) and not any(inside(a, *p) for a in avoid for p in points):
                flat(m, points, y + 0.02).paint(colours[(i * 3 + j * 5 + i * j) % len(colours)])
            z += size
            j += 1
        x += size
        i += 1


@model("isle-sunken-choir", "islet-sunken-choir", sits="water")
def ground(m, v):
    """The roof of what is below: two broad steps of marble, green at the edge."""
    quay, step = outline(SHAPE["quay"]), outline(SHAPE["step"])
    edge = m.uneven(quay, 5, 0.12)
    m.land(edge, Y["quay"], -1.4, 0.8).paint("choirPale")
    sea_floor(m, edge, near=3, far=9, shallow="choirShallow", deep="choirSea")
    # A roof goes down from here on every side, in ribs, and is lost in the blue.
    count = 14
    for i in range(count):
        a = (i + 0.5) / count * math.tau
        x, z = math.cos(a), math.sin(a)
        m.loft(
            [
                [(x * r - z * w, y, z * r + x * w), (x * r - z * w, y - 0.7, z * r + x * w), (x * r + z * w, y - 0.7, z * r - x * w), (x * r + z * w, y, z * r - x * w)]
                for r, y, w in ((18, -0.7, 0.5), (31, -2.4, 0.4))
            ]
        ).paint("choirShade")
    # The moulding along the edge of it, wet and green.
    for (ax, az), (bx, bz) in zip(quay, quay[1:] + quay[:1]):
        long = math.hypot(bx - ax, bz - az)
        face = math.degrees(math.atan2(bx - ax, bz - az))
        x, z = (ax + bx) / 2, (az + bz) / 2
        m.box(0.7, 0.3, long).turn(face).at(x, 0.36, z).paint("choirWeed")
        m.box(0.5, 0.24, long).turn(face).at(x * 0.995, 0.6, z * 0.995).paint("choirWhite")
    m.land(step, Y["step"], Y["quay"] - 0.1, 0.16).paint("choirShade")
    m.land([(x * 1.012, z * 1.012) for x, z in step], Y["step"] - 0.02, Y["step"] - 0.26).paint("choirWhite")
    slabs(m, quay, Y["quay"], 2.3, ("choirPale", "choirWhite", "choirMid"), (step,))
    slabs(m, step, Y["step"], 1.9, ("choirWhite", "choirPale", "choirPale"))
    blotches(m, quay, Y["quay"] + 0.03, ("choirWeed", "choirWeedLight", "choirWeed"), 16, (0.6, 1.7), (step,))
    # A band of gold tiles from the stairs to the door of the tower.
    for i in range(6):
        for x in (-0.5, 0.5):
            m.box(0.84, 0.05, 0.84).at(x + 0.5, Y["step"] + 0.01, 4.2 - i * 1.2).paint(("choirGold", "choirGoldPale")[(i + (x > 0)) % 2])


# --- The Spire ------------------------------------------------------------------


def lancet(m, wide, high, deep=0.2, glass=None, frame="choirPale", kind=1):
    """A pointed window that is lit from the far side, its foot at y = 0 and its glass at z = 0."""
    glass = glass or PANES
    body = high - wide * 0.8
    m.box(wide + 0.34, body, deep).at(0, 0, -deep / 2).paint(frame)
    m.prism(wide + 0.34, wide * 0.95, deep).at(0, body, -deep / 2).paint(frame)
    rows = max(2, round(body / 0.8))
    for i in range(rows):
        for s in (-1, 1):
            m.box(wide / 2 - 0.05, body / rows - 0.07, 0.08).at(s * wide / 4, i * body / rows + 0.05, 0.02).paint(glass[(i * 2 + (s > 0) * kind) % len(glass)]).use("window")
    m.prism(wide - 0.06, wide * 0.74, 0.08).at(0, body, 0.02).paint("choirGoldPale").use("window")


@spire("choir-spire-foot")
def spire_foot(m, v):
    """The lowest of what looks out: eight sides, a buttress on every corner, and a door that nobody has shut since."""
    m.lathe([(4.7, 0), (4.7, 0.5), (4.35, 0.6)], 8).turn(22.5).paint("choirShade")
    m.lathe([(4.1, 0.5), (3.85, 7.0)], 8).turn(22.5).paint("choirWhite")
    m.lathe([(4.2, 2.9), (4.2, 3.15)], 8).turn(22.5).paint("choirGold")
    for i in range(8):
        a = (i + 0.5) / 8 * math.tau
        x, z = math.sin(a), math.cos(a)
        face = math.degrees(a)
        m.box(0.8, 5.2, 1.0).turn(face).at(4.35 * x, 0, 4.35 * z).paint("choirPale")
        m.prism(0.8, 0.9, 1.0).turn(face).at(4.35 * x, 5.2, 4.35 * z).paint("choirShade")
    for i in range(8):
        with m.group() as side:
            if i == 0:
                m.box(2.0, 2.1, 0.3).at(0, 0, 0).paint("choirGold")
                m.prism(2.0, 1.2, 0.3).at(0, 2.1, 0).paint("choirGold")
                m.box(1.5, 2.1, 0.2).at(0, 0, 0.1).paint("choirDeep")
                m.prism(1.5, 0.9, 0.2).at(0, 2.1, 0.1).paint("paneAmber").use("flame")
                m.box(2.4, 0.2, 0.8).at(0, 0, 0.4).paint("choirPale")
            else:
                with m.group() as window:
                    lancet(m, 1.3, 2.5, kind=i)
                window.at(0, 0.8 if i in (3, 4, 5) else 3.6, 0)
        side.turn(i * 45).at(3.86 * math.sin(i * math.tau / 8), 0.5, 3.86 * math.cos(i * math.tau / 8))
    # Weed hangs from the ledge as far as the sea has been.
    for i in range(12):
        a = i / 12 * math.tau + 0.2
        long = m.between(0.8, 2.0)
        m.box(0.3, long, 0.12).turn(math.degrees(a)).at(4.24 * math.sin(a), 2.95 - long, 4.24 * math.cos(a)).paint(("choirWeed", "choirWeedLight")[i % 2])
    m.lathe([(4.0, 6.6), (4.3, 6.85), (4.3, 7.05)], 8).turn(22.5).paint("choirGold")
    m.light(0, 2.6, 4.6)
    m.stands(8.6)


@spire("choir-spire-belfry", sits="free")
def spire_belfry(m, v):
    """Open on every side: the one bell that is still above water. It rings when the sea leans on the city."""
    m.lathe([(4.1, 0), (4.1, 0.4), (3.6, 0.5)], 8).turn(22.5).paint("choirPale")
    for i in range(8):
        a = (i + 0.5) / 8 * math.tau
        x, z = math.sin(a), math.cos(a)
        m.box(0.7, 4.6, 0.7).turn(math.degrees(a)).at(3.5 * x, 0.4, 3.5 * z).paint("choirWhite")
        m.box(0.9, 0.3, 0.9).turn(math.degrees(a)).at(3.5 * x, 3.5, 3.5 * z).paint("choirGold")
        m.pyramid(0.7, 1.6, 0.7).turn(math.degrees(a)).at(3.8 * x, 5.8, 3.8 * z).paint("choirPale")
    # Pointed heads between the posts.
    for i in range(8):
        a = i / 8 * math.tau
        with m.group() as arch:
            for s in (-1, 1):
                m.box(0.36, 1.7, 0.5).tilt(z=s * 40).at(s * 1.06, 3.72, 0).paint("choirPale")
        arch.turn(math.degrees(a)).at(3.24 * math.sin(a), 0, 3.24 * math.cos(a))
    m.lathe([(3.8, 5.1), (4.0, 5.4), (4.0, 5.8), (3.5, 6.4)], 8).turn(22.5).paint("choirWhite")
    m.lathe([(4.06, 5.45), (4.06, 5.65)], 8).turn(22.5).paint("choirGold")
    m.lathe([(1.9, 0), (1.75, 0.2), (1.3, 1.1), (1.05, 2.0), (0.4, 2.5)], 10).at(0, 1.5, 0).paint("choirGoldPale")
    m.lathe([(1.96, 0), (1.96, 0.22)], 10).at(0, 1.44, 0).paint("choirGold")
    m.ball(0.36, 1).at(0, 1.0, 0).paint("copperGreen")
    m.box(5.8, 0.4, 0.4).at(0, 4.1, 0).paint("choirDeep")
    m.light(0, 2.2, 3.2)


@spire("choir-spire-top", sits="free")
def spire_top(m, v):
    """The needle: ribs of gold up its corners, small windows, and a fish on the very top that sings."""
    levels = ((3.4, 0), (2.5, 2.6), (1.6, 5.2), (0.7, 7.8), (0.2, 9.0))
    for (r0, y0), (r1, y1), colour in zip(levels, levels[1:], ("choirWhite", "choirPale", "choirWhite", "choirGold")):
        m.lathe([(r0, y0), (r1, y1)], 8).turn(22.5).paint(colour)
    for y, r in ((2.5, 2.62), (5.1, 1.72), (7.6, 0.84)):
        m.lathe([(r, y), (r, y + 0.22)], 8).turn(22.5).paint("choirGold")
    for i in range(8):
        a = (i + 0.5) / 8 * math.tau
        for k in range(4):
            t = (k + 0.7) / 4.4
            r = 3.4 - 2.7 * t + 0.12
            m.box(0.2, 0.34, 0.34).tilt(x=20).turn(math.degrees(a)).at(r * math.sin(a), 7.8 * t, r * math.cos(a)).paint("choirGoldPale" if k % 2 else "choirShade")
    for i in range(4):
        a = i / 4 * math.tau
        with m.group() as dormer:
            m.box(0.9, 1.0, 0.8).paint("choirPale")
            m.prism(0.9, 0.9, 0.8).at(0, 1.0, 0).paint("choirShade")
            m.box(0.5, 0.8, 0.1).at(0, 0.14, 0.4).paint(PANES[i]).use("window")
        dormer.turn(math.degrees(a)).at(2.75 * math.sin(a), 0.8, 2.75 * math.cos(a))
    m.ball(0.3, 1).at(0, 8.9, 0).paint("choirGoldPale")
    m.box(0.12, 0.26, 0.9).at(0, 9.46, 0).paint("choirGold")
    m.loft([[(0.05, 9.4, -0.4), (0.05, 9.8, -0.4), (-0.05, 9.8, -0.4), (-0.05, 9.4, -0.4)], [(0, 9.6, -0.1)] * 4]).paint("choirGold")


@thing("choir-pinnacle", 2, sits="water")
def pinnacle(m, v):
    """The top of something else that is down there."""
    tall = (4.6, 3.0)[v]
    m.lathe([(1.7, -0.9), (1.4, 0.8)], 6).paint("choirWeed")
    m.lathe([(1.36, 0.8), (1.1, tall * 0.5)], 6).paint("choirPale")
    m.lathe([(1.34, tall * 0.5), (1.34, tall * 0.5 + 0.22)], 6).paint("choirGold")
    m.lathe([(1.1, tall * 0.5 + 0.2), (0.12, tall)], 6).paint("choirWhite")
    for i in range(6):
        a = (i + 0.5) / 6 * math.tau
        x, z = math.cos(a), math.sin(a)
        m.box(0.2, 0.5, 0.2).at(1.24 * x, tall * 0.5 + 0.2, 1.24 * z).paint("choirShade")
        if i % 2 == v:
            m.box(0.5, tall * 0.26, 0.1).turn(90 - math.degrees(a)).at(1.14 * x, tall * 0.5 - tall * 0.3, 1.14 * z).paint(PANES[i % 5]).use("window")
    m.ball(0.2, 1).at(0, tall - 0.12, 0).paint("choirGoldPale")
    for i in range(7):
        a = i / 7 * math.tau
        m.box(0.8, 0.14, 0.34).turn(-math.degrees(a) + 90).at(1.75 * math.cos(a), 0.44, 1.75 * math.sin(a)).paint("choirFoam")
    m.stands(3.0)


# --- What stands on it, and below as well -----------------------------------------


@thing("choir-singer", 3)
def singer(m, v):
    """One of the singers: a stone gown in folds, hands before it, and its mouth open. The third keeps its mouth shut."""
    m.box(1.0, 0.36, 1.0).paint("choirShade")
    m.box(0.86, 0.12, 0.86).at(0, 0.36, 0).paint("choirGold")
    m.lathe([(0.44, 0), (0.38, 0.5), (0.3, 1.1), (0.34, 1.42), (0.16, 1.62)], 8).at(0, 0.48, 0).paint("choirWhite")
    for i in range(6):
        a = i / 6 * math.tau
        m.box(0.09, 1.0, 0.09).tilt(x=-5 * math.cos(a), z=5 * math.sin(a)).at(0.42 * math.sin(a), 0.48, 0.42 * math.cos(a)).paint("choirPale")
    # A sleeve from each shoulder to the hands, which hold a book, or one another.
    for s in (-1, 1):
        m.box(0.2, 0.62, 0.22).tilt(x=-58, z=s * 14).at(s * 0.32, 1.72, 0.1).paint("choirPale")
        m.box(0.24, 0.34, 0.2).at(s * 0.16, 1.24, 0.46).paint("choirShade")
    if v == 0:
        m.box(0.56, 0.06, 0.4).tilt(x=28).at(0, 1.5, 0.56).paint("choirGold")
        m.box(0.48, 0.05, 0.34).tilt(x=28).at(0, 1.55, 0.56).paint("choirWhite")
    else:
        m.box(0.24, 0.2, 0.2).at(0, 1.46, 0.5).paint("choirWhite")
    head = {0: -14, 1: -8, 2: 16}[v]
    with m.group() as top:
        m.box(0.4, 0.46, 0.4).paint("choirWhite")
        m.box(0.48, 0.3, 0.46).at(0, 0.24, -0.05).paint("choirPale")
        for s in (-1, 1):
            m.box(0.08, 0.05, 0.04).at(s * 0.1, 0.25, 0.2).paint("choirDeep")
        if v == 2:
            m.box(0.14, 0.04, 0.04).at(0, 0.1, 0.2).paint("choirDeep")
        else:
            m.box(0.18, 0.18, 0.04).at(0, 0.03, 0.2).paint("choirDeep")
            m.box(0.1, 0.1, 0.06).at(0, 0.07, 0.2).paint("choirGold").use("flame")
        m.lathe([(0.34, 0), (0.34, 0.07)], 8).at(0, 0.58, -0.04).paint("choirGold")
    top.tilt(x=head).at(0, 2.08, 0)
    m.stands(1.0)


@thing("choir-lamp")
def lamp(m, v):
    """A tall branch of gold with three bells on it, and a light in each: what the city is lit by."""
    m.lathe([(0.34, 0), (0.3, 0.12), (0.12, 0.2)], 6).paint("choirShade")
    m.cylinder(0.07, 2.2, 6).at(0, 0.16, 0).paint("choirGold")
    for i in range(3):
        a = i / 3 * math.tau + 0.5
        x, z = math.sin(a), math.cos(a)
        m.box(0.07, 0.07, 0.5).turn(math.degrees(a)).at(0.24 * x, 2.16, 0.24 * z).paint("choirGold")
        m.lathe([(0.2, 0), (0.15, 0.2), (0.05, 0.32)], 6).at(0.46 * x, 1.86, 0.46 * z).paint("choirGoldPale")
        m.ball(0.12, 1).at(0.46 * x, 1.68, 0.46 * z).paint("lampPaper").use("flame")
    m.cone(0.12, 0.34, 6).at(0, 2.32, 0).paint("choirGoldPale")
    m.light(0, 1.9, 0)
    m.stands(0.5)


@thing("choir-shrine")
def shrine(m, v):
    """A niche with a lamp in it, a sill as wide as a bed, and a pillow."""
    m.box(2.0, 0.4, 1.3).paint("choirShade")
    m.box(1.9, 2.0, 0.4).at(0, 0.4, -0.4).paint("choirWhite")
    m.prism(1.9, 1.2, 0.4).at(0, 2.4, -0.4).paint("choirWhite")
    for s in (-1, 1):
        m.box(0.3, 2.0, 0.9).at(s * 0.82, 0.4, -0.1).paint("choirPale")
        m.pyramid(0.36, 0.9, 0.5).at(s * 0.82, 2.4, 0.1).paint("choirGold")
    m.box(1.2, 1.6, 0.06).at(0, 0.5, -0.18).paint("choirDeep")
    m.prism(1.2, 0.7, 0.06).at(0, 2.1, -0.18).paint("paneBlue").use("window")
    m.lathe([(0.1, 0), (0.2, 0.2), (0.12, 0.44)], 6).at(0, 1.5, 0).paint("lampPaper").use("flame")
    m.cylinder(0.03, 0.6, 5).at(0, 1.94, 0).paint("choirGold")
    m.box(0.9, 0.2, 0.5).at(0, 0.4, 0.3).paint("paintWhite")
    m.box(0.7, 0.08, 0.36).at(0, 0.6, 0.3).paint("wallPink")
    m.light(0, 1.7, 0.5)
    m.stands(2.0, 1.3)


@thing("choir-winch")
def winch(m, v):
    """The diving bell of Gasp: a great green bell with a window, hung on a crane, half over the water."""
    m.box(3.0, 0.24, 2.2).at(1.2, 0, 0).paint("choirShade")
    for z in (-0.7, 0.7):
        m.box(0.3, 4.4, 0.3).tilt(z=18).at(1.8, 0.2, z).paint("stormPlank")
        m.box(0.24, 2.6, 0.24).tilt(z=-34).at(1.0, 0.2, z).paint("stormPlankDark")
    m.box(2.2, 0.34, 0.5).at(-0.2, 4.2, 0).paint("stormPlank")
    # The drum, with its rope, and a crank.
    m.cylinder(0.5, 1.3, 9).tilt(x=90).at(1.8, 1.4, -0.65).paint("rope")
    for z in (-0.72, 0.6):
        m.cylinder(0.66, 0.12, 9).tilt(x=90).at(1.8, 1.4, z).paint("wetCopper")
    m.box(0.1, 0.7, 0.1).tilt(z=30).at(1.8, 1.4, 0.9).paint("iron")
    m.box(0.08, 1.7, 0.08).at(-0.9, 2.6, 0).paint("rope")
    m.lathe([(1.15, 0), (1.05, 0.25), (0.95, 1.5), (0.6, 2.1), (0.2, 2.3)], 10).at(-0.9, 0.3, 0).paint("copperGreen")
    m.lathe([(1.2, 0), (1.2, 0.2)], 10).at(-0.9, 0.24, 0).paint("choirGold")
    m.lathe([(0.99, 0), (0.97, 0.14)], 10).at(-0.9, 1.7, 0).paint("choirGold")
    for a in (0, 90, 180, 270):
        with m.group() as port:
            m.cylinder(0.32, 0.1, 8).tilt(x=90).at(0, 0, 0).paint("choirGold")
            m.cylinder(0.22, 0.13, 8).tilt(x=90).at(0, 0, 0).paint("lampPaper").use("window")
        port.turn(a).at(-0.9 + 1.0 * math.sin(math.radians(a)), 1.2, 1.0 * math.cos(math.radians(a)))
    m.light(-0.9, 1.3, 1.1)
    m.stands(2.6, 2.4, 0.2, 0)


def suit(m, cloth, trim, hat, visor):
    """A diving suit on a stand, with nobody in it."""
    for s in (-1, 1):
        m.box(0.24, 0.7, 0.28).at(s * 0.16, 0.12, 0).paint(cloth)
        m.box(0.28, 0.18, 0.42).at(s * 0.16, 0, 0.05).paint("bootLeatherDark")
        m.box(0.2, 0.66, 0.24).tilt(z=s * 16).at(s * 0.42, 0.72, 0).paint(cloth)
        m.box(0.18, 0.16, 0.2).at(s * 0.5, 0.58, 0).paint(trim)
    m.box(0.64, 0.66, 0.4).at(0, 0.76, 0).paint(cloth)
    m.lathe([(0.4, 0), (0.3, 0.14)], 8).at(0, 1.38, 0).paint(trim)
    m.lathe([(0.26, 0), (0.34, 0.16), (0.32, 0.36), (0.16, 0.52)], 8).at(0, 1.5, 0).paint(hat)
    m.cylinder(0.19, 0.12, 8).tilt(x=90).at(0, 1.76, 0.24).paint(trim)
    m.cylinder(0.13, 0.15, 8).tilt(x=90).at(0, 1.76, 0.25).paint(visor)


@thing("choir-suits")
def suits(m, v):
    """Brasse's shelf: one of canvas, one of brass, and slates that have come up, pinned above them."""
    m.box(3.2, 0.2, 1.1).paint("stormPlankDark")
    m.box(3.2, 2.3, 0.14).at(0, 0.2, -0.46).paint("stormPlank")
    m.box(3.5, 0.14, 1.0).tilt(x=12).at(0, 2.5, -0.1).paint("canvasBlue")
    for x in (-0.8, 0.8):
        m.box(0.7, 0.16, 1.02).tilt(x=12).at(x, 2.5, -0.1).paint("paintWhite")
    for i, x in enumerate((-1.2, 1.25)):
        m.box(0.42, 0.3, 0.05).tilt(z=(-6, 5, 9)[i]).at(x, 1.9, -0.36).paint("stormSlateDark")
    with m.group() as one:
        suit(m, "canvas", "wetCopper", "wetCopper", "lampSky")
    one.at(-0.75, 0.2, 0)
    with m.group() as two:
        suit(m, "choirGold", "choirGoldPale", "choirGoldPale", "paneTeal")
    two.at(0.75, 0.2, 0)
    m.stands(3.2, 1.1)


@thing("choir-jars")
def jars(m, v):
    """Gasp's shelf of air, by the season. Autumn is nearly out."""
    for s in (-1, 1):
        m.box(0.14, 1.9, 0.7).at(s * 1.25, 0, 0).paint("stormPlankDark")
    for y in (0.4, 1.05, 1.7):
        m.box(2.6, 0.1, 0.7).at(0, y, 0).paint("stormPlank")
    for j, (y, colour, count) in enumerate(((0.5, "choirWeedLight", 5), (1.15, "sunGold", 5), (1.8, "mapleOrange", 1))):
        for i in range(count):
            x = -1.0 + i * 0.5
            m.lathe([(0.17, 0), (0.19, 0.2), (0.1, 0.34)], 5).at(x, y, 0).paint("lampSky")
            m.box(0.2, 0.12, 0.05).at(x, y + 0.08, 0.17).paint(colour)
    m.stands(2.7, 0.8)


@thing("choir-buoy", sits="water")
def buoy(m, v):
    """A bell buoy: a cage of green copper, a gold bell, and a lamp that is not always under water."""
    m.lathe([(1.0, -0.6), (1.3, -0.1), (1.3, 0.35), (0.9, 0.6)], 8).paint("canvasRed")
    m.lathe([(1.33, 0.02), (1.33, 0.2)], 8).paint("paintWhite")
    for i in range(4):
        a = (i + 0.5) / 4 * math.tau
        x, z = math.sin(a), math.cos(a)
        m.box(0.14, 2.3, 0.14).tilt(x=-13 * z, z=13 * x).at(0.85 * x, 0.5, 0.85 * z).paint("copperGreen")
    m.lathe([(0.45, 0), (0.45, 0.16)], 8).at(0, 2.7, 0).paint("copperGreen")
    m.lathe([(0.44, 0), (0.36, 0.14), (0.24, 0.5), (0.08, 0.66)], 8).at(0, 1.5, 0).paint("choirGold")
    m.ball(0.12, 1).at(0, 1.3, 0).paint("iron")
    m.ball(0.24, 1).at(0, 2.84, 0).paint("lampPaper").use("flame")
    m.light(0, 3.0, 0)
    m.stands(2.6)


@thing("choir-suit-part")
def suit_part(m, v):
    """A part of an old suit, being used for something else: a brass hat with a geranium in it."""
    m.lathe([(0.2, 0), (0.32, 0.12), (0.3, 0.36), (0.24, 0.44)], 8).paint("brass")
    m.cylinder(0.17, 0.1, 8).tilt(x=90).at(0, 0.22, 0.24).paint("bronze")
    m.cylinder(0.11, 0.13, 8).tilt(x=90).at(0, 0.22, 0.25).paint("lampSky")
    m.cylinder(0.22, 0.05, 8).at(0, 0.42, 0).paint("peat")
    for i in range(5):
        a = i / 5 * math.tau
        x, z = math.sin(a), math.cos(a)
        m.box(0.04, 0.24, 0.04).at(0.1 * x, 0.44, 0.1 * z).paint("leaves")
        m.box(0.16, 0.05, 0.12).turn(math.degrees(a)).at(0.17 * x, 0.52, 0.17 * z).paint("leavesLight")
        m.ball(0.08, 1).at(0.1 * x, 0.66, 0.1 * z).paint(("paintRed", "coralPink")[i % 2])
    m.stands(0.62)


@thing("choir-chain", sits="free")
def city_chain(m, v):
    """A chain as thick as a person, straight down through the water. For whoever has finished the tale."""
    chain(m, (0, -0.95, 0), (0, 9.2, 0), "copperGreen", 0.7, 0.2)
