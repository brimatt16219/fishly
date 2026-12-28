"""
The Overnight Wood (task 5.14): an islet with a pond, a great root that takes fish back,
a board on which somebody counts, and seven mounds. What stands on the mounds is a model
of its own with a version for each age of the wood, which the page puts there
(`apps/client/src/fleeting/WoodShow.ts`). With it here: the stone bowls that rain fills on
three older islets (task 5.55).

The outlines are game data in packages/content/src/places/overnightWood.json, round the
place's own middle; what stands where is in overnightWood.ts beside it.
"""

import json
import math
import os

from insides import slab
from kit import grow, model

_MAP = os.path.join(
    os.path.dirname(os.path.abspath(__file__)),
    "..", "..", "packages", "content", "src", "places", "overnightWood.json",
)
with open(_MAP, encoding="utf-8") as _file:
    SHAPE = json.load(_file)

GROUP = "islet-overnight-wood"
LAWN = 0.95


def here(name, variants=1, sits="ground"):
    return model(name, GROUP, variants=variants, sits=sits)


def within(outline, x, z):
    inside = False
    for (ax, az), (bx, bz) in zip(outline, outline[1:] + outline[:1]):
        if (az > z) != (bz > z) and x < (bx - ax) * (z - az) / (bz - az) + ax:
            inside = not inside
    return inside


@here("isle-overnight-wood", sits="water")
def isle(m, v):
    """Dark soft ground like a ploughed bed, a pond with a lip of moss, and roots that come out of the shore to drink."""
    land = [tuple(c) for c in SHAPE["land"]]
    pond = [tuple(c) for c in SHAPE["pond"]["outline"]]
    m.land(m.uneven(grow(land, 4.2), 6, 0.9), -1.6, -6, 6).paint("seabedDeep")
    m.land(m.uneven(grow(land, 1.5), 4, 0.4), -0.2, -2.6, 1.6).paint("leafLitterDark")
    slab(m, grow(land, 0.42), LAWN - 0.3, 2.4, [grow(pond, 0.1)]).paint("peat")
    slab(m, grow(land, 0.5), LAWN, 0.32, [pond]).paint("grassDark")
    # The bed of the pond.
    m.land(grow(pond, 0.3), -0.5, -1.2).paint("peat")
    m.land(grow(pond, -1.6), -0.42, -0.8).paint("fenMoss")
    for i, (x, z) in enumerate(pond):
        if i % 2:
            m.rock(m.between(0.26, 0.4)).at(x * 1.0 + (x - 1) * 0.09, LAWN - 0.05, z + (z + 3.6) * 0.09).paint(m.pick(("ruinMoss", "rock", "mossBlueDark")))
    # Trodden ground: from the jetty to the board, the root and the mounds.
    path = [(0, 12.6, 1.5), (-0.6, 10.4, 1.4), (-1.4, 8.4, 1.5), (-2.6, 6.8, 1.3), (-4.4, 3.4, 1.2), (-5.6, 1.2, 1.1), (-6, -1.2, 1.2), (2.6, 7, 1.2), (5.4, 5.6, 1.3)]
    for x, z, r in path:
        m.land(m.uneven([(x + math.cos(i / 7 * math.tau) * r, z + math.sin(i / 7 * math.tau) * r * 0.8) for i in range(7)], 9, 0.16), LAWN + 0.025, LAWN - 0.1).paint(m.pick(("fenRootTop", "leafLitterDark")))
    # Patches of brighter grass and moss.
    for _ in range(46):
        x, z = m.between(-13, 13), m.between(-13, 12)
        if not within(grow(land, -1.2), x, z) or within(grow(pond, 0.5), x, z):
            continue
        r = m.between(0.35, 0.9)
        m.cylinder(r, 0.03, 6).turn(m.between(0, 60)).at(x, LAWN, z).paint(m.pick(("grass", "fenMoss", "mossBlueDark", "fenMossSun")))
    # Roots over the edge, down to the sea.
    for i, (ax, az) in enumerate(land):
        bx, bz = land[(i + 1) % len(land)]
        x, z = (ax + bx) / 2, (az + bz) / 2
        if z > 12:
            continue
        a = math.degrees(math.atan2(x, z))
        with m.group() as root:
            m.box(0.3, 0.26, 1.3).at(0, LAWN - 0.08, -0.3).paint("trunk")
            m.box(0.24, 1.3, 0.26).at(0, -0.42, 0.42).paint("fenRoot")
            m.box(0.18, 0.2, 0.9).at(0.02, -0.5, 0.8).paint("bogWood")
        root.turn(a + m.between(-24, 24)).at(x, 0, z)


@here("wood-root")
def wood_root(m, v):
    """A great root that comes up by the pond and goes down into it again, worn smooth in the middle where hands were."""
    arc = [(-1.7, 0.12, 0.62), (-1.35, 0.75, 0.54), (-0.8, 1.35, 0.46), (0, 1.62, 0.4), (0.8, 1.35, 0.44), (1.35, 0.75, 0.52), (1.7, 0.12, 0.6)]
    ring = lambda x, y, r, dx, dy: [(x + dy * math.cos(a) * r, y - dx * math.cos(a) * r, math.sin(a) * r) for a in (k / 7 * math.tau for k in range(7))]
    rings = []
    for i, (x, y, r) in enumerate(arc):
        px, py, _ = arc[max(0, i - 1)]
        nx, ny, _ = arc[min(len(arc) - 1, i + 1)]
        long = math.hypot(nx - px, ny - py)
        rings.append(ring(x, y, r, (nx - px) / long, (ny - py) / long))
    m.loft(rings[:3]).paint("trunk")
    m.loft(rings[2:5]).paint("steamRootTop")
    m.loft(rings[4:]).paint("trunk")
    for x, turn in ((-1.7, 150), (-1.6, 30), (1.7, 200), (1.6, -20)):
        with m.group() as toe:
            m.loft([[(-0.24, 0, 0), (0.24, 0, 0), (0.12, 0.42, 0), (-0.12, 0.42, 0)], [(-0.08, 0, 1.2), (0.08, 0, 1.2), (0.04, 0.06, 1.2), (-0.04, 0.06, 1.2)]]).paint("fenRoot")
        toe.turn(turn).at(x, 0, 0)
    # Moss on its back, and a row of shoots that lean to whoever stands there.
    for x, y in ((-1.0, 1.55), (-0.45, 1.86), (0.35, 1.92), (0.95, 1.6)):
        m.box(0.42, 0.1, 0.4).at(x, y - 0.02, 0).paint(m.pick(("ruinMoss", "fenMossSun")))
        m.box(0.05, 0.26, 0.05).at(x, y + 0.06, 0.05).paint("springTurf")
        m.box(0.18, 0.04, 0.1).at(x + 0.05, y + 0.3, 0.05).paint("springPale")
    m.stands(3.9, 1.1)


@here("wood-tally")
def wood_tally(m, v):
    """The board of Hollis Tally: strokes in fives, a great many, a chalk on a string and a small roof against the rain."""
    for x in (-0.72, 0.72):
        m.box(0.13, 2.0, 0.13).at(x, 0, 0).paint("post")
    m.box(1.5, 1.1, 0.08).at(0, 0.72, 0).paint("inkIndigo")
    for y in (0.68, 1.8):
        m.box(1.6, 0.09, 0.14).at(0, y, 0).paint("plank")
    for row in range(3):
        for col in range(3):
            x, y = -0.56 + col * 0.42, 1.52 - row * 0.28
            if row == 2 and col > 0:
                continue
            for k in range(4):
                m.box(0.025, 0.17, 0.02).at(x + k * 0.055, y, 0.05).paint("birchBark")
            m.box(0.27, 0.025, 0.02).tilt(z=26).at(x + 0.08, y + 0.08, 0.06).paint("birchBark")
    m.prism(1.9, 0.34, 0.62).at(0, 1.96, 0).paint("roofBlue")
    m.box(0.02, 0.34, 0.02).at(0.62, 0.44, 0.08).paint("rope")
    m.box(0.06, 0.13, 0.06).at(0.62, 0.34, 0.08).paint("paintWhite")
    m.stands(1.6, 0.4)


@here("wood-shed")
def wood_shed(m, v):
    """A counting house of one room, with a stove pipe, a bench, and a ruler up its corner that goes on over the roof."""
    m.box(3.0, 2.1, 2.6).at(0, 0, 0).paint("woodPale")
    for i in range(6):
        m.box(0.05, 2.1, 0.04).at(-1.25 + i * 0.5, 0, 1.3).paint("plank")
    m.prism(3.7, 1.3, 3.2).at(0, 2.05, 0).paint("mapleOrange")
    m.prism(3.76, 0.5, 0.2).at(0, 2.05, 1.62).paint("maple")
    m.box(0.8, 1.6, 0.1).at(-0.6, 0, 1.33).paint("steamGreen")
    m.ball(0.05).at(-0.34, 0.78, 1.4).paint("brass")
    m.box(0.66, 0.6, 0.08).at(0.72, 0.9, 1.33).paint("windowLit").use("window")
    m.box(0.8, 0.08, 0.14).at(0.72, 0.84, 1.36).paint("plank")
    m.box(0.05, 0.6, 0.1).at(0.72, 0.9, 1.35).paint("plank")
    m.box(1.1, 0.09, 0.36).at(0.72, 0.42, 1.62).paint("plank")
    for x in (0.3, 1.14):
        m.box(0.08, 0.42, 0.3).at(x, 0, 1.62).paint("post")
    m.cylinder(0.13, 1.1, 7).at(0.9, 2.5, -0.5).paint("iron")
    m.cone(0.24, 0.2, 7).at(0.9, 3.6, -0.5).paint("iron")
    # The ruler: marked in years, none of them longer than a night.
    m.box(0.16, 4.2, 0.08).at(1.62, 0, 1.36).paint("paintWhite")
    for i in range(12):
        m.box(0.16 if i % 3 == 0 else 0.09, 0.04, 0.03).at(1.62, 0.3 + i * 0.33, 1.41).paint("paintRed")
    m.stands(3.1, 2.8)


@here("wood-mound")
def wood_mound(m, v):
    """A heap of dark earth, patted flat, with a peg in it."""
    m.lathe([(1.15, 0), (1.0, 0.16), (0.62, 0.3), (0, 0.34)], 8).paint("peat")
    m.lathe([(0.62, 0.0), (0.4, 0.08), (0, 0.1)], 7).at(0, 0.27, 0).paint("leafLitterDark")
    m.box(0.07, 0.62, 0.07).at(0.86, 0, 0.42).paint("plank")
    m.box(0.26, 0.17, 0.05).at(0.86, 0.48, 0.45).paint("birchBark")
    m.stands(1.1)


def _trunk(m, tall, wide, colour, arms=()):
    m.cylinder(wide, tall, 7, wide * 0.55).paint(colour)
    for i in range(4):
        with m.group() as toe:
            m.box(wide * 0.7, 0.24, wide * 2).at(0, 0, wide * 1.1).paint(colour)
        toe.turn(i * 90 + 30)
    for y, turn, long, lift in arms:
        with m.group() as arm:
            m.cylinder(wide * 0.42, long, 5, wide * 0.2).tilt(x=90 - lift).paint(colour)
        arm.turn(turn).at(0, y, 0)


def _crown(m, balls, colours):
    for i, (x, y, z, r) in enumerate(balls):
        m.ball(r, 1).roughen(0.12).turn(m.between(0, 70)).at(x, y - r, z).paint(colours[i % len(colours)])


@here("wood-tree", 5)
def wood_tree(m, v):
    """One tree in five ages: a shoot; a birch in its first leaf; a full crown; the same in fruit and gold; bare under snow."""
    arms = ((2.3, 40, 1.5, 40), (2.7, 160, 1.4, 45), (3.1, 280, 1.3, 50))
    if v == 0:
        m.cylinder(0.07, 0.62, 5, 0.05).paint("springTurf")
        for side in (-1, 1):
            m.loft([[(0, 0.6, -0.05), (0, 0.6, 0.05), (0, 0.66, 0)], [(side * 0.34, 0.76, -0.18), (side * 0.34, 0.76, 0.18), (side * 0.34, 0.82, 0)], [(side * 0.62, 0.7, -0.03), (side * 0.62, 0.7, 0.03), (side * 0.62, 0.73, 0)]]).paint("springPale")
        m.ball(0.09).at(0, 0.62, 0).paint("birchLeafPale")
    elif v == 1:
        _trunk(m, 2.7, 0.13, "birchBark", ((1.5, 60, 0.8, 50), (1.9, 230, 0.8, 50)))
        for y in (0.5, 1.0, 1.6):
            m.box(0.2, 0.06, 0.12).at(0.05, y, 0.06).paint("hairBrown")
        _crown(m, [(0, 3.0, 0, 0.62), (0.55, 2.3, 0.3, 0.42), (-0.5, 2.6, -0.35, 0.42), (0.1, 3.6, 0, 0.36)], ("birchLeaf", "springPale", "birchLeafPale", "springTurf"))
    elif v in (2, 3):
        _trunk(m, 3.6, 0.32, "trunk", arms)
        spots = [(0, 4.4, 0, 1.35), (1.15, 3.7, 0.5, 0.95), (-1.0, 3.8, 0.7, 0.95), (0.1, 3.7, -1.15, 1.0), (0.4, 5.3, 0.1, 0.8), (-0.6, 4.9, -0.5, 0.7)]
        _crown(m, spots, ("leaves", "steamGreen", "leavesLight", "hallLeaf") if v == 2 else ("mapleOrange", "mapleGold", "maple", "meadowGold"))
        if v == 3:
            for i in range(9):
                a = i / 9 * math.tau
                m.ball(0.17).at(math.cos(a) * 1.35, 2.75 + (i % 3) * 0.3, math.sin(a) * 1.35).paint("paintRed" if i % 3 else "sunGold")
            for x, z in ((0.9, 1.1), (-1.2, 0.5), (0.3, -1.2)):
                m.ball(0.15).at(x, 0, z).paint("coralRed")
    else:
        _trunk(m, 3.7, 0.32, "trunk", (*arms, (1.9, 220, 1.0, 35), (3.5, 100, 1.1, 70), (3.5, 330, 1.0, 65)))
        for y, turn, long, lift in arms:
            a, up = math.radians(turn), math.radians(lift)
            x, z, top = math.sin(a) * math.cos(up) * long, math.cos(a) * math.cos(up) * long, y + math.sin(up) * long
            m.box(0.34, 0.12, 0.34).at(x * 0.7, y + (top - y) * 0.7 + 0.08, z * 0.7).paint("snow")
            for d in (-30, 34):
                with m.group() as twig:
                    m.cylinder(0.06, 0.75, 4, 0.03).tilt(x=34).paint("fenRoot")
                twig.turn(turn + d).at(x, top - 0.06, z)
        m.lathe([(0.75, 0), (0.6, 0.12), (0, 0.18)], 7).at(0.1, 0.22, 0.1).paint("snow")


@here("wood-wicked", 3)
def wood_wicked(m, v):
    """What each tree is on a wicked night: bare and violet, with a knothole for a mouth and two lit eyes over it."""
    arms = ((2.2, 35 + v * 40, 1.7, 48), (2.7, 165 + v * 30, 1.5, 38), (3.1, 285 - v * 25, 1.4, 55), (3.4, 90 + v * 20, 1.0, 68))
    _trunk(m, 3.8, 0.36, "nightViolet", arms)
    for y, turn, long, lift in arms:
        a, up = math.radians(turn), math.radians(lift)
        x, z, top = math.sin(a) * math.cos(up) * long, math.cos(a) * math.cos(up) * long, y + math.sin(up) * long
        for d in (-42, 6, 48):
            with m.group() as twig:
                m.cylinder(0.055, 0.7, 4, 0.02).tilt(x=52).paint("slateViolet")
            twig.turn(turn + d).at(x, top - 0.08, z)
    for i in range(3):
        m.box(0.1, 0.8, 0.05).turn(i * 120 + 70).at(math.sin(math.radians(i * 120 + 70)) * 0.3, 0.3 + i * 0.7, math.cos(math.radians(i * 120 + 70)) * 0.3).paint("slateViolet")
    # The face looks out of the front of it.
    wide = 0.28 + v * 0.05
    m.box(wide, 0.2 + v * 0.06, 0.08).at(0, 1.02, 0.27).paint("iceBlack")
    for x in (-0.09, 0.04):
        m.box(0.06, 0.09, 0.05).at(x, 1.14 + v * 0.05, 0.31).paint("dustWhite")
    for side in (-1, 1):
        m.box(0.13, 0.1, 0.07).tilt(z=side * 18).at(side * 0.14, 1.48, 0.25).paint("lampYellow").use("lamp")


@here("wood-pincher", 2)
def wood_pincher(m, v):
    """One of the small folk of the wicked nights, to the knee of a player: all ears, eyes and fingers. The second has a hat on."""
    for side in (-1, 1):
        m.box(0.13, 0.12, 0.24).at(side * 0.12, 0, 0.05).paint("iceBlack")
        m.cylinder(0.05, 0.2, 5).at(side * 0.12, 0.08, 0).paint("slateViolet")
    m.lathe([(0.2, 0.22), (0.27, 0.4), (0.2, 0.62), (0, 0.7)], 7).paint("fenMoss")
    m.ball(0.27, 1).scale(1.15, 0.95, 1).at(0, 0.58, 0.02).paint("nightViolet")
    for side in (-1, 1):
        m.loft([[(side * 0.24, 0.8, 0), (side * 0.24, 0.92, 0), (side * 0.24, 0.86, 0.06)], [(side * 0.62, 1.04, -0.08), (side * 0.62, 1.06, -0.08), (side * 0.62, 1.05, -0.06)]]).paint("paneViolet")
        m.box(0.13, 0.15, 0.06).at(side * 0.12, 0.8, 0.25).paint("lampYellow").use("lamp")
        m.box(0.05, 0.1, 0.04).at(side * 0.1, 0.82, 0.29).paint("iceBlack")
        # The long arms, held up before it, with three fingers each.
        m.cylinder(0.04, 0.36, 5).tilt(x=62).at(side * 0.24, 0.5, 0.06).paint("nightViolet")
        for f in (-1, 0, 1):
            m.box(0.035, 0.12, 0.035).at(side * 0.24 + f * 0.05, 0.66, 0.38).paint("paneViolet")
    m.box(0.2, 0.04, 0.05).at(0, 0.7, 0.27).paint("iceBlack")
    if v == 1:
        m.cylinder(0.44, 0.05, 9).at(0, 1.06, 0).paint("meadowGold")
        m.cylinder(0.25, 0.2, 8, 0.19).at(0, 1.1, 0).paint("meadowGold")
        m.cylinder(0.258, 0.06, 8, 0.245).at(0, 1.12, 0).paint("coralRed")


@here("wood-litter", 3)
def wood_litter(m, v):
    """What lies about in an age of it: flowers, windfalls in leaves, and snow."""
    if v == 0:
        for i in range(7):
            a = i * 2.4
            x, z = math.cos(a) * 0.17 * i, math.sin(a) * 0.17 * i
            m.box(0.04, 0.2, 0.04).at(x, 0, z).paint("springTurfDark")
            m.box(0.17, 0.07, 0.17).turn(i * 31).at(x, 0.18, z).paint(("blossom", "paintWhite", "coralYellow")[i % 3])
    elif v == 1:
        for i in range(11):
            a = i * 2.4
            r = 0.12 * i
            m.box(0.24, 0.03, 0.17).turn(i * 47).at(math.cos(a) * r, 0, math.sin(a) * r).paint(("maple", "mapleGold", "mapleOrange", "leafLitter")[i % 4])
        m.ball(0.14).at(0.4, 0, 0.3).paint("coralRed")
        m.ball(0.14).at(-0.6, 0, 0.1).paint("sunGold")
    else:
        m.lathe([(1.2, 0), (0.95, 0.09), (0, 0.14)], 8).roughen(0.05).paint("snow")
        m.lathe([(0.6, 0), (0.4, 0.07), (0, 0.1)], 7).at(1.0, 0, 0.5).paint("dustWhite")


@model("bit-rain-bowl", "kit-clutter")
def rain_bowl(m, v):
    """A stone bowl older than whatever is round it, a groove worn in its lip, and a stopper on a chain."""
    # One skin from its foot over the lip and down inside: a lathe that ends open is given a lid.
    m.lathe([(1.55, -0.2), (1.72, 0.1), (1.95, 0.5), (1.95, 0.74), (1.6, 0.74), (1.46, 0.2), (0, 0.2)], 8).paint("ruinStone")
    m.cylinder(1.46, 0.03, 8).at(0, 0.19, 0).paint("fenStoneWet")
    for i in range(8):
        a = i / 8 * math.tau
        m.box(1.44, 0.08, 0.34).turn(90 - math.degrees(a)).at(math.cos(a) * 1.64, 0.7, math.sin(a) * 1.64).paint("ruinTop")
    for i in range(8):
        a = i / 8 * math.tau
        m.box(0.5, 0.12, 0.06).turn(90 - math.degrees(a)).at(math.cos(a) * 1.86, 0.44, math.sin(a) * 1.86).paint(("poolTurquoise", "ruinDark")[i % 2])
    for x, z in ((1.7, 0.5), (-1.3, 1.3), (-0.6, -1.7)):
        m.box(0.5, 0.05, 0.3).turn(m.between(0, 90)).at(x, 0.77, z).paint("ruinMossTop")
    # The stopper, at rest on the lip, with its chain.
    m.cylinder(0.2, 0.17, 7, 0.15).at(1.3, 0.78, -1.2).paint("copperGreen")
    for i in range(4):
        m.box(0.09, 0.05, 0.09).turn(i * 45).at(1.06 - i * 0.16, 0.8 - i * 0.12, -1.0 + i * 0.16).paint("iron")
    m.stands(3.4)
