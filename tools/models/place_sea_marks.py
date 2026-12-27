"""
The sea marks (tasks 5.73.7 and 5.55): thirteen odd things that stand by themselves in the
open sea, and somebody who sits on one of them on nights of fog. Each has its
middle at the surface. Where they stand is packages/content/src/seaMarks.ts.
"""

import math

from insides import slab
from kit import model

GROUP = "islet-sea-marks"


def mark(name):
    return model("mark-" + name, GROUP, sits="water")


def _weed(m, r, spots=5, y=-0.1):
    """What has grown on anything that stands in the sea."""
    for i in range(spots):
        a = i / spots * math.tau + 0.4
        m.box(0.12, 0.34, 0.06).turn(90 - math.degrees(a)).at(math.cos(a) * r, y - 0.12 * (i % 2), math.sin(a) * r).paint(("weedDark", "fenMoss")[i % 2])


@mark("post")
def post(m, v):
    """A mooring post, worn thin where a rope would be, with a ring in it."""
    m.lathe([(0.34, -3.0), (0.32, -0.2), (0.3, 0.5), (0.22, 0.95), (0.3, 1.35), (0.34, 1.85), (0.24, 2.0), (0, 2.04)], 9).paint("trunk")
    m.cylinder(0.36, 0.24, 9).at(0, 1.42, 0).paint("iron")
    m.box(0.12, 0.12, 0.2).at(0, 1.1, 0.3).paint("iron")
    for i in range(8):
        a = i / 8 * math.tau
        m.box(0.09, 0.06, 0.06).tilt(z=math.degrees(a) + 90).at(math.cos(a) * 0.17, 0.92 + math.sin(a) * 0.17, 0.4).paint("brass")
    m.box(0.42, 0.26, 0.03).at(0, 1.5, 0.37).paint("birchBark")
    for y in (1.57, 1.65):
        m.box(0.3, 0.03, 0.02).at(0, y, 0.385).paint("eye")
    _weed(m, 0.34)


@mark("doorframe")
def doorframe(m, v):
    """A front door with nobody's house round it, ajar; a mat, a number, a lamp that has been left on."""
    for x in (-0.72, 0.72):
        m.box(0.2, 5.0, 0.24).at(x, -2.4, 0).paint("canvas")
    m.box(1.9, 0.26, 0.34).at(0, 2.55, 0).paint("canvas")
    m.prism(1.9, 0.42, 0.36).at(0, 2.8, 0).paint("roofBlue")
    m.box(1.7, 0.14, 0.9).at(0, 0.2, 0.18).paint("rockLight")
    m.box(1.4, 0.7, 0.5).at(0, -0.5, 0).paint("rockDark")
    m.box(0.8, 0.04, 0.36).at(0, 0.34, 0.4).paint("crateDark")
    with m.group() as door:
        m.box(1.2, 2.15, 0.09).at(0.6, 0, 0).paint("paintRed")
        for y in (0.2, 1.15):
            for x in (0.32, 0.88):
                m.box(0.36, 0.76, 0.12).at(x, y, 0).paint("roofDark")
        m.ball(0.06).at(1.06, 1.0, 0.09).paint("brass")
        m.box(0.3, 0.05, 0.13).at(0.6, 1.04, 0).paint("brass")
        m.box(0.14, 0.16, 0.13).at(0.6, 1.96, 0).paint("brass")
    door.turn(-38).at(-0.62, 0.36, 0)
    m.box(0.08, 0.08, 0.3).at(0.9, 1.95, 0.2).paint("iron")
    m.box(0.22, 0.28, 0.22).at(0.9, 1.68, 0.36).paint("lantern").use("lamp")
    m.box(0.28, 0.05, 0.28).at(0.9, 1.96, 0.36).paint("iron")
    m.light(0.9, 1.8, 0.36)
    _weed(m, 0.72, 4, 0.0)


@mark("nose")
def nose(m, v):
    """A great stone nose, from the bridge to the nostrils, that breathes when the swell is right."""
    rings = ((-1.7, 0.46, 0.3, 2.0), (-0.9, 0.62, 0.55, 2.25), (0.1, 0.85, 1.05, 2.05), (1.0, 1.2, 1.6, 1.5), (1.7, 1.3, 1.7, 0.9), (2.1, 0.95, 1.2, 0.75))
    m.loft([[(-w, -1.6, z), (-w * 0.72, top * 0.55, z), (0, top, z + 0.12), (w * 0.72, top * 0.55, z), (w, -1.6, z)] for z, w, _, top in rings]).paint("ruinStone")
    for side in (-1, 1):
        m.ball(0.74).scale(0.9, 0.95, 1.1).at(side * 0.95, -0.55, 1.15).paint("ruinStone")
        m.ball(0.3).scale(0.85, 0.8, 1).at(side * 0.55, -0.08, 1.98).paint("ruinDark")
    m.loft([[(-0.24, 1.85, -1.5), (0.24, 1.85, -1.5), (0.0, 2.08, -1.5)], [(-0.3, 1.9, 0.0), (0.3, 1.9, 0.0), (0.0, 2.22, 0.1)], [(-0.34, 1.34, 1.1), (0.34, 1.34, 1.1), (0.0, 1.66, 1.2)]]).paint("ruinTop")
    m.land([(-0.26, -1.72), (0.3, -1.7), (0.22, -1.0), (0.04, -0.7), (-0.2, -1.1)], 2.13, 1.7, 0.08).paint("ruinMoss")
    for x, y, z in ((-0.62, 1.05, -0.9), (0.72, 0.9, -0.5), (0.98, 0.2, 1.3)):
        m.ball(0.2).scale(1.3, 0.5, 1).at(x, y, z).paint("ruinMossTop")
    # Freckles.
    for x, y, z in ((-0.7, 0.95, 0.9), (0.76, 0.9, 0.5), (0.66, 0.92, 1.2)):
        m.ball(0.09).at(x, y, z).paint("ruinDark")


# Links to a piece of the chain, and how much higher each begins than the last.
LINKS, RISE = 10, 0.98


def _links(m, begin):
    for i in range(LINKS):
        y = begin + i * RISE
        with m.group() as link:
            for x in (-0.27, 0.27):
                m.box(0.17, 0.98, 0.2).at(x, 0.16, 0).paint("rustStone" if y < 0 else "iron")
            for h in (0.0, 1.14):
                m.box(0.56, 0.17, 0.2).at(0, h, 0).paint("rustStoneDark" if y < 0 else "clothGrey")
        link.turn(90 * (i % 2) + 6).at(0, y, 0)


@mark("chain")
def chain(m, v):
    """A chain as thick as somebody's waist, straight up out of the water. It is quite taut."""
    _links(m, -1.2)
    _weed(m, 0.36, 4, 0.15)
    m.stands(1.0)


@model("mark-chain-more", GROUP, sits="air")
def chain_more(m, v):
    """The next ten links of it, and the next, out of sight: the page hangs them on (`MarkShow.ts`)."""
    _links(m, -1.2 + LINKS * RISE)


@mark("chair")
def chair_rock(m, v):
    """The rock of the chair: just as large as it has to be, and a hook for a lantern."""
    m.rock(1.55, 0.18).scale(1, 0.95, 1).at(0, -0.9, 0).paint("rockDark")
    m.land([(-0.95, -0.85), (0.9, -0.95), (1.05, 0.7), (0.1, 1.05), (-1.0, 0.8)], 0.92, -0.5, 0.5).paint("rock")
    m.land([(-0.75, -0.65), (0.7, -0.75), (0.8, 0.5), (0.05, 0.82), (-0.8, 0.6)], 0.98, 0.7, 0.1).paint("rockLight")
    m.cylinder(0.05, 2.2, 5).at(-0.8, 0.9, -0.5).paint("trunk")
    m.box(0.42, 0.06, 0.06).at(-0.62, 3.0, -0.5).paint("trunk")
    for x, z in ((1.25, 0.5), (-1.2, 0.3), (0.3, 1.3)):
        m.rock(0.4).at(x, -0.35, z).paint("rockDark")
    m.stands(2.4)


@mark("chair-seat")
def chair_seat(m, v):
    """A rocking chair, its seat at the origin, so that it can rock on its own."""
    for x in (-0.36, 0.36):
        for z in (-0.3, 0.3):
            m.box(0.07, 0.52, 0.07).at(x, -0.5, z).paint("door")
        for z, y, t in ((-0.42, -0.56, 14), (0, -0.62, 0), (0.42, -0.56, -14)):
            m.box(0.08, 0.07, 0.46).tilt(x=t).at(x, y, z).paint("trunk")
        m.box(0.06, 0.72, 0.06).tilt(x=-8).at(x, 0.02, -0.34).paint("door")
        m.box(0.09, 0.06, 0.62).at(x, 0.3, 0.0).paint("crate")
        m.box(0.06, 0.3, 0.06).at(x, 0.0, 0.26).paint("door")
    m.box(0.84, 0.07, 0.72).at(0, -0.02, 0).paint("crate")
    for y in (0.24, 0.48, 0.7):
        m.box(0.78, 0.12, 0.05).at(0, y, -0.38 - (y - 0.2) * 0.12).paint("crate")
    m.box(0.62, 0.07, 0.54).at(0, 0.04, 0.02).paint("canvasRed")


@model("mark-sitter", GROUP, sits="joint")
def sitter(m, v):
    """Whoever it is: a long pale coat and a wide hat, no face that anybody has seen, and a light in the lap."""
    m.lathe([(0.34, 0.06), (0.29, 0.42), (0.2, 0.74)], 9).paint("ghostCloth")
    for x in (-0.14, 0.14):
        m.box(0.19, 0.19, 0.52).at(x, 0.06, 0.26).paint("ghostCloth")
        m.box(0.17, 0.5, 0.17).at(x, -0.44, 0.48).paint("ghostCloth")
        m.box(0.17, 0.09, 0.28).at(x, -0.52, 0.53).paint("belowRock")
        m.box(0.13, 0.42, 0.13).tilt(x=-34).at(x * 2.0, 0.3, 0.06).paint("ghostWall")
    m.box(0.34, 0.32, 0.32).at(0, 0.74, 0.0).paint("voidBlack")
    m.box(0.42, 0.2, 0.36).at(0, 0.7, -0.03).paint("ghostWall")
    m.cylinder(0.48, 0.05, 10).at(0, 0.98, 0).paint("belowRock")
    m.cylinder(0.24, 0.18, 9, top=0.2).at(0, 1.0, 0).paint("belowRock")
    m.box(0.2, 0.26, 0.2).at(0, 0.28, 0.36).paint("lampPaper").use("lamp")
    m.box(0.25, 0.04, 0.25).at(0, 0.54, 0.36).paint("iron")


@mark("stair")
def stair(m, v):
    """The top of a stair, with a handrail and a runner of red carpet, which goes down into the sea."""
    for i in range(7):
        y, z = 1.35 - i * 0.29, -1.5 + i * 0.44
        m.box(1.8, 0.3, 0.46).at(0, y - 0.3, z).paint("ivory" if i % 2 else "ivoryLight")
        m.box(0.86, 0.03, 0.47).at(0, y, z).paint("canvasRed")
        m.box(0.86, 0.29, 0.03).at(0, y - 0.29, z + 0.235).paint("canvasRed")
        m.box(0.88, 0.04, 0.04).at(0, y - 0.02, z + 0.22).paint("brass")
    m.box(1.8, 2.6, 0.7).at(0, -1.55, -2.0).paint("ivoryDark")
    m.box(1.8, 0.3, 0.7).at(0, 1.05, -2.0).paint("ivoryLight")
    m.box(1.6, 1.6, 1.5).at(0, -1.7, -0.9).paint("ivoryShade")
    long = math.hypot(2.7, 1.78)
    for x in (-0.82, 0.82):
        for i in (0, 2, 4, 6):
            m.box(0.08, 0.86, 0.08).at(x, 1.35 - i * 0.29, -1.5 + i * 0.44).paint("trunk")
        with m.group() as rail:
            m.box(0.12, 0.1, long).at(0, 0, long / 2).paint("door")
        rail.tilt(x=math.degrees(math.atan2(1.78, 2.7))).at(x, 2.18, -1.56)
        m.ball(0.13).at(x, 2.14, -1.6).paint("brass")
    m.stands(1.8, 4.0, 0, -0.4)


@mark("signpost")
def signpost(m, v):
    """Four arms, each with an arrow, and all of the arrows point the same way."""
    m.cylinder(0.13, 5.4, 7, top=0.1).at(0, -2.4, 0).paint("post")
    m.ball(0.17).at(0, 2.95, 0).paint("paintRed")
    for i, (turn, colour) in enumerate(((10, "paintWhite"), (-62, "wallYellow"), (100, "wallBlue"), (190, "wallPink"))):
        y = 2.5 - i * 0.44
        with m.group() as arm:
            m.box(1.3, 0.34, 0.07).at(0.74, 0, 0).paint(colour)
            for side in (-0.045, 0.045):
                m.box(0.09, 0.2, 0.02).at(0.62, 0.11, side).paint("eye")
                for k in (0, 1):
                    m.box(0.3 - k * 0.17, 0.05, 0.02).at(0.62, 0.09 - k * 0.045, side).paint("eye")
                m.box(0.4, 0.05, 0.02).at(1.06, 0.15, side).paint("eye")
        arm.turn(turn).at(0, y, 0)
    _weed(m, 0.15, 4)
    m.stands(0.6)


@mark("tap")
def tap(m, v):
    """A brass tap as high as a boat's mast, on a pipe out of the sea, and running."""
    m.cylinder(0.42, 4.6, 10).at(0, -2.2, -0.5).paint("brass")
    for y in (0.3, 2.05):
        m.cylinder(0.56, 0.24, 10).at(0, y, -0.5).paint("bronze")
    m.ball(0.5).at(0, 2.0, -0.5).paint("brass")
    m.cylinder(0.34, 1.7, 9).tilt(x=90).at(0, 2.5, -0.4).paint("brass")
    m.lathe([(0.4, 0.0), (0.36, 0.2), (0.3, 0.75)], 9).at(0, 1.82, 1.45).paint("brass")
    m.cylinder(0.43, 0.12, 9).at(0, 1.76, 1.45).paint("bronze")
    # The handle, a cross, with a blue button that says COLD to whoever can get up there.
    m.cylinder(0.12, 0.62, 7).at(0, 2.86, 0.1).paint("bronze")
    for t in (20, 110):
        m.box(1.5, 0.18, 0.2).turn(t).at(0, 3.42, 0.1).paint("brass")
    m.cylinder(0.2, 0.1, 8).at(0, 3.58, 0.1).paint("paintBlue")
    # The water.
    m.cylinder(0.21, 1.86, 7, top=0.17).at(0, -0.08, 1.45).paint("poolFilm")
    m.box(0.1, 1.8, 0.06).at(0.08, -0.06, 1.62).paint("cloudWhite")
    _weed(m, 0.44, 5)
    m.stands(1.1, 2.6, 0, 0.4)

# --- Signs: each stands a while before a late area, and has come from there (task 5.55) ----


@mark("ice-hole")
def ice_hole(m, v):
    """A round of ice with a hole in it, a stool, a rod on a forked stick, and a flask that is still warm."""
    hole = [(math.cos(i / 9 * math.tau) * 0.7, math.sin(i / 9 * math.tau) * 0.7 + 0.5) for i in range(9)]
    for r, y, colour in ((3.4, 0.24, "iceSheet"), (3.0, 0.32, "snow")):
        slab(m, m.uneven([(math.cos(i / 11 * math.tau) * r, math.sin(i / 11 * math.tau) * r) for i in range(11)], 9, 0.24), y, 0.9, [hole]).paint(colour)
    m.cylinder(0.26, 0.5, 7).at(-0.4, 0.32, -1.3).paint("feltRed")
    m.cylinder(0.3, 0.07, 7).at(-0.4, 0.8, -1.3).paint("plank")
    for x in (-0.09, 0.09):
        m.box(0.06, 0.6, 0.06).tilt(z=-14 if x > 0 else 14).at(0.5 + x, 0.32, -0.7).paint("trunk")
    m.cylinder(0.035, 2.2, 5, 0.02).tilt(x=62).at(0.5, 0.75, -1.4).paint("bootLeatherLight")
    m.box(0.02, 1.4, 0.02).at(0.5, 0.4, 0.5).paint("dustWhite")
    m.cylinder(0.12, 0.34, 7).at(-1.2, 0.32, -0.9).paint("feltBlue")
    m.cylinder(0.08, 0.1, 7).at(-1.2, 0.66, -0.9).paint("rockLight")
    for x, z, r in ((1.9, -1.2, 0.5), (-1.9, 1.3, 0.42), (1.6, 1.6, 0.34)):
        m.rock(r).at(x, 0.28, z).paint("snowShade")


@mark("weathercock")
def weathercock(m, v):
    """A weathercock without its church: the last of a slate roof, a rod, an arrow, and a cock that looks one way only."""
    m.lathe([(2.4, -1.4), (1.7, 0.1), (0.9, 1.3), (0.3, 2.1)], 4).paint("stormSlate")
    m.cylinder(0.08, 2.4, 6).at(0, 1.9, 0).paint("iron")
    m.ball(0.2).at(0, 2.6, 0).paint("copperGreen")
    m.box(2.4, 0.09, 0.09).at(0, 3.3, 0).paint("wetCopper")
    m.pyramid(0.5, 0.5, 0.12).tilt(z=-90).at(1.2, 3.34, 0).paint("wetCopper")
    m.box(0.4, 0.34, 0.06).at(-1.2, 3.18, 0).paint("wetCopper")
    # The cock, flat, as they are.
    m.box(0.9, 0.5, 0.14).at(0, 3.62, 0).paint("copperGreen")
    m.box(0.32, 0.62, 0.14).at(0.4, 3.9, 0).paint("copperGreen")
    m.box(0.22, 0.1, 0.1).at(0.64, 4.28, 0).paint("sunGold")
    for i in range(3):
        m.box(0.12, 0.16, 0.12).at(0.28 + i * 0.12, 4.5, 0).paint("paintRed")
    for i, h in enumerate((0.9, 1.1, 0.8)):
        m.box(0.18, h, 0.12).tilt(z=26 + i * 16).at(-0.4 - i * 0.06, 3.8, 0).paint(("verdigris", "copperGreen", "bronzeDark")[i])
    _weed(m, 1.7, 6, 0.0)


@mark("flowerpot")
def flowerpot(m, v):
    """A flowerpot as big as a shed, a palm in it, and three flowers of the jungle that nobody planted."""
    m.lathe([(2.0, -1.6), (2.5, 0.9), (2.5, 0.95)], 11).paint("rustStoneTop")
    m.lathe([(2.75, 0.9), (2.8, 1.5), (2.4, 1.5), (2.4, 1.2)], 11).paint("rustStone")
    m.cylinder(2.4, 0.1, 11).at(0, 1.2, 0).paint("peat")
    for k, (x, z, r) in enumerate(((0, 0, 0.42), (0.2, 0.05, 0.36), (0.5, 0.1, 0.32), (0.9, 0.12, 0.28))):
        m.cylinder(r, 1.1, 7, r * 0.8).at(x, 1.25 + k * 1.0, z).paint(("shoreTrunk", "shoreTrunkDark")[k % 2])
    spans = ((0.12, 0, 0, 0.08), (0.42, 0.34, 1.1, 0.12), (0.3, 0.05, 2.0, 0.09), (0.02, -0.6, 2.6, 0.03))
    for i in range(7):
        with m.group() as leaf:
            m.loft([[(-w, y, z), (w, y, z), (0, y + t, z)] for w, y, z, t in spans]).paint(("palmLeaf", "steamBright", "steamLime")[i % 3])
        leaf.turn(i * 51.4).at(0.98, 5.2, 0.12)
    for x, z, colour in ((-1.3, 0.9, "steamBloom"), (-0.9, -1.2, "jugLip"), (1.4, -1.0, "steamLime")):
        m.box(0.08, 0.5, 0.08).at(x, 1.28, z).paint("steamGreen")
        m.ball(0.24).at(x, 1.7, z).paint(colour)
    _weed(m, 2.4, 5, 0.0)


@mark("egg")
def egg(m, v):
    """An egg in a nest of driftwood, speckled, with one crack, and out of the crack a warm light."""
    for i in range(13):
        a = i / 13 * math.tau
        with m.group() as stick:
            m.box(2.4, 0.26, 0.28).paint(("dawnTrunk", "shoreTrunk", "dawnRustDark")[i % 3])
        stick.turn(90 - math.degrees(a) + 14).at(math.cos(a) * 1.8, -0.1 + 0.22 * (i % 3), math.sin(a) * 1.8)
    m.lathe([(0.7, 0.0), (1.35, 0.7), (1.5, 1.4), (1.25, 2.3), (0.72, 3.0), (0, 3.25)], 11).paint("boneOld")
    for i in range(14):
        a, y = i * 2.4, 0.7 + (i % 6) * 0.36
        r = (1.32, 1.42, 1.42, 1.28, 1.14, 0.96)[i % 6]
        m.box(0.3, 0.24, 0.12).turn(90 - math.degrees(a)).at(math.cos(a) * r, y, math.sin(a) * r).paint(("dawnRust", "dawnFrondDark")[i % 2])
    for x, y, t in ((-0.1, 2.0, 30), (0.12, 1.72, -34), (-0.06, 1.46, 28)):
        m.box(0.09, 0.4, 0.12).tilt(z=t).at(x, y, 1.36).paint("lantern").use("lamp")
    m.light(0, 1.8, 1.8)


@mark("tuning-fork")
def tuning_fork(m, v):
    """A tuning fork, handle down, as tall as a mast, with rings on the water that never quite stop."""
    m.lathe([(0.5, -2.4), (0.42, 0.6), (0.3, 1.2), (0.34, 1.6)], 8).paint("choirGold")
    m.box(1.7, 0.42, 0.42).at(0, 1.5, 0).paint("choirGold")
    for x in (-0.66, 0.66):
        m.box(0.36, 3.9, 0.4).at(x, 1.7, 0).paint("choirGoldPale")
        m.box(0.4, 0.16, 0.44).at(x, 5.5, 0).paint("choirGold")
    m.box(0.62, 0.3, 0.05).at(0, 1.56, 0.22).paint("choirWhite")
    for r in (1.5, 2.5):
        for i in range(12):
            a = i / 12 * math.tau
            m.box(r * 0.42, 0.05, 0.16).turn(90 - math.degrees(a)).at(math.cos(a) * r, 0.02, math.sin(a) * r).paint("choirFoam")
    _weed(m, 0.5, 5, 0.1)
