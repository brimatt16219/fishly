"""
What there is to have and to do at Frostspire Reach (task 5.19): Halvard's rods
and the one in the ice, bobbers, things for an aquarium, what lies under the
ice there, and what the quests of the place use.
"""

import math

from aquarium import decor, habitat
from kit import model
from place_frostspire import group_of
from place_frostspire_climb import oval
from place_frostspire_insides import MARROW, RIBS as RIB_ROOMS
from rods import BUTT, TIP, bent, grip, length, plate, reel, ring_on, rod, shaft, stick


def of(part):
    return lambda name, variants=1, sits="ground": model(name, group_of(part), variants=variants, sits=sits)


on_boot, on_shin, on_ribs, on_arm, on_hand = (of(part) for part in ("boot", "shin", "ribs", "arm", "hand"))


def floats(name):
    """A bobber at rest, and from a bite on."""
    return model("bobber-" + name, "bobbers", variants=2, sits="water")


# ------------------------------------------------------------------ the rods


@rod("sledge-runner-rod")
def sledge_runner(m, v):
    """A small sledge on its way: the seat is the rod, the runner is steel, and it curls up at the front."""
    shaft(m, 0.06, 0.046, ["feltRed", "feltRed", "canvas"], pieces=6, sides=4)
    # The runner under it, on three legs.
    runner = [(0.4, -0.34), (0.72, -0.36), (1.04, -0.36), (1.34, -0.34), (1.58, -0.24), (1.72, -0.06), (1.74, 0.16), (1.62, 0.32), (1.46, 0.3), (1.42, 0.18)]
    bent(m, runner, ["fishSilver", "ice", "fishSilver", "ice", "fishSilver", "feltRed", "feltRed", "feltRed", "feltRed"], 0.056)
    for z in (0.5, 0.88, 1.26):
        stick(m, (z, 0), (z, -0.34), "woodPale", 0.056)
    # Slats to sit on, and a bell to be got out of the way of.
    for z in (0.5, 0.69, 0.88, 1.07, 1.26):
        m.box(0.24, 0.05, 0.12).at(0, 0.05, z).paint("woodPale")
    m.ball(0.075, 1).at(0, 0.08, 1.46).paint("sunGold")
    grip(m, "furPale", 0.062)
    for z in (-0.2, 0.0):
        ring_on(m, z, "feltBlue", 0.068, 0.05)
    reel(m, "iron", "feltRed", 0.1, 0.18, -0.14)


@rod("shinbone-rod")
def shinbone(m, v):
    """A long small bone, knuckled at both ends, bound in red where it was broken, and set very well."""
    shaft(m, 0.09, 0.075, ["boneOld", "ivoryLight"], z1=1.26, pieces=4)
    length(m, 0.075, 0.13, 1.26, 1.44, "ivoryLight")
    for y in (-0.22, 0.22):
        m.ball(0.19, 1).at(0, y - 0.19, 1.54).paint("ivoryLight")
        m.ball(0.12, 1).at(0, y * 0.55 - 0.12, BUTT - 0.04).paint("ivoryLight")
    length(m, 0.06, 0.044, 1.5, TIP, "boneOld", 5)
    # The splint, on the side that broke, and what holds it on.
    stick(m, (0.5, 0.15), (1.1, 0.15), "woodPale", 0.062)
    for z, color in ((0.6, "feltRed"), (1.0, "feltRed")):
        ring_on(m, z, color, 0.15, 0.13)
        plate(m, [(z - 0.04, 0.18), (z + 0.1, 0.18), (z + 0.02, 0.34)], color, 0.08)
    grip(m, "bootLeather", 0.07, z0=-0.2)
    ring_on(m, 0.16, "brass", 0.1, 0.05)
    reel(m, "boneOldShade", "feltRed", 0.11, 0.24, -0.16)


@rod("clearpane-rod")
def clearpane(m, v):
    """Ice, as clear as a pane, and at its end the window itself, with another hour behind some of its lights."""
    shaft(m, 0.058, 0.046, ["iceSheet", "moonlight", "iceBlue"], pieces=6, sides=5)
    # Two of its panes hold another time of day. The others are open, so that one sees through.
    low, high, tall = 0.96, 1.68, 0.38
    middle = (low + high) / 2
    for z0, z1, y0, y1, colour in (
        (low, middle, 0, tall, "coralYellow"),
        (middle, high, -tall, 0, "marrowGlow"),
    ):
        plate(m, [(z0, y0), (z1, y0), (z1, y1), (z0, y1)], colour, 0.06).use("flame")
    # The frame, its cross, and a sill at the foot.
    for z in (low, middle, high):
        stick(m, (z, -tall), (z, tall), "moonlight", 0.062)
    for y in (-tall, tall):
        stick(m, (low - 0.05, y), (high + 0.05, y), "moonlight", 0.062)
    m.box(0.2, 0.06, 0.8).at(0, -tall - 0.09, middle).paint("iceBlue")
    # Ice that came with it.
    for z, long in ((0.6, 0.16), (0.72, 0.24), (0.84, 0.14)):
        plate(m, [(z - 0.05, -0.02), (z + 0.05, -0.02), (z, -0.02 - long)], "iceSheet", 0.08)
    grip(m, "iceDeep", 0.055)
    ring_on(m, -0.24, "marrowGlow", 0.07, 0.05)
    reel(m, "iceBlue", "moonlight", 0.11, 0.22, -0.15)


@rod("slowfrost-rod")
def slowfrost(m, v):
    """
    A dark rod that frost has been climbing since the day it was made: one great fern of it, frond upon frond,
    with something slow and blue in its heart.
    """
    shaft(m, 0.064, 0.046, ["inkIndigo", "nightIce", "nightIceLight", "iceBlue", "iceSheet"], pieces=5, sides=5)
    # The fern, its fronds longest in the middle, all leaning forward.
    for i, long in enumerate((0.34, 0.48, 0.44, 0.48, 0.36, 0.22)):
        z = 0.5 + i * 0.19
        color = "moonlight" if i % 2 else "iceSheet"
        for side in (-1, 1):
            tip = (z + 0.2, side * long)
            plate(m, [(z - 0.07, 0), (z + 0.07, 0), tip], color, 0.08, side * 0.02)
            if i % 2 == 0:
                m.box(0.09, 0.09, 0.09).at(0, tip[1] - 0.045, tip[0] - 0.03).paint("marrowGlow").use("glow")
            if long > 0.35:
                plate(m, [(z + 0.06, side * long * 0.5), (z + 0.12, side * long * 0.66), (z + 0.25, side * long * 0.55)], "iceBlue", 0.07, side * 0.02)
    # The heart, and one like it at the end.
    m.ball(0.15, 1).at(0, -0.13, 0.32).paint("marrowGlow").use("glow")
    for a in range(3):
        with m.group() as bar:
            m.box(0.04, 0.07, 0.36).at(0, 0.14, 0).paint("iceSheet")
        bar.tilt(z=a * 120).at(0, 0.02, 0.3)
    m.ball(0.07, 1).at(0, -0.07, TIP - 0.13).paint("marrowGlow").use("flame")
    # A shard of the lake for a butt.
    m.pyramid(0.14, 0.24, 0.14).tilt(x=-90).at(0, 0, BUTT + 0.04).paint("iceBlue")
    grip(m, "eye", 0.058)
    for z in (-0.18, -0.02):
        ring_on(m, z, "fishSilver", 0.068, 0.04, 5)
    reel(m, "nightIceDark", "marrowGlow", 0.11, 0.24, -0.2)


@rod("fortieth-step-rod")
def fortieth_step(m, v):
    """An old climber's axe that fishes: its pick, its blade, a notch for every camp, and a very small lamp."""
    shaft(m, 0.066, 0.055, ["plankDark", "plank"], z1=1.6, pieces=6, sides=5)
    for i in range(7):
        ring_on(m, 0.46 + i * 0.13, "sunGold" if i == 6 else "boneOld", 0.074, 0.04, 5)
    # The head: a long pick that bites down, and a blade for cutting steps.
    m.box(0.14, 0.2, 0.18).at(0, -0.1, 1.58).paint("iron")
    bent(m, [(1.6, -0.06), (1.58, -0.24), (1.48, -0.39), (1.34, -0.46)], ["iron", "fishSilver", "fishSilver"], 0.08, 0.044)
    plate(m, [(1.52, 0.08), (1.64, 0.08), (1.78, 0.36), (1.68, 0.42), (1.46, 0.4), (1.4, 0.32)], "fishSilver", 0.09)
    length(m, 0.062, 0.042, 1.62, TIP, "fishSilver", 5)
    # The loop for a wrist.
    bent(m, [(0.32, 0.04), (0.38, 0.22), (0.56, 0.26), (0.64, 0.05)], "feltRed", 0.048)
    # The lamp that he had meant to hang.
    stick(m, (0.96, 0), (0.96, -0.14), "brass", 0.046)
    m.box(0.15, 0.16, 0.15).at(0, -0.3, 0.96).paint("lantern").use("flame")
    m.box(0.19, 0.04, 0.19).at(0, -0.15, 0.96).paint("brass")
    grip(m, "bootLeatherLight", 0.066)
    ring_on(m, BUTT, "iron", 0.08, 0.08)
    reel(m, "brass", "boneOld", 0.11, 0.2, -0.15)


# ------------------------------------------------------------------ the bobbers


@floats("good-dog")
def good_dog(m, v):
    """A sledge dog, sitting on a floe as told. From a bite on he is up, with his tail in the air."""
    m.lathe([(0.2, -0.12), (0.28, -0.04), (0.26, 0.03)], 8).paint("iceSheet")
    up = 0.0 if v == 0 else 0.07
    if v == 0:
        m.box(0.2, 0.24, 0.2).tilt(x=16).at(0, 0.03, -0.03).paint("clothGrey")
        m.box(0.13, 0.2, 0.05).tilt(x=10).at(0, 0.05, 0.08).paint("paintWhite")
        m.box(0.07, 0.07, 0.2).turn(40).at(0.13, 0.03, -0.14).paint("clothGrey")
    else:
        m.box(0.2, 0.18, 0.34).at(0, 0.14, -0.03).paint("clothGrey")
        for x in (-0.07, 0.07):
            for z in (-0.16, 0.1):
                m.box(0.06, 0.14, 0.06).at(x, 0.02, z).paint("paintWhite")
        m.box(0.07, 0.22, 0.07).tilt(x=20).at(0, 0.28, -0.2).paint("paintWhite")
    m.box(0.22, 0.05, 0.16).at(0, 0.23 + up, 0.03).paint("feltRed")
    m.box(0.21, 0.18, 0.17).at(0, 0.27 + up, 0.06).paint("clothGrey")
    m.box(0.12, 0.09, 0.1).at(0, 0.28 + up, 0.17).paint("paintWhite")
    m.box(0.06, 0.04, 0.03).at(0, 0.34 + up, 0.22).paint("eye")
    for x in (-0.065, 0.065):
        m.box(0.04, 0.045, 0.03).at(x, 0.375 + up, 0.14).paint("eye")
        m.pyramid(0.07, 0.1, 0.05).at(x, 0.44 + up, 0.04).paint("clothGrey")
    if v == 1:
        m.box(0.05, 0.08, 0.03).at(0.02, 0.27 + up, 0.23).paint("coralPink")


@floats("small-berg")
def small_berg(m, v):
    """The tenth that shows, with a penguin's worth of slope. From a bite on some of the rest does."""
    lift = 0.0 if v == 0 else 0.2
    m.loft([[(0.28 * c, -0.12, 0.24 * s) for c, s in oval(1, 1, 7)], [(0.24 * c, 0.06 + lift, 0.2 * s) for c, s in oval(1, 1, 7)], [(0.12 * c - 0.05, 0.26 + lift, 0.1 * s) for c, s in oval(1, 1, 7)], [(-0.07, 0.42 + lift, 0)] * 7]).paint("iceSheet")
    m.loft([[(0.08 + 0.12 * c, -0.02 + lift, 0.06 + 0.1 * s) for c, s in oval(1, 1, 5)], [(0.13, 0.27 + lift, 0.05)] * 5]).paint("snow")
    if v == 1:
        m.loft([[(0.3 * c, -0.14, 0.26 * s) for c, s in oval(1, 1, 7)], [(0.34 * c, 0.16, 0.29 * s) for c, s in oval(1, 1, 7)]]).paint("iceBlue")
        for x in (-0.12, 0.12):
            m.box(0.07, 0.09, 0.04).at(x, 0.02, 0.28).paint("iceDeep")
    m.box(0.012, 0.18, 0.012).at(-0.07, 0.38 + lift, 0).paint("eye")
    m.box(0.12, 0.08, 0.02).at(-0.0, 0.47 + lift, 0).paint("feltRed")


@floats("candle-in-ice")
def candle_in_ice(m, v):
    """A candle in a cup of ice, neither giving way. From a bite on the flame is twice as tall."""
    m.lathe([(0.12, -0.14), (0.21, -0.02), (0.23, 0.2), (0.19, 0.2)], 8).paint("iceSheet")
    m.lathe([(0.235, 0.05), (0.24, 0.08), (0.235, 0.11)], 8).paint("iceBlue")
    m.cylinder(0.085, 0.3, 8).at(0, 0.1, 0).paint("lampPaper")
    m.box(0.04, 0.12, 0.03).at(0.06, 0.26, 0.06).paint("lampPaper")
    tall = 0.2 if v == 0 else 0.42
    m.lathe([(0.03, 0.4), (0.075, 0.4 + tall * 0.35), (0.0, 0.4 + tall)], 6).paint("coralOrange").use("flame")
    m.lathe([(0.02, 0.41), (0.04, 0.41 + tall * 0.3), (0.0, 0.41 + tall * 0.7)], 5).at(0, 0, 0.045).paint("sparkWhite").use("flame")
    for a, long in ((30, 0.14), (140, 0.1), (250, 0.16)):
        m.cone(0.03, long, 4).tilt(x=180).at(0.21 * math.cos(math.radians(a)), 0.19, 0.21 * math.sin(math.radians(a))).paint("ice")


@floats("snow-globe")
def snow_globe(m, v):
    """A hut in a ball of snowfall. At rest its hatch is dark; from a bite on there is somebody in it, with a lamp."""
    m.lathe([(0.2, -0.13), (0.25, -0.05), (0.21, 0.03)], 9).paint("plankDark")
    m.lathe([(0.255, -0.06), (0.26, -0.03), (0.25, 0.0)], 9).paint("brass")
    m.ball(0.12, 1).scale(1.6, 0.4, 1.5).at(0, 0.02, 0).paint("snow")
    m.box(0.17, 0.13, 0.14).at(0, 0.08, 0).paint("plank")
    m.prism(0.22, 0.1, 0.18).at(0, 0.21, 0).paint("snow")
    m.box(0.08, 0.07, 0.03).at(0, 0.11, 0.07).paint("windowLit" if v else "eye").use("flame" if v else "solid")
    if v:
        m.box(0.035, 0.04, 0.02).at(0.01, 0.11, 0.087).paint("eye")
    for i in range(13 if v else 8):
        a = i * 2.4
        m.box(0.035, 0.035, 0.035).at(0.17 * math.cos(a), 0.1 + 0.026 * i, 0.17 * math.sin(a)).paint("sparkWhite")
    # The glass, as its ribs and its shine only.
    for turn in (0, 90):
        for i in range(8):
            a, b = math.pi * i / 8, math.pi * (i + 1) / 8
            with m.group() as rib:
                m.box(0.105, 0.022, 0.022).tilt(z=math.degrees(a + b) / 2 + 90).at(0.25 * math.cos((a + b) / 2), 0.03 + 0.4 * math.sin((a + b) / 2), 0).paint("moonlight")
            rib.turn(turn + 45)


@floats("raised-hand")
def raised_hand(m, v):
    """A hand of ice out of the water, asking. From a bite on it is open, and the lantern in it is lit."""
    m.lathe([(0.2, -0.13), (0.26, -0.05), (0.18, 0.03)], 8).paint("snow")
    m.lathe([(0.1, 0.0), (0.09, 0.14), (0.15, 0.26), (0.15, 0.36)], 7).paint("boneOld")
    for i, x in enumerate((-0.12, -0.04, 0.04, 0.12)):
        lean = (x * 60) if v == 0 else (x * 210)
        with m.group() as finger:
            m.box(0.065, 0.17, 0.07).paint("boneOld")
            m.box(0.055, 0.13, 0.06).tilt(x=58 if v == 0 else 8).at(0, 0.16, 0.0).paint("ivoryLight")
        finger.tilt(z=-lean).at(x, 0.34, -0.02)
    with m.group() as thumb:
        m.box(0.07, 0.17, 0.07).paint("boneOld")
    thumb.tilt(z=52 if v == 0 else 74).at(-0.12, 0.24, 0.04)
    m.box(0.13, 0.15, 0.13).at(0.0, 0.4 if v == 0 else 0.44, 0.08).paint("lantern" if v else "lanternUnlit").use("flame" if v else "solid")
    m.box(0.16, 0.03, 0.16).at(0.0, 0.55 if v == 0 else 0.59, 0.08).paint("brass")
    if v:
        for i, colour in enumerate(("marrowGlow", "reedGlow", "coralLavender")):
            m.box(0.05, 0.3 - i * 0.05, 0.03).tilt(z=18 - i * 18).at(-0.1 + i * 0.1, 0.66, 0.05).paint(colour).use("flame")


@floats("odd-mitten")
def odd_mitten(m, v):
    """A red mitten with a white star, on a cork. From a bite on it waves."""
    m.lathe([(0.12, -0.14), (0.19, -0.05), (0.17, 0.03)], 8).paint("crate")
    with m.group() as mitten:
        m.box(0.24, 0.1, 0.15).at(0, 0.0, 0).paint("furPale")
        m.loft([[(-0.1, 0.1, -0.06), (0.1, 0.1, -0.06), (0.1, 0.1, 0.06), (-0.1, 0.1, 0.06)], [(-0.14, 0.3, -0.06), (0.14, 0.3, -0.06), (0.14, 0.3, 0.06), (-0.14, 0.3, 0.06)], [(-0.08, 0.44, -0.04), (0.08, 0.44, -0.04), (0.08, 0.44, 0.04), (-0.08, 0.44, 0.04)]]).paint("feltRed")
        m.box(0.09, 0.18, 0.1).tilt(z=-46).at(0.12, 0.14, 0).paint("feltRed")
        for turn in (0, 60, 120):
            m.box(0.16, 0.03, 0.03).tilt(z=turn).at(0.015 * (turn > 0), 0.26, 0.065).paint("canvas")
    mitten.tilt(z=-8 if v == 0 else 28).at(0, 0.02 if v == 0 else 0.06, 0)


@floats("whistling-kettle")
def whistling_kettle(m, v):
    """The hut kettle, dented by three climbers. From a bite on it boils."""
    m.lathe([(0.18, -0.13), (0.24, -0.02), (0.22, 0.14), (0.1, 0.22)], 9).paint("feltBlue")
    m.lathe([(0.245, -0.04), (0.25, -0.01), (0.245, 0.02)], 9).paint("canvas")
    m.box(0.07, 0.07, 0.2).tilt(x=-40).at(0, 0.03, 0.26).paint("feltBlue")
    up = 0.0 if v == 0 else 0.08
    m.cylinder(0.11, 0.03, 8).tilt(z=0 if v == 0 else 14).at(0, 0.22 + up, 0).paint("clothNavy")
    m.ball(0.035, 1).at(0, 0.24 + up, 0).paint("brass")
    for a, b in (((-0.19, 0.18), (-0.17, 0.36)), ((-0.17, 0.36), (0.0, 0.43)), ((0.0, 0.43), (0.17, 0.36)), ((0.17, 0.36), (0.19, 0.18))):
        m.box(math.hypot(b[0] - a[0], b[1] - a[1]) + 0.03, 0.04, 0.05).tilt(z=math.degrees(math.atan2(b[1] - a[1], b[0] - a[0]))).at((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 0.02, 0).paint("woodPale")
    if v:
        for x, y, z, r in ((0.02, 0.22, 0.4, 0.05), (-0.03, 0.34, 0.45, 0.07), (0.04, 0.48, 0.42, 0.09)):
            m.ball(r, 1).at(x, y, z).paint("sparkWhite")


# ------------------------------------------------------------------ for the aquarium


@decor("rope-ladder")
def rope_ladder(m, v):
    """The long rope ladder, or the last of it: from a peg in a block of ice down to the sand, and on."""
    m.box(0.6, 1.5, 0.4).bevel(0.05).at(0, 0, -0.2).paint("iceBlue")
    m.box(0.66, 0.12, 0.46).at(0, 1.46, -0.2).paint("snow")
    for x in (-0.2, 0.2):
        m.box(0.05, 1.5, 0.05).at(x, 0.02, 0.05).paint("rope")
        m.box(0.05, 0.05, 0.5).turn(8 if x > 0 else 4).at(x, 0.0, 0.3).paint("rope")
        m.box(0.09, 0.14, 0.09).at(x, 1.52, 0.0).paint("feltRed")
    for i in range(7):
        m.box(0.48, 0.06, 0.07).tilt(z=(-1) ** i * 3).at(0, 0.12 + i * 0.2, 0.06).paint("woodPale")
    m.box(0.46, 0.06, 0.07).at(0.0, 0.02, 0.4).paint("woodPale")


@decor("marrow-lamp")
def marrow_lamp(m, v):
    """A knuckle, hollowed out, that lights itself."""
    m.lathe([(0.24, 0), (0.18, 0.12), (0.14, 0.3)], 8).paint("boneOldShade")
    m.lathe([(0.14, 0.3), (0.32, 0.44), (0.34, 0.7), (0.2, 0.86)], 8).paint("boneOld")
    for i in range(6):
        a = i / 6 * math.tau
        m.box(0.13, 0.2, 0.05).turn(math.degrees(a)).at(0.31 * math.sin(a), 0.48, 0.31 * math.cos(a)).paint("marrowGlow").use("flame")
    m.cylinder(0.14, 0.05, 6).at(0, 0.84, 0).paint("marrowBlue").use("flame")


@decor("warm-hut")
def warm_hut(m, v):
    """A climber's hut for fish. The stove is lit. How, nobody has said."""
    m.lathe([(0.8, 0), (0.84, 0.05), (0.7, 0.14)], 9).scale(1, 1, 0.8).paint("snow")
    for i in range(4):
        m.box(0.94, 0.15, 0.7).at(0, 0.1 + i * 0.16, 0).paint("plank" if i % 2 else "plankDark")
    m.prism(1.2, 0.42, 0.96).at(0, 0.72, 0).paint("feltRed")
    m.box(0.62, 0.07, 1.0).tilt(z=-36).at(0.34, 0.88, 0).paint("snow")
    m.box(0.62, 0.07, 1.0).tilt(z=36).at(-0.34, 0.88, 0).paint("snow")
    m.box(0.26, 0.42, 0.06).at(-0.2, 0.12, 0.36).paint("feltBlue")
    m.box(0.24, 0.22, 0.06).at(0.22, 0.34, 0.36).paint("windowLit").use("flame")
    m.box(0.03, 0.22, 0.08).at(0.22, 0.34, 0.36).paint("post")
    m.box(0.14, 0.4, 0.14).at(0.3, 0.92, -0.18).paint("rockDark")
    for i, (x, y) in enumerate(((0.32, 1.4), (0.26, 1.56), (0.36, 1.74))):
        m.ball(0.05 + i * 0.014, 1).at(x, y, -0.18).paint("sparkWhite")


@decor("ice-chandelier")
def ice_chandelier(m, v):
    """Meant for a hall with a ceiling: here it stands on a hook of bone, and nobody minds."""
    m.lathe([(0.34, 0), (0.28, 0.08), (0.07, 0.14)], 8).paint("boneOldShade")
    m.box(0.09, 1.6, 0.09).at(-0.3, 0.08, 0).paint("boneOld")
    m.box(0.5, 0.09, 0.09).at(-0.08, 1.62, 0).paint("boneOld")
    m.box(0.03, 0.26, 0.03).at(0.12, 1.38, 0).paint("brass")
    for y, r, count in ((1.24, 0.16, 5), (1.04, 0.36, 9)):
        m.lathe([(r, y), (r + 0.02, y + 0.03), (r, y + 0.06)], 9).at(0.12, 0, 0).paint("fishSilver")
        for i in range(count):
            a = i / count * math.tau
            x, z = 0.12 + r * math.cos(a), r * math.sin(a)
            m.cone(0.045, 0.24 if i % 2 else 0.34, 4).tilt(x=180).at(x, y, z).paint("iceSheet" if i % 2 else "moonlight")
            if i % 2 == 0:
                m.box(0.05, 0.1, 0.05).at(x, y + 0.06, z).paint("marrowGlow").use("flame")
    m.cone(0.08, 0.5, 5).tilt(x=180).at(0.12, 1.08, 0).paint("moonlight")


@habitat("under-the-ice")
def under_the_ice(m, v):
    """What stands on the floor of the lake: blocks of ice, a dropped skate, and pale weed that has never seen a summer."""
    if v == 0:
        for x, z, s, turn in ((-0.2, 0, 0.34, 20), (0.16, 0.12, 0.22, 50), (0.05, -0.2, 0.26, 5)):
            m.box(s, s * 1.2, s * 0.9).bevel(0.03).tilt(z=turn * 0.3).turn(turn).at(x, -0.04, z).paint("iceSheet" if s > 0.3 else "iceBlue")
        m.cone(0.09, 0.62, 5).at(-0.02, 0.0, 0.05).paint("moonlight")
    elif v == 1:
        m.box(0.12, 0.2, 0.18).at(0, 0.08, -0.08).paint("feltRed")
        m.box(0.12, 0.1, 0.3).at(0, 0.06, 0.02).paint("feltRed")
        m.box(0.03, 0.08, 0.42).at(0, 0, 0.02).paint("fishSilver")
        for i in range(3):
            m.rock(0.09).at(-0.26 + i * 0.1, -0.03, -0.16).paint("iceBlue")
    else:
        for i in range(6):
            a = i * 1.1
            h = 0.4 + 0.1 * (i % 4)
            m.loft([[(-0.04, 0, 0), (0.04, 0, 0), (0, 0, 0.04)], [(-0.05, h * 0.6, 0.05), (0.05, h * 0.6, 0.05), (0, h * 0.6, 0.1)], [(0, h, -0.02)] * 3]).turn(math.degrees(a)).at(0.16 * math.cos(a), 0, 0.12 * math.sin(a)).paint(("poolMint", "poolFilm", "iceSheet")[i % 3]).use("leaves")
        m.box(0.2, 0.18, 0.16).turn(24).at(0.24, -0.02, 0.1).paint("iceBlue")


# ------------------------------------------------------------------ for the quests


@on_ribs("rod-in-ice")
def rod_in_ice(m, v):
    """A rod in the ice, an arm down, as clear as in a shop window. Everybody who goes to the doors walks over it."""
    m.box(3.0, 0.03, 1.9).paint("iceBlue")
    m.box(2.8, 0.03, 1.7).at(0, 0.01, 0).paint("iceSheet")
    with m.group() as old:
        m.box(2.1, 0.03, 0.1).at(0, 0.03, 0).paint("plankDark")
        for i in range(6):
            m.box(0.05, 0.035, 0.13).at(-0.5 + i * 0.26, 0.03, 0).paint("boneOld")
        m.box(0.4, 0.035, 0.14).at(-0.92, 0.03, 0).paint("bootLeatherLight")
        m.box(0.12, 0.035, 0.5).at(-1.18, 0.03, 0.04).paint("fishSilver")
        m.box(0.26, 0.035, 0.24).at(-0.62, 0.03, 0.17).paint("brass")
        m.box(0.2, 0.04, 0.18).at(0.62, 0.03, 0.17).paint("lantern").use("flame")
    old.turn(-22)
    for x, z, turn in ((0.9, -0.5, 30), (-0.7, 0.6, -14)):
        m.box(0.9, 0.034, 0.05).turn(turn).at(x, 0.02, z).paint("paintWhite")


@on_ribs("rod-hollow", sits="water")
def rod_hollow(m, v):
    """Where it lay: a neat square hole with a new skin on it, and a crumb left beside it, out of courtesy."""
    m.box(3.1, 0.05, 2.0).at(0, 0.03, 0).paint("iceSheet")
    m.box(2.8, 0.05, 1.7).at(0, 0.04, 0).paint("iceDeep")
    m.box(1.0, 0.052, 0.05).turn(24).at(0.4, 0.04, 0.2).paint("iceBlue")
    m.box(2.7, 0.7, 0.5).tilt(z=3).at(0.2, 0.0, -1.5).paint("iceBlue")
    m.box(2.6, 0.12, 0.46).tilt(z=3).at(0.2, 0.68, -1.5).paint("iceSheet")


@on_ribs("saw-cut")
def saw_cut(m, v):
    """A cut along one side of a block, with what the saw threw out of it."""
    m.box(1.5, 0.05, 0.12).at(0, 0.0, 0).paint("iceDeep")
    for i in range(5):
        m.box(0.22, 0.09, 0.16).turn(i * 40).at(-0.6 + i * 0.3, -0.02, 0.2 + 0.05 * (i % 2)).paint("paintWhite")


@on_ribs("sitting-stone")
def sitting_stone(m, v):
    """A boulder as large as a hut's stove with a face like somebody who has just sat down and means it."""
    m.rock(1.2, 0.16).scale(1.1, 1, 0.95).at(0, -0.2, 0).paint("rock")
    m.ball(0.9).scale(1.1, 0.3, 0.95).at(0, 1.72, 0).paint("snow")
    m.box(0.5, 0.1, 0.12).tilt(z=8).at(0.1, 1.2, 1.02).paint("rockDark")
    m.box(0.26, 0.09, 0.1).at(-0.3, 1.42, 0.96).paint("rockDark")
    m.box(0.26, 0.09, 0.1).at(0.42, 1.46, 0.9).paint("rockDark")
    for x, z in ((-1.3, 0.5), (1.2, 0.7)):
        m.rock(0.4).at(x, -0.1, z).paint("rockLight")


@on_ribs("moved-stone")
def moved_stone(m, v):
    """The same, a little further on, looking the other way; and where it sat a pool of the oldest blue there is."""
    m.lathe([(1.5, 0.0), (1.4, 0.05)], 10).paint("iceSheet")
    m.lathe([(1.2, 0.02), (1.15, 0.07)], 10).paint("iceDeep")
    m.lathe([(0.7, 0.03), (0.65, 0.09)], 9).paint("marrowDeep").use("flame")
    m.rock(1.1, 0.16).at(2.4, -0.2, -0.8).paint("rock")
    m.ball(0.8).scale(1.1, 0.3, 0.95).at(2.4, 1.56, -0.8).paint("snow")
    for i in range(4):
        m.box(0.7, 0.03, 0.09).turn(20).at(1.4 + i * 0.1, 0.01, -0.2 - i * 0.14).paint("rockLight")


@on_arm("perrin-pan")
def perrin_pan(m, v):
    """The good brazier, never lit, with snow in it."""
    for a in (0, 120, 240):
        m.box(0.08, 0.7, 0.08).tilt(x=18).turn(a).at(0.3 * math.sin(math.radians(a)), 0, 0.3 * math.cos(math.radians(a))).paint("iron")
    m.lathe([(0.2, 0.5), (0.46, 0.72), (0.44, 0.78)], 9).paint("iron")
    m.ball(0.36).scale(1, 0.4, 1).at(0, 0.66, 0).paint("snow")
    m.box(0.6, 0.12, 0.12).turn(20).at(0.6, 0, 0.4).paint("plankDark")


@on_arm("perrin-fire")
def perrin_fire(m, v):
    """And lit."""
    for a in (0, 120, 240):
        m.box(0.08, 0.7, 0.08).tilt(x=18).turn(a).at(0.3 * math.sin(math.radians(a)), 0, 0.3 * math.cos(math.radians(a))).paint("iron")
    m.lathe([(0.2, 0.5), (0.46, 0.72), (0.44, 0.78)], 9).paint("iron")
    m.lathe([(0.36, 0.72), (0.34, 1.0), (0.12, 1.3), (0.0, 1.5)], 7).paint("coralOrange").use("flame")
    m.lathe([(0.2, 0.76), (0.18, 0.98), (0.0, 1.24)], 6).at(0.04, 0, 0.2).paint("coralYellow").use("flame")
    m.lathe([(0.9, 0.01), (0.86, 0.04)], 10).paint("slateViolet")
    m.light(0, 1.1, 0.3)


@on_arm("perrin-block", sits="free")
def perrin_block(m, v):
    """The ice that Perrin Thole is in, above the belt, with a cap of snow. The page melts it."""
    m.loft([[(0.62 * c, 0.5, 0.5 * s) for c, s in oval(1, 1, 7, 0.3)], [(0.7 * c, 1.2, 0.54 * s) for c, s in oval(1, 1, 7, 0.3)], [(0.56 * c + 0.05, 2.0, 0.44 * s) for c, s in oval(1, 1, 7, 0.3)]]).paint("iceSheet")
    m.ball(0.52).scale(1.2, 0.5, 1).at(0.05, 1.86, 0).paint("snow")
    # What one can see of him: a hand, a nose, two eyes that follow.
    m.box(0.36, 0.34, 0.05).at(0, 1.36, 0.47).paint("skinMid")
    for x in (-0.09, 0.09):
        m.box(0.07, 0.1, 0.05).at(x, 1.5, 0.485).paint("eye")
    m.box(0.13, 0.05, 0.05).at(0, 1.42, 0.485).paint("roofDark")
    m.box(0.42, 0.06, 0.05).at(0, 1.7, 0.45).paint("hairGinger")
    m.box(0.44, 0.4, 0.05).at(0, 0.86, 0.51).paint("sunGold")
    for x, tilt in ((-0.36, 20), (0.34, -26)):
        m.box(0.05, 0.9, 0.05).tilt(z=tilt).at(x, 0.8, 0.44).paint("paintWhite")


@on_hand("hjalmar-lamp")
def small_lamp(m, v):
    """The lamp that Old Hjalmar had carried up nearly all the way, on its hook at last."""
    m.box(0.1, 1.7, 0.1).paint("post")
    m.box(0.5, 0.08, 0.08).at(0.2, 1.62, 0).paint("post")
    m.box(0.24, 0.32, 0.24).at(0.4, 1.16, 0).paint("lantern").use("flame")
    m.box(0.3, 0.06, 0.3).at(0.4, 1.48, 0).paint("brass")
    m.ball(0.4).scale(1.2, 0.4, 1).paint("snow")
    m.light(0.4, 1.3, 0.3)


@on_hand("hjalmar-chair")
def hjalmar_chair(m, v):
    """A folding chair by the pool, with a rug on it and a cup for somebody else beside it."""
    for s in (-1, 1):
        m.box(0.07, 0.8, 0.07).tilt(x=34).at(s * 0.3, 0, -0.2).paint("woodPale")
        m.box(0.07, 1.2, 0.07).tilt(x=-26).at(s * 0.3, 0, 0.3).paint("woodPale")
    m.box(0.62, 0.06, 0.52).at(0, 0.46, 0.02).paint("feltRed")
    m.box(0.62, 0.6, 0.06).tilt(x=-26).at(0, 0.52, -0.1).paint("feltRed")
    m.box(0.68, 0.1, 0.3).at(0, 0.52, 0.14).paint("clothMustard")
    m.cylinder(0.1, 0.17, 7).at(0.66, 0, 0.2).paint("canvas")
    m.cylinder(0.1, 0.17, 7).at(0.86, 0, 0.02).paint("feltBlue")


@on_shin("hut-kettle")
def hut_kettle(m, v):
    """A kettle on a tripod, boiling at seven."""
    for a in (0, 120, 240):
        m.box(0.07, 1.4, 0.07).tilt(x=-20).turn(a).at(0.48 * math.sin(math.radians(a)), 0, 0.48 * math.cos(math.radians(a))).paint("iron")
    m.box(0.03, 0.4, 0.03).at(0, 0.9, 0).paint("iron")
    m.lathe([(0.2, 0.44), (0.28, 0.58), (0.24, 0.8), (0.1, 0.88)], 8).paint("feltBlue")
    m.box(0.08, 0.08, 0.24).tilt(x=-30).at(0, 0.6, 0.32).paint("feltBlue")
    m.cone(0.24, 0.42, 5).paint("coralOrange").use("flame")
    m.box(0.6, 0.12, 0.12).turn(30).paint("post")
    m.box(0.6, 0.12, 0.12).turn(-40).paint("post")
    for i, (x, y) in enumerate(((0.0, 1.0), (0.1, 1.24), (-0.02, 1.5))):
        m.ball(0.08 + i * 0.03, 1).at(x, y, 0.4).paint("sparkWhite")
    m.light(0, 0.6, 0.4)


@on_boot("lace-knot")
def lace_knot(m, v):
    """The end of the new lace, through its eyelet, with a knot as large as a cushion."""
    m.ball(0.42).scale(1.2, 0.8, 1).at(0, 0.0, 0).paint("feltRed")
    for turn in (30, 150):
        m.box(1.0, 0.18, 0.26).turn(turn).at(0.1, 0.02, 0.3).paint("feltRed")
    m.box(0.24, 0.2, 0.3).turn(30).at(0.55, 0.01, 0.02).paint("brass")


@on_boot("red-lace")
def red_lace(m, v):
    """The new lace from side to side of the Boot, 13 m and as thick as a leg: over, not under."""
    for s in (-1, 1):
        for i in range(8):
            a, b = i / 8, (i + 1) / 8
            y = lambda t: 0.1 + 0.5 * math.sin(math.pi * t)
            z = lambda t: s * (0.9 - 1.8 * t)
            x0, x1 = (a - 0.5) * 12.4, (b - 0.5) * 12.4
            m.loft([[(x0, y(a) - 0.03 + 0.2 * c, z(a) + 0.24 * k) for c, k in oval(1, 1, 5)], [(x1, y(b) - 0.03 + 0.2 * c, z(b) + 0.24 * k) for c, k in oval(1, 1, 5)]]).paint("feltRed" if i % 2 else "canvasRed")


@on_boot("chalk-smile")
def chalk_smile(m, v):
    """A new line in chalk, with a face beside it. It says: GOOD NIGHT."""
    m.box(1.8, 0.02, 0.09).turn(8).paint("paintWhite")
    for i in range(10):
        a = i / 10 * math.tau
        m.box(0.3, 0.02, 0.07).turn(-math.degrees(a) + 90).at(1.7 + 0.45 * math.cos(a), 0, 0.45 * math.sin(a)).paint("paintWhite")
    for x in (-0.15, 0.15):
        m.box(0.16, 0.02, 0.05).at(1.7 + x, 0, -0.1).paint("paintWhite")
    for k in range(3):
        m.box(0.14, 0.02, 0.06).turn((1 - k) * -34).at(1.56 + k * 0.14, 0, 0.18 + (0.05 if k == 1 else 0)).paint("paintWhite")


@model("bare-bed", RIB_ROOMS)
def bare_bed(m, v):
    """A bed of earth that has never come up, with a label for what it might have been."""
    m.lathe([(0.9, 0), (0.94, 0.14), (0.8, 0.22)], 10).paint("rock")
    m.cylinder(0.76, 0.27, 9).paint("bogWood")
    m.box(0.06, 0.5, 0.05).at(0.3, 0.2, 0.3).paint("woodPale")
    m.box(0.3, 0.2, 0.04).at(0.3, 0.6, 0.32).paint("canvas")


@model("heart-bed", RIB_ROOMS)
def bloom_bed(m, v):
    """The same, up to the waist in flowers, rosy ones, of the colour of nobody else's."""
    m.lathe([(0.9, 0), (0.94, 0.14), (0.8, 0.22)], 10).paint("rock")
    m.ball(0.76).scale(1, 0.4, 1).at(0, 0.0, 0).paint("hallLeaf").use("leaves")
    for i in range(9):
        a, r = i * 2.4, 0.14 + 0.06 * i
        x, z, h = r * math.cos(a), r * math.sin(a), 0.94 - 0.05 * i
        m.box(0.05, h, 0.05).at(x, 0.2, z).paint("hallLeafLight").use("leaves")
        m.lathe([(0.05, 0), (0.17, 0.12), (0.1, 0.2)], 6).at(x, 0.12 + h, z).paint(("blossom", "coralPink", "blossomLight")[i % 3]).use("leaves")
        m.box(0.07, 0.06, 0.07).at(x, 0.3 + h, z).paint("coralYellow").use("flame")
    m.light(0, 1.2, 0.2)


@model("marrow-cell-base", MARROW)
def marrow_cell_base(m, v):
    """The foot of a cell: a knuckle of bone."""
    m.lathe([(0.42, 0), (0.36, 0.16), (0.26, 0.5)], 6).paint("boneOldShade")


@model("marrow-cell", MARROW, variants=2)
def marrow_cell(m, v):
    """A cell on end, as tall as a child, and dark; lit while it hums."""
    m.cylinder(0.46, 0.34, 6).tilt(x=90).at(0, 0.44, -0.17).paint("boneOld")
    m.cylinder(0.35, 0.36, 6).tilt(x=90).at(0, 0.44, -0.15).paint("marrowGlow" if v else "marrowDeep").use("flame" if v else "solid")
    m.cylinder(0.14, 0.38, 6).tilt(x=90).at(0, 0.44, -0.14).paint("sparkWhite" if v else "marrowBlue").use("flame" if v else "solid")
    if v:
        m.light(0, 0.6, 0.2)
