"""
The Low Hold (task 4.5): the flooded inside of the wreck at Brokenback Reef.
Where everything stands is in packages/content/src/places/lowHold.ts. One
stands on a floor of boards at the near side and looks over black water to the
ribs of the far one. Nothing stands on the near side that could hide a player,
and there is no roof but the hatch's own frame.
"""

import math

from kit import model

GROUP = "islet-low-hold"
FLOOR = 0.5
FROM, TO, EDGE, NEAR = -8.6, 8.0, 1.7, 5.2
LEFT, RIGHT, FAR = -10.6, 9.4, -6.0
HATCH = (1.6, 5.2, -0.4, 0.95)


def hold(name, variants=1, sits="ground"):
    return model(name, GROUP, variants=variants, sits=sits)


def slab(m, x0, z0, x1, z1, top, foot, colour):
    return m.box(x1 - x0, top - foot, z1 - z0).at((x0 + x1) / 2, foot, (z0 + z1) / 2).paint(colour)


@hold("isle-low-hold", sits="water")
def isle_low_hold(m, v):
    # The dark on every side of the hull, without end.
    for x0, z0, x1, z1 in ((-58, -58, 58, FAR - 0.5), (-58, NEAR + 0.4, 58, 58), (-58, FAR - 0.5, LEFT - 0.5, NEAR + 0.4), (RIGHT + 0.5, FAR - 0.5, 58, NEAR + 0.4)):
        slab(m, x0, z0, x1, z1, 0.3, -3, "voidBlack")
    # The bottom of the ship: planks a long way down, silted over to one side.
    slab(m, LEFT - 0.5, FAR - 0.5, RIGHT + 0.5, NEAR + 0.4, -2.4, -3, "bogWood")
    for i in range(9):
        slab(m, LEFT, -5.6 + i * 0.86, RIGHT, -5.25 + i * 0.86, -2.3, -2.6, "post" if i % 2 else "bogWood")
    m.land([(-10, -5.6), (-4, -5.8), (-2.4, -3.2), (-5, -1.4), (-10, -1.8)], -1.1, -2.6, 1.4).paint("peat")
    m.land([(5, -5.8), (9, -5.4), (9, -2.6), (6.4, -3.4)], -1.5, -2.6, 1.0).paint("peat")
    # The floor one walks on, laid across, each board a little out of true.
    count = 31
    step = (TO - FROM) / count
    for i in range(count):
        x = FROM + (i + 0.5) * step
        short = (0, 0.12, 0.05, 0.22, 0, 0.09)[i % 6]
        m.box(step - 0.04, 0.12, NEAR - EDGE - short + 0.2).at(x, FLOOR - 0.12, (NEAR + EDGE + short - 0.2) / 2).paint(
            ("plankDark", "door", "post", "plankDark", "trunk")[i * 3 % 5]
        )
    m.box(TO - FROM, 0.3, 0.24).at((FROM + TO) / 2, FLOOR - 0.42, EDGE + 0.1).paint("post")
    for i in range(7):
        m.box(0.26, 3, 0.26).at(FROM + 0.6 + i * 2.55, -2.6, EDGE + 0.12).paint("bogWood")
    slab(m, FROM, EDGE + 0.3, TO, NEAR, FLOOR - 0.14, -0.4, "voidBlack")
    # A low side behind whoever stands there.
    m.box(TO - FROM + 1.2, 0.34, 0.2).at((FROM + TO) / 2, FLOOR - 0.04, NEAR + 0.2).paint("post")


def rib(m, x, foot_z, tall, over, thick=0.34):
    """One rib of the ship, up from the water and bending in over it."""
    spots = [(foot_z, -1.0), (foot_z - 0.18, 1.0), (foot_z - 0.1, 2.4), (foot_z + over * 0.35, tall - 0.75), (foot_z + over, tall)]
    for (z0, y0), (z1, y1) in zip(spots, spots[1:]):
        dz, dy = z1 - z0, y1 - y0
        long = math.hypot(dz, dy)
        nz, ny = -dy / long * thick / 2, dz / long * thick / 2
        half = thick * 0.42
        ring = lambda x_: [(x_, y0 - ny, z0 - nz), (x_, y0 + ny, z0 + nz), (x_, y1 + ny, z1 + nz), (x_, y1 - ny, z1 - nz)]
        m.loft([ring(x - half), ring(x + half)]).paint("trunk" if y0 > 1 else "door")


@hold("isle-low-hold-hull", sits="water")
def hold_hull(m, v):
    """The far side of the ship and its two ends, the ribs in front of them, and the frame of the hatch."""
    wall = FAR - 0.25
    for i, (y, colour) in enumerate(((-1.2, "bogWood"), (-0.5, "bogWood"), (0.2, "post"), (0.9, "door"), (1.6, "post"), (2.3, "door"))):
        lean = -0.05 * i + 0.02 * i * i
        x = LEFT
        k = i
        while x < RIGHT:
            long = (3.4, 2.6, 4.1, 2.2)[k % 4]
            end = min(RIGHT, x + long)
            # A plank is gone here and there, and behind it there is only sea.
            if (i, k % 5) not in ((4, 2), (5, 0)):
                m.box(end - x - 0.05, 0.66, 0.2).at((x + end) / 2, y, wall + lean).paint(colour if k % 3 else "plankDark" if y > 0.5 else colour)
            x, k = end, k + 1
    # What the water has left: a line of weed and barnacles that show by themselves in the dark.
    for i in range(30):
        x = LEFT + 0.6 + i * 0.66 + m.between(-0.2, 0.2)
        y = 0.12 + m.between(0, 0.34)
        m.pyramid(0.3, 0.16, 0.12).at(x, y - 0.12, wall + 0.12).tilt(x=20).paint("fenMoss" if i % 3 else "fenMossSun")
        if i % 4 == 1:
            m.ball(0.075, 1).at(x + 0.2, y + 0.16, wall + 0.16).paint("wisp").use("glow")
        if i % 7 == 3:
            m.ball(0.06, 1).at(x - 0.1, y + 0.5, wall + 0.14).paint("reedGlow").use("glow")
    # The ribs.
    for i, x in enumerate((-9.2, -6.6, -4.0, -1.4, 3.9, 6.5, 8.8)):
        rib(m, x, FAR + 0.35, 4.6 - (0.9 if i in (0, 6) else 0) - (0.6 if i == 5 else 0), 1.7 - (0.7 if i == 5 else 0))
    # The ends of the hull, low where a camera might look over them.
    for x, side in ((LEFT - 0.2, 1), (RIGHT + 0.2, -1)):
        for i, y in enumerate((-1.2, -0.5, 0.2, 0.9)):
            long = 11.2 - (2.6 if i == 3 else 0)
            m.box(0.2, 0.66, long).at(x + side * 0.03 * i, y, FAR + long / 2 - 0.2).paint(("bogWood", "bogWood", "post", "door")[i])
    # Two beams hold the frame of the hatch over the water, and a square of day in it.
    hx, hy, hz, half = HATCH
    for x in (hx - half - 0.16, hx + half + 0.16):
        m.box(0.3, 0.3, 6.4).at(x, hy - 0.05, FAR + 3.1).paint("trunk")
    for z in (hz - half - 0.12, hz + half + 0.12):
        m.box(half * 2 + 0.6, 0.26, 0.24).at(hx, hy + 0.02, z).paint("plankDark")
    for x in (hx - half - 0.02, hx + half + 0.02):
        m.box(0.12, 0.3, half * 2).at(x, hy + 0.12, hz).paint("plankDark")
    # Its lid, thrown back.
    m.box(half * 2, 0.1, half * 2 - 0.1).tilt(x=-62).at(hx, hy + 0.5, hz - half - 0.5).paint("plank")
    # A chain and a block that never got their load up.
    for i in range(6):
        m.box(0.07, 0.14, 0.04 if i % 2 else 0.09).at(-1.5, 2.6 + i * 0.17, FAR + 1.9).paint("iron")
    m.box(0.24, 0.32, 0.16).at(-1.5, 2.28, FAR + 1.9).paint("barrel")


@hold("hold-ladder")
def hold_ladder(m, v):
    """The way out: up from the boards to the hatch."""
    lean = 27
    long = 5.35
    with m.group() as ladder:
        for x in (-0.36, 0.36):
            m.box(0.11, long, 0.11).at(x, 0, 0).paint("plank")
        for i in range(12):
            m.box(0.7, 0.08, 0.1).at(0, 0.34 + i * 0.42, 0.02).paint("woodPale" if i % 3 else "crate")
    ladder.tilt(x=-lean)
    # Where it is tied, and a wet rag on the bottom rung.
    m.box(0.9, 0.1, 0.16).at(0, 0, 0).paint("post")


@hold("hold-cargo", 2)
def hold_cargo(m, v):
    """What she was carrying."""
    if v == 0:
        for x, y, z, s, turn in ((0, 0, 0, 0.9, 6), (0.98, 0, -0.1, 0.8, -8), (0.45, 0.9, -0.05, 0.72, 14)):
            m.box(s, s, s).at(x, y, z).turn(turn).paint("crateDark")
            for dy in (0.02, s - 0.12):
                m.box(s + 0.05, 0.1, s + 0.05).at(x, y + dy, z).turn(turn).paint("barrel")
        m.box(0.5, 0.05, 0.36).at(0.42, 1.62, -0.02).turn(20).paint("canvas")
        return
    for x, z in ((0, 0), (0.86, 0.12), (0.4, 0.66)):
        m.lathe([(0.32, 0), (0.41, 0.3), (0.41, 0.62), (0.32, 0.92)], 9).at(x, 0, z).paint("barrel")
        for y in (0.14, 0.7):
            m.lathe([(0.385, y), (0.395, y + 0.08)], 9).at(x, 0, z).paint("iron")
        m.cylinder(0.29, 0.04, 9).at(x, 0.89, z).paint("crateDark")
    m.lathe([(0.32, 0), (0.41, 0.3), (0.41, 0.62), (0.32, 0.92)], 9).tilt(z=90).at(0.92, 1.26, 0.22).paint("barrel")


@hold("hold-table")
def hold_table(m, v):
    """The purser's table, a chair pushed back from it, a ledger, and a pen still in the ink."""
    m.box(1.5, 0.09, 0.8).at(0, 0.78, 0).paint("plank")
    for x in (-0.64, 0.64):
        for z in (-0.3, 0.3):
            m.box(0.1, 0.78, 0.1).at(x, 0, z).paint("door")
    m.box(0.56, 0.06, 0.4).at(-0.1, 0.87, 0.02).turn(8).paint("canvasBlue")
    m.box(0.52, 0.05, 0.36).at(-0.1, 0.92, 0.02).turn(8).paint("canvas")
    for z in (-0.08, 0.02, 0.12):
        m.box(0.4, 0.012, 0.02).at(-0.1, 0.97, z).turn(8).paint("clothNavy")
    m.cylinder(0.07, 0.09, 6).at(0.42, 0.87, -0.1).paint("clothNavy")
    m.box(0.02, 0.26, 0.02).at(0.42, 0.92, -0.1).tilt(z=-24).paint("ivoryLight")
    m.cylinder(0.05, 0.14, 6).at(0.62, 0.87, 0.2).paint("ivoryLight")
    m.box(0.5, 0.07, 0.5).at(0.2, 0.46, 0.76).turn(-24).paint("door")
    for x, z in ((0.0, 0.6), (0.36, 0.54), (0.06, 0.96), (0.42, 0.9)):
        m.box(0.07, 0.46, 0.07).at(x, 0, z).paint("door")
    m.box(0.46, 0.5, 0.06).at(0.3, 0.5, 0.98).turn(-24).paint("door")


@hold("hold-figurehead", sits="water")
def hold_figurehead(m, v):
    """The ship's own lady, stowed below when they changed her for a newer one. She is not pleased."""
    with m.group() as lady:
        m.lathe([(0.55, -1.2), (0.6, -0.2), (0.44, 0.5), (0.3, 0.8)], 8).paint("canvasBlue")
        for i in range(5):
            a = i / 5 * math.tau
            m.pyramid(0.2, 0.9, 0.1).at(0.46 * math.cos(a), -0.3, 0.46 * math.sin(a)).turn(-math.degrees(a) + 90).paint("paintBlue")
        m.lathe([(0.3, 0.78), (0.36, 1.05), (0.3, 1.3), (0.13, 1.42)], 8).paint("wallPink")
        m.lathe([(0.37, 0.9), (0.38, 1.06)], 8).paint("sunGold")
        m.ball(0.25, 1).at(0, 1.42, 0.02).paint("wallPink")
        m.ball(0.3, 1).scale(1.05, 0.8, 1).at(0, 1.6, -0.08).paint("sunGold")
        for x in (-0.2, 0.2):
            m.lathe([(0.1, 0.9), (0.13, 1.3), (0.08, 1.7)], 5).at(x, 0, -0.12).paint("sunGold")
        for x in (-0.09, 0.09):
            m.box(0.06, 0.05, 0.03).at(x, 1.64, 0.25).paint("eye")
        m.box(0.12, 0.03, 0.03).at(0, 1.52, 0.255).paint("canvasRed")
        # Arms folded.
        m.box(0.72, 0.15, 0.17).at(0, 1.02, 0.32).paint("wallPink")
    lady.tilt(x=9, z=13)


@hold("hold-adrift", 2, sits="water")
def hold_adrift(m, v):
    """A thing or two that floated up, and stayed."""
    if v == 0:
        m.lathe([(0.32, 0), (0.41, 0.3), (0.41, 0.62), (0.32, 0.92)], 9).tilt(z=90).at(0.46, 0.05, 0).paint("barrel")
        for x in (-0.3, 0.2):
            m.lathe([(0.385, 0), (0.395, 0.08)], 9).tilt(z=90).at(x + 0.06, 0.05, 0).paint("iron")
        m.box(1.4, 0.07, 0.24).at(0.2, 0.0, 0.8).turn(18).paint("plankDark")
        return
    m.box(0.8, 0.5, 0.6).at(0, -0.24, 0).tilt(x=9, z=6).paint("crateDark")
    m.box(0.85, 0.09, 0.65).at(0, 0.16, 0).tilt(x=9, z=6).paint("barrel")
    m.box(1.1, 0.06, 0.2).at(0.9, 0.0, -0.3).turn(-34).paint("door")


@hold("hold-hammock")
def hold_hammock(m, v):
    """A hammock to hang between two ribs, written from its lowest point. Its blanket is folded."""
    y = 0.36
    points = [(-1.25, y + 0.5), (-0.85, y + 0.12), (-0.4, y - 0.1), (0.1, y - 0.16), (0.55, y - 0.06), (0.95, y + 0.16), (1.25, y + 0.5)]
    for (x0, y0), (x1, y1) in zip(points[1:-1], points[2:-1]):
        m.loft(
            [
                [(x0, y0, -0.32), (x0, y0 - 0.14, 0), (x0, y0, 0.32), (x0, y0 - 0.06, 0.3), (x0, y0 - 0.2, 0), (x0, y0 - 0.06, -0.3)],
                [(x1, y1, -0.32), (x1, y1 - 0.14, 0), (x1, y1, 0.32), (x1, y1 - 0.06, 0.3), (x1, y1 - 0.2, 0), (x1, y1 - 0.06, -0.3)],
            ]
        ).paint("canvas" if x0 < 0 else "ivoryDark")
    for (x0, y0), (x1, y1) in ((points[0], points[1]), (points[-2], points[-1])):
        m.box(math.hypot(x1 - x0, y1 - y0), 0.04, 0.04).at((x0 + x1) / 2, (y0 + y1) / 2, 0).tilt(
            z=math.degrees(math.atan2(y1 - y0, x1 - x0))
        ).paint("rope")
    m.box(0.5, 0.14, 0.42).at(-0.35, y - 0.16, 0).paint("canvasRed")


@model("hold-lamp", GROUP)
def hold_lamp(m, v):
    """The lamp a player carries down there, hung at their side. The page draws it (`isles/Hold.ts`)."""
    m.box(0.16, 0.05, 0.16).paint("brass")
    m.box(0.13, 0.19, 0.13).at(0, 0.05, 0).paint("lantern").use("flame")
    for x in (-0.07, 0.07):
        for z in (-0.07, 0.07):
            m.box(0.025, 0.2, 0.025).at(x, 0.05, z).paint("brass")
    m.pyramid(0.19, 0.1, 0.19).at(0, 0.24, 0).paint("brass")
    m.box(0.1, 0.02, 0.02).at(0, 0.36, 0).paint("iron")


@model("wreck-hatch", "islet-brokenback-reef")
def wreck_hatch(m, v):
    """The hatch in the deck of the wreck, shut, with a lock on it that has gone green."""
    m.box(1.3, 0.24, 1.2).paint("plankDark")
    for i in range(4):
        m.box(0.27, 0.09, 1.02).at(-0.42 + i * 0.28, 0.2, 0).paint("plank" if i % 2 else "crateDark")
    for z in (-0.3, 0.3):
        m.box(1.16, 0.05, 0.12).at(0, 0.28, z).paint("iron")
    m.box(0.26, 0.09, 0.22).at(0, 0.3, 0.42).paint("bronze")
    m.box(0.05, 0.02, 0.09).at(0, 0.38, 0.42).paint("eye")
    for x in (-0.09, 0.09):
        m.box(0.04, 0.06, 0.16).at(x, 0.31, 0.56).paint("bronzeDark")
