"""
The Compromise (task 5.133): the galleon that lies broken across Hollowkeel. The
captain said port, the mate said starboard, and she was steered between. Her stern
half and her bow half are drawn along x round the middle of the island, as they lie:
her keel along z = -12, her broken ends to either side of x = 0. The side towards the
cove is open, so one walks in between her ribs, and her deck is gone but for a strip
along the far side, so that one is seen in there.
"""

import math

from kit import model
from kit_growth import limb

GROUP = "islet-hollowkeel-ship"
KEEL = -12
DECK = 8.0
# Along her: x, half her width at the deck, and how high her deck lies.
STERN = [(-45, 4.9, 8.6), (-41, 6.1, 8.3), (-36, 6.8, 8.1), (-28, 7.1, 8.0), (-18, 7.1, 7.9), (-6, 7.1, 7.8)]
BOW = [(6, 7.1, 7.8), (18, 7.1, 7.9), (28, 6.9, 8.1), (35, 6.0, 8.5), (41, 4.1, 9.1), (45, 1.9, 9.8), (47, 0.25, 10.2)]
# Her planks from the keel up: from, to, and the colours they are in.
STRAKES = ((-0.4, 1.5, "wreckTar"), (1.5, 2.9, "bogWood"), (2.9, 4.2, "stormPlankDark"), (4.2, 5.4, "bogWood"), (5.4, 6.7, "stormPlankDark"), (6.7, 8.0, "wreckHull"))


def keel(name, variants=1, sits="ground"):
    return model("compromise-" + name, GROUP, variants=variants, sits=sits)


def at(lines, x):
    for (xa, wa, da), (xb, wb, db) in zip(lines, lines[1:]):
        if xa <= x <= xb:
            t = (x - xa) / (xb - xa)
            return wa + (wb - wa) * t, da + (db - da) * t
    return lines[-1][1:] if x > lines[-1][0] else lines[0][1:]


def out(w, y):
    """How far out her side is at a height."""
    k = y / DECK
    return w * (0.62 + 0.38 * max(0.0, min(1, (k + 0.05) / 0.45)) ** 0.7 + 0.06 * max(0, 1 - abs(k - 0.55) / 0.4))


def strake(m, lines, side, y0, y1, x0, x1, colour, thick=0.42):
    """One row of planks along a side, from one spot to another."""
    xs = [x0] + [x for x, _, _ in lines if x0 < x < x1] + [x1]
    rings = []
    for x in xs:
        w, d = at(lines, x)
        k = d / DECK
        a, b = out(w, y0), out(w, y1)
        rings.append([
            (x, y0 * k, KEEL + side * a), (x, y1 * k, KEEL + side * b),
            (x, y1 * k, KEEL + side * max(0.0, b - thick)), (x, y0 * k, KEEL + side * max(0.0, a - thick)),
        ])
    return m.loft(rings).paint(colour)


def rib(m, lines, x, side, top=1.0, thick=0.32, colour="stormPlank"):
    w, d = at(lines, x)
    points = []
    for y in (0.4, 2.0, 3.8, 5.6, 7.4, 8.6):
        if y / 8.6 > top + 0.01:
            break
        points.append((x, y * d / DECK, KEEL + side * (out(w, y) - 0.25), thick))
    x1, y1, z1, _ = points[-1]
    points[-1] = (x1, y1, z1, thick * 0.6)
    limb(m, points, colour, 4)


def lantern(m, x, y, z, size=0.5):
    """Green: they burn, but nobody lit them."""
    m.box(size, size * 1.3, size).at(x, y, z).paint("reedGlow").use("lamp")
    m.pyramid(size * 1.5, size * 0.7, size * 1.5).at(x, y + size * 1.3, z).paint("iron")
    m.box(size * 1.2, size * 0.2, size * 1.2).at(x, y - size * 0.2, z).paint("iron")
    m.light(x, y + size * 0.6, z)


def pane(m, x, y, z, wide, high, face, lit=True):
    """A window in her side (face "z") or her stern (face "x")."""
    glass, slot = ("reedGlow", "window") if lit else ("eye", None)
    across = lambda w, h, d: m.box(w, h, d) if face == "z" else m.box(d, h, w)
    across(wide + 0.3, high + 0.3, 0.24).at(x, y - 0.15, z).paint("wreckDeckDark")
    part = across(wide, high, 0.36).at(x, y, z).paint(glass)
    if slot:
        part.use(slot)
    across(0.12, high, 0.42).at(x, y, z).paint("wreckDeckDark")


@keel("stern")
def stern(m, v):
    """The captain's half: the far side whole, the near side open from her cabin to the break."""
    ends = (-7.4, -6.2, -8.4, -7.0, -9.6, -8.0)
    for (y0, y1, colour), end in zip(STRAKES, ends):
        strake(m, STERN, -1, y0, y1, -45, end, colour)
    strake(m, STERN, -1, 8.0, 9.0, -45, -12.5, "verdigris", 0.3)
    # Her cabin end is shut on the near side too, with the tavern's windows in it.
    for y0, y1, colour in STRAKES:
        strake(m, STERN, 1, y0, y1, -45, -32 + (y0 * 7) % 1.3, colour)
    strake(m, STERN, 1, 6.7, 8.0, -31.5, -19, "wreckHull")
    strake(m, STERN, 1, 5.4, 6.7, -31.5, -26, "stormPlankDark")
    strake(m, STERN, 1, 8.0, 9.0, -45, -23, "verdigris", 0.3)
    for x in (-29.2, -25.8, -22.4, -19.0, -15.6, -12.2, -9.2):
        rib(m, STERN, x, 1, top=1 if x < -18 else (0.8 if x < -12 else 0.55))
        rib(m, STERN, x, -1, thick=0.24, colour="wreckDeckDark")
    # The wall between her hold and the cabin, and the tavern's door in it.
    m.box(0.4, 7.6, 12.6).at(-31.8, 0.3, KEEL).paint("stormPlankDark")
    for z in (-17, -14.4, -9.2, -7.2):
        m.box(0.5, 7.4, 0.24).at(-31.7, 0.4, z).paint("bogWood")
    # What is left of her deck, along the far side, on its beams.
    m.loft([[(x, d - 0.3, KEEL - w + 0.3), (x, d, KEEL - w + 0.3), (x, d, KEEL - 1.4 - b), (x, d - 0.3, KEEL - 1.4 - b)] for x, w, d, b in (
        (-32, 6.9, 8.05, -3.0), (-27, 7.1, 8.0, 0.4), (-20, 7.1, 7.9, 1.0), (-14, 7.1, 7.9, 2.6), (-10, 7.1, 7.8, 3.6))]).paint("fenWood")
    for x in (-29.2, -22.4, -15.6):
        m.box(0.36, 0.36, 13.2 if x < -20 else 7.4).at(x, 7.4, KEEL if x < -20 else KEEL - 2.9).paint("stormPlankDark")


@keel("castle")
def castle(m, v):
    """Her stern castle, three storeys of it, with a gallery and more glass than any ship needs."""
    def storey(x0, x1, y0, y1, lean, colour):
        rings = []
        for x in (x0, x1):
            w, _ = at(STERN, x)
            rings.append([(x, y0, KEEL - w * 0.98), (x, y0, KEEL + w * 0.98), (x, y1, KEEL + w * lean), (x, y1, KEEL - w * lean)])
        return m.loft(rings).paint(colour)

    storey(-45.2, -32, 8.0, 11.3, 0.92, "bogWood")
    storey(-46.0, -38, 11.3, 14.2, 0.86, "stormPlankDark")
    for x0, x1, y, k, colour in ((-46.0, -31.6, 11.2, 0.99, "verdigris"), (-46.8, -37.6, 14.1, 0.94, "verdigris"), (-45.7, -31.7, 8.0, 1.06, "wreckDeckDark")):
        storey(x0, x1, y, y + 0.4, k, colour)
    # Rails, with gaps where they went.
    for x in (-37, -35.6, -34.2, -32.4):
        m.box(0.24, 1.1, 0.24).at(x, 11.5, KEEL + 6.2).paint("wreckDeckDark")
    m.box(4.8, 0.2, 0.36).at(-34.7, 12.5, KEEL + 6.2).tilt(z=-2).paint("verdigris")
    for x in (-45.6, -43, -40.4, -38):
        m.box(0.24, 1.1, 0.24).at(x, 14.4, KEEL + 4.9).paint("wreckDeckDark")
    m.box(8, 0.2, 0.36).at(-41.8, 15.4, KEEL + 4.9).paint("verdigris")
    # Glass along the near side and across the stern, lit green.
    for x in (-42.6, -39.4, -36.2):
        pane(m, x, 9.0, KEEL + at(STERN, x)[0] * 0.96, 1.7, 1.5, "z")
    pane(m, -41.8, 12.1, KEEL + 5.5, 2.0, 1.3, "z")
    for x, high in ((-42.4, 4.7), (-38.6, 4.7), (-35.0, 4.7)):
        pane(m, x, high, KEEL + at(STERN, x)[0] * 1.02, 1.3, 1.2, "z")
    # The break of the castle, seen from the hold's side: a door, a window, a stair of rope.
    pane(m, -31.9, 9.0, KEEL + 3.2, 1.6, 1.4, "x")
    m.box(0.3, 2.3, 1.3).at(-31.9, 8.2, KEEL - 1.4).paint("wreckTar")
    # Three lanterns over the taffrail, one of them crooked.
    for z, lean in ((-3.4, 0), (0, 0), (3.2, 14)):
        m.box(0.2, 2.0, 0.2).at(-46.2, 14.3, KEEL + z).tilt(z=lean).paint("iron")
        lantern(m, -46.2 - lean * 0.03, 16.2, KEEL + z, 0.8)
    m.stands()


@keel("bow")
def bow(m, v):
    """The mate's half. It has kept its nose in the air."""
    starts = (7.6, 6.4, 8.2, 7.0, 9.0, 7.6)
    for (y0, y1, colour), start in zip(STRAKES, starts):
        strake(m, BOW, -1, y0, y1, start, 47, colour)
        strake(m, BOW, 1, y0, y1, 38.4 - (y0 * 5) % 1.4, 47, colour)
    strake(m, BOW, -1, 8.0, 9.0, 13, 47, "verdigris", 0.3)
    strake(m, BOW, 1, 6.7, 8.0, 24, 38, "wreckHull")
    strake(m, BOW, 1, 8.0, 9.0, 27, 47, "verdigris", 0.3)
    for x in (9.0, 12.4, 15.8, 19.2, 22.6, 26.0, 29.4, 32.8, 36.2):
        rib(m, BOW, x, 1, top=1 if x > 24 else (0.8 if x > 14 else 0.6))
        if x < 34:
            rib(m, BOW, x, -1, thick=0.24, colour="wreckDeckDark")
    m.box(0.4, 7.8, 9.6).at(38.4, 0.3, KEEL).paint("stormPlankDark")
    m.loft([[(x, d - 0.3, KEEL - w + 0.3), (x, d, KEEL - w + 0.3), (x, d, KEEL - 1.4 - b), (x, d - 0.3, KEEL - 1.4 - b)] for x, w, d, b in (
        (9.4, 7.1, 7.8, 3.8), (15, 7.1, 7.9, 2.0), (22, 7.0, 8.0, 0.6), (30, 6.6, 8.2, -0.6), (35, 6.0, 8.5, -3.4))]).paint("fenWood")
    # The forecastle.
    for y0, y1, k, x0, colour in ((8.6, 11.0, 0.94, 34.6, "bogWood"), (11.0, 11.4, 1.02, 34.2, "verdigris")):
        m.loft([[(x, y0, KEEL - w * k), (x, y0, KEEL + w * k), (x, y1 + (x - 35) * 0.05, KEEL + w * k), (x, y1 + (x - 35) * 0.05, KEEL - w * k)]
                for x, w in ((x0, 6.0), (41, 4.1), (45.4, 1.6))]).paint(colour)
    for x in (18, 25, 32):
        m.box(0.36, 0.36, 13.4 if x > 20 else 7.4).at(x, 7.4, KEEL if x > 20 else KEEL - 2.9).paint("stormPlankDark")
    pane(m, 37.4, 9.2, KEEL + 5.0, 1.4, 1.1, "z")
    pane(m, 41, 5.0, KEEL + 4.3, 1.1, 1.0, "z", lit=False)


@keel("figurehead", sits="free")
def figurehead(m, v):
    """
    Bones, twice as large as life, with one hand out to feel the way and a lamp in
    it. Whether it was carved so or got so is a question one does not put to the mate.
    Origin at the foot of her stem; it looks to +x.
    """
    bone, shade = "boneOld", "boneOldShade"
    # The bowsprit, with what is left of its nets.
    limb(m, [(-6, 9.4, 0, 0.62), (2, 12.4, 0, 0.5), (12, 16.0, 0, 0.26)], "stormPlankDark", 6)
    for x, y in ((3.4, 12.8), (7.2, 14.2)):
        m.box(0.3, 0.24, 5.0).at(x, y + 0.5, 0).paint("wreckDeckDark")
    for z in (-1, 1):
        limb(m, [(0.2, 9.8, z * 1.5, 0.07), (7.2, 14.4, z * 2.3, 0.07), (11.4, 15.9, 0, 0.05)], "weedGrey", 3)
    # A spine down her stem, and a cage of ribs round it.
    limb(m, [(0.0, 2.4, 0, 0.16), (0.7, 4.4, 0, 0.3), (1.5, 6.6, 0, 0.36), (2.3, 8.6, 0, 0.32), (3.0, 9.9, 0, 0.26)], shade, 5)
    for i in range(5):
        x, y, w = 1.2 + i * 0.33, 6.0 + i * 0.62, 0.95 + 0.17 * i
        for z in (-1, 1):
            limb(m, [(x, y, 0, 0.16), (x + 0.5, y + 0.12, z * w, 0.17), (x + 1.35, y - 0.12, z * w * 0.72, 0.13), (x + 1.55, y - 0.2, z * 0.12, 0.09)], bone, 4)
    # Shoulders, the arm that is out, and the one that holds on behind.
    limb(m, [(2.5, 9.2, -1.7, 0.2), (2.9, 9.5, 0, 0.24), (2.5, 9.2, 1.7, 0.2)], bone, 5)
    limb(m, [(2.5, 9.2, 1.7, 0.24), (4.0, 7.7, 2.4, 0.2), (6.6, 8.5, 2.2, 0.17)], bone, 5)
    limb(m, [(2.5, 9.2, -1.7, 0.24), (1.0, 7.4, -2.5, 0.2), (-0.8, 8.0, -2.0, 0.17)], bone, 5)
    for k in (-0.3, 0, 0.3):
        limb(m, [(6.6, 8.5, 2.2, 0.1), (7.2, 8.8, 2.2 + k, 0.09), (7.3, 8.3, 2.2 + k * 1.2, 0.06)], bone, 3)
    m.box(0.07, 1.0, 0.07).at(7.2, 7.4, 2.2).paint("iron")
    lantern(m, 7.2, 6.3, 2.2, 0.9)
    # The skull, with a hat it did not have to begin with.
    m.ball(1.05, 2).scale(1.12, 1.0, 0.94).at(3.6, 9.9, 0).paint(bone)
    m.box(0.9, 0.62, 1.05).at(4.3, 9.7, 0).tilt(z=-8).paint(shade)
    for z in (-0.42, 0.42):
        m.box(0.3, 0.44, 0.42).at(4.62, 10.86, z).paint("eye")
        m.box(0.12, 0.18, 0.18).at(4.76, 10.98, z).paint("reedGlow").use("lamp")
    m.box(0.2, 0.26, 0.2).at(4.78, 10.44, 0).paint("eye")
    for i in range(4):
        m.box(0.1, 0.22, 0.16).at(4.78, 9.98, -0.33 + i * 0.22).paint("ivoryLight")
    m.loft([[(2.2, 11.5, -1.5), (5.0, 11.4, -1.1), (5.6, 11.4, 0), (5.0, 11.4, 1.1), (2.2, 11.5, 1.5)], [(2.6, 12.6, -1.2), (4.2, 11.9, -0.8), (4.4, 12.3, 0), (4.2, 11.9, 0.8), (2.6, 12.6, 1.2)]]).paint("canvasBlue")


@keel("mizzen", sits="free")
def mizzen(m, v):
    """The mast that still stands on the captain's half, with a flag no fleet has. Its foot is on the castle's deck."""
    limb(m, [(0, 0, 0, 0.55), (0.2, 7, 0, 0.44), (0.5, 15, 0, 0.26)], "stormPlankDark", 7)
    yard(m, 0.15, 5.2, 6.4, 5)
    yard(m, 0.4, 11.2, 4.4, -6)
    rag(m, 0.35, 5.0, 11.0, 5.6, 3.9, "weedGrey", (0.5, 2.3, 0.9, 3.0, 1.6))
    flag(m, 0.6, 15.2)


def yard(m, x, y, half, lean):
    with m.group() as spar:
        limb(m, [(0, 0, -half, 0.12), (0, 0, 0, 0.26), (0, 0, half, 0.12)], "bogWood", 5)
    spar.at(x + 0.4, y, 0).tilt(x=lean)


def rag(m, x, low, high, below, above, colour, torn):
    """A sail with the wind long gone out of it: strips of unequal length from one yard."""
    count = len(torn)
    for i, short in enumerate(torn):
        a, b = i / count * 2 - 1, (i + 1) / count * 2 - 1.04
        y = low + short
        k = above + (below - above) * (high - y) / (high - low)
        mid = (y + high) / 2
        km = (k + above) / 2
        m.loft([
            [(x + d, yy, a * w), (x + d, yy, b * w), (x + d + 0.12, yy, b * w), (x + d + 0.12, yy, a * w)]
            for yy, w, d in ((high, above, 0.5), (mid, km, 1.5), (y, k, 0.9))
        ]).paint(colour if i % 2 else "fenStone")


def flag(m, x, y):
    m.loft([[(x, y - 1.6 + c * 0.1, z), (x, y + c * 0.1, z), (x + 0.08, y + c * 0.1, z), (x + 0.08, y - 1.6 + c * 0.1, z)] for z, c in ((0.1, 0), (1.1, 3), (2.1, 0), (3.0, 4))]).paint("wreckTar")
    m.box(0.2, 0.6, 0.6).at(x + 0.02, y - 1.0, 1.1).paint("boneOld")


@keel("foremast", sits="free")
def foremast(m, v):
    """The mast one can climb, thirty metres of it, with a crow's nest where the lookout is still on watch. Its foot is in the hold."""
    limb(m, [(0, 0, 0, 0.95), (0, 9, 0, 0.8), (0.3, 20, 0, 0.55), (0.6, 30, 0, 0.28)], "stormPlankDark", 8)
    for y in (3, 8.6, 14, 19.4):
        m.cylinder(0.98 - y * 0.018, 0.4, 8).at(y * 0.014, y, 0).paint("iron")
    # Rungs up the side that is seen.
    for i in range(24):
        y = 0.8 + i * 0.86
        r = 0.98 - y * 0.02
        m.box(0.9, 0.12, 0.2).at(y * 0.014, y, r).paint("woodPale")
    yard(m, 0, 13.2, 9.4, 4)
    yard(m, 0.3, 26.6, 5.2, -5)
    rag(m, 0.35, 15.0, 26.4, 7.4, 4.8, "weedGrey", (2.0, 6.4, 4.2, 7.4, 3.0, 5.6))
    # The crow's nest.
    m.lathe([(0.7, 20.4), (1.9, 21.2), (2.1, 22.5), (1.86, 22.5), (1.7, 21.4), (0.4, 21.3)], 10).at(0.3, 0, 0).paint("stormPlank")
    m.lathe([(2.0, 21.5), (2.16, 21.6), (2.18, 21.9), (2.04, 21.9)], 10).at(0.3, 0, 0).paint("verdigris")
    m.box(0.14, 1.6, 0.14).at(1.9, 22.3, 1.2).paint("iron")
    lantern(m, 1.9, 23.7, 1.2, 0.7)
    flag(m, 0.6, 30.4)


@keel("mainmast", sits="water")
def mainmast(m, v):
    """
    Her main mast, down across the break from one half to the other. It is the only
    bridge between them, and neither crew has been seen to use it. It lies along x and
    one walks on it.
    """
    m.loft([[(x, y - 1.3, -r), (x, y - 1.3, r), (x, y - 0.1, r), (x, y - 0.1, -r)] for x, y, r in ((-9.4, 1.3, 1.0), (0, 1.36, 0.9), (10, 1.3, 0.72))]).paint("stormPlankDark")
    m.loft([[(x, y - 0.12, -r), (x, y - 0.12, r), (x, y, r), (x, y, -r)] for x, y, r in ((-9.2, 1.3, 0.82), (0, 1.36, 0.74), (9.8, 1.3, 0.56))]).paint("stormPlank")
    for x in (-7, -2.4, 2.2, 6.8):
        m.box(0.36, 1.42, 1.96).at(x, 0.0, 0).paint("iron")
    # Moss, weed, and a rope somebody has stretched for a rail on the far side.
    for x, wide in ((-4.6, 1.1), (0.4, 1.6), (4.6, 0.9)):
        m.box(wide, 0.05, 0.6).at(x, 1.33, -0.36).paint("weedDark")
        m.box(wide * 0.6, 0.9, 0.06).at(x, 0.45, 0.92).paint("weedDark")
    for x in (-8.6, -3, 3, 8.4):
        m.box(0.12, 1.1, 0.12).at(x, 1.24, -0.9).paint("bogWood")
    for a, b in ((-8.6, -3), (-3, 3), (3, 8.4)):
        limb(m, [(a, 2.3, -0.9, 0.05), ((a + b) / 2, 1.95, -0.9, 0.05), (b, 2.3, -0.9, 0.05)], "rope", 3)


@keel("bell")
def bell(m, v):
    """The ship's bell, on two posts between the halves. Neither side will say whose it is."""
    for x in (-1.1, 1.1):
        m.box(0.3, 3.1, 0.3).at(x, 0, 0).paint("bogWood")
        m.box(0.24, 1.1, 0.24).at(x * 1.24, 0, 0).tilt(z=14 if x < 0 else -14).paint("stormPlankDark")
    m.box(3.0, 0.32, 0.42).at(0, 2.95, 0).paint("bogWood")
    m.box(3.3, 0.14, 0.7).at(0, 3.27, 0).paint("verdigris")
    m.lathe([(0.66, 1.62), (0.7, 1.74), (0.52, 1.95), (0.42, 2.4), (0.26, 2.62), (0.0, 2.66)], 9).paint("bellBronze")
    m.lathe([(0.7, 1.7), (0.74, 1.76), (0.68, 1.86)], 9).paint("bellGold")
    m.box(0.12, 0.4, 0.12).at(0, 2.6, 0).paint("iron")
    m.box(0.12, 0.5, 0.12).at(0, 1.3, 0).paint("iron")
    limb(m, [(0, 1.3, 0, 0.04), (0.1, 0.7, 0.1, 0.05)], "rope", 3)
    m.stands(2.6, 0.6)


@keel("cannon", 2)
def cannon(m, v):
    """One of her guns, on its carriage. The second lies where it rolled."""
    with m.group() as gun:
        limb(m, [(0, 0.9, -0.9, 0.32), (0, 0.92, 0, 0.27), (0, 0.96, 1.4, 0.2), (0, 0.97, 1.5, 0.26)], "iron", 7)
        m.box(0.2, 0.2, 0.06).at(0, 0.86, 1.5).paint("eye")
        for x in (-0.36, 0.36):
            m.box(0.16, 0.5, 1.6).at(x, 0.25, -0.2).paint("wreckHull")
            for z in (-0.75, 0.35):
                m.cylinder(0.24, 0.14, 7).at(x * 1.25, 0.24, z).tilt(z=90).paint("bogWood")
    if v:
        gun.at(0, 0.1, 0).tilt(z=52)
    m.stands(1.0, 2.4)


@keel("crew-chest")
def crew_chest(m, v):
    """The mate's side of the hold: hammocks slung between two posts, one of them with somebody's hat in it."""
    for x in (-1.9, 1.9):
        m.box(0.24, 2.5, 0.24).at(x, 0, 0).paint("bogWood")
    for y, colour in ((0.8, "weedGrey"), (1.7, "fenStone")):
        limb(m, [(-1.9, y + 0.5, 0, 0.04), (-1.2, y + 0.05, 0, 0.3), (0, y - 0.12, 0, 0.4), (1.2, y + 0.05, 0, 0.3), (1.9, y + 0.5, 0, 0.04)], colour, 5)
    m.box(0.5, 0.2, 0.4).at(0.5, 2.0, 0).paint("canvasBlue")
    m.stands(3.8, 0.7)
