"""
The islets between the big islands, out in the open sea (task 2.9).

Each islet has a group of its own, `islet-<id>`, holding its ground
(`isle-<id>`) and the things only it has, so the page loads that file when a
player sails near and not before. What more than one islet uses (the landing
bell, driftwood, shells, the mast) is with the other props.

The outlines of the land are game data in packages/content/src/maps/islets.json,
round each islet's own middle, and where everything stands is in
packages/content/src/maps/islets.ts. A boat lands on the +z side, so fronts
face it.
"""

import json
import math
import os

from kit import grow, model

_MAP = os.path.join(
    os.path.dirname(os.path.abspath(__file__)),
    "..", "..", "packages", "content", "src", "maps", "islets.json",
)
with open(_MAP, encoding="utf-8") as _file:
    _SHAPES = json.load(_file)

SAND_TOP = 0.5
ROCK_TOP = 0.6
RIDGE_TOP = 1.15


def _land(islet, name):
    return [tuple(corner) for corner in _SHAPES[islet]["land"][name]]


def _sea_floor(m, outline, near=2.0, far=6.0):
    """The bottom falling away round an islet, so the water shows bands of depth."""
    m.land(grow(outline, near), -1.1, -2.6, 4.5).paint("seabed")
    m.land(grow(outline, near + far), -2.6, -6.5, 9).paint("seabedDeep")


# --- Pedlar's Stack -----------------------------------------------------------


@model("isle-pedlars-stack", "islet-pedlars-stack", sits="water")
def isle_pedlars_stack(m, v):
    rock = m.uneven(_land("pedlars-stack", "rock"), 2.2, 0.2)
    m.land(grow(rock, 0.5), 0.2, -1.4, 0.9).paint("rockDark")
    m.land(rock, ROCK_TOP, 0.1, 0.25).paint("rock")
    # Paler patches worn flat by feet and weather.
    for outline in (
        [(-4.6, 2.4), (-1, 1.8), (3.8, 2.4), (5.2, 4.2), (4.4, 6.4), (1.0, 6.9), (-2.6, 5.6), (-4.8, 4.2)],
        [(-9.6, -1.2), (-7.4, -2.2), (-5.8, -0.6), (-7.0, 1.0), (-9.2, 0.6)],
        [(5.6, -1.4), (8.2, -2.0), (9.6, -0.2), (7.4, 1.0)],
    ):
        m.land(outline, ROCK_TOP + 0.03, ROCK_TOP - 0.1, 0.1).paint("rockLight")
    _sea_floor(m, rock, 1.6, 4)


@model("pedlar-hut", "islet-pedlars-stack")
def pedlar_hut(m, v):
    """A trader's hut made of driftwood and old hull planks, its counter open to the sea."""
    m.box(5.0, 0.2, 3.2).paint("plankDark")
    m.box(4.7, 2.3, 1.7).at(0, 0.15, -0.65).paint("plank")
    for x in (-1.6, 0, 1.6):
        m.box(0.1, 2.3, 0.06).at(x, 0.15, 0.22).paint("plankDark")
    for x in (-2.3, 2.3):
        m.box(0.18, 2.5, 0.18).at(x, 0.15, 1.35).paint("post")
    # The counter, with scales and a day's catch on it.
    m.box(3.0, 0.85, 0.5).at(0.6, 0.15, 1.0).paint("crate")
    m.box(3.2, 0.1, 0.66).at(0.6, 1.0, 1.0).paint("woodPale")
    m.box(0.34, 0.16, 0.24).at(1.6, 1.1, 1.0).paint("brass")
    m.cylinder(0.2, 0.05, 8).at(1.6, 1.32, 1.0).paint("brass")
    m.box(0.05, 0.12, 0.05).at(1.6, 1.22, 1.0).paint("iron")
    for x, colour in ((-0.4, "fishBlue"), (0.05, "fishSilver"), (0.5, "fishBlue")):
        m.ball(0.12).scale(1.0, 0.6, 2.2).at(x, 1.06, 1.0).paint(colour)
    # A dark doorway behind it, and a window that lights up at dusk.
    m.box(0.85, 1.6, 0.06).at(-1.0, 0.15, 0.2).paint("door")
    m.box(0.8, 0.6, 0.06).at(1.2, 1.35, 0.2).paint("window").use("window")
    # A patched roof running down over the counter.
    with m.group() as roof:
        for i in range(5):
            m.box(1.08, 0.1, 3.7).at(-2.16 + i * 1.08, 0, 0).paint(
                ("canvasRed", "canvas", "canvasRed", "canvasBlue", "canvasRed")[i]
            )
    roof.at(0, 2.62, 0.1).tilt(x=12)
    m.box(0.36, 1.1, 0.36).at(-1.7, 2.9, -1.0).paint("iron")
    # A lantern on the corner post.
    m.box(0.08, 0.08, 0.5).at(2.3, 2.1, 1.6).paint("post")
    m.box(0.22, 0.3, 0.22).at(2.3, 1.76, 1.8).paint("lantern").use("lamp")
    m.light(2.3, 1.9, 1.8)
    # An oar and a net hung on the wall's end.
    m.box(0.08, 2.0, 0.08).tilt(z=8).at(-2.42, 0.2, -0.2).paint("woodPale")
    m.box(0.1, 0.5, 0.26).at(-2.7, 2.0, -0.2).paint("woodPale")
    m.box(0.08, 0.9, 1.0).at(-2.4, 0.9, -0.9).paint("net")


@model("sea-stack", "islet-pedlars-stack")
def sea_stack(m, v):
    """A tall pillar of rock left standing by the sea, in worn layers, grassed on top."""
    rings = (
        (0.0, 3.1, "rockDark"),
        (1.1, 2.7, "rock"),
        (2.4, 2.35, "rockDark"),
        (3.3, 2.6, "rock"),
        (5.0, 2.1, "rockLight"),
        (6.0, 2.25, "rock"),
    )
    tops = [height for height, _, _ in rings[1:]] + [7.4]
    for i, ((low, radius, colour), high) in enumerate(zip(rings, tops)):
        outline = [
            (
                radius * m.between(0.86, 1.08) * math.cos(k / 9 * math.tau + i * 0.35) * 1.15,
                radius * m.between(0.86, 1.08) * math.sin(k / 9 * math.tau + i * 0.35) * 0.9,
            )
            for k in range(9)
        ]
        m.land(outline, high, low - (0.1 if i else 0), 0.18).paint(colour)
    m.land([(-1.7, -1.2), (1.6, -1.3), (2.0, 0.6), (0.3, 1.5), (-1.8, 0.9)], 7.55, 7.3, 0.25).paint(
        "grassDark"
    )
    m.rock(0.7).at(2.6, 0, 1.9).paint("rockDark")
    m.rock(0.5).at(-3.0, 0, 1.6).paint("rock")


# --- Brokenback Reef ------------------------------------------------------------


@model("isle-brokenback-reef", "islet-brokenback-reef", sits="water")
def isle_brokenback_reef(m, v):
    sand = m.uneven(_land("brokenback-reef", "sand"), 2.4, 0.3)
    m.land(sand, SAND_TOP, -1.1, 2.2).paint("sand")
    ridge = m.uneven(_land("brokenback-reef", "rock"), 1.8, 0.15)
    m.land(grow(ridge, 0.4), SAND_TOP + 0.35, SAND_TOP - 0.2, 0.4).paint("rockDark")
    m.land(ridge, RIDGE_TOP, SAND_TOP, 0.3).paint("rock")
    _sea_floor(m, sand)


@model("wreck-stern", "islet-brokenback-reef")
def wreck_stern(m, v):
    """
    The back half of a merchant ship, upright on the sand. Players walk its
    deck, 4 m by 6.5 m and 1.6 m up; the walls in islets.json follow its edge.
    """
    half, near, far, deck = 2.0, 3.25, -3.25, 1.6
    # The hull: planks bellying out from the sand to the deck, in two bands.
    ring = lambda y, grow_by: [
        (-half + grow_by, y, near), (-half + grow_by - 0.12, y, 0), (-half + grow_by, y, far),
        (half - grow_by, y, far), (half - grow_by + 0.12, y, 0), (half - grow_by, y, near),
    ]
    m.loft([ring(0, 0.75), ring(0.8, 0.25)]).paint("plankDark")
    m.loft([ring(0.8, 0.2), ring(deck - 0.1, 0.06)]).paint("barrel")
    m.loft([ring(deck - 0.22, 0.0), ring(deck - 0.1, 0.0)]).paint("woodPale")
    # Deck boards, some darker, some lifted at the broken edge.
    for i in range(10):
        m.box(0.38, 0.1, 6.5 if i % 3 else 6.2).at(-1.8 + i * 0.4, deck - 0.1, 0 if i % 3 else -0.15).paint(
            "plank" if i % 2 else "crateDark"
        )
    # The dark inside, where the hull broke in two, under the plank.
    m.box(2.6, 1.0, 0.1).at(0, 0.2, near - 0.02).paint("door")
    for x in (-1.75, 1.75):
        m.box(0.16, 1.2 + (0.5 if x > 0 else 0), 0.16).at(x, deck - 0.2, near - 0.14).tilt(x=8).paint("post")
    # Rails along both sides, one with a gap, and the high stern rail.
    for z in (-2.9, -1.7, -0.5, 0.7, 1.9):
        for x in (-1.9, 1.9):
            if x < 0 and z == 0.7:
                continue
            m.box(0.12, 0.75, 0.12).at(x, deck, z).paint("post")
    m.box(0.14, 0.1, 5.2).at(1.9, deck + 0.72, -0.4).paint("woodPale")
    m.box(0.14, 0.1, 2.5).at(-1.9, deck + 0.72, -1.75).paint("woodPale")
    m.box(4.1, 0.9, 0.16).at(0, deck, far + 0.05).paint("barrel")
    m.box(4.3, 0.12, 0.26).at(0, deck + 0.9, far + 0.05).paint("woodPale")
    for x in (-1.1, 0, 1.1):
        m.box(0.6, 0.45, 0.06).at(x, 0.95, far - 0.02).paint("window").use("window")
    # Its wheel, still standing, and the stump of the mizzen mast by the rail.
    m.box(0.14, 0.9, 0.14).at(-1.0, deck, -2.3).paint("post")
    m.cylinder(0.46, 0.08, 8).tilt(x=90).at(-1.0, deck + 1.0, -2.24).paint("barrel")
    m.cylinder(0.3, 0.1, 8).tilt(x=90).at(-1.0, deck + 1.0, -2.22).paint("sand")
    m.cylinder(0.2, 1.9, 6, top=0.17).at(1.35, deck, -2.4).tilt(z=5).paint("trunk")
    # A lantern still burning on the stern rail: somebody comes here.
    m.box(0.24, 0.32, 0.24).at(1.4, deck + 1.02, far + 0.05).paint("lantern").use("lamp")
    m.box(0.3, 0.06, 0.3).at(1.4, deck + 1.34, far + 0.05).paint("iron")
    m.light(1.4, deck + 1.18, far + 0.05)


@model("wreck-plank", "islet-brokenback-reef")
def wreck_plank(m, v):
    """The way up onto the wreck: three planks from the sand, with battens to climb by."""
    run, rise = 3.3, 1.6
    length = math.hypot(run, rise)
    angle = math.degrees(math.atan2(rise, run))
    with m.group() as ramp:
        for i, x in enumerate((-0.54, 0, 0.54)):
            m.box(0.5, 0.09, length + (0.2 if i == 1 else 0)).at(x, -0.09, length / 2).paint(
                ("plank", "crate", "plankDark")[i]
            )
        for k in range(6):
            m.box(1.5, 0.05, 0.1).at(0, 0, 0.5 + k * 0.55).paint("post")
    ramp.at(0, rise, -0.05).tilt(x=angle)
    m.box(0.16, 0.7, 0.16).at(-0.5, 0, 1.5).paint("post")
    m.box(0.16, 0.7, 0.16).at(0.5, 0, 1.5).paint("post")


@model("wreck-bow", "islet-brokenback-reef", sits="water")
def wreck_bow(m, v):
    """The front half, heeled over on the rocks with its bowsprit in the air."""
    with m.group() as bow:
        ring = lambda y, wide, long: [(-wide, y, -2.6), (wide, y, -2.6), (wide * 0.9, y, 0.4), (0, y, long), (-wide * 0.9, y, 0.4)]
        m.loft([ring(-1.6, 0.7, 1.8), ring(0.2, 1.7, 3.0)]).paint("plankDark")
        m.loft([ring(0.2, 1.7, 3.0), ring(1.5, 1.95, 3.5)]).paint("barrel")
        m.loft([ring(1.5, 2.05, 3.7), ring(1.66, 2.05, 3.7)]).paint("woodPale")
        for i in range(4):
            m.box(0.14, 1.1 + 0.3 * (i % 2), 0.14).at(-1.5 + i * 1.0, 1.4, -2.5).tilt(x=-10 + i * 6).paint("post")
        m.cylinder(0.14, 3.6, 6, top=0.08).tilt(x=66).at(0, 1.5, 2.6).paint("trunk")
        m.box(0.05, 1.3, 1.6).at(0, 1.75, 1.5).tilt(x=-20).paint("canvas")
        m.cylinder(0.2, 2.6, 6, top=0.18).at(0, 1.4, -0.6).paint("trunk")
    bow.at(0, 0.1, 0).tilt(x=-13, z=17)
    m.rock(1.0).at(-1.9, -0.7, -1.2).paint("rockDark")
    m.rock(0.8).at(1.9, -0.6, 1.0).paint("rock")


@model("wreck-ribs", "islet-brokenback-reef")
def wreck_ribs(m, v):
    """A row of the ship's ribs, standing out of the sand like a whale's."""
    m.box(0.3, 0.26, 5.0).at(0, 0, 0).paint("plankDark")
    for i in range(5):
        z = -2.0 + i
        height = (1.4, 1.9, 2.1, 1.7, 1.0)[i]
        for side in (-1, 1):
            if (i, side) == (3, 1):
                continue
            m.box(0.18, 0.95, 0.2).at(side * 0.1, 0.08, z).tilt(z=side * -56).paint("post")
            m.box(0.16, height - 0.5, 0.18).at(side * 0.84, 0.55, z).tilt(z=side * -10).paint(
                "plankDark" if i % 2 else "post"
            )


# --- Tidelight Knoll --------------------------------------------------------------


@model("isle-tidelight-knoll", "islet-tidelight-knoll", sits="water")
def isle_tidelight_knoll(m, v):
    sand = m.uneven(_land("tidelight-knoll", "sand"), 2.4, 0.3)
    m.land(sand, SAND_TOP, -1.1, 2.2).paint("sand")
    m.land(m.uneven(_land("tidelight-knoll", "lawn"), 2.2, 0.2), 0.95, SAND_TOP, 0.45).paint("grass")
    m.land(m.uneven(_land("tidelight-knoll", "terrace"), 2.0, 0.15), 1.65, 0.9, 0.6).paint("grassDark")
    _sea_floor(m, sand)


@model("tide-shrine", "islet-tidelight-knoll")
def tide_shrine(m, v):
    """
    A shrine to whichever god the tide belongs to: a round stone floor, four
    leaning pillars carved like waves, and a great shell held over a flame.
    """
    m.cylinder(2.3, 0.22, 10, top=2.2).paint("rockDark")
    m.cylinder(1.85, 0.2, 10, top=1.75).at(0, 0.22, 0).paint("rockLight")
    # The pillars stand in a horseshoe, open to the landing.
    for turn in (100, -100, 152, -152):
        with m.group() as pillar:
            m.box(0.42, 0.3, 0.42).paint("rock")
            m.box(0.3, 1.7, 0.3).at(0, 0.3, 0).paint("rockLight")
            m.box(0.46, 0.16, 0.46).at(0, 1.1, 0).paint("clothTeal")
            m.box(0.4, 0.26, 0.56).at(0, 2.0, 0.08).paint("rock")
            m.box(0.32, 0.2, 0.36).at(0, 2.22, 0.24).paint("rockLight")
        reach = 1.6
        pillar.at(reach * math.sin(math.radians(turn)), 0.4, reach * math.cos(math.radians(turn))).turn(
            turn + 180
        )
    # A plinth with a bowl of light in it.
    m.lathe([(0.62, 0), (0.4, 0.25), (0.36, 0.7), (0.72, 1.0), (0.72, 1.12)], 8).at(0, 0.42, 0).paint(
        "rock"
    )
    m.cylinder(0.58, 0.06, 8).at(0, 1.52, 0).paint("sparkAqua").use("flame")
    m.cone(0.3, 0.75, 6).at(0, 1.55, 0).paint("lantern").use("flame")
    m.light(0, 2.0, 0)
    # The shell: ribs opening like a fan behind the light, facing the landing.
    for i in range(7):
        lean = -54 + i * 18
        long = 2.1 - abs(i - 3) * 0.16
        m.loft(
            [
                [(-0.1, 0, -0.08), (0.1, 0, -0.08), (0.1, 0, 0.08), (-0.1, 0, 0.08)],
                [(-0.34, long, -0.07), (0.34, long, -0.07), (0.34, long, 0.07), (-0.34, long, 0.07)],
            ]
        ).at(0, 1.1, -1.05 + (i % 2) * 0.06).tilt(z=lean).paint("wallPink" if i % 2 else "paintWhite")
    m.box(0.7, 1.0, 0.4).at(0, 0.4, -1.05).paint("rockDark")
    # Things people left: a bowl of coins, a fish carved in wood, flowers.
    m.cylinder(0.16, 0.1, 6).at(0.75, 0.42, 1.15).paint("brass")
    m.ball(0.12).scale(2.0, 0.7, 0.7).at(-0.8, 0.42, 1.1).turn(20).paint("woodPale")


@model("shrine-way", "islet-tidelight-knoll")
def shrine_way(m, v):
    """In the front of the shrine's foot, an arch and three steps going down into the dark (task 3.9)."""
    m.box(1.5, 0.03, 1.3).at(0, 0, 0.5).paint("eye")
    for i, color in enumerate(("rockLight", "rock", "iron")):
        m.box(1.5, 0.09 - i * 0.025, 0.24).at(0, 0, 1.0 - i * 0.27).paint(color)
    m.box(1.4, 1.1, 0.1).at(0, 0, 0.02).paint("eye")
    for side in (-1, 1):
        m.box(0.24, 0.36, 1.1).at(side * 0.86, 0, 0.6).paint("rock")
        m.box(0.3, 0.1, 1.16).at(side * 0.86, 0.34, 0.6).paint("rockLight")
        m.box(0.32, 1.12, 0.32).at(side * 0.84, 0, 0.12).paint("rockLight")
        m.box(0.2, 0.18, 0.2).at(side * 0.86, 0.44, 1.0).paint("lantern").use("flame")
        m.pyramid(0.28, 0.12, 0.28).at(side * 0.86, 0.62, 1.0).paint("iron")
        m.box(0.34, 0.24, 0.36).tilt(z=side * 24).at(side * 0.55, 1.05, 0.12).paint("rock")
    m.box(0.8, 0.26, 0.38).at(0, 1.2, 0.12).paint("rock")
    m.box(0.34, 0.14, 0.06).at(0, 1.27, 0.32).paint("sparkAqua").use("flame")
    m.light(0, 0.9, 1.1)


# --- Gullwing Bar -------------------------------------------------------------------


@model("isle-gullwing-bar", "islet-gullwing-bar", sits="water")
def isle_gullwing_bar(m, v):
    sand = m.uneven(_land("gullwing-bar", "sand"), 2.8, 0.3)
    m.land(sand, SAND_TOP, -1.1, 2.6).paint("sand")
    # Low drifts the wind has left along its back, each a long thin leaf.
    for x, z, long, turn in (
        (-19, 3.2, 2.6, 34), (-15.4, 0.4, 3.4, 26), (-10.6, -2.6, 2.8, 20), (-6.2, -1.2, 3.6, 12),
        (-0.6, -4.2, 3.0, 2), (3.4, 1.8, 2.4, 0), (8.4, -3.0, 3.0, -10), (13.6, -0.6, 3.4, -24),
        (18.4, 3.4, 2.8, -32), (23.0, 6.2, 2.2, -40),
    ):
        leaf = [(-long, 0), (-long * 0.4, -0.42), (long * 0.45, -0.38), (long, 0.05), (long * 0.3, 0.3), (-long * 0.5, 0.34)]
        m.land(leaf, 0.12, -0.05, 0.25).at(x, SAND_TOP, z).turn(turn).paint("sand")
        m.land([(px * 0.8, pz * 0.45 - 0.08) for px, pz in leaf], 0.18, 0.05, 0.1).at(x, SAND_TOP, z).turn(turn).paint("woodPale")
    _sea_floor(m, sand, 2.2, 4)


# --- What more than one islet uses ----------------------------------------------------


@model("landing-bell", "props")
def landing_bell(m, v):
    """A brass bell in a wooden frame. Ringing it calls a player's boat."""
    m.cylinder(0.75, 0.14, 8, top=0.66).paint("rock")
    for x in (-0.52, 0.52):
        m.box(0.15, 2.1, 0.15).at(x, 0.1, 0).paint("post")
        m.box(0.1, 0.5, 0.1).at(x * 0.8, 1.72, 0).tilt(z=42 if x > 0 else -42).paint("post")
    m.box(1.4, 0.15, 0.2).at(0, 2.1, 0).paint("plankDark")
    m.prism(0.6, 0.26, 1.7).turn(90).at(0, 2.25, 0).paint("roofBlue")
    m.lathe([(0.34, 0), (0.3, 0.1), (0.22, 0.34), (0.15, 0.48), (0.06, 0.54)], 8).at(0, 1.5, 0).paint(
        "brass"
    )
    m.ball(0.07).at(0, 1.4, 0).paint("iron")
    m.box(0.04, 0.6, 0.04).at(0, 0.85, 0).paint("rope")
    m.box(0.1, 0.12, 0.1).at(0, 0.78, 0).paint("canvasRed")


@model("driftwood", "props", variants=2)
def driftwood(m, v):
    """A trunk the sea has stripped and bleached."""
    long = (3.0, 2.0)[v]
    m.cylinder(0.24, long, 6, top=0.15).tilt(z=88).at(long / 2, 0.2, 0).paint("woodPale")
    m.cylinder(0.12, 1.0, 5, top=0.05).tilt(x=48, z=30).at(0.2, 0.22, 0.05).paint("crate")
    m.cylinder(0.1, 0.8, 5, top=0.04).tilt(x=-50, z=20).at(-0.4, 0.2, -0.05).paint("woodPale")
    if v == 0:
        for i, turn in enumerate((0, 70, 140, 220, 290)):
            m.cylinder(0.08, 0.5, 4, top=0.02).tilt(z=-60).turn(turn).at(long / 2, 0.22, 0).paint(
                "crate" if i % 2 else "woodPale"
            )


@model("shells", "props", variants=2)
def shells(m, v):
    """Shells and a starfish the tide left."""
    for x, z, size, colour in (
        ((-0.5, 0.1, 0.16, "paintWhite"), (0.1, -0.35, 0.13, "wallPink"), (0.55, 0.3, 0.12, "canvas")),
        ((0.4, -0.2, 0.17, "wallPink"), (-0.4, 0.3, 0.12, "paintWhite"), (0.1, 0.5, 0.11, "wallYellow")),
    )[v]:
        m.ball(size).scale(1.3, 0.6, 1.0).at(x, -0.03, z).turn(m.between(0, 180)).paint(colour)
    at = ((0.0, 0.42), (-0.1, -0.4))[v]
    for i in range(5):
        turn = i * 72 + 10
        m.pyramid(0.14, 0.09, 0.34).at(
            at[0] + 0.14 * math.sin(math.radians(turn)), 0, at[1] + 0.14 * math.cos(math.radians(turn))
        ).turn(turn).paint(("canvasRed", "wallYellow")[v])


@model("wreck-mast", "props")
def wreck_mast(m, v):
    """A ship's mast lying on the sand, its yard and a rag of sail still on it."""
    m.cylinder(0.2, 6.6, 6, top=0.13).tilt(z=88).at(3.3, 0.2, 0).paint("trunk")
    m.cylinder(0.1, 3.0, 5).tilt(x=86).at(-1.4, 0.24, -1.5).paint("post")
    m.box(1.1, 0.07, 1.9).at(-0.8, 0.04, 0.6).turn(12).paint("canvas")
    m.box(0.7, 0.08, 0.6).at(-0.4, 0.05, 1.3).turn(40).paint("canvasRed")
    m.cylinder(0.42, 0.34, 8, top=0.5).tilt(z=88).at(-2.3, 0.42, 0).paint("barrel")
    m.cylinder(0.3, 0.14, 8).at(1.6, 0, 0.7).paint("rope")
