"""
Inside Dullstone (task 5.73.6): one hall of violet crystal round a pool, six great
crystals that ring and pass the light on, three points that hang over the water, and
the seams that gems are chipped out of (task 5.80), here and in other caves.

The outline is in packages/content/src/insides/geode.json, and what stands where in
geode.ts beside it. The page draws the seams, the hanging points and the light itself.
"""

import math

from aquarium import decor
from inside_caves import slabs
from insides import Room, THICK
from kit import model
from townsfolk import FRONT, HEAD, arm, body, eyes, hair_cap, head_of, skull, townsperson

GROUP = "inside-geode"
#: From the darkest of a crystal's sides to the one that the light is on.
VIOLET = ("nightDeep", "glimCapDark", "clothPurple", "glimCap", "paneViolet", "coralLavender")
#: Dark, middle and light of each of the three gems.
GEMS = {
    "violet": ("glimCapDark", "nightViolet", "paneViolet"),
    "amber": ("crownGoldDark", "emberMid", "paneAmber"),
    "green": ("crevasseDeep", "copperGreen", "reedGlow"),
}


def geode(name, variants=1, sits="ground"):
    return model(name, GROUP, variants=variants, sits=sits)


def shard(m, r, high, x=0.0, z=0.0, y=0.0, lean=0.0, turn=0.0, colours=("glimCapDark", "glimCap", "coralLavender"), slot=None):
    """
    A crystal with six sides and a point: every two of them have their own colour, from
    light round to dark, which is all that makes it look like something clear.
    """
    dark, main, light = colours
    with m.group() as piece:
        shoulder = high * 0.76
        for i, tone in enumerate((light, main, dark)):
            turns = [(2 * i + k) / 6 * math.tau for k in range(3)]
            foot, top, tip = ([(0, 0)] + [(size * math.sin(a), size * math.cos(a)) for a in turns] for size in (r * 0.9, r, 0.015))
            side = m.loft([[(px, h, pz) for px, pz in ring] for h, ring in ((0, foot), (shoulder, top), (high, tip))])
            side.paint(tone)
            if slot:
                side.use(slot)
    piece.tilt(x=lean).turn(turn).at(x, y, z)
    return piece


def druse(m, long, high, edge):
    """A wall of points: dark rock behind, and crystals out of it by turns, the biggest at the foot."""
    wide = long + THICK * 0.9
    m.box(wide, high, THICK).at(0, 0, -THICK / 2).paint("nightDeep")
    count = max(3, round(long / 0.92))
    each = long / count
    for i in range(count):
        x = -long / 2 + (i + 0.5) * each
        k = (i * 5 + edge.way * 3) % 6
        tall = (0.92, 0.68, 0.84, 0.56, 0.98, 0.74)[k] * high
        proud = (0.16, 0.34, 0.1, 0.42, 0.22, 0.3)[k]
        half = each * 0.56
        front = VIOLET[2 + (k % 3)]
        # Two faces that meet in an edge, and lean back to a point.
        for side, colour in ((-1, VIOLET[1 + k % 2]), (1, front)):
            m.loft([
                [(x, 0, proud), (x + side * half, 0, 0), (x, 0, -0.1)],
                [(x, tall * 0.8, proud * 0.9), (x + side * half, tall * 0.74, 0), (x, tall * 0.8, -0.1)],
                [(x, tall, 0.02), (x + side * 0.03, tall, 0), (x, tall, -0.1)],
            ]).paint(colour)
        if k in (1, 3):
            shard(m, 0.13, 0.62, x + each * 0.3, 0.14, 0, 16, 24 * (k - 2), ("clothPurple", "paneViolet", "glimGill"))
        if k == 4:
            m.box(0.1, 0.1, 0.05).turn(0).at(x + 0.1, high * 0.5, proud + 0.02).paint("glimGill").use("glow")
    m.box(wide, 0.14, THICK + 0.1).at(0, high, -THICK / 2).paint("rockDark")


_hall = Room("geode.json", "geode", GROUP)
_hall.floor(slabs(("clothPurple", "glimCapDark", "oddDusk", "slateViolet"), 135, 0.5, 1.35), stub="glimCapDark", under="nightDeep", rim="coralLavender")
_hall.walls(druse)


@geode("geode-crystal", variants=6)
def geode_crystal(m, v):
    """One of the six that ring: a tall one with its young round its foot, and a ledge worn smooth where one taps it."""
    high = (2.5, 2.3, 3.2, 3.0, 3.9, 3.6)[v]
    r = 0.42 + high * 0.05
    m.rock(0.72, 0.16).scale(1.15, 0.4, 1.05).at(0, -0.1, 0).paint("slateViolet")
    shard(m, r, high, 0, 0, 0.05, 4 if v % 2 else -4, 20 * v, ("glimCap", "coralLavender", "glimGill"))
    for i in range(4):
        a = i / 4 * math.tau + v * 0.7
        shard(m, 0.17 + 0.03 * (i % 2), high * (0.3 + 0.08 * ((i + v) % 3)), 0.55 * math.sin(a), 0.55 * math.cos(a), 0.02, 18, math.degrees(a), ("glimCapDark", "paneViolet", "coralLavender"))
    m.stands(1.1)


@geode("geode-cluster", variants=3)
def geode_cluster(m, v):
    """Young crystals, all leaning away from each other."""
    m.rock(0.7, 0.18).scale(1.2, 0.45, 0.9).at(0, -0.1, 0).paint("oddDusk")
    count, high = ((6, 1.5), (5, 1.0), (7, 0.8))[v]
    for i in range(count):
        a = i / count * math.tau + v
        tall = high * (0.6 + 0.4 * ((i * 3 + v) % 4) / 3)
        shard(m, 0.13 + tall * 0.05, tall, 0.34 * math.sin(a), 0.3 * math.cos(a), 0.04, 24, math.degrees(a), ("glimCapDark", "glimCap", "coralLavender") if i % 2 else ("clothPurple", "paneViolet", "glimGill"))
    m.stands(1.2)


@geode("geode-flat-one")
def geode_flat_one(m, v):
    """The foot and stem of a wine glass, set upside down among real ones. It is very well polished."""
    m.rock(0.6, 0.18).scale(1.2, 0.4, 0.9).at(0, -0.08, 0).paint("oddDusk")
    shard(m, 0.17, 0.95, -0.42, -0.1, 0.02, 14, -70)
    shard(m, 0.15, 0.7, 0.4, -0.16, 0.02, 18, 80)
    m.lathe([(0.2, 0.12), (0.06, 0.2), (0.05, 0.72), (0.07, 0.78), (0.26, 0.82), (0.26, 0.86)], 9).at(0, 0, 0.12).paint("glassWhite")
    m.box(0.05, 0.4, 0.02).at(0.03, 0.26, 0.18).paint("cloudWhite")
    m.stands(1.0, 0.7)


@geode("geode-bench")
def geode_bench(m, v):
    """Where stones are cut: a wheel, a lamp, a lens on an arm, a velvet cloth with this morning's on it."""
    for x in (-0.7, 0.7):
        m.box(0.12, 0.72, 0.6).at(x, 0, 0).paint("plankDark")
    m.box(1.7, 0.1, 0.8).at(0, 0.72, 0).paint("plank")
    m.box(0.62, 0.02, 0.46).turn(8).at(-0.4, 0.82, 0.08).paint("nightDeep")
    for x, z, key in ((-0.56, 0.0, "violet"), (-0.38, 0.14, "amber"), (-0.24, 0.0, "green")):
        dark, main, light = GEMS[key]
        m.cylinder(0.07, 0.07, 6, top=0.045).at(x, 0.84, z).paint(main).use("flame")
        m.cylinder(0.04, 0.012, 6).at(x, 0.91, z).paint(light).use("flame")
    m.cylinder(0.2, 0.07, 10).tilt(x=90).at(0.36, 1.06, -0.06).paint("rockLight")
    m.box(0.08, 0.34, 0.12).at(0.36, 0.82, 0.05).paint("iron")
    m.box(0.05, 0.05, 0.3).at(0.36, 1.04, 0.0).paint("brass")
    m.box(0.05, 0.6, 0.05).at(0.74, 0.82, -0.28).paint("brass")
    m.box(0.22, 0.24, 0.22).at(0.74, 1.4, -0.28).paint("lantern").use("lamp")
    m.box(0.28, 0.05, 0.28).at(0.74, 1.64, -0.28).paint("brass")
    # A stool, and a chair cushion that has seen eleven summers too.
    m.cylinder(0.22, 0.42, 8).at(-0.2, 0, 0.86).paint("plankDark")
    m.cylinder(0.24, 0.08, 8).at(-0.2, 0.42, 0.86).paint("clothTeal")
    m.light(0.74, 1.5, -0.28)
    m.stands(1.7, 0.9)


@geode("geode-mat")
def geode_mat(m, v):
    """A door mat. It is grey, out of politeness."""
    m.box(1.5, 0.05, 0.8).paint("clothGrey")
    for x in (-0.5, 0, 0.5):
        m.box(0.2, 0.02, 0.6).at(x, 0.05, 0).paint("rock")


@geode("geode-point", variants=3, sits="free")
def geode_point(m, v):
    """A point that hangs over the pool, its tip at nought: violet, amber or green. What holds it is up in the dark."""
    colours = GEMS[("violet", "amber", "green")[v]]
    with m.group() as whole:
        shard(m, 0.34, 1.9, 0, 0, 0, 0, 15, colours, "flame")
        for i in range(3):
            a = i / 3 * math.tau + v
            shard(m, 0.15, 0.9 + 0.15 * i, 0.3 * math.sin(a), 0.3 * math.cos(a), 0, 10, math.degrees(a), colours, "flame")
        m.cylinder(0.1, 2.4, 6).at(0, -2.3, 0).paint("nightDeep")
    whole.tilt(x=180).at(0, 1.9, 0)


@model("gem-seam", "inside-gem-seams", variants=6)
def gem_seam(m, v):
    """
    A seam in a cave's wall, looking to +z: a split stone with a gem in it. 0 to 2 with
    the gem, violet, amber and green; 3 to 5 the same with only its bed left.
    """
    dark, main, light = GEMS[("violet", "amber", "green")[v % 3]]
    for x, tall, lean in ((-0.36, 1.15, 8), (0.36, 1.0, -8)):
        with m.group() as half:
            m.loft([
                [(-0.24, 0, -0.34), (0.24, 0, -0.34), (0.24, 0, 0.2), (-0.24, 0, 0.2)],
                [(-0.24, tall * 0.7, -0.34), (0.24, tall * 0.7, -0.34), (0.2, tall * 0.7, 0.14), (-0.2, tall * 0.7, 0.14)],
                [(-0.14, tall, -0.3), (0.14, tall, -0.3), (0.12, tall, 0.0), (-0.12, tall, 0.0)],
            ]).paint("rockDark" if x < 0 else "stormSlateLight")
        half.tilt(z=lean).at(x, -0.04, 0)
    m.box(0.44, 0.84, 0.16).at(0, 0.02, -0.14).paint(dark)
    for i, (x, y) in enumerate(((-0.13, 0.16), (0.12, 0.3), (-0.1, 0.62), (0.13, 0.7))):
        shard(m, 0.05, 0.16, x, -0.06, y, 70, 0, (dark, dark, main))
    if v < 3:
        shard(m, 0.15, 0.5, 0, -0.04, 0.42, 58, 0, (dark, main, light), "flame")
        shard(m, 0.09, 0.32, -0.1, -0.02, 0.3, 74, -20, (dark, main, light), "flame")
        shard(m, 0.08, 0.28, 0.12, -0.02, 0.5, 66, 24, (dark, main, light), "flame")
    m.stands(0.9, 0.5)


# --- Who is in it ----------------------------------------------------------------------


@townsperson("oriel")
def oriel(m, v):
    """Oriel Quoin: a long apron of plum leather with a stone in every loop, sleeves to the elbow, a tuning fork."""
    m.box(0.2, 0.1, 0.27).at(-0.12, 0, 0.04).paint("bootLeatherDark")
    m.box(0.2, 0.1, 0.27).at(0.12, 0, 0.04).paint("bootLeatherDark")
    m.cylinder(0.31, 0.62, 8, top=0.24).at(0, 0.06, 0).paint("clothNavy")
    body(m, "clothTeal", width=0.5, depth=0.3, belt="brass")
    m.box(0.42, 0.98, 0.05).at(0, 0.18, 0.2).paint("coatWool")
    for i, colour in enumerate(("paneViolet", "paneAmber", "reedGlow")):
        m.box(0.07, 0.09, 0.04).at(-0.13 + i * 0.13, 0.76, 0.235).paint(colour).use("flame")
    m.box(0.34, 0.08, 0.3).at(0, 1.2, 0).paint("coatWoolLight")
    arm(m, -1, "clothTeal", "skinDark", forward=16, bend=24)
    hand = arm(m, 1, "clothTeal", "skinDark", forward=34, bend=66)
    with hand:
        m.box(0.04, 0.12, 0.04).at(0, -0.36, 0.05).paint("fishSilver")
        m.box(0.14, 0.03, 0.04).at(0, -0.4, 0.05).paint("fishSilver")
        for x in (-0.06, 0.06):
            m.box(0.03, 0.24, 0.04).at(x, -0.62, 0.05).paint("fishSilver")


@head_of("oriel")
def oriel_head(m, v):
    skull(m, "skinDark")
    eyes(m)
    hair_cap(m, "hairDark", height=0.14, back=0.36)
    # Her hair is up, with a crystal through it, and a lens pushed onto her brow.
    m.ball(0.19).scale(1, 0.85, 1).at(0, HEAD - 0.02, -0.12).paint("hairDark")
    with m.group() as pin:
        m.box(0.05, 0.56, 0.05).at(0, -0.28, 0).paint("paneViolet").use("flame")
    pin.tilt(z=68).at(0, HEAD + 0.16, -0.12)
    m.box(HEAD + 0.05, 0.05, 0.47).at(0, 0.36, 0).paint("bootLeatherDark")
    m.cylinder(0.09, 0.08, 8).tilt(x=90).at(0.0, 0.42, FRONT).paint("brass")
    m.cylinder(0.06, 0.09, 8).tilt(x=90).at(0.0, 0.42, FRONT + 0.005).paint("glassWhite")
    m.box(0.16, 0.04, 0.03).at(0, 0.1, FRONT).paint("blush")


# --- What gems are made into, for an aquarium -------------------------------------------


@decor("half-a-geode")
def half_a_geode(m, v):
    """The half that one keeps. Grey outside; open to the front, and violet all the way in."""
    m.ball(0.62, 1).scale(1.1, 0.9, 0.6).at(0, 0.0, -0.12).paint("rock")
    with m.group() as face:
        m.cylinder(0.56, 0.06, 11).tilt(x=90).paint("rockLight")
        m.cylinder(0.49, 0.08, 11).tilt(x=90).paint("clothPurple")
        m.cylinder(0.3, 0.1, 8).tilt(x=90).paint("nightDeep")
    face.scale(1.1, 0.92, 1).at(0, 0.55, 0.2)
    for i in range(7):
        a = i / 7 * math.tau
        shard(m, 0.07, 0.26 + 0.06 * (i % 3), 0.42 * math.sin(a), 0.24, 0.55 + 0.36 * math.cos(a), 62, math.degrees(math.atan2(-math.sin(a), 1.4)), ("glimCapDark", "paneViolet", "glimGill"), "flame" if i % 3 == 0 else None)


@decor("gem-lantern")
def gem_lantern(m, v):
    """A lantern with panes of agate and beryl: the sand round it is amber on one side and green on the other."""
    m.lathe([(0.36, 0), (0.32, 0.1), (0.14, 0.16)], 8).paint("bellBronzeDark")
    m.box(0.12, 0.5, 0.12).at(0, 0.12, 0).paint("brass")
    m.lathe([(0.3, 0.6), (0.36, 0.66), (0.3, 0.7)], 6).paint("brass")
    for i in range(6):
        a = (i + 0.5) / 6 * math.tau
        key = "amber" if i % 2 else "green"
        with m.group() as pane:
            m.box(0.27, 0.5, 0.04).paint(GEMS[key][2]).use("flame")
            m.box(0.12, 0.2, 0.05).at(0, 0.14, 0).paint(GEMS[key][1]).use("flame")
        pane.turn(math.degrees(a)).at(0.27 * math.sin(a), 0.7, 0.27 * math.cos(a))
        b = i / 6 * math.tau
        m.box(0.05, 0.54, 0.05).at(0.31 * math.sin(b), 0.68, 0.31 * math.cos(b)).paint("brass")
    m.lathe([(0.36, 1.2), (0.36, 1.26), (0.12, 1.44), (0.05, 1.5)], 6).paint("bellBronze")
    m.lathe([(0.08, 1.5), (0.1, 1.56), (0.04, 1.62)], 6).paint("brass")


@decor("crystal-choir")
def crystal_choir(m, v):
    """Seven crystals by height, on one step. If all is quiet, one can hear what they are about to sing."""
    m.box(1.9, 0.14, 0.7).paint("oddDusk")
    m.box(1.7, 0.1, 0.54).at(0, 0.14, 0).paint("slateViolet")
    for i, high in enumerate((0.7, 0.95, 1.25, 1.6, 1.3, 1.0, 0.75)):
        colours = (GEMS["violet"], GEMS["amber"], GEMS["green"])[i % 3]
        shard(m, 0.12 + high * 0.02, high, -0.75 + i * 0.25, (0.08, -0.08)[i % 2], 0.22, 0, 12 * i, colours, "flame")
