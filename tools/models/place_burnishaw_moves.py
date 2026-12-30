"""
Whatever moves in Burnishaw (task 5.138): Grand Patience, the crane, whose top turns on a foot
that stays; the ship that it lifts; the two trains; the cages of the steam lifts; the leaves of
the Courtesy; the airships, and what they let fall. The page moves them by the room's clock
(`apps/client/src/burnishaw`). How big each is, is written in packages/content/src/burnishaw.ts.
"""

import math

from kit import model
from place_burnishaw import BRASS, BRICK, BRICKS, COPPER, GOLD, GREEN, IRON, PALE, QUAY, STONE
from place_burnishaw_things import TRIM, around, finial, lamp, pane
from place_rosewater_things import arch

#: Metres over the quay: where the foot ends and the top begins to turn, and the beam that the hook hangs from.
TURNS, BEAM = 31.0, 38.6


def here(name, variants=1, sits="ground"):
    return model("burn-" + name, "islet-burnishaw-moves", variants=variants, sits=sits)


def beam(m, a, b, thick, colour):
    """A square bar from one spot to another."""
    (ax, ay, az), (bx, by, bz) = a, b
    dx, dy, dz = bx - ax, by - ay, bz - az
    flat_ = math.hypot(dx, dz) or 1e-6
    t = thick / 2
    # Across it, level; and across that, up.
    ux, uz = -dz / flat_, dx / flat_
    if math.hypot(dx, dz) < 1e-3:
        ux, uz = 1, 0
    long = math.sqrt(dx * dx + dy * dy + dz * dz)
    vx, vy, vz = (dy * uz) / long, (dz * ux - dx * uz) / long, (-dy * ux) / long
    ring = lambda x, y, z: [(x + t * (p * ux + q * vx), y + t * q * vy, z + t * (p * uz + q * vz)) for p, q in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    return m.loft([ring(ax, ay, az), ring(bx, by, bz)]).paint(colour)


def lattice(m, at, y0, y1, w0, w1, floors, thick=0.36, colour=IRON):
    """A tower of four posts with crosses between them, narrower as it goes up."""
    wide = lambda y: w0 + (w1 - w0) * (y - y0) / (y1 - y0)
    corner = lambda k, y: (at[0] + wide(y) * (-1, 1, 1, -1)[k], y, at[1] + wide(y) * (-1, -1, 1, 1)[k])
    for k in range(4):
        beam(m, corner(k, y0), corner(k, y1), thick, colour)
    for f in range(floors):
        a, b = y0 + (y1 - y0) * f / floors, y0 + (y1 - y0) * (f + 1) / floors
        for k in range(4):
            j = (k + 1) % 4
            beam(m, corner(k, a), corner(j, b), thick * 0.5, colour)
            beam(m, corner(j, a), corner(k, b), thick * 0.5, colour)
            beam(m, corner(k, b), corner(j, b), thick * 0.7, BRASS)


@model("burn-crane-foot", "islet-burnishaw-patience", sits="ground")
def foot(m, v):
    """The foot of Grand Patience: an engine house on eight sides with lit arches, and a tower of iron with brass at every storey."""
    m.lathe([(6.4, 0), (6.4, 0.8), (5.9, 1.0), (5.7, 6.6), (6.3, 7.0), (6.3, 7.6)], 8).paint(BRICK)
    m.lathe([(6.5, 0), (6.5, 0.5)], 8).at(0, 7.3, 0).paint(TRIM)
    m.lathe([(6.6, 0), (6.6, 0.6)], 8).paint(STONE)
    for i in range(8):
        a = i / 8 * math.tau
        if math.sin(a) < -0.4 or math.cos(a) < -0.9:
            continue
        with m.group() as one:
            if i == 2:
                arch(m, 0, 0.6, 0, 2.6, 4.4, 0.14).paint(TRIM)
                arch(m, 0, 0.6, 0.08, 2.1, 4.0, 0.14).paint(GREEN)
                m.box(0.1, 3.6, 0.06).at(0, 0.6, 0.24).paint(BRASS)
            else:
                pane(m, 0, 1.6, 0, 2.2, 4.0, 3)
        one.turn(math.degrees(math.pi / 2 - a)).at(5.34 * math.cos(a), 0, 5.34 * math.sin(a))
    lattice(m, (0, 0), 7.7, TURNS - 1.4, 3.3, 2.3, 4)
    # The great weight that drives it, in the middle of the tower, and the chain it hangs by.
    m.lathe([(1.2, 0), (1.3, 0.3), (1.3, 2.6), (1.0, 3.2), (0.3, 3.5)], 10).at(0, 13, 0).paint("crownGold")
    m.box(0.18, 13, 0.18).at(0, 16.4, 0).paint(IRON)
    m.lathe([(3.5, 0), (3.7, 0.4), (3.7, 1.0), (3.2, 1.4)], 16).at(0, TURNS - 1.5, 0).paint(BRASS)
    for i in range(16):
        a = i / 16 * math.tau
        m.box(0.5, 0.7, 0.5).turn(-math.degrees(a)).at(3.8 * math.cos(a), TURNS - 1.3, 3.8 * math.sin(a)).paint(GOLD)
    for y in (14.0, 20.0, 26.0):
        for sx in (-1, 1):
            lamp(m, sx * 3.0, y, 3.0, 0.3)
    m.light(0, 14, 4)
    m.light(0, 22, 4)
    m.stands(12.4)


@here("crane-top")
def top(m, v):
    """What turns: the house with a clock on every side, the beam out along +z, the arm behind it with its weights, and a crown."""
    y0 = 0.0
    m.lathe([(3.3, 0), (3.5, 0.5), (3.5, 0.9)], 12).paint(PALE)
    m.box(6.0, 6.0, 6.0).at(0, 0.9, 0).paint(BRICK)
    for sx in (-1, 1):
        for sz in (-1, 1):
            m.box(0.8, 6.0, 0.8).at(sx * 2.9, 0.9, sz * 2.9).paint(PALE)
    m.box(7.0, 0.5, 7.0).at(0, 6.7, 0).paint(TRIM)

    def dial(wide, turn):
        m.cylinder(2.2, 0.16, 18).tilt(x=90).at(0, 3.8, 0.02).paint(BRASS)
        m.cylinder(1.9, 0.16, 18).tilt(x=90).at(0, 3.8, 0.1).paint("lampPaper").use("window")
        for i in range(12):
            a = i / 12 * math.tau
            m.box(0.12, 0.36, 0.05).tilt(z=-math.degrees(a)).at(1.5 * math.sin(a), 3.8 + 1.5 * math.cos(a), 0.28).paint(IRON)
        m.box(0.16, 1.0, 0.05).tilt(z=50).at(0, 3.8, 0.3).paint(IRON)
        m.box(0.12, 1.5, 0.05).tilt(z=-20).at(0, 3.8, 0.32).paint(IRON)

    around(m, 6.0, 6.0, dial, (90, 180, 270))
    # The copper roof, and the mast that the beam hangs from.
    m.loft([[(-3.6, 7.2, -3.6), (3.6, 7.2, -3.6), (3.6, 7.2, 3.6), (-3.6, 7.2, 3.6)], [(-2.0, 9.2, -2.0), (2.0, 9.2, -2.0), (2.0, 9.2, 2.0), (-2.0, 9.2, 2.0)]]).paint(GREEN)
    lattice(m, (0, 0), 9.0, 21.0, 1.9, 0.6, 3, 0.3)
    m.lathe([(1.3, 0), (1.3, 0.4), (1.0, 0.5), (1.0, 1.9), (1.4, 2.0), (0.9, 2.7), (0.2, 3.3)], 8).at(0, 21, 0).paint("crownGold")
    m.lathe([(1.04, 0), (1.04, 1.2)], 8).at(0, 21.6, 0).paint("windowLit").use("lamp")
    finial(m, 0, 24.0, 0, 0.9)
    # The beam: three bars with crosses between them.
    y, far = BEAM - TURNS, 29.0
    tip = lambda t: (1.2 - 0.6 * t, 1.6 - 0.9 * t)
    n = 8
    for k in range(3):
        def bar(t, k=k):
            w, h = tip(t)
            z = 3 + (far - 3) * t
            return ((-w, y, z), (w, y, z), (0, y + h, z))[k]

        beam(m, bar(0), bar(1), 0.36, (IRON, IRON, BRASS)[k])
    for i in range(n):
        a, b = i / n, (i + 1) / n
        wa, ha = tip(a)
        wb, hb = tip(b)
        za, zb = 3 + (far - 3) * a, 3 + (far - 3) * b
        beam(m, (-wa, y, za), (wb, y, zb), 0.16, IRON)
        for s in (-1, 1):
            beam(m, (s * wa, y, za), (0, y + hb, zb), 0.16, IRON)
            beam(m, (s * wb, y, zb), (0, y + hb, zb), 0.16, BRASS)
        if i % 2:
            lamp(m, 0, y - 0.8, zb, 0.24)
    for t in (0.45, 1.0):
        beam(m, (0, 20.6, 0), (0, y + tip(t)[1], 3 + (far - 3) * t), 0.18, "fishSilver")
    m.cylinder(0.9, 0.5, 12).tilt(z=90).at(0.25, y - 0.2, 26).paint(BRASS)
    # Behind it: the arm with four weights of brass, and the drum.
    for s in (-1, 1):
        beam(m, (s * 1.3, y, -3), (s * 1.3, y, -13), 0.4, IRON)
        beam(m, (s * 1.3, y, -13), (0, 20.4, 0), 0.18, "fishSilver")
    m.box(3.4, 0.4, 0.6).at(0, y - 0.2, -13).paint(IRON)
    for i in range(4):
        m.box(3.6, 3.0, 1.2).at(0, y - 3.2, -7.2 - i * 1.5).paint(("crownGold", "crownGoldDark")[i % 2])
    with m.group() as drum:
        m.lathe([(1.5, 0), (1.5, 0.3), (1.0, 0.3), (1.0, 2.4), (1.5, 2.4), (1.5, 2.7)], 12).paint(COPPER)
    drum.tilt(z=90).at(1.35, y + 1.4, -4.6)
    m.light(0, 4, 5)


@here("cog", variants=2, sits="free")
def cog(m, v):
    """A great cogwheel, its face to +z, with six arms. 0 is three metres across, 1 is five."""
    r = (1.5, 2.5)[v]
    teeth = (12, 18)[v]
    rings = 14
    for i in range(rings):
        a, b = i / rings * math.tau, (i + 1) / rings * math.tau
        m.loft([[(q * math.cos(t), q * math.sin(t), z) for q, z in ((r * 0.72, -0.2), (r * 0.9, -0.2), (r * 0.9, 0.2), (r * 0.72, 0.2))] for t in (a, b)]).paint(BRASS)
    for i in range(teeth):
        a = i / teeth * math.tau
        beam(m, (r * 0.88 * math.cos(a), r * 0.88 * math.sin(a), 0), (r * math.cos(a), r * math.sin(a), 0), 0.3 * r / 1.5, GOLD)
    for i in range(6):
        a = i / 6 * math.tau
        beam(m, (0, 0, 0), (r * 0.76 * math.cos(a), r * 0.76 * math.sin(a), 0), 0.2 * r / 1.5, COPPER)
    m.cylinder(r * 0.2, 0.6, 8).tilt(x=90).at(0, 0, -0.3).paint(IRON)


@here("hook", sits="free")
def hook(m, v):
    """The hook with its block, and a beam under it that four slings hang from. What it takes hold of is five metres under it."""
    m.lathe([(0.3, 0), (0.7, 0.3), (0.7, 1.2), (0.3, 1.5)], 8).at(0, -1.6, 0).paint("canvasRed")
    m.lathe([(0.74, 0), (0.74, 0.2)], 8).at(0, -1.0, 0).paint(BRASS)
    m.box(0.24, 0.9, 0.24).at(0, -2.4, 0).paint("fishSilver")
    m.box(0.5, 0.4, 7.4).at(0, -2.7, 0).paint(BRASS)
    for z in (-3.5, 3.5):
        for s in (-1, 1):
            beam(m, (0, -2.6, z), (s * 1.9, -5.4, z), 0.12, IRON)


@here("cable", sits="free")
def cable(m, v):
    """One metre of wire rope, downwards: the page stretches it."""
    for x in (-0.24, 0.24):
        m.box(0.1, 1, 0.1).at(x, -1, 0).paint("clothGrey")


@here("ship", sits="water")
def ship(m, v):
    """The ship that is lifted: a stout little steamer, red under the water and cream over it, with a brass line and a yellow funnel."""
    def ring(y, w, l, bow=0.0):
        return [(-w * 0.7, y, -l), (w * 0.7, y, -l), (w, y, -l * 0.6), (w, y, l * 0.35), (w * 0.55, y, l * 0.78), (0, y + bow, l), (-w * 0.55, y, l * 0.78), (-w, y, l * 0.35), (-w, y, -l * 0.6)]

    m.loft([ring(-1.7, 0.5, 4.8), ring(-1.2, 1.5, 6.0), ring(0.0, 2.0, 6.6)]).paint("canvasRed")
    m.loft([ring(0.0, 2.02, 6.62), ring(0.24, 2.08, 6.7)]).paint(IRON)
    m.loft([ring(0.24, 2.06, 6.68), ring(1.3, 2.24, 7.0, 0.7)]).paint("porcelain")
    m.loft([ring(1.28, 2.26, 7.04, 0.7), ring(1.46, 2.26, 7.04, 0.7)]).paint(BRASS)
    m.loft([ring(1.4, 1.96, 6.4), ring(1.5, 1.96, 6.4)]).paint("boxWoodLight")
    m.box(2.6, 1.7, 4.6).at(0, 1.5, -0.6).paint("boxWood")
    m.box(3.0, 0.2, 5.2).at(0, 3.2, -0.6).paint(PALE)
    for z in (-2.2, -1.1, 0, 1.1):
        for s in (-1, 1):
            m.cylinder(0.3, 0.1, 8).tilt(z=90).at(s * 1.32 + 0.05, 2.4, z).paint("windowLit").use("window")
    m.box(2.0, 1.5, 1.6).at(0, 3.4, 1.0).paint("porcelain")
    m.box(2.1, 0.7, 1.7).at(0, 3.9, 1.0).paint("windowLit").use("window")
    m.box(2.5, 0.2, 2.1).at(0, 4.9, 1.0).paint(GREEN)
    m.lathe([(0.8, 0), (0.72, 2.8), (0.8, 3.0)], 10).at(0, 3.4, -1.4).paint("crownGold")
    m.lathe([(0.84, 0), (0.84, 0.6)], 10).at(0, 5.5, -1.4).paint("canvasRed")
    m.box(0.16, 4.4, 0.16).at(0, 1.5, 4.0).paint("boxWoodDark")
    m.box(0.16, 3.4, 0.16).at(0, 1.5, -4.6).paint("boxWoodDark")
    m.cylinder(0.7, 0.16, 8).tilt(x=90).at(0, -1.2, -6.2).paint(BRASS)
    lamp(m, 0, 5.2, 1.0, 0.24)


@here("engine-small", sits="ground")
def loco(m, v):
    """The little engine of the Ninepenny Line, bow to +z: green and brass, with a copper dome and a tall chimney."""
    m.box(1.9, 0.3, 4.4).at(0, 0.6, 0).paint(IRON)
    for z in (-1.4, -0.1, 1.3):
        for s in (-1, 1):
            m.cylinder(0.46, 0.14, 10).tilt(z=90).at(s * 0.68 + 0.07, 0.58, z).paint("canvasRed")
            m.cylinder(0.16, 0.18, 6).tilt(z=90).at(s * 0.72 + 0.09, 0.58, z).paint(BRASS)
    for s in (-1, 1):
        m.box(0.1, 0.14, 2.9).at(s * 0.86, 0.6, 0).paint("fishSilver")
    with m.group() as drum:
        m.lathe([(0.7, 0), (0.7, 2.6), (0.5, 2.7)], 10).paint(GREEN)
        for y in (0.3, 1.2, 2.2):
            m.lathe([(0.74, 0), (0.74, 0.12)], 10).at(0, y, 0).paint(BRASS)
    drum.tilt(x=90).at(0, 1.6, -0.5)
    m.lathe([(0.26, 0), (0.2, 0.9), (0.4, 1.3), (0.4, 1.5)], 8).at(0, 2.2, 1.7).paint(IRON)
    m.lathe([(0.42, 0), (0.42, 0.14)], 8).at(0, 3.5, 1.7).paint(BRASS)
    m.lathe([(0.4, 0), (0.4, 0.4), (0.2, 0.7)], 8).at(0, 2.2, 0.6).paint(COPPER)
    m.box(1.9, 0.9, 1.5).at(0, 0.9, -1.4).paint(GREEN)
    for x in (-0.86, 0.86):
        for z in (-2.05, -0.75):
            m.box(0.12, 1.4, 0.12).at(x, 1.7, z).paint(BRASS)
    m.box(2.2, 0.16, 1.9).at(0, 3.06, -1.4).paint(COPPER)
    m.lathe([(0.24, 0), (0.3, 0.3)], 8).tilt(x=90).at(0, 1.7, 2.16).paint("lantern").use("lamp")
    m.box(2.0, 0.3, 0.2).at(0, 0.6, 2.3).paint("canvasRed")
    m.light(0, 1.8, 2.8)


@here("carriage", variants=2, sits="ground")
def carriage(m, v):
    """An open carriage of the Ninepenny Line: two benches along it, brass rails, and lamps at its corners. Nothing is over those who ride."""
    m.box(2.0, 0.24, 4.6).at(0, 0.66, 0).paint(IRON)
    m.box(1.8, 0.06, 4.4).at(0, 0.9, 0).paint("boxWoodLight")
    for z in (-1.5, 1.5):
        for s in (-1, 1):
            m.cylinder(0.36, 0.12, 10).tilt(z=90).at(s * 0.66 + 0.06, 0.48, z).paint("canvasRed")
    for s in (-1, 1):
        m.box(0.1, 0.62, 4.6).at(s * 0.98, 0.86, 0).paint((GREEN, "clothNavy")[v])
        m.box(0.16, 0.1, 4.7).at(s * 0.98, 1.46, 0).paint(BRASS)
        m.box(0.08, 0.1, 4.0).at(s * 1.04, 1.1, 0).paint(GOLD)
    for s in (-1, 1):
        m.box(2.0, 0.62, 0.1).at(0, 0.86, s * 2.3).paint((GREEN, "clothNavy")[v])
        m.box(2.1, 0.1, 0.16).at(0, 1.46, s * 2.3).paint(BRASS)
        for x in (-0.94, 0.94):
            m.box(0.1, 1.5, 0.1).at(x, 1.4, s * 2.26).paint(IRON)
            lamp(m, x, 2.8, s * 2.26, 0.17)
    for z in (-1.7, 1.7):
        m.box(1.5, 0.1, 0.44).at(0, 1.3, z).paint("canvasRed")


@here("cage", sits="ground")
def cage(m, v):
    """The floor of a steam lift with a brass rail at its two shut sides. Its frame is `burn-shaft`."""
    m.box(2.2, 0.2, 2.1).at(0, -0.2, 0).paint(IRON)
    m.box(2.1, 0.04, 2.0).paint("canvasRed")
    for s in (-1, 1):
        m.box(0.1, 0.1, 2.0).at(s * 1.02, 1.0, 0).paint(BRASS)
        for z in (-0.9, 0, 0.9):
            m.box(0.08, 1.0, 0.08).at(s * 1.02, 0, z).paint(BRASS)


@here("leaf", sits="ground")
def leaf(m, v):
    """One leaf of the Courtesy, eight metres from its hinge at x = 0 out along +x: planks, brass rails and four lamps."""
    for i in range(8):
        m.box(0.98, 0.18, 5.0).at(0.5 + i, -0.18, 0).paint(("boxWood", "boxWoodLight")[i % 2])
    for s in (-1, 1):
        m.box(8.0, 0.6, 0.24).at(4, -0.66, s * 2.4).paint(IRON)
        m.box(8.0, 0.1, 0.16).at(4, 0.96, s * 2.5).paint(BRASS)
        for i in range(9):
            m.box(0.1, 1.0, 0.1).at(0.05 + i * 0.98, 0, s * 2.5).paint(IRON)
        for x in (1.6, 6.4):
            m.ball(0.2).at(x, 1.06, s * 2.5).paint("lantern").use("lamp")
    m.box(7.6, 0.03, 0.9).at(4, 0.0, 0).paint("canvasRed")


@here("airship", variants=3, sits="free")
def airship(m, v):
    """A small airship, nose to +z: a striped envelope in a net of brass, a boat of polished wood under it, and a fan behind."""
    a, b = (("canvasRed", "canvas"), ("clothTeal", "canvas"), ("crownGold", "porcelain"))[v]
    spans = [(-5.2, 0.1), (-4.0, 1.2), (-2.2, 1.9), (0, 2.1), (2.2, 1.9), (3.9, 1.2), (4.9, 0.1)]
    n = 10
    for i in range(n):
        t0, t1 = i / n * math.tau, (i + 1) / n * math.tau
        m.loft([[(0, 0, z), (r * math.cos(t0), r * math.sin(t0), z), (r * math.cos(t1), r * math.sin(t1), z)] for z, r in spans]).paint((a, b)[i % 2])
    for z, r in ((-2.2, 1.96), (2.2, 1.96)):
        for i in range(n):
            t0, t1 = i / n * math.tau, (i + 1) / n * math.tau
            beam(m, (r * math.cos(t0), r * math.sin(t0), z), (r * math.cos(t1), r * math.sin(t1), z), 0.12, BRASS)
    m.loft([[(-0.6, -4.2, -2.0), (0.6, -4.2, -2.0), (0.6, -4.2, 1.6), (0, -4.0, 2.6), (-0.6, -4.2, 1.6)], [(-0.9, -3.2, -2.3), (0.9, -3.2, -2.3), (0.9, -3.2, 1.8), (0, -3.0, 3.2), (-0.9, -3.2, 1.8)]]).paint("boxWood")
    m.box(1.9, 0.12, 4.2).at(0, -3.2, -0.2).paint(BRASS)
    for x in (-0.8, 0.8):
        for z in (-1.8, 1.4):
            beam(m, (x, -3.1, z), (x * 0.9, -1.8, z), 0.08, "rope")
    for s in (-1, 1):
        m.loft([[(s * 0.1, 0, -5.4), (s * 0.1, 0, -3.8), (s * 2.0, 0.1, -5.2)], [(s * 0.1, 0.12, -5.4), (s * 0.1, 0.12, -3.8), (s * 2.0, 0.22, -5.2)]]).paint(b)
    m.loft([[(-0.06, 0.1, -5.4), (-0.06, 0.1, -3.8), (-0.06, 2.1, -5.2)], [(0.06, 0.1, -5.4), (0.06, 0.1, -3.8), (0.06, 2.1, -5.2)]]).paint(b)
    m.box(0.16, 1.5, 0.08).at(0, -4.3, -2.6).paint(BRASS)
    m.box(1.5, 0.16, 0.08).at(0, -3.62, -2.6).paint(BRASS)
    lamp(m, 0, -4.8, 1.4, 0.28)
    lamp(m, 0, -4.8, -1.2, 0.28)


@here("parcel", sits="free")
def parcel(m, v):
    """A parcel in brown paper with a red ribbon, under a small striped parachute."""
    m.box(0.8, 0.6, 0.8).paint("crate")
    m.box(0.84, 0.62, 0.16).paint("canvasRed")
    m.box(0.16, 0.62, 0.84).paint("canvasRed")
    for x, z in ((-0.9, -0.9), (0.9, -0.9), (0.9, 0.9), (-0.9, 0.9)):
        beam(m, (0, 0.6, 0), (x, 2.2, z), 0.05, "rope")
    for i in range(8):
        a, b = i / 8 * math.tau, (i + 1) / 8 * math.tau
        m.loft([[(0, 3.0, 0)] * 3, [(1.4 * math.cos(a), 2.2, 1.4 * math.sin(a)), (1.4 * math.cos(b), 2.2, 1.4 * math.sin(b)), (0, 2.5, 0)]]).paint(("canvasRed", "canvas")[i % 2])


@model("burn-berth", "islet-burnishaw", sits="water")
def berth(m, v):
    """Where the crane's ship lies: floating booms round the water, striped, with a lamp at each corner. She lies along z."""
    w, l = 3.9, 8.4
    for s in (-1, 1):
        for i in range(6):
            m.cylinder(0.26, 2.5, 7).tilt(x=90).at(s * w, 0.02, -l + 0.15 + i * 2.8).paint(("canvasRed", "porcelain")[i % 2])
        for i in range(3):
            m.cylinder(0.26, 2.3, 7).tilt(z=90).at(w - 0.15 - i * 2.6, 0.02, s * l).paint(("porcelain", "canvasRed")[i % 2])
        for t in (-1, 1):
            m.lathe([(0.3, -0.6), (0.7, -0.1), (0.7, 0.3), (0.2, 0.6)], 8).at(s * w, 0, t * l).paint(BRASS)
            m.box(0.1, 0.8, 0.1).at(s * w, 0.5, t * l).paint(IRON)
            lamp(m, s * w, 1.3, t * l, 0.2)
    m.stands(8.6, 17.6)
