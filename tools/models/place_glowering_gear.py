"""
What Glowering gives (task 5.143): its four rods and what they do in the water, two things for the head and
one for the back, the crystal that somebody has grown for themselves in three shapes, and two more pieces for
a house that wants less daylight.
"""

import math

from character import back, hat, straps
from furniture import dyed, piece
from glow_kit import FAMILIES, Faces, cap, crystal, dice, tuft
from rod_moments import moment
from rods import TIP, around, bent, crescent, grip, length, plate, reel, ring_on, rod, shaft, star, stick
from wear_more import tint, trim


def along(faces, points, thick, family, seed=0, sides=5):
    """A crystal on a rod: from one (x, y, z) to another."""
    a, b = points
    way = tuple(q - p for p, q in zip(a, b))
    crystal(faces, a, way, math.sqrt(sum(c * c for c in way)), thick, family, seed, sides)


@rod("not-that-way-rod", 2)
def not_that_way(m, v):
    """
    A small portcullis hung under a shaft of slate: four bars of teal crystal in a frame of copper, with teeth,
    a wheel and a rope to let it down by. The second is the same just after: the frame is empty.
    """
    shaft(m, 0.056, 0.026, ["glRockLight", "glRock", "glRockLight"])
    glow = Faces()
    top, low, z0, z1 = -0.05, -0.36, 0.9, 1.5
    m.box(0.07, 0.07, z1 - z0 + 0.12).at(0, top - 0.03, (z0 + z1) / 2).paint("wetCopper")
    for z in (z0, z1):
        m.box(0.08, top - low + 0.02, 0.07).at(0, low, z).paint("wetCopper")
        m.ball(0.05).at(0, low - 0.07, z).paint("wetCopperDark")
        stick(m, (z, 0.02), (z + (0.09 if z == z0 else -0.09), -0.06), "iron", 0.025)
    m.box(0.06, 0.05, z1 - z0).at(0, low, (z0 + z1) / 2).paint("wetCopperDark")
    for i in range(4):
        z = z0 + 0.12 + i * 0.12
        if v == 0:
            along(glow, ((0, top - 0.04, z), (0, low - 0.12, z)), 0.036, "teal", i)
        else:
            m.box(0.03, 0.05, 0.03).at(0, top - 0.08, z).paint("iron")
    if v == 0:
        for y in (-0.16, -0.26):
            m.box(0.05, 0.035, z1 - z0).at(0, y, (z0 + z1) / 2).paint("iron")
    # The wheel that lets it down, and its rope along the shaft.
    m.cylinder(0.11, 0.05, 9).tilt(z=90).at(0.1, 0.06, 0.62).paint("glSleeper")
    for i in range(4):
        m.box(0.03, 0.26, 0.035).tilt(x=i * 45).at(0.115, 0.06, 0.62).paint("wetCopper")
    stick(m, (0.66, 0.15), (z0, 0.05), "rope", 0.014, 0.014, 3, 0.07, 0.0)
    crystal(glow, (0, 0.0, TIP - 0.12), (0, 0.4, 1), 0.125, 0.04, "teal", 7, 5)
    glow.put(m, "flame")
    grip(m, "glSleeper", 0.064)
    for z in (-0.2, 0.08):
        ring_on(m, z, "wetCopper", 0.07, 0.04)
    reel(m, "iron", "glowTeal", 0.105, 0.26, -0.15)


@rod("on-second-thoughts-rod")
def second_thoughts(m, v):
    """A shaft that sets off one way, thinks better of it and goes the other; a signpost with two arms that disagree, and the lever of some points for a handle."""
    path = [(0.12, 0), (0.42, 0.02), (0.68, 0.17), (0.92, 0.24), (1.14, 0.13), (1.36, -0.1), (1.6, -0.12), (TIP - 0.011, 0)]
    bent(m, path, ["glSleeper", "plankDark"], 0.06, 0.03, 6)
    glow = Faces()
    # The way it did not go: a stump at every corner, lit where it was cut.
    for (z, y), (dz, dy) in (((0.92, 0.24), (0.2, 0.12)), ((1.36, -0.1), (0.18, -0.13))):
        stick(m, (z, y), (z + dz, y + dy), "glSleeper", 0.04, 0.032, 5)
        along(glow, ((0, y + dy * 0.9, z + dz * 0.9), (0, y + dy * 1.7, z + dz * 1.7)), 0.04, "amber", 2)
    stick(m, (0.62, 0.12), (0.62, 0.4), "wetCopper", 0.025, 0.02, 5)
    for y, way, colour in ((0.35, 1, "glowAmber"), (0.23, -1, "glowRose")):
        z = 0.62
        plate(m, [(z - way * 0.06, y + 0.05), (z + way * 0.24, y + 0.05), (z + way * 0.33, y), (z + way * 0.24, y - 0.05), (z - way * 0.06, y - 0.05)], colour, 0.035)
    crystal(glow, (0, 0.38, 0.62), (0, 1, 0), 0.11, 0.04, "amber", 5, 5)
    glow.put(m, "flame")
    grip(m, "bootLeather", 0.062)
    # The lever of the points: a loop of iron at the butt.
    bent(m, [(-0.28, 0.0), (-0.38, 0.06), (-0.46, -0.02), (-0.4, -0.12), (-0.28, -0.05)], "iron", 0.028, 0.028, 5)
    ring_on(m, 0.1, "wetCopper", 0.075, 0.05)
    reel(m, "wetCopperDark", "glowAmber", 0.11, 0.28, -0.15)


@rod("for-better-or-worse-rod")
def better_or_worse(m, v):
    """Two crystals that grew round each other, one violet and one green, all the way to the tip, held together by a collar of clear stone; a star hangs on one side and a thorn on the other."""
    glow = Faces()
    n = 15
    for s, family in ((0, "violet"), (math.pi, "dawn")):
        spot = lambda k: (math.cos(k / n * 9.5 + s) * (0.062 - 0.034 * k / n), math.sin(k / n * 9.5 + s) * (0.062 - 0.034 * k / n), 0.12 + (TIP - 0.12) * k / n)
        for k in range(n):
            a, b = spot(k), spot(k + 1)
            r0, r1 = 0.046 - 0.024 * k / n, 0.046 - 0.024 * (k + 1) / n
            for q in range(5):
                t0, t1 = q / 5 * math.tau, (q + 1) / 5 * math.tau
                p = lambda c, r, t: (c[0] + r * math.cos(t), c[1] + r * math.sin(t), c[2])
                look = (math.cos((t0 + t1) / 2), math.sin((t0 + t1) / 2), 0)
                shade = 2 if look[1] > 0.5 else 1 if look[1] > -0.4 else 0
                glow.add(FAMILIES[family][shade], [p(a, r0, t0), p(a, r0, t1), p(b, r1, t1), p(b, r1, t0)], look)
    for i in range(5):
        a = i / 5 * math.tau
        crystal(glow, (0.1 * math.cos(a), 0.1 * math.sin(a), 0.98), (math.cos(a), math.sin(a), 0.5), 0.17, 0.035, ("violet", "dawn")[i % 2], i, 5)
    glow.put(m, "flame")
    for z, r, w in ((0.9, 0.125, 0.09), (0.99, 0.1, 0.05)):
        ring_on(m, z, "glPathPale", r, w, 9)
    # A good one and a bad one, on threads.
    stick(m, (1.3, -0.03), (1.3, -0.2), "crownGold", 0.01, 0.01, 3)
    for part in [star(m, 1.3, -0.3, 5, 0.12, 0.055, "glowDawnPale", 0.05)]:
        part.use("glow")
    stick(m, (1.56, -0.03), (1.56, -0.14), "iron", 0.01, 0.01, 3)
    for part in crescent(m, 1.56, -0.24, 0.11, "glowMagenta", 0.05, 0.5, 120, 6, 200):
        part.use("glow")
    grip(m, "glSlate", 0.064)
    for z, colour in ((-0.18, "glowViolet"), (0.02, "glowDawn")):
        ring_on(m, z, colour, 0.072, 0.035)
    reel(m, "glSlateLight", "glPathPale", 0.105, 0.26, -0.16)


@rod("up-all-night-rod")
def up_all_night(m, v):
    """
    The northern lights on a rod: a shaft as dark as the hour before morning with stars in it, and under it a
    curtain of light in folds, green at its hem and violet where it goes out, as long as an arm. It ends in the
    smallest piece of the Pilot Light.
    """
    shaft(m, 0.058, 0.026, ["glDeep", "glDeepLight", "glDeep"])
    glow = Faces()
    n, z0, z1 = 15, 0.5, 1.74
    fold = lambda i: 0.055 * math.sin(i * 1.25)
    # It hangs under the first half of the shaft and stands on the second, as a curtain does that turns over in the wind.
    drop = lambda i: 0.42 * math.cos(math.pi * i / n) + 0.05 * math.sin(i * 2.3)
    bands = ((0, 0.2, ("violet", 0)), (0.2, 0.45, ("violet", 1)), (0.45, 0.7, ("ice", 1)), (0.7, 0.9, ("dawn", 1)), (0.9, 1.0, ("dawn", 2)))
    for i in range(n):
        for t0, t1, (family, k) in bands:
            p = lambda e, t: (fold(e) * (0.4 + t), -drop(e) * t, z0 + (z1 - z0) * e / n)
            colour = FAMILIES[family][max(0, k - (1 if i % 3 == 1 and k else 0))]
            for s in (-1, 1):
                glow.add(colour, [p(i, t0), p(i + 1, t0), p(i + 1, t1), p(i, t1)], (s, 0, 0))
    for i in range(9):
        a, z = i * 2.4, 0.2 + i * 0.17
        r = 0.058 - 0.032 * i / 9
        crystal(glow, (math.cos(a) * r * 0.8, abs(math.sin(a)) * r * 0.8, z), (math.cos(a), abs(math.sin(a)), 0.2), 0.06, 0.018, "ice", i, 4)
    # Its tip: one clear point with five small ones round it.
    crystal(glow, (0, 0, TIP - 0.2), (0, 0.1, 1), 0.2, 0.05, "ice", 3, 6)
    for i in range(5):
        a = i / 5 * math.tau
        crystal(glow, (0.03 * math.cos(a), 0.03 * math.sin(a), TIP - 0.24), (math.cos(a) * 0.7, math.sin(a) * 0.7, 1), 0.14, 0.03, ("violet", "dawn")[i % 2], i, 5)
    glow.put(m, "flame")
    for part in crescent(m, 0.36, 0.14, 0.13, "crownGoldLight", 0.05, 0.42, 120, 8, 20):
        part.use("glow")
    grip(m, "glDeepDark", 0.066)
    for z in (-0.24, -0.08, 0.1):
        ring_on(m, z, "crownGoldLight", 0.074, 0.025, 8)
    reel(m, "glDeepLight", "glowDawnPale", 0.12, 0.28, -0.17)


# --- What the rods do in the water ----------------------------------------------------------------------


@moment("bars", 2)
def bars(m, v):
    """A portcullis on the water, 1.6 m wide and flat towards +z: up out of the way, or down with its teeth under water."""
    y = 0.75 if v == 0 else -0.35
    for s in (-1, 1):
        m.box(0.16, 1.9, 0.16).at(s * 0.86, -0.3, 0).paint("wetCopper")
        m.cone(0.14, 0.22, 5).at(s * 0.86, 1.6, 0).paint("wetCopperDark")
    m.box(1.9, 0.16, 0.18).at(0, 1.42, 0).paint("wetCopper")
    glow = Faces()
    for i in range(5):
        crystal(glow, (-0.64 + i * 0.32, y + 1.1, 0), (0, -1, 0), 1.35, 0.09, "teal", i, 5, 0.18)
    glow.put(m, "flame")
    for k in (0.3, 0.75):
        m.box(1.56, 0.09, 0.1).at(0, y + k, 0).paint("iron")


@moment("spell", 2)
def spell(m, v):
    """A spell afloat, 1.1 m wide and flat towards +z: a good one is a round flower with a clear middle, a cursed one a crooked star of thorns with a hole in it."""
    glow = Faces()
    if v == 0:
        n = 6
        for i in range(n):
            a = i / n * math.tau + math.pi / 6
            petal = [(math.cos(a + d) * r, math.sin(a + d) * r) for d, r in ((-0.36, 0.2), (-0.42, 0.46), (0, 0.6), (0.42, 0.46), (0.36, 0.2))]
            m.loft([[(x, y, z) for x, y in petal] for z in (-0.05, 0.05)]).paint(("glowDawn", "glowDawnPale")[i % 2]).use("glow")
        m.cylinder(0.2, 0.16, 10).tilt(x=90).at(0, 0, -0.08).paint("sparkWhite").use("glow")
    else:
        corners = []
        for i in range(14):
            r = (0.66, 0.24)[i % 2] * (1 + 0.24 * (dice(i, 5) - 0.5))
            a = i / 14 * math.tau + (0.16 if i % 2 == 0 else 0)
            corners.append((math.cos(a) * r, math.sin(a) * r))
        for i in range(14):
            (ax, ay), (bx, by) = corners[i], corners[(i + 1) % 14]
            ring = lambda x, y: (x * 0.13 / math.hypot(x, y), y * 0.13 / math.hypot(x, y))
            m.loft([[(ax, ay, z), (bx, by, z), (*ring(bx, by), z), (*ring(ax, ay), z)] for z in (-0.05, 0.05)]).paint(("glowMagenta", "glowMagentaDeep")[i % 2]).use("glow")


@moment("aurora", 3)
def aurora(m, v):
    """A stretch of northern lights, 3 m wide and 3.4 m high, its hem at the origin and flat towards +z: green, blue or violet at the hem."""
    glow = Faces()
    low, high = (("dawn", "ice"), ("teal", "violet"), ("violet", "magenta"))[v]
    n = 12
    fold = lambda i, t: 0.22 * math.sin(i * 1.1 + v * 2) * (0.5 + t)
    hem = lambda i: 0.22 * math.sin(i * 0.9 + v)
    tall = lambda i: 2.2 + 1.2 * dice(i, v, 5) * math.sin(math.pi * (i + 0.5) / (n + 1)) ** 0.5
    for i in range(n):
        for t0, t1, colour in ((0, 0.08, FAMILIES[low][2]), (0.08, 0.34, FAMILIES[low][1]), (0.34, 0.6, FAMILIES[low][0]), (0.6, 0.82, FAMILIES[high][0])):
            if t1 > 0.8 and i % 3 == v:
                continue
            p = lambda e, t: (-1.5 + 3 * e / n, hem(e) + tall(e) * t, fold(e, t))
            for s in (-1, 1):
                glow.add(colour, [p(i, t0), p(i + 1, t0), p(i + 1, t1), p(i, t1)], (0, 0, s))
    glow.put(m, "flame")


# --- To wear ---------------------------------------------------------------------------------------------


@hat("dampcap")
def damp_cap(m, v):
    """A cap from the Damp Parlour, which is a cap in both ways: broad, spotted, with light in its gills."""
    tint(m.lathe([(0.52, 0.36), (0.56, 0.4), (0.5, 0.54), (0.32, 0.7), (0, 0.76)], 12), "glowCoralDeep")
    m.lathe([(0.5, 0.36), (0.28, 0.42)], 12).paint("glowAmberPale").use("glow")
    for i in range(12):
        a = i / 12 * math.tau
        m.box(0.02, 0.03, 0.2).turn(math.degrees(a)).at(0.4 * math.sin(a), 0.34, 0.4 * math.cos(a)).paint("glowAmber").use("glow")
    for i, (a, y, r) in enumerate(((0.4, 0.55, 0.46), (1.5, 0.63, 0.35), (2.5, 0.53, 0.47), (3.6, 0.62, 0.36), (4.7, 0.54, 0.46), (5.5, 0.66, 0.3), (0, 0.735, 0.03))):
        trim(m.lathe([(0.075, 0), (0.05, 0.03), (0, 0.035)], 7).at(r * math.sin(a), y, r * math.cos(a)), "glowAmberPale").use("glow")
    m.lathe([(0.3, 0.3), (0.31, 0.42)], 10).paint("glPathPale")


@hat("rockcrown")
def rock_crown(m, v):
    """A crown that nobody made: crystals that grew in a ring, tallest over the brow, as if they had known."""
    trim(m.lathe([(0.31, 0.36), (0.34, 0.38), (0.34, 0.44), (0.3, 0.46)], 12).at(0, 0, -0.02), "wetCopper")
    glow, own = Faces(), Faces()
    for i in range(13):
        a = i / 13 * math.tau
        front = (1 + math.cos(a)) / 2
        crystal(own if i % 2 == 0 else glow, (0.32 * math.sin(a), 0.42, 0.32 * math.cos(a) - 0.02), (0.3 * math.sin(a), 1, 0.3 * math.cos(a)), 0.17 + 0.3 * front * (0.8 + 0.4 * dice(i, 3)), 0.052, "violet" if i % 2 == 0 else "ice", i, 5)
    own.put(m, "tint")
    glow.put(m, "flame")


@back("littledark")
def little_dark(m, v):
    """The dark that nobody had seen, which has come along: a round soft shape on somebody's shoulders with two pale eyes, and two short arms round their neck."""
    for x, y, z, r in ((0, 0.08, -0.34, 0.3), (0, 0.36, -0.28, 0.24), (-0.2, 0.0, -0.32, 0.16), (0.2, 0.0, -0.32, 0.16), (0, -0.2, -0.32, 0.2)):
        m.ball(r).at(x, y - r, z).paint("glVoid" if r > 0.17 else "glDeepDark")
    for s in (-1, 1):
        m.cone(0.08, 0.17, 5).tilt(z=s * -22).at(s * 0.13, 0.32, -0.28).paint("glDeepDark")
        m.ball(0.048).at(s * 0.09, 0.19, -0.1).paint("sparkWhite").use("glow")
        m.ball(0.048).at(s * 0.09, 0.1, -0.56).paint("glDeepLight")
        m.cylinder(0.05, 0.34, 6).tilt(x=74).at(s * 0.2, 0.1, -0.24).paint("glDeepDark")
        m.ball(0.065).at(s * 0.2, 0.13, 0.1).paint("glVoid")
    # It comes apart a little at its edges.
    for i in range(9):
        a = i / 9 * math.tau
        m.cone(0.045, 0.16 + 0.1 * dice(i, 2), 4).tilt(x=180).at(0.25 * math.sin(a), -0.3, -0.33 + 0.16 * math.cos(a)).paint("glDeepDark")
    for i in range(5):
        m.box(0.03, 0.03, 0.03).at((dice(i, 3) - 0.5) * 0.6, 0.45 + 0.1 * dice(i, 4), -0.35 + (dice(i, 5) - 0.5) * 0.3).paint("glDeepLight")


# --- For the house ----------------------------------------------------------------------------------------


def grown(m, spikes):
    """A crystal in the colour of its owner, with the light on its pale sides, on a foot of slate."""
    faces = Faces()
    for i, (at, way, long, thick) in enumerate(spikes):
        crystal(faces, at, way, long, thick, "ice", i * 3 + 2, 6)
    own, light = Faces(), Faces()
    for colour, tris in faces.all.items():
        (light if colour == "glowIcePale" else own).all[colour] = tris
    own.put(m, "tint")
    light.put(m, "flame")


@piece("own-crystal-spire")
def own_spire(m, v):
    """One tall one, and the small ones that look up to it."""
    m.lathe([(0.29, 0), (0.27, 0.12), (0.16, 0.18), (0, 0.18)], 9).paint("glRockLight")
    grown(m, [((0, 0.1, 0), (0.04, 1, 0.03), 1.5, 0.15), *[((0.13 * math.sin(a), 0.1, 0.13 * math.cos(a)), (0.35 * math.sin(a), 1, 0.35 * math.cos(a)), 0.4 + 0.25 * dice(k, 4), 0.07) for k, a in enumerate((0.4, 1.8, 3.1, 4.4, 5.5))]])
    m.light(0, 1.0, 0)


@piece("own-crystal-twins")
def own_twins(m, v):
    """Two that lean apart from one root, and never went their own way after all."""
    m.lathe([(0.34, 0), (0.31, 0.12), (0.2, 0.18), (0, 0.18)], 9).scale(1, 1, 0.85).paint("glRockLight")
    grown(m, [((-0.06, 0.1, 0), (-0.17, 1, 0.03), 1.3, 0.13), ((0.07, 0.1, 0), (0.2, 1, -0.04), 1.12, 0.14), ((0, 0.1, 0.12), (0, 1, 0.3), 0.5, 0.08), ((-0.14, 0.1, 0.09), (-0.4, 1, 0.2), 0.36, 0.06), ((0.15, 0.1, -0.08), (0.42, 1, -0.2), 0.42, 0.06), ((0, 0.1, -0.13), (0, 1, -0.35), 0.4, 0.07)])
    m.light(0, 0.9, 0)


@piece("own-crystal-bloom")
def own_bloom(m, v):
    """One that has opened like a flower: every side of it a different length, all from one middle."""
    m.lathe([(0.36, 0), (0.33, 0.12), (0.2, 0.2), (0, 0.2)], 9).paint("glRockLight")
    spikes = [((0, 0.12, 0), (0, 1, 0), 1.0, 0.12)]
    for ring, (count, lean, long, thick) in enumerate(((6, 0.5, 0.86, 0.1), (8, 0.62, 0.56, 0.075))):
        for k in range(count):
            a = (k + ring * 0.5) / count * math.tau
            up = 1 - 0.45 * ring
            spikes.append(((0.05 * math.sin(a), 0.14, 0.05 * math.cos(a)), (lean * math.sin(a), up, lean * math.cos(a)), min(long * (0.8 + 0.4 * dice(k, ring)), 0.86), thick))
    # Nothing of it reaches out of its square.
    spikes = [(at, way, long if math.hypot(way[0], way[2]) / math.sqrt(sum(c * c for c in way)) * long < 0.36 else 0.36 / (math.hypot(way[0], way[2]) / math.sqrt(sum(c * c for c in way))), thick) for at, way, long, thick in spikes]
    grown(m, spikes)
    m.light(0, 0.8, 0)


@piece("damp-seat")
def damp_seat(m, v):
    """A seat from the Damp Parlour: a mushroom with a cushion's manners. It gives a little, and then it holds."""
    m.lathe([(0.17, 0), (0.12, 0.16), (0.15, 0.4)], 9).paint("glPathPale")
    m.lathe([(0.33, 0.36), (0.15, 0.38)], 11).paint("glowAmberPale").use("glow")
    dyed(m.lathe([(0.33, 0.36), (0.35, 0.42), (0.28, 0.54), (0, 0.58)], 11), "glowCoralDeep")
    for a, r in ((0.5, 0.24), (2.2, 0.2), (3.7, 0.25), (5.2, 0.19)):
        m.lathe([(0.05, 0), (0, 0.03)], 7).at(r * math.sin(a), 0.535, r * math.cos(a)).paint("glowAmberPale").use("glow")


@piece("moss-lamp")
def moss_lamp(m, v):
    """Not a lamp: a tall glass with moss in it, a small stone, and threads that hang from the lid and shine."""
    dyed(m.lathe([(0.24, 0), (0.24, 0.08), (0.2, 0.12)], 10), "wetCopper")
    m.lathe([(0.2, 0.12), (0.17, 0.22), (0, 0.26)], 9).paint("glTurfDark")
    glow = Faces()
    for i in range(6):
        a = i * 2.4
        tuft(glow, 0.1 * math.sin(a), 0.2, 0.1 * math.cos(a), 0.13, ("lime", "teal")[i % 2], i, 5)
    for i in range(6):
        a = i / 6 * math.tau
        crystal(glow, (0.11 * math.sin(a), 1.02, 0.11 * math.cos(a)), (0, -1, 0), 0.24 + 0.22 * dice(i, 3), 0.024, ("ice", "teal")[i % 2], i, 4)
    glow.put(m, "flame")
    for i in range(4):
        a = (i + 0.5) / 4 * math.tau
        m.box(0.035, 0.94, 0.035).at(0.19 * math.sin(a), 0.1, 0.19 * math.cos(a)).paint("wetCopperDark")
    dyed(m.lathe([(0.23, 1.02), (0.24, 1.07), (0.08, 1.18), (0, 1.18)], 10), "wetCopper")
    m.light(0, 0.7, 0)


_ = (around, cap, length)
