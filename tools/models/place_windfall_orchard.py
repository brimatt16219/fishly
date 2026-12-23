"""
Windfall Orchard (task 4.3): crooked fruit trees leaning over a slow stream.

Its outlines are game data in packages/content/src/places/windfall-orchard.json,
round the place's own middle, and what stands where is in windfall-orchard.ts
beside it. Boats land on the +z side.

A tree that can be shaken is two models: `orchard-trunk`, which stands in the
way, and `orchard-crown-<fruit>`, whose origin is the same spot on the ground,
so that the page can shake it. A crown's first version bears fruit and its
second is bare. All of them lean towards +z, and are turned to face the stream.
"""

import json
import math
import os

from kit import grow, model

_MAP = os.path.join(
    os.path.dirname(os.path.abspath(__file__)),
    "..", "..", "packages", "content", "src", "places", "windfall-orchard.json",
)
with open(_MAP, encoding="utf-8") as _file:
    SHAPE = json.load(_file)

GROUP = "islet-windfall-orchard"
SAND_TOP = 0.5
LAWN = 0.95
FRUIT = {
    "apple": ("paintRed", "coralRed"),
    "pear": ("coralYellow", "lantern"),
    "plum": ("clothPurple", "coralLavender"),
    "golden": ("sunGold", "sparkWhite"),
}


def _outline(name):
    return [tuple(corner) for corner in SHAPE["land"][name]]


STREAM = [tuple(corner) for corner in SHAPE["stream"]]


def _lawn_round_the_stream():
    """The lawn with the stream cut out of it: along the coast, up one bank, and down the other."""
    lawn = _outline("lawn")
    # Where the coast passes the mouth: between its two southernmost corners past x = 12.
    at = next(i for i, (x, z) in enumerate(lawn) if x > 12.5 and z > 20)
    west, east = lawn[at], lawn[at + 1]
    coast = lawn[at + 1:] + lawn[: at + 1]
    banks = STREAM if abs(STREAM[0][0] - west[0]) < abs(STREAM[0][0] - east[0]) else STREAM[::-1]
    return coast + banks


def _uneven_coast(m, corners, count):
    """Nudges the first `count` corners, which are coast, and leaves the banks where the water is."""
    return [
        (x + m.between(-0.25, 0.25), z + m.between(-0.25, 0.25)) if i < count else (x, z)
        for i, (x, z) in enumerate(corners)
    ]


@model("isle-windfall-orchard", GROUP, sits="water")
def isle_windfall_orchard(m, v):
    sand = m.uneven(_outline("sand"), 2.6, 0.28)
    m.land(sand, SAND_TOP, -1.1, 2.2).paint("sand")
    m.land(grow(sand, 2.0), -1.1, -2.6, 4.5).paint("seabed")
    m.land(grow(sand, 8.0), -2.6, -6.5, 9).paint("seabedDeep")


@model("isle-windfall-orchard-green", GROUP, sits="water")
def isle_windfall_orchard_green(m, v):
    corners = _uneven_coast(m, _lawn_round_the_stream(), len(_outline("lawn")))
    m.land(corners, LAWN, -0.2, 0.12).paint("grass")
    knoll = m.uneven(_outline("knoll"), 2.4, 0.2)
    m.land(knoll, 1.65, LAWN - 0.1, 0.6).paint("grassDark")


@model("isle-windfall-orchard-stream", GROUP, sits="water")
def isle_windfall_orchard_stream(m, v):
    """The bed in bands of depth. The page draws what moves on it."""
    for inward, top, colour in (
        (0.0, 0.53, "peat"), (0.22, 0.555, "emberDeep"), (0.75, 0.58, "poolTurquoise"),
        (1.35, 0.6, "poolDeep"),
    ):
        m.land(_narrower(inward), top, -0.2, 0).paint(colour)
    # Stones in the bed and at the edges, with the water going round them.
    for i in range(0, len(SHAPE["course"]) - 1, 3):
        (x, z) = SHAPE["course"][i]
        side = 1 if i % 2 else -1
        m.rock(m.between(0.2, 0.34)).scale(1.3, 0.6, 1).at(x + side * m.between(1.2, 1.9), 0.55, z + m.between(-0.5, 0.5)).paint(
            m.pick(("rock", "rockDark", "rockLight"))
        )


def _narrower(by):
    """The stream with each bank moved in, the mouth staying where it is."""
    out = []
    course = SHAPE["course"]
    for x, z in STREAM:
        cx, cz = min(course, key=lambda c: (c[0] - x) ** 2 + (c[1] - z) ** 2)
        away = math.hypot(x - cx, z - cz) or 1
        share = max(0.0, away - by) / away
        out.append((cx + (x - cx) * share, cz + (z - cz) * share))
    return out


# --- Trees --------------------------------------------------------------------


def _limb(m, points, radii, sides=6):
    """A crooked branch: rings along a line of (x, y, z)."""
    return m.loft(
        [
            [
                (x + r * math.cos((i + 0.5) / sides * math.tau), y, z + r * math.sin((i + 0.5) / sides * math.tau))
                for i in range(sides)
            ]
            for (x, y, z), r in zip(points, radii)
        ]
    )


@model("orchard-trunk", GROUP, variants=3)
def orchard_trunk(m, v):
    bend = (0.32, -0.3, 0.15)[v]
    _limb(m, [(0, 0, 0), (bend * 0.6, 0.6, -0.12), (bend, 1.25, 0.1), (bend * 0.3, 1.9, 0.5), (0, 2.5, 0.8)],
          (0.36, 0.25, 0.22, 0.2, 0.12)).paint("trunk")
    _limb(m, [(bend, 1.2, 0.1), (bend + 0.5, 1.75, 0.1), (bend + 0.75, 2.3, 0.3)], (0.14, 0.12, 0.08), 5).paint("trunk")
    _limb(m, [(bend, 1.45, 0.15), (bend - 0.6, 1.95, 0.3), (bend - 0.85, 2.4, 0.6)], (0.13, 0.1, 0.07), 5).paint("trunk")
    # Roots, and moss on the side away from the water.
    for angle in (20, 140, 250):
        m.box(0.16, 0.14, 0.5).at(math.sin(math.radians(angle)) * 0.35, -0.03, math.cos(math.radians(angle)) * 0.35).turn(angle).paint("trunk")
    m.box(0.3, 0.55, 0.1).at(bend * 0.5, 0.35, -0.33).paint("fenMoss")
    if v == 1:
        # A prop under the heavy bough.
        m.box(0.1, 2.0, 0.1).tilt(x=-14).at(0.1, 0, 1.45).paint("woodPale")


@model("orchard-trunk-old", GROUP)
def orchard_trunk_old(m, v):
    """The oldest tree, with other trees grafted onto it for two hundred years."""
    _limb(m, [(0, 0, 0), (0.2, 0.7, -0.15), (-0.12, 1.5, 0.05), (0.1, 2.3, 0.35), (0.1, 3.0, 0.7)],
          (0.72, 0.5, 0.44, 0.36, 0.2), 8).paint("trunk")
    for points in (
        [(-0.1, 1.4, 0.0), (-0.95, 2.0, 0.2), (-1.5, 2.7, 0.6)],
        [(0.1, 1.7, 0.1), (0.95, 2.2, 0.1), (1.55, 2.9, 0.5)],
        [(0, 2.0, 0.2), (0.1, 2.5, 1.2), (-0.1, 2.9, 1.9)],
    ):
        _limb(m, points, (0.24, 0.19, 0.12)).paint("trunk")
        x, y, z = points[1]
        # The bandage of each graft, tied with a coloured rag.
        m.cylinder(0.24, 0.16, 6).at(x, y - 0.1, z).paint("canvas")
    m.cylinder(0.25, 0.07, 6).at(-0.95, 1.93, 0.2).paint("canvasRed")
    m.cylinder(0.25, 0.07, 6).at(0.95, 2.13, 0.1).paint("clothMustard")
    m.cylinder(0.25, 0.07, 6).at(0.1, 2.43, 1.2).paint("clothPurple")
    for angle in range(0, 360, 60):
        m.box(0.24, 0.22, 0.85).at(math.sin(math.radians(angle)) * 0.7, -0.04, math.cos(math.radians(angle)) * 0.7).turn(angle).paint("trunk")
    m.box(0.55, 0.9, 0.12).at(0.05, 0.4, -0.55).paint("fenMoss")
    # A hollow with a light in it.
    m.box(0.3, 0.42, 0.1).at(0.05, 0.85, 0.42).paint("door")
    m.box(0.16, 0.2, 0.08).at(0.05, 0.9, 0.46).paint("lantern").use("lamp")
    m.light(0.05, 1.0, 0.7)


def _hang(m, spots, kinds, size=0.19):
    for i, (x, y, z) in enumerate(spots):
        body, shine = FRUIT[kinds[i % len(kinds)]]
        m.ball(size).scale(1, 1.25 if kinds[i % len(kinds)] == "pear" else 1, 1).at(x, y, z).paint(body)


def _crown(m, balls, fruit, bare, light="palmLeaf", dark="grassDark"):
    for i, (x, y, z, r) in enumerate(balls):
        m.ball(r).scale(1.08, 0.82, 1.0).turn(i * 40).at(x, y, z).paint(
            light if i % 2 else dark
        ).use("leaves")
    if bare:
        return
    spots = []
    for i, (x, y, z, r) in enumerate(balls):
        # On the outside of the leaves, where they are seen: most of them low down.
        for k in range(3):
            a = i * 1.9 + k * 2.1
            spots.append((x + math.cos(a) * r * 0.98, y + r * (0.18 + 0.36 * (k % 2)), z + math.sin(a) * r * 0.94))
    _hang(m, spots, fruit)


BALLS = [(0.1, 2.0, 0.8, 1.15), (0.95, 2.1, 0.35, 0.8), (-0.95, 2.15, 0.7, 0.85), (0.05, 2.0, 1.75, 0.8), (0.15, 3.1, 0.7, 0.72)]


@model("orchard-crown-apple", GROUP, variants=2, sits="air")
def orchard_crown_apple(m, v):
    _crown(m, BALLS, ("apple",), v == 1, "leavesLight", "grassDark")


@model("orchard-crown-pear", GROUP, variants=2, sits="air")
def orchard_crown_pear(m, v):
    # Pears grow taller and narrower.
    balls = [(0.05, 2.0, 0.7, 1.0), (0.7, 2.3, 0.45, 0.7), (-0.75, 2.4, 0.75, 0.72), (0.05, 2.95, 1.0, 0.8), (0.1, 3.7, 0.8, 0.55)]
    _crown(m, balls, ("pear",), v == 1, "palmLeaf", "leaves")


@model("orchard-crown-plum", GROUP, variants=2, sits="air")
def orchard_crown_plum(m, v):
    balls = [(0.1, 2.0, 0.9, 1.05), (1.1, 2.0, 0.6, 0.75), (-1.1, 2.0, 0.8, 0.78), (0.1, 1.95, 1.8, 0.82), (0.0, 2.9, 0.9, 0.6)]
    _crown(m, balls, ("plum",), v == 1, "fenMossSun", "leaves")


@model("orchard-crown-grafted", GROUP, variants=2, sits="air")
def orchard_crown_grafted(m, v):
    """Every bough bears something else, and one golden thing hangs at the very top."""
    boughs = (
        ([(-1.6, 2.6, 0.6, 1.0), (-2.2, 2.5, 1.0, 0.7)], "apple", "leavesLight"),
        ([(1.6, 2.8, 0.5, 1.0), (2.2, 2.7, 0.2, 0.7)], "pear", "palmLeaf"),
        ([(-0.1, 2.7, 1.9, 1.0), (0.4, 2.6, 2.5, 0.65)], "plum", "fenMossSun"),
        ([(0.1, 3.0, 0.7, 1.35), (0.1, 4.4, 0.7, 0.8)], None, "leaves"),
    )
    for balls, fruit, light in boughs:
        for i, (x, y, z, r) in enumerate(balls):
            m.ball(r).scale(1.08, 0.82, 1.0).turn(i * 40).at(x, y, z).paint(light if i or not fruit else "grassDark").use("leaves")
        if v == 0 and fruit:
            for i, (x, y, z, r) in enumerate(balls):
                _hang(m, [(x + math.cos(a) * r * 0.98, y + r * h, z + math.sin(a) * r * 0.94)
                          for a, h in ((0.6, 0.2), (2.4, 0.5), (4.6, 0.25))], (fruit,))
    if v == 0:
        _hang(m, [(0.25, 5.25, 1.1), (0.55, 4.6, 1.3)], ("golden",), 0.18)


@model("orchard-sapling", GROUP, variants=2)
def orchard_sapling(m, v):
    """A young tree tied to a stake: not yet to be shaken."""
    m.cylinder(0.09, 1.3, 5, top=0.06).tilt(z=(6, -7)[v]).paint("trunk")
    m.box(0.09, 1.5, 0.09).at(0.22, 0, 0).paint("woodPale")
    m.box(0.34, 0.07, 0.13).at(0.1, 0.95, 0).paint("canvasRed")
    m.ball(0.55).scale(1, 0.95, 1).at((-0.12, 0.14)[v], 1.05, 0).paint("palmLeaf").use("leaves")
    m.ball(0.34).at((0.12, -0.12)[v], 1.75, 0.1).paint("leavesLight").use("leaves")


@model("windfall-fruit", GROUP, variants=4, sits="water")
def windfall_fruit(m, v):
    """One fruit, floating. The versions are in the order of the fruits in orchard.ts."""
    kind = ("apple", "pear", "plum", "golden")[v]
    body, shine = FRUIT[kind]
    r = (0.17, 0.16, 0.14, 0.2)[v]
    m.ball(r).at(0, -r * 0.7, 0).paint(body)
    if kind == "pear":
        m.ball(r * 0.65).at(0, r * 0.75, 0).paint(body)
    m.box(0.08, 0.07, 0.08).at(r * 0.45, r * 0.75, r * 0.45).paint(shine)
    m.box(0.05, 0.12, 0.05).at(0, r * (1.5 if kind == "pear" else 1.1), 0).paint("trunk")


# --- Things on the grass ------------------------------------------------------


@model("fallen-fruit", GROUP, variants=4)
def fallen_fruit(m, v):
    """Fruit left lying in the grass."""
    kinds = (("apple",), ("pear",), ("plum",), ("apple", "pear"))[v]
    _hang(m, [(m.between(-0.8, 0.8), -0.03, m.between(-0.8, 0.8)) for _ in range(7)], kinds, 0.13)


@model("fruit-basket", GROUP, variants=3)
def fruit_basket(m, v):
    kind = ("apple", "pear", "plum")[v]
    m.lathe([(0.3, 0), (0.42, 0.34), (0.45, 0.38)], 8).paint("crate")
    m.cylinder(0.43, 0.06, 8).at(0, 0.18, 0).paint("crateDark")
    m.cylinder(0.38, 0.04, 8).at(0, 0.34, 0).paint("post")
    _hang(m, [(0, 0.34, 0), (0.2, 0.3, 0.1), (-0.2, 0.3, 0.12), (0.05, 0.3, -0.22), (-0.08, 0.3, 0.25)], (kind,), 0.14)


@model("fruit-ladder", GROUP)
def fruit_ladder(m, v):
    """A three-legged picking ladder."""
    with m.group() as front:
        for x in (-1, 1):
            m.box(0.09, 2.5, 0.09).tilt(z=x * 7).at(x * 0.42, 0, 0).paint("woodPale")
        for i in range(6):
            m.box(0.78 - i * 0.1, 0.07, 0.1).at(0, 0.35 + i * 0.36, 0).paint("plank")
    front.tilt(x=-13).at(0, 0, 0.5)
    m.box(0.09, 2.45, 0.09).tilt(x=15).at(0, 0, -0.7).paint("woodPale")


@model("bee-skep", GROUP, variants=2)
def bee_skep(m, v):
    """Straw hives on a bench, under a little roof."""
    m.box(2.6, 0.1, 0.8).at(0, 0.42, 0).paint("woodPale")
    for x in (-1.1, 1.1):
        m.box(0.12, 0.45, 0.6).at(x, 0, 0).paint("post")
    for x in (-0.8, 0.05, 0.88)[: 3 - v]:
        m.lathe([(0.36, 0), (0.38, 0.16), (0.33, 0.32), (0.22, 0.46), (0.06, 0.54)], 8).at(x, 0.52, 0).paint("sunGold")
        for y in (0.14, 0.31):
            m.cylinder(0.375 if y < 0.2 else 0.345, 0.05, 8).at(x, 0.52 + y, 0).paint("crate")
        m.box(0.13, 0.1, 0.06).at(x, 0.56, 0.37).paint("door")
    if v:
        m.cylinder(0.2, 0.3, 7).at(0.9, 0.52, 0).paint("canvas")
        m.box(0.3, 0.06, 0.3).at(0.9, 0.82, 0).paint("woodPale")


@model("cider-press", GROUP)
def cider_press(m, v):
    """A screw press as high as a person, a tub under it, and barrels waiting."""
    m.box(2.2, 0.25, 1.5).paint("plankDark")
    for x in (-0.95, 0.95):
        m.box(0.24, 2.4, 0.28).at(x, 0.2, 0).paint("post")
    m.box(2.5, 0.32, 0.4).at(0, 2.4, 0).paint("barrel")
    m.cylinder(0.12, 1.3, 6).at(0, 1.45, 0).paint("iron")
    m.box(1.5, 0.1, 0.12).at(0, 1.85, 0).turn(28).paint("woodPale")
    m.cylinder(0.62, 0.75, 9).at(0, 0.45, 0).paint("crate")
    for y in (0.55, 0.95):
        m.cylinder(0.645, 0.07, 9).at(0, y, 0).paint("iron")
    m.cylinder(0.56, 0.12, 9).at(0, 1.2, 0).paint("coralRed")
    m.cylinder(0.5, 0.14, 9).at(0, 1.32, 0).paint("woodPale")
    m.box(0.16, 0.12, 0.5).at(0, 0.4, 0.75).paint("woodPale")
    m.lathe([(0.3, 0), (0.36, 0.3)], 8).at(0, 0, 1.15).paint("barrel")
    m.cylinder(0.31, 0.03, 8).at(0, 0.25, 1.15).paint("sunGold")


@model("orchard-cottage", GROUP)
def orchard_cottage(m, v):
    """The keeper's cottage: apple green and cream under a roof gone to moss, with apples drying in the loft."""
    m.box(5.2, 0.25, 4.0).paint("rockDark")
    m.box(4.9, 2.3, 3.7).at(0, 0.2, 0).paint("wall")
    # Its timbers.
    for x in (-2.35, -0.75, 0.85, 2.35):
        m.box(0.18, 2.3, 0.08).at(x, 0.2, 1.87).paint("post")
    m.box(5.0, 0.18, 0.1).at(0, 2.35, 1.87).paint("post")
    for z in (-1.75, 0, 1.75):
        m.box(0.08, 2.3, 0.18).at(2.47, 0.2, z).paint("post")
    # A gable end with its loft door, to the +x side.
    with m.group() as gable:
        m.prism(3.7, 2.1, 4.8).paint("wallYellow")
    gable.turn(90).at(0, 2.45, 0)
    m.box(0.08, 0.85, 0.75).at(2.44, 2.75, 0).paint("door")
    m.box(0.1, 0.07, 1.3).at(2.5, 2.7, 0).paint("woodPale")
    for z in (-0.45, 0, 0.45):
        m.ball(0.12).at(2.55, 2.74, z).paint("paintRed")
    # The roof: two slopes in bands, sagging and green with moss.
    for side in (-1, 1):
        for i, colour in enumerate(("fenMoss", "thatch", "fenMossSun", "thatch")):
            with m.group() as strip:
                m.box(5.7, 0.2, 0.86).paint(colour)
            strip.tilt(x=side * 47).at(0, 2.22 + i * 0.6, side * (2.12 - i * 0.55))
    m.box(5.8, 0.2, 0.34).at(0, 4.5, 0).paint("thatchWet")
    m.box(0.7, 1.5, 0.7).at(-1.5, 3.7, -0.6).paint("rock")
    m.box(0.84, 0.16, 0.84).at(-1.5, 5.15, -0.6).paint("rockDark")
    # The door in two halves, the upper one open; windows with boxes of flowers.
    m.box(1.0, 1.75, 0.1).at(0.05, 0.22, 1.9).paint("door")
    m.box(1.0, 0.85, 0.14).at(0.05, 0.22, 1.92).paint("clothGreen")
    m.box(1.4, 0.18, 0.7).at(0.05, 0, 2.15).paint("rockLight")
    for x in (-1.55, 1.6):
        m.box(0.95, 0.8, 0.08).at(x, 1.05, 1.9).paint("window").use("window")
        m.box(0.07, 0.8, 0.1).at(x, 1.05, 1.92).paint("paintWhite")
        m.box(1.1, 0.2, 0.26).at(x, 0.82, 2.0).paint("clothGreen")
        for k in range(2):
            m.ball(0.16).at(x - 0.26 + k * 0.5, 0.95, 2.02).paint(("paintRed", "paintWhite")[k % 2]).use("leaves")
    m.box(0.08, 0.75, 0.9).at(2.48, 1.05, 0.9).paint("window").use("window")
    # A lantern by the door.
    m.box(0.08, 0.08, 0.4).at(0.85, 1.95, 2.0).paint("iron")
    m.box(0.22, 0.28, 0.22).at(0.85, 1.6, 2.16).paint("lantern").use("lamp")
    m.light(0.85, 1.75, 2.3)


@model("orchard-bridge", GROUP)
def orchard_bridge(m, v):
    """A bridge along z, 5.8 m long, of split logs on two bent boughs, 1.7 m wide between its rails."""
    half = 2.9
    rise = lambda z: 0.42 * (1 - (z / half) ** 2)
    for i in range(16):
        z = -half + (i + 0.5) * (2 * half / 16)
        m.box(1.95, 0.1, 0.36).tilt(x=math.degrees(math.atan(0.84 * z / half ** 2))).at(0, rise(z) - 0.08, z).paint(
            ("plank", "crate", "plank", "woodPale")[i % 4]
        )
    for x in (-0.95, 0.95):
        for z in (-2.7, -1.35, 0, 1.35, 2.7):
            m.box(0.12, 0.85, 0.12).at(x, rise(z) - 0.1, z).paint("trunk")
        for a, b in zip((-2.7, -1.35, 0, 1.35), (-1.35, 0, 1.35, 2.7)):
            ya, yb = rise(a) + 0.7, rise(b) + 0.7
            with m.group() as rail:
                m.box(0.1, 0.1, math.hypot(b - a, yb - ya) + 0.08).paint("trunk")
            rail.tilt(x=-math.degrees(math.atan2(yb - ya, b - a))).at(x, (ya + yb) / 2, (a + b) / 2)


@model("orchard-spring", GROUP)
def orchard_spring(m, v):
    """Where the stream comes up: mossy stones, a stone lip, and a bowl left for whoever is thirsty."""
    for angle in range(-150, 60, 34):
        a = math.radians(angle)
        size = m.between(0.45, 0.8)
        m.rock(size).scale(1.1, m.between(0.8, 1.3), 1).at(math.cos(a) * 2.5, 0, math.sin(a) * 2.5).paint(
            ("rock", "fenStone", "rockLight")[(angle // 34) % 3]
        )
        m.ball(size * 0.55).scale(1.2, 0.5, 1.2).at(math.cos(a) * 2.5, 0.05 + size * 0.75, math.sin(a) * 2.5).paint("fenMoss")
    m.box(1.5, 1.5, 0.8).turn(45).at(-1.7, 0, -1.7).paint("fenStone")
    m.box(1.7, 0.2, 1.0).turn(45).at(-1.7, 1.5, -1.7).paint("fenStoneTop")
    m.box(0.5, 0.16, 0.7).turn(45).at(-1.25, 0.65, -1.25).paint("fenStoneTop")
    m.cylinder(0.16, 0.1, 7, top=0.22).at(-1.9, 1.7, -1.6).paint("brass")


@model("orchard-lantern", GROUP, variants=2)
def orchard_lantern(m, v):
    """A jar of light on a crook of applewood."""
    side = (1, -1)[v]
    _limb(m, [(0, 0, 0), (side * 0.06, 0.8, 0), (-side * 0.08, 1.6, 0), (side * 0.18, 2.15, 0), (side * 0.6, 2.3, 0)],
          (0.1, 0.08, 0.07, 0.06, 0.05), 5).paint("trunk")
    m.box(0.03, 0.2, 0.03).at(side * 0.58, 2.05, 0).paint("rope")
    m.cylinder(0.15, 0.3, 7, top=0.12).at(side * 0.58, 1.74, 0).paint("lantern").use("lamp")
    m.cylinder(0.12, 0.06, 7).at(side * 0.58, 2.03, 0).paint("canvasRed")
    m.light(side * 0.58, 1.9, 0)


@model("supper-table", GROUP)
def supper_table(m, v):
    """The long table where the pickers eat: pies, a jug and nine odd chairs' worth of bench."""
    m.box(3.6, 0.12, 1.1).at(0, 0.78, 0).paint("woodPale")
    m.box(3.0, 0.03, 0.55).at(0, 0.9, 0).paint("canvas")
    for x in (-1.5, 1.5):
        m.box(0.14, 0.78, 0.9).at(x, 0, 0).paint("plankDark")
    for z in (-0.95, 0.95):
        m.box(3.3, 0.1, 0.38).at(0, 0.42, z).paint("plank")
        for x in (-1.3, 1.3):
            m.box(0.12, 0.42, 0.32).at(x, 0, z).paint("plankDark")
    for x in (-0.95, 0.35):
        m.cylinder(0.26, 0.08, 9, top=0.3).at(x, 0.92, 0.05).paint("crate")
        m.cylinder(0.25, 0.05, 9, top=0.1).at(x, 1.0, 0.05).paint("woodPale")
    m.lathe([(0.12, 0), (0.17, 0.16), (0.1, 0.32), (0.13, 0.38)], 7).at(-0.3, 0.92, -0.12).paint("wallBlue")
    _hang(m, [(1.05, 0.9, 0.1), (1.25, 0.9, -0.08), (1.2, 0.9, 0.25)], ("apple", "pear"), 0.13)


@model("fruit-cart", GROUP)
def fruit_cart(m, v):
    """A handcart piled with apples."""
    m.box(1.3, 0.1, 2.0).at(0, 0.62, 0).paint("plankDark")
    for x in (-0.65, 0.65):
        m.box(0.08, 0.4, 2.0).at(x, 0.7, 0).paint("clothGreen")
        with m.group() as wheel:
            m.cylinder(0.46, 0.09, 10).paint("post")
            m.cylinder(0.3, 0.11, 8).paint("crate")
        wheel.tilt(z=90).at(x * 1.22 + (0.04 if x > 0 else 0.04), 0.46, -0.1)
    for z in (-0.98, 0.98):
        m.box(1.3, 0.4, 0.08).at(0, 0.7, z).paint("clothGreen")
    m.box(1.2, 0.2, 1.85).at(0, 0.78, 0).paint("coralRed")
    _hang(m, [(x, 0.92 + m.between(0, 0.1), z) for x in (-0.38, 0, 0.38) for z in (-0.7, -0.25, 0.22, 0.68)], ("apple",), 0.19)
    for x in (-0.45, 0.45):
        m.box(0.08, 0.08, 1.1).at(x, 0.66, 1.5).tilt(x=14).paint("woodPale")
    m.box(0.1, 0.62, 0.1).at(0, 0, 0.9).paint("woodPale")


@model("scare-heron", GROUP)
def scare_heron(m, v):
    """A scarecrow dressed as a fisher, put up against herons. It has a rod."""
    m.box(0.12, 1.9, 0.12).paint("woodPale")
    m.box(1.7, 0.1, 0.1).at(0, 1.4, 0).paint("woodPale")
    m.box(0.62, 0.75, 0.36).at(0, 0.85, 0).paint("canvasBlue")
    for x in (-0.55, 0.55):
        m.box(0.55, 0.26, 0.28).at(x, 1.32, 0).paint("canvasBlue")
        m.box(0.2, 0.2, 0.16).at(x * 1.65, 1.33, 0).paint("sunGold")
    m.box(0.3, 0.3, 0.38).at(0, 1.05, 0.02).paint("canvasRed")
    m.ball(0.24).at(0, 1.6, 0).paint("canvas")
    m.box(0.07, 0.07, 0.04).at(-0.09, 1.86, 0.22).paint("eye")
    m.box(0.07, 0.07, 0.04).at(0.09, 1.86, 0.22).paint("eye")
    m.cylinder(0.48, 0.07, 9).at(0, 2.0, 0).paint("sunGold")
    m.cylinder(0.24, 0.24, 8, top=0.18).at(0, 2.05, 0).paint("sunGold")
    m.box(0.06, 0.06, 2.0).at(0.92, 1.42, 0.85).tilt(x=-24).paint("trunk")
    # The heron it is there against, asleep on its hat.
    m.ball(0.16).scale(1, 0.9, 1.5).at(0, 2.28, -0.02).paint("fishSilver")
    m.box(0.07, 0.26, 0.07).at(0, 2.42, 0.17).paint("fishSilver")
    m.box(0.06, 0.06, 0.26).at(0, 2.66, 0.28).paint("coralOrange")
