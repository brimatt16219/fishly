"""
What stands on Old Daylight (task 5.69.1): the tents of a survey that was to take a
week, the marks it has left everywhere, the nests, and what is left of those who
came too late. The ground is in `place_old_daylight.py`, the twelve in
`place_old_daylight_beasts.py`.
"""

import math

from kit import model
from near_kit import ring

GROUP = "islet-old-daylight"


def thing(name, variants=1, **more):
    return model("day-" + name, GROUP, variants=variants, **more)


def rib(m, side, long, high, wide, colour, count=5):
    """One curved bone from the ground up and over."""
    last = None
    for i in range(count + 1):
        a = i / count * math.pi * 0.62
        x, y = side * (wide - (1 - math.cos(a)) * wide * 0.72), math.sin(a) * high
        if last:
            lx, ly = last
            size = math.hypot(x - lx, y - ly)
            lean = math.degrees(math.atan2(lx - x, y - ly))
            thick = long * (1 - 0.55 * i / count)
            m.box(thick, size * 1.12, thick * 1.15).tilt(z=lean).at(lx, ly, 0).paint(colour)
        last = (x, y)


# --- The camp --------------------------------------------------------------------------


@thing("tent", 3)
def tent(m, v):
    """A ridge tent on two poles, one flap tied back. The third is the long one, in which one sleeps."""
    wide, long, high = ((2.6, 3.0, 2.3), (3.0, 3.6, 2.5), (4.2, 6.4, 3.0))[v]
    cloth, shade = (("canvas", "furShade"), ("dustShade", "gardenWallTop"), ("canvas", "gardenWallTop"))[v]
    w, l = wide / 2, long / 2
    eave = high * 0.26
    for s in (-1, 1):
        # Its roof hangs a little between the poles.
        m.loft([
            [(0, high, l), (s * w, eave, l + 0.1), (s * w, eave - 0.07, l + 0.1), (0, high - 0.09, l)],
            [(0, high - 0.16, 0), (s * w * 0.94, eave - 0.05, 0), (s * w * 0.94, eave - 0.12, 0), (0, high - 0.25, 0)],
            [(0, high, -l), (s * w, eave, -l - 0.1), (s * w, eave - 0.07, -l - 0.1), (0, high - 0.09, -l)],
        ]).paint(cloth if s > 0 else shade)
        m.box(0.06, eave, long).at(s * w * 0.93, 0, 0).paint(shade)
        # Cords and pegs.
        for z in (l * 0.8, 0, -l * 0.8):
            m.box(0.03, 0.62, 0.03).tilt(z=s * 52).at(s * (w + 0.5), 0.02, z).paint("rope")
            m.box(0.07, 0.16, 0.07).at(s * (w + 0.54), 0, z).paint("woodPale")
    m.loft([[(-w * 0.92, eave * 0.9, -l), (0, high - 0.1, -l), (w * 0.92, eave * 0.9, -l), (w * 0.92, 0, -l), (-w * 0.92, 0, -l)],
            [(-w * 0.92, eave * 0.9, -l + 0.05), (0, high - 0.1, -l + 0.05), (w * 0.92, eave * 0.9, -l + 0.05), (w * 0.92, 0, -l + 0.05), (-w * 0.92, 0, -l + 0.05)]]).paint(shade)
    # The dark inside, and one half of the front across it.
    m.loft([[(-w * 0.8, 0.02, l - 0.35), (0, high - 0.4, l - 0.35), (w * 0.8, 0.02, l - 0.35)], [(-w * 0.8, 0.02, l - 0.4), (0, high - 0.4, l - 0.4), (w * 0.8, 0.02, l - 0.4)]]).paint("dawnTrunk")
    m.loft([[(-w * 0.94, 0, l), (-w * 0.94, eave * 0.9, l), (0, high - 0.1, l), (-0.12, 0, l + 0.05)],
            [(-w * 0.94, 0, l - 0.05), (-w * 0.94, eave * 0.9, l - 0.05), (0, high - 0.1, l - 0.05), (-0.12, 0, l)]]).paint(shade)
    m.loft([[(w * 0.94, 0, l), (w * 0.94, eave * 0.9, l), (0.06, high - 0.1, l), (w * 0.6, 0.8, l + 0.1)],
            [(w * 0.94, 0, l - 0.05), (w * 0.94, eave * 0.9, l - 0.05), (0.06, high - 0.1, l - 0.05), (w * 0.6, 0.8, l)]]).paint(cloth)
    for z in (l + 0.02, -l - 0.02):
        m.box(0.1, high + 0.24, 0.1).at(0, 0, z).paint("woodPale")
    m.box(0.12, 0.12, long + 0.3).at(0, high - 0.02, 0).paint("rope")
    m.box(0.26, 0.3, 0.26).at(w * 0.3, 1.3, l - 0.3).use("lamp").paint("lampPaper")
    m.box(0.3, 0.06, 0.3).at(w * 0.3, 1.6, l - 0.3).paint("iron")
    m.light(w * 0.3, 1.4, l)
    if v == 2:
        # A patch for every winter, and a row of slippers outside.
        for i in range(5):
            m.box(0.06, 0.4, 0.5).tilt(z=42).at(w * 0.56, high * 0.56, -2.4 + i * 1.1).paint(("clothMustard", "canvasBlue", "wallPink", "furShade", "meadow")[i])
        for i in range(4):
            m.box(0.13, 0.09, 0.28).at(-1.7 + i * 0.36, 0, l + 0.5 + (i % 2) * 0.05).paint(("canvasRed", "clothTeal", "clothMustard", "clothNavy")[i])
    elif v == 1:
        m.box(1.0, 0.5, 0.6).at(-w - 0.1, 0, l + 0.5).paint("crate")
        m.box(0.7, 0.04, 0.5).at(-w - 0.1, 0.5, l + 0.5).paint("paintWhite")
    m.stands(wide * 0.9, long * 0.92)


@thing("kettle")
def kettle(m, v):
    """The one red thing on the island, over a fire that has been asked to be quiet."""
    for i in range(9):
        a = i / 9 * math.tau
        m.rock(0.2).scale(1.2, 0.8, 1).turn(i * 50).at(math.cos(a) * 0.86, 0, math.sin(a) * 0.86).paint(("rockDark", "rock")[i % 2])
    for a in (20, 80, 140):
        m.box(0.14, 0.12, 1.1).turn(a).at(0, 0.04 + a * 0.0006, 0).paint("wreckTar")
    for x, z, s in ((0, 0, 0.5), (0.22, 0.1, 0.34), (-0.2, 0.12, 0.3)):
        m.cone(0.16 * s * 2, s, 5).at(x, 0.12, z).use("flame").paint("emberGold")
    for a in range(3):
        b = math.radians(a * 120 + 30)
        m.box(0.07, 2.1, 0.07).tilt(x=-math.sin(b) * 25, z=math.cos(b) * 25).at(math.cos(b) * 0.88, 0, math.sin(b) * 0.88).paint("iron")
    m.box(0.04, 0.5, 0.04).at(0, 1.3, 0).paint("iron")
    m.lathe([(0.26, 0.66), (0.42, 0.78), (0.42, 1.0), (0.3, 1.18), (0.12, 1.24), (0.12, 1.3), (0, 1.32)], 9).paint("parasolRed")
    m.box(0.12, 0.12, 0.4).tilt(x=-38).at(0, 0.92, 0.44).paint("parasolDark")
    m.box(0.06, 0.3, 0.06).at(0.32, 1.12, 0).paint("iron")
    m.box(0.06, 0.3, 0.06).at(-0.32, 1.12, 0).paint("iron")
    m.box(0.7, 0.06, 0.08).at(0, 1.4, 0).paint("iron")
    m.light(0, 0.6, 0)
    m.stands(1.7)


@thing("log-seat")
def log_seat(m, v):
    m.cylinder(0.32, 2.3, 8).tilt(z=90).at(1.15, 0.3, 0).paint("dawnTrunkTop")
    for x in (-1.16, 1.16):
        m.cylinder(0.24, 0.04, 8).tilt(z=90).at(x + 0.02, 0.3, 0).paint("dawnCone")
    m.box(1.0, 0.1, 0.62).at(0.3, 0.58, 0).paint("canvasBlue")
    for x in (-0.7, 0.7):
        m.box(0.3, 0.16, 0.6).at(x, 0, 0).paint("dawnTrunk")
    m.stands(2.3, 0.7)


@thing("level")
def level(m, v):
    """The surveyor's level on its three legs. It has not been moved since the first line."""
    for a in range(3):
        b = math.radians(a * 120 + 90)
        m.box(0.09, 1.36, 0.09).tilt(x=-math.sin(b) * 20, z=math.cos(b) * 20).at(math.cos(b) * 0.5, 0, math.sin(b) * 0.5).paint("woodPale")
    m.cylinder(0.17, 0.09, 8).at(0, 1.24, 0).paint("brass")
    m.box(0.14, 0.16, 0.14).at(0, 1.32, 0).paint("iron")
    m.cylinder(0.11, 0.74, 8).tilt(x=90).at(0, 1.56, -0.36).paint("brass")
    m.cylinder(0.15, 0.1, 8).tilt(x=90).at(0, 1.56, 0.34).paint("iron")
    m.box(0.06, 0.06, 0.3).at(0, 1.68, 0).paint("clothTeal")
    # A plumb line, quite still.
    m.box(0.02, 0.8, 0.02).at(0, 0.44, 0).paint("rope")
    m.cone(0.07, 0.14, 6).tilt(x=180).at(0, 0.44, 0).paint("brass")
    m.stands(0.8)


@thing("easel")
def easel(m, v):
    for x in (-0.42, 0.42):
        m.box(0.08, 1.9, 0.08).tilt(z=x * 10, x=-8).at(x, 0, 0.1).paint("woodPale")
    m.box(0.08, 1.8, 0.08).tilt(x=16).at(0, 0, -0.62).paint("woodPale")
    m.box(1.1, 0.09, 0.2).at(0, 0.74, 0.06).paint("woodPale")
    with m.group() as canvas:
        m.box(1.24, 1.0, 0.06).paint("paintWhite")
        m.box(1.1, 0.56, 0.02).at(0, 0.38, 0.04).paint("oddGold")
        m.box(1.1, 0.3, 0.02).at(0, 0.07, 0.04).paint("dawnAsh")
        # One leg. It is always the same one.
        m.box(0.24, 0.62, 0.02).at(0.16, 0.1, 0.055).paint("stormSlateDark")
        m.box(0.34, 0.12, 0.02).at(0.18, 0.07, 0.06).paint("stormSlateDark")
    canvas.tilt(x=-8).at(0, 0.82, 0.06)
    for i in range(4):
        m.box(0.9, 0.05, 0.7).turn(i * 7 - 10).at(1.0, i * 0.055, 0.1).paint(("paintWhite", "furShade")[i % 2])
    m.box(0.3, 0.22, 0.2).at(-0.8, 0, 0.3).paint("bootLeather")
    m.stands(1.2, 0.8)


@thing("flag")
def flag(m, v):
    """A mark of the survey: a thin stake with a red rag. There are eleven hundred."""
    m.box(0.07, 1.3, 0.07).paint("paintWhite")
    for y in (0.24, 0.66):
        m.box(0.09, 0.18, 0.09).at(0, y, 0).paint("canvasRed")
    m.loft([[(0.03, 1.28, 0), (0.03, 0.96, 0), (0.03, 0.96, 0.03), (0.03, 1.28, 0.03)], [(0.52, 1.14, 0.06)] * 4]).paint("mothCinder")
    m.stands()


# --- By the lake ---------------------------------------------------------------------------


@thing("hollow", sits="ground")
def hollow(m, v):
    """The thirteenth place: the bank worn down by feet far too large, and a low lip of earth about it, open to the lake."""
    for i in range(11):
        a = math.radians(-24 + i * 228 / 10)
        x, z = math.cos(a) * 4.1, math.sin(a) * 3.3
        m.rock(0.62).scale(1.5, 0.42, 0.9).turn(-math.degrees(a) + 90).at(x, -0.08, z).paint(("leafLitterDark", "leafLitter", "meadow")[i % 3])
    for x, turn in ((-1.5, -8), (1.5, 8)):
        with m.group() as foot:
            for px, pz, w, d, colour, y in ((0, 0.35, 1.9, 1.7, "dawnTrunk", 0.085), (0, 0.35, 1.45, 1.25, "bogWood", 0.095)):
                corners = [(px + cx * w / 2, y, pz + cz * d / 2) for cx, cz in ring(1, 9)]
                m.loft([corners, [(a, y - 0.03, c) for a, _, c in corners]]).paint(colour)
            for u in (-0.68, 0, 0.68):
                m.loft([[(u - 0.24, 0.09, -0.5), (u + 0.24, 0.09, -0.5), (u * 1.2, 0.09, -1.24 + abs(u) * 0.3)], [(u - 0.24, 0.06, -0.5), (u + 0.24, 0.06, -0.5), (u * 1.2, 0.06, -1.24 + abs(u) * 0.3)]]).paint("dawnTrunk")
        foot.turn(turn).at(x, 0, 0)
    m.stands()


@thing("stone-ring")
def stone_ring(m, v):
    """What somebody laid one evening with small stones: twelve in a ring, and a gap."""
    for i in range(13):
        if i == 0:
            continue
        a = i / 13 * math.tau + math.pi / 2
        m.rock(0.15).scale(1, 0.9, 1).turn(i * 40).at(math.cos(a) * 0.95, 0, math.sin(a) * 0.95).paint(("ivoryLight", "dawnAshDark", "boneOldShade")[i % 3])
    m.cylinder(0.42, 0.03, 9).paint("oddGold")
    m.stands()


# --- The High Shelf ----------------------------------------------------------------------------


@thing("roots")
def roots(m, v):
    """Old roots over the edge of the shelf, down which one climbs home. Its foot is on the ground."""
    up = 7.5
    for k, (x, out, thick) in enumerate(((-0.7, 0.9, 0.2), (0.0, 1.2, 0.26), (0.72, 1.0, 0.18))):
        px, py, pz = x * 0.5, 0.1, -1.6
        for i in range(7):
            nx = x + math.sin(i * 1.7 + k) * 0.26
            ny = (0.24, -1.2, -2.6, -4.0, -5.4, -6.7, -7.6)[i]
            nz = (0.1, out * 0.7, out * 0.8, out, out * 0.94, out * 1.15, out * 1.7)[i]
            r = thick * (1.1 - i * 0.05)
            a = [(px - r, py, pz - r), (px + r, py, pz - r), (px + r, py, pz + r), (px - r, py, pz + r)]
            b = [(nx - r, ny, nz - r), (nx + r, ny, nz - r), (nx + r, ny, nz + r), (nx - r, ny, nz + r)]
            m.loft([a, b]).at(0, up, 0).paint(("dawnTrunkTop", "dawnTrunk", "leafLitterDark")[k])
            px, py, pz = nx, ny, nz
    for i in range(9):
        y = -0.9 - i * 0.78
        m.box(1.7, 0.12, 0.14).tilt(z=(i % 3 - 1) * 9).at(0, up + y, 1.05 + (i > 6) * (i - 6) * 0.2).paint("dawnTrunkTop")
    for i in range(5):
        m.ball(0.34, 1).scale(1.3, 0.6, 1).at((i % 3 - 1) * 0.7, up - 1.0 - i * 1.4, 1.1).use("leaves").paint(("dawnFrond", "dawnFrondDark")[i % 2])
    m.stands()


@thing("nest", 2)
def nest(m, v):
    """A ring of trodden ferns with eggs as large as a barrel in it, or one that has been left tidy."""
    r = 1.75
    for i in range(14):
        a = i / 14 * math.tau
        m.box(1.0, 0.34, 0.46).turn(-math.degrees(a) + 90 + m.between(-22, 22)).tilt(z=m.between(-9, 9)).at(math.cos(a) * r, m.between(0, 0.12), math.sin(a) * r).paint(("dawnRust", "dawnRustDark", "dawnTrunkTop", "leafLitter")[i % 4])
    for i in range(10):
        a = i / 10 * math.tau + 0.3
        m.box(0.94, 0.26, 0.4).turn(-math.degrees(a) + 90 + m.between(-20, 20)).at(math.cos(a) * r * 0.96, 0.32, math.sin(a) * r * 0.96).paint(("dawnFrondDark", "dawnRust", "leafLitter")[i % 3])
    m.cylinder(r * 0.9, 0.12, 12).paint("leafLitterDark")
    eggs = ((-0.5, 0.2, 8), (0.42, 0.44, -14), (0.2, -0.5, 6), (-0.6, -0.62, -20)) if v == 0 else ((0.3, 0.1, 74),)
    for x, z, lean in eggs:
        with m.group() as egg:
            m.lathe([(0, 0), (0.28, 0.1), (0.37, 0.34), (0.28, 0.68), (0, 0.9)], 7).paint("ivoryLight")
            for i in range(2):
                m.box(0.13, 0.1, 0.04).turn(i * 88).at(math.sin(math.radians(i * 88)) * 0.34, 0.26 + (i % 2) * 0.2, math.cos(math.radians(i * 88)) * 0.34).paint("gardenWallTop")
        egg.tilt(z=lean).at(x, 0.08, z)
    m.stands(3.4)


# --- Those who came too late --------------------------------------------------------------------------


@thing("ribs", 2)
def ribs(m, v):
    """The basket of a great back: half sunk in the tar, or whole and small in the ash."""
    bone, shade = ("boneOld", "boneOldShade") if v == 0 else ("dawnAshLight", "dawnAsh")
    count, high, wide, gap = ((7, 3.1, 1.9, 1.05), (6, 1.7, 1.15, 0.72))[v]
    for i in range(count):
        k = 1 - abs(i - (count - 1) * 0.42) / count * 1.05
        z = (i - (count - 1) / 2) * gap
        for s in (-1, 1):
            if v == 0 and (i, s) in ((2, 1), (6, -1)):
                continue
            with m.group() as one:
                rib(m, s, 0.26 if v == 0 else 0.17, high * k, wide * (0.55 + 0.45 * k), bone if i % 2 else shade, 3)
            one.at(0, 0, z)
        m.box(0.42 if v == 0 else 0.28, 0.34 if v == 0 else 0.22, gap * 0.8).at(0, high * k * 0.95 - 0.1, z).paint(bone)
        m.box(0.12, 0.4 * k, 0.24).at(0, high * k * 0.95 + 0.16, z).paint(shade)
    m.stands(wide * 1.7, count * gap)


@thing("skull")
def skull(m, v):
    """A long skull laid down with its chin on the ground, towards the light."""
    m.loft([
        [(-0.75, 0.5, -1.2), (0.75, 0.5, -1.2), (0.7, 1.4, -1.1), (-0.7, 1.4, -1.1)],
        [(-0.95, 0.3, -0.4), (0.95, 0.3, -0.4), (0.72, 1.62, -0.4), (-0.72, 1.62, -0.4)],
        [(-0.62, 0.3, 0.7), (0.62, 0.3, 0.7), (0.46, 1.1, 0.6), (-0.46, 1.1, 0.6)],
        [(-0.5, 0.34, 1.9), (0.5, 0.34, 1.9), (0.34, 0.8, 1.8), (-0.34, 0.8, 1.8)],
    ]).paint("boneOld")
    m.loft([
        [(-0.86, 0, -1.0), (0.86, 0, -1.0), (0.86, 0.26, -1.0), (-0.86, 0.26, -1.0)],
        [(-0.46, 0, 1.8), (0.46, 0, 1.8), (0.46, 0.24, 1.8), (-0.46, 0.24, 1.8)],
    ]).paint("boneOldShade")
    for s in (-1, 1):
        m.box(0.1, 0.42, 0.5).turn(s * 12).at(s * 0.82, 0.86, -0.2).paint("dawnTrunk")
        m.box(0.08, 0.2, 0.26).turn(s * 8).at(s * 0.42, 0.72, 1.3).paint("dawnTrunk")
        for i in range(4):
            m.cone(0.09, 0.24, 4).tilt(x=180).at(s * (0.6 - i * 0.05), 0.36, 0.4 + i * 0.42).paint("ivoryLight")
        m.cone(0.2, 0.8, 5).tilt(z=-s * 34, x=-20).at(s * 0.56, 1.3, -0.9).paint("boneOldShade")
    m.stands(1.8, 3.0)


@thing("stone-beast", 2)
def stone_beast(m, v):
    """One that lay down with its head towards the light, and is as grey as the ground: a long-necked one, or one with a shield."""
    a, b, c = "dawnAsh", "dawnAshLight", "dawnAshDark"
    long, wide, high = ((4.2, 1.9, 2.0), (3.2, 1.7, 1.8))[v]
    rows = []
    for z, w, h in ((-1, 0.2, 0.3), (-0.72, 0.78, 0.76), (-0.2, 1, 1), (0.35, 0.92, 0.94), (0.8, 0.55, 0.62), (1, 0.26, 0.4)):
        rows.append([(x * wide * w, max(0, y) * high * h, z * long) for x, y in ((-1, 0), (-0.86, 0.6), (-0.4, 0.98), (0.4, 0.98), (0.86, 0.6), (1, 0))])
    m.loft(rows).paint(a)
    for s in (-1, 1):
        for z in (-0.4, 0.5):
            m.rock(0.75).scale(0.9, 0.8, 1.3).at(s * wide * 0.92, 0.1, z * long).paint(c)
            m.box(0.7, 0.4, 1.1).at(s * wide * 1.0, 0, z * long + 0.9).paint(b)
    def limb(points, colour):
        for (x0, y0, z0, r0), (x1, y1, z1, r1) in zip(points, points[1:]):
            m.loft([[(x0 + px * r0, max(0, y0 + py * r0), z0) for px, py in ring(1, 6)], [(x1 + px * r1, max(0, y1 + py * r1), z1) for px, py in ring(1, 6)]]).paint(colour)
    limb([(0, 0.7, -long * 0.8, 0.6), (0.7, 0.4, -long - 1.4, 0.42), (1.9, 0.24, -long - 2.7, 0.26), (3.4, 0.14, -long - 3.2, 0.12)], c)
    if v == 0:
        limb([(0, 1.2, long * 0.8, 0.72), (-0.4, 1.0, long + 1.2, 0.56), (-0.5, 0.6, long + 2.8, 0.46), (0, 0.44, long + 4.2, 0.42)], a)
        m.loft([[(-0.6, 0, long + 4.0), (0.6, 0, long + 4.0), (0.5, 0.95, long + 4.0), (-0.5, 0.95, long + 4.0)], [(-0.4, 0, long + 5.7), (0.4, 0, long + 5.7), (0.3, 0.55, long + 5.6), (-0.3, 0.55, long + 5.6)]]).paint(b)
        for i in range(7):
            m.cone(0.24, 0.5, 4).at(0, high * 0.92 - abs(i - 3) * 0.12, (i - 3) * 0.9).paint(c)
        # It has a frond in its mouth still.
        for i in range(4):
            m.box(0.5, 0.05, 0.14).tilt(z=20 - i * 12).at(0.5 + i * 0.12, 0.1 + i * 0.08, long + 5.2 + i * 0.12).paint(b)
    else:
        m.loft([[(x * 1.9, max(0, 0.9 + y * 1.6), long + 0.5) for x, y in ring(1, 9)], [(x * 1.7, max(0, 0.9 + y * 1.4), long + 0.8) for x, y in ring(1, 9)]]).paint(b)
        m.loft([[(-0.8, 0, long + 0.7), (0.8, 0, long + 0.7), (0.6, 1.4, long + 0.7), (-0.6, 1.4, long + 0.7)], [(-0.3, 0, long + 2.5), (0.3, 0, long + 2.5), (0.2, 0.6, long + 2.4), (-0.2, 0.6, long + 2.4)]]).paint(a)
        for s in (-1, 1):
            m.cone(0.2, 1.5, 5).tilt(x=58).at(s * 0.55, 1.3, long + 1.1).paint(c)
    # Moss that turned to stone with them.
    for i in range(4):
        m.rock(0.36).scale(1.4, 0.4, 1.1).turn(i * 50).at(m.between(-0.8, 0.8), high * 0.9, m.between(-long * 0.5, long * 0.5)).paint((b, c)[i % 2])
    m.stands(wide * 2, long * 2)
