"""
The Lie-Down of Lanternquay (task 5.52), from inside: one low room with twenty small beds
sawn out of crates, tubs and a drawer, and the twenty tired animals that come to lie in
them, one from every hunt. The outline is in packages/content/src/insides/lieDown.json, and
what stands where in lieDown.ts beside it. Slate blue all over, and one warm lamp.

An animal is `tired-<hunt>`. Its origin is the middle of its mattress, its face is to the
front, +z, and its eyes are shut or very nearly. The page draws it for whoever it followed
home (`apps/client/src/shelter/ShelterShow.ts`), and has it breathe.
"""

import math

from insides import Room, boards, model, plain

GROUP = "inside-lie-down"


def here(name, variants=1, sits="ground"):
    return model(name, GROUP, variants=variants, sits=sits)


room = Room("lieDown.json", "lie-down", GROUP)
room.floor(boards(("stormPlankDark", "plankDark", "stormPlankDark", "post"), wide=0.5), stub="stormSlateDark", under="post")
room.walls(plain("stormSlateLight", "stormSlate", "stormPlank", foot_high=0.9))

#: How high the mattress of a bed lies.
BED = 0.42
SHEETS = ("paintWhite", "ivoryLight", "canvas", "paintWhite")


def pillow(m, colour, x=0.0, z=-0.52, wide=0.62):
    m.box(wide, 0.13, 0.28).at(x, BED - 0.02, z).paint(colour).bevel(0.03)


@here("lie-bed", 4)
def rest_bed(m, v):
    """A crate, a tub, a drawer or a sledge, each sawn down for somebody small, with a label on its foot."""
    if v == 0:
        m.box(1.06, 0.34, 1.46).paint("crateDark")
        for y in (0.04, 0.2):
            m.box(1.1, 0.11, 1.5).at(0, y, 0).paint("crate")
    elif v == 1:
        m.lathe([(0.6, 0), (0.66, 0.4)], 10).scale(0.86, 1, 1.14).paint("barrel")
        for y in (0.07, 0.27):
            m.lathe([(0.65, y), (0.665, y + 0.06)], 10).scale(0.86, 1, 1.14).paint("iron")
    elif v == 2:
        m.box(1.04, 0.36, 1.44).paint("clothTeal")
        m.box(1.1, 0.3, 0.07).at(0, 0.03, 0.74).paint("woodPale")
        for x in (-0.28, 0.28):
            m.box(0.16, 0.06, 0.06).at(x, 0.1, 0.79).paint("brass")
    else:
        for x in (-0.42, 0.42):
            m.box(0.08, 0.1, 1.6).at(x, 0, 0).paint("trunk")
            m.box(0.07, 0.24, 0.07).at(x, 0.08, 0.5).paint("trunk")
            m.box(0.07, 0.24, 0.07).at(x, 0.08, -0.5).paint("trunk")
        m.box(1.04, 0.1, 1.46).at(0, 0.28, 0).paint("canvasRed")
    m.box(0.92, 0.12, 1.3).at(0, BED - 0.13, 0).paint(SHEETS[v])
    m.box(0.95, 0.12, 0.42).at(0, BED - 0.12, 0.46).paint(("blanketBlue", "clothMustard", "canvasBlue", "feltRed")[v])
    pillow(m, SHEETS[(v + 1) % 4])
    # The label, on a string.
    m.box(0.3, 0.17, 0.03).tilt(x=-14).at(0.2, 0.09, 0.81).paint("canvas")
    m.box(0.2, 0.025, 0.035).tilt(x=-14).at(0.2, 0.17, 0.805).paint("inkIndigo")


@here("lie-bucket")
def rest_bucket(m, v):
    """A bucket that is kept full, with a ladle, on a folded blanket."""
    m.box(0.8, 0.1, 0.66).paint("blanketBlueLight")
    m.lathe([(0.2, 0.1), (0.28, 0.54)], 9).paint("iron")
    m.lathe([(0.29, 0.5), (0.29, 0.57)], 9).paint("fishSilver")
    m.cylinder(0.25, 0.02, 9).at(0, 0.55, 0).paint("poolTurquoise")
    m.box(0.04, 0.5, 0.04).tilt(z=24).at(0.12, 0.5, 0).paint("trunk")


@here("lie-lamp", sits="free")
def rest_lamp(m, v):
    """One lamp, turned low, on a chain from the beam, over the way in."""
    m.box(0.04, 0.7, 0.04).at(0, 2.46, 0).paint("iron")
    m.pyramid(0.46, 0.18, 0.46).at(0, 2.3, 0).paint("brass")
    m.box(0.3, 0.3, 0.3).at(0, 2.0, 0).paint("lantern").use("lamp")
    m.box(0.36, 0.05, 0.36).at(0, 1.96, 0).paint("brass")
    m.light(0, 2.0, 0)
    m.stands(0.0)


@here("lie-list", sits="wall")
def rest_list(m, v):
    """The list of who is in: a door laid on its side, whitewashed, with twenty lines on it."""
    m.box(1.9, 1.2, 0.07).at(0, 1.0, 0.04).paint("stormPlank")
    m.box(1.72, 1.02, 0.03).at(0, 1.09, 0.08).paint("ivoryLight")
    for i in range(20):
        x, y = (-0.44 if i < 10 else 0.4), 2.0 - (i % 10) * 0.095
        m.box(0.52 + (i * 7 % 4) * 0.05, 0.03, 0.02).at(x, y, 0.095).paint("inkIndigo")
        m.box(0.05, 0.05, 0.02).at(x - 0.38, y - 0.01, 0.095).paint(("canvasRed", "clothTeal")[i % 2])
    m.box(0.04, 0.3, 0.04).at(0.9, 0.98, 0.12).paint("canvasRed")


@here("lie-nets", sits="wall")
def rest_nets(m, v):
    """What the shed was for: two nets on pegs, and a row of floats that nobody has the heart to rattle."""
    m.box(11.0, 0.12, 0.12).at(0, 2.5, 0.08).paint("post")
    for x in (-4.0, 3.2):
        for i in range(5):
            m.box(0.06, 1.1 - abs(i - 2) * 0.22, 0.05).at(x + (i - 2) * 0.36, 1.45 + abs(i - 2) * 0.2, 0.1).paint("net")
        for y in (1.8, 2.1, 2.35):
            m.box(1.5 - (2.35 - y) * 0.8, 0.05, 0.05).at(x, y, 0.1).paint("net")
    for i in range(7):
        m.ball(0.13, 1).at(-1.7 + i * 0.5, 2.1 - abs(i - 3) * 0.07, 0.16).paint(("canvasRed", "ivoryLight", "clothTeal")[i % 3])


# --- The twenty -------------------------------------------------------------------------


def tired(hunt):
    return here("tired-" + hunt)


def shut(m, x, y, z, wide=0.07, colour="eye"):
    """Two eyes, shut."""
    for s in (-1, 1):
        m.box(wide, 0.022, 0.025).at(s * x, y, z).paint(colour)


def cheeks(m, x, y, z, size=0.05):
    for s in (-1, 1):
        m.box(size, size * 0.6, 0.02).at(s * x, y, z).paint("blush")


@tired("long-lantern")
def lamp_eel(m, v):
    """A lamp eel curled round itself, its light almost out."""
    for i in range(9):
        a = i * 0.72
        r = 0.36 - i * 0.012
        m.ball(0.13 - i * 0.007, 1).at(math.sin(a) * r, -0.02, math.cos(a) * r - 0.08).paint(("clothTeal", "shoreBlueDark")[i % 2])
    m.ball(0.19, 1).scale(1, 0.85, 1.1).at(0.06, 0.02, 0.3).paint("clothTeal")
    m.box(0.03, 0.2, 0.03).tilt(x=30).at(0.06, 0.3, 0.32).paint("clothTeal")
    m.ball(0.06, 1).at(0.06, 0.42, 0.45).paint("lantern").use("lamp")
    for s in (-1, 1):
        m.box(0.07, 0.02, 0.025).at(0.06 + s * 0.08, 0.18, 0.5).paint("eye")


@tired("old-douse")
def puffin(m, v):
    """A puffin sitting up against the pillow, a book open on its feet, its chin on its chest."""
    m.ball(0.22, 1).scale(1, 1.15, 0.9).at(0, 0, -0.18).paint("voidBlack")
    m.ball(0.17, 1).scale(1, 1.2, 0.6).at(0, 0.02, -0.03).paint("paintWhite")
    m.ball(0.15, 1).at(0, 0.38, -0.1).paint("voidBlack")
    m.box(0.22, 0.17, 0.06).at(0, 0.41, 0.02).paint("paintWhite")
    shut(m, 0.07, 0.52, 0.055, 0.05)
    m.box(0.1, 0.12, 0.13).tilt(x=16).at(0, 0.38, 0.09).paint("coralOrange")
    m.box(0.11, 0.06, 0.05).tilt(x=16).at(0, 0.42, 0.06).paint("sunGold")
    for s in (-1, 1):
        m.box(0.12, 0.04, 0.16).at(s * 0.1, 0, 0.12).paint("coralOrange")
        m.box(0.24, 0.03, 0.3).tilt(z=s * 12).at(s * 0.12, 0.07, 0.34).paint("paintWhite")
        for k in range(3):
            m.box(0.15, 0.012, 0.025).tilt(z=s * 12).at(s * 0.12, 0.101, 0.27 + k * 0.07).paint("inkIndigo")
    m.box(0.5, 0.025, 0.34).at(0, 0.02, 0.34).paint("canvasRed")


@tired("odd-guest")
def octopus(m, v):
    """A small octopus poured out flat, a hat still on, two arms over the side."""
    m.ball(0.24, 1).scale(1.1, 0.95, 1).at(0, 0.02, -0.12).paint("coralMagenta")
    for i in range(8):
        a = math.radians(-84 + i * 24)
        for k in range(3):
            thick = 0.13 - k * 0.028
            m.box(thick, thick * 0.8, 0.15).turn(math.degrees(a)).at(math.sin(a) * (0.26 + k * 0.12), -0.02, -0.1 + math.cos(a) * (0.24 + k * 0.12)).paint(("coralMagenta", "coralPink")[k % 2])
    shut(m, 0.09, 0.2, 0.125, 0.08)
    cheeks(m, 0.15, 0.13, 0.12)
    m.cylinder(0.2, 0.03, 9).at(0, 0.42, -0.14).paint("clothNavy")
    m.cylinder(0.13, 0.15, 9).at(0, 0.44, -0.14).paint("clothNavy")
    m.cylinder(0.137, 0.04, 9).at(0, 0.455, -0.14).paint("canvasRed")


@tired("hum-below")
def porpoise(m, v):
    """A porpoise on its front, longer than the bed, with a scarf round its throat."""
    m.loft([
        [(-0.05, 0.1, -0.72), (0.05, 0.1, -0.72), (0.05, 0.16, -0.72), (-0.05, 0.16, -0.72)],
        [(-0.17, 0, -0.35), (0.17, 0, -0.35), (0.14, 0.27, -0.35), (-0.14, 0.27, -0.35)],
        [(-0.23, 0, 0.05), (0.23, 0, 0.05), (0.17, 0.36, 0.05), (-0.17, 0.36, 0.05)],
        [(-0.18, 0.01, 0.38), (0.18, 0.01, 0.38), (0.13, 0.29, 0.38), (-0.13, 0.29, 0.38)],
        [(-0.08, 0.04, 0.56), (0.08, 0.04, 0.56), (0.06, 0.14, 0.56), (-0.06, 0.14, 0.56)],
    ]).paint("stormSlateLight")
    m.box(0.48, 0.05, 0.2).at(0, 0.1, -0.76).paint("stormSlate")
    m.pyramid(0.07, 0.17, 0.24).at(0, 0.33, -0.06).paint("stormSlate")
    for s in (-1, 1):
        m.box(0.24, 0.05, 0.15).tilt(z=s * -14).at(s * 0.3, 0, 0.16).paint("stormSlate")
        m.box(0.03, 0.02, 0.09).at(s * 0.155, 0.18, 0.42).paint("eye")
    m.loft([
        [(-0.24, -0.01, 0.17), (0.24, -0.01, 0.17), (0.18, 0.38, 0.17), (-0.18, 0.38, 0.17)],
        [(-0.23, -0.01, 0.29), (0.23, -0.01, 0.29), (0.17, 0.36, 0.29), (-0.17, 0.36, 0.29)],
    ]).paint("feltRed")
    m.box(0.12, 0.05, 0.3).at(0.27, 0, 0.36).paint("feltRed")


@tired("stairgoer")
def snail(m, v):
    """A water snail with a small flight of steps worn into its shell."""
    m.box(0.26, 0.1, 0.86).at(0, 0, 0.02).paint("fenMossSun").bevel(0.03)
    m.ball(0.14, 1).scale(1, 0.9, 1).at(0, 0.02, 0.42).paint("fenMossSun")
    shut(m, 0.06, 0.12, 0.555, 0.05)
    for s in (-1, 1):
        m.box(0.03, 0.12, 0.03).tilt(z=s * -24, x=-20).at(s * 0.07, 0.2, 0.42).paint("fenMossSun")
    m.cylinder(0.31, 0.26, 11).tilt(z=90).at(0.13, 0.36, -0.12).paint("coralOrange")
    m.cylinder(0.2, 0.32, 11).tilt(z=90).at(0.16, 0.38, -0.12).paint("coralYellow")
    m.cylinder(0.09, 0.36, 9).tilt(z=90).at(0.18, 0.4, -0.12).paint("coralOrange")
    for k in range(3):
        m.box(0.2, 0.07, 0.1).at(0, 0.6 - k * 0.09, 0.02 + k * 0.08).paint("ivoryLight")


@tired("yawnshell")
def otter(m, v):
    """An otter on its back, paws on its chest, in the very middle of a yawn."""
    m.ball(0.23, 1).scale(1, 0.75, 1.9).at(0, -0.02, 0.02).paint("bootLeather")
    m.ball(0.17, 1).scale(1, 0.6, 1.8).at(0, 0.11, 0.05).paint("bootLeatherLight")
    m.ball(0.17, 1).scale(1.05, 0.95, 1).at(0, 0.04, -0.42).paint("bootLeather")
    m.ball(0.1, 1).scale(1.1, 0.8, 1).at(0, 0.2, -0.32).paint("woodPale")
    m.box(0.09, 0.05, 0.08).at(0, 0.3, -0.3).paint("inkRed")
    m.box(0.06, 0.04, 0.05).at(0, 0.32, -0.41).paint("eye")
    for s in (-1, 1):
        m.box(0.06, 0.03, 0.025).at(s * 0.1, 0.32, -0.44).paint("eye")
        m.box(0.07, 0.07, 0.05).at(s * 0.17, 0.2, -0.5).paint("bootLeatherDark")
        m.box(0.08, 0.08, 0.2).turn(s * -30).at(s * 0.12, 0.23, -0.04).paint("bootLeatherDark")
        m.box(0.12, 0.05, 0.16).at(s * 0.11, 0.12, 0.46).paint("bootLeatherDark")
    m.box(0.14, 0.07, 0.4).turn(16).at(0.08, 0, 0.62).paint("bootLeatherDark")


@tired("bailiff")
def clam(m, v):
    """A clam that is shut, with a label tied through its hinge."""
    for up in (0, 1):
        m.loft([
            [(math.sin(a) * r, 0.17 + (h if up else -h * 0.9), 0.06 + math.cos(a) * r * 0.85) for a in [i * math.tau / 10 for i in range(10)]]
            for r, h in ((0.42, 0.012), (0.36, 0.1), (0.16, 0.19))
        ]).paint("ivoryDark" if up else "ivoryShade")
    for i in range(5):
        a = math.radians(-56 + i * 28)
        m.box(0.05, 0.03, 0.3).turn(math.degrees(a)).tilt(x=22).at(math.sin(a) * 0.26, 0.24, 0.06 + math.cos(a) * 0.22).paint("ivoryLight")
    shut(m, 0.1, 0.23, 0.43, 0.08)
    m.box(0.02, 0.02, 0.3).turn(40).at(-0.3, 0.2, 0.32).paint("inkRed")
    m.box(0.2, 0.025, 0.28).turn(24).at(-0.38, 0.02, 0.5).paint("canvas")
    m.box(0.12, 0.012, 0.03).turn(24).at(-0.38, 0.046, 0.48).paint("inkRed")
    m.box(0.12, 0.012, 0.03).turn(24).at(-0.36, 0.046, 0.55).paint("inkIndigo")


@tired("nobodys-ship")
def pelican(m, v):
    """A pelican with its bill laid along its front like a drawer that will not shut."""
    m.ball(0.27, 1).scale(1.05, 0.85, 1.2).at(0, 0, -0.16).paint("ivoryLight")
    for s in (-1, 1):
        m.box(0.08, 0.2, 0.46).at(s * 0.27, 0.12, -0.2).tilt(x=8).paint("ivoryShade")
        m.box(0.07, 0.05, 0.2).at(s * 0.27, 0.12, -0.46).paint("voidBlack")
    m.cylinder(0.08, 0.3, 7).tilt(x=14).at(0, 0.3, 0.02).paint("ivoryLight")
    m.ball(0.12, 1).at(0, 0.5, 0.08).paint("ivoryLight")
    shut(m, 0.085, 0.62, 0.185, 0.05)
    m.box(0.11, 0.05, 0.5).tilt(x=38).at(0, 0.38, 0.34).paint("coralYellow")
    m.loft([
        [(-0.05, 0.5, 0.16), (0.05, 0.5, 0.16), (0.05, 0.55, 0.17), (-0.05, 0.55, 0.17)],
        [(-0.09, 0.24, 0.26), (0.09, 0.24, 0.26), (0.07, 0.42, 0.34), (-0.07, 0.42, 0.34)],
        [(-0.02, 0.2, 0.54), (0.02, 0.2, 0.54), (0.02, 0.23, 0.56), (-0.02, 0.23, 0.56)],
    ]).paint("coralOrange")


@tired("ash-flight")
def ray(m, v):
    """A ray lying flat, its left half grey stone."""
    for s, top, spot in ((-1, "emberMid", "sunGold"), (1, "ashDark", "ashLight")):
        m.loft([
            [(0, 0.0, -0.5), (0, 0.04, -0.5), (0, 0.04, -0.49), (0, 0, -0.49)],
            [(0, 0, -0.18), (0, 0.18, -0.18), (s * 0.5, 0.04, -0.12), (s * 0.5, 0, -0.12)],
            [(0, 0, 0.14), (0, 0.22, 0.14), (s * 0.56, 0.05, 0.04), (s * 0.56, 0, 0.04)],
            [(0, 0, 0.46), (0, 0.06, 0.46), (s * 0.1, 0.05, 0.42), (s * 0.1, 0, 0.42)],
        ]).paint(top)
        for x, z in ((0.16, -0.06), (0.32, 0.02), (0.22, 0.14)):
            m.box(0.07, 0.03, 0.07).turn(45).at(s * x, 0.17 - x * 0.16, z).paint(spot)
        m.box(0.09, 0.05, 0.05).at(s * 0.09, 0.16, 0.28).paint(top)
        m.box(0.08, 0.02, 0.025).at(s * 0.09, 0.175, 0.31).paint("eye")
    m.box(0.05, 0.05, 0.4).turn(14).at(-0.05, 0, -0.62).paint("ashDark")


@tired("house-that-left")
def mat_crab(m, v):
    """A crab flat on a doormat, one claw through its corner."""
    m.box(0.84, 0.05, 0.6).at(0, -0.01, 0.1).paint("thatch")
    for z in (-0.16, 0.36):
        m.box(0.84, 0.055, 0.05).at(0, -0.01, z).paint("canvasRed")
    m.ball(0.25, 1).scale(1.15, 0.7, 0.85).at(0, 0.02, 0.02).paint("coralRed")
    m.ball(0.16, 1).scale(1.3, 0.5, 0.8).at(0, 0.22, -0.02).paint("coralOrange")
    for s in (-1, 1):
        m.box(0.03, 0.09, 0.03).at(s * 0.08, 0.28, 0.17).paint("coralRed")
        m.box(0.08, 0.05, 0.05).at(s * 0.08, 0.35, 0.17).paint("coralRed")
        m.box(0.08, 0.018, 0.02).at(s * 0.08, 0.36, 0.2).paint("eye")
        for k in range(3):
            m.box(0.24, 0.05, 0.05).turn(s * (k * 22 - 22)).at(s * 0.36, 0.03, -0.12 + k * 0.11).paint("coralRed")
        m.ball(0.1, 1).scale(1, 0.7, 1.3).at(s * 0.26, 0.03, 0.33).paint("coralRed")
        m.box(0.06, 0.05, 0.12).turn(s * -18).at(s * 0.24, 0.06, 0.46).paint("coralOrange")


@tired("the-quarrel")
def sea_horse(m, v):
    """A sea horse propped on the pillow, a bandage round its neck, looking neither way."""
    for i, (x, y, z, r) in enumerate(((0, 0.06, 0.34, 0.05), (0, 0.04, 0.24, 0.07), (0, 0.06, 0.1, 0.1), (0, 0.13, -0.04, 0.13), (0, 0.26, -0.14, 0.13))):
        m.ball(r, 1).at(x, y - r * 0.6, z).paint(("coralYellow", "sunGold")[i % 2])
    m.cylinder(0.085, 0.24, 7).at(0, 0.38, -0.16).paint("coralYellow")
    for y in (0.42, 0.5, 0.57):
        m.cylinder(0.105, 0.055, 7).at(0, y, -0.16).paint("paintWhite")
    m.ball(0.12, 1).at(0, 0.6, -0.14).paint("coralYellow")
    m.box(0.07, 0.07, 0.24).at(0, 0.64, 0.04).paint("sunGold")
    shut(m, 0.075, 0.74, -0.035, 0.05)
    for k in range(3):
        m.pyramid(0.05, 0.1, 0.05).at(0, 0.78 - k * 0.09, -0.2 - k * 0.04).paint("coralOrange")
    for s in (-1, 1):
        m.box(0.12, 0.12, 0.02).tilt(z=s * -20).at(s * 0.17, 0.26, -0.18).paint("coralOrange")


@tired("slowburn")
def lobster(m, v):
    """A lobster on top of the blanket, a wet cloth on its brow."""
    for i in range(5):
        m.box(0.3 - i * 0.03, 0.16 - i * 0.014, 0.13).at(0, 0, -0.1 - i * 0.115).paint(("canvasRed", "coralRed")[i % 2]).bevel(0.02)
    for s in (-1, 0, 1):
        m.box(0.13, 0.04, 0.16).turn(s * 28).at(s * 0.12, 0, -0.7).paint("canvasRed")
    m.box(0.3, 0.2, 0.36).at(0, 0, 0.14).paint("coralRed").bevel(0.05)
    shut(m, 0.08, 0.13, 0.33, 0.06)
    for s in (-1, 1):
        m.box(0.08, 0.07, 0.24).turn(s * 26).at(s * 0.24, 0.02, 0.28).paint("canvasRed")
        m.box(0.16, 0.12, 0.26).turn(s * -12).at(s * 0.3, 0, 0.5).paint("coralRed").bevel(0.03)
        m.box(0.02, 0.02, 0.4).turn(s * 60).tilt(x=-20).at(s * 0.2, 0.2, 0.36).paint("canvasRed")
        for k in range(3):
            m.box(0.16, 0.03, 0.03).turn(s * (k * 16 - 16)).at(s * 0.21, 0.02, 0.02 + k * 0.09).paint("canvasRed")
    m.box(0.26, 0.04, 0.16).at(0, 0.2, 0.18).paint("canvasBlue")
    m.box(0.27, 0.045, 0.04).at(0, 0.2, 0.2).paint("paintWhite")


@tired("long-drink")
def turtle(m, v):
    """A turtle with its chin on the edge of the bed and a cup turned over beside it."""
    m.ball(0.33, 1).scale(1, 0.72, 1.12).at(0, -0.04, -0.1).paint("fenMoss")
    for x, z in ((0, -0.1), (-0.17, 0.04), (0.17, 0.04), (-0.16, -0.25), (0.16, -0.25)):
        m.box(0.14, 0.03, 0.14).turn(45).at(x, 0.4 - abs(x) * 0.5 - abs(z + 0.1) * 0.22, z).paint("fenMossSun")
    m.box(0.72, 0.06, 0.76).at(0, 0.02, -0.1).paint("fenWood").bevel(0.025)
    m.ball(0.13, 1).scale(1, 0.85, 1.25).at(0, 0, 0.42).paint("springTurf")
    shut(m, 0.075, 0.12, 0.565, 0.05)
    for s in (-1, 1):
        m.box(0.26, 0.05, 0.14).turn(s * 28).at(s * 0.4, 0, 0.2).paint("springTurf")
        m.box(0.14, 0.05, 0.12).turn(s * -28).at(s * 0.28, 0, -0.46).paint("springTurf")
    m.lathe([(0.075, 0), (0.06, 0.13)], 8).at(-0.32, 0, 0.5).paint("paintWhite")


@tired("walking-light")
def seal(m, v):
    """A seal pup on two pillows, a white one, round as a loaf."""
    m.box(0.56, 0.12, 0.26).at(0, 0, -0.36).paint("canvasBlue").bevel(0.03)
    m.loft([
        [(-0.04, 0.02, 0.6), (0.04, 0.02, 0.6), (0.04, 0.07, 0.6), (-0.04, 0.07, 0.6)],
        [(-0.17, 0, 0.32), (0.17, 0, 0.32), (0.13, 0.2, 0.32), (-0.13, 0.2, 0.32)],
        [(-0.25, 0, 0.0), (0.25, 0, 0.0), (0.18, 0.34, 0.0), (-0.18, 0.34, 0.0)],
        [(-0.16, 0.08, -0.3), (0.16, 0.08, -0.3), (0.12, 0.34, -0.3), (-0.12, 0.34, -0.3)],
    ]).paint("snow")
    for s in (-1, 1):
        m.box(0.16, 0.04, 0.2).turn(s * 24).at(s * 0.09, 0.02, 0.66).paint("snowShade")
        m.box(0.2, 0.05, 0.12).turn(s * 20).at(s * 0.28, 0, 0.04).paint("snowShade")
    m.ball(0.19, 1).at(0.02, 0.2, -0.2).paint("snow")
    m.ball(0.09, 1).scale(1.2, 0.8, 0.8).at(0.02, 0.23, -0.04).paint("paintWhite")
    m.box(0.06, 0.04, 0.03).at(0.02, 0.33, 0.03).paint("eye")
    for s in (-1, 1):
        m.box(0.07, 0.022, 0.025).at(0.02 + s * 0.09, 0.42, -0.04).paint("eye")
        m.box(0.12, 0.012, 0.012).at(0.02 + s * 0.13, 0.29, 0.03).paint("rockDark")


@tired("bergback")
def walrus(m, v):
    """A walrus that covers the whole bed, a nightcap of ice on its head."""
    m.ball(0.44, 1).scale(1.05, 0.72, 1.35).at(0, -0.04, -0.08).paint("clothMustard")
    m.ball(0.27, 1).scale(1.1, 0.9, 1).at(0, 0.12, 0.38).paint("clothMustard")
    for s in (-1, 1):
        m.ball(0.12, 1).at(s * 0.11, 0.14, 0.58).paint("woodPale")
        m.box(0.05, 0.22, 0.05).tilt(x=8, z=s * 4).at(s * 0.1, -0.02, 0.68).paint("ivoryLight")
        m.box(0.3, 0.07, 0.24).turn(s * 24).at(s * 0.48, -0.02, 0.26).paint("bootLeather")
        for k in range(3):
            m.box(0.12, 0.014, 0.014).tilt(z=s * (k - 1) * 14).at(s * 0.24, 0.24 + k * 0.03, 0.64).paint("eye")
    m.box(0.09, 0.05, 0.05).at(0, 0.32, 0.66).paint("eye")
    shut(m, 0.13, 0.43, 0.595, 0.08)
    m.rock(0.15, 0.2, 1).scale(1, 0.6, 1).at(0.03, 0.55, 0.34).paint("iceSheet")
    m.box(0.36, 0.06, 0.2).at(0, 0, -0.68).paint("bootLeather")


@tired("stray-point")
def star(m, v):
    """A star with four arms and a plaster where the fifth was, under a letter with bad writing."""
    for i in range(5):
        a = math.radians(i * 72)
        dx, dz = math.sin(a), math.cos(a)
        if i == 1:
            m.box(0.16, 0.1, 0.05).turn(math.degrees(a)).at(dx * 0.17, 0.02, -0.02 + dz * 0.17).paint("lampRose")
            continue
        m.loft([
            [(dx * r - dz * w, 0, -0.02 + dz * r + dx * w), (dx * r + dz * w, 0, -0.02 + dz * r - dx * w), (dx * r + dz * w * 0.4, h, -0.02 + dz * r - dx * w * 0.4), (dx * r - dz * w * 0.4, h, -0.02 + dz * r + dx * w * 0.4)]
            for r, w, h in ((0, 0.16, 0.2), (0.24, 0.12, 0.15), (0.48, 0.035, 0.06))
        ]).paint("coralOrange")
        for r in (0.18, 0.32):
            m.box(0.05, 0.04, 0.05).at(dx * r, 0.18 - r * 0.16, -0.02 + dz * r).paint("coralYellow")
    shut(m, 0.06, 0.16, 0.17, 0.055)
    cheeks(m, 0.1, 0.11, 0.21, 0.04)
    m.box(0.22, 0.02, 0.28).turn(-20).at(-0.3, 0.01, 0.44).paint("canvas")
    for k in range(3):
        m.box(0.14 - k * 0.03, 0.012, 0.02).turn(-20 + k * 12).at(-0.31, 0.03, 0.37 + k * 0.07).paint("inkIndigo")


@tired("one-outside")
def nautilus(m, v):
    """A nautilus from long ago, striped, half out of the door of itself."""
    m.cylinder(0.33, 0.24, 13).tilt(z=90).at(0.12, 0.32, -0.1).paint("ivoryLight")
    for i in range(6):
        a = math.radians(-70 + i * 34)
        m.box(0.26, 0.05, 0.13).tilt(x=math.degrees(a)).at(0, 0.32 + math.cos(a) * 0.3, -0.1 + math.sin(a) * 0.3).paint("dawnRust")
    m.cylinder(0.13, 0.28, 10).tilt(z=90).at(0.14, 0.34, -0.14).paint("dawnRustDark")
    m.ball(0.17, 1).scale(0.9, 0.85, 1.1).at(0, 0.02, 0.24).paint("dawnCone")
    shut(m, 0.08, 0.19, 0.4, 0.06)
    for i in range(6):
        x = -0.15 + i * 0.06
        m.box(0.04, 0.035, 0.26 + (i % 2) * 0.07).turn(x * 130).at(x * 1.5, 0, 0.5).paint(("dawnCone", "ivoryLight")[i % 2])


@tired("empty-robes")
def penguin(m, v):
    """A penguin that lies quite straight, as if it were still standing in a row, its ticket in its flipper."""
    m.ball(0.23, 1).scale(1, 0.75, 1.75).at(0, -0.01, 0.06).paint("inkIndigo")
    m.ball(0.18, 1).scale(1, 0.62, 1.7).at(0, 0.1, 0.09).paint("paintWhite")
    m.ball(0.16, 1).at(0, 0.05, -0.4).paint("inkIndigo")
    for s in (-1, 1):
        m.box(0.08, 0.05, 0.09).at(s * 0.08, 0.32, -0.4).paint("paintWhite")
        m.box(0.06, 0.02, 0.025).at(s * 0.08, 0.365, -0.38).paint("eye")
        m.box(0.09, 0.06, 0.42).turn(s * 5).at(s * 0.25, 0.07, 0.06).paint("inkIndigo")
        m.box(0.12, 0.1, 0.06).at(s * 0.1, 0.06, 0.48).paint("coralOrange")
    m.box(0.06, 0.05, 0.14).at(0, 0.33, -0.31).paint("coralOrange")
    m.box(0.13, 0.02, 0.16).turn(14).at(0.2, 0.2, 0.2).paint("canvas")
    m.box(0.07, 0.012, 0.03).turn(14).at(0.2, 0.217, 0.2).paint("inkRed")


@tired("small-tug")
def squid(m, v):
    """A squid with all of its arms wrapped round something that it will not show."""
    m.loft([
        [(math.sin(a) * r, 0.16 + math.cos(a) * r * 0.85, z) for a in [i * math.tau / 7 for i in range(7)]]
        for r, z in ((0.01, -0.68), (0.12, -0.46), (0.17, -0.2), (0.15, 0.04))
    ]).paint("coralLavender")
    for s in (-1, 1):
        m.box(0.2, 0.03, 0.2).turn(45).at(s * 0.13, 0.15, -0.5).paint("clothPurple")
    shut(m, 0.09, 0.25, 0.09, 0.07)
    m.ball(0.17, 1).at(0, 0.0, 0.3).paint("sunGold")
    for i in range(4):
        y = 0.04 + i * 0.075
        r = 0.2 - abs(i - 1.5) * 0.02
        m.lathe([(r - 0.03, 0), (r, 0.005), (r, 0.055), (r - 0.03, 0.06)], 9).at(0, y, 0.3).paint(("coralLavender", "clothPurple")[i % 2])
    for s in (-1, 1):
        m.box(0.07, 0.07, 0.24).turn(s * 24).at(s * 0.15, 0.12, 0.14).paint("coralLavender")


@tired("sinker-taker")
def chin(m, v):
    """A pink fish from very far down, mostly chin, its blanket drawn up as far as that."""
    m.ball(0.34, 1).scale(1.05, 0.72, 1.05).at(0, -0.03, -0.08).paint("lampRose")
    m.ball(0.12, 1).scale(1.2, 0.95, 1).at(0, 0.13, 0.24).paint("blush")
    m.box(0.46, 0.05, 0.05).at(0, 0.1, 0.28).paint("inkRed")
    for s in (-1, 1):
        m.box(0.08, 0.05, 0.05).at(s * 0.25, 0.075, 0.24).paint("inkRed")
        m.box(0.22, 0.06, 0.18).turn(s * 20).at(s * 0.4, 0.02, -0.14).paint("blush")
        m.box(0.09, 0.025, 0.03).at(s * 0.16, 0.32, 0.2).paint("eye")
    m.box(0.92, 0.1, 0.36).at(0, -0.03, 0.44).paint("deepSand")
    m.box(0.94, 0.11, 0.07).at(0, -0.03, 0.28).paint("paintWhite")
    m.box(0.12, 0.05, 0.24).at(0, 0.06, -0.48).paint("blush")
