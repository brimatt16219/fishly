"""
What comes down the Long Way Down when the river is high (`chase` in
packages/content/src/lines.ts): an old pike who has never once been first at the sea, the
stones he knows better than anybody, the quick water beside them, and the small fish that
leave before he comes. The page moves all of it (`apps/client/src/lines/ChaseShow.ts`).
"""

import math

from kit import model

GROUP = "islet-lines"

# Along him: how far, half his width, the top of his back and the lowest of his belly.
PIKE = (
    (2.5, 0.2, 0.1, -0.06),
    (2.2, 0.34, 0.16, -0.18),
    (1.75, 0.4, 0.26, -0.26),
    (1.5, 0.46, 0.44, -0.34),
    (1.1, 0.56, 0.52, -0.44),
    (0.2, 0.62, 0.6, -0.52),
    (-0.8, 0.52, 0.54, -0.44),
    (-1.5, 0.34, 0.4, -0.26),
    (-1.9, 0.22, 0.3, -0.12),
)


def _round(z, w, top, low, n=8):
    middle, tall = (top + low) / 2, (top - low) / 2
    return [(w * math.cos(k / n * math.tau), middle + tall * math.sin(k / n * math.tau), z) for k in range(n)]


def _plate(z, w, low, high):
    return [(-w, low, z), (w, low, z), (w, high, z), (-w, high, z)]


@model("old-pike", GROUP, sits="joint")
def pike(m, v):
    """The old pike without his tail and his fin, nose at +z: long in the jaw, moss on his back, and a raft's rope round one tooth."""
    m.loft([_round(*ring) for ring in PIKE]).paint("fenMoss")
    m.loft([[(-w * 0.8, low * 0.5, z), (-w * 0.4, low - 0.04, z), (w * 0.4, low - 0.04, z), (w * 0.8, low * 0.5, z)] for z, w, _, low in PIKE]).paint("wheat")
    # A long flat snout: the lower jaw goes a little farther than the upper.
    m.loft([_plate(z, w, -0.06, 0.03) for z, w in ((1.7, 0.46), (2.3, 0.38), (2.72, 0.2))]).paint("reedStem")
    for s in (-1, 1):
        for i, z in enumerate((1.85, 2.15, 2.45)):
            m.cone(0.045, 0.15, 4).at(s * (0.4 - i * 0.05), 0.02, z).paint("ivoryLight")
        m.cylinder(0.15, 0.12, 7).tilt(z=s * -72).at(s * 0.36, 0.2, 1.4).paint("sunGold")
        m.cylinder(0.08, 0.06, 6).tilt(z=s * -72).at(s * 0.47, 0.23, 1.42).paint("eye")
        # He has always looked like this. It is only his brow.
        m.box(0.16, 0.08, 0.44).tilt(x=14).at(s * 0.38, 0.33, 1.42).paint("reedStem")
        # Pale bars down his side, and the fins that he steers by.
        for i, z in enumerate((0.7, 0.0, -0.7)):
            w = (0.55, 0.56, 0.5)[i]
            m.box(0.05, 0.4 - 0.04 * i, 0.14).tilt(x=-14).at(s * w, -0.12, z).paint("fenMossSun")
        m.loft([
            [(s * 0.5, -0.24, 0.9), (s * 0.5, -0.24, 0.5), (s * 0.5, -0.18, 0.5), (s * 0.5, -0.18, 0.9)],
            [(s * 1.05, -0.34, 0.5), (s * 1.05, -0.34, 0.14), (s * 1.05, -0.3, 0.14), (s * 1.05, -0.3, 0.5)],
        ]).paint("mapleOrange")
    # Moss, a snail that rides along, and the rope of a raft that he nearly had.
    for x, z, r in ((-0.12, 0.2, 0.36), (0.1, -0.6, 0.28)):
        m.lathe([(r, 0), (r * 0.7, 0.09), (0.04, 0.12)], 7).scale(1, 1, 1.4).at(x, 0.52, z).paint("ruinMossTop")
    m.lathe([(0.1, 0), (0.13, 0.08), (0.03, 0.2)], 6).at(-0.14, 0.66, 0.02).paint("roof")
    m.box(0.05, 0.05, 0.8).turn(24).at(0.5, 0.0, 2.1).paint("rope")


@model("old-pike-tail", GROUP, sits="joint")
def tail(m, v):
    """Round the joint it beats at."""
    m.loft([_round(0.1, 0.2, 0.26, -0.1), _round(-0.35, 0.1, 0.24, -0.04)]).paint("fenMoss")
    for up in (-1, 1):
        y = 0.1 + up * 0.62
        m.loft([
            [(-0.05, 0.1, -0.2), (0.05, 0.1, -0.2), (0.05, 0.1, -0.5), (-0.05, 0.1, -0.5)],
            [(-0.03, y, -0.7), (0.03, y, -0.7), (0.03, y, -1.05), (-0.03, y, -1.05)],
        ]).paint("mapleOrange")
        m.box(0.08, 0.1, 0.36).tilt(x=up * -40).at(0, 0.08 + up * 0.36, -0.66).paint("fenRoot")


@model("old-pike-fin", GROUP, sits="joint")
def fin(m, v):
    """The one that he tips, as one tips a hat. It stands far back, and has a notch in it."""
    m.loft([
        [(-0.05, 0, 0.36), (0.05, 0, 0.36), (0.05, 0, -0.4), (-0.05, 0, -0.4)],
        [(-0.03, 0.62, -0.02), (0.03, 0.62, -0.02), (0.03, 0.72, -0.56), (-0.03, 0.72, -0.56)],
    ]).paint("mapleOrange")
    for i in range(3):
        m.box(0.11, 0.5 - i * 0.06, 0.05).tilt(x=-26).at(0, 0.06, 0.16 - i * 0.22).paint("fenRoot")


@model("lw-midstream", GROUP, variants=3, sits="water")
def midstream(m, v):
    """What one had better not run into: a rock, a stump with its roots up, or two posts of an old bridge. White water before it."""
    if v == 0:
        m.rock(0.95, 0.16).scale(1.15, 0.95, 1).at(0, -0.15, 0).paint("rock")
        m.rock(0.5, 0.16).at(0.75, -0.1, 0.45).paint("rockDark")
        m.lathe([(0.5, 0), (0.36, 0.1), (0.05, 0.14)], 7).at(-0.1, 0.62, 0).paint("ruinMossTop")
    elif v == 1:
        m.cylinder(0.55, 1.1, 8, top=0.42).at(0, -0.4, 0).paint("bootLeather")
        m.cylinder(0.4, 0.05, 8).at(0, 0.7, 0).paint("ivoryLight")
        for i in range(5):
            a = i * math.tau / 5
            m.box(0.16, 0.95, 0.16).tilt(z=62).turn(i * 72 + 10).at(0.45 * math.cos(a), -0.1, 0.45 * math.sin(a)).paint("plankDark")
    else:
        for x, tall in ((-0.5, 1.5), (0.45, 1.1)):
            m.box(0.34, tall + 0.4, 0.34).tilt(z=x * 12).at(x, -0.4, 0).paint("bootLeatherLight")
            m.box(0.38, 0.12, 0.38).tilt(z=x * 12).at(x, tall - 0.12, 0).paint("ruinMossTop")
        m.box(1.7, 0.16, 0.2).tilt(z=-12).at(0, 0.62, 0.18).paint("plankDark")
    # The river comes from -z, and breaks on it.
    for s in (-1, 1):
        m.box(0.24, 0.12, 1.5).turn(s * 34).at(s * 0.75, 0, -0.75).paint("choirFoam")
        m.box(0.18, 0.08, 1.1).turn(s * 20).at(s * 1.25, 0, 0.35).paint("choirWet")


@model("lw-quick", GROUP, sits="water")
def quick(m, v):
    """Three arrows of white water, one behind another, the way the river is quickest."""
    for i in range(3):
        z = (i - 1) * 1.7
        for s in (-1, 1):
            m.box(0.36, 0.06, 1.25).turn(s * -42).at(s * 0.42, 0.02, z).paint("choirFoam")


@model("lw-fry", GROUP, variants=2, sits="joint")
def fry(m, v):
    """One of the small ones, in a hurry."""
    m.loft([_plate(0.34, 0.03, -0.03, 0.03), _plate(0.1, 0.09, -0.12, 0.13), _plate(-0.24, 0.03, -0.03, 0.05)]).paint(("fishSilver", "coralYellow")[v])
    m.loft([_plate(-0.2, 0.02, 0, 0.03), _plate(-0.42, 0.02, -0.15, 0.18)]).paint(("choirFoam", "mapleOrange")[v])
    for s in (-1, 1):
        m.box(0.03, 0.06, 0.06).at(s * 0.09, 0.01, 0.18).paint("eye")


@model("lw-foam", GROUP, variants=2, sits="water")
def foam(m, v):
    """A streak of foam that goes by."""
    m.box(0.12, 0.05, (1.5, 0.9)[v]).at(0, 0, 0).paint("choirFoam")
    m.box(0.1, 0.05, 0.6).at(0.2, 0, -0.5).paint("choirWet")
