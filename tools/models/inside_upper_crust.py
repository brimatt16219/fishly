"""
Upper Crust (task 5.73.3): three warm rooms of crumb in a loaf as large as a hill, the
hole between two roots that leads down to them, and who lives there. The outlines are
in packages/content/src/insides/upperCrust.json, and what stands where in upperCrust.ts
beside it.
"""

import math

from bobbers import bobber
from insides import Room, THICK
from kit import model
from kit_growth import limb
from townsfolk import FRONT, HEAD, arm, body, eyes, hair_cap, head_of, legs, skull, townsperson

GROUP = "inside-upper-crust"
CRUMB, CRUMB_DARK, CRUMB_PALE = "lampPaper", "woodPale", "canvas"
CRUST, CRUST_DARK, CRUST_PALE = "crate", "plank", "wheat"


def thing(name, variants=1, sits="ground"):
    return model(name, GROUP, variants=variants, sits=sits)


def _disc(sides=8):
    return [(math.sin(i / sides * math.tau), math.cos(i / sides * math.tau)) for i in range(sides)]


def crumb(main, hole, skin):
    """A wall of the inside of a loaf: soft, full of holes of every size, with the crust as its upper edge."""

    def face(m, long, high, edge):
        wide = long + THICK * 0.9
        m.box(wide, high, THICK).at(0, 0, -THICK / 2).paint(main)
        for i in range(max(2, int(long * 1.5))):
            r = m.pick((0.1, 0.14, 0.2, 0.3))
            x = m.between(-long / 2 + 0.4, long / 2 - 0.4)
            y = m.between(0.35, high - 0.9)
            m.cylinder(r, 0.04, 7).tilt(x=90).scale(1.3, 1, 1).at(x, y, 0.0).paint(hole)
        # It bulges at the foot, where it has settled.
        count = max(1, round(long / 1.7))
        each = long / count
        for i in range(count):
            h = 0.34 + 0.16 * ((i * 3 + edge.way) % 3)
            x = -long / 2 + (i + 0.5) * each
            m.loft([[(x - each / 2, 0, -0.05), (x + each / 2, 0, -0.05), (x + each / 2, 0, 0.26), (x - each / 2, 0, 0.26)], [(x - each / 2, h, -0.05), (x + each / 2, h, -0.05), (x + each * 0.4, h, 0.1), (x - each * 0.4, h, 0.1)]]).paint(main if i % 2 else hole)
        m.box(wide, 0.3, THICK + 0.12).at(0, high - 0.24, -THICK / 2 + 0.06).paint(skin)
        m.box(wide, 0.14, THICK + 0.24).at(0, high + 0.04, -THICK / 2 + 0.06).paint(CRUST_DARK)

    return face


def soft_floor(colours, spots):
    """A floor of one piece, trodden into flat rounds."""

    def lay(m, room, outline, y, free):
        from insides import grow, slab, within

        slab(m, outline, y, 0.1, [o for _, o in room.pools.values()]).paint(colours[0])
        xs, zs = [x for x, _ in outline], [z for _, z in outline]
        done = tries = 0
        while done < spots and tries < 900:
            tries += 1
            x, z, r = m.between(min(xs), max(xs)), m.between(min(zs), max(zs)), m.between(0.3, 0.95)
            ring = [(x + r * a * 1.2, z + r * b) for a, b in _disc(8)]
            if not all(within(outline, px, pz) and free(px, pz) for px, pz in ring):
                continue
            m.land(ring, y + 0.012 * (1 + done % 3), y - 0.05, 0.02).paint(colours[1 + done % (len(colours) - 1)])
            done += 1

    return lay


_heel = Room("upperCrust.json", "crust-heel", GROUP)
_heel.floor(soft_floor((CRUST, CRUST_PALE, "crateDark", CRUST), 26), stub=CRUST_DARK, under="barrel")
_heel.walls(crumb(CRUST, "crateDark", "barrel"))

_kitchen = Room("upperCrust.json", "crust-kitchen", GROUP)
_kitchen.floor(soft_floor((CRUMB, CRUMB_PALE, CRUMB_DARK, "ivoryWarm"), 44), stub=CRUMB_DARK, under=CRUST_DARK)
_kitchen.walls(crumb(CRUMB, CRUMB_DARK, CRUST))

_marmalade = Room("upperCrust.json", "crust-marmalade", GROUP)
_marmalade.floor(soft_floor((CRUMB_DARK, "emberFilm", CRUMB_DARK, "wheat"), 40), stub=CRUST, under=CRUST_DARK, rim="mapleOrange")
_marmalade.walls(crumb("emberFilm", "crate", CRUST_DARK))


@model("crust-hole", "islet-windfall-orchard", sits="free")
def crust_hole(m, v):
    """The way down, to +z: two roots, the crust of something very large between them, a hole in it, crumbs before it."""
    m.lathe([(2.1, -0.1), (1.95, 0.5), (1.3, 1.15), (0, 1.4)], 12).scale(1, 1, 0.8).at(0, 0, -0.5).paint(CRUST)
    m.lathe([(1.55, 0.86), (1.0, 1.26), (0, 1.46)], 10).scale(1, 1, 0.8).at(0, 0, -0.5).paint(CRUST_DARK)
    for a in (-0.5, 0.1, 0.7):
        m.box(1.0, 0.06, 0.12).turn(24).at(a * 0.7, 1.3 - abs(a) * 0.16, -0.3 + a * 0.5).paint(CRUST_PALE)
    m.cylinder(0.72, 0.4, 11).tilt(x=90).at(0, 0.62, 0.86).paint(CRUMB)
    m.cylinder(0.56, 0.42, 11).tilt(x=90).at(0, 0.6, 0.88).paint("barrel")
    m.cylinder(0.42, 0.44, 10).tilt(x=90).at(0, 0.5, 0.89).paint("windowLit").use("glow")
    for side in (-1, 1):
        limb(m, [(side * 2.3, -0.1, 1.3, 0.2), (side * 1.55, 0.5, 0.6, 0.27), (side * 1.0, 1.4, -0.3, 0.3), (side * 0.7, 1.7, -1.5, 0.34)], "steamRoot" if side > 0 else "steamRootTop", 6)
    for x, z, r in ((-0.6, 1.7, 0.14), (0.3, 2.0, 0.1), (0.75, 1.6, 0.17), (-0.2, 2.3, 0.08)):
        m.rock(r, 0.2).at(x, 0, z).paint(CRUMB)
    m.light(0, 0.6, 1.5)
    m.stands(3.2, 1.8, 0, -0.3)


# --- On the walls ------------------------------------------------------------------


@thing("crust-window", variants=3, sits="wall")
def crust_window(m, v):
    """A window of boiled sugar, poured into a round hole: six panes, no two of a thickness."""
    colours = (("paneRose", "blossomLight", "paneAmber"), ("paneAmber", "oddGold", "paneTeal"), ("paneTeal", "poolFilm", "paneRose"))[v]
    m.cylinder(0.78, 0.12, 12).tilt(x=90).at(0, 1.75, 0.0).paint(CRUST_DARK)
    for i in range(6):
        with m.group() as pane:
            m.loft([[(0, 0, z), (0.36, 0.56, z), (-0.36, 0.56, z)] for z in (0.1, 0.17)]).paint(colours[i % 3]).use("window")
        # Round about its middle: a turn in the plane of the wall.
        pane.tilt(z=i * 60).at(0, 1.75, 0)
    m.cylinder(0.09, 0.1, 6).tilt(x=90).at(0, 1.75, 0.14).paint(CRUST_PALE)
    # What has run down, and set.
    for x, h in ((-0.3, 0.3), (0.2, 0.5)):
        m.box(0.07, h, 0.05).at(x, 1.02 - h, 0.05).paint(colours[0])
    m.light(0, 1.75, 0.22)


@thing("crust-door")
def crust_door(m, v):
    """A door of rusk in a frame of crust, held shut by a bent spoon."""
    m.box(1.4, 2.0, 0.12).at(0, 0, 0.05).paint(CRUST_DARK)
    m.cylinder(0.7, 0.12, 12).tilt(x=90).at(0, 2.0, -0.01).paint(CRUST_DARK)
    m.box(1.1, 1.95, 0.12).at(0, 0, 0.12).paint(CRUST_PALE)
    m.cylinder(0.55, 0.12, 12).tilt(x=90).at(0, 1.95, 0.06).paint(CRUST_PALE)
    for y in (0.5, 1.0, 1.5):
        m.box(1.0, 0.06, 0.05).at(0, y, 0.19).paint(CRUST)
    m.box(0.07, 0.4, 0.07).at(0.38, 0.9, 0.22).paint("fishSilver")
    m.ball(0.09).at(0.38, 0.78, 0.22).paint("fishSilver")


@thing("crust-soft-spot", sits="wall")
def crust_soft_spot(m, v):
    """A place in the wall as wide as a thumb is for somebody much larger: pressed in, and a crack of light in it."""
    m.cylinder(0.62, 0.06, 11).tilt(x=90).at(0, 1.1, -0.02).paint(CRUMB_DARK)
    m.cylinder(0.44, 0.07, 10).tilt(x=90).at(0, 1.08, -0.02).paint(CRUST)
    m.box(0.3, 0.04, 0.05).at(0, 0.94, 0.06).paint("windowLit").use("flame")
    m.box(0.04, 0.16, 0.05).at(0.13, 0.96, 0.06).paint("windowLit").use("flame")


# --- In the heel ---------------------------------------------------------------------


@thing("crust-counter")
def crust_counter(m, v):
    """A counter cut from the crust: three buns, a price that has been rubbed out, a bell."""
    m.box(3.0, 0.94, 0.9).paint(CRUST_DARK)
    m.box(3.2, 0.1, 1.06).at(0, 0.94, 0).paint(CRUST_PALE)
    for i in range(4):
        m.box(0.6, 0.66, 0.05).at(-1.12 + i * 0.75, 0.14, 0.46).paint(CRUST)
    for x in (0.1, 0.55, 1.0):
        m.lathe([(0.17, 0), (0.2, 0.08), (0.12, 0.17), (0, 0.2)], 8).at(x, 1.04, 0.06).paint(("mapleOrange", "crate", "emberMid")[round(x * 2)])
        m.box(0.14, 0.02, 0.05).at(x, 1.22, 0.06).paint("paintWhite")
    m.lathe([(0.11, 0), (0.09, 0.07), (0, 0.11)], 8).at(-1.2, 1.04, 0.2).paint("brass")


@thing("crust-rack")
def crust_rack(m, v):
    """A rack of loaves to cool, each resting, none of them what one does not say."""
    for x in (-0.75, 0.75):
        for z in (-0.24, 0.24):
            m.box(0.07, 1.8, 0.07).at(x, 0, z).paint("iron")
    for j, y in enumerate((0.3, 0.85, 1.4)):
        m.box(1.6, 0.05, 0.6).at(0, y, 0).paint("iron")
        for i in range(3):
            if (i + j) % 4 == 3:
                continue
            with m.group() as loaf:
                m.lathe([(0.2, 0), (0.22, 0.08), (0.14, 0.2), (0, 0.24)], 8).scale(1, 1, 1.25).paint(("crate", "plank", "emberMid")[(i + j) % 3])
                m.box(0.2, 0.03, 0.05).at(0, 0.2, 0).paint(CRUST_PALE)
            loaf.at(-0.5 + i * 0.5, y + 0.05, 0)


@thing("crust-crumbs", variants=2)
def crust_crumbs(m, v):
    """Crumbs that have come down, as large as footstools."""
    for i in range(4 + v * 2):
        a, r = i * 2.4 + v, 0.16 + 0.2 * i ** 0.6
        m.rock(m.between(0.16, 0.36), 0.18).at(r * math.sin(a), 0, r * math.cos(a)).paint((CRUMB, CRUMB_DARK, CRUST_PALE)[i % 3])


@thing("crust-mat")
def crust_mat(m, v):
    """A mat that is a waffle."""
    m.box(1.4, 0.06, 0.9).paint("crateDark")
    for i in range(4):
        m.box(0.07, 0.04, 0.9).at(-0.52 + i * 0.35, 0.05, 0).paint("crate")
    for i in range(3):
        m.box(1.4, 0.04, 0.07).at(0, 0.05, -0.3 + i * 0.3).paint("crate")
    m.stands()


# --- In the kitchen ---------------------------------------------------------------------


@thing("crust-oven")
def crust_oven(m, v):
    """The oven: a dome of brick, a mouth of embers, a paddle leaning on it, and a chimney into the roof of the loaf."""
    m.lathe([(1.7, 0), (1.7, 0.7), (1.45, 1.5), (0.8, 2.05), (0, 2.2)], 12).scale(1, 1, 0.8).paint("kilnBrick")
    for y, r in ((0.35, 1.74), (0.9, 1.66), (1.4, 1.5)):
        m.lathe([(r, y - 0.03), (r + 0.03, y), (r, y + 0.03)], 12).scale(1, 1, 0.8).paint("ivoryShade")
    m.box(1.5, 0.16, 0.7).at(0, 0.6, 1.3).paint("ruinTop")
    m.box(1.2, 0.8, 0.3).at(0, 0.72, 1.12).paint("rustStoneDark")
    m.cylinder(0.6, 0.3, 11).tilt(x=90).at(0, 1.44, 0.97).paint("rustStoneDark")
    m.box(0.94, 0.62, 0.1).at(0, 0.76, 1.25).paint("emberPetal").use("flame")
    for x, h in ((-0.3, 0.4), (0.02, 0.56), (0.32, 0.34)):
        m.cone(0.13, h, 5).at(x, 0.78, 1.34).paint("emberGold").use("flame")
    m.box(0.6, 1.8, 0.6).at(0, 2.0, -0.4).paint("kilnBrick")
    with m.group() as paddle:
        m.box(0.07, 1.8, 0.05).paint("woodPale")
        m.box(0.46, 0.5, 0.04).at(0, 1.8, 0).paint("woodPale")
    paddle.tilt(x=-14, z=8).at(1.55, 0, 1.3)
    m.light(0, 1.1, 1.6)


@thing("crust-table")
def crust_table(m, v):
    """The table, a slice laid on four bread sticks: supper for however many come."""
    for x in (-1.2, 1.2):
        for z in (-0.5, 0.5):
            m.cylinder(0.1, 0.74, 6).at(x, 0, z).paint("crate")
    m.box(3.0, 0.16, 1.5).at(0, 0.74, 0).paint(CRUST_DARK).bevel(0.07)
    m.box(2.8, 0.04, 1.3).at(0, 0.89, 0).paint(CRUMB)
    m.box(0.36, 0.2, 0.24).at(0.8, 0.93, 0.1).paint("coralYellow")
    m.box(0.5, 0.03, 0.34).at(0.8, 0.92, 0.1).paint("porcelain")
    for x, z in ((-1.0, 0.35), (-0.2, -0.36), (0.1, 0.4)):
        m.cylinder(0.2, 0.03, 9).at(x, 0.93, z).paint("porcelain")
        m.box(0.2, 0.05, 0.16).turn(20 * x).at(x, 0.95, z).paint("crate")
    m.lathe([(0.13, 0), (0.15, 0.16), (0.09, 0.28)], 8).at(-0.55, 0.93, 0).paint("mapleOrange")


@thing("crust-trough")
def crust_trough(m, v):
    """A trough with dough in it, which is up over the edge, and coming."""
    m.loft([[(-0.8, 0.3, -0.36), (0.8, 0.3, -0.36), (0.8, 0.3, 0.36), (-0.8, 0.3, 0.36)], [(-1.05, 0.86, -0.52), (1.05, 0.86, -0.52), (1.05, 0.86, 0.52), (-1.05, 0.86, 0.52)]]).paint("woodPale")
    for x in (-0.6, 0.6):
        m.box(0.12, 0.34, 0.9).at(x, 0, 0).paint("plank")
    m.lathe([(0.8, 0.8), (0.86, 1.0), (0.5, 1.28), (0, 1.36)], 10).scale(1.15, 1, 0.62).paint("canvas")
    m.lathe([(0.3, 0), (0.24, 0.3), (0.1, 0.44)], 7).at(0.7, 0.5, 0.48).paint("canvas")


@thing("crust-toast")
def crust_toast(m, v):
    """A screen of two slices of toast before a draught, one with a bite out of its corner."""
    for i, (x, t) in enumerate(((-0.52, 14), (0.52, -14))):
        with m.group() as slice_:
            m.box(1.0, 1.35, 0.16).paint(CRUST_DARK)
            m.box(1.12, 0.36, 0.16).at(0, 1.2, 0).paint(CRUST_DARK)
            for z in (-0.09, 0.09):
                m.box(0.84, 1.2, 0.02).at(0, 0.1, z).paint("emberMid")
                m.box(0.92, 0.24, 0.02).at(0, 1.24, z).paint("emberMid")
        slice_.turn(t).at(x, 0, 0)
    m.box(0.34, 0.2, 0.2).at(0.9, 1.4, 0.12).paint(CRUMB)


@thing("crust-sacks")
def crust_sacks(m, v):
    """Flour, three sacks, one of which has been sat on."""
    for x, z, h in ((-0.4, 0, 0.9), (0.42, 0.1, 0.76), (0.05, 0.6, 0.5)):
        m.lathe([(0.34, 0), (0.4, h * 0.4), (0.3, h * 0.84), (0.14, h * 0.9), (0.2, h)], 8).at(x, 0, z).paint("canvas")
        m.lathe([(0.17, h * 0.84), (0.17, h * 0.92)], 8).at(x, 0, z).paint("rope")
        m.box(0.24, 0.2, 0.05).at(x, h * 0.36, z + 0.37).paint("paintRed")


@thing("crust-nibbled")
def crust_nibbled(m, v):
    """A hole in the wall that was smaller before: a rise of crumb with a boy's bites round it."""
    m.lathe([(0.95, 0), (0.86, 0.7), (0.5, 1.2), (0, 1.3)], 10).scale(1.2, 1, 0.7).paint(CRUMB)
    m.cylinder(0.5, 0.3, 9).tilt(x=90).at(0, 0.6, 0.5).paint(CRUMB_DARK)
    m.cylinder(0.34, 0.32, 8).tilt(x=90).at(0, 0.58, 0.52).paint(CRUST_DARK)
    for i in range(7):
        a = i / 7 * math.tau
        m.cylinder(0.14, 0.3, 6).tilt(x=90).at(0.5 * math.sin(a), 0.6 + 0.46 * math.cos(a), 0.48).paint(CRUMB_DARK)


# --- By the marmalade ------------------------------------------------------------------------


@thing("crust-peel", variants=2, sits="water")
def crust_peel(m, v):
    """A slice of peel that floats: a rind, a pith, and a span of clear orange."""
    r = (1.0, 0.72)[v]
    half = [(r * math.sin(a), r * math.cos(a)) for a in (math.radians(-90 + i * 22.5) for i in range(9))]
    m.land(half, 0.06, -0.08).paint("coralOrange")
    m.land([(x * 0.88, z * 0.88 + 0.02) for x, z in half], 0.08, 0).paint("oddGold")
    for i in range(4):
        a, b = math.radians(-84 + i * 43), math.radians(-48 + i * 43)
        m.land([(0.04 * math.sin((a + b) / 2), 0.12), (r * 0.78 * math.sin(a), r * 0.78 * math.cos(a) + 0.04), (r * 0.78 * math.sin(b), r * 0.78 * math.cos(b) + 0.04)], 0.1, 0.02).paint("emberGold").use("glow")


@thing("crust-spoon")
def crust_spoon(m, v):
    """A spoon longer than a boat, left standing in the pot's corner."""
    with m.group() as spoon:
        m.box(0.2, 2.9, 0.1).at(0, 0.6, 0).paint("fishSilver")
        m.lathe([(0.1, -0.1), (0.44, 0.1), (0.5, 0.5), (0.2, 1.0)], 9).scale(1, 1, 0.3).paint("fishSilver")
        m.lathe([(0.2, 0.1), (0.36, 0.3), (0.2, 0.7)], 8).scale(1, 1, 0.3).at(0, 0, 0.07).paint("emberGold")
        m.box(0.42, 0.36, 0.12).at(0, 3.4, 0).paint("fishSilver")
    spoon.tilt(z=-20).at(0.3, 0, 0)


@thing("crust-jars")
def crust_jars(m, v):
    """Jars, filled, with a cloth over each: this year, last year, and one with no year on it."""
    for x, z, r, h, cloth in ((-0.5, 0, 0.36, 0.7, "paintRed"), (0.3, -0.1, 0.42, 0.9, "clothTeal"), (0.0, 0.55, 0.26, 0.5, "canvas")):
        m.cylinder(r, h, 9).at(x, 0, z).paint("emberGold").use("glow")
        m.box(r * 1.1, h * 0.4, 0.04).at(x, h * 0.26, z + r * 0.95).paint("paintWhite")
        m.lathe([(r * 1.16, h - 0.1), (r * 1.02, h + 0.04), (0, h + 0.12)], 9).at(x, 0, z).paint(cloth)


# --- Its people --------------------------------------------------------------------------------


@townsperson("cobb")
def cobb(m, v):
    """Clementine Cobb: round as a cob, an apron as white as flour because it is flour, a rolling pin."""
    legs(m, "clothPurple", "bootLeather", leg=0.18)
    m.lathe([(0.42, 0.24), (0.44, 0.5), (0.36, 0.76)], 10).paint("clothPurple")
    m.lathe([(0.36, 0.7), (0.38, 0.92), (0.28, 1.24)], 10).scale(1, 1, 0.84).paint("blossom")
    m.box(0.5, 0.76, 0.06).at(0, 0.32, 0.37).paint("paintWhite")
    m.box(0.34, 0.3, 0.06).at(0, 0.86, 0.3).paint("paintWhite")
    m.lathe([(0.45, 0.72), (0.45, 0.8)], 10).paint("paintWhite")
    for x, y in ((-0.12, 0.5), (0.1, 0.62), (0.05, 0.96)):
        m.box(0.1, 0.05, 0.02).at(x, y, 0.405 if y < 0.8 else 0.335).paint(CRUST_PALE)
    arm(m, -1, "blossom", "skinTan", width=0.6, forward=10, bend=84, upper=0.26, lower=0.26)
    hand = arm(m, 1, "blossom", "skinTan", width=0.6, forward=26, bend=60, upper=0.26, lower=0.26)
    with hand:
        m.cylinder(0.07, 0.5, 8).tilt(z=90).at(0.25, -0.28, 0.06).paint("woodPale")


@head_of("cobb")
def cobb_head(m, v):
    skull(m, "skinTan")
    eyes(m, height=0.08)
    hair_cap(m, "hairDark", height=0.12, back=0.26)
    m.lathe([(0.27, 0), (0.33, 0.12), (0.3, 0.3), (0, 0.36)], 9).at(0, 0.48, -0.02).paint("paintWhite")
    m.box(0.12, 0.04, 0.03).at(0, 0.11, FRONT).paint("inkRed")
    m.box(0.1, 0.05, 0.03).at(-0.15, 0.17, FRONT).paint("paintWhite")
    for x in (-0.16, 0.16):
        m.box(0.08, 0.05, 0.02).at(x, 0.13, FRONT).paint("blush")


@townsperson("morsel")
def morsel(m, v):
    """Morsel: small, both cheeks full, a crust behind his back that he is not eating."""
    legs(m, "clothNavy", "bootLeather", hip=0.38, leg=0.15)
    body(m, "mapleOrange", width=0.4, depth=0.28, hip=0.38, height=0.38, belt="clothNavy")
    m.box(0.24, 0.24, 0.03).at(0, 0.44, 0.15).paint("clothNavy")
    arm(m, -1, "mapleOrange", "skinMid", width=0.4, thick=0.12, neck=0.76, forward=-34, bend=20, upper=0.19, lower=0.2)
    hand = arm(m, 1, "mapleOrange", "skinMid", width=0.4, thick=0.12, neck=0.76, forward=40, bend=96, upper=0.19, lower=0.2)
    with hand:
        m.box(0.2, 0.1, 0.18).at(0, -0.26, 0.02).paint(CRUST)
        m.box(0.16, 0.07, 0.14).at(0, -0.29, 0.02).paint(CRUMB)


@head_of("morsel")
def morsel_head(m, v):
    skull(m, "skinMid")
    eyes(m, height=0.12)
    hair_cap(m, "hairGinger", height=0.14, back=0.24)
    m.box(0.12, 0.12, 0.12).turn(20).at(0.06, 0.56, 0.06).paint("hairGinger")
    # Both cheeks.
    for x in (-0.2, 0.2):
        m.box(0.16, 0.16, 0.12).at(x, 0.06, 0.17).paint("blush")
    for x, y in ((-0.07, 0.07), (0.03, 0.05), (0.09, 0.09)):
        m.box(0.04, 0.04, 0.03).at(x, y, FRONT).paint(CRUST_PALE)


@bobber("pat-of-butter")
def pat_of_butter(m, v):
    """A pat of butter, stamped with an ear of wheat, on a cork."""
    m.cylinder(0.1, 0.12, 7).at(0, -0.13, 0).paint("crate")
    m.box(0.28, 0.13, 0.22).at(0, 0, 0).paint("coralYellow").bevel(0.02)
    m.box(0.2, 0.03, 0.14).at(0, 0.125, 0).paint("oddGold")
    m.box(0.03, 0.03, 0.12).at(0, 0.14, 0).paint("sunGold")
