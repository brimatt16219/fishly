"""
The Corks (task 5.123.4), the layer under the Half-Pint between the Green and the Snow, seen
from above through her round window: the floats of a giants' net, as big as carts, the net they
are tied to, and what the giants have left on it. With them the side tunnel in the Snow that
says NOT THIS WAY. What stands where is in packages/content/src/halfPintCorks.ts; the page
makes the corks nod as a bump goes by (apps/client/src/halfPint/PintCorks.ts).

Everything stands on the bed at y = 0, and a cork nods about the foot of its rope.
"""

import math

from place_half_pint_deep import deep

ROPE, ROPE_DARK = "woodPale", "crate"


def between(m, a, b, thick, colour, sides=5):
    """A rope from one spot to another, as a loft of small rings across it."""
    (ax, ay, az), (bx, by, bz) = a, b
    long = math.hypot(bx - ax, bz - az) or 0.001
    px, pz = -(bz - az) / long * thick, (bx - ax) / long * thick
    m.loft([
        [(x + px, y, z + pz), (x, y + thick * 1.4, z), (x - px, y, z - pz), (x, y - thick * 0.6, z)]
        for x, y, z in (a, b)
    ]).paint(colour)


@deep("deep-cork", 3)
def cork(m, v):
    """A cork as big as a cart, pulling upward on its rope. One has a number, one a gull, asleep, and one is patched."""
    m.box(0.16, 1.5, 0.16).paint(ROPE)
    m.cylinder(0.34, 0.14, 7).at(0, 0.02, 0).paint(ROPE_DARK)
    body = ("mapleOrange", "coralOrange", "mapleOrange")[v]
    m.lathe([(0.8, 1.35), (1.16, 1.55), (1.24, 2.1), (1.16, 2.65), (0.84, 2.86)], 11).paint(body)
    m.cylinder(0.84, 0.05, 11).at(0, 2.85, 0).paint("mapleGold")
    # The rope goes round its waist and through its middle.
    m.lathe([(1.25, 1.98), (1.33, 2.1), (1.25, 2.22)], 11).paint(ROPE)
    m.cylinder(0.3, 0.12, 8).at(0, 2.88, 0).paint(ROPE_DARK)
    m.cylinder(0.17, 0.2, 6).at(0, 2.9, 0).paint(ROPE)
    # The holes that every cork has.
    for k in range(6):
        a = k * 2.4 + v
        m.box(0.17, 0.03, 0.11).turn(k * 40).at(math.cos(a) * 0.58, 2.895, math.sin(a) * 0.58).paint("crateDark")
    if v == 0:
        for x in (-0.12, 0.12):
            m.box(0.09, 0.03, 0.5).at(x - 0.02, 2.9, 0.56).paint("paintWhite")
    elif v == 1:
        # Somebody painted a band on it, so as to find it again.
        m.lathe([(1.21, 2.34), (1.2, 2.5)], 11).paint("paintWhite")
        m.box(0.34, 0.24, 0.58).at(0.42, 2.88, -0.42).paint("wreckDeckDark")
    else:
        m.box(0.62, 0.05, 0.5).turn(24).at(-0.34, 2.88, 0.34).paint("canvas")
        for s in (-1, 1):
            m.box(0.06, 0.03, 0.42).turn(24).at(-0.34 + s * 0.2, 2.93, 0.34 - s * 0.09).paint("canvasRed")


@deep("deep-loose-cork")
def loose_cork(m, v):
    """One on its own, on its side: under it, which is now beside it, somebody has written a word."""
    with m.group() as whole:
        m.lathe([(0.8, -0.75), (1.16, -0.55), (1.24, 0), (1.16, 0.55), (0.84, 0.75)], 11).paint("coralOrange")
        m.cylinder(0.84, 0.05, 11).at(0, 0.74, 0).paint("mapleGold")
        for i, x in enumerate((-0.42, -0.14, 0.14, 0.42)):
            m.box(0.1, 0.05, 0.3 if i % 2 else 0.42).at(x, 0.79, 0).paint("clothNavy")
        m.box(0.7, 0.05, 0.07).at(0, 0.79, 0.32).paint("clothNavy")
    whole.tilt(x=62, z=8).at(0, 1.05, 0)
    between(m, (0.3, 0.1, -0.9), (1.7, 0.05, -1.7), 0.09, ROPE)
    m.box(0.5, 0.05, 0.16).turn(40).at(1.9, 0.02, -1.8).paint(ROPE_DARK)


@deep("deep-net-rope")
def net_rope(m, v):
    """Two metres of the head rope, along z: as thick as a leg, and laid of three."""
    for k in range(4):
        m.box(0.5, 0.3, 0.62).turn(24).at(0, 0, -0.75 + k * 0.5).paint(ROPE if k % 2 else "mapleGold")
    m.box(0.3, 0.36, 2.1).paint(ROPE_DARK)


@deep("deep-net-mesh", 2)
def net_mesh(m, v):
    """One mesh of the net with its knots, wide enough to drive through."""
    reach = (1.7, 1.3)[v]
    corners = [(0, reach), (reach * 1.15, 0), (0, -reach), (-reach * 1.15, 0)]
    for i in range(4):
        (ax, az), (bx, bz) = corners[i], corners[(i + 1) % 4]
        between(m, (ax, 0.1, az), (bx, 0.1, bz), 0.075, "choirWeedLight" if v else "weedGrey")
        m.ball(0.2, 1).at(ax, 0.1, az).paint(ROPE_DARK)
    if v == 0:
        # A thread that has come loose waves about.
        between(m, (0, 0.1, reach), (0.5, 0.7, reach + 0.7), 0.05, ROPE)


@deep("deep-net-weed", 2)
def net_weed(m, v):
    """What has grown on it since."""
    for k in range(5 - v):
        a = k * 2.3 + v
        x, z, h = math.cos(a) * 0.3, math.sin(a) * 0.3, 0.8 + (k % 3) * 0.3
        m.loft([[(x - 0.12, 0, z), (x + 0.12, 0, z), (x, 0, z + 0.05)],
                [(x * 2 - 0.1, h * 0.6, z * 2), (x * 2 + 0.1, h * 0.6, z * 2), (x * 2, h * 0.6, z * 2 + 0.05)],
                [(x * 3.4, h, z * 3.4)] * 3]).paint(("choirWeed", "poolTurquoise", "choirWeedLight")[k % 3]).use("leaves")
    if v:
        m.ball(0.24, 1).at(0.2, 0.05, 0.3).paint("coralLavender")


@deep("deep-net-hole")
def net_hole(m, v):
    """Where something went through the net: black water, frayed ends all round it, and one that is mended with a ribbon."""
    ring = [(math.cos(k / 12 * math.tau) * (3.4 + (k * 5 % 3) * 0.4), math.sin(k / 12 * math.tau) * (3.0 + (k * 7 % 3) * 0.4)) for k in range(12)]
    m.land([(x * 1.16, z * 1.16) for x, z in ring], 0.06, -0.3).paint("deepInk")
    m.land(ring, 0.1, -0.3).paint("voidBlack")
    for k, (x, z) in enumerate(ring):
        nx, nz = ring[(k + 1) % 12]
        between(m, (x * 1.12, 0.16, z * 1.12), (nx * 1.12, 0.16, nz * 1.12), 0.13, ROPE)
        m.ball(0.26, 1).at(x * 1.12, 0.16, z * 1.12).paint(ROPE_DARK)
        if k % 2 == 0:
            between(m, (x * 1.08, 0.2, z * 1.08), (x * 0.72, 0.5, z * 0.72), 0.08, "mapleGold")
    m.box(0.9, 0.16, 0.3).turn(30).at(ring[4][0] * 1.12, 0.36, ring[4][1] * 1.12).paint("canvasRed")
    m.box(0.3, 0.16, 0.9).turn(30).at(ring[4][0] * 1.12, 0.36, ring[4][1] * 1.12).paint("canvasRed")


@deep("deep-net-label")
def net_label(m, v):
    """A label sewn to the net, as large as a door, with lines of writing on it that are only strokes."""
    with m.group() as whole:
        m.box(4.6, 0.1, 2.7).paint("paintWhite")
        for z in (-1.28, 1.28):
            m.box(4.6, 0.04, 0.12).at(0, 0.1, z).paint("canvasRed")
        for z, words in ((-0.72, (0.7, 1.3, 1.0)), (-0.18, (1.2, 0.6, 0.9)), (0.36, (0.5, 0.8, 1.5))):
            x = -(sum(words) + 0.2 * (len(words) - 1)) / 2
            for w in words:
                m.box(w, 0.04, 0.24).at(x + w / 2, 0.1, z).paint("clothNavy")
                x += w + 0.2
        m.box(1.4, 0.04, 0.1).at(0.9, 0.1, 0.86).paint("canvasRed")
        for x in (-2.15, 2.15):
            for z in (-1.05, 1.05):
                m.box(0.36, 0.08, 0.36).turn(45).at(x, 0.1, z).paint(ROPE_DARK)
    whole.tilt(x=9).at(0, 0.3, 0)


@deep("deep-net-needle")
def net_needle(m, v):
    """The needle it was knotted with, as long as a boat, with the end of the twine still on it."""
    m.loft([
        [(-0.7, 0.05, -3.2), (0.7, 0.05, -3.2), (0.7, 0.35, -3.2), (-0.7, 0.35, -3.2)],
        [(-0.8, 0.05, 1.6), (0.8, 0.05, 1.6), (0.8, 0.35, 1.6), (-0.8, 0.35, 1.6)],
        [(-0.08, 0.05, 3.6), (0.08, 0.05, 3.6), (0.08, 0.35, 3.6), (-0.08, 0.35, 3.6)],
    ]).paint("boneOld")
    m.box(0.9, 0.06, 2.6).at(0, 0.34, 0.5).paint("deepInk")
    m.box(0.26, 0.12, 2.2).at(0, 0.34, 0.2).paint("boneOldShade")
    for k in range(5):
        m.box(1.7, 0.16, 0.24).turn(4 - k * 2).at(0, 0.3, -2.4 + k * 0.42).paint("canvasRed" if k % 2 else "coralRed")
    between(m, (0.8, 0.2, -2.2), (2.6, 0.1, -1.2), 0.08, "coralRed")
    between(m, (2.6, 0.1, -1.2), (3.3, 0.1, 0.9), 0.08, "coralRed")


@deep("deep-tunnel")
def tunnel(m, v):
    """
    A side tunnel in the Snow, open to +z: a brick mouth with warm light far within, and over
    it, painted large, NOT THIS WAY. Seen from above, the board leans back so that it is read.
    """
    m.land([(-2.6, -2.6), (2.6, -2.6), (3.1, 0.6), (2.2, 1.7), (-2.2, 1.7), (-3.1, 0.6)], 0.05, -0.3).paint("inkDark")
    m.box(3.0, 0.06, 2.4).at(0, 0.05, 0.3).paint("sunGold").use("lamp")
    m.box(2.2, 0.08, 1.5).at(0, 0.06, -0.1).paint("windowLit").use("lamp")
    for s in (-1, 1):
        for k in range(4):
            m.box(0.8, 0.52, 0.86).turn(k * 3).at(s * 1.95, k * 0.5, -0.2 + (k % 2) * 0.1).paint("foundryBrick" if (k + s) % 2 else "foundryBrickDark")
        m.box(1.0, 0.18, 1.1).at(s * 1.95, 2.0, -0.2).paint("snow")
    m.box(5.2, 0.56, 1.0).at(0, 2.0, -0.7).paint("foundryBrick")
    m.box(5.3, 0.16, 1.1).at(0, 2.5, -0.75).paint("snow")
    with m.group() as board:
        m.box(4.6, 0.12, 1.9).paint("paintWhite")
        for z in (-0.92, 0.92):
            m.box(4.7, 0.18, 0.12).at(0, 0, z).paint("canvasRed")
        for z, words in ((-0.42, (0.95, 1.2)), (0.36, (1.1, 0.95))):
            x = -(sum(words) + 0.26) / 2
            for w in words:
                n = round(w / 0.3)
                for i in range(n):
                    m.box(0.2, 0.06, 0.5 if i % 2 == 0 else 0.4).at(x + (i + 0.5) * w / n, 0.12, z).paint("canvasRed")
                x += w + 0.26
    board.tilt(x=28).at(0, 2.7, -1.2)
    m.lathe([(0.8, 0), (0.5, 0.4), (0.1, 0.6)], 8).at(-3.0, 0, 1.0).paint("snow")
    m.lathe([(0.9, 0), (0.5, 0.35), (0.1, 0.5)], 8).at(3.0, 0, 0.8).paint("snow")
    # A bucket, with a spade in it.
    m.cylinder(0.24, 0.46, 8, top=0.32).at(1.1, 0.05, 1.3).paint("paintRed")
    m.box(0.08, 0.9, 0.08).tilt(z=-14).at(1.2, 0.2, 1.3).paint(ROPE)
    m.light(0, 1.0, 0.8)


@deep("shut-ticket")
def ticket(m, v):
    """A ticket for a deck-chair, stuck upright in the sand, faded on the side to the sun."""
    with m.group() as whole:
        m.box(0.62, 0.9, 0.05).paint("coralPink")
        m.box(0.62, 0.1, 0.07).at(0, 0.64, 0).paint("paintWhite")
        m.box(0.4, 0.08, 0.07).at(0, 0.42, 0).paint("clothNavy")
        m.box(0.28, 0.08, 0.07).at(-0.05, 0.26, 0).paint("clothNavy")
    whole.tilt(x=-22, z=10).at(0, 0.02, 0)
    m.lathe([(0.42, 0), (0.18, 0.12)], 8).paint("sand")
