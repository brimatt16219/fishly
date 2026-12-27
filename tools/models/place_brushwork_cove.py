"""
Brushwork Cove (task 5.16): a crescent of chalk round a small cove, with five squares of string
to brush bones out of, a long table to lay them on, the scholar's shed, and the bones
themselves: four parts of four animals, each as a bone and as it was alive.

Its outlines are game data in packages/content/src/places/brushworkCove.json, round the
place's own middle; what stands where is in brushworkCove.ts beside it.
"""

import json
import math
import os

from insides import slab
from kit import grow, model
from townsfolk import FRONT, arm, beard, body, eyes, hair_cap, head_of, legs, skull, townsperson

_MAP = os.path.join(
    os.path.dirname(os.path.abspath(__file__)),
    "..", "..", "packages", "content", "src", "places", "brushworkCove.json",
)
with open(_MAP, encoding="utf-8") as _file:
    SHAPE = json.load(_file)

GROUP = "islet-brushwork-cove"
LAWN = 0.95
# For each animal: its bone, the shade of its bone, its back and its belly when it is alive.
BONE = ("ivoryLight", "dawnRust", "marrowBlue", "copperGreen")
SHADE = ("ivoryShade", "dawnRustDark", "marrowDeep", "verdigris")
BACK = ("clothTeal", "tentOrange", "clothPurple", "steamGreen")
BELLY = ("sparkAqua", "wheat", "blossomLight", "steamLime")


def here(name, variants=1, sits="ground"):
    return model(name, GROUP, variants=variants, sits=sits)


@here("isle-brushwork-cove", sits="water")
def isle_brushwork_cove(m, v):
    """The crescent: white chalk with bands of grey flint in its side, a trodden way round it, and a little salt grass at the rim."""
    land = [tuple(c) for c in SHAPE["land"]]
    m.land(m.uneven(grow(land, 3), 6, 0.6), -1.5, -6, 6).paint("deepSand")
    m.land(m.uneven(grow(land, 1.2), 4, 0.3), -0.2, -2.4, 1.4).paint("rockLight")
    slab(m, grow(land, 0.35), LAWN - 0.5, 1.4).paint("ivoryShade")
    slab(m, grow(land, 0.4), LAWN - 0.36, 0.12).paint("rockDark")
    slab(m, land, LAWN, 0.5).paint("dustWhite")
    slab(m, grow(land, -0.8), LAWN + 0.04, 0.1).paint("dustShade")
    way = [(-10.8, -9), (-11.4, -3), (-9.6, 3.4), (-5, 8.6), (0, 9.6), (5, 8.6), (9.6, 3.4), (11.4, -3), (10.8, -9)]
    for (ax, az), (bx, bz) in zip(way, way[1:]):
        n = max(2, round(math.hypot(bx - ax, bz - az) / 1.2))
        for i in range(n):
            t = i / n
            m.cylinder(m.between(0.7, 0.95), 0.03, 7).turn(i * 40).at(ax + (bx - ax) * t, LAWN + 0.04, az + (bz - az) * t).paint("dustWhite")
    for x, z in ((-17.4, 0.6), (-16.6, 7.4), (-10.2, 13), (10.4, 13), (16.4, 8.2), (17.8, 1), (-13, -11), (13, -11)):
        for k in range(3):
            m.pyramid(0.16, m.between(0.3, 0.55), 0.12).turn(k * 50).at(x + (k - 1) * 0.2, LAWN + 0.03, z + (k % 2) * 0.2).paint(m.pick(("wheat", "shoreDry", "bluffGrassSun")))
    for (ax, az), (bx, bz) in zip(land, land[1:] + land[:1]):
        for t in (0.25, 0.75):
            x, z = ax + (bx - ax) * t, az + (bz - az) * t
            if z > 13 and abs(x) < 5:
                continue
            m.rock(m.between(0.45, 0.85), 0.24).at(x * 1.02, -0.3, z * 1.02).paint(m.pick(("dustShade", "ivoryShade", "rockLight")))


@here("cove-square", variants=2)
def cove_square(m, v):
    """A square to brush in: four pegs, string between them at shin height, darker chalk inside, a brush and a pan."""
    m.stands()
    r = 1.3
    m.box(r * 2, 0.04, r * 2).paint("ivoryShade")
    for x, z in ((-r, -r), (r, -r), (r, r), (-r, r)):
        m.box(0.12, 0.44, 0.12).at(x, 0, z).paint("woodPale")
        m.box(0.14, 0.08, 0.14).at(x, 0.36, z).paint("paintRed")
    for s in (-r, r):
        m.box(r * 2, 0.04, 0.04).at(0, 0.28, s).paint("rope")
        m.box(0.04, 0.04, r * 2).at(s, 0.28, 0).paint("rope")
    side = 1 if v == 0 else -1
    m.box(0.1, 0.07, 0.5).turn(30).at(side * 1.7, 0.02, 0.8).paint("post")
    m.box(0.22, 0.09, 0.2).turn(30).at(side * 1.84, 0.02, 1.04).paint("wheat")
    m.box(0.42, 0.06, 0.34).turn(-20).at(side * 1.72, 0.02, 0.2).paint("paintBlue")


@here("cove-heap", variants=3, sits="free")
def cove_heap(m, v):
    """The chalk in a square: high, then lower, and at last with the end of a bone looking out of it."""
    high = (0.52, 0.34, 0.16)[v]
    m.lathe([(1.12, 0), (0.94, high * 0.55), (0.5, high), (0.04, high * 1.05)], 9).paint("cloudWhite")
    for i in range(5):
        a = i * 1.26 + v
        m.rock(0.16).at(0.86 * math.sin(a), 0.04, 0.86 * math.cos(a)).paint("dustShade")
    if v:
        m.cylinder(0.09, 0.5, 6).tilt(z=62).at(0.32, high * 0.8, 0.1).paint("ivoryDark")
    if v == 2:
        for z in (-0.07, 0.09):
            m.ball(0.13).at(-0.18, 0.4, 0.1 + z).paint("ivoryLight")


@here("cove-table")
def cove_table(m, v):
    """The long table: planks on trestles under a grey cloth, with four places marked on it in blue."""
    m.stands(7.8, 1.5)
    for x in (-3.3, -1.1, 1.1, 3.3):
        for z in (-0.5, 0.5):
            m.box(0.12, 0.8, 0.12).tilt(x=-8 if z > 0 else 8).at(x, 0, z).paint("post")
    m.box(7.8, 0.1, 1.56).at(0, 0.78, 0).paint("plank")
    m.box(7.5, 0.04, 1.36).at(0, 0.88, 0).paint("clothGrey")
    for x in (-1.9, 0, 1.9):
        m.box(0.07, 0.012, 1.2).at(x, 0.915, 0).paint("paintBlue")


@here("cove-bone", variants=16, sits="free")
def cove_bone(m, v):
    """A part of an animal as bones on the table. The head lies towards +x. Four of each: head, body, legs, tail."""
    slot, kind = divmod(v, 4)
    bone, shade = BONE[kind], SHADE[kind]
    y = 0.02
    if slot == 0:
        if kind == 0:
            for i in range(4):
                m.box(0.16, 0.16, 0.2).at(-0.7 + i * 0.26, y, 0.1 * math.sin(i * 1.4)).paint(bone if i % 2 else shade)
            m.box(0.5, 0.24, 0.32).at(0.5, y, 0.05).paint(bone)
        elif kind == 1:
            m.box(0.6, 0.3, 0.6).at(-0.4, y, 0).paint(bone)
            m.box(0.9, 0.16, 0.34).at(0.32, y, 0).paint(bone)
            for i in range(4):
                for z in (-0.2, 0.2):
                    m.pyramid(0.1, 0.16, 0.1).at(0.0 + i * 0.22, y, z).paint("ivoryLight")
        elif kind == 2:
            m.ball(0.42).scale(1.1, 0.7, 0.9).at(0, y + 0.1, 0).paint(bone)
            m.box(0.3, 0.16, 0.3).at(0.46, y, 0).paint(shade)
        else:
            m.box(0.6, 0.28, 0.44).at(0.24, y, 0).paint(bone)
            for i in range(5):
                a = math.radians(-70 + i * 35)
                m.box(0.16, 0.1, 0.62).turn(90 - math.degrees(a) + 90).at(-0.2 - 0.3 * math.cos(a), y, 0.4 * math.sin(a)).paint(shade if i % 2 else bone)
        for z in (-0.13, 0.13):
            m.box(0.12, 0.06, 0.1).at(0.34 if kind != 1 else -0.36, y + (0.24 if kind != 1 else 0.3), z).paint("voidBlack")
    elif slot == 1:
        m.box(1.6, 0.14, 0.14).at(0, y + 0.06, 0).paint(shade)
        n = (5, 4, 6, 5)[kind]
        for i in range(n):
            x = -0.66 + i * 1.32 / (n - 1)
            w = (0.5, 0.36, 0.62, 0.4)[kind] * (1 - 0.35 * abs(x))
            for s in (-1, 1):
                m.box(0.1, 0.1, w).turn(s * 14).at(x, y, s * w * 0.55).paint(bone)
            if kind == 3:
                m.box(0.08, 0.3, 0.06).at(x, y + 0.1, 0).paint(bone)
        if kind == 2:
            m.ball(0.55).scale(1.2, 0.4, 1).at(0, y + 0.06, 0).paint(bone)
    elif slot == 2:
        for x in (-0.42, 0.42):
            for s in (-1, 1):
                if kind == 0:
                    m.box(0.3, 0.08, 0.6).turn(s * 24).at(x, y, s * 0.36).paint(bone)
                    m.box(0.16, 0.1, 0.2).at(x, y, s * 0.1).paint(shade)
                else:
                    long = (0, 0.4, 0.3, 0.62)[kind]
                    thick = (0, 0.18, 0.26, 0.09)[kind]
                    m.box(thick, thick * 0.8, long).at(x, y, s * (0.1 + long / 2)).paint(bone)
                    m.box(thick * 1.7, 0.1, 0.16).at(x + 0.04, y, s * (0.14 + long)).paint(shade)
    else:
        n = (7, 6, 3, 8)[kind]
        for i in range(n):
            w = 0.26 * (1 - i / (n + 1)) + 0.05
            m.box(0.15, w * 0.7, w).at(0.7 - i * 0.2, y, 0.14 * math.sin(i * 0.9)).paint(shade if i % 2 else bone)
        if kind == 1:
            for i in range(4):
                m.pyramid(0.12, 0.2, 0.08).at(0.6 - i * 0.24, y + 0.16, 0).paint(bone)
        if kind == 2:
            m.ball(0.26).scale(1, 0.7, 1).at(-0.1, y + 0.08, 0).paint(bone)
        if kind == 3:
            m.box(0.44, 0.06, 0.66).turn(20).at(-0.86, y, 0).paint(shade)


@here("cove-part", variants=16, sits="free")
def cove_part(m, v):
    """The same part as it was alive, afloat. It looks to +z; 0 is the line of the water."""
    slot, kind = divmod(v, 4)
    back, belly = BACK[kind], BELLY[kind]
    if slot == 0:
        if kind == 0:
            for i in range(5):
                m.ball(0.34 - i * 0.02).at(0, 0.2 + i * 0.36, -0.4 + 0.3 * math.sin(i * 0.7)).paint(back)
            top, front, r = 2.0, 0.1, 0.4
        elif kind == 1:
            m.box(0.5, 0.2, 1.3).at(0, 0.3, 0.9).paint(back)
            m.box(0.46, 0.12, 1.2).at(0, 0.12, 0.86).paint(belly)
            for i in range(4):
                for x in (-0.24, 0.24):
                    m.pyramid(0.09, 0.14, 0.09).at(x, 0.22, 0.5 + i * 0.26).paint("ivoryLight")
            top, front, r = 0.42, 0.0, 0.48
        elif kind == 2:
            top, front, r = 0.5, 0.2, 0.62
        else:
            for i in range(7):
                a = -90 + i * 30
                b = math.radians(a)
                m.box(0.34, 0.95, 0.1).tilt(z=-a).at(0.2 * math.sin(b), 0.5 + 0.2 * math.cos(b), -0.2).paint("coralPink" if i % 2 else back)
            top, front, r = 0.5, 0.1, 0.46
        m.ball(r).scale(0.9, 0.85, 1.15).at(0, top - 0.1, front).paint(back)
        m.ball(r * 0.72).scale(0.9, 0.6, 1.2).at(0, top - 0.24, front + r * 0.55).paint(belly)
        for x in (-1, 1):
            m.ball(r * 0.3).at(x * r * 0.56, top + r * 0.42, front + r * 0.5).paint("sparkWhite")
            m.box(r * 0.26, r * 0.32, 0.08).at(x * r * 0.58, top + r * 0.3, front + r * 0.78).paint("eye")
    elif slot == 1:
        wide, high, long = ((0.78, 0.62, 1.4), (0.66, 0.5, 1.6), (1.1, 0.95, 1.25), (0.6, 0.7, 1.45))[kind]
        m.ball(1.0, 2).scale(wide, high, long).at(0, -high * 0.75, 0).paint(back)
        m.ball(0.95).scale(wide * 0.98, high * 0.7, long).at(0, -high * 0.95, 0.05).paint(belly)
        for i in range(5):
            z = -0.9 + i * 0.44
            y = high * (0.25 + math.sqrt(max(0, 1 - (z / long) ** 2)))
            if kind == 1:
                m.pyramid(0.24, 0.3, 0.26).at(0, y - 0.06, z).paint(belly)
            elif kind == 2:
                m.cylinder(0.24, 0.1, 6).at(0.34 * (-1) ** i, y - 0.1, z * 0.8).paint(belly)
            elif kind == 3:
                m.box(0.08, 0.6, 0.34).at(0, y - 0.1, z).paint("coralPink")
            else:
                m.ball(0.14).at(0.3 * (-1) ** i, y - 0.08, z).paint(belly)
    elif slot == 2:
        for z in (-0.7, 0.75):
            for s in (-1, 1):
                if kind == 0:
                    m.box(1.0, 0.1, 0.44).turn(s * 22).tilt(z=s * 12).at(s * 1.05, 0.05, z).paint(back)
                elif kind == 1:
                    m.cylinder(0.24, 0.5, 7).tilt(z=s * -70).at(s * 0.62, 0.1, z).paint(back)
                    m.box(0.42, 0.14, 0.42).at(s * 1.14, 0.06, z + 0.1).paint(belly)
                elif kind == 2:
                    m.ball(0.42).scale(1, 0.6, 0.8).at(s * 1.08, 0.04, z).paint(back)
                    for k in range(3):
                        m.box(0.1, 0.1, 0.12).at(s * 1.44, 0.04, z - 0.16 + k * 0.16).paint("ivoryLight")
                else:
                    m.box(0.12, 1.0, 0.12).tilt(z=s * -38).at(s * 0.56, 0.1, z).paint(back)
                    m.box(0.12, 0.9, 0.12).tilt(z=s * 160).at(s * 1.16, 0.86, z).paint(belly)
    else:
        n = (6, 6, 2, 7)[kind]
        for i in range(n):
            r = (0.42, 0.4, 0.5, 0.3)[kind] * (1 - i / (n + 1.5))
            m.ball(r).scale(1, 0.8, 1.2).at(0, 0.04 + (0.05 * i * i if kind == 3 else 0), -0.2 - i * 0.32).paint(back if i % 2 == 0 else belly)
            if kind == 1:
                m.pyramid(0.16, 0.26, 0.18).at(0, r * 0.7, -0.2 - i * 0.32).paint(belly)
        if kind == 0:
            m.box(1.1, 0.1, 0.5).at(0, 0.05, -2.2).paint(back)
        if kind == 3:
            m.box(0.1, 0.9, 0.7).at(0, 1.5, -2.3).paint("coralPink")


@here("cove-shed")
def cove_shed(m, v):
    """The scholar's shed: open in front, boards gone grey, shelves of small boxes, a lamp, and drawings on the wall."""
    m.stands(3.4, 2.4)
    m.box(3.3, 0.12, 2.3).paint("plankDark")
    m.box(3.3, 2.3, 0.12).at(0, 0.1, -1.1).paint("weedGrey")
    for x in (-1.6, 1.6):
        m.box(0.12, 2.3, 2.2).at(x, 0.1, 0).paint("wreckDeck")
        m.box(0.16, 2.4, 0.16).at(x, 0.1, 1.1).paint("woodPale")
    m.box(3.8, 0.12, 1.6).tilt(x=16).at(0, 2.5, 0.62).paint("clothTeal")
    m.box(3.8, 0.12, 1.5).tilt(x=-16).at(0, 2.5, -0.72).paint("clothNavy")
    for y in (0.7, 1.3, 1.9):
        m.box(3.0, 0.08, 0.5).at(0, y, -0.8).paint("woodPale")
        for i in range(5):
            m.box(0.4, 0.26, 0.36).at(-1.2 + i * 0.6, y + 0.08, -0.78).paint(m.pick(("crate", "paintBlue", "ivoryShade", "canvasRed")))
    m.box(1.1, 0.7, 0.6).at(-0.8, 0.1, 0.5).paint("boxWood")
    m.box(0.4, 0.03, 0.3).turn(12).at(-0.9, 0.8, 0.5).paint("paintWhite")
    m.box(0.16, 0.22, 0.16).at(-0.4, 0.8, 0.44).paint("lampYellow").use("lamp")
    for i, colour in enumerate(("paintWhite", "canvas", "paintWhite")):
        m.box(0.6, 0.46, 0.03).tilt(z=(-4, 3, -2)[i]).at(-0.9 + i * 0.9, 1.1 + (i % 2) * 0.3, -1.18).paint(colour)
        m.box(0.34, 0.08, 0.02).at(-0.9 + i * 0.9, 1.3 + (i % 2) * 0.3, -1.2).paint("inkIndigo")


@here("cove-spoons")
def cove_spoons(m, v):
    """Spoons stuck in the chalk in a row, the largest first, one of them bent, and a small flag with a sleeping face."""
    m.stands(2.4, 0.7)
    for i in range(7):
        x = -1.05 + i * 0.32
        tall = 0.8 - i * 0.06
        m.box(0.06, tall, 0.05).tilt(z=(34 if i == 4 else 4 * (-1) ** i)).at(x, 0, 0).paint("rockLight")
        m.ball(0.12).scale(0.9, 1.3, 0.4).at(x - (0.36 if i == 4 else 0.04 * (-1) ** i), tall + (-0.08 if i == 4 else 0.06), 0).paint("rockLight")
    m.box(0.05, 0.9, 0.05).at(1.2, 0, 0.2).paint("post")
    m.box(0.42, 0.3, 0.04).at(1.42, 0.6, 0.2).paint("paintRed").use("leaves")
    for x in (1.34, 1.52):
        m.box(0.1, 0.03, 0.02).at(x, 0.76, 0.23).paint("paintWhite")


@here("cove-crate")
def cove_crate(m, v):
    """A crate of straw with a rib too long for it, and a lantern on the corner."""
    m.stands(1.3, 1)
    m.box(1.2, 0.56, 0.9).paint("crate")
    m.box(1.06, 0.08, 0.76).at(0, 0.54, 0).paint("wheat")
    for y in (0.1, 0.38):
        m.box(1.26, 0.09, 0.96).at(0, y, 0).paint("crateDark")
    for i in range(6):
        a = i / 5 * 2.2 - 0.5
        m.box(0.12, 0.34, 0.12).tilt(z=-math.degrees(a)).at(0.75 * math.sin(a) - 0.2, 0.4 + 0.6 * math.cos(a) * 0.9, 0.1).paint("ivoryLight" if i % 2 else "ivoryShade")


@here("cove-chalk", variants=2)
def cove_chalk(m, v):
    """A stack of chalk that the wind has left standing, with flints in it, and half a shell as large as a wheel."""
    m.stands(1.6, 1.4)
    for i in range(4):
        r = 0.85 - i * 0.14
        m.cylinder(r, 0.5, 8, top=r * 0.92).turn(i * 23).at(0.08 * (-1) ** i, i * 0.48, 0).paint("dustWhite" if i % 2 else "cloudWhite")
        m.cylinder(r * 0.99, 0.08, 8).turn(i * 23).at(0.08 * (-1) ** i, i * 0.48 + 0.36, 0).paint("rockDark")
    if v:
        for i in range(9):
            a = i * 0.7
            r = 0.16 + i * 0.045
            m.ball(0.08 + i * 0.018).at(0.2 + r * math.sin(a), 0.62 + r * math.cos(a), 0.86).paint("dawnRust" if i % 2 else "wheat")


@here("cove-lamp")
def cove_lamp(m, v):
    """A lamp on three legs, to dig by: a bucket of tin with the light under it."""
    m.stands(0.5, 0.5)
    for i in range(3):
        a = i / 3 * math.tau
        m.box(0.07, 1.5, 0.07).tilt(x=-9 * math.cos(a), z=9 * math.sin(a)).at(0.24 * math.sin(a), 0, 0.24 * math.cos(a)).paint("post")
    m.cylinder(0.26, 0.26, 8, top=0.16).at(0, 1.56, 0).paint("steamDark")
    m.ball(0.17).at(0, 1.46, 0).paint("lantern").use("lamp")
    m.light(0, 1.5, 0)


# --- Its people --------------------------------------------------------------------------


@townsperson("sedgewick-thrimble")
def sedgewick_thrimble(m, v):
    """Sedgewick Thrimble: tall and bent, a coat the colour of chalk because of the chalk, many pockets, and a very small brush."""
    legs(m, "clothGrey", "bootLeather")
    body(m, "clothMustard", width=0.48)
    for x in (-0.2, 0.2):
        m.box(0.2, 0.96, 0.36).at(x, 0.2, -0.01).paint("coatWoolLight")
        for y in (0.34, 0.66):
            m.box(0.16, 0.16, 0.05).at(x, y, 0.18).paint("coatWoolDark")
    m.box(0.05, 0.22, 0.03).at(-0.2, 0.74, 0.21).paint("rockLight")
    arm(m, -1, "coatWoolLight", "skinLight", forward=20, bend=90, out=-6)
    hand = arm(m, 1, "coatWoolLight", "skinLight", forward=50, bend=50)
    with hand:
        m.box(0.05, 0.3, 0.05).at(0, -0.56, 0.02).paint("post")
        m.box(0.09, 0.12, 0.07).at(0, -0.66, 0.02).paint("wheat")


@head_of("sedgewick-thrimble")
def sedgewick_thrimble_head(m, v):
    skull(m, "skinLight")
    eyes(m, height=0.08)
    beard(m, "hairGrey", length=0.3)
    for x in (-0.27, 0.27):
        m.ball(0.12).at(x, 0.22, -0.04).paint("hairGrey")
    # Two pairs of glasses: one on, one up.
    for y in (0.27, 0.44):
        for x in (-0.12, 0.12):
            m.box(0.17, 0.03, 0.03).at(x, y + 0.08, FRONT + 0.02).paint("brass")
            m.box(0.17, 0.03, 0.03).at(x, y - 0.05, FRONT + 0.02).paint("brass")


@townsperson("tilda-thrimble")
def tilda_thrimble(m, v):
    """Tilda Thrimble: eight years old, dungarees with chalk on both knees, and a bone in each hand held up like horns."""
    legs(m, "canvasBlue", "paintRed", hip=0.36, leg=0.17)
    body(m, "wallYellow", width=0.42, depth=0.27, hip=0.36, height=0.48)
    m.box(0.32, 0.34, 0.04).at(0, 0.38, 0.14).paint("canvasBlue")
    for x in (-0.12, 0.12):
        m.box(0.06, 0.48, 0.3).at(x, 0.36, 0).paint("canvasBlue")
        m.box(0.13, 0.1, 0.03).at(x * 0.9, 0.16, 0.12).paint("cloudWhite")
    for side in (-1, 1):
        hand = arm(m, side, "wallYellow", "skinTan", width=0.42, thick=0.12, neck=0.84, forward=130, out=16, bend=20)
        with hand:
            m.cylinder(0.05, 0.36, 6).at(0, -0.62, 0.02).paint("ivoryLight")
            m.ball(0.08).at(0, -0.62, 0.02).paint("ivoryLight")


@head_of("tilda-thrimble")
def tilda_thrimble_head(m, v):
    skull(m, "skinTan")
    eyes(m, height=0.11)
    hair_cap(m, "hairBrown", back=0.26)
    for x in (-0.32, 0.32):
        m.ball(0.14).at(x, 0.32, -0.08).paint("hairBrown")
        m.box(0.08, 0.08, 0.08).at(x * 0.86, 0.32, -0.04).paint("paintRed")
    m.box(0.2, 0.05, 0.03).at(0, 0.09, FRONT).paint("inkRed")
    m.box(0.08, 0.05, 0.03).at(0.15, 0.17, FRONT).paint("cloudWhite")
