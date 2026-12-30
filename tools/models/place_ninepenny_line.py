"""
The Ninepenny Line (task 5.17): a rock at sea with a railway round it on trestles, where
paint was dug, a colour to a level. The outlines and rails are in
packages/content/src/places/ninepennyLine.json and insides/ninepennyInsides.json, and
what stands where in the files beside them. First what is out of doors, then the car,
then the three levels, then its guard.
"""

import json
import math
import os

from insides import THICK, Room, within
from kit import grow, model
from townsfolk import FRONT, HEAD, HIP, arm, body, eyes, hair_cap, head_of, legs, skull, townsperson

_MAP = os.path.join(
    os.path.dirname(os.path.abspath(__file__)),
    "..", "..", "packages", "content", "src", "places", "ninepennyLine.json",
)
with open(_MAP, encoding="utf-8") as _file:
    SHAPE = json.load(_file)

GROUP = "islet-ninepenny-line"
INSIDE = "inside-ninepenny"
FILE = "ninepennyInsides.json"
LAWN = 0.95
BLUE, YELLOW, RED = "inkIndigo", "crownGold", "canvasRed"


def here(name, variants=1, sits="ground"):
    return model(name, GROUP, variants=variants, sits=sits)


def rails(m, path, y, every=0.9, wide=0.42, sleeper="plankDark"):
    """Two rails along a way, and a sleeper about every metre."""
    far = 0.0
    for i in range(len(path) - 1):
        (ax, az), (bx, bz) = path[i], path[i + 1]
        long = math.hypot(bx - ax, bz - az)
        turn = math.degrees(math.atan2(bx - ax, bz - az))
        with m.group() as piece:
            for side in (-wide, wide):
                m.box(0.09, 0.12, long + 0.12).at(side, 0.05, 0).paint("iron")
            if far <= 0:
                m.box(1.5, 0.1, 0.3).at(0, -0.04, 0).paint(sleeper)
                far += every
        far -= long
        piece.turn(turn).at((ax + bx) / 2, y, (az + bz) / 2)


@here("isle-ninepenny-line", sits="water")
def platform(m, v):
    """The platform before the rock: brick under pale stone since the harbour grew round it, with a brass edge that one is to stand behind."""
    land = [tuple(c) for c in SHAPE["platform"]]
    m.land(m.uneven(grow(land, 4), 6, 0.6), -1.9, -6, 4).paint("seabedDeep")
    m.land(grow(land, 0.4), LAWN - 0.3, -1.9, 0.6).paint("kilnBrick")
    m.land(grow(land, 0.05), LAWN, LAWN - 0.4, 0.1).paint("ivoryLight")
    for i in range(12):
        for j in range(4):
            x, z = -12.1 + i * 2.2, 14.8 + j * 1.6
            if all(within(land, x + dx, z + dz) for dx in (-0.9, 0.9) for dz in (-0.6, 0.6)):
                m.box(2.0, 0.06, 1.4).at(x, LAWN - 0.02, z).paint(("ivoryWarm", "ivoryWarm", "rustStone", "ruinTop")[(i * 5 + j * 3) % 4])
    m.box(18, 0.05, 0.3).at(0, LAWN + 0.03, 13.9).paint("brass")


@here("isle-ninepenny-line-rock", sits="water")
def rock(m, v):
    """The rock: dug in three belts, blue at the foot, then yellow, then red, with two dark mouths for the rails and a chimney."""
    stack = [tuple(c) for c in SHAPE["stack"]]
    m.land(m.uneven(grow(stack, 4.5), 5, 0.8), -2.0, -6.5, 4).paint("seabedDeep")
    m.land(m.uneven(grow(stack, 0.7), 4, 0.5), -0.1, -2.1, 1.4).paint("rockDark")
    for i, (top, foot, off, colour) in enumerate((
        (1.2, -0.4, 0.3, "rock"), (3.0, 1.0, 0.0, "clothNavy"), (3.5, 2.8, 0.2, "paintBlue"), (5.4, 3.3, -0.7, "bootLeatherLight"), (5.9, 5.2, -0.4, "crownGold"),
        (7.7, 5.7, -1.4, "foundryBrick"), (8.2, 7.5, -1.1, "canvasRed"), (9.4, 8.0, -2.2, "rockDark"), (9.75, 9.2, -2.0, "grass"),
    )):
        m.land(m.uneven(grow(stack, off), 3.4, 0.28), top, foot, 0.22).paint(colour)
    # Where the rails go in, and where they come out.
    for path, end in ((SHAPE["out"], -1), (SHAPE["back"], 0)):
        x, z = path[end]
        a = math.atan2(x, z)
        with m.group() as mouth:
            m.box(3.0, 3.3, 5.0).at(0, 0, -2.6).paint("rockDark")
            m.box(2.2, 2.7, 0.2).at(0, 0, 0.0).paint("voidBlack")
            for side in (-1.25, 1.25):
                m.box(0.34, 3.0, 0.4).at(side, 0, 0.1).paint("plankDark")
            m.box(3.2, 0.36, 0.5).at(0, 2.8, 0.1).paint("plank")
            m.box(0.3, 0.3, 0.24).at(0, 2.45, 0.3).paint("lantern").use("lamp")
        # It looks along the rails, not at the sea.
        (px, pz) = path[end - 1] if end == -1 else path[1]
        mouth.turn(math.degrees(math.atan2(px - x, pz - z))).at(x, 0.95, z)
        # And a shoulder of rock joins it to the stack.
        m.rock(2.6, 0.2).at(x * 0.82, 1.4, z * 0.82).paint("rock")
    m.box(1.3, 3.2, 1.3).at(-1.6, 9.4, -1).paint("foundryBrick")
    m.box(1.6, 0.35, 1.6).at(-1.6, 12.4, -1).paint("foundryBrickDark")
    # A wheel house, for the bucket that took the paint up.
    for x in (1.2, 3.4):
        m.box(0.24, 3.4, 0.24).tilt(z=6 if x < 2 else -6).at(x, 9.5, 0.6).paint("plankDark")
    m.cylinder(0.95, 0.2, 12).tilt(x=90).at(2.3, 12.6, 0.5).paint("iron")
    m.cylinder(0.6, 0.24, 12).tilt(x=90).at(2.3, 12.6, 0.48).paint("paintBlue")
    for i in range(9):
        a = i * 1.31
        r = 9.3
        m.lathe([(0.24, 0), (0.42, -1.4 - 0.5 * (i % 3)), (0.1, -2.2 - 0.5 * (i % 3))], 5).at(r * 0.97 * math.sin(a), 3.4 + 2.2 * (i % 2), r * 0.97 * math.cos(a)).paint(("paintBlue", "crownGoldLight")[i % 2])


@here("isle-ninepenny-line-rails", sits="water")
def trestle(m, v):
    """The rails outside, on trestles that stand in the sea."""
    for path in (SHAPE["out"], SHAPE["back"]):
        rails(m, [tuple(p) for p in path], SHAPE["y"])
        for i in range(2, len(path) - 1, 3):
            x, z = path[i]
            if z > 11.6 and abs(x) < 6:
                continue
            (ax, az), (bx, bz) = path[i - 1], path[i + 1]
            with m.group() as leg:
                for side in (-1, 1):
                    m.box(0.22, 4.2, 0.22).tilt(z=side * 9).at(side * 1.0, -3.3, 0).paint("clothNavy")
                m.box(1.9, 0.2, 0.24).at(0, 0.72, 0).paint("brass")
                m.box(2.3, 0.14, 0.14).tilt(z=14).at(0.25, -0.5, 0.16).paint("clothNavy")
            leg.turn(math.degrees(math.atan2(bx - ax, bz - az))).at(x, 0, z)


@here("nl-booth")
def booth(m, v):
    """The booth: brick and brass now, with a shelf, a slot for ninepence, and a list of colours that are out."""
    m.box(2.0, 1.1, 1.4).paint("kilnBrick")
    m.box(2.2, 0.12, 1.7).at(0, 1.1, 0.1).paint("brass")
    for x in (-0.92, 0.92):
        m.box(0.14, 1.2, 0.14).at(x, 1.2, 0.5).paint("clothNavy")
    m.box(2.0, 1.2, 0.12).at(0, 1.2, -0.62).paint("rustStoneDark")
    m.prism(2.2, 0.8, 2.5).turn(90).at(0, 2.4, 0).paint("copperGreen")
    m.box(0.8, 0.6, 0.06).at(0, 1.6, -0.52).paint("paintWhite")
    for i, colour in enumerate(("paintBlue", "crownGold", "canvasRed")):
        m.box(0.12, 0.1, 0.03).at(-0.26, 2.02 - i * 0.17, -0.48).paint(colour)
        m.box(0.4, 0.04, 0.03).at(0.08, 2.05 - i * 0.17, -0.48).paint("eye")
    m.box(0.3, 0.05, 0.03).at(0.5, 0.8, 0.72).paint("eye")
    m.lathe([(0.12, 0), (0.12, 0.05), (0.05, 0.14), (0.0, 0.16)], 7).at(-0.6, 1.22, 0.5).paint("brass")
    m.stands(2.1, 1.6)


@here("nl-sign")
def sign(m, v):
    """THE NINEPENNY LINE, in a grey that somebody has gone over with a rag; and one coin, painted out."""
    for x in (-1.1, 1.1):
        m.box(0.14, 2.1, 0.14).at(x, 0, 0).paint("post")
    m.box(2.7, 0.9, 0.12).at(0, 1.2, 0.05).paint("ashDark")
    m.box(2.5, 0.7, 0.05).at(0, 1.3, 0.12).paint("paintWhite")
    for y, w in ((1.74, 1.5), (1.56, 1.2)):
        m.box(w, 0.08, 0.03).at(-0.3, y, 0.16).paint("eye")
    m.cylinder(0.22, 0.03, 10).tilt(x=90).at(0.84, 1.64, 0.15).paint("clothGrey")
    m.box(0.5, 0.08, 0.03).tilt(z=20).at(0.84, 1.6, 0.18).paint("canvasRed")
    m.stands(2.5, 0.3)


@here("nl-bench")
def bench(m, v):
    """A bench for whoever waits for the next. Most of its paint has come off on people."""
    for x in (-0.8, 0.8):
        m.box(0.14, 0.45, 0.5).at(x, 0, 0).paint("iron")
        m.box(0.1, 0.6, 0.1).tilt(x=-10).at(x, 0.4, -0.24).paint("iron")
    for i in range(3):
        m.box(2.1, 0.07, 0.15).at(0, 0.45, -0.17 + i * 0.17).paint(("clothGrey", "ashLight", "clothGrey")[i])
    for i in range(2):
        m.box(2.1, 0.15, 0.06).at(0, 0.66 + i * 0.2, -0.32 - i * 0.03).paint(("ashLight", "clothGrey")[i])
    m.stands(2.1, 0.7)


@here("nl-pots")
def pots(m, v):
    """The crates that the last shift left, chalked all over, and three empty pots, each with its colour round the rim."""
    for x, y, turn in ((-0.5, 0, 8), (0.5, 0, -6), (0.0, 0.7, 20)):
        m.box(0.84, 0.7, 0.8).turn(turn).at(x, y, 0).paint("crate" if y else "crateDark")
    for i in range(4):
        m.box(0.5 - 0.08 * (i % 2), 0.04, 0.02).at(0.0, 1.22 - i * 0.12, 0.44).paint("paintWhite")
    for i, colour in enumerate(("paintBlue", "crownGold", "canvasRed")):
        m.cylinder(0.17, 0.26, 8, top=0.19).at(-0.7 + i * 0.6, 0.7 if i != 1 else 1.4, 0.1 + 0.1 * i).paint("iron")
        m.cylinder(0.2, 0.05, 8).at(-0.7 + i * 0.6, 0.95 if i != 1 else 1.65, 0.1 + 0.1 * i).paint(colour)
    m.stands(1.9, 0.9)


@model("line-mine-car", "islet-lines", sits="ground")
def car(m, v):
    """A car of the line, grey: four wheels, low sides, two benches, a brake and a lamp. Its floor is half a metre over the rails."""
    m.box(1.5, 0.16, 3.0).at(0, 0.36, 0).paint("plankDark")
    m.box(1.3, 0.04, 2.8).at(0, 0.49, 0).paint("plank")
    for side in (-1, 1):
        m.box(0.1, 0.36, 3.1).at(side * 0.78, 0.44, 0).paint("clothGrey")
        m.box(0.16, 0.07, 3.2).at(side * 0.78, 0.8, 0).paint("ashLight")
        for z in (-0.95, 0.95):
            m.cylinder(0.3, 0.12, 10).tilt(z=90).at(side * 0.56 + 0.06, 0.285, z).paint("iron")
            m.cylinder(0.12, 0.16, 6).tilt(z=90).at(side * 0.56 + 0.08, 0.3, z).paint("clothGrey")
    for z, h in ((1.56, 0.62), (-1.56, 0.46)):
        m.box(1.66, h, 0.12).at(0, 0.44, z).paint("clothGrey")
        m.box(1.76, 0.08, 0.18).at(0, 0.44 + h, z).paint("ashLight")
    for z in (-1.28, 0.02):
        m.box(1.4, 0.09, 0.34).at(0, 0.82, z).paint("woodPale")
    m.box(0.36, 0.4, 0.26).at(0, 1.1, 1.6).paint("iron")
    m.cylinder(0.14, 0.1, 8).tilt(x=90).at(0, 1.3, 1.72).paint("lantern").use("lamp")
    m.box(0.07, 0.9, 0.07).tilt(x=-18).at(0.86, 0.6, 0.4).paint("iron")
    m.ball(0.1).at(0.86, 1.5, 0.12).paint("canvasRed")
    m.light(0, 1.3, 1.7)


@model("nl-hook", "islet-ninepenny-line", sits="ground")
def hook(m, v):
    """A post with an arm out over the way. What hangs from it is `nl-pot`, which the page takes away once somebody has it."""
    m.box(0.18, 2.75, 0.18).paint("post")
    m.box(0.14, 0.14, 1.5).at(0, 2.6, 0.62).paint("plankDark")
    m.box(0.1, 0.9, 0.1).tilt(x=42).at(0, 1.95, 0.05).paint("plank")
    m.box(0.05, 0.3, 0.05).at(0, 2.32, 1.24).paint("iron")
    m.box(0.05, 0.05, 0.2).at(0, 2.3, 1.32).paint("iron")
    m.stands(0, 0)


@model("nl-pot", "islet-lines", variants=4, sits="free")
def pot(m, v):
    """A pot of paint by its handle, with what ran down its side. 0 is blue, 1 yellow, 2 red and 3 white."""
    colour = ("paintBlue", "sunGold", "canvasRed", "paintWhite")[v]
    m.cylinder(0.22, 0.36, 9, top=0.25).at(0, -0.62, 0).paint("ashLight")
    m.cylinder(0.27, 0.07, 9).at(0, -0.28, 0).paint(colour)
    for i in range(5):
        a = i / 5 * math.tau
        m.box(0.1, 0.14 + 0.05 * ((i * 2) % 4), 0.05).turn(math.degrees(a)).at(0.24 * math.sin(a), -0.4 - 0.05 * ((i * 2) % 4), 0.24 * math.cos(a)).paint(colour)
    for x in (-0.2, 0.2):
        m.box(0.03, 0.28, 0.03).tilt(z=(38 if x < 0 else -38) * -1).at(x, -0.24, 0).paint("iron")


# --- The levels ---------------------------------------------------------------------

#: Rock from its shade to its light, the seam in it, the floor.
STONE = {
    "blue": ("nightDeep", "clothNavy", "inkIndigo", "paintBlue", "fishBlue"),
    "yellow": ("bootLeatherDark", "bootLeather", "crownGoldDark", "crownGold", "crownGoldLight"),
    "red": ("wreckTar", "foundryBrickDark", "foundryBrick", "canvasRed", "coralRed"),
}


def digging(key, room):
    deep, dark, main, seam, light = STONE[key]
    path = [tuple(p) for p in room.shape["ways"]["path"]]

    def lay(m, _, outline, y, free):
        """Trodden rubble, spilt colour, and the rails; over the water they go on a low trestle."""
        for i in range(90):
            x, z = m.between(-19, 19), m.between(-12, 12)
            r = m.between(0.5, 1.5)
            if not all(free(x + dx * r, z + dz * r) and within(outline, x + dx * r, z + dz * r) for dx in (-1, 0, 1) for dz in (-1, 0, 1)):
                continue
            spots = [(x + r * math.sin(k / 6 * math.tau), z + r * math.cos(k / 6 * math.tau)) for k in range(6)]
            m.land(spots, y + 0.01 * (i % 3), y - 0.08).paint((dark, main, dark, seam)[i % 4])
        rails(m, path, 0.62)
        for i in range(1, len(path) - 1, 3):
            x, z = path[i]
            if room.covered(x, z):
                for side in (-0.6, 0.6):
                    m.box(0.2, 1.55, 0.2).at(x, -1.0, z + side).paint("post")
                m.box(0.24, 0.16, 1.7).at(x, 0.46, z).paint("plankDark")

    def face(m, long, high, edge):
        """Dug rock, a seam of what they came for from end to end, and black where the rails go through."""
        wide = long + THICK * 0.8
        m.box(wide, high, THICK).at(0, 0, -THICK / 2).paint(deep)
        n = max(2, round(long / 2.6))
        ends = [p for p in (path[0], path[-1]) if math.hypot(p[0] - edge.x, 0) < 1]
        for i in range(n):
            x = -long / 2 + (i + 0.5) * long / n
            h = high * (0.62 + 0.34 * ((i * 5) % 7) / 6)
            m.box(long / n * 0.95, h, 0.4 + 0.24 * (i % 3)).tilt(z=(i % 5 - 2) * 1.4).at(x, -0.1, 0.1).paint((dark, main)[i % 2])
            m.box(long / n * 0.98, 0.5 + 0.2 * (i % 2), 0.14).tilt(z=(i % 5 - 2) * 2.4).at(x, 1.5 + 0.35 * ((i * 3) % 4), 0.42 + 0.12 * (i % 3)).paint((seam, light)[i % 3 == 0])
        for px, pz in ends:
            at = (edge.z - pz) if edge.x > 0 else (pz - edge.z)
            m.box(2.8, 3.1, 1.1).at(at, 0, 0.1).paint("voidBlack")
            for side in (-1.5, 1.5):
                m.box(0.34, 3.2, 0.5).at(at + side, 0, 0.5).paint("plankDark")
            m.box(3.7, 0.38, 0.6).at(at, 3.1, 0.5).paint("plank")

    room.floor(lay, stub=dark, under=deep, rim=main)
    room.walls(face)


for _key in STONE:
    digging(_key, Room(FILE, "mine-" + _key, INSIDE))


def within_mine(name, variants=1, sits="ground"):
    return model(name, INSIDE, variants=variants, sits=sits)


@within_mine("nl-seam", variants=3)
def seam(m, v):
    """A heap of what they dug, with the light of it on its edges. 0 is blue, 1 yellow and 2 red."""
    _, dark, main, bright, light = STONE[("blue", "yellow", "red")[v]]
    for i, (x, z, r) in enumerate(((0, 0, 1.0), (1.1, 0.3, 0.7), (-0.9, 0.4, 0.75), (0.3, 0.9, 0.5), (-0.3, -0.8, 0.6))):
        m.rock(r, 0.2).at(x, -0.08 * r, z).paint((main, bright, dark, light, bright)[i])
    for i in range(4):
        m.box(0.2, 0.2, 0.2).turn(i * 33).tilt(z=20).at(-1.2 + i * 0.8, 0.05, 1.3 - 0.2 * (i % 2)).paint(light)
    m.stands(2.6, 2.0)


@within_mine("nl-props")
def props(m, v):
    """Two props and a beam. They say that it creaks when the car is late."""
    for x in (-1.5, 1.5):
        m.box(0.3, 4.2, 0.3).at(x, 0, 0).paint("plankDark")
        m.box(0.2, 1.3, 0.2).tilt(z=45 if x > 0 else -45).at(x * 0.95, 3.1, 0).paint("plank")
    m.box(4.0, 0.34, 0.4).at(0, 4.2, 0).paint("plank")
    m.stands(0.3, 0.3, -1.5, 0)
    m.stands(0.3, 0.3, 1.5, 0)


@within_mine("nl-tub", variants=3)
def tub(m, v):
    """A tub on its side, and what was in it."""
    colour = ("paintBlue", "sunGold", "canvasRed")[v]
    m.lathe([(0.6, 0), (0.72, 0.9), (0.62, 0.9), (0.5, 0.1)], 9).tilt(z=78).at(0.5, 0.65, 0).paint("clothGrey")
    m.lathe([(1.0, 0), (0.7, 0.1), (0.2, 0.14)], 8).scale(1.2, 1, 0.8).at(-0.9, 0, 0).paint(colour)
    m.box(0.09, 1.1, 0.09).tilt(x=66).at(0.2, 0.1, -0.7).paint("woodPale")
    m.stands(1.8, 1.2)


@within_mine("nl-lamp")
def lamp(m, v):
    """A miner's lamp on an iron, lit by nobody in particular, and a helmet hung under it."""
    m.box(0.14, 1.9, 0.14).paint("iron")
    m.box(0.12, 0.1, 0.6).at(0, 1.86, 0.2).paint("iron")
    m.box(0.3, 0.38, 0.3).at(0, 1.4, 0.44).paint("lantern").use("lamp")
    m.box(0.38, 0.08, 0.38).at(0, 1.78, 0.44).paint("brass")
    m.lathe([(0.24, 0), (0.22, 0.1), (0.12, 0.2), (0, 0.23)], 8).tilt(x=70).at(0, 0.9, 0.08).paint("paintWhite")
    m.light(0, 1.6, 0.5)
    m.stands(0.3, 0.3)


@within_mine("nl-door")
def door(m, v):
    """A blue door, with a brass knob and a mat. It is only painted on, and beautifully."""
    m.box(1.3, 2.3, 0.06).at(0, 0, 0.62).paint("paintWhite")
    m.box(1.06, 2.14, 0.06).at(0, 0, 0.66).paint("paintBlue")
    for y in (0.3, 1.2):
        for x in (-0.24, 0.24):
            m.box(0.34, 0.66, 0.04).at(x, y, 0.69).paint("roofBlue")
    m.ball(0.07).at(0.4, 1.06, 0.74).paint("brass")
    m.box(1.2, 0.05, 0.6).at(0, 0, 1.0).paint("canvasRed")
    m.stands(0, 0)


# --- Who is there --------------------------------------------------------------------


@townsperson("bernard-points")
def bernard(m, v):
    """Bernard Points: a uniform with every button, grey as the line is, a flag under each arm and paint on both cuffs."""
    legs(m, "clothGrey", "bootLeatherDark")
    body(m, "rockDark", width=0.52, depth=0.32, belt="bootLeatherDark")
    for i in range(4):
        m.box(0.05, 0.05, 0.03).at(0, 0.62 + i * 0.12, 0.17).paint("brass")
    for x in (-0.24, 0.24):
        m.box(0.14, 0.05, 0.24).at(x, 1.05, 0).paint("brass")
    m.lathe([(0.02, 0), (0.05, 0.02), (0.05, 0.06)], 6).at(0.14, 0.86, 0.19).paint("brass")
    hand = arm(m, 1, "rockDark", "skinDark", forward=60, bend=70)
    with hand:
        m.box(0.04, 0.8, 0.04).at(0, -0.6, 0.04).paint("woodPale")
        m.box(0.42, 0.3, 0.03).at(0.2, -0.02, 0.04).paint("palmLeaf")
    arm(m, -1, "rockDark", "skinDark", forward=10, bend=20)
    m.box(0.13, 0.1, 0.13).at(-0.32, 0.5, 0.1).paint("paintBlue")
    m.box(0.08, 0.1, 0.05).at(0.1, 0.4, 0.17).paint("sunGold")


@head_of("bernard-points")
def bernard_head(m, v):
    skull(m, "skinDark")
    eyes(m)
    hair_cap(m, "hairGrey", height=0.1, back=0.3)
    m.box(0.3, 0.08, 0.07).at(0, 0.1, FRONT + 0.01).paint("hairGrey")
    m.lathe([(0.27, 0), (0.27, 0.12), (0.33, 0.2), (0.3, 0.26), (0, 0.27)], 10).at(0, HEAD - 0.08, 0).paint("clothGrey")
    m.lathe([(0.28, 0), (0.28, 0.06)], 10).at(0, HEAD - 0.06, 0).paint("canvasRed")
    m.box(0.36, 0.05, 0.2).tilt(x=12).at(0, HEAD - 0.08, 0.3).paint("eye")
    m.box(0.1, 0.1, 0.04).at(0, HEAD + 0.05, 0.31).paint("brass")
