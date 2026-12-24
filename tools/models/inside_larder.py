"""
The Ice Larder (task 5.117.3): the fifth cave under the old islands, behind the
ice of the Shin Road, with a rod in a block of ice. Its outline is with those of
the other caves in packages/content/src/insides/caveInsides.json, and what
stands where in larderInside.ts beside it.
"""

import math

from inside_caves import BARK_TOP, FILE, great_root, slabs, tube
from insides import Room, THICK
from kit import model
from rods import bent, grip, length, plate, reel, ring_on, rod, shaft, stick, TIP

GROUP = "inside-ice-larder"
ICE, PALE, DARK, BLACK = "nightIce", "nightIceLight", "nightIceDark", "iceBlack"


def cold(name, variants=1, sits="ground"):
    return model(name, GROUP, variants=variants, sits=sits)


def frozen(m, long, high, edge):
    """A wall of old ice: tall faces that lean by turns, dark at the foot, with a pale edge where one meets the next."""
    wide = long + THICK * 0.9
    m.box(wide, high * 0.9, THICK).at(0, 0, -THICK / 2).paint(DARK)
    count = max(2, round(long / 1.5))
    each = long / count
    for i in range(count):
        x = -long / 2 + (i + 0.5) * each
        k = (i * 5 + edge.way * 3) % 4
        top = high * (0.84 + 0.06 * k)
        out = 0.1 + 0.1 * ((i + edge.way) % 3)
        mid = top * (0.4 + 0.08 * ((k * 3) % 4))
        w = each / 2 + 0.03
        m.loft([[(x - w, 0, -0.1), (x + w, 0, -0.1), (x + w, 0, out + 0.16), (x - w, 0, out + 0.1)], [(x - w, mid, -0.1), (x + w, mid, -0.1), (x + w, mid, out + 0.02), (x - w, mid, out)]]).paint((ICE, DARK, ICE, BLACK)[k])
        m.loft([[(x - w, mid, -0.1), (x + w, mid, -0.1), (x + w, mid, out + 0.02), (x - w, mid, out)], [(x - w, top, -0.1), (x + w, top, -0.1), (x + w, top, out + 0.12), (x - w, top, out + 0.05)]]).paint((PALE, ICE, ICE, PALE)[k])
        m.box(each * 0.96, 0.07, 0.09).at(x, mid - 0.04, out + 0.02).paint("skyMelt")
        if (i + edge.way) % 2:
            for j in range(3):
                m.cone(0.09, 0.5 + 0.2 * j, 4).tilt(x=180).at(x - each * 0.3 + j * each * 0.27, top + 0.02, out + 0.05).paint("iceBlue")
    m.box(wide, 0.2, THICK + 0.3).at(0, high * 0.94, -0.05).paint("snowShade")


room = Room(FILE, "ice-larder", GROUP)
room.floor(slabs((ICE, DARK, BLACK, ICE), 96, 0.55, 1.3), stub=DARK, under=DARK, rim="skyMelt")
room.walls(frozen)


@model("larder-door", "islet-frostspire-reach-shin")
def larder_door(m, v):
    """A hatch in a hump of snow, to +z: two boards on felt hinges, a slate, a lamp that is never quite warm."""
    m.lathe([(1.9, -0.1), (1.7, 0.7), (1.0, 1.4), (0, 1.62)], 10).scale(1, 1, 0.72).at(0, 0, -0.35).paint("snow")
    m.lathe([(1.25, 1.12), (0.7, 1.5), (0, 1.72)], 8).scale(1, 1, 0.72).at(0.1, 0, -0.4).paint("paintWhite")
    m.box(1.7, 1.5, 0.3).at(0, 0, 0.72).paint("plankDark")
    for x in (-0.37, 0.37):
        m.box(0.7, 1.22, 0.12).at(x, 0.1, 0.86).paint("roofBlue")
        for y in (0.3, 0.98):
            m.box(0.5, 0.12, 0.05).at(x * 1.24, y, 0.93).paint("feltRed")
        m.ball(0.06).at(x * 0.3, 0.62, 0.92).paint("brass")
    # What comes up through the crack.
    m.box(0.05, 1.18, 0.03).at(0, 0.12, 0.92).paint("emberGold").use("lamp")
    # The slate, on a nail.
    m.box(0.62, 0.44, 0.06).tilt(z=5).at(0.95, 0.9, 0.92).paint("iron")
    for y, w in ((1.2, 0.42), (1.09, 0.32), (0.98, 0.4)):
        m.box(w, 0.035, 0.03).tilt(z=5).at(0.93, y, 0.96).paint("paintWhite")
    for x in (-0.75, -0.45, 0.2, 0.6):
        m.cone(0.06, 0.3, 4).tilt(x=180).at(x, 1.5, 0.9).paint("iceSheet")
    m.light(0, 0.8, 1.3)


@cold("larder-mat")
def larder_mat(m, v):
    """A mat with two pairs of wet footprints, and the snow light in the way out."""
    m.box(1.7, 0.02, 0.5).at(0, 0, 0.42).paint("sparkWhite").use("flame")
    m.box(1.4, 0.05, 0.75).paint("feltBlue")
    for x in (-0.4, -0.2, 0.25, 0.45):
        m.box(0.1, 0.055, 0.26).at(x, 0, 0.02).paint("feltRed")


@cold("root-larder", sits="free")
def root_larder(m, v):
    """The root in the ice: in at the right, behind the melt, round the bow, and out at the back on the left."""
    great_root(m, [(11.9, 0.5, -3.0, 0.46), (10.6, 0.35, -4.0, 0.5), (9.0, 0.3, -5.2, 0.52), (7.0, 0.35, -5.9, 0.54), (5.4, 1.2, -6.0, 0.5), (3.4, 2.2, -6.2, 0.46), (1.4, 1.3, -6.5, 0.48), (-0.6, 0.35, -7.1, 0.5), (-2.6, 0.4, -7.7, 0.5), (-4.2, 1.0, -8.6, 0.5)], 11)
    m.stands(0)


@cold("bow-within", sits="free")
def bow_within(m, v):
    """The hole that a bow has made in the wall from outside: broken ice round it, and the green dark of the crevasse."""
    m.box(4.0, 3.2, 0.2).at(0, 0, -0.65).paint("crevasseDeep")
    m.box(2.6, 1.8, 0.24).at(0, 0.3, -0.6).paint("crevasseGreen").use("lamp")
    for i in range(9):
        a = math.pi * i / 8
        x, y = 2.1 * math.cos(a), 0.2 + 2.9 * math.sin(a)
        m.box(0.9, 0.8 + 0.2 * (i % 3), 0.7).bevel(0.1).tilt(z=math.degrees(a) - 90 + (i % 2) * 14).at(x, y - 0.4, -0.35).paint((PALE, "iceBlue", ICE)[i % 3])
    m.stands(0)


@cold("boat-bow", sits="free")
def boat_bow(m, v):
    """The bow of the great boat seen from behind: two sides coming together, painted blue without, and two ribs within."""
    ends = ((0.9, 1.75, 2.5), (0.0, 1.5, 2.55), (-0.9, 0.9, 2.7))
    for low, high, colour in ((0.0, 0.5, "roofBlue"), (0.5, 0.8, "canvas"), (0.8, 1.0, "roofBlue")):
        for s in (-1, 1):
            rings = []
            for z, w, h in ends:
                at = lambda t: (s * w * (0.12 + 0.88 * t), 0.15 + h * t * t * 0.4 + h * t * 0.6)
                (x0, y0), (x1, y1) = at(low), at(high)
                rings.append([(x0, y0, z), (x1, y1, z), (x1 - s * 0.2, y1, z), (x0 - s * 0.16, y0 + 0.06, z)])
            m.loft(rings).paint(colour)
    for z, w, h in ends[:2]:
        for s in (-1, 1):
            m.loft([[(s * (w * (0.12 + 0.88 * t) - 0.18) + dx, 0.2 + h * t * t * 0.4 + h * t * 0.6, z - 0.12 + dz) for dx, dz in ((-0.1, -0.1), (0.1, -0.1), (0.1, 0.1), (-0.1, 0.1))] for t in (0.05, 0.4, 0.7, 0.98)]).paint("woodPale")
    m.box(2.6, 0.14, 0.8).at(0, 1.4, 0.2).paint("plank")
    m.cylinder(0.2, 0.3, 8).at(0, 1.5, 0.2).paint("brass")
    # What the root has hold of.
    tube(m, [(-1.9, 1.0, 1.0, 0.16), (-1.0, 2.0, 1.15, 0.18), (0.2, 1.75, 1.0, 0.17), (1.2, 2.5, 0.9, 0.16), (1.95, 1.4, 0.7, 0.14)], BARK_TOP, 6)
    m.stands(0)


@cold("larder-block", 8)
def ice_block(m, v):
    """What is left of the ice about the rod: whole at 0, a hand's breadth less with every warm thing, a wet ring at 7."""
    if v == 7:
        m.lathe([(0.98, 0), (0.9, 0.1), (0.5, 0.12)], 9).paint("iceBlue")
        m.cylinder(0.5, 0.14, 8).paint("iceSheet")
        m.stands(1.6)
        return
    high = 2.75 - v * 0.33
    thin = 1 - v * 0.035
    ring = lambda r, y, turn: [(r * thin * math.cos((i + turn) / 7 * math.tau), y, r * thin * math.sin((i + turn) / 7 * math.tau)) for i in range(7)]
    m.loft([ring(1.0, 0, 0.0), ring(0.92, high * 0.5, 0.05), ring(0.8, high * 0.9, 0.1), ring(0.45, high, 0.12)]).paint("iceSheet")
    m.stands(1.7)


@cold("larder-foot")
def ice_foot(m, v):
    """The flat stone the block stands on, wet all round, and chips that have come off it."""
    m.lathe([(1.35, 0), (1.25, 0.08)], 9).paint("skyMelt")
    m.lathe([(1.12, 0.06), (1.05, 0.13)], 9).paint("iceBlue")
    for i in range(6):
        a = i / 6 * math.tau + 0.4
        m.box(0.2, 0.12 + 0.05 * (i % 3), 0.15).turn(i * 40).at(1.45 * math.cos(a), 0, 1.45 * math.sin(a)).paint("iceSheet" if i % 2 else "iceBlue")
    m.stands(0)


@cold("larder-shelf", 3)
def ice_shelf(m, v):
    """Shelves cut into the ice, with what has been put by: loaves, fish on a string, pots with cloth lids."""
    for x in (-1.25, 1.25):
        m.box(0.3, 2.3, 0.7).bevel(0.05).at(x, 0, 0).paint(PALE)
    m.box(2.6, 2.3, 0.2).at(0, 0, -0.3).paint(DARK)
    for y in (0.1, 0.85, 1.6):
        m.box(2.5, 0.14, 0.72).at(0, y, 0).paint("iceBlue")
    lids = ("feltRed", "canvas", "clothMustard", "feltBlue")
    if v != 1:
        for i, x in enumerate((-0.85, -0.3, 0.3, 0.85)):
            m.lathe([(0.17, 0), (0.23, 0.12), (0.19, 0.38)], 8).at(x, 0.98, 0.05).paint(("kilnBrick", "boneOld", "snowShade")[(i + v) % 3])
            m.lathe([(0.24, 0.36), (0.2, 0.44), (0, 0.5)], 8).at(x, 0.98, 0.05).paint(lids[(i + v) % 4])
    if v != 2:
        for i, x in enumerate((-0.75, 0.0, 0.75)):
            m.box(0.6, 0.3, 0.36).bevel(0.1).turn(i * 8 - 8).at(x, 0.24, 0.04).paint("crate" if i % 2 else "crateDark")
            for dx in (-0.14, 0.05):
                m.box(0.05, 0.02, 0.26).turn(20).at(x + dx, 0.53, 0.04).paint("woodPale")
    if v == 0:
        for i in range(5):
            m.box(0.16, 0.42, 0.07).at(-0.9 + i * 0.44, 1.14 + 0.72, 0.3).paint("fishSilver" if i % 2 else "fishBlue")
            m.box(0.22, 0.12, 0.05).at(-0.9 + i * 0.44, 1.78, 0.3).paint("fishBlue")
    elif v == 1:
        for i, x in enumerate((-0.7, 0.1, 0.8)):
            m.lathe([(0.12, 0), (0.24, 0.12), (0.22, 0.3), (0.05, 0.48)], 8).at(x, 0.98 + (0.76 if i == 1 else 0), 0.02).paint("feltRed" if i % 2 else "mapleOrange")
    else:
        for i, x in enumerate((-0.6, 0.55)):
            m.cylinder(0.36, 0.3, 10).at(x, 0.24, 0.02).paint("coralYellow" if i else "sunGold")
            m.box(0.3, 0.32, 0.2).turn(35).at(x + 0.24, 0.24, 0.24).paint("emberWhite")
        # One place is empty, and swept.
        m.box(0.5, 0.02, 0.4).at(0.6, 1.74, 0.02).paint("iceSheet")


@cold("larder-jars", 2)
def larder_jars(m, v):
    """Jars as tall as a child, with something in each that was a good idea at the time."""
    rows = (((-0.62, 0, 0.42, 1.25, "coralRed"), (0.3, -0.2, 0.46, 1.05, "meadowGold"), (0.15, 0.62, 0.3, 0.7, "glimCap")), ((-0.45, 0.05, 0.46, 1.1, "hallLeaf"), (0.55, 0.1, 0.36, 1.35, "mapleOrange")))[v]
    for i, (x, z, r, h, colour) in enumerate(rows):
        m.lathe([(r * 0.8, 0), (r, 0.12), (r, h * 0.78), (r * 0.62, h)], 9).at(x, 0, z).paint("iceBlue")
        m.lathe([(r * 1.015, 0.16), (r * 1.02, h * 0.6)], 9).at(x, 0, z).paint(colour)
        m.cylinder(r * 0.72, 0.14, 9).at(x, h, z).paint("canvas" if i % 2 else "feltBlue")
        m.box(r * 0.9, r * 0.5, 0.04).at(x, h * 0.3, z + r).paint("paintWhite")
        m.box(r * 0.6, 0.04, 0.05).at(x, h * 0.3 + r * 0.25, z + r + 0.01).paint("eye")


@cold("larder-rack")
def larder_rack(m, v):
    """A rail with hams and sausages on it, for people with large plates."""
    for x in (-1.1, 1.1):
        m.box(0.14, 2.2, 0.14).at(x, 0, 0).paint("plankDark")
        m.box(0.14, 0.1, 0.8).at(x, 0, 0).paint("plankDark")
    m.box(2.5, 0.13, 0.13).at(0, 2.16, 0).paint("plank")
    for x, s in ((-0.7, 1.0), (0.62, 0.86)):
        m.box(0.05, 0.4, 0.05).at(x, 1.8, 0).paint("rope")
        m.lathe([(0.06, 0.86), (0.13, 0.7), (0.36, 0.36), (0.3, 0.08), (0, 0)], 8).scale(s, s, s * 0.8).at(x, 1.0, 0).paint("clothPurple" if s < 1 else "bootLeather")
        m.lathe([(0.37, 0.4), (0.38, 0.26)], 8).scale(s, s, s * 0.8).at(x, 1.0, 0).paint("furPale")
    for i in range(5):
        a = i / 4 * math.pi
        m.ball(0.12).scale(1.2, 1, 1).at(-0.02 + 0.22 * math.cos(a), 1.72 - 0.42 * math.sin(a), 0.02).paint("rustStone")


@cold("larder-cheese")
def larder_cheese(m, v):
    """A cheese as wide as a table, with a door cut into it, and a very small bite beside that."""
    m.cylinder(0.95, 0.72, 13).paint("sunGold")
    m.cylinder(0.97, 0.1, 13).at(0, 0.0, 0).paint("mapleGold")
    m.cylinder(0.88, 0.06, 13).at(0, 0.7, 0).paint("coralYellow")
    m.box(0.52, 0.44, 0.1).at(0.1, 0.08, 0.92).paint("mapleGold")
    for x, y, z, r in ((0.3, 0.74, 0.2, 0.16), (-0.4, 0.74, -0.1, 0.12), (0.0, 0.74, -0.5, 0.14), (-0.5, 0.4, 0.78, 0.1)):
        m.cylinder(r, 0.03, 7).at(x, y, z).paint("mapleGold")
    for i in range(3):
        m.box(0.08, 0.06, 0.07).turn(i * 50).at(0.55 + i * 0.12, 0, 1.1 - i * 0.05).paint("coralYellow")


@cold("larder-slate")
def larder_slate(m, v):
    """The slate beside the block: seven small pictures of warm things, one under the other, and a chalk on a string."""
    for x in (-0.42, 0.42):
        m.box(0.1, 1.6, 0.1).tilt(x=-7).at(x, 0, 0).paint("plankDark")
    with m.group() as board:
        m.box(1.1, 1.2, 0.08).paint("plank")
        m.box(0.98, 1.08, 0.1).at(0, 0.06, 0.0).paint("iron")
        for i in range(7):
            y = 1.02 - i * 0.145
            m.box(0.1, 0.09, 0.03).at(-0.36, y, 0.055).paint(("brass", "canvas", "coralLavender", "emberPetal", "rustStoneTop", "mapleOrange", "tentOrange")[i])
            m.box(0.5 - 0.07 * (i * 3 % 4), 0.035, 0.03).at(0.06, y + 0.03, 0.055).paint("paintWhite")
    board.tilt(x=-7).at(0, 0.42, 0.06)
    m.box(0.02, 0.4, 0.02).at(0.62, 0.5, 0.12).paint("rope")
    m.box(0.05, 0.14, 0.05).at(0.62, 0.38, 0.12).paint("paintWhite")


@cold("larder-lump", 2)
def ice_lump(m, v):
    """A lump of ice that has come off the wall. In one of them somebody has left a boot."""
    m.loft([[(0.62 * math.cos(a), 0, 0.5 * math.sin(a)) for a in (i / 6 * math.tau for i in range(6))], [(0.5 * math.cos(a) + 0.05, 0.46 + 0.1 * (i % 2), 0.38 * math.sin(a)) for i, a in enumerate(i / 6 * math.tau for i in range(6))]]).paint("iceBlue" if v else PALE)
    m.box(0.4, 0.3, 0.34).turn(30).at(0.62, 0, 0.32).paint("skyMelt")
    if v:
        m.box(0.2, 0.34, 0.2).at(-0.05, 0.42, 0).paint("bootLeather")
        m.box(0.2, 0.12, 0.34).at(-0.05, 0.42, 0.08).paint("bootLeather")


@cold("warm-thing", 7)
def warm_thing(m, v):
    """What is held to the ice: a kettle lid, wax, a cushion, a coal, a clinker, a flask of soup, an orange."""
    if v == 0:
        m.lathe([(0.3, 0), (0.28, 0.06), (0.06, 0.14)], 9).paint("brass")
        m.ball(0.07).at(0, 0.12, 0).paint("blackSand")
    elif v == 1:
        m.lathe([(0.2, 0), (0.24, 0.1), (0.14, 0.24), (0, 0.3)], 7).paint("canvas")
        m.ball(0.09).at(0.16, 0.0, 0.08).paint("emberWhite")
    elif v == 2:
        m.box(0.56, 0.17, 0.46).bevel(0.07).paint("feltRed")
        m.box(0.3, 0.02, 0.24).at(0, 0.16, 0).paint("furShade")
    elif v == 3:
        m.rock(0.24, 0.2).at(0, 0.06, 0).paint("emberPetal").use("flame")
        m.rock(0.16, 0.2).at(0.12, 0.16, 0.05).paint("blackSand")
    elif v == 4:
        m.rock(0.26, 0.2).at(0, 0.08, 0).paint("ashDark")
        for x, z in ((-0.1, 0.15), (0.12, 0.08), (0.0, -0.1)):
            m.box(0.05, 0.05, 0.16).turn(40).at(x, 0.17, z).paint("emberGold").use("flame")
    elif v == 5:
        m.lathe([(0.14, 0), (0.17, 0.1), (0.17, 0.32), (0.08, 0.42)], 8).paint("steamGreen")
        m.cylinder(0.09, 0.1, 7).at(0, 0.42, 0).paint("rope")
        m.lathe([(0.175, 0.14), (0.178, 0.24)], 8).paint("mapleOrange")
    else:
        m.ball(0.21).paint("tentOrange")
        m.box(0.16, 0.03, 0.09).turn(30).at(0.05, 0.4, 0).paint("hallLeaf")
    m.stands(0)


# --- The rod -------------------------------------------------------------------------


@rod("long-thaw-rod")
def long_thaw(m, v):
    """
    The rod out of the ice: blackened wood with an ember in its grip, and a hand's breadth of ice still about it
    in the last half, as wide as a lantern, with icicles that all hang one way. It never quite melts.
    """
    shaft(m, 0.07, 0.044, ["blackSandDark", "bogWood"], z1=1.72, pieces=6, sides=5)
    length(m, 0.044, 0.04, 1.72, TIP, "bogWood", 5)
    # The ice it was in, in three lumps, the middle one the largest.
    for z, r, long, colour in ((0.98, 0.15, 0.2, "iceBlue"), (1.2, 0.25, 0.26, "iceSheet"), (1.47, 0.18, 0.22, "iceBlue")):
        m.loft([[(0.62 * q * r * math.cos(a), q * r * math.sin(a), z + dz) for a in ((i + 0.5) / 6 * math.tau for i in range(6))] for q, dz in ((0.5, -long / 2), (1.0, -long * 0.1), (0.9, long * 0.25), (0.4, long / 2))]).paint(colour)
    for z, drop in ((0.92, 0.3), (1.08, 0.42), (1.24, 0.48), (1.4, 0.36), (1.54, 0.28)):
        m.loft([[(dx, -0.08, z + dz) for dx, dz in ((-0.055, -0.055), (0.055, -0.055), (0.055, 0.055), (-0.055, 0.055))], [(0, -drop, z - 0.05)] * 4]).paint("iceSheet")
    # Two short ones that point up: it hung the other way for a winter.
    for z, up in ((1.14, 0.36), (1.32, 0.32)):
        m.loft([[(dx, 0.12, z + dz) for dx, dz in ((-0.05, -0.05), (0.05, -0.05), (0.05, 0.05), (-0.05, 0.05))], [(0, up, z + 0.04)] * 4]).paint("iceBlue")
    # The ember in the grip, behind bars.
    m.lathe([(0.05, 0), (0.11, 0.06), (0.05, 0.13)], 6).tilt(x=90).at(0, 0, 0.24).paint("emberPetal").use("flame")
    ring_on(m, 0.2, "brass", 0.1, 0.04)
    ring_on(m, 0.4, "brass", 0.1, 0.04)
    grip(m, "bootLeatherDark", 0.066)
    m.box(0.13, 0.13, 0.12).at(0, -0.065, -0.3).paint("emberGold").use("flame")
    reel(m, "iron", "brass", 0.1, 0.52, -0.14)
