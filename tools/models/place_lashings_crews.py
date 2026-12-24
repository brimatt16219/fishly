"""
What the three crews of Lashings give, and who came to the town with them
(tasks 5.67.3 and 5.116.3): one of the dead, the seller and the gull at the
customs; the third gangway let down; a hat, a tool and a ship from each crew;
the Purser as he sits on a shoulder; and a tooth.

The ships are measured by `packages/content/src/places/crews/ships.ts`: a deck
is flat where people walk, at the heights that file gives.
"""

import math

from character import TOP
from fleet import cloth, floor, fore_aft, jib, lantern, shell, sides, spar, stripe, wheel
from kit import model
from kit_growth import blade, limb
from townsfolk import FRONT, HIP, arm, body, eyes, hair_cap, legs, skull

TOWN = "islet-lashings"


def person(name):
    return model("townsfolk-" + name, TOWN)


def head(name):
    return model("townsfolk-" + name + "-head", TOWN, sits="joint")


# --- One of the Overdue ----------------------------------------------------------------


@person("dot")
def dot(m, v):
    """Dot Lately, who is late: an apron, a tray with nothing on it, and nothing at all below the hem."""
    # She stops a hand over the boards, and drips.
    m.cylinder(0.2, 0.012, 8).at(0.05, 0, 0.02).paint("poolFilm")
    m.lathe([(0.02, 0.1), (0.14, 0.2), (0.1, 0.32)], 7).at(0.1, 0, -0.16).paint("ghostWall")
    m.lathe([(0.1, 0.16), (0.3, 0.26), (0.42, 0.4), (0.36, 0.6), (0.27, HIP + 0.1)], 9).paint("ghostPath")
    for i in range(5):
        a = math.radians(i * 72 + 20)
        limb(m, [(math.sin(a) * 0.33, 0.34, math.cos(a) * 0.33, 0.08), (math.sin(a) * 0.3, 0.12, math.cos(a) * 0.3, 0.0)], "ghostWall", 4)
    body(m, "ghostPath", width=0.48, depth=0.3)
    m.box(0.36, 0.86, 0.04).at(0, 0.34, 0.31).tilt(x=-9).paint("moonWhite")
    m.box(0.52, 0.07, 0.34).at(0, HIP + 0.04, 0).paint("moonWhite")
    m.box(0.3, 0.1, 0.05).at(0, HIP + 0.01, -0.18).paint("moonWhite")
    # A tray held level, as somebody does who has carried a great many.
    hand = arm(m, 1, "ghostPath", "ghostWall", width=0.48, forward=30, bend=74, upper=0.28, lower=0.28)
    with hand, m.group() as tray:
        m.cylinder(0.27, 0.035, 10).paint("moonWhite")
        m.cylinder(0.22, 0.02, 10).at(0, 0.03, 0).paint("ghostWall")
        m.lathe([(0.05, 0), (0.07, 0.1)], 7).at(0.08, 0.04, 0.05).paint("spiritPale")
    tray.at(0, -0.32, 0.02).tilt(x=104)
    arm(m, -1, "ghostPath", "ghostWall", width=0.48, forward=12, bend=26, out=8)


@head("dot")
def dot_head(m, v):
    skull(m, "moonWhite")
    eyes(m, height=0.1)
    hair_cap(m, "ghostCloth", back=0.26)
    m.ball(0.15).at(0, 0.46, -0.1).paint("ghostCloth")
    # A cap that was starched once, and a drop on it that does not fall.
    m.box(0.36, 0.14, 0.1).at(0, 0.48, 0.13).tilt(x=-12).paint("moonWhite")
    for s in (-1, 1):
        m.box(0.1, 0.05, 0.03).at(s * 0.15, 0.13, FRONT).paint("ghostPath")
    m.box(0.13, 0.04, 0.03).at(0, 0.08, FRONT).paint("ghostCloth")


# --- The seller --------------------------------------------------------------------------


@person("jethro")
def jethro(m, v):
    """Jethro Knockdown: a long coat hung on the inside with everything there is, held open for a second."""
    legs(m, "parasolRed", "bootLeatherDark", leg=0.18)
    body(m, "clothMustard", width=0.48, depth=0.34)
    m.box(0.52, 0.12, 0.38).at(0, HIP, 0).paint("parasolDark")
    for y in (0.86, 1.0, 1.12):
        m.box(0.06, 0.06, 0.03).at(0, y, 0.18).paint("sunGold")
    # The coat: long behind, and its two sides thrown wide.
    m.loft([[(-w, y, -0.2), (w, y, -0.2), (w, y, -0.28), (-w, y, -0.28)] for y, w in ((0.2, 0.42), (0.7, 0.32), (1.22, 0.3))]).paint("wreckTar")
    for s in (-1, 1):
        with m.group() as side:
            m.box(0.46, 0.92, 0.05).at(s * 0.23, 0, 0).paint("wreckTar")
            m.box(0.4, 0.86, 0.03).at(s * 0.23, 0.03, 0.03).paint("parasolRed")
            # What hangs in it: spoons, a watch, a fish, somebody's key.
            for i, (u, y, what) in enumerate(((0.1, 0.66, "sunGold"), (0.24, 0.6, "fishSilver"), (0.37, 0.68, "brass"), (0.12, 0.34, "fishSilver"), (0.3, 0.3, "sunGold"), (0.22, 0.08, "brass"))):
                m.box(0.07, 0.14 if i % 2 else 0.09, 0.03).at(s * u, y, 0.055).paint(what)
        side.turn(-s * 38).at(s * 0.24, 0.24, 0.02)
    arm(m, 1, "wreckTar", "skinTan", width=0.5, out=58, forward=18, bend=20)
    arm(m, -1, "wreckTar", "skinTan", width=0.5, out=58, forward=18, bend=20)


@head("jethro")
def jethro_head(m, v):
    skull(m, "skinTan")
    eyes(m, y=0.27, height=0.09)
    # Brows that slope up to the middle: he has never been so hurt.
    for s in (-1, 1):
        m.box(0.17, 0.05, 0.05).tilt(z=s * -24).at(s * 0.12, 0.33, FRONT).paint("hairDark")
    m.box(0.12, 0.12, 0.14).at(0, 0.12, FRONT + 0.04).paint("skinTan")
    limb(m, [(-0.27, 0.12, FRONT - 0.02, 0.02), (-0.1, 0.07, FRONT + 0.04, 0.05), (0.1, 0.07, FRONT + 0.04, 0.05), (0.27, 0.12, FRONT - 0.02, 0.02)], "hairDark", 5)
    hair_cap(m, "hairDark", back=0.3)
    # Three hats, the top one for sale, and the price still on it.
    m.cylinder(0.34, 0.05, 10).at(0, 0.45, 0).paint("bootLeather")
    m.cylinder(0.24, 0.15, 9, top=0.22).at(0, 0.48, 0).paint("bootLeather")
    m.cylinder(0.3, 0.04, 9).at(0.02, 0.62, 0).tilt(z=5).paint("clothTeal")
    m.cylinder(0.21, 0.13, 9, top=0.19).at(0.02, 0.65, 0).tilt(z=5).paint("clothTeal")
    m.cylinder(0.25, 0.04, 8).at(-0.02, 0.78, 0).tilt(z=-7).paint("parasolRed")
    m.cylinder(0.17, 0.15, 8, top=0.18).at(-0.02, 0.81, 0).tilt(z=-7).paint("parasolRed")
    m.box(0.14, 0.1, 0.02).at(0.2, 0.72, 0.16).tilt(z=14).paint("paintWhite")
    m.ball(0.045).at(-0.25, 0.1, 0.02).paint("sunGold")


# --- The customs --------------------------------------------------------------------------


@person("kek")
def kek(m, v):
    """Kek, a gull, on his counter: two suitcases that nobody has come back for, an inkpad, and a rail."""
    m.box(0.96, 0.4, 0.52).paint("bootLeather")
    m.box(0.98, 0.05, 0.54).at(0, 0.16, 0).paint("bootLeatherDark")
    for x in (-0.3, 0.3):
        m.box(0.1, 0.42, 0.55).at(x, 0, 0).paint("brass")
    m.box(0.84, 0.3, 0.48).at(0.03, 0.4, 0).paint("clothTeal")
    m.box(0.86, 0.05, 0.5).at(0.03, 0.52, 0).paint("woodPale")
    m.box(0.24, 0.05, 0.05).at(0.03, 0.56, 0.26).paint("brass")
    # The board over the front, with one word on it that is a line to anybody else.
    m.box(0.62, 0.2, 0.04).at(0, 0.12, 0.29).paint("paintWhite")
    m.box(0.44, 0.05, 0.02).at(0, 0.2, 0.32).paint("clothNavy")
    m.box(0.16, 0.05, 0.16).at(0.3, 0.7, 0.08).paint("inkIndigo")
    m.cylinder(0.05, 0.09, 6).at(0.3, 0.75, 0.08).paint("woodPale")
    m.box(0.26, 0.03, 0.2).at(-0.26, 0.7, 0.1).turn(12).paint("paintWhite")
    # Him: a chest like a pillow, folded wings, and feet planted for a long day.
    for s in (-1, 1):
        m.box(0.12, 0.03, 0.17).at(s * 0.09, 0.7, 0.06).paint("coralOrange")
        m.box(0.04, 0.12, 0.04).at(s * 0.09, 0.72, 0).paint("coralOrange")
    m.ball(0.25, 2).scale(0.9, 0.95, 1.1).at(0, 0.76, 0).paint("paintWhite")
    for s in (-1, 1):
        m.loft([[(s * 0.2, 1.1, 0.1), (s * 0.26, 0.98, 0.1), (s * 0.2, 0.86, 0.08)], [(s * 0.23, 1.1, -0.12), (s * 0.29, 0.98, -0.12), (s * 0.23, 0.84, -0.1)], [(s * 0.1, 1.0, -0.46), (s * 0.13, 0.97, -0.46), (s * 0.1, 0.94, -0.46)]]).paint("fishSilver")
        m.box(0.06, 0.05, 0.14).at(s * 0.09, 0.95, -0.44).paint("eye")
    # A belt with a badge, which is why everybody stops.
    m.box(0.44, 0.06, 0.5).at(0, 0.98, 0.0).paint("clothNavy")
    m.box(0.11, 0.12, 0.04).at(0.05, 0.95, 0.27).paint("sunGold")


@head("kek")
def kek_head(m, v):
    m.ball(0.2, 2).at(0, -0.04, 0).paint("paintWhite")
    for s in (-1, 1):
        m.box(0.03, 0.09, 0.09).at(s * 0.185, 0.16, 0.06).paint("eye")
        m.box(0.035, 0.03, 0.13).at(s * 0.19, 0.24, 0.06).tilt(x=14).paint("fishSilver")
    limb(m, [(0, 0.16, 0.14, 0.07), (0, 0.14, 0.32, 0.055), (0, 0.06, 0.4, 0.015)], "coralYellow", 5)
    m.box(0.05, 0.04, 0.05).at(0, 0.08, 0.32).paint("coralRed")
    # The cap of the service, held on by a band under the chin.
    m.lathe([(0.17, 0.27), (0.23, 0.38), (0.0, 0.41)], 9).paint("clothNavy")
    m.box(0.26, 0.03, 0.13).tilt(x=12).at(0, 0.28, 0.17).paint("eye")
    m.box(0.09, 0.08, 0.03).at(0, 0.31, 0.2).paint("sunGold")


# --- The third gangway, and a sign ------------------------------------------------------------


@model("lash-let-down-gangway", TOWN)
def let_down_gangway(m, v):
    """The same gangway as `lash-drawn-gangway`, let down: it goes up into the dark under her, and stops at a door of light."""
    for s in (-1, 1):
        m.box(0.24, 2.6, 0.24).at(s * 0.95, 0, 0).paint("fenWood")
        m.pyramid(0.36, 0.24, 0.36).at(s * 0.95, 2.6, 0).paint("ghostPath")
        m.box(0.26, 0.34, 0.26).at(s * 0.95, 1.9, 0).paint("wisp").use("glow")
    with m.group() as way:
        for i in range(8):
            m.box(1.5, 0.1, 0.42).at(0, 0, i * 0.6 + 0.3).paint("fenDeck" if i % 2 else "ghostPath")
            # Lit from under, for that is the side one sees from the deck.
            m.box(1.24, 0.03, 0.2).at(0, -0.03, i * 0.6 + 0.3).paint("wisp").use("glow")
        for s in (-1, 1):
            m.box(0.12, 0.2, 4.8).at(s * 0.7, 0.02, 2.4).paint("ghostCloth")
        # Lamps up both rails, for whoever has been told to come up.
        for s in (-1, 1):
            for z in (1.0, 2.5, 4.0):
                m.box(0.05, 0.3, 0.05).at(s * 0.7, 0.2, z).paint("ghostCloth")
                m.box(0.16, 0.18, 0.16).at(s * 0.7, 0.48, z).paint("wisp").use("glow")
    way.tilt(x=-54).at(0, 0.05, 0.2)
    for s in (-1, 1):
        limb(m, [(s * 0.95, 2.5, 0, 0.05), (s * 0.8, 3.5, 1.6, 0.05), (s * 0.75, 4.6, 2.8, 0.04)], "rope", 3)
    m.lathe([(0.2, 1.0), (0.17, 1.1), (0.08, 1.35)], 7).at(1.3, 0.4, 0).paint("verdigris")
    m.box(0.4, 0.08, 0.1).at(1.2, 1.8, 0).paint("fenWood")
    m.stands(2.2, 0.5)


@model("lash-back-soon", TOWN)
def back_soon(m, v):
    """What hangs at the fish stall while the Purser is out: a slate on his perch, and one green feather to hold it down."""
    m.cylinder(0.05, 1.1, 6).paint("post")
    m.box(0.36, 0.05, 0.36).paint("crateDark")
    m.box(0.62, 0.05, 0.05).at(0, 1.08, 0).paint("post")
    m.box(0.6, 0.44, 0.05).at(0, 0.6, 0.06).paint("wreckTar")
    m.box(0.66, 0.05, 0.07).at(0, 1.02, 0.06).paint("woodPale")
    m.box(0.66, 0.05, 0.07).at(0, 0.58, 0.06).paint("woodPale")
    for y, w in ((0.88, 0.4), (0.76, 0.28)):
        m.box(w, 0.055, 0.02).at(0, y, 0.09).paint("paintWhite")
    blade(m, [(0.1, 1.12, 0.03), (0.28, 1.2, 0.03), (0.42, 1.16, 0.03)], (0.03, 0.07, 0), "leaves", 0.3, "solid", side=(0, 1))


# --- Something to wear ---------------------------------------------------------------------------


@model("hat-corks", "character", sits="joint")
def hat_corks(m, v):
    """The Bailers': a hat that floats, corks all round it and one on top."""
    m.lathe([(0.27, TOP - 0.04), (0.25, TOP + 0.13), (0.14, TOP + 0.2), (0.0, TOP + 0.21)], 9).paint("canvas").use("tint")
    m.lathe([(0.29, TOP - 0.02), (0.29, TOP + 0.04)], 9).paint("rope").use("trim")
    for i in range(8):
        a = math.radians(i * 45)
        m.cylinder(0.065, 0.15, 6).at(math.sin(a) * 0.3, TOP - 0.02, math.cos(a) * 0.3).paint("woodPale" if i % 2 else "barrel")
    m.cylinder(0.07, 0.13, 6).at(0, TOP + 0.19, 0).paint("woodPale")


@model("hat-mapfold", "character", sits="joint")
def hat_mapfold(m, v):
    """The Searchers': a paper hat out of the first map, its cross right over the brow."""
    outline = ((-0.4, 0.0), (0.4, 0.0), (0.3, 0.13), (0.0, 0.4), (-0.3, 0.13))
    m.loft([[(x, TOP + y, z) for x, y in outline] for z in (-0.13, 0.13)]).paint("canvas")
    for s in (-1, 1):
        m.loft([[(x, TOP - 0.04 + y, s * z) for x, y in ((-0.42, 0), (0.42, 0), (0.36, 0.13), (-0.36, 0.13))] for z in (0.13, 0.2)]).paint("lampPaper")
        for turn in (45, -45):
            m.box(0.03, 0.19, 0.02).tilt(z=turn).at(0.07 * (1 if turn > 0 else -1), TOP + 0.14, s * 0.135).paint("canvasRed")
        for x in (-0.24, -0.15, 0.17):
            m.box(0.05, 0.025, 0.02).at(x, TOP + 0.02, s * 0.2).paint("clothNavy")


@model("hat-candle", "character", sits="joint")
def hat_candle(m, v):
    """The Overdue's: a pale candle in a saucer, which has not been blown out for want of trying."""
    m.lathe([(0.12, TOP + 0.02), (0.2, TOP + 0.07), (0.19, TOP + 0.09), (0.0, TOP + 0.05)], 9).paint("fishSilver")
    m.cylinder(0.075, 0.22, 7, top=0.065).at(0, TOP + 0.05, 0).paint("moonWhite")
    for x, z, y in ((0.07, 0.02, 0.1), (-0.05, 0.05, 0.14), (0.01, -0.07, 0.08)):
        m.box(0.04, y, 0.04).at(x, TOP + 0.25 - y, z).paint("ivoryLight")
    m.lathe([(0.02, 0), (0.06, 0.06), (0.04, 0.13), (0.0, 0.21)], 6).at(0, TOP + 0.27, 0).paint("wisp").use("glow")


# --- Something to hold: the origin is the hand, and +y is up out of it ---------------------------------


def prop(name):
    return model("prop-" + name, "character", sits="joint")


@prop("bucket")
def prop_bucket(m, v):
    """Captain Brack's first, which has more solder in it than tin."""
    m.lathe([(0.15, -0.42), (0.21, -0.12), (0.18, -0.12), (0.16, -0.16), (0.0, -0.17)], 8).paint("fishSilver")
    m.cylinder(0.17, 0.02, 8).at(0, -0.18, 0).paint("poolTurquoise")
    m.box(0.12, 0.1, 0.02).at(0.04, -0.34, 0.18).tilt(x=11).paint("brass")
    limb(m, [(-0.2, -0.13, 0, 0.02), (0, 0.03, 0, 0.022), (0.2, -0.13, 0, 0.02)], "iron", 3)


@prop("map")
def prop_map(m, v):
    """The map, the wrong way up, as wide as somebody's arms."""
    m.loft([
        [(-0.42, y, 0.02), (0, y, 0.07), (0.42, y, 0.02), (0.42, y, 0), (0, y, 0.05), (-0.42, y, 0)]
        for y in (-0.22, 0.34)
    ]).paint("canvas")
    for x, y in ((-0.3, 0.2), (-0.18, 0.12), (-0.05, 0.16), (0.08, 0.05)):
        for z in (0.085, -0.015):
            m.box(0.07, 0.035, 0.02).at(x, y, z - abs(x) * 0.12).paint("canvasRed")
    for turn in (45, -45):
        for z in (0.06, -0.02):
            m.box(0.03, 0.15, 0.02).tilt(z=turn).at(0.25 + (0.05 if turn > 0 else -0.05), -0.12, z).paint("canvasRed")
    for y in (-0.24, 0.33):
        m.box(0.88, 0.04, 0.05).at(0, y, 0.03).paint("woodPale")


@prop("mug")
def prop_mug(m, v):
    """One's own mug behind the bar, and what the dead drink: a little light, with a head on it."""
    m.cylinder(0.1, 0.22, 8, top=0.11).at(0, -0.06, 0).paint("ghostWall")
    for y in (-0.03, 0.1):
        m.cylinder(0.115, 0.03, 8).at(0, y, 0).paint("fishSilver")
    m.box(0.05, 0.15, 0.04).at(0.17, -0.02, 0).paint("ghostWall")
    for y in (-0.03, 0.1):
        m.box(0.08, 0.035, 0.04).at(0.13, y, 0).paint("ghostWall")
    m.lathe([(0.1, 0.15), (0.12, 0.2), (0.06, 0.24), (0.0, 0.25)], 7).paint("wisp").use("glow")


# --- The Purser on a shoulder: his feet at the origin ------------------------------------------------------


def rider(name):
    return model("parrot-" + name, "character", sits="joint")


def purser(m, up):
    """The parrot of `place_lashings_folk.py`, as small as he is on a shoulder. `up` is for wings half out."""
    for s in (-1, 1):
        m.box(0.05, 0.03, 0.08).at(s * 0.05, 0, 0.02).paint("coralOrange")
    m.ball(0.13, 2).scale(0.95, 1.15, 0.95).at(0, 0.02, 0).paint("leaves")
    m.box(0.14, 0.14, 0.04).at(0, 0.09, 0.11).paint("coralYellow")
    limb(m, [(0, 0.08, -0.09, 0.07), (0, -0.06, -0.2, 0.06), (0, -0.2, -0.26, 0.03)], "clothTeal", 4)
    m.box(0.05, 0.16, 0.03).at(0.04, -0.2, -0.24).tilt(x=20).paint("coralRed")
    for s in (-1, 1):
        if up:
            blade(m, [(s * 0.1, 0.24, 0), (s * 0.3, 0.36, -0.04), (s * 0.46, 0.3, -0.08)], (0.08, 0.13, 0), "leaves", 0.2, "solid", side=(0, 1))
            blade(m, [(s * 0.16, 0.24, -0.04), (s * 0.34, 0.26, -0.1), (s * 0.46, 0.18, -0.12)], (0.05, 0.08, 0), "clothNavy", 0.2, "solid", side=(0, 1))
        else:
            m.box(0.05, 0.2, 0.15).at(s * 0.12, 0.07, -0.03).tilt(x=-14).paint("leavesLight")
            m.box(0.055, 0.09, 0.08).at(s * 0.12, 0.05, -0.08).tilt(x=-14).paint("clothNavy")
    # His head, his captain's second-best hat, and the beak that does the sums.
    m.ball(0.1, 2).at(0, 0.27, 0.02).paint("leavesLight")
    for s in (-1, 1):
        m.box(0.02, 0.07, 0.07).at(s * 0.085, 0.34, 0.05).paint("paintWhite")
        m.box(0.025, 0.035, 0.035).at(s * 0.09, 0.355, 0.055).paint("eye")
    limb(m, [(0, 0.38, 0.09, 0.05), (0, 0.36, 0.17, 0.045), (0, 0.29, 0.18, 0.01)], "wreckTar", 5)
    m.loft([[(x, y, z) for x, y in ((-0.17, 0.44), (0.17, 0.44), (0.11, 0.53), (0, 0.57), (-0.11, 0.53))] for z in (-0.04, 0.05)]).paint("clothNavy")
    m.box(0.35, 0.025, 0.11).at(0, 0.435, 0).paint("sunGold")


@rider("sits")
def parrot_sits(m, v):
    purser(m, up=False)


@rider("up")
def parrot_up(m, v):
    purser(m, up=True)


@model("bobber-gold-tooth", "bobbers", sits="water")
def gold_tooth(m, v):
    """Jethro's own, root and all."""
    for s in (-1, 1):
        m.lathe([(0.02, -0.2), (0.07, -0.04)], 6).at(s * 0.07, 0, 0).paint("ivory")
    m.lathe([(0.14, -0.05), (0.17, 0.06), (0.15, 0.17), (0.08, 0.15), (0.0, 0.14)], 7).paint("sunGold")
    m.box(0.06, 0.06, 0.03).at(-0.05, 0.05, 0.15).paint("emberWhite")
    m.cylinder(0.025, 0.1, 5).at(0, 0.13, 0).paint("iron")


# --- The Patch -------------------------------------------------------------------------------------------------


PATCH = (
    (-2.9, 0.98, -0.3, 0.3),
    (-1.6, 1.16, -0.5, 0.26),
    (0.8, 1.16, -0.5, 0.26),
    (2.2, 0.98, -0.4, 0.32),
    (3.05, 0.6, -0.05, 0.5),
)


@model("boat-bailers-tub", "fleet", sits="water")
def bailers_tub(m, v):
    """The Bailers' ship: no two boards of one colour, and a pump amidships that throws out behind what comes in before."""
    deck = 0.5
    shell(m, PATCH, deck, "wreckHull")
    floor(m, PATCH, deck, "plank")
    sides(m, PATCH, deck, "crate")
    stripe(m, PATCH, 0.12, "clothMustard", tall=0.14)
    # Patches: doors, a sign, a tray, the lid of something, each with its nails left out on principle.
    for x, y, z, w, h, turn, paint in (
        (-1.17, 0.18, -1.0, 0.8, 0.44, 4, "door"), (-1.18, 0.22, 0.3, 0.6, 0.36, -7, "clothTeal"),
        (-1.08, 0.2, 1.5, 0.66, 0.4, 9, "paintRed"), (1.18, 0.2, -1.4, 0.6, 0.4, -5, "woodPale"),
        (1.19, 0.16, -0.2, 0.9, 0.46, 6, "clothNavy"), (1.12, 0.24, 1.2, 0.62, 0.34, -9, "clothMustard"),
    ):
        m.box(0.06, h, w).tilt(x=turn).at(x, y, z).paint(paint)
        for dz in (-w * 0.36, w * 0.36):
            m.box(0.08, 0.07, 0.07).at(x, y + h * 0.7, z + dz).paint("rope")
    for z, x, turn, paint in ((-0.9, -0.36, 8, "crateDark"), (0.95, 0.34, -12, "clothTeal"), (1.35, -0.4, 16, "woodPale"), (-1.9, 0.42, -6, "canvasRed")):
        m.box(0.56, 0.018, 0.4).turn(turn).at(x, deck, z).paint(paint)
    # The pump: a barrel, a post, and a beam that is still up.
    m.cylinder(0.24, 0.62, 8).at(0, deck, 0.2).paint("barrel")
    for y in (0.1, 0.46):
        m.cylinder(0.255, 0.05, 8).at(0, deck + y, 0.2).paint("iron")
    m.box(0.1, 0.9, 0.1).at(0, deck + 0.4, 0.2).paint("post")
    limb(m, [(0, deck + 1.42, 1.0, 0.05), (0, deck + 1.24, 0.2, 0.06), (0, deck + 1.0, -0.6, 0.05)], "post", 5)
    m.box(0.5, 0.06, 0.06).at(0, deck + 0.98, -0.6).paint("woodPale")
    limb(m, [(0.2, deck + 0.4, 0.1, 0.07), (0.98, deck + 0.5, -0.6, 0.07), (1.0, deck + 0.45, -2.4, 0.07), (0.7, deck + 0.05, -3.25, 0.1)], "brass", 6)
    limb(m, [(0.7, deck + 0.02, -3.28, 0.1), (0.7, deck - 0.2, -3.55, 0.13), (0.7, 0.0, -3.7, 0.16)], "poolTurquoise", 6)
    # Buckets along the rail, a horn for whoever steers, and a sail off somebody's bed on a broom.
    for i, z in enumerate((-1.2, -0.75, 0.9, 1.3)):
        m.lathe([(0.1, 0), (0.15, 0.22)], 7).at(0.98 if i % 2 else -0.98, deck + 0.2, z).paint("fishSilver" if i % 2 else "clothMustard")
    m.cylinder(0.07, 2.7, 6, top=0.05).at(0, deck, 2.2).paint("post")
    cloth(m, [[(-0.75, 1.6, 2.24), (0, 1.55, 2.46), (0.7, 1.62, 2.24)], [(-0.7, 2.3, 2.26), (0, 2.28, 2.5), (0.7, 2.3, 2.26)], [(-0.62, 2.95, 2.24), (0, 2.98, 2.36), (0.64, 2.95, 2.24)]], "canvas", (0, 0, -0.05))
    m.box(0.4, 0.4, 0.03).at(0.2, 1.8, 2.43).tilt(z=8).paint("clothMustard")
    m.box(0.3, 0.26, 0.03).at(-0.3, 2.35, 2.42).tilt(z=-8).paint("canvasRed")
    m.box(0.08, 0.62, 0.08).at(0, deck, -2.45).paint("post")
    limb(m, [(0, deck + 0.6, -1.95, 0.045), (0, deck + 0.66, -2.5, 0.05), (0, -0.1, -3.2, 0.06)], "woodPale", 5)
    lantern(m, -0.8, deck + 0.3, -2.7, 0.2)


# --- Eleven Paces ------------------------------------------------------------------------------------------------


CUTTER = (
    (-4.1, 0.86, -0.25, 0.42),
    (-2.6, 1.34, -0.55, 0.34),
    (0.6, 1.42, -0.65, 0.34),
    (2.6, 1.0, -0.5, 0.42),
    (4.3, 0.05, 0.0, 0.66),
)


@model("boat-searchers-cutter", "fleet", sits="water")
def searchers_cutter(m, v):
    """The Searchers' ship: purple and brass, a crane in the bow, spades in a rack, and a hole dug in her own deck."""
    deck = 0.66
    shell(m, CUTTER, deck, "clothPurple")
    floor(m, CUTTER, deck, "wreckDeck")
    sides(m, CUTTER, deck, "wreckHull")
    stripe(m, CUTTER, 0.36, "sunGold", tall=0.1)
    m.cylinder(0.13, 6.4, 6, top=0.06).at(0, deck, 0.5).paint("post")
    m.cylinder(0.075, 1.9, 6, top=0.04).tilt(x=80).at(0, deck + 0.42, 3.9).paint("post")
    wheel(m, 0, deck, -2.3, 0.32)
    # The crane: a post, an arm over the bow, and a grab with its jaws open.
    m.cylinder(0.24, 0.3, 8).at(0, deck, 2.45).paint("iron")
    m.cylinder(0.12, 1.7, 6).at(0, deck + 0.2, 2.45).paint("crateDark")
    limb(m, [(0, deck + 1.1, 2.1, 0.07), (0.5, deck + 2.1, 3.4, 0.07), (0.8, deck + 2.3, 4.5, 0.06)], "crateDark", 5)
    limb(m, [(0, deck + 1.85, 2.45, 0.025), (0.8, deck + 2.32, 4.5, 0.025), (0.8, deck + 1.25, 4.55, 0.025)], "rope", 3)
    for s in (-1, 1):
        limb(m, [(0.8, deck + 1.25, 4.55, 0.05), (0.8 + s * 0.26, deck + 1.05, 4.55, 0.06), (0.8 + s * 0.2, deck + 0.72, 4.55, 0.02)], "brass", 5)
    m.cylinder(0.11, 0.3, 7).tilt(z=90).at(0.15, deck + 0.7, 2.68).paint("rope")
    # Spades along one side and a chest at the other, open, with nothing in it but the map.
    for z in (-1.5, -1.25, -1.0):
        m.box(0.05, 0.95, 0.05).at(-1.18, deck + 0.05, z).tilt(z=4).paint("woodPale")
        m.box(0.05, 0.26, 0.18).at(-1.12, deck + 0.86, z).paint("fishSilver")
    m.box(0.4, 0.3, 0.6).at(1.08, deck, -0.9).paint("wreckHullTop")
    m.box(0.36, 0.02, 0.5).at(1.08, deck + 0.3, -0.9).paint("canvas")
    m.box(0.1, 0.4, 0.62).at(1.26, deck + 0.28, -0.9).tilt(z=-14).paint("dyeShade")
    for turn in (45, -45):
        m.box(0.06, 0.02, 0.62).turn(turn).at(-0.35, deck + 0.002, -0.35).paint("canvasRed")
    m.box(0.05, 0.34, 0.62).at(0, deck + 6.1, 0.2).paint("clothMustard")
    lantern(m, 0, deck + 0.42, -4.0, 0.22)


@model("boat-searchers-cutter-set", "fleet", sits="water")
def searchers_cutter_set(m, v):
    spar(m, 0, 2.7, -1.35, 3.4, along="z", radius=0.065)
    fore_aft(m, 2.8, 6.4, 0.36, -2.95, "canvasRed", belly=0.45, rows=4, top=-1.0)
    jib(m, (5.4, 1.5), (0.7, 6.6), (1.2, 2.6), "canvas", 0.4)
    m.box(0.04, 0.06, 0.04).at(0, -0.05, 0).paint("post")


@model("boat-searchers-cutter-furled", "fleet", sits="water")
def searchers_cutter_furled(m, v):
    spar(m, 0, 2.7, -1.35, 3.4, along="z", radius=0.065)
    m.box(0.27, 0.27, 2.9).at(0, 2.75, -1.35).paint("canvasRed")
    for z in (-2.5, -1.3, -0.1):
        m.box(0.31, 0.31, 0.08).at(0, 2.73, z).paint("rope")
    m.box(0.04, 0.06, 0.04).at(0, -0.05, 0).paint("post")


# --- Late Arrival --------------------------------------------------------------------------------------------------


ARRIVAL = (
    (-6.0, 1.05, -0.2, 0.6),
    (-4.0, 1.58, -0.5, 0.4),
    (1.2, 1.66, -0.6, 0.4),
    (4.0, 1.1, -0.4, 0.5),
    (6.1, 0.05, 0.1, 0.85),
)


@model("boat-overdue-ship", "fleet", sits="water")
def overdue_ship(m, v):
    """The ship of the Overdue, which the page draws so that one sees through her: pale, holed, and lit in every hole."""
    deck = 1.0
    shell(m, ARRIVAL, deck, "ghostPath")
    floor(m, ARRIVAL, deck, "ghostWall")
    sides(m, ARRIVAL, deck, "ghostPath")
    stripe(m, ARRIVAL, 0.72, "moonWhite", tall=0.09)
    # What sank her, on both sides, and the light that has moved in.
    for s in (-1, 1):
        for z, y, tall, long in ((-2.6, 0.34, 0.36, 0.7), (0.4, 0.22, 0.44, 0.9), (2.6, 0.4, 0.28, 0.5)):
            w = 1.62 if abs(z) < 2 else 1.5 if z < 0 else 1.32
            m.box(0.08, tall, long).tilt(x=s * 12).at(s * w, y, z).paint("wisp").use("glow")
            for dz in (-long * 0.55, long * 0.55):
                m.box(0.1, tall + 0.18, 0.09).at(s * w, y - 0.08, z + dz).tilt(x=20 if dz > 0 else -14).paint("moonWhite")
    for x in (-0.55, 0, 0.55):
        m.box(0.34, 0.34, 0.05).at(x, 0.5, -6.05).paint("wisp").use("glow")
    m.cylinder(0.13, 7.4, 6, top=0.06).at(0, deck, 2.1).paint("ghostPath")
    m.cylinder(0.12, 6.4, 6, top=0.05).at(0, deck, -1.6).paint("ghostPath")
    m.cylinder(0.08, 2.2, 6, top=0.04).tilt(x=74).at(0, deck + 0.5, 5.4).paint("ghostPath")
    m.box(0.16, 0.75, 0.16).at(0, deck, -3.5).paint("moonWhite")
    m.cylinder(0.36, 0.06, 8).tilt(x=90).at(0, deck + 0.85, -3.64).paint("ghostCloth")
    for w, h in ((0.07, 0.86), (0.86, 0.07)):
        m.box(w, h, 0.05).at(0, deck + 0.85 - h / 2, -3.67).paint("moonWhite")
    # The figurehead looks at her wrist: she knows how late it is.
    m.ball(0.16).at(0, 1.72, 6.2).paint("moonWhite")
    limb(m, [(0, 1.1, 6.1, 0.14), (0, 1.75, 6.15, 0.11)], "moonWhite", 6)
    limb(m, [(0.1, 1.6, 6.15, 0.05), (0.3, 1.45, 6.35, 0.05), (0.08, 1.62, 6.45, 0.04)], "moonWhite", 5)
    lantern(m, 0, deck + 0.62, -5.8, 0.26)
    m.box(0.6, 0.36, 0.44).at(0.85, deck, -2.4).paint("ghostPath")
    for z in (-0.2, 0.7):
        m.cylinder(0.2, 0.42, 7).at(-1.0, deck, z).paint("ghostPath")


def rags(m, z, foot, head, wide):
    """A square sail with the wind through it: three strips, each of another length."""
    for i, (x, w, up) in enumerate(((-0.34, 0.27, 0.5), (0.0, 0.32, 0.0), (0.33, 0.26, 0.32))):
        a, b = (x - w / 2) * wide, (x + w / 2) * wide
        low = foot + up
        cloth(m, [
            [(a, low, z + 0.3), ((a + b) / 2, low - 0.25, z + 0.44), (b, low + 0.1, z + 0.3)],
            [(a, (low + head) / 2, z + 0.34), ((a + b) / 2, (low + head) / 2, z + 0.5), (b, (low + head) / 2, z + 0.34)],
            [(a, head, z + 0.05), ((a + b) / 2, head, z + 0.12), (b, head, z + 0.05)],
        ], "moonWhite", (0, 0, -0.05))


@model("boat-overdue-ship-set", "fleet", sits="water")
def overdue_ship_set(m, v):
    for z, head, wide in ((2.1, 7.3, 3.6), (-1.6, 6.6, 3.4)):
        spar(m, 0, head, z, wide, radius=0.06, paint="ghostPath")
        rags(m, z, 3.5, head, wide)
    jib(m, (7.2, 2.3), (2.3, 7.8), (3.0, 3.3), "moonWhite", 0.4)
    m.box(0.04, 0.06, 0.04).at(0, -0.05, 0).paint("ghostPath")


@model("boat-overdue-ship-furled", "fleet", sits="water")
def overdue_ship_furled(m, v):
    for z, head, wide in ((2.1, 7.3, 3.6), (-1.6, 6.6, 3.4)):
        spar(m, 0, head, z, wide, radius=0.06, paint="ghostPath")
        m.box(wide * 0.86, 0.22, 0.24).at(0, head - 0.24, z + 0.04).paint("moonWhite")
        for x in (-1.0, 0, 1.0):
            m.box(0.07, 0.27, 0.28).at(x, head - 0.26, z + 0.04).paint("ghostPath")
    m.box(0.04, 0.06, 0.04).at(0, -0.05, 0).paint("ghostPath")
