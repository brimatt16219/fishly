"""
The four late small places at sea (task 5.28): Hush, the Moon Basin, the Toll Rock and
the Toe, with the three people on them. Outlines are in packages/content/src/places/
(hush.json, moonBasin.json, tollRock.json, theToe.json), and what stands where is in the
file of the same name beside each. What moves there is drawn by the page
(apps/client/src/smallPlaces): the moon in the basin, the doors of the Toll Rock, the Toe.
"""

import math

from kit import grow, model
from kit_growth import limb
from near_kit import outline, ring, sea_floor, shapes
from place_choir_folk import robe
from townsfolk import FRONT, HEAD, arm, body, eyes, hair_cap, head_of, legs, skull, townsperson

LAWN = 0.95
HUSH, MOON = shapes("hush"), shapes("moonBasin")
TOLL, TOE = shapes("tollRock"), shapes("theToe")


def at_edge(edge, angle):
    """How far out an outline is from its middle, at an angle."""
    dx, dz = math.cos(angle), math.sin(angle)
    far = 0
    for (ax, az), (bx, bz) in zip(edge, edge[1:] + edge[:1]):
        ex, ez = bx - ax, bz - az
        den = dx * ez - dz * ex
        if abs(den) < 1e-9:
            continue
        t = (ax * ez - az * ex) / den
        s = (ax * dz - az * dx) / den
        if t > 0 and -1e-6 <= s <= 1 + 1e-6:
            far = max(far, t)
    return far


def band(m, inner, outer, top, foot, colours):
    """Ground between two rings of as many corners."""
    n = len(inner)
    for i in range(n):
        k = (i + 1) % n
        quad = [inner[i], outer[i], outer[k], inner[k]]
        m.loft([[(x, foot, z) for x, z in quad], [(x, top, z) for x, z in quad]]).paint(colours[i % len(colours)])


# --- Hush ------------------------------------------------------------------------------


def hush(name, variants=1, sits="ground"):
    return model(name, "islet-hush", variants=variants, sits=sits)


@hush("isle-hush", sits="water")
def isle_hush(m, v):
    """White sand, raked in rings about the tree as if a sound had once been dropped there."""
    edge = outline(HUSH["outer"])
    sea_floor(m, edge, 2.4, 6.0, "snowShade", "seabed")
    m.land(m.uneven(grow(edge, 0.9), 5, 0.2), 0.2, -1.8, 1.4).paint("snowShade")
    m.land(edge, LAWN, 0.0, 0.5).paint("snow")
    for k, r in enumerate((1.5, 2.6, 3.7, 4.8)):
        n = 20
        band(m, [(-2.6 + x, -2.8 + z) for x, z in ring(r, n)], [(-2.6 + x, -2.8 + z) for x, z in ring(r + 0.16, n)], LAWN + 0.02, LAWN - 0.1, ("snowShade",))


@hush("mute-tree")
def mute_tree(m, v):
    """One bare tree, quite white, and not a leaf on it that could rustle."""
    limb(m, [(0, 0, 0, 0.42), (0.1, 1.2, 0, 0.3), (-0.1, 2.4, 0.1, 0.22), (0.1, 3.6, 0, 0.12), (0.4, 4.6, 0.1, 0)], "birchBark", 6)
    for x, y, z, ex, ey, ez in ((0, 1.8, 0, 1.6, 3.2, 0.5), (0, 2.2, 0, -1.5, 3.5, 0.3), (0, 2.8, 0, 0.5, 4.2, -1.3), (0, 2.6, 0, -0.5, 3.9, 1.3)):
        mx, my, mz = (x + ex) / 2, (y + ey) / 2 - 0.2, (z + ez) / 2
        limb(m, [(x, y, z, 0.15), (mx, my, mz, 0.1), (ex, ey, ez, 0)], "birchBark", 5)
        limb(m, [(mx, my, mz, 0.08), (mx + ex * 0.4, my + 0.9, mz - ez * 0.3, 0)], "ivoryCool", 4)
    for k in range(5):
        a = k / 5 * math.tau
        limb(m, [(0, 0.2, 0, 0.2), (0.7 * math.cos(a), 0.06, 0.7 * math.sin(a), 0.1), (1.2 * math.cos(a), -0.05, 1.2 * math.sin(a), 0)], "birchBark", 4)
    m.stands(0.7)


@hush("mute-lamp")
def mute_lamp(m, v):
    """A post with a paper lamp on it, in a woollen cosy, so that it does not hiss."""
    m.box(0.16, 1.9, 0.16).paint("birchBark")
    m.box(0.6, 0.1, 0.12).at(0.2, 1.86, 0).paint("birchBark")
    m.lathe([(0.16, 1.2), (0.26, 1.34), (0.26, 1.62), (0.16, 1.78)], 8).at(0.42, 0, 0).paint("lampPaper").use("flame")
    m.lathe([(0.28, 1.26), (0.3, 1.36), (0.28, 1.42)], 8).at(0.42, 0, 0).paint("canvasBlue")
    m.light(0.42, 1.5, 0)
    m.stands(0.3)


@hush("mute-sign")
def mute_sign(m, v):
    """A board with an ear on it, and a line through the ear."""
    for x in (-0.4, 0.4):
        m.box(0.12, 1.5, 0.12).at(x, 0, 0).paint("birchBark")
    m.box(1.2, 0.9, 0.1).at(0, 0.7, 0.06).paint("paintWhite")
    m.box(1.3, 0.1, 0.16).at(0, 1.58, 0.05).paint("ivoryShade")
    # The ear.
    for x, y, w, h in ((-0.12, 1.32, 0.32, 0.09), (0.1, 1.0, 0.09, 0.34), (-0.26, 1.1, 0.09, 0.24), (-0.04, 0.84, 0.16, 0.16), (-0.08, 1.12, 0.12, 0.09)):
        m.box(w, h, 0.05).at(x, y, 0.13).paint("inkIndigo")
    m.box(1.05, 0.1, 0.05).tilt(z=38).at(0, 1.1, 0.17).paint("paintRed")
    m.stands(1.2, 0.4)


@hush("mute-bell")
def mute_bell(m, v):
    """A bell in a frame. Its clapper is wrapped in a stocking."""
    for s in (-1, 1):
        m.box(0.18, 2.1, 0.18).tilt(z=s * 6).at(s * 0.9, 0, 0).paint("birchBark")
        m.box(0.7, 0.14, 0.5).at(s * 0.95, 0, 0).paint("ivoryShade")
    m.box(2.0, 0.2, 0.24).at(0, 2.0, 0).paint("birchBark")
    m.lathe([(0.62, 0.86), (0.5, 1.0), (0.4, 1.5), (0.26, 1.8), (0.06, 1.9)], 10).paint("bellBronze")
    m.lathe([(0.64, 0.86), (0.64, 0.96)], 10).paint("bellGold")
    m.lathe([(0.1, 0.46), (0.2, 0.6), (0.16, 0.9)], 7).paint("canvasRed")
    m.lathe([(0.2, 0.58), (0.2, 0.68)], 7).paint("paintWhite")
    m.stands(2.0, 0.6)


@hush("mute-stone", 2)
def mute_stone(m, v):
    """White stones, one on another, set down without a click."""
    for k, (r, h) in enumerate(((0.62, 0.36), (0.44, 0.3), (0.28, 0.24)) if v == 0 else ((0.7, 0.5), (0.36, 0.26))):
        y = sum(b for _, b in ((0.62, 0.36), (0.44, 0.3), (0.28, 0.24))[:k]) if v == 0 else k * 0.5
        m.lathe([(r * 0.7, y), (r, y + h * 0.4), (r * 0.8, y + h * 0.9), (r * 0.3, y + h)], 8).turn(k * 20).at(0.05 * k, 0, -0.04 * k).paint(("ivoryCool", "paintWhite", "ivoryShade")[k])
    m.stands(1.2)


# --- The Moon Basin -----------------------------------------------------------------------


def moon(name, variants=1, sits="ground"):
    return model(name, "islet-moon-basin", variants=variants, sits=sits)


@moon("isle-moon-basin", sits="water")
def isle_moon_basin(m, v):
    """A dark hill with a silver bowl let into it, and the eight marks of the nights on its rim."""
    edge = outline(MOON["outer"])
    n = 32
    angles = [(i + 0.5) / n * math.tau for i in range(n)]
    sea_floor(m, edge)
    m.land(m.uneven(grow(edge, 1.0), 5, 0.3), 0.1, -2.0, 1.6).paint("slateViolet")
    r = MOON["radius"]
    out = [(math.cos(a) * at_edge(edge, a), math.sin(a) * at_edge(edge, a)) for a in angles]
    ring_at = lambda q: [(q * math.cos(a), q * math.sin(a)) for a in angles]
    m.land(edge, 0.2, -1.4, 0.4).paint("nightDeep")
    band(m, ring_at(r + 1.1), out, LAWN, 0.0, ("nightDeep", "slateViolet", "nightDeep"))
    # The rim and one step down, and the floor of the pan, brighter towards the middle.
    band(m, ring_at(r + 0.2), ring_at(r + 1.1), LAWN + 0.17, 0.1, ("fishSilver", "moonWhite"))
    band(m, ring_at(r - 0.6), ring_at(r + 0.2), LAWN + 0.02, 0.1, ("nightIceLight",))
    band(m, ring_at(r - 2.4), ring_at(r - 0.6), 0.9, 0.1, ("nightIce", "nightIce", "nightIceLight"))
    band(m, ring_at(1.7), ring_at(r - 2.4), 0.9, 0.1, ("moonlight", "nightIceLight"))
    m.land(ring_at(1.7), 0.88, 0.1).paint("nightIceDark")
    for k in range(8):
        a = (k + 0.5) / 8 * math.tau
        m.cylinder(0.26, 0.06, 8).at((r + 0.66) * math.cos(a), LAWN + 0.15, (r + 0.66) * math.sin(a)).paint("inkIndigo" if k == 0 else "sunGold")


@moon("moon-door", sits="free")
def moon_door(m, v):
    """The round door in the middle of the basin: silver, with a ring in it, and seven studs."""
    m.lathe([(1.5, 0), (1.5, 0.08), (1.36, 0.12)], 16).paint("fishSilver")
    m.lathe([(1.2, 0.1), (1.2, 0.14)], 16).paint("nightIceDark")
    for k in range(7):
        a = k / 7 * math.tau
        m.cylinder(0.1, 0.08, 6).at(1.36 * math.cos(a), 0.1, 1.36 * math.sin(a)).paint("sunGold")
    m.box(0.9, 0.05, 0.08).at(0, 0.14, 0).paint("moonlight")
    for i in range(8):
        a = i / 8 * math.tau
        m.box(0.2, 0.07, 0.1).turn(-math.degrees(a) + 90).at(0.24 * math.cos(a), 0.13, 0.4 + 0.24 * math.sin(a)).paint("brass")


@moon("basin-lamp")
def basin_lamp(m, v):
    """A dark post with a small half moon of paper on it."""
    m.lathe([(0.24, 0), (0.12, 0.16), (0.09, 1.9)], 6).paint("slateViolet")
    m.lathe([(0.05, 1.8), (0.26, 2.0), (0.3, 2.2), (0.05, 2.22)], 8).paint("lampPaper").use("flame")
    m.lathe([(0.32, 2.2), (0.32, 2.27)], 8).paint("fishSilver")
    m.light(0, 2.1, 0)
    m.stands(0.44)


def disc(m, k, r, y, thick=0.06, lie=True):
    """The moon after `k` of eight nights, as facets across it from one horn to the other."""
    n = 10
    lit = (0, 0.16, 0.5, 0.8, 1, 0.8, 0.5, 0.16)[k]
    for i in range(n):
        a0, a1 = -math.pi / 2 + i / n * math.pi, -math.pi / 2 + (i + 1) / n * math.pi
        # Its lit limb is a half circle, and its other edge half an ellipse.
        def spot(a):
            z, w = r * math.sin(a), r * math.cos(a)
            left, right = w * (1 - 2 * lit), w
            return (left, right, z) if k <= 4 else (-right, -left, z)
        l0, r0, z0 = spot(a0)
        l1, r1, z1 = spot(a1)
        flat = [(l0, z0), (r0 + 0.001, z0), (r1 + 0.001, z1), (l1, z1)]
        if lie:
            m.loft([[(x, y, z) for x, z in flat], [(x, y + thick, z) for x, z in flat]]).paint("moonlight" if i % 4 else "moonWhite").use("glow")
        else:
            m.loft([[(x, y - z, -thick) for x, z in flat], [(x, y - z, thick) for x, z in flat]]).paint("moonlight" if i % 4 else "moonWhite").use("glow")


@moon("moon-disc", 7, sits="free")
def moon_disc(m, v):
    """Tonight's moon, lying in the water: from the first sliver to the rind."""
    disc(m, v + 1, 2.7, 0)


@moon("moon-board")
def moon_board(m, v):
    """The board of the eight nights: a slate with eight moons painted round it, and a hand of brass."""
    for x in (-0.7, 0.7):
        m.box(0.14, 2.2, 0.14).at(x, 0, -0.04).paint("wreckTar")
    m.box(1.9, 1.6, 0.12).at(0, 0.7, 0).paint("inkIndigo")
    m.box(2.06, 0.14, 0.22).at(0, 2.3, 0).paint("fishSilver")
    m.box(2.06, 0.1, 0.18).at(0, 0.62, 0).paint("fishSilver")
    for k in range(8):
        a = k / 8 * math.tau
        x, y = 0.58 * math.sin(a) * 1.15, 1.5 + 0.56 * math.cos(a)
        m.cylinder(0.15, 0.04, 8).tilt(x=90).at(x, y, 0.07).paint("nightViolet")
        lit = (0, 0.3, 0.5, 0.8, 1, 0.8, 0.5, 0.3)[k]
        if lit:
            w = 0.24 * lit
            m.box(w, 0.22, 0.04).at(x + (0.12 - w / 2) * (1 if k <= 4 else -1), y - 0.11, 0.1).paint("moonlight")
    m.box(0.06, 0.4, 0.04).at(0, 1.5, 0.12).paint("sunGold")
    m.stands(2.0, 0.4)


@moon("moon-stone", 3)
def moon_stone(m, v):
    """Dark stones that the moon has left its silver on: one tall, one leaning, two low."""
    if v == 0:
        m.loft([[(x * 0.62, 0, z * 0.5) for x, z in ring(1, 6)], [(x * 0.5, 1.3, z * 0.4) for x, z in ring(1, 6)], [(0.1 + x * 0.24, 2.1, z * 0.2) for x, z in ring(1, 6)]]).paint("slateViolet")
        m.cylinder(0.2, 0.06, 8).tilt(x=90).at(0, 1.2, 0.43).paint("moonlight").use("glow")
    elif v == 1:
        m.loft([[(x * 0.7, 0, z * 0.5) for x, z in ring(1, 6)], [(0.4 + x * 0.42, 1.5, z * 0.34) for x, z in ring(1, 6)]]).paint("nightViolet")
        m.box(0.7, 0.08, 0.5).tilt(z=-8).at(0.42, 1.5, 0).paint("fishSilver")
    else:
        m.rock(0.7, 0.2).paint("slateViolet")
        m.rock(0.4, 0.2).at(0.6, 0, 0.4).paint("nightViolet")
        m.box(0.4, 0.06, 0.3).at(0, 0.6, 0).paint("fishSilver")
    m.stands(1.2)


@moon("moon-ladder")
def moon_ladder(m, v):
    """A ladder that leans on nothing, for whoever dusts the moon, with a duster on the last rung."""
    for s in (-1, 1):
        m.box(0.12, 4.8, 0.12).tilt(x=-12).at(s * 0.4, 0, 0.5).paint("fishSilver")
    for k in range(11):
        y = 0.3 + k * 0.41
        m.box(0.8, 0.07, 0.1).at(0, y, 0.5 - y * math.tan(math.radians(12))).paint("moonWhite" if k % 2 else "nightIceLight")
    y = 0.3 + 10 * 0.41
    m.box(0.3, 0.5, 0.06).at(0.1, y - 0.48, 0.58 - y * math.tan(math.radians(12))).paint("canvasBlue")
    m.stands(1.0, 1.0)


# --- The Toll Rock --------------------------------------------------------------------------


def toll(name, variants=1, sits="ground"):
    return model(name, "islet-toll-rock", variants=variants, sits=sits)


PAINTS = (("paintRed", "coralRed"), ("sunGold", "coralYellow"), ("canvasBlue", "lampSky"), ("clothGreen", "meadow"), ("paintWhite", "ivoryShade"))


@toll("isle-toll-rock", sits="water")
def isle_toll_rock(m, v):
    """Grey flags about five round wells, each with a painted rim."""
    edge = outline(TOLL["outer"])
    sea_floor(m, edge)
    m.land(m.uneven(grow(edge, 1.1), 5, 0.4), 0.0, -2.2, 1.8).paint("stormSlateDark")
    m.land(edge, 0.3, -1.0, 0.4).paint("stormSlateDeep")
    wells = [(d["x"], d["z"]) for d in TOLL["doors"]]
    r = TOLL["pool"]
    size = 1.7
    # The flags, left out where a well is.
    for i in range(-10, 11):
        for j in range(-10, 11):
            x, z = i * size + (0.4 if j % 2 else 0), j * size
            corners = [(x + a * size / 2 * 0.97, z + b * size / 2 * 0.97) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
            if any(math.hypot(cx, cz) > at_edge(edge, math.atan2(cz, cx)) - 0.1 for cx, cz in corners):
                continue
            if any(math.hypot(x - wx, z - wz) < r + 1.5 for wx, wz in wells):
                continue
            top = LAWN - 0.02 + 0.04 * ((i * 7 + j * 3) % 3)
            m.box(size * 0.97, top, size * 0.97).at(x, 0, z).paint(("stormSlate", "stormSlateLight", "stormSlate", "stormSlateTop")[(i * 5 + j * 3) % 4])
    # What is between the flags and the sea: a kerb that follows the shore, open in front of nothing.
    n = 36
    angles = [(i + 0.5) / n * math.tau for i in range(n)]
    far = [at_edge(edge, a) for a in angles]
    band(m, [(math.cos(a) * (q - 1.3), math.sin(a) * (q - 1.3)) for a, q in zip(angles, far)], [(math.cos(a) * q, math.sin(a) * q) for a, q in zip(angles, far)], LAWN, 0.0, ("stormMoss", "stormSlateLight", "stormMossLight"))
    for k, (x, z) in enumerate(wells):
        main, light = PAINTS[k]
        def about(q, count=14):
            return [(x + q * math.cos(i / count * math.tau), z + q * math.sin(i / count * math.tau)) for i in range(count)]
        band(m, about(r + 0.75), about(r + 2.0), LAWN + 0.01, 0.1, ("stormSlateLight", "stormSlate"))
        band(m, about(r), about(r + 0.75), LAWN + 0.1, 0.0, (main, light))


@toll("toll-lid", 5, sits="free")
def toll_lid(m, v):
    """A round door that lies on a well: planks in its colour, two iron straps, and a face the size of a plate."""
    main, light = PAINTS[v]
    r = TOLL["pool"] + 0.05
    count = 7
    for i in range(count):
        z = -r + (i + 0.5) * 2 * r / count
        wide = 2 * math.sqrt(max(0.1, r * r - z * z))
        m.box(wide, 0.14, 2 * r / count - 0.06).at(0, 0, z).paint((main, light)[i % 2])
    for x in (-1.1, 1.1):
        m.box(0.22, 0.06, 4.4).at(x, 0.13, 0).paint("iron")
    m.lathe([(0.6, 0.12), (0.5, 0.24), (0.1, 0.28)], 9).paint("stormSlateTop")
    for s in (-1, 1):
        m.box(0.12, 0.05, 0.12).at(s * 0.18, 0.27, -0.12).paint("eye")
    m.box(0.44, 0.05, 0.1).at(0, 0.27, 0.18).paint("eye")


@toll("toll-face")
def toll_face(m, v):
    """The rock with a troll's face: brows, a nose like a boot, and a mouth with a step in it."""
    m.loft([
        [(x * 4.0, 0, z * 2.3) for x, z in ring(1, 9, 0.2)],
        [(x * 3.8, 2.0, z * 2.2) for x, z in ring(1, 9, 0.2)],
        [(x * 3.0, 4.4, z * 1.9 - 0.2) for x, z in ring(1, 9, 0.2)],
        [(x * 1.5, 5.8, z * 1.0 - 0.4) for x, z in ring(1, 9, 0.2)],
    ]).paint("stormSlate")
    # The jaw, the mouth in it, and two teeth that stand up.
    m.box(4.4, 0.9, 1.2).at(0, 0, 1.9).paint("stormSlateLight")
    m.box(3.4, 1.1, 0.5).at(0, 0.9, 1.95).paint("stormSlateDeep")
    m.box(3.7, 0.5, 1.1).at(0, 2.0, 1.75).paint("stormSlateLight")
    for x, h in ((-1.1, 0.7), (1.2, 0.5)):
        m.pyramid(0.4, h, 0.4).at(x, 0.88, 2.3).paint("boneOld")
    m.box(0.9, 1.3, 1.1).at(0, 2.3, 2.1).paint("stormSlateTop")
    m.box(1.3, 0.7, 1.2).at(0, 2.2, 2.3).paint("stormSlateLight")
    for s in (-1, 1):
        m.box(1.3, 0.8, 0.4).at(s * 1.15, 3.0, 1.75).paint("stormSlateDeep")
        m.box(0.42, 0.42, 0.2).at(s * 1.0, 3.2, 1.95).paint("emberGold").use("flame")
        m.box(1.7, 0.5, 0.9).tilt(z=s * 12).at(s * 1.15, 3.8, 1.75).paint("stormSlateLight")
        m.loft([[(s * 3.2, 2.4 + a, 0.2 + b) for a, b in ((0, -0.5), (0, 0.5), (1.4, 0.4), (1.4, -0.4))], [(s * 4.6, 3.5 + a, 0.1 + b) for a, b in ((0, -0.1), (0, 0.1), (0.5, 0.1), (0.5, -0.1))]]).paint("stormSlateLight")
    for x, z, k in ((-1.6, 0.6, 1.1), (0.2, 0.2, 1.4), (1.7, 0.4, 1.0)):
        m.ball(0.7 * k, 1).scale(1.2, 0.5, 1).at(x, 4.6 + 0.6 * k, z - 0.4).paint("stormMossLight" if k > 1.05 else "stormMoss")
    m.light(0, 3.3, 2.6)
    m.stands(8.0, 4.6)


@toll("toll-torch")
def toll_torch(m, v):
    """An iron basket of embers on a bone."""
    m.lathe([(0.26, 0), (0.1, 0.2), (0.08, 1.4)], 6).paint("boneOld")
    m.lathe([(0.12, 1.36), (0.32, 1.6), (0.36, 1.86)], 8).paint("iron")
    m.lathe([(0.3, 1.8), (0.2, 2.1), (0.02, 2.4)], 6).paint("emberGold").use("flame")
    m.light(0, 2.1, 0)
    m.stands(0.5)


@toll("toll-sign")
def toll_sign(m, v):
    """A plank on a post: a fish, an arrow, and a round door. It could not be plainer."""
    m.box(0.18, 1.9, 0.18).paint("stormPlankDark")
    m.box(1.7, 0.8, 0.12).at(0, 1.0, 0.1).paint("stormPlank")
    m.box(0.4, 0.2, 0.05).at(-0.56, 1.3, 0.18).paint("paintWhite")
    m.box(0.12, 0.3, 0.05).at(-0.32, 1.25, 0.18).paint("paintWhite")
    m.box(0.36, 0.09, 0.05).at(0.06, 1.36, 0.18).paint("paintRed")
    m.box(0.1, 0.26, 0.05).at(0.22, 1.27, 0.18).paint("paintRed")
    m.cylinder(0.22, 0.05, 9).tilt(x=90).at(0.58, 1.4, 0.16).paint("sunGold")
    m.stands(1.7, 0.4)


@toll("toll-bones", 2)
def toll_bones(m, v):
    """What is left of old tolls: a heap picked clean, and one small one laid out by itself."""
    if v == 0:
        for k in range(4):
            y = 0.08 + (k % 2) * 0.2
            with m.group() as one:
                m.box(1.1, 0.08, 0.08).at(0, 0, 0).paint("boneOld")
                m.box(0.26, 0.24, 0.12).at(-0.6, -0.08, 0).paint("boneOldShade")
                for i in range(3):
                    m.box(0.05, 0.06, 0.42 - i * 0.08).at(-0.3 + i * 0.28, 0.01, 0).paint("boneOld")
                m.box(0.06, 0.06, 0.4).at(0.56, 0, 0).paint("boneOldShade")
            one.turn(k * 47).at(0.2 * math.cos(k * 2), y, 0.2 * math.sin(k * 2))
    else:
        m.box(0.9, 0.1, 0.6).paint("stormMoss")
        m.box(0.5, 0.06, 0.06).at(0, 0.1, 0).paint("boneOld")
        m.box(0.14, 0.12, 0.1).at(-0.3, 0.1, 0).paint("boneOldShade")
        for i in range(3):
            m.box(0.04, 0.05, 0.22).at(-0.12 + i * 0.13, 0.1, 0).paint("boneOld")
        m.lathe([(0.24, 0), (0.22, 0.4), (0.1, 0.5)], 6).at(-0.7, 0, 0).paint("stormSlateTop")
    m.stands(1.3, 0.9)


# --- The Toe ----------------------------------------------------------------------------------


def toe(name, variants=1, sits="ground"):
    return model(name, "islet-the-toe", variants=variants, sits=sits)


@toe("isle-the-toe", sits="water")
def isle_the_toe(m, v):
    """What people take for grass: a green blanket, in squares, with a fold round the hill."""
    edge = outline(TOE["outer"])
    sea_floor(m, edge)
    m.land(m.uneven(grow(edge, 0.9), 5, 0.3), 0.15, -1.9, 1.5).paint("clothGreen")
    m.land(edge, LAWN - 0.05, -0.6, 0.6).paint("springTurfDark")
    size = 2.3
    for i in range(-7, 8):
        for j in range(-7, 8):
            x, z = i * size, j * size
            half = size / 2 - 0.05
            if any(math.hypot(x + a * half, z + b * half) > at_edge(edge, math.atan2(z + b * half, x + a * half)) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))):
                continue
            m.box(half * 2, 0.14, half * 2).at(x, LAWN - 0.14, z).paint(("springTurf", "meadow", "springPale", "meadow")[(i * 3 + j * 5) % 4])
    # The fold that lies round the toe.
    n = 16
    band(m, [(-5 + x, -5 + z) for x, z in ring(3.9, n)], [(-5 + x, -5 + z) for x, z in ring(4.9, n)], LAWN + 0.42, 0.5, ("springPale", "meadow"))
    band(m, [(-5 + x, -5 + z) for x, z in ring(4.9, n)], [(-5 + x, -5 + z) for x, z in ring(5.5, n)], LAWN + 0.18, 0.5, ("meadow", "springTurf"))


@toe("the-toe", sits="free")
def the_toe(m, v):
    """The toe itself, from the last joint up, leaning a little to -z, with its nail to the back."""
    rings = []
    for y, r, back, long in ((0, 3.7, 0, 1), (1.5, 3.8, 0.05, 1), (2.7, 3.4, -0.1, 1), (3.6, 3.7, -0.3, 1.02), (4.8, 3.6, -0.6, 1), (5.8, 2.7, -0.9, 0.95), (6.4, 1.3, -1.1, 0.9)):
        rings.append([(x * r, y, z * r * long + back) for x, z in ring(1, 12, 0.26)])
    for k, (a, b) in enumerate(zip(rings, rings[1:])):
        m.loft([a, b]).paint(("giantSkinShade", "giantSkin", "giantSkinShade", "giantSkin", "giantSkinLight", "giantSkinLight")[k])
    # The nail, on the side of the sky.
    m.loft([
        [(-1.7, 4.3, 1.9), (1.7, 4.3, 1.9), (1.6, 4.4, 3.2), (-1.6, 4.4, 3.2)],
        [(-1.6, 6.0, 0.4), (1.6, 6.0, 0.4), (1.5, 6.3, 1.5), (-1.5, 6.3, 1.5)],
        [(-0.9, 6.9, -0.9), (0.9, 6.9, -0.9), (0.9, 7.1, -0.2), (-0.9, 7.1, -0.2)],
    ]).paint("coralPink")
    m.box(2.6, 0.2, 0.3).tilt(x=-20).at(0, 6.7, -0.6).paint("ivoryLight")
    # The creases of the joint, and three hairs.
    for y, z in ((2.5, 3.2), (2.9, 3.25)):
        m.box(3.0, 0.12, 0.3).at(0, y, z - 0.05).paint("giantSkinShade")
    for x, t in ((-0.7, 14), (0.1, -6), (0.8, -18)):
        m.box(0.1, 1.0, 0.1).tilt(x=30, z=t).at(x, 3.3, 3.2).paint("giantHair")


@toe("toe-picnic")
def toe_picnic(m, v):
    """A cloth with a basket on it, a teapot, and a plate of sandwiches."""
    for i in range(4):
        for j in range(3):
            m.box(0.6, 0.05, 0.6).at(-0.9 + i * 0.6, 0, -0.6 + j * 0.6).paint(("paintWhite", "canvasRed")[(i + j) % 2])
    m.box(0.8, 0.4, 0.5).at(-0.6, 0.05, -0.4).paint("woodPale")
    m.box(0.84, 0.08, 0.54).tilt(x=-24).at(-0.6, 0.5, -0.56).paint("crate")
    m.lathe([(0.12, 0.05), (0.2, 0.18), (0.14, 0.34), (0.04, 0.4)], 8).at(0.3, 0, 0.1).paint("paneTeal")
    m.box(0.2, 0.06, 0.06).at(0.52, 0.22, 0.1).paint("paneTeal")
    m.lathe([(0.26, 0.05), (0.3, 0.09)], 9).at(0.8, 0, -0.4).paint("porcelain")
    for k in range(3):
        m.box(0.24, 0.07, 0.18).turn(k * 20).at(0.8, 0.09 + k * 0.08, -0.4).paint(("snow", "sunGold", "snow")[k])
    for x, z in ((0.0, 0.5), (0.9, 0.4)):
        m.lathe([(0.06, 0.05), (0.1, 0.17)], 7).at(x, 0, z).paint("porcelain")
    m.stands(2.3, 1.7)


@toe("toe-sign")
def toe_sign(m, v):
    """A board with a feather on it, and a very firm line through the feather."""
    m.box(0.14, 1.5, 0.14).paint("post")
    m.box(1.2, 0.8, 0.1).at(0, 0.8, 0.08).paint("paintWhite")
    m.box(0.8, 0.07, 0.05).tilt(z=24).at(0, 1.18, 0.15).paint("canvasBlue")
    for k in range(4):
        m.box(0.07, 0.26 - 0.03 * k, 0.05).tilt(z=-20).at(-0.16 + k * 0.14, 1.0 + k * 0.06, 0.14).paint("lampSky")
    m.box(1.1, 0.1, 0.05).tilt(z=-32).at(0, 1.18, 0.19).paint("paintRed")
    m.stands(1.2, 0.3)


@toe("toe-stitch", 2, sits="free")
def toe_stitch(m, v):
    """Where the grass has been mended: a row of stitches, or a patch that does not quite match."""
    if v == 0:
        m.box(2.6, 0.04, 0.14).paint("springTurfDark")
        for k in range(5):
            m.box(0.14, 0.1, 0.62).turn(16).at(-1.0 + k * 0.5, 0.02, 0).paint("canvasRed")
    else:
        m.box(1.9, 0.07, 1.6).paint("tentOrange")
        for k in range(4):
            for s in (-1, 1):
                m.box(0.12, 0.09, 0.4).at(-0.7 + k * 0.46, 0.02, s * 0.8).paint("ivoryLight")


# --- The three who live there -----------------------------------------------------------------


@townsperson("mumm")
def mumm(m, v):
    """Perpetua Mumm: white wool to the floor, felt on her feet, and a card held up in both hands."""
    robe(m, "paintWhite", "canvasBlue")
    body(m, "ivoryCool", 0.48, 0.3, belt="canvasBlue")
    m.lathe([(0.3, 1.06), (0.24, 1.24)], 8).paint("canvasBlue")
    for s in (-1, 1):
        hold = arm(m, s, "ivoryCool", "skinDark", 0.48, forward=52, bend=58, out=-12)
        if s > 0:
            with hold:
                m.box(0.62, 0.42, 0.04).at(-0.24, -0.4, 0.16).paint("paintWhite")
                for k in range(3):
                    m.box(0.44 - 0.1 * (k == 2), 0.05, 0.02).at(-0.24, -0.14 - 0.11 * k, 0.19).paint("inkIndigo")


@head_of("mumm")
def mumm_head(m, v):
    skull(m, "skinDark")
    eyes(m, height=0.1)
    hair_cap(m, "hairGrey", 0.12, 0.3)
    m.ball(0.17, 1).at(0, 0.56, -0.1).paint("hairGrey")
    # Ear muffs, though there is nothing to hear.
    m.box(HEAD + 0.12, 0.07, 0.12).at(0, 0.5, 0).paint("canvasBlue")
    for s in (-1, 1):
        m.box(0.12, 0.26, 0.26).at(s * (HEAD / 2 + 0.05), 0.14, 0).paint("canvasBlue")


@townsperson("merrin")
def merrin(m, v):
    """Merrin Halfpenny: a long night-blue coat with silver buttons, and a broom with a moon's dust on it."""
    legs(m, "clothNavy", "bootLeatherDark", leg=0.16)
    body(m, "nightViolet", 0.5, 0.32)
    m.box(0.56, 0.56, 0.38).at(0, 0.22, 0).paint("nightViolet")
    m.box(0.58, 0.06, 0.4).at(0, 0.22, 0).paint("fishSilver")
    for k in range(4):
        m.box(0.07, 0.07, 0.04).at(0, 0.5 + k * 0.17, 0.2).paint("moonWhite")
    arm(m, 1, "nightViolet", "skinTan", 0.5, forward=10, bend=20)
    broom = arm(m, -1, "nightViolet", "skinTan", 0.5, forward=30, bend=40)
    with broom:
        m.box(0.05, 1.6, 0.05).at(0, -1.0, 0.06).paint("woodPale")
        m.box(0.3, 0.3, 0.14).at(0, -1.2, 0.06).paint("moonlight")


@head_of("merrin")
def merrin_head(m, v):
    skull(m, "skinTan")
    eyes(m, height=0.09)
    m.box(0.12, 0.05, 0.03).at(0, 0.1, FRONT).paint("hairBrown")
    hair_cap(m, "hairBrown", 0.08, 0.3)
    # A cap whose bobble is a small half moon.
    m.lathe([(0.3, 0.42), (0.26, 0.56), (0.1, 0.8)], 8).paint("nightViolet")
    m.lathe([(0.32, 0.4), (0.32, 0.48)], 8).paint("fishSilver")
    m.box(0.2, 0.2, 0.08).tilt(z=20).at(0.04, 0.78, 0).paint("moonlight")


@townsperson("honoria")
def honoria(m, v):
    """Honoria Hamper, dressed for a summer that has not been told: flowers, an apron, and a sandwich."""
    robe(m, "wallPink", "paintWhite", 0.6, 0.42, 0.24)
    body(m, "wallPink", 0.54, 0.34, belt="paintWhite")
    m.box(0.36, 0.6, 0.04).at(0, 0.36, 0.24).paint("paintWhite")
    for x, y in ((-0.16, 1.0), (0.14, 0.92), (0.2, 1.08)):
        m.box(0.08, 0.08, 0.03).at(x, y, 0.18).paint("canvasRed")
    give = arm(m, 1, "wallPink", "skinLight", 0.54, forward=64, bend=30)
    with give:
        m.box(0.26, 0.07, 0.24).at(0, -0.42, 0.1).paint("snow")
        m.box(0.24, 0.05, 0.22).at(0, -0.36, 0.1).paint("sunGold")
        m.box(0.26, 0.06, 0.24).at(0, -0.31, 0.1).paint("snow")
    arm(m, -1, "wallPink", "skinLight", 0.54, forward=12, bend=50)


@head_of("honoria")
def honoria_head(m, v):
    skull(m, "skinLight")
    eyes(m, height=0.1)
    hair_cap(m, "hairGinger", 0.1, 0.3)
    for s in (-1, 1):
        m.box(0.1, 0.05, 0.03).at(s * 0.17, 0.14, FRONT).paint("blush")
    # A straw hat as wide as a tea tray, with a ribbon.
    m.lathe([(0.52, 0.42), (0.5, 0.47)], 10).paint("wheat")
    m.lathe([(0.28, 0.46), (0.24, 0.66)], 9).paint("wheat")
    m.lathe([(0.3, 0.47), (0.29, 0.54)], 9).paint("canvasRed")
