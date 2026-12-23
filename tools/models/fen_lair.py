"""
Mistmere Fen's stone places (tasks 3.2 and 3.5): the shrines, the bell-wright's
yard, the vault of faces, and the gate and the pale ring behind it where
Ithmere wakes.

The gate and the ring are moon white and porcelain, and nothing else in the
Fen is. Nothing here has writing on it, and nothing says whose faces they are.
"""

import math

from fen_growth import limb
from fen_village import paper_lamp
from kit import model
from mistmere_fen import GROUP


def built(name, variants=1, sits="ground"):
    return model(name, GROUP, variants=variants, sits=sits)


def moon_glass(m, x, y, z, r, lit):
    """A round lamp, white like the moon."""
    globe = m.ball(r).at(x, y, z)
    globe.paint("moonWhite" if lit else "fenStoneTop")
    if lit:
        globe.use("lamp")
        m.light(x, y + r, z)


def tiled(m, width, depth, y, rise, colours=("dropRock", "fenStoneWet")):
    """A small tiled roof in two courses, its corners turned up a little."""
    for i, (k0, k1, a, b) in enumerate(((1.0, 0.56, 0.0, 0.52), (0.62, 0.12, 0.46, 1.0))):
        w0, w1, d0, d1 = width * k0 / 2, width * k1 / 2, depth * k0 / 2, depth * k1 / 2
        m.loft([
            [(-w0, y + rise * a + 0.05, -d0), (w0, y + rise * a + 0.05, -d0), (w0, y + rise * a + 0.05, d0), (-w0, y + rise * a + 0.05, d0)],
            [(-w1, y + rise * b, -d1), (w1, y + rise * b, -d1), (w1, y + rise * b, d1), (-w1, y + rise * b, d1)],
        ]).paint(colours[i])
    m.box(width + 0.04, 0.07, depth + 0.04).at(0, y, 0).paint("bogWood")


@built("offering-shrine")
def offering_shrine(m, v):
    """
    The shrine on the mound: a dark roof over a pale stone, a white bowl
    before it that takes a coin or a fish, and a lamp at each side.
    """
    m.box(2.2, 0.16, 2.2).paint("fenStone")
    m.box(1.9, 0.12, 1.9).at(0, 0.16, 0).paint("fenStoneTop")
    for x in (-0.72, 0.72):
        for z in (-0.72, 0.3):
            m.box(0.15, 1.75, 0.15).at(x, 0.28, z).paint("bogWood")
    m.box(1.2, 1.1, 0.5).at(0, 0.28, -0.5).paint("fenStoneTop")
    m.box(0.7, 0.66, 0.1).at(0, 0.48, -0.24).paint("fenStoneWet")
    m.lathe([(0.0, 0), (0.13, 0.03), (0.16, 0.14), (0.0, 0.32)], 7).at(0, 0.56, -0.16).paint("moonWhite").use("lamp")
    m.light(0, 0.9, 0.4)
    m.cylinder(0.2, 0.42, 8, top=0.14).at(0, 0.28, 0.62).paint("fenStone")
    m.lathe([(0.1, 0), (0.34, 0.12), (0.4, 0.24), (0.33, 0.24), (0.12, 0.14)], 10).at(0, 0.68, 0.62).paint("paintWhite")
    m.cylinder(0.29, 0.02, 9).at(0, 0.84, 0.62).paint("ice")
    with m.group() as roof:
        tiled(m, 2.4, 2.2, 0, 0.85)
        m.ball(0.11).at(0, 0.8, 0).paint("moonWhite")
    roof.at(0, 2.02, -0.2)
    for x in (-0.9, 0.9):
        m.box(0.04, 0.3, 0.04).at(x, 1.72, 0.66).paint("rope")
        paper = m.box(0.2, 0.28, 0.2).at(x, 1.46, 0.66)
        paper.paint("moonWhite").use("lamp")
    for i in range(5):
        m.box(0.14, 0.34, 0.03).at(-0.5 + i * 0.25, 1.66, 0.92).paint("paintWhite")


def pillar(m, stone, lit, lean):
    with m.group() as whole:
        m.box(0.86, 0.22, 0.86).at(0, -0.06, 0).paint(stone)
        m.box(0.5, 1.2, 0.5).at(0, 0.16, 0).paint(stone)
        m.box(0.62, 0.12, 0.62).at(0, 0.98, 0).paint("fenStoneTop" if lit else "fenStone")
        m.box(0.3, 0.3, 0.06).at(0, 1.12, 0.24).paint("fenStoneWet")
        m.box(0.62, 0.42, 0.1).at(0, 1.1, -0.22).paint(stone)
        for x in (-0.25, 0.25):
            m.box(0.12, 0.42, 0.4).at(x, 1.1, 0.04).paint(stone)
        with m.group() as roof:
            tiled(m, 1.0, 0.95, 0, 0.42)
        roof.at(0, 1.52, 0)
        m.cylinder(0.14, 0.07, 7, top=0.19).at(0, 0.16, 0.46).paint("paintWhite")
    whole.tilt(*lean)


@built("pillar-shrine", 3)
def pillar_shrine(m, v):
    """A leaning pillar under a little tiled roof, with a niche for a lamp and a bowl at its foot."""
    pillar(m, "fenStone", True, ((3, -4), (-4, 3), (2, 6))[v])
    m.ball(0.1).at(0, 1.14, 0.18).paint("moonWhite").use("lamp")
    if v == 1:
        m.box(0.36, 0.06, 0.3).at(0.1, 1.98, -0.05).paint("fenMossSun")
    elif v == 2:
        for i in range(3):
            m.box(0.07, 0.26, 0.02).at(-0.16 + i * 0.16, 0.7, 0.27).paint("paintWhite")


@built("dark-shrine", 2)
def dark_shrine(m, v):
    """The same shape gone out. Lit again, four cut lines show in the stone."""
    pillar(m, "fenStoneWet", False, (4, 5))
    lamp = m.ball(0.11).at(0.02, 1.14, 0.2)
    lamp.paint("lantern" if v else "fenStoneWet")
    m.box(0.3, 0.08, 0.26).at(0.12, 1.98, 0.02).paint("fenMoss")
    if v:
        lamp.use("lamp")
        m.light(0, 1.3, 0.5)
        for i in range(4):
            m.box(0.3 - i * 0.05, 0.03, 0.03).at(0, 0.42 + i * 0.12, 0.27).paint("windowLit").use("lamp")


@built("moon-lamp")
def moon_lamp(m, v):
    m.cylinder(0.24, 0.12, 8).paint("fenStone")
    m.cylinder(0.12, 0.5, 7, top=0.15).at(0, 0.1, 0).paint("fenStoneTop")
    m.cylinder(0.24, 0.07, 8).at(0, 0.58, 0).paint("fenStoneTop")
    moon_glass(m, 0, 0.62, 0, 0.17, True)
    m.cylinder(0.2, 0.05, 8, top=0.08).at(0, 0.94, 0).paint("fenStone")


# --- The bell-wright's yard --------------------------------------------------------------


@built("bell-mould")
def bell_mould(m, v):
    """A brick ring for casting a bell, far wider than the one in the tower."""
    count = 12
    for i in range(count):
        if i == 3:
            continue
        a = (i + 0.5) / count * math.tau
        m.box(0.56, 0.72 if i % 3 else 0.58, 0.3).turn(90 - math.degrees(a)).at(0.95 * math.cos(a), 0, 0.95 * math.sin(a)).paint(
            "kilnBrick" if i % 2 else "fenRootTop"
        )
    m.cylinder(0.84, 0.12, 10).paint("peat")
    m.lathe([(0.5, 0.1), (0.46, 0.4), (0.2, 0.72), (0, 0.76)], 9).paint("peat")


@built("cracked-bell")
def cracked_bell(m, v):
    """The other bell's elder sister, cracked in the casting, in a timber hoist."""
    for x in (-1.25, 1.25):
        for z in (-0.6, 0.6):
            m.box(0.16, 2.7, 0.16).tilt(x=-z * 20).at(x, 0, z).paint("bogWood")
    m.box(2.9, 0.2, 0.2).at(0, 2.5, 0).paint("bogWood")
    for x in (-0.16, 0.16):
        m.box(0.05, 0.6, 0.05).at(x, 1.95, 0).paint("rope")
    m.lathe([(0.82, 0.42), (0.85, 0.52), (0.74, 0.62), (0.6, 1.0), (0.52, 1.5), (0.34, 1.82), (0, 1.9)], 11).paint("bronzeDark")
    m.lathe([(0.63, 0.96), (0.61, 1.08)], 11).paint("bronze")
    for x, y, tall, lean in ((0.06, 0.44, 0.4, 9), (0.0, 0.8, 0.4, -14), (0.1, 1.14, 0.32, 10)):
        m.box(0.07, tall, 0.12).tilt(z=lean).at(x, y, 0.72 - (y - 0.44) * 0.28).paint("eye")


@built("clapper-block")
def clapper_block(m, v):
    """A stone with a long dent in it. Something the length of an arm lay here."""
    m.box(0.62, 0.32, 0.62).turn(6).paint("fenStone")
    m.box(0.2, 0.02, 0.5).turn(20).at(0, 0.32, 0).paint("fenStoneWet")
    m.cylinder(0.13, 0.02, 7).at(0.08, 0.32, 0.18).paint("fenStoneWet")


@built("moss-vault", 2)
def moss_vault(m, v):
    """
    A hump of moss nobody looks at twice, with a low door at its back, +z.
    In the second version somebody has put a light in, and there are faces.
    """
    m.loft([
        [(-1.6, 0, -1.3), (1.6, 0, -1.3), (1.6, 0, 1.05), (-1.6, 0, 1.05)],
        [(-1.45, 0.9, -1.15), (1.45, 0.9, -1.15), (1.4, 0.95, 1.0), (-1.4, 0.95, 1.0)],
        [(-0.9, 1.6, -0.7), (0.9, 1.6, -0.7), (0.95, 1.65, 0.85), (-0.95, 1.65, 0.85)],
    ]).paint("fenMoss")
    for x, y, z, r in ((-0.7, 1.15, -0.5, 0.75), (0.5, 1.3, -0.3, 0.8), (1.0, 0.7, -0.8, 0.6), (-1.1, 0.5, 0.2, 0.55), (0.0, 1.5, 0.3, 0.55)):
        m.ball(r).scale(1, 0.42, 1).at(x, y, z).paint("fenMossSun" if r > 0.7 else "fenMoss")
    for x in (-0.62, 0.62):
        m.box(0.26, 1.15, 0.34).at(x, 0, 1.06).paint("fenStoneWet")
    m.box(1.6, 0.26, 0.4).at(0, 1.12, 1.06).paint("fenStone")
    if v == 0:
        m.box(1.0, 1.12, 0.1).at(0, 0, 1.06).paint("bogWood")
        return
    m.box(1.0, 1.12, 0.06).at(0, 0, 1.02).paint("windowLit").use("lamp")
    m.light(0, 0.7, 1.2)
    for i in range(6):
        x, y = -0.32 + (i % 3) * 0.32, 0.72 if i < 3 else 0.3
        m.lathe([(0.0, -0.13), (0.1, -0.03), (0.08, 0.1), (0.0, 0.14)], 6).scale(1, 1, 0.4).at(x, y + 0.12, 1.1).paint("paintWhite")


# --- The gate and the ring behind it ----------------------------------------------------------


@built("lair-causeway", 2, sits="water")
def lair_causeway(m, v):
    """Broad pale stone, 5 m across, its walking surface at y = 0."""
    m.box(5, 2.2, 5.04).at(0, -2.32, 0).paint("fenStoneWet")
    m.box(4.96, 0.2, 5.04).at(0, -0.24, 0).paint("fenStone")
    for i in range(3):
        z = -1.68 + i * 1.68
        cuts = (-2.42, -0.85 + 0.4 * ((i + v) % 2), 0.95 - 0.5 * ((i + v) % 2), 2.42)
        for a, b in zip(cuts, cuts[1:]):
            m.box(b - a - 0.06, 0.08, 1.62).at((a + b) / 2, -0.07 + m.between(-0.012, 0.0), z).paint(
                m.pick(("moonWhite", "fenStoneTop", "fenStoneTop"))
            )


@built("lair-ring", 2, sits="water")
def lair_ring(m, v):
    """
    One of eight straight sides of the ring round the basin: 12.43 m along
    its outer edge, 6 m deep, the basin on the -z side. It carries no
    pattern, so that nothing on it passes for the mark of an attack.
    """
    half_out, half_in = 6.215, 3.73
    outline = [(-half_in, -3), (half_in, -3), (half_out, 3), (-half_out, 3)]
    m.land(outline, -0.05, -2.3, 0.1).paint("fenStoneWet")
    m.land(outline, -0.03, -0.3).paint("fenStone")
    rows = 3
    for r in range(rows):
        z0, z1 = -3 + r * 2, -1 + r * 2
        w0 = half_in + (half_out - half_in) * r / rows
        w1 = half_in + (half_out - half_in) * (r + 1) / rows
        count = 3 + r
        for i in range(count):
            t0, t1 = i / count * 2 - 1, (i + 1) / count * 2 - 1
            m.land([(w0 * t0 + 0.03, z0 + 0.03), (w0 * t1 - 0.03, z0 + 0.03), (w1 * t1 - 0.03, z1 - 0.03), (w1 * t0 + 0.03, z1 - 0.03)],
                   m.between(-0.008, 0.0), -0.1).paint("fenStoneTop" if (i + r + v) % 3 else "moonWhite")
    # A low worn kerb along the outer edge, and along the basin.
    m.box(11.9, 0.1, 0.3).at(0, 0, 2.82).paint("fenStoneTop")
    m.box(7.3, 0.08, 0.26).at(0, 0, -2.86).paint("moonWhite")


@built("mask-gate")
def mask_gate(m, v):
    """
    The Gate of Three Faces: four leaning black timbers and what they carry.
    It is as deep as a person is tall, so that from the side it is still a gate.
    """
    for x, lean in ((-3.0, -5), (3.0, 5)):
        for z in (-0.55, 0.55):
            m.box(0.5, 4.9, 0.5).tilt(z=lean, x=-z * 5).at(x, -0.1, z).paint("bogWood")
        m.box(1.0, 0.5, 1.8).at(x * 1.02, 0, 0).paint("fenStone")
        m.box(0.44, 0.34, 1.7).at(x * 0.95, 2.4, 0).paint("fenRoot")
    # One arch of root, grown from post to post, with no beam and nothing that sticks out past the
    # posts: two posts under two straight beams would be a real gate of real shrines.
    limb(m, [(-3.35, 3.5, 0, 0.34), (-3.0, 4.5, 0.05, 0.42), (-1.7, 5.2, 0.05, 0.46), (0, 5.42, 0, 0.5),
             (1.7, 5.24, -0.05, 0.44), (3.0, 4.5, 0, 0.4), (3.35, 3.4, 0, 0.3)], "bogWood", 6)
    # A thinner one winds up the left post, over the top of the arch, and lets go halfway down the right.
    limb(m, [(-3.75, 0.4, 0.5, 0.2), (-2.7, 1.9, 0.75, 0.2), (-3.5, 3.4, 0.6, 0.18), (-2.3, 4.85, 0.5, 0.2),
             (-0.6, 5.75, 0.3, 0.18), (1.3, 5.6, 0.42, 0.17), (2.75, 4.6, 0.55, 0.14), (2.5, 3.6, 0.7, 0.07)], "fenRoot", 5)
    for x, top, long in ((-2.4, 4.75, 0.9), (-0.7, 5.15, 0.6), (0.75, 5.15, 0.7), (2.4, 4.7, 1.0)):
        m.loft([[(x - 0.13, top, 0.3), (x + 0.13, top, 0.3), (x, top, 0.5)], [(x, top - long, 0.4)] * 3]).paint("fenMoss").use("leaves")


@built("gate-roots", 2)
def gate_roots(m, v):
    """What holds the gate shut: a knot of roots, and the same roots drawn aside."""
    for i in range(8):
        side = -1 if i % 2 else 1
        z = -0.45 + 0.13 * i
        if v == 0:
            limb(m, [(side * 3.0, 0.1 + 0.25 * i, z, 0.2), (side * 1.3, 0.7 + 0.32 * i, z + 0.1, 0.24),
                     (-side * 0.6, 1.5 + 0.16 * i, z, 0.2), (-side * 2.7, 0.8 + 0.34 * ((i * 3) % 7), z - 0.1, 0.12)],
                 "fenRoot" if i % 3 else "fenRootTop", 5)
        else:
            limb(m, [(side * 3.0, 0.06 + 0.1 * i, z, 0.2), (side * 2.6, 1.1 + 0.2 * i, z + 0.15, 0.22),
                     (side * 3.0, 2.2 + 0.18 * i, z, 0.14)], "fenRoot" if i % 3 else "fenRootTop", 5)
    if v == 0:
        m.lathe([(0.0, -0.5), (0.52, -0.3), (0.62, 0.05), (0.4, 0.42), (0.0, 0.55)], 7).at(0, 1.75, 0.1).paint("fenRootTop")


@built("gate-mask", 3)
def gate_mask(m, v):
    """
    One of the three white faces on the beam: eyes shut; the lids a little
    up; open, with a light behind them.
    """
    m.lathe([(0.0, -0.8), (0.34, -0.66), (0.58, -0.2), (0.62, 0.22), (0.46, 0.62), (0.0, 0.78)], 10).scale(1, 1, 0.4).at(0, 0.8, 0).paint("paintWhite")
    for side in (-1, 1):
        x = side * 0.25
        if v == 0:
            m.box(0.27, 0.05, 0.05).tilt(z=side * 8).at(x, 0.84, 0.23).paint("clothNavy")
        else:
            m.box(0.27, 0.07 if v == 1 else 0.15, 0.05).at(x, 0.82, 0.23).paint("wisp" if v == 2 else "clothNavy")
            if v == 2:
                m.box(0.23, 0.11, 0.05).at(x, 0.84, 0.25).paint("wisp").use("flame")
        m.box(0.3, 0.05, 0.05).tilt(z=side * -14).at(x, 1.06, 0.22).paint("sunGold")
        m.cylinder(0.08, 0.03, 7).tilt(x=90).at(side * 0.36, 0.58, 0.2).paint("paintBlue")
    m.box(0.1, 0.24, 0.1).at(0, 0.6, 0.23).paint("paintWhite")
    m.box(0.18, 0.05, 0.04).at(0, 0.4, 0.24).paint("paintBlue")
    m.box(0.09, 0.26, 0.05).at(0, 1.16, 0.2).paint("sunGold")


@built("lair-lamp", 2)
def lair_lamp(m, v):
    m.box(0.4, 0.16, 0.4).paint("fenStone")
    m.box(0.18, 1.6, 0.18).at(0, 0.1, 0).paint("fenStoneTop")
    m.box(0.36, 0.08, 0.36).at(0, 1.66, 0).paint("fenStoneTop")
    moon_glass(m, 0, 1.72, 0, 0.18, v == 1)
    m.pyramid(0.44, 0.16, 0.44).at(0, 2.06, 0).paint("fenStone")


@built("lair-well")
def lair_well(m, v):
    """A dark round grate, flush with the stone, where the water comes up."""
    m.cylinder(0.8, 0.03, 12).paint("fenStoneWet")
    for x in (-0.4, 0, 0.4):
        m.box(0.09, 0.02, 1.3).at(x, 0.025, 0).paint("dropRock")


@built("moon-mirror", 2)
def moon_mirror(m, v):
    """A broken disc on a foot. Whatever the hour, it shows a full moon."""
    m.box(0.62, 0.14, 0.46).paint("fenStone")
    m.box(0.12, 0.34, 0.12).at(0, 0.12, 0).paint("bronzeDark")
    with m.group() as disc:
        m.cylinder(0.38, 0.07, 11).tilt(x=78).at(0, 0, 0).paint("bronzeDark")
        m.cylinder(0.31, 0.03, 11).tilt(x=78).at(0, 0.012, 0.065).paint("ice")
        m.cylinder(0.15, 0.03, 8).tilt(x=78).at(0.04, 0.03, 0.088).paint("moonWhite").use("lamp")
    disc.at(0, 0.68, 0)
    if v:
        m.box(0.3, 0.26, 0.14).turn(20).at(0.3, 0.84, 0.03).paint("fenStone")


# --- The way in -----------------------------------------------------------------------------


@built("lamp-pillar", 2, sits="water")
def lamp_pillar(m, v):
    """A square stone in the water with a lamp on it: one of four pairs along the way in."""
    m.box(0.72, 2.2, 0.72).at(0, -1.2, 0).paint("fenStoneWet")
    m.box(0.8, 0.14, 0.8).at(0, 0.98, 0).paint("fenStone")
    m.box(0.76, 0.18, 0.76).at(0, 0.02, 0).paint("fenMoss")
    for x in (-0.24, 0.24):
        for z in (-0.24, 0.24):
            m.box(0.07, 0.72, 0.07).at(x, 1.1, z).paint("bogWood")
    glass = m.box(0.4, 0.56, 0.4).at(0, 1.18, 0)
    if v:
        glass.paint("lantern").use("lamp")
        m.light(0, 1.5, 0)
    else:
        glass.paint("lanternUnlit")
    m.pyramid(0.86, 0.42, 0.86).at(0, 1.8, 0).paint("dropRock")


@built("spirit-lantern", 2)
def spirit_lantern(m, v):
    """An amber paper lamp with a pale blue heart. The second hangs from the bow of a boat."""
    if v:
        m.box(0.06, 0.8, 0.06).tilt(x=18).at(0, 0, 0).paint("bogWood")
        m.box(0.05, 0.05, 0.34).at(0, 0.78, 0.36).paint("bogWood")
    with m.group() as lamp:
        m.box(0.34, 0.05, 0.34).at(0, 0, 0).paint("bogWood")
        m.box(0.28, 0.32, 0.28).at(0, 0.05, 0).paint("lantern").use("flame")
        for x in (-0.142, 0.142):
            m.box(0.02, 0.18, 0.14).at(x, 0.12, 0).paint("wisp").use("flame")
        for z in (-0.142, 0.142):
            m.box(0.14, 0.18, 0.02).at(0, 0.12, z).paint("wisp").use("flame")
        m.pyramid(0.4, 0.14, 0.4).at(0, 0.37, 0).paint("bogWood")
        m.box(0.04, 0.12, 0.04).at(0, 0.48, 0).paint("rope")
    lamp.at(0, 0.2 if v else 0, 0.5 if v else 0)
