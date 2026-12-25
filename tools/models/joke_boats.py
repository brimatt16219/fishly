"""
The joke boats (task 5.99): JOKE_BOATS in packages/content. As in fleet.py the
bow is at +z, y = 0 is the water, and the deck, the helm and the posts are
where the game data says that people stand, hold the wheel and walk round.
"""

import math

from fleet import wheel
from kit import model

GROUP = "fleet"


def boat(name):
    return model("boat-" + name, GROUP, sits="water")


def slab(m, x0, z0, x1, z1, y0, y1):
    return m.box(x1 - x0, y1 - y0, z1 - z0).at((x0 + x1) / 2, y0, (z0 + z1) / 2)


@boat("melon-slice")
def melon_slice(m, v):
    """A slice on its rind, with its middle bitten flat to stand in."""
    length = 2.4

    def shape(grow, low, tops):
        rows = []
        for t in (-1, -0.86, -0.6, -0.3, 0, 0.3, 0.6, 0.86, 1):
            z = t * length
            bow = math.sqrt(max(1 - t * t, 0))
            w = max(0.85 * bow * grow, 0.03)
            keel = 1.2 - (1.2 - low) * bow
            top = tops(abs(t))
            keel = min(keel, top - 0.03)
            rows.append([(-w, top, z), (-w * 0.92, keel + (top - keel) * 0.45, z), (-w * 0.45, keel, z), (w * 0.45, keel, z), (w * 0.92, keel + (top - keel) * 0.45, z), (w, top, z)])
        return rows

    rim = lambda t: 0.46 if t < 0.65 else 0.46 + (t - 0.6) * 1.9
    m.loft(shape(1.0, -0.3, rim)).paint("pine")
    m.loft(shape(0.93, -0.2, lambda t: rim(t) + 0.02)).paint("springPale")
    m.loft(shape(0.84, -0.1, lambda t: rim(t) + 0.04)).paint("coralRed")
    # Paler stripes down the rind.
    for z in (-1.5, -0.75, 0, 0.75, 1.5):
        for side in (-1, 1):
            rows = []
            for at in (z - 0.09, z + 0.09):
                bow = math.sqrt(1 - (at / length) ** 2)
                w, keel = 0.85 * bow + 0.012, 1.2 - 1.5 * bow
                mid = keel + (0.46 - keel) * 0.45
                rows.append([(side * x, y, at) for x, y in ((w, 0.44), (w * 0.93, mid), (w * 0.5, keel), (w * 0.45, keel + 0.05), (w * 0.86, mid + 0.03), (w - 0.05, 0.44))])
            m.loft(rows).paint("leavesLight")
    # Pips to stand between.
    for x, z in ((-0.5, -0.9), (0.52, -0.5), (-0.55, 0.1), (0.5, 0.6), (-0.42, 0.95), (0.2, 1.15), (0.0, 0.35), (-0.15, -1.55), (0.2, -1.6)):
        m.box(0.07, 0.03, 0.12).turn(x * 60).at(x, 0.49, z).paint("voidBlack")
    # Two ends to hold on to, one with a bite out of it.
    m.box(0.3, 0.06, 0.3).at(0, 0.84, 1.85).paint("coralRed")
    m.cylinder(0.03, 0.5, 5).at(0, 1.1, 2.15).paint("woodPale")
    m.pyramid(0.22, 0.16, 0.04).tilt(z=-90).at(0.02, 1.5, 2.15).paint("paintWhite")
    wheel(m, 0, 0.48, -0.5, 0.26)


@boat("sailing-teapot")
def sailing_teapot(m, v):
    """The pot is cut open at the middle: people stand in it, up to the knees."""
    round_ = lambda r, y: (r, y)
    m.lathe([round_(0.7, -0.3), round_(1.16, 0.1), round_(1.28, 0.55), round_(1.24, 0.95)], 12).paint("porcelain")
    m.cylinder(1.13, 0.02, 12).at(0, 0.94, 0).paint("plank")
    for r, y, h, paint in ((1.31, 0.42, 0.14, "paintBlue"),):
        m.lathe([(r, y), (r, y + h)], 12).paint(paint)
    # The rim, in pieces so that it is a rail and not a lid.
    for i in range(12):
        with m.group() as bit:
            m.box(0.66, 0.2, 0.09).at(0, 0.93, 1.18).paint("crownGold")
        bit.turn(i * 30 + 15)
    # Flowers, as on the good set.
    for i in range(5):
        a = i * 72 + 50
        with m.group() as flower:
            m.box(0.2, 0.2, 0.04).at(0, 0.62, 1.25).paint("coralPink")
            m.box(0.08, 0.08, 0.05).at(0, 0.68, 1.26).paint("sunGold")
            m.box(0.14, 0.07, 0.04).at(0.17, 0.6, 1.23).paint("leaves")
        flower.turn(a)
    # The spout is the bow.
    ring = lambda y, z, r: [(r * math.cos(k * math.tau / 7), y + r * math.sin(k * math.tau / 7) * 0.7, z + r * math.sin(k * math.tau / 7) * -0.7) for k in range(7)]
    m.loft([ring(0.35, 1.05, 0.34), ring(0.62, 1.65, 0.24), ring(1.05, 2.0, 0.18), ring(1.32, 2.4, 0.17)]).paint("porcelain")
    m.loft([ring(1.29, 2.36, 0.185), ring(1.35, 2.44, 0.185)]).paint("crownGold")
    for i, (y, z) in enumerate(((1.62, 2.5), (1.82, 2.42), (2.04, 2.5))):
        m.box(0.13 - i * 0.02, 0.13, 0.13 - i * 0.02).at(0.05 if i % 2 else -0.05, y, z).paint("cloudWhite")
    # The handle is the stern, and the lid hangs on it to dry.
    for (y0, z0), (y1, z1) in (((0.85, -1.2), (1.25, -1.75)), ((1.25, -1.75), (1.05, -2.25)), ((1.05, -2.25), (0.55, -2.35)), ((0.55, -2.35), (0.2, -1.85)), ((0.2, -1.85), (0.22, -1.1))):
        m.loft([[(-0.1, y0 - 0.08, z0), (0.1, y0 - 0.08, z0), (0.1, y0 + 0.08, z0), (-0.1, y0 + 0.08, z0)], [(-0.1, y1 - 0.08, z1), (0.1, y1 - 0.08, z1), (0.1, y1 + 0.08, z1), (-0.1, y1 + 0.08, z1)]]).paint("porcelain")
    with m.group() as lid:
        m.lathe([(0.52, 0), (0.44, 0.12), (0.12, 0.24)], 10).paint("porcelain")
        m.box(0.17, 0.17, 0.17).turn(45).at(0, 0.22, 0).paint("crownGold")
    lid.tilt(x=-68).at(0, 1.0, -2.32)
    wheel(m, 0, 0.95, -0.05, 0.3)


@boat("four-poster")
def four_poster(m, v):
    # The frame, on two bolsters that keep it up.
    for side in (-1, 1):
        m.cylinder(0.3, 4.1, 8).tilt(x=90).at(side * 0.85, 0.05, -2.05).paint("blanketBlueLight")
    slab(m, -1.3, -2.1, 1.3, 2.2, 0.2, 0.42).paint("plankDark")
    slab(m, -1.17, -1.95, 1.17, 2.05, 0.42, 0.64).paint("pillowWhite")
    # Blankets for a deck, turned down at the pillows.
    slab(m, -1.2, -1.95, 1.2, 1.1, 0.5, 0.68).paint("clothTeal")
    for i in range(3):
        for j in range(4):
            if (i + j) % 2 == 0:
                slab(m, -1.05 + i * 0.7, -1.8 + j * 0.7, -0.35 + i * 0.7, -1.1 + j * 0.7, 0.66, 0.7).paint(("clothMustard", "canvasRed", "wallPink")[(i + j * 2) % 3])
    slab(m, -1.2, 0.98, 1.2, 1.24, 0.6, 0.71).paint("pillowWhite")
    # Pillows at the bow, against the headboard.
    for x in (-0.55, 0.55):
        m.box(0.86, 0.14, 0.5).tilt(x=-10).at(x, 0.62, 1.66).paint("pillowWhite").bevel(0.05)
    slab(m, -1.25, 2.08, 1.25, 2.2, 0.42, 1.35).paint("plank")
    m.prism(2.0, 0.3, 0.12).at(0, 1.35, 2.14).paint("plank")
    m.box(0.2, 0.2, 0.2).turn(45).at(0, 1.44, 2.08).paint("crownGold")
    slab(m, -1.25, -2.1, 1.25, -2.0, 0.42, 0.95).paint("plank")
    for x in (-1.15, 1.15):
        for z in (-1.8, 2.0):
            m.box(0.16, 0.5, 0.16).at(x, 0.42, z).paint("plankDark")
            m.box(0.12, 1.9, 0.12).at(x, 0.9, z).paint("plank")
            m.box(0.2, 0.2, 0.2).turn(45).at(x, 2.82, z).paint("crownGold")
            # Curtains, tied to the posts.
            cloth = "canvasRed"
            inward = -0.16 if z > 0 else 0.16
            m.box(0.13, 0.95, 0.34).at(x * 0.99, 1.85, z + inward).paint(cloth)
            m.box(0.12, 0.7, 0.2).at(x * 0.99, 1.15, z + inward * 0.8).paint(cloth)
            m.box(0.17, 0.08, 0.26).at(x * 0.99, 1.78, z + inward * 0.8).paint("crownGold")
    # A frill in place of a roof, so that nobody is hidden under it.
    for x in (-1.15, 1.15):
        slab(m, x - 0.05, -1.85, x + 0.05, 2.05, 2.72, 2.82).paint("plank")
        for i in range(6):
            m.box(0.07, 0.22 + 0.06 * (i % 2), 0.6).at(x, 2.52 - 0.06 * (i % 2), -1.5 + i * 0.64).paint("canvasRed" if i % 2 else "wallPink")
    for z in (-1.8, 2.0):
        slab(m, -1.15, z - 0.05, 1.15, z + 0.05, 2.72, 2.82).paint("plank")
        for i in range(5):
            m.box(0.44, 0.22 + 0.06 * (i % 2), 0.07).at(-0.9 + i * 0.45, 2.52 - 0.06 * (i % 2), z).paint("canvasRed" if i % 2 else "wallPink")
    wheel(m, 0, 0.7, -0.75, 0.28)


@boat("grand-piano")
def grand_piano(m, v):
    # The case from above: straight on the left, bent in on the right, the keys at the stern.
    outline = [(-1.5, -1.95), (1.5, -1.95), (1.5, -0.2), (1.42, 0.5), (1.0, 1.0), (0.6, 1.5), (0.3, 2.15), (-0.25, 2.6), (-0.95, 2.65), (-1.4, 2.3), (-1.5, 1.8)]

    def plate(grow, y0, y1, paint):
        rows = []
        for y in (y0, y1):
            rows.append([(x * grow, y, 0.1 + (z - 0.1) * grow) for x, z in reversed(outline)])
        return m.loft(rows).paint(paint)

    plate(0.8, -0.25, 0.1, "voidBlack")
    plate(1.0, 0.08, 0.86, "inkIndigo")
    plate(1.012, 0.7, 0.76, "crownGold")
    plate(0.93, 0.86, 0.9, "plank")
    # The rim, a rail round the deck but not across the keys.
    for (x0, z0), (x1, z1) in zip(outline[1:], outline[2:] + outline[:1]):
        long, turn = math.hypot(x1 - x0, z1 - z0), math.degrees(math.atan2(x1 - x0, z1 - z0))
        with m.group() as rail:
            m.box(0.09, 0.3, long + 0.05).paint("inkIndigo")
        rail.turn(turn).at((x0 + x1) / 2 * 0.985, 0.86, (z0 + z1) / 2 * 0.985)
    # Strings and the gold frame, forward of where people stand.
    for i in range(7):
        x = -1.2 + i * 0.2
        slab(m, x - 0.015, 1.55, x + 0.015, 2.3 if i < 6 else 2.0, 0.9, 0.925).paint("crownGoldPale")
    slab(m, -1.3, 1.5, 0.3, 1.6, 0.9, 0.96).paint("crownGold")
    # The lid stands up along the straight side, for a sail that catches nothing.
    with m.group() as lid:
        lid_shape = [(0, -1.2), (1.6, -1.2), (1.75, -0.3), (1.3, 0.7), (0.9, 1.5), (0.45, 2.1), (0, 2.1)]
        m.loft([[(x, y, z) for x, z in reversed(lid_shape)] for y in (0, 0.07)]).paint("inkIndigo")
        m.loft([[(x * 0.9 + 0.05, y, z * 0.92 + 0.02) for x, z in reversed(lid_shape)] for y in (-0.03, 0.0)]).paint("crownGoldDark")
    lid.tilt(z=78).at(-1.46, 1.12, 0.35)
    m.box(0.05, 1.1, 0.05).tilt(z=24).at(-0.75, 0.95, 1.95).paint("crownGold")
    # The keys, over the stern.
    slab(m, -1.5, -2.5, 1.5, -1.9, 0.3, 0.72).paint("inkIndigo")
    for x in (-1.44, 1.44):
        slab(m, x - 0.08, -2.52, x + 0.08, -1.9, 0.72, 0.92).paint("inkIndigo")
    n = 15
    for i in range(n):
        x = -1.33 + 2.66 * i / n
        slab(m, x + 0.01, -2.46, x + 2.66 / n - 0.01, -2.0, 0.72, 0.78).paint("ivoryLight")
        if i % 7 not in (2, 6) and i < n - 1:
            slab(m, x + 0.12, -2.28, x + 0.23, -2.0, 0.78, 0.83).paint("voidBlack")
    # Its legs, that trail in the water, on wheels.
    for x, z in ((-1.2, -1.7), (1.2, -1.7), (-0.7, 2.3)):
        m.box(0.2, 0.5, 0.2).at(x, -0.45, z).paint("inkIndigo")
        m.box(0.24, 0.1, 0.24).at(x, -0.5, z).paint("crownGold")
    # The music, which is of course for four hands at sea.
    m.box(0.7, 0.42, 0.04).tilt(x=-16).at(-0.75, 1.0, 1.2).paint("inkIndigo")
    for x in (-0.92, -0.58):
        m.box(0.3, 0.34, 0.03).tilt(x=-16).at(x, 1.06, 1.17).paint("paintWhite")
    wheel(m, 0, 0.9, -1.25, 0.28)
