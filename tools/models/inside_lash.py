"""
What lies within Lashings (tasks 5.67.4 and 5.117.7): the Unpaid Bill, the tavern
of the dead in the ship that hangs, and those who sit in it; the long hold behind
the stalls with its table for thirteen; the Strongroom, whose locks have faces;
the white room; and the six things that were borrowed. Outlines are in
packages/content/src/insides/lashInsides.json, and what stands where in
lashInsides.ts beside it.
"""

import math

from insides import Room, THICK, boards, plain, studs, tiles
from kit import model
from kit_growth import blade, limb
from townsfolk import FRONT, HIP, arm, beard, body, eyes, hair_cap, legs, sitting, skull

GROUP = "inside-lash"
FILE = "lashInsides.json"
#: The top of a stool of the kit.
STOOL = 0.52


def here(name, variants=1, sits="ground"):
    return model(name, GROUP, variants=variants, sits=sits)


def person(name):
    return model("townsfolk-" + name, GROUP)


def head(name):
    return model("townsfolk-" + name + "-head", GROUP, sits="joint")


# --- The Unpaid Bill ----------------------------------------------------------------------

bill = Room(FILE, "unpaid-bill", GROUP)
bill.floor(boards(("ghostPath", "fenDeck", "ghostPath", "moonWhite"), 0.46), stub="ghostCloth", under="serpentDeep", rim="voidBlack", deep=0.5)
bill.walls(studs("ghostWall", "ghostCloth", "moonWhite", every=1.7))


@here("bill-mat")
def bill_mat(m, v):
    """The way down: a hatch's worth of warm light, from where the living are."""
    m.box(1.7, 0.02, 0.6).at(0, 0, 0.36).paint("lampPaper")
    m.box(1.4, 0.05, 0.7).paint("clothNavy")
    m.box(1.1, 0.055, 0.42).paint("ghostPath")


@here("bill-window")
def bill_window(m, v):
    """The whole side of her taken out: a low sill worn round by elbows, four posts, and lines let down from it."""
    # The shutters are pushed back flat enough to walk by.
    m.stands(10.9, 0.5)
    m.box(10.9, 0.3, 0.42).at(0, 0, 0).paint("ghostCloth")
    m.box(11.0, 0.08, 0.56).at(0, 0.3, 0).paint("moonWhite")
    for x in (-5.35, -1.85, 1.85, 5.35):
        m.box(0.24, 3.4, 0.26).at(x, 0, 0).paint("ghostCloth")
        for s in (-1, 1):
            m.box(0.12, 0.6, 0.14).at(x + s * 0.24, 3.0, 0).tilt(z=s * 34).paint("ghostCloth")
    m.box(11.0, 0.26, 0.3).at(0, 3.4, 0).paint("ghostWall")
    # A shutter pushed back at each end, and a line made fast that nobody has pulled in for years.
    for s in (-1, 1):
        with m.group() as leaf:
            m.box(0.9, 1.5, 0.08).at(0, 0, 0).paint("ghostWall")
            for y in (0.3, 0.7, 1.1):
                m.box(0.7, 0.1, 0.12).at(0, y, 0).paint("ghostCloth")
        leaf.turn(s * 58).at(s * 5.0, 0.9, 0.5)
    m.cylinder(0.09, 0.4, 6).tilt(z=90).at(3.4, 0.5, 0.05).paint("rope")
    m.box(0.03, 0.6, 0.03).at(3.4, -0.15, -0.32).paint("rope")


@here("bill-bar")
def bill_bar(m, v):
    """The bar: the tail of a ship's boat with a top on it, and a rail for feet that no longer need one."""
    m.box(4.4, 1.0, 0.62).at(0, 0, -0.04).paint("ghostCloth")
    for i in range(6):
        m.box(0.62, 0.8, 0.06).at(-1.85 + i * 0.74, 0.1, 0.29).paint("ghostWall")
    m.box(4.6, 0.12, 0.86).at(0, 1.0, 0).paint("moonWhite")
    m.box(4.4, 0.05, 0.05).at(0, 0.2, 0.46).paint("brass")
    # The tray, at the end where one takes it, with mugs that one can see through, nearly.
    m.cylinder(0.34, 0.04, 10).at(-1.65, 1.12, 0.06).paint("spiritPale")
    for x, z in ((-1.8, 0.16), (-1.55, 0.18), (-1.68, -0.08)):
        m.lathe([(0.07, 0), (0.08, 0.17)], 7).at(x, 1.16, z).paint("moonWhite")
    for x in (0.6, 1.0, 1.35):
        m.lathe([(0.06, 0), (0.09, 0.2)], 7).at(x, 1.12, -0.12).paint("spiritPale")
    m.cylinder(0.05, 0.5, 6).at(0.1, 1.12, -0.1).paint("ghostWall")
    m.box(0.1, 0.1, 0.3).at(0.1, 1.55, 0.02).paint("ghostWall")


@here("bill-tray")
def bill_tray(m, v):
    """What one carries it on, held before one, with whoever's it is on it."""
    m.cylinder(0.32, 0.04, 10).paint("spiritPale")
    m.cylinder(0.27, 0.05, 10).paint("ghostWall")
    for x, z in ((-0.12, 0.08), (0.1, 0.12), (0.0, -0.12), (0.17, -0.05)):
        m.lathe([(0.055, 0), (0.07, 0.16)], 7).at(x, 0.05, z).paint("moonWhite")


@here("bill-candle")
def bill_candle(m, v):
    """The one real thing up here: wax, a wick, a flame, and a saucer from downstairs."""
    m.lathe([(0.17, 0), (0.2, 0.05), (0.1, 0.05)], 9).paint("canvasRed")
    m.cylinder(0.075, 0.3, 7).at(0, 0.04, 0).paint("ivoryLight")
    m.box(0.05, 0.16, 0.05).at(0.06, 0.14, 0.04).paint("sparkWhite")
    m.lathe([(0.0, 0), (0.07, 0.09), (0.04, 0.2), (0.0, 0.3)], 6).at(0, 0.36, 0).paint("windowLit").use("glow")
    m.light(0, 0.5, 0)


@here("bill-table")
def bill_table(m, v):
    m.cylinder(0.56, 0.08, 10).at(0, 0.71, 0).paint("moonWhite")
    m.cylinder(0.1, 0.7, 7).paint("ghostCloth")
    m.cylinder(0.3, 0.06, 8).paint("ghostCloth")
    m.cylinder(0.11, 0.012, 8).at(0.2, 0.79, 0.14).paint("ghostPath")
    m.cylinder(0.11, 0.012, 8).at(-0.22, 0.79, -0.1).paint("ghostPath")


@here("bill-stove")
def bill_stove(m, v):
    """Dot's: it has been on since the day she died."""
    m.box(0.62, 0.6, 0.5).at(0, 0.12, 0).paint("clothGrey")
    for x in (-0.22, 0.22):
        m.box(0.08, 0.12, 0.08).at(x, 0, 0.12).paint("iron")
    m.box(0.36, 0.24, 0.04).at(0, 0.26, 0.26).paint("coralOrange").use("glow")
    for x in (-0.1, 0.0, 0.1):
        m.box(0.03, 0.26, 0.05).at(x, 0.25, 0.27).paint("iron")
    m.box(0.68, 0.06, 0.56).at(0, 0.72, 0).paint("iron")
    m.cylinder(0.08, 1.7, 7).at(-0.18, 0.76, -0.16).paint("clothGrey")
    m.lathe([(0.2, 0), (0.22, 0.14), (0.12, 0.27), (0.05, 0.3)], 9).at(0.1, 0.78, 0.04).paint("brass")
    m.box(0.05, 0.05, 0.2).tilt(x=-34).at(0.1, 0.9, 0.26).paint("brass")
    m.cylinder(0.035, 0.05, 6).at(0.1, 1.08, 0.04).paint("eye")


@here("bill-piano")
def bill_piano(m, v):
    """An upright that went down with all hands, and one foot. Its low note is gone."""
    m.box(1.7, 1.25, 0.5).at(0, 0.06, -0.1).paint("ghostCloth")
    m.box(1.8, 0.09, 0.6).at(0, 1.31, -0.1).paint("ghostWall")
    m.box(1.7, 0.1, 0.34).at(0, 0.66, 0.3).paint("ghostWall")
    m.box(1.5, 0.05, 0.24).at(0, 0.76, 0.32).paint("porcelain")
    for i in range(12):
        if i % 7 not in (2, 6):
            m.box(0.05, 0.04, 0.14).at(-0.66 + i * 0.12, 0.8, 0.27).paint("inkIndigo")
    # The low note: a gap.
    m.box(0.12, 0.06, 0.26).at(-0.69, 0.76, 0.32).paint("voidBlack")
    for x in (-0.72, 0.72):
        m.box(0.12, 0.7, 0.12).at(x, 0, 0.38).paint("ghostCloth")
    m.box(0.6, 0.4, 0.03).at(0.1, 0.92, 0.17).tilt(x=-10).paint("paintWhite")
    for y in (1.0, 1.1, 1.2):
        m.box(0.5, 0.02, 0.02).at(0.1, y, 0.2).paint("ghostCloth")
    m.box(0.3, 0.05, 0.14).at(-0.72, 0, 0.42).paint("woodPale")


@here("bill-shelves", sits="wall")
def bill_shelves(m, v):
    for y in (1.1, 1.75, 2.4):
        m.box(4.2, 0.08, 0.36).at(0, y, 0.18).paint("ghostCloth")
    for i in range(19):
        y = (1.18, 1.83, 2.48)[i % 3]
        x = -1.9 + (i // 3) * 0.62 + (i % 3) * 0.14
        tall = 0.24 + (i * 7 % 4) * 0.05
        colour = ("spiritPale", "moonWhite", "wisp", "ghostPath")[i % 4]
        m.lathe([(0.08, 0), (0.08, tall * 0.6), (0.03, tall * 0.8), (0.03, tall)], 6).at(x, y, 0.18).paint(colour)
    # Mugs on hooks, the third from the left with no handle.
    for i in range(5):
        m.lathe([(0.07, 0), (0.08, 0.16)], 7).at(-1.6 + i * 0.4, 0.82, 0.16).paint("moonWhite")


@here("bill-slate", sits="wall")
def bill_slate(m, v):
    """The bill: strokes in fives, as far down as there is slate, and then on along the wall."""
    m.box(2.5, 1.9, 0.08).at(0, 0.9, 0.04).paint("ghostCloth")
    m.box(2.3, 1.7, 0.1).at(0, 1.0, 0.05).paint("clothNavy")
    for row in range(5):
        for five in range(4 if row else 5):
            x = -0.98 + five * 0.48
            y = 2.36 - row * 0.31
            for i in range(4):
                m.box(0.03, 0.2, 0.02).at(x + i * 0.07, y, 0.11).paint("sparkWhite")
            m.box(0.34, 0.03, 0.02).tilt(z=24).at(x + 0.1, y + 0.09, 0.12).paint("sparkWhite")
    for i in range(3):
        m.box(0.03, 0.2, 0.02).at(1.42 + i * 0.09, 1.1, 0.02).paint("sparkWhite")


@here("bill-portrait", sits="wall")
def bill_portrait(m, v):
    """Somebody they all owe, by the look on their faces. The frame has a hat, and nobody under it."""
    m.box(1.0, 1.3, 0.1).at(0, 1.2, 0.05).paint("brass")
    m.box(0.82, 1.1, 0.12).at(0, 1.3, 0.05).paint("serpentDeep")
    m.box(0.5, 0.34, 0.03).at(0, 1.32, 0.12).paint("ghostWall")
    m.box(0.5, 0.05, 0.03).at(0, 1.96, 0.12).paint("moonWhite")
    m.box(0.3, 0.2, 0.03).at(0, 2.0, 0.12).paint("moonWhite")


# --- Those who sit there -------------------------------------------------------------------


#: Coat, trimming, and what each has on their head.
GUESTS = (
    ("ghostWall", "ghostCloth", "tricorn"),
    ("ghostPath", "ghostWall", "bald"),
    ("ghostCloth", "moonWhite", "bonnet"),
    ("ghostPath", "moonWhite", "bun"),
    ("ghostWall", "ghostCloth", "cap"),
)


def guest(m, v, up):
    """One of the dead, in one piece: what is below the table fades out in tatters. `up` has their mug raised."""
    coat, trim, wears = GUESTS[v]
    stands = v == 4
    seat = 0 if stands else STOOL
    # As with Dot: she dripped, and so do they.
    m.cylinder(0.2, 0.012, 8).at(0.04, 0, 0.3).paint("poolFilm")
    if stands:
        m.lathe([(0.1, 0.16), (0.3, 0.26), (0.36, 0.5), (0.26, HIP + 0.08)], 8).paint(coat)
    else:
        m.lathe([(0.3, 0), (0.34, 0.12), (0.26, 0.2)], 8).at(0, seat - 0.04, 0.02).paint(coat)
        for s in (-1, 1):
            limb(m, [(s * 0.13, seat + 0.06, 0.1, 0.1), (s * 0.13, seat + 0.03, 0.34, 0.08), (s * 0.14, 0.2, 0.4, 0.0)], coat, 5)
    base = 0 if stands else seat - HIP + 0.1
    with m.group() as top:
        m.box(0.46, 0.58, 0.28).at(0, HIP, 0).paint(coat)
        m.box(0.14, 0.5, 0.03).at(0, HIP + 0.04, 0.14).paint(trim)
        m.box(0.3, 0.08, 0.3).at(0, HIP + 0.54, 0).paint(trim)
        hand = arm(m, 1, coat, "moonWhite", width=0.46, forward=128 if up else 34, bend=22 if up else 66, upper=0.26, lower=0.26)
        with hand, m.group() as mug:
            m.lathe([(0.075, 0), (0.09, 0.18)], 7).paint("spiritPale")
            m.box(0.04, 0.12, 0.08).at(0, 0.03, -0.1).paint("spiritPale")
        mug.at(0, -0.28, 0.04).tilt(x=150 if up else 100)
        arm(m, -1, coat, "moonWhite", width=0.46, forward=26, bend=60, upper=0.26, lower=0.26)
        with m.group() as skullcap:
            m.box(0.42, 0.42, 0.38).at(0, 0.02, 0).paint("moonWhite")
            for s in (-1, 1):
                m.box(0.08, 0.05 if up else 0.09, 0.03).at(s * 0.1, 0.22, 0.19).paint("serpentDeep")
            m.box(0.12, 0.09 if up else 0.03, 0.03).at(0, 0.07, 0.19).paint("serpentDeep")
            if wears == "tricorn":
                m.box(0.62, 0.07, 0.5).at(0, 0.42, 0).paint("ghostCloth")
                m.box(0.34, 0.18, 0.3).at(0, 0.48, 0).paint("ghostCloth")
            elif wears == "bald":
                for s in (-1, 1):
                    m.box(0.07, 0.2, 0.3).at(s * 0.22, 0.2, -0.02).paint("ghostPath")
                m.box(0.36, 0.2, 0.05).at(0, -0.02, 0.2).paint("ghostPath")
            elif wears == "bonnet":
                m.box(0.5, 0.3, 0.34).at(0, 0.24, -0.08).paint("spiritPale")
                m.box(0.54, 0.06, 0.4).at(0, 0.46, 0.02).paint("spiritPale")
            elif wears == "bun":
                m.box(0.46, 0.14, 0.42).at(0, 0.36, -0.02).paint("ghostWall")
                m.ball(0.14).at(0, 0.58, -0.1).paint("ghostWall")
            else:
                m.box(0.46, 0.13, 0.44).at(0, 0.38, -0.02).paint("clothNavy")
                m.box(0.4, 0.04, 0.16).at(0, 0.38, 0.24).paint("clothNavy")
        skullcap.at(0, HIP + 0.6, 0)
    top.at(0, base, 0)


@here("bill-guest", 5)
def bill_guest(m, v):
    guest(m, v, False)


@here("bill-guest-up", 5)
def bill_guest_up(m, v):
    guest(m, v, True)


@person("tabb")
def tabb(m, v):
    """Nathaniel Tabb: an apron, a cloth, and a pen behind an ear that is no longer there on Tuesdays."""
    m.cylinder(0.2, 0.012, 8).at(0.05, 0, 0.02).paint("poolFilm")
    m.lathe([(0.08, 0.14), (0.28, 0.24), (0.4, 0.42), (0.34, 0.6), (0.28, HIP + 0.1)], 9).paint("ghostCloth")
    body(m, "moonWhite", width=0.56, depth=0.34)
    m.box(0.42, 0.9, 0.04).at(0, 0.34, 0.24).tilt(x=-5).paint("spiritPale")
    m.box(0.6, 0.08, 0.38).at(0, HIP + 0.02, 0).paint("ghostWall")
    for s in (-1, 1):
        m.box(0.08, 0.6, 0.36).at(s * 0.2, HIP + 0.02, 0).paint("ghostWall")
    hand = arm(m, 1, "moonWhite", "ghostPath", width=0.56, forward=36, bend=70)
    with hand:
        m.lathe([(0.08, 0), (0.1, 0.22)], 8).at(0, -0.38, 0.04).paint("wisp")
    cloth = arm(m, -1, "moonWhite", "ghostPath", width=0.56, forward=40, bend=74)
    with cloth:
        m.box(0.26, 0.3, 0.06).at(0.04, -0.56, 0.02).paint("spiritPale")


@head("tabb")
def tabb_head(m, v):
    skull(m, "moonWhite")
    eyes(m, height=0.08)
    m.box(0.5, 0.16, 0.2).at(0, 0.3, -0.18).paint("ghostWall")
    for s in (-1, 1):
        m.box(0.08, 0.26, 0.26).at(s * 0.24, 0.14, -0.02).paint("ghostWall")
        m.box(0.17, 0.07, 0.06).tilt(z=-s * 14).at(s * 0.09, 0.09, FRONT + 0.02).paint("ghostWall")
    m.box(0.03, 0.03, 0.36).tilt(x=-20).at(0.27, 0.36, 0.06).paint("sunGold")


@person("simeon")
def simeon(m, v):
    """Simeon Owens: thin, buttoned to the neck, one hand held out flat with four pennies in it."""
    m.cylinder(0.2, 0.012, 8).at(0.05, 0, 0.02).paint("poolFilm")
    m.lathe([(0.06, 0.12), (0.2, 0.22), (0.3, 0.42), (0.24, HIP + 0.1)], 8).paint("ghostWall")
    body(m, "ghostWall", width=0.42, depth=0.28)
    m.box(0.46, 0.12, 0.32).at(0, HIP + 0.5, 0).paint("ghostCloth")
    for i in range(4):
        m.box(0.05, 0.05, 0.03).at(0, HIP + 0.06 + i * 0.12, 0.15).paint("brass")
    palm = arm(m, 1, "ghostWall", "moonWhite", width=0.42, forward=30, bend=62)
    with palm, m.group() as pennies:
        m.box(0.2, 0.04, 0.2).paint("moonWhite")
        for x, z in ((-0.05, -0.05), (0.05, -0.04), (-0.03, 0.06), (0.06, 0.05)):
            m.cylinder(0.035, 0.03, 6).at(x, 0.04, z).paint("bootLeatherLight")
    pennies.at(0, -0.32, 0.02).tilt(x=92)
    arm(m, -1, "ghostWall", "moonWhite", width=0.42, forward=4)


@head("simeon")
def simeon_head(m, v):
    skull(m, "moonWhite")
    eyes(m, height=0.12, apart=0.1)
    hair_cap(m, "ghostCloth", height=0.08, back=0.2)
    m.box(0.1, 0.12, 0.08).at(0, 0.13, FRONT + 0.02).paint("ghostPath")
    for s in (-1, 1):
        m.box(0.12, 0.03, 0.03).tilt(z=s * 16).at(s * 0.12, 0.38, FRONT).paint("ghostCloth")


@model("lash-hold-way", "islet-lashings", sits="wall")
def lash_hold_way(m, v):
    """The door behind the soup, open a hand's width, and the first two steps down."""
    m.box(1.3, 2.1, 0.1).at(0, 0, 0.05).paint("wreckTar")
    m.box(1.06, 1.94, 0.12).at(0, 0, 0.05).paint("voidBlack")
    m.box(0.5, 0.05, 0.03).at(-0.2, 0.12, 0.12).paint("windowLit").use("glow")
    m.box(0.4, 0.05, 0.03).at(-0.2, 0.3, 0.12).paint("lantern").use("glow")
    with m.group() as leaf:
        m.box(0.92, 1.9, 0.09).at(0.46, 0, 0).paint("wreckHullTop")
        for y in (0.3, 1.4):
            m.box(0.92, 0.13, 0.13).at(0.46, y, 0).paint("iron")
        m.box(0.44, 0.3, 0.05).at(0.46, 0.92, 0.06).paint("canvas")
        m.box(0.3, 0.04, 0.03).at(0.46, 1.08, 0.09).paint("eye")
        m.box(0.2, 0.04, 0.03).at(0.42, 1.0, 0.09).paint("eye")
    leaf.turn(-128).at(0.53, 0.02, 0.1)


# --- The hold --------------------------------------------------------------------------------

hold = Room(FILE, "lash-hold", GROUP)
hold.floor(boards(("wreckDeckDark", "wreckHullTop", "wreckDeckDark", "plankDark"), 0.44), stub="wreckHull", under="wreckTar", rim="wreckTar")
hold.walls(studs("wreckHull", "wreckTar", "wreckHullTop", every=2.1))


@here("hold-mat")
def hold_mat(m, v):
    m.box(1.7, 0.02, 0.5).at(0, 0, 0.42).paint("lampPaper")
    m.box(1.4, 0.05, 0.75).paint("dyeMain")
    m.box(1.1, 0.055, 0.45).paint("dyeTrim")


@here("hold-door", 4, sits="wall")
def hold_door(m, v):
    """A cabin door, with what is behind it on a plate: rope, a clock, treacle, charts."""
    colour = ("clothMustard", "clothTeal", "parasolDark", "clothPurple")[v]
    m.box(1.5, 2.36, 0.1).at(0, 0, 0.05).paint("wreckTar")
    m.box(1.18, 2.1, 0.14).at(0, 0, 0.07).paint("wreckHullTop")
    for y in (0.3, 1.6):
        m.box(1.18, 0.14, 0.18).at(0, y, 0.08).paint("iron")
    m.box(0.62, 0.52, 0.06).at(0, 0.86, 0.17).paint(colour)
    m.ball(0.07).at(0.46, 1.0, 0.2).paint("brass")
    m.box(1.0, 0.03, 0.4).at(0, 0, 0.34).paint("lampPaper")
    if v == 0:
        m.cylinder(0.17, 0.05, 9).tilt(x=90).at(0, 1.12, 0.2).paint("rope")
        m.cylinder(0.08, 0.06, 7).tilt(x=90).at(0, 1.12, 0.2).paint(colour)
    elif v == 1:
        m.cylinder(0.19, 0.05, 10).tilt(x=90).at(0, 1.12, 0.2).paint("porcelain")
        m.box(0.03, 0.14, 0.03).at(0, 1.12, 0.26).paint("eye")
        m.box(0.11, 0.03, 0.03).at(0.04, 1.11, 0.26).paint("eye")
    elif v == 2:
        m.box(0.26, 0.24, 0.05).at(0, 0.98, 0.2).paint("sunGold")
        m.box(0.3, 0.05, 0.06).at(0, 1.2, 0.2).paint("canvas")
        m.box(0.06, 0.16, 0.06).at(0.1, 0.84, 0.2).paint("sunGold")
    else:
        m.box(0.42, 0.3, 0.05).at(0, 0.96, 0.2).paint("canvas")
        for t in (45, -45):
            m.box(0.16, 0.035, 0.03).tilt(z=t).at(0.06, 1.08, 0.24).paint("canvasRed")


@here("vault-way", sits="wall")
def vault_way(m, v):
    """The iron door in the end of the hold, on hinges as thick as a leg. It has no handle on this side."""
    m.box(2.3, 2.7, 0.16).at(0, 0, 0.08).paint("clothGrey")
    m.box(1.8, 2.35, 0.24).at(0, 0, 0.12).paint("iron")
    for x in (-0.76, -0.25, 0.25, 0.76):
        for y in (0.2, 0.75, 1.3, 1.85, 2.2):
            m.ball(0.06).at(x, y, 0.25).paint("rockDark")
    for y in (0.4, 1.8):
        m.box(0.5, 0.24, 0.3).at(-0.95, y, 0.16).paint("rockDark")
    m.cylinder(0.24, 0.07, 10).tilt(x=90).at(0.3, 1.24, 0.25).paint("brass")
    m.box(0.07, 0.17, 0.05).at(0.3, 1.14, 0.32).paint("voidBlack")
    m.box(1.3, 0.03, 0.4).at(0, 0, 0.42).paint("lampPaper")


#: Along the table: one at the near end is the thirteenth.
TABLE = 7.0


@here("mess-table")
def mess_table(m, v):
    """The long table, laid for thirteen: six to a side and one at the end, and no two chairs from one ship."""
    m.box(TABLE, 0.1, 1.15).at(0, 0.72, 0).paint("plank")
    for z in (-0.36, 0, 0.36):
        m.box(TABLE - 0.1, 0.02, 0.05).at(0, 0.815, z).paint("plankDark")
    for x in (-3.0, 0, 3.0):
        m.box(0.16, 0.72, 0.9).at(x, 0, 0).paint("wreckHull")
    m.box(TABLE - 0.6, 0.012, 0.42).at(0, 0.83, 0).paint("canvas")

    def place(x, z, turn, i):
        with m.group() as laid:
            m.box(0.42, 0.07, 0.4).at(0, 0.42, -0.42).paint(("woodPale", "crate", "clothTeal", "canvasRed", "clothMustard")[i % 5])
            m.box(0.36, 0.42, 0.3).at(0, 0, -0.42).paint("wreckTar")
            if i % 3:
                m.box(0.42, 0.5, 0.06).at(0, 0.46, -0.62).paint(("woodPale", "crate", "clothTeal", "canvasRed", "clothMustard")[i % 5])
            m.cylinder(0.15, 0.03, 7).at(0, 0.83, 0.24).paint("porcelain")
            m.box(0.12, 0.02, 0.12).at(0, 0.86, 0.24).paint(("paintBlue", "porcelainShade", "canvasRed")[i % 3])
        laid.turn(turn).at(x, 0, z)

    for i in range(6):
        x = -2.9 + i * 1.12
        place(x, -0.66, 0, i)
        place(x + 0.1, 0.66, 180, i + 3)
    for x in (-2.3, 0.4, 2.6):
        m.cylinder(0.05, 0.2, 6).at(x, 0.84, 0).paint("ivoryLight")
        m.lathe([(0.0, 0), (0.05, 0.06), (0.0, 0.2)], 6).at(x, 1.04, 0).paint("windowLit").use("glow")
        if x == 0.4:
            m.light(x, 1.2, 0)
    # The thirteenth, at the end: a chair from no ship here, pushed back a little.
    with m.group() as last:
        m.box(0.46, 0.08, 0.44).at(0, 0.42, -0.6).paint("inkIndigo")
        for sx in (-1, 1):
            m.box(0.07, 0.42, 0.38).at(sx * 0.18, 0, -0.6).paint("clothNavy")
        m.box(0.46, 0.7, 0.07).at(0, 0.46, -0.82).paint("inkIndigo")
        m.box(0.26, 0.2, 0.08).at(0, 0.82, -0.82).paint("sunGold")
        m.cylinder(0.17, 0.03, 9).at(0, 0.83, 0.1).paint("porcelain")
    last.turn(-90).at(TABLE / 2, 0, 0)


@here("hold-trunks", 2)
def hold_trunks(m, v):
    """What eleven ships had with them that nobody has asked for since."""
    rows = (
        ((0, 0, 0, 1.2, 0.56, 0.62, 0, "wreckHullTop"), (0.1, 0.62, 0.05, 0.84, 0.42, 0.5, 12, "clothTeal"), (0.95, 0, 0.2, 0.62, 0.44, 0.5, -20, "dyeMain")),
        ((0, 0, 0, 1.0, 0.5, 0.6, 4, "clothPurple"), (-0.85, 0, 0.1, 0.6, 0.7, 0.5, -10, "wreckHullTop"), (0.05, 0.56, 0, 0.6, 0.34, 0.42, -16, "clothMustard")),
    )[v]
    for x, y, z, w, h, d, turn, colour in rows:
        with m.group() as trunk:
            m.box(w, h * 0.7, d).paint(colour)
            m.box(w + 0.05, h * 0.3, d + 0.05).at(0, h * 0.7, 0).paint(colour)
            m.box(w + 0.07, 0.06, d + 0.07).at(0, h * 0.68, 0).paint("wreckTar")
            for s in (-1, 1):
                m.box(0.09, h + 0.04, d + 0.08).at(s * w * 0.32, 0, 0).paint("brass")
            m.box(0.14, 0.14, 0.05).at(0, h * 0.56, d / 2 + 0.04).paint("brass")
        trunk.turn(turn).at(x, y, z)
    if v == 0:
        m.box(0.6, 0.16, 0.5).turn(-20).at(0.95, 0.46, 0.2).paint("canvasRed")
        for s in (-1, 1):
            m.cylinder(0.07, 0.02, 8).tilt(x=74).at(0.1 + s * 0.09, 1.06, 0.2).paint("glassWhite")
        m.box(0.32, 0.03, 0.03).at(0.1, 1.12, 0.21).paint("wreckTar")


@person("trewe")
def trewe(m, v):
    """Captain Josiah Trewe: a very good coat, brushed bare, and a great key on a ribbon, worn where it shows."""
    sitting(m, "clothNavy", "bootLeatherDark", seat=STOOL - 0.06, out=0.34)
    with m.group() as top:
        body(m, "clothNavy", width=0.5, depth=0.32)
        m.box(0.16, 0.56, 0.03).at(0, HIP + 0.02, 0.16).paint("paintWhite")
        for s in (-1, 1):
            m.box(0.17, 0.06, 0.24).at(s * 0.27, 1.2, 0).paint("ivoryShade")
            for y in (0.76, 0.92, 1.08):
                m.box(0.05, 0.05, 0.03).at(s * 0.14, y, 0.17).paint("ivoryShade")
        # The key: nobody has ever asked him about it.
        m.box(0.03, 0.34, 0.03).at(0, 0.88, 0.19).paint("canvasRed")
        m.cylinder(0.09, 0.04, 8).tilt(x=90).at(0, 0.84, 0.19).paint("sunGold")
        m.box(0.05, 0.26, 0.04).at(0, 0.56, 0.21).paint("sunGold")
        m.box(0.12, 0.05, 0.04).at(0.05, 0.58, 0.21).paint("sunGold")
        for s in (-1, 1):
            arm(m, s, "clothNavy", "skinMid", width=0.5, forward=22, bend=48, upper=0.28, lower=0.28)
    top.at(0, -0.2, 0)


@head("trewe")
def trewe_head(m, v):
    skull(m, "skinMid")
    eyes(m, height=0.12)
    hair_cap(m, "hairGrey", back=0.34)
    beard(m, "hairGrey", 0.12)
    m.box(0.64, 0.05, 0.5).at(0, 0.45, 0).paint("clothNavy")
    m.box(0.36, 0.18, 0.34).at(0, 0.49, 0).paint("clothNavy")
    m.box(0.38, 0.05, 0.36).at(0, 0.49, 0).paint("ivoryShade")
    for s in (-1, 1):
        # Eyebrows of a man who is sorry in advance.
        m.box(0.12, 0.04, 0.03).tilt(z=-s * 20).at(s * 0.12, 0.38, FRONT).paint("hairGrey")


# --- The case ----------------------------------------------------------------------------------


def prints(m, size):
    """Flour, and somebody's boots in it, going there and coming back."""
    for x, z, r in ((0, 0, 0.7), (0.5, 0.36, 0.44), (-0.5, 0.3, 0.4), (0.1, -0.5, 0.42)):
        m.cylinder(r, 0.012, 11).at(x, 0, z).paint("porcelain")
    for i, (x, z, turn) in enumerate(((-0.42, 0.42, 20), (-0.12, 0.2, 24), (-0.1, -0.2, 14), (0.24, -0.42, 20), (0.4, 0.12, -168), (0.34, 0.5, -164))):
        side = 0.07 if i % 2 else -0.07
        with m.group() as foot:
            m.box(0.13 * size, 0.012, 0.2 * size).at(side, 0.012, 0.07 * size).paint("wreckTar")
            m.box(0.1 * size, 0.012, 0.09 * size).at(side, 0.012, -0.12 * size).paint("wreckTar")
        foot.turn(turn).at(x, 0, z)


@here("clue-prints-small")
def clue_prints_small(m, v):
    prints(m, 0.8)


@here("clue-prints-large")
def clue_prints_large(m, v):
    prints(m, 1.5)


def spoon(m, side):
    """Beside the plate, on the side of the hand that put it down; seen from the chair, which is towards -z."""
    m.box(0.3, 0.02, 0.44).at(side * 0.38, 0, 0.0).paint("canvasRed")
    m.box(0.075, 0.04, 0.38).at(side * 0.38, 0.02, -0.02).paint("sparkWhite")
    m.ball(0.1).scale(0.9, 0.4, 1.3).at(side * 0.38, 0.03, 0.2).paint("sparkWhite")


@here("clue-spoon-left")
def clue_spoon_left(m, v):
    # Somebody who looks along +z has their left at +x.
    spoon(m, 1)


@here("clue-spoon-right")
def clue_spoon_right(m, v):
    spoon(m, -1)


@here("clue-feather")
def clue_feather(m, v):
    blade(m, [(-0.24, 0.03, 0), (0, 0.09, 0.03), (0.28, 0.05, 0)], (0.05, 0.13, 0), "sparkWhite", 0.2, "solid", side=(0, 1))
    m.box(0.5, 0.05, 0.02).at(-0.04, 0, 0.01).paint("rockLight")


@here("captains-supper")
def captains_supper(m, v):
    """Three hats on the end of the table, and three mugs: they eat together now, and one of them shouts."""
    for x, z, colour, trim in ((-0.5, -0.24, "clothMustard", "clothNavy"), (0.1, 0.26, "clothPurple", "sunGold"), (0.7, -0.2, "clothNavy", "ivoryShade")):
        m.box(0.5, 0.05, 0.4).at(x, 0, z).paint(colour)
        m.box(0.28, 0.17, 0.26).at(x, 0.04, z).paint(colour)
        m.box(0.3, 0.05, 0.28).at(x, 0.05, z).paint(trim)
    for x, z in ((-0.2, 0.34), (0.42, 0.0), (0.98, 0.3)):
        m.lathe([(0.07, 0), (0.08, 0.17)], 7).at(x, 0, z).paint("brass")
    m.cylinder(0.05, 0.24, 6).at(0.2, 0, -0.32).paint("ivoryLight")
    m.lathe([(0.0, 0), (0.05, 0.06), (0.0, 0.2)], 6).at(0.2, 0.24, -0.32).paint("windowLit").use("glow")


# --- The Strongroom ------------------------------------------------------------------------------

strong = Room(FILE, "strongroom", GROUP)
strong.floor(tiles(("rockDark", "blackSandLight", "rockDark", "clothGrey"), 1.3), stub="blackSand", under="blackSandDark")


def riveted(m, long, high, edge):
    """Iron plates a hand thick, each held to the next by as many rivets as there was room for."""
    wide = long + THICK * 0.8
    m.box(wide, high, THICK).at(0, 0, -THICK / 2).paint("clothGrey")
    m.box(wide, 0.16, THICK + 0.1).at(0, high, -THICK / 2).paint("rockDark")
    count = max(1, round(long / 1.5))
    for i in range(count + 1):
        x = max(-long / 2 + 0.1, min(long / 2 - 0.1, -long / 2 + long * i / count))
        m.box(0.24, high, 0.08).at(x, 0, 0.04).paint("blackSandLight")
        for y in range(7):
            m.box(0.08, 0.08, 0.05).at(x, 0.3 + y * 0.62, 0.1).paint("rock")
    for y in (0.02, 2.2):
        m.box(long, 0.22, 0.09).at(0, y, 0.045).paint("blackSandLight")


strong.walls(riveted)


@here("vault-seal")
def vault_seal(m, v):
    """In the middle of the floor: seven pointers, one to each lock, and none of them agreed with the others."""
    m.cylinder(1.5, 0.02, 18).paint("brass")
    m.cylinder(1.3, 0.03, 18).paint("blackSandLight")
    for i, a in enumerate((125, 92, 58, 26, -26, -58, -92)):
        with m.group() as pointer:
            m.box(0.16, 0.02, 0.8).at(0, 0.03, 0.66).paint("brass")
        pointer.turn(a + 180)
    m.cylinder(0.4, 0.05, 10).paint("sunGold")
    m.cylinder(0.22, 0.06, 8).paint("blackSand")


@here("vault-door", sits="wall")
def vault_door(m, v):
    """The great door: round, as wide as a boat is long, with seven bolts that all go in from different sides."""
    m.box(4.6, 4.2, 0.2).at(0, 0, 0.1).paint("blackSandLight")
    with m.group() as disc:
        m.cylinder(1.85, 0.3, 20).paint("rockDark")
        m.cylinder(1.6, 0.36, 20).paint("iron")
        m.cylinder(0.62, 0.46, 12).paint("brass")
        m.cylinder(0.4, 0.5, 10).paint("sunGold")
        for i in range(7):
            a = math.radians(i * 360 / 7)
            with m.group() as bolt:
                m.box(0.26, 0.42, 1.0).at(0, 0, 1.3).paint("brass")
            bolt.turn(math.degrees(a))
        for i in range(14):
            a = math.radians(i * 360 / 14 + 13)
            m.ball(0.07).at(1.72 * math.sin(a), 0.3, 1.72 * math.cos(a)).paint("rockLight")
    disc.tilt(x=90).at(0, 2.05, 0.12)
    for x in (-0.24, 0.24):
        m.box(0.12, 0.5, 0.12).at(x, 1.8, 0.62).paint("bronze")
    m.box(1.5, 0.03, 0.5).at(0, 0, 0.56).paint("sparkWhite")


def lock_body(m, size):
    m.box(0.62 * size, 0.1, 0.5 * size).paint("blackSand")
    m.lathe([(0.24 * size, 0.08), (0.16 * size, 0.3 * size), (0.2 * size, 0.94 * size)], 8).paint("clothGrey")
    m.cylinder(0.23 * size, 0.08, 8).at(0, 0.92 * size, 0).paint("brass")
    # The bolt runs into the floor behind it, towards the door.
    m.box(0.14, 0.12, 0.6 * size).at(0, 0.02, -0.4 * size).paint("brass")


def lock_face(m, size):
    """A padlock with a face: a shackle for hair, keyholes for a mouth, and eyes that have been looking at a wall."""
    m.box(0.62 * size, 0.56 * size, 0.3 * size).paint("rockDark")
    m.box(0.5 * size, 0.46 * size, 0.34 * size).at(0, 0.05 * size, 0).paint("rock")
    for s in (-1, 1):
        m.box(0.1 * size, 0.34 * size, 0.12 * size).at(s * 0.2 * size, 0.52 * size, 0).paint("rockLight")
        m.cylinder(0.075 * size, 0.05, 8).tilt(x=90).at(s * 0.13 * size, 0.36 * size, 0.17 * size).paint("sparkWhite")
        m.box(0.05 * size, 0.06 * size, 0.03).at(s * 0.13 * size, 0.33 * size, 0.17 * size + 0.05).paint("eye")
    m.box(0.5 * size, 0.1 * size, 0.12 * size).at(0, 0.84 * size, 0).paint("rockLight")
    m.cylinder(0.075 * size, 0.04, 8).tilt(x=90).at(0, 0.2 * size, 0.17 * size).paint("windowLit").use("glow")
    m.box(0.07 * size, 0.13 * size, 0.04).at(0, 0.06 * size, 0.17 * size + 0.02).paint("windowLit").use("glow")


@person("iron-lock")
def iron_lock(m, v):
    lock_body(m, 1.0)


@head("iron-lock")
def iron_lock_head(m, v):
    lock_face(m, 1.0)


@person("small-lock")
def small_lock(m, v):
    lock_body(m, 0.6)


@head("small-lock")
def small_lock_head(m, v):
    lock_face(m, 0.62)


# --- The white room --------------------------------------------------------------------------------

white = Room(FILE, "white-room", GROUP)
white.floor(boards(("porcelain", "sparkWhite", "porcelain"), 0.5), stub="porcelainShade", under="porcelainShade")
white.walls(plain("porcelain", "sparkWhite", "porcelainShade"))


@here("ledger-desk")
def ledger_desk(m, v):
    """A plain desk, a plain chair, a saucer with thirteen coins, and the only ink in the room."""
    m.box(1.9, 0.08, 0.85).at(0, 0.8, 0).paint("sparkWhite")
    for x in (-0.82, 0.82):
        for z in (-0.32, 0.32):
            m.box(0.09, 0.8, 0.09).at(x, 0, z).paint("porcelainShade")
    m.box(0.5, 0.08, 0.46).at(0, 0.44, -0.78).paint("sparkWhite")
    m.box(0.5, 0.62, 0.07).at(0, 0.48, -1.0).paint("porcelainShade")
    for x in (-0.2, 0.2):
        m.box(0.07, 0.44, 0.4).at(x, 0, -0.78).paint("porcelainShade")
    # The book: open, and written in to the edges.
    for s in (-1, 1):
        with m.group() as half:
            m.box(0.42, 0.07, 0.56).at(s * 0.215, 0, 0).paint("clothNavy")
            m.box(0.39, 0.08, 0.51).at(s * 0.21, 0.02, 0).paint("ivoryLight")
            for i in range(7):
                m.box(0.3, 0.012, 0.025).at(s * 0.21, 0.1, -0.19 + i * 0.063).paint("eye")
                if i not in ((2, 4) if s > 0 else (1, 3, 5)):
                    m.box(0.33, 0.012, 0.014).at(s * 0.21, 0.108, -0.186 + i * 0.063).paint("canvasRed")
        half.tilt(z=s * 5).at(-0.1, 0.88, 0)
    m.lathe([(0.12, 0), (0.17, 0.04)], 10).at(0.66, 0.88, 0.14).paint("porcelainShade")
    for i in range(13):
        a = i * 2.4
        r = 0.02 + 0.009 * i
        m.cylinder(0.035, 0.02, 6).at(0.66 + r * math.cos(a), 0.91 + (i % 3) * 0.012, 0.14 + r * math.sin(a)).paint("sunGold")
    m.box(0.22, 0.15, 0.02).tilt(x=-18).at(0.66, 0.9, -0.12).paint("ivoryLight")
    m.cylinder(0.06, 0.1, 7).at(-0.7, 0.88, -0.2).paint("eye")
    m.box(0.02, 0.3, 0.02).tilt(z=20).at(-0.68, 0.94, -0.2).paint("rockLight")


@here("debt-shelf", sits="wall")
def debt_shelf(m, v):
    """Six parcels in brown paper, with names on them, and a clean square where a seventh might have been."""
    m.box(4.6, 0.09, 0.5).at(0, 1.3, 0.25).paint("sparkWhite")
    for x in (-2.0, 0, 2.0):
        m.box(0.08, 0.34, 0.36).at(x, 0.98, 0.18).paint("porcelainShade")
    for i, (w, h, d) in enumerate(((0.34, 0.5, 0.3), (0.4, 0.56, 0.32), (0.24, 1.2, 0.22), (0.56, 0.5, 0.2), (0.5, 0.5, 0.18), (0.42, 0.3, 0.3))):
        x = -1.95 + i * 0.72
        m.box(w, h, d).at(x, 1.39, 0.25).paint("crate")
        m.box(w + 0.03, 0.04, d + 0.03).at(x, 1.39 + h * 0.5, 0.25).paint("rope")
        m.box(0.04, h + 0.03, d + 0.03).at(x, 1.39, 0.25).paint("rope")
        m.box(0.16, 0.1, 0.02).at(x + 0.04, 1.39 + h * 0.62, 0.25 + d / 2 + 0.02).paint("ivoryLight")


# --- What was borrowed, where it is again ------------------------------------------------------------


@model("map-cross", "quests")
def map_cross(m, v):
    for t in (40, -44):
        m.box(1.0, 0.014 if t > 0 else 0.022, 0.17).turn(t).paint("sparkWhite")


@model("debt-clapper", "quests")
def debt_clapper(m, v):
    """A bell's tongue, polished, hung from a frame of its own until the bell has got used to it."""
    for s in (-1, 1):
        m.box(0.12, 1.3, 0.12).tilt(z=s * 8).at(s * 0.42, 0, 0).paint("ivoryShade")
    m.box(1.0, 0.14, 0.16).at(0, 1.26, 0).paint("ivoryLight")
    m.box(0.06, 0.6, 0.06).at(0, 0.62, 0).paint("rope")
    m.lathe([(0.0, 0), (0.15, 0.08), (0.17, 0.2), (0.07, 0.38), (0.06, 0.56)], 8).at(0, 0.24, 0).paint("sunGold")
    m.box(0.34, 0.16, 0.05).at(0.42, 0.7, 0.1).tilt(z=6).paint("canvasRed")


@model("debt-lamp", "quests")
def debt_lamp(m, v):
    """One of the lamps of the drowned village, with a blue ribbon from up there still on it."""
    m.cylinder(0.24, 0.08, 8).paint("fenStoneTop")
    m.lathe([(0.17, 0), (0.12, 0.1), (0.05, 0.14)], 8).at(0, 0.08, 0).paint("bronzeDark")
    m.box(0.32, 0.42, 0.32).at(0, 0.24, 0).paint("reedGlow").use("glow")
    for x in (-0.16, 0.16):
        for z in (-0.16, 0.16):
            m.box(0.05, 0.46, 0.05).at(x, 0.22, z).paint("bronzeDark")
    m.pyramid(0.46, 0.22, 0.46).at(0, 0.68, 0).paint("bronze")
    m.cylinder(0.09, 0.04, 8).tilt(x=90).at(0, 0.98, 0).paint("bronzeDark")
    m.box(0.36, 0.09, 0.05).at(0, 0.62, 0.18).paint("canvasBlue")
    m.light(0, 0.6, 0)


@model("debt-spoon", "quests")
def debt_spoon(m, v):
    """The length of an oar, leaned on two hooks of black iron."""
    for s in (-1, 1):
        m.box(0.12, 1.25, 0.12).at(s * 0.5, 0, -0.1).paint("iron")
        m.box(0.12, 0.1, 0.3).at(s * 0.5, 1.14, 0.02).paint("iron")
    with m.group() as handle:
        m.box(1.9, 0.09, 0.09).at(0.2, 0, 0).paint("sunGold")
        m.ball(0.3).scale(1.3, 0.5, 0.9).at(-0.98, -0.04, 0).paint("sunGold")
        m.ball(0.21).scale(1.3, 0.4, 0.9).at(-0.98, 0.09, 0).paint("bootLeatherLight")
        m.box(0.1, 0.16, 0.16).at(1.14, -0.03, 0).paint("canvasRed")
    handle.tilt(z=4).at(0, 1.26, 0.06)


@model("debt-cock", "quests")
def debt_cock(m, v):
    """The weathercock of the old quay. It points where it likes."""
    m.cylinder(0.26, 0.12, 8).paint("rockDark")
    m.cylinder(0.05, 1.5, 6).at(0, 0.1, 0).paint("iron")
    for t in (0, 90):
        m.box(0.9, 0.05, 0.05).turn(t).at(0, 1.12, 0).paint("iron")
    for x, z in ((0.45, 0), (-0.45, 0), (0, 0.45), (0, -0.45)):
        m.box(0.1, 0.12, 0.1).at(x, 1.09, z).paint("sunGold")
    with m.group() as bird:
        m.box(0.56, 0.3, 0.08).paint("sunGold")
        m.box(0.2, 0.34, 0.08).at(0.3, 0.16, 0).paint("sunGold")
        m.box(0.14, 0.07, 0.09).at(0.46, 0.36, 0).paint("coralOrange")
        m.box(0.2, 0.12, 0.09).at(0.3, 0.5, 0).paint("canvasRed")
        for i in range(3):
            m.box(0.12, 0.42 - i * 0.09, 0.07).tilt(z=24 + i * 22).at(-0.28 - i * 0.05, 0.14, 0).paint(("canvasRed", "clothMustard", "canvasRed")[i])
        m.box(0.05, 0.05, 0.1).at(0.34, 0.4, 0).paint("eye")
    bird.turn(-28).at(0, 1.58, 0)


@model("debt-wheel", "quests")
def debt_wheel(m, v):
    """A small wheel out of a very large clock, back on its pin."""
    m.box(0.7, 0.14, 0.5).paint("gardenWall")
    for s in (-1, 1):
        m.box(0.1, 0.72, 0.12).at(0, 0.12, s * 0.17).paint("bronzeDark")
    with m.group() as wheel:
        m.cylinder(0.4, 0.09, 16).paint("brass")
        m.cylinder(0.27, 0.11, 12).paint("sunGold")
        m.cylinder(0.09, 0.18, 7).at(0, -0.04, 0).paint("bronzeDark")
        for i in range(12):
            a = math.radians(i * 30)
            m.box(0.11, 0.09, 0.11).turn(-i * 30).at(0.43 * math.cos(a), 0, 0.43 * math.sin(a)).paint("brass")
    wheel.tilt(x=90).at(0, 0.8, -0.045)


@model("debt-boots", "quests")
def debt_boots(m, v):
    """A child's, for walking on ground. The laces are still tied to each other."""
    m.box(0.62, 0.06, 0.5).paint("crate")
    for s in (-1, 1):
        m.box(0.17, 0.12, 0.34).at(s * 0.13, 0.06, 0.04).paint("canvasRed")
        m.box(0.17, 0.26, 0.18).at(s * 0.13, 0.16, -0.05).paint("canvasRed")
        m.box(0.19, 0.05, 0.2).at(s * 0.13, 0.4, -0.05).paint("canvas")
        m.box(0.19, 0.04, 0.37).at(s * 0.13, 0.05, 0.04).paint("bootLeatherDark")
        for y in (0.22, 0.3):
            m.box(0.1, 0.025, 0.02).at(s * 0.13, y, 0.05).paint("paintWhite")
    m.box(0.26, 0.03, 0.03).at(0, 0.36, 0.05).paint("paintWhite")
    m.box(0.2, 0.13, 0.02).tilt(x=-12).at(0, 0.06, 0.27).paint("ivoryLight")


@model("bobber-paper-promise", "bobbers", sits="water")
def paper_promise(m, v):
    """A paper boat, folded out of a large I.O.U. Some of the ink shows."""
    m.loft(
        [
            [(-0.26, 0.12, 0.0), (-0.24, 0.1, 0.02), (-0.24, 0.08, -0.02)],
            [(-0.12, -0.07, -0.05), (-0.12, 0.08, -0.13), (-0.12, 0.08, 0.13), (-0.12, -0.07, 0.05)][:3],
            [(0.12, -0.07, -0.05), (0.12, 0.08, -0.13), (0.12, 0.08, 0.13), (0.12, -0.07, 0.05)][:3],
            [(0.26, 0.12, 0.0), (0.24, 0.1, 0.02), (0.24, 0.08, -0.02)],
        ]
    ).paint("porcelain")
    m.pyramid(0.26, 0.26, 0.1).at(0, 0.05, 0).paint("sparkWhite")
    m.box(0.13, 0.02, 0.02).at(0, 0.12, 0.045).paint("canvasRed")
    m.box(0.09, 0.02, 0.02).at(0, 0.17, 0.035).paint("eye")
