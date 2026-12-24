"""
What Frostspire Reach has between its huts and bones (task 5.19): on the Shin
Road the oar he leant on, flags from post to post over the green, and the bow
of a boat in the wall of ice; on the Arm his sleeve, his buttons, his watch
half dug out, and the scarf that has been waving for longer than anybody.
"""

import math

from place_frostspire_climb import arm, oval, shin

HALF = [(math.cos(a), math.sin(a)) for a in [math.radians(k) for k in (0, 36, 72, 108, 144, 180)]]


def ribbon(m, points, wide, thick, colour):
    """A strip of cloth standing on its edge, through points (x, y, z, how high it is there)."""
    m.loft([[(x, y, z - thick), (x, y + h * wide, z - thick), (x, y + h * wide, z + thick), (x, y, z + thick)] for x, y, z, h in points]).paint(colour)


# --- The Shin Road ------------------------------------------------------------------------


@shin("great-oar")
def great_oar(m, v):
    """
    An oar, 17 m of it, standing where he put it down to take the last step out
    of the sea. The blade is up. Everybody on this road steers by it.
    """
    m.loft([[(0.5 * c, 0, 0.5 * s) for c, s in oval(1, 1, 7)], [(0.42 * c + 0.3, 6, 0.42 * s) for c, s in oval(1, 1, 7)], [(0.36 * c + 0.7, 11, 0.36 * s) for c, s in oval(1, 1, 7)]]).paint("plank")
    m.loft([[(0.7 + 0.4 * a, 10.8, 0.16 * b) for a, b in oval(1, 1, 6)], [(0.8 + 1.15 * a, 12.6, 0.2 * b) for a, b in oval(1, 1, 6)], [(0.95 + 1.2 * a, 16.2, 0.16 * b) for a, b in oval(1, 1, 6)], [(1.0 + 0.7 * a, 17.2, 0.1 * b) for a, b in oval(1, 1, 6)]]).paint("tentOrange")
    m.box(2.2, 0.8, 0.44).tilt(z=-3).at(0.9, 13.9, 0).paint("canvas")
    m.box(1.7, 0.4, 0.5).at(1.0, 17.0, 0).paint("snow")
    # Where his hands wore it, and the rope that somebody has thought it wise to add.
    for y in (3.0, 3.5, 4.0):
        m.cylinder(0.54, 0.24, 7).at(0.16, y, 0).paint("rope")
    for a in (30, 150, 270):
        c, s = math.cos(math.radians(a)), math.sin(math.radians(a))
        m.loft([[(2.4 * c - 0.05, 0, 2.4 * s), (2.4 * c + 0.05, 0, 2.4 * s), (2.4 * c, 0, 2.4 * s + 0.09)], [(0.1, 3.6, 0), (0.2, 3.6, 0), (0.16, 3.6, 0.09)]]).paint("rope")
        m.box(0.2, 0.5, 0.2).at(2.4 * c, 0, 2.4 * s).paint("post")
    m.ball(1.5).scale(1, 0.44, 0.9).at(0, -0.1, 0.1).paint("snow")
    m.box(0.34, 0.44, 0.34).at(0.7, 5.0, 0.6).paint("lantern").use("lamp")
    m.light(0.7, 5.0, 1.0)


@shin("shin-gate")
def shin_gate(m, v):
    """Two bones on end with a third across: here one is off the Boot, and on him."""
    for s in (-1, 1):
        m.loft([[(s * 2.5 + 0.55 * c, 0, 0.55 * k) for c, k in oval(1, 1, 7)], [(s * 2.4 + 0.36 * c, 3, 0.36 * k) for c, k in oval(1, 1, 7)], [(s * 2.3 + 0.5 * c, 6.6, 0.5 * k) for c, k in oval(1, 1, 7)]]).paint("boneOld")
        m.ball(0.8).scale(1, 0.4, 1).at(s * 2.5, 0, 0.2).paint("snow")
        m.box(0.36, 0.5, 0.36).at(s * 1.7, 4.7, 0.3).paint("lantern").use("lamp")
        m.box(0.06, 1.0, 0.06).at(s * 1.7, 5.2, 0.3).paint("iron")
        m.light(s * 1.7, 4.7, 0.7)
    m.loft([[(-3.7, 6.7 + 0.6 * c, 0.5 * k) for c, k in oval(1, 1, 7)], [(-2.4, 6.6 + 0.4 * c, 0.4 * k) for c, k in oval(1, 1, 7)], [(2.4, 6.6 + 0.4 * c, 0.4 * k) for c, k in oval(1, 1, 7)], [(3.7, 6.7 + 0.6 * c, 0.5 * k) for c, k in oval(1, 1, 7)]]).paint("boneOldShade")
    m.box(5.4, 0.36, 0.7).at(0, 6.96, 0).paint("snow")
    # A board, and what somebody has added to it.
    m.box(2.4, 0.8, 0.12).tilt(z=3).at(0, 5.3, 0.3).paint("woodPale")
    for i in range(6):
        m.box(0.2, 0.34, 0.04).tilt(z=3).at(-0.9 + i * 0.34, 5.54, 0.38).paint("roof")
    m.box(1.3, 0.4, 0.1).tilt(z=-7).at(0.3, 4.86, 0.34).paint("canvas")


@shin("flag-string", 2, sits="air")
def flag_string(m, v):
    """Flags on a rope, 20 m along x and 22 m, one for each who has gone over. It hangs from its ends, 6 m up."""
    long = (20.4, 22.4)[v]
    count = 15
    sag = lambda t: 6.0 - 2.3 * (1 - (2 * t - 1) ** 2)
    for i in range(count):
        a, b = i / count, (i + 1) / count
        x0, x1 = (a - 0.5) * long, (b - 0.5) * long
        rise = math.degrees(math.atan2(sag(b) - sag(a), x1 - x0))
        m.box(math.hypot(x1 - x0, sag(b) - sag(a)) + 0.05, 0.08, 0.08).tilt(z=rise).at((x0 + x1) / 2, (sag(a) + sag(b)) / 2, 0).paint("rope")
        y = (sag(a) + sag(b)) / 2
        colour = ("feltRed", "canvas", "tentOrange", "feltBlue", "sunGold")[(i + v) % 5]
        m.loft([[(x0 + 0.25, y, -0.03), (x1 - 0.25, y, -0.03), (x1 - 0.25, y, 0.03), (x0 + 0.25, y, 0.03)], [(x0 + 0.42, y - 0.85, 0.16), (x1 - 0.42, y - 0.85, 0.16), (x1 - 0.42, y - 0.85, 0.22), (x0 + 0.42, y - 0.85, 0.22)]]).paint(colour)


@shin("flag-mast")
def flag_mast(m, v):
    """What the ropes of flags are made fast to, on the pillar: a mast with a broom at its top, for luck."""
    m.cylinder(0.16, 8.0, 6, top=0.1).paint("plankDark")
    m.cone(0.36, 0.9, 6).tilt(x=180).at(0, 8.7, 0).paint("wheat")
    m.cylinder(0.14, 0.2, 6).at(0, 7.8, 0).paint("feltRed")
    m.ball(0.6).scale(1.2, 0.5, 1).paint("snow")
    m.box(0.28, 0.4, 0.28).at(0.3, 4.4, 0).paint("lantern").use("lamp")
    m.box(0.5, 0.07, 0.07).at(0.2, 4.8, 0).paint("iron")
    m.light(0.4, 4.4, 0.3)


@shin("bow-in-ice", sits="water")
def bow_in_ice(m, v):
    """
    The bow of a rowing boat as long as a street, looking out of the wall of
    ice over the green water. It is his. Nobody has told the cobbler.
    """
    rows = [(-2.0, 2.9, 5.0), (1.5, 2.5, 5.2), (4.6, 1.5, 5.7), (6.6, 0.14, 6.4)]
    for low, high, colour in ((0.0, 0.42, "roofBlue"), (0.42, 0.72, "canvas"), (0.72, 1.0, "roofBlue")):
        def section(x, half, top):
            keel = 0.4 + max(0, x) * 0.12
            y0, y1 = keel + (top - keel) * low, keel + (top - keel) * high
            w0, w1 = half * (0.35 + 0.65 * low), half * (0.35 + 0.65 * high)
            return [(x + low * 0.5, y0, -w0), (x + low * 0.5, y0, w0), (x + high * 0.5, y1, w1), (x + high * 0.5, y1, -w1)]
        m.loft([section(*row) for row in rows]).paint(colour)
    for (x0, h0, t0), (x1, h1, t1) in zip(rows, rows[1:]):
        for s in (-1, 1):
            m.loft([[(x0 + 0.5, t0, s * h0 - 0.18), (x0 + 0.5, t0, s * h0 + 0.18), (x0 + 0.5, t0 + 0.3, s * h0 + 0.18), (x0 + 0.5, t0 + 0.3, s * h0 - 0.18)], [(x1 + 0.5, t1, s * h1 - 0.18), (x1 + 0.5, t1, s * h1 + 0.18), (x1 + 0.5, t1 + 0.3, s * h1 + 0.18), (x1 + 0.5, t1 + 0.3, s * h1 - 0.18)]]).paint("woodPale")
    m.box(4.4, 0.4, 3.0).at(1.4, 5.0, 0).paint("snow")
    m.cylinder(0.5, 0.2, 9).tilt(x=90).at(4.2, 4.2, 1.36).paint("brass")
    m.cylinder(0.34, 0.24, 9).tilt(x=90).at(4.2, 4.2, 1.36).paint("iceDeep")
    # The painter, still made fast to something under the ice.
    for i in range(5):
        m.box(0.3, 1.3, 0.3).tilt(z=6 - i * 2).at(7.0 - i * 0.05, 5.5 - i * 1.2, 0).paint("rope")
    for x, z, high in ((-1.4, 3.4, 5.4), (0.6, 3.0, 3.4), (-1.4, -3.2, 5.9), (1.2, -2.6, 3.0), (2.8, 2.3, 1.7)):
        m.box(1.5, high, 1.1).tilt(z=4).turn(x * 20).at(x, 0, z).paint("iceSheet" if high > 3.2 else "poolMint")
    for x in (-0.6, 0.8, 2.2):
        m.cone(0.13, 1.2, 4).tilt(x=180).at(x, 5.1, 2.4).paint("iceSheet")


@shin("snow-goat", 2)
def snow_goat(m, v):
    """A goat, on a ledge where nothing can stand, looking at you as if you were the one who ought to explain."""
    m.box(0.5, 0.5, 1.0).at(0, 0.56, 0).paint("furPale")
    m.box(0.56, 0.3, 0.8).at(0, 0.4, 0).paint("furShade")
    for x in (-0.16, 0.16):
        for z in (-0.36, 0.36):
            m.box(0.12, 0.5, 0.12).at(x, 0, z).paint("boneOldDark")
    with m.group() as head:
        m.box(0.26, 0.3, 0.4).at(0, 0, 0.12).paint("furPale")
        m.box(0.12, 0.26, 0.1).at(0, -0.22, 0.22).paint("furShade")
        for x in (-0.1, 0.1):
            m.loft([[(x - 0.05, 0.28, 0), (x + 0.05, 0.28, 0), (x, 0.28, 0.1)], [(x * 1.4 - 0.03, 0.66, -0.12), (x * 1.4 + 0.03, 0.66, -0.12), (x * 1.4, 0.66, -0.06)], [(x * 2, 0.74, -0.34)] * 3]).paint("post")
            m.box(0.05, 0.07, 0.05).at(x * 1.35, 0.14, 0.18).paint("eye")
            m.box(0.16, 0.07, 0.07).at(x * 2, 0.2, 0.02).paint("furShade")
    head.turn(40 if v == 0 else -60).at(0, 1.0, 0.5)
    if v:
        m.box(0.3, 0.05, 0.16).turn(20).at(0.06, 0.9, 0.9).paint("feltRed")


@shin("frozen-washing")
def frozen_washing(m, v):
    """Somebody's washing, hung out on a mild day in the first winter: it has kept the wind of that day."""
    for x in (-2.2, 2.2):
        m.box(0.13, 2.3, 0.13).at(x, 0, 0).paint("post")
    m.box(4.5, 0.05, 0.05).at(0, 2.14, 0).paint("rope")
    with m.group() as longs:
        m.box(0.8, 0.7, 0.12).at(0, -0.7, 0).paint("feltRed")
        for s in (-1, 1):
            m.box(0.3, 0.85, 0.11).tilt(z=s * 9).at(s * 0.24, -1.5, 0).paint("feltRed")
            m.box(0.24, 0.6, 0.11).tilt(z=s * 52).at(s * 0.66, -0.5, 0).paint("feltRed")
    longs.tilt(x=-42).at(-1.1, 2.14, 0)
    for i, colour in enumerate(("canvas", "clothMustard")):
        with m.group() as sock:
            m.box(0.2, 0.5, 0.12).at(0, -0.5, 0).paint(colour)
            m.box(0.36, 0.18, 0.12).at(0.08, -0.62, 0).paint(colour)
        sock.tilt(x=-42).at(0.1 + i * 0.5, 2.14, 0)
    with m.group() as sheet:
        m.box(0.9, 1.1, 0.07).at(0, -1.1, 0).paint("paintWhite")
        m.box(0.9, 0.14, 0.09).at(0, -0.9, 0).paint("feltBlue")
    sheet.tilt(x=-42).at(1.5, 2.14, 0)


# --- The Arm ----------------------------------------------------------------------------------


@arm("coat-sleeve")
def coat_sleeve(m, v):
    """
    The sleeve of his coat, 9 m along x, frozen as stiff as a pipe, with a red
    lining and three buttons at the cuff. It is wide enough to walk into. Its open end is at +x.
    """
    rows = [(-4.6, 1.5, 1.3), (-2.4, 2.1, 1.9), (0.4, 2.3, 2.2), (2.6, 2.6, 2.5)]
    m.loft([[(x + 0.3 * math.sin(k * 2.2), h * 0.9 * s, w * c) for k, (c, s) in enumerate(HALF)] for x, w, h in rows]).paint("feltBlue")
    # Folds, where the wind had it the evening it froze.
    for x, w, h, lean in ((-3.2, 1.9, 1.75, 12), (-1.0, 2.3, 2.14, -10), (1.2, 2.5, 2.36, 9)):
        for (c0, s0), (c1, s1) in zip(HALF, HALF[1:]):
            m.loft([[(x - 0.16, h * 0.9 * s0, w * c0), (x + 0.16, h * 0.9 * s0, w * c0), (x + 0.1, h * 0.9 * s0 + 0.12, w * c0)], [(x - 0.16, h * 0.9 * s1, w * c1), (x + 0.16, h * 0.9 * s1, w * c1), (x + 0.1, h * 0.9 * s1 + 0.12, w * c1)]]).paint("clothNavy")
    # The cuff, turned back.
    cuff = [(2.5, 2.9, 2.9), (4.4, 3.1, 3.05)]
    m.loft([[(x, h * 0.92 * s, w * c) for c, s in HALF] for x, w, h in cuff]).paint("feltRed")
    m.loft([[(4.42, 2.4 * s, 2.7 * c) for c, s in HALF], [(4.48, 2.36 * s, 2.66 * c) for c, s in HALF]]).paint("clothNavy")
    for i, a in enumerate((24, 44, 64)):
        c, s = math.cos(math.radians(a)), math.sin(math.radians(a))
        m.ball(0.36).at(3.5, 2.76 * s - 0.2, 3.0 * c).paint("brass")
    for i in range(6):
        c, s = HALF[i]
        m.box(0.16, 0.3, 0.14).at(4.2, 2.8 * s, 3.08 * c).paint("canvas")
    # Snow along the top of it, and blown into it.
    for x, w, h in ((-3.0, 2.2, 1.6), (0.2, 3.0, 2.0), (3.3, 1.6, 2.66)):
        m.ball(1).scale(w * 0.52, 0.3, 1.0).at(x, h - 0.16, -0.2).paint("snow")
    m.ball(1).scale(1.5, 0.5, 1.7).at(4.6, -0.2, -0.5).paint("snow")
    for x, z in ((-3.6, 1.7), (-0.6, 2.4), (1.9, 2.7)):
        m.rock(0.9, 0.15).scale(1.5, 0.45, 0.8).at(x, 0, z).paint("snowLilac")


@arm("coat-button", 3)
def coat_button(m, v):
    """A brass button as wide as a cart wheel: lying, standing in a drift, and one with its thread still on it."""
    with m.group() as button:
        m.lathe([(1.0, 0), (1.06, 0.12), (0.86, 0.22)], 12).paint("brass")
        m.cylinder(0.76, 0.03, 12).at(0, 0.18, 0).paint("sunGold")
        for x in (-0.24, 0.24):
            for z in (-0.24, 0.24):
                m.cylinder(0.13, 0.04, 6).at(x, 0.2, z).paint("post")
        if v == 2:
            m.box(0.14, 0.09, 0.62).at(-0.24, 0.22, 0).paint("feltRed")
            m.box(0.14, 0.09, 0.62).at(0.24, 0.22, 0).paint("feltRed")
            for i in range(4):
                m.box(0.7, 0.1, 0.1).turn(i * 34).at(1.2 + i * 0.4, -0.06, 0.2 * i).paint("feltRed")
    button.tilt(x=(8, 68, 16)[v]).at(0, (0.02, 0.8, 0.14)[v], 0)
    m.ball(0.8).scale(1.5, 0.34, 0.8).at(0.2, -0.05, (0.7, 0.2, -0.7)[v]).paint("snow")


@arm("watch-dig", sits="water")
def watch_dig(m, v):
    """
    What they have been digging out for three winters: his watch. It stands at
    twenty past seven, and has every reason to. One can hear it, if one is quiet.
    """
    # The pit, dark at the bottom, with what came out of it heaped round.
    m.loft([[(3.7 * c, 0.03, 2.9 * s) for c, s in oval(1, 1, 9)], [(3.4 * c, 0.06, 2.6 * s) for c, s in oval(1, 1, 9)]]).paint("snowViolet")
    m.loft([[(3.0 * c, 0.05, 2.25 * s) for c, s in oval(1, 1, 9)], [(2.9 * c, 0.09, 2.2 * s) for c, s in oval(1, 1, 9)]]).paint("slateViolet")
    for i in range(5):
        a = math.radians(155 + i * 48)
        m.rock(0.8 - 0.05 * (i % 4), 0.2).scale(1.2, 0.7, 1).at(3.5 * math.cos(a), -0.1, 2.7 * math.sin(a)).paint(("snow", "snowLilac", "snow")[i % 3])
    with m.group() as watch:
        m.lathe([(2.1, -0.5), (2.3, 0), (1.95, 0.44)], 12).paint("brass")
        m.cylinder(1.9, 0.06, 12).at(0, 0.42, 0).paint("canvas")
        for i in range(12):
            a = i / 12 * math.tau
            if i % 3:
                continue
            long = 0.42
            m.box(0.11, 0.05, long).turn(math.degrees(a)).at(1.6 * math.sin(a), 0.47, 1.6 * math.cos(a)).paint("eye")
        m.box(0.17, 0.05, 1.0).turn(-(7.33 / 12) * 360 + 180).at(-0.32, 0.5, 0.36).paint("clothNavy")
        m.box(0.11, 0.05, 1.5).turn(60).at(0.62, 0.54, 0.36).paint("clothNavy")
        m.cylinder(0.16, 0.12, 8).at(0, 0.5, 0).paint("feltRed")
        m.cylinder(0.3, 0.5, 6).tilt(x=-90).at(0, 0, -2.2).paint("brass")
        for i in range(5):
            a = i / 5 * math.tau
            m.box(0.44, 0.16, 0.2).tilt(z=math.degrees(a)).at(0.5 * math.sin(a), 0.0 + 0.1 * math.cos(a), -3.0 + 0.5 * math.cos(a)).paint("sunGold")
    watch.tilt(x=24).turn(24).at(-0.2, 0.72, 0)
    # A plank to it, a ladder, spades, a lamp, and the soup.
    m.box(0.7, 0.1, 3.0).tilt(x=6).turn(-16).at(2.6, 0.2, 1.6).paint("plank")
    for x, lean in ((-3.4, 12), (-3.0, -8)):
        m.box(0.08, 1.5, 0.08).tilt(z=lean).at(x, 0.2, 1.7).paint("woodPale")
        m.box(0.34, 0.44, 0.08).tilt(z=lean).at(x, 0.1, 1.7).paint("fishSilver")
    m.box(0.12, 2.6, 0.12).at(3.3, 0, -1.3).paint("post")
    m.box(0.7, 0.08, 0.08).at(3.05, 2.5, -1.3).paint("post")
    m.box(0.3, 0.42, 0.3).at(2.8, 2.0, -1.3).paint("lantern").use("lamp")
    m.light(2.7, 2.0, -0.9)


@arm("frozen-scarf")
def frozen_scarf(m, v):
    """
    The end of his scarf, frozen as it waved. It stands 8 m over the last shelf,
    all by itself, and from the lake it says where up is.
    """
    way = [(-1.0, 0.0, 0.2, 0.5), (-0.6, 2.2, 0.0, 0.8), (0.9, 4.3, -0.4, 1.0), (3.0, 5.6, 0.2, 1.0), (5.2, 5.7, 0.8, 1.0), (7.2, 6.4, 0.4, 0.95), (9.0, 7.0, -0.3, 0.9)]
    fine = []
    for (a, b) in zip(way, way[1:]):
        for t in (0, 0.5):
            fine.append(tuple(p + (q - p) * t for p, q in zip(a, b)))
    fine.append(way[-1])
    for i, (a, b) in enumerate(zip(fine, fine[1:])):
        colour = ("feltRed", "feltRed", "canvas", "feltRed", "feltRed", "sunGold")[i % 6]
        ribbon(m, (a, b), 1.9, 0.13, colour)
        if i in (3, 5, 7, 9):
            (x, y, z, h) = b
            m.box(0.9, 0.2, 0.44).at(x, y + h * 1.9 - 0.06, z).paint("snow")
    for k in range(6):
        m.box(0.7, 0.13, 0.12).tilt(z=10 + k * 3).at(9.3, 7.05 + k * 0.3, -0.35).paint("canvas" if k % 2 else "feltRed")
    m.ball(1).scale(2.6, 0.9, 1.7).at(-0.8, -0.2, 0.1).paint("snow")
    m.ball(1).scale(1.5, 0.6, 1.1).at(1.0, -0.2, 0.9).paint("snowLilac")
    for x, long in ((1.7, 1.2), (3.6, 0.9), (4.4, 1.5), (6.1, 0.8)):
        m.cone(0.13, long, 4).tilt(x=180).at(x, 5.0 + 0.13 * x, 0.2).paint("iceSheet")


@arm("snow-party")
def snow_party(m, v):
    """Five snowmen on one rope, going up. The one in front looks back. Whoever made them had met the climbers."""
    hats = ("feltRed", "feltBlue", "tentOrange", "hallMoss", "clothMustard")
    for i in range(5):
        x, z, s = -3.0 + i * 1.45, 0.3 * (-1) ** i, (0.8, 0.92, 1.0, 0.88, 1.08)[i]
        with m.group() as man:
            m.ball(0.52).scale(1, 0.92, 1).at(0, -0.06, 0).paint("snow")
            m.ball(0.38).at(0, 0.62, 0).paint("snow")
            m.box(0.52, 0.13, 0.5).at(0, 1.2, 0).paint(hats[i])
            m.pyramid(0.4, 0.3, 0.4).at(0, 1.3, 0).paint(hats[i])
            m.cone(0.07, 0.34, 4).tilt(z=-90).at(0.3, 1.0, 0.1).paint("coralOrange")
            for k in (-0.1, 0.14):
                m.box(0.06, 0.08, 0.08).at(0.3, 1.08, k).paint("eye")
            m.box(0.05, 0.05, 0.7).tilt(x=24).at(0, 0.62, 0.4).paint("post")
        man.turn(180 if i == 4 else 0).scale(s).at(x, 0, z)
        if i:
            m.box(1.2, 0.06, 0.06).tilt(z=6).at(x - 0.72, 0.5, 0).paint("feltRed")


@arm("carver-crane")
def carver_crane(m, v):
    """The carvers' crane, with one cell of marrow on its hook, shining, for a window in the market."""
    m.box(2.0, 0.3, 2.0).paint("boneOldShade")
    m.box(0.34, 6.2, 0.34).at(0, 0.2, 0).paint("post")
    for a in (0, 90, 180, 270):
        m.box(0.16, 1.8, 0.16).tilt(x=34).turn(a).at(-0.95 * math.sin(math.radians(a)), 0.2, -0.95 * math.cos(math.radians(a))).paint("plankDark")
    m.box(4.6, 0.26, 0.26).tilt(z=14).at(1.4, 5.7, 0).paint("plank")
    m.box(2.4, 0.14, 0.14).tilt(z=52).at(0.9, 4.0, 0).paint("plankDark")
    m.box(0.9, 0.8, 0.8).at(-1.1, 4.9, 0).paint("rock")
    m.box(0.07, 2.9, 0.07).at(3.4, 3.4, 0).paint("rope")
    m.cylinder(0.62, 0.7, 6).at(3.4, 2.7, 0).paint("boneOld")
    m.cylinder(0.46, 0.74, 6).at(3.4, 2.68, 0).paint("marrowGlow").use("flame")
    m.box(0.3, 0.4, 0.3).at(0.4, 2.6, 0.2).paint("lantern").use("lamp")
    m.light(3.4, 2.6, 0.4)
    m.light(0.4, 2.6, 0.5)
    m.box(1.8, 0.3, 0.8).at(1.4, 0, 1.2).paint("snow")


@arm("snow-cornice", 3, sits="free")
def snow_cornice(m, v):
    """Snow that the wind has curled over the edge of a shelf, 7 m of it along x; the edge is at z = 0."""
    long, out = (7.4, 5.6, 9.0)[v], (1.0, 1.3, 0.85)[v]
    steps = 7
    rows = []
    for i in range(steps + 1):
        t = i / steps
        k = math.sin(math.pi * min(1, max(0, t))) ** 0.6 * (0.8 + 0.2 * math.cos(i * 2.1 + v))
        x = (t - 0.5) * long
        rows.append([(x, 0.02, -1.5 * k - 0.05), (x, 0.44 * k + 0.03, -0.2), (x, 0.36 * k + 0.02, out * k * 0.8), (x, -0.16 * k, out * k + 0.02), (x, -0.5 * k - 0.02, out * k * 0.6), (x, -0.3, 0.0)])
    m.loft(rows).paint("snow")
    for i in range(1, steps, 2):
        x = (i / steps - 0.5) * long
        m.cone(0.12, 0.6 + 0.2 * (i % 3), 4).tilt(x=180).at(x, -0.3, out * 0.7).paint("iceSheet")


@arm("drift-spill", 3, sits="water")
def drift_spill(m, v):
    """
    Where a step has filled up with snow and run over: from the shelf above
    (1.8 m, z = 0) down on to the one below, with what came along in it.
    """
    wide, run = (5.4, 7.6, 4.2)[v], (3.6, 3.0, 4.2)[v]
    m.loft([[(-wide * 0.42, 1.84, -1.1), (wide * 0.38, 1.84, -1.2), (wide * 0.42, 0, -0.6), (-wide * 0.46, 0, -0.6)],
            [(-wide * 0.4, 1.9, 0.2), (wide * 0.42, 1.86, 0.1), (wide * 0.52, 0, 0.3), (-wide * 0.54, 0, 0.3)],
            [(-wide * 0.3, 0.92, run * 0.5), (wide * 0.32, 0.8, run * 0.46), (wide * 0.5, 0, run * 0.6), (-wide * 0.46, 0, run * 0.62)],
            [(-wide * 0.14, 0.05, run), (wide * 0.2, 0.05, run * 0.9), (wide * 0.24, 0, run * 0.94), (-wide * 0.2, 0, run * 1.04)]]).paint("snow")
    for x, y, z, s in ((-wide * 0.24, 1.1, run * 0.16, 1.1), (wide * 0.2, 0.9, run * 0.2, 1.25), (0.1, 0.2, run * 0.5, 1.3), (-wide * 0.3, -0.1, run * 0.55, 1.0), (wide * 0.3, -0.1, run * 0.5, 0.9)):
        m.ball(s).scale(1.3, 0.62, 0.9).at(x, y, z).paint("snow")
    for x, z, r in ((-wide * 0.4, run * 0.7, 0.5), (wide * 0.44, run * 0.5, 0.64), (wide * 0.1, run * 1.05, 0.34)):
        m.rock(r, 0.2).at(x, -0.06, z).paint("snowLilac")
    if v == 0:
        m.box(0.3, 1.6, 0.1).tilt(z=24, x=20).at(0.8, 0.5, run * 0.5).paint("tentOrange")
    elif v == 1:
        m.cylinder(0.5, 0.18, 9).tilt(x=52).at(-1.2, 0.8, run * 0.5).paint("rope")
    else:
        m.box(0.12, 1.5, 0.12).tilt(z=-30).at(-0.4, 0.5, run * 0.5).paint("post")
        m.box(0.7, 0.4, 0.05).tilt(z=-30).at(0.2, 1.5, run * 0.5).paint("feltRed")
