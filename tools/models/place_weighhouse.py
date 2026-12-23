"""
The Weighhouse (task 4.6): a stone figure kneeling on a round rock, who holds a
beam over its head with a bowl as wide as a boat hanging from either end, and
a dry basin before its knees. It faces the first camera, which looks from +x
and +z. Its outlines are in packages/content/src/places/weighhouse.json and
where everything stands is in weighhouse.ts beside it. The beam, the bowls and
the water of the basin are the page's to move (apps/client/src/isles/Scales.ts).
"""

import math

from kit import grow, model
from near_kit import outline, ring, sea_floor, shapes
from place_kettle_rock import hoop

_SHAPE = shapes("weighhouse")
GROUP = "islet-weighhouse"
ROCK = 0.6
BASIN = _SHAPE["basin"]
STONE = ("rockLight", "ivoryCool", "ivoryDark")


def weigh(name, variants=1, sits="ground"):
    return model(name, GROUP, variants=variants, sits=sits)


@weigh("isle-weighhouse", sits="water")
def isle_weighhouse(m, v):
    rock = m.uneven(outline(_SHAPE["land"]["rock"]), 2.2, 0.2)
    m.land(grow(rock, 0.4), 0.2, -1.8, 1.0).paint("dropRock")
    m.land(rock, ROCK - 0.08, 0.1, 0.3).paint("rock")
    # Three rings of paving round the basin, each course a little paler, as on the floor of a market.
    x, z = BASIN["x"], BASIN["z"]
    for near, far, sides, colours in (
        (BASIN["rim"] + 0.05, 4.7, 20, ("ivoryDark", "ivoryCool", "rockLight")),
        (4.78, 6.2, 26, ("rockLight", "ivoryDark", "ivoryCool", "rockLight")),
    ):
        for i in range(sides):
            a, b = (i + 0.04) / sides * math.tau, (i + 0.96) / sides * math.tau
            spots = [(x + r * math.cos(t), z + r * math.sin(t)) for r, t in ((near, a), (near, b), (far, b), (far, a))]
            if any(math.hypot(px, pz) > 9.0 for px, pz in spots):
                continue
            m.land(spots, ROCK, ROCK - 0.2).paint(colours[(i * 7) % len(colours)])
    # The basin: its rim, its dry steps, and on the floor a fish and its own weight in brass.
    with m.group() as basin:
        inner, rim = BASIN["radius"], BASIN["rim"]
        hoop(m, inner, rim, ROCK - 0.3, ROCK + 0.5, 24, ("ivoryLight", "ivoryWarm"), spread=0.16)
        hoop(m, inner - 0.04, inner + 0.1, ROCK - 0.1, ROCK + 0.54, 24, ("brass", "bronze"))
        hoop(m, inner - 0.42, inner + 0.05, ROCK - 0.1, ROCK + 0.2, 24, ("ivoryDark", "ivoryShade"))
        m.land(ring(inner + 0.05, 24), ROCK + 0.02, ROCK - 0.3).paint("inkIndigo")
        for i in range(12):
            a = i / 12 * math.tau
            m.cylinder(0.09, 0.05, 6).at(1.95 * math.cos(a), ROCK, 1.95 * math.sin(a)).paint("sunGold")
        with m.group() as mosaic:
            for side in (-1, 1):
                m.land([(side * 0.2, -0.5), (side * 0.8, -0.42), (side * 1.2, 0), (side * 0.8, 0.42), (side * 0.2, 0.5), (side * 0.36, 0)], ROCK + 0.05, ROCK).paint("poolTurquoise" if side < 0 else "sunGold")
            m.land([(-1.15, 0), (-1.6, -0.4), (-1.5, 0), (-1.6, 0.4)], ROCK + 0.05, ROCK).paint("poolMint")
            m.box(0.12, 0.09, 1.3).at(0, ROCK, 0).paint("porcelain")
            m.cylinder(0.08, 0.1, 6).at(-0.95, ROCK, -0.1).paint("inkIndigo")
            m.cylinder(0.16, 0.09, 8).at(1.45, ROCK, 0).paint("brass")
        mosaic.turn(45)
    basin.at(x, 0, z)
    # Two hollows worn by the bowls, coming down for a thousand years.
    for bx, bz in _SHAPE["bowls"]:
        m.land(m.uneven([(bx + px * 1.75, bz + pz * 1.75) for px, pz in ring(1, 14)], 9, 0.05), ROCK - 0.02, ROCK - 0.3).paint("ivoryDark")
        m.land([(bx + px * 1.3, bz + pz * 1.3) for px, pz in ring(1, 14)], ROCK, ROCK - 0.3).paint("rockDark")
    # Moss and thrift where nobody walks.
    for a in range(0, 360, 24):
        r = 8.6 + 0.6 * math.sin(a * 3)
        px, pz = r * math.cos(math.radians(a)), r * math.sin(math.radians(a))
        if pz > 6 and abs(px) < 3.2:
            continue
        m.lathe([(0.55, 0), (0.42, 0.14), (0.0, 0.2)], 7).scale(1.3, 1, 0.9).turn(a * 2.7).at(px, ROCK - 0.1, pz).paint(m.pick(("fenMoss", "fenMossSun", "grassDark")))
        if a % 48 == 0:
            m.ball(0.12).at(px + 0.2, ROCK + 0.02, pz).paint("blossom")
    sea_floor(m, rock, 1.8, 4.5, "seabedDeep", "dropRock")


def _block(m, rings, colour):
    return m.loft([[(x, y, z) for x, z in corners] for y, corners in rings]).paint(colour)


def _slab(w, d, x=0.0, z=0.0, cut=0.22):
    """A rectangle with its corners cut off, as a mason leaves them."""
    w, d = w / 2, d / 2
    c = min(w, d) * cut * 2
    return [(x - w + c, z - d), (x + w - c, z - d), (x + w, z - d + c), (x + w, z + d - c), (x + w - c, z + d), (x - w + c, z + d), (x - w, z + d - c), (x - w, z - d + c)]


@weigh("isle-weigher")
def isle_weigher(m, v):
    """The figure, on one knee and one foot, facing +z: hooded, with its eyes shut, and both arms up to the beam."""
    m.loft([[(x, 0, z) for x, z in _slab(5.0, 4.6)], [(x, 0.4, z) for x, z in _slab(4.8, 4.4)]]).paint("ivoryDark")
    m.loft([[(x, 0.38, z) for x, z in _slab(4.5, 4.1)], [(x, 0.62, z) for x, z in _slab(4.4, 4.0)]]).paint("ivoryCool")
    # The robe, falling in folds from the waist over the knee on the ground.
    _block(m, [(0.55, _slab(3.7, 3.3, 0, -0.35)), (1.3, _slab(3.3, 2.9, 0, -0.35)), (2.3, _slab(2.4, 2.0, 0, -0.45))], "rockLight")
    for i in range(7):
        x = -1.5 + i * 0.5
        m.loft([[(x - 0.17, 0.55, 1.3 - abs(x) * 0.12), (x + 0.17, 0.55, 1.3 - abs(x) * 0.12), (x + 0.12, 0.55, 0.9), (x - 0.12, 0.55, 0.9)],
                [(x * 0.7 - 0.1, 2.2, 0.62), (x * 0.7 + 0.1, 2.2, 0.62), (x * 0.7 + 0.08, 2.2, 0.3), (x * 0.7 - 0.08, 2.2, 0.3)]]).paint("ivoryCool" if i % 2 else "ivoryDark")
    # The knee that is up, and its foot.
    _block(m, [(0.58, _slab(1.0, 1.1, 0.95, 1.2)), (1.5, _slab(1.05, 1.0, 0.95, 1.15)), (2.05, _slab(1.1, 1.1, 0.95, 1.0))], "ivoryCool")
    m.loft([[(0.45, 1.75, 0.2), (1.5, 1.75, 0.2), (1.5, 1.75, 1.45), (0.45, 1.75, 1.45)], [(0.4, 2.3, -0.2), (1.4, 2.3, -0.2), (1.4, 2.25, 1.2), (0.5, 2.25, 1.2)]]).paint("rockLight")
    m.box(0.86, 0.34, 1.0).at(0.95, 0.58, 1.75).paint("ivoryDark")
    # The body and the shoulders, a rope for a belt, and a purse of stone weights.
    _block(m, [(2.2, _slab(2.2, 1.7, 0, -0.45)), (3.3, _slab(2.6, 1.8, 0, -0.35)), (4.25, _slab(3.0, 1.7, 0, -0.25)), (4.6, _slab(2.2, 1.2, 0, -0.25))], "ivoryCool")
    m.loft([[(x, 2.28, z) for x, z in _slab(2.4, 1.9, 0, -0.45)], [(x, 2.52, z) for x, z in _slab(2.4, 1.9, 0, -0.45)]]).paint("brass")
    m.box(0.5, 0.6, 0.36).at(-0.75, 1.75, 0.5).paint("bronze")
    for i in range(3):
        m.box(0.9 - i * 0.18, 0.1, 0.12).at(0, 3.0 + i * 0.42, 0.55 - i * 0.03).paint("ivoryDark")
    # The head, bowed a little under a hood, with the face of somebody counting.
    with m.group() as head:
        _block(m, [(0, _slab(1.3, 1.3)), (0.6, _slab(1.45, 1.5)), (1.15, _slab(1.25, 1.35, 0, -0.05)), (1.42, _slab(0.6, 0.7, 0, -0.15))], "ivoryDark")
        m.loft([[(x, 0.1, z) for x, z in _slab(0.95, 0.3, 0, 0.72)], [(x, 0.95, z) for x, z in _slab(1.0, 0.3, 0, 0.74)]]).paint("ivoryLight")
        m.box(0.16, 0.34, 0.16).at(0, 0.38, 0.92).paint("ivoryLight")
        for side in (-1, 1):
            m.box(0.26, 0.06, 0.06).tilt(z=side * 6).at(side * 0.25, 0.58, 0.9).paint("ivoryShade")
            m.box(0.32, 0.07, 0.1).tilt(z=side * -8).at(side * 0.25, 0.76, 0.9).paint("rockLight")
        m.box(0.3, 0.05, 0.05).at(0, 0.24, 0.9).paint("ivoryShade")
    head.tilt(x=10).at(0, 4.5, -0.08)
    # The arms, up and out, and the hands under the beam.
    for side in (-1, 1):
        points = ((1.2, 4.05, -0.2, 0.52), (2.1, 4.5, -0.05, 0.44), (1.75, 5.9, 0.0, 0.34))
        for (x0, y0, z0, r0), (x1, y1, z1, r1) in zip(points, points[1:]):
            sides = 7
            flat = abs(x1 - x0) > abs(y1 - y0)
            around = lambda x, y, z, r: [
                ((x, y + r * math.cos(k / sides * math.tau), z + r * math.sin(k / sides * math.tau)) if flat else (x + r * math.cos(k / sides * math.tau), y, z + r * math.sin(k / sides * math.tau)))
                for k in range(sides)
            ]
            low = around(side * x0, y0, z0, r0)
            high = around(side * x1, y1, z1, r1)
            m.loft([low, high]).paint("ivoryCool" if flat else "ivoryLight")
        m.loft([[(side * 1.35 , 3.75, -0.75), (side * 2.3, 4.05, -0.6), (side * 2.3, 4.05, 0.5), (side * 1.35, 3.75, 0.45)], [(side * 1.3, 4.6, -0.6), (side * 2.4, 5.0, -0.5), (side * 2.4, 5.0, 0.42), (side * 1.3, 4.6, 0.35)]]).paint("rockLight")
        # The hand: a palm and four fingers bent over.
        m.box(0.8, 0.3, 0.74).at(side * 1.75, 5.82, 0).paint("ivoryLight")
        for k in range(4):
            m.box(0.16, 0.46, 0.14).at(side * (1.48 + k * 0.18), 6.0, 0.34).paint("ivoryLight" if k % 2 else "ivoryCool")
    # What the years have put on it: moss on the shoulders and the hood, ivy down one side, and a nest.
    for x, y, z, r in ((-1.1, 4.42, -0.3, 0.5), (0.9, 4.45, -0.45, 0.42), (0.1, 5.86, -0.25, 0.42), (1.0, 2.28, 0.6, 0.34), (-1.4, 0.95, 0.9, 0.36)):
        m.lathe([(r, 0), (r * 0.75, 0.12), (0, 0.16)], 7).at(x, y, z).paint("fenMossSun")
    for i in range(6):
        m.box(0.24, 0.3, 0.08).at(-1.28 - 0.1 * (i % 2), 3.9 - i * 0.42, 0.5 + 0.1 * i).paint("leaves" if i % 2 else "leavesLight").use("leaves")
    m.cylinder(0.32, 0.18, 8, top=0.4).at(1.15, 4.5, 0.05).paint("thatch")
    m.ball(0.13).at(1.1, 4.62, 0.05).paint("paintWhite")
    m.ball(0.13).at(1.28, 4.6, 0.12).paint("canvasBlue")


@weigh("scale-beam", sits="water")
def scale_beam(m, v):
    """The beam about its middle, along x: iron-bound wood with a hook at either end and the tongue under it."""
    reach = _SHAPE["beam"]["reach"]
    for i in range(6):
        x = -reach + (i + 0.5) * reach / 3
        far = abs(x) / reach
        m.box(reach / 3 + 0.02, 0.5 - far * 0.16, 0.5 - far * 0.14).at(x, -0.25 + far * 0.08, 0).paint("plankDark" if i % 2 else "trunk")
    for x in (-reach, -reach * 0.62, -reach * 0.24, reach * 0.24, reach * 0.62, reach):
        m.box(0.24, 0.52, 0.52).at(x, -0.26, 0).paint("brass")
    for side in (-1, 1):
        m.ball(0.3, 1).at(side * (reach + 0.18), -0.3, 0).paint("sunGold")
        m.box(0.12, 0.4, 0.12).at(side * reach, -0.6, 0).paint("clothNavy")
    # The pivot, and a fish of brass on top that points straight up when all is level.
    m.cylinder(0.42, 0.62, 10).tilt(x=90).at(0, 0, -0.31).paint("sunGold")
    m.cylinder(0.2, 0.7, 8).tilt(x=90).at(0, 0, -0.35).paint("brass")
    m.loft([[(0, 0.35, 0)] * 4, [(-0.3, 0.95, 0.07), (0.3, 0.95, 0.07), (0.3, 0.95, -0.07), (-0.3, 0.95, -0.07)], [(0, 1.7, 0)] * 4]).paint("sunGold")
    for side in (-1, 1):
        m.loft([[(0, 0.42, 0)] * 4, [(side * 0.1, 0.32, 0.05), (side * 0.42, 0.24, 0.05), (side * 0.42, 0.24, -0.05), (side * 0.1, 0.32, -0.05)], [(side * 0.36, 0.52, 0)] * 4]).paint("brass")


@weigh("scale-bowl", sits="water")
def scale_bowl(m, v):
    """A bowl of stone on three chains, hung from its hook at the origin."""
    drop = _SHAPE["beam"]["drop"]
    r = 1.85
    m.lathe([(0.7, -drop), (1.35, -drop + 0.28), (r, -drop + 0.86), (r + 0.08, -drop + 0.94), (r - 0.12, -drop + 0.94), (1.2, -drop + 0.44), (0.1, -drop + 0.36)], 14).paint("ivoryCool")
    m.lathe([(r + 0.1, -drop + 0.72), (r + 0.13, -drop + 0.84), (r + 0.04, -drop + 0.98)], 14).paint("ivoryLight")
    m.lathe([(0.72, -drop - 0.06), (0.9, -drop + 0.06)], 10).paint("ivoryDark")
    m.cylinder(0.22, 0.2, 8).at(0, -0.12, 0).paint("brass")
    for i in range(3):
        a = (i + 0.25) / 3 * math.tau
        links = 5
        for k in range(links):
            t = (k + 0.5) / links
            far = r * t
            y = -0.1 - (drop - 0.98) * t
            with m.group() as link:
                m.box(0.13 if k % 2 else 0.08, 0.86, 0.08 if k % 2 else 0.13).at(0, -0.43, 0)
            link.tilt(z=0, x=-math.degrees(math.atan2(r, drop - 1))).turn(90 - math.degrees(a)).at(far * math.cos(a), y, far * math.sin(a))
            m.parts[-1].paint("clothNavy" if k % 2 else "iron")
        m.ball(0.14).at(r * math.cos(a), -drop + 0.9, r * math.sin(a)).paint("brass")


@weigh("scale-stone")
def scale_stone(m, v):
    """What lies in the other bowl: a round stone with a ring in it, that is never twice the same weight."""
    m.ball(1.0, 2).roughen(0.05).scale(1, 0.82, 1).paint("rockDark")
    m.lathe([(1.0, 0.72), (1.01, 0.95)], 14).paint("rockLight")
    for i in range(8):
        a = i / 8 * math.tau
        m.cylinder(0.12, 0.05, 6).tilt(x=70).turn(90 - math.degrees(a)).at(0.86 * math.cos(a), 1.12, 0.86 * math.sin(a)).paint("sunGold")
    m.box(0.12, 0.2, 0.3).at(0, 1.55, 0).paint("clothNavy")
    for i in range(8):
        a = (i + 0.5) / 8 * math.tau
        m.box(0.09, 0.2, 0.09).tilt(z=math.degrees(a)).at(0.24 * math.cos(a) * 1.0, 1.86 + 0.24 * math.sin(a), 0).paint("iron")


@weigh("scale-catch")
def scale_catch(m, v):
    """Fish, a heap of them, as they lie in the bowl."""
    colours = ("fishSilver", "fishBlue", "coralOrange", "poolTurquoise", "fishSilver", "sunGold", "coralPink", "fishBlue")
    for i, (x, z, y, turn) in enumerate(((-0.5, 0.1, 0, 20), (0.45, 0.35, 0, 100), (0.1, -0.55, 0, 200), (-0.2, 0.55, 0.05, 300), (0.55, -0.3, 0.1, 160), (-0.1, 0.0, 0.3, 60), (0.25, 0.1, 0.34, 240), (-0.45, -0.4, 0.12, 340))):
        with m.group() as fish:
            m.loft([[(0, 0.12, -0.42)] * 6, [(0.15 * math.cos(k / 6 * math.tau), 0.15 + 0.13 * math.sin(k / 6 * math.tau), -0.05) for k in range(6)], [(0.05 * math.cos(k / 6 * math.tau), 0.15 + 0.05 * math.sin(k / 6 * math.tau), 0.36) for k in range(6)]]).paint(colours[i])
            m.box(0.05, 0.05, 0.05).at(0.1, 0.18, -0.26).paint("eye")
            m.pyramid(0.05, 0.3, 0.34).tilt(x=90).at(0, 0.15, 0.32).paint(colours[(i + 3) % 8])
        fish.turn(turn).at(x, y, z)


@weigh("weigh-booth")
def weigh_booth(m, v):
    """The keeper's booth: a striped awning, a counter with small scales on it, and her weights in their rows."""
    m.box(3.0, 0.14, 1.9).paint("plankDark")
    m.box(3.0, 2.1, 0.14).at(0, 0.1, -0.86).paint("wall")
    for x in (-1.44, 1.44):
        m.box(0.14, 2.3, 0.14).at(x, 0.1, 0.8).paint("post")
        m.box(0.12, 2.1, 1.0).at(x, 0.1, -0.4).paint("plank")
    # Weights along the back, from one as big as a head to one as small as a button.
    m.box(2.7, 0.08, 0.36).at(0, 1.25, -0.62).paint("woodPale")
    x = -1.2
    for i in range(5):
        r = 0.22 - i * 0.03
        m.cylinder(r, r * 1.7, 6, top=r * 0.92).at(x, 1.33, -0.62).paint("brass" if i % 2 else "sunGold")
        m.box(r * 0.7, r * 0.5, r * 0.7).at(x, 1.33 + r * 1.7, -0.62).paint("brass")
        x += r * 2 + 0.12
    m.box(2.7, 0.08, 0.36).at(0, 0.7, -0.62).paint("woodPale")
    for i in range(3):
        m.box(0.36, 0.32, 0.24).at(-0.9 + i * 0.8, 0.78, -0.62).turn(i * 7 - 12).paint(("canvasBlue", "canvasRed", "clothMustard", "clothTeal", "canvasRed")[i])
    # The counter, and the small scales: a post, a beam and two pans, dead level.
    m.box(2.5, 0.86, 0.5).at(0.1, 0.1, 0.5).paint("plank")
    m.box(2.7, 0.1, 0.66).at(0.1, 0.94, 0.5).paint("woodPale")
    m.cylinder(0.16, 0.06, 8).at(0.4, 1.04, 0.5).paint("brass")
    m.cylinder(0.04, 0.72, 6).at(0.4, 1.06, 0.5).paint("brass")
    m.box(0.9, 0.05, 0.05).at(0.4, 1.7, 0.5).paint("sunGold")
    for side in (-1, 1):
        m.box(0.03, 0.44, 0.03).at(0.4 + side * 0.42, 1.28, 0.5).paint("brass")
        m.cylinder(0.1, 0.06, 7, top=0.2).at(0.4 + side * 0.42, 1.24, 0.5).paint("sunGold")
    m.box(0.36, 0.04, 0.26).at(-0.7, 1.04, 0.54).turn(8).paint("canvas")
    # The awning.
    for i in range(5):
        x = -1.65 + (i + 0.5) * 0.66
        m.loft([[(x - 0.33, 2.75, -0.95), (x + 0.33, 2.75, -0.95), (x + 0.33, 2.22, 1.25), (x - 0.33, 2.22, 1.25)], [(x - 0.33, 2.83, -0.95), (x + 0.33, 2.83, -0.95), (x + 0.33, 2.3, 1.25), (x - 0.33, 2.3, 1.25)]]).paint("clothTeal" if i % 2 else "canvas")
        m.box(0.6, 0.2, 0.05).at(x, 2.04, 1.25).paint("clothTeal" if i % 2 else "canvas")
    m.box(0.22, 0.3, 0.22).at(1.44, 1.72, 1.0).paint("lantern").use("lamp")
    m.box(0.28, 0.06, 0.28).at(1.44, 2.02, 1.0).paint("iron")
    m.light(1.44, 1.8, 1.1)


@weigh("weigh-slate")
def weigh_slate(m, v):
    """The slate: fish down one side, weights down the other, and a chalk on a string."""
    for x in (-0.62, 0.62):
        m.box(0.11, 1.9, 0.11).at(x, 0, 0).paint("post")
    m.box(1.4, 1.15, 0.08).at(0, 0.72, 0.02).paint("clothNavy")
    m.box(1.5, 0.1, 0.14).at(0, 1.86, 0.02).paint("woodPale")
    m.box(1.5, 0.1, 0.18).at(0, 0.64, 0.04).paint("woodPale")
    for i in range(5):
        y = 1.68 - i * 0.2
        m.box(0.42 - (i % 3) * 0.08, 0.05, 0.02).at(-0.34 - (i % 3) * 0.04, y, 0.07).paint("porcelain")
        m.box(0.22 + (i % 2) * 0.08, 0.05, 0.02).at(0.42, y, 0.07).paint("porcelain")
        m.pyramid(0.04, 0.12, 0.09).tilt(z=90).at(-0.02, y, 0.07).paint("porcelain")
    m.box(0.03, 0.3, 0.03).at(0.62, 0.4, 0.08).paint("rope")


@weigh("weight-pile", variants=2)
def weight_pile(m, v):
    """Old weights that were found to be wrong, and put out of doors."""
    for x, z, r, high in (((0, 0, 0.42, 0.6), (0.72, 0.3, 0.28, 0.4)), ((0, 0, 0.32, 0.46), (-0.55, 0.34, 0.2, 0.3), (0.42, 0.46, 0.15, 0.22)))[v]:
        m.cylinder(r, high, 8, top=r * 0.9).at(x, 0, z).paint("iron")
        m.cylinder(r * 0.93, 0.05, 8).at(x, high - 0.02, z).paint("clothGrey")
        m.cylinder(r * 0.3, 0.1, 6).at(x, high, z).paint("iron")
        m.cylinder(r * 0.42, 0.06, 6).at(x, high + 0.09, z).paint("clothGrey")


# --- What the Weighhouse gives to keep ------------------------------------------------------------


@model("bobber-pocket-scales", "bobbers", variants=2, sits="water")
def pocket_scales(m, v):
    """The scales, as big as a thumb, on a cork. From a bite on, one pan has it."""
    m.cylinder(0.2, 0.14, 9).at(0, -0.12, 0).paint("crate")
    m.cylinder(0.11, 0.05, 8).at(0, 0.02, 0).paint("ivoryCool")
    m.box(0.04, 0.34, 0.04).at(0, 0.05, 0).paint("brass")
    m.ball(0.045).at(0, 0.38, 0).paint("sunGold")
    lean = 0 if v == 0 else 22
    with m.group() as beam:
        m.box(0.56, 0.035, 0.045).at(0, -0.017, 0).paint("sunGold")
    beam.tilt(z=lean).at(0, 0.36, 0)
    for side in (-1, 1):
        x = side * 0.26 * math.cos(math.radians(lean))
        y = 0.36 - side * -0.26 * math.sin(math.radians(lean)) * -1
        m.box(0.02, 0.15, 0.02).at(x, y - 0.15, 0).paint("brass")
        m.cylinder(0.055, 0.035, 8, top=0.1).at(x, y - 0.18, 0).paint("sunGold")
    m.ball(0.045).at(0.26 * math.cos(math.radians(lean)), 0.36 - (0.1 if v else 0) - 0.15, 0).paint("rockDark")
