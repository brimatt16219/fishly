"""
What lies inside the giant of Emberjaw (task 5.9), his chest apart: his left
ear, a pink whorl round the sea that ran into it when he lay down; the smallest
forge there is, which is the hammer, the anvil and the stirrup behind the drum;
the room behind his eyelid with what stands in each of his four dreams; and the
Night Exchange, behind the very small door. Outlines are in
packages/content/src/insides/emberInsides.json, and what stands where in
emberInsides.ts and dreams.ts beside it.
"""

import math

from emberjaw import GROUP as ISLAND
from insides import Room, THICK, boards, model, plain, tiles
from kit import grow

GROUP = "inside-ember"
FILE = "emberInsides.json"


def here(name, variants=1, sits="ground"):
    return model(name, GROUP, variants=variants, sits=sits)


def blobs(colours, count=46, low=0.5, high=1.5, lift=0.03):
    """A floor of soft patches, each a little over the next, as skin or cloud."""

    def lay(m, room, outline, y, free):
        m.land(grow(outline, -0.02), y - 0.01, y - 0.09).paint(colours[0]) if not room.pools else None
        xs, zs = [x for x, _ in outline], [z for _, z in outline]
        from insides import within
        done = tries = 0
        while done < count and tries < count * 40:
            tries += 1
            x, z = m.between(min(xs), max(xs)), m.between(min(zs), max(zs))
            r = m.between(low, high)
            ring = [(x + r * math.cos(i / 9 * math.tau), z + r * 0.8 * math.sin(i / 9 * math.tau)) for i in range(9)]
            ring = m.uneven(ring, 9, r * 0.12)
            if not all(within(outline, px, pz) and free(px, pz) for px, pz in ring):
                continue
            m.land(ring, y + lift * (0.3 + (done % 9) * 0.32), y - 0.06, 0.06).paint(colours[done % len(colours)])
            done += 1

    return lay


# --- His ear ------------------------------------------------------------------------------

ear = Room(FILE, "his-ear", GROUP)
ear.floor(blobs(("wallPink", "blossom", "wallPink", "skinLight"), 60, 0.5, 1.3), stub="wallPink", under="wallPink", rim="blossomLight")


def folds(m, long, high, edge):
    """A wall of ear: it leans out in three soft ridges, one over the next."""
    wide = long + THICK * 0.9
    m.box(wide, high, THICK).at(0, 0, -THICK / 2).paint("wallPink")
    for y, tall, out, colour in ((0.0, 0.7, 0.34, "blossom"), (1.5, 0.55, 0.26, "skinLight"), (3.0, 0.6, 0.3, "blossom")):
        m.loft([[(x, y, 0.0), (x, y + tall * 0.2, out), (x, y + tall * 0.75, out * 0.9), (x, y + tall, 0.0)] for x in (-long / 2 - 0.06, long / 2 + 0.06)]).paint(colour)
    m.box(wide, 0.2, THICK + 0.3).at(0, high, -THICK / 2).paint("blossomLight")


ear.walls(folds)


@here("ember-mat")
def ember_mat(m, v):
    """A mat of red felt before a door in the near wall, and what light comes in under it."""
    m.box(1.7, 0.02, 0.5).at(0, 0, 0.42).paint("emberWhite")
    m.box(1.4, 0.05, 0.75).paint("canvasRed")
    m.box(1.1, 0.055, 0.45).paint("clothMustard")


@here("whorl-steps")
def whorl_steps(m, v):
    """Up onto the whorl, towards -z: four soft steps, a rope to hold."""
    for i in range(4):
        m.box(1.7, 0.3 * (4 - i), 0.42).bevel(0.05).at(0, 0, 0.2 + i * 0.4).paint("blossom" if i % 2 else "skinLight")


@here("whisper-horn")
def whisper_horn(m, v):
    """A ship's hailing horn on a stand, its small end towards whoever has something to say."""
    for i in range(3):
        a = i / 3 * math.tau
        m.cylinder(0.05, 1.05, 5).tilt(x=14 * math.sin(a), z=-14 * math.cos(a)).at(0.26 * math.cos(a), 0, 0.26 * math.sin(a)).paint("trunk")
    with m.group() as horn:
        m.lathe([(0.08, 0), (0.1, 0.3), (0.16, 0.75), (0.3, 1.15), (0.5, 1.4), (0.52, 1.46), (0.4, 1.4)], 10).paint("brass")
        m.lathe([(0.13, -0.05), (0.1, 0.06)], 8).paint("sunGold")
        m.lathe([(0.175, 0.74), (0.18, 0.82)], 9).paint("sunGold")
    horn.tilt(x=-72).at(0, 1.15, 0.62)


@here("ear-ridge", 2)
def ear_ridge(m, v):
    """A fold that stands up from the floor, bent like the rest of him."""
    count = 7
    rings = []
    for i in range(count):
        t = i / (count - 1)
        a = (t - 0.5) * (1.5 if v else 1.9)
        r = 2.2
        x, z = r * math.sin(a), r - r * math.cos(a)
        tall = 0.35 + 0.75 * math.sin(t * math.pi)
        rings.append([(x - 0.3 * math.cos(a), 0, z - 0.3 * math.sin(a)), (x - 0.2 * math.cos(a), tall, z - 0.2 * math.sin(a)),
                      (x + 0.16 * math.cos(a), tall * 0.95, z + 0.16 * math.sin(a)), (x + 0.3 * math.cos(a), 0, z + 0.3 * math.sin(a))])
    m.loft(rings).paint("blossom")


@here("wax-heap")
def wax_heap(m, v):
    """What there is in an ear, in a tidy heap with a spade in it and a price on it."""
    for x, z, r in ((0, 0, 0.8), (0.6, 0.3, 0.5), (-0.5, 0.35, 0.55), (0.1, -0.4, 0.6)):
        m.ball(r).scale(1, 0.62, 1).at(x, -0.12, z).paint("sunGold" if r > 0.55 else "coralYellow")
    m.cylinder(0.04, 1.1, 5).tilt(z=16).at(0.3, 0.45, 0).paint("woodPale")
    m.box(0.3, 0.05, 0.05).at(0.0, 1.5, 0).paint("woodPale")
    m.box(0.62, 0.4, 0.05).turn(-14).at(-0.6, 0.5, 0.7).paint("ivoryLight")
    m.box(0.06, 0.6, 0.05).at(-0.6, 0, 0.67).paint("trunk")
    for i in range(3):
        m.box(0.36 - i * 0.08, 0.04, 0.02).turn(-14).at(-0.6, 0.56 + i * 0.1, 0.73).paint("eye")


@here("fork-rack")
def fork_rack(m, v):
    """Winifred's tuning forks, by size, for asking an ear how it is."""
    m.box(1.9, 0.12, 0.5).at(0, 0.7, 0).paint("trunk")
    for x in (-0.85, 0.85):
        m.box(0.14, 0.7, 0.44).at(x, 0, 0).paint("trunk")
    for i in range(6):
        x, s = -0.74 + i * 0.3, 0.6 + i * 0.12
        m.box(0.05, 0.22 * s, 0.05).at(x, 0.82, 0).paint("iron")
        for side in (-0.05, 0.05):
            m.box(0.035, 0.42 * s, 0.05).at(x + side * s, 0.82 + 0.22 * s, 0).paint("brass" if i % 2 else "fishSilver")
        m.box(0.12 * s, 0.04, 0.05).at(x, 0.82 + 0.2 * s, 0).paint("brass" if i % 2 else "fishSilver")


@here("ear-drum", sits="wall")
def ear_drum(m, v):
    """The drum: a pale round skin as tall as a barn door, tight, with light behind it."""
    m.cylinder(1.5, 0.16, 18).tilt(x=90).at(0, 1.52, -0.04).paint("coralDark")
    m.cylinder(1.34, 0.12, 18).tilt(x=90).at(0, 1.42, 0.05).paint("skinLight").use("flame")
    m.cylinder(0.72, 0.06, 14).tilt(x=90).at(0.1, 1.5, 0.14).paint("blossomLight").use("flame")
    m.box(0.12, 1.0, 0.05).tilt(z=-28).at(-0.1, 1.5, 0.19).paint("ivoryLight")


# --- The smallest forge ----------------------------------------------------------------------

forge = Room(FILE, "small-forge", GROUP)
forge.floor(blobs(("finViolet", "coralDark", "clothPurple", "coralDark"), 34, 0.5, 1.2), stub="clothPurple", under="coralDark")


def plush(m, long, high, edge):
    wide = long + THICK * 0.9
    m.box(wide, high, THICK).at(0, 0, -THICK / 2).paint("coralDark")
    count = max(1, round(long / 1.2))
    for i in range(count):
        x = -long / 2 + (i + 0.5) * long / count
        m.loft([[(x - long / count / 2 + 0.04, y, 0), (x, y, out), (x + long / count / 2 - 0.04, y, 0)] for y, out in ((0, 0.1), (high * 0.4, 0.3), (high - 0.3, 0.12))]).paint("clothPurple" if i % 2 else "finViolet")
    m.box(wide, 0.14, THICK + 0.14).at(0, high, -THICK / 2).paint("coralLavender")


forge.walls(plush)


@here("bone-hammer")
def bone_hammer(m, v):
    """The hammer: a knob of a head on a long neck, leaning as if it had only just stopped."""
    with m.group() as bone:
        m.lathe([(0.18, 0), (0.15, 0.6), (0.2, 1.3), (0.42, 1.6), (0.5, 1.95), (0.36, 2.3), (0.0, 2.42)], 9).paint("ivoryLight")
        m.lathe([(0.2, 1.28), (0.24, 1.34)], 9).paint("ivoryDark")
        m.cylinder(0.12, 0.9, 6, top=0.05).tilt(z=62).at(0.1, 1.1, 0).paint("ivory")
    bone.tilt(z=-16)
    m.ball(0.3).scale(1.3, 0.4, 1).at(0, 0, 0).paint("ivoryDark")


@here("bone-anvil")
def bone_anvil(m, v):
    """The anvil: broad above, with two roots, and a place on top worn bright."""
    m.loft([[(-0.8, 1.0, -0.42), (0.6, 1.1, -0.42), (0.6, 1.1, 0.42), (-0.8, 1.0, 0.42)],
            [(-0.95, 1.4, -0.5), (0.85, 1.5, -0.5), (0.85, 1.5, 0.5), (-0.95, 1.4, 0.5)]]).paint("ivoryLight")
    for x, lean, tall in ((-0.45, 12, 1.1), (0.4, -18, 1.15)):
        m.lathe([(0.13, 0), (0.2, tall * 0.5), (0.34, tall)], 7).tilt(z=lean).at(x, 0, 0).paint("ivory")
    m.box(0.8, 0.04, 0.56).tilt(z=3).at(-0.05, 1.46, 0).paint("sparkWhite")


@here("bone-stirrup")
def bone_stirrup(m, v):
    """The stirrup: an arch on a flat foot. One could put a boot in it."""
    m.lathe([(0.7, 0), (0.72, 0.1), (0.66, 0.16)], 12).scale(1, 1, 0.5).paint("ivory")
    points = [(-0.55, 0.12), (-0.58, 0.6), (-0.4, 1.1), (0, 1.42), (0.4, 1.1), (0.58, 0.6), (0.55, 0.12)]
    rings = [[(x - 0.1, y, -0.12), (x + 0.1, y, -0.12), (x + 0.1, y, 0.12), (x - 0.1, y, 0.12)] for x, y in points]
    for a, b in zip(rings, rings[1:]):
        m.loft([a, b]).paint("ivoryLight")
    m.ball(0.2).at(0, 1.36, 0).paint("ivoryLight")


@here("bone-hum")
def bone_hum(m, v):
    """What a bone does that has been tapped: rings of light round its foot, for good."""
    for r, colour in ((1.02, "sunGold"), (1.24, "coralLavender")):
        for i in range(16):
            if i % 4 == 3:
                continue
            a0, a1 = i / 16 * math.tau, (i + 0.8) / 16 * math.tau
            m.land([(k * math.cos(a), k * math.sin(a)) for k, a in ((r, a0), (r + 0.07, a0), (r + 0.07, a1), (r, a1))], 0.05, 0.0).paint(colour).use("flame")


# --- Behind his eyelid ---------------------------------------------------------------------------

dream = Room(FILE, "his-dream", GROUP)


@model("inside-his-dream", GROUP, sits="water")
def dream_shell(m, v):
    """A raft of cloud on nothing at all, thick and pale, with a hole in it for the water."""
    from insides import slab
    outline = dream.shell
    hole = dream.pools["dream"][1]
    slab(m, grow(outline, 0.1), 0.98, 0.5, [hole]).paint("cloudShade")
    count = len(outline)
    # Billows round the rim, large and small.
    for i in range(count):
        (ax, az), (bx, bz) = outline[i], outline[(i + 1) % count]
        long = math.hypot(bx - ax, bz - az)
        for k in range(max(1, int(long / 1.25))):
            t = (k + 0.5) / max(1, int(long / 1.25))
            r = 0.62 + 0.32 * ((i * 3 + k * 5) % 4) / 3
            x, z = ax + (bx - ax) * t, az + (bz - az) * t
            m.ball(r).scale(1.2, 0.86, 1.1).at(x, 0.82 - r * 1.15, z).paint(("cloudBlue", "cloudWhite", "cloudShade")[(i + k) % 3])
            m.ball(r * 0.7).at(x * 0.95, 0.1 - r * 0.9, z * 0.95).paint("cloudShade")
    blobs(("cloudBlue", "cloudWhite", "cloudBlue"), 54, 0.6, 1.4)(m, dream, outline, 1.0, lambda x, z: not dream.covered(x, z))
    wide = grow(hole, 0.36)
    for i in range(len(hole)):
        j = (i + 1) % len(hole)
        m.loft([[(hole[k][0], 0.2, hole[k][1]), (hole[k][0], 1.05, hole[k][1]), (wide[k][0], 1.05, wide[k][1]), (wide[k][0], 0.2, wide[k][1])] for k in (i, j)]).paint("cloudWhite")


@here("dream-way")
def dream_way(m, v):
    """The way back: a slit of day between two rows of lashes, standing by itself."""
    m.loft([[(1.1 * math.cos(a), 1.3 + 0.62 * math.sin(a) * (1 if 0 < a < math.pi else 0.7), z) for a in [i / 12 * math.tau for i in range(12)]] for z in (-0.06, 0.06)]).paint("skinTan")
    m.loft([[(0.9 * math.cos(a), 1.3 + 0.4 * math.sin(a) * (1 if 0 < a < math.pi else 0.7), z) for a in [i / 12 * math.tau for i in range(12)]] for z in (-0.1, 0.1)]).paint("sparkWhite").use("flame")
    for i in range(7):
        t = i / 6 * 2 - 1
        m.cone(0.05, 0.5, 5).tilt(z=-t * 40).at(t * 0.85, 1.72 - 0.28 * t * t, 0).paint("eye")
        m.cone(0.045, 0.36, 5).tilt(z=180 - -t * 30).at(t * 0.8, 0.98 + 0.16 * t * t, 0).paint("eye")
    m.box(0.3, 0.9, 0.3).at(0, 0, 0).paint("cloudWhite")


# The sea, knitted.


def stitches(m, x, y, z, wide, rows, colour, turn=0):
    with m.group() as patch:
        for j in range(rows):
            for i in range(int(wide / 0.3)):
                for side in (-1, 1):
                    m.box(0.12, 0.24, 0.06).tilt(z=side * 28).at(-wide / 2 + 0.15 + i * 0.3 + side * 0.05, j * 0.2, 0).paint(colour)
    patch.at(x, y, z).turn(turn)


@here("knit-wave", 2)
def knit_wave(m, v):
    """A wave of blue wool, rolled over at the top, with a hem of white."""
    long = (3.4, 2.4)[v]
    profile = [(-0.6, 0), (-0.45, 0.8), (-0.1, 1.35), (0.4, 1.5), (0.75, 1.25), (0.7, 0.95), (0.4, 1.05), (0.25, 0.8), (0.4, 0)]
    m.loft([[(x, y, z) for z, y in profile] for x in (-long / 2, long / 2)]).paint("canvasBlue" if v == 0 else "paintBlue")
    m.box(long + 0.1, 0.18, 0.2).at(0, 0.86, 0.72).paint("ivoryLight")
    count = int(long / 0.34)
    for i in range(count):
        x = -long / 2 + (i + 0.5) * long / count
        for j in range(3):
            for side in (-1, 1):
                m.box(0.09, 0.2, 0.05).tilt(z=side * 30, x=-12).at(x + side * 0.05, 0.12 + j * 0.22, 0.39 - j * 0.04).paint("serpentSheen" if v == 0 else "canvasBlue")


@here("wool-ball")
def wool_ball(m, v):
    m.ball(0.8, 2).paint("canvasRed")
    for turn, tilt in ((0, 20), (60, -30), (120, 50)):
        m.lathe([(0.8, -0.05), (0.86, 0), (0.8, 0.05)], 14).tilt(x=tilt, z=tilt * 0.6).turn(turn).at(0, 0.8, 0).paint("coralRed")
    for i in range(6):
        m.box(0.5, 0.07, 0.07).turn(20 * math.sin(i)).at(0.9 + i * 0.42, 0, 0.3 * math.sin(i * 1.3)).paint("coralRed")


@here("great-needles")
def great_needles(m, v):
    """Two needles as long as masts, crossed, with the first row still on them."""
    for side in (-1, 1):
        with m.group() as needle:
            m.cylinder(0.08, 3.2, 7, top=0.06).paint("woodPale")
            m.ball(0.2).at(0, 3.1, 0).paint("coralRed" if side < 0 else "sunGold")
        needle.tilt(z=side * 26).at(-side * 0.5, 0, side * 0.08)
    for i in range(7):
        m.lathe([(0.12, 0), (0.17, 0.1), (0.12, 0.2)], 7).tilt(z=26).at(0.3 - i * 0.1 + 0.2, 0.4 + i * 0.2, 0).paint("canvasBlue")
    m.box(1.1, 0.7, 0.16).at(0, 0, 0.1).paint("canvasBlue")


@here("great-button")
def great_button(m, v):
    m.cylinder(0.95, 0.24, 14).paint("ivoryLight")
    m.lathe([(0.95, 0.18), (0.98, 0.3), (0.74, 0.3), (0.7, 0.24)], 14).paint("paintWhite")
    for x in (-0.22, 0.22):
        for z in (-0.22, 0.22):
            m.cylinder(0.11, 0.02, 7).at(x, 0.24, z).paint("inkIndigo")


# Snow, by somebody who has only heard of it.


@here("warm-drift", 2)
def warm_drift(m, v):
    for x, z, r, colour in ((0, 0, 1.1, "blossomLight"), (1.1, 0.3, 0.8, "coralOrange"), (-1.0, 0.4, 0.75, "cloudWhite"), (0.3, 0.7, 0.6, "cloudWhite")):
        m.ball(r * (0.86 if v else 1)).scale(1.2, 0.62, 1).at(x, -0.18, z).paint("lampRose" if colour == "coralOrange" else colour)


@here("sun-snowman")
def sun_snowman(m, v):
    """A snowman who is enjoying the heat: straw hat, dark glasses, one arm behind his head."""
    for r, y, colour in ((0.72, 0, "cloudWhite"), (0.52, 1.0, "cloudWhite"), (0.38, 1.76, "cloudWhite")):
        m.ball(r, 2).at(0, y, 0).paint(colour)
    m.cone(0.07, 0.44, 5).tilt(x=90).at(0, 2.1, 0.34).paint("coralOrange")
    for x in (-0.14, 0.14):
        m.box(0.2, 0.13, 0.05).at(x, 2.18, 0.34).paint("eye")
    m.box(0.12, 0.03, 0.05).at(0, 2.26, 0.35).paint("eye")
    m.cylinder(0.62, 0.05, 12).tilt(x=-8).at(0, 2.42, 0).paint("wheat")
    m.cylinder(0.34, 0.24, 10, top=0.28).tilt(x=-8).at(0, 2.44, 0).paint("wheat")
    m.box(0.7, 0.08, 0.7).at(0, 2.45, 0).paint("canvasRed")
    for i in range(3):
        m.ball(0.06).at(0, 0.6 + i * 0.32, 0.6 - i * 0.05).paint("eye")
    m.box(0.8, 0.06, 0.06).tilt(z=40).at(0.7, 1.4, 0).paint("trunk")
    m.box(0.8, 0.06, 0.06).tilt(z=-50).at(-0.7, 1.5, 0).paint("trunk")


@here("up-icicles")
def up_icicles(m, v):
    for i in range(6):
        x = -1.1 + i * 0.44
        tall = 0.7 + 1.1 * abs(math.sin(i * 1.7 + 0.6))
        m.cone(0.2, tall, 6).at(x, 0, 0.2 * math.sin(i * 2.3)).paint("emberGold" if i % 2 else "coralOrange").use("flame")
        m.cone(0.1, tall * 0.6, 5).at(x + 0.14, 0, 0.24).paint("emberWhite").use("flame")


@here("snow-parasol")
def snow_parasol(m, v):
    """For lying under, in case it falls up."""
    m.cylinder(0.05, 2.0, 6).tilt(z=10).paint("woodPale")
    for i in range(8):
        a0, a1 = i / 8 * math.tau, (i + 1) / 8 * math.tau
        m.loft([[(-0.36, 2.3, 0)] * 3, [(1.2 * math.cos(a0) - 0.3, 1.75, 1.2 * math.sin(a0)), (1.2 * math.cos(a1) - 0.3, 1.75, 1.2 * math.sin(a1)), (-0.32, 1.95, 0)]]).paint("canvasRed" if i % 2 else "paintWhite")
    m.box(1.7, 0.05, 0.8).turn(12).at(0.9, 0, 0.5).paint("canvasBlue")
    for k in (-0.5, 0.0, 0.5):
        m.box(0.2, 0.055, 0.8).turn(12).at(0.9 + k, 0, 0.5 - k * 0.2).paint("paintWhite")


# Supper.


@here("check-cloth", sits="water")
def check_cloth(m, v):
    """A tablecloth in red and white squares over all the cloud, its hem over the edge."""
    from insides import within
    outline = grow(dream.shell, -0.12)
    hole = grow(dream.pools["dream"][1], 0.44)
    size = 1.3
    for i in range(-8, 9):
        for j in range(-7, 8):
            x, z = i * size, j * size
            corners = [(x + dx * size * 0.49, z + dz * size * 0.49) for dx, dz in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
            if not all(within(outline, cx, cz) and not within(hole, cx, cz) for cx, cz in corners):
                continue
            m.land(corners, 0.07, -0.02).paint("canvasRed" if (i + j) % 2 else "paintWhite")
    # The rim of the plate that the pool is.
    rim, inner = grow(dream.pools["dream"][1], 0.5), grow(dream.pools["dream"][1], 0.02)
    for i in range(len(rim)):
        j = (i + 1) % len(rim)
        m.loft([[(inner[k][0], 0.06, inner[k][1]), (inner[k][0], 0.12, inner[k][1]), (rim[k][0], 0.2, rim[k][1]), (rim[k][0], 0.0, rim[k][1])] for k in (i, j)]).paint("porcelain" if i % 3 else "paintBlue")


@here("soup-spoon")
def soup_spoon(m, v):
    m.lathe([(0.0, 0.0), (0.6, 0.12), (0.72, 0.34), (0.62, 0.34), (0.5, 0.18), (0, 0.1)], 12).scale(1, 1, 1.3).at(0, 0, 1.0).paint("fishSilver")
    m.loft([[(-0.12, 0.26, 0.2), (0.12, 0.26, 0.2), (0.1, 0.36, 0.2), (-0.1, 0.36, 0.2)], [(-0.1, 0.55, -1.4), (0.1, 0.55, -1.4), (0.08, 0.64, -1.4), (-0.08, 0.64, -1.4)], [(-0.24, 0.3, -2.4), (0.24, 0.3, -2.4), (0.22, 0.4, -2.4), (-0.22, 0.4, -2.4)]]).paint("fishSilver")


@here("great-pea", 2)
def great_pea(m, v):
    m.ball(0.85 if v == 0 else 0.62, 2).paint("leavesLight" if v else "birchLeaf")
    m.ball(0.2).at(0.3, 1.2 if v == 0 else 0.86, 0.4).paint("birchLeafPale")


@here("bread-hill")
def bread_hill(m, v):
    """Half a roll, as large as a haystack, with a slab of butter sliding down it."""
    m.ball(1.5, 2).scale(1.25, 0.8, 0.95).at(0, -0.18, 0).paint("crate")
    m.ball(1.3, 2).scale(1.2, 0.62, 0.9).at(0, 0.62, 0.02).paint("crateDark")
    for x in (-0.7, 0, 0.7):
        m.box(0.12, 0.08, 1.3).tilt(z=-x * 24).at(x, 2.0 - abs(x) * 0.36, 0.1).paint("lantern")
    m.box(0.7, 0.22, 0.5).tilt(x=34, z=8).at(0.2, 1.32, 1.12).paint("coralYellow")


@here("salt-tower")
def salt_tower(m, v):
    m.lathe([(0.6, 0), (0.62, 1.2), (0.5, 1.5)], 8).paint("ice")
    m.lathe([(0.54, 0.02), (0.56, 0.8)], 8).paint("cloudWhite")
    m.lathe([(0.52, 1.5), (0.5, 1.8), (0.24, 2.02), (0, 2.06)], 8).paint("fishSilver")
    for i in range(5):
        a = i / 5 * math.tau
        m.cylinder(0.04, 0.02, 5).at(0.18 * math.cos(a), 2.03, 0.18 * math.sin(a)).paint("eye")
    for i in range(9):
        m.box(0.12, 0.1, 0.12).turn(i * 40).at(0.8 + 0.3 * math.sin(i * 2), 0, 0.6 * math.cos(i * 1.7)).paint("sparkWhite")


# Good night.


@here("bedroll", 4)
def bedroll(m, v):
    """A bed on the ground, its head at -z: three with somebody in them, right up to the chin, and one turned down."""
    blanket = ("canvasBlue", "canvasRed", "clothMustard", "clothTeal")[v]
    m.box(1.5, 0.22, 3.0).bevel(0.08).paint("ivoryLight")
    m.box(1.2, 0.24, 0.6).bevel(0.08).at(0, 0.2, -1.15).paint("paintWhite")
    if v < 3:
        m.loft([[(x, 0.2, z) for x, z in ((-0.74, z0), (0.74, z0))] + [(0.5, high, z0), (-0.5, high, z0)] for z0, high in ((-0.75, 0.62), (0.2, 0.86), (0.9, 0.6), (1.46, 0.5))]).paint(blanket)
        m.box(1.5, 0.14, 0.3).at(0, 0.6, -0.72).paint("ivoryLight")
        # Only the top of a head.
        m.ball(0.36).scale(1.1, 0.7, 0.9).at(0, 0.36, -1.05).paint(("hairBrown", "hairGinger", "hairGrey")[v])
        for k in range(3):
            m.box(0.4, 0.03, 0.3).at(-0.45 + k * 0.45, 0.9 - k * 0.08, 0.3 + (k % 2) * 0.3).paint("canvas")
        return
    m.box(1.46, 0.12, 1.7).at(0, 0.22, 0.6).paint(blanket)
    m.loft([[(-0.73, 0.3, -0.3), (0.73, 0.3, -0.3), (0.73, 0.4, -0.3), (-0.73, 0.4, -0.3)], [(-0.1, 0.34, 0.5), (0.73, 0.34, 0.2), (0.73, 0.46, 0.2), (-0.1, 0.46, 0.5)]]).paint("ivoryLight")
    # A rod leaned here, and left a mark.
    m.box(0.07, 0.02, 1.9).turn(24).at(1.05, 0.0, 0.2).paint("cloudShade")


@here("camp-lamp")
def camp_lamp(m, v):
    """One lamp for all of them, turned low."""
    m.cylinder(0.32, 0.14, 8).paint("iron")
    m.lathe([(0.2, 0.14), (0.3, 0.34), (0.26, 0.6), (0.16, 0.7)], 8).paint("lantern").use("flame")
    m.cylinder(0.2, 0.1, 8, top=0.1).at(0, 0.7, 0).paint("iron")
    m.lathe([(0.24, 0.92), (0.26, 0.95), (0.24, 0.98)], 9).paint("iron")
    for i, (r, colour) in enumerate(((1.5, "emberMid"), (0.95, "emberGold"))):
        m.cylinder(r, 0.02 + i * 0.01, 14).paint(colour).use("flame")
    m.light(0, 0.9, 0)


# --- The Night Exchange ----------------------------------------------------------------------

shop = Room(FILE, "night-exchange", GROUP)
shop.floor(boards(("serpentMid", "inkIndigo", "clothNavy"), wide=0.4), stub="ghostCloth", under="belowRock")
shop.walls(plain("inkIndigo", "serpentMid", "ghostWall", band="sunGold", foot_high=0.8))


@here("tooth-drawers", 2, sits="wall")
def tooth_drawers(m, v):
    """Drawers to the ceiling, each with a tooth for a knob. One of them stands a little open."""
    wide = (3.4, 4.0)[v]
    m.box(wide, 2.9, 0.4).at(0, 0, 0.18).paint("trunk")
    m.box(wide + 0.14, 0.12, 0.5).at(0, 2.9, 0.2).paint("sunGold")
    columns = int(wide / 0.6)
    for i in range(columns):
        for j in range(5):
            x, y = -wide / 2 + (i + 0.5) * wide / columns, 0.1 + j * 0.55
            out = 0.16 if v == 1 and i == 4 and j == 2 else 0
            m.box(wide / columns - 0.06, 0.48, 0.06 + out).at(x, y, 0.4 + out / 2).paint(("door", "plankDark")[(i + j) % 2])
            m.box(0.09, 0.11, 0.07).at(x, y + 0.14, 0.45 + out).paint("porcelain")
            m.box(0.2, 0.05, 0.02).at(x, y + 0.36, 0.44 + out).paint("ivoryDark")


@here("tooth-counter")
def tooth_counter(m, v):
    """The counter, which is a front tooth on its side: long, white, a little curved, with a ticket tied to it."""
    rings = []
    for i in range(9):
        t = i / 8
        x = -2.1 + 4.2 * t
        half = 0.62 * (1 - 0.35 * max(0, (t - 0.55) / 0.45) ** 1.4) * (0.82 if i == 0 else 1)
        high = 1.02 * (1 - 0.3 * max(0, (t - 0.6) / 0.4)) * (0.9 if i == 0 else 1)
        bend = 0.22 * math.sin(t * math.pi)
        rings.append([(x, 0, -half + bend), (x, high, -half * 0.86 + bend), (x, high + 0.03, half * 0.86 + bend), (x, 0, half + bend)])
    m.loft(rings).paint("ivoryLight")
    m.box(2.2, 0.03, 0.8).at(-0.5, 1.03, 0.16).paint("porcelain")
    m.box(0.5, 0.34, 0.04).turn(6).at(-1.2, 0.4, 0.74).paint("lantern")
    for k in range(3):
        m.box(0.36 - 0.08 * k, 0.035, 0.02).turn(6).at(-1.2, 0.48 + k * 0.08, 0.77).paint("eye")
    # Small scales, a lens, a pen.
    m.cylinder(0.14, 0.05, 8).at(0.5, 1.05, 0.1).paint("brass")
    m.box(0.04, 0.42, 0.04).at(0.5, 1.08, 0.1).paint("brass")
    m.box(0.6, 0.03, 0.03).at(0.5, 1.48, 0.1).paint("brass")
    for x in (0.24, 0.76):
        m.cylinder(0.13, 0.03, 8).at(x, 1.24, 0.1).paint("sunGold")
        m.box(0.02, 0.24, 0.02).at(x, 1.26, 0.1).paint("brass")
    m.box(0.09, 0.1, 0.08).at(0.24, 1.27, 0.1).paint("porcelain")
    m.box(0.4, 0.05, 0.3).turn(-10).at(-0.4, 1.05, 0.2).paint("canvasRed")
    m.cylinder(0.07, 0.22, 6).at(-1.0, 1.06, 0.1).paint("lantern").use("flame")
    m.light(-1.0, 1.45, 0.4)


@here("coin-heap")
def coin_heap(m, v):
    m.cone(0.9, 0.62, 9).paint("sunGold")
    for i in range(22):
        a, r = i * 2.4, 0.2 + 0.85 * math.sqrt(i / 22)
        m.cylinder(0.13, 0.04, 8).tilt(x=16 * math.sin(a), z=-16 * math.cos(a)).at(r * math.cos(a), max(0, 0.6 - r * 0.62), r * math.sin(a)).paint("coralYellow" if i % 3 else "brass")
    m.lathe([(0.24, 0), (0.34, 0.24), (0.2, 0.5), (0.26, 0.56)], 8).at(-0.8, 0, 0.6).paint("canvas")


@here("little-steps")
def little_steps(m, v):
    for i in range(4):
        m.box(0.9, 0.08, 0.3).at(0, 0.4 + i * 0.42, 0.45 - i * 0.26).paint("woodPale")
    for x in (-0.42, 0.42):
        m.box(0.08, 1.9, 0.1).tilt(x=-30).at(x, 0, 0.72).paint("crateDark")
        m.box(0.08, 1.7, 0.08).tilt(x=8).at(x, 0, -0.55).paint("crateDark")


@here("night-coat")
def night_coat(m, v):
    """A stand with a day coat left on it, and a very small pair of slippers."""
    m.cylinder(0.26, 0.08, 7).paint("trunk")
    m.cylinder(0.05, 1.7, 6).paint("trunk")
    for s in (-1, 1):
        m.box(0.3, 0.05, 0.05).tilt(z=s * 20).at(s * 0.14, 1.6, 0).paint("trunk")
    m.lathe([(0.34, 0.5), (0.24, 1.1), (0.16, 1.5)], 7).paint("clothPurple")
    m.lathe([(0.35, 0.5), (0.34, 0.58)], 7).paint("sunGold")
    for x in (-0.12, 0.12):
        m.box(0.12, 0.08, 0.26).at(x, 0, 0.5).paint("blossom")


@here("round-board", sits="wall")
def round_board(m, v):
    """Tonight's round: a map of pillows, a pin in each."""
    m.box(2.2, 1.4, 0.08).at(0, 1.0, 0.04).paint("trunk")
    m.box(2.0, 1.2, 0.04).at(0, 1.1, 0.09).paint("lampPaper")
    for i in range(9):
        x, y = -0.8 + (i * 7 % 9) * 0.2, 1.2 + (i * 5 % 7) * 0.14
        m.box(0.16, 0.1, 0.03).at(x, y, 0.12).paint(("paintWhite", "lampSky", "lampRose")[i % 3])
        m.box(0.04, 0.05, 0.05).at(x, y + 0.03, 0.14).paint("coralRed")


# --- Out of doors -------------------------------------------------------------------------------


@model("ear-plank", ISLAND)
def ear_plank(m, v):
    """A gangplank from his cheek to his ear, a rope along it, and a board that asks for quiet."""
    for i in range(8):
        m.box(1.5, 0.08, 0.3).at(0, 0.02, -1.2 + i * 0.34).paint("plank" if i % 2 else "plankDark")
    for x in (-0.75, 0.75):
        for z in (-1.2, 1.2):
            m.box(0.1, 0.9, 0.1).at(x, 0, z).paint("post")
        m.box(0.05, 0.05, 2.4).at(x, 0.78, 0).paint("rope")
    m.box(0.9, 0.5, 0.06).at(1.5, 0.9, 1.2).paint("ivoryLight")
    m.box(0.1, 1.0, 0.08).at(1.5, 0, 1.16).paint("post")
    for i, w in enumerate((0.6, 0.46)):
        m.box(w, 0.06, 0.02).at(1.5, 1.22 - i * 0.16, 1.24).paint("eye")


@model("tooth-notice", ISLAND)
def tooth_notice(m, v):
    """Tam's notice, in the gap where the tooth was, in three colours of chalk, with a drawing."""
    m.box(0.1, 1.3, 0.1).paint("post")
    m.box(1.3, 0.86, 0.07).at(0, 1.0, 0.06).paint("eye")
    m.box(1.4, 0.07, 0.1).at(0, 1.84, 0.06).paint("plank")
    for i, (w, colour) in enumerate(((0.9, "paintWhite"), (0.7, "coralYellow"))):
        m.box(w, 0.07, 0.02).at(-0.1, 1.66 - i * 0.16, 0.1).paint(colour)
    m.loft([[(x, y, z) for x, y in ((0.2, 1.36), (0.52, 1.36), (0.5, 1.16), (0.44, 1.06), (0.36, 1.16), (0.28, 1.06), (0.22, 1.16))] for z in (0.09, 0.11)]).paint("paintWhite")
    m.box(0.4, 0.05, 0.02).at(-0.3, 1.16, 0.1).paint("blossom")


@model("cradle-frame", ISLAND)
def cradle_frame(m, v):
    """What his dreams hang from: a hoop on a long bent pole, planted behind his brow. Its foot is at the origin."""
    at = [(0, 0, 0), (0, 2.6, 0.1), (0, 4.4, 0.9), (0, 5.2, 2.4), (0, 5.2, 3.6)]
    for (ax, ay, az), (bx, by, bz) in zip(at, at[1:]):
        r = 0.08
        m.loft([[(ax - r, ay, az - r), (ax + r, ay, az - r), (ax + r, ay, az + r), (ax - r, ay, az + r)],
                [(bx - r, by, bz - r), (bx + r, by, bz - r), (bx + r, by, bz + r), (bx - r, by, bz + r)]]).paint("post")
    for i in range(16):
        a = (i + 0.5) / 16 * math.tau
        m.box(0.42, 0.09, 0.09).turn(-math.degrees(a) + 90).at(math.cos(a), 4.6, 3.6 + math.sin(a)).paint("woodPale")
    for i in range(4):
        a = i / 4 * math.tau + 0.4
        m.loft([[(math.cos(a) - 0.015, 4.66, 3.6 + math.sin(a)), (math.cos(a) + 0.015, 4.66, 3.6 + math.sin(a)), (math.cos(a), 4.69, 3.6 + math.sin(a))],
                [(-0.015, 5.2, 3.6), (0.015, 5.2, 3.6), (0, 5.22, 3.6)]]).paint("rope")


@model("cradle-piece", ISLAND, variants=4, sits="water")
def cradle_piece(m, v):
    """What hangs from it for each dream: a knitted whale, a flake, a pea in its pod, a lamp. Hung from its top."""
    m.box(0.025, 0.74, 0.025).at(0, -0.7, 0).paint("rope")
    if v == 0:
        m.ball(0.3).scale(1.5, 0.9, 0.8).at(0, -1.2, 0).paint("canvasBlue")
        m.box(0.12, 0.3, 0.4).at(-0.52, -1.05, 0).paint("canvasBlue")
        m.box(0.4, 0.12, 0.42).at(0.1, -1.2, 0).paint("ivoryLight")
        m.box(0.06, 0.06, 0.5).at(0.26, -0.96, 0).paint("sunGold")
    elif v == 1:
        for turn in (0, 60, 120):
            a = math.radians(turn)
            m.loft([[(s * 0.5 * math.cos(a) + k * 0.05 * -math.sin(a), -1.1 + s * 0.5 * math.sin(a) + k * 0.05 * math.cos(a), z) for s, k in ((-1, -1), (1, -1), (1, 1), (-1, 1))] for z in (-0.05, 0.05)]).paint("cloudWhite")
        m.box(0.2, 0.2, 0.16).at(0, -1.12, 0).paint("coralOrange").use("flame")
    elif v == 2:
        m.loft([[(-0.6, -1.0, 0)] * 6, [(0.0 + 0.0, -1.0 + 0.2 * math.sin(a), 0.2 * math.cos(a)) for a in [k / 6 * math.tau for k in range(6)]], [(0.6, -1.0, 0)] * 6]).paint("leaves")
        for x in (-0.24, 0, 0.24):
            m.ball(0.13).at(x, -1.08, 0.12).paint("birchLeaf")
    else:
        m.box(0.3, 0.06, 0.3).at(0, -0.76, 0).paint("iron")
        m.box(0.24, 0.34, 0.24).at(0, -1.1, 0).paint("lantern").use("flame")
        m.box(0.3, 0.06, 0.3).at(0, -1.16, 0).paint("iron")


@model("lid-glow", ISLAND, sits="water")
def lid_glow(m, v):
    """The light that comes out under his lid while he dreams, along the rim of it: tinted by the page."""
    m.box(0.1, 0.1, 0.1).at(0, -0.06, 0).paint("sparkWhite").use("flame")
    count = 14
    for i in range(count):
        t0, t1 = i / count * 2 - 1, (i + 0.86) / count * 2 - 1
        m.loft([[(4.5 * t, 0.62 + 0.36 * (1 - t * t), 6.9 - 2.4 * t * t), (4.5 * t, 0.86 + 0.42 * (1 - t * t), 6.75 - 2.4 * t * t), (4.7 * t, 0.6, 7.7 - 2.5 * t * t)] for t in (t0, t1)]).paint("sparkWhite").use("flame")
