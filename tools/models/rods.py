"""
Rods: what a player holds (task 2.10). Each has the id it has in
packages/content/src/rods.ts, and a test fails if one there has no model.

`sits="joint"`: the origin is the hand. The rod runs forward along +z from its
butt behind the hand to its tip at exactly z = 1.9 on the axis, where the line
leaves it. The game bends whatever is in front of the hand, more the nearer
it is to the tip, so nothing there should be one long piece: `shaft` cuts it
into short lengths.

At 16 pixels a metre a shaft is one or two pixels thick. It must never be
thinner than one, which is a radius of 0.04 (0.046 with four sides), or it
breaks up into dots as it turns. So a rod is told by its colours, its reel and
what hangs from it. Early rods are plain. Each step up has more on it, and the
dearest has a part that gives off light.
"""

import math

from kit import model

TIP = 1.9
BUTT = -0.28


def rod(name):
    return model(name, "rods", sits="joint")


def length(m, near, far, z0, z1, color, sides=6, x0=0.0, y0=0.0, x1=0.0, y1=0.0):
    """A round length from one point to another, thinner toward its far end."""

    def ring(radius, x, y, z):
        return [
            (
                x + radius * math.cos((i + 0.5) / sides * math.tau),
                y + radius * math.sin((i + 0.5) / sides * math.tau),
                z,
            )
            for i in range(sides)
        ]

    return m.loft([ring(near, x0, y0, z0), ring(far, x1, y1, z1)]).paint(color)


def shaft(m, near, far, colors, z0=0.12, z1=TIP, pieces=6, sides=6):
    """The part that bends: `pieces` lengths, in these colours in turn."""
    for i in range(pieces):
        a, b = i / pieces, (i + 1) / pieces
        length(
            m,
            near + (far - near) * a,
            near + (far - near) * b,
            z0 + (z1 - z0) * a,
            z0 + (z1 - z0) * b,
            colors[i % len(colors)],
            sides,
        )


def grip(m, color, radius=0.055, z0=BUTT, z1=0.14):
    length(m, radius, radius, z0, z1, color)


def reel(m, body, face, radius=0.105, z=0.2, y=-0.13):
    """A drum hung under the shaft, its axle across."""
    with m.group() as whole:
        m.cylinder(radius, 0.12, 8).at(0, -0.06, 0).paint(body)
        m.cylinder(radius * 0.6, 0.17, 6).at(0, -0.085, 0).paint(face)
    whole.tilt(z=90).at(0, y, z)
    m.box(0.05, 0.1, 0.06).at(0, y + 0.06, z).paint(body)


def ring_on(m, z, color, radius=0.065, wide=0.06):
    length(m, radius, radius, z - wide / 2, z + wide / 2, color)


@rod("driftwood-rod")
def driftwood(m, v):
    # A branch the sea has had: crooked, bleached, with a twig still on it.
    bends = [(0, 0), (0.035, 0.02), (-0.02, 0.05), (0.03, 0.02), (-0.015, 0.03), (0, 0)]
    last = len(bends) - 1
    for i in range(last):
        z0, z1 = -0.26 + i / last * (TIP + 0.26), -0.26 + (i + 1) / last * (TIP + 0.26)
        r0, r1 = 0.062 - i * 0.004, 0.062 - (i + 1) * 0.004
        (x0, y0), (x1, y1) = bends[i], bends[i + 1]
        color = "ivoryShade" if i % 2 else "rope"
        length(m, r0, r1, z0, z1, color, 5, x0, y0, x1, y1)
    length(m, 0.035, 0.02, 0.95, 1.16, "ivoryShade", 5, 0, 0.03, 0.15, 0.13)
    # Line wound straight onto the wood: there is no reel.
    ring_on(m, 0.2, "canvas", 0.085, 0.14)
    ring_on(m, 0.02, "plankDark", 0.07, 0.1)


@rod("quayside-rod")
def quayside(m, v):
    shaft(m, 0.052, 0.04, ["woodPale"])
    grip(m, "paintBlue")
    ring_on(m, BUTT, "iron", 0.065, 0.05)
    reel(m, "iron", "paintWhite")
    for z in (0.75, 1.3):
        ring_on(m, z, "paintBlue", 0.056)
    ring_on(m, TIP - 0.04, "paintRed", 0.05, 0.08)


@rod("lamplighter-rod")
def lamplighter(m, v):
    shaft(m, 0.054, 0.04, ["door"])
    grip(m, "eye")
    ring_on(m, BUTT, "brass", 0.075, 0.07)
    reel(m, "brass", "door", 0.115)
    for z in (0.5, 0.95, 1.4):
        ring_on(m, z, "brass", 0.06)
    ring_on(m, TIP - 0.03, "brass", 0.055, 0.06)
    # The pole's crook, and its lantern hung well clear of the line.
    m.box(0.03, 0.1, 0.03).at(0, -0.1, 1.4).paint("brass")
    m.pyramid(0.15, 0.07, 0.15).at(0, -0.15, 1.4).paint("brass")
    m.box(0.1, 0.13, 0.1).at(0, -0.28, 1.4).paint("lantern").use("lamp")
    m.box(0.14, 0.03, 0.14).at(0, -0.31, 1.4).paint("brass")


@rod("buttress-rod")
def buttress(m, v):
    # A column laid on its side: three square drums, each narrower, with a
    # wedge under the first as a buttress has.
    steps = [(0.13, 0.12, 0.62), (0.1, 0.62, 1.2), (0.075, 1.2, TIP)]
    for wide, z0, z1 in steps:
        for i in range(2):
            a = z0 + (z1 - z0) * i / 2
            deep = (z1 - z0) / 2
            m.box(wide, wide, deep).at(0, -wide / 2, a + deep / 2).paint(
                "ivoryLight" if i else "ivory"
            )
        ring_on(m, z0 + 0.02, "bronze", wide * 0.78, 0.07)
    m.loft(
        [
            [(-0.045, -0.05, 0.3), (0.045, -0.05, 0.3), (0.045, -0.05, 0.78), (-0.045, -0.05, 0.78)],
            [(-0.045, -0.24, 0.3), (0.045, -0.24, 0.3), (0.045, -0.2, 0.36), (-0.045, -0.2, 0.36)],
        ]
    ).paint("ivoryDark")
    grip(m, "coralDark", 0.06)
    m.box(0.15, 0.15, 0.1).at(0, -0.075, BUTT).paint("ivoryDark")
    reel(m, "bronzeDark", "bronze", 0.12, 0.2, -0.15)


@rod("stairwright-rod")
def stairwright(m, v):
    # Lengths of two stones let into each other, with a pegged joint at each.
    shaft(m, 0.064, 0.047, ["ivoryLight", "coralOrange"], pieces=7, sides=4)
    for i in range(1, 7):
        z = 0.12 + (TIP - 0.12) * i / 7
        m.box(0.13 - i * 0.008, 0.05, 0.06).at(0, -0.025, z).paint("bronzeDark")
    grip(m, "clothTeal")
    m.box(0.13, 0.13, 0.07).at(0, -0.065, BUTT).paint("coralOrange")
    reel(m, "bronzeDark", "coralYellow", 0.115)
    ring_on(m, TIP - 0.03, "coralYellow", 0.055, 0.06)


@rod("wishribbon-rod")
def wishribbon(m, v):
    shaft(m, 0.05, 0.04, ["coralDark"])
    grip(m, "blossom")
    reel(m, "sunGold", "coralDark", 0.105)
    m.ball(0.075).at(0, -0.075, BUTT - 0.03).paint("sunGold")
    # Ribbons tied on, each pair hanging unevenly to either side.
    ties = [
        (0.5, "blossom", 0.3),
        (0.82, "coralYellow", 0.36),
        (1.14, "blossomLight", 0.28),
        (1.46, "coralMagenta", 0.24),
    ]
    for z, color, long in ties:
        ring_on(m, z, color, 0.062, 0.07)
        for side, drop, part in ((1, 1.0, "near"), (-1, 0.7, "far")):
            m.box(0.03, long * drop, 0.085).tilt(z=side * 12).at(
                side * (0.03 + long * drop * 0.2), -long * drop - 0.02, z
            ).paint(color)
    # A bell at the tip, hung just behind the line.
    m.cone(0.07, 0.11, 6).at(0, -0.15, TIP - 0.1).paint("sunGold")


@rod("spillway-rod")
def spillway(m, v):
    # From a stone lip, a fall that thins and pales as it goes.
    colors = ["poolDeep", "poolTurquoise", "poolTurquoise", "poolMint", "poolFilm", "sparkWhite"]
    for i, color in enumerate(colors):
        a, b = i / 6, (i + 1) / 6
        r0, r1 = 0.052 - 0.012 * a, 0.052 - 0.012 * b
        length(m, r0, r1, 0.12 + 1.78 * a, 0.12 + 1.78 * b, color, 5)
    grip(m, "ivoryLight", 0.05)
    # Spray thrown back off the handle, like fins.
    for side in (1, -1):
        m.pyramid(0.05, 0.24, 0.12).tilt(x=-58, z=side * 28).at(side * 0.04, 0.03, 0.18).paint(
            "poolMint"
        )
    m.pyramid(0.05, 0.2, 0.1).tilt(x=-58).at(0, 0.03, 0.4).paint("poolFilm")
    reel(m, "poolDeep", "sparkWhite", 0.095)
    m.ball(0.05).at(0, -0.12, TIP - 0.07).paint("sparkAqua").use("flame")


@rod("reefheart-rod")
def reefheart(m, v):
    colors = ["coralRed", "coralPink", "coralPink", "coralOrange", "coralOrange", "coralYellow"]
    for i, color in enumerate(colors):
        a, b = i / 6, (i + 1) / 6
        length(m, 0.066 - 0.024 * a, 0.066 - 0.024 * b, 0.12 + 1.78 * a, 0.12 + 1.78 * b, color)
    grip(m, "ivoryLight", 0.058)
    # Branches, thickest by the hand, each with a pale growing end.
    sprigs = [
        (0.42, 1, 0.24, "coralRed"),
        (0.62, -1, 0.26, "coralPink"),
        (0.86, 1, 0.21, "coralPink"),
        (1.1, -1, 0.18, "coralOrange"),
        (1.36, 1, 0.14, "coralOrange"),
    ]
    for z, side, long, color in sprigs:
        x, y = side * long * 0.62, long * 0.78
        length(m, 0.045, 0.032, z, z + long * 0.6, color, 5, 0, 0, x, y)
        m.ball(0.045).at(x, y - 0.02, z + long * 0.66).paint("coralYellow")
    # A sea fan spread behind the hand.
    for turn in (-34, 0, 34):
        m.box(0.05, 0.24, 0.05).tilt(x=-40, z=turn).at(0, 0.02, BUTT + 0.05).paint(
            "coralMagenta" if turn else "coralLavender"
        )
    # The heart: a cage of stone in place of a reel, with something lit in it.
    m.ball(0.1, 2).at(0, -0.25, 0.24).paint("coralYellow").use("flame")
    for x in (-0.09, 0.09):
        m.box(0.045, 0.2, 0.08).at(x, -0.25, 0.24).paint("poolDeep")
    m.box(0.22, 0.05, 0.14).at(0, -0.08, 0.24).paint("poolTurquoise")
    m.box(0.16, 0.04, 0.12).at(0, -0.29, 0.24).paint("poolTurquoise")


# Made at the workbench (task 3.10).


@rod("bollard-rod")
def bollard(m, v):
    # Short in the wood and thick: a mooring post that took up fishing.
    for i in range(3):
        z0 = 0.12 + i * 0.36
        length(m, 0.105 - i * 0.014, 0.098 - i * 0.014, z0, z0 + 0.36, "plankDark" if i % 2 else "trunk")
    shaft(m, 0.056, 0.045, ["trunk"], z0=1.2, pieces=3)
    grip(m, "rope", 0.075)
    ring_on(m, BUTT, "iron", 0.1, 0.09)
    # Tarred twine, wound on in bands.
    for z in (0.32, 0.4, 0.84, 1.18):
        ring_on(m, z, "eye", 0.115 - z * 0.03, 0.06)
    ring_on(m, 1.24, "iron", 0.085, 0.08)
    # The ring a ship would lie at. The line runs through it.
    m.lathe([(0.08, 0), (0.12, 0.04), (0.08, 0.08)], 8).tilt(x=90).at(0, -0.17, 0.98).paint("iron")
    reel(m, "iron", "rope", 0.125, 0.22, -0.16)
    ring_on(m, TIP - 0.04, "iron", 0.056, 0.08)


@rod("mosaic-rod")
def mosaic(m, v):
    # Pale stone, inlaid. No two tiles next to each other agree.
    tiles = ["coralRed", "coralYellow", "poolTurquoise", "blossom", "paintBlue", "coralOrange"]
    pieces = 12
    for i in range(pieces):
        z0, z1 = 0.12 + 1.78 * i / pieces, 0.12 + 1.78 * (i + 1) / pieces
        r = 0.066 - 0.022 * i / pieces
        length(m, r, r - 0.002, z0, z1, tiles[(i // 2) % 6] if i % 2 else "ivoryLight", 4)
    for i in range(5):
        z = 0.3 + i * 0.28
        m.box(0.05, 0.05, 0.07).at(0.05 if i % 2 else -0.05, 0.02, z).paint(tiles[(i + 3) % 6])
    grip(m, "ivoryDark", 0.06)
    m.box(0.14, 0.14, 0.08).at(0, -0.07, BUTT).paint("poolTurquoise")
    m.box(0.08, 0.08, 0.1).at(0, -0.04, BUTT - 0.01).paint("coralYellow")
    reel(m, "ivoryLight", "coralRed", 0.115)
    ring_on(m, TIP - 0.03, "coralYellow", 0.058, 0.06)


@rod("gullwake-rod")
def gullwake(m, v):
    shaft(m, 0.056, 0.042, ["paintWhite", "paintWhite", "fishSilver"])
    # Sailcloth round the grip, tied down with blue.
    grip(m, "canvas", 0.066)
    for z in (-0.18, -0.04, 0.1):
        ring_on(m, z, "canvasBlue", 0.072, 0.04)
    ring_on(m, BUTT, "bronze", 0.075, 0.06)
    reel(m, "bronze", "paintWhite", 0.105)
    for z in (0.62, 1.12):
        ring_on(m, z, "bronze", 0.062)
    # A gull's wing laid back along the shaft, black at its ends.
    for i, long in enumerate((0.34, 0.28, 0.2)):
        for side in (1, -1):
            with m.group() as feather:
                m.box(0.045, 0.03, long).at(0, 0, -long / 2).paint("paintWhite" if i % 2 else "fishSilver")
                m.box(0.05, 0.032, 0.08).at(0, 0, -long).paint("clothNavy")
            feather.tilt(x=16 + i * 6).turn(side * -(20 + i * 9)).at(side * 0.03, 0.04, 0.66 - i * 0.05)
    # One feather near the tip.
    m.box(0.03, 0.16, 0.07).tilt(x=-24).at(0, 0.02, 1.56).paint("paintWhite")
    m.box(0.032, 0.05, 0.05).tilt(x=-24).at(0, 0.15, 1.5).paint("clothNavy")
    ring_on(m, TIP - 0.03, "canvasBlue", 0.052, 0.06)


@rod("fourwater-rod")
def fourwater(m, v):
    # One length from each water, and brass to keep them from quarrelling:
    # amber, down under glass, star iron, drowned silver.
    lengths = [
        (0.12, 0.6, "coralOrange", "emberFilm"),
        (0.6, 1.05, "ivoryLight", "blossomLight"),
        (1.05, 1.5, "clothNavy", "iron"),
        (1.5, TIP, "ice", "moonWhite"),
    ]
    for i, (z0, z1, one, two) in enumerate(lengths):
        r = 0.068 - i * 0.007
        middle = (z0 + z1) / 2
        length(m, r, r - 0.002, z0, middle, one)
        length(m, r - 0.002, r - 0.006, middle, z1, two)
        ring_on(m, z0 + 0.02, "sunGold", r + 0.022, 0.07)
    grip(m, "clothTeal", 0.06)
    ring_on(m, BUTT, "sunGold", 0.08, 0.07)
    reel(m, "sunGold", "clothNavy", 0.125)
    # What each is made of, held in the brass and still faintly lit.
    for z, color in ((0.36, "windowLit"), (0.82, "sparkWhite"), (1.28, "sparkAqua")):
        m.box(0.05, 0.05, 0.1).at(0, 0.055, z).paint("sunGold")
        m.ball(0.045).at(0, 0.075, z).paint(color).use("flame")
    m.ball(0.045).at(0, -0.12, TIP - 0.1).paint("moonWhite").use("flame")
