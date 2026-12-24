"""
What Mistmere Fen was filled with (task 5.115.3): its postman, the one who knows
it all, an eel catcher with his foreman, and Lally with the wall her window is in
(5.116.1); what the people who go about their day there carry and stand on; and
what Aunt Posset gives whoever has brought her enough fish.
"""

import math

from aquarium import decor
from bobbers import bobber
from character import TOP, hat
from kit import model
from town import GROUP, lamp, thing
from townsfolk import FRONT, HEAD, HIP, arm, beard, body, eyes, hair_cap, head_of, legs, skull, townsperson


# --- The postman, by the mailbox ------------------------------------------------------


@townsperson("osbert")
def osbert(m, v):
    """Osbert Quagg: a long wet coat, a punt pole taller than he is, and a bag held high out of the damp."""
    legs(m, "fenWood", "clothGreen", leg=0.2)
    for x in (-0.13, 0.13):
        m.box(0.23, 0.42, 0.23).at(x, 0, 0.0).paint("clothGreen")
    m.lathe([(0.36, 0.3), (0.32, 0.5), (0.28, HIP + 0.1)], 8).scale(1, 1, 0.72).paint("canvasBlue")
    # The hem is a good deal wetter than the rest.
    m.lathe([(0.375, 0.27), (0.365, 0.38)], 8).scale(1, 1, 0.73).paint("clothNavy")
    body(m, "canvasBlue", width=0.52, depth=0.32, belt="post")
    for y in (0.16, 0.3, 0.44):
        m.box(0.06, 0.06, 0.03).at(0, HIP + y, 0.17).paint("brass")
    # The bag, hitched right up under his arm.
    m.box(0.16, 0.34, 0.42).at(0.38, HIP + 0.16, -0.02).paint("post")
    m.box(0.18, 0.16, 0.44).at(0.38, HIP + 0.36, -0.02).paint("door")
    m.box(0.03, 0.12, 0.2).at(0.4, HIP + 0.5, 0.0).paint("paintWhite")
    arm(m, 1, "canvasBlue", "skinTan", width=0.52, forward=30, bend=70, out=22)
    arm(m, -1, "canvasBlue", "skinTan", width=0.52, forward=58, bend=52)
    m.cylinder(0.035, 2.7, 6).at(-0.34, 0, 0.5).paint("reedStem")
    m.cylinder(0.05, 0.16, 6).at(-0.34, 0, 0.5).paint("iron")
    m.stands(0.8, 0.8)


@head_of("osbert")
def osbert_head(m, v):
    skull(m, "skinTan")
    eyes(m, y=0.27, height=0.09)
    m.box(0.3, 0.06, 0.05).at(0, 0.13, FRONT + 0.02).paint("hairGrey")
    m.box(HEAD + 0.03, 0.16, 0.1).at(0, 0.18, -0.19).paint("hairGrey")
    # The tall hat he keeps the letters under. One corner looks out.
    m.lathe([(0.38, 0.38), (0.38, 0.42), (0.27, 0.44), (0.25, 0.86), (0.0, 0.88)], 9).paint("clothNavy")
    m.cylinder(0.28, 0.08, 9).at(0, 0.45, 0).paint("canvasRed")
    m.box(0.22, 0.14, 0.02).tilt(z=14).at(0.06, 0.5, 0.27).paint("paintWhite")
    m.box(0.05, 0.05, 0.02).at(0.12, 0.58, 0.285).paint("paintRed")


# --- The one who knows it all, under the elder -----------------------------------------


@townsperson("philomena")
def philomena(m, v):
    """Philomena Bracken: black to the ground, a wreath over one arm, and a thick book with all of them in it."""
    m.lathe([(0.42, 0.0), (0.36, 0.3), (0.26, HIP + 0.04)], 9).paint("voidBlack")
    m.lathe([(0.43, 0.0), (0.42, 0.06)], 9).paint("clothPurple")
    body(m, "voidBlack", width=0.46, depth=0.3)
    # A shawl with a fringe, and a brooch.
    m.lathe([(0.4, HIP + 0.26), (0.34, HIP + 0.44), (0.18, HIP + 0.6)], 8).scale(1, 1, 0.8).paint("clothPurple")
    m.lathe([(0.41, HIP + 0.22), (0.4, HIP + 0.27)], 8).scale(1, 1, 0.8).paint("hairGrey")
    m.ball(0.05).at(0, HIP + 0.44, 0.27).paint("moonWhite")
    arm(m, 1, "voidBlack", "skinLight", width=0.46, forward=42, bend=62)
    arm(m, -1, "voidBlack", "skinLight", width=0.46, forward=42, bend=62)
    with m.group() as book:
        m.box(0.46, 0.06, 0.34).at(0, 0, 0).paint("inkRed")
        for x in (-0.115, 0.115):
            m.box(0.21, 0.05, 0.3).at(x, 0.06, 0).paint("paintWhite")
            for i in range(4):
                m.box(0.15, 0.012, 0.02).at(x, 0.108, -0.1 + i * 0.065).paint("voidBlack")
        m.box(0.03, 0.02, 0.4).at(0.03, 0.11, 0.04).paint("canvasRed")
    book.tilt(x=22).at(0, HIP + 0.18, 0.46)
    # The wreath. One never knows.
    for i in range(9):
        a = i / 9 * math.tau
        m.ball(0.065).at(0.43, HIP - 0.02 + math.cos(a) * 0.19, 0.2 + math.sin(a) * 0.19).paint(("pine", "leaves", "pineDark")[i % 3])
    m.box(0.03, 0.2, 0.08).at(0.47, HIP - 0.34, 0.2).paint("paintWhite")
    m.stands(0.8, 0.8)


@head_of("philomena")
def philomena_head(m, v):
    skull(m, "skinLight")
    eyes(m, y=0.27, height=0.12, width=0.1)
    # Spectacles that make them larger still.
    for x in (-0.12, 0.12):
        for y in (0.13, 0.33):
            m.box(0.19, 0.025, 0.03).at(x, y, FRONT + 0.02).paint("brass")
        for side in (-0.095, 0.095):
            m.box(0.025, 0.2, 0.03).at(x + side, 0.14, FRONT + 0.02).paint("brass")
    m.box(0.12, 0.03, 0.02).at(0, 0.06, FRONT + 0.005).paint("coralDark")
    hair_cap(m, "hairGrey", back=0.36)
    # A small black hat with a veil that she has forgotten to let down.
    m.lathe([(0.27, 0.5), (0.24, 0.56), (0.17, 0.66), (0.0, 0.68)], 8).paint("voidBlack")
    m.box(0.5, 0.05, 0.12).tilt(x=-18).at(0, 0.54, 0.2).paint("clothPurple")
    m.ball(0.07).at(0.18, 0.56, 0.16).paint("moonWhite")
    m.box(0.03, 0.26, 0.05).tilt(z=-20).at(0.2, 0.6, 0.06).paint("inkIndigo")


# --- The eel catcher, and his foreman ----------------------------------------------------


@townsperson("dunstan")
def dunstan(m, v):
    """Dunstan Mire, in waders to the chest, bent over a long trap; and on a barrel, looking at him, a frog."""
    legs(m, "clothGreen", "bogWood", leg=0.22)
    with m.group() as top:
        body(m, "canvas", width=0.56, depth=0.34)
        m.box(0.58, 0.36, 0.36).at(0, HIP, 0).paint("clothGreen")
        for x in (-0.17, 0.17):
            m.box(0.07, 0.28, 0.02).at(x, HIP + 0.32, 0.175).paint("clothGreen")
        arm(m, 1, "canvas", "skinMid", width=0.56, forward=44, bend=30)
        arm(m, -1, "canvas", "skinMid", width=0.56, forward=44, bend=30)
    top.tilt(x=10).at(0, 0, -0.1)
    # The trap across his hands.
    with m.group() as trap:
        m.lathe([(0.1, 0), (0.17, 0.12), (0.16, 0.5), (0.09, 0.72)], 8).paint("reedStem")
        for y in (0.16, 0.46):
            m.lathe([(0.18, y), (0.18, y + 0.05)], 8).paint("fenWood")
    trap.tilt(z=90).at(0.36, 0.86, 0.5)
    # The barrel, and the foreman on it, with the hat that goes with the work.
    m.lathe([(0.24, 0), (0.29, 0.28), (0.24, 0.56)], 9).at(0.86, 0, 0.2).paint("barrel")
    for y in (0.42,):
        m.cylinder(0.285, 0.05, 9).at(0.86, y, 0.2).paint("iron")
    with m.group() as frog:
        m.ball(0.17).scale(1.15, 0.8, 1.0).at(0, 0, 0).paint("leaves")
        m.ball(0.12).scale(1.2, 0.8, 0.7).at(0, 0.01, 0.1).paint("springPale")
        for side in (-1, 1):
            m.ball(0.09).scale(1, 0.8, 1.5).at(side * 0.16, 0, 0.0).paint("hallLeaf")
            m.box(0.09, 0.03, 0.12).at(side * 0.13, 0, 0.18).paint("hallLeaf")
            m.ball(0.06).at(side * 0.09, 0.22, 0.05).paint("leaves")
            m.box(0.05, 0.05, 0.03).at(side * 0.09, 0.255, 0.105).paint("sunGold")
            m.box(0.05, 0.02, 0.035).at(side * 0.09, 0.255, 0.108).paint("eye")
        m.box(0.22, 0.02, 0.03).at(0, 0.13, 0.17).paint("pineDark")
        m.lathe([(0.12, 0.31), (0.12, 0.33), (0.08, 0.34), (0.075, 0.43), (0.0, 0.44)], 6).at(0, 0, -0.03).paint("voidBlack")
    frog.turn(-40).at(0.86, 0.56, 0.2)
    m.stands(1.7, 0.8, x=0.36, z=0.1)


@head_of("dunstan")
def dunstan_head(m, v):
    skull(m, "skinMid")
    eyes(m, y=0.27, height=0.08, width=0.08)
    # Brows that ask whether it is all right.
    for side in (-1, 1):
        m.box(0.13, 0.03, 0.03).tilt(z=side * 18).at(side * 0.12, 0.32, FRONT + 0.005).paint("hairBrown")
    hair_cap(m, "hairBrown", back=0.22)
    beard(m, "hairBrown", length=0.1)
    m.lathe([(0.33, 0.4), (0.32, 0.44), (0.25, 0.46), (0.2, 0.58), (0.0, 0.6)], 9).paint("clothGreen")
    m.box(0.09, 0.2, 0.03).tilt(z=20).at(0.22, 0.44, 0.12).paint("reedGlow")


# --- Lally, and her window (5.116.1) -----------------------------------------------------


@townsperson("lally")
def lally(m, v):
    """Lally: twelve or so, in a grey frock that was somebody's, barefoot, with a lamp that is out."""
    for x in (-0.09, 0.09):
        m.box(0.12, 0.3, 0.12).at(x, 0, 0).paint("moonWhite")
        m.box(0.13, 0.06, 0.2).at(x, 0, 0.03).paint("moonWhite")
    m.lathe([(0.34, 0.2), (0.27, 0.42), (0.2, 0.62)], 8).scale(1, 1, 0.85).paint("ghostWall")
    m.lathe([(0.345, 0.18), (0.34, 0.25)], 8).scale(1, 1, 0.86).paint("wisp")
    m.box(0.38, 0.48, 0.25).at(0, 0.54, 0).paint("ghostWall")
    m.box(0.3, 0.1, 0.27).at(0, 0.93, 0).paint("moonWhite")
    m.box(0.4, 0.07, 0.27).at(0, 0.56, 0).paint("ghostCloth")
    arm(m, 1, "ghostWall", "moonWhite", width=0.38, thick=0.11, neck=1.02, forward=6, upper=0.24, lower=0.24)
    arm(m, -1, "ghostWall", "moonWhite", width=0.38, thick=0.11, neck=1.02, forward=36, bend=46, upper=0.24, lower=0.24)
    # The lamp. There is nothing in it.
    x, z = -0.25, 0.4
    m.box(0.03, 0.12, 0.03).at(x, 0.62, z).paint("iron")
    m.cylinder(0.1, 0.03, 6).at(x, 0.6, z).paint("iron")
    m.cylinder(0.08, 0.17, 6).at(x, 0.43, z).paint("lanternUnlit")
    m.cylinder(0.1, 0.04, 6).at(x, 0.39, z).paint("iron")
    m.stands()


@head_of("lally")
def lally_head(m, v):
    skull(m, "moonWhite")
    eyes(m, y=0.27, height=0.12, width=0.08)
    m.box(0.09, 0.025, 0.02).at(0, 0.09, FRONT + 0.005).paint("ghostCloth")
    hair_cap(m, "wisp", back=0.5)
    for side in (-1, 1):
        m.box(0.07, 0.42, 0.14).at(side * 0.25, 0.02, 0.02).paint("wisp")
    m.box(HEAD + 0.05, 0.06, 0.05).at(0, 0.43, 0.2).paint("wisp")
    # A ribbon, the one thing on her with a colour to it.
    m.box(0.16, 0.08, 0.05).tilt(z=14).at(0.16, 0.5, 0.1).paint("canvasBlue")


@model("lally-wall", GROUP)
def lally_wall(m, v):
    """A bit of a wall of a house that nobody can account for, with one window in it. The window faces +z."""
    m.box(2.0, 1.0, 0.36).at(0, 0, -0.2).paint("fenStone")
    for x, h in ((-0.76, 1.0), (-0.45, 1.3), (0.6, 0.95), (0.86, 0.5)):
        m.box(0.36, h, 0.36).at(x, 1.0, -0.2).paint("fenStone")
    m.box(0.92, 0.28, 0.36).at(-0.02, 1.86, -0.2).paint("fenStoneTop")
    for x, y, w in ((-0.7, 0.3, 0.44), (0.5, 0.5, 0.5), (0.1, 0.12, 0.4), (-0.3, 0.68, 0.36)):
        m.box(w, 0.2, 0.05).at(x, y, 0.0).paint("fenStoneWet")
    m.box(0.8, 0.1, 0.46).at(0.08, 0.96, -0.14).paint("fenStoneTop")
    # The panes: dark.
    m.box(0.72, 0.82, 0.06).at(0.08, 1.04, -0.16).paint("inkIndigo")
    m.box(0.05, 0.82, 0.08).at(0.08, 1.04, -0.13).paint("bogWood")
    m.box(0.72, 0.05, 0.08).at(0.08, 1.42, -0.13).paint("bogWood")
    m.box(0.7, 0.07, 0.4).at(-0.6, 2.28, -0.2).paint("fenMoss")
    m.box(0.4, 0.06, 0.38).at(0.86, 1.48, -0.2).paint("fenMossSun")
    for x in (-0.9, 0.8, 0.96):
        m.cylinder(0.02, 0.7, 4).tilt(z=x * 8).at(x, 0, 0.16).paint("reedStem")


@model("lally-lamp", "quests", sits="free")
def lally_lamp(m, v):
    """Her window lit, laid over the dark one: for whoever has lit it."""
    m.box(0.68, 0.8, 0.04).at(0.08, 1.05, -0.125).paint("windowLit").use("window")
    m.box(0.05, 0.82, 0.05).at(0.08, 1.04, -0.1).paint("bogWood")
    m.box(0.72, 0.05, 0.05).at(0.08, 1.42, -0.1).paint("bogWood")
    lamp(m, 0.3, 1.06, 0.02)
    m.light(0.1, 1.4, 0.12)


@model("mire-trap", "quests")
def mire_trap(m, v):
    """One of three eel traps: a long basket on its side with a rope and a float."""
    with m.group() as trap:
        m.lathe([(0.12, 0), (0.22, 0.14), (0.22, 0.6), (0.12, 0.84)], 8).paint("reedStem")
        for y in (0.14, 0.36, 0.58):
            m.lathe([(0.235, y), (0.235, y + 0.05)], 8).paint("fenWood")
        m.cylinder(0.1, 0.03, 8).at(0, -0.02, 0).paint("bogWood")
    trap.tilt(z=90).at(0.42, 0.23, 0)
    m.box(0.03, 0.03, 0.5).turn(24).at(-0.44, 0.02, 0.2).paint("rope")
    m.ball(0.1).at(-0.56, 0, 0.44).paint("canvasRed")


# --- What people carry, and what two of them stand on ---------------------------------------


@thing("reeds")
def walker_reeds(m, v):
    """A sheaf in both arms, longer than whoever has it is wide."""
    for i in range(7):
        a = i / 7 * math.tau
        y, z = math.cos(a) * 0.1, math.sin(a) * 0.1
        m.box(1.5, 0.09, 0.09).turn((i % 3 - 1) * 3).at(0, y - 0.02, 0.1 + z).paint(("reedStem", "wheat", "reedStem")[i % 3])
        m.box(0.22, 0.07, 0.07).at(0.8, y - 0.01, 0.1 + z).paint("bogWood")
    for x in (-0.36, 0.3):
        m.box(0.06, 0.32, 0.32).at(x, -0.14, 0.1).paint("rope")


@thing("pole", sits="free")
def walker_pole(m, v):
    """A long pole, down past the edge of a raft into the water."""
    m.cylinder(0.03, 2.1, 5).at(0, -0.95, 0).paint("reedStem")
    m.cylinder(0.04, 0.2, 5).at(0, -0.99, 0).paint("iron")


@thing("lighter", sits="free")
def walker_lighter(m, v):
    """A lamplighter's stick, with a small flame at the end of it."""
    m.cylinder(0.022, 1.7, 5).at(0, -0.4, 0).paint("bogWood")
    m.box(0.05, 0.05, 0.16).at(0, 1.22, 0.06).paint("brass")
    m.cone(0.055, 0.16, 5).at(0, 1.3, 0).paint("lantern")


@thing("raft", sits="water")
def walker_raft(m, v):
    """Four trunks and a heap of peat, cut in bricks. It goes towards +z."""
    for i in range(4):
        with m.group() as trunk:
            m.lathe([(0.2, 0), (0.22, 0.2), (0.22, 3.1), (0.2, 3.3)], 7).paint(("bogWood", "fenWood")[i % 2])
        trunk.tilt(x=90).at(-0.66 + i * 0.44, 0.02, -1.65)
    for z in (-1.2, 1.2):
        m.box(1.9, 0.08, 0.14).at(0, 0.2, z).paint("plankDark")
    for k in range(3):
        for i in range(4 - k):
            for j in range(2):
                m.box(0.3, 0.2, 0.42).turn((i * 7 + j * 5 + k * 3) % 11 - 5).at(-0.48 + k * 0.16 + i * 0.32, 0.24 + k * 0.2, -0.24 + j * 0.46).paint("fenMoss" if k == 2 else "peat")


# --- What Aunt Posset gives, which is not for sale --------------------------------------------


@bobber("dumpling")
def dumpling(m, v):
    """A dumpling that floats, which a dumpling ought to."""
    m.ball(0.17, 2).scale(1, 0.85, 1).at(0, -0.13, 0).paint("ivoryLight")
    m.lathe([(0.1, 0.1), (0.05, 0.17), (0.0, 0.21)], 7).paint("ivoryShade")
    m.box(0.12, 0.02, 0.05).turn(30).at(0.05, 0.14, 0.06).paint("leaves")


@decor("simmering-pot")
def simmering_pot(m, v):
    """Her second largest pot, still on, with three bubbles over it that do not go away."""
    m.lathe([(0.3, 0), (0.46, 0.16), (0.48, 0.5), (0.4, 0.62)], 10).paint("iron")
    m.lathe([(0.44, 0.6), (0.44, 0.68)], 10).paint("rockDark")
    m.cylinder(0.38, 0.04, 10).at(0, 0.65, 0).paint("mapleGold")
    for side in (-1, 1):
        m.box(0.08, 0.16, 0.2).at(side * 0.5, 0.4, 0).paint("brass")
    for x, y, z, r in ((0.1, 0.66, 0.08, 0.11), (-0.12, 0.84, 0.02, 0.09), (0.04, 1.04, -0.04, 0.07)):
        m.ball(r).at(x, y, z).paint("sparkAqua")
    m.box(0.05, 0.7, 0.05).tilt(z=-28).at(0.14, 0.6, -0.1).paint("woodPale")


@hat("stewpot")
def hat_stewpot(m, v):
    """A pot worn the wrong way up, or, as she would say, the dry way."""
    m.lathe([(0.35, 0), (0.35, 0.05), (0.33, 0.06), (0.33, 0.28), (0.28, 0.36), (0.0, 0.37)], 10).at(0, TOP - 0.06, 0).paint("canvasBlue").use("tint")
    m.lathe([(0.345, 0.05), (0.345, 0.1)], 10).at(0, TOP - 0.06, 0).paint("paintWhite").use("trim")
    for side in (-1, 1):
        m.box(0.09, 0.05, 0.17).at(side * 0.37, TOP + 0.06, 0).paint("paintWhite").use("trim")
