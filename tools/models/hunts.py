"""
The great fish of the hunts (task 5.5), in the pieces the page moves them with
(apps/client/src/hunts), and what they leave with whoever has met them often.

Everything of the beasts is in metres as drawn, each piece about its own joint,
head end at +z and back at +y. What is painted for `flame` gives off light.

- The Long Lantern is one small fish, five times over in five colours, and the
  one that swims in front.
- Yawnshell is a lower shell, an upper one whose origin is its hinge, and the
  soft thing between with its eyes and its pearl.
- The Hum Below is a head, two lengths of back, a tail, and the bells.
"""

import math

from kit import model

GROUP = "hunts"


def piece(name, variants=1):
    return model(name, GROUP, variants=variants, sits="joint")


def ring(z, wide, tall, sides=8, low=None, lift=0.0, turn=0.5):
    """An outline round the z axis: `low` is how far it hangs, if not as far as it stands."""
    out = []
    for i in range(sides):
        a = (i + turn) / sides * math.tau
        x, y = math.sin(a), math.cos(a)
        out.append((x * wide, lift + y * (tall if y > 0 else (tall if low is None else low)), z))
    return out


def dot(m, x, y, z, size, colour, slot="flame"):
    return m.box(size, size * 0.6, size).at(x, y - size * 0.4, z).paint(colour).use(slot)


# --- The Long Lantern -------------------------------------------------------------------

# Paper, the light in it, and the ribs, for each of the five.
PAPERS = (
    ("emberGold", "lampPaper", "canvasRed"),
    ("lampRose", "blossomLight", "coralRed"),
    ("glassPale", "glassWhite", "bronze"),
    ("lampSky", "moonlight", "paintBlue"),
    ("oddGold", "sparkWhite", "clothMustard"),
)

BODY = ((0.44, 0.10, 0.10), (0.34, 0.2, 0.24), (0.17, 0.29, 0.34), (-0.04, 0.3, 0.36), (-0.24, 0.24, 0.29), (-0.4, 0.13, 0.16))


@piece("hunt-lantern", 5)
def lantern(m, v):
    """A fish of ribbed paper with a light in it. Its mouth is made to hold the tail in front."""
    paper, light, rib = PAPERS[v]
    m.loft([ring(z, w, h, 9) for z, w, h in BODY]).paint(paper).use("flame")
    # The ribs stand out from the paper, and are what is dark on it.
    for z, w, h in BODY[1:5]:
        m.loft([ring(z - 0.022, w + 0.02, h + 0.02, 9), ring(z + 0.022, w + 0.02, h + 0.02, 9)]).paint(rib)
    m.loft([ring(0.43, 0.13, 0.13, 7), ring(0.5, 0.12, 0.12, 7)]).paint("bogWood")
    m.loft([ring(-0.46, 0.12, 0.14, 7), ring(-0.39, 0.14, 0.17, 7)]).paint("bogWood")
    # The brightest of it, seen from above.
    m.loft([ring(0.12, 0.13, 0.05, 6, lift=0.335), ring(-0.14, 0.12, 0.05, 6, lift=0.345)]).paint(light).use("flame")
    for s in (-1, 1):
        m.ball(0.075, 1).at(s * 0.2, 0.05, 0.31).paint("sparkWhite").use("flame")
        m.box(0.07, 0.08, 0.06).at(s * 0.235, 0.085, 0.36).paint("eye")
        # Fins like folded paper.
        m.loft([[(s * 0.26, -0.02, 0.12), (s * 0.26, 0.05, 0.12), (s * 0.24, 0.02, -0.02)], [(s * 0.56, -0.06, -0.08), (s * 0.56, -0.03, -0.08), (s * 0.44, -0.05, -0.2)]]).paint(light).use("flame")
    for s in (-1, 1):
        m.loft([[(0, 0.0, -0.44), (0, 0.06, -0.44), (s * 0.03, 0.03, -0.44)], [(s * 0.2, 0.0, -0.74), (s * 0.2, 0.03, -0.74), (s * 0.3, 0.01, -0.68)]]).paint(paper).use("flame")
    m.loft([[(-0.02, 0.3, 0.2), (0.02, 0.3, 0.2), (0.02, 0.3, -0.24), (-0.02, 0.3, -0.24)], [(-0.012, 0.5, 0.0), (0.012, 0.5, 0.0), (0.012, 0.44, -0.26), (-0.012, 0.44, -0.26)]]).paint(rib)


@piece("hunt-lantern-head")
def lantern_head(m, v):
    """The one in front: as broad as a door, with a grandfather's whiskers and a lamp of its own to go by."""
    rows = ((0.95, 0.2, 0.18), (0.8, 0.46, 0.44), (0.5, 0.62, 0.62), (0.1, 0.62, 0.64), (-0.3, 0.46, 0.5), (-0.56, 0.26, 0.3))
    m.loft([ring(z, w, h, 10) for z, w, h in rows]).paint("emberGold").use("flame")
    for z, w, h in rows[1:5]:
        m.loft([ring(z - 0.03, w + 0.03, h + 0.03, 10), ring(z + 0.03, w + 0.03, h + 0.03, 10)]).paint("canvasRed")
    m.loft([ring(0.3, 0.24, 0.06, 6, lift=0.62), ring(-0.1, 0.22, 0.06, 6, lift=0.63)]).paint("lampPaper").use("flame")
    for s in (-1, 1):
        # Heavy lids, half down: it has done this for a very long time.
        m.ball(0.17, 2).at(s * 0.4, 0.1, 0.66).paint("sparkWhite").use("flame")
        m.box(0.13, 0.13, 0.08).at(s * 0.46, 0.18, 0.79).paint("eye")
        m.loft([ring(0.7, 0.19, 0.1, 6, low=0.01, lift=0.3), ring(0.9, 0.17, 0.08, 6, low=0.01, lift=0.28)]).at(s * 0.42, 0, -0.04).paint("mapleOrange")
        # Whiskers that trail beside it.
        m.loft([[(s * 0.3, -0.06, 0.84), (s * 0.36, -0.06, 0.84), (s * 0.33, 0, 0.84)], [(s * 0.86, -0.14, 0.7), (s * 0.93, -0.14, 0.7), (s * 0.9, -0.08, 0.7)], [(s * 1.12, -0.12, 0.1), (s * 1.17, -0.12, 0.1), (s * 1.15, -0.08, 0.1)], [(s * 1.02, -0.1, -0.5)] * 3]).paint("lampPaper").use("flame")
        m.loft([[(s * 0.5, -0.05, 0.3), (s * 0.5, 0.06, 0.3), (s * 0.46, 0.0, 0.0)], [(s * 1.06, -0.12, -0.12), (s * 1.06, -0.07, -0.12), (s * 0.84, -0.1, -0.4)]]).paint("lampRose").use("flame")
    # A crest of flame, and the lamp it carries before it.
    for i, (z, tall) in enumerate(((0.52, 0.34), (0.26, 0.46), (-0.02, 0.42), (-0.26, 0.3))):
        m.loft([[(-0.04, 0.5, z + 0.12), (0.04, 0.5, z + 0.12), (0.04, 0.46, z - 0.12), (-0.04, 0.46, z - 0.12)], [(0, 0.55 + tall, z - 0.16)] * 4]).paint("canvasRed" if i % 2 else "mapleOrange")
    m.loft([[(-0.03, 0.42, 0.78), (0.03, 0.42, 0.78), (0.03, 0.5, 0.74), (-0.03, 0.5, 0.74)], [(-0.02, 0.86, 1.02), (0.02, 0.86, 1.02), (0.02, 0.92, 0.98), (-0.02, 0.92, 0.98)], [(-0.02, 0.8, 1.32), (0.02, 0.8, 1.32), (0.02, 0.85, 1.32), (-0.02, 0.85, 1.32)]]).paint("bogWood")
    m.lathe([(0.06, 0.48), (0.17, 0.54), (0.19, 0.64), (0.14, 0.75), (0.05, 0.8)], 8).at(0, 0, 1.32).paint("sparkWhite").use("flame")


# --- Yawnshell ---------------------------------------------------------------------------

RIBS = 7
WIDE, DEEP = 2.75, 2.55


def fan(scale, height, wave=0.0, sides=36, back=-1.35, frill=0.16):
    """
    The outline of a fan of a shell, `scale` of its size, drawn in towards the hinge
    at the back. Its lip goes in and out with the ribs, and up and down by `wave`.
    """
    out = []
    for i in range(sides):
        a = i / sides * math.tau
        x, z = math.sin(a), math.cos(a)
        front = max(0.0, 0.5 + 0.5 * z)
        ribbed = 1 + frill * front * math.cos(a * RIBS)
        px = x * WIDE * scale * ribbed * (0.72 + 0.28 * front ** 0.5)
        pz = z * DEEP * (1 if z > 0 else 0.62) * ribbed
        out.append((px, height + wave * front * math.cos(a * RIBS), back + (pz - back) * scale))
    return out


@piece("yawnshell-lower")
def yawnshell_lower(m, v):
    """The bowl it lies in, grown over with what grows on anything that sleeps for years."""
    m.loft([fan(0.5, -1.15), fan(0.82, -0.75), fan(0.98, -0.2, 0.1), fan(1.0, 0.12, 0.3)]).paint("ivoryShade")
    m.loft([fan(1.0, 0.1, 0.3), fan(0.94, 0.26, 0.3), fan(0.86, 0.12, 0.26)]).paint("ivoryLight")
    for i, (a, s, colour) in enumerate(((-1.0, 1.0, "coralPink"), (1.15, 0.8, "coralLavender"), (0.5, 0.65, "coralYellow"), (-1.7, 0.7, "coralOrange"))):
        x, z = math.sin(a) * WIDE * 1.02, math.cos(a) * DEEP * 0.98
        for k in range(4):
            m.cylinder(0.09 * s, 0.5 * s - k * 0.05, 5, top=0.13 * s).tilt(x=(k - 1.5) * 16, z=(k % 2 * 2 - 1) * 18).at(x + (k - 1.5) * 0.13 * s, -0.3, z).paint(colour)


@piece("yawnshell-upper", 2)
def yawnshell_upper(m, v):
    """
    The lid, about its hinge: a hill of ribs with two sleepy eyes on its brow. The second
    has its eyes half open.
    """
    lid = lambda *how: fan(*how, sides=21)
    lift = lambda outline: [(x, y, z + 1.35) for x, y, z in outline]
    m.loft([lift(lid(1.0, 0.16, 0.3)), lift(lid(0.95, 0.52, 0.16)), lift(lid(0.76, 0.98)), lift(lid(0.48, 1.28)), lift(lid(0.2, 1.36)), lift(lid(0.07, 1.22))]).paint("ivoryWarm")
    m.loft([lift(lid(1.02, 0.02, 0.3)), lift(lid(1.03, 0.2, 0.3)), lift(lid(0.965, 0.4, 0.2))]).paint("coralLavender")
    # The edge of its lip has the light of the pearl on it.
    m.loft([lift(lid(1.02, -0.03, 0.3)), lift(lid(1.045, 0.08, 0.3))]).paint("lampRose").use("flame")
    # A band of its young years, in another colour.
    m.loft([lift(lid(0.88, 0.76, 0.03)), lift(lid(0.84, 0.92, 0.02)), lift(lid(0.8, 0.95))]).paint("ivoryShade")
    for s in (-1, 1):
        with m.group() as eye:
            m.ball(0.42, 1).scale(1.15, 0.86, 0.8).paint("ivoryDark")
            if v:
                m.ball(0.3, 1).at(0, 0.02, 0.17).paint("sparkWhite").use("flame")
                m.box(0.2, 0.2, 0.1).at(0, 0.1, 0.42).paint("eye")
            for k in range(-2, 3):
                m.box(0.055, 0.16, 0.06).tilt(z=-k * 20).at(k * 0.13, 0.02 - abs(k) * -0.025, 0.31 - abs(k) * 0.03).paint("coralDark")
        eye.tilt(x=-20).at(s * 0.92, 0.78, 2.62)
    # What has settled on it: weed, a star, and a barnacle or three.
    for x, z, size in ((-1.3, 1.5, 0.5), (1.5, 1.7, 0.4), (0.2, 0.7, 0.45), (-0.4, 1.2, 0.3)):
        m.ball(size, 1).scale(1.4, 0.5, 1).at(x, 0.98 - abs(x) * 0.22, z).paint("fenMossSun" if size > 0.42 else "leavesLight").use("leaves")
    with m.group() as star:
        for i in range(5):
            m.loft([[(-0.09, 0, 0.05), (0.09, 0, 0.05), (0.07, 0.1, 0.05), (-0.07, 0.1, 0.05)], [(0, 0.03, 0.42)] * 4]).turn(i * 72).paint("coralOrange")
    star.at(0.75, 1.24, 1.35)
    for x, z in ((-0.9, 0.9), (-1.05, 1.15), (1.2, 1.0)):
        m.cylinder(0.16, 0.2, 6, top=0.08).at(x, 1.1 - abs(x) * 0.12, z).paint("ivoryLight")


@piece("yawnshell-inside")
def yawnshell_inside(m, v):
    """The soft part: a blanket with a frill of blue eyes, a bed, and a pearl for a night light."""
    m.loft([fan(0.9, -0.1, 0.2), fan(0.9, 0.2, 0.34, frill=0.22), fan(0.7, 0.3, 0.22), fan(0.5, 0.05)]).paint("coralMagenta")
    m.loft([fan(0.7, 0.29, 0.22), fan(0.62, 0.36, 0.2), fan(0.5, 0.16, 0.05)]).paint("poolTurquoise")
    for i in range(17):
        a = -1.75 + i * 3.5 / 16
        front = max(0.0, 0.5 + 0.5 * math.cos(a))
        ribbed = 1 + 0.2 * front * math.cos(a * RIBS)
        x = math.sin(a) * WIDE * 0.83 * ribbed * (0.72 + 0.28 * front ** 0.5)
        z = -1.35 + (math.cos(a) * DEEP * (1 if math.cos(a) > 0 else 0.62) * ribbed + 1.35) * 0.83
        dot(m, x, 0.42 + 0.27 * front * math.cos(a * RIBS), z, 0.15, "sparkAqua")
    m.lathe([(0.95, 0.0), (1.05, 0.14), (0.8, 0.26), (0.0, 0.2)], 10).at(0, 0.02, 0.35).paint("blossom")


@piece("yawnshell-pearl")
def yawnshell_pearl(m, v):
    m.ball(0.52, 2).paint("oddGold").use("flame")
    m.ball(0.2, 1).at(-0.2, 0.6, 0.28).paint("sparkWhite").use("flame")


# --- The Hum Below -----------------------------------------------------------------------


def hull(m, rows, colour="serpentMid", belly="serpentBelly"):
    """A length of whale: its back, and its paler belly under it."""
    m.loft([ring(z, w, up, 12, low=down, lift=y) for z, w, up, down, y in rows]).paint(colour)
    under = lambda z, w, down, y: ring(z, w * 0.88, 0.05, 12, low=down * 1.07, lift=y - down * 0.18)
    # It stops short of a nose, which is all of one colour.
    last = 0.3 if rows[-1][0] > rows[0][0] else 0.0
    m.loft([under(z - (last if i == len(rows) - 1 else 0), w, down, y) for i, (z, w, up, down, y) in enumerate(rows)]).paint(belly)


def song(m, z, wide, tall, lift, count=9, size=0.17):
    """A line of its song: lights in an arch over its back."""
    for i in range(count):
        a = (-1.15 + 2.3 * i / (count - 1))
        dot(m, math.sin(a) * wide * 1.0, lift + math.cos(a) * tall + 0.05, z, size * (1 if i % 2 else 0.72), "sparkAqua" if i % 2 else "spiritPale")


def weed(m, spots):
    for x, y, z, s in spots:
        m.ball(0.34 * s, 1).scale(1.7, 0.42, 1.3).at(x, y - 0.1, z).paint("mossBlue" if s < 1 else "fenMoss").use("leaves")
        for k in (-1, 1):
            m.loft([[(x + k * 0.1, y, z), (x + k * 0.22, y, z), (x + k * 0.16, y, z + 0.1)], [(x + k * 0.5 * s, y + 0.3 * s, z - 0.3 * s)] * 3]).paint("mossBlueDark").use("leaves")


@piece("hum-head")
def hum_head(m, v):
    """
    Broad and mild, an eye on each side that has seen every hull there is. Its joint is
    at its neck, 5 m behind its nose.
    """
    rows = ((-0.6, 2.36, 1.42, 1.7, 0), (0.9, 2.3, 1.34, 1.6, 0), (2.4, 1.98, 1.14, 1.4, 0.02), (3.8, 1.42, 0.86, 1.1, 0.05), (4.75, 0.8, 0.5, 0.66, 0.05), (5.15, 0.36, 0.2, 0.28, 0.0))
    hull(m, rows)
    # The long line of its mouth, which turns up at the end.
    for s in (-1, 1):
        for (ax, ay, az), (bx, by, bz) in zip(((0.74, -0.14, 4.7), (1.42, -0.2, 3.6), (1.95, -0.16, 2.4)), ((1.42, -0.2, 3.6), (1.95, -0.16, 2.4), (2.24, 0.12, 1.5))):
            m.loft([[(s * ax, ay, az), (s * (ax + 0.1), ay, az), (s * (ax + 0.05), ay + 0.12, az)], [(s * bx, by, bz), (s * (bx + 0.1), by, bz), (s * (bx + 0.05), by + 0.12, bz)]]).paint("serpentDeep")
        # A ring of pale skin, the eye itself, and a lid that is never in a hurry.
        with m.group() as eye:
            m.lathe([(0.46, 0), (0.42, 0.12), (0.0, 0.14)], 9).paint("serpentSheen")
            m.lathe([(0.3, 0.12), (0.26, 0.24), (0.0, 0.28)], 9).paint("oddGold").use("flame")
            m.box(0.2, 0.08, 0.26).at(0, 0.26, 0).paint("eye")
            m.box(0.8, 0.2, 0.26).at(0, 0.08, -0.33).paint("serpentDeep")
        eye.tilt(z=-58).turn(0 if s > 0 else 180).at(s * 2.0, 0.34, 1.5)
    # Barnacles about its nose, and the two holes it breathes by.
    for x, z, r in ((0.3, 4.3, 0.13), (-0.4, 3.9, 0.16), (0.1, 3.5, 0.12), (0.62, 3.6, 0.1)):
        m.cylinder(r, 0.14, 6, top=r * 0.55).at(x, 0.72 + (4.4 - z) * 0.34, z).paint("ivoryLight")
    for s in (-1, 1):
        m.box(0.14, 0.12, 0.5).turn(s * 16).at(s * 0.2, 1.36, 0.8).paint("serpentDeep")
    song(m, 1.75, 2.12, 1.24, 0.0, 7, 0.15)


@piece("hum-chest")
def hum_chest(m, v):
    """Its shoulders, with the first two bells' worth of garden. The joint is in front."""
    rows = ((0.4, 2.36, 1.42, 1.7, 0), (-1.2, 2.52, 1.54, 1.86, 0), (-3.0, 2.46, 1.52, 1.8, 0), (-4.6, 2.2, 1.38, 1.56, 0))
    hull(m, rows)
    for i, z in enumerate((-0.5, -1.7, -2.9, -4.1)):
        w, t = ((2.44, 1.48), (2.52, 1.55), (2.47, 1.53), (2.3, 1.43))[i]
        song(m, z, w, t, 0.0, 9 if i % 2 else 7)
    for s in (-1, 1):
        # A flipper laid back along each side.
        flat = lambda x, z, d, y: [(s * x, y, z), (s * x, y + 0.14, z - d * 0.5), (s * x, y, z - d)]
        m.loft([flat(2.2, -0.7, 1.3, -0.5), flat(3.1, -1.4, 1.5, -0.62), flat(3.9, -2.7, 1.0, -0.6), flat(4.3, -3.9, 0.3, -0.5)]).paint("serpentMid")
        m.loft([[(s * 2.4, -0.4, -0.75), (s * 2.4, -0.3, -0.7), (s * 2.4, -0.4, -0.65)], [(s * 3.2, -0.5, -1.45), (s * 3.2, -0.4, -1.4), (s * 3.2, -0.5, -1.35)], [(s * 4.3, -0.4, -3.85)] * 3]).paint("sparkAqua").use("flame")
    weed(m, ((0.5, 1.46, -0.9, 1.2), (-0.7, 1.44, -2.3, 1.0), (0.3, 1.5, -3.5, 1.3), (-1.3, 1.15, -3.7, 0.9), (1.4, 1.1, -2.2, 0.9)))


@piece("hum-loin")
def hum_loin(m, v):
    """Where it grows thin, with the last bell's garden. The joint is in front."""
    rows = ((0.4, 2.2, 1.38, 1.56, 0), (-1.4, 1.86, 1.2, 1.3, 0.02), (-3.2, 1.36, 0.94, 0.95, 0.05), (-4.6, 0.9, 0.7, 0.64, 0.06))
    hull(m, rows)
    for i, z in enumerate((-0.3, -1.6, -2.9)):
        w, t = ((2.12, 1.34), (1.82, 1.18), (1.46, 1.0))[i]
        song(m, z, w, t, 0.03, 7, 0.16)
    for i in range(5):
        z = -2.0 - i * 0.55
        m.loft([[(-0.1, 0.9 - i * 0.06, z + 0.2), (0.1, 0.9 - i * 0.06, z + 0.2), (0.1, 0.9 - i * 0.06, z - 0.2), (-0.1, 0.9 - i * 0.06, z - 0.2)], [(0, 1.42 - i * 0.12, z - 0.22)] * 4]).paint("serpentDeep")
    weed(m, ((0.4, 1.28, -0.7, 1.1), (-0.6, 1.08, -1.7, 0.9)))


@piece("hum-tail")
def hum_tail(m, v):
    """The stalk and the flukes, wide as a street, their edges lit. The joint is in front."""
    m.loft([ring(z, w, up, 10, low=down, lift=0.06) for z, w, up, down in ((0.4, 0.94, 0.72, 0.66), (-1.2, 0.56, 0.5, 0.44), (-2.4, 0.4, 0.3, 0.26))]).paint("serpentMid")
    for s in (-1, 1):
        flat = lambda x, z, d, y, t: [(s * x, y, z), (s * x, y + t, z - d * 0.45), (s * x, y, z - d)]
        m.loft([flat(0.0, -1.7, 1.5, 0.0, 0.3), flat(1.2, -2.0, 1.6, 0.05, 0.22), flat(2.5, -2.9, 1.2, 0.14, 0.14), flat(3.4, -4.0, 0.35, 0.26, 0.06)]).paint("serpentMid")
        edge = lambda x, z, y: [(s * x, y, z), (s * x, y + 0.14, z), (s * x, y + 0.07, z - 0.18)]
        m.loft([edge(0.1, -3.2, 0.06), edge(1.2, -3.62, 0.1), edge(2.5, -4.12, 0.2), edge(3.4, -4.36, 0.3)]).paint("sparkAqua").use("flame")
        for i in range(4):
            dot(m, s * (0.7 + i * 0.62), 0.36 - i * 0.02, -2.5 - i * 0.34, 0.16, "spiritPale")
    for i, z in enumerate((-0.3, -1.1)):
        song(m, z, 0.84 - i * 0.24, 0.66 - i * 0.12, 0.08, 5, 0.13)


@piece("hum-bell", 2)
def hum_bell(m, v):
    """
    A ship's bell, hung in weed from a rib of an old boat that somebody lashed there. The
    second is the frame alone, with the bell gone.
    """
    for s in (-1, 1):
        m.loft([[(s * 0.62 - 0.07, -0.3, -0.07), (s * 0.62 + 0.07, -0.3, -0.07), (s * 0.62 + 0.07, -0.3, 0.07), (s * 0.62 - 0.07, -0.3, 0.07)], [(s * 0.56 - 0.06, 0.8, -0.06), (s * 0.56 + 0.06, 0.8, -0.06), (s * 0.56 + 0.06, 0.8, 0.06), (s * 0.56 - 0.06, 0.8, 0.06)], [(s * 0.2 - 0.05, 1.34, -0.06), (s * 0.2 + 0.05, 1.3, -0.06), (s * 0.2 + 0.05, 1.3, 0.06), (s * 0.2 - 0.05, 1.34, 0.06)]]).paint("bogWood")
    m.box(0.5, 0.13, 0.13).at(0, 1.26, 0).paint("bogWood")
    m.ball(0.2, 1).scale(1.4, 0.6, 1).at(-0.3, 1.28, 0).paint("fenMossSun").use("leaves")
    for x, long in ((-0.42, 0.5), (0.36, 0.34)):
        m.box(0.07, long, 0.05).at(x, 1.2 - long, 0.03).paint("mossBlue").use("leaves")
    if v:
        return
    m.lathe([(0.36, 0.42), (0.33, 0.48), (0.24, 0.62), (0.21, 0.88), (0.13, 1.06), (0.05, 1.12)], 10).paint("sunGold")
    m.lathe([(0.375, 0.4), (0.385, 0.46), (0.345, 0.52)], 10).paint("brass")
    m.lathe([(0.225, 0.78), (0.24, 0.82), (0.215, 0.86)], 10).paint("sparkAqua").use("flame")
    m.ball(0.09, 1).at(0, 0.3, 0).paint("bronzeDark")


# --- What is given to whoever has met them often --------------------------------------------


@model("bobber-straggler", "bobbers", variants=2, sits="water")
def straggler(m, v):
    """One small light that let go. At a bite it looks round for the others."""
    with m.group() as fish:
        rows = ((0.22, 0.07, 0.07), (0.13, 0.15, 0.15), (0.0, 0.18, 0.18), (-0.13, 0.13, 0.13), (-0.2, 0.07, 0.07))
        m.loft([ring(z, w, h, 8) for z, w, h in rows]).paint("emberGold" if not v else "lampPaper").use("flame")
        for z, w, h in rows[1:4]:
            m.loft([ring(z - 0.015, w + 0.012, h + 0.012, 8), ring(z + 0.015, w + 0.012, h + 0.012, 8)]).paint("canvasRed")
        for s in (-1, 1):
            m.box(0.05, 0.06, 0.05).at(s * 0.1, 0.03, 0.2).paint("eye")
            m.box(0.1, 0.03, 0.1).turn(s * 30).at(s * 0.09, -0.02, -0.28).paint("mapleOrange")
    fish.at(0, 0.08, 0).turn(-30 if not v else 40)
    m.box(0.03, 0.14, 0.03).at(0, 0.24, 0).paint("bogWood")


@model("bobber-borrowed-pearl", "bobbers", variants=2, sits="water")
def borrowed_pearl(m, v):
    """A pearl on a small shell for a boat. At a bite it shines for all it is worth."""
    m.loft([[(x * 0.24, -0.06, z * 0.24) for x, z in outline_of(7, 0.1)], [(x * 0.3, 0.06, z * 0.3) for x, z in outline_of(7, 0.16)]]).paint("coralLavender")
    m.loft([[(x * 0.3, 0.055, z * 0.3) for x, z in outline_of(7, 0.16)], [(x * 0.22, 0.08, z * 0.22) for x, z in outline_of(7, 0.1)]]).paint("ivoryLight")
    m.ball(0.17 if not v else 0.2, 2).at(0, 0.03, 0).paint("oddGold" if not v else "sparkWhite").use("flame")
    m.ball(0.06, 1).at(-0.07, 0.27, 0.1).paint("sparkWhite").use("flame")


def outline_of(ribs, wave, sides=14):
    return [((1 + wave * math.cos(i / sides * math.tau * ribs)) * math.sin(i / sides * math.tau), (1 + wave * math.cos(i / sides * math.tau * ribs)) * math.cos(i / sides * math.tau)) for i in range(sides)]


@model("bobber-weed-bell", "bobbers", variants=2, sits="water")
def weed_bell(m, v):
    """A bell off a whale's back, on the tuft it hung in. It swings at a bite."""
    m.ball(0.17, 1).scale(1.3, 0.5, 1.2).at(0, -0.07, 0).paint("fenMoss")
    m.box(0.05, 0.4, 0.05).at(-0.19, 0.0, 0).paint("bogWood")
    m.box(0.26, 0.05, 0.05).at(-0.08, 0.39, 0).paint("bogWood")
    with m.group() as bell:
        m.lathe([(0.15, -0.3), (0.13, -0.26), (0.095, -0.16), (0.07, -0.06), (0.02, -0.03)], 8).paint("sunGold")
        m.lathe([(0.11, -0.22), (0.12, -0.2), (0.1, -0.17)], 8).paint("sparkAqua").use("flame")
        m.ball(0.04, 1).at(0, -0.36, 0).paint("bronzeDark")
    bell.tilt(z=0 if not v else 34).at(0.02, 0.4, 0)
    for k in (-1, 1):
        m.box(0.05, 0.16, 0.04).tilt(z=k * 30).at(k * 0.14, 0.0, 0.1).paint("mossBlue")


@model("decor-open-yawn", "aquarium")
def open_yawn(m, v):
    """Yawnshell, small enough to look down on, caught in the middle of one."""
    small = lambda outline: [(x * 0.27, y * 0.27 + 0.26, z * 0.27) for x, y, z in outline]
    m.loft([small(fan(0.5, -0.95, sides=24)), small(fan(0.95, -0.3, 0.1, sides=24)), small(fan(1.0, 0.1, 0.3, sides=24))]).paint("ivoryShade")
    m.loft([small(fan(0.96, 0.1, 0.3, sides=24)), small(fan(0.8, 0.3, 0.3, sides=24)), small(fan(0.5, 0.02, sides=24))]).paint("coralMagenta")
    with m.group() as lid:
        hung = lambda outline: [(x * 0.27, y * 0.27, (z + 1.35) * 0.27) for x, y, z in outline]
        m.loft([hung(fan(1.0, 0.16, 0.3, sides=24)), hung(fan(0.8, 0.9, sides=24)), hung(fan(0.4, 1.3, sides=24)), hung(fan(0.08, 1.2, sides=24))]).paint("ivoryWarm")
        m.loft([hung(fan(1.02, 0.02, 0.3, sides=24)), hung(fan(1.03, 0.2, 0.3, sides=24))]).paint("coralLavender")
    lid.tilt(x=-48).at(0, 0.3, -0.36)
    m.ball(0.14, 2).at(0, 0.24, 0.12).paint("oddGold").use("flame")
    for x, z, colour in ((-0.6, 0.35, "coralPink"), (0.62, 0.2, "coralYellow"), (0.5, 0.5, "coralOrange")):
        for k in (-1, 0, 1):
            m.cylinder(0.03, 0.22, 5, top=0.05).tilt(z=k * 24).at(x + k * 0.05, 0, z).paint(colour)


@model("decor-tail-going-down", "aquarium")
def tail_going_down(m, v):
    """All that most people ever see of it: a tail, on its way."""
    m.loft([[(x * 0.62, 0, z * 0.5) for x, z in outline_of(5, 0.1)], [(x * 0.5, 0.12, z * 0.38) for x, z in outline_of(5, 0.1)]]).paint("poolDeep")
    m.loft([[(x * 0.3, 0.11, z * 0.26) for x, z in outline_of(6, 0.12)], [(x * 0.24, 0.17, z * 0.2) for x, z in outline_of(6, 0.12)]]).paint("poolFilm")
    stem = lambda y, w, d, z: [(-w, y, z - d), (w, y, z - d), (w * 1.1, y, z), (w, y, z + d), (-w, y, z + d), (-w * 1.1, y, z)]
    m.loft([stem(0.12, 0.17, 0.14, 0.02), stem(0.42, 0.11, 0.1, 0.0), stem(0.72, 0.07, 0.06, -0.02)]).paint("serpentMid")
    for s in (-1, 1):
        fin = lambda x, y, tall, z: [(s * x, y, z - 0.04), (s * x, y, z + 0.04), (s * x, y + tall, z)]
        m.loft([fin(0.0, 0.62, 0.34, -0.02), fin(0.26, 0.72, 0.34, 0.0), fin(0.52, 0.92, 0.24, 0.04), fin(0.7, 1.16, 0.05, 0.08)]).paint("serpentMid")
        rim = lambda x, y, z: [(s * x, y, z - 0.03), (s * x, y, z + 0.05), (s * x, y + 0.06, z)]
        m.loft([rim(0.03, 0.94, -0.01), rim(0.26, 1.04, 0.01), rim(0.52, 1.14, 0.05), rim(0.7, 1.2, 0.08)]).paint("sparkAqua").use("flame")
        for i in range(3):
            m.box(0.06, 0.06, 0.05).at(s * (0.14 + i * 0.15), 0.82 + i * 0.08, 0.06).paint("spiritPale").use("flame")


@model("back-longlights", "character", sits="joint")
def back_longlights(m, v):
    """Seven links of the chain on a bent pole, still holding on to each other."""
    m.loft([[(0.12, -0.1, -0.08), (0.18, -0.1, -0.08), (0.18, -0.1, -0.13), (0.12, -0.1, -0.13)], [(0.13, 0.66, -0.1), (0.18, 0.66, -0.1), (0.18, 0.66, -0.15), (0.13, 0.66, -0.15)], [(0.06, 1.0, -0.2), (0.11, 1.02, -0.2), (0.11, 1.0, -0.25), (0.06, 0.98, -0.25)], [(-0.1, 1.1, -0.4), (-0.06, 1.12, -0.4), (-0.06, 1.1, -0.44), (-0.1, 1.08, -0.44)]]).paint("bogWood").use("tint")
    papers = ("canvasRed", "lantern", "coralPink", "glassPale", "lampSky", "lantern")
    for i in range(6):
        x = -0.1 + math.sin(i * 1.1) * 0.05
        y = 0.92 - i * 0.16
        m.lathe([(0.05, 0), (0.085, 0.045), (0.085, 0.085), (0.05, 0.13)], 7).at(x, y, -0.43 + i * 0.028).paint(papers[i]).use("flame")
        m.box(0.07, 0.025, 0.07).at(x, y + 0.125, -0.43 + i * 0.028).paint("bogWood")
    m.box(0.42, 0.05, 0.05).tilt(z=36).at(0, 0.24, -0.03).paint("crateDark")
