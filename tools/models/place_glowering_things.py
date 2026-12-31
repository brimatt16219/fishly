"""
What is used in the caverns of Glowering (task 5.143): the stones of its chains of light, dull and lit, and
the doors that wait for them; a crystal of one's own, day by day; the ladder, the hatch and the cage that are
let go from below; and the two lines, a cart on rails and a raft with a lamp. The page draws what moves of it
(`apps/client/src/glowering`), and the lines are ridden as all lines are (`apps/client/src/lines`).
"""

import math

from glow_kit import FAMILIES, Faces, cluster, crystal, dice, plate, tuft
from inside_glowering import glowing
from kit import model
from near_kit import shapes

DULL = ("glRockPale", "glRockLight", "glShingleLight")
STONES = ("rose", "ice", "amber")


def dull(faces, at, way, long, thick, seed, colours=DULL, sides=6):
    """A crystal without its light: the same shape in greys."""
    crystal(faces, at, way, long, thick, (colours[1], colours[0], colours[2]), seed, sides)


def bouquet(faces, family, seed, stone=False):
    """The shape of a stone of a chain: one tall blade and four round it."""
    spots = [((0, 0.16, 0), (0.05, 1, 0.04), 1.75, 0.3)]
    for i in range(4):
        a = i * math.tau / 4 + 0.5 + seed
        spots.append(((0.3 * math.sin(a), 0.14, 0.3 * math.cos(a)), (0.5 * math.sin(a), 1, 0.5 * math.cos(a)), 0.7 + 0.35 * dice(seed, i, 2), 0.17))
    for i, (at, way, long, thick) in enumerate(spots):
        if stone:
            dull(faces, at, way, long, thick, seed * 7 + i)
        else:
            crystal(faces, at, way, long * 1.02, thick * 1.05, family, seed * 7 + i)


def seat(m, family):
    """What a stone stands in: a ring of pale rock that somebody has set, with a groove towards every side."""
    m.lathe([(0.95, 0), (0.9, 0.16), (0.7, 0.2), (0.62, 0.1), (0, 0.1)], 10).paint("glPath")
    for i in range(5):
        a = i / 5 * math.tau
        m.box(0.12, 0.03, 0.34).turn(math.degrees(a)).at(0.78 * math.sin(a), 0.185, 0.78 * math.cos(a)).paint(FAMILIES[family][0])


@glowing("glow-stone", 3)
def stone(m, v):
    """A crystal that has gone out: rose, ice or gold, which only its ring still tells."""
    seat(m, STONES[v])
    grey = Faces()
    bouquet(grey, STONES[v], v, True)
    grey.put(m)
    m.stands(1.4, 1.4)


@glowing("glow-stone-lit", 3)
def stone_lit(m, v):
    """The same with its light in it. It lies round the other, a little wider."""
    glow = Faces()
    bouquet(glow, STONES[v], v)
    n = 10
    for i in range(n):
        a, b = i / n * math.tau, (i + 1) / n * math.tau
        glow.add(FAMILIES[STONES[v]][i % 2], [(0.6 * math.sin(a), 0.13, 0.6 * math.cos(a)), (0.6 * math.sin(b), 0.13, 0.6 * math.cos(b)), (0, 0.13, 0)], (0, 1, 0))
    glow.put(m, "flame")


@glowing("glow-source", 2)
def source(m, v):
    """Where a chain begins: a crystal that has never gone out, in a wide ring with a mouth towards the first of the others."""
    family = ("rose", "ice")[v]
    m.lathe([(1.3, 0), (1.25, 0.24), (0.98, 0.3), (0.9, 0.14), (0, 0.14)], 12).paint("glPathPale")
    glow = Faces()
    crystal(glow, (0, 0.2, 0), (0.03, 1, 0.05), 3.1, 0.46, family, v, 7)
    for i in range(6):
        a = i / 6 * math.tau
        crystal(glow, (0.5 * math.sin(a), 0.16, 0.5 * math.cos(a)), (0.4 * math.sin(a), 1, 0.4 * math.cos(a)), 1.1 + 0.7 * dice(i, v, 3), 0.2, family if i % 2 else ("coral", "violet")[v], i + 9)
    glow.put(m, "flame")
    m.stands(2.0, 2.0)


# --- What opens ------------------------------------------------------------------------------------------


@glowing("glow-petal", 2)
def petal(m, v):
    """One of six petals over the slide, its root at the origin and its tip towards -z: the page folds it back."""
    family, glow = "rose", Faces()
    ribs = [(0.0, 0.2, 0.06), (-0.55, 0.62, 0.34), (-1.15, 0.6, 0.5), (-1.75, 0.0, 0.42)]
    for (z0, w0, y0), (z1, w1, y1) in zip(ribs, ribs[1:]):
        for s in (-1, 1):
            for up in (1, -1):
                d = 0.05 * up
                glow.add(FAMILIES[family][(2 if s > 0 else 1) if up > 0 else 0], [(0, y0 + 0.1 + d, z0), (s * w0, y0 + d, z0), (s * w1, y1 + d, z1), (0, y1 + 0.1 + d, z1)], (s * 0.3, up, 0.2))
    glow.put(m, "flame")


@glowing("garden-slide")
def slide(m, v):
    """The hole of the slide: a throat as smooth as the inside of a shell, that goes down out of sight in a lit ring."""
    n, glow, faces = 14, Faces(), Faces()
    rows = [(1.95, 0.05, "glPathPale"), (1.62, 0.3, "glPath"), (1.4, 0.12, "glowRosePale"), (1.15, -0.5, "glowRose"), (0.95, -1.4, "glowRoseDeep"), (0.8, -2.6, "glLitRose")]
    for (r0, y0, colour), (r1, y1, _) in zip(rows, rows[1:]):
        for i in range(n):
            a, b = i / n * math.tau, (i + 1) / n * math.tau
            p = lambda r, y, t: (r * math.sin(t), y, r * math.cos(t))
            into = (math.sin((a + b) / 2) * (1 if y1 > y0 else -1), 0.8, math.cos((a + b) / 2) * (1 if y1 > y0 else -1))
            (glow if colour.startswith("glow") else faces).add(colour, [p(r0, y0, a), p(r0, y0, b), p(r1, y1, b), p(r1, y1, a)], into)
    faces.add("glVoid", [(0.8 * math.sin(i / 6 * math.tau), -2.6, 0.8 * math.cos(i / 6 * math.tau)) for i in range(6)], (0, 1, 0))
    faces.put(m)
    for i in range(6):
        tuft(glow, 1.9 * math.sin(i * 1.1), 0.05, 1.9 * math.cos(i * 1.1), 0.36, "rose", i)
    glow.put(m, "flame")


@glowing("last-leaf")
def leaf(m, v):
    """The door to the last light, as wide as the mouth: one slab of ice-blue rock with a sun cut in it that the light runs into."""
    m.box(5.0, 5.4, 0.5).at(0, -0.1, 0).paint("glFrost")
    for i, (x, y, w, h) in enumerate(((-1.7, 0.2, 1.4, 1.6), (1.6, 0.1, 1.5, 1.3), (-1.6, 3.6, 1.5, 1.4), (1.7, 3.4, 1.3, 1.7), (0, 4.4, 1.5, 0.7))):
        m.box(w, h, 0.12).at(x, y, 0.27).paint(("glFrostLight", "glFrostDark")[i % 2])
    glow = Faces()
    plate(glow, (0, 2.6, 0.3), (0, 0, 1), 0.62, "dawn", 3, 0.08, 8)
    for i in range(12):
        a = i / 12 * math.tau
        long, w = 1.9 if i % 2 else 1.35, 0.09
        x, y = math.cos(a), math.sin(a)
        glow.add(FAMILIES[("ice", "dawn")[i % 2]][1], [(x * 0.8 - y * w, 2.6 + y * 0.8 + x * w, 0.36), (x * 0.8 + y * w, 2.6 + y * 0.8 - x * w, 0.36), (x * long + y * 0.03, 2.6 + y * long - x * 0.03, 0.36), (x * long - y * 0.03, 2.6 + y * long + x * 0.03, 0.36)], (0, 0, 1))
    glow.put(m, "flame")


# --- A crystal of one's own ------------------------------------------------------------------------------

SPIKES = ("rose", "amber", "lime", "ice", "violet", None)


@glowing("own-spike", len(SPIKES))
def own_spike(m, v):
    """What one day adds to it, in the colour it was given, or clear. The page sets five of them together."""
    glow, family = Faces(), SPIKES[v]
    if family:
        crystal(glow, (0, 0, 0), (0, 1, 0), 1, 0.2, family, v)
    else:
        crystal(glow, (0, 0, 0), (0, 1, 0), 1, 0.2, ("glShingleLight", "glSandLight", "glPathPale"), v)
    glow.put(m, "flame")


@glowing("crystal-bed")
def own_bed(m, v):
    """The bed that is everybody's: a round of dark earth in a kerb of pale stones, and a small spade that nobody has needed."""
    for i in range(13):
        a = i / 13 * math.tau
        m.rock(0.36 + 0.12 * dice(i, 3), 0.24, 1).scale(1.2, 0.7, 0.9).turn(math.degrees(a)).at(1.9 * math.sin(a), -0.02, 1.9 * math.cos(a)).paint(("glPath", "glPathPale", "glRockPale")[i % 3])
    m.lathe([(1.8, 0), (1.5, 0.2), (0.6, 0.3), (0, 0.3)], 12).paint("glWarmDark")
    m.lathe([(0.7, 0.29), (0.5, 0.36), (0, 0.38)], 9).paint("glWarmLight")
    glow = Faces()
    for i in range(9):
        a = i * 2.4
        tuft(glow, 1.3 * math.sin(a), 0.2, 1.3 * math.cos(a), 0.22, ("rose", "coral", "lime")[i % 3], i, 5)
    glow.put(m, "flame")
    m.box(0.06, 0.9, 0.06).tilt(z=14).at(2.1, 0.1, 0.7).paint("glSleeper")
    m.box(0.26, 0.32, 0.05).tilt(z=14).at(2.17, -0.1, 0.7).paint("glRail")
    m.stands(3.4, 3.4)


# --- What is let go from below ---------------------------------------------------------------------------


@glowing("shallows-ladder")
def ladder(m, v):
    """A ladder of rope with rungs of white wood, as high as one sees, and the light of the day at its top."""
    for x in (-0.42, 0.42):
        m.box(0.09, 11, 0.09).at(x, 0, 0).paint("rope")
    for i in range(22):
        m.box(1.0, 0.09, 0.13).at(0, 0.35 + i * 0.5, 0).paint("glSandLight" if i % 3 else "glPath")
    m.rock(0.5, 0.3, 1).at(0.8, 0, 0.2).paint("glRockLight")


@glowing("shallows-ladder-up")
def ladder_up(m, v):
    """The same rolled up out of reach, with one end of a cord that hangs down."""
    for i in range(5):
        m.box(1.0, 0.13, 0.13).tilt(x=i * 72).at(0, 4.6 + 0.16 * math.sin(i * 1.26), 0.16 * math.cos(i * 1.26)).paint("glSandLight" if i % 2 else "rope")
    for x in (-0.42, 0.42):
        m.box(0.07, 6.2, 0.07).at(x, 4.7, 0).paint("rope")
    m.box(0.05, 3.2, 0.05).at(0.3, 1.5, 0.16).paint("glPathPale")
    glow = Faces()
    crystal(glow, (0.3, 1.55, 0.16), (0, -1, 0), 0.4, 0.1, "teal", 3)
    glow.put(m, "flame")


def cage(m, y=0.0):
    m.lathe([(1.25, y), (1.25, y + 0.14), (0, y + 0.14)], 8).paint("glSleeper")
    for i in range(8):
        a = (i + 0.5) / 8 * math.tau
        if i not in (0, 7):
            m.box(0.07, 2.4, 0.07).at(1.16 * math.sin(a), y + 0.1, 1.16 * math.cos(a)).paint("glRail")
    for h in (1.0, 2.44):
        for i in range(8):
            if i == 7 and h == 1.0:
                continue
            a = i / 8 * math.tau
            m.box(0.96, 0.09, 0.09).turn(math.degrees(a)).at(1.13 * math.sin(a), y + h, 1.13 * math.cos(a)).paint("wetCopper")
    m.lathe([(1.3, y + 2.5), (0.5, y + 2.95), (0.12, y + 3.1), (0, y + 3.1)], 8).paint("wetCopperDark")
    glow = Faces()
    crystal(glow, (0, y + 2.5, 0), (0, -1, 0), 0.5, 0.15, "dawn", 2)
    glow.put(m, "flame")


@glowing("last-cage", sits="ground")
def last_cage(m, v):
    """The cage of the lift where it stands below, and its chain going up into the dark."""
    cage(m)
    for i in range(24):
        m.box(0.13 if i % 2 else 0.06, 0.3, 0.06 if i % 2 else 0.13).at(0, 3.05 + i * 0.29, 0).paint("iron")


@model("gl-cage", "islet-glowering")
def gl_cage(m, v):
    """The same at the landing, under a gallows of old timber with a wheel, over a shaft that breathes green light."""
    m.lathe([(1.9, 0), (1.8, 0.3), (1.45, 0.34), (1.4, 0.0)], 9).paint("glRockLight")
    glow = Faces()
    n = 9
    for i in range(n):
        a, b = i / n * math.tau, (i + 1) / n * math.tau
        glow.add("glowDawnDeep" if i % 2 else "glowDawn", [(1.42 * math.sin(a), 0.1, 1.42 * math.cos(a)), (1.42 * math.sin(b), 0.1, 1.42 * math.cos(b)), (0, 0.1, 0)], (0, 1, 0))
    glow.put(m, "flame")
    cage(m, 0.2)
    for s in (-1, 1):
        m.box(0.28, 4.9, 0.28).at(s * 1.75, 0, -0.5).paint("glSleeper")
        m.box(0.2, 1.6, 0.2).tilt(z=s * 40).at(s * 1.65, 3.5, -0.5).paint("plankDark")
    m.box(4.2, 0.3, 0.34).at(0, 4.8, -0.5).paint("glSleeper")
    m.cylinder(0.55, 0.18, 12).tilt(x=90).at(0, 4.7, -0.25).paint("wetCopper")
    m.cylinder(0.2, 0.26, 8).tilt(x=90).at(0, 4.7, -0.22).paint("iron")
    m.box(0.08, 1.3, 0.08).at(0, 3.3, 0).paint("iron")
    m.stands(3.4, 3.0)


@model("gl-hatch", "islet-glowering", variants=2)
def hatch(m, v):
    """A hatch in the ledge: shut, or open with the top of a ladder in it and the light of the Shallows coming up."""
    for x, z, w, d in ((0, -1.1, 2.6, 0.3), (0, 1.1, 2.6, 0.3), (-1.15, 0, 0.3, 2.0), (1.15, 0, 0.3, 2.0)):
        m.box(w, 0.3, d).at(x, 0, z).paint("glRockPale")
    if v == 0:
        for i in range(4):
            m.box(0.5, 0.12, 1.9).at(-0.78 + i * 0.52, 0.18, 0).paint(("plankDark", "glSleeper")[i % 2])
        m.lathe([(0.2, 0), (0.24, 0.05), (0.2, 0.1)], 8).at(0.5, 0.3, 0).paint("iron")
    else:
        glow = Faces()
        glow.add("glowTeal", [(-1, 0.06, -0.95), (1, 0.06, -0.95), (1, 0.06, 0.95), (-1, 0.06, 0.95)], (0, 1, 0))
        glow.add("glowTealPale", [(-0.6, 0.07, -0.6), (0.6, 0.07, -0.6), (0.6, 0.07, 0.6), (-0.6, 0.07, 0.6)], (0, 1, 0))
        glow.put(m, "flame")
        for x in (-0.42, 0.42):
            m.box(0.09, 1.0, 0.09).at(x, 0, -0.8).paint("rope")
        for y in (0.3, 0.75):
            m.box(1.0, 0.09, 0.12).at(0, y, -0.8).paint("glSandLight")
        m.box(2.1, 0.12, 1.9).tilt(x=-72).at(0, 1.1, -1.5).paint("plankDark")
    m.stands(2.4, 2.4)


# --- The two lines ---------------------------------------------------------------------------------------


@model("line-glow-cart", "islet-lines", sits="ground")
def line_cart(m, v):
    """The cart of the Points: a tub on four wheels with two benches, dented on every side but one, and a crystal for a lamp. Its floor is half a metre over the rails."""
    m.box(1.5, 0.14, 2.8).at(0, 0.36, 0).paint("glSleeper")
    for side in (-1, 1):
        m.box(0.1, 0.5, 2.9).at(side * 0.78, 0.46, 0).paint("glRail")
        m.box(0.16, 0.07, 3.0).at(side * 0.78, 0.94, 0).paint("wetCopper")
        for z in (-0.9, 0.9):
            m.cylinder(0.28, 0.12, 9).tilt(z=90).at(side * 0.56 + 0.06, 0.28, z).paint("glWarmDark")
    for z, h in ((1.46, 0.7), (-1.46, 0.5)):
        m.box(1.66, h, 0.12).at(0, 0.44, z).paint("glWarmLight")
        m.box(1.74, 0.08, 0.18).at(0, 0.44 + h, z).paint("wetCopper")
    for z in (-1.2, 0.0):
        m.box(1.4, 0.09, 0.34).at(0, 0.82, z).paint("glPath")
    glow = Faces()
    crystal(glow, (0, 1.1, 1.5), (0, 1, 0.35), 0.75, 0.2, "amber", 2, 6, 0.4)
    crystal(glow, (0.16, 1.1, 1.5), (0.5, 1, 0.4), 0.45, 0.13, "coral", 3, 5)
    crystal(glow, (-0.16, 1.1, 1.5), (-0.5, 1, 0.4), 0.4, 0.12, "amber", 4, 5)
    glow.put(m, "flame")


@model("line-glow-raft", "islet-lines", sits="water")
def line_raft(m, v):
    """The raft of the Dark Reach: a great leaf of a stone lily, with a rail at the back and a lamp of threads over it. Its deck is 0.36 m over the water."""
    n, glow, faces = 14, Faces(), Faces()
    rim = [(1.75 + 0.12 * math.sin(i * 1.7), i / n * math.tau) for i in range(n)]
    p = lambda i, r, y: (rim[i % n][0] * r * math.sin(rim[i % n][1]), y, rim[i % n][0] * r * 1.08 * math.cos(rim[i % n][1]))
    for i in range(n):
        faces.add("glSlateLight" if i % 2 else "glRockPale", [p(i, 0.92, 0.36), p(i + 1, 0.92, 0.36), (0, 0.36, 0)], (0, 1, 0))
        faces.add("glSlate", [p(i, 1, 0.1), p(i + 1, 1, 0.1), p(i + 1, 0.8, -0.2), p(i, 0.8, -0.2)], (*[p(i, 1, 0)[k] for k in (0, 1)], p(i, 1, 0)[2]))
        side = (p(i, 1, 0)[0], 0.8, p(i, 1, 0)[2])
        glow.add("glowTealPale" if i % 3 == 0 else "glowTeal", [p(i, 1.06, 0.5), p(i + 1, 1.06, 0.5), p(i + 1, 1, 0.1), p(i, 1, 0.1)], side)
        glow.add("glowTealDeep", [p(i, 1.06, 0.5), p(i + 1, 1.06, 0.5), p(i + 1, 0.92, 0.36), p(i, 0.92, 0.36)], (-side[0], 1.4, -side[2]))
    faces.put(m)
    for i in range(4):
        a = math.pi + (i - 1.5) * 0.36
        m.box(0.09, 0.95, 0.09).at(1.62 * math.sin(a), 0.36, 1.74 * math.cos(a)).paint("glPath")
    for i in range(3):
        a = math.pi + (i - 1) * 0.36
        m.box(0.64, 0.09, 0.09).turn(math.degrees(a)).at(1.6 * math.sin(a), 1.28, 1.72 * math.cos(a)).paint("glPathPale")
    m.box(0.08, 2.1, 0.08).tilt(x=14).at(0, 1.2, -1.75).paint("glPath")
    for i in range(5):
        x, z = 0.16 * math.sin(i * 2.4), -1.2 + 0.16 * math.cos(i * 2.4)
        crystal(glow, (x, 3.25, z), (x * 0.6, -1, 0), 0.5 + 0.3 * dice(i, 4), 0.07, ("ice", "teal")[i % 2], i, 5)
    glow.put(m, "flame")


_ = (cluster, shapes)
