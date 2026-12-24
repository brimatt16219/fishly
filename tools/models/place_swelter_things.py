"""
What stands only on Swelter (task 5.66.1): the leaf the town lives under, with
its veins, its stalk and its props; the temple that asks for rain, whose roof is
a bowl turned up to catch it; and the few things that make the island this one.
All else is from the kits.
"""

import math

import bmesh

from kit import model, to_blender
from kit_growth import blade, frond, limb, plate, polar, star
from kit_ruins import block, moss
from place_frostspire import flat
from place_swelter import GROUP, SHAPE

LEAF = SHAPE["leaf"]


def thing(name, part=None, variants=1, sits="ground"):
    return model(name, GROUP + ("-" + part if part else ""), variants=variants, sits=sits)


# --- The leaf over the town -----------------------------------------------------


def leaf_edge(t):
    """A spot on the rim: `t` in turns from the notch at the back, by way of +x, to the tip in front."""
    a = t * math.tau
    x, z = math.sin(a), -math.cos(a)
    # A heart: drawn out to a tip in front, broad at its shoulders, cut in to the stalk behind.
    long = 1 + 0.5 * max(0, z) ** 12
    back = 1 - 0.5 * max(0, 1 - abs(((t + 0.5) % 1) - 0.5) / 0.07)
    x *= 1 - 0.2 * max(0, z) ** 2
    wave = 1 + 0.022 * math.sin(a * 10 + 0.6)
    return LEAF["halfX"] * x * wave * back, LEAF["halfZ"] * z * long * wave * back


def leaf_high(x, z):
    """How high the leaf is over a spot: a low roof that sags to its rim, dipped along each vein."""
    k = min(1.25, math.hypot(x / LEAF["halfX"], z / LEAF["halfZ"]))
    return 2.0 - 1.9 * k ** 2.2 + 0.16 * math.sin(math.atan2(z, x) * 9)


@thing("great-leaf", "town", sits="free")
def great_leaf(m, v):
    """
    The blade alone. Its middle is the middle of the town, its rim at y = 0. The
    page gives it a way of its own to open. Something has eaten holes in it,
    and the sun comes through.
    """
    around, rings = 30, (1.0, 0.8, 0.55, 0.28)
    eaten = {(4, 1), (10, 1), (19, 2), (21, 1), (25, 0), (8, 0)}
    top = [[(x * k, leaf_high(x * k, z * k), z * k) for x, z in (leaf_edge(i / around) for i in range(around))] for k in rings]
    by = {}

    def colour(i, r):
        # Light falls on one half more than on the other; between two veins it is paler, and along the rim.
        light = i < around / 2
        if r == 0:
            return "steamBright" if light or i % 3 == 0 else "steamGreen"
        return ("steamBright" if i % 3 == 1 else "steamGreen") if light else ("steamGreen" if i % 3 == 1 else "steamDark")
    centre = (0, leaf_high(0, 0), 0)
    for i in range(around):
        j = (i + 1) % around
        for r in range(len(rings)):
            if (i, r) in eaten:
                continue
            quad = [top[r][i], top[r][j], top[r + 1][j], top[r + 1][i]] if r + 1 < len(rings) else [top[r][i], top[r][j], centre]
            by.setdefault(colour(i, r), []).append(quad)
    for paint, quads in by.items():
        bm = bmesh.new()
        for quad in quads:
            above = [bm.verts.new(to_blender(*p)) for p in quad]
            under = [bm.verts.new(to_blender(p[0], p[1] - 0.14, p[2])) for p in quad]
            faces = [bm.faces.new(above), bm.faces.new(under[::-1])]
            if faces[0].normal.length == 0:
                bm.normal_update()
            if faces[0].normal.z < 0:
                bmesh.ops.reverse_faces(bm, faces=faces)
        m._add(bm).paint(paint)
    m.stands()


VEINS = ((-8, 0.14, -2), (-5, 0.25, -1), (0, 0.33, 0), (5, 0.4, 1.4), (10, 0.45, 2))


def _vein(side, z0, t, bend):
    """One vein: where it ends, and the middle of it, from which a lamp hangs."""
    ex, ez = leaf_edge(t)
    ex, ez = ex * side * 0.97, ez * 0.97
    return (ex, ez), (ex * 0.5, (z0 + ez) / 2 + bend)


@thing("great-leaf-veins", "town", sits="free")
def great_leaf_veins(m, v):
    """What of the leaf is always there: its veins. The lamps hang from them."""
    at = lambda x, z, up=0.2: (x, leaf_high(x, z) + up, z)
    tip = leaf_edge(0.5)
    spine = [(0, -LEAF["halfZ"] * 0.5), (0, -5), (0, 4), (0, 13), tip]
    # It goes on where the stalk ends.
    limb(m, [(-0.2, 2.05, -12.8, 0.37)] + [(*at(x, z), r) for (x, z), r in zip(spine, (0.34, 0.3, 0.24, 0.16, 0.05))], "steamVein", 5)
    for side in (-1, 1):
        for z0, t, bend in VEINS:
            (ex, ez), mid = _vein(side, z0, t, bend)
            limb(m, [(*at(0, z0), 0.17), (*at(*mid), 0.12), (*at(ex, ez), 0.04)], "steamVein", 4)
            if t < 0.42:
                far = (mid[0] + (ex - mid[0]) * 0.55, mid[1] + (ez - mid[1]) * 0.55)
                limb(m, [(*at(*mid), 0.08), (far[0], leaf_high(far[0], far[1] + 2.4) + 0.18, far[1] + 2.4, 0.03)], "steamVein", 3)
    m.stands()


@thing("great-leaf-lamps", "town", variants=2, sits="free")
def great_leaf_lamps(m, v):
    """The lamps of the town, on long ropes from the veins: half of them, and the other half."""
    spots = [_vein(side, *one)[1] for side in (-1, 1) for one in VEINS] + [(0, -1), (0, 9)]
    for i, (x, z) in enumerate(spots):
        if i % 2 != v:
            continue
        y = leaf_high(x, z)
        long = (2.6, 3.4, 3.0, 2.2, 3.7)[i % 5]
        m.box(0.05, long, 0.05).at(x, y - long, z).paint("rope")
        m.lathe([(0.12, 0), (0.3, 0.16), (0.3, 0.46), (0.12, 0.62)], 6).at(x, y - long - 0.6, z).paint("lantern").use("flame")
        m.cylinder(0.34, 0.09, 6, top=0.1).at(x, y - long, z).paint("steamDark")
        m.light(x, y - long - 0.4, z)
    m.stands()


@thing("great-leaf-stalk", "town")
def great_leaf_stalk(m, v):
    """The stalk, as thick as a tree, bent over where it meets the leaf. Its foot is 8 m behind the notch."""
    limb(m, [(0, 0, 0, 1.0), (0.3, 1.6, 0.1, 0.72), (0.2, 4.4, 0.6, 0.62), (0, 7.2, 1.8, 0.56), (0, 8.7, 4.2, 0.46), (0, 8.6, 7.0, 0.36)], "steamBright", 8)
    for i in range(6):
        frond(m, i / 6 + 0.05, 2.6, 0.42, "steamGreen" if i % 2 else "steamDark", 1.0, 1.0, start=0.7, segments=4)
    for y, out in ((1.9, 0.82), (3.3, 0.76)):
        m.cylinder(out, 0.24, 8).at(0.28, y, 0.2 + y * 0.05).paint("rope")
    m.stands(1.8)


@thing("leaf-prop", "town", variants=2)
def leaf_prop(m, v):
    """A pole that holds up the rim, its fork padded so as not to bruise it."""
    tall = 6.6
    limb(m, [(0, 0, 0, 0.17), (0.06, tall * 0.5, 0, 0.14), (0, tall - 0.6, 0, 0.12)], "steamRootTop" if v else "bogWood", 6)
    for s in (-1, 1):
        limb(m, [(0, tall - 0.7, 0, 0.1), (s * 0.4, tall - 0.2, 0, 0.09), (s * 0.55, tall + 0.2, 0, 0.07)], "steamRootTop", 5)
        m.box(0.3, 0.22, 0.4).at(s * 0.55, tall + 0.12, 0).paint("canvas")
    m.cylinder(0.24, 0.22, 6).at(0.02, 2.0, 0).paint("rope")
    if v:
        m.box(0.7, 0.34, 0.06).at(0.02, 1.3, 0.2).paint("woodPale")
        m.box(0.4, 0.07, 0.03).at(0.02, 1.46, 0.24).paint("parasolRed")
    m.cylinder(0.4, 0.16, 6).paint("ruinDark")
    m.stands(0.6)


# --- The town -----------------------------------------------------------------


@thing("drip-house", "town", variants=3)
def drip_house(m, v):
    """A house whose gutters are better made than its walls. Its door is to +z."""
    wide, deep, tall = ((4.6, 3.6, 2.3), (4.0, 3.4, 2.7), (5.2, 3.4, 2.1))[v]
    for x in (-1, 1):
        for z in (-1, 1):
            m.box(0.3, 0.5, 0.3).at(x * (wide / 2 - 0.2), 0, z * (deep / 2 - 0.2)).paint("bogWood")
    m.box(wide + 0.3, 0.16, deep + 0.9).at(0, 0.34, 0.3).paint("plankDark")
    m.box(wide, tall, deep).at(0, 0.5, 0).paint(("thatchWet", "peat", "thatchWet")[v])
    for i in range(5):
        m.box(0.12, tall, 0.06).at(-wide / 2 + 0.1 + i * (wide - 0.2) / 4, 0.5, deep / 2 + 0.02).paint("bogWood")
    # Door and two windows, lit at every hour: it is never quite day down here.
    door = (0.6, -0.8, 1.2)[v]
    m.box(1.0, 1.7, 0.08).at(door, 0.5, deep / 2 + 0.05).paint("door")
    m.box(0.12, 0.12, 0.05).at(door + 0.32, 1.25, deep / 2 + 0.11).paint("brass")
    for x in (door - 1.55, door + (1.4 if v != 2 else -2.8)):
        if abs(x) < wide / 2 - 0.4:
            m.box(0.8, 0.8, 0.06).at(x, 1.2, deep / 2 + 0.05).paint("lantern").use("flame")
            m.box(0.08, 0.8, 0.05).at(x, 1.2, deep / 2 + 0.08).paint("bogWood")
            m.box(0.8, 0.08, 0.05).at(x, 1.56, deep / 2 + 0.08).paint("bogWood")
    side = 1 if v != 1 else -1
    m.box(0.06, 0.7, 0.9).at(wide / 2 + 0.01, 1.3, 0.1).paint("lantern").use("flame")
    # A roof of leaves in three rows, each lapped over the next.
    y = 0.5 + tall
    m.prism(wide + 0.5, 1.1, deep + 0.8).at(0, y, 0).paint("steamDark")
    for row, (up, out) in enumerate(((0.12, 0.98), (0.48, 0.66), (0.86, 0.32))):
        for s in (-1, 1):
            for i in range(4):
                z = -deep / 2 - 0.1 + (i + 0.5 * (row % 2)) * (deep + 0.4) / 3.4
                x = s * (wide / 2 + 0.25)
                blade(m, [(x * out * 0.52, y + up + 0.46, z), (x * out * 0.8, y + up + 0.32, z), (x * (out + 0.1), y + up - 0.14, z)], (0.24, 0.6, 0.0),
                      ("steamGreen", "steamBright", "steamGreen", "ruinMoss")[(i + row) % 4], 0.22, "solid")
    # The gutter, the pipe down, and the barrel that has been full for nine hundred years.
    for s in (-1, 1):
        m.box(0.2, 0.14, deep + 1.0).at(s * (wide / 2 + 0.42), y - 0.14, 0).paint("bronze")
    m.box(0.14, tall, 0.14).at(side * (wide / 2 + 0.42), 0.6, deep / 2 + 0.3).paint("bronze")
    m.lathe([(0.36, 0), (0.44, 0.34), (0.38, 0.8)], 8).at(side * (wide / 2 + 0.42), 0, deep / 2 + 0.55).paint("barrel")
    m.cylinder(0.33, 0.02, 8).at(side * (wide / 2 + 0.42), 0.8, deep / 2 + 0.55).paint("poolTurquoise")
    m.light(door - 1.5, 1.5, deep / 2 + 0.9)
    m.stands(wide + 0.3, deep + 0.4)


def parasol(m, r, y, up=0.55, colours=("parasolRed", "parasolDark"), ribs=8):
    """An open umbrella: a cone of eight cloths, its rim cut in between the ribs."""
    for i in range(ribs):
        a, b = i / ribs, (i + 1) / ribs
        p, q = polar(r, a, y), polar(r, b, y)
        mid = polar(r * 0.86, (a + b) / 2, y + 0.04)
        m.loft([[p, mid, q], [(0, y + up, 0)] * 3]).paint(colours[i % 2])
    m.cylinder(0.05, 0.16, 5).at(0, y + up - 0.02, 0).paint("brass")


@thing("town-parasol", variants=3)
def town_parasol(m, v):
    """An umbrella as they have them here: over a table, over nobody, and shut."""
    if v == 0:
        m.cylinder(0.06, 2.5, 6).paint("woodPale")
        parasol(m, 1.5, 2.2, 0.62)
        m.cylinder(0.3, 0.16, 7).paint("ruinDark")
        m.stands(0.4)
    elif v == 1:
        # Lying open to dry, which it never will.
        with m.group() as one:
            parasol(m, 1.05, 0, 0.45)
            m.cylinder(0.045, 1.3, 5).at(0, -0.9, 0).paint("woodPale")
            m.box(0.2, 0.08, 0.08).at(0.07, -0.95, 0).paint("woodPale")
        one.tilt(x=62).turn(20).at(0, 0.86, 0)
        m.stands()
    else:
        for i, (x, z, lean) in enumerate(((0, 0, 4), (0.24, 0.1, -7), (-0.2, 0.14, 9))):
            with m.group() as one:
                m.cone(0.15, 0.95, 6).tilt(x=180).at(0, 1.05, 0).paint("parasolRed" if i != 1 else "parasolDark")
                m.cylinder(0.04, 0.3, 5).at(0, 1.04, 0).paint("woodPale")
            one.tilt(z=lean).at(x, 0.05, z)
        m.lathe([(0.4, 0), (0.44, 0.5), (0.36, 0.5)], 8).at(0, 0, 0.06).paint("barrel")
        m.stands(0.8)


@thing("drip-clock", "town")
def drip_clock(m, v):
    """
    The town's clock. It tells one thing: how long it is until the next rain. A
    slotted post as tall as two people, and the float in it is the page's.
    """
    m.cylinder(1.1, 0.34, 10).paint("ruinStone")
    m.cylinder(0.86, 0.14, 10).at(0, 0.34, 0).paint("ruinTop")
    for x in (-0.42, 0.42):
        m.box(0.16, 3.6, 0.22).at(x, 0.4, 0).paint("bogWood")
    m.box(0.68, 3.4, 0.06).at(0, 0.5, -0.1).paint("poolDeep")
    for i in range(6):
        m.box(0.3 if i % 2 else 0.5, 0.05, 0.05).at(0, 0.72 + i * 0.52, -0.05).paint("brass")
    # Where it ends: a sky with drops in it.
    m.box(1.3, 0.62, 0.26).at(0, 4.0, 0).paint("ruinStone")
    for x, y in ((-0.36, 4.14), (0.0, 4.26), (0.36, 4.14), (-0.16, 4.38), (0.2, 4.42)):
        m.box(0.1, 0.15, 0.05).at(x, y - 0.02, 0.14).paint("poolMint").use("glow")
    with m.group() as roof:
        parasol(m, 1.0, 0, 0.44)
    roof.at(0, 4.62, 0)
    # The spout that fills it, one drop at a time.
    limb(m, [(1.5, 3.4, 0, 0.09), (0.9, 3.3, 0, 0.09), (0.4, 3.12, 0, 0.07)], "bronze", 5)
    limb(m, [(1.5, 0, 0, 0.1), (1.5, 3.5, 0, 0.08)], "bronze", 5)
    m.stands(1.9)


@thing("drip-float", "town", sits="free")
def drip_float(m, v):
    """What rides up the clock: a very small umbrella, open."""
    with m.group() as one:
        parasol(m, 0.4, 0, 0.24, ribs=6)
        m.cylinder(0.03, 0.4, 4).at(0, -0.34, 0).paint("woodPale")
    one.at(0, 0, 0.16)
    m.stands()


# --- Ways ---------------------------------------------------------------------


@thing("root-stair")
def root_stair(m, v):
    """Four steps of logs, 3 m wide, that go up 1.6 m from +z to its middle, held by two roots."""
    for i in range(4):
        z = 2.2 - i * 0.55
        m.box(2.9, 0.4 * (i + 1) - 0.04, 0.56).at(0, 0, z - 0.28).paint("leafLitterDark" if i % 2 else "leafLitter")
        with m.group() as log:
            m.cylinder(0.13, 3.0, 6).tilt(z=90).at(1.5, 0, 0).paint("steamRootTop")
        log.at(0, 0.4 * (i + 1) - 0.14, z - 0.04)
    for s in (-1, 1):
        limb(m, [(s * 1.66, 0.05, 2.6, 0.1), (s * 1.6, 0.6, 1.9, 0.17), (s * 1.62, 1.35, 0.8, 0.2), (s * 1.75, 1.75, -0.1, 0.24), (s * 1.9, 1.6, -0.9, 0.12)], "steamRoot", 6)
    m.stands(2.9, 2.2, 0, 1.1)


@thing("log-bridge", "tangle")
def log_bridge(m, v):
    """A giant that fell over the river: 12 m along x, flat on top, its roots in the air at -x."""
    side = lambda x, r, drop=0.0: [(x, -0.02 - drop, -0.95 * r), (x, -0.55, -1.25 * r), (x, -1.3, -0.9 * r), (x, -1.6, 0), (x, -1.3, 0.9 * r), (x, -0.55, 1.25 * r), (x, -0.02 - drop, 0.95 * r)]
    m.loft([side(-6.4, 1.12), side(-3, 1.02), side(1, 0.98), side(5.2, 0.92), side(6.6, 0.86)]).paint("steamRoot")
    # Where many feet have been, and moss where they have not.
    m.box(12.4, 0.05, 1.1).at(0, -0.03, 0).paint("steamRootTop")
    for x, z, w in ((-4.2, -0.8, 1.6), (-1, 0.84, 1.8), (2.4, -0.8, 2.2), (4.6, 0.78, 1.4)):
        m.box(w, 0.12, 0.34).at(x, -0.06, z).paint("ruinMoss")
    for i, a in enumerate((0.06, 0.2, 0.3, 0.44, 0.56, 0.94)):
        y, z = math.sin(a * math.tau), math.cos(a * math.tau)
        far = 1.9 + 0.5 * (i % 3)
        limb(m, [(-6.3, -0.7 + y * 0.6, z * 0.7, 0.24), (-7.1, -0.6 + y * far * 0.7, z * far * 0.75, 0.16), (-7.0 - 0.4 * (i % 2), -0.5 + y * far, z * far, 0.03)], "steamRoot" if i % 2 else "steamRootTop", 4)
    # A rope to hold on to, on the far side only, so that it hides nobody.
    for x in (-5, -1, 3, 6):
        limb(m, [(x, -0.2, -1.05, 0.06), (x, 0.95, -1.12, 0.05)], "bogWood", 4)
    for a, b in ((-5, -1), (-1, 3), (3, 6)):
        limb(m, [(a, 0.85, -1.12, 0.035), ((a + b) / 2, 0.62, -1.12, 0.035), (b, 0.85, -1.12, 0.035)], "rope", 3)
    for x, s in ((0.6, 1), (-2.6, 1), (4.2, -1)):
        frond(m, 0.25 * s, 0.9, 0.18, "steamBright", 0.2, 0.7, base=(x, -0.7, 1.0 * s), segments=3)
    m.stands(13.0, 1.7)


# --- The temple ---------------------------------------------------------------

RUST = dict(colour="rustStone", top="rustStoneTop")
DEEP = dict(colour="rustStoneDark", top="rustStone")


@thing("asking-steps", "asking")
def asking_steps(m, v):
    """
    Five broad steps, 30 m wide, each half a metre high and 1.3 m deep, from +z
    to its middle. They are a little hollow, for they were made to have water on them.
    """
    for i in range(5):
        z = 6.5 - i * 1.3
        wide = 30 - i * 1.2
        count = 5
        for k in range(count):
            w = wide / count
            block(m, w - 0.04, 0.5 * (i + 1), 1.34, -wide / 2 + w * (k + 0.5), 0, z - 0.66, **(RUST if (k + i) % 3 else DEEP), edge=0.06)
    m.stands(30, 6.5, 0, 3.25)


SIGNS = 5


@thing("asking-hall", "asking", variants=2)
def asking_hall(m, v):
    """The hall, 26 m wide and 9 m deep, and the six pillars before it, in two pieces that stand in one spot."""
    wide, deep, tall = 26.0, 9.0, 4.4
    if v == 0:
        block(m, wide, tall, deep - 1.2, 0, 0, -0.6, **DEEP)
        block(m, wide + 1.0, 0.6, deep, 0, tall, 0, **RUST)
        # A second, smaller storey, for the bowl to stand on.
        block(m, 13, 2.0, 6, 0, tall + 0.6, -1.4, **DEEP)
        block(m, 13.8, 0.4, 6.8, 0, tall + 2.6, -1.4, **RUST)
        for x, w in ((-11, 2.4), (6.2, 2.2), (11.6, 1.6)):
            moss(m, x, tall + 0.6, deep / 2 - 0.5, w, 0.9, over=0.9)
        m.stands(wide, deep - 0.4)
        return
    for i in range(SIGNS + 1):
        x = -wide / 2 + 1.0 + i * (wide - 2) / SIGNS
        block(m, 1.7, 0.5, 1.9, x, 0, deep / 2 - 0.6, **RUST)
        block(m, 1.3, tall - 1.0, 1.4, x, 0.5, deep / 2 - 0.6, **RUST)
        block(m, 1.8, 0.5, 1.9, x, tall - 0.5, deep / 2 - 0.6, **RUST)
        for k in range(2):
            m.box(0.16, 0.34, 0.05).at(x, 1.2 + k * 1.0, deep / 2 + 0.12).paint("rustStoneDark")
    m.stands()


@thing("asking-doors", "asking", variants=2, sits="free")
def asking_doors(m, v):
    """The five doors, to be put where the hall is: two leaves of stone each, and the signs over them, which glow."""
    wide, deep = 26.0, 9.0
    for i in range(SIGNS):
        x = -wide / 2 + 1.0 + (i + 0.5) * (wide - 2) / SIGNS
        if v:
            m.cylinder(0.56, 0.12, 9).tilt(x=90).at(x, 3.46, deep / 2 - 1.12).paint("rustStoneTop")
            sign(m, i, x, 3.46, deep / 2 - 0.98)
            continue
        m.box(2.4, 2.9, 0.1).at(x, 0, deep / 2 - 1.16).paint("belowRock")
        # Two leaves of stone. They were never locked: each has swung in by as much as a hand is wide.
        for s in (-1, 1):
            with m.group() as leaf:
                m.box(1.12, 2.7, 0.14).at(-s * 0.56, 0, 0).paint("rustStone")
                m.box(0.14, 0.9, 0.06).at(-s * 0.95, 1.0, 0.1).paint("rustStoneDark")
            leaf.turn(s * 9).at(x + s * 1.15, 0, deep / 2 - 1.06)
    m.stands()


def sign(m, i, x, y, z):
    """Drizzle, downpour, steam, dew, and the one nobody has read."""
    dot = lambda u, w, s=0.1: m.box(s, s * 1.3, 0.05).at(x + u, y + w, z).paint("poolMint").use("glow")
    if i == 0:
        for u, w in ((-0.24, 0.12), (0.04, 0.2), (0.24, 0.0), (-0.08, -0.1), (0.14, -0.28), (-0.28, -0.26)):
            dot(u, w)
    elif i == 1:
        for k in range(4):
            m.box(0.09, (0.4, 0.62, 0.66, 0.44)[k], 0.05).at(x - 0.27 + k * 0.18, y - 0.3, z).paint("poolMint").use("glow")
    elif i == 2:
        for k in range(3):
            for j in range(3):
                m.box(0.2, 0.07, 0.05).tilt(z=32 if j % 2 else -32).at(x - 0.2 + j * 0.2, y - 0.24 + k * 0.2, z).paint("poolMint").use("glow")
    elif i == 3:
        for k in range(6):
            a = k / 6 * math.tau
            dot(math.cos(a) * 0.3, math.sin(a) * 0.3 - 0.06, 0.12)
        dot(0, -0.08, 0.2)
    else:
        for k in range(8):
            a = k / 8 * math.tau
            m.box(0.17, 0.08, 0.05).tilt(z=math.degrees(a) + 90).at(x + math.cos(a) * 0.3, y + math.sin(a) * 0.3 - 0.03, z).paint("poolMint").use("glow")


def skin(m, rings):
    """A surface over a row of rings, open at both ends and seen from above only."""
    bm = bmesh.new()
    rows = [[bm.verts.new(to_blender(*p)) for p in ring] for ring in rings]
    for a, b in zip(rows, rows[1:]):
        for j in range(len(a)):
            k = (j + 1) % len(a)
            bm.faces.new((a[j], a[k], b[k], b[j]))
    part = m._add(bm)
    bm.normal_update()
    if sum(face.normal.z for face in bm.faces) < 0:
        bmesh.ops.reverse_faces(bm, faces=bm.faces[:])
    return part


BOWL = [(2.7, 0), (2.4, 0.5), (3.4, 1.4), (5.6, 2.3), (7.9, 3.0), (9.6, 3.7)]


@thing("asking-bowl", "asking", variants=2, sits="free")
def asking_bowl(m, v):
    """
    The roof: a flower of stone, or an umbrella blown inside out, 19 m across and
    turned up to the sky. What it catches runs out between its eight petals. In
    two pieces that stand in one spot: the bowl, and what is on it.
    """
    sides = 24

    def ring(r, y, cut=0.0):
        out = []
        for i in range(sides):
            a = (i + 0.5) / sides * math.tau
            petal = 1 - cut * (0.5 - 0.5 * math.cos(a * 8))
            out.append((r * petal * math.cos(a), y - (1 - petal) * 2.2, r * petal * math.sin(a)))
        return out

    inner = [ring(8.8, 3.7, 0.12), ring(7.2, 3.1, 0.08), ring(4.6, 2.45, 0.04)]
    if v == 0:
        outer = [ring(r, y, c) for (r, y), c in zip(BOWL, (0, 0, 0.02, 0.05, 0.08, 0.12))]
        m.loft(outer + [ring(9.3, 3.9, 0.12)] + inner).paint("rustStone")
        flat(m, [(x, z) for x, _, z in ring(6.4, 0, 0.04)], 2.9).paint("poolTurquoise")
        flat(m, [(x, z) for x, _, z in ring(4.2, 0)], 2.94).paint("poolDeep")
    else:
        # What lines it, a rib down the back of each petal, and moss on their tips.
        skin(m, [[(x * 0.99, y + 0.05, z * 0.99) for x, y, z in one] for one in inner]).paint("rustStoneTop")
        for i in range(8):
            a = i / 8
            limb(m, [(*polar(r + 0.08, a, y - 0.1), t) for (r, y), t in zip(BOWL[2:], (0.34, 0.32, 0.28, 0.2))], "rustStoneDark", 3)
            x, _, z = polar(9.1, a)
            with m.group() as tip:
                moss(m, 0, 0, 0, 1.9, 1.1, 0.22, over=0 if i % 2 else 0.8)
            tip.turn(90 - a * 360).at(x, 3.78, z)
    m.stands()


@thing("asking-spout", "asking", variants=2, sits="wall")
def asking_spout(m, v):
    """A face that has had its mouth open for nine hundred years."""
    block(m, 1.7, 1.7, 0.6, 0, 0, 0.3, **RUST)
    for s in (-1, 1):
        m.box(0.34, 0.16 if v else 0.26, 0.12).at(s * 0.4, 1.08, 0.64).paint("poolTurquoise")
        m.box(0.5, 0.12, 0.16).tilt(z=s * -14).at(s * 0.42, 1.36, 0.64).paint("rustStoneDark")
    m.box(0.7, 0.5, 0.1).at(0, 0.3, 0.62).paint("belowRock")
    m.box(0.8, 0.14, 0.5).at(0, 0.22, 0.76).paint("rustStoneTop")
    moss(m, 0.1, 1.7, 0.3, 1.5, 0.7, over=0.4)


# --- The Night Bed ------------------------------------------------------------


@thing("night-flower", "night", variants=2)
def night_flower(m, v):
    """Taller than two people. By day it is shut up tight; after dusk it opens, and is a lamp."""
    tall = 3.0
    limb(m, [(0, 0, 0, 0.16), (0.14, tall * 0.5, 0.06, 0.12), (0, tall, 0, 0.14)], "steamGreen", 6, "leaves")
    for i in range(6):
        frond(m, i / 6, 1.8, 0.34, "steamDark" if i % 2 else "glimMoss", 0.9, 0.9, start=0.12, segments=4)
    if v == 0:
        for i in range(6):
            blade(m, [polar(0.12, i / 6, tall), polar(0.42, i / 6 + 0.03, tall + 0.5), polar(0.3, i / 6 + 0.08, tall + 1.1), polar(0.03, i / 6 + 0.1, tall + 1.6)], (0.12, 0.3, 0.2, 0), "nightViolet" if i % 2 else "glimCapDark", 0.3)
    else:
        for ring, (count, out, up, colour) in enumerate(((8, 1.7, 0.2, "nightViolet"), (8, 1.25, 0.75, "nightPetal"), (6, 0.66, 1.0, "nightPetal"))):
            for i in range(count):
                a = (i + 0.5 * ring) / count
                blade(m, [polar(0.1, a, tall), polar(out * 0.6, a, tall + up), polar(out, a, tall + up * 0.55)], (0.12, 0.42 - 0.08 * ring, 0), colour, 0.25, "glow" if ring else "leaves")
        m.ball(0.3).at(0, tall + 0.5, 0).paint("sunGold").use("glow")
        m.light(0, tall + 1.0, 0)
    m.stands(0.4)


@thing("night-vine", "night", sits="ground")
def night_vine(m, v):
    """A wall of old stone with a vine on it that is all buds: nobody here has seen it flower."""
    for k in range(3):
        block(m, 6.0 - 0.5 * k, 1.05, 0.8, 0, k * 1.05, 0, colour="nightIceDark" if k % 2 else "inkIndigo", top="nightIce")
    for i in range(5):
        x = -2.5 + i * 1.25
        limb(m, [(x, 0, 0.5, 0.1), (x + 0.5, 1.1, 0.52, 0.08), (x - 0.1, 2.3, 0.5, 0.06), (x + 0.5, 3.4, 0.4, 0.02)], "steamGreen" if i % 2 else "glimMoss", 4, "leaves")
        for k in range(3):
            y = 0.7 + k * 0.9
            blade(m, [(x + 0.2, y, 0.55), (x + 0.5, y + 0.12, 0.72), (x + 0.86, y - 0.1, 0.75)], (0.04, 0.2, 0), "steamDark", 0.3)
            m.cone(0.11, 0.3, 5).at(x + 0.1, y + 0.28, 0.6).paint("nightViolet" if (i + k) % 2 else "nightPetal").use("leaves")
    m.stands(6.0, 0.9)


# --- The Dry Yard, and small things that are found ------------------------------


@thing("cracked-jar", "dry")
def cracked_jar(m, v):
    """A jar as tall as a child, split from its lip to its foot, and as dry inside as the day it was baked."""
    m.lathe([(0.3, 0), (0.62, 0.5), (0.66, 0.9), (0.36, 1.3), (0.44, 1.46), (0.36, 1.46), (0.28, 1.28)], 9).paint("kilnBrick")
    m.lathe([(0.63, 0.62), (0.68, 0.72), (0.66, 0.82)], 9).paint("dustWhite")
    for x, y, w, t in ((0.1, 0.9, 0.05, 18), (0.02, 0.52, 0.06, -20), (0.12, 0.2, 0.05, 16)):
        m.box(w, 0.5, 0.08).tilt(z=t).at(x, y, 0.58 - abs(0.75 - y) * 0.24).paint("belowRock")
    for x, z, turn in ((0.9, 0.4, 20), (1.1, -0.1, 70), (0.7, 0.75, 130)):
        m.box(0.36, 0.06, 0.26).turn(turn).at(x, 0, z).paint("kilnBrick")
    m.stands(1.2)


@thing("green-shoot", "dry")
def green_shoot(m, v):
    """Two leaves. Somebody has put a ring of pebbles round it."""
    limb(m, [(0, 0, 0, 0.05), (0.04, 0.34, 0, 0.04)], "steamLime", 4, "leaves")
    for a, colour in ((0.05, "steamLime"), (0.52, "steamBright")):
        blade(m, [polar(0.03, a, 0.34), polar(0.24, a, 0.5), polar(0.46, a, 0.42)], (0.03, 0.14, 0), colour, 0.3)
    for i in range(9):
        x, _, z = polar(0.62, i / 9)
        m.rock(0.11).at(x, 0, z).paint("dustShade" if i % 2 else "ashLight")
    m.stands()


@thing("same-frog", variants=2)
def same_frog(m, v):
    """A frog with its hands folded. It has not moved. Nobody has seen it get here, either."""
    m.ball(0.3).scale(1.15, 0.8, 1.05).at(0, 0.24, 0).paint("steamBright")
    m.ball(0.24).scale(1.2, 0.66, 0.9).at(0, 0.42, 0.16).paint("steamBright")
    m.box(0.36, 0.14, 0.06).at(0, 0.2, 0.29).paint("steamVein")
    for s in (-1, 1):
        m.ball(0.09).at(s * 0.16, 0.6, 0.18).paint("steamBright")
        m.box(0.1, 0.1 if v == 0 else 0.03, 0.05).at(s * 0.16, 0.57, 0.26).paint("eye" if v == 0 else "steamDark")
        m.box(0.24, 0.12, 0.4).turn(s * 24).at(s * 0.34, 0, 0.04).paint("steamGreen")
        m.box(0.1, 0.2, 0.1).at(s * 0.12, 0, 0.32).paint("steamGreen")
    m.box(0.28, 0.03, 0.04).at(0, 0.4, 0.36).paint("steamDark")
    m.stands(0.5)


@thing("stone-stand", "asking")
def stone_stand(m, v):
    """The builders' umbrella stand, cut from one stone, with a hole for each of six. One is empty."""
    m.lathe([(0.66, 0), (0.7, 0.2), (0.56, 0.4), (0.62, 0.9), (0.54, 0.9)], 10).paint("rustStoneTop")
    m.cylinder(0.52, 0.02, 10).at(0, 0.84, 0).paint("belowRock")
    for i in range(6):
        if i == 1:
            continue
        x, _, z = polar(0.32, i / 6)
        with m.group() as one:
            m.cone(0.13, 0.9, 6).tilt(x=180).at(0, 1.4, 0).paint("rustStone" if i % 2 else "rustStoneDark")
            m.cylinder(0.045, 0.34, 5).at(0, 1.38, 0).paint("rustStoneTop")
        one.tilt(z=-x * 24, x=z * 24).at(x, 0.12, z)
    m.stands(1.3)


@thing("hush-chair", "asking")
def hush_chair(m, v):
    """The scholar's place: a folding chair, a crate of notes under oilcloth, and a lamp."""
    m.box(0.6, 0.06, 0.5).at(0, 0.42, 0).paint("canvas")
    for s in (-1, 1):
        m.box(0.05, 0.6, 0.05).tilt(x=24).at(s * 0.28, 0, 0.1).paint("woodPale")
        m.box(0.05, 0.6, 0.05).tilt(x=-24).at(s * 0.28, 0, -0.1).paint("woodPale")
    m.box(0.7, 0.5, 0.5).at(0.9, 0, 0).paint("crate")
    m.box(0.78, 0.08, 0.58).at(0.9, 0.5, 0).paint("canvasBlue")
    for i in range(3):
        m.box(0.3, 0.05, 0.22).turn(i * 14).at(0.8, 0.58 + i * 0.05, 0).paint("paintWhite" if i != 1 else "wallYellow")
    m.lathe([(0.1, 0), (0.15, 0.1), (0.15, 0.24), (0.08, 0.34)], 6).at(1.12, 0.58, 0.1).paint("lantern").use("flame")
    m.light(1.12, 0.9, 0.1)
    m.stands(1.6, 0.7, 0.45, 0)
