"""
What stands on Hollowkeel (task 5.133) besides its ship: the houses of Flotsam Row,
which are boats keel up; the graves on Sexton's Hill, dug for a crew that would not
lie down in them; the holes and the chests of the Diggings; and what grows on it.
Every lantern here burns green. `place_hollowkeel_folk.py` has the people.
"""

from kit import model
from kit_growth import blade, limb, polar
from near_kit import ring
from place_hollowkeel_ship import lantern


def of(part, name, variants=1, sits="ground"):
    return model("keel-" + name, "islet-hollowkeel-" + part, variants=variants, sits=sits)


# --- All over the island ----------------------------------------------------------


@of("ship", "lamp", 2)
def lamp(m, v):
    """A lamp post out of a broken spar, with a green light in a cage. The second leans."""
    with m.group() as post:
        limb(m, [(0, 0, 0, 0.17), (0.06, 1.6, 0, 0.13), (0, 3.0, 0, 0.1)], "bogWood", 5)
        limb(m, [(0, 2.7, 0, 0.07), (0.45, 3.15, 0, 0.06), (0.85, 3.0, 0, 0.05)], "bogWood", 4)
        m.box(0.04, 0.3, 0.04).at(0.82, 2.7, 0).paint("iron")
        lantern(m, 0.82, 2.18, 0, 0.36)
        for y in (0.5, 1.9):
            m.cylinder(0.2, 0.1, 6).at(0.04, y, 0).paint("rope")
    if v:
        post.tilt(z=-9, x=4)
    for x, z, size in ((0.22, 0.12, 0.2), (-0.2, 0.16, 0.16), (0, -0.24, 0.18)):
        m.rock(size).at(x, 0, z).paint("stormSlate")
    m.stands(0.4)


@of("ship", "moor-grass", 4)
def moor_grass(m, v):
    """Long pale grass that lies over the way the wind goes, which is out to sea."""
    count = (6, 8, 5, 7)[v]
    for i in range(count):
        a = i / count + m.between(-0.05, 0.05)
        x, _, z = polar(m.between(0.05, 0.35), a)
        high, lean = m.between(0.5, 1.0), m.between(0.25, 0.6)
        blade(m, [(x, 0, z), (x + lean * 0.35, high * 0.65, z + 0.1), (x + lean, high, z + 0.26)], [0.07, 0.06, 0], ("thatch", "weedGrey", "stormMossLight")[i % 3], 0.2)
    m.stands()


@of("ship", "thorn", 3)
def thorn(m, v):
    """A thorn tree the wind has made up its mind about: all of it on one side."""
    size = (1.0, 1.25, 0.8)[v]
    limb(m, [(0, 0, 0, 0.26 * size), (-0.12, 0.9 * size, 0.05, 0.19 * size), (0.3 * size, 1.8 * size, 0, 0.14 * size), (1.0 * size, 2.5 * size, 0.1, 0.05)], "bogWood", 5)
    limb(m, [(0.1 * size, 1.4 * size, 0, 0.1), (0.8 * size, 1.9 * size, 0.6 * size, 0.07), (1.5 * size, 2.0 * size, 0.7 * size, 0.0)], "bogWood", 4)
    limb(m, [(0.05, 1.2 * size, 0, 0.09), (0.6 * size, 1.9 * size, -0.6 * size, 0.06), (1.4 * size, 2.3 * size, -0.8 * size, 0.0)], "bogWood", 4)
    for x, y, z, r, colour in ((1.1, 2.3, 0.1, 0.62, "weedDark"), (1.6, 1.85, 0.6, 0.46, "mossBlueDark"), (1.5, 2.15, -0.7, 0.44, "weedDark"), (0.5, 2.5, -0.1, 0.4, "mossBlueDark"), (2.0, 2.2, 0, 0.32, "stormMoss")):
        m.ball(r * size, 1).scale(1.5, 0.62, 1.05).at(x * size, y * size - r * 0.5, z * size).turn(m.between(0, 60)).roughen(0.06).paint(colour).use("leaves")
    m.stands(0.5)


@of("ship", "bones", 3)
def bones(m, v):
    """What a ship keeps for longest: a rib or two, and a skull that is only somebody's."""
    if v == 0:
        for i, (x, high) in enumerate(((-1.3, 1.5), (-0.4, 2.1), (0.5, 2.3), (1.4, 1.7))):
            limb(m, [(x, -0.1, -0.5, 0.13), (x, high * 0.6, -0.72, 0.12), (x + 0.05, high, -0.3, 0.05)], "fenWood" if i % 2 else "stormPlankPale", 4)
        m.stands(3.2, 0.7, 0, -0.5)
        return
    for i, (x, z, turn) in enumerate(((0.3, 0.1, 30), (-0.2, 0.32, 110))[: 3 - v]):
        with m.group() as long:
            limb(m, [(-0.4, 0.07, 0, 0.09), (-0.28, 0.06, 0, 0.045), (0.28, 0.06, 0, 0.045), (0.4, 0.07, 0, 0.09)], "boneOld", 4)
        long.at(x, 0, z).turn(turn)
    m.ball(0.24, 1).scale(1, 0.9, 1.1).at(-0.1, 0, -0.2).paint("boneOld")
    for x in (-0.19, -0.01):
        m.box(0.09, 0.1, 0.06).at(x, 0.16, 0.05).paint("eye")
    m.stands()


# --- Flotsam Row --------------------------------------------------------------------


@of("row", "house", 3)
def house(m, v):
    """
    A longboat keel up on a stone foot, with a door in its near side and a chimney
    where the plug was. The second is two of them, one on the other. The third is a
    shop, open at the front under a sail. Its front is +z.
    """
    long = 4.1
    m.box(7.2, 0.5, 4.5).at(0, 0, 0).paint("stormSlateDark")
    for x in (-3, -1.2, 0.9, 2.7):
        m.box(1.4, 0.34, 0.14).at(x, 0.08, 2.24).paint("stormSlateLight")

    def shell(y, k, paint=("bogWood", "stormPlankDark")):
        rings = [(-long, 0.3, 0.75), (-3.2, 1.55, 1.9), (-1.2, 2.2, 2.6), (1.4, 2.2, 2.65), (3.2, 1.45, 2.1), (long + 0.3, 0.12, 1.1)]
        for (a, b), colour in zip(((0, 0.34), (0.34, 0.68), (0.68, 1.0)), (paint[0], paint[1], paint[0])):
            wide = lambda w, t: w * (1 - t ** 2.2)
            for s in (-1, 1):
                m.loft([[(x * k, y + h * a * k, s * wide(w, a) * k), (x * k, y + h * b * k, s * wide(w, b) * k), (x * k, y + h * b * k, 0), (x * k, y + h * a * k, 0)] for x, w, h in rings]).paint(colour)
        m.loft([[(x * k, y + h * k - 0.1, -0.12), (x * k, y + h * k - 0.1, 0.12), (x * k, y + h * k + 0.2, 0.12), (x * k, y + h * k + 0.2, -0.12)] for x, _, h in rings]).paint("verdigris")
        for s in (-1, 1):
            m.loft([[(x * k, y, s * (w - 0.06) * k), (x * k, y, s * (w + 0.12) * k), (x * k, y + 0.26, s * (w + 0.12) * k), (x * k, y + 0.26, s * (w - 0.06) * k)] for x, w, _ in rings]).paint("verdigris")

    # Its wall, and the boat for a roof.
    high = 1.75 if v != 2 else 2.0
    m.box(6.0, high, 3.6).at(0, 0.4, -0.1).paint("fenWood")
    for x in (-2.95, -1.0, 1.0, 2.95):
        m.box(0.22, high, 0.2).at(x, 0.4, 1.74).paint("bogWood")
    shell(0.4 + high, 1)
    if v == 1:
        m.box(3.4, 1.1, 2.2).at(0.4, 3.9, 0).paint("fenWood")
        m.box(0.7, 0.6, 0.2).at(0.4, 4.15, 1.08).paint("reedGlow").use("window")
        with m.group() as top:
            shell(0, 0.62, ("stormPlankDark", "bogWood"))
        top.at(0.4, 4.9, 0).turn(8)
    else:
        m.box(0.5, 1.5, 0.5).at(-1.9, 3.9, -0.4).tilt(z=5).paint("stormSlate")
        m.box(0.62, 0.16, 0.62).at(-2.0, 5.36, -0.4).tilt(z=5).paint("stormSlateDark")
    if v == 2:
        # The shop: a counter, shelves behind it, and a striped sail over all.
        m.box(4.4, 1.7, 0.2).at(0, 0.6, 1.64).paint("eye")
        m.box(4.6, 0.9, 0.7).at(0, 0.3, 2.1).paint("stormPlank")
        m.box(4.8, 0.12, 0.86).at(0, 1.2, 2.1).paint("stormPlankPale")
        for i in range(6):
            m.loft([[(-2.5 + i * 0.84, 2.6, 1.7), (-1.66 + i * 0.84, 2.6, 1.7), (-1.66 + i * 0.84, 2.7, 1.7), (-2.5 + i * 0.84, 2.7, 1.7)],
                    [(-2.5 + i * 0.84, 2.06, 3.1), (-1.66 + i * 0.84, 2.06, 3.1), (-1.66 + i * 0.84, 2.14, 3.1), (-2.5 + i * 0.84, 2.14, 3.1)]]).paint("canvasBlue" if i % 2 else "fenStoneTop")
        for x in (-2.4, 2.4):
            m.box(0.12, 2.1, 0.12).at(x, 0, 3.0).paint("bogWood")
        for i, (x, colour) in enumerate(((-1.6, "canvasRed"), (-0.9, "brass"), (0.2, "poolMint"), (1.0, "boneOld"), (1.7, "clothMustard"))):
            m.box(0.36, 0.2 + 0.1 * (i % 3), 0.3).at(x, 1.32, 2.1).turn(i * 23).paint(colour)
        lantern(m, 2.4, 2.1, 3.1, 0.32)
    else:
        m.box(1.1, 1.75, 0.16).at(-0.1, 0.42, 1.78).paint("canvasBlue" if v == 0 else "roofDark")
        m.box(0.1, 0.12, 0.08).at(0.28, 1.2, 1.9).paint("brass")
        m.box(1.4, 0.16, 0.7).at(-0.1, 0.2, 2.5).paint("stormSlateLight")
        for x in (-2.0, 1.95):
            m.box(0.9, 0.8, 0.14).at(x, 1.0, 1.76).paint("bogWood")
            m.box(0.7, 0.62, 0.2).at(x, 1.09, 1.76).paint("reedGlow").use("window")
            m.box(0.08, 0.62, 0.26).at(x, 1.09, 1.76).paint("bogWood")
        lantern(m, 0.85, 1.7, 1.98, 0.28)
    m.stands(6.3, 4.4, 0, 0)


@of("row", "coffin-boat", 2)
def coffin_boat(m, v):
    """A coffin with oars. The undertaker of the row says it is a boat, and sells it as either."""
    dark, pale = ("bogWood", "stormPlankPale") if v == 0 else ("stormPlankDark", "fenWood")
    with m.group() as box:
        m.loft([[(-0.34, y, -1.2), (0.34, y, -1.2), (0.62, y, -0.5), (0.36, y, 1.4), (-0.36, y, 1.4), (-0.62, y, -0.5)] for y in (0.0, 0.55)]).paint(dark)
        m.loft([[(-0.28, y, -1.1), (0.28, y, -1.1), (0.54, y, -0.5), (0.3, y, 1.3), (-0.3, y, 1.3), (-0.54, y, -0.5)] for y in (0.5, 0.57)]).paint("eye" if v == 0 else pale)
        if v == 0:
            m.box(1.1, 0.08, 0.26).at(0, 0.5, 0.1).paint(pale)
            for s in (-1, 1):
                limb(m, [(s * 0.3, 0.72, 0.1, 0.04), (s * 1.5, 0.3, 0.5, 0.04)], pale, 4)
                m.box(0.4, 0.05, 0.2).at(s * 1.6, 0.24, 0.52).turn(s * -18).paint(pale)
        else:
            m.box(0.1, 0.05, 0.9).at(0, 0.57, -0.2).paint("brass")
            m.box(0.44, 0.05, 0.1).at(0, 0.57, -0.4).paint("brass")
    if v == 1:
        box.at(0, 1.25, 0).tilt(x=-84)
    m.stands(1.2, 2.5 if v == 0 else 0.7)


@of("row", "washing")
def washing(m, v):
    """A line between two spars: sheets, or whoever was in them."""
    for x in (-2.4, 2.4):
        limb(m, [(x, 0, 0, 0.11), (x * 1.02, 2.5, 0, 0.07)], "bogWood", 5)
    limb(m, [(-2.4, 2.4, 0, 0.03), (0, 2.1, 0, 0.03), (2.4, 2.4, 0, 0.03)], "rope", 3)
    for x, wide, long, colour in ((-1.5, 1.0, 1.4, "fenStoneTop"), (-0.3, 0.9, 1.1, "spiritPale"), (0.9, 1.1, 1.5, "fenStoneTop"), (1.8, 0.4, 0.6, "canvasRed")):
        top = 2.12 + 0.05 * x * x * 0.8
        m.loft([[(x - wide / 2, top, 0), (x + wide / 2, top, 0), (x + wide / 2, top, 0.05), (x - wide / 2, top, 0.05)],
                [(x - wide / 2, top - long * 0.6, 0.24), (x + wide / 2, top - long * 0.6, 0.16), (x + wide / 2, top - long * 0.6, 0.21), (x - wide / 2, top - long * 0.6, 0.29)],
                [(x - wide * 0.4, top - long, 0.1), (x + wide * 0.45, top - long * 0.9, 0.3), (x + wide * 0.45, top - long * 0.9, 0.35), (x - wide * 0.4, top - long, 0.15)]]).paint(colour)
    for x in (-0.52, -0.1):
        m.box(0.12, 0.16, 0.04).at(x, 1.66, 0.26).paint("eye")
    m.stands(5.0, 0.3)


# --- Sexton's Hill --------------------------------------------------------------------


@of("graves", "grave", 5)
def grave(m, v):
    """A mound, and at its head whatever the sailor had to do with: an oar, an anchor, a wheel, a board, a spade still at work."""
    m.land(m.uneven([(x * 0.62, z * 1.05 + 0.75) for x, z in ring(1, 9)], 9, 0.07), 0.26, -0.05, 0.22).paint("weedDark" if v % 2 else "stormMoss")
    if v == 0:
        limb(m, [(0, -0.1, -0.5, 0.07), (0.05, 1.3, -0.5, 0.06)], "stormPlankPale", 5)
        m.loft([[(-0.05, 1.2, -0.54), (0.13, 1.2, -0.54), (0.13, 1.2, -0.48), (-0.05, 1.2, -0.48)], [(-0.16, 1.5, -0.54), (0.26, 1.5, -0.54), (0.26, 1.5, -0.48), (-0.16, 1.5, -0.48)], [(-0.12, 2.0, -0.54), (0.24, 2.0, -0.54), (0.24, 2.0, -0.48), (-0.12, 2.0, -0.48)]]).paint("fenWood")
    elif v == 1:
        m.box(0.2, 1.5, 0.18).at(0, 0, -0.5).paint("iron")
        m.box(1.0, 0.16, 0.2).at(0, 1.1, -0.5).paint("bogWood")
        for s in (-1, 1):
            limb(m, [(0, 0.15, -0.5, 0.1), (s * 0.5, 0.35, -0.5, 0.08), (s * 0.66, 0.8, -0.5, 0.0)], "iron", 4)
        m.lathe([(0.1, 1.5), (0.2, 1.62), (0.1, 1.74)], 6).at(0, 0, -0.5).paint("iron")
    elif v == 2:
        with m.group() as wheel:
            for i in range(8):
                a, b = i / 8, (i + 1) / 8
                limb(m, [(*polar(0.6, a)[:1], polar(0.6, a)[2], 0, 0.07), (polar(0.6, b)[0], polar(0.6, b)[2], 0, 0.07)], "stormPlank", 4)
                if i % 2 == 0:
                    limb(m, [(0, 0, 0, 0.05), (polar(0.86, a)[0], polar(0.86, a)[2], 0, 0.04)], "bogWood", 4)
        wheel.at(0, 0.7, -0.5).tilt(z=12)
    elif v == 3:
        m.box(0.8, 1.1, 0.12).at(0, 0, -0.5).tilt(z=-5, x=-6).paint("stormPlankPale")
        m.prism(1.1, 0.34, 0.3).at(0.08, 1.06, -0.62).tilt(z=-5).paint("bogWood")
        for y in (0.5, 0.72):
            m.box(0.5, 0.07, 0.04).at(0.04, y, -0.4).paint("bogWood")
    else:
        limb(m, [(0.2, 0.1, 0.4, 0.05), (0.3, 1.2, 0.2, 0.045)], "woodPale", 5)
        m.box(0.3, 0.06, 0.06).at(0.3, 1.2, 0.2).paint("woodPale")
        m.box(0.3, 0.4, 0.05).at(0.2, 0.0, 0.42).tilt(x=-10).paint("iron")
        m.box(0.7, 0.8, 0.12).at(0, 0, -0.5).paint("stormSlateLight")
    m.stands(0.8, 0.4, 0, -0.45)


@of("graves", "open-grave")
def open_grave(m, v):
    """Dug, and climbed out of. There is a ladder in it."""
    m.land([(-0.75, -1.2), (0.75, -1.2), (0.75, 1.2), (-0.75, 1.2)], 0.1, -0.05, 0.12).paint("peat")
    m.land([(-0.58, -1.05), (0.58, -1.05), (0.58, 1.05), (-0.58, 1.05)], 0.12, 0.0, 0.0).paint("eye")
    m.land(m.uneven([(x * 0.6 + 1.5, z * 1.2) for x, z in ring(1, 9)], 9, 0.1), 0.6, -0.05, 0.4).paint("riverTeaDeep")
    for x in (-0.2, 0.2):
        m.box(0.07, 1.0, 0.07).at(x, 0, -0.9).tilt(x=-14).paint("woodPale")
    for y in (0.3, 0.65):
        m.box(0.46, 0.06, 0.06).at(0, y, -0.95 - y * 0.18).paint("woodPale")
    m.stands(3.0, 2.4, 0.5, 0)


@of("graves", "chapel")
def chapel(m, v):
    """
    The bow of a ship's boat stood on end: the sexton's chapel, with a bench in it and
    one green light, that is always for the one who is not back yet. Its front is +z.
    """
    m.box(4.0, 0.36, 3.6).at(0, 0, -0.2).paint("stormSlateDark")
    rows = [(0.3, 1.7, -1.6), (2.2, 1.8, -1.75), (4.0, 1.35, -1.5), (5.4, 0.62, -0.9), (6.3, 0.05, -0.2)]
    for s in (-1, 1):
        for (a, wa, za), (b, wb, zb) in zip(rows, rows[1:]):
            m.loft([[(s * wa, a, 0.9), (s * wa * 0.92, a, za * 0.4), (0, a, za), (0, a, za + 0.3), (s * wa * 0.78, a, za * 0.3), (s * wa * 0.84, a, 0.9)],
                    [(s * wb, b, 0.9 - (b - 2.2) * 0.1), (s * wb * 0.92, b, zb * 0.4), (0, b, zb), (0, b, zb + 0.3), (s * wb * 0.78, b, zb * 0.3), (s * wb * 0.84, b, 0.9 - (b - 2.2) * 0.1)]]).paint("bogWood" if int(a) % 2 == 0 else "stormPlankDark")
        limb(m, [(s * 1.66, 0.3, 0.98, 0.12), (s * 1.8, 2.2, 0.98, 0.12), (s * 1.34, 4.0, 0.84, 0.11), (s * 0.6, 5.4, 0.66, 0.1), (0, 6.5, 0.5, 0.06)], "verdigris", 4)
    m.box(1.9, 0.16, 0.6).at(0, 0.75, -0.7).paint("stormPlankPale")
    m.box(1.6, 0.42, 0.36).at(0, 0.34, -0.7).paint("bogWood")
    lantern(m, 0, 2.7, -0.5, 0.44)
    m.box(0.05, 1.4, 0.05).at(0, 3.4, -0.5).paint("iron")
    m.stands(3.8, 3.2, 0, -0.3)


# --- The Diggings ------------------------------------------------------------------------


@of("sands", "chest", 3)
def chest(m, v):
    """Half out of the sand: shut; open and empty but for the bill; and one that is only a lid."""
    with m.group() as box:
        if v < 2:
            m.box(1.3, 0.7, 0.86).paint("wreckHull")
            for x in (-0.5, 0.5):
                m.box(0.14, 0.72, 0.9).at(x, 0, 0).paint("iron")
        with m.group() as lid:
            m.loft([[(x, 0, -0.43), (x, 0.24, -0.34), (x, 0.36, 0), (x, 0.24, 0.34), (x, 0, 0.43)] for x in (-0.65, 0.65)]).paint("wreckHullTop")
            for x in (-0.5, 0.5):
                m.loft([[(x + d, 0, -0.46), (x + d, 0.26, -0.37), (x + d, 0.4, 0), (x + d, 0.26, 0.37), (x + d, 0, 0.46)] for d in (-0.07, 0.07)]).paint("iron")
            m.box(0.22, 0.26, 0.08).at(0, -0.1, 0.44).paint("brass")
        if v == 1:
            lid.at(0, 0.72, -0.5).tilt(x=-100)
            m.box(1.1, 0.04, 0.66).at(0, 0.68, 0).paint("eye")
            m.box(0.34, 0.03, 0.44).at(0.1, 0.71, 0.05).turn(20).paint("ivoryLight")
        else:
            lid.at(0, 0.7 if v == 0 else 0.1, 0)
    box.at(0, -0.24, 0).tilt(z=9, x=-7)
    m.land(m.uneven([(x * 1.0, z * 0.74) for x, z in ring(1, 9)], 9, 0.08), 0.12, -0.05, 0.3).paint("ivoryDark")
    m.stands(1.3, 0.9)


@of("sands", "dig-board", 2)
def dig_board(m, v):
    """NOT HERE, on a board on a stick, by a digger who is through with this one. The second only has a cross."""
    m.box(0.12, 1.3, 0.12).at(0, -0.05, 0).tilt(z=5).paint("bogWood")
    m.box(1.05, 0.56, 0.08).at(-0.08, 0.95, 0.06).tilt(z=5 if v == 0 else -7).paint("stormPlankPale")
    if v == 0:
        for y, long in ((1.28, 0.7), (1.08, 0.5)):
            m.box(long, 0.08, 0.03).at(-0.1, y, 0.115).tilt(z=5).paint("eye")
    else:
        for lean in (45, -45):
            with m.group() as stroke:
                m.box(0.1, 0.6, 0.03).at(0, -0.3, 0).paint("canvasRed")
            stroke.at(-0.08, 1.22, 0.118 + lean * 0.0001).tilt(z=lean)
    m.stands(0.4)


@of("sands", "digger-camp")
def digger_camp(m, v):
    """A sail over two spades for a tent, with a barrel, a sieve and a map that has been folded too often."""
    for z in (-1.3, 1.3):
        limb(m, [(0, 0, z, 0.08), (0, 2.1, z, 0.07)], "woodPale", 5)
        m.box(0.36, 0.42, 0.06).at(0, 2.05, z).paint("iron")
    for s in (-1, 1):
        m.loft([[(0, 2.0, z), (0, 2.08, z), (s * 1.75, 0.1, z * 1.1), (s * 1.75, 0.0, z * 1.1)] for z in (-1.5, 1.5)]).paint("clothMustard" if s < 0 else "thatch")
    m.box(1.5, 0.12, 2.0).at(0, 0, 0).paint("weedGrey")
    m.box(1.0, 0.6, 0.7).at(2.7, 0, 0.7).paint("crate")
    m.box(0.8, 0.04, 0.56).at(2.7, 0.62, 0.7).turn(8).paint("ivoryLight")
    m.box(0.1, 0.02, 0.1).at(2.8, 0.665, 0.74).turn(30).paint("canvasRed")
    m.cylinder(0.36, 0.86, 8).at(2.5, 0, -0.8).paint("barrel")
    m.cylinder(0.38, 0.08, 8).at(2.5, 0.5, -0.8).paint("iron")
    lantern(m, 0, 1.45, 1.55, 0.26)
    m.stands(4.8, 3.0, 0.7, 0)


# --- By the Snuffed Light --------------------------------------------------------------------


@of("light", "wax-drift", 2)
def wax_drift(m, v):
    """Where the lighthouse's wax ran to and set, over whatever lay there."""
    size = (1.6, 1.1)[v]
    m.land(m.uneven([(x * size, z * size * 0.7) for x, z in ring(1, 10)], 9, 0.12), 0.16, -0.05, 0.2).paint("ivoryDark")
    m.land(m.uneven([(x * size * 0.72 + 0.1, z * size * 0.5) for x, z in ring(1, 9)], 9, 0.1), 0.34, 0.1, 0.16).paint("ivory")
    for i, (x, z) in enumerate(((0.3, 0.1), (-0.5, 0.2), (0.1, -0.3))[: 3 - v]):
        m.lathe([(0.2, 0.2), (0.15, 0.7 + 0.24 * i), (0.05, 0.86 + 0.24 * i)], 7).at(x, 0, z).paint("ivoryLight")
    m.stands(size * 1.2, size * 0.8)


@of("light", "wreck-lights")
def wreck_lights(m, v):
    """A frame of ship's lanterns, all of them out, hung up by somebody who meant to do something about it."""
    for x in (-1.9, 1.9):
        limb(m, [(x, 0, 0, 0.13), (x * 0.96, 2.6, 0, 0.1)], "bogWood", 5)
    m.box(4.3, 0.18, 0.2).at(0, 2.5, 0).paint("bogWood")
    for i, (x, long) in enumerate(((-1.3, 0.3), (-0.45, 0.62), (0.4, 0.24), (1.25, 0.5))):
        m.box(0.04, long, 0.04).at(x, 2.5 - long, 0).paint("iron")
        m.box(0.36, 0.46, 0.36).at(x, 2.0 - long, 0).paint("lanternUnlit")
        m.pyramid(0.5, 0.2, 0.5).at(x, 2.46 - long, 0).paint(("bronzeDark", "iron")[i % 2])
        m.box(0.42, 0.07, 0.42).at(x, 1.95 - long, 0).paint(("bronzeDark", "iron")[i % 2])
    m.stands(4.2, 0.4)

