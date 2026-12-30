"""
The Half-Made Island (task 5.117.4): an islet whose west is only drawn, whose middle is nailed
together and whose east is painted, with a slip in the middle on which all seas build one thing
after another. Each work has four pictures, from the first plank to the last coat, and the page
puts there whichever it is (`apps/client/src/smallPlaces/HalfMadeShow.ts`). What is finished
stands elsewhere: the light by the farthest mark, the bench along Skyglass Flats.

The outlines are game data in packages/content/src/places/halfMadeIsland.json, round the
place's own middle; what stands where is in halfMadeIsland.ts beside it.
"""

import json
import math
import os

from insides import slab, within
from kit import grow, model
from townsfolk import FRONT, HIP, arm, body, eyes, hair_cap, head_of, legs, skull, townsperson

_MAP = os.path.join(
    os.path.dirname(os.path.abspath(__file__)),
    "..", "..", "packages", "content", "src", "places", "halfMadeIsland.json",
)
with open(_MAP, encoding="utf-8") as _file:
    SHAPE = json.load(_file)

GROUP = "islet-half-made-island"
# What is seen far from the island, so that nobody loads all of it for a bench.
AFAR = "islet-works-afar"
LAWN = 0.95
PENCIL = "inkEdge"


def here(name, variants=1, sits="ground"):
    return model(name, GROUP, variants=variants, sits=sits)


def afar(name, variants=1, sits="ground"):
    return model(name, AFAR, variants=variants, sits=sits)


def line(m, ax, az, bx, bz, y, wide=0.09, colour=PENCIL):
    """A stroke of the pencil on the ground, from one spot to another."""
    long = math.hypot(bx - ax, bz - az)
    m.box(wide, 0.03, long).turn(math.degrees(math.atan2(bx - ax, bz - az))).at((ax + bx) / 2, y, (az + bz) / 2).paint(colour)


def strip(outline, low, high):
    """The part of an outline between two lines from north to south."""

    def cut(points, x, keep):
        out = []
        for (ax, az), (bx, bz) in zip(points, points[1:] + points[:1]):
            if keep(ax):
                out.append((ax, az))
            if keep(ax) != keep(bx):
                t = (x - ax) / (bx - ax)
                out.append((x, az + (bz - az) * t))
        return out

    return cut(cut(list(outline), low, lambda x: x >= low), high, lambda x: x <= high)


@here("isle-half-made", sits="water")
def isle(m, v):
    """Three grounds side by side: paper with squares on it, new planks, and grass that is still wet."""
    land = [tuple(c) for c in SHAPE["land"]]
    west, east = SHAPE["seams"]
    m.land(m.uneven(grow(land, 4.4), 6, 0.9), -1.6, -6, 6).paint("seabedDeep")
    paper, planks, paint = strip(land, -40, west), strip(land, west, east), strip(land, east, 40)
    # Paper, on a quay of brick like that of the harbour beside it.
    slab(m, grow(paper, 0.3), LAWN - 0.12, 0.24).paint("ivoryLight")
    slab(m, grow(paper, 0.2), LAWN - 0.34, 2.2).paint("kilnBrick")
    slab(m, paper, LAWN, 0.16).paint("paintWhite")
    for k in range(-19, -6, 2):
        zs = [z for z in (i * 0.5 for i in range(-30, 30)) if within(grow(paper, -0.3), k, z)]
        if zs:
            line(m, k, zs[0], k, zs[-1], LAWN, 0.05, "cloudBlue")
    for k in range(-13, 13, 2):
        xs = [x for x in (i * 0.5 - 21 for i in range(0, 32)) if within(grow(paper, -0.3), x, k)]
        if len(xs) > 1:
            line(m, xs[0], k, xs[-1], k, LAWN, 0.05, "cloudBlue")
    # The outline that the shore is going to have, drawn round twice, since the first was not right.
    for inset in (-0.5, -0.95):
        ring = grow(paper, inset)
        for (ax, az), (bx, bz) in zip(ring, ring[1:] + ring[:1]):
            if ax < west - 1.2 or bx < west - 1.2:
                line(m, ax, az, bx, bz, LAWN + 0.01, 0.1)
    for i in range(5):
        x, z = (-17, -13.2, -16.4, -12, -9.2)[i], (3.4, 8.2, -8.6, -10.8, 2.6)[i]
        for k in range(3):
            line(m, x + k * 0.2, z, x + 0.25 + k * 0.2, z - 0.5 - 0.1 * (k % 2), LAWN + 0.01, 0.06)
    # Planks, with a gap here and there through which one sees the sea.
    slab(m, grow(planks, -0.2), LAWN - 0.34, 0.3).paint("plankDark")
    for x in (west + 0.8, 0.2, east - 0.8):
        for z in (-12.4, -4, 4.4, 11.6):
            m.box(0.5, 3.0, 0.5).at(x, LAWN - 3.3, z).paint("post")
    z = -13.6
    n = 0
    while z < 12.9:
        xs = [x for x in (west + i * 0.2 for i in range(0, 70)) if x <= east and within(planks, x, z)]
        if xs and n != 9:
            a, b = xs[0], xs[-1]
            m.box(b - a, 0.12, 0.84).at((a + b) / 2, LAWN - 0.12, z).paint(("woodPale", "stormPlankPale", "woodPale", "boxWoodLight")[n % 4])
            for x in (a + 0.3, b - 0.3):
                m.box(0.08, 0.03, 0.08).at(x, LAWN, z).paint("iron")
        z += 0.9
        n += 1
    # Paint: grass, laid on with a wide brush, and a path that somebody has gone over by mistake.
    slab(m, grow(paint, 0.35), LAWN - 0.2, 0.24).paint("ivoryLight")
    slab(m, grow(paint, 0.25), LAWN - 0.42, 2.2).paint("kilnBrick")
    slab(m, paint, LAWN, 0.24).paint("springTurf")
    for i in range(26):
        x, z = m.between(east + 1, 19), m.between(-12.6, 11)
        if not all(within(paint, x + d, z) for d in (-1.3, 1.3)):
            continue
        m.box(m.between(1.4, 2.4), 0.03, 0.34).at(x, LAWN - 0.005 + 0.004 * (i % 3), z).paint(("grass", "springTurfDark", "grass")[i % 3])
    for x, z, r in ((8.6, 9, 0.9), (10.6, 7.4, 1), (12.6, 6.6, 0.8), (9.6, -1.4, 1), (12.8, -1, 1.1)):
        m.cylinder(r, 0.03, 7).turn(20 * r).at(x, LAWN + 0.01, z).paint("sunGold")
    # Where the paint has run over the edge.
    for i, (x, z) in enumerate(((18.9, 3.4), (19.8, -1), (18.6, -6.8), (15.8, 7.7), (12, 10.9), (14.4, -11.6))):
        m.box(0.34, 0.7 + 0.2 * (i % 3), 0.34).at(x, LAWN - 0.9, z).paint(("grass", "canvasRed", "springTurf")[i % 3])


# --- What stands on it -------------------------------------------------------------


@here("half-slip")
def slip(m, v):
    """The slip: a cradle of beams on rollers, with a scaffold on two sides and a crane that is mostly hook."""
    for z in (-1.7, 0, 1.7):
        m.box(4.8, 0.3, 0.36).at(0, 0, z).paint("plankDark")
    for x in (-1.6, 1.6):
        m.box(0.36, 0.3, 4.6).at(x, 0.3, 0).paint("plank")
    for x in (-2.6, 2.6):
        for z in (-2.2, 2.2):
            m.box(0.18, 4.4, 0.18).at(x, 0, z).paint("woodPale")
        for y in (1.7, 3.5):
            m.box(0.8, 0.1, 4.8).at(x, y, 0).paint("plank")
            m.box(0.1, 0.1, 4.6).at(x * 1.12, y + 0.7, 0).paint("woodPale")
    for y in (1.7, 3.5):
        m.box(5.4, 0.1, 0.7).at(0, y, -2.4).paint("plank")
    for k in range(6):
        m.box(0.6, 0.07, 0.07).at(-2.6, 0.25 + k * 0.28, 2.4).paint("woodPale")
    # The crane.
    m.box(0.24, 6.2, 0.24).at(2.6, 0, -2.4).paint("canvasRed")
    m.box(3.4, 0.2, 0.2).at(1.4, 6.0, -2.4).paint("canvasRed")
    m.box(0.05, 1.0, 0.05).at(0, 5.0, -2.4).paint("rope")
    m.box(0.3, 0.12, 0.12).at(0.06, 4.9, -2.4).paint("iron")
    m.stands(5.6, 5.2)


@here("half-nail")
def nail(m, v):
    """A tall board with one enormous nail in it, and the plan that hangs there for now."""
    for x in (-0.8, 0.8):
        m.box(0.16, 2.3, 0.16).at(x, 0, 0).paint("post")
    m.box(1.8, 1.7, 0.1).at(0, 0.6, 0).paint("woodPale")
    m.box(1.3, 1.24, 0.03).at(0, 0.78, 0.07).paint("blanketBlue")
    for i, (x, y, w, h) in enumerate(((0, 1.0, 0.8, 0.05), (0, 1.62, 0.44, 0.05), (-0.38, 1.0, 0.05, 0.5), (0.38, 1.0, 0.05, 0.5), (0, 1.3, 0.05, 0.36), (-0.4, 0.86, 0.3, 0.03), (0.3, 0.86, 0.4, 0.03))):
        m.box(w, h, 0.02).at(x, y, 0.1).paint("paintWhite")
    m.box(0.1, 0.1, 0.5).at(0, 2.02, 0.14).paint("iron")
    m.box(0.26, 0.26, 0.08).at(0, 1.94, 0.4).paint("iron")
    m.stands(1.8, 0.5)


@here("half-timber")
def timber(m, v):
    """Planks from everywhere, no two of a colour, stacked with great care."""
    colours = ("wreckHullTop", "woodPale", "plank", "paintBlue", "boxWood", "wreckDeck", "canvasRed", "birchBark", "stormPlank")
    n = 0
    for row in range(4):
        for k in range(3):
            m.box(2.3 - 0.2 * ((n * 5) % 3), 0.17, 0.46).at(0.06 * ((n * 7) % 5 - 2), 0.14 + row * 0.2, -0.52 + k * 0.52).paint(colours[n % 9])
            n += 1
    for x in (-0.8, 0.8):
        m.box(0.2, 0.14, 1.7).at(x, 0, 0).paint("post")
    m.box(0.6, 0.02, 0.16).at(0.2, 0.92, 0.1).paint("fishSilver")
    m.box(0.2, 0.08, 0.2).at(0.62, 0.92, 0.1).paint("canvasRed")
    m.stands(2.5, 1.7)


@here("half-rope")
def rope(m, v):
    """A post with arms like a hat stand, and rope of every kind hung round each."""
    m.box(0.22, 2.2, 0.22).at(0, 0, 0).paint("post")
    m.box(0.9, 0.14, 0.9).at(0, 0, 0).paint("plankDark")
    for i, (turn, y, colour) in enumerate(((20, 1.7, "rope"), (140, 1.5, "wreckTar"), (260, 1.3, "canvasBlue"))):
        with m.group() as arm_:
            m.box(0.12, 0.12, 0.62).at(0, y, 0.34).paint("woodPale")
            for k in range(8):
                a = k / 8 * math.tau
                m.box(0.13, 0.17, 0.12).tilt(z=-math.degrees(a)).at(0.24 * math.cos(a), y - 0.2 + 0.24 * math.sin(a), 0.46).paint(colour)
        arm_.turn(turn)
    m.stands(1.1, 1.1)


@here("half-pot")
def pot(m, v):
    """The cook's pot: large enough for a boat's crew, over a small fire, with a ladle one could row with."""
    for k in range(3):
        a = k / 3 * math.tau + 0.4
        m.box(0.12, 2.2, 0.12).tilt(z=math.degrees(-0.32 * math.cos(a)), x=math.degrees(0.32 * math.sin(a))).at(0.78 * math.cos(a), 0, 0.78 * math.sin(a)).paint("post")
    m.lathe([(0.3, 0.34), (0.72, 0.5), (0.8, 0.86), (0.7, 1.16), (0.78, 1.24)], 10).paint("iron")
    m.cylinder(0.68, 0.06, 10).at(0, 1.14, 0).paint("canvasRed")
    for x, z, c in ((0.2, 0.3, "sunGold"), (-0.3, 0.1, "springTurf"), (0.1, -0.34, "sunGold")):
        m.box(0.16, 0.06, 0.16).at(x, 1.19, z).paint(c)
    m.box(0.08, 1.2, 0.08).tilt(z=-28).at(0.3, 1.1, 0).paint("woodPale")
    for k in range(4):
        m.box(0.7, 0.14, 0.16).turn(k * 45).at(0, 0.02, 0).paint("bogWood")
    m.box(0.3, 0.26, 0.3).turn(30).at(0, 0.12, 0).paint("lantern").use("flame")
    m.stands(1.7, 1.7)


def outlined(m, boxes, thick=0.07):
    """The edges of boxes and nothing between them, as a pencil has them."""
    for x, y, z, w, h, d in boxes:
        for dx in (-w / 2, w / 2):
            for dz in (-d / 2, d / 2):
                m.box(thick, h, thick).at(x + dx, y, z + dz).paint(PENCIL)
        for dy in (0, h):
            for dz in (-d / 2, d / 2):
                m.box(w, thick, thick).at(x, y + dy, z + dz).paint(PENCIL)
            for dx in (-w / 2, w / 2):
                m.box(thick, thick, d).at(x + dx, y + dy, z).paint(PENCIL)


@here("half-ladder")
def ladder(m, v):
    """A ladder that is drawn up to where somebody was called to dinner. It leans on nothing."""
    for x in (-0.4, 0.4):
        m.box(0.09, 4.6, 0.09).at(x, 0, 0).paint(PENCIL)
    for k in range(11):
        m.box(0.8, 0.07, 0.07).at(0, 0.3 + k * 0.4, 0).paint(PENCIL)
    m.box(0.5, 0.07, 0.07).tilt(z=20).at(-0.14, 4.72, 0).paint(PENCIL)
    m.box(0.12, 0.5, 0.12).tilt(z=-30).at(0.62, 4.5, 0).paint("sunGold")
    m.box(0.1, 0.12, 0.1).tilt(z=-30).at(0.66, 4.42, 0).paint(PENCIL)
    m.stands(1, 0.4)


@here("half-door")
def door(m, v):
    """A door with its frame and its handle, all in pencil. It throws no shadow to speak of."""
    outlined(m, ((0, 0, 0, 1.4, 2.3, 0.2),))
    outlined(m, ((0, 0.12, 0, 1.06, 2.0, 0.05),), 0.05)
    for y in (0.4, 1.3):
        outlined(m, ((0, y, 0.02, 0.6, 0.6, 0.02),), 0.04)
    m.box(0.12, 0.12, 0.12).at(0.38, 1.05, 0.08).paint(PENCIL)
    m.box(0.9, 0.05, 0.05).tilt(z=6).at(0, 2.62, 0).paint(PENCIL)
    m.stands(1.5, 0.4)


@here("half-tree", variants=2)
def tree(m, v):
    """A tree: one in pencil, and one that is painted on boards and held up from behind."""
    if v == 0:
        outlined(m, ((0, 0, 0, 0.34, 1.5, 0.34), (0, 1.5, 0, 2.0, 1.1, 2.0), (0.1, 2.6, 0, 1.3, 0.8, 1.3), (0, 3.4, 0.1, 0.6, 0.5, 0.6)))
    else:
        m.box(0.4, 1.6, 0.1).at(0, 0, 0).paint("trunk")
        for x, y, w, h, c in ((0, 1.4, 2.5, 1.0, "leaves"), (-0.1, 2.3, 2.0, 0.8, "leavesLight"), (0.1, 3.0, 1.3, 0.7, "leaves"), (0, 3.6, 0.7, 0.4, "leavesLight")):
            m.box(w, h, 0.1).at(x, y, 0).paint(c)
            m.box(w - 0.04, h - 0.04, 0.05).at(x, y + 0.02, -0.07).paint("woodPale")
        for x, y in ((-0.7, 1.7), (0.5, 2.1), (0.2, 2.7), (-0.4, 2.9), (0.8, 1.6)):
            m.box(0.2, 0.2, 0.06).at(x, y, 0.05).paint("canvasRed")
        # The prop behind it.
        m.box(0.1, 2.3, 0.1).tilt(x=28).at(0, 0, -1.1).paint("woodPale")
        m.box(0.3, 0.12, 1.2).at(0, 0, -0.6).paint("plank")
    m.stands(0.9, 0.9)


@here("half-trestle")
def trestle(m, v):
    """Two sawhorses, a plank across them, half sawn through, and the saw still in it."""
    for x in (-0.8, 0.8):
        for s in (-1, 1):
            m.box(0.1, 0.8, 0.1).tilt(x=18 * s).at(x, 0, -0.26 * s).paint("woodPale")
        m.box(0.12, 0.12, 0.7).at(x, 0.72, 0).paint("plank")
    m.box(2.4, 0.1, 0.4).at(0, 0.84, 0).paint("birchBark")
    m.box(0.04, 0.34, 0.9).at(0.3, 0.72, 0.16).paint("fishSilver")
    m.box(0.09, 0.2, 0.26).at(0.3, 0.86, 0.7).paint("canvasRed")
    for x, z in ((0.2, 0.4), (0.5, 0.5), (0.35, 0.1)):
        m.box(0.3, 0.04, 0.24).at(x, 0, z).paint("woodPale")
    m.stands(2.4, 0.9)


@here("half-house")
def house(m, v):
    """The front of a house, and very handsome it is. There is no more to it than that."""
    m.box(4.2, 2.6, 0.24).at(0, 0, 0).paint("wallPink")
    m.box(4.1, 2.5, 0.08).at(0, 0, -0.18).paint("woodPale")
    for k in range(5):
        w = 4.8 - k * 0.94
        m.box(w, 0.34, 0.34).at(0, 2.56 + k * 0.32, 0.04).paint(("roofBlue", "canvasBlue")[k % 2])
    m.box(0.8, 1.7, 0.1).at(-0.9, 0, 0.14).paint("sunGold")
    m.ball(0.06).at(-0.62, 0.86, 0.22).paint("brass")
    m.box(1.1, 0.9, 0.1).at(0.9, 0.9, 0.14).paint("window").use("window")
    for x in (0.34, 0.9, 1.46):
        m.box(0.09, 1.0, 0.14).at(x, 0.85, 0.15).paint("paintWhite")
    for y in (0.84, 1.32, 1.78):
        m.box(1.22, 0.09, 0.14).at(0.9, y, 0.15).paint("paintWhite")
    m.box(1.3, 0.24, 0.24).at(0.9, 0.56, 0.24).paint("canvasRed")
    for k in range(4):
        m.box(0.18, 0.2, 0.18).at(0.44 + k * 0.3, 0.8, 0.26).paint(("coralPink", "sunGold")[k % 2])
    # Held up from behind by two props and a sack.
    for x in (-1.5, 1.5):
        m.box(0.14, 2.7, 0.14).tilt(x=34).at(x, 0, -1.6).paint("plank")
        m.box(0.2, 0.12, 1.7).at(x, 0, -0.9).paint("plank")
    m.box(0.8, 0.4, 0.5).at(-1.5, 0.12, -1.4).paint("canvas")
    m.stands(4.4, 1.2, 0, -0.3)


@here("half-paint")
def paint(m, v):
    """Pots of paint, a brush as long as a broom, and a sign: WET, in letters that have run."""
    for i, (x, z, c) in enumerate(((-0.5, 0.2, "canvasRed"), (0.1, 0.5, "springTurf"), (0.5, 0, "paintBlue"), (-0.1, -0.3, "sunGold"))):
        m.cylinder(0.24, 0.42, 8).at(x, 0, z).paint("fishSilver")
        m.cylinder(0.2, 0.05, 8).at(x, 0.4, z).paint(c)
        m.box(0.08, 0.26, 0.05).at(x + 0.1, 0.16, z + 0.23).paint(c)
    m.box(0.08, 1.8, 0.08).tilt(z=16).at(0.74, 0.1, 0.4).paint("woodPale")
    m.box(0.3, 0.34, 0.14).tilt(z=16).at(0.8, 0, 0.4).paint("canvasRed")
    m.box(0.1, 1.2, 0.1).at(-0.1, 0, -0.7).paint("post")
    m.box(1.2, 0.6, 0.08).at(-0.1, 1.0, -0.66).paint("paintWhite")
    for x, w in ((-0.46, 0.07), (-0.34, 0.07), (-0.22, 0.07), (0.0, 0.07), (0.24, 0.24), (0.24, 0.07)):
        m.box(w, 0.3 if w < 0.1 else 0.07, 0.03).at(x, 1.14 if w < 0.1 else 1.4, -0.61).paint("canvasRed")
    for y in (1.14, 1.27, 1.4):
        m.box(0.2, 0.06, 0.03).at(0.06, y, -0.61).paint("canvasRed")
    m.box(0.06, 0.24, 0.03).at(-0.3, 0.94, -0.61).paint("canvasRed")
    m.stands(1.5, 1.4)


# --- What everybody builds ---------------------------------------------------------


def raft(m, y=0.0):
    m.box(4.0, 0.3, 4.0).at(0, y, 0).paint("plankDark")
    for k in range(5):
        m.box(4.2, 0.12, 0.72).at(0, y + 0.3, -1.68 + k * 0.84).paint(("woodPale", "plank")[k % 2])


@afar("works-light", variants=4)
def light(m, v):
    """The Far Light: a raft, then four legs, then boards, and in the end a lamp, a roof and two coats of paint."""
    raft(m)
    top = 4.2
    for sx in (-1, 1):
        for sz in (-1, 1):
            tall = 1.6 if v == 0 else top
            lean = 0.55 * tall / top
            m.loft([
                [(sx * (1.4 + a), 0.42, sz * (1.4 + b)) for a, b in ((-0.12, -0.12), (0.12, -0.12), (0.12, 0.12), (-0.12, 0.12))],
                [(sx * (1.4 - lean + a), 0.42 + tall, sz * (1.4 - lean + b)) for a, b in ((-0.1, -0.1), (0.1, -0.1), (0.1, 0.1), (-0.1, 0.1))],
            ]).paint("woodPale")
    if v == 0:
        m.box(1.6, 0.4, 0.6).at(0, 0.42, 0).paint("birchBark")
        m.box(0.7, 0.3, 0.4).at(0.2, 0.82, 0).paint("canvasRed")
        return m.stands(4.2, 4.2)
    for k in range(3):
        w = 2.5 - k * 0.36
        for s in (-1, 1):
            m.box(w, 0.12, 0.12).at(0, 1.2 + k * 1.3, s * (1.28 - 0.17 * k)).paint("plank")
            m.box(0.12, 0.12, w).at(s * (1.28 - 0.17 * k), 1.2 + k * 1.3, 0).paint("plank")
    if v >= 2:
        count = 7 if v == 3 else 4
        for k in range(count):
            w = 2.7 - k * 0.15
            m.box(w, 0.58, w).at(0, 0.44 + k * 0.6, 0).paint((("paintWhite", "canvasRed")[k % 2]) if v == 3 else ("woodPale", "boxWoodLight")[k % 2])
    if v < 3:
        m.box(1.8, 0.14, 1.8).at(0, 0.42 + top, 0).paint("plank")
        return m.stands(4.2, 4.2)
    m.box(0.8, 1.5, 0.12).at(0, 0.42, 1.36).paint("paintBlue")
    m.box(2.5, 0.16, 2.5).at(0, 4.62, 0).paint("plankDark")
    for sx in (-1, 1):
        for sz in (-1, 1):
            m.box(0.12, 1.3, 0.12).at(sx * 0.7, 4.78, sz * 0.7).paint("bronzeDark")
        m.box(2.5, 0.08, 0.08).at(0, 5.2, sx * 1.2).paint("brass")
        m.box(0.08, 0.08, 2.5).at(sx * 1.2, 5.2, 0).paint("brass")
    m.box(0.9, 1.1, 0.9).at(0, 4.84, 0).paint("lantern").use("lamp")
    m.pyramid(2.2, 0.9, 2.2).at(0, 6.06, 0).paint("roofBlue")
    m.ball(0.14).at(0, 7.0, 0).paint("sunGold")
    m.stands(4.2, 4.2)


@here("works-bench", variants=4)
def bench_built(m, v):
    """The bench on the slip: a pile of it that grows, for eighty metres do not fit on any island."""
    for x in (-1.0, 1.0):
        m.box(0.14, 0.5, 0.5).at(x, 0, 0.6).paint("woodPale")
    m.box(2.5, 0.1, 0.5).at(0, 0.5, 0.6).paint("birchBark")
    if v >= 1:
        for x in (-1.0, 1.0):
            m.box(0.1, 0.7, 0.1).at(x, 0.6, 0.38).paint("woodPale")
        m.box(2.5, 0.22, 0.08).at(0, 0.86, 0.42).paint("birchBark")
    for row in range((0, 0, 3, 7)[v]):
        for k in range(2):
            m.box(2.5, 0.12, 0.5).at(0.05 * (row % 3 - 1), 0.06 + row * 0.3, -0.5 - k * 0.7).paint(("paintBlue" if v == 3 else "birchBark") if row % 2 else "woodPale")
            m.box(0.14, 0.16, 0.44).at(-0.9 + 1.8 * k, 0.18 + row * 0.3, -0.85).paint("plank")
    if v == 3:
        m.box(0.24, 2.3, 1.4).at(0, 0, -0.85).paint("canvasRed")
        m.box(0.8, 0.34, 0.3).at(0, 2.28, -0.85).paint("canvasRed")
    m.stands(2.8, 2.6)


@here("works-half", variants=4)
def other_half(m, v):
    """The other half of the island, in the small: a ring of boards, earth in it, grass on it, and last a tree and a flag."""
    ring = [(2.0 * math.cos(k / 9 * math.pi) , -1.9 * math.sin(k / 9 * math.pi) + 0.7) for k in range(10)]
    m.box(4.2, 0.2, 2.6).at(0, 0, -0.3).paint("plankDark")
    for (ax, az), (bx, bz) in zip(ring, ring[1:]):
        long = math.hypot(bx - ax, bz - az)
        m.box(0.12, 0.8, long + 0.06).turn(math.degrees(math.atan2(bx - ax, bz - az))).at((ax + bx) / 2, 0.2, (az + bz) / 2).paint("woodPale")
    if v >= 1:
        m.land(ring, 0.8, 0.2).paint("peat")
    if v >= 2:
        m.land(ring, 1.0, 0.8).paint("grass")
        for x, z in ((-1.0, 0), (0.6, -0.4), (1.2, 0.3)):
            m.box(0.14, 0.26, 0.14).at(x, 1.0, z).paint("springPale")
    if v >= 3:
        m.box(0.2, 1.0, 0.2).at(-0.6, 1.0, -0.4).paint("trunk")
        m.box(1.2, 0.8, 1.2).at(-0.6, 1.9, -0.4).paint("leaves")
        m.box(0.7, 0.5, 0.7).at(-0.6, 2.6, -0.4).paint("leavesLight")
        m.box(0.07, 1.6, 0.07).at(1.0, 1.0, -0.2).paint("post")
        m.box(0.6, 0.36, 0.04).at(1.32, 2.2, -0.2).paint("canvasRed")
    m.stands(4.2, 2.8)


# --- Where it goes -----------------------------------------------------------------


@afar("works-site", sits="water")
def site(m, v):
    """Room that is kept: four floats with a string round them, and on the first a small sign with a pencil on it."""
    for sx in (-1, 1):
        for sz in (-1, 1):
            m.cylinder(0.34, 0.5, 8, 0.26).at(sx * 2.3, -0.2, sz * 2.3).paint(("canvasRed", "paintWhite")[(sx * sz + 1) // 2])
            m.box(0.08, 0.5, 0.08).at(sx * 2.3, 0.3, sz * 2.3).paint("post")
        m.box(4.6, 0.05, 0.05).at(0, 0.6, sx * 2.3).paint("rope")
        m.box(0.05, 0.05, 4.6).at(sx * 2.3, 0.6, 0).paint("rope")
    m.stands(5, 5)


@afar("works-pegs")
def pegs(m, v):
    """Two and a half metres of what is going to be a bench: a peg, and the string to the next one."""
    m.box(0.12, 0.42, 0.12).at(-1.25, 0, 0).paint("canvasRed")
    m.box(0.13, 0.1, 0.13).at(-1.25, 0.32, 0).paint("paintWhite")
    m.box(2.5, 0.04, 0.04).at(0, 0.3, 0).paint("rope")
    m.stands(2.6, 0.2)


@afar("works-bench-piece", variants=2)
def piece(m, v):
    """One piece of the long bench. The page puts thirty-two of them in a row. Every other one is blue."""
    main, other = (("paintBlue", "paintWhite"), ("woodPale", "birchBark"))[v]
    for x in (-1.05, 1.05):
        m.box(0.14, 0.44, 0.5).at(x, 0, 0).paint("plank")
        m.box(0.1, 0.62, 0.1).tilt(x=-8).at(x, 0.44, -0.22).paint("plank")
    for z in (-0.13, 0.13):
        m.box(2.5, 0.08, 0.23).at(0, 0.44, z).paint(main)
    m.box(2.5, 0.16, 0.07).at(0, 0.68, -0.27).paint(other)
    m.box(2.5, 0.16, 0.07).at(0, 0.9, -0.3).paint(main)
    m.stands(2.5, 0.6)


@afar("works-ribbon")
def ribbon(m, v):
    """A red ribbon between two posts, with a bow at its middle, for whoever has not been here before."""
    for x in (-1.6, 1.6):
        m.box(0.12, 1.2, 0.12).at(x, 0, 0).paint("brass")
        m.ball(0.12).at(x, 1.26, 0).paint("sunGold")
    m.box(3.2, 0.2, 0.05).at(0, 0.86, 0).paint("canvasRed")
    for s in (-1, 1):
        m.box(0.44, 0.34, 0.08).tilt(z=16 * s).at(s * 0.26, 0.86, 0.05).paint("canvasRed")
        m.box(0.14, 0.5, 0.05).tilt(z=10 * s).at(s * 0.12, 0.44, 0.05).paint("canvasRed")
    m.box(0.18, 0.18, 0.12).at(0, 0.88, 0.07).paint("coralPink")
    m.stands(3.4, 0.3)


# --- Who is there ------------------------------------------------------------------


@townsperson("lavinia-almost")
def lavinia(m, v):
    """Lavinia Almost: a long waxed coat with too many pockets, a red and white pole, a string round one wrist."""
    legs(m, "clothGrey", "bootLeather")
    body(m, "clothMustard", 0.5, 0.3, belt="bootLeatherDark")
    m.box(0.54, 0.4, 0.33).at(0, HIP - 0.26, 0).paint("clothMustard")
    for x in (-0.15, 0.15):
        m.box(0.14, 0.14, 0.03).at(x, HIP - 0.1, 0.17).paint("mapleGold")
        m.box(0.03, 0.12, 0.03).at(x + 0.03, HIP + 0.02, 0.19).paint("paintWhite")
    arm(m, -1, "clothMustard", "skinDark", 0.5, forward=20, bend=60)
    hand = arm(m, 1, "clothMustard", "skinDark", 0.5, forward=34, bend=80)
    with hand:
        with m.group() as pole:
            for k in range(6):
                m.box(0.07, 0.34, 0.07).at(0, -0.9 + k * 0.34, 0).paint(("canvasRed", "paintWhite")[k % 2])
        pole.tilt(x=80).at(0, -0.26, 0)


@head_of("lavinia-almost")
def lavinia_head(m, v):
    """White hair cut dead level, small round glasses, and a pencil behind each ear."""
    skull(m, "skinDark")
    eyes(m)
    hair_cap(m, "paintWhite", 0.16, 0.34)
    for s in (-1, 1):
        m.box(0.15, 0.13, 0.03).at(s * 0.11, 0.21, FRONT + 0.02).paint("brass")
        m.box(0.09, 0.08, 0.03).at(s * 0.11, 0.235, FRONT + 0.03).paint("lampSky")
        m.box(0.05, 0.05, 0.36).tilt(x=-10).at(s * 0.24, 0.32, 0.06).paint("sunGold")
    m.box(0.12, 0.03, 0.03).at(0, 0.1, FRONT).paint("inkRed")


@townsperson("otis-dumpling")
def otis(m, v):
    """Otis Dumpling: as wide as his pot, a striped apron, a ladle, and a spoon in the other pocket for tasting."""
    legs(m, "clothNavy", "plankDark")
    body(m, "paintWhite", 0.64, 0.44)
    m.box(0.52, 0.66, 0.06).at(0, HIP - 0.2, 0.23).paint("canvasRed")
    for x in (-0.18, 0, 0.18):
        m.box(0.06, 0.64, 0.03).at(x, HIP - 0.19, 0.265).paint("paintWhite")
    arm(m, -1, "paintWhite", "skinTan", 0.64, forward=16, bend=40)
    hand = arm(m, 1, "paintWhite", "skinTan", 0.64, forward=40, bend=90)
    with hand:
        with m.group() as ladle:
            m.box(0.05, 0.9, 0.05).at(0, -0.2, 0).paint("fishSilver")
            m.box(0.22, 0.16, 0.22).at(0, 0.64, 0.06).paint("fishSilver")
        ladle.tilt(x=60).at(0, -0.26, 0)


@head_of("otis-dumpling")
def otis_head(m, v):
    """A cook's hat that has slipped, a black moustache, and cheeks from standing over steam."""
    skull(m, "skinTan")
    eyes(m)
    hair_cap(m, "hairDark", 0.08, 0.26)
    m.box(0.34, 0.08, 0.06).at(0, 0.13, FRONT + 0.02).paint("hairDark")
    for s in (-1, 1):
        m.box(0.09, 0.07, 0.03).at(s * 0.16, 0.16, FRONT).paint("blush")
    m.box(0.46, 0.14, 0.44).tilt(z=6).at(0.02, 0.42, 0).paint("paintWhite")
    m.box(0.54, 0.24, 0.5).tilt(z=10).at(0.05, 0.54, 0).paint("pillowWhite")
