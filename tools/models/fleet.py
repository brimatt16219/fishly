"""
The boats players own and sail (task 2.8), each named `boat-<id>` with the id
from `packages/content/src/boats.ts`. The bow points to +z and the origin is
at the sea's surface, in the middle of the boat, which is what it turns about.

A deck is flat where people walk, at the heights the game data gives, and
kept clear up to head height there. The game data's checker keeps the walkable
places sound; that the model agrees with them is checked by looking down on
each deck in Blender after a change to either.

A boat with sails has two more models, laid over it: `boat-<id>-set`, its
sails while it is under way, and `boat-<id>-furled`, rolled up while it lies
still, so that they do not hide the people fishing from it.
"""

import math

from kit import model


def shell(m, rings, deck, paint, waist=0.93):
    """
    A hull, solid up to the deck. `rings` go from stern to bow: where along
    its length, half its width at the deck, and how deep it is there. Its top
    is a little under the planks laid on it.
    """
    top = deck - 0.04
    m.loft(
        [
            [
                (-w, top, z),
                (-w * waist, 0.08, z),
                (-w * 0.5, b, z),
                (w * 0.5, b, z),
                (w * waist, 0.08, z),
                (w, top, z),
            ]
            for z, w, b, _ in rings
        ]
    ).paint(paint)


def floor(m, rings, deck, paint, board=0.08):
    """The deck's planks, a skin just over the hull."""
    inner = lambda w: max(w - board, 0.004)
    m.loft(
        [
            [
                (-inner(w), deck - 0.05, z),
                (inner(w), deck - 0.05, z),
                (inner(w), deck, z),
                (-inner(w), deck, z),
            ]
            for z, w, _, _ in rings
        ]
    ).paint(paint)


def sides(m, rings, deck, paint, board=0.08, below=0.1):
    """The boards round the deck. Each ring's last number is how high they stand there."""
    for side in (-1, 1):
        m.loft(
            [
                [
                    (side * (w + 0.02), deck - below, z),
                    (side * (w + 0.02), deck + rise, z),
                    (side * max(w - board, 0.004), deck + rise, z),
                    (side * max(w - board, 0.004), deck - below, z),
                ]
                for z, w, _, rise in rings
            ]
        ).paint(paint)
    z, w, _, rise = rings[0]
    m.box(w * 2, rise + below, board).at(0, deck - below, z + board / 2).paint(paint)


def stripe(m, rings, y, paint, tall=0.1, out=0.03, waist=0.97):
    """A painted line along both sides of a hull."""
    for side in (-1, 1):
        m.loft(
            [
                [
                    (side * (w * waist + out), y, z),
                    (side * (w * waist + out), y + tall, z),
                    (side * max(w * waist - 0.05, 0.002), y + tall, z),
                    (side * max(w * waist - 0.05, 0.002), y, z),
                ]
                for z, w, _, _ in rings
            ]
        ).paint(paint)


def cloth(m, rows, paint, thick=(0.05, 0, 0)):
    """A sail: rows of points from foot to head, given a little thickness."""
    dx, dy, dz = thick
    m.loft(
        [row + [(x + dx, y + dy, z + dz) for x, y, z in reversed(row)] for row in rows]
    ).paint(paint)


def fore_aft(m, foot, head, luff, leech, paint, belly=0.3, x=0.0, rows=3, top=None):
    """
    A sail set along the boat. It runs from height `foot` to `head`; at the
    foot from z `luff` back to `leech`, and at the head to `top` (a point if
    left out). It bellies out to one side.
    """
    top = luff if top is None else top
    lines = []
    for i in range(rows + 1):
        t = i / rows
        y = foot + (head - foot) * t
        back = leech + (top - leech) * t
        swell = belly * math.sin(math.pi * min(1, 0.25 + t * 0.75)) * (0.35 + 0.65 * (1 - t))
        lines.append([(x, y, luff), (x + swell, y, (luff + back) / 2), (x + swell * 0.5, y, back)])
    cloth(m, lines, paint)


def jib(m, tack, head, clew, paint, belly=0.25, rows=3):
    """
    The three-cornered sail ahead of a mast: from its corner at the bow up to
    its head on the mast, and back to the corner by the mast's foot. Each
    corner is (z, y).
    """
    lines = []
    for i in range(rows + 1):
        t = min(i / rows, 0.97)
        fz, fy = (tack[k] + (head[k] - tack[k]) * t for k in (0, 1))
        bz, by = (clew[k] + (head[k] - clew[k]) * t for k in (0, 1))
        swell = belly * (1 - t)
        lines.append([(0, fy, fz), (swell, (fy + by) / 2, (fz + bz) / 2), (swell * 0.6, by, bz)])
    cloth(m, lines, paint)


def square(m, z, foot, head, wide_foot, wide_head, paint, belly=0.45, rows=3):
    """A square sail hung across the boat, filled from behind."""
    lines = []
    for i in range(rows + 1):
        t = i / rows
        y = foot + (head - foot) * t
        w = (wide_foot + (wide_head - wide_foot) * t) / 2
        swell = belly * math.sin(math.pi * (0.15 + t * 0.85))
        lines.append([(-w, y, z + swell * 0.4), (0, y, z + swell), (w, y, z + swell * 0.4)])
    cloth(m, lines, paint, (0, 0, -0.05))


def spar(m, x, y, z, length, paint="post", radius=0.06, along="x"):
    """A pole lying level, its middle at the spot."""
    part = m.cylinder(radius, length, 5)
    if along == "x":
        part.tilt(z=90).at(x + length / 2, y, z)
    else:
        part.tilt(x=90).at(x, y, z - length / 2)
    return part.paint(paint)


def wheel(m, x, y, z, radius=0.36):
    """A ship's wheel on a post, its face to the stern."""
    m.box(0.16, 0.75, 0.16).at(x, y, z).paint("post")
    m.cylinder(radius, 0.06, 8).tilt(x=90).at(x, y + 0.85, z - 0.14).paint("woodPale")
    m.cylinder(radius * 0.62, 0.02, 8).tilt(x=90).at(x, y + 0.85, z - 0.16).paint("plankDark")
    m.box(0.07, radius * 2.5, 0.05).at(x, y + 0.85 - radius * 1.25, z - 0.17).paint("woodPale")
    m.box(radius * 2.5, 0.07, 0.05).at(x, y + 0.815, z - 0.17).paint("woodPale")


def lantern(m, x, y, z, size=0.2):
    m.box(size, size * 1.2, size).at(x, y, z).paint("lantern").use("lamp")
    m.box(size * 1.3, 0.05, size * 1.3).at(x, y + size * 1.2, z).paint("iron")
    m.light(x, y + size * 0.6, z)


# ---------------------------------------------------------------- working boats

ROWBOAT = (
    (-1.95, 0.5, -0.12, 0.2),
    (-0.9, 0.74, -0.2, 0.18),
    (0.5, 0.74, -0.2, 0.18),
    (1.4, 0.46, -0.14, 0.24),
    (2.1, 0.03, 0.02, 0.34),
)


@model("boat-rowboat", "fleet", sits="water")
def rowboat(m, v):
    deck = 0.22
    shell(m, ROWBOAT, deck, "paintBlue")
    floor(m, ROWBOAT, deck, "plank")
    sides(m, ROWBOAT, deck, "paintWhite")
    # Benches at the two ends, clear of where people stand.
    m.box(0.95, 0.07, 0.3).at(0, deck + 0.12, -1.65).paint("plankDark")
    m.box(0.62, 0.07, 0.26).at(0, deck + 0.14, 1.32).paint("plankDark")
    # Oars out over the water.
    for side in (-1, 1):
        m.box(0.1, 0.12, 0.1).at(side * 0.74, deck + 0.14, -0.2).paint("iron")
        with m.group() as oar:
            m.cylinder(0.035, 1.7, 5).tilt(z=-90 * side).at(-0.45 * side, 0, 0).paint("woodPale")
            m.box(0.5, 0.05, 0.18).at(side * 1.4, -0.02, 0).paint("woodPale")
        oar.tilt(z=side * 12).turn(side * 14).at(side * 0.72, deck + 0.28, -0.2)
    m.cylinder(0.16, 0.08, 7).at(0, deck, 1.0).paint("rope")


SKIFF = (
    (-2.4, 0.66, -0.16, 0.22),
    (-1.1, 0.92, -0.28, 0.2),
    (0.7, 0.88, -0.28, 0.2),
    (1.9, 0.5, -0.2, 0.26),
    (2.7, 0.03, 0.0, 0.36),
)


@model("boat-sailing-skiff", "fleet", sits="water")
def sailing_skiff(m, v):
    deck = 0.3
    shell(m, SKIFF, deck, "paintRed")
    floor(m, SKIFF, deck, "plank")
    sides(m, SKIFF, deck, "woodPale")
    stripe(m, SKIFF, 0.06, "paintWhite")
    m.cylinder(0.08, 5.2, 6, top=0.05).at(0, deck, 0.95).paint("post")
    # The tiller, and its rudder over the stern.
    m.box(0.07, 0.75, 0.34).at(0, -0.3, -2.55).paint("plankDark")
    m.box(0.07, 0.06, 0.8).at(0, deck + 0.36, -2.2).paint("woodPale")
    m.box(1.1, 0.08, 0.3).at(0, deck + 0.14, -2.0).paint("plankDark")
    m.box(0.05, 0.22, 0.42).at(0, 5.2, 0.72).paint("canvasBlue")
    m.cylinder(0.15, 0.08, 7).at(0.25, deck, 1.45).paint("rope")


@model("boat-sailing-skiff-set", "fleet", sits="water")
def sailing_skiff_set(m, v):
    spar(m, 0, 2.2, -0.45, 2.7, along="z", radius=0.045)
    fore_aft(m, 2.3, 5.2, 0.85, -1.7, "canvas")
    jib(m, (2.6, 0.95), (1.05, 4.9), (1.2, 1.7), "canvasRed", 0.2)
    m.box(0.04, 0.06, 0.04).at(0, -0.05, 0).paint("post")


@model("boat-sailing-skiff-furled", "fleet", sits="water")
def sailing_skiff_furled(m, v):
    spar(m, 0, 2.2, -0.45, 2.7, along="z", radius=0.045)
    m.box(0.2, 0.2, 2.3).at(0, 2.25, -0.4).paint("canvas")
    for z in (-1.2, -0.4, 0.4):
        m.box(0.24, 0.24, 0.07).at(0, 2.23, z).paint("rope")
    m.box(0.04, 0.06, 0.04).at(0, -0.05, 0).paint("post")


TRAWLER = (
    (-3.7, 1.0, -0.3, 0.26),
    (-2.0, 1.34, -0.5, 0.24),
    (1.2, 1.32, -0.5, 0.26),
    (2.8, 0.82, -0.36, 0.42),
    (4.0, 0.05, 0.0, 0.62),
)


@model("boat-fishing-boat", "fleet", sits="water")
def fishing_boat(m, v):
    deck = 0.55
    shell(m, TRAWLER, deck, "paintWhite")
    floor(m, TRAWLER, deck, "plank")
    sides(m, TRAWLER, deck, "clothTeal")
    stripe(m, TRAWLER, 0.04, "paintRed", tall=0.14)
    # The wheelhouse, forward, open behind where the wheel is.
    m.box(1.5, 1.05, 1.3).at(0, deck, 1.65).paint("wall")
    m.box(1.5, 0.75, 0.9).at(0, deck + 1.05, 1.85).paint("wall")
    m.box(1.74, 0.1, 1.75).at(0, deck + 1.8, 1.6).paint("roofBlue")
    m.box(1.1, 0.42, 0.06).at(0, deck + 1.2, 2.32).paint("window").use("window")
    for x in (-1, 1):
        m.box(0.06, 0.42, 0.55).at(x * 0.76, deck + 1.2, 1.85).paint("window").use("window")
        m.box(0.08, 1.8, 0.08).at(x * 0.7, deck, 0.88).paint("post")
    m.cylinder(0.3, 0.07, 8).tilt(x=68).at(0, deck + 1.0, 0.9).paint("woodPale")
    # Mast and boom, with a lamp, on the wheelhouse roof.
    m.cylinder(0.07, 2.4, 6, top=0.05).at(0, deck + 1.9, 1.6).paint("post")
    m.cylinder(0.045, 2.6, 5).tilt(x=-62).at(0, deck + 2.1, 1.5).paint("post")
    lantern(m, 0, deck + 3.1, 1.85)
    m.box(0.04, 0.26, 0.4).at(0, deck + 3.95, 1.38).paint("canvasRed")
    # A net drum across the stern, and gear on the foredeck.
    m.cylinder(0.26, 1.3, 8).tilt(z=90).at(0.65, deck + 0.46, -3.2).paint("net")
    for x in (-1, 1):
        m.box(0.1, 0.5, 0.5).at(x * 0.72, deck, -3.2).paint("iron")
    m.box(0.5, 0.36, 0.45).at(0, deck, 2.85).paint("crate")


# ---------------------------------------------------------------- fast boats

CANOE = (
    (-3.1, 0.03, 0.12, 0.42),
    (-2.2, 0.32, -0.1, 0.22),
    (-0.8, 0.46, -0.18, 0.16),
    (0.8, 0.46, -0.18, 0.16),
    (2.2, 0.32, -0.1, 0.22),
    (3.2, 0.03, 0.14, 0.5),
)


@model("boat-outrigger-canoe", "fleet", sits="water")
def outrigger_canoe(m, v):
    deck = 0.24
    shell(m, CANOE, deck, "barrel")
    floor(m, CANOE, deck, "plankDark", board=0.06)
    sides(m, CANOE, deck, "clothMustard", board=0.06)
    # The float, out to one side on two arched poles.
    m.loft(
        [
            [(1.75 - w, 0.16, z), (1.75, -0.14, z), (1.75 + w, 0.16, z), (1.75, 0.24, z)]
            for z, w in ((-1.9, 0.02), (-1.1, 0.15), (1.1, 0.15), (2.0, 0.02))
        ]
    ).paint("paintWhite")
    for z in (-0.95, 0.95):
        m.cylinder(0.05, 1.35, 5).tilt(z=-84).at(0.42, deck + 0.18, z).paint("woodPale")
        m.box(0.12, 0.22, 0.12).at(1.72, 0.16, z).paint("rope")
    for z in (-2.05, 2.05):
        m.box(0.5, 0.05, 0.22).at(0, deck + 0.14, z).paint("plank")
    # Paddles, one each side.
    m.cylinder(0.03, 1.3, 5).tilt(x=90).at(-0.42, deck + 0.22, -0.7).paint("woodPale")
    m.box(0.05, 0.16, 0.4).at(-0.42, deck + 0.14, -0.85).paint("woodPale")
    # Bands of colour at the prow.
    m.box(0.34, 0.1, 0.1).at(0, deck + 0.24, 2.55).paint("canvasRed")
    m.box(0.12, 0.34, 0.12).at(0, deck + 0.4, 3.1).paint("canvasRed")


CAT_HULL = (
    (-3.6, 0.24, -0.1, 0.0),
    (-1.8, 0.4, -0.26, 0.0),
    (1.6, 0.36, -0.26, 0.0),
    (3.9, 0.03, 0.05, 0.0),
)


@model("boat-catamaran", "fleet", sits="water")
def catamaran(m, v):
    deck = 0.62
    for side in (-1, 1):
        x = side * 1.5
        m.loft(
            [
                [
                    (x - w, deck - 0.08, z),
                    (x - w * 0.5, b, z),
                    (x + w * 0.5, b, z),
                    (x + w, deck - 0.08, z),
                ]
                for z, w, b, _ in CAT_HULL
            ]
        ).paint("paintWhite")
        m.loft(
            [
                [
                    (x - w * 1.04, 0.3, z),
                    (x - w * 1.04, 0.42, z),
                    (x + w * 1.04, 0.42, z),
                    (x + w * 1.04, 0.3, z),
                ]
                for z, w, _, _ in CAT_HULL
            ]
        ).paint("canvasBlue")
    m.box(3.3, 0.14, 3.6).at(0, deck - 0.14, -1.2).paint("woodPale")
    # Netting between the bows, with a beam to hold it.
    m.box(2.3, 0.05, 1.7).at(0, deck - 0.1, 1.45).paint("net")
    m.box(3.1, 0.12, 0.16).at(0, deck - 0.12, 2.35).paint("post")
    for side in (-1, 1):
        m.box(0.07, 0.06, 3.3).at(side * 1.6, deck + 0.3, -1.25).paint("iron")
        for z in (-2.8, -1.25, 0.35):
            m.box(0.07, 0.3, 0.07).at(side * 1.6, deck, z).paint("iron")
        m.box(0.08, 0.8, 0.36).at(side * 1.5, -0.35, -3.7).paint("post")
    m.box(1.6, 0.07, 0.1).at(0, deck + 0.4, -3.0).paint("post")
    m.cylinder(0.09, 7.4, 6, top=0.05).at(0, deck, 0.72).paint("post")
    lantern(m, 0, deck + 2.6, 0.92, 0.18)


@model("boat-catamaran-set", "fleet", sits="water")
def catamaran_set(m, v):
    spar(m, 0, 2.75, -0.85, 3.2, along="z", radius=0.05)
    fore_aft(m, 2.85, 7.8, 0.62, -2.3, "canvas", belly=0.5, rows=4, top=0.0)
    jib(m, (2.35, 0.8), (0.85, 7.2), (0.95, 1.9), "canvasBlue", 0.35)
    m.box(0.04, 0.06, 0.04).at(0, -0.05, 0).paint("post")


@model("boat-catamaran-furled", "fleet", sits="water")
def catamaran_furled(m, v):
    spar(m, 0, 2.75, -0.85, 3.2, along="z", radius=0.05)
    m.box(0.24, 0.24, 2.8).at(0, 2.8, -0.85).paint("canvas")
    for z in (-1.9, -0.85, 0.2):
        m.box(0.28, 0.28, 0.08).at(0, 2.78, z).paint("canvasBlue")
    m.box(0.04, 0.06, 0.04).at(0, -0.05, 0).paint("post")


CUTTER = (
    (-4.3, 0.72, -0.1, 0.18),
    (-2.4, 1.16, -0.5, 0.16),
    (0.6, 1.2, -0.6, 0.16),
    (3.0, 0.68, -0.36, 0.2),
    (4.9, 0.03, 0.1, 0.28),
)


@model("boat-racing-cutter", "fleet", sits="water")
def racing_cutter(m, v):
    deck = 0.62
    shell(m, CUTTER, deck, "clothNavy")
    floor(m, CUTTER, deck, "woodPale")
    sides(m, CUTTER, deck, "brass", below=0.05)
    stripe(m, CUTTER, 0.02, "paintRed", tall=0.12)
    m.cylinder(0.11, 8.6, 6, top=0.05).at(0, deck, 1.1).paint("woodPale")
    m.cylinder(0.07, 2.6, 6, top=0.04).tilt(x=82).at(0, deck + 0.22, 4.1).paint("woodPale")
    # A low skylight ahead of the mast, and the wheel aft.
    m.box(0.8, 0.26, 1.0).at(0, deck, 2.3).paint("door")
    m.box(0.56, 0.06, 0.76).at(0, deck + 0.26, 2.3).paint("window").use("window")
    wheel(m, 0, deck, -2.7, 0.3)
    m.box(1.2, 0.2, 0.3).at(0, deck, -3.95).paint("door")
    lantern(m, 0, deck + 0.3, -4.2, 0.18)
    m.box(0.05, 0.3, 0.7).at(0, deck + 8.3, 0.75).paint("canvasRed")


@model("boat-racing-cutter-set", "fleet", sits="water")
def racing_cutter_set(m, v):
    spar(m, 0, 2.85, -1.35, 4.9, "woodPale", 0.06, "z")
    fore_aft(m, 2.95, 7.4, 0.95, -3.6, "canvas", belly=0.55, rows=4, top=-1.3)
    m.cylinder(0.05, 2.75, 5).tilt(x=-54).at(0, 6.55, 1.0).paint("woodPale")
    jib(m, (4.7, 1.2), (1.25, 8.2), (1.5, 2.4), "canvas", 0.4)
    jib(m, (6.5, 1.25), (1.3, 8.9), (3.3, 2.7), "canvasRed", 0.35)
    m.box(0.04, 0.06, 0.04).at(0, -0.05, 0).paint("post")


@model("boat-racing-cutter-furled", "fleet", sits="water")
def racing_cutter_furled(m, v):
    spar(m, 0, 2.85, -1.35, 4.9, "woodPale", 0.06, "z")
    m.box(0.28, 0.28, 4.3).at(0, 2.9, -1.35).paint("canvas")
    for z in (-3.1, -1.9, -0.8, 0.4):
        m.box(0.32, 0.32, 0.08).at(0, 2.88, z).paint("rope")
    m.box(0.2, 0.18, 1.9).tilt(x=-8).at(0, 1.0, 5.2).paint("canvasRed")
    m.box(0.04, 0.06, 0.04).at(0, -0.05, 0).paint("post")


# ---------------------------------------------------------------- big decks

KETCH = (
    (-5.4, 1.15, -0.3, 0.4),
    (-3.0, 1.66, -0.6, 0.36),
    (1.0, 1.7, -0.7, 0.36),
    (3.8, 1.06, -0.5, 0.46),
    (5.7, 0.04, 0.0, 0.7),
)


@model("boat-ketch", "fleet", sits="water")
def ketch(m, v):
    deck = 0.85
    shell(m, KETCH, deck, "clothGreen")
    floor(m, KETCH, deck, "plank")
    sides(m, KETCH, deck, "paintWhite")
    stripe(m, KETCH, 0.04, "paintRed", tall=0.16)
    # The deckhouse amidships, low enough to see over, with a lane each side.
    m.box(1.4, 0.7, 2.2).at(0, deck, 0.1).paint("wallYellow")
    m.box(1.6, 0.08, 2.4).at(0, deck + 0.7, 0.1).paint("roofDark")
    for z in (-0.55, 0.1, 0.75):
        for x in (-1, 1):
            m.box(0.05, 0.28, 0.34).at(x * 0.7, deck + 0.28, z).paint("window").use("window")
    m.cylinder(0.13, 7.6, 6, top=0.07).at(0, deck, 1.75).paint("post")
    m.cylinder(0.1, 5.6, 6, top=0.05).at(0, deck, -4.35).paint("post")
    m.cylinder(0.08, 2.0, 6, top=0.05).tilt(x=78).at(0, deck + 0.4, 4.9).paint("post")
    wheel(m, 0, deck, -2.75, 0.34)
    m.box(0.6, 0.42, 0.5).at(0, deck, 3.6).paint("crate")
    m.cylinder(0.24, 0.12, 8).at(0, deck, 2.9).paint("rope")
    m.box(1.5, 0.3, 0.3).at(0, deck, -5.1).paint("door")
    lantern(m, 0, deck + 0.75, -5.3, 0.22)
    m.box(0.05, 0.36, 0.7).at(0, deck + 7.3, 1.4).paint("clothMustard")


@model("boat-ketch-set", "fleet", sits="water")
def ketch_set(m, v):
    spar(m, 0, 3.0, -0.3, 3.9, along="z", radius=0.07)
    fore_aft(m, 3.1, 7.6, 1.6, -2.1, "canvasRed", belly=0.5, rows=4, top=-0.2)
    spar(m, 0, 3.0, -5.2, 1.9, along="z", radius=0.05)
    fore_aft(m, 3.1, 6.0, -4.45, -6.1, "canvasRed", belly=0.3, top=-5.0)
    jib(m, (6.7, 1.75), (1.95, 8.1), (2.4, 2.9), "canvas", 0.45)
    m.box(0.04, 0.06, 0.04).at(0, -0.05, 0).paint("post")


@model("boat-ketch-furled", "fleet", sits="water")
def ketch_furled(m, v):
    spar(m, 0, 3.0, -0.3, 3.9, along="z", radius=0.07)
    m.box(0.3, 0.3, 3.4).at(0, 3.05, -0.3).paint("canvasRed")
    for z in (-1.6, -0.3, 1.0):
        m.box(0.34, 0.34, 0.08).at(0, 3.03, z).paint("rope")
    spar(m, 0, 3.0, -5.2, 1.9, along="z", radius=0.05)
    m.box(0.22, 0.22, 1.6).at(0, 3.05, -5.2).paint("canvasRed")
    m.box(0.04, 0.06, 0.04).at(0, -0.05, 0).paint("post")


STEAMER = (
    (-6.4, 1.3, -0.3, 0.42),
    (-4.6, 1.95, -0.5, 0.38),
    (3.0, 1.95, -0.5, 0.38),
    (5.0, 1.3, -0.4, 0.42),
    (6.6, 0.05, 0.0, 0.55),
)


@model("boat-paddle-steamer", "fleet", sits="water")
def paddle_steamer(m, v):
    deck = 0.75
    shell(m, STEAMER, deck, "paintWhite")
    floor(m, STEAMER, deck, "woodPale")
    sides(m, STEAMER, deck, "paintRed")
    stripe(m, STEAMER, 0.02, "clothNavy", tall=0.18)
    # The saloon, with a lane down each side, and the wheelhouse on its roof.
    m.box(2.0, 1.95, 4.4).at(0, deck, 0.4).paint("wall")
    m.box(2.5, 0.12, 4.9).at(0, deck + 1.95, 0.4).paint("roof")
    for z in (-1.1, 0.0, 1.1, 2.0):
        for x in (-1, 1):
            m.box(0.05, 0.6, 0.55).at(x * 1.0, deck + 0.9, z).paint("window").use("window")
    m.box(1.3, 1.0, 1.1).at(0, deck + 2.07, 1.7).paint("paintWhite")
    m.box(1.6, 0.1, 1.4).at(0, deck + 3.07, 1.7).paint("roof")
    m.box(1.0, 0.45, 0.05).at(0, deck + 2.4, 2.26).paint("window").use("window")
    # The funnel, with its red band.
    m.cylinder(0.36, 2.5, 8).at(0, deck + 2.07, -0.5).paint("clothNavy")
    m.cylinder(0.38, 0.5, 8).at(0, deck + 3.5, -0.5).paint("paintRed")
    m.cylinder(0.44, 0.12, 8).at(0, deck + 4.55, -0.5).paint("iron")
    # The paddle boxes: half drums over the wheels, outside the hull.
    for side in (-1, 1):
        x = side * 2.42
        m.cylinder(1.25, 0.8, 12).tilt(z=90).at(x + 0.4, 0.5, 0.0).paint("paintRed").cut_below(-9)
        m.cylinder(0.85, 0.86, 12).tilt(z=90).at(x + 0.43, 0.5, 0.0).paint("paintWhite")
        m.cylinder(0.3, 0.92, 8).tilt(z=90).at(x + 0.46, 0.5, 0.0).paint("brass")
    wheel(m, 0, deck, -2.75, 0.36)
    lantern(m, 0, deck + 0.75, 6.1, 0.24)
    lantern(m, 0, deck + 0.7, -6.25, 0.24)
    m.box(1.6, 0.32, 0.36).at(0, deck, -5.9).paint("door")
    m.box(0.06, 1.5, 0.06).at(0, deck + 0.3, -6.3).paint("post")
    m.box(0.05, 0.4, 0.7).at(0, deck + 1.4, -6.65).paint("canvasBlue")


GALLEON = (
    (-7.2, 1.7, -0.3, 0.42),
    (-4.6, 2.2, -0.8, 0.42),
    (1.6, 2.3, -0.9, 0.42),
    (5.0, 1.6, -0.7, 0.46),
    (7.4, 0.06, 0.1, 0.8),
)


@model("boat-old-galleon", "fleet", sits="water")
def old_galleon(m, v):
    deck, aft, fore = 1.25, 2.45, 1.85
    shell(m, GALLEON, deck, "post", waist=0.88)
    floor(m, GALLEON, deck, "plank")
    sides(m, GALLEON, deck, "door")
    stripe(m, GALLEON, 0.7, "clothMustard", tall=0.16, waist=0.96)
    # The quarterdeck at the stern, over the great cabin.
    m.loft(
        [
            [(-w, deck, z), (w, deck, z), (w * 1.02, aft, z), (-w * 1.02, aft, z)]
            for z, w in ((-7.3, 1.62), (-4.6, 2.1), (-3.6, 2.12))
        ]
    ).paint("door")
    m.loft(
        [
            [(-w, aft - 0.04, z), (w, aft - 0.04, z), (w, aft, z), (-w, aft, z)]
            for z, w in ((-7.2, 1.56), (-4.6, 2.05), (-3.62, 2.08))
        ]
    ).paint("plankDark")
    for side in (-1, 1):
        m.loft(
            [
                [
                    (side * w, aft + 0.42, z),
                    (side * w, aft + 0.52, z),
                    (side * (w - 0.1), aft + 0.52, z),
                    (side * (w - 0.1), aft + 0.42, z),
                ]
                for z, w in ((-7.25, 1.64), (-4.6, 2.12), (-3.65, 2.14))
            ]
        ).paint("clothMustard")
        for z, w in ((-7.1, 1.62), (-5.9, 1.84), (-4.7, 2.06), (-3.7, 2.1)):
            m.box(0.1, 0.45, 0.1).at(side * (w - 0.05), aft, z).paint("door")
    m.box(3.3, 0.52, 0.1).at(0, aft, -7.25).paint("clothMustard")
    # The cabin's windows across the stern, and one to each side.
    for x in (-0.95, 0, 0.95):
        m.box(0.6, 0.6, 0.08).at(x, deck + 0.35, -7.34).paint("window").use("window")
    for side in (-1, 1):
        m.box(0.08, 0.5, 0.6).at(side * 2.04, deck + 0.4, -5.2).paint("window").use("window")
    # Steps from the main deck up to the quarterdeck, on the right-hand side.
    for i, y in enumerate((0.3, 0.6, 0.9)):
        m.box(0.95, y, 0.42).at(1.35, deck, -2.4 - 0.4 * i).paint("plank")
    # The forecastle, up two steps.
    m.loft(
        [
            [(-w, deck, z), (w, deck, z), (w, fore, z), (-w, fore, z)]
            for z, w in ((3.7, 1.8), (5.0, 1.5), (6.9, 0.3))
        ]
    ).paint("plankDark")
    m.box(1.1, 0.3, 0.42).at(0, deck, 3.5).paint("plank")
    # Masts, bowsprit, wheel and lanterns.
    m.cylinder(0.18, 9.4, 6, top=0.09).at(0, deck, 0.3).paint("post")
    m.cylinder(0.15, 7.8, 6, top=0.08).at(0, fore, 4.7).paint("post")
    m.cylinder(0.13, 6.4, 6, top=0.07).at(0, aft, -6.3).paint("post")
    m.cylinder(0.12, 3.4, 6, top=0.06).tilt(x=68).at(0, fore, 6.6).paint("post")
    wheel(m, 0, aft, -4.2, 0.4)
    for side in (-1, 1):
        lantern(m, side * 1.3, aft + 0.52, -7.2, 0.26)
    m.box(1.2, 0.18, 1.2).at(0, deck, -1.5).paint("crateDark")
    m.box(0.05, 0.5, 1.0).at(0, deck + 9.1, -0.2).paint("canvasBlue")
    m.cylinder(0.42, 0.4, 8, top=0.5).at(0, deck + 6.6, 0.3).paint("barrel")


@model("boat-old-galleon-set", "fleet", sits="water")
def old_galleon_set(m, v):
    for z, y, wide in ((0.5, 7.2, 5.0), (0.5, 9.8, 3.6), (4.9, 6.7, 4.2), (4.9, 9.0, 3.0)):
        spar(m, 0, y, z, wide + 0.4, radius=0.08)
    square(m, 0.5, 4.0, 7.1, 5.2, 4.8, "canvas", belly=0.7)
    square(m, 0.5, 7.4, 9.7, 4.4, 3.4, "canvas", belly=0.5)
    square(m, 4.9, 4.0, 6.6, 4.4, 4.0, "canvas", belly=0.6)
    square(m, 4.9, 6.9, 8.9, 3.6, 2.8, "canvas", belly=0.4)
    # A patch, for its years.
    m.box(0.8, 0.7, 0.06).at(-1.0, 5.0, 1.12).paint("canvasRed")
    fore_aft(m, 4.7, 8.2, -5.9, -8.0, "canvas", belly=0.35, top=-6.7)
    jib(m, (9.5, 3.15), (4.95, 9.2), (5.9, 3.6), "canvas", 0.4)
    m.box(0.04, 0.06, 0.04).at(0, -0.05, 0).paint("post")


@model("boat-old-galleon-furled", "fleet", sits="water")
def old_galleon_furled(m, v):
    for z, y, wide in ((0.5, 7.2, 5.0), (0.5, 9.8, 3.6), (4.9, 6.7, 4.2), (4.9, 9.0, 3.0)):
        spar(m, 0, y, z, wide + 0.4, radius=0.08)
        m.box(wide, 0.28, 0.26).at(0, y - 0.3, z).paint("canvas")
        for x in (-0.3, 0, 0.3):
            m.box(0.08, 0.32, 0.3).at(x * wide, y - 0.32, z).paint("rope")
    m.box(0.04, 0.06, 0.04).at(0, -0.05, 0).paint("post")


# ---------------------------------------------------------------- odd boats


@model("boat-barrel-raft", "fleet", sits="water")
def barrel_raft(m, v):
    deck = 0.42
    # Four barrels on their sides under a deck of odd boards.
    for x in (-0.72, 0.72):
        for z in (-0.72, 0.72):
            with m.group() as cask:
                m.lathe([(0.26, -0.55), (0.35, 0), (0.26, 0.55)], 8).paint("barrel")
                for y in (-0.36, 0.28):
                    m.cylinder(0.35, 0.08, 8).at(0, y, 0).paint("iron")
            cask.tilt(x=90).at(x, 0.02, z)
    for i, paint in enumerate(("plank", "plankDark", "woodPale", "plank", "plankDark")):
        m.box(0.42, 0.1, 2.3 + m.between(-0.15, 0.15)).at(-0.9 + i * 0.45, deck - 0.1, 0).paint(
            paint
        )
    for z in (-0.85, 0.85):
        m.box(2.3, 0.05, 0.1).at(0, deck - 0.02, z).paint("rope")
    # A pole with somebody's shirt for a flag, and a lantern.
    m.cylinder(0.05, 2.6, 5).at(0.85, deck, 0.95).paint("post")
    m.box(0.05, 0.6, 0.5).at(0.85, deck + 1.9, 0.68).paint("canvasRed")
    m.box(0.05, 0.22, 0.2).at(0.85, deck + 2.24, 0.34).paint("canvasRed")
    m.cylinder(0.14, 0.08, 7).at(-0.85, deck, 0.95).paint("rope")


@model("boat-bench-raft", "fleet", sits="water")
def bench_raft(m, v):
    """Two benches that face each other over a deck on four corks (task 5.59)."""
    deck = 0.42
    for x in (-0.95, 0.95):
        for z in (-1.15, 1.15):
            m.cylinder(0.42, 0.42, 10).at(x, -0.12, z).paint("canvas")
            m.cylinder(0.43, 0.1, 10).at(x, 0.02, z).paint("paintRed")
    for i, paint in enumerate(("plank", "woodPale", "plankDark", "plank", "woodPale", "plankDark")):
        m.box(0.44, 0.1, 3.4 + m.between(-0.12, 0.12)).at(-1.15 + i * 0.46, deck - 0.1, 0).paint(paint)
    for side in (-1, 1):
        x = side * 1.22
        m.box(0.34, 0.08, 1.9).at(x, deck + 0.42, 0.45).paint("paintBlue" if side < 0 else "paintRed")
        m.box(0.07, 0.42, 1.9).at(x + side * 0.17, deck + 0.52, 0.45).paint("paintWhite")
        for z in (-0.35, 1.25):
            m.box(0.3, 0.42, 0.1).at(x, deck, z).paint("post")
    # A steering oar, and a string of small lamps from a pole at the bow.
    m.cylinder(0.05, 2.5, 6).at(0, deck, 1.6).paint("post")
    m.box(0.07, 0.07, 1.5).tilt(x=20).at(0.35, deck + 0.42, -1.9).paint("post")
    for z, y in ((1.35, 2.2), (0.9, 1.95), (0.45, 1.8)):
        m.ball(0.1, 1).at(0, deck + y, z).paint("lantern").use("flame")
    m.light(0, deck + 2.0, 0.9)


TUB = (
    (-1.35, 0.42, -0.08, 0.34),
    (-0.95, 0.7, -0.2, 0.3),
    (0.8, 0.7, -0.2, 0.3),
    (1.25, 0.46, -0.08, 0.3),
)


@model("boat-bathtub", "fleet", sits="water")
def bathtub(m, v):
    deck = 0.24
    shell(m, TUB, deck, "paintWhite")
    floor(m, TUB, deck, "ice")
    sides(m, TUB, deck, "paintWhite", board=0.1)
    z, w, _, rise = TUB[-1]
    m.box(w * 2, rise + 0.1, 0.1).at(0, deck - 0.1, z - 0.05).paint("paintWhite")
    # A rolled rim, brass feet at the waterline, and the taps at the bow.
    for side in (-1, 1):
        m.box(0.14, 0.08, 1.9).at(side * 0.7, deck + 0.3, -0.05).paint("ice")
        for z in (-0.8, 0.7):
            m.ball(0.13).at(side * 0.66, -0.12, z).paint("brass")
    m.box(0.14, 0.4, 0.12).at(0, deck + 0.28, 1.2).paint("brass")
    m.box(0.1, 0.1, 0.32).at(0, deck + 0.62, 1.04).paint("brass")
    for x in (-0.22, 0.22):
        m.box(0.12, 0.16, 0.12).at(x, deck + 0.3, 1.2).paint("brass")
    # A mop for a mast, with a striped towel for a sail.
    m.cylinder(0.045, 2.5, 5).at(0.5, deck, 0.85).paint("woodPale")
    m.ball(0.2).at(0.5, deck + 2.4, 0.85).paint("canvas")
    m.box(0.05, 0.9, 0.7).at(0.5, deck + 1.4, 0.48).paint("canvasBlue")
    for y in (1.55, 1.85):
        m.box(0.07, 0.12, 0.7).at(0.5, deck + y, 0.48).paint("paintWhite")
    # Soap suds along the edge.
    for x, z, r in ((-0.62, -0.7, 0.12), (-0.66, -0.45, 0.09), (0.64, -0.9, 0.11)):
        m.ball(r).at(x, deck + 0.32, z).paint("sparkWhite")


@model("boat-paper-ship", "fleet", sits="water")
def paper_ship(m, v):
    deck = 0.26
    # A folded paper boat, big enough to stand in: flat sheets, sharp creases.
    rings = (
        (-2.5, 0.02, 0.3, 0.95),
        (-1.1, 0.62, -0.1, 0.42),
        (0.0, 0.86, -0.16, 0.34),
        (1.1, 0.62, -0.1, 0.42),
        (2.5, 0.02, 0.3, 0.95),
    )
    m.loft(
        [[(-w, deck, z), (-w * 0.25, b, z), (w * 0.25, b, z), (w, deck, z)] for z, w, b, _ in rings]
    ).paint("paintWhite")
    floor(m, rings, deck, "canvas", board=0.04)
    sides(m, rings, deck, "paintWhite", board=0.05, below=0.02)
    # The fold that stands up in the middle, ahead of the crew.
    m.loft(
        [
            [(-0.7, deck, 0.45), (0.7, deck, 0.45), (0, deck + 1.9, 0.62)],
            [(-0.62, deck, 0.95), (0.62, deck, 0.95), (0, deck + 1.9, 0.72)],
        ]
    ).paint("sparkWhite")
    # Print from the page it was folded from.
    for y, wide in ((0.45, 0.66), (0.72, 0.5), (0.99, 0.34)):
        m.box(wide, 0.06, 0.05).tilt(x=5).at(0, deck + y, 0.45 + y * 0.09).paint("clothGrey")
    for side in (-1, 1):
        for y in (0.08, 0.2):
            m.box(0.05, 0.05, 0.8).at(side * 0.84, deck + y, -0.1).paint("clothGrey")
