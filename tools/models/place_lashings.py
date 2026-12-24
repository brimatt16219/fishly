"""
Lashings (task 5.67.1): a town made of wrecks. Most of what stands on it comes
from the kits (`kit_wrecks.py`, `kit_clutter.py`). In here is what belongs to it
and nowhere else: the ship that hangs over the lagoon in two great shears and
what holds her there, the bridges that are ropes, the place on the quay where
she used to lie, the lookout, the thirteenth ship in the Dregs, and the masts
that stand in the sea like the lamps of a lane.

How far apart things are is in packages/content/src/places/lashings.json, which
the game reads too.
"""

import json
import math
import os

from kit import model
from kit_growth import blade, limb, polar

GROUP = "islet-lashings"
with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "packages", "content", "src", "places", "lashings.json"), encoding="utf-8") as _file:
    SHAPE = json.load(_file)
BRIDGE, KEELSON, LOOKOUT = SHAPE["bridge"], SHAPE["keelson"], SHAPE["lookout"]


def lash(name, variants=1, sits="ground"):
    return model("lash-" + name, GROUP, variants=variants, sits=sits)


# --- The bed it all lies on ----------------------------------------------------------


def _mud(part):
    """Mud under the water, pale at the wrecks and dark towards the deep, with whatever has gone down into it."""

    @model("isle-lashings-" + part, "islet-lashings-" + part, sits="water")
    def bed(m, v):
        outline = [tuple(corner) for corner in SHAPE["mud"][part]]
        m.land(m.uneven(outline, 5, 0.6), -1.15, -3.2, 5).paint("fenStoneWet")
        middle = (sum(x for x, _ in outline) / len(outline), sum(z for _, z in outline) / len(outline))
        inner = [(middle[0] + (x - middle[0]) * 0.72, middle[1] + (z - middle[1]) * 0.72) for x, z in outline]
        m.land(m.uneven(inner, 5, 0.7), -0.72, -1.4, 1.2).paint("weedDark")
        for _ in range(26):
            t = m.between(0.1, 0.84)
            x, z = m.pick(outline)
            x, z = middle[0] + (x - middle[0]) * t + m.between(-3, 3), middle[1] + (z - middle[1]) * t + m.between(-3, 3)
            kind = m.pick((0, 0, 1, 2))
            if kind == 0:
                m.box(m.between(2, 5), 0.2, 0.4).tilt(z=m.between(-5, 5)).turn(m.between(0, 180)).at(x, -0.76, z).paint(m.pick(("wreckHullTop", "weedGrey", "verdigris")))
            elif kind == 1:
                m.rock(m.between(0.5, 1.0)).at(x, -0.82, z).paint(m.pick(("weedGrey", "fenStone", "verdigris")))
            else:
                m.cylinder(0.5, 0.2, 8).tilt(x=m.between(-20, 20)).at(x, -0.76, z).paint("verdigris")

    return bed


for _part in SHAPE["mud"]:
    _mud(_part)


# --- The ship that hangs --------------------------------------------------------------

# Her hull from stern to bow: how far along, half her width at the deck, how high her
# keel is there and how high her side. She is 28 m long and 9 wide, twice the ships under her.
RINGS = (
    (-13.0, 3.2, 1.5, 8.1),
    (-9.5, 4.1, 0.5, 7.8),
    (-6.2, 4.45, 0.1, 7.4),
    (-5.0, 4.5, 0.0, 5.4),
    (0.0, 4.6, 0.0, 5.3),
    (5.0, 4.3, 0.0, 5.5),
    (9.0, 3.2, 0.5, 6.2),
    (12.0, 1.6, 1.5, 6.9),
    (14.2, 0.2, 3.2, 7.3),
)
# How far out her side is, as a share of the deck's, and how far up: a round belly, and in again at the top.
BELLY = ((0.05, 0.0), (0.52, 0.08), (0.92, 0.26), (1.05, 0.48), (1.0, 0.7), (0.92, 1.0))
# Her hull is solid up to here, and above that only her sides go on, round her decks.
SOLID = 4
HUNG_DECK = SHAPE["hung"]["deck"] - SHAPE["hung"]["keel"]


def _ring(at):
    """Her hull at a spot along her."""
    for a, b in zip(RINGS, RINGS[1:]):
        if a[0] <= at <= b[0]:
            t = (at - a[0]) / (b[0] - a[0])
            return tuple(p + (q - p) * t for p, q in zip(a, b))
    return RINGS[-1]


def _between(z0, z1):
    return [_ring(z0)] + [r for r in RINGS if z0 < r[0] < z1] + [_ring(z1)]


def _skin(m, z0, z1, low, high, paint, out=0.0):
    """Her side from one height of the belly to another, as a closed band all the way round under her."""
    rows = []
    for z, w, keel, top in _between(z0, z1):
        side = [(k * w + out, keel + (top - keel) * t - (out if i == 0 else 0)) for i, (k, t) in enumerate(BELLY[low:high + 1])]
        rows.append([(-x, y, z) for x, y in reversed(side)] + [(x, y, z) for x, y in side])
    return m.loft(rows).paint(paint)


def _strip(m, z0, z1, low, high, wide, thick, paint):
    """A band along each side of her, from one share of her height to another."""
    for s in (-1, 1):
        rows = []
        for z, w, keel, top in _between(z0, z1):
            ya, yb = keel + (top - keel) * low, keel + (top - keel) * high
            xa, xb = w * wide[0], w * wide[1]
            rows.append([(s * (xa - thick), ya, z), (s * (xa + 0.1), ya, z), (s * (xb + 0.1), yb, z), (s * (xb - thick), yb, z)])
        m.loft(rows).paint(paint)


def _planks(m, z0, z1, heights):
    """Her deck, with a few darker boards in it."""
    rings = _between(z0, z1)
    at = lambda i: heights[min(i, len(heights) - 1)]
    m.loft([[(-w * 0.95, at(i) - 0.2, z), (w * 0.95, at(i) - 0.2, z), (w * 0.95, at(i), z), (-w * 0.95, at(i), z)] for i, (z, w, _, _) in enumerate(rings)]).paint("fenDeck")
    for k in (-0.66, -0.2, 0.3, 0.72):
        m.loft([[(w * k - 0.14, at(i) - 0.1, z), (w * k + 0.14, at(i) - 0.1, z), (w * k + 0.14, at(i) + 0.02, z), (w * k - 0.14, at(i) + 0.02, z)] for i, (z, w, _, _) in enumerate(rings)]).paint("fenWood")


@lash("hung-hull", 3, sits="free")
def hung_hull(m, v):
    """Her hull and decks from stern to bow, in three pieces that are laid at one spot."""
    z0, z1 = ((-13.0, -5.0), (-5.0, 5.0), (5.0, 14.2))[v]
    _skin(m, z0, z1, 0, 2, "ghostCloth")
    _skin(m, z0, z1, 2, SOLID, "ghostWall")
    _strip(m, z0, z1, 0.68, 0.97, (1.0, 0.92), 0.22, "ghostWall")
    _strip(m, z0, z1, 0.44, 0.5, (1.04, 1.05), 0.2, "ghostPath")
    _strip(m, z0, z1, 0.95, 1.02, (0.94, 0.94), 0.34, "ghostPath")
    if v == 0:
        _planks(m, -13.0, -6.2, (7.0,))
    elif v == 1:
        _planks(m, -6.2, 5.0, (HUNG_DECK,))
    else:
        _planks(m, 5.0, 13.4, (4.3, 4.9, 5.5, 5.9))
    # Barnacles on her belly, and weed that still drips.
    for i in range(4):
        z = z0 + (i + 0.5) * (z1 - z0) / 4
        _, w, keel, top = _ring(min(z, 12.6))
        for s in (-1, 1):
            m.cone(0.22, 0.26, 4).tilt(z=s * -110).at(s * w * 0.8, keel + (top - keel) * 0.17, z + 0.6).paint("ivoryDark")
            long = m.between(1.0, 2.3)
            x = s * w * 0.8
            blade(m, [(x, keel + 0.75, z), (x, keel + 0.6 - long * 0.5, z + 0.1), (x, keel + 0.6 - long, z)], (0.2, 0.17, 0), "weedDark" if (i + s) % 2 else "mossBlueDark", 0.3, side=(0, 1))
    m.stands()


def _pane(m, x, y, z, turn, wide=0.66, high=0.72):
    """A window of hers, with pale light in it."""
    with m.group() as one:
        m.box(wide + 0.24, high + 0.24, 0.12).at(0, -0.12, 0).paint("ghostPath")
        m.box(wide, high, 0.18).paint("wisp").use("lamp")
        m.box(0.08, high, 0.22).paint("ghostCloth")
    one.turn(turn).at(x, y, z)


@lash("hung-gallery", sits="free")
def hung_gallery(m, v):
    """Her back: a carved arch and a lamp over two rows of glass."""
    for y, count, wide in ((3.0, 4, 4.4), (5.2, 5, 5.3)):
        m.box(wide + 1.1, 0.22, 0.5).at(0, y - 0.38, -13.05).paint("ghostPath")
        for i in range(count):
            _pane(m, (i / (count - 1) - 0.5) * wide, y, -13.08, 180, 0.76, 1.1)
    m.loft([[(x, y, z) for x, y in ((-3.3, 7.1), (3.3, 7.1), (3.1, 8.2), (1.4, 9.1), (0, 9.4), (-1.4, 9.1), (-3.1, 8.2))] for z in (-13.3, -12.95)]).paint("ghostPath")
    m.cylinder(0.72, 0.16, 8).tilt(x=-90).at(0, 8.1, -13.28).paint("ghostWall")
    m.box(0.6, 1.0, 0.6).at(0, 9.3, -13.1).paint("wisp").use("lamp")
    m.pyramid(0.9, 0.44, 0.9).at(0, 10.3, -13.1).paint("ghostCloth")
    m.light(0, 9.8, -13.1)
    # The rudder, that has nothing left to steer in.
    m.loft([[(-0.12, y0, z), (0.12, y0, z), (0.12, y1, z), (-0.12, y1, z)] for z, y0, y1 in ((-14.6, 0.9, 3.0), (-13.0, 1.1, 5.2))]).paint("fenWood")
    m.stands()


@lash("hung-cabin", sits="free")
def hung_cabin(m, v):
    """The front of her cabin, and the windows down both sides of it. A candle goes about behind them, which the page moves."""
    m.box(8.3, 7.0 - HUNG_DECK + 0.1, 0.24).at(0, HUNG_DECK - 0.2, -6.1).paint("ghostWall")
    m.box(1.3, 2.0, 0.12).at(0, HUNG_DECK, -5.94).paint("ghostCloth")
    m.box(1.7, 0.16, 0.3).at(0, HUNG_DECK + 2.0, -5.94).paint("ghostPath")
    for x in (-2.4, 2.4):
        _pane(m, x, HUNG_DECK + 0.85, -5.96, 0, 0.8, 0.8)
    for x in (-2.4, 2.4):
        m.box(0.1, 0.7, 0.1).at(x, 7.0, -6.1).paint("ghostPath")
    m.box(8.2, 0.14, 0.2).at(0, 7.7, -6.1).paint("ghostPath")
    for s in (-1, 1):
        for i, z in enumerate((-11.4, -9.7, -6.9)):
            _, w, keel, top = _ring(z)
            _pane(m, s * w * (1.08 if i == 0 else 1.04), keel + (top - keel) * 0.62, z, s * (97 if i == 0 else 90), 0.72, 0.95)
    m.stands()


@lash("hung-mid", sits="free")
def hung_mid(m, v):
    """The waist of her: a long table, laid, a hatch with light under it, and what is left of her mainmast."""
    m.box(1.1, 0.14, 4.6).at(2.3, HUNG_DECK + 0.8, -1.6).paint("ghostPath")
    for z in (-3.4, 0.2):
        m.box(0.8, 0.8, 0.2).at(2.3, HUNG_DECK, z).paint("ghostCloth")
    for i in range(4):
        z = -3.3 + i * 1.15
        m.box(0.34, 0.14, 0.34).at(2.3, HUNG_DECK + 0.94, z).paint("spiritPale")
        for s in (-1, 1):
            m.box(0.42, 0.45, 0.42).at(2.3 + s * 0.95, HUNG_DECK, z + 0.1).paint("ghostCloth")
    m.box(2.2, 0.26, 2.2).at(-1.8, HUNG_DECK, -2.2).paint("ghostCloth")
    m.box(1.8, 0.06, 1.8).at(-1.8, HUNG_DECK + 0.24, -2.2).paint("wisp").use("lamp")
    for i in range(3):
        m.box(1.9, 0.08, 0.16).at(-1.8, HUNG_DECK + 0.3, -2.8 + i * 0.56).paint("fenWood")
    m.light(-1.8, HUNG_DECK + 0.9, -2.2)
    limb(m, [(0, HUNG_DECK - 0.1, 2.2, 0.5), (0, HUNG_DECK + 5, 2.1, 0.42), (0.1, HUNG_DECK + 9.2, 2.0, 0.34)], "fenWood", 6)
    for k in range(4):
        x, _, z = polar(0.24, k / 4)
        m.cone(0.16, 0.7 + 0.4 * (k % 2), 3).at(0.1 + x, HUNG_DECK + 9.1, 2.0 + z).paint("fenDeck")
    for y in (1.4, 7.2):
        m.cylinder(0.56, 0.3, 6).at(0, HUNG_DECK + y, 2.1).paint("rope")
    for s in (-1, 1):
        for z in (-2.6, 2.6):
            _, w, keel, top = _ring(z)
            _pane(m, s * w * 1.04, keel + (top - keel) * 0.52, z, s * 90, 0.62, 0.62)
    m.stands()


@lash("hung-fore", sits="free")
def hung_fore(m, v):
    """Her bow, with eyes in it that are shut, a rag of sail, and a lamp at the end of her bowsprit."""
    limb(m, [(0, 1.8, 13.0, 0.3), (0, 4.0, 14.6, 0.32), (0, 7.2, 15.0, 0.28), (0, 8.0, 15.4, 0.2)], "ghostPath", 5)
    limb(m, [(0, 6.2, 12.0, 0.34), (0, 7.8, 16.4, 0.28), (0, 9.4, 20.6, 0.14)], "fenWood", 6)
    m.cylinder(0.4, 0.3, 6).tilt(x=69).at(0, 7.4, 15.2).paint("ghostPath")
    m.box(0.5, 0.7, 0.5).at(0, 7.6, 20.2).paint("wisp").use("lamp")
    m.pyramid(0.74, 0.34, 0.74).at(0, 8.3, 20.2).paint("ghostCloth")
    m.box(0.06, 0.7, 0.06).at(0, 8.6, 20.2).paint("rope")
    m.light(0, 7.9, 20.2)
    # A lady at the bow with her hands over her face.
    with m.group() as lady:
        m.lathe([(0.6, 0), (0.8, 0.6), (0.5, 1.5), (0.62, 2.3), (0.3, 2.7)], 7).paint("spiritPale")
        m.ball(0.44).at(0, 2.6, 0.1).paint("moonWhite")
        m.ball(0.52).scale(1.05, 1, 0.9).at(0, 2.66, -0.12).paint("ghostWall")
        for s in (-1, 1):
            limb(m, [(s * 0.6, 2.2, 0.1, 0.16), (s * 0.66, 2.2, 0.6, 0.14), (s * 0.18, 2.95, 0.6, 0.13)], "spiritPale", 5)
    lady.tilt(x=24).at(0, 2.8, 14.3)
    for s in (-1, 1):
        m.box(1.0, 0.14, 0.14).turn(s * 62).at(s * 2.62, 4.7, 10.8).paint("ghostCloth")
    limb(m, [(0, 4.9, 8.0, 0.36), (0, 8.8, 7.9, 0.28), (0.1, 11.6, 7.8, 0.2)], "fenWood", 6)
    # What is left of a sail, and it still fills.
    limb(m, [(-3.4, 10.8, 7.9, 0.1), (0, 11.0, 7.9, 0.16), (3.0, 10.5, 7.9, 0.1)], "fenWood", 5)
    for x, long, wide in ((-2.5, 2.6, 0.7), (-1.2, 4.0, 0.6), (0.5, 1.8, 0.8), (1.9, 3.2, 0.7)):
        m.loft([[(x - wide, 10.8, 8.0), (x + wide, 10.8, 8.0), (x + wide, 10.8, 8.06), (x - wide, 10.8, 8.06)], [(x - wide * 0.8, 10.8 - long * 0.55, 8.7), (x + wide * 0.7, 10.8 - long * 0.55, 8.7), (x + wide * 0.7, 10.8 - long * 0.55, 8.76), (x - wide * 0.8, 10.8 - long * 0.55, 8.76)], [(x + wide * 0.2, 10.8 - long, 8.3)] * 4]).paint("spiritPale").use("leaves")
    m.stands()


@lash("hung-slings", sits="free")
def hung_slings(m, v):
    """
    What she hangs in: two ropes round her belly, as thick as a person, up to the
    crowns of the shears. The ends are where `lash-shears` has them.
    """
    for z, end in ((-8.0, -1), (7.4, 1)):
        _, w, keel, top = _ring(z)
        crown = (0, 17.2, end * 13.4)
        side = [(k * w + 0.24, keel + (top - keel) * t - (0.26 if i == 0 else 0)) for i, (k, t) in enumerate(BELLY)]
        path = [(-x, y, z) for x, y in reversed(side)] + [(x, y, z) for x, y in side]
        path = [(crown[0] - 0.3, crown[1], crown[2])] + path + [(crown[0] + 0.3, crown[1], crown[2])]
        for i, (a, b) in enumerate(zip(path, path[1:])):
            limb(m, [(*a, 0.3), (*b, 0.3)], "rope" if i % 2 else "crateDark", 5)
        for x, y in (side[-1], (-side[-1][0], side[-1][1])):
            m.box(0.8, 0.5, 0.9).at(x * 0.98, y - 0.1, z).paint("fenDeck")
        m.cylinder(0.7, 0.5, 8).tilt(z=90).at(0.25, crown[1] - 0.6, crown[2]).paint("iron")
    m.stands()


@lash("shears", 2, sits="water")
def shears(m, v):
    """
    Two masts out of the water that lean together, with half of a ship hanging in
    the fork: the feet 5.4 m each way along z, the crown 22.4 m up and 6.6 m to
    -x, and a stay from it down to +x: to the roof of a sawn stern, or to the rail of a whole one.
    """
    crown = (-6.6, 22.4, 0)
    end = (7.1, 5.0)[v]
    for s in (-1, 1):
        foot = (0, -2.5, s * 5.6)
        top = (crown[0] - 0.4, crown[1] + 1.3, -s * 0.5)
        at = lambda t: tuple(a + (b - a) * t for a, b in zip(foot, top))
        limb(m, [(*at(t), r) for t, r in ((0, 0.62), (0.3, 0.6), (0.65, 0.5), (1, 0.36))], "wreckHullTop" if s > 0 else "wreckHull", 7)
        for t in (0.13, 0.36, 0.6, 0.82):
            x, y, z = at(t)
            m.cylinder(0.72 - 0.24 * t, 0.42, 6).tilt(x=s * 12, z=14).at(x, y - 0.1, z).paint("rope")
        x, y, z = at(0.1)
        for k in range(5):
            px, _, pz = polar(0.62, k / 5)
            blade(m, [(x + px, y + 0.9, z + pz), (x + px * 1.4, y + 0.3, z + pz * 1.4), (x + px * 1.3, y - 0.4, z + pz * 1.3)], (0.16, 0.2, 0), "weedDark", 0.3, side=(pz, -px))
    # Rungs up one of them, for whoever has the lamp to do.
    for k in range(8):
        t = 0.24 + k * 0.09
        x, y, z = (a + (b - a) * t for a, b in zip((0, -2.5, 5.6), (crown[0] - 0.4, crown[1] + 1.3, -0.5)))
        m.box(0.16, 0.12, 1.5 - 0.5 * t).at(x + 0.42, y, z).paint("wreckDeck")
    # The crown: rope round both, and a lamp that is seen before anything else is.
    for k in range(3):
        m.cylinder(1.0 - 0.1 * k, 0.42, 8).at(crown[0], crown[1] - 1.0 + 0.46 * k, 0).paint("rope" if k % 2 else "crateDark")
    m.box(1.0, 1.3, 1.0).at(crown[0], crown[1] + 1.4, 0).paint("lantern").use("lamp")
    m.box(1.3, 0.16, 1.3).at(crown[0], crown[1] + 1.25, 0).paint("iron")
    m.pyramid(1.5, 0.8, 1.5).at(crown[0], crown[1] + 2.7, 0).paint("canvasRed")
    m.light(crown[0], crown[1] + 2.0, 0)
    limb(m, [(crown[0], crown[1] - 0.2, 0, 0.16), (5.2, 13.8, 0, 0.16), (18.4, end, 0, 0.16)], "rope", 4)
    limb(m, [(crown[0], crown[1] - 0.2, 0.2, 0.12), (4.6, 13.6, 0.9, 0.12), (17.8, end, 2.2, 0.12)], "rope", 4)
    m.stands(1.5, 12.6)


@lash("stay", 2, sits="free")
def stay(m, v):
    """A rope from a bollard on the quay up to her, taut: 13 m along -z and 9 m up, or shorter and steeper."""
    long, high = ((13.0, 8.6), (9.0, 8.0))[v]
    limb(m, [(0, 0.5, 0, 0.13), (0, high * 0.48, -long * 0.5, 0.13), (0, high, -long, 0.13)], "rope", 4)
    m.lathe([(0.34, 0), (0.3, 0.5), (0.46, 0.62), (0.46, 0.76), (0.2, 0.86)], 7).paint("iron")
    m.lathe([(0.36, 0.2), (0.42, 0.32), (0.36, 0.46)], 7).paint("rope")
    m.stands(0.7)


@lash("drawn-gangway", sits="ground")
def drawn_gangway(m, v):
    """A gangway hauled up on end between two posts, out of anybody's reach. It would go to her."""
    for s in (-1, 1):
        m.box(0.24, 2.6, 0.24).at(s * 0.95, 0, 0).paint("fenWood")
        m.pyramid(0.36, 0.24, 0.36).at(s * 0.95, 2.6, 0).paint("ghostPath")
    with m.group() as way:
        for i in range(8):
            m.box(1.5, 0.54, 0.1).at(0, i * 0.6, 0).paint("fenDeck" if i % 2 else "ghostPath")
        for s in (-1, 1):
            m.box(0.12, 4.8, 0.2).at(s * 0.66, 0, 0.02).paint("ghostCloth")
    way.tilt(x=9).at(0, 0.3, 0.1)
    for s in (-1, 1):
        limb(m, [(s * 0.95, 2.5, 0, 0.05), (s * 0.7, 4.6, 0.6, 0.05)], "rope", 3)
    # A bell on a string, and a slate with one line on it.
    m.lathe([(0.2, 1.0), (0.17, 1.1), (0.08, 1.35)], 7).at(1.3, 0.4, 0).paint("verdigris")
    m.box(0.4, 0.08, 0.1).at(1.2, 1.8, 0).paint("fenWood")
    m.box(0.62, 0.46, 0.06).at(0, 1.35, 0.32).tilt(z=-4).paint("wreckTar")
    m.box(0.4, 0.06, 0.03).at(0, 1.55, 0.35).tilt(z=-4).paint("paintWhite")
    m.stands(2.2, 0.5)


# --- Ropes to walk --------------------------------------------------------------------


@lash("bridge", 3, sits="free")
def bridge(m, v):
    """
    From waist to waist of two ships that lie at an angle, along x: 0 all rope, sagging,
    1 a fallen mast with boards on it, 2 doors, hatches and a table that nobody has asked back.
    """
    long, wide = BRIDGE["long"], BRIDGE["wide"]
    sag = lambda x: -((0.34, 0.1, 0.2)[v]) * (1 - (2 * x / long) ** 2)
    if v == 1:
        limb(m, [(-long / 2 - 0.5, -0.4, 0, 0.26), (0, -0.44, 0, 0.24), (long / 2 + 0.6, -0.38, 0, 0.17)], "wreckHullTop", 6)
        for x in (-3.0, -0.2, 2.6):
            m.cylinder(0.36, 0.3, 6).tilt(z=90).at(x, -0.42, 0).paint("rope")
    count = (15, 13, 7)[v]
    for i in range(count):
        x = -long / 2 + (i + 0.5) * long / count
        colours = (("wreckDeck", "wreckDeckDark", "woodPale"), ("wreckDeck", "woodPale", "wreckDeckDark"), ("door", "paintBlue", "wreckDeck", "clothMustard", "wreckDeckDark", "canvasRed", "door"))[v]
        with m.group() as board:
            deep = long / count - 0.06
            m.box(deep, 0.1, wide - (0.2 if v != 2 and i % 3 == 1 else 0)).at(0, -0.1, 0).paint(colours[i % len(colours)])
            if v == 2:
                m.box(deep * 0.66, 0.03, wide * 0.62).at(0, 0, 0).paint("wreckDeck" if i % 2 else "wreckHullTop")
                if i % 2 == 0:
                    m.box(0.1, 0.08, 0.1).at(deep * 0.36, 0, 0.5).paint("brass")
        board.turn(m.between(-2.5, 2.5)).at(x, sag(x), 0)
    for s in (-1, 1):
        z = s * (wide / 2 + 0.02)
        for x in (-long / 2 + 0.2, long / 2 - 0.2):
            m.box(0.2, 1.3, 0.2).at(x, -0.15, z).paint("wreckHullTop")
        steps = [-long / 2 + 0.2 + k * (long - 0.4) / 6 for k in range(7)]
        limb(m, [(x, sag(x) * 1.4 + 0.98, z, 0.06) for x in steps], "rope", 3)
        limb(m, [(x, sag(x) - 0.12, z, 0.07) for x in steps], "rope", 3)
        for x in steps[1:-1]:
            m.box(0.06, 1.05, 0.06).at(x, sag(x) - 0.1, z).paint("rope")
    m.box(0.26, 0.34, 0.26).at(-long / 2 + 0.2, 1.15, -wide / 2 - 0.02).paint("lantern").use("lamp")
    m.pyramid(0.38, 0.16, 0.38).at(-long / 2 + 0.2, 1.49, -wide / 2 - 0.02).paint("iron")
    m.light(-long / 2 + 0.2, 1.3, -wide / 2)
    m.stands(long, wide)


# --- The quay -------------------------------------------------------------------------


@lash("berth-board", sits="ground")
def berth_board(m, v):
    """A board with a ship painted on it, and an arrow that points straight up."""
    for s in (-1, 1):
        m.box(0.2, 2.3, 0.2).at(s * 0.95, 0, 0).paint("wreckHullTop")
    m.box(2.5, 1.35, 0.14).at(0, 0.95, 0.06).paint("paintWhite")
    m.box(2.7, 0.14, 0.24).at(0, 2.3, 0.06).paint("canvasRed")
    m.loft([[(x, y, z) for x, y in ((-0.75, 1.5), (-0.5, 1.2), (0.2, 1.2), (0.5, 1.55))] for z in (0.13, 0.16)]).paint("paintBlue")
    m.box(0.06, 0.5, 0.03).at(-0.2, 1.52, 0.145).paint("wreckHull")
    m.loft([[(x, y, z) for x, y in ((-0.15, 2.0), (-0.15, 1.6), (0.2, 1.62))] for z in (0.13, 0.16)]).paint("canvasRed")
    m.box(0.1, 0.62, 0.03).at(0.88, 1.15, 0.145).paint("eye")
    m.loft([[(x, y, z) for x, y in ((0.68, 1.72), (1.08, 1.72), (0.88, 2.05))] for z in (0.13, 0.16)]).paint("eye")
    m.stands(2.2, 0.3)


@lash("pump", sits="free")
def pump(m, v):
    """The town's pump: a tub, a long beam with a handle at each end, and a hose over the side. It is never still for long."""
    m.lathe([(0.8, 0), (0.88, 0.5), (0.8, 0.95)], 9).paint("wreckDeckDark")
    for y in (0.16, 0.66):
        m.lathe([(0.9, y), (0.92, y + 0.08), (0.9, y + 0.14)], 9).paint("brass")
    m.cylinder(0.3, 1.0, 8).at(0, 0.9, 0).paint("canvasRed")
    m.lathe([(0.4, 1.82), (0.4, 1.98), (0.1, 2.12)], 8).paint("brass")
    m.box(0.16, 0.9, 0.16).at(0, 1.6, 0).paint("iron")
    limb(m, [(0, 0.6, 0.6, 0.16), (0.1, 0.55, 1.3, 0.16), (0.1, 1.0, 2.0, 0.16), (0.1, 0.9, 2.7, 0.15), (0.1, -0.3, 3.0, 0.15)], "clothTeal", 6)
    m.cylinder(0.24, 0.3, 7).at(0.1, -0.5, 3.0).paint("brass")
    m.stands(2.0, 1.8)


@lash("pump-beam", sits="free")
def pump_beam(m, v):
    """The beam of the pump, about the pin it rocks on, which is 2.44 m up."""
    m.box(3.4, 0.16, 0.18).at(0, -0.08, 0).paint("wreckHullTop")
    m.cylinder(0.12, 0.3, 6).tilt(x=90).at(0, 0, -0.15).paint("brass")
    for s in (-1, 1):
        m.box(0.12, 0.12, 1.5).at(s * 1.6, -0.06, 0).paint("woodPale")
    m.stands()


@lash("tally", sits="wall")
def tally(m, v):
    """A door off its hinges with a mark for every day on it. It is nearly full, and there is a second one leaning behind."""
    m.box(1.3, 2.0, 0.1).at(0.5, 0.1, 0.06).tilt(z=-7).paint("paintBlue")
    m.box(1.4, 2.1, 0.12).at(0, 0.06, 0.18).tilt(z=3).paint("door")
    for row in range(5):
        for k in range(4):
            x = -0.46 + k * 0.3
            y = 0.3 + row * 0.34
            if row == 4 and k > 1:
                continue
            for i in (0, 1):
                m.box(0.04, 0.22, 0.02).at(x + i * 0.09, y, 0.255).paint("paintWhite")
    m.stands(1.6, 0.4, 0.2, 0.2)


@lash("names", sits="wall")
def names(m, v):
    """Five boards nailed over each other on a stern, a name on each. The one at the bottom has nearly gone."""
    for i, (x, y, wide, tilt, paint) in enumerate(((0.0, 0.0, 2.3, 0, "wreckTar"), (0.15, 0.34, 2.1, -3, "paintBlue"), (-0.2, 0.66, 2.0, 4, "canvasRed"), (0.1, 1.0, 1.8, -2, "clothMustard"), (-0.05, 1.32, 1.9, 1, "paintWhite"))):
        m.box(wide, 0.36, 0.1).tilt(z=tilt).at(x, y, 0.06 + 0.04 * i).paint(paint)
        for k in range(6 if i else 2):
            m.box(0.16, 0.14, 0.02).tilt(z=tilt).at(x - wide * 0.36 + k * wide * 0.14, y + 0.1 - k * 0.14 * wide * math.sin(math.radians(-tilt)), 0.12 + 0.04 * i).paint("eye" if paint in ("paintWhite", "clothMustard") else "canvas")
    m.stands()


# --- The lookout ----------------------------------------------------------------------


@lash("stair", sits="free")
def stair(m, v):
    """Up over a stern: its head at the origin, its foot 2.8 m lower at +z."""
    rise, run, wide = LOOKOUT["rise"], LOOKOUT["run"], LOOKOUT["width"]
    count = 9
    for i in range(count):
        m.box(wide, 0.12, run / count + 0.06).at(0, -rise + rise * (count - i) / count - 0.12, run * (i + 0.5) / count).paint("wreckDeck" if i % 2 else "wreckDeckDark")
    for s in (-1, 1):
        x = s * wide / 2
        m.loft([[(x - 0.07, y - 0.42, z), (x + 0.07, y - 0.42, z), (x + 0.07, y, z), (x - 0.07, y, z)] for y, z in ((0.0, -0.05), (-rise + 0.1, run))]).paint("wreckHull")
        for t in (0.04, 0.5, 0.96):
            m.box(0.12, 1.05, 0.12).at(x, -rise * t, run * t).paint("wreckHullTop")
        limb(m, [(x, 1.0, 0, 0.06), (x, 1.0 - rise, run, 0.06)], "rope", 4)
    m.stands(wide, run, 0, run / 2)


@lash("lookout", sits="free")
def lookout(m, v):
    """A floor of 4.4 m on the tops of three masts, with rails, an awning over a corner and a flag. Its head is at the origin."""
    side = LOOKOUT["side"]
    half = side / 2
    for i in range(9):
        z = -half + (i + 0.5) * side / 9
        m.box(side + (0.2 if i % 3 == 1 else 0), 0.12, side / 9 - 0.04).at(0, -0.12, z).paint(("wreckDeck", "woodPale", "wreckDeckDark")[i % 3])
    for x in (-1.6, 1.6):
        m.box(0.3, 0.26, side).at(x, -0.38, 0).paint("wreckHull")
    for x, z in ((-1.7, -1.7), (1.7, -1.7), (-1.7, 1.6), (1.7, 1.6)):
        limb(m, [(x * 1.35, -9.4, z * 1.35, 0.32), (x, -0.3, z, 0.24)], "wreckHullTop", 5)
        for y in (-7.4, -1.6):
            k = 1 + 0.35 * -y / 9.4
            m.cylinder(0.4, 0.28, 5).at(x * k, y, z * k).paint("rope" if y > -7 else "weedDark")
    for a, b in (((1.95, -5.0, -1.9), (1.95, -2.6, 1.9)), ((1.9, -5.0, 1.9), (-1.9, -2.6, 1.9))):
        limb(m, [(*a, 0.12), (*b, 0.12)], "wreckHull", 4)
    # Rails on three sides; the stair comes up on the fourth, at +z.
    posts = [(-half, -half), (0, -half), (half, -half), (half, 0), (half, half), (-half, 0), (-half, half)]
    for x, z in posts:
        m.box(0.16, 1.1, 0.16).at(x, 0, z).paint("wreckHullTop")
    for x, z, wide, deep in ((0, -half, side, 0.12), (half, 0, 0.12, side), (-half, 0, 0.12, side), (-half + 0.55, half, 1.1, 0.12), (half - 0.55, half, 1.1, 0.12)):
        for y in (0.48, 1.0):
            m.box(wide, 0.12, deep).at(x, y, z).paint("canvasRed" if y > 0.9 else "wreckDeckDark")
    # An awning out of a sail, over whoever is asleep.
    for x, z in ((-half, -half), (0, -half)):
        m.box(0.14, 2.6, 0.14).at(x, 0, z).paint("wreckHullTop")
    m.loft([[(-half - 0.2, 2.6 - 0.36 * k, -half - 0.2 + 2.0 * k), (0.2, 2.6 - 0.36 * k, -half - 0.2 + 2.0 * k), (0.2, 2.68 - 0.36 * k, -half - 0.2 + 2.0 * k), (-half - 0.2, 2.68 - 0.36 * k, -half - 0.2 + 2.0 * k)] for k in (0, 0.5, 1)]).paint("canvas")
    for x, z, wide, deep, paint in ((-1.85, -1.4, 0.36, 1.96, "canvasRed"), (-0.5, -1.4, 0.36, 1.96, "canvasRed"), (-1.18, -1.0, 0.56, 0.44, "canvasBlue"), (-0.08, -1.8, 0.34, 0.36, "coralYellow")):
        m.box(wide, 0.03, deep).tilt(x=10.2).at(x, 2.675 - 0.18 * (z + half + 0.2), z).paint(paint)
    limb(m, [(half - 0.1, 0, -half + 0.1, 0.14), (half - 0.1, 5.6, -half + 0.1, 0.09)], "wreckHullTop", 5)
    m.loft([[(half - 0.1 + x, y, -half + 0.1 + k), (half - 0.1 + x, y + 1.0, -half + 0.1 + k), (half - 0.06 + x, y + 1.0, -half + 0.1 + k), (half - 0.06 + x, y, -half + 0.1 + k)] for x, y, k in ((0, 4.4, 0.1), (0.2, 4.3, 0.9), (0.05, 4.2, 1.8))]).paint("coralYellow").use("leaves")
    m.box(0.36, 0.46, 0.36).at(half - 0.1, 5.6, -half + 0.1).paint("lantern").use("lamp")
    m.light(half - 0.1, 5.9, -half + 0.1)
    m.stands(side, side)


# --- The lane of masts, and the Dregs --------------------------------------------------


@lash("lane-mast", 2, sits="water")
def lane_mast(m, v):
    """All that shows of a ship: a mast 12 m out of the water with a lamp at its head, and a yard. The second leans, and has a nest on it."""
    with m.group() as one:
        limb(m, [(0, -2.5, 0, 0.44), (0, 5, 0, 0.36), (0, 11.6, 0, 0.2)], "wreckHull", 7)
        for y in (1.3, 4.6, 8.4):
            m.cylinder(0.5 - 0.02 * y, 0.34, 7).at(0, y, 0).paint("rope")
        limb(m, [(-3.0, 7.0, 0.3, 0.1), (0, 7.3, 0.34, 0.18), (3.2, 7.5, 0.3, 0.1)], "wreckHullTop", 5)
        for i, (x, long) in enumerate(((-2.1, 2.0), (-1.0, 3.2), (1.4, 1.4), (2.4, 2.6))[:4 - v]):
            m.loft([[(x - 0.5, 7.2, 0.36), (x + 0.5, 7.3, 0.36), (x + 0.5, 7.3, 0.42), (x - 0.5, 7.2, 0.42)], [(x - 0.4, 7.2 - long * 0.6, 0.6), (x + 0.4, 7.2 - long * 0.6, 0.6), (x + 0.4, 7.2 - long * 0.6, 0.66), (x - 0.4, 7.2 - long * 0.6, 0.66)], [(x + 0.1, 7.2 - long, 0.5)] * 4]).paint("canvasRed" if i == 1 else "canvas").use("leaves")
        if v:
            m.lathe([(0.4, 8.7), (1.0, 9.0), (1.1, 9.7), (0.98, 9.7), (0.9, 9.05)], 8).paint("wreckDeckDark")
            m.ball(0.3).scale(1.3, 0.8, 1).at(0.2, 9.6, 0.1).paint("paintWhite")
            m.ball(0.17).at(0.55, 9.9, 0.2).paint("paintWhite")
            m.cone(0.07, 0.24, 4).tilt(z=-90).at(0.7, 10.06, 0.2).paint("coralOrange")
        m.box(0.62, 0.8, 0.62).at(0, 11.6, 0).paint("lantern").use("lamp")
        m.box(0.8, 0.1, 0.8).at(0, 11.5, 0).paint("iron")
        m.pyramid(0.9, 0.46, 0.9).at(0, 12.4, 0).paint("iron")
        m.light(0, 12.0, 0)
        for k in range(6):
            x, _, z = polar(0.42, k / 6)
            blade(m, [(x, 1.1, z), (x * 1.5, 0.5, z * 1.5), (x * 1.4, -0.2, z * 1.4)], (0.16, 0.2, 0), "weedDark" if k % 2 else "weedGrey", 0.3, side=(z, -x))
    one.tilt(z=(2, -9)[v], x=(0, 5)[v])
    m.stands(1.0)


@lash("rib", 3, sits="water")
def rib(m, v):
    """
    A pair of ribs of the thirteenth ship, 11 m apart and 9 m high, over a keel that
    runs along z: whole, with one broken off, and two stumps. She was longer than any ship there has been.
    """
    curve = lambda s, n, tip: [(s * x, y, 0, r) for x, y, r in ((1.2, -1.4, 0.44), (4.0, -0.4, 0.46), (5.7, 1.8, 0.44), (5.9, 4.4, 0.4), (5.0, 7.2, 0.34), (3.6, 9.2, 0.26))[:n]] + [(s * tip[0], tip[1], 0.1, 0.1)]
    whole = (2.9, 9.9)
    left, right = (((6, whole), (6, whole)), ((6, whole), (3, (5.9, 3.0))), ((4, (5.6, 5.2)), (2, (4.9, 0.9))))[v]
    for s, (n, tip) in ((-1, left), (1, right)):
        limb(m, curve(s, n, tip), "fenWood", 6)
        if n > 3:
            limb(m, [(x, y + 0.02, z + 0.34, r * 0.5) for x, y, z, r in curve(s, min(n, 5), tip)[1:-1]], "fenDeck", 4)
        for k, (x, y, _, r) in enumerate(curve(s, n, tip)[1:4]):
            blade(m, [(x, y + 0.2, 0.4), (x + s * 0.1, y - 0.6, 0.62), (x, y - 1.5 - 0.3 * k, 0.44)], (0.2, 0.26, 0), "weedDark" if k % 2 else "mossBlueDark", 0.3, side=(1, 0))
        m.cone(0.26, 0.3, 6).tilt(z=s * 80).at(s * 5.4, 1.4, 0.3).paint("ivoryDark")
        m.cone(0.2, 0.24, 6).tilt(z=s * 80).at(s * 5.7, 2.4, -0.2).paint("ivoryDark")
    # The one lamp that hangs in her, on the whole pair only.
    if v == 0:
        limb(m, [(-3.0, 9.7, 0, 0.05), (0, 8.6, 0, 0.05), (3.0, 9.7, 0, 0.05)], "rope", 3)
    m.stands()


@lash("keelson", 3, sits="water")
def keelson(m, v):
    """4 m of her keel, along z, as wide as a street and worn flat by feet. The second is mossy, the third has a hollow with water in it."""
    long, wide, top = KEELSON["long"], KEELSON["wide"], KEELSON["top"]
    w = wide / 2
    m.loft([[(-w - 0.25, -1.4, z), (w + 0.25, -1.4, z), (w, top, z), (-w, top, z)] for z in (-long / 2, long / 2)]).paint("fenWood")
    for x, colour in ((-0.72, "fenDeck"), (0.05, "fenDeck"), (0.78, "weedGrey")):
        m.box(0.5, 0.05, long - 0.1).at(x, top - 0.02, 0).paint(colour)
    m.box(wide + 0.3, 0.2, 0.36).at(0, top - 0.24, long * 0.25).paint("iron")
    if v:
        for i in range(3):
            m.ball(0.4).scale(1.3, 0.3, 1).at(m.between(-0.9, 0.9) + 0.5 * v, top - 0.12, m.between(-1.6, 1.6)).paint("mossBlue")
    if v == 2:
        m.cylinder(0.42, 0.05, 8).at(-0.5, top + 0.005, -0.6).paint("poolTurquoise")
    for s in (-1, 1):
        for k in range(3):
            z = -1.4 + 1.3 * k + 0.3 * v
            blade(m, [(s * w, top - 0.05, z), (s * (w + 0.26), top - 0.6, z), (s * (w + 0.24), -0.2, z)], (0.2, 0.24, 0), "weedDark" if k % 2 else "weedGrey", 0.3, side=(0, 1))
    m.stands(wide, long)


@lash("stern-post", sits="water")
def stern_post(m, v):
    """
    The end of her: a post that broke off 4 m up, her rudder, and a carved board
    that has come down to the water, with nothing left to read on it but one
    letter, cut right through. All of it is low, or it would hide whoever stands before it.
    """
    limb(m, [(0, -1.5, 0, 0.66), (0, 2.2, -0.2, 0.62), (0.1, 3.5, -0.4, 0.5)], "fenWood", 7)
    for x, z, tall in ((-0.22, -0.3, 0.9), (0.24, -0.5, 0.5), (0.1, -0.2, 0.7)):
        m.cone(0.2, tall, 4).at(x, 3.3, z).paint("fenDeck")
    m.loft([[(-0.16, y0, z), (0.16, y0, z), (0.16, y1, z), (-0.16, y1, z)] for z, y0, y1 in ((-3.0, -1.0, 1.3), (-0.5, -1.2, 2.7))]).paint("weedGrey")
    for y in (0.5, 1.8):
        m.box(0.5, 0.26, 1.5).at(0, y, -1.1).paint("verdigris")
    with m.group() as board:
        # Round the letter, which is an L or a T that has lost its other arm.
        m.box(1.9, 1.2, 0.24).at(-2.75, 0, 0).paint("fenDeck")
        m.box(4.0, 1.2, 0.24).at(1.1, 0, 0).paint("fenDeck")
        m.box(0.6, 0.5, 0.24).at(-1.2, 0.7, 0).paint("fenDeck")
        m.box(0.9, 0.2, 0.24).at(-1.35, 0, 0).paint("fenDeck")
        m.box(0.34, 0.5, 0.24).at(-1.02, 0.5, 0).paint("fenDeck")
        m.box(0.9, 1.1, 0.06).at(-1.35, 0.05, 0).paint("wreckTar")
        for y in (-0.16, 1.2):
            m.box(6.9, 0.2, 0.36).at(-0.3, y, 0).paint("verdigris")
        # A scroll at each end, as shipwrights had time for then.
        for x in (-3.75, 3.2):
            m.cylinder(0.62, 0.3, 9).tilt(x=90).at(x, 0.6, -0.15).paint("fenWood")
            m.cylinder(0.3, 0.38, 7).tilt(x=90).at(x, 0.6, -0.19).paint("verdigris")
        for i in range(5):
            m.cylinder(0.17, 0.32, 6).tilt(x=90).at(i * 0.66, 0.6, -0.16).paint("bronzeDark")
        for i in range(6):
            x = -3.2 + i * 1.15
            for z in (-0.18, 0.18):
                blade(m, [(x, 0.05, z), (x + 0.1, -0.5, z * 1.8), (x, -1.0 - 0.3 * (i % 3), z * 1.2)], (0.18, 0.22, 0), "weedDark" if i % 2 else "mossBlueDark", 0.3, side=(1, 0))
    board.tilt(z=-6).at(-0.4, 0.95, 0.95)
    m.stands(1.4, 3.6, 0, -1.0)


@lash("bell", sits="water")
def bell(m, v):
    """The bell of the Dregs, gone green, in a frame that leans, on legs that stand in the water. The swell rings it, and nobody answers."""
    with m.group() as one:
        for s in (-1, 1):
            limb(m, [(s * 1.6, -1.6, 0, 0.28), (s * 0.95, 4.2, 0, 0.2)], "wreckHull", 6)
            limb(m, [(s * 1.6, -1.6, -1.5, 0.2), (s * 1.0, 3.5, 0, 0.14)], "wreckHullTop", 5)
            m.cylinder(0.4, 0.26, 6).at(s * 1.32, 0.6, 0).paint("weedDark")
            blade(m, [(s * 1.4, 0.7, 0.2), (s * 1.5, 0.2, 0.4), (s * 1.45, -0.3, 0.3)], (0.2, 0.22, 0), "mossBlueDark", 0.3, side=(1, 0))
        m.box(2.9, 0.34, 0.4).at(0, 4.1, 0).paint("wreckHullTop")
        m.pyramid(3.3, 0.7, 1.2).at(0, 4.44, 0).paint("verdigris")
    one.tilt(z=-5)
    m.stands(3.4, 0.8)


@lash("bell-cup", sits="free")
def bell_cup(m, v):
    """The bell itself, hung from its origin, 3.3 m up in the frame."""
    m.lathe([(0.95, -2.1), (0.86, -1.9), (0.6, -1.1), (0.48, -0.5), (0.16, -0.25), (0.1, 0)], 9).paint("bronze")
    m.lathe([(0.97, -2.02), (1.0, -1.94), (0.96, -1.84)], 9).paint("bronzeDark")
    m.ball(0.2).at(0, -2.35, 0).paint("iron")
    m.box(0.07, 0.7, 0.07).at(0, -3.0, 0).paint("rope")
    m.stands()


@lash("drop-lamp", 2, sits="water")
def drop_lamp(m, v):
    """A cork float with a ring on it, from which a lamp hangs down into the Drop. The second is a ball of green glass in a net."""
    if v == 0:
        m.lathe([(0.34, -0.12), (0.42, 0.06), (0.32, 0.22)], 8).paint("canvasRed")
        m.lathe([(0.3, 0.2), (0.12, 0.3)], 8).paint("canvas")
        limb(m, [(0, 0.25, 0, 0.05), (0, 0.95, 0, 0.04)], "wreckHullTop", 4)
        m.loft([[(0.02, 0.92, z), (0.02, 0.6, z), (0.05, 0.6, z), (0.05, 0.92, z)] for z in (0.02, 0.4)]).paint("coralYellow").use("leaves")
    else:
        m.ball(0.5, 2).at(0, -0.34, 0).paint("glassGreen")
        m.ball(0.13).at(-0.12, 0.42, 0.28).paint("glassPale")
        for k in range(5):
            x, _, z = polar(1, k / 5)
            limb(m, [(x * r, y, z * r, 0.05) for r, y in ((0.51, 0.12), (0.46, 0.4), (0.26, 0.6), (0.03, 0.67))], "rope", 3)
        m.lathe([(0.52, 0.06), (0.54, 0.11), (0.5, 0.17)], 9).paint("rope")
        m.box(0.12, 0.2, 0.12).at(0, 0.6, 0).paint("woodPale")
    m.box(0.05, 1.2, 0.05).at(0, -1.3, 0).paint("rope")
    m.box(0.5, 0.6, 0.5).at(0, -1.8, 0).paint("lantern").use("flame")
    m.stands()


@lash("leak", 1, sits="ground")
def leak(m, v):
    """A board that has let go, a round wet hole in it, and a puddle that is getting on."""
    m.cylinder(0.85, 0.03, 9).at(0, 0.0, 0.1).paint("poolDeep")
    m.cylinder(0.55, 0.045, 8).at(0.1, 0.0, 0.15).paint("poolTurquoise")
    m.box(0.95, 0.08, 0.26).at(-0.1, 0.05, -0.22).turn(14).tilt(z=7).paint("wreckDeckDark")
    m.cylinder(0.17, 0.07, 8).at(0.1, 0.02, 0.12).paint("wreckTar")
    for k in range(3):
        x, _, z = polar(0.12, k / 3)
        limb(m, [(0.1, 0.05, 0.12, 0.05), (0.1 + x, 0.62 + 0.14 * k, 0.12 + z, 0.05), (0.1 + x * 2.6, 0.3, 0.12 + z * 2.6, 0.0)], "poolFilm", 4)


@lash("leak-stopped", 1, sits="ground")
def leak_stopped(m, v):
    """The same with a cork in it as large as a fist, tied down with a bow."""
    m.cylinder(0.5, 0.025, 8).at(0.1, 0.0, 0.15).paint("wreckHull")
    m.cylinder(0.2, 0.2, 8, top=0.24).at(0.1, 0.0, 0.12).paint("woodPale")
    m.box(0.6, 0.05, 0.08).at(0.1, 0.2, 0.12).turn(30).paint("canvasRed")
    m.box(0.6, 0.05, 0.08).at(0.1, 0.2, 0.12).turn(-60).paint("canvasRed")
    m.ball(0.09).at(0.1, 0.2, 0.12).paint("canvasRed")


# --- What decks have on them besides what people put there ---------------------------------


@lash("hatch", 2)
def hatch(m, v):
    """The way down into her hold, 1.9 by 1.5 m and a step high: a grating with the dark under it, or sailcloth tied over it for good."""
    m.box(1.9, 0.1, 1.5).paint("wreckHull")
    if v == 0:
        m.box(1.56, 0.02, 1.16).at(0, 0.095, 0).paint("wreckTar")
        for i in range(5):
            m.box(0.1, 0.03, 1.2).at(-0.62 + i * 0.31, 0.1, 0).paint("woodPale")
        for i in range(4):
            m.box(1.6, 0.03, 0.09).at(0, 0.115, -0.42 + i * 0.28).paint("wreckDeckDark")
    else:
        m.box(1.8, 0.05, 1.4).at(0, 0.09, 0).paint("canvas")
        for x in (-0.55, 0.55):
            m.box(0.32, 0.02, 1.42).at(x, 0.13, 0).paint("dyeMain")
        for z in (-0.4, 0.4):
            m.box(1.96, 0.03, 0.07).at(0, 0.145, z).paint("rope")
        for s in (-1, 1):
            m.box(0.34, 0.05, 0.1).turn(28 * s).at(0.1 * s, 0.17, 0.4).paint("rope")
    m.stands()


@lash("patch", 3)
def patch(m, v):
    """Where a deck has been mended with what there was, and tied down, for nobody here may use a nail."""
    boards = (
        ((-0.6, 0.0, 1.5, "woodPale"), (-0.2, 0.1, 1.8, "canvasBlue"), (0.2, -0.05, 1.6, "woodPale"), (0.6, 0.08, 1.7, "wreckDeckDark")),
        ((-0.4, 0.0, 1.9, "crate"), (0.0, 0.12, 2.2, "canvasRed"), (0.4, -0.1, 2.0, "crate")),
        ((-0.8, 0.0, 1.2, "fenDeck"), (-0.4, 0.1, 1.5, "wreckDeckDark"), (0.0, 0.0, 1.4, "clothTeal"), (0.4, 0.14, 1.6, "fenDeck"), (0.8, 0.0, 1.2, "woodPale")),
    )[v]
    for i, (x, z, long, paint) in enumerate(boards):
        m.box(0.36, 0.035 + 0.008 * (i % 2), long).at(x, 0, z).paint(paint)
    wide = 0.4 * len(boards) + 0.1
    for z in (-0.5, 0.5):
        m.box(wide, 0.03, 0.07).turn((4, -5, 3)[v]).at(0, 0.035, z).paint("rope")
    m.stands()


@lash("mat", 2)
def mat(m, v):
    """A mat plaited out of old rope, round, or as long as a passage."""
    if v == 0:
        for i, (r, paint) in enumerate(((0.98, "rope"), (0.8, "crateDark"), (0.62, "rope"), (0.44, "dyeMain"), (0.26, "rope"))):
            m.cylinder(r, 0.03, 14).at(0, 0.007 * i, 0).paint(paint)
    else:
        m.box(0.9, 0.03, 2.4).paint("rope")
        for i in range(6):
            m.box(0.9, 0.012, 0.14).at(0, 0.03, -1.0 + i * 0.4).paint("dyeMain" if i % 2 else "crateDark")
        for z in (-1.26, 1.26):
            for i in range(5):
                m.box(0.06, 0.02, 0.16).at(-0.36 + i * 0.18, 0, z).paint("rope")
    m.stands()


@lash("chalk", 2)
def chalk(m, v):
    """Drawn on the deck: squares to hop along, or a ship by somebody small, with everybody on it."""
    line = lambda x, z, wide, deep, paint="porcelain": m.box(wide, 0.022, deep).at(x, 0, z).paint(paint)
    if v == 0:
        z = -1.5
        for pair in (0, 1, 0, 0, 1, 0):
            for x in ((-0.3, 0.3) if pair else (0,)):
                line(x, z - 0.27, 0.6, 0.06)
                line(x, z + 0.27, 0.6, 0.06)
                line(x - 0.29, z, 0.06, 0.6)
                line(x + 0.29, z, 0.06, 0.6)
            z += 0.6
        m.cylinder(0.1, 0.05, 6).at(0.05, 0.01, 0.9).paint("coralRed")
    else:
        line(0, 0.5, 1.5, 0.07)
        line(-0.85, 0.32, 0.07, 0.42)
        line(0.85, 0.32, 0.07, 0.42)
        line(0, 0.12, 1.7, 0.07)
        line(0, -0.4, 0.07, 1.0)
        line(0.28, -0.5, 0.5, 0.5, "canvasBlue")
        for x in (-0.6, -0.3, 0.3, 0.6):
            line(x, 0.0, 0.08, 0.2, "coralYellow")
            line(x, -0.14, 0.14, 0.12, "coralPink")
        line(0.0, 0.8, 2.0, 0.05, "poolTurquoise")
    m.stands()


@lash("puddle", 2)
def puddle(m, v):
    """Water that has come up through a deck and stayed. In the larger one lives a very small fish."""
    k = 0.6 if v else 1
    for x, z, r, y, paint in ((0, 0, 0.95, 0.0, "fenStoneWet"), (0.7, 0.35, 0.55, 0.0, "fenStoneWet"), (0, 0, 0.84, 0.008, "roofBlue"), (0.68, 0.34, 0.44, 0.008, "roofBlue"), (-0.1, -0.06, 0.52, 0.016, "wallBlue")):
        m.cylinder(r * k, 0.02, 10).scale(1, 1, 0.72).at(x * k, y, z * k).paint(paint)
    if v == 0:
        m.box(0.24, 0.02, 0.1).turn(24).at(-0.1, 0.03, 0.0).paint("coralOrange")
        m.box(0.08, 0.02, 0.16).turn(24).at(-0.24, 0.03, 0.06).paint("coralOrange")
    m.stands()


@lash("freight", 2)
def freight(m, v):
    """What nobody has unpacked, under a net: a heap 2 m wide and as high as a head."""
    if v == 0:
        for x, y, z, w, t, turn, paint in ((-0.45, 0, 0, 1.0, 0.85, 4, "crate"), (0.5, 0, 0.1, 0.86, 0.72, -8, "dyeMain"), (-0.25, 0.85, 0.02, 0.8, 0.62, 14, "woodPale")):
            with m.group() as box:
                m.box(w, t, 0.9).paint(paint)
                for yy in (0.02, t - 0.12):
                    m.box(w + 0.06, 0.1, 0.96).at(0, yy, 0).paint("crateDark")
                m.box(0.1, t, 0.96).paint("crateDark")
            box.turn(turn).at(x, y, z)
        m.cylinder(0.3, 0.66, 8).at(0.55, 0.72, 0.05).paint("barrel")
        m.cylinder(0.32, 0.08, 8).at(0.55, 0.98, 0.05).paint("iron")
    else:
        for x, z in ((-0.62, 0.1), (0.05, 0.14), (0.7, 0.05)):
            m.lathe([(0.3, 0), (0.38, 0.4), (0.3, 0.8)], 9).at(x, 0, z).paint("barrel")
            for y in (0.12, 0.6):
                m.cylinder(0.37, 0.07, 9).at(x, y, z).paint("iron")
            m.cylinder(0.26, 0.03, 9).at(x, 0.79, z).paint("wreckDeck")
        for x in (-0.28, 0.38):
            m.lathe([(0.3, 0), (0.38, 0.4), (0.3, 0.8)], 9).tilt(x=90).at(x, 1.1, -0.35).paint("dyeMain")
            m.cylinder(0.27, 0.03, 9).tilt(x=90).at(x, 1.1, 0.44).paint("dyeTrim")
    for i in range(5):
        x = -0.9 + 0.45 * i
        limb(m, [(x, 0.02, 0.62, 0.03), (x * 0.9, 0.95, 0.56, 0.03), (x * 0.7, 1.5, 0, 0.03), (x * 0.9, 0.9, -0.56, 0.03)], "net", 3)
    for y, z in ((0.3, 0.64), (0.75, 0.6)):
        limb(m, [(-0.95, y, z, 0.03), (0.95, y + 0.05, z, 0.03)], "net", 3)
    m.stands(1.9, 1.1)
