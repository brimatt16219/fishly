"""
The Upturned Glass (tasks 5.103 and 5.123.4): a god's hourglass, broken, on its side in
the sea, with a desert in it. The outlines are in
packages/content/src/places/upturnedGlass.json, and what stands where in upturnedGlass.ts
beside it. The page draws the sand itself, what it lays bare, the slab and the wheels.
What is under the neck is in inside_glass_works.py.
"""

import json
import math
import os

from insides import slab
from kit import grow, model
from townsfolk import FRONT, HEAD, arm, body, eyes, hair_cap, head_of, legs, skull, townsperson

_MAP = os.path.join(
    os.path.dirname(os.path.abspath(__file__)),
    "..", "..", "packages", "content", "src", "places", "upturnedGlass.json",
)
with open(_MAP, encoding="utf-8") as _file:
    SHAPE = json.load(_file)

GROUP = "islet-upturned-glass"
#: The height of the ground, as everywhere (maps/rows.ts).
LAWN = 0.95


def here(name, variants=1, sits="ground"):
    return model(name, GROUP, variants=variants, sits=sits)


def corners(key):
    return [tuple(c) for c in SHAPE[key]]


def oval(x, z, r, deep=0.6, sides=9):
    return [(x + r * math.sin(i / sides * math.tau), z + r * deep * math.cos(i / sides * math.tau)) for i in range(sides)]


@here("isle-upturned-glass", sits="water")
def isle(m, v):
    """Sand in the shape of what it ran out of, with three hollows: two where it runs, and one of clear water."""
    land = corners("land")
    pans = [corners("west"), corners("east")]
    neck = corners("neck")
    m.land(m.uneven(grow(land, 4), 7, 0.8), -1.7, -6, 5).paint("seabedDeep")
    m.land(m.uneven(grow(land, 1.4), 5, 0.4), -0.2, -2.6, 1.8).paint("sand")
    holes = [*pans, neck]
    slab(m, grow(land, 0.2), LAWN, 0.7, holes).paint("sand")
    # A lip of glass round each pan, and stone round the water.
    for outline, colour, wide in ((pans[0], "glassPale", 0.34), (pans[1], "glassPale", 0.34), (neck, "ivory", 0.5)):
        out = grow(outline, wide)
        count = len(outline)
        for i in range(count):
            j = (i + 1) % count
            m.loft([
                [
                    (outline[k][0], LAWN - 1.55, outline[k][1]),
                    (outline[k][0], LAWN + 0.09, outline[k][1]),
                    (out[k][0], LAWN + 0.05, out[k][1]),
                    (out[k][0], LAWN - 1.55, out[k][1]),
                ]
                for k in (i, j)
            ]).paint(colour)
    # The bottom of the water in the neck, a hand above the sand that the whole isle stands on.
    slab(m, grow(neck, 0.1), LAWN - 1.05, 0.1).paint("poolTurquoise")
    # Ripples that the wind has laid, paler than what they lie on.
    for x, z, r in ((-22.6, 5.2, 1.9), (-6.6, 9.6, 1.6), (7.4, 9.2, 2), (22.4, 4.4, 1.8), (-22.2, -8.6, 1.6), (21.8, -8.8, 1.7), (3.6, -11.6, 1.3)):
        for step in range(3):
            m.land(oval(x, z + step * 0.72, r - step * 0.3, 0.14, 8), LAWN + 0.05, LAWN - 0.1, 0.08).paint("lagoonSand")


@here("hour-end", sits="free")
def hour_end(m, v):
    """One end of the glass: a round of dark wood as high as a house, half in the sand, with a brass rim."""
    deep = 0.95
    with m.group() as wheel:
        m.cylinder(5.3, 0.9, 16).paint("nightIceDark")
        m.cylinder(4.5, 0.28, 16).at(0, 0.86, 0).paint("ivoryLight")
        m.lathe([(4.2, 0), (4.2, 0.34), (3.7, 0.34), (3.7, 0)], 16).at(0, 0.86, 0).paint("crownGold")
        m.lathe([(5.42, 0.2), (5.42, 0.62), (5.2, 0.62), (5.2, 0.2)], 16).paint("crownGold")
    wheel.tilt(z=-90).at(-0.4, 5.3 - deep, 0)
    # Where its three posts have broken off.
    for a in (20, 140, 260):
        y, z = 5.3 - deep + 4.75 * math.cos(math.radians(a)), 4.75 * math.sin(math.radians(a))
        if y < 0.4:
            continue
        with m.group() as stump:
            m.cylinder(0.34, 0.9, 7, top=0.22).paint("ivoryCool")
        stump.tilt(z=-90).at(0.4, y, z)
    m.land(oval(0.6, 0, 2.1, 2.5, 10), 0.26, -0.4, 0.7).paint("lagoonSand")
    m.stands(1.8, 10.6)


@here("hour-shell", variants=2, sits="free")
def hour_shell(m, v):
    """What is left of a bulb: a broken wall of thick glass that leans in over its sand, green where it is thick."""
    sides = 9
    tall = ((2.2, 3.9, 5.1, 4.4, 5.6, 4.9, 3.1, 3.6, 1.6), (1.5, 3.3, 4.6, 5.5, 4.2, 5.2, 4.4, 2.6, 2.0))[v]

    def spot(i, up, r):
        a = math.radians(-52 + 104 * i / sides)
        lean = 1 - 0.034 * up * up / 2
        return (8.4 * r * lean * math.sin(a), up, 5.6 - 5.6 * r * lean * math.cos(a) * 1.02)

    for i in range(sides):
        top = tall[i]
        nxt = tall[(i + 1) % sides] if i + 1 < sides else top - 0.8
        rows = ((0, 0), (top * 0.5, nxt * 0.5), (top, (top + nxt) / 2))
        for k, colour in ((0, "glassGreen"), (1, "glassPale")):
            (a0, b0), (a1, b1) = rows[k], rows[k + 1]
            m.loft([
                [spot(i, a0, 1), spot(i, a0, 1.045), spot(i + 1, b0, 1.045), spot(i + 1, b0, 1)],
                [spot(i, a1, 1), spot(i, a1, 1.045), spot(i + 1, b1, 1.045), spot(i + 1, b1, 1)],
            ]).paint(colour if (i + k) % 3 else "glassWhite")
        # The broken edge catches the light.
        m.box(0.12, 0.12, 0.3).at(*spot(i + 0.5, (top + (top + nxt) / 2) / 2 - 0.08, 1.02)).paint("glassWhite").use("glow")
    for x, z in ((-5.2, 3.1), (4.6, 2.5), (6.6, 4.4)):
        m.pyramid(0.7, 0.8, 0.5).tilt(x=24).at(x, -0.1, z - 1.6).paint("glassPale")
    m.stands(13, 1.5, 0, 0.9)


@here("hour-post")
def hour_post(m, v):
    """One of the posts that held the two ends apart. It lies where it fell, half under the sand."""
    with m.group() as post:
        m.lathe([(0.3, 0), (0.42, 0.3), (0.26, 0.7), (0.4, 1.9), (0.4, 2.5), (0.26, 3.7), (0.42, 4.1), (0.3, 4.4)], 8).paint("ivoryLight")
        for y in (0.62, 2.12, 3.66):
            m.cylinder(0.44, 0.16, 8).at(0, y, 0).paint("crownGold")
    post.tilt(x=90).at(0, 0.25, -2.2)
    m.land(oval(0, 0.4, 0.95, 1.7, 9), 0.14, -0.18, 0.3).paint("lagoonSand")
    m.stands(0.9, 4.2)


@here("hour-lamp")
def hour_lamp(m, v):
    """A lamp in a very small hourglass."""
    m.cylinder(0.3, 0.12, 8).paint("nightIceDark")
    m.cylinder(0.08, 1.7, 6).at(0, 0.12, 0).paint("crownGold")
    m.cylinder(0.24, 0.08, 8).at(0, 1.8, 0).paint("nightIceDark")
    m.lathe([(0.17, 0), (0.18, 0.12), (0.05, 0.27), (0.18, 0.42), (0.17, 0.54)], 8).at(0, 1.88, 0).paint("lantern").use("lamp")
    m.cylinder(0.24, 0.08, 8).at(0, 2.42, 0).paint("nightIceDark")
    m.light(0, 2.15, 0)


@here("hour-sign")
def hour_sign(m, v):
    """A board that needs no words: the sun over the left half, the moon over the right, and a hook in the sand."""
    for x in (-0.85, 0.85):
        m.box(0.13, 1.4, 0.13).at(x, 0, 0).paint("nightIceDark")
    m.box(2.2, 1.1, 0.1).at(0, 0.66, 0.02).paint("ivoryLight")
    m.box(2.04, 0.94, 0.04).at(0, 0.74, 0.08).paint("paintWhite")
    # The glass on its side: two bulbs and a neck, and what runs in them.
    for x in (-0.52, 0.52):
        m.box(0.7, 0.34, 0.03).at(x, 0.84, 0.11).paint("sand")
        m.box(0.76, 0.05, 0.03).at(x, 0.8, 0.12).paint("glassGreen")
        m.box(0.76, 0.05, 0.03).at(x, 1.16, 0.12).paint("glassGreen")
    m.box(0.3, 0.14, 0.03).at(0, 0.93, 0.115).paint("paintBlue")
    m.box(0.22, 0.22, 0.04).at(-0.52, 1.36, 0.1).paint("lampYellow")
    m.box(0.3, 0.08, 0.035).at(-0.52, 1.43, 0.1).paint("lampYellow")
    m.box(0.08, 0.3, 0.035).at(-0.52, 1.32, 0.1).paint("lampYellow")
    m.box(0.2, 0.24, 0.04).at(0.52, 1.35, 0.1).paint("clothNavy")
    m.box(0.12, 0.14, 0.02).at(0.57, 1.42, 0.125).paint("paintWhite")
    # A line with a hook, on both halves alike.
    for x in (-0.52, 0.52):
        m.box(0.03, 0.26, 0.03).at(x + 0.12, 0.96, 0.135).paint("paintRed")
        m.box(0.13, 0.03, 0.03).at(x + 0.07, 0.94, 0.135).paint("paintRed")
    m.stands(2.0, 0.4)


@here("hour-slab-frame")
def hour_slab_frame(m, v):
    """The way under the neck: two posts and a lintel of old stone, and the dark steps that the slab lies over."""
    for side in (-1, 1):
        m.box(0.8, 2.9, 1.3).at(side * 1.75, -0.1, 0).paint("ivory")
        m.box(0.96, 0.3, 1.46).at(side * 1.75, 2.7, 0).paint("ivoryDark")
        m.box(0.96, 0.36, 1.46).at(side * 1.75, -0.1, 0).paint("ivoryDark")
        # The groove that it runs in, bright from use that it has not had.
        m.box(0.1, 2.6, 0.24).at(side * 1.32, 0, 0.2).paint("crownGold")
    m.box(4.7, 0.7, 1.5).at(0, 3.0, 0).paint("ivory")
    m.box(4.9, 0.2, 1.7).at(0, 3.66, 0).paint("ivoryDark")
    # Over the door a small glass, the right way up.
    m.box(0.62, 0.08, 0.06).at(0, 3.12, 0.78).paint("crownGold")
    m.box(0.62, 0.08, 0.06).at(0, 3.52, 0.78).paint("crownGold")
    m.pyramid(0.46, 0.18, 0.05).at(0, 3.2, 0.78).paint("lampYellow")
    m.box(2.7, 2.9, 0.3).at(0, -0.1, -0.5).paint("blackSand")
    for i in range(3):
        m.box(2.5, 0.12, 0.3).at(0, 0.02 - i * 0.02, 0.36 - i * 0.28).paint(("ivoryDark", "nightIceDark", "nightIce")[i])
    m.stands(4.5, 1.4)


@here("hour-slab", sits="free")
def hour_slab(m, v):
    """The slab itself, which the page lifts: one stone, with a hand cut into it on the left and one on the right."""
    m.box(2.56, 2.72, 0.28).paint("ivory")
    m.box(2.2, 2.3, 0.06).at(0, 0.2, 0.15).paint("ivoryDark")
    for side in (-1, 1):
        x = side * 0.6
        m.box(0.36, 0.34, 0.05).at(x, 1.1, 0.19).paint("lagoonSand")
        for i in range(4):
            m.box(0.07, 0.26, 0.05).at(x - 0.14 + i * 0.093, 1.44, 0.19).paint("lagoonSand")
        m.box(0.2, 0.08, 0.05).at(x - side * 0.26, 1.2, 0.19).paint("lagoonSand")
    m.box(0.06, 1.9, 0.05).at(0, 0.4, 0.19).paint("crownGold")


@here("hour-stand")
def hour_stand(m, v):
    """What a wheel turns on: a post of stone with an axle, and a chain that goes off under the sand."""
    m.box(0.5, 1.2, 0.44).at(0, 0, -0.3).paint("ivoryDark")
    m.box(0.62, 0.16, 0.56).at(0, 0, -0.3).paint("nightIceDark")
    m.box(0.62, 0.14, 0.56).at(0, 1.16, -0.3).paint("ivory")
    with m.group() as axle:
        m.cylinder(0.09, 0.4, 7).paint("crownGold")
    axle.tilt(x=90).at(0, 0.98, -0.1)
    for i in range(3):
        m.box(0.12, 0.08, 0.12).turn(45 * (i % 2)).at(0.44 + i * 0.16, 0.0, -0.3).paint("iron")
    m.stands(0.6, 0.6, 0, -0.3)


@here("hour-wheel", sits="free")
def hour_wheel(m, v):
    """The wheel, round its own middle, so that the page can turn it: eight spokes, and one of them red to count by."""
    with m.group() as wheel:
        m.lathe([(0.62, -0.06), (0.74, -0.06), (0.74, 0.06), (0.62, 0.06), (0.62, -0.06)], 12).paint("ivoryLight")
        m.cylinder(0.15, 0.2, 8).at(0, -0.1, 0).paint("crownGold")
    wheel.tilt(x=90)
    for i in range(4):
        with m.group() as spoke:
            m.box(0.08, 1.86, 0.08).at(0, -0.93, 0).paint("nightIceDark")
        spoke.tilt(z=45 * i)
    m.box(0.13, 0.28, 0.13).at(0, 0.72, 0).paint("paintRed")


@here("hour-ruin", variants=2, sits="free")
def hour_ruin(m, v):
    """What lies bare while the sand is still: the top of a tower, or a table that somebody had laid."""
    if v == 0:
        m.cylinder(1.25, 1.5, 9, top=1.15).at(0, -0.3, 0).paint("ivory")
        for i in range(6):
            a = i / 6 * math.tau
            m.box(0.42, 0.42, 0.34).turn(math.degrees(a)).at(1.05 * math.sin(a), 1.16, 1.05 * math.cos(a)).paint("ivoryDark")
        m.box(0.5, 0.7, 0.2).at(0.1, 0.2, 1.1).paint("blackSand")
        m.box(0.66, 0.12, 0.24).at(0.1, 0.9, 1.12).paint("ivoryDark")
        with m.group() as pole:
            m.box(0.07, 1.6, 0.07).paint("nightIceDark")
            m.box(0.6, 0.34, 0.04).at(0.32, 1.2, 0).paint("clothTeal")
        pole.tilt(z=-14).at(-0.4, 1.1, 0)
    else:
        with m.group() as table:
            m.box(2.2, 0.12, 1.2).at(0, 0.78, 0).paint("ivoryLight")
            for x in (-0.9, 0.9):
                for z in (-0.45, 0.45):
                    m.box(0.12, 0.8, 0.12).at(x, 0, z).paint("nightIceDark")
            for x in (-0.55, 0.45):
                m.cylinder(0.2, 0.04, 9).at(x, 0.9, 0.1).paint("paintWhite")
                m.cylinder(0.09, 0.14, 7).at(x + 0.32, 0.9, -0.12).paint("paintBlue")
            m.cylinder(0.05, 0.3, 6).at(-0.04, 0.9, -0.2).paint("crownGold")
        table.tilt(z=9).at(0, -0.2, 0)
        m.box(0.5, 0.5, 0.5).turn(28).at(1.7, -0.24, 0.5).paint("nightIceDark")
        for i in range(5):
            m.rock(0.2 + 0.05 * (i % 2)).at(-1.6 + i * 0.5, -0.1, 1 + 0.2 * (i % 2)).paint("ivory")


# --- Who is there ---------------------------------------------------------------------


@townsperson("lowri")
def lowri(m, v):
    """Lowri Spill: a wide straw hat, sleeves rolled up, bare feet, and a rake over her shoulder in place of a net."""
    legs(m, "canvas", "skinTan", leg=0.18)
    body(m, "lagoonSand", width=0.52, depth=0.32, belt="clothTeal")
    m.box(0.56, 0.34, 0.36).at(0, 0.4, 0).paint("clothTeal")
    m.box(0.2, 0.2, 0.1).at(0.2, 0.5, 0.2).paint("canvas")
    arm(m, -1, "lagoonSand", "skinTan", width=0.52, forward=12, bend=20)
    hand = arm(m, 1, "lagoonSand", "skinTan", width=0.52, forward=30, bend=70)
    with hand:
        m.box(0.05, 1.7, 0.05).at(0, -1.0, 0.06).paint("ivoryCool")
        m.box(0.6, 0.06, 0.06).at(0, 0.7, 0.06).paint("nightIceDark")
        for i in range(5):
            m.box(0.04, 0.16, 0.04).at(-0.26 + i * 0.13, 0.76, 0.06).paint("nightIceDark")


@head_of("lowri")
def lowri_head(m, v):
    skull(m, "skinTan")
    eyes(m)
    hair_cap(m, "hairDark", height=0.1, back=0.42)
    m.lathe([(0.56, 0), (0.56, 0.04), (0.4, 0.1), (0.32, 0.3), (0, 0.34)], 11).at(0, HEAD - 0.02, 0).paint("ivoryCool")
    m.lathe([(0.41, 0), (0.38, 0.08)], 11).at(0, HEAD + 0.06, 0).paint("clothTeal")
    m.box(0.2, 0.04, 0.03).at(0, 0.1, FRONT).paint("blush")


@townsperson("emrys")
def emrys(m, v):
    """Emrys Verge: thin and patient, a long brown coat with a watch chain, one arm in a sling and a lamp in the other hand."""
    legs(m, "bootLeatherDark", "nightIceDark", leg=0.17)
    body(m, "bootLeather", width=0.48, depth=0.3)
    m.box(0.54, 0.62, 0.36).at(0, 0.24, 0).paint("bootLeather")
    m.box(0.16, 0.6, 0.04).at(0, 0.62, 0.17).paint("paintWhite")
    for i in range(3):
        m.box(0.07, 0.04, 0.03).at(0.07 + i * 0.07, 0.72 - (i % 2) * 0.03, 0.19).paint("crownGold")
    arm(m, -1, "bootLeather", "skinLight", width=0.48, forward=34, bend=78)
    m.box(0.44, 0.14, 0.12).at(-0.08, 0.74, 0.24).paint("paintWhite")
    hand = arm(m, 1, "bootLeather", "skinLight", width=0.48, forward=30, bend=50)
    with hand:
        m.box(0.2, 0.26, 0.2).at(0, -0.62, 0.05).paint("lantern").use("lamp")
        m.box(0.24, 0.05, 0.24).at(0, -0.36, 0.05).paint("crownGold")
        m.box(0.24, 0.05, 0.24).at(0, -0.65, 0.05).paint("crownGold")


@head_of("emrys")
def emrys_head(m, v):
    skull(m, "skinLight")
    eyes(m, height=0.08)
    hair_cap(m, "hairGrey", height=0.06, back=0.24)
    # A flat cap, and a moustache that has had a lot of time.
    m.box(0.52, 0.1, 0.5).at(0, HEAD - 0.02, 0).paint("clothMustard")
    m.box(0.4, 0.04, 0.16).at(0, HEAD - 0.03, FRONT + 0.04).paint("clothMustard")
    m.box(0.34, 0.07, 0.05).at(0, 0.13, FRONT + 0.01).paint("hairGrey")
    for side in (-1, 1):
        m.box(0.06, 0.12, 0.05).at(side * 0.17, 0.06, FRONT + 0.01).paint("hairGrey")
