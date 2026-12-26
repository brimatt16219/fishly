"""
The Dangles (tasks 5.68.1 and 5.68.2): a float on the sea with a bobber as big as a
house on it, the inside of that, and the five isles that hang from the clouds.

The outlines are in packages/content/src/insides/danglesInsides.json, which
dangles_shape.mjs writes, and in places/theDangles.json. What stands where is in
insides/danglesInsides.ts. The isles are painted like floats, with shining colours and
clean edges, for the clouds want them to be noticed. The coloured rims that tell how
high an isle hangs, the lines, the water and the clouds are the page's
(apps/client/src/dangles).
"""

import json
import math
import os

from insides import DATA, Room, boards, slab
from kit import grow, model
from near_kit import outline, ring, sea_floor, shapes
from place_kitehook_bluff import rod_of

SEA, ABOVE = "islet-the-dangles", "inside-dangles"
_FLOAT = shapes("theDangles")
with open(os.path.join(DATA, "danglesInsides.json"), encoding="utf-8") as _file:
    _SHAPE = json.load(_file)
_ISLES = _SHAPE["rooms"]["dangles-isles"]


def sea(name, variants=1, sits="ground"):
    return model(name, SEA, variants=variants, sits=sits)


def thing(name, variants=1, sits="ground"):
    return model(name, ABOVE, variants=variants, sits=sits)


# --- On the sea --------------------------------------------------------------------


@sea("isle-the-dangles", sits="water")
def isle_the_dangles(m, v):
    """A round raft like a lifebelt, red and white by turns, with a hole that the bobber sits in."""
    deck, top = outline(_FLOAT["deck"]), _FLOAT["level"]
    b = _FLOAT["bobber"]
    hole = [(b["x"] + x, b["z"] + z) for x, z in ring(b["radius"] + 0.15, 20)]
    slab(m, deck, top - 0.02, 0.5, (hole,)).paint("plank")
    count = 20
    for i in range(count):
        a0, a1 = i / count * math.tau, (i + 1) / count * math.tau
        r0, r1 = 8.1, 9.3
        quad = [(math.sin(a0) * r0, math.cos(a0) * r0), (math.sin(a0) * r1, math.cos(a0) * r1), (math.sin(a1) * r1, math.cos(a1) * r1), (math.sin(a1) * r0, math.cos(a1) * r0)]
        m.land(quad, top, top - 0.1).paint("parasolRed" if i % 4 < 2 else "paintWhite")
    # Boards between that and the hole.
    for i in range(-15, 16):
        x = i * 0.52
        far = math.sqrt(max(0, 7.9**2 - x * x))
        near = math.sqrt(max(0, (b["radius"] + 0.5) ** 2 - (x - b["x"]) ** 2))
        spans = [(-far, b["z"] - near), (b["z"] + near, far)] if near > 0.3 else [(-far, far)]
        for z0, z1 in spans:
            if z1 - z0 > 0.5:
                m.box(0.46, 0.07, z1 - z0).at(x, top - 0.06, (z0 + z1) / 2).paint(("woodPale", "crate", "plank")[(i * 5) % 3])
    m.lathe([(b["radius"] + 0.12, top), (b["radius"] + 0.12, top + 0.12), (b["radius"] + 0.42, top + 0.12), (b["radius"] + 0.42, top)], 20).at(b["x"], 0, b["z"]).paint("rope")
    # What it floats on.
    for i in range(12):
        a = i / 12 * math.tau
        m.ball(1.0, 1).at(math.sin(a) * 9.4, -1.0, math.cos(a) * 9.4).paint("parasolDark" if i % 2 else "ivoryWarm")


def bobber(m, base=0.0):
    """Two shells and a stem. Its water line is 1.4 m up from its lowest point that shows."""
    m.lathe([(2.6, base - 1.5), (3.6, base - 0.4), (4.0, base + 1.0), (4.0, base + 1.7)], 14).paint("paintWhite")
    m.lathe([(4.06, base + 1.7), (4.06, base + 2.0)], 14).paint("clothNavy")
    m.lathe([(4.0, base + 2.0), (3.8, base + 3.4), (3.0, base + 4.8), (1.7, base + 5.8), (0.5, base + 6.2)], 14).paint("parasolRed")
    m.lathe([(0.55, base + 6.0), (0.45, base + 6.6), (0.3, base + 7.0)], 8).paint("paintWhite")
    m.cylinder(0.14, 1.8, 6, 0.1).at(0, base + 6.9, 0).paint("parasolRed")
    m.ball(0.24, 1).at(0, base + 8.6, 0).paint("lantern").use("lamp")
    m.light(0, base + 8.8, 0)
    # The door, and a window on either side of it.
    m.box(1.5, 2.3, 0.5).at(0, base, 3.72).paint("clothNavy")
    m.box(1.14, 2.0, 0.5).at(0, base + 0.02, 3.8).paint("crate")
    m.box(0.16, 0.16, 0.1).at(0.36, base + 1.0, 4.07).paint("brass")
    for s in (-1, 1):
        for turn in (52,):
            with m.group() as g:
                m.cylinder(0.56, 0.3, 8).tilt(x=90).at(0, 0, 0).paint("brass")
                m.cylinder(0.4, 0.34, 8).tilt(x=90).at(0, 0, 0).paint("windowLit").use("window")
            a = math.radians(s * turn)
            g.turn(s * turn).at(math.sin(a) * 3.62, base + 3.0, math.cos(a) * 3.62)


@sea("dangles-bobber", sits="water")
def dangles_bobber(m, v):
    bobber(m)


@sea("dangles-mast", sits="water")
def dangles_mast(m, v):
    """A line as thick as a mast that comes down from nowhere, with a splash of a knot where it goes in."""
    lean = lambda y: (y * 0.24, y, y * 0.1)
    for i in range(12):
        rod_of(m, lean(-2 + i * 8), lean(6 + i * 8), 0.15, ("paintWhite", "moonWhite")[i % 2], sides=5)
    m.lathe([(0.0, 0.7), (0.38, 1.0), (0.38, 1.5), (0.0, 1.8)], 6).at(0.3, 0, 0.12).paint("parasolRed")
    m.stands(0.8)


@sea("dangles-lamp", 2)
def dangles_lamp(m, v):
    """A lamp that is a small float on a stick; the second kind is hung with drops."""
    m.cylinder(0.24, 0.16, 8, 0.18).paint("clothNavy")
    m.cylinder(0.07, 1.9, 6).at(0, 0.1, 0).paint("paintWhite" if v == 0 else "moonWhite")
    m.lathe([(0.0, 1.9), (0.24, 2.04), (0.3, 2.2)], 8).paint("paintWhite")
    m.lathe([(0.27, 2.2), (0.27, 2.46)], 8).paint("lantern").use("lamp")
    m.lathe([(0.32, 2.46), (0.2, 2.7), (0.0, 2.84)], 8).paint("parasolRed" if v == 0 else "stormMoss")
    m.light(0, 2.34, 0)
    m.stands(0.4)


@sea("dangles-notice")
def dangles_notice(m, v):
    """A board with a picture of what to do: a hand, a rope, an arrow upwards."""
    for x in (-0.62, 0.62):
        m.box(0.12, 1.75, 0.12).at(x, 0, 0).paint("clothNavy")
    m.box(1.56, 1.06, 0.1).at(0, 0.7, 0.04).paint("paintWhite")
    m.box(1.7, 0.12, 0.2).at(0, 1.74, 0.04).paint("parasolRed")
    m.cylinder(0.16, 0.05, 8).tilt(x=90).at(-0.4, 1.0, 0.1).paint("parasolRed")
    m.box(0.05, 0.42, 0.04).at(-0.4, 1.14, 0.1).paint("clothNavy")
    m.box(0.1, 0.5, 0.04).at(0.3, 0.86, 0.1).paint("paintBlue")
    m.prism(0.42, 0.26, 0.04).at(0.3, 1.34, 0.1).paint("paintBlue")
    m.stands(1.5, 0.3)


# --- In the bobber -----------------------------------------------------------------


def _hull(m, long, high, edge):
    """White below, red above, with the line of the water between, and ribs."""
    wide = long + 0.3
    m.box(wide, high, 0.36).at(0, 0, -0.18).paint("parasolDark")
    m.box(long, high * 0.5, 0.06).at(0, 0, 0.03).paint("ivoryWarm")
    m.box(long, 0.16, 0.12).at(0, high * 0.5, 0.06).paint("clothNavy")
    m.box(wide, 0.12, 0.46).at(0, high, -0.18).paint("paintWhite")
    for s in (-1, 1):
        m.box(0.14, high, 0.14).at(s * (long / 2 - 0.05), 0, 0.07).paint("plankDark")
    if edge.way in (1, 3, 5, 7):
        m.cylinder(0.46, 0.1, 10).tilt(x=90).at(0, high * 0.7, 0.0).paint("brass")
        m.cylinder(0.33, 0.14, 10).tilt(x=90).at(0, high * 0.7, 0.0).paint("window").use("window")


cabin = Room("danglesInsides.json", "dangles-bobber", ABOVE)
cabin.floor(boards(("plank", "crate", "plank"), wide=0.5), stub="parasolDark", under="belowRock")
cabin.walls(_hull)


@thing("dangles-bell", sits="free")
def dangles_bell(m, v):
    """The rope one pulls, out of the roof, with a tassel; and the round plate it hangs over."""
    m.cylinder(0.62, 0.05, 10).paint("clothNavy")
    m.cylinder(0.5, 0.07, 10).paint("brass")
    rod_of(m, (0, 0.95, 0), (0, 3.5, 0), 0.05, "rope")
    m.box(0.16, 0.34, 0.16).at(0, 0.86, 0).paint("parasolRed")
    m.box(0.22, 0.12, 0.22).at(0, 0.74, 0).paint("canvasRed")
    m.lathe([(0.34, 2.9), (0.3, 3.1), (0.18, 3.35), (0.0, 3.4)], 8).at(0.0, 0, 0).paint("bellGold")
    m.stands(0.4)


@thing("dangles-bunk")
def dangles_bunk(m, v):
    """Two beds over one another, for whoever waits for a bite, with one blanket between them."""
    for x in (-0.95, 0.95):
        for z in (-0.4, 0.4):
            m.box(0.12, 1.9, 0.12).at(x, 0, z).paint("plankDark")
    for y, cloth in ((0.42, "blanketBlue"), (1.3, "canvasRed")):
        m.box(1.96, 0.12, 0.84).at(0, y, 0).paint("plank")
        m.box(1.8, 0.14, 0.72).at(0, y + 0.12, 0).paint("canvas")
        m.box(1.1, 0.07, 0.76).at(-0.3, y + 0.24, 0).paint(cloth)
        m.box(0.36, 0.12, 0.5).at(0.7, y + 0.24, 0).paint("pillowWhite")


@thing("dangles-stove")
def dangles_stove(m, v):
    """A small stove with a kettle that has been about to boil for some years."""
    for x in (-0.34, 0.34):
        m.box(0.12, 0.14, 0.5).at(x, 0, 0).paint("iron")
    m.box(0.9, 0.7, 0.66).at(0, 0.12, 0).paint("clothNavy")
    m.box(1.0, 0.08, 0.76).at(0, 0.82, 0).paint("iron")
    m.box(0.42, 0.26, 0.06).at(0, 0.3, 0.33).paint("windowLit").use("flame")
    m.cylinder(0.08, 2.0, 6).at(0.3, 0.86, -0.2).paint("iron")
    m.lathe([(0.2, 0.9), (0.24, 1.0), (0.18, 1.16), (0.05, 1.22)], 8).at(-0.16, 0, 0.04).paint("wetCopper")
    m.box(0.16, 0.05, 0.06).tilt(z=30).at(-0.4, 1.06, 0.04).paint("wetCopper")
    m.light(0, 0.5, 0.36)


@thing("dangles-chalk")
def dangles_chalk(m, v):
    """A slate with strokes for every bite so far."""
    m.box(1.3, 1.1, 0.08).at(0, 1.0, 0).paint("plankDark")
    m.box(1.14, 0.94, 0.1).at(0, 1.08, 0).paint("inkIndigo")
    for row in range(3):
        for i in range(4):
            m.box(0.03, 0.2, 0.03).at(-0.42 + row % 2 * 0.1 + i * 0.09, 1.7 - row * 0.28, 0.06).paint("paintWhite")
        m.box(0.36, 0.03, 0.03).tilt(z=24).at(-0.28 + row % 2 * 0.1, 1.76 - row * 0.28, 0.065).paint("paintWhite")
    for x in (-0.5, 0.5):
        m.box(0.08, 1.0, 0.08).at(x, 0, -0.02).paint("plankDark")
    m.stands(1.2, 0.3)


# --- The ground of the isles ---------------------------------------------------------

#: The top, its patches, the bank below it, the rock under that, and the rim of the pond.
_LOOKS = {
    "first": ("lampSky", ("choirPale", "paintWhite"), "parasolRed", ("choirMid", "choirShade", "deepStone"), "paintWhite"),
    "drippings": ("porcelain", ("mossBlue", "meadowDark"), "mossBlue", ("choirWet", "choirWetDark", "mossBlueDark"), "stormMossLight"),
    "askew": ("wallPink", ("blossom", "oddRose"), "blackSandLight", ("coralDark", "foundryBrickDark", "blackSand"), "foundryBrick"),
    "sunny": ("sunGold", ("emberWhite", "coralYellow"), "paintBlue", ("deepStone", "deepStoneDark", "choirDeep"), "emberWhite"),
    "loose": ("stormSlateLight", ("stormSlateTop", "slateViolet"), "stormSlateDark", ("stormSlate", "stormSlateDark", "stormSlateDeep"), "stormSlateTop"),
}


def _inside(corners, x, z):
    within = False
    j = len(corners) - 1
    for i in range(len(corners)):
        (xi, zi), (xj, zj) = corners[i], corners[j]
        if (zi > z) != (zj > z) and x < (xj - xi) * (z - zi) / (zj - zi) + xi:
            within = not within
        j = i
    return within


def _paved(m, edge, pond, top, colour, spots):
    """The way over First Bite: planks laid round the pond by somebody with paint left over."""
    for x, z, turn in spots:
        if _inside(grow(edge, -0.7), x, z) and not (pond and _inside(grow(pond, 0.8), x, z)):
            m.box(1.5, 0.05, 0.62).turn(turn).at(x, top - 0.02, z).paint(colour)


def isle(name):
    top_colour, patches, bank, rock, rim = _LOOKS[name]
    edge = outline(_ISLES["isles"][name]["outline"])
    top = _ISLES["isles"][name]["y"]
    pool = _ISLES["pools"].get(name)
    pond = outline(pool["outline"]) if pool and name != "loose" else None
    middle = _SHAPE["isles"][name]
    cx, cz, radius = middle["x"], middle["z"], middle["radius"]

    @model("inside-dangles-isles-" + name, ABOVE, sits="water")
    def ground(m, v):
        shrunk = lambda by, push=0.0: [
            (cx + (x - cx) * by + m.between(-push, push), cz + (z - cz) * by + m.between(-push, push)) for x, z in edge
        ]
        slab(m, edge, top, 0.32, (pond,) if pond else ()).paint(top_colour)
        # A painted band below the edge, then rock in three steps down to a stub that the line goes through.
        m.land(shrunk(0.985), top - 0.3, top - 0.95).paint(bank)
        low = top - 0.9
        for colour, by, tall in zip(rock, (0.94, 0.76, 0.5), (1.7, 2.0, 2.2)):
            outer, inner = shrunk(by, 0.16), shrunk(by * 0.8, 0.25)
            m.loft([[(x, low - tall, z) for x, z in inner], [(x, low, z) for x, z in outer]]).paint(colour)
            low -= tall - 0.1
        m.cone(radius * 0.26, 2.4, 7).scale(1, -1, 1).at(cx, low + 0.1, cz).paint(rock[2])
        if pond:
            wide, y = grow(pond, 0.42), top
            for i in range(len(pond)):
                j = (i + 1) % len(pond)
                m.loft([
                    [(pond[k][0], y - 1.2, pond[k][1]), (pond[k][0], y + 0.1, pond[k][1]), (wide[k][0], y + 0.1, wide[k][1]), (wide[k][0], y - 1.2, wide[k][1])]
                    for k in (i, j)
                ]).paint(rim)
            m.land(grow(pond, 0.1), y - 1.15, y - 1.25).paint(rock[0])
        # Patches, laid flat, away from the edge and the pond.
        placed = []
        for _ in range(400):
            a, r = m.between(0, math.tau), radius * math.sqrt(m.between(0, 1))
            x, z, size = cx + math.cos(a) * r, cz + math.sin(a) * r, m.between(0.7, 1.7)
            patch = [(x + px * size, z + pz * size * 0.7) for px, pz in m.uneven(ring(1, 9), 9, 0.14)]
            free = all(_inside(edge, *p) and not (pond and _inside(grow(pond, 0.45), *p)) for p in patch)
            if not free or any(math.hypot(x - ox, z - oz) < size + other + 0.5 for ox, oz, other in placed):
                continue
            placed.append((x, z, size))
            m.land(patch, top + 0.02, top - 0.06, 0.04).paint(patches[len(placed) % 2])
            if len(placed) >= (20 if name == "first" else 11):
                break
        if name == "first":
            spots = [(cx + math.cos(k / 34 * math.tau) * 9.6, cz + math.sin(k / 34 * math.tau) * 9.6, 90 - k / 34 * 360) for k in range(34)]
            _paved(m, edge, pond, top + 0.05, "paintWhite", spots[::2])
            _paved(m, edge, pond, top + 0.05, "parasolRed", spots[1::2])

    return ground


for _name in _ISLES["isles"]:
    isle(_name)


# --- What joins them -----------------------------------------------------------------


def _reach(bridge):
    (a1, a2), (b1, b2) = bridge["ends"]
    a = ((a1[0] + a2[0]) / 2, (a1[1] + a2[1]) / 2)
    b = ((b1[0] + b2[0]) / 2, (b1[1] + b2[1]) / 2)
    return math.hypot(b[0] - a[0], b[1] - a[1])


_LONG = max(_reach(b) for b in _SHAPE["bridges"] if not b.get("stair"))
_STAIR = next(b for b in _SHAPE["bridges"] if b.get("stair"))


@thing("dangles-bridge", sits="water")
def dangles_bridge(m, v):
    """Boards on two lines, red and white, from one isle to another that hangs as high."""
    long, wide = _LONG + 0.5, _SHAPE["bridge"]
    count = 13
    for i in range(count):
        m.box(wide - 0.16, 0.1, long / count - 0.08).at(0, -0.08, -long / 2 + (i + 0.5) * long / count).paint(("paintWhite", "parasolRed")[i % 2])
    for s in (-1, 1):
        x = s * (wide / 2 - 0.06)
        rod_of(m, (x, -0.12, -long / 2), (x, -0.12, long / 2), 0.07, "clothNavy")
        for z in (-long / 2 + 0.15, 0, long / 2 - 0.15):
            m.box(0.1, 0.92, 0.1).at(x, -0.05, z).paint("clothNavy")
        for a, b in ((-long / 2 + 0.15, 0), (0, long / 2 - 0.15)):
            rod_of(m, (x, 0.84, a), (x, 0.84, b), 0.04, "rope")
    m.stands(wide, long)


@thing("dangles-bridge-half", sits="water")
def dangles_bridge_half(m, v):
    """Half of it, hung down from the edge: its top is the end of the isle, and it hangs along -y."""
    long, wide = _LONG / 2, _SHAPE["bridge"]
    count = 6
    for i in range(count):
        m.box(wide - 0.16, long / count - 0.08, 0.1).at(0, -0.2 - (i + 1) * long / count, 0.1).paint(("paintWhite", "parasolRed")[i % 2])
    for s in (-1, 1):
        x = s * (wide / 2 - 0.06)
        rod_of(m, (x, 0, 0.02), (x, -long - 0.2, 0.02), 0.07, "clothNavy")
        m.box(0.12, 0.95, 0.12).at(x, -0.05, -0.12).paint("clothNavy")
    m.stands()


@thing("dangles-barrier", sits="free")
def dangles_barrier(m, v):
    """What stands across a gate while its bridge is folded: one rope and a round red sign."""
    wide = _SHAPE["bridge"]
    rod_of(m, (-wide / 2 + 0.06, 0.8, 0), (0, 0.62, 0), 0.045, "rope")
    rod_of(m, (0, 0.62, 0), (wide / 2 - 0.06, 0.8, 0), 0.045, "rope")
    m.cylinder(0.32, 0.08, 10).tilt(x=90).at(0, 0.58, -0.04).paint("parasolRed")
    m.box(0.4, 0.1, 0.12).at(0, 0.53, 0).paint("paintWhite")
    m.stands()


@thing("dangles-stair", sits="water")
def dangles_stair(m, v):
    """From First Bite down to the Loose End: its foot is at the origin's height, and it comes down along +z."""
    long, rise = _reach(_STAIR) + 0.3, _SHAPE["height"]
    wide, count = _SHAPE["bridge"], 16
    for i in range(count):
        z = -long / 2 + (i + 0.5) * long / count
        y = rise * (1 - (i + 0.5) / count)
        m.box(wide - 0.14, 0.14, long / count + 0.02).at(0, y - 0.07, z).paint(("lampSky", "paintWhite")[i % 2])
        m.box(wide - 0.3, 0.22, 0.05).at(0, y - 0.25, z + long / count / 2 - 0.03).paint("choirShade")
    for s in (-1, 1):
        x = s * (wide / 2 - 0.05)
        rod_of(m, (x, rise - 0.2, -long / 2), (x, -0.2, long / 2), 0.11, "clothNavy")
        for k in range(4):
            t = k / 3
            z, y = -long / 2 + 0.15 + t * (long - 0.3), rise * (1 - t)
            m.box(0.1, 1.0, 0.1).at(x, y - 0.1, z).paint("clothNavy")
            if k:
                rod_of(m, (x, y + 0.86, z), (x, y + rise / 3 + 0.86, z - (long - 0.3) / 3), 0.04, "rope")
    m.stands(wide, long)


@thing("dangles-stage", sits="water")
def dangles_stage(m, v):
    """The landing stage of a harbour without water: a pier with fenders, six metres wide."""
    spot = _SHAPE["landings"]["first"]
    long, wide = spot["long"] + 0.6, spot["wide"]
    count = 14
    for i in range(count):
        m.box(wide - 0.05, 0.12, long / count - 0.06).at(0, -0.1, -long / 2 + (i + 0.5) * long / count).paint(("woodPale", "crate", "plank")[(i * 5) % 3])
    for s in (-1, 1):
        x = s * (wide / 2 - 0.12)
        m.box(0.24, 0.5, long).at(x, -0.55, 0).paint("clothNavy")
        for z in (-long / 2 + 1.0, long / 2 - 0.3):
            m.box(0.22, 1.0, 0.22).at(x, -0.1, z).paint("paintWhite")
            m.box(0.3, 0.12, 0.3).at(x, 0.9, z).paint("parasolRed")
        rod_of(m, (x, 0.7, -long / 2 + 1.0), (x, 0.7, long / 2 - 0.3), 0.045, "rope")
    for x in (-2.2, 2.2):
        m.lathe([(0.0, -0.9), (0.3, -0.7), (0.3, -0.2), (0.0, 0.0)], 8).at(x, 0, long / 2 + 0.2).paint("canvasRed")
    m.stands(wide, long)


@thing("dangles-jetty", sits="water")
def dangles_jetty(m, v):
    """The jetty of the Loose End, straight out into the cloud."""
    spot = _SHAPE["landings"]["loose"]
    long, wide = spot["long"] + 0.6, spot["wide"]
    count = 12
    for i in range(count):
        m.box(wide - 0.05, 0.1, long / count - 0.08).at((0, 0.06)[i % 3 == 1], -0.08, -long / 2 + (i + 0.5) * long / count).paint(("fenDeck", "stormPlankPale", "ivoryCool")[(i * 7) % 3])
    for s in (-1, 1):
        for z in (-long / 2 + 0.6, 0.4, long / 2 - 0.2):
            m.box(0.18, 2.6, 0.18).at(s * (wide / 2 - 0.02), -2.2, z).paint("stormSlateDark")
    m.stands(wide, long)


# --- What stands on them -------------------------------------------------------------


@thing("dangles-hook")
def dangles_hook(m, v):
    """The hook that First Bite hangs on, as tall as a church: its shank goes up into the line, its point comes out again beside it."""
    m.lathe([(2.5, 0), (2.3, 0.5), (1.5, 0.7)], 10).paint("paintWhite")
    path = [(0, 0.3, 0), (0, 4, 0), (0, 8, 0), (0, 11.4, 0)]
    for a, b in zip(path, path[1:]):
        rod_of(m, a, b, 0.62, "fishSilver", sides=6)
    m.lathe([(0.0, 11.0), (0.95, 11.3), (1.05, 12.2), (0.5, 13.1), (0.0, 13.2)], 8).paint("parasolRed")
    # The bend goes through the isle, and the point with its barb stands up a few steps away.
    rod_of(m, (3.6, -0.2, 0), (3.6, 2.6, 0), 0.5, "fishSilver", sides=6)
    rod_of(m, (3.6, 2.6, 0), (3.3, 5.6, 0), 0.5, "rockLight", thin=0.04, sides=6)
    rod_of(m, (3.7, 2.7, 0), (4.6, 1.5, 0), 0.32, "rockLight", thin=0.05, sides=4)
    m.lathe([(1.0, 0), (0.7, 0.3)], 8).at(3.6, 0, 0).paint("paintWhite")
    # Things that people have hung on it.
    for y, colour in ((2.2, "lampYellow"), (2.5, "paintBlue"), (2.8, "parasolRed")):
        m.box(0.7, 0.5, 0.05).turn(20 * y).at(0, y, 0.72).paint(colour)
    m.stands(4.4, 2.6, x=1.0)


@thing("dangles-house", 3)
def dangles_house(m, v):
    """The houses of First Bite: tall, narrow, and none of them quite upright, for there was never a level to hold to them."""
    wall, roof, wide, tall, lean = (("paintWhite", "parasolRed", 2.8, 3.6, 4), ("wallYellow", "paintBlue", 2.4, 4.4, -5), ("wallBlue", "clothNavy", 3.2, 3.0, 3))[v]
    deep = 2.5
    m.box(wide + 0.3, 0.3, deep + 0.3).paint("choirShade")
    with m.group() as house:
        m.box(wide, tall, deep).at(0, 0.2, 0).paint(wall)
        m.prism(wide + 0.6, 1.5, deep + 0.5).at(0, tall + 0.2, 0).paint(roof)
        m.box(0.5, 1.1, 0.5).at(wide * 0.28, tall + 0.5, -0.4).paint("clothNavy")
        for x in (-wide / 2 + 0.05, wide / 2 - 0.05):
            m.box(0.16, tall, 0.12).at(x, 0.2, deep / 2).paint(roof)
        m.box(0.96, 1.9, 0.12).at(-wide * 0.18, 0.2, deep / 2 + 0.02).paint("clothNavy")
        m.box(0.78, 1.72, 0.14).at(-wide * 0.18, 0.2, deep / 2 + 0.03).paint(("paintBlue", "parasolRed", "lampYellow")[v])
        for x, y in ((wide * 0.26, 1.2), (-wide * 0.18, 2.6), (wide * 0.26, 2.6)):
            if y + 0.8 > tall:
                continue
            m.cylinder(0.4, 0.1, 8).tilt(x=90).at(x, y + 0.1, deep / 2).paint("paintWhite" if v else "clothNavy")
            m.cylinder(0.28, 0.14, 8).tilt(x=90).at(x, y + 0.1, deep / 2).paint("windowLit").use("window")
    house.tilt(z=lean)
    m.stands(wide, deep)


@thing("dangles-glass")
def dangles_glass(m, v):
    """The glass that everybody looks at all day: a barometer as tall as a door, its needle on "Tug"."""
    m.box(0.7, 0.2, 0.5).paint("clothNavy")
    m.box(0.36, 1.2, 0.24).at(0, 0.15, 0).paint("plankDark")
    m.cylinder(0.62, 0.24, 12).tilt(x=90).at(0, 1.75, -0.12).paint("brass")
    m.cylinder(0.5, 0.28, 12).tilt(x=90).at(0, 1.75, -0.12).paint("paintWhite")
    m.box(0.06, 0.4, 0.04).tilt(z=-40).at(0.02, 1.72, 0.18).paint("parasolRed")
    for a in range(-60, 61, 30):
        m.box(0.05, 0.1, 0.03).tilt(z=a).at(-0.4 * math.sin(math.radians(a)), 1.7 + 0.4 * math.cos(math.radians(a)), 0.18).paint("clothNavy")
    m.stands(0.7, 0.4)


@thing("dangles-sign")
def dangles_sign(m, v):
    """A signpost with arms for every isle, of which two point up."""
    m.box(0.14, 2.3, 0.14).paint("paintWhite")
    for y, turn, tilt, colour in ((1.9, 20, 24, "sunGold"), (1.55, -60, 14, "blossom"), (1.2, 110, -8, "mossBlue"), (0.86, 200, -20, "stormSlateTop")):
        with m.group() as arm:
            m.box(0.9, 0.22, 0.06).at(0.5, 0, 0).paint(colour)
            m.prism(0.22, 0.2, 0.06).tilt(z=-90).at(0.94, 0.11, 0).paint(colour)
        arm.tilt(z=-tilt).turn(turn).at(0, y, 0)
    m.box(0.24, 0.1, 0.24).at(0, 2.3, 0).paint("parasolRed")
    m.stands(0.3)


@thing("dangles-net", 2)
def dangles_net(m, v):
    """Nets stood up to comb the water out of the cloud, with drops along their lower edge."""
    long = (3.4, 2.6)[v]
    for x in (-long / 2, long / 2):
        m.box(0.12, 2.3, 0.12).at(x, 0, 0).paint("fenRoot")
    for y in (0.6, 1.0, 1.4, 1.8, 2.15):
        m.box(long, 0.05, 0.04).at(0, y, 0).paint("net")
    for i in range(int(long / 0.34)):
        x = -long / 2 + 0.2 + i * 0.34
        m.box(0.04, 1.6, 0.04).at(x, 0.6, 0).paint("net")
        if i % 2:
            m.box(0.09, 0.14, 0.09).at(x, 0.42, 0).paint("poolFilm")
    m.box(long, 0.12, 0.4).at(0, 0.02, 0).paint("plankDark")
    m.box(long - 0.14, 0.06, 0.28).at(0, 0.1, 0).paint("poolTurquoise")
    m.stands(long, 0.4)


@thing("dangles-tuft", 3)
def dangles_tuft(m, v):
    """What grows there: moss that drips, a fern, and on the Sunny Side dry gold grass."""
    if v == 0:
        for x, z, r in ((0, 0, 0.42), (0.44, 0.16, 0.28), (-0.36, 0.2, 0.3)):
            m.ball(r, 1).cut_below(r * 0.8).scale(1.1, 0.8, 1).at(x, -r * 0.7, z).paint("fenMossSun" if x == 0 else "mossBlue")
    else:
        for i in range(7):
            a = i / 7 * 360
            with m.group() as blade:
                m.pyramid(0.16, 0.8 if v == 1 else 0.95, 0.08).tilt(x=(46 if v == 1 else 24)).paint((("fenMoss", "mossBlue"), ("wheat", "clothMustard"))[v - 1][i % 2])
            blade.turn(a)
    m.stands()


@thing("dangles-pier")
def dangles_pier(m, v):
    """Bait for a visitor: three steps of a lovely pier that goes nowhere at all."""
    for i in range(7):
        m.box(1.5, 0.1, 0.36).at(0, 0.36, -1.3 + i * 0.42).paint(("woodPale", "crate")[i % 2])
    for x in (-0.68, 0.68):
        for z in (-1.3, 1.2):
            m.box(0.14, 0.9, 0.14).at(x, 0, z).paint("paintWhite")
    m.box(0.5, 0.36, 0.05).at(0.68, 0.8, 1.2).paint("lampYellow")
    m.stands(1.6, 2.9)


@thing("dangles-askew-house", 2)
def dangles_askew_house(m, v):
    """A house on its side, lived in: its door is a hatch, its roof a wall, and a chair is nailed where one now sits."""
    long, high, deep = ((3.6, 2.4, 2.6), (4.2, 2.1, 2.4))[v]
    # Its roof points to +x.
    m.box(long, high, deep).paint(("porcelain", "blossomLight")[v])
    m.loft([
        [(long / 2, -0.0, -deep / 2 - 0.2), (long / 2, high + 0.3, -deep / 2 - 0.2), (long / 2, high + 0.3, deep / 2 + 0.2), (long / 2, 0.0, deep / 2 + 0.2)],
        [(long / 2 + 1.4, high / 2, -deep / 2 - 0.2), (long / 2 + 1.4, high / 2 + 0.05, -deep / 2 - 0.2), (long / 2 + 1.4, high / 2 + 0.05, deep / 2 + 0.2), (long / 2 + 1.4, high / 2, deep / 2 + 0.2)],
    ]).paint("coralDark")
    m.box(0.2, high + 0.1, deep + 0.1).at(-long / 2, 0, 0).paint("foundryBrickDark")
    # The door lies along the ground; windows turned with it.
    m.box(1.9, 0.86, 0.1).at(-long / 2 + 1.05, 0.5, deep / 2).paint("blackSandDark")
    m.box(0.12, 0.12, 0.12).at(-long / 2 + 0.9, 1.1, deep / 2 + 0.05).paint("brass")
    for x in (0.7, 1.4)[: 1 + v]:
        m.box(0.62, 0.8, 0.1).at(x, 0.8, deep / 2).paint("blackSandDark")
        m.box(0.46, 0.64, 0.13).at(x, 0.88, deep / 2).paint("windowLit").use("window")
    # The chimney smokes to the side.
    m.box(1.0, 0.4, 0.4).at(long / 2 + 0.7, high - 0.3, -0.4).paint("foundryBrick")
    # Up, there is a door that was once a window: a ladder goes to it.
    m.box(0.7, 0.08, 0.7).at(-0.4, high, 0).paint("blackSandDark")
    for x in (-0.66, -0.14):
        m.box(0.07, high + 0.5, 0.07).at(x, 0, deep / 2 + 0.24).paint("plank")
    for i in range(5):
        m.box(0.5, 0.06, 0.06).at(-0.4, 0.3 + i * 0.45, deep / 2 + 0.24).paint("plank")
    m.stands(long + 0.6, deep, x=0.3)


@thing("dangles-askew-door", 2)
def dangles_askew_door(m, v):
    """A doorway without its house; the second lies as its house did."""
    if v == 0:
        for x in (-0.6, 0.6):
            m.box(0.18, 2.1, 0.24).at(x, 0, 0).paint("foundryBrickDark")
        m.box(1.4, 0.2, 0.28).at(0, 2.1, 0).paint("foundryBrickDark")
        m.box(1.0, 1.9, 0.08).turn(38).at(-0.1, 0.05, 0.34).paint("blackSandDark")
        m.box(0.1, 0.1, 0.1).at(0.24, 1.0, 0.5).paint("brass")
        m.stands(1.4, 0.7, z=0.15)
    else:
        m.box(2.3, 0.18, 0.24).at(0, 0, 0).paint("foundryBrickDark")
        m.box(2.3, 0.18, 0.24).at(0, 1.1, 0).paint("foundryBrickDark")
        m.box(0.2, 1.28, 0.28).at(1.05, 0, 0).paint("foundryBrickDark")
        m.box(1.9, 0.9, 0.08).at(0, 0.2, 0).paint("blackSandDark")
        m.stands(2.3, 0.4)


@thing("dangles-askew-lamp")
def dangles_askew_lamp(m, v):
    """A street lamp that still stands straight, for it was hung on the wall sideways: it leans out over the way."""
    m.box(0.4, 0.5, 0.4).paint("foundryBrickDark")
    rod_of(m, (0, 0.3, 0), (1.3, 1.5, 0), 0.07, "blackSand")
    rod_of(m, (1.3, 1.5, 0), (1.3, 1.8, 0), 0.05, "blackSand")
    m.box(0.34, 0.4, 0.34).at(1.3, 1.78, 0).paint("lantern").use("lamp")
    m.pyramid(0.5, 0.26, 0.5).at(1.3, 2.18, 0).paint("blackSand")
    m.light(1.3, 2.0, 0)
    m.stands(0.5)


@thing("dangles-chair")
def dangles_chair(m, v):
    """The one deck-chair, and the glass beside it."""
    for x in (-0.36, 0.36):
        rod_of(m, (x, 0.05, 0.5), (x, 1.2, -0.45), 0.045, "woodPale")
        rod_of(m, (x, 0.05, -0.45), (x, 0.55, 0.4), 0.045, "woodPale")
    for i in range(6):
        t = i / 6
        m.loft([
            [(-0.32, 0.4 + t * 0.7, 0.24 - t * 0.6), (0.32, 0.4 + t * 0.7, 0.24 - t * 0.6), (0.32, 0.44 + t * 0.7, 0.24 - t * 0.6), (-0.32, 0.44 + t * 0.7, 0.24 - t * 0.6)],
            [(-0.32, 0.52 + t * 0.7, 0.14 - t * 0.6), (0.32, 0.52 + t * 0.7, 0.14 - t * 0.6), (0.32, 0.56 + t * 0.7, 0.14 - t * 0.6), (-0.32, 0.56 + t * 0.7, 0.14 - t * 0.6)],
        ]).paint(("paintBlue", "paintWhite")[i % 2])
    m.cylinder(0.2, 0.4, 8).at(0.72, 0, 0.1).paint("woodPale")
    m.cylinder(0.06, 0.18, 6).at(0.72, 0.4, 0.1).paint("coralOrange")
    m.stands(0.9, 1.0)


@thing("dangles-parasol")
def dangles_parasol(m, v):
    m.cylinder(0.05, 2.3, 6).paint("woodPale")
    count = 10
    for i in range(count):
        a0, a1 = i / count * math.tau, (i + 1) / count * math.tau
        r = 1.35
        rim = [(math.cos(a) * r, 1.95, math.sin(a) * r) for a in (a0, a1)]
        m.loft([[(0, 2.45, 0), (0.001, 2.45, 0), (0.001, 2.42, 0)], [rim[0], rim[1], (rim[1][0], 1.9, rim[1][2])]]).paint(("parasolRed", "paintWhite")[i % 2])
    m.ball(0.09, 1).at(0, 2.4, 0).paint("clothNavy")
    m.stands(0.2)


@thing("dangles-pie")
def dangles_pie(m, v):
    """Bait for a visitor: a pie on a table with a cloth, and nobody near. A hook shows through its crust."""
    m.box(0.9, 0.62, 0.9).paint("paintWhite")
    m.box(1.0, 0.1, 1.0).at(0, 0.62, 0).paint("canvasRed")
    m.cylinder(0.34, 0.12, 10, 0.4).at(0, 0.72, 0).paint("canvas")
    m.lathe([(0.36, 0.84), (0.2, 0.96), (0.0, 1.0)], 10).paint("crate")
    rod_of(m, (0.05, 0.9, 0), (0.05, 1.3, 0), 0.03, "iron")
    rod_of(m, (0.05, 1.3, 0), (0.2, 1.4, 0), 0.03, "iron")
    m.stands(1.0)


@thing("dangles-loose-line")
def dangles_loose_line(m, v):
    """The line of the Loose End, which is slack: it lies in a coil, its end tied to a ring by a careful hand."""
    for i in range(3):
        m.lathe([(0.95 - i * 0.1, i * 0.18), (0.95 - i * 0.1, 0.18 + i * 0.18), (0.6 - i * 0.05, 0.18 + i * 0.18), (0.6 - i * 0.05, i * 0.18)], 12).paint(("paintWhite", "moonWhite")[i % 2])
    m.cylinder(0.14, 1.2, 6).paint("iron")
    m.box(0.5, 0.1, 0.1).at(0, 1.1, 0).paint("iron")
    m.stands(1.6)


@thing("dangles-slide", sits="water")
def dangles_slide(m, v):
    """The way back: a chute of sailcloth over the side of the stage, on towards +z, with rings to hold."""
    for i in range(4):
        y, z = 0.55 - i * 0.62, -0.3 + i * 0.62
        m.box(1.1, 0.1, 0.88).tilt(x=45).at(0, y, z).paint(("canvasRed", "canvas")[i % 2])
    for s in (-1, 1):
        rod_of(m, (s * 0.6, 0.85, -0.5), (s * 0.6, -1.4, 1.75), 0.09, "canvasBlue")
        m.box(0.12, 1.5, 0.12).at(s * 0.6, 0, -0.6).paint("paintWhite")
    m.box(1.4, 0.16, 0.16).at(0, 1.5, -0.6).paint("parasolRed")
    m.box(0.5, 0.36, 0.06).at(0, 1.62, -0.6).paint("paintBlue")
    m.stands(1.4, 0.8)


@thing("dangles-post")
def dangles_post(m, v):
    """What one tugs at: a stout post with a ring, and a plate that the weight of the line swings to."""
    m.lathe([(0.5, 0), (0.42, 0.18)], 8).paint("clothNavy")
    m.cylinder(0.16, 1.5, 8, 0.13).at(0, 0.1, 0).paint("paintWhite")
    for y in (0.5, 1.0):
        m.cylinder(0.19, 0.16, 8).at(0, y, 0).paint("parasolRed")
    m.cylinder(0.34, 0.1, 8).at(0, 1.6, 0).paint("bellGold")
    m.stands(0.5)


@thing("dangles-weight", sits="free")
def dangles_weight(m, v):
    """The lead weight on the line, that swings over the post. Its top is where the line is tied."""
    m.lathe([(0.0, -0.9), (0.26, -0.72), (0.34, -0.4), (0.16, -0.05), (0.0, 0.0)], 8).paint("deepInk")
    m.lathe([(0.3, -0.56), (0.36, -0.5), (0.36, -0.36), (0.28, -0.3)], 8).paint("bellGold")
    m.stands()


@thing("dangles-rope")
def dangles_rope(m, v):
    """A rope over the edge, down to the Loose End: whoever is left up here gets off by it."""
    for x in (-0.4, 0.4):
        m.box(0.14, 1.5, 0.14).at(x, 0, 0).paint("plankDark")
    m.box(1.1, 0.14, 0.14).at(0, 1.45, 0).paint("plankDark")
    m.cylinder(0.2, 0.4, 8).tilt(z=90).at(0.2, 1.3, 0).paint("iron")
    rod_of(m, (0, 1.2, 0), (0, 0.1, 0.1), 0.06, "rope")
    m.lathe([(0.34, 0), (0.34, 0.2), (0.16, 0.2), (0.16, 0)], 8).paint("rope")
    m.stands(0.9, 0.3)


@thing("dangles-gutter", sits="water")
def dangles_gutter(m, v):
    """A spout of tin out over the edge along +z, that carries water off the isle."""
    for x in (-0.44, 0.44):
        m.box(0.1, 0.34, 2.3).at(x, -0.12, 0.55).paint("verdigris")
    m.box(0.9, 0.1, 2.3).at(0, -0.16, 0.55).paint("bronzeDark")
    m.box(0.78, 0.06, 2.3).at(0, -0.02, 0.58).paint("poolTurquoise")
    m.stands()
