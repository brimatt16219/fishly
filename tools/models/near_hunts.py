"""
The great fish of the four hunts for the first days (task 5.30), in the pieces
the page moves them with (apps/client/src/hunts), and what they leave with
whoever has met them often.

As in hunts.py, everything of a beast is in metres as drawn, each piece about its
own joint, head end at +z. What is painted for `flame` gives off light.

- Old Douse is a ray: its body, a wing, and a tail with a wick at its end; and
  the old lamps on the quay, dark and lit.
- The Odd Guest is a ball with a hat, a fin, and what it has packed: its hat,
  its suitcase, the knob of a lid, and an umbrella.
- The Stairgoer is a head with a stair on it, and an arm.
- Nobody's Ship is the ship down to its rail, the jaw that is its hull, the
  mouth between them, a fin, and a tail.
"""

import math

from character import TOP, cloth, hat, second
from far_hunts import bar
from hunts import piece, ring
from kit import model


# --- Old Douse ----------------------------------------------------------------------------


@piece("douse-body")
def douse_body(m, v):
    """The middle of a ray, black as a cellar, with two small eyes that have seen a light."""
    m.loft([ring(2.1, 0.35, 0.1, low=0.08), ring(1.6, 0.95, 0.24, low=0.14), ring(0.7, 1.35, 0.42, low=0.18), ring(-0.6, 1.25, 0.4, low=0.18), ring(-1.7, 0.55, 0.22, low=0.12), ring(-2.1, 0.16, 0.12, low=0.08)]).paint("voidBlack")
    # Its back, a shade lighter, so that one sees it lie there at all.
    m.loft([ring(1.35, 0.5, 0.33, low=0.05), ring(0.5, 0.85, 0.5, low=0.05), ring(-0.7, 0.75, 0.47, low=0.05), ring(-1.6, 0.25, 0.27, low=0.05)]).paint("nightDeep")
    for s in (-1, 1):
        m.ball(0.2, 1).at(s * 0.52, 0.4, 1.12).paint("nightDeep")
        m.ball(0.13, 1).at(s * 0.56, 0.5, 1.22).paint("lantern").use("flame")
        # Brows: it was asleep a moment ago.
        m.box(0.36, 0.08, 0.16).turn(s * 16).tilt(z=s * 14).at(s * 0.55, 0.56, 1.24).paint("voidBlack")
    # Lips, pursed to blow.
    m.lathe([(0.1, 0), (0.24, 0.03), (0.24, 0.15), (0.1, 0.18)], 9).tilt(x=78).at(0, 0.16, 2.02).paint("glimCapDark")


@piece("douse-wing")
def douse_wing(m, v):
    """Its right wing, about where that joins the body."""
    row = lambda x, front, back, y, thick: [(x, y, front), (x, y + thick, (front + back) * 0.5 + 0.2), (x, y, back), (x, y - thick * 0.5, (front + back) * 0.5)]
    m.loft([row(-0.3, 1.5, -1.6, 0.1, 0.26), row(0.6, 1.15, -1.45, 0.14, 0.18), row(1.5, 0.45, -1.1, 0.16, 0.1), row(2.25, -0.35, -0.95, 0.1, 0.04)]).paint("voidBlack")
    # A hem, frayed like an old blanket's.
    for i, (x, z) in enumerate(((0.25, -1.55), (0.8, -1.42), (1.35, -1.2), (1.85, -1.02))):
        m.pyramid(0.34, 0.4, 0.07).tilt(x=-96).at(x, 0.13, z).paint("glimCapDark" if i % 2 else "nightDeep")
    bar(m, (0.4, 0.3, 0.75), (1.9, 0.19, -0.45), 0.09, "glimCapDark", end=0.05)


@piece("douse-tail")
def douse_tail(m, v):
    """A tail like a wick, with an ember in it that it has never quite put out."""
    m.loft([ring(0.1, 0.15, 0.12), ring(-1.3, 0.09, 0.08), ring(-2.6, 0.06, 0.06)]).paint("voidBlack")
    m.box(0.15, 0.15, 0.22).at(0, -0.07, -2.68).paint("emberPetal").use("flame")
    m.box(0.09, 0.09, 0.14).at(0, -0.04, -2.84).paint("emberGold").use("flame")


@piece("douse-lamp", 2)
def douse_lamp(m, v):
    """An old lamp on a crooked post at the edge of the quay, dark, and lit."""
    m.box(0.13, 1.25, 0.13).tilt(z=3).at(0, 0, 0).paint("post")
    m.box(0.24, 0.1, 0.24).at(0, 0, 0).paint("plankDark")
    m.box(0.34, 0.07, 0.34).at(-0.06, 1.24, 0).paint("bronzeDark")
    for x in (-0.13, 0.13):
        for z in (-0.13, 0.13):
            m.box(0.04, 0.34, 0.04).at(x - 0.06, 1.3, z).paint("bronze")
    if v:
        m.box(0.22, 0.32, 0.22).at(-0.06, 1.31, 0).paint("windowLit").use("flame")
        m.box(0.12, 0.2, 0.24).at(-0.06, 1.35, 0).paint("sparkWhite").use("flame")
    else:
        m.box(0.22, 0.32, 0.22).at(-0.06, 1.31, 0).paint("lanternUnlit")
        m.box(0.03, 0.12, 0.03).at(-0.06, 1.32, 0.11).paint("eye")
    m.loft([[(-0.28, 1.64, -0.22), (0.16, 1.64, -0.22), (0.16, 1.64, 0.22), (-0.28, 1.64, 0.22)], [(-0.12, 1.82, -0.06), (0, 1.82, -0.06), (0, 1.82, 0.06), (-0.12, 1.82, 0.06)]]).paint("bronzeDark")
    m.box(0.05, 0.08, 0.05).at(-0.06, 1.8, 0).paint("brass")


# --- The Odd Guest ------------------------------------------------------------------------


@piece("guest-body")
def guest_body(m, v):
    """Round, orange, and dressed for travelling: a rug about its middle, a collar and a tie."""
    m.loft([ring(1.12, 0.3, 0.28, 10), ring(0.95, 0.72, 0.66, 10), ring(0.45, 1.12, 1.02, 10), ring(-0.2, 1.2, 1.1, 10), ring(-0.75, 0.88, 0.82, 10), ring(-1.15, 0.34, 0.36, 10)]).paint("coralOrange")
    m.loft([ring(-0.1, 1.24, 1.14, 10), ring(-0.62, 1.04, 0.96, 10)]).paint("feltBlue")
    m.loft([ring(-0.28, 1.27, 1.17, 10), ring(-0.4, 1.22, 1.12, 10)]).paint("brass")
    for s in (-1, 1):
        m.ball(0.23, 1).at(s * 0.46, 0.4, 0.86).paint("sparkWhite")
        m.box(0.13, 0.16, 0.1).at(s * 0.47, 0.32, 1.04).paint("eye")
        # Spectacles, so as to miss nothing.
        m.lathe([(0.24, 0), (0.28, 0.04), (0.24, 0.08)], 9).tilt(x=78).at(s * 0.47, 0.4, 1.0).paint("sunGold")
        m.pyramid(0.36, 0.26, 0.1).tilt(z=s * 118).at(s * 0.12, -0.42, 1.0).paint("paintWhite")
        m.ball(0.12, 1).at(s * 0.78, 0.12, 0.88).paint("coralPink")
    m.box(0.22, 0.05, 0.08).at(0, 0.42, 1.1).paint("sunGold")
    # A smile that hopes that it is the right one.
    m.box(0.42, 0.08, 0.08).at(0, -0.12, 1.1).paint("dyeShade")
    for s in (-1, 1):
        m.box(0.08, 0.14, 0.08).at(s * 0.23, -0.1, 1.08).paint("dyeShade")
    m.pyramid(0.18, 0.5, 0.08).tilt(x=180).at(0, -0.42, 1.08).paint("feltRed")
    # A tail that is no use whatever for swimming.
    m.loft([[(-0.06, -0.12, -1.05), (0.06, -0.12, -1.05), (0.06, 0.16, -1.05), (-0.06, 0.16, -1.05)], [(-0.05, -0.42, -1.75), (0.05, -0.42, -1.75), (0.05, 0.5, -1.75), (-0.05, 0.5, -1.75)]]).paint("tentOrangeDark")


@piece("guest-fin")
def guest_fin(m, v):
    """Its right fin, held out a little, in case somebody wants to shake it."""
    flat = lambda x, z, d: [(x, 0, z), (x, 0.12, z - d * 0.5), (x, 0, z - d)]
    m.loft([flat(-0.1, 0.2, 0.4), flat(0.35, 0.3, 0.62), flat(0.65, 0.12, 0.4)]).paint("tentOrangeDark")


@piece("guest-hat")
def guest_hat(m, v):
    """A bowler. The joint is where it sits on the head."""
    m.lathe([(0.3, 0.02), (0.66, 0), (0.7, 0.07), (0.42, 0.1), (0.42, 0.38), (0.3, 0.52), (0, 0.56)], 10).paint("clothNavy")
    m.lathe([(0.43, 0.09), (0.45, 0.13), (0.44, 0.19), (0.42, 0.2)], 10).paint("feltRed")


@piece("guest-case")
def guest_case(m, v):
    """The suitcase, with a label from everywhere."""
    m.box(1.0, 0.7, 0.36).at(0, 0, 0).paint("bootLeather")
    for x in (-0.3, 0.3):
        m.box(0.1, 0.72, 0.39).at(x, 0, 0).paint("bootLeatherDark")
        m.box(0.12, 0.1, 0.43).at(x, 0.42, 0).paint("brass")
    for x in (-0.13, 0.13):
        m.box(0.05, 0.12, 0.06).at(x, 0.7, 0).paint("bootLeatherDark")
    m.box(0.32, 0.06, 0.07).at(0, 0.8, 0).paint("bootLeatherDark")
    for x, y, w, h, c in ((-0.02, 0.14, 0.26, 0.18, "clothTeal"), (0.06, 0.4, 0.2, 0.16, "coralYellow"), (-0.42, 0.3, 0.12, 0.2, "paintWhite")):
        m.box(w, h, 0.02).at(x, y, 0.19).paint(c)


@piece("guest-lid")
def guest_lid(m, v):
    """What it holds over itself at Kettle Rock: a lid, a little small for the pool and rather proud of its knob."""
    m.lathe([(0, 0), (1.9, 0), (2.0, 0.08), (1.9, 0.18), (1.1, 0.42), (0, 0.5)], 14).paint("bronze")
    m.lathe([(1.12, 0.4), (1.16, 0.46), (1.02, 0.49)], 14).paint("bronzeDark")
    m.cylinder(0.1, 0.16, 7).at(0, 0.48, 0).paint("bronzeDark")
    m.ball(0.22, 1).at(0, 0.76, 0).paint("post")


@piece("guest-umbrella")
def guest_umbrella(m, v):
    """An umbrella, borrowed. The joint is at its grip."""
    m.cylinder(0.04, 1.5, 6).paint("post")
    for i in range(8):
        a, b = i / 8 * math.tau, (i + 1) / 8 * math.tau
        rim = lambda t, r, y: (math.sin(t) * r, y, math.cos(t) * r)
        m.loft([[rim(a, 1.05, 1.12), rim(b, 1.05, 1.12), rim((a + b) / 2, 0.95, 1.06)], [rim(a, 0.62, 1.42), rim(b, 0.62, 1.42), rim((a + b) / 2, 0.58, 1.38)], [rim(a, 0.05, 1.56), rim(b, 0.05, 1.56), rim((a + b) / 2, 0.04, 1.5)]]).paint("parasolRed" if i % 2 else "paintWhite")
    m.pyramid(0.08, 0.16, 0.08).at(0, 1.55, 0).paint("brass")


# --- The Stairgoer ------------------------------------------------------------------------


@piece("goer-head")
def goer_head(m, v):
    """An octopus' head, on which the stair of the sleeping god has gone on by itself: nine steps, round and up."""
    m.lathe([(1.0, -0.5), (1.45, -0.1), (1.3, 0.45), (1.38, 1.0), (1.15, 1.6), (0.7, 1.95), (0, 2.05)], 9).paint("coralMagenta")
    for x, y, z in ((1.05, 1.15, 0.6), (-1.0, 1.35, 0.5), (-1.15, 0.75, -0.5), (0.4, 1.4, -1.05)):
        m.ball(0.17, 1).at(x, y, z).paint("blossom")
    for s in (-1, 1):
        # Eyes that are already at the top.
        m.ball(0.34, 1).at(s * 0.62, 0.86, 1.02).paint("coralMagenta")
        m.ball(0.25, 1).at(s * 0.65, 0.96, 1.2).paint("coralYellow")
        m.box(0.3, 0.09, 0.07).tilt(x=-20).at(s * 0.66, 1.02, 1.42).paint("eye")
    m.lathe([(0.09, 0), (0.17, 0.03), (0.09, 0.09)], 8).tilt(x=70).at(0, 0.38, 1.3).paint("coralDark")
    for i in range(9):
        a = i / 9 * math.tau * 1.1 + 0.4
        out = 0.95 - i * 0.055
        x, z = math.sin(a) * out, math.cos(a) * out
        # Each step stands on ivory down to the head.
        foot = 1.35 + i * 0.04
        top = 1.72 + i * 0.17
        m.box(0.62, top - foot, 0.44).turn(math.degrees(a)).at(x, foot, z).paint("ivoryShade" if i % 2 else "ivoryDark")
        m.box(0.7, 0.08, 0.5).turn(math.degrees(a)).at(x, top, z).paint("ivoryLight")
    m.cylinder(0.2, 1.4, 7, top=0.14).at(0, 1.9, 0).paint("ivory")
    m.ball(0.2, 1).at(0, 3.42, 0).paint("sunGold").use("flame")


@piece("goer-arm", 2)
def goer_arm(m, v):
    """One of its eight arms, out from the head at +z: at rest, and holding on to a rim above it."""
    path = ((0, 0, 0.4), (0, -0.22, 1.2), (0, -0.2, 1.9), (0, 0.02, 2.5), (0, 0.4, 2.8), (0, 0.66, 2.62)) if not v else ((0, 0, 0.4), (0, 0.18, 1.0), (0, 0.75, 1.55), (0, 1.35, 2.0), (0, 1.6, 2.55), (0, 1.4, 2.95))
    thick = (0.5, 0.42, 0.34, 0.26, 0.19, 0.1)
    for i in range(5):
        bar(m, path[i], path[i + 1], thick[i], "coralMagenta", end=thick[i + 1])
    # Suckers along the lower side.
    for i in range(4):
        (x, y, z), (_, y2, z2) = path[i], path[i + 1]
        m.box(thick[i] * 0.5, 0.06, 0.22).at(x, (y + y2) / 2 - thick[i] * 0.5 - 0.02, (z + z2) / 2).paint("blossomLight")


# --- Nobody's Ship ------------------------------------------------------------------------


# From its middle back to the hinge at its stern, from which it is measured here.
ABAFT = -5.6


def deck(z, half, low, high):
    """An outline of the ship across: straight sides that lean out."""
    return [(-half * 0.86, low, z), (-half, high, z), (half, high, z), (half * 0.86, low, z)]


@piece("ship-upper")
def ship_upper(m, v):
    """All of a galleon that shows over the water, about its middle, bow at +z; it is hinged at the stern. It is all skin."""
    with m.group() as whole:
        m.loft([deck(0, 1.7, 0, 1.5), deck(2.2, 2.35, 0, 1.15), deck(6.2, 2.5, 0, 1.05), deck(9.2, 1.7, 0, 1.25), deck(11.2, 0.3, 0.1, 1.7)]).paint("wreckHull")
        for s in (-1, 1):
            for a, b in (((2.05, 0.6, 0.4), (2.42, 0.6, 4)), ((2.45, 0.6, 4), (2.42, 0.6, 6.4))):
                bar(m, (s * a[0], a[1], a[2]), (s * b[0], b[1], b[2]), 0.15, "wreckHullTop")
        # The deck, and the house at the stern, whose two windows are its eyes.
        m.loft([deck(2.3, 2.15, 1.0, 1.18), deck(6.2, 2.3, 0.9, 1.08), deck(9.2, 1.5, 1.0, 1.28)]).paint("wreckDeckDark")
        m.box(3.3, 1.35, 2.2).at(0, 1.35, 1.1).paint("wreckHullTop")
        m.box(3.7, 0.16, 2.6).at(0, 2.66, 1.1).paint("wreckTar")
        for s in (-1, 1):
            m.box(0.72, 0.62, 0.08).at(s * 0.85, 1.72, 2.2).paint("lantern").use("flame")
            m.box(0.2, 0.42, 0.06).at(s * 0.76, 1.82, 2.26).paint("eye")
            # Lids, half down.
            m.box(0.84, 0.24, 0.16).at(s * 0.85, 2.16, 2.24).paint("wreckTar")
        # Masts that are spines, and sails that are fins.
        for z, tall, wide in ((4.4, 5.6, 1.75), (7.8, 4.4, 1.35)):
            m.cylinder(0.17, tall, 5, top=0.07).at(0, 1.0, z).paint("boneOldDark")
            for k, y in enumerate((tall * 0.52, tall * 0.86)):
                w = wide * (1 - k * 0.35)
                bar(m, (-w, y, z), (w, y, z), 0.11, "boneOldDark", end=0.07)
                m.loft([[(-w * 0.94, y - 0.06, z + 0.02), (0, y - 0.06, z + 0.24), (w * 0.94, y - 0.06, z + 0.02)], [(-w, y - tall * 0.3, z + 0.12), (0, y - tall * 0.24, z + 0.42), (w, y - tall * 0.34, z + 0.12)]]).paint("fenStoneTop")
        # The lamp over the bow, on the stalk that no ship has.
        for a, b in (((0, 1.5, 10.4), (0, 3.1, 10.9)), ((0, 3.1, 10.9), (0, 3.9, 11.9)), ((0, 3.9, 11.9), (0, 3.5, 12.6))):
            bar(m, a, b, 0.13, "weedDark", end=0.1)
        m.ball(0.34, 1).at(0, 3.15, 12.65).paint("lampPaper").use("flame")
        # The man at the rail. He is very well done, from in front.
        m.box(0.34, 0.62, 0.24).at(1.7, 1.1, 6.6).paint("clothNavy")
        m.ball(0.17, 1).at(1.7, 1.72, 6.6).paint("ivoryCool")
        m.cylinder(0.24, 0.05, 6).at(1.7, 1.98, 6.6).paint("wreckTar")
        m.cylinder(0.14, 0.14, 6).at(1.7, 2.02, 6.6).paint("wreckTar")
        # A bell, where a bell belongs.
        m.lathe([(0.24, 0), (0.16, 0.14), (0, 0.34)], 6).at(0, 1.6, 9.0).paint("sunGold")
        for z in (3.8, 6.1, 8.4):
            for s in (-1, 1):
                m.box(0.09, 0.42, 0.09).at(s * (2.3 if z < 8 else 1.9), 1.02, z).paint("boneOldDark")
        # The upper row of teeth, under the bow.
        for i in range(5):
            for s in (-1, 1):
                z = 4.2 + i * 1.35
                half = 2.05 if z < 7.5 else 2.05 - (z - 7.5) * 0.42
                m.pyramid(0.34, 0.6, 0.3).tilt(x=180).at(s * half, 0.06, z).paint("boneOld")
    whole.at(0, 0, ABAFT)


@piece("ship-lower")
def ship_lower(m, v):
    """The hull under water, which is its lower jaw, hinged there too."""
    with m.group() as whole:
        m.loft([deck(-0.4, 1.4, -1.3, 0), deck(2.2, 2.0, -1.7, 0), deck(6.2, 2.2, -1.5, 0), deck(9.2, 1.45, -1.0, 0), deck(10.9, 0.3, -0.3, 0)]).paint("wreckTar")
        m.loft([deck(3.0, 1.75, -0.3, 0.05), deck(6.2, 1.95, -0.3, 0.05), deck(9.0, 1.25, -0.3, 0.05)]).paint("coralRed")
        # A tongue like a gangway: it would like people to come aboard.
        m.loft([deck(3.0, 0.7, 0, 0.16), deck(7.0, 0.8, 0, 0.18), deck(9.0, 0.6, 0, 0.12)]).paint("coralPink")
        for i in range(5):
            for s in (-1, 1):
                z = 4.8 + i * 1.15
                half = 2.0 if z < 7.5 else 2.0 - (z - 7.5) * 0.42
                m.pyramid(0.32, 0.55, 0.28).at(s * half, -0.05, z).paint("boneOld")
    whole.at(0, 0, ABAFT)


@piece("ship-glow")
def ship_glow(m, v):
    """The light far back in its throat."""
    m.ball(0.85, 1).scale(1.4, 0.8, 0.6).at(0, 0.25, 2.9).paint("emberGold").use("flame")
    m.ball(0.5, 1).scale(1.4, 0.8, 0.6).at(0, 0.3, 3.3).paint("sparkWhite").use("flame")


@piece("ship-tail")
def ship_tail(m, v):
    """A rudder that turns out to be a tail, about where it joins the stern."""
    side = lambda z, low, high, half: [(-half, low, z), (-half, high, z), (half, high, z), (half, low, z)]
    m.loft([side(0.2, -0.9, 0.7, 0.4), side(-1.2, -0.7, 0.6, 0.22), side(-2.1, -1.5, 1.7, 0.1)]).paint("wreckHull")
    for y in (-1.1, -0.3, 0.5, 1.3):
        bar(m, (0, y * 0.45, -1.2), (0, y, -2.35), 0.14, "boneOldDark", end=0.08)


# --- What is given to whoever has met them often ------------------------------------------


@model("bobber-last-lamp", "bobbers", variants=2, sits="water")
def last_lamp(m, v):
    """A lamp no bigger than a plum, on a cork. A bite blows it out."""
    m.lathe([(0.08, -0.1), (0.17, -0.02), (0.17, 0.05), (0.1, 0.09)], 9).paint("crate")
    m.cylinder(0.09, 0.03, 8).at(0, 0.08, 0).paint("bronzeDark")
    if v:
        m.cylinder(0.075, 0.13, 7).at(0, 0.11, 0).paint("lanternUnlit")
        m.ball(0.035, 1).at(0.02, 0.4, 0).paint("nightViolet")
    else:
        m.cylinder(0.075, 0.13, 7).at(0, 0.11, 0).paint("windowLit").use("flame")
    m.lathe([(0.11, 0.24), (0.07, 0.3), (0, 0.33)], 8).paint("bronzeDark")


@model("bobber-visiting-card", "bobbers", variants=2, sits="water")
def visiting_card(m, v):
    """A card that stands in a slit float, and a hat that is raised at a bite."""
    m.lathe([(0.06, -0.1), (0.17, -0.03), (0.17, 0.04), (0.08, 0.08)], 9).paint("coralOrange")
    m.box(0.26, 0.17, 0.02).at(0, 0.06, 0).paint("paintWhite")
    m.box(0.16, 0.025, 0.025).at(0, 0.15, 0).paint("feltBlue")
    m.box(0.1, 0.02, 0.025).at(0, 0.1, 0).paint("feltRed")
    m.lathe([(0.12, 0), (0.13, 0.015), (0.08, 0.02), (0.08, 0.08), (0, 0.1)], 8).at(0, 0.34 if v else 0.23, 0).paint("clothNavy")


@model("bobber-one-more-step", "bobbers", variants=2, sits="water")
def one_more_step(m, v):
    """A small stair round a post, with one step more at a bite."""
    m.lathe([(0.08, -0.1), (0.18, -0.02), (0.15, 0.05), (0, 0.07)], 9).paint("coralMagenta")
    m.cylinder(0.03, 0.34, 6).at(0, 0.05, 0).paint("ivory")
    for i in range(6 if v else 5):
        a = i * 58
        t = math.radians(a)
        m.box(0.1, 0.03, 0.09).turn(a).at(math.sin(t) * 0.07, 0.08 + i * 0.055, math.cos(t) * 0.07).paint("ivoryLight")
    m.ball(0.04, 1).at(0, 0.42, 0).paint("sunGold").use("flame")


@model("bobber-man-at-the-rail", "bobbers", variants=2, sits="water")
def man_at_the_rail(m, v):
    """A bit of rail with somebody at it. At a bite the lamp beside him lights."""
    m.loft([[(-0.17, -0.09, -0.08), (0.17, -0.09, -0.08), (0.19, 0.03, -0.09), (-0.19, 0.03, -0.09)], [(-0.17, -0.09, 0.08), (0.17, -0.09, 0.08), (0.19, 0.03, 0.09), (-0.19, 0.03, 0.09)]]).paint("wreckHull")
    m.box(0.1, 0.16, 0.07).at(-0.04, 0.03, 0).paint("clothNavy")
    m.ball(0.045, 1).at(-0.04, 0.18, 0).paint("ivoryCool")
    m.cylinder(0.065, 0.02, 7).at(-0.04, 0.26, 0).paint("wreckTar")
    m.cylinder(0.04, 0.05, 7).at(-0.04, 0.27, 0).paint("wreckTar")
    m.box(0.36, 0.025, 0.025).at(0, 0.12, 0.08).paint("boneOldDark")
    for x in (-0.16, 0.16):
        m.box(0.025, 0.1, 0.025).at(x, 0.03, 0.08).paint("boneOldDark")
    m.box(0.02, 0.26, 0.02).at(0.12, 0.03, -0.03).paint("boneOldDark")
    lamp = m.ball(0.05, 1).at(0.12, 0.32, -0.03)
    lamp.paint("lantern").use("flame") if v else lamp.paint("lanternUnlit")


@model("decor-packed-suitcase", "aquarium")
def packed_suitcase(m, v):
    """The suitcase, open. In it lies a smaller suitcase."""
    m.box(0.9, 0.28, 0.6).at(0, 0, 0).paint("bootLeather")
    m.box(0.78, 0.04, 0.48).at(0, 0.27, 0).paint("blossomLight")
    for x in (-0.28, 0.28):
        m.box(0.09, 0.29, 0.62).at(x, 0, 0).paint("bootLeatherDark")
    with m.group() as lid:
        m.box(0.9, 0.6, 0.12).paint("bootLeather")
        m.box(0.78, 0.48, 0.03).at(0, 0.06, 0.06).paint("blossomLight")
        m.box(0.2, 0.14, 0.02).at(-0.18, 0.24, 0.08).paint("clothTeal")
        m.box(0.16, 0.16, 0.02).at(0.16, 0.3, 0.08).paint("coralYellow")
    lid.tilt(x=-14).at(0, 0.27, -0.28)
    m.box(0.42, 0.18, 0.26).turn(12).at(-0.08, 0.3, 0.04).paint("bootLeatherLight")
    m.box(0.12, 0.04, 0.04).turn(12).at(-0.08, 0.48, 0.04).paint("bootLeatherDark")
    m.lathe([(0.17, 0), (0.18, 0.02), (0.11, 0.03), (0.11, 0.13), (0, 0.16)], 9).at(0.27, 0.3, 0.08).paint("clothNavy")


@model("decor-bottled-ship", "aquarium")
def bottled_ship(m, v):
    """A very large bottle on its side, with a ship in it. Somebody is at the rail."""
    for x in (-0.42, 0.36):
        m.box(0.12, 0.16, 0.62).at(x, 0, 0).paint("bogWood")
    # Arches of glass and no wall between them, for what is inside to be seen.
    for x, r in ((-0.24, 0.42), (0.28, 0.42), (0.6, 0.3)):
        on = [(x, 0.52 + r * math.sin(math.radians(t)), r * math.cos(math.radians(t))) for t in (-35, 10, 60, 120, 170, 215)]
        for a, b in zip(on, on[1:]):
            bar(m, a, b, 0.045, "glassPale")
    m.lathe([(0, 0), (0.36, 0), (0.3, 0.04), (0, 0.04)], 12).tilt(z=90).at(-0.72, 0.52, 0).paint("glassGreen")
    m.cylinder(0.12, 0.24, 9).tilt(z=-90).at(0.64, 0.52, 0).paint("glassPale")
    m.cylinder(0.1, 0.12, 8).tilt(z=-90).at(0.86, 0.52, 0).paint("crate")
    m.box(1.1, 0.12, 0.6).at(-0.08, 0.2, 0).paint("deepWater")
    side = lambda x, half, low, high: [(x, low, -half), (x, high, -half * 1.15), (x, high, half * 1.15), (x, low, half)]
    m.loft([side(-0.5, 0.1, 0.3, 0.54), side(-0.1, 0.15, 0.28, 0.44), side(0.25, 0.1, 0.3, 0.46), side(0.42, 0.02, 0.38, 0.54)]).paint("wreckHull")
    for x, tall in ((-0.2, 0.4), (0.12, 0.32)):
        m.box(0.025, tall, 0.025).at(x, 0.44, 0).paint("boneOldDark")
        m.box(0.02, tall * 0.5, 0.26).at(x + 0.02, 0.44 + tall * 0.35, 0).paint("fenStoneTop")
    m.box(0.04, 0.09, 0.04).at(-0.02, 0.44, 0.13).paint("clothNavy")
    m.box(0.04, 0.05, 0.04).at(0.4, 0.62, 0).paint("lantern").use("flame")


@hat("snuffer")
def hat_snuffer(m, v):
    """A candle snuffer the size of a head, with its handle, and a curl of smoke that has got out."""
    cloth(m.lathe([(0.3, -0.08), (0.33, -0.05), (0.3, 0.02), (0.16, 0.3), (0.07, 0.42), (0, 0.44)], 10).at(0, TOP, 0), "bronzeDark")
    second(m.lathe([(0.31, -0.06), (0.345, -0.03), (0.31, 0.01)], 10).at(0, TOP, 0), "brass")
    second(m.lathe([(0.03, 0), (0.075, 0.03), (0.03, 0.07)], 8).at(0, TOP + 0.42, 0), "brass")
    for a, b in (((0.2, 0.2, -0.05), (0.42, 0.26, -0.12)), ((0.42, 0.26, -0.12), (0.52, 0.16, -0.16))):
        bar(m, (a[0], TOP + a[1], a[2]), (b[0], TOP + b[1], b[2]), 0.045, "brass")
    for x, y, r in ((0.03, 0.48, 0.045), (-0.03, 0.56, 0.035), (0.02, 0.64, 0.025)):
        m.ball(r, 1).at(x, TOP + y, 0).paint("cloudShade")


@hat("staircrown")
def hat_staircrown(m, v):
    """A crown whose points are steps, each a little higher than the last, once round."""
    second(m.lathe([(0.25, 0), (0.29, 0.01), (0.29, 0.07), (0.25, 0.07)], 10).at(0, TOP - 0.02, 0), "ivoryDark")
    for i in range(8):
        a = i / 8 * math.tau + 0.5
        tall = 0.08 + i * 0.045
        m.box(0.2, tall, 0.11).turn(math.degrees(a)).at(math.sin(a) * 0.245, TOP + 0.03, math.cos(a) * 0.245).paint("ivoryShade" if i % 2 else "ivory")
        cloth(m.box(0.215, 0.03, 0.125).turn(math.degrees(a)).at(math.sin(a) * 0.245, TOP + 0.03 + tall, math.cos(a) * 0.245), "coralMagenta")
