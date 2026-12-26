"""
Dullstone (task 5.73.6): a grey rock, round and cracked, with a man beside it who
writes it down. The outlines are in packages/content/src/places/dullstone.json, and
what stands where in dullstone.ts beside it. What is inside is in inside_geode.py.
"""

import json
import math
import os

from bobbers import bobber
from kit import grow, model
from townsfolk import FRONT, HEAD, arm, body, eyes, hair_cap, head_of, legs, skull, townsperson

_MAP = os.path.join(
    os.path.dirname(os.path.abspath(__file__)),
    "..", "..", "packages", "content", "src", "places", "dullstone.json",
)
with open(_MAP, encoding="utf-8") as _file:
    SHAPE = json.load(_file)

GROUP = "islet-dullstone"
#: The height of the ground, as everywhere (maps/rows.ts).
LAWN = 0.95
#: The rock's outline from its foot up: how high, and how wide of all that it is.
SIDE = ((0, 1), (0.1, 1.02), (0.3, 0.99), (0.52, 0.9), (0.72, 0.73), (0.87, 0.5), (0.96, 0.26))


def here(name, variants=1, sits="ground"):
    return model(name, GROUP, variants=variants, sits=sits)


def ring(r, sides=9, x=0.0, z=0.0, deep=1.0):
    return [(x + r * math.sin(i / sides * math.tau), z + r * deep * math.cos(i / sides * math.tau)) for i in range(sides)]


@here("isle-dullstone", sits="water")
def isle(m, v):
    """The skerry it lies on: flat grey rock, worn by nothing in particular, and thin grass where it could not be helped."""
    land = [tuple(c) for c in SHAPE["land"]]
    m.land(m.uneven(grow(land, 4), 7, 0.8), -1.7, -6, 5).paint("seabedDeep")
    m.land(m.uneven(grow(land, 1.2), 5, 0.4), -0.2, -2.6, 1.8).paint("rockDark")
    m.land(m.uneven(grow(land, 0.3), 4, 0.2), LAWN - 0.25, -0.6, 0.5).paint("rockDark")
    m.land(grow(land, 0.1), LAWN, LAWN - 0.4, 0.12).paint("rock")
    for x, z, r in ((-6.2, 6.2, 2.5), (6.4, 5.6, 2.1), (-10, -1.6, 1.4), (10.4, -1.2, 1.2), (-6, -9.4, 1.2), (6, -10, 1.1), (0.4, 8.6, 1.2)):
        m.land(m.uneven(ring(r, 9, x, z, 0.7), 3, 0.25), LAWN + 0.03, LAWN - 0.1, 0.06).paint("weedGrey")
    # Where eleven summers of one pair of shoes have gone round.
    for x, z in ((-2.4, 5.6), (-1.2, 4.2), (-0.7, 2.7), (3.4, 6), (-8.6, 4.2), (9.9, 4.3)):
        m.land(m.uneven(ring(0.75, 8, x, z, 0.7), 3, 0.1), LAWN + 0.05, LAWN - 0.1, 0.05).paint("rockLight")
    for i in range(12):
        a = i / 12 * math.tau + 0.2
        if abs(math.sin(a)) < 0.3 and math.cos(a) > 0:
            continue
        m.rock(m.between(0.7, 1.3), 0.16).at(12.6 * math.sin(a), -0.35, 11.4 * math.cos(a)).paint(m.pick(("rockDark", "rock")))


@here("dull-rock", sits="free")
def dull_rock(m, v):
    """Dullstone itself. It is grey and round. Down its front goes the crack, and what is in there is not grey."""
    r = SHAPE["rock"]
    sides = 16
    rings = []
    for up, wide in SIDE:
        rings.append([
            (r["x"] + r["wide"] * wide * math.sin((i + 0.5) / sides * math.tau), up * r["high"], r["z"] + r["deep"] * wide * math.cos((i + 0.5) / sides * math.tau))
            for i in range(sides)
        ])
    m.loft(rings).roughen(0.035).paint("rock")
    for x, y, z, size, colour in ((-4.8, 2.3, -1.6, 1.5, "rockDark"), (5.0, 1.4, -1.9, 1.7, "rockDark"), (3.0, 4.2, -3.4, 1.6, "rockLight"), (-2.6, 4.7, -4.4, 1.7, "rockLight")):
        m.ball(size).scale(1, 0.5, 0.6).at(x, y - size * 0.4, z).paint(colour)
    # The crack: two lips of rock, and the dark between them with a violet light far in.
    cx, cz = SHAPE["crack"]["x"], SHAPE["crack"]["z"]
    path = [(0, -0.1, 0.3, 0.46), (0.16, 0.8, 0.34, 0.44), (-0.06, 1.7, 0.24, 0.3), (0.2, 2.6, 0.04, 0.2), (0.05, 3.5, -0.3, 0.08)]
    for depth, wide, colour in ((0.0, 1.55, "rockDark"), (0.09, 1.0, "blackSand"), (0.13, 0.36, "nightViolet")):
        piece = m.loft([
            [(cx + dx - w * wide, y, cz + dz + depth - 0.5), (cx + dx + w * wide, y, cz + dz + depth - 0.5), (cx + dx + w * wide, y, cz + dz + depth), (cx + dx - w * wide, y, cz + dz + depth)]
            for dx, y, dz, w in path
        ]).paint(colour)
        if colour == "nightViolet":
            piece.use("glow")
    m.light(cx, 0.9, cz + 0.4)
    m.stands(r["wide"] * 1.4, r["deep"] * 1.4, r["x"], r["z"])


@here("dull-lamp")
def dull_lamp(m, v):
    """A lamp with nothing about it."""
    m.box(0.34, 0.12, 0.34).paint("rockDark")
    m.box(0.12, 2.1, 0.12).paint("clothGrey")
    m.box(0.3, 0.36, 0.3).at(0, 2.1, 0).paint("lantern").use("lamp")
    m.box(0.4, 0.08, 0.4).at(0, 2.46, 0).paint("clothGrey")
    m.box(0.36, 0.06, 0.36).at(0, 2.06, 0).paint("clothGrey")
    m.light(0, 2.28, 0)


@here("dull-desk")
def dull_desk(m, v):
    """The Society's field desk: a folding table, a card index in grey boxes, a grey thermos, one very small flag."""
    for x in (-0.62, 0.62):
        for side in (-1, 1):
            with m.group() as leg:
                m.box(0.07, 0.84, 0.07).paint("plankDark")
            leg.tilt(x=side * 20).at(x, 0, side * -0.15)
    m.box(1.6, 0.08, 0.8).at(0, 0.76, 0).paint("clothGrey")
    for i in range(3):
        m.box(0.32, 0.24, 0.5).at(-0.55 + i * 0.36, 0.84, -0.08).paint("rock" if i % 2 else "rockLight")
        m.box(0.26, 0.05, 0.42).at(-0.55 + i * 0.36, 1.08, -0.08).paint("paintWhite")
        m.box(0.12, 0.06, 0.02).at(-0.55 + i * 0.36, 0.93, 0.18).paint("brass")
    m.box(0.3, 0.02, 0.2).turn(12).at(0.44, 0.84, 0.18).paint("paintWhite")
    m.cylinder(0.09, 0.3, 7).at(0.62, 0.84, -0.18).paint("rockDark")
    m.cylinder(0.07, 0.08, 7).at(0.62, 1.14, -0.18).paint("rockLight")
    m.box(0.03, 0.5, 0.03).at(-0.76, 0.84, -0.34).paint("plankDark")
    m.box(0.02, 0.18, 0.3).at(-0.76, 1.16, -0.18).paint("ashLight")
    # A folding stool, and a stone on the papers, which is not a remarkable one.
    m.box(0.5, 0.07, 0.42).at(-0.1, 0.44, -0.86).paint("canvas")
    for side in (-1, 1):
        m.box(0.44, 0.05, 0.05).tilt(z=side * 46).at(side * 0.14, 0.03 + (0.32 if side > 0 else 0), -0.86).paint("plankDark")
    m.rock(0.08).at(0.42, 0.84, 0.18).paint("rock")
    m.stands(1.6, 0.9)


@here("dull-sign")
def dull_sign(m, v):
    """A board with a drawing of the rock on it, for those who would rather not go up to it."""
    for x in (-0.5, 0.5):
        m.box(0.1, 1.2, 0.1).at(x, 0, 0).paint("plankDark")
    m.box(1.4, 0.84, 0.08).at(0, 0.62, 0.02).paint("clothGrey")
    m.box(1.26, 0.7, 0.04).at(0, 0.69, 0.06).paint("ashLight")
    for w, h, y in ((0.7, 0.14, 0.82), (0.6, 0.12, 0.96), (0.36, 0.1, 1.08)):
        m.box(w, h, 0.03).at(-0.1, y, 0.085).paint("rockDark")
    m.box(0.3, 0.04, 0.03).at(0.4, 1.24, 0.085).paint("rockDark")


@here("dull-cobble", variants=2)
def dull_cobble(m, v):
    """More of it. Card 4,113 to 4,117."""
    size = (0.75, 0.5)[v]
    m.rock(size, 0.1).scale(1.2, 0.75, 1).at(0, -0.12, 0).paint("rock")
    m.rock(size * 0.5, 0.1).at(size * 1.15, -0.08, 0.2).paint("rockDark")
    if v == 1:
        m.box(0.03, 0.42, 0.03).at(-0.5, 0, 0.42).paint("plankDark")
        m.box(0.26, 0.16, 0.03).at(-0.5, 0.36, 0.44).paint("paintWhite")
    m.stands(size * 2)


# --- Its warden, and what he and the workbench give ------------------------------------


@townsperson("drabble")
def drabble(m, v):
    """Edmund Drabble: narrow, a grey raincoat buttoned to the chin, a card in one hand and a pencil in the other."""
    legs(m, "rockDark", "blackSandLight", leg=0.17)
    body(m, "ashLight", width=0.46, depth=0.3)
    m.box(0.52, 0.5, 0.36).at(0, 0.36, 0).paint("ashLight")
    m.box(0.54, 0.08, 0.38).at(0, 0.7, 0).paint("rockDark")
    for y in (0.5, 0.62, 0.86, 1.0, 1.14):
        m.box(0.05, 0.05, 0.03).at(0, y, 0.18).paint("rockDark")
    m.box(0.36, 0.1, 0.32).at(0, 1.2, 0).paint("clothGrey")
    # The hammer, in a loop at his side: it has never been used.
    m.box(0.05, 0.4, 0.05).at(0.29, 0.38, 0.06).paint("woodPale")
    m.box(0.08, 0.09, 0.24).at(0.29, 0.74, 0.06).paint("iron")
    hand = arm(m, -1, "ashLight", "skinLight", width=0.46, thick=0.14, forward=30, bend=62)
    with hand:
        m.box(0.26, 0.03, 0.2).at(0.06, -0.34, 0.08).paint("paintWhite")
    hand = arm(m, 1, "ashLight", "skinLight", width=0.46, thick=0.14, forward=26, bend=68)
    with hand:
        m.box(0.03, 0.2, 0.03).at(0, -0.38, 0.08).paint("leaves")


@head_of("drabble")
def drabble_head(m, v):
    skull(m, "skinLight")
    eyes(m, height=0.08)
    hair_cap(m, "hairGrey", height=0.08, back=0.2)
    # Round spectacles, and a grey bowler that he likes for being round.
    for x in (-0.11, 0.11):
        m.box(0.15, 0.03, 0.03).at(x, 0.32, FRONT + 0.01).paint("clothGrey")
        m.box(0.15, 0.03, 0.03).at(x, 0.17, FRONT + 0.01).paint("clothGrey")
    m.box(0.08, 0.03, 0.03).at(0, 0.25, FRONT + 0.01).paint("clothGrey")
    m.lathe([(0.33, 0), (0.33, 0.04), (0.24, 0.05), (0.24, 0.16), (0.16, 0.24), (0, 0.26)], 10).at(0, HEAD, 0).paint("rock")
    m.lathe([(0.245, 0), (0.245, 0.05)], 10).at(0, HEAD + 0.05, 0).paint("rockDark")


@bobber("plain-pebble")
def plain_pebble(m, v):
    """A pebble. Behind it, where nobody looks, a chip is gone, and it is violet in there."""
    m.ball(0.19, 1).scale(1.15, 0.8, 1).at(0, -0.06, 0).paint("rock")
    m.box(0.11, 0.09, 0.05).turn(24).at(0.09, 0.06, 0.14).paint("paneViolet").use("flame")
    m.cylinder(0.025, 0.09, 5).at(0, 0.22, 0).paint("clothGrey")


@bobber("cut-stone")
def cut_stone(m, v):
    """A gem cut by somebody who took all evening: a table, a girdle, a point to go down first."""
    m.cylinder(0.02, 0.17, 6, top=0.2).at(0, -0.12, 0).paint("nightViolet").use("flame")
    m.cylinder(0.2, 0.1, 6, top=0.13).at(0, 0.05, 0).paint("paneViolet").use("flame")
    m.cylinder(0.115, 0.02, 6).at(0, 0.15, 0).paint("glimGill").use("flame")
    m.box(0.03, 0.14, 0.03).at(0, 0.16, 0).paint("brass")
