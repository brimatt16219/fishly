"""
What stands on the Stormcrown Isles (task 5.22): the points of the crown, a town
held down by chains, bridges that hang, the bell, glass that lightning made, and
one bench. The ground is in `place_storm.py`.
"""

import math

from kit import model

GROUP = "stormcrown"


def thing(name, variants=1, sits="ground"):
    return model(name, GROUP, variants, sits=sits)


def chain(m, a, b, colour="iron", every=0.36, thick=0.1, sag=0.0):
    """Links from one point to another, each turned against the last."""
    long = math.dist(a, b)
    count = max(2, round(long / every))
    face = math.degrees(math.atan2(b[0] - a[0], b[2] - a[2]))
    slope = math.degrees(math.atan2(b[1] - a[1], math.hypot(b[0] - a[0], b[2] - a[2])))
    for i in range(count):
        t = (i + 0.5) / count
        x, y, z = (a[k] + (b[k] - a[k]) * t for k in range(3))
        wide = thick * (1.9 if i % 2 else 0.9)
        m.box(wide, thick * (0.9 if i % 2 else 1.9), long / count * 1.05).tilt(x=-slope).turn(face).at(x, y - sag * 4 * t * (1 - t), z).paint(colour)


# --- The crown ----------------------------------------------------------------


@thing("crown-point", 3, sits="water")
def crown_point(m, v):
    """
    One of the eleven points, bent outwards, which is towards +z: whole, a shorter
    one, and one that has broken off. Gold above, and copper gone green at the foot.
    """
    tall = (20, 16, 9)[v]
    sides = 6
    lean = (5.0, 4.0, 1.2)[v]
    rings = []
    shares = (0, 0.12, 0.3, 0.5, 0.7, 0.86, 1)
    girths = (3.0, 2.65, 2.2, 1.8, 1.3, 0.8, 0.05) if v < 2 else (3.0, 2.8, 2.55, 2.35, 2.15, 2.0, 1.8)
    at = lambda t: lean * t * t
    for t, girth in zip(shares, girths):
        ring = []
        for i in range(sides):
            a = (i + 0.5) / sides * math.tau
            jag = m.between(-0.9, 0.7) if v == 2 and t == 1 else 0
            ring.append((girth * math.cos(a), t * tall + jag, at(t) + girth * 0.62 * math.sin(a)))
        rings.append(ring)
    colours = ("copperGreen", "crownGoldDark", "crownGold", "crownGold", "crownGoldLight", "crownGoldPale")
    # It goes on down under the sea.
    m.loft([[(x, -1, z) for x, _, z in rings[0]], rings[0]]).paint("copperGreen")
    for i, (low, high) in enumerate(zip(rings, rings[1:])):
        m.loft([low, high]).paint(colours[i])
    # A band round it with beads, and a stone set in its front.
    t = 0.24
    m.lathe([(2.6, 0), (2.75, 0.34), (2.5, 0.68)], sides).scale(1, 1, 0.64).turn(30).at(0, t * tall, at(t)).paint("crownGoldLight")
    if v != 2:
        m.ball(0.9, 1).scale(1, 1.3, 0.5).at(0, tall * 0.44, at(0.44) + 1.22).paint("lampSky" if v else "stormGem")
    else:
        m.lathe([(0.7, 0), (0.85, 0.2), (0.6, 0.3)], 8).tilt(x=84).at(0, tall * 0.5, at(0.5) + 1.4).paint("wetCopper")
    # Weed and white water round its foot.
    for i in range(6):
        a = i / 6 * math.tau
        m.box(1.5, 0.16, 0.5).turn(-math.degrees(a) + 90).at(3.3 * math.cos(a), 0.52, 2.2 * math.sin(a)).paint(("stormFoam", "stormMoss")[i % 2])
    m.stands(5.2, 3.8)


# --- The town -----------------------------------------------------------------


@thing("storm-house", 3)
def storm_house(m, v):
    """Low and broad, with a roof of slates, a yellow window, and two chains over it into the ground."""
    wide, deep, tall = ((5.2, 3.8, 2.0), (4.4, 3.8, 2.3), (6.0, 3.6, 1.9))[v]
    m.box(wide, tall, deep).at(0, 0, 0).paint("stormSlateLight")
    m.box(wide + 0.3, 0.4, deep + 0.3).at(0, 0, 0).paint("stormSlateDark")
    # The roof, in rows of slates.
    rise = 1.35
    half = deep / 2 + 0.45
    rows = 3
    for side in (-1, 1):
        for i in range(rows):
            t0, t1 = i / rows, (i + 1) / rows
            z = side * half * (1 - (t0 + t1) / 2)
            y = tall + rise * (t0 + t1) / 2
            m.box(wide + 0.7, 0.16, half / rows * 1.34).tilt(x=side * math.degrees(math.atan2(rise, half))).at(0, y - 0.08, z).paint(("stormSlateDark", "stormSlateDeep")[i % 2])
    m.box(wide + 0.8, 0.2, 0.34).at(0, tall + rise - 0.06, 0).paint("wetCopper")
    for s in (-1, 1):
        m.prism(deep, rise - 0.1, 0.12).turn(90).at(s * (wide / 2 - 0.05), tall, 0).paint("wetCopperDark")
    # A round-topped door with a step and an iron ring, and windows no wind gets into.
    door = (-1.2, 1.1, 0.2)[v]
    front = deep / 2
    m.box(1.0, 1.6, 0.14).at(door, 0.2, front + 0.02).paint("wetCopper")
    m.box(0.74, 1.4, 0.14).at(door, 0.24, front + 0.07).paint("door")
    m.box(1.3, 0.22, 0.6).at(door, 0, front + 0.3).paint("stormSlateTop")
    m.box(0.12, 0.12, 0.1).at(door + 0.22, 0.9, front + 0.14).paint("lampYellow")
    for x in ([door + 1.8], [door - 1.7], [door - 1.9, door + 1.9])[v]:
        m.box(0.96, 0.9, 0.12).at(x, 0.76, front + 0.02).paint("wetCopperDark")
        m.box(0.7, 0.64, 0.12).at(x, 0.89, front + 0.06).paint("lampYellow").use("window")
        m.box(0.08, 0.64, 0.14).at(x, 0.89, front + 0.07).paint("wetCopperDark")
        m.light(x, 1.2, front + 0.9)
    # The chains, and the stones they are let into.
    for x in (-wide / 2 + 0.6, wide / 2 - 0.6):
        for side in (-1, 1):
            foot = (x, 0.2, side * (half + 0.75))
            eave = (x, tall + 0.14, side * half)
            ridge = (x, tall + rise + 0.12, 0)
            chain(m, foot, eave, every=0.85, thick=0.09)
            chain(m, eave, ridge, every=0.95, thick=0.09)
            m.box(0.42, 0.24, 0.42).at(foot[0], 0, foot[2]).paint("iron")
    if v == 1:
        m.box(0.6, 1.0, 0.6).at(-1.3, tall + 0.7, -0.5).paint("stormSlate")
        m.cylinder(0.2, 0.3, 6).at(-1.3, tall + 1.7, -0.5).paint("wetCopperDark")
    m.stands(wide + 0.2, deep + 0.3)


@thing("storm-lamp")
def storm_lamp(m, v):
    """The one hard yellow: a lamp in a cage on an iron post, with a hook on it to hold on to."""
    m.cylinder(0.3, 0.2, 6).paint("stormSlateDark")
    m.cylinder(0.09, 2.5, 6).at(0, 0.15, 0).paint("iron")
    m.box(0.62, 0.1, 0.1).at(0.24, 1.2, 0).paint("wetCopper")
    m.box(0.1, 0.24, 0.1).at(0.52, 1.02, 0).paint("wetCopper")
    m.cylinder(0.3, 0.1, 6).at(0, 2.6, 0).paint("iron")
    m.lathe([(0.2, 0), (0.27, 0.22), (0.2, 0.46)], 6).at(0, 2.7, 0).paint("lampYellow").use("flame")
    for i in range(3):
        a = i / 3 * math.tau
        m.box(0.05, 0.5, 0.05).at(0.28 * math.cos(a), 2.68, 0.28 * math.sin(a)).paint("iron")
    m.cone(0.4, 0.3, 6).at(0, 3.16, 0).paint("wetCopper")
    m.light(0, 2.95, 0)
    m.stands(0.5)


@thing("storm-hook", 2)
def storm_hook(m, v):
    """A post to hold on to, with a hook on each side: what people go along the street by."""
    m.box(0.5, 0.18, 0.5).paint("stormSlateDark")
    m.box(0.18, 2.4, 0.18).at(0, 0.1, 0).paint("wetCopperDark")
    m.box(0.3, 0.12, 0.3).at(0, 2.46, 0).paint("crownGold")
    for s in (-1, 1):
        for y in (1.0, 1.9) if v == 0 else (1.5,):
            m.box(0.34, 0.09, 0.1).at(s * 0.22, y, 0).paint("iron")
            m.box(0.09, 0.22, 0.1).at(s * 0.36, y, 0).paint("iron")
    if v == 1:
        # Somebody's hat has caught on it.
        m.cylinder(0.32, 0.05, 8).tilt(z=24).at(0.44, 1.72, 0).paint("parasolDark")
        m.cylinder(0.18, 0.2, 8).tilt(z=24).at(0.42, 1.76, 0).paint("clothMustard")
    m.stands(0.4)


@thing("storm-shrine")
def storm_shrine(m, v):
    """A candle under a glass as tall as a person. It has never gone out."""
    m.lathe([(1.3, 0), (1.3, 0.22), (1.05, 0.24), (1.05, 0.46), (0.8, 0.48)], 8).paint("stormSlateLight")
    m.cylinder(0.86, 0.3, 8).at(0, 0.44, 0).paint("wetCopper")
    m.lathe([(0.2, 0), (0.22, 0.4), (0.16, 0.95)], 7).at(0, 0.74, 0).paint("paintWhite")
    m.lathe([(0.05, 0), (0.17, 0.16), (0.12, 0.34), (0.0, 0.6)], 6).at(0, 1.7, 0).paint("lampYellow").use("flame")
    # Four ribs and a cap stand for the glass, so that there is nothing to see through.
    for i in range(4):
        a = (i + 0.5) / 4 * math.tau
        x, z = math.cos(a), math.sin(a)
        m.box(0.1, 1.9, 0.1).at(0.66 * x, 0.72, 0.66 * z).paint("lampSky")
        m.box(0.09, 0.6, 0.09).tilt(x=-z * 42, z=x * 42).at(0.62 * x, 2.56, 0.62 * z).paint("lampSky")
    m.lathe([(0.24, 0), (0.34, 0.12), (0.12, 0.3), (0.14, 0.46), (0, 0.6)], 7).at(0, 2.86, 0).paint("crownGoldLight")
    # What people have left at its foot: shells, and one glove.
    for i, colour in enumerate(("paintWhite", "wallPink", "clothMustard", "lampSky")):
        a = i * 1.35 + 0.5
        m.box(0.2, 0.12, 0.16).turn(i * 40).at(0.95 * math.cos(a), 0.46, 0.95 * math.sin(a)).paint(colour)
    m.light(0, 2.0, 0.5)
    m.stands(2.3)


@thing("wave-bell")
def wave_bell(m, v):
    """The bell of the seventh wave between two bent posts of the crown's own gold, with a rope that is wet."""
    for s in (-1, 1):
        m.box(0.7, 0.4, 0.9).at(s * 1.25, 0, 0).paint("stormSlateDark")
        for i in range(4):
            m.box(0.32 - i * 0.03, 0.86, 0.34 - i * 0.03).tilt(z=s * (6 + i * 8)).at(s * (1.28 - 0.05 * i * i), 0.36 + i * 0.78, 0).paint(("crownGoldDark", "crownGold")[i % 2])
    m.box(2.5, 0.28, 0.36).at(0, 3.36, 0).paint("wetCopper")
    m.lathe([(0.86, 0), (0.76, 0.12), (0.54, 0.6), (0.42, 1.04), (0.2, 1.26)], 10).at(0, 2.06, 0).paint("crownGoldLight")
    m.cylinder(0.88, 0.12, 10).at(0, 2.02, 0).paint("crownGoldDark")
    m.ball(0.17, 1).at(0, 1.94, 0).paint("iron")
    m.box(0.07, 1.1, 0.07).at(0, 0.84, 0.02).paint("rope")
    m.box(0.15, 0.24, 0.15).at(0, 0.7, 0.02).paint("canvasRed")
    # Seven notches on the beam, the last one gilded.
    for i in range(7):
        m.box(0.12, 0.2, 0.06).at(-0.9 + i * 0.3, 3.4, 0.2).paint("lampYellow" if i == 6 else "stormSlateLight")
    m.stands(3.0, 0.8)


@thing("alaric-rack")
def fork_rack(m, v):
    """Alaric's rack: three rods held by their ends, all of them a little singed."""
    m.box(2.2, 0.3, 0.8).paint("stormSlateDark")
    for s in (-1, 1):
        m.box(0.16, 1.9, 0.16).at(s * 0.95, 0.2, -0.2).paint("wetCopperDark")
    m.box(2.2, 0.12, 0.2).at(0, 1.5, -0.2).paint("wetCopper")
    m.box(2.2, 0.12, 0.2).at(0, 0.6, -0.2).paint("wetCopper")
    for i, (colour, tip) in enumerate((("woodPale", "hairDark"), ("clothTeal", "hairDark"), ("plankDark", "sunGold"))):
        m.box(0.09, 2.5, 0.09).tilt(x=-5).at(-0.6 + i * 0.6, 0.26, 0).paint(colour)
        m.box(0.13, 0.3, 0.13).tilt(x=-5).at(-0.6 + i * 0.6, 2.66, -0.22).paint(tip)
    # The board on which he keeps count: eleven strokes.
    m.box(0.9, 0.5, 0.06).at(0, 0.86, -0.06).paint("post")
    for i in range(11):
        m.box(0.035, 0.24, 0.03).at(-0.36 + i * 0.072, 0.98, -0.02).paint("paintWhite")
    m.stands(2.2, 0.9)


# --- Bridges and decks --------------------------------------------------------


@thing("storm-bridge", 2, sits="free")
def storm_bridge(m, v):
    """Four metres of hanging bridge along z, its planks at 0, with a chain on each side."""
    count = 7
    for i in range(count):
        z = -2 + (i + 0.5) * 4 / count
        m.box(2.5 + m.between(-0.12, 0.12), 0.14, 4 / count * 0.86).turn(m.between(-2, 2)).at(0, -0.14, z).paint(("stormPlank", "stormPlankDark", "stormPlank", "stormPlankPale")[(i + v) % 4])
    for s in (-1, 1):
        m.box(0.12, 0.14, 4).at(s * 1.02, -0.28, 0).paint("iron")
        m.box(0.14, 1.15, 0.14).at(s * 1.28, -0.24, -1.94).paint("wetCopperDark")
        m.box(0.2, 0.14, 0.2).at(s * 1.28, 0.88, -1.94).paint("crownGold")
        chain(m, (s * 1.28, 0.86, -1.94), (s * 1.28, 0.86, 2.06), every=0.36, sag=0.24)
    m.stands(2.6, 4)


@thing("market-deck", 3, sits="free")
def market_deck(m, v):
    """One of the three decks of the Hanging Market, slung from chains, with a rail to fish over and a frill of net."""
    wide = (20, 16.65, 16.65)[v]
    deep = (24, 20, 24)[v]
    boards = 18
    for i in range(boards):
        z = -deep / 2 + (i + 0.5) * deep / boards
        m.box(wide, 0.2, deep / boards * 0.93).at(0, -0.2, z).paint(("stormPlank", "stormPlankDark", "stormPlank", "stormPlankPale")[(i * 3 + v) % 4])
    for s in (-1, 1):
        m.box(0.4, 0.5, deep).at(s * wide * 0.32, -0.7, 0).paint("post")
        m.box(wide, 0.44, 0.3).at(0, -0.6, s * (deep / 2 - 0.1)).paint("wetCopperDark")
    # A rail along both long sides, with gaps where the ways come in.
    gate = (0, None, None)[v]
    for s in (-1, 1):
        z = s * (deep / 2 - 0.12)
        count = round(wide / 2.4)
        for i in range(count + 1):
            x = -wide / 2 + 0.1 + i * (wide - 0.2) / count
            if s > 0 and gate is not None and abs(x - gate) < 1.4:
                continue
            m.box(0.14, 1.0, 0.14).at(x, 0, z).paint("wetCopperDark")
        for x0, x1 in ([(-wide / 2, wide / 2)] if s < 0 or gate is None else [(-wide / 2, gate - 1.6), (gate + 1.6, wide / 2)]):
            m.box(x1 - x0, 0.1, 0.16).at((x0 + x1) / 2, 0.92, z).paint("crownGoldDark")
            m.box(x1 - x0, 0.07, 0.07).at((x0 + x1) / 2, 0.46, z).paint("rope")
    # The great chains up to the points on either side: they end in the air, where nobody looks.
    for x, z in ((-wide / 2 + 0.4, -deep / 2 + 0.4), (wide / 2 - 0.4, -deep / 2 + 0.4)):
        m.box(0.36, 3.4, 0.36).at(x, 0, z).paint("wetCopper")
        m.box(0.5, 0.24, 0.5).at(x, 3.4, z).paint("crownGold")
    m.stands(wide, deep)


# --- The Terraces -------------------------------------------------------------


@thing("storm-slab", 3)
def storm_slab(m, v):
    """Slate that has been picked up by a wave and put down again, leaning on what was there."""
    for i in range((3, 2, 4)[v]):
        m.box(1.7 - i * 0.24, 0.16, 1.0 - i * 0.1).tilt(x=m.between(8, 22), z=m.between(-10, 10)).turn(m.between(-24, 24)).at(m.between(-0.2, 0.2), 0.14 + i * 0.2, i * 0.16 - 0.2).paint(("stormSlateLight", "stormSlateTop", "stormSlateDark")[i % 3])
    m.box(0.5, 0.1, 0.36).at(0.7, 0, 0.5).paint("stormMoss")
    m.stands(1.6, 1.1)


@thing("storm-shell")
def storm_shell(m, v):
    """A shell as large as a chair, that came with a seventh and has not been called for."""
    for i in range(6):
        a = i * 0.95
        r = 0.62 - i * 0.085
        m.ball(r, 1).at(math.cos(a) * (0.62 - i * 0.05), i * 0.1, math.sin(a) * (0.5 - i * 0.04)).paint(("wallPink", "canvas", "coralPink")[i % 3])
    m.stands(1.5)


# --- The Kiln Isle ------------------------------------------------------------


@thing("storm-tree", 3)
def glass_tree(m, v):
    """Where lightning went down, and came up again: a trunk that forks as it does, clear as bottle glass. One great, two small."""
    tall = (5.6, 3.2, 1.7)[v]
    girth = (0.42, 0.28, 0.17)[v]

    def limb(start, angle, lean, long, thick, depth):
        x, y, z = start
        steps = 2
        for i in range(steps):
            sway = lean + m.between(-16, 16)
            a = math.radians(angle + m.between(-26, 26))
            dy = long / steps * math.cos(math.radians(sway))
            out = long / steps * math.sin(math.radians(sway))
            nx, ny, nz = x + out * math.cos(a), y + dy, z + out * math.sin(a)
            r0, r1 = thick * (1 - 0.28 * i), thick * (1 - 0.28 * (i + 1))
            square = lambda px, py, pz, r: [(px - r, py, pz - r), (px + r, py, pz - r), (px + r, py, pz + r), (px - r, py, pz + r)]
            m.loft([square(x, y, z, r0), square(nx, ny, nz, r1)]).paint(("glassDeep", "glassGreen", "glassPale", "glassWhite")[min(3, depth + i)])
            x, y, z = nx, ny, nz
        if depth >= (2 if v == 0 else 1):
            m.ball(thick * 0.9, 1).at(x, y, z).paint("glassWhite").use("glow")
            return
        for k in range(2 if depth or v else 3):
            limb((x, y, z), angle + 130 * k + m.between(-30, 30), lean + 30, long * 0.66, thick * 0.6, depth + 1)

    limb((0, 0, 0), m.between(0, 360), 4, tall * 0.46, girth, 0)
    for i in range(5):
        a = i / 5 * math.tau
        m.box(girth * 0.9, 0.16, girth * 2.2).turn(-math.degrees(a)).at(math.sin(a) * girth * 1.4, 0, math.cos(a) * girth * 1.4).paint("glassDeep")
    m.stands(girth * 2.6)


@thing("clog-kiln")
def glass_kiln(m, v):
    """Orla's kiln: a beehive of black brick with a mouth of light, and clogs drying on its back."""
    m.lathe([(1.35, 0), (1.42, 0.5), (1.2, 1.2), (0.7, 1.75), (0.34, 1.95)], 10).paint("blackSandLight")
    m.cylinder(1.5, 0.24, 10).paint("stormSlateDark")
    m.cylinder(0.36, 0.7, 8).at(0, 1.85, 0).paint("wetCopperDark")
    m.box(0.96, 0.86, 0.4).at(0, 0.24, 1.2).paint("stormSlateLight")
    m.box(0.62, 0.56, 0.42).at(0, 0.34, 1.24).paint("emberGold").use("flame")
    m.box(1.3, 0.14, 0.7).at(0, 0.18, 1.6).paint("stormSlateTop")
    for s in (-1, 1):
        m.box(0.2, 0.14, 0.42).at(s * 0.2 + 0.9, 1.3, 0.5).paint("glassPale")
    m.light(0, 0.9, 1.9)
    m.stands(2.8)


@thing("glass-counter")
def glass_counter(m, v):
    """A board on two barrels with what she has blown: clogs, bottles, and something that was going to be a swan."""
    m.box(2.4, 0.12, 0.9).at(0, 0.78, 0).paint("stormPlankPale")
    for s in (-1, 1):
        m.lathe([(0.32, 0), (0.4, 0.38), (0.32, 0.78)], 7).at(s * 0.8, 0, 0).paint("barrel")
    for s in (-1, 1):
        m.box(0.2, 0.16, 0.46).at(-0.8 + s * 0.15, 0.9, 0.1).paint("glassGreen")
        m.box(0.18, 0.08, 0.16).at(-0.8 + s * 0.15, 1.06, -0.04).paint("glassPale")
    m.lathe([(0.2, 0), (0.24, 0.16), (0.08, 0.3)], 7).at(0.75, 0.9, 0).paint("glassPale")
    m.box(0.07, 0.4, 0.07).tilt(x=-20).at(0.75, 1.1, 0.12).paint("glassWhite")
    m.stands(2.4, 1.0)


@thing("hot-splinter")
def hot_splinter(m, v):
    """New glass, still glowing, a hand long."""
    m.loft([[(-0.16, 0, -0.1), (0.16, 0, -0.1), (0.1, 0, 0.14), (-0.1, 0, 0.14)], [(0.1, 0.72, 0.05)] * 4]).paint("emberGold").use("flame")
    m.loft([[(0.12, 0, -0.06), (0.32, 0, -0.04), (0.26, 0, 0.12), (0.12, 0, 0.12)], [(0.42, 0.42, 0.1)] * 4]).paint("glassWhite").use("glow")
    m.box(0.8, 0.05, 0.6).paint("glassDeep")


# --- The Market, and the Eye --------------------------------------------------


@thing("mouse-crown")
def mouse_crown(m, v):
    """A crown for a mouse, on a cushion, under a ticket. Its points are bent outwards."""
    m.box(0.7, 0.62, 0.7).paint("crateDark")
    m.box(0.56, 0.14, 0.56).at(0, 0.62, 0).paint("inkIndigo")
    m.lathe([(0.17, 0), (0.18, 0.07)], 8).at(0, 0.76, 0).paint("crownGold")
    for i in range(6):
        a = i / 6 * math.tau
        m.box(0.06, 0.15, 0.05).tilt(x=math.sin(a) * 24, z=-math.cos(a) * 24).at(0.18 * math.cos(a), 0.82, 0.18 * math.sin(a)).paint("crownGoldLight")
    m.box(0.2, 0.14, 0.03).at(0.2, 0.5, 0.37).paint("paintWhite")
    m.stands(0.7)


@thing("eye-bench")
def eye_bench(m, v):
    """A bench for two, facing the water: the half at -x worn pale and hollow, the other as new as the day it was made."""
    for s in (-1, 0, 1):
        for z in (-0.3, 0.3):
            m.box(0.16, 0.5, 0.16).at(s * 1.05, 0, z).paint("post")
    for i in range(3):
        z = -0.28 + i * 0.28
        m.box(1.12, 0.1, 0.24).at(-0.58, 0.42 - (0.05 if i == 1 else 0), z).paint("woodPale")
        m.box(1.12, 0.12, 0.24).at(0.58, 0.44, z).paint("plank")
    for y in (0.72, 0.98):
        m.box(1.12, 0.18, 0.08).tilt(x=-8).at(-0.58, y, -0.42).paint("woodPale")
        m.box(1.12, 0.18, 0.08).tilt(x=-8).at(0.58, y, -0.42).paint("plank")
    for s in (-1, 0, 1):
        m.box(0.12, 0.76, 0.12).tilt(x=-8).at(s * 1.05, 0.44, -0.46).paint("post")
    m.stands(2.4, 1.0)


@thing("eye-cup", sits="joint")
def eye_cup(m, v):
    """One of two cups, still warm."""
    m.lathe([(0.1, 0), (0.15, 0.08), (0.15, 0.2)], 7).paint("paintWhite")
    m.cylinder(0.12, 0.02, 7).at(0, 0.19, 0).paint("bootLeather")
    m.box(0.09, 0.1, 0.05).at(0.18, 0.06, 0).paint("canvasBlue")


@thing("storm-cabbage")
def storm_cabbage(m, v):
    """A cabbage. The only one for a day's sail, and it knows."""
    m.ball(0.28, 1).at(0, 0.24, 0).paint("steamLime")
    for i in range(6):
        a = i / 6 * math.tau
        m.box(0.34, 0.07, 0.36).tilt(x=-math.sin(a) * 38, z=math.cos(a) * 38).at(0.3 * math.cos(a), 0.12, 0.3 * math.sin(a)).paint(("grassDark", "bluffGrass")[i % 2])
