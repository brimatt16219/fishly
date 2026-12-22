"""
What grows on Coral Steps (task 2.10): corals under and over the water, and
the trees, vines and flowers of the terraces.

Corals are seen from above at an angle, so each has a shape that reads from
there: shelves, domes, thickets, tubes and fans. Those named `reef-` stand on
the lagoon's floor; the page places them below the water. The rest grow on
stone in the open air, where the falls keep them wet: this was a god's stair,
and coral here never learned that it needs the sea.
"""

import math

from coral_steps import GROUP
from kit import model


def coral(name, variants=1, sits="ground"):
    return model(name, GROUP, variants=variants, sits=sits)


@coral("reef-table", 3)
def reef_table(m, v):
    """Table coral: flat shelves stacked on a stalk."""
    lit, dark = (("coralLavender", "coralDark"), ("coralOrange", "coralDark"), ("coralPink", "coralDark"))[v]
    m.cone(0.55, 0.9, 7).paint(dark)
    for i, (y, r, x, z) in enumerate(((0.35, 0.75, 0.45, 0.25), (0.6, 1.0, -0.35, 0.1), (0.85, 1.3, 0.1, -0.1))):
        outline = [
            (x + r * m.between(0.85, 1.1) * math.cos(k / 10 * math.tau),
             z + r * 0.85 * m.between(0.85, 1.1) * math.sin(k / 10 * math.tau))
            for k in range(10)
        ]
        m.land(outline, y + 0.1, y - 0.04, -0.3).paint(dark)
        m.land([(px * 0.94 + x * 0.06, pz * 0.94 + z * 0.06) for px, pz in outline], y + 0.13, y + 0.06, 0).paint(lit)


@coral("reef-brain", 3)
def reef_brain(m, v):
    """Brain coral: a dome of thick folds with dark furrows between them."""
    size = (0.8, 1.15, 0.6)[v]
    lit, dark = (("coralYellow", "coralOrange"), ("poolMint", "clothTeal"), ("coralPink", "coralRed"))[v]
    m.ball(size, 2).cut_below(size * 0.9375).scale(1.1, 0.8, 1.0).at(0, -size * 0.75, 0).paint(dark)
    # Folds lie on the dome in rings, each leaning with the slope under it.
    for count, away, turn in ((3, 0.24, 30), (7, 0.62, 62), (9, 0.9, 80)):
        for i in range(count):
            a = i / count * math.tau + away * 3
            slope = math.degrees(math.asin(min(1, away)))
            with m.group() as fold:
                m.box(size * 0.36, size * 0.14, size * 0.2).turn(turn if i % 2 else -turn).paint(lit)
            fold.tilt(x=slope).turn(math.degrees(a)).at(
                math.sin(a) * away * size * 1.08,
                size * 0.04 + math.sqrt(max(0, 1 - away * away)) * size * 0.8,
                math.cos(a) * away * size * 0.98,
            )


@coral("reef-staghorn", 3)
def reef_staghorn(m, v):
    """Staghorn: a thicket of pale-tipped branches."""
    lit, tip = (("coralOrange", "coralYellow"), ("coralMagenta", "blossomLight"), ("fishBlue", "ice"))[v]
    for i in range(9):
        a = i / 9 * math.tau + m.between(-0.2, 0.2)
        away = m.between(0.1, 0.45)
        lean = m.between(12, 38)
        tall = m.between(0.6, 1.05)
        with m.group() as branch:
            m.cylinder(0.09, tall, 5, top=0.06).paint(lit)
            m.cylinder(0.065, 0.14, 5, top=0.03).at(0, tall, 0).paint(tip)
            with m.group() as fork:
                m.cylinder(0.06, tall * 0.45, 4, top=0.04).paint(lit)
                m.box(0.08, 0.1, 0.08).at(0, tall * 0.45, 0).paint(tip)
            fork.tilt(z=-42).at(0, tall * 0.5, 0)
        branch.tilt(x=lean).turn(math.degrees(a)).at(math.sin(a) * away, 0, math.cos(a) * away)


@coral("reef-tubes", 2)
def reef_tubes(m, v):
    """Tube sponges with dark mouths."""
    lit = ("coralLavender", "coralYellow")[v]
    for x, z, h, r in ((0, 0, 1.3, 0.2), (0.38, 0.1, 0.95, 0.17), (-0.34, 0.16, 1.05, 0.18), (0.1, 0.4, 0.7, 0.16), (-0.12, -0.36, 0.8, 0.15)):
        m.cylinder(r * 0.75, h, 7, top=r).tilt(x=z * 22, z=-x * 22).at(x, 0, z).paint(lit)
        with m.group() as mouth:
            m.cylinder(r * 0.62, 0.02, 7).at(0, h, 0).paint("coralDark")
        mouth.tilt(x=z * 22, z=-x * 22).at(x, 0, z)


@coral("reef-fan", 3)
def reef_fan(m, v):
    """A sea fan, broad side to +z, with darker ribs."""
    lit, rib = (("coralMagenta", "coralDark"), ("coralOrange", "coralRed"), ("coralLavender", "clothPurple"))[v]
    spread = [(math.sin(a) * r, 0.25 + math.cos(a) * r) for a, r in
              ((-1.35, 0.6), (-1.0, 0.95), (-0.6, 1.08), (-0.2, 1.22), (0.15, 1.15), (0.55, 1.18), (0.95, 0.9), (1.3, 0.62))]
    points = [(0.1, 0.1), (-0.1, 0.1)] + spread
    m.loft([[(x, y, -0.03) for x, y in points], [(x, y, 0.03) for x, y in points]]).paint(lit)
    for a in (-1.0, -0.6, -0.2, 0.2, 0.6, 1.0):
        m.box(0.05, 1.0, 0.1).tilt(z=-math.degrees(a)).at(0, 0.18, 0).paint(rib)
    m.cylinder(0.1, 0.3, 5, top=0.07).paint(rib)


@coral("reef-pillars", 2)
def reef_pillars(m, v):
    """Pillar coral: blunt fingers like a small city."""
    lit, top = (("poolMint", "poolFilm"), ("coralPink", "blossomLight"))[v]
    for x, z, h, r in ((0, 0, 1.5, 0.24), (0.5, 0.15, 1.05, 0.2), (-0.45, 0.2, 1.2, 0.22), (0.15, 0.5, 0.7, 0.2), (-0.2, -0.42, 0.95, 0.2), (0.45, -0.4, 0.6, 0.18)):
        m.cylinder(r, h, 7, top=r * 0.86).at(x, 0, z).paint(lit)
        m.cylinder(r * 0.86, 0.12, 7, top=r * 0.45).at(x, h, z).paint(top)


@coral("giant-clam", 2)
def giant_clam(m, v):
    """A giant clam, open, with a bright wavy mantle and a pearl."""
    mantle, spots = (("paintBlue", "sparkAqua"), ("coralMagenta", "coralYellow"))[v]
    for side in (-1, 1):
        with m.group() as shell:
            for i in range(5):
                x = -0.8 + i * 0.4
                h = (0.42, 0.6, 0.68, 0.6, 0.42)[i]
                m.box(0.38, h, 0.24).at(x, 0, 0).paint("ivoryDark" if i % 2 else "ivory")
                m.box(0.4, 0.1, 0.3).at(x, h - 0.04 + 0.06 * (i % 2), -side * 0.06).paint(mantle)
                m.box(0.12, 0.05, 0.12).at(x, h + 0.05 + 0.06 * (i % 2), -side * 0.06).paint(spots)
        shell.tilt(x=side * 32).at(0, 0, side * 0.12)
    m.ball(0.13).at(0.1, 0.22, 0).paint("paintWhite")


@coral("anemone", 3)
def anemone(m, v):
    """An anemone: a stout foot and a ring of soft arms."""
    lit, tip = (("coralPink", "coralYellow"), ("poolMint", "coralMagenta"), ("coralLavender", "ivoryLight"))[v]
    m.cylinder(0.2, 0.22, 8, top=0.26).paint(tip)
    for ring, (count, away, lean) in enumerate(((9, 0.2, 38), (5, 0.08, 14))):
        for i in range(count):
            a = i / count * math.tau + ring * 0.4
            with m.group() as arm:
                m.cylinder(0.045, 0.26, 4, top=0.03).paint(lit).use("leaves")
                m.box(0.07, 0.07, 0.07).at(0, 0.25, 0).paint(tip).use("leaves")
            arm.tilt(x=lean).turn(math.degrees(a)).at(math.sin(a) * away, 0.2, math.cos(a) * away)


@coral("coral-crust", 4)
def coral_crust(m, v):
    """Low coral creeping over the stone, for step edges and pool rims."""
    sets = (("coralPink", "coralMagenta", "blossomLight"), ("coralOrange", "coralYellow", "coralPink"),
            ("coralLavender", "coralPink", "coralMagenta"), ("coralYellow", "poolMint", "coralOrange"))[v]
    for i in range(7):
        a, away = m.between(0, math.tau), m.between(0.05, 0.75)
        r = m.between(0.14, 0.34)
        m.ball(r).scale(1.2, m.between(0.45, 0.8), 1.0).turn(m.between(0, 90)).at(
            math.cos(a) * away * 1.2, -r * 0.3, math.sin(a) * away * 0.7
        ).paint(sets[i % 3])
    for i in range(3):
        x, z = m.between(-0.6, 0.6), m.between(-0.35, 0.35)
        m.cylinder(0.06, m.between(0.25, 0.45), 5, top=0.08).at(x, 0, z).paint(sets[2])


@coral("coral-bank", 3)
def coral_bank(m, v):
    """
    A reef that has climbed out of the water and up a riser: domes heaped
    against the wall (z = 0), with fans and branches standing out of them.
    """
    a, b, c = (("coralPink", "coralMagenta", "blossomLight"), ("coralOrange", "coralYellow", "coralPink"),
               ("coralLavender", "coralMagenta", "poolMint"))[v]
    for x, y, z, r, colour in (
        (-1.05, 0, 0.35, 0.5, a), (-0.3, 0, 0.5, 0.55, b), (0.55, 0, 0.4, 0.6, a), (1.15, 0, 0.3, 0.4, c),
        (-0.75, 0.55, 0.2, 0.42, c), (0.05, 0.7, 0.2, 0.5, a), (0.75, 0.75, 0.15, 0.4, b), (-0.25, 1.35, 0.12, 0.34, b), (0.4, 1.4, 0.1, 0.28, c),
    ):
        ball = m.ball(r).scale(1.15, 0.85, 0.9)
        ball.at(x, y - (r * 0.2 if y == 0 else 0), z).paint(colour)
    for x, y, turn, colour in ((-0.95, 0.75, -14, "coralYellow"), (1.05, 0.5, 18, "coralLavender")):
        with m.group() as fan:
            for i in range(5):
                lean = -52 + i * 26
                m.box(0.14, 0.62 - abs(i - 2) * 0.06, 0.06).tilt(z=lean).paint(colour)
        fan.turn(turn).at(x, y, 0.42)
    for i in range(5):
        with m.group() as branch:
            m.cylinder(0.055, 0.5, 5, top=0.035).paint(c)
            m.box(0.08, 0.08, 0.08).at(0, 0.48, 0).paint("ivoryLight")
        branch.tilt(x=22, z=-36 + i * 18).at(0.15 + i * 0.03, 0.55, 0.62)


@coral("travertine", 3, sits="wall")
def travertine(m, v):
    """
    What a fall leaves behind: lobes of pale stone one below another down a
    riser, each with a lip of water. Its back is against the wall at z = 0
    and its top at 2.5 m.
    """
    width = (1.9, 1.3, 1.0)[v]
    for i in range(6):
        y = 2.1 - i * 0.4
        r = width * (0.42 + i * 0.075) * m.between(0.92, 1.05)
        x = m.between(-0.12, 0.12)
        out = [(x + math.cos(k / 8 * math.pi) * r, math.sin(k / 8 * math.pi) * r * 0.6) for k in range(9)]
        m.land(out + [(x - r, -0.2), (x + r, -0.2)], y + 0.12, max(0, y - 0.34), -0.12).paint(
            "ivory" if i % 2 else "ivoryLight"
        )
        m.land([(px * 0.82 + x * 0.18, pz * 0.8) for px, pz in out], y + 0.14, y, 0).paint("poolFilm" if i < 4 else "poolMint")


@coral("sea-scatter", 4)
def sea_scatter(m, v):
    """Small things for pool edges and the beach: starfish, urchins, shells."""
    if v == 0:
        for i in range(5):
            with m.group() as arm:
                m.box(0.12, 0.07, 0.3).at(0, 0, 0.15).paint("coralOrange")
            arm.turn(i * 72)
        m.box(0.12, 0.1, 0.12).paint("coralYellow")
    elif v == 1:
        for x, z, r in ((0, 0, 0.17), (0.4, 0.18, 0.12), (-0.28, 0.3, 0.13)):
            m.ball(r).at(x, -r * 0.4, z).paint("clothPurple")
            for i in range(7):
                a = i / 7 * math.tau
                m.box(0.03, 0.2, 0.03).tilt(x=55).turn(math.degrees(a)).at(x + math.sin(a) * r * 0.6, r * 0.5, z + math.cos(a) * r * 0.6).paint("coralDark")
    elif v == 2:
        for x, z, s, colour in ((0, 0, 1, "blossomLight"), (0.42, 0.2, 0.7, "ivoryLight"), (-0.3, 0.32, 0.8, "coralPink")):
            for i in range(4):
                m.cylinder(0.15 * s * (1 - i * 0.22), 0.09 * s, 6, top=0.12 * s * (1 - i * 0.22)).tilt(z=70).at(x + i * 0.085 * s, 0.1 * s, z).paint(colour)
    else:
        for i in range(5):
            with m.group() as arm:
                m.box(0.1, 0.06, 0.26).at(0, 0, 0.13).paint("coralMagenta")
            arm.turn(i * 72 + 20)
        m.ball(0.1).at(0.5, -0.03, 0.1).paint("ivoryLight")
        m.ball(0.08).at(-0.42, -0.02, 0.25).paint("poolMint")


# --- In the open air ------------------------------------------------------------


@coral("blossom-tree", 3)
def blossom_tree(m, v):
    """A blossom tree with a bent trunk, rooted in a joint of the stone."""
    height = (2.5, 3.1, 2.1)[v]
    with m.group() as low:
        m.cylinder(0.26, height * 0.55, 6, top=0.19).paint("trunk")
        with m.group() as high:
            m.cylinder(0.19, height * 0.55, 6, top=0.12).paint("trunk")
            m.cylinder(0.11, 1.0, 5, top=0.07).tilt(z=48).at(0, height * 0.25, 0).paint("trunk")
        high.tilt(z=-26).at(0, height * 0.53, 0)
    low.tilt(z=12)
    for x, y, z, r, colour in ((0.1, 0.95, 0, 1.25, "blossom"), (0.95, 0.8, 0.45, 0.85, "blossomLight"), (-0.95, 0.72, 0.25, 0.9, "blossom"),
                               (0.15, 1.35, -0.55, 0.85, "blossomLight"), (0.3, 1.5, 0.35, 0.7, "blossomLight"))[: 5 if v else 4]:
        m.ball(r).scale(1, 0.72, 1).at(x, height * y - r * 0.72 + 0.15, z).paint(colour).use("leaves")
    for i in range(4):
        a = i / 4 * math.tau + 0.5
        m.box(0.14, 0.12, 0.5).turn(math.degrees(a)).at(math.sin(a) * 0.3, 0, math.cos(a) * 0.3).paint("trunk")


@coral("petals", 3)
def petals(m, v):
    """Fallen blossom on the ground."""
    for i in range(12):
        a, away = m.between(0, math.tau), m.between(0.1, 1.25)
        m.box(0.12, 0.025, 0.1).turn(m.between(0, 90)).at(math.cos(a) * away, 0.0, math.sin(a) * away).paint(
            "blossomLight" if i % 3 else "blossom"
        )


@coral("palm", 3)
def palm(m, v):
    """A leaning palm with a crown of folded leaves."""
    height = (3.6, 4.4, 2.8)[v]
    lean = (14, 9, 20)[v]
    x = 0.0
    for i in range(5):
        piece = height / 5
        angle = lean * (1 - i * 0.16)
        m.cylinder(0.2 - i * 0.02, piece + 0.06, 6, top=0.15 - i * 0.015).tilt(z=-angle).at(x, i * piece * 0.97, 0).paint(
            "plankDark" if i % 2 else "trunk"
        )
        x += math.sin(math.radians(angle)) * piece
    top = height * 0.95
    for i in range(8):
        with m.group() as leaf:
            drop = 0
            for k, (length, wide, tip) in enumerate(((0.8, 0.42, 62), (0.75, 0.36, 95), (0.6, 0.2, 128))):
                with m.group() as part:
                    m.box(wide, length + 0.06, 0.05).paint("palmLeaf" if i % 2 else "leavesLight").use("leaves")
                part.tilt(x=tip).at(0, [0, 0.36, 0.3][k], [0, 0.7, 1.42][k])
        leaf.turn(i * 45 + m.between(-8, 8)).at(x, top, 0)
    for i in range(3):
        m.ball(0.13).at(x + math.cos(i * 2.1) * 0.2, top - 0.25, math.sin(i * 2.1) * 0.2).paint("plankDark")


@coral("vines", 3, sits="wall")
def vines(m, v):
    """Hanging greenery down a riser: its back is at z = 0 and its top at 2.65 m."""
    flower = ("coralMagenta", "paintWhite", "coralYellow")[v]
    m.ball(0.4).scale(2.6, 0.5, 0.7).at(0, 2.38, 0.02).paint("leaves").use("leaves")
    for i in range(7):
        x = -0.95 + i * 0.32 + m.between(-0.06, 0.06)
        long = m.between(0.7, 2.1)
        m.box(0.2, long, 0.12).at(x, 2.5 - long, 0.1).paint("leavesLight" if i % 2 else "leaves").use("leaves")
        m.box(0.26, 0.2, 0.18).at(x, 2.45 - long, 0.12).paint("leaves" if i % 2 else "leavesLight").use("leaves")
        if i % 2 == 0:
            m.box(0.12, 0.12, 0.1).at(x + 0.08, 2.5 - long * 0.5, 0.2).paint(flower).use("leaves")
    m.box(0.12, 0.12, 0.1).at(0.4, 2.58, 0.3).paint(flower).use("leaves")
    m.box(0.12, 0.12, 0.1).at(-0.5, 2.55, 0.3).paint(flower).use("leaves")


@coral("bougainvillea", 3)
def bougainvillea(m, v):
    """A flowering shrub, heavy with colour."""
    lit, shade = (("coralMagenta", "coralDark"), ("coralOrange", "coralRed"), ("blossom", "coralMagenta"))[v]
    m.ball(0.55).at(0, -0.12, 0).paint("leaves").use("leaves")
    for x, y, z, r, colour in ((0.35, 0.25, 0.2, 0.42, lit), (-0.38, 0.2, 0.12, 0.38, lit), (0.0, 0.5, -0.12, 0.42, lit), (-0.1, 0.12, 0.42, 0.28, shade), (0.5, 0.05, -0.2, 0.26, "leavesLight")):
        m.ball(r).at(x, y, z).paint(colour).use("leaves")


@coral("succulents", 3)
def succulents(m, v):
    """Rosettes and spikes that live in cracks."""
    colour, tip = (("clothTeal", "poolMint"), ("leavesLight", "coralPink"), ("bronze", "coralYellow"))[v]
    for x, z, s in ((0, 0, 1.0), (0.42, 0.2, 0.65), (-0.34, 0.26, 0.75)):
        for ring, (count, lean, long) in enumerate(((6, 62, 0.28), (4, 28, 0.24))):
            for i in range(count):
                a = i / count * math.tau + ring * 0.5
                m.box(0.12 * s, long * s, 0.05 * s).tilt(x=lean).turn(math.degrees(a)).at(x, 0.02, z).paint(tip if ring else colour)


@coral("reeds-lily", 2)
def reeds_lily(m, v):
    """Lily pads with a flower, lying on a pool."""
    for x, z, r in ((0, 0, 0.32), (0.55, 0.2, 0.24), (-0.4, 0.38, 0.26)):
        m.cylinder(r, 0.03, 8).at(x, 0, z).paint("leavesLight" if x else "leaves")
    for i in range(6):
        a = i / 6 * math.tau
        m.box(0.09, 0.18, 0.04).tilt(x=38).turn(math.degrees(a)).at(math.sin(a) * 0.05, 0.03, math.cos(a) * 0.05).paint(("blossomLight", "ivoryLight")[v])
    m.box(0.07, 0.1, 0.07).at(0, 0.03, 0).paint("sunGold")
