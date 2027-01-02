"""
Rods: what a player holds (tasks 2.10 and 5.89). Each has the id it has in
packages/content/src/rods.ts, and a test fails if one there has no model.

`sits="joint"`: the origin is the hand. The rod runs forward along +z from its
butt behind the hand to its tip at exactly z = 1.9 on the axis, where the line
leaves it. The game bends whatever is in front of the hand, more the nearer
it is to the tip, so nothing there should be one long piece: `shaft` cuts it
into short lengths.

THE RULE FOR SHAPES. A rod is known by its outline, across the quay, on a phone.

- One rod, one thing. It is the thing its name, place and tale say, and it can
  be named from a black outline: a rake with a moon, a window, a bollard.
- The game shows 16 pixels a metre, so a whole rod is 35 pixels long. The thing
  is at least 6 pixels (0.4 m) one way and 5 (0.3 m) the other, and it stands
  before the hand, best in the last half. Colour and small rings tell nothing.
- It is drawn from the side, across y and z: so the bag shows it, and so others
  see it for most of the ways a player can face. It is 1 to 2 pixels thick
  (0.08 to 0.14 m) in x, so that it does not vanish when seen end on. Wings and
  the like lean out to both sides.
- Holes and gaps count only from 2 pixels (0.13 m) up. Nothing is thinner than
  one pixel: a radius of 0.04, or 0.046 with four sides, or it breaks into dots.
- The last 0.1 m before the tip is bare, and nothing hangs in front of it: the
  line leaves there. The hand, from z = -0.12 to 0.12, is a plain grip.
- All of it lies within 0.5 m of the axis and no more than 0.5 m behind the hand.
- At most 600 triangles, and 350 for the first three.
- It grows richer along the climb. The first rods are plain sticks: Driftwood
  has a fork, Quayside nothing, Lamplighter one lantern. From the second island
  on each is a thing, and the dearest have light in them.
- No two may be confused. `rodShapes.test.ts` draws every outline at the game's
  size and fails if two of them share too much.
"""

import math

from kit import model

TIP = 1.9
BUTT = -0.28


def rod(name, variants=1):
    """`variants`: one for each form of a rod that has more than one (`GearGives.forms`)."""
    return model(name, "rods", variants=variants, sits="joint")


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


def ring_on(m, z, color, radius=0.065, wide=0.06, sides=6):
    length(m, radius, radius, z - wide / 2, z + wide / 2, color, sides)


# What shapes are made of. All of them take (z, y), as one sees a rod from its side.


def stick(m, start, end, color, near=0.05, far=None, sides=4, x0=0.0, x1=0.0):
    """A straight piece from one (z, y) to another, whichever way it runs."""
    far = near if far is None else far
    a, b = (x0, start[1], start[0]), (x1, end[1], end[0])
    way = [q - p for p, q in zip(a, b)]
    long = math.sqrt(sum(c * c for c in way)) or 1.0
    way = [c / long for c in way]
    # Two directions across it, the first as near to x as can be.
    side = [1 - way[0] * way[0], -way[0] * way[1], -way[0] * way[2]]
    size = math.sqrt(sum(c * c for c in side)) or 1.0
    side = [c / size for c in side]
    up = [
        way[1] * side[2] - way[2] * side[1],
        way[2] * side[0] - way[0] * side[2],
        way[0] * side[1] - way[1] * side[0],
    ]

    def ring(p, radius):
        out = []
        for i in range(sides):
            turn = (i + 0.5) / sides * math.tau
            c, s = radius * math.cos(turn), radius * math.sin(turn)
            out.append(tuple(p[k] + side[k] * c + up[k] * s for k in range(3)))
        return out

    return m.loft([ring(a, near), ring(b, far)]).paint(color)


def bent(m, points, color, near=0.05, far=None, sides=4):
    """A piece that goes round corners. `color` may be a list, one for each stretch."""
    far = near if far is None else far
    last = len(points) - 1
    parts = []
    for i in range(last):
        r0, r1 = near + (far - near) * i / last, near + (far - near) * (i + 1) / last
        paint = color if isinstance(color, str) else color[i % len(color)]
        parts.append(stick(m, points[i], points[i + 1], paint, r0, r1, sides))
    return parts


def plate(m, outline, color, thick=0.09, x=0.0):
    """A flat piece with this outline of (z, y) corners."""

    def ring(at):
        return [(at, y, z) for z, y in outline]

    return m.loft([ring(x - thick / 2), ring(x + thick / 2)]).paint(color)


def around(z, y, radius, sides=10, start=0.0, end=360.0, tall=None):
    """Corners of a round outline, or of a part of one. 0 degrees is forward and 90 is up."""
    whole = abs(end - start) >= 360
    count = sides if whole else sides + 1
    tall = radius if tall is None else tall
    return [
        (
            z + radius * math.cos(math.radians(start + (end - start) * i / sides)),
            y + tall * math.sin(math.radians(start + (end - start) * i / sides)),
        )
        for i in range(count)
    ]


def round_plate(m, z, y, radius, color, thick=0.1, sides=10):
    return plate(m, around(z, y, radius, sides), color, thick)


def star(m, z, y, points, out, inside, color, thick=0.1, turn=90.0):
    """A star, as one piece."""
    corners = []
    for i in range(points * 2):
        radius = inside if i % 2 else out
        a = math.radians(turn + 180 * i / points)
        corners.append((z + radius * math.cos(a), y + radius * math.sin(a)))
    return plate(m, corners, color, thick)


def crescent(m, z, y, radius, color, thick=0.1, fat=0.4, half=110.0, pieces=8, turn=0.0):
    """A new moon whose horns point at `turn` degrees, `fat` of its radius thick in the middle."""
    rows = []
    for i in range(pieces + 1):
        share = -1 + 2 * i / pieces
        a = math.radians(turn + 180 + half * share)
        inner = radius * (1 - fat * math.cos(share * math.pi / 2) - 0.04)
        rows.append(
            [(z + r * math.cos(a), y + r * math.sin(a)) for r in (radius, inner)]
        )
    return [
        plate(m, [one[0], two[0], two[1], one[1]], color, thick)
        for one, two in zip(rows, rows[1:])
    ]


@rod("driftwood-rod")
def driftwood(m, v):
    # A branch the sea has had: crooked, bleached, forked where another one was.
    bends = [(-0.26, 0), (0.1, 0.01), (0.5, 0.07), (0.86, -0.02), (1.24, 0.06), (1.6, 0.02), (TIP, 0)]
    bent(m, bends, ["ivoryShade", "rope"], 0.064, 0.044, 5)
    stick(m, (1.2, 0.05), (1.52, 0.27), "ivoryShade", 0.046, 0.036, 5)
    stick(m, (0.8, 0), (0.92, -0.14), "rope", 0.046, 0.036, 5)
    # Line wound straight onto the wood: there is no reel.
    ring_on(m, 0.24, "canvas", 0.09, 0.14)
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
    # The pole they went round with, and the lantern that hung from it.
    shaft(m, 0.054, 0.042, ["door"], pieces=5, sides=5)
    grip(m, "eye")
    ring_on(m, BUTT, "brass", 0.075, 0.07)
    reel(m, "brass", "door", 0.115)
    # The hook that turned the taps.
    bent(m, [(1.62, 0.02), (1.56, 0.17), (1.68, 0.21)], "brass", 0.046)
    stick(m, (1.36, 0), (1.36, -0.12), "brass", 0.046)
    m.pyramid(0.26, 0.1, 0.26).at(0, -0.21, 1.36).paint("brass")
    m.box(0.18, 0.19, 0.18).at(0, -0.4, 1.36).paint("lantern").use("lamp")
    m.box(0.23, 0.04, 0.23).at(0, -0.44, 1.36).paint("brass")


@rod("buttress-rod")
def buttress(m, v):
    # A wall's worth of stone: three square drums, each narrower, and under them an arch and half of another.
    for wide, z0, z1 in ((0.13, 0.12, 0.62), (0.105, 0.62, 1.2), (0.08, 1.2, TIP)):
        for half in range(2):
            deep = (z1 - z0) / 2
            m.box(wide, wide, deep).at(0, -wide / 2, z0 + deep * (half + 0.5)).paint(
                "ivoryLight" if half else "ivory"
            )
    # Two piers, the arch between them, and the flying half one to the wall.
    for z in (0.49, 0.99):
        plate(m, [(z - 0.07, -0.02), (z + 0.07, -0.02), (z + 0.07, -0.42), (z - 0.07, -0.42)], "ivoryDark", 0.13)
        m.box(0.18, 0.05, 0.2).at(0, -0.46, z).paint("bronze")
    arch = around(0.74, -0.27, 0.18, 4, 180, 0, 0.13)
    for (z0, y0), (z1, y1) in zip(arch, arch[1:]):
        plate(m, [(z0, y0), (z1, y1), (z1, -0.02), (z0, -0.02)], "ivoryDark", 0.12)
    bent(m, [(1.04, -0.34), (1.2, -0.2), (1.38, -0.11), (1.6, -0.05)], "ivoryDark", 0.075, 0.056)
    grip(m, "coralDark", 0.06)
    m.box(0.15, 0.15, 0.1).at(0, -0.075, BUTT).paint("ivoryDark")
    reel(m, "bronzeDark", "bronze", 0.1, 0.2, -0.15)


@rod("stairwright-rod")
def stairwright(m, v):
    # A flight of five, each cut to fit the next, that climbs to the tip.
    shaft(m, 0.064, 0.047, ["ivoryLight", "ivory"], pieces=5, sides=4)
    for i in range(5):
        z = 0.76 + i * 0.17
        high = 0.09 * (i + 1)
        m.box(0.14, high, 0.17).at(0, 0, z).paint("ivoryLight" if i % 2 else "ivory")
        m.box(0.17, 0.04, 0.18).at(0, high - 0.02, z).paint("coralOrange")
    grip(m, "clothTeal")
    m.box(0.13, 0.13, 0.07).at(0, -0.065, BUTT).paint("coralOrange")
    reel(m, "bronzeDark", "coralYellow", 0.115)
    ring_on(m, TIP - 0.06, "coralYellow", 0.058, 0.06)


@rod("wishribbon-rod")
def wishribbon(m, v):
    shaft(m, 0.05, 0.042, ["coralDark"], pieces=5, sides=5)
    grip(m, "blossom")
    reel(m, "sunGold", "coralDark", 0.1)
    # Ribbons tied on, long and short, that hang and turn at their ends.
    ties = [
        (0.52, "blossom", 0.4),
        (0.76, "coralYellow", 0.26),
        (1.0, "coralMagenta", 0.44),
        (1.24, "blossomLight", 0.28),
        (1.48, "coralYellow", 0.4),
    ]
    for i, (z, color, long) in enumerate(ties):
        ring_on(m, z, color, 0.068, 0.08)
        sway = 0.06 if i % 2 else -0.06
        half = -long * 0.6
        plate(m, [(z - 0.065, 0), (z + 0.065, 0), (z + 0.065 + sway, half), (z - 0.065 + sway, half)], color, 0.05)
        plate(m, [(z - 0.065 + sway, half), (z + 0.065 + sway, half), (z + 0.08, -long), (z - 0.05, -long + 0.05)], color, 0.05)
    # The bow on the longest of them.
    for side in (-1, 1):
        plate(m, [(1.0, 0.04), (1.0 + side * 0.14, 0.34), (1.0 + side * 0.32, 0.3), (1.0 + side * 0.28, 0.1)], "coralMagenta", 0.09)
    m.box(0.12, 0.14, 0.13).at(0, 0.02, 1.0).paint("coralYellow")
    # A bell near the tip, hung behind the line.
    m.cone(0.08, 0.13, 6).at(0, -0.16, TIP - 0.2).paint("sunGold")


@rod("spillway-rod")
def spillway(m, v):
    # Water that has left its lip of stone and not yet come down: the rod itself is the fall.
    curve = [(0.16, 0.0), (0.34, 0.2), (0.6, 0.33), (0.92, 0.38), (1.22, 0.33), (1.52, 0.21), (1.72, 0.09), (1.82, 0.02)]
    colors = ["poolDeep", "poolTurquoise", "poolTurquoise", "poolMint", "poolMint", "poolFilm", "sparkWhite"]
    bent(m, curve, colors, 0.062, 0.046, 5)
    length(m, 0.046, 0.04, 1.8, TIP, "sparkWhite", 5, 0, 0.02, 0, 0)
    # What has come away from it.
    for z, y, r, color in ((0.72, 0.17, 0.06, "poolMint"), (1.02, 0.1, 0.05, "poolFilm"), (1.28, 0.13, 0.05, "sparkWhite")):
        m.ball(r).at(0, y - r, z).paint(color)
    m.box(0.17, 0.1, 0.16).at(0, -0.06, 0.16).paint("ivoryLight")
    m.box(0.13, 0.05, 0.22).at(0, -0.09, 0.2).paint("ivoryDark")
    grip(m, "ivoryLight", 0.05)
    reel(m, "poolDeep", "sparkWhite", 0.095, 0.2, -0.17)
    m.ball(0.05).at(0, 0.0, TIP - 0.14).paint("sparkAqua").use("flame")


@rod("reefheart-rod")
def reefheart(m, v):
    colors = ["coralRed", "coralPink", "coralPink", "coralOrange", "coralYellow"]
    for i, color in enumerate(colors):
        a, b = i / 5, (i + 1) / 5
        length(m, 0.07 - 0.028 * a, 0.07 - 0.028 * b, 0.12 + 1.78 * a, 0.12 + 1.78 * b, color, 5)
    grip(m, "ivoryLight", 0.058)
    # Branches, thickest by the hand, each forked, with pale growing ends.
    for z, side, long, color, x in (
        (0.42, 1, 1.06, "coralRed", 0.06),
        (0.74, -1, 1.05, "coralPink", -0.07),
        (0.96, 1, 1.06, "coralPink", -0.06),
        (1.22, -1, 0.95, "coralOrange", 0.06),
        (1.42, 1, 0.8, "coralOrange", 0.05),
    ):
        knee = (z + 0.13 * long, side * 0.2 * long)
        stick(m, (z, 0), knee, color, 0.056, 0.05, 4, 0, x)
        for dz, dy in ((-0.06, 0.2), (0.2, 0.15)):
            end = (knee[0] + dz * long, knee[1] + side * dy * long)
            stick(m, knee, end, color, 0.05, 0.046, 4, x, x)
            m.box(0.11, 0.1, 0.11).at(x, end[1] - (0.03 if side > 0 else 0.07), end[0]).paint("glowCoralPale").use("glow")
    # The heart: a cage of stone in place of a reel, with something lit in it.
    m.ball(0.14, 1).at(0, -0.3, 0.24).paint("glowRose").use("glow")
    for x in (-0.09, 0.09):
        m.box(0.045, 0.28, 0.08).at(x * 1.45, -0.31, 0.24).paint("poolDeep")
    m.box(0.3, 0.05, 0.14).at(0, -0.08, 0.24).paint("poolTurquoise")
    m.box(0.3, 0.05, 0.14).at(0, -0.36, 0.24).paint("poolTurquoise")


# Mistmere Fen: Jory's five, each grown or dug up rather than made.


@rod("bogoak-rod")
def bogoak(m, v):
    # Oak gone black in the peat. It is a club, and it knows it: bound in silver, with the root for a head.
    shaft(m, 0.075, 0.1, ["bogWood", "eye"], z1=1.25, pieces=4, sides=5)
    for z, r in ((0.46, 0.1), (0.8, 0.11), (1.12, 0.118)):
        ring_on(m, z, "fishSilver", r, 0.07)
    m.ball(0.24, 1).scale(0.75, 1, 1.25).at(0, -0.24, 1.4).paint("bogWood")
    knots = ((1.26, 0.12, -0.08, 0.24, 0), (1.52, 0.12, 0.12, 0.2, 0.05), (1.36, -0.12, 0.02, -0.28, 0), (1.42, 0, 0.02, 0.0, 0.2))
    for z, y, dz, dy, x in knots:
        stick(m, (z, y), (z + dz, y + dy), "eye", 0.085, 0.06, 5, 0, x)
    length(m, 0.07, 0.045, 1.6, TIP, "bogWood", 5)
    ring_on(m, 1.72, "moonWhite", 0.082, 0.07)
    grip(m, "bogWood", 0.07)
    for y in (-0.12, 0.12):
        stick(m, (BUTT + 0.04, 0), (BUTT - 0.12, y), "bogWood", 0.06, 0.04, 5)
    reel(m, "iron", "fishSilver", 0.125, 0.22, -0.17)


@rod("ferrypole-rod")
def ferrypole(m, v):
    # A ferry's pole: the lamp stands on a post before the hand, and the far end is a boathook.
    colors = ["fenDeck", "fenDeck", "paintWhite", "fenDeck", "clothTeal", "fenDeck"]
    shaft(m, 0.058, 0.05, colors, z1=1.56, pieces=6, sides=5)
    grip(m, "rope", 0.062)
    m.box(0.12, 0.12, 0.08).at(0, -0.06, BUTT).paint("iron")
    reel(m, "iron", "fenDeck", 0.1)
    # The hook: a spike to push with and a claw to pull with.
    ring_on(m, 1.54, "iron", 0.085, 0.14)
    length(m, 0.06, 0.042, 1.58, TIP, "iron", 5)
    bent(m, [(1.58, 0), (1.72, -0.15), (1.7, -0.31), (1.55, -0.36), (1.42, -0.28)], "iron", 0.058, 0.046)
    # The lamp stands up over the pole on a post, as on the bow of a punt.
    m.box(0.07, 0.17, 0.07).at(0, 0, 0.62).paint("iron")
    m.box(0.26, 0.04, 0.26).at(0, 0.12, 0.62).paint("bogWood")
    m.box(0.2, 0.2, 0.2).at(0, 0.16, 0.62).paint("glowAmberPale").use("glow")
    for x in (-0.11, 0.11):
        m.box(0.03, 0.2, 0.05).at(x, 0.16, 0.62).paint("iron")
    m.pyramid(0.34, 0.13, 0.34).at(0, 0.36, 0.62).paint("bogWood")
    # And a second one, that the claw brought up: it was never let go out.
    stick(m, (1.44, -0.3), (1.44, -0.36), "iron", 0.03)
    m.ball(0.09, 1).at(0, -0.4, 1.4).paint("glowTeal").use("glow")
    # Weed it has brought up.
    plate(m, [(1.02, 0), (1.14, 0), (1.12, -0.24), (1.06, -0.18)], "fenMoss", 0.06)
    plate(m, [(1.14, 0), (1.22, 0), (1.2, -0.15)], "fenMossSun", 0.06)


@rod("strayfire-rod")
def strayfire(m, v):
    # A stick that never quite points where you do, and a marsh light in a cage at its end.
    bends = [(0.12, 0), (0.38, 0.13), (0.66, -0.1), (0.92, 0.12), (1.16, -0.04), (1.32, 0)]
    bent(m, bends, ["bogWood", "ghostCloth"], 0.062, 0.05, 5)
    stick(m, (0.64, -0.1), (0.78, -0.28), "bogWood", 0.05, 0.036, 5)
    grip(m, "clothPurple", 0.058)
    ring_on(m, BUTT, "bronze", 0.07, 0.06)
    reel(m, "bronzeDark", "sparkAqua", 0.105)
    # The flame, and the ribs that keep it from getting any farther.
    m.ball(0.12, 1).scale(1, 1, 1.1).at(0, -0.12, 1.52).paint("sparkAqua").use("flame")
    m.pyramid(0.12, 0.2, 0.12).at(0, 0.08, 1.5).paint("poolMint").use("flame")
    for x, y in ((0, 0.28), (0.2, 0), (0, -0.28), (-0.2, 0)):
        stick(m, (1.3, 0), (1.46, y), "bronzeDark", 0.046, None, 4, 0, x)
        stick(m, (1.46, y), (1.76, 0), "bronzeDark", 0.046, None, 4, x, 0)
    length(m, 0.06, 0.044, 1.74, TIP, "bronzeDark", 5)


@rod("reedwhistle-rod")
def reedwhistle(m, v):
    # One reed that still grows: two long leaves, a brown head, and a tune's worth of holes in the stem.
    shaft(m, 0.052, 0.046, ["reedStem", "leavesLight", "leavesLight", "reedStem"], z1=1.24, pieces=4, sides=5)
    for z in (0.42, 0.74, 1.06):
        ring_on(m, z, "fenMoss", 0.064, 0.05)
    for z in (0.52, 0.62, 0.84):
        m.box(0.06, 0.03, 0.05).at(0, 0.04, z).paint("eye")
    ring_on(m, 1.43, "trunk", 0.125, 0.36)
    length(m, 0.05, 0.125, 1.18, 1.25, "bogWood")
    length(m, 0.125, 0.05, 1.61, 1.68, "bogWood")
    length(m, 0.05, 0.04, 1.66, TIP, "reedGlow", 5).use("flame")
    bent(m, [(0.3, 0.02), (0.56, 0.24), (0.88, 0.38), (1.2, 0.4), (1.46, 0.28)], ["leaves", "leaves", "leavesLight", "leavesLight"], 0.075, 0.046)
    bent(m, [(0.58, 0.0), (0.78, -0.2), (1.02, -0.33), (1.28, -0.36)], ["leavesLight", "leaves", "leaves"], 0.07, 0.046)
    grip(m, "thatch", 0.05)
    ring_on(m, BUTT - 0.02, "ivoryLight", 0.062, 0.08)
    # No reel worth the name: the line goes round a spool of cane.
    reel(m, "thatch", "rope", 0.08, 0.2, -0.105)


@rod("moonrake-rod")
def moonrake(m, v):
    shaft(m, 0.06, 0.042, ["ghostCloth", "ghostWall"], pieces=6, sides=5)
    grip(m, "clothNavy", 0.06)
    for z in (0.34, 0.93):
        ring_on(m, z, "moonWhite", 0.072, 0.05)
    # The head of the rake is a new moon, its horns forward on either side of the line.
    for piece in crescent(m, 1.44, 0, 0.47, "moonWhite", 0.1, 0.5, 122, 9):
        piece.use("glow")
    # Its teeth, which have never yet brought the moon up.
    for y in (-0.2, 0.2):
        stick(m, (1.04, y), (0.86, y * 1.1), "ghostWall", 0.06, 0.05)
        m.ball(0.07, 1).at(0, y * 1.1 - 0.07, 0.84).paint("wisp").use("glow")
    # The stars it brought up instead, on threads of the mere.
    for z, y, out in ((1.5, 0.2, 0.11), (1.68, -0.17, 0.09), (1.3, -0.12, 0.07)):
        star(m, z, y, 4, out, out * 0.4, "sparkWhite", 0.09).use("flame")
    # A drop of the mere that kept its reflection.
    m.ball(0.085, 1).at(0, -0.09, BUTT - 0.05).paint("moonWhite").use("flame")
    m.box(0.16, 0.04, 0.05).at(0, -0.02, BUTT + 0.05).paint("fishSilver")
    reel(m, "fishSilver", "moonWhite", 0.12, 0.22, -0.15)


@rod("tenth-lamp-rod")
def tenth_lamp(m, v):
    """A length of stair rail, posts and all, with a tin lamp at its tip that has found its way home."""
    shaft(m, 0.056, 0.045, ["bogWood", "belowRock"], pieces=5, sides=5)
    grip(m, "clothPurple", 0.062)
    # The rail over it, on its posts.
    for z0, z1, color in ((0.36, 0.72, "door"), (0.72, 1.06, "bogWood"), (1.06, 1.4, "door")):
        stick(m, (z0, 0.27), (z1, 0.27), color, 0.062)
    for i in range(1, 4):
        m.box(0.07, 0.26, 0.07).at(0, 0, 0.38 + i * 0.25).paint("bronze" if i % 2 else "moonWhite")
    for z in (0.38, 1.38):
        m.box(0.1, 0.4, 0.1).at(0, 0, z).paint("door")
        m.ball(0.06).at(0, 0.37, z).paint("bronze")
    # The lamp hangs under the end.
    stick(m, (1.68, 0), (1.68, -0.1), "bronze", 0.046)
    m.cone(0.14, 0.1, 6).at(0, -0.18, 1.68).paint("bronzeDark")
    m.box(0.13, 0.15, 0.13).at(0, -0.32, 1.68).paint("lantern").use("flame")
    m.box(0.18, 0.04, 0.18).at(0, -0.35, 1.68).paint("bronzeDark")
    reel(m, "bronze", "lantern", 0.11, 0.2, -0.15)


# Made at the workbench (task 3.10).


@rod("bollard-rod")
def bollard(m, v):
    # A mooring post that took up fishing, cap, bands and all, with a ship's rope still on it.
    length(m, 0.075, 0.075, 0.12, 0.5, "trunk")
    length(m, 0.17, 0.15, 0.5, 0.78, "plankDark", 7)
    length(m, 0.15, 0.13, 0.78, 1.06, "trunk", 7)
    length(m, 0.1, 0.1, 1.04, 1.16, "iron", 7)
    length(m, 0.22, 0.22, 1.16, 1.26, "iron", 7)
    length(m, 0.22, 0.12, 1.26, 1.36, "clothGrey", 7)
    shaft(m, 0.06, 0.046, ["trunk", "plankDark", "trunk"], z0=1.34, pieces=3, sides=5)
    grip(m, "rope", 0.075)
    ring_on(m, BUTT, "iron", 0.1, 0.09)
    ring_on(m, 0.56, "iron", 0.185, 0.07)
    # The ship's rope, round it twice, and its loop hung down.
    for z in (0.84, 0.93):
        ring_on(m, z, "rope", 0.175, 0.07)
    bent(m, around(0.88, -0.27, 0.17, 7, 60, -240), "rope", 0.05)
    reel(m, "iron", "rope", 0.1, 0.2, -0.15)


@rod("mosaic-rod")
def mosaic(m, v):
    # Pale stone, and at its end a fish laid in tiles. No two tiles next to each other agree.
    shaft(m, 0.06, 0.044, ["ivoryLight", "ivory"], pieces=5, sides=4)
    tiles = ["coralRed", "coralYellow", "poolTurquoise", "blossom", "paintBlue", "coralOrange"]
    picture = ["#....###..", "##..######", ".#########", "##..######", "#....###.."]
    size = 0.096
    for down, row in enumerate(picture):
        for along, mark in enumerate(row):
            if mark != "#":
                continue
            z, y = 0.9 + along * size, (2 - down) * size
            colour = "eye" if (down, along) == (1, 7) else tiles[(along * 2 + down * 3) % 6]
            m.box(0.12, size, size).at(0, y - size / 2, z).paint(colour)
    grip(m, "ivoryDark", 0.06)
    ring_on(m, BUTT, "poolTurquoise", 0.09, 0.08, 5)
    reel(m, "ivoryLight", "coralRed", 0.1)


@rod("gullwake-rod")
def gullwake(m, v):
    shaft(m, 0.056, 0.05, ["paintWhite", "paintWhite", "fishSilver"], z1=1.2, pieces=4, sides=5)
    # Sailcloth round the grip, tied down with blue.
    grip(m, "canvas", 0.066)
    for z in (-0.18, 0.1):
        ring_on(m, z, "canvasBlue", 0.074, 0.05)
    ring_on(m, BUTT, "bronze", 0.075, 0.06)
    reel(m, "bronze", "paintWhite", 0.105)
    # A gull with the line in its beak, its long wings swept back.
    length(m, 0.05, 0.11, 1.0, 1.24, "fishSilver")
    length(m, 0.11, 0.1, 1.24, 1.54, "paintWhite")
    m.ball(0.11).at(0, -0.06, 1.6).paint("paintWhite")
    for x in (-0.09, 0.09):
        m.box(0.03, 0.05, 0.05).at(x, 0.05, 1.63).paint("eye")
    length(m, 0.062, 0.04, 1.66, TIP, "coralOrange", 5)
    plate(m, [(1.06, 0.05), (0.8, 0.12), (0.8, -0.08), (1.06, -0.05)], "paintWhite", 0.12)
    feathers = (
        ([(1.16, 0), (1.52, 0), (1.46, 0.24), (1.12, 0.2)], "paintWhite"),
        ([(1.12, 0.2), (1.46, 0.24), (1.24, 0.42), (0.88, 0.34)], "fishSilver"),
        ([(0.88, 0.34), (1.24, 0.42), (0.92, 0.47), (0.56, 0.42)], "clothNavy"),
    )
    for side in (-1, 1):
        with m.group() as wing:
            for corners, colour in feathers:
                plate(m, corners, colour, 0.05)
        wing.tilt(z=-side * 30).at(side * 0.05, 0.03, 0)


@rod("fourwater-rod")
def fourwater(m, v):
    # One thing out of each water, strung on brass, each its own shape: amber, down, star iron, drowned silver.
    shaft(m, 0.056, 0.045, ["sunGold", "brass"], pieces=6, sides=5)
    grip(m, "clothTeal", 0.06)
    ring_on(m, BUTT, "sunGold", 0.08, 0.07)
    reel(m, "sunGold", "clothNavy", 0.11)
    m.ball(0.17, 1).scale(0.8, 1, 1).at(0, -0.17, 0.54).paint("coralOrange")
    m.ball(0.06).at(0.09, 0.0, 0.58).paint("windowLit").use("flame")
    # The feather stands straight up.
    plate(m, [(0.79, 0), (0.87, 0), (0.95, 0.2), (0.9, 0.38), (0.82, 0.46), (0.75, 0.36), (0.73, 0.18)], "ivoryLight", 0.07)
    stick(m, (0.83, -0.14), (0.83, 0.4), "blossomLight", 0.05, 0.036)
    # Star iron, five points, and the light it fell with.
    star(m, 1.26, 0, 5, 0.34, 0.14, "clothNavy", 0.12, 90)
    m.ball(0.09).at(0, -0.09, 1.26).paint("sparkAqua").use("flame")
    # The silver, a drop that hangs.
    plate(m, [(1.64, 0.05), (1.74, -0.18), (1.69, -0.34), (1.59, -0.34), (1.54, -0.18)], "ice", 0.12)
    plate(m, [(1.64, -0.08), (1.68, -0.22), (1.6, -0.22)], "moonWhite", 0.15).use("flame")


@rod("ithmere-rod")
def fourth_face(m, v):
    """Black water gone hard, and three broken faces that look three ways, the greatest of them at its end."""
    shaft(m, 0.062, 0.044, ["serpentDeep", "serpentMid", "serpentDeep", "inkIndigo", "serpentMid"], pieces=5, sides=5)
    grip(m, "voidBlack", 0.058)
    for z in (0.14, 1.12, 1.78):
        ring_on(m, z, "sunGold", 0.072, 0.05)
    # The great one, seen from either side: chipped at the brow, and joined down the crack with gold.
    front = [(1.24, 0.12), (1.32, 0.38), (1.42, 0.28), (1.48, 0.44), (1.6, 0.34), (1.67, 0.1), (1.62, -0.18), (1.46, -0.46), (1.3, -0.2)]
    plate(m, front, "porcelain", 0.12)
    # A ring of the black water stands behind it, and lights up where it was broken.
    halo = around(1.46, 0.0, 0.45, 10, 50, 310)
    for i, (one, two) in enumerate(zip(halo, halo[1:])):
        stick(m, one, two, "finEdge" if i % 2 else "inkIndigo", 0.046).use("glow" if i % 2 else "flame")
    for z, y in ((1.36, 0.1), (1.54, 0.1)):
        m.box(0.14, 0.09, 0.11).at(0, y - 0.045, z).paint("voidBlack")
        m.box(0.15, 0.04, 0.045).at(0, y - 0.02, z).paint("wisp").use("glow")
    m.box(0.14, 0.05, 0.16).at(0, -0.24, 1.46).paint("inkRed")
    bent(m, [(1.42, 0.28), (1.46, 0.04), (1.42, -0.12)], "sunGold", 0.09)
    # Halves of the other two, one looking up and one down.
    plate(m, [(0.44, 0.0), (0.82, 0.0), (0.82, 0.18), (0.68, 0.32), (0.6, 0.17), (0.48, 0.22)], "porcelain", 0.12)
    m.box(0.14, 0.07, 0.1).at(0, 0.09, 0.72).paint("wisp").use("glow")
    plate(m, [(0.72, 0.0), (1.06, 0.0), (1.03, -0.18), (0.95, -0.13), (0.84, -0.32)], "porcelainShade", 0.12)
    m.box(0.14, 0.07, 0.09).at(0, -0.14, 0.9).paint("glowAmberPale").use("glow")
    # A small moon for a reel.
    m.ball(0.13, 1).at(0, -0.3, 0.22).paint("moonlight").use("glow")
    m.box(0.04, 0.12, 0.05).at(0, -0.1, 0.22).paint("sunGold")
    plate(m, [(BUTT, 0.02), (BUTT + 0.18, 0.02), (BUTT, 0.24), (BUTT - 0.14, 0.28)], "finViolet", 0.06)


@rod("all-thumbs-rod")
def all_thumbs(m, v):
    """A stick mended so often that it is mostly plaster, and a mitten on it that has five thumbs and nothing else."""
    shaft(m, 0.058, 0.046, ["plank", "woodPale", "plank"], pieces=5, sides=5)
    grip(m, "canvasRed", 0.066)
    ring_on(m, BUTT, "paintWhite", 0.085, 0.07)
    # The mitten: a fat palm, its knitted cuff, and thumbs every way that a thumb can go.
    round_plate(m, 1.36, 0, 0.22, "feltRed", 0.2, 9)
    plate(m, [(1.0, 0.15), (1.16, 0.13), (1.16, -0.13), (1.0, -0.15)], "paintWhite", 0.18)
    for turn, long in ((150, 0.4), (92, 0.46), (38, 0.42), (-52, 0.42), (-112, 0.44)):
        a = math.radians(turn)
        way = (math.cos(a), math.sin(a))
        inside = (1.36 + way[0] * 0.12, way[1] * 0.12)
        out = (1.36 + way[0] * (long - 0.06), way[1] * (long - 0.06))
        stick(m, inside, out, "feltRed", 0.085, 0.09, 5)
        tip = (1.36 + way[0] * long, way[1] * long)
        stick(m, out, tip, "canvasRed", 0.09, 0.05, 5)
    # Plaster, on it and on the stick, crosswise as people put it.
    m.box(0.22, 0.07, 0.2).at(0, -0.035, 1.36).paint("skinLight")
    m.box(0.23, 0.2, 0.07).at(0, -0.1, 1.36).paint("paintWhite")
    for z in (0.5, 0.78):
        ring_on(m, z, "skinLight", 0.085, 0.1, 5)
    reel(m, "iron", "feltRed", 0.1)
